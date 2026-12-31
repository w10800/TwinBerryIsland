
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
 const deskZ=-3.24,axis=-94.07;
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
 // Counter coordinates use the local +Z customer side, including the
 // turned service station. Shared shopfront owns and culls every SKU.
 function retail(id,name,x,y,z,goods,a=0){
   partial9.shopfront?.register({id:'arcShop'+id,name,x,y,z,a,goods});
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


 // The reading library has full-size bindings. In this non-retail area
 // a single sheet prints the actual sixteen island journal titles on each
 // case. Keep UVs in sync with the varying face widths and shelf depths.
 const bookTitles=R8.signTexture(768,384,(g,w,h)=>{
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff1c8';
    for(let j=0;j<16;j++){
       const x=j*48+24;
       const title=note[2][j+2].replace(/ · /g,'');
       g.font='500 37px "Songti SC",serif';
       [...title].forEach((c,i)=>g.fillText(c,x,38+i*42,39));
       g.font='600 22px Georgia';g.fillText(String(j+1).padStart(2,'0'),x,350,40);
       g.fillRect(x-18,307,36,4);g.fillRect(x-18,317,36,1)
    }
 },'山海书局 · 手记书脊');
 function bookrack(m,x,y,z,w,h,seed,small=false){
    let levels=small?3:6,step=(h-.2)/levels,lanes=Math.round(w/1.33);
    m.panel(x,y+h/2,z-.18,w,h,.12,0x694932,walnut);
    const side=w/lanes,xyz=[],uv=[],faces=[];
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
          if(d>.062){
            const k=xyz.length/3,u=(row+f)%16/16,w=min(.045,d*.73);
            for(let a of [0,1])for(let b of [0,1]){
               xyz.push(X+w*(b-.5),Y+height*(.05+.9*a),Z+.132);
               uv.push(u+(.033+.934*b)/16,a)
            }
            faces.push(k,k+1,k+2,k+1,k+3,k+2)
          }
          u+=d
        }
        if(j%3===0){
          m.panel(l+margin*.5,Y+step-.071,z+.148,margin-.06,.011,.044,pearl,lamp)
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces);
    g.computeVertexNormals();
    const ink=new T.MeshBasicMaterial({map:bookTitles,transparent:true,depthWrite:false});
    R8.signCache.bind(ink);draw(m.parent,g,ink,'典藏书脊',false)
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
   // Ceramic crema rosette. A leaf is two curved arcs in the surface plane.
   const cx=cos(a),sz=sin(a);
   for(let k=-2;k<=2;k++){
     const p=(t,s)=>{
       let u=.006-.043*t,v=.012*k*(.73+.254*t)+s*.0041*sin(PI*t);
       return [x+u*cx+v*sz,y+.1245,z+v*cx-u*sz]
     };
     for(let n=0;n<3;n++)m.face(p(n/3,-1),p((n+1)/3,-1),p((n+1)/3,1),p(n/3,1),pearl,plain)
   }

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
   block(0,.297,0,wide-.07,.047,.884,alloy,bronze,0);
   block(0,.579,-.396,wide,.694,.226,c,linen,.112,-.052);
   for(let i of [-1,1])block(i*(wide/2-.096),.443,.035,.176,.494,.86,c,linen,.085);
   for(let i=0;i<count;i++){
      let u=((i+.5)/count-.5)*(wide-.388),w=(wide-.388)/count;
      block(u,.417,.087,w-.008,.218,.724,c,linen,.09);
      block(u,.699,-.232,w-.009,.566,.235,c,linen,.108,-.134);
      block(u,.462,.445,w-.141,.012,.016,pearl,linen,0);
   }
   if(count>1){
     const pick=hash(x*34,z*17);
     block((.271+pick*.034)*wide,.72,-.045,.463,.466,.184,pick>.48?0xa17d64:0x8ea1ab,linen,.086,-.228-pick*.15,.169+pick*.101);
     block(-.282*wide,.72,-.046,.489,.47,.191,pick>.48?0x5a7574:0x8b8b78,linen,.09,-.227,-.146-.232*pick)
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
        // Each flower has a curved cup and folded petals rather than a
        // group of overlapping spheres. Thin stems return into the foliage.
        const h0=y+.053*s;
        m.face([x-.009,h0,z],[u-.005,v,q],[u+.005,v,q],[x+.009,h0,z],0x4a6953,plain);
        for(let p=0;p<5;p++){
          const a=p*TAU/5+hash(seed,i)*.86;
          const petal=(l,k)=>{
            const b=l*.083,w=.029*k*(.026+sin(l*PI)**.81);
            return [u+b*cos(a)+w*sin(a),v+.038*l*l-.011*abs(k)*sin(l*PI),q+b*sin(a)-w*cos(a)]
          };
          for(let n=0;n<3;n++)for(let side of [-1,1]){
             const t=n/3,r=(n+1)/3;
             m.face(petal(t,0),petal(r,0),petal(r,side),petal(t,side),i%3?0xeee7db:0xcba191,plain)
          }
        }
        m.disc(u,v+.016,q,.016,.024,0xc79954,plain,7)

      }
    }
 }
 function urn(m,x,y,z,s=1,tone=verdigris,floral=true){
   spin(m,x,y,z,[[0,0],[.281*s,0],[.337*s,.065*s],[.399*s,.475*s],[.39*s,.64*s],[.41*s,.683*s],[.33*s,.683*s],[.33*s,.54*s]],tone,glaze,23);
   m.disc(x,y+.544*s,z,.35*s,.04*s,0x3c3427,plain,21);
   spray(m,x,y+.58*s,z,.817*s,23,Math.round(x+z*617),olive,floral)
 }
 function club(m,x,y,z,c=creme){
   // The woven mat and its thin turned binding rest inside a single 6 mm edge.
   const A=shape(x,z,4.37,3.835,.819,6),B=shape(x,z,4.268,3.733,.771,6);
   round(m,x,y+.001,z,4.373,3.84,.005,.821,0xc6b9a2,linen,6);
   for(let j=0;j<A.length;j++){
     const k=(j+1)%A.length,P=(p,h)=>[p[0],y+h,p[1]];
     m.face(P(A[j],.007),P(A[k],.007),P(B[k],.007),P(B[j],.007),0xa4937d,linen)
   }
   for(let s of [-1,1])for(let j=0;j<33;j++){
      const X=x-1.311+j*.0824,Z=z+1.916*s;
      const d=.031+.034*hash(j,x);
      m.face([X,y+.006,Z],[X+.021,y+.006,Z],[X+.032,y+.002,Z+d*s],[X+.011,y+.002,Z+d*s],0xc2b19b,linen)
   }
   const u=hash(x,z)*.14-.07;
   upholstery(m,x+.093*u,y+.006,z+1.358,PI+u*.39,c,2.81);
   upholstery(m,x-.193*u,y+.006,z-1.358,-u*.48,c,2.81);
   table(m,x,y+.006,z,.692,.48);coffee(m,x+.34,y+.486,z+.19,.24+u);
   coffee(m,x-.33,y+.486,z-.211,PI+u);
   pot(m,x-.021,y+.486,z+.10,1,.196,0x7c9d89);
   for(let i=0;i<3;i++)m.panel(x-.018,y+.507+.043*i,z-.296,.291,.042,.21,colours[4+i],linen,0,[0,.31*i-.4+u,0])

 }
 function counter(m,x,y,z,w,c=olive,tower=false){
    round(m,x,y,z,w-.13,1.101,.178,.412,brass,bronze);
    round(m,x,y+.138,z,w-.078,1.046,.816,.4,c,walnut);
    for(let i=0;i<=Math.floor((w-.96)/.09);i++){
       const X=x-(w-.96)/2+.09*i;
       m.panel(X,y+.542,z+.53,.036,.792,.041,wood,walnut)
    }
    round(m,x,y+.904,z,w-.047,1.118,.049,.422,brass,bronze);
    round(m,x,y+.951,z,w,1.161,.106,.462,pearl,tile);
    const X=x+w/2-.435;
    if(tower){
      // An engraved service strip, outside the stock and price-card slots.
      m.panel(X,y+1.209,z-.18,.643,.315,.047,ink,bronze,.015);
      letters(m.parent,X,y+1.216,z-.153,'选购','ISLE   /   SHOP',.534);
      m.panel(X,y+1.072,z-.162,.694,.032,.241,brass,bronze);
      return
    }
    m.panel(X,y+1.075,z-.115,.37,.036,.239,ink,bronze);
    m.panel(X,y+1.169,z-.124,.081,.167,.077,brass,bronze);
    m.panel(X,y+1.33,z-.106,.533,.322,.044,iron,bronze,0,[-.167,0,0]);
    m.panel(X,y+1.33,z-.083,.491,.286,.012,0x425c62,glaze,0,[-.167,0,0]);
    m.panel(X,y+1.33,z-.069,.32,.023,.011,pearl,lamp,0,[-.167,0,0])
 }
 // One folio per floor. The wall, the open volume and the reading action
 // refer to the same leaf. SignPaper paints only when the face is visible.
 const imprints=['SILT    /    STUDY','MAST    /    LOG','ISLE    /    FIELD NOTES'];
 const logs=[
  ['在陶轮上留一道手指经过的浅沟，试试换上雨白釉。','同一抹釉跨过深浅两道刻痕，低处的颜色会更浓。',
   '杯壁保留了拉坯时的细圈。试把眼睛降到杯口，看薄釉处露出的暖色泥胎。','从钵底往口沿看，火色沿着厚釉慢慢收成一条褐边。','盘心铺白釉，边沿再浸一层青。两层重叠的地方像退潮的盐线。','叶脉压进半干的泥里，揭下真叶后，只留下细小的阴影。','把高矮两只陶罐摆近，罐口之间恰好能看见一道山脊。','这一枝斜插，让细颈花器的轮廓向外多走了一段。','乌金釉最亮的地方在肩，最暗的一圈藏在内沿。',
   '这把壶取形于退潮后的礁石。壶嘴收尖，竹节形提梁从壶肩跨过，盖钮捏成一颗湿卵石。','提起水注，让极细的一道水先落在砚台边。','木灰釉在碗心汇在一起，沿着转折变成薄薄的烟色。','一道螺旋从瓶足绕上来，在瓶颈停住。','把盖沿和罐身的起伏合在一起，贝壳又合拢了。','承蜡的小盘向里收，下面的长足把火光托到眼前。','抬起手腕，盏外的一笔蓝刚好连上远山。','摆好第一只瓶，第二只退后半掌，瓶影就分开了。',
   '香炉低低地落在圈足上，烟从盖孔聚成细线。','在釉样墙找找，哪一格最像山茶叶背面的灰绿？','鱼尾露在水面上，碗底还有一条逆着它游的小鱼。','迎着亮处看，薄胎的口沿会先透出一圈暖光。','宽杯托住荷叶，水面离杯口还差一指。','把花瓣的起伏压低，盛上甜点时还能看见一圈波光。','两耳沿着肩线向外翻，像一只正要起飞的鸟。','陶罩的边缘没有施满釉，下面那圈暖色是陶土本身。','试片的下沿总比上沿深，那是釉流过的痕迹。','把香插放在盘心，留下足够宽的一圈接灰。','陶盘外沿掐出一条细线，留给落下的莓汁。','窑记每页只画一个器形，旁边写上釉名和出窑的天气。','第一道茶倒入公道杯，第二道才分给同桌的人。','风穿过陶架，坯体上的水痕从边缘开始收拢。'],
  ['靠近帆船模型，拨动落雨的灯色。看光从船帆移到门厅上方。','站在连廊看三座塔的檐口。最细的一道金线，到了夜间会先亮起来。',
   '从云瀑上方往南看，桥下那条窄水道慢慢展成了一片湾。','沿着等深线走一圈，能找到藏在两道沙洲之间的水道。','海鸟把翅膀停在一个角度，顺着崖边的上升气流滑过去。','先挑一条能看见海的石径，再把回程的树荫标出来。','把视线贴近岸线，白浪恰好补上了缺的一笔。','礁石之间留下的白沙，是小鱼穿行的窄巷。','等茶汤静下来，帆影又会出现在杯底。','铅笔贴着岬角走，不必把每一道浪花都画下来。','把湿沙和干沙分开，海滩就多出一层暖色。','合上书时，海上的雾刚好盖过了书里那座岛。',
   '白帆迎光时会透出经纬线。把深蓝布样垫在后面，织纹更清楚。','带走一枚贝饰，记住海水变浅时的颜色。','新叶偏黄，老叶泛蓝。同一棵树就能配出整条街的颜色。','先找北边最亮的那颗，再等眼睛看见旁边细碎的光。','日落前，檐下细窄的阴影爬上了第二层窗。','顺着帆脚摸到横杆，数一数三角帆上横过了几条缝线。','留一行空白给回信的人，写完再去柜台选一枚岛上的邮戳。','把玻璃放在深色衬布上，边缘那一点绿才露出来。','一条老船肋留下的弧度，后来成了大堂的灯。','端上餐桌时，窗上的灯影和港灯刚好排成一行。',
   '把涨潮和退潮的图对在一起，两张图之间就是潮间带。','白纸对折一次，摊开时的折痕像一条细航线。','海鸟逆风停在离水很低的地方，突然收起了翅膀。','绕开长满青苔的石边，看小水洼里的影子。','雾里只听得见水声，杯沿刚好接住第一道光。','布在染缸里折了两次，打开后出现一排排鱼鳞。','船首的尖把浪分开，船尾把两道波纹留给月光。','从舷窗往上看，前帆的弧度和主帆略有不同。','帆脚的补强布叠成扇形，力量从角落沿接缝散开。','从城市最高的一排窗，看灯光一盏盏接到港口。','每次返航，都会在同一处岬角转向。','书架留了一格给海风，正好看见湖对岸的树林。','最后一壶茶留给沿山路上来的人。','天幕两片帆之间，正好能看见一线蓝天。'],
  ['打开桌上的手账，挑一张岛上旅行卡，沿着书里的路走。','薄纸叠在粗纸上，下面的纤维会在笔尖留下一点响声。','北坡的石阶上有两道浅槽，雨天它们先变成小溪。','清早树枝上的雾凇慢慢变透明，最后一滴水落在我摊开的书页上。','潜入水下，第一阵气泡升起以后，岩缝里才探出一条小鱼。','子夜只带了一盏小灯，合上书，天上又多出好几颗星。','写给山那边的你。今天水幕放晴了，石栏上留着一条短短的虹。','在果园借了一只竹篮。回来时，篮底还滚着一颗落单的草莓。','两只索道车厢在半空相遇，我隔着窗朝对面挥了一下手。','午后的长廊没人说话，只有杯底在石桌上轻轻响了一声。','桥的弧线在水里接成一只眼。船一过，眼睛就眨了一下。','它从塔边滑进海风，过了很久，翅尖才轻轻动一下。','开窑以后，昨天画在泥上的山比记忆里的更远了。','抵港时还下着雨。信封上的水洇开，正好画出一条新海岸。','叶背挂住的水珠一路往下滚，从这张叶子跳到下一张。','在洞口回头看，白雾里的船只剩下一根很细的桅杆。','晚香从窗缝钻进来，我在读到的那一页夹了一张空白卡片。','风翻了两页书，又轻轻替我合上。']
 ];
 const folios=new Map();
 function folio(t,n){
    const id=t*100+n;
    if(folios.has(id))return folios.get(id);
    const title=note[t][n],text=logs[t][n];
    const tex=R8.signTexture(768,384,(g,W,H)=>{
      const dark=['#773f31','#103e53','#23493e'][t],mid=['#ad6c48','#377e86','#688a71'][t],
        ochre='#cb854c',stock='#f6edda',mist='#e9dfc7',shade='#253b3b';
      const line=(c,w,fn,fill=false)=>{
        g.beginPath();fn();g.lineWidth=w;g.strokeStyle=g.fillStyle=c;
        if(fill)g.fill();else g.stroke()
      };
      const oval=(x,y,a,b,c,w=0)=>line(c,w,()=>g.ellipse(x,y,a,b,0,0,TAU),!w);
      const write=(s,x,y,size,c=dark,font='Georgia, "Songti SC", serif',width=700)=>{
        g.font='500 '+size+'px '+font;g.fillStyle=c;g.fillText(s,x,y,width)
      };
      g.fillStyle=stock;g.fillRect(0,0,W,H);
      g.fillStyle=dark;g.fillRect(25,22,718,2);g.fillRect(25,353,718,1.5);
      write(imprints[t],30,52,18);write('FOLIO     /     '+String(n+1).padStart(2,'0'),602,52,15);
      g.save();g.beginPath();g.rect(26,66,394,270);g.clip();
      g.fillStyle=mist;g.fillRect(26,66,394,270);
      const botanical=/叶|果园|林|植物|花器|荷|香|山林|手记/.test(title);
      if(t===0||/窑火|茶/.test(title)){
        for(let j=0;j<20;j++)line('#dac9af',1,()=>{g.moveTo(24,77+j*13);g.lineTo(420,77+j*13)});
        const k=clayShape(t?9:n),sample=ceramics[k],s=k===3?143:k===0?155:142;
        const trace=()=>{for(let hand of [1,-1]){
          let i=0;
          for(let [r,h] of hand>0?sample:sample.slice().reverse()){
            const x=215+r*hand*s,y=287-h*s;
            if(!i++&&hand>0)g.moveTo(x,y);else g.lineTo(x,y)
          }
        }};
        line(mid,1,trace,true);line(dark,2.2,trace);
        for(let a=1;a<14;a++)line('#ffecc979',1.25,()=>{
          for(let [r,h] of sample.slice(1,k===1?10:k===3?6:k===2?9:6))g.lineTo(215-r*s*cos(a*.109),287-h*s)
        });
        if(/砂壶|水注/.test(title)){
           line(dark,14,()=>{g.moveTo(172,217);g.bezierCurveTo(94,51,365,53,268,217)});
           line(mid,1,()=>{g.moveTo(271,218);g.quadraticCurveTo(312,226,339,180);g.lineTo(359,177);g.lineTo(271,257)},true);
           oval(215,170,48,7,dark);oval(215,160,12,8,ochre)
        }
        write('A',48,94,18);write('PROFILE   /    '+title.split(' · ').at(-1),47,321,14);
        for(const [i,[,c]] of swatches.entries())oval(373,105+i*35,10,10,'#'+c.toString(16).padStart(6,'0'));
      }else if(botanical){
        for(let j=0;j<3;j++){
          g.save();g.translate(219,341);g.rotate((j-1)*.54+.09*sin(n));
          const h=208+34*sin(j+n);
          line(dark,3,()=>{g.moveTo(0,0);g.quadraticCurveTo(-12,-h*.6,3,-h)});
          for(let k=0;k<8;k++){
            g.save();g.translate(-4,-29-20*k);g.rotate((k%2?1:-1)*(.84+.18*sin(k+n)));
            const l=55+27*cos(k*.31);
            line(k%3?mid:dark,1,()=>{g.moveTo(0,0);g.bezierCurveTo(-29,-26,-14,-l+7,0,-l);g.bezierCurveTo(18,-l+16,22,-26,0,0)},true);
            line(mist,1.3,()=>{g.moveTo(0,0);g.quadraticCurveTo(4,-32,0,-l+6)});
            for(let i=1;i<=4;i++)line(mist,.7,()=>{g.moveTo(-9,-i*9-9);g.lineTo(1,-i*9);g.lineTo(11,-i*9-11)});
            g.restore()
          }
          for(let i=0;i<3;i++)oval(10*cos(i*2),-h+i*10,8,9,i===1?ochre:'#ad4a36');
          g.restore()
        }
      }else if(/星|子夜/.test(title)){
        g.fillStyle=dark;g.fillRect(26,66,394,270);
        for(let i=0;i<6;i++)oval(220,204,34+i*21,34+i*21,'#dfe6c683',1);
        for(let i=0;i<221;i++)oval(29+hash(i,n)*391,66+hash(i,72)*270,.42+hash(i,67),1,stock);
        for(let j=0;j<3;j++){
          const points=Array.from({length:7},(_,i)=>[50+i*54,101+76*j+hash(i+n,j)*63]);
          line('#ecae68',1.4,()=>points.forEach(p=>g.lineTo(...p)));
          for(let p of points)oval(...p,3.4,3.4,stock)
        }
      }else{
        oval(108+hash(n,91)*213,136,39,39,ochre);
        for(let i=0;i<3;i++)line(['#afbba8','#7c9b91',mid][i],1,()=>{
          g.moveTo(24,272);
          for(let k=0;k<=98;k++)g.lineTo(24+k*4.1,164+i*27+42*sin(k*.065+n*.4+i)+17*R8.noise(k*.26,n+i));
          g.lineTo(425,271)
        },true);
        g.fillStyle=dark;g.fillRect(25,247,405,91);
        for(let k=0;k<134;k++){
          let x=22+hash(k,5)*398,y=249+hash(n,k)*87;
          line(k%4?'#b4d7c396':'#f9c588',1.6,()=>{g.moveTo(x,y);g.lineTo(x+hash(k,23)*34,y)})
        }
        if(/鸟/.test(title)){
          for(let i=0;i<7;i++){
            let x=58+hash(i,n)*302,y=91+hash(i,12)*107;
            line(shade,3,()=>{g.moveTo(x-34,y-9);g.quadraticCurveTo(x-4,y-8,x,y+9);g.quadraticCurveTo(x+7,y-7,x+35,y-16)})
          }
        }else{
          g.save();g.translate(225+sin(n)*39,265);
          line(stock,1,()=>{g.moveTo(-8,-169);g.quadraticCurveTo(-23,-81,-101,-32);g.lineTo(-8,-28)},true);
          line(stock,1,()=>{g.moveTo(1,-151);g.quadraticCurveTo(33,-63,101,-46);g.lineTo(1,-31)},true);
          line(shade,3,()=>{g.moveTo(-4,-176);g.lineTo(-4,-7)});
          line(stock,1,()=>{g.moveTo(-114,-16);g.lineTo(116,-22);g.lineTo(89,1);g.lineTo(-79,4)},true);
          line(ochre,6,()=>{g.moveTo(-95,-10);g.lineTo(104,-15)});g.restore()
        }
      }
      g.restore();
      write(title,446,127,32,dark,undefined,284);
      for(let i=0;i<text.length;i+=13)write(text.slice(i,i+13),447,177+i/13*31,19,shade);
      write(lots[t].name+'     /     岚湾里',446,320,16,mid);
      for(let i=0;i<3000;i++){g.fillStyle=i%2?'#4324080c':'#fff8ec1c';g.fillRect(hash(i,56)*W,hash(i,717)*H,2.7,2.2)}
    },title+' · 版画');
    folios.set(id,tex);return tex
 }
 function framePrint(m,x,y,z,w,t,n){
   let h=w/2;
   m.panel(x,y,z,w+.157,h+.157,.124,0x563d2d,walnut);
   m.panel(x,y,z+.057,w+.087,h+.087,.038,brass,bronze);
   m.panel(x,y,z+.067,w+.034,h+.034,.039,pearl,plain);
   R8.printOn(m.parent,folio(t,n),x,y,z+.089,w,h,0,false)
 }

 // The shop glazing inherits the cove's own skyline survey, cloud lighting
 // and lightfield. Railings and porcelain cases keep their original low-E.
 const mineral=0xddd8cb,shell=0xe6e2d9,teak=0x99785a,lightAsh=0xb49a7b,
       shadow=0x394349,graphite=0x2b3a41,alloy=0x92816a,coast=0x567688;
 const initGlazing=lowE.onBeforeCompile,glazing=lowE.clone();
 glazing.name='岚湾里 · 海蓝隔热外窗';
 glazing.customProgramCacheKey=()=> 'arcade10-exterior-blue';
 glazing.onBeforeCompile=(sh,renderer)=>{
    initGlazing.call(lowE,sh,renderer);
    sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
      float duskArc=max(sunset10*.87,nights10);
      float farArc=smoothstep(2.45,19.,length(vViewPosition));
      float outsideArc=gl_FrontFacing?1.:0.;
      float skyArc=smoothstep(-.31,.41,ray10.y);
      vec3 glazeArc=mix(vec3(.025,.082,.134),vec3(.254,.477,.706),skyArc);
      float eavesArc=smoothstep(.06,.88,fract(venue10.y*.233+.11));
      vec3 cobaltArc=mix(reflection10,glazeArc,.44*(1.-duskArc));
      float tintArc=mix(.72,.91,skyArc);
      outgoingLight=cobaltArc*tintArc+vec3(.013,.023,.031);
      outgoingLight+=duskArc*vec3(.186,.088,.027)*(.34+.59*eavesArc);
      float visibilityArc=mix(.281,.652,farArc)+.248*edgeMat10+.026*shimmer10;
      diffuseColor.a=mix(.108+.112*edgeMat10,mix(visibilityArc,.21+.39*edgeMat10,duskArc),outsideArc);
      #include <opaque_fragment>`)
 };
 // Section widths are measured perpendicular to the span, while depth is
 // vertical. Adjacent rafters meet at the exact support ordinates.
 const down=(p,d)=>[p[0],p[1]-d,p[2]];
 function chord(m,a,b,w,d,c,mat=walnut,closed=false){
    const len=hypot(a[0]-b[0],a[2]-b[2]);if(len<.00001)return;
    const dx=(b[2]-a[2])*w/(2*len),dz=(a[0]-b[0])*w/(2*len);
    const pt=(p,s)=>[p[0]+s*dx,p[1],p[2]+s*dz];
    const A=pt(a,1),B=pt(b,1),C=pt(b,-1),D=pt(a,-1);
    const E=down(A,d),F=down(B,d),G=down(C,d),H=down(D,d);
    m.face(A,E,F,B,c,mat);m.face(C,G,H,D,c,mat);m.face(E,H,G,F,c,mat);
    if(closed){
      m.face(A,B,C,D,c,mat);m.face(A,D,H,E,c,mat);m.face(B,F,G,C,c,mat)
    }
 }
 function soffit(m,a,b,c,d,sheet,t,color,mat,lining=lightAsh){
    m.face(a,b,c,d,color,mat);sheet(a,b,c,d);
    m.face(down(d,t),down(c,t),down(b,t),down(a,t),lining,walnut)
 }
 function lip(m,a,b,t,c=shell){
    m.face(a,b,down(b,t),down(a,t),c,stone);
    m.face(down(a,t),down(b,t),down(b,t+.037),down(a,t+.037),graphite,bronze)
 }
 function stampRoof(p,d=.169){
    bodyAt(p[0],p[2],.117,.117,p[1]-d,p[1],'roof')
 }
 function shadeRow(x,z,span,minor,power){
    const n=Math.ceil(span/2.21);
    for(let j=0;j<n;j++)Finish10.light(x-span/2+(j+.5)*span/n,z,1.47,power,1,minor)
 }
 function jointedPost(m,q,x,z,base,top,w=.352){
    const h=top-base;
    m.panel(x,base+h/2,z,w,h,w,teak,walnut);
    q.panel(x,base+.119,z,w+.128,.238,w+.128,mineral,stone);
    q.panel(x,base+.288,z,w+.068,.116,w+.068,alloy,bronze);
    q.panel(x,base+.357,z,w+.038,.026,w+.038,graphite,bronze);
    m.panel(x,top-.092,z,w+.12,.184,w+.12,graphite,bronze);
    q.panel(x,top-.195,z,w+.121,.022,w+.121,alloy,bronze);
    for(let s of [-1,1])q.panel(x+s*(w/2+.007),base+h/2,z,.018,h-.478,.031,shadow,bronze);
    bodyAt(x,z,w+.056,w+.056,base,top,'post')
 }
 // Narrow profiles cast their own shade. The sill and head are returned
 // over the glass plane instead of placing a darker rectangle on a window.
 function aperture(m,q,a,b,y,h,sill,head,c,opaque,mat=glazing){
    const d=hypot(b[0]-a[0],b[1]-a[1]);if(d<.01)return;
    const dx=(b[1]-a[1])/d,dz=(a[0]-b[0])/d;
    const edge=(t,k)=>[L(a[0],b[0],t)+dx*k,L(a[1],b[1],t)+dz*k];
    const v=(t,k,h)=>{const p=edge(t,k);return [p[0],h,p[1]]};
    const run=(batch,l,h,width,k,tone,surf)=>segment(batch,edge(0,k),edge(1,k),l,h,width,tone,surf);
    const bar=(t,Y,H,w,d0,off,col,material)=>{
       const p=edge(t,off);q.panel(p[0],Y+H*.5,p[1],w,H,d0,col,material,0,[0,Math.atan2(a[1]-b[1],b[0]-a[0]),0]);
    };
    if(opaque){
       run(m,y,h,.414,.13,c,stone);
       run(q,y,.112,.441,.132,alloy,bronze);
       if(d>1.82){
         for(let s of [.083,.909])bar(s,y+.19,h-.392,.042,.076,.339,alloy,bronze)
       }
       wallFoot(.412,.132);
       return
    }
    const lo=y+sill,hi=y+h-head;
    run(m,y,sill,.382,.139,c,stone);run(m,hi,head,.397,.134,c,stone);
    m.face(v(1,-.061,lo),v(0,-.061,lo),v(0,-.061,hi),v(1,-.061,hi),0x88acbc,mat);
    run(m,lo,.093,.147,-.038,graphite,bronze);
    run(m,hi-.095,.096,.148,-.032,graphite,bronze);
    run(q,y,.091,.409,.139,shadow,bronze);
    run(q,lo-.043,.046,.447,.153,alloy,bronze);
    const n=Math.ceil(d/2.473);
    for(let j=0;j<n;j++){
       const p=edge(j/n,-.024);
       m.panel(p[0],.5*(hi+lo),p[1],.082,hi-lo,.136,graphite,bronze,0,[0,Math.atan2(a[1]-b[1],b[0]-a[0]),0]);
       bar((j+.066*n/d)/n,lo+.081,hi-lo-.162,.052,.095,-.012,alloy,bronze)
    }
    if(d>1.61){
      for(let t of [.039/d,1-.039/d])bar(t,lo,hi-lo,.094,.395,.124,c,stone);
      run(q,hi-.582,.054,.107,-.012,alloy,bronze)
    }
    run(q,lo+.104,.027,.113,-.027,alloy,bronze);
    wallFoot(.172,-.012);
    function wallFoot(width,offset){railBody(edge(0,offset),edge(1,offset),width,y,y+h,'glazing')}
 }
 function bindRoof(m,q,a,b,h,t){
    const A=down(a,h),B=down(b,h);
    chord(m,A,B,.244,t,teak,walnut);
    chord(q,down(A,t),down(B,t),.167,.026,alloy,bronze)
 }

 // A single woven cloth finish/cove. Transmitted daylight is deliberately
 // subtle against the shaded face, with no second transparent shell.
 const initAwning=linen.onBeforeCompile,awning=linen.clone();
 awning.name='岚湾里 · 柔光帆布';
 awning.customProgramCacheKey=()=> 'arcade10-woven-shade';
 awning.onBeforeCompile=(sh,ren)=>{
    initAwning.call(linen,sh,ren);
    sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
      float noonArc=(1.-nights10)*(.76+.24*max(0.,rays10.y));
      float traceArc=abs(dot(normalize(objectN10),rays10));
      outgoingLight+=diffuseColor.rgb*(.067+.139*traceArc)*noonArc;
      #include <opaque_fragment>`)
 };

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
   chord(m,[a[0],y+h+.035,a[1]],[b[0],y+h+.035,b[1]],.096,.074,teak,walnut,true);
   m.pole([a[0],y+.13,a[1]],[b[0],y+.13,b[1]],.067,ink,bronze,7);
   for(let i=0;i<n;i++){
     const [x,z]=pick(i),[u,v]=pick(i+1);
     m.face([x,y+.127,z],[u,y+.127,v],[u,y+h,v],[x,y+h,z],0xc4d6cb,lowE);
     m.panel(x,y+.53*h,z,.049,.94*h,.049,iron,bronze);
     m.panel(x,y+.057,z,.126,.072,.137,alloy,bronze)
   }
   m.panel(b[0],y+.53*h,b[1],.049,.94*h,.049,iron,bronze);m.panel(b[0],y+.057,b[1],.126,.072,.137,alloy,bronze)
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
 // Only the south-facing reading rooms below the library terrace use
 // this inner pane. Keep the 46 m discard and the 88 m stage limit.
 // Reduce double tinting in the distance band where the shelves are active.
 const southTint36=ribbon.clone();
 southTint36.name='山海 · 临海南窗夹层';
 southTint36.customProgramCacheKey=()=> 'arc36-library-underlay';
 southTint36.onBeforeCompile=(sh,renderer)=>{
    ribbon.onBeforeCompile(sh,renderer);
    sh.fragmentShader=sh.fragmentShader.replace('diffuseColor.a=smoothstep(46.,85.,separation);',
       'diffuseColor.a=smoothstep(46.,88.,separation)*mix(.29,1.,smoothstep(64.,88.,separation));')
 };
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
       railBody(p,q,pod?.17:.148,y-.033,y+h-.177,'glazing');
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
         const solid=retail&&(abs(localX)>.729||n===1&&abs(localX)>.56)||!pod&&rear&&abs(localX)<.594||!retail&&(rear&&(abs(localX)<.426||t===0&&abs(localX)>.738)||
            side&&(t===0&&localZ<.332||t===1&&abs(localZ+.22)<.431||t===2&&(localZ<-.284||abs(localZ-.422)<.187)));
         const west=t===0&&localX<-.527;
         const tone=t===0?(west?0xb08a74:0xd3b69d):t===1?0xe1ded2:0xc2c7bb;
         const pattern=side?localZ:localX;
         if(solid){
            if(pod)railBody([u,v],[u2,v2],.376,y,y+h-.181,'wall');
            strong.panel(bx,y+h*.5-.067,bz,size/k+.008,h-.188,.376,tone,stone,0,[0,angle,0]);
            const push=.198;
            if(t===0||t===2||abs(pattern)>.177){
               detail.panel(bx+normal[0]*push,y+h*.51,bz+normal[1]*push,size/k-.133,h-.786,.053,
                  t===0?0x986f59:t===2?0x728174:0x948b79,walnut,0,[0,angle,0]);
               for(let fi=0;fi<5;fi++){
                  const l=(fi+.5)/5;
                  detail.panel(L(u,u2,l)+normal[0]*.257,y+h*.51,L(v,v2,l)+normal[1]*.257,.057,h-.724,.119,
                     fi===0?brass:t===2?0x695737:0xa97755,fi===0?bronze:walnut,0,[0,angle,0])
               }
            }
            if(pod)detail.panel(bx+normal[0]*.167,y+.497,bz+normal[1]*.167,size/k,.992,.242,0x9b8466,stone,0,[0,angle,0]);
            if(pod||n%4===1){
               detail.panel(bx+normal[0]*.274,y+h*.49,bz+normal[1]*.274,.088,h*.463,.036,creme,lamp,0,[0,angle,0]);
               if(j%2===1)beacon(bx,y+h*.473,bz,.342,.181)
            }
            continue
         }
         const parapet=retail?(n?.651:.338):n===1?.558:t===0?.948:t===2?.861:.781;
         const glassHeight=h-.408-parapet;
         strong.panel(bx+normal[0]*.115,y+.5*parapet,bz+normal[1]*.115,size/k+.01,parapet,.376,
            t===0?n%4===0?0x9a694d:tone:t===1?0x3b5655:0x90987b,t===1?bronze:stone,0,[0,angle,0]);
         detail.panel(bx+normal[0]*.117,y+parapet,bz+normal[1]*.117,size/k+.018,.046,.423,alloy,bronze,0,[0,angle,0]);
         if(pod){
            const D=size/k,dX=normal[0],dZ=normal[1];
            strong.panel(bx+dX*.159,y+h-.883,bz+dZ*.159,D+.011,.846,.407,mineral,stone,0,[0,angle,0]);
            detail.panel(bx+dX*.201,y+h-1.307,bz+dZ*.201,D,.038,.271,shadow,bronze,0,[0,angle,0]);
            detail.panel(bx,y+.096,bz,D,.087,.216,graphite,bronze,0,[0,angle,0]);
            strong.panel(u+dX*.141,y+.5*h,v+dZ*.141,.121,h-.216,.425,0xbbbbb0,stone,0,[0,angle,0]);
            detail.panel(u+dX*.07+(u2-u)*.128/D,y+.5*h,v+dZ*.07+(v2-v)*.128/D,.062,h-.642,.079,alloy,bronze,0,[0,angle,0])
         }
         strong.face(pos(j+1,y+parapet),pos(j,y+parapet),pos(j,y+h-.27),pos(j+1,y+h-.27),0x93bdc2,glazing);
         const dark=[0x2d4d50,0x375664,0x34494b,0x24313a],warm=[0xe8d1a5,0xc29c7d,0xc2b09a,0x908771];
         const c=(f>.533?warm:dark)[(7*j+n+t)%4];
         const inner=(s,Y)=>{let p=pos(s,Y);p[0]-=normal[0]*.23;p[2]-=normal[1]*.23;return p};
         far.face(inner(j+1,y+parapet),inner(j,y+parapet),inner(j,y+h-.3),inner(j+1,y+h-.3),c,t===2&&n>=14&&localZ>.775?southTint36:ribbon);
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
          if(h>5.424)detail.panel(a.x,(Y+1.01+y+h-.22)/2,Z,5.93,h-5.142,.106,0xbcd5c7,glazing);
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

       const l0=d*.5+z+l-.489;
       const w0=w/2-r;
       for(let side of [-1,1]){
          const start=side>0?.16:-w0,end=side>0?w0:-.16;
          const X=x+L(start,end,.5);
          detail.panel(X,y+.29,l0,end-start,.586,.552,t===0?claret:pearl,stone);
          detail.panel(X,y+.581,l0,end-start-.17,.147,.447,olive,plain);
          for(let i=0;i<23;i++){
            const X0=x+L(start,end,(i+.5)/23),rise=.264+hash(i,n+t)*.43;
            const w=(end-start)/23;
            for(let j=0;j<4;j++){
               const lim=.632*hash(i*71,j+t),seed=(i*17+j*131+n)*.624;
               const u=X0+.242*w*sin(seed),Z=l0+.146*cos(seed);
               const p=(v,d)=>[u+.293*v*sin(seed*3)+d*(.015+.138*sin(v*PI)),
                 y+.637+v*rise-v*v*(rise*.55+lim),Z+v*.429+.07*d*cos(seed)];
               for(let k=0;k<3;k++){
                  const a=k/3,b=(k+1)/3;
                  detail.face(p(a,-1),p(a,1),p(b,1),p(b,-1),[0x5f784c,0x7e925c,0x436046,0x698456][j],plain)
               }
            }
          }
          bodyAt(X,l0,end-start,.562,y,y+.831,'planter')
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
        const skin=Skins10.create(0,0,0,.086);
        for(let j=0;j<19;j++){
           const u=j/18,k=sin(u*PI),H=Y+5.27+5.108*k*(s<0?1:.657);
           const line=[];
           for(let i=0;i<=7;i++){
             let v=i/7;
             line.push([X+s*(.74+v*(7.5+3.98*k)),H-.64*sin(v*PI)-1.468*v,Z-10.35+u*21.1])
           }
           if(j){
              for(let i=0;i<7;i++){
                 const quad=[wing[i],wing[i+1],line[i+1],line[i]];
                 m.face(...quad,0xe5e2d4,awning);skin(...quad)
              }
              for(let k of [0,7])chord(m,wing[k],line[k],.196,.247,alloy,bronze);
              chord(mm,down(wing[0],.25),down(line[0],.25),.072,.039,creme,lamp)
           }
           if(j%3===0){
             for(let k=0;k<7;k++)chord(m,down(line[k],.084),down(line[k+1],.084),.184,.196,teak);
             stampRoof(line[0]);stampRoof(line[4])
           }
           const p=line.at(-1);
           if(j%9===0){
              jointedPost(m,mm,p[0],p[2],Y,p[1]-.236,.332);
              chord(m,down(p,1.533),down(line[5],.258),.171,.188,teak,walnut,true);
              stampRoof(p)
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
         jointedPost(m,mm,x,z,Y,Y+3.716,.337);
         for(let dir of [-1,1])
           chord(mm,[x,Y+2.898,z],[x+dir*1.032,Y+3.689,z],.127,.167,teak,walnut,true);
         beacon(x,Y+4.08,z)
      }
      bodyAt(top.x,top.z,w,d,Y+4.266,Y+5.17,'roof');
      for(let s of [-1,1]){
         const Z0=top.z+s*(d/2-1.962);
         bindRoof(m,mm,[top.x-w*.5+.925,Y+4.117,Z0],[top.x+w*.5-.925,Y+4.117,Z0],0,.426);
         bodyAt(top.x,Z0,w-1.85,.249,Y+3.68,Y+4.123,'beam')
      }
      const count=Math.ceil((w-2.256)/.65);
      for(let i=0;i<=count;i++){
         const u=i/count,x=top.x+L(-1,1,u)*(w/2-1.128);
         mm.panel(x,Y+4.195,top.z,.084,.161,d-1.889-3.6*(2*u-1)**12,lightAsh,walnut)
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
 // 山海书局 · 每层一枚可收进手记的立体藏书票。The little
 // sculptures stand on their own display books, outside the opened spread.
 const editions103=[
   ['初潮','客船离岸之前，船员用布仔细擦过每一根铜栏杆。到对岸时，栏杆上又挂满了细盐。'],
   ['蓝口邮筒','我们在明信片右上角画了一条虚线。两张卡片靠在一起，虚线就从我家一直走到你家。'],
   ['向山的一面','第一次沿石阶上山，我在每一个能看见屋顶的弯道停了一会儿。到了山脊，屋顶像藏进了草里。'],
   ['针叶上的白','光从枝梢走到树根，第一滴水落进松针的缝隙，接着整片树林开始滴答作响。'],
   ['浅礁来客','离开洞口两臂远，停下来。被我们搅起的沙子一点点沉下去，石缝里多了一双眼睛。'],
   ['天球','在铜环上刻好一个缺口，每晚都从同一个位置望过去。到了冬天，那里已经换了一颗星。'],
   ['素练','从高处看去，瀑布分成两股。走到潭边，两条白线在水面缝成了一片。'],
   ['初熟','果农摘下第一颗草莓，带我去看背阴的那一面。靠近叶子的地方，还留着一小段白。'],
   ['云线','缆车穿过雾的时候，两个窗户都是白的。几息之后，另一节车厢从我们的左边缓缓浮现。'],
   ['临海小筑','木屋下有一排桩。潮水退下去，桩脚旁边就多出了许多细小的脚印。'],
   ['桥上听风','桥上的细索从近到远排成两张琴。坐在船头看，最下面的那根正贴着晚霞。'],
   ['停栖','落在木桩上的第一只白鹭收起了翅膀。第二只也站稳后，它们一起把头转向浅滩。'],
   ['窑门','封窑的那一刻，泥坯还是暗红的。等门再打开，杯沿已经有了一道海水的颜色。'],
   ['玻璃信使','瓶子里只有半张海图，纸背却写满了岸上每一盏灯的名字。'],
   ['林下标本','这片蕨叶夹在书里，背面的孢子囊在纸上留了两个整齐的省略号。'],
   ['洞灯','一盏灯先从水里出现，过了一会儿，船头也绕出了石壁。'],
   ['最后一杯','闭店后才发觉，茶托边有一朵客人折的小花。第二天，它出现在同一本书的扉页。'],
   ['树顶的信','请留一张空白的书签。下次风吹过天台时，把它藏进你想带我去的那一页。']
 ];
 const bookpieces103=[];
 function pocket103(m,n){
    const rose=0xa94335,honey=0xcf955a,jade=0x327d74,ivory=0xf8e5ba,pine=0x315248,cyan=0x79bbb9,indigo=0x204454;
    const dye=[indigo,jade,claret,olive,ink,teal][n%6],size=.648;
    const dot=(x,y,z,w,h,d,c,turn=0)=>m.bulb(x,y,z,w,h,d,c,glaze,[0,turn,0]);
    const stem=(a,b,r,c=honey)=>m.pole(a,b,r,c,bronze,7);
    const wire=(v,c=honey,r=.007)=>m.pipe(v,r,c,bronze,6,Math.max(13,v.length*2));
    const caseAt=(x,y,z,w,h,d,c)=>m.panel(x,y,z,w,h,d,c,walnut);
    const leaf=(x,y,z,L,w,a,c,turn=0)=>{
       const f=(t,l)=>{
         const h=L*t,b=w*l*sin(PI*t),u=h*cos(a)-b*sin(a),v=h*sin(a)+b*cos(a);
         return [x+u*cos(turn),y+v,z-u*sin(turn)+.019*sin(PI*t)*(1-abs(l))]
       };
       for(let i=0;i<8;i++)for(let d of [-1,1])m.face(f(i/8,d),f(i/8,0),f((i+1)/8,0),f((i+1)/8,d),c,glaze)
    };
    const ring=(x,y,z,r,c,axis='z')=>m.hoop(x,y,z,r,.006,c,bronze,axis,27);
    const hat=(x,y,z,r,h,c)=>spin(m,x,y,z,[[r,0],[r,.012],[r*.53,.47*h],[.006,h],[0,h]],c,glaze,18);
    const plinth=(c=ivory)=>round(m,0,.119,0,.606,.468,.024,.044,c,stone,4);
    caseAt(0,.017,0,size,.034,.513,dye);
    caseAt(0,.067,-.009,.609,.073,.469,ivory);
    caseAt(0,.112,0,size,.014,.514,dye);
    caseAt(-.317,.069,0,.023,.083,.491,dye);
    for(let j=0;j<4;j++)caseAt(.001,.047+j*.014,.227,.593,.002,.006,j%2?0xdda86b:0xf5dfbb);
    for(const u of [-.233,.233])caseAt(u,.07,-.243,.043,.091,.012,brass);
    plinth([0,4,6,8,9,10,13].includes(n)?cyan:n===15?ink:ivory);
    if(n===0){
       spin(m,0,.142,0,[[.085,0],[.142,.037],[.194,.108],[.18,.118],[0,.117]],indigo,glaze,26);
       ring(0,.251,0,.194,brass,'y');stem([0,.247,0],[0,.661,0],.009);
       for(const sign of [-1,1])for(let i=0;i<10;i++){
         const p=(v,d)=>[sign*(.014+(1-v)*.215*d),.281+v*(sign<0?.287:.339),.031*sin(PI*d)+.032*sin(PI*v)];
         m.face(p(i/10,0),p(i/10,1),p((i+1)/10,1),p((i+1)/10,0),i===3?rose:ivory,linen)
       }
    }else if(n===1){
       m.disc(-.091,.183,0,.112,.08,indigo,bronze,16);
       spin(m,-.091,.22,0,[[.091,0],[.092,.225],[.118,.245],[.111,.277],[.07,.307],[0,.316]],rose,glaze,24);
       caseAt(-.091,.411,.085,.143,.028,.025,ink);
       caseAt(-.091,.318,.089,.093,.079,.016,ivory);
       for(let i=0;i<6;i++)m.panel(.121,.157+i*.017,.033,.169,.016,.177,i%2?teak:ivory,linen,0,[0,i*.104,0])
    }else if(n===2||n===6){
       for(let k=0;k<3;k++){
          const u=(k-1)*.146,a=k===1?7:4+k;
          for(let j=0;j<a;j++)m.disc(u,.168+j*.047,-.064+k*.038,.138-j*.016,.049,[pine,jade,0x90aa75,0xbab274,0x91634b,ash,chalk][j],stone,8)
       }
       if(n===6){
          for(const s of [-1,1])for(let k=0;k<4;k++){
             const u=s*.056+k*.009;
             wire([[u,.437,.043],[u,.424,.094],[u,.223,.149],[u+.011,.147,.196]],k%2?ivory:0x72b1b0,.008)
          }
       }else{
          stem([.019,.446,-.027],[.019,.656,-.027],.006);
          m.face([.019,.652,-.028],[.146,.625,-.028],[.092,.592,-.028],[.019,.599,-.028],rose,linen)
       }
    }else if(n===17){
       paperCorner45.popUp(m)
    }else if(n===3){
       for(let k=-1;k<=1;k++){
         const u=.164*k,w=.096+.038*hash(874,k),h=.257+.149*hash(k,95);
         stem([u,.14,k*.043],[u,h+.129,k*.043],.023,wood);
         for(let j=0;j<3;j++){
            const r=w*(1-j*.18),y=.19+j*h*.263;
            hat(u,y,k*.043,r,h*.585,pine);hat(u,y+.037,k*.043,r*.82,h*.547,ivory)
         }
       }
    }else if(n===4||n===11){
       for(let k of [-1,1]){
          const x=k*.105,h=.318+.076*k,z=-.064*k;
          stem([x,.142,z],[x,h,z],.008,brass);
          dot(x,h,z,n===4?.129:.086,n===4?.074:.047,.041,k<0||n===11?ivory:honey);
          if(n===4){
             for(let j of [-1,1])leaf(x+.073,h,z,.118,.044,j*.431,k<0?honey:jade);
             for(let j=0;j<3;j++)dot(x-.044+j*.043,h,z+.036,.009,.055-j*.006,.006,indigo);
             dot(x-.084,h+.01,z+.031,.012,.012,.006,ink)
          }else{
             wire([[x-.065,h,z],[x-.096,h+.058,z],[x-.056,h+.117,z],[x-.094,h+.172,z]],ivory,.014);
             dot(x-.103,h+.167,z,.025,.021,.023,ivory);
             stem([x-.117,h+.162,z],[x-.186,h+.143,z],.01,ink);
             leaf(x-.045,h,z+.03,.164,.042,-.109,0xc0d5ce)
          }
       }
    }else if(n===5){
       m.disc(0,.167,0,.157,.047,dye,walnut,23);
       stem([0,.18,0],[0,.426,0],.022);dot(0,.392,0,.066,.066,.066,indigo);
       for(let j=0;j<3;j++)ring(0,.392,0,.17+j*.021,brass,['x','y','z'][j]);
       dot(.101,.515,.059,.025,.026,.025,rose)
    }else if(n===7){
       for(const k of [-1,1]){
         spin(m,k*.091,.143,k*.043,[[0,0],[.047,.039],[.091,.108],[.085,.147],[.044,.174],[0,.176]],k===1?rose:0x963b40,glaze,21);
         for(let i=0;i<12;i++){
            const a=i*2.4;
            dot(.091*k+.081*sin(a),.221+i*.006,k*.043+.079*cos(a),.006,.009,.006,ivory)
         }
         for(let j=0;j<5;j++)leaf(.091*k,.316,.043*k,.086,.026,.256,jade,j*TAU/5)
       }
    }else if(n===8||n===10){
       for(let k of [-1,1])for(let j of [-1,1])stem([k*.196,.145,j*.091],[k*.196,.539,j*.069],.014,k>0?indigo:honey);
       if(n===8){
          wire([[-.209,.54,.069],[0,.511,.069],[.209,.54,.069]],brass);
          stem([0,.52,.068],[0,.411,.04],.009);
          caseAt(0,.352,.04,.178,.126,.151,rose);caseAt(0,.37,.04,.18,.069,.154,indigo);
          caseAt(0,.423,.04,.193,.023,.164,ivory)
       }else{
          caseAt(0,.233,0,.572,.027,.171,ivory);
          for(let k of [-1,1]){
             for(let j=-5;j<=5;j++)stem([k*.196,.519,.068],[k*(.141+j*.025),.242,.068],.0029);
             caseAt(k*.196,.521,0,.036,.041,.159,indigo)
          }
       }
    }else if(n===9){
       for(let i of [-1,1])for(let j of [-1,1])stem([.164*i,.143,.089*j],[.164*i,.236,.089*j],.013,wood);
       caseAt(0,.243,0,.483,.034,.342,teak);caseAt(0,.329,0,.387,.151,.262,indigo);
       for(let j=-3;j<=3;j++)caseAt(j*.056,.328,.135,.013,.146,.026,brass);
       for(let j of [-1,1])m.panel(0,.449,.091*j,.491,.031,.227,ivory,walnut,0,[j*.46,0,0])
    }else if(n===12){
       spin(m,-.04,.144,0,[[.087,0],[.104,.029],[.143,.149],[.124,.224],[.047,.27],[.05,.31],[.039,.314],[.034,.261]],claret,glaze,26);
       ring(-.04,.447,0,.049,brass,'y');pot(m,.162,.142,.077,0,.106,jade,20)
    }else if(n===13){
       m.disc(-.075,.31,-.03,.044,.33,pearl,linen,18);
       spin(m,-.075,.145,-.03,[[.079,0],[.101,.018],[.099,.282],[.041,.329],[.041,.387],[.026,.388],[.026,.299]],cyan,lowE,18);
       m.disc(-.075,.551,-.03,.03,.049,wood,walnut,14);
       for(let i=0;i<2;i++)m.panel(.123,.159+i*.012,.031,.202,.019,.147,ivory,linen,0,[0,i*.237,0]);
       dot(.12,.18,.068,.03,.008,.029,rose)
    }else if(n===14||n===16){
       if(n===14){
          spin(m,0,.144,0,[[.07,0],[.118,.14],[.127,.184],[.111,.187],[0,.131]],jade,glaze,22);
          for(let j=0;j<11;j++)leaf(0,.293,0,.189+.164*hash(7,j),.052,.626+.994*hash(229,j),j%2?pine:olive,j*1.538)
       }else{
          for(let i=0;i<4;i++)for(let j=0;j<5;j++){
             const u=TAU*(j+.331*i)/5;
             leaf(0,.151+i*.019,0,.201-i*.024,.081-i*.012,.156+.271*i,i%2?0xf3b891:ivory,u)
          }
          dot(0,.251,0,.036,.067,.035,honey)
       }
    }else if(n===15){
       m.disc(0,.178,0,.136,.069,brass,bronze,24);hat(0,.454,0,.157,.088,indigo);
       dot(0,.334,0,.096,.149,.096,0xffc06b);ring(0,.564,0,.063,brass);
       for(let j of [-1,1])stem([j*.114,.214,0],[j*.114,.458,0],.013,brass)
    }
 }
 function letterpress103(n,x,y,z,a){
    const [title,body]=editions103[n],tag=1<<n;
    const count=()=>editions103.reduce((acc,_,i)=>acc+((Trips.book.imprints103||0)>>i&1),0);
    const have=()=>Boolean((Trips.book.imprints103||0)&tag);
    const close={kind:'arcStudy10',title:'山海书局 · '+title,wholeFrame:true,exit:{...P}};
    const angle=()=>a+clamp(close.pan,-.78,.78),eye=new V(),aim=new V(x,y+.297,z);
    close.buttons=[['KeyR',()=>have()?'已收藏':'收下藏书票',()=>{
       if(have())return;
       Trips.book.imprints103=(Trips.book.imprints103||0)|tag;Trips.store()
    },'main'],['KeyF','留影',()=>Trips.snapshot('山海书局 · '+title)],['KeyQ','离开',()=>Trips.leave(true)]];
    close.tick=()=>Trips.status((have()?'已收下　':'')+title+'　'+count()+' / '+editions103.length,body);
    close.lens=()=>{
       const turn=angle(),h=clamp(.21+close.tilt,.044,.556);
       eye.set(x+.891*sin(turn),y+.37+h,z+.891*cos(turn));
       Trips.gaze(eye,aim,47)
    };
    Trips.begin(close)
 }
 function read(t,n,source=n,stamp=null){
   const a=lots[t];
   let i=(n*7+t)%directions.length;
   function page(){
     const [name,info,id]=directions[i];
     Trips.pick(a.name+' · '+(n+1)+' 楼',note[t][source]+'<br>'+logs[t][source]+'<br><br>《'+name+'》　'+String(i+1).padStart(2,'0')+' / 04<br><br>'+info,[
       ['下一张','岛民手绘旅行卡',()=>{i=(i+1)%directions.length;page()},true],
       ['去这里看看','前往「'+name+'」的风景',()=>warpTo(id)],
       ['寄一张明信片','打开邮局',()=>Life9.service('post')],
       ['继续逛','收好手帐',()=>{}],
       ...(stamp?[['立体藏书票 · '+editions103[n][0],Trips.book?.imprints103&(1<<n)?'已收藏，随时可以重看':'近看桌上模型，听一段小故事',()=>letterpress103(n,...stamp)]]:[])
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
 // Reuse the detailed workshop fittings across floors. Ground coordinates,
 // collision and actions stay outside the cache, even on invisible floors.
 const fittings=new Map(),samples=group('岚湾里 · 陈设原型',root);
 samples.visible=false;
 let staging=null;
 function fit(m,key,x,y,z,make,angle=0,scale=1){
    let kit=fittings.get(key);
    if(!kit){
      const src=new T.Group(),slots=staging;
      src.name=key;staging=null;
      const q=model(src,false);make(q);q.end();staging=slots;
      // Include one copy in the startup material survey and compression.
      // Hidden floors keep transforms, never a cloned tree per fitting.
      // Far10 can only simplify meshes whose world transforms are fixed.
      // Do not bake the prototype's origin into a distance test for a clone.
      src.traverse(o=>{if(o.isMesh)o.name+=' · 近观'});
      samples.add(src);kit={src,pool:[]};fittings.set(key,kit)
    }
    if(staging){staging.push({kit,parent:m.parent,x,y,z,angle,scale});return}
    const g=kit.src.clone(true);g.position.set(x,y,z);g.rotation.y=angle;if(Array.isArray(scale))g.scale.set(...scale);else g.scale.setScalar(scale);
    m.parent.add(g)
 }
 function mount(slots,active){
    for(const v of slots){
      if(active){
        const g=v.kit.pool.pop()||v.kit.src.clone(true);
        g.position.set(v.x,v.y,v.z);g.rotation.y=v.angle;if(Array.isArray(v.scale))g.scale.set(...v.scale);else g.scale.setScalar(v.scale);
        v.parent.add(g);v.node=g
      }else{
        v.parent.remove(v.node);v.kit.pool.push(v.node);v.node=null
      }
    }
 }
 const clayShape=n=>[1,0,0,0,3,2,2,1,0,2,2,0,1,2,3,0,1,2,1,0,0,0,3,1,0,3,3,3,2,2,2][n];
 const clayTone=[0xa55938,0x447e7c,0x85b9aa,0x9f5235,0x7eb9bc,0xa6a372,0xaa4b2c,0xf1ebd7,0x262829,0x8e4429,0x489191,0xa1a181,0x5591a4,0xe8ceaf,0x765448,0xeee7d4,0x2d5981,0xb45839,0x819968,0x395975,0xffeed8,0x749a82,0xe7dcd0,0x9c4232,0xe8c096,0x4f9094,0x687d7d,0xb55056,0xbe8660,0x945531,0xb67855];
 // A burnished, squat teapot with a fully swept handle and a rolled lip.
 // The display piece, work sample and tea service have different scales.
 const redware=R8.finish('朱泥 · 磨砂',islandTextures.stone,[3.7,4.1,3.7],3.71,.042,49,0x49362c,.92);
 function kettle(m){
    const c=0xab5838,umber=0x783523;
    const vessel=(profile,tint)=>{
       const path=new T.CatmullRomCurve3(profile.map(([r,h])=>new V(r,h,0)),false,'centripetal');
       spin(m,0,0,0,path.getPoints(profile.length*3).map(p=>[max(0,p.x),p.y]),tint,redware,52)
    };
    vessel([[0,.021],[.296,.02],[.312,0],[.36,.001],[.376,.048],[.389,.082],[.481,.127],[.576,.238],[.591,.367],[.534,.512],[.413,.629],[.319,.661],[.323,.711],[.304,.728],[.28,.704],[.28,.639],[0,.62]],c);
    vessel([[0,.691],[.28,.697],[.324,.719],[.347,.743],[.321,.764],[.189,.806],[.084,.821],[.059,.85],[.105,.9],[.082,.947],[0,.969]],0xb8643c);
    for(let [r,h] of [[.35,.039],[.327,.698],[.339,.751]])m.hoop(0,h,0,r,.008,umber,redware,'y',46);
    for(let s of [-1,1]){
      m.pipe([[s*.49,.478,0],[s*.562,.593,0],[s*.504,.67,0],[s*.393,.604,0]],.043,umber,redware,12,30);
      m.pole([s*.509,.614,-.067],[s*.509,.614,.067],.035,brass,bronze,14)
    }
    const handle=u=>[.514*cos(u),.604+.789*sin(u),0];
    m.pipe(Array.from({length:39},(_,j)=>handle(j*PI/38)),.038,0x734424,walnut,14,96);
    // The grip is one continuous cane winding, not a series of cylinders.
    m.pipe(Array.from({length:281},(_,j)=>{
       const u=.973+1.195*j/280,[x,y]=handle(u),v=j*TAU/10;
       return [x+.039*cos(v)*cos(u),y+.039*cos(v)*sin(u),.039*sin(v)]
    }),.012,0xd5a263,walnut,6,392);
    const spout=(u,i,dr=0)=>{
      const a=i*TAU/22,r=.049+.126*(1-u)**2+.018*u**7-dr;
      const dx=.536,dy=.417-.055*TAU*cos(TAU*u),h=hypot(dx,dy);
      return [.444+dx*u-r*sin(a)*dy/h,.285+.417*u-.055*sin(TAU*u)+r*sin(a)*dx/h,r*cos(a)]
    };
    for(let i=0;i<22;i++){
      for(let j=0;j<22;j++){
         let a=j/22,b=(j+1)/22;
         m.face(spout(a,i),spout(b,i),spout(b,i+1),spout(a,i+1),c,redware)
      }
      m.face(spout(1,i),spout(1,i+1),spout(1,i+1,.017),spout(1,i,.017),c,redware);
      m.face(spout(1,i,.017),spout(1,i+1,.017),spout(.81,i+1,.017),spout(.81,i,.017),0x4c2012,redware)
    }
 }
 function clayTools(m){
    // Open slip cups, banding wheel, cut-off wire, wedge of fresh clay.
    for(let i=0;i<4;i++){
      const X=(i-1.5)*.254,H=.108+.029*(i%3);
      spin(m,X,0,0,[[0,0],[.083,0],[.098,.015],[.093,H],[.082,H+.008],[.076,H-.008],[.077,.044],[0,.047]],i===1?0x85513e:shell,glaze,16);
      m.disc(X,H-.024,0,.078,.008,[0x88b9b5,0xaf4a28,0xe2d4b9,0x465771][i],glaze,18);
      if(i<2){
        m.pole([X,.062,0],[X+.08,.412,.024],.012,wood,walnut,7);
        m.pole([X+.071,.371,.022],[X+.08,.423,.024],.014,brass,bronze,7);
        m.bulb(X+.089,.461,.027,.02,.044,.019,0x744531,linen,[0,0,-.22])
      }
    }
 }
 function wetBench(m){
    m.disc(-.726,.04,.021,.378,.08,obsidian,bronze,36);
    m.disc(-.726,.098,.021,.319,.038,pearl,stone,36);
    for(let r of [.296,.273,.25])m.hoop(-.726,.117,.021,r,.002,ash,bronze,'y',28);
    spin(m,-.726,.118,.021,[[0,0],[.113,0],[.146,.023],[.195,.113],[.199,.162],[.176,.258],[.145,.28],[.154,.32],[.123,.32],[.12,.266],[.163,.16],[.094,.056],[0,.052]],0xc5835c,redware,36);
    for(let k=0;k<6;k++)m.hoop(-.726,.132+k*.024,.021,.138+.058*sin(.27*k),.005,0xb4754a,redware,'y',29);
    for(let i=0;i<2;i++)m.bulb(.183+i*.167,.076,.26,.117,.083,.103,0xc69370,redware);
    fit(m,'化妆土与细笔',.61,.008,-.199,clayTools);
    for(let j=0;j<3;j++){
      const X=.632+j*.089;
      m.pole([X,.028,.04],[X+.14,.028,.383],.017,teak,walnut,6);
      m.pole([X+.13,.028,.366],[X+.184,.028,.435],.009,brass,bronze,6)
    }
    m.pipe([[-.208,.015,-.282],[-.047,.017,-.127],[.163,.017,-.271]],.004,brass,bronze,4,12);
    for(let k of [-.208,.163])m.pole([k-.062,.021,-.281],[k+.046,.021,-.281],.018,teak,walnut,8);
    pot(m,-1.547,0,-.11,2,.266,0xcda88b);
    m.bulb(-1.537,.066,.231,.112,.062,.076,creme,linen)
 }
 function potterStation(m,x,y,z,n){
    // A free-standing wheel takes the visitor from centring to trimming
    // without changing the original 1F glaze session or the saved vessel.
    fit(m,'岩汀 · 拉坯示范席',x,y,z,q=>{
      round(q,0,0,0,1.396,1.292,.085,.437,0x73553d,walnut);
      round(q,0,.085,0,1.218,1.134,.468,.391,0x65817a,walnut);
      round(q,0,.551,0,1.327,1.219,.096,.404,pearl,stone);
      q.panel(0,.464,-.563,.726,.115,.046,ink,bronze);
      q.panel(0,.464,-.591,.571,.023,.022,creme,lamp);
      spin(q,0,.647,0,[[.341,0],[.426,.001],[.541,.088],[.572,.194],[.531,.196],[.482,.132],[.393,.086],[.332,.082]],0xd7b893,glaze,34);
      q.disc(0,.723,0,.316,.152,ink,bronze,32);
      q.disc(0,.807,0,.357,.045,0xc0b196,bronze,42);
      for(let i=0;i<4;i++)q.hoop(0,.832,0,.23+i*.029,.003,obsidian,bronze,'y',42);
      q.bulb(-.368,.815,-.131,.068,.049,.099,0xe9bc74,linen);
      q.pole([.194,.832,-.225],[.282,.871,.268],.013,wood,walnut,7);
      letters(q.parent,0,.293,-.572,'拉 坯','THROWING',.69,PI)
    });
    bodyAt(x,z,1.377,1.268,y,y+1.26,'wheel');
    const node=group('岩汀 · 轮制步骤',m.parent,x,y+.832,z);
    const claySteps=[
      [[0,0],[.187,0],[.183,.066],[.142,.136],[.087,.162],[0,.167]],
      [[0,0],[.157,0],[.183,.074],[.166,.167],[.124,.179],[.085,.164],[.076,.064],[0,.047]],
      [[0,0],[.113,0],[.13,.049],[.184,.161],[.173,.266],[.148,.29],[.136,.278],[.15,.175],[.081,.04],[0,.04]],
      [[0,0],[.113,0],[.119,.035],[.158,.081],[.187,.166],[.179,.236],[.111,.287],[.108,.326],[.123,.337],[.09,.337],[.085,.271],[.153,.188],[.121,.09],[0,.04]]
    ];
    const pieces=claySteps.map((p,i)=>{
       const g=group('泥坯 '+i,node),q=model(g,false);
       spin(q,0,0,0,p,0xc68c64,redware,42);
       q.end();g.visible=i===3;return g
    });
    spot(x,y,z-1.18,1.358,'拉坯 · 提拉与收口',()=>{
      let step=0,turn=0;
      const set=i=>{step=i;pieces.forEach((g,k)=>g.visible=k===step)};
      const s={kind:'arcWheel10',title:note[0][n]+' · 拉坯',buttons:[
        ['KeyE',()=>['开孔','提拉','收口','重新揉泥'][step],()=>set((step+1)%4),'main'],
        ['KeyC','侧面与俯视',()=>s.tilt=s.tilt>.23?0:.59],
        ['KeyF','留影',()=>Trips.snapshot(note[0][n])],['KeyQ','离开',()=>Trips.leave()]],
        enter(){set(0)},tick(dt){
          turn+=dt*1.32;node.rotation.y=turn;
          Trips.status(['定中心','开孔','提拉','收口'][step],['让泥团在轮心转稳。','拇指轻压泥心，留出底厚。','托住内外壁向上提拉。','收拢肩部，修出外翻的口沿。'][step])
        },
        lens(){
          const a=s.pan,r=.997,k=clamp(.378+s.tilt,.061,1.34);
          Trips.gaze(new V(x+r*sin(a)*cos(k),y+.958+r*sin(k),z-r*cos(a)*cos(k)),new V(x,y+.958,z),39)
        },
        free(){set(3);node.rotation.y=0}
      };return Trips.begin(s)
    })
 }
 function thrown(m,n){
   if(n===9){kettle(m);return}
   const k=clayShape(n),c=clayTone[n],raw=n===30||n===6;
   const body=raw?redware:glaze;
   const edge=n===15?0x265886:n===8?0xb58952:0xd5ae7d;
   if(n===24){
      spin(m,0,0,0,[[.36,0],[.42,.04],[.21,.09],[.06,.16],[.045,.6],[.248,.604],[.509,.65],[.36,.97],[.16,1.066],[0,1.066]],c,glaze,32);
      m.disc(0,.591,0,.257,.056,chalk,lamp,26);return
   }
   if(n===14||n===26){
      pot(m,0,0,0,3,.77,c,36);
      if(n===14){
        spin(m,0,.11,0,[[.22,0],[.14,.16],[.08,.41],[.29,.48],[.29,.51],[0,.51]],c,glaze);
        m.disc(0,.79,0,.087,.34,chalk,linen,20);
        m.bulb(0,1.021,0,.026,.061,.024,creme,lamp)
      }else{
        m.bulb(0,.16,0,.168,.101,.144,c,glaze);
        m.pole([0,.219,0],[.49,.96,0],.012,wood,walnut,6)
      }
      return
   }
   if(n===22||n===13){
      const p=ceramics[k],pt=(a,i)=>{
        const [r,h]=p[i],b=sin(8*a)*h;
        return [r*(1+.13*b)*cos(a),h+.10*b,r*(1+.13*b)*sin(a)]
      };
      for(let i=1;i<p.length;i++)for(let j=0;j<64;j++){
        const a=TAU*j/64,b=TAU*(j+1)/64;
        m.face(pt(a,i-1),pt(a,i),pt(b,i),pt(b,i-1),i===6?edge:c,glaze)
      }
   }else spin(m,0,0,0,ceramics[k],c,body,34);
   if([10,29,17].includes(n)){
     spin(m,0,.761,0,[[.21,0],[.36,.082],[.348,.113],[.134,.166],[.082,.18],[.073,.217],[.111,.242],[.078,.292],[0,.30]],c,body,28);
     m.hoop(0,.86,0,.354,.012,edge,body,'y',34);
     if(n===17){
       for(let i=0;i<8;i++)m.disc(.217*cos(i*PI/4),.911,.217*sin(i*PI/4),.032,.009,ink,plain,8);
       for(let s of [-1,1])m.pipe([[s*.455,.454,0],[s*.64,.56,0],[s*.615,.711,0],[s*.337,.65,0]],.044,c,body);return
     }
     // Hollow, tapered S-spout, trimmed mouth and rolled lip.
     const flow=(u,a,b=0)=>{
       const w=(.048+.138*pow(1-u,2)+.02*u**8-b)*(n===10?.76:1);
       return [.379+u*(n===10?.834:.615)-sin(a)*w*.78,.32+.493*u-.078*sin(u*TAU)+sin(a)*w*.63,cos(a)*w]
     };
     for(let i=0;i<14;i++){
       const a=i*TAU/14,b=(i+1)*TAU/14;
       for(let j=0;j<10;j++)m.face(flow(j/10,a),flow(j/10,b),flow((j+1)/10,b),flow((j+1)/10,a),c,body);
       m.face(flow(1,a),flow(1,b),flow(1,b,.019),flow(1,a,.019),edge,body);
       m.face(flow(1,a,.019),flow(1,b,.019),flow(.89,b,.019),flow(.89,a,.019),ink,plain)
     }
     m.pipe([[-.32,.629,0],[-.704,.685,0],[-.848,.456,0],[-.69,.247,0],[-.418,.223,0]],.063,c,body,8,19)
   }
   if(n===23)for(let s of [-1,1])m.pipe([[s*.183,1.04,0],[s*.47,1.08,0],[s*.598,.886,0],[s*.475,.622,0]],.048,c,body);
   if(n===12)m.pipe(Array.from({length:130},(_,i)=>{
      const a=i*.43,h=.208+.0047*i,r=h<.34?.52+.44*(h-.175):.588-.15*max(0,h-.34)-.227*max(0,h-.619)/.2;
      return [cos(a)*r,h,sin(a)*r]
   }),.013,pearl,glaze,5,180);
   if(n===5||n===15||n===19){
     for(let i=0;i<6;i++){
       const a=i*TAU/6,pt=(u,f)=>{
         const b=a+.62*(u-.5),r=(k===0?.689:.49)+.095*(u-.5);
         return [r*sin(b),.371+(u-.5)*.206+f*.099*sin(u*PI),r*cos(b)]
       };
       for(let j=0;j<9;j++)m.face(pt(j/9,-1),pt(j/9,1),pt((j+1)/9,1),pt((j+1)/9,-1),edge,glaze);
       if(n===19)m.face(pt(.19,0),pt(0,0),pt(-.21,-1),pt(-.21,1),edge,glaze)
     }
   }
   if(n===7||n===18||n===21||n===16)spray(m,0,k===1?1.123:.387,0,.83,11,n,olive,n!==21);
   if(n===6||n===28)for(let s of [-1,1])pot(m,s*.722,0,.049,s>0?1:2,.421,s>0?0x724538:0xc68558,22);
   if(n===2||n===21)m.pipe([[.722,.519,0],[1.02,.554,0],[.897,.258,0],[.525,.284,0]],.051,c,glaze);
   if(k===0||k===3)m.hoop(0,k===0?.597:.24,0,k===0?.783:.924,.012,edge,glaze,'y',38)
 }
 function specimen(m,n,x,y,z,size=1,a=0){
    fit(m,'陶作 · '+note[0][n],x,y,z,q=>thrown(q,n),a,size)
 }
 // A plank-on-frame coastal cutter. The hull, sailcloth and its seam
 // allowances follow their own station curves instead of flat triangles.
 function cutter(m){
   const hull=(u,s,k)=>{
     const b=sin(PI*u)**.65,d=.15*(1-u)+.478*b;
     return [(u-.5)*4.35+.21*u*(k-1),.243+.393*k+.22*(2*u-1)**2,s*d*(.24+.76*sin(k*PI/2))]
   };
   const seam=[0,.23,.68,.75,.925,1];
   for(let j=0;j<28;j++){
     const a=j/28,b=(j+1)/28;
     for(let s of [-1,1]){
       for(let k=0;k<5;k++){
          const v=seam[k],w=seam[k+1];
          m.face(hull(a,s,v),hull(a,s,w),hull(b,s,w),hull(b,s,v),[claret,0x174c56,pearl,teal,brass][k],k===4?bronze:walnut)
       }
       for(let i=0;i<6;i++){
          const p=(u,v)=>hull(u,s*v/6,1);
          m.face(p(a,i),p(a,i+1),p(b,i+1),p(b,i),i%2?0xd7ab77:lightAsh,walnut)
       }
       if(j%2===0)m.pole(hull(a,s,1),hull(a+.0001,s,1.0).map((v,i)=>v+(i===1?.158:0)),.009,brass,bronze,5)
     }
     m.face(hull(a,-1,0),hull(b,-1,0),hull(b,1,0),hull(a,1,0),claret,walnut)
   }
   for(let i=0;i<5;i++)m.face(hull(0,-1,seam[i]),hull(0,1,seam[i]),hull(0,1,seam[i+1]),hull(0,-1,seam[i+1]),teak,walnut);
   for(let s of [-1,1]){
      m.pipe(Array.from({length:15},(_,i)=>{const p=hull(i/14,s,1);p[1]+=.158;return p}),.008,pearl,linen,4,28);
      const x=s*.977;
      m.panel(x,.061,0,.159,.122,1.015,iron,bronze);
      for(let f of [-1,1])m.pole([x,.07,f*.415],[x,.446,f*.242],.046,brass,bronze,8)
   }
   round(m,-.28,.624,0,1.396,.711,.199,.187,pearl,stone,3);
   round(m,-.28,.816,0,1.449,.761,.037,.199,teak,walnut,3);
   for(let i=0;i<4;i++)for(let s of [-1,1])m.pole([-.703+i*.291,.75,s*.352],[-.703+i*.291,.75,s*.369],.049,iron,bronze,12);
   m.disc(.276,2.077,0,.034,2.825,wood,walnut,13);
   m.pole([.276,1,0],[-1.842,.992,-.104],.031,brass,bronze,8);
   for(let s of [-1,1]){
     m.pole([.276,3.451,0],[s*2.088,.844,0],.009,iron,bronze,5);
     m.pole([.276,2.936,0],[.14,.646,-.54*s],.008,brass,bronze,5);
     const sail=(v,u)=>{
       const e=(1-u)*(s>0?1.693:1.934),f=sin(PI*v);
       return [.276+s*(.055+e*v),1.074+(s>0?1.982:2.281)*u+.077*v*(1-u),
          .27*f*(1-u*u)+v*e*(s>0?.094:-.061)]
     };
     for(let j=0;j<12;j++)for(let i=0;i<16;i++){
       const v=j/12,w=(j+1)/12,u=i*.0614,r=u+.0614;
       m.face(sail(v,u),sail(w,u),sail(w,r),sail(v,r),i===1||s<0&&i===10?teal:i===2?0xd9965b:s>0?0xf4e3bc:pearl,linen)
     }
     for(let i=0;i<=5;i++)m.pipe(Array.from({length:9},(_,j)=>sail(j/8,i*.187)),.008,0xc2a77f,linen,4,10);
   }
   m.face([.27,3.46,0],[-.128,3.394,.081],[-.344,3.428,.034],[.27,3.263,0],apricot,linen)
 }
 function boat(m,x,y,z,k,a=0){fit(m,'帆骨 · 月牙号',x,y,z,cutter,a,k)}
 function banker(m,x,y,z){
    m.disc(x,y+.024,z,.173,.048,brass,bronze,18);
    m.pole([x,y,z],[x,y+.64,z],.024,brass,bronze,8);
    m.pipe([[x,y+.59,z],[x,y+.701,z],[x,y+.714,z+.19],[x,y+.61,z+.26]],.017,brass,bronze,6,12);
    spin(m,x,y+.626,z+.26,[[0,.01],[.075,.006],[.181,-.059],[.24,-.176],[.224,-.18],[.203,-.131],[0,-.115]],0x285b51,glaze,18);
    m.disc(x,y+.47,z+.26,.209,.015,chalk,lamp,16)
 }
 function volume(m,x,y,z,t,n,w=1.19){
    const d=w*.515,p=w*.253;
    for(let s of [-1,1]){
      const X=x+s*p;
      m.panel(X,y+.013,z,w*.507,.026,d+.051,lots[t].accent,linen);
      m.panel(X,y+.068,z,w*.488,.086,d,0xddd2bd,plain);
      for(let i=0;i<5;i++)m.panel(X,y+.038+i*.016,z+.003,w*.489,.006,d,pearl,plain);
      const page=R8.printOn(m.parent,folio(t,n),X,y+.117,z,w*.494,d,0,false,-PI/2);
      // Arc each half independently about the sewn spine, keeping the print continuous.
      const g=page.geometry=new T.PlaneGeometry(w*.494,d,12,1),u=g.attributes.uv,a=g.attributes.position;
      for(let i=0;i<a.count;i++){
        const v=u.getX(i),r=s<0?1-v:v;
        u.setX(i,(s>0?.5:0)+v*.5);
        a.setZ(i,w*(.049*sin(PI*r)+.015*r))
      }
      g.computeVertexNormals()
    }
    m.panel(x,y+.116,z+.046,.029,.01,d+.073,claret,linen);
    m.pole([x,y+.116,z+d/2+.079],[x,y+.032,z+d/2+.219],.015,claret,linen,6)
 }
 function drafting(m){
    round(m,0,.004,0,4.16,1.616,.04,.358,0xab9473,walnut,3);
    for(let s of [-1,1]){
       const x=s*1.484;
       m.panel(x,.446,0,.283,.858,1.084,wood,walnut);
       m.panel(x,.15,0,.317,.093,1.11,brass,bronze);
       for(let j=0;j<2;j++){
          const X=s*(.497+1.123*j);
          m.disc(X,.388,.999,.056,.649,brass,bronze,8);
          m.disc(X,.099,.999,.235,.106,teak,walnut,16);
          m.disc(X,.712,.999,.283,.089,verdigris,linen,20)
       }
    }
    round(m,0,.819,0,4.331,1.48,.121,.285,0xb99572,walnut,4);
    m.panel(0,.944,0,2.376,.008,1.051,0x41605b,linen);
    m.panel(0,.793,.621,3.755,.038,.046,creme,lamp);
    banker(m,1.681,.94,-.355);
    for(let k=0;k<4;k++){
      const X=1.216+k*.061;
      m.pole([X,.961,.287],[X+.044,.961,-.18],.016,k%2?brass:claret,walnut,6)
    }
 }
 function toolsFor(m,t,n,x,y,z){
    const name=note[t][n];
    if(!t&&/砂壶|轮制|瓷土|陶罐|水注|器物|釉色/.test(name)){
      fit(m,'湿作 · 修坯与施釉',x,y+.009,z,wetBench)
    }else if(!t&&!/书架|茶室/.test(name)){
      for(let s of [-1,1]){
         m.disc(x+s*.702,y+.058,z,.467,.116,0x8b7766,bronze,24);
         m.disc(x+s*.702,y+.123,z,.429,.026,pearl,stone,26);
         specimen(m,s===1?n:n===9?2:9,x+s*.702,y+.136,z,s<0?.176:.264,s*.48)
      }
      m.disc(x-1.594,y+.171,z,.149,.342,0x875545,walnut,17);
      for(let i=0;i<6;i++){
        const X=x-1.61+.069*(i-2);
        m.pole([x-1.58,y+.083,z],[X,y+.647,z+.044*(i%2)],.016,wood,walnut,6);
        m.bulb(X,y+.682,z+.044*(i%2),.023,.063,.024,i%2?claret:creme,linen)
      }
    }else if(t===1&&/织物|帆布|拼色|蓝染|色卡|材料/.test(name)){
      for(let j=0;j<6;j++){
        const X=x-1.432+j*.502;
        m.pole([X,y+.134,z-.531],[X,y+.134,z+.522],.117,creme,walnut,12);
        m.pole([X,y+.134,z-.5],[X,y+.134,z+.428],.133,colours[j+1],linen,16);
        m.pole([X,y+.134,z+.522],[X,y+.134,z+.524],.064,ink,plain,10)
      }
    }else if(/茶|餐厅|客厅|沙龙/.test(name)){
      specimen(m,9,x-.22,y+.009,z,.211);
      for(let k of [-1,1])pot(m,x+k*.86,y+.01,z+.193,0,.112,pearl);
      if(t===2)return;
      m.panel(x-1.632,y+.057,z,.616,.114,.722,0x703b2a,walnut);
      for(let k=0;k<8;k++)m.panel(x-1.861+k*.065,y+.123,z,.041,.019,.687,lightAsh,walnut)
    }else{
      volume(m,x,y+.009,z,t,n,1.638);
      if(t===2)return;
      for(let i=0;i<3;i++){
        const Y=y+.056+i*.111,X=x-1.533;
        m.panel(X,Y,z,.747,.107,.569,colours[(i+n)%12],linen,0,[0,.089*i,0]);
        m.panel(X,Y,z+.015,.702,.076,.566,sand,plain,0,[0,.089*i,0])
      }
    }
 }
 // The three porous screens have the same footprint. Each one has two
 // finished faces, since a visitor can walk round into the other room.
 function divide(m,t){
   const c=lots[t].accent;
   round(m,0,0,0,4.537,.626,.318,.183,teak,walnut,3);
   m.panel(0,.287,0,4.481,.055,.644,brass,bronze);
   for(let s of [-1,1]){
      m.panel(s*2.129,1.553,0,.116,3.101,.46,wood,walnut);
      m.panel(0,.15,s*.307,4.207,.043,.025,creme,lamp);
      m.panel(0,2.924,s*.222,4.319,.046,.038,chalk,lamp)
   }
   m.panel(0,3.03,0,4.537,.166,.587,teak,walnut);
   if(t===1){
     for(let j=-11;j<=11;j++)for(let s of [-1,1]){
       const X=j*.167,A=[X-.17*s,.319,-.08*s],B=[X+.17*s,2.947,.08*s];
       m.pole(A,B,.022,j%4?0xe0c8a5:brass,j%4?linen:bronze,6);
       if(s>0)m.pole([X,1.53,0],[X,1.74,0],.049,c,linen,6)
     }
     for(let i=0;i<3;i++)m.panel(0,.79+i*.822,0,4.187,.035,.199,brass,bronze)
   }else if(t===0){
     for(let i=-8;i<=8;i++){
       const X=i*.236;
       m.disc(X,1.63,0,.012,2.626,brass,bronze,5);
       for(let j=0;j<8;j++){
         const k=j+.83*sin(i*.49),v=k<2?0x925238:k<3?0xd3906b:k<4?0xd5b289:k<5?0xdfe2cc:k<6?0x93b9a4:0x52807a;
         if(k>5&&hash(i,j)<.42)continue;
         m.panel(X,.51+j*.316,0,.203,.27,.098,v,glaze,0,[0,.50*sin(i*.72+j*.41),0])
       }
     }
   }else{
     for(let j=0;j<5;j++){
       const Y=.355+j*.511;
       m.panel(0,Y,0,4.206,.046,.527,teak,walnut);
       for(let k=-1;k<=1;k++){
          const X=k*1.36;
          m.panel(X+.539,Y+.261,0,.044,.514,.477,wood,walnut);
          if((j+k)%3===1)continue;
          for(let i=0;i<7;i++){
            let h=.256+.136*hash(k+i,j);
            m.panel(X-.613+i*.122,Y+.024+h*.5,0,.118,h,.327,colours[(i+j*5+k+12)%12],linen);
            for(let s of [-1,1])m.panel(X-.613+i*.122,Y+.089,s*.166,.102,.017,.012,brass,bronze)
          }
       }
     }
   }
 }
 function screen(m,t,x,y,z,a=0){
   fit(m,['釉色帘','编缆','透光书格'][t],x,y,z,q=>divide(q,t),a);
   bodyAt(x,z,4.537,.637,y,y+3.115,'screen',a/rad)
 }
 function bank(m,t,n,x,y,z,a=0){
    const floorIndex=lots[t].levels.findIndex(v=>v.y===y);
    fit(m,'工坊 · 长桌',x,y,z,drafting,a);
    const g=group(note[t][n]+' · 工具',m.parent,x,y,z,a),q=model(g,false);
    toolsFor(q,t,n,0,.94,0);
    let stamp=null;
    if(t===2){
       const px=x-1.526*cos(a),pz=z+1.526*sin(a);
       stamp=[px,y+.941,pz,a];
       fit(m,'山海藏书票 · '+floorIndex,px,y+.941,pz,k=>pocket103(k,floorIndex),a)
    }
    q.end();
    bodyAt(x,z,4.346,1.502,y,y+.946,'table',a/rad);
    for(let s of [-1,1])for(let j=0;j<2;j++){
      const X=s*(.497+1.123*j);
      bodyAt(x+cos(a)*X+sin(a),z-sin(a)*X+cos(a),.553,.556,y,y+.766,'seat',a/rad)
    }
    const literary=spot(x+sin(a)*1.835,y,z+cos(a)*1.835,1.946,t===0?'看制陶笔记 · '+note[t][n]:'翻阅 · '+note[t][n],()=>read(t,floorIndex,n,stamp));
    if(stamp)bookpieces103.push({floor:floorIndex+1,spot:literary,stamp})
 }
 function readingWall(m,t,n,x,y,z,width){
   const c=lots[t].accent;
   m.panel(x,y+1.644,z,width,3.287,.309,c,walnut);
   m.panel(x,y+3.228,z+.314,width+.081,.112,1.058,teak,walnut);
   m.panel(x,y+3.151,z+.653,width-.107,.039,.077,creme,lamp);
   m.panel(x,y+.298,z+.187,width-.158,.043,.064,brass,bronze);
   for(let s of [-1,1]){
     m.panel(x+s*(width/2-.14),y+1.631,z+.246,.089,3.208,.185,brass,bronze);
     m.panel(x+s*(width/2-.14),y+1.631,z+.345,.038,3.133,.029,chalk,lamp)
   }
   framePrint(m,x,y+1.722,z+.175,min(width-.945,4.633),t,n);
   bodyAt(x,z+.074,width+.024,.544,y,y+3.306,'showcase')
 }
 function cases(m,t,n,x,y,z,angle=0){
    if(t===2){
      fit(m,'藏书 · '+(n%2),x,y,z,q=>bookrack(q,0,0,0,5.03,2.662,45+n%2),angle);
    }else if(t===0){
      fit(m,'窑架 · '+(n%3),x,y,z,q=>{
        const k=n%3;
        q.panel(0,1.474,-.386,5.14,2.937,.116,k===2?0x694538:0xad7953,walnut);
        for(let i=-2;i<=2;i++)if(i){
           q.panel(Math.sign(i)*(abs(i)-.5)*1.681,1.461,0,.072,2.933,.842,brass,bronze)
        }
        for(let j=0;j<4;j++){
           const y=.156+j*.898;
           q.panel(0,y-.048,0,5.139,.096,.856,0xe2c9aa,stone);
           if(j)q.panel(0,y-.111,.35,5.07,.031,.039,creme,lamp);
           if(j<3)for(let i=-1;i<=1;i++){
              const h=(k*3+j+i+2)%4,u=i*1.681;
              if(h===0)for(let p=0;p<3;p++)pot(q,u,y+.087*p,0,3,.376,clayTone[14+k+i+3*p],16);
              else{
                pot(q,u-.308,y,0,h,.446,clayTone[11+i+3*j+k],16);
                pot(q,u+.362,y,.049,(h+1)%3,.308,clayTone[6+i+4*j+k],16)
              }
           }
        }
      },angle)
    }else{
      // Half-model vitrine with an illuminated sea line and open rigging.
      fit(m,'月牙号 · 肋板龛',x,y,z,q=>{
        q.panel(0,1.498,-.443,5.14,2.997,.088,0x254952,walnut);
        for(let k=-12;k<=12;k++)q.panel(k*.199,1.549,-.381,.061,2.839,.044,0x487175,walnut);
        for(let s of [-1,1])q.panel(s*2.531,1.494,0,.089,2.994,.981,teak,walnut);
        q.panel(0,2.928,0,5.216,.139,1.046,wood,walnut);
        q.panel(0,2.844,.315,5.118,.041,.157,chalk,lamp);
        round(q,0,0,0,5.197,1.026,.311,.174,pearl,tile,3);
        q.panel(0,.219,.514,4.841,.037,.027,brass,bronze);
        q.panel(0,.706,-.34,5.063,.047,.048,chalk,lamp);
        boat(q,0,.311,.043,.697);
        letters(q.parent,1.396,2.251,-.305,'月 牙 号','THE   CRESCENT',1.447)
      },angle)
    }
    bodyAt(x,z,5.19,t===2?.512:t===1?1.04:.89,y,y+3.028,'showcase',angle/rad)
 }
 function lounge(m,x,y,z,c,title){
    fit(m,'海景 · '+c,x,y,z,q=>club(q,0,0,0,c));
    for(let s of [-1,1])bodyAt(x,z+1.358*s,2.822,.99,y,y+1.03,'sofa');
    bodyAt(x,z,1.385,1.387,y,y+.533,'table');
    spot(x,y,z+2.231,1.78,title,()=>takeSeat(x,y,z-1.311,PI,title))
 }
 function goodsFor(t,n){
   const title=note[t][n];
   if(/茶|沙龙|客厅|餐厅/.test(title))return ['coffee','tea','cake','bun'];
   if(/花|草木|叶|林|果园|植物/.test(title))return ['flowers','jam','tea','postcard'];
   if(t===0)return /灯|香/.test(title)?['lamp','oil','soap','flowers']:['tea','salt','soap','flowers'];
   if(/观星|子夜/.test(title))return ['lens','lamp','water','postcard'];
   if(/海下|潜水|潮间带|礁/.test(title))return ['goggles','towel','shell','sunscreen'];
   if(/登|北山|石径|索道|观鸟|飞鸟/.test(title))return ['lens','socks','sun','kit'];
   if(/布|织物|拼色|蓝染/.test(title))return ['breeze','orchid','grove'];
   if(/信|邮局|记|旅行/.test(title))return ['postcard','lamp','lens','tea'];
   return t===1?['sun','lens','towel','water']:['postcard','shell','lamp','flowers']
 }
 function stockBench(m,t,n,x,y,z,id,keys=goodsFor(t,n)){
    const isCloth=keys.includes('grove'),name=note[t][n],dye=lots[t].accent;
    const w=4.35;
    fit(m,'石台 · '+t,x,y,z,q=>{
      round(q,0,0,0,w-.376,1.131,.182,.335,brass,bronze,3);
      round(q,0,.179,0,w-.229,1.192,.727,.421,dye,walnut,4);
      for(let i=-18;i<=18;i++)q.panel(i*.086,.522,.602,.032,.661,.031,teak,walnut);
      round(q,0,.899,0,w-.112,1.257,.046,.473,chalk,lamp,4);
      round(q,0,.944,0,w,1.319,.101,.496,pearl,stone,4)
    });
    const cat=isCloth?'度假衣橱':keys.includes('cake')?'窗边茶点':keys.includes('goggles')||keys.includes('sun')?'出行装备':keys.includes('postcard')?'旅行选物':'工坊伴手礼';
    m.panel(x,y+.545,z+.64,2.916,.51,.036,dye,walnut);
    letters(m.parent,x,y+.55,z+.661,cat,'ISLE   /   '+String(n+1).padStart(2,'0'),2.05);
    bodyAt(x,z,w,1.314,y,y+1.134,'counter');
    const buy=retail(id,lots[t].name+' · '+name+' · '+cat,x,y,z,row(keys,1.045,isCloth?1.319:.94));
    spot(x,y,z+1.477,2.227,'选购 · '+cat,buy);
    return buy
 }
 function foldedLight(m,x,y,z,w,h,d,t){
    const ceiling=y+h,bar=ceiling-.116;
    m.panel(x,bar,z,w,.171,d,0xc09b77,walnut);
    for(let s of [-1,1])m.panel(x+s*(w*.5-.101),bar-.104,z,.075,.044,d-.095,chalk,lamp);
    for(let i=-5;i<=5;i++){
       const X=x+i*w*.078,Y=bar-.18-.133*cos(i*.76+t);
       m.panel(X,(Y+bar)/2,z,.084,bar-Y,d-.072,t===1?teak:lightAsh,walnut);
       if(i%3===0)m.panel(X,Y-.012,z,.06,.031,d-.249,creme,lamp)
    }
 }
 function hangingArc(m,x,y,z,h,w,c){
    // Both the brass suspension rings and the underside diffuser follow
    // the actual socket, including the extra height in the public halls.
    const Y=y+h;
    m.disc(x,Y-.061,z,w,.119,c,walnut,32);
    m.hoop(x,Y-.139,z,w*.91,.037,chalk,lamp,'y',38);
    for(let j=-2;j<=2;j++)lantern(m,x+j*.37*w,Y-.139,z+.28*sin(j*1.71),h-2.947+.26*cos(j*2),.262+.062*cos(j*1.74),j%2?c:brass)
 }
 function plan(t,n){
    const title=note[t][n],salon=/茶|餐厅|起居室|沙龙|客厅/.test(title),archive=/书架|书局|藏书|图鉴|书信|图书馆|邮局/.test(title);
    const sail=t===1&&/船|艇|海洋工坊|典藏|航线|纪念/.test(title);
    const type=salon?0:archive?1:sail?2:/材料|色|织|帆布|叶|花|砂壶|香|陶罐|双耳/.test(title)?3:4;
    const v=lots[t].levels[n],x=lots[t].x,z=lots[t].z;
    const left=x-max(5.55,min(6.832,x-v.x+v.w/2-6.183)),right=x+min(7.024,v.x+v.w/2-x-7.079);
    return {type,left,right,z1:z+[.747,-.62,.283,-.28,.528][type],z2:z+[-.705,.677,-.611,.533,-.187][type],
       view:min(v.door-3.009,z+v.d*.252),archive,sail,salon}
 }
 // Floor finishes follow the seating groups, with a stitched border and
 // alternating woven wefts. Keep lighting and contact below chair seats.
 function weave(m,t,x,y,z,w=5.621,d=4.72,style=0,a=0){
    fit(m,'手织地毯 '+[t,w,d,style].join('/'),x,y,z,q=>{
       const tones=[[0xd4a37d,0x854b36,0xeed4aa],[0x60858a,0x204e5a,0xdad3b2],[0x8c9c7b,0x546b53,0xe9d4a2]][t];
       const P=e=>shape(0,0,w-e,d-e,min((d-e)*.495,.91+.475*style-e*.244),9);
       round(q,0,.001,0,w,d,.005,.91+.475*style,tones[0],linen,9);
       for(let [e,k,r] of [[.052,1,.052],[.191,2,.021],[.268,1,.014],[.437,2,.035]]){
          const A=P(e),B=P(e+r),p=([x,z])=>[x,.007,z];
          for(let i=0;i<A.length;i++){
            const j=(i+1)%A.length;
            q.face(p(A[i]),p(A[j]),p(B[j]),p(B[i]),tones[k],linen)
          }
       }
       const span=(w/2-min(d*.49,.91+.475*style))*.93;
       if(span>.28)for(let s of [-1,1])for(let i=-10;i<=10;i++){
          const x=span*i/11,z=s*(d/2-.169),u=.037;
          q.face([x-u,.008,z],[x,.008,z-u],[x+u,.008,z],[x,.008,z+u],i%3?tones[2]:tones[1],linen)
       }
       for(let j=0;j<3;j++){
         const point=u=>[(u-.5)*(w-.97),.007,(d*.5-.58)*(.49*sin(u*TAU+style)+.119*cos(3*u*TAU)+.091*j)];
         for(let i=0;i<38;i++){
            const p=point(i/38),r=point((i+1)/38);
            q.face(p,r,[r[0],.007,r[2]+.017],[p[0],.007,p[2]+.017],j===1?tones[1]:tones[2],linen)
         }
       }
    },a)
 }
 // Curved casework cut from the same plan at every elevation; the seat,
 // shadow line, piping and oak cap all turn around the same centre.
 function curveBand(q,x,z,r0,r1,h,H,start,end,c,mat,steps=26){
    const p=(r,y,a)=>[x+r*sin(a),y,z-r*cos(a)];
    for(let i=0;i<steps;i++){
       const a=L(start,end,i/steps),b=L(start,end,(i+1)/steps);
       q.face(p(r0,h,a),p(r0,h,b),p(r0,H,b),p(r0,H,a),c,mat);
       q.face(p(r1,h,b),p(r1,h,a),p(r1,H,a),p(r1,H,b),c,mat);
       q.face(p(r0,H,a),p(r0,H,b),p(r1,H,b),p(r1,H,a),c,mat);
       q.face(p(r0,h,b),p(r0,h,a),p(r1,h,a),p(r1,h,b),c,mat)
    }
    for(let a of [start,end])q.face(p(r0,h,a),p(r1,h,a),p(r1,H,a),p(r0,H,a),c,mat)
 }
 function shadeTree(q,x,y,z,h=1){
   spin(q,x,y,z,[[.012,0],[.271,0],[.314,.078],[.372,.491],[.381,.54],[.352,.564],[.302,.535],[.266,.418],[0,.421]],0xd0b392,stone,22);
   q.disc(x,y+.471,z,.322,.035,0x53402e,plain,18);
   spray(q,x,y+.51,z,.683,13,213,olive,false);
   const limb=(u,b=0)=>[x+h*(.114*sin(u*TAU)+b*u*u),y+.438+u*1.853*h,z+.099*cos(5*u)*h];
   q.pipe([limb(0),limb(.26),limb(.54),limb(.91),limb(1)],.039,wood,walnut,6,14);
   for(let i=-2;i<=2;i++){
      const a=i*2.367,U=limb(.507+.085*i),V=limb(.973-.031*i*i,.72*sin(a));
      V[2]+=.681*cos(a);
      q.pipe([U,[U[0]+.208*sin(a),U[1]+.316,U[2]+.086*cos(a)],V],.018,wood,walnut,5,10);
      spray(q,...V,.532+.061*i,16,383+i,0x517551,false)
   }
 }
 function spotBar(q,x,z,y,w){
    q.panel(x,y-.063,z,w,.116,.143,0x544235,bronze);
    q.panel(x,y-.13,z,w-.04,.023,.056,pearl,lamp);
    for(let k=-1;k<=1;k++){
       const X=x+w*.382*k;
       q.disc(X,y-.183,z,.052,.178,brass,bronze,8);
       q.pole([X,y-.211,z],[X,y-.363,z-.082],.103,teak,bronze,12);
       q.pole([X,y-.359,z-.081],[X,y-.382,z-.091],.085,chalk,lamp,12)
    }
 }
 function fanLight(q,x,y,z,r,t){
   const a=[0xad6c43,0x20605e,0x466247][t];
   q.disc(x,y-.115,z,r,.193,0xe2cba5,stone,44);
   q.hoop(x,y-.226,z,r*.94,.026,creme,lamp,'y',46);
   for(let i=-1;i<=1;i++){
      const X=x+r*.408*i,H=1.059-.214*abs(i);
      q.disc(X,y-.25-H*.334,z,.013,H*.757,brass,bronze,5);
      spin(q,X,y-H,z,[[0,.19],[.071,.19],[.091,.114],[.161,.044],[.306,-.063],[.318,-.104],[.27,-.119],[.093,-.021]],i?pearl:a,glaze,23);
      q.disc(X,y-H-.091,z,.269,.032,chalk,lamp,19)
   }
 }
 function windowBay(m,t,v,optic){
    // Keep the water visible above the low backs from the lift and from the seat.
    const {n,y,door}=v,{x,z}=lots[t],small=door-z<9.1;
    const X=x+(optic?1.004:t===2?.347:0),Z=door-(small?.657:1.669);
    const name=note[t][n],mood=t===0?0xcb835b:t===1?0x338082:0x799070;
    const mode=/茶|餐厅|釉|壶|生活|沙龙/.test(name)?0:/记|图鉴|邮局|书|信/.test(name)?1:2;
    const back=small?.854:1;
    fit(m,'望海弧座 '+t+' '+mode,X,y,Z,q=>{
       const strip=(r,R,b,h,c,s)=>curveBand(q,0,6.391,r,R,b,h,-.317,.317,c,s);
       strip(6.297,7.086,.005,.238,wood,walnut);
       strip(6.28,7.11,.23,.266,pearl,lamp);
       strip(6.255,7.134,.262,.341,teak,walnut);
       strip(6.261,7.087,.339,.514,t===2?0xceb483:0xe5ccac,linen);
       strip(6.254,6.296,.461,.478,pearl,linen);
       strip(6.994,7.155,.323,.746,mood,linen);
       strip(6.983,7.169,.745,.788,brass,bronze);
       for(let i=-3;i<=3;i++){
          const a=i*.084;
          q.panel(6.932*sin(a),.609,6.391-6.932*cos(a),.579,.264,.144,mood,linen,.052,[-.146,-a,0])
       }
       for(let s of [-1,1]){
          const U=s*2.641;
          q.disc(U,.397,-.032,.343,.786,0xb69672,walnut,20);
          q.disc(U,.811,-.032,.354,.06,pearl,stone,23);
          if(s<0){
            pot(q,U,.842,0,1,.271,0xb4c5a4,20);spray(q,U,1.129,0,.587,13,907,olive,true)
          }else if(mode===0){
            pot(q,U,.842,0,0,.18,0xd18958);pot(q,U+.162,.842,-.16,0,.105,pearl)
          }else if(mode===1){
            for(let i=0;i<4;i++){
               q.panel(U,.866+.047*i,0,.438,.046,.317,colours[4+i],linen,0,[0,.127*i,0]);
               q.panel(U,.866+.047*i,.014,.407,.034,.303,pearl,plain,0,[0,.127*i,0])
            }
          }else banker(q,U,.843,-.153)
       }
    },0,back);
    bodyAt(X,Z-.231*back,4.395*back,1.09*back,y,y+.796,'banquette');
    for(let s of [-1,1])bodyAt(X+s*2.641*back,Z,.663*back,.663*back,y,y+.882,'stand');
    spot(X,y,Z-1.439,1.522,'临窗观海 · '+name,()=>takeSeat(X,y,Z+.04,PI,name));
    const w=2*min(5.91,v.w*.5-v.r-abs(v.x-X)-.308);
    m.panel(X,y+3.665,door-.539,w,.302,.986,lightAsh,walnut);
    m.panel(X,y+3.488,door-.965,w-.123,.04,.094,chalk,lamp);
    for(let s of [-1,1]){
       m.panel(X+s*w*.461,y+1.954,door-.467,.157,3.87,.311,teak,walnut);
       m.panel(X+s*w*.461,y+1.93,door-.628,.027,3.838,.024,creme,lamp);
       bodyAt(X+s*w*.461,door-.467,.164,.327,y,y+3.812,'post')
    }
    if(!small)weave(m,t,X,y,Z-.918,5.681,2.437,0)
 }
 function dresser(q,t){
    // The low counter reads from both sides. A drying rail, travel cloths
    // and a sloped library return identify the craft without blocking stock.
    round(q,0,0,0,4.171,.547,.074,.22,brass,bronze);
    round(q,0,.073,0,4.079,.514,1.018,.225,t===0?0xd6b38e:t===1?teal:0x718574,walnut);
    round(q,0,1.085,0,4.21,.591,.07,.255,pearl,stone);
    for(let k=-2;k<=2;k++){
      const x=k*.77;
      q.panel(x,.568,-.26,.737,.881,.039,t===0?0xb46c49:0x877254,walnut);
      q.panel(x,.892,-.289,.374,.067,.033,brass,bronze);
    }
    q.panel(0,.158,-.301,3.96,.029,.023,creme,lamp);
    if(t===0){
       for(let j=0;j<6;j++){
          const X=-1.47+.567*j;
          if(j%3===0)for(let i=0;i<3;i++)pot(q,X,1.157+.055*i,0,3,.212,0xdcb798,20);
          else pot(q,X,1.156,0,j%3===1?2:1,j%2?.209:.307,j===2?0xae5a40:0xdfb693,22)
       }
    }else if(t===1){
       for(let j=0;j<5;j++){
          const X=-1.481+.648*j;
          for(let k=0;k<=j%3;k++){
            q.panel(X,1.201+k*.096,.006,.517,.088,.383,colours[(j+k+2)%9],linen,.034);
            q.panel(X+.121,1.201+k*.096,.006,.071,.091,.391,sand,linen)
          }
       }
    }else{
      for(let j=0;j<7;j++){
        const X=-1.647+j*.539;
        for(let k=0;k<2+j%3;k++){
          q.panel(X,1.189+.071*k,0,.394,.069,.324,colours[(j+2*k)%11],linen,0,[0,.126*k,0]);
          q.panel(X,1.189+.071*k,-.012,.376,.051,.312,pearl,plain,0,[0,.126*k,0])
        }
      }
    }
    for(let s of [-1,1]){
      q.disc(s*1.893,1.407,0,.028,.574,brass,bronze,8);
      q.disc(s*1.893,1.696,0,.089,.07,brass,bronze,11)
    }
    q.panel(0,1.746,0,3.998,.126,.246,teak,walnut);
    q.panel(0,1.674,0,3.787,.032,.166,pearl,lamp);
    letters(q.parent,0,.539,-.286,['干 坯　阴 干','帆 布　打 样','书 籍　归 还'][t],['AIR   DRY','SWATCHES','RETURNS'][t],1.833,PI)
 }
 function goblet(q,x,y,z){
   spin(q,x,y,z,[[.001,0],[.069,.002],[.068,.009],[.018,.021],[.008,.113],[.028,.126],[.077,.163],[.069,.248],[.065,.25],[.07,.168],[.023,.134],[.002,.13]],0xd6f4ee,R8.softGlass,16);
   q.hoop(x,y+.25,z,.067,.002,0xcfb384,bronze,'y',16)
 }
 function setting(q,x,y,z,a){
   const place=(u,v)=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)];
   q.panel(x,y+.006,z,.683,.011,.422,0xe3d4b3,linen,0,[0,a,0]);
   pot(q,x,y+.011,z,3,.203,pearl,22);
   q.hoop(x,y+.061,z,.178,.003,brass,bronze,'y',26);
   q.panel(x,y+.062,z,.117,.032,.196,0x62847a,linen,.013,[0,a,0]);
   q.panel(x,y+.079,z,.118,.008,.043,brass,bronze,0,[0,a,0]);
   for(let s of [-1,1]){
      const [X,Z]=place(s*.239,.027);
      q.panel(X,y+.019,Z,.016,.012,.219,brass,bronze,0,[0,a,0]);
      if(s>0){
         const [u,v]=place(.239,-.086);
         q.panel(u,y+.021,v,.025,.009,.106,0xd9d3ba,bronze,0,[0,a,0])
      }else for(let k of [-1,0,1]){
         const [u,v]=place(-.239+.009*k,-.105);
         q.panel(u,y+.022,v,.005,.009,.056,brass,bronze,0,[0,a,0])
      }
   }
   const [U,V]=place(.331,-.137);goblet(q,U,y+.005,V)
 }
 function alcove(q,t){
   // Three arched plaster reveals under a continuous oak cornice. Each
   // recess is fitted out for service, drying or reading.
   const c=[0xbd714c,0x285956,0x516550][t];
   q.panel(0,1.583,-.319,5.238,3.166,.128,c,walnut);
   round(q,0,0,0,5.36,.909,.789,.233,teak,walnut,4);
   round(q,0,.786,0,5.413,.958,.085,.276,pearl,stone);
   q.panel(0,.139,.459,4.933,.033,.031,creme,lamp);
   for(let j=-1;j<=1;j++){
     const X=1.704*j;
     q.panel(X,.468,.461,1.563,.522,.023,c,walnut);
     q.panel(X,.639,.487,.477,.045,.035,brass,bronze);
     const pt=(a,r,z)=>[X+r*cos(a),2.192+r*sin(a),z];
     for(let i=0;i<22;i++){
        const a=i*PI/22,b=(i+1)*PI/22;
        q.face(pt(a,.752,.284),pt(b,.752,.284),[X+.751*cos(b),3.163,.284],[X+.751*cos(a),3.163,.284],0xe2c7a1,stone);
        q.face(pt(a,.752,.284),pt(a,.752,-.287),pt(b,.752,-.287),pt(b,.752,.284),0xe5cfaa,stone);
        q.face(pt(a,.774,.289),pt(b,.774,.289),pt(b,.752,.289),pt(a,.752,.289),brass,bronze);
        q.face(pt(a,.751,.183),pt(a,.751,.216),pt(b,.751,.216),pt(b,.751,.183),pearl,lamp)
     }
     for(let s of [-1,1]){
        q.panel(X+s*.802,1.535,.008,.105,1.33,.558,0xe6ceae,stone);
        q.panel(X+s*.802,2.666,.011,.105,.993,.558,0xe6ceae,stone);
        q.panel(X+s*.751,1.538,.212,.022,1.332,.041,chalk,lamp)
     }
     if(t===1){
        for(let k of [0,1]){
          const Y=.873+k*.634;
          for(let f=-1;f<=1;f++){
            if(k){
               if(!j)for(let s of [-1,1])goblet(q,X+f*.428+s*.086,Y,.034);
               else{
                 for(let n=0;n<4;n++)pot(q,X+f*.419,Y+n*.063,.037,0,.201,j===1?0x97b5a0:0xf0cda8,17)
               }
            }else for(let i=0;i<3+f;i++)pot(q,X+f*.438,Y+i*.031,.126,3,.19,pearl,16)
          }
          q.panel(X,Y+.604,.021,1.506,.06,.498,teak,walnut);
          q.panel(X,Y+.561,.173,1.445,.027,.076,chalk,lamp)
        }
        if(!j){
           pot(q,X,2.141,.047,1,.335,0xd79553,22);
           spray(q,X,2.459,.047,.341,11,j+350,olive,true)
        }else for(let k=-1;k<=1;k++){
           const U=X+k*.286;
           q.pole([U,2.37,.059],[U,2.37,.101],.181,0xe5c899,glaze,25);
           q.pole([U,2.37,.093],[U,2.37,.117],.143,k?teal:pearl,glaze,26);
           q.panel(U,2.169,.084,.093,.076,.141,teak,walnut)
        }
     }else if(t===2){
        if(j){
          for(let k=0;k<3;k++){
            const Y=.87+k*.444;
            if(k)q.panel(X,Y-.021,.042,1.498,.044,.483,teak,walnut);
            for(let i=0;i<13;i++){
               const h=.263+.113*hash(i,k+15*j);
               q.panel(X-.643+i*.107,Y+h/2,.044,.096,h,.327,colours[(i+k+4+j)%12],linen);
               q.panel(X-.643+i*.107,Y+.073,.213,.089,.019,.012,creme,linen)
            }
          }
          q.panel(X,2.193,.044,1.498,.051,.473,teak,walnut);
          pot(q,X,2.219,.043,1,.32,0x95ac96,19)
        }else{
          pot(q,X,.871,.079,1,.662,0x95ae99);
          spray(q,X,1.557,.069,.961,21,443,olive,true)
        }
     }else{
        for(let row=0;row<2;row++){
           const Y=.872+.81*row;
           if(row){
             q.panel(X,Y-.058,.039,1.485,.112,.538,lightAsh,walnut);
             q.panel(X,Y-.122,.254,1.425,.029,.061,chalk,lamp)
           }
           const index=1+row+j;
           if(index===1){
             for(let k=-1;k<=1;k++)pot(q,X+k*.446,Y,.026,2,.278+.051*cos(3*k),k<0?0xb27554:k?0xe3cfa7:0xb9c2b5,24)
           }else{
             pot(q,X-.274,Y,.05,1,.49,[0x7ca192,pearl,0xc28461,0x467076][index],22);
             for(let k=0;k<2;k++)pot(q,X+.339,Y+.066*k,.057,0,.243,j?0xefe3c7:0x839881,19)
           }
        }
     }
   }
   round(q,0,3.15,0,5.452,.949,.083,.233,brass,bronze);
   round(q,0,3.226,0,5.437,.918,.043,.224,chalk,lamp);
   round(q,0,3.267,0,5.571,1.072,.166,.283,teak,walnut)
 }
 function niche(m,t,x,y,z,a=0){
    fit(m,['素烧龛','备餐间','林下藏书'][t],x,y,z,q=>alcove(q,t),a);
    bodyAt(x,z,5.482,.968,y,y+3.437,'alcove',a/rad)
 }
 function booth(m,t,v,x,z,a=0){
    const {y,n}=v,title=note[t][n];
    weave(m,t,x,y,z,3.936,3.726,1);
    fit(m,'湾窗 · '+t,x,y,z,q=>{
      const tone=t===2?0x5e7857:t?0x376064:0xaa765d;
      const band=(r,R,b,h,c,mat)=>curveBand(q,0,0,r,R,b,h,-1.392,1.392,c,mat,32);
      band(1.132,1.761,.051,.398,teak,walnut);
      band(1.093,1.139,.196,.24,chalk,lamp);
      band(1.084,1.697,.39,.545,0xdcc399,linen);
      band(1.064,1.097,.488,.5,pearl,linen);
      band(1.588,1.773,.398,1.114,tone,linen);
      band(1.593,1.806,1.108,1.167,lightAsh,walnut);
      band(1.617,1.82,1.165,1.191,brass,bronze);
      for(let i=-6;i<=6;i++){
        const u=i*.209;
        q.panel(1.558*sin(u),.808,-1.558*cos(u),.32,.526,.111,tone,linen,.039,[-.125,-u,0])
      }
      table(q,0,0,0,.771,.764);
      if(t===1){
        for(let u of [-1,1])setting(q,.439*u,.764,-.18,u*1.951);
        pot(q,0,.764,.21,1,.21,0x688c71);spray(q,0,.994,.21,.317,9,379,0x64884f,true)
      }else if(t===2){
        volume(q,0,.766,0,t,3,.926);
        banker(q,-.569,.766,-.226)
      }else{
        specimen(q,9,-.194,.764,.011,.168,.134);
        for(let k of [-1,1])pot(q,.238,.764,k*.252,0,.127,0x97ac94,22)
      }
      fanLight(q,0,3.818,0,1.607,t)
    },a);
    // Five narrow chords keep the open side accessible. The cushion's
    // outside arc (not the bounding square) limits the crossing.
    for(let k=-2;k<=2;k++){
       const u=k*.554;
       bodyAt(x+1.391*sin(u-a),z-1.391*cos(u-a),.558,.759,y,y+1.181,'banquette',(a-u)/rad)
    }
    bodyAt(x,z,1.483,1.483,y,y+.786,'table');
    const seat=()=>takeSeat(x-1.327*sin(a),y,z-1.327*cos(a),PI-a,title);
    spot(x+sin(a)*1.247,y,z+cos(a)*1.247,1.472,t===1?'弧窗餐座 · 入座':t===2?'靠窗共读 · 入座':'临海品茶 · 入座',seat);
    if(t===1)serviceAt(x+cos(a)+sin(a)*.979,y,z-sin(a)+cos(a)*.979,'restaurant','弧窗餐座 · 海鲜套餐')
 }
 function forestDesk(m,t,v,X,Y,Z){
    const mode=/林|树|果园|植物|山|雨/.test(note[t][v.n])?'标本':'手稿';
    fit(m,mode+' · 册页',X,Y,Z,q=>{
      for(let s of [-1,1]){
        q.panel(s*.918,.27,0,.142,.529,.833,teak,walnut);
        q.panel(s*.918,.241,0,.176,.094,.861,brass,bronze)
      }
      round(q,0,.491,0,2.694,.981,.102,.252,lightAsh,walnut);
      for(let i=-1;i<=1;i++){
        const x=.831*i;
        if(i<1){
           pot(q,x,.594,.024,1,i?.329:.411,i?0xbe8c62:0x7a8e7e);
           spray(q,x,i?.967:1.032,.024,i?.674:.854,12,i+684,olive,mode==='标本')
        }else for(let k=0;k<5;k++){
           q.panel(x,.631+k*.077,.016,.618,.074,.396,colours[k+1],linen,0,[0,.083*k,0]);
           q.panel(x,.631+k*.077,.032,.588,.049,.386,sand,plain,0,[0,.083*k,0])
        }
      }
      for(let s of [-1,1])q.disc(s*1.196,1.525,0,.028,1.865,brass,bronze,9);
      q.panel(0,2.442,0,2.655,.127,.365,0x355448,walnut);
      q.panel(0,2.369,0,2.538,.022,.232,chalk,lamp)
    });
    bodyAt(X,Z,2.686,.998,Y,Y+2.448,'exhibit');
    spot(X,Y,Z+1.056,1.475,mode+'笔记 · '+note[t][v.n],()=>read(t,v.n))
 }
 function harbourChart(m,x,y,z){
   // The 2F transfer table shows the actual relationship of the three
   // lobbies and the public bridge. The passage remains centred at x=0.
   const plate=R8.signTexture(768,384,(g,w,h)=>{
      g.fillStyle='#144244';g.fillRect(0,0,w,h);
      g.strokeStyle='#64837a';g.lineWidth=1;
      for(let k=0;k<24;k++){g.beginPath();g.moveTo(32*k,0);g.lineTo(32*k,h);g.stroke()}
      for(let k=0;k<12;k++){g.beginPath();g.moveTo(0,32*k);g.lineTo(w,32*k);g.stroke()}
      g.fillStyle='#efd6aa';g.font='500 28px Georgia, "Songti SC", serif';
      g.textAlign='center';g.fillText('岚 湾 里    /    S K Y   W A L K',384,43);
      g.strokeStyle='#dfbf82';g.lineWidth=6;g.beginPath();g.moveTo(58,268);g.lineTo(711,268);g.stroke();
      for(let a of lots){
         const X=384+(a.x+326)*4.09,Y=138+(a.z+121)*2.55;
         g.fillStyle='#d7bc89';g.beginPath();g.moveTo(X-8,Y+51);g.lineTo(X+8,Y+51);g.lineTo(X+8,268);g.lineTo(X-8,268);g.fill();
         g.beginPath();g.roundRect(X-a.w*1.91,Y-a.d*1.569,a.w*3.82,a.d*3.138,22);g.fill();
         g.fillStyle='#183437';g.font='500 24px "Songti SC", serif';g.fillText(a.name,X,Y+7);
         g.fillStyle='#e9dcc5';g.font='500 19px Georgia';g.fillText(a.n+' F',X,Y+37)
      }
      g.fillStyle='#f3c284';g.beginPath();g.arc(384,248,14,0,TAU);g.fill();
      g.font='500 22px "Songti SC",serif';g.fillText('←  陶轮绘釉　　　 临海长街　　　 岛屿手账  →',384,341)
   },'岚湾里 · 二层连廊图');
   round(m,x,y,z,1.508,1.387,.944,.421,teal,walnut);
   round(m,x,y+.912,z,1.612,1.479,.071,.438,chalk,lamp);
   round(m,x,y+.978,z,1.741,1.562,.093,.464,teak,walnut);
   m.panel(x,y+1.209,z,1.494,.741,.071,brass,bronze,.026,[-1.203,0,0]);
   const surface=R8.printOn(m.parent,plate,x,y+1.246,z+.016,1.392,.688,0,false,-1.203);
   surface.name='空中市廊 · 方向图';
   letters(m.parent,x,y+.515,z+.701,'空 中 市 廊','TOWER   DIRECTORY',1.159);
   bodyAt(x,z,1.721,1.553,y,y+1.432,'directory');
   spot(x,y,z+1.238,1.644,'连廊导览 · 看地图',()=>{
      const s={kind:'arcDirectory10',title:'空中市廊',buttons:[
        ['KeyE','手账',()=>{Trips.leave(true);read(1,1)},'main'],['KeyQ','收起',()=>Trips.leave()]],
        tick(){Trips.status('向西到陶舍，向东到书局。','三座塔楼的二层沿着海边相通。')},
        lens(){Trips.gaze(new V(x,y+2.574,z+.632),new V(x,y+1.249,z),47)}
      };return Trips.begin(s)
   })
 }
 function skySalon(m,x,y,z){
    harbourChart(m,x-2.881,y,z+6.655);
    // Laminated fins in the footprint of a boat, with a hidden internal
    // light seam. The lift sign stays below the lowest rib.
    for(let j=-5;j<=5;j++){
       const width=4.164-.071*j*j;
       const pt=(u,r)=>[x+width*u,y+3.793+.481*u*u+.019*j*j+r,z+6.623+j*.318];
       for(let i=-10;i<10;i++){
          const a=i/10,b=a+.1;
          m.face(pt(a,.02),pt(b,.02),pt(b,.173),pt(a,.173),j%2?teak:lightAsh,walnut);
          m.pole(pt(a,0),pt(b,0),j%3?.018:.037,pearl,j%3?bronze:lamp,5)
       }
       for(let s of [-1,1]){
          const p=pt(.78*s,.17);m.pole(p,[p[0],y+5,p[2]],.012,brass,bronze,5)
       }
    }
    const X=x+3.143,Z=z+7.863;
    round(m,X,y,Z,1.541,3.094,.362,.721,teak,walnut);
    round(m,X,y+.356,Z,1.56,3.127,.039,.722,pearl,lamp);
    round(m,X,y+.389,Z,1.598,3.162,.148,.735,0xc59b71,linen);
    m.disc(X,y+.663,Z+.32,.578,.248,brass,bronze,31);
    fit(m,'船坞 · 绿荫',X,y+.787,Z+.32,q=>shadeTree(q,0,0,0,.896));
    bodyAt(X,Z,1.551,3.066,y,y+1.119,'bench');
    spot(X-.736,y,Z-.859,1.09,'廊下等候 · 坐下',()=>takeSeat(X,y,Z-.926,-PI*.66,'空中市廊'));
    weave(m,1,x-6.018,y,z+3.692,5.397,4.371,1);
    weave(m,1,x+6.275,y,z+3.094,5.76,4.431,0)
 }
 // Thin back-lit shutters bring the end of a glazed frontage around to
 // the side room. The ceiling and wall share the footprint of the arch.
 function windowHead(m,v){
    const {y,w,d,r,x,z}=v;
    const length=w-2*r;
    for(let side of [-1,1]){
       const X=x+side*(w/2-r),Z=z+d/2-r;
       // Reuse a radius-normalised fascia. Only the plan is scaled,
       // never the clearance above the finished floor.
       fit(m,'临海弧檐 '+side,X,y,Z,q=>{
          const start=side<0?PI:PI*.5,finish=start+PI*.5;
          const head=(a,b,lo,hi,c,mat)=>curveBand(q,0,0,5-a,5-b,lo,hi,start,finish,c,mat,16);
          head(1.128,.146,3.659,3.826,teak,walnut);
          head(1.019,.934,3.604,3.662,chalk,lamp);
          head(.772,.57,3.55,3.681,lightAsh,walnut)
       },0,[r/5,1,r/5]);
       const P=x+side*(w/2-.637),D=d-2*r;
       m.panel(P,y+3.736,z,.998,.167,D,teak,walnut);
       m.panel(P-side*.341,y+3.626,z,.085,.062,D,pearl,lamp);
       const T=x+side*(length*.25+1.52),span=length*.5-3.04;
       if(span>.1){
          m.panel(T,y+3.742,v.door-.622,span,.167,.991,lightAsh,walnut);
          m.panel(T,y+3.638,v.door-.975,span,.072,.08,chalk,lamp)
       }
       // A recessed strip, outside the view cones of the low seats.
       const theta=side<0?PI*1.195:PI*.805;
       for(let j=0;j<5;j++){
          const a=theta+j*.032*side;
          m.panel(X+sin(a)*(r-.292),y+2.182,Z-cos(a)*(r-.292),.068,2.763,.142,j===2?pearl:teak,j===2?lamp:walnut,0,[0,-a,0])
       }
    }
 }
 function kitchen(m,x,y,z,a){
    const g=group('海湾 · 今日菜单',m.parent,x,y,z,a),q=model(g,false);
    const menu=R8.signTexture(768,384,(p,w,h)=>{
      p.fillStyle='#ece0c4';p.fillRect(0,0,w,h);p.fillStyle='#254f49';
      p.strokeStyle='#af8a4c';p.lineWidth=2;p.strokeRect(13,14,w-26,h-28);
      p.font='500 29px Georgia';p.fillText('THE  MAST     /     22 F',52,73);
      p.font='600 36px "Songti SC",serif';p.fillText('昼夜 · 环景餐厅',452,73);
      p.fillRect(52,94,663,2);
      ['meal','juice','cake'].forEach((key,i)=>{
         const item=civicSpec.items[key],Y=163+i*79;
         p.font='500 36px "Songti SC",serif';p.fillText(item.name,74,Y);
         p.font='500 29px Georgia,"Songti SC",serif';p.fillText(item.price+' 岛币',576,Y)
      })
    },'环景餐厅 · 今日菜单');
    q.panel(0,1.659,0,5.149,3.321,.271,0x214e50,walnut);
    for(let s of [-1,1])for(let i=0;i<6;i++){
       const X=s*(1.825+i*.127);
       q.panel(X,1.676,.178,.061,3.296,.189,i===2?pearl:teak,i===2?lamp:walnut)
    }
    q.panel(0,1.997,.158,3.375,1.758,.145,brass,bronze);
    R8.printOn(g,menu,0,1.997,.238,3.218,1.609,0,false);
    round(q,0,0,.284,5.374,.893,.803,.332,teak,walnut);
    round(q,0,.8,.284,5.474,.941,.083,.372,pearl,tile);
    spotBar(q,0,.476,3.571,5.212);
    for(let s of [-1,1]){
       pot(q,s*1.982,.882,.456,1,.318,0x769588);
       spray(q,s*1.982,1.23,.436,.473,11,517+s,olive,true)
    }
    q.end();
    bodyAt(x-.007*sin(a),z-.007*cos(a),5.185,.292,y,y+3.328,'menu',a/rad);
    bodyAt(x+.436*sin(a),z+.436*cos(a),5.397,.569,y,y+.891,'counter',a/rad);
    const buy=retail('MastKitchen','风帆会馆 · 昼夜餐厅',x+.382*sin(a),y,z+.382*cos(a),
      row(['meal','juice','cake'],.883,.932,.941).map(item=>({...item,z:0,tagZ:.314,pack:false})),a);
    spot(x+1.917*sin(a),y,z+1.917*cos(a),1.932,'环景餐厅 · 按菜单选餐',buy)
 }
 function readingCove(m,v,X,Z){
    const y=v.y;
    fit(m,'山林 · 采集台',X,y,Z,q=>{
      // The backed rail and side return wrap a live writing surface.
      round(q,0,0,0,3.314,.813,.735,.359,0x4a6450,walnut);
      round(q,0,.732,0,3.377,.886,.099,.367,lightAsh,walnut);
      for(let s of [-1,1]){
        q.disc(1.348*s,1.793,-.201,.031,2.641,brass,bronze,9);
        q.disc(1.348*s,1.083,-.201,.086,.543,teak,walnut,11)
      }
      q.panel(0,3.116,-.2,3.423,.172,.633,teak,walnut);
      q.panel(0,3.018,.054,3.257,.047,.064,pearl,lamp);
      for(let j=-3;j<=3;j++){
         const X=j*.359,h=2.329+.211*sin(1.19*j);
         q.disc(X,(3.04+h)/2,0,.009,3.04-h,brass,bronze,6);
         q.disc(X,h,0,.059,.079,brass,bronze,8);
         spin(q,X,h,0,[[.037,0],[.081,-.056],[.143,-.111],[.145,-.159],[.117,-.247],[.054,-.272],[0,-.273]],j%2?0xdde3ce:0xedca9a,lamp,13)
      }
      for(let s of [-1,1]){
         pot(q,s*1.018,.834,.058,1,.368,s<0?teal:0xd8aa79,24);
         spray(q,s*1.018,1.232,.058,.619,13,s+387,0x94ac57,s===1)
      }
    },PI/2);
    const g=group('山林 · 现场札记',m.parent,X,y,Z,PI/2),q=model(g,false);
    volume(q,0,.832,0,2,v.n,1.311);q.end();
    bodyAt(X,Z,.883,3.361,y,y+3.11,'collection');
    spot(X+1.083,y,Z,1.397,'采集台 · 读札记',()=>read(2,v.n))
 }
 function curvedReturn(m,x,y,z,a,t){
    fit(m,'弧形收口 '+t,x,y,z,q=>{
      const c=t===1?0x3d6365:t===0?0xb07859:0x7f916b;
      const band=(lo,hi,r,R,tone,mat)=>curveBand(q,0,2.862,r,R,lo,hi,-.812,.812,tone,mat,24);
      band(.005,.182,3.127,3.679,teak,walnut);
      band(.176,.207,3.116,3.688,creme,lamp);
      band(.206,.757,3.149,3.641,c,walnut);
      band(.752,.829,3.117,3.699,0xe7d0a6,stone);
      band(2.682,2.749,3.209,3.575,pearl,lamp);
      band(2.745,2.889,3.167,3.614,teak,walnut);
      for(let k=-10;k<=10;k++){
        const b=k*.0772,r=3.451;
        q.panel(r*sin(b),1.762,2.862-r*cos(b),.068,1.889,.138,k%3?lightAsh:brass,k%3?walnut:bronze,0,[0,-b-.271,0])
      }
      for(let j=-4;j<=4;j++){
         const b=j*.16;
         spray(q,3.268*sin(b),.831,2.862-3.268*cos(b),.464+.109*sin(4*b),11,931+j,0x7c9657,false)
      }
    },a);
    for(let i=-2;i<=2;i++){
       const b=i*.3236;
       bodyAt(x+2.862*sin(a)+3.383*sin(b-a),z+2.862*cos(a)-3.383*cos(b-a),1.007,.551,y,y+2.89,'curvedScreen',(a-b)/rad)
    }
 }
 function stationWing(m,t,v,left,right,z1,z2,view,type,archive,dining){
    const {x,z}=lots[t],{y,n,door}=v,title=note[t][n],optic=t===1&&/观星|鸟|环景/.test(title);
    if(t===2)paperCorner45.window(m,v);else windowBay(m,t,v,optic);
    if(optic)scope(m,t,v,x-2.61,v.door-1.513);
    windowHead(m,v);
    if(t!==2&&door-z>11.43){
       fit(m,'中轴 · 导光槽 '+t,x,y,z,q=>{
          for(let s of [-1,1]){
             const X=s*1.911;
             q.panel(X,.004,4.483,.136,.007,8.373,teak,walnut);
             for(let i=0;i<8;i++){
               q.panel(X,.009,.849+i*1.023,.026,.009,.918,brass,bronze);
               q.panel(X,.011,1.348+i*1.023,.056,.015,.036,chalk,lamp)
             }
          }
       })
    }
    if(t===0&&n===9){
       // Flush anti-slip wet-work zone. Differently coloured slip and an
       // inset band distinguish it from the dry shop and from the aisle.
       round(m,right-3.653,y+.001,view-1.53,1.969,3.631,.004,.823,0x9ba99a,stone);
       for(let k=0;k<2;k++){
          const edge=shape(right-3.653,view-1.53,1.834-.113*k,3.501-.113*k,.78-.058*k,9);
          for(let i=0;i<edge.length;i++){
             const p=edge[i],r=edge[(i+1)%edge.length];
             m.pole([p[0],y+.009,p[1]],[r[0],y+.009,r[1]],k?.004:.009,k?brass:pearl,stone,4)
          }
       }
       const X=x+2.112,Z=z+8.29;
       fit(m,'岩汀 · 釉样岛',X,y,Z,q=>{
         round(q,0,.006,0,1.193,2.247,.121,.562,teak,walnut);
         round(q,0,.127,0,1.201,2.249,.037,.572,chalk,lamp);
         round(q,0,.16,0,1.162,2.202,.42,.571,0xd3b496,stone);
         q.disc(0,.71,.56,.497,.26,teak,walnut,27);
         pot(q,0,.842,.56,1,.526,0x678780,30);
         spray(q,0,1.424,.56,.793,17,52,olive,true);
         for(let i=-1;i<=1;i++){
            const X=i*.302,H=i===0?.192:.081;
            q.disc(X,.581+H/2,-.38,.161,H,0xe9d1b5,tile,19);
            pot(q,X,.582+H,-.38,0,.161,i===0?0x59aca0:i<0?0xc77e56:0xefcf9e,26)
         }
         letters(q.parent,0,.357,-1.103,'试 釉','GLAZES',.512,PI)
       });
       bodyAt(X,Z,1.169,2.202,y,y+1.32,'glaze');
       spot(X,y,Z-1.578,1.366,'釉样 · 试釉笔记',()=>read(t,n,25))
    }
    // The service island has a working rear face, a separate stock edge
    // and a customer aisle between the cabinet and the low window seats.
    if(!archive&&view-z>6.26){
       fit(m,'后吧 · '+t,right,y,view-.971,q=>dresser(q,t));
       bodyAt(right,view-.971,4.171,.537,y,y+1.814,'dresser');
    }
    if(t===0&&/轮制|陶罐|砂壶|螺纹|花口|双耳|薄胎/.test(title))
       potterStation(m,right-3.615,y,view-1.195,n);
    const floorWidth=t===2?5.54:5.911;
    if(t===1)sailCorner45.field(m,v,left,z1,right,z2,type===3&&!archive);
    else{
       if(t!==2)weave(m,t,left,y,z1,floorWidth,4.571,dining?1:0);
       if(type===3&&!archive)weave(m,t,right,y,z2,5.744,4.371,1)
    }
    if(t===0&&n===9)weave(m,t,left,y,view,5.116,3.757,1);
    weave(m,t,right,y,view-.221,5.235,3.434,0);
    for(let s of [-1,1]){
       const X=s<0?left:right,F=s<0?v.x-v.w/2:v.x+v.w/2,extra=abs(F-X);
       const B=v.z-v.d/2,near=abs(F-x);
       const sideView=door-(t===2?3.984:5.117);
       // Curved corner bays and the inner gallery are independent. The
       // stacked bookstore loses its western bay as the plates retreat.
       if(extra>7.361&&sideView-z>5.19){
         const U=F-s*3.11;
         if(t===2&&s>0&&type!==0)forestDesk(m,t,v,U,y,sideView);
         else if(t===2&&s<0)paperCorner45.bay(m,v,U,sideView);
         else booth(m,t,v,U,sideView,-s*PI*.5);
       }
       if(extra>7.361){
          const U=F-s*3.21,P=B+5.562;
          if(dining||t===1&&/茶座|沙龙|餐厅|茶席/.test(title))booth(m,t,v,U,P,s<0?.78:-.78);
          else if(t===0&&s>0||t===2&&s<0)forestDesk(m,t,v,U,y,P);
          else if(s===1||near>17.341)niche(m,t===1?2:t,U,y,P-.35,-s*PI*.5);
          if(!dining)fit(m,'肩灯',U,y,P,q=>spotBar(q,0,0,3.818,3.261));
       }
       if(extra>6.11){
          const U=X+s*4.818,P=z-3.708;
          fit(m,'室内乔木',U,y,P,q=>shadeTree(q,0,0,0,1));
          bodyAt(U,P,.738,.742,y,y+1.49,'planter')
       }
       // Split the rear gallery by programme. Keep a through aisle along
       // the lift enclosure and turn the end lights toward the work.
       if(t===0||t===2||dining){
          const U=X+s*1.15,P=B+4.117;
          fit(m,'展厅树',U,y,P,q=>shadeTree(q,0,0,0,.917));
          bodyAt(U,P,.731,.736,y,y+1.4,'planter')
       }
       if(dining||t===2&&(s>0||extra>6.118)||t===0&&n===9){
          const U=X+s*2.374,P=z-2.172;
          fit(m,'案侧 · 青枝',U,y,P,q=>shadeTree(q,0,0,0,.838));
          bodyAt(U,P,.736,.746,y,y+1.41,'planter')
       }
    }
 }
 function salonFloor(m,t,v){
    const a=lots[t],{x,z}=a,{y,n}=v,title=note[t][n],h=v.h-.482;
    const {type,left,right,z1,z2,view,archive,sail,salon}=plan(t,n);
    const back=v.z-v.d/2,WL=v.x-v.w/2,WR=v.x+v.w/2,dining=t===1&&n===21;
    const code=a.key+'F'+(n+1);
    // The lift is a fixed world datum. The window side follows the retreat
    // of each envelope, including the eastward steps of the bookshop.
    fit(m,'天花 · '+t,x,y,z,q=>{
      for(let s of [-1,1]){
        q.panel(s*2.224,h-.086,.851,.227,.163,15.43,a.accent,walnut);
        q.panel(s*2.108,h-.089,.851,.05,.093,15.417,chalk,lamp);
        q.panel(s*2.29,.004,.913,.037,.008,10.637,brass,bronze)
      }
      for(let k=0;k<9;k++){
        const Z=-2.095+k*1.291;
        q.panel(0,h-.134,Z,4.399,.102,.15,teak,walnut);
        q.panel(0,h-.191,Z,1.591,.034,.071,creme,lamp)
      }
    });
    if(t===1)sailCorner45.backdrop(m,v,right,z-4.237);
    else readingWall(m,t,n,right,y,z-4.237,5.558);
    if(t===1&&salon)sailCorner45.service(m,n,left,y,z-4.237);
    else if(dining||t===2&&/林|果园|山|信/.test(title)||!t&&/砂壶|窑|花|叶|茶|器|釉/.test(title))niche(m,t,left,y,z-4.237);
    else if(t===1&&(archive||sail))sailCorner45.archive(m,n,left,y,z-4.237);
    else if(t===1)sailItems103.cabinet(m,n,left,y,z-4.237);
    else cases(m,t,n,left,y,z-4.237);
    for(let s of [-1,1]){
       const X=s<0?left:right,Z=s<0?z1:z2,side=s<0?WL:WR;
       const wing=X+s*3.224,zone=abs(wing-side);
       const partition=type===0||type===4&&s>0?z+4.884:z-.944;
       if(dining||t===2&&s<0&&/林|草莓|信/.test(title)||t===1&&/织|帆布|蓝染/.test(title)){
         const U=wing,V=z-.682;
         if(t===2&&zone>4.1)readingCove(m,v,U-1.351,V+.839);
         else if(t===2){
           forestDesk(m,t,v,max(U-1.068,WL+1.773),y,V-1.555);
           const g=group('雨林札记 · 书画墙',m.parent,WL+.34,y,z+.744,PI/2),q=model(g,false);
           framePrint(q,0,1.798,0,3.862,2,n);
           spotBar(q,0,.354,3.345,4.269);q.end();
           bodyAt(WL+.323,z+.744,.198,4.064,y+.668,y+3.429,'picture')
         }
         else if(dining){
           fit(m,'备餐矮柜',U,y,V,q=>{
             round(q,0,0,0,3.922,.713,.825,.298,teak,walnut);
             round(q,0,.816,0,3.982,.781,.052,.323,chalk,lamp);
             round(q,0,.866,0,4.114,.883,.074,.354,pearl,stone);
             for(let j=-3;j<=3;j++){
                if(!j){pot(q,0,.942,0,1,.319,teal);spray(q,0,1.305,0,.512,11,18,olive,true)}
                else for(let k=0;k<4;k++)pot(q,j*.497,.94+k*.035,0,3,.167,pearl,15)
             }
           },-s*PI/2);
           bodyAt(U,V,.874,4.104,y,y+1.145,'sideboard')
         }else{
           fit(m,'帆布织架',U,y,V,loom,-s*PI/2);
           bodyAt(U,V,.525,3.918,y,y+2.801,'loom')
         }
       }else screen(m,t,wing,y,partition,PI/2);
       if(zone>3.74){
         const U=side-s*1.111;
         if(dining&&s<0)kitchen(m,U,y,z+.69,PI*.5);
         else if(dining)cases(m,1,n,U,y,z+.69,-s*PI/2);
         else if(zone>5.12&&s<0)bank(m,t,n,U,y,z+1.16,-s*PI/2);
         else if(t===1&&s>0)sailItems103.sailCases46(m,n,U,y,z+1.4);
         else cases(m,t===1?2:t,n,U,y,z+1.4,-s*PI/2)
       }
       const B=back+2.086;
       if(dining)curvedReturn(m,X,y,B,0,1);
       else if(s<0&&t===2||s===1&&t===1&&type===3)curvedReturn(m,X,y,B,0,2);
       else if(s>0&&archive)readingWall(m,t,n,X,y,B,5.011);
       else if(s>0&&t===0||s<0&&archive)cases(m,t,n,X,y,B);
       else screen(m,t,X,y,B);
       if(t===1)sailCorner45.gallery(m,v,X,Z,s<0);
       else fit(m,'顶棚 · '+t,X,y,Z,q=>foldedLight(q,0,0,0,5.497,h,5.048,t),type===1?PI/2:0);
       m.panel(X,y+h-.129,back+3.211,5.255,.131,.24,teak,walnut);
       m.panel(X,y+h-.219,back+3.211,4.94,.052,.137,chalk,lamp);
       if(archive&&s===1&&view>5.89)cases(m,2,n,X,y,z+3.82);
    }
    // A continuous secondary aisle behind the lift serves the worktable.
    bank(m,t,n,x,y,back+1.322);
    stationWing(m,t,v,left,right,z1,z2,view,type,archive,dining);
    const name=title+' · '+(n+1)+'F';
    // The ceramic studio has a separate demonstration bay; the binding
    // room has an arch on the quieter side of the floor.
    if(t===0||archive||type===3)lampBay(m,t,n,t===2?right:left,y,z+2.427);

    if(t===0){
      const exhibit45=clayCorner45Select(m,v,left,z1);
      kiln103(m,n,left,y,z1);
      const size=n===9?.273:n===6||n===28?.398:n===10||n===29?.314:n===23?.534:.478;
      specimen(m,n,left,y+1.214,z1,size,n===9?.19:-.122);
      if(n===9){
        for(let k of [-1,1]){
           pot(m,left+k*.416,y+1.213,z1+.135,3,.161,0xb78a57,32);
           pot(m,left+k*.416,y+1.232,z1+.135,0,.098,0x8eb8a3,24)
        }
        m.panel(left,y+1.142,z1+.696,.667,.13,.023,ink,bronze);
        letters(m.parent,left,y+1.143,z1+.709,'岛 礁　砂 壶','TEA   STUDY',.592)
      }
      bodyAt(left,z1,4.41,1.625,y,y+1.64,'display');
      const pair=exhibit45.slice(7,9);
      const buy=retail('ClayStudio'+n,a.name+' · '+title,left,y,z1,row(pair,1.077,2.5).map((r,i)=>
        ({...r,y:clayCorner45Datum(n+1,i?1:-1),pack:false})));
      for(let s of [-1,1])spot(left+s*1.25,y,z1+1.324,1.34,'挑一件手作 · '+title,buy);
      spot(left,y,z1+1.33,1.08,title,()=>Trips.pick(title,logs[t][n],[
        ['近看器物','从口沿、侧面和上方观察',()=>study(t,n,left,y+(n===9?1.404:1.487),z1,n===9?.901:1.431),true],
        ['去一楼绘釉','在陶轮上重新搭配器形、釉色与花纹',()=>go(0,0,clay)],
        ['挑一件手作','查看两侧的伴手礼',buy],
        ['工艺导览',exhibit45[0]+' · 三处实景',()=>clayCorner45Tour(v)]
      ]),.79)
    }else if(dining){
      table(m,left,y,z1,1.166,.891);
      sailItems103.dining(m,n,left,y,z1);
      bodyAt(left,z1,2.238,2.238,y,y+.927,'table');
      spot(left,y,z1+1.604,2.22,title,retail('SailDining',title,left,y,z1,row(['meal','juice','cake'],.891,.706)));
      serviceAt(left+1.617,y,z1+1.244,'restaurant','环景餐厅 · 海鲜套餐')
    }else if(sail){
      sailCorner45.hull(m,n,left,y,z1);
      sailItems103.island(m,n,left,y,z1);
      spot(left,y,z1+1.401,1.84,title,()=>read(t,n))
    }else if(t===1){
      sailItems103.desk(m,n,left,y,z1,n!==10&&n!==14);
      if(n===18)spot(left,y,z1+1.64,1.716,'旅行邮局 · 寄一张明信片',()=>Life9.service('post'),.918)
    }else bank(m,t,n,left,y,z1);
    if(!archive&&!salon&&type===3){
      if(t===1)sailItems103.desk(m,n,right,y,z2,n===10||n===14);
      else bank(m,t,n,right,y,z2);
      spot(right-1.437,y,z2+1.792,1.291,'窗边茶座',()=>takeSeat(right-1.599,y,z2+1,0,title))
    }
    else if(t===1)sailCorner45.corner(m,v,right,z2,0,'窗边茶座 · '+title);
    else lounge(m,right,y,z2,salon?0xca9164:t===2?0x94a58b:creme,'窗边茶座 · '+title);
    if(dining)for(let s of [-1,1]){
       const X=left+s*1.68;
       fit(m,'餐椅',X,y,z1,q=>upholstery(q,0,0,0,0,verdigris,.837),-s*PI/2);
       bodyAt(X,z1,.991,.851,y,y+1.009,'seat')
    }
    if(t!==1){
      if(!sail)lantern(m,left,y+h-.152,z1,.839,.451,brass);
      lantern(m,right,y+h-.15,z2,.987,.502,pearl)
    }
    stockBench(m,t,n,right,y,view,code+'Window');
    if(t===0&&n===9){
      // Prototype, tea service and matching cups occupy different bays.
      // The tea seat is a second destination on this level.
      const X=left,Z=view;
      fit(m,'岛礁 · 茶盘',X,y,Z,q=>{
         round(q,0,.44,0,2.239,1.125,.11,.203,wood,walnut);
         for(let s of [-1,1]){
            q.panel(s*.833,.233,0,.15,.459,.877,teak,walnut);
            q.panel(s*.833,.145,0,.181,.042,.901,brass,bronze);
            upholstery(q,s*1.771,0,0,-s*PI/2,verdigris,1.013)
         }
         round(q,0,.55,0,1.739,.932,.058,.151,0x703e28,walnut);
         for(let i=-11;i<=11;i++)q.panel(i*.069,.617,0,.046,.021,.812,teak,walnut);
         specimen(q,9,0,.628,-.035,.166,-.123);
         for(let i=0;i<4;i++)q.pole([-.178,.636,.172+i*.026],[.228,.636,.172+i*.026],.01,teak,walnut,7);
         q.disc(-.286,.665,-.048,.074,.077,0xb16542,redware,21);
         q.disc(-.286,.718,-.048,.045,.035,wood,walnut,16);
         for(let s of [-1,1]){
            pot(q,.499*s,.628,.093,3,.147,0x987151);
            pot(q,.499*s,.65,.093,0,.091,0xd6e3d1)
         }
      });
      bodyAt(X,Z,2.239,1.119,y,y+.69,'table');
      for(let s of [-1,1])bodyAt(X+s*1.771,Z,.995,1.016,y,y+1.004,'seat');
      spot(X,y,Z+1.166,1.74,'临海休息 · 砂壶茶席',()=>takeSeat(X-1.764,y,Z,PI/2,title));
      spot(X+.963,y,Z+.969,1.016,'茶席 · 近看砂壶',()=>study(t,n,X,y+.753,Z,.633),.679)
    }else if(t===1){
      const pair=salon||archive;
      sailCorner45.corner(m,v,left,pair?view-.235:view,1,'临海休息 · '+(pair?name:title))
    }else if(salon||archive){
      const X=left,Z=view-.235;
      lounge(m,X,y,Z,t===1?0x85a7aa:creme,'临海休息 · '+name)
    }else{
      fit(m,'茶歇 · 双席',left,y,view,q=>{
        table(q,0,0,0,.587,.616);coffee(q,.166,.616,.074,.44);
        pot(q,-.215,.616,-.134,1,.249,verdigris);
        for(let s of [-1,1])upholstery(q,1.306*s,0,0,-s*1.455,s===1?creme:verdigris,.994)
      });
      for(let s of [-1,1])bodyAt(left+1.306*s,view,1.011,1.014,y,y+1.007,'seat');
      bodyAt(left,view,1.085,1.085,y,y+.648,'table');
      spot(left,y,view+.989,1.85,'临海休息 · '+title,()=>takeSeat(left-1.261,y,view,PI-.86,title))
    }
    for(let s of [-1,1]){
      const U=s>0?right:left;
      if(t===1&&s<0){sailCorner45.cove(m,v,U,view);continue}
      fit(m,'窗前灯 · '+s,U,y,view,q=>hangingArc(q,0,0,0,h,1.548,s>0?teal:brass));
      const X=U+s*2.281;
      fit(m,'山茶 · 栽植',X,y,view+1.807,q=>urn(q,0,0,0,1.114,verdigris,true));
      bodyAt(X,view+1.807,.882,.882,y,y+1.148,'vase')
    }
 }
 function study(t,n,x,y,z,r){
    const title=note[t][n],s={kind:'arcStudy10',title,
      buttons:[['KeyC','换视角',()=>{s.pan=s.pan>.21?-.78:.8},'main'],['KeyF','留影',()=>Trips.snapshot(title)],['KeyQ','离开',()=>Trips.leave()]],
      tick(){Trips.status(title,logs[t][n])},
      lens(){
        const a=clamp(s.pan,-1.19,1.19),k=clamp(.19+s.tilt,-.124,.72);
        Trips.gaze(new V(x+sin(a)*r*cos(k),y+sin(k)*r,z+cos(a)*r*cos(k)),new V(x,y,z),t===0?45:57)
      }
    };return Trips.begin(s)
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
 // One feathered contact pass per room. The two outer rings taper away
 // from the actual footprint; the warm pools spread under the task lights.
 const groundWash=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide});
 groundWash.name='岚湾里 · 落地阴影与漫射光';
 function pools(m,v,start){
   const pos=[],colors=[],indices=[],Y=v.y+.012;
   function oval(x,z,w,d,angle,border,c,alpha,power){
      const a=angle*rad,ux=cos(a),uz=sin(a),C=new T.Color(c);
      const signed=f=>Math.sign(f)*pow(abs(f),power);
      const p=(u,r,f)=>{
         pos.push(x+ux*u+uz*r,Y,z-uz*u+ux*r);
         colors.push(C.r,C.g,C.b,f*alpha)
      };
      const k=pos.length/3,N=w+d<2.103?8:12;p(0,0,1);
      for(let j=0;j<2;j++)for(let i=0;i<N;i++){
        const u=TAU*i/N;
        p(signed(cos(u))*(w*.5+j*border),signed(sin(u))*(d*.5+j*border),j?0:.69);
        const a=k+i+1,b=k+(i+1)%N+1;
        if(!j)indices.push(k,a,b);
        else indices.push(a,b,a+N,b,b+N,a+N)
      }
   }
   for(let i=start;i<architecture.solids.length;i++){
      const [x,z,w,d,a,b,h,kind]=architecture.solids[i];
      if(b>Y||h<Y||kind==='wall'||kind==='telescope')continue;
      if((kind==='counter'||kind==='display'||kind==='turntable'||kind==='table'&&w>2)&&!v.top)
         oval(x,z,w+.38,d+.53,a,.94,0xffd28a,.14,.88);
      oval(x,z,w*.924,d*.934,a,min(.58,.19+.134*d),0x3d2818,.31,kind==='column'||kind==='vase'?1:.41)
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('color',new T.Uint8BufferAttribute(colors.map(x=>Math.round(x*255)),4,true));
   g.setIndex(indices);g.computeBoundingSphere();
   draw(m.parent,g,groundWash,'岚湾里 · 地面光影',false)
 }
 function carpet(m,t,x,y,z){
   const c=lots[t].accent;
   round(m,x,y+.001,z,5.67,8.62,.005,2.626,t===0?0xd4b298:t===2?0x8aa397:0x6b8989,linen);
   const p=(a,r)=>[x+sin(a)*r,y+.009,z-cos(a)*r];
   for(let i=0;i<2;i++)m.hoop(x,y+.009,z,2.17+i*.111,.01,creme,linen,'y',64);
   for(let i=0;i<64;i++){
      const a=i*TAU/64,b=a+TAU/64,r=i%4?2.118:2.04;
      m.face(p(a,r),p(a,2.17),p(a+.013,2.17),p(a+.013,r),sand,linen);
      if(t===1&&!(i%4)){
         const R=i%16?i%8?.894:1.344:1.906,u=p(a,R),l=p(a-PI/16,.54),r=p(a+PI/16,.54);
         m.face(l,u,p(a,0),p(a,0),sand,linen);
         m.face(p(a,0),u,r,r,c,linen)
      }
      if(t===0||t===2){
         const e=(q,r)=>p(q,r+.199*cos(q*(t===0?7:4)));
         for(let k=1;k<=4;k++)m.face(e(a,.43*k),e(b,.43*k),e(b,.43*k+.026),e(a,.43*k+.026),k===1?c:sand,linen)
      }
   }
 }
 function lampBay(m,t,n,x,y,z){
   const c=t===0?0x985442:t===1?teal:0x405c4e;
   // Leave the centre and both lateral approaches open. The beam starts
   // on the end screen and turns the threshold towards the aisle.
   fit(m,'门楣 · '+t,x,y,z,q=>{
     for(let s of [-1,1]){
        q.panel(s*2.749,1.676,0,.189,3.352,.349,c,walnut);
        q.panel(s*2.749,1.754,.187,.052,3.149,.036,creme,lamp);
        q.panel(s*2.749,.154,0,.231,.309,.393,brass,bronze);
        const arc=(u,v)=>[s*(2.665-.791+.791*cos(u)),2.464+.741*sin(u),v];
        for(let j=0;j<12;j++){
          const a=j*PI/24,b=a+PI/24;
          q.face(arc(a,-.163),arc(a,.163),arc(b,.163),arc(b,-.163),teak,walnut);
          q.face(arc(a,.163),arc(b,.163),[s*2.682,3.224,.163],[s*2.682,3.224,.163],c,walnut);
          q.pole(arc(a,.171),arc(b,.171),.018,creme,lamp,6)
        }
     }
     q.panel(0,3.365,0,5.762,.338,.368,c,walnut);
     q.panel(0,3.544,0,5.845,.055,.458,brass,bronze);
     q.panel(0,3.177,0,3.804,.044,.226,chalk,lamp)
   });
   for(let s of [-1,1])bodyAt(x+s*2.749,z,.211,.364,y,y+3.356,'post');
   bodyAt(x,z,5.762,.378,y+3.156,y+3.557,'beam');
   letters(m.parent,x,y+3.367,z+.19,note[t][n],imprints[t],1.569)
 }
 function scope(m,t,v,x,z){
   const {y,n}=v,title=note[t][n];
   if(t===1&&(n===4||n===15||n===24))sailCorner45.optics(m,v,x,z);
   else fit(m,'海风 · 观测镜',x,y,z,q=>{
     for(let i=0;i<3;i++){
       const a=i*TAU/3,b=[.477*cos(a),.035,.477*sin(a)];
       q.pole(b,[0,1.342,0],.039,teak,walnut,8);
       q.pole(b,[b[0]*.8,.287,b[2]*.8],.046,brass,bronze,8)
     }
     q.disc(0,1.349,0,.142,.143,iron,bronze,16);
     q.disc(0,1.491,0,.066,.23,brass,bronze,12);
     const p=d=>[0,1.589+d*.147,d];
     for(let [a,b,r,c] of [[-.567,-.39,.067,ink],[-.392,-.27,.091,brass],[-.271,.35,.139,teal],[.35,.466,.174,brass],[.465,.571,.182,iron]])
       q.pole(p(a),p(b),r,c,bronze,22);
     q.pole(p(.57),p(.583),.141,teal,glaze,24)
   });
   bodyAt(x,z,.887,1.012,y,y+1.745,'telescope');
   spot(x,y,z-1.026,1.364,'观测 · '+title,()=>{
     let zoom=0;
     const s={kind:'scope10',title,buttons:[
       ['KeyC','调焦',()=>zoom=(zoom+1)%3,'main'],['KeyF','留影',()=>Trips.snapshot(title)],['KeyQ','放下',()=>Trips.leave()]],
       tick(){Trips.status([1,2,4][zoom]+'×　'+title,'拖动镜筒环顾海湾，按 C 改变放大倍率。')},
       lens(){Trips.camera(x,y+1.71,z+.609,PI+s.pan,clamp((n===15?.31:-.12)+s.tilt,-1.12,1.13),[59,31,16][zoom])}
     };return Trips.begin(s)
   })
 }
 // Rooms beyond a glass facade remain real volumes. The bill of
 // furnishings for every floor supplies a compact version of its screens,
 // counters, seating and lighting. One draw call, no extra colliders.
 const galleries103=[];
 const vista103=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 vista103.name='岚湾里 · 窗内织物与灯槽';
 vista103.userData.islandLight=true;
 vista103.customProgramCacheKey=()=>'bay-window-103b';
 vista103.onBeforeCompile=sh=>{
    sh.uniforms.evening103=nightMix;
    sh.vertexShader='attribute float wash103;varying float halo103;\n'+sh.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\n halo103=wash103;');
    sh.fragmentShader='uniform float evening103;varying float halo103;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 indoor103=mix(vec3(.698,.694,.658),vec3(.279,.206,.146),evening103);
       vec3 glass103=mix(indoor103,vec3(1.28,1.19,1.09),halo103);
       outgoingLight*=glass103;
       #include <opaque_fragment>`)
 };
 function makeVista103(t,v,start){
   const at=lots[t],{n,y,h}=v;
   const geo=new T.BufferGeometry(),xyz=[],rgb=[],emit=[],idx=[];
   const dye=new T.Color();
   const stone=[0xbf835e,0x548f8e,0x8a7046][t],trim=[0x8a5942,0x835a38,0x926549][t];
   const ivory=0xf4ecce,lightSource=[0xffda98,0xffe3ae,0xffda9d][t];
   const fabricTint=[
     [0x9b5e45,0xdfd1b7,0x8eaa9e,0xaa7865,0xc6bdac],
     [0x235765,0x557878,0x245562,0xc9ad84,0x859f92],
     [0x568070,0x896c4a,0xebdbb9,0x345659,0xb58a60]
   ][t];
   function quad(a,b,c,d,col,f=1,brightness=0){
      const k=xyz.length/3;
      dye.set(col);
      for(const p of [a,b,c,d]){
         xyz.push(p[0],p[1],p[2]);
         rgb.push(Math.round(dye.r*255*f),Math.round(dye.g*255*f),Math.round(dye.b*255*f));
         emit.push(brightness)
      }
      idx.push(k,k+1,k+2,k,k+2,k+3)
   }
   let fixtures=0,dividers=0;
   function orient(cx,cz,a){
      const u=cos(a),q=sin(a);
      const p=(x,z,Y)=>[cx+x*u+z*q,Y,cz+z*u-x*q];
      // The diffuse north and west faces stay legible at dusk. Slender
      // panels share one double-sided face across the centreline.
      return (x,z,w,d,b,H,tone,lux=0)=>{
         if(w<.015||d<.015||H-b<.011)return;
         const A=x-w*.5,B=x+w*.5,C=z-d*.5,D=z+d*.5;
         const cut=(a,c,e,f,i)=>quad(p(a,c,b),p(e,f,b),p(e,f,H),p(a,c,H),tone,i,lux);
         if(d<.132&&w>d*2&&H-b>.101)cut(A,z,B,z,1);
         else if(w<.132&&d>w*2&&H-b>.101)cut(x,C,x,D,.91);
         else{
            cut(A,C,B,C,.796);cut(B,D,A,D,1);
            if(d>.126){cut(A,D,A,C,.827);cut(B,C,B,D,.712)}
            if(H-b<=.151||H<y+1.45||d>.341)
               quad(p(A,C,H),p(B,C,H),p(B,D,H),p(A,D,H),tone,1,lux);
            if(H>y+2.44&&d>.21)quad(p(A,C,b),p(A,D,b),p(B,D,b),p(B,C,b),tone,.82,lux)
         }
      }
   }
   for(let j=start;j<architecture.solids.length;j++){
      const [x,z,w,d,degrees,bottom,top,tag]=architecture.solids[j];
      const a=degrees*rad,b=max(bottom,y+.016),H=min(top,y+h-.264),height=H-b;
      if(height<.064||tag==='roof')continue;
      const wide=w>=d,W=max(w,d),D=min(w,d),block=orient(x,z,wide?a:a+PI*.5);
      const pick=(i,limit)=>Math.floor(hash(i+133,n+31*t)*limit);
      const tone=fabricTint[(n+t+Math.floor((x+z+1200)/6))%5];
      if(tag==='clay103screen'||tag==='sail103'||tag==='paperVeil103'||tag==='lintel'){
         const mid=b+.172;
         dividers++;
         if(W<=.35){block(0,0,W,D,b,H,trim);continue}
         // Consecutive chords meet in the floor plan. The satin pelmet
         // keeps the arched doorway clear rather than filling it to the deck.
         const g=wide?a:a+PI*.5,u=cos(g),f=-sin(g);
         const p=(i,level)=>[x+i*u*(W*.5+.027),level,z+i*f*(W*.5+.027)];
         const band=(l,r,tint,s=0)=>quad(p(-1,l),p(1,l),p(1,r),p(-1,r),tint,.81+.19*abs(u),s);
         band(b,mid,trim);band(mid,H-.174,tone);band(H-.174,H-.106,lightSource,132);band(H-.106,H,trim);
         continue
      }
      if(tag==='lift'||tag==='wall'){
         block(0,0,W,D,b,H,tag==='lift'?0x51382d:0xd3be9e);
         if(tag==='lift')block(0,D/2+.015,W*.47,.057,b,min(b+2.492,H),0x917b67);
         continue
      }
      fixtures++;
      if(/^(showcase|alcove|collection|clay103case|loom|screen|picture|menu|directory|dresser|sideboard)$/.test(tag)){
         const frame=min(W*.22,.144),depth=D*.47;
         block(0,0,W,depth,b,H,tag==='picture'?tone:0x564437);
         for(let k of [-1,1])block(k*(W-frame)*.5,0,frame,D,b,H,trim);
         const rows=height>2.16?3:2;
         for(let i=0;i<rows;i++){
            const Y=b+height*(.117+.868*i/rows);
            block(0,0,W,D,Y,Y+.069,ivory,83);
            if(W>=1.37)for(let s of [-1,0,1]){
               const K=hash(j+s+4,35+i),c=[0xa37a50,0xf5d9b6,0x467778,0xba6241,0x90aba3][pick(j+i+s,5)];
               const X=W*(.284*s+(K-.5)*.116);
               block(X,0,W*(t===2?.175:.087),D*.814,Y+.073,Y+(.331+K*.35)*height/rows,c,41)
            }
         }
         block(0,0,W,D,H-.093,H,lightSource,202)
      }else if(/^(seat|banquette|sofa|bench)$/.test(tag)){
         const T=b+height*.553;
         block(0,0,W*.847,D*.8,b,T-.066,0x644635);
         block(0,0,W,D,T-.066,T+.069,t===2?0xddc8a6:ivory);
         block(0,-D*.34,W*.93,D*.254,T,H,tone)
      }else if(tag==='vase'||tag==='planter'){
         block(0,0,W*.593,D*.594,b,b+.39*height,0xcdb792);
         block(0,0,W*.156,D*.156,b+.349*height,H-.082,0x526145);
         const k=hash(j,311);
         for(let s of [-1,0,1]){
            const px=x+s*.244*W,pz=z+.142*s*D,py=H+(.02-.31*k)*s;
            const A=[x,b+.33*height,z],B=[px-W*.345,py-.273,pz+D*.231],C=[px,py+.222,pz],E=[px+W*.307,py-.241,pz-D*.311];
            quad(A,B,C,E,s?0x617548:0x405c39)
         }
      }else if(/^(post|column|beam|clay103jamb|curvedScreen)$/.test(tag)){
         block(0,0,W,D,b,H,tag==='curvedScreen'?tone:trim)
      }else{
         const table=/^(stand|table|wheel|telescope)$/.test(tag);
         const level=table?min(b+.789,H):min(b+1.02,H);
         block(0,0,W*(table?.437:.9),D*.79,b,level-.051,trim);
         block(0,0,W,D,level-.066,level+.062,ivory,64);
         if(!table&&W>1.68)for(const s of [-1,0,1])block(s*.269*W,0,.296,.274,level+.061,level+.211+.276*hash(j+s,106),s?tone:stone,54)
      }
   }
   const set=orient(at.x,at.z,0),z0=y+h-.531;
   for(let side of [-1,1]){
      set(side*2.108,.851,.079,15.417,z0-.14,z0-.063,ivory,217);
      for(let k=0;k<3;k++){
         const cx=side*(v.w*.24+(k-1)*1.52);
         set(cx,v.d*.302,.059,.075,z0-1.073,z0,trim);
         set(cx,v.d*.302,.587,.493,z0-1.144,z0-.994,lightSource,255)
      }
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   geo.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true));
   geo.setAttribute('wash103',new T.Uint8BufferAttribute(emit,1,true));
   geo.setIndex(idx);geo.computeBoundingSphere();
   const stage=draw(root,geo,vista103,at.name+' · 窗景 '+(n+1)+'F',false);
   stage.visible=false;
   return {stage,dividers,fixtures}
 }
 // Measure from the nearest point on the rounded facade, not the centre.
 // Standing inside only the occupied floor is shown. An outside camera
 // can see several other floors through the full height of each window.
 function view103(d,v,q){
    const dx=abs(d.x-v.x),dz=abs(d.z-v.z),dy=d.y-v.y;
    const sx=dx-v.w*.5+v.r,sz=dz-v.d*.5+v.r;
    const outside=hypot(max(0,sx),max(0,sz))+min(max(sx,sz),0)-v.r;
    const inside=outside<-.443,vis=abs(dy-v.h*.47);
    if(v.top)return dx*dx+dz*dz<(q===0?65:74)**2&&dy>-2.8&&dy<43?2:0;
    if(inside)return dy>-.18&&dy<v.h-.126?2:0;
    const publicFloor=v.n<2;
    const detail=publicFloor?(q===0?29:43):q===0?21:q===1?29:33;
    if(outside<detail&&vis<(publicFloor?14:4.46))return 2;
    const dh=Math.max(0,vis-v.h*.5);
    return outside*outside+dh*dh<88*88?1:0
 }
 // The kiln keeps a common work height and two sale stations. Pedestals
 // below that datum follow the weight, material and handle of each exhibit.
 const stands103=[];
 const pottery103=[
   0,0,0,3,4,1,2,6,5,7,2,0,6,3,1,5,7,0,4,3,6,1,4,5,2,7,0,6,5,3,0
 ];
 // 岩汀 · Production routes. Floor number indexes this schedule, not a
 // modulo pattern. Preserve the live sale sockets, existing main pieces
 // and collision survey. Hoods and rails start above the public way.
 // [process, ground, accent, west return, canopy, bench, veil, left, right]
 const clayCorner45Book=[null,
   ['描釉入门',0x893e27,0x57a094],
   ['淘洗与配泥',0x365d5c,0xb7714e],
   ['揉泥 · 定心 · 提拉',0x4a655c,0xcb8559,'tools','wheel','wheel',0,'wood','tea'],
   ['窑炉剖面 · 火候试片',0x452c2a,0xbf5830,'cones','hood','hearth',1,'wood','salt'],
   ['海盐与重叠釉',0x508b8b,0xaed0bf,'scales','discs','original',3,'salt','shell'],
   ['叶脉拓印 · 贴塑',0x305644,0xacc275,'vine','leaf','trestle',0,'flowers','soap'],
   ['素坯阴干 · 罐形比对',0xb27149,0x783322,'lath','ladder','crates',2,'wood','postcard'],
   ['花器与留白',0xd5cab5,0x698876,'reed','bloom','original',5,'flowers','shell'],
   ['金缮 · 对片与合口',0x172d3a,0xb58848,'repair','crescent','bridge',3,'shell','lamp'],
   ['温壶 · 分茶',0x5e4735,0x7b8e6b,'shoji','bamboo','original',0,'soap','shell'],
   ['导流 · 水注试用',0x285766,0x70b9bb,'rill','wave','trough',3,'water','tea'],
   ['石灰釉 · 试茶',0x737c5b,0xd8cba3,'tea','fans','original',5,'tea','bun'],
   ['泥条盘筑 · 螺旋纹',0x1b4461,0x57a5b4,'helix','spiral','coil',3,'shell','wood'],
   ['石膏分模 · 注浆成形',0xa07c72,0xe5b69e,'shell','fan','mould',2,'shell','soap'],
   ['烛台 · 透光与影',0x573d34,0xd6a151,'flame','candles','original',1,'lamp','oil'],
   ['青花 · 分水勾线',0xe0dfd1,0x245685,'brush','porcelain','blue',0,'tea','postcard'],
   ['釉下靛蓝 · 静物写生',0x303651,0x8397ae,'frame','studio','trestle',5,'postcard','flowers'],
   ['香炉 · 透雕盖孔',0x673831,0xb27045,'pierce','copper','censer',2,'oil','soap'],
   ['草木灰 · 落叶成釉',0x55624a,0x9fab74,'botanic','leaf','drawers',0,'flowers','tea'],
   ['鱼纹 · 刻划与填彩',0x154555,0x51a4a1,'shoal','wave','boat',3,'shell','postcard'],
   ['薄胎 · 迎光验坯',0x344551,0xd5dcce,'light','discs','light',5,'lamp','tea'],
   ['水养 · 根系观察',0x467d74,0xc7d38e,'pond','lotus','trough',0,'flowers','water'],
   ['花口 · 压瓣修边',0x817b72,0xc5b49b,'flute','bloom','fan',5,'shell','cake'],
   ['接耳 · 双把定位',0x622d28,0xce7654,'handles','ladder','original',1,'wood','salt'],
   ['试灯 · 陶罩配光',0x183b46,0xe9ac67,'beacon','port','light',3,'lamp','shell'],
   ['釉色 · 配比留样',0x224f50,0x75a6a0,'spectrum','fans','drawers',2,'salt','oil'],
   ['香插 · 线香试座',0x737b6d,0xcc966c,'reed','bamboo','bridge',0,'oil','wood'],
   ['莓果 · 瓷盘搭配',0x894756,0xd18a84,'berry','fans','original',1,'cake','jam'],
   ['陶画手记 · 册页归档',0x513c34,0x9c7351,'books','studio','library',5,'postcard','tea'],
   ['临海品茗 · 温盏',0x2c5351,0xba8752,'tea','bamboo','tea',0,'tea','bun'],
   ['风干 · 迎海陶庭',0x995b44,0x749898]
 ];
 const clayCorner45Rails=new WeakMap();
 function clayCorner45Select(m,v,west,depth){
    const F=v.n+1,recipe=clayCorner45Book[F],anchor=lots[0];
    // Replace *only* the pending west-bay instances. Their footprints, NPC
    // reservations, window proxies, actions and all shared prototypes survive.
    if(staging)for(let i=staging.length-1;i>=0;i--){
       const e=staging[i],key=e.kit.src.name;
       if(e.parent!==m.parent||e.y!==v.y)continue;
       const near=(x,z)=>abs(e.x-x)<.002&&abs(e.z-z)<.002;
       if(near(west,anchor.z-4.237)&&(key==='素烧龛'||key.startsWith('窑架 · '))||
          near(west-3.224,anchor.z+(plan(0,v.n).type===0?4.884:-.944))&&key==='釉色帘'||
          near(west,depth)&&(key==='顶棚 · 0'||key.startsWith('手织地毯 0/'))||
          near(west,anchor.z+2.427)&&key==='门楣 · 0')staging.splice(i,1)
    }
    // The window lights come later in salonFloor. Save only the pending
    // clay list until the alcoves have been surveyed, never the shared kit.
    if(staging&&(F===6||F===21||F===29))clayCorner45Rails.set(m.parent,staging);
    if(F===12){
       const seat=plan(0,v.n);
       specimen(m,29,seat.right+.341,v.y+.486,seat.z2-.234,.174,.94)
    }
    return recipe
 }
 function clayCorner45Finish(owner,n){
    const slots=clayCorner45Rails.get(owner);
    if(!slots)return;
    const i=slots.findIndex(e=>e.parent===owner&&e.kit.src.name==='窗前灯 · '+(n===5?-1:1));
    if(i>=0)slots.splice(i,1);
    clayCorner45Rails.delete(owner)
 }
 // Invisible floors hold no extra scene nodes. Keep three warm rooms for
 // elevator returns. Evict geometry only; materials belong to the island.
 const clayCorner45Cache=new Map();
 function clayCorner45Mount(room,on){
    const n=room.v.n;
    let g=clayCorner45Cache.get(n);
    if(on){
       if(!g)g=clayCorner45Build(room.v);
       room.owner.add(g);
       clayCorner45Cache.delete(n);clayCorner45Cache.set(n,g)
    }else if(g)room.owner.remove(g);
    if(clayCorner45Cache.size>3)for(const [k,q] of clayCorner45Cache){
       if(q.parent)continue;
       for(const obj of q.children)obj.geometry.dispose();
       clayCorner45Cache.delete(k);
       if(clayCorner45Cache.size<=3)break
    }
 }
 function clayCorner45Build(v){
    const n=v.n,F=n+1,H=v.h-.482;
    const [program,wall,tone,wing,crown,desk]=clayCorner45Book[F];
    const g=new T.Group(),q=model(g,false);
    g.name='岩汀 · '+F+'F · '+program;
    g.position.set(lots[0].x,v.y,lots[0].z);
    // All components below are batched in this floor's local frame.
    const milk=0xf2e6cf,ochre=0xbd7751,pine=0x426451,dark=0x243332,oak=0x865937,
      rust=0xa45236,sky=0x79babb,blue=0x205180,gilt=0xd6aa6a;
    const sides=[-1,1];
    let X=0,Z=0,a=0,c=1,s=0;
    function at(x,z,angle=0){X=x;Z=z;a=angle;c=cos(a);s=sin(a)}
    const p=(x,y,z)=>[X+x*c+z*s,y,Z+z*c-x*s];
    const slab=(x,y,z,w,h,d,col,mat=walnut,tilt=0,lean=0)=>q.panel(...p(x,y,z),w,h,d,col,mat,0,[lean,a,tilt]);
    function face(A,B,C,D,col,mat=stone){
       // On the closed tip of a petal keep the wide triangle first.
       const same=(u,v)=>abs(u[0]-v[0])+abs(u[1]-v[1])+abs(u[2]-v[2])<1e-8;
       if(same(A,B)||same(B,C))q.face(p(...C),p(...D),p(...A),p(...B),col,mat);
       else q.face(p(...A),p(...B),p(...C),p(...D),col,mat)
    }
    const bar=(A,B,r,col=brass,mat=bronze,N=7)=>q.pole(p(...A),p(...B),r,col,mat,N);
    const line=(path,r,col,mat=bronze,N=5,steps=0)=>q.pipe(path.map(A=>p(...A)),r,col,mat,N,steps||max(5,path.length));
    const disc=(x,y,z,r,h,col,mat=stone,N=24)=>q.disc(...p(x,y,z),r,h,col,mat,N);
    const disk=(x,y,z,r,d,col,mat=glaze,N=28)=>bar([x,y,z-d/2],[x,y,z+d/2],r,col,mat,N);
    function vase(x,y,z,k,size,col,N=16){
       const start=y-ceramics[k][0][1]*size;
       if(F===7||F===31||F===4)spin(q,...p(x,start,z),ceramics[k].map(([r,t])=>[r*size,t*size]),col,redware,N);
       else pot(q,...p(x,start,z),k,size,col,N)
    }
    const sprout=(x,y,z,size,col=pine,flowers=false)=>spray(q,...p(x,y,z),size,7,F*21+Math.round(x*11),col,flowers);
    const lathe=(x,y,z,profile,col,mat=glaze,N=20)=>spin(q,...p(x,y,z),profile,col,mat,N);
    function lip(x,y,z,r,t,col,mat=bronze,front=false,count=28){
       const ring=(j,R)=>[x+R*cos(j*TAU/count),y+(front?R*sin(j*TAU/count):0),z+(front?0:R*sin(j*TAU/count))];
       for(let j=0;j<count;j++)face(ring(j,r),ring(j+1,r),ring(j+1,r+t),ring(j,r+t),col,mat)
    }
    // A vault has an extrados, a dark intrados and recessed spandrels.
    function arch(x,y,z,r,w,d,col,mat=stone,N=20,brick=false){
       const pt=(i,R,t)=>[x+R*cos(PI*i/N),y+R*sin(PI*i/N),z+t];
       for(let j=0;j<N;j++){
          const f=brick?.017:0,L=j+f,R=j+1-f;
          face(pt(L,r,d),pt(L,r+w,d),pt(R,r+w,d),pt(R,r,d),brick&&j%3===1?ochre:col,mat);
          for(let k of [r,r+w])face(pt(L,k,0),pt(R,k,0),pt(R,k,d),pt(L,k,d),k===r?oak:col,mat)
       }
    }
    function rosette(x,y,z,r,count,col,mat=glaze){
       for(let i=0;i<count;i++){
          const f=i*TAU/count;
          const A=(t,b)=>[x+r*(t*cos(f)-b*sin(f)),y+r*(t*sin(f)+b*cos(f)),z+.036*r*(1-t*t)];
          for(let k of sides){
             const w=PI*.808*k/count;
             face(A(.068,0),A(.49,.816*w),A(.83,w),A(.793,0),col,mat);
             face(A(.793,0),A(.83,w),A(.951,.58*w),A(1,0),col,mat)
          }
       }
       disk(x,y,z+.021*r,r*.109,r*.064,gilt,bronze,14)
    }
    function leaf(x,y,z,theta,r,col){
       const C=cos(theta),S=sin(theta);
       const l=(t,k)=>{
          const w=.184*k*sin(PI*t);
          return [x+r*(t*C-w*S),y+r*(t*S+w*C),z+r*(.065*sin(t*PI)+.018*t-.023*abs(k)*sin(t*PI))]
       };
       for(let j=0;j<6;j++)for(let k of sides)face(l(j/6,0),l(j/6,k),l((j+1)/6,k),l((j+1)/6,0),k<0?col:color(col,1.19),glaze);
       line([l(.01,0),l(.475,0),l(.953,0)],r*.007,0xd9bb74,bronze,4,5)
    }
    function branch(x,y,z,dx,h,r,count,bloom=false){
       const bud=t=>[x+dx*(t+.117*sin(t*5)),y+h*t,z+.021*sin(11*t)];
       line(Array.from({length:9},(_,j)=>bud(j/8)),r*.053,oak,walnut,6,12);
       for(let k=0;k<count;k++){
          const j=bud(.147+.811*k/count);
          const dir=k%2?1:-1,edge=[j[0]+dir*r*.55,j[1]+.2*r,j[2]+.024];
          bar(j,edge,.014*r,oak,walnut,5);
          leaf(...edge,dir>0?.34+.41*sin(k):2.54+.48*cos(k),r*(.65+.23*sin(k*1.491)),k%2?pine:olive);
          if(bloom&&k%2)rosette(edge[0],edge[1]+.061,edge[2]+.026,r*.231,5,0xf3c8af)
       }
    }
    // Deep foot and rolled rim of a charger mounted vertically on its pin.
    function charger(x,y,z,r,col,petals=0){
       const R=(u,t,h)=>[x+r*t*sin(u),y+r*t*cos(u),z+r*h];
       const N=petals?petals*4:24;
       for(let i=0;i<N;i++){
          const f=(j,w,d)=>R(j*TAU/N,w*(petals?1+.052*cos(j*PI/2):1),d);
          const band=(w,d,b,k,co,material=glaze)=>face(f(i,w,d),f(i,b,k),f(i+1,b,k),f(i+1,w,d),co,material);
          band(0,0,.64,.026,col);band(.64,.026,.93,.122,col);
          band(.93,.122,1,.138,gilt,bronze);band(1,.138,.971,.071,col);
          band(.971,.071,.38,-.045,col)
       }
    }
    function fish(x,y,z,r,flip,col){
       const pnt=(u,v,h)=>[x+r*flip*u,y+r*(v+.08*sin(3*u)),z+r*h];
       const rib=(t,k)=>pnt(t-.48,k*.211*sin(PI*t)**.688,.022+.021*sin(PI*t));
       for(let j=0;j<14;j++)for(const k of sides){
          const t=j/14,U=(j+1)/14;
          face(rib(t,0),rib(t,k),rib(U,k),rib(U,0),k>0?col:color(col,.722),glaze)
       }
       for(let k of sides)face(rib(.085,k),pnt(-.727,.251*k,.031),pnt(-.632,0,.018),rib(.219,0),col,glaze);
       const B=pnt(.288,.107,.05);
       disk(...B,r*.037,.019,ink,bronze,10)
    }
    const tick=(x,y,z,w,d,col,mat=bronze)=>slab(x,y,z,w,.022,d,col,mat);
    const shelf=(x,y,z,w,d,col=oak)=>{
       slab(x,y-.04,z,w,.08,d,col);
       const back=a===0?-.311:-.133,gap=z-d/2-back;
       if(gap>0)slab(x,y-.04,back+gap*.5,w-.063,.063,gap+.014,col,walnut);
       tick(x,y-.069,z+d*.5+.004,w-.032,.022,gilt);
       tick(x,y-.089,z+d*.302,w-.143,.048,creme,lamp)
    };
    const band=(x,y,z,w,d,h,col,mat=stone)=>slab(x,y+h*.5,z,w,h,d,col,mat);
    function brush(x,y,z,angle,len=1.32){
       const A=t=>[x+sin(angle)*t*len,y+cos(angle)*t*len,z];
       bar(A(0),A(.634),.028,teak,walnut,10);bar(A(.62),A(.745),.037,gilt,bronze,12);
       bar(A(.745),A(.881),.042,milk,linen,10);
       q.bulb(...p(...A(.899)),.042,.145*len,.042,dark,linen,[0,a,-angle])
    }
    function vault(x,y,b,r,d,fire=false){
       const w=fire?.178:.102;
       arch(x,y,-.233,r,w,d+.233,fire?rust:tone,fire?redware:stone,fire?19:24,fire);
       for(let k of sides)band(x+k*(r+w*.5),b,(d-.233)/2,w,d+.233,y-b,fire?rust:tone,fire?redware:stone)
    }
    function alcove(){
       const tall=/砂壶|窑|花|叶|茶|器|釉/.test(note[0][n]);
       const h=tall?3.369:2.978,w=tall?5.39:5.121;
       slab(0,h/2,-.355,w,h,.121,wall,stone);
       // Mortise and cornice are within the former cabinet, including
       // projected handles. The circulation behind it remains unchanged.
       for(const k of sides)band(k*(w/2-.069),0,-.106,.138,.603,h,wood);
       band(0,0,-.024,w,.727,.142,dark,stone);
       band(0,h-.13,-.07,w,.651,.13,oak,walnut);
       tick(0,h-.147,.113,w-.28,.097,creme,lamp);
       const pl=(x,y,z,r,col,k=0)=>{
          bar([x,y,-.298],[x,y,z],r*.148,dark);
          charger(x,y,z,r,col,k)
       };
       const run=(x,z,y,width,count,size,k=0,col=milk)=>{
          shelf(x,y,z,width,.596);
          for(let i=0;i<count;i++)vase(x+width*((i+.5)/count-.5),y,z+.057,k,
             size*(.929+.071*cos(i*1.96)),i%2?col:tone,16)
       };
       const bench=(x,y,width,col=oak)=>{
          band(x,.142,-.035,width,.646,y-.218,col,walnut);
          for(let i=-1;i<=1;i++){
             slab(x+width*i/3,y*.5+.046,.296,width/3-.046,y-.296,.04,col,walnut);
             tick(x+width*i/3,y-.238,.351,.28,.061,brass)
          }
          shelf(x,y,0,width+.06,.774,lightAsh)
       };
       const riser=(x,y,r,H,c=milk)=>{
          disc(x,y+H/2,0,r,H,c,stone,24);disc(x,y+H-.032,0,r+.009,.024,gilt,bronze)
       };
       function reeds(x,Y,z,r,h,C=tone){
          for(let i=-4;i<=4;i++){
             const u=i*r/5,d=h*(.81+.155*cos(5*i));
             bar([x+u*.71,Y,z],[x+u,Y+d,z],.019,C,walnut);
             bar([x+u*.94,Y+d-.124,z],[x+u,Y+d,z],.023,brass)
          }
       }
       function pendent(x,start,z,size,shade,upper=h-.131){
          bar([x,upper,z],[x,start,z],.012,brass);
          disc(x,start,z,.056,.091,oak,walnut);
          lathe(x,start,z,[[.037,0],[.087*size,-.04],[.139*size,-.159*size],[.249*size,-.231*size],
             [.258*size,-.293*size],[.212*size,-.293*size],[.122*size,-.141*size],[.031,-.074]],shade,glaze);
          disc(x,start-.271*size,z,.207*size,.019,chalk,lamp,18);
          q.bulb(...p(x,start-.295*size,z),.063*size,.096*size,.063*size,creme,lamp)
       }
       function bloom(x,y,r,lampHead=false){
          pl(x,y,-.16,r,lampHead?0xffe5ac:milk,8);
          rosette(x,y,-.108,r*.767,8,tone,lampHead?lamp:glaze)
       }
       switch(F){
       case 3: { // Four thrown sections: centred clay, pierced, pulled, finished.
          bench(0,.848,4.534);
          const profiles=[[[0,0],[.234,0],[.253,.13],[.195,.205],[0,.218]],
            [[0,0],[.231,0],[.274,.184],[.228,.265],[.137,.223],[.128,.122],[0,.115]],
            [[0,0],[.178,0],[.209,.394],[.274,.453],[.243,.466],[.172,.379],[.128,.1],[0,.08]]];
          for(let i=0;i<4;i++){
             const x=-1.58+1.054*i;
             disc(x,.903,0,.326,.11,dark,bronze);
             disc(x,.979,0,.301,.042,sand,stone);
             if(i<3)lathe(x,1,0,profiles[i],ochre,redware,24);else vase(x,1,0,1,.516,milk);
             disk(x,1.849,-.252,.112,.105,milk,glaze);
             for(let j=0;j<=i;j++)slab(x+(j-i*.5)*.038,1.848,-.194,.016,.101,.022,brass,bronze)
          }
          for(let i=-5;i<=5;i++)bar([i*.379,2.246,-.131],[i*.379+.113,2.592,-.131],.019,wood,walnut);
          shelf(0,2.257,-.096,4.369,.35);break
       }
       case 4: { // Cutaway kiln, refractory brick, rails and firing cones.
          band(0,.142,-.014,3.817,.776,.322,rust,redware);
          band(0,.455,-.235,2.426,.083,1.161,0x392527);
          disk(0,1.577,-.253,1.231,.074,0x382423,stone);
          vault(0,1.606,.462,1.216,.411,true);
          for(let k of sides){
             for(let i=0;i<6;i++){
                slab(1.31*k,.555+i*.19,.399,.179,.017,.02,0x61332b,redware);
                slab(k*1.672,1.242+i*.188,.072,.29,.159,.412,i%2?rust:ochre,redware)
             }
             slab(k*2.061,1.414,-.087,.195,2.543,.389,dark,bronze);
             for(let j=0;j<3;j++)disk(k*2.061,1.625+.316*j,.112,.069,.039,gilt,bronze,16);
             slab(k*2.061,1.041,.067,.432,.684,.263,iron,bronze);
             disk(k*2.061,1.158,.224,.163,.046,gilt,bronze);
             disk(k*2.061,1.158,.249,.142,.017,milk,stone);
             for(let i=0;i<10;i++){
                const a=-1.95+.427*i;
                const pt=r=>[k*2.061+r*sin(a),1.158+r*cos(a),.263];
                bar(pt(.109),pt(.133),.006,dark)
             }
             bar([k*2.061,1.158,.274],[k*2.123,1.247,.274],.009,rust);
             for(let i=-1;i<=1;i++)disk(k*2.061+i*.099,.865,.209,.028,.042,i===1?0xffb057:gilt,i===1?lamp:bronze,10)
          }
          for(let j=0;j<3;j++){
             const y=.611+.535*j,w=2.154-.182*j;
             shelf(0,y,0,w,.58,0x95624b);
             for(let s of sides)band(s*(w*.5-.11),j?y-.535:.463,.147,.095,.107,j?.458:.076,0xd9aa77);
             for(let k=-1;k<=1;k++)vase(k*.515,y,.045,j===2?0:2,j===2?.291:.382,0xd89356);
             tick(0,y+.056,-.191,w-.29,.047,0xf88133,lamp)
          }
          for(let i=-2;i<=2;i++)slab(i*.398,.307,.381,.279,.139,.038,0x442521,redware);
          break
       }
       case 5: { // A wall of dipping tests crossing a single waterline.
          for(let j=0;j<4;j++){
             const y=.744+j*.631;
             for(let i=0;i<5;i++){
                const x=(i-2)*.941+(j%2?.093:-.093),r=.291+.038*sin(1.19*i);
                pl(x,y+.096*sin(i+.571),-.064,r,[0x286e79,0x529899,0xa9d4bf,0xdce3ce][j]);
                disk(x,y+.096*sin(i+.571),-.048,r*.571,.028,j>1?milk:sky,glaze,19)
             }
          }
          shelf(0,.365,0,4.752,.633,lightAsh);break
       }
       case 6: case 19: { // A botanical press versus an ash drying frame.
          const pressed=F===6;
          bench(0,.721,4.688,pressed?teak:0x604432);
          if(pressed){
             for(let k=-1;k<=1;k++){
                const x=1.481*k;
                slab(x,1.92,-.202,1.322,2.041,.141,ochre,redware);
                slab(x,1.924,-.113,1.236,1.951,.057,0xe5c899,stone);
                branch(x-.19,1.021,-.071,.362,1.498,.349,8,k===0);
                vase(x,.721,.115,2,.306,k?pine:milk)
             }
          }else{
             for(let i=-2;i<=2;i++){
                const x=i*.946;
                bar([x,.724,-.047],[x,2.768,-.047],.034,oak,walnut,8);
                for(let j=0;j<4;j++){
                   const s=j%2?1:-1,y=1.031+j*.438+.089*cos(i);
                   leaf(x,y,-.014,s===1?.436:2.656,.438,j%2?0x94b672:0xb3744a);
                   disk(x-.178*s,y+.139,.011,.113,.047,[0x86a489,0xc29749,0x57664b,0xe6ce9f][j])
                }
                vase(x,.721,.157,0,.235,ochre)
             }
             shelf(0,2.79,-.077,4.571,.376)
          }
          break
       }
       case 7: {
          for(let i=0;i<3;i++){
             const x=(i-1)*1.557,H=[2.247,2.851,1.856][i];
             for(let s of sides){
                disk(x+s*.559,.207,.139,.111,.172,dark,bronze,17);
                band(x+s*.656,.216,0,.068,.571,H-.183,teak,walnut)
             }
             const count=i===1?4:3,dy=(H-.347)/count;
             for(let j=0;j<count;j++){
                const y=.347+j*dy;
                shelf(x,y,-.006,1.393,.683,0x8c4f31);
                for(let k of sides){
                   const u=x+k*.314,tint=[0xb65931,0xcf7e51,0x954432][(i+j+(k+1)/2)%3];
                   if(i===0){
                      vase(u,y,.046,0,.335,tint);
                      disc(u,y+.04,.046,.132,.019,0x88462f,redware,16)
                   }else if(i===1){
                      vase(u,y,.031,1,.418,tint);
                      disc(u,y+.357,.031,.091,.024,0x9e522f,redware,16)
                   }else{
                      vase(u,y,.037,2,.427,tint);
                      disc(u,y+.193,.037,.219,.017,0xd58a55,redware,20)
                   }
                }
             }
             tick(x,H,.013,1.399,.635,teak,walnut)
          }
          break
       }
       case 8: case 17: {
          const still=F===17;
          if(still){
             // A freestanding, open frame around the cobalt still life.
             for(let k of sides){
                slab(k*1.759,1.622,-.036,.078,2.834,.304,gilt,bronze);
                slab(0,1.62+k*1.362,-.036,3.511,.077,.303,gilt,bronze)
             }
             disk(.446,2.052,-.214,.745,.168,0xf2c6a4,linen,48);
             for(let j=0;j<3;j++){
                const x=-1.019+j*.999,H=[.83,1.16,.6][j];
                riser(x,.142,.348,H,0x696174);vase(x,H+.142,.018,1,[.583,.73,.443][j],j===1?blue:j?sky:milk)
             }
          }else{
             disk(-.35,1.889,-.236,1.198,.134,0xefdfc1,stone,56);
             lip(-.35,1.889,-.168,1.11,.021,gilt,bronze,true,60);
             shelf(0,.731,0,4.308,.762,0xb58d58);
             for(let j=0;j<3;j++){
                const x=[-1.453,-.39,1.399][j],h=[.416,.588,.334][j];
                vase(x,.731,0,1,h,0xfffaec);
                branch(x,.731+h*1.123,0,j===1?.712:-.357,j===1?1.034:.739,.294,6,true)
             }
          }
          break
       }
       case 9: { // Gold-filled faults cross the lip and close at the foot.
          bench(0,.659,4.639,0x3b3533);
          disk(0,1.881,-.244,1.142,.108,0xfaae53,lamp,44);
          pl(0,1.881,-.143,1.094,0x233c45);
          const crack=[[0,1.918],[-.421,1.616],[-.345,1.321],[-.711,1.187]];
          for(let pts of [crack,[[0,1.918],[.254,1.65],[.579,1.689],[.93,1.371]],[[0,1.918],[-.286,2.19],[.013,2.463],[-.133,2.944]],[[.013,2.463],[.371,2.549],[.678,2.681]]]){
             const point=([x,y])=>[x,y,-.133+.145*pow(hypot(x,y-1.881)/1.094,2.51)];
             for(let j=1;j<pts.length;j++)bar(point(pts[j-1]),point(pts[j]),.016,0xffc366,bronze)
          }
          for(let k of sides){
             run(k*1.753,-.058,1.437,1.072,2,.247,0,0xe1b87b);
             vase(k*1.773,.659,.02,1,.524,dark);
             brush(1.711*k,1.438,.018,k*.179,.836)
          }
          break
       }
       case 10: case 30: {
          const top=F===30;
          const x=top?.86:-.613;
          disk(x,1.871,-.209,1.099,.13,top?0x98b8ac:0xddbf88,linen,48);
          for(let i=-6;i<=6;i++){
             const h=sqrt(1.172-(i*.162)**2);
             slab(x+.162*i,1.871,-.117,.023,h*2,.031,teak)
          }
          lip(x,1.871,-.079,1.049,.067,wood,walnut,true,52);
          const U=top?-1.437:1.666;
          for(let j=0;j<3;j++)run(U,-.01,.938+.564*j,1.334,3,.213,j%2?0:3,milk);
          bench(0,.652,4.747,top?0x47322b:0x77482f);
          vase(x-.456,.652,.12,1,.386,top?teal:rust);branch(x-.456,1.101,.11,.687,.969,.25,5);
          for(let k of sides)vase(x+.221+k*.209,.652,.124,0,.183,top?milk:sky);
          break
       }
       case 11: { // Water cascades along the notched lips of the test bowls.
          const bowls=[[-1.679,2.264],[-.793,1.692],[.101,1.124],[.981,.581]];
          for(const [i,[x,y]] of bowls.entries()){
             shelf(x,y,-.023,1.063,.683);
             vase(x,y,.004,0,.386,sky);
             disc(x,y+.188,.004,.258,.017,0x99d4dc,glaze);
             if(i===3)continue;
             const u=x+.848,h=bowls[i+1][1]+.204;
             bar([x+.214,y+.206,0],[u,y+.181,0],.038,brass);
             for(let k of [-1,0,1]){
                const f=t=>[u+k*.021+.044*sin(t*1.71),L(y+.166,h,t),.01];
                line([f(0),f(.374),f(1)],.011,k?sky:milk,glaze,5,8)
             }
          }
          riser(1.899,.142,.278,1.137,0x6e938d);vase(1.899,1.279,0,1,.411,milk);
          reeds(1.89,1.643,-.061,.21,1.083);
          break
       }
       case 12: {
          bench(0,.841,4.664,0x724f38);
          for(let k of sides){
             vault(k*1.11,1.821,.849,.843,.122,.196);
             shelf(k*1.11,1.062,0,1.718,.711);
             for(let j=0;j<3;j++){
                const x=k*1.11+(j-1)*.512;
                vase(x,1.062,.111,0,.283,j===1?milk:tone);
                bar([x,1.858+sqrt(.843**2-((j-1)*.512)**2),-.061],[x,2.236,-.061],.011,brass);
                lathe(x,1.754,-.061,[[.047,0],[.049,.053],[.035,.096],[.033,.486]],0xd8b064,walnut,16);
                   disc(x,1.799,-.061,.054,.019,oak,walnut,16);
                   for(let b=0;b<18;b++){
                      const a=b*TAU/18;
                      const T=(r,h)=>[x+r*sin(a),h,-.061+r*cos(a)];
                      line([T(.041,1.771),T(.089,1.624),T(.096,1.52),T(.06,1.511)],.0064,0xe1b973,walnut,4,6)
                   }
             }
          }
          break
       }
       case 13: {
          // A coil-built jar in section. The fillet is a single continuous
          // rising strand, winding up the arch to the narrow lip.
          const radius=t=>.52+.261*sin(4.94*t)+.113*t;
          const path=t=>{
             const a=TAU*6.85*t,r=radius(t);
             return [sin(a)*r, .626+2.037*t,.024+.244*r*cos(a)]
          };
          shelf(0,.585,0,4.27,.781);
          for(let k of sides){
             bar([k*.532,.588,-.139],[k*.284,2.619,-.139],.022,brass);
             bar([k*.068,.593,-.133],[k*.266,2.604,-.133],.011,brass)
          }
          disc(0,.611,0,.373,.049,teak,walnut,26);
          disc(0,2.633,-.104,.309,.042,gilt,bronze,28);
          line(Array.from({length:142},(_,j)=>path(j/141)),.052,0xa0c5c2,glaze,8,166);
          for(let j=0;j<7;j++){
             const B=path((j+.5)/6.85);
             bar([B[0],B[1],-.304],B,.032,brass)
          }
          for(const k of sides){
             const x=k*1.593;
             vase(x,.585,.031,1,.535,milk);reeds(x,1.137,-.016,.127,.87,lightAsh);
             shelf(x,2.247,-.032,1.16,.452);
             for(let j=-2;j<=2;j++)disk(x+j*.189,2.335,-.011,.089,.321,j%2?teak:ochre,redware,14)
          }
          break
       }
       case 14: {
          // Split-shell mould, with registration keys and a pouring gate.
          bench(0,.722,4.588);
          for(let k of sides){
             const x=1.049*k;
             slab(x,1.694,-.123,1.635,1.944,.306,0xe7dfce,stone);
             for(let j of sides)for(let u of sides)disk(x+.645*j,1.671+.759*u,.046,.058,.051,k>0?brass:dark,bronze,12);
             pl(x,1.687,.104,.677,k>0?tone:0xc6b195,8);
             rosette(x,1.687,.163,.564,8,k>0?milk:ochre);
             slab(x,2.496,.066,.126,.337,.086,k<0?teak:milk,stone)
          }
          for(let j=-2;j<=2;j++)vase(.493*j,.722,.246,0,.188,j%2?milk:tone);
          break
       }
       case 15: {
          for(let k=-2;k<=2;k++){
             const x=k*.932,y=2.332-.184*abs(k),base=.758+.179*cos(k*1.61);
             vault(x,y,.142,.345,.079,.164);
             band(x,.144,-.007,.679,.56,base-.144,k%2?oak:0x955c41,walnut);
             lathe(x,base,0,[[.211,0],[.211,.065],[.083,.123],[.062,.471],[.226,.525],[.192,.582],[0,.59]],k%2?milk:ochre,glaze,22);
             disc(x,base+.741,0,.092,.317,0xf6d7ab,linen);
             q.bulb(...p(x,base+.984,0),.047,.098,.044,0xffca69,lamp,[0,a,-.176])
          }
          break
       }
       case 16: {
          pl(.491,1.916,-.151,1.118,milk);
          for(let j=0;j<15;j++){
             const angle=j*TAU/15;
             leaf(.491+.246*sin(angle),1.916+.246*cos(angle),-.074,PI/2-angle,.662,j%2?blue:0x4483a4)
          }
          lip(.491,1.916,-.017,.992,.029,blue,glaze,true,44);
          disk(.491,1.916,-.086,.19,.081,blue);
          bench(0,.628,4.457);
          for(let b=-2;b<=2;b++)brush(-1.582,.639,.04+.038*b,b*.142,1.63-.18*abs(b));
          vase(-1.582,.628,.025,2,.471,0x245586);
          for(let j=0;j<4;j++)vase(.936-j*.384,.628,.137,0,.188,j%2?blue:milk);break
       }
       case 18: {
          // Censer: bronze crown, pierced boss and a chain on either side.
          for(const k of sides){
             const x=k*1.623;
             band(x,.142,0,.547,.611,.823,teak,walnut);
             disc(x,1.013,0,.314,.096,gilt,bronze);
             lathe(x,1.061,0,[[.177,0],[.231,.026],[.275,.187],[.15,.288],[.096,.283],[.084,.161],[0,.148]],rust,redware,26);
             for(let i=-2;i<=2;i++)bar([x,1.208,0],[x+i*.124,2.079+.161*cos(i),0],.009,wood,walnut,6);
             pendent(x,2.897,.018,.887,gilt)
          }
          // A hollow, domed lid. Bridge the pierced holes to the rim
          // and return each cut to the underside rather than painting dots.
          disk(0,1.913,-.238,.766,.122,0x422d27,redware,44);
          disk(0,1.913,-.136,.354,.182,ochre,redware,32);
          for(let j=0;j<12;j++){
             const A=TAU*j/12;
             function pierce(i,out,depth=0){
                const t=i*PI/6,C=cos(t),S=sin(t),k=.781/max(abs(C),abs(S),.00001);
                const radius=.555+.282*C*(out?k:.45);
                const theta=A+PI/12*S*(out?k/.781:.55);
                return [radius*cos(theta),1.913+radius*sin(theta),-.036-.148*radius*radius+depth]
             }
             for(let i=0;i<12;i++){
                face(pierce(i,0),pierce(i,1),pierce(i+1,1),pierce(i+1,0),0xbd834e,bronze);
                face(pierce(i,0),pierce(i,0,-.027),pierce(i+1,0,-.027),pierce(i+1,0),0x8b4824,redware)
             }
             disk(.565*cos(A),1.913+.565*sin(A),-.169,.065,.023,gilt,j%2?lamp:bronze,12)
          }
          lip(0,1.913,-.114,.746,.046,gilt,bronze,true,48);
          rosette(0,1.913,-.043,.376,12,gilt,bronze);
          riser(0,.142,.382,.646,rust);vase(0,.788,0,2,.428,0xa2633c);
          break
       }
       case 20: {
          // Paired fish and hammered wave lines rise in the same direction.
          for(let j=0;j<7;j++){
             const t=i=>[-2.26+.226*i,1.138+j*.211+.144*sin(.411*i+j*.436),-.232];
             line(Array.from({length:21},(_,i)=>t(i)),.016,j%3?tone:brass,j%3?glaze:bronze,5,22)
          }
          for(let [x,y,r,k] of [[-1.538,1.429,.861,1],[-1.293,2.076,.633,1],[.062,1.73,1.594,1],[1.467,2.192,.955,-1],[1.531,1.159,.576,-1]]){
             disk(x,y,-.219,.097,.156,teak,walnut,10);
             fish(x,y,-.148,r,k,k===1?milk:gilt)
          }
          run(0,0,.485,4.172,7,.292,0,milk);break
       }
       case 21: {
          // Changing thicknesses mounted in front of a luminous diffuser.
          slab(0,1.878,-.204,4.525,2.059,.13,0xfce0ab,lamp);
          for(let j=-3;j<=3;j++){
             const x=j*.604,w=.271,k=.112+.537*abs(cos(j*.731));
             const edge=(t,s)=>[x+s*w*pow(sin(t*PI*.987),.75),1.114+.071*j+1.55*t,-.061];
             for(let b=0;b<24;b++){
                let t=b/24,u=(b+1)/24;
                face(edge(t,-1),edge(t,1),edge(u,1),edge(u,-1),b%2?0xf2e5d6:milk,glaze)
             }
             slab(x,1.858,-.136,.017,2.128,.078,brass,bronze);
             riser(x,.142,.275,k);vase(x,.142+k,.061,0,.263,pearl)
          }
          break
       }
       case 22: {
          bench(0,.662,4.58,0x397566);
          const tray=(x,h,k)=>{
             const H=.662+h;
             lathe(x,.662,.015,[[.212,.0],[.267,.068],[.249,h*.793],[.168,h],[.141,h],[.136,h*.77],[.208,.074],[0,.07]],sky,lowE);
             disc(x,.678,.015,.244,.033,0x72acb1,glaze);
             disc(x,H-.109,.015,.174,.012,sky,glaze);
             lip(x,H+.001,.015,.139,.037,gilt);
             for(let k of sides)line([[x+.223*k,.713,.051],[x+.261*k,.794,.051],[x+.249*k,H-.081,.04],[x+.167*k,H,.031]],
                .0067,0xc1e2d1,glaze,5,9);
             for(let j=-2;j<=2;j++)line([[x,H,.073],[x+.027*j,H-.208,.066],[x-.043*j,.804,.105]],.007,0xeee1bf,linen,4,7);
             for(let i=0;i<3;i++){
                const u=x+.211*sin(i*2.172+k),top=H+.431+.539*abs(sin(k+i*.92));
                line([[x,H-.17,.028],[x-.132*sin(i),H+.267,.048],[u,top,.063]],.009,pine,walnut,6,9);
                if(i===1)rosette(u,top,.081,.178,8,0xf6d7b5);
                else leaf(u,top,.061,i%2?2.459:.511,.223,i%2?olive:pine)
             }
          };
          for(let i=-2;i<=2;i++)tray(i*.901,.419+.297*abs(cos(1.27*i)),i);
          break
       }
       case 23: {
          bloom(0,1.871,.914);bloom(-1.608,1.611,.565);bloom(1.608,1.611,.565);
          bench(0,.801,4.715);
          for(let i=-2;i<=2;i++){
             const x=i*.829;
             for(let h=0;h<2;h++)vase(x,.801+.039*h,.147,3,.292,i%2?milk:0xa9bdba)
          }
          break
       }
       case 24: {
          // Profile gauge and paired rigid formers for the applied handles.
          bench(0,.767,4.723,0x8e482a);
          for(let sign of sides){
             const x=sign*1.52;
             disk(x,1.775,-.182,.678,.243,teak,walnut,33);
             disk(x,1.775,-.054,.572,.034,wall,stone);
             for(let j=0;j<4;j++){
                const f=.713+j*.846;
                disk(x+.449*cos(f),1.775+.449*sin(f),.007,.049,.176,brass,bronze,10)
             }
             line([[x-.21,1.391,.104],[x-.449,1.79,.104],[x,2.256,.104],[x+.449,1.79,.104],[x+.21,1.391,.104]],.047,ochre,redware,9,28);
             vase(x,.767,.067,2,.399,ochre)
          }
          vault(0,2.102,.767,.631,.128,.122);
          for(let j=0;j<2;j++)run(0,-.014,1.142+j*.648,1.157,1,.493,1,0xe68c66);
          break
       }
       case 25: {
          for(let i=-3;i<=3;i++){
             const x=i*.658,start=2.093+.471*cos(i*1.618);
             pendent(x,start,.023,i%2?.847:1.102,i%2?0xc98451:milk);
             const h=.497+.216*sin(i*1.58+.81);
             riser(x,.143,.297,h,i%2?0x468189:teak);
             disc(x,h+.163,0,.203,.04,brass,bronze);
             disc(x,h+.324,0,.036,.283,teak,walnut);
             lathe(x,h+.449,0,[[.239,.0],[.224,.062],[.083,.278],[.011,.287]],i%2?0xefa460:milk,glaze,17)
          }
          break
       }
       case 26: {
          for(let i=-5;i<=5;i++){
             const x=i*.405;
             slab(x,1.581,-.178,.034,2.529,.168,teak);
             for(let j=0;j<5;j++){
                const y=.597+j*.496;
                const P=new T.Color([0x243f65,0x237479,0x4a7867,0x785531,0xba743a,0x914039][Math.floor((5+i)*.5)]);
                P.lerp(new T.Color(milk),j*.153+(i%2?.091:0));
                disk(x,y,-.029,.185,.134,P,glaze,16);
                disk(x-.036,y+.025,.043,.117,.017,color(P,.781),glaze,14)
             }
          }
          break
       }
       case 27: {
          for(let i=-14;i<=14;i++){
             const x=.151*i,y=1.889+.693*cos(i*.296);
             bar([x,.144,-.202],[x+.077,y,-.202],.034,i%3?0xb7a779:olive,walnut,9);
             for(let j=0;j<3;j++)bar([x+.027,.492+j*.351,-.202],[x+.028,.517+j*.351,-.202],.04,teak,walnut,8)
          }
          for(let k of sides)branch(1.397*k,.555,.0,k*.39,1.802,.342,9);
          run(0,0,.557,4.45,7,.266,3,0x667e6b);
          break
       }
       case 28: {
          bench(0,.742,4.607,0x803b43);
          for(let k=-1;k<=1;k++){
             const x=1.369*k;
             vault(x,1.981,.742,.551,.082,.21);
             for(let i=0;i<3;i++){
                const y=.995+i*.352;
                shelf(x,y,.022,1.152,.576,0xf0c697);
                for(let s of sides){
                   const u=x+.238*s;
                   if(i===0){
                      for(let j=0;j<2;j++)vase(u,y+j*.029,.077,3,.216,j?tone:milk,13);
                      continue
                   }
                   if(i===2){
                      if(s===1)continue;
                      disc(x,y+.037,.073,.229,.074,teak,walnut,18);
                      disc(x,y+.128,.073,.151,.113,milk,linen,18);
                      disc(x,y+.191,.073,.151,.017,wall,glaze,18);
                      lathe(x,y+.074,.073,[[.216,0],[.208,.07],[.161,.178],[.035,.207]],0xb8d1d4,lowE,20);
                      disc(x,y+.289,.073,.035,.041,brass,bronze,10);continue
                   }
                   vase(u,y,.121,3,.22,pearl);
                   disc(u,y+.109,.121,.112,.118,milk,linen,18);
                   disc(u,y+.133,.121,.117,.022,wall,glaze,17);
                   for(let j=0;j<3;j++)q.bulb(...p(u+.052*sin(j*2.1),y+.19,.121+.052*cos(j*2.1)),.035,.033,.037,j%2?0x993140:0x454670,glaze)
                }
             }
          }
          break
       }
       case 29: {
          for(let j=-1;j<=1;j++){
             const x=j*1.541;
             band(x,.139,-.243,1.481,.082,2.705,j?oak:dark,walnut);
             for(let k=0;k<4;k++){
                const y=.284+.639*k;
                shelf(x,y,-.02,1.501,.725);
                if((j+k)%3===0)vase(x,y,.021,1,.424,0xcf8754);
                else for(let t=0;t<8;t++){
                   const b=x-.533+.152*t,h=.384+.115*hash(t+7*k,j+24);
                   const c=[rust,teak,sky,milk,wall][(5+t+j+k)%5];
                   slab(b,y+h*.5,-.017,.124,h-.009,.339,0xe5d3a4,linen);
                   for(let l of sides)slab(b+.065*l,y+h*.5,-.013,.01,h,.368,c,linen);
                   disc(b,y+h*.5,.167,.069,h,c,linen,10);
                   for(let l of [.058,.112])tick(b,y+l,.231,.078,.013,gilt)
                }
             }
          }
          break
       }
       }
    }
    function westWall(){
       // Set into the 637 mm depth of the old tile rail. Profiles read
       // from both sides of the free-standing return where people pass.
       band(0,0,0,4.531,.612,.244,oak);
       band(0,.244,-.177,4.383,.118,2.731,wall,wing==='shoji'||wing==='frame'?linen:stone);
       for(let k of sides)band(2.185*k,.198,0,.149,.519,2.868,tone,walnut);
       band(0,2.948,0,4.536,.586,.159,oak,walnut);
       tick(0,2.924,.187,4.297,.097,creme,lamp);
       // Reverse is a closed frieze over the exposed rail.
       for(let i=-2;i<=2;i++){
          slab(i*.766,1.601,-.25,.034,2.707,.031,oak,walnut);
          tick(i*.766,.427,-.259,.057,.021,brass)
       }
       if(wing==='pond'){
          for(let i=0;i<8;i++){
             const x=-1.78+.509*i,y=1.116+.401*sin(2.482*i);
             const P=t=>[x+.153*sin(t*4.12),.237+y*t,.007];
             line([P(0),P(.6),P(1)],.016,olive,walnut,5,8);
             const [u,h]=P(1);
             if(i===1||i===5)rosette(u,h,.066,.317,9,0xf2c7b4);
             else leaf(u,h,.012,i%2?2.216:1.238,.855,i%3?pine:olive);
             for(let j=0;j<4;j++)bar(P(.115+j*.165),[x,.39+y*(.133+j*.165),-.114],.012,teak)
          }
          return
       }
       if(wing==='vine'||wing==='botanic'||wing==='reed'){
          band(0,.217,0,4.169,.543,.402,teak,walnut);
          if(wing==='reed'){
             for(let i=-12;i<=12;i++){
                const x=i*.154,h=2.394+.328*cos(i*.463);
                bar([x,.613,.011],[x+.145*cos(i),h,.011],.031,i%2?tone:olive,walnut,7)
             }
          }else for(let j=-2;j<=2;j++){
             const x=.749*j;
             vase(x,.619,.044,1,.368,j%2?pearl:tone,14);
             branch(x,1.034,.044,.156*cos(j),1.459+.27*sin(j*2.14),.276,6)
          }
          return
       }
       if(wing==='repair'||wing==='shell'||wing==='flute'||wing==='berry'||wing==='shoal'){
          for(let i=-2;i<=2;i++){
             const x=i*.761,y=1.627+.686*sin(1.742*i);
             bar([x,y,-.12],[x,y,.025],.066);
             charger(x,y,.026,.343,i%2?milk:tone,wing==='flute'?8:0);
             if(wing==='shoal')fish(x,y,.057,.419,1,blue);
             else if(wing==='repair'){
                const r=i%2?-1:1;
                line([[x-r*.177,y-.233,.079],[x+.048,y+.031,.039],[x+r*.188,y+.257,.079]],.009,gilt);
                bar([x+.048,y+.031,.04],[x-r*.283,y+.162,.076],.009,gilt)
             }
             else rosette(x,y,.072,.249,wing==='shell'?11:6,i%2?tone:milk)
          }
          return
       }
       if(wing==='rill'||wing==='helix'){
          for(let i=0;i<11;i++){
             const curve=t=>[-1.84+.36*i+.133*sin(6*t+.836*i),.251+2.699*t,-.021+.087*cos(i+t*6)];
             const ribbon=(t,u)=>{const [x,y,z]=curve(t);return [x+u*.118,y,z+u*.055]};
             for(let j=0;j<16;j++)face(ribbon(j/16,-1),ribbon(j/16,1),ribbon((j+1)/16,1),ribbon((j+1)/16,-1),[tone,sky,milk][i%3],glaze)
          }
          return
       }
       if(wing==='shoji'||wing==='lath'||wing==='light'||wing==='frame'){
          const paper=wing==='shoji',diagonal=wing==='frame';
          for(let i=-7;i<=7;i++){
             const x=.259*i;
             if(wing==='light'||paper)slab(x,1.59,-.079,.248,2.691,.039,i%3?milk:gilt,wing==='light'?lamp:linen);
             slab(x,1.59,0,paper?.023:.107,2.717,.107,paper?dark:lightAsh,walnut,0,0)
          }
          for(let j=1;j<6;j++)tick(0,.229+j*.46,.074,4.228,.066,paper?teak:gilt,walnut);
          if(diagonal)for(let s of sides)bar([s*1.988,.32,.123],[-s*1.988,2.882,.123],.057,gilt);
          if(wing==='lath'){
             for(let i=-2;i<=2;i++)for(let j=0;j<2;j++){
                const x=i*.769,y=.832+j*1.112;
                disk(x,y,-.01,.313,.233,j?ochre:rust,redware,20);
                disk(x,y,.126,.24,.074,j?rust:ochre,redware,20)
             }
          }
          return
       }
       if(wing==='flame'||wing==='pierce'||wing==='beacon'||wing==='handles'){
          const warm=wing==='flame'||wing==='beacon';
          for(let i=-2;i<=2;i++){
             const x=i*.755;
             vault(x,2.237,.255,.286,.073,.183);
             if(warm){
                const h=1.12+.229*cos(i*2.1);
                band(x,.242,0,.566,.371,h-.242,teak,walnut);
                if(wing==='beacon'){
                   disc(x,h+.22,0,.14,.44,creme,lamp);lip(x,h+.441,0,.109,.051,gilt)
                }else{
                   disc(x,h+.29,0,.089,.58,milk,linen);q.bulb(...p(x,h+.65,0),.047,.101,.046,gilt,lamp)
                }
             }else for(let j=0;j<3;j++){
                const y=.739+j*.648;
                if(wing==='pierce'){
                   bar([x,y,-.131],[x,y,.011],.052,gilt);
                   rosette(x,y,.017,.252,5+(j%2),gilt,bronze);
                   lip(x,y,.018,.231,.039,wood,walnut,true,20)
                }else{
                   disk(x,y,-.058,.26,.128,ochre,glaze,16);lip(x,y,.006,.164,.046,brass,bronze,true)
                }
             }
          }
          return
       }
       if(wing==='cones'||wing==='scales'||wing==='spectrum'||wing==='books'){
          for(let j=0;j<4;j++){
             const h=.391+j*.611;
             shelf(0,h,.065,4.079,.446);
             for(let i=-5;i<=5;i++){
                const x=i*.335;
                if(wing==='cones'){
                   const bend=(i+5)*.049;
                   const pt=(t,k)=>[x+.292*bend*t*t+.099*cos(TAU*k/3)*(1-t),h+.431*t-.417*bend*t*t,.047+.09*sin(TAU*k/3)*(1-t)];
                   for(let k=0;k<3;k++)for(let step=0;step<4;step++){
                      const t=step/4,u=t+.25;
                      face(pt(t,k),pt(t,k+1),pt(u,k+1),pt(u,k),[0xd99261,0xc86d42,0xd4ac81,milk][j],redware)
                   }
                }else if(wing==='books'){
                   for(let k of sides)slab(x+.07*k,h+.192,.041,.125,.384,.253,[milk,teak,blue,rust][(i+j+9+(k+1)/2)%4],linen)
                }else{
                   const color=[0xa7583c,0xcbaa68,0x9cbaa6,0x457978,0x355376][(i+j+7)%5];
                   const c=wing==='scales'?(j===1?milk:i%2?tone:0x8cbea9):color;
                   if(wing==='scales')disk(x,h+.156,.051,.158,.112,c,glaze,16);
                   else slab(x,h+.214,.044,.257,.413,.089,c,glaze)
                }
             }
          }
          return
       }
       // Fans of glazing brushes, mixing paddles and the tea whisk rack.
       for(let j=0;j<2;j++){
          const h=.489+j*1.191;
          shelf(0,h,.073,4.086,.438);
          for(let i=-3;i<=3;i++){
             const x=.546*i;
             if(wing==='brush')brush(x,h,.076,.091*sin(2*i),.937);
             else if(wing==='tools'){
                const r=.091+.026*(i%3);
                bar([x,h,.112],[x,h+.632,.095],.026,teak,walnut);
                disk(x,h+.611,.101,r,.043,i%2?lightAsh:gilt,walnut,14)
             }else vase(x,h,.094,i%2?0:2,.24,i%2?milk:verdigris,14)
          }
       }
    }
    function canopy(){
       // A shared central working light sits inside a different shield
       // or glazed diffuser. All edges stay above standing eye height.
       const beam=(x,z,w,d,h,Y,col,mat=walnut)=>slab(x,Y,z,w,h,d,col,mat);
       const rail=(x,z,w,d)=>beam(x,z,w,d,.093,H-.043,oak);
       const hang=(x,z,l,y=H+.003)=>bar([x,y,z],[x,l,z],.014,brass);
       const frustum=(x,z,b,t,h,k,col,mat=walnut,wave=0)=>{
          const pt=(j,r,Y,d)=>[x+r*sin(TAU*j/32),Y+d*sin(j*PI*.5),z+r*cos(TAU*j/32)];
          for(let j=0;j<32;j++){
             face(pt(j,b,h,wave),pt(j+1,b,h,wave),pt(j+1,t,k,0),pt(j,t,k,0),col,mat);
             if(wave)face(pt(j,b,h,wave),pt(j+1,b,h,wave),pt(j+1,b,h+.031,wave),pt(j,b,h+.031,wave),gilt,bronze)
          }
       };
       function shade(x,z,y,r,col){
          hang(x,z,y);lathe(x,y,z,[[.045,.03],[r*.56,-.076],[r,-r*.788],[r*.966,-r*.93],[r*.864,-r*.923],[.042,-.061]],col,glaze,19);
          disc(x,y-.841*r,z,r*.849,.037,creme,lamp,16)
       }
       for(let x of [-1.733,0,1.733])rail(x,0,.073,4.381);
       disc(0,H-.106,0,.21,.144,wall,bronze,18);
       if(['hood','spiral','discs','bloom','lotus','porcelain','copper','fans'].includes(crown)){
          const flare=crown==='hood'||crown==='copper';
          frustum(0,0,.49,.53,2.476,2.801,flare?0x6b3930:tone,flare?bronze:glaze);
          disc(0,2.471,0,.489,.024,0xffe2a3,lamp,32);
          lip(0,2.454,0,.426,.07,brass,bronze);
          if(flare)for(let k=-3;k<=3;k++){
             const l=sqrt(.42*.42-(k*.11)**2);
             slab(k*.11,2.453,0,.019,.029,l*2,oak,bronze)
          }
       }
       if(crown==='hood'||crown==='copper'){
          const ironwork=crown==='hood';
          frustum(0,0,.506,.506,3.248,H-.021,ironwork?iron:rust,bronze);
          frustum(0,0,1.039,.507,2.622,3.259,ironwork?rust:teak,ironwork?redware:bronze);
          frustum(0,0,1.039,1.039,2.556,2.624,gilt,bronze);
          lip(0,2.558,0,.916,.118,creme,lamp);
          for(let k=0;k<16;k++){
             const a=TAU*k/16;
             bar([.513*sin(a),3.249,.513*cos(a)],[1.046*sin(a),2.616,1.046*cos(a)],.015,brass)
          }
          if(!ironwork)for(let s of sides)shade(1.733*s,.073,2.991,.369,ochre);
       }else if(crown==='spiral'||crown==='wheel'||crown==='crescent'){
          if(crown==='spiral'){
             const pt=(t,k)=>[(.62+t*.999)*cos(t*13),2.591+t*.836+k,(.62+t*.999)*sin(t*13)];
             for(let i=0;i<112;i++){
                const t=i/112,u=t+1/112;
                face(pt(t,0),pt(u,0),pt(u,.198),pt(t,.198),sky,glaze);
                face(pt(t,.011),pt(u,.011),pt(u,.037),pt(t,.037),chalk,lamp);
                if(i%18===0){const [x,y,z]=pt(t,.162);hang(x,z,y)}
             }
          }else for(let j=0;j<3;j++){
             const r=.631+.363*j,h=2.627+.224*j,x=crown==='crescent'?.279*j:0;
             frustum(x,0,r+.063,r,h,h+.132,j%2?brass:tone,bronze);
             lip(x,h-.008,0,r-.012,.076,milk,lamp);
             for(let k=0;k<3;k++)hang(x+r*cos(k*TAU/3),r*sin(k*TAU/3),h+.081)
          }
       }else if(crown==='bloom'||crown==='fan'||crown==='lotus'||crown==='leaf'){
          const leaves=crown==='leaf',fanned=crown==='fan',count=fanned?11:leaves?7:12;
          for(let j=0;j<count;j++){
             const a=fanned?.067+PI*j/(count-1):TAU*j/count,r=(leaves||fanned?1.518:1.124)+.25*(j%2);
             const A=(t,k)=>{
                const w=.377*k*(.126+.875*sin(PI*t)),l=.495+r*t;
                return [l*sin(a)+w*cos(a),2.647+.612*t*t+.201*sin(t*PI)+w*w*.62,l*cos(a)-w*sin(a)]
             };
             for(let k of sides)for(let i=0;i<8;i++)face(A(i/8,0),A((i+1)/8,0),A((i+1)/8,k),A(i/8,k),
                  j%2?crown==='lotus'?0x75a690:milk:tone,leaves?linen:glaze);
             line([A(.02,0),A(.47,0),A(1,0)],.013,brass,bronze,5,9);
             const [x,y,z]=A(.898,0);hang(x,z,y)
          }
          frustum(0,0,.571,.513,2.565,2.907,lightAsh,walnut,.074)
       }else if(crown==='ladder'||crown==='bamboo'||crown==='studio'){
          const darkroom=crown==='studio';
          for(let j of [-1,1]){
             beam(.914*j,0,.108,3.482,.182,3.193,darkroom?ink:oak);
             for(let s of sides)hang(.914*j,1.38*s,3.267);
          }
          for(let i=-6;i<=6;i++){
             const z=.248*i;
             if(crown==='bamboo')bar([-2.295,3.117,z],[2.295,3.117,z],.041,lightAsh,walnut,8);
             else beam(0,z,4.592,.094,.094,3.075,darkroom?dark:teak)
          }
          for(let s of sides)if(darkroom){
             const x=s*1.521;
             beam(x,0,.911,1.886,.151,2.936,dark,bronze);
             beam(x,0,.86,1.809,.044,2.848,milk,lamp);
             for(let z of [-.47,.47])hang(x,z,3.011)
          }else for(let k of [-1,1])shade(1.616*s,.986*k,2.945+.117*k,crown==='bamboo'?.276:.346,k===s?tone:milk)
       }else if(crown==='wave'){
          for(let j=-4;j<=4;j++){
             const A=(x,k)=>[x,3.031+.259*sin(.927*x+.65*j)+k,.386*j];
             for(let i=0;i<18;i++){
                const u=-2.424+i*.269,v=u+.269;
                face(A(u,0),A(v,0),A(v,.347),A(u,.347),j%2?tone:sky,linen);
                if(j%2)face(A(u,-.031),A(v,-.031),A(v,0),A(u,0),milk,lamp)
             }
             for(let x of sides){const [u,y,z]=A(x*1.73,.294);hang(u,z,y)}
          }
       }else{
          const festoon=crown==='candles'||crown==='port',grouped=crown==='fans';
          for(let j=0;j<10;j++){
             const a=TAU*j/10,x=2.012*sin(a),z=1.235*cos(a),Y=2.96+.278*sin(a*3+.6);
             if(festoon)shade(x,z,Y+.087,.197+.104*(j%2),j%2?tone:milk);
             else{
                const r=.398+.058*(j%3),h=Y+.096;
                hang(x,z,h+.102);
                frustum(x,z,r,r*.286,h,h+.14,j%2?tone:milk,glaze);
                disc(x,h,z,r,.025,j%2?milk:tone,grouped?linen:glaze);
                lip(x,h-.014,z,r*.744,r*.058,creme,lamp)
             }
          }
          frustum(0,0,.584,.642,2.561,3.017,crown==='porcelain'?blue:tone,glaze)
       }
    }
    function doorway(){
       // Same jambs, open centre and lit sign datum as lampBay.
       const frame=wing==='repair'||wing==='beacon'||wing==='pierce'?bronze:walnut;
       for(const k of sides){
          const x=2.749*k;
          band(x,0,0,.2,.34,3.336,wall,frame);
          slab(x,1.671,.172,.032,2.818,.014,gilt,bronze);
          band(x,0,0,.208,.357,.237,tone,stone);
          for(let i=0;i<3;i++)tick(x,.223+i*.046,0,.209,.357,brass)
       }
       band(0,3.16,0,5.704,.354,.353,wall,frame);
       tick(0,3.177,.174,5.612,.019,creme,lamp);
       tick(0,3.527,0,5.734,.372,brass);
       // No transom hangs below the original clear height.
       for(let k of sides)for(let j=0;j<5;j++){
          const x=k*(1.109+j*.316);
          if(wing==='rill'||wing==='books'||wing==='shoji')slab(x,3.351,.182,.021,.288,.006,gilt,bronze);
          else disk(x,3.344,.178,.082-.011*j,.012,j%2?gilt:tone,glaze,12)
       }
    }
    function counter(){
       // No cord, display mount, pin or workpiece projects into an approach.
       // Preserve the harbour pot and the tea seats in their surveyed places.
       const traditional=desk==='original';
       const flat=(x,y,w,d,h,r,C,M=stone)=>round(q,...p(x,y,0),w,d,h,r,C,M,4);
       const mat=desk==='trestle'||desk==='crates'||desk==='library'?walnut:stone;
       const top=desk==='bridge'?wall:desk==='trough'?sky:mat===walnut?teak:milk;
       const planks=(y,x,w)=>{for(let j=-4;j<=4;j++)slab(x,y,j*.129,w,.044,.113,teak)};
       if(!traditional){
          if(desk==='hearth'||desk==='censer'||desk==='bridge'){
             flat(0,0,4.047,1.266,.111,.191,oak);
             const fire=desk==='hearth',cen=desk==='censer';
             if(fire||cen){
                for(let i=-1;i<=1;i++){
                   const x=i*1.201;
                   for(let k of sides)band(x+k*.488,.11,0,.175,1.086,.242,tone,redware);
                   arch(x,.352,-.546,.401,.174,1.092,tone,redware,15,true);
                   if(fire){
                     slab(x,.243,.012,.797,.246,.068,ink,bronze);
                     tick(x,.119,.28,.786,.468,0xc77e4a,lamp);
                     for(let j=-2;j<=2;j++)bar([x+.115*j,.187,.161],[x+.115*j,.187,.411],.061,0x75432e,walnut)
                   }else for(let j=-2;j<=2;j++)slab(x+.137*j,.426,.442,.074,.607,.076,gilt,bronze)
                }
             }else{
                for(let k of sides)for(let j=0;j<3;j++){
                   bar([k*1.938,.107,j*.413-.413],[k*.947,.852,j*.413-.413],.072,gilt,bronze,9);
                   bar([k*.947,.852,j*.413-.413],[0,.155,j*.413-.413],.061,wall,bronze,9)
                }
                slab(0,.819,0,3.946,.183,1.311,dark)
             }
          }else if(desk==='trestle'||desk==='crates'||desk==='drawers'||desk==='library'){
             const work=desk==='trestle'||desk==='crates';
             for(let k of sides)for(let u of sides)bar([k*1.743,.024,u*.541],[k*(work?1.429:1.743),.89,u*.541],.064,oak,walnut,9);
             planks(.154,0,3.64);
             if(work){
                slab(0,.795,0,3.787,.129,1.241,oak);
                for(let k of sides)for(let side of sides){
                   const x=1.414*k;
                   if(desk==='crates'){
                      for(let j=0;j<3;j++)slab(x,.233+j*.192,.415*side,.847,.148,.042,wood);
                      for(let j of sides)slab(x+j*.415,.467,0,.053,.609,.896,teak)
                   }else bar([1.54*k,.187,.546*side],[.051,.788,.546*side],.034,wood,walnut)
                }
                if(desk==='crates')for(let j=-1;j<=1;j++)vase(j*.536,.176,0,2,.349,ochre,16)
             }else{
                band(0,.179,0,3.388,1.051,.682,wall,walnut);
                for(let i=-3;i<=3;i++)for(let j=0;j<3;j++){
                   const x=i*.466,y=.281+.218*j;
                   if(desk==='library'&&i%2){
                      slab(x,y,.553,.439,.189,.071,[teak,milk,rust][j],linen);
                      slab(x,y,.591,.175,.066,.023,brass,bronze)
                   }else{
                      slab(x,y,.553,.447,.201,.072,i%2?teak:wood);
                      disk(x,y,.62,.029,.09,brass,bronze,9)
                   }
                }
             }
          }else if(desk==='light'||desk==='blue'||desk==='fan'){
             flat(0,0,3.839,1.24,.108,.446,wall);
             for(let j=-7;j<=7;j++){
                const x=.222*j,z=.537+.052*cos(j*1.084),h=.734;
                band(x,.107,0,.214,1.003,h,wall);
                if(desk==='light'){
                   lathe(x,.106,z,[[.092,0],[.079,.149],[.095,.37],[.071,.567],[.104,.742]],j%3?milk:tone,j%3?lamp:glaze,11);
                }else{
                   const A=(u,b)=>[x+u*.107,.107+h*b,z-.086*abs(u)];
                   for(let k of sides)face(A(0,0),A(0,1),A(k,1),A(k,0),desk==='blue'?(j%2?milk:blue):k>0?milk:tone,glaze)
                }
             }
             if(desk==='fan'){
                for(let j=-7;j<=7;j++)bar([j*.029,.092,.647],[j*.199,.694,.67],.017,brass)
             }
          }else if(desk==='boat'||desk==='trough'){
             flat(0,0,3.27,.943,.124,.401,oak,walnut);
             for(let k of sides){
                const P=(u,t)=>[u*(1.522+.542*t),.115+.671*t+.113*u*u*t,.44*k*(.85+.362*t-.312*u*u)];
                for(let j=0;j<32;j++){
                   const l=j/16-1,r=l+.0625;
                   for(let b=0;b<3;b++)face(P(l,b/3),P(r,b/3),P(r,(b+1)/3),P(l,(b+1)/3),b===1?tone:wall,glaze);
                   face(P(l,.316),P(r,.316),P(r,.349),P(l,.349),gilt,bronze)
                }
                bar([k*1.533,.116,0],[k*1.918,.851,0],.11,oak,walnut)
             }
             slab(0,.811,0,3.534,.101,1.061,wood)
          }else{
             flat(0,0,3.97,1.233,.117,.554,oak,walnut);
             for(let i=-1;i<=1;i++){
                const x=i*1.295;
                lathe(x,.116,0,[[.536,0],[.573,.061],[.449,.137],[.393,.309],[.485,.606],[.572,.679],[.573,.752],[0,.752]],i?tone:wall,glaze,32);
                if(desk==='coil'){
                   const pt=t=>[x+(.41+.092*t)*cos(t*TAU*3.25),.31+.438*t,(.41+.092*t)*sin(t*TAU*3.25)];
                   line(Array.from({length:51},(_,j)=>pt(j/50)),.017,milk,glaze,5,54)
                }else for(let j=0;j<4;j++)disc(x,.212+.151*j,0,j===1?.424:.488,.025,gilt,bronze,23)
             }
          }
          flat(0,.837,4.064,1.32,.051,.269,brass,bronze);
          if(['wheel','coil','tea','censer'].includes(desk)){
             // Three pads mounted on a common rail, leaving visible
             // scallops under the trays rather than a rectangular apron.
             for(let i=-1;i<=1;i++)disc(i*1.327,.935,0,i?.749:.739,.094,i?top:tone,mat,32)
          }else if(desk==='boat'||desk==='trough'){
             flat(0,.888,4.328,1.401,.062,.577,tone,glaze);
             flat(0,.95,4.386,1.496,.032,.637,top,glaze)
          }else if(desk==='trestle'||desk==='library'||desk==='crates'||desk==='drawers'){
             for(let j=-3;j<=3;j++)slab(0,.935,j*.211,4.299,.094,.209,j%2?wood:teak);
             for(let k of sides){
                slab(k*2.158,.935,0,.048,.094,1.478,oak);
                for(let u of sides)disk(k*1.838+u*.117,.932,.739,.014,.012,gilt,bronze,9)
             }
          }else{
             flat(0,.888,4.362,1.495,.094,.174,top,mat);
             if(desk==='blue'||desk==='fan'){
                for(let k of sides)for(let j=0;j<11;j++){
                   const x=k*(.778+j*.125);
                   slab(x,.933,.75,.114,.074,.013,j%2?wall:tone,glaze)
                }
             }
          }
          // A wheel stone, a recessed tea board, or a faceted inspection slab.
          if(desk==='wheel'||desk==='coil'||desk==='censer'){
             lathe(0,.982,0,[[.631,0],[.652,.044],[.431,.09],[.431,.151],[.618,.167],[.647,.217],[.636,.232],[0,.232]],wall,glaze,36);
             for(let j=0;j<4;j++)lip(0,1.215,0,.493+.041*j,.006,gilt,bronze)
          }else if(desk==='bridge'||desk==='library'||desk==='tea'||desk==='light'||desk==='mould'){
             flat(0,.982,1.336,1.193,.203,.116,wall,desk==='light'?lamp:walnut);
             flat(0,1.185,1.351,1.205,.029,.11,desk==='tea'?oak:milk,desk==='tea'?walnut:stone)
          }else{
             disc(0,1.047,0,.574,.13,wall,stone,32);
             disc(0,1.134,0,.646,.044,tone,glaze,36);
             disc(0,1.185,0,.661,.058,top,mat,36)
          }
          for(let k of sides){
             const x=1.25*k,h=clayCorner45Datum(F,k)-.982;
             if(k===1&&desk!=='boat')flat(x,.982,.979,.943,h,.154,wall,stone);
             else disc(x,.982+h*.5,.022,.468,h,k>0?wall:oak,walnut,30);
             lip(x,.983+h,.022,.414,.009,gilt)
          }
       }
       // Thin coasters bridge the actual set-back feet in ceramics[].
       const k=clayShape(n),drop=ceramics[k][0][1];
       if(drop>0&&n!==9&&n!==24){
          const size=n===6||n===28?.398:n===10||n===29?.314:n===23?.534:.478;
          disc(0,1.214+.5*size*drop,0,.357*size,size*drop,gilt,bronze,22)
       }
       // The rug and its inserted border never project above the slab edge.
       const A=shape(0,0,5.763,4.347,desk==='boat'||desk==='light'?1.842:.626,8);
       const B=shape(0,0,5.58,4.166,desk==='boat'||desk==='light'?1.751:.535,8);
       for(let i=0;i<A.length;i++){
          const k=(i+1)%A.length,P=(e,j,Y)=>[e[j][0],Y,e[j][1]];
          face(P(A,i,.004),P(A,k,.004),P(B,k,.004),P(B,i,.004),tone,linen);
          face(P(B,i,.004),P(B,k,.004),[.001,.004,0],[0,.004,0],color(wall,1.116),linen)
       }
    }
    function chimes(width,h,stepped=false){
       // Hanging porcelain bells with open returns. The attachment points
       // are underneath the existing gate beam, away from its fascia.
       for(let i=-6;i<=6;i++){
          const x=i*width/12,H=h-.421-.166*cos(i*.89)+.039*abs(i);
          const r=.079+.011*(i%2),z=-.041;
          bar([x,h,z],[x,H,z],.009,gilt);
          lathe(x,H,z,[[.025,0],[r,-.066],[r*1.264,-.136],[r,-.149],[r*.892,-.088],[.018,-.033]],i%2?tone:milk,glaze,16);
          bar([x,H-.038,z],[x,H-.194,z],.006,oak);
          disk(x,H-.206,z,.021,.027,gilt,bronze,10);
          if(stepped)slab(x,H-.279,z,.055,.124,.009,i%2?wall:milk,linen)
       }
    }
    function publicRooms(){
       if(v.top){
          // Above the two leeward screens: open racks face the drying
          // court. Follow both bows, not an imaginary straight wall.
          for(let k of sides){
             const dz=(k>0?3.724:3.168)+1.313;
             const lineAt=(u,b)=>[k*(3.076+.069*u-2.332*u*(1-u)),b,-1.313+u*dz+.009*4*u*(1-u)];
             for(let j=0;j<8;j++){
                const t=.146+.104*j;
                const [x,y,z]=lineAt(t,0);
                at(x,z,k<0?PI/2:-PI/2);
                bar([0,3.376,0],[0,2.468,.068],.013,oak,walnut);
                // Hanging unfired biscuit medallions, pinned above the
                // eye-line, with rims from the original ceramic library.
                for(let i=0;i<2;i++){
                   const h=2.568+i*.417+.057*sin(j*.979);
                   disk(0,h,.089,.18,.066,j%2?ochre:0xd9ba94,redware,18);
                   lip(0,h,.124,.117,.018,wall,redware,true,18);
                   disk(0,h,.124,.032,.023,teak,walnut,10)
                }
             }
          }
          // Air-drying shelves. Actual unglazed three-dimensional blanks
          // have matching circular feet and stand on the bent rail centres.
          at(0,0);
          for(let k of sides){
             const dz=(k>0?3.724:3.168)+1.313;
             for(let j=0;j<4;j++)for(let i=0;i<8;i++){
                // Stagger empty places so that there are sight gaps across
                // the court. Uprights fall between successive centres.
                if((i+j+(k>0?1:0))%2===0)continue;
                const t=(i+.5)/8;
                const x=k*(3.076+.069*t-2.332*t*(1-t)),z=-1.313+t*dz+.009*4*t*(1-t);
                const y=.534+j*.501;
                const form=(i+j)%3===0?0:j%2?2:1;
                vase(x,y,z,form,form===0?.084:.118,i%3?0xbc7956:0xdca483,12)
             }
          }
          // A drying rack fixed over the existing sheltered west cabinet.
          at(-6.657,4.647);
          for(let s of sides)band(1.211*s,2.902,0,.062,.436,.624,wood,walnut);
          for(let j=0;j<2;j++){
             const h=2.966+.367*j;
             for(let k=-2;k<=2;k++)slab(0,h-.024,k*.087,2.487,.046,.067,teak);
             for(let k=-3;k<=3;k++)vase(k*.321,h,0,j?0:2,.161,j?lightAsh:ochre)
          }
          return
       }
       if(F===1){
          at(0,10.179);chimes(3.098,4.129,true);
          // A sequence of thrown test plates frames the view of the lift.
          for(let k of sides)for(let j=0;j<6;j++){
             const x=k*(1.376+j*.113),y=2.943+.169*j,z=10.008-j*.646;
             bar([x,H+.003,z],[x,y,z],.009,gilt);
             at(x,z,k*.317);charger(0,y-.143,0,.151,j%2?tone:milk,j===2?7:0)
          }
       }else{
          // A rake of hanging oxide samples traces the colour-mixing booth.
          // The pigment wheel is fitted to the inboard face of the
          // curved mixing screen, using the exact same 421 mm sagitta.
          const C=(t,r)=>{
             const u=.503+.386*r*cos(t);
             return [3.409-.03*u-.421*4*u*(1-u)-.056,1.994+1.112*r*sin(t),1.542+2.891*u-.018*u*(1-u)]
          };
          for(let i=0;i<30;i++){
             const a=TAU*i/30,b=TAU*(i+.956)/30;
             for(let j=0;j<3;j++){
                const col=new T.Color([0x914835,0xbd8a42,0x659582,0x275d82,0x524769][Math.floor(i/6)]);
                col.lerp(new T.Color(milk),.488-.201*j);
                const r=.197+.257*j;
                face(C(a,r),C(b,r),C(b,r+.243),C(a,r+.243),col,glaze)
             }
          }
          at(6.27,3.08);
          for(let j=-5;j<=5;j++){
             const x=.321*j,h=2.837+.124*cos(.84*j);
             bar([x,H+.003,-1.058],[x,h,-1.058],.009,gilt);
             for(let i=0;i<3;i++){
                const col=new T.Color([0xe3c593,0x8faa97,0x567a7c][i]).lerp(new T.Color(rust),.41*(j*.1+.51));
                disk(x,h+.28*i,-1.058,.118,.041,col,glaze,18)
             }
          }
       }
    }
    // Relief follows the exact outer wall of the existing wheel-thrown
    // sample. The apprentice can inspect it from above and from either side.
    function surface(){
       if(![3,4,5,7,9,16,19,20,22,24].includes(F))return;
       const shape=clayShape(n),profile=ceramics[shape],size=F===7?.398:F===24?.534:.478;
       function point(angle,h,raise=.0016){
          let i=1;
          while(i<profile.length-1&&profile[i][1]<h)i++;
          const [r0,h0]=profile[i-1],[r1,h1]=profile[i];
          const r=L(r0,r1,clamp((h-h0)/(h1-h0),0,1))*size+raise;
          return [r*sin(angle),1.214+h*size,r*cos(angle)]
       }
       function trace(path,width,c,mat=glaze){
          for(let i=1;i<path.length;i++){
             const [x,h]=path[i-1],[u,v]=path[i];
             const count=max(1,Math.ceil(max(abs(h-v)*32,abs(u-x)*11)));
             const A=(j,k)=>{
                const f=j/count;
                return point(L(x,u,f)+k*width,L(h,v,f))
             };
             for(let j=0;j<count;j++)face(A(j,-1),A(j,1),A(j+1,1),A(j+1,-1),c,mat)
          }
       }
       if(F===9){
          for(const [k,path] of [
            [[.127,.597],[.058,.519],[.115,.453],[-.183,.371],[-.077,.293],[-.323,.159]],
            [[.115,.453],[.328,.439],[.431,.341],[.664,.284],[.72,.27]],
            [[-.183,.371],[-.403,.36],[-.546,.388],[-.814,.516],[-.98,.6]],
            [[-2.11,.592],[-2.31,.487],[-2.42,.446],[-2.216,.353],[-2.562,.23]]
          ].entries())trace(path,k?.007:.012,gilt,bronze)
       }else if(F===4||F===19){
          for(let j=0;j<29;j++){
             const a=TAU*j/29,l=.094+.147*hash(45,j),w=.038+.063*hash(89,j);
             const A=(t,k)=>point(a+.061*sin(2.98*t+j)+k*w*(.103+.897*t),.531-l*(1-t));
             for(let i=0;i<7;i++)face(A(i/7,-1),A(i/7,1),A((i+1)/7,1),A((i+1)/7,-1),
                 F===4?(j%2?0xca7441:0x73342a):(j%2?pine:0x9eb984),glaze)
          }
       }else if(F===20){
          for(let j=0;j<4;j++){
             const ang=j*PI/2+.011;
             for(let k of sides){
                const B=(t,h)=>point(ang+t-.551,.417+.026*sin(t*5)+.101*h*pow(sin(t*PI),.71));
                for(let i=0;i<19;i++)face(B(i/19,0),B(i/19,k),B((i+1)/19,k),B((i+1)/19,0),k<0?0x87bab8:milk);
                face(B(.061,0),point(ang-.733,.411+k*.088),point(ang-.693,.424),B(.126,k),milk,glaze)
             }
             const pt=point(ang+.193,.445,.0045);
             q.bulb(...p(...pt),.009,.009,.009,ink,glaze)
          }
       }else if(F===22){
          disc(0,1.425,0,.294,.007,sky,glaze,36);
          for(let k=0;k<2;k++){
             const r=k?.054:.078,x=k?-.157:.137,z=k?.082:.127,y=1.544+k*.093;
             bar([0,1.431,.051],[x,y,z],.005,pine,walnut);
             for(let j=0;j<9;j++){
                const angle=j*TAU/9;
                const A=(t,h)=>{
                   const a=angle+h*.316*sin(t*PI);
                   return [x+r*t*cos(a),y+r*(.87*t*t+.066*abs(h)),z+r*t*sin(a)]
                };
                for(let i=0;i<5;i++)for(let s of sides)face(A(i/5,0),A((i+1)/5,0),A((i+1)/5,s),A(i/5,s),j%2?milk:0xe8a191,glaze)
             }
             disc(x,y+.018,z,.016,.021,gilt,glaze,12)
          }
       }else{
          const bands=F===5?[.139,.158,.179]:F===7?[.144,.525,.561]:F===24?[.163,.751,.799]:[.164,.217,.498,.526];
          for(const [i,h] of bands.entries()){
             const top=F===5?.009:.012;
             for(let j=0;j<48;j++){
                const P=(j,t)=>point(j*TAU/48,h+top*t);
                face(P(j,0),P(j+1,0),P(j+1,1),P(j,1),F===16?blue:F===7?0x7a3d29:i%2?gilt:milk,F===7?redware:glaze)
             }
          }
       }
    }
    if(F<3||v.top)publicRooms();
    else{
       const set=plan(0,n),L=set.left-lots[0].x,R=set.right-lots[0].x,V=set.view-lots[0].z;
       const z=set.z1-lots[0].z;
       at(L,-4.237);alcove();
       at(L-3.224,set.type===0?4.884:-.944,PI/2);westWall();
       at(L,2.427);doorway();
       at(L,z);counter();canopy();surface();
       // The original walk-through also looks back from the quiet gallery.
       // Continue each craft on the relevant return, not just at the plinth.
       if(F===3||F===30){
          at(0,F===3?.281:V+2.547);
          if(F===30){
             // Six bent ribs spring from the inner faces of the existing
             // gate. Keep the centre open above the low window banquette.
             for(let k of sides){
                for(let j=0;j<4;j++){
                   const u=j*.147;
                   line([[k*1.938,2.462,.073],[k*1.467,2.474+u,.062],[k*.713,2.792+u*.421,0],[0,3.067,0]],.031,j%2?brass:teak,j%2?bronze:walnut,7,13)
                }
             }
             for(let j=-1;j<=1;j++){
                const x=j*.731,y=2.399+.209*abs(j);
                bar([x,3.066,0],[x,y+.246,0],.012,gilt);
                lathe(x,y,0,[[.165,0],[.239,.067],[.246,.132],[.219,.267],[.128,.341],[0,.341]],0xffe4af,lamp);
                for(let h of [.057,.128,.205,.273])disc(x,y+h,0,h<.23?.248:.213,.018,teak,walnut,19)
             }
          }
          else{
             for(let i=-2;i<=2;i++){
                const x=i*.458;
                bar([x,3.037,0],[x,2.695+.061*abs(i),0],.011,brass);
                disk(x,2.57+.061*abs(i),0,.19,.066,i%2?ochre:milk,glaze,21);
                for(const side of sides){
                   lip(x,2.57+.061*abs(i),.035*side,.144,.014,gilt,bronze,true,20);
                   disk(x,2.57+.061*abs(i),.033*side,.088,.014,i%2?milk:tone,glaze,14)
                }
             }
          }
       }
       if(F===3){
          // A strip of sectional gauges shows the material rising from
          // the wheel, at eye level along the first promenade.
          at(0,0);
          const len=V+1.563-4.082;
          const A=(u,h)=>[1.922+.072*u-.422*4*u*(1-u)-.061,h,4.082+len*u+.026*u*(1-u)];
          for(let j=0;j<4;j++){
             const u=.19+j*.201;
             const edge=[[[.246,0],[.264,.079],[.219,.216],[.091,.271]],[[.221,0],[.347,.186],[.321,.348],[.26,.417]],
                         [[.183,0],[.211,.335],[.369,.622],[.311,.713]],[[.144,0],[.337,.242],[.316,.472],[.178,.695],[.124,.757],[.177,.914]]][j];
             for(let i=0;i<edge.length-1;i++){
                const R=(i,k)=>A(u+k*edge[i][0]/len,1.034+edge[i][1]);
                face(R(i,1),R(i,-1),R(i+1,-1),R(i+1,1),j%2?rust:ochre,redware)
             }
             bar(A(u-.073,1.011),A(u+.073,1.011),.015,gilt)
          }
       }
       if(F===10){
          // A pair of woven tea blinds. Their lower stitches follow the
          // real gate curvature rather than a rectangular overlay.
          at(0,0);
          for(let k of sides){
             const A=(t,y)=>{
                const u=k*(2.484-1.209*t),dz=.132,w=.279*4*t*(1-t);
                return [L+u-k*dz*w/1.216,y,2.467+t*dz-1.209*w/1.216+.049]
             };
             for(let j=0;j<10;j++){
                const t=.056+j*.098;
                bar(A(t,.241),A(t,2.803),.012,lightAsh,walnut)
             }
             for(let h of [.394,.453,2.673])line(Array.from({length:11},(_,i)=>A(.032+i*.094,h)),.016,brass,bronze,5,14)
          }
       }
       if(F===6||F===10){
          // Tracery follows the actual bowed screen and stays on its skin.
          at(0,0);
          const x0=L-2.674,z0=3.119,dx=.266,dz=V+.754-z0,len=hypot(dx,dz);
          const pt=(t,y)=>{
             const w=.417*4*t*(1-t)-.072;
             return [x0+t*dx-dz*w/len,y,z0+t*dz+dx*w/len]
          };
          for(let j=0;j<9;j++){
             const u=.089+j*.1;
             const P=(i,r)=>pt(u+r*.043*sin(PI*i)+i*.06*cos(j*2.683),.515+i*(1.377+.355*cos(j*1.516)));
             if(F===6)line([P(.005,0),P(.4,0),P(1,0)],.009,gilt,bronze,4,7);
             if(F===6)for(let b=0;b<9;b++)for(let k of sides)
                face(P(b/9,0),P(b/9,k),P((b+1)/9,k),P((b+1)/9,0),k===1?olive:pine,glaze);
             else bar(pt(u,.261),pt(u,2.606),.022,lightAsh,walnut)
          }
          at(L,V);
          if(F===6){
             slab(0,H-.058,.091,3.554,.116,.159,teak);
             tick(0,H-.121,.091,3.358,.052,creme,lamp);
             disc(0,2.739,.074,.367,.306,0xc9b28d,linen,27);
             disc(0,2.591,.074,.329,.027,creme,lamp);
             bar([0,2.884,.074],[0,H-.054,.074],.023,brass)
          }
          if(F===6)for(let j=0;j<3;j++){
             const x=.876*(j-1);
             bar([x,H-.056,.091],[x,2.464+.098*j,.091],.011,brass);
             leaf(x,2.464+.098*j,.091,2.893+.167*j,.547,olive)
          }
       }
       if(F===12){
          at(R,set.z2-lots[0].z);
          const u=-.278,d=.233;
          vase(u,.486,d,0,.137,0x507862,22);
          for(let i=-3;i<=3;i++)bar([u,.527,d],[u+.015*i,.723,d+.013*cos(i)],.005,lightAsh,walnut,5);
          at(R,-4.237);
          for(let k of sides){
             const x=k*2.453;
             for(let j=0;j<5;j++)disk(x,.688+.472*j,.212,.157,.104,j%2?tone:milk,glaze,20);
             at(R,set.z2-lots[0].z);
             disc(1.511*k,2.853,0,.361,.295,0xe8d4b2,linen,32);
             disc(1.511*k,2.702,0,.323,.012,creme,lamp);
             bar([1.511*k,3.003,0],[1.511*k,3.613,0],.017,brass);
             at(R,-4.237)
          }
       }
       if(F===21||F===29){
          at(R,V);
          // The stock desk, price shelf and supply island remain clear.
          // A sampling cowl grows over the desk; the archive is an open
          // folio whose leaves are folded into the binding at the spine.
          if(F===29){
             // Two cantilevered tiers of books and porcelain on the bowed
             // wall across the counter. The wall core and walk stay intact.
             const z0=2.117,w=V+.631-z0,dx=-.15,len=hypot(dx,w);
             const P=(t,h,d=.069)=>{
                const bias=.418*4*t*(1-t)+d;
                return [2.712+t*dx-w/len*bias,h,z0+t*w+dx/len*bias-V]
             };
             for(let j=0;j<3;j++){
                const y=.922+j*.531;
                for(let i=0;i<22;i++){
                   const t=.166+i*.03,b=t+.029,h=.21+.161*hash(i,j+32);
                   const c=[teak,wall,tone,0x23636a,0xb58052,milk][(i*5+j)%6];
                   face(P(t,y),P(b,y),P(b,y+h),P(t,y+h),c,linen);
                   face(P(t,y+.053,.072),P(b,y+.053,.072),P(b,y+.074,.072),P(t,y+.074,.072),gilt,bronze);
                   face(P(t,y-.045,.083),P(b,y-.045,.083),P(b,y,.083),P(t,y,.083),wood,walnut)
                }
             }
             slab(0,H-.061,0,3.593,.122,1.439,oak);
             tick(0,H-.123,.531,3.369,.057,creme,lamp);
             for(let j=0;j<4;j++)for(let side of sides){
                const f=(t,b)=>[side*1.442*t,2.204+.061*j+.348*t+.126*sin(PI*t),.378-b*.967];
                for(let i=0;i<11;i++){
                   const a=i/11,b=(i+1)/11;
                   face(f(a,0),f(a,1),f(b,1),f(b,0),j?milk:wall,j?linen:walnut);
                   bar(f(a,0),f(b,0),.018,j===0?brass:lightAsh)
                }
                if(j===3)for(let k of [0,1]){
                   const [x,h,z]=f(.916,k);
                   bar([x,h,z],[x,3.704,z],.017,brass)
                }
             }
             bar([0,2.229,-.652],[0,2.229,.399],.057,gilt);
          }else{
             slab(0,H-.061,.039,4.305,.122,.163,wall);
             for(let i=-3;i<=3;i++){
                const x=i*.471,y=2.303+.233*abs(sin(1.026*i));
                bar([x,3.728,.039],[x,y,.039],.008,brass);
                const r=.181+.037*cos(i*2.48);
                lathe(x,y,.039,[[.059,.026],[r,.116],[r*.917,.24],[.026,.287],[0,.291]],i%2?milk:0xffe1bc,i%2?glaze:lamp);
                disc(x,y+.119,.039,r,.021,gilt,bronze,18)
             }
          }
          for(let k of sides)for(let i=0;i<4;i++){
             const x=k*(1.27+.192*i),H=2.864+.137*i;
             bar([x,3.822,-.918],[x,H,-.918],.012,brass);
             if(F===21){
                lathe(x,H,-.918,[[.047,.0],[.154,-.117],[.193,-.315],[.131,-.53],[.058,-.618]],i%2?milk:tone,i%2?lamp:glaze,20);
                disc(x,H-.607,-.918,.077,.033,gilt,bronze,16)
             }else{
                const A=(t,h)=>[x+.156*sin(t*PI),H+h,-.918+.234*(t-.5)];
                for(let j=0;j<8;j++)face(A(j/8,0),A(j/8,.466),A((j+1)/8,.466),A((j+1)/8,0),i%2?ochre:milk,linen);
                bar(A(0,-.007),A(0,.477),.016,teak,walnut)
             }
          }
       }
    }
    q.end();return g
 }
 function clayCorner45Datum(F,k){
    const plan=clayCorner45Book[F];
    if(plan[5]==='original')return 1.077;
    const key=plan[k<0?7:8];
    return ['flowers','shell','lamp','postcard'].includes(key)?1.034:k<0?1.116:1.193
 }
 // In addition to the original, close ceramic study, walk the viewer
 // through the actual workshop, the sample return and the overhead joinery.
 function clayCorner45Tour(v){
    const {left,z1,type}=plan(0,v.n),z=lots[0].z,y=v.y;
    const F=v.n+1,recipe=clayCorner45Book[F],title=note[0][v.n];
    const hints=[
      '从左向右，泥团在轮心站稳，开孔，拉高，再收出口沿。','顺着炉口往里看。三块窑板两边各有一对支柱，下面留给热气通过。',
      '同一只盘先浸白釉，再把外圈浸入青釉。','三块陶板留下了不同叶形。沿着主脉，找一找分出来的侧枝。',
      '左右两辆晾坯车留出的层高不同，矮罐和高罐要分开摆。','白瓷把花枝托起来，后面那轮暖白色圆盘留出枝梢的轮廓。',
      '乌金盘的金线穿过盘心。看看哪两块碎片在盘沿重新合拢。','提梁壶旁留出分茶的茶盏，竹格让光透进茶室。',
      '水从高处的小钵，经三根导管落入最下面的接水钵。','两道拱下晾着竹茶筅，碗口的宽度给细竹丝留了回旋的地方。',
      '沿着浅色泥条慢慢向上看，过了瓶肩，每一圈都在收窄。','对照两块模的花口，四个角上的定位点一一相合。',
      '烛台高低错落，朝前伸的托盘接住蜡滴。','从深色花心顺着笔锋往外看，花瓣之间留着一线白。',
      '比一比三个台座与背后圆形衬景的高度，看看哪只瓶子的肩线最清楚。','正中的透孔围着莲花排开，旁边是两组试香的小炉。',
      '同一枝叶旁的釉片从灰绿转成了琥珀色。','两尾鱼逆着水纹游来。找到鱼鳃，再看水纹从哪里转弯。',
      '对着灯箱看七片薄胎，比较哪一片透出的暖光最柔和。','顺着水线看，能看到茎与浅色根须伸到水面下。',
      '先对准大盘的花心，再数一数口沿的八个起伏。','两边的弯耳夹在定位柱之间。把它们与双耳尊的两肩对照。',
      '上排是吊罩，下排是座灯。看看光从哪一道口沿下露出来。','横向比较冷暖，沿同一列向上看同一色系的深浅。',
      '灰青香插前的茎秆细密，后排留出了高低不同的竹影。','切开的小点心露出莓果夹层，盘沿留白让果色更清楚。',
      '书册与罐子相间陈列。抽屉里的色样按册归档。','窗格、茶盏和枝梢围成茶席，转身就能从临海弧座看水面。'
    ];
    let page=0;
    const subject=['工艺墙','材料样架','顶棚与展台'];
    const s={kind:'arcStudy10',title:'岩汀陶舍 · '+title,wholeFrame:true,exit:{...P},
      buttons:[['KeyC','下一处',()=>{page=(page+1)%3;s.pan=0;s.tilt=0},'main'],
        ['KeyF','留影',()=>Trips.snapshot(title+' · '+subject[page])],['KeyQ','返回',()=>Trips.leave()]],
      tick(){Trips.status(subject[page]+'　'+(page+1)+' / 3　'+recipe[0],page===0?hints[F-3]:page===1?'从侧面看，比较样件的表面和成品的釉色。':'从工作灯向上看，这一层的器形也出现在头顶。')},
      lens(){
         const u=clamp(s.pan,-.72,.72),t=clamp(s.tilt,-.42,.42);
         const target=page===0?[left,y+1.588,z-4.131]:page===1?[left-3.224,y+1.592,z+(type===0?4.884:-.944)]:[left,y+2.712,z1];
         const eye=page===0?[left+u,y+1.622+t,z-1.697]:page===1?[left-.399,y+1.72+t,z+(type===0?3.94:-1.856)+.183*u]:
           [left+u,y+1.66+t,z+1.983];
         Trips.gaze(new V(...eye),new V(...target),page===2?78:page===1?68:70)
      }};
    return Trips.begin(s)
 }
 function kiln103(m,n,X,Y,Z){
    const kind=pottery103[n],woodTint=[0x765342,0xae8163,0xb89162,0x7c5b54,0x8e673d,0x483d39,0x977352,0x846247][kind];
    const tint=[0x658e87,0xaa654b,0x805848,0x27626b,0x789ea0,0x434653,0xc2b898,0x444f42][kind];
    const porcelain=[0xe6d6c4,0xe0b591,0xa77b51,0xbecfc5,0xf3ead6,0x313338,0xf2eede,0x876744][kind];
    if(clayCorner45Book[n+1][5]==='original')fit(m,'岩汀 · 展器底座 '+kind,X,Y,Z,q=>{
       const slice=(x,y,w,d,h,r,c,material=stone)=>round(q,x,y,0,w,d,h,r,c,material,6);
       const pillar=(x,y,r,h,c,material=walnut)=>q.disc(x,y+h*.5,0,r,h,c,material,30);
       const ellipse=(x,y,w,d,a,b,col)=>{
          for(let j=0;j<38;j++){
             const u=a+(b-a)*j/38,v=a+(b-a)*(j+1)/38;
             q.pole([x+w*sin(u),y,d*cos(u)],[x+w*sin(v),y,d*cos(v)],.012,col,bronze,6)
          }
       };
       if(kind===0){
          // Workshop bench on flared legs, with a slatted drying shelf.
          for(let u of [-1,1])for(let f of [-1,1]){
             q.pole([u*1.873,.044,f*.556],[u*1.527,.892,f*.429],.088,woodTint,walnut,12);
             q.disc(u*1.873,.039,f*.556,.1,.078,brass,bronze,10)
          }
          for(let i=-5;i<=5;i++)q.panel(0,.236,i*.092,3.781,.063,.077,woodTint,walnut);
          q.panel(0,.751,0,3.445,.261,.908,tint,walnut);
          slice(0,.846,4.315,1.449,.136,.077,woodTint,walnut)
       }else if(kind===1){
          slice(0,0,3.639,1.079,.096,.134,woodTint,walnut);
          // Kiln arches cut into the clay-coloured supporting wall.
          for(let s of [-1,1]){
             const cx=.879*s;
             for(let k=0;k<19;k++){
                const l=k*PI/19,v=(k+1)*PI/19;
                const p=(a,r,id)=>[cx+r*cos(a),.137+r*sin(a),.531*id];
                for(let id of [-1,1])q.face(p(l,.493,id),p(l,.769,id),p(v,.769,id),p(v,.493,id),k%2?tint:0xab7357,stone);
                for(let r of [.493,.769])q.face(p(l,r,-1),p(v,r,-1),p(v,r,1),p(l,r,1),0x92593e,stone)
             }
             for(let d of [-1,1])q.panel(cx+d*.623,.109,0,.298,.079,1.063,tint,stone)
          }
          slice(0,.854,4.329,1.462,.128,.262,porcelain)
       }else if(kind===2||kind===6){
          // Three linked bodies, turned solid ash or ribbed slip casting.
          slice(0,0,4.119,1.284,.109,.576,woodTint,walnut);
          for(let s of [-1,0,1]){
             const u=s*1.281,r=s?.526:.622;
             if(kind===2){
                spin(q,u,.105,0,[[r,.0],[r,.091],[r*.761,.279],[r*.69,.511],[r*.81,.703],[r,.777],[0,.777]],woodTint,walnut,28);
                for(let h of [.224,.784])q.hoop(u,h,0,r*.965,.024,brass,bronze,'y',25)
             }else{
                pillar(u,.104,r*.867,.788,tint,stone);
                for(let j=0;j<22;j++){
                   const a=j*TAU/22;
                   q.disc(u+r*.831*sin(a),.504,r*.831*cos(a),.052,.78,porcelain,stone,7)
                }
             }
             pillar(u,.864,r+.069,.118,porcelain,stone)
          }
          q.panel(0,.771,0,2.915,.109,.102,woodTint,walnut)
       }else if(kind===3){
          // Blue underglaze plinth with staggered narrow ceramic courses.
          slice(0,0,3.866,1.242,.172,.197,brass,bronze);
          slice(0,.153,4.021,1.311,.721,.143,tint,stone);
          for(let s of [-1,1])for(let i=0;i<4;i++)for(let k=0;k<12;k++){
             const c=[0x79a29b,0x376967,0x4e7e82,0x598077,0x406068][(i+3*k+Math.round(hash(i,k)*4))%5];
             q.panel((k-5.5)*.305,.248+i*.171,.657*s,.296,.164,.015,c,glaze)
          }
          slice(0,.873,4.326,1.507,.109,.212,porcelain)
       }else if(kind===4){
          // Offset stone laminations read through overlapping translucent
          // halos, like a stack of saucers seen in section.
          for(let j=0;j<6;j++){
             const d=j%2;
             slice(.067*sin(j*2.2),j*.144,3.644+j*.071,1.212+.043*j,.147,.574,d?tint:porcelain,d?stone:walnut);
             slice(0,.127+j*.144,3.574+j*.072,1.112,.031,.521,d?0x9e7c52:teak,bronze)
          }
          slice(0,.871,4.391,1.574,.111,.627,porcelain)
       }else if(kind===5){
          // A pair of braced blackened steel trestles and a lit upper edge.
          for(const k of [-1,1]){
             for(const s of [-1,1])q.panel(k*1.496,.49,.494*s,.068,.782,.064,iron,bronze);
             q.panel(k*1.496,.067,0,.24,.134,1.177,tint,bronze);
             for(let s of [-1,1])q.pole([k*1.496,.129,.458*s],[k*1.496,.837,-.458*s],.021,brass,bronze,7);
          }
          q.panel(0,.306,.046,3.009,.074,.107,brass,bronze);
          for(let sign of [-1,1])q.panel(sign*1.496,.306,0,.089,.077,.995,brass,bronze);
          slice(0,.64,3.757,1.183,.244,.123,tint,walnut);
          slice(0,.863,4.071,1.366,.025,.066,creme,lamp);
          slice(0,.888,4.341,1.487,.094,.092,porcelain)
       }else{
          slice(0,0,3.716,1.171,.109,.166,woodTint,walnut);
          for(let s of [-1,1]){
             q.panel(1.365*s,.486,0,.226,.851,1.187,woodTint,walnut);
             q.panel(1.365*s,.462,.594,.048,.568,.024,brass,bronze);
          }
          for(let j=-6;j<=6;j++)q.panel(0,.345,j*.094,3.718,.084,.076,woodTint,walnut);
          q.panel(0,.745,0,3.879,.24,1.246,tint,walnut);
          slice(0,.843,4.398,1.518,.139,.064,woodTint,walnut)
       }
       // Foot rings meet the exact sale and study datums.
       for(let s of [-1,1]){
          pillar(s*1.25,.982,.437,.076,0xd5c19f,stone);
          pillar(s*1.25,1.058,.444,.019,brass,bronze)
       }
       if(kind===1||kind===5){
          slice(0,.982,1.317,1.211,.189,.077,woodTint,walnut);
          slice(0,1.171,1.355,1.243,.043,.087,pearl)
       }else{
          pillar(0,.982,.651,.083,brass,bronze);
          pillar(0,1.065,.627,.149,kind===6?0x829e96:pearl,stone);
          ellipse(0,1.171,.627,.627,0,TAU,0xbf9362)
       }
    });
    // Etching is at a readable physical size on the front, away from price tags.
    const tab=R8.signTexture(828,149,(c,w,h)=>{
       c.fillStyle=kind%2?'#f1dfc3':'#233c3c';c.fillRect(0,0,w,h);
       c.fillStyle=kind%2?'#895a38':'#e6b879';c.font='68px Georgia';c.fillText(String(n+1).padStart(2,'0'),43,97);
       c.fillRect(169,27,2,94);
       c.fillStyle=kind%2?'#203736':'#f8e8d0';c.font='600 51px "Songti SC",serif';
       c.fillText(note[0][n],207,74,589);
       c.font='600 25px "PingFang SC",sans-serif';c.fillText('SILT   /   '+clayCorner45Book[n+1][0],207,119,571)
    },'陶舍馆签 '+n);
    m.panel(X,Y+.836,Z+.763,1.357,.256,.048,brass,bronze,.015);
    for(const sign of [-1,1])m.panel(X+sign*.462,Y+.842,Z+.694,.073,.083,.164,brass,bronze);
    R8.printOn(m.parent,tab,X,Y+.836,Z+.789,1.311,.236,0,false);
    stands103.push({floor:n+1,kind,x:X,y:Y,z:Z})
 }
 // 山海书局 · 纸与风。Curved screens separate the writing and reading rooms.
 // One continuous plane per fold. The selvedge, track, plinth and solid
 // footprint sample the same arc. The paper has a visible reverse.
 const paperWashes103=new Map();
 function paperSilk103(key){
   if(paperWashes103.has(key))return paperWashes103.get(key);
   const sw=[
     ['#f2d8aa','#a2633f','#49645e','#f6ebb9'],
     ['#436660','#b5c1a3','#193f40','#f2dba8'],
     ['#d5b7a5','#934b3a','#634847','#f4dda2'],
     ['#ddd8bd','#789f8a','#215554','#f7e7b9'],
     ['#375563','#819e95','#b3c8af','#efd792'],
     ['#2c465a','#161e3b','#b6d7ce','#ffe5af'],
     ['#ded0aa','#937351','#805044','#f9e9ba']
   ][key];
   const map=R8.canvasTexture(512,384,(c,W,H)=>{
     const [bg,second,ink,gilt]=sw,g=c.createLinearGradient(0,0,0,H);
     g.addColorStop(0,gilt);g.addColorStop(.16,bg);g.addColorStop(.92,bg);g.addColorStop(1,second);
     c.fillStyle=g;c.fillRect(0,0,W,H);
     const tape=(col,u,l,k)=>{c.fillStyle=col;c.globalAlpha=u;c.fillRect(0,l,W,k)};
     c.globalAlpha=.74;
     // Botanical shadow cuttings on the reading-room cloth.
     if(key>=5)paperCorner45.dye(c,key,ink,gilt);
     else if(key%2){
       for(let j=0;j<4;j++){
         const left=(j%2===1?-1:1),big=j<2;
         const x0=left<0?W+31:-30,y0=H*(big?.98:.76);
         const pt=u=>[x0+left*(big?314:211)*u,y0-(big?217:284)*u*u];
         c.lineWidth=big?2.4:1.5;c.strokeStyle=ink;c.fillStyle=ink;
         c.beginPath();
         for(let n=0;n<31;n++)c.lineTo(...pt(n/30));
         c.globalAlpha=big?.71:.39;c.stroke();
         for(let n=3;n<29;n++){
           let u=n/29,[x,y]=pt(u),d=n%2?1:-1;
           let h=(big?88:62)*(.43+.61*sin(u*PI));
           c.save();c.translate(x,y);c.scale(left,1);c.rotate(-u+.82*d);
           c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.43*h,-.163*h,.71*h,-.172*h,h,.144*h);
           c.bezierCurveTo(.73*h,.032*h,.511*h,.178*h,0,0);c.fill();c.restore()
         }
       }
     }else{
       // Layers of tidal contours. The register slips very slightly at the ends.
       for(let j=0;j<34;j++){
         c.beginPath();c.strokeStyle=j%7?ink:gilt;c.lineWidth=j%7?.97:2.6;
         c.globalAlpha=j%7?.43:.97;
         for(let u=0;u<=130;u++){
            const a=u/130;
            c.lineTo(W*a,241+j*3.8+sin(a*4.52+key*.77+j*.092)*43+21*cos(a*7.51-.149*j)+4*sin(22*a+j*.1))
         }
         c.stroke()
       }
       c.globalAlpha=.78;c.strokeStyle=ink;c.lineWidth=2.7;
       for(let j=0;j<5;j++){
         const x=99+j*21,y=103+13*sin(1.83*j);
         c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+7,y-5,x+10,y+1);c.quadraticCurveTo(x+13,y-7,x+22,y-8);c.stroke()
       }
     }
     for(let i=0;i<20000;i++){
        const x=W*hash(i,155),y=H*hash(i,117);
        c.globalAlpha=.025+hash(i,34)*.066;c.fillStyle=i%2?ink:gilt;
        c.fillRect(x,y,.59+hash(i,74),2+hash(i,44)*9)
     }
     for(const y of [8,14,361,366])tape(gilt,.92,y,2);
     tape(ink,.76,357,1);tape(ink,.49,18,1);
   },'竹纸与丝 · '+key);
   const cloth=R8.phong('书局 · 夹层织物 '+key,0xffffff,9,0x100e08,{map,side:T.DoubleSide,
     emissiveMap:map,emissive:0x71706a,vertexColors:true});
   cloth.userData.islandLight=true;
   paperWashes103.set(key,cloth);return cloth
 }
 // Paper house. Only the binding, hardware and lighting details are
 // shared. Each reading bay has its own section, programme and sightline.
 const paperCorner45=(()=>{
   const X=lots[2].x,Z=lots[2].z,oak=0xbd9061,ivory=0xf7ebcf,sepia=0x593f34;
   // joinery, upholstery, cover or marker, desk cut, book x,z,width, slope,
   // turn, chair x,z, chair type and elevation of the writing surface.
   const plan45=[
    [0x245457,0x779093,0xad6440,0,.08,0,.79,.19,.05,.18,1.02,0,.79],
    [0x6a4541,0xaf8973,0x32656a,1,.15,0,.73,.39,-.13,.26,1.01,1,.75],
    [0x3e5147,0xb4a17d,0xd77440,4,.25,.03,.91,.24,.1,.35,1.12,0,.77],
    [0x53675f,0x93afa8,0x98623b,1,-.21,.1,.72,.24,-.1,-.29,1.15,1,.75],
    [0x114855,0x5a9b9d,0xd88256,2,.45,.07,.84,.59,-.19,.34,1.21,2,.84],
    [0x283554,0x7984a1,0xc9974b,5,-.05,.08,.69,.42,.26,.08,1.02,2,.73],
    [0x2e6467,0x90b9b3,0xc9724c,3,.36,-.03,.88,.37,-.17,.41,1.13,0,.78],
    [0x56664a,0xb15a4b,0xe5ac63,6,.36,.01,.83,.17,.21,.55,1.13,1,.75],
    [0x813f35,0xae8661,0x34697a,7,-.11,.01,.87,.34,.12,-.19,1.08,0,.81],
    [0x695041,0xb9ac8e,0x4d827b,0,-.27,.03,.59,.23,-.24,-.36,1.02,0,.69],
    [0x354e5a,0x839298,0xd79952,7,.19,-.02,1.06,.48,.01,.11,1.09,1,.82],
    [0x3f6251,0xa8b89b,0xa8623d,3,.06,.12,1.01,.51,.09,.03,1.16,0,.79],
    [0x783e32,0xab664b,0x457773,5,-.04,.07,.72,.31,-.07,-.08,1.05,1,.77],
    [0x234b56,0x789398,0xba6949,4,-.12,.08,.78,.16,-.2,-.26,1.12,2,.74],
    [0x255347,0x789368,0xc06947,1,.07,.06,.71,.45,.2,.24,1.13,0,.79],
    [0x424954,0x778185,0xd59d55,8,.167,.08,.88,.52,-.183,.08,1.184,0,.749],
    [0x594349,0xbb9171,0x767c58,6,.24,.08,.64,.19,.19,.46,1.12,2,.65],
    [0x224e48,0x839e85,0xbc734c,4,-.09,.04,.81,.25,-.09,-.14,1.02,1,.78]
   ];
   const metal=(m,a,b,r=.012,c=brass)=>m.pole(a,b,r,c,bronze,7);
   const pad=(q,x,y,z,w,d,h,r,c,s=walnut)=>round(q,x,y,z,w,d,h,r,c,s,4);
   const join=(q,a,b,c,d,col,mat)=>q.face(a,b,c,d,col,mat);
   // Bake local static parts into the room's existing R8 material batches.
   // Textured pages keep a local frame for SignPaper. No per-frame merge.
   function local(m,parent,x,y,z,a=0,tilt=0){
      const r=new T.Quaternion().setFromEuler(new T.Euler(tilt,a,0,'YXZ')),p=new V();
      const P=([u,v,b])=>{
        if(!a&&!tilt)return [u+x,v+y,b+z];
        p.set(u,v,b).applyQuaternion(r);return [p.x+x,p.y+y,p.z+z]
      };
      const turn=t=>!a&&!tilt?t:!t?r:r.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(...t,'YXZ')));
      return {parent,end(){},disc:(u,v,b,...s)=>m.disc(...P([u,v,b]),...s),
        pole:(a,b,...s)=>m.pole(P(a),P(b),...s),pipe:(vs,...s)=>m.pipe(vs.map(P),...s),
        face:(a,b,c,d,...s)=>m.face(P(a),P(b),P(c),P(d),...s),
        hoop:(u,v,b,...s)=>m.hoop(...P([u,v,b]),...s),
        panel:(u,v,b,w,h,d,c,s,t=0,j)=>m.panel(...P([u,v,b]),w,h,d,c,s,t,turn(j)),
        bulb:(u,v,b,w,h,d,c,s,j)=>m.bulb(...P([u,v,b]),w,h,d,c,s,turn(j)),
        primitive:(g,u,v,b,w,h,d,c,s,j)=>m.primitive(g,...P([u,v,b]),w,h,d,c,s,turn(j))}
   }
   // Cross sections are ordered from the finished face to the underside.
   // The same outline supplies the rolled rim, the return and the lip.
   function sweep(q,N,point,lo,hi,col,mat){
     for(let i=0;i<N;i++)join(q,point(i/N,lo),point((i+1)/N,lo),point((i+1)/N,hi),point(i/N,hi),col,mat)
   }
   function dial(q,x,y,z,rx,rz,base,c,mat,k=32){
     const P=(u,h,r=1)=>[x+r*rx*sin(TAU*u),y+h,z+r*rz*cos(TAU*u)];
     sweep(q,k,P,0,base,c,mat);
     for(const h of [0,base])for(let i=0;i<k/2;i++)
       q.face(P(i/k,h),P((i+1)/k,h),P(1-(i+1)/k,h),P(1-i/k,h),c,mat)
   }
   function bound(q,x,y,z,w,a,c){
     const plate=(h,W,d,H,C,M,dz)=>q.panel(x+dz*sin(a),y+h,z+dz*cos(a),W,H,d,C,M,0,[0,a,0]);
     plate(.026,w-.022,w*.714,.039,ivory,plain,.005);
     for(const t of [.004,.049])plate(t,w,w*.766,.008,c,linen,0);
     plate(.026,w,.017,.046,c,linen,-w*.364);
     for(let t of [-.37,.37])metal(q,[x+w*t*cos(a)-w*.383*sin(a),y+.013,z-w*t*sin(a)-w*.383*cos(a)],
        [x+w*t*cos(a)-w*.383*sin(a),y+.042,z-w*t*sin(a)-w*.383*cos(a)],.004)
   }
   // The printed spread follows the sewn gutter. Cut edges are closed all
   // the way to the cover, including the fore-edge on a raised lectern.
   function folioStand(m,x,y,z,n,w,pitch,turn,cover){
     const d=w*.5,H=.043+.5*d*sin(pitch),u=w*.368;
     const base=group('山海 · 书托',m.parent,x,y,z,turn),b=local(m,base,x,y,z,turn);
     for(const i of [-1,1]){
       const U=i*u;
       metal(b,[U,.012,d*.44],[U,.012,-d*.42],.012);
       metal(b,[U,.012,-d*.39],[U,H+.381*d*sin(pitch),-d*.384*cos(pitch)],.011);
       metal(b,[U,.01,d*.395],[U,H+.36*d*sin(pitch),-d*.369*cos(pitch)],.009,ink);
       metal(b,[U,.013,d*.402],[U,H-.379*d*sin(pitch),d*.38*cos(pitch)],.011)
     }
     b.end();
     const leaf=group('山海 · '+note[2][n],base,0,H,0),q=local(m,leaf,x,y+H,z,turn,pitch);
     leaf.rotation.x=pitch;
     pad(q,0,-.024,0,w+.042,d+.05,.025,.021,cover,linen);
     const P=(t,v)=>[w*(t-.5),.041+w*(.041*sin(PI*abs(2*t-1))+.009*abs(2*t-1))+.003*v,v*d*.5];
     const pos=[],uv=[],ix=[],N=24;
     for(let i=0;i<=N;i++){
       const t=i/N;
       for(const a of [-1,1]){
         const [X,Y,Z]=P(t,a);pos.push(X,-Z,Y);uv.push(t,(1-a)*.5);
         if(i){
           const C=P(t,a),D=P((i-1)/N,a);
           q.face(C,D,[D[0],0,D[2]],[C[0],0,C[2]],0xe0d1b8,plain)
         }
       }
       if(i){const j=2*i;ix.push(j-2,j-1,j,j,j-1,j+1)}
     }
     for(let j of [0,1]){
       const A=P(j,1),B=P(j,-1);q.face(A,B,[B[0],0,B[2]],[A[0],0,A[2]],sand,plain);
       for(let i of [.009,.019,.031])q.panel(A[0],i,0,.002,.0018,d,ivory,plain)
     }
     for(let i of [.009,.019,.031])q.panel(0,i,d*.5,w,.0018,.002,ivory,plain);
     const face=R8.printOn(leaf,folio(2,n),0,0,0,w,d,0,false),g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
     g.setIndex(ix);g.computeVertexNormals();g.parameters={width:w};face.material.emissiveMap=face.material.map;face.material.emissive.setHex(0x48453b);face.geometry.dispose();face.geometry=g;face.rotation.x=-PI/2;
     q.panel(0,.046,0,.012,.003,d,claret,linen,0,[-.006/d,0,0]);
     q.face([-.007,.047,d*.5],[.007,.047,d*.5],[.034,-.016,d*.55],[.018,-.016,d*.55],claret,linen);
     for(const s of [-1,1])q.panel(w*.348*s,.006,d*.5+.008,.106,.036,.015,brass,bronze);
     q.end()
   }
   // A small tunnel book: three punched sheets fold up from the folio.
   // Leaf-shaped windows are through cuts, with little gussets at the foot.
   function popUp(q){
     for(let k=0;k<3;k++){
       const sign=k===0?-1:1,z=.114*(k-1),x=[-.119,.093,-.016][k],h=[.395,.449,.334][k];
       const contour=new T.Shape(),p=(j,scale=1)=>{
         const t=j/48*TAU,r=(.88+.082*sin(t*7+.7*k)+.031*cos(11*t))*scale;
         return [.172*r*sin(t),h*(.693+.335*r*cos(t))]
       };
       contour.moveTo(...p(0));for(let j=1;j<=48;j++)contour.lineTo(...p(j));contour.closePath();
       for(let j=0;j<7;j++){
         const a=TAU*j/7,r=.083,u=r*sin(a),v=(.695+.161*cos(a))*h;
         const hole=new T.Path();hole.absellipse(u,v,.012,.032,-0,TAU,false,-a);contour.holes.push(hole)
       }
       const g=new T.ExtrudeGeometry(contour,{depth:.004,bevelEnabled:false,curveSegments:4});
       const pos=g.attributes.position;
       for(let i=0;i<pos.count;i++)pos.setZ(i,pos.getZ(i)+.181*abs(pos.getX(i)));
       g.computeVertexNormals();
       q.primitive(g,x,.144,z,1,1,1,[0x356558,0x92a76e,0x649282][k],linen);g.dispose();
       const a=[x,.144,z+.005],b=[x+sign*.036,.144+h*.74,z+.006];
       q.face([x-.028,.144,z],[x+.028,.144,z],[b[0]+.006,b[1],z],[b[0]-.006,b[1],z],oak,walnut);
       for(let s of [-1,1]){
          const B=[x+sign*.012,.144+h*.34,z+.006];
          metal(q,B,[x+s*.109,.144+h*.589,z+.006],.0037,ivory);
          q.face(a,[x+.009,.151,z],[x+.009,.144,z+s*.065],[x-.012,.144,z+s*.065],ivory,linen)
       }
       metal(q,a,b,.0038,ivory);
       for(let j=0;j<7;j++){
         const t=j*TAU/7;metal(q,[x,.144+h*.679,z+.006],[x+.042*sin(t),.144+h*(.693+.079*cos(t)),z+.006+.0076*abs(sin(t))],.0015,0xd2b379)
       }
     }
     q.panel(.177,.202,.171,.136,.082,.012,pearl,linen,0,[-.36,0,0]);
     q.face([.109,.239,.164],[.245,.239,.164],[.178,.193,.184],[.109,.239,.164],0xe0c49d,linen);
     q.disc(.177,.151,.151,.062,.022,brass,bronze,14);
     q.pole([.178,.194,.179],[.178,.194,.187],.009,claret,glaze,13);
     for(let i=0;i<3;i++)pad(q,-.169,.144+.009*i,.124,.163,.084,.009,.008,i===1?0x678c73:ivory,linen)
   }
   // Three seating sections. Turned legs and a steam-bent crest, a
   // continuous plywood bucket, or a swivel base with a padded half-shell.
   function chair(m,x,y,z,a,type,C){
     fit(m,'山海 · 读椅 '+type+'/'+C,x,y,z,q=>{
       if(type===2){
         spin(q,0,0,0,[[0,.012],[.281,.012],[.286,.031],[.225,.052],[.067,.078],[.051,.126],[.051,.353],[.211,.394]],brass,bronze,18)
       }else for(const i of [-1,1])for(const j of [-1,1]){
          const p=[i*.261,.012,j*.24],r=[i*.19,.412,j*.179];
          q.pole(p,r,.029,teak,walnut,8);metal(q,p,[i*.252,.068,j*.232],.031)
       }
       const band=(lo,hi,r,R,c,mat,theta)=>curveBand(q,0,.018,r,R,lo,hi,-theta,theta,c,mat,15);
       dial(q,0,.372,0,.348,.312,.052,type?sepia:oak,walnut,24);
       dial(q,0,.421,0,.337,.317,.079,C,linen,24);
       dial(q,0,.496,0,.321,.301,.015,C,linen,24);
       if(!type){
          for(let i=-3;i<=3;i++){
             let t=i*.34;
             q.pole([.304*sin(t),.39,-.274*cos(t)],[.347*sin(t),.879,-.312*cos(t)],.016,i%3?teak:brass,i%3?walnut:bronze,8)
          }
          band(.836,.945,.301,.363,oak,walnut,1.279);band(.842,.862,.296,.367,brass,bronze,1.281)
       }else{
          const shape=(t,u,d=0)=>{
             const A=(t-.5)*(type===1?3.36:3.77),r=.331+.061*u+d;
             return [r*sin(A),.386+(.358+(type===1?.208:.268)*sin(t*PI)**2)*u,-r*cos(A)]
          };
          for(const d of [0,.036])sweep(q,19,(t,u)=>shape(t,u,d),0,1,d&&type===1?oak:C,d&&type===1?walnut:linen);
          for(let u of [0,1])sweep(q,19,(t,d)=>shape(t,u,d),0,.036,u?brass:C,u?bronze:linen);
          for(let t of [0,1])q.face(shape(t,0),shape(t,1),shape(t,1,.036),shape(t,0,.036),C,linen);
          const seam=Array.from({length:16},(_,i)=>shape(i/15,.887,.037));
          q.pipe(seam,.0053,type===2?creme:sepia,type===2?linen:walnut,5,20);
          for(let i of [2,4,11,13]){
            const p=shape(i/15,.231,.038);
            q.bulb(...p,.012,.012,.012,brass,bronze)
          }
          if(type===2){
             band(.531,.904,.291,.374,C,linen,.861);
             q.bulb(0,.626,-.216,.219,.103,.087,creme,linen,[.13,.07,0])
          }
       }
     },a);
     bodyAt(x,z,type?.836:.704,type?.803:.688,y,y+(type===2?1.019:.956),'seat',a/rad)
   }
   function base45(q,k,H,C,D){
     const post=(x,z,r=.29,b=H)=>{
       spin(q,x,0,z,[[.02,.006],[r,.006],[r,.04],[r*.883,.057],[r*.448,.129],
         [r*.273,.231],[r*.277,b-.19],[r*.711,b-.094],[r*.92,b-.068],[.02,b-.068]],C,walnut,18);
       q.disc(x,.045,z,r*.984,.026,brass,bronze,18)
     };
     const top=(x,z,w,d,r,c=C)=>{
       pad(q,x,H-.081,z,w-.042,d-.042,.041,r-.016,brass,bronze);
       pad(q,x,H-.052,z,w,d,.052,r,c,c===pearl?stone:walnut)
     };
     const panel=(x,z,w,d,c=C)=>pad(q,x,.009,z,w,d,H-.076,.097,c);
     if(k===0){ // two writing partners at a butterfly table
       for(const s of [-1,1]){
         const x=.652*s;
         post(x,0,.38);dial(q,x,H-.08,0,.687,.548,.04,brass,bronze);dial(q,x,H-.042,0,.704,.559,.042,oak,walnut)
       }
     }else if(k===1){ // L-shaped return, with a tray of specimen drawers
       top(.172,0,2.437,1.204,.156,oak);top(1.598,-.276,.439,1.37,.09);
       panel(1.483,-.189,.572,1.14);panel(-.949,0,.131,.982);
       for(let i=0;i<4;i++){
         const y=.032+i*(H-.136)*.25;
         pad(q,1.493,y,.383,.496,.041,(H-.186)*.25,.016,teak);
         metal(q,[1.407,y+.082,.414],[1.579,y+.082,.414],.014)
       }
       q.panel(.04,.327,-.463,2.127,.236,.056,D,linen)
     }else if(k===2){ // recessed reading well within a carved oval
       dial(q,.247,.015,0,.884,.438,.079,brass,bronze);
       dial(q,.247,.094,0,.811,.382,H-.188,C,walnut);
       dial(q,.247,H-.107,0,1.37,.719,.061,D,walnut);
       dial(q,.247,H-.059,0,1.392,.741,.059,pearl,stone);
       dial(q,.247,H,-.009,1.197,.584,.005,C,linen);
       for(let j=-5;j<=5;j++){
         const t=j*.223;
         q.disc(.248+.802*sin(t),H*.499,.38*cos(t),.019,H-.181,oak,walnut,6)
       }
     }else if(k===8){
       // Cave section. A stone arch carries the vein-cut reading slab.
       const r=.716,c=.194;
       for(let s of [-1,1]){
         pad(q,c+s*(r+.082),.007,0,.176,.846,.204,.06,C,stone);
         pad(q,c+s*(r+.082),.023,0,.281,.955,.057,.107,brass,bronze)
       }
       arch(q,c,.209,-.41,r,.339,.168,.826,0x938476,stone);
       arch(q,c,.209,.405,r+.025,.358,.026,.021,ivory,lamp);
       for(let i of [0,.822])q.panel(c,.674,-.41+i,1.231,.079,.04,0x90785d,bronze);
       const F=(t,k,h)=>{
         const a=t*TAU,r=1+.037*sin(3*a)+.026*cos(5*a-.22),f=x=>Math.sign(x)*Math.abs(x)**.66;
         return [.223+k*1.234*f(sin(a))*r,h,.032+k*.592*f(cos(a))*r]
       };
       const span=(u,r)=>F(u,r,H);
       for(let i=0;i<44;i++){
          const a=i/44,b=(i+1)/44,A=span(a,1),B=span(b,1);
          q.face(A,B,[.223,H,.032],[.223,H,.032],0xc9baa2,stone);
          q.face(F(a,.933,H-.124),F(b,.933,H-.124),[.223,H-.124,.032],[.223,H-.124,.032],0x8e7863,stone);
          for(let j=0;j<4;j++){
             const P=(t,d)=>F(t,[1,1.008,.971,.974,.933][d],H-.031*d+.009*sin(3*TAU*t)*sin(PI*d/4));
             q.face(P(a,j),P(b,j),P(b,j+1),P(a,j+1),[0xb9a48a,C,brass,0x776859][j],j===2?bronze:stone)
          }
       }
       const x=1.031;
       q.disc(x,H+.022,-.116,.119,.044,brass,bronze,21);
       metal(q,[x,H+.029,-.116],[x,H+.486,-.116],.012);
       spin(q,x,H+.193,-.116,[[.027,0],[.092,.052],[.084,.19],[.058,.237],[.039,.237]],ivory,lamp,16);
       spin(q,x,H+.433,-.116,[[.144,0],[.153,.021],[.058,.091],[.011,.091]],C,bronze,18)
     }else if(k===3){ // shallow arc with reading ledge on the concave side
       const arc=(a,b,l,h,c,s)=>curveBand(q,.147,4.071,a,b,l,h,-.38,.38,c,s,22);
       arc(4.2,4.523,.011,H-.064,C,walnut);arc(4.109,4.56,.012,.081,brass,bronze);
       for(const s of [-1,1])panel(.147+1.154*s,.053,.143,.801,teak);
       arc(3.49,4.632,H-.085,H-.049,brass,bronze);arc(3.45,4.677,H-.052,H,pearl,stone)
     }else if(k===4){ // bookbinder trestles with a stretcher and binding jaws
       for(const s of [-1,1])for(const j of [-1,1]){
          const z=j*.38;
          q.pole([s*.718,.023,z],[s*1.137,H-.067,z],.054,oak,walnut,9);
          q.pole([s*1.112,.023,z],[s*.693,H-.067,z],.054,oak,walnut,9);
          metal(q,[s*.917,H*.47,z-.074],[s*.917,H*.47,z+.074],.035)
       }
       q.panel(0,.192,0,1.823,.079,.088,C,walnut);
       for(const s of [-1,1])q.panel(s*.827,.191,0,.064,.083,.819,teak,walnut);
       top(.076,0,2.491,1.172,.119);pad(q,.077,H,0,1.967,1.009,.004,.041,D,linen)
     }else if(k===5){ // potter's library or a small circular star table
       post(-.042,0,.498);
       q.disc(-.042,H-.063,0,.843,.061,brass,bronze,34);
       q.disc(-.042,H-.029,0,.881,.058,pearl,stone,34);
       q.disc(-.042,H+.002,0,.804,.005,C,linen,34);
       for(let j=0;j<24;j++){
          const a=j*PI/12;
          metal(q,[-.042+.722*sin(a),H+.005,.722*cos(a)],[-.042+.767*sin(a),H+.005,.767*cos(a)],.004)
       }
       post(1.318,-.105,.231,H+.157);q.disc(1.318,H+.101,-.105,.37,.112,D,walnut,22)
     }else if(k===6){ // broad round end, low enough for a shared tea seat
       panel(-.788,0,.552,.781);post(.962,0,.363);top(.207,0,2.659,1.299,.647,oak);
       dial(q,.374,H+.001,0,.782,.512,.006,D,linen)
     }else{ // suspended rail and a narrow draw-in drafting beam
       top(.139,0,2.669,1.108,.132,teak);
       for(let s of [-1,1]){
         panel(.139+s*1.032,0,.148,.923);
         for(let u of [-1,1])metal(q,[.139,.159,u*.388],[.139+s*1.036,H-.084,u*.388],.019)
       }
       metal(q,[-.899,.198,0],[1.189,.198,0],.049);
       q.panel(.142,H+.007,-.444,2.45,.016,.096,brass,bronze)
     }
   }
   function ticket(m,x,y,z,a,src,n,height=.941){
      const stamp=[x-1.526*cos(a),y+height,z+1.526*sin(a),a];
      fit(m,'山海藏书票 · '+n,stamp[0],stamp[1],stamp[2],q=>pocket103(q,n),a);
      const literary=spot(x+sin(a)*1.835,y,z+cos(a)*1.835,1.946,'翻阅 · '+note[2][src],()=>read(2,n,src,stamp));
      bookpieces103.push({floor:n+1,spot:literary,stamp})
   }
   // Back stacks use a standing book cradle or a seated copying station.
   // The rear, street and turned end desks keep their precise action anchors.
   function bank(m,t,src,x,y,z,a=0){
      const n=lots[2].levels.findIndex(v=>v.y===y),standing=a!==0||src!==n;
      const k=(src+(x>X?2:0)+(a?1:0))%4,H=standing?.941:.784;
      const C=[0x704835,0x354f52,0x495e47,0x864d41][k];
      fit(m,'山海 · 抄录 '+k+'/'+H,x,y,z,q=>{
        const w=3.94-.16*(k%3),u=-.14;
        pad(q,u,H-.092,0,w,1.107,.035,.193,brass,bronze);
        pad(q,u,H-.061,0,w+.033,1.137,.061,.213,k===1?pearl:oak,k===1?stone:walnut);
        if(k%2){
          for(const i of [-1,1]){
             pad(q,u+i*(w*.5-.42),0,0,.556,.932,H-.085,.187,C);
             q.panel(u+i*(w*.5-.42),.12,.46,.391,.041,.016,brass,bronze)
          }
        }else{
          for(const i of [-1,1])q.disc(u+i*1.178,(H-.078)/2,0,.193,H-.071,C,walnut,18);
          q.panel(u,.442,-.321,w-.517,.373,.127,C,linen)
        }
        if(!standing)pad(q,-1.526,H,0,.835,.726,.941-H,.063,C);
        if(k===1)banker(q,1.231,H,-.203);
        else for(let j=0;j<3;j++)bound(q,1.141,H+.053*j,.061,.414,.119*j,j%2?C:teak)
      },a);
      folioStand(m,x+.032*cos(a),y+H,z-.032*sin(a),src,standing?.73:.849,standing?.612:.247,a,C);
      if(!standing)chair(m,x+.22,y,z+1.037,PI-.092,k%3,plan45[n][1]);
      bodyAt(x-.138*cos(a),z+.138*sin(a),4.013,1.129,y,y+.945,'table',a/rad);
      ticket(m,x,y,z,a,src,n)
   }
   // Place the eye just above the real chair. The original free-standing
   // point still opens the unchanged pages and letterpress directly.
   function sit(n,x,y,z,u,h,b,stamp){
     const theta=Math.atan2(u-x,z-b),reach=hypot(x-u,z-b);
     const s={kind:'salon10',title:note[2][n]+' · 坐读',detail:false};
     s.buttons=[['KeyC',()=>s.detail?'环顾':'近读',()=>{s.detail=!s.detail;s.pan=s.tilt=0;optics.reset()}],
       ['KeyE','翻阅手记',()=>{Trips.leave(true);read(2,n,n,stamp)},'main'],
       ['KeyF','留影',()=>Trips.snapshot(s.title)],['KeyQ','起身',()=>Trips.leave()]];
     s.tick=()=>Trips.status(s.title,logs[2][n]);
     // Frame the spread, including the two top corners of the tilted
     // stand. On portrait phones allow a little extra distance over
     // the back of the chair and include Trips.camera's portrait offset.
     const w=plan45[n][6],pitch=Math.atan2(h-1.231,reach),d=hypot(h-1.231,reach);
     s.lens=()=>{
        const ratio=max(.338,innerWidth/innerHeight);
        const lift=s.detail?max(0,.708*w/ratio-d+.183*w):0;
        const angle=clamp(2*Math.atan(.648*w/((d+lift-.19*w)*ratio))/rad,21,87);
        Trips.camera(x-lift*sin(theta)*cos(pitch),y+1.231-lift*sin(pitch),z+lift*cos(theta)*cos(pitch),
          theta+s.pan,clamp(pitch+s.tilt,-1.167,1.11),s.detail?angle-(ratio<1?11:0):68)
     };
     return Trips.begin(s)
   }
   function main(m,v,x,z){
     const {n,y}=v,[C,D,E,k,u,b,w,pitch,a,cx,cz,kind,H]=plan45[n];
     const lift=[2,4,5,6].includes(k)?.006:0;
     const q=group('山海 · '+editions103[n][0],m.parent,x,y,z),g=local(m,q,x,y,z);
     const F=(xp,zp,W,L,h=H)=>bodyAt(x+xp,z+zp,W,L,y,y+h,'table');
     const rug=[5.06,4.71,4.89,5.3,4.87,4.53,4.69,5.1,4.58][k];
     if([2,5,6].includes(k)){
        dial(g,0,.001,.278,rug*.5,1.959,.006,D,linen,48);
        const P=(t,f)=>[(rug*.5-f)*sin(TAU*t),.009,.278+(1.942-f)*cos(TAU*t)];
        for(const t of [.059,.104,.197])sweep(g,48,P,t,t+.019,t===.104?C:ivory,linen)
     }else{
        const A=shape(0,.239,rug,3.92,k===4?.092:.711,6);
        pad(g,0,.001,.239,rug,3.92,.006,k===4?.092:.711,C,linen);
        for(let d of [.91,.953]){
           const P=(i,r)=>[A[i][0]*r,.008,.239+(A[i][1]-.239)*r];
           for(let i=0;i<A.length;i++){
              const j=(i+1)%A.length;g.face(P(i,d),P(i,d+.012),P(j,d+.012),P(j,d),d===.91?E:ivory,linen)
           }
        }
     }
     const off=[.249,0,.047,.508,.082,0,.034,.104,0][k];
     const work=group('山海 · 木作',q,off,0,0),workModel=local(m,work,x+off,y,z);
     base45(workModel,k,H,C,D);workModel.end();
     // Each edition has a separate book plinth on the left, always level.
     const sx=-1.526;
     g.disc(sx,.038,0,.321,.062,brass,bronze,24);
     g.disc(sx,H*.5-.014,0,.222,H-.083,C,walnut,24);
     g.disc(sx,H-.073,0,.222,.045,oak,walnut,24);
     g.disc(sx,H-.036,0,.157,.103,brass,bronze,19);
     pad(g,sx,H,0,.789,.664,.9-H,.106,C);pad(g,sx,.9,0,.811,.69,.041,.113,pearl,stone);
     F(sx,0,.794,.687,.946);
     const [ox,oz,W,L]=[[0,0,2.697,1.11],[.386,0,2.877,1.207],[.247,0,2.743,1.449],[.149,.115,3.142,1.412],
       [.076,0,2.471,1.167],[-.042,0,1.648,1.658],[.207,0,2.63,1.29],[.139,0,2.656,1.107],[.211,.03,2.493,1.28]][k];
     F(ox+off,oz,W,L);if(k===1)F(1.584,-.788,.461,.36);if(k===5)F(1.318,-.105,.716,.709,H+.169);
     const stack=(u,z,L,c,count=3)=>{for(let i=0;i<count;i++)bound(g,u,H+i*.053,z,L,.078*i-.069,i%2?ink:c)};
     if(n===3||n===14){
       const branch=n===3;
       pot(g,1.115,H,-.207,1,.272,branch?ivory:teal);
       spray(g,1.115,H+.293,-.207,.514,branch?9:17,n,branch?0xbccfc5:0x4f8153,branch);
       if(!branch)for(let i=0;i<3;i++)bound(g,-.694,H+.053*i,.04,.318,-.088*i,i===1?E:C);
       for(let i=0;i<4;i++)metal(g,[.794+i*.051,H+.01,.118],[.792+i*.049,H+.01,.422],.009,i%2?brass:teak)
     }else if(n===7){
       // Woven gathering basket, crossed handle and leaves on the fruit.
       const x=1.123,z=-.148,T=H+.006;
       spin(g,x,T,z,[[.004,0],[.157,.015],[.227,.147],[.223,.162],[.21,.158],[.148,.046],[0,.048]],oak,walnut,19);
       for(let i=0;i<5;i++)g.disc(x,T+.041+i*.026,z,.173+i*.014,.009,i%2?teak:creme,walnut,20);
       g.pipe([[x-.215,T+.141,z],[x-.156,T+.393,z],[x,T+.454,z],[x+.156,T+.393,z],[x+.215,T+.141,z]],.012,teak,walnut,6,16);
       for(let i=0;i<7;i++){
         const a=i*PI/3,U=x+(i===6?0:.131*cos(a)),B=z+(i===6?0:.131*sin(a)),A=T+(i===6?.194:.144);
         spin(g,U,A-.062,B,[[0,0],[.038,.043],[.055,.089],[.049,.113],[.026,.12],[0,.114]],i%2?0xb44535:0xdb5542,glaze,10);
         for(let j=0;j<4;j++)g.bulb(U+.021*sin(j*1.57),A+.057,B+.021*cos(j*1.57),.024,.008,.014,C,linen,[0,j*1.57,0])
       }
     }else if(n===12||n===5){
       if(n===12){
          pot(g,1.318,H+.158,-.105,2,.346,teal,22);pot(g,.471,H+.006,-.262,0,.171,ivory);
          for(let j=0;j<5;j++)g.disc(-.539,H+.025+j*.021,-.118,.102,.023,[ink,claret,brass,teal,ivory][j],glaze,14)
       }else{
          banker(g,1.307,H+.158,-.207);
          g.hoop(-.045,H+.008,0,.653,.006,brass,bronze,'y',32)
       }
     }else if(n===4||n===15){
       const u=-.592;
       // A tide gauge under a lens, or a pair of mineral sections.
       g.disc(u,H+.042+lift,-.008,.193,.084,teak,walnut,18);
       if(n===4){
         g.disc(u,H+.097,-.01,.187,.022,teal,glaze,24);
         for(let i=0;i<16;i++)metal(g,[u+.126*sin(i*PI/8),H+.109,-.01+.126*cos(i*PI/8)],[u+.169*sin(i*PI/8),H+.109,-.01+.169*cos(i*PI/8)],.005);
         metal(g,[u-.041,H+.112,.075],[u+.072,H+.112,-.148],.01,claret);
         g.hoop(u,H+.107,-.01,.181,.011,brass,bronze,'y',23)
       }else for(let i=-1;i<=1;i++)spin(g,u+.072*i,H+.086,.038*i,[[.043,0],[.061,.117],[.049,.158+.018*i],[.001,.266+.061*i]],i?0xa7aca8:0x82a7a4,glaze,6)
     }else if(n===16){
       fit(m,'晚香 · 一人壶',x-.661,y+H+.005,z-.036,kettle,.114,.464);
       for(const i of [-1,1])pot(g,.945,H+.007,i*.159,0,.128,pearl)
     }else if(n===9||n===11||n===13){
       stack(n===11?1.094:.839,-.082,.357,E,n===9?2:3);
       if(n===9)coffee(g,.741,H,.234,-.04);
       if(n===13)for(let j=0;j<3;j++){
          const X=.838+j*.043,Y=H+.008+j*.009;
          g.panel(X,Y,.268,.337,.007,.207,ivory,plain);
          g.face([X-.166,Y+.005,.371],[X+.166,Y+.005,.371],[X+.014,Y+.009,.211],[X-.014,Y+.009,.211],0xdcc396,linen);
          g.disc(X,Y+.012,.236,.029,.008,claret,glaze,13)
       }
     }else{
       const x=k===4?.981:1.12;
       banker(g,x,H,-.196);
       for(let j=0;j<3;j++)metal(g,[-.914+.04*j,H+.014,.218],[-.897+.04*j,H+.014,-.198],.011,j===1?brass:E)
     }
     g.end();folioStand(m,x+u,y+H+lift,z+b,n,w,pitch,a,C);
     const seatZ=k===5?1.346:k===2||k===3?1.237:max(1.096,cz),angle=Math.atan2(u-cx,b-seatZ);
     chair(m,x+cx,y,z+seatZ,angle,kind,D);
     if([3,6,8,9,10,11,14].includes(n)){
        const right=cx<.25,dx=right?1.071:-.916;
        chair(m,x+dx,y,z+(k===3?1.351:1.173),PI+(right?.196:-.154),right?1:0,right?C:oak)
     }
     ticket(m,x,y,z,0,n,n);
     const stamp=bookpieces103.at(-1).stamp;
     spot(x+(cx>0?1.17:-1.17),y,z+1.843,1.08,'坐读 · '+editions103[n][0],()=>sit(n,x+cx,y,z+seatZ,x+u,H+lift+.064+.5*w*.5*sin(pitch),z+b,stamp),.47)
   }
   // Small original woodcuts. SignPaper creates a page only when visible.
   // These are wall plates; the pages on the desk still carry folio(2,n).
   const plates=new Map();
   function plate(n){
     if(plates.has(n))return plates.get(n);
     const tex=R8.signTexture(512,512,(g,W,H)=>woodcut(n,g,W,H,false),'山海 · '+editions103[n][0]+' 藏书版画');
     plates.set(n,tex);return tex
   }
   function woodcut(n,g,W,H,small){
       const light='#f7ebcd',gold='#e7ac59',rose='#b94e33',pine='#184744',seaBlue='#154662';
       const rgb=i=>'#'+plan45[n][i].toString(16).padStart(6,'0'),tone=rgb(0),pale=rgb(1);
       const fill=(c,fn,w=0)=>{g.beginPath();fn();g.fillStyle=g.strokeStyle=c;g.lineWidth=w||1;w?g.stroke():g.fill()};
       const poly=(c,A,w)=>fill(c,()=>A.forEach(([x,y])=>g.lineTo(x,y)),w);
       const oval=(c,x,y,a,b=a,r=0,line=0)=>fill(c,()=>g.ellipse(x,y,a,b,r,0,TAU),line);
       const strokes=(count,fn)=>{for(let i=0;i<count;i++)fn(i)};
       const sky=g.createLinearGradient(0,0,0,512),night=[4,5,13,15,16].includes(n);
       sky.addColorStop(0,night?tone:pale);sky.addColorStop(.68,night?'#749695':'#f6ddad');sky.addColorStop(1,tone);
       g.fillStyle=sky;g.fillRect(0,0,W,H);
       const disk=n===5?234:151+91*cos(n*.52);
       oval(night?light:gold,disk,168,n===16?114:62);
       if(n===5){
         strokes(310,i=>oval(i%7?light:gold,512*hash(n,i),512*hash(11,i),.5+hash(i,199)*1.6));
         strokes(7,i=>{const r=55+i*26,a=i*2.43;oval(light,257,261,r,r*.911,-.291,.96);
           oval(i%2?rose:light,257+r*cos(a),261+r*.898*sin(a),4+i*1.61)});
         for(const j of [0,1,2]){let q=[];strokes(8,i=>q.push([82+i*49,98+j*134+hash(42+j,i)*72]));poly(gold,q,2);q.forEach(([x,y])=>oval(light,x,y,4))}
       }else if(n===4){
         strokes(14,j=>poly('#99dbc231',[[13+j*61,0],[31+j*61,0],[j*58-172,421],[j*58-351,467]]));
         strokes(5,j=>{const x=72+81*j,y=219+66*sin(2*j+.66);
           oval(j%2?gold:light,x,y,42,22,-.161);poly(j%2?rose:gold,[[x+29,y-6],[x+62,y-27],[x+55,y+16]]);
           oval(seaBlue,x-24,y,3.8);for(let k=0;k<3;k++)oval(pine,x-6+k*10,y,2.8,18,.08)});
         strokes(18,j=>{const x=j*31,y=515-121*hash(7,j);fill(j%2?pine:seaBlue,()=>{g.moveTo(x,516);g.quadraticCurveTo(x-51,y,x+31,y-42);g.quadraticCurveTo(x-12,y+91,x+5,516)})});
         strokes(24,j=>oval(light,107+102*(j%4)+17*sin(j*2),45+40*(j%6),2+j%5,2+j%5,0,1.6))
       }else if([7,14,16].includes(n)){
         for(let i=0;i<4;i++){
           g.save();g.translate(26+i*157,557);g.rotate((i-1.6)*-.36);
           const L=276+148*hash(n,i);
           fill(pine,()=>{g.moveTo(0,0);g.quadraticCurveTo(-19,-L*.5,3,-L)},4);
           strokes(14,j=>{
              const h=j*L/15+18,r=(.37+.63*sin(j*PI/14))*(n===14?121:84);
              g.save();g.translate(-6,-h);g.rotate((j%2?.86:-.86)+.17*cos(j));
              fill(j%3?pine:'#668557',()=>{g.moveTo(0,0);g.bezierCurveTo(-28,-r*.58,-13,-r*.94,3,-r);g.bezierCurveTo(26,-r*.57,17,-16,0,0)});
              poly('#e6d9a3',[[0,0],[1,-r*.82]],1.3);g.restore()
           });
           if(n===7){oval(rose,1,-L,28,34,-.2);strokes(19,j=>oval(light,16*sin(j*2),-L-20+j*2.2,1.6,2.8))}
           if(n===16){strokes(6,j=>oval(light,19*sin(j*PI/3),-L+19*cos(j*PI/3),15,24,-j*PI/3));oval(gold,0,-L,8)}
           g.restore()
         }
       }else{
         strokes(4,j=>{
           const q=[[0,514]];
           strokes(101,i=>q.push([i*5.2,169+j*53+43*sin(i*.071+j+n)+28*cos(.147*i+n)+36*R8.noise(i*.164,n+j)]));
           q.push([514,514]);poly(['#bec9b5','#8caa9c','#527a74',tone][j],q)
         });
         g.fillStyle=tone;g.fillRect(0,377,512,135);
         strokes(160,i=>{const x=500*hash(i,n),y=381+129*hash(413,i);poly(i%5?'#f9e5ba89':gold,[[x,y],[x+5+hash(17,i)*23,y-.7]],1.4)});
         if(n===2||n===3){
           strokes(12,j=>{const x=j*47,y=269+72*sin(j+1),k=68+97*hash(7,j);
             for(let i=0;i<4;i++){
               const w=23+6*i;poly(pine,[[x,y-k+i*k*.243],[x-w,y-k*.5+i*k*.243],[x+w,y-k*.5+i*k*.243]]);
               if(n===3)poly(light,[[x,y-k+i*k*.243],[x-w*.69,y-k*.613+i*k*.243],[x+3,y-k*.726+i*k*.243],[x+w*.61,y-k*.661+i*k*.243]])
             }
           });
           if(n===2)strokes(16,i=>{let y=502-i*14,x=254+66*sin(i*.214);poly('#d9b584',[[x-104+6*i,y],[x+104-6*i,y],[x+110-6*i,y-11],[x-95+6*i,y-11]])});
           else strokes(207,i=>oval(light,512*hash(9,i),510*hash(73,i),1+hash(145,i)*2))
         }
         if(n===6)strokes(27,i=>{const x=188+i*4,y=153+14*sin(.154*i);fill(i%3?light:'#a5ddda',()=>{g.moveTo(x,y);g.bezierCurveTo(x+18,y-1,x-27,322,x+29,398)},3.6)});
         if(n===8)for(const s of [-1,1]){
           const x=s<0?162:354,y=s<0?146:212;
           poly(tone,[[0,y-61-x*.211],[512,y-61+(512-x)*.211]],4);poly(tone,[[x,y-61],[x,y]],6);
           g.fillStyle=s>0?rose:gold;g.fillRect(x-42,y-24,84,68);g.fillStyle=light;g.fillRect(x-36,y-17,72,34)
         }
         if(n===9){g.fillStyle=light;g.fillRect(136,253,245,91);poly(tone,[[108,258],[271,171],[412,258]]);
           strokes(8,i=>poly(pine,[[151+i*31,344],[151+i*31,395]],7));g.fillStyle=tone;g.fillRect(184,275,51,69);g.fillRect(284,274,65,36)}
         if(n===10||n===13){
           fill(light,()=>{g.moveTo(-8,316);g.quadraticCurveTo(256,162,518,316)},12);
           strokes(19,i=>poly(light,[[i*29,241+.00111*(i*29-256)**2],[i*29,337]],3));
           poly(gold,[[0,338],[512,338]],8);
           if(n===13){poly(pine,[[132,391],[385,391],[341,426],[177,426]]);poly(rose,[[274,202],[362,378],[275,381]]);poly(light,[[260,242],[167,381],[260,381]]);
             strokes(63,i=>{const x=512*hash(85,i),y=512*hash(17,i);poly('#fffad363',[[x,y],[x-8,y+32]],1.2)})}
         }
         if(n===11)strokes(8,i=>{const x=83+i*53,y=126+93*sin(i*1.11);
            fill(i%2?light:pine,()=>{g.moveTo(x-61,y-23);g.quadraticCurveTo(x-14,y-19,x,y+9);g.quadraticCurveTo(x+22,y-21,x+53,y-24);g.quadraticCurveTo(x+23,y-2,x,y+16);g.quadraticCurveTo(x-22,y-1,x-61,y-23)})});
         if(n===12)for(const s of [-1,1]){const x=252+s*87;fill(s>0?rose:light,()=>{g.moveTo(x-33,146);g.lineTo(x+33,146);g.bezierCurveTo(x+7,264,x+131,212,x+51,382);g.lineTo(x-51,382);g.bezierCurveTo(x-131,212,x-7,264,x-33,146)})}
         if(n===15)strokes(3,j=>{const r=231-j*27;fill(['#a09b91','#827364','#21383f'][j],()=>{g.moveTo(-1,0);g.lineTo(513,0);g.lineTo(513,513);g.lineTo(256+r,513);
            for(let i=0;i<=60;i++){const a=i*PI/60,R=r*(1+.08*sin(a*7+j)+.043*cos(a*17));g.lineTo(256+R*cos(a),403-R*1.41*sin(a))}
            g.lineTo(256-r,513);g.lineTo(-1,513)})})
       }
       strokes(small?91:1800,j=>{g.fillStyle=j%2?'#fffde716':'#18332216';g.fillRect(hash(n,j)*512,hash(44,j)*512,1,2+hash(61,j)*4)})
   }
   function print(m,n,x,y,z,w,circle=false,a=0){
     const art=R8.printOn(m.parent,plate(n),x,y,z,w,w,a,false);
     art.material.emissiveMap=art.material.map;art.material.emissive.setHex(0x49453b);
     if(circle){
       art.geometry.dispose();art.geometry=new T.CircleGeometry(w/2,56);art.geometry.parameters.width=w
     }
   }
   function shelf(m,x,y,z,form,turn=0){
     const [w,h,k]=[[1.233,2.481,5],[1.37,1.361,3],[1.043,1.81,3],[1.002,2.903,6],[1.694,2.242,5],[1.61,1.278,3]][form];
     fit(m,'山海 · 书匣 '+form,x,y,z,q=>{
       bookrack(q,0,0,0,w,h,64+form,k===3);
       pad(q,0,h-.038,0,w+.099,.55,.083,.038,form%2?oak:teak);
       q.panel(0,h-.047,.232,w+.051,.025,.041,ivory,lamp);
       q.panel(0,.041,.21,w,.04,.046,brass,bronze)
     },turn);
     return [w,h]
   }
   function arch(q,x,y,z,r,rz,sag,depth,c,s){
     const pt=(u,v,d)=>[x+(r+v)*cos(u*PI),y+(rz+v)*sin(u*PI),z+d];
     for(const d of [0,depth])sweep(q,26,(t,v)=>pt(t,v,d),0,sag,c,s);
     for(const h of [0,sag])sweep(q,26,(t,d)=>pt(t,h,d),0,depth,c,s)
   }
   // Width stays inside the former stack. The section ranges from a
   // low cabinet below a picture window to a full-height kiln opening.
   function wall(m,v,x,z){
     const {n,y}=v,[C,D,E]=plan45[n],p=group('山海 · 题墙 '+(n+1),m.parent,x,y,z),q=local(m,p,x,y,z);
     const [u,r,left,right]=[
       [0,0],[0,0],[-.56,.878,3,4],[.44,.968,4,3],[0,1.069,0,0],[.323,1.112,0,2],
       [-.44,1.015,3,4],[.294,.921,0,2],[0,1,1,1],[-.548,.894,2,4],[0,.884,2,2],
       [.585,.864,4,3],[0,.917,3,3],[-.34,.92,2,4],[.392,1.011,4,3],[0,.972,2,2],[.556,.843,4,3]
     ][n];
     const dark=[4,5,12,15].includes(n),circle=[4,5,7,11,16].includes(n),f=dark?ivory:C;
     const centre=1.845+([2,9,13].includes(n)?-.216:n===12?.099:0);
     if([2,5,8,9,11,14].includes(n)){
       const stilt=n===9;
       for(let j=-2;j<=2;j++){
         const X=j*1.103;
         if(stilt)for(let a of [-1,1])q.pole([X,.03,a*.322],[X,.478,a*.311],.062,teak,walnut,9);
         else pad(q,X,0,0,.257,.724,.477,.105,j%2?C:teak);
         if(j!==2)metal(q,[X,.072,.263],[X+1.104,.443,.263],.013)
       }
       pad(q,0,.437,0,5.372,.791,.027,.068,ivory,lamp)
     }else if(n===4||n===12||n===15){
       pad(q,0,.008,0,5.371,.711,.432,.098,C,n===4?walnut:tile);
       for(let j=-13;j<=13;j++){
          const xx=.197*j;
          q.disc(xx,.218,.357,.045,.396,n===4?brass:n===12?0xbc7044:0xab9b84,n===4?bronze:stone,7)
       }
       pad(q,0,.407,0,5.437,.797,.053,.095,brass,bronze)
     }else{
       pad(q,0,0,0,5.43,.826,.139,.102,sepia);
       pad(q,0,.138,0,5.423,.828,.039,.101,brass,bronze);
       pad(q,0,.173,0,5.411,.796,.288,.089,C);
       for(let i=-2;i<=2;i++){
          q.panel(1.029*i,.309,.398,1.009,.26,.037,i%2?C:teak,walnut);
          metal(q,[1.029*i-.091,.338,.435],[1.029*i+.091,.338,.435],.015)
       }
     }
     pad(q,0,.456,0,5.484,.858,.072,.079,oak);
     const cut=dark?3.339:n===7?3.442:n===13?3.138:2.979;
     pad(q,u,.52,-.174,2*r+.345,.221,cut-.52,.083,dark?C:n===9?D:lightAsh,dark?walnut:stone);
     const tall=n===12||n===3||n===7;
     if(tall){
       const h=n===12?1.952:2.214;
       arch(q,u,h,-.059,r+.059,.913,.146,.35,n===12?0xaa573a:teak,n===12?tile:walnut);
       arch(q,u,h,.239,r+.044,.904,.027,.056,creme,lamp);
       for(const s of [-1,1])q.panel(u+s*(r+.132),(.524+h)/2,.115,.147,h-.524,.344,n===12?0xb26242:teak,n===12?tile:walnut);
       if(n===12)for(let k=0;k<17;k++){
          const a=(k+.5)*PI/17;
          q.panel((r+.135)*cos(a),h+.988*sin(a),.298,.177,.145,.022,k%3?0xbb7452:0x9b472f,tile,0,[0,0,a-PI/2])
       }
     }
     if(circle){
       for(let j=0;j<3;j++)q.hoop(u,centre,.083+j*.026,r+.019+j*.054,j===1?.022:.035,[brass,pearl,C][j],[bronze,lamp,walnut][j],'z',44);
       if(n===4||n===5)for(let k=0;k<20;k++){
          const t=k*PI/10;
          q.pole([u+(r+.124)*sin(t),centre+(r+.124)*cos(t),.128],[u+(r+.124)*sin(t),centre+(r+.124)*cos(t),.192],k%5?.018:.026,brass,bronze,8)
       }
       q.pole([u,centre,-.112],[u,centre,.074],r+.039,C,walnut,42)
     }else{
       q.panel(u,centre,-.009,2*r+.074,2*r+.084,.12,dark?brass:sepia,bronze);
       q.panel(u,centre,.044,2*r+.022,2*r+.022,.062,f,plain)
     }
     print(q,n,u,centre,.081,2*r,circle);
     for(const s of [-1,1]){
       const form=s<0?left:right,ww=[1.233,1.37,1.043,1.002,1.694,1.61][form];
       const l=u+s*(r+(tall?.249:n===15?.397:.178)+ww*.5);
       const side=s*(2.664-ww*.5),loc=s<0?max(side,l):min(side,l);
       const [W,H]=shelf(m,x+loc,y+.526,z+.073,form);
       if(H<2.41){
          if(n===8||n===10||n===15){
             for(let i=0;i<3;i++)bound(q,loc,.573+H+.053*i,.125,.457,i*.123,i===1?C:E);
          }else{
             const h=H+.573;
             pot(q,loc,h,.077,n===12?2:1,.236,E);if(n!==12)spray(q,loc,h+.242,.077,.366,10,n,D,n===16)
          }
       }
     }
     if(n===12){
       // Fired glaze samples sit on the spring line of the kiln opening.
       for(let i=-2;i<=2;i++){
         const a=.304*i,h=.092+.038*(2-abs(i));
         pot(q,a,.531,.236,i===0?2:i===1?1:0,h,[teal,ivory,0x7e4737,0xb89165,ivory][i+2],14)
       }
     }
     if(n===14||n===7){
       for(let i=0;i<11;i++){
         const t=PI*(i+.3)/11,x=u+(r+.18)*cos(t),h=2.18+sin(t)*1.04;
         const B=[x,h,.247];
         if(!i)metal(q,[u+r+.178,.491,.243],B,.022,C);
         if(i===10)metal(q,[u-r-.178,.491,.243],B,.022,C);
         if(i<10)metal(q,B,[u+(r+.18)*cos(t+PI/11),2.18+sin(t+PI/11)*1.04,.247],.022,C);
         for(let s of [-1,1])fold(q,B,[x+.227*s,h-.172+.081*cos(i),.347],.081,.146,i%2?C:D,linen,.134,6)
       }
     }
     if(n===15){
       for(let k=0;k<5;k++){
          const p=(t,d)=>{const a=t*PI,R=.927+.071*k+.053*cos(6*a)+.032*sin(15*a)+d;return [R*cos(a),1.683+R*1.104*sin(a),.122+k*.049]};
          sweep(q,44,p,0,.095,k%2?0x8d8273:0xb1a48e,stone);
          for(const s of [-1,1])q.panel(s*(.98+.073*k),1.1,.136+k*.048,.097,1.198,.099,k%2?0x786d61:0xb09f87,stone)
       }
     }
     if(n===9){
       for(let s of [-1,1]){
         q.panel(u+s*.56,2.859,.018,1.265,.07,.771,C,walnut,0,[0,0,-.446*s]);
         for(let i=0;i<7;i++)q.panel(u+s*(1.003+.027*i),1.639,.163,.036,1.878,.195,teak,walnut,0,[0,.45,0])
       }
     }
     if(n===8||n===10||n===11||n===6||n===2){
       const cable=n===8||n===10;
       for(let i=0;i<=16;i++){
          const x=(i-8)*.298,h=n===2?2.946+.362*cos(x*2.8):3.18-.358*cos(x*1.131);
          metal(q,[x,h,.247],[x,3.791,.247],.011,i%2?oak:brass);
          if(i<16){let k=x+.298;metal(q,[x,h,.247],[k,n===2?2.946+.362*cos(k*2.8):3.18-.358*cos(k*1.131),.247],cable?.027:.017)}
       }
     }
     if(!tall&&n!==9){
       pad(q,u,cut-.076,-.018,2*r+.478,.677,.104,.074,C);
       q.panel(u,cut-.093,.238,2*r+.321,.039,.079,ivory,lamp)
     }
     q.end();bodyAt(x,z,5.484,.873,y,y+3.463,'showcase')
   }
   // A folded sheet with a raised central vein. Scaled from reading lamp
   // petals to the two roof fans. Both edges return to the same stem.
   function fold(q,a,b,width,arch,c,mat,bank=0,N=9){
     const dx=b[0]-a[0],dz=b[2]-a[2],l=hypot(dx,dz)||1;
     const P=(u,s)=>{
       const f=sin(PI*u),w=s*width*pow(max(.0001,f),.757)*(1.166-.356*u);
       return [a[0]+dx*u+w*dz/l,L(a[1],b[1],u)+f*arch+w*bank-abs(w)*.347,a[2]+dz*u-w*dx/l]
     };
     for(const s of [-1,1])sweep(q,N,P,0,s,c,mat);
     return P
   }
   function drop(q,x,z,H,span,c,style=0){
     const h=H+span;
     metal(q,[x,H,z],[x,h,z],.009);
     q.disc(x,H+.024,z,.062,.063,brass,bronze,10);
     if(style===2){
       for(let j=0;j<6;j++){
         const a=j*PI/3;fold(q,[x,H,z],[x+.291*cos(a),H-.134,z+.291*sin(a)],.121,.051,j%2?c:ivory,linen,0,5)
       }
       q.bulb(x,H-.062,z,.093,.097,.093,chalk,lamp)
     }else if(style===1){
       spin(q,x,H,z,[[.034,0],[.068,-.02],[.146,-.12],[.14,-.27],[.077,-.37],[.013,-.389]],c,lamp,15);
       q.disc(x,H-.352,z,.098,.016,brass,bronze,15)
     }else{
       spin(q,x,H,z,[[.023,0],[.115,-.023],[.208,-.113],[.239,-.219],[.228,-.225],[.047,-.05]],c,glaze,17);
       q.disc(x,H-.201,z,.192,.025,chalk,lamp,15)
     }
   }
   // Each corridor has a designed ceiling section and a matching floor
   // inlay. No upright in the two-way route, no opaque screen to the bay.
   function spine(m,v){
      const {n,y}=v,[C,D,E]=plan45[n],h=v.h-.477,B=v.door-Z-1.77;
      const Q=group('山海 · 海廊 '+(n+1),m.parent,X,y,Z),q=local(m,Q,X,y,Z);
      const band=(t,r)=>[r,.009,-2.419+t*(B+2.446)];
      const reach=(t,f=0)=>1.455+.235*sin(PI*t)+.076*cos(t*PI*(n===6?7:3)+n*.84)+f;
      const deck=(t,s)=>band(t,s*reach(t));
      sweep(q,38,deck,-1,1,[4,5,8,10,13,15].includes(n)?D:n===6?0x729698:n===7?0xc6a477:0xc8b49c,linen);
      for(let s of [-1,1]){
         const edge=(t,k)=>[s*reach(t,k),.013,band(t,k)[2]];
         for(let j of [-.109,-.058,.033])sweep(q,38,edge,j,j+(j===-.109?.032:.014),j===-.109?C:brass,j===-.109?linen:bronze);
      }
      const sheets=[2,3,6,7,9,11,14,15,16].includes(n),span=B-.37;
      if(sheets){
         const count=n===3?8:n===6?6:n===11?11:n===15?9:7;
         for(let j=0;j<count;j++){
            const t=j/(count-1),s=j%2?-1:1,z=.459+t*(span-.79),sail=n===11||n===14||n===16;
            if(sail){
              const x=1.239*sin(j*2.501+n),H=2.747+.397*hash(n,j);
              metal(q,[x,h,z],[x,H,z],.008);
              for(const k of [-1,1]){
                 const w=n===11?.829:.765;
                 const a=[x,H,z],b=[x+k*w,H+(n===11?.289:.159),z-.34*k];
                 fold(q,a,b,n===11?.228:.321,n===11?.215:.152,n===11?ivory:n===14?(k===s?D:C):(s>0?ivory:D),linen,k*.24);
                 metal(q,a,b,.013)
              }
              q.bulb(x,H-.024,z,.097,.057,.163,ivory,lamp)
            }else{
              const peak=n===2?.496:n===6?.417:n===15?.658:n===7?.314:.217;
              const w=n===3?.17:n===7?.423:.341;
              const arc=(a,r)=>[4.232*(a-.5),3.44+peak*(sin(a*PI)-.84)+.093*cos(j+n)+r,
                z+.127*s*sin(PI*a)+a*(n===6?.629:n===2?.42*s:0)];
              const p=(t,d)=>{let P=arc(t,0);P[2]+=d;return P};
              const type=n===6?0xbcd7d9:n===15?(s>0?0x887f73:0xbbb0a1):j%3?oak:C;
              for(let d of [-w*.5,w*.5]){
                 const cut=(u,h)=>{let P=p(u,d);P[1]+=h;return P};
                 sweep(q,17,cut,-.132,0,type,walnut);
                 sweep(q,17,cut,-.148,-.132,n===6?0xb4e9ed:ivory,lamp)
              }
              for(let h of [0,-.148])sweep(q,17,(u,v)=>{let P=p(u,v);P[1]+=h;return P},-w*.5,w*.5,type,walnut);
              for(let i of [.081,.915]){const a=arc(i,0);metal(q,a,[a[0],h,a[2]],.013)}
              if(n===6)for(let a of [.121,.861]){
                 const p=arc(a,-.14),len=.254+hash(j,12+a)*.394;
                 metal(q,p,[p[0],p[1]-len,p[2]],.007);
                 q.bulb(p[0],p[1]-len,p[2],.056,.115,.056,ivory,lamp)
              }
            }
         }
      }else if(n===10||n===8||n===13){
         // Continuous cables land on the transverse head beams. Miniature
         // carriages use the same suspension curve as the two track lines.
         for(let i of [0,1])q.panel(0,h-.104,.105+i*span,4.456,.193,.159,C,walnut);
         for(let s of [-1,1]){
            const p=(u,d=0)=>[s*(n===13?1.456-.706*sin(u*PI):1.136)+d,3.695-(n===10?.794:.341)*sin(PI*u),.108+span*u];
            for(let k=0;k<22;k++){
               const a=p(k/22),b=p((k+1)/22);
               metal(q,a,b,n===10?.041:.017);
               if(n===10){
                  metal(q,[a[0],3.648,a[2]],a,.009);
                  if(k%2===1){const y=a[1]-.084;q.panel(0,y,a[2],2.399,.086,.091,teak,walnut);q.panel(0,y-.035,a[2],2.108,.047,.11,chalk,lamp)}
               }
            }
            if(n===10){
               q.panel(s*1.136,3.695,.104+span/2,.088,.16,span,teak,walnut)
            }else if(n===8){
               for(const t of [.193,.64]){
                  const [x,h,z]=p(t+.138*(s+1)*.5);
                  metal(q,[x,h,z],[x,h-.203,z],.021);
                  pad(q,x,h-.623,z,.664,.647,.206,.154,C);
                  pad(q,x,h-.417,z,.637,.633,.263,.163,sea,glaze);
                  pad(q,x,h-.166,z,.677,.66,.047,.173,ivory,stone);
                  for(const i of [-1,1])for(const j of [-1,1])metal(q,[x+.279*i,h-.424,z+.242*j],[x+.279*i,h-.161,z+.242*j],.018,brass);
                  q.disc(x,h-.634,z,.188,.027,pearl,lamp,13)
               }
            }else for(let j=0;j<6;j++){
               const [x,h,z]=p((j+.5)/6),a=[x,h-.681,z];
               metal(q,[x,h,z],a,.009);
               for(let d of [-1,1]){
                  const b=[x+d*.589,h-.377,z+.147];
                  fold(q,a,b,.247,.084,d===s?ivory:D,linen,.08*d)
               }
               q.disc(x,h-.695,z,.135,.026,creme,lamp,13)
            }
         }
      }else{
         for(let i=0;i<5;i++){
           const r=i%2?.687:1.341,x=i%2?-.479:.297,z=.649+(span-1.13)*i/4,H=3.253+.235*sin(i*2.38);
           curveBand(q,x,z,r-.052,r,H-.063,H,0,TAU,C,bronze,29);
           curveBand(q,x,z,r-.039,r-.011,H-.081,H-.061,0,TAU,ivory,lamp,28);
           for(let j=0;j<3;j++){
             const u=j*TAU/3;
             metal(q,[x+(r-.024)*sin(u),H,z-(r-.024)*cos(u)],[x+(r-.024)*sin(u),h,z-(r-.024)*cos(u)],.009)
           }
           if(n===5)for(let j=0;j<7;j++){
              const t=TAU*(j/7+.065*i);q.bulb(x+r*sin(t),H-.025,z-r*cos(t),.061,.061,.061,j%2?creme:D,lamp)
           }
           if(n===12)drop(q,x,z,H-.284,h-H+.284,i%2?C:E,0)
         }
      }
      // Wall-mounted reading ledges finish the inside faces of the two
      // curved cloth returns. Low enough to leave the distant view open.
      for(let s of [-1,1]){
        const u=s*(v.w<31&&s<0?1.586:1.961),z=s>0?.708:.382;
        pad(q,u,.009,z,.548,2.423,.151,.189,sepia);
        pad(q,u,.16,z,.513,2.405,.446,.178,C);
        pad(q,u,.604,z,.581,2.452,.061,.202,oak);
        for(let j of [-1,0,1]){
           const t=z+j*.747;
           if((j+n+(s>0?2:1))%3!==0){
              for(let k=0;k<2+(j===1?1:0);k++)bound(q,u,.666+.053*k,t,.337,PI/2+.096*k,k?D:E)
           }else{
              pot(q,u,.666,t,2,.209,ivory,14);spray(q,u,.844,t,.344,7,n+19*s,D,false)
           }
        }
        bodyAt(X+u,Z+z,.579,2.451,y,y+.947,'sideboard')
      }
      q.end()
   }
   function portal(m,v){
      const {n,y}=v;
      if(![2,5,6,8,10,13].includes(n))return;
      const [C,D,E]=plan45[n],back=n===5||n===8;
      const z=Z+(n===2?6.387:n===6?5.876:back?5.849:5.624),h=v.h-.47;
      const interval=n===10?2.235:2.393;
      for(const s of [-1,1]){
         const x=X+s*interval;
         if(n===6){
           // A pair of suspended glass falls and two curved, shallow wells.
           const R=.591;
           m.disc(x,y+.203,z,R,.406,C,stone,26);
           m.disc(x,y+.419,z,R+.014,.051,brass,bronze,26);
           m.disc(x,y+.449,z,R-.052,.021,sea,glaze,26);
           for(let i=0;i<3;i++)curveBand(m,x,z,.242+i*.126,.263+i*.126,y+.458,y+.466,0,TAU,ivory,lamp,22);
           for(let i=0;i<6;i++){
              const k=.827*i;
              const A=(t,u)=>{
                 const r=.331+.122*cos(5*t+k)+.023*u,a=k+1.37*t;
                 return [x+r*sin(a)+.092*u*cos(a),y+.461+2.821*t,z+r*cos(a)-.092*u*sin(a)]
              };
              sweep(m,18,A,-1,1,i%2?0x8dbeb9:0xc1d6cb,i%2?glaze:linen);
              sweep(m,18,A,.54,.64,ivory,lamp)
           }
           m.disc(x,y+3.31,z,.508,.124,teak,walnut,24);
           m.disc(x,y+3.244,z,.479,.032,ivory,lamp,24);
           for(let i of [-1,1])metal(m,[x+i*.32,y+3.34,z],[x+i*.32,y+h,z],.017);
           bodyAt(x,z,1.185,1.174,y,y+3.365,'display')
         }else if(n===5||n===8){
           if(s===1){
             const [w,H]=shelf(m,x,y,z,n===8?1:0);
             bodyAt(x,z,w+.08,.55,y,y+H+.052,'showcase');
             continue
           }
           const h=.926;
           spin(m,x,y,z,[[0,0],[.543,0],[.521,.075],[.367,.152],[.339,h-.136],[.509,h-.093],[.531,h],[0,h]],C,walnut,23);
           m.disc(x,y+h,z,.548,.065,brass,bronze,24);
           if(n===5){
             const r=y+1.78;
             for(let d of [-1,1]){
               m.pole([x+d*.413,y+h,z],[x+d*.752,r,z],.041,brass,bronze,9);
               m.pole([x+d*.741,r,z],[x+d*.521,r,z],.037,oak,bronze,10)
             }
             m.hoop(x,r,z,.717,.031,brass,bronze,'z',39);
             m.hoop(x,r,z,.576,.029,ivory,lamp,'x',38);
             m.hoop(x,r,z,.63,.033,E,bronze,'y',39);
             m.bulb(x,r,z,.244,.244,.244,teal,glaze);
             metal(m,[x,r-.572,z],[x,r+.572,z],.019);
             for(let i=0;i<12;i++)m.bulb(x+.713*sin(i*PI/6),r+.713*cos(i*PI/6),z,.046,.046,.046,ivory,lamp)
           }else{
             // A carriage is hung from a double-wheel traveller, with real
             // glazing, door seams and seats visible through the windows.
             for(const d of [-1,1]){
                m.pole([x+.405*d,y+.947,z],[x+.566*d,y+2.384,z],.041,teak,walnut,10);
                m.disc(x+.412*d,y+.981,z,.069,.063,brass,bronze,12)
             }
             metal(m,[x-.638,y+2.339,z],[x+.638,y+2.339,z],.029);
             for(let j of [-1,1])m.pole([x+j*.112,y+2.418,z-.054],[x+j*.112,y+2.418,z+.054],.078,ink,glaze,14);
             metal(m,[x-.122,y+2.418,z+.055],[x+.122,y+2.418,z+.055],.032);
             metal(m,[x,y+2.417,z+.055],[x,y+2.073,z],.023);
             pad(m,x,y+1.278,z,.831,.701,.248,.152,C);
             pad(m,x,y+1.516,z,.853,.728,.046,.149,brass,bronze);
             pad(m,x,y+2.014,z,.871,.774,.068,.163,ivory,stone);
             for(let s of [-1,1]){
               for(let j of [-1,0,1]){
                 const u=x+.269*j;
                 metal(m,[u,y+1.525,z+.347*s],[u,y+2.041,z+.294*s],.014,ink)
               }
               m.face([x-.277,y+1.555,z+.347*s],[x+.277,y+1.555,z+.347*s],[x+.277,y+2.014,z+.294*s],[x-.277,y+2.014,z+.294*s],0x85bfd4,lowE);
               m.face([x+.405*s,y+1.557,z-.237],[x+.405*s,y+1.557,z+.237],[x+.39*s,y+2.018,z+.193],[x+.39*s,y+2.018,z-.193],0x86b7cd,lowE);
               pad(m,x+s*.291,y+1.558,z,.193,.496,.117,.044,teak)
             }
             letters(m.parent,x,y+1.409,z+.357,'山 线   09','CABLE   /   LOG',.491)
           }
           bodyAt(x,z,n===5?1.536:1.102,1.141,y,y+2.493,'display')
         }else if(n===13&&s===1){
           // A usable seaside post box under a four-sided brass lantern.
           const red=0x994331;
           spin(m,x,y,z,[[0,.011],[.463,.011],[.464,.076],[.383,.146],[.357,.883],[.429,.99],
             [.43,1.568],[.481,1.585],[.456,1.667],[.236,1.765],[0,1.765]],red,walnut,27);
           for(let b of [.169,.987,1.563])m.disc(x,y+b,z,b>1?.471:b>.5?.441:.396,.039,brass,bronze,24);
           m.panel(x,y+1.351,z-.419,.576,.139,.068,brass,bronze);
           m.panel(x,y+1.344,z-.457,.505,.072,.022,ink,plain);
           m.panel(x,y+1.128,z-.412,.61,.216,.086,red,walnut);
           letters(m.parent,x,y+1.129,z-.46,'雨 港 邮 筒','MARINE   MAIL',.569,PI);
           for(let j of [-1,1])for(let k of [-1,1])metal(m,[x+j*.137,y+1.734,z+k*.137],[x+j*.137,y+2.218,z+k*.137],.011);
           spin(m,x,y+1.762,z,[[.034,0],[.119,.044],[.126,.313],[.087,.401],[0,.415]],ivory,lamp,18);
           spin(m,x,y+2.172,z,[[0,0],[.278,.027],[.143,.107],[.09,.178],[.011,.191]],teal,bronze,19);
           bodyAt(x,z,.958,.933,y,y+2.359,'display');
           spot(x,y,z-.957,1.124,'雨港 · 寄一张明信片',()=>Life9.service('post'))
         }else if(n===13){
           const U=x-.138,B=z-.669;
           pad(m,U,y,B,1.486,.746,.128,.186,sepia);
           pad(m,U,y+.123,B,1.397,.68,.796,.111,C);
           pad(m,U,y+.911,B,1.482,.743,.059,.104,oak);
           m.panel(U,y+1.618,B+.195,1.373,1.327,.083,sepia,walnut);
           for(let j=0;j<5;j++){
              const h=y+.989+j*.309;
              m.panel(U,h,B,1.438,.044,.548,teak,walnut);
              m.panel(U,h+.011,B-.266,1.419,.041,.024,brass,bronze);
              if(j!==4)for(let i=0;i<3;i++){
                const x=U+(i-1)*.451;
                const count=(i*3+j*7)%6+2;
                for(let k=0;k<count;k++)m.panel(x,h+.031+k*.019,B-.073,.345,.017,.229,k%3?ivory:0xd1c19e,linen,0,[0,.11*sin(i*17+k*3),0]);
                if((i+j)%3===0){
                   const z=B-.216,Y=h+.029+count*.019;
                   m.panel(x,Y+.083,z,.341,.196,.016,ivory,plain,0,[.193,0,0]);
                   m.face([x-.169,Y+.175,z+.003],[x+.169,Y+.175,z+.003],[x+.013,Y+.067,z-.019],[x-.013,Y+.067,z-.019],0xdfc19d,linen)
                }
              }
           }
           for(let j of [-1.5,-.5,.5,1.5])m.panel(U+j*.451,y+1.593,B,.036,1.251,.516,oak,walnut);
           m.panel(U,y+2.412,B,1.54,.364,.407,C,walnut);
           letters(m.parent,U,y+2.41,B-.212,'离 港  /  来 信','ISLAND  LETTERS',1.121,PI);
           bodyAt(U,B,1.508,.761,y,y+2.597,'showcase')
         }else{
           const shelfStyle=n===2?(s===1?0:2):1;
           const [w,H]=shelf(m,x,y,z,shelfStyle,PI);
           bodyAt(x,z,w+.079,.574,y,y+H+.051,'showcase');
           if(n===2){
              // Contour relief. Successive leaves recede into the mountain.
              for(let j=0;j<4;j++){
                 const ridge=(t,k)=>[x+(t-.5)*w,y+H+.045+k*(.383+.162*j)*(.397+.569*sin(PI*t)+.152*sin(10*t+j)),z-.19+j*.104];
                 sweep(m,20,ridge,0,1,[C,D,E,oak][j],j%2?stone:walnut)
              }
           }else if(n===10){
              const front=z-.804;
              pad(m,x,y+.003,front,1.364,.981,.103,.139,sepia);
              pad(m,x,y+.102,front,1.281,.956,.624,.109,C);
              pad(m,x,y+.718,front,1.356,1.024,.079,.141,oak);
              bodyAt(x,front,1.369,1.025,y,y+.872,'table');
              // An angled drawing board at the foot of each pier. The
              // brass straightedge and the scale stand clear of the book.
              folioStand(m,x,y+.797,front-.041,10,.859,.419,PI,C);
              for(let j of [-1,1]){
                 const u=x+j*.49;
                 metal(m,[u,y+.783,front-.324],[u,y+3.178,front-.324],.043,brass);
                 metal(m,[u,y+3.152,front-.324],[u,y+3.376,z],.032,brass);
                 metal(m,[u,y+.814,front-.334],[u,y+.814,front+.264],.016,E);
                 for(let i=0;i<4;i++)metal(m,[u,y+1.41+i*.348,front-.32],[u,y+1.491+i*.348,z],.014)
              }
              m.panel(x,y+1.655,front-.324,.991,.278,.079,teak,walnut);
              letters(m.parent,x,y+1.655,front-.372,s<0?'拱 线':'桥 影','QINGCHUAN   /   XI',.769,PI);
              for(let j of [-1,1]){
                 const u=x+j*.39;
                 metal(m,[u,y+H,z],[u,y+3.435,z],.037);
                 for(let i=1;i<=5;i++)metal(m,[u,y+2.713+i*.132,z],[x-s*(.407+i*.257),y+2.582,z],.012)
              }
           }
         }
      }
      if(n===10){
         m.panel(X,y+2.579,z,5.381,.098,.236,C,walnut);
         m.panel(X,y+2.525,z,5.219,.026,.074,ivory,lamp);
         arch(m,X,y+2.579,z-.078,1.566,.584,.069,.159,brass,bronze);
         bodyAt(X,z,5.377,.229,y+2.495,y+2.639,'beam')
      }
      const path=(t,d)=>[X+(.989+d)*cos(t*TAU),y+.016,z-1.587+(.989+d)*sin(t*TAU)];
      if(n===2||n===5){
         for(let d of [-.02,.046])sweep(m,54,path,d,d+.018,C,linen);
         for(let i=0;i<16;i++){
            const a=i/16,k=path(a,i%2?-.126:-.397),l=path(a,-.059);
            m.face(path(a-.009,-.174),k,path(a+.009,-.174),l,i%4?brass:ivory,bronze)
         }
      }else if(n===6){
         for(let k=0;k<8;k++){
           const river=(t,w)=>[X+(k-3.5)*.171+.379*sin(t*8+.057*k)+w,y+.016,Z+1.99+5.116*t];
           sweep(m,34,river,0,k%3?.012:.036,k%3?ivory:brass,linen)
         }
      }else if(n===10||n===8){
         for(let j=0;j<8;j++)for(const s of [-1,1]){
           const p=(t,d)=>[X+s*(1.652-.484*t),y+.016,Z+2.48+j*.583+.29*t+d];
           sweep(m,1,p,0,.039,j%4?ivory:C,linen)
         }
      }else{
         for(let k of [-1,1])for(let i=0;i<15;i++){
           const b=(u,d)=>[X+k*(1.232+.23*u),y+.016,Z+2.947+i*.298+u*.413+d];
           sweep(m,1,b,0,.119,i%2?ivory:0xa44533,linen)
         }
      }
   }
   function bay(m,v,x,z){
      const {n,y}=v,[C,D,E]=plan45[n],curved=[2,4,6,9].includes(n),width=n===4?.63:.589;
      // The point on the aisle stays at the old curved booth. A low
      // reading back gives the seated camera room to pan on both sides.
      if(curved){
         const r=n===6?1.396:1.31;
         const edge=(u,h,d)=>[x-h*cos(u),y+d,z-h*sin(u)];
         for(const [A,B,a,b,c,mat] of [[1.054,1.727,.006,.304,C,walnut],[1.034,1.74,.302,.347,brass,bronze],
            [1.047,1.722,.345,.489,D,linen],[1.576,1.757,.484,.886,C,linen],[1.563,1.764,.881,.922,oak,walnut]]){
            curveBand(m,x,z,A,B,y+a,y+b,-PI/2-r,-PI/2+r,c,mat,26)
         }
         for(let i=-3;i<=3;i++){
            const t=2*r*i/7,p=edge(t,1.376,.92);
            bodyAt(p[0],p[2],.665,.762,y,p[1],'banquette',(PI/2-t)/rad);
            const d=edge(t,1.551,.663);
            m.panel(d[0],d[1],d[2],.549,.346,.104,i===2?E:D,linen,.043,[-.094,PI/2-t,0])
         }
      }else{
         chair(m,x-1.284,y,z,PI/2,n===3?0:2,C);
         const hand=n===7||n===8?1:-1;
         chair(m,x+.118,y,z+1.254*hand,hand>0?PI+.14:-.14,1,D);
         pad(m,x-1.186,y+.007,z-1.126*hand,.674,.626,.579,.201,C);
         pad(m,x-1.186,y+.581,z-1.126*hand,.709,.661,.064,.207,oak);
         for(let i=0;i<3;i++)bound(m,x-1.186,y+.646+i*.054,z-1.126*hand,.414,i*.129,i===1?E:teak);
         bodyAt(x-1.186,z-1.126*hand,.672,.647,y,y+.79,'stand')
      }
      table(m,x,y,z,width,.678);
      bodyAt(x,z,width*1.911,width*1.911,y,y+.718,'table');
      folioStand(m,x,y+.679,z,n,n===6?.716:.646,n===4?.416:.254,-PI/2,C);
      drop(m,x,z,y+2.721,v.h-3.145,curved?E:C,curved?1:2);
      spot(x+1.247,y,z+cos(PI/2)*1.247,1.472,'靠窗共读 · 入座',()=>takeSeat(x-(curved?1.313:1.284),y,z,PI/2,note[2][n]))
   }
   function window(m,v){
      const {n,y,door}=v,[C,D,E]=plan45[n],x=X+.347,small=door-Z<9.1,z=door-(small?.657:1.669);
      const long=[3,6,10,13,16].includes(n),pair=[4,5,8,11,15].includes(n);
      if(pair){
        for(let s of [-1,1])chair(m,x+s*.868,y,z-.106,-s*.108,n===8?0:n===11?1:2,s>0?D:C);
        table(m,x,y,z-.137,.368,.608);bound(m,x,.608,z-.137,.353,.14,E);
        bodyAt(x,z-.137,.722,.722,y,y+.678,'table')
      }else{
        const w=long?4.253:2.866;
        pad(m,x,y+.012,z-.125,w-.189,.667,.255,.217,C);
        pad(m,x,y+.265,z-.125,w,.753,.039,.253,brass,bronze);
        for(let i=0;i<(long?4:2);i++){
           const d=w/(long?4:2),u=x-w/2+d*(.5+i);
           pad(m,u,y+.304,z-.125,d-.016,.744,.178,.166,i===1&&long?C:D,linen);
           if(long||i===1){
             m.panel(u,y+.583,z-.396,d-.026,.508,.164,i===1?D:C,linen,.057,[-.121,0,0]);
             m.panel(u,y+.816,z-.43,d-.017,.039,.179,oak,walnut)
           }
        }
        bodyAt(x,z-.133,w,.778,y,y+.85,'banquette')
      }
      for(const s of [-1,1]){
        const u=x+s*(long?2.577:1.94);
        const h=n===7||n===14?.584:s===1?.628:.934;
        spin(m,u,y,z-.136,[[.008,0],[.291,0],[.318,.056],[.221,.17],[.176,h-.241],[.299,h-.082],[.307,h],[.002,h]],C,walnut,21);
        m.disc(u,y+h-.044,z-.136,.309,.028,brass,bronze,20);
        if((n+s)%3===0){
          pot(m,u,y+h,z-.136,1,.31,E);spray(m,u,y+h+.329,z-.136,.419,9,n,D,true)
        }else for(let j=0;j<3;j++)bound(m,u,y+h+j*.053,z-.136,.359,.13*j,j%2?E:D);
        bodyAt(u,z-.136,.628,.628,y,y+h+.166,'stand')
      }
      spot(x,y,z-1.439,1.522,'临窗观海 · '+note[2][n],()=>takeSeat(x-(pair?.868:0),y,z-.034,PI,note[2][n]));
      // Restore the existing frame and jamb contact at each setback.
      const span=2*min(5.91,v.w*.5-v.r-abs(v.x-x)-.308);
      m.panel(x,y+3.665,door-.539,span,.302,.986,lightAsh,walnut);
      m.panel(x,y+3.488,door-.965,span-.123,.04,.094,chalk,lamp);
      for(const d of [-1,1]){
        const u=x+d*span*.461;
        m.panel(u,y+1.954,door-.467,.157,3.87,.311,teak,walnut);
        m.panel(u,y+1.93,door-.628,.027,3.838,.024,creme,lamp);
        bodyAt(u,door-.467,.164,.327,y,y+3.812,'post')
      }
      if(!small)weave(m,2,x,y,z-.738,5.282,2.067,0);
      if([2,6,13].includes(n)){
        const H=y+2.415,R=.989;
        for(let s of [-1,1]){
           const U=x+s*3.079,P=z-.405;
           pad(m,U,y,P,.248,.309,H-y,.119,C);
           bodyAt(U,P,.247,.31,y,H+.1,'post');
           m.disc(U,H-.109,P,.177,.074,brass,bronze,16)
        }
        arch(m,x,H,z-.516,3.021,R,.134,.254,teak,walnut);
        arch(m,x,H,z-.535,2.993,R-.026,.027,.091,ivory,lamp);

      }
   }
   function lounge45(m,x,y,z,n,label,arrangement){
      const [C,D,E]=plan45[n],W=arrangement===2?1.44:1.22;

      const r=arrangement===2?.556:.61;
      const coords=arrangement===2?[[-W,.042,1.5],[W,.138,-1.511],[.06,-1.189,.04]]:
         arrangement===0?[[-.271,-W,.178],[.973,.813,-2.283]]:[[.457,-W,-.364],[-.85,.949,2.409]];
      const [i,j]=coords[0];let k=0;
      for(const [u,b,a] of coords)chair(m,x+u,y,z+b,a,(n+k++)%3,k===1?D:C);
      dial(m,x,y+.002,z,1.946,1.82,.005,n%2?0xb7a98e:D,linen,36);
      table(m,x,y+.007,z,r,.598);coffee(m,x+.249,y+.605,z+.143,.171);
      bound(m,x-.148,y+.605,z-.061,.397,-.29,E);bound(m,x-.174,y+.658,z-.043,.318,-.347,C);
      bodyAt(x,z,r*2,r*2,y,y+.772,'table');
      const theta=Math.atan2(-i,j);
      spot(x,y,z+2.231,1.78,label,()=>takeSeat(x+i,y,z+j,theta,label))
   }
   function floor(m,v){
      const {y,n}=v,{type,left,right,z1,z2,view,archive,salon}=plan(2,n);
      const title=note[2][n],back=v.z-v.d/2,WL=v.x-v.w/2,WR=v.x+v.w/2;
      const [C,D,E,k]=plan45[n];
      wall(m,v,left,Z-4.237);
      // A strip of cane with a titled, lit reveal on the blind side of
      // the lift. The shallow return stays inside the west wall recess.
      const u=X-2.529,b=Z-5.194;
      for(let i=0;i<13;i++){
        const z=b+(i-6)*.181;
        m.panel(u,y+1.879,z,.073,3.641,.122,i%3?teak:C,walnut);
        if(i===0||i===12)m.panel(u-.048,y+1.828,z,.026,3.406,.024,ivory,lamp)
      }
      m.panel(u-.064,y+1.741,b,.096,.616,1.933,C,walnut);
      m.panel(u-.119,y+1.741,b,.019,.543,1.839,brass,bronze);
      m.panel(u-.132,y+1.741,b,.014,.519,1.809,C,walnut);
      letters(m.parent,u-.143,y+1.743,b,editions103[n][0],'ISLE   BOOKS    /    '+(n+1),1.582,-PI/2);
      bodyAt(u-.057,b,.184,2.321,y,y+3.69,'picture');
      if(archive||[2,4,6,9,12,14].includes(n))readingWall(m,2,n,right,y,Z-4.237,5.558);
      else if(salon||n===7||n===8)niche(m,2,right,y,Z-4.237);
      else cases(m,2,n,right,y,Z-4.237);
      for(const s of [-1,1]){
         const x=s<0?left:right,b=s<0?z1:z2,side=s<0?WL:WR;
         const wing=x+s*3.224,zone=abs(wing-side),U=wing;
         if(s<0&&/林|草莓|信/.test(title)){
            if(zone>4.1)readingCove(m,v,U-1.351,Z+.157);
            else{
               forestDesk(m,2,v,max(U-1.068,WL+1.773),y,Z-.682-1.555);
               const p=group('山海 · 退台图画墙',m.parent,WL+.34,y,Z+.744,PI/2),q=model(p,false);
               framePrint(q,0,1.798,0,3.862,2,n);spotBar(q,0,.354,3.345,4.269);q.end();
               bodyAt(WL+.323,Z+.744,.198,4.064,y+.668,y+3.429,'picture')
            }
         }else if(s===1||n===5||n===11)screen(m,2,wing,y,salon||type===4&&s>0?Z+4.884:Z-.944,PI/2);
         else{
            const a=PI/2+[.162,0,-.083,.034][k%4],style=n===15?[2,1]:n===4?[1,2]:n===10?[0,2]:[1,0];
            for(let j=0;j<2;j++){
               const u=wing+(j?.078:-.11),p=Z-1.434+j*1.692,[w,h]=shelf(m,u,y,p,style[j],a);
               bodyAt(u,p,w+.069,.538,y,y+h+.053,'showcase',a/rad)
            }
         }
         if(zone>3.74){
            const xx=side-s*1.111;
            if(zone>5.12&&s<0)bank(m,2,n,xx,y,Z+1.16,-s*PI/2);
            else cases(m,2,n,xx,y,Z+1.4,-s*PI/2)
         }
         const B=back+2.086;
         if(s<0)curvedReturn(m,x,y,B,0,2);
         else if(archive)readingWall(m,2,n,x,y,B,5.011);
         else screen(m,2,x,y,B);
         m.panel(x,y+3.686,back+3.211,5.255,.131,.24,teak,walnut);
         m.panel(x,y+3.596,back+3.211,4.94,.052,.137,chalk,lamp);
         // Off-centre light clusters are tied to the reading plane.
         const count=s>0?2:k===7?5:k===5?1:k===1?3:2;
         for(let j=0;j<count;j++){
            const h=2.911+.195*sin(j*1.341+n*.826),r=(j-(count-1)*.5)*(count>3?.581:.884);
            const x0=x+r+(s<0&&count===1?.342:0),z=b-.478+.278*cos(j+n);
            drop(m,x0,z,y+h,v.h-.427-h,n===5?brass:j%2?E:C,[2,3,7,11,14,16].includes(n)?2:k===2?1:0)
         }
         if(archive&&s===1&&view-Z>5.89)for(let d of [-1,1]){
           const u=x+1.561*d;
           shelf(m,u,y,Z+4.294,1,PI);
           bodyAt(u,Z+4.294,1.405,.553,y,y+1.406,'showcase')
         }
      }
      bank(m,2,n,X,y,back+1.322);
      stationWing(m,2,v,left,right,z1,z2,view,type,archive,false);
      spine(m,v);portal(m,v);
      if(archive)lampBay(m,2,n,right,y,Z+2.427);
      main(m,v,left,z1);
      lounge45(m,right,y,z2,n,'窗边茶座 · '+title,[0,1,2,2,0,2,1,0,2,0,2,0,1,2,0,1,2][n]);
      stockBench(m,2,n,right,y,view,lots[2].key+'F'+(n+1)+'Window');
      if(salon||archive)lounge45(m,left,y,view-.235,n,'临海休息 · '+title+' · '+(n+1)+'F',n===11?2:n===13?0:1);
      else{
         for(let s of [-1,1])chair(m,left+1.298*s,y,view,-s*1.452,n%3,s>0?D:C);
         table(m,left,y,view,.577,.644);coffee(m,left+.144,y+.644,view+.046,.44);
         pot(m,left-.219,y+.644,view-.077,1,.241,E);
         bodyAt(left,view,1.148,1.148,y,y+.694,'table');
         spot(left,y,view+.989,1.85,'临海休息 · '+title,()=>takeSeat(left-1.298,y,view,PI/2,title))
      }
      for(let s of [-1,1]){
        const U=s>0?right:left,B=U+s*2.281;
        fit(m,'窗前灯 · '+s,U,y,view,q=>hangingArc(q,0,0,0,v.h-.482,1.548,s>0?teal:brass));
        fit(m,'山茶 · 栽植',B,y,view+1.807,q=>urn(q,0,0,0,1.114,verdigris,true));
        bodyAt(B,view+1.807,.882,.882,y,y+1.148,'vase')
      }
   }
   function entry(m,v){
     const {n,y}=v,H=y+v.h-.482;
     if(n===0){
       // The arrivals wall reads as an opened book as you cross the sill.
       for(let i=-2;i<=2;i++){
         const z=Z+9.47+i*.937,b=y+3.355+.183*cos(i*1.33);
         metal(m,[X,b,z],[X,H,z],.012);
         for(const s of [-1,1]){
           const a=[X,b,z],r=[X+1.95*s,b+.535+.14*i*s,z-.254];
           const P=fold(m,a,r,.583,.437,i%2?ivory:0x87b7ab,linen,.19*s,16);
           for(let j=0;j<12;j++)metal(m,P(j/12,0),P((j+1)/12,0),.014,brass);
           metal(m,r,[r[0],H,r[2]],.013)
         }
         m.bulb(X,b-.021,z,.164,.137,.251,ivory,lamp)
       }
       for(let s of [-1,1]){
          const u=X+2.377*s;
          for(let j=0;j<4;j++){
             const z=Z+8.14+j*.864;
             m.disc(u,y+.077,z,.06,.154,brass,bronze,10);
             metal(m,[u,y+.141,z],[u,y+3.62,z],.016);
             metal(m,[u,y+3.613,z],[u+s*.48,y+3.613,z],.017);
             bodyAt(u-s*.056,z,.143,.177,y,y+3.61,'post');
             for(let i=0;i<3;i++){
               let a=[u,y+.68+i*.761,z];
               fold(m,a,[u-.293*s,a[1]+.719,a[2]+.314],.118,.032,i===1?brass:teal,linen,s*.43)
             }
          }
       }
     }else{
       // Fans of folded stationery hang on the transfer level.
       for(let i=0;i<3;i++){
         const z=Z+8.42+i*1.466,Y=H-.533-.196*i;
         for(let j=-5;j<=5;j++){
            const x=X+j*.36;
            metal(m,[x,H,z],[x,Y+.12*sin(j),z],.008);
            fold(m,[x,Y+.12*sin(j),z],[x+j*.044,Y-.511+.135*cos(j*1.351),z+.746],.216,.11,
              j===0?claret:j%2?pearl:0x8fb5a6,linen,j%2?-.44:.43)
         }
         m.panel(X,Y-.054,z,3.748,.067,.072,brass,bronze)
       }
     }
   }
   function post(m,x,y,z){
      const cards=R8.signTexture(1344,576,g=>{
         for(let j=0;j<21;j++){
            g.save();g.translate((j%7)*192,Math.floor(j/7)*192);g.beginPath();g.rect(0,0,192,192);g.clip();
            g.scale(.375,.375);woodcut(2+j%15,g,512,512,true);g.restore()
         }
      },'山海 · 海岸邮局 21 张明信片');
      const uv=[],pos=[],ix=[];
      pad(m,x,y,z,6.446,.393,3.478,.143,0x214649);
      for(let i=0;i<3;i++){
         const h=y+.786+i*.79;
         m.panel(x,h,z+.341,6.209,.057,.413,teak,walnut);
         m.panel(x,h+.077,z+.522,6.137,.084,.027,brass,bronze);
         m.panel(x,h-.034,z+.496,6.115,.032,.048,ivory,lamp);
         for(let j=-3;j<=3;j++){
            const X=x+.852*j,b=pos.length/3;
            pad(m,X,h+.037,z+.315,.741,.148,.614,.017,pearl,plain);
            for(let v of [-1,1])for(let u of [-1,1]){
               pos.push(X+u*.276,h+.352+v*.276,z+.393);uv.push((3.5+j+u*.49)/7,(2.5-i+v*.49)/3)
            }
            ix.push(b,b+1,b+2,b+1,b+3,b+2);
            for(let b of [-1,1])m.panel(X+b*.313,h+.114,z+.481,.016,.137,.042,brass,bronze)
         }
      }
      const image=R8.printOn(m.parent,cards,x,y,z,6.08,2.31,0,false);
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      geo.setIndex(ix);geo.translate(-x,-y,-z);geo.computeVertexNormals();geo.parameters={width:6.08};image.geometry.dispose();image.geometry=geo;
      m.panel(x,y+3.253,z+.241,3.446,.581,.103,sepia,walnut);
      letters(m.parent,x,y+3.264,z+.302,'海 岸 邮 局','FIELD   POST    /    02',2.067);
      bodyAt(x,z+.134,6.44,.772,y,y+3.517,'showcase')
   }
   function terrace(m,x,y,z){
     // A floating-edge cabinet with a recessed slatted core. The old
     // journal, return position and independent tree edition are retained.
     const E=0x284d45;
     pad(m,x,y,z,2.837,1.031,.085,.454,sepia);
     pad(m,x,y+.079,z,2.916,1.061,.786,.462,E);
     for(let s of [-1,1])for(let j=0;j<7;j++){
        const a=j*.243;
        m.disc(x+s*(.931+.528*sin(a)),y+.486,z+.524*cos(a),.032,.746,oak,walnut,9)
     }
     pad(m,x,y+.846,z,3.153,1.206,.086,.419,brass,bronze);
     pad(m,x,y+.931,z,3.434,1.341,.09,.388,pearl,stone);
     pad(m,x,y+.891,z,3.171,1.224,.023,.417,creme,lamp);
     m.panel(x,y+.471,z+.532,1.792,.485,.052,sepia,walnut);
     letters(m.parent,x,y+.482,z+.563,'树 顶 的 信','THE   LAST   LETTER    /    18',1.417);
     folioStand(m,x+.075,y+1.021,z+.033,17,1.371,.511,-.264,E);
     for(let j=0;j<3;j++)bound(m,x+1.166,y+1.021+.053*j,z+.205,.481,.093*j,j===1?teak:E);
     const u=x+1.278;
     m.disc(u,y+1.06,z-.314,.171,.078,E,glaze,23);
     m.pipe([[u,y+1.079,z-.313],[u,y+1.766,z-.31],[u-.178,y+1.876,z-.295],[u-.231,y+1.807,z-.111]],.021,brass,bronze,7,19);
     spin(m,u-.231,y+1.808,z-.111,[[.04,0],[.114,-.038],[.209,-.116],[.193,-.124],[.056,-.036]],E,glaze,22);
     m.disc(u-.231,y+1.701,z-.111,.182,.013,ivory,lamp,22);
     bodyAt(x,z,3.376,1.315,y,y+1.237,'showcase')
   }
   function mid(q,x,y,z){
     // Only the silhouette remains above 65/74 m. No action or collision
     // is assigned to this distant copy of the front display.
     pad(q,x,y,z,2.916,1.061,.905,.413,0x284d45);
     pad(q,x,y+.894,z,3.316,1.283,.035,.383,creme,lamp);
     pad(q,x,y+.929,z,3.434,1.341,.092,.388,pearl,stone);
     q.panel(x+.075,y+1.247,z+.032,1.395,.108,.712,ivory,linen,0,[.511,-.264,0]);
     q.panel(x-1.273,y+1.086,z,.642,.131,.504,teal,walnut);
     for(let i=-1;i<=1;i++){
       const u=x-1.273+.146*i;
       const p=(t,s)=>[u+.128*s*sin(t*PI),y+1.145+t*(i?.411:.449),z+i*.094+.094*t];
       sweep(q,6,p,-1,1,i?0x5d8b6a:0x37614e,linen)
     }
     metal(q,[x+1.234,y+1.01,z-.28],[x+1.234,y+1.826,z-.28],.029);
     q.disc(x+1.164,y+1.793,z-.207,.211,.118,teal,bronze,11)
   }
   function roof(m,parts,v){
     const y=v.y,C=0x3f6255;
     // On the existing round boss, curved copper ribs support two leaves.
     // The flight collision uses the actual triangulation of the outer skin.
     const crown=tag('山海 · 翻向海的一页',v.x,y+6,v.z,1160,root,false);
     const center=v.x,z=v.z,Y=y+5.219;
     crown.disc(center,Y+.078,z,1.135,.237,C,bronze,32);
     crown.disc(center,Y+.205,z,.939,.113,brass,bronze,30);
     const brace=(a,b,r,c)=>{
       crown.pole(a,b,r,c,bronze,9);
       const p=k=>a.map((d,i)=>L(d,b[i],k/6));
       for(let j=0;j<6;j++){
          const u=p(j),v=p(j+1);
          railBody([u[0],u[2]],[v[0],v[2]],r*2,u[1]-r,v[1]+r,'beam')
       }
     };
     for(const s of [-1,1]){
       const sheet=Skins10.create(0,0,0,.084);
       const P=(u,t,down=0)=>{
         const a=2*t-1,r=sin(t*PI);
         return [center+s*(.064+u*(6.882+.471*r)),
           Y+.27+1.56*sin(PI*u*.791)+u*(.863+.96*r+.657*s*a)+.138*a*a-down,
           z+a*(3.094+1.172*u)+s*.573*u]
       };
       for(let i=0;i<18;i++)for(let j=0;j<12;j++){
          let a=i/18,b=(i+1)/18,t=j/12,d=(j+1)/12;
          const quad=[P(a,t),P(b,t),P(b,d),P(a,d)];
          crown.face(...quad,s<0?0xf0dcaa:0xe2d4ad,awning);sheet(...quad);
          for(let k of [0,12])if(j===(k?11:0)){
             const p=P(a,k/12),q=P(b,k/12);
             crown.face(p,q,P(b,k/12,.223),P(a,k/12,.223),C,bronze);
             metal(parts,p,q,.038);parts.pole(P(a,k/12,.146),P(b,k/12,.146),.022,ivory,lamp,6)
          }
          if(i===17){
             crown.face(P(b,t),P(b,d),P(b,d,.217),P(b,t,.217),C,bronze);
             metal(parts,P(b,t),P(b,d),.033)
          }
          if(j%3===0)metal(parts,P(a,t,.089),P(b,t,.089),.047,teak)
       }
       // Marquetry follows the actual page curvature. The west leaf
       // carries a fern, the east a small flock above contour lines.
       const inkOn=(u,t)=>P(u,t,-.039);
       for(const d of [.039,.934])sweep(crown,18,(r,w)=>inkOn(.041+r*.911,d+w),0,.018,brass,bronze);
       if(s===-1){
          const axis=t=>[.161+.617*t+.054*sin(5*t),.162+.637*t];
          const pos=(t,d)=>{const [u,b]=axis(t);return inkOn(u+d,b)};
          sweep(crown,24,pos,-.006,.005,C,walnut);
          for(let j=1;j<=12;j++)for(const k of [-1,1]){
             const t=j*.068+(k>0?.018:0),[u,v]=axis(t),len=.189*sin(t*PI)**.63+.054;
             const leaf=(a,d)=>inkOn(u+(k*.549+.316)*len*a+d,v+(-k*.476+.325)*len*a+.047*sin(PI*a)+d*k);
             sweep(crown,8,(a,b)=>leaf(a,b*.022*sin(a*PI)), -1,1,j%3?C:0x749267,walnut)
          }
       }else{
          for(let j=0;j<6;j++)sweep(crown,26,(t,r)=>inkOn(.091+.831*t,.183+.044*j+.041*sin(11*t+.242*j)+r),0,.012,j%2?teal:brass,bronze);
          for(let [u,t,k] of [[.38,.813,.146],[.586,.663,.107],[.251,.593,.101],[.731,.461,.074]]){
            for(const d of [-1,1]){
              const wing=(r,b)=>inkOn(u+d*k*r,t-k*(sin(r*PI*.718)*.62-.484*r+b*.211*(1-r)));
              sweep(crown,9,wing,0,1,d===1?teal:C,bronze)
            }
          }
       }
       for(let j=0;j<3;j++){
          const t=.241+j*.259,p=P(.629,t,.107),q=P(.814,t,.08);
          parts.pole(p,P(.629,t,.034),.104,brass,bronze,10);
          parts.pole(q,P(.814,t,.029),.074,C,bronze,10);
          brace([center+s*.79,Y+.133,z+1.91*(j-1)],p,.089,C);
          parts.disc(center+s*2.413,Y-.037,z+1.661*(j-1),.174,.081,brass,bronze,12);
          brace([center+s*2.413,Y-.038,z+1.661*(j-1)],q,.057,brass)
       }
     }
     for(let j=0;j<12;j++){
        const P=t=>[center,Y+.269+.138*(2*t-1)**2,z+(2*t-1)*3.094];
        crown.pole(P(j/12),P((j+1)/12),.094,brass,bronze,10)
     }
     crown.end();
     // A paper grove takes the edges of the two salons. The brass stem
     // and leaflets roll up beside the curtain, not across the view cone.
     for(const s of [-1,1]){
       const u=X+s*7.893,b=Z+5.118;
       pad(parts,u,y,b,.968,1.461,.459,.366,C);
       pad(parts,u,y+.451,b,.998,1.483,.061,.38,brass,bronze);
       pad(parts,u,y+.511,b,.883,1.377,.03,.357,sepia,plain);
       bodyAt(u,b,1.018,1.488,y,y+2.611,'planter');
       for(let j=0;j<6;j++){
         const t=j*1.748,R=[u+.134*cos(t),y+.531,b+.411*sin(t)],A=[u+.513*cos(t),y+1.712+.267*j,b+.598*sin(t)];
         parts.pole(R,A,.019,j%2?brass:C,bronze,7);
         for(let k=0;k<5;k++){
            const f=.287+.176*k,at=R.map((r,i)=>L(r,A[i],f)),a=k*2.3+t;
            fold(parts,at,[at[0]+.536*cos(a),at[1]+.449,at[2]+.519*sin(a)],.167,.119,[0x346756,0x7d985d,0x62957c,0x96af77][(k+j)%4],linen,.34,6)
         }
       }
       // The hanging birds all share a canopy beam. Gold folds catch
       // the sunset when seen from the book and from the outer balcony.
       const A=X+s*5.412,B=Z+4.533;
       for(let i=0;i<3;i++){
          const x=A+s*(i-1)*1.251,z=B+.127*cos(i*2),h=y+[2.509,2.801,2.457][i];
          metal(parts,[x,y+4.295,z],[x,h,z],.006);
          const c=i===1?0xd09a55:ivory;
          const P=(a,b,d)=>[x+a+.276*d,h+b,z+d];
          const head=P(.012,.154,.216),keel=P(0,-.064,-.089);
          for(const d of [-1,1]){
             const edge=P(.131*d,0,-.084),tip=P(.508*d,.248+.136*cos(i*2+d),-.177),ridge=P(.234*d,.183,.006);
             const tail=P(d*.144,.074,-.346);
             parts.face(P(0,.041,.019),ridge,tip,edge,c,linen);
             parts.face(P(0,.041,.019),edge,keel,head,creme,linen);
             parts.face(edge,tail,keel,P(0,.033,-.191),ivory,linen);
             metal(parts,P(0,.041,.019),ridge,.009);
             metal(parts,ridge,tip,.006)
          }
          parts.bulb(...head,.052,.046,.058,c,linen);
          parts.bulb(...keel,.082,.044,.069,ivory,lamp);
          metal(parts,head,P(.011,.149,.333),.012)
       }
     }
   }
   // Two commissioned cuts of the same pleated silk: an equatorial
   // chart and a cancelled letter. No text or crosshatch on a valance.
   function dye(g,key,ink,gilt){
      const circle=(x,y,r,w)=>{
         g.beginPath();g.arc(x,y,r,0,TAU);g.lineWidth=w;g.stroke()
      };
      if(key===5){
         g.strokeStyle=gilt;g.fillStyle=gilt;
         for(let j=0;j<122;j++){
            const x=512*hash(j,29),y=25+331*hash(j,768);
            g.beginPath();g.arc(x,y,.42+1.32*hash(j,219),0,TAU);g.fill()
         }
         for(let j of [54,106,112,162])circle(207,214,j,j===106?2.46:1);
         for(let i=0;i<48;i++){
            const t=TAU*i/48,h=i%6?117:125;
            g.beginPath();g.moveTo(207+112*cos(t),214+112*sin(t));g.lineTo(207+h*cos(t),214+h*sin(t));g.stroke()
         }
         g.lineWidth=1.55;
         for(const line of [[[38,117],[88,156],[151,142],[223,212],[277,199],[305,171],[341,219],[277,199]],[[186,342],[204,317],[181,267],[247,242],[279,298],[215,343]]]){
            g.beginPath();for(let [x,y] of line)g.lineTo(x,y);g.stroke();
            for(let [x,y] of line){g.beginPath();g.arc(x,y,3.39,0,TAU);g.fill()}
         }
      }else{
         g.strokeStyle=ink;g.fillStyle=ink;
         for(let j=0;j<6;j++){
           g.beginPath();for(let i=0;i<=90;i++)g.lineTo(i*5.71,247+j*7+9*sin(i*.151));g.stroke()
         }
         g.save();g.translate(247,182);g.rotate(-.194);
         for(let r of [73,78,109,113])circle(0,0,r,r===109?3:1.27);
         // The reverse side of the cloth is visible from the reading room.
         // A two-sided anchor seal replaces printed lettering here.
         g.lineWidth=6;circle(0,-43,11,6);
         g.beginPath();g.moveTo(0,-32);g.lineTo(0,48);g.moveTo(-23,-18);g.lineTo(23,-18);
         g.moveTo(-46,11);g.quadraticCurveTo(-29,43,0,49);g.quadraticCurveTo(29,43,46,11);g.stroke();
         for(let s of [-1,1]){
            g.beginPath();g.moveTo(s*48,3);g.lineTo(s*25,13);g.lineTo(s*48,25);g.fill()
         }
         for(let i=0;i<22;i++){g.rotate(TAU/22);g.fillRect(-2,-102,4,14)}
         g.restore()
      }
   }
   return {popUp,bank,window,floor,entry,post,terrace,roof,dye,mid,bay}
 })();

 function paperRooms103(m,v){
    const {x:X,z:Z}=lots[2],{n,y,top}=v;
    const {left,right,view}=plan(2,n),f=left-X,g=right-X,edge=view-Z;
    const h=top?3.549:n===0?4.921:n===1?4.266:3.42;
    const trim=0x765338,oak=0xc09968,lit=0xf4bf71,frost=0xf4e4c8,moss=0x355951;
    const theme=[3,0,3,1,4,4,0,2,0,3,1,0,2,4,3,4,2,3][n];
    const walls=[],facets=new Map();
    const parts=top?tag('山海 · 屋上书庭',X,y+2,Z,357,root,false):m;
    const rail=(a,b,width,H,kind='paperVeil103')=>{
       railBody([X+a[0],Z+a[1]],[X+b[0],Z+b[1]],width,y,y+H,kind)
    };
    const strip=(a,b,lo,hi,d,c,mat)=>{
       const [x,z]=a,[u,w]=b;
       parts.panel(X+(x+u)*.5,y+(lo+hi)*.5,Z+(z+w)*.5,hypot(u-x,w-z)+.012,hi-lo,d,c,mat,0,[0,Math.atan2(z-w,u-x),0])
    };
    function veil(path,pigment,H=h,open=0){
       const curve=new T.CatmullRomCurve3(path.map(p=>new V(p[0],0,p[1])));
       const point=t=>{const p=curve.getPoint(t);return [p.x,p.z]};
       const len=curve.getLength();
       const num=path.length===2?1:Math.ceil(len/.647);
       const A=point(0),B=point(1);
       const bottom=t=>open?2.287+(.654+.135*open)*Math.sqrt(Math.max(0,1-(2*t-1)**2)):.148;
       const brassTone=pigment%2===0?brass:oak;
       for(let i=0;i<num;i++){
          const a=point(i/num),b=point((i+1)/num);
          if(!open){
             strip(a,b,.012,.139,.252,trim,walnut);strip(a,b,.139,.183,.231,brassTone,bronze);
             strip(a,b,.19,.233,.146,lit,lamp);
             rail(a,b,.279,H)
          }else{
             const lo=Math.min(bottom(i/num),bottom((i+1)/num));
             railBody([X+a[0],Z+a[1]],[X+b[0],Z+b[1]],.214,y+lo-.056,y+H,'lintel')
          }
          strip(a,b,H-.114,H,.217,trim,walnut);
          strip(a,b,H-.129,H-.094,.229,lit,lamp)
       }
       for(const p of [A,B]){
          const x=X+p[0],z=Z+p[1];
          parts.disc(x,y+H*.5,z,.079,H,trim,walnut,12);
          parts.disc(x,y+.139,z,.108,.278,brass,bronze,12);
          parts.disc(x,y+H-.129,z,.098,.191,brass,bronze,12);
          if(open)bodyAt(x,z,.172,.172,y,y+H,'paperVeil103')
       }
       const faces=facets.get(pigment)||{xyz:[],ix:[],uv:[],rgb:[]};
       facets.set(pigment,faces);
       const pleats=Math.max(3,Math.round(len/.355)),cols=pleats*6;
       const start=faces.xyz.length/3;
       for(let i=0;i<=cols;i++){
          const u=i/cols,[x,z]=point(u),tangent=curve.getTangent(u);
          for(let k=0;k<=3;k++){
             const t=k/3,phase=TAU*u*pleats+.147*sin(13*u+4*t);
             const offset=.061*sin(phase)*(.792+.208*(1-t))+.011*sin(2*phase);
             const tint=.884+.109*cos(phase)+.005*sin(t*4);
             const lo=bottom(u)+.013*sin(phase);
             faces.xyz.push(X+x+offset*tangent.z,y+L(lo,H-.093,t),Z+z-offset*tangent.x);
             // Cut a valance from the top of a full drop. One metre of cloth
             // keeps the same printed height on the arch as on its returns.
             const texV=open?1-(H-.093-lo)*(1-t)/(H-.241):t;
             faces.uv.push(u,texV);faces.rgb.push(tint,tint,tint);
             if(k&&i){
               const p=start+i*4+k;
               faces.ix.push(p-5,p-1,p,p-5,p,p-4)
             }
          }
       }
       const hemSteps=open?24:0;
       for(let i=1;i<=hemSteps;i++){
          const a=(i-1)/hemSteps,b=i/hemSteps;
          const [u,r]=point(a),[j,k]=point(b);
          if(open)parts.pole([X+u,y+bottom(a),Z+r],[X+j,y+bottom(b),Z+k],.036,brassTone,bronze,8)
       }
       walls.push({start:A,end:B,length:len,opening:!!open,height:H})
    }
    const lampAt=(u,w,start,stop,size,tint=0xffd699)=>{
       const x=X+u,z=Z+w;
       parts.disc(x,y+(start+stop)/2,z,.009,start-stop,brass,bronze,6);
       spin(parts,x,y+stop,z,[[.094*size,0],[.63*size,-.018],[.98*size,-.096],[size,-.261],[.813*size,-.336],[.229*size,-.394]],tint,lamp,18);
       for(let h of [-.117,-.242])parts.hoop(x,y+stop+h,z,size+.006,.008,teak,walnut,'y',18)
    };
    const boothLabel=(x,z,name,en,w,H,a=0)=>{
       const A=X+x,B=Z+z;
       parts.panel(A,y+H,B,w+.084,w*.271+.077,.087,brass,bronze,0,[0,a,0]);
       letters(parts.parent,A+.054*sin(a),y+H,B+.054*cos(a),name,en,w,a)
    };
    if(top){
       // The west side of the roof is only ten metres deep. Two tall
       // curved curtains enclose each salon on three sides, leaving its
       // opening on the seaward terrace. The service aisle is separate.
       for(let s of [-1,1]){
          const r=s<0?1:3;
          veil([[s*2.432,3.108],[s*2.253,2.14],[s*2.208,.381],[s*2.462,-1.089],
                [s*3.251,-1.536],[s*5.17,-1.648],[s*7.032,-1.541],[s*7.841,-.82]],r,3.51);
          veil([[s*2.432,3.108],[s*3.009,3.535],[s*3.534,3.711]],r,3.51);
          veil([[s*7.397,4.084],[s*8.224,3.943],[s*8.55,3.091],[s*8.55,1.951]],r,3.51);
          veil([[s*3.534,3.711],[s*7.397,4.084]],r,3.51,1);
          for(let j=0;j<8;j++){
             const u=s*(2.748+j*.737);
             parts.panel(X+u,y+3.462,Z+1.179,.088,.107,5.772,teak,walnut);
             if(j===0||j===7)parts.panel(X+u,y+3.394,Z+1.179,.044,.024,5.69,lit,lamp)
          }
          for(let j=0;j<3;j++)lampAt(s*(4.627+.71*j),1.433+(j-1)*.083,3.47,2.889+.155*cos(j*2.54),.233+j*.039);
          boothLabel(s*2.183,1.253,s<0?'岩间 · 慢读':'潮声 · 对谈',s<0?'QUIET  LIBRARY':'TEA  ROOM',1.855,1.741,-s*PI/2);
          // A full-height textile screen between the kitchen and the
          // outward-facing handrail. Warm wall lamps mark the returns.
          veil([[s*2.345,-8.836],[s*2.376,-10.146],[s*3.184,-10.827],[s*5.114,-10.889],[s*7.421,-10.702]],s<0?0:2,3.242);
          for(const u of [3.51,7.544]){
             parts.disc(X+s*u,y+3.642,Z-1.214,.021,1.304,oak,bronze,8);
             parts.disc(X+s*u,y+4.192,Z-1.214,.072,.158,brass,bronze,12)
          }
          const width=s===1?5.728:4.006;

          // Screen-edged planters leave the central route and telescope clear.
          const run=s===1?12.634:-6.559;
          round(parts,X+run,y,Z-12.481,width,.945,.461,.394,trim,walnut,4);
          round(parts,X+run,y+.46,Z-12.481,width,.941,.046,.384,brass,bronze,4);
          round(parts,X+run,y+.494,Z-12.481,width-.103,.862,.021,.381,0x453321,plain,4);
          for(let j=0;j<9;j++)spray(parts,X+run+(j-4)*width*.102,y+.508,Z-12.481,.622+hash(j,312)*.321,11,j+98,0x467261,false);
          bodyAt(X+run,Z-12.481,width,.945,y,y+1.014,'planter')
       }
       // Central lantern and a pitched, timber-lined arcade. The glass
       // lanterns hang off a continuous upper crossbeam, above head height.
       for(let k=0;k<6;k++){
          const w=-1.297+k*.9;
          strip([-2.301,w],[2.301,w],3.257,3.417,.135,trim,walnut);
          if(k%2===0){
             strip([-2.215,w],[2.215,w],3.236,3.266,.054,lit,lamp);
             lampAt(0,w,3.283,2.953,.31)
          }
       }
       for(const s of [-1,1]){
          strip([s*1.292,-2.719],[s*1.292,7.801],.004,.014,.086,oak,bronze);
          strip([s*1.347,-2.719],[s*1.347,7.808],.009,.019,.014,creme,lamp)
       }
       // The east projection is a separate window-reading room with
       // a pulled-back fan screen, independent of the two tea bays.
       veil([[10.493,3.07],[10.213,2.424],[10.219,-.063],[10.556,-2.009],[11.483,-2.783],[13.827,-2.938]],4,3.106);
       veil([[12.655,4.406],[14.203,4.616],[15.409,3.56],[15.866,2.813]],0,2.497);
       for(const s of [-1,1]){
          // Inlaid timber collars, calico valance, and roof band remain
          // visible in flight even when individual book spines are culled.
          for(let j=0;j<13;j++){
             const u=3.33+(j-6)*1.362,z=-2.76+s*8.512;
             parts.panel(X+u,y+4.611,Z+z,1.346,.336,.128,j%4===0?moss:trim,walnut);
             parts.panel(X+u,y+4.447,Z+z,.719,.026,.151,lit,lamp)
          }
       }
       const radial=t=>[X+3.33+3.206*cos(t),Z-2.76+3.206*sin(t)];
       for(let j=0;j<48;j++){
          const a=j*TAU/48,b=(j+1)*TAU/48;
          const [u,z]=radial(a),[w,v]=radial(b);
          parts.pole([u,y+5.194,z],[w,y+5.194,v],.045,brass,bronze,6);
          if(j%3===0)parts.pole([u,y+5.193,z],[X+3.33,y+5.28,Z-2.76],.019,j%6?brass:oak,bronze,6)
       }
    }else if(n<2){
       for(const s of [-1,1]){
         // Entry, shop and café each have their own door. Sight lines
         // alternate so a visitor turns a corner before seeing a whole bay.
         veil([[s*2.863,12.413],[s*2.831,10.652],[s*2.64,8.213],[s*2.973,7.058],[s*3.495,6.857],[s*4.65,6.742]],s<0?3:1,h);
         veil([[s*3.414,4.447],[s*3.361,3.613],[s*3.341,2.74]],s<0?0:4,h);
         veil([[s*9.621,12.457],[s*10.068,11.394],[s*10.043,8.937],[s*9.686,6.167],[s*8.869,5.957]],s<0?1:3,h);
         veil([[s*2.884,12.413],[s*9.621,12.457]],s<0?1:3,h,2);
         boothLabel(s*5.872,12.623,s<0?'纸上远行':'环岛书礼',s<0?'FIELD  NOTES':'ISLAND  COLLECTION',2.488,3.714);
         veil([[s*10.356,-1.477],[s*10.404,-3.875],[s*9.954,-5.868],[s*9.964,-7.869],[s*9.164,-8.765]],s<0?4:0,h-.456);
         veil([[s*18.848,-4.483],[s*16.859,-4.173],[s*14.079,-4.298],[s*13.486,-3.786]],s<0?3:2,h-.848);
         veil([[s*18.748,4.987],[s*16.541,5.157],[s*14.522,5.156],[s*13.377,4.768]],s<0?2:0,h-.939);
         veil([[s*2.685,-8.618],[s*4.365,-9.06],[s*6.728,-9.026],[s*7.615,-9.431]],s<0?1:0,h-.639);
         for(let j of [0,1])lampAt(s*(2.271+j*6.39),13.663,h+.371,h-1.352,.312)
       }
       veil([[-2.848,12.543],[2.85,12.543]],0,h,2);
       for(let j=-4;j<=4;j++){
          strip([j*.507,12.652],[j*.507,15.529],h-.173,h-.041,.083,teak,walnut);
          if(!(j%2))strip([j*.507,12.652],[j*.507,15.529],h-.2,h-.172,.029,lit,lamp)
       }
    }else{
       // The lift remains legible from its landing, but not every studio
       // is visible from it. Respect the setbacks of all four floor plates.
       for(const s of [-1,1]){
          const x=s<0?-f:g,short=s<0&&v.w<31,viewZ=Z+edge;
          const side=s<0?X-v.x+v.w/2:v.x-X+v.w/2;
          const b=short?2.308:2.692,crest=(n+s+3)%4;
          const start=-2.605+.227*crest,stop=2.442+.351*((n+(s<0?3:0))%4);
          const key=s<0?(n===5?5:n===13?6:theme):(theme+2)%5;
          const H=h-.15*(crest%3);
          const door=s<0?Math.min(3.343,x-2.547):3.944;
          veil([[s*door,stop],[s*b,stop-.38],[s*(b-.192),1.189],[s*(b-.25),-.723],[s*b,start]],key,H);
          // The pendant valance spans a real opening between departments.
          if(!short){
            const back=s*(x+2.524),front=s*(x-2.524);
            const zDoor=3.57+.098*((n+3)%3);
            veil([[front,zDoor],[back,zDoor]],key,3.279,1)
          }
          const end=Math.min(9.82,side-1.131),p=s<0?-.232:.422;
          const A=s*3.29,B=s*4.49;
          veil([[A,-10.501-p],[B,-9.034],[s*6.186,-8.801+.163*crest],[s*Math.min(7.69,side-1.936),-9.07]],(key+2)%5,H-.232);
          // Outer quiet alcoves have a separate light-scattering return,
          // and expose the glazed edge from a reading chair, never an aisle.
          if(side>13.12){
             const loc=side-1.887;
             veil([[s*loc,-5.308],[s*(loc-1.733),-5.614],[s*(loc-3.917),-5.308]],(key+1)%5,H-.541);
             if(v.door-Z>10.01){
               const pos=v.door-Z-6.313;
               veil([[s*(side-1.581),pos],[s*(side-3.483),pos+.139],[s*(side-5.377),pos+.091]],(key+3)%5,H-.441)
             }
          }
          if(crest%2===0){
            const u=Math.max(1.88,b-.773);
            parts.pole([X+s*b,y+H-.071,Z+.741],[X+s*u,y+H-.071,Z+.741],.029,brass,bronze,6);
            lampAt(s*u,.741,H,2.834,.21)
          }
       }
       const full=v.door-Z;
       if(full>11.41){
          const a=full-4.209;
          for(let s of [-1,1]){
             veil([[s*2.141,a+1.432],[s*2.144,a+.225],[s*2.47,a-.575],[s*3.864,a-.797]],(n+1)%5,h-.35)
          }
       }
    }
    for(const [key,bag] of facets){
       const geo=new T.BufferGeometry();
       geo.setAttribute('position',new T.Float32BufferAttribute(bag.xyz,3));
       geo.setAttribute('uv',new T.Float32BufferAttribute(bag.uv,2));
       geo.setAttribute('color',new T.Float32BufferAttribute(bag.rgb,3));
       geo.setIndex(bag.ix);geo.computeVertexNormals();geo.computeBoundingSphere();
       draw(parts.parent,geo,paperSilk103(key),'山海 · 纤维幕墙 '+(n+1),false)
    }
    v.paperWalls103=walls;
    if(top)paperCorner45.roof(m,parts,v);else if(n<2)paperCorner45.entry(m,v);
    if(top)parts.end()
 }
 // The Mast | working exhibits. A floor number selects the actual object,
 // its two viewing angles and a companion specimen on the seaward side.
 const sailItems103=(()=>{
   const cream=0xf6e8c9,pine=0x2a6660,navy=0x1d4659,honey=0xd59552,coral=0xd36443,
     sky=0x88b8bd,bone=0xd6b585,clay=0xa65133,steel=0xacb2a6,leaf=0x68885a,seaInk=0x194f60,
     indigo=0x284b7c,rope=0xe0be88,glass=R8.softGlass,metal=R8.brushed;
   // Title, wide view, close view, focus height, preferred elevation.
   const guide=[
     ['值班船钟','铜钟悬在两根柚木立柱之间，钟舌下接一段编绳。','靠近看钟口的双道凸缘和绳尾的绳结。',.51,.26],
     ['连桥剖面','高低三座屋顶之间，二层步廊悬在街道上方。','顺着桥面，两边有遮阳肋，中央留出天光。',.39,.43],
     ['云瀑地形沙盘','层叠的山体向海面降低，白色水线穿过鞍部。','沿索道架看去，两只车厢正在水谷上方交会。',.36,.52],
     ['黄铜分规与海图','分规张开的两脚跨过水道，沿等深线找出最窄处。','图边的罗盘有十六个方向，北针用朱红色标出。',.21,.85],
     ['海鸟风向标','海鸟展开双翼，下方的箭羽和箭头分列轴心两侧。','把视线降低，看看上弯的翼尖和重叠的羽片。',.55,.3],
     ['石径路线板','红线绕开山坡，沿途三支路标分别指向不同方向。','看手绘路线上的转折点，再与木牌上的地名对照。',.31,.6],
     ['潮线木雕','三条木带从同一片基座上升起，在浪尖分开。','从侧面看木带的翻转，金边沿着曲面连续延伸。',.42,.33],
     ['浅礁标本','树枝状珊瑚和扇珊瑚之间有一条黑鳍小鱼。','近看分叉和浅色生长尖，再找鱼身上的三条白带。',.43,.32],
     ['透光茶灯','暖光透过扇折灯纸，落在盖碗和茶盅之间。','看茶盖的圈钮，留出的小缝正好可以倾茶。',.32,.42],
     ['岬角测绘台','灯塔立在测绘板旁，斜板上压着同一座塔的轮廓图。','看尺边刻线，量出灯室和平台之间的一小段距离。',.32,.53],
     ['潮滩拼色扇','七片布样从铆钉处扇开，按潮水退去后的颜色排列。','每段布边都留了几道散纱，能看到相邻两色的搭接。',.22,.71],
     ['行旅装帧架','书页立在榫接书托上，旁边是三册线装小志。','抬高视角，看书口的装订线与书脊的系带。',.36,.39],
     ['海风织机','两道经轴之间绷着棉线，一支船形梭停在织口。','看纬线从一根经线下方穿过，又从下一根上方浮起。',.31,.61],
     ['瓶中回航','玻璃瓶枕在两片木托上，里面藏着一只双帆小船。','从瓶颈看进船舱，帆尖恰好避开弧形瓶壁。',.33,.25],
     ['山茶叶谱','鲜叶和压平的叶片摆在同一面采色板上。','顺着中脉看两侧细脉，叶背的颜色比叶面浅。',.33,.53],
     ['黄道仪','倾斜的轴穿过蓝色星球，外侧铜圈标出不同天球平面。','从环缝间看星球，浅色小斑点和环上的刻度彼此分开。',.58,.29],
     ['临崖客舍剖模','两片折屋面错开，架空长廊通往临海露台。','从开口一侧能看到楼梯、立柱和屋檐的出挑。',.33,.33],
     ['船肋工装','一截木制龙骨架在胎架上，横肋向船首逐渐收窄。','一边已经铺板，另一边还能看见肋骨如何连到龙骨。',.37,.31],
     ['邮务天平','铜盘由三根链条吊起，横梁的两端各压着一份邮件。','桌边的封蜡和戳柄配成一套，寄信请用本桌的邮局入口。',.41,.29],
     ['琉璃光样','六片弧顶玻璃嵌在发光槽里，透明层与磨砂层交替。','从玻璃侧边看，厚边折出一圈更深的海绿色。',.45,.27],
     ['潮标灯浮','红白塔标从水线升起，旁边的量水尺有长短两种刻线。','塔顶的护栏绕过灯室，刻尺的零点落在水面上。',.5,.31],
     ['昼夜餐桌','餐盒、气泡饮和莓果蛋糕在同一张实物餐桌上。','灯下的折巾与餐具留出了上菜的位置。选购请看桌前价签。',.19,.47],
     ['岛链折页图册','山岬、内湾和外岛印在一张连续折页上。','看航线如何跨过折痕，向右延伸到离岸的小岛。',.35,.46],
     ['白羽书写台','一支长羽笔斜插墨瓶，纸角压着一枚封蜡。','羽片在笔杆两边分开，末端留下笔尖的切口。',.29,.48],
     ['潮边白鹭','细腿白鹭站在一丛水草旁，引颈看向浅滩。','从侧面看弯曲的颈、收拢的飞羽和分开的趾爪。',.4,.26],
     ['潮池观察盘','湿岩围出一小片水面，海星和扇贝藏在里面。','浅橙色的海星有五条腕，贝壳上的肋纹从铰合处放射。',.21,.7],
     ['晨雾滴茶架','上壶、滤斗和承茶瓶依次排在木架上。','茶汤聚在下瓶，滤斗尖正对细颈瓶口。',.49,.28],
     ['蓝染晾架','靛蓝布从木杆上垂下，布面留着层叠的鱼鳞纹。','白色弧线沿布褶起伏。旁边的竹夹还夹着一片试染布。',.42,.31],
     ['月下双体帆船','两条细长船体由横梁相接，弧帆上留了一弯浅月。','绕到舷侧，透过横梁看双船体之间的水道。',.814,.25],
     ['风笛号游艇','敞开的后甲板接入驾驶舱，流线形顶篷向前收窄。','看挡风玻璃和柚木甲板，舷窗沿着船身逐扇排开。',.38,.29],
     ['帆角与滑车','帆角用三层补强布包住铜眼，拉索穿过木滑车。','近看缝线如何向三边展开，再循着绳路找到轮槽。',.41,.37],
     ['湾岸街区模型','高低楼群让出内港，步行桥把两片街区接在一起。','沿着低矮的连廊看过去，桥下仍留有行船的空隙。',.32,.54],
     ['远航六分仪','弧形刻度盘、摆臂和小望远镜排在航海日志旁。','沿着摆臂找到下端的游标。小船模型标出这一页的起航方向。',.37,.37],
     ['镜湖立体书','书页展开，两岸和一座拱桥从湖面升起。','从桥孔望过去，纸页中央的谷折恰好穿过倒影。',.29,.41],
     ['青竹茶席','竹节茶则、侧把壶、小盏沿着茶盘摆开。','手柄与出水口成角度，竹帘下方露出接水盘的边缘。',.23,.45],
     ['天幕测风庭','三只迎风杯围着主轴转动，旁边悬着带条纹的风向袋。','看杯口的朝向和风袋的收口。它们展示结构，不提供实时风速。',.57,.26]
   ];
   const sheets=new Map();
   function print(kind){
     if(sheets.has(kind))return sheets.get(kind);
     const tex=R8.signTexture(768,384,(g,w,h)=>{
       const ink='#174959',water='#87bfb9',sand='#f8ebcf',red='#b65339',land='#b5c292';
       const line=(c,k,fn,fill=false)=>{g.strokeStyle=g.fillStyle=c;g.lineWidth=k;g.beginPath();fn();if(fill)g.fill();else g.stroke()};
       const circle=(x,y,r,c,k=1)=>line(c,k,()=>g.arc(x,y,r,0,TAU),!k);
       const txt=(s,x,y,k,c=ink)=>{g.fillStyle=c;g.font='500 '+k+'px Georgia,"Songti SC",serif';g.fillText(s,x,y)};
       const path=(pts,c,k=2)=>line(c,k,()=>pts.forEach(p=>g.lineTo(...p)));
       g.fillStyle=sand;g.fillRect(0,0,w,h);
       for(let i=0;i<25;i++)path([[i*32,0],[i*32,h]],'#94794b35',1);
       for(let i=0;i<13;i++)path([[0,i*32],[w,i*32]],'#94794b35',1);
       if(kind==='灯塔'){
         const edge=[[177,294],[253,208],[293,208],[323,101],[377,101],[404,208],[491,208],[581,288]];
         path(edge,ink,5);
         for(let x of [311,390])path([[x,104],[x,57],[350,31]],ink,5);
         for(let i=0;i<6;i++)path([[312+i*15,57],[312+i*15,97]],ink,2);
         for(let i of [57,95,106])path([[295,i],[406,i]],ink,4);
         for(let i=0;i<4;i++)g.fillRect(346,114+i*22,8,14);
         for(let i=0;i<6;i++)path([[103,289+i*7],[183,284+i*7],[245,297+i*6],[507,291+i*7],[685,297+i*7]],water,3);
         for(let y of [31,101,208,291])path([[405,y],[630,y],[628,y-5]],red);
         path([[621,31],[621,291]],red);
         txt('北岬   /   灯室立面',27,51,25)
       }else if(kind==='信笺'){
         g.strokeStyle=red;g.lineWidth=2;g.strokeRect(602,28,133,99);
         circle(661,76,33,red,3);
         txt('双 莓',631,86,24,red);
         txt('见信如晤',49,82,36);
         txt('今天海风很轻，船帆刚刚张开。',55,165,31);
         txt('到岸时，灯塔已经亮了。',55,219,31);
         txt('岚湾里　／　白羽',415,313,27,red)
       }else if(kind==='星盘'){
         g.fillStyle='#193555';g.fillRect(0,0,w,h);
         for(let j=0;j<7;j++)circle(384,182,29+j*35,'#a2b3c6',1);
         for(let j=0;j<220;j++)circle(20+hash(j,11)*735,14+hash(j,74)*348,hash(45,j)*1.6+.6,sand,0);
         for(let j=0;j<6;j++)path(Array.from({length:7},(_,k)=>[37+k*102+hash(j,k)*66,21+j*53+hash(k,j)*71]),'#f2d895',1.4);
         txt('星湾　/　星图习作',25,50,24,sand)
       }else if(kind==='叶色'){
         txt('山茶　/　叶色采集册',42,53,31);
         for(let i=0;i<6;i++){
            const c=['#8f9d48','#b8bb63','#627e39','#73a173','#3c6a43','#254e3b'][i];
            const X=82+i*118;
            g.save();g.translate(X,236);g.rotate(.19*sin(i*6.74));
            line(c,1,()=>{g.moveTo(0,0);g.bezierCurveTo(-64,-49,-34,-133,0,-155);g.bezierCurveTo(39,-107,45,-48,0,0)},true);
            path([[0,7],[0,-153]],sand);
            for(let j=0;j<6;j++)path([[-22,-42-j*15],[0,-24-j*15],[22,-42-j*15]],sand,1.3);
            g.restore();g.fillStyle=c;g.fillRect(X-36,267,82,44);txt('0'+(i+1),X-11,348,22)
         }
       }else{
         const offset=kind==='远航'?111:kind==='岛链'?48:kind==='石径'?17:0;
         g.fillStyle='#98c8bf97';g.fillRect(0,0,w,h);
         for(let k=0;k<4;k++){
            const X=108+k*174,Y=185+69*sin(2.1*k+offset);
            for(let j=7;j>=0;j--){
               const island=()=>{for(let i=0;i<=72;i++){
                  const a=TAU*i/72,R=44+10*cos(4*a+k)+11*sin(3*a+offset)+j*4.7;
                  g.lineTo(X+R*cos(a),Y+R*1.39*sin(a))
               }g.closePath()};
               if(j===3||j===1)line(j===3?sand:land,1,island,true);
               line(j===3?ink:'#4a8179',j===3?2.2:1,island)
            }
         }
         const route=[[54,307],[183,218],[293,116],[431,188],[573,102],[693,239]];
         path(route,red,3);for(const [x,y] of route)circle(x,y,6,red,0);
         txt(kind+'　/　双莓群岛',26,47,25);
         txt('北',678,50,22);
         for(let r of [23,31])circle(690,89,r,ink,2);
         path([[663,89],[717,89]],ink);path([[690,118],[690,54]],red,3);
         for(let i=0;i<20;i++)path([[39+i*12,361],[39+i*12,361-(i%5?6:14)]],ink,2)
       }
       g.strokeStyle='#956a36';g.lineWidth=2;g.strokeRect(7,7,754,370)
     },'风帆 · '+kind);
     sheets.set(kind,tex);return tex
   }
   function sheet(q,kind,x,y,z,w,h,a=0,pitch=-PI/2){
      return R8.printOn(q.parent,print(kind),x,y,z,w,h,a,false,pitch)
   }
   // A group mounted on a pin is also used for the demonstration motion.
   function part(q,name,x,y,z,make,angle=0,s=1){
      const g=group('风帆实作 · '+name,q.parent,x,y,z,angle),p=model(g,false);
      g.scale.setScalar(s);make(p);p.end();return g
   }
   function board(q,x,y,z,w,d,c=teak){
      round(q,x,y,z,w,d,.055,.059,c,walnut,3);
      round(q,x,y+.055,z,w-.038,d-.038,.012,.048,honey,bronze,3);
      round(q,x,y+.067,z,w-.061,d-.061,.018,.048,cream,linen,3)
   }
   function arrow(q,a,b,r,c=brass){q.pole(a,b,r,c,bronze,7)}
   function coil(q,x,y,z,r,n,wire,c=rope){
      q.pipe(Array.from({length:n*14+1},(_,i)=>{
         const a=i*TAU/14,R=r-.015*i/14;
         return [x+R*cos(a),y+wire+.006*i/14,z+.718*R*sin(a)]
      }),wire,c,linen,5,n*18)
   }
   function compass(q,x,y,z,r){
      q.disc(x,y+.029,z,r,.058,brass,bronze,36);
      q.disc(x,y+.062,z,r*.913,.014,navy,glaze,36);
      for(let i=0;i<32;i++){
        const a=TAU*i/32,s=sin(a),c=cos(a),p=(u,v)=>[x+r*(u*s+v*c),y+.071,z+r*(-u*c+v*s)];
        q.face(p(.89,.011),p(.89,-.011),p(i%4?.78:.691,-.011),p(i%4?.78:.691,.011),cream,plain);
        if(!(i%2))q.face(p(.047,0),p(.16,.058),p(i%4?.327:i%8?.513:.746,0),p(.16,-.058),i?cream:coral,plain)
      }
      q.disc(x,y+.085,z,.029,.029,honey,bronze,12)
   }
   function atlas(q,f){
     board(q,0,0,0,2.136,.985,navy);
     if(f===3){
       q.panel(0,.091,0,2.022,.011,.88,sky,glaze);
       const H=(x,z)=>.119+.609*Math.exp(-3.875*((x+.293)**2+(z+.146)**2))+
          .322*Math.exp(-8.52*((x-.572)**2+(z+.196)**2))-.215*(z+.19)-.133*Math.exp(-120*x*x);
       const p=(j,k)=>{const x=j/17,z=k*.079;return [x,max(.099,H(x,z)),z]};
       for(let i=-17;i<17;i++)for(let j=-5;j<5;j++){
          const pt=p(i,j),h=pt[1],c=h>.61?cream:h>.44?0x9ca875:h>.31?leaf:h>.198?0x557e5d:h>.132?0xb9af88:sky;
          q.face(pt,p(i,j+1),p(i+1,j+1),p(i+1,j),color(c,.86+.07*((h*63|0)%3)),stone);
          if(j===4||j===-5){
             const a=p(i,j===4?5:-5),b=p(i+1,j===4?5:-5);
             q.face(a,b,[b[0],.095,b[2]],[a[0],.095,a[2]],0xb59362,walnut)
          }
          if(i===-17||i===16){
             const a=p(i<0?-17:17,j),b=p(i<0?-17:17,j+1);
             q.face(a,b,[b[0],.095,b[2]],[a[0],.095,a[2]],teak,walnut)
          }
       }
       for(let s of [-1,0,1])q.pipe(Array.from({length:11},(_,i)=>{
          const p=(i-5)*.079;return [s*.012,max(.101,H(0,p))+.014,p]
       }),.011,s?0x80bcc3:pearl,glaze,5,22);
       const line=[[-.722,.803,-.116],[-.233,.931,-.116],[.723,.678,-.116]];
       for(let a of line){const [x,h,z]=a;arrow(q,[x,H(x,z)-.042,z],a,.016);q.panel(x,h,z,.066,.048,.062,navy,bronze)}
       for(let i=0;i<2;i++){
          const a=line[i],b=line[i+1],X=L(a[0],b[0],.45),Y=L(a[1],b[1],.45);
          arrow(q,a,b,.006,ink);arrow(q,[X,Y,-.116],[X,Y-.066,-.116],.008,ink);
          q.panel(X,Y-.097,-.116,.103,.085,.096,coral,walnut,.014);
          q.panel(X,Y-.083,-.116,.106,.037,.099,navy,glaze)
       }
     }else{
       sheet(q,f===6?'石径':'海图',0,.087,0,2.028,.877);
       if(f===6){
          q.disc(-.472,.123,0,.161,.064,wood,walnut,18);
          q.disc(-.472,.587,0,.037,.88,wood,walnut,12);
          for(let j=0;j<3;j++){
             const s=j===1?-1:1,x=-.472+.179*s,h=.477+.192*j;
             q.panel(x,h,.062,.742,.169,.057,[pine,navy,clay][j],walnut);
             q.face([x+s*.369,h-.084,.083],[x+s*.512,h,.083],[x+s*.369,h+.084,.083],[x+s*.369,h+.084,.083],rope,bronze);
             letters(q.parent,x,h,.094,['云 瀑','石 径','山 巅'][j],['FALLS','PATH','PEAK'][j],.645)
          }
          compass(q,.492,.09,.152,.235)
       }else{
          compass(q,.614,.09,-.085,.321);
          for(let s of [-1,1]){
             const B=[-.349+.414*s,.094,.169];
             arrow(q,[-.349,.606,0],B,.023);
             arrow(q,[-.349+.354*s,.166,.145],B,.011,ink)
          }
          q.pole([-.349,.606,-.061],[-.349,.606,.078],.064,honey,bronze,18);
          q.pole([-.349,.606,.078],[-.349,.606,.102],.032,navy,metal,14);
          arrow(q,[-.532,.381,.078],[-.162,.381,.078],.01);
          for(let j=0;j<=17;j++)q.panel(-.91+j*.062,.098,.332,.006,.009,.027+.025*(j%5===0),navy,plain)
       }
     }
   }
   function pennant(q,x,y,z,w,c){
      const p=(u,v)=>[x+u*w,y+v*w*.342*(1-u*.951)-.061*sin(PI*u),z+w*.084*sin(u*PI*3)];
      for(let i=0;i<12;i++)q.face(p(i/12,0),p(i/12,1),p((i+1)/12,1),p((i+1)/12,0),i<3?cream:c,linen)
   }
   function gull(q){
      // Each wing is a lofted section, with separate raked outer feathers.
      q.bulb(0,0,0,.11,.121,.294,pearl,plain,[-.17,0,0]);
      q.bulb(0,.096,.239,.098,.092,.112,cream,plain);
      q.pole([0,.077,.309],[0,.043,.444],.026,honey,plain,7);
      for(let s of [-1,1]){
         q.bulb(.082*s,.109,.277,.014,.014,.014,ink,plain);
         const p=(u,k)=>[s*(.066+.916*u),.263*sin(u*3.51)+.158*u*u-k*.049*sin(u*PI),.1-.382*u*u-.276*k*(1-.65*u)];
         for(let i=0;i<16;i++)q.face(p(i/16,0),p(i/16,1),p((i+1)/16,1),p((i+1)/16,0),i>12?navy:pearl,plain);
         for(let i=0;i<10;i++){
            const u=.22+.067*i,a=p(u,.94),b=p(u+.061,.94);
            q.face(a,b,[b[0]+.048*s,b[1]-.055,b[2]-.137],[a[0]+.047*s,a[1]-.043,a[2]-.083],i>7?navy:0xcedbd4,plain)
         }
         q.face([0,0,-.132],[s*.12,.01,-.182],[s*.174,.091,-.45],[0,.065,-.396],pearl,plain)
      }
   }
   function weather(q,f){
      compass(q,0,0,0,.443);q.disc(0,.177,0,.109,.186,teak,walnut,18);
      q.disc(0,.507,0,.025,.888,brass,bronze,12);
      if(f===5){
         const vane=part(q,'翼标',0,.728,0,p=>{
            arrow(p,[0,0,-.47],[0,0,.47],.015);
            p.face([0,0,.512],[.12,0,.394],[-.12,0,.394],[-.12,0,.394],coral,bronze);
            p.face([0,0,-.491],[0,.12,-.47],[0,.075,-.297],[0,0,-.259],coral,bronze);
            part(p,'鸥翼',0,.217,0,gull)
         });return t=>vane.rotation.y=.41*sin(t*1.35)
      }
      q.disc(0,1.016,0,.054,.163,navy,bronze,16);
      const rotor=part(q,'风杯',0,1.038,0,p=>{
         for(let i=0;i<3;i++){
            const a=i*TAU/3,u=cos(a),v=sin(a);
            arrow(p,[0,0,0],[.324*u,0,.324*v],.015);
            const point=(b,k)=>[u*(.386+.133*cos(b)*cos(k))+.133*v*sin(k),.133*sin(b)*cos(k),v*(.386+.133*cos(b)*cos(k))-.133*u*sin(k)];
            for(let j=0;j<14;j++)for(let k=0;k<6;k++){
               const b=j*TAU/14,r=b+TAU/14,d=k*PI/12;
               p.face(point(b,d),point(r,d),point(r,d+PI/12),point(b,d+PI/12),i?cream:coral,metal)
            }
         }
      });
      arrow(q,[-.836,0,0],[-.836,1.138,0],.018);
      q.hoop(-.788,.883,0,.147,.012,brass,bronze,'x',25);
      const pt=(u,v)=>[-.78+.805*u,.883+.142*cos(v)*(1-.77*u)-.293*u*u,.142*sin(v)*(1-.77*u)+.044*sin(u*6)];
      for(let j=0;j<12;j++)for(let k=0;k<15;k++){
         const a=j*TAU/12,b=a+TAU/12;
         q.face(pt(k/15,a),pt(k/15,b),pt((k+1)/15,b),pt((k+1)/15,a),k%6<3?coral:cream,linen)
      }
      return t=>rotor.rotation.y=t*1.341
   }
   function rig(q,f){
      if(f===1){
         for(let s of [-1,1]){
            q.panel(s*.416,.057,0,.167,.114,.559,wood,walnut);
            arrow(q,[s*.416,.098,0],[s*.416,1.153,0],.036);
            q.disc(.416*s,.172,0,.072,.144,navy,bronze,12)
         }
         q.panel(0,1.154,0,1.167,.092,.128,wood,walnut);
         spin(q,0,.527,0,[[.369,0],[.378,.035],[.304,.077],[.243,.21],[.224,.404],[.164,.483],[.049,.534],[.036,.602],[0,.602]],0xe5ac5f,bronze,36);
         for(let r of [.021,.062])q.hoop(0,.517+r,0,.374-r*.57,.01,honey,bronze,'y',29);
         const clapper=part(q,'钟舌',0,.884,0,p=>{
            p.disc(0,-.228,0,.019,.456,brass,bronze,9);
            p.pipe([[0,-.46,0],[.021,-.607,0],[.004,-.731,0]],.026,rope,linen,6,15);
            p.bulb(0,-.397,0,.072,.081,.072,teak,walnut);
            for(let i=0;i<4;i++)p.hoop(0,-.634+i*.024,0,.045,.014,rope,linen,'y',13)
         });return t=>clapper.rotation.z=.39*sin(t*4.2)
      }
      // A forked block, grooved wheel, cheek pins and a doubled line.
      board(q,0,0,0,1.97,.918,teak);
      const p=(u,v)=>[-.871+u*1.041,.125+v*.944*(1-.903*u)+.111*u,.078*sin(PI*u)];
      for(let i=0;i<16;i++)q.face(p(i/16,0),p((i+1)/16,0),p((i+1)/16,1),p(i/16,1),i===3?navy:cream,linen);
      for(let x of [-.88,.204])arrow(q,[x,.085,0],[x,x>0?.443:1.165,0],.019,teak);
      for(let k=0;k<3;k++){
         const a=p(.021,.105+k*.361),b=p(.927,.459);
         for(let j=0;j<19;j++){
           const pt=u=>[L(a[0],b[0],u),L(a[1],b[1],u),.078*sin((.021+.906*u)*PI)+.011];
           arrow(q,pt(j/19),pt((j+.6)/19),.004,teak)
         }
      }
      for(let i=0;i<3;i++){
         const a=.628+.079*i,F=(u,v)=>{const v0=p(u,v);v0[2]+=.003*(i+1);return v0};
         q.face(F(a,.031),F(a,.953),F(.963,.519),F(.976,.13),i%2?0xe7cf9a:0xc4a475,linen)
      }
      q.hoop(.042,.276,.046,.043,.012,brass,bronze,'z',18);
      q.pole([.586,.46,-.101],[.586,.46,.1],.165,honey,bronze,22);
      for(let s of [-1,1]){
        q.panel(.586,.491,s*.116,.221,.436,.061,teak,walnut,.03);
        q.pole([.586,.459,s*.133],[.586,.459,s*.168],.049,brass,bronze,12)
      }
      q.pipe([[.042,.268,.059],[.442,.401,0],[.54,.623,0],[.717,.556,0],[.842,.21,.099],[.542,.116,.248]],.019,rope,linen,6,28);
      coil(q,.43,.11,.253,.173,4,.012,rope)
   }
   function wing(q,city){
      board(q,0,0,0,2.146,.943,navy);
      q.panel(0,.101,0,1.991,.025,.782,sky,glaze);
      const block=(x,z,w,d,h,c)=>{
         q.panel(x,.116+h/2,z,w,h,d,c,stone);
         q.panel(x,.138+h,z,w+.036,.037,d+.033,wood,walnut);
         for(let i=.071;i<h-.042;i+=.104){
            q.panel(x,.119+i,z+d/2+.003,w*.883,.044,.013,navy,glaze);
            q.panel(x,.084+i,z+d/2+.026,w,.019,.073,cream,stone)
         }
      };
      if(city===32){
         for(let j=0;j<9;j++){
            const x=-.829+j*.203;
            block(x,-.18+.052*cos(j*1.42),.148,.19,.226+.417*(.5+.5*sin(j*2.201)),j%3?cream:0xb77856)
         }
         for(let j=0;j<5;j++)block(-.77+j*.381,.216,.211,.16,.119+.047*cos(j),teak);
      }else if(city===17){
         for(let j=0;j<2;j++){
            const X=-.415+j*.924,H=j?.437:.705;
            for(let s of [-1,1])for(let k of [-1,1])q.panel(X+.303*s,H/2+.098,k*.204,.038,H,.041,teak,walnut);
            q.panel(X,H+.024,0,.819,.032,.541,pearl,stone);
            q.panel(X,H+.198,-.112,.661,.324,.311,0x7da4ab,glaze);
            for(let s of [-1,1])q.panel(X+s*.218,H+.399,0,.485,.033,.716,0xb25639,walnut,0,[0,0,s*.269])
         }
         for(let j=0;j<11;j++)q.panel(-.756+j*.042,.162+j*.052,.336,.057,.046,.171,teak,walnut)
      }else{
         for(let i=-1;i<=1;i++)block(.705*i,-.112,.402,.345,[.682,.834,.431][i+1],[0xb77049,pearl,0x7d9e80][i+1]);
         for(let i=-6;i<=6;i++)q.panel(i*.136,.492,.211,.019,.038,.195,teak,walnut)
      }
      const Y=city===32?.344:.353;
      for(let j=0;j<11;j++)q.panel(-.835+j*.166,Y-.119,.147,.017,.255,.018,brass,bronze);
      q.panel(0,Y,.147,1.846,.044,.221,cream,stone);
      q.panel(0,Y+.03,.261,1.825,.018,.015,pearl,lamp)
   }
   function tide(q,f){
      board(q,0,0,0,2.082,.936,pine);
      q.panel(0,.099,0,1.935,.021,.794,0x548d90,glaze);
      if(f===7||f===20){
         for(let j=0;j<(f===20?6:3);j++){
            const colorant=[0x69aead,0xd69e56,0x386c82,0xbedcc4,0x448b85,0xdcbb82][j];
            const pt=(u,r)=>{
               if(f===20)return [-.796+.314*j+.124*cos(u*PI),.112+r*(.627+.24*cos(j*1.21)+.107*sin(u*PI)),u*.647-.332];
               return [(u-.5)*1.82,.108+r*(.391+.242*sin(u*TAU+j*.566)+.113*sin(u*PI)),.232*(j-1)+.113*sin(u*TAU)+r*.083*sin(3.73*u+j)]
            };
            const points=[];
            for(let i=0;i<24;i++){
               const u=i/24,v=(i+1)/24;
               q.face(pt(u,0),pt(v,0),pt(v,1),pt(u,1),colorant,f===7?walnut:j%2?glaze:R8.shadedGlass);
               points.push(pt(u,1))
            }
            points.push(pt(1,1));
            q.pipe(points,.014,f===20?colorant:rope,f===20?glaze:bronze,5,26);
            for(let u of [0,1])arrow(q,pt(u,0),pt(u,1),.011,brass);
            if(f===20)q.panel(-.796+.314*j,.113,0,.197,.029,.724,chalk,lamp);
            else for(let i=0;i<2;i++)q.pipe(points.map(([x,y,z])=>[x,.151+(y-.148)*(.24+.36*i),z+.017]),.009,cream,linen,4,24)
         }
      }else if(f===21){
         spin(q,-.207,.113,0,[[0,0],[.304,0],[.365,.063],[.293,.152],[.124,.194],[0,.194]],coral,glaze,24);
         for(let k=0;k<5;k++)q.disc(-.207,.38+k*.144,0,.107,.144,k%2?cream:coral,glaze,20);
         for(let j=0;j<=2;j++)q.hoop(-.207,.938+j*.074,0,.217,.011,honey,bronze,'y',24);
         for(let j=0;j<7;j++)q.disc(-.207+.217*cos(j*TAU/7),1.006,.217*sin(j*TAU/7),.009,.17,brass,bronze,6);
         q.disc(-.207,1.119,0,.069,.18,chalk,lamp,16);
         q.panel(.505,.61,0,.126,1,.031,cream,plain);
         for(let i=0;i<23;i++)q.panel(.528,.143+i*.042,.02,i%5?.042:.084,.014,.01,i%5?navy:coral,plain);
         for(let j=0;j<4;j++)q.hoop(-.207,.111,0,.369+j*.013,.005,sky,glaze,'y',30)
      }else if(f===25){
         for(let s of [-1,1]){
            const X=-.14+s*.072;
            q.pipe([[X,.123,.093*s],[X+.038,.388,.068*s],[X-.023,.581,.062*s]],.014,honey,bronze,6,12);
            for(let j=-1;j<=1;j++)arrow(q,[X,.13,.093*s],[X+.103,.125,.093*s+j*.058],.007,honey)
         }
         q.bulb(-.183,.605,0,.329,.129,.126,pearl,plain,[0,0,.222]);
         q.pipe([[.03,.593,0],[.124,.728,0],[.011,.878,0],[.083,.989,0],[.212,1.059,0]],.061,pearl,plain,9,27);
         q.bulb(.219,1.051,0,.124,.077,.066,cream,plain);
         for(let s of [-1,1]){
            q.bulb(.253,1.066,s*.06,.014,.014,.014,ink,plain);
            for(let j=0;j<7;j++){
              const X=-.46+.038*j;
              q.face([.056,.592,.09*s],[X,.666-.019*j,.109*s],[X-.151,.489-.009*j,.083*s],[X+.096,.54,.115*s],j%2?0xe6e5d6:pearl,linen)
            }
            q.face([.291,1.081,s*.019],[.591,1.036,0],[.291,1.026,s*.019],[.291,1.026,s*.019],honey,plain)
         }
         for(let s of [-1,1])spray(q,s*.67,.106,-.013,.441,11,9+s,leaf,false)
      }else{
         // Split weathered edges, with open water left around each specimen.
         for(let j=0;j<13;j++){
            const a=j*TAU/13,X=.802*cos(a),Z=.284*sin(a),H=.061+.089*hash(88,j);
            const pt=(k,i)=>{
              const u=k*TAU/8,r=(.077+.069*hash(k%8,j))*[1,.871,.57,0][i];
              return [X+r*cos(u)+.013*i,.108+H*[0,.388,.821,1][i],Z+r*sin(u)]
            };
            for(let k=0;k<8;k++)for(let i=0;i<3;i++)
               q.face(pt(k,i),pt(k+1,i),pt(k+1,i+1),pt(k,i+1),[0x956e53,0xc99966,0x537069][j%3],stone)
         }
         if(f===8){
            function branch(x,y,z,u,h,k){
               const X=x+sin(u)*h,Y=y+cos(u)*h,Z=z+.029*sin(x*9+k);
               q.pole([x,y,z],[X,Y,Z],.013+.008*k,coral,glaze,6);
               if(!k){q.bulb(X,Y,Z,.018,.027,.018,cream,glaze);return}
               for(let s of [-1,1])branch(X,Y,Z,u*.47+s*.646,h*(s<0?.77:.699),k-1)
            }
            branch(-.467,.176,-.104,.168,.271,4);
            for(let i=-5;i<=5;i++){
               const X=.55+i*.065;
               q.pipe([[.56,.17,-.156],[.536+i*.041,.473,-.124],[X,.738+.126*cos(i*.47),-.166]],.011,honey,plain,5,11)
            }
            for(let j=0;j<4;j++)q.pipe(Array.from({length:11},(_,i)=>[.536+(i-5)*(.044+j*.006),.435+.073*j+.044*sin(i+3*j),-.136]),.008,honey,plain,5,14);
            arrow(q,[.148,.11,.18],[.148,.48,.18],.007,brass);
            const fish=part(q,'珊瑚鱼',.148,.489,.18,m=>{
              const p=(u,b)=>[u*.537-.237,.145*sin(u*PI)**.643*cos(b),.067*sin(u*PI)**.644*sin(b)];
              for(let i=0;i<16;i++)for(let j=0;j<12;j++){
                 const a=i/16,b=(i+1)/16,c=j*PI/6,d=c+PI/6;
                 m.face(p(a,c),p(a,d),p(b,d),p(b,c),i===3||i===8||i===12?cream:coral,glaze)
              }
              m.face([-.17,0,0],[-.391,.147,0],[-.362,0,0],[-.391,-.131,0],navy,glaze);
              for(let s of [-1,1])m.bulb(.194,.031,s*.053,.021,.02,.012,ink,glaze)
            });return t=>fish.rotation.y=sin(t*1.61)*.443
         }
         for(let s of [-1,1]){
            const x=.391*s,z=.043*s;
            for(let i=0;i<10;i++){
              const p=k=>[x+(k%2?.077:.192)*cos(k*PI/5),.154,z+(k%2?.077:.192)*sin(k*PI/5)];
              q.face([x,.247,z],p(i),p(i+1),[x,.247,z],i%2?0xe49532:0xb54124,glaze);
              if(i%2===0)for(let k=1;k<=3;k++)q.bulb(x+.041*k*cos(i*PI/5),.252-.019*k,z+.041*k*sin(i*PI/5),.011,.011,.011,cream,glaze)
            }
         }
         for(let j=-6;j<=6;j++){
            const a=j*.17;
            q.pipe([[0,.135,-.206],[.127*sin(a),.214,-.206+.127*cos(a)],[.224*sin(a),.167,-.206+.224*cos(a)]],.016,cream,glaze,5,9)
         }
      }
   }
   function loomDesk(q,f){
      if(f===11){
         const fan=part(q,'拼布色扇',-.012,.083,.346,p=>{
            for(let i=-3;i<=3;i++){
               const a=i*.381,X=sin(a)*.399,Z=-cos(a)*.399,Y=.081-.012*i;
               const c=[0xb2653e,0xc99058,0xe4bf91,0xf0e1bd,0x86ac9c,0x42838a,0x2f596f][i+3];
               p.panel(X,Y,Z,.258,.011,.851,c,linen,0,[0,-a,0]);
               for(let j=-6;j<=6;j++){
                  const U=.018*j;
                  const point=l=>[sin(a)*l+cos(a)*U,Y,cos(a)*-l+sin(a)*U];
                  p.pole(point(.814),point(.849+.033*hash(j,i)),.003,c,linen,4)
               }
            }
            p.disc(0,.085,0,.053,.136,brass,bronze,12)
         });
         board(q,0,0,0,2.157,.99,teak);return t=>fan.rotation.y=.078*sin(1.9*t)
      }
      if(f===13){
         for(let s of [-1,1]){
            q.panel(.826*s,.181,0,.062,.36,.882,teak,walnut);
            q.pole([-.912,.301,s*.389],[.912,.301,s*.389],.068,wood,walnut,14);
            for(let side of [-1,1])q.pole([side*.909,.301,s*.389],[side*.878,.301,s*.389],.085,brass,bronze,14)
         }
         for(let i=-18;i<=18;i++){
            const X=i*.041;
            q.pole([X,.369,-.381],[X,.369,.394],.006,cream,linen,4);
            q.panel(X,.465,-.16,.009,.264,.012,brass,bronze)
         }
         q.panel(0,.604,-.16,1.604,.051,.072,teak,walnut);
         for(let i=0;i<13;i++)for(let j=-18;j<18;j++){
            const Y=.369+((j+i)%2?.013:-.013),Z=.37-i*.027;
            const X=j*.041,dy=.013;
            q.face([X,Y,Z-dy],[X,Y,Z+dy],[X+.041,.738-Y,Z+dy],[X+.041,.738-Y,Z-dy],
               [pine,teal,sky,cream][Math.floor(i/3)%4],linen)
         }
         const shuttle=part(q,'船梭',0,.41,-.059,p=>{
            for(let s of [-1,1])p.pipe([[-.295,0,0],[0,0,.056*s],[.295,0,0]],.017,teak,walnut,6,16);
            p.pole([-.19,0,0],[.19,0,0],.028,coral,linen,12)
         });return t=>shuttle.position.x=sin(t*2.07)*.417
      }
      // A continuous folded resist-dyed cloth: each scallop follows the
      // actual change of depth along the weave, including the folds.
      for(let s of [-1,1]){
         q.disc(.846*s,.54,-.057,.024,1.08,brass,bronze,9);
         q.disc(.846*s,.032,-.057,.137,.064,teak,walnut,16)
      }
      arrow(q,[-.94,1.049,-.057],[.94,1.049,-.057],.033);
      const p=(u,v,d=0)=>[1.419*(u-.5),1.058-.914*v,.064*sin(u*PI*9)*v-.03+d];
      for(let j=0;j<64;j++)q.face(p(j/64,0),p((j+1)/64,0),p((j+1)/64,1),p(j/64,1),indigo,linen);
      for(let i=0;i<5;i++)for(let j=0;j<7;j++)for(let k=0;k<10;k++){
         const pt=(l,r)=>p((j+.5+r*cos(PI*l/10))/7,.191+i*.172-r*.171*sin(PI*l/10),.006);
         q.face(pt(k,.49),pt(k,.414),pt(k+1,.414),pt(k+1,.49),i%2?cream:sky,linen)
      }
      pot(q,.674,0,.251,2,.286,navy);
      q.disc(.674,.221,.251,.08,.014,indigo,glaze,16);
      for(let s of [-1,1])q.pole([.674,.176,.251],[.674+s*.13,.51,.245],.013,teak,walnut,6);
      q.panel(.728,.386,.244,.151,.099,.021,sky,linen,0,[0,.041,-.289])
   }
   function ship(q,f){
      const yacht=f===30,cat=f===29,frame=f===18;
      const hull=(u,t,s,z=0)=>{
         const beam=(cat?.11:.356)*pow(max(.001,sin(u*PI)),.611)+.035*(1-u);
         return [(u-.5)*2.185+.15*(1-t)*(.5-u),.185+.349*t+.135*(2*u-1)**2,z+s*beam*(.106+.894*sin(t*1.71))]
      };
      for(let z of cat?[-.316,.316]:[0]){
        for(let h of [.22,.78]){
           const X=(h-.5)*2.068;
           q.panel(X,.035,z,.117,.07,cat?.316:.777,navy,walnut);
           for(let s of [-1,1])arrow(q,[X,.051,z+s*(cat?.117:.29)],hull(h,.323,s,z),.022,honey)
        }
        for(let u=0;u<20;u++){
          const a=u/20,b=a+.05;
          if(!frame)q.face(hull(a,1,-1,z),hull(a,1,1,z),hull(b,1,1,z),hull(b,1,-1,z),u%2?teak:0xc39365,walnut);
          for(let s of [-1,1]){
             const p=(u,t)=>hull(u,t,s,z);
             const top=[0,.244,.542,.622,.937,1];
             if(!frame||s<0)for(let k=0;k<5;k++){
               const t=top[k],l=top[k+1];
               q.face(p(a,t),p(a,l),p(b,l),p(b,t),[clay,navy,yacht?indigo:cream,yacht?pearl:teal,rope][k],k===4?bronze:walnut)
             }
             if(frame&&u%2===1)q.pipe([p(a,0),p(a,.216),p(a,.552),p(a,1)],.021,0xc19366,walnut,6,8);
             if(frame||yacht)arrow(q,p(a,1),p(b,1),.013,brass)
          }
        }
      }
      if(frame){
        q.pipe(Array.from({length:13},(_,j)=>hull(j/12,0,0)),.027,wood,walnut,7,24);
        coil(q,.106,0,.366,.106,4,.009);
        return
      }
      if(yacht){
         for(let s of [-1,1]){
            for(let i=0;i<5;i++){
               const [X,Y,Z]=hull(.261+.107*i,.777,s);
               q.pole([X,Y,Z-.043*s],[X,Y,Z+.031*s],.041,navy,glaze,14)
            }
            const rail=[];
            for(let i=0;i<14;i++){
               const p=hull(.065+.067*i,1,s);
               const u=[p[0],p[1]+.094,p[2]];
               rail.push(u);if(i%2===1)arrow(q,p,u,.008,brass)
            }
            q.pipe(rail,.009,cream,metal,4,21);
            q.panel(-.601,.644,s*.159,.317,.078,.154,cream,linen,.034);
            q.panel(-.672,.724,s*.159,.076,.169,.154,0xbc6b46,linen,.029);
            arrow(q,[-.364,.586,s*.195],[-.486,.978,s*.199],.023,steel);
            arrow(q,[.407,.666,s*.175],[.254,.96,s*.171],.023,steel);
            q.face([.407,.666,s*.174],[.257,.957,s*.171],[-.426,.943,s*.171],[-.346,.667,s*.195],0x42798b,R8.shadedGlass)
         }
         round(q,.016,.532,0,.964,.504,.171,.166,pearl,stone,5);
         q.panel(.335,.817,0,.031,.34,.344,0x457387,glaze,0,[0,0,.491]);
         round(q,-.12,.949,0,.902,.494,.056,.198,cream,stone);
         arrow(q,[-.171,.998,0],[-.131,1.177,0],.015);
         q.disc(-.131,1.181,0,.086,.047,pearl,stone,12);
         return
      }
      if(cat)for(let x of [-.61,-.186,.294,.668])q.panel(x,.602,0,.109,.079,.738,cream,stone);
      q.disc(.102,1.042,0,.018,1.17,honey,bronze,10);
      for(let s of [-1,1]){
         const p=(a,b,d=0)=>[.104+s*(.024+(s<0?.876:.71)*a*(1-b)),.677+b*(s<0?.915:.801)+.047*a,.148*sin(PI*a)*(1-b)+d];
         for(let i=0;i<16;i++)for(let j=0;j<11;j++){
            const a=i/16,b=a+.0625,l=j*.09,r=l+.09;
            q.face(p(a,l),p(b,l),p(b,r),p(a,r),j===1?rope:s>0?cream:cat?navy:pine,linen)
         }
         arrow(q,[.102,1.611,0],[s*.973,.66,cat?s*.29:0],.005,steel)
      }
      if(cat)for(let j=0;j<22;j++){
        const m=(i,d)=>{const a=i*PI/22;return [-.191-.119*sin(a)*d,1.182+.114*cos(a),.073]};
        q.face(m(j,1),m(j+1,1),m(j+1,.37),m(j,.37),cream,lamp)
      }
   }
   function bottled(q){
      const glasswork=part(q,'吹制瓶',-.972,.398,0,p=>{
         spin(p,0,0,0,[[0,0],[.264,0],[.336,.045],[.351,.136],[.351,1.197],[.309,1.346],[.105,1.565],[.096,1.78],[.119,1.793],[.119,1.84],[.072,1.84],[.072,1.759]],0xa0d5cf,glass,31);
         p.disc(0,1.887,0,.08,.191,teak,walnut,17);
         for(let y of [.062,1.212,1.801])p.hoop(0,y,0,y>1.4?.114:.344,.008,0x81b091,glaze,'y',34)
      });glasswork.rotation.z=-PI/2;
      for(let s of [-1,1]){
         q.panel(-.289+s*.39,.037,0,.091,.074,.716,teak,walnut);
         for(let i of [-1,1])q.panel(-.289+s*.39,.131,i*.239,.091,.209,.059,teak,walnut,0,[i*.556,0,0])
      }
      part(q,'远行小船',-.257,.076,0,p=>ship(p,14),0,.362);
      coil(q,.684,.012,.044,.179,5,.012)
   }
   function optics(q,f){
      if(f===16){
         board(q,0,0,0,2.006,.93,navy);sheet(q,'星盘',0,.088,0,1.908,.835);
         q.disc(0,.142,0,.267,.108,teak,walnut,28);
         q.disc(0,.233,0,.082,.099,brass,bronze,16);
         const globe=part(q,'星轴',0,.702,0,p=>{
           p.hoop(0,0,0,.435,.024,brass,bronze,'z',54);
           p.disc(0,0,0,.013,1.034,rope,bronze,8);
           p.bulb(0,0,0,.186,.186,.186,indigo,glaze);
           for(let i=0;i<26;i++){
             const a=i*2.4,h=.347*(i/25-.5),r=sqrt(.186**2-h*h);
             p.bulb(r*sin(a),h,r*cos(a),.008,.008,.008,cream,lamp)
           }
           for(let i=0;i<36;i++){
              const a=i*TAU/36;
              arrow(p,[.418*cos(a),.418*sin(a),0],[.397*cos(a),.397*sin(a),0],.005,cream)
           }
           p.hoop(0,0,0,.367,.015,cream,bronze,'y',47);
           p.hoop(0,0,0,.314,.014,brass,bronze,'x',43)
         });globe.rotation.z=.378;return t=>globe.rotation.y=t*.471
      }
      board(q,0,0,0,2.156,.916);sheet(q,'远航',0,.087,0,2.012,.82);
      part(q,'航程',.607,.092,0,p=>ship(p,33),.112,.35);
      const point=(u,r)=>[-.375+r*sin(u),.912-r*cos(u),0];
      for(let r of [.644,.753])q.pipe(Array.from({length:18},(_,i)=>point(-.734+1.468*i/17,r)),.024,honey,bronze,7,27);
      for(let j=0;j<=42;j++){
         const u=-.734+1.468*j/42;arrow(q,point(u,.751),point(u,j%7?.707:.64),.006)
      }
      for(let s of [-1,1]){
         arrow(q,point(0,0),point(s*.732,.756),.028);
         arrow(q,[-.375+.336*s,.094,.064],point(s*.427,.738),.022);
         q.panel(-.375+s*.336,.12,0,.119,.069,.292,teak,walnut)
      }
      arrow(q,[-.862,.641,-.041],[-.326,.683,-.041],.062,navy);
      arrow(q,[-.856,.641,-.041],[-.786,.645,-.041],.071);
      const arm=part(q,'六分仪游标',-.375,.912,.061,p=>{
         p.panel(0,-.383,0,.039,.763,.039,brass,bronze);p.panel(0,-.706,0,.126,.073,.028,navy,bronze);
         p.pole([0,0,-.064],[0,0,.046],.058,honey,bronze,16)
      });return t=>arm.rotation.z=.542*sin(t*1.426)
   }
   function deskPaper(q,f){
      if(f===10||f===15||f===12||f===23||f===34){
         if(f===23){
            const w=2.009;
            const fold=R8.printOn(q.parent,print('岛链'),0,.359,0,w,.659,0,false);
            const g=fold.geometry=new T.PlaneGeometry(w,.659,9,1),p=g.attributes.position;
            for(let i=0;i<p.count;i++)p.setZ(i,(i%10)%2?.109:-.109);
            g.computeVertexNormals();
            for(let i=0;i<10;i++){
               const x=w*(i/9-.5),z=i%2?.109:-.109;
               q.disc(x,.36,z,.009,.675,honey,bronze,7);
               if(i<9)arrow(q,[x,.687,z],[x+w/9,.687,-z],.009,teak);
               q.disc(x,.701,z,.017,.023,brass,bronze,8)
            }
            for(let j of [-1,1])q.panel(j*.866,.038,0,.136,.076,.469,honey,bronze);
            return
         }
         if(f===34){
            volume(q,0,0,-.092,1,33,1.582);
            for(let i=0;i<16;i++){
               const p=(j,r)=>[r*cos(j*PI/16),.201+r*sin(j*PI/16),0];
               const a=p(i,.553),b=p(i+1,.553);
               q.face(a,b,p(i+1,.418),p(i,.418),i%3?0xb27951:cream,linen);
               arrow(q,a,b,.011,teak)
            }
            for(let i of [-1,1]){
               q.panel(i*.594,.349,.041,.264,.348,.048,cream,linen);
               q.panel(i*.594,.529,.041,.336,.034,.131,pine,walnut)
            }
            return
         }
         const X=f===10?-.362:f===15?-.121:.266,w=f===10?1.397:f===15?1.646:1.305;
         for(let s of [-1,1]){
            q.panel(X+.377*w*s,.311,-.233,.057,.621,.072,teak,walnut,0,[-.202,0,0]);
            q.panel(X+.377*w*s,.039,0,.115,.078,.799,teak,walnut)
         }
         const a=-.675;
         q.panel(X,.397,0,w+.067,.844,.055,teak,walnut,0,[a,0,0]);
         const tex=f===12?folio(1,11):print(f===10?'灯塔':'叶色');
         R8.printOn(q.parent,tex,X,.42,.027,w,.78,0,false,a);
         q.panel(X,.108,.273,w+.062,.062,.069,brass,bronze);
         if(f===10){
            spin(q,.691,.002,.02,[[.18,0],[.181,.042],[.153,.056],[.104,.491],[.14,.516],[.14,.546],[.077,.546],[.077,.711],[.121,.719],[0,.819]],pearl,stone,26);
            for(let j=0;j<2;j++)q.disc(.691,.18+.191*j,.02,.154-.024*j,.076,coral,plain,23);
            q.disc(.691,.637,.02,.083,.153,chalk,lamp,19);
            for(let j=0;j<7;j++)q.disc(.691+.089*sin(j*TAU/7),.634,.02+.089*cos(j*TAU/7),.008,.166,navy,bronze,6);
            q.panel(-.36,.071,.388,1.339,.043,.087,teak,walnut);
            for(let j=0;j<34;j++)q.panel(-.978+j*.037,.096,.391,.005,.009,j%5?.021:.062,cream,plain)
         }else if(f===12){
            for(let j=0;j<3;j++){
               const x=-.969+j*.182,h=.511+j*.086;
               q.panel(x,h*.5,0,.166,h,.392,[navy,pine,clay][j],linen);
               for(let k=1;k<5;k++)q.hoop(x,h*k/5,.206,.016,.005,rope,linen,'z',10);
               q.pipe(Array.from({length:7},(_,j)=>[x+.037*(j%2?1:-1),.065+j*(h-.108)/6,.212]),.005,rope,linen,4,8)
            }
         }else{
            pot(q,.862,0,.106,1,.196,pine);
            spray(q,.862,.226,.106,.284,12,529,leaf,true)
         }
         return
      }
      board(q,-.314,0,.012,1.461,.891,teak);sheet(q,'信笺',-.314,.088,.012,1.374,.791);
      q.disc(-.796,.108,.247,.074,.038,claret,glaze,16);
      if(f===24){
         pot(q,.643,.003,.159,2,.189,navy);
         const feather=(u,s)=>[.647+.287*u+s*.104*sin(PI*u),.117+.829*u-s*.037*sin(PI*u),.147-.085*u];
         q.pipe([feather(0,0),feather(.5,0),feather(1,0)],.012,honey,walnut,6,12);
         for(let j=3;j<23;j++)for(let s of [-1,1]){
            const a=j/26,b=a+.036;
            q.face(feather(a,0),feather(b,0),feather(b+.108,s),feather(a+.108,s),j%3?cream:pearl,linen)
         }
      }else{
         q.disc(.481,.06,0,.256,.12,honey,bronze,26);
         q.disc(.481,.501,0,.029,.839,brass,bronze,9);
         q.disc(.481,.934,0,.066,.09,honey,bronze,14);
         const beam=part(q,'邮衡',.481,.863,0,p=>arrow(p,[-.475,0,0],[.475,0,0],.024));
         const trays=[];
         for(let s of [-1,1]){
            const tray=part(q,'秤盘',.481+.449*s,.863,0,p=>{
               for(let k=0;k<3;k++)arrow(p,[0,0,0],[.191*cos(k*TAU/3),-.455,.191*sin(k*TAU/3)],.005);
               pot(p,0,-.511,0,3,.222,honey,16);
               for(let i=0;i<(s<0?2:4);i++)p.panel(0,-.469+.019*i,0,.19,.016,.114,i%2?cream:sand,linen)
            });trays.push([s,tray])
         }
         spin(q,-.957,.089,-.225,[[0,0],[.079,0],[.084,.049],[.035,.08],[.039,.161],[.078,.21],[.059,.257],[0,.264]],wood,walnut,16);
         return t=>{const a=.172*sin(t*2.024);beam.rotation.z=a;for(const [s,tray] of trays)tray.position.set(.481+s*.449*cos(a),.863+s*.449*sin(a),0)}
      }
   }
   function serving(q,f){
      if(f===22){
         spin(q,0,0,0,[[0,0],[.137,0],[.069,.032],[.025,.063],[.024,.27],[.127,.283],[.163,.362],[.094,.438],[0,.451]],honey,bronze,22);
         q.disc(0,.28,0,.12,.039,cream,lamp,24);
         for(let s of [-1,1]){
            for(let j=0;j<6;j++){
               const a=i=>[.384*s+.073*cos(.731*i),.038+.154*sin(.392*i),.019*i-.033];
               q.face(a(j),a(j+1),[.391*s,.021,.167],[.336*s,.009,.037],j%2?pine:sky,linen)
            }
            for(let j=0;j<2;j++)arrow(q,[s*(.574+j*.046),.014,-.052],[s*(.574+j*.046),.014,.213],.012)
         }
         return
      }
      board(q,0,0,0,2.094,.92,teak);
      const X=-.533;
      if(f===9){
         q.disc(X,.143,0,.244,.116,wood,walnut,21);
         q.disc(X,.336,0,.019,.31,brass,bronze,9);
         q.disc(X,.609,0,.164,.383,cream,lamp,22);
         for(let i=0;i<36;i++){
            const p=(j,r)=>{const a=j*PI/18,w=(j%2?.019:0)+.294-.123*r;return [X+w*sin(a),.361+.476*r,w*cos(a)]};
            q.face(p(i,0),p(i+1,0),p(i+1,1),p(i,1),i%2?0xdeb486:cream,linen)
         }
         q.hoop(X,.358,0,.304,.014,brass,bronze,'y',36);
         q.disc(X,.848,0,.19,.025,honey,bronze,32);
         pot(q,.263,.087,0,0,.217,0x85ada0,24);
         spin(q,.263,.211,0,[[.179,0],[.097,.037],[.04,.054],[.058,.086],[.032,.086],[.024,.056]],pearl,glaze,22)
      }else if(f===27){
         for(let s of [-1,1])q.disc(X+s*.249,.624,0,.019,1.078,honey,bronze,9);
         for(let y of [.451,.792,1.137])q.panel(X,y,0,.572,.033,.299,teak,walnut);
         spin(q,X,.087,0,[[.154,0],[.18,.046],[.186,.213],[.095,.296],[.079,.331]],sky,glass,22);
         q.disc(X,.161,0,.172,.137,0xc1803a,glaze,22);
         spin(q,X,.474,0,[[.018,0],[.034,.116],[.182,.268],[.187,.299],[.163,.302],[.027,.16]],pearl,glaze,18);
         q.disc(X,.965,0,.175,.315,sky,glass,24);
         q.disc(X,.916,0,.166,.209,honey,glaze,24);
         q.pole([X,.805,.16],[X,.687,.21],.023,brass,bronze,10);
         for(let j=0;j<2;j++)pot(q,.141+j*.251,.091,-.083,0,.126,0x90ab94)
      }else{
         for(let i=-7;i<=7;i++)q.panel(-.32+i*.078,.132,0,.067,.085,.712,teak,walnut);
         spin(q,-.407,.177,.023,[[0,0],[.121,0],[.17,.031],[.199,.121],[.166,.217],[.096,.238],[.107,.261],[.034,.292],[.031,.326],[0,.328]],pine,glaze,27);
         q.pipe([[-.537,.337,.051],[-.632,.376,.047],[-.714,.438,.045]],.025,pine,glaze,8,14);
         q.pole([-.421,.336,.184],[-.338,.397,.404],.042,teak,walnut,15);
         for(let s of [-1,1])pot(q,.044,.177,.177*s,0,.127,0x628974);
         for(let j=0;j<10;j++){
            const p=(i,u)=>[.451+.096*cos(i*PI/10),.193-.083*sin(i*PI/10),u];
            q.face(p(j,-.312),p(j+1,-.312),p(j+1,.292),p(j,.292),honey,walnut)
         }
         for(let j=0;j<12;j++)q.bulb(.453+.037*sin(j*1.95),.133,.018*j-.231,.009,.011,.041,leaf,plain,[0,.274*sin(j),0])
      }
      for(let s of [-1,1]){
         pot(q,.798,.089,s*.166,3,.147,honey);
         pot(q,.798,.113,s*.166,0,.107,cream)
      }
   }
   function make(q,f){
      switch(f){
         case 1: case 31:return rig(q,f);
         case 2: case 17: case 32:return wing(q,f);
         case 3: case 4: case 6:return atlas(q,f);
         case 5: case 36:return weather(q,f);
         case 7: case 8: case 20: case 21: case 25: case 26:return tide(q,f);
         case 9: case 22: case 27: case 35:return serving(q,f);
         case 10: case 12: case 15: case 19: case 23: case 24: case 34:return deskPaper(q,f);
         case 11: case 13: case 28:return loomDesk(q,f);
         case 14:return bottled(q);
         case 16: case 33:return optics(q,f);
         case 18: case 29: case 30:return ship(q,f);
      }
   }
   function inspect(n,x,y,z,s,motion,a=0){
      const [name,wide,detail,height,pitch]=guide[n];
      let close=false,run=true,side=1,elapsed=0;
      const session={kind:'arcStudy10',title:note[1][n]+' · '+name,
         buttons:[['KeyC',()=>close?'全景':'细看',()=>{close=!close},'main'],
            ['KeyE',()=>motion?(run?'定格':'演示'):'换侧',()=>{if(motion)run=!run;else side=-side}],
            ['KeyF','留影',()=>Trips.snapshot(name)],['KeyQ','离开',()=>Trips.leave()]],
         tick(dt){
            if(run&&motion){elapsed+=dt;motion(elapsed)}
            Trips.status(name,close?detail:wide)
         },
         lens(){
            const phi=a+clamp((close?.496:.13)*side+session.pan,-.967,.967);
            const k=clamp(pitch+session.tilt+(close?.083:0),.095,1.271);
            const D=s*(close?1.53:2.119),Y=y+s*height;
            Trips.gaze(new V(x+sin(phi)*D*cos(k),Y+sin(k)*D,z+cos(phi)*D*cos(k)),new V(x,Y,z),close?48:56)
         },
         free(){if(motion)motion(0)}
      };
      return Trips.begin(session)
   }
   function install(m,n,x,y,z,s=1,a=0){
      const name=guide[n][0];
      const g=group('风帆展品 · '+(n+1)+'F · '+name,m.parent,x,y,z,a),q=model(g,false);
      g.scale.setScalar(s);
      const motion=make(q,n+1);q.end();
      return ()=>inspect(n,x,y,z,s,motion,a)
   }
   // Keep the footprint, four seats and original notebook action intact.
   // A second prompt at the side of the bench opens the actual exhibit.
   function desk(m,n,x,y,z,display){
      sailCorner45.workshop(m,n,x,y,z,display);
      if(display){
         const peek=install(m,n,x,y+.948,z);
         spot(x+1.157,y,z+1.731,1.075,'观察 · '+guide[n][0],peek,.73)
      }else{
         const g=group('风帆工作底稿 · '+(n+1)+'F',m.parent,x,y+.948,z);
         const q=model(g,false),f=n+1;
         if(f===31){
            // Sail seam on a clamped sample rail, cut tape and cord reel.
            const P=(u,w)=>[u*1.344-.657,.012+.141*sin(PI*u)*w,w*.712-.373];
            for(let j=0;j<3;j++)for(let i=0;i<29;i++){
               const a=i/29,b=(i+1)/29,c=j/3,d=(j+1)/3;
               q.face(P(a,c),P(a,d),P(b,d),P(b,c),j===1?rope:cream,linen);
               if(j===1)for(let u of [c,d])q.pole(P(a,u),P(a+.019,u),.005,indigo,linen,4)
            }
            for(let i of [-1,1])q.hoop(.566*i,.033,.239,.061,.014,honey,bronze,'y',19);
            coil(q,-1.009,0,.022,.231,7,.013);coil(q,.976,0,.059,.228,4,.018)
         }else{
            companion(q,f);
            if(f===13||f===11){
               // The proportions of the swatches and the warp follow their
               // title. The actual apparatus remains on its original table.
               for(let s of [-1,1]){
                  q.pole([s*.994,.022,-.369],[s*.994,.691,-.369],.023,brass,bronze,8);
                  q.disc(s*.994,.024,-.369,.079,.043,teak,walnut,13)
               }
               q.pole([-1.068,.682,-.369],[1.068,.682,-.369],.031,wood,walnut,10);
               if(f===11){
                  for(let j=-3;j<=3;j++){
                     const u=j*.242,H=.407-.076*cos(j*1.57);
                     q.panel(u,.653-H*.5,-.327,.211,H,.017,[0xb07249,0xd3a47d,0xe1c491,0xece1ce,0x8abbb7,0x517a7d,0x224761][j+3],linen);
                     q.hoop(u,.656,-.349,.046,.007,brass,bronze,'x',11)
                  }
               }else for(let k=0;k<24;k++){
                  const u=k*.076-.876;
                  q.pole([u,.677,-.366],[u,.038,-.271],.012,k%3?indigo:cream,linen,5);
                  for(let t=0;t<9;t++){
                    const h=.118+.036*t;
                    q.pole([u-.038,h,-.285-.00533*t],[u+.038,h,-.29-.00533*t],.009,(k+t)%2?pine:cream,linen,5)
                  }
               }
            }
         }
         q.end()
      }
      bodyAt(x,z,4.346,1.502,y,y+.946,'table');
      const original=n===3&&display;
      for(let s of [-1,1])for(let j=0;j<2;j++)bodyAt(x+s*(original?.497+1.123*j:.497+1.089*j),z+(original?1:1.017),original?.553:.542,original?.556:.516,y,y+.766,'seat');
      spot(x,y,z+1.835,1.946,'翻阅 · '+note[1][n],()=>read(1,n))
   }
   function island(m,n,x,y,z){
      const peek=install(m,n,x,y+1.021,z,n===28?1.048:1);
      spot(x-1.549,y,z+1.104,1.362,'近看'+guide[n][0],peek)
   }
   function dining(m,n,x,y,z){
      const peek=install(m,n,x,y+.891,z-.689,.928);
      spot(x-1.526,y,z+1.304,1.026,'观察 · '+guide[n][0],peek,.752)
   }
   function harbour(m,n,x,y,z){
      const X=x+(n?.067:-1.682),Z=z+(n?.69:.714),size=n?.632:.681;
      const peek=install(m,n,X,y+.588,Z,size);
      spot(n?X-1.28:X,y,z+1.622,1.097,'观察 · '+guide[n][0],peek,.714)
   }
   function garden(m,n,x,y,z){
      const peek=install(m,n,x,y+1.021,z,1.115);
      part(m,'园景小帆',x+1.131,y+1.021,z,q=>ship(q,14),.123,.28);
      spot(x,y,z+1.197,1.57,'帆船 · 看海 · 天幕测风庭',peek)
   }
   // Seaward studies use the real sill width and face INTO the room.
   // These are small tools and samples related to the object, not an
   // extra shop. No new product keys or sales triggers are generated.
   function companion(q,f){
      const X=.514;
      const kind=[0,0,'石径','灯塔','星盘','远航','海图','岛链','叶色','海图','石径','远航','叶色','岛链','叶色','星盘','灯塔','远航','信笺','灯塔','海图','叶色','远航','信笺','叶色','岛链','叶色','远航','星盘','海图','石径','灯塔','远航','岛链','叶色'][f-1];
      const textile=[11,13,28,31].includes(f),art=[8,15,25,26].includes(f),coast=[5,12,14,19,24,34].includes(f);
      if(textile){
         for(let j=0;j<3;j++){
           const U=-.823+j*.317;
           for(let b of [0,.328])q.disc(U,.019+b,-.06,.119,.038,teak,walnut,15);
           q.disc(U,.177,-.06,.047,.277,bone,walnut,14);
           for(let k=0;k<9;k++)q.disc(U,.049+k*.032,-.06,.083+.012*sin(k*.46),.032,colours[(j+f)%9],linen,12)
         }
      }else{
         const a=coast?-.374:-.604,h=coast?.342:.306;
         q.panel(-.469,h,0,1.051,.571,.045,teak,walnut,0,[a,0,0]);
         sheet(q,kind,-.469,h-.028*sin(a),.028*cos(a),.998,.516,0,a);
         for(let s of [-1,1])q.panel(-.469+s*.317,h*.5,-.049,.034,h,.229,brass,bronze)
      }
      if([3,9,15,17,32].includes(f)){
         const h=f===17?.319:.217;
         pot(q,X,0,0,1,h,f===25?navy:0xb47248,18);
         spray(q,X,h*1.107,0,.251+.012*(f%4),14,239+f,leaf,art||f===9)
      }else if([11,13,14,18,28,31].includes(f)){
         const c=textile?(f===28?indigo:pine):honey;
         coil(q,X+.149,0,.026,.19,6,.012,textile?cream:rope);
         for(let j=0;j<2;j++){
            const u=.192+.081*j;
            q.pole([u,.023,.192],[u+.109,.023,-.192],.014,c,walnut,8);
            q.pole([u+.109,.023,-.192],[u+.141,.023,-.228],.01,brass,bronze,8)
         }
      }else if(f===5||f===25){
         // Matched binocular barrels, focus wheel and shoulder strap.
         for(let hand of [-1,1]){
            const u=X+.103*hand;
            q.pole([u,.101,-.201],[u,.101,.086],.088,pine,walnut,16);
            q.pole([u,.101,-.217],[u,.101,-.118],.101,navy,bronze,18);
            q.pole([u,.101,.072],[u,.101,.163],.057,brass,bronze,14);
            q.pole([u,.101,.163],[u,.101,.191],.064,ink,bronze,16);
            q.pole([u,.101,.191],[u,.101,.195],.046,sky,glaze,14)
         }
         q.pole([X,.142,-.036],[X,.142,.066],.047,teak,walnut,14);
         q.pipe([[X+.181,.096,0],[X+.317,.035,-.148],[X+.453,.038,-.044],[X+.399,.033,.172],[X+.19,.087,.107]],.013,clay,linen,5,21)
      }else if([4,6,16,21,33].includes(f)){
         compass(q,X,.002,0,.233);
         for(let s of [-1,1])arrow(q,[X,.523,0],[X+s*.147,.083,.083],.012)
      }else if(f===26){
         q.disc(X,.024,0,.245,.048,0x83afac,glaze,32);
         for(let i=0;i<10;i++){
            const point=j=>[X+(j%2?.074:.203)*cos(j*PI/5),.058,(j%2?.074:.203)*sin(j*PI/5)];
            q.face([X,.139,0],point(i),point(i+1),[X,.139,0],i%2?honey:coral,plain)
         }
      }else if([7,8,10,20].includes(f)){
         for(let i=-2;i<=2;i++){
            const x=X+i*.161,H=.28+.104*cos(i*1.38+f);
            q.disc(x,.041,0,.073,.079,teak,walnut,14);
            spin(q,x,.081,0,[[0,0],[.059,0],[.062,H-.083],[.032,H-.048],[.034,H],[.026,H],[.022,H-.042]],sky,glass,12);
            q.disc(x,.08+H*.296,0,.053,H*.57,[teal,honey,coral,navy,pine][i+2],glaze,13);
            q.disc(x,.079+H,0,.03,.041,lightAsh,walnut,10)
         }
      }else if([19,23,24,12,34].includes(f)){
         for(let j=0;j<=f%3+2;j++){
            q.panel(X,.031+j*.063,0,.579,.061,.36,colours[(j+f)%9],linen,0,[0,.051*j,0]);
            q.panel(X,.031+j*.063,.011,.546,.043,.356,cream,plain,0,[0,.051*j,0])
         }
      }else if([29,30].includes(f)){
         part(q,'剖开的龙骨',X,.002,0,p=>ship(p,f===30?18:29),.049,.359)
      }else{
         for(let i of [-1,1]){
            pot(q,X+i*.197,0,0,3,.171,honey,16);pot(q,X+i*.197,.032,0,0,.137,i<0?cream:pine,18)
         }
      }
   }
   function sill(m,v){
      const {n,y}=v,f=n+1,x=lots[1].x+7.984,z=v.door-.681;
      fit(m,'sailitem · 回廊托台',x,y,z,q=>{
         for(let s of [-1,1]){
            q.panel(s*.861,.431,0,.077,.861,.451,teak,walnut);
            q.panel(s*.861,.138,0,.079,.071,.458,brass,bronze);
            arrow(q,[s*.861,.612,0],[s*.462,.872,0],.023)
         }
         round(q,0,.824,0,2.287,.612,.084,.167,wood,walnut,3);
         round(q,0,.908,0,2.311,.634,.027,.18,cream,lamp,3);
         round(q,0,.935,0,2.373,.661,.071,.176,pearl,tile,4);
         q.panel(0,.687,.119,1.638,.327,.077,pine,walnut)
      },PI);
      fit(m,'sailitem · 窗前 '+f,x,y+1.006,z,q=>companion(q,f),PI);
      letters(m.parent,x,y+.687,z-.162,guide[n][0],'FIELD   /   '+String(f).padStart(2,'0'),1.358,PI);
      bodyAt(x,z,2.373,.661,y,y+1.553,'sailitem');
      spot(x,y,z-1.109,1.168,'临窗札记 · '+guide[n][0],()=>read(1,n))
   }
   // The display recess keeps its original envelope and under-shelf light.
   // Alternate type plates and scale models instead of a permanent cutter.
   function cabinet(m,n,x,y,z){
      fit(m,'sailitem · 背龛',x,y,z,q=>{
         q.panel(0,1.499,-.432,5.14,2.994,.126,navy,walnut);
         for(let s of [-1,1]){
           q.panel(s*2.506,1.487,.022,.105,2.967,.956,teak,walnut);
           q.panel(s*2.505,1.495,.512,.027,2.837,.029,cream,lamp)
         }
         q.panel(0,2.923,0,5.172,.134,1.044,teak,walnut);
         q.panel(0,2.843,.262,5.078,.043,.127,cream,lamp);
         round(q,0,0,0,5.176,1.003,.353,.166,pearl,stone,3);
         q.panel(0,1.012,.041,4.915,.076,.89,teak,walnut);
         q.panel(0,.965,.36,4.872,.024,.133,chalk,lamp)
      });
      const f=n+1,kind=[3,4,7].includes(f)?'海图':[5,8,15,25].includes(f)?'叶色':[10,17].includes(f)?'灯塔':f===16?'星盘':f===24?'信笺':f===26?'岛链':'远航';
      const field=({3:'water',5:'gulls',6:'wood',7:'quay',11:'plate86',13:'plate91',15:'valley',17:'bridge',23:'plate89',25:'shoals',26:'plate62',31:'plate132'})[f];
      if(field){
         // The plated view shares its cabinet with the technical drawing.
         // Mount the small comparison print on the lower right easel.
         m.panel(x-.691,y+1.935,z-.256,2.931,1.679,.195,teak,walnut);
         m.panel(x-.691,y+1.935,z-.151,2.876,1.634,.033,brass,bronze);
         Art103.print(m.parent,Art103.index(field),x-.691,y+1.935,z-.131,2.777,1.562);
         m.panel(x+1.621,y+1.868,z-.269,1.105,.564,.071,wood,walnut);
         sheet(m,kind,x+1.621,y+1.868,z-.229,1.053,.526,0,0)
      }else R8.printOn(m.parent,print(kind),x-.651,y+1.935,z-.348,3.19,1.544,0,false);
      letters(m.parent,x+1.692,y+2.27,z-.345,guide[n][0],'MAST    /    '+f,1.322);
      fit(m,'sailitem · 抽屉',x,y+.353,z,q=>{
         for(let k=-3;k<=3;k++){
            const U=.683*k;
            q.panel(U,.29,0,.648,.566,.692,lightAsh,walnut);
            for(let j=0;j<2;j++){
               q.panel(U,.144+j*.271,.357,.611,.239,.023,teak,walnut);
               q.panel(U,.151+j*.271,.382,.213,.037,.039,rope,bronze)
            }
         }
      });
      const item=[3,5,6,7,17,23,25,26].includes(f)?f:0;
      fit(m,'sailitem · 样本 '+kind+' '+item,x+1.713,y+1.051,z,q=>{
         if(item){
           part(q,'现场样本',-.047,0,.119,p=>companion(p,f),0,.591);return
         }
         if(kind==='叶色'){
            pot(q,0,0,0,1,.357,0x739b7b);
            spray(q,0,.373,0,.484,13,539,leaf,true)
         }else if(kind==='星盘')compass(q,0,0,0,.344);
         else{
            for(let i=-1;i<=1;i++){
               const U=i*.288;
               q.disc(U,.072,0,.131,.144,teak,walnut,14);
               q.disc(U,.178,0,.115,.071,brass,bronze,14);
               q.disc(U,.314,0,.1,.212,i?indigo:sky,linen,17);
               q.disc(U,.433,0,.124,.031,honey,bronze,15)
            }
         }
      });
      bodyAt(x,z,5.19,1.04,y,y+3.028,'showcase')
   }
   // East return of The Mast, top to bottom. Tools and supporting studies
   // only. The hero objects and the shoppable counters stay at their stations.
   const shelf46=[
     null,null,null,
     '图筒 标尺/水准 岩样 取景/木匣 夹册',
     '旗语 图筒 罗经/海图 角尺/绳结 收藏箱',
     '羽片 夹册/取景 迁飞 翼样/收藏箱 速记',
     '背囊 速记/石径 岩样 标尺/图筒 徒步鞋',
     '层板 木样/弯模 波片/木匣 角尺 绳结',
     '海藻 潜镜/贝壳 夹册 脚蹼/标本 抽匣',
     '纸扇 纸样/茶筒 竹则 浅茶/扇骨 木匣',
     '角尺 夹册 曲线/灯塔 标尺/图筒 墨盒',
     '布卷 色片/色夹 纱锭 木样/蓝卷 抽匣',
     '速记 背囊 图筒/装帧 收藏箱/夹册 纸叠',
     '梭架 蓝卷/色夹 纱锭/布卷 木样 绳结',
     '旗语 绳结/瓶塞 远航 收藏箱/木匣 速记',
     '叶夹 标本/叶色 色片 海藻/抽匣 夹册',
     '星盘 取景/星轨 罗经/图筒 速记 收藏箱',
     '木样 角尺/桥架 梁样 层板/夹册 岩样',
     '滑轮 木样 绳结/弯模 榫卯/层板 收藏箱',
     '信格 印戳/信笺 纸叠 墨盒/封套 抽匣',
     '波片 色片/晶片 棱镜 标本/木匣 夹册',
     '旗语 潮尺/索环 信号灯/绳结 岩样 图筒',
     null,
     '岛链 图筒/装帧 层板 木样/夹册 抽匣',
     '墨盒 纸叠/笔架 封套/抽匣 印戳 速记',
     '叶夹 背囊/翼样 取景 羽片/标本 木匣',
     '标本 岩样/海藻 潮尺/木匣 贝壳 夹册',
     '风筛 深茶 滴壶/滤纸 茶盒/木匣 茶盘',
     '蓝卷 经线/染夹 蓝绫 色片/纱锭 布卷',
     '夜帆 索环/弯模 月灯/绳结 旗语 木匣',
     '木样 船窗 层板/舵轮 旗语/收藏箱 索环',
     '滑轮 绳结/帆卷 铜眼/索环 布卷 梭架',
     '讲稿 标尺 梁样/桥架 简报/卷图 纸叠',
     '罗经 图筒/索环 速记 海图/收藏箱 木匣',
     '装帧 叶夹/拱模 简报 纸叠/封套 夹册',
     '竹节 叶夹/竹则 茶筅 茶盘/茶盒 茶臼'
   ];
   const caseCache46=new Map(),drawings46=new Map();
   function sailCases46(m,n,x,y,z){
      const rows=shelf46[n+1].split('/').map(s=>s.split(' '));
      const theme=[9,27,35].includes(n+1)?0:[11,13,15,25,28,31].includes(n+1)?1:
         [12,17,19,23,24,32,34].includes(n+1)?2:3;
      // The lit carcass follows the existing fit pool. Keep an independent
      // cache of up to three warm inserts; never evict an on-screen one.
      fit(m,'sailCases46 · 柜 '+theme,x,y,z,q=>{
         const dark=[0x533a32,0x27504f,0x3c4c62,0x244458][theme];
         q.panel(0,1.474,-.386,5.14,2.937,.116,dark,walnut);
         for(let s of [-1,1])q.panel(2.5215*s,1.461,0,.072,2.933,.842,brass,bronze);
         for(let j=0;j<4;j++){
            const Y=.156+j*.898;
            q.panel(0,Y-.048,0,5.139,.096,.856,0xe2c9aa,stone);
            if(j)q.panel(0,Y-.111,.35,5.07,.031,.039,creme,lamp)
         }
      },-PI/2);
      bodyAt(x,z,5.19,.89,y,y+3.028,'showcase',-90);
      const parent=m.parent;
      let mounted=false;
      detailCallbacks.push(()=>{
         if(mounted===parent.visible)return;
         mounted=parent.visible;
         let g=caseCache46.get(n);
         if(mounted){
            if(!g){
               g=new T.Group();g.name='sailCases46 · '+(n+1);
               g.position.set(x,y,z);g.rotation.y=-PI/2;
               const q=model(g,false);sailFit46(q,rows);q.end()
            }
            parent.add(g);caseCache46.delete(n);caseCache46.set(n,g)
         }else if(g)parent.remove(g);
         if(caseCache46.size>3)for(const [i,o] of caseCache46){
            if(o.parent)continue;
            o.traverse(p=>{if(p.isMesh&&!p.userData.paper46)p.geometry.dispose()});
            caseCache46.delete(i);if(caseCache46.size<=3)break
         }
      })
   }
   function sailFit46(q,rows){
      // Other than printed samples, birds and the compass, each insert
      // uses one mesh per material in cabinet-local coordinates.
      const origin=(u,h)=>{
         let holder;
         const P=([a,b,c])=>[u+a,h+b,c];
         return {
            get parent(){return holder||(holder=group('风帆 · 样品',q.parent,u,h,0))},
            panel:(a,b,...p)=>q.panel(a+u,b+h,...p),
            disc:(a,b,...p)=>q.disc(a+u,b+h,...p),
            hoop:(a,b,...p)=>q.hoop(a+u,b+h,...p),
            primitive:(g,a,b,...p)=>q.primitive(g,a+u,b+h,...p),
            pole:(a,b,...p)=>q.pole(P(a),P(b),...p),
            pipe:(p,...v)=>q.pipe(p.map(P),...v),
            face:(a,b,c,d,...v)=>q.face(P(a),P(b),P(c),P(d),...v)
         }
      };
      rows.forEach((tier,j)=>{
         const Y=.156+(2-j)*.898,w=5.043/tier.length;
         for(let i=1;i<tier.length;i++){
            const X=(i-tier.length*.5)*w;
            q.panel(X,Y+.401,0,.058,.802,.832,lightAsh,walnut);
            q.panel(X,Y+.401,.418,.032,.801,.012,honey,bronze)
         }
         tier.forEach((key,i)=>sailStudy46(origin((i+.5-tier.length*.5)*w,Y),key))
      })
   }
   function sailStudy46(q,key){
      const both=[-1,1],ivory=0xf3e1bc,blue=0x538590,ochre=0xc68146;
      const slat=(x,y,z,w,h,d,c=teak,mat=walnut,a)=>q.panel(x,y,z,w,h,d,c,mat,0,a);
      const strip=(x,y,z,w,h,c,g=bronze)=>slat(x,y,z,w,h,.02,c,g);
      const foot=(w=1.349)=>round(q,0,.001,0,w,.496,.063,.068,wood,walnut,3);
      const rod=(a,b,r=.017,c=brass,g=bronze)=>q.pole(a,b,r,c,g,8);
      const ring=(x,y,z,r,c=brass,th=.014)=>{
         const p=(j,u,v)=>[x+(r+u)*sin(j*PI/12),y+(r+u)*cos(j*PI/12),z+v];
         for(let j=0;j<24;j++)for(let s of both)
            q.face(p(j,0,th),p(j+1,0,th),p(j+1,s*th,-th),p(j,s*th,-th),c,bronze)
      };
      const pin=(x,y,z,r,c)=>q.pole([x,y,z],[x,y,z+.027],r,c,bronze,14);
      const pair=(u=.426)=>{for(let s of both)slat(s*u,.151,0,.059,.303,.251)};
      const parts=[pine,coral,ochre,ivory,sky,indigo,leaf];
      if(['海图','石径','灯塔','星盘','远航','叶色','信笺','岛链'].includes(key)){
         foot();pair();
         slat(0,.394,.073,1.306,.654,.046,bone,walnut,[-.147,0,0]);
         if(!drawings46.has(key)){
            const paper=sheet({parent:new T.Group()},key,0,.399,.101,1.214,.607,0,-.147);
            paper.userData.paper46=true;drawings46.set(key,paper)
         }
         q.parent.add(drawings46.get(key).clone());
         for(let s of both)strip(s*.39,.666,.077,.092,.107,honey)
      }else if(['图筒','蓝卷','布卷','帆卷','卷图'].includes(key)){
         // Rolled ends expose the core and the edge of the last turn.
         const textile=key!=='图筒'&&key!=='卷图';
         const dyes=key==='蓝卷'?[indigo,blue,sky,navy,cream]:key==='布卷'?[sand,coral,cream,pine,honey]:[cream,rope,sky,bone,ivory];
         foot();
         if(key==='图筒'||key==='帆卷'){
            for(let i=-2;i<=2;i++){
               const x=i*.245,h=.454+.088*cos(i*1.68),c=dyes[i+2];
               q.disc(x,.064+h/2,0,.105,h,c,linen,16);
               q.disc(x,.073+h*.391,0,.108,.064,teak,walnut,16);
               q.disc(x,h+.069,0,.088,.018,ink,linen,16);
               q.disc(x,h+.08,0,.049,.013,c,linen,14)
            }
         }else for(let i=0;i<5;i++){
            const x=(i<3?i-1:i-3.5)*.391,y=i<3?.244:.558,r=.181,c=dyes[i];
            q.pole([x,y,-.252],[x,y,.247],r,c,linen,18);
            for(let k=0;k<3;k++)pin(x,y,.24+k*.01,r-.047*k,k===2?teak:k?c:ivory);
            if(textile)for(let s of both)q.pole([x,y,s*.158],[x,y,s*.158+.029],.189,brass,bronze,18)
         }
      }else if(['木匣','抽匣','信格','收藏箱','背囊'].includes(key)){
         if(key==='收藏箱'||key==='背囊'){
            const pack=key==='背囊';
            for(let s of both){
               const x=.357*s,h=pack?.572:s<0?.456:.391,dye=pack?s<0?pine:ochre:s<0?0x885539:navy;
               round(q,x,0,0,.647,.443,h,.092,dye,linen,4);
               round(q,x,h-.097,0,.659,.455,.071,.086,teak,walnut,4);
               q.pipe([[x-.141,h,0],[x-.11,h+.083,0],[x+.11,h+.083,0],[x+.141,h,0]],.019,honey,bronze,6,13);
               if(pack)round(q,x,.105,.213,.462,.129,.191,.053,dye,linen,3);
               for(let k of both){
                  strip(x+k*.191,h*.5,pack?.285:.234,.038,h,wood,walnut);
                  strip(x+k*.191,h*.652,pack?.302:.248,.076,.077,brass)
               }
            }
         }else{
            const mail=key==='信格',l=key==='木匣'?2:3,w=1.414/l;
            slat(0,.302,-.083,1.466,.603,.409,wood);
            for(let j=0;j<l;j++)for(let k=0;k<l;k++){
               const x=w*(j-(l-1)/2),y=.298+(k-(l-1)/2)*.586/l;
               strip(x,y,.138,w-.029,.586/l-.018,mail?ink:j%2?bone:lightAsh,walnut);
               if(mail){
                  for(let p=0;p<1+(k+j*2)%3;p++)slat(x,y-.063+p*.024,.202,.342,.02,.146,p===1?sky:ivory,linen,[0,.063*j,0])
               }else{
                  strip(x,y,.161,.186,.074,honey);
                  strip(x,y,.179,.143,.039,ivory,linen);
                  rod([x-.066,y-.032,.209],[x+.066,y-.032,.209],.014,wood,walnut)
               }
            }
         }
      }else if(['夹册','讲稿','简报','封套','纸叠','装帧','速记'].includes(key)){
         const stack=(x,y,k,w)=>{
            const c=k%2?pine:clay;
            slat(x,y+.041,0,w,.066,.437,ivory,linen);
            for(let d of [0,.076])slat(x,y+.006+d,0,w+.019,.011,.461,c,linen);
            strip(x,y+.043,.236,w,.078,c,linen);strip(x-.131,y+.041,.251,w*.386,.011,honey)
         };
         if(key==='纸叠'||key==='速记'){
            for(let s of both)for(let i=0;i<(s<0?4:key==='速记'?6:3);i++)stack(s*.363,.088*i,i,.613);
            if(key==='速记')slat(-.316,.381,0,.431,.045,.292,ochre,linen,[0,.231,0])
         }else if(key==='夹册'||key==='讲稿'){
            for(let i=-3;i<=3;i++){
               const x=.175*i,h=.503+.087*cos(i*1.021),c=key==='讲稿'?[blue,ivory,teal,blue,navy,sky,ivory][i+3]:parts[i+3];
               slat(x,h*.5,0,.161,h,.462,c,linen);
               strip(x,h*.73,.236,.092,.103,ivory,linen);
               pin(x,h*.232,.237,.031,brass);pin(x,h*.232,.249,.018,ink)
            }
            for(let s of both)slat(.649*s,.162,.034,.022,.324,.479,honey,bronze)
         }else{
            foot();pair();
            for(let s of both){
               const x=s*.322,c=key==='简报'?(s<0?navy:blue):key==='封套'?0xe4c594:pine;
               strip(x,.349,.087,.612,.525,c,linen);
               strip(x,.362,.105,.561,.428,ivory,linen);
               if(key==='封套'){
                  q.face([x-.279,.576,.121],[x,.299,.129],[x+.279,.576,.121],[x+.279,.576,.121],0xcd9968,linen);
                  pin(x,.313,.131,.046,claret)
               }else if(key==='简报'){
                  for(let j=-3;j<=3;j++){
                     const h=.137+.154*cos(j*1.041+s*.5);
                     strip(x+j*.059,.226+abs(h)*.5,.123,.056,abs(h)+.068,j%2?blue:navy,linen)
                  }
                  strip(x,.512,.122,.293,.016,clay,linen);
                  strip(x,.596,.142,.112,.086,brass)
               }else{
                  for(let j=0;j<6;j++)strip(x-.205,.206+.057*j,.132,.068,.012,wood,walnut);
                  q.face([x-.144,.23,.122],[x+.156,.23,.122],[x+.156,.481,.122],[x-.144,.294,.122],blue,linen);
                  pin(x-.063,.433,.118,.049,honey)
               }
            }
         }
      }else if(['浅茶','深茶','茶筒','竹节','纱锭','印戳'].includes(key)){
         const tea=key.includes('茶'),stamp=key==='印戳',thread=key==='纱锭';
         const high=key==='深茶',bamboo=key==='竹节',n=stamp?5:thread||bamboo?4:3;
         foot();
         for(let i=0;i<n;i++){
            const x=(i-(n-1)/2)*1.321/n,r=.534/n,h=(high?.507:stamp?.333:thread?.429:.48)+.073*cos(i*1.962);
            if(stamp){
               slat(x,.114,0,.208,.109,.216,clay);
               spin(q,x,.17,0,[[.111,0],[.099,.041],[.039,.078],[.036,h*.686],[.096,h],[.081,h+.032],[0,h+.042]],i%2?teak:navy,walnut,12)
            }else if(thread){
               q.disc(x,.063+h*.5,0,r*.86,h,parts[(i+1)*2%7],linen,16);
               for(let j of [0,h])q.disc(x,.086+j,0,r,.041,wood,walnut,14);
               for(let j=1;j<8;j++)q.disc(x,.082+j*h/8,0,r*.879,.011,i%2?sky:ivory,linen,13)
            }else{
               const c=bamboo?0xccae69:key==='浅茶'?ivory:high?pine:[coral,pine,honey][i];
               spin(q,x,.064,0,[[0,0],[r*.94,0],[r,.036],[r,h-.114],[r*.984,h-.068],[r*.837,h-.045],[r*.832,h],[0,h]],c,bamboo?walnut:linen,17);
               for(let j of [.058,h-.112])q.disc(x,.064+j,0,r*1.017,bamboo?.029:.016,honey,bronze,16);
               q.disc(x,.071+h,0,r*.878,.044,teak,walnut,16);
               if(tea){
                  strip(x,.072+h*.45,r-.002,.143,.179,high?rope:pine,linen);
                  for(let s of both)slat(x+s*.024,.087+h*.45,r+.016,.031,.084,.013,cream,linen,[0,0,s*-.524])
               }
            }
         }
      }else if(['纸扇','扇骨','滤纸','风筛','茶盘','竹则','茶臼'].includes(key)){
         foot();
         if(key==='茶臼'){
            spin(q,-.091,.064,.051,[[0,0],[.172,0],[.222,.082],[.291,.308],[.281,.361],[.223,.353],[.144,.104],[0,.096]],pine,glaze,24);
            rod([-.185,.238,.043],[.318,.716,-.028],.052,lightAsh,walnut);
            for(let s of both)slat(.411+s*.071,.099,0,.102,.057,.388,bone)
         }else if(key==='风筛'){
            for(let s of both){
               const X=s*.341,Y=.354;
               pin(X,Y,.046,.287,bone);ring(X,Y,.092,.278,honey,.023);
               for(let j=-5;j<=5;j++){
                  const h=.044*j,a=sqrt(.066-h*h);
                  rod([X+h,Y-a,.102],[X+h,Y+a,.102],.005,teak,walnut);
                  rod([X-a,Y+h,.11],[X+a,Y+h,.11],.005,wood,walnut)
               }
            }
         }else if(key==='滤纸'){
            for(let s of both){
               const X=s*.319;
               for(let i=0;i<5;i++){
                  const H=.266+i*.049;
                  spin(q,X,H,0,[[.028,-.146],[.236,.145],[.223,.149],[.019,-.118]],i%2?ivory:bone,linen,14)
               }
               q.hoop(X,.304,0,.146,.009,honey,bronze,'y',17);
               for(let k of both)rod([X+.151*k,.067,.102],[X+.189*k,.348,.102],.019)
            }
         }else if(key==='茶盘'||key==='竹则'){
            for(let j=-3;j<=3;j++){
               const x=j*.167;
               if(key==='茶盘'){
                  slat(x,.275,0,.144,.44,.043,bone,walnut,[-.483,0,0]);
                  for(let h of [-1,1])slat(x,.276+h*.201,-.106*h,.168,.048,.073,teak,walnut,[-.483,0,0]);
                  if(!j)for(let i of both)slat(i*.591,.275,0,.049,.497,.077,wood,walnut,[-.483,0,0])
               }else{
                  const point=(k,h)=>[x+.071*cos(k*PI/8),.064+h,.147-.067*sin(k*PI/8)-h*.333];
                  for(let k=0;k<8;k++)q.face(point(k,0),point(k+1,0),point(k+1,.541),point(k,.541),k%3?bone:ivory,walnut);
                  rod([x,.064,.102],[x,.687,-.101],.012,teak,walnut)
               }
            }
         }else if(key==='扇骨'){
            for(let i=-1;i<=1;i++){
               const x=i*.418;
               for(let j=-4;j<=4;j++){
                  const a=j*.045;
                  rod([x,.093,0],[x+.623*sin(a),.087+.592*cos(a),.038],.015,j%2?bone:teak,walnut)
               }
               slat(x,.102,0,.193,.079,.117,teak);
               pin(x,.122,.053,.049,honey);
               strip(x,.408,.044,.164,.047,pine,linen)
            }
         }else{
            strip(0,.103,0,.123,.115,wood,walnut);
            const p=(j,r)=>{
               const a=(j-14)*.086;
               return [sin(a)*r,.131+cos(a)*r,.073+.032*(j%2)]
            };
            for(let i=0;i<28;i++){
               q.face(p(i,.247),p(i,.601),p(i+1,.601),p(i+1,.247),i%2?ivory:(i<10?coral:i<16?rope:pine),linen);
               rod(p(i,.027),p(i,.612),.009,honey,bronze)
            }
            pin(0,.134,.105,.048,honey)
         }
      }else if(['滑轮','绳结','索环','铜眼'].includes(key)){
         if(key==='绳结'){
            for(let s of both){
               const x=s*.324;
               slat(x,.287,-.128,.591,.574,.056,s>0?navy:pine);
               const p=Array.from({length:36},(_,i)=>{
                  const a=i*TAU/35;
                  return [x+.086*(sin(a)+2*sin(2*a)),.301+.081*(cos(a)-2*cos(2*a)),.059*sin(3*a)*s]
               });
               q.pipe(p,.021,rope,linen,6,54);
               for(let j of both)pin(x+.061*j,.302,-.102,.018,honey)
            }
         }else{
            foot();
            for(let i=-1;i<=1;i++){
               const x=.411*i;
               if(key==='滑轮'){
                  q.pipe([[x-.109,.064,.076],[x-.191,.391,.076],[x,.534,.076],[x+.191,.391,.076],[x+.128,.064,.076]],.022,rope,linen,6,21);
                  pin(x,.363,.048,.158,honey);
                  for(let j of both)round(q,x,.063,.082+j*.066,.193,.072,.477,.036,wood,walnut,4);
                  pin(x,.364,.174,.049,brass)
               }else if(key==='铜眼'){
                  slat(x,.311,0,.363,.493,.081,i?bone:indigo,linen);
                  ring(x,.413,.084,.089,honey,.023);pin(x,.413,.042,.067,ink);
                  for(let s of both)strip(x+s*.142,.309,.049,.009,.465,ivory,linen)
               }else{
                  for(let s of both)ring(x,.231+s*.034,.046,.131,i?brass:iron,.024);
                  strip(x,.411,.102,.111,.198,teak,walnut);
                  ring(x,.523,.087,.088,brass)
               }
            }
         }
      }else if(['旗语','夜帆','迁飞'].includes(key)){
         foot();
         for(let s of both){
            const u=s*.341;
            if(key==='迁飞'){
               const h=.434+.152*s;
               rod([u,.071,0],[u,h,0],.011);
               part(q,'展翅',u,h,0,gull,.591*s,.313)
            }else{
               const x=u-.239;
               rod([x,.064,0],[x,.718,0],.017);
               if(key==='旗语'){
                  for(let j of [0,1])pennant(q,x,.253+j*.233,0,.573,parts[j+(s>0?3:0)])
               }else{
                  const p=(i,j)=>[x+.509*i,.184+.493*j*(1-i),.157*sin(PI*i)];
                  for(let i=0;i<15;i++)q.face(p(i/15,0),p(i/15,1),p((i+1)/15,1),p((i+1)/15,0),i===5?honey:s===1?ivory:sky,linen)
               }
            }
         }
      }else if(['舵轮','船窗','星轨','角尺','罗经'].includes(key)){
         foot();pair(.154);
         if(key==='罗经'){
            const dial=part(q,'罗经盘',0,.386,.123,o=>compass(o,0,0,0,.301));
            dial.rotation.x=1.238;
            for(let s of both)slat(.412*s,.139,0,.074,.157,.259,honey,bronze)
         }else if(key==='角尺'){
            const p=(a,r)=>[r*cos(a),.113+r*sin(a),.153];
            for(let j=0;j<36;j++){
               const a=j*PI/36;
               rod(p(a,.55),p(a+PI/36,.55),.029);rod(p(a,.546),p(a,j%3?.495:.445),.008)
            }
            strip(0,.122,.161,1.271,.064,brass);
            rod(p(.779,-.026),p(.779,.59),.022,clay,walnut)
         }else{
            const wheel=key==='舵轮',r=wheel?.247:.294;
            ring(0,.389,.079,r,brass,.025);ring(0,.389,.079,r-.04,teak);
            if(!wheel)pin(0,.389,.013,r-.019,blue);
            for(let j=0;j<12;j++){
               const a=j*PI/6,p=l=>[l*cos(a),.389+l*sin(a),.131];
               if(wheel)rod(p(.041),p(.316),.021,wood,walnut);
               else if(key==='船窗')pin(...p(.283),.014,cream);
               else rod(p(.232),p(.273),.008)
            }
            if(wheel)pin(0,.389,.112,.067,honey);
            if(key==='星轨')for(let j=0;j<17;j++){
               const a=j*2.398,u=.051*sqrt(j);
               pin(u*cos(a),.389+u*sin(a),.058,j%3?.011:.024,cream)
            }
         }
      }else if(['层板','木样','岩样','榫卯','翼样'].includes(key)){
         foot();
         if(key==='岩样'){
            for(let s of both){
               const x=s*.306,r=s<0?.256:.212;
               const point=(j,k)=>{
                  const t=j*PI/5,d=r*(.91+.116*cos(t*3+k))*(k===3?.452:k===2?.851:1);
                  return [x+d*cos(t)+.021*k,.064+[0,.063,.148,s>0?.294:.461][k]+(k?.041*sin(2*t+s*k):0),d*sin(t)]
               };
               for(let i=0;i<10;i++){
                  for(let k=0;k<3;k++)q.face(point(i,k),point(i,k+1),point(i+1,k+1),point(i+1,k),k===1?ivory:s<0?ash:clay,stone);
                  q.face(point(i,3),[x+.063,s<0?.529:.395,0],point(i+1,3),point(i+1,3),s<0?ash:clay,stone)
               }
            }
         }else if(key==='层板'){
            for(let k=0;k<7;k++)round(q,.12*sin(.57*k),.064+k*.066,0,1.204-.109*k,.462-.041*k,.063,.164,k%2?lightAsh:wood,walnut,4)
         }else if(key==='榫卯'){
            for(let s of both){
               const x=s*.336;
               for(let j of both){
                  slat(x+j*.158,.336,0,.107,.544,.158,wood);
                  slat(x,.264+j*.143,0,.571,.083,.135,lightAsh);
                  strip(x+j*.158,.418,.091,.049,.063,brass)
               }
            }
         }else if(key==='翼样'){
            for(let s of both)rod([s*.348,.064,0],[s*.348,.35+s*.157,0]);
            for(let i=-5;i<=5;i++){
               const x=.116*i,y=.341+.026*i+.083*sin(PI*i*.2);
               q.pipe([[x,y,-.21],[x,y+.092,-.058],[x,y,.216],[x,y-.011,-.123],[x,y,-.21]],.015,lightAsh,walnut,5,14);
               if(i>-5)rod([x,y,-.21],[x-.116,.315+.026*i+.083*sin(PI*(i-1)*.2),-.21],.013)
            }
         }else{
            for(let i=-4;i<=4;i++){
               const a=i*.247;
               slat(.303*sin(a),.148+.303*cos(a),.043-.027*i,.218,.583,.032,[wood,bone,teak,lightAsh,ochre][(i+5)%5],walnut,[0,0,-a])
            }
            rod([0,.153,-.234],[0,.153,.218],.037)
         }
      }else if(['茶筅','滴壶','茶盒','纸样'].includes(key)){
         foot();
         if(key==='滴壶'){
            spin(q,-.119,.064,0,[[0,0],[.183,0],[.215,.031],[.226,.207],[.163,.286],[.122,.318],[.144,.332],[.041,.39],[0,.39]],pine,glaze,26);
            q.disc(-.119,.473,0,.047,.048,wood,walnut,14);
            q.pipe([[-.301,.36,0],[-.516,.419,0],[-.541,.227,0],[-.303,.153,0]],.029,teak,walnut,8,24);
            q.pipe([[.039,.145,0],[.201,.183,0],[.359,.493,0],[.537,.529,0],[.598,.482,0]],.024,brass,bronze,8,26)
         }else if(key==='茶筅'){
            for(let s of both){
               const x=s*.282;
               q.disc(x,.212,0,.078,.297,bone,walnut,16);q.disc(x,.311,0,.081,.044,ink,linen,16);
               for(let j=0;j<23;j++){
                  const a=j*TAU/23,p=(r,h)=>[x+r*cos(a),h,r*sin(a)];
                  const tip=p(.191,.599);
                  rod(p(.069,.319),tip,.007,bone,walnut);rod(tip,p(.166,.657),.007,ivory,walnut)
               }
            }
         }else if(key==='茶盒'){
            round(q,0,.066,0,1.143,.508,.237,.045,teak,walnut);
            slat(0,.476,-.217,1.109,.398,.043,bone,walnut,[-.171,0,0]);
            for(let i=-2;i<=2;i++){
               slat(.215*i,.319,0,.176,.049,.418,parts[i+3],linen);
               strip(.215*i,.197,.262,.079,.067,honey)
            }
         }else{
            for(let j=0;j<3;j++){
               const p=(i,h)=>[(i-12)*.046,.142+h*.481,-.141+j*.137+.037*(i%2)];
               for(let i=0;i<24;i++)q.face(p(i,0),p(i+1,0),p(i+1,1),p(i,1),i%2?ivory:bone,linen)
            }
            slat(0,.109,0,1.187,.121,.407,teak)
         }
      }else if(['晶片','棱镜','波片','色夹','染夹','蓝绫','色片'].includes(key)){
         const glassy=['晶片','棱镜','波片'].includes(key),dye=['色夹','染夹','蓝绫'].includes(key);
         foot();
         if(dye){
            for(let s of both)rod([s*.593,.063,0],[s*.593,.689,0]);
            rod([-.642,.659,0],[.642,.659,0]);
            for(let i=0;i<5;i++){
               const x=(i-2)*.227,k=key==='色夹'?parts[i]:[sky,blue,indigo,navy,ivory][i];
               const p=(u,v)=>[x+.099*u,.641-v*(.431+.074*cos(i*1.42)),.046+.052*sin(3.71*u+i+.58*v)];
               for(let j=0;j<10;j++){
                  const a=j/5-1,b=a+.2;
                  for(let l=0;l<4;l++)q.face(p(a,l/4),p(b,l/4),p(b,l/4+.25),p(a,l/4+.25),l===2&&key==='蓝绫'?ivory:k,linen)
               }
               slat(x,.646,.038,.038,.132,.104,honey,bronze)
            }
         }else{
            const tones=glassy?[blue,teal,sky,ivory,pine,sky,navy]:parts;
            for(let i=-3;i<=3;i++){
               const x=i*.184,c=tones[i+3],h=.456+.131*cos(1.484*i);
               if(key==='棱镜'){
                  const p=(j,y)=>[x+.096*cos(TAU*j/3),y,.095*sin(TAU*j/3)];
                  for(let j=0;j<3;j++)q.face(p(j,.06),p(j,h+.06),p(j+1,h+.06),p(j+1,.06),c,glaze);
                  q.face(p(0,h+.06),p(1,h+.06),p(2,h+.06),p(2,h+.06),ivory,glaze)
               }else{
                  slat(x,.063+h*.5,0,.149,h,.201,c,glassy?i%2?glaze:R8.softGlass:walnut,[0,.183,0]);
                  if(glassy){
                     slat(x,h+.066,0,.149,.02,.201,honey,bronze,[0,.183,0]);
                     for(let s of both)slat(x+.068*s,.064+h*.5,.142,.009,h,.014,teal,glaze)
                  }
               }
            }
            strip(0,.141,.163,1.305,.062,honey)
         }
      }else if(['潜镜','脚蹼','徒步鞋','取景','水准'].includes(key)){
         foot();
         if(key==='水准'){
            for(let s of both)rod([s*.306,.064,.026],[0,.458,.026],.027,wood,walnut);
            q.disc(0,.412,0,.113,.074,honey,bronze,14);
            const p=d=>[d,.534,d*.299];
            rod(p(-.491),p(.245),.087,blue);rod(p(.244),p(.479),.109,honey);rod(p(.466),p(.531),.127,ink);
            rod(p(-.624),p(-.484),.048);q.disc(.067,.648,0,.047,.084,honey,bronze,12)
         }else if(key==='脚蹼'||key==='徒步鞋'){
            for(let s of both){
               const x=.269*s;
               if(key==='脚蹼'){
                  const p=(u,k)=>[x+(.098+.127*k)*u,.064+.624*k,.114-.166*k+.026*sin(u*9)];
                  for(let i=0;i<16;i++){
                     const a=i/8-1,b=a+.125;
                     q.face(p(a,0),p(b,0),p(b,1),p(a,1),i%5?blue:honey,linen)
                  }
                  ring(x,.161,.136,.09)
               }else{
                  round(q,x,.064,.021,.316,.609,.076,.118,ink,walnut);
                  round(q,x,.136,-.131,.286,.287,.328,.086,wood,linen);
                  round(q,x,.137,.126,.291,.329,.132,.091,ochre,linen);
                  for(let j=0;j<4;j++)strip(x,.261+.043*j,.025,.207,.018,ivory,linen)
               }
            }
         }else for(let s of both){
            const x=.254*s;
            if(key==='潜镜'){
               pin(x,.303,.011,.208,teal);ring(x,.303,.071,.209,ink,.03);
               if(s===1)strip(0,.362,.092,.124,.067,honey);
               q.pipe([[x,.51,.081],[x,.594,-.04],[0,.622,-.141]],.023,navy,linen,6,12)
            }else{
               for(let j of both){
                  const X=x+.103*j;
                  rod([X,.171,.148],[X,.452,-.134],.091,pine);
                  rod([X,.154,.161],[X,.243,.069],.103,ink);
                  rod([X,.457,-.136],[X,.511,-.191],.063);
                  rod([X,.152,.164],[X,.132,.185],.074,blue,glaze)
               }
               slat(x,.27,0,.27,.06,.073,teak);
               slat(x,.161,-.052,.07,.215,.157,wood)
            }
         }
      }else if(['弯模','曲线','拱模','桥架','梁样'].includes(key)){
         foot();
         const bridge=key==='桥架'||key==='梁样',curve=key==='曲线'||key==='弯模';
         for(let s of both){
            const p=t=>[.594*t,.095+(curve?.286+.221*sin(3.44*t):key==='梁样'?.371:.474*(1-t*t)),s*.153];
            for(let i=-8;i<8;i++){
               const a=i/8,b=a+.125;
               rod(p(a),p(b),.034,key==='曲线'?blue:lightAsh,walnut);
               if(bridge)rod(p(a),[.594*(i%2?a:b),.107,s*.153],.012);
               if(s>0&&!(i%3))rod(p(a),[.594*a,p(a)[1],-.153*s],.014,honey,bronze)
            }
            if(bridge)slat(0,.116,s*.153,1.256,.067,.082,teak);
            if(curve)for(let u of [-.84,.345])rod([u*.594,.065,s*.153],p(u),.013)
         }
      }else if(['信号灯','月灯','墨盒','笔架','瓶塞','标本','潮尺','标尺'].includes(key)){
         foot();
         if(key==='月灯'||key==='信号灯'){
            for(let s of both){
               const x=s*.279,c=key==='月灯'?ivory:s<0?coral:pine;
               q.disc(x,.11,0,.167,.093,honey,bronze,18);
               q.disc(x,.323,0,.132,.37,c,glaze,18);
               spin(q,x,.48,0,[[0,0],[.183,0],[.165,.048],[.082,.121],[0,.121]],teak,walnut,16);
               for(let k of both)rod([x+k*.15,.113,0],[x+k*.15,.486,0],.011);
               ring(x,.596,0,.072)
            }
         }else if(key==='标尺'||key==='潮尺'){
            for(let i=-2;i<=2;i++){
               const x=i*.209,h=.497+i*.057;
               slat(x,.064+h*.5,0,.148,h,.058,key==='潮尺'?ivory:bone,walnut);
               for(let j=0;j<h/.045;j++)strip(x,.071+j*.045,.044,j%4?.041:.126,.012,j%4?navy:clay,walnut)
            }
            strip(0,.109,.069,1.219,.046,honey)
         }else if(key==='笔架'){
            for(let j of both)rod([j*.51,.068,0],[j*.51,.418,0]);
            for(let h of [.149,.366])rod([-.523,h,0],[.523,h,0],.025,wood,walnut);
            for(let i=-3;i<=3;i++){
               const x=i*.128,H=.595+.059*cos(i);
               rod([x,.064,.019],[x,H,.031],.018,teak,walnut);rod([x,H,.031],[x+.011,H+.071,.033],.009)
            }
         }else{
            const jar=key==='标本';
            for(let i=-2;i<=2;i++){
               const x=i*.247,h=jar?.382+.074*cos(2*i):key==='瓶塞'?.217+.055*sin(i):.257;
               if(key==='瓶塞')spin(q,x,.064,0,[[0,0],[.069,0],[.091,h],[.104,h+.019],[.103,h+.074],[0,h+.074]],bone,walnut,11);
               else{
                  spin(q,x,.064,0,[[0,0],[.102,.011],[.097,h-.046],[.067,h],[.067,h+.053],[.054,h+.053]],jar?sky:parts[i+3],jar?glass:glaze,14);
                  q.disc(x,h+.126,0,.082,.059,honey,bronze,13);
                  if(jar)for(let s of both)rod([x+.091*s,.079,0],[x+.064*s,h+.107,0],.005,blue,glaze)
                  if(jar)q.disc(x,.154,0,.069,.177,parts[i+3],stone,8)
               }
            }
         }
      }else if(['叶夹','海藻','羽片','贝壳'].includes(key)){
         const shell=key==='贝壳',feather=key==='羽片';
         for(let i=-1;i<=1;i++){
            const x=i*.437,dye=feather?[honey,sky,ivory][i+1]:[leaf,pine,0x92a775][i+1];
            slat(x,.321,-.073,.412,.642,.071,bone,walnut);
            strip(x,.328,-.017,.376,.574,feather||shell?navy:ivory,linen);
            strip(x,.599,.016,.105,.079,brass);
            const p=(u,w)=>{
               const a=sin(u*PI),r=.024+.113*a;
               return [x+.033*sin(u*4+i)+w*r,.103+u*.446,.051-.036*w*w]
            };
            if(shell){
               const edge=j=>[x+.183*sin(j*.116),.191+.302*cos(j*.116),.046+.009*(j%2)];
               for(let j=-10;j<10;j++)q.face([x,.141,.079],edge(j),edge(j+1),[x,.141,.079],j%2?ivory:ochre,linen)
            }else for(let j=0;j<16;j++){
               const a=j/16,b=(j+1)/16;
               rod(p(a,0),p(b,0),.005,honey);
               for(let s of both){
                  const w=s*(feather?.71+.256*(j%2):key==='海藻'?.596+.391*cos(j*2.419):1);
                  q.face(p(a,0),p(a,w),p(b,w*.887),p(b,0),s===-1?dye:feather?bone:leaf,linen)
               }
            }
         }
      }else if(key==='梭架'||key==='经线'){
         foot();
         for(let s of both)rod([.582*s,.067,0],[.582*s,.68,0],.039,teak,walnut);
         for(let h of [.146,.619])rod([-.681,h,0],[.681,h,0],.043,wood,walnut);
         for(let i=-10;i<=10;i++)rod([i*.051,.145,.018],[i*.051,.614,.018],.009,i%3?ivory:indigo,linen);
         for(let j=0;j<(key==='经线'?9:3);j++)rod([-.539,.202+.033*j,.038],[.539,.202+.033*j,.038],.012,j%2?coral:blue,linen);
         if(key==='梭架')q.pipe([[-.488,.319,.062],[0,.414,.062],[.488,.319,.062],[0,.275,.062],[-.488,.319,.062]],.024,bone,walnut,6,23)
      }
   }
   return {desk,island,dining,harbour,garden,sill,cabinet,serving,sheet,gull,companion,compass,coil,sailCases46}
 })();

 // The Mast · selected rooms, numbered as the lift is numbered. Each line
 // fixes the inner room, seaward station, backdrop, wall cut, light and floor.
 const sailCorner45=(()=>{
   const plan45=[
     null,['迎客','短歇'],['桥阅','候船'],
     ['山谷','画案','ridges','长卷','云团','地形'],['分规','横窗','islands','舷窗','轨迹','海图'],
     ['鸟台','错椅','plate143','书匣','飞羽','甲板'],['路书','背靠','plate123','分册','格栅','拼席'],
     ['回湾','并肩','tide','扇骨','风翼','地形'],['海读','分灯','glass','波壁','流光','海图'],
     ['光环','南风','orchids','扇骨','纸莲','环毯'],['制图','斜案','plate86','长卷','尺灯','甲板'],
     ['工台','样册','plate126','屏褶','飞羽','拼席'],['书列','长阅','plate140','书匣','格栅','编边'],
     ['工台','背靠','plate132','波壁','风翼','编边'],['瓶信','舷角','plate81','舷窗','轨迹','甲板'],
     ['工台','双读','veil','分册','云团','拼席'],['观星','并肩','clock','星图','星轨','星盘'],
     ['讲图','画案','towers','格墙','尺灯','甲板'],['船台','斜案','plate16','扇骨','格栅','海图'],
     ['邮案','书信','plate51','书匣','双罩','编边'],['透光','光台','roof','格墙','流光','星盘'],
     ['灯塔','舷角','pier','星图','轨迹','海图'],['晚宴','双席','quay','长卷','双罩','格席'],
     ['岛图','双读','plate9','分册','星轨','地形'],['书笺','样册','yellowpier','书匣','纸莲','编边'],
     ['栖木','横窗','shoalbird','屏褶','飞羽','格席'],['潮盘','错椅','shellpool','波壁','云团','环毯'],
     ['雾廊','望海','plate72','长卷','流光','甲板'],['蓝染','绢廊','plate68','屏褶','风翼','编边'],
     ['月室','并肩','wheel','星图','星轨','环毯'],['艇尾','横窗','plate91','舷窗','双罩','甲板'],
     ['工台','舷角','dawn','扇骨','格栅','格席'],['讲席','面海','delta','格墙','城灯','格席'],
     ['领航','画案','plate89','舷窗','尺灯','海图'],['湖岸','双龛','plate121','书匣','飞羽','地形'],
     ['竹室','松风','plate19','竹影','茧灯','拼席'],['船亭','茶亭']
   ];
   const goldTone=0xe4bc76,cream=0xffe7b1,twine=0xbd9754,milk=0xf4e0bb,marine=0x204558,pine=0x385d51,lagoon=0x397879,flint=0x526065,
     camel=0xc39263,plum=0x633c43,reed=0xb8a078,blue=0x354f76,coral=0xbe6246;
   const tableware=new Map(),instances=[];
   // Window shelf offsets in the existing renderer use the absolute
   // collision-row number as their random seed. Finish the Mast's own
   // full-detail and window passes first. Stage only its net growth while
   // the remaining windows are assembled, then restore the original order
   // before the collision grid is indexed. No stand-ins or repeated rows.
   let growth=0,tail=null,insertAt=0;
   function stage(){
      if(growth>0){
         insertAt=architecture.solids.length-growth;
         tail=architecture.solids.splice(insertAt,growth)
      }
   }
   function commit(){
      if(tail){architecture.solids.splice(insertAt,0,...tail);tail=null}
   }
   // Reuse the bistro's Blender cuts, including its pore UVs and stitched
   // normal atlas. Batch across *visible* galleries only, never per-floor.
   function place(m,key,x,y,z,a=0){
      instances.push({owner:m.parent,key,x,y,z,transform:new T.Matrix4().makeRotationY(a).setPosition(x,y,z),tier:2})
   }
   function ready(){
      const horizon=packScene9.horizon(),kit=WindowSet103.audit(),group45=group('风帆 · 弯木椅与瓷杯',root);
      for(const k of ['chair','table','cup','posy']){
         const count=instances.filter(p=>p.key===k).length;
         for(let tier=0;tier<3;tier++){
            const obj=new T.InstancedMesh(kit.geometry(k,tier),kit.satin,count);
            obj.name='风帆 · '+k+' '+tier;obj.visible=false;obj.count=0;obj.receiveShadow=true;
            obj.instanceMatrix.setUsage(T.DynamicDrawUsage);group45.add(obj);
            tableware.set(k+tier,{obj,n:0,select:packScene9.selected(obj)})
         }
      }
      detailCallbacks.push((camera,quality)=>{
         const p=camera.position;if(camera.isPerspectiveCamera)horizon.moved(camera,true);
         const near=quality===0?0:quality===1?1.651:2.781,mid=quality===0?3.218:quality===1?4.644:6.912;
         for(const set of tableware.values())set.n=0;
         for(let i=0;i<instances.length;i++){
            const r=instances[i];if(!r.owner.visible)continue;
            const d=hypot(p.x-r.x,p.z-r.z,p.y-r.y-.38);
            if((r.key==='cup'||r.key==='posy')&&d>17||camera.isPerspectiveCamera&&horizon.outside(r.x-p.x,r.z-p.z,1.136,false))continue;
            const scale=r.key==='cup'?.71:r.key==='posy'?.583:r.key==='chair'?.825:1;
            r.tier=near&&d<near*scale+(r.tier===0?.27:0)?0:d<mid*scale+(r.tier<2?.42:0)?1:2;
            const set=tableware.get(r.key+r.tier),n=set.n++;
            if(set.select.set(n,i))set.obj.setMatrixAt(n,r.transform)
         }
         for(const set of tableware.values())set.select.flush(set.n)
      })
   }
   function seatAction(picks,title){
      let i=0;
      const s={kind:'salon10',title,pad:false,buttons:[
        ['KeyE','手冲体验',()=>Life9.open('service','cafe'),'main'],
        ['KeyC','换座',()=>{i=(i+1)%picks.length;s.pan=s.tilt=0}],
        ['KeyF','留影',()=>Trips.snapshot(title)],['KeyQ','起身',()=>Trips.leave()]],
        tick(){Trips.status(title,'第 '+(i+1)+' 席 / '+picks.length+'　拖动环顾，按 C 换座。')},
        lens(){const [x,y,z,a]=picks[i];Trips.camera(x,y,z,PI-a+s.pan,clamp(-.146+s.tilt,-1,1),69)}
      };
      return Trips.begin(s)
   }
   // The loose seats and the static frame share their centres and yaw.
   // The arced cover follows the same seven radial cuts as its timber base.
   function settle(m,x,y,z,turn,dye,arc=false,cover=0){
      const w=arc?.85:2.207;
      fit(m,'sailCorner45 · '+(arc?'弧形榫座':'双座木架'),x,y,z,q=>{
         if(arc){
           const band=(a,b,y,h,c,s)=>curveBand(q,0,0,a,b,y,h,-1.196,1.196,c,s,35);
           band(2.13,2.794,0,.129,0x53392d,walnut);
           band(2.092,2.812,.123,.183,brass,bronze);
           band(2.021,2.884,.179,.343,teak,walnut);
           band(2.755,2.912,.337,.781,wood,walnut);
           band(2.762,2.931,.782,.814,brass,bronze)
         }else{
           round(q,0,0,0,w-.237,.664,.091,.121,ink,walnut);
           round(q,0,.083,0,w,.866,.183,.112,teak,walnut);
           round(q,0,.262,0,w-.027,.859,.036,.117,brass,bronze);
           q.panel(0,.416,-.416,w-.11,.331,.136,wood,walnut,.03);
           for(let s of [-1,1])q.panel(s*(w/2-.069),.452,0,.155,.465,.808,lightAsh,walnut,.066)
         }
      },turn,arc?[.806,1,.806]:1);
      const seat=Upholstery103.attach(m.parent,{x,y,z,width:w,arc,color:dye,
         back:arc?0x80a5a3:dye,jade:0x406454,apricot:0xb87c53,throw:cover,yaw:turn});
      if(arc)seat.parent.scale.set(.806,1,.806)
   }
   function flooring(m,x,y,z,kind,a=0,span=1){
     fit(m,'sailCorner45 · 地面 '+kind,x,y,z,q=>{
       const disk=kind==='环毯'||kind==='星盘'||kind==='地形';
       const color=({'环毯':0x7ca39e,'星盘':0x284964,'地形':0x859079,'甲板':0xbb9269,'海图':0xb6ac98,'格席':0x405762,'编边':0xc69f76,'拼席':0xc0af81})[kind];
       if(disk){
          const on=(u,r)=>[r*cos(u),.008,r*sin(u)];
          q.disc(0,.004,0,2.394,.006,color,linen,68);
          for(let i=0;i<3;i++)curveBand(q,0,0,2.144+i*.083,2.157+i*.088,.006,.008,0,TAU,i===1?brass:milk,linen,56);
          const count=kind==='星盘'?48:14;
          for(let j=0;j<count;j++){
             const t=j*TAU/count;
             if(kind==='星盘'){
                const r=j%4?2.025:1.765;
                q.face(on(t,r),on(t+.008,r),on(t+.008,2.12),on(t,2.12),milk,linen)
             }else{
                const p=(u,b)=>on(t+.406*u,kind==='地形'?1.824+.186*sin(t*4+u*1.582)+b:1.705+.345*sin(PI*u)+b);
                for(let k=0;k<6;k++)q.face(p(k/6,0),p(k/6,.026),p((k+1)/6,.026),p((k+1)/6,0),milk,linen)
             }
          }
       }else{
          const woodFloor=kind==='甲板',grass=kind==='拼席';
          round(q,0,.001,0,4.791,3.814,.005,grass?.031:woodFloor?.234:.546,color,woodFloor?walnut:linen);
          if(grass||woodFloor){
             const count=grass?4:15;
             for(let i=0;i<count;i++){
                const x=(i-(count-1)/2)*4.56/count;
                q.panel(x,.007,0,4.56/count-.012,.002,3.674,i%2?color:grass?0xd9cb9d:0x9c704e,woodFloor?walnut:linen);
                if(i>0)q.panel(x-2.28/count,.008,0,grass?.044:.009,.003,3.684,grass?pine:0x754934,linen)
             }
          }else{
             for(let s of [-1,1]){
                q.panel(s*2.227,.008,0,.022,.002,3.072,milk,linen);
                for(let j of [-1,1]){
                   q.panel(0,.008,s*(1.653+j*.067),4.26,.002,.031,milk,linen)
                }
                for(let i=-11;i<=11;i++){
                   const X=i*.172,Z=s*1.477,v=kind==='海图'?.039*cos(i*.62):.047;
                   q.face([X-.068,.008,Z],[X,.008,Z+v],[X+.068,.008,Z],[X,.008,Z-v],i%2?milk:camel,linen)
                }
             }
          }
       }
     },a,[span,1,span*(kind==='地形'?.861:1)])
   }
   function backdrop(m,v,x,z){
      const y=v.y,[,,stem,cut]=plan45[v.n+1],square=['shoalbird','shellpool','yellowpier'].includes(stem);
      const shelf=cut==='书匣',wide=cut==='长卷'||cut==='格墙',roundel=cut==='舷窗'||cut==='星图';
      const paper=cut==='竹影'||cut==='屏褶',fan=cut==='扇骨';
      const W=square?2.148:wide?4.246:roundel?2.526:shelf?2.859:fan?3.091:3.596;
      const h=square?W:W*9/16,X=shelf?-.693:cut==='分册'?.678:cut==='竹影'?-.562:0;
      const pale=cut==='长卷'||fan||paper;
      const dye=fan?0xb68d63:paper?0xcbbe98:shelf?0x664432:cut==='星图'?0x232e48:cut==='格墙'?0x25383b:cut==='波壁'?marine:0xb69d78;
      // The full original folio remains readable from the service aisle.
      // The room face has a work from the island collection at its own aspect.
      bodyAt(x,z+.074,5.582,.544,y,y+3.306,'showcase');
      m.panel(x,y+1.643,z,5.484,3.286,.271,dye,pale?stone:walnut);
      m.panel(x,y+1.714,z-.151,4.491,2.311,.036,teak,walnut);
      R8.printOn(m.parent,folio(1,v.n),x,y+1.714,z-.174,4.334,2.167,PI,false);
      const pos=x+X,Y=y+1.712;
      m.panel(pos,Y,z+.185,W+.132,h+.132,.091,ink,walnut);
      m.panel(pos,Y,z+.236,W+.069,h+.069,.021,brass,bronze);
      Art103.print(m.parent,Art103.index(stem),pos,Y,z+.251,W,h);
      fit(m,'sailCorner45 · 画架 '+cut,x,y,z,q=>{
         q.panel(0,.163,0,5.554,.326,.36,teak,walnut);
         q.panel(0,.258,.188,5.481,.041,.027,creme,lamp);
         q.panel(0,3.218,.136,5.592,.164,.623,dye,walnut);
         q.panel(0,3.101,.387,5.354,.048,.078,pearl,lamp);
         // A fluted shell, rebated side shelves or a split reed screen.
         if(shelf||cut==='分册'){
            const s=shelf?1:-1;
            bookrack(q,1.98*s,.328,.084,1.198,2.674,shelf?215:673);
            q.panel(1.98*s,3.045,.268,1.266,.063,.176,creme,lamp)
         }
         if(roundel){
            q.hoop(0,1.718,.173,1.528,.064,brass,bronze,'z',64);
            q.hoop(0,1.718,.181,1.617,.017,chalk,lamp,'z',64);
            for(let j=0;j<28;j++){
               const a=TAU*j/28;
               q.pole([1.53*cos(a),1.718+1.53*sin(a),.189],[1.53*cos(a),1.718+1.53*sin(a),.264],.017,milk,bronze,6)
            }
         }
         for(let s of [-1,1]){
            if((s===1&&shelf)||(s===-1&&cut==='分册'))continue;
            if(fan){
               for(let j=0;j<16;j++){
                  const k=j/15,P=[s*1.651,.387,.152],B=[s*(1.68+.987*min(1,k*2)),3.089-2.59*max(0,k*2-1),.171];
                  q.pole(P,B,j%4?.016:.026,j%4?brass:milk,j%4?bronze:lamp,6)
               }
            }else if(paper||cut==='波壁'){
               const start=s<0&&cut==='竹影'?2.432:cut==='竹影'?1.334:1.86;
               const p=(u,v)=>[s*L(start,2.713,u),.327+2.77*v,.207+.047*cos(u*TAU*6+v*.875)+.012*sin(u*TAU*12)];
               for(let j=0;j<48;j++){
                  const a=j/48,b=(j+1)/48;
                  q.face(p(a,0),p(b,0),p(b,1),p(a,1),paper?milk:0x77a6a3,linen)
               }
               if(paper)for(let j=0;j<7;j++)q.panel(s*(start+2.713)/2,.488+j*.411,.284,2.747-start,.024,.036,teak,walnut)
            }else{
               const n=cut==='分册'?2:6,span=wide?.429:roundel?.898:shelf?.431:cut==='分册'?.192:1.386;
               for(let j=0;j<n;j++)q.panel(s*(2.674-j*span/n),1.711,.185,.048,2.758,.143,
                 j===n-1?goldTone:wide?teak:lightAsh,j===n-1?bronze:walnut,0,[0,s*.251,0])
            }
         }
      })
   }
   function shade(q,x,z,len,diameter,tint,pleats=16){
      const Y=3.807-len,r=.5*diameter;
      q.disc(x,3.741,z,.099,.121,brass,bronze,10);
      q.disc(x,Y+len*.5,z,.011,len,brass,bronze,6);
      q.disc(x,Y-.044,z,.057,.101,teak,walnut,12);
      const p=(j,t)=>{
         const a=PI*j/pleats,u=r*(.403+.601*sin(t*2.73))*(j%2?1:.914);
         return [x+u*cos(a),Y-.087-t*r*1.463,z+u*sin(a)]
      };
      for(let j=0;j<2*pleats;j++)for(let k=0;k<5;k++){
         const a=k/5,b=(k+1)/5;
         q.face(p(j,a),p(j+1,a),p(j+1,b),p(j,b),j%2?tint:milk,j%2?linen:lamp)
      }
      for(let t of [0,1])q.hoop(x,p(0,t)[1],z,r*(t?.62:.414),.013,brass,bronze,'y',23);
      q.disc(x,p(0,1)[1],z,r*.574,.017,cream,lamp,18)
   }
   function lights(m,x,y,z,style,a=0){
      fit(m,'sailCorner45 · 灯 '+style,x,y,z,q=>{
         if(style==='纸莲'||style==='茧灯'||style==='云团'){
            const count=style==='纸莲'?5:style==='茧灯'?1:3;
            if(count>1)q.disc(0,3.742,0,1.526,.118,style==='纸莲'?0x855536:0xc4b29e,walnut,51);
            for(let j=0;j<count;j++){
               const b=TAU*j/count,r=count===1?0:count===3?.737:.984;
               shade(q,r*cos(b),r*sin(b),.668+.249*sin(b*2+.452),count===1?1.136:.677+.112*cos(b),style==='云团'?0xe3edeb:cream)
            }
            if(count===1){
               for(let s of [-1,1])for(let j=0;j<8;j++)
                 q.panel(s*(.729+.219*j),3.674,0,.104,.161,3.611-abs(j-2)*.132,teak,walnut)
            }
         }else if(style==='星轨'||style==='轨迹'||style==='城灯'){
            for(let i=-1;i<=1;i++){
               const r=1.144+.161*i,H=2.881+.159*i;
               const p=(t,l=0)=>[cos(t)*r*(style==='城灯'?1.43:1),H+.217*sin(t+i*.981)+l,sin(t)*r*(style==='城灯'?.696:1)];
               for(let j=0;j<44;j++){
                  const a=j*TAU/44,b=(j+1)*TAU/44;
                  q.face(p(a),p(b),p(b,.088),p(a,.088),i?brass:marine,bronze);
                  q.face(p(a),p(b),p(b,-.036),p(a,-.036),milk,lamp);
                  if(j%11===0){const v=p(a,.089);q.pole(v,[v[0],3.808,v[2]],.009,brass,bronze,5)}
               }
            }
            if(style==='星轨')for(let j=0;j<13;j++){
               const X=.866*cos(j*2.398),Z=.866*sin(j*2.398),h=.617+.841*hash(j,409);
               q.disc(X,3.81-h*.5,Z,.005,h,brass,bronze,4);q.bulb(X,3.81-h,Z,.047,.047,.047,pearl,lamp)
            }
         }else if(style==='流光'||style==='风翼'||style==='飞羽'){
            const cloth=style==='风翼',n=cloth?5:9;
            for(let j=0;j<n;j++){
               const v=(j/(n-1)-.5)*2,k=style==='流光'?.161:.351;
               const p=(u,d)=>[u*(2.241-.403*v*v),2.989+.246*u*u+k*sin(2.83*u+v*2)+d,v*1.573+.133*sin(PI*u)];
               for(let i=0;i<24;i++){
                  const t=i/12-1,s=t+1/12;
                  q.face(p(t,0),p(s,0),p(s,.183),p(t,.183),j%2?teak:milk,j%2?walnut:linen);
                  q.face(p(t,0),p(s,0),p(s,-.037),p(t,-.037),cream,lamp);
                  if(cloth){
                     const P=(u,b)=>{const a=p(u,b*.183-.102*sin(PI*b));a[2]+=.623*b;return a};
                     for(let b=0;b<4;b++)q.face(P(t,b/4),P(s,b/4),P(s,b/4+.25),P(t,b/4+.25),j%2?milk:0xd6ebdf,linen)
                  }
               }
               for(let s of [-.836,.836]){const b=p(s,.179);q.pole(b,[b[0],3.814,b[2]],.011,twine,bronze,5)}
            }
         }else{
            const twin=style==='双罩';
            for(let s of [-1,1]){
               if(twin)shade(q,s*.856,0,.797+s*.101,.827,s>0?marine:milk);
               else{
                  const z=s*.642;
                  for(let k of [-1,1])q.disc(k*1.371,3.397,z,.011,.834,brass,bronze,6);
                  q.panel(0,2.983,z,3.461,.118,.194,teak,walnut);
                  q.panel(0,2.905,z,3.316,.047,.114,cream,lamp)
               }
               if(style==='格栅')for(let i=0;i<8;i++)q.panel(s*(.164+i*.276),3.659,0,.105,.234,3.531,lightAsh,walnut)
            }
         }
      },a)
   }
   function truss(m,x,y,z,h){
      fit(m,'sailCorner45 · 过桥灯',x,y,z,q=>{
         for(let s of [-1,1]){
            const p=u=>[1.694*u,3.124+.412*(1-u*u),s*.493];
            q.panel(0,3.127,.493*s,3.528,.091,.111,teak,walnut);
            q.panel(0,3.057,.493*s,3.465,.043,.09,creme,lamp);
            for(let i=-6;i<6;i++){
               const a=i/6,A=p(a);
               q.pole(A,p(a+1/6),.027,brass,bronze,7);
               if(i!==-6)q.pole([A[0],3.122,A[2]],A,.009,brass,bronze,5)
            }
            for(let t of [-.831,.831]){
               const [U,Y,V]=p(t);
               q.pole([U,Y,V],[U,h,V],.012,brass,bronze,7)
            }
         }
         for(let i=-4;i<=4;i++)q.panel(i*.339,3.078,0,.079,.076,1.136,lightAsh,walnut)
      })
   }
   function trestle(q){
      // Raised lips, paired trestles, stretcher, wedged brass cleats.
      for(let s of [-1,1]){
         const x=.958*s;
         for(let j of [-1,1]){
            q.panel(x,.379,.287*j,.114,.739,.091,teak,walnut,.014,[-j*.196,0,0]);
            q.panel(x,.066,.352*j,.121,.061,.096,brass,bronze,.009)
         }
         q.panel(x,.681,0,.139,.122,.829,wood,walnut,.019);
         q.panel(x,.224,0,.104,.109,.684,teak,walnut,.014);
         q.panel(s*1.046,.233,0,.057,.181,.083,brass,bronze,.013)
      }
      q.panel(0,.236,0,2.187,.089,.069,wood,walnut,.012);
      round(q,0,.727,0,2.941,1.019,.071,.244,lightAsh,walnut);
      round(q,0,.798,0,2.889,.975,.011,.231,brass,bronze);
      round(q,0,.809,0,2.847,.934,.012,.216,0x45645c,linen)
   }
   function floorChair(q){
      // Use a sewn seat and back from the resort's real cut patterns on a
      // low laminated bentwood frame. No new per-chair canvas or lights.
      const shell=Upholstery103.geometry({width:1.663,color:0xddc28b,back:0x6e835b},1);
      for(let p of ['seat0','back0']){
         const piece=Upholstery103.piece(shell,p);
         const pad=draw(q.parent,piece,Upholstery103.material(),'风帆 · 低座滚边',false);
         if(p==='seat0')pad.position.set(0,.088,.047);
         else pad.position.set(0,.23,-.338)
      }
      shell.dispose();
      round(q,0,.013,0,.716,.789,.084,.105,wood,walnut,4);
      for(let s of [-1,1]){
         q.pipe([[s*.297,.043,.349],[s*.297,.043,-.273],[s*.289,.131,-.38],[s*.28,.413,-.439],[s*.281,.682,-.477]],.028,teak,walnut,7,16);
         q.panel(s*.29,.284,-.418,.073,.047,.071,brass,bronze,.008)
      }
      q.pipe([[-.308,.631,-.474],[0,.664,-.506],[.308,.631,-.474]],.035,wood,walnut,8,15)
   }
   function readingLamp(q){
      q.disc(0,.038,0,.206,.076,ink,bronze,20);
      q.disc(0,.083,0,.164,.019,brass,bronze,16);
      q.pipe([[0,.087,0],[0,1.112,0],[.024,1.547,.027],[.203,1.739,.098],[.503,1.703,.113],[.587,1.525,.077]],.022,brass,bronze,8,22);
      spin(q,.588,1.539,.077,[[0,.061],[.068,.061],[.084,.013],[.221,-.146],[.217,-.166],[.165,-.161],[.068,-.055]],pine,glaze,24);
      q.disc(.588,1.387,.077,.182,.026,pearl,lamp,18)
   }
   function rostrum(q){
      // The outward curve of the rail is echoed by a perforated lectern.
      round(q,0,.003,0,.891,.576,.081,.104,wood,walnut);
      for(let s of [-1,1])q.panel(s*.307,.611,0,.057,1.101,.401,teak,walnut,.011);
      for(let j=-5;j<=5;j++)q.panel(j*.05,.596,.161-.003*j*j,.026,1.013,.08,brass,bronze);
      q.panel(0,1.117,0,.848,.083,.584,teak,walnut,.029,[-.171,0,0]);
      q.panel(0,1.129,.247,.696,.036,.041,brass,bronze);
      q.pipe([[.287,1.152,-.126],[.318,1.359,-.139],[.252,1.467,-.061],[.149,1.441,.087]],.012,ink,bronze,7,17);
      q.pole([.149,1.441,.087],[.107,1.423,.139],.029,iron,bronze,11)
   }
   function teaScreen(q){
      // Shaded paper wings of the summit tearoom; each ply has a visible
      // thickness and a lower shadow line. Leave the south-west corner open.
      for(let s of [-1,1]){
         q.panel(s*1.315,1.139,0,.089,2.278,.159,wood,walnut,.014);
         q.panel(s*1.315,.109,0,.116,.212,.201,brass,bronze)
      }
      q.panel(0,1.121,0,2.566,2.153,.028,0xf2dfb3,linen);
      for(let i=0;i<9;i++)q.panel((i-4)*.316,1.146,0,.023,2.153,.086,teak,walnut);
      for(let i=0;i<=6;i++){
         const h=.128+i*.342;
         q.panel(0,h,0,2.616,.038,.09,teak,walnut)
      }
      q.panel(0,2.227,0,2.771,.081,.204,wood,walnut);
      q.panel(0,2.17,.085,2.519,.022,.045,cream,lamp);
      q.panel(0,.066,0,2.597,.132,.138,wood,walnut)
   }
   // The lift-facing seats have a separate, quieter place by the south
   // return. Positions follow the retreat of the facade, not the shaft.
   // Each row gives a use, offset along the glass, depth and side screen.
   const bays=[
     null,null,null,
     ['峡谷合读',-1.194,2.364,2],['共绘航道',-1.481,2.214,5],['海鸟短歇',-1.234,2.483,0],
     ['石径歇脚',-1.097,2.204,3],['听潮茶席',-1.374,2.462,1],['海下研读',-1.116,2.197,2],
     ['分茶灯下',-1.226,2.444,4],['岸线速写',-1.237,2.279,3],['配色对读',-1.328,2.185,0],
     ['雾影双读',-1.238,2.279,5],['迎风坐榻',-1.311,2.394,1],['漂流留笺',-1.29,2.161,4],
     ['叶影小座',-1.06,2.298,0],['等星双榻',-1.331,2.283,5],['屋脊速写',-1.077,2.203,3],
     ['海图核对',-1.227,2.164,4],['落款留笺',-1.083,2.229,1],['采光小座',-1.231,2.134,2],
     ['浮标远眺',-1.114,2.283,5],['二人晚茶',-1.231,2.108,3],['海岛坐榻',-1.221,2.138,4],
     ['蘸墨双读',-1.024,2.165,1],['等鸟双榻',-1.263,2.227,0],['潮池合读',-1.074,2.256,2],
     ['静水远眺',-1.158,2.188,5],['染坊歇脚',-1.154,2.216,1],['月下茶席',-1.132,2.196,4],
     ['甲板小座',-1.162,2.179,0],['航海核对',-1.119,2.169,3],['会后晚茶',-1.006,2.178,2],
     ['远洋短歇',-.949,2.094,4],['湖上研读',-.937,2.12,5],['竹影灯下',-.994,2.169,1]
   ];
   function shore(m,v,left,run){
      const start=architecture.solids.length;
      const [key,shift,depth,skin]=bays[v.n+1],Z=v.door-depth;
      const X=left+shift;
      corner(m,v,X,Z,4,'临海小席 · '+key,key);
      const u=left-lots[1].x+1.007,r=Z-lots[1].z;
      const turn=[-.221,.47,.318,-.137,.431,-.199][skin],h=skin===3?2.111:skin===0?2.238:2.683;
      run(u-turn,r-1.204,u+turn,r+.856,skin,0,h);
      if([4,7,8,9,12,14,15,16,19,21,22,24,27,28,29,31,35].includes(v.n+1)){
         const X=left-lots[1].x;
         run(X-.236,r-1.414,u-turn-(skin===3?.305:.22),r-1.257,skin===4?0:1,0,h-.163)
      }
      growth+=architecture.solids.length-start
   }
   function corner(m,v,x,z,which,title,variant){
      const start=architecture.solids.length;
      const f=v.n+1,[east,west,,,style,floor]=plan45[f],y=v.y;
      const design=variant||(which===0?east:west),spots=[],Y=y+.009;
      const fitAt=(name,u,w,fn,a=0,h=0,scale=1)=>fit(m,'sailCorner45 · '+name,x+u,Y+h,z+w,fn,a,scale);
      const block=(u,w,W,D,H,kind,a=0)=>bodyAt(x+u,z+w,W,D,y,Y+H,kind,a/rad);
      const sit=(u,w,a,h=1.239)=>spots.push([x+u+.063*sin(a),Y+h,z+w+.063*cos(a),a]);
      const prop=(key,u,w,h,a=0)=>place(m,key,x+u,Y+h,z+w,a);
      const chair=(u,w,a)=>{
         prop('chair',u,w,0,a);block(u,w,.566,.561,.977,'seat',a);sit(u,w,a)
      };
      const pad=(u,w,a)=>{
         fitAt('曲木地椅',u,w,floorChair,a);block(u,w,.735,.912,.809,'seat',a);sit(u,w,a,.964)
      };
      const bench=(u,w,a,c,cloth=0)=>{
         settle(m,x+u,Y,z+w,a,c,false,cloth);block(u,w,2.237,1.002,1.085,'sofa',a);
         for(let s of [-1,1])sit(u+s*.424*cos(a),w-s*.424*sin(a),a)
      };
      const crescent=(u,w,a,c)=>{
         settle(m,x+u,Y,z+w,a,c,true);
         for(let j=-3;j<=3;j++){
            const t=j*.342-a,U=u+1.977*sin(t),Z=w-1.977*cos(t);
            block(U,Z,.562,.783,1.087,'banquette',-t);
            sit(U,Z,-t)
         }
      };
      const lampStand=(u,w,a)=>{
         fitAt('悬臂灯',u,w,readingLamp,a);block(u,w,.397,.397,1.756,'stand')
      };
      const disc=(u,w,r,h,service='cup')=>{
         fitAt('磨石圆几',u,w,q=>table(q,0,0,0,.604,.526),0,0,[r/.604,h/.526,r/.604]);
         block(u,w,r*1.957,r*1.957,h+.025,'table');
         if(service==='tea'||service==='lamp'||service==='mist'){
            const key=service==='tea'?35:service==='mist'?27:9;
            fitAt('茶器 '+key,u,w,q=>sailItems103.serving(q,key),0,h,r*.752)
         }else if(service==='bloom')prop('posy',u,w,h);
         else{
            prop('cup',u-.154,w-.025,h,-.576);
            if(r>.348)prop('cup',u+.166,w+.049,h,2.788)
         }
      };
      const tableGroup=(u,w)=>{
         prop('table',u,w,0);block(u,w,1.378,1.378,.848,'table');
         prop('cup',u-.337,w+.173,.8235,.174);
         prop('cup',u+.387,w-.098,.8235,-2.711);
         prop('posy',u+.079,w-.338,.8235,.082)
      };
      const lectern=(u,w,a)=>{
         fitAt('弧面讲台',u,w,rostrum,a);block(u,w,.917,.591,1.478,'stand',a)
      };
      const long=(u,w,a,subject)=>{
         fitAt('双榫案',u,w,trestle,a);block(u,w,2.953,1.018,.841,'table',a);
         const g=group('风帆 · '+subject,m.parent,x+u,Y+.821,z+w,a),q=model(g,false);
         if(subject==='札记')volume(q,-.262,0,0,1,v.n,1.252);
         else sailItems103.sheet(q,subject,-.116,.003,0,1.521,.758);
         banker(q,1.082,0,-.269);
         for(let j=0;j<3;j++)q.pole([-.998-j*.058,.014,.25],[-1.018-j*.058,.014,-.266],.011,j?wood:brass,walnut,6)
         q.end()
      };
      const letter=(u,w,a)=>{
         fitAt('纸翼',u,w,teaScreen,a);
         block(u,w,2.698,.211,2.278,'screen',a)
      };
      const plant=(u,w)=>{
         fitAt('折枝',u,w,q=>urn(q,0,0,0,.783,pine,true));block(u,w,.638,.632,1.013,'planter')
      };
      if(which===4){
         const [key,,,skin]=bays[f],s=f%2?1:-1;
         const woodDeck=['拼席','环毯','格席','甲板','星盘','编边'][skin];
         flooring(m,x,y,z,woodDeck,0,.772);
         if(/核对|双读|航道|留笺/.test(key)){
            const script=/双读/.test(key)?'札记':/留笺/.test(key)?'信笺':f===31?'远航':'海图';
            long(.041,.299,s*.091,script);
            chair(-.661,-.702,.112*s);chair(.637,-.705,-.096*s)
         }else if(/坐榻|短歇|歇脚/.test(key)){
            bench(.143,-.463,.134*s,skin===0?0x9baa89:skin===1?blue:0xe1c788,skin===1?milk:0);
            disc(-.379,.69,.357,.533);disc(.618,.611,.254,.641,'bloom')
         }else if(/灯下|茶席|双榻/.test(key)){
            pad(-.921,-.373,.874);pad(.906,-.319,-.797);
            disc(.023,.356,.463,.356,/灯下/.test(key)?'lamp':'tea')
         }else if(/研读|远眺|晚茶/.test(key)){
            if(/晚茶/.test(key))tableGroup(.141,.092);
            else disc(.031,.198,.531,.712,/远眺/.test(key)?'mist':'bloom');
            chair(-1.02,-.142,1.25);chair(1.262,.033,-1.43)
         }else{
            const high=/速写/.test(key);
            if(high){
               long(.025,.402,-.116*s,'灯塔');chair(-.511,-.653,.13*s);chair(.671,-.728,-.096)
            }else{
               disc(-.124,.239,.393,.606);chair(-1.138,-.147,.751);chair(.859,-.249,-.567);
               if(/小座/.test(key))lampStand(1.466,.433,PI)
            }
         }
         fitAt('窗楣 '+skin,0,0,q=>{
            if(skin===1||skin===4)shade(q,0,0,.661,skin===1?.743:.646,skin===4?marine:cream,13);
            else if(skin===3||skin===5)spotBar(q,0,0,3.787,2.839);
            else for(let s of [-1,1])lantern(q,.829*s,3.8,.167*s,.742+.108*s,.331,skin?marine:brass)
         });
         spot(x+.194,y,z-1.35,1.256,title,()=>seatAction(spots,title));return
      }
      // East rooms, seaward retreats, high tea pavilions and the two shop
      // entrances all use the same cap on seat height, not a shared plan.
      if(which!==0){
         const mat=({松风:'拼席',双席:'环毯',望海:'编边',双龛:'地形',面海:'甲板',船亭:'编边',茶亭:'拼席',
           迎客:'甲板',候船:'格席',桥阅:'星盘',长谈:'环毯',短歇:'海图',旅人:'地形',绢廊:'格席',分灯:'星盘',长阅:'甲板',书信:'编边',光台:'环毯'})[design];
         const deck=mat||({'地形':'编边','拼席':'地形','海图':'格席','格席':'海图','编边':'环毯','甲板':'星盘','环毯':'甲板','星盘':'拼席'})[floor];
         flooring(m,x,y,z,deck,0,which===2?.784:.826)
      }else flooring(m,x,y,z,floor);
      switch(design){
         case '光环':
            crescent(.12,1.06,.159,0xead5ad);disc(.134,.736,.751,.587,'lamp');
            chair(1.367,1.338,-2.24);break;
         case '雾廊':
            // The two units step forward along the horizon. Both knees
            // face the water instead of looking across a matched pair.
            bench(-.894,-1.338,.18,0xe3d6bb,0x618182);
            bench(1.277,-.076,-.218,0x98b3b0);
            disc(-.741,-.127,.428,.683,'mist');disc(.994,1.13,.381,.521);break;
         case '讲席':
            lectern(1.196,-1.808,-.385);
            for(let i=-1;i<=1;i++)chair(.107+i*1.008,-.149+.222*(1-abs(i)),PI-.311+i*.276);
            for(let i of [-1,1])chair(-.134+i*1.145,1.164,PI-.365+i*.288);
            disc(1.91,-.491,.284,.816,'bloom');break;
         case '竹室':
            letter(1.862,-.247,-PI*.474);
            letter(.307,-1.996,.119);
            {
               fitAt('竹席 · 格栅茶台',-.247,.059,q=>{
                  for(let s of [-1,1]){
                     round(q,s*.531,0,0,.128,.711,.318,.041,teak,walnut);
                     q.panel(s*.531,.076,0,.143,.05,.714,brass,bronze)
                  }
                  round(q,0,.311,0,1.647,.964,.079,.173,wood,walnut);
                  round(q,0,.391,0,1.607,.918,.018,.168,brass,bronze);
                  round(q,0,.409,0,1.575,.89,.024,.155,ink,walnut)
               });
               fitAt('茶器 35',-.247,.059,q=>sailItems103.serving(q,35),0,.433,.674);
               block(-.247,.059,1.654,.971,.448,'table')
            }
            pad(-1.665,-.143,1.438);pad(.879,1.006,-2.229);pad(.052,-1.028,-.18);
            plant(1.237,-1.178);break;
         case '山谷':
            bench(-.368,-1.164,.282,0x99ac91);disc(-.15,.115,.45,.621);
            disc(.684,-.171,.263,.448,'bloom');chair(1.467,-.047,-1.67);lampStand(-1.832,-.59,0);break;
         case '分规':
            long(.096,-.329,.377,'海图');chair(-.258,.789,PI+.277);
            chair(.942,.429,-2.714);chair(-.575,-1.251,.303);break;
         case '鸟台':
            bench(-1.092,-.263,1.103,0xd7d1a9);
            disc(.119,.224,.453,.725,'bloom');chair(.679,-1.015,-.354);plant(1.732,-.242);break;
         case '路书':
            long(-.218,-.052,-.167,'石径');
            chair(-.915,.775,2.97);chair(.283,.996,2.946);lampStand(1.646,-.482,-2.017);break;
         case '回湾':
            crescent(.782,.534,.926,0xb0d1cd);disc(.321,.412,.642,.56);
            disc(1.359,1.153,.302,.691,'bloom');break;
         case '海读':
            bench(-1.294,-.117,PI/2,0x8db0bd,marine);
            long(.053,-.163,PI/2,'札记');chair(1.204,.283,-1.89);break;
         case '制图':
            long(-.218,-.526,-.316,'灯塔');chair(-.953,.371,-2.789);
            chair(.247,.691,2.883);plant(1.602,.204);break;
         case '书列':
            bench(-.463,-.892,0,0x95a67f,0x3d5b4c);disc(-.953,.336,.382,.666);
            disc(.333,.196,.357,.476,'bloom');chair(1.424,-.244,-.937);lampStand(-1.91,-.923,0);break;
         case '瓶信':
            bench(.783,-.983,-.117,0xdecaa2);
            bench(-1.348,.161,1.518,0x8aa8aa);disc(.041,.364,.491,.474);break;
         case '观星':
            crescent(-.37,1.066,-.346,0x8396ae);
            disc(-.181,.774,.611,.596);chair(-.378,1.872,2.819);break;
         case '讲图':
            long(.514,-.643,.092,'灯塔');chair(.855,.438,PI);chair(-.251,.458,PI);
            lectern(-1.571,-.489,.868);break;
         case '船台':
            bench(.124,-1.343,-.06,0x88a5a8);
            long(.229,-.075,-.081,'远航');chair(1.109,1.118,-2.777);break;
         case '邮案':
            long(-.263,-.188,.045,'信笺');chair(-.921,.857,PI);
            chair(.338,.844,PI);chair(-.42,-1.23,.145);lampStand(1.67,.148,PI);break;
         case '透光':
            tableGroup(.433,-.268);chair(1.561,-.306,-PI/2);
            chair(.046,.877,2.818);chair(-.69,-.386,1.339);chair(.528,-1.526,-.154);break;
         case '灯塔':
            bench(1.036,-.147,-1.169,0xb27a60);
            disc(-.108,.372,.462,.617,'lamp');
            lampStand(1.797,1.194,PI);chair(-1.42,-.229,1.093);break;
         case '晚宴':
            tableGroup(-.238,.026);
            for(let i=0;i<3;i++){
               const a=i*TAU/3+.123;
               chair(-.238+1.286*sin(a),.026-1.286*cos(a),-a)
            }
            fitAt('席上瓷器',1.648,.676,q=>{
               table(q,0,0,0,.368,.907);
               for(let i=0;i<5;i++)pot(q,0,.907+i*.043,0,3,.164,pearl,19)
            });block(1.648,.676,.737,.734,1.083,'table');break;
         case '岛图':
            long(.122,.104,.487,'岛链');chair(.172,-1.113,.166);
            chair(-1.471,-.388,1.119);chair(1.115,.731,-2.663);break;
         case '书笺':
            bench(.483,-1.046,-.177,0xe2ceaa);long(.014,.103,-.132,'信笺');
            chair(-.799,1.141,PI);break;
         case '栖木':
            plant(-1.622,-1.11);plant(1.642,-.79);
            bench(.053,-.966,.053,0x91af95);
            for(let s of [-1,1])disc(.703*s,.073,.359,.603,s>0?'bloom':'cup');break;
         case '潮盘':
            tableGroup(-.167,-.409);chair(.119,.754,-2.95);
            chair(-1.288,-.226,1.729);lampStand(.824,-1.37,-.56);plant(1.463,.555);break;
         case '蓝染':
            bench(.079,-1.333,.148,0x5d7694,0x253f5b);
            bench(1.616,.241,-PI/2,0xeee3cf);disc(.162,.143,.651,.448);
            pad(-1.034,.883,2.314);break;
         case '月室':
            pad(-.684,-.913,.58);pad(.723,-.862,-.664);pad(.153,1.163,-3.02);
            disc(0,.067,.489,.386,'lamp');lampStand(1.623,-.566,-1.926);break;
         case '艇尾':
            crescent(-.481,1.117,-.626,0xe4d2a9);
            tableGroup(-.441,.847);break;
         case '领航':
            long(.019,.067,-.368,'远航');chair(-.539,.962,2.821);
            chair(.917,-.733,-.414);chair(-1.562,-1.113,1.013);break;
         case '湖岸':
            bench(1.174,-.148,-1.352,0x8da497,0x3b5547);
            long(-.039,-.171,-1.406,'札记');chair(-1.112,-.237,1.624);break;
         // Low stations sit on the seaward side of the long return.
         case '南风':
            bench(-.691,-.592,.164,0xd6bf91);disc(-.607,.487,.406,.575);
            chair(1.266,-.053,-1.313);lampStand(1.603,.838,PI);break;
         case '望海':
            bench(-.832,-.819,.09,0x94b9b6,0x355761);disc(-.68,.289,.466,.731,'mist');
            chair(1.039,-.52,-.381);lampStand(1.685,-.757,PI);disc(1.181,.522,.321,.598);break;
         case '面海':
            for(let k of [-1,1]){
               chair(k*.691,-.826,-k*.209);chair(k*1.148,.076,-k*.187)
            }
            lectern(.216,1.189,-PI+.152);break;
         case '松风':
            pad(-1.105,-.464,.948);pad(1.032,-.48,-.923);
            disc(-.008,.092,.503,.38,'tea');lampStand(1.559,.59,-PI);break;
         case '绢廊':
            bench(.293,-.647,-.21,0x546f90,0xb4936d);pad(-1.421,.112,1.125);disc(.219,.517,.485,.468);break;
         case '分灯':
            lampStand(0,-.932,PI/2);chair(-.914,-.354,.489);chair(.951,-.318,-.517);
            disc(-.582,.51,.311,.582,'lamp');disc(.537,.494,.353,.61);break;
         case '长阅':
            long(.012,-.429,.035,'札记');chair(-.742,.62,PI);chair(.624,.625,PI);break;
         case '书信':
            long(-.235,.177,-.134,'信笺');chair(-.803,-.896,.049);chair(.33,1.274,PI);break;
         case '光台':
            pad(-1.166,-.236,1.217);pad(1.086,-.339,-1.172);disc(.024,.147,.535,.356,'lamp');break;
         case '双席':
            tableGroup(-.155,-.261);chair(-1.284,-.56,1.226);chair(1.011,.134,-1.887);break;
         case '双龛':
            bench(-1.228,.008,PI/2,0xc5ae82);
            bench(1.324,.007,-1.401,0x768b72);disc(.028,.417,.347,.76,'bloom');break;
         case '并肩':
            bench(.054,-.383,0,f===16?blue:0xbca375);disc(1.631,-.177,.331,.619);break;
         case '横窗':
            for(let k of [-1,1])chair(k*.795,-.267,-k*.246);
            disc(0,.139,.346,.59);break;
         case '背靠':
            chair(-.412,-.158,-1.254);chair(.413,.004,1.203);
            disc(-1.372,.174,.343,.682);disc(1.372,.363,.321,.598);break;
         case '双读':
            chair(-.707,.136,1.855);chair(.761,-.397,-1.196);disc(.006,-.094,.317,.751,'bloom');break;
         case '斜案':
            long(.027,-.375,.147,f===18?'远航':'灯塔');chair(-.695,.707,-2.897);chair(.808,.524,-2.969);break;
         case '画案':
            long(.059,.086,0,f===3?'石径':'海图');chair(-.628,-.911,0);chair(.629,-.911,0);break;
         case '样册':
            chair(-1.268,.046,1.391);chair(.982,-.414,-1.117);disc(-.157,.066,.521,.732,'bloom');break;
         case '舷角':
            bench(-.814,-.418,.126,0x91b4b4);disc(1.166,.079,.438,.618);break;
         case '错椅':
            chair(-1.141,-.162,1.433);chair(.751,-.88,-.52);disc(-.011,-.063,.464,.671);break;
         case '迎客':
            tableGroup(0,.064);chair(-1.141,-.216,1.311);chair(1.113,-.268,-1.33);break;
         case '候船':
            long(.071,-.363,-.198,'札记');chair(-.749,.519,2.928);chair(.561,.833,2.82);lampStand(1.921,-.656,PI);break;
         case '长谈':
            bench(-.747,-.936,.354,0x84a39e);chair(1.147,.648,-2.022);disc(-.322,.221,.462,.705);break;
         case '桥阅':
            bench(1.078,-.101,-1.318,0x68899a,0x7f9982);chair(-.947,-.853,.887);
            disc(.027,.028,.372,.643);disc(-1.099,.266,.336,.587,'bloom');break;
         case '旅人':
            long(.038,-.364,0,'海图');chair(.707,.642,PI);chair(-.691,.642,PI);break;
         case '短歇':
            bench(-.272,-.759,0,0xe0c597);disc(.056,.333,.441,.568,'lamp');break;
         case '船亭':
            lights(m,x,y-.268,z,'双罩',-.191);
            bench(.89,-.733,-.61,0x87b4b2);disc(.183,.323,.558,.58);chair(-1.143,.381,1.765);break;
         case '茶亭':
            lights(m,x,y-.268,z,'云团');
            pad(-1.019,-.707,.973);pad(.91,-.716,-.943);
            disc(-.147,.231,.561,.424,'tea');plant(1.593,.468);break;
      }
      // Each former seating group occupied two sofa rows and one table.
      // The new south bays return above and are accounted for in shore().
      growth+=architecture.solids.length-start-3;
      const room=which===1&&plan(1,v.n),pair=room&&!room.salon&&!room.archive;
      const step=which===3?1.99:pair?.989:2.231;
      spot(x,y,z+step,which===3?1.984:pair?1.85:1.78,title,()=>seatAction(spots,title))
   }
   // Fit translucent windbreaks, sails or the postal screen into the
   // existing rope stanchions. No new posts narrow the side passage.
   function insert(m,v,x,z){
      const f=v.n+1,skin=({3:'岩脊',5:'飞翼',8:'浅海',10:'岩脊',12:'书窗',14:'飞翼',17:'岩脊',19:'信函',20:'光栅',25:'书窗',26:'浅海',29:'夜航',30:'飞翼',34:'书窗'})[f];
      if(!skin)return;
      fit(m,'sailCorner45 · 翼屏 '+skin,x,v.y,z,q=>{
         if(skin==='浅海'||skin==='岩脊'){
            const water=skin==='浅海';
            for(let j=0;j<3;j++){
               const p=(u,d)=>[u*4.106-2.053,1.352+j*.323+.314*sin(u*TAU+j*.66)+.118*cos(u*TAU*2+j*.54)+d,.158+j*.039+.01*cos(u*TAU*3)];
               for(let i=0;i<47;i++){
                  const a=i/47,b=(i+1)/47;
                  q.face(p(a,0),p(b,0),p(b,.294),p(a,.294),(water?[0x184d60,0x387c81,0x9bc9c3]:[0x4c5c53,0x839476,0xd6d09c])[j],water?glaze:linen);
                  q.face(p(a,.294),p(b,.294),p(b,.318),p(a,.318),milk,j===2?lamp:bronze)
               }
            }
         }else if(skin==='信函'){
            for(let i=0;i<2;i++){
               const height=u=>1.112+i*.831+.081*u*u;
               const point=u=>[u,height(u),.158];
               for(let k=-8;k<8;k++)q.pole(point(k/4),point(k/4+.25),.012,brass,bronze,6);
               for(let j=-2;j<=2;j++){
                  const x=j*.794,y=height(x)-.189;
                  q.panel(x,y,.182,.641,.37,.028,(i+j)%2?milk:0xcead7e,linen);
                  q.face([x-.315,y+.179,.199],[x,y-.06,.211],[x+.315,y+.179,.199],[x+.315,y+.179,.199],0xffefd2,linen);
                  q.pole([x,y-.044,.205],[x,y-.044,.229],.04,claret,glaze,14);
                  q.panel(x,y+.182,.201,.027,.116,.049,teak,walnut)
               }
            }
         }else if(skin==='光栅'){
            for(let j=-8;j<=8;j++){
               const x=j*.229,h=1.236+.467*sin(j*.388);
               q.panel(x,h/2+.632,.178,.144,h,.049,[0x528786,0xc6ccad,0x83a7ad,0x367274][(j+8)%4],j%3?glaze:R8.shadedGlass,.019,[0,-.421,0]);
               q.panel(x,h+.634,.175,.154,.041,.069,milk,lamp,0,[0,-.421,0]);
               q.disc(x,2.946-(2.306-h)/2,.175,.009,2.306-h,brass,bronze,5)
            }
         }else if(skin==='书窗'){
            for(let j of [-1,0,1]){
               const X=j*1.274;
               for(let h of [1.006,2.464]){
                  q.pole([X-.587,h,.193],[X+.587,h,.193],.023,teak,walnut,9);
                  for(let s of [-1,1])q.pole([X+.54*s,h,.193],[X+.54*s,h+.447,.193],.007,brass,bronze,5)
               }
               const p=(u,t)=>[X+.527*u,2.459-1.449*t,.194+.039*sin(2*u*PI-t)];
               for(let i=0;i<23;i++){
                  const a=i/11.5-1,b=a+1/11.5;
                  for(let k=0;k<5;k++)q.face(p(a,k/5),p(b,k/5),p(b,.2+k/5),p(a,.2+k/5),k===3?pine:j?milk:reed,linen)
               }
               q.hoop(X,1.968,.251,.241,.017,j?brass:milk,bronze,'z',29)
            }
         }else{
            const dusk=skin==='夜航';
            for(let s of [-1,1]){
               const p=(u,t)=>[s*(.119+u*(1.874-1.752*t)),.537+2.294*t+.208*u*cos(t*PI/2),.142+.088*sin(PI*u)*(1-t)];
               for(let i=0;i<16;i++)for(let j=0;j<14;j++){
                  const a=i/16,b=(i+1)/16,c=j/14,d=(j+1)/14;
                  q.face(p(a,c),p(b,c),p(b,d),p(a,d),j===1?brass:s<0?dusk?blue:lagoon:milk,linen)
               }
               q.pole(p(0,0),p(0,1),.026,brass,bronze,9);
               q.pole(p(1,0),p(1,1),.016,wood,walnut,6)
            }
         }
      },PI/2)
   }
   // The sideboard serves each gallery from the service aisle.
   // Match the original alcove collision including the rear service aisle.
   function service(m,n,x,y,z){
      const f=n+1;
      if(f===9||f===22){niche(m,1,x,y,z);return}
      bodyAt(x,z,5.482,.968,y,y+3.437,'alcove');
      fit(m,'sailCorner45 · 茶边柜',x,y,z,q=>{
         q.panel(0,1.713,-.381,5.417,3.415,.182,teak,walnut);
         q.panel(0,3.326,0,5.475,.203,.954,wood,walnut);
         q.panel(0,3.211,.295,5.341,.046,.095,cream,lamp);
         round(q,0,0,0,5.404,.851,.851,.119,lightAsh,walnut);
         round(q,0,.842,0,5.404,.874,.037,.141,brass,bronze);
         round(q,0,.879,0,5.466,.942,.092,.16,pearl,stone);
         for(let j=-3;j<=3;j++){
            const U=j*.713;
            q.panel(U,.451,.433,.686,.704,.037,teak,walnut);
            q.pole([U-.101,.61,.47],[U+.109,.61,.47],.013,brass,bronze,8)
         }
      });
      if(f===32){
         Art103.print(m.parent,Art103.index('morning'),x,y+2.091,z-.27,3.423,1.926);
         for(let s of [-1,1])bookrack(m,x+s*2.231,y+.971,z,.824,2.074,71+s,true);
         for(let j=-2;j<=2;j++)for(let k=0;k<4-abs(j);k++)
           m.panel(x+j*.518,y+.986+.027*k,z+.039,.367,.029,.461,k%2?creme:marine,linen)
      }else if(f===28){
         // Two dye lengths air above the collection of sample bobbins.
         m.pole([x-2.527,y+3.033,z],[x+2.527,y+3.033,z],.026,brass,bronze,10);
         for(let j=-2;j<=2;j++){
            const X=x+j*.939;
            for(let s of [-1,1])m.hoop(X+.311*s,y+3.032,z,.061,.008,brass,bronze,'x',13);
            const p=(u,t)=>[X+u*.413,y+2.995-(1.321+.317*cos(j*1.667))*t+.019*t*cos(PI*u*4),z+.076*cos(PI*u*3-.34*j+t)];
            for(let i=0;i<22;i++)for(let b=0;b<9;b++){
               const u=i/11-1,d=(i+1)/11-1,a=b/9,c=a+1/9;
               m.face(p(u,a),p(d,a),p(d,c),p(u,c),b===7?milk:[0x9db6ba,0x52718c,0x294565,0x29365b,0x1d2e53][j+2],linen)
            }
         }
         for(let s of [-1,1])fit(m,'sailCorner45 · 工序',x+s*1.21,y+.971,z+.083,q=>sailItems103.companion(q,28),0,.79)
      }else{
         for(let i=-1;i<=1;i++){
            const X=x+i*1.722;
            if(f===35){
               m.panel(X,y+2.046,z-.121,1.658,2.044,.045,0xffe6af,linen);
               for(let k=-3;k<=3;k++)m.panel(X+k*.245,y+2.046,z-.081,.026,2.064,.066,teak,walnut);
               for(let j=0;j<6;j++)m.panel(X,y+1.043+j*.403,z-.071,1.676,.04,.083,teak,walnut)
            }else{
               for(let k=-3;k<=3;k++)m.panel(X+k*.231,y+2.089,z-.162,.121,2.147,.137,marine,walnut,0,[0,.338,0]);
               m.hoop(X,y+2.207,z+.125,.664,.017,milk,lamp,'z',41)
            }
            if(!i){
               fit(m,'sailCorner45 · 掌茶 '+f,X,y+.971,z+.15,q=>sailItems103.serving(q,f),0,.612)
            }else{
               pot(m,X-.243,y+.972,z+.151,1,.322,i<0?pine:milk);
               if(i<0)spray(m,X-.243,y+1.309,z+.159,.593,15,490,olive,true);
               for(let j=0;j<4;j++)pot(m,X+.238,y+.971+.055*j,z+.17,3,.216,pearl,21)
            }
         }
      }
   }
   // Existing barrel sightline and stand footprint. The visitor scans
   // the bay with binoculars, a polar mount, or a portable field scope.
   function optics(m,v,x,z){
      const f=v.n+1;
      fit(m,'sailCorner45 · 观测 '+f,x,v.y,z,q=>{
         const bird=f===5,star=f===16,dye=bird?0xc2a16d:star?blue:pine;
         if(bird){
            spin(q,0,0,0,[[0,0],[.378,0],[.378,.069],[.356,.084],[.279,.107],[.181,.251],[.156,.732],[.124,1.144],[.195,1.223],[.19,1.297],[0,1.297]],marine,bronze,32);
            for(let i=0;i<3;i++)q.disc(0,.162+i*.061,0,.253-.032*i,.017,brass,bronze,23)
         }else{
            for(let i=0;i<3;i++){
               const a=TAU*i/3-.493,b=(r,Y)=>[r*cos(a),Y,r*sin(a)];
               q.pole(b(.457,.021),b(.281,.646),.029,brass,bronze,10);
               q.pole(b(.305,.579),b(.091,1.292),.046,star?ink:teak,walnut,10);
               q.pole(b(.316,.541),b(.303,.602),.061,iron,bronze,9);
               q.pole(b(.462,.008),b(.448,.051),.041,ink,bronze,9);
               q.pole(b(.278,.688),b(0,.489),.016,brass,bronze,7)
            }
            q.disc(0,.884,0,.032,.815,brass,bronze,12);
            if(star){
               q.pole([-.131,1.167,.064],[.35,.904,-.124],.018,brass,bronze,12);
               q.pole([.21,.98,-.067],[.311,.926,-.109],.113,ink,bronze,21);
               q.disc(0,.766,0,.174,.023,teak,walnut,22)
            }
         }
         q.disc(0,1.307,0,.177,.089,brass,bronze,23);
         q.disc(0,1.367,0,.13,.045,ink,bronze,21);
         const D=bird?.236:star?.187:.127,H=star?1.518:1.554;
         for(let s of [-1,1]){
            q.pipe([[0,1.352,0],[D*s,1.393,0],[D*s,H,0]],.035,brass,bronze,9,14);
            q.pole([D*s,H,0],[(D-.104)*s,H,0],.048,ink,bronze,12);
            q.pole([D*s,H,0],[(D+.054)*s,H,0],.069,wood,walnut,16)
         }
         for(let s of bird?[-1,1]:[0]){
            const k=star?.332:bird?-.086:-.076,l=star?.489:bird?.346:.411,r=star?.141:bird?.087:.077;
            const p=u=>[s*(.107+.049*min(0,u/l)),H+u*k,u];
            const seg=(a,b,u,c,g=bronze)=>q.pole(p(a*l),p(b*l),r*u,c,g,22);
            seg(-.718,.46,.947,dye);seg(.42,.914,1.051,dye);seg(.87,1,1.083,ink);
            seg(.986,1.01,1.034,brass);seg(1.011,1.017,.895,lagoon,glaze);
            seg(-.772,-.646,1.019,brass);seg(-.994,-.726,.483,iron);
            seg(-.98,-.924,.592,dye);seg(-1.032,-.988,.574,ink);seg(-1.042,-1.031,.396,0x2d6568,glaze);
            for(let i=0;i<6;i++)seg(-.514+.057*i,-.49+.057*i,.967,i%2?ink:brass)
         }
         if(bird)q.pole([0,H,-.222],[0,H,.114],.04,wood,walnut,16);
         else q.pipe([[.157,H,.014],[.218,H-.064,-.013],[.24,H-.143,-.382],[.246,H-.184,-.484]],.016,iron,bronze,8,17)
      })
   }
   function hull(m,n,x,y,z){
      const f=n+1;
      if(f===14){islandTable(m,x,y,z);return}
      bodyAt(x,z,3.346,1.289,y,y+1.219,'showcase');
      const dock=f===18,light=f===21,moon=f===29,wake=f===30,base=dock?teak:light?claret:moon?0x213749:wake?marine:pine;
      if(dock||wake){
         for(let i=-4;i<=4;i++){
            const X=x+i*.315;
            for(let s of [-1,1]){
               const p=(u,r=0)=>[X+r,y+.116+u*.787,z+s*(.091+.459*(1-.026*i*i)*sin(u*1.701))];
               m.pipe([p(0),p(.25),p(.55),p(1)],dock?.063:.044,dock?wood:brass,dock?walnut:bronze,8,12)
            }
         }
         round(m,x,y+.014,z,3.109,.411,.201,.151,base,walnut);
         if(wake)for(let s of [-1,1])m.pole([x-1.467,y+.747,z+s*.371],[x+1.478,y+.747,z+s*.371],.037,teak,walnut,9)
      }else{
         for(let s of [-1,1]){
            const X=x+s*.929;
            if(light){
              for(let j=0;j<7;j++)m.disc(X,y+.087+.125*j,z,.459-.029*j,.127,j%2?pearl:base,j%2?stone:bronze,22)
            }else{
              spin(m,X,y,z,[[0,0],[.418,0],[.513,.068],[.424,.13],[.238,.278],[.179,.551],[.419,.872],[0,.883]],base,moon?bronze:walnut,25);
              m.hoop(X,y+.145,z,.415,.017,brass,bronze,'y',20);
              m.hoop(X,y+.085,z,.489,.013,moon?pearl:brass,moon?lamp:bronze,'y',20)
            }
         }
      }
      const r=moon?.633:light?.243:dock?.096:.411;
      round(m,x,y+.852,z,3.284,1.233,.071,r*.926,base,walnut);
      round(m,x,y+.923,z,3.307,1.251,.027,r*.951,creme,lamp);
      round(m,x,y+.95,z,3.346,1.286,.071,r,moon?0x192b49:light?0xe2e5d8:wake?0x93b9b1:teak,light?stone:walnut);
   }
   function lookouts(m,v){
      const start=architecture.solids.length;
      const f=v.n+1,{x}=lots[1],X=x-2.61,Z=v.door-1.513;
      if(f===5||f===16){
         const U=X-1.951,w=Z-.049;
         fit(m,'sailCorner45 · 临窗 '+f,U,v.y,w,q=>{
            for(let s of [-1,1]){
               const u=s*.642;
               q.pole([u,.021,-.237],[u,.761,-.151],.047,wood,walnut,8);
               q.pole([u,.021,.237],[u,.761,.151],.047,wood,walnut,8);
               q.pole([u,.173,-.224],[u,.173,.224],.022,brass,bronze,8)
            }
            round(q,0,.748,0,1.724,.621,.051,.124,teak,walnut);
            round(q,0,.799,0,1.702,.614,.021,.122,brass,bronze);
            round(q,0,.818,0,1.676,.587,.013,.119,f===5?pine:blue,linen);
            fit(q,'sailCorner45 · 观测底稿 '+f,0,.831,0,o=>sailItems103.companion(o,f),0,.76)
         },PI);
         bodyAt(U,w,1.724,.621,v.y,v.y+1.244,'stand')
      }
      if(f===5){
         for(let j=-1;j<=1;j++){
            const x=X+.923*j,z=Z-.185+.249*j,h=v.y+2.694+.243*j;
            m.pole([x,h,z],[x,v.y+3.811,z],.005,brass,bronze,5);
            fit(m,'sailCorner45 · 滑翔',x,h,z,sailItems103.gull,-.914+j*.611,.421+.062*j)
         }
      }else if(f===16){
         for(let s of [-1,1]){
            const p=u=>[X+1.164*cos(u),v.y+2.951+s*.36*cos(u+.289),Z+.823*sin(u)];
            for(let j=0;j<36;j++){
               const a=j*TAU/36;
               m.pole(p(a),p(a+TAU/36),.017,brass,bronze,5);
               if(j%4===0)m.bulb(...p(a),.051,.051,.051,pearl,lamp);
               if(j%12===0){const [x,,z]=p(a);m.pole(p(a),[x,v.y+3.812,z],.008,brass,bronze,4)}
            }
         }
         flooring(m,X,v.y,Z,'星盘',0,.456)
      }else if(f===25){
         // The bird hide has a planted sill on the west. Keep the full
         // telescope sightline through the open rectangle above the tripod.
         const U=X-1.679;
         round(m,U,v.y,Z-.274,.757,1.926,.563,.321,teak,walnut);
         round(m,U,v.y+.558,Z-.274,.806,1.964,.041,.329,brass,bronze);
         round(m,U,v.y+.591,Z-.274,.733,1.881,.02,.334,0x56402b,plain);
         for(let j=-2;j<=2;j++)spray(m,U,v.y+.606,Z-.274+.316*j,.749+.135*cos(j*1.6),13,297+j,olive,j===-2);
         bodyAt(U,Z-.274,.791,1.943,v.y,v.y+1.307,'planter')
      }
      growth+=architecture.solids.length-start
   }
   // The reading room retains wood-bound stacks. A shorter bay can be
   // replaced by a postal sorter, photograph, or a row of sample glass.
   function archive(m,n,x,y,z){
      const f=n+1;
      if(f===12){cases(m,2,n,x,y,z);return}
      const [stem,edge]=({8:['plate62',0],14:['plate1',1],18:['dawn',-1],19:['plate104',1],
         20:['plate171',0],21:['plate100',-1],29:['plate103',0],30:['plate16',1],
         33:['plate68',-1],34:['gulls',0]})[f];
      const h=f===19?1.806:edge===0?1.89:1.648;
      const W=edge?2.768:2.322,H=W*.5625,shift=edge*.938;
      bodyAt(x,z,5.19,.512,y,y+3.028,'showcase');
      const dark=f===8||f===21||f===29,post=f===19;
      fit(m,'sailCorner45 · 典藏 '+edge+' '+dark+' '+post,x,y,z,q=>{
         const U=shift;
         const woodTone=post?plum:dark?marine:0xc7ac83;
         q.panel(0,1.391,-.166,5.144,2.777,.097,woodTone,walnut);
         q.panel(0,2.759,0,5.191,.117,.499,teak,walnut);
         q.panel(U,2.675,.178,W+.065,.046,.085,milk,lamp);
         q.panel(0,.086,0,5.177,.166,.481,wood,walnut);
         for(let s of [-1,1]){
            q.panel(2.531*s,1.467,0,.091,2.882,.48,teak,walnut);
            q.panel(2.531*s,1.447,.244,.017,2.603,.019,goldTone,bronze);
            if(!edge||s!==edge){
               const p=edge?1.557:1.933,size=edge?1.657:1.102;
               bookrack(q,s*p,.171,0,size,2.53,edge+36+s)
            }
         }
         const span=W+.191;
         q.panel(U,.973,-.027,span,1.731,.176,woodTone,walnut);
         for(let k=0;k<(post?4:2);k++){
            const j=post?.174:.294,Y=.198+(k+.5)*j,N=post?7:3;
            for(let i=0;i<N;i++){
               const X=U+((i+.5)/N-.5)*span;
               q.panel(X,Y,.126,span/N-.019,j-.021,.187,k%2?wood:teak,walnut);
               q.panel(X,Y,.224,post?.145:.251,.061,.021,brass,bronze);
               if(post)q.panel(X,Y,.236,.106,.033,.005,milk,linen)
            }
         }
         q.panel(U,post?.921:.832,.054,span+.058,.079,.391,teak,walnut)
      });
      m.panel(x+shift,y+h,z+.036,W+.105,H+.105,.168,ink,walnut);
      m.panel(x+shift,y+h,z+.132,W+.056,H+.056,.028,brass,bronze);
      Art103.print(m.parent,Art103.index(stem),x+shift,y+h,z+.149,W,H);
      if(f===20){
         for(let i=-4;i<=4;i++){
            const U=x+i*.224,Y=y+.876,u=.17+.119*cos(i*1.524);
            m.disc(U,Y+.024,z+.129,.101,.048,teak,walnut,14);
            spin(m,U,Y+.048,z+.129,[[0,0],[.086,0],[.069,u-.02],[.062,u],[.051,u],[.053,.022],[0,.022]],i%2?teal:lightAsh,i%3?glaze:R8.softGlass,16)
         }
      }else if(f===8||f===29||f===34){
         for(let i=-5;i<=5;i++){
            const p=x+i*.177,H=.145+.032*cos(i*1.487);
            m.panel(p,y+.871+H*.5,z+.079,.169,H,.189,colours[(i+f)%10],linen);
            m.panel(p,y+.925,z+.176,.108,.013,.015,cream,linen)
         }
      }
   }
   // Keep the notebook access and the 948 mm exhibit datum.
   // The woodshop, studio, map archive and tea tables need different frames.
   function workshop(m,n,x,y,z,display){
      const f=n+1;
      if(f===4&&display){fit(m,'工坊 · 长桌',x,y,z,drafting);return}
      const custom=({9:'展席',20:'透光',27:'水磨',28:'布面',32:'连桥',34:'底稿',35:'编竹'})[f];
      const style=!display?(f===31?'定线':f===15?'野记':f===11?'布面':'底稿'):custom||
        ([3,7,8,17,26].includes(f)?'托台':[12,19,23,24].includes(f)?'收件':
        [5,15,16,25].includes(f)?'野记':[11,13,31].includes(f)?'布面':'定线');
      const linenTop=style==='布面',file=style==='收件',rock=style==='托台'||style==='水磨',wild=style==='野记',tea=style==='展席';
      const bridge=style==='连桥',cane=style==='编竹',lit=style==='透光',mist=style==='水磨';
      const tint=({'底稿':0x704a39,'布面':0x37527c,'收件':0x733e43,'野记':pine,'托台':marine,'展席':0x89502e,
        '定线':flint,'水磨':0x668a84,'连桥':0x3d5162,'编竹':0xa0965f,'透光':0x719b9c})[style];
      fit(m,'sailCorner45 · 工案 '+style,x,y,z,q=>{
         const edge=tea?.715:mist?.567:rock?.411:file||bridge?.049:linenTop?.144:.207;
         if(tea||rock){
            for(let s of [-1,1]){
               const u=s*1.185;
               if(rock)spin(q,u,0,0,[[.002,.004],[.486,.004],[.544,.074],[.538,.115],[.324,.391],[.336,.509],[.499,.81],[0,.81]],pearl,stone,22);
               else{
                  q.disc(u,.051,0,.492,.102,teak,walnut,20);
                  q.disc(u,.447,0,.403,.694,tint,walnut,23);
                  for(let i=0;i<24;i++){
                     const a=i*PI/12;
                     q.disc(u+.396*cos(a),.451,.396*sin(a),.024,.718,lightAsh,walnut,7)
                  }
               }
               q.disc(u,.811,0,.523,.052,brass,bronze,20)
            }
         }else if(bridge||cane||lit){
            for(let s of [-1,1]){
               const U=s*1.317;
               round(q,U,.014,0,.787,1.165,.089,.151,teak,walnut);
               if(bridge){
                  for(let j of [-1,1]){
                     const p=u=>[U+.368*u,.119+.638*(1-u*u),j*.485];
                     for(let i=-9;i<9;i++)q.pole(p(i/9),p(i/9+1/9),.052,brass,bronze,8);
                     q.panel(U,.776,.485*j,.928,.093,.129,wood,walnut)
                  }
               }else{
                  for(let i=-4;i<=4;i++){
                     const X=U+.078*i;
                     if(lit)q.panel(X,.463,0,.036,.742,1.007,i%2?lagoon:milk,i%2?glaze:R8.shadedGlass);
                     else for(let t of [-1,1]){
                        q.disc(X,.454,.506*t,.035,.741,lightAsh,walnut,9);
                        for(let j=0;j<2;j++)q.disc(X,.205+j*.432,.506*t,.041,.028,reed,bronze,9)
                     }
                  }
                  q.panel(U,.788,0,.767,.093,1.124,lit?milk:wood,lit?lamp:walnut)
               }
            }
         }else if(file){
            for(let s of [-1,1]){
               const U=s*1.184;
               round(q,U,0,0,.888,1.256,.809,.078,wood,walnut);
               for(let i=0;i<4;i++){
                  const h=.167*i+.168;
                  q.panel(U,h,.648,.781,.153,.044,lightAsh,walnut);
                  q.panel(U,h,.678,.223,.071,.018,brass,bronze);
                  q.panel(U,h,.692,.176,.044,.014,creme,linen);
                  for(let j of [-1,1])q.pole([U+j*.267,h-.019,.67],[U+j*.267,h-.019,.727],.019,brass,bronze,8)
               }
            }
         }else{
            for(let s of [-1,1]){
               const U=s*(linenTop?1.52:1.215);
               for(let j of [-1,1]){
                  const a=[U+s*.217,.019,j*.546],b=[U-s*.058,.828,j*(linenTop?-.414:.356)];
                  q.pole(a,b,linenTop?.053:.072,teak,walnut,8);
                  q.disc(a[0],.031,a[2],.081,.056,brass,bronze,8)
               }
               q.panel(U,.793,0,.25,.093,1.208,wood,walnut,.021);
               q.pole([U+.141*s,.239,-.474],[U+.141*s,.239,.474],.033,brass,bronze,8)
            }
            q.panel(0,.229,0,linenTop?3.482:2.873,.106,.068,teak,walnut);
            if(linenTop)for(let j=-6;j<=6;j++)q.panel(j*.194,.54,0,.027,.511,.044,brass,bronze)
         }
         round(q,0,.809,0,4.202,1.382,.056,edge*.91,tint,walnut);
         round(q,0,.849,0,4.198,1.373,.021,edge*.91,rock?creme:brass,rock?lamp:bronze);
         round(q,0,.866,0,4.328,1.491,.069,edge,rock?0xd1d3c8:wild?lightAsh:teak,rock?stone:walnut,7);
         round(q,0,.935,0,tea?3.434:mist?3.878:4.221,tea?1.097:1.394,.013,edge*.83,tint,lit?glaze:linen);
         if(lit||bridge)q.panel(0,.949,.618,3.713,.004,.035,creme,lamp);
         if(cane)for(let j=-23;j<=23;j++)for(let t of [-1,1])q.panel(j*.079,.949,.597*t,.068,.005,.178,lightAsh,walnut);
         if(linenTop||file)for(let k=0;k<25;k++)q.panel(-1.91+.159*k,.95,.637,k%5?.01:.017,.004,k%5?.069:.093,milk,linen);
         if(!tea&&!rock&&!cane&&!bridge&&!lit){
            if(wild)pot(q,-1.681,.948,-.187,1,.271,pine);
            else banker(q,file?-1.658:1.702,.947,-.363);
            for(let k=0;k<3;k++){
               const X=(file?1:-1)*(1.421+k*.056);
               q.pole([X,.962,.247],[X+.049,.962,-.194],.013,k?goldTone:coral,walnut,6)
            }
         }
      });
      // The new stools follow their narrower tops. Pull the seats 17 mm
      // out from the desk and tuck the end seats 34 mm towards the centre.
      const kind=rock||bridge?'绷革':file||tea?'椭圆':wild||linenTop||cane?'梯凳':'脚圈';
      fit(m,'sailCorner45 · 高座 '+kind,x,y,z,q=>{
         for(let s of [-1,1])for(let j=0;j<2;j++){
            const U=s*(.497+1.089*j),Z=1.017;
            if(kind==='梯凳'||kind==='绷革'){
               for(let a of [-1,1])for(let b of [-1,1]){
                  q.pole([U+a*.208,.015,Z+b*.213],[U+a*.131,.706,Z+b*.137],.029,wood,walnut,7);
                  q.disc(U+a*.208,.027,Z+b*.213,.034,.043,brass,bronze,7)
               }
               for(let a of [-1,1])q.pole([U-.18,.252,Z+a*.184],[U+.18,.252,Z+a*.184],.019,brass,bronze,7);
               if(kind==='梯凳'){
                  round(q,U,.663,Z,.504,.47,.084,.082,lightAsh,walnut);
                  for(let i=-3;i<=3;i++)q.panel(U+i*.064,.752,Z,.059,.021,.396,i%2?reed:wood,linen)
               }else{
                  round(q,U,.65,Z,.491,.466,.05,.166,teak,walnut);
                  round(q,U,.696,Z,.525,.505,.063,.178,0x497582,linen);
                  round(q,U,.713,Z,.528,.508,.013,.18,creme,linen)
               }
            }else{
               spin(q,U,0,Z,[[0,.005],[.248,.005],[.243,.056],[.088,.123],[.051,.552],[.177,.676],[0,.676]],kind==='脚圈'?brass:wood,kind==='脚圈'?bronze:walnut,14);
               q.hoop(U,.229,Z,.179,.016,brass,bronze,'y',14);
               for(let a of [-1,1])q.pole([U,.229,Z],[U+a*.181,.229,Z],.014,brass,bronze,5);
               round(q,U,.651,Z,.529,.462,.105,.218,kind==='脚圈'?blue:camel,linen);
               round(q,U,.684,Z,.534,.465,.014,.22,cream,linen)
            }
         }
      })
   }
   function field(m,v,left,z1,right,z2,dual){
      const [,,,,,floor]=plan45[v.n+1];
      const finish=({'地形':'拼席','环毯':'海图','星盘':'格席','甲板':'地形','编边':'甲板','格席':'编边','海图':'星盘','拼席':'环毯'})[floor];
      flooring(m,left,v.y,z1,finish,0,1.102);
      if(dual)flooring(m,right,v.y,z2,floor,0,1.094)
   }
   // A short wash light, an overhead bridge or a softened paper shade
   // marks the seaward seat. Keep the original hardware over the shop.
   function cove(m,v,x,z){
      const f=v.n+1,skin=bays[f][3];
      const kind=[null,null,'尺灯','双罩','流光','格栅','风翼','云团','双罩','飞羽','格栅','尺灯','双罩','飞羽','轨迹','云团',
         '星轨','格栅','风翼','尺灯','城灯','流光','纸莲','格栅','双罩','飞羽','轨迹','流光','风翼','茧灯','城灯','尺灯','格栅','风翼','纸莲','双罩'][f];
      lights(m,x,v.y,z,kind,skin===5?-.121:skin===1?.102:0);
      const U=x-2.281,Z=z+1.807;
      if([4,8,10,12,14,16,17,18,19,20,21,23,24,28,30,31,32,33,34].includes(f)){
         fit(m,'sailCorner45 · 靠窗边几',U,v.y,Z,q=>{
            round(q,0,.004,0,.628,.563,.127,.13,teak,walnut);
            for(let s of [-1,1]){
               q.panel(.247*s,.491,0,.063,.839,.499,lightAsh,walnut);
               q.panel(.247*s,.579,0,.069,.041,.503,brass,bronze)
            }
            round(q,0,.527,0,.478,.446,.037,.035,teak,walnut);
            round(q,0,.868,0,.722,.721,.066,.164,wood,walnut);
            round(q,0,.934,0,.704,.709,.016,.159,milk,stone);
         });
         if([4,16,21,33].includes(f))fit(m,'sailCorner45 · 罗盘边几',U,v.y+.95,Z,q=>sailItems103.compass(q,0,0,0,.291));
         else if([8,12,17,19,23,24,32,34].includes(f))volume(m,U,v.y+.953,Z,1,v.n,.631);
         else fit(m,'sailCorner45 · 缆绳边几',U,v.y+.95,Z,q=>sailItems103.coil(q,0,0,0,.266,11,.014));
         bodyAt(U,Z,.728,.723,v.y,v.y+1.148,'stand')
      }else{
         fit(m,'山茶 · 栽植',U,v.y,Z,q=>urn(q,0,0,0,1.114,verdigris,true));
         bodyAt(U,Z,.882,.882,v.y,v.y+1.148,'vase')
      }
   }
   function gallery(m,v,x,z,west){
      const [,,,cut,style,floor]=plan45[v.n+1];
      if(west){
         const light=({'分册':'尺灯','长卷':'轨迹','屏褶':'双罩','格墙':'格栅','星图':'流光','舷窗':'风翼','波壁':'纸莲','扇骨':'飞羽','竹影':'双罩','书匣':'云团'})[cut];
         lights(m,x,v.y,z,light);
      }else lights(m,x,v.y,z,style)
   }
   return {corner,backdrop,lookouts,gallery,ready,workshop,field,archive,optics,hull,insert,service,truss,shore,cove,stage,commit}
 })();

 // 10.3 | The Mast. All distances in this plan are relative to the lift,
 // not the offset centre of a tapering plate. Chords follow the curved
 // screen rail, leaving the guest paths between the ends of the returns.
 function sailRooms103(m,v){
   const {x,z}=lots[1],{n,y,top}=v,publicFloor=n<2,title=note[1][n];
   const blue=0x17485a,cedar=0x9e6243,fog=0x96b6ae,flax=0xf1dcb6,twine=0xc19457;
   const theme=/海图|航线|鸟瞰|潮汐|石径|海岛线条/.test(title)?0:
     /餐厅|茶座|茶廊|茶席|沙龙|起居室/.test(title)?1:
     /织物|蓝染|拼色|材料|色卡|帆布/.test(title)?2:
     /图鉴|书架|手记|书|信|邮局|画廊|勾线/.test(title)?3:
     /观测|观鸟|观星/.test(title)?4:5;
   const tint=[blue,0x784a39,0x456a66,0x354f46,0x405871,0x376375][theme];
   const slots=[],save=staging;
   // The rooftop shrouds can be seen across the bay. Keep the same mesh at
   // exterior and interior distances so the profile never doubles or jumps.
   const canopy=top?group('sail103 · 天幕花园围廊',root):null;
   const host=top?{parent:canopy}:m;
   if(top)visibility(canopy,x,y+2,z,435);
   else if(!publicFloor)staging=slots;
   // Each panel is a 4 m prototype in its own frame. The crown flares up
   // toward the visible end. Both faces have finished rails and reveals.
   function panel(q,kind,bend){
      const tone=[0x216867,0xc59662,0x487577,0x744734,0xd4ae7f,0x255368][kind];
      const line=u=>bend*sin(PI*u);
      const point=(u,h,r=0)=>[(u-.5)*4,h,line(u)+r];
      const cap=u=>2.842+.233*sin(u*PI)+.122*u;
      const fixed=h=>()=>h;
      function band(lo,hi,thick,color,mat,count=20){
        for(let j=0;j<count;j++){
           const a=j/count,b=(j+1)/count;
           for(let s of [-1,1]){
              const p=(u,h)=>point(u,h(u),s*thick);
              q.face(p(a,lo),p(a,hi),p(b,hi),p(b,lo),color,mat)
           }
           for(let h of [lo,hi])q.face(point(a,h(a),-thick),point(b,h(b),-thick),point(b,h(b),thick),point(a,h(a),thick),color,mat)
        }
        for(let u of [0,1])q.face(point(u,lo(u),-thick),point(u,lo(u),thick),point(u,hi(u),thick),point(u,hi(u),-thick),color,mat)
      }
      const base=kind===3?.186:.127;
      band(fixed(0),fixed(.118),base,0x66513c,walnut);
      band(fixed(.118),fixed(.159),base+.004,flax,lamp);
      band(fixed(.159),fixed(.234),base-.009,twine,bronze);
      band(u=>cap(u)-.143,cap,base+.022,teak,walnut);
      band(u=>cap(u)-.194,u=>cap(u)-.142,base+.011,chalk,lamp);
      band(cap,u=>cap(u)+.023,base+.033,brass,bronze);
      for(let u of [.014,.986]){
        const X=(u-.5)*4,Z=line(u),H=cap(u);
        q.panel(X,H*.5,Z,.107,H,.216,tone,walnut);
        for(let s of [-1,1])q.panel(X,H*.5,Z+.113*s,.033,H-.401,.018,twine,bronze);
        q.panel(X,.201,Z,.132,.227,.242,brass,bronze)
      }
      if(kind===0||kind===1||kind===4){
         // Pinch pleats gather into the track and open toward the hem.
         // Double woven selvedges follow the cloth, including its folds.
         const fabric=(u,r)=>{
            const w=u*TAU*(kind===1?14:19)+.27*sin(r*PI);
            const dy=.248+.026*cos(w)*(1-r)+r*(cap(u)-.436);
            return point(u,dy,(.052+.039*(1-r))*sin(w)+.014*sin(2*w+.503)+.017*sin(r*TAU+u*7))
         };
         const rows=[0,.065,.079,.094,.105,.34,.628,.861,.882,.895,1],span=kind===1?112:152;
         for(let k=0;k<span;k++){
            const a=.021+.958*k/span,b=.021+.958*(k+1)/span;
            const fade=.946+.106*cos(k*PI/4);
            for(let j=0;j<rows.length-1;j++){
               const c=kind===0?0x29706f:kind===1?0xecd7ac:0xc98455;
               const dye=j===1||j===3||j===8?(kind===1?blue:flax):j===0?teak:c;
               q.face(fabric(a,rows[j]),fabric(b,rows[j]),fabric(b,rows[j+1]),fabric(a,rows[j+1]),color(dye,fade),linen)
            }
         }
         for(let k=0;k<16;k++){
            const u=.042+k*.061;
            q.disc((u-.5)*4,cap(u)-.21,line(u),.027,.146,brass,bronze,6)
         }
      }else if(kind===2){
         // Frosted wave glass: overlapping opaque and translucent strata
         // keep a seated silhouette private and pass high daylight.
         const coast=(u,i)=>[.226,.366,.685,.954,1.28,1.563,1.87,2.143,2.376,cap(u)-.18][i]+
           (i>1&&i<9?.124*sin(6*u+i*.44)+.042*cos(18*u-i*.57):0);
         const palette=[teak,0x336565,0x447d80,0x689290,0x92b3a4,0xb8cbb9,0xe1d4b8,0xb8cfbf,0x92c2b8];
         for(let k=0;k<44;k++){
            let a=k/44,b=(k+1)/44;
            for(let j=0;j<9;j++){
               const p=(t,i)=>point(t,coast(t,i),.014*sin(t*22.44));
               q.face(p(a,j),p(a,j+1),p(b,j+1),p(b,j),palette[j],j===8||j===1?R8.shadedGlass:glaze);
               if(j===3||j===6||j===8){
                  const f=u=>point(u,coast(u,j)+.012,.03);
                  q.face(point(a,coast(a,j),.03),f(a),f(b),point(b,coast(b,j),.03),brass,bronze)
               }
            }
         }
         for(let k=0;k<=10;k++){
            let u=k/10;q.disc((u-.5)*4,(cap(u)+.04)*.5,line(u),.013,cap(u)-.359,brass,bronze,6)
         }
      }else if(kind===3){
         // Double-sided wall niche, with an opaque spine and an illuminated
         // cut-back for turned celadon vessels on the corridor and room sides.
         band(fixed(.216),fixed(.993),.157,0x8f6449,walnut);
         band(fixed(.993),fixed(1.037),.229,flax,stone);
         band(fixed(1.037),fixed(2.183),.034,0x25504f,walnut);
         band(fixed(2.183),fixed(2.216),.214,pearl,lamp);
         band(fixed(2.216),u=>cap(u)-.177,.157,0xae7b50,walnut);
         for(let j=0;j<=4;j++){
           const u=.044+.228*j;
           q.panel(4*u-2,1.597,line(u),.067,1.216,.414,twine,bronze)
         }
         for(let j=0;j<4;j++){
            const u=.158+.228*j;
            for(let s of [-1,1]){
               const X=4*u-2,Z=line(u)+s*.13;
               if((j+s+2)%3===0){
                  for(let k=0;k<4;k++){
                     q.panel(X,1.074+k*.069,Z,.397,.064,.179,colours[2+j+k],linen);
                     q.panel(X,1.074+k*.069,Z+.005*s,.374,.045,.184,pearl,plain)
                  }
               }else pot(q,X,1.037,Z,j%2?2:1,j%2?.178:.162,j%2?0xd7a06e:pearl,16)
            }
         }
      }else{
         // A real opening through a laminated wood shell, with a deeply
         // returned bronze liner, a translucent insert and an opal reveal.
         const cx=0,cy=1.938,R=.488,half=.081;
         const edge=(u,h,s)=>point(.5+u/4,h,s*half);
         const ring=(t,s,r=R)=>edge(cx+r*cos(t),cy+r*sin(t),s);
         for(let j=0;j<48;j++){
            let a=j*TAU/48,b=(j+1)*TAU/48;
            const outside=(u,s)=>{
               const l=.715/max(abs(sin(u)),abs(cos(u)));
               return edge(l*cos(u),cy+l*sin(u),s)
            };
            for(let s of [-1,1]){
               q.face(ring(a,s),outside(a,s),outside(b,s),ring(b,s),tone,walnut);
               q.face(ring(a,s*1.04,R+.068),ring(b,s*1.04,R+.068),ring(b,s*1.04),ring(a,s*1.04),twine,bronze);
               q.face(ring(a,s*1.07,R+.027),ring(b,s*1.07,R+.027),ring(b,s*1.07,R+.014),ring(a,s*1.07,R+.014),chalk,lamp)
            }
            q.face(ring(a,-1),ring(a,1),ring(b,1),ring(b,-1),teak,walnut);
            q.face(edge(0,cy,0),ring(a,0),ring(b,0),edge(0,cy,0),fog,R8.softGlass)
         }
         for(let k=0;k<32;k++){
            const i=-2+k*.125,j=i+.125;
            for(let s of [-1,1]){
               const draw=(a,b,lo,hi)=>q.face(edge(a,lo,s),edge(b,lo,s),edge(b,hi(b),s),edge(a,hi(a),s),tone,walnut);
               draw(i,j,.23,()=>cy-.715);
               draw(i,j,cy+.715,u=>cap(.5+u/4)-.172);
               if(i<-.715)draw(i,min(j,-.715),cy-.715,()=>cy+.715);
               if(j>.715)draw(max(i,.715),j,cy-.715,()=>cy+.715)
            }
         }
         band(fixed(.763),fixed(.784),.089,brass,bronze)
      }
   }
   // Parameters are end points on the floor plan, finish, arc and height.
   function run(ax,az,bx,bz,kind,curve=0,H=3.09){
      const dx=bx-ax,dz=bz-az,w=hypot(dx,dz),a=Math.atan2(-dz,dx);
      const thickness=kind===3?.448:.294;
      // Reverse the same bowed panel for the opposite return, including
      // its lining, instead of retaining two handed copies of the geometry.
      const bow=abs(curve);
      fit(host,'sail103 · 屏 '+kind+'/'+bow,x+(ax+bx)*.5,y,z+(az+bz)*.5,
          q=>panel(q,kind,bow),curve<0?a+PI:a,[w*.25,H/3.09,1]);
      const steps=curve?4:1;
      const at=u=>[x+ax+dx*u+curve*sin(PI*u)*sin(a),z+az+dz*u+curve*sin(PI*u)*cos(a)];
      for(let k=0;k<steps;k++){
         const [X,Z]=at(k/steps),[U,W]=at((k+1)/steps);
         const length=hypot(U-X,W-Z);
         bodyAt((X+U)*.5,(Z+W)*.5,length-(curve?.063:0),thickness,y,y+H,'sail103',Math.atan2(Z-W,U-X)/rad)
      }
   }
   function portal(X,Z,width,high,dye,name,a=0){
      const h=high-.611;
      fit(host,'sail103 · 檐 '+dye,x+X,y+h,z+Z,q=>{
         const p=(u,v,b)=>[4*u-2,.337*sin(PI*u)+v,b];
         for(let i=0;i<26;i++){
            const k=i/26,l=(i+1)/26;
            for(let s of [-1,1]){
              const z0=s*.18;
              q.face(p(k,0,z0),p(l,0,z0),p(l,.211,z0),p(k,.211,z0),dye,walnut);
              q.face(p(k,.218,z0),p(l,.218,z0),p(l,.245,z0),p(k,.245,z0),brass,bronze);
              q.face(p(k,-.031,z0),p(l,-.031,z0),p(l,.005,z0),p(k,.005,z0),creme,lamp)
            }
            for(let k2 of [0,.21])q.face(p(k,k2,-.18),p(l,k2,-.18),p(l,k2,.18),p(k,k2,.18),k2?lightAsh:twine,walnut);
            q.face(p(k,-.023,-.057),p(l,-.023,-.057),p(l,-.023,.057),p(k,-.023,.057),pearl,lamp)
         }
         for(let s of [-1,1])q.panel(s*1.978,.124,0,.059,.283,.417,brass,bronze);
      },a,[width*.25,1,1]);
      bodyAt(x+X,z+Z,width,.414,y+h-.04,y+high,'beam',a/rad);
      if(name){
         const g=group('sail103 · 门额',host.parent,x+X,y+h+.296,z+Z,a);
         const q=model(g,false);
         q.panel(0,0,0,2.392,.442,.421,dye,walnut);
         q.panel(0,-.228,0,2.342,.036,.422,brass,bronze);
         for(let s of [-1,1])letters(g,0,.002,s*.213,name,'T H E    M A S T     /     '+(n+1)+' F',1.958,s===1?0:PI);
         q.end()
      }
   }
   if(publicFloor){
      // Retail street: the crossing at z=13.0 and the concierge lane at
      // z=1.2 are continuous. The lounge doors are on the returns, out
      // of direct alignment with the main entrance and the sky bridge.
      for(let s of [-1,1]){
         const P=(u,r,b,t,k,c=0,h=4.16)=>run(u*s,r,b*s,t,k,s*c,h);
         P(2.678,-2.97,2.72,-.421,n?0:5,.351);
         P(3.314,14.276,3.025,17.592,n?4:1,-.351,4.42);
         P(3.653,14.571,9.934,14.544,n?5:2,-.223,3.946);
         P(10.406,14.417,11.316,9.417,s<0?0:4,.351);
         P(11.524,9.024,12.643,6.669,2);
         // Keep the outer corridor clear of the shopkeeper and stock.
         // The shorter 2F return leaves two shoulders of clearance
         // between the end of the bow and the transverse rope screen.
         P(9.744,-3.412,10.119,n?-1.108:.373,n?1:0,.351);
         P(9.854,-8.111,12.861,-7.966,s<0?2:5,0);
         P(9.539,-8.376,8.874,-12.508,1,-.351);
         P(8.465,-12.802,3.166,-12.423,n?0:3,.351,3.331);
         P(2.836,-12.154,2.767,-8.652,4);
         P(17.278,-11.673,17.026,-6.178,n?2:0,-.351);
         P(17.474,-5.669,22.649,-5.151,1,.351);
         P(17.738,5.754,22.683,5.218,s<0?5:1,.351);
         P(17.239,6.238,17.419,10.844,0,-.351);
         P(17.006,11.385,13.577,12.066,3,0,3.41);
         P(18.124,11.858,22.388,12.459,n?1:2,-.351);
         P(17.472,4.995,17.419,.046,2,-.351,3.741);
         if(n===0){
            P(3.528,9.908,3.293,12.342,s<0?4:0,0,3.6);
            P(4.209,6.956,9.984,6.731,s<0?0:1,.351,3.312);
            P(10.142,6.949,10.063,9.664,5);
         }else{
            P(4.231,9.006,3.437,12.279,s<0?2:5,0,3.627);
            P(4.544,6.283,10.319,6.11,s<0?4:0,0,3.58);
            P(10.388,6.391,9.993,10.423,1,-.351,3.84)
         }
         portal(19.756*s,-.071,4.683,4.203,s<0?teal:cedar,s<0?'海风客厅':'旅行工坊');
      }
      portal(0,14.401,6.842,4.51,blue,n?'空中市廊':'风帆会馆');
      portal(0,-2.317,5.367,4.146,teal,'');
   }else if(top){
      // Two outdoor rooms under the tensile roof. Their seaward screens
      // have a lined round light and a clear break at the telescope axis.
      for(let s of [-1,1]){
         const P=(u,r,b,t,k,c=0,h=3.445)=>run(u*s,r,b*s,t,k,s*c,h);
         P(2.628,-2.313,2.449,2.837,s<0?0:4,.351,3.568);
         P(2.954,-2.52,7.718,-2.109,s<0?2:5,.351);
         P(7.982,-1.765,8.483,3.205,s<0?1:0,.351,3.287);
         P(8.368,3.494,7.874,5.871,2);
         const front=s<0?6.34:7.768;
         P(7.612,front,4.093,front+.012,5,0,3.33);
         P(3.138,8.721,6.932,9.48,s<0?4:1,.223,3.104);
         P(10.745,-8.84,10.581,-4.425,s<0?4:0,.351,3.191);
         P(10.258,-3.894,12.928,-2.438,s<0?5:2);
         P(9.999,5.995,11.925,7.583,1,0,3);
         P(9.625,7.012,8.22,9.923,s<0?2:0,0,3.188);
         P(2.981,-9.706,7.573,-9.759,1,0,3.4);
         // A solid, glowing eave makes each enclosure readable in flight.
         const roof=model(canopy,false),X=x+s*5.427;
         round(roof,X,y+3.584,z+1.783,6.616,9.432,.134,1.397,s<0?teal:cedar,walnut,6);
         rim(roof,shape(X,z+1.783,6.644,9.473,1.414,6),null,y+3.557,.059,chalk,lamp);
         round(roof,X,y+3.729,z+1.783,6.337,9.136,.058,1.296,0xd3bd98,linen,5);
         for(let i=-3;i<=3;i++){
            const len=8.748-.543*abs(i);
            roof.panel(X+i*.894,y+3.527,z+1.783,.109,.113,len,lightAsh,walnut);
            if(i%2===0)roof.panel(X+i*.894,y+3.458,z+1.783,.046,.036,len-.205,chalk,lamp)
         }
         const footprint=shape(X,z+1.783,6.616,9.432,1.397,6);
         const skin=Skins10.create(0,0,0,.334),Y=y+3.787;
         const edge=i=>[footprint[i][0],Y,footprint[i][1]];
         for(let j=0;j<footprint.length;j++)skin([X,Y,z+1.783],edge(j),edge((j+1)%footprint.length));
         roof.end();
         portal(s*2.541,4.386,3.178,3.578,s<0?blue:cedar,s<0?'西风茶亭':'观浪雅座',PI*.5);
      }
      portal(0,-1.711,5.466,3.614,teal,'天幕花园');
      sailCorner45.ready();
   }else{
      const {left,right,view,salon,archive,sail}=plan(1,n);
      sailItems103.sill(m,v);sailCorner45.lookouts(m,v);
      sailCorner45.insert(m,v,left-3.224,z-.944);sailCorner45.shore(m,v,left,run);
      const end=view-z,back=v.z-z-v.d/2;
      // Distinct circulation types: paired salons, a walk-through archive,
      // offset ateliers and the blind return behind the observation table.
      const options=[
        [5,2,1,0,3],[0,4,5,1,2],[1,0,4,2,5],[3,1,0,5,4],[2,5,0,1,4],[4,2,5,0,1]
      ][theme];
      const hand=(theme+n)%2===0?1:-1;
      const offset=[.11,-.41,.09,.32,-.178,.047][theme];
      const exit=[.813,1.21,.321,.635,.126,1.558][theme];
      const bend=theme===3?.223:.351;
      for(let s of [-1,1]){
         const near=s===hand,at=abs((s<0?left:right)-x);
         const edge=s<0?x-v.x+v.w/2:v.x-x+v.w/2;
         const P=(u,r,b,t,k,c=0,h=3.032)=>run(u*s,r,b*s,t,k,s*c,h);
         const first=(near?exit:1.527)+.156*sin(n*1.03+s);
         const aisle=2.339+(near?.081:.342);
         P(2.897,-3.604,aisle,first,options[near?0:1],near?bend:-bend,3.264);
         if(near&&theme!==3){
           P(aisle+.135,first+.278,3.874,first+.724,options[2],0,2.887)
         }
         const gap=first+2.459+(near?0:.124);
         const stop=end+(near?.238:.737);
         P(near?3.136:2.533,gap,near?2.262:2.916,stop,options[near?2:3],near?-.223:.223,3.137);
         if(!archive||s<0){
            const row=(s<0?3.277:3.301)+offset*.391;
            P(at-2.243,row,at+2.336,row+.051*s,options[s>0?0:1],theme===1?0:-.223,2.933)
         }
         // The rear of the lift leads into an independent quiet room.
         const D=max(back+4.633,-8.607);
         P(2.867,-6.011,6.876,D+.191,options[near?3:4],.223,2.993);
         P(7.292,D+.061,9.536,-5.863,options[2],0,3.084);
         if(edge>17.802){
            P(12.396,-5.276,edge-2.89,-4.372,s<0?1:2,.223);
            P(at+4.774,1.43,at+5.345,5.028,options[4],-.223)
         }else{
            P(at+3.746,-2.893,at+4.446,.607,options[3],0,2.984)
         }
         if(edge>16.616)P(at+3.601,end+1.957,at+4.021,end+4.022,2);
      }
      // One overlapping fin hides the window seat from the lift. It is
      // offset, leaving the entire approach to the central aisle untouched.
      const blockZ=max(8.255,end+1.926);
      const bias=hand*(.522+.201*sin(n*.775));
      run(-1.626+bias,blockZ,1.626+bias,blockZ+.339*hand,options[4],-.351,2.876);
      portal(0,-1.237,5.41,3.557,tint,title);
      if(salon||sail||archive)portal(0,5.192,5.529,3.456,tint,'')
   }
   staging=save;
   if(slots.length){
      let active=false;
      detailCallbacks.push(()=>{
         if(active===host.parent.visible)return;
         active=host.parent.visible;mount(slots,active)
      })
   }
 }
 // 岩汀陶舍 · 轮迹。The chalk shell and heavy pleated curtains have the
 // same curved centreline as their collision chords. No change of frame.
 function clayRooms103(m,v){
   const {x:X,z:Z}=lots[0],{n,y,top}=v,title=note[0][n],pod=n<2;
   // Keep the garden architecture on the skyline when its small furniture
   // sleeps. Slight details and all other rooms follow the existing level.
   const host=top?model(group('clay103 · 岩汀屋上回廊',root),false):m;
   const chalkBody=0xeee4d1,celadon=0x749998,stoneBlue=0x45686b,ochre=0xbc8060,cloud=0xd5c3a6;
   const swatches=[
      [0xb5c6bb,0x537576,0x6a8980], // tea-green pleated linen
      [0xe4cfb6,0xb87a58,0xc3956c], // linen dipped in ochre
      [0xeae1cc,0x987150,0xb7906a], // lime, oak and unglazed earthenware
      [0x617e83,0x415960,0x889c97], // woven wire in opaline glass
      [0xdcb89d,0x904f3d,0xcd9872], // bent clay, red slip
      [0xddd6c4,0x526d69,0xbda383], // light arch and rice-paper infill
      [0xab6942,0x82452f,0xc38b50]  // open drying ledges
   ];

   // Only the roof needs a dedicated open-air silhouette. Below it, the
   // shared window pass includes real fixtures as well as the screens.
   const proxy=top?group('clay103 · 外望 '+(n+1),root):null,outline=top?model(proxy,false):null;
   if(proxy)proxy.visible=false;
   function lowPanel(a,b,h,c,base=0,mat=plain){
      if(!top)return;
      outline.face([a[0],y+base,a[1]],[b[0],y+base,b[1]],[b[0],y+h,b[1]],[a[0],y+h,a[1]],c,mat)
   }
   // In plan, positive bow is to the right of the oriented chord. The
   // scale keeps fabric folds in metres even on the broadest returns.
   function sweep(u,w,U,W,bow,h,style){
     const dx=U-u,dz=W-w,len=hypot(dx,dz),angle=Math.atan2(-dz,dx);
     const x0=X+(u+U)*.5,z0=Z+(w+W)*.5;
     const point=t=>[X+u+t*dx-dz/len*bow*4*t*(1-t),Z+w+t*dz+dx/len*bow*4*t*(1-t)];
     const count=abs(bow)>.55?4:3;
     for(let j=0;j<4;j++){
        const a=point(j/4),b=point((j+1)/4);
        lowPanel(a,b,h,swatches[style][0]);
        if(top)lowPanel(a,b,h+.068,creme,h,lamp)
     }
     for(let j=0;j<count;j++){
       const [x0,z0]=point(j/count),[x1,z1]=point((j+1)/count);
       const p=point((j+.5)/count);
       const x=(x0+x1)*.25+p[0]*.5,z=(z0+z1)*.25+p[1]*.5;
       bodyAt(x,z,hypot(x1-x0,z1-z0)-.019,.187,y,y+h,'clay103screen',Math.atan2(z0-z1,x1-x0)/rad)
     }
     // Width and height are normalised to one model; the metre-deep
     // component of a curve scales independently of its span.

     fit(host,'clay103 · 弧幕 '+style,x0,y,z0,q=>{
       const [base,tone,edge]=swatches[style],fabric=style<2,glazed=style===3;
       const N=fabric?56:24;
       const material=fabric?linen:glazed?glaze:stone;
       const line=(s,k,d=0,fold=0)=>[(s-.5)*4,k*3,.54*4*s*(1-s)+d+
          fold*(.866+.134*cos(k*PI))*(sin(s*TAU*14+.51*k+.219*sin(s*4*PI))+.196*sin(s*28*TAU+k))];
       const section=(r0,r1,d0,d1,col,mat,fold=0,num=16)=>{
          for(let i=0;i<num;i++){
             const t=i/num,b=t+1/num;
             q.face(line(t,r0,d0,fold),line(b,r0,d0,fold),line(b,r1,d1,fold),line(t,r1,d1,fold),col,mat)
          }
       };
       // Bentwood track, shadow reveal, a shielded lamp and a recessed shoe.
       section(.018,.059,-.078,-.078,tone,walnut);
       section(.018,.059,.078,.078,tone,walnut);
       section(0,.021,.073,.073,0x806c56,bronze);
       section(0,.021,-.073,-.073,0x806c56,bronze);
       section(.058,.058,-.078,.078,edge,bronze);
       for(let s of [-1,1]){
          section(.944,.968,s*.073,s*.103,edge,walnut);
          section(.968,1,s*.103,s*.103,lightAsh,walnut);
          section(.948,.948,s*.04,s*.084,creme,lamp);
          section(.06,.062,s*.068,s*.068,brass,bronze)
       }
       section(1,1,-.103,.103,edge,walnut);
       section(.944,.944,-.075,.075,edge,walnut);
       if(style===6){
          for(let j=0;j<4;j++){
             const roof=(.534+j*.501)/3.471;
             for(let k of [-1,1])section(roof-.011,roof,k*.08,k*.08,teak,walnut,0,24);
             for(let k of [0,-.011])section(roof+k,roof+k,-.08,.08,lightAsh,walnut,0,24)
          }
          for(let j=1;j<8;j++){
             const p=line(j/8,0);
             q.panel(p[0],1.505,p[2],.041,2.783,.139,teak,walnut)
          }
          section(.618,.949,0,0,base,stone)
       }else if(fabric){
          // A sewn return breaks the bottom hem. Flutes drift with height,
          // and the top and lower layers share every fold at the seam.
          const lifts=[.053,.117,.136,.153,.361,.745,.946];
          for(let j=1;j<lifts.length;j++){
             const lo=lifts[j-1],hi=lifts[j];
             section(lo,hi,0,0,j===1||j===3?tone:j===2?cloud:base,linen,.051,N)
          }
          for(let j=0;j<14;j++){
             const s=(j+.33)/14;
             q.panel(4*(s-.5),2.792,.54*4*s*(1-s),.044,.117,.026,brass,bronze)
          }
       }else{
          for(let s of [-1,1]){
            const d=s*.057;
            section(.055,.945,d,d,base,material,0,N);
            section(.066,.137,d*1.05,d*1.05,tone,walnut,0,N);
            if(glazed){
              // Opaque milk glass, with the wire and a fine clear facing.
              section(.163,.902,d*1.3,d*1.3,0x91bbb7,lowE,0,N);
              for(let j=1;j<24;j++){
                 const f=j/24,k=f+.0032;
                 q.face(line(f,.141,d*1.17),line(k,.141,d*1.17),line(k,.927,d*1.17),line(f,.927,d*1.17),j%3?edge:creme,bronze)
              }
              for(let j=0;j<3;j++)section(.265+.225*j,.269+.225*j,d*1.16,d*1.16,brass,bronze,0,N)
            }else if(style===5){
              // A translucent-looking textile arch set into the opaque wall.
              for(let i=0;i<N;i++){
                 const p=(j,b)=>{
                    const t=.077+.846*j/N;
                    const top=.541+.321*sqrt(max(0,1-(2*j/N-1)**2));
                    return line(t,b===0?.143:top+(b-1)*.026,d*1.17)
                 };
                 q.face(p(i,0),p(i+1,0),p(i+1,1),p(i,1),0x9db4a5,linen);
                 q.face(p(i,1),p(i+1,1),p(i+1,2),p(i,2),tone,walnut)
              }
            }else{
              // Two hand-drawn strata in the plaster echo the clay body.
              for(let i=0;i<N;i++){
                 const p=(j,b)=>{
                   const t=j/N,level=.298+.117*sin(PI*t*1.51+.31*style)+.047*sin(PI*t*3.27);
                   return line(t,b===0?.1365:level+(b-1)*.008,d*1.17)
                 };
                 q.face(p(i,0),p(i+1,0),p(i+1,1),p(i,1),edge,stone);
                 q.face(p(i,1),p(i+1,1),p(i+1,2),p(i,2),brass,bronze)
              }
            }
          }
       }
       for(let j of [-1,1]){
         q.panel(1.986*j,1.487,.006,.052,2.974,.169,tone,walnut);
         q.panel(2.015*j,1.491,.006,.009,2.976,.143,brass,bronze);
         q.panel(1.986*j,2.908,.012,.069,.172,.206,lightAsh,walnut);
         for(let s of [-1,1])q.panel(1.982*j,1.769,s*.092,.021,1.684,.025,creme,lamp)
       }
     },angle,[len/4,h/3,bow/.54])
   }

   // A deep reveal with a basket arch. Clear sill-to-spring height is
   // always above a standing avatar. The middle remains an actual door.
   function gate(x,z,width,h,finish){
     const face=finish?stoneBlue:ochre;
     const a=[X+x-width*.55,Z+z],b=[X+x+width*.55,Z+z];
     lowPanel(a,b,h,face,.871*h);
     for(let s of [-1,1])lowPanel([X+x+s*.5*width,Z+z],[X+x+s*.55*width,Z+z],h,face);
     fit(host,'clay103 · 轮拱 '+finish,X+x,y,Z+z,q=>{
       const at=(s,i,d,r=0)=>[s*(1.18+(.82+r)*cos(i*PI/32)),2.36+(.631+r)*sin(i*PI/32),d];
       for(let s of [-1,1]){
          for(let j=0;j<16;j++){
            const p=(i,k,r=0)=>at(s,i,k*.157,r);
            q.face(p(j,-1),p(j,1),p(j+1,1),p(j+1,-1),lightAsh,walnut);
            for(let k of [-1,1]){
               const top=j=>[p(j,k)[0],3.22,k*.157];
               q.face(p(j,k),p(j+1,k),top(j+1),top(j),face,stone);
               q.face(p(j,k),p(j+1,k),p(j+1,k,.048),p(j,k,.048),brass,bronze)
            }
            if(j>1)q.face(p(j,-.47),p(j+1,-.47),p(j+1,-.26,-.012),p(j,-.26,-.012),creme,lamp)
          }
          q.panel(2.099*s,1.616,0,.203,3.229,.316,face,stone);
          q.panel(2.102*s,.166,0,.244,.332,.353,brass,bronze);
          for(let k of [-1,1])q.panel(2.071*s,1.426,.161*k,.029,2.199,.021,pearl,lamp)
       }
       q.panel(0,3.111,0,2.372,.223,.314,face,stone);
       q.panel(0,3.247,0,4.479,.069,.378,lightAsh,walnut);
       q.panel(0,3.29,0,4.437,.023,.354,brass,bronze);
       q.panel(0,2.987,0,2.359,.017,.118,creme,lamp)
     },0,[width/4,h/3.3,1]);
     for(let s of [-1,1]){
       bodyAt(X+x+width*.525*s,Z+z,width*.057,.337,y,y+h,'clay103jamb');
       bodyAt(X+x+width*.402*s,Z+z,width*.197,.316,y+h*.714,y+h,'beam')
     }
     bodyAt(X+x,Z+z,width*.606,.316,y+h*.899,y+h,'beam')
   }
   // Recessed fired samples. The shelf has a real back, curved lintel,
   // glazed plates and a forward lip, not a texture of a display.
   function cabinet(x,z,w,h,angle,kind){
     const col=[0x3e6363,0xa45f42,0x9c876f][kind];
     lowPanel([X+x-w*.5,Z+z],[X+x+w*.5,Z+z],h,col);
     fit(host,'clay103 · 窑龛 '+kind,X+x,y,Z+z,q=>{
       q.panel(0,1.456,-.174,3.73,2.901,.143,col,stone);
       q.panel(0,1.514,-.093,3.499,2.579,.024,kind===1?0x774a3b:stoneBlue,linen);
       for(let s of [-1,1]){
         q.panel(1.795*s,1.475,.034,.148,2.943,.418,edgeTone(),stone);
         for(let j=0;j<10;j++){
           const p=(i,d)=>[s*(1.049+.681*cos(i*PI/20)),2.023+.684*sin(i*PI/20),d];
           q.face(p(j,.229),p(j+1,.229),[p(j+1,0)[0],2.916,.229],[p(j,0)[0],2.916,.229],edgeTone(),stone);
           q.face(p(j,.232),p(j+1,.232),p(j+1,-.131),p(j,-.131),teak,walnut)
         }
       }
       q.panel(0,2.814,.054,2.115,.219,.356,edgeTone(),stone);
       q.panel(0,2.938,.004,3.774,.089,.493,lightAsh,walnut);
       q.panel(0,2.691,.083,1.852,.021,.084,creme,lamp);
       q.panel(0,.376,.038,3.494,.742,.401,teak,walnut);
       for(let j of [-1,0,1]){
          q.panel(j*1.117,.394,.247,1.087,.61,.043,col,stone);
          q.panel(j*1.117,.578,.274,.356,.028,.062,brass,bronze)
       }
       for(let j=0;j<2;j++){
         const Y=.774+j*.84;
         q.panel(0,Y,.086,3.446,.093,.515,pearl,stone);
         q.panel(0,Y-.018,.35,3.447,.022,.024,brass,bronze);
         q.panel(0,Y-.064,.183,3.343,.036,.047,creme,lamp);
         const count=j?3:4;
         for(let k=0;k<count;k++){
            const X=(k-(count-1)/2)*(j?.867:.773);
            const choice=(j*2+k+kind)%4;
            const size=choice===3?.208:choice===2?.286:.337;
            pot(q,X,Y+.048,.129,choice,size,[celadon,0xebb684,0xe5ddc2,0x84a2a1][(k+kind)%4],12)
         }
       }
       function edgeTone(){return kind===2?cloud:chalkBody}
     },angle,[w/3.78,h/2.983,1]);
     bodyAt(X+x,Z+z,w,.622,y,y+h,'clay103case',angle/rad)
   }
   // An inset overlay is attached to an existing perforated ceramic
   // screen, inside its plinth, so the original studs and slab are retained.
   function lining(x,z,angle,kind){
      fit(host,'clay103 · 夹绢 '+kind,X+x,y,Z+z,q=>{
         const c=kind===1?0xc4ccbb:kind===2?0xe1cab0:0x7c9893;
         q.panel(0,1.631,-.123,4.196,2.62,.045,c,linen);
         q.panel(0,1.63,-.15,4.134,2.569,.012,0x97a8a0,lowE);
         for(let j=0;j<4;j++)q.panel(0,.362+j*.838,-.172,4.163,.014,.022,brass,bronze)
      },angle)
   }

   // Reuse the floor pool after Arcade10 has selected the visible level.
   // Deferred mounting keeps hundreds of hidden panels out of the graph.
   const waiting=clayRooms103.clay103queue??=[];
   const slots=[],prior=staging;
   staging=slots;
   try{arrange()}finally{staging=prior}
   if(top)outline.end();
   if(!top){
      clayCorner45Finish(m.parent,n);waiting.push({owner:m.parent,slots,v,mounted:false});
   }else{
      // Keep this one exterior detached from levelInside's 74 m cutoff.
      // Batch only the roof, as the partitions are part of the silhouette.
      roofBatch();
      host.end();waiting.push({owner:m.parent,slots:[],v,mounted:false});
      detailCallbacks.push((cam,q)=>{
         const p=cam.position,dx=p.x-X,dz=p.z-Z,dy=p.y-y-2;
         const dist=dx*dx+dz*dz+dy*dy;
         const reach=q===0?79:q===1?96:118;
         // The roof uses the same outer distance as its original tag.
         const outer=dist<(463*(q===0?.79:q===1?.914:1))**2;
         host.parent.visible=outer&&dist<reach*reach;
         proxy.visible=outer&&!host.parent.visible;
         for(const r of waiting){
            if(r.owner.visible!==r.mounted){
               r.mounted=r.owner.visible;mount(r.slots,r.mounted);clayCorner45Mount(r,r.mounted)
            }
         }
      })
   }
   function roofBatch(){
      const sets=new Map(),basis=new T.Matrix4(),norm=new T.Matrix3(),pt=new V();
      for(let e of slots){
        const scale=Array.isArray(e.scale)?e.scale:[e.scale,e.scale,e.scale];
        basis.makeRotationY(e.angle).scale(new V(...scale)).setPosition(e.x,e.y,e.z);
        norm.getNormalMatrix(basis);
        for(let obj of e.kit.src.children){
           const mat=obj.material,geo=obj.geometry;
           let bucket=sets.get(mat);
           if(!bucket)sets.set(mat,bucket={p:[],n:[],c:[],ix:[]});
           const {position,normal,color}=geo.attributes,start=bucket.p.length/3;
           for(let i=0;i<position.count;i++){
              pt.fromBufferAttribute(position,i).applyMatrix4(basis);bucket.p.push(pt.x,pt.y,pt.z);
              pt.fromBufferAttribute(normal,i).applyMatrix3(norm).normalize();bucket.n.push(pt.x,pt.y,pt.z);
              bucket.c.push(color.getX(i),color.getY(i),color.getZ(i))
           }
           const ix=geo.index.array,flip=scale[2]<0;
           for(let i=0;i<ix.length;i+=3)bucket.ix.push(start+ix[i],start+ix[i+(flip?2:1)],start+ix[i+(flip?1:2)])
        }
      }
      for(let [mat,r] of sets){
         const geom=new T.BufferGeometry();
         geom.setAttribute('position',new T.Float32BufferAttribute(r.p,3));
         geom.setAttribute('normal',new T.Float32BufferAttribute(r.n,3));
         geom.setAttribute('color',new T.Float32BufferAttribute(r.c,3));
         geom.setIndex(r.ix);geom.computeBoundingSphere();
         draw(host.parent,geom,mat,'clay103 · 陶庭幕墙',false)
      }
   }
   function arrange(){
     if(top){
        // Two leeward tea gardens. The rear curve screens each food counter;
        // the arc nearest the water peels away from the public lookout path.
        for(let s of [-1,1]){
           const west=s<0;
           lining(west?-9.22:9.216,1.08,PI/2,west?0:2);
           sweep(s*3.255,-1.86,s*7.818,-1.766,s*-.526,3.19,west?3:2);
           sweep(s*3.076,-1.313,s*3.145,west?3.168:3.724,s*.583,3.471,6);
           sweep(s*8.233,-.98,s*8.053,3.962,s*.463,3.291,west?4:3);
           if(west){
              cabinet(-6.657,4.647,2.844,2.916,0,1);
              sweep(-8.071,5.25,-7.893,6.717,-.439,2.523,5)
           }else{
              sweep(7.831,4.461,7.967,6.294,.386,2.914,1)
           }
           // The low canopy leaves the walk at z=7.35 unobstructed.
           sweep(s*4.258,8.408,s*8.044,8.398,s*.581,3.473,west?5:4);
           sweep(s*8.468,8.197,s*11.432,6.846,s*.464,2.96,west?1:0);
           sweep(s*2.969,-10.127,s*7.931,-10.484,s*-.598,3.318,west?2:3);
           // Gently pitched timber eaves over the raised clay wall. They
           // extend a little beyond the existing roof, never past the rail.
           const r=s*6.191;
           round(host,X+r,y+3.48,Z+8.681,4.638,1.421,.135,.622,lightAsh,walnut,5);
           round(host,X+r,y+3.615,Z+8.681,4.797,1.523,.088,.633,chalkBody,stone,5);
           for(let k of [-1,1]){
              host.panel(X+r,y+3.467,Z+8.681+k*.626,3.731,.039,.049,creme,lamp);
              host.disc(X+r+k*1.796,y+3.415,Z+8.506,.049,.19,brass,bronze,9)
           }
           bodyAt(X+r,Z+8.681,4.761,1.496,y+3.441,y+3.716,'roof');
        }
        gate(0,8.745,5.498,3.651,1);
        // Central sightline out to sea stays open beneath the vault.
        return
     }
     if(pod){
        const lobby=n===0,h=lobby?4.27:3.982;
        gate(lobby?0:-.265,lobby?-1.067:-.665,5.212,h-.132,1);
        gate(0,lobby?10.179:9.409,4.644,h+.287,lobby?0:1);
        for(let s of [-1,1]){
           const west=s<0;
           const warm=lobby===west;
           // A first turn at the two shop islands; the 5.6m door and the
           // transverse visitor path in front of both islands remain clear.
           sweep(s*3.066,lobby?8.469:7.724,s*3.153,12.126,s*.426,h,warm?0:1);
           sweep(s*10.044,6.13,s*10.086,11.743,s*-.611,h-.377,warm?3:5);
           // A second, offset entrance into the painting room or to the
           // cashier. The passage at z=5.5 reaches both parts of the shop.
           sweep(s*3.409,lobby?2.663:1.542,s*3.379,lobby?4.252:4.433,s*.421,h-.371,warm?2:4);
           sweep(s*9.671,2.329,s*9.822,lobby?5.533:5.983,s*-.457,h,warm?1:0);
           if(west)lining(-6.241,7.87,0,lobby?2:1);
           for(let k of [-1,1])lining(s*11.941,k*7.359,PI/2,(k===s?0:2));
           lining(s*10.884,1.645,PI/2,warm?2:1);
           // The back of the workroom is not another store counter. Pots
           // are kept facing the lift gallery in their own recessed cabinet.
           cabinet(s*6.415,lobby?-1.434:-1.106,4.728,h-.718,0,warm?2:1);
           // Private bay windows face away from the main concourse.
           sweep(s*12.842,4.902,s*18.164,4.917,s*-.433,h-.742,warm?1:3);
           sweep(s*12.478,-3.526,s*18.403,-3.363,s*.616,h-.162,warm?5:0);
           if(lobby){
              sweep(s*12.826,10.847,s*16.631,11.193,s*.557,h-.692,warm?4:5)
           }else{
              cabinet(s*14.049,11.455,3.028,3.121,PI,warm?0:2)
           }
           // Small work library behind the elevator. Both flanking routes
           // remain open, without an end-on view into every studio at once.
           sweep(s*3.035,-15.37,s*3.182,lobby?-10.217:-9.537,s*.439,h-.593,warm?0:3);
           sweep(s*4.371,-8.754,s*(lobby?8.99:9.862),-8.92,s*-.61,h-.603,warm?2:1)
        }
        return
     }
     const {left,right,view,archive,salon,type}=plan(0,n);
     const L=left-X,R=right-X,V=view-Z,B=v.z-v.d*.5-Z;
     const wheel=/轮制|陶罐|砂壶|螺纹|花口|双耳|薄胎/.test(title);
     const firing=/火痕|乌金|赤霞|星港|朝霞|港灯|红陶/.test(title);
     const garden=/新荷|山岚|草木|叶影|花器|泉/.test(title);
     const tea=/茶|砂壶|香|青花|莓香/.test(title);
     const variant=archive?5:tea?4:wheel?3:garden?2:firing?1:0;
     const i=n%3,h=2.91+.119*i;
     const veil=tea||garden?0:firing?1:3;
     // The lift opens into an irregular vestibule. The paired curves never
     // align at their ends. The low gallery screens receive an opaque lining.
     const west=type===0?4.884:-.944,east=type===0||type===4?4.884:-.944;
     for(let s of [-1,1]){
        const U=s<0?L:R;
        if(s>0)lining(U+3.224,east,PI/2,(n+1)%3);
        const rear=B+4.117;
        // Acoustic isolation between the notes table at the north wall and
        // the two display rooms. Follow the actual retiring floor plate.
        sweep(s*(3.083+.076*i),B+.832,s*3.147,rear+.183,s*(garden?.571:.484),h-.168,s<0?veil:5);
        if(s<0||R>5.941){
           const shift=s<0&&tea?-1.143:.084;
           sweep(s*4.439,-6.163+shift*.22,U+s*2.515,-6.301+shift*.22,s*(s<0?-.576:.553),h-.097,s<0?variant:veil)
        }
     }
     // Different programs place the first doorway at different depths.
     // An offset opening still allows the lift to be approached frontally.
     if(wheel||garden||archive){
        gate(garden?-.324:.092,garden?2.22:.281,3.81,3.208,garden?1:0)
     }else if(salon||tea){
        gate(.12,2.921,3.91,3.351,0)
     }
     // Kiln room. An opaque return conceals its working surface from the
     // lift, then the original lamp arch opens across the customer side.
     sweep(-3.486,-3.223,-3.713,1.832-.134*i,-.617,h+.107,clayCorner45Book[n+1][6]);
     const end=R-2.756;
     sweep(end,-3.331,end+.136,archive?2.414:type===3?1.271:1.791,.522,h-.017,firing?4:veil);
     // Narrow inner curtains draw the west portal down to a human scale.
     for(let s of [-1,1]){
        const len=salon?.967:wheel?1.209:.832;
        sweep(L+s*2.484,2.467,L+s*(2.484-len),2.599,s*.279,3.09,garden||wheel?0:1)
     }
     // Tea alcove. Offset the aisle-side entrance from the wheel so the
     // two functions read as different rooms, with a second route by the sea.
     sweep(-3.645,salon?3.259:3.73,-3.6,V+(archive?1.981:1.377),-.636,h+.127,tea?5:veil);
     if(west<0){
        sweep(L-2.674,3.119,L-2.408,V+.754,.417,h-.124,firing?1:5)
     }
     // A broad wall separates the workshop shelves from the cashier and
     // wet bench. Keep the clear sight cone above each wheel at the near end.
     const cut=wheel?5.336:R-1.802;
     if(!archive){
       sweep(cut,3.173+(type===3?.241:0),R+2.215,3.527,.454,h+.014,tea?2:variant)
     }
     if(wheel){
        if(R<6.25)sweep(1.536,4.091,1.492,V+1.562,.428,h-.237,0);
        else if(n!==9)sweep(1.922,4.082,1.994,V+1.563,.422,h-.227,0);
        else sweep(1.931,4.257,1.996,6.01,.323,2.764,0)
     }else{
        sweep(R-2.935,4.111,R-3.015,V+1.968,.516,h,archive?4:3)
     }
     // A staggered pair of returns frames the view seat from the lift.
     if(archive||salon||tea||n%4===0){
        gate(0,V+2.547,3.926,3.217,tea?1:0)
     }else{
        sweep(-3.374,V+2.267,-3.672,V+4.183,-.353,h-.491,garden?0:1);
        sweep(3.652,V+2.277,3.426,V+4.094,.312,h-.32,garden?1:0)
     }
     if(!wheel&&east<0&&R>=5.91){
       sweep(R+2.712,2.117,R+2.562,V+.631,.418,h-.297,5)
     }
   }
 }
 // At 18F the paper veils have their own 357 m branch. The close book
 // meshes leave at 65/74 m, so retain the matching shelf mass and warm
 // reveal in the intervening views without carrying any folio textures.
 function paperRoof36(room){
   const {x,z}=lots[2],{v}=room,y=v.y;
   const g=group('山海 · 外廊书架中远景',root),q=model(g,false);
   const light=0xffdd97;
   for(let s of [-1,1]){
     const X=x+s*5.342,B=z-8.601;
     q.panel(X,y+1.335,B-.145,5.05,2.667,.105,0x503d2a,walnut);
     for(let i=0;i<7;i++){
        const H=y+.129+i*.41;
        q.panel(X,H-.033,B,5.058,.061,.434,0x986942,walnut);
        if(i===6)break;
        for(let j=-3;j<=3;j++){
           const shade=[0xa68254,0x68817d,0x934934,0xc1986d,0x425f5a][(i*2+j+5+s)%5];
           q.panel(X+j*.701,H+.144,B+.054,.635,.286,.237,shade,plain)
        }
        if(i===0||i===3)q.panel(X,H+.336,B+.176,4.922,.034,.062,light,lamp)
     }
     // The open book screen is seen nearly edge-on from the south.
     const edge=v.x+s*v.w/2,U=s<0?max(x-9.22,edge+1.214):min(x+9.216,edge-1.214);
     for(let j=0;j<6;j++){
        q.panel(U,y+.322+j*.514,z+1.08,.506,.069,4.369,teak,walnut);
        if(j<5)for(let k=-1;k<=1;k++)if((j+k+s)%3!==0)
           q.panel(U,y+.535+j*.514,z+1.08+k*1.356,.322,.349,1.072,k===1?0x77937c:0xb88158,plain)
     }
     for(let k of [-1,1])q.panel(U,y+1.556,z+1.08+k*2.116,.413,3.102,.147,wood,walnut);
     q.panel(U,y+2.932,z+1.08,.46,.073,4.292,light,lamp);
     q.panel(X,y+.488,z-5.97,4.661,.968,1.088,0x50684f,walnut);
     q.panel(X,y+1.01,z-5.97,4.734,.096,1.142,pearl,plain);
     for(let k of [-1,1]){
        q.panel(X,y+.447,z+1.36+k*1.359,2.786,.392,.911,s>0?0x92a6a0:creme,plain);
        q.panel(X,y+.734,z+1.36+k*1.724,2.771,.442,.192,s>0?0x92a6a0:creme,plain)
     }
   }
   q.panel(x,y+1.876,z-5.219,4.991,3.752,3.907,0x634e41,walnut);
   q.panel(x,y+1.338,z-3.24,2.92,2.631,.172,0x938274,plain);
   paperCorner45.mid(q,x+5.342,y,z+4.939);
   q.end();g.visible=false;
   return g
 }
 function levelInside(t,v){
    const {n,y,h,top}=v,a=lots[t],x=a.x,z=a.z;
    const show=group(a.name+' · '+(n+1)+'F',root);
    const m=model(show,false);
    const isPublic=n<2;
    const name=note[t][n];
    // Above a plate and beneath its soffit, the rooms immediately above
    // and below are occluded. Keep the street frontage visible from outside.
    const slots=[],start=architecture.solids.length;
    const room={show,v,t};
    galleries103.push(room);
    show.visible=false;
    room.update=(camera,q)=>{
       const view=view103(camera.position,v,q),visible=view===2;
       if(visible!==show.visible){
          show.visible=visible;
          if(slots.length)mount(slots,visible)
       }
       if(room.stage)room.stage.visible=view===1;
       if(room.roof36){
          const p=camera.position,r=357*(q===0?.79:q===1?.914:1);
          room.roof36.visible=!visible&&(p.x-x)**2+(p.y-y-2)**2+(p.z-z)**2<r*r
       }
    };
    detailCallbacks.push(room.update);
    liftPortal(m,t,v);
    if(!isPublic&&!top){
      staging=slots;
      if(t===2)paperCorner45.floor(m,v);else salonFloor(m,t,v);
      staging=null
    }else if(top){
      for(let s of [-1,1]){
        const X=x+s*5.342;
        if(t===1)sailCorner45.corner(m,v,X,z+1.36,3,'屋上茶座 · 休憩',s<0?'茶亭':'船亭');
        else club(m,X,y,z+1.36,s===1?0x95aaa0:creme);
        for(let p of [-1,1]){
          if(t!==1)bodyAt(X,z+1.36+p*1.358,2.83,.989,y,y+1.026,'sofa');
          const Z=z+p*6.14;
          urn(m,X+s*3.98,y,Z,1.37,pearl);bodyAt(X+s*3.98,Z,1.107,1.107,y,y+1.118,'vase')
        }
        if(t!==1){
           bodyAt(X,z+1.36,1.383,1.411,y,y+.5,'table');
           spot(X,y,z+3.35,1.984,'屋上茶座 · 休憩',()=>takeSeat(X,y,z+.06,PI,name))
        }
        counter(m,X,y,z-5.97,4.75,a.accent,true);
        bodyAt(X,z-5.97,4.726,1.134,y,y+1.32,'counter');
        const label=s<0?'露台茶点':'岛上晚餐';
        spot(X,y,z-4.763,2.19,label,retail('Roof'+t+(s<0?'Tea':'Meal'),a.name+' · '+label,X-.38,y,z-5.97,
          row(s<0?['tea','bun','coffee','cake']:['fish','meal','juice','water'])));
        serviceAt(X+1.94,y,z-4.763,s<0?'cafe':'restaurant',s<0?'屋上手冲体验':'屋上海鲜套餐')
      }
      roofGarden(m,t,v);
      // Continuous safety rail except at the ground and bridge passages.
      const dz=v.d/2-.6+v.z;
      spot(x,y,dz,3.179,'临海全景 · 取景',()=>panorama(t));
      for(let s of [-1,1]){
        const X=x-2.46*s,Z=dz+(t===2?.287:-.418);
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
    if(t===0)clayRooms103(m,v);
    if(t===1)sailRooms103(m,v);
    if(t===2)paperRooms103(m,v);
    pools(m,v,start);m.end();
    if(!top)Object.assign(room,makeVista103(t,v,start));
    else if(t===2)room.roof36=paperRoof36(room)
 }
 function roofGarden(m,t,v){
   const {x,z}=lots[t],{y}=v;
   for(let s of [-1,1]){
      const X=x+s*5.342,edge=v.x+s*v.w/2;
      // The framed gallery faces the tea tables. Keep the roof structure
      // and the two central, south-facing sightlines clear.
      const Z=z-8.601;
      if(t!==2&&s===1)readingWall(m,t,v.n,X,y,Z,5.207);
      else cases(m,t,v.n,X,y,Z);
      const U=s<0?max(x-9.22,edge+1.214):min(x+9.216,edge-1.214);
      screen(m,t,U,y,z+1.08,PI/2);
      const W=s<0?edge+2.016:edge-2.016;
      if(abs(W-U)>2.74)(t===2?paperCorner45.bank:bank)(m,t,v.n,W,y,z+(t===1?3.486:.34),-s*PI/2);
      for(let j=0;j<3;j++){
         const X=U-s*(j===0?.42:.196),P=z-3.512+j*.802;
         fit(m,'露台 · '+j,X,y,P,q=>urn(q,0,0,0,[1.054,.819,1.216][j],j===1?pearl:teak,j!==1));
         bodyAt(X,P,.788,.747,y,y+1.28,'planter')
      }
      if(t===1){
         for(let p of [-1,1])m.disc(X+p*2.03,y+1.55,z-6.312,.038,3.105,brass,bronze,9);
         m.panel(X,y+3.122,z-6.312,4.163,.13,.186,teak,walnut);
         m.panel(X,y+3.073,z-6.208,3.987,.043,.033,creme,lamp);
      }else{
         for(let j of [-1,0,1])lantern(m,X+j*1.173,y+4.191,z-6.085,1.657-.167*cos(j*PI),.289,brass)
      }
      const P=z+4.939;
      if(t===0&&s===1){
        round(m,X,y,P,3.604,1.196,.751,.364,teak,walnut);
        round(m,X,y+.751,P,3.684,1.243,.086,.386,pearl,stone);
        round(m,X,y+.693,P,3.641,1.216,.037,.38,chalk,lamp);
        for(let i=-1;i<=1;i++){
           const h=i===1?.064:i===0?.237:.112,U=X+1.064*i;
           m.disc(U,y+.837+h/2,P,.433,h,lightAsh,walnut,22);
           specimen(m,[6,30,23][i+1],U,y+.837+h,P,i?.361:.407)
        }
        letters(m.parent,X,y+.441,P+.607,'晒 坯 台','BISQUE   /   TERRACE',1.842);
        bodyAt(X,P,3.6,1.193,y,y+1.748,'display');
        spot(X,y,P+1.02,1.32,'晒坯台 · 看窑记',()=>read(t,v.n))
      }
      if(t===2&&s===1){
        paperCorner45.terrace(m,X,y,P);
        const stamp=[X-1.273,y+1.022,P,0];
        fit(m,'山海藏书票 · '+v.n,stamp[0],stamp[1],stamp[2],q=>pocket103(q,v.n));
        const literary=spot(X,y,P+1.126,1.52,'露台手账 · 翻阅',()=>read(t,v.n,v.n,stamp));
        bookpieces103.push({floor:v.n+1,spot:literary,stamp})
      }
      if(t===1&&s===1){
        islandTable(m,X,y,P);sailItems103.garden(m,v.n,X,y,P)
      }
   }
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
    const top=y+h-.493;
    const rootM=group('风帆会馆 · 落雨',root,x,top,z);
    visibility(rootM,x,y+2,z,79);
    let q=model(rootM,false);
    for(let i=0;i<2;i++){
      const mat=new T.MeshBasicMaterial({color:spectra[i][1],side:T.DoubleSide});
      mat.name='落雨 · '+(i?'弦月':'潮光');lights.push(mat)
    }
    // The lacquered ribs are lofted from three coupled waves. A pair
    // of illuminated edges and spun opal drops share the console colours.
    for(let k=-8;k<=8;k++){
       const span=4.65-.019*k*k,b=k*.432,j=abs(k)%2;
       const wave=u=>min(-.423,-.67-.42*sin(1.78*u+.46*k)-.39*cos(3.148*u-.31*k)-.87*(1-u*u));
       const rib=(u,v,w)=>[u*span,wave(u)+v,b+w+.179*sin(u*PI)];
       for(let step=0;step<26;step++){
          const a=step/13-1,r=a+1/13;
          for(let s of [-1,1]){
            const p=(u,i)=>rib(u,i,.071*s);
            q.face(p(a,0),p(r,0),p(r,.279),p(a,.279),k%4?0x976343:brass,k%4?walnut:bronze);
            q.face(p(a,-.032),p(r,-.032),p(r,0),p(a,0),pearl,lights[j])
          }
          q.face(rib(a,-.032,-.071),rib(a,-.032,.071),rib(r,-.032,.071),rib(r,-.032,-.071),pearl,k%3?lamp:lights[j]);
          q.face(rib(a,.279,-.071),rib(a,.279,.071),rib(r,.279,.071),rib(r,.279,-.071),teak,walnut)
       }
       for(let u of [-1,1])q.face(rib(u,0,-.071),rib(u,0,.071),rib(u,.279,.071),rib(u,.279,-.071),brass,bronze);
       for(let u of [-.81,-.31,.31,.81]){
          const [X,H,Z]=rib(u,.278,0);
          q.pole([X,0,Z],[X,H,Z],.014,brass,bronze,5)
       }
       for(let i=-2;i<=2;i++)if(k%2===0){
         const [X,H,Z]=rib(i*.38+.083*sin(k*.5),0,0);
         const length=.136+.315*hash(k,i),Y=H-length;
         q.pole([X,H,Z],[X,Y,Z],.009,brass,bronze,5);
         q.disc(X,Y-.029,Z,.045,.101,brass,bronze,9);
         spin(q,X,Y-.105,Z,[[.024,.061],[.049,0],[.096,-.074],[.104,-.13],[.073,-.204],[0,-.237]],pearl,i%2?lamp:lights[1],12)
       }
    }
    q.end()
 }
 function islandTable(m,x,y,z){
    round(m,x,y,z,3.256,1.218,.913,.523,0xc0ac95,stone);
    round(m,x,y+.855,z,3.411,1.314,.118,.578,wood,walnut);
    round(m,x,y+.913,z,3.417,1.318,.032,.581,chalk,lamp);
    round(m,x,y+.952,z,3.397,1.294,.069,.567,brass,bronze);
    bodyAt(x,z,3.346,1.289,y,y+1.219,'showcase')
 }
 function loom(m){
    // Three bias-cut fabric samples retain their curved hems and drop
    // shadows. The smaller samples folded over the rail are not stock.
    for(let s of [-1,1]){
       m.disc(s*1.754,1.363,0,.048,2.727,brass,bronze,10);
       m.disc(s*1.754,.056,0,.237,.112,teak,walnut,17)
    }
    m.pole([-1.913,2.697,0],[1.913,2.697,0],.049,brass,bronze,10);
    for(let k=-1;k<=1;k++){
      const c=[0x28666c,0xddd1b8,0x426a85][k+1],X=k*1.016;
      const cloth=(u,v)=>[X+u*.91,2.708-v*(2.149+.319*k+.163*cos(u*3+k))+.031*cos(18*u),
         .057+.079*sin(u*PI*6+k)+.087*v*cos(5*u+k)+.064*sin(5*v)];
      for(let i=0;i<22;i++)for(let j=0;j<13;j++){
        const l=i/22-.5,r=l+1/22,a=j/13,b=a+1/13;
        m.face(cloth(l,a),cloth(r,a),cloth(r,b),cloth(l,b),j===10||j===12?(k?pearl:teal):c,linen)
      }
      for(let j=0;j<4;j++)m.hoop(X-.376+.25*j,2.687,0,.097,.009,pearl,linen,'x',10)
    }
 }
 function entranceWork(m,t,v,s){
    const {n,y,door}=v,{x}=lots[t],h=v.h-.485;
    const X=x+s*(t===1?6.79:7.093),Z=door-(t===1?3.603:1.661);
    if(t===1){
      round(m,X,y,Z,5.81,1.992,.391,.888,teak,walnut);
      round(m,X,y+.391,Z,5.859,2.045,.049,.92,creme,lamp);
      round(m,X,y+.44,Z,5.963,2.134,.148,.968,pearl,stone);
      if(s<0)sailItems103.harbour(m,n,X,y,Z);
      if((s<0)===!n){
         boat(m,X,y+.588,Z,n?1.03:1.222,s*.112);
         spot(X,y,Z+1.551,1.92,'观赏帆船 · 月牙号',()=>study(1,n,X,y+2.096,Z,3.82))
      }else{
         fit(m,'手织帆布',X,y+.588,Z,loom,0,1.362);
         spot(X,y,Z+1.617,1.92,'织纹与帆布 · 旅行手账',()=>read(1,n,12))
      }
      bodyAt(X,Z,5.926,2.092,y,y+3.897,'plinth');
      foldedLight(m,X,y,Z,6.291,h,2.753,1);
      letters(m.parent,X,y+.223,Z+1.003,(s<0)===!n?'月牙号　船模':'南风　帆布样本','MAST   /   COLLECTION',1.707)
    }else{
      round(m,X,y,Z,3.383,1.137,.795,.388,lots[t].accent,walnut);
      round(m,X,y+.797,Z,3.447,1.186,.046,.413,creme,lamp);
      round(m,X,y+.836,Z,3.53,1.227,.087,.426,pearl,tile);
      bodyAt(X,Z,3.512,1.223,y,y+1.257,'plinth');
      if(!t){
         for(let i=-1;i<=1;i++){
           const H=i===0?.266:.058;
           m.disc(X+i*.984,y+.923+H*.5,Z,.436,H,teak,walnut,23);
           const sample=[6,7,23,9,12,16,19,24][(s>0?3:0)+i+1+n*2];
           specimen(m,sample,X+i*.984,y+.923+H,Z,sample===9?.242:i?.304:.457)
         }
      }else{
         volume(m,X,y+.923,Z,t,s<0?n:2+n,1.604);
         banker(m,X+1.269,y+.923,Z-.27);
         for(let i=0;i<5;i++)m.panel(X-1.239,y+.97+.094*i,Z,.661,.091,.508,colours[3+i],linen,0,[0,.091*i,0])
      }
      hangingArc(m,X,y,Z,h,1.315,lots[t].accent)
    }
 }
 function outfitter(m,x,y,z,id){
   // Two full-depth shelves. Both the labels and the refill clearance are
   // supplied to the shared counter, so there is no duplicate static stock.
   round(m,x,y,z,5.844,1.016,.529,.281,0x356263,walnut);
   m.panel(x,y+1.836,z-.389,5.876,2.961,.129,0x325b5d,walnut);
   for(let s of [-1,1]){
      m.panel(x+s*2.866,y+1.684,z,.121,3.36,.987,teak,walnut);
      m.panel(x+s*2.866,y+1.706,z+.511,.041,3.206,.032,chalk,lamp)
   }
   const inventory=[];
   for(let j=0;j<3;j++){
      const top=.661+j*.947;
      round(m,x,y+top-.122,z+.057,5.869,.961,.122,.157,pearl,stone,3);
      m.panel(x,y+top-.139,z+.31,5.622,.034,.163,creme,lamp);
      const keys=j===0?['socks','kit','towel','soap','sunscreen']:['sun','lens','goggles','shell','lamp'];
      if(j<2)keys.forEach((key,i)=>inventory.push({key,x:(i-2)*1.058,y:top,z:.138,
        tagZ:.343,shelf:j,head:top+.794,pack:false}))
   }
   letters(m.parent,x,y+2.919,z-.317,'出海装备','D E C K    /    S T O R E',2.636);
   m.panel(x,y+3.284,z,5.809,.158,1.03,teak,walnut);
   m.panel(x,y+3.197,z+.176,5.608,.028,.161,chalk,lamp);
   bodyAt(x,z-.416,5.879,.139,y+1.669,y+3.372,'showcase');
   bodyAt(x,z+.047,5.853,.954,y,y+1.669,'counter');
   const buy=retail(id+'Gear','风帆会馆 · 出海装备',x,y,z,inventory);
   for(let s of [-1,1])spot(x+s*1.369,y,z+1.565,2.059,'选购 · 出海装备',buy)
 }

 function lobby(m,t,v){
   const {n,y,h,w,d,door}=v,a=lots[t],x=a.x,z=a.z;
   const ground=n===0,h0=h-.484;
   const X=x+6.27,Z=z+3.08,code=a.key+'F'+(n+1);
   const base=['陶舍手作礼','海岛度假衫','纸品与明信片'][t];
   const keys=[['shell','jam','soap','tea'],['breeze','orchid','grove'],['postcard','shell','lamp','tea']][t];
   const buy=retail(code+'Desk',a.name+' · '+base,X-.37,y,Z,row(keys,1.057,t===1?1.229:.917));
   counter(m,X,y,Z,5.1,a.accent,true);bodyAt(X,Z,5.105,1.184,y,y+1.111,'counter');
   m.panel(X,y+.548,Z+.578,2.937,.586,.038,a.accent,walnut);
   letters(m.parent,X,y+.55,Z+.6,a.name,a.en,2.369);
   spot(X-.37,y,Z+1.21,2.406,(ground?'选购 · ':'二层展台 · ')+base,buy);
   if(t===2)spot(X+2.05,y,Z+1.164,1.157,'寄一张明信片',()=>Life9.service('post'));
   if(t===0)serviceAt(X+2.05,y,Z+1.164,'craft','手作体验');
   if(ground&&t===1)mobile(x,y,z+7.42,h);
   if(t===1&&n===1)skySalon(m,x,y,z);
   if(t!==1||ground)weave(m,t,X,y,Z,5.87,4.251,t===2?1:0);
   const reading=t===2?paperCorner45.bank:bank;
   const back=z-d/2+3.062;
   reading(m,t,n,x,y,back);
   for(let s of [-1,1]){
      const U=x+s*6.241,Q=x+s*(w/2-5.021),boxX=x+s*10.884;
      entranceWork(m,t,v,s);
      if(t===1&&ground&&s<0)outfitter(m,U,y,z-3.812,code);
      else if(t===2&&n===1&&s>0)paperCorner45.post(m,U,y,z-3.785);
      else if(s>0||n===1)readingWall(m,t,s>0?n:n+2,U,y,z-3.785,6.446);
      else cases(m,t,n,U,y,z-3.781);
      // Exposed gallery returns carry local labels, corner lights and a
      // full-height shadow gap to the lift. The lobby aisle stays open.
      const D=x+s*5.804;
      round(m,D,y,z-5.568,6.519,2.224,3.583,.514,a.accent,walnut,4);
      m.panel(D,y+3.54,z-4.132,6.348,.109,1.107,teak,walnut);
      m.panel(D,y+3.596,z-4.114,6.282,.049,1.081,chalk,lamp);
      bodyAt(D,z-5.568,6.521,2.224,y,y+3.604,'wall');
      R8.printOn(m.parent,folio(t,2+n+(s>0?1:0)),D,y+1.774,z-6.695,4.836,2.418,PI,false);
      for(let k of [z-d/2+4.219,z+.24,door-4.15]){
        m.disc(Q,y+h0/2,k,.344,h0,0x937357,walnut,16);
        m.disc(Q,y+.292,k,.452,.581,brass,bronze,21);
        m.disc(Q,y+h0-.428,k,.458,.265,brass,bronze,24);
        for(let j=0;j<8;j++){
           const b=(j/8)*TAU;
           m.disc(Q+.344*cos(b),y+h0/2,k+.344*sin(b),.023,h0-.33,0xaf9f87,walnut,5)
        }
        spin(m,Q,y+h0-.382,k,[[.362,0],[.562,.104],[.843,.233],[1.249,.389]],0x9b7b56,walnut,24);
        bodyAt(Q,k,.83,.83,y,y+h0,'column')
      }
      for(let p of [1,-1]){
        const V=z+p*d*.223;
        const W=x+s*(w/2-4.787);
        if(t===1&&(p===1||s<0)){
           const style=p<0?(n?'长谈':'旅人'):s<0?(n?'候船':'短歇'):(n?'桥阅':'迎客');
           sailCorner45.corner(m,v,W,V,2,'窗边客厅 · 坐下',style)
        }else if(p===1)lounge(m,W,y,V,t===2?0x94a58b:t===1?creme:0xca9164,'窗边客厅 · 坐下');
        else reading(m,t,n+(s>0?3:2),W,y,V);
        if(t===1&&n===1&&(p===1||s<0))sailCorner45.truss(m,W,y,V,h0);
        else hangingArc(m,W,y,V,h0,1.847,s>0?brass:teal);
        // Break the long plate into lateral rooms. Display layers and
        // service positions never depend on the distance to the camera.
        const B=t===1?x+s*13.659:x+s*11.941;
        screen(m,t,B,y,V,PI/2);
        if(t===1){
           const A=x+s*14.721;
           if(p<0)reading(m,t,s<0?4:12,A,y,z-2.13);
           else stockBench(m,t,1,A,y,z+3.42,code+(s<0?'Deck':'Cabin'),s<0?['kit','lens','water','sunscreen']:['sun','towel','goggles','shell'])
        }
      }
      const xx=x+s*6.73, zz=z+min(10.279,d*.306);
      islandTable(m,xx,y,zz);
      const goods=(s<0?[['glass','salt','wood','oil'],['sun','goggles','socks'],['postcard','lens','lamp']]:
        [['soap','flowers','shell'],['soap','tea','towel','lamp'],['postcard','jam','flowers','shell']])[t];
      const title=(s<0?['手工材料','海岬装备','旅行纪念']:['陶舍伴手礼','香氛与织物','海岛礼物'])[t];
      spot(xx,y,zz+1.227,1.942,title,retail(code+(s<0?'West':'East'),a.name+' · '+title,xx,y,zz,row(goods,1.021,.761)));
      m.panel(xx,y+.549,zz+.618,2.238,.558,.056,a.accent,walnut);
      letters(m.parent,xx,y+.549,zz+.653,title,'ISLE   /   SHOP',1.803);
      hangingArc(m,xx,y,zz,h0,1.739,a.accent);
      if(t===1&&n===1){
         if(s<0)forestDesk(m,t,v,U,y,zz-2.589);
         else{
            fit(m,'手织帆布',U,y,zz-2.168,loom,0,.914);
            bodyAt(U,zz-2.168,3.516,.51,y,y+2.562,'loom')
         }
      }else if(t===2&&s>0)forestDesk(m,t,v,U,y,zz-2.369);
      else if(!t&&s>0)curvedReturn(m,U,y,zz-2.761,PI,0);
      else screen(m,t,U,y,zz-2.228);
      if(!t||t===2)lampBay(m,t,n,U,y,zz+1.06);
      if(s===1||t!==1)cases(m,t,n+1,U,y,back);
      else readingWall(m,t,12,U,y,back,5.241);
      if(t!==1){
         screen(m,t,boxX,y,z+1.645,PI/2);
         reading(m,t,n+(s>0?7:4),x+s*15.627,y,z+3.461,PI)
      }else{
         screen(m,t,boxX,y,z+2.924,PI/2);
         screen(m,t,x+s*11.417,y,z-4.759,PI/2)
      }
      const B=x+s*(w/2-2.26);
      for(let k of [-2,0,2]){
         const R=z+k*(k<0?5.496:4.296);
         fit(m,'落地绿植 · '+k,B,y,R,q=>urn(q,0,0,0,k===0?1.57:1.097,k?olive:verdigris,false));
         bodyAt(B,R,1.067,1.067,y,y+1.123,'vase')
      }
      // A stepped gallery for fired ware, a full-size sail textile and
      // folio worktops replace rows of dummy retail props.
      const P=x+s*(t===1?13.074:10.485),V=z-d*.356;
      if(t===1){
        if(s<0){
          fit(m,'手织帆布',P,y,V,loom,.21,1.239);
          bodyAt(P,V,4.762,.693,y,y+3.411,'screen',.21/rad)
        }else stockBench(m,t,12,P,y,V,code+'Linen')
      }else if(!t){
        for(let i=-1;i<=1;i++){
          const H=.597+.26*(i+1),R=V+.44*i*i;
          m.disc(P+i*1.286,y+H*.5,R,.582,H,i?teak:pearl,i?walnut:stone,24);
          m.disc(P+i*1.286,y+H-.064,R,.588,.027,chalk,lamp,24);
          const sample=[23,16,21,9,12,19][i+1+(s>0?3:0)];
          specimen(m,sample,P+i*1.286,y+H,R,sample===9?.252:.527);
          bodyAt(P+i*1.286,R,1.123,1.123,y,y+H+.72,'plinth')
        }
      }else reading(m,t,n+(s>0?10:4),P,y,V);
      foldedLight(m,P,y,V,4.877,h0,2.749,t);
      for(let k=0;k<7;k++){
         const X=x+s*(4.173+k*2.072);
         m.panel(X,y+h0-.094,z,.158,.159,d-4.022,lightAsh,walnut);
         if(k%2===0)m.panel(X,y+h0-.183,z,.054,.044,d-5.19,chalk,lamp)
      }
      m.panel(x+s*3.33,y+.003,z+1.271,.045,.006,d-4.78,brass,bronze)
   }
   if(ground&&t===0){
     const X=x-6,Z=z+3.7;
     m.disc(X,y+.382,Z,.678,.764,wood,walnut,38);
     weave(m,0,X,y,Z,4.616,4.474,1);
     m.disc(X,y+.741,Z,.716,.034,pearl,lamp,37);
     m.panel(X,y+.43,Z+.684,1.368,.386,.046,claret,walnut);
     // A short ear behind the wheel supports the cups outside the spinning bat.
     round(m,X,y+.785,Z-1.242,1.364,.422,.088,.204,teak,walnut);
     fit(m,'化妆土与细笔',X,y+.873,Z-1.318,clayTools);
     m.disc(X,y+.812,Z,1.368,.114,pearl,stone,48);
     m.disc(X,y+.892,Z,1.146,.069,iron,bronze,48);
     m.disc(X,y+.93,Z,.988,.008,teak,walnut,44);
     bodyAt(X,Z-.074,2.532,2.697,y,y+1.332,'turntable');
     spot(X,y,Z+1.31,2.08,'亲手绘釉 · 选器形和釉色',clay,1.02);
     letters(m.parent,X,y+.43,Z+.711,'岩 汀　绘 釉','P O T T E R Y',1.158)
   }else{
     const X=x-6,Z=z+3.633;
     const merch=!ground&&t!==2;
     islandTable(m,X,y,Z);
     if(t===2){
       volume(m,X,y+1.021,Z,t,n,1.718);banker(m,X-1.311,y+1.021,Z-.285)
     }else if(!merch){
       boat(m,X-.426,y+1.021,Z,.497,-.127);
       const U=X+1.034;
       m.disc(U,y+1.098,Z,.421,.154,iron,bronze,38);
       m.disc(U,y+1.197,Z,.358,.071,brass,bronze,38);
       m.disc(U,y+1.237,Z,.302,.014,teal,lights[0],38);
       m.disc(U,y+1.264,Z,.202,.061,teak,walnut,28);
       for(let j=0;j<24;j++){
         let a=j*PI/12;
         m.disc(U+.332*cos(a),y+1.243,Z+.332*sin(a),j%6?.008:.023,.028,pearl,lamp,6)
       }
       m.panel(X,y+.494,Z+.632,2.414,.547,.068,teal,walnut);
       letters(m.parent,X,y+.499,Z+.673,'落 雨　调 光','FOUR   LIGHT   SCENES',1.992)
     }
     spot(X,y,Z+1.175,2.149,ground&&t===1?'拨动灯光 · 落雨':t===2?'旅行手账 · 翻阅':'挑选纪念品',
       merch?retail(code+'Souvenir',a.name+' · 纪念品',X,y,Z,row(['postcard','shell','jam','flowers'],1.021,.761)):
         t===2?()=>read(t,n):illuminate)
   }
   if(t!==1){
     for(let k=-3;k<=3;k++){
       const X=x+.998*k,L=h0-3.872+.575*cos(k*1.2);
       lantern(m,X,y+h0,z+5.641+.689*sin(k),L,.435,brass);
       for(let j=0;j<3;j++){
          const b=y+h0-L+.192+j*.19;
          spin(m,X,b,z+5.641+.689*sin(k),[[.034,.013],[.229,0],[.376,-.041],[.475,-.13],[.497,-.158],[.474,-.167],[.182,-.08]],t===2?pearl:0xc58559,t===2?linen:glaze,23)
       }
     }
   }
   for(let X of [x+6.27,x-6]){
     foldedLight(m,X,y,z+3.193,5.709,h0,2.157,t);
     for(let i=-1;i<=1;i++)lantern(m,X+i*1.252,y+h0-.128,z+3.134,h0-3.254+.095*cos(i),.377,i===0?brass:pearl);
   }
   carpet(m,t,x,y,z+7.927);
   m.panel(x,y+.004,door-.44,5.669,.006,2.489,0x545755,linen);
   for(let s of [-1,1]){
      const X=x+s*(t===1?3.611:4.345),P=door-1.251;
      fit(m,'门庭 · '+t,X,y,P,q=>urn(q,0,0,0,1.172,a.accent));
      bodyAt(X,P,1.024,1.024,y,y+1.141,'vase')
   }
 }

 // Flanking display galleries carry the canopy back into the stone walls.
 // The middle six metres flow directly under the three bridge landings.
 function galleryFront(m,q,t,a){
   const {x,z,w,d,accent}=a,y=level,Z=z+d/2;
   const edge=w/2-(t===1?7:4.3);
   const depth=min(3.641,axis-2.964-Z),limit=Z+depth;
   const underside=bridgeY-.486;
   const cx=t===1?10.626:9.61,finish=[0xc3ae99,0xd5dada,0xc3c9be][t];
   for(let sign of [-1,1]){
     const lo=3.562,hi=edge+.172,mid=x+sign*(lo+hi)/2,length=hi-lo;
     const strip=(v,y0,d,h,colour,mat)=>m.panel(mid,y0+h/2,v,length,h,d,colour,mat);
     strip(Z+depth*.5,underside,depth,.318,finish,stone);
     bodyAt(mid,Z+depth*.5,length,depth,underside,underside+.318,'roof');
     strip(limit-.044,underside-.047,.103,.247,mineral,stone);
     strip(limit-.016,underside+.212,.117,.037,alloy,bronze);
     strip(limit-.061,underside-.081,.083,.037,graphite,bronze);
     strip(limit-.443,underside-.576,.257,.422,teak,walnut);
     strip(Z+.269,underside-.576,.25,.415,teak,walnut);
     strip(limit-.677,underside-.247,.054,.048,creme,lamp);
     bodyAt(mid,limit-.443,length,.27,underside-.576,underside,'beam');
     const count=Math.ceil(length/.65);
     for(let j=0;j<=count;j++){
       const U=x+sign*(lo+(hi-lo)*j/count);
       q.panel(U,underside-.077,Z+depth*.5,.085,.155,depth-.107,lightAsh,walnut)
     }
     for(let u of [cx,hi-.692]){
       const U=x+u*sign,P=limit-.443,head=underside-.558;
       jointedPost(m,q,U,P,y,head,.368);
       m.panel(U,y+.683,P,.454,1.366,.449,finish,stone);
       q.panel(U,y+1.388,P,.452,.043,.451,alloy,bronze);
       for(let k of [-1,1]){
         const k2=u>cx&&k===sign?.441:1.036;
         chord(q,[U,head-.593,P],[U+k*k2,head,P],.162,.132,teak,walnut,true)
       }
       chord(m,[U,underside-.15,Z+.169],[U,underside-.15,P+.069],.278,.417,teak,walnut,true);
       Finish10.light(U,P,1.186,.451,1)
     }
     // A buildable window cassette backlit under an opaque head. Polished
     // thresholds and warm profiles frame the original public displays.
     const bayX=x+sign*(cx+hi)/2,span=hi-cx-1.937;
     const seatZ=Z-1.248;
     const finishC=[0x8c6451,0x506674,0x51655e][t];
     round(q,bayX,y+.011,seatZ,span,1.207,.478,.247,finishC,walnut,3);
     round(q,bayX,y+.48,seatZ,span+.057,1.263,.074,.253,mineral,stone,3);
     bodyAt(bayX,seatZ,span+.05,1.26,y,y+1.462,'display');
     for(let k=-1;k<=1;k++){
       const px=bayX+span*.324*k,py=y+.558;
       const H=.063+.12*abs(k);
       q.disc(px,py+H/2,seatZ,.367,H,alloy,bronze,14);
       if(t===0){
          pot(q,px,py+H,seatZ,k+1,.573,swatches[k+2][1],18)
       }else if(t===1){
          // Folded paper sail models on a shallow display plinth.
          const Y=py+H;
          q.disc(px,Y+.443,seatZ,.017,.888,alloy,bronze,6);
          for(let side of [-1,1])for(let n=0;n<7;n++){
             const p=(l,u)=>[px+side*.383*(1-u)*l,Y+.066+.746*u+.073*l,seatZ+.116*sin(l*PI)*(1-u)];
             q.face(p(n/7,0),p((n+1)/7,0),p((n+1)/7,.977),p(n/7,.977),side>0?coast:shell,linen)
          }
       }else{
          for(let j=0;j<4;j++){
            const Y=py+H+.086*j;
            q.panel(px,Y+.041,seatZ,.477,.081,.333,colours[(k+4+j)%10],linen,0,[0,k*.16+j*.065,0]);
            q.panel(px,Y+.041,seatZ+.021,.421,.049,.314,pearl,stone,0,[0,k*.16+j*.065,0])
          }
       }
     }
     m.panel(bayX,y+3.526,Z+.09,span+.147,.737,.234,finishC,walnut);
     q.panel(bayX,y+3.136,Z+.202,span+.143,.046,.061,alloy,bronze);
     letters(q.parent,bayX,y+3.531,Z+.22,a.name,a.en,min(span-.197,2.965));
     // Flush paving in the arcade; fixed path height is shared with the quay.
     shadeRow(mid,Z+depth*.441,length,depth*.436,.527);
     for(let u of [.594,.801])q.panel(mid,y+.008,limit-u,length,.012,.032,alloy,bronze);
     for(let j=0;j<6;j++){
       const U=x+sign*(lo+j*(hi-lo)/6);
       q.panel(U,y+.008,Z+depth*.573,.021,.012,depth*.773,0x968572,stone)
     }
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
       signature(t,gl,shade);galleryFront(gl,shade,t,a);
       if(t===1)sailCorner45.stage();
       gl.end();shade.end();skyline.end();
       Trips.point(a.key,a.name,x,level,a.levels[0].door+4.035,0,.114,
          ['从正门进一楼左手边的转盘绘釉，电梯直上三十一层。','门厅有灯光作品「落雨」，从三十六层看海。','取一本旅行手帐，登上十八层的屋上花园。'][t])
    }
    Trips.point('glaze10','岩汀 · 陶轮',lots[0].x-6,level,lots[0].z+5.748,0,-.161,'在转盘前选器形、釉色、花纹，给作品拍张相片。');
    Trips.shortcuts.glaze10=clay
 }

 towers();sailCorner45.commit();

 const saplings=[],canal=[];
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
    decking(q,x0,x1,z,h,width);
    round(m,(x0+x1)/2,h-.599,z,x1-x0,width,.588,.544,pearl,stone,3);
    q.panel((x0+x1)/2,h-.019,z,x1-x0-.19,.033,width-.094,0xb49a7c,walnut);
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
    function pier(x,z,H,k=1,c=mineral){
       const width=.586*k,top=H-1.009;
       m.panel(x,(top+level)*.5,z,width,top-level,width,c,stone);
       m.panel(x,level+.237,z,width+.136,.464,width+.136,ash,stone);
       q.panel(x,level+.493,z,width+.108,.072,width+.108,alloy,bronze);
       q.panel(x,level+.591,z,width+.042,.039,width+.042,graphite,bronze);
       m.panel(x,top-.19,z,width+.153,.394,width+.159,teak,walnut);
       q.panel(x,top-.41,z,width+.157,.072,width+.166,alloy,bronze);
       const cross=abs(z-axis)<.1,span=cross?5.114:4.975;
       const a=cross?[x,H-.581,z-span/2]:[x-span/2,H-.581,z];
       const b=cross?[x,H-.581,z+span/2]:[x+span/2,H-.581,z];
       chord(m,a,b,.363,.456,0xc0b7a6,stone,true);
       railBody([a[0],a[2]],[b[0],b[2]],.367,H-1.037,H-.571,'beam');
       for(let s of [-1,1]){
          const start=[x,H-2.614,z],end=cross?[x,H-1.021,z+s*1.996]:[x+s*2.284,H-1.021,z];
          chord(m,start,end,.264,.325,teak,walnut,true);
          chord(q,down(start,.321),down(end,.321),.117,.034,alloy,bronze);
          const dx=cross?0:s*.29,dz=cross?s*.29:0;
          q.panel(x+dx,H-2.562,z+dz,cross?.323:.129,.57,cross?.132:.323,shadow,bronze)
       }
       bodyAt(x,z,max(.756,width+.136),max(.756,width+.136),level,H-.552,'column');
       Finish10.light(x,z,1.323,.76,1);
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
    // The undulating shelter follows the original crossing. Roof, rafters,
    // gutters and ceiling tests use the same ordered set of sections.
    const roof=Skins10.create(0,0,0,.177);
    const startX=x0-3,span=x1-x0+6,count=232,step=span/count;
    const f=(i,k)=>{
      const X=startX+step*i,u=k/5;
      return [X,13.55+1.194*sin((X+400)*.107)+.675*cos(u*3.051+sin(X*.118))+.098*u,z+5.16*u]
    };
    const support=i=>i===4||i===count-4||(i>=13&&i<=223&&(i-13)%10===0);
    for(let i=0;i<=count;i++){
      const X=startX+i*step;
      for(let k=-5;k<5;k++){
        const A=f(i,k),D=f(i,k+1);
        if(i){
          const B=f(i-1,k),C=f(i-1,k+1);
          const clerestory=abs(k+.5)<1&&(i+1)%18<5;
          if(clerestory){
            m.face(B,A,D,C,0x9cb7c5,lowE);roof(B,A,D,C)
          }else soffit(m,B,A,D,C,roof,.177,0xd1d6d3,stone,k%3===1?0xbda586:0xb3997a);
          if(k===-5||k===4){
            const u=k<0?B:C,v=k<0?A:D;
            lip(m,u,v,.248);
            q.face(down(u,.283),down(v,.283),down(v,.309),down(u,.309),alloy,bronze)
          }
        }
        const a=down(A,.176),b=down(D,.176);
        if(i%2===0||support(i))chord(m,a,b,support(i)?.221:.088,support(i)?.226:.157,teak);
        else chord(q,a,b,.088,.157,teak);
        if(!i||i===count)lip(m,A,D,.246);
        if(i%4===0&&k%2===0)stampRoof(A);
        if(i%3===0&&k===0){
          const p=down(A,.304);
          q.disc(X,p[1]-.019,p[2],.118,.072,graphite,bronze,10);
          q.disc(X,p[1]-.057,p[2],.081,.019,pearl,lamp,10)
        }
      }
      for(let s of [-1,1]){
        const b=f(i,s*2);
        if(i){
          const a=f(i-1,s*2);
          bindRoof(m,q,a,b,.392,.422);
          const edge=down(f(i,s*4),.322),other=down(f(i-1,s*4),.322);
          chord(q,other,edge,.103,.081,lightAsh);
          const u=down(a,.401),v=down(b,.401);
          wallScreen(u,v,.245,.432)
        }
        if(!support(i)||(s<0?lots.some(a=>abs(a.x-X)<3.791):steps.some(a=>abs(a-X)<2.566)))continue;
        const cap=b[1]-.795;
        jointedPost(m,q,X,b[2],h,cap,.324);
        for(let d of [-1,1]){
          const tip=down(f(i+2*d,s*2),.798);
          const end=[X+d*.116,cap-.598,b[2]];
          chord(m,end,tip,.151,.159,teak,walnut,true);
          q.panel(X+d*.142,cap-.57,b[2],.077,.241,.405,alloy,bronze)
        }
        const toe=down(f(i,4*s),.33);
        chord(m,[X,cap-.323,b[2]],toe,.162,.194,teak,walnut,true);
        beacon(X,cap+.211,b[2],.32,.113)
      }
    }
    function wallScreen(a,b,w,d){
      railBody([a[0],a[2]],[b[0],b[2]],w,min(a[1],b[1])-d,max(a[1],b[1]),'beam')
    }
    // Longitudinal beams under the elevated deck are continuous between
    // branches. At the stair wells the edge beam stays behind the nosing.
    for(let s of [-1,1]){
       const Z=z+s*1.994;
       m.panel((x0+x1)/2,h-.814,Z,x1-x0,.439,.303,0xc1bcae,stone);
       q.panel((x0+x1)/2,h-.991,Z,x1-x0,.134,.317,teak,walnut);
       q.panel((x0+x1)/2,h-.927,Z+s*.158,x1-x0,.034,.021,sand,lamp);
       bodyAt((x0+x1)/2,Z,x1-x0,.322,h-1.061,h-.566,'beam')
    }
    for(let k=0;k<216;k++){
       const X=x0+.333+k*(x1-x0-.666)/215;
       q.panel(X,h-.678,z,.076,.163,width-.21,lightAsh,walnut)
    }
    shadeRow((x0+x1)/2,z,x1-x0,3.18,.476);
    for(let a of lots){
       const u=a.x,v=a.levels[1].door+1.493,dd=north-v+.167;
       for(let s of [-1,1]){
         const X=u+s*3.083;
         m.panel(X,h-.807,north-.5*dd,.319,.441,dd+.179,0xc4bdb1,stone);
         q.panel(X,h-1.016,north-.5*dd,.337,.062,dd+.188,alloy,bronze)
       }
       for(let j=0;j<Math.ceil(dd/.651);j++)q.panel(u,h-.679,north-(j+.5)*dd/Math.ceil(dd/.651),6.731,.17,.085,lightAsh,walnut);
       shadeRow(u,(north+v)/2,7.133,dd*.473,.441)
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
    // Keep the 0.32 m visitor capsule clear of the machine and the
    // attendant line. The selling counter and the four sale slots stay put.
    const Z=z-2.345,barX=x-.398;
    if(j===0){
       const x=barX;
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
    if(!j)bodyAt(barX,Z,6.048,1.29,y,y+1.689,'kitchen')
 }

 // Street-level names share a typographic scale, but the three businesses
 // have separate sections, rooflines and workspaces.
 // A lightweight folded entrance awning behind the permanent stone eaves.
 function canopy(m,x,y,z,span,depth,colour,dir=-1){
    const point=(u,t)=>[x+u*span,y-.239*t-.046*sin(t*PI),z+dir*t*depth];
    const roof=Skins10.create(0,0,0,.076);
    for(let j=0;j<5;j++){
       let a=j/5,b=(j+1)/5;
       let A=point(-.5,a),B=point(.5,a),C=point(.5,b),D=point(-.5,b);
       m.face(A,B,C,D,0xd9d2bf,awning);roof(A,B,C,D);
       for(let s of [-1,1])chord(m,point(s*.5,a),point(s*.5,b),.066,.086,alloy,bronze)
    }
    const edge=point(-.5,1),end=point(.5,1);
    chord(m,edge,end,.115,.147,graphite,bronze,true);
    m.face(down(edge,.131),down(end,.131),down(end,.16),down(edge,.16),alloy,bronze);
    for(let side of [-1,1]){
       const a=point(side*.5,1),b=point(side*.5,0);
       chord(m,down(b,.618),a,.061,.079,alloy,bronze,true);
       m.panel(b[0],b[1]-.355,b[2],.098,.727,.167,alloy,bronze)
    }
 }
 function curvedScreen(m,q,x,z,y,w,d,h,r,colour,storey){
   const pts=shape(x,z,w,d,r,6);
   for(let i=0;i<pts.length;i++){
     const p=pts[i],u=pts[(i+1)%pts.length],dx=(p[0]+u[0])*.5-x,dz=(p[1]+u[1])*.5-z;
     const solid=abs(dx)>.414*w&&(dx>0||dz<1)||dz<-.44*d&&storey===1;
     aperture(m,q,p,u,y,h,.718,.616,mineral,solid);
     if((i+storey)%7===0)beacon(x+dx,y+h*.717,z+dz,.424,.111,.617)
   }
 }
 // Wrap the existing floor plate rather than raising any guest access,
 // deck, joinery or lift. The soffit is held away from the door lettering.
 function shopRoof(m,q,b,i,r,h){
   const {x,z,w,d}=b;
   const eave=[2.017,2.169,1.888][i];
   // Coffee has a west stair with a clear landing. Keep the western slab
   // trim flush with the stair edge; only the other elevations project.
   const sideReach=i===0?1.532:eave;
   const D=d+2*eave,W=w+2*sideReach,R=r+min(eave,sideReach);
   round(m,x,h-.183,z,W,D,.333,R,mineral,stone,8);
   round(m,x,h+.141,z,W-.281,D-.309,.226,R-.171,shell,stone,8);
   const rimEdge=shape(x,z,W+.018,D+.018,R+.009,8);
   rim(m,rimEdge,null,h-.143,.047,graphite,bronze);
   rim(q,shape(x,z,W-.151,D-.153,R-.075,8),null,h-.227,.046,teak,walnut);
   const sheet=Skins10.create(0,0,0,.548),top=h+.367;
   // Raised terrace edges share a single continuous sheet.
   for(let n=0;n<rimEdge.length/2-1;n++){
     const pt=j=>[rimEdge[j][0],top,rimEdge[j][1]],last=rimEdge.length-1;
     sheet(pt(n),pt(n+1),pt(last-n-1),pt(last-n));
     stampRoof(pt(n));stampRoof(pt(last-n))
   }
   const cap=h-.183;
   for(let s of [-1,1]){
     const wall=z+s*d/2,Z=wall+s*(eave-.384),extent=w*.5-r+.717;
     const truss=cap-.167,H=truss-.418;
     const a=[x-extent,truss,Z],v=[x+extent,truss,Z];
     bindRoof(m,q,a,v,0,.418);
     m.panel(x,truss-.079,wall+s*.131,2*extent,.286,.283,alloy,bronze);
     railBody([a[0],Z],[v[0],Z],.256,H-.036,truss,'beam');
     const n=Math.ceil(2*extent/.65);
     for(let j=0;j<=n;j++){
       const X=L(x-extent,x+extent,j/n);
       chord(q,[X,cap,wall+s*.102],[X,cap,wall+s*(eave-.164)],.086,.168,lightAsh,walnut,true)
     }
     for(let k of [-1,1]){
       const X=x+k*(extent-.637);
       jointedPost(m,q,X,Z,level,H,.322);
       chord(q,[X,H-.527,Z],[X-k*.817,H,Z],.122,.136,teak,walnut,true);
       chord(q,[X,H-.427,Z],[X,H+.08,wall+s*.156],.118,.137,teak,walnut,true);
       Finish10.light(X,Z,1.065,.483,1)
     }
     const lampZ=Z-s*.237;
     q.panel(x,truss-.076,lampZ,2*extent-.476,.046,.047,sand,lamp);
     shadeRow(x,(wall+Z)*.5,w-1.25,1.057,.481);
     for(let k=0;k<3;k++){
       q.panel(x,level+.016,z+s*(.5*d+1.033+k*.36),4.697,.008,.342,k===1?0xaea89a:0xc8c2b3,tile)
     }
   }
   // Inner girders carry the terrace across each pair of end walls.
   for(let s of [-1,1]){
      const X=x+s*(w/2-3.21);
      m.panel(X,cap-.171,z,.251,.348,d-.179,teak,walnut);
      const length=w-4.198;
      q.panel(x,cap-.228,z+s*(d/2-1.17),length,.191,.266,shell,stone);
      q.panel(x,cap-.218,z+s*(d/2-1.011),length-.157,.051,.047,chalk,lamp)
   }
   const n=Math.ceil((w-3.88)/.65);
   for(let j=0;j<=n;j++)q.panel(x+(w-3.88)*(j/n-.5),cap-.073,z,.065,.147,d-1.662,lightAsh,walnut)
 }

 // Independent, fixed work areas outside shopfront's physical price / item
 // slots. The open street-to-quay axis and the west roof landing stay clear.
 function sampling1042(q,b,y,roof=false){
   const {x,z}=b,U=x+(roof?-7.793:-6.327),V=z+(roof?1.741:3.628);
   const m=tag('岸屿 · 豆样研磨与杯测',U,y+.89,V,36,root,false),top=y+.929;
   if(roof){
    const a=x-5.86;
    // The roasting samples stand along the return, beyond the stair path.
    round(q,a,y,V,1.317,3.099,.853,.243,0x626457,walnut);
    round(q,a,top-.081,V,1.433,3.138,.081,.266,pearl,tile);
    bodyAt(a,V,1.428,3.132,y,top,'counter');
    for(let j=0;j<3;j++){
     const Z=V+(j-1)*.949;
     spin(m,a,top,Z,[[.161,0],[.226,.027],[.263,.122],[.252,.149],[.224,.146],[.198,.04]],j===1?creme:olive,glaze,21);
     m.disc(a,top+.061,Z,.21,.047,0x503527,plain,18);
     for(let i=0;i<35;i++){
      const t=i*2.4,r=.192*sqrt(i/35);
      let u=a+r*cos(t),v=Z+r*sin(t);
      m.pole([u-.021,top+.091,v],[u+.019,top+.091,v+.019],.023,[0x97663e,0x794326,0x472919][j],plain,6)
     }
     coffee(m,a+.414,top,Z-.084,.462)
    }
    for(let k of [-1,1]){
     q.panel(a,y+.401,V+k*1.391,1.02,.714,.053,brass,bronze);
     q.panel(a-.618,y+.714,V+k*.819,.019,.052,1.443,creme,lamp)
    }
   }else{
    // Face a small wall cabinet into the room from the west return.
    const X=x-9.351,Z=z-2.147;
    const H=2.945;
    q.panel(X,y+H*.5,Z,.146,H,2.682,0x554836,walnut);
    for(let t of [-1,1])q.panel(X+.295,y+1.495,Z+1.326*t,.713,2.966,.066,teak,walnut);
    for(let k=0;k<4;k++){
     let h=y+.727+.722*k;
     q.panel(X+.275,h,Z,.734,.063,2.681,teak,walnut);
     if(k)q.panel(X+.462,h-.041,Z,.033,.022,2.564,chalk,lamp);
     if(k<3)for(let j=0;j<5;j++){
      let v=Z+.484*(j-2),r=.13+.033*hash(j,k);
      spin(m,X+.337,h+.033,v,[[.8*r,0],[r,.042],[r,.374],[.839*r,.429],[.839*r,.467],[0,.467]],(j+k)%3?0xa36942:olive,glaze,14);
      m.disc(X+.337,h+.509,v,.917*r,.031,brass,bronze,13)
     }
    }
    bodyAt(X+.274,Z,.764,2.686,y,y+3.01,'cabinet');
    // A flush, curved brass inlay joins the counter and the window tables.
    for(let a of [-1,1])for(let j=0;j<22;j++){
     const v=t=>[x+a*(1.696+.461*cos(PI*t)),y+.022,z+4.619*t];
     chord(m,v(j/22),v((j+1)/22),.025,.007,brass,bronze,true)
    }
   }
   m.end()
 }
 function island1042(q,b,y){
   const {x,z}=b,U=x-3.72,V=z+3.851;
   const m=tag('山风 · 整篮与风干架',U,y+1,V,38,root,false);
   // A low rail of baskets in the daylight. No tall screen over the coast.
   round(q,U,y+.067,V,5.747,1.061,.668,.183,0x926448,walnut);
   round(q,U,y+.721,V,5.901,1.178,.096,.214,pearl,tile);
   bodyAt(U,V,5.88,1.166,y,y+.83,'counter');
   for(let j=-2;j<=2;j++){
    const a=U+1.113*j;
    q.panel(a,y+.419,V-.533,1.073,.563,.039,lightAsh,walnut);
    q.panel(a,y+.536,V-.563,.351,.028,.041,brass,bronze);
    const R=j%2?.299:.353,H=y+.819;
    spin(m,a,H,V,[[R*.684,0],[R*.671,.033],[R,.229],[R*.974,.247],[R*.89,.224],[R*.635,.052],[0,.049]],0xb18553,walnut,20);
    for(let k=0;k<18;k++){
     const t=k*TAU/18;
     m.pole([a+.68*R*cos(t),H+.024,V+.68*R*sin(t)],[a+R*cos(t),H+.233,V+R*sin(t)],.008,0xe2bd88,walnut,4)
    }
    for(let k=-1;k<=1;k++){
     m.bulb(a+k*.144,H+.206+.058*cos(k),V,.117,.117,.217,j%2?0x9d5834:0xcc8547,plain,[0,.117*k,k*.329]);
     for(let i=-1;i<=1;i++)m.pole([a-.036+k*.144,H+.322+.058*cos(k),V+i*.082],[a+.036+k*.144,H+.322+.058*cos(k),V+i*.082+.026],.008,0xf4cc88,plain,4)
    }
   }
   m.end()
 }
 function railDining1042(q,b,y){
   // A shallow wall inlay in the opaque western return, with a three-part
   // scallop relief that catches the local indirect light from the top lip.
   const U=b.x-9.32,Z=b.z-1.622;
   const m=tag('山海餐桌 · 贝形贴瓷',U,y+1.59,Z,41,root,false);
   q.panel(U,y+1.902,Z,.106,3.486,4.608,0x446e6c,tile);
   q.panel(U+.079,y+3.521,Z,.106,.048,4.487,0xffe1a5,lamp);
   for(let j=-1;j<=1;j++){
    const a=Z+1.447*j;
    for(let k=-6;k<=6;k++){
     const p=(u,s)=>{
      let t=.168*k+.073*s*sin(u*PI),r=(1.378-.082*abs(k))*u;
      return [U+.092+.145*sin(u*PI)-.044*abs(s)*u,y+1.091+r*cos(t),a+r*sin(t)]
     };
     for(let e of [-1,1])for(let i=1;i<=6;i++)m.face(p(i/6,0),p(i/6,e),p((i-1)/6,e),p((i-1)/6,0),e>0?0xe7d8bd:0xbda980,tile)
    }
    m.pole([U+.068,y+1.132,a],[U+.193,y+1.132,a],.169,brass,bronze,18)
   }
   bodyAt(U+.071,Z,.338,4.62,y+.146,y+3.65,'screen');
   m.end()
 }
 // A shallow equipment rail below the existing ceiling. In the kitchen the
 // stainless lip runs above the original oven banks, clear of sales stock.
 function kitchenFinish1042(q,b,y,h){
   const X=b.x-3.912,V=b.z-3.608;
   round(q,X,y+2.768,V,7.486,1.908,.143,.126,0x655042,bronze);
   round(q,X,y+2.891,V,7.287,1.676,.327,.176,0x8c6446,bronze);
   for(let e of [-1,1]){
    round(q,X+e*1.92,y+3.212,V,1.037,.876,h-3.517,.133,alloy,bronze);
    q.panel(X+e*1.92,y+2.763,V+.831,2.738,.034,.036,creme,lamp)
   }
   for(let n=-23;n<=23;n++)q.panel(X+.145*n,y+3.057,V+.843,.046,.247,.054,brass,bronze);
   const u=b.x+3.337,z=b.z-4.915;
   // Independently supported, with its back well inside the curved window.
   q.panel(u,y+1.114,z,3.64,2.231,.104,teak,walnut);
   for(let h of [1.256,1.986]){
    q.panel(u,y+h,z+.127,3.713,.069,.429,lightAsh,walnut);
    q.panel(u,y+h-.038,z+.278,3.54,.019,.051,creme,lamp)
   }
   bodyAt(u,z+.144,3.721,.476,y,y+2.281,'kitchen');
   for(let j=0;j<6;j++){
    const x=u-1.417+j*.563,Y=y+1.291,H=.322+.118*hash(j,17);
    spin(q,x,Y,z+.148,[[.131,0],[.149,.043],[.147,H-.031],[.124,H],[.124,H+.057],[0,H+.057]],j%2?0xe4d9c4:0x759489,glaze,15);
    q.disc(x,Y+H+.073,z+.148,.144,.058,wood,walnut,16);
    q.panel(x,Y+.177,z+.296,.144,.094,.011,ink,bronze);
    for(let t=0;t<2;t++)q.panel(x,Y+.172+t*.019,z+.303,.067+t*.041,.007,.006,brass,bronze)
   }
 }
 function roastFinish1042(q,b,y){
   const U=b.x-3.327,Z=b.z-4.004;
   const n=tag('岸屿 · 滚筒与抽风管',U,y+.944,Z,38,root,false);
   q.pole([U-1.611,y+2.266,Z-.163],[U+1.611,y+2.266,Z-.163],.101,0x75563b,bronze,11);
   for(let i=-2;i<=2;i++){
    const X=U+i*.597;
    // Hopper gates, viewing window and cooling fan.
    n.pipe([[X,y+1.914,Z],[X,y+2.179,Z],[X,y+2.267,Z-.163]],.046,brass,bronze,7,9);
    q.panel(X,y+.563,Z+.239,.218,.278,.062,teak,walnut);
    n.pole([X,y+.788,Z+.236],[X,y+.788,Z+.299],.132,brass,bronze,15);
    n.pole([X,y+.788,Z+.295],[X,y+.788,Z+.316],.104,ink,bronze,15);
    for(let j=0;j<4;j++){
     const a=j*PI/4;
     n.pole([X+.085*cos(a),y+.788+.085*sin(a),Z+.321],[X-.085*cos(a),y+.788-.085*sin(a),Z+.321],.008,alloy,bronze,5)
    }
    n.panel(X,y+1.662,Z+.313,.248,.184,.021,iron,bronze);
    n.panel(X,y+1.665,Z+.326,.212,.143,.021,0xd6ba80,lamp);
    n.pole([X,y+1.699,Z+.342],[X+.064*sin(1.41*i),y+1.65,Z+.343],.008,ink,bronze,6);
    n.panel(X,y+.356,Z+.268,.216,.056,.097,alloy,bronze)
   }
   n.end()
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
    // Laminated arch frames pass through two continuous longitudinal
    // girders. High side light enters through the clear central ridge.
    const arc=(u,v)=>{
       const k=(v+1)*PI*.5;
       return [x+u*9.116,h+3.636+2.147*sin(k)+.481*sin(PI*u)+.333*u*u,z-1.849+v*5.106]
    };
    const sheet=Skins10.create(0,0,0,.131);
    for(let j=0;j<=28;j++){
       const u=j/14-1,p=(j-1)/14-1;
       for(let k=1;k<=16;k++){
          const v=k/8-1,l=(k-1)/8-1;
          const A=arc(p,l),B=arc(u,l),C=arc(u,v),D=arc(p,v);
          if(j){
             if(k>=7&&k<=10){m.face(A,B,C,D,0xb5d2df,lowE);sheet(A,B,C,D)}
             else soffit(m,A,B,C,D,sheet,.131,0xe6e3db,stone,0xbfa486);
             if(k===1||k===16)lip(m,k===1?A:D,k===1?B:C,.246);
             if(k===6||k===10)chord(m,D,C,.117,.208,alloy,bronze)
          }
          if(!(j%7))chord(m,down(B,.129),down(C,.129),.192,.328,teak,walnut);
          else chord(q,down(B,.129),down(C,.129),.084,.155,lightAsh,walnut);
          if(j===0||j===28)lip(m,B,C,.257);
          if(j%4===0&&k%4===0)stampRoof(C)
       }
       for(let s of [-1,1]){
         const end=arc(u,s*.875);
         if(j)bindRoof(m,q,arc(p,s*.875),end,.291,.416);
         if(j%7===0){
            // Keep the stair-side walking line offset from the end frame.
            const X=end[0]+(u<-.95?-.153:0);
            jointedPost(m,q,X,end[2],h,end[1]-.683,.323);
            chord(q,[X,end[1]-1.097,end[2]],down(arc(u,s*.58),.392),.131,.184,teak,walnut,true)
         }
       }
    }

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
    sampling1042(q,b,h,true);roastFinish1042(q,b,h);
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
 // 山风烘焙 · Keep aisle from lift to selling counter and both glazed edges.
 // Bread on the production side is work in progress. Sales still come only
 // from the registered shopfront positions on the guest side.
 function kitchen1042(m,q,b,y,h){
   const {x,z}=b;
   const f=tag('山风 · 发酵、整形与冷却',x,y+1.23,z,35,root,false);
   const milk=0xf2eada,rust=0xa5573e,oak=0xc1986e,alloy=0xa6b0af;
   function tray(U,H,V,hot=false){
    round(f,U,H,V,.756,.505,.023,.042,hot?iron:alloy,bronze,3);
    for(let k of [-1,1]){
     f.panel(U+.366*k,H+.028,V,.016,.043,.481,alloy,bronze);
     f.panel(U,H+.028,V+.242*k,.727,.043,.014,alloy,bronze)
    }
    for(let i=-1;i<=1;i++)for(let j of [-1,1]){
     let a=U+.224*i,v=V+.111*j,c=hot?0xcd8742:0xefd7ab;
     f.bulb(a,H+.068,v,.091,.069,.083,c,plain);
     if(hot)for(let t of [-1,1])f.pole([a-.041,H+.126,v+.027*t],[a+.035,H+.124,v+.043*t],.007,0xffdea4,plain,4)
    }
   }
   // A service return with a gap at either end. The backsplash and the
   // staggered counter shield the baker without turning the shop into a box.
   const wall=z-1.326;
   for(let j=-1;j<=1;j++){
    const U=x-3.93+1.869*j;
    q.panel(U,y+1.64,wall,1.862,2.197,.037,0x9cc8cb,glazing);
    q.panel(U,y+.391,wall,1.866,.778,.101,0x8c5b49,walnut);
    for(let t of [-1,1])q.panel(U+t*.922,y+1.337,wall,.037,2.674,.081,brass,bronze);
    for(let H of [.763,2.671])q.panel(U,y+H,wall,1.883,.083,.114,brass,bronze);
    q.panel(U,y+2.593,wall,.821,.024,.065,chalk,lamp);
    bodyAt(U,wall,1.872,.116,y,y+2.75,'screen')
   }
   // Oven pulls, a light under the control strip and occupied decks.
   for(let k=-1;k<=1;k++)for(let j=0;j<3;j++){
    let U=x-3.912+2.343*k,V=z-2.741,H=y+.617+j*.793;
    f.panel(U-.098,H,V,.028,.584,.074,brass,bronze);
    f.panel(U+.738,H+.115,V+.036,.172,.114,.068,iron,bronze);
    for(let l=0;l<3;l++)f.disc(U+.675+.061*l,H+.118,V+.074,.016,.022,l===j?chalk:brass,bronze,9);
    f.panel(U,H-.147,V+.054,1.681,.027,.041,alloy,bronze);
    for(let l=-3;l<=3;l++)f.bulb(U+.208*l,H-.086,V+.05,.091,.061,.036,0xd58b4c,plain)
   }
   // Tall insulated proof box, oriented towards the worker. The door leaf
   // seals over the tray slots. A separate trolley takes the baked batches.
   const rack=(U,V,sealed)=>{
    const H=sealed?2.159:1.718;
    bodyAt(U,V,1.074,.808,y,y+H,'rack');
    for(let s of [-1,1])for(let v of [-1,1]){
     const X=U+.432*s,Z=V+.286*v;
     f.pole([X-.038,y+.093,Z],[X+.038,y+.093,Z],.092,iron,bronze,10);
     f.pole([X-.047,y+.093,Z],[X+.047,y+.093,Z],.048,alloy,bronze,9);
     q.disc(X,y+.203,Z,.028,.113,brass,bronze,9);
     q.panel(U+.479*s,y+H*.5+.086,V+.35*v,.063,H-.192,.061,sealed?ink:alloy,bronze)
    }
    for(const t of [.192,H-.09])round(q,U,y+t,V,1.068,.807,.092,.059,sealed?iron:alloy,bronze,3);
    for(let j=0;j<(sealed?7:5);j++){
     const a=y+.343+j*.242;
     for(let e of [-1,1])q.panel(U+e*.406,a,V,.119,.026,.689,brass,bronze);
     if(!sealed&&j===3)continue;
     tray(U,a+.014,V,!sealed)
    }
    if(sealed){
     q.panel(U,y+1.1,V-.341,.942,1.799,.081,iron,bronze);
     for(let e of [-1,1])q.panel(U+.481*e,y+1.104,V,.052,1.827,.65,0x626865,bronze);
     q.panel(U,y+1.132,V+.35,.909,1.688,.028,0x9cb9bb,glazing);
     q.panel(U,y+1.923,V+.359,.935,.206,.042,ink,bronze);
     q.panel(U-.134,y+1.918,V+.388,.303,.053,.019,chalk,lamp);
     for(let s of [-1,1])q.disc(U+.253+s*.079,y+1.928,V+.397,.032,.088,brass,bronze,10);
     q.pole([U+.362,y+.81,V+.398],[U+.362,y+1.524,V+.398],.023,alloy,bronze,9)
    }else{
     for(let e of [-1,1])q.pole([U+.483,y+1.584,V+.3*e],[U+.649,y+1.467,V+.3*e],.021,alloy,bronze,8);
     q.pole([U+.649,y+1.467,V-.316],[U+.649,y+1.467,V+.316],.029,walnutTone,walnut,10)
    }
   };
   const walnutTone=0x704a35;
   rack(x+.538,z-4.444,true);rack(x-8.814,z-1.44,false);
   const U=x+3.332,V=z-3.431,H=y+.945;
   bodyAt(U,V,3.91,1.508,y,H,'worktop');
   round(q,U,y+.137,V,3.806,1.404,.709,.132,0x738986,walnut);
   round(q,U,y+.826,V,3.934,1.526,.119,.152,milk,tile);
   for(let i of [-1,1]){
    q.panel(U+i*1.629,y+.094,V,.154,.188,1.143,iron,bronze);
    for(let j=0;j<3;j++){
     q.panel(U+i*.918,y+.281+.201*j,V+.701,1.799,.186,.033,0x80958e,walnut);
     f.panel(U+i*.918,y+.298+.201*j,V+.737,.408,.022,.044,brass,bronze)
    }
   }
   // Shaping board, rolling pin with turned handles, scored pâte, flour
   // and scraper. An articulated mixer has a bowl, shaft and a wire whisk.
   round(f,U-.527,H,V+.037,1.883,1.116,.053,.09,oak,walnut);
   f.pole([U-1.016,H+.129,V-.278],[U-.338,H+.129,V-.278],.072,walnutTone,walnut,18);
   f.pole([U-1.157,H+.129,V-.278],[U-.197,H+.129,V-.278],.036,oak,walnut,12);
   for(let j=0;j<3;j++){
    const u=U-1.079+.352*j;
    f.bulb(u,H+.115,V+.168,.153,.074,.231,0xf1d9ac,linen);
    for(let k=-1;k<=1;k++)f.pole([u-.083,H+.177,V+.144+k*.068],[u+.071,H+.177,V+.196+k*.068],.009,0xd5aa73,plain,5)
   }
   f.panel(U+.141,H+.064,V+.088,.221,.012,.196,alloy,bronze);
   f.pole([U+.018,H+.087,V-.014],[U+.264,H+.087,V-.014],.022,walnutTone,walnut,9);
   const mx=U+1.219;
   round(q,mx,H,V,.866,.857,.106,.231,rust,bronze);
   round(q,mx+.247,H+.035,V,.296,.68,.815,.126,rust,bronze);
   round(q,mx-.054,H+.742,V,.899,.541,.227,.256,rust,bronze);
   q.disc(mx-.218,H+.697,V,.093,.172,iron,bronze,14);
   spin(f,mx-.218,H+.108,V,[[.149,0],[.203,.056],[.253,.24],[.259,.357],[.242,.363],[.231,.226],[.172,.061],[0,.037]],alloy,bronze,23);
   for(let j=0;j<5;j++){
    const a=PI*j/5,c=cos(a)*.117,s=sin(a)*.117;
    f.pipe([[mx-.218,H+.667,V],[mx-.218+c,H+.507,V+s],[mx-.218,H+.343,V],[mx-.218-c,H+.507,V-s],[mx-.218,H+.667,V]],.0045,brass,bronze,4,15)
   }
   bodyAt(mx,V,.957,.869,H,H+.969,'mixer');
   // Two blade pendants link the proof cabinet to the prep bench.
   for(let k of [-1,1]){
    const X=U+1.277*k;
    q.pole([X,y+2.671,V],[X,y+h-.293,V],.014,brass,bronze,6)
   }
   round(q,U,y+2.612,V,3.311,.307,.113,.121,0x495e5c,bronze);
   round(q,U,y+2.604,V,3.19,.227,.024,.104,chalk,lamp);
   // A freestanding floor-to-ceiling end screen returns to the glazing.
   for(let j=0;j<10;j++){
    let W=V-.741+j*.176;
    q.panel(U+2.126,y+(h-.34)/2,W,.074,h-.34,.093,oak,walnut,0,[0,.478,0])
   }
   bodyAt(U+2.126,V+.041,.149,1.763,y,y+h-.34,'screen');
   spot(U-.274,y,V+1.269,.991,'观察整形与醒发',()=>studioTour1042('山风 · 面包工坊',[
    ['整形台 · 擀面与割纹',[U-1.028,H+.912,V+.962],[U-.602,H+.071,V+.023]],
    ['搅拌机与钢丝网笼',[mx-.763,H+.923,V+.978],[mx-.116,H+.555,V]],
    ['醒发柜 · 分层放置',[x+1.641,y+1.573,z-2.796],[x+.537,y+1.183,z-4.437]],
    ['冷却推车',[x-7.923,y+1.442,z+.147],[x-8.814,y+1.062,z-1.44]]
   ]),.473);
   f.end();
 }
 function studioTour1042(name,frames){
   let i=0;
   const refresh=()=>Trips.status(frames[i][0],'拖动环顾，按 Q 换景，E 返回');
   Trips.begin({kind:'salon10',title:name,buttons:[['KeyQ','换景',()=>{i=(i+1)%frames.length;Trips.active.pan=0;Trips.active.tilt=0;refresh()}],
    ['KeyF','留影',()=>Trips.snapshot(name)],['KeyE','返回',()=>Trips.leave()]],enter:refresh,
    lens(){
     const [,p,t]=frames[i],u=t[0]-p[0],v=t[2]-p[2];
     Trips.camera(...p,Math.atan2(u,-v)+this.pan,Math.atan2(t[1]-p[1],hypot(u,v))+this.tilt,53)
    }})
 }
 // A sheltered dining salon: opposing banquettes, a linen runner, tableware,
 // and a serving credenza behind a reeded screen, not a second rooftop cafe.
 function banquet1042(q,b,y,h){
   const {x,z}=b,X=x+.562,Z=z+1.934,H=y+.759;
   const m=tag('山海餐桌 · 瓷盘与亚麻',X,y+1,Z,36,root,false);
   const flax=0xf5ead6,lagoon=0x476863,hazelnut=0x86563b;
   for(let k of [-1,1]){
    const u=X+1.333*k;
    round(q,u,y,Z,.626,.932,.067,.182,brass,bronze);
    round(q,u,y+.065,Z,.429,.767,.608,.154,hazelnut,walnut);
    for(let j=-3;j<=3;j++)q.panel(u+.052*j,y+.356,Z-.387,.024,.572,.043,teak,walnut)
   }
   round(q,X,H-.107,Z,4.191,1.303,.048,.359,brass,bronze);
   round(q,X,H-.067,Z,4.292,1.394,.067,.371,pearl,tile);
   bodyAt(X,Z,4.27,1.354,y,H,'table');
   for(let k of [-1,1]){
    const v=Z+1.349*k;
    round(q,X,y+.101,v,4.552,.929,.366,.271,walnutShade,walnut);
    round(q,X,y+.389,v,4.518,.933,.154,.238,0xdac19c,linen);
    round(q,X,y+.394,v+k*.376,4.566,.216,.902,.107,lagoon,linen);
    for(let j=-3;j<=3;j++){
     q.panel(X+.632*j,y+.904,v+.22*k,.611,.761,.222,j%2?0x69827b:0x617f77,linen,.103,[-.108*k,0,0]);
     q.panel(X+.632*j,y+.904,v+.497*k,.037,.77,.054,hazelnut,walnut)
    }
    q.pole([X-2.219,y+1.289,v+.405*k],[X+2.219,y+1.289,v+.405*k],.032,brass,bronze,8);
    bodyAt(X,v,4.564,1.028,y,y+.55,'seat');bodyAt(X,v+k*.311,4.553,.389,y+.55,y+1.32,'backrest')
   }
   m.panel(X,H+.006,Z,4.149,.012,.419,lagoon,linen);
   for(let k of [-1,1])m.panel(X,H+.013,Z+k*.176,3.913,.004,.014,0xe1b87a,linen);
   for(let k of [-1,0,1])for(let s of [-1,1]){
     const u=X+k*1.287,v=Z+s*.409;
     m.panel(u,H+.005,v,.781,.008,.407,0xc39975,linen);
     spin(m,u,H+.011,v,[[.088,0],[.168,.021],[.183,.044],[.174,.048],[.139,.032],[.111,.017],[0,.017]],flax,glaze,18);
     m.panel(u,H+.053,v,.124,.033,.252,0xc7d2bd,linen);
     m.pole([u-.089,H+.076,v],[u+.089,H+.076,v],.014,brass,bronze,7);
     for(let j=0;j<2;j++)m.pole([u-.267+j*.037,H+.022,v-.131],[u-.267+j*.037,H+.022,v+.13],.0073,walnutShade,walnut,6);
     const c=u+.256;
     m.disc(c,H+.022,v-.097*s,.057,.013,alloy,bronze,12);
     m.disc(c,H+.092,v-.097*s,.008,.137,alloy,bronze,6);
     spin(m,c,H+.143,v-.097*s,[[.006,0],[.056,.049],[.062,.122],[.054,.119],[.043,.061]],0xb4c8c4,glazing,14)
   }
   for(let k of [-1,1]){
    const u=X+.703*k;
    pot(q,u,H+.011,Z,1,.272,0x3b655a);spray(m,u,H+.241,Z,.342,6,142+k,olive,true)
   }
   // Pleated blades follow a shallow bow, separating the lunch room from
   // the lift without closing the path to the buffet.
   for(let j=0;j<17;j++){
    const t=j/16-.5,u=X+2.863+.297*cos(t*PI),v=Z+t*3.947,H=2.356+.497*cos(t*PI);
    q.panel(u,y+.5*H,v,.116,H,.093,teak,walnut,0,[0,t*.366,0]);
    if(j<16){
     const w=t+.0625,U=X+2.863+.297*cos(w*PI),V=Z+w*3.947;
     q.face([u,y+.361,v],[U,y+.361,V],[U,y+1.893,V],[u,y+1.893,v],j%3?0xd4bd94:0xe4ceac,glazing);
     for(let a of [.31,1.953])q.pole([u,y+a,v],[U,y+a,V],.019,brass,bronze,6);
     if(j%4===0){
      const end=t+.25;railBody([u,v],[X+2.863+.297*cos(end*PI),Z+end*3.947],.173,y,y+H,'screen')
     }
    }
   }
   for(let j=-1;j<=1;j++){
    const U=X+1.249*j;
    q.disc(U,y+h-.412,Z,.073,.143,brass,bronze,11);
    q.pole([U,y+2.416,Z],[U,y+h-.337,Z],.011,brass,bronze,6);
    spin(q,U,y+2.202,Z,[[.337,0],[.355,.094],[.34,.277],[.219,.366],[.041,.453]],0xffdbad,lamp,23);
    for(let i=0;i<18;i++){
      const a=i*TAU/18;
      m.pole([U+.366*cos(a),y+2.226,Z+.366*sin(a)],[U+.203*cos(a),y+2.588,Z+.203*sin(a)],.007,hazelnut,walnut,4)
    }
   }
   const cx=x+2.586,cz=z-4.851;
   round(q,cx,y+.087,cz,4.943,.986,.811,.119,0x69827b,walnut);
   round(q,cx,y+.872,cz,5.049,1.076,.095,.147,pearl,tile);
   for(let i=-3;i<=3;i++){
    q.panel(cx+i*.673,y+.461,cz+.49,.645,.639,.049,0x7a8575,walnut);
    q.panel(cx+i*.673,y+.663,cz+.534,.177,.024,.046,brass,bronze)
   }
   bodyAt(cx,cz,5.04,1.068,y,y+.971,'sideboard');
   for(let j=-3;j<=3;j++){
    let u=cx+j*.667;
    if(j===0){
     pot(q,u,y+.972,cz,1,.544,pearl);spray(q,u,y+1.494,cz,.737,14,167,olive,true)
    }else if(j%2)for(let i=0;i<6;i++)m.disc(u,y+.992+.037*i,cz,.214,.031,i%2?flax:pearl,glaze,17);
    else spin(m,u,y+.967,cz,[[.126,0],[.148,.247],[.076,.322],[.049,.497],[.064,.539],[.041,.539],[.039,.416]],j<0?olive:teal,glaze,18)
   }
   m.end();
   // Keep the original ocean-table action, reachable from the west end.
   spot(x+.494,y,z+2.657,1.866,'临海餐桌 · 入座',()=>takeSeat(X,y,Z+1.253,.042,'山风 · 临海餐桌'));
   spot(X-2.84,y,Z,1.267,'长桌区 · 落座',()=>takeSeat(X-.927,y,Z+1.253,.327,'山风 · 山海餐桌'),.425)
 }
 const walnutShade=0x80553b;
 function skyHerbs1042(q,b,y){
   const {x,z}=b,m=tag('山风 · 香草茶园',x,y+1.31,z,54,root,false);
   // Leave the lift path and full sea edge open. A low herb bed, with a
   // shaded strip of timber and a tray of cups, backs the tea counter.
   for(let s of [-1,1]){
    const U=x-3.392+s*2.254,V=z-5.298;
    round(q,U,y,V,4.189,1.048,.554,.246,0x688884,stone);
    round(q,U,y+.535,V,4.216,1.073,.049,.264,brass,bronze);
    round(q,U,y+.58,V,4.023,.923,.013,.203,0x4c4233,plain);
    for(let i=-3;i<=3;i++){
     const u=U+i*.55;
     spray(m,u,y+.587,V,.472+.267*hash(i,s),8,i+129*s,olive,i===1)
    }
    bodyAt(U,V,4.232,1.104,y,y+.951,'planter')
   }
   for(let j=-1;j<=1;j++){
    const X=x-2.783+j*2.146,V=z-3.718;
    const p=t=>[X+.56*cos(t),y+2.678+.176*sin(t*2),V+.236*sin(t)];
    for(let i=0;i<26;i++)m.pole(p(i*TAU/26),p((i+1)*TAU/26),.019,brass,bronze,6);
    for(let k of [0,PI])q.pole(p(k),[X+.56*cos(k),y+3.218,V-.196],.011,iron,bronze,6);
    q.disc(X,y+2.643,V,.093,.262,0xffdfa3,lamp,12)
   }
   m.end()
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
            curvedScreen(m,q,U,V,y,W,D,h-.326,3.332,0x594233,f);
            const cols=[[-.44,2.3,.42],[.33,.338,.394],[-.22,1.829,.403]];
            for(let side of [-1,1]){
               const Z1=V+side*(D/2+.177);
               // A strip of folded sunbreaks below each deep terrace.
               for(let k=-9;k<=9;k++){
                  const u=U+k*.866;
                  const a=(k+2*f)*.315;
                  const L=(f===1?1.101:1.68)+.621*cos(a);
                  q.panel(u,y+h-L/2-.329,Z1,.096,L,.437,lightAsh,walnut,0,[0,.657*sin(a),0]);
                  if(k%4===0)q.disc(u,y+h-.676,Z1+side*.225,.107,.359,pearl,lamp,12)
               }
            }
         }else{
            const pts=shape(U,V,bandW-.984,bandD-.669,4.487,6);
            for(let i=0;i<pts.length;i++)boundary(q,pts[i],pts[(i+1)%pts.length],y)
         }
       }
       const H=f===3?3.196:h-.32;
       round(m,X,y,Z,3.317,2.318,H,.463,0x97795c,walnut,4);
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
       if(f===1){kitchen1042(m,q,b,y,h);island1042(q,b,y);kitchenFinish1042(q,b,y,h)}
       if(f===2){banquet1042(q,b,y,h);railDining1042(q,b,y)}
       if(f===3)skyHerbs1042(q,b,y);
       if(f===2||f===3){
         for(let side of [-1,1]){
            if(f===2&&side>0)continue;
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
            const center=z-.137,halfWidth=6.253,halfDepth=3.829;
            const h0=y+3.571;
            for(let side of [-1,1]){
               const Z0=center+side*halfDepth;
               m.panel(x-2.79,h0-.355,Z0,14.953,.419,.246,teak,walnut);
               q.panel(x-2.79,h0-.368,Z0-side*.138,14.654,.056,.067,creme,lamp);
               for(let k of [-1,1]){
                 const X0=x-2.79+halfWidth*k;
                 jointedPost(m,q,X0,Z0,y,h0-.542,.34);
                 chord(q,[X0,h0-1.175,Z0],[X0-k*.819,h0-.56,Z0],.148,.151,teak,walnut,true)
               }
            }
            const sheet=Skins10.create(0,0,0,.191);
            for(let j=0;j<=23;j++){
               const X=x-2.79+(j-11.5)*.644;
               const point=(t,side)=>[t,h0+.207+.249*cos(.343*(t-x+2.79)),center+4.644*side];
               const A=point(X,-1),B=point(X,1);
               chord(m,down(A,.156),down(B,.156),.104,A[1]-h0+.008,lightAsh,walnut,true);
               if(j){
                 const C=point(X-.644,-1),D=point(X-.644,1);
                 soffit(m,A,B,D,C,sheet,.155,0xe1ded1,stone,0xb69d81);
                 lip(m,C,A,.256);lip(m,D,B,.256)
               }
               if(j===0||j===23)lip(m,A,B,.251);
               if(j%4===0){stampRoof(A);stampRoof(B)}
            }
            bodyAt(x-2.79,center,14.94,7.969,h0-.548,h0-.106,'pergola');

            Trips.point('windDeck10','山风 · 露天餐桌',x+5.24,y,z+3.329,-1.169,-.198,
               '西边是陶舍和咖啡，海风从玻璃栏板上拂过。电梯在东面。')
         }
       }
    }
 }
 // Existing glass barrel above the shop. The floor aligns with the original
 // substrate, and long beds exclude the low springings of the curved shell.
 const winterGarden={id:'bloomGlass1042',name:'潮生花室 · 玻璃花房'};
 function plantingStudio(m,q,b,top){
   const {x,z}=b,y=top+.538,X=x+6.512,pad=X-2.23;
   const fine=tag('潮生 · 剪枝台和花器',x,y+1.16,z,38,root,false);
   Object.assign(winterGarden,{x,y,z,pad,levels:[level,y]});
   floor(x,z,16.49,11.14,y,.197);
   for(let j=-18;j<=18;j++){
    const u=x+.438*j;
    q.panel(u,y+.003,z,.429,.012,9.914,j%4===0?0xc7b9a1:0xdcd4c7,tile)
   }
   for(const dir of [-1,1]){
    const v=z+4.432*dir;
    round(m,x,y,v,16.282,1.922,.643,.338,0xd6c7ad,stone);
    round(q,x,y+.624,v,16.316,1.935,.056,.305,brass,bronze);
    round(q,x,y+.669,v,16.12,1.854,.031,.273,0x483e32,plain);
    bodyAt(x,v,16.327,1.946,y,y+.831,'planter');
    for(let i=0;i<17;i++){
      const u=x+(i-8)*.902,h=.875+.289*cos(i*2.93+dir);
      spray(q,u,y+.69,v-.276*dir,h,10,527+i*3+dir,dir>0?0x588a67:0x709a4a,i%2===0);
      if(i%4===1){
       const a=v-.852*dir;
       fine.panel(u,y+.781,a,.34,.147,.036,ink,bronze);
       for(let k of [-1,1])fine.pole([u+k*.106,y+.69,a],[u+k*.106,y+.82,a],.008,brass,bronze,6);
       fine.panel(u,y+.81,a-.024*dir,.207,.012,.006,brass,bronze)
      }
    }
    q.panel(x,y+.454,v-dir*.972,15.812,.019,.031,creme,lamp);
    for(let j=-6;j<=6;j++)q.panel(x+j*1.2,y+.311,v-dir*.967,.027,.57,.017,brass,bronze);
    // Slender irrigation header, attached below the timber stringers.
    q.pole([x-7.74,y+2.669,v-dir*.751],[x+7.74,y+2.669,v-dir*.751],.026,brass,bronze,8);
    for(let j=-5;j<=5;j++){
     const u=x+j*1.33;
     fine.disc(u,y+2.626,v-dir*.751,.034,.078,iron,bronze,9);
     fine.disc(u,y+2.573,v-dir*.751,.049,.027,brass,bronze,9)
    }
    for(let k of [-1,1])q.pole([x+k*7.731,y+.651,v-dir*.751],[x+k*7.731,y+2.669,v-dir*.751],.03,brass,bronze,7);
   }
   // Stacked west-facing doors, with the same Lift10 transfer as the bakery.
   for(let k=0;k<2;k++){
    const h=k?y:level,H=k?3.28:5.171;
    round(m,X,h,z,1.768,2.491,H,.323,0x5b7063,stone,6);
    bodyAt(X,z,1.769,2.492,h,h+H,'lift');
    for(let d of [-1,1]){
     q.panel(X-.895,h+1.252,z+d*.455,.054,2.51,.888,0x987451,walnut);
     q.panel(X-.931,h+1.24,z+d*.039,.022,2.431,.021,brass,bronze);
     q.panel(X-.931,h+1.27,z+d*.942,.074,2.546,.038,chalk,lamp);
     for(let j=0;j<4;j++)q.panel(X-.779,h+1.245,z+d*(.986+j*.054),.061,2.47,.022,brass,bronze)
    }
    q.panel(X-.934,h+2.802,z,.046,.451,2.107,ink,bronze);
    letters(q.parent,X-.964,h+2.8,z,k?'一层 · 花室':'二层 · 玻璃花房',k?'FLORIST   /   01':'GLASSHOUSE   /   02',1.951,-PI/2);
    q.panel(X-.949,h+1.16,z+.995,.042,.238,.121,iron,bronze);
    q.panel(X-.982,h+1.157,z+.993,.029,.071,.072,0xd3bb80,bronze);
    spot(pad,h,z,1.684,k?'花房电梯 · 返回花店':'花室电梯 · 参观温室',()=>{
      Lift10.ride({id:winterGarden.id,title:winterGarden.name,levels:winterGarden.levels,
       x:pad,z,yaw:-PI/2,pitch:-.091,depth:1.251,half:1.03,clearance:6.8,to:k?1:2})
    },.881)
   }
   for(const d of [-1,1]){
    const v=z+d*2.192;
    urn(q,X,y,v,1.061,d===1?olive:creme,true);
    bodyAt(X,v,.911,.926,y,y+1.736,'vase')
   }
   // Work island, folded brass rails and fitted tool drawers. Long aisles
   // run unbroken past both faces of the bench.
   const u=x-.569,H=y+.922;
   bodyAt(u,z,4.474,1.357,y,H,'counter');
   round(q,u,y+.084,z,4.13,1.186,.719,.161,0xb48e6c,walnut,7);
   round(q,u,y+.788,z,4.463,1.348,.134,.182,pearl,stone,7);
   round(q,u,y,z,3.922,1.043,.117,.122,obsidian,bronze);
   for(let s of [-1,1])for(let j=-2;j<=2;j++){
    const U=u+j*.778;
    for(let n=0;n<3;n++){
     q.panel(U,y+.246+.209*n,z+s*.601,.753,.187,.042,lightAsh,walnut);
     fine.panel(U,y+.275+.209*n,z+s*.634,.218,.019,.043,brass,bronze)
    }
   }
   const potX=u+1.365;
   spin(q,potX,H,z,[[.136,0],[.218,.047],[.246,.219],[.193,.36],[.124,.468],[.125,.53],[.091,.53],[.083,.298]],0x7a9586,glaze,23);
   q.disc(potX,H+.423,z,.095,.014,0x3c4231,plain,19);
   const stems=[];
   for(let j=0;j<3;j++){
    const entry=group('花材 · '+['兰叶','月白花','蜜色花'][j],q.parent,potX,H+.452,z);
    const v=model(entry,false);
    if(!j)spray(v,0,0,0,.728,11,781,0x39725a,false);
    else for(let n=0;n<5;n++){
     const a=TAU*n/5+j*.791,X=cos(a)*(.116+.117*j),Z=sin(a)*(.126+.08*j),h=.88-.137*j+.109*cos(3*a);
     v.pipe([[0,-.049,0],[X*.3,h*.56,Z*.3],[X,h,Z]],.0052,olive,plain,5,7);
     for(let k=0;k<7;k++){
      const b=k*TAU/7;
      const petal=(t,f)=>{
       let r=.093*t,w=f*.036*sin(t*PI);
       return [X+cos(b)*r+sin(b)*w,h+t*.023+.022*sin(PI*t)-abs(w)*.363,Z+sin(b)*r-cos(b)*w]
      };
      for(let f of [-1,1])for(let i=0;i<4;i++)v.face(petal(i/4,0),petal(i/4,f),petal((i+1)/4,f),petal((i+1)/4,0),j===1?0xfff6de:0xeea06b,linen)
     }
     v.disc(X,h+.021,Z,.018,.027,brass,bronze,8)
    }
    v.end();stems.push(entry)
   }
   // Twine, linen ribbons, shears, pin frog and ceramic propagating pots.
   for(let j=0;j<4;j++){
    const X=u-1.721+.283*j;
    spin(fine,X,H,z-.238,[[.062,0],[.071,.032],[.092,.133],[.103,.161],[.108,.19],[.084,.19],[.069,.109]],0xbf7d5a,glaze,15);
    spray(fine,X,H+.137,z-.238,.366,7,73+j,olive,false);
    fine.disc(X,H+.109,z+.27,.101,.193,[teal,apricot,creme,claret][j],linen,18);
    for(let k of [-1,1])fine.disc(X,H+.112+k*.102,z+.27,.113,.016,brass,bronze,18);
    fine.disc(X,H+.222,z+.27,.033,.009,ink,bronze,14)
   }
   round(fine,u,H,z,1.319,.714,.026,.117,0x37564b,linen);
   for(let j=-5;j<=5;j++)fine.panel(u+j*.104,H+.028,z,.003,.003,.542,0x89a18c,linen);
   for(let d of [-1,1]){
    fine.hoop(u+d*.046,H+.044,z+.106,.041,.009,brass,bronze,'y',15);
    fine.pole([u+d*.046,H+.044,z+.079],[u-d*.026,H+.048,z-.133],.009,iron,bronze,6)
   }
   fine.disc(u,H+.062,z-.009,.016,.019,brass,bronze,9);
   for(let j=0;j<3;j++){
    const U=u+.316+j*.095;
    fine.pipe([[U,H+.041,z+.275],[U+.038,H+.059,z+.097],[U,H+.038,z-.258]],.014,[creme,olive,apricot][j],linen,6,8)
   }
   for(let j of [-1,1]){
    const U=u+1.18*j;
    q.pole([U,y+3.046,z],[U,y+4.66+.816*cos(TAU*(U-x)/16.5),z],.012,brass,bronze,6);
    q.disc(U,y+3.041,z,.123,.137,0xa98561,bronze,13)
   }
   round(q,u,y+2.937,z,3.875,.206,.127,.092,0x38594c,bronze);
   round(q,u,y+2.924,z,3.714,.137,.021,.061,chalk,lamp);
   // Window niche faces the seed beds. The low rim is not a second counter.
   for(let d of [-1,1]){
    const X=x-5.382,V=z+1.692*d;
    upholstery(q,X,y,V,d>0?PI:0,0xb9b399,2.445);
    bodyAt(X,V,2.49,1.014,y,y+1.049,'seat')
   }
   table(q,x-5.382,y,z,.69,.542);
   bodyAt(x-5.382,z,1.237,1.292,y,y+.582,'table');
   pot(q,x-5.382,y+.542,z,1,.236,0x6c7961);
   spray(q,x-5.382,y+.74,z,.417,9,705,olive,true);
   spot(x-3.691,y,z+.978,1.17,'玻璃花房 · 入座',()=>takeSeat(x-5.382,y,z+1.7,0,'玻璃花房 · 花床旁'),.61);
   spot(potX,y,z+1.249,1.168,'花房 · 搭配一束鲜花',()=>{
    let phase=0;
    const apply=()=>{stems.forEach((o,i)=>o.visible=i<=phase);Trips.status(['先理好兰叶','加入月白花','用蜜色花收尾'][phase],'按 Q 选花材，拖动环顾。')};
    Trips.begin({kind:'salon10',title:'潮生 · 花材练习',buttons:[['KeyQ','换花材',()=>{phase=(phase+1)%3;apply()}],['KeyF','留影',()=>Trips.snapshot('潮生花室 · 花束')],['KeyE','起身',()=>Trips.leave()]],enter:apply,
     lens(){Trips.camera(potX-.491,H+1.144,z+1.051,Math.atan2(.491,1.051)+this.pan,-.271+this.tilt,54)},
     free(){stems.forEach(o=>o.visible=true)}})
   },.78);
   fine.end()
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
    const sheet=Skins10.create(0,0,0,.095);
    for(let s of [-1,1]){
       const Z=z+s*(d/2-.546);
       m.panel(x,top+.541,Z,16.998,.351,.383,teak,walnut);
       bodyAt(x,Z,16.998,.381,top+.363,top+.728,'curb');
       q.panel(x,top+.626,Z+s*.196,16.912,.047,.022,alloy,bronze)
    }
    for(let i=0;i<=26;i++){
       const u=i/26;
       for(let j=1;j<=20;j++){
          const v=j/20,k=(j-1)/20;
          const p=pt(u,v),b=pt(u,k);
          if(i){
             const a=pt((i-1)/26,k),dd=pt((i-1)/26,v);
             m.face(a,b,p,dd,0x9dc5ce,glazing);sheet(a,b,p,dd);
             if(j===10)chord(m,dd,p,.312,.261,alloy,bronze);
             if(j%5===0)chord(q,down(dd,.102),down(p,.102),.086,.113,teak,walnut)
          }
          if(i===0||i===26){
             const base=top+.567;
             const A=[b[0],base,b[2]],B=[p[0],base,p[2]];
             if(i)m.face(b,p,B,A,0xbed0d4,glazing);else m.face(p,b,A,B,0xbed0d4,glazing);
             bodyAt(p[0],(b[2]+p[2])*.5,.161,abs(p[2]-b[2])+.015,base,max(p[1],b[1]),'glazing')
          }
          if(!i||i===26||i%4===0)chord(m,b,p,.163,.259,teak,walnut);
          else chord(q,b,p,.078,.143,lightAsh,walnut);
          if(i%3===0&&j%4===2)stampRoof(p)
       }
    }
    round(m,x,top+.354,z,w-1.218,d-1.124,.368,3.11,0xbab196,tile);
    plantingStudio(m,q,b,top);
    // Alternate plinths and set-back flower buckets, also visible through
    // the curved storefront. The florist's inventory is sold at the till.
    for(let j=-2;j<=2;j++){
       const X=x+j*1.262-4.948,Z=z-2.898,H=.37+.376*(j%2===0);
       q.disc(X,level+H*.5,Z,.456,H,0x755738,walnut,16);
       for(let k=-1;k<=1;k++){
          let u=X+.269*k,w=Z+(k===0?.27:-.29);
          spin(q,u,level+H,w,[[.136,0],[.151,.163],[.184,.366],[.147,.366],[.153,.329]],pearl,glaze,13);
          spray(q,u,level+H+.285,w,.657+.208*hash(j+4,k+3),9,k*57+j+3,olive,true)
       }
       bodyAt(X,Z,1.108,.916,level,level+H+1.223,'vase')
    }
    for(let k=0;k<12;k++){
       let X=x+w/2-1.936-(k%4)*.981,Z=z-4.116+Math.floor(k/4)*.781;
       q.disc(X,level+.221,Z,.272,.442,0x876854,walnut,16);
       spray(q,X,level+.412,Z,.794,7,k,olive,true)
    }
    bodyAt(x+w*.5-3.464,z-3.364,3.762,2.256,level,level+1.2,'flower')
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
    // Both street and quay entrances remain open. The short curved panels
    // return into solid end walls; the head, jamb and sill overlap the glass.
    for(let j=0;j<points.length;j++){
       const a=points[j],f=points[(j+1)%points.length];
       const build=(u,v)=>{
         const D=hypot(v[0]-u[0],v[1]-u[1]);if(D<.03)return;
         const X=(u[0]+v[0])*.5-x,Z=(u[1]+v[1])*.5-z;
         const side=abs(X)>w*.399;
         const closed=side&&(i===0?X<0||Z<-.013:i===1?X>0||Z<1.232:abs(Z)<3.036);
         const backing=Z<-.426*d&&X<0&&i!==2;
         const finish=i===0?0xdad2c4:i===1?0xdecfbd:0xcfd6cf;
         const solid=closed||backing;
         const sill=side?.873:i===2?.368:.537;
         aperture(b,s,u,v,y,h-.193,sill,i===2?.683:1.052,finish,solid);
         if(D>2.376&&!solid&&abs(Z)>d*.424){
           const side=Math.sign(Z),X0=x+X+Math.sign(X)*D*.353;
           // A short timber screen faces the afternoon sun at the return.
           for(let l=-2;l<=2;l++)s.panel(X0+l*.126,y+2.204,z+Z+.239*side,.073,3.226,.19,
             l%2?teak:lightAsh,walnut,0,[0,.417*side,0]);
           bodyAt(X0,z+Z+.249*side,.636,.266,y+sill,y+3.898,'screen')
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
    shopRoof(b,s,stores[i],i,r,top);
    if(i===0){roofStair=coffeeHouse(b,s,stores[i],top);sampling1042(s,stores[i],y)}
    else if(i===1)bakery(b,s,stores[i],top);
    else flowerHall(b,s,stores[i],top);
    for(let side of [-1,1]){
       if(typeof Arch36!=='undefined')Arch36.install(root,stores[i],i,side,y,retail,spot);
       else canopy(b,x,y+3.836,z+d/2*side,5.949,2.232,theme,side);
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
    shopFinish(s,stores[i],i);
    s.end();b.end();
    Trips.point(id,name,x,y,z-d/2-2.731,PI,.055,'店内可购买'+products+'，向海的一侧也有门。'+(i===2?'店内东侧的电梯通往二楼玻璃花房。':''),3.27)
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
 // Bias-cut cloth over eight battens. Both the 40-section silhouette
 // and the shadow follow the tension between the seams.
 // Flush joints belong to the wearing surface. The continuous collision
 // slab below remains clear across every level change and pair of doorways.
 function decking(q,x0,x1,z,h,w){
    function joint(a,b,c,d,width,tone){
       const X=d-b,Z=a-c,l=hypot(X,Z),dx=.5*width*X/l,dz=.5*width*Z/l;
       q.face([a-dx,h+.007,b-dz],[a+dx,h+.007,b+dz],[c+dx,h+.007,d+dz],[c-dx,h+.007,d-dz],tone,walnut)
    }
    const half=w*.5-.249,rows=18,step=2*half/rows;
    for(let i=0;i<=rows;i++){
       let Z=z-half+step*i;
       // Warm ash boards laid in 3.4 m lengths with staggered butt joints.
       joint(x0+.134,Z,x1-.134,Z,.011,0x68523f);
       if(i===rows)continue;
       for(let j=0;j<43;j++){
         const X=x0+.351+j*3.414+(i%4)*.819;
         if(X<x1-.196)joint(X,Z,X,Z+step,.009,0x725841)
       }
    }
    for(let s of [-1,1]){
      const Z=z+s*half;
      for(let r=0;r<2;r++)joint(x0+.14,Z+s*(.074+r*.101),x1-.14,Z+s*(.074+r*.101),.051,r?alloy:graphite)
    }
 }
 function seatPad(m,q,x,y,z,accent){
   const edge=shape(x,z,5.206,3.93,1.435,6),inner=shape(x,z,5.041,3.765,1.354,6);
   for(let i=0;i<edge.length;i++){
     const k=(i+1)%edge.length;
     const p=(v,d)=>[v[0],y+d,v[1]];
     m.face(p(edge[i],.004),p(edge[k],.004),p(inner[k],.004),p(inner[i],.004),0x897863,stone);
     if(i>=edge.length/2-1)continue;
     m.face(p(inner[i],.004),p(inner[i+1],.004),p(inner[inner.length-2-i],.004),p(inner[inner.length-1-i],.004),
       accent===0xeee8d9?0xb6afa0:0xaaa99f,tile)
   }
   for(let k=-4;k<=4;k++){
     const l=1.854-.287*(abs(k)/4)**5;
     const X=x+.479*k;
     q.face([X-.006,y+.009,z-l],[X+.006,y+.009,z-l],[X+.006,y+.009,z+l],[X-.006,y+.009,z+l],0x887866,stone)
   }
 }
 // A timber seat is let into the planting's stone lip. One clear sector
 // stays open to the planting, so the seating never reads as a solid ring.
 function verge(m,q,x,z,y,r){
   const b=PI*.88,a=PI*.5-.5*b+.248*cos(x);
   const point=(t,R,H)=>[x+R*cos(t),y+H,z+R*sin(t)];
   for(let j=0;j<22;j++){
     const u=a+j*b/22,v=a+(j+.966)*b/22;
     m.face(point(u,r+.082,.598),point(v,r+.082,.598),point(v,r+.534,.598),point(u,r+.534,.598),j%4?teak:lightAsh,walnut);
     m.face(point(u,r+.534,.598),point(v,r+.534,.598),point(v,r+.534,.528),point(u,r+.534,.528),teak,walnut);
     q.face(point(u,r+.114,.553),point(v,r+.114,.553),point(v,r+.117,.592),point(u,r+.117,.592),shadow,bronze);
     if(j%4===0)chord(q,point(u,r-.041,.527),point(u,r+.473,.527),.075,.116,shadow,bronze,true)
   }
   for(let j=0;j<7;j++){
     const a0=point(a+j*b/7,r+.236,0),a1=point(a+(j+1)*b/7,r+.236,0);
     railBody([a0[0],a0[2]],[a1[0],a1[2]],.584,y,y+.597,'seat')
   }
   const side=point(a+b*.5,r+.307,0),foot=point(a+b*.5,r+1.247,0);
   spot(foot[0],y,foot[2],1.311,'树荫坐沿 · 休息',()=>takeSeat(side[0],y+.099,side[2],a+b*.5+PI*.5,'岚湾里 · 树荫坐沿'))
 }
 function shopFinish(q,b,i){
   const {x,z,d}=b,y=level;
   // Design the back of the counter as carefully as its selling side.
   // Closed storage, horizontal reveals and recessed lighting under the shelf.
   if(i===0){
      const X=x-4.867,B=z-2.718;
      q.panel(X,y+.479,B,5.524,.866,.122,0x947455,walnut);
      q.panel(X,y+.091,B-.072,5.613,.15,.062,shadow,bronze);
      for(let k=-2;k<=2;k++){
         const u=X+k*1.098;
         q.panel(u,y+.541,B-.074,1.071,.764,.04,0xc2b398,stone);
         q.panel(u,y+.839,B-.109,.398,.031,.036,alloy,bronze)
      }
      q.panel(X,y+.988,B-.066,5.581,.034,.049,pearl,lamp);
      q.panel(X,y+.962,B-.113,5.594,.071,.038,teak,walnut);
      for(let k of [-1,1])for(let n=0;n<3;n++){
         let u=X+k*(1.438+n*.491);
         q.disc(u,y+1.194,B+.291,.15,.132,teak,walnut,12);
         q.disc(u,y+1.329,B+.291,.132,.15,0xe0d5bb,stone,12);
         q.disc(u,y+1.419,B+.291,.134,.032,alloy,bronze,12)
      }
   }
   for(let s of [-1,1]){
      const wall=z+s*d/2,shelf=wall-s*.181;
      const theta=s===1?PI:0;
      const names=[['岸屿咖啡','C O V E   /   R O A S T'],['山风烘焙','C O V E   /   B A K E'],['潮生花室','C O V E   /   F L O R A']];
      letters(q.parent,x,y+4.559,shelf,names[i][0],names[i][1],3.457,theta);
      const dir=t=>t===1?'海边':'长街';
      letters(q.parent,x,y+4.097,shelf,dir(s),'',1.103,theta);
      // The fitted thresholds contain both channels and the jamb stops.
      if(typeof Arch36!=='undefined')continue;
      // Jamb stop and a flush double channel in the terrazzo threshold.
      for(let k of [-1,1]){
         const X=x+1.852*k;
         q.panel(X,y+1.896,wall+.143*s,.052,3.751,.068,graphite,bronze);
         q.panel(X,y+1.263,wall-.166*s,.041,.491,.056,alloy,bronze);
         q.panel(x,y+.021,wall+.071*k,3.642,.012,.045,alloy,bronze)
      }
   }
 }

 function parasol(m,q,x,y,z,c){
    const phase=hash(x,z)*.752,n=40,R=1.913;
    const canopy=Skins10.create(0,0,0,.023);
    const P=(j,t,dy=0)=>{
      const a=j*TAU/n+phase,f=(j%5)/5,g=sin(f*PI);
      const r=.069+(R-.069)*t-.103*g*t*t;
      const H=3.215-.497*t-.14*t*t-.129*g*t*(1.37-.423*t);
      return [x+cos(a)*r,y+H+dy,z+sin(a)*r]
    };
    m.disc(x,y+1.583,z,.048,3.166,0x957151,walnut,12);
    m.disc(x,y+.083,z,.489,.149,shadow,bronze,24);
    q.disc(x,y+.16,z,.211,.037,alloy,bronze,18);
    m.disc(x,y+3.20,z,.119,.128,alloy,bronze,16);
    q.disc(x,y+3.282,z,.074,.058,teak,walnut,16);
    q.disc(x,y+2.453,z,.094,.149,shadow,bronze,16);
    q.disc(x,y+2.469,z,.103,.042,brass,bronze,16);
    bodyAt(x,z,1.339,1.339,y,y+.766,'table');
    bodyAt(x,z,.104,.104,y,y+3.309,'shade');
    for(let j=0;j<n;j++){
       for(let k=0;k<4;k++){
          const a=k/4,b=(k+1)/4;
          const p=P(j,a),r=P(j,b),s=P(j+1,b),u=P(j+1,a);
          m.face(p,r,s,u,c,awning);canopy(p,r,s,u)
       }
       const hem=i=>P(i,1,-.093-.026*sin(i%5*PI/5));
       const A=hem(j),B=hem(j+1);
       m.face(P(j,1),A,B,P(j+1,1),c,awning);
       q.face(A,down(A,.014),down(B,.014),B,0x89745a,linen);
       if(j%5===0){
          for(let k=0;k<4;k++){
             const a=k/4,b=(k+1)/4;
             chord(q,P(j,a,-.008),P(j,b,-.008),.037,.038,teak,walnut,k===3);
             chord(q,P(j,a,.012),P(j,b,.012),.028,.013,0xe7e1d1,linen)
          }
          const tip=P(j,.48,-.052),pivot=[x,y+2.431,z];
          q.pole(pivot,tip,.0159,alloy,bronze,6);
          q.disc(tip[0],tip[1],tip[2],.042,.069,shadow,bronze,8)
       }
    }
    Finish10.light(x,z,1.29,.85,1,1.21)
 }
 function curvedSeat(m,x,y,z,s,c){
    const P=(k,r,h)=>[x+s*(1.176+r*cos(k)),y+h,z+r*sin(k)];
    for(let j=-6;j<6;j++){
       const a=j*.211,b=(j+1)*.211;
       m.face(P(a,.346,.499),P(b,.346,.499),P(b,.424,.983),P(a,.424,.983),c,linen);
       m.face(P(a,.385,.469),P(b,.385,.469),P(b,.469,1.022),P(a,.469,1.022),teak,walnut);
       m.face(P(a,.424,.983),P(b,.424,.983),P(b,.469,1.022),P(a,.469,1.022),lightAsh,walnut)
    }
    for(let k of [-1.266,1.266])m.face(P(k,.346,.499),P(k,.385,.469),P(k,.469,1.022),P(k,.424,.983),lightAsh,walnut)
 }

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
      if([-337.689,-298.139,-264.336,-238.981].includes(x))verge(m,q,x,z,y,n);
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
      const c=(x|0)%3?0xeee8d9:0xa4bdc2;
      table(q,x,y,z,.787,.746);
      seatPad(m,q,x,y,z,c);
      parasol(m,q,x,y,z,c);
      for(let s of [-1,1]){
        q.disc(x+s*1.188,y+.22,z,.081,.433,brass,bronze,8);
        q.disc(x+s*1.188,y+.053,z,.269,.072,wood,walnut,14);
        q.disc(x+s*1.188,y+.433,z,.402,.107,wood,walnut,20);
        q.disc(x+s*1.188,y+.532,z,.386,.149,0x96a79a,linen,24);
        curvedSeat(q,x,y,z,s,0x9ba99d);
        coffee(q,x+.357*s,y+.748,z-.211*s,.345*s);
        bodyAt(x+s*1.2,z,.847,.784,y,y+1.022,'seat')
      }
      spot(x,y,z+1.08,1.832,'海岸露台 · 坐下',()=>takeSeat(x-1.19,y,z,PI*.674,'岚湾露台'))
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
 return {lots,note,go,elevator,clay,panorama,stands103,bookpieces103,galleries103,view103,highlights,level,bridgeY,illuminate,root,saplings,axis,canal,shore,stores,roofStair,brew,pastryFloors,winterGarden}
})();
