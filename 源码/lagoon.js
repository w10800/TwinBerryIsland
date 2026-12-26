// Blueberry Cay. A walk-in tidal laboratory and three tactile reef inlays.
const Lagoon=(()=>{
 const {model,group,draw,plaque,plain,ipe,oak,travertine,wool,brushed,softGlass,shadedGlass,luminous,action,lerp:L,rnd}=R8;
 const home=group('蓝莓岸 · 珊瑚观察站'),X=36.862,Z=36.186,brass=0xc09a68,ink=0x214143,salt=0xf5edda;
 const frame=model(home);
 frame.panel(X,1.649,Z,9.012,.607,8.447,0x846041,ipe,.163);
 frame.panel(X,1.951,Z,9.119,.095,8.481,0xebd0ad,ipe,.033);
 R8.floor(X,Z,9.103,8.473,2,.687);
 frame.panel(33.655,1.786,31.782,2.671,.406,1.521,0xaf7951,ipe,.042);
 R8.floor(33.658,31.782,2.671,1.521,2,.419);
 for(let dx of [-3.92,3.92])for(let dz of [-3.682,3.682]){
  let x=X+dx,z=Z+dz;
  frame.pole([x,-1.887,z],[x,6.111,z],.147,0x684334,ipe,20);
  frame.disc(x,2.232,z,.231,.472,0x927456,brushed,32);
  frame.disc(x,5.569,z,.197,.697,brass,brushed,32);
  bodyAt(x,z,.352,.352,-2,6.2,'post')
 }
 bodyAt(X,Z,9.41,8.698,5.688,7.234,'ceiling');
 for(let [a,b,c,d] of [[32.46,32.738,32.46,40.273],[32.46,40.273,41.246,40.273],[41.246,40.273,41.246,32.119],[41.246,32.119,34.699,32.119]]){
  let l=hypot(a-c,b-d),n=Math.ceil(l/1.79);
  for(let i=0;i<n;i++){
   const p=L(a,c,i/n),q=L(b,d,i/n),x=L(a,c,(i+1)/n),z=L(b,d,(i+1)/n);
   frame.face([p,2.079,q],[x,2.079,z],[x,3.029,z],[p,3.029,q],0x6dc2bd,softGlass);
   frame.pole([p,3.039,q],[x,3.039,z],.046,0x875d40,ipe);
   frame.pole([p,1.933,q],[p,3.066,q],.032,brass,brushed)
  }
  railBody([a,b],[c,d],.096,1.907,3.099)
 }
 // A laminated sail canopy: bronze edge, visible rafters and two skylights.
 function roof(u,v,t=0){return [X+u*5.317,6.913-1.063*u*u+.156*v+.133*v*v+t,Z+4.936*v]}
 for(let j=0;j<18;j++)for(let i=0;i<24;i++){
  let a=i/12-1,b=(i+1)/12-1,p=j/9-1,q=(j+1)/9-1;
  let light=(i===8||i===9||i===15||i===14)&&j>=2&&j<16;
  frame.face(roof(a,p),roof(a,q),roof(b,q),roof(b,p),light?0x97bcbc:0xdcd7c6,light?shadedGlass:travertine);
  if(j%3===0)frame.pole(roof(a,p,-.088),roof(b,p,-.088),.087,0x946542,ipe);
  if(j===17||j===0)frame.pole(roof(a,j?1:-1,-.081),roof(b,j?1:-1,-.081),.129,0x845c40,ipe);
  if(i===0||i===23||i===3||i===20)frame.pole(roof(i===23?b:a,p,-.118),roof(i===23?b:a,q,-.118),.152,0x895737,ipe,10)
 }
 for(let k of [-1,1]){
  const x=X+k*3.918;
  for(let j of [-1,1])frame.pole([x,5.148,Z+j*3.685],[x-k*.953,6.371+j*.105,Z+j*3.685],.097,0xb98853,ipe);
  frame.panel(x,6.118,Z,.232,.421,9.852,0x885638,ipe,.049);
  frame.panel(x-k*.134,5.977,Z,.044,.038,9.592,0xffdd97,luminous);
  frame.panel(x-k*.732,2.209,Z+1.111,1.046,.39,3.742,0x936946,ipe,.084);
  frame.panel(x-k*.732,2.476,Z+1.111,1.049,.187,3.712,0xf4e9d3,wool,.091);
  frame.panel(x-k*.29,2.774,Z+1.111,.221,.746,3.712,0xf4e9d3,wool,.073);
  for(let i=0;i<3;i++)frame.panel(x-k*.569,2.893,Z-.163+1.037*i,.262,.623,.745,i%2?0xea996b:0x2e777b,wool,.128,[0,0,.242*k]);
  bodyAt(x-k*.732,Z+1.111,1.043,3.75,2.,3.11,'seat')
 }
 frame.panel(38.145,4.842,32.178,4.674,1.298,.23,ink,brushed,.042);
 for(let k of [-1,1])frame.pole([38.145+k*1.927,5.237,32.178],[38.145+k*1.927,6.833,32.178],.023,brass,brushed);
 plaque(home,38.145,4.836,32.041,'蓝莓岸珊瑚观察站','THE REEF   /   SUBTIDAL FIELD STATION',4.492,PI);
 plaque(home,38.145,4.836,32.314,'潮间带工作台','BLUEBERRY   /   FIELD LAB',4.386);
 for(let k of [-1,1])nursery.pot(X+3.48*k,2.013,Z-2.886,.406,k>0?'fig':'palm');
 const table=group('拼礁台',home,X,3.028,Z),mat=model(table);
 mat.panel(0,-.597,0,1.953,.986,1.253,0x856348,ipe,.159);
 mat.panel(0,-.242,0,3.051,.307,2.218,0xd5c091,oak,.132);
 mat.panel(0,-.066,0,3.421,.206,2.451,0xf4dcc4,travertine,.083);
 mat.panel(0,.053,0,3.234,.057,2.282,0x183a3d,brushed,.028);
 bodyAt(X,Z,3.462,2.46,2,3.14,'table');
 for(let i=-7;i<=7;i++)for(let k of [-1,1])mat.panel(i*.202,.089,k*1.071,.008,.005,i%3?.027:.064,brass,brushed);
 mat.panel(0,.087,.063,3.01,.007,.009,brass,brushed);
 mat.end();frame.end();
 const species=[
  {name:'金纹蝶鱼',tag:'宽圆的金黄身体，两条深色竖纹',col:0xfbc340,key:'BUTTERFLYFISH'},
  {name:'蓝刺尾鱼',tag:'深蓝的背部，尾巴像一把黄色小扇',col:0x39adde,key:'SURGEONFISH'},
  {name:'橙白海葵鱼',tag:'橙色小身子，三条白色腰带',col:0xe97355,key:'ANEMONEFISH'}
 ];
 const orders=[[1,2,0],[2,0,1],[2,1,0]],turns=[[1,3,2],[3,2,1],[2,1,3]];
 const colors=[0xeca86d,0x76c2b5,0xcf858f],names=['鹿角','扇面','圆丛'];
 const forms=[
  [[-.318,-.288],[.043,-.288],[.043,-.059],[.311,-.059],[.311,.266],[-.318,.266]],
  [[-.218,-.314],[.291,-.092],[.311,.287],[-.287,.287],[-.287,-.013]],
  [[-.302,-.304],[.314,-.304],[.314,.036],[.116,.036],[.116,.296],[-.143,.296],[-.143,.036],[-.302,.036]]
 ];
 const tray=[-.962,0,.962],slots=[],pieces=[];
 const polyps=R8.finish('珊瑚微孔',boulders.paint.grit,[2.331,2.792,2.527],3.59,.224,21,0x17282a,.86);
 function plateCoral(){
   const g=new T.BufferGeometry(),xyz=[],uv=[],indices=[];
   let n=22,rings=6;
   for(let i=0;i<=rings;i++)for(let j=0;j<n;j++){
    const f=i/rings,a=j*TAU/n,w=1.+.172*cos(5*a)+.077*sin(7*a+1.36)+.084*cos(3*a+.117);
    const k=f*w,h=.026*sin(a*14)+.014*cos(a*9.311);
    xyz.push(cos(a)*k,.097+.538*f*f+h*f+.104*f*sin(4*a+1.41),sin(a)*k);
    uv.push(f,j/n);
    if(i>0){
      const q=i*n+j,m=i*n+(j+1)%n;indices.push(q-n,q,m,q-n,m,m-n)
    }
   }
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g
 }
 const foliose=plateCoral();
 // Three distinct branching growth forms with split tips and ridged margins.
 function coral(m,x,y,z,i,size,col){
   if(i===0){
    function limb(p,tip,len,n){
     let q=p.clone().addScaledVector(tip,len);
     m.pole(p.toArray(),q.toArray(),(.018+n*.013)*size,col,plain,7);
     m.bulb(...q.toArray(),.025*size,.032*size,.025*size,n?col:0xf4d8b4);
     if(n>0)for(let j of [-1,1]){
       let r=new V(tip.x*.5+j*rnd(.21,1),rnd(.32,1.041),tip.z*.4+rnd(-.7,.7)).normalize();
       limb(q,r,len*rnd(.53,.756),n-1)
     }
    }
    for(let k of [-1,0,1])limb(new V(x,y,z),new V(k*.477,.88,k*.25),size*rnd(.31,.44),3)
   }else if(i===1){
    for(let j=0;j<7;j++){
      let a=2.417*j,dx=x+size*.236*cos(a),dz=z+size*.196*sin(a),h=y+size*(.119+j*.073),r=size*(.27+.092*sin(a+.386));
      let rot=[.262*cos(a)+.023,a,.26*sin(a)+.117];
      m.pole([x,y,z],[dx,h+.028*size,dz],.039*size,0x926443,polyps,8);
      m.primitive(foliose,dx,h,dz,r,r*.778,r*.887,col,polyps,rot);
      m.primitive(foliose,dx,h+.009*size,dz,r*.897,r*.674,r*.791,j%3===1?0x599d8e:0x327f78,polyps,rot)
    }
   }else{
    for(let j=0;j<33;j++){
      let a=2.398*j,k=sqrt(j/33),u=cos(a)*.351*k*size,v=sin(a)*.329*k*size;
      let f=x+u,g=z+v,h=y+size*(.144+.367*(1-k*k));
      m.pole([x+u*.72,y,z+v*.72],[f,h,g],size*.048,col,plain,6);
      m.bulb(f,h,g,size*.092,size*.112,size*.091,j%3===1?0xf1978a:col,polyps)
    }
   }
 }
 for(let i=0;i<3;i++){
  let points=forms[i],m=group(names[i],table),socket=group('礁穴',table),shape=new T.Shape();
  points.forEach(([x,z],j)=>{j?shape.lineTo(x,-z):shape.moveTo(x,-z)});shape.closePath();
  let base=new T.ExtrudeGeometry(shape,{depth:.058,bevelSize:.011,bevelThickness:.009,bevelSegments:3});base.rotateX(-PI/2);
  const obj=draw(m,base,new T.MeshPhongMaterial({color:colors[i],shininess:39}),'珊瑚基座',false);
  const edging=model(socket,false),f=model(m,false);
  for(let k=0;k<points.length;k++){
    let [u,v]=points[k],[x,z]=points[(k+1)%points.length];
    edging.pole([u,0,v],[x,0,z],.011,colors[i],luminous,8);
    f.pole([u,.068,v],[x,.068,z],.008,salt,brushed,8)
  }
  edging.disc(0,.003,0,.037,.006,colors[i],luminous,14);edging.end();
  f.disc(0,.08,0,.149,.017,0xae8458,brushed,20);
  coral(f,-.014,.079,.017,i,.312,colors[i]);f.end();
  m.position.set(tray[i],.093,.58);socket.position.set(tray[orders[0].indexOf(i)],.101,-.49);
  socket.rotation.y=turns[0][i]*PI/2;slots.push(socket);pieces.push(m)
 }
 const high=group('当前礁块',table),edge=model(high,false);
 for(let u of [-1,1])for(let v of [-1,1]){
    edge.pole([u*.404,.018,v*.404],[u*.243,.018,v*.404],.012,0xffdeb3,luminous);
    edge.pole([u*.404,.018,v*.404],[u*.404,.018,v*.243],.012,0xffdeb3,luminous)
 }
 edge.end();high.visible=false;
 let pool;
 function catalogue(){
   let seen=Trips.book.fish,records=Trips.book.sightings||{};
   Trips.menu('潮间带图鉴','<p>已经记录 '+count(seen)+' / 3 种。鱼群受拼礁玩法影响。每种鱼保留一张近照。</p><div id="specimens">'+species.map((p,i)=>{
     let found=seen&(1<<i);
     return '<div><div id="fin'+i+'"></div><span><small>'+(i+1)+' / 03　'+(found?p.key:'未记录')+'</small><b>'+(found?p.name:'寻找第 '+(i+1)+' 种鱼')+'</b><em>'+p.tag+'</em></span></div>'
   }).join('')+'</div><div class="row"><button id="returnHome">回纪念册</button><button class="principal" id="studyAll">去观察站</button></div>',{
     returnHome:Trips.album,studyAll:()=>{closeSheet();Trips.play('coral')}
   });
   for(let [key,thumb] of Object.entries(records))if($('fin'+key)){
    const img=new Image();img.src=thumb;img.alt=species[+key].name;$('fin'+key).append(img)
   }
 }
 
 function tank(){
   const scene=new T.Scene();
   scene.background=color(0x1b777f);scene.fog=new T.FogExp2(0x157281,.088);
   const fill=new T.HemisphereLight(0xc2f5ff,0x91a7a3,1.647),solar=new T.DirectionalLight(0xffedce,2.686);
   solar.position.set(-7,14,-3);scene.add(fill,solar);
   const sky=new T.SphereGeometry(52,64,32);
   let env=new T.ShaderMaterial({side:T.BackSide,uniforms:{seaClock:waveTime,shade:{value:lut}},vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:`
     varying vec3 p;uniform float seaClock;uniform sampler2D shade;
     void main(){
      vec3 d=normalize(p);vec2 uv=d.xz/max(.126,d.y);
      vec3 caust=texture2D(shade,uv*.253+vec2(.227,.043)*seaClock*.351).rgb;
      float g=pow(max(.0,dot(d,normalize(vec3(-.47,.69,-.65)))),9.);
      float wave=sin(uv.y*13.+caust.r*5.3+.774*seaClock);
      vec3 c=mix(vec3(.011,.122,.192),vec3(.041,.49,.563),smoothstep(-.37,.82,d.y));
      c+=vec3(.51,.667,.694)*g*(.414+.84*caust.g);
      c+=vec3(.173,.33,.396)*smoothstep(.21,.76,d.y)*smoothstep(.57,.93,wave)*caust.b;
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
     }`});
   draw(scene,sky,env,'天光',false);
   const reef=Pocket.scatter(scene);
   let seabed=new T.PlaneGeometry(79,72,136,126);seabed.rotateX(-PI/2);
   const values=seabed.attributes.position;
   for(let i=0;i<values.count;i++){
     const x=values.getX(i),z=values.getZ(i);
     values.setY(i,-2.697+.363*sin(.71*x-.23*z)+.321*sin(x+.44*z)+.117*sin(3.11*z))
   }
   seabed.computeVertexNormals();
   const bottom=new T.MeshPhongMaterial({map:boulders.paint.grit,color:0xdfd3b7,specular:0x112625,shininess:31});
   bottom.customProgramCacheKey=()=>'coral_sand';
   bottom.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{reefT:waveTime,caustics8:{value:lut}});
    const prefix='varying vec3 coralP;\n';
    sh.vertexShader=prefix+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     coralP=position;`);
    sh.fragmentShader=prefix+'uniform float reefT;uniform sampler2D caustics8;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
     vec2 w=coralP.xz;
     vec3 sand=texture2D(map,w*.33).rgb;
     vec3 n=texture2D(caustics8,w*.241+reefT*vec2(.031,.021)).rgb;
     float c=texture2D(caustics8,w.yx*.334+n.rg*.179-reefT*.013).r+n.g;
     diffuseColor.rgb*=sand*(.955+.31*n.r)+vec3(.1,.237,.212)*pow(clamp(1.-abs(c-.914)*3.97,.0,1.),3.);
    `)
   };
   draw(scene,seabed,bottom,'细砂底',false);
   const gardens=model(group('扇珊瑚',scene),false),types=[0xf6b354,0x398379,0xf4878a,0xa56182,0xf8c489];
   for(let i=0;i<109;i++){
    let x=rnd(-13.71,12.36),z=rnd(-16.3,2.111),a=rnd(.233,1.565),s=rnd(.546,1.61);
    if(z>-5&&abs(x)<3.877){a*=.58;s*=.617}
    reef.stone(x,-2.41,z,a,s,a*1.12,rnd(.41,1.07),rnd(0,TAU));
    if(i%5||z>-7)coral(gardens,x,-2.52+s*.817,z,i%3,rnd(.43,1.117),types[i%5]);
   }
   for(let i=0;i<22;i++){
     let x=rnd(-5,5),z=rnd(-1.51,2.74);
     for(let j=0;j<8;j++){
       let a=rnd(.241,.716),v=rnd(-.322,.342),u=rnd(-.143,.139),base=-2.441;
       gardens.face([x+u,base,z],[x+u+.053,base,z],[x+u+v+.023,base+a,z+.15],[x+u+v,base+a+.074,z+.159],i%2?0x508d63:0x366e58)
     }
   }
   reef.end();gardens.end();
   const garden=Array.from({length:3},(_,j)=>{
     const cluster=group('生长的珊瑚',scene,(j-1)*1.719,-2.318,.421+.387*cos(4.763*j));
     const model8=model(cluster,false);
     coral(model8,0,0,0,j,1.513,colors[j]);model8.end();return cluster
   });
   for(let i=0;i<7;i++){
     let x=rnd(-7.41,7.44),z=rnd(-9.81,.29);
     Pocket.beam(scene,[x-4.891,11.75,z-6.15],[x+1.339,-2.981,z+3.139],rnd(.384,1.767),0xa4fdff,.127)
   }
   const bits=Pocket.motes(scene,988,()=>[rnd(-9,9),rnd(-3,5),rnd(-13,5)],0x9cfcff,.042);
   const fishM=new T.MeshPhongMaterial({vertexColors:true,specular:0x5a8589,shininess:41,side:T.DoubleSide});
   fishM.customProgramCacheKey=()=>'fishSkin8';
   fishM.onBeforeCompile=q=>{
     Object.assign(q.uniforms,{finTime:waveTime,scalePattern:{value:lut}});
     q.vertexShader='uniform float finTime;attribute vec2 swimmerPart;varying vec2 species8;varying vec3 skinP;\n'+q.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      skinP=position;species8=swimmerPart;
      transformed.z+=.153*sin(position.x*4.+finTime*7.1+instanceMatrix[3].x)*pow(clamp(.257-position.x,.0,1.),1.664);`);
     q.fragmentShader='varying vec3 skinP;varying vec2 species8;uniform sampler2D scalePattern; uniform float finTime;\n'+q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float fw=texture2D(scalePattern,skinP.xy*1.772).r;
      if(species8.y>.5){
        float X=skinP.x,H=skinP.y/(species8.x<.5?.342:species8.x<1.5?.235:.199);
        float bow=.063*sin(H*1.747)+.073*(1.-H*H);
        float track=X+bow;
        vec3 dark=vec3(.011,.013,.014),pearl=vec3(.983,.928,.755);
        vec3 fishcol=mix(vec3(.93,.476,.046),vec3(1.,.733,.114),.5+.5*H);
        if(species8.x<.5){
          float split=min(abs(track-.061)-.063,abs(track-.337)-.043);
          fishcol=mix(fishcol,pearl,.69*(1.-smoothstep(-.94,-.4,H)));
          fishcol=mix(fishcol,dark,1.-smoothstep(.001,.013,split));
        }else if(species8.x<1.5){
          float sweep=smoothstep(.39,.51,H+.18*cos(2.9*X-.3));
          float scythe=1.-smoothstep(.127,.176,abs(H-.381+.183*sin(5.*X))+.37*X);
          float loop=smoothstep(.75,1.,length((vec2(X,H)-vec2(-.173,.352))*vec2(6.39,3.863)));
          fishcol=mix(vec3(.007,.161,.572),vec3(.048,.454,.869),.5-.49*H);
          fishcol=mix(fishcol,vec3(.006,.021,.089),max(sweep,scythe*loop)*(1.-smoothstep(.21,.426,X)));
          fishcol=mix(fishcol,vec3(.994,.659,.04),1.-smoothstep(-.351,-.321,X+abs(H)*.19));
        }else{
          float bar=min(min(abs(track+.049)-.008,abs(X-.229+.039*H)),abs(X+.361-.024*H)+.016);
          fishcol=mix(vec3(.867,.121,.018),vec3(1.,.32,.021),.483+.384*H);
          fishcol=mix(fishcol,dark,1.-smoothstep(.062,.078,bar));
          fishcol=mix(fishcol,pearl,1.-smoothstep(.047,.057,bar));
        }
        float dv=length((vec2(X,H)-vec2(.432,.127))*vec2(5.364,1.614));
        float gill=exp(-69.*abs(dv-.916))*(1.-smoothstep(.19,.342,X));
        float stripes=abs(fract(29.*H)*.6-.3)+abs(fract(X*53.+.5*floor(29.*H))-.5);
        float scaleGlint=1.-smoothstep(.163,.26,stripes);
        fishcol*=1.-gill*.43+.052*scaleGlint;
        diffuseColor.rgb=fishcol;
      }
      float line=.76+.26*sin(skinP.x*16.+skinP.y*9.5+fw*3.+finTime*1.351);
      float hue=.94+.054*cos(145.*skinP.x-1.57*sin(skinP.y*260.));
      diffuseColor.rgb*=hue*(.95+.18*fw)*(.78+.312*line);
     `)
   };
   function swimmer(j){
     let color0=species[j].col,primary=j===1?0x137ec1:color0;
     const g=group('鱼体'),m=model(g,false),levels=[.342,.235,.199],h=levels[j],b=j===0?.111:.14;
     const n=70,w=36;
     function at(a,l){
       let M=l*TAU/w,k=a/n,sk=sqrt(max(0,1-(2*k-1)**2)),t=sin(PI*k);
       let H=h*(.24*(1-k)+.86*pow(max(.0,t),.87)+.131*sk);
       return [k-.5,H*sin(M),b*pow(max(.0,t),.755)*cos(M)]
     }
     for(let a=0;a<n;a++)for(let k=0;k<w;k++){
       const p=at(a,k),v=p[0],u=p[1]/h;
       let base=primary;
       const x=v+.072*sin(u*1.471);
       if(j===0){
         if(abs(x+.059)<.059||abs(x-.274)<.047)base=0x222329;
         else if(u<-.53)base=0xffefb1
       }
       if(j===1){
          if((u>.373&&v<.349||v<-.103&&u>-.056&&u<.241-v*.43)&&hypot((v+.241)*5,(u-.354)*2.764)>.86)base=0x163151;
          if(v<-.313&&abs(u)<.161)base=0xf7d049;
          if(u<-.71)base=0x5cd8f5
       }
       if(j===2){
         const dd=min(abs(x+.346),abs(x+.074),abs(x-.232));
         if(dd<.061)base=0x212a30;
         if(dd<.042)base=0xfdf1d9
       }
       m.face(p,at(a+1,k),at(a+1,k+1),at(a,k+1),base,fishM)
     }
     const accent=[0xffc72e,0xffd145,0xd85336][j];
     for(let k of [-1,1]){
       m.face([-.419,.026*k,0],[-.713,h*.768*k,0],[-.679,h*.311*k,0],[-.423,0,0],accent,fishM);
       m.face([-.433,.026*k,0],[-.674,h*.412*k,0],[-.635,0,0],[-.43,-.018*k,0],accent,fishM);
       m.face([-.443,h*.233*k,.002],[-.297,1.136*h*k,.001],[.085,h*(j===0?1.228:1.165)*k,.002],[.223,.811*h*k,.001],j===1?0x184872:accent,fishM);
       for(let l=0;l<8;l++){
         m.pole([-.465,.014*k,0],[-.681,h*k*(.151+l*.067),0],.003,0xf5c892,fishM,4)
       }
       m.bulb(-.032,-.041,k*b,.145,.014,.058,accent,fishM,[k*.69,.37*k,.179]);
       for(let [r,c,z] of [[.048,0x33322d,0],[.038,0xffe0a2,.009],[.03,0x050f16,.013],[.009,0xffffff,.039]])m.bulb(.333+r*.063,.045+(r<.01?.012:0),k*(.078+z),r,r,r*.458,c,fishM);
       m.pole([.446,-.028,.037*k],[.51,-.023,.001*k],.006,0x5e3617,fishM,5)
     }
     m.end();
     const geometry=g.children[0].geometry,verts=geometry.attributes.position,normals=geometry.attributes.normal;
     const kind=new Float32Array(verts.count*2);
     for(let i=0;i<verts.count;i++){
       kind[i*2]=j;
       if(i>=n*w*4)continue;
       kind[i*2+1]=1;
       const strip=Math.floor(i/4),a=Math.floor(strip/w)+([0,1,1,0][i%4]),l=strip%w+(i%4>1?1:0),b=clamp(a,.016,n-.016);
       const dx=new V(...at(b+.01,l)).sub(new V(...at(b-.01,l)));
       const du=new V(...at(b,l+.01)).sub(new V(...at(b,l-.01)));
       const N=dx.cross(du).normalize();
       normals.setXYZ(i,N.x,N.y,N.z)
     }
     geometry.setAttribute('swimmerPart',new T.BufferAttribute(kind,2));
     const flock=new T.InstancedMesh(geometry,fishM,14);g.removeFromParent();flock.frustumCulled=false;scene.add(flock);return flock
   }
   const fish=species.map((_,i)=>swimmer(i)),map=[new V(),new V(),new V()];
   const ring=group('辨认光圈',scene),r=model(ring,false);
   for(let k=0;k<4;k++){
     for(let i=0;i<12;i++){
       let a=k*PI/2+i*.049-.294;
       r.pole([cos(a),sin(a)*.672,0],[cos(a+.049),sin(a+.049)*.672,0],.009,0xfde3ab,luminous,6)
     }
   }
   r.end();
   const m4=new T.Matrix4(),quaternion=new T.Quaternion();
   function motion(s){
     const t=state.time;
     bits.position.set(sin(t*.36)*.27,sin(t*.48)*.268,0);
     for(let [i,school] of fish.entries()){
        const count=s.fixed===7||s.fixed&(1<<i);
        school.visible=!!count;
        garden[i].scale.setScalar((count?1:.34)*(innerWidth<innerHeight?.58:.98));
        if(!count)continue;
        for(let j=0;j<14;j++){
          const a=j*.891+i*8.214+t*(.31+j*.0033);
          let pos,rot;
          let size=.371+.102*cos(j*7.13);
          if(j===0){
            const row=(i+1+s.round)%3;
            if(innerHeight>innerWidth){
              pos=new V(.231*sin(t*.37+i*5),(.705-row)*1.051+.074*sin(a*2),.559+.104*cos(a));size=.863
            }else{
              pos=new V((row-1)*2.031+.473*sin(a*1.237),.004+.537*sin(t*.685+i*6.956+row*1.372),-.471+.491*cos(a));
              size=1.215
            }
            map[i].copy(pos);rot=.469*sin(a*1.54)+(row===2?PI:0)
          }else{
           pos=new V(7.916*sin(a),.776+.917*sin(a*1.413+i*.423),-3.39-j*.438+1.46*cos(a));
           rot=(cos(a)<0?PI:0)+.27*sin(1.382*a)
          }
          m4.compose(pos,quaternion.setFromEuler(new T.Euler(0,rot,.084*cos(a*2),'YXZ')),new V(size,size,size));school.setMatrixAt(j,m4)
        }
        school.instanceMatrix.needsUpdate=true
     }
     ring.visible=s.fixed===7&&!s.correct;
     ring.position.copy(map[s.selected]);ring.position.z+=.165;ring.scale.setScalar(innerHeight>innerWidth?.703:.894)
   }
   return {scene,map,motion,ring,draw(){Pocket.drawScene(scene)}}
 }


 function resetObjects(){
  high.visible=false;
  for(let i=0;i<3;i++){
   pieces[i].position.set(tray[i],.093,.58);pieces[i].rotation.y=0;
   slots[i].position.set(tray[orders[0].indexOf(i)],.102,-.487);slots[i].rotation.y=turns[0][i]*PI/2
  }
 }
 const count=k=>[1,2,4].filter(n=>n&k).length;
 function start(peer=null){
  const grotto=pool||(pool=tank()),missing=species.findIndex((_,i)=>!(Trips.book.fish&(1<<i)));
  const s={kind:'coral',title:'珊瑚观察站',exit:'coral',token:peer?.id,pad:false,round:peer?.item??max(0,missing),revision:peer?.revision||0,
   fixed:peer?.found||0,pick:0,turn:[0,0,0],selected:0,seeing:!!peer&&!peer.mode,correct:false,mistake:0,dragging:null};
  const isSet=i=>!!(s.fixed&(1<<i));
  function slotNo(i){return orders[s.round].indexOf(i)}
  function unplaced(){return [0,1,2].find(i=>!isSet(i))??0}
  function select(j){
    if(s.seeing){
      s.selected=(s.selected+j+3)%3;s.mistake=0;return
    }
    if(s.fixed===7)return;
    for(let k=1;k<=3;k++){let i=(s.pick+j*k+6)%3;if(!isSet(i)){s.pick=i;break}}
  }
  function turn(){
    if(s.seeing){
     toast(species[s.round].tag,2.73);return
    }
    if(!isSet(s.pick))s.turn[s.pick]=(s.turn[s.pick]+1)%4
  }
  function change(){
    s.seeing=!s.seeing;setPage();optics.reset()
  }
  function setPage(){
   s.draw=s.seeing?grotto.draw:null;
   if(s.correct){
     Trips.panel([['KeyQ','纪念册',Trips.album],['KeyR','另一片礁',()=>advance()],['KeyE','返回平台',()=>Trips.leave(true),'main']]);return
   }
   Trips.panel([
    ['KeyA',()=>s.seeing?'上一条':'上一块',()=>select(-1)],
    ['KeyD',()=>s.seeing?'下一条':'下一块',()=>select(1)],
    ['KeyQ',()=>s.seeing?'特征':'旋转',turn],
    ['KeyC',()=>s.seeing?'拼礁台':'观察窗',change],
    ['KeyE',()=>s.seeing?s.fixed===7?'辨认':'去拼礁':s.fixed===7?'观察鱼群':'嵌入',action8,'main']
   ])
  }
  function advance(who=null){
    s.round=who?.item??(s.round+1)%3;s.fixed=who?.found||0;s.turn=[0,0,0];s.pick=unplaced();s.selected=0;
    s.correct=false;s.seeing=!!who&&!who.mode;s.revision=who?.revision??s.revision+1;
    s.dragging=null;s.mistake=0;s.shown=false;setPage()
  }
  function finish(){
    if(s.correct)return;
    s.correct=true;s.seeing=true;s.selected=s.round;
    Trips.book.fish|=(1<<s.round);Trips.store();Trips.finish('coral');chime();
    const label='珊瑚观察站 · '+species[s.round].name;
    const n=s.round;
    Trips.snapshot(label,url=>{
      Trips.book.sightings=Trips.book.sightings||{};Trips.book.sightings[n]=url;Trips.store()
    });setPage()
  }
  function identify(){
    if(s.fixed!==7){change();return}
    if(s.selected===s.round)finish();
    else{s.mistake=2.122;toast('看一看它身上的花纹和尾巴，再选一次。',1.95)}
  }
  function fit(i=s.pick,slot=slotNo(i)){
    if(isSet(i))return;
    if(slot!==slotNo(i)){toast('先找相同颜色的轮廓。');return}
    let n=(4+turns[s.round][i]-s.turn[i])%4;
    if(n!==0){toast('还要旋转 '+n+' 次，短按拼块或按 Q。',1.711);return}
    s.fixed|=1<<i;s.pick=unplaced();chime();
    if(s.fixed===7){s.seeing=true;setPage();toast('礁块已合拢 · 找出和提示相符的鱼。',2.928)}
  }
  function action8(){
    if(s.seeing){identify();return}
    if(s.fixed===7){change();return}fit()
  }
  function localPt(x,y){
    let ray=new T.Raycaster();ray.setFromCamera({x,y},cam);
    let h=(3.156-ray.ray.origin.y)/ray.ray.direction.y;
    const p=ray.ray.at(h,new V());
    return {u:p.x-X,v:p.z-Z}
  }
  function hand(x,y){
    s.justDragged=false;
    if(s.seeing||s.correct)return;
    let {u,v}=localPt(x,y);
    for(let [i,p] of pieces.entries()){
      if(isSet(i))continue;
      if(hypot(u-p.position.x,v-p.position.z)<.486){
        s.pick=i;s.dragging={i,startX:x,startY:y,move:false,u,v};return
      }
    }
  }
  s.down=hand;
  s.drag=(x,y)=>{
    const p=s.dragging;if(!p)return;
    if(hypot(x-p.startX,y-p.startY)>.026)p.move=true;
    Object.assign(p,localPt(x,y))
  };
  s.up=(x,y,cancel)=>{
    let p=s.dragging;s.dragging=null;s.justDragged=p?.move;
    if(!p||cancel||s.seeing)return;
    if(!p.move){turn();s.justDragged=true;return}
    const {u,v}=localPt(x,y);
    for(let i=0;i<3;i++)if(hypot(u-tray[i],v+.487)<.511){fit(p.i,i);break}
  };
  s.tap=(x,y)=>{
    if(s.justDragged){s.justDragged=false;return}
    if(s.correct)return;
    if(s.seeing){
      if(s.fixed!==7){toast('先拼好三块珊瑚，再来辨认鱼群。');return}
      let best=.247,k=-1;
      for(let [j,p] of grotto.map.entries()){
        let q=p.clone().project(cam),d=hypot((q.x-x)*cam.aspect*.84,q.y-y);
        if(d<best){best=d;k=j}
      }
      if(k>=0){s.selected=k;identify()}
      return
    }
    const {u,v}=localPt(x,y);
    if(v<0)for(let i=0;i<3;i++)if(hypot(u-tray[i],v+.487)<.462){fit(s.pick,i);break}
  };
  s.enter=()=>{s.pick=unplaced();setPage();s.tick(0)};
  s.tick=dt=>{
   const p=Trips.together(s);
   if(p&&p.revision>s.revision&&species[p.item])advance(p);
   if(p&&s.round===p.item&&p.revision===s.revision){
     if(p.done&&!s.correct){s.fixed=7;finish()}
     else{
      s.fixed|=(p.found||0)&7;
      if(isSet(s.pick)){s.pick=unplaced();s.dragging=null}
      if(s.fixed===7&&!s.seeing&&!s.correct&&!p.mode&&!s.shown){s.seeing=true;s.shown=true;setPage()}
     }
   }
   const time=state.time;s.mistake=max(0,s.mistake-dt);
   high.visible=!s.seeing&&s.fixed!==7;
   for(let j=0;j<3;j++){
    let goal=turns[s.round][j],socket=slots[j],piece=pieces[j],placed=isSet(j),grip=s.dragging?.i===j&&s.dragging.move,hot=s.pick===j&&!placed;
    socket.rotation.y=goal*PI/2;socket.position.x=tray[slotNo(j)];
    const u=placed?socket.position.x:grip?clamp(s.dragging.u,-1.27,1.27):tray[j];
    let v=placed?socket.position.z:grip?clamp(s.dragging.v,-.742,.757):.581;
    piece.position.set(u,.103+(grip?.176:hot?.038+.012*sin(time*3.77):.002),v);
    piece.rotation.y=(placed?goal:s.turn[j])*PI/2;
    if(hot)high.position.set(u,.087,v)
   }
   if(s.seeing)grotto.motion(s);
   if(s.correct)Trips.status('发现了'+species[s.round].name+'　·　图鉴 '+count(Trips.book.fish)+'/3',count(Trips.book.fish)===3?'三种鱼已集齐 · 纪念照可以放在山居展示。':'已经记录，换一种拼法寻找另一种鱼。',1);
   else if(s.seeing){
    let complete=s.fixed===7;
    Trips.status(complete?'哪条鱼符合特征？':'观察窗 · '+count(s.fixed)+' / 3',complete?
     (s.mistake?'再看一眼　':'')+species[s.round].tag+(touchMode?'　·　点鱼辨认':'　·　点鱼或 A / D 选择，E 辨认'):p?'同伴正在拼礁，随时可以交换视角。':'切回桌面拼好礁块，让鱼群游过来。',count(s.fixed)/3)
   }else{
    const n=(turns[s.round][s.pick]-s.turn[s.pick]+4)%4;
    Trips.status('拼礁台　'+count(s.fixed)+' / 3',s.fixed===7?'进入观察窗，看看礁缝中的鱼。':
       names[s.pick]+'　·　'+(n?'点一下或 Q 旋转，拖到同色轮廓':'方向正确，拖入轮廓或按 E 嵌入'),count(s.fixed)/3)
   }
  };
  s.lens=()=>{
   if(s.seeing){
     const port=cam.aspect<.94;
     if(s.correct){
       const aim=grotto.map[s.round].clone(),at=aim.clone().add(new V(.046,.083,port?3.94:2.281));
       Trips.gaze(at,aim,port?47:34);return
     }
     Trips.gaze(new V(.042,port?-.42:.079,port?4.176:4.481),new V(0,port?-.519:-.031,-.795),port?48:46);return
   }
   // The camera must stay below the pavilion roof, even on tall phones.
   // Fit the table with a wider lens instead of raising the camera.
   const aspect=innerWidth/innerHeight;
   Trips.gaze(new V(X,6.66,Z+1.547),new V(X,3.129,Z),50);
   cam.fov=clamp(2*Math.atan(.567/aspect)/rad,50,132);
   cam.updateProjectionMatrix();cam.updateMatrixWorld()
  };
  s.net=()=>({item:s.round,found:s.fixed,revision:s.revision,pick:s.pick,mode:+s.seeing,done:+s.correct,fish:Trips.book.fish});
  s.free=resetObjects;Trips.begin(s);return s
 }
 Trips.point('coral','珊瑚观察站',X,2,Z-2.166,PI,-.298,'沿东岸桨板船屋的折桥向南。拼好桌上的礁石，打开透明观察窗。',4.6);
 action(X,2.114,Z,3.478,'拼礁识鱼 · 打开工作台',()=>start(Trips.peer()?.kind==='coral'&&Trips.canJoin()?Trips.peer():null),()=>abs(P.y-2)<1.027,.46);
 Trips.shortcuts.coral=p=>start(p);
 Trips.receivers.coral=p=>{Trips.arrive('coral');start(p)};
 return {start,pieces,slots,turns,orders,species,home,catalogue,get tank(){return pool}}
})();

