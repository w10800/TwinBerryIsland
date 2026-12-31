// The outer islands keep their own coastlines. Local +Z looks back to
// the incoming boat. The pier datum and heading match Islets10.
// Wet the existing lit timber / enamel itself. Stains are fixed to its
// grain, while the fresh wet edge moves up the heaving hull in world space.
function pierFinish10(base=R8.ipe){
 if(!pierFinish10.cache)pierFinish10.cache=new WeakMap();
 const cache=pierFinish10.cache;
 if(cache.has(base))return cache.get(base);
 const mat=base.clone(),original=base.onBeforeCompile,key=base.customProgramCacheKey();
 mat.name=base.name+' · 潮痕';
 mat.customProgramCacheKey=()=>key+'/salt10';
 mat.onBeforeCompile=function(sh,...args){
    original.call(this,sh,...args);
    Object.assign(sh.uniforms,{saltGrain:{value:lut},saltTime:waveTime});
    const vary='varying vec3 saltWorld,saltLocal;\n';
    sh.vertexShader=vary+sh.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     saltWorld=(modelMatrix*vec4(transformed,1.)).xyz;
     saltLocal=position;`);
    sh.fragmentShader=vary+'uniform sampler2D saltGrain;uniform float saltTime;\n'+sh.fragmentShader
      .replace('#include <specularmap_fragment>',`
       #include <specularmap_fragment>
       if(saltWorld.y<.42){
         vec2 q=saltWorld.xz;
         vec2 uv=saltLocal.xz*vec2(1.05,.92)+saltLocal.y*vec2(.057,-.034);
         vec3 fleck=texture2D(saltGrain,uv*.37).rgb;
         float sw=.028*sin(2.21*q.y+q.x+1.6*saltTime)+.012*sin(3.41*q.x-.9*q.y-3.1*saltTime)
                 +.034*sin(1.27*q.x+1.32*q.y+1.4*saltTime);
         float h=saltWorld.y-.59*sw-.068*(fleck.g-.5);
         float wick=saltLocal.y-.12*fleck.r-.058*fleck.b;
         float wet=max(1.-smoothstep(.074,.145,h),.74*(1.-smoothstep(.071,.126,wick)));
         float trace=(1.-smoothstep(.003,.021,abs(wick-.114)))*smoothstep(.31,.68,fleck.b);
         diffuseColor.rgb*=mix(vec3(1.),vec3(.31,.48,.48),wet);
         diffuseColor.rgb+=vec3(.11,.129,.102)*trace;
         specularStrength*=1.+wet*(1.08+1.7*fleck.g);
       }`)
 };
 cache.set(base,mat);return mat
}
const Outlying10=(()=>{
 'use strict';
 const {group,model,visibility,phong,hash,lerp:L,plain,oak,ipe,wool,brushed,shadedGlass,travertine:stone}=R8;
 const saved=frame.clone(),root=group('三岛 · 松、潮、牧'),sites=[],byIndex={},S=[-1,1];
 const light=phong('三岛 · 纸灯',0xffffff,42,0xb69a73,{vertexColors:true,emissive:0xffce84});
 const cream=0xf2eada,bone=0xd9d1bd,ash=0x83938d,coal=0x314141,sage=0x587770,spruce=0x2d5651,
       copper=0xbe9362,walnut=0x815e42,tan=0xb99a73,clay=0xb35e45,flax=0xd9bd81,indigo=0x23576c,foam=0x94c3c0;
 const foliage=landscapeGroup('离岛乔灌木'),beacons=[],pads=[];
 const moving=[];
 // One local metre in the timbers, floor joint, ray sheet and reveal must
 // stay one metre after the 180 degree change of shore.
 const hardwood=0x71503d,teak=0x997659,sap=0xc3a684,gun=0x374247,linen=0xf7f2e8,
       limestone=0xe0d6bf,lagoon=0x497884,latte=0xc8b18b,hemp=0x9d855f;
 function glassAt(s,x,z,rx,rz,h){
    const p=s.pt(x,z);
    return typeof Veranda10==='undefined'?shadedGlass:Veranda10.glass(shadedGlass,
        {x:p.x,z:p.z,rx,rz,angle:s.angle*rad,low:s.H,high:s.H+h})
 }
 function roofSheet(s,depth){
    const sign=s.angle===180?-1:1,add=Skins10.create(s.hub.x,0,s.hub.z,depth);
    const turn=([x,y,z])=>[x*sign,y,z*sign];
    return (a,b,c,d)=>add(turn(a),turn(b),turn(c),d&&turn(d))
 }
 function timber(g,p,q,width,height,col=hardwood,mat=oak){
    const x=q[0]-p[0],z=q[2]-p[2],h=q[1]-p[1];
    g.panel((p[0]+q[0])*.5,(p[1]+q[1])*.5,(p[2]+q[2])*.5,hypot(x,h,z),height,width,col,mat,0,
      [0,-Math.atan2(z,x),Math.atan2(h,hypot(x,z))])
 }
 const lower=([x,y,z],by)=>[x,y-by,z];
 function bearing(s,x,z,h,r=.227){
    const {H,far,m,b}=s;
    far.disc(x,H+h*.5,z,r,h,hardwood,oak,12);
    bodyAt(x,z,r*2.13,r*2.13,H,H+h,'post');
    m.panel(x,H+.107,z,r*2.49,.214,r*2.49,limestone,stone);
    m.disc(x,H+.323,z,r+.026,.231,gun,brushed,14);
    m.panel(x,H+h-.087,z,r*2.594,.234,r*2.594,teak,oak);
    for(let v of [.421,h-.35]){
       b.disc(x,H+v,z,r+.039,.066,copper,brushed,16);
       for(let a of S)b.pole([x,H+v,z+r*a],[x,H+v,z+(r+.069)*a],.032,gun,brushed,6)
    }
 }
 function pendant(s,x,z,ceiling,drop=.81,r=.316){
    const {H,b,m}=s,y=H+ceiling-drop;
    m.panel(x,y+drop*.5,z,.021,drop,.021,gun,brushed);
    m.disc(x,y+.094,z,r*.608,.276,0xffe8b4,light,12);
    for(let k=0;k<16;k++){
       const a=k*TAU/16,p=(d,v)=>[x+cos(a)*r*d,y+v,z+sin(a)*r*d];
       timber(b,p(1,-.093),p(.842,.22),.024,.023,teak);
       timber(b,p(.842,.22),p(.233,.36),.024,.023,teak)
    }
    for(let k of [0,1,2])b.hoop(x,y-.092+.14*k,z,r*(1-k*.077),.013,teak,oak,'y',17);
    s.glow(x,y+.06,z,.402)
 }
 function trimRug(s,x,z,w,d,base){
    const {b,H}=s;
    b.panel(x,H+.006,z,w,.006,d,base,wool);
    for(let a of S){
       for(let k=0;k<3;k++){
          b.panel(x,H+.01,z+a*(d*.5-.083-k*.041),w-.131,.002,.023,k===1?lagoon:linen,wool);
          b.panel(x+a*(w*.5-.083-k*.041),H+.01,z,.024,.002,d-.161,k===1?lagoon:linen,wool)
       }
       for(let j=-27;j<=27;j++){
          const u=x+w*j/56,v=z+a*d*.5,p=v+a*(.043+.048*hash(j,12));
          b.face([u,H+.008,v],[u+.026,H+.008,v],[u+.029,H+.004,p],[u+.004,H+.004,p],bone,wool)
       }
    }
 }
 function teaSet(s,x,z,h){
    const {b,H}=s;
    if(s.n===10)return teaware(b,x,H+h,z);
    b.panel(x,H+h+.027,z,.745,.053,.413,hardwood,oak,0,[0,.124,0]);
    for(let a of S){
       const u=x+a*.159,v=z-a*.047;
       b.disc(u,H+h+.063,v,.104,.016,linen,plain,16);
       b.disc(u,H+h+.114,v,.071,.098,a<0?lagoon:linen,plain,16);
       b.disc(u,H+h+.164,v,.059,.004,0x865237,plain,16);
       b.hoop(u+a*.074,H+h+.119,v,.032,.009,copper,brushed,'z',12)
    }
 }
 // 90 mm outer reveal, inset sliding leaves, low sill and protected head.
 function screen(s,x,z,w,lo,h,r,mat,panes=2,wood=false){
    const {H,m,b}=s,mid=H+lo+h*.5;
    const u=(q,v)=>[x+q*cos(r)+v*sin(r),z-q*sin(r)+v*cos(r)];
    const part=(g,q,y,v,W,Y,D,c,M)=>{
       const [a,l]=u(q,v);g.panel(a,y,l,W,Y,D,c,M,0,[0,r,0])
    };
    const frame=wood?oak:brushed,tone=wood?teak:0x52616b;
    bodyAt(x,z,w,.136,H+lo,H+lo+h,'glass',r/rad);
    for(let a of S){
       part(m,a*(w-.095)/2,mid,0,.095,h,.216,tone,frame);
       part(m,0,mid+a*(h-.092)*.5,0,w,.092,.223,tone,frame);
       part(b,0,mid+a*(h-.116)*.5,.121,w-.102,.034,.026,ash,brushed)
    }
    const pitch=(w-.167)/panes;
    for(let j=0;j<panes;j++){
       const offset=(j-(panes-1)/2)*pitch,v=j%2?.048:-.039;
       part(m,offset,mid,v,pitch-.058,h-.201,.024,0x91b9d1,mat);
       for(let a of S){
          part(b,offset+a*(pitch-.044)*.5,mid,v,.049,h-.141,.073,0x69767c,brushed);
          part(b,offset,mid+a*(h-.23)*.5,v,pitch-.077,.056,.071,0x69767c,brushed)
       }
       if(j>0)part(m,offset-pitch*.5,mid,0,.044,h-.185,.12,tone,frame)
    }
 }
 // Two offset roof planes form a high light slot running across the
 // bedroom. The lagoon edge alone has a replaceable reed sun visor.
 function coastRoof(s,X,Z,outer){
    const {H,m,b,far}=s,sky=0xd5dfe5,shell=0xf0eee6,alum=0x94a2a6,slat=0xab9275;
    const joint=-1.38;
    function p(x,z,k,drop=0){
       const h=k>0?5.328-(z-joint)*.217:4.317+(z-joint)*.161;
       return [X+x,H+h+.017*x+.0039*x*x-drop,Z+z]
    }
    // Pitch and thickness, not the bounding box, also define the jet
    // landing surface. A separate sheet per side preserves the step.
    for(let k of S){
       const end=k>0?6.092:-7.678,D=.326,add=roofSheet(s,D),n=20;
       for(let j=0;j<n;j++){
          const x=-8.193+16.386*j/n,w=x+16.386/n;
          const a=p(x,joint,k),q=p(w,joint,k),r=p(w,end,k),t=p(x,end,k);
          add(a,q,r,t);
          far.face(a,q,r,t,shell,stone);
          far.face(lower(t,D),lower(r,D),lower(q,D),lower(a,D),slat,oak);
          far.face(a,q,lower(q,D),lower(a,D),alum,brushed);
          far.face(t,r,lower(r,D),lower(t,D),shell,plain);
          timber(m,lower(t,.246),lower(r,.246),.077,.164,alum,brushed);
          if(j%2===0)timber(m,lower(a,-.016),lower(t,-.016),.039,.047,0xd3d6d3,brushed);
          // Exposed rafters are let into the roof tray and rest on
          // girders at the glazing line, clear of the open through bay.
          const toe=k>0?7.662:end;
          timber(m,lower(a,.389),p(x,toe,k,.389),.114,.164,slat,oak);
          if(j===n-1)timber(m,lower(q,.389),p(w,toe,k,.389),.114,.164,slat,oak);
          for(let v of [k*5.57,joint]){
             const A=p(x,v,k,.615),B=p(w,v,k,.615);
             timber(m,A,B,.296,.315,teak);
             timber(b,lower(A,.113),lower(B,.113),.309,.035,0xb9976c,brushed)
          }
          const c=p(x,joint,-1),e=p(w,joint,-1);
          if(k>0){
             const u=lower(a,.331),v=lower(q,.331);
             m.face(c,e,v,u,sky,outer);
             if(j%2===0)m.panel(c[0],(c[1]+u[1])/2,c[2],.064,u[1]-c[1],.154,alum,brushed);
             for(let h of [.088,.193,.298])timber(b,lower(c,-h),lower(e,-h),.226,.047,teak);
             railBody([c[0],c[2]],[e[0],e[2]],.157,min(c[1],e[1])-.186,max(u[1],v[1])+.059,'glass')
          }
       }
       for(let j of S){
          const a=p(j*8.193,joint,k),c=p(j*8.193,end,k);
          far.face(a,c,lower(c,D),lower(a,D),shell,plain);
          timber(far,lower(a,.206),lower(c,.206),.146,.246,shell,brushed);
          timber(b,lower(a,.34),lower(c,.34),.153,.042,alum,brushed);
          // A deeper longitudinal timber bears the rafters at each flank.
          timber(m,p(j*6.08,k*5.57,k,.594),p(j*6.08,joint,k,.594),.327,.341,teak)
       }
    }
    // The sun screen occupies less than eleven percent of the roof plan.
    // Its UVs and the folded tips follow the outgoing fall, not world axes.
    const pos=[],uv=[],rgb=[],ix=[],native=typeof mill!=='undefined'&&mill.reed;
    function strand(x,z,y,t){
       const q=p(x,z,1,y);pos.push(...q);uv.push(x*.934,-z*.728);
       if(native)rgb.push(t*2.317,t*2.04,t*1.87);else rgb.push(.447*t,.327*t,.214*t)
    }
    const add=roofSheet(s,.26);
    for(let j=0;j<20;j++){
       const x=-8.193+16.386*j/20,w=x+16.386/20;
       const a=p(x,6.092,1),q=p(w,6.092,1),r=p(w,7.706,1),t=p(x,7.706,1);
       add(a,q,r,t);
       far.face(lower(a,.254),lower(t,.254),lower(r,.254),lower(q,.254),latte,oak);
       far.face(t,r,lower(r,.265),lower(t,.265),hemp,ipe);
       timber(m,lower(t,.357),lower(r,.357),.156,.211,slat);
       timber(b,lower(t,.403),lower(r,.403),.158,.024,0xffe9c6,light)
    }
    for(let k=0;k<5;k++)for(let j=0;j<=116;j++){
       const x=16.356*(j/116-.5),v=6.086+k*.322,dr=.019*hash(j,87+k);
       strand(x,v,-.015-dr,.776+hash(j,41+k)*.158);
       strand(x,v+.377,-.069-dr,.864+hash(j,31+k)*.29);
       if(j){const n=pos.length/3;ix.push(n-4,n-3,n-2,n-2,n-3,n-1)}
    }
    for(let j=0;j<258;j++){
       const x=(j+.51)*16.29/258-8.145,t=.114+.133*hash(j,13)+.024*sin(j*.38),v=7.771+.106*hash(j,17);
       for(let a=0;a<3;a++){
          const n=a-1;
          strand(x+n*.049,7.633,-.078-.016*(1-abs(n)),.953);
          strand(x+n*.037,v,t-.031*abs(n),.601+.311*hash(j,71));
          if(a){const h=pos.length/3;ix.push(h-4,h-3,h-2,h-2,h-3,h-1)}
       }
       b.face(p(x,7.647,1,-.091),p(x+.021,7.641,1,-.092),p(x+.003,v+.024,1,t+.083),p(x-.007,v,1,t),j%3?hemp:latte,wool)
    }
    for(let a of S)timber(m,p(a*8.173,6.081,1,.128),p(a*8.173,7.782,1,.128),.121,.326,shell,brushed);
    const geo=new T.BufferGeometry();
    for(let [name,A,n] of [['position',pos,3],['uv',uv,2],['color',rgb,3]])geo.setAttribute(name,new T.Float32BufferAttribute(A,n));
    geo.setIndex(ix);geo.computeVertexNormals();geo.computeBoundingSphere();
    const mat=new T.MeshPhongMaterial({side:T.DoubleSide,shininess:6,specular:0x181612,vertexColors:true,
       map:native||null,normalMap:native&&mill.reedN||null});
    mat.name='蓝湾 · 苇帘檐';R8.draw(m.parent,geo,mat,mat.name,true);
    // A distant, solid closure for the sun visor only.
    const proxy=visibility(group('远檐',s.zone),s.hub.x,6,s.hub.z,954,221),lo=model(proxy,false);
    for(let j=0;j<10;j++){
       const a=-8.19+1.638*j,q=a+1.638;
       lo.face(p(a,6.09,1),p(a,7.71,1),p(q,7.71,1),p(q,6.09,1),latte,plain)
    }
    lo.end();
    return p
 }
 // Only the bay the viewer enters expands its joinery and textiles.
 // Colliders, product anchors and actions are registered exactly once.
 const details=[],pool=typeof Forms10==='undefined'?null:Forms10.pool();
 function atelier(s,name,x,z,range){
    const o=group(name,s.zone),p=s.pt(x,z);
    details.push({o,p,range});
    return pool?Forms10.model(o):model(o)
 }
 detailCallbacks.push((camera,q)=>{
    pool?.begin();
    for(const {o,p,range} of details){
       const r=range*(q===0?.79:1),v=camera.position,d=(v.x-p.x)**2+(v.z-p.z)**2+(v.y-p.y)**2;
       o.visible=d<r*r;
       pool?.mark(o,o.visible,d,r)
    }
    pool?.end()
 });
 // Cross-sections are in metres from the support. A return lip and
 // inner wall allow the ceramic to be read from above at eye height.
 function turned(g,x,y,z,profile,col,mat=plain,rx=1,rz=1){
    const geo=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),24);
    g.primitive(geo,x,y,z,rx,1,rz,col,mat)
 }
 function flacon(g,x,y,z,r,h,c){
    turned(g,x,y,z,[[0,0],[.77,0],[.96,.06*h],[1,.57*h],[.92,.68*h],[.46,.79*h],[.34,.87*h],[.34,h],[.24,h],[.24,.87*h],[0,.86*h]],c,plain,r,r);
    g.disc(x,y+.906*h,z,.362*r,.046*h,copper,brushed,16)
 }
 function teaware(g,x,y,z){
    const porcelain=0xeee9d6,celadon=0x529499;
    g.panel(x,y+.022,z,.854,.044,.439,hardwood,oak,.019);
    for(const a of S){
       g.panel(x+.416*a,y+.052,z,.015,.055,.432,teak,oak);
       const u=x+.24*a,v=z+.056;
       turned(g,u,y+.044,v,[[0,0],[.065,0],[.104,.016],[.105,.023],[.094,.023],[.048,.012],[0,.012]],porcelain);
       turned(g,u,y+.056,v,[[.038,0],[.05,.006],[.068,.073],[.067,.085],[.061,.085],[.059,.074],[.048,.024],[0,.016]],a>0?porcelain:celadon);
       g.disc(u,y+.125,v,.059,.005,0x8d4820,plain,22);
       g.hoop(u+.069*a,y+.102,v,.026,.006,copper,brushed,'z',14)
    }
    // A lidded tea pot, removable cane bail, pouring lip and foot.
    const h=y+.044,v=z-.045;
    turned(g,x,h,v,[[.048,0],[.071,.005],[.104,.059],[.101,.113],[.078,.139],[.065,.142],[.061,.157],[.022,.169],[0,.169]],celadon);
    g.disc(x,h+.148,v,.066,.009,copper,brushed,20);
    g.bulb(x,h+.178,v,.023,.017,.023,hardwood,oak);
    g.pipe([[x+.07,h+.056,v],[x+.124,h+.091,v],[x+.152,h+.145,v],[x+.189,h+.16,v]],.019,celadon,plain,9,11);
    g.pipe([[x,h+.079,v-.093],[x,h+.219,v-.102],[x,h+.27,v],[x,h+.219,v+.102],[x,h+.079,v+.093]],.009,teak,oak,7,18)
 }
 // Curved privacy louvres. Chord boxes follow the solid plinth without
 // spanning the opening at either end of the screen.
 function reeds(s,g,points,height){
    const {H,m}=s;
    for(let j=1;j<points.length;j++){
       const [x,z]=points[j-1],[u,v]=points[j],w=hypot(x-u,z-v),r=-Math.atan2(v-z,u-x);
       railBody([x,z],[u,v],.153,H,H+height,'wall');
       for(const h of [.082,height-.043]){
          m.panel((x+u)/2,H+h,(z+v)/2,w+.012,h<.1?.164:.084,.169,teak,oak,0,[0,r,0]);
          g.panel((x+u)/2,H+h+(h<.1?.082:-.047),(z+v)/2,w,.013,.173,copper,brushed,0,[0,r,0])
       }
       const count=Math.ceil(w/.153);
       for(let i=0;i<count;i++){
          const a=(i+.5)/count;
          m.panel(L(x,u,a),H+height*.5+.037,L(z,v,a),.047,height-.222,.159,0xba9268,oak,0,[0,r+.456,0])
       }
    }
 }
 // Original screen-printed wildlife plates. One cache-backed sheet is
 // painted only when its lit front face is close. No downloaded assets.
 function printReef(ctx,W,H,id,book){
    const c=ctx,deep='#103a4b',chalk='#faf0d2',lagoon='#237e84',gold='#ebb070';
    const path=(ink,fill,...p)=>{
       c.beginPath();c.moveTo(...p.shift());
       for(const a of p)a.length===2?c.lineTo(...a):c.bezierCurveTo(...a);
       if(fill){c.fillStyle=ink;c.fill()}else{c.strokeStyle=ink;c.stroke()}
    };
    const spot=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()};
    c.save();c.scale(W/1000,H/(book?670:451));
    c.fillStyle=chalk;c.fillRect(0,0,1000,book?670:451);
    c.save();c.beginPath();c.rect(0,0,1000,451);c.clip();
    let ink=c.createLinearGradient(0,0,720,513);
    ink.addColorStop(0,'#8ed9ce');ink.addColorStop(.62,lagoon);ink.addColorStop(1,'#145268');
    c.fillStyle=ink;c.fillRect(0,0,1000,451);
    spot(796,107,144,gold);spot(796,107,131,'#ffdc93');
    c.lineWidth=1.2;
    for(let j=-5;j<18;j++){
       path('rgba(255,239,208,.57)',false,[-20,247+16*j],[330,306+15*j,420,570+7*j,748,322+18*j],[811,272+14*j,884,288+9*j,1010,173+17*j])
    }
    path('#166370',true,[0,0],[254,-40],[214,104,65,48,86,153],[115,217,6,163,0,244]);
    for(let i=0;i<28;i++){
       const x=39+31*i,y=304-167*sin(i*.212+.08)+hash(i,82)*71;
       c.save();c.translate(x,y);c.rotate(-.35+.39*cos(i*.35));c.scale(.4+.54*hash(11,i),.69);
       path(i%4?chalk:gold,true,[-16,-6],[-8,-2],[5,-12,17,-4,21,0],[9,9,-2,6,-8,2],[-16,6],[-13,0]);
       c.restore()
    }
    c.save();c.translate(472,223);c.rotate(-.209);
    if(id===0){
       // Whale shark seen through the surface. Pale bars bracket
       // irregular rows of spots, with swept pectorals and a forked tail.
       path(deep,true,[-314,-4],[-350,-36,-386,-85,-456,-98],[-352,6],[-399,104],[-333,71,-333,23,-307,11]);
       path('#154458',true,[24,-47],[-108,-201,-62,-202,137,-58],[138,58],[-59,202,-118,195,24,44]);
       path('#123145',true,[-147,-21],[-236,-84],[-217,-10],[-216,11],[-236,72],[-143,19]);
       path(deep,true,[-346,-4],[-172,-26,-10,-97,161,-86],[265,-83,340,-58,351,-10],[352,26,314,67,221,81],[59,119,-184,18,-346,8]);
       for(let i=0;i<24;i++){
          const x=310-i*26,h=max(4,76*(1-pow(abs(x-146)/494,1.55))-(x>222?(x-222)*.32:0));
          for(let j=-3;j<=3;j++)spot(x+6*hash(i,j)+j*j*.83,h*j*.286+hash(j,i)*5,1.4+3.7*hash(j+4,i+7),i%3?'#b4dacd':chalk);
          if(i%2){c.lineWidth=2;path('#74aaa8',false,[x-10,-h],[x-14,0],[x-6,h])}
       }
       for(const a of S){
          spot(301,44*a,7,gold);spot(302,44*a,4,deep);
          for(let j=0;j<5;j++){c.lineWidth=3;path('#8eb8b1',false,[163+j*8,59*a],[159+j*8,70*a])}
       }
       c.lineWidth=5;path('#2a6170',false,[16,-4],[-123,-7],[-226,-3]);
       path('#348091',true,[-74,1],[-139,-14],[-119,0],[-139,13])
    }else if(id===1){
       c.lineWidth=5;path(deep,false,[-96,0],[-187,10,-220,93,-361,77]);
       for(const a of S){
          c.save();c.scale(1,a);
          path(deep,true,[-121,-1],[-137,67,-229,145,-284,177],[-80,180,50,79,119,48],[196,43,205,72,243,30],[172,33,177,0,127,-1]);
          path('#69adac',true,[-209,151],[-44,116,46,51,126,28],[61,56,-73,147,-209,151]);
          path('#9ed8c1',true,[102,46],[60,13],[-29,18],[52,25]);
          spot(108,30,5,gold);c.restore()
       }
    }else{
       for(const a of S){
          path(deep,true,[99,32*a],[214,79*a,96,242*a,-46,169*a],[83,98*a],[16,49*a]);
          path(deep,true,[-122,32*a],[-209,105*a],[-124,80*a],[-73,38*a])
       }
       spot(163,0,43,deep);spot(178,-24,6,gold);spot(178,24,6,gold);
       c.save();c.scale(1.38,1);spot(0,0,111,deep);spot(0,0,101,'#678975');c.restore();
       for(let j=0;j<8;j++){
          const a=j*PI/4,b=(j+1)*PI/4;c.lineWidth=5;
          path(chalk,false,[135*cos(a),99*sin(a)],[71*cos(a),48*sin(a)],[71*cos(b),48*sin(b)])
       }
    }
    c.restore();
    for(let j=0;j<6800;j++){
       c.fillStyle=j%2?'rgba(255,242,211,.22)':'rgba(12,31,53,.15)';
       c.fillRect(1000*hash(j,89),451*hash(88,j),.4+hash(7,j)*1.7,1.25)
    }
    c.restore();
    if(book){
       c.fillStyle=deep;c.font='600 54px "PingFang SC",sans-serif';
       c.fillText(['鲸鲨','蝠鲼','绿海龟'][id],51,535);
       c.font='italic 27px Georgia,serif';c.fillText(['Rhincodon typus','Mobula alfredi','Chelonia mydas'][id],305,533);
       c.font='32px "PingFang SC",sans-serif';
       c.fillText(['水面下，白点和浅纹像一张洒满星子的海图。','先看见两片翼尖，转弯时才看清长长的尾巴。','前鳍划过海草，背甲上的光斑也跟着游走。'][id],54,608);
       c.fillStyle=lagoon;c.fillText('0'+(id+1)+' / 03',810,531)
    }
    c.restore()
 }
 // Three suspended rays follow the shell ribs. The curved leading edge,
 // dorsal ridge and asymmetric wing tips catch light from the skylights.
 function shoal(s,g){
    const {H}=s;
    for(const [x,z,w,h,yaw,bank] of [[-.766,2.49,1.77,3.866,-.38,.15],[1.533,1.1,1.03,3.362,-.64,-.251],[-2.774,.738,.896,3.21,.096,.29]]){
       const pt=(u,v,f=0)=>{
          const k=abs(u),a=u*w,b=(.529-.719*k-.225*k*k-.834*v*(1-k*.98))*w;
          return [x+a*cos(yaw)+b*sin(yaw),H+h+w*(.123*sin(u*4.11)+bank*u+.101*sin(PI*v)*(1-k)+f),z-a*sin(yaw)+b*cos(yaw)]
       };
       for(let j=-12;j<12;j++)for(let i=0;i<5;i++){
          const u=j/12,r=(j+1)/12,v=i/5,l=(i+1)/5;
          g.face(pt(u,v),pt(r,v),pt(r,l),pt(u,l),i===0?copper:i===4?0x668e90:j%3?linen:0xe1dac3,i===0?brushed:plain)
       }
       g.pipe([pt(0,1),pt(0,1.31,.092),pt(.092,1.79,.056),pt(.068,2.1,-.131)],.016,copper,brushed,6,16);
       for(const dir of S){
          const p=pt(.414*dir,.382),u=p[0]/12.263,v=p[2]/8.367;
          const roof=H+4.153+1.559*cos(u*PI*.486)+.414*sin(u*PI)-.122*v+.198*v*v-.246;
          g.pole(p,[p[0],roof,p[2]],.007,gun,brushed,5);
          g.bulb(...p,.037,.029,.037,copper,brushed)
       }
    }
 }
 function boards(s,g){
    const {m,H}=s;
    for(let j=0;j<4;j++){
       const w=[.381,.407,.37,.409][j],h=[2.853,3.085,2.66,2.92][j],x=2.46+j*1.12;
       const dye=[0x297883,0xf0dcb4,0xbf6f4d,0x305469][j];
       const P=(t,a)=>{
          const r=pow(max(0,sin(PI*t)),.47)*(1+.104*sin(PI*t*2));
          return [x+w*cos(a)*r,H+.262+h*t,-6.058-.104*t+.067*sin(a)*r+.106*pow(t,8)]
       };
       for(let i=0;i<26;i++){
          const p=i/26,q=(i+1)/26;
          for(let k=0;k<16;k++){
             const a=TAU*k/16,r=TAU*(k+1)/16;
             const stripe=i===6+j||i===9+j||i===8+j;
             m.face(P(p,a),P(p,r),P(q,r),P(q,a),k===0||k===7||k===8||k===15?teak:stripe?(i===6+j?copper:linen):dye,plain)
          }
       }
       // A curved centre fin and two small side bites let into the glassed hull.
       for(let k of [-1,0,1]){
          const a=PI/2+.465*k,b=P(k?.23:.139,a),r=k?.141:.217;
          const part=(i,d)=>[b[0]+d,b[1]+r*(.85*i-.245*(1-i)**2),b[2]+r*(1-i)];
          for(let i=0;i<7;i++){
             const p=i/7,q=(i+1)/7;
             const y=t=>part(t,0)[1]-.092*sin(t*PI);
             for(const dir of S){
                const A=part(p,.012*dir),B=part(q,.012*dir);
                g.face(A,B,[B[0],y(q)-.139*q,B[2]],[A[0],y(p)-.139*p,A[2]],gun,brushed)
             }
             g.face(part(p,.012),part(q,.012),part(q,-.012),part(p,-.012),copper,brushed)
          }
       }
       g.pipe([P(.045,PI/2),P(.33,PI/2),P(.68,PI/2),P(.94,PI/2)],.009,hardwood,oak,6,26);
       bodyAt(x,-6.142,.856,.612,H,H+h+.267,'cabinet');
       for(const k of S){
          const u=x+.411*k;
          m.pole([u,H+1.47,-6.452],[u,H+1.47,-5.924],.033,gun,brushed,9);
          g.pole([u,H+1.47,-6.266],[u,H+1.47,-5.902],.051,hardwood,oak,12)
       }
       g.disc(x,H+.251,-6.055,.105,.081,gun,plain,14)
    }
    m.panel(4.13,H+.116,-6.132,4.614,.232,.59,teak,oak)
 }
 function natureDesk(s,g){
    const x=5.756,z=2.494,{H,m}=s,h=H+1.132,a=-1.168;
    s.solid(x,z,2.466,.976,H,.873,teak,oak,'desk');
    m.panel(x,H+.924,z,2.554,.102,1.062,linen,stone,.048);
    for(let j=-13;j<14;j++)g.panel(x+.089*j,H+.463,z+.497,.044,.792,.044,sap,oak);
    for(const r of S){
       const u=x+r*.424;
       g.pole([u,H+.964,z-.294],[u,H+1.19,z-.294],.022,copper,brushed,9);
       g.pole([u,H+.965,z+.248],[u,H+.976,z+.248],.022,copper,brushed,9)
    }
    m.panel(x,h-.029,z,1.37,.861,.064,hardwood,oak,.026,[a,0,0]);
    g.panel(x,h+.002,z+.016,1.26,.81,.023,bone,wool,0,[a,0,0]);
    for(const r of S){
       g.panel(x+.66*r,h+.01,z+.014,.032,.852,.055,copper,brushed,0,[a,0,0]);
       g.panel(x,h+.166*r+.031,z-.389*r+.028,1.284,.029,.024,copper,brushed,0,[a,0,0])
    }
    const pages=[];
    for(let i=0;i<3;i++){
       const t=R8.signTexture(1000,670,(ctx,W,H)=>printReef(ctx,W,H,i,true),'鲸沙屿 · 浅滩手记 '+i);
       const page=R8.printOn(m.parent,t,x,h+.018,z+.024,1.175,.78725,0,false,a);
       page.visible=i===0;pages.push(page)
    }
    // The small front caption sits proud of the tambour.
    s.label(x,H+.515,z+.529,'浅滩手记','LAGOON FIELD NOTES',1.603);
    let index=0;
    s.use(x,z+1.219,'翻看浅滩手记',()=>{
       const turn=d=>{
          pages[index].visible=false;index=(index+d+3)%3;pages[index].visible=true
       };
       const session={kind:'isleFolio10',title:'浅滩手记',
          buttons:[['KeyA','上一页',()=>turn(-1)],['KeyD','下一页',()=>turn(1)],['Space','拍照',()=>Trips.snapshot('浅滩手记'),'main'],['KeyE','合上',()=>Trips.leave(true)]],
          tick(){Trips.status(['鲸鲨','蝠鲼','绿海龟'][index],(1+index)+' / 3　·　A 和 D 翻页')},
          lens(){Trips.gaze(s.eye(x,h+.903,z+.431),s.eye(x,h,z+.022),57)}
       };
       return Trips.begin(session)
    },1.561)
 }
 // Arrival-oriented map. Shore samples come from the same coast field
 // used by swimmers. Hall, piers, steps and the bridge use site metres.
 function chart(s,g){
    const {m,H}=s;
    const tex=R8.signTexture(1024,628,c=>{
       const blue='#104259',aqua='#128087',foam='#76c3ba',paper='#f5e8ca',brass='#df9555';
       const xy=(x,z)=>[512+12.2*x,238+12.2*z];
       c.fillStyle=paper;c.fillRect(0,0,1024,628);
       for(const [d,col] of [[.1,foam],[3.1,aqua],[11.7,'#18647a'],[20,blue]]){
          c.beginPath();c.moveTo(0,627);
          for(let u=0;u<=1024;u+=4){
             let lo=-25,hi=45;
             for(let j=0;j<10;j++){
                const h=(lo+hi)*.5,p=s.pt((u-512)/12.2,h);
                if(coast(p.x,p.z)<d)lo=h;else hi=h
             }
             c.lineTo(u,238+hi*12.2)
          }
          c.lineTo(1024,628);c.fillStyle=col;c.fill()
       }
       c.fillStyle=blue;c.font='600 46px "PingFang SC",sans-serif';c.fillText('鲸沙屿',38,67);
       c.font='italic 22px Georgia';c.fillText('BLUE BAY    /    10',38,102);
       c.textAlign='center';c.font='600 22px "PingFang SC",sans-serif';c.fillText('北',962,115);
       c.beginPath();c.moveTo(949,32);c.lineTo(962,84);c.lineTo(975,32);c.lineTo(962,44);c.fill();
       for(const [x,z,w,d] of [[0,0,22.94,15.67],[0,9.059,51.6,2.58],[-25.82,10.313,10.528,15.842],
          [25.46,18.064,16.56,20.228],[25.46,29.5,3.4,2.3],[0,19,4.93,17],[0,24.01,8.37,6.53]]){
          c.fillStyle=paper;c.fillRect(...xy(x-w/2,z-d/2),12.2*w,12.2*d);
          c.lineWidth=2;c.strokeStyle='#ad9666';c.strokeRect(...xy(x-w/2,z-d/2),12.2*w,12.2*d)
       }
       c.lineWidth=6;c.lineCap='round';c.strokeStyle=brass;c.beginPath();
       c.moveTo(...xy(0,26));c.lineTo(...xy(0,9));c.lineTo(...xy(-25.82,9));
       c.moveTo(...xy(0,9));c.lineTo(...xy(25.46,9));c.lineTo(...xy(25.46,14));c.stroke();
       c.font='600 28px "PingFang SC",sans-serif';c.fillStyle=blue;
       c.fillText('海岸装备',442,234);c.fillText('候潮客厅',582,234);
       c.fillText('救生亭',197,399);c.fillText('蓝湾水屋',823,470);
       c.fillStyle=paper;c.fillText('快艇码头',512,606);c.fillText('下海阶梯',651,565);
       c.beginPath();c.arc(...xy(0,26),9,0,TAU);c.fillStyle=brass;c.fill();
       c.font='italic 21px Georgia';c.fillStyle=paper;c.fillText('N  /  10',71,599)
    },'鲸沙屿 · 步行图');
    m.panel(0,H+1.822,-6.379,3.639,2.303,.159,hardwood,oak);
    R8.printOn(m.parent,tex,0,H+1.822,-6.29,3.514,2.155,0,false);
    for(const k of S){
       g.panel(k*1.771,H+1.822,-6.271,.021,2.194,.062,copper,brushed);
       g.panel(0,H+1.822+k*1.09,-6.271,3.577,.024,.062,copper,brushed)
    }
    s.use(0,-4.916,'看鲸沙屿步行图',()=>Trips.begin({
       kind:'isleMap10',title:'鲸沙屿 · 步行图',
       buttons:[['Space','拍照',()=>Trips.snapshot('鲸沙屿步行图')],['KeyE','返回',()=>Trips.leave(true)]],
       tick:()=>Trips.status('沿木桥向西去水屋，向东去救生亭。','空格拍照 · E 返回'),
       lens:()=>Trips.gaze(s.eye(0,H+1.822,-3.967),s.eye(0,H+1.822,-6.29),56)
    }),1.81)
 }
 function boardHall(s){
    const {m,H}=s,g=atelier(s,'蓝湾馆 · 翼影与海图',0,0,40);
    shoal(s,g);boards(s,g);natureDesk(s,g);chart(s,g);
    // A screened lounge to one side, an open fitting bay to the other.
    reeds(s,g,[[-2.48,-6.386],[-2.48,-3.561],[-2.206,-2.569],[-1.836,-1.894]],2.566);
    reeds(s,g,[[2.259,-4.807],[2.259,-2.971],[2.597,-2.169],[2.597,-.754]],1.618);
    for(const k of S){
       const x=4.88*k;
       m.panel(x,H+2.85,6.668,3.322,.762,.121,gun,brushed);
       for(const a of S){
          const u=(x+a*1.431)/12.263,v=6.674/8.367;
          const roof=H+4.153+1.559*cos(u*PI*.486)+.414*sin(u*PI)-.122*v+.198*v*v-.661;
          m.pole([x+a*1.431,H+3.156,6.668],[x+a*1.431,roof,6.668],.02,copper,brushed,7)
       }
       s.label(x,H+2.858,6.743,k>0?'候潮客厅':'海岸装备',k>0?'TIDE LOUNGE':'OCEAN KIT',2.813)
    }
    // A freestanding merchandising table. Every ticket and purchase uses
    // the actual catalogue and shopfront raycast, including spare stock.
    const x=-5.997,z=1.715;
    s.solid(x,z,3.174,1.086,H,.822,teak,oak,'cabinet');
    m.panel(x,H+.886,z,3.322,.128,1.182,linen,stone,.061);
    for(const k of S){
       for(let j=-16;j<=16;j++)g.panel(x+.093*j,H+.458,z+k*.547,.051,.693,.048,sap,oak);
       g.panel(x,H+.803,z+.576*k,3.12,.023,.022,linen,light);
       g.panel(x,H+.114,z+.558*k,3.147,.036,.048,copper,brushed)
    }
    const id='blueBaySwim10',keys=['towel','goggles','sunscreen','sun'];
    const goods=keys.map((key,j)=>({key,x:(j-1.5)*.792,y:.95,z:-.044,scale:1.018,tagZ:.38}));
    partial9.shopfront?.register({id,name:'鲸沙屿 · 浮潜用品',...s.pt(x,z),a:s.angle*rad,goods});
    const pick=s.use(x,z+1.357,'浮潜用品 · 选购',()=>{
       const k=clamp(Math.round((s.hub.x-P.x-x)/.792+1.5),0,3);
       return partial9.shopfront?.browse(id,keys[k])
    },2.057);
    pick.when=()=>abs(P.y-H)<.588&&s.hub.z-P.z>z+.51;
    s.pot(-8.825,1.781,H,.467);s.pot(8.68,3.027,H,.568);
    g.end()
 }
 function terraceBath(s,cx,cz,g){
    const {H,m}=s,x=cx+4.396,z=cz+7.996;
    reeds(s,g,[[cx+6.101,cz+5.922],[cx+6.317,cz+7.531],[cx+6.317,cz+8.897],[cx+5.907,cz+9.568]],2.035);
    m.disc(x,H+.054,z,.713,.108,gun,brushed,28);
    turned(m,x,H+.085,z,[[.52,0],[.706,0],[.779,.037],[.857,.157],[.976,.5],[.997,.611],
      [1,.656],[.988,.678],[.946,.681],[.927,.666],[.919,.627],[.908,.557],[.8,.205],[.729,.12],[.474,.086],[0,.086]],
      0xf4efe1,stone,1.278,.766);
    // Follow the ellipse with three chords, leaving room at the shoulders.
    for(const k of [-1,0,1])bodyAt(x+.848*k,z,.851,k?.996:1.498,H,H+.765,'seat');
    const metal=0xc6a475,v=z-.913;
    m.disc(x,H+.042,v,.146,.084,gun,brushed,20);
    m.pipe([[x,H+.048,v],[x,H+.881,v],[x,H+1.063,v],[x,H+1.104,v+.114],[x,H+1.104,v+.328],[x,H+1.026,v+.368]],.034,metal,brushed,12,34);
    g.disc(x,H+1.031,v+.368,.039,.045,gun,brushed,12);
    g.disc(x,H+.92,v,.046,.067,gun,brushed,14);
    g.pole([x,H+.92,v],[x-.139,H+.984,v],.017,metal,brushed,9);
    g.disc(x,H+.176,z,.064,.016,gun,brushed,18);
    for(let j=0;j<5;j++)g.panel(x+.447+j*.079,H+.795,z,.068,.065,1.516,teak,ipe,.009);
    for(const a of S)g.panel(x+.603,H+.835,z+.725*a,.416,.029,.046,copper,brushed);
    flacon(g,x+.593,H+.827,z-.374,.076,.207,lagoon);
    g.disc(x+.637,H+.836,z+.253,.137,.019,linen,stone,28);
    g.bulb(x+.637,H+.879,z+.253,.086,.041,.065,0xc6d8b6);
    // Water surface scales with the inner profile. The stream exists
    // only between the spout and the current level while filling.
    const ceramic=phong('露台浴缸 · 水面',0x65b6b7,119,0xbdd8de,{transparent:true,opacity:.633,depthWrite:false});
    const water=R8.draw(m.parent,new T.CircleGeometry(1,48).rotateX(-PI/2),ceramic,'浴缸水位',false);
    const stream=R8.draw(m.parent,new T.CylinderGeometry(.013,.019,1,9),ceramic,'浴缸 · 注水',false);
    let full=true,level=1;
    function set(){
       const h=.24+.422*level,r=.759+.151*level;
       water.position.set(x,H+h,z);water.scale.set(1.278*r,1,.766*r);
       water.visible=level>.001;
       const bottom=level>.001?h:.191;
       stream.visible=full&&level<1;
       stream.scale.y=1.016-bottom;stream.position.set(x,H+(1.016+bottom)/2,v+.368)
    }
    set();
    s.use(x-1.789,z-.507,()=>full?'露台浴缸 · 排水':'露台浴缸 · 注水',()=>{full=!full;set()},1.313);
    moving.push([s,(t,dt)=>{
       if(level===Number(full))return;
       level=clamp(level+(full?.146:-.212)*dt,0,1);set()
    }]);
    s.shade(x,z,3.715,2.414)
 }
 function villaCraft(s,cx,cz){
    const {H,b,m}=s,g=atelier(s,'水屋 · 浅海织物与陶器',cx,cz,34);
    const box=(x,y,z,w,h,d,c,mat=oak,r=0,rot=null)=>g.panel(cx+x,H+y,cz+z,w,h,d,c,mat,r,rot);
    // A return at the bed screens the pillows from the seaward door.
    // Leave both sides of the runner and the bathroom passage clear.
    reeds(s,g,[[cx+1.674,cz+2.587],[cx+2.264,cz+2.972],[cx+4.347,cz+2.972]],1.852);
    // A freestanding fabric return blocks just the bed from the salon.
    // A 1.40 m opening at the foot leaves the sea stair in clear view.
    const start=cz-1.361,end=cz+1.131,axis=cx+1.503,ll=end-start,mid=(start+end)*.5;
    bodyAt(axis,mid,.164,ll,H,H+1.972,'wall');
    m.panel(axis,H+.271,mid,.158,.542,ll,hardwood,oak,.014);
    m.panel(axis,H+.541,mid,.166,.033,ll,copper,brushed);
    for(let j=0;j<4;j++){
       const Z=start+ll*j/3;
       m.panel(axis,H+1.23,Z,.121,1.469,.073,teak,oak,.01);
       if(j===3)continue;
       const u=i=>Z+.05+(ll/3-.102)*i/16;
       for(let i=0;i<16;i++){
          const p=(k,v)=>[axis+.021*sin(PI*k*.62+.32*v+j),H+.584+v*1.281,u(k)];
          const shade=j===1?(i%2?0x749c98:0x8fb2a8):(i%2?0xe6d6b6:0xf1e1c6);
          m.face(p(i,0),p(i+1,0),p(i+1,1),p(i,1),shade,wool)
       }
       for(const k of [-1,1]){
          const side=axis+k*.042;
          for(let v of [.737,.774,1.724])g.panel(side,H+v,Z+ll/6,.012,.013,ll/3-.093,copper,brushed);
          const points=[];
          for(let i=0;i<=12;i++){
             const u=i/12;
             points.push([side,H+1.08+.134*sin(PI*(1.3*u+j*.743))+.36*j*.38,Z+.044+u*(ll/3-.091)])
          }
          g.pipe(points,.011,j===1?linen:teak,oak,5,14)
       }
    }
    m.panel(axis,H+1.927,mid,.152,.093,ll+.073,teak,oak,.012);
    s.pot(cx+4.939,cz+3.401,H,.392);
    for(const a of S){
       for(let k=0;k<3;k++){
          const x=4.155+a*(.075+.125*k);
          const h=[.174,.221,.158][k],v=cz-4.853;
          flacon(g,cx+x,H+.914,v,.054,h,[0xb77b42,0x78a9a1,linen][k]);
          g.disc(cx+x,H+.934+h,v,.021,.059,copper,brushed,10);
          g.pole([cx+x,H+.962+h,v],[cx+x+.041,H+.962+h,v+.047],.011,gun,brushed,7)
       }
       const x=3.397+1.381*a;
       box(x,.511,-1.791,.387,.048,.292,hardwood,oak,.019);
       flacon(g,cx+x,H+.535,cz-1.793,.082,.16,a>0?lagoon:linen);
       // Small hand-sewn hem bands turn down over the sides of the throw.
       box(3.231+a*1.24,.735,-.17,.012,.124,.636,indigo,wool);
       for(let k=0;k<4;k++){
          box(3.231,.835,-.17+a*(.285-.022*k),2.36,.004,.012,k===1?copper:bone,wool);
       }
       for(let j=0;j<14;j++){
          const t=-.477+.044*j;
          g.pipe([[cx+3.231+a*1.24,H+.71,cz+t],[cx+3.231+a*1.256,H+.632,cz+t+.002],[cx+3.231+a*1.249,H+.592+hash(41,j)*.045,cz+t-.007]],.005,linen,wool,4,5)
       }
    }
    // Opaque matte print, recessed under the timber top rail.
    b.panel(cx-4.082,H+1.797,cz-5.332,2.797,1.309,.096,hardwood,oak);
    const textile=R8.signTexture(1000,451,(ctx,w,h)=>printReef(ctx,w,h,0,false),'鲸沙屿 · 星斑');
    R8.printOn(g.parent,textile,cx-4.082,H+1.797,cz-5.277,2.674,1.206,0,false);
    for(const k of S)box(-4.082+1.366*k,1.797,-5.271,.019,1.24,.026,copper,brushed);
    box(-4.082,2.485,-5.237,2.793,.065,.217,teak);
    box(-4.082,2.45,-5.171,2.615,.017,.043,linen,light);
    // A tall, narrow-necked vase with hand-cut palm fronds.
    const X=cx-3.029,Z=cz-4.938;
    flacon(g,X,H+.906,Z,.136,.315,lagoon);
    for(let j=0;j<5;j++){
       const a=TAU*j/5,L=.318+.206*hash(j,91);
       const p=(f,k=0)=>{
          const d=f*f*L,w=k*.102*sin(PI*f);
          return [X+d*cos(a)-w*sin(a),H+1.194+L*f*(1.72-.91*f)-abs(w)*.281,Z+d*sin(a)+w*cos(a)]
       };
       g.pipe([p(0),p(.25),p(.5),p(.75),p(1)],.006,hemp,oak,5,9);
       for(let i=2;i<9;i++)for(const k of S)g.face(p(i/9),p(i/9,k),p((i+1)/9,k),p((i+1)/9),k>0?0x4b7968:0x86a26f,plain)
    }
    // Sea-facing padded chaise and a turned pedestal tea table.
    const x=cx-6.111,z=cz+7.739;
    turned(g,x,H,z,[[.323,0],[.324,.029],[.236,.049],[.096,.359],[.133,.494],[.23,.531]],teak,oak);
    m.disc(x,H+.564,z,.476,.078,linen,stone,28);
    bodyAt(x,z,.872,.872,H,H+.606,'seat');
    flacon(g,x-.147,H+.603,z-.146,.087,.277,0x669b98);
    g.disc(x+.143,H+.641,z+.091,.089,.075,linen,plain,14);
    g.disc(x+.143,H+.683,z+.091,.074,.01,0x925232,plain,14);
    s.use(cx-3.517,cz+7.981,'躺椅上看海',s.rest(cx-4.757,cz+7.646,'水屋日光榻'),1.343);
    terraceBath(s,cx,cz,g);g.end()
 }
 // Open rescue school: shade for the bench, accessible throw line,
 // two spare rescue tubes and a perforated wet-storage shelf.
 function shoreSchool(s,x){
    const {m,H}=s,g=atelier(s,'救生亭 · 救援装备',x,7,32);
    reeds(s,g,[[x-3.74,4.75],[x-2.826,4.123],[x+2.39,4.123]],2.38);
    m.panel(x,H+1.913,4.228,2.813,.748,.141,gun,brushed);
    s.label(x,H+1.914,4.307,'救生亭','RESCUE SCHOOL',2.571,0,'#9c4e39');
    const u=x-2.542;
    s.solid(u,5.089,1.273,.753,H,.414,teak,ipe,'cabinet');
    for(let k=-5;k<=5;k++)g.panel(u+.109*k,H+.441,5.089,.082,.057,.783,sap,oak);
    g.pole([u,H+1.916,4.094],[u,H+1.916,4.652],.035,gun,brushed,12);
    g.pole([u,H+1.916,4.638],[u,H+2.025,4.638],.036,copper,brushed,12);
    g.hoop(u,H+1.539,4.494,.461,.102,0xe57336,plain,'z',36);
    const around=(a,r,v)=>[u+r*cos(a),H+1.539+r*sin(a),4.494+v];
    for(let j=0;j<4;j++){
       const a=PI*(.25+j*.5);
       for(let l=0;l<10;l++){
          const p=TAU*l/10,q=TAU*(l+1)/10;
          const point=(v,t)=>around(v,.461+.108*cos(t),.108*sin(t));
          g.face(point(a-.124,p),point(a+.124,p),point(a+.124,q),point(a-.124,q),linen,wool)
       }
       g.pipe([around(a,.553,.01),around(a+.196,.579,.01),around(a+.762,.647,.014),around(a+1.351,.587,0),around(a+PI*.5,.553,0)],.014,flax,wool,6,14)
    }
    for(let j=0;j<5;j++)g.hoop(u,H+.497+.035*j,5.101,.251+.024*sin(j),.019,flax,wool,'y',17);
    const X=x+3.369,Z=6.574;
    s.solid(X,Z,.78,3.683,H,.394,teak,ipe,'cabinet');
    for(const k of S){
       const z=Z+1.436*k;
       m.disc(X,H+1.109,z,.049,1.627,gun,brushed,11);
       bodyAt(X,z,.178,.178,H,H+1.944,'post')
    }
    for(let j=0;j<2;j++){
       const h=H+.796+j*.552;
       for(const a of S){
          const v=Z+a*1.277;
          m.pipe([[X,h-.136,Z+a*1.436],[X,h-.136,v],[X-.203,h-.136,v],[X-.315,h-.127,v],[X-.332,h-.047,v]],.025,copper,brushed,8,18)
       }
       const d=X-.196;
       g.pole([d,h,Z-1.344],[d,h,Z+1.344],.114,0xe69432,plain,16);
       for(const a of S){
          g.bulb(d,h,Z+1.344*a,.114,.113,.115,clay,plain);
          g.pole([d,h,Z+.994*a],[d,h,Z+1.128*a],.117,linen,wool,16);
          g.pipe([[d,h+.107,Z+.174*a],[d,h+.17,Z+.25*a],[d,h+.17,Z+.565*a],[d,h+.107,Z+.645*a]],.022,gun,brushed,6,11)
       }
    }
    g.end()
 }
 function waterRoom(s,cx,cz){
    const {m,b,far,H,solid,leg,slab,shade}=s;
    const outer=glassAt(s,cx,cz,6.25,5.72,5.54),p=coastRoof(s,cx,cz,outer);
    const block=(x,z,w,d,y,h,c,M=oak,kind='wall',r=0,g=m)=>solid(cx+x,cz+z,w,d,H+y,h,c,M,kind,r,g);
    const panel=(x,y,z,w,h,d,c,M=oak,r=0,rot=null)=>b.panel(cx+x,H+y,cz+z,w,h,d,c,M,r,rot);
    const stoneEdge=0xd5cfbe,ashWood=0xb59572;
    slab(cx,cz,16.56,20.228,H,ipe,0xb9a083);
    // Pile centre lines line up with the roof bents. Open approach from
    // the west jetty at z=9.059, clear doorway through to the tidal steps.
    for(let a of S){
       for(let v of [-8.81,-5.57,-1.38,5.57,8.81])leg(cx+6.08*a,cz+v,H-.191,.376);
       for(let v of [-5.57,5.57])leg(cx+2.21*a,cz+v,H-.198,.346);
       far.panel(cx+6.08*a,H-.353,cz,.405,.343,19.913,hardwood,ipe);
       m.panel(cx+a*8.287,H-.146,cz,.093,.244,20.167,limestone,stone);
       m.panel(cx+a*8.243,H-.267,cz,.134,.066,20.117,gun,brushed);
       m.panel(cx,H-.159,cz+a*10.105,16.523,.237,.103,teak,ipe);
       for(let x of [a*2.21,a*6.08])for(let sign of S){
          const z=sign*5.57,top=p(x,z,sign,.722)[1]-H;
          bearing(s,cx+x,cz+z,top,.209);
          for(let k of S){
             if(k*a===1&&abs(x)>5)continue;
             const reach=x+1.094*k;
             timber(m,[cx+x,H+top-.718,cz+z],p(reach,z,sign,.722),.143,.174,teak);
             panel(x+.182*k,top-.519,z+sign*.106,.086,.115,.031,gun,brushed)
          }
       }
       const x=6.08*a,atJoint=-1.38;
       bearing(s,cx+x,cz+atJoint,p(x,atJoint,1,.698)[1]-H,.229);
       for(let k of S){
          const corner=k*5.57;
          const cross=p(x,corner,k,.729);
          timber(m,lower(cross,.684),p(x,corner-k*1.27,k,.721),.164,.164,teak);
          timber(m,p(x,atJoint,-1,1.357),p(x,atJoint+k*1.217,k,.688),.169,.162,teak)
       }
    }
    for(let v of [-8.798,-5.57,-1.38,5.57,8.861])far.panel(cx,H-.369,cz+v,16.294,.292,.269,hardwood,ipe);
    // Recessed bays; hide the bathing niche and the bed from the dock.
    // Glazed corners retain the sea outlook when seated on either side.
    for(let a of S){
       block(a*4.141,-5.57,3.879,.367,0,2.582,limestone,stone);
       screen(s,cx+a*4.137,cz+5.57,3.835,.034,2.684,0,outer);
       const x=6.08*a;
       block(x,-3.469,.379,4.189,0,2.733,stoneEdge,stone);
       block(x,1.496,.368,5.849,0,.384,limestone,stone);
       screen(s,cx+x,cz+1.496,5.849,.382,2.313,a*PI/2,outer,3);
       block(x,5.003,.378,1.144,0,2.727,limestone,stone);
       for(let j=0;j<6;j++)panel(x+a*.286,1.511,-3.642+.329*j,.149,2.611,.065,ashWood,oak);
       panel(x-a*.196,.063,-3.473,.047,.103,3.872,teak);
       panel(x-a*.196,.413,1.528,.117,.057,5.681,teak);
       panel(a*4.152,.071,-5.379,3.702,.11,.045,teak);
       // Perimeter high-level transoms close the space up to the sloping
       // beams. No false rectangular collider across an open doorway.
       for(let k of S){
          const v=5.57*k;
          for(let j=0;j<4;j++){
             const u=a*6.077*j/4,w=a*6.077*(j+1)/4;
             const lo=H+(k<0?2.571:2.692);
             const q=p(u,v,k,.714),r=p(w,v,k,.714);
             m.face([q[0],lo,q[2]],[r[0],lo,r[2]],r,q,ashWood,oak);
             railBody([q[0],q[2]],[r[0],r[2]],.135,lo,max(q[1],r[1]),'wall')
          }
          for(let j=0;j<2;j++){
             const u=L(-1.38,v,j*.5),w=L(-1.38,v,(j+1)*.5);
             const q=p(x,u,k,.695),r=p(x,w,k,.695);
             m.face([q[0],H+2.68,q[2]],[r[0],H+2.68,r[2]],r,q,k<0?ashWood:0x719cb3,k<0?oak:outer);
             timber(b,[q[0],H+2.68,q[2]],q,.083,.096,teak);
             railBody([q[0],q[2]],[r[0],r[2]],.156,H+2.676,max(q[1],r[1]),'wall')
          }
          if(a>0)m.panel(cx,H+(k<0?2.562:2.683),cz+v,12.231,.159,.223,hardwood,oak)
       }
       // Sliding doors stack on the reveals. The centre 3.85 m is open.
       for(let k of S){
          panel(a*2.226,1.326,5.57+k*.151,.078,2.613,.051,gun,brushed);
          panel(a*2.608,1.167,5.57+k*.147,.034,.478,.045,copper,brushed);
          if(a>0)panel(0,.009,k*5.57,4.389,.017,.157,ash,brushed)
       }
       for(let j=0;j<14;j++){
          const u=a*(4.921+.064*j),v=5.171+.067*(j%2);
          b.face([cx+u,H+.064,cz+v],[cx+u+a*.064,H+.096,cz+5.238-.067*(j%2)],
            [cx+u+a*.064,H+2.698,cz+5.238-.067*(j%2)],[cx+u,H+2.698,cz+v],j%2?linen:bone,wool)
       }
       panel(a*4.14,2.727,5.124,3.675,.121,.181,ashWood);
       panel(a*4.14,2.675,5.026,3.412,.021,.024,linen,light)
    }
    // High vent between two independent glued-laminated beams.
    for(let x of [-4.1,-2.13,0,2.13,4.1]){
       timber(m,p(x,-1.38,-1,.582),p(x,-1.38,1,.49),.146,.132,teak)
    }
    // The bathroom opens sideways behind a full-height headboard. Mirror,
    // stone bowl, folded towels, reeded glass, undercut light shelf.
    block(3.906,-2.584,4.153,.259,0,2.386,ashWood,oak);
    block(4.152,-4.973,3.319,.735,.238,.594,teak,oak,'seat');
    panel(4.152,.866,-4.973,3.388,.096,.836,linen,stone,.036);
    panel(4.198,1.71,-5.328,2.766,1.376,.091,gun,brushed);
    panel(4.198,1.71,-5.272,2.654,1.244,.044,0xb0c4c9,brushed);
    panel(4.198,2.448,-5.229,2.849,.074,.235,teak);
    panel(4.198,2.399,-5.134,2.605,.033,.041,linen,light);
    for(let k of S){
       let x=cx+4.148+k*.677;
       turned(b,x,H+.914,cz-4.943,[[.09,0],[.147,.011],[.215,.063],[.248,.136],[.248,.162],[.223,.162],[.189,.089],[.137,.046],[.026,.023],[0,.023]],linen,plain);
       b.disc(x,H+.944,cz-4.943,.035,.013,gun,brushed,14);
       b.pipe([[x,H+.901,cz-5.222],[x,H+1.327,cz-5.222],[x,H+1.342,cz-4.97],[x,H+1.284,cz-4.97]],.023,ash,brushed,7,13);
       for(let j=0;j<3;j++)panel(4.156+k*1.287,.964+.083*j,-4.91,.521,.082,.415,j===2?lagoon:linen,wool,.031)
    }
    block(2.029,-5.034,.102,.798,0,2.266,0x95baba,R8.softGlass,'glass');
    for(let j=0;j<5;j++)panel(2.029,1.141,-5.329+.142*j,.138,2.25,.035,teak);
    // Cyan washed linen, dimmed cove, tapered tables, and a reading light.
    s.bed(cx+3.231,cz-.943);s.bench(cx-3.494,cz-.431,'水屋茶席');
    s.pot(cx-3.108,cz+4.447);
    trimRug(s,cx+3.304,cz-.373,4.376,4.223,0xb9c8c4);
    trimRug(s,cx-3.453,cz+.673,4.04,3.535,0x8ba4aa);
    panel(3.483,1.113,-2.371,3.348,1.163,.209,0xd5c9ad,wool,.097);
    panel(3.79,1.856,-2.332,3.814,.081,.223,teak);
    panel(3.739,1.797,-2.309,3.553,.028,.078,linen,light);
    for(let j=0;j<19;j++)panel(5.111+j*.039,1.224,-2.381,.023,2.213,.166,teak);
    panel(2.759,.97,-1.617,.623,.373,.235,lagoon,wool,.093,[-.267,.198,-.082]);
    panel(3.543,.973,-1.671,.694,.334,.237,limestone,wool,.094,[-.193,-.088,.114]);
    for(let a of S){
       const x=3.397+1.381*a;
       block(x,-1.846,.597,.636,0,.41,teak,oak,'seat');
       panel(x,.447,-1.848,.649,.08,.666,linen,stone,.031);
       const hook=p(x,-1.38,-1,.684);
       b.pole(hook,[cx+x,hook[1],cz-1.832],.027,copper,brushed,8);
       pendant(s,cx+x,cz-1.832,hook[1]-H,hook[1]-H-1.317,.212)
    }
    const tx=cx-3.774,tz=cz+1.784;
    m.disc(tx,H+.196,tz,.362,.392,hardwood,oak,20);
    m.disc(tx,H+.439,tz,.589,.093,linen,stone,28);
    bodyAt(tx,tz,1.059,1.059,H,H+.483,'seat');teaSet(s,tx,tz,.487);
    panel(-4.297,.784,-.437,.422,.422,.209,0xbf8561,wool,.084,[-.191,.179,.126]);
    block(-4.118,-4.981,3.316,.758,.141,.688,teak,oak,'desk');
    panel(-4.118,.859,-4.981,3.482,.093,.821,linen,stone,.036);
    for(let j=0;j<3;j++)panel(-4.841+j*.051,.962+.106*j,-4.873,.711,.103,.462,j===1?lagoon:bone,wool,.041);
    villaCraft(s,cx,cz);
    // A low reading chaise kept off the route to the stairs.
    block(-4.757,7.742,1.412,2.614,.028,.246,teak,ipe,'seat');
    panel(-4.757,.357,7.741,1.414,.173,2.621,linen,wool,.081);
    panel(-4.757,.554,6.912,1.41,.133,.932,linen,wool,.065,[.373,0,0]);
    panel(-4.757,.714,6.831,.877,.21,.398,lagoon,wool,.087,[.342,0,0]);
    panel(-4.757,.452,8.416,1.424,.043,.566,0xa9beb9,wool,.012);
    shade(cx-4.757,cz+7.742,2.21,3.162);

    panel(4.152,.151,-4.973,3.038,.239,.554,gun,brushed);
    panel(-4.118,.082,-4.981,2.971,.149,.528,gun,brushed);
    panel(-4.118,.594,-4.598,3.311,.016,.017,gun,brushed);
    for(let a of S){
       panel(-4.118+.741*a,.557,-4.565,.268,.034,.054,copper,brushed);
       panel(3.397+1.381*a,.229,-1.523,.297,.023,.042,gun,brushed)
    }
    // A split stringer and handrail follow each actual tread height.
    for(let a of S){
       const x=cx+a*1.731;
       timber(m,[x,H-.205,cz+9.711],[x,H-1.997,cz+12.644],.184,.213,hardwood,ipe);
       const start=[x,H+.993,27.875],end=[x,H-.711,30.489];
       m.pole(start,end,.052,ash,brushed,14);
       m.pipe([start,[x,H+.991,27.792],[x,H+.907,27.744],[x,H,27.744]],.052,ash,brushed,10,20);
       m.disc(x,H+.033,27.744,.094,.064,gun,brushed,14);
       m.pipe([end,[x,H-.768,30.547],[x,H-.843,30.512],[x,H-.902,30.345]],.052,ash,brushed,10,14);
       railBody([x,27.833],[x,30.627],.105,H-1.932,H+.989,'rail');
       for(let j of [0,3,6]){
          const v=28.329+j*.336,t=(v-27.875)/2.614;
          m.pole([x,H-.237-j*.245,v],[x,L(start[1],end[1],t),v],.041,ash,brushed,12)
       }
       for(let j=0;j<7;j++){
          const v=28.329+j*.336,y=H-(j+1)*.245;
          b.panel(cx+1.083*a,y+.007,v+.137,.874,.013,.043,limestone,plain)
       }
    }
 }
 function make(n,name,story,X,landingZ,dir,L0,y,tint){
   const angle=dir===1?180:0,A=angle*rad,c=-dir,Z=landingZ+dir*L0;
   setFrame(X,Z,angle);
   const zone=group(name,root,X,0,Z,A);
   const mid=visibility(group('外廊与陈设',zone),X,6,Z,221);
   const near=visibility(group('工艺和软装',zone),X,5,Z,92);
   const far=model(zone),m=model(mid),b=model(near,false);
   const pt=(x,z,h=y)=>({x:X+c*x,y:h,z:Z+c*z});
   const eye=(x,h,z)=>new V(X+c*x,h,Z+c*z);
   const s={n,id:'islet'+n,name,story,angle,yaw:-A,L:L0,zone,actions:[],walk:[],piles:[],trees:0,hue:tint,
    hub:pt(0,0),entry:pt(0,10.496),landing:pt(0,L0,.62),berth:pt(0,L0+7,0),approach:pt(0,L0+29,0)};
   sites.push(s);byIndex[n]=s;
   const ground=(x,z)=>groundY(X+c*x,Z+c*z);
   function slab(x,z,w,d,top=y,mat=ipe,col=tan,depth=.284){
     bodyAt(x,z,w,d,top-depth,top,'slab');
     far.panel(x,top-depth*.5,z,w,depth,d,col,mat)
   }
   function solid(x,z,w,d,lo,h,col,mat=oak,type='wall',r=0,use=m){
     bodyAt(x,z,w,d,lo,lo+h,type);
     use.panel(x,lo+h/2,z,w,h,d,col,mat,r)
   }
   function glow(x,h,z,brightness=.58){
      const p=pt(x,z,h);
      Skyline9.lamp(p.x,h,p.z,brightness,.246,.944);recorded.accents.push([p.x,h,p.z,4.016,brightness]);beacons.push(new V(p.x,h,p.z))
   }
   function shade(x,z,w,d,h=y){
      const p=pt(x,z,h);
      pads.push(new T.Matrix4().makeScale(w,1,d).setPosition(p.x,h+.016,p.z))
   }
   function label(x,h,z,title,en,width,a=0,col='#234942'){
     return R8.plaque(mid,x,h,z,title,en,width,a,{bg:col,ink:'#fff6e9',rim:'#dec396'})
   }
   function use(x,z,label,fn,r=1.979,h=y){
      const p=pt(x,z,h);
      const q=R8.action(p.x,h,p.z,r,label,fn,()=>abs(P.y-h)<.588,.751);s.actions.push(q);return q
   }
   function lamp(x,z,h=y,size=1.042){
      const a=h+size;
      solid(x,z,.137,.137,h,size,coal,brushed,'post');
      m.panel(x,a-.119,z,.269,.359,.269,cream,light);
      b.panel(x,a+.091,z,.399,.066,.399,spruce,brushed);
      b.panel(x,a-.318,z,.363,.062,.363,copper,brushed);
      glow(x,a-.132,z,.425)
   }
   function leg(x,z,top=y,d=.239,head=false){
      const foot=min(ground(x,z)-.157,top-.26);
      if(foot>=0||top<.12)return solid(x,z,d,d,foot,top-foot,walnut,ipe,'post',0,far);
      const r=.5*d;
      bodyAt(x,z,d,d,foot,top,'post');
      far.disc(x,(foot+top)*.5,z,r,top-foot,teak,pierFinish10(),14);
      s.piles.push({...pt(x,z),r,head});
      if(top>1.1){
         m.disc(x,top-.159,z,r+.014,.093,gun,brushed,14);
         b.disc(x,top-.115,z,r+.016,.014,copper,brushed,14)
      }
   }
   function fence(x,z,u,v,h=y){
      railBody([x,z],[u,v],.079,h,h+1.067);
      const n=Math.ceil(hypot(x-u,z-v)/2.92);
      for(let i=0;i<=n;i++){
        const X=L(x,u,i/n),Z=L(z,v,i/n);
        m.panel(X,h+.55,Z,.098,1.101,.098,walnut,ipe)
      }
      m.pole([x,h+1.065,z],[u,h+1.065,v],.056,tan,oak,7);
      for(let t of [.33,.57,.822])b.pole([x,h+t,z],[u,h+t,v],.012,ash,brushed,4)
   }
   function track(x,z,u,v,w=2.991,mat=stone,col=0xd6d2ba){
      const d=hypot(x-u,z-v),a=Math.atan2(u-x,v-z);
      const h=y-.013;
      far.panel((x+u)*.5,h-.104,(z+v)*.5,w,.208,d+.31,col,mat,0,[0,a,0]);
      bodyAt((x+u)*.5,(z+v)*.5,w,d+.3,h-.208,h,'slab',a/rad);
      s.walk.push([pt(x,z,h),pt(u,v,h)])
   }
   function tentRest(x,z,label,ax=0,bed=false,h=y){
      const dest=pt(x,z,h),angle=PI-A+ax;
      return ()=>{
        let photo=false;
        const shift=state.seat?.402:-.402,seat=pt(x+shift*cos(ax),z+shift*sin(ax),h+.062);
        const s0={kind:'isleSeat10',title:'休息',pad:true,buttons:[
          ['KeyE','起身',()=>Trips.leave(true)],['KeyC','换视角',()=>{photo=!photo;optics.reset()}],
          ['KeyR','补水',()=>Life9.service('refill')],['Space','拍照',()=>Trips.snapshot(label),'main']]};
        s0.tick=(dt,j)=>{
          const o=s0.origin,t=R8.smooth(0,.46,s0.t);
          s0.pan=clamp(s0.pan+dt*j.h,-PI,PI);s0.tilt=clamp(s0.tilt+dt*j.v,-.744,.854);
          P.x=L(o.x,seat.x,t);P.z=L(o.z,seat.z,t);P.y=L(o.y,seat.y,t);
          P.yaw=o.yaw+shortAngle(angle-o.yaw)*t+s0.pan;P.pitch=-.077+s0.tilt;
          Trips.status(label,'拖动环顾　·　C 换视角　·　空格拍照')
        };
        s0.lens=()=>photo?Trips.gaze(eye(x+(ax?-.971*Math.sign(ax):1.863),h+1.916,z+2.172),eye(x,h+1,z),57):
          Trips.camera(P.x,P.y+1.237,P.z,P.yaw,P.pitch,67);
        s0.cast=t=>{
           if(!photo)return;
           const avatar=partnerModels[state.seat];
           avatar.root.visible=true;avatar.root.position.set(P.x,P.y,P.z);avatar.root.rotation.y=A-ax;avatar.pose(t,0,false,'休息')
        };
        s0.free=()=>{partnerModels[state.seat].root.visible=false};
        Trips.begin(s0)
      }
   }
   function bench(x,z,title,h=y){
      solid(x,z,2.717,.876,h+.112,.326,teak,oak,'seat');
      b.panel(x,h+.066,z,2.428,.132,.669,gun,brushed);
      for(let k of S)b.panel(x+k*1.313,h+.582,z,.093,.249,.837,teak,oak);
      m.panel(x,h+.742,z-.369,2.725,.62,.108,tan,oak);
      for(let i of [-1,0,1]){
        b.panel(x+i*.881,h+.501,z+.04,.862,.142,.719,cream,wool,.066);
        b.panel(x+i*.881,h+.793,z-.221,.848,.548,.196,i===0?bone:n===10?lagoon:tint,wool,.081,[-.18,.037*i,.052*i])
      }
      shade(x,z,3.904,1.92,h);
      use(x,z+1.049,title,tentRest(x,z+.08,title,0,false,h),1.386,h)
   }
   function bed(x,z,h=y,cut=-1){
     solid(x,z,2.384,2.673,h+.076,.337,teak,oak,'seat');
     b.panel(x,h+.06,z,2.096,.12,2.444,gun,brushed);
     b.panel(x,h+.134,z+1.336,2.236,.032,.022,linen,light);
     m.panel(x,h+.529,z,2.386,.309,2.635,bone,wool,.11);
     m.panel(x,h+.687,z+.281,2.436,.127,2.151,cream,wool,.062);
     b.panel(x,h+.776,z+.771,2.479,.114,.704,cut<0?tint:cabins1042[cut][2],wool,.051);
     for(let q of S)b.panel(x+q*.562,h+.797,z-.916,1.044,.338,.667,cream,wool,.145,[-.178,0,.037*q]);
     if(n===9){
        m.panel(x,h+1.002,z-1.392,2.742,1.484,.158,teak,oak);
        for(let a of S){
           solid(x+a*1.611,z-.973,.508,.581,h,.421,teak,oak,'seat');
           b.panel(x+a*1.611,h+.461,z-.973,.539,.097,.601,limestone,stone,.038);
           b.disc(x+a*1.611,h+.627,z-.973,.107,.241,linen,light,12);
           b.disc(x+a*1.611,h+.773,z-.973,.158,.046,copper,brushed,12);
           const u=x+a*2.853;
           m.panel(u,h+.644,z-1.214,.058,1.193,2.586,cabins1042[cut][3],wool);
           bodyAt(u,z-1.214,.081,2.586,h,h+1.245,'wall')
        }
     }
     shade(x,z,3.41,3.838,h);
     use(x,z+1.911,'坐在床沿看海',tentRest(x,z+.99,'海风小憩',0,true,h),1.444,h)
   }
   function pot(x,z,h=y,r=.483){
      nursery.pot(x,h,z,r,x>0?'palm':'fig');
      bodyAt(x,z,r*1.86,r*1.86,h,h+1.822*r,'planter');shade(x,z,4*r,4*r,h)
   }
   function tree(x,z,k){
      const u=X+c*x,v=Z+c*z,h=groundY(u,v);
      if(h<1.179)return;
      const scale=5.536+5.134*hash(k,271+n),r=scale*(.314+.109*hash(k,32));
      Canopy10.plant(foliage.add,Canopy10.frame,u,h-.119,v,scale,r,.84+.217*hash(k,73),k*2.443,
        color(n===11?0xc8dd8c:n===9?0x9cb997:0xe1e9bd,.846),color(0xdbccb5,.792),k%4,25,102,574);
      bodyAt(x,z,.061*scale,.057*scale,h-.12,h+.673*scale,'trunk');
      canopyAt(u,v,r*1.05,h+scale*.44,h+scale*1.079);
      shade(x,z,r*2.247,r*2.098,h);
      for(let j=0;j<3;j++){
         const q=k+j*TAU/3,u0=u+cos(q)*.72,v0=v+sin(q)*.728;
         const a=new T.Matrix4().makeRotationY(q).scale(new V(.84,.846,.88)).setPosition(u0,groundY(u0,v0)-.026,v0);
         foliage.add(archipelagoPlants.shrubs[(k+j)%6],archipelagoPlants.shrub,a,0xf2ecc4,0,58,false)
      }
      s.trees++
   }
   function shop(x,z,title,subtitle,id,keys,service,w=3.628){
      solid(x,z,w,.827,y,.981,tint,oak,'cabinet');
      m.panel(x,y+1.04,z,w+.09,.119,.943,bone,stone);
      label(x,y+.641,z+.424,title,subtitle,w*.583);
      const pitch=(w-.135)/keys.length;
      const goods=keys.map((key,i)=>({key,x:(i-(keys.length-1)/2)*pitch,y:1.04+.119/2,z:-.043,scale:.932,tagZ:.356}));
      // The narrow stock shelves carry smaller repeats of the tagged goods.
      for(let j=0;j<3;j++){
        const h=.857+j*.741;
        m.panel(x,y+h,z-1.337,w,.061,.419,tan,oak);
        b.panel(x,y+h-.037,z-1.154,w-.114,.018,.039,cream,light);
        for(let i=0;i<3;i++)goods.push({key:keys[(i+j)%keys.length],x:(i-1)*pitch*1.5,
           y:h+.061/2,z:-1.337,scale:.61,label:false})
      }
      bodyAt(x,z-1.337,w,.511,y,y+2.784,'cabinet');
      for(let a of S)m.panel(x+a*(w-.054)*.5,y+1.387,z-1.354,.075,2.775,.459,teak,oak);
      m.panel(x,y+1.387,z-1.594,w,2.773,.086,0x8f8068,oak);
      m.panel(x,y+2.812,z-1.351,w+.09,.119,.536,teak,oak);
      b.panel(x,y+2.747,z-1.124,w-.176,.027,.046,linen,light);
      partial9.shopfront?.register({id,name:title,...pt(x,z),a:A,goods});
      const browse=use(x,z+1.336,title+' · 选购',()=>{
         const offset=c*(P.x-X)-x;
         const nearest=clamp(Math.round(offset/pitch+(keys.length-1)/2),0,keys.length-1);
         return partial9.shopfront?.browse(id,keys[nearest])
      },w*.5+.474);
      browse.when=()=>abs(P.y-y)<.588&&c*(P.z-Z)>z+.421&&c*(P.z-Z)<z+2.649;
      if(service){
         const [text,code]=service;
         const side=use(x+w*.5+.432,z+.663,text,()=>Life9.open('service',code),1.066);
         side.when=()=>abs(P.y-y)<.588&&c*(P.x-X)>x+w*.5-.072&&c*(P.z-Z)>z+.19
      }
   }
   function dock(){
      const f=L0;
      slab(0,f-1.989,8.373,6.526,.62,ipe,0xae8a61);
      for(let k of S){
         for(let j=0;j<3;j++)slab(k*(4.381+j*.531),f-1.467,.55,2.729,.478-j*.17,ipe,tan,.151);
         for(let q of [.514,-4.537]){
            leg(k*3.662,f+q,1.041,.276,q>0);
            m.disc(k*3.662,.991,f+q,.15,.092,gun,brushed,18);
            b.disc(k*3.662,1.032,f+q,.154,.023,copper,brushed,18);
            b.disc(k*3.662,1.086,f+q,.145,.117,cream,light,9);
            glow(k*3.662,1.121,f+q)
         }
      }
      // Rebated apron, reveal and chamfered rubbing blocks at the
      // landing. All fasteners stay on the water side of the fascia.
      const lip=f+1.274;
      m.panel(0,.461,lip+.036,8.332,.273,.084,teak,ipe);
      b.panel(0,.582,lip+.084,8.271,.022,.022,flax,brushed);
      b.panel(0,.364,lip+.082,8.288,.054,.033,gun,brushed);
      for(let k of S)for(let j=0;j<2;j++){
         const x=k*(1.233+2.498*j);
         b.panel(x,.393,lip+.127,.174,.402,.117,gun,plain,.042);
         for(let t of [.266,.499])b.pole([x,t,lip+.171],[x,t,lip+.197],.019,ash,brushed,9)
      }
      for(let j=0;j<7;j++){
        const h=L(.62,y,(j+1)/7);
        slab(0,f-5.53-.637*j,4.93,.666,h,ipe,j%2?tan:0xb6936e);
        b.panel(0,h+.011,f-5.241-.637*j,4.84,.019,.058,flax,brushed)
      }
      const start=f-9.686,end=8.474,d=start-end;
      // Butt the boards against one another. Keep the joint within
      // the exact original slab union instead of double drawing it.
      const pier=11.4265,apron=n===9?7.185:n===10?7.835:7.3065;
      slab(0,(start+.0415+pier)*.5,5.339,start+.0415-pier);
      for(let side of S){
         far.panel(side*2.264,y-.332,(start+pier)*.5,.266,.256,start-pier,hardwood,ipe);
         for(let j=pier+.861;j<start;j+=4.68){
            leg(2.202*side,j,y-.244,.276);
            if(side>0)m.panel(0,y-.449,j,4.945,.216,.239,hardwood,ipe)
         }
      }
      for(let k of S){
         if(d>5)fence(k*2.573,n===10?end+1.609:19.347,k*2.573,start-.102);
         for(let i=end+3.572;i<start;i+=8.99){
            lamp(k*2.383,i,y,.927);
            // Use the existing bent under the lamp when both centres coincide.
            if(!s.piles.some(p=>hypot(p.x-X-c*k*2.384,p.z-Z-c*i)<.53))leg(k*2.384,i,y)
         }
      }
      slab(0,(apron+pier)*.5,17.71,pier-apron);
      for(let x of [-7.928,-3.822,3.822,7.928]){
         leg(x,10.782,y-.187,.279)
      }
      m.panel(0,y-.349,10.782,17.282,.26,.288,teak,ipe);
      for(let k of S)lamp(k*6.273,10.441);
      label(0,y+3.262,7.557,name,story,2.868,0,n===10?'#344b5a':'#324743');
      for(let j of S){
         solid(j*2.239,7.411,.209,.237,y,3.737,teak,oak,'post');
         b.panel(j*2.239,y+.221,7.411,.242,.442,.268,gun,brushed);
         b.panel(j*2.239,y+3.539,7.411,.24,.073,.251,copper,brushed)
      }
      m.panel(0,y+3.731,7.416,4.998,.209,.337,teak,oak);
      m.panel(0,y+3.258,7.42,2.991,.807,.201,gun,brushed);
      b.panel(0,y+3.685,7.586,4.673,.023,.032,linen,light)
   }
   dock();
   return Object.assign(s,{pt,eye,m,b,far,H:y,n,glow,shade,solid,leg,slab,use,lamp,label,track,
     bench,bed,pot,tree,fence,ground,shop,rest:tentRest,end(){far.end();m.end();b.end()}})
 }
 function menu(s){
    return ()=>Trips.pick(s.name+' · '+s.story,s.note,[
      ['开始体验',s.play,()=>s.start(),true],
      ['前往主馆','到门前自由参观。',()=>warpTo(s.id)],
      ['去码头','回到登船栈桥边。',()=>{
         const a=s.landing,p=safeSite(a.x,a.z,a.y,false,1.721,state.peer);
         if(p){place(p.x,p.z,s.yaw,0,p.y);optics.reset()}
      }]
    ])
 }
 // Matching switch distance with the wall batch. Only large opaque masses
 // and backed panes survive in the distant silhouette; doors stay cut out.
 function horizonShell(s){
    const {H,hub,zone,n}=s;
    const o=visibility(group('远景围护',zone),hub.x,6,hub.z,946,221),lo=model(o,false);
    function skin(x,z,w,d,h,front,tone){
       const top=H+h;
       for(let k of S){
          const a=x+w*k,q=x+front*k;
          lo.face([a,H,z-d],[a,top,z-d],[a,top,z+d],[a,H,z+d],tone);
          lo.face([a,H,z+d],[a,top,z+d],[q,top,z+d],[q,H,z+d],0x6d899c);
          lo.face([a,H,z-d],[a,top,z-d],[q,top,z-d],[q,H,z-d],limestone)
       }
    }
    if(n===10){
       skin(25.46,18.064,6.073,5.57,3.113,2.11,0x7790a1);
       lo.panel(0,H+1.74,-6.633,20.707,3.48,.269,limestone);
       for(let k of S)lo.panel(10.369*k,H+1.65,0,.146,3.309,13.334,0x6d8c97)
    }else{
       const W=n===9?8.778:10.82,D=n===9?6.826:6.61,h=n===9?2.977:4.764;
       skin(0,0,W,D,h,2.16,n===9?0x687d83:limestone);
       for(let k of S){
          const a=[-W,H+h,D*k],q=[W,H+h,D*k],v=[0,H+(n===9?10.937:8.379),D*k];
          lo.face(a,q,v,v,k<0?teak:n===9?0x517182:0x5e7369)
       }
    }
    lo.end()
 }
 function register(s){
   const p=s.entry;
   Trips.point(s.id,s.name+' · '+s.story,p.x,p.y,p.z,s.yaw,-.027,s.note,4.61);
   Trips.shortcuts[s.id]=menu(s);
   s.use(0,10.33,'查看'+s.name+'导览',menu(s),2.381);
   horizonShell(s);s.end()
 }

 // An open timber nave with a stone hearth. The prow extends into a
 // separate canvas terrace; neither of the sleeping tents shares its shell.
 // Canvas interiors. The bed, public approach and seat camera never move.
 // Each field folio is painted only when its own page is in the frustum.
 const cabins1042=[
   ['晴山织房','RIDGE WEAVES',0x1c6073,0xe7a85e,'绕线从浅色起头。山背的阴影留到最后一梭。'],
   ['松针图志','FOREST NOTES',0x34564b,0xb6c593,'针叶沿一根细枝错落排开，树影从营帐的一面移到另一面。'],
   ['潮汐航路','SOUNDINGS',0x264965,0x89beb3,'站在低潮的礁岸回望，西边两道白线之间就是进港航道。'],
   ['余烬茶寮','EMBER TEA',0x823b35,0xd49a64,'把第一壶的热水留给茶杯，等壶壁上的水珠散去再注第二壶。']
 ];
 function cloth1042(k){
    const [name,en,C,A]=cabins1042[k],hex=v=>'#'+v.toString(16).padStart(6,'0');
    return R8.signTexture(640,406,(g,W,K)=>{
       const gold='#edce92',ivory='#f8eed1',deep=hex(C),pale=hex(A);
       const path=(color,fn,line=0)=>{g.fillStyle=g.strokeStyle=color;g.beginPath();fn();g.lineWidth=line||1;line?g.stroke():g.fill()};
       const disk=(x,y,r,c,w)=>path(c,()=>g.arc(x,y,r,0,TAU),w);
       const poly=(c,a,w)=>path(c,()=>a.forEach(([x,y])=>g.lineTo(x,y)),w);
       g.fillStyle=deep;g.fillRect(0,0,W,K);
       g.save();g.beginPath();g.rect(17,16,606,374);g.clip();
       if(k===1){
          disk(320,203,154,pale,1.8);disk(320,203,142,pale,1);
          for(let j=0;j<3;j++){
             g.save();g.translate(308,380);g.rotate([-.944,.18,.861][j]);
             let h=[229,326,241][j];
             for(let i=0;i<21;i++){
                let t=(i+1)/22,x=34*sin(t*2.3),y=-h*t,length=(j===1?112:82)*(.28+.78*sin(t*PI));
                for(let s of S)path(i%4===1?gold:ivory,()=>{
                   g.moveTo(x,y);g.quadraticCurveTo(x+s*length*.66,y-11,x+s*length,y-73);
                   g.quadraticCurveTo(x+s*length*.44,y-7,x,y+3)
                })
             }
             path(gold,()=>{for(let i=0;i<=24;i++)g.lineTo(34*sin(i/24*2.3),-h*i/24)},4.3);g.restore()
          }
       }else if(k===2){
          const shore=data.districts.small[9];
          const xx=shore.map(p=>p[0]),zz=shore.map(p=>p[1]);
          const X=.5*(min(...xx)+max(...xx)),Z=.5*(min(...zz)+max(...zz));
          const scale=min(490/(max(...xx)-min(...xx)),291/(max(...zz)-min(...zz)));
          for(let j=0;j<31;j++)poly('#f1edc638',[[j*21,0],[j*21,K]],.7);
          for(let j=0;j<20;j++)poly('#f1edc638',[[0,j*21],[W,j*21]],.7);
          for(let t of [1.365,1.247,1.157,1.076,1]){
             const line=shore.map(([x,z])=>[320+(x-X)*t*scale,197+(z-Z)*t*scale]);
             poly(t===1?pale:ivory,[...line,line[0]],t===1?0:1.1)
          }
          let x=320+(-450-X)*scale,y=197+(566-Z)*scale;
          g.setLineDash([9,6]);poly(gold,[[0,13],[x-63,y-39],[x,y]],4);g.setLineDash([]);
          disk(x,y,10,'#a44831');disk(x,y,5,ivory);
          disk(92,312,48,ivory,1);for(let j=0;j<8;j++){
            const a=TAU*j/8,l=j%2?28:47;
            poly(j%2?ivory:gold,[[92-6*sin(a),312+6*cos(a)],[92+l*cos(a),312+l*sin(a)],[92+6*sin(a),312-6*cos(a)]])
          }
       }else{
          const sky=g.createLinearGradient(0,0,0,K);sky.addColorStop(0,pale);sky.addColorStop(.62,ivory);sky.addColorStop(1,deep);
          g.fillStyle=sky;g.fillRect(0,0,W,K);disk(k?211:402,126,64,k?gold:ivory);
          for(let j=0;j<4;j++){
            const p=[[0,K]];
            for(let i=0;i<=100;i++)p.push([6.41*i,116+41*j+38*sin(i*.107+k+2*j)+21*cos(i*.249+j)+35*R8.noise(i*.201,29+j)]);
            p.push([W,K]);poly(['#bd8454','#8d5944','#513e3c','#223739'][j],p)
          }
          if(k===0)for(let i=0;i<41;i++){
             const x=i*16;poly(gold,[[x-8,337],[x,315],[x+8,337],[x,359]],i%2?1.4:0)
          }else for(let i=0;i<44;i++){
             const x=630*hash(i,k),y=315+65*hash(i,91);
             poly(pale,[[x,y],[x+5+29*hash(i,71),y]],1.82)
          }
       }
       g.restore();g.strokeStyle=gold;g.strokeRect(13,12,614,382);
       g.globalAlpha=.115;for(let j=0;j<W;j+=3)g.fillRect(j,1,1,K);
    },'雾松 · '+name+' 挂毯')
 }
 function outfit1042(s,x,z,H,k){
   const [name,en,C,A,note]=cabins1042[k],m=s.m,g=atelier(s,name+' · 帐内细作',x,z,24);
   const screen=(u,h,v,w,b,d,c,mat=oak)=>m.panel(x+u,H+h,z+v,w,b,d,c,mat);
   const post=(a,b,r=.019,c=copper,M=brushed)=>g.pole([x+a[0],H+a[1],z+a[2]],[x+b[0],H+b[1],z+b[2]],r,c,M,7);
   const v0=-2.754,wall=-3.936;
   // End frame and the top seam enclose a shallow luggage bay.
   bodyAt(x,z+v0,2.747,.166,H,H+1.814,'wall');
   screen(0,.982,v0+.094,2.636,1.333,.039,C,wool);
   for(let j=-6;j<=6;j++)screen(j*.195,1.363,v0+.145,.019,.536,.026,j%3?teak:copper);
   screen(0,1.753,v0,2.837,.086,.211,tan);screen(0,1.711,v0+.107,2.552,.023,.036,linen,light);
   for(let e of S){
      for(let i=0;i<7;i++)screen(2.811*e,.598,-3.483+i*.337,.068,1.136,.054,teak);
      screen(2.836*e,1.215,-2.526,.153,.077,2.583,teak);
      screen(2.835*e,.083,-2.526,.145,.12,2.583,hardwood);
      screen(2.836*e,.938,-2.526,.103,.036,2.573,copper,brushed);
      g.bulb(x+e*.836,H+1.032,z-2.213,.29,.257,.187,e===1?A:C,wool,[-.271,.148*e,.089*e]);
      const at=x+e*1.611,V=z-2.292;
      turned(g,at,H+.789,V,[[.04,0],[.138,.037],[.104,.186],[.064,.244],[0,.251]],e===1?A:linen,wool);
      g.disc(at,H+1.029,V,.069,.026,copper,brushed,16);
      s.glow(at,H+.728,V+.084,.327);
      for(let j=-7;j<=7;j++){
         const u=.141*j;
         g.panel(x+u,H+.834,z-.548+e*.267,.044,.006,.016,j%2?A:cream,wool)
      }
   }
   for(let j=-9;j<=9;j++){
      const u=j*.117;
      g.panel(x+u,H+.836,z-.549,.055,.007,.155,j%3?A:linen,wool,0,[0,PI*.25,0]);
      post([u,.805,-.189],[u+.012,.732,-.137],.006,A,wool)
   }
   const screenW=k===2?2.167:2.047,hh=screenW*406/640,cy=2.812;
   if(k===2){
      // A brass portlight, with the real island outline behind the bezel.
      g.pole([x,H+cy,wall+z+.004],[x,H+cy,wall+z+.098],.903,spruce,ipe,44);
      const eye=R8.printOn(g.parent,cloth1042(k),x,H+cy,z+wall+.118,1.503,1.503,0,false);
      eye.geometry.dispose();eye.geometry=new T.CircleGeometry(.751,42);eye.geometry.parameters.width=1.51;
      eye.material.emissiveMap=eye.material.map;eye.material.emissive.setHex(0x695d41);
      for(let i of [0,1])g.hoop(x,H+cy,z+wall+.112,.754+.137*i,i===0?.056:.024,copper,brushed,'z',40);
      for(let i=0;i<12;i++){
         const t=TAU*i/12;
         post([.844*cos(t),cy+.844*sin(t),wall+.098],[.844*cos(t),cy+.844*sin(t),wall+.137],.021)
      }
      for(let d of S){
         post([d*.131,3.577,wall+.147],[d*1.793,1.109,wall+.154],.02,cream,wool);
         for(let j=0;j<5;j++){
            const u=.132+(j+1)*.239,h=3.574-(j+1)*.354;
            g.face(xyz1042(u,h),xyz1042(u+.211,h-.317),xyz1042(u-.164,h-.473),xyz1042(u-.172,h-.469),j%2?clay:linen,wool)
         }
         function xyz1042(u,v){return [x+u*d,H+v,z+wall+.154]}
      }
   }else if(k===3){
      // A round tea pavilion lamp pair carried by the back frame.
      for(let d of S){
         const u=1.657*d;
         post([u,3.075,-2.105],[u,2.29,-2.105],.014);
         turned(g,x+u,H+1.654,z-2.105,[[.09,0],[.194,.071],[.255,.201],[.264,.386],[.194,.558],[.087,.642]],0xffce88,light);
         for(let j=0;j<7;j++)g.hoop(x+u,H+1.738+j*.079,z-2.105,.204+.061*sin(PI*j/6),.007,walnut,ipe,'y',17);
         g.disc(x+u,H+1.646,z-2.105,.101,.031,hardwood,oak,11)
      }
      const w=3.062,ht=1.04,mat=cloth1042(k);
      for(let i=-1;i<=1;i++){
         const v=wall+.12-.047*i*i;
         const im=R8.printOn(g.parent,mat,x+i*w/3,H+2.476-.106*i*i,z+v,w/3-.068,ht,0,false);
         im.material.emissiveMap=mat;im.material.emissive.setHex(0x5f5143);
         const u=im.geometry.attributes.uv;
         for(let j=0;j<u.count;j++)u.setX(j,(u.getX(j)+i+1)/3);
         screen(i*w/3,2.476-.106*i*i,v-.037,w/3-.021,ht+.067,.065,walnut)
      }
   }else{
      const print=R8.printOn(g.parent,cloth1042(k),x,H+cy,z+wall+.119,screenW,hh,0,false);
      print.material.emissiveMap=print.material.map;print.material.emissive.setHex(0x716455);
      screen(0,cy,wall+.072,screenW+.102,hh+.102,.079,hardwood);
      for(let j of S){
         const h=cy+j*(.5*hh+.024);
         post([-screenW*.53,h,wall+.126],[screenW*.53,h,wall+.126],.034,tan,oak);
         post([j*screenW*.392,cy+hh/2,wall+.102],[.34*j,4.258,wall+.074],.01)
      }
   }
   for(let d of S){
      post([0,4.594,-3.806],[d*3.984,.69,-3.806],.052,teak,ipe);
      if(k===0){
         // Hung at two points. The woven returns narrow at the tieback
         // and stop at the head of the berth, clear of the aisle.
         const P=(u,v)=>{
            const f=.3+.7*abs(v-.412)*2;
            return [x+d*(1.806-.037*cos(u*TAU*6)*f),H+.159+v*2.411,z-1.895+(u-.5)*2.786*f*.719]
         };
         for(let j=0;j<36;j++)for(let i=0;i<10;i++){
            const a=j/36,b=(j+1)/36,l=i*.1,r=(i+1)*.1;
            g.face(P(a,l),P(b,l),P(b,r),P(a,r),i===4||i===1?A:j%9===0?C:bone,wool)
         }
         post([d*1.798,2.59,-3.173],[d*1.798,2.59,-.591],.039,tan,oak);
         for(let j of [-3.159,-.631])post([d*1.798,2.59,j],[d*1.798,2.926,j],.014);
         g.hoop(x+d*1.801,H+1.241,z-1.895,.34,.024,copper,brushed,'y',19);
         bodyAt(x+d*1.806,z-1.895,.113,2.393,H+.138,H+2.606,'cloth')
      }
      if(k===1){
         const u=x+1.747*d,b=z-.371;
         turned(g,u,H,b,[[.15,0],[.226,.21],[.194,.432],[.213,.451],[.174,.447],[.144,.348]],0x9d6848,plain);
         g.disc(u,H+.416,b,.184,.041,hardwood,ipe,14);
         for(let i=0;i<9;i++){
            const a=i*2.48,r=.219+.114*sin(i*1.7),h=.66+.471*hash(i,d+5);
            const leaf=(t,v)=>{
               const w=.091*sin(PI*t)*v;
               return [u+r*t*cos(a)+w*sin(a),H+.431+h*t+.245*sin(t*PI)-abs(w)*.377,b+r*t*sin(a)-w*cos(a)]
            };
            for(let r=0;r<6;r++)for(let q of S)g.face(leaf(r/6,0),leaf(r/6,q),leaf((r+1)/6,q),leaf((r+1)/6,0),i%2?0x598157:0x2e695d,wool)
         }
         bodyAt(u,b,.46,.46,H,H+1.366,'planter')
      }
   }
   // A closed ridge cap covers the original gap between the cloth panels.
   screen(0,4.633,-.266,.181,.106,7.449,hardwood,ipe);
   const hand=k===0||k===2?1:-1,U=x+hand*2.193,B=z+.622;
   const h=k===3?.493:.759,W=k===3?1.168:.934,L=k===3?1.414:1.899;
   for(let i of S){
      g.panel(U,H+h*.47,B+i*(L/2-.16),W-.162,h-.066,.077,teak,oak);
      g.panel(U,H+.084,B+i*(L/2-.16),W-.148,.069,.094,copper,brushed)
   }
   g.panel(U,H+.183,B,.077,.083,L-.212,hardwood,ipe);
   m.panel(U,H+h-.046,B,W,.089,L,tan,oak,.037);
   bodyAt(U,B,W,L,H,H+h+.175,'table');
   const lampU=x-hand*2.136;
   if(k===1){
      // Plant press: laminated walnut leaves, four threaded clamp screws
      // and a specimen held under a slightly raised glass lid.
      g.panel(U,H+h+.037,B,W-.099,.074,.994,C,ipe,.021);
      g.panel(U,H+h+.091,B,.679,.034,.866,linen,plain);
      for(let i=0;i<8;i++){
         const p=B-.35+.092*i;
         post([hand*2.193,h+.112,p-z],[hand*2.193,h+.112,p-z+.095],.006,C,oak);
         for(const e of S){
            const w=.121+.099*sin(i*.471),v=U+e*w;
            g.face([U,H+h+.113,p],[v,H+h+.117,p+.087],[v+.037*e,H+h+.115,p+.192],[U+.097*e,H+h+.115,p+.11],i%2?C:0x6e9559,wool)
         }
      }
      g.panel(U,H+h+.136,B,.711,.017,.891,0xc9d9c8,R8.softGlass);
      for(let d of S)for(let e of S){
         g.disc(U+d*.317,H+h+.105,B+e*.431,.014,.195,copper,brushed,8);
         g.disc(U+d*.317,H+h+.197,B+e*.431,.033,.024,gun,brushed,9)
      }
      turned(g,U,H+h,B-.694,[[.061,0],[.138,.051],[.095,.206],[.044,.284],[.039,.306]],spruce,plain);
      for(let i=0;i<6;i++){
         const d=i*2.41;
         g.pipe([[U,H+h+.253,B-.696],[U+.045*cos(d),H+1.207,B-.696+.042*sin(d)],[U+.192*cos(d),H+1.268+.077*i,B-.691+.219*sin(d)]],.012,0x8e944a,wool,5,9)
      }
   }else if(k===2){
      const chart=R8.printOn(g.parent,cloth1042(k),U,H+h+.009,B-.181,.903,.582,PI/2,false,-PI/2);
      chart.material.emissiveMap=chart.material.map;chart.material.emissive.setHex(0x524739);
      for(let d of S)g.pole([U-.361,H+h+.034,B-.181+d*.459],[U+.361,H+h+.034,B-.181+d*.459],.035,tan,oak,12);
      g.disc(U,H+h+.036,B+.631,.169,.072,copper,brushed,23);
      g.disc(U,H+h+.078,B+.631,.152,.021,C,plain,23);
      for(let j=0;j<12;j++){
         const t=TAU*j/12;
         g.panel(U+.129*sin(t),H+h+.091,B+.631+.129*cos(t),.009,.004,.03,linen,plain,0,[0,t,0])
      }
      g.panel(U,H+h+.1,B+.631,.025,.014,.216,clay,brushed,0,[0,.473,0]);
      g.pipe([[U+.101,H+h+.017,B-.857],[U-.103,H+h+.013,B-.794],[U-.241,H+h+.015,B-.826]],.023,cream,wool,6,9)
   }else if(k===3){
      teaware(g,U,H+h,B);
      for(let i of S){
         const Z=B+.484*i;
         g.disc(U,H+h+.137,Z,.125,.274,i>0?C:lagoon,brushed,16);
         g.disc(U,H+h+.277,Z,.134,.024,copper,brushed,16);
         g.disc(U,H+h+.288,Z,.043,.019,hardwood,ipe,10)
      }
   }else{
      const xm=U+.241;
      for(const d of S){
         g.panel(xm,H+h+.435,B+.688*d,.069,.887,.073,teak,ipe);
         g.pole([U-.196,H+h,B+d*.688],[xm,H+h+.541,B+d*.688],.022,copper,brushed,7);
         g.pole([xm,H+h+.426+d*.39,B-.761],[xm,H+h+.426+d*.39,B+.761],.045,tan,oak)
      }
      for(let j=-11;j<=11;j++){
         const v=B+j*.055;
         g.pole([xm,H+h+.034,v],[xm,H+h+.815,v],.007,cream,wool,5)
      }
      for(let j=0;j<12;j++){
         const v=H+h+.065+j*.042;
         g.panel(xm-.016,v,B,.02,.043,1.271,[C,tan,cream,spruce][Math.floor(j/3)],wool);
         for(let n=-3;n<=3;n++)if(j%3===1)g.panel(xm-.032,v,B+n*.162,.012,.042,.068,linen,wool,0,[.415,0,0])
      }
      for(let i=-1;i<=1;i++){
         const v=B+i*.354;
         g.disc(U-.196,H+h+.098,v,.098,.196,i===0?spruce:C,wool,16);
         for(let d of [0,.196])g.disc(U-.196,H+h+.011+d,v,.113,.023,tan,ipe,19)
      }
      bodyAt(xm,B,.106,1.476,H+h,H+h+.893,'loom')
   }
   const side=-hand,seat=lampU,back=B+.176;
   m.panel(seat,H+.227,back,.846,.406,1.824,hardwood,ipe,.042);
   m.panel(seat,H+.503,back,.864,.181,1.829,k===3?tan:C,wool,.071);
   g.panel(seat+side*.331,H+.673,back,.184,.511,1.813,A,wool,.08,[.011,0,-side*.11]);
   g.panel(seat,H+.736,back-.511,.373,.347,.389,linen,wool,.133,[-.231,.15,-.218]);
   bodyAt(seat+side*.027,back,.924,1.838,H,H+.923,'seat');
   const on=x+side*2.515;
   g.disc(on,H+.036,z+2.138,.221,.072,hardwood,ipe,17);
   g.disc(on,H+.709,z+2.138,.02,1.373,copper,brushed,8);
   turned(g,on,H+1.174,z+2.138,[[.141,0],[.192,.077],[.166,.364],[.103,.471],[0,.471]],0xffe9b8,light);
   bodyAt(on,z+2.138,.413,.414,H,H+1.649,'post');
   for(let i of S)post([i*.343,4.216,3.382],[i*.343,3.776,3.382],.012);
   g.panel(x,H+3.839,z+3.379,1.223,.369,.057,C,ipe);
   s.label(x,H+3.842,z+3.413,name,en,1.061);
   s.use(x+hand*1.291,z+1.744,name+' · 看手艺',()=>{
      const view={title:name,kind:'isleSeat10',zoom:false};
      view.buttons=[['KeyC','细看',()=>{view.zoom=!view.zoom;optics.reset()}],['Space','留影',()=>Trips.snapshot('雾松屿 · '+name)],['KeyE','离开',()=>Trips.leave(true)]];
      view.tick=()=>Trips.status(name,note);
      view.lens=()=>Trips.gaze(s.eye(x+hand*1.279,H+1.43,z+1.442),s.eye(U,H+h+(k===0?.358:.107),B),view.zoom?39:64);
      return Trips.begin(view)
   },1.01,H);
   s.glow(on,H+1.277,z+2.019,.43);
   g.end()
 }
 // Fold screens use the floor's own frame and a continuous bottom bar,
 // while the spacing between slats opens up at eye level.
 function slats1042(s,x,z,len,H,c){
   const {m,b}=s;
   for(let i of S){
      m.panel(x,s.H+H*.5,z+i*len*.5,.124,H,.119,teak,oak);
      b.panel(x,s.H+.179,z+i*len*.5,.149,.349,.141,copper,brushed)
   }
   for(let t of [.238,H-.072]){
      m.panel(x,s.H+t,z,.179,.132,len+.253,c,ipe)
   }
   b.panel(x,s.H+H-.157,z,.064,.027,len-.055,cream,light);
   const N=Math.ceil(len/.157);
   for(let j=1;j<N;j++){
      const v=z+len*(j/N-.5);
      m.panel(x,s.H+H*.5+.068,v,.119,H-.391,.044,j%4?tan:c,oak,0,[0,.322*sin(PI*j/N),0]);
   }
   bodyAt(x,z,.194,len+.191,s.H,s.H+H,'screen')
 }
 function hearth1042(s){
   const {m,H}=s,b=atelier(s,'雾松 · 林下共餐与备柴台',0,0,34);
   // Indexed firewood bins separated from the pan and chimney. The ash
   // shovel and fork have independent handles hung from the end bracket.
   const X=-5.171,Z=-5.701;
   for(let j of [-1,0,1]){
      const x=X+1.424*j;
      m.panel(x,H+1.164,Z,.127,2.328,1.16,hardwood,ipe);
      for(let y of [.183,.973,1.634,2.35])m.panel(x-.008,H+y,Z,.161,.147,1.186,copper,brushed)
   }
   for(let y of [.183,.973,1.634,2.35]){
      m.panel(X,H+y,Z,3.132,.132,1.093,teak,oak);
      b.panel(X,H+y-.071,Z+.474,2.883,.036,.056,cream,light)
   }
   for(let j=0;j<2;j++)for(let k=0;k<2;k++)for(let i=0;i<5;i++){
      const x=X+(j-.5)*1.424+.233*(i-2);
      for(let m=0;m<2;m++){
         const y=H+.371+.783*k+.211*m,r=.084+.025*hash(i+j,m+k);
         const f=Z+.471+.085*sin(2.741*i+j+m);
         b.pole([x,y,Z-.481],[x,y,f],r,(i+m)%2?hardwood:walnut,ipe,9);
         b.pole([x,y,f],[x,y,f+.01],r*.849,tan,oak,10);
         b.pole([x,y,f+.01],[x,y,f+.013],r*.53,(j+i)%3?0xc1966b:0xa37747,oak,10)
      }
   }
   for(let i of [-1,1]){
      const x=X+.751*i;
      turned(b,x,H+1.704,Z,[[.189,0],[.37,.096],[.419,.333],[.373,.404],[.361,.375],[.232,.086]],tan,oak);
      for(let j=0;j<4;j++)b.hoop(x,H+1.837+j*.059,Z,.378+.014*j,.017,hardwood,ipe,'y',16)
   }
   bodyAt(X,Z,3.131,1.166,H,H+2.441,'shelf');
   for(let j=0;j<3;j++){
      const x=X+1.816+.218*j;
      m.pole([x,H+.194,Z],[x,H+1.544,Z],.026,gun,brushed,8);
      b.hoop(x,H+1.582,Z,.066,.014,copper,brushed,'z',14);
      b.panel(x,H+.221,Z,.144,.269,.079,gun,brushed,.022)
   }
   m.panel(X+1.871,H+1.566,Z-.069,1.024,.091,.136,teak,oak);
   bodyAt(X+1.996,Z,.661,.214,H,H+1.653,'rack');
   // South-east family table. Its two bench ends face the fire. The
   // aisle between here and the counter remains clear at both ends.
   const x=5.315,z=2.349;
   slats1042(s,2.842,4.043,1.689,2.312,0x315954);
   trimRug(s,x,z,4.142,4.318,0x967c62);
   for(let d of S){
      const u=x+1.312*d;
      m.panel(u,H+.278,z,.619,.438,2.776,walnut,ipe,.074);
      m.panel(u,H+.522,z,.689,.137,2.852,d===1?spruce:clay,wool,.061);
      m.panel(u+.304*d,H+.684,z,.119,.779,2.802,tan,oak,.042);
      for(let j of S)b.panel(u+.197*d,H+.851,z+j*.69,.208,.521,1.267,j>0?bone:0xb1b29d,wool,.094,[.031,0,.158*d]);
      bodyAt(u,z,.716,2.817,H,H+1.122,'seat');
      m.panel(x,H+.407,z+d*.994,1.036,.761,.129,hardwood,ipe);
      m.panel(x,H+.09,z+d*.994,1.201,.139,.161,copper,brushed);
      s.use(u,4.418,d<0?'东席 · 围炉小坐':'西席 · 围炉小坐',s.rest(u,z,'雾松 · 围炉小坐',d*PI/2),1.212)
   }
   m.panel(x,H+.83,z,1.388,.123,3.228,tan,oak,.052);
   m.panel(x,H+.893,z,.537,.009,3.018,0xa35d3e,wool);
   bodyAt(x,z,1.378,3.209,H,H+.9,'table');
   for(let j of [-1,1]){
      teaware(b,x,H+.899,z+.766*j);
      for(let k=0;k<3;k++){
        const u=x+j*.419,v=z+j*1.261;
        turned(b,u,H+.893+k*.034,v,[[0,0],[.093,0],[.166,.033],[.176,.048],[.173,.056],[.116,.026],[0,.019]],cream,plain)
      }
   }
   turned(b,x,H+.9,z,[[.093,0],[.142,.017],[.176,.199],[.087,.256],[.053,.301],[.047,.31]],0x37595d,plain);
   for(let j=0;j<6;j++){
      const a=j*2.4;
      b.pipe([[x,H+1.167,z],[x+.03*sin(a),H+1.268,z],[x+.194*sin(a),H+1.46+.122*hash(0,j),z+.202*cos(a)]],.012,spruce,oak,5,7);
      b.bulb(x+.194*sin(a),H+1.462+.122*hash(0,j),z+.202*cos(a),.066,.085,.049,j%2?clay:0xebc27b,wool)
   }
   for(let i=0;i<2;i++)pendant(s,x,z-.882+i*1.72,5.236,2.494+.237*i,.351);
   m.panel(x,H+5.151,z,.201,.204,4.361,teak,oak);
   for(let j of [-1,1])pendant(s,j*2.014,1.348,5.126,1.619,.48);
   // Rounding corner on the oven side. The long dough board leaves
   // the hot side to the cook and a clear floor at the hearth control.
   for(let i of S){
      const u=2.654*i,v=-1.498;
      for(let d of S){
         m.panel(u,H+.423,v+.486*d,.881,.819,.089,teak,oak);
         m.panel(u,H+.141,v+.486*d,.942,.075,.137,copper,brushed)
      }
      m.panel(u,H+.857,v,1.115,.102,1.501,tan,oak,.044);
      bodyAt(u,v,1.12,1.509,H,H+.938,'board');
      if(i===1){
         b.panel(u,H+.931,v,.741,.044,.951,hardwood,oak,.022);
         for(let j=-1;j<=1;j++){
            b.bulb(u,H+1.051,v+j*.279,.256,.112,.123,0xd6a666,plain);
            for(let k of [-1,0,1])b.panel(u+.113*k,H+1.15-.021*abs(k),v+j*.279,.027,.012,.102,linen,plain,0,[0,.371,.197*k])
         }
         b.pole([u+.418,H+.965,v-.616],[u+.418,H+.965,v+.616],.048,teak,oak,11);
         b.pole([u+.418,H+.966,v-.384],[u+.418,H+.966,v+.384],.077,0xdfb878,oak,16)
      }else{
         for(let j of [-1,0,1]){
            const h=H+.913+.047*(j+1);
            turned(b,u,h-.047*(j+1),v+.416*j,[[0,0],[.097,0],[.158,.069],[.159,.219],[.128,.277],[.097,.348],[.087,.366]],j?lagoon:0xb87152,plain);
            b.disc(u,H+1.293,v+.416*j,.1,.029,copper,brushed,17)
         }
      }
   }
   s.glow(-5.21,H+2.006,-4.446,.78);b.end()
 }

 function camp(){
    const s=make(9,'雾松屿','松火营地',-450,566,1,82,1.793,0x4c6c5a);
    const {far,m,b,H,solid,slab,label,lamp,glow,bench,tree,track,pot,zone,eye}=s;
    slab(0,0,18.869,14.37,H,ipe,0xb49371);
    const outer=glassAt(s,0,0,8.91,6.872,11.35);
    const rib=(k,r,z)=>[k*(10.279-9.975*r),H+1.381+9.917*r,z];
    for(let k of S){
       const p=rib(k,0,-8.571),q=rib(k,1,-8.571),r=rib(k,1,8.449),t=rib(k,0,8.449);
       roofSheet(s,.243)(p,q,r,t);
       far.face(p,q,r,t,0x54605f,brushed);
       far.face(lower(t,.243),lower(r,.243),lower(q,.243),lower(p,.243),0xa2866b,oak);
       for(let [a,d] of [[p,q],[r,t],[p,t]])timber(far,lower(a,.128),lower(d,.128),.196,.256,0x849393,brushed);
       for(let j=0;j<25;j++){
          const v=-8.399+j*.691;
          timber(m,lower(rib(k,0,v),-.027),lower(rib(k,1,v),-.027),.044,.038,0x7e8882,brushed);
          timber(m,lower(rib(k,0,v),.308),lower(rib(k,1,v),.308),.129,.147,teak)
       }
       for(let j=0;j<6;j++){
          const z=-6.815+j*2.721;
          const base=[k*8.756,H,z],apex=rib(k,1,z);
          timber(m,base,lower(apex,.442),.299,.328,hardwood,ipe);
          m.panel(base[0],H+.332,z,.473,.661,.464,gun,brushed);
          b.panel(base[0],H+.624,z,.482,.061,.477,copper,brushed);
          timber(m,[k*7.528,H+1.506,z],[k*7.528,H+3.697,z],.184,.213,hardwood,oak);
          timber(m,[k*7.526,H+2.531,z],[k*6.114,H+4.991,z],.128,.138,teak);
          if(k>0){
             m.panel(0,H+5.194,z,11.866,.266,.266,teak,oak);
             m.panel(0,H+7.934,z,.18,5.342,.18,hardwood,oak)
          }
       }
       screen(s,k*8.884,0,13.746,.666,1.884,k*PI/2,outer,7,true);
       solid(k*8.87,0,.27,13.774,H,.683,ash,stone);
       screen(s,k*5.512,6.772,6.62,0,3.02,0,outer,4,true);
       solid(k*5.588,-6.898,6.846,.391,H,3.163,walnut,oak);
       for(let face of [6.853,-6.937]){
         const c=face>0?0x8eb6b3:0x8b7256;
         m.face([0,H+3.036,face],[k*8.67,H+3.036,face],[k*.294,H+10.922,face],[0,H+10.922,face],c,face>0?outer:oak);
         m.panel(k*4.171,H+3.061,face,8.448,.249,.257,walnut,oak);
         bodyAt(k*4.114,face,8.231,.188,H+3.027,H+10.662,'glass');
         for(let j=1;j<5;j++){
           const h=7.9-j*1.496;
           m.panel(k*j*1.617,H+3.061+h*.5,face,.149,h,.187,tan,oak)
         }
       }
    }
    far.panel(0,H+11.277,0,.688,.289,17.442,copper,brushed);
    bodyAt(0,0,.688,17.442,H+11.121,H+11.422,'roof');
    solid(0,-6.739,4.367,1.913,H,13.037,0x807b74,stone,'chimney',0,far);
    for(let i=0;i<17;i++)for(let j=0;j<4;j++){
       const dx=1.029*(j-1.5)+(i%2?.084:-.084);
       b.panel(dx,H+.541+i*.587,-5.792,1.006,.519,.183,i%3?0x938e85:0x736e68,stone)
    }
    solid(0,-4.928,3.652,1.491,H,.433,0x76756e,stone,'stove');
    m.panel(0,H+1.357,-5.714,2.941,1.971,.231,coal);
    for(let j of S)m.pole([j*1.039,H+.498,-5.124],[j*.752,H+.51,-4.427],.211,walnut,ipe);
    const flame=group('松火',zone,0,H+.546,-4.861),f=model(flame,false);
    for(let j=0;j<18;j++){
      const p=(j%6-2.5)*.248,h=.531+.539*hash(j,27),z=.23*sin(2.474*j);
      f.face([p-.149,.124,z],[p+.079,.017,z],[p+.153,.376,z],[p+.143*sin(j),h,z-.08],j%2?0xed9534:0xd55b29,light)
    }
    f.end();glow(0,H+1.376,-4.813,1.135);
    const skillet=group('营火烤架',zone,0,H+1.63,-4.632),pan=model(skillet,false);
    pan.disc(0,0,0,.693,.094,coal,brushed,21);
    pan.pole([.38,.021,0],[1.152,.23,0],.073,walnut,ipe,7);
    for(let j=0;j<5;j++)pan.bulb(.356*cos(j*2.479),.111,.351*sin(j*2.479),.173,.14,.158,flax,wool);
    pan.end();
    for(let k of S){
      m.pole([k*.826,H+.396,-4.734],[k*.826,H+1.678,-4.734],.037,coal,brushed,6);
      m.pole([k*.826,H+1.627,-5.188],[k*.826,H+1.627,-4.081],.037,coal,brushed,6);
      pot(k*7.418,5.27,H,.597)
    }
    trimRug(s,0,1.364,6.335,5.433,0xb49078);
    solid(-5.267,3.094,1.536,.757,H,.382,teak,ipe,'seat');
    teaSet(s,-5.267,3.094,.382);
    bench(-5.269,.874,'炉边休息');s.shop(5.331,-3.697,'营地小食','CAMP KITCHEN','outerCamp',
      ['bread','milk','meal','coffee','berry'],['营地厨房 · 海鲜套餐','restaurant']);
    let heat=.474;
    moving.push([s,t=>{flame.scale.y=(.46+.99*heat)*(1+.187*sin(t*11)+.071*cos(15*t));skillet.rotation.x=.025*sin(t*1.93)}]);
    hearth1042(s);
    s.play='添柴或调小风门，保持烤架温度。';s.note='松木火塘前试一炉烤饼。营帐在左右两条木径尽头。';
    s.start=()=>{
      heat=.375;
      let baked=0,lid=false;
      const q={kind:'isleOven10',title:'雾松屿 · 松火烤饼'};
      q.buttons=[['Space','添柴',()=>{if(baked<5)heat=min(1,heat+.19)},'main'],
        ['KeyR',()=>lid?'开风门':'关风门',()=>{lid=!lid}],['KeyE','离开',()=>Trips.leave(true)]];
      q.tick=dt=>{
        if(baked<5){
          heat=max(.028,heat-dt*(lid?.328:.092));
          if(heat>=.434&&heat<=.761)baked=min(5,baked+dt);
          if(baked>=5)chime()
        }
        Trips.status(baked>=5?'烤饼出炉':Math.round(heat*200+60)+' ℃　'+baked.toFixed(1)+' / 5 秒',
          baked>=5?'已熟 · E 回营地':'炉温维持在 147 至 212 ℃。过热时关风门。',baked/5)
      };
      q.lens=()=>Trips.gaze(eye(1.355,H+3.036,-1.773),eye(0,H+1.25,-4.721),54);
      q.free=()=>{heat=.474};Trips.begin(q)
    };
    s.desk=s.use(0,-2.702,'添柴 · 松火烤饼',s.start);s.station=s.pt(0,-2.702);
    for(let [x,z,k] of [[-25,9,1],[24,9,2],[-31,-15,3],[27,-15,0]]){
       const deck=H+.07;
       slab(x,z,11.54,10.557,deck);track(x,z+4.2,x,z+7.91,2.75);
       if(z>0)track(0,z+7.91,x,z+7.91,2.75);
       else lamp(x+1.945,z+6.174);
       for(let side of S){
          let skin=k%2?0xd6c49b:0xaab9a5;
          const p=(u,h,v)=>[x+side*u,deck+h,z+v];
          far.face(p(.031,4.679,-4),p(.031,4.679,3.46),p(4.612,.205,3.46),p(4.612,.205,-4),skin,wool);
          for(let j=0;j<5;j++)m.pole(p(0,4.682,-3.94+j*1.86),p(4.67,.116,-3.94+j*1.86),.039,walnut,oak);
          roofSheet(s,.119)(p(.0,4.679,-4),p(.0,4.679,3.46),p(4.612,.205,3.46),p(4.612,.205,-4));
          timber(m,p(.012,4.651,3.46),p(4.612,.155,3.46),.142,.14,sap,oak);
          for(let v of [-3.973,-1.51,.954,3.431])timber(b,p(.02,4.688,v),p(4.64,.22,v),.052,.031,linen,wool);
          far.face(p(0,4.721,-3.941),p(4.618,.081,-3.941),p(.01,.016,-3.941),p(.01,.016,-3.941),skin,wool);
          lamp(x+side*3.963,z+4.15,deck,.749)
       }
       bodyAt(x,z-3.94,9.06,.11,deck,deck+4.619,'wall');
       for(let side of S){
          m.panel(x+side*4.617,deck+.146,z-.27,.117,.294,7.536,gun,brushed);
          m.panel(x+side*4.341,deck+.028,z+3.42,.555,.056,.733,teak,oak)
       }
       b.panel(x,deck+.014,z+1.835,3.66,.006,1.807,k%2?0x9ea799:0xb8b199,wool);
       outfit1042(s,x,z,deck,k);s.bed(x,z-1.319,deck,k);s.use(x,z+3.218,'营地 · 选择天色',()=>IslandClock.menu(),1.049,deck);
       m.pole([x,deck+4.672,z-4.279],[x,deck+4.672,z+4.022],.096,walnut,oak);
       m.panel(x,deck+4.116,z+3.241,.022,1.177,.022,gun,brushed);
       b.disc(x,deck+3.363,z+3.241,.204,.336,cream,light,9);glow(x,deck+3.31,z+3.23)
    }
    for(let k of S){
       track(k*17.221,16.93,k*17.221,-20.731);
       track(k*17.221,-7.09,k*(k<0?31:27),-7.09);
       lamp(k*14.917,16.066);lamp(k*16.084,-6.3);
       tree(k*13,-11,13+k);tree(k*12,3,26+k);tree(k*19.61,-17,29+k)
    }
    track(-17.229,-20.731,17.229,-20.731);
    register(s)
 }

 // Day hall, rescue sail and an overwater suite across the timber quay.
 function reef(){
    const s=make(10,'鲸沙屿','蓝湾水屋',530,568,1,26,1.918,indigo);
    const {m,b,far,H,zone,slab,solid,glow,leg,lamp,fence,track,eye}=s;
    // A shallow aluminium shell for the board hall, a smaller, twisted
    // canvas wing over the rescue school. Actual bearing lines stay inside
    // the old deck, with an unobstructed 4.1 m central boat approach.
    function sail(x,z,w,d,h,main){
       const W=w+(main?1.894:1.174),D=d+(main?1.693:1.084);
       const t=main?.269:.124,steps=main?32:16,count=main?4:6;
       const surface=(u,v,drop=0)=>{
          const crown=main?1.559*cos(u*PI*.486)+.414*sin(u*PI)-.122*v+.198*v*v:
                           .377*(u*u+v*v)-.806*u*v;
          return [x+W*u,H+h+crown-drop,z+D*v]
       };
       const sheet=roofSheet(s,t),alum=0x9daeb6,paper=0xf1efe8;
       for(let j=0;j<steps;j++){
          const u=2*j/steps-1,r=u+2/steps,sky=main&&(j===6||j===7||j===23||j===24);
          for(let n=0;n<count;n++){
             const v=n*2/count-1,l=v+2/count,p=surface(u,v),q=surface(r,v),a=surface(r,l),e=surface(u,l);
             const clear=sky&&n>0&&n<count-1;
             far.face(p,q,a,e,clear?0x94c1d0:paper,clear?shadedGlass:main?stone:wool);
             if(!clear)far.face(lower(e,t),lower(a,t),lower(q,t),lower(p,t),main?0xba9c78:0xddd5c5,main?oak:wool);
             sheet(p,q,a,e);
             if(main||!(j%2))timber(m,lower(p,t+.058),lower(e,t+.058),main?.105:.079,main?.161:.097,main?teak:alum,main?oak:brushed);
             if(main&&j%2===0)timber(b,lower(p,-.022),lower(e,-.022),.034,.049,alum,brushed);
             if(j===0||j===steps-1){
                const P=j===0?p:q,Q=j===0?e:a;
                far.face(P,Q,lower(Q,t),lower(P,t),paper,brushed);
                timber(m,lower(P,t*.81),lower(Q,t*.81),.149,.161,gun,brushed)
             }
          }
          for(let k of S){
             const p=surface(u,k),q=surface(r,k);
             far.face(p,q,lower(q,t),lower(p,t),paper,brushed);
             timber(m,lower(p,t*.8),lower(q,t*.8),.113,.103,alum,brushed);
             timber(b,lower(p,t+.044),lower(q,t+.044),.081,.031,linen,light)
          }
          for(let v of [-d/D,0,d/D]){
             timber(m,surface(u,v,t+.293),surface(r,v,t+.293),main?.308:.178,main?.351:.239,main?teak:gun,main?oak:brushed)
          }
       }
       for(let k of S){
          for(let n=0;n<8;n++){
             const a=surface(w*k/W,n/4-1,t+.273),q=surface(w*k/W,(n+1)/4-1,t+.273);
             timber(m,a,q,.289,.302,main?teak:gun,main?oak:brushed)
          }
          for(let v of S){
             const u=k*w/W,r=v*d/D,p=surface(u,r,t+.431);
             bearing(s,p[0],p[2],p[1]-H+.046,main?.245:.179);
             leg(p[0],p[2],H-.17,.424);
             const foot=lower(p,min(1.032,p[1]-H-2.251));
             timber(m,foot,surface(u-k*1.183/W,r,t+.291),.159,.169,teak);
             timber(m,foot,surface(u,r-v*1.241/D,t+.277),.169,.165,teak);
             glow(p[0],p[1]-.14,p[2],.57)
          }
          if(main){
             const p=surface(k*w/W,0,t+.416);
             bearing(s,p[0],p[2],p[1]-H,.223);
             leg(p[0],p[2],H-.16,.408);
             // Slim steel hangers, seated above the broad entry bay.
             const x0=k*2.295;
             for(let a of S){
                const q=surface(x0/W,a*d/D,t+.416);
                bearing(s,x0,q[2],q[1]-H,.186);
                timber(m,lower(q,.846),surface((x0+k*1.181)/W,a*d/D,t+.294),.144,.163,teak);
                leg(x0,q[2],H-.176,.377)
             }
             const pivot=surface(k*5.98/W,0,t+.353);
             pendant(s,pivot[0],pivot[2],pivot[1]-H,1.567,.459)
          }
       }
       if(!main){
          for(let a of S)for(let j=0;j<4;j++){
             const u=a*(.37+j*.085);
             const p=surface(u,-.501,t+.07),q=surface(u,.501,t+.07);
             timber(b,p,q,.036,.038,copper,brushed)
          }
          s.pot(x+3.159,z-2.326,H,.481)
       }
    }
    slab(0,0,22.941,15.67,H,ipe,0xbdab91);
    sail(0,0,10.369,6.674,4.153,true);
    const frontGlass=glassAt(s,0,0,10.52,6.797,4.01);
    for(let k of S){
       track(k*6.642,9.059,k*26,9.059,3.246,ipe,0xb29271);
       for(let j=0;j<5;j++)for(let d of S)leg(k*(10.57+j*3.32),9.059+1.336*d);
       fence(k*9.415,10.547,k*22.146,10.547);
       lamp(k*17.389,7.702,H,1.104);
       screen(s,k*10.369,-3.27,6.526,.026,3.271,PI*k*.5,frontGlass,3);
       screen(s,k*10.369,3.29,6.555,.026,3.271,PI*k*.5,frontGlass,3);
       for(let j=0;j<=7;j++)m.panel(k*10.636,H+1.711,-6.268+j*.317,.221,3.286,.066,0xb59977,oak,0,[0,k*.27,0]);
       m.panel(k*10.369,H+3.324,0,.273,.176,13.531,hardwood,oak);
       for(let j=0;j<=3;j++){
          const x=k*(1.375+j*2.946);
          far.panel(x,H-.387,0,.316,.246,15.417,hardwood,ipe);
          for(let v of S)leg(x,v*5.906,H-.246,.363)
       }
       for(let j=0;j<3;j++)far.panel(k*11.465,H-.071-j*.072,0,.102,.066,15.733,j===1?gun:teak,ipe)
    }
    solid(0,-6.633,20.63,.329,H,3.517,0xdbd3c2,stone);
    b.panel(0,H+.067,-6.441,20.41,.118,.083,hardwood,ipe);
    b.panel(0,H+3.426,-6.389,20.57,.184,.219,teak,oak);
    b.panel(0,H+3.328,-6.353,20.37,.026,.107,linen,light);
    for(let j=0;j<9;j++)b.panel(-9.624+j*2.423,H+1.746,-6.464,.019,3.247,.014,ash,brushed);
    s.shop(-5.433,-4.672,'海岸装备','OCEAN KIT','outerReef',
      ['socks','sun','goggles','sunscreen','kit']);
    s.bench(5.986,-3.86,'候潮休息');
    s.pot(8.239,-3.967);s.pot(-8.672,-3.967);
    trimRug(s,5.222,-2.147,5.58,4.529,0x98acae);
    solid(4.798,-1.543,1.702,.76,H,.345,teak,oak,'seat');
    b.panel(4.798,H+.381,-1.543,1.763,.082,.826,linen,stone,.033);
    teaSet(s,4.741,-1.529,.427);
    // A fitted daybed turns the end of the seating run towards the water.
    solid(8.126,-1.427,1.121,3.137,H,.302,teak,oak,'seat');
    b.panel(8.126,H+.399,-1.427,1.147,.222,3.163,linen,wool,.098);
    b.panel(8.411,H+.604,-2.622,.443,.462,.436,lagoon,wool,.088,[0,.294,.19]);
    b.panel(8.125,H+.536,-.423,1.163,.066,.531,0x98adae,wool,.028);
    boardHall(s);
    const cx=25.46,cz=18.064;
    waterRoom(s,cx,cz);
    for(let k of S){
       fence(cx+7.911*k,k<0?11.661:8.661,cx+7.911*k,27.737);
       fence(cx+7.871*k,27.94,cx+1.879*k,27.94);
       lamp(cx+6.891*k,26.717);
       for(let j=0;j<7;j++){
          const v=28.329+j*.336;
          if(k===1)slab(cx,v,3.408,.343,H-(j+1)*.245,ipe,tan,.134);
          b.panel(cx+k*1.733,H-.319-j*.242,v,.132,.734,.111,ash,brushed)
       }
    }
    s.use(cx,26.04,'从水屋下海',()=>Trips.pick('浅滩阶梯','沿正前方木梯可下海游泳。',[
       ['面向海湾','按前进键沿木梯下水。',()=>{P.yaw=PI-s.angle*rad;P.pitch=-.181}],
       ['回到主馆','前往蓝湾屋门口',()=>warpTo(s.id)]
    ]));
    // Throw from the lifeguard school to a practice float outside the
    // ferry channel. Only the ring moves; the player's own position stays.
    const office=-25.82;
    slab(office,10.313,10.528,15.842);
    for(let k of S)leg(office+4.721*k,17.492); // rear pair shared with the sail supports
    sail(office,6.836,4.473,3.461,3.746,false);
    s.bench(office,5.25,'救生亭休息');shoreSchool(s,office);
    const p=group('海上练习浮标',zone,-40.867,0,13.127),d=model(p,false);
    d.disc(0,.128,0,.729,.302,clay,plain,14);
    d.disc(0,.393,0,.336,.379,cream,plain,12);
    d.disc(0,1.626,0,.061,2.526,indigo,brushed,8);
    d.face([0,2.771,0],[1.158,2.477,0],[.019,2.217,0],[0,2.217,0],clay,wool);d.end();
    glow(-40.86,2.894,13.128);
    const ring=group('海上救生圈',zone),tr=model(ring,false);
    tr.hoop(0,0,0,.764,.128,clay,plain,'y',31);
    for(let k=0;k<4;k++)tr.panel(.768*cos(k*PI*.5),0,.768*sin(k*PI*.5),.231,.271,.234,cream,plain);
    tr.end();
    const reset=()=>{ring.position.set(-29.848,H+1.136,13.127);ring.rotation.z=-1.54};
    reset();
    m.panel(-29.876,H+.874,13.127,.145,1.736,.153,indigo,brushed);
    bodyAt(-29.876,13.127,.253,1.773,H,H+1.956,'post');
    moving.push([s,t=>{p.position.y=.083*sin(t*2.263);p.rotation.z=.056*cos(t*1.614)}]);
    s.play='调整方向和投掷力量，让救生圈套上浮标。';s.note='东侧海上救生亭开放练习。西边水屋可以下海游泳。';
    s.start=()=>{
      let aim=.226,power=46,dx=0,dz=0,start=0,inAir=false,won=false,distance=null;
      function set(a,f=0){
        if(inAir||won)return;
        aim=clamp(aim+a,-.64,.64);power=clamp(power+f,20,98);
        ring.position.set(-29.741,H+1.299,13.127+sin(aim)*3);
        ring.rotation.z=.05
      }
      const q={kind:'isleThrow10',title:'蓝湾救生亭'};
      q.buttons=[['KeyA','向左',()=>set(-.054)],['KeyD','向右',()=>set(.054)],
        ['KeyQ','减力',()=>set(0,-4)],['KeyR','加力',()=>set(0,4)],['Space','投圈',()=>{
          if(inAir||won)return;
          start=q.t;inAir=true;dx=-power*.162*cos(aim);dz=power*.162*sin(aim);distance=null
        },'main'],['KeyE','结束',()=>Trips.leave(true)]];
      q.tick=dt=>{
        if(!inAir&&!won)set(0);
        if(inAir){
          const u=clamp((q.t-start)/1.377,0,1);
          ring.position.set(-29.741+dx*u,L(H+1.299,.299,u)+9.81*1.377**2*u*(1-u)*.5,13.127+dz*u);
          ring.rotation.y=u*6.77;
          if(u===1){
            inAir=false;distance=hypot(ring.position.x+40.867,ring.position.z-13.127);
            if(distance<1.056){won=true;chime()}
          }
        }
        Trips.status(won?'成功套住浮标':'方向 '+Math.round(aim/rad)+'°　力度 '+power+'%',
          won?'救生练习完成　·　E 离开':distance!==null?'落点偏离 '+distance.toFixed(1)+' 米，调整后再来。':'调到 0° 对准浮标，改变力量控制距离。',power*.01)
      };
      q.lens=()=>Trips.gaze(eye(-27.5,8.38,19.134),eye(-35.341,2.244,13.127),65);
      q.free=reset;Trips.begin(q);set(0)
    };
    s.station=s.pt(-28.31,13.127);s.desk=s.use(-28.31,13.127,'投掷救生圈',s.start);
    s.tree(-16.538,-14.33,103);s.tree(17.216,-13.61,104);register(s)
 }

 // North inlet: a limewash windmill, a raised gabled workshop and its
 // fenced grazing meadow. Sails turn above head height even at the low tip.
 // Two sets of sixteen treads in a single opening. Coordinates are in
 // the farm's existing frame. Local +X is the sheltered entrance and
 // +Z is the plane swept by the sails. The mill never clips the footpath.
 function grainHouse1042(s,cx,cz,section,sails){
   const {m,far,H}=s,near=atelier(s,'青牧屿 · 石磨、筛具和钟轮',cx,cz,37);
   const kiln=0x694936,green=0x285552,flax=0xe7c995,pearl=0xf8eedb,iron=0x36444a,bronze=0xbb8c54;
   const radAt=h=>{
      const j=section.findIndex(p=>p[0]>h);
      if(j<1)return section.at(-1)[1];
      const [low,a]=section[j-1],[high,b]=section[j];return L(a,b,(h-low)/(high-low))
   };
   const lifts=[0,3.68,7.36],level=k=>H+lifts[k],at=(u,v,k=0)=>s.pt(cx+u,cz+v,level(k));
   const point=(u,h,v)=>[cx+u,H+h,cz+v],pt=(t,h,i=0)=>point((radAt(h)-i)*cos(t),h,(radAt(h)-i)*sin(t));
   const box=(u,v,w,d,h,a,key='cabinet',rot=0)=>bodyAt(cx+u,cz+v,w,d,H+h,H+a,key,rot/rad);
   const beam=(g,p,q,w,h,c=teak,mat=oak)=>timber(g,p,q,w,h,c,mat);
   const pin=(g,p,q,w=.021,c=bronze,mat=brushed,k=8)=>g.pole(p,q,w,c,mat,k);
   const circle=(g,r,h,t,c,mat=brushed,N=44,x=0,z=0)=>g.disc(...point(x,h,z),r,t,c,mat,N);
   const N=32,dt=TAU/N,reveal=.267;
   let cap;const door=[.0,2.82],glazing=glassAt(s,cx,cz,5.6,5.6,14);
   const side=(g,a,b,l,h,i,color,mat)=>g.face(pt(a,l,i),pt(a,h,i),pt(b,h,i),pt(b,l,i),color,mat);
   function jamb(a,l,h){
      far.face(pt(a,l),pt(a,h),pt(a,h,reveal),pt(a,l,reveal),tan,oak);
      beam(m,pt(a,l,.103),pt(a,h,.103),.268,.104,teak)
   }
   function sill(a,b,h,thick,color,mat,depth=.31){
      far.face(pt(a,h),pt(b,h),pt(b,h,reveal),pt(a,h,reveal),color,mat);
      beam(m,pt(a,h,.121),pt(b,h,.121),depth,thick,color,mat)
   }
   function stoneBay(a,b,l,h,k){
      if(h-l<.001)return;
      const rows=Math.ceil((h-l)/1.38);
      for(let i=0;i<rows;i++){
         const low=L(l,h,i/rows),high=L(l,h,(i+1)/rows);
         const color=high<.854?0x9c9484:low>12.383?walnut:k%3===1?0xe9dfcb:cream;
         side(far,a,b,low,high,0,color,low>12.383?ipe:stone);
         side(m,b,a,low,high,reveal,low>12.383?hardwood:0xe9ddbf,low>12.383?oak:stone);
         const p=pt(a,(low+high)*.5,.13),q=pt(b,(low+high)*.5,.13);
         railBody([p[0],p[2]],[q[0],q[2]],reveal+abs(radAt(low)-radAt(high)),H+low,H+high,'wall')
      }
   }
   for(let j=0;j<N;j++){
      const a=j*dt,b=a+dt;
      for(let k=0;k<3;k++){
         const low=lifts[k],high=k===2?12.39:lifts[k+1];
         const open=k===0&&(j===31||j===0);
         const bay=k===0?[3,4,9,10,15,16,27,28]:k===1?[0,1,5,6,10,11,15,16,21,22,26,27,30,31]:[0,1,4,5,10,11,15,16,20,21,26,27,30,31];
         const slot=bay.includes(j);
         if(open||slot){
            const h=open?door[0]:low+.917,t=open?door[1]:low+2.68;
            stoneBay(a,b,low,h,j);stoneBay(a,b,t,high,j);
            sill(a,b,t,.115,hardwood,oak);
            if(open){if(j===31)jamb(a,h,t);else jamb(b,h,t)}
            else{
               sill(a,b,h,.089,teak,oak,.39);
               side(far,a,b,h,t,.124,0x9bc8c7,glazing);
               jamb(a,h,t);if(!bay.includes((j+1)%N))jamb(b,h,t);
               beam(m,pt(a,h+1.248,.124),pt(b,h+1.248,.124),.095,.046,green,brushed);
               beam(m,pt((a+b)/2,h,.15),pt((a+b)/2,t,.15),.051,.051,green,brushed);
               const A=pt(a,h+.805,.131),B=pt(b,h+.805,.131);
               railBody([A[0],A[2]],[B[0],B[2]],.256,H+h,H+t,'glass')
            }
         }else stoneBay(a,b,low,high,j);
         if(!open)side(far,a,b,low+.089,low+.183,-.026,green,ipe);
         if(!open){
            sill(a,b,high-.133,.197,teak,oak,.383);
            if(j%2===0)beam(m,pt(a,low+.012,.282),pt(a,high-.137,.282),.142,.167,hardwood)
         }
      }
      for(const [l,h] of [[12.39,14.2],[14.2,16.04],[16.04,18.063]]){
         side(far,a,b,l,h,0,l>13?0x3d5b54:walnut,l>13?brushed:ipe);
         if(j%2===0)pin(far,pt(a,l,-.013),pt(a,h,-.013),.042,bronze);
         const p=pt(a,l),q=pt(b,l),r=pt(a,h),u=pt(b,h);
         // The cap is an inaccessible pitched roof. Follow each face.
         if(!cap)cap=roofSheet(s,.17);
         cap(p,q,u,r)
      }
   }
   circle(far,.198,18.086,.101,bronze);circle(m,radAt(12.39),12.316,.174,hardwood,ipe);
   for(let i=-8;i<=8;i++){const z=i*.472;box(0,z,2*sqrt(max(.05,radAt(12.39)**2-z*z)),.473,12.229,12.39,'roof')}
   box(0,0,.372,.372,18.011,18.137,'roof');
   // A second, low arc landing joins the old speed lever and the east
   // threshold. Leave the full sweep in front of the rotor unoccupied.
   s.track(cx,5.692,cx+6.944,5.692,2.127,ipe,tan);
   s.track(cx+6.944,5.692,cx+6.944,cz,2.127,ipe,tan);
   s.slab(cx+6.067,cz,3.65,2.274,H,ipe,tan,.163);
   for(let d of S){
      const v=d*.942;
      m.panel(...point(5.356,1.362,v),.312,2.724,.14,hardwood,oak);
      m.panel(...point(5.529,1.395,v),.037,2.631,.037,bronze,brushed);
      m.panel(...point(5.511,2.586,v*.743),.21,.075,.229,pearl,light);
      // Fixed, drawn-back oak leaves and bronze strap hinges.
      const turn=d*.307;
      m.panel(...point(5.211,1.324,d*1.504),.122,2.647,.926,green,ipe,.028,[0,-turn,0]);
      for(let h of [.289,2.189])m.panel(...point(5.284,h,d*1.505),.033,.092,.921,bronze,brushed,0,[0,-turn,0]);
      box(5.211,d*1.504,.159,.94,0,2.65,'door',-turn)
   }
   m.panel(...point(5.536,3.194,0),.138,.664,2.647,green,ipe,.044);
   s.label(cx+5.608,H+3.195,cz,'青牧磨坊','GRAIN   /   WIND',2.009,PI/2);
   for(let i=-5;i<=5;i++)m.panel(...point(6.188,2.833,i*.227),1.381,.091,.218,i%2?teak:tan,oak,0,[0,0,-.091]);
   for(let d of S)beam(m,point(5.461,2.178,d*.983),point(6.438,2.804,d*.983),.109,.114,teak);
   box(6.186,0,1.434,2.487,2.703,2.961,'roof');
   s.glow(cx+5.842,H+2.627,cz);
   // Cut a real stair well. The walkable flags and each finished floor
   // strip are co-located. Keep both ends open on every landing.
   const half=2.29,F=-1.894,W=1.428,B=F-W*.5,A=F+W*.5;
   // A continuous stone footing buries the exposed ends of the floor
   // in the grass. Its cap is recessed beneath the entry boards.
   circle(far,5.692,-.175,.318,0xa8997b,stone,64);
   circle(far,5.68,-.058,.054,green,ipe,64);
   for(let k=0;k<3;k++){
      const h=lifts[k],R=radAt(h)-.061;
      const L0=Math.ceil((R+B)/.344),L1=Math.ceil((R-A)/.344);
      const slab=(lo,hi,u,v)=>{
        if(hi-lo<.004||v-u<.004)return;
        const w=hi-lo,d=v-u,x=(hi+lo)/2,z=(u+v)/2;
        const arcWidth=z=>sqrt(max(0,R*R-z*z)),edge=(z,t,r)=>point(r===0?(lo<0?-arcWidth(z):lo):(hi>0?arcWidth(z):hi),t,z);
        far.face(edge(u,h,0),edge(v,h,0),edge(v,h,1),edge(u,h,1),k?tan:0xcca97e,ipe);
        far.face(edge(u,h-.19,0),edge(u,h-.19,1),edge(v,h-.19,1),edge(v,h-.19,0),hardwood,ipe);
        box(x,z,w,d+.001,h-.19,h,'slab');
        const xn=lo<0?-arcWidth(u+.018):lo,xp=hi>0?arcWidth(u+.018):hi;
        near.panel(...point(.5*(xn+xp),h+.001,u+.018),xp-xn,.003,.014,walnut,ipe);
        if(w>3&&abs(z)<R-.45)for(let j of [-1,1])near.disc(...point(x+j*w*.365,h+.003,u+.163),.012,.004,bronze,brushed,6)
      };
      for(const [z1,z2,count] of [[-R,B,L0],[B,A,5],[A,R,L1]])for(let i=0;i<count;i++){
         const u=L(z1,z2,i/count),v=L(z1,z2,(i+1)/count),r=sqrt(max(0,R*R-((u+v)*.5)**2));
         if(k&&z1===B){slab(-r,-half,u,v);slab(half,r,u,v)}
         else slab(-r,r,u,v)
      }
      if(k){
         for(let d of S)far.panel(...point(d*half,h-.096,F),.031,.193,W,walnut,oak);
         for(let d of [B,A]){
            m.panel(...point(0,h-.143,d),4.64,.291,.125,kiln,ipe);
            m.panel(...point(0,h+.046,d),4.59,.091,.143,bronze,brushed);
            pin(m,point(-half,h+1.047,d),point(half,h+1.047,d),.055,teak,oak);
            for(let i=0;i<=14;i++){
               const x=L(-half,half,i/14);
               pin(m,point(x,h,d),point(x,h+1.063,d),i%7?.014:.044,i%7?iron:bronze)
            }
            box(0,d,half*2,.108,h-.296,h+1.082,'rail')
         }
      }
      const ceiling=k===2?12.218:h+3.481;
      for(let j=0;j<16;j++){
         const a=j*PI/8,u=radAt(ceiling)-.219;
         if(k<2&&sin(a)<-.145)continue;
         beam(m,point(.181*cos(a),ceiling-.086,.181*sin(a)),point(u*cos(a),ceiling-.086,u*sin(a)),.167,.177,kiln);
         if(j%3===0){
            const x=(u-.714)*cos(a),z=(u-.714)*sin(a);
            pendant(s,cx+x,cz+z,ceiling-.162,k===2?1.57:.489,.246)
         }
      }
      s.glow(cx+1.713,H+h+2.638,cz+.441,.733)
   }
   for(let k=0;k<2;k++){
      const h=lifts[k],N=16,dx=2*half/N,dy=3.68/N;
      for(let j=0;j<N;j++){
         const u=-half+(j+.5)*dx,y=h+(j+1)*dy;
         m.panel(...point(u,y-.053,F),dx+.011,.106,W,teak,oak);
         m.panel(...point(u-dx*.445,y-dy*.54,F),.038,dy,W-.081,kiln,ipe);
         near.panel(...point(u-dx*.416,y+.002,F),.027,.006,W-.14,j%4?bronze:pearl,j%4?brushed:light);
         box(u,F,dx+.004,W,y-dy-.023,y,'stair')
      }
      for(const d of [B,A]){
         beam(m,point(-half,h+.062,d),point(half,h+3.732,d),.103,.238,walnut);
         for(let j=0;j<=8;j++){
            const x=half*(j/4-1),y=h+j*dy*2;
            pin(m,point(x,y,d),point(x,y+1.042,d),.028,iron);
            if(j<8)box(x+dx,d,2*dx+.004,.102,y-.036,y+1.521,'rail')
         }
         pin(m,point(-half,h+1.064,d),point(half,h+4.744,d),.051,teak,oak);
         pin(m,point(-half,h+.713,d),point(half,h+4.393,d),.016)
      }
   }
   // Common power train, with the sail axle, brake wheel and the
   // lantern pinion in mesh. A sliding shoe feeds the millstone below.
   const metal=brushed,oat=0xd9ac69;
   const rotor=(name,x,h,z)=>{
      const node=group(name,s.zone,cx+x,H+h,cz+z),q=model(node,false);
      visibility(node,s.hub.x+cx+x,H+h,s.hub.z+cz+z,64);return {node,q}
   };
   function wheel(q,r,teeth,back=false){

      const band=(R,t,w,c)=>q.hoop(0,0,0,R,t,c,w,back?'z':'y',36);
      const block=(x,y,z,w,h,d,a,c)=>q.panel(x,back?-z:y,back?y:z,w,h,d,c,oak,0,
        back?new T.Quaternion().setFromAxisAngle(new V(1,0,0),PI/2).multiply(new T.Quaternion().setFromAxisAngle(Y,a)):[0,a,0]);
      for(let j=0;j<4;j++)block(0,0,0,.076,.091,r*1.82,j*PI/4,hardwood);
      band(r*.89,.059,oak,teak);band(r*.82,.026,metal,bronze);
      for(let i=0;i<teeth;i++){
         const a=i*TAU/teeth;
         block(r*.997*sin(a),0,r*.997*cos(a),r*2.37/teeth,.096,.134,a,i%6?tan:teak)
      }
      pin(q,back?[0,0,-.127]:[0,-.127,0],back?[0,0,.127]:[0,.127,0],.159,bronze,metal,16)
   }
   const drive=rotor('青牧 · 榫齿与制动轮',0,10.618,2.009),cog=rotor('青牧 · 立轴冠轮',0,10.008,1.128);
   wheel(drive.q,.582,24,true);wheel(cog.q,.861,36);drive.q.end();
   cog.q.disc(0,-3.703,0,.127,7.438,tan,oak,13);
   for(let i of S)cog.q.panel(i*.131,-3.703,0,.017,7.408,.029,teak,ipe);
   for(let y of [3.182,3.886,6.94,7.755,9.415])cog.q.disc(0,y-10.008,0,.166,.121,copper,brushed,16);
   cog.q.end();
   pin(m,point(0,10.618,1.669),point(0,10.618,5.963),.157,walnut,ipe,18);
   for(let z of [1.836,2.324,3.33,4.086]){
      pin(m,point(0,10.618,z-.089),point(0,10.618,z+.089),.19,bronze,metal,17)
   }
   for(let d of S){
      beam(m,point(d*1.127,7.36,2.67),point(d*1.127,10.236,2.67),.217,.218,kiln);
      box(d*1.127,2.67,.231,.231,7.36,10.29,'post');
      beam(m,point(d*1.127,9.425,2.67),point(d*.416,10.226,2.67),.159,.164,teak)
   }
   m.panel(...point(0,10.293,2.67),2.562,.224,.293,tan,oak);
   m.panel(...point(0,10.47,2.67),.626,.136,.348,bronze,metal,.034);
   box(0,2.67,2.543,.311,10.174,10.493,'beam');
   box(0,2.818,.371,2.435,10.397,10.837,'beam');
   box(0,2.000,1.391,.154,9.941,11.298,'gear');
   box(0,1.128,1.871,1.875,9.843,10.166,'gear');
   const mill=rotor('青牧 · 辐沟石轮',0,.949,1.128);
   mill.q.disc(0,0,0,1.058,.219,0xa69c8c,stone,44);
   mill.q.disc(0,.004,0,1.066,.036,bronze,metal,44);
   for(let i=0;i<24;i++){
      const a=i*TAU/24;
      mill.q.panel(.722*sin(a),.113,.722*cos(a),.021,.006,.599,kiln,ipe,0,[0,a-.132,0]);
      if(i%3===0)mill.q.disc(.911*sin(a),.115,.911*cos(a),.019,.017,bronze,metal,7)
   }
   mill.q.disc(0,.137,0,.439,.056,iron,metal,23);
   mill.q.disc(0,.731,0,.126,1.529,tan,oak,12);
   for(let d of S)mill.q.panel(d*.124,.731,0,.017,1.514,.029,teak,ipe);
   for(let y of [.191,1.222]){
      mill.q.disc(0,y,0,.168,.116,bronze,metal,14)
   }
   mill.q.end();
   circle(m,1.113,.14,.28,hardwood,ipe,36,0,1.128);
   circle(m,1.074,.543,.536,0xbeb2a1,stone,36,0,1.128);
   circle(m,1.104,.782,.056,teak,oak,36,0,1.128);
   for(let i=0;i<16;i++){
      const a=i*TAU/16;
      near.panel(...point(1.074*sin(a),.552,1.128+1.074*cos(a)),.046,.406,.027,0x988977,stone,0,[0,a,0])
   }
   // The hopper narrows into the feed shoe. Its boards have a thickness,
   // with lateral uprights and a shallow grain surface just below the rim.
   for(let d of S){
      beam(m,point(d*1.087,.21,1.132),point(d*1.087,1.946,1.132),.115,.112,teak);
      beam(m,point(d*1.087,1.92,1.132),point(d*.618,1.92,1.132),.115,.12,walnut);
      const edge=(p,t)=>point(d*(.211+.471*t),1.29+.713*t,1.128+p*(.221+.364*t));
      for(let i=0;i<5;i++){
         const l=i*.2,u=l+.198;
         m.face(edge(-1,l),edge(1,l),edge(1,u),edge(-1,u),i===3?hardwood:teak,ipe);
         const end=(e,t)=>point(e*(.211+.471*t),1.29+.713*t,1.128+d*(.221+.364*t));
         m.face(end(-1,l),end(1,l),end(1,u),end(-1,u),i===3?walnut:tan,oak)
      }
      beam(m,edge(-1,1),edge(1,1),.073,.067,hardwood);
      beam(m,point(-.717,2.003,1.128+d*.584),point(.717,2.003,1.128+d*.584),.073,.067,hardwood);
      for(let j of S)pin(near,edge(j,0),edge(j,1),.022)
   }
   m.panel(...point(0,1.886,1.128),1.211,.036,1.04,oat,wool);
   for(let j=0;j<42;j++){
      const a=j*2.4,r=.232+.292*hash(j,431);
      near.bulb(...point(r*sin(a),1.907,1.128+.824*r*cos(a)),.022,.011,.047,j%2?flax:oat,wool,[0,a,0])
   }
   box(0,1.128,2.228,2.228,0,1.096,'machine');
   box(0,1.128,2.271,1.161,1.092,2.024,'hopper');
   box(0,1.128,.311,.311,2.016,10.62,'shaft');
   // Canvas sacks with fluted seams, knots and an inward rolled mouth.
   function bin(x,z,h,k){
      const s=.864+.135*k,r=.333*s;
      const p=(u,t)=>{
         const a=TAU*u,R=r*(.762+.264*sin(t*PI)-.572*t**6+.045*sin(9*a+t)+.026*cos(6*a-t));
         return point(x+R*cos(a)+.082*t*t,h+t*s*.878,z+R*.912*sin(a))
      };
      for(let j=0;j<22;j++)for(let i=0;i<10;i++){
         const a=j/22,b=(j+1)/22,l=i*.1,u=l+.1;
         near.face(p(a,l),p(a,u),p(b,u),p(b,l),i===3||i===7?(k===1?green:clay):j===11?0x9d8062:flax,wool)
      }
      near.hoop(...point(x+.078,h+.851*s,z),r*.319,.016,hardwood,ipe,'y',14);
      near.bulb(...point(x+.084,h+.873*s,z),.103,.052,.087,flax,wool);
      box(x,z,.662*s,.603*s,h,h+.898*s,'sack')
   }
   for(const [x,z,k] of [[-3.37,2.324,2],[-2.871,2.914,1],[-2.278,3.419,0]])bin(x,z,0,k);
   // Oval packing table, turned scoops, measures and folded paper bags.
   for(const d of S)m.panel(...point(-3.773,.415,.197+.836*d),.81,.811,.108,walnut,oak);
   m.panel(...point(-3.773,.865,.197),1.057,.104,2.422,tan,oak,.047);
   box(-3.773,.197,1.046,2.422,0,.919);
   for(let j of [-1,0,1]){
      const z=.191+j*.753;
      turned(near,cx-3.691,H+.917,cz+z,[[0,0],[.156,0],[.227,.261],[.211,.275],[.19,.26],[.14,.043],[0,.043]],j===0?clay:green,plain);
      pin(near,point(-3.563,1.113,z),point(-3.293,1.241,z),.021,teak,oak);
      near.disc(...point(-3.691,1.104,z),.175,.012,j>0?pearl:oat,wool,20)
   }
   const tray=rotor('青牧 · 往复筛框',-2.223,lifts[1]+1.012,1.609);
   const C=lifts[1];
   for(let d of S){
     for(let j of S)m.panel(...point(-2.223+.754*d,C+.417,1.609+j*.471),.083,.843,.084,teak,ipe);
     m.panel(...point(-2.223,C+.812,1.609+d*.464),1.933,.164,.116,green,oak);
     tray.q.panel(d*.87,0,0,.089,.214,1.217,teak,oak);
     tray.q.panel(0,.007,d*.561,1.711,.231,.096,teak,oak);
     for(let i=-1;i<=1;i++)tray.q.panel(d*.88,.003,.457*i,.102,.076,.094,bronze,brushed)
   }
   tray.q.panel(0,-.053,0,1.721,.033,1.11,0x9d9880,wool);
   for(let j=-17;j<=17;j++)tray.q.panel(j*.047,-.026,0,.007,.011,1.073,sap,ipe);
   for(let j=-11;j<=11;j++)tray.q.panel(0,-.024,j*.046,1.685,.012,.007,flax,ipe);
   for(let j=0;j<61;j++){
      const a=hash(j,338)*TAU,r=.069+.625*hash(j,297);
      tray.q.bulb(r*cos(a),.011,.62*r*sin(a),.027,.017,.051,j%3?oat:cream,wool,[0,a,0])
   }
   tray.q.end();
   box(-2.223,1.609,2.143,1.223,C,C+1.153,'table');
   for(let i=0;i<2;i++)bin(1.697+.121*i,2.112+i*.824,C,i);
   // A lined collection trough fits below the reciprocating screen.
   for(let j of S){
      const P=(t,v)=>point(-2.223+v*(.343+.381*t),C+.291+.432*t,1.609+j*(.237+.23*t));
      const Q=(t,v)=>point(-2.223+j*(.343+.381*t),C+.291+.432*t,1.609+v*(.237+.23*t));
      m.face(P(0,-1),P(0,1),P(1,1),P(1,-1),teak,oak);
      m.face(Q(0,-1),Q(0,1),Q(1,1),Q(1,-1),tan,oak);
      m.panel(...point(-2.223,C+.72,1.609+.414*j),1.498,.091,.062,copper,brushed);
      m.panel(...point(-2.223+.727*j,C+.344,1.609),.083,.135,1.073,green,oak)
   }
   m.panel(...point(-2.223,C+.145,1.609),.836,.29,.628,hardwood,ipe);
   m.panel(...point(-2.223,C+.148,1.296),.657,.208,.022,teak,oak);
   pin(near,point(-2.331,C+.151,1.256),point(-2.114,C+.151,1.256),.017);
   // Grading bench, with two graduated stock hoppers and a sample rail.
   const U=3.634,D=.703;
   m.panel(...point(U,C+.457,D),.789,.894,2.267,green,ipe,.043);
   m.panel(...point(U,C+.932,D),.907,.094,2.342,teak,oak,.029);
   for(let i=-2;i<=2;i++){
      const v=D+.431*i,h=.446+i*.087;
      turned(near,cx+U,H+C+.981,cz+v,[[0,0],[.137,.01],[.142,h],[.126,h+.023],[.112,h+.04],[0,h+.04]],i===-2?pearl:i<1?oat:clay,wool);
      for(let k of [.011,h-.031,h+.046])circle(near,.149,C+.981+k,.039,bronze,brushed,13,U,v);
      circle(near,.044,C+1.063+h,.041,hardwood,oak,10,U,v);
      pin(m,point(U-.412,C+.32,v),point(U-.412,C+.654,v),.016,bronze)
   }
   box(U,D,.907,2.334,C,C+1.749);
   for(let d of S){
      const x=-2.222+.632*d;
      m.panel(...point(x,C+1.112,2.348),.079,2.22,.095,teak,oak)
   }
   const p0=point(-2.222,C+2.192,2.348);
   m.panel(...p0,1.427,.132,.148,teak,oak);
   for(let j=0;j<2;j++){
      const x=-2.222+(j-.5)*.674;
      pin(m,point(x,C+2.187,2.315),point(x,C+2.071,2.249),.022);
      near.hoop(...point(x,C+1.805,2.238),.276,.037,tan,oak,'z',22);
      m.pole(point(x,C+1.805,2.213),point(x,C+1.805,2.263),.263,sap,wool,21);
      for(let k=-6;k<=6;k++){
         const L=.037*k,h=sqrt(.0676-L*L);
         pin(near,point(x+L,C+1.804-h,2.208),point(x+L,C+1.804+h,2.208),.004,hardwood,ipe,4);
         if(j)pin(near,point(x-h,C+1.804+L,2.208),point(x+h,C+1.804+L,2.208),.004,hardwood,ipe,4)
      }
   }
   box(-2.223,2.348,1.358,.24,C,C+2.261,'rack');
   // Guard the live drive and seat the upper shaft in a split sleeve.
   const B3=lifts[2];
   for(let k of [1,2]){
      const h=lifts[k];
      circle(m,.411,h+.047,.094,green,ipe,22,0,1.128);
      circle(m,.259,h+.113,.061,copper,brushed,22,0,1.128);
      for(let j=0;j<8;j++){
        let a=j*PI/4;
        circle(near,.032,h+.103,.028,bronze,brushed,6,.333*cos(a),1.128+.333*sin(a))
      }
      box(0,1.128,.751,.759,h,h+.159,'collar')
   }
   for(let i=0;i<10;i++){
      const t=i*PI/5,u=.721*cos(t),v=1.128+.721*sin(t);
      pin(m,point(u,B3,v),point(u,B3+1.075,v),.034,green);
      circle(near,.069,B3+.053,.106,copper,brushed,9,u,v)
   }
   for(let h of [.249,.697,1.038])m.hoop(...point(0,B3+h,1.128),.721,h>1?.053:.016,h>1?teak:bronze,h>1?oak:brushed,'y',28);
   box(0,1.128,1.488,1.488,B3,B3+1.099,'millGuard');
   // The regulator lever points down or up with the outside speed lever.
   const px=1.981,pz=2.261;
   circle(m,.296,B3+.078,.156,hardwood,oak,22,px,pz);
   circle(m,.149,B3+.557,.943,green,ipe,22,px,pz);
   pin(m,point(px,B3+1.091,pz-.083),point(px,B3+1.091,pz+.082),.367,tan,oak,28);
   near.hoop(...point(px,B3+1.091,pz-.095),.344,.021,copper,brushed,'z',32);
   for(let j=-4;j<=4;j++){
      const a=j*.252;
      pin(near,point(px+.282*sin(a),B3+1.091+.282*cos(a),pz-.092),point(px+.314*sin(a),B3+1.091+.314*cos(a),pz-.092),.011,hardwood)
   }
   const lever=rotor('青牧 · 风轮调速杆',px,B3+1.091,pz-.132);
   pin(lever.q,[0,0,0],[0,.519,0],.029,copper);
   lever.q.bulb(0,.523,0,.077,.092,.083,clay,ipe);lever.q.end();
   box(px,pz-.076,.744,.531,B3,B3+1.581,'regulator');
   // Short, axially sliding sleeve, downstream of the spinning pinion.
   const bridge=rotor('青牧 · 离合铜套',0,2.491,1.128);
   bridge.q.disc(0,0,0,.193,.261,copper,brushed,16);
   for(let h of [-.119,.119])bridge.q.disc(0,h,0,.237,.048,iron,brushed,16);
   bridge.q.end();
   // The wind vane index is driven by the real shaft, not a separate clock.
   let engaged=true,sift=0;
   moving.push([s,(t,dt)=>{
      drive.node.rotation.z=sails.rotation.z;cog.node.rotation.y=-sails.rotation.z*2/3;
      lever.node.rotation.z=clamp((s.spin1042-.224)*8.434,-.991,.991);
      bridge.node.position.y=H+(engaged?2.491:2.854);
      if(engaged)mill.node.rotation.y-=dt*(s.spin1042||.193)*2/3;
      if(sift>0){sift=max(0,sift-dt);tray.node.position.x=cx-2.223+.098*sin(sift*18.84)*min(1,sift)}
   }]);
   const actions=[
      s.use(cx+1.817,cz+.659,'石磨 · 开合离合器',()=>{engaged=!engaged;toast(engaged?'石轮接上风轴，开始磨粉。':'石轮已停，楼上风轴仍在运转。')},1.367,H),
      s.use(cx-1.973,cz+.388,'筛框 · 试筛麦粒',()=>{sift=5;toast('轻轻往复，让细粉穿过筛面。')},1.288,level(1)),
      s.use(cx+1.769,cz+1.09,'风轮 · 调整叶片转速',s.shift1042,1.396,level(2))
   ];
   for(let k=0;k<3;k++){
      const h=lifts[k],t=[12.5,3.5,13][k]*dt,angle=-PI/2-t;
      const title=['石磨与量斗','风筛与麦仓','冠轮传动'][k],R=radAt(h+1.935)-.534;
      const wallPoint=(u,y,d)=>point((R-d)*cos(t)+u*sin(t),h+y,(R-d)*sin(t)-u*cos(t));
      m.panel(...wallPoint(0,1.941,0),1.949,.576,.11,green,ipe,.019,[0,angle,0]);
      s.label(...wallPoint(0,1.941,.065),title,(k+1)+' F   /   WINDMILL',1.673,angle);
      for(let d of S)pin(near,wallPoint(d*.615,1.925,-.025),wallPoint(d*.615,1.925,-.278),.032);
      box(R*cos(t),R*sin(t),1.94,.145,h+1.632,h+2.246,'sign',angle)
   }
   s.mill1042={at,lifts,actions,x:cx,z:cz,drive:drive.node,sieve:tray.node,stone:mill.node};
   near.end()
 }

 function farm(){
   const s=make(11,'青牧屿','风车与织造坊',-42,-2261,-1,53,1.786,spruce);
   const {H,far,m,b,solid,slab,track,eye,use,label,glow,lamp,tree,fence,zone}=s;
   const outer=glassAt(s,0,0,10.883,6.737,4.63);
   slab(0,0,23.706,14.613,H,oak,0xb09a73);
   for(let j of S){
      solid(j*10.851,0,.344,13.619,H,4.507,0xd2c7a8,stone);
      screen(s,j*6.515,6.607,8.417,.783,3.138,0,outer,5,true);
      solid(j*6.559,6.694,8.382,.177,H,.842,0x899396,stone);
      // Folded standing seam with a recessed cedar soffit. The same
      // pitched halves register the landing sheets including overhangs.
      const roof=(x,z)=>[j*x,H+8.623-x*(3.946/12.382),z];
      const p=roof(12.382,-8.178),q=roof(12.382,8.178),r=roof(0,8.178),t=roof(0,-8.178);
      far.face(p,q,r,t,0x857c73,brushed);
      far.face(lower(t,.269),lower(r,.269),lower(q,.269),lower(p,.269),sap,oak);
      roofSheet(s,.269)(p,q,r,t);
      for(let e of [[p,q],[q,r],[t,p]])timber(far,lower(e[0],.132),lower(e[1],.132),.212,.267,0xd3d0bf,brushed);
      for(let k=1;k<19;k++){
         const x=k*.654;
         timber(m,lower(roof(x,-8.17),-.026),lower(roof(x,8.17),-.026),.044,.051,0x68625a,brushed)
      }
      for(let z of S){
         for(let k=0;k<6;k++){
            const u=1.8*k,v=u+1.801,edge=x=>[j*x,H+4.439,z*6.637];
            const A=lower(roof(u,z*6.637),.207),B=lower(roof(v,z*6.637),.207);
            m.face(A,B,edge(v),edge(u),z<0?0xc7b395:0x657a72,z<0?oak:ipe);
            railBody([A[0],A[2]],[B[0],B[2]],.188,H+4.442,A[1],'wall')
         }
      }
      m.panel(j*10.791,H+4.718,0,.424,.547,13.587,hardwood,ipe);
      for(let k=-2;k<=2;k++){
         const z=k*3.089;
         bearing(s,j*10.591,z,4.411,.187);
         timber(m,[j*10.459,H+3.317,z],[j*9.286,H+4.386,z],.169,.213,teak);
         b.panel(j*10.584,H+4.23,z,.539,.072,.493,gun,brushed)
      }
      m.panel(j*5.399,H+4.172,6.607,10.799,.616,.253,0x657a72,ipe);
      for(let t=0;t<15;t++){
         const x=j*(.251+t*.762),h=8.231-.27*t;
         m.panel(x,H+(h+3.712)/2,6.736,.064,h-3.712,.186,cream,oak);
      }
      for(let k=-12;k<=12;k++)timber(m,lower(roof(12.282,k*.662),.329),lower(roof(0,k*.662),.329),.119,.141,teak,oak);
      for(let k=-2;k<=2;k++){
         const z=k*3.089;
         m.pole([j*10.898,H+4.199,z],[0,H+8.173,z],.187,walnut,ipe,7);
         if(j<0)m.panel(0,H+4.382,z,21.821,.264,.188,tan,oak)
      }
      for(let k=0;k<6;k++){
         const x=j*(2.382+1.612*k);
         solid(x,6.722,.154,.252,H,4.32,walnut,oak,'post')
      }
      s.pot(j*9.343,4.96,H,.641)
   }
   solid(0,-6.523,21.448,.191,H,4.56,0xbda279,oak);
   solid(0,6.647,4.522,.207,H+3.806,.591,spruce,ipe);
   m.panel(0,H+8.613,0,.31,.143,16.47,ash,brushed);
   m.panel(0,H+4.286,0,.192,.214,13.673,teak,oak);
   trimRug(s,-6.311,-.368,4.381,4.479,0xbabab1);
   solid(-6.356,.658,1.743,.806,H,.384,teak,oak,'seat');
   teaSet(s,-6.356,.658,.384);
   for(let k=-2;k<=2;k++){
      m.disc(3.946*k,H+3.71,-.351,.029,1.267,coal,brushed,6);
      b.disc(3.946*k,H+3.191,-.351,.336,.329,copper,brushed,11);
      b.disc(3.946*k,H+3.002,-.351,.31,.06,cream,light,11);
      glow(3.946*k,H+2.915,-.35)
   }
   s.shop(6.584,-4.396,'牧场鲜市','MILK   /   FARM','outerFarm',
     ['berry','bread','milk','jam','flowers'],['牧场 · 食材篮','farmers'],4.007);
   s.bench(-6.519,-1.776,'织工休息椅');
   // Wooden handloom. The selected shuttle inserts one strip at a time.
   const yarn=[0xc46042,0x518879,0xf0cb74,0x2a5775],names=['陶红','草绿','麦黄','靛蓝'];
   const pattern=[1,2,0,3,2,1],strips=[];
   solid(0,-2.916,4.579,1.614,H,.911,walnut,ipe,'cabinet');
   for(let w of S){
      solid(2.066*w,-3.165,.223,.241,H,3.219,tan,oak,'post');
      m.panel(0,H+1.98+w*1.041,-3.213,4.182,.162,.213,tan,oak);
      m.pole([2.041*w,H+.062,-2.079],[2.047*w,H+1.818,-3.164],.081,walnut,oak)
   }
   m.panel(0,H+2.048,-3.288,3.926,2.216,.081,bone,wool);
   for(let k=0;k<58;k++)b.panel((k-28.5)*.066,H+2.02,-3.234,.016,2.013,.022,cream,wool);
   for(let i=0;i<6;i++){
     const p=group('纬线 '+(i+1),zone,0,H+1.23+i*.286,-3.185),q=model(p,false);
     q.panel(0,0,0,3.77,.276,.05,yarn[pattern[i]],wool);
     for(let j=-5;j<=5;j++)q.panel(j*.337,0,.03,.107,.102,.014,cream,wool,0,[0,0,PI*.25]);
     q.end();strips.push(p)
   }
   for(let k=0;k<4;k++){
      const x=k*.482-.71;
      b.disc(x,H+1.061,-2.412,.166,.299,yarn[k],wool,12);
      b.disc(x,H+1.222,-2.413,.184,.039,tan,oak,10)
   }
   const shuttle=group('木梭',zone,0,H+1.584,-2.681),q=model(shuttle,false);
   q.bulb(0,0,0,.457,.087,.127,copper,oak);q.end();
   s.note='谷仓里可以织一幅海岛挂毯，西边是风车，东边有牧场。';
   s.play='按图案上的颜色换线，送梭穿过经线。';
   s.start=()=>{
      let completed=0,chosen=0,last=-1,wrong=false;
      const a={kind:'isleWeave10',title:'青牧屿 · 手摇织机'};
      const set=()=>strips.forEach((g,i)=>g.visible=i<completed);
      a.buttons=[['KeyA','上一色',()=>chosen=(chosen+3)%4],['KeyD','下一色',()=>chosen=(chosen+1)%4],
       ['Space','送梭',()=>{
         if(completed===pattern.length)return;
         last=a.t;wrong=chosen!==pattern[completed];
         if(!wrong){completed++;set();chime()}
       },'main'],['KeyE','离开',()=>Trips.leave(true)]];
      a.tick=()=>{
         const done=completed===pattern.length,k=completed%2?1:-1;
         shuttle.position.x=1.273*k*(2*R8.smooth(last,last+.374,a.t)-1);
         shuttle.position.y=H+1.255+.267*completed;
         Trips.status(done?'挂毯完成':('第 '+(completed+1)+' 行 · 需要'+names[pattern[completed]]),
           done?'完成六行织纹　·　E 返回谷仓':(wrong&&a.t-last<1.2?'试试另一色　':'')+'当前线色　'+names[chosen],completed/6)
      };
      a.lens=()=>Trips.gaze(eye(.032,H+2.216,1.351),eye(0,H+1.977,-3.211),51);
      a.free=()=>{strips.forEach(g=>g.visible=true);shuttle.position.set(0,H+1.584,-2.681)};
      set();Trips.begin(a)
   };
   s.desk=use(0,-1.33,'操作织机',s.start);s.station=s.pt(0,-1.33);
   // At the mill end of the barn the wall rack is a graduated wool store.
   // The seats look towards a free-standing woven return. Visitors can
   // pass behind either screen without using the central loom aisle.
   {
      const q=atelier(s,'青牧 · 梳毛与纺纱',0,0,37);
      const colors=[0x53736b,0xab5238,0xe1b662,0xa9b5ab,0xefe4c3,0x365973];
      const A=-6.269,B=-5.784;
      function skein(x,y,z,t,side=false){
         const g=new T.LatheGeometry([[0,0],[.107,0],[.139,.019],[.146,.084],[.147,.264],[.117,.319],[.014,.324]].map(p=>new T.Vector2(...p)),15);
         q.primitive(g,x,y,z,1,1,1,t,wool,side?[PI/2,0,0]:null);
         if(side){
            for(let j of [0,.306])q.pole([x,y,z+j],[x,y,z+j+.018],.157,tan,oak,15);
            q.pole([x,y,z+.322],[x,y,z+.351],.047,walnut,ipe,11)
         }else{
            for(let j of [0,.307])q.disc(x,y+j+.009,z,.161,.018,tan,oak,14);
            q.disc(x,y+.338,z,.041,.034,walnut,oak,11)
         }
      }
      for(let j=0;j<5;j++){
         const x=A+(j-2)*1.217;
         m.panel(x,H+1.437,B,.083,2.874,.713,hardwood,ipe);
         for(let i=0;i<2;i++)m.panel(x,H+.276+i*2.282,B+.349,.116,.036,.034,copper,brushed)
      }
      for(let i=0;i<=5;i++){
         const y=H+.118+i*.554;
         m.panel(A,y,B,5.014,.074,.724,teak,oak);
         q.panel(A,y-.043,B+.305,4.959,.019,.036,cream,light);
         if(i===5)break;
         for(let j=0;j<4;j++){
            let x=A+(j-1.5)*1.217,K=colors[(i+3*j)%6];
            if(i%2===j%2){
               for(let u=0;u<3;u++){
                  q.panel(x,y+.102+u*.114,B,.967,.126,.529,u%2?K:bone,wool,.057);
                  q.panel(x,y+.1+u*.114,B+.268,.126,.109,.012,i%2?spruce:clay,wool)
               }
            }else for(let k of [-1,0,1])skein(x+.369*k,y+.186,B-.121,k%2?K:colors[(i+2*j)%6],true)
         }
      }
      m.panel(A,H+3.123,B,5.173,.493,.366,spruce,ipe);
      label(A,H+3.139,B+.191,'原 毛 与 染 线','FLEECE    /    NATURAL DYES',1.961);
      bodyAt(A,B,5.046,.734,H,H+3.384,'rack');
      slats1042(s,-3.096,-1.617,3.672,2.359,spruce);
      // A hemmed, warped sample suspended from a brass rod. The face is
      // folded and both selvedges follow the surface of the actual lower edge.
      for(let hand of S){
         const x=hand*6.916,v=6.298;
         m.pole([x-1.556,H+3.616,v],[x+1.556,H+3.616,v],.032,copper,brushed);
         for(let j of S)m.pole([x+1.393*j,H+3.615,v],[x+1.393*j,H+4.54,v+.361],.024,copper,brushed,7);
         const cloth=(u,d)=>[x+2.44*(u-.5),H+3.614-d*(1.827+.082*sin(7*u)+.043*sin(27*u)),v+.081*sin(21*u)*(.246+d*.75)];
         for(let j=0;j<22;j++){
            const u=j/22,v=(j+1)/22;
            for(let i=0;i<14;i++){
               const h=i/14,r=(i+1)/14;
               let color=colors[hand<0?0:5];
               if(i<2||i>11)color=i%2?clay:linen;
               else if((j+2*i)%7===0||abs(2*i-13)===abs((j%8)-4))color=i%2?flax:bone;
               q.face(cloth(u,h),cloth(v,h),cloth(v,r),cloth(u,r),color,wool)
            }
            const p=cloth(u,1);q.pole(p,[p[0]-.013,p[1]-.113,p[2]],.009,bone,wool,5)
         }
         bodyAt(x,6.298,2.457,.177,H+1.536,H+3.668,'cloth')
      }
      const x=3.886,z=-.376;
      const axle=group('青牧 · 纺车花轮',s.zone,x,H+1.251,z),wheel=model(axle,false);
      visibility(axle,s.pt(x,z).x,H+1.3,s.pt(x,z).z,213);
      for(let y of [-.127,.127]){
         wheel.hoop(0,0,y,.934,.053,teak,oak,'z',39);
         wheel.hoop(0,0,y,.896,.019,copper,brushed,'z',39);
         for(let j=0;j<14;j++){
            const a=j*TAU/14,end=[.921*cos(a),.921*sin(a),y];
            wheel.pole([0,0,y],end,.022,hardwood,ipe,9);
            wheel.pole([.584*cos(a),.584*sin(a),y],[.671*cos(a),.671*sin(a),y],.036,tan,oak,8);
            if(y>0)wheel.pole(end,[end[0],end[1],-y],.043,tan,oak,7)
         }
      }
      wheel.pole([0,0,-.292],[0,0,.31],.153,copper,brushed,18);
      wheel.pole([0,0,.311],[.176,-.176,.339],.039,walnut,ipe,9);
      wheel.pole([.176,-.176,.339],[.176,-.176,.563],.047,teak,oak,11);
      wheel.end();
      for(let r of S)for(let d of S)timber(m,[x+.679*d,H+.129,z+r*.243],[x,H+1.251,z+r*.238],.121,.143,teak);
      m.panel(x,H+.133,z,2.263,.263,.977,hardwood,oak,.044);
      m.panel(x,H+.257,z,2.246,.033,.993,copper,brushed);
      bodyAt(x,z,2.204,1.024,H,H+2.256,'wheel');
      const P=x-1.489;
      m.panel(P,H+.351,z,.429,.702,.832,spruce,ipe);
      m.panel(P,H+.714,z,.537,.086,.916,tan,oak);
      for(let j of [-1,1])skein(P,H+.759,z+j*.224,j<0?clay:flax);
      q.pipe([[P,H+1.061,z],[P+.114,H+1.36,z-.059],[x-.693,H+1.789,z],[x,H+2.165,z]],.012,linen,wool,6,11);
      bodyAt(P,z,.552,.918,H,H+1.21,'cabinet');
      let velocity=.053;
      moving.push([s,(t,dt)=>{if(axle.visible){axle.rotation.z-=velocity*dt;velocity=max(.053,velocity-dt*.581)}}]);
      use(x,z+1.346,'手摇纺车 · 捻线',()=>{velocity=3.71;toast('纺轮开始转动。把视线移向织机，看看下一道纬线。')},1.34);
      // A second rail holds the finished cloth perpendicular to the till.
      const u=6.982;
      for(let d of S){m.disc(u,H+1.342,2.991+d*1.246,.054,2.684,teak,oak,12);m.disc(u,H+.049,2.991+d*1.246,.173,.098,copper,brushed,14)}
      m.pole([u,H+2.552,1.653],[u,H+2.552,4.329],.049,copper,brushed,11);
      for(let j=0;j<4;j++){
         let v=2.121+.573*j;
         const P=(a,t)=>[u-.096*sin(t*PI*1.443)-.027*sin(a*8),H+2.592-t*(1.823-.181*j),v+.486*(a-.5)];
         for(let i=0;i<12;i++)for(let b=0;b<5;b++)q.face(P(b/5,i/12),P((b+1)/5,i/12),P((b+1)/5,(i+1)/12),P(b/5,(i+1)/12),
           i===8||i===10?cream:colors[(j+2)%6],wool)
      }
      bodyAt(u,2.991,.348,2.691,H,H+2.701,'screen');s.glow(x,H+2.96,z,.653);
      q.end()
   }

   const x=-26,z=-4;
   // Change shaft diameter in four sloping stages, with timber reef battens.
   const stations=[[0,5.619],[2.1,5.469],[9.9,4.26],[14.2,3.931],[16.04,2.78],[18.063,.186]];
   const sails=group('磨坊 · 风翼',zone,x,H+10.618,z+6.052),a=model(sails);
   for(let j=0;j<4;j++){
      const angle=j*PI*.5;
      const p=(r,d,w)=>[cos(angle)*r-d*sin(angle),sin(angle)*r+d*cos(angle),w];
      a.pole(p(.182,0,0),p(8.667,0,0),.108,tan,oak);
      for(let v of [.453,1.172])a.pole(p(1.877,v,0),p(8.612,v,0),.057,walnut,oak);
      for(let k=0;k<12;k++)a.pole(p(2+.603*k,-.064,.037),p(2+.603*k,1.283,.037),.032,walnut,oak,5);
      a.face(p(1.962,0,-.033),p(8.601,0,-.033),p(8.601,1.164,-.033),p(1.962,1.164,-.033),j%2?flax:cream,wool)
   }
   a.bulb(0,0,0,.503,.49,.496,copper,brushed);
   a.end();
   s.spin1042=.193;s.shift1042=()=>{s.spin1042=s.spin1042>.21?.117:.332;toast(s.spin1042>.21?'风车加速了。':'风车放慢了。')};
   moving.push([s,(t,dt)=>sails.rotation.z+=dt*s.spin1042]);
   use(x,5.692,'风车 · 改变转速',s.shift1042);
   grainHouse1042(s,x,z,stations,sails);
   track(0,15.317,x,15.317);
   track(x,15.317,x,5.477);
   track(0,15.317,13.957,15.317);track(13.957,15.317,13.957,-15.513);
   for(let k of S)fence(16.68,k*15.028,38.997,k*15.028);
   fence(38.997,-15.028,38.997,15.028);fence(16.68,-15.028,16.68,15.028);
   const lamb=[];
   for(let i=0;i<9;i++){
      const u=20.014+(i%3)*6.763+1.441*sin(i*2.77),v=-9.536+Math.floor(i/3)*9.67+.993*cos(i*1.97);
      const g=group('青牧绵羊',s.m.parent,u,1.622,v,2.565*i),r=model(g,false);
      const fleece=i%4===0?0xd2bb88:0xe7e1d0;
      r.bulb(0,.63,0,.384,.358,.607,fleece,wool);
      r.bulb(0,.622,-.519,.129,.168,.154,cream,wool);
      for(let j of S)for(let k of S){
         r.pole([.168*j,.095,.321*k],[.161*j,.567,.331*k],.053,coal,plain,6);
         r.bulb(.165*j,.472,.313*k,.121,.173,.162,fleece,wool);
         r.bulb(.168*j,.073,.327*k,.069,.069,.094,coal)
      }
      r.end();
      const head=group('低头吃草',g,0,.741,.399),e=model(head,false);
      e.bulb(0,.054,.211,.198,.234,.279,coal);
      e.bulb(0,.217,.184,.221,.152,.223,fleece,wool);
      e.bulb(0,-.084,.416,.124,.106,.098,0x695347);
      for(let k of S){
        e.bulb(.172*k,.081,.289,.037,.041,.039,0x252428);
        e.bulb(.228*k,.131,.194,.138,.044,.054,0x67584c,wool,[0,.3*k,-.314*k])
      }
      e.end();lamb.push(head);
      bodyAt(u,v,.79,1.296,1.613,2.723,'animal',i*2.565/rad)
   }
   moving.push([s,t=>{for(let [i,o] of lamb.entries())o.rotation.x=.371+.54*sin(t*1.211+i*1.781)}]);
   // West-facing dairy hatch against the pasture fence, clear of the path.
   const dairyX=16.038,dairyId='outerMilk';
   solid(dairyX,0,.682,2.456,H,.864,spruce,oak,'cabinet',.042);
   m.panel(dairyX,H+.913,0,.852,.109,2.538,cream,stone,.035);
   b.panel(dairyX-.352,H+.782,0,.034,.023,2.341,copper,brushed);
   for(let i=-6;i<=6;i++)b.panel(dairyX-.349,H+.437,.166*i,.022,.647,.043,tan,oak);
   partial9.shopfront?.register({id:dairyId,name:'青牧屿 · 鲜奶站',...s.pt(dairyX,0),a:-PI/2,
     goods:[-1,0,1].map(i=>({key:'milk',x:i*.716,y:.913+.109/2,z:-.044,scale:1.026,label:i===0,tagZ:.346}))});
   const dairy=use(14.863,0,'牧场 · 购买鲜牛奶',()=>partial9.shopfront?.browse(dairyId,'milk'),1.561);
   dairy.when=()=>abs(P.y-H)<.588&&P.x<s.hub.x+dairyX-.42;
   label(16.489,2.629,0,'牧 场','MEADOW',2.437,-PI/2);
   for(let j=0;j<5;j++){
      tree(41.163,-19.336+j*8.984,77+j);tree(-37.336,-18.612+j*9.181,69+j)
   }
   lamp(12.799,-7.92);lamp(x+1.061,8.866);register(s)
 }

 camp();reef();farm();
 for(const s of sites){
    const shape=data.districts.small[s.n],xs=shape.map(p=>p[0]),zs=shape.map(p=>p[1]);
    const sign=s.angle===180?-1:1;
    setFrame(s.hub.x,s.hub.z,s.angle);
    for(let j=0;j<448;j++){
       const x=L(min(...xs),max(...xs),hash(j+214,s.n+21)),z=L(min(...zs),max(...zs),hash(s.n*107,j+66));
       const u=(x-s.hub.x)*sign,v=(z-s.hub.z)*sign;
       if(abs(u)<55&&v> -36&&v<s.L+8||coast(x,z)>-6||R8.noise(x*.018,z*.019)<.406)continue;
       s.tree(u,v,j+73*s.n)
    }
    for(let j=0;j<6;j++)for(let k of S){
       const v=s.n===10?-16-j*4.85:s.n===11?-23-j*4.417:-33-j*7.458;
       s.tree(k*(5.034+j*4.433),v,j+(k>0?345:287))
    }
    visibility(s.zone,s.hub.x,6,s.hub.z,946)
 }
 foliage.finish();nursery.finish();frame.copy(saved);
 const g=new T.PlaneGeometry(1,1).rotateX(-PI*.5);
 const shadow=new T.InstancedMesh(g,new T.MeshBasicMaterial({map:shadowMat.map,transparent:true,depthWrite:false,opacity:.59}),pads.length);
 pads.forEach((v,i)=>shadow.setMatrixAt(i,v));shadow.computeBoundingSphere();root.add(shadow);
 const bloom=R8.canvasTexture(32,32,p=>{
    const g=p.createRadialGradient(16,16,0,16,16,16);
    for(let [t,a] of [[0,.89],[.286,.32],[.828,.044],[1,0]])g.addColorStop(t,'rgba(255,209,132,'+a+')');
    p.fillStyle=g;p.fillRect(0,0,32,32)
 },'离岛 · 暖灯');
 const glimmer=new T.Points(new T.BufferGeometry().setFromPoints(beacons),new T.PointsMaterial({size:1.417,
    map:bloom,depthWrite:false,transparent:true,blending:T.AdditiveBlending}));root.add(glimmer);
 detailCallbacks.push(camera=>{
    const p=camera.position;
    light.emissiveIntensity=.226+1.644*nightMix.value;
    glimmer.visible=nightMix.value>.062;glimmer.material.opacity=nightMix.value;
    root.visible=sites.some(s=>abs(p.x-s.hub.x)<986&&abs(p.z-s.hub.z)<985)
 });
 game.tick((t,dt)=>{
   if(!root.visible)return;
   for(const [s,fn] of moving)if(s.zone.visible)fn(t,dt)
 });
 return {root,sites,byIndex}
})();
