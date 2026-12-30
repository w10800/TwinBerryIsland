// Shared small-world renderers for the underground river, star deck and reef.
// They deliberately have their own exposure, so the shore can remain at sunset.
const Pocket=(()=>{
 const {group,draw,rnd}=R8;
 const dotMap=R8.canvasTexture(128,128,(c,w)=>{
   let z=c.createRadialGradient(64,64,0,64,64,64);
   for(let [q,a] of [[0,1],[.072,.65],[.203,.31],[.52,.108],[1,0]])z.addColorStop(q,'rgba(255,255,255,'+a+')');
   c.fillStyle=z;c.fillRect(0,0,w,w)
 },'柔光');
 function glow(parent,x,y,z,r,col=0xffb361,opacity=.67){
   let sprite=new T.Sprite(new T.SpriteMaterial({map:dotMap,color:col,opacity,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));
   sprite.scale.setScalar(r);sprite.position.set(x,y,z);parent.add(sprite);return sprite
 }
 function scatter(parent){
  const batch={},mats={};
  function stone(x,y,z,w,h,d,b=.72,ry=0,rx=0,rz=0,key=''){
    let name=key||'stone'+Math.floor(rnd(0,6)),k=name.replace(/[0-9]/g,'');
    let list=batch[name]||(batch[name]=[]),paint=boulders.paint;
    if(!mats[k]){
     const mt=mats[k]=new T.MeshPhongMaterial({map:paint[k],normalMap:paint[k+'N'],normalScale:new T.Vector2(1.37,1.37),shininess:58,specular:0x686453,side:T.DoubleSide});
     mt.onBeforeCompile=s=>{
       Object.assign(s.uniforms,{occl:{value:paint[k+'A']},crack:{value:paint.crag},swirl:{value:lut}});
       s.vertexShader='varying vec3 mineP;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        mineP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;`);
       s.fragmentShader='varying vec3 mineP;uniform sampler2D occl,crack,swirl;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
        vec3 q=mineP;
        float a=texture2D(occl,vMapUv).r,b=texture2D(swirl,q.xz*.244+q.y*.22).g;
        vec3 f=texture2D(crack,q.xy*.28+q.z*.136).rgb;
        diffuseColor.rgb*=clamp(.23+a*1.492,.34,1.31)*(.769+1.411*f)*(.668+.534*b);
        diffuseColor.rgb*=mix(vec3(.47,.58,.53),vec3(1.),smoothstep(.0,.462+b*.37,mineP.y));`)
     };mt.customProgramCacheKey=()=>'underground-'+k
    }
    list.push([new T.Matrix4().compose(new V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new V(w,h,d)),color('#fff5da',b)])
  }
  function end(){
    for(let [id,list] of Object.entries(batch)){
      if(!list.length)continue;
      const m=mats[id.replace(/[0-9]/g,'')],g=boulders.geo[id+'L']||boulders.geo[id];
      let obj=new T.InstancedMesh(g,m,list.length);obj.name='潮湿玄武岩';
      for(let [j,[q,c]] of list.entries()){obj.setMatrixAt(j,q);obj.setColorAt(j,c)}
      obj.computeBoundingSphere();parent.add(obj);list.length=0
    }
  }
  return {stone,end}
 }
 function beam(parent,from,to,w,hue,level=.18){
   let pos=new V(...from),target=new V(...to),d=target.clone().sub(pos),l=d.length();
   const mat=new T.ShaderMaterial({side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,transparent:true,
    uniforms:{rayCol:{value:color(hue,level)},clk:waveTime,wisps:{value:lut}},
    vertexShader:`varying vec2 coord;varying float rim;
     void main(){coord=uv;
      vec4 v=modelViewMatrix*vec4(position,1.);
      vec3 n=normalize(normalMatrix*normal);
      rim=abs(dot(n,normalize(v.xyz)));
      gl_Position=projectionMatrix*v;}`,
    fragmentShader:`varying vec2 coord;varying float rim;
     uniform vec3 rayCol;uniform sampler2D wisps;uniform float clk;
     void main(){
      float motes=texture2D(wisps,vec2(coord.x*3.,.036*coord.y+clk*.021)).r;
      gl_FragColor=vec4(rayCol,.33*sqrt(rim)*smoothstep(.0,.97,coord.y)*(.31+2.2*motes));
      #include <colorspace_fragment>
     }`});
   let obj=draw(parent,new T.CylinderGeometry(w*.18,w,l,24,1,true),mat,'透射光束',false);
   obj.quaternion.setFromUnitVectors(Y,d.normalize().negate());obj.position.lerpVectors(pos,target,.5);return obj
 }
 function motes(parent,count,extent,col,r=.016){
   let pos=[];
   for(let i=0;i<count;i++)pos.push(...extent(i));
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   let m=new T.PointsMaterial({color:col,map:dotMap,size:r,depthWrite:false,transparent:true,opacity:.58,blending:T.AdditiveBlending});
   const o=new T.Points(g,m);parent.add(o);return o
 }
 function penumbra(parent,x,y,z,w,d,op=.47){
   let g=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:dotMap,color:0x111009,transparent:true,depthWrite:false,opacity:op}));
   g.rotation.x=-PI/2;g.position.set(x,y,z);parent.add(g);return g
 }
 const drawScene=world=>{ren.setRenderTarget(null);ren.clear();ren.render(world,cam)};
 return {glow,scatter,beam,motes,penumbra,drawScene,dotMap}
})();
const River=(()=>{
 const {group,draw,model,plain,brushed,ipe,oak,softGlass,frameMat,travertine,luminous,lerp:L,smooth:S,rnd,noise}=R8;
 const {glow,beam}=Pocket;
 const brass=0xc98e46,steel=0x323535,amber=0xffc578;
 // The side berth is outside the fall line. The old swimming hole is left open.
 const quay=group('瀑后船埠'),hullGreen=0x1c5c53;
 const dock=model(quay),X=-138.742,Z=-29.021;
 for(let [x,z,w,d] of [[X,-28.951,3.611,4.221],[-140.392,-30.784,3.72,1.499]]){
   dock.panel(x,1.826,z,w,.327,d,0x987254,ipe,.057);R8.floor(x,z,w,d,2,.399)
 }
 for(let k=0;k<14;k++)dock.panel(X,1.992,-27.043-k*.295,3.527,.016,.278,k%3?0xb7865f:0xac7757,ipe);
 for(let k of [-1,1])for(let j of [-1,1]){
   let x=X+1.606*k,z=Z+1.617*j;
   dock.pole([x,.42,z],[x,2.58,z],.094,0x764931,ipe);
   dock.disc(x,2.563,z,.106,.082,brass,brushed,18);
   bodyAt(x,z,.178,.178,1.4,2.615,'post')
 }
 R8.fence(dock,[X+1.683,-30.731],[X+1.683,-27.546],2,1.06);
 dock.panel(X+.8,3.711,Z-1.56,2.674,.753,.174,0x825834,ipe,.033);
 dock.panel(X+1.614,2.874,Z-1.577,.147,2.156,.151,0x7f5734,ipe);
 R8.plaque(quay,X+.8,3.71,Z-1.465,'瀑后洞河','LANTERN   /   RIVER',2.528);
 Cave104.mooring(dock,-140.536,2,-28.793,1,.817);
 dock.end();
 function boat(parent,full=true){
   const frame=group('柚木船',parent),m=model(frame,false),trim=0xc98347;
   function section(u,k,j){
     const z=u*1.942,hr=.392+.145*u**4;
     const width=.672*sqrt(max(.002,1-u*u))*(.982-.119*u);
     return [k*width*[.0,.65,.894,.981,1,.947,.835,0][j],[-.129,-.099,.049,.271,hr,hr-.011,.106,.104][j],z]
   }
   for(let k of [-1,1])for(let i=0;i<34;i++){
     let u=i/17-1,v=(i+1)/17-1;
     for(let j=0;j<7;j++)m.face(section(u,k,j),section(v,k,j),section(v,k,j+1),section(u,k,j+1),[0x293932,0x273c35,hullGreen,0x1f524b,trim,0x9a613c,0x815138][j],j<4?plain:ipe);
     m.pole(section(u,k,4),section(v,k,4),.031,trim,oak,8);
     m.pole(section(u,k,3),section(v,k,3),.009,brass,brushed,6);
     if(i%3===0)m.bulb(...section(u,k,3),.017,.023,.02,brass,brushed)
   }
   for(let z of [-1.282,-.65,.673,1.389]){
    const w=1.207*sqrt(1-(z/1.947)**2);
    m.panel(0,.331,z,w,.078,.321,0xb5723e,ipe,.025);
    if(abs(z)<1)m.panel(0,.391,z,.674,.055,.352,0x594531,R8.wool,.026);
    for(let x of [-w*.405,w*.405])m.disc(x,.377,z,.019,.009,brass,brushed,12)
   }
   for(let j=0;j<6;j++)m.hoop(-.221,.443+j*.014,-1.248,.117-j*.013,.0125,0xd9b77e,R8.wool,'y',26);
   if(full){
     m.pipe([[.581,.311,.784],[.581,1.156,.778],[.547,1.197,.776],[.481,1.177,.786],[.481,1.121,.817]],.014,brass,brushed,8,17);
     m.disc(.581,.412,.784,.047,.147,steel,brushed,11)
   }
   m.end();
   const paddle=group('船桨',frame),mm=model(paddle,false);
   mm.pole([-1.13,0,0],[1.17,0,0],.023,0xf2bf7a,ipe);
   mm.bulb(-1.184,0,0,.324,.126,.029,0xb5763f,ipe);mm.bulb(1.18,0,0,.319,.126,.029,0xb5763f,ipe);
   for(let i of [-1,1])mm.pole([.165*i,0,0],[.433*i,0,0],.026,0x815535,ipe);
   mm.end();paddle.position.set(.287,.439,-.101);paddle.rotation.y=1.51;
   const lantern=group('行灯',frame,.486,.644,.817),l=model(lantern,false);
   for(let y of [-.156,.153]){
     l.disc(0,y,0,.111,.039,steel,brushed,28);
     l.disc(0,y+.019,0,.091,.016,brass,brushed,22)
   }
   for(let a=0;a<TAU-.03;a+=PI/3)l.pole([.089*sin(a),-.165,.089*cos(a)],[.089*sin(a),.158,.089*cos(a)],.006,brass,brushed,6);
   l.pole([-.076,.157,0],[.076,.157,0],.011,brass,brushed);
   l.hoop(0,.226,0,.084,.008,brass,brushed,'z');
   l.bulb(0,0,0,.077,.14,.077,0xffcf75,luminous);
   l.end();if(full)glow(lantern,0,0,0,1.07,0xff9b37,.73);
   return {frame,paddle,lantern}
 }
 const shoreBoat=boat(quay,false);shoreBoat.frame.position.set(-142.979,1.866,-31.341);shoreBoat.frame.rotation.y=-.267;
 bodyAt(-142.979,-31.341,1.286,3.478,1.728,2.388,'boat',-.267/rad);
 Trips.point('cave','瀑后洞河',X,2,-28.456,-.601,.192,'在原潭旁的木船登船，提灯寻找三枚反光铜标。',3.38);
 R8.action(X-.311,2,Z+.173,3.184,'登船 · 提灯探洞',choose,()=>abs(P.y-2)<1.427,.794);
 Trips.handlers.push(t=>{shoreBoat.frame.position.y=1.882+.022*sin(t*2.428);shoreBoat.frame.rotation.z=.021*sin(t*1.7)});
 const marks=[{d:11.9,x:-2.578,y:1.298,name:'蕉叶'},{d:27.85,x:2.603,y:1.877,name:'飞鸟'},{d:43.63,x:-2.551,y:1.401,name:'月牙'}];
 let studio=null;
 // Arclength D is the shared coordinate. Windows and both returning channels
 // belong to the same 3D cavern, including the rocks seen in the mirror.
 const bend=(d,route=0)=>1.582*sin(d*.173)+1.217*sin(d*.307+.8)+
   (route?1:-1)*5.326*S(47,60,d)*(1-S(68,81,d));
 const point=(d,x=0,y=0,r=0)=>new V(bend(d,r)+x,y,-d);
 const yawAt=(d,r)=>Math.atan((bend(d+1.12,r)-bend(d-1.12,r))/2.24);
 const opening=d=>d>-.783&&d<8.48||d>57.6&&d<68.04;
 function chamber(){
   let world=new T.Scene();world.background=color(0xbedad1);world.fog=new T.FogExp2(0x425e5b,.03691);
   const daySky=color(0xbedad1),nightSky=color(0x263947),dayFog=color(0x425e5b),nightFog=color(0x122126);
   const fissures=[[2.17,1.42,.143],[19.81,1.79,-.06],[38.23,1.336,.249],[55.96,.91,-.114],[71.72,1.206,.066]];
   const cliff=Pocket.scatter(world),staticKit=model(group('灯龛与根系',world),false);
   const deep=0x372c24,light=0xe3ae54;
   const clock=waveTime;
   const rock=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,color:0xfceccf,specular:0x6b6f69,shininess:39});
   rock.onBeforeCompile=q=>{
     Object.assign(q.uniforms,{bedrock:{value:boulders.paint.crag},mineral:{value:boulders.paint.cragN},moist:{value:lut},streamT:waveTime});
     const vary='varying vec3 grottoP,axis8;\n';
     q.vertexShader=vary+q.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      grottoP=position;axis8=normal;`);
     q.fragmentShader=vary+'uniform sampler2D bedrock,mineral,moist;uniform float streamT;\n'+q.fragmentShader
     .replace('#include <color_fragment>',`#include <color_fragment>
       vec3 M=grottoP,ratio=pow(abs(normalize(axis8)),vec3(3.68));
       ratio/=max(.001,dot(ratio,vec3(1.)));
       vec3 rock8=M*vec3(.387,.315,.351);
       vec3 slab=texture2D(bedrock,rock8.zy).rgb*ratio.x+texture2D(bedrock,rock8.xz).rgb*ratio.y+texture2D(bedrock,rock8.xy).rgb*ratio.z;
       vec3 bumps=texture2D(mineral,rock8.zy).rgb*ratio.x+texture2D(mineral,rock8.xz).rgb*ratio.y+texture2D(mineral,rock8.xy).rgb*ratio.z;
       float a=texture2D(moist,M.xz*.18+M.y*.206).g;
       float damp=smoothstep(.0,1.14,M.y-.34*a);
       float fossil=M.y+.115*M.x+.084*M.z+.267*a+.172*slab.r;
       float split=smoothstep(.77,.98,sin(4.9*fossil+.681*sin(M.z*.7)));
       diffuseColor.rgb*=mix(vec3(.667,.649,.581),vec3(1.18,1.113,1.02),.5+.5*cos(2.133*fossil))*(1.-.317*split);
       diffuseColor.rgb*=clamp(.079+slab*2.981,.143,1.48)*(.681+a*.54)*mix(vec3(.369,.562,.391),vec3(1.),damp);
       diffuseColor.rgb+=vec3(.027,.118,.105)*(1.-damp)*(.633+.419*sin(M.z*3.12+M.x-M.y*7.+streamT*1.86+3.*a));
     `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      normal=normalize(normal+(bumps-.5)*.947);
     `)
   };rock.customProgramCacheKey=()=>'grotto8';
   function shell(a,b,r,span=3.844){
    const xyz=[],indices=[],cs=[],m=86,n=Math.ceil((b-a)*6.51);
    for(let i=0;i<=n;i++){
      let d=L(a,b,i/n),width=span+.44*sin(d*.566+.38)+.411*sin(d*.79+1.);
      if(d>47&&d<57)width*=.87;
      for(let j=0;j<=m;j++){
        const theta=(j/m-.5)*3.403,si=sin(theta),co=cos(theta);
        const crease=noise(d*1.377+theta*.42,theta*5.41),spot=noise(d*.603,theta*1.87);
        let f=1.+.191*(crease-.57)+.264*(spot-.5)+.128*(noise(d*4.76,theta*15.17)-.5);
        let height=6.26+1.04*sin(d*.245)+.78*sin(d*.653)-1.221*r,top=co**.831;
        let y=co>0?top*height*f:co*height,offset=si*width*f;
        const notch=.193*Math.exp(-(((y-.394-.061*sin(d*2.31))/.326)**2));
        const breakK=sin(.527*d+.516*y+1.92*r)*.163+.28*(spot-.5);
        offset+=si*(notch+breakK+.141*sin(3.96*y-.48*d+.873*spot));
        y+=max(0,co)*(.323*sin(theta*4.21+.267*d)+.157*sin(theta*12.17+1.4*d));
        if(abs(si)>.7&&y<2.85)offset=Math.sign(si)*max(abs(offset),3.416);
        let p=point(d,offset,y,r);
        xyz.push(...p.toArray());
        let c=color(0x937962),iv=.716+.66*spot+.22*crease;
        if(spot>.568&&d%16<7)c.lerp(color(0x526139),.684);
        if(spot<.282)c.lerp(color(0x676970),.571);
        c.multiplyScalar(iv);cs.push(c.r,c.g,c.b);
        if(!i||!j)continue;
        let gap=opening(d)&&((r===0&&j>m*.641&&d<52)||(d>57.6&&(r===1?j>m*.621:j<m*.363)));
        if(r===0&&d>49.88&&d<54.953&&j>m*.675||r===1&&d<54.89&&j<m*.323||d>72.73&&d<77.4&&(r?j<m*.304:j>m*.701))gap=true;
        if(r===0&&fissures.some(([u,w,q])=>abs(d-u)<w*1.2&&((d-u)/w)**2+
            ((theta-q+.079*sin(d*1.87))/.251)**2<.847+noise(d*3.1,theta*13.71)*.39))gap=true;
        if(gap)continue;
        let k=i*(m+1)+j;
        indices.push(k-m-2,k-m-1,k,k-m-2,k,k-1)
      }
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('color',new T.Float32BufferAttribute(cs,3));geo.setIndex(indices);
    geo.computeVertexNormals();draw(world,geo,rock,'覆水岩窟',false)
   }
   shell(-8,87,0);shell(49.988,77.213,1,3.704);
   // Both arms occupy this same coordinate frame, as do the three medals
   // and the retracting wall. Survey the outside bank of the bright arm and
   // keep the dark branch's entire camera-to-window corridor empty.
   const pieces=[];
   for(const [d,side,r,id,sx,sy,sz,h]of [
     [3.1,-1,0,'fall',.62,.32,.49,0],[6.4,-1,0,'cut',.526,.41,.72,0],
     [10.4,1,0,'beds',.637,.393,.82,0],[15.9,-1,0,'fan',.516,.296,.752,0],
     [17.8,1,0,'drip',.736,.64,.463,6.38],[22.9,-1,0,'cut',.83,.44,.921,0],
     [27.9,-1,0,'beds',.67,.49,1.03,0],[31.6,-1,0,'veil',.84,.31,.54,4.78],
     [34.7,1,0,'fall',.577,.303,.536,0],[39,1,0,'fan',.64,.43,.77,0],
     [42.1,1,0,'drip',.688,.514,.619,6.81],[47,1,0,'cut',.651,.33,.682,0],
     [51,-1,0,'beds',.557,.377,.627,0],[56.23,1,1,'fan',.484,.391,.771,0],
     [59.79,-1,1,'cut',.652,.49,.669,0],[63.77,1,0,'veil',.68,.29,.618,5.54],
     [67.4,-1,1,'rim',.486,.217,.674,0],[70.6,1,1,'fall',.39,.291,.421,0],
     [74.9,-1,0,'cut',.616,.37,.79,0]
   ]){
     pieces.push({id,side,color:color(0xfff4df,.86),warp(p,x,y,z,u,v){
       const along=d+sx*x;
       const base=id==='drip'?2.36:id==='veil'?3.53:3.731;
       const inward=base-sy*y;
       const x0=3.012+.5*(inward-3.012+sqrt((inward-3.012)**2+.039));
       const offset=id==='drip'?inward:x0;
       const contact=id==='drip'?(1-S(.041,.3,v))*(1.96+.516*cos(along*.54)):0;
       p.set(bend(along,r)+side*offset,z*sz+h+contact,-along)
     }})
   }
   const ledges=Cave104.batch(world,'瀑后 · 支流岩唇与水蚀窝',rock,pieces);
   function frond(x,y,z,angle,s,dir=1){
    const path=[],hx=cos(angle),hz=sin(angle);
    for(let i=0;i<=12;i++){
     const p=i/12,h=s*(.46*sin(p*PI)+dir*.44*p),l=p*s,sc=s*(.053+.18*sin(PI*p))*.88;
     let a=[x+hx*l,y+h,z+hz*l];path.push(a);
     if(i<1)continue;
     for(let j of [-1,1]){
      const b=[x+hx*(l+.087*s)+hz*sc*j,y+h-.084*s,z+hz*(l+.087*s)-hx*sc*j],c=[x+hx*(l+.06*s)+hz*sc*j*.42,y+h-.016*s,z+hz*(l+.06*s)-hx*sc*j*.42];
      const tint=i%3===0?0x7b9c38:i%2?0x547834:0x385b27;
      staticKit.face(path[i-1],a,c,b,tint);
     }
    }
    staticKit.pipe(path,.0075*s,0x8aa446,plain,4,13)
   }
   const springs=[];
   for(let i=0;i<241;i++){
    const d=rnd(-6,86),side=i%2?1:-1,r=i%4<2&&d>55&&d<73?1:0;
    if((d>49&&d<54||d>72&&d<78)&&side===(r?-1:1))continue;
    if(opening(d)&&side===(d>57?r?1:-1:1)){rnd();continue}
    let sc=rnd(.473,1.221),px=bend(d,r)+side*(3.117+sc*.66+rnd(-.014,.5)),y=rnd(-.31,5.51);
    if(d>55.04&&d<70.92&&side===(r?1:-1))continue;
    let h=sc*rnd(1.19,2.446);
    const wasRandom=i%7>=3;
    const slot=opening(d)||d<10||i%5===0||i%3===1||i%5===3&&y>3.8;
    const rockArgs=[px,y,-d,sc,h,sc*rnd(.658,1.504),rnd(.71,1.21),rnd(-.65,.662),rnd(-.177,.138),rnd(-.156,.242),wasRandom?'':'bank0'];
    if(slot)cliff.stone(...rockArgs);else if(wasRandom)rnd();
    if(i%3===1||d<12&&i%2===0)for(let a=0;a<4;a++)frond(px-side*.683,y+h*.521,-d,(side>0?PI:0)+rnd(-1.3,1.3),rnd(.4,1.11),a%2?-1:1);
    if(i%5===0){
      let u=px-side*.76;
      for(let j=0;j<4;j++){
       let pts=[];let A=rnd(1.5,4.81);
       for(let k=0;k<=6;k++)pts.push([u+.105*sin(k*1.76+j)+j*.07,y+A*k/6,-d+.19*sin(1.4*k+j)]);
       staticKit.pipe(pts,rnd(.012,.047),j===0?0x735233:deep,ipe,6,15)
      }
    }
   }
   // Bedrock behind the side inlets must reach the mist. In the bright
   // branch the reflecting camera also sees the shelf *below* the sill.
   for(const sign of [-1,1]){
     const positions=[],ix=[],tone=[];
     for(let j=0;j<=15;j++)for(let i=0;i<=89;i++){
       const d=-12+108*i/89,t=j/15;
       const w=noise(d*.264,t*11),mass=noise(d*.096+13,t*5.2);
       const x=sign*(14.36+6.61*S(39,55,d)+3.143*(w-.51)-3.28*mass-.2*t*t);
       const y=-2.37+t*(15.66+5.47*noise(.1*d,53));
       positions.push(x,y,-d);
       const c=color(t>.53?0x557358:0x657563,.39+.91*mass+.237*w);tone.push(c.r,c.g,c.b);
       const k=j*90+i;
       if(i&&j)ix.push(k-91,k-90,k,k-91,k,k-1)
     }
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(tone,3));
     g.setIndex(ix);g.computeVertexNormals();draw(world,g,rock,'侧窗 · 背光崖岸',false)
   }
   // Mossy aperture, backlit water falling past it and hazy forest beyond.
   for(let i=0;i<139;i++){
     const d=rnd(-6,91),sign=i%2?1:-1,fac=opening(d)&&sign===(d<9?1:sign),x=sign*((d>49&&d<77?7.47:0)+(fac?10.59:6.85)+rnd(-.22,2.14));
     const row=[x,2.963,-d,rnd(1.46,2.97),rnd(4.44,8.717),rnd(2.216,3.983),rnd(.49,.924),rnd(0,3.1),.1,.076,'wall0'];
     if(fac||d>42&&d<82||i%4===1)cliff.stone(...row)
   }
   const sprayMat=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{night104:nightMix,cTime:waveTime,rain8:{value:lut}},
     vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`varying vec2 v;uniform sampler2D rain8;uniform float cTime,night104;
     void main(){
       vec2 a=vec2(v.x*1.63,(v.y+cTime*.984)*.64);
       vec3 d=texture2D(rain8,a*vec2(2.,.66)).rgb;
       vec3 f=texture2D(rain8,(a+d.rg*.05)*vec2(7.,1.2)).rgb;
       float n=texture2D(rain8,a*vec2(13.,8.)+d.r*.15).g;
       float m=smoothstep(.0,.126,min(v.x,1.-v.x));
       vec3 c=mix(vec3(.38,.594,.662),vec3(1.19,1.22,1.17),.33*d.g+.57*f.r+.53*n);
       float light=.694+.263*f.b-.621*night104;
       gl_FragColor=vec4(c*light,m*clamp(.057+.58*d.r+.306*n+.154*f.b,.0,.941));
       #include <colorspace_fragment>
     }`});
   for(let [x,z,a,s] of [[8.59,-4.6,-PI/2,1],[-14.64,-63.62,PI/2,-1],[15.64,-62.35,-PI/2,1],[1.31,-90,0,1]]){
     for(let j=0;j<3;j++){
       let cascade=draw(world,new T.PlaneGeometry(j?4.569:13.3,16),sprayMat,'临水瀑帘',false);
       cascade.position.set(x-j*.741*s,7.7,z+(j===1?2.47:j===2?-3.93:0));cascade.rotation.y=a+j*.096;
     }
     for(let j=0;j<19;j++)cliff.stone(x+rnd(1.283,3.112)*s,rnd(.07,3.37),z+rnd(-7,7),rnd(1.82,2.88),rnd(1.86,6.51),rnd(.71,2.34),rnd(1,2.33),rnd(-1,1),.09,.03,'wall0')
   }
   const sunbeams=[];
   for(let [u,w,axis] of fissures){
    const d=u-1.94;
    let x=bend(u)+axis*3.67-.64;
    const haze=glow(world,x+.821,5.384,-d-2.293,8.49,0xfff5ca,.61);
    const broad=beam(world,[x+.79,6.85,-d-1.011],[x-2.44,-.704,-d-4.93],2.643,0xfff4b5,.332);
    const narrow=beam(world,[x+1.01,6.73,-d-1.073],[x-.741,-.54,-d-3.159],.624,0xfffbd9,.21);
    for(const ray of [broad,narrow]){
      const sun=ray.material.uniforms.rayCol.value;
      sunbeams.push({haze,sun,base:sun.clone()})
    }
    for(let i=0;i<9;i++)frond(x+rnd(-1.16,.26),5.06+rnd(-.236,1.188),-d-rnd(.25,4),rnd(0,TAU),rnd(.81,1.65),-1);
    springs.push([new V(x+.38,4.328,-d-2.1),0xd6f9ea,35.42,11.06,true])
   }
   function lantern(d,side,r=0){
    let pos=point(d,side*2.919,2.14+sin(d)*.31,r),[x,y,z]=pos.toArray();
    staticKit.pole([x,y+.454,z],[x+.992*side,y+.454,z],.031,brass,brushed);
    staticKit.pole([x,y+.434,z],[x,y+.254,z],.018,steel,brushed);
    staticKit.disc(x,y+.168,z,.177,.069,steel,brushed,14);staticKit.disc(x,y-.18,z,.151,.069,steel,brushed,14);
    staticKit.bulb(x,y,z,.117,.181,.117,amber,luminous);
    for(let j of [-1,1])staticKit.pole([x+.124*j,y+.16,z],[x+.124*j,y-.16,z],.014,steel,brushed);
    glow(world,x-side*.122,y,z,1.834,0xff9223,.791);
    springs.push([new V(x-side*.393,y-.022,z),0xff9135,12.761,6.81])
   }
   for(let d of [3.12,14.17,24.1,32.87,46.96,55.87,67.73,74.22]){
    lantern(d,d<12||d>56&&d<73&&d%3>2?-1:d%14<7?1:-1);
    if(d>53&&d<76)lantern(d,-1,1)
   }
   const medals=[];
   for(let [i,k] of marks.entries()){
     const p=point(k.d,k.x,k.y),plate=group('铜标 '+k.name,world,...p.toArray(),-Math.sign(k.x)*.941),f=model(plate,false);
     k.pos=p;cliff.stone(p.x+Math.sign(k.x)*.724,k.y-.33,p.z-.385,1.157,1.881,1.207,.843,.087,-.131,.122,'bank0');
     for(let n=0;n<4;n++){
      let rad8=.572-.098*n;
      f.hoop(0,0,.011+n*.029,rad8,.037-n*.004,n===1?0xe7b962:brass,brushed,'z',64)
     }
     f.pole([0,0,-.151],[0,0,.041],.571,0x53412a,brushed,40);
     for(let j=0;j<20;j++){
      let a=j*PI/10;
      f.pole([.173*cos(a),.173*sin(a),.082],[.509*cos(a),.509*sin(a),.075],.013,0xffce7c,brushed);
      f.bulb(.472*cos(a),.472*sin(a),.097,.032,.032,.032,0xe9ac59,luminous)
     }
     f.end();let b=draw(plate,new T.SphereGeometry(.17,24,16),new T.MeshBasicMaterial({color:amber}),'铜标灯芯',false);b.position.z=.13;
     const halo=glow(plate,0,0,.373,2.22,amber,.716);medals.push({plate,b,halo})
   }
   staticKit.end();cliff.end();
   const shutter=group('暗渠机关',world),doors=[];
   for(let j of [-1,1]){
    const door=group('滑岩',shutter,bend(63)-3.54,2.48,-63+2.36*j),h=model(door,false);
    h.panel(0,0,0,.74,5.387,4.767,0x5c4c40,frameMat,.137);
    for(let t of [-1,1])h.panel(.394,0,t*2.214,.107,5.22,.064,brass,brushed);
    for(let y of [-1.37,0,1.37])h.hoop(.403,y,-2.17*j,.129,.024,amber,brushed,'x',32);
    h.end();doors.push(door)
   }
   const boat8=boat(world),eye=new T.SpotLight(0xffdfa5,39,11,.268,.626,1.27);
   const lamp=new T.PointLight(0xffb157,5.4,3.75,1.82),sky=new T.HemisphereLight(0xc2e5ee,0x658179,.758),rim=new T.DirectionalLight(0xfff6da,1.09);
   rim.position.set(5,12,-2);world.add(eye,eye.target,lamp,sky,rim);
   const lights=Array.from({length:4},()=>{let x=new T.PointLight(amber,7,7,1.582);world.add(x);return x});
   const shafts=Pocket.motes(world,1809,()=>[rnd(-5.51,5.51),rnd(.16,5.413),rnd(-79,5)],0xe7d29b,.06);
   const lo=liteDevice?416:711;
   const mirror=new T.WebGLRenderTarget(lo,lo,{depthBuffer:true}),magicEye=new T.PerspectiveCamera();
   const slab=new T.PlaneGeometry(48,123,8,12);slab.rotateX(-PI/2);slab.translate(0,0,-39);
   const surfaceU={clock,night104:nightMix,skyhole:{value:mirror.texture},skyMat:{value:new T.Matrix4()},ocean8:{value:seaTiles},mossy:{value:boulders.paint.grit},lens:{value:new V()},gl: {value:new V()},ripples:{value:lut}};
   const surfaceMat=new T.ShaderMaterial({uniforms:surfaceU,side:T.DoubleSide,vertexShader:`
    varying vec3 pt;
    void main(){pt=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
    varying vec3 pt;
    uniform mat4 skyMat;uniform sampler2D skyhole,ocean8,mossy,ripples;
    uniform float clock,night104;uniform vec3 lens,gl;
    void main(){
     vec2 loc=pt.xz;
     vec2 wake=loc-lens.xz;
     vec2 s=texture2D(ocean8,loc*.189+clock*vec2(.031,.057)).rg;
     vec2 b=texture2D(ocean8,loc*.316+clock*vec2(-.053,.013)).rg;
     float dist=length(wake);
     float rings=sin(23.*dist+clock*-8.)*exp(-.77*dist);
     vec3 V=normalize(cameraPosition-pt),N=normalize(vec3((s.x+b.x-.998)*.418+rings*.22,1.,(s.y+b.y-1.)*.456+rings*.11));
     float f=pow(1.-max(.0,dot(N,V)),3.1);
     vec4 uv=skyMat*vec4(pt,1.);vec2 a=uv.xy/uv.w*.5+.5;
     a+=(N.xz*vec2(.116,.182))*min(1.2,dist*.43+.51);
     vec3 reflection=texture2D(skyhole,clamp(a,.003,.997)).rgb;
     vec2 q=loc*.241+vec2(s.x+b.y,s.y+b.x)*.082;
     float caust=texture2D(ripples,q).r+texture2D(ripples,q.yx+clock*.018).g;
     vec3 under=texture2D(mossy,q*.76).rgb*vec3(.021,.489,.426);
     float cut=dot(N,V);
     under+=vec3(.045,.213,.173)*pow(max(.0,1.-abs(1.-caust)*3.4),4.)*max(.0,cut);
     float glow=max(.0,dot(normalize(gl-pt),reflect(-V,N)));
     vec3 c=mix(under*vec3(.393,.71,.786)*(1.-.661*night104),reflection*vec3(.762,.826,.827),clamp(.246+.86*f,.31,.91));
     c+=vec3(1.,.47,.11)*pow(glow,33.)/(1.+dot(pt-gl,pt-gl));
     c*=.26+.74*smoothstep(.63,1.34,dist);
     gl_FragColor=vec4(mix(c,vec3(.061,.121,.122),smoothstep(15.,45.,distance(pt,cameraPosition))),1.);
     #include <colorspace_fragment>
    }`});
   const surface=draw(world,slab,surfaceMat,'浮光水面',false);
   let tPrev=-10;
   function render(always){
    ledges.select(always||optics.quality()>0);
    const shine=1-.917*nightMix.value;
    for(const {haze,sun,base}of sunbeams){
       haze.material.opacity=.61*shine;sun.copy(base).multiplyScalar(shine)
    }
    world.background.copy(daySky).lerp(nightSky,nightMix.value);
    world.fog.color.copy(dayFog).lerp(nightFog,nightMix.value);
    if(always||state.time<tPrev||state.time-tPrev>.023){
     tPrev=state.time;magicEye.copy(cam,false);magicEye.position.y=-cam.position.y;
     magicEye.rotation.set(-cam.rotation.x,cam.rotation.y,-cam.rotation.z,'YXZ');magicEye.updateMatrixWorld();
     surfaceU.skyMat.value.multiplyMatrices(magicEye.projectionMatrix,magicEye.matrixWorldInverse);
     const old=ren.getRenderTarget();surface.visible=false;
     try{ren.setRenderTarget(mirror);ren.clear();ren.render(world,magicEye)}
     finally{surface.visible=true;ren.setRenderTarget(old)}
    }
    Pocket.drawScene(world)
   }
   return {world,boat:boat8,sky,rim,springs,shafts,lights,lamp,eye,surfaceU,render,medals,doors,mirror,ledges}
 }


 function choose(){
   const items=[
    ['暗洞 · 寻找取景窗','照亮三枚铜标，打开水幕前的石窗。一个人时船自动慢行。',()=>start(0),true],
    ['明洞 · 漂回潭边','沿有天光的水路返回。也能在分岔处改走暗洞。',()=>start(1)]
   ];
   if(Trips.peer()?.kind==='cave'&&Trips.canJoin())items.unshift(['上同一条船','一人掌舵，一人提灯，随时可以交换。',Trips.join,true]);
   Trips.pick('提灯进山','拖动光束或点按铜标，照稳片刻即可点亮。W 加速，S 退船，A / D 控方向。',items)
 }
 function start(route=0,peer=null){
   const gfx=studio||(studio=chamber());
   const {boat:{frame,paddle,lantern},medals,doors,sky,rim,eye,lights,lamp,springs,shafts,surfaceU}=gfx;
   const mine=state.seat,delta=.0001;
   const s={kind:'cave',title:'瀑后洞河',token:peer?.id,exit:'cave',pad:true,route:peer?.route||route,driver:peer?.driver??mine,
     rev:peer?.revision||0,x:peer?.x||0,d:peer?.d||0,sign:0,v:0,mark:peer?.mark||0,angle:peer?.angle||0,tilt:peer?.tilt||.014,
     best:-1,charge:0,align:0,focus:0,hold:0,mode:peer?.mode||0,open:0,rec:peer?.photo||0,tag:0,otherTag:peer?.sign||0,
     docked:false,opening:0,seen:0};
   const partner=()=>Trips.together(s),helm=()=>!partner()||s.driver===mine,runner=()=>!partner()||s.driver!==mine;
   const score=()=>marks.filter((m,i)=>s.mark&(1<<i)).length;
   function nearest(){
    let id=-1,d=15;
    for(let [j,m] of marks.entries())if(!(s.mark&(1<<j))&&abs(s.d-m.d+3.35)<d){
     id=j;d=abs(s.d-m.d+3.35)
    }
    return id
   }
   function aim(id){
    let t=marks[id]?.pos;if(!t)return null;
    const a=point(s.d,s.x,1.151,s.route);a.x-=.433;a.z-=.58;
    let d=t.clone().sub(a),yaw=Math.atan2(d.x,-d.z),b=Math.atan2(d.y,hypot(d.x,d.z));
    return {yaw:shortAngle(yaw-yawAt(s.d,s.route)),tilt:b,range:d.length(),x:d.x}
   }
   function align(){
    if(s.docked){Trips.leave();return}
    if(s.mode===1){
     if(s.open<.972){toast('石窗正在打开');return}
     photo();return
    }
    if(s.d>=48.14&&s.d<50.416&&!s.hold){s.hold=1;s.sign++;s.tag=3;return}
    if(!runner()){toast('你在掌舵，按 Q 和同伴交换提灯');return}
    let i=nearest(),w=aim(i);
    if(!w||w.range>9.634||abs(w.yaw)>1.43){
      if(score()===3)toast(s.d<48?'三枚都亮了，去分岔口选暗洞。':'沿暗洞找到取景窗。');
      else toast('让铜标进入前方光圈。可按 R 退回遗漏处。');return
    }
    s.align=1.491;s.best=i
   }
   function rewind(){
    let i=marks.findIndex((v,i)=>!(s.mark&(1<<i)));
    if(i<0){toast('已经照亮全部铜标。');return}
    s.d=max(0,marks[i].d-5.07);s.x=0;s.v=0;s.align=0;s.angle=0;s.hold=0;s.mode=0;s.rev++;
    s.sign++;s.tag=1;toast('回到'+marks[i].name+'铜标前方')
   }
   function swap(){
    if(!partner()){toast('单人时船会自动缓行，你可以同时掌舵和提灯。');return}
    s.driver=1-s.driver;s.rev++;toast(s.driver===mine?'现在由你掌舵':'现在由你提灯')
   }
   function changeRoute(){
    if(s.d>=50.5){
     if(s.mode===1){continueTrip();return}
     toast('已经驶过分岔口，可按 S 退回');return
    }
    s.route=1-s.route;s.rev++;toast(s.route?'明洞 · 直接返回':'暗洞 · 寻找隐藏石窗')
   }
   function photo(){
     Trips.snapshot('洞河 · 石窗后的飞瀑');s.rec++;s.seen=s.rec;s.sign++;s.tag=4;
     Trips.finish('cave');s.snapped=true
   }
   function continueTrip(){
     s.mode=2;s.d=64.728;s.v=.316;s.hold=1;s.sign++;s.tag=2
   }
   function arrival(){
    s.docked=true;
    if(s.mark===7)Trips.finish('cave');
    Trips.panel([['KeyR',s.mark===7?'再漂一次':'回找铜标',()=>{
      if(s.mark===7){Trips.leave(true);start(0)}else{rewind();s.docked=false;Trips.panel(s.buttons)}
    }],['KeyE','靠岸',()=>Trips.leave(true),'main']])
   }
   function hasFork(){return s.d>=48.14&&s.d<50.416&&!s.hold}
   s.buttons=[
     ['KeyQ','交换角色',swap],
     ['KeyC',()=>s.mode===1?'离开石窗':s.route?'改走暗洞':'改走明洞',changeRoute],
     ['KeyR',()=>s.mark===7?'三枚已亮':'回找铜标',rewind],
     ['Space','加速',null,'hold'],
     ['KeyE',()=>s.mode===1?'拍纪念照':hasFork()?'出发':runner()?'对准铜标':'提醒提灯',()=>{if(helm()&&!runner()&&!hasFork()&&s.mode!==1){s.sign++;s.tag=5;toast('已提醒同伴提灯')}else align()},'main']
   ];
   s.tap=(x,y)=>{
     if(!runner())return;
     let best=.169,k=-1;
     for(let [i,v] of marks.entries()){
       if(s.mark&(1<<i))continue;
       const hit=v.pos.clone().project(cam),d=hypot((hit.x-x)*cam.aspect,hit.y-y);
       if(hit.z<1&&d<best+.14){best=d;k=i}
     }
     if(k>=0){s.best=k;s.align=1.221;return}
     if(s.mode===1||hasFork()){align();return}
     let ray=new V(x,y,.21).unproject(cam).sub(cam.position).normalize();
     s.angle=clamp(shortAngle(Math.atan2(ray.x,-ray.z)-yawAt(s.d,s.route)),-1.457,1.457);
     s.tilt=clamp(Math.asin(ray.y),-.514,.91);s.align=0;s.focus=2.73
   };
   s.spin=(u,v)=>{
    if(runner()){s.angle=clamp(s.angle+u*1.413,-1.498,1.498);s.tilt=clamp(s.tilt+v*1.51,-.497,.824);if(u||v){s.align=0;s.focus=2.73}}
    else s.pan=clamp(s.pan+u,-1.18,1.18)
   };
   s.tick=(dt,j)=>{
    let partner8=partner(),t=state.time;
    if(partner8){
     let p=partner8;
     if(p.revision>s.rev){s.driver=p.driver&1;s.rev=p.revision;s.route=p.route&1}
     s.mark|=(p.mark||0)&7;
     if(p.sign!==s.otherTag){
       if(p.action===1){s.d=p.d;s.x=p.x;s.mode=s.hold=0}
       if(p.action===2){s.mode=2;s.d=64.728;s.hold=1}
       if(p.action===3)s.hold=1;
       if(p.action===4&&s.mode===1&&!s.snapped){Trips.snapshot('洞河 · 石窗后的飞瀑');s.snapped=true;Trips.finish('cave')}
       if(p.action===5)toast('同伴提醒你寻找铜标');
       s.otherTag=p.sign
     }
     if(s.driver!==mine){
       const mix=abs(s.d-p.d)>2.04?1:1-Math.exp(-dt*16.83);
       s.d=L(s.d,p.d||0,mix);s.x=L(s.x,p.x||0,mix);s.v=p.speed||0;
       if(p.mode===1&&s.mode!==2)s.mode=1;
       if(p.mode===2)s.mode=2;
       if(p.hold)s.hold=1;
       if(p.done&&!s.docked)arrival()
     }else{
       s.angle=L(s.angle,p.angle||0,1-Math.exp(-14*dt));s.tilt=L(s.tilt,p.tilt||0,1-Math.exp(-14*dt));
       if(runner()===false)s.charge=p.power||0
     }
    }
    if(s.docked){Trips.status('船已进港　·　'+score()+' / 3',s.mark===7?'船埠在原潭旁，按 E 上岸。':'按 R 回找铜标，也能直接靠岸。',1);return}
    let current=nearest(),goal=aim(current),caught=goal&&goal.range<9.592&&abs(goal.yaw)<1.48;
    if(!helm()&&runner()){
      if(j.h||j.v)s.spin(j.h*dt*.87,j.v*dt*.66)
    }
    if(runner()){
     if(s.align>0&&s.best>=0){
       let a=aim(s.best);s.align-=dt;if(a){
        s.angle=L(s.angle,a.yaw,1-Math.exp(-9.7*dt));
        s.tilt=L(s.tilt,a.tilt,1-Math.exp(-9.7*dt))
       }
     }
     s.focus=max(0,s.focus-dt);
     let ring=(s.align>0||s.focus>0)&&caught&&hypot(s.angle-goal.yaw,s.tilt-goal.tilt)<.158;
     s.charge=clamp(s.charge+dt*(ring?1.464:-2.433),0,1);
     if(s.charge>=1&&ring){s.mark|=1<<current;s.charge=0;s.align=s.focus=0;chime();toast(marks[current].name+'铜标　·　'+score()+' / 3 已点亮');s.angle=0;s.tilt=.008}
    }
    if(helm()){
     const push=keys.has('Space')?1:j.v;
     let drive=push<-.08?push*2.081:.818+max(0,push)*1.806;
     if(caught&&push<.08&&push>=-.08&&current>=0){
       const left=marks[current].d-s.d;
       if(left<4.01&&left>1.)drive=0
     }
     // In the dark branch, give a second player a stable target even if
     // the helmsman's key-up is delayed by rendering or a network stall.
     // Release and press forward again to deliberately pass a marker.
     if(s.route===0&&partner8&&current>=0&&caught&&push>=-.08){
       const lead=marks[current].d-s.d;
       if(lead<3.62&&lead>.65){
         if(s.atMark!==current){s.atMark=current;s.releaseMark=false;s.passMark=false}
         if(push<.08)s.releaseMark=true;
         else if(s.releaseMark)s.passMark=true;
         if(!s.passMark){drive=0;s.v=min(s.v,.297)}
       }
     }
     if(s.d<47)s.hold=0;
     if(hasFork()&&push>-.13)drive=0;
     if(s.mode===1)drive=0;
     if(s.d>61.19&&s.d<64.39&&s.mark===7&&s.route===0&&s.mode===0){
       s.d=62.12;s.mode=1;s.v=0;s.x=0;s.open=0;drive=0;chime();Trips.finish('cave')
     }
     s.v=L(s.v,drive,1-Math.exp(-dt*5.849));
     const lean=s.x+(j.h*1.96-s.x*.66)*dt;
     if(abs(lean)>1.497)s.v*=.911;
     s.x=clamp(lean,-1.518,1.518);s.d=clamp(s.d+dt*s.v,0,77);
     if(s.d>=76.98){arrival();return}
    }
    if(s.mode===1)s.open=clamp(s.open+dt*.535,0,1);
    doors.forEach((door,i)=>door.position.z=-63+(i?1:-1)*(2.36+S(0,1,s.open)*4.55));
    const heading=yawAt(s.d,s.route);
    const twist=s.angle+heading;
    frame.position.copy(point(s.d,s.x,.023*sin(t*2.283),s.route));frame.rotation.set(.018*sin(t*1.761),PI-heading,.017*sin(t*1.487),'YXZ');
    paddle.rotation.set(.04,.37*cos(t*3.)*min(1,abs(s.v)),.489*sin(t*3.054),'YXZ');
    paddle.position.set(.132*sin(t*3.041),.682,-.23);
    lantern.position.set(.487,.842,.815);lantern.rotation.z=.054*sin(t*2.713);
    eye.position.copy(point(s.d,s.x-.433,1.151,s.route));eye.position.z-=.58;
    eye.target.position.copy(eye.position).addScaledVector(new V(sin(twist)*cos(s.tilt),sin(s.tilt),-cos(twist)*cos(s.tilt)),5);
    eye.intensity=41+s.charge*59;lamp.position.copy(eye.position);lamp.intensity=5.42+.57*sin(12.67*t);
    surfaceU.lens.value.copy(frame.position);surfaceU.gl.value.copy(lamp.position);
    shafts.position.y=.217*sin(t*.834);
    let brightness=((opening(s.d)?1:.135)+.12*sin(.31*s.d))*(1-.934*nightMix.value);
    sky.intensity=.499-.207*nightMix.value+.371*brightness;rim.intensity=.63-.293*nightMix.value+1.337*brightness;
    const requested=springs.slice().sort((a,b)=>a[0].distanceToSquared(frame.position)-b[0].distanceToSquared(frame.position));
    for(let [i,item] of lights.entries()){
      let [at,col,power,reach,skylight]=requested[i];
      if(skylight)power*=1-.897*nightMix.value;
      item.position.copy(at);item.color.set(col);item.intensity=power;item.distance=reach
    }
    for(let [i,{b,halo}] of medals.entries()){
      const lit=!!(s.mark&(1<<i));b.material.color.set(lit?0x94ffce:0xffae39);
      halo.material.color.copy(b.material.color);halo.material.opacity=lit?.846:.649+.21*sin(3.882*t);
      halo.scale.setScalar(lit?3.56:1.985+1.983*(current===i?s.charge:0))
    }
    let hint=touchMode?'拖动提灯，轻点铜标 · 摇杆掌舵':'W / S 前进后退　·　拖动提灯　·　R 回找铜标';
    let text=(partner8?helm()?'我掌舵　':'我提灯　':'')+(s.route?'明洞':'暗洞')+'　'+Math.floor(s.d)+' m　·　铜标 '+score()+'/3';
    if(hasFork())hint='分岔口 · '+(touchMode?'可换水道，点出发':'C 换水道，E 出发')+'　·　当前'+(s.route?'明洞':'暗洞');
    else if(s.mode===1)hint=s.open>.978?'E 拍照　·　C 继续漂回潭边':'铜标已集齐 · 石窗正在打开';
    else if(caught)hint=(goal.x>0?'右前方':'左前方')+'有'+marks[current].name+'铜标　·　'+(runner()?(touchMode?'轻点铜标 ':'点它或按 E 对准 ')+Math.round(100*s.charge)+'%':'稳住船，等同伴照亮它');
    else if(s.mark===7)hint=s.d<61?'三个铜标已亮 · 选暗洞打开取景窗':'跟随水流回到潭边';
    else if(s.d>44)hint='R 退回寻找遗漏的铜标，或沿水道返回';
    else if(partner8)hint=helm()?'A / D 掌舵 · W 加速，S 后退，Q 换岗位':'拖动光束寻找铜标，靠近时按 E 对准';
    Trips.status(text,hint,s.mode===1?s.open:caught?s.charge:s.d/77);
   };
   s.lens=()=>{
    let heading=yawAt(s.d,s.route),offset=clamp(s.angle*.554+s.pan,-.783,.783);
    if(s.mode===1){
      Trips.gaze(point(62.224,1.72,1.48,s.route),new V(-14,1.393,-63.93),60);return
    }
    const pos=point(s.d-4.132,.621*s.x,1.69+.026*sin(state.time*1.91),s.route);
    let expected=point(s.d+3.884,s.x*.461,1.17+.78*s.tilt,s.route);
    let center=point(s.d,s.x,.963,s.route);
    expected.x=L(center.x*1.895-pos.x*.895,expected.x,.416);
    expected.y-=.132;
    if(s.d<4.32)expected.x+=1.678*(1-S(1.87,4.32,s.d));
    let dir=expected.clone().sub(pos);dir.applyAxisAngle(Y,-offset*.77);expected.copy(pos).add(dir);
    Trips.gaze(pos,expected,61)
   };
   s.cast=(t)=>{
     for(let i=0;i<2;i++){
       let a=partnerModels[i],b=a.root,driver=!partner()?i===mine:i===s.driver;
       if(!driver&&!partner()){b.visible=false;continue}
       gfx.world.add(b);b.visible=true;
       b.position.set(0,.003,driver?-.66:.631).applyQuaternion(frame.quaternion).add(frame.position);
       b.quaternion.copy(frame.quaternion);a.pose(t,0,false,driver?'划艇':'休息',-.017);
       if(driver)a.rowWith(paddle,.305);else a.rowWith(lantern,.001,0,.292,.004);
       if(s.mode===1){a.bones[3].rotation.y+=.573;a.bones[2].rotation.y+=.26}
     }
   };
   s.draw=gfx.render;
   s.free=()=>{for(let a of partnerModels){if(a.root.parent===gfx.world){scene.add(a.root);a.root.visible=false}}};
   s.net=()=>({d:s.d,x:s.x,driver:s.driver,revision:s.rev,route:s.route,mark:s.mark,angle:s.angle,tilt:s.tilt,power:s.charge,mode:s.mode,speed:s.v,sign:s.sign,action:s.tag,photo:s.rec,hold:s.hold,done:+s.docked});
   s.enter=()=>{s.tick(0,{h:0,v:0})};
   Trips.begin(s);return s
 }
 Trips.shortcuts.cave=choose;Trips.receivers.cave=p=>{Trips.arrive('cave');start(p.route&1,p)};
 return {start,choose,point,quay,marks,get graphics(){return studio}}
})();

