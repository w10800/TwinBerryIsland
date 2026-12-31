// 云贝航站楼 · 室内候机与中转。Local x is east of 2700; z and height
// match world coordinates. The airfield, roads and aircraft remain independent.
const AirConcourse104=(()=>{
 'use strict';
 const points=[],actions=[],rows=[],tables=[],areas=[],zones=[],mothers=new Map(),passes=[null,null];
 // Offsets measured from the actual upholstered mesh and both avatars.
 // Keep the ankles independent of the player's look direction.
 const seatedBase=body=>body.type==='blue'?(body.root.userData.skirt103?.049:.061):.086;
 function heels(body){
    const pitch=body.type==='blue'?(body.root.userData.skirt103?-.013:.081):.202;
    for(const i of [9,15])body.bones[i].rotation.x=pitch
 }
 function aboard(x,y,z){
    if(!installation||x<2601||x>2799||z>4||z< -116)return false;
    if(installation.extraSeats.some(s=>abs(x-s.target.x)<.139&&abs(z-s.target.z)<.12&&abs(y-s.target.y)<.18))return true;
    return rows.some(s=>s.usable&&abs(abs(x-2700-s.center)-.43)<.14&&abs(z-s.z-.061*s.dir)<.122&&abs(y-s.y)<.21)
 }
 function row(x,y,z,dir,count,col,usable){
   // The ±51 m structural piers straddle two legacy window benches.
   // Preserve their original E approach, and fit two + four chairs
   // round each pier, including both sockets for two simultaneous players.
   const split=usable&&abs(z+110.7)<.01&&abs(abs(x)-52.02)<.01?Math.sign(x):0;
   const r={x,y,z,dir,count,col,usable,split,center:x+split*.71};
   rows.push(r);return r
 }
 const table=(x,y,z,s,j)=>tables.push({x,y,z,s,j});
 const S=[-1,1],ink=0x143147,blue=0x23587c,sea=0x287d86,teal=0x458e88,mint=0x96d3cb,
    white=0xf9f5e9,fog=0xc0d2d5,zinc=0x8b9da2,gun=0x415663,clay=0xbb6a4a,
    wood=0xb68c65,sand=0xe5d5b4,gold=0xc49b60,amber=0xffcb67;
 let installation=null;
 const {model,group,phong,plain,oak,wool,travertine:stone}=R8;
 // Backplates share these short public directions. Keep the frequently
 // repeated ones independent of the on-demand lettering budget, so a turn
 // towards the exit cannot expose the black backing on a busy frame.
 const returnFaces=new Map();
 function returnSign(parent,x,y,z,width,title,en){
    const key=title+'|'+en;
    if(!returnFaces.has(key)){
       returnFaces.set(key,R8.canvasTexture(336,86,(p,w,h)=>{
          p.fillStyle='#184d50';p.fillRect(0,0,w,h);
          p.lineWidth=1.8;p.strokeStyle='#a0dec7';p.strokeRect(4,4,w-8,h-8);
          p.textAlign='center';
          p.fillStyle='#fff8e3';p.font='600 31px "PingFang SC",sans-serif';p.fillText(title,w/2,43,298);
          p.fillStyle='#b6eada';p.font='600 14px Arial';p.fillText(en,w/2,68,293)
       },'云贝 · '+title))
    }
    const o=R8.printOn(parent,returnFaces.get(key),x,y,z,width,width*86/336,PI);
    o.material.transparent=false;o.material.depthWrite=true;o.name='反向导引 · '+title;
    return o
 }
 function unpack(key){
   const [count,base64]=AirCraft104[key],src=atob(base64),bytes=new Uint8Array(src.length);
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
 function build({root:airport,X,H,U,flight,boardMenu,info,suspension,terminalAt,lamps}){
   if(installation)return installation;
   const F=H+.009,root=group('云贝 · 到达与出发',airport),pool=Forms10.pool(),activeLane=[],pads=[];
   const metal=phong('空港 · 雾银漆',0xffffff,57,0x61717a,{vertexColors:true});
   const glow=phong('空港 · 琥珀檐灯',0xffffff,33,0x6b5a43,{vertexColors:true,emissive:0xffd298});
   const cool=phong('空港 · 导向嵌灯',0xffffff,34,0x7cabab,{vertexColors:true,emissive:0xbde8ed});
   const glaze=phong('空港 · 茶青夹胶',0xffffff,79,0x94becc,{vertexColors:true,transparent:true,opacity:.26,depthWrite:false});
   glaze.forceSinglePass=true;
   const blank=new T.BufferGeometry();blank.setAttribute('position',new T.Float32BufferAttribute([],3));
   blank.boundingSphere=new T.Sphere(new V(),0);
   // Soft footprint shared by all wheeled and floor-mounted fittings.
   const shade=(x,y,z,w,d)=>pads.push(new T.Matrix4().makeScale(w,1,d).setPosition(x,y+.022,z));
   function footprints(){
     const pad=R8.canvasTexture(48,48,p=>{
       const g=p.createRadialGradient(24,24,0,24,24,24);
       for(let [r,a] of [[0,.68],[.42,.52],[.79,.12],[1,0]])g.addColorStop(r,'rgba(22,38,50,'+a+')');
       p.fillStyle=g;p.fillRect(0,0,48,48)
     },'室内 · 落地阴影');
     const q=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),
        new T.MeshBasicMaterial({map:pad,transparent:true,depthWrite:false,opacity:.71}),pads.length);
     q.name='云贝 · 落地阴影';pads.forEach((v,j)=>q.setMatrixAt(j,v));pads.length=0;
     q.computeBoundingSphere();root.add(q)
   }
   const install=(k,x,y,z,a=0,f=1)=>{
     if(!mothers.has(k))mothers.set(k,{rows:[],near:null,far:null,geom:null});
     const g=mothers.get(k);
     const m=new T.Matrix4().makeRotationY(a).scale(new V(f,f,f)).setPosition(x,y,z);
     g.rows.push(m);
     if(k==='arch')for(const j of S)shade(x+1.075*j,y,z,.783,1.48);
     else if(k==='scanner')shade(x,y,z,2.45,4.21);
     else if(k==='flight')shade(x,y,z,1.218*f,1.14*f);
     else shade(x,y,z,1.391,1.573)
   };
   function proxy(key){
     const o=new T.Group(),m=model(o,false);
     function p(x,y,z,w,h,d,c,a=0){m.panel(x,y,z,w,h,d,c,metal,0,a?[a,0,0]:null)}
     if(key==='flight'){
       p(0,.372,-.023,.688,.092,.63,blue);p(0,.619,-.303,.668,.649,.064,blue,-.174);
       for(let j of S)p(j*.341,.164,-.065,.051,.328,.143,gun)
     }else if(key==='kiosk'){
       p(0,.52,0,.583,1.04,.514,fog);p(0,1.175,-.19,.452,.36,.088,gun);p(0,1.414,-.161,.834,.583,.128,ink)
     }else if(key==='trolley'){
       p(0,.195,0,.639,.066,.912,zinc);p(0,.652,-.39,.52,.471,.036,ink);
       for(let j of S)p(.269*j,.521,-.396,.048,1.042,.048,fog)
     }else if(key==='arch'){
       for(let j of S)p(j*1.075,1.24,0,.19,2.48,.793,white);
       p(0,2.524,0,2.33,.223,.798,ink)
     }else{
       p(0,.734,0,1.237,.113,3.247,gun);p(0,1.026,0,1.387,1.768,1.445,white);
       for(let j of S)p(0,1.221,.734*j,1.034,.891,.035,ink)
     }
     return m.end().children[0].geometry
   }
   function instances(){
     for(const [k,g] of mothers){
       g.mask=new Int8Array(g.rows.length).fill(-1);
       for(let key of ['near','far']){
          const o=g[key]=new T.InstancedMesh(key==='near'?blank:proxy(k),metal,g.rows.length);
          o.name='云贝 · '+k+' / '+key;o.frustumCulled=false;o.receiveShadow=true;
          o.visible=false;root.add(o)
       }
     }
   }
   function updateModels(x,y,z,q){
     for(const [key,g] of mothers){
       const reach=key==='flight'?(q===0?8.8:q===1?12.6:17.2):(q===0?14:22);
       let changed=false;
       for(let j=0;j<g.rows.length;j++){
         const e=g.rows[j].elements,d=(x-e[12])**2+(y-e[13]-.744)**2+(z-e[14])**2;
         const v=d>(q===0?71:104)**2?0:d<(reach+(g.mask[j]===2?1.28:0))**2?2:1;
         if(g.mask[j]!==v){g.mask[j]=v;changed=true}
       }
       if(!changed)continue;
       g.near.count=g.far.count=0;
       for(let i=0;i<g.rows.length;i++)if(g.mask[i]){
         const o=g.mask[i]===2?g.near:g.far;
         o.setMatrixAt(o.count++,g.rows[i])
       }
       if(g.near.count&&!g.geom)g.near.geometry=g.geom=unpack(key);
       if(!g.near.count&&g.geom){g.near.geometry=blank;g.geom.dispose();g.geom=null}
       for(let o of [g.near,g.far]){
          o.visible=!!o.count;if(!o.visible)continue;
          o.instanceMatrix.needsUpdate=true;o.boundingSphere=null;o.computeBoundingSphere()
       }
     }
   }
   function area(name,x,y,z,r=51){
      const o=group(name,root),m=Forms10.model(o,false);
      zones.push({o,m,x,y:y+1.69,z,r});o.visible=false;return m
   }
   function addPoint(id,name,x,y,z,yaw,description,fn){
     const p={id,name,x:X+x,y,z,yaw,pitch:-.106,description,level:y===U?2:1,levels:2,region:'双莓机场',category:'交通'};
     points.push(p);
     Trips.point(id,name,p.x,y,z,yaw,p.pitch,description,2.72);
     if(fn)Trips.shortcuts[id]=fn
   }
   function action(key,x,y,z,label,fn,r=1.69,weight=.708,condition=null){
      const when=()=>abs(y-P.y)<.417&&(!condition||condition())&&Interaction10.clear(P.x,P.y+1.454,P.z,x+X,y+1.373,z,true);
      const a=R8.action(X+x,y,z,r,label,fn,when,weight);
      a.concourse=key;actions.push(a);return a
   }
   const bar=(m,p,q,r,col=gun,mat=metal,n=7)=>m.pole(p,q,r,col,mat,n);
   const tile=(m,x,z,w,d,y,col,mat=plain)=>m.face([x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],col,mat);
   const post=(x,y,z,power=.39)=>{
     lamps.push([x,y,z,amber,power]);Skyline9.lamp(x+X,y,z,power,.37,.89);
     recorded.accents.push([x+X,y,z,3.24,power])
   };
   const solid=(m,x,y,z,w,h,d,c,mat=metal,kind='wall',rot=0,bevel=0)=>{
      m.panel(x,y+h*.5,z,w,h,d,c,mat,bevel,rot?[0,rot,0]:null);
      bodyAt(x,z,w,d,y,y+h,kind,rot/rad)
   };
   const sign=(m,x,y,z,w,label,en,a=0,bg='#163e57')=>R8.plaque(m.parent,x,y,z,label,en,w,a,
      {bg,ink:'#fff9e8',rim:'#abd6da'});
   const frontArrival=R8.canvasTexture(336,86,p=>{
     p.fillStyle='#143b56';p.fillRect(0,0,336,86);p.strokeStyle='#79bbcb';p.strokeRect(4,4,328,78);
     p.textAlign='center';p.fillStyle='#fff7d3';p.font='600 31px "PingFang SC",sans-serif';p.fillText('抵达　·　转机',168,43);
     p.fillStyle='#bde2e6';p.font='600 14px Arial';p.fillText('ARRIVALS    /    TRANSFER',168,68)
   },'抵达与转机');
   function banner(m,x,y,z,w,label,en,back=null){
      const h=w*.266;
      solid(m,x,y-h/2,z,w+.106,h,.141,ink,metal,'sign',0,.041);
      if(en==='ARRIVALS    /    TRANSFER')R8.printOn(m.parent,frontArrival,x,y,z+.085,w,w*.256);
      else sign(m,x,y,z+.078,w,label,en);
      const reverse=back||(y>U?['↑　出发层　·　电梯','DEPARTURES    /    LIFT']:['↑　到达　·　行李提取','ARRIVALS    /    CLAIM']);
      returnSign(m.parent,x,y,z-.086,w,...reverse);
      for(const j of S){
        const u=x+w*.346*j;
        const top=suspension(u,y,z);
        bar(m,[u,y+h/2-.017,z],[u,top,z],.031,zinc);
        m.disc(u,y+h/2+.042,z,.073,.118,gun,metal,10);
        m.disc(u,top-.047,z,.124,.106,ink,metal,10)
      }
      m.panel(x,y-h/2-.019,z,w-.151,.037,.127,amber,glow)
   }
   // A screen wall has stone skirting, glazed sightline, mullions and
   // a timber transom. The ribs are turned individually at the returns.
   function screen(m,x,y,z,k,v,h=2.53,type=0){
      const w=hypot(k-x,v-z),a=Math.atan2(z-v,k-x),n=Math.ceil(w/2.25);
      const u=(s,t=0)=>[x+s*cos(a)+t*sin(a),z-s*sin(a)+t*cos(a)];
      const M=(s,l,b,W,H,D,col,mat=metal,turn=0)=>{
        const p=u(s,b);m.panel(p[0],y+l,p[1],W,H,D,col,mat,0,[0,a+turn,0])
      };
      bodyAt((x+k)/2,(z+v)/2,w,.174,y,y+h,type===1?'partition':'glass',a/rad);
      M(w/2,.098,0,w,.196,.189,ink);
      M(w/2,h-.097,0,w,.194,.223,wood,oak);
      M(w/2,h-.208,0,w,.031,.156,amber,glow);
      const lo=type===2?.96:.185;
      if(type===2)M(w/2,.565,0,w,.801,.146,0xbec8be,stone);
      for(let i=0;i<n;i++){
         const pitch=w/n,mid=(i+.5)*pitch;
         if(type===1){
           M(mid,h*.5,0,pitch,h-.29,.082,sand,stone);
           const count=Math.ceil(pitch/.257);
           for(let j=0;j<count;j++)M(i*pitch+(j+.5)*pitch/count,h*.5,.061,.058,h-.386,.116,wood,oak,.221)
         }else{
           M(mid,(lo+h-.21)*.5,0,pitch-.053,h-lo-.198,.027,0x96bcc2,glaze);
           const band=min(h-.368,1.223);
           if(band>lo+.02){M(mid,band,0,pitch-.053,.049,.036,white);M(mid,band+.088,0,pitch-.053,.017,.036,gold)}
         }
      }
      for(let i=0;i<=n;i++)M(i*w/n,h*.5,0,.071,h,.163,gun);
   }
   function surround(m,x,y,z,w,d,door,h=3.6,type=1){
      const l=x-w/2,r=x+w/2,b=z-d/2,f=z+d/2;
      screen(m,l,y,b,r,b,h,1);
      for(let j of S){
         const u=x+j*w/2;
         screen(m,u,y,b,u,f,h,type);screen(m,u,y,f,x+j*door*.5,f,h,2)
      }
      solid(m,x,y+h-.443,f,door,.443,.261,ink,metal,'beam');
      m.panel(x,y+h+.091,z,w+.316,.184,d+.498,white,stone);
      bodyAt(x,z,w+.316,d+.498,y+h,y+h+.183,'roof');
      const n=Math.floor(w/1.05);
      for(let i=0;i<n;i++){
         const u=x+(i+.5-n*.5)*1.05;
         m.panel(u,y+h-.073,z,.084,.134,d-.368,wood,oak);
         if(i%3===1)m.panel(u,y+h-.152,z,.057,.029,d-.428,white,cool)
      }
      m.disc(x,y+h-.109,z,.157,.213,gun,metal,14);
      m.disc(x,y+h-.22,z,.141,.041,white,glow,14);
      post(x,y+h-.243,z,.23);
      areas.push({name:m.parent.name,x:X+x,y,z,door:[X+x,y,f],width:door-.082,headroom:h-.443})
   }
   const owner=()=>state.seat===1?1:0;
   const routeTo=id=>navigateTo(id);
   function passDesk(){
      const k=owner();
      Trips.pick('云贝 · 自助值机',flight.code+'　'+flight.route+'，从一层 '+flight.gate+' 号门出发。体验单仅用于站内指引。',[
        ['领取行程单','沿金色标记前往一层检查区，直接去登机口也可以。',()=>{
           passes[k]={step:1};chime();routeTo('cloudScan104')
        },true],
        ['航班与登机','查看航线与登机口',boardMenu],
        ['行李服务','寄存或领取个人物品',()=>Life9.service('luggage')]
      ])
   }
   function claimDesk(){
      Trips.pick('抵达与中转','沿中轴南行前往抵达层出口。转盘提供实际行李寄取和认领练习。',[
        ['去一号转盘','西侧，前往黄色认领线',()=>routeTo('cloudClaimW104')],
        ['去二号转盘','东侧，前往黄色认领线',()=>routeTo('cloudClaimE104')],
        ['换乘市区快线','从站前蓝色坡道上楼',()=>Connections10.start('airportRailHall')],
        ['A3 海风号','沿站前斑马线前往候车处',()=>Connections10.start('coastAirport10')],
        ['汽车总站','查看公共交通行程',()=>Connections10.open('busHall104')]
      ])
   }
   function passage(){
      const pass=passes[owner()];
      Trips.pick('出发检查 · '+flight.code,pass?.step>=2?'已通过检查，沿蓝线去 01 号门。':'可走进左侧或右侧灯框完成站内体验，中央通道始终开放。',[
         ['去 01 号门','沿蓝线前往机坪',()=>routeTo('airportGate'),true],
         ['查航班','海岛全景航线',boardMenu],['换乘信息','前往行李和地面交通',claimDesk]
      ])
   }
   function moveKiosk(m,x,y,z,label,fn,code){
      install('kiosk',x,y,z);
      bodyAt(x,z,.847,.716,y,y+1.743,'fixture');
      const t=R8.signTexture(448,284,p=>{
        const txt=(s,u,h,r,l,col)=>{p.fillStyle=col;p.font='600 '+r+'px "PingFang SC","Hiragino Sans GB",sans-serif';p.fillText(s,u,h,l)};
        p.fillStyle='#123049';p.fillRect(0,0,448,284);p.fillStyle='#6dcdca';p.fillRect(0,0,448,9);
        txt(label,21,60,36,402,'#f3fcf6');
        p.fillStyle='#205069';p.fillRect(19,79,410,103);
        txt(flight.code,32,145,47,180,'#ffffff');txt('登机口  '+flight.gate,231,143,36,179,'#ffd691');
        txt(code,22,235,29,406,'#abeddf')
      },'云贝 · '+label);
      R8.printOn(m.parent,t,x,y+1.416,z-.071,.738,.471);
      action(code+x,x,y,z+1.171,label,fn,1.41,.88)
   }
   function banks(){
     // Two real seat centres line up with Airport10's ±430 mm sockets.
     // Armrests, supports and the actor all share the same floor.
     for(let r of rows){
       const {x,y,z,dir,count,usable}=r,a=dir>0?0:PI;
       const N=usable&&count%2?count-1:count,d=usable?.86:.852;
       const floor=y===H?F+(z>-15?.016:.006):y===U?(z< -70?U+.013:U):y-.011;
       r.floorY=floor;r.centres=[];
       for(let j=0;j<N;j++){
          const delta=d*(j-(N-1)*.5);
          const u=r.center+delta-(delta*r.split<-.5?r.split*1.736:0);
          r.centres.push(u);
          install('flight',u,floor,z,a);
          bodyAt(u,z,.786,.837,floor,floor+.96,'seat')
       }
     }
   }
   function queue(m,x,z,Lane){
     const pitch=2.086;
     for(let j=0;j<4;j++){
        const v=z+j*pitch;
        m.disc(x,F+.034,v,.169,.068,gun,metal,10);
        m.disc(x,F+.504,v,.036,.894,zinc,metal,8);
        m.disc(x,F+.935,v,.068,.144,blue,metal,8);
        m.disc(x,F+1.013,v,.067,.02,gold,metal,8);
        if(j){
          const point=(t,dy)=>[x,F+.909-.035*sin(PI*t)+dy,v-pitch*t];
          for(let i=0;i<6;i++)m.face(point(i/6,0),point(i/6,.089),point((i+1)/6,.089),point((i+1)/6,0),Lane,wool)
        }
     }
     bodyAt(x,z+pitch*1.5,.136,3*pitch+.124,F,F+1.022,'rail')
   }
   function checkin(s){
     const x=24.381*s,m=area(s<0?'西区 · 值机岛 A':'东区 · 值机岛 B',x,F,-6,42);
     for(let t of S){
       queue(m,x+t*1.765,-4.404,s<0?sea:blue);
       for(let j=0;j<3;j++){
         const u=x+t*3.521;
         tile(m,u,-4.09+1.925*j,1.703,.061,F+.016,gold);
         tile(m,u,-4.29+1.925*j,.283,.086,F+.018,sea)
       }
       // Stainless bag scale and recessed induction tray on the return.
       const a=x+t*4.367;
       shade(a,F,-13.077,1.922,2.461);
       solid(m,a,F,-13.077,1.143,.391,1.64,gun,metal,'counter',0,.077);
       m.panel(a,F+.414,-13.077,1.158,.069,1.641,ink,metal);
       for(let l of S){
          m.panel(a+l*.553,F+.495,-13.077,.069,.143,1.658,zinc,metal);
          m.panel(a+l*.554,F+.575,-13.077,.041,.022,1.626,white,cool)
       }
       for(let j=0;j<13;j++)bar(m,[a-.515,F+.449,-13.8+j*.119],[a+.515,F+.449,-13.8+j*.119],.051,zinc);
       m.panel(a,F+.733,-12.397,.887,.481,.123,ink,metal,0.044);
       sign(m,a,F+.751,-12.469,.758,'行李称重','BAG   SCALE',PI);
     }
     moveKiosk(m,s*16.468,F,-3.537,'自助值机',passDesk,'领取行程单    /    出发');
     moveKiosk(m,s*32.91,F,-5.697,'值机与行李',passDesk,'行李寄取    /    出发');
     banner(m,x,F+4.479,-2.644,5.642,s<0?'A　西区值机':'B　东区值机','CHECK  IN    /    TB 108',['前往出口　↑','ARRIVALS']);
     tile(m,x,1.798,2.719,.087,F+.021,sea);
     for(let j=0;j<3;j++)for(let t of S)
       bar(m,[x,F+.025,.694-j*.93],[x+t*.244,F+.025,.946-j*.93],.033,sea,metal,5);
     addPoint(s<0?'cloudWest104':'cloudEast104',s<0?'西区自助值机':'东区自助值机',s*16.468,F,-2.366,0,'中央通道通往 01 号门，两侧人工柜台继续开放。',passDesk)
   }
   function claim(s){
      const x=s*23.38,m=area(s<0?'一号行李港':'二号行李港',x,F,-31.1,50);
      // The tower passage, luggage exercise lens, bag swing and both
      // approaches to the end doors remain clear of the wind screens.
      screen(m,x-8.82,F,-37.7,x+8.82,-37.7,2.208,2);
      for(let t of S){
        const u=x+t*8.82;
        screen(m,u,F,-37.7,u,-34.14,2.208,2);
        screen(m,u,F,-29.94,u,-27.889,1.589);
        bar(m,[u,F+2.035,-37.7],[u,F+2.035,-34.14],.033,amber,glow);
        tile(m,u,-32.05,.079,3.901,F+.012,sea)
      }
      for(let j=0;j<4;j++){
        const u=s*(33.681+j*.808);
        install('trolley',u,F,-34.365);
        bodyAt(u,-34.365,.642,1.052,F,F+1.086,'cart')
      }
      tile(m,s*34.901,-34.366,3.314,1.451,F+.009,0x749aa2);
      for(let j of S)tile(m,s*34.901,-34.366+j*.683,3.313,.059,F+.016,white);
      banner(m,s*34.81,F+3.528,-34.505,3.201,'手推车','TROLLEYS',['↑　到达出口','ARRIVALS']);
      const seek=s<0?'cloudClaimW104':'cloudClaimE104';
      const dest=()=>airportChoice(s);
      addPoint(seek,'行李提取 · '+(s<0?'一':'二')+'号转盘',x,F,-27.039,0,'站在黄线外可寄取行李或练习认领。',dest);
      moveKiosk(m,s*13.039,F,-29.049,'中转与抵达',claimDesk,'快线    /    A3    /    转盘');
      // A shallow reveal describes the claim line without altering the
      // collision envelope or painting the actual moving slats.
      for(let i=0;i<42;i++){
        if(i>=7&&i<=13)continue;
        const arc=(t,r)=>[x+(7.366+r)*cos(t*TAU/42),F+.009,-31.109+(3.641+r)*sin(t*TAU/42)];
        m.face(arc(i,0),arc(i+1,0),arc(i+1,.077),arc(i,.077),gold,metal)
      }
      function airportChoice(side){
        const a=Airport10.actions.find(o=>o.label.includes('行李提取')&&abs(o.x-X-side*23.38)<.07);
        if(a&&hypot(P.x-a.x,P.z-a.z)<=a.range&&a.when())a.fn();else routeTo(seek)
      }
   }
   function checkLane(s,y){
      // Align both service lanes with the clear span of the fixed
      // upper portal at z = -71.164, whose posts stand at ±6.521 m.
      const z=y===U?-69.029:-68.201,x=(y===U?5.129:5.997)*s,bagX=(y===U?7.737:8.304)*s;
      const m=area((y===U?'二层':'一层')+(s<0?' · 西检查岛':' · 东检查岛'),x,y,z,48);
      install('arch',x,y,z);install('scanner',bagX,y,z);
      for(let j of S){
         bodyAt(x+j*1.075,z,.249,.918,y,y+2.527,'column');
         tile(m,x+j*.842,z,.069,5.086,y+.016,teal);
         bar(m,[x+j*.773,y+.034,z+.677],[x+j*.773,y+.034,z+1.95],.025,white,cool)
      }
      bodyAt(x,z,2.36,.829,y+2.42,y+2.658,'beam');
      bodyAt(bagX,z,1.551,3.262,y,y+2.024,'scanner');
      const end=s*(y===U?21.27:21.862);
      screen(m,s*9.602,y,z,end,z,2.45,0);
      screen(m,end,y,z,end,z+1.067,2.45,0);
      // Raised tray lips and handles on the input rollers.
      for(let j=0;j<2;j++){
         const u=bagX,h=y+.802+.077*j;
         m.panel(u,h+.018,z+1.186,.791,.036,.649,0x82a9b6,metal,0.017);
         for(let k of S){
            m.panel(u+k*.386,h+.061,z+1.186,.028,.088,.643,fog,metal);
            m.panel(u,h+.061,z+1.186+k*.31,.764,.089,.031,0x8fbbca,metal)
         }
      }
      banner(m,s*10.778,y+3.829,z+.541,5.419,'随身行李检查','SECURITY    /    TB 108',['到达　↑　行李提取','BAGGAGE    /    EXIT']);
      const plate=group('通行响应 · '+s,root,x,y+2.535,z+.441);plate.visible=false;
      const lamp=model(plate,false);lamp.panel(0,0,0,.63,.068,.024,mint,cool);lamp.end();
      activeLane.push({x,y,z,plate,last:Infinity,until:-1});
      actScan();
      function actScan(){
         action('scan'+s+y,x,y,z+1.58,'出发检查 · 查看行程单',passage,1.446);
         if(y!==U&&s===1)addPoint('cloudScan104','登机前检查',x,y,z+1.58,0,'通过灯框进入候机厅，中央通道可双向通行。',passage)
      }
   }
   function lockers(m,x,y,z,count,name){
      const w=count*.752;
      solid(m,x,y,z,w,2.241,.89,ink,metal,'cabinet');
      for(let i=0;i<count;i++){
         const u=x+(i-(count-1)/2)*.752;
         for(let j=0;j<3;j++){
           const v=y+.439+j*.682;
           m.panel(u,v,z+.461,.718,.641,.049,((i+2*j)%5===0)?teal:fog,metal);
           m.panel(u+.21,v+.054,z+.506,.136,.149,.046,ink,metal);
           m.panel(u+.21,v+.082,z+.531,.072,.019,.009,mint,cool);
           for(let k=0;k<4;k++)m.panel(u-.119,v+.136+k*.027,z+.488,.269,.012,.009,gun,metal)
         }
      }
      sign(m,x,y+2.787,z+.056,3.919,name,'SHARED    /    LOCKERS');
      m.panel(x,y+2.788,z-.041,4.02,1.041,.17,blue,metal);
      for(let k of S)bar(m,[x+k*1.243,y+2.19,z],[x+k*1.243,y+2.494,z],.039,gun);
      action('locker'+x,x,y,z+1.704,'储物柜 · 寄取行李',()=>Life9.service('luggage'),2.04)
   }
   function fountain(m,x,y,z){
      solid(m,x,y,z,.953,1.882,.791,teal,metal,'fixture',0,.09);
      m.panel(x,y+1.143,z+.403,.732,.672,.11,zinc,metal);
      m.panel(x,y+.865,z+.555,.643,.067,.43,ink,metal);
      for(let j=0;j<8;j++)m.panel(x-.231+j*.066,y+.902,z+.577,.022,.011,.301,fog,metal);
      m.pipe([[x,y+1.293,z+.399],[x,y+1.369,z+.493],[x,y+1.373,z+.64],[x,y+1.288,z+.654]],.026,gun,metal,8,8);
      sign(m,x,y+1.667,z+.404,.824,'饮用水','REFILL');
      action('water'+x+y,x,y,z+1.526,'补给站 · 补水',()=>Life9.service('refill'),1.441)
   }
   // Project the same coastline and flight path as the touring aircraft.
   // This texture is populated lazily by the island's sign cache, after
   // AirTour10 has installed its trajectory. No extra flight state or timer.
   let chart;
   // Local light footprints. One additive batch for the six reading lamps,
   // wall washers and floor pool, switched with the same dusk as the building.
   const lightPatches=[];
   function wash(x,y,z,w,h,power,wall=false){
     lightPatches.push([x,y,z,w,h,power,wall])
   }
   let pools;
   function poolLight(){
     const P=[],I=[],C=[],uv=[];
     for(let [x,y,z,w,h,a,wall] of lightPatches){
        const n=P.length/3;
        for(let [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
           P.push(x+u*w/2,y+(wall?v*h/2:0),z+(wall?0:-v*h/2));C.push(a,a*.743,a*.477);uv.push(u,v)
        }
        I.push(n,n+1,n+2,n,n+2,n+3)
     }
     const g=new T.BufferGeometry();
     for(let [k,v,n] of [['position',P,3],['uv',uv,2],['intensity104',C,3]])g.setAttribute(k,new T.Float32BufferAttribute(v,n));
     g.setIndex(I);g.computeBoundingSphere();
     const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{dusk104:nightMix},
        vertexShader:'attribute vec3 intensity104; varying vec2 st; varying vec3 radiance; void main(){st=uv;radiance=intensity104;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:'varying vec2 st;varying vec3 radiance;uniform float dusk104;void main(){float f=max(0.,1.-dot(st,st));gl_FragColor=vec4(radiance,f*f*dusk104);}'});
     pools=new T.Mesh(g,mat);pools.visible=false;pools.name='静音工作间 · 暖白照明';pools.renderOrder=1;root.add(pools)
   }
   function libraryLight(m,x){
     // Pendant with an uplight, a luminous diffuser, and a brass return.
     for(let v of [x-2.46,x+2.46]){
        for(let j of S){
           bar(m,[v+j*.777,U+2.475,-101.381],[v+j*.777,U+3.528,-101.381],.014,gold);
           m.disc(v+j*.777,U+3.449,-101.381,.076,.164,gun,metal,10)
        }
        m.panel(v,U+2.469,-101.381,2.269,.128,.342,ink,metal,.042);
        m.panel(v,U+2.408,-101.381,2.283,.049,.347,gold,metal,.019);
        m.panel(v,U+2.361,-101.381,2.227,.066,.318,white,glow,.023);
        wash(v,U+.019,-99.042,5.421,5.578,.166);
        wash(v,U+.85,-101.386,2.696,1.152,.227)
     }
     for(const j of S){
        const a=x+j*4.849;
        m.panel(a,U+3.201,-105.517,1.993,.167,.334,wood,oak,.027);
        m.panel(a,U+3.132,-105.612,1.888,.078,.166,amber,glow);
        for(const k of S)bar(m,[a+k*.61,U+3.201,-105.517],[a+k*.61,U+3.561,-105.517],.018,gun);
        wash(a,U+2.046,-105.902,2.617,2.891,.201,true);
        wash(x+j*4.21,U+.741,-102.483,1.639,.775,.337);
        wash(x+j*3.003,U+.851,-101.178,1.183,.712,.262)
     }
     wash(x,U+.017,-97.083,8.33,6.158,.102)
   }
   function routePanel(m,x,y,z){
      if(!chart)chart=R8.signTexture(904,346,(p,w,h)=>{
         const sky=p.createLinearGradient(0,0,w,h);
         sky.addColorStop(0,'#173d53');sky.addColorStop(.67,'#265f6e');sky.addColorStop(1,'#153752');
         p.fillStyle=sky;p.fillRect(0,0,w,h);
         const at=(a,b)=>[551+a*.028,251+b*.028];
         for(let j=-9;j<10;j++){
            p.fillStyle='rgba(216,253,243,.094)';
            p.fillRect(551+j*28,14,1,318);p.fillRect(270,251+j*28,542,1)
         }
         if(typeof data!=='undefined'&&data.districts)for(let k of ['east','west']){
            const land=data.districts[k];if(!land?.length)continue;
            p.beginPath();for(let v of land)p.lineTo(...at(...v));p.closePath();
            p.fillStyle=k==='east'?'#41917f':'#499ba2';p.fill();p.lineWidth=1.9;p.strokeStyle='#90cfbe';p.stroke()
         }
         if(typeof AirTour10!=='undefined'&&AirTour10.pose){
            p.beginPath();p.moveTo(...at(X,-390));p.lineTo(...at(4400,-390));
            p.strokeStyle='#d8e3d1';p.lineWidth=2;p.stroke();
            p.beginPath();let peak=0;
            for(let j=0;j<=148;j++){
              const q=AirTour10.pose(AirTour10.wheelsOff+(AirTour10.touch-AirTour10.wheelsOff)*j/148);
              peak=max(peak,q.altitude);p.lineTo(...at(q.x,q.z))
            }
            p.lineWidth=4;p.strokeStyle='#ffda8e';p.stroke();
            p.fillStyle='#c4e8d5';p.font='500 19px Arial';p.fillText(Math.round(AirTour10.pathLength/100)/10+' km',31,236);
            p.fillText('↑   '+Math.round(peak)+' m',31,272)
         }
         p.fillStyle='#feedcb';p.font='bold 45px Arial';p.fillText(flight.code,29,79);
         p.font='600 26px "PingFang SC",sans-serif';p.fillText(flight.route,31,126);
         p.fillStyle='#a1dfdd';p.font='500 17px Arial';p.fillText('ISLAND  TOUR',31,164);
         const [u,v]=at(X,-390);p.beginPath();p.arc(u,v,6,0,TAU);p.fillStyle='#fff3db';p.fill();
         p.font='600 22px "PingFang SC",sans-serif';p.fillText('双莓机场',u-61,v-15)
      },'云贝办公 · TB 108 航图');
      m.panel(x,y+2.053,z,4.479,1.789,.173,wood,oak,.057);
      m.panel(x,y+2.053,z+.082,4.351,1.696,.054,gold,metal);
      R8.printOn(m.parent,chart,x,y+2.053,z+.119,4.286,1.641)
   }
   function taskLight(m,x,y,z,s){
      m.disc(x,y+.019,z,.166,.038,ink,metal,14);
      m.disc(x,y+.043,z,.122,.016,gold,metal,14);
      m.pipe([[x,y+.045,z],[x,y+.428,z-.034],[x+.039*s,y+.557,z],[x+.245*s,y+.563,z+.043]],.017,gun,metal,7,10);
      const u=x+.245*s;
      m.disc(u,y+.548,z+.043,.046,.062,gold,metal,12);
      m.bulb(u,y+.486,z+.043,.153,.079,.152,blue,metal);
      m.disc(u,y+.443,z+.043,.149,.021,gold,metal,17);
      m.disc(u,y+.428,z+.043,.136,.023,amber,glow,17)
   }
   function workbench(m,x,y,z,w=5){
      bodyAt(x,z,w,1.14,y,y+.846,'table');
      m.panel(x,y+.804,z,w,.084,1.14,wood,oak,.041);
      for(let j of S){
        const u=x+j*(w*.5-.38);
        m.panel(u,y+.383,z,.113,.762,.95,gun,metal);
        m.panel(u,y+.041,z,.296,.082,1.078,ink,metal);
        taskLight(m,u,y+.846,z+.239,-j)
      }
      m.panel(x,y+.915,z,w-.218,.139,.11,blue,metal);
      shade(x,y,z,w*1.328,1.824);
      for(let j of [-1,0,1]){
        const u=x+j*w*.257;
        m.panel(u,y+.914,z+.059,.242,.096,.019,ink,metal);
        for(let s of S)m.panel(u+s*.051,y+.916,z+.074,.043,.016,.013,mint,cool);
        m.panel(u,y+.858,z+.31,.412,.022,.268,fog,metal);
        m.panel(u,y+.996,z+.177,.413,.269,.021,ink,metal,0,[-.191,0,0]);
        m.panel(u,y+.996,z+.19,.379,.24,.009,0x6494a5,metal,0,[-.191,0,0]);
        bar(m,[u-.183,y+.873,z+.202],[u+.183,y+.873,z+.202],.013,gun);
        m.panel(u,y+.871,z+.318,.367,.007,.136,ink,metal);
        for(let b=0;b<4;b++){
           const l=.056-b*.032;
           m.panel(u-.063,y+.996+l,z+.199-l*.193,.177-b*.023,.01,.008,b?fog:mint,plain);
           for(let k=0;k<10;k++)m.panel(u+(k-4.5)*.034,y+.876,z+.27+b*.032,.03,.004,.027,gun,metal)
        }
        m.panel(u+.101,y+1.026,z+.196,.108,.098,.006,ink,metal,0,[-.191,0,0]);
        for(let k=0;k<3;k++)m.panel(u+.069+.031*k,y+1.01,z+.2,.013,.039+.018*k,.006,[gold,teal,mint][k],metal,0,[-.191,0,0])
      }
   }
   function rest(m,x,y,z,a=0){
      install('flight',x,y,z,a);
      bodyAt(x,z,.784,.825,y,y+.96,'seat',a/rad)
   }
   function gear(m,u,h,l){
      const z=-52.88;
      if(l===0){
        // Paired rubber wheel chocks, with pull ropes on the flat faces.
        for(const j of [-1,0,1]){
           const x=u+j*.619,y=h+.036;
           m.panel(x,y+.033,z,.521,.066,.678,ink,metal);
           for(let a=0;a<7;a++){
             const t=.045+.049*a;
             m.panel(x,y+.069+t*.5,z+.267-.09*a,.497,t,.094,a%2?gun:amber,metal)
           }
           m.pipe([[x-.104,y+.246,z-.319],[x-.137,y+.331,z-.323],[x,y+.488,z-.312],[x+.138,y+.324,z-.319],[x+.107,y+.252,z-.318]],.016,gold,wool,6,10)
        }
      }else if(l===1){
         for(let i=-2;i<=2;i++){
            const x=u+.39*i,y=h+.031;
            m.panel(x,y+.056,z,.312,.112,.36,gun,metal,.014);
            m.panel(x,y+.216,z,.188,.312,.141,ink,metal,.028);
            m.panel(x,y+.28,z+.071,.139,.094,.015,mint,metal);
            m.panel(x,y+.25,z+.088,.107,.015,.014,blue,metal);
            for(let j=0;j<4;j++)m.panel(x,y+.157+j*.017,z+.072,.123,.008,.014,zinc,metal);
            bar(m,[x-.053,y+.343,z],[x-.053,y+.568,z],.016,ink);
            m.disc(x+.049,y+.384,z,.027,.06,gun,metal,8);
            m.panel(x+.077,y+.061,z+.181,.032,.017,.007,mint,cool)
         }
      }else for(let i=-2;i<=2;i++){
         const x=u+.401*i,y=h+.031,c=0xe07132;
         m.panel(x,y+.026,z,.361,.052,.361,ink,metal,.013);
         const p=(k,i)=>[x+(.151-.0224*k)*cos(TAU*i/12),y+.046+.091*k,z+(.151-.0224*k)*sin(TAU*i/12)];
         for(let k=0;k<5;k++)for(let i=0;i<12;i++)m.face(p(k,i),p(k+1,i),p(k+1,i+1),p(k,i+1),k===1||k===3?white:c,metal);
         m.hoop(x,y+.503,z,.038,.009,c,metal,'y',12)
      }
   }
   function travelShelf(m,x){
     tile(m,x,-20,13.978,6.984,U+.009,0x73958f,wool);
     for(let j of S){
        tile(m,x+6.814*j,-20,.044,6.9,U+.012,gold);
        const u=x+2.173*j,z=-19.943;
        solid(m,u,U,z,1.442,.758,2.772,ink,metal,'table',0,.079);
        m.panel(u,U+.781,z,1.526,.073,2.858,sand,oak,.032);
        for(let k of [-1,0,1]){
           taskLight(m,u-.413*j,U+.818,z+.86*k,j);
           for(let n of [-1,1]){
              const v=u+.133*j+n*.123;
              m.panel(v,U+.826,z+.86*k,.244,.017,.327,k?sea:clay,metal);
              m.panel(v,U+.848,z+.86*k,.237,.029,.31,white,metal);
              for(let b=0;b<4;b++)tile(m,v,z+.86*k+b*.039-.09,.172-b*.012,.009,U+.864,b?zinc:sea,metal)
           }
        }
     }
     // Three original travel-guide covers and matching route choices.
     for(let i=0;i<3;i++){
        const u=x+(i-1)*1.862;
        const art=R8.signTexture(258,346,(p,w,h)=>{
            p.fillStyle=['#9ac9c1','#16365d','#c4e4ef'][i];p.fillRect(0,0,w,h);
            p.fillStyle=['#ffe1a2','#d7edff','#f9bc77'][i];p.beginPath();p.arc(157,116,i===1?24:37,0,TAU);p.fill();
            if(i===1)for(let k=0;k<53;k++){
              p.fillStyle='#fff6dc';p.fillRect(16+227*R8.hash(k,34),84+87*R8.hash(k,53),2,2)
            }
            for(let k=0;k<4;k++){
               p.fillStyle=['#669b9e','#41707c','#2c596a','#193c53'][k];
               p.beginPath();p.moveTo(0,h);
               for(let j=0;j<=85;j++)p.lineTo(j*3.1,153+40*k+(i===0?42:17)*sin(.014*j*3.1+2.79*k)+16*cos(j*.114+k));
               p.lineTo(w,h);p.closePath();p.fill()
            }
            p.fillStyle=i===1?'#fff5e4':'#1c4052';
            p.font='600 43px "PingFang SC",sans-serif';p.fillText(['云瀑山','望星湖','晴川'][i],19,61);
            p.fillStyle='#fffbed';p.font='bold 18px Arial';p.fillText('TWIN BERRY    /    0'+(i+1),22,320)
         },'书架 · 岛屿旅行丛书');
         m.panel(u,U+1.523,-23.396,.866,1.162,.091,ink,metal,.018);
         R8.printOn(m.parent,art,u,U+1.523,-23.341,.829,1.115);
         for(let j of S)bar(m,[u+j*.33,U+.708,-23.462],[u+j*.33,U+1.111,-23.399],.019,gold)
     }
   }
   const extraSeats=[];
   function windowSeat(m,x,y,z,desk,index,approach){
      const dir=desk?-1:1,yaw=desk?0:PI,face=desk?PI:0;
      const name=(desk?'办公长台':x>0?'东翼会合厅':'西翼会合厅')+' · '+index+' 号座';
      const target={x:X+x,y:y+.061,z:z+.061*dir,yaw};
      const portal={x:X+approach,y,z:z+(desk?.39:1.158),yaw:0};
      const aisle={x:target.x,y,z:z+(desk?1.312:1.346),yaw:0,pitch:-.097};
      rest(m,x,y,z,face);
      const occupied=()=>{
         const peer=state.peer;
         return !!peer&&abs(peer.y-y)<.63&&hypot(peer.x-target.x,peer.z-target.z)<.561
      };
      const exit=()=>({...aisle,...(safeSite(aisle.x,aisle.z,y,false,1.774,state.peer)||{})});
      function sit(){
         if(occupied()){toast('这个座位已有同伴，旁边还有座位可选。',2.4);return}
         let exterior=false;
         const s={kind:'airportSeat10',title:name,pad:true,exit};
         const query=()=>{Trips.leave(true);if(desk)boardMenu();else claimDesk()};
         s.buttons=[['KeyE','起身',()=>Trips.leave(true)],['KeyC','切换视角',()=>{exterior=!exterior;optics.reset()}],
                    ['Space',desk?'查看航班':'地面交通',query,'main']];
         s.tick=(dt,j)=>{
           // Resolve a simultaneous attempt using the two existing player
           // identities. No write to the room or reservation state.
           if(state.seat===1&&s.t>.61&&occupied()){
              Trips.leave(true);toast('同伴已经在这里坐下，换一张空椅吧。');return
           }
           const p=s.origin,f=R8.smooth(0,.486,s.t);
           const k=desk?R8.smooth(.198,.486,s.t):R8.smooth(0,.263,s.t);
           const l=desk?R8.smooth(0,.292,s.t):R8.smooth(.161,.486,s.t);
           P.x=p.x+(target.x-p.x)*k;P.z=p.z+(target.z-p.z)*l;P.y=p.y+(y+seatedBase(partnerModels[state.seat])-p.y)*f;
           s.pan=clamp(s.pan+j.h*dt,-PI,PI);s.tilt=clamp(s.tilt+j.v*dt,-.894,.879);
           P.yaw=p.yaw+shortAngle(yaw-p.yaw)*f;P.pitch=(desk?-.153:-.044)+s.tilt;
           Trips.status(name,'E 起身　·　C 切换视角　·　空格'+(desk?'查看航班':'查询交通'))
         };
         s.lens=()=>{
            if(!exterior)return Trips.camera(P.x,P.y+1.627-.4*R8.smooth(0,.486,s.t),P.z,P.yaw+s.pan,P.pitch,67);
            const p=state.peer;
            const both=p?.mode==='休息'&&abs(p.z-target.z)<.26&&abs(p.y-y)<.3&&abs(target.x-p.x)<(desk?3.5:2.76);
            const mid=both?(target.x+p.x)*.5:target.x,nearEdge=desk?Math.sign(X-46.951-mid):Math.sign(X-mid);
            const shift=both?.194:desk?.891:1.018;
            const offset=desk?(both?3.11:2.754):2.917;
            Trips.gaze(new V(mid+nearEdge*shift,y+(desk?1.993:1.47),z+dir*offset),
               new V(mid,y+(desk?1.166:.874),z),desk?49:52)
         };
         s.cast=t=>{
            if(!exterior)return;
            const a=partnerModels[state.seat];a.root.visible=true;a.root.position.set(P.x,P.y,P.z);
            a.root.rotation.set(0,face,0);a.pose(t,0,false,'休息');heels(a)
         };
         s.free=()=>{partnerModels[state.seat].root.visible=false};
         return Trips.begin(s)
      }
      const a=action('seat'+extraSeats.length,portal.x-X,y,portal.z,'坐下 · '+name,sit,desk?.912:.783,.906,
          ()=>P.z>z+(desk?-.24:.627)&&!state.travel&&!state.ride);
      extraSeats.push({name,desk,index,portal,target,aisle,occupied,exit,action:a})
   }
   function service(s){
      const x=86*s,z=-44.086;
      const m=area(s>0?'抵达层 · 行李事务室':'抵达层 · 服务与寄存',x,F,z,48);
      surround(m,x,F,z,18,14.1,4.3,4.11,2);
      sign(m,x,F+3.91,z+7.211,3.32,s>0?'行李事务':'储物与补给',s>0?'BAGGAGE  SERVICE':'LOCKERS  /  WATER');
      lockers(m,x+3.44*s,F,z-5.966,8,'寄取柜');
      fountain(m,x-7.832*s,F,z-5.929);
      const serviceX=x-s*3.826;
      solid(m,serviceX,F,z-1.916,5.121,1.08,1.367,sea,metal,'counter',0,.068);
      m.panel(serviceX,F+1.106,z-1.916,5.28,.078,1.437,sand,stone,0.034);
      for(let j=0;j<14;j++)m.panel(serviceX+(j-6.5)*.327,F+.456,z-1.213,.051,.83,.071,wood,oak);
      rest(m,serviceX,F,z-3.589);
      // Match the original check-in hardware, paperwork and menu.
      terminalAt(m,serviceX+s*1.29,F-.0315,z-1.916,'到达咨询','VISITOR   DESK');
      sign(m,serviceX,F+.697,z-1.161,2.132,s>0?'行李服务':'到达咨询','ARRIVALS');
      for(let j=0;j<5;j++){
         m.panel(serviceX-s*1.48,F+1.16+j*.025,z-1.768,.39,.025,.276,j%2?sand:fog,plain,0,[0,j*.078,0])
      }
      action('arrivalDesk'+s,serviceX,F,z-.161,'到达服务 · 行李与换乘',claimDesk);
      if(s<0)addPoint('cloudLock104','到达层寄存与补给',x+3.44*s,F,z-5.966+1.704,0,'服务台内侧是行李寄取柜和公共饮水台。',()=>Life9.service('luggage'));
      if(s>0)addPoint('cloudBag104','抵达层行李事务室',serviceX,F,z-.161,0,'核对行李、查看转盘和机场快线。',claimDesk);
      // Public-side lounge is separated from the back-of-house cart bay.
      screen(m,x+s*1.177,F,z-2.214,x+s*7.38,z-2.214,1.797);
      for(let i=0;i<4;i++){
        const u=x+s*(2.439+i*1.113);
        if(s>0){install('trolley',u,F,z+3);bodyAt(u,z+3,.67,1.07,F,F+1.1,'cart')}
        else rest(m,u,F,z+3,PI)
      }
      tile(m,x+4.12*s,z+3.05,6.017,2.186,F+.009,0x719199,wool);
      // Crew storage off the south public aisle, reached from the side.
      const v=s*45.84;
      screen(m,v-6.03,F,-53.601,v+6.03,-53.601,2.986,1);
      for(let i of S)screen(m,v+i*6.03,F,-53.601,v+i*6.03,-50.19,2.986);
      for(let j=0;j<3;j++){
         const u=v-4.217+j*3.114;
         for(let t of S)m.panel(u+t*1.117,F+1.204,-52.884,.084,2.408,.886,gun,metal);
         for(let l=0;l<3;l++){
            const h=F+.129+.729*l;
            m.panel(u,h,-52.884,2.29,.063,.85,wood,oak);
            if(j===1){gear(m,u,h,l);continue}
            for(let t of S){
               const k=u+t*.533;
               m.panel(k,h+.268,-52.814,.826,.47,.6,(l+j)%2?0x87999c:0xb5a98b,metal,.056);
               m.panel(k,h+.519,-52.814,.859,.063,.618,ink,metal);
               m.panel(k,h+.302,-52.51,.287,.119,.022,white,metal);
               for(let n=0;n<7;n++)m.panel(k+.017+.015*n,h+.305,-52.497,.006+(n%3)*.002,.071,.006,ink,metal);
               m.panel(k-.068,h+.305,-52.498,.096,.061,.005,l===1?clay:teal,metal);
               for(let j of S){
                 m.panel(k+j*.311,h+.432,-52.496,.066,.121,.037,gun,metal);
                 m.panel(k+j*.311,h+.457,-52.475,.052,.043,.014,zinc,metal)
               }
            }
         }
         bodyAt(u,-52.884,2.317,.922,F,F+2.403,'cabinet')
      }
      banner(m,v,F+3.418,-51.18,4.206,s>0?'场务器材':'航材备品','GROUND   SERVICES');
      action('support'+s,v,F,-51.389,'场务间 · 航班与行李',info);
   }
   function niche(m,x,y,z,w,dir,label,en){
      const v=z-dir*2.018;
      screen(m,x-w/2,y,v,x+w/2,v,2.415,2);
      for(let s of S){
         const u=x+s*w/2;
         screen(m,u,y,v,u,v+1.88*dir,2.415,1);
         bar(m,[u,y+2.379,v],[u,y+3.095,z-.428*dir],.066,zinc);
         m.panel(u,y+2.668,v,.112,.718,.132,gun,metal)
      }
      // Thin, open slatted canopy. Beams rise from the two solid returns.
      for(let i=0;i<11;i++)m.panel(x,y+3.024,v+i*.214*dir,w+.134,.109,.129,wood,oak);
      for(let s of S)m.panel(x+s*(w/2-.12),y+2.937,v+dir*1.063,.155,.109,2.313,ink,metal);
      m.panel(x,y+2.906,v+dir*1.679,w-.35,.024,.054,amber,glow);
      bodyAt(x,z-dir*.954,w+.144,2.346,y+2.872,y+3.089,'roof');
      const angle=dir<0?PI:0;
      sign(m,x,y+1.884,v+dir*.121,2.864,label,en,angle);
      tile(m,x,z,w-.094,3.902,y+.011,0xa5bcb9,wool)
   }
   function departures(s){
      const x=46.951*s;
      const m=area(s<0?'出发层 · 轻办公':'出发层 · 安静休息',x,U,-21,63);
      // The 35.39 lift path and the full 46 m east-west crossing stay open.
      surround(m,x,U,-19.75,17,9.3,3.241,3.633,2);
      sign(m,x,U+3.441,-14.951,3.027,s<0?'共享办公':'阅读休息',s<0?'WORK   LOUNGE':'READING  ROOM');
      if(s<0){
         routePanel(m,x,U,-24.221);
         tile(m,x,-20.66,9.658,5.051,U+.007,0x6f8c88,wool);
         for(let j of S)tile(m,x+j*4.613,-20.66,.035,4.94,U+.012,gold);
         workbench(m,x,U,-20.852,6.281);
         for(let t of [-1,0,1])windowSeat(m,x+t*1.671,U,-19.504,true,t+2,x+t*1.671+(t||1)*.831);
         for(let j of S){
           screen(m,x+5.355*j,U,-23.526,x+5.355*j,-18.441,2.172);
           rest(m,x+6.712*j,U,-22.417);
           const u=x+6.73*j;
           solid(m,u,U,-20.867,1.907,.783,.847,wood,oak,'table');
           taskLight(m,u+j*.58,U+.783,-20.924,-j);
           for(let n=0;n<3;n++)m.panel(u-.227*j,U+.802+.038*n,-20.827,.413,.038,.296,[blue,white,teal][n],metal,0,[0,n*.138,0])
         }
         action('travel',x,U,-17.547,'办公区 · 查看航班',boardMenu);
         addPoint('cloudWork104','出发层办公休息室',x,U,-17.547,0,'两侧独立工作间与共享充电长台。',boardMenu)
      }else{
         books(m,x,U,-23.771,7);travelShelf(m,x);
         for(let j of S){
            for(let l=0;l<3;l++)rest(m,x+5.801*j,U,-21.36+l*1.717,-j*PI/2);
            divider(m,x+4.12*j,U,-19.662,1.828)
         }
         const read=()=>Trips.pick('空中阅读室','挑一个目的地，查看到达方式。',[
           ['云瀑山','缆车和步道',()=>Connections10.open('high')],
           ['望星湖','湖畔天文台',()=>Connections10.open('starLens100')],
           ['晴川','机场快线到晴川东街',()=>Connections10.open('airportRailCity')]
         ]);
         action('reading',x,U,-21.925,'阅览室 · 选旅行读物',read);
         addPoint('cloudRead104','出发层阅读室',x,U,-21.925,0,'选择一本目的地读物，查询交通路线。',read)
      }
      const u=s*84.781;
      const t=area(s>0?'东翼 · 餐饮休息':'西翼 · 餐饮休息',s*73,U,-37,48);
      screen(t,s*56.713,U,-50.28,s*56.713,-34.088,2.52,2);
      screen(t,s*56.713,U,-34.088,s*60.106,-34.088,2.52);
      screen(t,s*78.962,U,-50.28,s*78.962,-34.088,2.52,1);
      for(let j of [-1,1]){
        const v=s*69.117+j*8.804;
        screen(t,v,U,-32.38,v-j*4.121,-32.38,1.273,2)
      }
      banner(t,s*68.981,U+4.342,-31.095,4.789,'休息与餐饮','DINING    /    CAFE',['转机　·　候机','TRANSFERS']);
      // Front of the waiting wing keeps the original open east-west path.
      for(let l=0;l<3;l++){
         const v=s*(42.98+l*19.763);
         const theme=(s>0?['近程中转','家庭会合','充电等候']:['安静等候','旅客会合','行程整理'])[l];
         screen(m,v-4.155,U,-12.792,v+4.155,-12.792,1.532,2);
         screen(m,v-4.155,U,-7.314,v+4.155,-7.314,1.532,2);
         divider(m,v,U,-10.113,3.78);
         banner(m,v,U+3.461,-8.94,3.493,theme,'DEPARTURES   /   '+(s>0?'E':'W')+(l+1))
      }
      // A proper rest and drinking area, kept clear of service doors.
      niche(t,u,U,-34.892,7.32,1,'空中茶座','LOUNGE');
      for(let j of [-1,0,1])rest(t,u+j*1.12,U,-35.863);
      fountain(t,u+4.823*s,U,-34.39);
      lockers(t,u,U,-49.294,7,'短时寄存');
      const menuId=s<0?'cloudDiningW104':'cloudDiningE104';
      addPoint(menuId,'云端小馆 · '+(s<0?'西翼':'东翼'),s*69.117,U,-43.08,0,'走近柜台可选购餐点，右手边提供套餐服务。');
      const dining=()=>Trips.pick('空中茶座','云端小馆接受选购，茶座旁设有饮水台。',[
         ['前往小馆柜台','走近柜台，挑选喜欢的餐点',()=>routeTo(menuId),true],
         ['手冲体验','查看手冲咖啡的费用与补给',()=>Life9.open('service','cafe')],
         ['查看航班',flight.code+'　'+flight.route,boardMenu]
      ]);
      action('tea'+s,u,U,-33.731,'茶座 · 休息补给',dining);
      if(s>0)addPoint('cloudCafe104','空中茶座与云端小馆',u,U,-33.731,0,'选购小馆餐点、查看手冲体验，茶座旁设有补水台。',dining)
   }
   function divider(m,x,y,z,w){
     solid(m,x,y,z,w,.684,.692,ink,metal,'cabinet',0,.067);
     m.panel(x,y+.711,z,w+.077,.071,.738,sand,oak,.024);
     for(let i of [-1,0,1]){
        m.panel(x+i*w*.34,y+.769,z,.248,.069,.144,gun,metal);
        m.panel(x+i*w*.34,y+.803,z,.171,.011,.064,teal,cool)
     }
   }
   function books(m,x,y,z,count){
      const w=count*.927;
      bodyAt(x,z,w,.647,y,y+2.37,'cabinet');
      for(let i=0;i<=count;i++)m.panel(x+(i-count/2)*.927,y+1.19,z,.054,2.38,.628,wood,oak);
      for(let j=0;j<=4;j++){
         const h=y+.126+j*.55;m.panel(x,h,z,w,.061,.622,wood,oak);
         if(j===4)continue;
         for(let i=0;i<count;i++){
            const u=x+(i+.5-count/2)*.927;
            const n=5+Math.floor(6*R8.hash(i,j+12)),d=.057;
            for(let l=0;l<n;l++){
               const t=l*d,h2=.232+.168*R8.hash(i+l,j*43),off=u-.393+t;
               m.panel(off,h+.031+h2*.5,z+.139,.051,h2,.278,[teal,clay,blue,gold,ink,sand][(i*3+l+2*j)%6],plain);
               m.panel(off,h+.086,z+.279,.039,.014,.007,white,metal)
            }
         }
      }
   }
   function cafeTable(m,t){
      const {x,y,z,s,j}=t,h=y+.826,v=z+s*.324,u=x+.161*s;
      const dish=(x,z,r,height,c)=>{
        const p=(i,l,a)=>[x+l*r*cos(i*PI/10),h+a*height,z+l*r*sin(i*PI/10)];
        const rows=[[.39,0],[.589,.043],[.99,.73],[1,.942],[.95,.994],[.773,.71],[.47,.37]];
        for(let i=0;i<20;i++)for(let k=1;k<rows.length;k++){
          const p0=rows[k-1],p1=rows[k];
          m.face(p(i,...p0),p(i,...p1),p(i+1,...p1),p(i+1,...p0),k===4?gold:c,stone)
        }
        m.disc(x,h+.244*height,z,r*.48,.265*height,c,stone,20)
      };
      // The table top stays at the old height. Glazed cups have a foot,
      // actual wall thickness, a turned lip, a handle and a recessed drink.
      dish(u,v,.149,.024,white);
      const b=h+.009,lip=.147,rr=.082;
      const p=(i,r,l)=>[u+r*cos(i*PI/10),b+l,v+r*sin(i*PI/10)];
      const stages=[[.054,0],[.058,.011],[.066,.012],[.081,.043],[rr,lip],[.075,lip],[.074,.039],[.055,.021]];
      for(let k=1;k<stages.length;k++)for(let i=0;i<20;i++){
        const l=stages[k-1],r=stages[k];
        m.face(p(i,...l),p(i+1,...l),p(i+1,...r),p(i,...r),k===5?gold:s>0?white:mint,stone)
      }
      m.disc(u,b+.122,v,.074,.005,abs(j)%2?0x643f24:0x9a6032,metal,18);
      m.pipe([[u+.081,b+.124,v],[u+.135,b+.119,v],[u+.133,b+.068,v],[u+.077,b+.049,v]],.009,s>0?white:mint,stone,6,10);
      const a=x-.217*s;
      dish(a,v,.194,.042,white);
      if((j+4+(s<0?1:0))%2===0){
        for(let l=0;l<5;l++)m.panel(a,h+.033+l*.027,v,.187,.027,.165,[0xb47045,white,0xd57571,white,0xbf8a56][l],wool,.01);
        m.bulb(a,h+.175,v,.039,.041,.047,0xc15a46,plain);
        m.bulb(a+.041,h+.178,v+.032,.024,.026,.022,0x354566,metal)
      }else{
        // One tapered crescent. The lamination follows the curl as the
        // height falls away at the ends and the tips turn inwards.
        const ring=(t,i)=>{
          const r=.061*Math.pow(max(.015,1-t*t),.73)*(1+.074*sin(7*PI*t)),q=TAU*i/11;
          const a0=t*1.717,d=.113+r*cos(q);
          return [a+d*sin(a0),h+.032+r*(.907+sin(q)),v+.067-d*cos(a0)]
        };
        for(let l=0;l<28;l++)for(let i=0;i<11;i++){
          const t=l/14-1,p=t+1/14;
          m.face(ring(t,i),ring(t,i+1),ring(p,i+1),ring(p,i),
              i>5?0xb2703d:[0xc27839,0xe9a15b,0xde9149,0xaa5c28][l%4],wool)
        }
      }
      install('flight',x,y+.025,z+s*1.319,s>0?PI:0,.918)
   }
   // Suspended twin-engine wood model. Each wing has a lifting surface,
   // shaped tip, outboard light and a turned nacelle. The suspension rods
   // are directly above the structure and clear of the reader's head.
   function glider(m,x,z,y,size,rot,c){
     const p=(u,b,v)=>[x+size*(u*cos(rot)+v*sin(rot)),y+size*b,z+size*(v*cos(rot)-u*sin(rot))];
     const line=(a,b,r,col,mat=metal)=>bar(m,p(...a),p(...b),size*r,col,mat,8);
     const lamp=(u,b,v,w,h,d,col,mat=metal,a=0)=>m.bulb(...p(u,b,v),w*size,h*size,d*size,col,mat,[0,rot,a]);
     const wing=(j,seq,col)=>{
       const pin=(i,k)=>p(j*seq[i][0],seq[i][1]+(k<2?1:-1)*.012,seq[i][k===0||k===3?2:3]);
       for(let i=1;i<seq.length;i++)for(let k=0;k<4;k++)m.face(pin(i-1,k),pin(i,k),pin(i,(k+1)%4),pin(i-1,(k+1)%4),col,oak);
       m.face(...[0,1,2,3].map(k=>pin(seq.length-1,k)),col,oak)
     };
     lamp(0,0,0,.139,.14,.822,white,stone);
     lamp(0,.065,.531,.119,.071,.166,blue);
     for(const j of S){
       wing(j,[[0,0,.227,-.159],[.33,.015,.17,-.164],[.826,.063,-.043,-.219],[1.011,.081,-.147,-.245],[1.043,.122,-.182,-.232]],c);
       wing(j,[[0,.048,-.535,-.747],[.371,.063,-.678,-.793],[.382,.068,-.719,-.767]],c);
       lamp(.341*j,-.048,.106,.082,.078,.218,gun);
       line([.341*j,-.048,.301],[.341*j,-.048,.355],.035,amber);
       lamp(.341*j,-.048,.34,.013,.147,.013,c,oak,.51*j);
       for(let i=0;i<5;i++)lamp(.135*j,.024,.231-.104*i,.009,.017,.022,blue);
       lamp(1.041*j,.126,-.206,.022,.022,.023,j>0?mint:clay,cool);
       let v=p(.37*j,.028,.061);
       bar(m,v,[v[0],U+3.544,v[2]],.008,gun)
     }
     m.panel(...p(0,.144,-.642),.036*size,.239*size,.211*size,c,metal,0,[.391,rot,0]);
     const rear=p(0,.158,-.626);
     bar(m,rear,[rear[0],U+3.546,rear[2]],.008,gun)
   }
   function playTable(m,x,z,i){
      const y=U+.009,col=[sand,mint,fog][i];
      shade(x,y,z,1.784,1.721);
      m.disc(x,y+.041,z,.463,.082,gun,metal,20);
      m.disc(x,y+.268,z,.148,.382,wood,oak,16);
      m.disc(x,y+.449,z,.633,.038,wood,oak,24);
      m.disc(x,y+.489,z,.874,.06,col,metal,26);
      m.hoop(x,y+.49,z,.866,.034,white,metal,'y',26);
      bodyAt(x,z,1.799,1.799,U,U+.54,'table');
      for(let k of S){
         const v=z+k*1.311;
         shade(x,y,v,1.074,1.105);
         m.disc(x,y+.039,v,.271,.078,gun,metal,14);
         m.disc(x,y+.175,v,.321,.212,k>0?clay:teal,wool,16);
         m.bulb(x,y+.297,v,.339,.099,.339,k>0?clay:teal,wool);
         m.hoop(x,y+.279,v,.333,.011,sand,plain,'y',18);
         bodyAt(x,v,.676,.676,U,U+.412,'seat')
      }
      const h=y+.519;
      if(i===1){
         const paper=R8.signTexture(512,368,(p,w,f)=>{
           p.fillStyle='#154655';p.fillRect(0,0,w,f);
           p.fillStyle='#fff8e8';p.font='600 43px "PingFang SC",sans-serif';p.fillText('小小领航员',26,60);
           for(let j=0;j<4;j++){
             const u=j%2*237+22,v=87+Math.floor(j/2)*132;
             p.fillStyle=['#297f87','#775447','#356794','#855167'][j];p.fillRect(u,v,224,117);
             p.fillStyle='#ffdc92';p.font='bold 28px Arial';p.fillText('0'+(j+1),u+14,v+38);
             p.fillStyle='#fff8e8';p.font='600 34px "PingFang SC",sans-serif';p.fillText(['值机','检查','候机','登机'][j],u+14,v+92)
           }
         },'小小领航员 · 四步棋');
         m.panel(x,h+.018,z,.89,.036,.645,ink,metal,.015);
         R8.printOn(m.parent,paper,x,h+.038,z,.854,.615,0,true,-PI/2);
         for(let j of S){
           m.disc(x+j*.547,h+.019,z,.087,.038,j>0?clay:gold,oak,15);
           m.bulb(x+j*.547,h+.088,z,.066,.082,.066,j>0?clay:gold,oak)
         }
      }else{
         for(let k=0;k<2;k++){
            const a=x-.406+k*.783;
            m.disc(a,h+.151,z,.032,.302,wood,oak,10);
            for(let j=0;j<4;j++)m.hoop(a,h+.031+j*.061,z,.155-.029*(k===1?j:3-j),.031,[teal,clay,blue,gold][j],metal,'y',18);
            m.bulb(a,h+.301,z,.046,.042,.046,ink)
         }
         for(let j of [-1,0,1]){
           m.panel(x+.131*j,h+.057,z+.391,.112,.114,.113,[gold,blue,clay][j+1],oak,.009);
           m.disc(x+.131*j,h+.118,z+.391,.024,.01,white,metal,9)
         }
      }
   }
   function gate(s){
      const m=area(s<0?'01 · 西候机区':'01 · 东候机区',s*18,F,-99,49);
      const d=area(s<0?'空中候机 · 办公':'空中候机 · 阅读',s*46,U,-95,63);
      const z=-112.25;
      for(let j of S){
         const x=7.951*s+.99*j;
         // Keep the active crew line at x=±4.70 clear of all furniture.
         install('kiosk',x,F,z);
         bodyAt(x,z,.847,.723,F,F+1.741,'fixture');
         const card=R8.signTexture(384,248,p=>{
            p.fillStyle='#123851';p.fillRect(0,0,384,248);
            p.fillStyle='#a1dddd';p.font='bold 31px Arial';p.fillText(flight.code,25,47);
            p.fillStyle='#ffd378';p.font='bold 94px Arial';p.fillText('01',25,156);
            p.font='600 37px "PingFang SC","Hiragino Sans GB",sans-serif';p.fillStyle='#fffbf1';p.fillText('登机口',181,119);
            p.font='600 26px "PingFang SC","Hiragino Sans GB",sans-serif';p.fillText('出门沿蓝线前行',26,219)
         },'登机 · '+s+j);
         R8.printOn(m.parent,card,x,F+1.416,z-.071,.743,.47)
      }
      const guide=()=>Trips.pick('01 号登机口',flight.code+'　'+flight.route+'。通过北侧玻璃门后沿蓝色引导线前往飞机。',[
           ['步行到客机','在机坪登机点按 E 搭乘 TB 108',()=>routeTo('airportGate'),true],
           ['登机服务','查看航线或背包',boardMenu],['返回到达厅','抵达和转运服务',claimDesk]
      ]);
      action('gate'+s,s*7.951,F,z+1.148,'登机服务 · 01 号门',guide,1.492);
      if(s>0)addPoint('cloudBoard104','01 门内登机服务',s*7.951,F,z+1.148,0,'出门沿蓝线步行至机坪登机点。',guide);
      const inner=m,outer=area(s<0?'01 · 西翼远端':'01 · 东翼远端',s*66,F,-94,49);
      for(let j=0;j<4;j++){
        const a=s*(13.32+j*19.35),m=j>1?outer:inner;
        const col=s>0?j%2?0x4a7b85:0x668f9a:j%2?0x7a8c87:0x748485;
        for(let b of [-83.419,-93.061,-104.962]){
           const w=j===0&&b===-93.061?6.33:13.861;
           tile(m,a+3.746*s,b,w,3.73,F+.006,col,wool);
           tile(m,a+3.746*s,b+1.707,w-.281,.045,F+.013,gold,metal);
        }
        for(let u of [-110.7,-86.041]){
          tile(d,a,u,7.353,3.687,U+.013,col,wool);
          tile(d,a,u+1.652,7.216,.049,U+.016,sand,metal)
        }
        if(j!==0){
           const u=a+s*3.724;
           // Real screens stop between seat pairs. Centre and stand doors
           // retain their continuous long views and transfer paths.
           screen(m,u-5.751,F,-102.883,u+5.751,-102.883,j%2?1.61:2.1,j%2?2:0);
           screen(m,u+s*7.163,F,-92.691,u+s*7.163,-84.809,2.41,2);
           if(j===1||j===3)workbench(m,u,F,-88.344,6.72);
           else{
              divider(m,u,F,-87.96,4.474);
              for(let k of S)rest(m,u+k*3.446,F,-87.96,-k*PI/2)
           }
           banner(m,u,F+3.962,-102.883,4.439,(j===2?'中转候机':'登机等候')+'　'+(s>0?'E':'W')+j,'AIR SIDE    /    01');
        }
      }
      screen(m,s*10.83,F,-110.312,s*23.545,-110.312,1.673,2);
      screen(m,s*27.04,F,-98.201,s*27.04,-94.641,2.174,1);
      for(let u of [14.32,22.14])divider(m,s*u,F,-99.024,4.682);
      banner(m,s*19.159,F+4.346,-109.436,5.89,'01　登机等候','BOARDING    /    '+flight.code);
      // The boarding readers are separated by a pair of guide fins.
      // They open onto the full-width front apron of the real door.
      for(let j of S){
         const vx=7.951*s+j*.994;
         screen(m,vx,F,-111.698,vx,-109.532,.985,0);
         bar(m,[vx,F+.992,-111.658],[vx,F+.992,-109.574],.034,mint,cool);
         tile(m,vx,-108.684,.061,1.547,F+.009,teal);
         bar(m,[s*7.951,F+.02,-109.826],[s*7.951+j*.313,F+.02,-109.413],.026,gold)
      }
      tile(m,7.951*s,-110.439,1.723,.044,F+.011,gold);
      banner(m,s*7.951,F+3.649,-112.266,3.938,'01　登机服务','TB 108    /    GATE',['↑　到达　·　行李提取','ARRIVALS    /    CLAIM']);
      // Distinct open family and quiet-work rooms around the sky lounge.
      // The upper aisle between both check desks bypasses these rooms.
      const a=55.89*s;
      surround(d,a,U,-99.021,18.576,14.102,4.36,3.533,s>0?0:2);
      sign(d,a,U+3.328,-91.832,3.863,s>0?'亲子等候':'静音工作间',s>0?'FAMILY   LOUNGE':'QUIET   ZONE');
      for(let k of S){
        screen(d,a+k*6.21,U,-104.58,a+k*6.21,-98.049,2.227,1);
        for(let l of S)rest(d,a+k*7.633,U,-102.481+l*1.401,-k*PI/2)
      }
      if(s>0){
         books(d,a,U,-104.93,6);
         tile(d,a,-99,8.426,6.338,U+.009,0x779f8d,wool);
         for(let j of S)tile(d,a+3.993*j,-99,.036,6.301,U+.012,sand,metal);
         for(let i=0;i<3;i++){
            const u=a+(i-1)*2.348;
            playTable(d,u,-99.826,i);
            glider(d,u,-99.572+(i-1)*.47,U+(i===1?2.537:2.816),i===1?1.05:.73,i===1?-.24:.53,[teal,clay,blue][i])
         }
         for(let j of S){
            const x=a+4.874*j;
            for(let k=0;k<3;k++)rest(d,x,U,-97.89-k*1.102,-j*PI/2);
            d.disc(x,U+3.425,-99.491,.174,.226,gun,metal,12);
            d.disc(x,U+3.294,-99.491,.139,.063,amber,glow,12)
         }
         const puzzle=()=>{
             let pos=0;
             const key=['值机','通过检查','在 01 号门等候','登机'];
             const view=()=>Trips.pick('小小领航员 · 出发顺序',pos===4?'全程正确。去一层看飞机起飞吧。':'来到出发厅，按顺序选择下一步。　'+pos+' / 4',
                pos===4?[['前往登机服务','沿原动线到一层 01 号门',()=>routeTo('cloudBoard104'),true],['再来一次','重新排列行程',puzzle]]:
                [3,1,0,2].map(j=>[key[j],j===2?'等待同伴':'选择这一步',()=>{if(j===pos){pos++;chime()}else toast('再想想旅客出发顺序');view()}]));
             view()
         };
         action('family',a,U,-96.367,'亲子等候 · 小小领航员',puzzle,1.794);
         addPoint('cloudFamily104','空中候机廊 · 亲子等候',a,U,-96.367,0,'坐在绘本架旁学习出发顺序。',puzzle)
      }else{
         routePanel(d,a,U,-105.879);libraryLight(d,a);
         tile(d,a,-100.164,10.923,5.46,U+.008,0x839a96,wool);
         for(let j of S)tile(d,a+j*5.241,-100.164,.036,5.07,U+.012,sand);
         workbench(d,a,U,-101.386,7.046);
         for(let j=-2;j<=2;j++)rest(d,a+j*1.339,U,-100.14,PI);
         for(let j of S){
            screen(d,a+j*1.993,U,-104.977,a+j*1.993,-102.069,1.968,2);
            rest(d,a+j*4.183,U,-103.726)
         }
         for(let j of S){
            const u=a+4.183*j;
            solid(d,u,U,-102.483,1.767,.734,.817,wood,oak,'table');
            taskLight(d,u+j*.527,U+.734,-102.523,-j)
         }
         action('quiet',a,U,-97.839,'静音工作间 · 查看航班',boardMenu);
         addPoint('cloudQuiet104','空中候机廊 · 静音工作间',a,U,-97.839,0,'充电长台和独立工作席。',boardMenu)
      }
      const q=s*34.61;
      for(let j of S)screen(d,q+5.412*j,U,-102.766,q+5.412*j,-96.187,2.639,2);
      banner(d,q,U+3.952,-96.01,4.557,'登机咨询','GATE     SERVICE',['↑　转机　·　出发层','TRANSFER    /    DEPARTURES']);
      fountain(d,s*78.667,U,-96.121);
      lockers(d,s*74.581,U,-102.995,6,'候机寄存')
   }
   function arrivals(s){
      const m=area(s>0?'东翼 · 迎客厅':'西翼 · 会合厅',s*58,F,-15,66);
      for(let j=0;j<3;j++){
         const x=s*(42.98+j*19.763);
         for(let k of S){
           screen(m,x+5.372*k,F,-14.539,x+5.372*k,-8.25,j===2?1.933:2.334,j===1?1:2);
           const u=x+k*5.355;
           bar(m,[u,F+(j===2?1.892:2.291),-8.281],[u,F+4.193,-8.281],.057,gun);
           bar(m,[u,F+(j===2?1.892:2.291),-14.339],[u,F+4.193,-14.339],.057,gun)
         }
         // Open pergola with exposed end grains, supported by both side
         // panels. Its centre is left clear under the original soffits.
         for(let a of S){
           m.panel(x,F+4.134,-11.306+a*3.029,10.914,.207,.244,gun,metal);
           m.panel(x+a*5.357,F+4.132,-11.287,.122,.232,6.364,gun,metal)
         }
         for(let i=0;i<13;i++){
            const u=x+(i-6)*.804;
            m.panel(u,F+4.302,-11.3,.258,.158,6.535,wood,oak);
            if(i%3===1)m.panel(u,F+4.195,-11.3,.091,.062,5.73,amber,glow)
         }
         bodyAt(x,-11.31,10.91,6.55,F+4.017,F+4.388,'roof');
         if(j===0)divider(m,x,F,-11.254,3.694);
         if(j===1)workbench(m,x,F,-11.397,4.272);
         if(j===2){
            books(m,x,F,-11.693,4);
            for(let x0 of S)rest(m,x+3.794*x0,F,-11.3,-x0*PI/2)
         }
      }
      const x=s*51.39;
      niche(m,x,F,-38.447,10.6,1,'抵达会合区','MEETING   POINT');
      for(let k=-2;k<=2;k++)windowSeat(m,x+k*.854,F,-39.24,false,k+3,x+k*.854);
      moveKiosk(m,x+3.51*s,F,-38.381,'地面交通',claimDesk,'快线    /    接驳巴士');
      addPoint(s>0?'cloudMeetE104':'cloudMeetW104',s>0?'东翼会合区':'西翼会合区',x+3.51*s,F,-37.21,0,'查找地面交通，前往快线或汽车总站。',claimDesk);
      const loc=s*25.637;
      screen(m,loc-5.436,F,-50.82,loc+5.436,-50.82,2.23,1);
      lockers(m,loc,F,-50.263,7,'转机行李柜');
      // Leave the original -48 through path open in front of the doors.
      banner(m,loc,F+4.05,-46.215,4.636,'抵达　·　转机','ARRIVALS    /    TRANSFER');
      const guest=area('中转廊 · 出发核对',s*21,U,-48,40);
      screen(guest,19.15*s,U,-51.673,31.12*s,-51.673,1.529,2);
      for(let i=0;i<6;i++)rest(guest,s*(20.547+i*.881),U,-50.703);
      moveKiosk(guest,s*28.533,U,-50.794,'出发与转机',passDesk,'航班状态    /    登机查询');
      if(s>0)addPoint('cloudTransfer104','二层中转服务',28.533,U,-49.623,0,'沿中轴往北到空中候机廊，可乘候机观景梯下楼。',passDesk)
   }
   function desks(){
      const pools=new Map();
      for(const t of tables){
         const s=Math.sign(t.x);
         if(!pools.has(s))pools.set(s,area((s>0?'东':'西')+'翼 · 餐具',69*s,U,-36.43,23));
         cafeTable(pools.get(s),t)
      }
   }
   banks();desks();
   for(let s of S){
      checkin(s);claim(s);service(s);departures(s);gate(s);arrivals(s);
      for(let y of [F,U])checkLane(s,y)
   }
   for(let q of zones)q.m.end();
   instances();footprints();poolLight();
   // Do not duplicate the old central, traffic-dependent airport lanes.
   // Register the outer check-in workstations with the regular, budgeted crew pool.
   const crew=[];
   function openShifts(){
     if(crew.length||typeof Crowd10==='undefined'||!Array.isArray(Crowd10.posts))return;
     for(const s of S){
       const desk=s*24.381;
       const roster=[
          [s*2.611,-8.323,0,2,'航务值机员',s>0?'清柠':'澄远','从这边往北走，经过出发检查区，在一层 01 号门沿蓝线去登机。','airportGate',0,1440],
          [-s*2.619,-8.337,0,1,'航务值机员',s>0?'林迦':'言溪','这趟环岛航班从 01 号门出发。自助机也能领取行程单。','airportHall',337,1383],
          [s*2.483,-10.344,PI,3,'行李服务员',s>0?'苇青':'朝澜','抵达层可以寄取行李。认领时等箱子经过黄色标线再拿。',s>0?'cloudClaimE104':'cloudClaimW104',0,1440]
       ];
       for(const [u,z,face,style,kind,name,story,to,start,end] of roster){
          const x=X+desk+u,i=104871+crew.length;
          const l={i,to,x,z,u:x,v:z,k:0,h:F,dx:0,dz:0,face,sit:0,night:true,requested:true,style,
             phase:R8.hash(i,281),speed:1,scale:1,rank:.35,valid:null,arrival:false,wait:0,stopHere:null,
             kind,name,story,post:{start,end}};
          Crowd10.posts.push(l);crew.push(l)
       }
     }
   }

   let active=false;
   function render(camera,q){
      const p=camera.position,x=p.x-X,y=p.y,z=p.z;
      const show=abs(x)<213&&z>-226&&z<116&&y<119;
      root.visible=show;
      if(!active&&!show)return;
      active=show;
      pools.visible=show&&nightMix.value>.02&&abs(y-U)<6.2&&(x+55.89)**2+(z+99.1)**2<34**2;
      glow.emissiveIntensity=.137+1.428*nightMix.value;
      cool.emissiveIntensity=.168+1.54*nightMix.value;
      pool.begin();
      for(const g of zones){
         const diff=abs(g.y-y),r=g.r*(q===0?.805:q===1?.916:1);
         const penalty=diff>4.94&&abs(g.x)>19?1.89:1;
         const d=(g.x-x)**2+(g.z-z)**2+diff*diff*penalty;
         g.o.visible=show&&d<r*r;
         pool.mark(g.o,g.o.visible,d,r)
      }
      pool.end();updateModels(x,y,z,q)
   }
   detailCallbacks.push(render);
   game.tick((t,dt)=>{
      if(!crew.length)openShifts();
      const x=P.x-X;
      if(abs(x)>125||P.z>13||P.z< -180||P.y>23){
         passes[owner()]=null;
         for(const lane of activeLane){lane.last=Infinity;lane.plate.visible=false}
         return
      }
      const k=owner(),pass=passes[k];
      for(const lane of activeLane){
         const u=P.z-lane.z,inside=abs(P.y-lane.y)<.301&&abs(x-lane.x)<.808;
         if(inside&&u<=0&&lane.last>0&&lane.last<1.057&&u>-.89&&!state.airborne&&!state.travel&&!state.ride&&!Trips.active){
            lane.until=t+2.18;
            if(pass&&pass.step===1){
               pass.step=2;chime();toast('检查完成 · '+flight.code+'　请沿蓝线前往一层 01 号门',3.57)
            }
         }
         lane.last=inside?u:Infinity;lane.plate.visible=t<lane.until
      }
      if(pass&&P.z< -137)passes[k]=null
   });
   installation={root,crew,extraSeats,openShifts,pools,points,actions,rows,tables,mothers,zones,areas,activeLane,render,
      current:()=>passes[owner()],service:passDesk,transfer:claimDesk,check:passage};
   return installation
 }
 return {build,row,table,returnSign,points,actions,rows,tables,areas,aboard,seatedBase,heels,get site(){return installation}}
})();
partial9.airConcourse104=AirConcourse104;
