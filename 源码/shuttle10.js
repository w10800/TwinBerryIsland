// T3 · 榕岸电车. Continuous, low-floor electric shuttle. All dimensions
// are metres. Both lanes close through real turns outside the T1/T2 lanes.
const Greenway10=(()=>{
 const {group,model,plaque,action,visibility,lerp:L,smooth:S}=R8;
 const saved=frame.clone();setFrame();
 const root=group('T3 · 榕岸电车'),X=485.48,Z=-500,R=13.42,LN=3.18,E=850.19,W=-442.26,Y0=1.68;
 const teal=0x167a86,ink=0x184154,foam=0xf4f7f1,pale=0x78d5d7,stone=0xccc8b7,iron=0x24343b,metal=0x9aa7a8;
 const paint=R8.phong('T3 · 海青漆',0xffffff,74,0xa2b9c1,{vertexColors:true});
 const trim=R8.brushed,wood=R8.oak,seat=R8.wool;
 const glass=R8.phong('T3 · 挡风玻璃',0xffffff,82,0x8eb0ba,{vertexColors:true,transparent:true,opacity:.176,depthWrite:false});
 const lamp=R8.phong('T3 · 候车灯',0xfff1ce,41,0x948869,{emissive:0xffd69a,emissiveIntensity:.19});
 const nose=R8.phong('T3 · 行车灯',0xf4fffc,51,0xb2c8ca,{emissive:0xd6ffff,emissiveIntensity:.49});
 const style={bg:'#123e50',ink:'#f7f5e5',rim:'#7ee1da'};
 const parts=[],stops=[],cars=[],stationX=[0,538,628,714,810,845];
 const labels=['榕荫里西换乘','白榕坊','南庭路口','中央公园','镜湖庭','汐光集西门'];
 const notes=['西过斑马线接 T1、T2 榕荫里西站','往北去林下里，往南到白榕坊','往南到南庭样板间','北侧花房与餐馆，南侧中央公园','沿南侧支路去镜湖庭','沿斑马线往东步行进汐光集'];
 const dwell=5.6,moving=13.2,period=dwell+moving,N=12,cycle=N*period,mod=(u,n)=>((u%n)+n)%n;
 let length=0;
 function add(len,fn){parts.push({start:length,len,fn});length+=len}
 function line(x,z,u,v){
   const len=hypot(u-x,v-z),a=Math.atan2(u-x,z-v);
   add(len,t=>[L(x,u,t),L(z,v,t),a])
 }
 function bend(x,z,r,a,b){
   const sign=b>a?1:-1;
   add(abs(b-a)*r,t=>{let q=L(a,b,t);return [x+r*cos(q),z+r*sin(q),Math.atan2(-sign*sin(q),-sign*cos(q))]})
 }
 function pose(d){
   d=mod(d,length);
   let p=parts[0];for(let j=1;j<parts.length&&parts[j].start<=d;j++)p=parts[j];
   const [x,z,yaw]=p.fn((d-p.start)/p.len);
   return {x,y:Y0,z,yaw,c:cos(yaw),s:sin(yaw)}
 }
 function mark(j,d){stops.push({j,d,index:stops.length,title:labels[j]})}
 mark(0,W+451);
 line(X+LN,W,X+LN,Z+R);
 bend(X+R,Z+R,R-LN,PI,PI*1.5);
 for(let j=1;j<=5;j++)mark(j,length+stationX[j]-(X+R));
 line(X+R,Z+LN,E,Z+LN);
 bend(E,Z,LN,PI/2,-PI/2);
 for(let j=5;j>0;j--)mark(j,length+E-stationX[j]);
 line(E,Z-LN,X+R,Z-LN);
 bend(X+R,Z+R,R+LN,-PI/2,-PI);
 mark(0,length+(-451-Z-R));
 line(X-LN,Z+R,X-LN,W);
 bend(X,W,LN,PI,0);
 for(let s of stops){
   const p=pose(s.d),end=s.index===5||s.index===11;
   s.at=p;s.dir=s.index<=4||s.index===11?1:-1;
   s.key='busGreen'+s.index;
   s.target=s.dir===1?'汐光集':'榕荫里西';
   s.out=(r,t=0)=>[p.x+p.c*r+p.s*t,p.z+p.s*r-p.c*t];
   s.side=end?'终点 · 可续乘回程':'往'+s.target
 }
 function progress(t){
   const u=clamp(t/moving,0,1),a=.239;
   return (u<a?.5*u*u/a:u>1-a?1-a-.5*(1-u)**2/a:u-.5*a)/(1-a)
 }
 function sample(age){
   const now=mod(age,cycle),i=Math.floor(now/period),t=now-i*period;
   const a=stops[i],b=stops[(i+1)%N],span=mod(b.d-a.d,length),f=progress(t-dwell);
   return {d:mod(a.d+span*f,length),index:i,t,waiting:t<dwell,speed:span*(progress(t-dwell+.047)-progress(t-dwell-.047))/.094}
 }
 const connections=[];
 function street(){
   const g=visibility(group('榕荫里 · 换乘支线',root),X,2,-469,419),m=model(g);
   const slab=(x,z,w,d,y,c,mat)=>{
     m.panel(x,y-.055,z,w,.11,d,c,mat);R8.floor(x,z,w,d,y,.11)
   };
   // The old 16 m road ends at x=480. A short independent return bay
   // and a crossing lead back to its existing stop, without sharing lanes.
   // Close the loop around the surveyed 3.18 m turn. Leave a clear
   // crossing and the same unbroken walks from both station canopies.
   const top=Z+R,base=-447.56,edge=-434.246,width=4.98;
   const straight=(u,w,c,mat)=>slab(X+u,(top+base)*.5,w,base-top,Y0,c,mat);
   straight(0,width*2,0x646e73,R8.asphalt);
   Roads9.returnBay({label:'榕岸电车西湾',parent:g,x:X,z:edge,tx:0,tz:-1,y:Y0,
      half:7.77,lane:width,centre:edge-W,radius:5.462,extent:edge-base,theme:teal});
   for(let k of [-1,1]){
     straight(k*6.375,2.79,0xd7c7ae,R8.travertine);
     m.panel(X+k*4.89,Y0+.006,(base+top)*.5,.119,.011,base-top,foam);
     m.panel(X+k*4.629,Y0+.006,(base+top)*.5,.052,.011,base-top,0xe3b361)
   }
   slab(473.84,-444,7.71,3.37,Y0,0xd7c7ae,R8.travertine);
   // Tangential connection to the two original traffic lanes.
   const bendSkin=Skins10.create(0,0,0,.107);
   for(let i=0;i<16;i++){
     const pt=(u,r)=>[X+R+r*cos(PI+u*PI/2),Y0+.008,Z+R+r*sin(PI+u*PI/2)];
     let a=i/16,b=(i+1)/16;
     const pa=pt(a,R-width),pb=pt(b,R-width),qa=pt(a,R+width),qb=pt(b,R+width);
     m.face(pa,pb,qb,qa,0x646e73,R8.asphalt);
     for(let k of [-1,1]){
        const curb=R+k*width;
        // The full-radius footway meets the quarter on its south
        // boundary, then disappears below the existing paving.
        const spoke=(u,r,h)=>{
           const v=pt(u,r);
           v[1]=h-.032*S(0,.25,Math.max(0,-492-v[2]));
           return v
        };
        const bank=(r,t,y,c,mat)=>m.face(spoke(a,r,y),spoke(b,r,y),spoke(b,t,y),spoke(a,t,y),c,mat);
        bank(curb,curb+k*2.79,Y0+.002,0xd7c7ae,R8.travertine);
        bank(curb,curb+k*.134,Y0+.011,foam,R8.plain);
        bank(curb-k*.333,curb-k*.273,Y0+.014,0xe3b361,R8.plain);
        const foot=(j,r)=>{const p=pt(j,r);p[1]=Y0;return p};
        bendSkin(foot(a,curb),foot(b,curb),foot(b,curb+k*2.79),foot(a,curb+k*2.79))
     }
     let A=pt(a,R),B=pt(b,R);
     R8.floor(.5*(A[0]+B[0]),.5*(A[2]+B[2]),9.829,hypot(B[0]-A[0],B[2]-A[2])+.65,Y0,.073,Math.atan2(B[0]-A[0],B[2]-A[2])/rad);
     if(i%3!==0){
        const mark=(u,r)=>{const p=pt(u,r);p[1]+=.011;return p};
        m.face(mark(a,R-.049),mark(b,R-.049),mark(b,R+.049),mark(a,R+.049),foam)
     }
   }
   for(let j=0;j<8;j++)m.panel(X,Y0+.007,-449-j*4.65,.083,.013,2.168,foam);
   for(let x of [462,X])for(let j=-5;j<=5;j++)m.panel(x+j*.814,x===462?1.702:1.694,x===462?-444:-445.09,.457,.014,2.853,foam);
   for(let a of [538,628,714,810])for(let j=-5;j<=5;j++)
     m.panel(a+5.928,1.693,Z+j*.814,2.779,.012,.443,foam);
   for(let j=0;j<4;j++)for(let k of [-1,1]){
     const z=-456.84-j*9.27,x=X+k*7.47;
     m.disc(x,3.046,z,.066,2.751,teal,paint,11);m.disc(x,4.565,z,.123,.315,foam,lamp,13);
     m.disc(x,4.761,z,.183,.131,ink,paint,13);
     bodyAt(x,z,.161,.161,1.614,4.856,'post');Skyline9.lamp(x,4.586,z,.62,.37,1)
   }
   for(let [x,title,a] of [[470.82,'T3   榕岸电车  →',-PI/2],[476.225,'←   环岛接驳',PI/2]]){
     m.disc(x,2.873,-446.284,.076,2.478,ink,paint,11);
     m.panel(x,3.988,-446.284,.179,.782,2.677,teal,paint,.074);
     plaque(g,x+sin(a)*.097,3.994,-446.284,title,'B A N Y A N    /    T R A N S F E R',2.577,a,style);
     bodyAt(x,-446.284,.157,.157,1.601,4.338,'post');
     bodyAt(x,-446.284,.17,2.68,3.593,4.409,'sign')
   }
   m.end()
 }
 street();
 function shelter(a){
   const [x,z]=a.out(3.664);
   // Local +Z faces the road. Preserve a through path on the inner side
   // of each shelter and keep the front edge outside the swept body.
   const angle=Math.atan2(-a.at.c,-a.at.s);
   const g=visibility(group('T3 · '+a.title,root,x,Y0,z,angle),x,3,z,218);
   const detail=visibility(group('候车与线路图',g),x,3,z,65);
   const m=model(g),n=model(detail,false);
   const hit=(u,v,w,d,y,h,k)=>{
     const p=[x+u*cos(angle)+v*sin(angle),z-u*sin(angle)+v*cos(angle)];
     bodyAt(...p,w,d,Y0+y,Y0+y+h,k,angle/rad);
     connections.push([a.index,p[0],p[1],w,d,Y0+y,Y0+y+h,k,angle])
   };
   for(let k of [-1,1]){
     const u=k*2.734;
     m.panel(u,1.524,-.672,.126,3.147,.168,teal,paint,.039);
     n.panel(u,1.541,-.574,.036,2.715,.024,foam,lamp);
     hit(u,-.68,.16,.18,0,3.157,'post');
     m.panel(u,2.698,.016,.134,.161,1.68,metal,trim,.041,[-.124,0,0])
   }
   m.panel(0,3.021,0,5.928,.154,2.096,foam,paint,.065,[-.085,0,0]);
   m.panel(0,2.892,.955,5.969,.18,.139,teal,paint,.053);
   n.panel(0,2.779,.854,5.838,.036,.047,white10,lamp);
   hit(0,0,5.967,2.115,2.699,.497,'roof');
   m.panel(0,1.367,-.683,5.354,2.676,.047,pale,glass);
   n.panel(0,1.433,-.637,5.37,.038,.028,foam,paint);
   hit(0,-.682,5.38,.057,0,2.794,'glass');
   for(let i=-1;i<=1;i++){
     let u=.443+i*.862;
     m.panel(u,.452,-.287,.834,.127,.607,i?stone:pale,seat,.051);
     m.panel(u,.714,-.549,.816,.476,.101,i?teal:ink,paint,.043,[-.131,0,0]);
     m.panel(u,.228,-.347,.201,.431,.284,metal,trim);
     hit(u,-.325,.826,.637,0,1.079,'seat')
   }
   m.panel(-1.877,1.346,-.501,1.182,2.383,.219,ink,paint,.049);
   hit(-1.881,-.476,1.189,.285,.006,2.547,'sign');
   plaque(detail,-1.877,2.202,-.381,'T3  榕岸','B A N Y A N    /    E V',1.081,0,style);
   n.panel(-1.915,1.372,-.371,.034,1.16,.031,pale,paint);
   for(let j=0;j<6;j++){
      const h=1.926-j*.215;
      n.disc(-1.915,h,-.331,j===a.j?.053:.036,.036,j===a.j?white10:foam,j===a.j?lamp:paint,8);
      n.panel(-1.725,h,-.332,.218+j*.022,.021,.016,j===a.j?white10:pale,j===a.j?lamp:paint)
   }
   m.panel(.16,2.497,.698,4.721,.791,.112,teal,paint,.042);
   plaque(detail,.158,2.498,.762,'T3   '+a.title+'　·　'+a.target,'B A N Y A N    /    E A S T    S H U T T L E',3.114,0,style);
   hit(.16,.697,4.73,.117,2.088,.821,'sign');
   for(let k of [-1,1]){
      const [X,Z0]=a.out(2.826,k*1.946);
      Skyline9.lamp(X,4.493,Z0,.72,.294,1.017)
   }
   m.end();n.end();
   const [u,v]=a.out(2.448);
   a.entry={x:u,y:Y0,z:v,yaw:angle<0?PI-angle:-PI-angle,pitch:-.112};
   Trips.point(a.key,'T3 · '+a.title+'（往'+a.target+'）',u,Y0,v,a.entry.yaw,-.112,notes[a.j]+'。免费乘车，按站牌方向行驶。',4.114);
   action(u,Y0,v,3.48,()=>a.title+' · 往'+a.target+' · '+eta(a)+' 秒',()=>choose(a),()=>abs(P.y-Y0)<.848,.612);
   Trips.shortcuts[a.key]=()=>choose(a)
 }
 const white10=0xfcffed;
 for(let a of stops)shelter(a);


 // Lightweight, open-sided low-speed EV. Distances to axles, wheel rolling
 // and the two rear passenger sockets stay fixed to this same frame.
 CabinCrew10.laminate(glass);
 const crew=CabinCrew10.pool('host'),places=[[.397,.943,1.065,.974,1.291,1.48,.167,.537,.597,1.372],[-.433,.943,-1.071,.967,.601]];
 function template(){
   const g=new T.Group(),detail=group('内饰',g);
   const m=model(g),q=model(detail,false);
   m.panel(0,.369,0,1.866,.309,3.968,ink,paint,.142);
   m.panel(0,.531,0,1.862,.097,3.978,foam,paint,.047);
   m.panel(0,.585,0,1.776,.023,3.796,stone,wood);
   for(let j=-6;j<=6;j++)q.panel(j*.13,.599,0,.007,.006,3.627,ink);
   m.panel(0,2.398,.006,2.02,.167,4.061,foam,paint,.081);
   m.panel(0,2.309,0,1.988,.056,4.017,teal,paint,.022);
   q.panel(0,2.494,0,1.57,.033,3.29,ink,paint,.012);
   for(let j=0;j<15;j++)q.panel(0,2.513,-1.538+j*.217,1.521,.01,.011,metal,trim);
   CabinCrew10.wheel(detail,q,places[0],ink,paint);
   CabinCrew10.blades(q,.79,1.122,1.805,.074,iron,paint);
   CabinCrew10.stopLamp(g,1.927,-1.768,.776,.69,[.872,-2.014,.184,.066]);
   m.panel(0,1.927,-1.749,.811,.059,.02,0xa03225,paint);
   m.panel(.397,1.048,1.71,.662,.193,.223,ink,paint,.051);
   for(let k of [-1,1]){
     q.panel(k*.689,2.263,0,.066,.047,3.64,foam,lamp);
     for(let a of [-1,1]){
       let v=1.821*a;
       m.pole([k*.867,.648,v],[k*.838,2.344,v-.116*a],.051,teal,paint,10);
       if(a<0)continue;
       m.pole([k*.824,1.681,v],[k*1.038,1.721,v-.086*a],.022,metal,trim,8);
       q.panel(k*1.032,1.726,v-.094*a,.141,.249,.071,ink,paint,.034);
       q.panel(k*1.036,1.736,v-.134*a,.121,.221,.011,metal,trim)
     }
     m.panel(0,.797,k*1.804,1.842,.584,.373,teal,paint,.113);
     m.panel(0,1.042,k*1.795,1.786,.122,.334,foam,paint,.052);
     m.panel(0,1.632,1.739*k,1.661,1.231,.041,pale,glass,0,[-.074*k,0,0]);
     if(k>0){
       for(let h of [-1,1]){
         m.panel(.644*h,.86,1.974,.367,.137,.064,ink,paint,.026);
         m.panel(.644*h,.894,2.007,.291,.034,.013,foam,nose);
         q.pole([.558*h,.829,2.002],[.558*h,.829,2.016],.038,foam,nose,12);
         q.panel(.744*h,.829,2.009,.085,.034,.011,0xfab249,R8.luminous);
         m.panel(.672*h,.841,-1.973,.291,.199,.059,ink,paint,.026);
         m.panel(.69*h,.872,-2.003,.194,.071,.015,0xbf241d,R8.luminous);
         m.panel(.785*h,.843,-2.003,.031,.152,.015,0xde3128,R8.luminous);
         q.panel(.696*h,.792,-2.003,.102,.028,.014,0xf8aa42,paint)
       }
       q.panel(0,.744,1.998,.668,.142,.019,ink,paint);
       for(let j=-2;j<=2;j++)q.panel(j*.096,.749,2.011,.017,.109,.016,metal,trim);
       m.panel(0,.855,-1.989,.846,.163,.019,ink,paint);
       for(let j=0;j<3;j++)q.panel(0,.802+j*.051,-2.002,.773,.019,.014,metal,trim,0,[.236,0,0]);
       m.panel(0,.681,-1.989,.34,.098,.022,foam,paint);
     }
     m.panel(0,2.147,k*1.775,1.716,.362,.083,ink,paint,.028);
     q.panel(k*.87,.448,0,.086,.056,3.577,pale,paint);
     m.panel(k*.897,.286,-.095,.201,.077,2.056,metal,trim,.032)
   }
   for(let z of [-1.098,.04,1.051]){
      m.panel(0,.728,z,1.53,.256,.461,teal,paint,.059);
      m.panel(0,.876,z,1.631,.134,.528,0xb4dcd6,seat,.063);
      m.panel(0,1.141,z-.233,1.594,.429,.128,foam,seat,.061,[-.139,0,0]);
      for(let k of [-1,1]){
        m.pole([k*.837,.612,z-.353],[k*.827,2.323,z-.331],.034,metal,trim,9);
        q.pole([k*.784,1.346,z-.312],[k*.784,1.346,z+.136],.024,teal,paint,8)
      }
      q.pole([-.807,1.39,z-.317],[.808,1.39,z-.317],.021,metal,trim,9)
   }
   q.panel(.397,1.348,.802,.511,.307,.127,teal,seat,.054,[-.139,0,0]);
   m.end();q.end();
   for(let k of [-1,1])for(let side of [-1,1]){
     const w=group('轮'+k+side,g,k*.881,.318,side*1.299),b=model(w,false);
     b.pole([-.111,0,0],[.111,0,0],.318,iron,paint,19);
     b.pole([k*.117,0,0],[k*.137,0,0],.196,metal,trim,14);
     for(let j=0;j<4;j++)b.pole([k*.142,0,0],[k*.142,.161*cos(j*PI/2),.161*sin(j*PI/2)],.019,teal,paint,7);
     b.end()
   }
   return g
 }
 const core=template();
 function vehicle(slot){
   const g=core.clone(true);root.add(g);g.name='T3 · '+(slot+1);
   const detail=g.getObjectByName('内饰'),wheels=[];
   for(let k of [-1,1]){
     for(let j of [-1,1])wheels.push(g.getObjectByName('轮'+k+j));
     plaque(detail,0,2.144,k*1.821,'T3   榕岸电车','T I D A L    /    E V',1.262,k>0?0:PI,style)
   }
   const simple=group('远景 · 榕岸电车',root),m=model(simple,false);
   m.panel(0,.566,0,1.861,.716,3.976,teal,paint);
   m.panel(0,2.372,0,2.02,.179,4.04,foam,paint);
   for(let u of [-.866,.866])for(let v of [-1.733,1.733])m.panel(u,1.583,v,.103,1.491,.107,ink,paint);
   for(let k of [-1,1]){
     m.panel(0,1.592,k*1.731,1.67,1.361,.04,pale,glass);
     m.panel(0,.899,k*1.992,1.664,.083,.019,k>0?foam:0xcf3727,k>0?nose:R8.luminous);
     m.pole([-.943,.304,k*1.271],[.943,.304,k*1.271],.312,iron,paint,7)
   }
   m.end();
   const entry=cycle*slot/10,q=sample(entry);
   const car={slot,g,simple,detail,wheels,stop:g.getObjectByName('制动灯组'),rim:g.getObjectByName('方向盘'),age:entry,q,p:pose(q.d),brake:false,wheel:0};
   cars.push(car);return car
 }
 for(let j=0;j<10;j++)vehicle(j);
 function renderCar(o){
   let {g,simple,detail,wheels,p}=o,eye=cam.position;
   let d=(eye.x-p.x)**2+(eye.z-p.z)**2+(eye.y-p.y)**2;
   const near=d<74**2||Trips.active?.green===o;
   g.visible=near;simple.visible=!near&&d<432**2;
   if(!g.visible&&!simple.visible)return;
   const model=near?g:simple;
   model.position.set(p.x,p.y,p.z);model.rotation.y=PI-p.yaw;
   if(near){
     detail.visible=d<47**2||Trips.active?.green===o;
     let steer=shortAngle(pose(o.q.d+1.05).yaw-pose(o.q.d-1.05).yaw);
     o.rim.rotation.z=clamp(steer*1.36,-.65,.65);
     o.stop.visible=o.brake||o.q.waiting||o.q.t>period-moving*.239;
     crew.add(g,places,Trips.active?.green===o?0:d,o.rim.rotation.z,o);
     for(let w of wheels)w.rotation.set(o.wheel,w.position.z>0?-.62*steer:0,0,'YXZ')
   }
 }
 const close=(x,z)=>x>474&&x<878&&z> -509&&z< -433;
 // Collision and crowd planning use the same track. A stationary queue
 // must not spill over the return bend and hold a shuttle forever.
 function onTrack(x,z,pad=0){
   if(!close(x,z))return false;
   let d=1.144+pad;
   if(x>=E)return abs(hypot(x-E,z-Z)-LN)<d;
   if(x>=X+R)return abs(abs(z-Z)-LN)<d;
   if(z<W&&z>=Z+R)return abs(abs(x-X)-LN)<d;
   if(z>=W)return abs(hypot(x-X,z-W)-LN)<d;
   return abs(abs(hypot(x-X-R,z-Z-R)-R)-LN)<d
 }
 function overlaps(p,x,z,r,front=0){
   const u=x-p.x,v=z-p.z;
   return abs(u*p.c+v*p.s)<1.027+r&&abs(u*p.s-v*p.c-front*.5)<2.031+r+front*.5
 }
 function contact(x,z,y,r=.278,h=1.748){
   return close(x,z)&&y<Y0+2.543&&y+h>Y0+.117&&cars.some(o=>overlaps(o.p,x,z,r))
 }
 function ceiling(x,z){return close(x,z)&&cars.some(o=>overlaps(o.p,x,z,3))?Y0+2.744:0}
 let previous=-1,localClock=-1,lastScan=-1,peopleNear=[];
 function roadUser(a,o){
   if(!a||a.y>Y0+2.524||a.y<Y0-1.81||abs(a.x-o.p.x)>16||abs(a.z-o.p.z)>16)return false;
   return true
 }
 function elapsedTo(o,index){
    const gap=mod(index*period-o.age,cycle);
    return o.q.index===index&&o.q.t<dwell-2.42?0:gap
 }
 function next(a){
   let o=cars[0],t=elapsedTo(o,a.index);
   for(let j=1;j<cars.length;j++){
     const u=elapsedTo(cars[j],a.index);
     if(u<t){o=cars[j];t=u}
   }
   return {o,t}
 }
 function eta(a){return Math.ceil(next(a).t)}
 function tick(t,dt){
   if(localClock===t)return;localClock=t;
   lamp.emissiveIntensity=.124+nightMix.value*1.831;
   nose.emissiveIntensity=.369+nightMix.value*1.922;
   const now=Trips.clock();
   const step=previous<0?0:clamp(now-previous,0,.185);
   previous=now;
   const riding=Trips.active?.green,other=Trips.peer();
   crew.begin();
   if(t-lastScan>.224||lastScan<0){
     lastScan=t;
     peopleNear=typeof Crowd10==='undefined'?[]:Crowd10.list.filter(v=>close(v.x,v.z)&&abs(v.y-Y0)<1.8)
   }
   for(let o of cars){
     const a=o.q;
     let delta=step;
     if(Trips.active?.rider&&o===riding&&other?.kind==='greenBus'&&Number.isFinite(other.age)){
       let shift=mod(other.age-o.age+cycle*.5,cycle)-cycle*.5;
       delta+=clamp(shift,-step*.44,step*.44)
     }
     const q=sample(o.age+delta),p=pose(q.d);
     const gap=mod(q.d-a.d,length),braking=.65+q.speed*.43;
     let hold=false;
     if(gap>.00001){
       for(let v of cars)if(v!==o&&mod(v.q.d-q.d,length)<5.49+q.speed*.31){hold=true;break}
       if(!hold&&!Trips.active?.isBus&&roadUser(P,o)){
         const radius=state.travel==='scooter'?.842:.339;
         hold=overlaps(p,P.x,P.z,radius,braking)&&(!overlaps(o.p,P.x,P.z,radius)||hypot(p.x-P.x,p.z-P.z)<hypot(o.p.x-P.x,o.p.z-P.z))
       }
       if(!hold&&other?.kind!=='greenBus'&&roadUser(state.peer,o))hold=overlaps(p,state.peer.x,state.peer.z,.361,braking);
       if(!hold)for(let a of peopleNear)if(onTrack(a.x,a.z,.433)&&overlaps(p,a.x,a.z,.374,braking)){hold=true;break}
       if(!hold&&partial9.guests?.contact(p.x+p.s*(2.16+braking),p.z-p.c*(2.16+braking),Y0,1.184))hold=true
     }
     o.brake=hold;
     if(!hold){
        o.wheel=mod(o.wheel+gap/.318,TAU);o.q=q;o.p=p;o.age=mod(o.age+delta,cycle)
     }
     renderCar(o)
   }
   crew.end(t)
 }
 game.tick(tick);


 crew.begin();for(let o of cars)renderCar(o);crew.end(0);
 function walkPoint(a,seat=state.seat){
    const [x,z]=a.out(2.581,seat?.733:-.733);
    return {x,y:Y0,z,yaw:a.at.yaw-PI*.5,pitch:-.092}
 }
 function landing(a){
   const q=walkPoint(a),p=safeSite(q.x,q.z,q.y,false,2.71,state.peer);
   return p?{...q,...p}:q
 }
 function shoulder(o){
   const p=o.p,x=p.x+p.c*2.854,z=p.z+p.s*2.854;
   const q=safeSite(x,z,Y0,false,4.83,state.peer);
   return q?{...q,yaw:p.yaw,pitch:-.071}:landing(stops[o.q.index])
 }
 function passenger(o,j){
   const {p}=o,w=j?.421:-.421;
   return {x:p.x-p.c*w+p.s*.037,z:p.z-p.s*w-p.c*.037,y:p.y+.489,yaw:p.yaw,pitch:-.144}
 }
 function blend(a,b,t){
   const u=S(0,1,t);
   for(let k of ['x','y','z','pitch'])P[k]=L(a[k],b[k],u);
   P.yaw=a.yaw+u*shortAngle(b.yaw-a.yaw)
 }
 function board(from,to,peer=null){
    if(!stops[from]||!stops[to]||from===to||peer&&(!cars[peer.slot]||!Number.isFinite(peer.age)))return false;
    const a=stops[from],seatIndex=state.seat;
    const s={kind:'greenBus',title:'T3 · 榕岸电车',token:peer?.id,start:peer?.start??Trips.clock(),rider:!!peer,
      from,to,green:peer?cars[peer.slot]:next(a).o,phase:peer?.ready?2:0,view:0,isBus:false,age:0};
    if(peer){s.green.age=mod(peer.age,cycle);s.green.q=sample(s.green.age);s.green.p=pose(s.green.q.d)}
    const home=walkPoint(a),here=()=>stops[s.to];
    const visible=()=>s.phase===2&&s.view===2;
    function step(t){
       tick(state.time,t);
       const leader=s.rider&&Trips.together(s);
       if(leader&&stops[leader.to])s.to=leader.to;
       let o=s.green;
       if(!s.phase){
         const pick=next(a);
         if(!peer)s.green=o=pick.o;
         const seconds=Math.ceil(elapsedTo(o,from));
         blend(s.origin,home,s.t/.686);
         Trips.status(seconds?'下一班约 '+seconds+' 秒':'正在靠站','前往'+here().title+' · 到站后自动上车');
         if(o.q.index===from&&o.q.t>=.37&&o.q.t<=dwell-1.746&&s.t>.574||leader?.ready){
           s.phase=1;s.age=0;s.isBus=true;chime()
         }else return
       }
       s.age+=t;s.isBus=true;
       const p=passenger(o,seatIndex),q=o.q;
       if(s.phase===1){
          blend(home,p,s.age/1.328);Trips.status('上车中','请坐稳，前往'+here().title);
          if(s.age>=1.328)s.phase=2;
          return
       }
       if(s.phase===2){
          Object.assign(P,p);
          let label=stops[(q.index+1)%N].title;
          const remain=mod(here().d-q.d,length);
          Trips.status(o.brake?'礼让行人':q.waiting?'停靠 · '+stops[q.index].title:'下一站 · '+label,
             '前往'+here().title+' · 还有 '+Math.round(remain)+' 米 · 拖动环顾');
          if(q.index===s.to&&q.waiting&&q.t>.349||leader?.done){s.phase=3;s.age=0;chime()}
       }
       if(s.phase===3){
          blend(p,walkPoint(here()),s.age/1.29);
          Trips.status('抵达'+here().title,'正在下车');
          if(s.age>=1.3){
             const target=here();
             if(s.transferGoal===target.key)s.transferGoal='';
             Trips.leave(true,landing(target));
             toast('已到'+target.title+' · '+notes[target.j],3.853)
          }
       }
    }
    s.tick=step;s.enter=()=>{if(peer)s.origin=home;step(0)};
    s.buttons=[
      ['KeyC',()=>s.phase===2?['看侧窗','看外景','回座位'][s.view]:'看车道',()=>{
         if(s.phase===2)s.view=(s.view+1)%3;
         s.pan=s.tilt=0
      }],
      ['KeyF','拍照',()=>Trips.snapshot('T3 榕岸电车 · '+here().title)],
      ['KeyE',()=>s.phase===0?'取消候车':s.phase===3?'下车中':'下一站下车',()=>{
        if(s.phase===0){Trips.leave(true,landing(a));return}
        if(s.phase<3){
           if(!s.rider)s.to=(s.green.q.index+1)%N;
           else toast('同乘时由发车人选择下车站。')
        }
      },'main']
    ];
    s.lens=()=>{
       const {p}=s.green;
       if(visible()){
         const a=p.yaw+s.pan,r=7.683;
         Trips.gaze(new V(p.x-r*sin(a),p.y+3.71+s.tilt*2.32,p.z+r*cos(a)),new V(p.x,p.y+1.261,p.z),58)
       }else{
         const seat=S(1.588,0,hypot(P.x-p.x,P.z-p.z));
         Trips.camera(P.x,P.y+1.638-.327*seat,P.z,P.yaw+s.pan+(s.phase===2&&s.view===1?1.47:0),P.pitch+s.tilt,71)
       }
    };
    s.cast=t=>{
       const together=!!Trips.together(s);
       if(s.phase!==2)return;
       for(let j=0;j<2;j++){
         if(j!==seatIndex&&!together)continue;
         const m=partnerModels[j];
         m.root.visible=j!==seatIndex||visible();
         if(m.root.visible)CabinCrew10.passenger(m,t,s.green.p,j?.421:-.421,.943,.074,.601)
       }
    };
    s.net=()=>({slot:s.green.slot,age:s.green.age,from,to:s.to,start:s.start,ready:+(s.phase>0),done:+(s.phase===3)});
    s.exit=()=>s.phase===0?landing(a):s.phase===3?landing(here()):shoulder(s.green);
    s.free=()=>{partnerModels[seatIndex].root.visible=false;state.speed=0};
    return Trips.begin(s)
 }
 function choose(a){
   const choices=[],how=a.dir,limit=how>0?5:0;
   for(let j=a.j+how;j>=0&&j<=5;j+=how){
     const to=how>0?j:11-j;
     choices.push([labels[j],notes[j],()=>board(a.index,to),j===limit])
   }
   if(Trips.peer()?.kind==='greenBus'&&Trips.canJoin())choices.unshift(['与同伴同乘','加入同一辆榕岸电车',()=>Trips.join(),true]);
   const across=stops[N-1-a.index];
   if(a.j>0&&a.j<5)choices.push(['去对面乘车','沿斑马线到往'+across.target+'的站台',()=>navigateTo(across.key)]);
   Trips.pick('T3 · '+a.title,'免费乘车，下一班约 '+eta(a)+' 秒。候车时可环顾，上车后可选择下一站下车。',choices)
 }
 Trips.receivers.greenBus=p=>board(p.from,p.to,p);
 frame.copy(saved);
 return {root,stops,cars,length,parts,period,dwell,moving,cycle,pose,sample,tick,onTrack,contact,ceiling,board,eta,landing,connections}
})();
partial9.greenway=Greenway10;
