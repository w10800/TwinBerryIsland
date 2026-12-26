// A silver-framed glass observatory on the ridge. The sky atlas is fictional,
// arranged for this island. Its directions and elevations match the sight exactly.
const Zenith=(()=>{
 const {group,model,plain,brushed,ipe,travertine,oak,luminous,softGlass,shadedGlass,lerp:L,smooth:S,rnd,draw,floor,plaque,action}=R8;
 const terrace=group('云顶星台'),m=model(terrace),X=-129.886,Y0=82,Z=-70.617,R=3.561;
 const gold=0xb58b58,silver=0xcdc5b4,milk=0xf5e6c9,night=0x234343,glow=0xffdc9c;
 function deck(x,z,w,d,e=82){
   m.panel(x,e-.349,z,w,.576,d,0x735f49,ipe,.067);
   m.panel(x,e-.073,z,w+.041,.14,d+.052,0xe7cda4,ipe,.024);floor(x,z,w,d,e,.669)
 }
 deck(-129.19,-69.839,12.739,10.652);
 deck(-135.47,-71.61,1.356,3.732);deck(-136.55,-68.041,3.169,3.92);
 deck(-124.167,-64.022,6.149,3.661);
 m.disc(X,81.968,Z,3.937,.12,0xe1cda9,travertine,96);
 m.hoop(X,82.033,Z,3.756,.028,gold,brushed,'y',110);
 m.hoop(X,82.038,Z,3.576,.017,glow,luminous,'y',96);
 const pt=(a,r,h=0)=>[X+cos(a)*r,Y0+h,Z+sin(a)*r];
 // Bent laminated panels with vents and a hinged slot facing the southern sky.
 const canopy=(a,t,more=0)=>pt(a,(R+more)*cos(t),1.235+2.871*sin(t));
 for(let i=0;i<32;i++){
    let a=i*TAU/32,b=(i+1)*TAU/32;
    let opening=i>=10&&i<=14||i>=2&&i<=5;
    let p=pt(a,R),q=pt(b,R);
    if(!opening){
      m.face(p,q,pt(b,R,1.235),pt(a,R,1.235),0xc8ede7,shadedGlass);
      m.pole(p,pt(a,R,1.266),.027,gold,brushed);
      for(let y of [.084,1.215])m.pole(pt(a,R,y),pt(b,R,y),y<1?.067:.032,silver,brushed);
      railBody([p[0],p[2]],[q[0],q[2]],.107,82,84.849);
    }
    for(let j=0;j<12;j++){
      let t=j*PI/25.71,u=(j+1)*PI/25.71;
      if(opening&&j<4)continue;
      const clear=i>2&&i<8&&j>=5;
      if(!clear)m.face(canopy(a,t),canopy(b,t),canopy(b,u),canopy(a,u),j<2?0x82bab8:0xafceb8,softGlass);
      if(i%2===0||opening&&(i===5||i===14))m.pole(canopy(a,t),canopy(a,u),.035,silver,brushed,8);
      if([0,4,9].includes(j))m.pole(canopy(a,t),canopy(b,t),j===4?.045:.027,gold,brushed,8);
      if(j===4)m.pole(canopy(a,t-.027),canopy(b,t-.027),.014,glow,luminous,7)
    }
 }
 m.disc(X,86.091,Z,.492,.117,0x726b59,brushed,48);
 bodyAt(X,Z,5.716,5.729,84.426,86.201,'canopy');
 canopyAt(X,Z,3.791,84.31,86.22);
 function seat(a,b){
   for(let j=0;j<14;j++){
    let p=L(a,b,j/14),q=L(a,b,(j+1)/14);
    for(let [y,c,r,mat] of [[.27,0x80604b,.178,ipe],[.486,milk,.137,R8.wool],[.887,0xb89568,.112,oak]])
     m.pole(pt(p,y>.66?3.32:3.076,y),pt(q,y>.66?3.32:3.076,y),r,c,mat,12);
    if(j%3===0)m.pole(pt(p,3.277,.26),pt(p,3.316,.903),.041,gold,brushed)
   }
 }
 seat(PI*1.222,PI*1.864);
 const scope=group('折射望远镜',terrace,X,Y0,Z);
 let instrument=model(scope);
 instrument.disc(0,.068,0,.947,.136,0x776958,brushed,64);
 for(let i=0;i<3;i++){
  const a=TAU*i/3;
  let base=[.738*cos(a),.124,.738*sin(a)];
  instrument.pole(base,[0,1.244,0],.053,0x58472b,ipe,10);
  instrument.disc(base[0],.143,base[2],.089,.042,gold,brushed);
  instrument.pole([.44*cos(a),.557,.44*sin(a)],[0,.667,0],.02,gold,brushed)
 }
 instrument.disc(0,1.234,0,.167,.23,night,brushed,32);
 instrument.disc(0,1.377,0,.133,.071,gold,brushed,32);
 const a0=2.18;
 const lens=r=>[r*cos(a0)*.804,1.75+r*.596,r*sin(a0)*.804];
 for(let s of [-1,1]){
   instrument.pole([s*.097,1.31,0],[s*.196,1.788,s*.128],.057,gold,brushed);
   instrument.bulb(s*.198,1.769,s*.134,.113,.086,.083,night,brushed)
 }
 for(let [p,q,r,c] of [[-.864,.841,.171,milk],[-.714,.906,.14,night],[.777,1.063,.201,night],[.868,.902,.212,gold],[1.064,1.074,.171,0x34616d],[-1.342,-.691,.054,night],[-1.41,-1.285,.078,0x282724]])instrument.pole(lens(p),lens(q),r,c,brushed,40);
 for(let t of [-.873,-.722,-.279,.213,.688])instrument.pole(lens(t),lens(t+.041),.182,gold,brushed,28);
 instrument.pole(lens(-.71),[-.04,1.634,-.533],.03,night,brushed);
 instrument.pole([-.15,1.511,-.613],[-.511,1.866,-.216],.047,gold,brushed);
 instrument.end();bodyAt(X,Z,1.761,1.744,82,84.43,'instrument');
 // Railings leave two openings, one for the mountain stair and one for flight.
 for(let [u,v,p,q] of [[-135.52,-75.026,-122.922,-75.026],[-135.52,-75.026,-135.52,-73.401],[-122.907,-75.017,-122.907,-65.963],[-137.97,-69.852,-137.97,-66.238],[-137.931,-66.232,-135.51,-66.232],[-135.478,-66.193,-135.478,-64.721],[-135.478,-64.721,-127.199,-64.721],[-127.16,-64.64,-127.16,-62.334],[-121.221,-65.676,-121.221,-62.361],[-121.209,-65.819,-122.892,-65.819]]){
    R8.fence(m,[u,v],[p,q],82,1.074,true,0x8d795b)
 }
 for(let j=0;j<18;j++){
   const a=j*TAU/18;
   if(sin(a)>.46)continue;
   const [u,y,v]=pt(a,2.17,.04);
   m.panel(u,y,v,j%3===0?.23:.098,.014,.022,0xbb9858,brushed,0,[0,-a,0])
 }
 const sign=group('星台铭牌',terrace,-133.04,82,-72.893,-1.692);
 const pl=model(sign);
 pl.panel(0,.846,0,1.889,1.678,.174,night,ipe,.067);pl.panel(0,1.698,0,1.746,.013,.078,glow,luminous);
 pl.end();plaque(sign,0,1.33,.101,'云顶星台','OBSERVATORY    /    82 M',1.781);
 bodyAt(-133.04,-72.893,.401,1.889,82,83.74);
 const strip={x:-124.28,y:82,z:-63.782,yaw:2.414,pitch:-.391};
 for(let k of [-1,1]){
   for(let i=0;i<3;i++){
    const z=-64.848+i*.829;
    m.pole([strip.x,82.011,z+.63],[strip.x+k*1.17,82.011,z],.04,0xefb460,luminous,8)
   }
   m.panel(strip.x+k*2.254,82.009,-64.043,.084,.018,3.412,gold,brushed)
 }
 m.panel(-127.898,82.33,-65.321,.211,.703,.21,night,brushed);
 m.panel(-127.978,82.853,-65.331,1.962,.651,.153,0x4c4e48,ipe,.028);
 plaque(terrace,-127.978,82.876,-65.419,'起飞台　←','GLIDE   /   82 M',1.775,PI);
 m.end();
 const source={x:-132.46,y:82,z:-68.219,yaw:.839,pitch:-.076};
 Trips.point('peak','云顶观星台',source.x,82,source.z,source.yaw,source.pitch,'夜间望远镜和海风露台。沿铜箭头可到喷射背包起点。',4.2);
 R8.action(X,82,Z,4.483,'望远镜 · 寻找三颗星',()=>start(),()=>abs(P.y-82)<.83,.67);
 R8.action(strip.x,82,strip.z,3.881,'从云顶启动喷射背包',launch,()=>abs(P.y-82)<.835,.74);
 function launch(){
   if(Trips.active)Trips.leave(true,strip);
   if(state.modal)closeSheet();
   const landing=safeSite(strip.x,strip.z,82,true,2.45,state.peer);
   if(!landing){toast('等同伴离开起飞台再出发');return}
   place(landing.x,landing.z,strip.yaw,strip.pitch,landing.y);toggleWing();
   if(state.travel==='wing'){flight.alt=88.647;optics.reset()}
 }
 let sky=null;
 const stars=[
  {name:'鲸尾',yaw:26,h:34,color:0x91e8ea,figure:[[-15,3],[-8,-2],[0,0],[6,-7],[8,2],[15,6],[9,6],[8,2],[0,0]]},
  {name:'雨燕',yaw:67,h:49,color:0xffdc8c,figure:[[-18,7],[-8,2],[0,0],[7,4],[16,11],[10,1],[0,0],[-5,-9],[0,-5],[4,-11]]},
  {name:'双莓',yaw:104,h:30,color:0xf4c4d7,figure:[[-7,5],[-14,3],[-13,-3],[-7,-7],[0,0],[-7,5],[-4,9],[0,0],[6,5],[13,3],[11,-3],[7,-6],[0,0],[3,9]]}
 ];
 function vector(yaw,h,r=84){return new V(r*sin(yaw)*cos(h),r*sin(h),-r*cos(yaw)*cos(h))}
 function universe(){
   const world=new T.Scene(),set=group('星迹',world);
   const skyMat=new T.ShaderMaterial({depthWrite:false,side:T.BackSide,uniforms:{atlas8:{value:lut},tick:waveTime},vertexShader:`
     varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`
      varying vec3 p;uniform sampler2D atlas8;uniform float tick;
      float fractal(vec2 t){
       vec2 a=t;float total=0.,ratio=.561;mat2 r=mat2(1.612,1.29,-1.29,1.612);
       for(int i=0;i<6;i++){total+=texture2D(atlas8,a).g*ratio;a=r*a+.37;ratio*=.54;}
       return total;
      }
      void main(){
       vec3 d=normalize(p);
       float h=clamp(d.y,.0,1.);
       vec3 c=mix(vec3(.158,.093,.142),vec3(.0034,.0092,.029),smoothstep(-.136,.415,h));
       c+=vec3(.023,.035,.071)*pow(1.-h,3.);
       vec2 v=vec2(atan(d.z,d.x)*.513,asin(clamp(d.y,-.999,.999))*.77);
       float neb=fractal(v*.78+1.11);
       float p0=dot(d,normalize(vec3(.607,-.648,.711)))+.044*sin(neb*8.)+.028;
       float band=exp(-5.6*abs(p0-.334*(neb-.529)));
       float drift=fractal(v*3.652+neb*.267);
       float contrast=clamp(1.228*drift+.934*neb-.73,.0,1.);
       float strand=clamp((texture2D(atlas8,v*28.83).r-.363)*1.727,.16,1.);
       c+=mix(vec3(.019,.064,.167),vec3(.232,.117,.181),smoothstep(.389,.737,neb))*band*contrast*(.411+strand)*2.148;
       c+=vec3(.123,.081,.091)*pow(max(.0,contrast),4.8)*band*strand;
       c+=vec3(.008,.031,.039)*pow(max(.01,neb),1.731);
       float peak=.071*fractal(d.xz)+.052*(texture2D(atlas8,d.xz*.5).b-.216)+.02;
       c=mix(vec3(.005,.013,.029),c,smoothstep(peak-.006,peak,h));
       gl_FragColor=vec4(c,1.);
       #include <colorspace_fragment>
      }`});
   let surround=draw(world,new T.SphereGeometry(224,56,32),skyMat,'夜空',false);surround.renderOrder=-10;
   const coord=[],hue=[],mass=[],colors=[0x94b4dd,0xe7edff,0xf3fbff,0xf9d2ac,0xddf8f7];
   for(let i=0;i<23764;i++){
      const az=i<16167?rnd(-.397,2.598):rnd(0,TAU),h=Math.asin(rnd(.084,1)),v=vector(az,h,rnd(79,182));
      const band=1.-min(1,abs(v.dot(new V(.607,-.648,.711).normalize()))*.063);
      if(i%8===1&&band<.71)continue;
      coord.push(...v.toArray());const c=color(colors[i%5],rnd(.298,.821)+band*.287);
      hue.push(c.r,c.g,c.b);mass.push(rnd(.557,.991)+2.773*rnd()**14)
   }
   let starGeom=new T.BufferGeometry();
   for(let [name,vals,n] of [['position',coord,3],['color',hue,3],['size',mass,1]])starGeom.setAttribute(name,new T.Float32BufferAttribute(vals,n));
   const scale={value:1},sMat=new T.ShaderMaterial({uniforms:{sc:scale,t:waveTime},depthWrite:false,transparent:true,vertexColors:true,blending:T.AdditiveBlending,
    vertexShader:`attribute float size;uniform float sc,t;varying vec3 c;void main(){
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     gl_PointSize=clamp(size*sc,.84,7.);c=color*(.91+.15*sin(t*2.8+position.x));}`,
    fragmentShader:`varying vec3 c;void main(){
     float d=distance(gl_PointCoord.xy,vec2(.5));gl_FragColor=vec4(c,(1.-smoothstep(.025,.51,d))*.829);
     #include <colorspace_fragment>
    }`});
   set.add(new T.Points(starGeom,sMat));
   const starGroups=[];
   for(let [i,k] of stars.entries()){
    let a=k.yaw*rad,h=k.h*rad,pos=vector(a,h),cloud=group(k.name,set);
    const path=k.figure.map(([dx,dy])=>vector((k.yaw+dx)*rad,(k.h+dy)*rad));
    for(let v of path){
      const point=draw(cloud,new T.SphereGeometry(.103,12,8),new T.MeshBasicMaterial({color:0xc2ddfd}),'星点',false);
      point.position.copy(v);Pocket.glow(cloud,...v.toArray(),1.24,0xffda9e,.861)
    }
    const line=new T.Line(new T.BufferGeometry().setFromPoints(path),new T.LineBasicMaterial({color:k.color,transparent:true,opacity:.16}));cloud.add(line);
    const orb=draw(cloud,new T.SphereGeometry(.286,26,18),new T.MeshBasicMaterial({color:k.color}),'目标星',false);orb.position.copy(pos);
    let aura=Pocket.glow(cloud,...pos.toArray(),5.7,k.color,.967),flare=group('十字星芒',cloud,...pos.toArray());
    flare.lookAt(0,0,0);
    let f=model(flare,false);f.bulb(0,0,0,.041,1.351,.023,k.color,luminous);f.bulb(0,0,.01,1.413,.037,.023,k.color,luminous);f.end();
    starGroups.push({line,orb,flare,aura,pos})
   }
   let moon=draw(world,new T.SphereGeometry(4.111,80,46),new T.ShaderMaterial({uniforms:{lon:{value:lut}},vertexShader:`varying vec3 p;void main(){p=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`uniform sampler2D lon;varying vec3 p;void main(){float z=smoothstep(-.21,.54,dot(normalize(p),normalize(vec3(-.23,.719,-.5))));
      float crater=texture2D(lon,p.xy*.36+p.z*.29).g;gl_FragColor=vec4(mix(vec3(.013,.018,.036),vec3(1.,.901,.734),z*(.518+.627*crater)),1.);
      #include <colorspace_fragment>
     }`}),'月亮',false);
   moon.position.copy(vector(11*rad,24*rad,142));Pocket.glow(world,...moon.position.toArray(),36,0xffe2b3,.341);
   // Keep the global camera parentless. The optical reticle is composed in
   // camera coordinates and follows the same transform only during this trip.
   const lensAnchor=group('望远镜',world);
   const finder=group('目镜标线',lensAnchor,0,0,-.67),reticle=model(finder,false);
   reticle.hoop(0,0,0,.021,.000449,0xb6ded8,luminous,'z',56);
   for(let i=0;i<4;i++){
     const a=i*PI/2;
     reticle.pole([.025*cos(a),.025*sin(a),0],[.044*cos(a),.044*sin(a),0],.0005,0xe4d1a8,luminous,6)
   }
   reticle.end();
   return {world,finder,scale,starGroups,draw(){scale.value=clamp(canv.height/664,.716,2.44);lensAnchor.quaternion.copy(cam.quaternion);finder.scale.setScalar(cam.fov/58);Pocket.drawScene(world)}}
 }
 function printSky(){
   let texture=R8.canvasTexture(1088,612,(q,w,h)=>{
    let grd=q.createLinearGradient(0,0,w,h);grd.addColorStop(0,'#071a30');grd.addColorStop(.6,'#213952');grd.addColorStop(1,'#453949');
    q.fillStyle=grd;q.fillRect(0,0,w,h);
    q.strokeStyle='#ceb688';q.lineWidth=1.26;q.strokeRect(24,24,w-48,h-48);
    for(let i=0;i<1366;i++){
      let a=R8.hash(i,1189),b=R8.hash(i,46);
      q.fillStyle='rgba(208,226,255,'+(.18+.714*R8.hash(i,19))+')';q.beginPath();q.arc(a*(w-64)+32,b*(h-64)+32,1.54*R8.hash(i,11)**4+.468,0,TAU);q.fill()
    }
    q.textAlign='center';q.fillStyle='#f8e9c4';q.font='500 38px "PingFang SC"';q.fillText('云顶星图',w*.5,85);
    q.font='italic 20px Georgia';q.fillText('C L O U D F A L L    /    82 m',w/2,119);
    for(let k of stars){
      let x=k.yaw*8.63-22,y=301-(k.h-37)*2.253;
      const c='#'+color(k.color).getHexString();q.strokeStyle=c;q.lineWidth=1.67;
      q.beginPath();for(let [u,v] of k.figure)q.lineTo(x+u*7.71,y-v*7.71);q.stroke();
      for(let [u,v] of k.figure){
        q.fillStyle=c;q.beginPath();q.arc(x+u*7.71,y-v*7.71,u||v?3.42:8,0,TAU);q.fill()
      }
      q.fillStyle='#ffedcb';q.font='500 24px "PingFang SC"';q.fillText(k.name,x,451);
      q.font='17px Georgia';q.fillText('AZ  '+k.yaw+'°     ALT  '+k.h+'°',x,484)
    }
    q.font='17px "PingFang SC"';q.fillStyle='#ddd4c6';q.fillText('双 莓 岛   /   '+new Date().toLocaleDateString('zh-CN')+'   ·   观 星 纪 念',w/2,555)
   },'随身星图');
   let image=texture.image.toDataURL('image/jpeg',.921);texture.dispose();return image
 }
 function start(peer=null){
   const cosmos=sky||(sky=universe()),pilot=state.seat;
   const s={kind:'peak',title:'云顶星台 · 岛上星图',index:peer?.index||0,token:peer?.id,yaw:peer?.yaw??15,elev:peer?.tilt??28,rev:peer?.revision||0,driver:peer?.driver??pilot,
    pad:true,exit:'peak',zoom:false,ready:false,hold:0,sign:0,seen:peer?.sign||0,heading:0,dec:0,guide:0,lock:false,done:false};
   const observer=()=>!Trips.together(s)||s.driver===pilot;
   const star=()=>stars[min(2,s.index)];
   function steer(u,v){
     if(!observer()||s.done)return;
     s.yaw=clamp(s.yaw+u,-21,161);s.elev=clamp(s.elev+v,6.2,78.34);
     if(u||v){s.heading=s.dec=0;s.lock=false}
   }
   function swap(){
    if(!Trips.together(s)){s.guide=4.2;toast('金色十字对准亮星。可在画面上轻点星星。');return}
    s.driver=1-s.driver;s.rev++;s.hold=0
   }
   function record(){
     if(s.done)return;
     s.done=true;Trips.book.stars++;Trips.finish('peak');Trips.book.skyChart=printSky();Trips.keep('云顶 · 三星图',Trips.book.skyChart);
     Trips.panel([['KeyR','带回山居',()=>{Trips.leave(true);Trips.play('lodge')}],['KeyQ','启动喷射背包',launch],['KeyE','回露台',()=>Trips.leave(true),'main']])
   }
   function engage(){
     if(!observer()){s.sign++;s.guide=4;return}
     let target=star(),dist=hypot((target.yaw-s.yaw)*cos(target.h*rad),target.h-s.elev);
     if(dist<6.53){s.heading=target.yaw;s.dec=target.h;s.lock=true}
     else{s.guide=6;toast('先按提示靠近'+target.name+'，也可以轻点亮星对准。')}
   }
   s.buttons=[['KeyQ',()=>Trips.together(s)?'交换岗位':'方位提示',swap],['Space',()=>s.zoom?'广角':'放大',()=>s.zoom=!s.zoom],
     ['KeyR','星图',()=>{s.guide=6;s.zoom=false}],['KeyE',()=>observer()?'精细对准':'发送方位',engage,'main']];
   s.tap=(x,y)=>{
     if(!observer()){engage();return}
     if(s.done)return;
     const ndc=cosmos.starGroups[s.index].pos.clone().project(cam);
     if(hypot((ndc.x-x)*cam.aspect,ndc.y-y)<.143&&ndc.z<1){s.heading=star().yaw;s.dec=star().h;s.lock=true;return}
     const ray=new V(x,y,0).unproject(cam).sub(cam.position).normalize();
     steer(clamp(shortAngle(Math.atan2(ray.x,-ray.z)-s.yaw*rad)/rad,-32,32),clamp(Math.asin(ray.y)/rad-s.elev,-24,24))
   };
   s.spin=(x,y)=>steer(x*(s.zoom?24:52),y*(s.zoom?22:49));
   s.enter=()=>{s.tick(0,{h:0,v:0})};
   s.tick=(dt,j)=>{
    const p=Trips.together(s);
    if(s.done){Trips.status('三星已记录','星图已经收进个人纪念册，可以带回家展出。',1);return}
    if(p){
      if(p.revision>s.rev){s.rev=p.revision;s.driver=p.driver&1;s.lock=false}
      if(p.sign!==s.seen){s.guide=5.6;s.seen=p.sign;toast('同伴发来了 '+star().name+' 的方位')}
      if(p.index>s.index)s.index=p.index;
      if(p.done||s.index>=3){record();return}
      if(!observer()){
        s.yaw=L(s.yaw,p.yaw||0,1-Math.exp(-dt*18));s.elev=L(s.elev,p.tilt||0,1-Math.exp(-dt*18));s.hold=p.power||0
      }
    }
    s.guide=max(0,s.guide-dt);
    if(observer()){
      const vel=dt*(s.zoom?9.316:23.89);
      if(j.h||j.v)steer(j.h*vel,j.v*vel);
      if(s.lock){
        s.yaw=L(s.yaw,s.heading,1-Math.exp(-dt*5));s.elev=L(s.elev,s.dec,1-Math.exp(-dt*5))
      }
    }
    const goal=star(),dx=goal.yaw-s.yaw,dy=goal.h-s.elev,d=hypot(dx*cos(goal.h*rad),dy);
    let hint=abs(dx)<1?'':(dx>0?'右移 ':'左移 ')+Math.round(abs(dx))+'°　';
    hint+=abs(dy)<1?'':(dy>0?'抬高 ':'压低 ')+Math.round(abs(dy))+'°';
    if(observer()){
     s.hold=clamp(s.hold+dt*(d<1.86?.887:-1.681),0,1);
     if(d<1.86)hint='保持稳定　'+Math.round(s.hold*100)+' %';
     else if(d<6.53)hint='按 E 精细对准　·　'+hint;
     else if(!p||s.guide)hint+='　·　拖动 / 方向键';
     else hint='等待同伴标记方位，或按 R 找星';
     if(s.hold>=1){
       chime();s.hold=0;s.lock=false;s.guide=0;s.index++;
       if(s.index>=3){record();return}
       toast(goal.name+' 已找到　·　下一颗 '+star().name)
     }
    }else hint='E 发送提示　·　'+hint;
    let readout=goal.name+'　'+(s.index+1)+'/3　方位 '+Math.round(s.yaw)+'°　仰角 '+Math.round(s.elev)+'°';
    Trips.status(readout,hint,(s.index+s.hold)/3);
    for(let [i,j] of cosmos.starGroups.entries()){
     let on=s.index===i;
     j.line.material.opacity=i<s.index?.786:on&&(s.guide||!observer())?.721:on?.391:.046;
     j.aura.scale.setScalar(on?5.718+1.812*sin(3*s.t):2.63);
     j.flare.scale.setScalar(on?1.087:.363)
    }
   };
   s.net=()=>({yaw:s.yaw,tilt:s.elev,driver:s.driver,revision:s.rev,index:s.index,power:s.hold,done:+s.done,sign:s.sign});
   s.lens=()=>{cosmos.finder.visible=!s.done;Trips.camera(0,0,0,(s.done?63:s.yaw)*rad,(s.done?36:s.elev)*rad,s.done?72:s.guide&&!s.zoom?68:s.zoom?22:50)};
   s.draw=cosmos.draw;Trips.begin(s);return s
 }
 function choose(){
  const items=[['望远镜 · 观星','进入本地夜空，寻找鲸尾、雨燕、双莓三颗岛上的星，完成一张星图。',()=>start(),true],
   ['从山巅起飞','从起飞台绕过飞瀑，滑向月牙湾。',launch]];
  if(Trips.canJoin()&&Trips.peer().kind==='peak')items.unshift(['帮同伴找星','共享镜头，负责提供方位。',Trips.join,true]);
  Trips.pick('云顶观星台','高度 +82 米。这里的夜空不会改变另一位住客的时间。',items)
 }
 Trips.shortcuts.peak=choose;Trips.receivers.peak=p=>{Trips.arrive('peak');start(p)};
 return {launch,stars,start,choose,terrace,printSky,strip,get view(){return sky}}
})();

