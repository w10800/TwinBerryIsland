// 晴川河 · 玻璃湾。Buildings and street edges use the survey of Canal10.
// Coordinates are absolute metres. Register every floor, fixture and entrance
// before physics. Room decoration is local to the observer and kept in an LRU.
const RiverCity10=(()=>{
 'use strict';
 const saved=frame.clone();setFrame();
 const {model,group,phong,hash,smooth:S,lerp:L,visibility,action,plaque}=R8;
 const {stone,tile,linen,walnut,bronze,lowE,spin,shape,rim,round}=Finish10;
 const root=group('晴川河 · 玻璃湾'),green=landscapeGroup('晴川 · 林荫骑楼');
 const sites=[],walks=[],activities=[],squares=[],pictures=[],garden=[],waiting=new Map();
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
 function look(b,q,seat=false){
   const origin={...P},p=pose(b,seat?4.991:0,q.y,seat?3.137:5.773,PI,-.136);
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
 function stock(b,q){
   const role=q.role,id='riverShop'+b.id+'F'+(q.j+1),keys=rangeByRole[role];
   const [x,z]=xz(b,-5.71,-2.063);
   const goods=keys.map((key,k)=>({key,x:(k-(keys.length-1)/2)*.717,y:1.199,z:.073,tagZ:.35}));
   partial9.shopfront?.register({id,name:b.name+' · '+(q.j+1)+'F '+services[role],x,y:q.y,z,a:b.a,goods});
   if(paid[role])active(...xyz(b,-3.19,q.y,-.298),1.19,b.name+' · '+paid[role],()=>Life9.open('service',role),.41);
   if(role==='market'){
     const key=id+'Pantry',[u,v]=xz(b,-5.21,-6.862);
     partial9.shopfront?.register({id:key,name:b.name+' · 材料架',x:u,y:q.y,z:v,a:b.a,
       goods:['oil','salt','glass','wood'].map((key,k)=>({key,x:-2.858+k*1.906,y:1.5705,z:0,scale:.73,tagZ:.342}))});
     active(...xyz(b,-5.21,q.y,-5.63),3.155,'桥南生活馆 · 材料架',()=>partial9.shopfront?.browse(key),.49)
   }
   q.shop=id;
   return ()=>partial9.shopfront?.browse(id)
 }
 function go(b,q,role){
   if(rangeByRole[role])return stock(b,q);
   if(role==='art')return mural(b,q);
   if(role==='view')return ()=>look(b,q);
   if(role==='pier')return ()=>Trips.pick('晴川游河','从任一艇埠出发。',[['上游艇埠','沿河向北',()=>navigateTo('canalNorth')],['南湾艇埠','沿河向南',()=>navigateTo('canalSouth')]]);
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
    if(roof)return;
    if(role==='art')wall(-5.21,-4.34,4.173,.468,y,4.46,'art');
    else wall(-5.21,-2.063,6.61,1.346,y,1.224,'counter');
    wall(-5.21,-7.42,7.77,.817,y,3.751,'counter');
    wall(-7.772,4.592,3.513,1.095,y,1.133,'seat');
    wall(-7.758,2.607,2.477,1.104,y,.581,'seat');
    wall(4.996,4.416,3.916,.945,y,1.154,'seat');
    wall(7.764,2.046,1.327,1.161,y,.779,'seat');
    active(...xyz(b,4.976,y,3.059),1.687,'靠窗小憩 · '+b.name,()=>look(b,q,true));
 }
 function fixtures(q,b,m){
    const h=q.y,role=q.role,roof=q.j===b.floors;
    const box=(x,y,z,w,a,d,c,t=stone,r=0)=>m.panel(x,h+y,z,w,a,d,c,t,r);
    const stem=(x,y,z,r,a,c,t=bronze,n=10)=>m.disc(x,h+y,z,r,a,c,t,n);
    const lamp=(x,z)=>{
      stem(x,4.344,z,.016,1.413,bronzeTint);stem(x,3.651,z,.194,.12,bronzeTint);
      stem(x,3.574,z,.161,.092,porcelain,lit,15)
    };
    const soft=q.j%2?0x8da5ab:0x37677d;
    function sofa(x,z,w){
      box(x,.278,z,w,.441,.913,timber,walnut,.041);
      for(let k of both){
        box(x+k*w*.237,.537,z,w*.458,.198,.88,sand,linen,.091);
        box(x+k*w*.235,.847,z+.337,w*.47,.634,.235,soft,linen,.103);
        box(x+k*w*.317,.809,z-.021,.67,.519,.19,k<0?mint:bronzeTint,linen,.086)
      }
    }
    if(roof)return;
    sofa(4.996,4.416,3.906);sofa(-7.772,4.592,3.474);
    box(-7.758,.372,2.607,2.423,.336,1.059,pearl,tile,.057);
    box(-7.758,.526,2.607,2.476,.076,1.091,porcelain,stone,.029);
    box(7.764,.368,2.046,1.283,.679,1.046,timber,walnut,.048);
    box(7.764,.734,2.046,1.356,.108,1.144,porcelain,stone,.047);
    pots(m,7.764,h+.787,2.046,.266);
    for(let k of both){
      const x=-7.813+k*.318;
      stem(x,.571,2.611,.143,.028,navy,tile);
      stem(x,.656,2.611,.086,.144,shell,stone);
      stem(x,.731,2.611,.074,.011,timber,walnut)
    }
    for(let i=0;i<3;i++){
      box(-8.505+i*.286,.594+i*.014,2.394,.26,.054,.401,[navy,coral,mint][i],linen)
    }
    for(let k of both)for(let x of [-6.183,4.657])lamp(x,1.782+k*1.222);
    box(-5.21,1.893,-7.42,7.728,3.719,.622,timber,walnut);
    for(let j=0;j<4;j++){
      const H=.731+.793*j;
      box(-5.21,H,-7.014,7.77,.093,.853,sand,walnut);
      box(-5.21,H-.061,-6.661,7.499,.029,.041,shell,lit);
      if(role==='market'&&j===1)continue;
      for(let i=0;i<11;i++){
        const x=-8.448+i*.643,k=hash(i,j+7*q.j);
        const c=[mint,sea,porcelain,coral,bronzeTint,pearl][(i+j+q.j)%6];
        if(role==='cafe'||role==='bakery'||role==='restaurant'){
          stem(x,H+.27,-6.841,.134,.417,c,stone);
          stem(x,H+.513,-6.841,.157,.066,bronzeTint)
        }else if(role==='florist'&&i%3===1)pots(m,x,h+H+.05,-6.856,.171);
        else{
          box(x,H+.114+.116*k,-6.822,.462,.102+.228*k,.316,c,linen);
          box(x,H+.114+.116*k,-6.651,.253,.052,.024,shell,stone)
        }
      }
    }
    for(let i=0;i<5;i++)box(-9.021+i*1.906,1.962,-6.916,.068,3.562,.521,bronzeTint,bronze);
    if(role==='art'){
       box(-5.21,2.213,-4.34,4.159,4.48,.471,navy,polished);
       box(-5.21,2.47,-4.09,3.448,3.448,.046,bronzeTint,bronze)
    }else{
       box(-5.21,.544,-2.063,6.347,1.101,1.26,b.hue,polished);
       box(-5.21,1.112,-2.063,6.601,.174,1.344,porcelain,stone,.042);
       for(let i=0;i<30;i++)box(-8.165+i*.204,.612,-1.416,.036,.833,.054,bronzeTint,bronze);
       box(-5.21,.952,-1.388,6.138,.032,.023,porcelain,lit);
       if(['cafe','bakery','restaurant'].includes(role)){
         box(-3.219,1.642,-2.191,1.36,.873,.609,metal,polished,.067);
         box(-3.219,1.651,-1.858,1.125,.592,.14,night,polished);
         for(let s of both)stem(-3.219+.281*s,1.431,-1.733,.092,.219,porcelain,stone);
       }else{
         box(-3.161,1.481,-2.156,.361,.597,.123,metal,bronze);
         box(-3.161,1.834,-2.097,1.134,.678,.096,night,polished);
         for(let j=0;j<4;j++)box(-3.343,1.704+j*.081,-2.041,.593-j*.093,.037,.01,pearl,lit);
         if(!q.shop)for(let j=0;j<7;j++)box(-7.693+j*.45,1.282,-2.031,.389,.162,.469,j%3?sea:coral,linen)
       }
       pots(m,-8.017,h+1.211,-2.161,.261)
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
   const bounds=Canal10.reserves[lot],a=s*PI/2,b={lot,area,x,z,s,a,id:'canalCity'+id,name,en,type,w,d,hue,floors,levels:[],bounds};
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
   if(supply)active(a,A,b,2.147,title+' · 补水',()=>Life9.service('refill'));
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
 function furnish(b,q){
   if(q.node)return;
   const g=group('晴川 · '+b.name+' '+(q.j+1)+'F',b.node);
   const m=model(g,false);fixtures(q,b,m);m.end();q.node=g;
   waiting.set(q,g)
 }
 let turn=0;
 detailCallbacks.push(camera=>{
   const eye=camera.position;
   turn++;
   lit.emissiveIntensity=.146+nightMix.value*1.636;
   beacons.emissiveIntensity=.041+nightMix.value*1.832;
   root.visible=!game.subsea()&&abs(eye.x-1100)<1418&&abs(eye.z+236)<1366;
   if(!root.visible)return;
   for(let q of sectors.values()){
      const distance=hypot(q.x-eye.x,q.z-eye.z);
      q.near.visible=distance<307;q.far.visible=!q.near.visible&&distance<1296
   }
   for(let b of sites){
     const d=hypot(b.x-eye.x,b.z-eye.z);
     if(d<58&&b.area.near.visible){
        let i=clamp(Math.floor((eye.y-B)/H),0,b.floors-1);
        for(let j=max(0,i-1);j<=min(i+1,b.floors-1);j++){
          const q=b.levels[j];if(abs(q.y+2-eye.y)>8.9)continue;
          furnish(b,q);q.last=turn
        }
     }
   }
   for(let [q,g] of waiting){
     g.visible=q.last===turn;
     if(!g.visible&&waiting.size>6&&turn-q.last>73){
       g.parent.remove(g);g.traverse(o=>{if(o.isMesh)o.geometry.dispose()});waiting.delete(q);q.node=null
     }
   }
 });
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
