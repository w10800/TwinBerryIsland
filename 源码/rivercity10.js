// 晴川河 · 玻璃湾。Buildings and street edges use the survey of Canal10.
// Coordinates are absolute metres. Register every floor, fixture and entrance
// before physics. Room decoration is local to the observer and kept in an LRU.
const RiverCity10=(()=>{
 'use strict';
 const saved=frame.clone();setFrame();
 const {model,group,phong,hash,smooth:S,lerp:L,visibility,action,plaque}=R8;
 const {stone,tile,linen,walnut,bronze,lowE,spin,shape,rim,round}=Finish10;
 const root=group('晴川河 · 玻璃湾'),green=landscapeGroup('晴川 · 林荫骑楼');
 const sites=[],walks=[],activities=[],squares=[],pictures=[],waiting=new Map();
 const porcelain=0xf2f3ec,shell=0xdee7e7,pearl=0xcadbdc,mint=0x78bbbd,
      lagoon=0x458aa1,navy=0x154261,sea=0x2c6487,marine=0x126380,
      shade=0x284953,bronzeTint=0xbe9865,metal=0xa2b2b5,timber=0x956c51,
      sand=0xd8ccbc,night=0x132f44,coral=0xd27355,leaf=0x598562;
 const A=1.712,B=1.812,H=5.326,both=[-1,1],base=1.622;
 const polished=phong('河港 · 氧化铝',0xffffff,93,0x898f91,{vertexColors:true});
 const glass=phong('晴川 · 钴蓝玻璃',0xffffff,107,0x94b3c1,{vertexColors:true,transparent:true,opacity:.314,depthWrite:false});
 glass.userData.islandLight=true;glass.forceSinglePass=true;
 glass.customProgramCacheKey=()=>'rivercity-blue10';
 glass.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{duskRiver:nightMix,midRiver:midnight9});
   shader.fragmentShader='uniform float duskRiver,midRiver;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 sightRC=normalize(vViewPosition);
    vec3 rRC=inverseTransformDirection(reflect(-sightRC,normal),viewMatrix);
    float edgeRC=pow(clamp(1.-abs(dot(normal,sightRC)),.001,1.),2.7);
    vec3 reflectedRC=mix(vec3(.051,.124,.187),vec3(.546,.778,.83),smoothstep(-.103,.57,rRC.y));
    reflectedRC=mix(reflectedRC,vec3(.538,.291,.343)*(.7+.253*rRC.y),duskRiver);
    reflectedRC=mix(reflectedRC,vec3(.029,.069,.113),midRiver);
    outgoingLight=mix(outgoingLight,reflectedRC,.34+.53*edgeRC);
    diffuseColor.a=.293+.409*edgeRC;
    #include <opaque_fragment>`)
 };
 const lit=phong('晴川 · 暖白灯带',0xffedc9,52,0x79715b,{emissive:0xffce85,emissiveIntensity:.22});
 const farMat=phong('晴川 · 天际线',0xffffff,38,0x536576,{vertexColors:true});
 const beacons=R8.phong('晴川 · 窗灯',0xffffff,35,0x817467,{vertexColors:true,emissive:0xfec382,emissiveIntensity:.06});
 const style={bg:'#12384d',rim:'#d6b888',ink:'#fff1d9'};
 const xyz=(b,u,y,v)=>[b.x+b.s*v,y,b.z-b.s*u];
 const xz=(b,u,v)=>[b.x+b.s*v,b.z-b.s*u];
 function active(x,y,z,d,title,fn,weight=.36){
   const h=action(x,y,z,d,title,fn,()=>abs(P.y-y)<.942,weight);
   activities.push(h);return h
 }
 function light(p,k=.566){Skyline9.lamp(...p,k,.216,1.23)}
 function wall(x,z,w,d,y,h,k='wall',a=0){bodyAt(x,z,w,d,y,y+h,k,a/rad)}
 function walkway(m,x,z,w,d,c=sand,h=A){
    m.panel(x,h-.078,z,w,.156,d,c,tile);
    R8.floor(x,z,w,d,h,.157)
 }
 function posts(m,x,z,y,H=3.48){
    m.disc(x,y+H*.449,z,.071,H*.94,shade,polished,8);
    m.disc(x,y+.174,z,.146,.348,bronzeTint,bronze,11);
    m.disc(x,y+H-.18,z,.136,.301,shell,lit,11);
    m.disc(x,y+H+.041,z,.193,.114,navy,polished,12);
    wall(x,z,.209,.209,y,H+.107,'post');light([x,y+H-.18,z])
 }
 function tree(x,z,h,t=0){
    const r=h*.294;
    Canopy10.plant(green.add,Canopy10.frame,x,base-.127,z,h,r,.92,hash(x*341,z*313)*TAU,
      color(t%2?0xc9e5bc:0xb9d2a2,.875),color('#dfd3bd',.94),t%4,26,97,417);
    wall(x,z,.057*h,.057*h,base-.106,h*.719,'trunk');
    canopyAt(x,z,r*1.117,base+.417*h,base+h*1.164)
 }
 function pots(m,x,y,z,r){
    spin(m,x,y,z,[[0,.01],[r*.692,.01],[r,r*1.28],[r*1.019,r*1.439],[r*.96,r*1.489],[.92*r,r*1.452]],shell,stone,16);
    m.disc(x,y+r*1.37,z,r*.958,.093,shade,walnut,14);
    for(let i=0;i<10;i++){
      const a=i*2.397,u=cos(a),v=sin(a),h=r*(1.296+hash(i,x)*1.747);
      const p=[x,y+r*1.401,z],q=[x+r*u,y+r*1.388+h*.75,z+r*v];
      m.face(p,[x+r*(.497*u+.32*v),q[1]+.063,z+r*(.497*v-.32*u)],q,
        [x+r*(.497*u-.32*v),q[1]-.147,z+r*(.497*v+.32*u)],i%3?leaf:0x72986a)
    }
 }
 function outline(b,f){
   const t=clamp(f/b.floors,0,1),type=b.type;
   let w=b.w,d=b.d,r=.969,x=0;
   if(type===0){w-=Math.floor(f/3)*1.168;d-=floorRise(f,4);r=3.311;x=.698*sin(f*.88)}
   if(type===1){r=4.855;w+=1.083*sin(f*1.168);x=.912*sin(f*.956);d-=t*.937}
   if(type===2){w-=t*2.4;r=.379;d-=t*1.25}
   if(type===3){r=2.131;w-=f*.993}
   if(type===4){r=.871;x=f%2?.958:-.628;w-=f*.341}
   return {w,d,r,x}
 }
 function floorRise(n,k){return Math.floor(n/k)*.738}
 function frontage(b,m,f,y,t){
    const {w,d,r,x}=t,front=d*.5,side=w*.5,gap=2.462;
    const skin=shape(x,0,w,d,r,5);
    for(let i=0;i<skin.length;i++){
      const a=skin[i],c=skin[(i+1)%skin.length];
      const face=(p,q)=>{
        const u=(p[0]+q[0])*.5,v=(p[1]+q[1])*.5;
        const length=hypot(q[0]-p[0],q[1]-p[1]),ang=Math.atan2(p[1]-q[1],q[0]-p[0]);
        wall(u,v,length+.021,.143,y,H,'glazing',ang);
        const span=Math.max(1,Math.ceil(length/2.96));
        for(let j=0;j<span;j++){
           const a=j/span,k=(j+1)/span,P=(n,h)=>[L(p[0],q[0],n),y+h,L(p[1],q[1],n)];
           m.face(P(a,.077),P(k,.077),P(k,H-.356),P(a,H-.356),j%3?b.hue:lagoon,glass);
           m.panel(...P(a,H*.463),.072,H-.363,.109,metal,polished,0,[0,ang,0])
        }
        if(f||abs(v-front)>.2)m.panel(u,y+.292,v,length,.528,.176,b.hue,polished,0,[0,ang,0])
      };
      if(!f&&a[1]>front-.01&&c[1]>front-.01&&a[0]>gap&&c[0]<-gap){
        face(a,[gap,front]);face([-gap,front],c)
      }else face(a,c)
    }
    if(!f){
      for(let k of both){
        m.panel(k*(gap+.071),y+2.142,front,.203,4.367,.282,bronzeTint,bronze);
        wall(k*(gap+.062),front,.223,.294,y,4.32)
      }
      m.panel(0,y+4.236,front+.087,gap*2+.234,1.391,.337,navy,polished);
      wall(0,front+.09,2*gap+.234,.356,y+3.517,1.441);
      plaque(b.fine,0,y+4.222,front+.261,b.name,b.en,4.539,0,style)
    }
    // Continuous ribbon balconies, pale reveals and a reflected sky band.
    const slab=shape(x,0,w+1.523,d+1.453,r+.44,4);
    rim(m,slab,null,y+H-.521,.426,f%3?porcelain:pearl,stone);
    rim(m,slab,null,y+H-.579,.056,metal,polished);
    if(b.type===0||b.type===2){
      for(let k of both){
        const u=x+k*(side-r*.416);
        m.panel(u,y+H*.5,front-.337,1.013,H+.09,1.227,b.hue,polished);
        wall(u,front-.337,1.017,1.226,y,H,'column')
      }
    }
 }
 function canopy(b,m){
    const d=b.d*.5,w=b.w*.52,front=d+4.677;
    const arc=(u,v,h=0)=>[u*w,B+4.373+.417*v+
      (b.type===2?.94*abs(sin((u+1)*PI*1.5)):b.type===3?1.371*abs(sin((u+1)*PI)):.616*u*u+.253*cos(PI*v))+h,d-.276+v*4.96];
    for(let i=0;i<40;i++){
      const a=i/20-1,j=(i+1)/20-1;
      m.face(arc(a,0),arc(j,0),arc(j,1),arc(a,1),porcelain,stone);
      m.face(arc(a,0,-.138),arc(a,1,-.138),arc(j,1,-.138),arc(j,0,-.138),timber,walnut);
      m.face(arc(a,1),arc(j,1),arc(j,1,-.163),arc(a,1,-.163),b.hue,polished);
      m.pole(arc(a,0,-.158),arc(a,1,-.158),.034,bronzeTint,bronze,5);
      if(i%5===0)light(xyz(b,w*a,arc(a,1)[1]-.207,front))
    }
    for(let k of both)for(let mul of [.42,.87]){
       const a=k*mul,x=w*a,v=front-.517,h=arc(a,.894)[1];
       m.disc(x,(B+h)*.5,v,.143,h-B,porcelain,stone,12);
       m.disc(x,B+.216,v,.231,.459,bronzeTint,bronze,12);
       m.disc(x,h-.347,v,.17,.131,porcelain,lit,13);
       wall(x,v,.334,.335,B,h-B,'column')
    }
    wall(0,d+2.216,w*2,4.926,B+4.226,1.927,'roof');
    if(b.type===1||b.type===4){
       // Canted outer ribs terminate on the podium. Their near face follows
       // the step in the slab; keep the pedestrian opening free.
       for(let k of both)for(let j=0;j<3;j++){
         const h=b.floors*H;
         const X=k*(b.w*.5+1.291+j*.617);
         const p=f=>[X+k*(b.type===1?1.251*sin(PI*f):.794*f),B+f*h,1.347+j*2.438];
         for(let t=0;t<9;t++){
           const a=p(t/9),c=p((t+1)/9);
           m.pole(a,c,.221,porcelain,stone,9);
           wall((a[0]+c[0])*.5,a[2],.443+abs(c[0]-a[0]),.439,a[1],c[1]-a[1]+.01,'brace')
         }
       }
    }
 }
 function crown(b,m,y,F){
    const {w,d,x}=F;
    for(let k of both){
       let v=k*(d*.5-.264),u=x+k*(w*.5-.302);
       m.panel(x,y+.602,v,w-.592,1.168,.053,mint,glass);
       m.panel(x,y+1.192,v,w-.592,.071,.074,metal,polished);
       m.panel(u,y+.593,0,.059,1.168,d-.491,mint,glass);
       m.panel(u,y+1.191,0,.063,.073,d-.491,metal,polished);
       wall(x,v,w-.579,.083,y,1.241,'rail');wall(u,0,.083,d-.485,y,1.241,'rail')
    }
    const C=b.type===0||b.type===4?4.228:3.566;
    for(let j of [-1,1])for(let k of both){
      const X=j*4.878,V=k*2.291+.566;
      m.disc(X,y+C*.5,V,.116,C,porcelain,stone,12);wall(X,V,.247,.244,y,C,'column')
    }
    for(let j=0;j<21;j++){
       const X=(j-10)*.575;let h=y+C+(b.type%2?.546*sin(j*.162):.213);
       m.panel(X,h,.566,.356,.182,6.814,timber,walnut);
       if(j%5===0)m.panel(X,h-.126,.57,.056,.051,6.758,shell,lit)
    }
    wall(0,.566,11.945,6.915,y+C-.184,.917,'roof')
 }


 const services={bank:'银行服务',post:'寄出明信片',bakery:'挑选西点',cafe:'咖啡与饮品',restaurant:'临河点餐',florist:'挑选花束',
   mall:'选购礼物',visitor:'旅行咨询',luggage:'行李寄存',wellness:'休憩与理疗',pharmacy:'生活药房',market:'鲜市采购',
   art:'拼出晴川暮色',view:'望桥取景',pier:'选择游河码头'};
 function pose(b,x,y,z,a=0,pitch=-.104){
   const [u,v]=xz(b,x,z);return {x:u,y,z:v,yaw:a-b.a,pitch}
 }
 function look(b,q,seat=false,chairX=5){
   const origin={...P},p=pose(b,seat?chairX:0,q.y,seat?4.548:5.773,PI,-.136);
   const first=b.s>0?[1077,6.2,-304]:[1081,7.1,-304];
   const lines=[['银帆桥',...first],['月弧桥',1104,6.3,-382],['栖鹭步道',1001,5.8,-162],['鹭影湖',1092,1.7,-104]];
   const s={kind:'riverGaze',title:b.name+' · '+(seat?'窗边小憩':'观景露台'),index:0,zoom:false,exit:origin};
   s.buttons=[['KeyA','上一景',()=>turn(-1)],['KeyD','下一景',()=>turn(1)],
     ['KeyC',()=>s.zoom?'广角':'放大',()=>s.zoom=!s.zoom],['KeyF','留影',()=>Trips.snapshot(b.name+' · '+lines[s.index][0])],['KeyE','离开',()=>Trips.leave(true),'main']];
   function turn(n){s.index=(s.index+4+n)%4;s.pan=s.tilt=0}
   s.tick=()=>Trips.status(lines[s.index][0],'轻拖环顾，换一个取景角度。');
   s.lens=()=>{
     const [,x,y,z]=lines[s.index],u=S(0,.77,s.t),Y=seat?1.153:1.67;
     const a=Math.atan2(x-p.x,p.z-z),r=Math.atan2(y-p.y-Y,hypot(x-p.x,z-p.z));
     Trips.camera(L(origin.x,p.x,u),L(origin.y+1.627,p.y+Y,u),L(origin.z,p.z,u),
       origin.yaw+u*shortAngle(a-origin.yaw)+s.pan,L(origin.pitch,r,u)+s.tilt,s.zoom?27:67)
   };
   return Trips.begin(s)
 }
 // Nine independently rotatable ceramic panels carry one original view
 // of the river. The skyline and bridge cables run through every join.
 function mural(b,q){
   const texture=R8.canvasTexture(768,768,(p,w,h)=>{
      let g=p.createLinearGradient(0,0,0,h);
      [[0,'#213b71'],[.27,'#967787'],[.46,'#ffc485'],[.63,'#7c94a3'],[1,'#124575']].forEach(([k,c])=>g.addColorStop(k,c));
      p.fillStyle=g;p.fillRect(0,0,w,h);
      p.fillStyle='#fff2b8';p.beginPath();p.arc(571,194,91,0,TAU);p.fill();
      for(let j=0;j<16;j++){
        p.fillStyle=j%2?'#f4caa1':'#dda2a6';
        p.beginPath();p.ellipse(380+401*sin(j*2.417),98+j*17,83+j*6,3+j%4,-.084,0,TAU);p.fill()
      }
      for(let j=0;j<32;j++){
        const x=j*25,h=31+127*hash(j,91);
        p.fillStyle=j%3?'#345476':'#264566';p.fillRect(x,423-h,24,h);
        for(let k=0;k<4;k++){p.fillStyle='#f8d69b';p.fillRect(x+3,431-h+6*k,15,2)}
      }
      p.fillStyle='#13325a';p.fillRect(0,411,768,27);
      p.strokeStyle='#ffd495';p.lineWidth=4;
      for(let x of [183,483]){
        for(let j=-5;j<=5;j++){
           p.beginPath();p.moveTo(x,173);p.lineTo(x+29*j,413);p.stroke()
        }
        p.fillStyle='#f7ede2';p.fillRect(x-7,168,14,328)
      }
      for(let j=0;j<228;j++){
        p.fillStyle=j%3?'#e4bf9461':'#6ad1e7a3';
        p.fillRect(730*hash(j,7),461+289*hash(j,3),9+96*hash(j,9),2+j%4)
      }
      p.fillStyle='#fcf6d5';
      for(let x of [140,350,627]){
        const y=x===350?697:622;
        p.beginPath();p.moveTo(x-49,y);p.lineTo(x,y-89);p.lineTo(x,y);p.fill();
        p.fillRect(x-48,y+8,81,7)
      }
   },'晴川暮色 · 旋片瓷画');
   const g=visibility(group('晴川暮色 · 瓷画',b.node,-5.21,q.y+2.473,-4.03),...xyz(b,-5.21,q.y+2.473,-4.03),59);
   const surface=new T.MeshBasicMaterial({map:texture}),pieces=[];
   let chosen=0,moves=0,solved=false;
   const config=[1,3,2,1,2,3,3,1,2];
   for(let j=0;j<9;j++){
     const x=j%3,y=Math.floor(j/3),geo=new T.PlaneGeometry(1.102,1.102),uv=geo.attributes.uv;
     for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)+x)/3,(uv.getY(i)+2-y)/3);
     const o=R8.draw(g,geo,surface,'瓷片 '+(j+1),false);
     o.position.set((x-1)*1.129,(1-y)*1.129,0);o.rotation.z=PI*.5*config[j];pieces.push(o)
   }
   const cursor=new T.Mesh(new T.PlaneGeometry(1.16,1.16),new T.MeshBasicMaterial({color:0xffde96}));
   cursor.visible=false;g.add(cursor);
   const marker=()=>{cursor.position.copy(pieces[chosen].position);cursor.position.z=-.012};
   function play(){
     if(solved){solved=false;moves=0;chosen=0;pieces.forEach((o,i)=>{config[i]=(i%3)+1;o.rotation.z=config[i]*PI*.5})}
     marker();cursor.visible=true;
     const shift=k=>{chosen=mod9(chosen+k);marker()};
     const s={kind:'riverTiles',title:'晴川暮色 · 旋片瓷画'};
     function mod9(i){return (i+9)%9}
     function rotate(){
       if(solved)return;
       config[chosen]=(config[chosen]+1)%4;pieces[chosen].rotation.z=config[chosen]*PI*.5;moves++;
       if(config.every(v=>v===0)){solved=true;cursor.visible=false;chime()}
     }
     const ray=new T.Raycaster();
     s.tap=(u,v)=>{
        ray.setFromCamera({x:u,y:v},cam);
        const hit=ray.intersectObjects(pieces,false)[0];
        if(hit){chosen=pieces.indexOf(hit.object);marker();rotate()}
     };
     s.buttons=[['KeyA','上一片',()=>shift(-1)],['KeyD','下一片',()=>shift(1)],['Space','旋转',rotate],
       ['KeyF','留影',()=>Trips.snapshot('晴川暮色 · 瓷画')],['KeyE','离开',()=>Trips.leave(true),'main']];
     s.tick=()=>Trips.status(solved?'瓷画完成 · '+moves+' 次转动':'第 '+(chosen+1)+' 片   ·   '+config.filter(k=>!k).length+' / 9',
       solved?'按留影保存完整画面。':'点选瓷片旋转，让桥面、倒影和帆船连续。');
     s.lens=()=>{
       const p=xyz(b,-5.21,q.y+2.473,innerWidth<innerHeight?1.12:-.113);
       Trips.camera(...p,-b.a,0,57)
     };
     s.free=()=>{cursor.visible=false};
     return Trips.begin(s)
   }
   const game={play,config,get done(){return solved}};pictures.push(game);return play
 }
 // The river reverses the public side on the east bank. Register once,
 // outside fixtures(), whose meshes are recycled when the player leaves.
 const rangeByRole={
   bakery:['bread','bun','loaf','cake','milk'],cafe:['coffee','juice','tea','cake','bun'],
   restaurant:['meal','fish','juice','water','cake'],florist:['flowers','postcard','shell','jam'],
   market:['water','berry','bread','milk','fish'],pharmacy:['kit','sunscreen'],
   mall:['lamp','soap','tea','towel','shell']
 };
 const paid={bakery:'下午茶',restaurant:'海鲜套餐',cafe:'手冲体验',market:'野餐篮',pharmacy:'旅行补给',florist:'包扎花束'};
 // One address per floor. The two uses describe the river table and the
 // quieter room beside the lift. Repeated services get different companions.
 const rooms={
   Tiles:[['晴川暮色','mosaic','gallery'],['瓷与贝','jewel','wrap']],
   Cafe:[['椰香出炉','pastry','knead'],['浅焙实验室','brew','read'],['晨光早午餐','brunch','booth']],
   Trust:[['日常柜务','write','bank'],['河畔投递','write','sort'],['旅途伴礼','jewel','wrap'],
     ['午间咖啡','brew','read'],['街区咨询','atlas','sail'],['专席会客','bank','read'],
     ['远方来信','print','write'],['织物与香氛','textile','vanity'],['云端茶叙','tea','booth']],
   Bloom:[['蓝藤花市','garden','wrap'],['温室茶座','tea','garden']],
   Marina:[['游艇问讯','sail','atlas'],['航线会客室','atlas','read']],
   Bistro:[['月弧餐桌','supper','booth'],['曲桥咖啡','brew','pastry'],['麦香工房','knead','pastry'],['赏桥晚宴','booth','supper']],
   Sky:[['星河选物','jewel','wrap'],['晨露花铺','wrap','garden'],['早安晴川','brunch','brew'],
     ['临河点餐','supper','booth'],['漫游晴川','atlas','gallery'],['林间小憩','vanity','rest'],
     ['风物手信','print','jewel'],['高空花园','garden','tea'],['云上手冲','brew','tea'],
     ['云顶宴席','booth','brunch'],['高空摄影','print','atlas'],['暮色静养','rest','vanity'],['天际藏品','textile','gallery']],
   Market:[['今日鲜市','produce','wrap'],['行旅药房','kit','vanity'],['桥南邮局','write','print'],['桥南寄存','porter','locker']],
   Spa:[['鹭影水疗','rest','vanity'],['香草茶室','tea','read'],['湖畔花艺','garden','wrap']]
 };
 const counters={
   restaurant:[['调味与茶饮','oil','salt','tea','water'],['餐后甜点','cake','berry','juice','jam']],
   bakery:[['当日出炉','loaf','bread','bun','cake'],['早餐搭配','jam','berry','milk','coffee']],
   cafe:[['手冲与冷饮','coffee','tea','juice','milk'],['佐茶西点','bun','bread','cake','jam']],
   mall:[['海岛手作','soap','towel','shell','lamp'],['旅途留念','postcard','tea','lens','sun']],
   florist:[['花园物语','tea','soap','flowers','jam'],['随花寄语','postcard','towel','shell','lamp']],
   market:[['材料架','oil','salt','glass','wood'],['农场直送','loaf','berry','milk','jam']],
   pharmacy:[['旅行补给','water','socks','kit','sunscreen'],['日常洗护','soap','towel','sun','tea']],
   wellness:[['沐浴用品','towel','soap','oil','salt'],['静心花房','tea','water','flowers','lamp']],
   post:[['邮局选品','postcard','tea','shell','lamp'],'sort'],
   pier:['chart',['水上装备','sun','towel','goggles','sunscreen']],
   visitor:['chart',['随身行装','socks','kit','lens','sun']],
   bank:['vault','vault'],luggage:['locker','porter']
 };
 // Individual departments keep their own assortments on otherwise shared counters.
 const specials={
   晨光早午餐:[['早餐面包','loaf','bread','bun','jam'],['鲜果与牛奶','berry','milk','juice','coffee']],
   云顶宴席:[['主厨餐桌','meal','loaf','oil','salt'],['花茶与甜点','tea','coffee','cake','berry']],
   赏桥晚宴:[['渔港直送','fish','meal','salt','oil'],['晚茶','tea','bun','cake','jam']],
   温室茶座:[['花间茶饮','tea','coffee','juice','milk'],['花房心意','flowers','jam','postcard','shell']],
   云端茶叙:[['热饮与茗茶','tea','milk','coffee','water'],['佐茶小食','cake','bread','berry','jam']],
   高空花园:[['花艺与香氛','flowers','soap','tea','oil'],['花园留念','lamp','postcard','lens','sun']],
   风物手信:[['岛上风味','jam','tea','bun','berry'],['手作纪念','soap','shell','flowers','lamp']],
   天际藏品:[['光影收藏','lamp','lens','shell','postcard'],['假日穿搭','sun','towel','goggles','socks']],
   织物与香氛:[['棉织与编织','towel','socks','sun','shell'],['手作香气','soap','oil','flowers','tea']],
   远方来信:[['邮局珍藏','postcard','shell','lens','flowers'],'sort'],
   高空摄影:['chart',['观景随行','lens','postcard','sun','water']],
   暮色静养:[['安睡好物','lamp','towel','tea','milk'],['夜间洗护','soap','oil','salt','flowers']]
 };
 const tableNames={jewel:['贝光珍藏','shell','lamp','postcard'],textile:['度假衣橱','breeze','grove','orchid'],
   print:['风景印刷','postcard','lens','lamp'],pastry:['点心台','cake','bun','bread'],
   produce:['今日果篮','berry','jam','juice'],kit:['日晒护理','sun','sunscreen','water'],
   garden:['花房精选','flowers','tea','soap'],brew:['手冲品鉴','coffee','milk','cake'],tea:['午后花茶','tea','bun','jam']};
 const stations={wrap:'礼品包装',write:'书写台',bank:'专席柜务',sort:'邮务分拣',atlas:'旅行咨询',sail:'晴川航线',read:'窗边阅览',
    knead:'面包工房',rest:'静养席',vanity:'盥洗台',porter:'行李寄存',locker:'行李提取',mosaic:'拼瓷工坊',gallery:'赏画 · 月弧桥',
    supper:'临河餐席',booth:'临窗卡座',brunch:'早午餐席'};
 const loungeTables=new Set(['booth','brunch','supper','bank','write','read']);
 const backX=[-8.28,-2.14],backY=[.94,1.78],backZ=-5.61;
 const idFor=(b,q)=>'riverShop'+b.id+'F'+(q.j+1);
 function display(b,q,id,name,x,z,goods,approach){
   const [u,v]=xz(b,x,z);
   partial9.shopfront?.register({id,name:b.name+' · '+(q.j+1)+'F '+name,x:u,y:q.y,z:v,a:b.a,goods});
   const open=()=>partial9.shopfront?.browse(id);
   if(approach)active(...xyz(b,x,q.y,z+approach),1.63,b.name+' · '+name,open,.51);
   return open
 }
 function stock(b,q){
   const role=q.role,id=idFor(b,q),keys=rangeByRole[role];
   const goods=keys.map((key,k)=>({key,x:(k-(keys.length-1)/2)*.717,y:1.199,z:.073,tagZ:.362,pack:false}));
   if(paid[role])active(...xyz(b,-3.19,q.y,-.298),1.19,b.name+' · '+paid[role],()=>Life9.open('service',role),.41);
   q.shop=id;
   return display(b,q,id,services[role],-5.71,-2.063,goods)
 }
 function stationAction(q,t){
   const r=q.role;
   if(t==='atlas')return ()=>Life9.service('visitor');
   if(t==='sail')return riverRoute;
   if(t==='write'||t==='sort')return ()=>Life9.service(r==='bank'?'bank':'post');
   if(t==='wrap')return ()=>Life9.open('service',r==='florist'?'florist':'mall');
   if(['bank','porter','locker','rest','mosaic'].includes(t))return q.use;
   if(t==='gallery')return ()=>artView(q);
   if(t==='read')return ()=>Trips.pick('晴川小志','选一篇读读。',[
      ['水纹艺术馆','沿西岸往北，旋转九块瓷片，拼出入夜前的晴川河。',()=>navigateTo('canalCityTiles')],
      ['曲水船社','河心的船社在两桥之间。选一处艇埠，沿河看两岸。',riverRoute],
      ['晴川云廊','东岸的屋顶花园可以看桥。到一楼后，电梯在右后方。',()=>navigateTo('canalCitySky')]
   ]);
   if(t==='vanity')return ()=>Life9.service('refill');
   if(paid[r])return ()=>Life9.open('service',r);
   return q.use
 }
 function glazeStudy(q){
   const names=['青湖 · 细颈瓶','江砂 · 敞口钵','白浪 · 双耳罐'];
   const s={kind:'riverGaze',title:'水纹艺术馆 · 试釉台'};
   let j=1;
   const change=k=>{j=(j+3+k)%3;s.pan=s.tilt=0};
   s.buttons=[['KeyA','上一件',()=>change(-1)],['KeyD','下一件',()=>change(1)],['KeyF','留影',()=>Trips.snapshot(names[j])],['KeyE','离开',()=>Trips.leave(true),'main']];
   s.tick=()=>Trips.status(names[j],'拖动环看器形，A / D 换一件。');
   s.lens=()=>{
      const x=-5.21+(j-1)*1.692;
      const a=clamp(s.pan,-1.231,1.231);
      Trips.gaze(new V(...xyz(q.b,x+1.211*sin(a),q.y+1.72+.313*s.tilt,-7.91+1.211*cos(a))),
          new V(...xyz(q.b,x,q.y+(j===1?1.267:1.473),-7.91)),51)
   };
   return Trips.begin(s)
 }
 function artView(q){
   const b=q.b,s={kind:'riverGaze',title:'月弧桥 · 暮色',zoom:false};
   s.buttons=[['KeyC',()=>s.zoom?'全景':'放大',()=>s.zoom=!s.zoom],['KeyF','留影',()=>Trips.snapshot(s.title)],['KeyE','离开',()=>Trips.leave(true),'main']];
   s.tick=()=>Trips.status('晴川版画　/　月弧桥','拖动环顾，欣赏河面上的桥影。');
   s.lens=()=>Trips.camera(...xyz(b,9.91,q.y+1.582,innerWidth<innerHeight?2.13:1.478),-b.a+s.pan,s.tilt,s.zoom?29:57);
   return Trips.begin(s)
 }
 function riverRoute(){
   return Trips.pick('晴川游河','从任一艇埠出发。',[['上游艇埠','沿河向北',()=>navigateTo('canalNorth')],['南湾艇埠','沿河向南',()=>navigateTo('canalSouth')]])
 }
 function roomPlan(b,q){
   const y=q.y,roof=q.j===b.floors,id=idFor(b,q);
   q.plan=roof?['望桥花园']:b.program[q.j];
   q.bays=specials[q.plan[0]]||counters[q.role];
   q.zones=[];
   function zone(kind,x,z,w,d,h,action=null,label=null,range=1.63){
     q.zones.push({kind,x,z,w,d,h});
     if(loungeTables.has(kind)){
        wall(x,z,2.14,1.194,y,.817,'counter');
        for(let k of both){
           if(kind==='booth')wall(x+k*1.446,z,.746,1.933,y,1.169,'seat');
           else wall(x+k*1.437,z,.679,.65,y,.984,'seat')
        }
     }else if(kind==='rest'){
        for(let k of both)wall(x+k*.926,z,1.081,2.421,y,.971,'seat')
     }else if(kind==='locker'||kind==='sort')wall(x,z+.219,3.53,.912,y,h,'counter');
     else if(kind==='gallery')wall(x,z+.036,3.53,.37,y,h,'art');
     else wall(x,z,w,d,y,h,kind==='screen'||kind==='return'?'wall':kind==='bed'?'planter':'seat');
     if(action)active(...xyz(b,x,y,z+d*.5+.93),range,b.name+' · '+label,action,.46)
   }
   zone('sofa',5,4.38,3.54,1.03,1.08,()=>look(b,q,true),'靠窗小憩');
   zone('end',7.5,5.04,1.02,.93,.82);
   if(roof){
      zone('sofa',-5,4.38,3.54,1.03,1.08,()=>look(b,q,true,-5),'临河小憩');
      for(let k of both){
         zone('bed',9.21*k,.61,1.35,7.4,1.04);
         zone('bed',7.75*k,7.6,5.1,1.03,1.04);
         zone('bench',2.72*k,.66,2.55,.93,.56)
      }
      return
   }
   if(q.role==='art'){
      wall(-5.21,-4.34,4.173,.468,y,4.46,'art');
      // The reverse of the mosaic used to open into an empty corner.
      // The sample ledge is reachable around either end of the original work.
      wall(-5.21,-7.912,5.414,1.012,y,1.094,'counter');
      const v=active(...xyz(b,-5.21,y,-6.243),1.251,'水纹艺术馆 · 看釉色样本',()=>glazeStudy(q));
      v.reach10=Interaction10.access
   }
   else{
      wall(-5.21,-2.063,6.61,1.346,y,1.215,'counter');
      wall(-5.21,-6.78,3.68,1.31,y,3.68,'counter');
      // No cross rail or upright in a merchandise slot. The two complete
      // runs flank an open worktop, leaving a 2.47 m staff and shopper aisle.
      q.bays.forEach((slot,i)=>{
         const x=backX[i];
         wall(x,-6.27,2.52,2.13,y,3.62,'counter');
         if(typeof slot==='string'){
            const service=slot==='chart'&&q.role==='pier'?riverRoute:q.use;
            active(...xyz(b,x,y,-4.1),1.53,b.name+' · '+services[q.role],service,.43);return
         }
         const goods=slot.slice(1).map((key,j)=>{
            const level=j>>1,scale=.99;
            return {key,x:j%2?.55:-.55,y:backY[level],z:0,scale,shelf:level+1,head:level?2.584:1.681,
              tagZ:.421/scale,tagY:-.087/scale,pack:false,detailRange:6.74}
         });
         display(b,q,id+(q.role==='market'&&!i?'Pantry':'Bay'+i),slot[0],x,backZ,goods,1.53)
      })
   }
   // Keep the entry centreline, the turn at (0,−4.097), both counter
   // returns and the lift approach clear even with a second player.
   for(let j of [1,2]){
      const t=q.plan[j],x=j===1?-6.47:9.91,z=j===1?4.52:-1.12;
      const table=tableNames[t],w=t==='booth'||t==='supper'||t==='brunch'||t==='bank'?4.08:3.64;
      const d=t==='rest'?2.54:t==='booth'||t==='brunch'||t==='supper'||t==='bank'||t==='read'||t==='write'?2.36:1.36;
      if(table){
         const goods=table.slice(1).map((key,k)=>({key,x:(k-1)*1.145,y:k===1&&t!=='textile'?1.103:.902,
           z:0,tagZ:t==='textile'?.57:.392,pack:false}));
         display(b,q,id+'Table'+j,table[0],x,z,goods,1.58)
      }
      const label=t==='vanity'?'公共补水':t==='wrap'&&q.role==='florist'?'包扎花束':stations[t];
      zone(t,x,z,w,d,t==='gallery'?2.8:t==='locker'||t==='sort'?2.4:1.1,table?null:stationAction(q,t),label);
      if(j===1){
         zone('screen',x,2.21,t==='rest'?5.93:4.28,.212,t==='rest'||t==='bank'?2.73:1.91);
         zone('bed',-10.45,4.52,1.08,4.83,.73)
      }else{
         zone('screen',x,-3.328,4.13,.212,t==='bank'||t==='rest'?2.73:2.21);
         zone('return',7.61,-1.976,.187,2.94,t==='bank'||t==='rest'?2.73:1.71)
      }
   }
   zone('bed',10.87,4.18,1.12,4.35,.78);
   zone('bench',9.64,4.18,.87,3.22,.55,()=>look(b,q,true,9.64),'滨河坐席');
   zone('bed',2.01,-7.17,1.09,3.48,.86)
 }
 function go(b,q,role){
   if(rangeByRole[role])return stock(b,q);
   if(role==='art')return mural(b,q);
   if(role==='view')return ()=>look(b,q);
   if(role==='pier')return riverRoute;
   return ()=>Life9.service(role)
 }
 function register(b,q){
    const {y,j,role}=q,roof=j===b.floors;
    const liftKey=6.131,Z=-4.097;
    wall(liftKey,-7.034,3.523,2.752,y,roof?3.684:H,'shaft');
    q.landing=pose(b,liftKey,y,Z,PI);
    q.lift=()=>Trips.pick(b.name+' · 电梯','选择楼层，平层后自动出梯。',b.levels.map((level,k)=>[
        (k+1)+'F　'+services[level.role],(k===b.floors?'屋顶花园':'晴川河畔')+'　·　+'+Math.round(level.y)+' 米',
        ()=>Lift10.ride({id:b.id,title:b.name,stops:b.levels.map(v=>v.landing),from:j+1,to:k+1,depth:1.663,half:1.143,clearance:6.7}),j===k]));
    active(...xyz(b,liftKey,y,Z),2.296,'乘电梯 · '+b.name,q.lift,.751);
    const u=roof?0:rangeByRole[role]?-5.71:-5.21,v=roof?5.743:role==='art'?-.321:-.197;
    q.use=go(b,q,role);q.target=pose(b,u,y,v);
    active(...xyz(b,u,y,v),roof?2.538:2.611,b.name+' · '+services[role],q.use,.417);
    roomPlan(b,q)
 }
 // Printed matter uses the island's bounded sign cache. Keep the artwork
 // recipes, never a new canvas, material or listener on each return visit.
 const printed=new Map();
 function print(g,id,x,y,z,w,h,paint,tilt=0){
    if(!printed.has(id)){
       const W=w<1.1?416:768;
       printed.set(id,R8.signTexture(W,Math.round(W*h/w),paint,'晴川 · '+id))
    }
    const card=R8.printOn(g,printed.get(id),x,y,z,w,h,0,true,tilt);
    card.material.toneMapped=false;card.userData.riverPrint=true;card.renderOrder=3;
    return card
 }
 const serif='"Songti SC","Noto Serif SC",serif',sans='"PingFang SC","Microsoft YaHei","Hiragino Sans GB","Songti SC","Noto Sans CJK SC",sans-serif';
 function lettering(title,sub,light=false){
   return (p,w,h)=>{
     p.fillStyle=light?'#ece4cf':'#173d43';p.fillRect(0,0,w,h);
     p.fillStyle=light?'#164143':'#fff7e3';p.textAlign='center';p.textBaseline='middle';
     p.font='600 '+h*.42+'px '+serif;p.fillText(title,w*.5,h*.392,w*.9);
     p.fillStyle=light?'#936638':'#ebc998';p.font='500 '+h*.166+'px '+sans;p.fillText(sub,w*.5,h*.785,w*.9)
   }
 }
 function tariff(q){
   const role=q.role,keys=rangeByRole[role]||[],svc=paid[role],title=q.plan[0],number=q.j+1;
   const detail={
     post:['挑选明信片','在书写台写寄语','保存在我的邮戳'],bank:['存入岛币','提取岛币','查看账本'],
     wellness:['静养席','沐浴用品','公共补水'],pier:['上游艇埠','南湾艇埠','水上装备'],
     visitor:['旅行咨询','海岛导览','随身行装'],luggage:['选择背包物品','按单寄存','凭账户提取']
   };
   return (p,w,h)=>{
     p.scale(w/420,h/526);
     p.fillStyle='#fcf4de';p.fillRect(0,0,420,526);
     p.strokeStyle='#b79561';p.lineWidth=2;p.strokeRect(9,9,402,508);
     p.fillStyle='#876438';p.font='500 18px '+sans;p.fillText('Q I N G C H U A N     /     '+number+' F',35,51);
     p.fillStyle='#153e42';p.font='600 44px '+serif;p.fillText(title,32,111,356);
     p.fillStyle='#c2a578';p.fillRect(35,137,349,2);
     const rows=keys.length?keys.map(k=>civicSpec.items[k]):detail[role].map(name=>({name}));
     rows.forEach(({name,price},j)=>{
        const y=190+j*51;p.textAlign='left';p.fillStyle='#24474a';p.font='500 28px '+sans;p.fillText(name,35,y,270);
        p.textAlign='right';p.font='600 30px Georgia';p.fillText(price??'·',382,y)
     });
     p.fillStyle='#17494a';p.fillRect(28,433,364,65);p.textAlign='center';
     p.fillStyle='#fff1ca';p.font='600 25px '+sans;
     const fee=civicSpec.services[role]?.price;
     p.fillText(svc?svc+'　'+fee+' 岛币':fee?services[role]+'　'+fee+' 岛币':services[role],210,475,348)
   }
 }
 // Draw the river prospect from paths, layered washes and feather strokes.
 // Each print is original and fits its frame, including the long triptych.
 function estuary(mode){
   return (p,w,h)=>{
     p.scale(w/768,h/456);
     const dusk=mode===1;
     const wash=p.createLinearGradient(0,0,0,456);
     [dusk?'#805a73':'#8dcbc6',dusk?'#ebb18d':'#f9ebc9',dusk?'#fff2bb':'#fcedcd',
      dusk?'#bf8870':'#84c5be',dusk?'#403951':'#165b67'].forEach((c,j)=>wash.addColorStop([0,.36,.51,.54,1][j],c));
     p.fillStyle=wash;p.fillRect(0,0,768,456);
     const stroke=(c,n)=>{p.lineWidth=n;p.strokeStyle=c;p.stroke()};
     p.fillStyle=dusk?'#ffeaa8':'#fff9d9';p.beginPath();p.arc(505,128,63,0,TAU);p.fill();
     for(let j=0;j<4;j++){
       p.beginPath();p.moveTo(0,244);
       for(let x=0;x<=768;x+=3){
          const d=abs(x-463)/430;
          p.lineTo(x,223+6*j-d*(144-23*j+27*cos(x*.025+3*j)+11*sin(x*.07)+4*hash(x,j)))
       }
       p.lineTo(770,244+j*3);p.lineTo(0,244+j*3);p.closePath();
       p.fillStyle=(dusk?['#bb8582','#915f6c','#6e4d64','#41405b']:['#94bbaf','#669796','#436e73','#244955'])[j];p.fill()
     }
     for(let j=0;j<430;j++){
       let x=hash(j,145)*782,y=248+hash(j,36)*208;
       p.fillStyle=abs(x-492)<10+(y-241)*.62?'#ffe8b67f':j%2?'#fff5d647':'#193e5531';
       p.fillRect(x,y,2+hash(j,22)*39,.65+hash(j,11)*2.4)
     }
     p.lineCap='round';
     if(mode===1){
       p.beginPath();p.moveTo(0,210);p.bezierCurveTo(286,183,534,185,769,204);stroke('#27334b',8);
       for(let x of [177,611]){
         p.beginPath();p.moveTo(x,70);p.lineTo(x,266);stroke('#2b3553',13);
         for(let j=-7;j<=7;j++){
           p.beginPath();p.moveTo(x,76);p.lineTo(x+j*20,196);stroke('#ffe4a8',1.85)
         }
       }
     }else{
       // A white egret landing on the reed bed.
       p.beginPath();p.moveTo(260,205);p.bezierCurveTo(217,189,129,196,67,118);
       p.bezierCurveTo(126,123,155,102,207,142);p.quadraticCurveTo(254,179,292,222);
       p.fillStyle='#e6e4d0';p.fill();
       for(let j=0;j<11;j++){
          p.beginPath();p.moveTo(267,215);p.bezierCurveTo(172,202,153-7*j,150+j*7,84-6*j,113+j*8);
          p.quadraticCurveTo(151-2*j,200+j*5,267,236);p.fillStyle=j%2?'#fdf9e9':'#f0e9db';p.fill()
       }
       p.beginPath();p.moveTo(182,235);p.quadraticCurveTo(243,188,319,220);p.quadraticCurveTo(300,275,182,235);
       p.fillStyle='#fffdf0';p.fill();
       p.beginPath();p.moveTo(301,232);p.bezierCurveTo(365,226,299,176,362,168);stroke('#fcf8e6',16);
       p.fillStyle='#fff9eb';p.beginPath();p.ellipse(371,168,24,12,-.08,0,TAU);p.fill();
       p.fillStyle='#ad642b';p.beginPath();p.moveTo(387,164);p.lineTo(457,175);p.lineTo(386,175);p.fill();
       p.fillStyle='#143639';p.beginPath();p.arc(379,166,3,0,TAU);p.fill();
       for(let k of both){
          p.beginPath();p.moveTo(242,249);p.lineTo(175,264+k*8);p.lineTo(91,278+k*11);stroke('#21424b',3)
       }
       for(let i=0;i<54;i++){
          const x=580+hash(i,88)*221,y=277+hash(i,77)*167;
          p.beginPath();p.moveTo(x,461);p.quadraticCurveTo(x+6,357,x-60,y-81);
          stroke(i%4?'#2c5857':'#c29952',2.3);
          p.fillStyle=i%4?'#457361':'#d6a967';p.beginPath();p.ellipse(x-55,y-78,4,26,-.46,0,TAU);p.fill()
       }
     }
     for(let i=0;i<5;i++){
        const x=507+39*i,y=40+sin(i*1.24)*12;
        p.beginPath();p.moveTo(x-12,y);p.quadraticCurveTo(x-7,y-3,x,y+5);p.quadraticCurveTo(x+3,y-3,x+12,y-5);stroke('#2d4956',2.5)
     }
   }
 }
 function routeMap(p,w,h){
   p.scale(w/640,h/500);
   p.fillStyle='#eee9d6';p.fillRect(0,0,640,500);
   p.strokeStyle='#dcd9c2';p.lineWidth=2;
   for(let j=0;j<20;j++){
      p.beginPath();p.moveTo(0,j*37);p.lineTo(640,j*37);p.moveTo(j*37,0);p.lineTo(j*37,500);p.stroke()
   }
   p.beginPath();p.moveTo(314,-30);p.bezierCurveTo(416,112,234,287,342,536);p.lineWidth=94;p.strokeStyle='#439b9f';p.stroke();
   p.setLineDash([10,9]);p.strokeStyle='#fff4dc';p.lineWidth=3;p.stroke();p.setLineDash([]);
   p.font='600 30px '+sans;p.fillStyle='#164246';p.fillText('晴 川 河',35,58);
   [['月弧桥',332,120],['银帆桥',301,216],['栖鹭步道',279,352],['鹭影湖',318,439]].forEach(([n,x,y],i)=>{
      const s=i%2?1:-1;
      p.fillStyle='#164246';p.fillRect(x-100,y-3,200,6);
      p.beginPath();p.arc(x+s*100,y,11,0,TAU);p.fill();
      p.textAlign=s>0?'left':'right';p.fillText(n,x+s*121,y+9)
   })
 }
 function shoal(p,w,h){
   p.scale(w/768,h/202);
   const wash=p.createLinearGradient(0,0,0,202);
   wash.addColorStop(0,'#183f47');wash.addColorStop(1,'#23585d');
   p.fillStyle=wash;p.fillRect(0,0,768,202);
   for(let j=0;j<15;j++){
      p.beginPath();
      for(let x=0;x<=768;x+=6)p.lineTo(x,68+7*j+11*sin(.027*x+.43*j)+27*sin(.011*x+.03*j));
      p.strokeStyle='#82b3a632';p.lineWidth=1.4;p.stroke()
   }
   for(let [x,y,a,k] of [[67,72,-.42,.62],[216,107,.28,1.12],[495,100,-.34,.81],[630,63,.08,1],[503,161,-.21,.57]]){
      p.save();p.translate(x,y);p.rotate(a);p.scale(k,k);
      p.strokeStyle='#e3c582';p.lineWidth=2.3;p.beginPath();
      p.moveTo(-48,0);p.bezierCurveTo(1,-27,36,-21,67,0);p.bezierCurveTo(27,23,-2,21,-48,0);
      p.lineTo(-73,15);p.quadraticCurveTo(-58,-2,-73,-19);p.lineTo(-48,0);
      p.moveTo(29,-14);p.quadraticCurveTo(18,-1,29,13);
      p.moveTo(-17,-12);p.lineTo(-31,-26);p.quadraticCurveTo(-5,-26,8,-18);
      p.moveTo(21,6);p.lineTo(-2,28);p.lineTo(4,6);p.stroke();
      p.fillStyle='#f8e1ac';p.beginPath();p.arc(46,-3,3.5,0,TAU);p.fill();
      for(let j=0;j<4;j++)for(let k=0;k<2;k++){
         p.beginPath();p.arc(-16+10*j+4*k,-4+8*k,5,-1,1);p.stroke()
      }
      p.restore()
   }
 }
 function botanical(p,w,h){
   p.scale(w/768,h/456);p.fillStyle='#f4e7ce';p.fillRect(0,0,768,456);
   for(let j=0;j<8;j++){
      const x=38+j*99,y=61+117*hash(43,j),k=j%2?64:-73;
      p.beginPath();p.moveTo(x-k,482);p.quadraticCurveTo(x+k*.58,282,x,y);p.strokeStyle='#59755a';p.lineWidth=5;p.stroke();
      for(let i=0;i<6;i++){
         const x0=x-k*.186*i,Y=y+(484-y)*(.193+i*.127),a=i%2?-1:1;
         p.beginPath();p.moveTo(x0,Y);p.quadraticCurveTo(x0+a*84,Y-18,x0+a*87,Y-78);
         p.quadraticCurveTo(x0+a*24,Y-74,x0,Y);p.fillStyle=i%2?'#406651':'#95a973';p.fill()
      }
      for(let i=0;i<12;i++){
         const a=i*2.397;
         p.beginPath();p.ellipse(x+27*sin(a),y+26*cos(a),15,42,-a,0,TAU);p.fillStyle=['#d57561','#dfa284','#d1acd1','#b580a8'][(j%2)*2+i%2];p.fill()
      }
      p.fillStyle='#eeb76a';p.beginPath();p.arc(x,y,17,0,TAU);p.fill()
   }
 }
 const chalk=0xfff7e7,oak=0xd8b782,espresso=0x533d34,brass=0xc89c58,ink=0x193d45,
   pine=0x2a665b,apricot=0xe89966;
 const serviceTrim={bakery:0x985441,cafe:0x426561,restaurant:0x185463,florist:0x53795b,wellness:0x6b9b94,
   pharmacy:0x497e85,bank:0x234361,post:0xa45043,market:0x748857,visitor:0x276886,luggage:0x5a5156,
   pier:navy,art:marine,mall:0x8c5d48,view:ink};
 function fixtures(q,b,m,detail){
   const r=q.role,g=m.parent,[title]=q.plan,trim=serviceTrim[r],roof=r==='view';
   const box=m.panel,stick=m.pole,drum=m.disc;
   const slab=(x,y,z,w,h,d,a,c,mat=stone)=>round(m,x,y,z,w,d,h,a,c,mat,3);
   const lathe=(x,y,z,P,c,mat=polished,n=12)=>spin(m,x,y,z,P,c,mat,n);
   const rod=(x,y,z,h,d,c=brass,mat=bronze)=>drum(x,y+h/2,z,d,h,c,mat,8);
   const accent=[0x64958f,0xdda265,0x648ba1,0xc57a63][(b.lot+q.j)%4];
   function pendant(x,z,y,size=1){
     const top=5.04;
     rod(x,y,z,top-y,.015);
     lathe(x,y,z,[[.075,.31],[.106,.18],[.31,.06],[.336,0]].map(([a,b])=>[a*size,b*size]),brass,bronze,16);
     drum(x,y-.014,z,.31*size,.034,chalk,lit,16);
     if(detail)rod(x,y+.22*size,z,.14*size,.059*size,trim,polished)
   }
   function planter(x,z,w,d,h){
     const side=w<d,l=side?d:w;
     if(!detail){
        slab(x,.012,z,w,h-.012,d,.25,chalk);
        slab(x,h-.003,z,w-.123,.018,d-.123,.19,0x495d43,walnut)
     }
     for(let i=0;i<Math.round(l*2);i++){
       const u=(i+.5)*.5-l*.5;
       const X=x+(side?.13*sin(i*2.8):u),Z=z+(side?u:.13*cos(i*2.8));
       for(let j=0;j<5;j++){
          if((j>=2)!==detail)continue;
          const a=(j+3*i)*2.39,k=.39+.58*hash(i+30*q.j,j),v=.41*cos(a),t=.41*sin(a);
          const mid=[X+v*.38,h+.86*k,Z+t*.38],end=[X+v,h+k,Z+t];
          const A=[X,h,Z],B=[mid[0]+t*.26,mid[1]-.135,mid[2]-v*.26],C=[mid[0]-t*.26,mid[1]-.135,mid[2]+v*.26];
          m.face(A,B,end,mid,j%2?0x47826b:0x719652,linen);m.face(A,mid,end,C,j%2?pine:leaf,linen);
          if(detail&&j===3&&(r==='florist'||b.id==='canalCityBloom'||r==='wellness'||roof&&i%3===0)){
             const h2=h+k+.197+hash(i,41)*.207;
             stick(A,[X,h2,Z],.012,pine,linen,5);
             for(let b=0;b<8;b++){
                const a=2.4*b,t=.034*b;
                const petal=(f,p)=>[X+f*sin(a)+p*cos(a),h2-t+f*.794,Z+f*cos(a)-p*sin(a)];
                m.face(petal(0,0),petal(.094,.066),petal(.187,0),petal(.081,-.065),r==='wellness'?chalk:i%2?0xf3876d:0xe9b774,linen)
             }
          }
       }
     }
   }
   function screen(x,z,w,d,h){
      if(detail)return;
      const side=d>w,n=side?d:w;
      const rail=(t,v,l,a,c,mat)=>box(x+(side?0:t),v,z+(side?t:0),side?.115:l,a,side?l:.115,c,mat);
      rail(0,.21,n,.412,oak,walnut);rail(0,h-.08,n,.104,brass,bronze);
      rail(0,h*.5+.16,n-.064,h-.474,mint,lowE);
      if(h>2.5)rail(0,1.211,n-.087,1.61,r==='wellness'?0xabc8b5:0xb5cacd,linen);
      for(let k of both)rail((n*.5-.035)*k,h*.5,.073,h,brass,bronze);
      const count=Math.floor(n/.19);
      for(let j=1;j<count;j++){
         const t=(j/count-.5)*n;
         box(x+(side?-.071:t),h*.5+.15,z+(side?t:.071),side?.064:.039,h-.499,side?.039:.064,
            j%4?timber:oak,walnut,0,[0,.23,0])
      }
   }
   function bench(x,z,w,d,sofa=false){
      const side=w<d;
      if(!detail){
         slab(x,.04,z,w-.24,.336,d-.234,.165,timber,walnut);
         slab(x,.376,z,w,.161,d,.194,sand,linen);
         if(!sofa)return;
         slab(x,.46,z-.366,w,.577,.287,.134,trim,linen);
         for(let k of both)slab(x+k*(w/2-.146),.457,z,.285,.317,d-.052,.13,trim,linen)
      }else if(sofa){
         for(let k of both)box(x+.278*k*w,.748,z-.063,.53,.461,.144,k>0?accent:chalk,linen,.07,[-.207,.084*k,-.117*k])
      }else{
         for(let j=0;j<6;j++)box(x+(side?(j-2.5)*.095:0),.538,z+(side?0:(j-2.5)*.095),
            side?.023:w-.217,.004,side?d-.217:.023,accent,linen)
      }
   }
   function chair(x,z,sign){
      if(detail)return;
      for(let i of both)for(let j of both)stick([x+i*.256,.019,z+j*.259],[x+i*.201,.44,z+j*.21],.029,espresso,walnut,6);
      slab(x,.4,z,.679,.144,.631,.162,accent,linen);
      for(let j=-3;j<3;j++){
         const p=(i,y)=>[x+sign*.32*cos(i*.386),y,z+.322*sin(i*.386)];
         m.face(p(j,.515),p(j+1,.515),p(j+1,.984),p(j,.984),trim,linen)
      }
      slab(x+sign*.273,.951,z,.126,.042,.387,.051,trim,linen)
   }
   function table(x,z,w,d,h,c=chalk){
      if(detail){
        box(x,h-.111,z,w-.19,.02,d-.184,brass,bronze);return
      }
      const legs=w<1.3?[0]:both;
      for(let i of legs){
         const X=x+i*w*.327;
         rod(X,.018,z,.065,.303,espresso,walnut);
         rod(X,.083,z,h-.174,.113,trim,polished)
      }
      slab(x,h-.097,z,w,.097,d,.186,c,stone)
   }
   function zones(){
      for(let {kind:t,x,z,w,d,h} of q.zones){
        if(t==='screen'||t==='return')screen(x,z,w,d,h);
        else if(t==='bed')planter(x,z,w,d,h);
        else if(t==='sofa'||t==='bench')bench(x,z,w,d,t==='sofa');
        else if(t==='end'){
           table(x,z,w,d,.692);if(detail)vase(x,.692,z,r==='florist'?1:.74)
        }else{
           const dine=loungeTables.has(t),sat=t==='booth'||t==='brunch'||t==='supper';
           if(!detail){
              slab(x,.001,z,w+.9,.014,d+1.23,.37,t==='rest'?0x87a9a5:0xddc7a7,linen);
              if(dine||t==='rest'){
                for(let k of both)pendant(x+k*.795,z,2.75,.83)
              }else pendant(x,z,3.077,1.27)
           }
           if(dine){
              table(x,z,2.14,1.194,.817,t==='bank'?sand:chalk);
              for(let k of both){
                 if(t!=='booth'){chair(x+1.437*k,z,k);continue}
                 const X=x+1.446*k;
                 if(!detail){
                   slab(X,.028,z,.681,.376,1.899,.127,timber,walnut);
                   slab(X,.404,z,.746,.177,1.933,.126,accent,linen);
                   slab(X+k*.252,.562,z,.224,.607,1.928,.107,trim,linen)
                 }else for(let j of both)box(X+.071*k,.792,z+.609*j,.176,.406,.467,sand,linen,.069,[0,0,-.119*k])
              }
              if(detail){
                if(sat){
                  for(let k of both)cover(x+k*.686,.817,z,k,t!=='brunch');
                  vase(x,.817,z,.58)
                }else{
                  papers(x-.435,.817,z,t==='write');cup(x+.583,.817,z+.135);
                  if(t==='read')vase(x+.164,.817,z-.295,.56)
                }
              }
           }else if(t==='rest'){
              for(let k of both){
                 const X=x+k*.926;
                 if(detail){
                    slab(X,.822,z-.769,.819,.146,.455,.151,chalk,linen);
                    box(X,.829,z+.638,1.087,.042,.593,accent,linen);
                    for(let s of both)box(X,.852,z+.638+s*.235,1.092,.009,.035,porcelain,linen)
                 }else{
                    slab(X,.042,z,.81,.519,1.93,.159,oak,walnut);
                    slab(X,.561,z,1.081,.255,2.421,.213,shell,linen)
                 }
              }
           }else if(t==='locker'||t==='sort'){
              cubbies(x,z+.675,3.53,2.4,t)
           }else if(t==='gallery'){
              if(!detail){
                 box(x,1.395,z,3.529,2.785,.29,oak,walnut);
                 box(x,1.582,z+.163,3.316,2.129,.083,chalk,stone)
              }else print(g,'暮桥',x,1.582,z+.216,3.116,1.85,estuary(1))
           }else{
              table(x,z,3.622,1.345,.902);
              if(tableNames[t]&&t!=='textile'){
                 if(!detail){
                    slab(x,.902,z,.924,.201,.948,.122,trim,polished);
                    slab(x,.929,z,.929,.027,.953,.123,brass,bronze)
                 }else if(t==='jewel'||t==='print'){
                    for(let k of both){
                      for(let j=0;j<3;j++)box(x+k*1.103,.908,z-.394-j*.063,.62,.013,.027,brass,bronze);
                      rod(x+k*1.55,.902,z-.455,.268,.024);
                      rod(x+k*1.55,1.173,z-.455,.019,.072);
                      rod(x+k*1.55,1.195,z-.455,.156,.088,chalk,lit)
                    }
                 }
              }else if(detail){
                 if(t==='knead')dough(x,.902,z);
                 if(t==='mosaic')mosaic(x,.902,z);
                 if(t==='vanity')for(let j of both)basin(x+j*.815,.902,z);
                 if(t==='wrap')parcel(x,.902,z);
                 if(t==='porter')for(let k of both)casework(x+k*.737,.902,z,k===1);
                 if(t==='atlas'||t==='sail'){
                    yacht(x-.584,.902,z,1.27);papers(x+.766,.902,z)
                 }
              }
           }
        }
      }
   }
   function vase(x,y,z,s=1){
      lathe(x,y,z,[[.095,0],[.144,.103],[.125,.242],[.058,.322],[.065,.369],[.048,.369],[.04,.321]].map(([r,h])=>[r*s,h*s]),0x97c1bd,polished);
      for(let j=0;j<7;j++){
         const a=j*2.399,v=sin(a),u=cos(a),l=.28*s,X=x+l*u,Y=y+s*(.82+.22*sin(j*3.74)),Z=z+l*v;
         const p=(t,b=0,f=0)=>[L(x,X,t)+s*(v*b+u*f),L(y+.31*s,Y,t),L(z,Z,t)+s*(v*f-u*b)];
         stick(p(0),p(1),.009*s,leaf,linen,5);
         for(let k of both){
            const t=.48+.17*k;
            m.face(p(t),p(t+.116,.11*k,.063),p(t+.301,.181*k,.116),p(t+.123,.03*k,.121),k<0?leaf:pine,linen)
         }
         if(j%3!==1){
            for(let i=0;i<6;i++){
              const b=i*TAU/6,petal=(t,k)=>[X+s*(t*cos(b)+k*sin(b)),Y+s*(t-.024),Z+s*(t*sin(b)-k*cos(b))];
              m.face(petal(0,0),petal(.047,.034),petal(.093,0),petal(.047,-.034),j%2?0xf09b88:chalk,linen)
            }
            rod(X,Y-.029*s,Z,.042*s,.026*s)
         }
      }
   }
   function cup(x,y,z,glaze=trim){
      drum(x,y+.009,z,.134,.018,chalk,polished,14);
      lathe(x,y+.019,z,[[.061,0],[.088,.117],[.077,.118],[.07,.06]],glaze);
      drum(x,y+.125,z,.08,.005,espresso,polished,12);
      m.pipe([[x+.072,y+.038,z],[x+.132,y+.076,z],[x+.078,y+.124,z]],.011,glaze,polished,5,6)
   }
   function cover(x,y,z,k,stemware){
      box(x,y+.006,z,.636,.012,.834,trim,linen);
      lathe(x,y+.012,z,[[0,.012],[.142,.012],[.224,.039],[.223,.054],[.159,.028],[0,.024]],chalk,polished,18);
      box(x,y+.065,z,.281,.035,.134,sand,linen);box(x,y+.085,z,.052,.008,.137,brass,bronze);
      for(let j of both){
         const Z=z+j*.294;
         box(x+k*.092,y+.024,Z,.194,.022,.032,espresso,walnut);
         if(j<0)box(x-k*.084,y+.031,Z,.17,.009,.035,metal,polished);
         else{
           box(x-k*.033,y+.026,Z,.069,.011,.042,metal,polished);
           for(let i=-1;i<=1;i++)box(x-k*.107,y+.026,Z+i*.017,.1,.009,.009,metal,polished)
         }
      }
      if(stemware)glassware(x-k*.214,y+.012,z-.363,false)
   }
   function glassware(x,y,z,hanging){
      const profile=[[.053,0],[.056,.009],[.011,.018],[.009,.136],[.061,.171],[.074,.226],[.061,.312],[.057,.312]];
      const a=hanging?profile.map(([r,h])=>[r,-h]).reverse():profile;
      lathe(x,y,z,a,shell,lowE);
      const flip=hanging?-1:1;
      for(let k of both){
         const p=(u,h)=>[x+k*u,y+flip*h,z+.021];
         m.face(p(.024,.151),p(.066,.203),p(.054,.306),p(.058,.216),shell,polished)
      }
      for(let [d,h] of [[.053,.008],[.061,.312]])lathe(x,y+(hanging?-h:h),z,[[d,-.003],[d,.003],[d-.004,.003]],chalk,polished);
      rod(x,y+(hanging?-.151:.012),z,.139,.007,shell,polished)
   }
   function teaShelf(x,y,z){
      box(x,y-.037,z,3.437,.074,.532,oak,walnut);
      box(x,y-.089,z+.163,3.329,.027,.041,chalk,lit);
      for(let k of both)box(x+1.486*k,y-.169,z-.13,.042,.228,.257,brass,bronze);
      if(r==='bakery'){
         for(let j=0;j<3;j++)lathe(x-.317,y+.069*j,z,[[.102,0],[.207,.045],[.246,.179],[.236,.201],[.214,.181],[.165,.062],[0,.031]],j%2?chalk:apricot,polished,16);
         plates(x-.973,y,z,6);
         for(let k of both){
            const u=x+1.048+k*.188;
            stick([u,y+.093,z],[u,y+.473,z],.102,oak,walnut,13);
            rod(u,y,z,.118,.027,espresso,walnut);
            rod(u,y+.472,z,.14,.027,espresso,walnut)
         }
         lathe(x+1.048,y,z,[[.306,0],[.342,.271],[.32,.271],[.289,.035]],trim);
         lathe(x+1.048,y+.265,z,[[.355,0],[.355,.026],[.319,.026],[.319,0]],chalk)
      }else{
         for(let i=0;i<3;i++)cup(x-1.353+i*.372,y,z,i===1?apricot:chalk);
         lathe(x+.248,y,z,[[.132,0],[.208,.066],[.24,.193],[.161,.301],[.146,.335],[0,.373]],chalk,polished,16);
         rod(x+.248,y+.371,z,.042,.049);
         m.pipe([[x+.051,y+.226,z],[x-.112,y+.246,z],[x-.093,y+.081,z],[x+.063,y+.093,z]],.027,trim,polished,6,10);
         m.pipe([[x+.394,y+.097,z],[x+.563,y+.136,z],[x+.689,y+.299,z]],.043,chalk,polished,6,7);
         vase(x+1.254,y,z,.713)
      }
   }
   function cellar(x,y,z){
      // Chef's own decanters and a stemware rail, separate from priced stock.
      // Flasks have different silhouettes and sit *on* the ledge, below the arch.
      box(x,y-.035,z,3.4,.07,.509,timber,walnut);
      for(let k of both)box(x+1.52*k,y-.182,z-.113,.043,.236,.277,brass,bronze);
      box(x,y-.083,z+.192,3.29,.021,.038,chalk,lit);
      const shapes=[
        [[.093,0],[.096,.267],[.09,.334],[.045,.403],[.04,.577]],
        [[.082,0],[.084,.342],[.046,.376],[.032,.507]],
        [[.103,0],[.099,.152],[.081,.241],[.033,.285],[.031,.366]]
      ];
      const point=[[-1.34,1],[-1.048,0],[-.785,2],[-.45,1],[.973,2],[1.252,0]];
      point.forEach(([u,j],i)=>{
         const X=x+u,P=shapes[j],[neck,H]=P.at(-1),a=P[0][0]+.004,clr=[pine,0x743747,0xbd6f34,ink,0x2d7970,0x5e3730][i];
         lathe(X,y,z,P,clr,polished,14);rod(X,y+H-.065,z,.073,neck+.004);
         rod(X,y+H+.008,z,.028,neck+.008,espresso,walnut);
         lathe(X,y+.042,z,[[a,0],[a,.096]],i%2?sand:chalk,linen);
         stick([X,y+.095,z+a-.002],[X,y+.095,z+a+.005],.032,clr,polished,10)
      });
      for(let k of both)box(x+.274,y-.115,z+.036+k*.036,1.17,.024,.022,brass,bronze);
      for(let i=0;i<4;i++)glassware(x-.121+i*.268,y-.094,z+.036,true);
      for(let k of both){
        box(x+.274+k*.548,y-.091,z+.035,.026,.049,.115,brass,bronze);
        rod(x+.351+k*.201,y,z,.033,.176,chalk,polished)
      }
   }
   function plates(x,y,z,n=5){
      for(let j=0;j<n;j++)lathe(x,y+j*.037,z,[[.11,0],[.196,.037],[.19,.052],[.126,.03],[0,.022]],j%3?chalk:mint,polished)
   }
   function prep(x,y,z){
      slab(x,y,z,1.188,.057,.558,.077,oak,walnut);
      const h=y+.057;
      // A forged blade with a riveted handle, under a tray of halved citrus.
      box(x+.121,h+.008,z+.113,.347,.014,.106,metal,polished);
      m.face([x-.047,h+.014,z+.065],[x-.176,h+.014,z+.065],[x-.106,h+.014,z+.152],[x-.047,h+.014,z+.166],metal,polished);
      box(x+.391,h+.019,z+.089,.209,.038,.056,espresso,walnut);
      for(let i=0;i<3;i++)rod(x+.337+.058*i,h+.038,z+.089,.003,.007);
      for(let k of both){
         const X=x-.296+.136*k,Z=z-.059;
         lathe(X,h,Z,[[.048,0],[.101,.064],[.109,.098],[0,.098]],k>0?leaf:apricot,polished,14);
         drum(X,h+.099,Z,.097,.003,chalk,polished,14);
         for(let i=0;i<8;i++){
            const p=a=>[X+.089*sin(a),h+.102,Z+.089*cos(a)];
            m.face([X,h+.102,Z],p(i*.785),p(i*.785+.346),p(i*.785+.703),k>0?0xb4c758:0xf29e37,polished)
         }
      }
      rod(x+.922,y,z,.158,.233,coral,polished);
      lathe(x+.922,y+.158,z,[[.233,0],[.231,.02],[.156,.066],[0,.079]],metal,polished);
      rod(x+.922,y+.237,z,.041,.055,espresso,walnut);
      for(let k of both)box(x+.922+k*.29,y+.133,z,.124,.034,.106,espresso,walnut);
      plates(x-.936,y,z)
   }
   function pour(x,y,z){
      // Dripper on a slotted bridge and borosilicate server, kettle with a swan neck.
      slab(x,y,z,.811,.043,.532,.064,oak,walnut);
      for(let k of both)rod(x+k*.296,y+.043,z,.416,.026);
      box(x,y+.461,z,.647,.043,.236,brass,bronze);
      lathe(x,y+.483,z,[[.076,0],[.075,.058],[.207,.318],[.196,.318],[.044,.031]],chalk,polished,18);
      lathe(x,y+.043,z,[[.136,0],[.172,.071],[.098,.223],[.103,.296],[.114,.32]],shell,lowE,14);
      lathe(x,y+.058,z,[[.133,0],[.162,.048],[.13,.135],[0,.136]],espresso,polished,14);
      rod(x,y+.317,z,.051,.109,espresso,walnut);
      const X=x+.951;
      lathe(X,y,z,[[.17,0],[.221,.096],[.161,.322],[.134,.335],[.124,.361],[0,.366]],brass,bronze,18);
      rod(X,y+.366,z,.057,.054,espresso,walnut);
      m.pipe([[X-.175,y+.088,z],[X-.306,y+.141,z],[X-.378,y+.356,z],[X-.471,y+.39,z]],.024,brass,bronze,7,11);
      m.pipe([[X+.145,y+.297,z],[X+.359,y+.302,z],[X+.315,y+.088,z],[X+.193,y+.123,z]],.03,espresso,walnut,7,12);
      for(let k of both)cup(x-.872+.188*k,y,z)
   }
   function dough(x,y,z){
      slab(x,y,z,1.65,.039,.746,.08,oak,walnut);
      const H=y+.039;
      m.bulb(x-.196,H+.076,z,.274,.081,.224,0xf0d1a2,linen);
      stick([x-.696,H+.093,z+.238],[x+.414,H+.093,z+.238],.028,espresso,walnut,7);
      stick([x-.472,H+.093,z+.238],[x+.188,H+.093,z+.238],.092,timber,walnut,12);
      for(let i=0;i<3;i++)m.bulb(x+.482,H+.065,z+(i-1)*.215,.086,.066,.088,0xf9deab,linen);
      lathe(x+1.206,y,z,[[.104,0],[.207,.097],[.249,.244],[.229,.24],[.115,.056],[0,.056]],trim);
      rod(x+1.206,y+.141,z,.032,.203,chalk,linen);plates(x-1.174,y,z,3)
   }
   function papers(x,y,z,mail=false){
      box(x,y+.023,z,.722,.046,.44,trim,linen);
      for(let k of both){
         const X=x+.173*k;
         box(X,y+.052,z,.328,.016,.404,chalk,linen);
         for(let j=0;j<6;j++)box(X,y+.061,z-.086+j*.039,.217-.021*(j%3),.002,.004,0x7e9691,polished);
         if(mail){
            box(X+.082,y+.062,z-.148,.052,.005,.069,coral,linen);box(X+.082,y+.065,z-.148,.041,.004,.055,sand,linen)
         }
      }
      stick([x+.034,y+.075,z+.164],[x+.354,y+.075,z+.15],.012,ink,polished,7);
      stick([x+.324,y+.075,z+.151],[x+.383,y+.075,z+.148],.014,brass,bronze,7)
   }
   function parcel(x,y,z){
      // Mitred wrapping, crossing silk ribbons, a bow and a folded gift tag.
      for(let i=0;i<2;i++){
         const X=x-.68+.824*i,h=i?.212:.333;
         box(X,y+h*.5,z,.628,h,.451,i?0xe5caa5:trim,linen);
         box(X,y+h-.038,z,.647,.079,.466,i?0xf5e1bc:pine,linen);
         for(let k of both){
            box(X,y+h*.5,z+.235*k,.066,h,.008,apricot,linen);
            box(X+.328*k,y+h*.5,z,.008,h,.066,apricot,linen);
            m.pipe([[X,y+h+.022,z],[X+.17*k,y+h+.091,z],[X+.154*k,y+h+.158,z-.05],[X,y+h+.025,z]],.022,apricot,linen,5,10)
         }
         box(X,y+h+.003,z,.066,.008,.479,apricot,linen);
         box(X,y+h+.012,z,.665,.009,.066,apricot,linen);
         box(X+.156,y+h+.011,z+.128,.135,.008,.082,chalk,linen,0,[0,.25,0])
      }
      for(let i=0;i<3;i++)stick([x+.673+i*.147,y+.068,z-.317],[x+.673+i*.147,y+.068,z+.312],.068,[sand,coral,pine][i],linen,10);
      vase(x+1.43,y,z,.81)
   }
   function basin(x,y,z){
      lathe(x,y,z,[[.146,0],[.294,.062],[.372,.203],[.351,.21],[.281,.099],[.086,.051],[0,.051]],chalk,stone,20);
      rod(x,y+.052,z,.006,.056,metal,polished);
      m.pipe([[x,y,z-.44],[x,y+.451,z-.44],[x,y+.496,z-.244],[x,y+.398,z-.175]],.026,brass,bronze,7,11);
      for(let k of both){rod(x+k*.164,y,z-.45,.11,.031);box(x+k*.164,y+.112,z-.45,.108,.022,.044,metal,polished)}
   }
   function mosaic(x,y,z){
      box(x,y+.028,z,1.215,.056,.861,sand,stone);
      for(let i=0;i<8;i++)for(let j=0;j<5;j++){
         const a=i*.127-.44,v=j*.132-.265;
         box(x+a,y+.081,z+v,.119,.05,.124,[lagoon,pearl,coral,navy][Math.floor(4*hash(i,j))],tile)
      }
      for(let k of both){
         lathe(x+.995*k,y,z,[[.109,0],[.179,.106],[.171,.122],[.146,.097],[0,.059]],oak,walnut);
         for(let i=0;i<5;i++)box(x+.995*k+.057*cos(i*2.4),y+.117+i*.009,z+.061*sin(i*2.4),.079,.035,.073,i%2?lagoon:coral,tile,0,[0,i,0])
      }
   }
   function yacht(x,y,z,s=1){
      const p=(u,v,a=0)=>[x+s*u,y+s*v,z+s*a];
      box(x,y+.037*s,z,1.112*s,.074*s,.372*s,espresso,walnut);
      for(let k of both){
         rod(x+k*.318*s,y+.074*s,z,.111*s,.021);
         m.face(p(-.416,.157,.074*k),p(.41,.157,.074*k),p(.61,.322,.139*k),p(-.55,.309,.139*k),trim,polished);
         stick(p(-.542,.308,.14*k),p(.603,.322,.14*k),.013,oak,walnut,6)
      }
      box(x,y+.307*s,z,1.092*s,.032*s,.261*s,oak,walnut);
      stick(p(0,.303),p(0,1.195),.018,brass,bronze,6);
      for(let i=0;i<7;i++){
         const a=i/7,c=(i+1)/7,F=(t,k)=>p(k*(.027+.427*t),1.107-t*.723,.105*sin(t*PI));
         for(let k of both)m.face(p(k*.027,1.107-a*.723),F(a,k),F(c,k),p(k*.027,1.107-c*.723),i===5&&k<0?coral:k>0?chalk:sand,linen)
      }
   }
   function casework(x,y,z,tall){
      const h=tall?.701:.532;
      for(let k of both){
         stick([x+k*.219,y+.061,z-.123],[x+k*.219,y+.061,z+.168],.056,ink,polished,8);
         rod(x+k*.127,y+h+.113,z-.093,.223,.019,metal,polished);
         box(x+k*.182,y+h*.5+.117,z+.184,.043,h-.036,.016,espresso,walnut)
      }
      box(x,y+.116+h*.5,z,.584,h,.354,tall?trim:apricot,linen,.059);
      box(x,y+h+.354,z-.093,.333,.046,.067,espresso,walnut);
      box(x,y+h-.007,z+.185,.152,.045,.018,brass,bronze)
   }
   function cubbies(x,z,w,h,t,base=0){
      const rows=t==='locker'?2:3,cols=t==='vault'?4:3;
      const a=w/cols,c=(h-.098)/rows;
      if(!detail){
         box(x,base+h*.5,z-.433,w,h,.782,ink,walnut);
         for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
            const X=x+(i-(cols-1)*.5)*a,Y=base+.049+(j+.5)*c;
            box(X,Y,z-.04,a-.019,c-.022,.047,t==='vault'?metal:oak,t==='vault'?polished:walnut)
         }
      }else{
         for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
            const X=x+(i-(cols-1)*.5)*a,Y=base+.049+(j+.5)*c;
            if(t==='sort'){
               box(X,Y+.11,z,.55*a,.056,.039,ink,polished);
               box(X,Y+.155,z,.61*a,.026,.081,brass,bronze)
            }else{
               box(X+a*.28,Y,z,.062,c*.264,.054,espresso,walnut);
               stick([X-a*.236,Y,z-.018],[X-a*.236,Y,z+.038],.048,brass,bronze,10);
               box(X-a*.236,Y,z+.039,.013,.05,.009,ink,polished)
            }
         }
      }
   }
   // Raised lintel with a curved intrados, continuous gilt reveal and lit inner lip.
   function arch(x,z,w,spring,rise,c){
      const n=18;
      for(let i=0;i<n;i++){
         function point(j,depth,r=0,top=false){
            const a=j*PI/n;
            return [x+(w/2+r)*cos(a),top?3.621:spring+(rise+r)*sin(a),z+depth]
         }
         if(detail){
            m.face(point(i,.012),point(i+1,.012),point(i+1,.012,.042),point(i,.012,.042),brass,bronze);
            m.face(point(i,-.067,.005),point(i+1,-.067,.005),point(i+1,-.107,.005),point(i,-.107,.005),chalk,lit)
         }else{
            m.face(point(i,0),point(i+1,0),point(i+1,0,0,true),point(i,0,0,true),c,stone);
            m.face(point(i,0),point(i,-.719),point(i+1,-.719),point(i+1,0),oak,walnut)
         }
      }
   }
   function bay(t,i){
     const x=backX[i],z=-5.205;
     if(!detail){
        box(x,1.808,-6.702,2.5,3.616,1.27,oak,walnut);
        for(let k of both)box(x+k*1.196,1.81,-5.65,.107,3.62,.89,chalk,stone);
        box(x,1.654,-6.043,2.287,3.246,.077,typeof t==='string'?trim:0xf3dfbc,tile);
        box(x,.431,-5.616,2.325,.836,.786,timber,walnut);
        box(x,.069,-5.664,2.31,.138,.689,espresso,walnut)
     }else{
        for(let k of both){
           box(x+k*.571,.46,-5.214,1.123,.718,.041,oak,walnut);
           box(x+k*.09,.569,-5.179,.041,.219,.036,brass,bronze);
           box(x+k*1.155,1.717,-5.186,.039,1.749,.019,brass,bronze)
        }
     }
     const institutional=['bank','post','luggage','pharmacy','visitor','pier','market'].includes(r);
     if(!institutional){
        arch(x,z,2.286,2.592,r==='mall'||r==='florist'?.591:.851,chalk)
     }else if(!detail){
        box(x,3.456,-5.624,2.3,.328,.844,oak,walnut);
        box(x,3.283,-5.631,2.19,.022,.062,chalk,lit);
        for(let k of both)box(x+k*1.105,2.01,-5.317,.053,2.59,.071,brass,bronze)
     }
     const retail=typeof t!=='string',name=retail?t[0]:({chart:'河畔导览',vault:i?'账户服务':'日常存取',sort:'邮务分拣',locker:'行李寄存',porter:'领取行李'})[t];
     if(detail){
        box(x,2.868,-5.963,1.691,.442,.079,trim,polished);
        print(g,name+i,x,2.868,-5.918,1.626,.421,lettering(name,i?'0 2     /     R I V E R':'0 1     /     R I V E R'))
     }
     for(let y of retail?backY:[backY[0]]){
        if(!detail)box(x,y-.046,-5.61,2.293,.092,.82,chalk,stone);
        else{
           box(x,y-.088,-5.193,2.27,.016,.019,brass,bronze);
           box(x,y-.104,-5.296,2.227,.019,.033,chalk,lit)
        }
     }
     if(retail)return;
     if(t==='chart'&&detail){
        print(g,'航道',x,1.819,-5.993,1.978,1.555,routeMap)
     }else if(t==='porter'&&detail){
        for(let k of both)casework(x+.48*k,.94,-5.54,k>0)
     }else if(t==='sort'||t==='vault'||t==='locker'){
        cubbies(x,-5.21,2.196,1.617,t,.94)
     }
   }
   function workroom(){
      const x=-5.21;
      if(r==='art'){
         if(!detail){
            box(x,2.213,-4.34,4.159,4.48,.471,ink,polished);
            box(x,2.47,-4.09,3.448,3.448,.046,brass,bronze);
            for(let k of both)pendant(x+k*2.674,-3.261,3.59);
            table(x,-7.912,5.414,1.012,1.094,chalk);
            for(let i=-1;i<=1;i++)pendant(x+i*1.692,-7.91,3.24,.792)
         }else{
            for(let i=-1;i<=1;i++){
               const X=x+i*1.692;
               drum(X,1.125,-7.91,.421,.062,espresso,walnut,26);
               lathe(X,1.156,-7.91,[
                  [[.135,0],[.142,.035],[.249,.131],[.263,.35],[.128,.519],[.091,.559],[.086,.738],[.105,.761],[.085,.766],[.057,.719],[.061,.569],[.099,.534],[.213,.334],[.206,.151],[.083,.051],[0,.051]],
                  [[.126,0],[.128,.035],[.201,.055],[.311,.116],[.387,.225],[.386,.254],[.359,.245],[.29,.149],[.171,.078],[0,.077]],
                  [[.166,0],[.177,.047],[.291,.153],[.313,.357],[.293,.489],[.181,.589],[.151,.68],[.178,.723],[.141,.729],[.122,.679],[.151,.604],[.26,.474],[.275,.338],[.237,.167],[.148,.081],[0,.081]]
               ][i+1],[0x419b90,0xb8643e,0xe6dcc4][i+1],polished,32);
               if(i===1)for(let k of both)m.pipe([[X+.235*k,1.694,-7.91],[X+.41*k,1.772,-7.91],[X+.368*k,1.533,-7.91],[X+.284*k,1.502,-7.91]],.03,0xe3d7ba,polished,7,12)
            }
         }
         return
      }
      q.bays.forEach(bay);
      const food=['cafe','restaurant','bakery'].includes(r);
      if(!detail){
         box(x,1.811,-7.326,3.66,3.622,.212,trim,walnut);
         box(x,1.973,-7.179,3.534,2.633,.099,food?0x26585a:chalk,tile);
         box(x,.496,-6.789,3.613,.986,1.234,timber,walnut);
         box(x,1.011,-6.744,3.628,.098,1.21,chalk,stone);
         for(let k of both){
            box(x+k*1.777,1.816,-6.627,.083,3.631,1.04,oak,walnut);
            box(x+k*1.782,2.015,-6.099,.038,1.853,.025,brass,bronze)
         }
         box(x,3.419,-6.568,3.612,.418,1.51,trim,polished);
         box(x,3.652,-6.285,8.792,.105,2.288,oak,walnut);
         box(x,3.206,-5.939,3.48,.034,.081,chalk,lit)
      }else{
         for(let j=-1;j<=1;j++){
            box(x+1.17*j,.527,-6.141,1.149,.829,.08,oak,walnut);
            box(x+1.17*j,.812,-6.086,.476,.038,.052,brass,bronze)
         }
         if(food){
            if(r==='restaurant'){
                cellar(x,2.231,-6.823);
                print(g,'晴川鱼群',x,1.638,-7.118,3.346,.865,shoal)
            }else teaShelf(x,2.231,-6.823);
            if(r==='restaurant')prep(x,1.06,-6.583);
            else if(r==='cafe')pour(x,1.06,-6.583);
            else dough(x,1.06,-6.583)
         }else{
            if(r==='pier'||r==='visitor'){papers(x-.633,1.06,-6.52);vase(x+.666,1.06,-6.562,.806)}
            else if(r==='mall'||r==='florist')parcel(x,1.06,-6.574);
            else if(r==='pharmacy'||r==='wellness'){
               basin(x-.473,1.06,-6.561);vase(x+.677,1.06,-6.56)
            }else if(r==='market')prep(x,1.06,-6.63);
            else if(r==='luggage')casework(x,1.06,-6.653,true);
            else {papers(x-.487,1.06,-6.545,r==='post');vase(x+.68,1.06,-6.652,.88)}
            if(r==='luggage')print(g,'横幅航道',x,2.131,-7.116,3.328,1.976,routeMap);
            else if(r==='florist')print(g,'蓝藤花谱',x,2.131,-7.116,3.328,1.976,botanical);
            else if(r==='bank'||r==='pier'||r==='post'||q.plan[1]==='textile')print(g,'暮桥',x,2.131,-7.116,3.328,1.976,estuary(1));
            else print(g,'栖鹭',x,2.131,-7.116,3.328,1.976,estuary(0))
         }
         print(g,b.id+q.j+'题签',x,3.415,-5.801,3.371,.384,lettering(b.name+'   ·   '+title,(q.j+1)+' F     /     '+b.en))
      }
   }
   function front(){
      if(r==='art')return;
      const x=-5.21,z=-2.063;
      if(!detail){
          slab(x,.018,z,6.199,.172,1.07,.201,espresso,walnut);
          slab(x,.162,z,6.384,.908,1.193,.286,trim,polished);
          slab(x,1.06,z,6.592,.139,1.342,.247,chalk,stone);
          box(x,1.023,z+.609,5.851,.037,.041,chalk,lit);
          for(let k of both)pendant(x+k*2.661,z,2.989,.92)
      }else{
          if(['bank','luggage','pharmacy','post','visitor','pier'].includes(r)){
             for(let k of both){
                box(x+k*2.161,.579,z+.613,1.487,.767,.046,oak,walnut);
                for(let j=-4;j<=4;j++)box(x+k*2.161+j*.154,.579,z+.639,.019,.767,.017,brass,bronze)
             }
             print(g,b.id+q.j+'服务',x,.592,z+.609,2.26,.539,lettering(title,b.en,true))
          }else if(r==='mall'||r==='florist'||r==='wellness'){
             for(let j=-14;j<=14;j++)rod(x+j*.197,.192,z+.6,.797,.087,j%4?oak:timber,walnut);
             box(x,.221,z+.69,5.719,.057,.034,brass,bronze)
          }else for(let j=-19;j<=19;j++)box(x+j*.149,.578,z+.601,.039,.769,.047,j%5?oak:brass,j%5?walnut:bronze);
          // Printed ordering folio faces the guest, with prices from civicSpec.
          const X=-3.061,Y=1.629,Z=-1.999,tilt=-.183;
          box(X,1.222,Z,.818,.046,.416,espresso,walnut);
          box(X,Y,Z,.687,.819,.061,brass,bronze,0,[tilt,0,0]);
          print(g,b.id+q.j+'价目',X,Y-.036*sin(tilt),Z+.036*cos(tilt),.612,.766,tariff(q),tilt);
          if(!q.shop){
            if(r==='pier'||r==='visitor')yacht(x-.403,1.199,z,.99);
            else if(r==='wellness')basin(x-.62,1.199,z);
            else {papers(x-.694,1.199,z,r==='post');cup(x+.287,1.199,z)}
          }
          vase(-7.988,1.199,-2.187,.778)
      }
   }
   function ceiling(){
      const origin=-5.21;
      if(detail)return;
      // Open baffles keep the river frontage bright even on the lower floors.
      for(let j=0;j<16;j++){
         const x=origin+(j-7.5)*.615;
         box(x,4.653,-4.305,.243,.255,7.316,oak,walnut);
         if(j%3===0)box(x,4.515,-4.305,.047,.021,6.863,chalk,lit)
      }
      for(let k of both)box(origin,4.917,-4.247+k*2.593,9.784,.298,.124,ink,polished);
      for(let k of both)box(1.982*k,.006,1.157,.045,.009,12.57,brass,bronze);
      box(6.131,3.571,-5.625,2.474,.689,.071,trim,polished)
   }
   zones();
   if(!roof){
      ceiling();workroom();front();
      if(detail)print(g,b.id+q.j+'梯厅',6.131,3.571,-5.58,2.402,.616,lettering((q.j+1)+'F　'+title,b.name+'     /     '+services[r],true))
   }
 }

 function record(name,id,pts,y=A){
    walks.push({id,name,points:pts.map(([x,z])=>[x,z,y])})
 }
 const sectors=new Map();
 function sector(id,x,z){
   const key=id+'';
   if(!sectors.has(key)){
      const near=group('玻璃湾 · 街坊 '+key,root),far=group('玻璃湾 · 轮廓 '+key,root);
      const q={near,far,m:model(far,false),x,z};
      sectors.set(key,q)
   }
   return sectors.get(key)
 }
 function distant(b,profile,y,n){
    const m=b.area.m,{w,d,x,r}=profile;
    const v=shape(x,0,w,d,r,2),world=(p,h)=>xyz(b,p[0],h,p[1]);
    for(let j=0;j<v.length;j++){
      const a=v[j],c=v[(j+1)%v.length];
      const belt=(h0,h1,col)=>m.face(world(a,h0),world(c,h0),world(c,h1),world(a,h1),col,farMat);
      belt(y,y+H-.642,j%3?b.hue:sea);belt(y+H-.642,y+H,n%3?shell:metal);
      if(n===b.floors-1)m.face(world(a,y+H),world(c,y+H),xyz(b,0,y+H,0),xyz(b,0,y+H,0),pearl,farMat)
    }
 }
 function liftFrame(m,x,y,z,h){
    m.panel(x,y+h*.5,z,3.526,h,2.757,navy,polished);
    for(let k of both){
      m.panel(x+.543*k,y+1.412,z+1.399,1.058,2.799,.046,metal,polished);
      m.panel(x+1.139*k,y+1.461,z+1.47,.089,2.918,.135,bronzeTint,bronze);
      m.panel(x+.99*k,y+1.394,z+1.443,.021,2.648,.029,pearl,lit)
    }
    m.panel(x,y+2.968,z+1.469,2.361,.161,.156,bronzeTint,bronze);
    m.panel(x+1.423,y+1.317,z+1.449,.238,.516,.083,bronzeTint,bronze);
    m.panel(x+1.422,y+1.358,z+1.493,.137,.077,.016,shell,lit)
 }
 function build(lot,area,x,z,s,id,name,en,type,floors,w,d,hue,roles){
   const bounds=Canal10.reserves[lot],a=s*PI/2,b={lot,area,x,z,s,a,id:'canalCity'+id,name,en,type,w,d,hue,floors,program:rooms[id],levels:[],bounds};
   b.node=group(name,area.near,x,0,z,a);b.fine=visibility(group(name+' · 骑楼细节',b.node),x,6,z,95);
   const m=model(b.node),n=model(b.fine,false);
   setFrame(x,z,a/rad);
   for(let j=0;j<=floors;j++){
     const y=B+j*H,roof=j===floors,t=outline(b,roof?j-1:j);
     if(roof)m.panel(t.x,y-.161,0,t.w+.743,.311,t.d+.711,pearl,tile);
     else round(m,t.x,y-.293,0,t.w+1.218,t.d+1.273,.288,t.r+.294,pearl,tile,3);
     R8.floor(t.x,0,t.w+.769,t.d+.796,y,.298);
     if(roof)crown(b,m,y,t);
     else{
       frontage(b,m,j,y,t);
       distant(b,t,y,j);
       const band=(j%2?.72:.83);
       for(let k of both){
          const u=k*(t.w*.5-t.r-.456)+t.x;
          m.panel(u,y+H-.639,t.d*.5+.04,3.93,.067,.041,0xffddaf,beacons);
          light(xyz(b,u,y+H-.525,t.d*.5+.17),band)
       }
     }
     liftFrame(m,6.131,y,-7.034,roof?3.658:H-.179);
     const role=roof?'view':roles[j%roles.length];
     const level={j,y,role,b,node:null,last:0};
     b.levels.push(level);register(b,level)
   }
   canopy(b,m);
   const start=d*.5+.559,end=abs((s>0?bounds[1]-.117:bounds[0]+.117)-x);
   walkway(m,0,(end+start)/2,6.283,end-start,0xd7d0bf);
   for(let k of both){
      n.panel(k*2.91,A+.009,(end+start)/2,.047,.018,end-start,bronzeTint,bronze);
      n.panel(k*2.724,A+.008,(end+start)/2,.121,.011,end-start,pearl,tile);
      const v=start+6.111;
      m.panel(k*6.837,A+.214,v,5.962,.538,1.638,porcelain,stone);
      m.panel(k*6.836,A+.537,v,5.591,.113,1.318,leaf);
      wall(k*6.837,v,5.964,1.638,base,.704,'planter');
      for(let i=0;i<13;i++){
         const u=k*6.833+(i-6)*.41;
         n.panel(u,A+.613,v,.286,.167,1.171,i%3?leaf:0x7b9661)
      }
   }
   for(let j=1;j<(end-start)/1.568;j++)n.panel(0,A+.006,start+j*1.568,5.839,.011,.017,grain10,tile);
   const [u,v]=xz(b,0,start+3.135);
   b.entry={x:u,z:v,y:A};
   const desc=services[roles[0]]+' · '+floors+' 层室内与屋顶花园。电梯在进门后的右后方。';
   Trips.point(b.id,name,u,A,v,-a,-.043,desc,4.527);
   b.menu=()=>Trips.pick(name,desc,[
      ['一层 · '+services[roles[0]],'从大门进入，在左侧服务台互动。',b.levels[0].shop?
       ()=>toast('进门后向左，靠近柜台上的价签即可挑选。'):b.levels[0].use],
      ['楼层指南',b.levels.map(q=>(q.j+1)+'F '+services[q.role]).join('　'),()=>toast('走到右后方门厅，按互动键选楼层。',3.41)],
      ['临河漫步','在大地图标出最近的公园',()=>navigateTo(z< -303?'canalJade':z< -157?'canalWind':'canalLake')]
   ]);
   active(u,A,v,2.246,name+' · 楼层导览',b.menu);
   Trips.shortcuts[b.id]=b.menu;
   record(name,b.id,[xz(b,0,end-.188),[u,v]]);
   const roof=b.levels.at(-1);
   for(let k of both){
     pots(n,k*6.632,roof.y,-2.546,.434);
     wall(k*6.632,-2.546,.818,.814,roof.y,.953,'pot')
   }
   canopyAt(x,z,hypot(w,d)*.53,B+H*floors,B+H*floors+4.977);
   m.end();n.end();setFrame();
   for(let j of both){
     let [px,pz]=xz(b,4.437*j,end-2.316);
     posts(modelAt(b),px,pz,base);
     const [gx,gz]=xz(b,j*9.632,end-5.392);
     tree(gx,gz,7.551+hash(x,z)*2,j+1)
   }
   sites.push(b)
 }
 const grain10=0x9d8b72;
 function modelAt(b){return b.area.props||(b.area.props=model(b.area.near,false))}
 const north=sector(0,928,-311),south=sector(1,898,-153),east=sector(2,1262,-314),delta=sector(3,1254,-147);
 build(0,north,894,-347,1,'Tiles','水纹艺术馆','R I V E R    /    M O S A I C',2,2,29.41,21.71,sea,['art','mall']);
 build(1,north,895,-268,1,'Cafe','浅青烘焙社','M I S T    /    B A K E R Y',3,3,28.811,20.37,lagoon,['bakery','cafe','restaurant']);
 build(1,south,895,-204,1,'Trust','青岚金融中心','R I V E R    /    E X C H A N G E',0,9,28.22,21.41,navy,['bank','post','mall','cafe','visitor']);
 build(2,south,894,-112,1,'Bloom','蓝藤花房','B L O O M    /    B O T A N I C',1,2,29.677,21.826,marine,['florist','cafe']);
 build(3,north,991,-263,-1,'Marina','曲水船社','J A D E    /    M A R I N A',4,2,29.67,20.923,marine,['pier','visitor']);
 build(4,east,1258,-344,-1,'Bistro','月弧餐厅','A R C    /    D I N I N G',3,4,30.573,21.812,sea,['restaurant','cafe','bakery']);
 build(5,east,1263,-268,-1,'Sky','晴川云廊','A Z U R E    /    S K Y   C O U R T',1,13,29.889,23.638,navy,['mall','florist','cafe','restaurant','visitor','wellness']);
 build(5,delta,1256,-203,-1,'Market','桥南生活馆','R E E D    /    M A R K E T',4,4,27.664,20.936,lagoon,['market','pharmacy','post','luggage']);
 build(6,delta,1251,-114,-1,'Spa','鹭影水疗馆','E G R E T    /    S P A',2,3,30.117,21.131,sea,['wellness','cafe','florist']);


 // Open courtyards stay between the towers. The same initial velocities are
 // used for all drops of a jet, with a staggered phase and ballistic fall.
 function fountain(area,x,z,s,id,name){
    const m=modelAt({area}),radius=5.277;
    walkway(m,x,z,24.21,18.811,pearl);
    for(let j=0;j<9;j++)m.panel(x,A+.006,z+(j-4)*2.1,24.03,.012,.027,metal,polished);
    m.disc(x,A+.188,z,radius,.371,porcelain,stone,56);
    m.disc(x,A+.389,z,radius-.171,.033,marine,polished,56);
    m.hoop(x,A+.418,z,radius-.107,.117,shell,stone,'y',51);
    for(let i=0;i<24;i++){
       const a=i*TAU/24;wall(x+5.197*cos(a),z+5.197*sin(a),.223,1.429,A,.51,'pool',-a);
       if(!(i%4))light([x+5.117*cos(a),A+.414,z+5.117*sin(a)],.671)
    }
    for(let k of both){
       tree(x+k*8.593,z-6.73,7.62,1);tree(x+k*8.593,z+6.73,8.38,2);
       posts(m,x+10.92*k,z+5.453,A)
    }
    const starts=[],phase=[];
    for(let j=0;j<13;j++){
       const a=j*TAU/12,r=j?3.487:.043;
       const u=x+cos(a)*r,v=z+sin(a)*r;
       m.disc(u,2.164,v,.166,.157,brassTint,bronze,12);
       for(let k=0;k<46;k++){
          starts.push(u,2.189,v);phase.push(k/46,a,hash(j,k),j===0?1:0)
       }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(starts,3));geo.setAttribute('spray',new T.Float32BufferAttribute(phase,4));
    const uniforms={clock:{value:0},strength:{value:1},colour:{value:new T.Color(0x7fe1ff)},dusk:nightMix};
    const water=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`attribute vec4 spray;uniform float clock,strength;varying float fogRC;
       void main(){
        float j=spray.y,t=fract(clock*(.589-.249*spray.w)+spray.x);
        float high=(2.83+.533*sin(j*3.+clock*2.521)+2.37*spray.w)*strength;
        vec3 start=position;float a=j+(spray.z-.5)*.173;
        start.xz-=vec2(cos(a),sin(a))*t*(2.916-spray.w*1.84);
        start.y+=4.*high*t*(1.-t);start.x+=t*t*(spray.z-.5)*.548;
        vec4 mv=modelViewMatrix*vec4(start,1.);gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp((72.+27.*spray.z)/max(1.,-mv.z),1.,10.);
        fogRC=.317+.361*(1.-t);
       }`,
      fragmentShader:`varying float fogRC;uniform vec3 colour;uniform float dusk;
       void main(){float a=1.-smoothstep(.01,.5,length(gl_PointCoord-.5));
         gl_FragColor=vec4(mix(vec3(.57,.886,.99),colour,.314+.619*dusk),a*fogRC);}
      `});
    const drops=new T.Points(geo,water);
    drops.boundingSphere=new T.Sphere(new V(x,5.81,z),10.869);
    drops.frustumCulled=false;
    visibility(drops,x,4,z,107);area.near.add(drops);
    const features={x,z,id,uniforms,mode:0,power:1,clock:0};
    squares.push(features);
    function play(){
       const s1={kind:'riverJets',title:name+' · 调节泉阵'};
       const tones=[0x7ddbff,0xff9749,0xd591fd];
       s1.buttons=[['KeyA','降低水柱',()=>features.power=max(0,features.power-1)],
         ['KeyD','升高水柱',()=>features.power=min(2,features.power+1)],
         ['KeyC','换灯色',()=>{features.mode=(features.mode+1)%3;uniforms.colour.value.setHex(tones[features.mode])}],
         ['KeyF','拍照',()=>Trips.snapshot(name)],['KeyE','离开',()=>Trips.leave(true),'main']];
       s1.tick=()=>Trips.status(['轻涌','起浪','高喷'][features.power]+'　·　'+['月白','琥珀','丁香'][features.mode],'选一组灯光和水柱高度，拖动环顾。');
       s1.lens=()=>{const a=1.571*s+s1.pan;
          Trips.gaze(new V(x+sin(a)*11.04,5.073+s1.tilt*2.06,z+cos(a)*11.04),new V(x,4.311,z),64)};
       return Trips.begin(s1)
    }
    const u=x+7.396*s;
    Trips.point(id,name,u,A,z,-s*PI/2,.119,'调节水柱与灯色，拍下滨河天际线。',3.78);
    active(u,A,z,2.29,name+' · 调节喷泉',play);Trips.shortcuts[id]=play;
    record(name,id,[[x-10.92,z+7.968],[x+10.92,z+7.968]])
 }
 const brassTint=0x98745b;
 fountain(south,905,-236,1,'canalCityWave','曲玉水广场');
 fountain(delta,1242,-235,-1,'canalCitySpray','银帆泉庭');
 // Shaded walking galleries on the smaller plots, not additional high-rise infill.
 function promenade(area,lot,title,id,alongX,supply=false){
   const [l,r,f,h]=Canal10.reserves[lot],x=(l+r)*.5,z=(f+h)*.5;
   const W=alongX?r-l:h-f,D=alongX?h-f:r-l;
   const m=modelAt({area});
   const p=(u,v)=>alongX?[x+u,z+v]:[x+v,z+u];
   walkway(m,x,z,alongX?W-.633:5.621,alongX?5.621:W-.633,0xd9d4c7);
   for(let k of both){
      const [u,v]=p(0,2.437*k);
      m.panel(u,A+.017,v,alongX?W-.723:.056,.023,alongX?.056:W-.723,bronzeTint,bronze);
      for(let j=-W*.5+3.76;j<W*.5-1.66;j+=12.347){
        const [a,b]=p(j,k*(D*.5-2.174));
        tree(a,b,6.16+hash(j,x)*1.586,j>0?2:3)
      }
   }
   for(let i=-W*.5+4.67;i<W*.5-1.68;i+=17.659){
     const [a,b]=p(i,2.571);posts(m,a,b,A,3.51)
   }
   for(let k of both){
     let [a,b]=p(k*3.588,-2.431);
     m.disc(a,A+1.695,b,.114,3.391,marine,polished,11);
     wall(a,b,.234,.234,A,3.441,'column');
     m.panel(a,A+3.313,b,alongX?.154:3.634,.167,alongX?3.637:.154,bronzeTint,bronze)
   }
   for(let i=-8;i<=8;i++){
     const [a,b]=p(i*.467,-1.871);m.panel(a,A+3.449,b,alongX?.286:4.491,.122,alongX?4.491:.286,timber,walnut)
   }
   wall(...p(0,-1.871),alongX?7.838:4.491,alongX?4.491:7.838,A+3.24,.376,'roof');
   const [X,Z]=p(0,-1.874);
   m.panel(X,A+.333,Z,alongX?4.59:.834,.659,alongX?.834:4.59,porcelain,stone);
   m.panel(X,A+.677,Z,alongX?4.606:.869,.107,alongX?.869:4.606,timber,walnut);
   wall(X,Z,alongX?4.61:.875,alongX?.875:4.61,A,.747,'seat');
   const [a,b]=p(0,.218);
   if(supply){
     // Integrated bottle filler occupies only the back of the stone seat.
     const x=X,z=Z-.053;
     m.disc(x,A+.831,z,.248,.205,porcelain,stone,20);
     spin(m,x,A+.932,z,[[.183,0],[.281,.061],[.347,.176],[.31,.184],[.238,.102],[.074,.064],[0,.064]],pearl,polished,24);
     m.disc(x,A+1.001,z,.073,.01,shade,polished,12);
     m.pipe([[x,A+.728,z-.302],[x,A+1.364,z-.302],[x,A+1.514,z-.206],[x,A+1.513,z],[x,A+1.347,z]],.038,metal,polished,9,16);
     m.disc(x,A+1.348,z,.056,.039,lagoon,polished,12);
     wall(x,z,.729,.737,A+.678,.89,'fixture');
     active(a,A,b,2.147,title+' · 补水',()=>Life9.service('refill'))
   }
   else active(a,A,b,2.148,title+' · 在廊下小憩',()=>{
     const eyes=new V(X,A+1.553,Z),s={kind:'riverWalk',title};
     s.lens=()=>Trips.camera(eyes.x,eyes.y,eyes.z,(alongX?PI:PI*.5)+s.pan,-.086+s.tilt,64);
     s.buttons=[['KeyF','留影',()=>Trips.snapshot(title)],['KeyE','起身',()=>Trips.leave(true),'main']];
     Trips.begin(s)
   });
   record(title,id,[p(2.37-W*.5,.261),p(W*.5-2.37,.261)])
 }
 promenade(north,10,'月弧林廊','canalCityTiles',true);
 promenade(east,7,'月弧听水席','canalJade',true);
 promenade(east,8,'东街饮水亭','canalCityBistro',true,true);
 promenade(east,9,'晴川东街步廊','canalCitySky',false);
 promenade(delta,11,'听风榕廊','canalWind',false);
 // Promenades to the public sidewalks stay open at both ends.
 for(let [area,x,z1,z2,key] of [[south,923,-288.8,-177.5,'canalCityWave'],[delta,1222.327,-288.8,-180.3,'canalCitySpray']]){
    const m=modelAt({area});
    m.panel(x,A-.082,(z1+z2)*.5,3.846,.142,z2-z1,pearl,stone);
    R8.floor(x,(z1+z2)*.5,3.846,z2-z1,A-.011,.142);
    record('河畔步行街',key,[[x,z1],[x,z2]],A-.011)
 }
 for(let q of sectors.values()){q.m.end();q.props?.end()}
 green.finish();
 // The structural furniture can be seen from the street. Generate table
 // settings, paper, stems and tools only for the observer's current room.
 function furnish(b,q,close){
   if(!q.node){
      const g=group('晴川 · '+b.name+' '+(q.j+1)+'F',b.node,0,q.y,0);
      const m=model(g,false);fixtures(q,b,m,false);m.end();q.node=g
   }
   if(close){
      if(!q.close){
         q.close=group(q.plan[0]+' · 细部',q.node);
         const m=model(q.close,false);fixtures(q,b,m,true);m.end()
      }
      q.focus=turn
   }
   q.last=turn;waiting.delete(q);waiting.set(q,q.node)
 }
 function recycle(g){
   g.parent.remove(g);
   g.traverse(o=>{
      if(!o.isMesh)return;
      o.geometry.dispose();
      if(o.userData.riverPrint)o.material.dispose()
   })
 }
 let turn=0;
 detailCallbacks.push(camera=>{
   const eye=camera.position;
   turn++;
   lit.emissiveIntensity=.146+nightMix.value*1.636;
   beacons.emissiveIntensity=.041+nightMix.value*1.832;
   root.visible=!game.subsea()&&abs(eye.x-1100)<1418&&abs(eye.z+236)<1366;
   if(!root.visible){if(waiting.size)releaseCold();return}
   for(let q of sectors.values()){
      const distance=hypot(q.x-eye.x,q.z-eye.z);
      q.near.visible=distance<307;q.far.visible=!q.near.visible&&distance<1296
   }
   for(let b of sites){
     const d=hypot(b.x-eye.x,b.z-eye.z);
     if(d<58&&b.area.near.visible){
        const i=clamp(Math.floor((eye.y-B)/H),0,b.floors);
        for(let j=max(0,i-1);j<=min(i+1,b.floors);j++){
          const q=b.levels[j];if(abs(q.y+2-eye.y)>8.9)continue;
          furnish(b,q,j===i&&d<27)
        }
     }
   }
   releaseCold()
 });
 function releaseCold(){
   for(let [q,g] of waiting){
      g.visible=q.last===turn;
      if(q.close){
         q.close.visible=q.focus===turn;
         if(!q.close.visible&&turn-q.focus>24){recycle(q.close);q.close=null}
      }
      if(!g.visible&&(waiting.size>6||turn-q.last>73)){
         recycle(g);waiting.delete(q);q.node=null;q.close=null
      }
   }
 }
 game.tick((t,dt)=>{
   for(let s of squares){
     const u=s.uniforms;
     u.clock.value=t;
     u.strength.value=L(u.strength.value,[.511,1,1.517][s.power],1-Math.exp(-3.717*(dt||0)))
   }
 });
 frame.copy(saved);
 return {root,sites,walks,activities,squares,pictures,get cached(){return waiting.size}}
})();
