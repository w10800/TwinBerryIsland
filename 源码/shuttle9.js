
// Twin Berry transit. Metres, Y up, local +Z forward. The caller alone owns
// routing, service times, world transforms, boarding and collision records.
const Shuttle9=(()=>{
 'use strict';
 const {model,group,draw,plain,brushed:metal,ipe:timber,oak,wool:cloth,
        travertine:stone,luminous:lit}=R8;
 const white=0xf3ead7,flax=0xd7c5a7,bronze=0xbe935b,chrome=0xb8c6c4,
       black=0x16262b,rubber=0x1d272d,dark=0x17373d,wood=0xb5824f,
       day=0xffebbf,amber=0xffa83d,red=0xb41f16;
 const colours=[
   {body:0x126865,lower:0x174441,trim:0x6dd9bb,text:'#236957',badge:'T1'},
   {body:0x1e6487,lower:0x193f56,trim:0x73c5df,text:'#245973',badge:'T2'},
   {body:0x287467,lower:0x233e3e,trim:0xdb9a61,text:'#386756',badge:'T3'}
 ];
 const paint=R8.phong('接驳 · 双层清漆',0xffffff,82,0x697779,{vertexColors:true});
 const shellGlass=R8.phong('接驳 · 夹层玻璃',0xffffff,113,0xb2c7ce,{
   vertexColors:true,transparent:true,opacity:.127,depthWrite:false
 });
 const felt=R8.phong('接驳 · 橡胶',0xffffff,18,0x232420,{vertexColors:true});
 for(let m of [paint,shellGlass,felt])m.userData.islandLight=true;
 paint.customProgramCacheKey=()=>'passenger-coat9';
 paint.onBeforeCompile=sh=>{
   sh.uniforms.glossClock9=nightMix;
   sh.fragmentShader='uniform float glossClock9;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 eBus9=normalize(vViewPosition);
      vec3 rayBus9=inverseTransformDirection(reflect(-eBus9,normal),viewMatrix);
      float edgeBus9=pow(1.-abs(dot(eBus9,normal)),3.);
      vec3 envBus9=mix(vec3(.106,.167,.143),vec3(.786,.884,1.),smoothstep(-.082,.093,rayBus9.y));
      vec3 sunBus9=mix(envBus9,envBus9*vec3(.357,.315,.327),glossClock9);
      float streak9=.159*exp(-30.*abs(rayBus9.y-.127));
      outgoingLight=mix(outgoingLight,sunBus9,.058+edgeBus9*.256)+streak9*sunBus9;
      #include <opaque_fragment>`)
 };
 shellGlass.customProgramCacheKey=()=>'laminate-glass9';
 shellGlass.onBeforeCompile=sh=>{
   sh.uniforms.gClock9=nightMix;
   sh.fragmentShader='uniform float gClock9;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 eyeBus9=normalize(vViewPosition);
      vec3 skyBus9=inverseTransformDirection(reflect(-eyeBus9,normal),viewMatrix);
      float edgeBus9=pow(1.-abs(dot(eyeBus9,normal)),2.);
      vec3 glassEnv9=mix(vec3(.3,.5,.457),vec3(.783,.913,.933),smoothstep(-.1,.433,skyBus9.y));
      outgoingLight=mix(outgoingLight,glassEnv9*(1.-.67*gClock9),.519+edgeBus9*.39);
      diffuseColor.a=.095+.46*edgeBus9;
      #include <opaque_fragment>`)
 };
 const both=[-1,1],shape3=new T.BoxGeometry(1,1,1,3,3,3);
 const seatsMemo=new Map(),stopsMemo=new Map(),tiresMemo=new Map();
 const lineGeometry=new T.PlaneGeometry(1,1);
 const scratch=new V();
 function bake(parent,shadow=true){
   const m=model(parent,shadow),panel=m.panel;
   m.panel=(x,y,z,w,h,d,c,mat=plain,r=0,rotation=null)=>{
     if(r&&min(w,h,d)<.23)return m.primitive(shape3,x,y,z,w,h,d,c,mat,rotation,min(r,w*.49,h*.49,d*.49));
     panel(x,y,z,w,h,d,c,mat,r,rotation)
   };
   return m
 }
 // Rounded rectangular rings loft into the coloured body mouldings, bumper,
 // hood, valances and shelter soffit, without intersecting corner blocks.
 function loft(m,seq,col,mat=paint,x=0,z=0,n=6){
   const a=[],ix=[];
   for(let [i,[y,w,d,r,offset=0]] of seq.entries()){
     r=min(r,w*.497,d*.497);
     const count=(n+1)*4;
     for(let q=0;q<4;q++){
       const sx=q===0||q===3?1:-1,sz=q<2?1:-1;
       for(let j=0;j<=n;j++){
         const t=(q+j/n)*PI/2;
         const k=a.length/3,l=i*count+(k-i*count+1)%count;
         a.push((w*.5-r)*sx+cos(t)*r,y,(d*.5-r)*sz+sin(t)*r+offset);
         if(i>0)ix.push(k-count,k,l,l,l-count,k-count)
       }
     }
   }
   for(let end of [0,seq.length-1]){
     const count=(n+1)*4,off=end*count;
     for(let i=1;i<count-1;i++){
       if(end)ix.push(off,off+i+1,off+i);else ix.push(off,off+i,off+i+1)
     }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(ix);g.computeVertexNormals();
   m.primitive(g,x,0,z,1,1,1,col,mat);g.dispose()
 }
 function perimeter(m,x,y,z,w,d,r,thick,c,mat=metal){
   const v=[];
   for(let q=0;q<4;q++)for(let j=0;j<=5;j++){
     const a=(q+j/5)*PI*.5;
     v.push([x+(q===0||q===3?1:-1)*(w/2-r)+cos(a)*r,y,z+(q<2?1:-1)*(d/2-r)+sin(a)*r])
   }
   for(let i=0;i<v.length;i++)m.pole(v[i],v[(i+1)%v.length],thick,c,mat,6)
 }
 function textMaterial(tex,owned=true,lit=true){
   const m=lit?new T.MeshBasicMaterial({map:tex}):new T.MeshPhongMaterial({map:tex,shininess:24,specular:0x181713});
   m.userData.islandLight=true;
   if(owned)m.userData.shuttleDisplay=true;
   return m
 }
 function print(parent,mat,x,y,z,w,h,angle=0,tilt=0){
   const mesh=draw(parent,lineGeometry,mat,'站名与电子导乘屏',false);
   mesh.position.set(x,y,z);mesh.scale.set(w,h,1);mesh.rotation.set(tilt,angle,0,'YXZ');
   return mesh
 }
 function clean(s,n=22){
   return Array.from(String(s??'').replace(/[\u0000-\u001f\u007f-\u009f]/g,'').trim()).slice(0,n).join('')
 }
 function letters(p,text,x,y,font,color,width,align='center'){
   p.fillStyle=color;p.textBaseline='middle';p.textAlign=align;
   p.font=font+'px "PingFang SC","Hiragino Sans GB",sans-serif';
   p.fillText(text,x,y,width)
 }
 function tag(bg,fg,a,b,w=448,h=112){
   return R8.canvasTexture(w,h,(p,W,H)=>{
      p.fillStyle=bg;p.fillRect(0,0,W,H);
      letters(p,a,W*.5,H*(b?.342:.516),'600 '+Math.round(H*(b?.398:.616)),fg,W*.934);
      if(b)letters(p,b,W*.5,H*.766,'500 '+Math.round(H*.233),fg,W*.897)
   },a)
 }
 function strip(parent,co){
   let previous='';
   const tex=R8.canvasTexture(640,92,()=>{},'接驳车 · 下一站');
   tex.generateMipmaps=true;
   const mat=textMaterial(tex);
   print(parent,mat,0,2.241,2.975,1.371,.198);
   print(parent,mat,0,2.217,-3.105,1.412,.205,PI);
   print(parent,mat,0,2.168,2.761,1.14,.164,PI);
   const ctx=tex.image.getContext('2d');
   function update(name){
     const s=clean(name?.title||name?.name||name||'双莓岛环线');
     if(s===previous)return;
     previous=s;
     ctx.fillStyle='#182529';ctx.fillRect(0,0,640,92);
     ctx.fillStyle=co.text;ctx.fillRect(7,7,94,78);
     letters(ctx,co.badge,54,46,'700 47','#fff0c1',76);
     letters(ctx,'开往',154,48,'600 32','#7fdeb9',87);
     letters(ctx,s,412,47,'600 53','#ffebaf',424);
     ctx.fillStyle='rgba(21,35,35,.127)';
     for(let j=1;j<92;j+=4)ctx.fillRect(0,j,640,1);
     tex.needsUpdate=true
   }
   update(null);return update
 }
 function screen(){
   const t=R8.canvasTexture(420,252,(p,W,H)=>{
     p.fillStyle='#122e38';p.fillRect(0,0,W,H);
     p.fillStyle='#20434e';p.fillRect(8,8,404,33);
     letters(p,'TWIN BERRY    /    EV',122,24,'600 18','#b3eddc',206);
     letters(p,'READY',365,24,'600 16','#77efb4',78);
     for(let i=0;i<3;i++){
       const x=72+i*136,y=126;
       p.strokeStyle='#345568';p.lineWidth=10;
       p.beginPath();p.arc(x,y,51,.79*PI,2.2*PI);p.stroke();
       p.strokeStyle=i===1?'#78d8ae':'#e6c582';
       p.beginPath();p.arc(x,y,51,.79*PI,(i===1?1.96:1.41)*PI);p.stroke();
       letters(p,['ECO','86%','D'][i],x,y,'600 27','#f0f3cf',78);
       letters(p,['POWER','CHARGE','DRIVE'][i],x,y+35,'500 13','#adc7c8',76)
     }
     for(let j=0;j<10;j++){p.fillStyle=j===7?'#c8a568':'#439781';p.fillRect(27+37*j,202,30,18)}
   },'电动仪表');
   return textMaterial(t,false)
 }
 const instrument=screen();
 function disposeTree(root,unique=new Set()){
   root.removeFromParent();
   root.traverse(o=>{
     const m=o.material;
     if(m?.userData?.shuttleDisplay&&!unique.has(m)){unique.add(m);m.map?.dispose();m.dispose()}
     if(o.geometry&&o.geometry!==lineGeometry&&!o.geometry.userData.shuttleShared&&!unique.has(o.geometry)){
       unique.add(o.geometry);o.geometry.dispose()
     }
     if(o.skeleton&&!unique.has(o.skeleton)){unique.add(o.skeleton);o.skeleton.dispose()}
     if(o.userData.shuttleActor&&m&&!unique.has(m)){unique.add(m);m.dispose()}
   })
 }
 function template(cache,key,make){
   if(!cache.has(key)){
     const g=new T.Group();make(g);
     g.traverse(o=>{if(o.geometry)o.geometry.userData.shuttleShared=true});
     cache.set(key,g)
   }
   return cache.get(key).clone(true)
 }
 // Each hub turns about X in a steered fork. The tyre has a chamfered
 // tread profile, two shoulder grooves, a ventilated rim and five lug nuts.
 function wheel(side){
   return template(tiresMemo,side,g=>{
     const m=bake(g),n=32;
     const profile=[[-.111,.218],[-.116,.287],[-.103,.321],[-.083,.338],[-.042,.341],[-.041,.334],[-.032,.334],[-.031,.341],
       [.033,.341],[.034,.334],[.041,.334],[.042,.341],[.083,.338],[.103,.321],[.116,.287],[.111,.218]];
     const at=(i,j)=>[profile[j][0],cos(i*TAU/n)*profile[j][1],sin(i*TAU/n)*profile[j][1]];
     for(let i=0;i<n;i++)for(let j=1;j<profile.length;j++)m.face(at(i,j-1),at(i+1,j-1),at(i+1,j),at(i,j),j===5||j===10?0x101416:0x1e2528,felt);
     for(let i=0;i<n;i++){
       let a=TAU*i/n,r=.34;
       for(let k of both)m.pole([.066*k,r*cos(a),r*sin(a)],[.103*k,.326*cos(a+.039),.326*sin(a+.039)],.0041,0x1c2022,felt,4)
     }
     m.pole([-.096,0,0],[.096,0,0],.228,0x384347,metal,24);
     m.pole([.098*side,0,0],[.106*side,0,0],.165,0x6b7876,metal,22);
     m.pole([.104*side,0,0],[.132*side,0,0],.088,0xacc0bc,metal,18);
     m.hoop(.115*side,0,0,.22,.014,0xc7c7bd,metal,'x',28);
     m.hoop(.116*side,0,0,.273,.004,0x333b3d,felt,'x',27);
     for(let i=0;i<10;i++){
       let a=i*PI/5;
       m.panel(.109*side,.154*cos(a),.154*sin(a),.029,.141,.033,0xabb4af,metal,0,[a+.146*side,0,0]);
       if(i%2===0)m.pole([.131*side,.052*cos(a),.052*sin(a)],[.144*side,.052*cos(a),.052*sin(a)],.012,0x3c5456,metal,6)
     }
     m.pole([.128*side,0,0],[.142*side,0,0],.033,0x14514c,paint,12);
     m.end()
   })
 }
 function arch(m,z,side,co){
   const N=24,h=.341,angle=i=>PI*i/N;
   const p=(i,r,x)=>[x*side,h+r*sin(angle(i)),z+r*cos(angle(i))];
   for(let i=0;i<N;i++){
      m.face(p(i,.386,1.133),p(i+1,.386,1.133),p(i+1,.464,1.133),p(i,.464,1.133),co.body,paint);
      m.face(p(i,.386,.674),p(i+1,.386,.674),p(i+1,.386,1.134),p(i,.386,1.134),rubber,felt);
      m.face(p(i,.466,.684),p(i+1,.466,.684),p(i+1,.466,1.134),p(i,.466,1.134),white,paint);
      if(i>1&&i<N-2)m.pole(p(i,.443,1.142),p(i+1,.443,1.142),.009,co.trim,paint,5)
   }
   for(let k of both){
      m.panel(side*1.111,.307,z+.428*k,.065,.139,.081,co.lower,paint);
      m.panel(side*.945,.226,z+.421*k,.304,.219,.054,rubber,felt,0,[k*.097,0,0])
   }
 }
 function rolling(root,m,co){
    const wheels=[];
    for(let k of both)for(let front of [false,true]){
      const z=front?2.053:-2.053;
      arch(m,z,k,co);
      const holder=group(front?'转向节':'后桥',root,k*.923,.344,z);
      const rim=wheel(k);holder.add(rim);wheels.push({holder,rim,k,front});
      m.pole([k*.491,.313,z-.286],[k*.856,.342,z],.048,0x394345,metal,7);
      m.pole([k*.491,.313,z+.286],[k*.856,.342,z],.048,0x394345,metal,7);
      m.pole([k*.79,.321,z],[k*.699,.636,z],.061,0x27373c,metal,8);
      const spring=[];
      for(let j=0;j<=28;j++){
        const t=j/28;
        spring.push([k*(.785-.084*t)+.077*cos(12*PI*t),.341+t*.272,z+.077*sin(12*PI*t)])
      }
      m.pipe(spring,.009,0xb89962,metal,4,34)
    }
    return wheels
 }
 function busFloor(m,co){
   // Flat central battery tray, low open step and 70 mm contrasting nosing.
   m.panel(0,.246,0,1.338,.191,6.145,0x253236,metal,.062);
   m.panel(0,.359,0,1.478,.061,5.991,0x615c4f,felt,.021);
   for(let z of [-2.744,-1.463,-.53,.521,1.453,2.716])m.panel(0,.352,z,2.171,.071,z< -2||z>2?.289:.187,0x304648,metal);
   for(let k of both){
     m.panel(k*.922,.299,0,.423,.174,3.146,co.body,paint,.058);
     m.panel(k*.924,.391,0,.432,.017,3.132,0x414b47,felt);
     m.panel(k*1.119,.361,0,.043,.06,3.109,bronze,metal);
     m.panel(k*.984,.246,1.029,.376,.068,.964,0x1c373b,felt,.022);
     m.panel(k*1.091,.269,1.029,.096,.018,.894,amber,lit);
     for(let i=0;i<4;i++)m.panel(k*(.801+i*.071),.401,.015,.018,.011,3.02,0x687371,metal);
     for(let i=0;i<4;i++)m.panel(k*1.082,.278,-1.304+i*.682,.032,.036,.198,0xffc77e,lit)
   }
   for(let i=-4;i<=4;i++)m.panel(i*.157,.398,0,.148,.022,5.839,i%2?0xb48a5d:0xba9269,timber);
   for(let i=-15;i<=15;i++)m.panel(0,.412,i*.187,.47,.013,.021,0x665744,felt);
   for(let z of [-2.673,2.718]){
     m.panel(0,.294,z,2.114,.182,.477,co.lower,paint,.052);
     m.panel(0,.396,z,2.031,.017,.484,0x344843,felt)
   }
 }


 function fascia(m,co){
   // Matching front and rear shells. Their sloping corners wrap around
   // the wheel arches, with continuous rubber lower valances.
   for(let k of both){
     const z=2.844*k,front=k===1;
     loft(m,[[.196,1.953,.649,.196],[.247,2.121,.772,.261],[.367,2.156,.807,.265]],co.lower,paint,0,z);
     loft(m,[[.317,2.154,.814,.266],[.349,2.199,.858,.288],[.421,2.194,.86,.286],[.445,2.132,.792,.275]],black,felt,0,z);
     loft(m,[[.421,2.123,.782,.251],[.498,2.17,.807,.274],[.723,2.194,.797,.291],[.82,2.211,.774,.287]],co.body,paint,0,z);
     loft(m,[[.739,2.211,.773,.278],[.765,2.213,.772,.278],[.81,2.214,.771,.278]],co.trim,paint,0,z);
     loft(m,[[.799,2.211,.765,.248],[.894,2.208,.706,.277],[1.047,2.188,.609,.192],[1.089,2.084,.557,.188]],white,paint,0,z);
     m.panel(0,.386,k*3.264,.451,.137,.03,0x152c34,metal,.009);
     m.panel(0,.382,k*3.28,.39,.114,.009,0x8dcab4,plain,.004);

     m.panel(0,.574,k*3.259,1.448,.204,.039,front?0x1a4244:co.lower,metal,.019);
     for(let j=-2;j<=2;j++)m.panel(0,.57+j*.037,k*3.283,1.307,.012,.012,front?0x355b58:0x173338,metal);
     for(let s of both){
       m.panel(s*.641,.9,k*3.195,.503,.181,.061,black,metal,.029);
       m.panel(s*.64,.906,k*3.223,.439,.123,.025,front?0xcbded8:0x81291d,paint,.012);
       if(front){
         for(let j=0;j<3;j++){
           const x=s*(.514+.117*j);
           m.pole([x,.903,3.228],[x,.903,3.248],.054,0x394040,metal,12);
           m.pole([x,.903,3.248],[x,.903,3.261],.041,0xe7fcff,lit,12)
         }
         m.panel(s*.751,.572,3.238,.142,.072,.043,0xe3d1a5,lit,.014)
       }
       let points=[[s*.236,1.021,3.155*k],[s*.645,1.016,3.158*k],[s*.841,.989,3.155*k],
         [s*.951,.926,k*3.151],[s*1.041,.817,3.095*k],[s*1.065,.746,k*2.973]];
       m.pipe(points,.021,front?0xf2efc7:0xfc4824,lit,7,13);
       m.panel(s*1.103,.553,k*2.789,.023,.128,.251,0x133839,metal,.01);
       m.panel(s*1.116,.555,k*2.789,.025,.063,.207,front?amber:0xd94b1d,lit,.01)
     }
     m.panel(0,.912,k*3.191,.678,.041,.047,co.body,paint);
     m.bulb(0,.909,k*3.234,.119,.109,.028,co.body,paint);
     for(let s of both){
       m.hoop(s*.04,.889,k*3.261,.038,.009,white,metal,'z',14);
       m.bulb(s*.019,.951,k*3.259,.029,.012,.009,co.trim,paint,[0,0,s*.453])
     }
   }
 }
 function glasswork(m,co){
   const curve=(u,t)=>[u*(1.046-.017*t),1.048+t*1.224,3.088-.267*t-.118*u*u];
   for(let i=0;i<12;i++){
     let a=i/6-1,b=(i+1)/6-1;
     m.face(curve(a,0),curve(a,1),curve(b,1),curve(b,0),0xbfdbe1,shellGlass);
     m.pole(curve(a,0),curve(b,0),.032,black,metal,6);
     m.pole(curve(a,1),curve(b,1),.027,black,metal,6)
   }
   for(let k of both){
      m.pole(curve(k,0),curve(k,1),.053,dark,paint,10);
      m.pole([k*1.074,1.018,2.921],[k*1.088,2.419,2.632],.042,white,paint,9);
      m.panel(k*1.092,1.077,2.326,.058,.113,1.216,co.body,paint,.026);
      m.face([k*1.075,1.12,2.931],[k*1.071,1.776,2.827],[k*1.075,1.441,2.376],[k*1.085,1.121,2.163],0x91bbc3,shellGlass);
      m.pipe([[k*1.053,1.413,2.889],[k*1.139,1.458,2.841],[k*1.14,1.625,2.724]],.028,black,metal,6,7);
      m.panel(k*1.139,1.729,2.711,.126,.279,.084,black,metal,.039,[0,-k*.159,0]);
      m.panel(k*1.132,1.728,2.669,.104,.246,.018,0x86a4a9,metal,.009,[0,-k*.159,0]);
      m.panel(k*1.139,1.731,2.766,.091,.024,.011,amber,lit);
      // B-pillar, intermediate grab rail and the rear quarter.
      for(let z of [1.632,.365,-1.565,-2.837]){
        const y=z===.365?.403:.582;
        m.pole([k*1.07,y,z],[k*1.084,2.369,z],.043,co.lower,paint,10);
        m.pole([k*1.071,y+.262,z],[k*1.078,1.996,z],.047,chrome,metal,10);
        m.pole([k*1.078,1.937,z],[k*1.078,1.994,z],.049,bronze,metal,9)
      }
      m.pipe([[k*1.067,.798,.379],[k*1.018,.987,.469],[k*1.028,1.532,.471],[k*1.066,1.696,.392]],.019,amber,paint,7,8);
      m.pipe([[k*1.057,.753,1.612],[k*.986,1.012,1.501],[k*.986,1.518,1.49],[k*1.051,1.617,1.605]],.019,bronze,paint,7,8);
      // Low wraparound rails leave the central door open from the step up.
      for(let [a,b,y] of [[-2.953,.347,.877],[1.687,2.987,1.042]]){
        const z=(a+b)/2,d=b-a;
        m.panel(k*1.061,y,z,.105,.117,d,co.body,paint,.051);
        m.panel(k*1.122,y-.021,z,.022,.042,d-.073,co.trim,paint);
        m.pole([k*1.076,y+.079,a],[k*1.076,y+.079,b],.017,chrome,metal,8)
      }
      // Fluted side body panels are interrupted by the true rear arch.
      m.panel(k*1.029,.631,-.607,.114,.453,1.89,white,paint,.053);
      m.panel(k*1.082,.489,-.597,.041,.127,1.867,co.body,paint,.018);
      for(let j=0;j<10;j++)m.panel(k*1.098,.648,-1.436+j*.082,.017,.147,.021,co.body,metal,0,[.317,0,0]);
      m.panel(k*.987,.896,2.252,.123,.273,1.086,white,paint,.058);
      m.panel(k*.989,.806,-2.201,.131,.191,1.263,white,paint,.042);
      m.panel(k*1.069,1.036,-2.79,.074,.34,.369,co.body,paint,.032);
      // Wiper arms pivot low, preserving the sight line through the middle.
      const x=.536*k;
      m.pole([x+.102,1.067,3.048],[x-.062,1.149,3.061],.013,black,metal,6);
      m.pole([x-.376,1.167,3.018],[x+.197,1.123,3.068],.009,black,metal,5)
   }
   m.panel(0,1.733,-3.013,2.017,1.297,.036,0xa8c7ca,shellGlass);
   for(let k of both)m.pole([1.011*k,1.019,-3.018],[k*1.027,2.39,-2.997],.043,co.lower,paint,9);
   m.panel(0,1.107,-3.012,2.053,.113,.074,white,paint,.028);
   m.panel(0,1.208,-3.022,2.061,.027,.054,co.body,paint);
   m.panel(0,2.24,2.862,1.567,.287,.213,0x172e34,plain,.052);
   m.panel(0,2.213,-3.018,1.557,.291,.167,0x172e34,plain,.061)
 }
 function canopy(m,co){
   loft(m,[[2.318,2.164,5.887,.317],[2.366,2.309,6.156,.469],[2.434,2.348,6.212,.497]],co.lower,paint,0,-.027);
   loft(m,[[2.419,2.347,6.207,.498],[2.482,2.361,6.213,.498],[2.519,2.326,6.17,.473]],white,paint,0,-.028);
   loft(m,[[2.516,2.318,6.17,.472],[2.544,2.298,6.112,.479],[2.578,2.053,5.64,.412]],co.body,paint,0,-.028);
   for(let k of both){
     m.panel(k*1.161,2.436,-.017,.022,.029,5.187,co.trim,lit);
     m.panel(k*.988,2.321,-.017,.087,.068,5.276,wood,oak,.019);
     m.panel(k*.758,2.302,-.047,.043,.049,5.173,day,lit,.018);
     for(let j=0;j<4;j++){
       const z=-2.041+j*1.359;
       m.panel(k*.643,2.29,z,.142,.057,.237,0x4e5a5b,metal,.027);
       m.panel(k*.643,2.254,z,.088,.014,.183,0xffedc3,lit)
     }
     // Roof cells and brushed expansion joints.
     for(let j=0;j<5;j++){
       let z=-2.157+j*1.066;
       m.panel(k*.497,2.589,z,.931,.039,1.011,0x1d3549,metal,.019);
       for(let t=-1;t<=1;t++)m.panel(k*.497+t*.23,2.611,z,.011,.009,.962,0x56737a,metal)
     }
     m.pole([k*.947,2.118,-2.727],[k*.947,2.118,1.566],.018,bronze,metal,7);
     for(let z of [-2.598,-1.352,-.102,1.192]){
       m.pole([k*.947,2.114,z],[k*.947,2.377,z],.015,bronze,metal,6);
       m.panel(k*.944,2.061,z,.054,.114,.071,co.body,paint,.023);
       m.hoop(k*.942,1.945,z,.079,.012,0xcaa56d,oak,'x',13)
     }
   }
   m.panel(0,2.329,-.037,1.581,.043,5.512,0xdac7a7,oak);
   for(let j=-4;j<=4;j++)m.panel(j*.148,2.296,-.037,.112,.034,5.46,j%2?0xbc9465:0xbe9a6b,oak);
   for(let z of [-2.421,-.592,.859,2.242])m.panel(0,2.279,z,1.522,.039,.061,0xc6b092,metal);
   perimeter(m,0,2.458,-.023,2.353,6.214,.487,.009,bronze,metal);
 }


 const seatRows=[1.958,.063,-1.041,-2.175];
 function seating(parent,co){
   const unit=template(seatsMemo,co.lower,root=>{
     const m=bake(root,false);
     for(let i=0;i<seatRows.length;i++)for(let s of both){
       const x=.569*s,z=seatRows[i],accent=co.body;
       m.panel(x,.618,z,.436,.392,.343,0x354146,metal,.032);
       m.panel(x,.711,z,.629,.112,.546,co.lower,paint,.047);
       m.panel(x,.807,z+.038,.707,.161,.578,white,cloth,.078);
       m.panel(x,.886,z+.056,.531,.068,.489,0xd7c9ab,cloth,.033);
       m.panel(x,1.167,z-.237,.694,.734,.147,co.body,paint,.072,[-.129,0,0]);
       m.panel(x,1.179,z-.159,.641,.676,.153,white,cloth,.07,[-.129,0,0]);
       m.panel(x,1.161,z-.088,.429,.551,.065,0xd9c9a8,cloth,.031,[-.129,0,0]);
       for(let j=-2;j<=2;j++){
         m.panel(x+j*.09,1.173,z-.054,.008,.429,.009,0xb4a788,cloth,0,[-.129,0,0]);
         m.panel(x+j*.09,.919,z+.058,.008,.006,.368,0xb4a788,cloth)
       }
       for(let k of both){
         m.pole([x+.211*k,.826,z-.263],[x+.211*k,1.459,z-.334],.014,bronze,metal,6);
         m.pole([x+.118*k,1.445,z-.26],[x+.118*k,1.608,z-.26],.011,chrome,metal,6);
         m.pole([x+.355*k,.708,z-.158],[x+.355*k,1.002,z-.172],.018,co.lower,metal,7);
         m.panel(x+.355*k,1.016,z+.022,.072,.062,.368,0x3b4542,felt,.026)
       }
       m.panel(x,1.574,z-.231,.407,.19,.135,white,cloth,.064,[-.147,0,0]);
       m.panel(x,1.566,z-.159,.337,.116,.031,accent,cloth,.015,[-.155,0,0]);
       m.panel(x-s*.295,.949,z+.146,.058,.149,.077,rubber,felt,.018);
       m.panel(x-s*.295,1.023,z+.146,.054,.011,.044,red,plain);
       // Seat back pocket and handhold, visible from the following row.
       m.panel(x,1.16,z-.34,.464,.264,.064,co.lower,cloth,.029,[-.117,0,0]);
       m.panel(x,1.292,z-.379,.441,.019,.016,co.trim,plain);
       m.pipe([[x-.213,1.432,z-.329],[x-.182,1.474,z-.423],[x+.182,1.474,z-.423],[x+.213,1.432,z-.329]],.015,bronze,metal,6,10)
     }
     // Small secured luggage cabinet with two leather retaining straps.
     for(let k of both){
       m.panel(k*.491,.912,-2.829,.851,.837,.343,co.body,paint,.032);
       m.panel(k*.491,.919,-2.607,.738,.671,.104,0x8b6645,timber,.017);
       m.panel(k*.491,1.208,-2.548,.249,.026,.02,chrome,metal);
       for(let j of both)m.panel(k*.491+j*.267,.92,-2.541,.048,.677,.047,0x725139,plain)
     }
     m.end()
   });
   parent.add(unit)
 }
 function cockpit(parent,m,co){
   // Driver desk and footwell. The instrument cluster is recessed beneath
   // its sun shield so it remains readable from a seated eye.
   m.panel(0,.933,2.805,2.053,.24,.424,co.lower,paint,.094);
   m.panel(0,1.071,2.831,2.119,.108,.476,0x334245,felt,.051);
   m.panel(0,.951,2.577,2.024,.049,.059,wood,oak,.019);
   m.panel(-.557,.914,2.581,.681,.221,.073,0xb8a583,oak,.023);
   m.panel(-.557,.956,2.529,.247,.026,.037,chrome,metal,.011);
   m.panel(.549,1.147,2.789,.677,.171,.329,black,felt,.047,[-.12,0,0]);
   m.panel(.549,1.127,2.603,.539,.264,.112,0x182426,metal,.03,[.314,0,0]);
   print(parent,instrument,.549,1.143,2.536,.454,.231,PI,-.293);
   for(let i=0;i<6;i++){
     const x=.157+i*.049;
     m.panel(x,.989,2.538,.041,.068,.042,black,metal,.009);
     m.panel(x,.996,2.514,.024,.015,.012,i%3===0?co.trim:i%3===1?amber:0xe6d3a9,lit)
   }
   for(let i=0;i<4;i++)m.panel(-.164,.986+i*.033,2.556,.228,.016,.049,0x22383e,metal);
   m.panel(.126,1.179,2.732,.121,.247,.094,0x203741,metal,.027);
   m.panel(.126,1.191,2.682,.091,.168,.018,0x508576,plain);
   for(let j=-1;j<=1;j++)m.panel(.126,1.19+.047*j,2.67,.074,.009,.011,0xbfe2c2,lit);
   for(let k of both){
      m.panel(.569+.107*k,.509,2.592,.106,.049,.182,rubber,felt,.016,[.34,0,0]);
      m.pole([.565+.107*k,.49,2.583],[.565+.107*k,.686,2.74],.013,0x819493,metal,7);
      m.disc(-.56+k*.139,1.127,2.721,.086,.012,0x172426,felt,15);
      m.hoop(-.56+k*.139,1.141,2.721,.089,.009,chrome,metal,'y',17)
   }
   m.pole([.56,.747,2.718],[.569,1.122,2.394],.057,black,metal,12);
   m.pole([.42,1.107,2.437],[.704,1.107,2.437],.013,0x263235,metal,6);
   const hub=group('转向柱',parent,.569,1.141,2.401,.0);
   hub.rotation.x=.643;
   const steering=group('方向盘',hub),rim=bake(steering,false);
   rim.hoop(0,0,0,.199,.017,black,felt,'z',36);
   rim.hoop(0,0,-.011,.199,.006,0x68533f,oak,'z',36);
   for(let j=0;j<3;j++){
     const a=j===0?-.223:j===1?PI+.223:1.5*PI;
     rim.pole([.029*cos(a),.029*sin(a),0],[.188*cos(a),.188*sin(a),.003],.023,0x637073,metal,8)
   }
   rim.pole([0,0,.014],[0,0,-.039],.078,black,paint,18);
   rim.pole([0,0,-.039],[0,0,-.044],.031,bronze,metal,16);
   rim.panel(0,.199,-.018,.041,.017,.015,co.trim,paint);
   rim.end();
   // Slim interior mirror and shade visors.
   m.panel(0,2.087,2.568,.351,.107,.042,black,paint,.019,[-.131,0,0]);
   m.panel(0,2.085,2.54,.323,.084,.021,0x92aaa8,metal,.009,[-.131,0,0]);
   m.pole([0,2.114,2.577],[0,2.304,2.723],.014,black,metal,6);
   for(let k of both)m.panel(k*.682,2.197,2.514,.577,.084,.214,0xcdbb99,cloth,.036,[-.063,0,0]);
   // The pointer follows actual wheel speed, independently of wheel angle.
   const dial=group('能耗仪',parent,.696,1.148,2.529);
   dial.rotation.set(-.293,PI,0,'YXZ');
   const needle=group('仪表指针',dial),pointer=bake(needle,false);
   pointer.panel(0,.036,0,.004,.035,.004,0xffbc5a,lit);
   pointer.panel(0,.017,0,.007,.005,.004,0xf8bc62,lit);
   pointer.end();
   return {steering,needle}
 }
 function markerLamps(root){
   const lamp=(name,sides)=>{
     const g=group(name,root),m=bake(g,false);
     for(let k of sides){
       m.panel(k*.639,.901,-3.248,.406,.048,.024,0xff3618,lit,.011);
       m.panel(k*.649,.844,-3.248,.268,.019,.013,0xff2a16,lit,.006)
     }
     m.panel(0,2.311,-3.122,1.089,.031,.023,0xff341b,lit,.011);
     m.end();g.visible=false;return g
   };
   const turn=both.map(k=>{
     const g=group('方向指示灯',root),m=bake(g,false);
     for(let l of both){
       m.panel(k*.806,.765,l*3.236,.215,.045,.038,0xffad32,lit,.016);
       m.panel(k*1.133,.558,l*2.783,.031,.071,.226,0xff9d25,lit,.014)
     }
     m.end();g.visible=false;return g
   });
   return {brake:lamp('制动灯',both),turn}
 }
 function farBus(m,co){
   m.panel(0,.413,0,2.102,.38,6.186,co.body,paint);
   for(let k of both){
     m.panel(0,.761,2.889*k,2.132,.591,.585,white,paint);
     m.panel(0,1.729,2.898*k,2.048,1.424,.127,0x477078,paint);
     m.panel(k*1.043,.711,-1.211,.119,.419,3.267,white,paint);
     for(let z of [-2.031,2.031])m.pole([k*.821,.344,z],[k*1.098,.344,z],.341,0x25282a,felt,12);
     for(let z of [-2.88,-1.317,.351,1.565,2.801])m.panel(k*1.049,1.536,z,.059,1.787,.065,co.lower,paint);
     for(let z of seatRows)m.panel(k*.556,1.165,z-.203,.731,.69,.145,0xb7b5a1,paint)
   }
   m.panel(0,2.435,-.034,2.337,.226,6.124,white,paint);
   m.panel(0,2.561,-.039,2.296,.04,6.023,co.body,paint)
 }
 // The front passenger position remains empty. In driver view the operator
 // is hidden in full, including any hat and the skinning skeleton.
 function occupants(parent,index,steering){
   const riders=[],worldPos=new V();
   let view='exterior';
   function spawn(driver){
     const actor=makeActor(driver?(index===1?'coach':'host'):(index===1?'host':'guide'),null,driver?'driver':'visitor');
     const node=actor.root;
     node.name=driver?'接驳驾驶员':'观光乘客';
     node.position.set(driver?.569:-.569,.517,driver?1.941:-1.043);
     node.traverse(o=>{
       if(!o.isMesh)return;
       o.userData.shuttleActor=true;
       if(driver&&o.name.endsWith(' · skin'))actor.grip=o
     });
     parent.add(node);riders.push(actor);return actor
   }
   function update(t,d){
     const near=d<46;
     if(!near&&!riders.length)return;
     for(let i=0;i<2;i++){
       const driver=i===0,show=near&&(driver?view!=='driver':d<25&&view!=='bay');
       const actor=riders[i]||(show&&riders.length===i?spawn(driver):null);
       if(!actor)continue;
       const a=actor.root;a.visible=show;
       if(!show)continue;
       a.getWorldPosition(worldPos);
       if(cam.position.distanceToSquared(worldPos.setY(worldPos.y+1.148))<.197){
         a.visible=false;continue
       }
       actor.pose(t,0,false,'休息',driver?.039:-.057,false);
       if(driver){
         actor.bones[1].rotation.x=.032+.014*sin(t*1.01);
         if(actor.grip?.morphTargetInfluences)actor.grip.morphTargetInfluences[3]=.978;
         actor.rowWith(steering,.181,-1,.036,0)
       }else{
         actor.bones[3].rotation.y-=.232+.144*cos(t*.243);
         for(let j of [7,13]){actor.bones[j].rotation.x=-1.323;actor.bones[j+1].rotation.x=1.343}
         for(let k of [4,10]){
           actor.bones[k].rotation.x=-.565;
           actor.bones[k+1].rotation.x=-.66
         }
       }
     }
   }
   return {update,view(name){
     view=name;
     if(riders[0]&&name==='driver')riders[0].root.visible=false;
     if(riders[1]&&name==='bay')riders[1].root.visible=false
   }}
 }
 function bus(parent,accentIndex=0){
   const index=((Math.trunc(+accentIndex)||0)%3+3)%3,co=colours[index];
   const root=group('双莓岛 · 电动接驳车 '+co.badge,parent);
   const lod=new T.LOD();lod.name='车辆 · 细节层级';root.add(lod);
   const frame=new T.Group(),body=group('独立悬挂 · 车身',frame);
   const shell=bake(body),far=new T.Group(),simple=bake(far,false);
   busFloor(shell,co);fascia(shell,co);glasswork(shell,co);canopy(shell,co);
   const wheels=rolling(frame,shell,co);
   const {steering,needle}=cockpit(body,shell,co);
   const signals=markerLamps(body),setDestination=strip(body,co);
   seating(body,co);shell.end();
   const people=occupants(body,index,steering);
   farBus(simple,co);simple.end();
   lod.addLevel(frame,0);lod.addLevel(far,81,.113);
   const plate=textMaterial(tag('#86cdb9','#163743','TB · 10'+(index+1),'',192,54));
   const emblem=textMaterial(tag('#f3ead7',co.text,'双莓岛','TWIN BERRY  /  '+co.badge,280,76));
   for(let k of both){
     print(body,plate,0,.382,3.286*k,.361,.098,k===1?0:PI);
     print(body,emblem,1.095*k,.677,-.158,.751,.197,k*PI/2)
   }
   const heights=1.664;
   const cameras={
     seat:{x:-.569,y:heights,z:1.996,yaw:PI,pitch:-.122,fov:67},
     driver:{x:.569,y:heights,z:1.933,yaw:PI,pitch:-.285,fov:71},
     aisle:{x:0,y:1.809,z:-2.431,yaw:PI,pitch:-.163,fov:71},
     bay:{x:-.549,y:heights,z:-.981,yaw:-PI*.54,pitch:-.08,fov:69},
     right:{x:-.569,y:heights,z:1.996,yaw:-PI*.51,pitch:-.073,fov:66},
     tail:{x:0,y:1.779,z:-2.431,yaw:0,pitch:-.09,fov:68}
   };
   const fixed=Object.entries(cameras).map(([name,c])=>[c,new V(c.x,c.y,c.z)]);
   const boxes=[
      [0,0,2.264,6.479,0,.186,1.064,'shuttle'],
      [0,-.024,2.361,6.228,0,2.311,2.619,'shuttle-roof'],
      [0,2.936,2.14,.465,0,1.057,2.359,'glass'],
      [0,-3.017,2.08,.094,0,1.057,2.36,'glass']
   ];
   for(let k of both){
     for(let z of [1.632,.365,-1.565,-2.837])boxes.push([k*1.077,z,.093,.101,0,.403,2.366,'post']);
     for(let z of seatRows)boxes.push([.569*k,z-.119,.704,.547,0,.397,1.622,'seat'])
   }
   let previous=null,spin=0,base=0,disposed=false;
   function update(t,speed=0,steer=0,braking=false,destination){
     if(disposed)return;
     t=Number.isFinite(t)?t:0;speed=Number.isFinite(speed)?clamp(speed,-35,35):0;
     steer=Number.isFinite(steer)?clamp(steer,-.46,.46):0;
     const dt=previous===null?0:clamp(t-previous,0,.24);previous=t;
     const dist=dt*(base+speed)*.5;base=speed;
     spin=(spin+dist/.341)%TAU;
     const amount=clamp(abs(speed)*.174,0,1),targetRoll=steer*.042*amount;
     const dz=sin(spin*.489),wave=.004*(sin(spin*1.517)+dz);
     body.position.y=amount*wave;
     body.rotation.z+=(targetRoll-body.rotation.z)*(1-Math.exp(-7*dt));
     body.rotation.x+=((braking?.016:0)-body.rotation.x)*(1-Math.exp(-9*dt));
     body.position.x=sin(body.rotation.z)*1.697;
     body.position.z=-sin(body.rotation.x)*1.341;
     for(let w of wheels){
       // Ackermann curvature, with a slightly larger angle on the inner wheel.
       w.holder.rotation.y=w.front?Math.atan(Math.tan(steer)/(1-w.k*.225*Math.tan(steer))):0;
       w.rim.rotation.x=spin
     }
     steering.rotation.z=-steer*1.521;
     const energy=clamp(abs(speed)/15,0,1);
     needle.rotation.z=2.117-4.234*energy;
     signals.brake.visible=!!braking;
     for(let i=0;i<2;i++)signals.turn[i].visible=steer*both[i]>.097&&t%1.073<.531;
     if(destination!==undefined)setDestination(destination);
     body.updateMatrix();
     for(let [c,home] of fixed){
       scratch.copy(home).applyMatrix4(body.matrix);
       c.x=scratch.x;c.y=scratch.y;c.z=scratch.z
     }
     root.getWorldPosition(scratch);
     people.update(t,cam.position.distanceTo(scratch))
   }
   function setView(name='exterior'){people.view(name);return cameras[name]||null}
   function dispose(){if(disposed)return;disposed=true;disposeTree(root)}
   return {root,length:6.61,width:2.43,height:2.66,seat:cameras.seat,driver:cameras.driver,cameras,
     step:{x:-1.149,y:.402,z:1.036},boxes,update,setView,dispose}
 }


 // Shelter modules are shared across stations. The unique station name
 // and service diagram are the only meshes with per-platform materials.
 const defaults=['岚谷山门','温泉旅馆','中央港','海镜酒店','榕荫里','贝帆海滩'];
 const stopFarMemo=new Map();
 function serviceList(title,options){
   if(Array.isArray(options))options={stations:options};
   const data=options?.stations||options?.stops;
   const raw=Array.isArray(data)?data:defaults;
   const names=raw.map(n=>clean(typeof n==='string'?n:Array.isArray(n)?n[1]:n?.title||n?.name||n?.label||n?.id,13)).filter(Boolean);
   if(names.length===0)names.push(...defaults);
   let index=Number.isInteger(options?.index)?options.index:names.indexOf(title);
   if(index<0){names.unshift(title);index=0}
   index=clamp(index,0,names.length-1);
   const name=clean(options?.line,7)||'T1';
   const id=Number.isInteger(options?.accentIndex)?options.accentIndex:/2|蓝/.test(name)?1:0;
   return {names,index,line:name,co:colours[clamp(id,0,2)]}
 }
 function routeMap(title,info){
   const {names,index,line,co}=info;
   return R8.canvasTexture(384,704,(p,W,H)=>{
     const ink='#234645',pale='#f3eddb';
     p.fillStyle=pale;p.fillRect(0,0,W,H);
     p.fillStyle=co.text;p.fillRect(0,0,W,122);
     letters(p,title,22,42,'600 38',pale,335,'left');
     letters(p,line+'  /  TWIN BERRY  SHUTTLE',22,91,'600 18','#c7e9d6',334,'left');
     const n=names.length,step=439/max(1,n-1),sz=min(30,Math.floor(step*.758));
     const top=165;
     p.strokeStyle=co.text;p.lineWidth=7.8;
     p.beginPath();p.moveTo(43,top);p.lineTo(43,top+(n-1)*step);p.stroke();
     for(let i=0;i<n;i++){
       const y=top+step*i,now=i===index;
       if(now){p.fillStyle='#ecd2a1';p.fillRect(73,y-min(23,step*.411),290,min(47,step*.852))}
       p.beginPath();p.arc(43,y,now?15:10,0,TAU);
       p.fillStyle=now?'#af5438':pale;p.fill();
       p.lineWidth=now?4.8:5.3;p.strokeStyle=now?'#e3b76a':co.text;p.stroke();
       letters(p,names[i],88,y+1,'600 '+sz,now?'#743728':ink,now?207:253,'left');
       if(now)letters(p,'本站',320,y+1,'600 '+min(21,sz),'#8a3b29',54)
     }
     p.fillStyle='#d8d0b9';p.fillRect(18,635,W-36,2);
     letters(p,'请在黄线内候车',W*.5,664,'600 22',ink,W-30);
     letters(p,'WAIT  BEHIND  THE  LINE',W*.5,690,'500 12',co.text,W-30)
   },title+' · 接驳导览')
 }
 function shelterBody(root,co){
   const m=bake(root);
   loft(m,[[2.807,7.383,2.552,.521],[2.862,7.713,2.767,.576],[2.949,7.779,2.814,.588]],co.lower,paint,0,-.024);
   loft(m,[[2.921,7.796,2.836,.574],[3.049,7.814,2.842,.593],[3.126,7.736,2.791,.618]],white,paint,0,-.028);
   loft(m,[[3.118,7.713,2.766,.618],[3.162,7.617,2.661,.584],[3.212,7.316,2.483,.537]],co.body,paint,0,-.027);
   perimeter(m,0,2.976,-.027,7.821,2.85,.592,.011,bronze);
   // Underlit slatted soffit, rain gutters and solar roof.
   for(let j=0;j<29;j++){
     let x=(j-14)*.234;
     m.panel(x,2.783,-.048,.172,.081,2.459,j%4?0xbf9366:0xb78758,oak)
   }
   for(let k of both){
     m.panel(0,2.737,k*1.009,6.668,.031,.088,day,lit);
     for(let i=0;i<6;i++){
       let x=(i-2.5)*1.117;
       m.panel(x,3.232,.526*k,1.073,.047,.977,0x263e4d,metal,.019);
       for(let j=-1;j<=1;j++)m.panel(x+j*.268,3.258,.526*k,.008,.007,.921,0x66818b,metal)
     }
   }
   for(let x of [-3.453,.66,3.467]){
     m.panel(x,.198,-1.06,.311,.397,.421,0x74695e,stone,.049);
     m.panel(x,1.456,-1.062,.148,2.624,.243,co.lower,paint,.043);
     m.panel(x,1.397,-.929,.081,1.747,.018,wood,oak);
     m.panel(x,1.399,-.911,.033,1.589,.019,day,lit);
     m.pole([x,2.038,-1.061],[x,2.778,.282],.069,co.lower,paint,9);
     m.pole([x,2.231,-1.022],[x,2.773,-.135],.023,bronze,metal,7);
     m.panel(x,2.751,-.041,.171,.091,2.544,co.lower,metal)
   }
   for(let k of both){
     const x=k*3.49;
     m.panel(x,1.294,-.552,.051,2.231,1.316,0xc2dce0,shellGlass);
     m.panel(x,1.279,.117,.069,2.222,.065,bronze,metal);
     for(let y of [.189,2.378])m.panel(x,y,-.539,.087,.073,1.377,co.body,paint);
     for(let y of [.94,1.016,1.173])m.panel(x,y,-.536,.057,.023,1.276,0x86b2a3,paint);
     m.disc(x,.067,.121,.091,.133,bronze,metal,9)
   }
   // Rear and side screens have a dry gap at their base.
   m.panel(0,1.338,-1.202,6.936,2.323,.041,0xb5d9db,shellGlass);
   for(let y of [.197,2.484])m.panel(0,y,-1.208,7.017,.083,.077,co.body,paint);
   for(let x of [-2.076,-.716,2.284])m.panel(x,1.34,-1.212,.043,2.328,.066,0x8c9b92,metal);
   for(let i=-18;i<=18;i++){
     m.panel(i*.181,1.138,-1.163,.078,.118,.014,i%4===0?bronze:co.trim,paint,0,[0,0,.436])
   }
   // A continuous slatted bench is divided into four shaped places.
   for(let x of [-2.786,-1.216,.367]){
     m.panel(x,.208,-.579,.089,.388,.472,co.lower,metal,.038);
     m.panel(x,.044,-.557,.178,.071,.588,black,felt,.021)
   }
   for(let j=0;j<7;j++){
     const u=j*.092+.294;
     m.panel(-1.209,.416+.017*sq9((j-3)/3),-u,3.637,.076,.086,j%2?0xb58555:0x996d43,oak,.019)
   }
   for(let i=0;i<4;i++){
     const x=-2.549+.891*i;
     m.panel(x,.472,-.57,.826,.114,.543,0xd7c5a3,cloth,.047);
     m.panel(x,.736,-.878,.837,.586,.097,0x246260,paint,.044,[-.094,0,0]);
     m.panel(x,.77,-.819,.796,.393,.134,i%2?0x8cb6a1:0xc4ad7d,cloth,.058,[-.104,0,0]);
     m.panel(x,.915,-.747,.719,.017,.011,0xdfd7b8,cloth)
   }
   for(let i=0;i<5;i++){
     const x=-2.994+.893*i;
     m.pipe([[x,.456,-.331],[x,.664,-.324],[x,.698,-.411],[x,.699,-.83],[x,.624,-.889]],.022,chrome,metal,7,9);
     m.panel(x,.704,-.608,.071,.059,.384,wood,oak,.027)
   }
   // Luggage shelf, handrail and the stand-alone route directory.
   for(let j=0;j<5;j++)m.panel(1.456,.234,-.643+j*.079,1.045,.067,.072,chrome,metal,.024);
   for(let k of both){
     m.panel(1.455+k*.474,.133,-.486,.061,.233,.374,co.lower,metal);
     m.pole([1.455+k*.477,.171,-.812],[1.455+k*.477,.641,-.81],.023,bronze,metal,6)
   }
   m.pole([.981,.626,-.813],[1.933,.626,-.813],.031,bronze,metal,7);
   m.panel(2.724,.222,-.521,.854,.442,.457,0x847766,stone,.048);
   m.panel(2.724,1.353,-.531,1.065,2.208,.249,co.lower,paint,.079);
   m.panel(2.724,1.378,-.392,.944,1.752,.073,bronze,metal,.021);
   m.panel(2.724,2.498,-.524,1.133,.127,.422,co.body,paint,.043);
   m.panel(2.724,2.418,-.355,.938,.041,.066,day,lit);
   // Lit stop flag along the front of the shelter.
   m.panel(-.367,2.524,1.054,4.093,.489,.196,co.lower,paint,.074);
   for(let k of both)m.pole([-.367+k*1.423,2.576,1.054],[-.367+k*1.423,2.863,1.054],.022,bronze,metal,7);
   m.panel(-.367,2.296,1.145,3.924,.028,.056,bronze,metal);
   m.panel(-3.012,2.512,.989,.686,.561,.217,co.body,paint,.093);
   m.pole([-3.011,2.464,1.012],[-3.011,2.844,1.012],.047,co.lower,metal,7);
   // Clear, flush paving from the seat fronts to the kerb at z=1.5.
   for(let j=0;j<3;j++)m.panel(0,.006,1.237+j*.059,7.412,.011,.041,j===1?0xffe6ac:0xd2a34e,plain);
   for(let j=0;j<26;j++)m.panel(-3.586+j*.287,.007,1.069,.135,.014,.086,0xe9bb6f,plain);
   m.end()
 }
 function sq9(v){return v*v}
 function shelterFar(root,co){
   const m=bake(root,false);
   m.panel(0,2.989,-.037,7.762,.326,2.793,white,paint,.162);
   m.panel(0,3.164,-.031,7.576,.096,2.567,co.body,paint);
   m.panel(-.366,2.545,1.041,4.091,.424,.194,co.lower,paint);
   for(let x of [-3.45,.66,3.46])m.panel(x,1.397,-1.072,.167,2.791,.241,co.lower,paint);
   m.panel(0,1.363,-1.213,6.948,2.31,.031,0xb0cdcd,shellGlass);
   m.panel(-1.237,.483,-.572,3.77,.227,.576,flax,paint);
   m.panel(-1.213,.761,-.871,3.592,.444,.123,co.body,paint);
   m.panel(2.727,1.259,-.54,1.056,2.414,.261,co.lower,paint);
   m.end()
 }
 function stop(parent,title,sub='',options={}){
   title=clean(title,18)||'双莓岛接驳站';
   sub=clean(sub,34)||'TWIN BERRY  /  ISLAND SHUTTLE';
   const info=serviceList(title,options),co=info.co;
   const root=group('接驳车站 · '+title,parent),lod=new T.LOD();
   const main=template(stopsMemo,co.lower,p=>shelterBody(p,co));
   const far=template(stopFarMemo,co.lower,p=>shelterFar(p,co));
   root.add(lod);lod.addLevel(main,0);lod.addLevel(far,66,.091);
   const station=textMaterial(tag(co.text,'#fff2cf',title,sub,720,112));
   const flag=textMaterial(tag(co.text,'#fff4ce',info.line,'',144,112));
   const guide=textMaterial(routeMap(title,info));
   print(main,station,-.367,2.529,1.158,3.804,.433);
   print(main,station,-.367,2.529,.951,3.804,.433,PI);
   print(main,flag,-3.012,2.511,1.105,.534,.398);
   print(main,guide,2.724,1.378,-.349,.905,1.691);
   const boxes=[
     [0,-.028,7.855,2.882,0,2.711,3.267,'roof'],
     [-.367,1.054,4.101,.224,0,2.267,2.791,'sign'],
     [-3.012,.989,.698,.227,0,2.22,2.798,'sign'],
     [0,-1.202,6.994,.082,0,.139,2.52,'glass'],
     [-1.211,-.586,3.721,.776,0,0,1.091,'seat'],
     [1.452,-.562,1.11,.613,0,0,.668,'luggage'],
     [2.724,-.529,1.141,.473,0,0,2.563,'sign']
   ];
   for(let k of both)boxes.push([3.49*k,-.535,.113,1.397,0,.03,2.449,'glass']);
   for(let x of [-3.453,.66,3.467]){
     boxes.push([x,-1.063,.318,.438,0,0,2.824,'post']);
     boxes.push([x,-.461,.153,1.512,0,1.977,2.834,'post'])
   }
   let disposed=false;
   return {root,boxes,width:7.86,depth:2.94,height:3.27,
      seats:Array.from({length:4},(_,i)=>({x:-2.549+.891*i,y:1.32,z:-.48})),
      dispose(){if(!disposed){disposed=true;disposeTree(root)}}}
 }
 return {bus,stop}
})();
