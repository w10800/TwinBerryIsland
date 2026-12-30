// 双莓岛 X  ·  湾心 / Crescent    K – P – L
// Insert after resort.js and before physics.js. All dimensions in metres.
// Deck geometry, navigation slabs and locks are immutable with respect to LOD.
const Gateway10=(()=>{
 const {group,model,hash,lerp,visibility,canvasTexture,printOn}=R8;
 const root=group('湾心 · 门廊与空中花园'),rooms=[],actions=[],id='crescent';
 const X=-46,Z=-76,F=14.4,H=4.65,sky=F+16*H,roof=95.2,Y2=8.8;
 const ivory=0xf2eee5,bone=0xd7d4ca,clay=0xaf8876,sand=0xc4a887,linen=0xe9e4d8,
       umber=0x816958,bronze=0x756d63,gold=0xac9679,onyx=0x29353a,ink=0x243f51,
       mint=0x92adb1,tea=0x527282,warm=0xffe7be,lights=R8.luminous;
 const switches={value:Array.from({length:16},()=>new T.Vector2(1,0))};
 // Continuous relief on the curved reveals. Indirect lighting also modulates
 // the exterior elevation when one suite draws its curtains or puts out the lights.
 function finish(base,key,pane=false){
  const m=base.clone(),orig=base.onBeforeCompile;
  m.name='湾心 · '+key;m.userData.islandLight=true;
  const pale=base===R8.oak,family=base.customProgramCacheKey()+(pale?'/paleAsh':'');
  m.customProgramCacheKey=()=>'crescent10_'+family+(pane?'/pane':'/walls');
  m.onBeforeCompile=(s,...args)=>{
   orig.call(m,s,...args);
   Object.assign(s.uniforms,{bayNight:nightMix,bayRoom:switches});
   const v='varying vec3 bayPoint;\n';
   s.vertexShader=v+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    vec4 bayLocal10=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     bayLocal10=instanceMatrix*bayLocal10;
    #endif
    bayPoint=(modelMatrix*bayLocal10).xyz;`);
   s.fragmentShader=v+'uniform float bayNight; uniform vec2 bayRoom[16];\n'+s.fragmentShader;
   // Lift the pigment under the grain on pale ash. Keep the texture
   // and the existing triplanar normal response on all six faces.
   if(pale)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`
    #ifdef USE_COLOR
     diffuseColor.rgb=mix(diffuseColor.rgb,vColor.rgb*vec3(1.,.972,.932),.458);
    #endif
    #include <normal_fragment_begin>`);
   if(pane){
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 eye10=normalize(vViewPosition);
     vec3 ray10=inverseTransformDirection(reflect(-eye10,normal),viewMatrix);
     float rim10=pow(clamp(1.-abs(dot(eye10,normal)),0.,1.),2.55);
     vec3 sky10=mix(vec3(.076,.186,.29),vec3(.64,.832,.94),smoothstep(-.15,.48,ray10.y));
     sky10=mix(sky10,vec3(.032,.057,.094)+vec3(.19,.082,.021)*exp(-abs(ray10.y)*8.),bayNight);
     outgoingLight=mix(outgoingLight,sky10,.56+.36*rim10);
     float glassB10=smoothstep(31.,98.,length(vViewPosition));
     diffuseColor.a=min(.79,diffuseColor.a+.47*rim10+glassB10*.256);
     #include <opaque_fragment>`);
    return
   }
   s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
     vec3 b10=bayPoint-vec3(-46.,14.4,-76.);
     bool in10=b10.y>=-.03&&b10.y<74.37&&abs(b10.x)<21.89&&abs(b10.z)<7.17;
     vec2 sw10=vec2(1.,0.);
     if(in10)sw10=bayRoom[int(clamp(floor((b10.y+.03)/4.65),0.,15.))];
     vec3 n10=inverseTransformDirection(normal,viewMatrix);
     float ht10=in10?mod(b10.y+.03,4.65):mod(bayPoint.y-1.98,6.8);
     float edge10=in10?min(abs(abs(b10.x)-11.5),abs(abs(b10.z)-7.2)):1.;
     float shade10=1.-.32*exp(-4.*max(ht10,0.)-1.8*edge10);
     if(in10){
       vec2 alcove10=vec2(abs(b10.x),b10.z);
       float screen10=max(0.,abs(alcove10.y+2.396)-.28);
       // Shadow beneath the shaped foot rail. The break between both
       // short returns at the dressing entry stays open and evenly lit.
       vec2 j45=abs(b10.xz-vec2(-1.762,.071));
       float shoe45=length(max(vec2(.0),j45-vec2(.066,1.838)));
       float cuff45=length(max(vec2(.0),abs(b10.xz-vec2(-1.77,-4.963))-vec2(.067,.832)));
       shade10*=1.-.49*exp(-6.35*min(shoe45,cuff45)-5.1*abs(ht10-.04));
       vec2 vanity45=b10.xz+vec2(5.977,1.916);
       float bench45=min(max(0.,length(vanity45)-.282),
           length(max(vec2(.0),abs(vanity45-vec2(0.,.545))-vec2(1.384,.27))));
       shade10*=1.-.432*exp(-5.36*bench45-5.18*abs(ht10-.036));
       float cove10=smoothstep(11.4,12.25,alcove10.x);
       float return10=min(abs(alcove10.x-11.82),abs(alcove10.y+7.05));
       shade10*=1.-cove10*.34*exp(-4.*abs(ht10-.05))*max(exp(-3.6*return10),.6*exp(-5.*screen10)*step(13.5,alcove10.x));
       float bed10=length(max(vec2(0.),abs(b10.xz-vec2(-5.61,1.16))-vec2(1.445,1.382)));
       float sofa10=length(max(vec2(0.),abs(b10.xz-vec2(5.61,(b10.y>=18.6&&b10.y<37.2)?5.18:1.686))-vec2(1.986,.493)));
       float tub10=max(0.,length((b10.xz-vec2(8.953,-2.53))*vec2(.67,1.))-.63);
       shade10*=1.-.51*exp(-3.72*min(bed10,min(sofa10,tub10)))*exp(-5.8*abs(ht10-.036));
     }
     float wells10=cos(bayPoint.x*1.57)*cos(bayPoint.z*1.57);
     float down10=max(0.,-n10.y);
     float bounce10=.17+.087*wells10+.47*down10+.19*exp(-abs(ht10-1.28)*1.5);
     if(in10){
       bounce10+=.57*exp(-abs(ht10-3.31)*3.32)+.5*exp(-abs(b10.z+.65)*2.);
       float wallEdge=exp(-4.73*max(.0,edge10));
       float ceilingEdge=exp(-5.2*abs(ht10-3.4));
       shade10*=1.-.19*wallEdge*ceilingEdge;
       bounce10+=.22*ceilingEdge*exp(-2.5*abs(abs(b10.z)-6.45));
       if(abs(b10.x+5.977)<2.79&&b10.z<-.936){
          vec3 wall45=vec3(abs(b10.x+5.977)-.994,(ht10-1.786)*.78,b10.z+1.17);
          bounce10+=.87/(1.+5.72*dot(wall45,wall45));
       }
       if(abs(b10.x)>11.5){
         vec3 c=b10;
         c.y=ht10;
         c.x=abs(c.x);
         vec3 d=c-vec3(15.,2.22,1.91);
         vec3 wall=c-vec3(12.41,2.77,-3.59);
         vec3 strip=c-vec3(15.1,3.85,-6.46);
         strip.x=max(abs(strip.x)-2.8,0.);
         float rimCone10=.32+.68*max(0.,dot(-normalize(d+vec3(0.,.001,0.)),n10));
         bounce10+=1.63*rimCone10/(1.+.74*dot(d,d))+.96/(1.+1.77*dot(wall,wall))+.64/(1.+dot(strip,strip));
       }
       reflectedLight.directDiffuse*=.67*(1.-.89*sw10.y*float(abs(b10.x)<11.75));
       reflectedLight.indirectDiffuse*=1.-.8*sw10.y*float(abs(b10.x)<11.75);
     }
     reflectedLight.indirectDiffuse=shade10*(reflectedLight.indirectDiffuse+
       diffuseColor.rgb*(vec3(.107,.093,.078)*(1.-bayNight)*(1.-sw10.y)
       +vec3(1.,.583,.263)*sw10.x*bounce10*(.182+1.12*bayNight)));
    `)
  };
  return m
 }
 const stone=finish(Haven.stone,'银灰洞石'),wood=finish(R8.oak,'浅色白蜡木'),fabric=finish(R8.wool,'亚麻'),
       metal=finish(R8.brushed,'拉丝金属'),mat=finish(R8.plain,'釉面'),glass=finish(R8.softGlass,'中空玻璃',true),
       tint=finish(R8.shadedGlass,'蓝灰玻璃',true);
 glass.opacity=.126;tint.opacity=.254;
 const node=(tag,parent=root)=>group(tag,parent);
 const near=(tag,x,y,z,r,parent=root)=>model(visibility(node(tag,parent),x,y,z,r),false);
 const fixed=(x,y,z,w,h,d,a=0,k='gateway10')=>block(x,z,w,d,a/rad,y,y+h,k);
 const slab=(x,y,z,w,d,h=.46,a=0)=>fixed(x,y-h,z,w,h,d,a,'slab');
 function action(x,y,z,name,fn,r=2.2,when=null){
  const a=R8.action(x,y,z,r,name,fn,()=>abs(P.y-y)<1.38&&(!when||when()),.52);
  actions.push(a);return a
 }
 const go=(x,y,z,yaw=0,pitch=-.065)=>{
  if(Trips.active)Trips.leave(true);
  if(state.modal)closeSheet();
  const p=safeSite(x,z,y,false,2.16,state.peer);
  if(!p||abs(p.y-y)>.36){toast('请等门前的旅客通过，再试一次。');return false}
  clearKeys();state.ride=null;place(p.x,p.z,yaw,pitch,p.y);miniTime=-1e3;optics.reset();return true
 };
 function sit(title,x,y,z,a,p=-.09,fov=64){
  const s={kind:'rest9',title,pad:true,exit:{...P},buttons:[['KeyE','起身',()=>Trips.leave(true),'main'],['Space','拍照',()=>Trips.snapshot(title)]]};
  s.tick=(dt,j)=>{s.pan+=dt*j.h;s.tilt=clamp(s.tilt+dt*j.v,-1.05,1.06);Trips.status(title,'拖动环顾 · 空格拍照 · E 起身')};
  s.lens=t=>Trips.camera(x,y+.005*sin(t*1.89),z,a+s.pan,p+s.tilt,fov);
  Trips.begin(s)
 }
 function hitLine(a,b,y,h,w=.115,k='rail'){
  fixed((a[0]+b[0])*.5,y,(a[1]+b[1])*.5,w,h,hypot(a[0]-b[0],a[1]-b[1])+.006,Math.atan2(b[0]-a[0],b[1]-a[1]),k)
 }
 // Tangent arcs and flat stretches share the same points, including at rails.
 function outline(x,z,w,d,r,n=7){
  const q=[];
  for(let j=0;j<4;j++)for(let i=0;i<=n;i++){
   const a=PI*.5*(j+i/n);
   q.push([x+(j===0||j===3?1:-1)*(w/2-r)+r*cos(a),z+(j<2?1:-1)*(d/2-r)+r*sin(a)])
  }
  return q
 }
 function ring(q,f){q.forEach((a,i)=>f(a,q[(i+1)%q.length],i))}
 const at=(p,y)=>[p[0],y,p[1]];
 function belt(m,q,y,h,c,v){
  ring(q,(a,b)=>m.face(at(a,y),at(a,y+h),at(b,y+h),at(b,y),c,v))
 }
 function cap(m,q,x,y,z,c,v,down=false){
  ring(q,(a,b)=>{const u=[x,y,z],d=[(x+a[0])*.5,y,(z+a[1])*.5];
   if(down)m.face(at(a,y),at(b,y),u,d,c,v);else m.face(u,at(b,y),at(a,y),d,c,v)
  })
 }
 function rounded(m,x,y,z,w,h,d,r,c,v,n=6){
  const q=outline(x,z,w,d,min(r,w*.496,d*.496),n);
  belt(m,q,y,h,c,v);cap(m,q,x,y+h,z,c,v);cap(m,q,x,y,z,c,v,true);return q
 }
 function deck(m,x,y,z,w,d,r,h=.54,top=ivory,collision=true){
  const q=outline(x,z,w,d,r,10);
  const polished=z===Z&&abs(x-X)<2.09&&y>=2;
  cap(m,q,x,y,z,polished?(y===2?0xd0bfa6:y===Y2?0xc4b39c:0xd1c5b4):top,polished?design.shell:stone);
  cap(m,q,x,y-h,z,polished?0xebe1ce:y>14?0xbac5be:sand,polished?design.shell:y>14?stone:wood,true);
  belt(m,q,y-h,h,ivory,stone);
  belt(m,outline(x,z,w+.032,d+.032,r+.016,10),y-h+.069,.078,bronze,metal);
  if(y<14||y>=sky)belt(m,outline(x,z,w+.041,d+.041,r+.021,10),y-h+.156,.024,warm,lights);
  belt(m,outline(x,z,w+.047,d+.047,r+.024,10),y-.054,.048,bone,metal);
  if(collision){
   slab(x,y,z,w,d-2*r,h);
   for(let k of [-1,1])for(let j=0;j<6;j++){
    const half=r*sqrt(1-((j+.5)/6)**2);
    slab(x,y,z+k*(d/2-r+r*(j+.5)/6),w-2*r+2*half,r/6,h)
   }
  }
  return q
 }
 function ground(m,x,z,w,d,r,water=false){
  deck(m,x,2,z,w,d,r,.47,ivory,false);
  floorArea(x,z,w-1,d-1,0,2);
  if(!water){floorArea(x,z,w+1.25,d+1.25,0,1.809);rounded(m,x,1.47,z,w+1.24,.34,d+1.24,r+.62,bone,stone)}
  else {
   for(let a of [-.41,-.18,0,.18,.41])for(let b of [-.37,.37])m.disc(x+a*w,.64,z+d*b,.47,2.1,onyx,mat,12)
  }
  for(let i=-Math.floor(w/4)+2;i<=Math.floor(w/4)-2;i++)m.panel(x+i*2,2.003,z,.013,.007,d-.16,0xbcb4a6,mat);
  for(let j=-Math.floor(d/4)+2;j<=Math.floor(d/4)-2;j++)m.panel(x,2.003,z+j*2,w-.16,.006,.013,0xbcb4a6,mat)
 }
 function rail(m,a,b,y,h=1.16,pane=glass,solid=true){
  const len=hypot(a[0]-b[0],a[1]-b[1]),n=Math.ceil(len/2.35);
  if(solid)hitLine(a,b,y,h);
  m.face(at(a,y+.075),at(a,y+h-.034),at(b,y+h-.034),at(b,y+.075),0x9dbdbb,pane);
  const angle=Math.atan2(b[0]-a[0],b[1]-a[1]);
  for(let j of [0,1])m.panel((a[0]+b[0])/2,y+(j?h-.022:.063),(a[1]+b[1])/2,j?.059:.11,j?.046:.117,len+.026,j?gold:bronze,metal,0,[0,angle,0]);
  for(let i=0;i<n;i++){
   const x=lerp(a[0],b[0],i/n),z=lerp(a[1],b[1],i/n);
   m.panel(x,y+.23,z,.042,.45,.04,bronze,metal);
   if(h>2)m.panel(x,y+h/2,z,.085,h,.085,onyx,metal)
  }
 }
 function rim(m,x,y,z,w,d,r,gaps=[],h=1.16){
  const q=outline(x,z,w-.36,d-.36,r-.18,5);
  ring(q,(a,b,i)=>{
   const g=gaps.find(([j])=>i===5+j*6);
   if(!g){rail(m,a,b,y,h);return}
   let u=a[0]===b[0]?1:0;
   const p=a.slice(),v=b.slice();
   p[u]=g[1]-Math.sign(b[u]-a[u])*g[2]/2;v[u]=g[1]+Math.sign(b[u]-a[u])*g[2]/2;
   rail(m,a,p,y,h);rail(m,v,b,y,h)
  })
 }
 function lathe(m,x,y,z,pts,c,v,n=24,rx=1,rz=1){
  const geo=new T.LatheGeometry(pts.map(([r,h])=>new T.Vector2(r,h)),n);
  m.primitive(geo,x,y,z,rx,1,rz,c,v);geo.dispose()
 }
 function fins(m,x,y,z,w,h,n,c=sand,dir=0,depth=.158){
  for(let i=0;i<n;i++){
   const u=((i+.5)/n-.5)*w;
   m.panel(x+u*cos(dir),y+h/2,z-u*sin(dir),w/n*.47,h,depth,c,wood,0,[0,dir+.16,0])
  }
 }
 function pier(m,x,y,z,h,r=.46){
  m.disc(x,y+h/2,z,r,h,bone,stone,24);
  for(let k of [.1,h-.13])m.disc(x,y+k,z,r+.036,.181,bronze,metal,24);
  m.disc(x,y+.227,z,r+.019,.028,warm,lights,24);
  for(let i=0;i<12;i++)m.panel(x+r*cos(i*PI/6),y+h/2,z+r*sin(i*PI/6),.021,h-.4,.023,gold,metal);
  fixed(x,y,z,r*1.79,h,r*1.79)
 }
 const labels=new Map();
 function sign(m,x,y,z,t,en,w,a=0){
  const key=t+en;
  if(!labels.has(key))labels.set(key,R8.signTexture(768,208,(c,W,D)=>{
   c.fillStyle='#243332';c.fillRect(0,0,W,D);c.fillStyle='#e4c799';c.textAlign='center';
   c.font='500 76px "Songti SC",serif';c.fillText(t,W/2,103,710);
   c.font='27px Georgia';c.fillText(en,W/2,166,706);
   for(let u of [36,610])c.fillRect(u,85,122,1.2)
  },key));
  m.panel(x,y,z,w+.06,w*.271+.06,.079,bronze,metal,0,[0,a,0]);
  printOn(m.parent,labels.get(key),x+.041*sin(a),y,z+.041*cos(a),w,w*.271,a)
 }
 const salonKit103={X,Z,stays,roomHere,rounded,lathe,wood,metal,mat,fabric,stone,glass,lights};
 const teaRoom103=TeaRoom103(salonKit103),deskRoom103=DeskRoom103(salonKit103);
 const salonHost=r=>r.lounge<2?teaRoom103:deskRoom103;
 const design=Hotel103({X,Z,F,H,Y2,sky,roof,fixed,action,stays,roomHere,sit,rounded,lathe,wood,metal,mat,fabric,glass,
  lights,finish,stone,leaves,sign,near,root});
 function art(m,x,y,z,w,a=0,style=0){
    return design.portrait(m,x,y,z,w-.113,a,6+style)
 }
 // Fan-shaped leaves and arching heliconia bracts, cut with a central vein.
 function leaves(m,x,y,z,s,N=27,bloom=false){
  // All blades reuse one indexed ribbon, baked into the original hotel
  // material batch. Both halves meet along a continuous, rounded rib.
  const tones=[0x3c694c,0x58774f,0x699253,0x789857,0x386e58],c=new T.Color();
  const n=s>.58?6:s>.3?5:4,tip=3*n-2,ix=[0,1,2,0,2,3];
  for(let i=1;i<tip-3;i+=3)ix.push(i,i+3,i+1,i+1,i+3,i+4,i+1,i+4,i+5,i+1,i+5,i+2);
  ix.push(tip-3,tip,tip-2,tip-2,tip,tip-1);
  const g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(3*(tip+1)),3);
  g.setAttribute('position',p);g.setIndex(ix);
  for(let j=0;j<N;j++){
   const a=j*2.399+x+z,q=hash(j+32,31),l=s*(.62+.48*hash(j,133)),h=s*(.6+.91*q);
   const ca=cos(a),sa=sin(a);
   const pt=(t,k=0)=>{
    const r=l*((1.4-q)*t+.08),u=k*l*(.115+.034*q)*sin(t*PI)**.78;
    const bend=.073*l*t*sin(3.14*t+j);
    const up=h*(1.71*t-1.16*t*t)-abs(u)*.406+u*.337*sin(4*t+2*a);
    return [r*ca+(u+bend)*sa,up,r*sa-(u+bend)*ca]
   };
   p.setXYZ(0,...pt(0));p.setXYZ(tip,...pt(1));
   for(let k=1;k<n;k++)for(let b=-1;b<=1;b++)p.setXYZ(3*k-1+b,...pt(k/n,b));
   g.computeVertexNormals();
   m.primitive(g,x,y,z,1,1,1,c.set(tones[j%tones.length]).multiplyScalar(.78+.35*q),mat);
   if(bloom&&j%4===0){
    const local=pt(.71),u=[x+local[0],y+local[1],z+local[2]];
    m.pole([x,y,z],[u[0],u[1]+s*.58,u[2]],.011*s,0x5c7c3b,mat,5);
    for(let k=0;k<5;k++){
     const q=a+k*TAU/5,dx=cos(q),dz=sin(q),up=.027*sin(q*2.);
     const petal=(r,t,h)=>[u[0]+(dx*r+dz*t)*s,u[1]+(.584+h+up)*s,u[2]+(dz*r-dx*t)*s];
     for(let side of [-1,1]){
      const c=k===0?0xdca26f:side>0?ivory:linen;
      m.face(petal(0,0,0),petal(.066,.052*side,.061),petal(.159,.061*side,.098),petal(.102,0,.047),c,mat);
      m.face(petal(.102,0,.047),petal(.159,.061*side,.098),petal(.208,.032*side,.063),petal(.221,0,.053),c,mat)
     }
    }
   }
  }
 }
 function pot(m,x,y,z,s=.69,blocker=true){
  lathe(m,x,y,z,[[.24*s,0],[.38*s,.08*s],[.51*s,.83*s],[.52*s,.96*s],[.43*s,.97*s],[.43*s,.91*s],[0,.91*s]],bone,stone,24);
  m.disc(x,y+.124*s,z,.404*s,.047*s,bronze,metal);
  leaves(m,x,y+.893*s,z,s,31,true);
  if(blocker)fixed(x,y,z,.91*s,1.45*s,.91*s)
 }
 function trough(m,x,y,z,w,s=.6,solid=true){
  rounded(m,x,y,z,w,.56,.89,.39,bone,stone);
  rounded(m,x,y+.53,z,w-.08,.065,.807,.369,onyx,mat);
  for(let i=.45;i<w-.27;i+=.63)leaves(m,x-w/2+i,y+.56,z,s*(.71+.62*hash(Math.round(i*9),21)),13);
  if(solid)fixed(x,y,z,w,.93,.85)
 }
 // The belt gardens are visible against the white slab from the water.
 // A folded section, with a warm leaf edge and a darker underside, is used
 // instead of a transparent billboard so the greenery also casts a silhouette.
 function grove(m,x,y,z,s,seed,tree=false){
  const pick=[0x1b513d,0x406d42,0x627b37,0x648d54,0x7ba252,0x274b37];
  if(tree){
   m.pole([x,y,z],[x-.17*s,y+1.899*s,z+.065],.076*s,0x674734,wood,7);
   for(let j=0;j<7;j++){
    const a=2.399*j+.23*seed,r=(.8+.42*hash(j,seed))*s;
    const u=x+r*cos(a),v=z+r*sin(a),h=y+(1.28+hash(j,seed+13)*.982)*s;
    m.pole([x-.087*s,y+.889*s,z],[u,h,v],.031*s,umber,wood,6);
    grove(m,u,h,v,.71*s,seed*11+j)
   }
  }
  for(let i=0;i<14;i++){
   const a=2.399*i+seed,L=s*(.49+.59*hash(i,seed)),r=s*(.54+.425*hash(i,seed+8));
   const p=(u,k,h)=>[x+r*cos(a)*u-L*k*sin(a),y+L*h,z+r*sin(a)*u+L*k*cos(a)];
   const h=.16+.453*hash(i,seed+19),q=.077+.119*hash(i,seed+51);
   for(let k of [-1,1]){
    const c=pick[(i+(k===1?1:0))%6];
    const a=p(0,0,0),b=p(.42,0,.528),e=p(.847,0,.562+h*.38),f=p(1.08,0,h);
    const v=p(.31,k*q*.82,.308),w=p(.752,k*q,.413+h*.36);
    m.face(a,v,w,b,c,mat);
    m.face(b,w,f,e,c,mat)
   }
  }
 }
 function gardenBand(m,x,y,z,w,seed,sign=1){
  rounded(m,x,y,z,w,.684,.931,.418,bone,stone);
  rounded(m,x,y+.662,z,w-.137,.065,.824,.39,onyx,mat);
  fixed(x,y,z,w,.95,.971);
  for(let i=0;i<w-.35;i+=.439){
   const u=x-w*.5+i+.277,t=hash(Math.round(i*8),seed);
   grove(m,u,y+.711,z,.753+.677*t,seed+Math.round(i*5));
   const l=(.724+1.587*hash(Math.round(i*8)+49,seed));
   for(let j=0;j<8;j++){
    const k=j/8,v=z+sign*(1.213+.13*sin(4*k)),b=y+.914-k*l;
    const a=u+.281*sin(4*k)*t;
    const q=hash(j+seed,Math.round(i*11));
    for(let k of [-1,1]){
     const f=(x,h,d)=>[a+k*x,b+h,v+d*sign];
     m.face(f(0,0,.05),f(.153+.051*q,-.083,.106),f(.115,-.24,.17),f(.094,-.314-.145*q,.163),k===1?0x517b41:0x376639,mat)
    }
   }
  }
 }
 function lamp(m,x,y,z,ceiling,r=.34,fixture=m){
  // Satin cap, opal lens and a single narrow metallic edge. The cable
  // terminates at the actual plane above this fitting.
  fixture.disc(x,ceiling-.023,z,.092,.052,graphite,metal,14);
  fixture.pole([x,y+.485*r,z],[x,ceiling,z],.009,graphite,metal,6);
  const lens=[[0,.04],[.43,.067],[.759,.138],[.941,.235],[.977,.299],[.969,.379],[.819,.463],[0,.463]];
  lathe(m,x,y,z,lens.map(([a,b])=>[a*r,b*r]),0xffe8ce,lights,28);
  if(fixture!==m)lathe(fixture,x,y+.003,z,lens.map(([a,b])=>[a*r-.003*a,b*r]),linen,mat,28);
  const cap=[[.966,.324],[1,.363],[.998,.414],[.733,.546],[.311,.597],[.161,.599],[0,.599]];
  lathe(fixture,x,y,z,cap.map(([a,b])=>[a*r,b*r]),ivory,mat,28);
  fixture.disc(x,y+.354*r,z,r*1.001,.015,champagne,metal,28);
  fixture.disc(x,y+.651*r,z,r*.113,r*.112,graphite,metal,16)
 }
 function rug(m,x,y,z,w,d,c=tea){
  // The finished boards reach 9 mm above datum. Weave sits directly on
  // them inside the suite, directly on the terrazzo in public rooms.
  const base=y+(y===0?.01:.001),top=base+.005;
  rounded(m,x,base,z,w,.005,d,.164,c,fabric,4);
  for(const k of [-1,1]){
   m.panel(x,top+.0006,z+k*(d/2-.057),w-.236,.001,.018,linen,fabric);
   m.panel(x+k*(w/2-.057),top+.0006,z,.018,.001,d-.236,linen,fabric);
   const count=Math.floor((w-.38)/.055);
   for(let i=0;i<count;i++){
    const p=x+(i-(count-1)*.5)*.055,v=z+k*(d/2-.009),n=hash(i+k*21,count);
    const tail=v+k*(.038+.038*n),a=top-.001,b=base+.001;
    m.face([p-.013,a,v],[p+.013,a,v],[p+.011*n,b,tail],[p-.012,b,tail],n>.61?bone:linen,fabric)
   }
  }
 }
 function vase(m,x,y,z,s=1){
  lathe(m,x,y,z,[[.077,0],[.13,.116],[.117,.225],[.058,.28],[.057,.345],[.04,.35]],tea,mat,18,s,s);
  leaves(m,x,y+.32,z,.212*s,12,true)
 }
 const cloth103=Upholstery103.material(finish(R8.plain,'湾心坐垫 · 雪尼尔'));
 cloth103.name='湾心 · 座组软包';
 function couch(m,x,y,z,w=3.86,c=linen,a=0,collision=true,throwColor=0){
  const at=(u,v)=>[x+cos(a)*u+sin(a)*v,z+cos(a)*v-sin(a)*u];
  function pad(u,h,v,W,H,D,C,M,r,rx=0,rz=0){
   const [X,Z]=at(u,v);m.panel(X,y+h,Z,W,H,D,C,M,r,[rx,a,rz])
  }
  // Each guest room clones its fixed joinery but registers the cloth after
  // placement, so detail is selected at that floor's actual world position.
  if(w>=1.76){
     pad(0,.042,0,w-.29,.084,.712,0x49382e,wood,.012);
     pad(0,.177,-.012,w-.071,.225,.883,umber,wood,.043);
     pad(0,.294,.049,w-.221,.052,.791,0x7c5638,wood,.013);
     pad(0,.427,-.392,w-.203,.315,.132,umber,wood,.028);
     pad(0,.213,.432,w-.151,.014,.012,gold,metal,0);
     for(const side of [-1,1]){
        pad(side*(w/2-.071),.471,0,.171,.437,.866,sand,wood,.049);
        pad(side*(w/2-.071),.688,0,.17,.049,.854,mint===c?tea:c,fabric,.024)
     }
     const soft={x,y,z,width:w,color:c,yaw:a,apricot:clay,jade:tea,back:c,throw:throwColor,material:cloth103};
     if(m.bayCushions)m.bayCushions.push(soft);else Upholstery103.attach(m.parent,soft);
     if(collision)fixed(x,y,z,w,1.06,1.13,a);
     return
  }
  // Recess the plinth under the upholstered rail. It bears on the
  // flooring even on the terrace where the seats sit slightly higher.
  pad(0,.023,0,w-.336,.102,.812,0x47423e,mat,0);
  pad(0,.157,0,w-.13,.207,1.012,umber,wood,.061);
  pad(0,.25,0,w,.179,1.135,c,fabric,.081);
  pad(0,.618,-.49,w,.79,.249,c,fabric,.118,-.094);
  for(let k of [-1,1]){
   pad(k*(w/2-.128),.479,0,.253,.563,1.144,c,fabric,.109);
   if(w<1.65&&k===1)continue;
   const twist=hash(Math.round(21*x)+k,Math.round(z*37));
   pad(k*(w/2-.544),.726+.031*twist,-.099-.041*twist,.571,.515,.243,k>0?tea:clay,fabric,.116,-.286-twist*.107,k*(.079+.256*twist))
  }
  const n=Math.max(1,Math.round(w/1.17)),w0=(w-.481)/n;
  for(let i=0;i<n;i++){
   const u=(i-(n-1)*.5)*w0;
   pad(u,.421,.087,w0-.013,.221,.897,c,fabric,.092);
   pad(u,.777,-.262,w0-.021,.572,.236,c,fabric,.111,-.218);
   pad(u,.442,.533,w0-.136,.008,.015,sand,fabric,0)
  }
  if(collision)fixed(x,y,z,w,1.06,1.13,a)
 }
 function teaTable(m,x,y,z,collision=true){
  m.disc(x,y+.009,z,.491,.082,graphite,metal,24);
  lathe(m,x,y,z,[[.51,.02],[.56,.089],[.34,.15],[.29,.35],[.58,.4]],bronze,metal,32);
  m.disc(x,y+.433,z,.701,.086,bone,stone,40);m.disc(x,y+.47,z,.711,.015,gold,metal,40);
  vase(m,x+.184,y+.48,z-.094,.76);
  for(let j=0;j<3;j++)m.panel(x-.223+.018*cos(5*j),y+.5+j*.039,z+.116+.015*sin(5*j),.32,.036,.256,[tea,ivory,clay][j],mat,0,[0,-.137+.106*j+.053*cos(j),0]);
  if(collision)fixed(x,y,z,1.21,.54,1.21)
 }
 function salon(m,x,y,z,a,title,c=linen){
  rug(m,x,y,z,5.55,4.18,mint);
  couch(m,x-sin(a)*1.211,y,z-cos(a)*1.211,3.995,c,a);
  teaTable(m,x+sin(a)*.404,y,z+cos(a)*.404);
  action(x+.99*cos(a),y,z-.99*sin(a),title,()=>sit(title,x+.64*cos(a)-sin(a)*1.02,y+1.29,z-.64*sin(a)-cos(a)*1.02,PI-a),1.87)
 }
 // Plated tasting service. The set includes a fish course and a berry
 // entremets, each framed by a charger with a hand-gilded rim.
 function courses(m,x,y,z,n,course){
  for(let j=0;j<n;j++){
   const a=PI/4+j*TAU/n;
   function p(u,v,h){return [x+v*sin(a)+u*cos(a),y+h,z+v*cos(a)-u*sin(a)]}
   const dish=(h,pts,c,s=24)=>lathe(m,...p(0,.539,h),pts,c,mat,s);
   m.disc(...p(0,.539,.782),.248,.012,0x647777,fabric,28);
   m.disc(...p(0,.539,.791),.217,.009,champagne,metal,28);
   dish(.799,[[.12,0],[.202,.013],[.197,.023],[.124,.012],[0,.012]],ivory,32);
   lathe(m,...p(0,.539,.819),[[.181,0],[.185,.0021]],gold,metal,23);
   if(course===1){
    // Saffron bisque in a glazed bowl. Oil, pumpkin seeds and toasted
    // sourdough sit inside the rim, clear of the dessert fork.
    dish(.817,[[.073,0],[.089,.013],[.151,.089],[.144,.092],[.091,.047]],0xbdd0c6,19);
    m.disc(...p(0,.539,.894),.124,.021,0xd88343,mat,20);
    for(let i=0;i<9;i++){
     const r=.083-.006*i;
     m.disc(...p(.005+r*sin(i*1.91),.536+r*cos(i*1.91),.907),i%2?.012:.007,.004,i%2?0xf2d2a0:0x5e7c43,mat,7)
    }
    m.panel(...p(-.146,.522,.899),.041,.033,.176,0xbe874f,mat,.008,[.255,a+.561,.04]);
    leaves(m,...p(.018,.55,.909),.036,6)
   }else if(course===2&&j===0){
    // A deliberately light service for two on the sunset terrace.
    dish(.818,[[.061,0],[.064,.027],[.084,.129],[.077,.13],[.067,.089]],mint,16);
    m.disc(...p(0,.539,.937),.07,.006,0x71432a,mat,16);
    for(let i=0;i<5;i++){
     const t=k=>p(.075+.043*sin(k*PI/5),.539,.882+.043*cos(k*PI/5));
     m.pole(t(i),t(i+1),.009,mint,mat,5)
    }
    for(let i=0;i<2;i++)m.disc(...p(-.116,.511+.074*i,.838),.043,.042,i?0x9b5864:0xcd965e,mat,13)
   }else if(j%2===0){
    // Glazed trout, citrus butter, herb tops and pencil asparagus.
    m.disc(...p(0,.539,.814),.115,.005,0xe4c470,mat,23);
    for(let t=0;t<3;t++){
     const v=.589+.017*t;
     m.pole(p(-.106,v+.013,.825),p(.078,v-.069,.825),.0086,t%2?0x597533:0x668744,mat,7);
     m.pole(p(.07,v-.063,.825),p(.098,v-.076,.825),.0101,0x3a602f,mat,6)
    }
    m.panel(...p(.017,.535,.861),.173,.061,.084,0xda7949,mat,.013,[.032,a+.358,0]);
    for(let i=-3;i<=3;i++){
     const u=.021*i;
     m.pole(p(u+.004,.491-u*.378,.889),p(u+.028,.562-u*.378,.895),.0022,0xa7572e,mat,4)
    }
    for(let i=-1;i<=1;i++){
     const u=-.092+i*.019,v=.465+.016*i;
     m.disc(...p(u,v,.825),.026,.014,0xe4b635,mat,11);
     m.disc(...p(u,v,.833),.022,.003,0xffeb99,mat,11)
    }
    for(let i=0;i<6;i++)m.disc(...p(.119-.014*i,.538+.017*i,.823),.009-.001*i,.006,0x648143,mat,8);
    leaves(m,...p(.011,.516,.898),.041,7)
   }else{
    dish(.816,[[.061,0],[.077,.014],[.075,.064],[.067,.073],[0,.074]],0xd39a61,18);
    dish(.837,[[.076,.0],[.076,.049],[.058,.079],[0,.08]],0xffeacb,18);
    for(let i=0;i<5;i++){
     const u=.034*cos(i*2.399),v=.531+.029*sin(i*2.399);
     lathe(m,...p(u,v,.909),[[.012,0],[.023,.016],[.018,.034],[0,.041]],i%2?0x3e3857:0xa5292d,mat,9);
     m.disc(...p(.103,.57-.027*i,.823),.018-i*.003,.007,0x9e3844,mat,7)
    }
    leaves(m,...p(-.022,.529,.936),.045,7)
   }
   // Stemware, rolled napkin, cutlery and linen ties.
   const u=.213;
   lathe(m,...p(u,.295,.781),[[.057,0],[.057,.006],[.008,.011],[.007,.115],[.053,.146],[.06,.193],[.048,.256],[.043,.254],[.054,.165],[.03,.133]],ivory,glass,16);
   m.disc(...p(u,.295,.941),.05,.058,0xd7a465,mat,17);
   lathe(m,...p(u,.295,1.035),[[.044,0],[.046,.0031]],champagne,metal,14);
   m.pole(p(-.321,.434,.816),p(-.321,.646,.816),.039,mint,fabric,12);
   m.pole(p(-.321,.524,.816),p(-.321,.562,.816),.041,gold,metal,12);
   for(let k of [-1,1]){
    m.pole(p(k*.253,.472,.79),p(k*.253,.683,.79),.0089,champagne,metal,7);
    if(k>0)m.panel(...p(.253,.487,.795),.025,.011,.119,champagne,metal,0,[0,a,0]);
    else for(let t=0;t<4;t++)m.pole(p(-.253,.49,.797),p(-.267+.009*t,.425,.797),.0027,gold,metal,4)
   }
  }
  for(let k of [-1,1]){
   m.disc(x+.164*k,y+.829,z,.041,.107,bronze,metal,12);
   m.bulb(x+.164*k,y+.904,z,.011,.026,.011,warm,lights);
   lathe(m,x+.164*k,y+.787,z,[[.051,0],[.061,.162],[.056,.16],[.047,0]],ivory,glass,14)
  }
 }
 function dining(m,x,y,z,count=4,course=0,booth=false){
  lathe(m,x,y,z,[[.411,.032],[.468,.08],[.32,.152],[.212,.616],[.56,.69]],bronze,metal,24);
  m.disc(x,y+.71,z,.882,.085,umber,wood,44);
  m.disc(x,y+.76,z,.869,.027,ivory,stone,44);
  fixed(x,y,z,1.52,.81,1.52);
  if(booth)bayBooth103(m,x,y,z,PI,course===1?0x9eb3a1:0x6c9696);
  const linenTone=course===0?0x60878a:course===1?0x946a5d:0x67839a;
  vase(m,x,y+.778,z,.67);
  for(let i=0;i<count;i++){
   if(booth&&(i===1||i===2))continue;
   const a=i*TAU/count+PI/4,s=sin(a),c=cos(a),p=(u,v,h)=>[x+v*s+u*c,y+h,z+v*c-u*s];
   const [u,,v]=p(0,1.252,0);
   m.disc(u,y+.392,v,.314,.042,umber,wood,16);
   m.disc(u,y+.455,v,.331,.114,linenTone,fabric,20);
   for(let k of [-1,1])for(let j of [-1,1])m.pole(p(.258*k,1.252+.234*j,.024),p(.20*k,1.252+.173*j,.445),.028,umber,wood,7);
   const back=(i,h)=>p(.346*sin(i*.226),1.252+.328*cos(i*.226),h);
   for(let k=-6;k<6;k++){
    const q=t=>.94-.156*(t/6)**2;
    m.face(back(k,.46),back(k,q(k)),back(k+1,q(k+1)),back(k+1,.46),linenTone,fabric);
    m.pole(back(k,q(k)),back(k+1,q(k+1)),.018,bronze,metal,5)
   }
   fixed(u,y,v,.669,.92,.704,a);
  }
  // Share a single plated mesh per menu. Cutlery is individually
  // distance gated, while the seats and safe aisles remain permanent.
  const cache=dining.service||(dining.service=new Map()),key=count+'/'+course;
  if(!cache.has(key)){
   const set=model(new T.Group(),false);
   courses(set,0,0,0,count,course);cache.set(key,set.end())
  }
  const tray=cache.get(key).clone(true);tray.name='湾顶 · 摆台 '+key;
  tray.position.set(x,y,z);m.parent.add(tray);visibility(tray,x,y+.9,z,13.7);
  const upper=y===Y2,title=upper?'浮光 · 落日双人席':'海景餐桌 · 入座与点餐';
  action(x+.043,y,z+1.3,title,()=>meal(x,y,z,upper),1.98)
 }
 function meal(x,y,z,upper=false){
  const name=upper?'浮光 · 落日双人席':'湾顶餐厅';
  const rows=[
   ['落座','沿窗欣赏海湾，空格拍照',()=>sit(name,x+.839,y+1.322,z+.839,-.815,-.485,56),true],
   ['今日餐食','海岛餐点与体力补给',()=>Life9.service('restaurant')],
   ['甜食与饮品','咖啡、莓果饮与蛋糕',()=>Life9.service('cafe')]
  ];
  const keys=upper?['tea','coffee','cake','juice']:['meal','loaf','bun','juice'];
  for(let item of keys){
   const n=Citizen.profile?.inventory?.[item]||0;
   if(n)rows.push(['享用'+civicSpec.items[item].name,'背包中有 '+n+' 份，使用一份',()=>
    Life9.tx('use',{item,qty:1},()=>sit(name,x+.839,y+1.322,z+.839,-.815,-.485,56))])
  }
  Trips.pick(name,'选择餐椅、查看供应，或享用随身携带的餐点。',rows)
 }
 // The service card and the physical samples share SKU order and prices.
 // Keep all equipment within the existing rear cabinet footprint.
 const counterSets={
   dining:['meal','loaf','tea','cake','juice'],
   skybar:['juice','tea','cake','coffee'],
   cloud:['tea','bun','cake','juice','coffee'],
   coffee:['coffee','cake','bun','juice'],
   design:['lamp','shell','soap','postcard']
 };
 function dresser(m,p,pane,w,key,title){
   const coffee=key==='coffee',dining=key==='dining',cloud=key==='cloud',bar=key==='skybar',design=key==='design';
   const slate=coffee?0x16403e:dining?0x48382f:cloud?0x2e4449:design?0x433630:0x1d344d;
   const menu=R8.signTexture(768,384,(ctx,W,H)=>{
      ctx.fillStyle=coffee?'#13302f':dining?'#3f302c':cloud?'#253738':design?'#3c3029':'#1b2738';
      ctx.fillRect(0,0,W,H);ctx.lineWidth=2;ctx.strokeStyle='#95785a';ctx.strokeRect(12,12,W-24,H-24);
      ctx.fillStyle='#d9b987';ctx.textAlign='left';ctx.font='600 29px Georgia';
      ctx.fillText(design?'B A Y   /   O B J E C T S':coffee?'B A Y   /   C O F F E E':cloud?'C L O U D   /   T E A':bar?'S K Y   /   L O U N G E':'D I N I N G   /   B A Y',52,62);
      ctx.textAlign='right';ctx.font='25px "PingFang SC", sans-serif';ctx.fillText('岛  币',712,61);
      ctx.fillRect(52,82,662,2);
      const list=counterSets[key],gap=260/list.length;
      list.forEach((id,i)=>{
        const item=civicSpec.items[id],y=95+gap*(i+.68);
        ctx.textAlign='left';ctx.fillStyle='#cfb794';ctx.font='23px Georgia';
        ctx.fillText(String(i+1).padStart(2,'0'),53,y);
        ctx.fillStyle='#fff5dc';ctx.font='500 34px "Songti SC","PingFang SC",serif';
        ctx.fillText(item.name,114,y,454);
        ctx.textAlign='right';ctx.font='35px Georgia';ctx.fillText(String(item.price),712,y)
      })
   },title+' · 柜台目录');
   pane(0,2.425,-2.267,1.988,1.021,.116,gold,metal);
   pane(0,2.425,-2.203,1.957,.985,.017,slate,mat);
   printOn(m.parent,menu,...p(0,2.425,-2.191),1.928,.964);
   const disc=(x,y,r,h,c,b=mat,z=-2.014,n=14)=>m.disc(...p(x,y,z),r,h,c,b,n);
   function casework(x,y,width,height,dye){
      pane(x,y+height/2,-2.012,width,height,.236,dye,fabric);
      pane(x,y+height*.79,-2.012,width+.008,.025,.244,dye,mat);
      pane(x,y+height*.485,-1.891,width*.41,height*.29,.008,ivory,mat);
      pane(x,y+height*.51,-1.885,width*.245,.009,.005,bronze,metal)
   }
   function cups(x,y,tint,levels){
      for(let i=0;i<levels;i++){
         const h=y+.086*i;
         lathe(m,...p(x,h,-2.009),[[.05,0],[.056,.017],[.071,.109],[.062,.109],[.052,.081]],tint,mat,16);
         m.hoop(...p(x+.076,h+.067,-2.009),.03,.009,tint,mat,'z',9)
      }
   }
   function canister(x,y,h,c,r=.092){
      disc(x,y+.5*h,r,h,c);
      disc(x,y+h-.014,r+.003,.037,gold,metal);
      pane(x,y+h*.482,-2.011+r,r*.816,h*.38,.01,linen,mat);
      pane(x,y+h*.49,-2.004+r,r*.49,.01,.005,bronze,mat)
   }
   function carafe(x,y,h,c){
      const profile=[[.057,0],[.069,.018],[.07,h*.57],[.055,h*.69],[.028,h*.77],[.023,h-.017],[0,h-.017]];
      lathe(m,...p(x,y,-2.014),profile,c,mat,15);
      disc(x,y+h-.019,.028,.048,bronze,metal);
      disc(x,y+h*.343,.071,.087,bone);disc(x,y+h*.279,.071,.011,gold,metal)
   }
   function saucers(x,y,n,col){
      for(let i=0;i<n;i++)disc(x,y+.013+.029*i,.125,.026,col,mat,-2.009,18)
   }
   // Two open bays with three different heights and brass retaining lips.
   const materials=[ivory,mint,tea,0x997660,clay,ink],offset=design?1:coffee?0:cloud?2:bar?3:4;
   const bank=w/2-1.184;
   for(const s of [-1,1]){
      for(const j of [0,1])pane(s*(1.083+bank*j),2.296,-1.841,.039,2.202,.063,gold,metal);
      for(let j=0;j<3;j++){
         const y=[1.225,1.82,2.492][j],mid=s*(1.083+bank/2);
         if(j)pane(mid,y-.029,-2.033,bank,.058,.552,umber,wood);
         pane(mid,y-.048,-1.76,bank,.013,.027,warm,lights);
         const a=i=>mid+bank*i,shade=t=>materials[(t+j+offset+(s>0?1:0))%6];
         if(design){
            const cx=a(-.302);
            casework(cx,y,.317,.259,shade(1));casework(cx,y+.26,.276,.184,shade(2));
            if((s>0)===(j===1)){
               lathe(m,...p(a(.125),y,-2.026),[[.094,0],[.15,.112],[.116,.223],[.044,.304],[.056,.347]],shade(0),mat,18);
               casework(a(.341),y,.249,.117,shade(4))
            }else{
               for(let i=0;i<3;i++)casework(a(.054+i*.134),y,.224,.21+.071*((i+j)%3),shade(i))
            }
         }else if(bar||cloud&&j===2){
            for(let i=0;i<6;i++){
               const x=a(-.372+i*.143+.016*sin(i*3.21+j));
               if(i===3&&j!==1)canister(x,y,.272,shade(0));else carafe(x,y,.323+.145*hash(i+offset,j+s*12),[0x713c3c,0x325354,0xc68955,0x502d2a,0x587f83][(i+3*j+(s>0?1:0))%5])
            }
         }else if(j===2){
            for(let i=0;i<3;i++)casework(a(-.348+.151*i),y,.252,.295+.051*(i%2),shade(1+i));
            canister(a(.18),y,.251,shade(0));canister(a(.305),y,.334,shade(4))
         }else if(j===1&&s<0||cloud&&j===0){
            for(let i=-2;i<=2;i++)canister(a(i*.15),y,(cloud?.326:.285)+.056*cos(i*1.71),shade((i+2)%3),.106)
         }else{
            saucers(a(-.334),y,5+j*2,shade(1));
            saucers(a(-.186),y,3+j*2,ivory);
            for(let i=0;i<3;i++)cups(a(.032+i*.123),y,shade(dining?0:1+i),2+(i+j+1)%3)
         }
      }
      pane(s*(1.083+bank/2),3.075,-2.046,bank,.074,.57,umber,wood);
      pane(s*(1.083+bank/2),3.026,-1.789,bank,.023,.034,warm,lights)
   }
   if(coffee){
      // Exchange the bottle row for a pour-over station, a burr grinder
      // with a bean hopper, three drippers, rinsing tray and spouted kettle.
      const c=-.785,h=1.225;
      pane(c,h+.025,-2.01,.315,.05,.348,onyx,metal);
      pane(c,h+.184,-2.038,.215,.35,.211,tea,metal,.024);
      disc(c,h+.336,.129,.149,onyx,metal,-2.036,20);
      lathe(m,...p(c,h+.404,-2.036),[[.063,0],[.134,.107],[.134,.226],[0,.226]],0x623c26,mat,18);
      disc(c,h+.641,.141,.026,gold,metal,-2.036,18);
      pane(c,h+.277,-1.892,.069,.115,.077,bronze,metal);
      pane(-.112,h+.022,-2.019,.891,.044,.326,graphite,metal);
      for(let i=-1;i<=1;i++){
         const x=-.112+i*.254;
         lathe(m,...p(x,h+.043,-1.997),[[.071,0],[.083,.041],[.044,.114],[.049,.143]],bone,mat,15);
         lathe(m,...p(x,h+.233,-1.997),[[.025,0],[.084,.109],[.076,.112],[.024,.04]],i===0?tea:ivory,mat,16);
         disc(x,h+.236,.096,.013,champagne,metal,-1.997)
      }
      pane(-.112,h+.226,-2.087,.88,.018,.182,bronze,metal);
      for(let i of [-1,1])pane(-.112+.417*i,h+.122,-2.108,.023,.219,.026,gold,metal);
      const k=.728;
      lathe(m,...p(k,h,-2.014),[[.107,0],[.121,.027],[.119,.145],[.085,.222],[0,.228]],onyx,metal,22);
      disc(k,h+.243,.036,.035,gold,metal);
      m.pipe([p(k-.102,h+.072,-2.02),p(k-.176,h+.088,-2.02),p(k-.244,h+.239,-2.02),p(k-.308,h+.26,-2.02)],.011,gold,metal,7,14);
      m.hoop(...p(k+.131,h+.131,-2.015),.083,.015,onyx,metal,'z',16)
   }else if(design){
      for(let i=0;i<3;i++)casework(-.67+i*.32,1.225,.283,.127+i*.074,materials[i+1]);
      for(let i=0;i<3;i++)casework(.492+i*.016,1.225+i*.086,.443-i*.039,.086,materials[5-i])
   }else{
      for(let i=-2;i<=2;i++){
         const x=i*.316;
         if(bar)lathe(m,...p(x,1.225,-2.014),[[.063,0],[.005,.016],[.007,.113],[.069,.176],[.071,.224],[.062,.224]],i%2?mint:linen,mat,13);
         else if(dining)saucers(x,1.225,5+(i+2)%3,i%2?ivory:tea);
         else if(i) cups(x,1.225,i%2?mint:ivory,2);
         else canister(0,1.225,.287,bronze)
      }
   }
 }
 function counter(m,x,y,z,w,title,en,a=0,bar=false,retail=''){
  const p=(u,h,v)=>[x+u*cos(a)+v*sin(a),y+h,z+v*cos(a)-u*sin(a)];
  const pane=(u,h,v,W,D,L,c,b,r=0)=>m.panel(...p(u,h,v),W,D,L,c,b,r,[0,a,0]);
  pane(0,.58,-2.21,w,1.16,.67,umber,wood);
  pane(0,2.63,-2.436,w,3.22,.21,ink,mat);
  for(let k of [-1,1])for(let i=0;i<13;i++)pane(k*(w*.5-.07-i*.139),2.12,-2.237,.064,4.24,.22,sand,wood);
  pane(0,1.192,-2.056,w-.26,.066,.588,bronze,metal);
  pane(0,1.157,-1.87,w-.391,.025,.038,warm,lights);
  if(retail) dresser(m,p,pane,w,retail,title);
  sign(m,...p(0,retail?3.714:2.53,-2.15),title,en,retail?min(2.793,w*.397):w*.425,a);
  pane(0,.548,0,w,1.033,.94,bone,stone,.14);
  pane(0,.133,0,w+.029,.13,.982,bronze,metal,.05);
  pane(0,1.09,0,w+.135,.114,1.127,ivory,stone,.054);
  pane(0,.95,.483,w-.18,.026,.024,warm,lights);
  for(let j=0;j<6;j++){
   const u=(j-2.5)*(w-.462)/6;
   pane(u,.566,.469,(w-.522)/6,.658,.026,j===1&&retail?0xbda990:ivory,j===1&&retail?wood:stone)
  }
  pane(0,.219,.492,w-.37,.037,.052,graphite,metal);
  for(let k of [-1,1]){
   if(!retail||k<0)vase(m,...p(k*(w/2-(retail?.427:.651)),1.148,-.061));
   if(retail&&k<0)continue;
   pane(k*w*(retail?.347:.217),1.17,0,.394,.04,.24,bronze,metal);
   pane(k*w*(retail?.347:.217),1.31,0,.45,.299,.038,onyx,metal,.012);
   pane(k*w*(retail?.347:.217),1.316,.019,.116,.018,.007,gold,metal)
  }
  const [u,,v]=p(0,0,-2.224);
  fixed(x,y,z,w+.12,1.16,1.11,a);fixed(u,y,v,w,4.24,.761,a);
  if(bar)for(let i=-2;i<=2;i++){
   const [u,,v]=p(i*1.243,0,1.106);
   lathe(m,u,y,v,[[.25,.018],[.24,.073],[.055,.112],[.046,.642],[.22,.675]],bronze,metal,14);
   m.hoop(u,y+.292,v,.2,.014,gold,metal,'y',24);
   lathe(m,u,y+.655,v,[[.225,0],[.273,.018],[.287,.044],[.288,.102],[.267,.144],[.192,.153],[0,.156]],tea,fabric,26);
   m.disc(u,y+.704,v,.289,.008,mint,fabric,26);
   fixed(u,y,v,.548,.833,.548)
  }
 }
 // A shallow dark stone weir with wind facets and moving reflected sky.
 const ripple=new T.ShaderMaterial({
  uniforms:{tm:waveTime,mixN:nightMix},
  vertexShader:`varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
  fragmentShader:`uniform float tm,mixN; varying vec3 wp;
   void main(){
    vec2 q=wp.xz;vec3 e=normalize(cameraPosition-wp);
    float b=sin(6.2*q.y+.9*cos(3.9*q.x+tm*.68)+tm)+.28*cos(17.*q.x+23.*q.y-tm*1.34);
    vec3 n=normalize(vec3(.048*sin(9.*q.x+q.y+tm),1.,.064*b));
    float f=pow(1.-max(0.,dot(n,e)),3.);
    vec3 c=mix(vec3(.021,.266,.263),vec3(.592,.861,.896),.81*f+.054*b+.09);
    c*=1.-mixN*.76;c+=mix(vec3(.8,.88,1.),vec3(1.,.54,.2),mixN)*pow(max(0.,b*.82),17.)*.65;
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 });
 function mirror(m,x,y,z,w,d,r=.48){
  rounded(m,x,y,z,w,.328,d,r,ink,stone);
  rounded(m,x,y+.312,z,w+.048,.037,d+.048,r+.024,bone,stone);
  cap(m,outline(x,z,w-.17,d-.17,r-.085),x,y+.354,z,ivory,ripple);
  fixed(x,y,z,w,.355,d,0,'slab')
 }
 // P   ·   full-width gallery under a cut travertine slab. The stair uses
 // the same rise/tread pair for geometry, collision and handrail stringers.
 // Golden-hour cordial. The gauge samples at the instant of a press.
 // No economy items, network requests or extra animation loop are required.
 function cordialStation(parent,x,y,z){
  const display=near('浮光 · 吧台特调',x,y,z,19,parent);
  const sample=bayStation103(display,x,y,z);
  sample.D(0,.008,0,.131,.014,tea,fabric,16);
  lathe(display,x,y+.017,z,[[.046,0],[.057,.015],[.055,.059],[.086,.181],[.077,.294],[.077,.309]],ivory,glass,20);
  for(let j=0;j<3;j++)sample.D(0,.081+.081*j,0,[.055,.069,.076][j],.079,[0x624370,0xb65357,0xdd9164][j],mat,19);
  sample.P([-.008,.073,-.044],[.074,.423,-.045],.005,champagne);
  leaves(display,x-.059,y+.295,z,.073,7);
  for(let j=0;j<3;j++)sample.bottle(.293+j*.183,0,-.114,[ink,clay,0xc18b52][j],.884);
  const idle=display.end(),kit=node('浮光 · 分层气泡饮',parent),m=model(kit,false);
  kit.position.set(x,y,z);kit.visible=false;
  const syrups=['蓝莓汁','草莓露','青柠气泡水'],colours=[0x52477f,0xc34753,0xe9b452];
  const layers=[],pours=[];
  m.disc(0,.006,0,.158,.011,bronze,metal,48);
  m.disc(0,.014,0,.144,.008,ink,mat,48);
  lathe(m,0,.018,0,[[.014,0],[.082,.004],[.096,.016],[.096,.339],[.091,.342],[.086,.337],[.086,.027],[0,.027]],ivory,glass,48);
  for(let i of [0,1,2,3])m.hoop(0,.046+i*.094,0,.096,.00142,gold,metal,'y',48);
  for(let i=0;i<3;i++){
   const g=group(syrups[i],kit),liquid=model(g,false),stream=node('注入',kit),jet=model(stream,false);
   liquid.disc(0,.5,0,.085,1,colours[i],mat,42);
   const glaze=[0x71649e,0xd37863,0xeec572][i];
   liquid.disc(0,.944,0,.0854,.111,glaze,mat,42);
   liquid.disc(0,.017,0,.0854,.034,[0x302457,0x9c4133,0xca8653][i],mat,42);
   for(let j=0;j<39;j++){
    const a=j*2.399;
    liquid.disc(.0849*cos(a),.038+.919*hash(j,i),.0849*sin(a),.00071+.00091*hash(j,8),.018,0xffe6c6,mat,6)
   }
   jet.disc(.023,.5,0,.006,1,colours[i],mat,9);
   layers.push(liquid.end());pours.push(jet.end());
   const X=.283+i*.105;
   lathe(m,X,.002,-.123,[[.041,0],[.044,.118],[.024,.157],[.018,.216],[0,.219]],colours[i],mat,24);
   m.disc(X,.227,-.123,.021,.039,bronze,metal,16);
   m.disc(X,.074,-.123,.0448,.049,linen,fabric,28);
   for(let h of [.026,.052,.096,.174,.214,.235])m.disc(X,h,-.123,h<.1?.0452:h===.174?.023:.0217,h===.026?.009:.003,gold,metal,24);
   m.pole([X,.075,-.076],[X,.075,-.078],.0168,bronze,metal,24);
   m.pole([X,.075,-.078],[X,.075,-.079],.0136,colours[i],mat,24);
   for(let t=0;t<=i;t++)m.pole([X+(t-i/2)*.005,.068,-.08],[X+(t-i/2)*.005,.082,-.08],.00115,ivory,mat,5);
   for(let j=0;j<13;j++)m.disc(X+.021*cos(j*TAU/13),.228,-.123+.021*sin(j*TAU/13),.0013,.029,gold,metal,5)
  }
  m.disc(-.312,.005,-.031,.138,.017,ivory,stone,26);
  m.hoop(-.312,.016,-.031,.128,.004,gold,metal,'y',32);
  // A berry tasting plate. Seed dimples, cut stems and the fluted blossom end
  // remain legible at this close distance.
  for(let [u,v] of [[-.372,-.062],[-.295,-.098],[-.242,-.047]]){
   lathe(m,u,.014,v,[[.009,0],[.021,.008],[.038,.037],[.043,.061],[.04,.074],[.028,.081],[.012,.079],[0,.078]],0xb93736,mat,24);
   for(let j=0;j<5;j++){
    const a=TAU*j/5,pt=(r,t,h)=>[u+r*cos(a)-t*sin(a),h,v+r*sin(a)+t*cos(a)];
    m.face(pt(0,0,.096),pt(.019,.012,.102),pt(.039,0,.088),pt(.018,-.014,.1),j%2?0x3d712d:0x659644,mat)
   }
   m.pole([u,.09,v],[u+.005,.111,v-.004],.0025,0x476132,mat,5);
   for(let j=0;j<33;j++){
    const a=j*2.399,r=[.026,.036,.041,.043,.041][j%5],h=.029+.014*(j%5);
    m.pole([u+r*cos(a),h,v+r*sin(a)],[u+r*cos(a),h+.003,v+r*sin(a)],.00146,0xe6bd78,mat,5)
   }
  }
  for(let [u,v] of [[-.314,-.024],[-.276,-.009],[-.361,.008],[-.321,.039],[-.261,.041],[-.224,.009],[-.393,.041]]){
   lathe(m,u,.014,v,[[.006,0],[.017,.004],[.021,.014],[.021,.023],[.016,.033],[.009,.036],[.007,.032],[0,.031]],0x393966,mat,16);
   for(let k=0;k<5;k++){
    const a=k*1.257;m.pole([u,.046,v],[u+.007*cos(a),.051,v+.007*sin(a)],.00171,0x252237,mat,5)
   }
  }
  const garnish=node('青柠与薄荷',kit),deco=model(garnish,false);
  for(let [r,c,h] of [[.053,0x659343,.009],[.048,ivory,.011],[.044,0xd3cf69,.012]])deco.pole([-.081,.369,-h],[-.081,.369,h],r,c,mat,28);
  for(let j=0;j<9;j++)deco.pole([-.081,.369,.013],[-.081+.043*cos(j*.698),.369+.043*sin(j*.698),.013],.0014,ivory,mat,5);
  deco.pole([-.069,.074,-.042],[.102,.483,-.042],.0057,bronze,metal,12);
  for(let i=0;i<5;i++){
   const a=i*TAU/5;
   deco.panel(.051*cos(a),.338,.048*sin(a),.051,.045,.039,0xd9e9e8,glass,.008,[.23,a,.61])
  }
  leaves(deco,.046,.327,-.023,.071,9);deco.end();m.end();
  return ()=>{
   const s={kind:'rest9',title:'浮光 · 双莓特调',exit:{...P},step:0,points:0};
   let phase=0,fill=0,clock=0,total=.046;
   const score=()=>.5-.5*cos(clock*(2.06+s.step*.59));
   function reset(){
    s.step=0;s.points=0;total=.046;clock=0;phase=0;garnish.visible=false;
    for(let g of [...layers,...pours])g.visible=false
   }
   function pour(){
    if(s.step===3){Trips.snapshot('浮光 · 双莓特调 '+s.points+' 分');return}
    if(phase>0)return;
    const delta=abs(score()-.72);
    s.points+=Math.round((s.step===2?34:33)*max(0,1-max(0,delta-.05)*2));
    phase=.782;fill=.083+.015*score();layers[s.step].visible=true;
    layers[s.step].scale.y=.0001;layers[s.step].position.y=total
   }
   s.buttons=[['Space',()=>s.step<3?'注入'+syrups[s.step]:'拍照',pour,'main'],['KeyR','重做',reset],['KeyE','离席',()=>Trips.leave(true)]];
   s.enter=()=>{for(const o of idle.children)o.visible=false;kit.visible=true;reset()};
   s.tick=dt=>{
    if(phase>0){
     const i=s.step;phase=max(0,phase-dt);
     const h=fill*(1-phase/.782),jet=pours[i];
     layers[i].scale.y=max(.0001,h);jet.position.y=total+h;jet.scale.y=.76-total-h;jet.visible=phase>0;
     if(!phase){total+=fill;s.step++;clock=0;if(s.step===3){garnish.visible=true;chime()}}
    }else clock+=dt;
    if(s.step<3)Trips.status((s.step+1)+' / 3　'+syrups[s.step]+'　'+Math.round(100*score())+'%',phase?'正在注入杯中…':'接近 72% 时按空格或轻点注入',score());
    else Trips.status('双莓特调　'+s.points+' / 100','空格拍照 · R 重做 · E 离席',1)
   };
   s.lens=()=>Trips.gaze(new V(x+.116,y+.413,z+.81),new V(x,y+.231,z),42);
   s.free=()=>{for(const o of idle.children)o.visible=true;kit.visible=false};
   Trips.begin(s)
  }
 }
 // Table service, arrival hall and the island's small provisioning quay.
 // Local +Z is the guest side. All registration and price labels use the
 // same origin as the stone, including at the west-facing landing kiosk.
 function bayStation103(m,x,y,z,a=0){
  const c=cos(a),s=sin(a),p=(u,h,v)=>[x+c*u+s*v,y+h,z+c*v-s*u];
  const B=(u,h,v,w,H,d,col,M=mat,t=0,tilt=0)=>m.panel(...p(u,h,v),w,H,d,col,M,0,[tilt,a+t,0]);
  const stop=(u,h,v,w,H,d,tag='gateway10')=>fixed(...p(u,h,v),w,H,d,a,tag);
  const D=(u,h,v,r,H,col,M=mat,n=12)=>m.disc(...p(u,h,v),r,H,col,M,n);
  const P=(A,C,r,col=champagne,M=metal,n=7)=>m.pole(p(...A),p(...C),r,col,M,n);
  const face=(u,h,v,W,H,text,sub,colour='#254645',tilt=0)=>{
   const plate=R8.signTexture(512,Math.round(512*H/W),(g,w,d)=>{
    g.fillStyle=colour;g.fillRect(0,0,w,d);g.strokeStyle='#c3a880';g.lineWidth=2;
    g.strokeRect(9,9,w-18,d-18);g.textAlign='center';g.fillStyle='#ffefd9';
    g.font='500 '+Math.floor(d*.353)+'px "Songti SC",serif';g.fillText(text,w/2,d*.518,w-44);
    g.font='500 '+Math.floor(d*.142)+'px Georgia,"PingFang SC",sans-serif';g.fillStyle='#edd5ad';
    g.fillText(sub,w/2,d*.807,w-44)
   },'潮线 · '+text);
   B(u,h,v,W+.018,H+.018,.021,champagne,metal,0,tilt);
   printOn(m.parent,plate,...p(u,h-.012*sin(tilt),v+.012*cos(tilt)),W,H,a,true,tilt)
  };
  const pad=(u,h,v,w,H,d,r,col,M=mat,N=4)=>{
   const q=outline(0,0,w,d,min(r,w*.487,d*.487),N);
   const t=(A,b)=>p(u+A[0],h+b,v+A[1]);
   ring(q,(A,C,j)=>{
    m.face(t(A,0),t(A,H),t(C,H),t(C,0),col,M);
    if(!(j%2))for(let y of [0,H])m.face(p(u,h+y,v),t(A,y),t(C,y),t(q[(j+2)%q.length],y),col,M)
   })
  };
  function till(u,h,v,title){
   pad(u,h,v,.392,.032,.277,.044,graphite,metal);
   B(u,h+.121,v,.077,.178,.064,gold,metal);
   B(u,h+.248,v,.422,.276,.037,onyx,metal,0,-.179);
   face(u,h+.25,v+.021,.377,.218,title,'ISLAND    /    PAY','#142f36',-.179);
   B(u+.329,h+.048,v,.179,.097,.258,graphite,mat);
   B(u+.329,h+.099,v,.129,.008,.036,onyx,mat);
   B(u+.329,h+.147,v-.009,.119,.117,.004,ivory,mat,0,-.283);
   for(let j=0;j<4;j++)B(u+.329,h+.126+j*.018,v-.0004-j*.005,.089-.014*(j%2),.004,.005,bronze,mat)
  }
  function bottle(u,h,v,col,s=1){
   lathe(m,...p(u,h,v),[[.056*s,0],[.065*s,.024*s],[.069*s,.209*s],[.031*s,.258*s],[.029*s,.317*s],[0,.317*s]],col,mat,12);
   D(u,h+.323*s,v,.032*s,.038*s,brass103,metal,10);
   D(u,h+.132*s,v,.0698*s,.087*s,ivory,mat,12);
   B(u,h+.132*s,v+.069*s,.054*s,.016*s,.004,col,mat)
  }
  const brass103=0xb59b73;
  function bean(u,h,v,col=ivory){
   D(u,h+.011,v,.119,.021,bone,mat,14);
   lathe(m,...p(u,h+.019,v),[[.043,0],[.059,.022],[.073,.107],[.065,.108],[.051,.065]],col,mat,15);
   D(u,h+.115,v,.063,.007,0x644332,mat,14);
   for(let i=0;i<5;i++){
    const at=t=>[u+.061+.037*sin(t*PI/5),h+.079+.03*cos(t*PI/5),v];
    P(at(i),at(i+1),.007,col,mat,5)
   }
  }
  return {m,x,y,z,a,p,B,stop,D,P,face,pad,till,bottle,bean}
 }
 function bayShelf103(s,key,title,keys,H,pitch,v,service,scale=.88){
  const shop=partial9.shopfront;
  const list=keys.map((key,i)=>({key,x:pitch*(i-(keys.length-1)*.5),y:H,z:-.073,scale,detailRange:6.8,room:pitch*.461,packDepth:-.082}));
  if(shop)shop.register({id:key,name:title,x:s.x,y:s.y,z:s.z,a:s.a,goods:list});
  // Keep one authoritative checkout for touch, E and the 3-D price cards.
  const browse=()=>shop?shop.browse(key):Life9.service(service);
  action(...s.p(0,0,v),title+' · 选购',browse,1.94)
 }
 function baySlate103(s,u,h,v,w,title,keys){
  const paper=R8.signTexture(640,436,(g,W,H)=>{
   g.fillStyle='#213934';g.fillRect(0,0,W,H);g.strokeStyle='#c0a785';g.lineWidth=2;g.strokeRect(10,10,W-20,H-20);
   g.textAlign='left';g.fillStyle='#ffeacc';g.font='500 48px "Songti SC",serif';g.fillText(title,44,76,401);
   g.font='500 24px Georgia';g.fillText('CRESCENT',450,72);
   g.fillRect(42,98,W-84,2);
   keys.forEach((key,i)=>{
    const q=civicSpec.items[key],y=119+(i+.657)*283/keys.length;
    g.textAlign='left';g.font='500 36px "PingFang SC",sans-serif';g.fillStyle='#fcf5e7';g.fillText(q.name,44,y,394);
    g.textAlign='right';g.font='32px "PingFang SC",sans-serif';g.fillStyle='#e7c38f';g.fillText(q.price+' 岛币',588,y)
   })
  },title+' · 今日供应');
  s.B(u,h,v,w+.068,w*.681+.063,.06,bronze,metal);
  printOn(s.m.parent,paper,...s.p(u,h,v+.033),w,w*.681,s.a)
 }
 function bayReed103(s,u,v,w,h,screen=false){
  const {B,stop}=s,N=Math.ceil(w/.147);
  B(u,h*.5,v,w,h,.102,screen?mint:0x486467,screen?tint:mat);
  for(let i=0;i<N;i++)B(u+w*((i+.5)/N-.5),h*.5,v+.068,.047,h,.148,sand,wood,.23);
  for(let y of [.086,h-.086])B(u,y,v+.048,w+.041,.149,.204,bronze,metal);
  B(u,h-.176,v+.113,w-.054,.023,.05,warm,lights);
  stop(u,0,v+.036,w+.02,h,.242)
 }
 // Deep curved booth. Its two radial edges and each back panel terminate
 // under the cap rail. Segmented collision leaves both ends accessible.
 function bayBooth103(m,x,y,z,dir,col){
  const p=(t,r,h)=>[x+sin(t+dir)*r,y+h,z+cos(t+dir)*r];
  const N=22,angle=i=>(i/N-.5)*2.53;
  for(let j=0;j<N;j++){
   const a=angle(j),b=angle(j+1);
   const skin=(r,h,s,k,c,M)=>m.face(p(a,r,h),p(b,r,h),p(b,s,k),p(a,s,k),c,M);
   skin(1.073,.019,1.073,.339,umber,wood);
   skin(1.072,.24,1.072,.283,champagne,metal);
   skin(1.568,.01,1.707,1.227,0x596865,wood);
   skin(.994,.329,.991,.451,col,fabric);
   skin(.991,.451,1.034,.494,col,fabric);
   skin(1.034,.494,1.498,.494,col,fabric);
   skin(1.464,.483,1.583,1.143,j%2?col:0x87a7a0,fabric);
   skin(1.583,1.143,1.615,1.212,col,fabric);
   skin(1.615,1.212,1.707,1.227,sand,wood);
   skin(1.696,1.176,1.707,1.202,warm,lights);
   if(j%2===0){
    const c=angle(j+1),q=p(c,1.327,0);
    fixed(...q,.327,1.199,.718,c+dir,'seat')
   }
  }
  for(let k of [-1,1]){
   const a=1.265*k;
   m.face(p(a,1.073,0),p(a,1.568,0),p(a,1.607,.489),p(a,.991,.489),umber,wood);
   m.face(p(a,1.464,.484),p(a,1.606,.484),p(a,1.707,1.227),p(a,1.586,1.143),col,fabric);
   m.panel(...p(k*.727,1.348,.722),.425,.454,.154,k>0?linen:clay,fabric,.073,[-.23,k*.727+dir,k*.133])
  }
 }
 // Bay service bars keep the original backs, price boards and service
 // locations. The fronts have different profiles and job-specific equipment.
 function bayDesk103(d,x,y,z,w,bar){
  const {p,B,pad,stop,D,P,till}=bayStation103(d,x,y,z);
  const title=bar?'浮光':'湾顶餐厅',tint=bar?0x24414e:0x8e624e;
  B(0,.592,-2.211,w,1.184,.676,umber,wood);
  B(0,2.63,-2.436,w,3.22,.21,tint,mat);
  B(0,1.191,-2.056,w-.21,.067,.588,bronze,metal);
  B(0,1.154,-1.866,w-.306,.023,.041,warm,lights);
  for(let k of [-1,1]){
   B(k*(w*.5-.043),2.117,-2.103,.084,4.231,.625,sand,wood);
   B(k*(w*.5-.111),2.11,-1.821,.029,4.112,.047,champagne,metal)
  }
  B(0,4.186,-2.09,w,.107,.751,sand,wood);
  B(0,4.096,-1.801,w-.21,.031,.071,warm,lights);
  const shelf=near(title+' · 饰架与价目',x,y+2,z-2,25,d.parent);
  const rack=bayStation103(shelf,x,y,z);
  dresser(shelf,rack.p,rack.B,w,bar?'skybar':'dining',title);
  shelf.end();
  sign(d,...p(0,3.714,-2.15),title,bar?'SKY    /    BAR':'BAY   /   DINING',min(2.793,w*.397));
  stop(0,0,-2.224,w,4.24,.761);
  const end=bar?.495:.27;
  pad(0,.013,0,w-.194,.181,.87,.352,graphite,metal);
  pad(0,.167,0,w,.856,.971,end,bar?ink:0xc4b9a6,bar?mat:stone);
  pad(0,1.014,0,w+.042,.044,1.023,end,gold,metal);
  pad(0,1.056,0,w+.132,.091,1.133,end,ivory,stone);
  stop(0,0,0,w+.132,1.15,1.124);
  if(bar){
   for(let j=0;j<58;j++){
    const u=(j-28.5)*(w-1.079)/57;
    B(u,.587,.495,.046,.814,.055,j%5?tea:champagne,j%5?mat:metal)
   }
   P([-3.941,.277,.616],[3.941,.277,.616],.032,gold);
   for(let k of [-1,1]){
    P([k*3.785,.189,.454],[k*3.785,.277,.621],.026);
    const at=k*3.434;
    D(at,1.178,-.198,.239,.06,0x838b86,metal,18);
    D(at,1.3,-.198,.221,.229,0x6b8083,metal,18);
    D(at,1.415,-.198,.197,.008,0x536970,metal,16);
    for(let i=0;i<6;i++)B(at+.112*cos(i*1.047),1.437,-.198+.112*sin(i*1.047),.091,.059,.082,0xc9e2db,mat,.233*i,.113*i);
    for(let j=-1;j<=1;j++)P([at+j*.074,1.339,-.176],[at+j*.118,1.696,-.214],.011,gold)
   }
   for(const u of [-3.641,-1.969,1.969,3.641]){
    lathe(d,...p(u,.014,1.075),[[.258,0],[.244,.061],[.057,.091],[.049,.669],[.235,.692]],bronze,metal,14);
    D(u,.751,1.075,.303,.139,tea,fabric,18);
    D(u,.702,1.075,.309,.029,gold,metal,16);
    stop(u,0,1.075,.604,.828,.604,'seat')
   }
  }else{
   for(let j=0;j<9;j++){
    const u=(j-4)*.866;
    B(u,.585,.488,.843,.742,.044,j%3?0xb39877:sand,wood);
    B(u,.604,.513,.822,.022,.012,0xab9270,metal)
   }
   B(0,.966,.526,w-.934,.019,.018,warm,lights);
   till(3.101,1.147,-.106,'点餐');
   vase(d,...p(-3.684,1.147,-.093),1.013);
   for(let i=0;i<3;i++)B(-2.91,1.165+.036*i,.064,.391,.034,.262,i===2?tea:linen,fabric,i*.073)
  }
 }
 // A stone point-of-service, copper grill and refrigerated mise en place.
 // Bleed the hood into the soffit. The aisle inside is clear at z=-45.7.
 function bayGalley103(parent){
  const d=near('湾顶 · 明档与出品',11.61,3,-45.31,39,parent);
  const s=bayStation103(d,11.583,2,-43.812),{B,D,P,p,pad,face,stop,till}=s;
  const steel=0x8d999a,shade=0x334542,keys=['meal','bun','juice'];
  function drawers(x,v,w,n,h){
   B(x,h*.5,v,w,h,.942,shade,metal);
   B(x,h-.044,v,w+.084,.088,1.041,steel,metal);
   for(let j=0;j<n;j++){
    const t=x+(j+.5-n*.5)*w/n;
    for(let k=0;k<2;k++){
     B(t,.307+k*.356,v+.472,w/n-.028,.331,.048,steel,metal);
     B(t,.399+k*.356,v+.511,w/n*.541,.026,.061,graphite,metal)
    }
   }
   stop(x,0,v,w+.04,h,1.014)
  }
  drawers(.482,-4.131,6.318,6,.941);
  B(.49,2.93,-4.688,6.383,5.859,.198,shade,mat);
  stop(.49,0,-4.688,6.38,5.913,.209);
  for(let j=0;j<6;j++){
   B(.491,1.121+.277*j,-4.579,6.306,.265,.022,j%2?0x8aaba9:0xa6b9b4,mat)
  }
  // Slotted grill and fillets, with a copper-lined extraction canopy.
  B(-.35,.972,-4.136,2.19,.074,.762,graphite,metal);
  for(let i=-12;i<=12;i++)B(-.354+.079*i,1.023,-4.136,.032,.029,.731,bronze,metal);
  for(let j=0;j<3;j++){
   const u=-.931+j*.483;
   B(u,1.069,-4.133,.341,.071,.161,0xd78a5b,mat,.161*j);
   for(let k=-2;k<=2;k++)B(u+.063*k,1.109,-4.133-.016*j*k,.009,.011,.144,0x9a583a,mat,-.174)
  }
  B(-.411,4.483,-4.213,1.873,3.221,.617,bronze,metal);
  for(let k of [-1,1])B(-.411+k*.842,4.486,-3.871,.037,3.192,.067,gold,metal);
  pad(-.411,2.462,-4.118,3.023,.384,1.246,.117,0xa36e52,metal);
  B(-.411,2.449,-4.118,2.84,.031,1.047,graphite,metal);
  B(-.411,2.423,-3.664,2.671,.028,.066,warm,lights);
  for(let i=0;i<17;i++)B(-1.583+i*.147,2.427,-4.04,.039,.024,.538,steel,metal);
  // Plunge sink and the prep trough at the cool end.
  pad(2.766,.945,-4.087,1.064,.028,.636,.093,graphite,metal);
  pad(2.766,.974,-4.087,.934,.009,.537,.091,0x677b79,metal);
  P([3.199,.94,-4.436],[3.199,1.45,-4.436],.031,steel);
  P([3.199,1.45,-4.436],[2.922,1.451,-4.282],.027,steel);
  D(2.922,1.39,-4.282,.03,.121,steel,metal);
  B(1.562,1.006,-4.059,.859,.126,.541,0xae835e,wood);
  for(let j=-2;j<=2;j++){
   const u=1.557+j*.134;
   D(u,1.097,-4.058,.081,.059,j%2?0xd1b358:0x6d8f49,mat);
   D(u,1.127,-4.058,.066,.006,0xeae2b7,mat)
  }
  for(let j=0;j<2;j++){
   const h=1.766+.594*j;
   B(2.31,h,-4.357,2.228,.064,.445,steel,metal);
   B(2.31,h-.042,-4.182,2.11,.021,.032,warm,lights);
   for(let i=0;i<5;i++)if(i<3)s.bottle(1.4+.321*i,h+.032,-4.311,[0x576540,0x976042,0xc09154][(i+j)%3]);
    else for(let a=0;a<4-j;a++)D(2.538+.427*(i-3),h+.049+.035*a,-4.33,.182,.031,ivory,mat,16)
  }
  baySlate103(s,2.293,3.56,-4.551,1.972,'明档出品',keys);
  face(-.403,2.656,-3.477,1.312,.276,'炭火明档','GRILL    /    01','#653d2d');
  // A pass below the heat lamps. The lip is exactly flush with each item.
  pad(0,.012,0,4.657,.142,.882,.138,bronze,metal);
  pad(0,.145,0,4.806,.781,.948,.169,shade,mat);
  for(let j=-11;j<=11;j++)B(j*.188,.516,.476,.104,.738,.041,0x677f79,wood);
  pad(0,.926,0,4.941,.122,1.136,.215,bone,stone);
  stop(0,0,0,4.914,1.049,1.126);
  for(let k of [-1,1]){
   B(k*2.052,1.841,-.449,.054,1.6,.062,0xb0976e,metal);
   B(k*2.054,2.699,-.194,.059,.097,.677,bronze,metal)
  }
  B(0,2.624,-.19,4.231,.099,.684,bronze,metal);
  for(let i=-1;i<=1;i++){
   const x=i*1.017;
   D(x,2.412,-.206,.029,.339,0xb0976e,metal);
   lathe(d,...p(x,2.212,-.206),[[.248,0],[.237,.052],[.126,.141],[.039,.149]],0xb57e56,metal,16);
   D(x,2.224,-.206,.229,.017,warm,lights,16)
  }
  till(1.631,1.048,-.111,'明档');
  for(let i=0;i<6;i++)D(-1.916,1.076+i*.035,-.09,.212,.034,i%2?ivory:mint,mat,18);
  bayShelf103(s,'bayGrill103','炭火明档',keys,1.048,1.017,1.778,'restaurant');
  d.end()
 }
 function bayHost103(g){
  const d=near('湾顶 · 引座与备餐',-4.6,3.4,-37.2,39,g);
  const s=bayStation103(d,-4.054,2,-32.174),{B,D,pad,face,stop}=s;
  // A brass bell, a bound reservations book and the folded place plan.
  pad(0,0,0,1.644,.123,.688,.22,bronze,metal);
  pad(0,.108,0,1.754,.942,.76,.246,0x456260,mat);
  for(let j=-6;j<=6;j++)B(j*.093,.603,.38,.04,.877,.034,gold,metal);
  pad(0,1.042,0,1.896,.093,.812,.262,bone,stone);
  stop(0,0,0,1.863,1.136,.794);
  B(-.096,1.143,-.014,.571,.05,.381,umber,wood,.074,-.14);
  B(-.094,1.176,-.014,.524,.015,.365,ivory,mat,.074,-.14);
  for(let i=-2;i<3;i++)B(-.095,1.188+i*.007,i*.052,.452,.002,.005,tea,mat,.074);
  D(.551,1.146,.073,.104,.026,gold,metal);
  lathe(d,-3.503,3.156,-32.101,[[.087,0],[.079,.043],[.047,.074],[0,.081]],gold,metal,12);
  D(.551,1.242,.073,.021,.026,bronze,metal);
  face(0,.727,.414,1.096,.374,'迎席','BAY   /   HOST');
  action(-4.054,2,-30.671,'迎席 · 用餐与茶饮',()=>Trips.pick('湾顶 · 迎席','临海一排有双人茶位。内侧有围合卡座，楼梯通往浮光酒廊。',[
   ['今日餐食','查看餐厅菜单与价格',()=>Life9.service('restaurant'),true],
   ['饮品与甜点','查看咖啡和简餐',()=>Life9.service('cafe')],
   ['随身背包','核对刚刚购买的餐点',()=>Life9.open('bag')]
  ]),1.73);
  // The work aisle behind the dining board remains open from both ends.
  const r=bayStation103(d,-3.681,2,-49.047);
  r.pad(0,.03,0,7.882,.862,1.01,.12,0x566966,wood);
  r.pad(0,.889,0,7.956,.092,1.13,.143,0xc4bcad,stone);
  r.stop(0,0,0,7.96,.983,1.133);
  for(let i=-4;i<=4;i++){
   const x=.831*i;
   r.B(x,.503,.509,.79,.687,.043,i%3===0?0xb4b9b7:0x9d8064,i%3===0?metal:wood);
   r.B(x,.752,.54,.336,.037,.044,bronze,metal)
  }
  for(let i=0;i<3;i++){
   const u=-3.31+1.337*i;
   r.pad(u,.983,.013,1.147,.107,.72,.073,0x9baba9,metal);
   for(let j=0;j<8;j++){
    const x=u+((j%4)-1.5)*.237,z=Math.floor(j/4)*.287-.121;
    r.D(x,1.131,z,.103,.146,[0xb7723d,0x9a3a39,0x638458][i],mat,9);
    if(i===2)leaves(d,...r.p(x,1.187,z),.163,5)
   }
  }
  for(let j=0;j<6;j++){
   for(let i=0;i<4+(j%2);i++)r.D(.739+.504*j,1.003+i*.041,0,.198,.037,j%2?bone:ivory,mat,16)
  }
  r.B(0,1.482,-.493,7.896,1.17,.13,tea,mat);
  r.stop(0,.982,-.493,7.892,1.105,.13);
  r.face(0,1.711,-.411,1.97,.442,'备菜与分餐','PREPARATION    /    SERVICE');
  d.end()
 }
 function bayRooms103(m,d,g){
  // Inlaid woven islands and low timber wing walls divide the room without
  // putting a post in the street crossing, stair or central arrival walk.
  for(let [x,z,w,c] of [[-7.43,-31.71,4.61,0xabb6a4],[-7.43,-39.31,5.254,0x819991],
    [5.39,-31.71,4.142,0xd1bda2],[11.04,-31.71,4.59,0xb4bbae],[11.04,-39.31,5.561,0x92aaa6]]){
   const q=outline(x,z,w,4.361,1.351,6);
   cap(d,q,x,2.013,z,c,fabric);
   for(let t of [.139,.203]){
    const border=outline(x,z,w-t,4.361-t,1.351-t*.5,6);
    const inlay=outline(x,z,w-t-.036,4.325-t,1.333-t*.5,6);
    ring(border,(a,b,j)=>d.face(at(a,2.016),at(b,2.016),at(inlay[(j+1)%inlay.length],2.016),at(inlay[j],2.016),ivory,fabric))
   }
  }
  for(let k of [-1,1]){
   for(let i=0;i<16;i++){
    const z=-28.883-i*1.209;
    const u=-.816+k*1.732;
    d.panel(u,2.013,z,.029,.005,1.169,0xb19d7c,metal);
    if(i%4===0)d.panel(u,2.014,z,.125,.006,.125,0xa49076,metal,0,[0,PI/4,0])
   }
  }
  const ext=bayStation103(d,-7.431,2,-41.772,0);
  bayReed103(ext,0,0,4.638,2.743);
  const shell=bayStation103(d,6.961,2,-29.066,PI);
  bayReed103(shell,-1.316,0,2.27,2.466,true);
  const west=bayStation103(d,-18.725,2,-40.982,PI/2);
  // At the stair return a lit wall and a low sideboard form a service bay.
  west.B(0,2.227,0,6.792,4.428,.168,0x254442,mat);
  west.stop(0,0,0,6.795,4.452,.171);
  west.pad(0,.133,.417,5.18,.811,.68,.107,umber,wood);
  west.pad(0,.933,.422,5.257,.071,.765,.156,bone,stone);
  west.stop(0,0,.413,5.229,1.013,.765);
  design.portrait(d,...west.p(0,2.536,.144),3.516,PI/2,15);
  for(let k of [-1,1]){
   west.B(k*2.428,2.4,.112,.047,3.524,.047,warm,lights);
   for(let i=0;i<3;i++)west.bottle(k*(1.37+i*.305),1.004,.416,[mint,tea,clay][i],1.273)
  }
  // North and south service runs remain visually separate. The long
  // canopy rounds the bar; all its suspension rods reach the roof.
  const beam=bayStation103(d,4.14,Y2,-41.49);
  beam.pad(0,3.694,.053,9.511,.148,1.975,.933,0x32484f,metal);
  beam.pad(0,3.666,.053,9.441,.033,1.901,.906,champagne,metal);
  for(let k of [-1,1])for(let j of [-1,1])
   beam.P([k*3.553,3.808,j*.532],[k*3.553,5.395,j*.532],.035,gold);
  for(let k of [-1,1])beam.B(k*3.77,1.623,-2.675,.233,3.246,.743,0x526c74,wood);
  const library=bayStation103(d,-5.917,Y2,-41.021,PI);
  library.B(0,1.664,0,5.956,3.328,.218,0x324a50,mat);
  library.stop(0,0,0,5.981,3.335,.231);
  library.B(0,3.313,.071,6.143,.139,.617,sand,wood);
  library.B(0,3.236,.259,5.944,.033,.048,warm,lights);
  for(let k of [-1,1]){
   library.B(k*2.851,1.672,.083,.165,3.326,.49,umber,wood);
   for(let i=0;i<3;i++){
    const u=k*2.196,h=1.235+.614*i;
    library.B(u,h,.221,1.141,.064,.32,sand,wood);
    for(let j=0;j<5;j++){
     const t=u+k*(j-2)*.185,H=.245+.191*hash(j,i+k);
     library.B(t,h+.034+.5*H,.247,.158,H,.204,[clay,bone,tea,0xa49076,mint][(j+i)%5],fabric);
     library.B(t,h+.135,.353,.126,.015,.007,ivory,mat)
    }
   }
  }
  design.portrait(d,...library.p(0,2.071,.157),2.775,PI,17);
  design.portrait(d,...library.p(0,1.709,-.162),4.159,0,9);
  couch(d,-5.942,Y2,-42.166,4.842,0x93a59b,PI);
  teaTable(d,-5.998,Y2,-43.917);
  couch(d,-5.893,Y2,-45.317,1.231,0xb69b7f);
  action(-4.246,Y2,-43.421,'浮光 · 画册茶座',()=>Trips.pick('浮光 · 静阅席','从落地书架选一本画册，或在这里小坐。',[
   ['落座赏画','近看湾区版画，空格拍照',()=>sit('浮光 · 赏画',-5.893,Y2+1.388,-45.177,PI,.13,58),true],
   ['旅行相册','查看自己的旅行留影',()=>Trips.album()]
  ]),1.628);
  const skyseat=bayStation103(d,11.611,Y2,-42.647);
  skyseat.pad(0,.014,0,4.584,.009,4.544,1.911,0x9fb1b3,fabric);
  dining(d,11.611,Y2,-42.647,2,2);
  const h=Skins10.underside(11.611,-42.647,11.71,.04,14.197);
  lamp(d,11.611,11.179,-42.647,h,.459);
  // The window edge is framed in sections. The slot at z=-35 and the
  // entrance to the hotel bridge both retain their full width.
  for(const s of [-1,1]){
   const X=s<0?-19.11:16.161;
   for(const [z,w] of [[-30.998,3.804],[-42,7.99]]){
    m.panel(X,7.952,z,.859,.431,w+.155,bone,stone);
    m.panel(X-s*.384,7.714,z,.067,.046,w+.079,warm,lights);
    for(let k of [-1,1]){
     const Z=z+k*(w*.5-.033);
     m.panel(X,5.08,Z,.245,6.148,.179,bronze,metal);
     m.panel(X-s*.137,5.08,Z,.04,6.149,.099,champagne,metal)
    }
   }
  }
 }
 // Waxed canvas shells, standing feet, zipper runs, twin pulls, adjustable
 // trolley bars and tied destination tags. +Z faces the claim queue.
 function portCase103(s,x,h,z,style,small=false){
  const {pad,P,B,D}=s,k=small?.731:1,w=.592*k,t=.786*k,d=.392*k;
  const colour=[0x395662,0xbd9571,0x926462,0x63857d,0x4f514b][style%5];
  pad(x,h+.079,z,w,t,d,.101,colour,fabric,3);
  pad(x,h+.107,z,w+.016,.031,d+.012,.089,champagne,metal,3);
  for(let i=0;i<4;i++)B(x+(i-1.5)*w*.173,h+t*.561,z+d*.5,.018,t*.777,.012,i===1?0xa58c67:bronze,metal);
  for(let j of [-1,1]){
   const u=x+j*w*.331;
   for(let q of [-1,1])P([u-.028,h+.049,z+q*d*.323],[u+.028,h+.049,z+q*d*.323],.05,graphite,metal,8);
   B(x+j*w*.393,h+.079+t*.5,z,.032,t+.006,d+.008,linen,fabric);
   B(x+j*w*.393,h+t*.614,z+d*.502,.046,.062,.018,0xa58c67,metal);
   B(x+j*.119,h+t+.081,z-.11,.022,small?.074:.432,.029,champagne,metal)
  }
  pad(x,h+t+(small?.111:.296),z-.116,.297,.039,.073,.021,onyx,mat);
  B(x+.136,h+.038+t,z+.068,.079,.112,.015,ivory,mat,.036,-.328);
  B(x+.136,h+.038+t,z+.082,.056,.02,.006,tea,mat)
 }
 function portDesks103(parent){
  const m=near('潮汀 · 礼宾与行李作业台',10.914,3,-105.7,51,parent);
  const west=bayStation103(m,4.224,2,-105.139,PI),east=bayStation103(m,18.105,2,-105.139,PI);
  const {B,pad,P,D,stop,face}=west;
  // A limestone peninsular desk with a cutaway writing return. The
  // staff walk behind both desks links the two sides of the lobby.
  pad(.417,.011,0,5.374,.174,.939,.419,bronze,metal);
  pad(.417,.159,0,5.501,.905,1.036,.452,0x587a78,mat);
  pad(.417,1.054,0,5.607,.086,1.139,.477,bone,stone);
  pad(-2.783,.063,-.177,.957,.687,.817,.212,sand,wood);
  pad(-2.791,.748,-.177,.991,.057,.956,.216,ivory,stone);
  for(let i=-13;i<=13;i++)B(.43+i*.152,.611,.519,.054,.786,.034,i%4?0x68827d:champagne,i%4?mat:metal);
  B(.426,.976,.548,4.327,.021,.038,warm,lights);
  stop(.417,0,0,5.607,1.139,1.124);
  stop(-2.791,0,-.177,.991,.81,.94);
  face(.433,.624,.573,1.813,.488,'潮 汀  ·  礼 宾','ARRIVALS   /   CONCIERGE');
  // Writing pad, brass key tray and a small island itinerary.
  pad(-.032,1.141,.054,1.367,.017,.648,.063,0x3f524a,fabric);
  for(let j=0;j<2;j++)B(-.158+.352*j,1.166,.023,.333,.016,.423,linen,mat,.046*j);
  for(let j=0;j<6;j++)B(-.141,1.175,-.124+j*.052,.211,.003,.006,bronze,mat);
  P([.383,1.183,-.164],[.467,1.182,.159],.013,gold);
  for(let j=0;j<3;j++)pad(-2.671,.807+j*.028,-.101,.403,.023,.309,.024,j%2?ivory:tea,mat);
  face(-1.386,1.387,-.111,.611,.324,'抵岛指南','ROOMS   /   ISLAND','#314857',-.126);
  B(-1.386,1.23,-.134,.431,.213,.046,bronze,metal);
  pad(1.718,1.144,.118,.877,.048,.419,.068,umber,wood);
  for(let j=-1;j<=1;j++){
   B(1.712+.241*j,1.202,.107,.181,.017,.248,j===0?mint:ivory,mat,.172*j);
   B(1.71+.241*j,1.213,.155,.129,.006,.038,bronze,metal)
  }
  vase(m,...west.p(2.571,1.142,-.023),.918);
  // Slotted art screen behind the reception counter, separate from the
  // baggage millwork. The screen sits below the waterfront roof structure.
  B(.149,1.966,-2.641,4.163,3.93,.205,ink,mat);
  stop(.149,0,-2.641,4.166,3.933,.217);
  design.portrait(m,...west.p(.149,2.12,-2.481),3.21,PI,11);
  for(const k of [-1,1]){
   bayReed103(west,.149+2.554*k,-2.648,.892,3.93);
   B(.149+2.044*k,1.931,-2.493,.048,3.716,.039,warm,lights)
  }
  B(.149,3.97,-2.58,6.172,.137,.63,sand,wood);
  B(.149,3.881,-2.354,6.046,.041,.066,warm,lights);
  // Bell desk: a belt scale, bag receipt printer and a cart dock, with
  // real space behind for handling cases. The original clerk stays put.
  east.pad(-.182,.021,0,5.736,.137,.969,.259,ink,metal);
  east.pad(-.979,.153,0,4.224,.897,.994,.242,0xac9176,wood);
  east.pad(-.979,1.036,0,4.356,.099,1.116,.24,ivory,stone);
  east.stop(-.979,0,0,4.367,1.133,1.114);
  for(let i=0;i<4;i++){
   const u=-2.483+i;
   east.B(u,.582,.503,.96,.788,.039,i%2?0x75644e:0x8c765d,wood);
   east.B(u,.74,.534,.386,.022,.029,0xb49d79,metal)
  }
  east.face(-1.058,.611,.564,1.646,.45,'行 李 寄 存','PORTER   /   CLAIM','#3d3833');
  east.pad(1.944,.147,0,1.597,.119,.957,.131,graphite,metal);
  for(let i=0;i<12;i++){
   const u=1.288+i*.119;
   east.P([u,.316,-.376],[u,.316,.375],.048,i%2?0xa3acaa:bronze,metal,8)
  }
  portCase103(east,1.682,.364,0,3,true);
  east.stop(1.95,0,0,1.622,.407,.987);
  east.stop(1.683,.352,0,.49,.817,.321);
  east.B(-1.669,1.315,-.104,.392,.368,.193,ink,metal);
  east.face(-1.669,1.351,.002,.337,.192,'寄存单','CLAIM   /   01','#335065');
  for(let j=0;j<4;j++){
   east.B(-.71+j*.178,1.17,.039,.155,.068,.269,linen,mat);
   east.B(-.71+j*.178,1.207,.062,.143,.008,.066,tea,mat)
  }
  // The service rack has full depth for checked cases. Keep the upper
  // level for smaller pieces and leave the lower loading bay accessible.
  east.B(0,1.695,-2.956,5.484,3.383,.132,0x314c53,mat);
  for(let u of [-2.701,-.899,.899,2.701])east.B(u,1.69,-2.646,.094,3.378,.673,umber,wood);
  for(let h of [.071,1.332,2.417,3.329]){
   east.B(0,h,-2.664,5.478,.091,.641,sand,wood);
   east.B(0,h-.049,-2.396,5.442,.018,.044,warm,lights)
  }
  east.stop(0,0,-2.668,5.499,3.391,.714);
  for(let j=-1;j<=1;j++){
   for(let i=0;i<2;i++){
    const u=j*1.801+(i-.5)*.747;
    portCase103(east,u,.117,-2.569,j+2+i);
    if(!i||j!==1)portCase103(east,u,1.378,-2.58,j+3+2*i,true)
   }
   east.face(1.8*j,2.892,-2.847,.823,.317,['客用','转运','寄存'][j+1],['A    /    CABIN','B    /    TRANSFER','C    /    HOLD'][j+1])
  }
  const cart=bayStation103(m,14.967,2,-106.195,PI);
  cart.pad(0,.127,0,1.374,.094,.811,.137,0xb49d79,metal);
  cart.pad(0,.219,0,1.299,.028,.752,.119,tea,fabric);
  for(let k of [-1,1]){
   for(let j of [-1,1])cart.P([.531*k-.043,.081,.26*j],[.531*k+.043,.081,.26*j],.083,graphite,mat,9);
   cart.P([k*.61,.161,0],[k*.61,1.374,0],.029,gold)
  }
  for(let i=0;i<12;i++){
   const p=t=>[.61*cos(PI*t/12),1.374+.487*sin(PI*t/12),0];
   cart.P(p(i),p(i+1),.028,gold)
  }
  portCase103(cart,-.209,.247,.047,2);
  portCase103(cart,.324,.247,.173,0,true);
  cart.stop(0,0,0,1.37,1.845,.83);
  m.end()
 }
 function portCafe103(parent){
  const m=near('潮汀 · 出发茶亭',6,3,-99,42,parent);
  const s=bayStation103(m,4.569,2,-99.325),{B,D,P,pad,stop,till,face}=s;
  const keys=['coffee','loaf','water','bun'];
  pad(0,.016,0,4.293,.164,1.054,.42,ink,metal);
  pad(0,.179,0,4.421,.837,1.075,.421,0x456063,wood);
  pad(0,1.011,0,4.491,.077,1.176,.426,bone,stone);
  B(0,.915,.544,3.553,.024,.017,warm,lights);
  stop(0,0,0,4.484,1.087,1.168);
  face(0,.584,.559,1.581,.416,'启程面包房','BAKE    /    TO   GO','#2e443e');
  till(1.565,1.088,-.078,'外带');
  for(let i=0;i<4;i++)D(-1.902,1.107+i*.034,-.114,.146,.028,ivory,mat,16);
  s.bean(-1.907,1.225,-.117);
  for(let k of [-1,1])P([k*1.936,1.073,-.413],[k*1.936,2.735,-.413],.036,gold);
  pad(0,2.684,-.17,4.662,.119,1.268,.487,sand,wood);
  B(0,2.674,.32,3.816,.024,.065,warm,lights);
  // Hob, milk wand, grinding hopper and hot cups in front of the screen.
  B(0,.519,-2.094,3.886,1.034,.59,ink,mat);
  B(0,1.061,-2.046,3.921,.073,.69,bone,stone);
  stop(0,0,-2.061,3.915,1.104,.689);
  pad(-.973,1.098,-2.038,1.28,.087,.522,.074,0xa3acaa,metal);
  B(-.98,1.409,-2.207,1.271,.468,.169,graphite,metal);
  pad(-.974,1.564,-2.034,1.292,.146,.493,.043,0xa06144,metal);
  for(let k of [-1,1]){
   D(-.971+.267*k,1.527,-2.013,.077,.11,0xa3acaa,metal);
   s.bean(-.972+.267*k,1.185,-1.946);
   P([-.97+.574*k,1.572,-1.932],[-.97+.566*k,1.284,-1.861],.014,0xa3acaa)
  }
  for(let j=0;j<3;j++)D(-.966+j*.174,1.589,-1.789,.021,.036,warm,lights,8);
  D(.248,1.292,-2.021,.152,.382,bronze,metal);
  lathe(m,...s.p(.248,1.471,-2.021),[[.096,0],[.174,.224],[.178,.292]],mint,glass,12);
  D(.248,1.616,-2.021,.137,.209,0x653f2f,mat,14);
  for(let j=0;j<3;j++)s.bottle(.829+j*.318,1.098,-2.106,[tea,ivory,clay][j]);
  baySlate103(s,.139,2.352,-3.077,1.675,'早茶外带',keys);
  bayShelf103(s,'quayBake103','启程面包房',keys,1.088,.746,1.695,'cafe',.834);
  const lounge=bayStation103(m,17.839,2,-101.99);
  lounge.B(.294,1.557,.071,2.875,3.114,.121,ink,mat);
  lounge.stop(.294,0,.071,2.875,3.111,.126);
  design.portrait(m,...lounge.p(.294,1.771,.161),2.356,0,20);
  couch(m,17.962,2,-100.919,4.47,0x9ead9f);
  teaTable(m,17.163,2,-99.034);
  action(18.571,2,-99.266,'出发厅 · 临水等候',()=>sit('出发厅',18.071,3.289,-100.898,PI,-.157),1.749);
  m.end()
 }
 // The unloading lane at x=-63 and the spur to the bank at z=-126
 // belong to the existing dock. Only the eastern shoulder has a roof.
 function supplyQuay103(){
  const g=visibility(node('补给泊位 · 晨汐鲜舱'),-63,3,-126,233);
  const m=model(g),d=near('补给泊位 · 秤台与备货',-63,3,-126,46,g);
  const shell=bayStation103(m,-58.761,2,-125.899,-PI/2);
  const s=bayStation103(d,-58.761,2,-125.899,-PI/2);
  const {B,pad,stop,P,D}=shell;
  // Curved aluminium cap and slatted timber soffit on two pairs of
  // stainless shoes. Four exposed corner pins take the wind-bracing rods.
  pad(0,2.997,.088,5.361,.121,3.266,.458,umber,wood);
  pad(0,3.115,.088,5.422,.114,3.316,.479,ivory,metal);
  pad(0,3.226,.088,5.351,.052,3.243,.437,mint,metal);
  stop(0,2.997,.088,5.273,.281,3.238,'slab');
  for(let k of [-1,1]){
   for(let v of [-1.292,1.345]){
    D(k*2.36,.178,v,.135,.344,bronze,metal);
    D(k*2.36,1.658,v,.083,2.688,0x829992,metal);
    D(k*2.36,2.958,v,.123,.125,gold,metal);
    P([k*2.36,2.371,v],[k*1.726,3.004,v],.033);
    stop(k*2.36,0,v,.228,2.995,.228)
   }
   B(k*2.359,2.86,.026,.11,.252,2.729,sand,wood);
   B(k*2.359,2.724,.026,.057,.032,2.558,warm,lights)
  }
  for(let i=-5;i<=5;i++)B(0,2.975,i*.274,4.858,.075,.079,i%3===0?warm:bronze,i%3===0?lights:metal);
  B(0,1.356,-1.524,4.536,2.713,.088,0x395761,mat);
  stop(0,0,-1.524,4.536,2.713,.114);
  const keys=['fish','salt','berry','water'];
  baySlate103(s,-.558,1.929,-1.437,1.718,'早市补给',keys);
  s.face(0,2.521,1.397,2.371,.521,'晨 汐  ·  补 给 泊 位','M    /    PROVISIONS','#263d47');
  B(0,2.75,1.36,4.726,.114,.142,bronze,metal);
  B(0,2.516,1.367,2.441,.573,.063,ink,metal);
  pad(0,.015,0,4.343,.123,.871,.095,ink,metal);
  pad(0,.137,0,4.382,.826,.941,.119,0x6c8985,metal);
  pad(0,.96,0,4.465,.093,1.127,.136,0x829992,metal);
  stop(0,0,0,4.459,1.054,1.122);
  for(let j=0;j<4;j++){
   const u=(j-1.5)*1.031;
   s.B(u,.572,.472,.973,.704,.021,0xa3b2ae,metal);
   s.B(u,.799,.507,.344,.045,.072,ink,metal);
   for(let k=0;k<4;k++)s.B(u,.316+k*.049,.492,.671,.021,.023,bronze,metal)
  }
  for(let u of [-1.861,1.691])for(let j=0;j<3;j++){
   const h=1.002+j*.464;
   s.B(u,h,-1.336,u<0?.549:1.051,.049,.244,sand,wood);
   for(let k of [-1,1])s.bottle(u+k*(u<0?.105:.25),h+.026,-1.316,j%2?ivory:mint)
  }
  s.till(1.66,1.053,-.142,'早市');
  bayShelf103(s,'quaySupply103','晨汐 · 码头补给',keys,1.053,.796,1.688,'market',.864);
  // Restrained loading trolleys sit south of the transversal route.
  const tr=bayStation103(d,-66.949,2,-124.024,PI);
  tr.pad(0,.122,0,3.242,.137,1.117,.083,graphite,metal);
  tr.stop(0,0,0,3.302,1.091,1.154);
  for(let k of [-1,1])for(let i of [-1,1])
   tr.P([k*1.361-.046,.091,i*.424],[k*1.361+.046,.091,i*.424],.093,bronze,metal,9);
  for(let j=0;j<3;j++){
   const u=(j-1)*1.042;
   tr.B(u,.298,0,.974,.072,.877,umber,wood);
   for(let k of [-1,1]){
    for(let t=0;t<3;t++){
     tr.B(u,.399+t*.139,k*.423,.968,.112,.036,sand,wood);
     tr.B(u+k*.465,.399+t*.139,0,.036,.112,.851,sand,wood)
    }
    for(let v of [-.388,.388])tr.B(u+k*.424,.557,v,.061,.492,.064,umber,wood)
   }
   tr.face(u,.556,.457,.681,.246,['海盐','山果','天然水'][j],['SALT    /    01','BERRY    /    02','WATER    /    03'][j]);
   if(j===0)for(let i=-1;i<=1;i++)tr.pad(u+i*.269,.324,0,.251,.437,.617,.081,linen,fabric);
   else if(j===1){
    tr.B(u,.533,0,.833,.359,.763,0x583945,mat);
    for(let k=0;k<35;k++){
     const a=u+(k%7-3)*.115,v=(Math.floor(k/7)-2)*.132;
     tr.D(a,.705+.048*hash(k,19),v,.061,.103,k%3?0x9e4345:0x404067,mat,8)
    }
   }else for(let i=0;i<8;i++)tr.bottle(u+(i%4-1.5)*.198,.339,(i%2?.174:-.053)+(i<4?-.118:.118),0x7fa2a0,1.461)
  }
  provisions103(d);
  action(-66.949,2,-125.417,'泊位 · 到货清单',()=>Trips.pick('晨汐 · 备货台','鲜鱼、海盐、双莓和饮水在东侧冷柜出售。',[
   ['查看背包','核对已收货品',()=>Life9.open('bag'),true],
   ['岛上委托','查看运送备料等原有任务',()=>Life9.open('work')],
   ['公共补水','免费补水',()=>Life9.service('refill')]
  ]),1.6);
  m.end();d.end()
 }
 // Oak end-grain and the tide-line inlay run flush through the room.
 // The step surface is still the original slab, including its stair cut.
 function diningFloors103(d){
  const runner=(x,y,z,w,l,tone)=>{
   const a=outline(x,z,w,l,min(w,l)*.315,8);
   cap(d,a,x,y+.012,z,tone,fabric);
   for(const v of [.078,.158]){
    const q=outline(x,z,w-v,l-v,min(w,l)*.315-.5*v,8);
    const e=v<.09?.026:.012;
    const inner=outline(x,z,w-v-2*e,l-v-2*e,min(w,l)*.315-.5*v-e,8);
    ring(q,(p,t,j)=>d.face(at(p,y+.015),at(t,y+.015),at(inner[(j+1)%inner.length],y+.015),at(inner[j],y+.015),v<.09?champagne:bone,metal))
   }
   for(let k of [-1,1])for(let j=0;j<3;j++){
    const q=t=>[x+k*(w*.316+.164*sin(t*.315+.27*j)+.108*cos(t*.181+.15*j)),y+.015,z+(t/36-.5)*(l-1.43)];
    const e=t=>{const p=q(t);p[0]+=.018;return p};
    for(let t=0;t<36;t++)d.face(q(t),q(t+1),e(t+1),e(t),j===1?linen:gold,fabric)
   }
  };
  runner(-.692,2,-35.544,4.023,13.316,0xa7b2a4);
  runner(4.14,Y2,-39.453,9.414,3.607,0x778f91);
  // Long grain in the show kitchen, bounded by a pair of dark thresholds.
  for(let j=0;j<22;j++){
   const v=-48.391+j*.281,style=hash(71,j);
   d.panel(11.838,2.01,v,6.882,.017,.275,style>.52?0x978471:0x8e7965,wood);
   d.panel(10.119+3.63*style,2.019,v,.013,.004,.267,bronze,metal)
  }
  for(let k of [-1,1])d.panel(11.838+k*3.451,2.017,-45.443,.028,.007,6.211,bronze,metal);
  // A cascade of translucent shell leaves. Three wires support each
  // curved rail, directly beneath the central ceiling battens.
  for(let j=-1;j<=1;j++){
   const lane=t=>[-.766+.641*j+.494*sin(.24*t+j*.421),6.753+.366*sin(t*.26+.483*j),-39.713+t*.391];
   for(let i=0;i<22;i++){
    const a=lane(i),b=lane(i+1);
    d.pole(a,b,.026,champagne,metal,6);
    if(i===0||i===11||i===21)d.pole(a,[a[0],8.171,a[2]],.012,bronze,metal,5);
    const len=.203+.649*hash(i,j+4),q=.955*sin(i*.774+j*.385),cx=a[0],cz=a[2],y=a[1]-len;
    d.pole(a,[cx,y,cz],.006,0xb0976e,metal,4);
    const p=(u,h,v)=>[cx+u*cos(q)+v*sin(q),y+h,cz-u*sin(q)+v*cos(q)];
    for(let k of [-1,1]){
     const col=(i+2*j)%5===0?warm:k===1?0xe6d4ae:0xc4ab84,M=(i+2*j)%5===0?lights:metal;
     d.face(p(0,.012,0),p(.131*k,-.141,.018),p(.123*k,-.341,.091),p(0,-.244,.136),col,M);
     d.face(p(0,-.244,.136),p(.123*k,-.341,.091),p(.047*k,-.447,.154),p(0,-.486,.181),col,M)
    }
   }
  }
 }
 function diningRinse103(m){
  const s=bayStation103(m,-9.619,2,-47.574,PI/2);
  s.pad(0,.03,0,3.089,.84,.869,.078,0x53676a,metal);
  s.stop(0,0,0,3.118,.934,.942);
  s.pad(0,.855,0,3.116,.083,.936,.089,0xadb4b5,metal);
  for(let k of [-1,1]){
   const u=.617*k;
   s.pad(u,.938,0,.991,.021,.627,.083,graphite,metal);
   s.pad(u,.959,0,.957,.008,.58,.081,0x8b9f9f,metal);
   s.D(u,.968,0,.044,.013,bronze,metal);
   s.P([u,.938,-.38],[u,1.359,-.38],.024,champagne);
   s.P([u,1.359,-.38],[u,1.36,-.116],.023,champagne);
   s.D(u,1.31,-.116,.023,.107,champagne,metal,9);
   s.B(u,.426,.456,1.164,.637,.021,0x9baba9,metal);
   s.B(u,.664,.482,.543,.042,.047,bronze,metal)
  }
  s.B(0,1.348,-.503,3.111,.981,.069,0x4a6a6a,mat);
  s.stop(0,.917,-.51,3.111,.917,.08);
  s.face(0,1.581,-.449,1.488,.34,'清 洗  ·  消 毒','RINSE   /   SANITISE');
 }
 function portRoute103(g){
  const m=near('潮汀 · 船岸导向与休息席',11,3,-108,53,g);
  const s=bayStation103(m,10.965,2,-109.617,PI);
  const {B,P,pad}=s;
  // An overhead route drum clears the tall guest path. Seen from the sea,
  // left points east towards baggage. The island face reads in reverse.
  pad(0,3.481,0,6.771,.922,.241,.112,0x264849,metal);
  B(0,3.467,0,6.137,.032,.212,champagne,metal);
  for(let k of [-1,1]){
   const p=s.p(k*2.866,0,0),top=Skins10.underside(p[0],p[2],6.488,.013,18);
   P([k*2.866,4.357,0],[k*2.866,top-2,0],.017,champagne);
   B(k*2.866,4.32,0,.088,.201,.113,gold,metal)
  }
  s.face(0,3.947,.131,5.987,.814,'←  行李寄存       海岛接待  →','BAGGAGE                CONCIERGE');
  bayStation103(m,10.965,2,-109.617).face(0,3.947,.131,5.987,.814,'迎 宾  码 头     ·     栈 桥','PIER    L     /     BOARDING','#314953');
  // Built-in sofa, stone plinth and small reading lantern in the turn.
  const mat0=outline(17.922,-99.945,6.633,4.177,.931,6);
  cap(m,mat0,17.922,2.014,-99.945,0xb9b2a3,fabric);
  const v=bayStation103(m,15.071,2,-100.761);
  v.D(0,.067,0,.343,.103,bronze,metal,18);
  v.D(0,.704,0,.033,1.377,champagne,metal,10);
  v.D(0,1.389,0,.224,.066,graphite,metal,14);
  lathe(m,...v.p(0,1.386,0),[[.203,0],[.37,.058],[.306,.424],[.227,.469]],warm,lights,20);
  v.D(0,1.856,0,.237,.051,gold,metal,18);v.stop(0,0,0,.682,1.899,.689);
  m.end()
 }
 // Quiet leaf screens beside the two banquettes. The low sill still leaves
 // a clear view across the east-west promenade at z=-35.
 function bayHerbs103(d){
  for(const [x,z,turn] of [[8.482,-39.152,-PI/2],[-10.243,-39.42,PI/2]]){
   const h=bayStation103(d,x,2,z,turn),w=3.316;
   h.pad(0,.02,0,w-.157,.107,.467,.217,graphite,metal);
   h.pad(0,.113,0,w,.632,.579,.254,bone,stone);
   h.pad(0,.742,0,w+.03,.034,.609,.287,champagne,metal);
   h.pad(0,.778,0,w-.164,.018,.426,.193,0x475349,mat);
   h.stop(0,0,0,w,.914,.582);
   for(let j=0;j<11;j++){
    const u=(j-5)*.258;
    for(let k=0;k<8;k++){
     const theta=2.399*k+.81*j,r=.114+.177*hash(j,k+14),H=.236+.574*hash(j,k+5);
     const point=(t,e)=>{
      const f=sin(t*1.981)*r,side=e*sin(t*PI)*.081;
      return h.p(u+f*cos(theta)+side*sin(theta),.783+t*H+.159*sin(PI*t)+.017*e,
        f*sin(theta)-side*cos(theta))
     };
     for(let side of [-1,1]){
      const color=[0x5d7b57,0x617e71,0x718857,0x345c4f][(k+j+(side>0?1:0))%4];
      d.face(point(0,0),point(.39,side),point(.743,side),point(.54,0),color,mat);
      d.face(point(.54,0),point(.743,side),point(1,0),point(.842,0),color,mat)
     }
    }
   }
  }
 }
 function provisions103(m){
  const s=bayStation103(m,-65.001,2,-124.197,PI);
  s.pad(0,.034,0,.431,.834,.428,.071,tea,metal);
  s.pad(0,.857,0,.465,.053,.446,.068,0xa8b7ad,metal);
  s.D(0,1.169,-.061,.169,.526,0x618483,metal,16);
  s.D(0,1.445,-.061,.182,.057,champagne,metal,16);
  s.P([0,1.272,.074],[0,1.272,.174],.027);
  s.D(0,1.243,.17,.029,.072,bronze,metal);
  s.face(0,.627,.224,.345,.171,'饮用水','REFILL');
  s.stop(0,0,0,.462,1.459,.459);
  const line=bayStation103(m,-58.793,2,-123.486);
  line.B(0,1.214,0,2.137,2.318,.074,0x556d6c,mat);
  line.stop(0,0,0,2.123,2.403,.082);
  for(let i=-8;i<=8;i++)line.B(i*.119,1.244,.042,.062,2.324,.042,sand,wood);
  line.face(0,2.122,.079,1.914,.379,'清早鲜舱    ·    M','MARKET   /   LANDING','#2c4b4e');
  for(let j=0;j<32;j++){
   const a=j*TAU/32,b=(j+1)*TAU/32;
   const p=(a,r)=>[r*sin(a),1.127+r*cos(a),.146];
   line.P(p(a,.466),p(b,.466),.107,(j%8<2)?linen:0xb95637,mat,8);
   line.P(p(a,.627),p(b,.627),.014,bone,fabric,5)
  }
 }
 function restaurant(){
  const g=visibility(node('湾顶 · 海边餐室'),-1,7,-39,457),m=model(g),d=near('湾顶 · 室内细部',-1,6,-38,49,g);
  ground(m,-1,-39,41,25,3.3);
  const x=-1.5,z=-39,w=39,depth=22,r=3.5,q=outline(x,z,w,depth,r,10);
  const hole=[[-15.8,-44.8],[-15.8,-33],[-12.2,-33],[-12.2,-44.8]];
  const pts=q.concat(hole),V2=p=>new T.Vector2(...p);
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(q.map(V2),[hole.map(V2)])){
   m.face(at(pts[c],Y2),at(pts[b],Y2),at(pts[a],Y2),at(pts[a],Y2),ivory,stone);
   m.face(at(pts[a],8.17),at(pts[b],8.17),at(pts[c],8.17),at(pts[c],8.17),sand,wood)
  }
  belt(m,q,8.17,.63,ivory,stone);belt(m,hole,8.17,.63,bronze,metal);
  for(let h of [8.25,8.601])belt(m,outline(x,z,w+.022,depth+.022,r+.011,10),h,.066,bronze,metal);
  belt(m,outline(x,z,w+.03,depth+.03,r+.015,10),8.334,.042,warm,lights);
  for(let [u,v,W,D] of [[-18.4,-39,5.2,22],[2.9,-39,30.2,22],[-14,-30.5,3.6,5],[-14,-47.4,3.6,5.2]])slab(u,Y2,v,W,D,.63);
  rim(m,x,Y2,z,w,depth,r,[[1,-44,5.8]]);
  for(let i=0;i<3;i++)rail(m,hole[i],hole[i+1],Y2);
  const dz=15.8/38,dy=6.8/38;
  for(let i=1;i<=38;i++){
   const z=-29-dz*(i-.5),y=2+dy*i;
   m.panel(-14,y-.142,z,3.393,.284,dz+.002,ivory,stone);
   m.panel(-14,y-.055,z+dz*.5,3.397,.034,.016,gold,metal);
   m.panel(-14,y-.087,z+dz*.5,3.311,.019,.016,warm,lights);
   fixed(-14,y-.337,z,3.393,.337,dz,0,'stair');
   for(let k of [-1,1]){
    const u=-14+1.61*k;
    if(i%3===1)m.pole([u,y-.16,z],[u,y+.992,z],.027,bronze,metal);
    fixed(u,y-.137,z,.085,1.14,dz,0,'rail')
   }
  }
  for(let k of [-1,1]){
   const u=-14+k*1.61;
   m.pole([u,3.09,-29],[u,9.89,-44.8],.051,umber,wood);
   m.pole([u,1.773,-29],[u,8.573,-44.8],.124,bronze,metal);
   m.face([u,2,-29],[u,3.04,-29],[u,9.84,-44.8],[u,8.8,-44.8],mint,glass);
   const plaqueX=u+.832*k;
   m.panel(plaqueX,2.881,-29.336,.079,1.741,.081,bronze,metal);
   m.disc(plaqueX,2.07,-29.336,.244,.117,bronze,metal,14);
   fixed(plaqueX,2,-29.336,.142,1.706,.169);
   sign(d,plaqueX,3.529,-29.294,'上层酒廊','02    /    LOUNGE',1.321)
  }
  for(let u of [-18,-10,3.05,14.6])for(let v of [-30.78,-44.16]){
   pier(m,u,2,v,6.17,.32);
   if(v>-40)pot(d,u-.87,2,v-.12,.79)
  }
  for(let k of [-1,1]){
   const u=k>0?16.16:-19.1;
   for(let v of [-31,-42]){
    const len=v===-31?3.8:7.99;
    rail(m,[u,v-len/2],[u,v+len/2],2,6.16,tint);
    fins(m,u+.233*k,2,v,len,6.13,Math.ceil(len*2.7),sand,PI/2,.31)
   }
  }
  // Long sight lines on both axes. Keep the old roofed route at x=7 free.
  for(let u of [-7.43,5.39,11.04]){
   dining(d,u,2,-31.71,u===5.39?2:4,u===5.39?2:u<0?1:0);lamp(d,u,4.54,-31.71,8.17,.606);
   if(u!==5.39){dining(d,u,2,-39.31,4,u>0?1:0,true);lamp(d,u,4.48,-39.31,8.17,.585)}
  }
  bayDesk103(d,-3.64,2,-43.913,8.67,false);
  bayGalley103(g);bayHost103(g);bayHerbs103(d);diningFloors103(d);diningRinse103(d);
  action(-3.67,2,-41.53,'湾顶餐厅 · 点餐',boutique('dining','湾顶餐厅',-3.64,2,-43.913,[-1.87,-.927,0,.927,1.87],'restaurant'),2.654);
  for(let j of [-1.5,-.5,.5,1.5])lamp(d,-3.64+j*1.783,4.58-abs(j)*.075,-43.78,8.17,.317);
  for(let i=0;i<44;i++)m.panel(-10.15+i*.591,8.047,-37.28,.079,.219,13.89,0xba956c,wood);
  for(let i=0;i<12;i++)m.panel(-9.84+i*2.36,8.137,-37.28,.065,.035,13.114,warm,lights);
  for(let k of [-1,1]){
   sign(d,-1,7.024,-29.34+.041*k,'湾 顶','B A Y    D I N I N G',3.328,k===1?0:PI);
   m.pole([-1+k*1.38,7.385,-29.34],[-1+k*1.38,8.17,-29.34],.013,bronze,metal,6)
  }
  for(let u of [-18.54,11.846]){
   let w=u<0?3.17:6.886;
   rounded(m,u,2,-27.389,w,.567,.91,.451,bone,stone);
   fixed(u,2,-27.389,w,.697,.908);
   for(let i=.47;i<w;i+=.658)grove(m,u-w/2+i,2.526,-27.389,.811,Math.round(i*5),i>2&&i<2.723);
   for(let k of [-1,1])m.disc(u+k*(w/2-.271),2.879,-27.39,.089,1.047,bronze,metal,16)
  }
  // A pair of overlapping sail-shaped shades opens out above the reflecting edge.
  mirror(m,-2,Y2,-29.79,27.8,2.52,1.19);
  for(let [u,v,W,D,H] of [[5,-39,22.5,11.418,14.61],[-8.787,-37.33,12.162,8.696,15.03]]){
   deck(m,u,H,v,W,D,D/2-.038,.413,bone);
   for(let k of [-1,1]){
    let a=u+k*W*.315;
    if(a< -12)a=-11.48;
    pier(m,a,Y2,v-.95,H-Y2-.408,.312);
    for(let j of [-1,1])m.pole([a,Y2+2.621,v-.95],[a+j*1.911,H-.41,v-.95+j*1.131],.105,bronze,metal,10)
   }
   const beamWidth=W-D+sqrt(1-(1.276/D)**2)*D-.819;
   m.panel(u,H-.739,v-.95,beamWidth,.337,.386,0xae926c,wood);
   m.panel(u,H-.905,v-.95,beamWidth-.053,.044,.316,champagne,metal);
   fixed(u,H-.93,v-.95,beamWidth,.381,.386,0,'beam');
   for(let j=-9;j<=9;j++)m.panel(u,H-.49,v+j*D*.044,W-D+sqrt(1-(j*.088)**2)*D-.25,.167,.107,umber,wood)
  }
  bayDesk103(d,4.14,Y2,-41.49,8.86,true);
  bayRooms103(m,d,g);
  const barShop=boutique('skybar','浮光 · 空中酒廊',4.14,Y2,-41.49,[-2.243,-1.291,1.291,2.243],'cafe');
  for(let j=-2;j<=2;j++)lamp(d,4.14+j*1.48,Y2+2.27,-41.36,Y2+3.666,.286);
  salon(d,-6.66,Y2,-35.96,0,'浮光 · 水镜边',linen);
  salon(d,11.37,Y2,-35.96,0,'浮光 · 听海',ivory);
  for(let u of [-13.75,-5.33,1.88,13.74])trough(d,u,Y2,-49.03,5.83,.709);
  for(let k of [-1,1]){
   const x=k<0?-18.821:15.799;
   rounded(m,x,Y2,-39.712,2.383,.538,6.549,1.141,ivory,stone);
   fixed(x,Y2,-39.712,2.358,.747,6.43);
   for(let i=0;i<8;i++)grove(m,x,Y2+.519,-42.212+i*.717,.985,i+6,k===1?i===4:i===1||i===6);
  }
  for(let u of [-17.71,-1.4,15.83])pot(d,u,Y2,-32.66,1.21);
  const cordial=cordialStation(g,4.14,Y2+1.148,-41.244);
  action(4.14,Y2,-39.34,'浮光 · 酒廊',()=>Trips.pick('浮光 · 空中酒廊','临海一侧是水镜，西侧连廊通往湾心酒店。',[
   ['调制双莓特饮','免费体验 · 让三层果汁各停在 72%',cordial,true],
   ['莓果气泡饮','挑选柜台上的饮品和甜点',barShop],
   ['倚水小坐','看看月牙湾的日落',()=>sit('浮光 · 水镜',-1,Y2+1.19,-31.51,PI,-.13)],
   ['选择时刻','一起等晚霞',()=>skyMenu()]
  ]),2.58);
  m.end();d.end()
 }
 // L   ·   soft saddle roof. The soffit, fascia, structural ribs and copper
 // weather seams are sampled from a single canopy equation.
 function port(){
  const g=visibility(node('潮汀 · 迎宾门廊'),11,8,-107,470),m=model(g);
  const d=near('潮汀 · 行李与会客',11,4,-111,48,g);
  ground(m,10.5,-106.5,40,24.86,4.35,true);
  const saddleSkin=Skins10.create(0,0,0,.49);
  const rafters=Skins10.create(0,0,0,.286),ties=Skins10.create(0,0,0,.315);
  const roofPt=(a,b,t=0)=>[10.57+19.63*a*(1-.146*b*b),9.61+3.21*a*a+1.68*b*b+2.73*a*b+.66*cos(a*PI*2)-.4*b+t,-106.6+12.194*b*(1-.236*a*a)];
  for(let i=0;i<36;i++)for(let j=0;j<18;j++){
   const u=i/18-1,v=j/9-1,du=1/18,dv=1/9,q=(x,z,h=0)=>roofPt(u+du*x,v+dv*z,h);
   m.face(q(0,0),q(1,0),q(1,1),q(0,1),sand,wood);
   m.face(q(0,0,.49),q(0,1,.49),q(1,1,.49),q(1,0,.49),bone,stone);
   m.face(q(.48,0,-.02),q(.48,1,-.02),q(.48,1,-.286),q(.48,0,-.286),umber,wood);
   m.face(q(.535,0,-.02),q(.535,1,-.02),q(.535,1,-.286),q(.535,0,-.286),sand,wood);
   m.face(q(.48,0,-.286),q(.48,1,-.286),q(.535,1,-.286),q(.535,0,-.286),i%3===0?warm:bronze,i%3===0?lights:metal);
   m.face(q(.48,0,.502),q(.48,1,.502),q(.52,1,.502),q(.52,0,.502),bronze,metal);
   function edge(a,b,c,d){
    for(let [l,h,col,M] of [[-.19,-.12,bronze,metal],[-.12,-.073,warm,lights],[-.073,.43,ivory,stone],[.43,.534,gold,metal]])
     m.face(q(a,b,l),q(c,d,l),q(c,d,h),q(a,b,h),col,M)
   }
   if(i===0)edge(0,0,0,1);if(i===35)edge(1,0,1,1);
   if(j===0)edge(0,0,1,0);if(j===17)edge(0,1,1,1);
   rafters(q(.48,0),q(.48,1),q(.535,1),q(.535,0));
   saddleSkin(q(0,0,.49),q(0,1,.49),q(1,1,.49),q(1,0,.49))
  }
  for(let k of [-1,1])for(let j of [-1,1]){
   let u=10.6+9.8*k,v=-106.3+j*6.45;
   pier(m,u,2,v,3.19,.413);pot(d,u+.985*k,2,v,1.15);
   m.disc(u,5.048,v,.551,.312,graphite,metal,20);
   m.disc(u,5.243,v,.516,.092,champagne,metal,20);
   for(const s of [-1,1]){
    m.panel(u+s*.297,5.246,v,.106,.516,.578,champagne,metal);
    d.pole([u+s*.348,5.324,v],[u+s*.372,5.324,v],.047,graphite,metal,8)
   }
   for(let i=-2;i<=2;i++){
    const top=roofPt(k*.544+.075*i,j*(.651-.063*abs(i)));
    m.pole([u,4.94,v],top,.131,i%2?bronze:umber,i%2?metal:wood,10);
    m.pole([u,4.97,v+.157],top,.043,gold,metal,7)
   }
  }
  // Three continuous curved ties pick up the rafter ends at their real
  // underside. Light channels are recessed into the shadow face.
  for(let j of [-1,0,1])for(let k=0;k<36;k++){
   const u=k/18-1,v=.667*j,a=u+1/18;
   const A=roofPt(u,v-.014,-.28),B=roofPt(a,v-.014,-.28),C=roofPt(a,v+.014,-.28),D=roofPt(u,v+.014,-.28);
   ties(A,B,C,D);
   const below=p=>[p[0],p[1]-.315,p[2]];
   m.face(A,B,below(B),below(A),sand,wood);
   m.face(C,D,below(D),below(C),0xae916e,wood);
   m.face(below(A),below(B),below(C),below(D),0x877b6c,wood);
   if(j)d.pole(roofPt(u,v,-.608),roofPt(a,v,-.608),.018,warm,lights,6)
  }
  for(let k of [-1,1]){
   const u=10.5+k*16.41;
   rail(m,[u,-113.98],[u,-99.11],2,6.815,tint);
   fins(m,u+.305*k,2,-106.554,14.41,6.8,42,sand,PI/2,.385);
   for(let z of [-113.97,-99.14]){
    m.disc(u,8.773,z,.15,.093,bronze,metal);
    m.pole([u,8.77,z],roofPt(k*.881,z<-105?-.751:.751,.188),.105,bronze,metal)
   }
   mirror(m,10.5+k*12.67,2,-106.441,3.953,9.91,1.95);
   salon(d,10.5+8.071*k,2,-110.161,-k*PI/2,'潮汀 · 候船',k===1?mint:linen);
   for(let j of [-1,1])trough(d,10.5+k*(j<0?10.264:9.04),2,-106.55+10.81*j,j<0?6.186:7.216,.772);
   // Folded silver and amber petals swirl over each basin.
   const cx=10.5+k*12.67;
   for(let i=0;i<74;i++){
    const a=.217*i,r=1.237+sin(i*1.81)*.486,h=3.32+i*.072;
    const b=-.35+.72*i/74;
    const x=cx+r*cos(a),z=-106.4+2.39*sin(a),pt=(u,v,y)=>[x+u*cos(a)+v*sin(a),h+y,z-u*sin(a)+v*cos(a)];
    const A=pt(-.38,0,-.046),B=pt(.43,0,.064);
    for(let t of [-1,1])m.face(A,pt(-.15,t*.2,.199+t*b),pt(.19,t*.18,.149+t*b),B,i%5?gold:warm,i%5?metal:lights);
    if(i%3===0){
     m.pole([x,h,z],roofPt((x-10.57)/19.63,(z+106.6)/12.194,.23),.005,gold,metal,5);
     Skyline9.lamp(x,h,z,.396,.31,.73)
    }
   }
  }
  rim(m,10.5,2,-106.5,40,24.86,4.35,[[0,11.2,5.6],[2,11,4.66]]);
  portDesks103(g);portCafe103(g);portRoute103(g);supplyQuay103();
  // Stone borders, fine metal insets and a tide compass pull the path
  // from the gangway to the island through the middle of the hall.
  rounded(d,10.997,2.009,-106.774,4.642,.009,20.693,.794,0xb4bdb3,stone,7);
  for(let j=-1;j<=1;j+=2){
   d.panel(11+j*2.008,2.024,-106.71,.057,.009,19.707,gold,metal);
   d.panel(11+j*1.934,2.024,-106.71,.017,.009,19.72,ink,metal)
  }
  const atRose=(a,r)=>[11+sin(a)*r,2.037,-106.278+cos(a)*r];
  for(let j=0;j<32;j++){
   const a=j*TAU/32,b=(j+1)*TAU/32;
   d.face(atRose(a,1.316),atRose(a,1.364),atRose(b,1.364),atRose(b,1.316),j%2?gold:bronze,metal);
   if(j%4===0)d.face(atRose(a,1.262-.264*(j%8!==0)),atRose(a-.363,.26),atRose(a,.069),atRose(a+.363,.26),j%8===0?ink:gold,metal)
  }
  for(let x of [4.224,18.105])for(let k of [-1,0,1]){
   const u=x+1.214*k,z=-105.204,h=Skins10.underside(u,z,5.8,0,18);
   lamp(d,u,4.631+.167*abs(k),z,h,.371)
  }
  // Slender spreading lanterns mark the dock, without encroaching on the pier.
  for(let k of [-1,1]){
   const x=11+4.641*k,z=-117.306;
   rounded(m,x,2,z,3.774,.654,1.14,.561,bone,stone);
   fixed(x,2,z,3.775,.978,1.14);
   for(let i=-2;i<=2;i++)grove(m,x+i*.684,2.624,z,.861,11+i,i===0);
   for(let j of [-1,1]){
    const u=x+1.558*j;
    m.disc(u,3.356,z,.049,2.648,bronze,metal,14);
    lathe(m,u,4.18,z,[[.103,0],[.216,.314],[.143,.726],[.042,.783]],warm,lights,18);
    for(let p of [4.193,4.899])m.disc(u,p,z,.147,.077,gold,metal,16);
    Skyline9.lamp(u,4.616,z,.63,.13,.853)
   }
   for(let j=0;j<12;j++){
    const v=-117.829+j*.827;
    m.panel(11+k*1.775,2.018,v,.079,.017,.67,champagne,metal)
   }
  }
  action(4.224,2,-106.735,'礼宾 · 海岛与入住',()=>Trips.pick('潮汀 · 迎宾码头','在月牙湾下船，沿长廊前往餐厅。',[
   ['湾心酒店','前往湾心酒店大堂',()=>visit(id),true],['行李寄存','领取或寄存随身物品',()=>Life9.service('luggage')],
   ['旅客中心','查看岛上服务',()=>Life9.service('visitor')],['岛屿地图','查看步行路线',()=>showMap('L')]
  ]),2.7);
  action(18.11,2,-106.758,'潮汀 · 行李寄存',()=>Life9.service('luggage'));
  m.end();d.end()
 }
 // K   ·   a two-storey public arcade, sixteen private villas in the sky,
 // an observatory and the roof garden. North landings stay public.
 const levels10=Array.from({length:20},(_,i)=>i<2?[2,Y2][i]:i===19?roof:F+(i-2)*H);
 const front={x:-45,y:2,z:-64,yaw:0,pitch:.058};
 function stays(r){
  const h=Citizen.profile?.hotel;
  return !!r&&h?.id===id&&+h.room===r.n&&h.until>Citizen.now()
 }
 function roomHere(x=P.x,y=P.y,z=P.z){
  if(abs(x-X)>23||z<Z-7.15||z>Z+16.81||y<F-.04||y>=sky-.04)return null;
  const r=rooms[Math.floor((y-F+.04)/H)];
  if(!r||abs(x-X-r.shift)>r.W/2+.02||z>Z+r.D/2+.02)return null;
  return r
 }
 function allowedAt(x,y,z){const r=roomHere(x,y,z);return !r||stays(r)}
 function visit(hotel=id){if(hotel!==id)return false;return go(front.x,front.y,front.z,front.yaw,front.pitch)}
 function enterHotel(hotel,n=1){
  const r=hotel===id&&rooms[+n-1];
  if(!stays(r)){toast('请在湾心酒店前台领取对应的房卡。');return false}
  const p=r.arrival;return go(p.x,p.y,p.z,p.yaw,p.pitch)
 }
 function lift(){
  const mine=rooms.find(stays);
  const board=(to,allow)=>Lift10.ride({id:'crescent',title:'湾心酒店',levels:levels10,to,x:X+(P.x<X?-5:5),z:Z-9.16,yaw:PI,pitch:-.065,depth:1.779,half:1.034,clearance:9.712,allow});
  const buttons=levels10.map((y,i)=>{
   const r=rooms[i-2],label=['礼宾大堂与设计店','湾心画廊与餐厅连桥'][i]||r?.label||(i===18?'云端观景台':'风庭天台');
   const here=abs(P.y-y)<1.06;
   return [(i+1)+'F　'+label,here?'所在楼层':r?'公共候梯厅 · 套房凭卡入内':'搭乘观景电梯',()=>board(i+1),here]
  });
  if(mine)buttons.unshift(['房卡　'+mine.code,'乘梯到客房层，凭卡开门',()=>board(mine.n+2,()=>stays(mine)),true]);
  Trips.pick('湾心酒店 · 观景电梯','一楼办理入住，二楼可步行至湾顶餐厅。',buttons)
 }
 function roomMenu(r){
  if(!stays(r))return;
  Trips.pick(r.label,'房卡有效期间可使用套房设施。',[
   ['上床休息','恢复体力',()=>Life9.service('sleep'),true],
   [r.lit?'关闭房灯':'开启房灯','床头、照明灯槽与浴室',()=>{r.lit=!r.lit;toast(r.lit?'房灯已开':'房灯已关')}],
   [r.closed?'拉开窗帘':'合上窗帘','面向海湾的落地窗',()=>{r.closed=!r.closed;toast(r.closed?'合上窗帘':'拉开窗帘')}],
   ['沙发小憩','欣赏海湾',()=>sit(r.label,X+r.seat[0],r.y+1.308,Z+r.seat[1],r.seat[2])],
   ['返回大堂','入住与退房',()=>visit()],
   [salonHost(r).title(r),salonHost(r).desc(r),()=>salonHost(r).open(r)],
   ['双莓约会','看四处布景，或去天台一起观星',()=>MoonDate103.browse()],
   ['客房里的小秘密','向东推开玻璃门读岛志，西廊茶柜还藏着一只盒子。',()=>toast('西廊 · 走到茶柜靠墙一端，找一只黄铜包边的盒子。',5)]
  ])
 }
 // The side salons have their own sliding leaves. The fixed panels
 // provide a parking pocket. A card only operates this guest's floor.
 const pocketStart=s=>6.146-(6.146+(s>0?.15:1.19))/3;
 const pockets=new Map();
 function fitSalonDoor(v,r,s){
    const start=pocketStart(s),pitch=6.146-start,w=pitch-.064,middle=.5*(start+6.146);
    const x=s*11.731,y=r.y;
    if(!pockets.has(s)){
       const leaf=new T.Group(),m=model(leaf,false);
       leaf.name=s>0?'东窗 · 观景厅移门':'西窗 · 休闲厅移门';
       const z=w/2-.161;
       // The frame, door pull and satin indicator ride together on a
       // second rail on the outside of the fixed window.
       m.panel(0,1.564,0,.022,2.942,w-.104,0xd4e1df,glass);
       for(let k of [-1,1]){
         m.panel(0,1.568,k*(w/2-.027),.077,3.052,.054,0x504940,metal);
         m.panel(0,1.572+1.486*k,0,.072,.078,w-.076,bronze,metal);
         m.panel(k*.024,1.253,0,.006,.012,w-.11,0xb89f73,metal);
         for(let j of [-1,1])
           m.pole([k*.019,1.251+j*.254,z],[k*.071,1.251+j*.254,z],.017,bronze,metal);
         m.pole([k*.071,.961,z],[k*.071,1.54,z],.019,champagne,metal);
         for(let j=0;j<4;j++)m.panel(.018*k,1.249,(j-1.5)*.115,.004,.058,.042,0xe8ddb5,mat,0,[.72,0,0])
       }
       m.end();pockets.set(s,leaf)
    }
    const leaf=pockets.get(s).clone();v.add(leaf);leaf.position.set(x,0,middle);
    const plate=(bottom,top,width,radius,offset)=>{
       // Register the full sweep once, then narrow the active slab every
       // frame to the exact position of the visible sliding panel.
       const b=fixed(X+x,y+bottom,Z+middle-pitch*.5+offset,width,top-bottom,pitch+2*radius,0,'glass');
       b.d=radius;b.z=Z+middle+offset;return b
    };
    const pane=plate(.015,3.111,.078,w/2,0),pull=plate(.937,1.574,.189,.023,w/2-.161);
    const door={s,x:X+x,centre:Z+middle,pitch,w,leaf,pane,pull,slide:0,dwell:0};
    r.salonDoors.push(door)
 }
 function moveSalonDoors(r,mine,dt){
    for(const gate of r.salonDoors){
       if(!mine&&!gate.slide&&!gate.dwell)continue;
       const {x,centre,w,leaf,pitch,pane,pull,s}=gate;
       const senses=p=>p&&p.y>r.y-.38&&p.y<r.y+2.34&&abs(p.x-x)<2.12&&abs(p.z-centre)<pitch*.5+.84;
       const near=mine&&(senses(P)||senses(state.peer));
       gate.dwell=near?.54:Math.max(0,gate.dwell-dt);
       const u=gate.slide=clamp(gate.slide+(gate.dwell>0?dt/.47:-dt/.695),0,1);
       let amount=u*u*(3-2*u);
       const safe=p=>p&&abs(p.y-r.y)<2.34&&abs(p.x-x)<.55&&abs(p.z-centre)<pitch*.5+.37;
       if(mine&&(safe(P)||safe(state.peer)))gate.slide=amount=1;
       const dz=pitch*amount;
       pane.z=centre-dz;pull.z=pane.z+w*.5-.161;leaf.position.z=pane.z-Z;
       const shade=r.sideShade[s>0?1:0];
       shade.scale.x=.113+.889*r.sw.y*(1-amount)
    }
 }
 // Hinges are avoided on the narrow gallery. The lock is moved vertically
 // out of collision only after the sliding leaf has cleared the walking line.
 function doors(t,dt){
  const s=1-Math.exp(-13.7*dt),u=1-Math.exp(-6.4*dt);let expired=roomHere();
  for(const r of rooms){
   const mine=stays(r),open=mine&&abs(P.y-r.y)<1.95&&hypot(P.x-X,P.z-Z+7.18)<3.27;
   r.door.position.x+=((open?-2.145:0)-r.door.position.x)*s;
   if(!mine&&r.lock.top<r.y+.01&&P.y<r.y+3.07&&P.y+bodyHeight>r.y+.03&&hit(r.lock,P.x,P.z,bodyRadius))expired=r;
   r.lock.top=r.y+(mine&&r.door.position.x< -1.72?.001:3.06);
   if(!mine){r.closed=false;r.lit=true}
   r.sw.x+=((r.lit?1:0)-r.sw.x)*u;
   r.sw.y+=((r.closed?1:0)-r.sw.y)*u;
   r.lighting.visible=r.sw.x>.39;
   for(let p of r.curtains)p.scale.x=.113+.889*r.sw.y;
   moveSalonDoors(r,mine,dt)
  }
  if(expired&&!stays(expired)){
   if(!visit())go(X-5,2,Z-9,PI);
   toast('房卡使用已结束，欢迎回到湾心酒店大堂。')
  }
 }
 function elevator(m,y,h,n,core){
  for(let k of [-1,1]){
   const x=X+k*5,z=Z-11.617;
   rounded(core,x,y,z,4.42,h,1.039,.351,n>17?0xb39676:0x574d45,wood);
   fixed(x,y,z,4.42,h,1.04);
   for(let j of [-1,1]){
    core.panel(x+j*.529,y+1.497,z+.562,1.038,2.995,.087,bronze,metal);
    core.panel(x+j*1.073,y+1.499,z+.58,.041,2.998,.117,warm,lights);
    core.panel(x+j*.969,y+1.499,z+.609,.019,2.998,.017,gold,metal)
   }
   core.panel(x,y+3.129,z+.542,2.173,.213,.105,gold,metal);
   m.panel(x+1.391,y+1.37,z+.586,.237,.479,.101,bronze,metal);
   for(let k of [-1,1])m.panel(x+1.39,y+1.37+.08*k,z+.647,.108,.042,.014,warm,lights);
   sign(m,x,y+3.47,z+.566,'电梯　'+(n+1)+'F','O B S E R V A T I O N    L I F T',1.924);
   design.landing(m,x,y,z,h,n,k);
   action(x,y,z+1.843,'湾心 · 观景电梯',lift,2.73,()=>P.z>z+.53)
  }
 }
 // Shared suite furniture in local coordinates. Geometry and maps are reused,
 // while the lock, shades, lighting state and floor contacts remain per guest.
 // Bedding and clocks retain their native UVs in BayLinen103.
 const chambers=['海盐','月帐','双汀','白栀'],studios=['茶叙','藏书','对弈','写作'];
 const seaTextile=[0x386368,0x686780,0x91715f,0x668478];
 function sleepSet(style){
  const base=node(chambers[style]+' · 卧室'),m=model(base,false),x=-5.61,A=seaTextile[style],twin=style===2;
  const dark=style===3?0x948677:style===1?0x957f6a:0xab9480;
  rug(m,x,0,2.21,6.674,5.561,[0xb8aa98,0xc1b7b1,0xb3aca0,0xb3bcb2][style]);
  for(let k of [-1,1])for(let i=0;i<55;i++){
   const u=x-3.058+i*.112;
   m.panel(u,.016,2.21+k*2.619,.021,.001,.134,i%4===0?A:linen,fabric)
  }
  rounded(m,x,0,-.841,6.227,2.931,.426,.181,dark,wood);
  if(style===0){
   fins(m,x,.072,-.593,6.049,2.836,52,0xb7a08b);
   art(m,x,2.23,-.453,1.943);
   for(let i=-5;i<=5;i++)m.panel(x+i*.432,.87,-.267,.422,1.281,.094,A,fabric,.043)
  }else if(style===1){
   // An open four-poster with knurled sockets and a sheer draped canopy.
   for(let k of [-1,1])for(let j of [-1,1]){
    const u=x+k*1.613,v=1.229+j*1.451;
    m.disc(u,1.586,v,.041,3.172,dark,wood,12);
    for(let y of [.164,2.931])m.disc(u,y,v,.052,.148,champagne,metal,12);
    m.pole([u,3.132,v],[x-k*1.613,3.132,v],.043,dark,wood,8);
    m.pole([u,3.132,v],[u,3.132,1.229-j*1.451],.041,dark,wood,8)
   }
   for(let j=0;j<16;j++){
    const p=(i,z)=>[x+(i-8)*.21,3.212-.281*sin(PI*i/16)+.022*cos(i),z];
    m.face(p(j,-.304),p(j,1.469),p(j+1,1.469),p(j+1,-.304),linen,fabric)
   }
   for(let k of [-1,1])art(m,x+.929*k,2.215,-.567,1.713,0,k===1?1:2)
  }else if(style===2){
   for(let k of [-1,1]){
    rounded(m,x+k*1.042,.088,-.557,1.911,2.672,.28,.094,0xad9883,wood);
    art(m,x+k*1.042,2.145,-.354,1.58,0,k===1?2:1)
   }
  }else{
   fins(m,x,0,-.612,6.043,2.929,37,dark,0,.224);
   m.pole([x,2.176,-.441],[x,2.176,-.393],.682,A,mat,46);
   m.hoop(x,2.176,-.341,.702,.017,champagne,metal,'z',48);
   for(let j=0;j<24;j++){
    const u=j*.09-.879;
    m.pipe([[x-.532,2.009+u*.19,-.317],[x-.082,1.967+u*.223,-.315],[x+.43,2.315+u*.235,-.314]],.005,linen,mat,4,8)
   }
  }
  const cover=(cx,w)=>{
   m.panel(cx,.832,-.403,w+.234,1.384,.26,style===0?0x567571:A,fabric,.11);
   rounded(m,cx,.023,1.157,w-.18,.153,2.64,.111,onyx,wood);
   m.panel(cx,.284,1.157,w,.37,2.924,dark,wood,.124);
   m.panel(cx,.538,1.171,w-.08,.294,2.819,ivory,fabric,.142);
   // Keep the tucked pad under the duvet. The three rows of pillows
   // bear on this pad and the exposed fitted sheet at the head.
   m.panel(cx,.742,1.58,w-.136,.161,1.88,0xf2ede2,fabric,.078);
  };
  if(twin){
   for(let k of [-1,1]){
    cover(x+k*.922,1.417);
    rounded(m,x+k*.922,.137,3.465,1.167,.05,.602,.112,dark,wood);
    for(let u of [-1,1])for(let z of [-1,1])
     m.disc(x+k*.922+u*.461,.078,3.465+z*.211,.046,.138,bronze,metal,12)
   }
  }else{
   cover(x,3.012);
   m.panel(x,.149,3.519,2.726,.073,.68,dark,wood,.03);
   for(let k of [-1,1])m.panel(x+k*1.016,.097,3.52,.08,.191,.526,bronze,metal,.019);
   m.panel(x+.643,.5645,3.504,.684,.041,.431,dark,wood,.018);
   for(let k of [-1,1])Haven.cup(m,x+.643+.161*k,.585,3.504+.046*k,ivory)
  }
  for(let k of [-1,1]){
   const u=x+k*(twin?2.316:2.174);
   rounded(m,u,.003,.255,.748,.182,.698,.121,bronze,metal);
   rounded(m,u,.156,.255,.924,.491,.803,.125,0xc1aa92,wood);
   rounded(m,u,.658,.255,.956,.066,.836,.147,ivory,stone);
   m.panel(u,.493,.665,.273,.024,.048,bronze,metal);
   for(let j=0;j<9;j++)m.panel(u-.32+j*.08,.393,.657,.016,.416,.018,dark,wood);
   // The right cabinet carries the porcelain sprig and moving clock.
   if(k<0){
    Haven.book(m,u,.691,.231,.314,.216,ink,.083);
    Haven.book(m,u,.74,.236,.362,.262,ivory,-.065);
    m.disc(u+.182,.710,.489,.088,.038,bronze,metal,16);
    m.disc(u+.182,.8045,.489,.076,.151,linen,mat,18)
   }
  }
  return m.end()
 }
 function studio(s){
  const base=node(studios[s]+' · 起居'),m=model(base,false),A=seaTextile[s];
  m.bayCushions=[];
  const contact=[],ob=(x,z,w,h,d)=>contact.push([x,z,w,h,d]);
  rug(m,5.765,0,3.451,6.935,4.873,[0x819e99,0xb5a699,0xa4a5a7,0xa4afa0][s]);
  for(let j=0;j<4;j++)for(let k of [-1,1])m.panel(5.765,.016,3.451+k*(1.916+j*.061),6.677,.001,.019,j%2?linen:A,fabric);
  const main=s===1?5.18:1.686;
  couch(m,5.61,0,main,4.014,linen,s===1?PI:0,false,A);ob(5.61,main,4.014,1.027,1.13);
  let pos=[5.1,main,s===1?0:PI],spot=[4.03,s===1?4.234:2.652];
  if(s===0||s===1){
   const z=s===0?3.633:3.17;
   rounded(m,5.69,.028,z,1.617,.23,.88,.399,0x585349,wood);
   rounded(m,5.69,.261,z,1.973,.148,1.134,.567,0xe0d7c6,stone);
   ob(5.69,z,1.86,.604,1.042);
   couch(m,8.672,0,3.11,1.766,tea,-PI/2,false);ob(8.672,3.11,1.16,1.053,1.766)
  }
  if(s===1){
   // Wall-to-wall bookcase, with horizontal folios and a back-lit niche.
   m.panel(7.962,1.683,-.199,4.224,3.361,.156,umber,wood);
   for(let j=0;j<6;j++){
    const h=.223+.511*j;
    m.panel(7.962,h,.052,4.224,.064,.512,0x796550,wood);
    for(let i=0;i<23;i++){
     const hue=[0x7e5942,ink,0x4e6361,0xc5ac8e,bone,0xa87a6a][(j*7+i)%6];
     const x=6.068+i*.169,d=.234+.163*hash(i,j);
     if((j===2||j===3)&&abs(i-11)<4)continue;
     m.panel(x,h+.033+d/2,.038,.142,d,.338,hue,mat);
     m.panel(x,h+.139,.213,.109,.019,.017,gold,metal)
    }
   }
   ob(7.962,.046,4.25,3.377,.596)
  }
  if(s===2){
   ob(5.797,3.727,1.614,.638,1.214);
   for(let k of [-1,1]){
    const x=5.797+k*2.421;
    couch(m,x,0,3.944,1.315,A,-k*PI/2,false);ob(x,3.944,1.106,.998,1.339)
   }
  }
  if(s===3){
   // Keep the return of the writing desk clear of the east sliding door.
   const x=8.037,z=4.355;
   for(let k of [-1,1])m.panel(x+k*.937,.415,z,.098,.832,.813,umber,wood);
   rounded(m,x,.805,z,2.682,.117,1.084,.12,sand,wood);
   ob(x,z,2.693,.93,1.089);couch(m,x,0,3.241,1.245,mint,0,false);ob(x,3.241,1.24,.97,1.131);
   teaTable(m,4.66,0,3.832,false);ob(4.66,3.832,1.28,.543,1.28)
  }
  return {mesh:m.end(),contact,pos,spot,pads:m.bayCushions}
 }
 // Shared planar vanity reflection. The reflected eye uses a shifted
 // frustum whose near rectangle is exactly the plane of the two mirrors.
 const reflectTarget=new T.WebGLRenderTarget(576,224,{depthBuffer:true});
 const vanity=new T.ShaderMaterial({
  uniforms:{image10:{value:reflectTarget.texture},shine10:{value:0}},
  vertexShader:`varying vec2 st;void main(){
   st=vec2((7.337-position.x)/4.624,(position.y-1.34)/1.8);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`uniform sampler2D image10;uniform float shine10;varying vec2 st;
   void main(){
    vec3 base=vec3(.144,.231,.245);
    vec3 col=texture2D(image10,clamp(st,.001,.999)).rgb;
    // The room already used the island's display transform. Applying
    // it a second time washes the cabinet and the viewer to chalk.
    gl_FragColor=vec4(mix(vec3(.336,.426,.445),col*vec3(.873,.938,.953)+vec3(.025,.033,.037),shine10),1.);
   }`
 });
 let warmVanity;
 function reflectBath(detail){
  const view=new T.PerspectiveCamera(),roomScene=new T.Scene(),copy=new T.Group();
  const ambient=new T.HemisphereLight(0xe6f5ff,0xb6a79a,1.7),beam=new T.DirectionalLight(0xffebce,1.12);
  beam.position.set(4,8,5);roomScene.add(ambient,beam,copy);roomScene.background=new T.Color(0xafd1dc);
  const pos=new V(),dir=new V();
  let old=null,frame=-100,dusk=-1,bay45=false,orientation45=0,appearance45='';
  const west=CrescentJoinery45.vanity45;
  // Floor plate, wall and ceiling belong to the shared tower shell. Give
  // the reflected copy their actual room-side planes, never open sky.
  const casing=node('换衣镜 · 房间内表面',roomScene),mirrorRoom=model(casing,false);
  mirrorRoom.panel(0,-.044,0,23.477,.08,14.579,0xded8cb,stone);
  mirrorRoom.panel(0,soffit+.028,0,23.477,.06,14.579,0xf3e8d9,stone);
  mirrorRoom.panel(0,soffit/2,-7.223,23.477,soffit,.205,0xd5cbbc,stone);
  mirrorRoom.panel(-11.49,soffit/2,-4.085,.13,soffit,6.111,0xdbd3c5,stone);
  mirrorRoom.end();
  // No fog or sun shadow in this pass. The main island's shader keys
  // therefore cannot warm the reflection, even with the same model.
  warmVanity=()=>{
     const reps=new T.Group(),seen=new Set();
     reps.traverse=visit=>{
        const sample=o=>{
           if(!o.isMesh||!o.material||o.material===west.pane||o.material===vanity)return;
           const g=o.geometry,m=o.material;
           // Mesh groups with several materials must be compiled together.
           if(!Array.isArray(m)){
              const key=[m.id,+!!o.isSkinnedMesh,+!!o.isInstancedMesh,+!!o.instanceColor,
                 g.attributes.color?.itemSize,g.morphAttributes.position?.length,+!!g.attributes.tangent].join('/');
              if(seen.has(key))return;
              seen.add(key)
           }
           visit(o)
        };
        casing.traverse(sample);
        detail[2][0].traverse(sample);
        for(const actor of partnerModels)actor.root.traverse(sample)
     };
     const previous=ren.getRenderTarget();
     try{
        ren.setRenderTarget(west.target);
        ren.compile(reps,view,roomScene)
     }finally{ren.setRenderTarget(previous)}
  };
  detailCallbacks.push((camera,q,always)=>{
   const p=camera.position,r=roomHere(p.x,p.y-.931,p.z);
   vanity.uniforms.shine10.value=west.knob.value=0;
   if(!r||p.x>X+11.824||p.z>Z+2.061||p.z<Z-6.123)return;
   const isWest=p.x<X-.846;
   camera.getWorldDirection(dir);
   if(isWest){
      if(!stays(r)||p.x<X-11.67||p.z>Z+west.z-.17||dir.z<-.674)return
   }else if(dir.z>.71)return;
   const dim=nightMix.value,now=state.time;
   if(r!==old){
    copy.clear();copy.add(detail[r.n-1][0].clone());old=r;copy.children[0].visible=true;frame=-100
   }
   (isWest?west.knob:vanity.uniforms.shine10).value=.971;
   const gap=isWest?(q===0?.119:q===1?.067:.044):q===0?.23:q===1?.106:.061;
   const look=partnerModels[state.seat],stamp=look.type+'_'+(Citizen.profile?.wear||'');
   if(!always&&bay45===isWest&&abs(dusk-dim)<.039&&now>frame&&now-frame<gap&&
      (!isWest||stamp===appearance45&&abs(P.yaw-orientation45)<.077)&&
      pos.distanceToSquared(p)<(isWest?.008:.136))return;
   const x=p.x-X,y=p.y-r.y,z0=Z+(isWest?west.z:-6.296),d=abs(p.z-z0);
   view.position.set(p.x,p.y,2*z0-p.z);view.rotation.set(0,isWest?0:PI,0);
   if(isWest){
      view.projectionMatrix.makePerspective(west.x-west.w/2-x,west.x+west.w/2-x,
         west.y+west.h/2-y,west.y-west.h/2-y,d,47)
   }else view.projectionMatrix.makePerspective(x-7.337,x-2.713,3.14-y,1.34-y,d,47);
   view.projectionMatrixInverse.copy(view.projectionMatrix).invert();view.updateMatrixWorld();
   ambient.intensity=1.762-1.387*dim;beam.intensity=1.-.832*dim;
   casing.position.set(X,r.y,Z);casing.visible=isWest;
   roomScene.background.set(0xadd3dd).multiplyScalar(.82-.744*dim);
   copy.children[0].children[0].children[0].visible=r.lighting.visible;
   const previous=ren.getRenderTarget(),shadow=ren.shadowMap.needsUpdate;
   const self=look.root,showing=self.visible,kept=roomScene.children.length;
   vanity.visible=west.pane.visible=false;ren.shadowMap.needsUpdate=false;
   const drawSelf=isWest&&roomHere()===r&&!state.travel&&!state.ride&&!state.boat;
   const back=drawSelf&&!showing?[self.position.clone(),self.quaternion.clone()]:null;
   try{
      if(drawSelf){
         if(!showing){
            self.position.set(P.x,P.y,P.z);self.rotation.set(0,PI-P.yaw,0,'YXZ');
            self.visible=true;look.pose(now,state.speed,state.wave>performance.now(),'',P.pitch)
         }
         // Both scenes have identity world frames. Borrow live skinned
         // meshes for this pass only, without reparenting or cloning bones.
         roomScene.children.push(self);
         const peer=partnerModels[1-state.seat].root;
         if(state.joined&&peer.visible&&abs(peer.position.y-r.y)<1.9&&
              roomHere(peer.position.x,r.y,peer.position.z)===r)roomScene.children.push(peer)
      }
      ren.setRenderTarget(isWest?west.target:reflectTarget);
      ren.clear();ren.render(roomScene,view)
   }finally{
      roomScene.children.length=kept;
      if(back){self.visible=false;self.position.copy(back[0]);self.quaternion.copy(back[1]);self.updateMatrixWorld(true)}
      ren.setRenderTarget(previous);ren.shadowMap.needsUpdate=shadow;
      vanity.visible=west.pane.visible=true
   }
   frame=now;dusk=dim;pos.copy(p);bay45=isWest;orientation45=P.yaw;appearance45=stamp
  })
 }
 function towel(m,x,y,z,w,c){
  // A folded edge and an embroidered stripe follow the arch over the rail.
  const pt=(t,k)=>[x+w*k,y+.096*sin(t*PI),z-.072*cos(t*PI)+.014*sin(16*k)];
  for(let j=0;j<16;j++){
   const a=j/16-.5,b=a+.0625;
   for(let i=0;i<9;i++)m.face(pt(i/9,a),pt(i/9,b),pt((i+1)/9,b),pt((i+1)/9,a),c,fabric);
   const q=(k,h)=>[x+k*w,y-h,z+.075+.017*sin(16*k+1.4*h)+.024*h];
   for(let i=0;i<8;i++)m.face(q(a,i*.087),q(b,i*.087),q(b,(i+1)*.087),q(a,(i+1)*.087),c,fabric);
   for(let h of [.577,.615,.633])m.face(q(a,h).map((v,k)=>v+(k===2?.005:0)),q(b,h).map((v,k)=>v+(k===2?.005:0)),q(b,h+.012).map((v,k)=>v+(k===2?.005:0)),q(a,h+.012).map((v,k)=>v+(k===2?.005:0)),0x99886c,fabric)
  }
 }
 function bathGallery(m,l){
  // Backlit fluted stone at the eastern end of the freestanding tub.
  rounded(m,10.924,.061,-2.545,.259,3.345,3.037,.113,0x394849,stone);
  for(let j=-11;j<=11;j++){
   const z=-2.545+j*.119;
   m.panel(10.751,1.736,z,.104,3.318,.076,j%2?0x546760:0x637970,stone);
   if(abs(j)===10||abs(j)===9)l.panel(10.684,1.746,z,.024,3.216,.018,warm,lights)
  }
  m.pole([10.583,2.242,-2.545],[10.689,2.242,-2.545],.779,0xb39d7e,metal,48);
  m.pole([10.553,2.242,-2.545],[10.587,2.242,-2.545],.728,0xddddcc,stone,48);
  for(let k=0;k<13;k++){
   const a=k*.365+.471,r=.356+.219*sin(3*a);
   m.pipe([[10.517,1.694,-2.543],[10.518,2.186+.031*k,-2.644-.09*sin(a)],[10.514,2.344+r*cos(a),-2.54+r*sin(a)]],.0087,0x586158,metal,5,9);
   const y=2.344+r*cos(a),z=-2.54+r*sin(a);
   m.bulb(10.52,y,z,.012,.114,.034,k%2?bronze:tea,metal,[a,0,0])
  }
  for(let k of [-1,1]){
   m.panel(10.497,.171,-2.538+1.246*k,.44,.239,.579,0x505452,stone,.082);
   leaves(m,10.47,.277,-2.538+1.246*k,.547,19,true)
  }
  // Split shower screen, shower controls and ceiling roses.
  for(let j of [-1,1]){
   const x=9.642+.223*j;
   m.pole([x,1.228,-6.31],[x,1.228,-6.159],.075,champagne,metal,24);
   m.pole([x,1.232,-6.161],[x+.089*j,1.311,-6.129],.016,0xdadfd8,metal,7)
  }
  m.panel(7.968,1.687,-4.138,.061,3.363,.037,champagne,metal);
  m.pole([7.861,1.117,-4.419],[7.861,1.671,-4.419],.028,champagne,metal);
  for(let h of [1.117,1.671])m.pole([7.85,h,-4.419],[8.027,h,-4.419],.019,champagne,metal,9);
  m.pipe([[8.724,1.567,-6.296],[8.701,.731,-5.962],[8.766,.673,-5.914],[8.817,1.23,-6.019],[8.803,1.838,-6.238]],.014,champagne,metal,6);
  m.pole([8.803,1.74,-6.238],[8.836,2.124,-6.196],.036,0xc0b39e,metal);
  m.pole([8.836,2.111,-6.215],[8.836,2.131,-6.147],.089,0xb3bec0,metal,18);
  for(let j=0;j<24;j++)m.disc(9.642+.192*sin(j*TAU/24),3.038,-5.124+.192*cos(j*TAU/24),.009,.017,onyx,mat,6);
  // Towel rails are outside the spray; the bath caddy rests on both lips.
  for(let k of [-1,1]){
   const x=4.96+k*1.221;
   m.pole([x-.524,.816,-5.407],[x+.524,.816,-5.407],.019,champagne,metal,10);
   for(let j of [-1,1])m.pole([x+.469*j,.816,-5.407],[x+.469*j,.816,-5.529],.019,champagne,metal,10);
   towel(m,x,.809,-5.403,.667,k===1?linen:ivory)
  }
  for(let i=0;i<9;i++)m.panel(9.413+.067*i,.817,-2.537,.053,.042,1.929,0x987459,wood);
  for(let j of [-1,1])m.panel(9.691,.799,-2.538+.742*j,.634,.031,.071,champagne,metal);
  Haven.cup(m,9.618,.838,-2.121,ivory);
  for(let j=0;j<3;j++){
   const x=9.568+.113*j,z=-2.893,h=.106+.047*j;
   m.disc(x,.84+h*.5,z,.049,h,bone,stone,14);
   m.disc(x,.84+h,z,.044,.009,warm,mat,12);
   l.bulb(x,.872+h,z,.011,.029,.01,warm,lights)
  }
  // Reed diffuser and decanters, with cap knurling and porcelain labels.
  for(let k of [-1,1]){
   const x=5.03+k*1.297;
   for(let j of [-1,1]){
    m.disc(x+j*.229,1.076,-6.319,.067,.076,champagne,metal,18);
    m.pole([x+j*.229,1.108,-6.319],[x+j*.311,1.119,-6.273],.013,bronze,metal,8)
   }
   m.disc(x,1.102,-6.342,.055,.126,champagne,metal,24);
   m.disc(x,1.153,-6.342,.057,.023,bronze,metal,24);
   m.panel(x,1.126,-6.374,.139,.087,.087,champagne,metal,.021);
   m.disc(x,1.326,-6.113,.039,.055,0xa89a84,metal,20);
   m.disc(x,1.085,-5.945,.047,.027,champagne,metal,24)
  }
  for(let x of [3.195,6.93])for(let j=-1;j<=1;j++){
   m.disc(x+.117*j,1.144,-5.956,.0499,.061,linen,fabric,18);
   m.disc(x+.117*j,1.219,-5.956,.052,.011,gold,metal,18)
  }

  for(let j=0;j<9;j++)m.panel(5.37,.063,-4.492+.114*j,3.942,.021,.096,0xab997e,wood,0,[0,0,0])
 }
  // The service void absorbs the difference between the surveyed floor pitch
 // and the human-scale suite ceiling. Shared joinery remains attached to the
 // room node so it also appears at the correct height in the vanity mirror.
 function joinery(m,l){
  m.panel(0,soffit+.326,0,23.08,.652,14.46,0xebe9e4,mat);
  // A stepped shadow gap above the curtain tracks. The emitter is screened
  // by a 55 mm return, leaving a reflected wash on the inner soffit.
  for(const k of [-1,1]){
   const x=k*5.528;
   m.panel(x,soffit-.041,6.696,10.894,.082,.451,shell10,stone);
   m.panel(x,soffit-.081,6.505,10.883,.061,.069,ivory,stone);
   m.panel(x,soffit-.084,6.764,10.899,.009,.038,graphite,metal);
   l.panel(x,soffit-.057,6.445,10.779,.022,.048,warm,lights);
   m.panel(k*10.922,soffit-.041,0,.461,.082,13.071,ivory,stone);
   m.panel(k*10.726,soffit-.081,0,.066,.061,13.056,shell10,stone);
   l.panel(k*10.671,soffit-.063,0,.042,.021,12.988,warm,lights);
   m.panel(k*11.194,soffit-.034,2.954,.059,.054,7.29,graphite,metal);
   m.panel(k*5.583,soffit-.034,6.939,10.839,.054,.059,graphite,metal);
   for(let j=-3;j<=3;j++){
    m.disc(j*2.713,soffit-.023,k*5.486,.097,.041,graphite,metal,12);
    l.disc(j*2.713,soffit-.047,k*5.486,.061,.015,warm,lights,12)
   }
   const right=k>0;
   // The bath/wardrobe side of the return is solid. The desk and lounge
   // see the bay through the forward leaves of the side window.
   const sideEnd=right?-.15:-1.19;
   const backLength=sideEnd+7.082;
   m.panel(k*11.566,soffit/2,-7.082+backLength/2,.392,soffit,backLength,k<0?0xdac9ac:ivory,k<0?design.shell:stone);
   m.panel(k*11.354,.058,-7.082+backLength/2,.034,.094,backLength,0xad9d8a,wood);
   m.panel(k*11.343,.113,-7.082+backLength/2,.016,.012,backLength,graphite,metal);
   m.panel(k*6.336,.057,-7.042,10.43,.094,.056,0xae9a82,wood);
   m.panel(k*6.334,.111,-7.029,10.43,.012,.061,graphite,metal);
   if(k>0)for(const v of [-1,1]){
    m.panel(1.584+.13*v,.102,-4.032,.035,.094,5.75,0x958f84,stone);
    m.panel(8.481,.084,-.582+v*.118,5.803,.091,.051,0x938979,stone)
   }
   // Local coordinates: 0.08 m outer extrusion, 0.06 m inner sash.
   // Glazing stops at 1.429 m on each side of the operating opening.
   function unit(a,b,side,n){
    const len=b-a,low=.091,top=3.12,h=top-low,face=side?11.58:7.28;
    function at(u,d){return side?[k*(face+d),u]:[k*u,face+d]}
    function part(u,y,d,W,H,D,col,M){
     const [x,z]=at(u,d);
     m.panel(x,y,z,side?D:W,H,side?W:D,col,M)
    }
    const mid=(a+b)/2,shoe=side?pocketStart(k):b;
    part((a+shoe)/2,.052,.016,shoe-a,.095,.182,graphite,metal);
    if(side){
      part(shoe,.012,.128,(b-shoe)*2,.024,.142,graphite,metal);
      part(shoe,.027,.133,(b-shoe)*2,.007,.045,champagne,metal);
      part(shoe,3.151,.113,(b-shoe)*2,.119,.201,bronze,metal)
    }
    part(mid,top+.043,.024,len,.086,.186,graphite,metal);
    part(mid,(top+.087+soffit)/2,.026,len,soffit-top-.087,.269,ivory,stone);
    for(const d of [-.051,.051])part((a+shoe)/2,.102,d,shoe-a,.014,.025,champagne,metal);
    for(let i=0;i<=n;i++){
     const u=lerp(a,b,i/n);
     part(u,low+h/2,.012,.08,h,.156,graphite,metal);
     part(u,low+h/2,.096,.049,h,.029,champagne,metal);
     if(i===n)break;
     if(side&&i===n-1)continue;
     const w=len/n-.079,c=u+len/(2*n);
     for(const j of [-1,1]){
      part(c+j*(w-.06)/2,low+h/2,-.021,.06,h-.004,.083,0x6a6d69,metal);
      part(c,low+h/2+j*(h-.06)/2,-.021,w-.116,.06,.083,0x6a6d69,metal)
     }
     let p=at(c-w/2+.059,-.017),q=at(c+w/2-.059,-.017);
     if((side&&k<0)||(!side&&k>0))[p,q]=[q,p];
     m.face([p[0],low+.052,p[1]],[p[0],top-.052,p[1]],[q[0],top-.052,q[1]],[q[0],low+.052,q[1]],0xb7cfe4,suiteWindow);
    }
    if(!side){
     part(a+.185,1.168,-.143,.036,.533,.041,champagne,metal);
     for(const j of [-1,1])part(a+.185,1.168+j*.249,-.107,.036,.039,.104,champagne,metal)
    }
   }
   unit(1.429,10.375,false,4);unit(sideEnd,6.146,true,3);
   m.panel(k*10.984,soffit/2,7.29,1.229,soffit,.411,ivory,stone);
   m.panel(k*11.56,soffit/2,6.754,.411,soffit,1.217,ivory,stone);
   m.panel(k*10.954,.054,7.067,1.175,.09,.045,0x958675,wood);
   m.panel(k*11.337,.054,6.654,.038,.09,.926,0x958675,wood);
   m.panel(k*1.429,1.55,7.264,.153,3.095,.226,graphite,metal)
  }
  m.panel(0,3.255,7.279,2.87,.314,.237,graphite,metal);
  for(const u of [-1,0,1])m.panel(0,.015,7.28+u*.048,2.794,.018,.022,champagne,metal);
  // A small ceiling tray over the bed leaves the canopy clear by 9 cm.
  m.panel(-5.61,3.381,1.214,6.326,.062,4.862,0xe3dfd6,mat);
  for(const k of [-1,1]){
   m.panel(-5.61+k*3.193,3.347,1.214,.073,.129,4.943,ivory,stone);
   m.panel(-5.61,3.347,1.214+k*2.465,6.453,.129,.073,ivory,stone);
   l.panel(-5.61+k*3.134,3.337,1.214,.043,.025,4.774,warm,lights);
   l.panel(-5.61,3.337,1.214+k*2.401,6.282,.025,.04,warm,lights);
  }
  for(const k of [-1,1])m.panel(-5.61+k*3.043,3.342,1.214,.073,.017,4.783,champagne,metal)
 }
 function interior(){
  const parent=node('湾心 · 套房'),m=model(parent,false);
  const light=node('灯槽与晨光',parent),l=model(light,false);
  for(let k of [-1,1])lamp(l,-5.61+k*2.217,1.587,.149,3.35,.285,m);
  // Each fixture stays behind the plinth, clear of the twin-bed gap.
  for(const k of [-1,1])rounded(l,-5.61+k*.901,.097,1.157,1.021,.037,2.536,.131,warm,lights);
  l.panel(-5.61,1.562,-.379,3.214,.047,.06,warm,lights);
  for(let x of [-10.7,10.7])pot(m,x,0,5.843,.918,false);
  // Teak wardrobe with inset rails, hangers and folded towels.
  rounded(m,-6.315,0,-6.431,8.273,3.337,1.041,.142,umber,wood);
  for(let i=0;i<4;i++){
   const x=-9.299+1.984*i;
   m.panel(x,1.814,-5.89,1.913,2.87,.055,onyx,mat);
   m.panel(x,.437,-5.661,1.893,.615,.57,sand,wood,.041);
   m.panel(x,.48,-5.342,.514,.043,.066,gold,metal);
   m.pole([x-.953,2.787,-5.678],[x+.953,2.787,-5.678],.021,bronze,metal,7);
   if(i===1)for(let j=-2;j<=2;j++){
    const a=x+j*.311;
    m.pole([a,2.801,-5.678],[a,2.577,-5.678],.014,gold,metal,6);
    for(let k of [-1,1])m.pole([a,2.577,-5.678],[a,2.396,-5.678+.272*k],.031,sand,wood,6)
   }
   if(i>=2)for(let j=0;j<3;j++)m.panel(x+.543,.81+.124*j,-5.597,.612,.117,.384,j===1?mint:ivory,fabric,.057);
   l.panel(x,3.238,-5.792,1.858,.04,.063,warm,lights)
  }
  bathGallery(m,l);
  // Stone bath, bronze mixer, a linen-glass shower and twin basins.
  rounded(m,6.378,.019,-3.976,9.764,.041,6.021,.212,bone,stone);
  rounded(m,6.294,0,-6.738,9.978,soffit,.524,.18,sand,stone);
  m.panel(4.998,.723,-5.989,5.233,.475,1.008,umber,wood,.094);
  m.panel(4.998,.968,-5.989,5.313,.121,1.057,ivory,stone,.059);
  for(let x of [3.723,6.327]){
   m.panel(x,2.238,-6.423,2.116,1.94,.129,bronze,metal,.062);
   m.panel(x,2.238,-6.349,2.017,1.835,.057,0x94aeb1,metal);
   m.face([x-.945,1.34,-6.296],[x+.945,1.34,-6.296],[x+.945,3.14,-6.296],[x-.945,3.14,-6.296],ivory,vanity);
   for(let k of [-1,1])l.panel(x+k*.954,2.248,-6.314,.043,1.688,.018,warm,lights);
   lathe(m,x,1.032,-5.967,[[.18,0],[.365,.154],[.321,.17],[.248,.053],[0,.036]],ivory,stone,28,1.25,1);
   m.pipe([[x,1.037,-6.36],[x,1.426,-6.36],[x,1.436,-6.135],[x,1.312,-6.112]],.025,bronze,metal)
  }
  vase(m,5,1.034,-5.928);
  m.panel(7.954,1.689,-5.296,.052,3.366,2.328,mint,glass);
  m.disc(9.642,3.076,-5.124,.25,.069,bronze,metal,18);
  m.pole([9.642,3.159,-5.124],[9.642,3.159,-6.47],.025,gold,metal);
  m.panel(9.642,1.27,-6.351,.253,.352,.218,bronze,metal,.038);
  lathe(m,8.953,.084,-2.53,[[.531,0],[.682,.095],[.856,.597],[.827,.691],[.742,.708],[.678,.504],[.502,.084],[0,.084]],ivory,stone,44,1.718,1);
  const bath=Array.from({length:42},(_,i)=>[8.953+1.194*cos(i*TAU/42),-2.53+.703*sin(i*TAU/42)]);
  cap(m,bath,8.953,.649,-2.53,mint,ripple);
  for(let y of [.122,.164,.824,.996])m.disc(7.224,y,-2.52,y<.3?.119:.053,.039,champagne,metal,18);
  m.disc(7.223,.849,-2.596,.051,.081,champagne,metal,18);
  m.pole([7.224,.853,-2.592],[7.207,1.021,-2.658],.019,bronze,metal);
  m.disc(7.76,.947,-2.52,.056,.057,champagne,metal,18);
  for(let i=0;i<2;i++){
   m.hoop(7.218,.796+i*.043,-2.52,.045,.007,0xd8d8ca,metal,'y',18);
  }
  m.pipe([[7.224,.074,-2.52],[7.224,1.061,-2.52],[7.76,1.03,-2.52],[7.76,.939,-2.52]],.042,gold,metal);
  m.panel(8.481,soffit/2,-.583,5.831,soffit,.165,mint,tint);
  fins(m,8.481,.041,-.478,5.822,3.347,23,sand,0,.116);
  m.panel(3.191,soffit/2,-.583,1.643,soffit,.212,bone,stone);
  m.panel(1.584,soffit/2,-4.011,.227,soffit,5.831,bone,stone);
  art(m,3.197,1.927,-.453,1.29,0,2);
  // Hand towels, bath bench, soap trays and a screened WC.
  rounded(m,2.686,.041,-3.852,1.054,1.209,.261,.071,ivory,stone);
  m.panel(2.7,1.193,-3.697,.17,.071,.018,gold,metal);
  lathe(m,2.706,.079,-3.26,[[.21,0],[.189,.233],[.264,.371],[.242,.403],[.174,.395],[0,.32]],ivory,stone,24,.94,1.33);
  m.panel(2.702,.511,-3.26,.493,.061,.687,ivory,mat,.03);
  fins(m,2.75,.042,-3.986,2.135,2.613,16,sand);
  rounded(m,6.534,.063,-1.393,1.554,.427,.731,.127,umber,wood);
  for(let j=0;j<3;j++){
   m.panel(6.698,.545+j*.107,-1.39,.739,.111,.423,j===2?linen:ivory,fabric,.051);
   for(let k of [-1,1])m.panel(6.698+k*.241,.602+j*.107,-1.39,.011,.006,.334,bronze,fabric);
   m.panel(6.698,.543+j*.107,-1.603,.587,.006,.012,0xb8b09e,fabric)
  }
  for(let x of [3.195,6.93]){
   rounded(m,x,1.039,-5.943,.426,.041,.239,.047,bronze,metal);
   for(let k=0;k<3;k++){
    m.disc(x+.117*(k-1),1.149,-5.956,.049,.153,k===1?clay:ink,mat,12);
    m.disc(x+.117*(k-1),1.253,-5.956,.039,.051,gold,metal,10)
   }
  }
  for(let i=0;i<3;i++){
   m.pole([8.431,1.151+.291*i,-6.318],[9.899,1.151+.291*i,-6.318],.023,bronze,metal);
   if(i===2)towel(m,9.216,1.733,-6.242,.612,linen)
  }
  // A single shallow ceramic relief catches a grazing light along
  // the dressing wall. A recessed backing carries the three folded lips.
  m.panel(1.435,1.951,-4.066,.086,1.481,3.618,0xe1dace,mat);
  for(let j=0;j<3;j++){
   const wave=(i,t)=>{
    const q=i/36,f=sin(PI*q),a=TAU*q+.684*j;
    return [1.392-f*(.038+.057*t),1.753+.179*j+f*(.227*sin(a)-.13+.223*t),-5.577+q*3.018]
   };
   for(let i=0;i<36;i++){
    const a=wave(i,0),b=wave(i,1),c=wave(i+1,1),d=wave(i+1,0);
    const back=p=>[1.399,p[1],p[2]];
    m.face(a,b,c,d,[0x829497,0xb0bbba,ivory][j],mat);
    m.face(b,back(b),back(c),c,ivory,mat);
    m.face(d,back(d),back(a),a,shell10,mat)
   }
  }
  m.panel(1.342,2.842,-4.066,.258,.049,2.836,champagne,metal);
  l.panel(1.241,2.811,-4.066,.041,.016,2.773,warm,lights);
  // Recessed ceiling, inlaid floor and sill.
  joinery(m,l);terraceSoffit(m,l);
  for(let k of [-1,1])for(let j=-4;j<=4;j++){
   const u=k*6.296+j*1.112;
   m.panel(u,.004,1.834,1.103,.01,9.889,[0xbeb6a6,0xc9c1b8,0xb5b0a6,0xc8c2b5][(j+4)%4],wood);
  }
  for(let k of [-1,1]){
   m.panel(1.144*k,.014,.0,.033,.008,14.097,champagne,metal);
   m.panel(1.214*k,.014,.0,.019,.008,14.097,champagne,metal)
  }
  for(let j=-4;j<=4;j++)m.panel(0,.013,j*1.598,2.241,.007,.013,champagne,metal);
  // A bay window desk with champagne drawers and a reading lamp.
  rounded(m,-9.771,.728,2.151,1.14,.142,3.251,.342,0x96795c,wood);
  for(let k of [-1,1]){
   rounded(m,-9.77,.038,2.151+k*1.096,.921,.729,.758,.126,0x6e5947,wood);
   for(let j=0;j<3;j++)m.panel(-9.293,.198+.225*j,2.151+k*1.096,.032,.021,.331,gold,metal)
  }
  Haven.book(m,-9.653,.873,2.129,.516,.357,linen,.081);
  vase(m,-9.776,.876,3.247);
  m.disc(-9.847,.916,1.212,.175,.073,bronze,metal);
  m.disc(-9.847,1.215,1.212,.028,.639,bronze,metal);
  lathe(m,-9.847,1.451,1.212,[[.286,.021],[.213,.309],[0,.312]],linen,fabric,28);
  lathe(l,-9.847,1.446,1.212,[[.291,.021],[.219,.313],[.01,.318]],warm,lights,28);
  couch(m,-8.539,0,2.251,1.151,0x957362,-PI/2,false);
  lamp(l,5.64,2.212,3.644,soffit,.641,m);
  // Terrace furniture stays clear of the through-line at x=0.
  for(let k of [-1,1]){
   couch(m,k*6.125,.025,8.859,3.541,k===1?mint:linen,0,false);
   teaTable(m,k*6.125,.025,10.386,false);
   pot(m,k*9.344,.025,9.15,1.028,false)
  }
  m.end();l.end();return parent
 }
 // Glass on the curved perimeter retains its interpolated normals and the
 // shared sky clock. Clear from the sheltered side; mirrors the cove outside.
 const outsideWindow=new T.ShaderMaterial({
  name:'湾心 · 弧形防晒外窗',transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{roomState:switches},
  vertexShader:`varying vec3 gw,gn;
   void main(){gw=(modelMatrix*vec4(position,1.)).xyz;gn=mat3(modelMatrix)*normal;
   gl_Position=projectionMatrix*viewMatrix*vec4(gw,1.);}`,
  fragmentShader:skyCode+`
  varying vec3 gw,gn;
  uniform vec2 roomState[16];
  float baySeed(vec2 a){
   vec3 p=fract(a.xyx*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);
   return fract((p.x+p.y)*p.z);
  }
  void main(){
   vec3 view=cameraPosition-gw;
   float d=length(view),away=smoothstep(4.,36.,d),longShot=smoothstep(48.,153.,d);
   vec3 e=normalize(view),n=normalize(gn);
   float outside=step(.0,dot(e,n));
   float fresnel=pow(1.-clamp(abs(dot(e,n)),0.,1.),3.8);
   vec2 pt=gw.xz+vec2(46.,76.);
   float u=dot(pt,vec2(n.z,-n.x));
   float fl=(gw.y-14.4)/4.65;
   float level=floor(fl),v=fract(fl);
   bool suite=level>=0.&&level<16.;
   vec2 sw=suite?roomState[int(clamp(level,0.,15.))]:vec2(.68,.08);
   float bay=baySeed(vec2(floor((u+.5)/2.65),level));
   n=normalize(n+vec3(n.z,0.,-n.x)*.006*sin(2.31*u)+vec3(0.,.012*(bay-.5)+.004*sin(v*6.28),0.));
   vec3 r=reflect(-e,n);
   // Angular sky, a low tree line and a world-anchored water intercept
   // give three distinct bands of parallax to the corner bays.
   float night=max(sundown*.76,midnightBlend);
   float horizon=atan(r.x,r.z);
   float tree=.016+.065*sin(3.4*horizon+.012*gw.x)+.032*cos(7.81*horizon-.019*gw.z);
   tree+=.023*(islandFBM(r.xz*2.48+gw.xz*.004)-.52)-min(.28,gw.y*.0036);
   vec2 seaPos=gw.xz+r.xz*min(380.,gw.y/max(.04,-r.y));
   float chop=texture2D(islandNoise,seaPos*.0049+vec2(islandClock*.0017,0.)).g;
   vec3 water=mix(vec3(.013,.074,.159),vec3(.089,.294,.427),chop);
   float glint=pow(max(0.,dot(r,normalize(vec3(solarRay.x,-abs(solarRay.y),solarRay.z)))),86.);
   vec3 shore=mix(water+glint*vec3(.35,.29,.21),vec3(.032,.077,.107)+.036*chop,smoothstep(tree-.13,tree-.04,r.y));
   vec3 skyR=pow(max(vec3(.0001),skyPaint(r,0.)),vec3(1.89));
   vec3 reflection=mix(shore*(1.-.863*night),skyR*vec3(.69,.866,1.),smoothstep(tree-.024,tree+.036,r.y));
   float sun=pow(max(0.,dot(r,solarRay)),192.);
   reflection+=vec3(.65,.588,.471)*sun*(1.-night);
   vec3 blue=mix(vec3(.018,.07,.147),vec3(.104,.248,.357),smoothstep(-.4,.28,r.y));
   vec3 enamel=mix(blue*(1.-.84*night),reflection,.54+.33*fresnel);
   float lamp=(.19+.51*smoothstep(.42,.86,bay))*sw.x;
   float cove=exp(-13.*abs(v-.704)),hem=.92+.08*cos(14.*u);
   vec3 room=vec3(.91,.63,.381)*lamp*(.13+.28*cove+.174*sw.y*hem);
   vec3 result=enamel*(.91+.067*bay)+night*room*(.26+.74*longShot);
   float daylight=.32+.475*away+.104*longShot;
   float evening=.213+.191*away+.34*longShot;
   float alpha=mix(daylight,evening,night);
   alpha+=fresnel*(.31-.18*longShot)+sw.y*.066;
   gl_FragColor=vec4(result,mix(.063+.098*fresnel,min(.948,alpha),outside));
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 });commonSky(outsideWindow);
 outsideWindow.forceSinglePass=true;
 // Only flat exterior windows enter the shared reflection pass. The guard
 // glass, shower, bath hardware and interior partitions keep local materials.
 function exteriorPane(rx,rz,low,high){
  if(typeof Veranda10==='undefined')return outsideWindow;
  const base=R8.softGlass.clone();
  base.name='湾心 · 深窗蓝灰中空玻璃';base.opacity=.164;
  return Veranda10.glass(base,{x:X,z:Z,rx,rz,angle:0,low,high})
 }
 const shopWindow=exteriorPane(20.792,15.258,2,F),suiteWindow=exteriorPane(11.58,7.28,F,sky);
 const chalk10=0xebe8df,shell10=0xcaccc9,graphite=0x354450,champagne=0x958b7b;
 const soffit=3.412,stoneDepth=.41;
 // A four-level transfer rhythm. The front of each garden floor steps
 // back behind its guard, while the landings and the keycard wall stay put.
 function profile(i){
  const n=i>>2,a=i%4,dir=n%2?1:-1;
  const shift=dir*([.74,1.46,1.39,.72][n]+a*.135);
  const W=[43.41,43.17,42.96,42.82,41.02,40.78,40.54,40.32,39.32,39.09,38.88,38.64,36.42,36.08,35.6,35.18][i];
  const D=[32.78,32.6,32.42,32.24,31.24,31.10,30.96,30.82,30.12,29.96,29.82,29.68,28.94,28.74,28.53,28.3][i];
  return {shift,W,D,inset:[1.54,1.04,.92,.86][a],garden:a===0}
 }
 function bayShape(r){
  const k=Math.sign(r.shift),cx=X+r.shift,hw=r.W/2-r.inset,hd=r.D/2-r.inset;
  const R=min(5.52,hw-9.22,hd-6.129);
  const opening=s=>min(hw-R+s*r.shift-.58,(s===k?6.41:8.79)+(r.garden?.53:0));
  return {cx,hw,hd,R,k,opening}
 }
 // The exterior profile and inner lining use concentric arcs. Real stone
 // returns close both ends of every strip, including the balcony reveal.
 function skin(m,r,i,lite=false){
  const {cx,hw,hd,R,k,opening}=bayShape(r),y=r.y,h=H-.548,N=lite?3:7;
  const q=outline(cx,Z,hw*2,hd*2,R,N);
  const normal=p=>{
   const u=p[0]-cx,w=p[1]-Z,a=u-clamp(u,-hw+R,hw-R),b=w-clamp(w,-hd+R,hd-R);
   const l=hypot(a,b)||1;return [a/l,b/l]
  };
  const inset=(p,d)=>{const n=normal(p);return [p[0]-n[0]*d,p[1]-n[1]*d]};
  const offset=(p,q,t)=>[lerp(p[0],q[0],t),lerp(p[1],q[1],t)];
  const vertices=[],normals=[],indices=[];
  function pane(a,b,low,top){
   const start=vertices.length/3;
   for(const [p,h] of [[a,low],[a,top],[b,top],[b,low]]){
    const [u,w]=normal(p);vertices.push(...at(inset(p,.327),y+h));normals.push(u,0,w)
   }
   indices.push(start,start+1,start+2,start,start+2,start+3)
  }
  function course(a,b,lo,hi,c){
   const l=y+lo,u=y+hi,A=inset(a,stoneDepth),B=inset(b,stoneDepth);
   m.face(at(a,l),at(a,u),at(b,u),at(b,l),c,stone);
   if(lite)return;
   m.face(at(B,l),at(B,u),at(A,u),at(A,l),c,design.shell);
   m.face(at(a,l),at(b,l),at(B,l),at(A,l),shell10,stone);
   m.face(at(b,u),at(a,u),at(A,u),at(B,u),chalk10,design.shell);
   for(let [p,v] of [[a,A],[b,B]])m.face(at(p,l),at(v,l),at(v,u),at(p,u),c,stone)
  }
  function span(a,b,solid,side=false){
   const len=hypot(a[0]-b[0],a[1]-b[1]);if(len<.022)return;
   const start=inset(a,.205),end=inset(b,.205);
   if(!lite)hitLine(start,end,y,h,.414,solid?'stoneReturn':'shutter');
   if(solid){course(a,b,0,h,r.garden?ivory:chalk10);return}
   const low=side?.604:.305,top=soffit-.028;
   course(a,b,0,low,shell10);course(a,b,top,h,ivory);
   pane(a,b,low,top);
   const n=Math.ceil(len/2.676);
   const horizontal=(atY,w,depth,matC)=>{
    const u=inset(a,depth),v=inset(b,depth);
    m.face(at(u,y+atY),at(u,y+atY+w),at(v,y+atY+w),at(v,y+atY),matC,metal)
   };
   if(!lite){
    horizontal(low,.082,.269,graphite);horizontal(top-.087,.087,.267,graphite);
    horizontal(low+.091,.035,.314,champagne)
   }
   for(let j=0;j<=n;j++){
    const p=offset(a,b,j/n),u=inset(p,.252),v=inset(p,.317);
    const [nx,nz]=normal(p);
    const w=j===0||j===n?.08:.056;
    // A folded outer rebate and an inner insulating sash.
    if(j<n||len>1.5){
     for(const d of [0,1]){
      if(lite&&d)break;
      const point=d?v:u,span=d?.056:w;
      const l=[point[0]-.5*span*nz,point[1]+.5*span*nx],r=[point[0]+.5*span*nz,point[1]-.5*span*nx];
      m.face(at(l,y+low),at(l,y+top),at(r,y+top),at(r,y+low),d?champagne:graphite,metal);
      if(!lite&&!d){
       const back=inset(p,.353);
       m.face(at(l,y+low),at(l,y+top),at(back,y+top),at(back,y+low),graphite,metal)
      }
     }
    }
   }
  }
  // The north wall hides the two lift shafts. The arc on the return side
  // is opaque near bathrooms, while the ocean corner retains a glass bay.
  for(let j=0;j<4;j++){
   const base=j*(N+1),s=(j===0||j===3)?1:-1;
   for(let b=0;b<N;b++){
    const north=j>1;
    const opaque=north?(j===2?(b+.5)/N>.67:(b+.5)/N<.33)
       :s===k&&(j===0?b<N*.29:b>=N*.71);
    span(q[base+b],q[base+b+1],opaque)
   }
   const a=q[base+N],b=q[(base+N+1)%q.length];
   if(j===0){
    for(const s of [-1,1]){
     const end=[X+s*opening(s),Z+hd],outer=s===1?a:b;
     const ret=[end[0]+s*.444,end[1]];
     span(outer,ret,false);span(ret,end,true)
    }
   }else if(j===2){
    const cuts=[a,[X-6.02,a[1]],[X-3.59,a[1]],[X+3.59,a[1]],[X+6.02,a[1]],b];
    for(let k=0;k<5;k++)span(cuts[k],cuts[k+1],k===0||k===4,true)
   }else{
    const sx=j===1?-1:1;
    const edges=[-hd+R,-4.54,sx===k?.94:-1.23,hd-R];
    for(let k=0;k<3;k++)span([a[0],Z+edges[k]],[a[0],Z+edges[k+1]],k===1,true)
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));geo.setIndex(indices);
  m.primitive(geo,0,0,0,1,1,1,ivory,outsideWindow);geo.dispose();
  const edge=outline(cx,Z,r.W+.035,r.D+.035,6.35,lite?3:8);
  belt(m,edge,y-.546,.506,r.garden?ivory:chalk10,stone);
  belt(m,edge,y-.548,.069,graphite,metal);
  belt(m,edge,y-.048,.048,champagne,metal)
 }
 // Two side loggias per suite. The centre is a permanent through-route to
 // the outer guard. Doors and fixed privacy blades have separate envelopes.
 function loggia(shell,plants,skyline,r,i){
  const {y,W,shift,D,garden}=r,{opening,hd,hw,cx,k:side}=bayShape(r);
  const h=H-.548;
  fixed(X,y+soffit,Z,23.071,h-soffit,14.451,0,'soffit');
  fixed(X,y+3.098,Z+7.279,2.876,.314,.239,0,'lintel');
  shell.panel(X,y+(soffit+h)/2,Z+7.286,23.49,h-soffit,.416,chalk10,stone);
  shell.panel(X,y+3.477,Z+7.529,23.528,.092,.071,graphite,metal);
  for(const s of [-1,1]){
   const xx=X+s*11.566,d0=s>0?-.15:-1.19;
   fixed(xx,y,Z+(-7.082+d0)/2,.392,soffit,7.082+d0);
   const start=pocketStart(s);
   fixed(xx,y,Z+(d0+start)/2,.202,soffit,start-d0+.072,0,'shutter');
   fixed(xx,y+3.095,Z+(start+6.146)/2,.397,soffit-3.095,6.146-start,0,'lintel');
   fixed(xx,y,Z+6.753,.411,soffit,1.217);
   fixed(X+s*10.982,y,Z+7.29,1.234,soffit,.411);
   fixed(X+s*5.902,y,Z+7.28,8.952,soffit,.196,0,'shutter');
   fixed(X+s*1.429,y,Z+7.28,.158,3.12,.225);
   shell.panel(xx,y+(soffit+h)/2,Z,.406,h-soffit,14.524,shell10,stone);
   const mid=X+s*6.347;
   // The concrete return carries the beam, the slats run in two shoes.
   const tip=Z+(s===side?11.374:10.988),u=X+s*10.353;
   shell.panel(u,y+h/2,(tip+Z+7.3)/2,.419,h,tip-Z-7.3,ivory,stone);
   fixed(u,y,(tip+Z+7.3)/2,.419,h,tip-Z-7.3);
   shell.panel(u,y+1.888,tip,.318,3.714,.067,champagne,metal);
   shell.panel(mid,y+3.746,Z+9.473,8.404,.685,4.224,ivory,stone);
   fixed(mid,y+3.402,Z+9.473,8.404,h-3.402,4.222,0,'soffit');
   shell.panel(mid,y+3.551,Z+11.608,8.452,.302,.222,shell10,stone);
   shell.panel(mid,y+3.377,Z+11.594,8.263,.076,.175,graphite,metal);
   const divider=X+s*2.36,depth=s===side?1.925:1.497;
   const front=Z+7.371+depth,end=(front+Z+7.371)/2;
   shell.panel(divider,y+1.663,end,.247,3.328,depth,0xdcdad1,stone);
   shell.panel(divider,y+3.362,end,.297,.081,depth+.024,graphite,metal);
   fixed(divider,y,end,.256,3.405,depth);
   for(let j=0;j<4;j++){
    shell.panel(divider+s*(.119+j*.191),y+1.741,front,.086,3.268,.222,s===side?sand:champagne,s===side?wood:metal,0,[0,s*.322,0])
   }
   for(const a of [.078,3.381])shell.panel(divider+s*.422,y+a,front,.947,.086,.226,graphite,metal);
   fixed(divider+s*.422,y,front,.938,3.417,.247);
   // The upper edge of a 4-storey garden projects as a deeper white lip.
   if(garden){
    const column=X+s*(10.33+.364),v=Z+10.727;
    shell.panel(column,y+2.05,v,.42,4.1,.62,shell10,stone);
    fixed(column,y,v,.42,4.1,.62)
   }
   // Only part of the open bays carries a low planter. Its contour never
   // crosses the actual exterior glass return, including the top two decks.
   const long=s!==side;
   const len=long?(garden?5.47:4.425):3.076;
   const endX=opening(s)-.352;
   if(long||garden||i%4===2){
    const centre=X+s*(endX-len*.5),z=Z+D*.5-.814;
    cascade(plants,centre,y,z,len,17*i+(long?8:3),1,garden||long&&i%3===1);
    skyline.panel(centre,y+.542,z,len-.178,.707,.653,0x587765,mat);
   }
   // Discontinuous teak shading to the opaque part of the bathroom bay.
   if(s===side){
    const a=cx+s*(hw+.198),w=garden?4.928:3.612;
    for(let j=0;j<8;j++)shell.panel(a,y+h*.5,Z-4.403+j*w/8,.228,h,.076,0xbb946d,wood,0,[0,-s*.265,0]);
    fixed(a,y,Z-4.403+7*w/16,.261,h,7*w/8+.12)
   }
   for(let j=0;j<2;j++)Skyline9.lamp(X+s*(3.77+j*4.067),y+3.13,Z+7.489,.296,.161,.628)
  }
 }
 // A shared ceiling frame inside each occupied bay. The beam and its
 // joists meet the two solid returns and terminate at the shadow joint.
 function terraceSoffit(m,l){
  for(const s of [-1,1]){
   const x=s*6.347;
   m.panel(x,3.254,11.347,8.145,.28,.208,0xb69c7c,wood);
   m.panel(x,3.297,7.622,8.155,.206,.203,0xb69c7c,wood);
   for(let j=0;j<12;j++){
    const u=x+(j-5.5)*.692;
    m.panel(u,3.303,9.479,.087,.172,3.574,0xc4ae91,wood);
    m.panel(u,3.238,11.256,.126,.163,.109,graphite,metal)
   }
   m.panel(x,3.232,11.151,7.531,.113,.132,graphite,metal);
   l.panel(x,3.209,11.077,7.347,.023,.043,warm,lights);
   for(let j=0;j<15;j++){
    m.panel(x,.014,7.547+j*.263,7.424,.023,.254,j%3?0xb6a08b:0xad9781,wood)
   }
   for(const k of [-1,1]){
    m.panel(x+k*3.714,.051,9.426,.036,.087,3.993,graphite,metal);
    m.panel(x+k*3.712,3.156,11.343,.151,.125,.244,champagne,metal)
   }
  }
 }
 // A folded trough and planted pockets follow the outer terrace instead of
 // a continuous green stripe. Each vine starts in soil, crosses the guard,
 // and curls toward the fascia. Nearby leaves are true folded triangles.
 function cascade(m,x,y,z,w,seed,dir=1,high=false){
  const h=.613;
  rounded(m,x,y,z,w,h,.928,.38,ivory,stone,4);
  rounded(m,x,y+h,z,w-.168,.026,.788,.312,0x473e34,mat,4);
  fixed(x,y,z,w,h+.19,.939);
  const n=Math.round(w/.735);
  for(let j=0;j<n;j++){
   const u=x+w*((j+.51)/n-.5),r=.481+.285*hash(seed,j);
   grove(m,u,y+h,z+.081*sin(j*2.74),r,seed+37*j,false);
   if(high&&j===1)leaves(m,u,y+h,z,.773,11,false);
   if(j%2!==0&&!high)continue;
   const tail=.716+hash(j,seed+59)*.746;
   const edge=(k,t)=>[u+.114*sin(t*4.03+seed)+k*(.123+.052*cos(t*6.91)),y+1.315-tail*t,z+dir*(.844+.072*sin(t*4.514))];
   const a=edge(0,0),mid=[u-.025,y+1.332,z+.527];
   m.pole([u,y+.608,z+.133],mid,.017,0x456347,mat,4);
   m.pole(mid,a,.022,0x456347,mat,4);
   for(let i=0;i<6;i++){
    const t=i/6,p=edge(0,t),q=edge(0,t+1/6),s=i%2?1:-1;
    const leaf=edge(s,t+.104);
    m.face(p,[leaf[0],leaf[1]+.073,leaf[2]+dir*.036],leaf,q,i%2?0x456f51:0x71915e,mat);
    m.face(p,q,[q[0]-s*.107,q[1]-.061,q[2]+dir*.084],edge(-s,t+.05),0x69876b,mat)
   }
  }
 }
 function porticoes(m){
  for(let n=0;n<4;n++){
   const r=rooms[n*4],k=Math.sign(r.shift),x=X+r.shift,lo=r.y-.548;
   const a=outline(x,Z,r.W+.386,r.D+.386,6.512,8);
   const b=outline(x,Z,r.W+.404,r.D+.404,6.521,8);
   belt(m,a,lo-.162,.583,chalk10,stone);belt(m,b,lo-.213,.059,graphite,metal);
   // A solid transfer beam bears on the stone return and rear service core.
   const height=4*H;
   const xx=x+k*(r.W*.5-.918),z=Z-3.681;
   m.panel(xx,lo+height/2,z,.564,height,1.498,shell10,stone);
   m.panel(xx+k*.296,lo+height/2,z,.07,height-.192,.969,champagne,metal);
   fixed(xx,lo,z,.597,height,1.498);
   // Close the return under the smaller floor plate at each setback.
   const next=rooms[4*n+4],edge=next?X+next.shift+k*next.W*.5:X+k*19.46;
   if((xx-edge)*k>-.3){
    const a=edge-k*.784,b=xx+k*.351,span=abs(a-b);
    m.panel((a+b)/2,lo+height-.152,z,span,.391,1.623,chalk10,stone);
    m.panel((a+b)/2,lo+height-.374,z,span-.08,.053,1.567,graphite,metal);
    fixed((a+b)/2,lo+height-.401,z,span,.445,1.623,0,'beam')
   }
   for(let j=0;j<4;j++){
    const room=rooms[4*n+j],z=Z+room.D*.5-.629;
    const u=X+k*9.989;
    m.panel(u,room.y+2.055,z,.446,4.111,.587,ivory,stone);
    fixed(u,room.y,z,.446,4.111,.587);
    for(let d=1;d<5;d++)m.panel(u+k*d*.199,room.y+2.05,z,.089,4.101,.283,champagne,metal,0,[0,.374*k,0]);
    fixed(u+k*.5,room.y,z,.729,4.107,.316);
    m.panel(u+k*.319,room.y+4.026,z-.155,1.169,.172,.976,chalk10,stone);
    fixed(u+k*.319,room.y+3.94,z-.155,1.169,.172,.976,0,'beam')
   }
  }
  for(const k of [-1,1]){
   rounded(m,X+7.347*k,F,Z-12.28,2.078,sky-F-.091,2.1,.815,graphite,mat);
   fixed(X+7.347*k,F,Z-12.28,2.078,sky-F-.091,2.1)
  }
 }
 function buildSuites(){
  const beds=[0,1,2,3].map(sleepSet),lounges=[0,1,2,3].map(studio);
  const common=interior(),t=visibility(node('湾心 · 立体花园'),X,50,Z,271),shell=model(t);
  const plants=model(visibility(node('垂挂绿植',t),X,51,Z,317));
  const skyline=model(node('湾心 · 远景玻璃与格扇',t),false);
  const door0=node('铜嵌木移门'),b=model(door0,false);
  b.panel(0,1.51,0,2.067,3.024,.114,umber,wood);
  for(let k of [-1,1]){
   b.panel(k*.809,1.511,0,.036,3.011,.131,bronze,metal);
   b.panel(.677,1.229,k*.091,.041,.601,.074,gold,metal,.011)
  }
  b.end();
  const curtains=node('客房织帘');
  for(let k of [-1,1]){
   Haven.drape(curtains,k*10.30,.015,6.893,8.845,3.268,0,-k);
   Haven.drape(curtains,k*11.189,.015,k===1?-.083:-1.12,k===1?6.18:7.21,3.268,-PI/2,1)
  }
  const detail=[];
  for(let i=0;i<16;i++){
   const n=i+1,code=(i+3)+'01',y=F+i*H,stack=Math.floor(i/4),side=stack%2?1:-1;
   const {shift,W,D,inset,garden}=profile(i);
   const style=i%4,lounge=stack,salon10=lounges[lounge];
   const r={style,lounge,seat:salon10.pos,id,n,code,x:X,y,z:Z,w:11.51,h:H,shift,W,D,inset,garden,room:String(n),label:'湾心 '+code+' · '+chambers[style]+'与'+studios[lounge],
    bed:{x:X-3.29,y,z:Z+2.132,yaw:-1.027,pitch:-.19},arrival:{x:X-.156,y,z:Z+3.478,yaw:-1.168,mobile:-1.203,pitch:-.108},
    lit:true,closed:false,sw:switches.value[i]};
   rooms.push(r);
   const v=node(r.label,t);v.position.set(X,y,Z);
   const m=model(v,false);
   v.add(i?common.clone():common);r.lighting=v.children[0].children[0];
   v.add(stack===0?beds[style]:beds[style].clone());
   v.add(style===0?salon10.mesh:salon10.mesh.clone());
   for(const pad of salon10.pads)Upholstery103.attach(v,{...pad,world:[X+pad.x,y+pad.y,Z+pad.z]});
   for(let [x,z,w,h,d] of salon10.contact)fixed(X+x,y,Z+z,w,h,d);
   r.door=i?door0.clone():door0;v.add(r.door);r.door.position.set(0,0,-7.18);
   const drape=i?curtains.clone():curtains;v.add(drape);r.curtains=drape.children.slice();r.sideShade=[r.curtains[1],r.curtains[3]];r.salonDoors=[];
   for(const s of [-1,1])fitSalonDoor(v,r,s);
   design.suite(m,r,i);
   salonHost(r).install(m,r,lounge);
   deck(shell,X+shift,y,Z,W,D,6.331,.548,0xdce2de);
   rim(shell,X+shift,y,Z,W,D,6.331,[],1.219);
   skin(shell,r,i);loggia(shell,plants,skyline,r,i);
   // Lit reveals and interior silhouettes read through the windows at distance.
   const open=hash(73,i);
   for(let k of [-1,1]){
    const wS=1.65+4.568*hash(20+k,i);
    skyline.panel(X+k*(10.21-wS/2),y+1.67,Z+6.958,wS,3.272,.046,i%3?bone:sand,fabric);
    const edge=k===1?-.15:-1.19;
    skyline.panel(X+11.478*k,y+1.695,Z+(edge-7.08)*.5,.366,3.396,edge+7.08,chalk10,stone);
    skyline.panel(X+11.563*k,y+1.695,Z+6.753,.411,3.396,1.216,ivory,stone);
    skyline.panel(X+k*5.93,y+3.202,Z+5.871,7.677,.047,.096,open>.29?warm:gold,lights);
    skyline.panel(X+k*5.93,y+1.122,Z+.094,5.86,2.212,.269,umber,wood);
    skyline.panel(X+k*6.125,y+.414,Z+8.858,3.41,.809,1.101,mint,fabric);
    // The glass has one outward-facing normal, even in the proxy model.
    const A=X+(k===1?10.375:-1.429),B=X+(k===1?1.429:-10.375);
    skyline.face([A,y+.094,Z+7.263],[A,y+3.112,Z+7.263],[B,y+3.112,Z+7.263],[B,y+.094,Z+7.263],0xacc4dd,suiteWindow);
    const lo=Z+(k===1?-.15:-1.19),hi=Z+6.146,u=X+k*11.563,j=k===1?lo:hi,l=k===1?hi:lo;
    skyline.face([u,y+.094,j],[u,y+3.112,j],[u,y+3.112,l],[u,y+.094,l],0xacc4dd,suiteWindow);
    if(k===1)skyline.panel(X,y+3.297,Z,22.854,.194,14.448,ivory,stone);
    skyline.panel(X+k*10.991,y+1.714,Z+7.283,1.217,3.42,.397,chalk10,stone)
   }
   if(style===1)for(let k of [-1,1])for(let j of [-1,1])fixed(X-5.61+k*1.613,y,Z+1.229+j*1.451,.089,3.18,.089);
   // The northern wall continues to the external guard even at the setbacks.
   for(let k of [-1,1]){
    const span=W/2+shift*k-1.024,cx=X+k*(1.024+span/2);
    shell.panel(cx,y+2.052,Z-7.235,span,4.135,.324,k===side?0x817467:0xdadbd3,k===side?wood:stone);
    fixed(cx,y,Z-7.235,span,4.13,.33);
    m.panel(k*1.044,1.529,-7.269,.078,3.09,.419,bronze,metal);
    m.panel(k*1.04,1.533,-7.485,.023,3.012,.022,warm,lights);
    fixed(X+k*6.125,y,Z+8.859,3.574,1.003,1.107);
    fixed(X+k*6.125,y,Z+10.386,1.24,.575,1.242);
    fixed(X+k*9.344,y,Z+9.15,.988,1.418,.977);
    fixed(X+k*10.7,y,Z+5.843,.871,1.42,.87)
   }
   shell.panel(X,y+3.565,Z-7.235,2.111,1.085,.316,bone,stone);
   fixed(X,y+3.028,Z-7.23,2.111,1.097,.314);

   m.panel(1.691,1.244,-7.437,.204,.339,.066,onyx,metal,.024);
   m.panel(1.691,1.267,-7.482,.143,.049,.024,warm,lights);
   sign(m,1.856,1.829,-7.474,code,'C R E S C E N T',1.286,PI);
   block(X,Z-7.18,2.072,.228,0,y,y+3.06,'keycard10');
   r.lock=bounds[bounds.length-1];
   for(const [a,c,w,h,d] of [
    [-9.771,2.151,1.14,.875,3.251],[-8.539,2.251,1.134,1.071,1.151],
    [-5.61,-.841,6.227,2.931,.426],[-5.61,1.16,3.012,.881,2.984],[-5.61,3.522,2.79,.554,.742],
    [-5.61-(style===2?2.316:2.174),.25,.953,.726,.836],[-5.61+(style===2?2.316:2.174),.25,.953,.726,.836],[-6.315,-6.298,8.27,3.357,1.51],
    [6.294,-6.738,9.978,soffit,.524],[5,-5.98,5.358,1.12,1.071],[7.954,-5.304,.065,3.40,2.328],
    [8.84,-2.53,3.264,.83,1.73],[8.481,-.582,5.831,soffit,.216],[3.191,-.583,1.643,soffit,.212],
    [1.584,-4.011,.227,soffit,5.831],[2.75,-3.986,2.135,2.613,.226],[2.706,-3.269,.553,.549,.754],[6.534,-1.393,1.554,.775,.731]
   ])fixed(X+a,y,Z+c,w,h,d);
   // A service pier backs the bath; the original centre line remains open.
   fixed(X+10.773,y,Z-2.543,.537,soffit,3.163);
   const sideEdge=X+shift+side*(W/2-inset-1.664);
   const gz=Z+6.238;
   rounded(shell,sideEdge,y,gz,1.18,.542,1.72,.421,bone,design.shell);
   fixed(sideEdge,y,gz,1.182,.753,1.72);
   for(let j=0;j<3;j++)grove(plants,sideEdge,y+.542,gz-.471+j*.471,.552,31*i+j,garden&&j===1);
   // Per-floor conditioning keeps this storey unambiguous even while jumping.
   const inside=()=>stays(r)&&roomHere()===r;
   detail.push([v,y,BayLinen103.install(v,r,finish,seaTextile[style],action,inside),
                  CrescentJoinery45.install(v,r,finish,fixed,action,inside)]);
   action(X,y,Z-8.267,'房卡 · '+r.label,()=>enterHotel(id,n),1.98,()=>roomHere()!==r);
   action(X,y,Z-5.445,'套房 · 返回大堂',()=>visit(),1.467,inside);
   for(const [u,w] of [[-.156,3.478],[-.156,-.606],[-3.318,2.126],[-5.61,4.371]])action(X+u,y,Z+w,'套房 · 休息与灯光',()=>roomMenu(r),1.951,inside);
   const play103=salonHost(r);
   r.deskSpot103=[X+salon10.spot[0],y,Z+salon10.spot[1]];
   action(...r.deskSpot103,play103.title(r),()=>play103.open(r),1.798,inside);
   action(X+6.504,y,Z-2.873,'浴缸 · 泡浴',()=>sit(r.label+' · 泡浴',X+8.982,y+1.199,Z-2.465,1.824,-.202),1.596,inside);
   action(X,y,Z+5.993,()=>r.closed?'打开窗帘':'合上窗帘',()=>{r.closed=!r.closed},1.77,inside);
   action(X+4.21,y,Z+9.99,'阳台 · 看海',()=>sit(r.label+' · 阳台',X+side*6.218,y+1.29,Z+9.148,PI+side*.684,-.12),2.005,inside);
   m.end()
  }
  porticoes(shell);
  // Vertical glass spines stay continuous behind projecting garden terraces.
  for(let k of [-1,1]){
   const x=X+k*8.9,z=Z-11.55;
   rounded(shell,x,F,z,2.3,sky-F-.091,1.87,.697,ink,mat);
   fixed(x,F,z,2.3,sky-F-.091,1.87);
   for(let j=-2;j<=2;j++)shell.panel(x+.356*j,(sky+F-.091)/2,z-.948,.103,sky-F-.091,.321,gold,metal)
  }

  shell.end();plants.end();skyline.end();
  // Keep the upper and lower storeys furnished from every viewpoint,
  // including flights close to the facade. Adjacent high-detail rooms
  // occupy one contiguous range. Both proxy draws share vertex storage.
  const windows=skyline.parent.children.slice().map(mesh=>{
   const g=mesh.geometry,idx=g.index,position=g.attributes.position;
   const cuts=[0];
   let cursor=0;
   for(let i=1;i<=16;i++){
    const limit=F+H*i-.03;
    while(cursor<idx.count&&position.getY(idx.getX(cursor))<limit)cursor+=3;
    cuts.push(cursor)
   }
   const second=new T.BufferGeometry().setIndex(idx);
   for(const [key,value] of Object.entries(g.attributes))second.setAttribute(key,value);
   second.boundingSphere=g.boundingSphere;
   const back=mesh.clone();back.geometry=second;skyline.parent.add(back);
   return (a,b)=>{
    mesh.visible=cuts[a]>0;g.setDrawRange(0,cuts[a]);
    back.visible=cuts[b]<idx.count;second.setDrawRange(cuts[b],idx.count-cuts[b])
   }
  });
  let low=-1,high=-1;
  detailCallbacks.push(({position:p},q)=>{
   const close=hypot(p.x-X,p.z-Z)<45;
   let a=16,b=16;
   for(let i=0;i<detail.length;i++){
    const [v,y,updateBed,updateJoinery]=detail[i];
    v.visible=close&&p.y>y-1.6&&p.y<y+H+1.41;
    if(v.visible){a=min(a,i);b=i+1;updateBed(p,q);updateJoinery(p,q)}
   }
   if(a!==low||b!==high){
    for(const set of windows)set(a,b);
    low=a;high=b
   }
  });
  reflectBath(detail)
 }
 // A bias-cut bridge: end sections are flush against two perpendicular slabs.
 function bridge(){
  const a=[-20.82,-44],b=[-34,-60.68],theta=Math.atan2(b[0]-a[0],b[1]-a[1]);
  const g=visibility(node('湾心 · 空中花径'),-27,9,-52,362),m=model(g),d=near('花径 · 细部',-27,10,-52,62,g);
  const ends=k=>[[a[0],a[1]-k*2.821],[b[0]+k*2.229,b[1]]];
  const path=(k,t)=>{let [r,s]=ends(k);return [lerp(r[0],s[0],t),lerp(r[1],s[1],t)]};
  const [A,B]=ends(-1),[D,C]=ends(1);
  m.face(at(A,Y2),at(B,Y2),at(C,Y2),at(D,Y2),sand,wood);
  m.face(at(D,8.31),at(C,8.31),at(B,8.31),at(A,8.31),ivory,stone);
  Skins10.create(0,0,0,.49)(at(A,Y2),at(B,Y2),at(C,Y2),at(D,Y2));
  for(let j=0;j<9;j++){
   const t=(j+.5)/9,l=path(-1,t),r=path(1,t);
   const angle=Math.atan2(l[0]-r[0],l[1]-r[1]);
   const v=(l[1]+r[1])/2,u=(l[0]+r[0])/2,len=hypot(l[0]-r[0],l[1]-r[1]);
   m.panel(u,8.227,v,.165,.18,len-.05,0x877e6e,metal,0,[0,angle,0]);
   fixed(u,8.137,v,.165,.18,len-.05,angle,'beam')
  }
  for(let k of [-1,1]){
   const [a,b]=ends(k);
   rail(m,a,b,Y2,1.26);
   m.face(at(a,Y2),at(a,8.31),at(b,8.31),at(b,Y2),ivory,stone);
   m.pole(at(a,8.416),at(b,8.416),.038,warm,lights,7);
   m.pole(at(a,8.356),at(b,8.356),.045,bronze,metal,7);
   for(let j=1;j<7;j++){
    const t=j/7,[u,v]=path(k,t);
    if(j===2||j===5){
     m.pole([u,1.22,v],[u,8.371,v],.226,bone,stone,16);
     m.disc(u,8.125,v,.345,.35,graphite,metal,12);
     m.disc(u,7.912,v,.313,.084,champagne,metal,12);
     fixed(u,1.22,v,.455,7.11,.455)
    }
    const [x,z]=path(k*.796,t);
    pot(d,x,Y2,z,.529);
    m.disc(x,Y2+1.553,z,.073,.171,warm,lights,9);
    m.pole([x,Y2+.37,z],[x,Y2+1.51,z],.027,bronze,metal,6)
   }
  }
  for(let j=0;j<44;j++)d.face(at(path(-1,j/44),8.805),at(path(-1,(j+.044)/44),8.805),at(path(1,(j+.044)/44),8.805),at(path(1,j/44),8.805),bronze,metal);
  m.end();d.end()
 }
 function sanctuary(m,x,y,z,h,r=1.85){
  // Two elliptical LED channels with an inset diffuser. The ceiling
  // shoes sit on the underside of the actual slab or a timber coffer.
  const ceiling=y===2?Y2-.648:roof-.751;
  for(let j=0;j<2;j++){
   const R=r*(j?.693:1),a=j?.467:-.208,c=cos(a),s=sin(a);
   const Y=y+h-(j?2.181:1.534),centre=x+(j?.238:-.167)*r;
   const point=(u,d=0,v=0)=>{
    const b=(R-d)*cos(u),e=(R*.557-d)*sin(u);
    return [centre+b*c+e*s,Y+v,z+e*c-b*s]
   };
   for(let k=0;k<48;k++){
    const p=point.bind(null,k*TAU/48),q=point.bind(null,(k+1)*TAU/48);
    m.face(p(),p(0,.114),q(0,.114),q(),champagne,metal);
    m.face(q(.085),q(.085,.114),p(.085,.114),p(.085),graphite,metal);
    m.face(p(0,.114),p(.085,.114),q(.085,.114),q(0,.114),graphite,metal);
    m.face(q(),q(.085),p(.085),p(),champagne,metal);
    m.face(q(.012,-.003),q(.073,-.003),p(.073,-.003),p(.012,-.003),warm,lights);
    if(k%16===0){
     const [u,w,v]=p(.041,.114);
     const coffer=y===2&&abs((u-X)-1.861*Math.round((u-X)/1.861))<.125;
     const stop=coffer?7.928:ceiling;
     m.disc(u,(w+stop)/2,v,.009,stop-w,graphite,metal,6);
     m.disc(u,stop-.018,v,.069,.041,champagne,metal,12)
    }
   }
  }
 }
 // Rounded stone pockets rise out of the arrival deck. Their footprints
 // stop short of the crossing beside the bridge and the hotel entry axis.
 function islandBed(m,x,y,z,w,d,h,seed){
  const radius=min(d*.48,w*.48);
  rounded(m,x,y,z,w-.127,.083,d-.127,radius-.07,graphite,metal,6);
  rounded(m,x,y+.074,z,w,h-.074,d,radius,ivory,stone,7);
  rounded(m,x,y+h,z,w-.183,.032,d-.183,radius-.097,0x53453c,mat,6);
  fixed(x,y,z,w-d*.53,h+.176,d,0,'planting');
  for(const k of [-1,1])fixed(x+k*(w/2-d*.19),y,z,d*.36,h+.142,d*.748,0,'planting');
  const n=Math.ceil(w/.668);
  for(let j=0;j<n;j++){
   const offset=(j+.5)/n-.5,p=x+offset*(w-.28),v=z+(hash(j,seed)-.5)*.56*d;
   const scale=.49+.476*hash(j,seed+57);
   if(j===2)grove(m,p,y+h+.027,v,.965,seed+j,true);
   else if(j%3===1)leaves(m,p,y+h+.026,v,scale,13,false);
   else grove(m,p,y+h+.023,v,scale,seed+2*j)
  }
  for(const k of [-1,1]){
   const u=x+k*(w/2-.519);
   m.disc(u,y+h+.132,z,.093,.227,graphite,metal,10);
   m.disc(u,y+h+.251,z,.073,.034,warm,lights,10)
  }
 }
 function arrivals(m,d){
  const x=-45.234,w=16.12,foot=-59.826,depth=5.496;
  // The edge is carried over a recessed plinth. Flush boards meet the
  // existing limestone floor on its original y=2 approach.
  rounded(m,x,1.672,-57.868,14.074,.206,1.79,.39,graphite,metal);
  rounded(m,x,1.88,-57.821,14.582,.124,2.066,.499,0xb19779,wood);
  slab(x,2.004,-57.821,14.211,2.066,.332);
  for(let j=0;j<15;j++){
   const z=-56.914-.292*j;
   m.panel(x,2.013,z,13.786,.018,.283,j%4?0xc4ac92:0xb9a186,wood)
  }
  slab(x,2.022,-58.958,13.786,4.383,.043);
  for(const s of [-1,1]){
   const u=x+7.036*s;
   for(const z of [-62.112,-59.483]){
    // Two solid jambs on each side. The visible post and its shoe share
    // the same footprint. The connection block meets the underside of the beam.
    m.panel(u,4.019,z,.487,4.038,.613,shell10,stone);
    m.panel(u,2.170,z,.562,.336,.692,graphite,metal);
    m.panel(u,5.981,z,.639,.229,.766,champagne,metal);
    fixed(u,2,z,.57,4.108,.709);
    d.panel(u-s*.254,3.997,z,.033,3.633,.389,0xb69e83,wood);
    d.panel(u-s*.276,4.168,z,.017,3.246,.046,warm,lights)
   }
   const u1=X+s*13.414;
   islandBed(m,u1,2,-60.144,6.791,1.794,.556,s<0?137:71);
   islandBed(m,X+s*9.406,2,-58.978,2.894,1.436,.372,s<0?24:892);
   // A short return wall shields the planted edge, leaving the central
   // crossing and the north/south walk beside the lounge untouched.
   const rx=X+s*12.841;
   m.panel(rx,2.45,-61.298,5.753,.897,.358,ivory,stone);
   m.panel(rx,2.928,-61.298,5.829,.069,.418,0xaa9283,wood);
   fixed(rx,2,-61.298,5.83,.969,.418);
   for(let j=0;j<5;j++){
    const u=rx+(j-2)*1.112;
    d.panel(u,2.782,-61.084,.617,.044,.088,graphite,metal);
    d.panel(u,2.763,-61.035,.511,.018,.017,warm,lights)
   }
  }
  // Warm white monolithic canopy, deep satin-metal drip and an open
  // structural frame. Rafters bear on both cross beams; neither carries
  // a continuous glowing edge.
  rounded(m,x,6.552,foot,w,.424,depth,.779,chalk10,stone,10);
  slab(x,6.976,foot,w-.376,depth,.424);
  belt(m,outline(x,foot,w+.021,depth+.021,.79,10),6.595,.061,graphite,metal);
  for(const z of [-62.112,-59.483]){
   m.panel(x,6.299,z,14.912,.487,.429,0xb89774,wood);
   m.panel(x,6.096,z,14.539,.062,.454,graphite,metal);
   fixed(x,6.055,z,14.912,.487,.429,0,'beam')
  }
  for(let j=-10;j<=10;j++){
   const u=x+j*.699;
   m.panel(u,6.477,foot,.116,.164,5.247,0xbda587,wood);
   for(const z of [-61.867,-59.235])d.panel(u,6.395,z,.161,.216,.149,champagne,metal);
   if(j%4===0){
    d.disc(u,6.366,-58.481,.134,.065,graphite,metal,12);
    d.disc(u,6.331,-58.481,.082,.009,warm,lights,12)
   }
  }
  m.panel(x,6.434,-57.264,5.89,1.006,.244,graphite,metal);
  sign(m,x,6.446,-57.095,'湾 心 酒 店','THE  CRESCENT',3.286);
  fixed(x,5.932,-57.209,5.899,1.018,.378,0,'beam');
  // The recessed lintel carries a narrow satin head over the opening.
  m.panel(x,7.469,-62.121,14.512,1.309,.298,shell10,stone);
  fixed(x,6.815,-62.121,14.513,1.309,.298,0,'lintel');
  m.panel(x,6.847,-62.334,14.277,.063,.153,graphite,metal);
  m.panel(x,6.877,-62.417,13.907,.018,.032,warm,lights)
 }
 // The counters use the game's item models, price cards and original
 // checkout flow. The central 1.80 m at the cocktail bench stays clear.
 function boutique(key,title,x,y,z,offsets,service){
  const goods=counterSets[key];
  const shop=partial9.shopfront;
  if(!shop)return ()=>Life9.service(service);
  const code='crescent10_'+key;
  shop.register({id:code,name:title,x,y,z,a:0,goods:goods.map((key,i)=>({
   key,x:offsets[i],y:1.147,z:-.047,turn:(hash(i+5,91)-.5)*.19,scale:.97
  }))});
  const browse=()=>shop.browse(code);
  if(key==='skybar')return browse;
  const menu=service==='mall'?'浏览全部选品':'查看完整菜单';
  return ()=>Trips.pick(title,'可在柜台挑选实物，也可以查看全部商品。',[
   [menu,'按店内原价选购',()=>Life9.service(service),true],
   ['看看柜台上的实物','近看商品和价签，逐件挑选',browse]
  ])
 }
 // The plinth is a colonnade. The north landing stays open centrally and
 // all windows turn the corner before meeting the stone pilasters.
 function arcadeGlazing(m,d,lite=false){
  const W=41.583,D=30.516,r=5.67,q=outline(X,Z,W,D,r,9);
  for(let y of [2,Y2]){
   const h=y===2?6.144:5.052;
   function run(a,b,pierWall=false){
    const len=hypot(a[0]-b[0],a[1]-b[1]);
    if(len<.24)return;
    const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
    if((b[1]-a[1])*(x-X)-(b[0]-a[0])*(z-Z)<0)[a,b]=[b,a];
    const dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
    const p=(u,t)=>[a[0]+u*dx+t*dz,a[1]+u*dz-t*dx],angle=Math.atan2(-dz,dx);
    const bar=(u,py,v,w,height,depth,c,M)=>{
     const [x,z]=p(u,v);m.panel(x,y+py,z,w,height,depth,c,M,0,[0,angle,0])
    };
    if(pierWall){
     bar(len/2,h/2,-.041,len+.057,h,.414,ivory,stone);
     if(!lite)hitLine(p(0,-.041),p(len,-.041),y,h,.414,'shopfront');
     return
    }
    const base=.312,top=h-(y===2?.978:.736);
    const u=p(0,-.121),v=p(len,-.121);
    m.face(at(u,y+base),at(u,y+top),at(v,y+top),at(v,y+base),0xbacfe3,shopWindow);
    bar(len/2,base/2,0,len+.044,base,.386,shell10,stone);
    bar(len/2,(h+top)/2,0,len+.044,h-top,.386,ivory,stone);
    if(lite)return;
    hitLine(a,b,y,h,.387,'shopfront');
    const N=Math.ceil(len/2.438);
    for(let i=0;i<=N;i++){
     bar(i*len/N,(top+base)/2,-.112,.084,top-base,.139,graphite,metal);
     bar(i*len/N,(top+base)/2,-.024,.06,top-base,.058,champagne,metal)
    }
    for(const dy of [base+.041,top-.041]){
     bar(len/2,dy,-.114,len,.082,.139,graphite,metal);
     bar(len/2,dy,-.02,len,.048,.059,champagne,metal)
    }
    for(const index of pair10)bar(len/2,base+.014,-.061+.041*index,len,.014,.018,bronze,metal)
   }
   const pair10=[-1,1];
   ring(q,(a,b,i)=>{
    if(i%10!==9){run(a,b,i%10>=3&&i%10<=5);return}
    if(i===9){
     run(b,[X-9.717,b[1]]);
     if(y===2)run([X+9.614,a[1]],a)
    }else if(i===29){
     run(a,[X-3.172,a[1]]);run([X+3.172,b[1]],b)
    }else{
     run(a,[a[0],Z+Math.sign(a[1]-Z)*3.624]);
     run([b[0],Z+Math.sign(b[1]-Z)*3.624],b)
    }
   });
   if(lite)continue;
   for(let k of [-1,1]){
    for(let j of [-1,1]){
     const x=X+k*18.311,z=Z+j*11.852;
     pier(m,x,y,z,h,.562);
     for(let d of [-1,1])m.pole([x,y+h*.57,z],[x+1.671*d,y+h,z+d*1.214],.133,champagne,metal,12)
    }
    // Paired fluted stone entrances signal the lift and courtyard openings.
    for(let j=0;j<4;j++){
     const x=X+k*(7.814+j*.757),z=Z-14.562;
     rounded(m,x,y,z,.277,h,.633,.131,chalk10,stone);
     m.panel(x,y+h*.5,z-.343,.079,h*.92,.046,champagne,metal);
     fixed(x,y,z,.292,h,.637)
    }
   }
  }
  if(lite)return;
  for(let k of [-1,1]){

   for(let i=0;i<4;i++){
    const u=X+k*(10.365+.661*i);
    m.panel(u,5.073,Z+15.041,.291,6.165,.711,chalk10,stone);
    fixed(u,2,Z+15.041,.307,6.173,.729);
    m.panel(u,5.085,Z+15.421,.051,5.889,.047,warm,lights)
   }
   for(let j=0;j<4;j++)Skyline9.lamp(X+k*(5.808+j*2.5),7.18,Z+15.6,.51,.32,.728)
  }
 }
 function arcade(){
  const g=visibility(node('湾心酒店 · 商业街与画廊'),X,8,Z,271),m=model(g),d=near('湾心酒店 · 迎宾',X,4,Z,75,g);
  ground(m,X,Z,46,36,4.236);arcadeGlazing(m,d);
  deck(m,X,Y2,Z,42,31,5.63,.648);
  rim(m,X,Y2,Z,42,31,5.63,[[0,-34,4.54]]);
  for(let k of [-1,1])for(let j of [-1,1]){
   const x=X+14.576*k,z=Z+11.063*j;
   pier(m,x,2,z,6.144,.563);pier(m,x,Y2,z,5.095,.467);
   pot(d,x+.37,2,z+1.348*j,1.062);
   const a=X+10.411*k,b=Z+8.835*j;
   pier(m,a,2,b,6.144,.429);pier(m,a,Y2,b,5.096,.339);
   // Glazed returns at the corners keep the north/south and east/west axes open.
   for(let y of [2,Y2]){
    const h=y===2?6.127:5.027;
    rail(m,[X+17.8*k,Z+4.42*j],[X+17.8*k,Z+10.12*j],y,h,tint);
    if(!(k===1&&j===1&&y===Y2))rail(m,[X+8.88*k,Z+j*12.446],[X+14.36*k,Z+j*12.446],y,h,tint);
    fins(m,X+k*18.128,y,Z+7.214*j,5.523,h,18,sand,PI/2,.372)
   }
  }
  for(let i=-3;i<=3;i++){
   m.panel(X+i*1.861,8.038,Z,.192,.219,26.982,sand,wood);
   if(abs(i)===2)m.panel(X+i*1.861,7.921,Z,.041,.025,26.901,warm,lights)
  }
  // Timber coffers across the gallery and the street thresholds.
  for(let i=-11;i<=11;i++){
   const x=X+1.169*i;
   m.panel(x,13.671,Z,.164,.323,21.973,sand,wood);
   if(abs(i)===3||abs(i)===9)m.panel(x,13.498,Z,.047,.022,21.899,warm,lights);
   if(abs(i)>5){
    m.panel(x,8.035,Z,.217,.201,23.579,sand,wood);
    if(abs(i)===9)m.panel(x,7.921,Z,.032,.028,21.918,warm,lights)
   }
  }
  arrivals(m,d);design.lobby(m,d);
  for(let k of [-1,1]){
   const x=X+13.854*k;
   rounded(m,x,2,-90.887,6.194,.674,1.861,.836,bone,stone);
   for(let j=-3;j<=3;j++)grove(m,x+.814*j,2.66,-90.878,1.018,j+4,j===0);
   fixed(x,2,-90.887,6.189,1.31,1.864)
  }
  counter(d,-45,2,-69.11,8.642,'湾心酒店','R E C E P T I O N');
  action(-45,2,-67.179,'湾心酒店 · 入住与退房',()=>Life9.service(id),3.741);
  sanctuary(d,-45,2,-65.53,5.914,2.183);
  for(let k of [-1,1]){
   salon(d,X+8.056*k,2,-71.373,-k*PI/2,'湾心 · 大堂小坐',k===1?linen:mint);

   for(let j of [-1,1])pot(d,X+k*10.422,2,Z+6.243*j,1.117);
   // Twin storefronts face the transverse arcade.
   const x=X+13.436*k;
   counter(d,x,2,-80.217,6.41,k===1?'设计选品':'午后咖啡',k===1?'ISLAND EDIT':'COFFEE',0,k===-1,k===1?'design':'coffee');
   const select=k===1?boutique('design','湾心 · 设计选品',x,2,-80.217,[-1.39,-.46,.46,1.39],'mall'):
    boutique('coffee','湾心 · 午后咖啡',x,2,-80.217,[-1.39,-.46,.46,1.39],'cafe');
   action(x,2,-78.363,k===1?'设计选品 · 购物':'咖啡与甜点',select,2.708);
   for(let i of [-1.5,-.5,.5,1.5])lamp(d,x+1.464*i,4.782-.13*abs(i),-80.1,8.156,.315);
   if(k===1)for(let i=0;i<3;i++){
    const x=-32.56+(i-1)*1.49;
    rounded(d,x,2,-71.385,1.306,.763,1.024,.079,sand,wood);
    rounded(d,x,2.749,-71.385,1.332,.096,1.057,.096,ivory,stone);
    for(let k=0;k<3;k++)Haven.book(d,x-.199,2.845+k*.051,-71.292,.328,.252,[clay,ink,mint][k],.147*k);
    vase(d,x+.196,2.843,-71.542);fixed(x,2,-71.385,1.339,1.099,1.073)
   }
  }
  // The same three tide lines reappear at the upper pool.
  mirror(m,X,2,-78.735,7.255,5.284,2.609);
  tideLines(m,X,2,-78.734,.823);
  fixed(X,2,-78.734,4.05,4.171,3.714);
  for(let x of [-53.771,-38.408])sign(d,x,5.114,-74.89,'观景电梯','L I F T    ↑    2 – 20',2.2);
  for(let x of [-53.771,-38.408])for(let k of [-1,1])m.pole([x+k*.882,5.382,-74.89],[x+k*.882,8.16,-74.89],.012,bronze,metal,7);
  // Each freestanding wall has a commissioned print and a photograph of the island on its reverse.
  for(let i=0;i<3;i++){
   const x=X+8.864*(i-1);
   rounded(m,x,Y2,Z,6.827,4.398,.581,.276,[0xede9df,0xb2b6ad,0xe1d0bd][i],design.shell);
   design.gallery(m,d,x,i);
   fixed(x,Y2,Z,6.827,4.398,.581);
   for(let k of [-1,1]){
    const index=i+(k===1?0:3);
    design.portrait(d,x,Y2+2.25,Z+.336*k,4.172,k===1?0:PI,index,true);
    m.panel(x,Y2+4.06,Z+.696*k,4.495,.044,.111,warm,lights);
    action(x,Y2,Z+2.342*k,'画廊 · '+Art103.title(index),()=>sit('《'+Art103.title(index)+'》 · '+Art103.medium(index),x,Y2+2.217,Z+4.535*k,k>0?0:PI,.006,44))
   }
   pot(d,x+3.857,Y2,Z,1.048)
  }
  salon(d,-50,Y2,-67.823,0,'画廊 · 等候',linen);
  salon(d,-42,Y2,-67.823,0,'画廊 · 读书',mint);
  trough(d,-48.27,Y2,-61.689,13.57,.893);
  sign(m,-36.617,Y2+1.589,-62.392,'湾顶餐厅','B A Y    /    B R I D G E',2.42,PI);
  m.panel(-36.617,Y2+.831,-62.385,.105,1.663,.094,bronze,metal);
  fixed(-36.617,Y2,-62.385,.125,1.719,.124);
  m.end();d.end()
 }
 // A pitched halo with a clear view out to the bay. All four corners of
 // each member follow the same plane, including the ends at the fillet.
 // The surface used for wing landings is the visible upper face.
 function gardenRoof(m,lite=false){
  const datum=(u,v)=>roof+6.783+.068*u+.092*v;
  const outer=outline(0,-2.583,30.824,20.53,8.62,lite?6:12);
  const inner=outline(0,-2.583,29.032,18.738,7.724,lite?6:12);
  const sheets=new Map();
  function beam(row,down,h,tone,M){
   const top=row.map(([u,v])=>[X+u,datum(u,v)-down,Z+v]);
   const bottom=top.map(([x,y,z])=>[x,y-h,z]);
   m.face(...top,tone,M);
   if(!lite)m.face(...bottom,tone,M);
   ring(row,(_,b,i)=>{
    const j=(i+1)%4;
    m.face(top[i],top[j],bottom[j],bottom[i],tone,M)
   });
   if(!lite){
    const id=down+'/'+h;
    if(!sheets.has(id))sheets.set(id,Skins10.create(0,0,0,h));
    sheets.get(id)(...top)
   }
   return bottom
  }
  const quad=(xl,xr,z0,z1)=>[[xl,z0],[xl,z1],[xr,z1],[xr,z0]];
  ring(outer,(a,b,i)=>{
   const j=(i+1)%outer.length;
   const foot=beam([a,b,inner[j],inner[i]],0,.562,chalk10,stone);
   if(!lite){
    const [A,B]=foot;
    const at=(p,h)=>[p[0],p[1]+h,p[2]];
    m.face(at(A,.027),at(B,.027),at(B,-.041),at(A,-.041),graphite,metal);
    if(i%2===0)Skyline9.lamp(A[0],A[1]-.053,A[2],.303,.21,.755)
   }
  });
  const rear=-9.78,front=.433;
  for(const v of [rear,front])beam(quad(-12.161,12.161,v-.241,v+.241),.471,.513,shell10,stone);
  for(const k of [-1,1]){
   const u=9.59*k;
   // Each column lands on a mineral plinth, with a satin steel bearing
   // shoe and a darker breathing joint below the concrete crossbeam.
   for(const v of [rear,front]){
    const h=datum(u,v)-roof-.984,x=X+u,z=Z+v;
    m.panel(x,roof+h*.5,z,.486,h,.531,chalk10,stone);
    if(!lite){
     m.panel(x,roof+.148,z,.621,.296,.692,graphite,metal);
     m.panel(x,roof+h-.114,z,.564,.214,.618,champagne,metal);
     m.panel(x,roof+h-.218,z,.603,.068,.664,graphite,metal);
     fixed(x,roof,z,.619,h,.661)
    }
   }
   beam(quad(u-.195,u+.195,rear+.24,front-.24),.473,.385,0xbca78c,wood)
  }
  // Each joist returns to the inner edge of the halo. The wide centre
  // slot brings daylight to the water feature and leaves the south open.
  const end=u=>1.645+sqrt(max(0,7.724**2-max(0,abs(u)-6.792)**2));
  for(let i=-12;i<=12;i++){
   if(lite&&i%2!==0)continue;
   const u=i*.957,half=lite?.196:.113;
   const v1=-2.583-end(u-half)-.062,v2=-2.583-end(u+half)-.062;
   const front1=-2.583+end(u-half)+.062,front2=-2.583+end(u+half)+.062;
   function segment(a,b,c,d){
    beam([[u-half,a],[u-half,b],[u+half,c],[u+half,d]],.088,.383,i%4===0?shell10:0xc9bba7,i%4===0?stone:wood);
    if(!lite&&i%4===0){
     const z=(a+d)/2+.148,w=(b+c)/2-.148;
     const p=(x,v)=>[X+x,datum(x,v)-.482,Z+v];
     m.face(p(u-.033,z),p(u-.033,w),p(u+.033,w),p(u+.033,z),warm,lights)
    }
   }
   if(abs(i)<=3){
    segment(v1,-5.992,-5.992,v2);segment(front+.206,front1,front2,front+.206)
   }else segment(v1,front1,front2,v2)
  }
  beam(quad(-3.926,3.926,-6.108,-5.891),.089,.413,graphite,metal);
  for(const k of [-1,1])beam(quad(3.72*k-.098,3.72*k+.098,-5.89,front+.21),.084,.419,graphite,metal);
  // Screen the service wall without changing the 20F lift landing.
  m.panel(X,roof+2.084,Z-11.924,20.842,4.168,.395,shell10,stone);
  if(!lite){
   fixed(X,roof,Z-11.924,20.842,4.167,.395);
   for(const x of [-8.718,0,8.718]){
    const w=x?2.439:4.431,half=Math.ceil(w/.582);
    for(let i=-half;i<=half;i++){
     const u=X+x+i*(w-.08)/(half*2);
     m.panel(u,roof+2.093,Z-11.63,.065,4.011,.236,sand,wood,0,[0,.238,0])
    }
    fixed(X+x,roof,Z-11.629,w,4.126,.226)
   }
  }
 }
 // Three offset satin arcs are seated on paired stainless pins. Their
 // actual bearing heights follow the circular section on either side.
 function tideLines(m,x,y,z,s){
  rounded(m,x,y+.313,z,2.318*s,.144,1.309*s,.283,graphite,metal,5);
  rounded(m,x,y+.452,z,2.143*s,.034,1.162*s,.267,champagne,metal,5);
  for(let j=0;j<3;j++){
   const u=x+(j-1)*.114*s,v=z+(j-1)*.373*s,h=y+.526+(2.069-.156*j)*s;
   const r=(2.071-.464*j)*s;
   m.hoop(u,h,v,r,(j===1?.069:.092)*s,j===1?0xc6b092:0x9ba7ac,metal,'z',56);
   for(const k of [-1,1]){
    const dx=.437*s*k,b=h-sqrt(r*r-dx*dx);
    m.pole([u+dx,y+.474,v],[u+dx,b,v],.042*s,graphite,metal,9);
    m.disc(u+dx,y+.507,v,.088*s,.052,champagne,metal,12)
   }
  }
 }
 function crown(){
  const g=visibility(node('湾心 · 云端观景与风庭'),X,sky,Z,271),m=model(g),d=near('云端 · 细部',X,sky,Z,96,g);
  deck(m,X,sky,Z,38.92,30.18,7.15,.576);
  rim(m,X,sky,Z,38.92,30.18,7.15);
  deck(m,X,roof,Z,32.788,26.896,6.335,.751);
  rim(m,X,roof,Z,32.788,26.896,6.335);
  counter(d,X,sky,Z-3.594,8.896,'云 端','OBSERVATORY',0,true,'cloud');
  action(X,sky,Z-1.589,'云端 · 观景茶座',boutique('cloud','云端 · 观景茶座',X,sky,Z-3.594,[-1.87,-.927,0,.927,1.87],'cafe'),2.683);
  sanctuary(d,X,sky,Z+1.372,5.62);
  for(let k of [-1,1]){
   for(let z of [Z-6.71,Z+5.48]){
    pier(m,X+11.974*k,sky,z,5.663,.389);
    pot(d,X+13.104*k,sky,z,1.197);
    m.pole([X+11.974*k,sky+1.81,z],[X+9.411*k,roof-.744,z],.158,bronze,metal)
   }
   salon(d,X+6.381*k,sky,Z+6.996,0,'云端 · 高空远眺');
   gardenBand(m,X+8.67*k,sky,Z+13.52,8.578,25+k);
   for(let j=-3;j<=3;j++){
    const a=PI*j/12,u=X+k*(11.2+6.56*cos(a)),v=Z+8.41*sin(a);
    rounded(m,u,sky,v,2.83,.753,2.91,1.39,shell10,stone,4);
    fixed(u,sky,v,2.421,1.14,2.48);
    grove(m,u,sky+.714,v,j%3===0?1.585:1.295,j+15,j%3===0)
   }
   salon(d,X+6.159*k,roof,Z+4.536,0,'风庭 · 屋顶小坐');
   gardenBand(m,X+6.281*k,roof,Z+12.356,6.673,65+k);
   for(let j=0;j<3;j++){
    const x=X+k*(12.473+.912*sin(j*1.8)),z=Z+3.638+2.717*j;
    rounded(m,x,roof,z,3.195,.718,3.212,1.548,shell10,stone,5);
    fixed(x,roof,z,2.727,1.443,2.811);
    grove(m,x,roof+.72,z,1.119+.537*(j%2),56+j,true)
   }
  }
  for(let y of [sky,roof])action(X,y,Z+11.75,'观景台 · 取景',()=>Trips.pick('月牙湾 · 高空取景','从天际看海，或换到临港一侧。',[
   ['朝海湾','空格将照片收进纪念册',()=>sit('月牙湾',X,y+1.613,Z+(y===sky?15.129:13.388),2.673,-.731,58),true],
   ['朝码头','从海上迎接下一班船',()=>sit('潮汀码头',X,y+1.73,Z-(y===sky?15.189:13.433),1.026,-.743,58)],
   ['选择时刻','看看夜间的灯火',()=>skyMenu()]
  ]),2.857);
  gardenRoof(m);design.garden(m,d);
  for(let k of [-1,1]){
   const x=X+11.75*k;
   rounded(m,x,roof,Z-3,3.151,.623,7.681,1.413,ivory,stone);
   fixed(x,roof,Z-3,3.151,.788,7.681);
   for(let j=0;j<9;j++)grove(m,x,roof+.616,Z-6+j*.723,j===3?1.539:.933,19+j,j===3)
  }
  mirror(m,X,roof,Z-2.881,12.574,6.227,3.083);
  tideLines(m,X,roof,Z-2.372,1);
  fixed(X,roof,Z-2.372,4.579,4.859,1.42);
  m.end();d.end()
 }
 // One shared range gate keeps the podium, crown and lift cores together.
 // From the outer islands use a single low-frequency silhouette.
 function distanceModel(){
  const far=node('湾心 · 天际轮廓'),m=model(far,false);
  // Same opening dimensions and open balcony as the close geometry.
  // A single recessed back wall replaces furniture, never the window.
  for(let i=0;i<rooms.length;i++){
   const r=rooms[i],{y,W,D,garden,shift}=r,x=X+shift;
   const {opening,k:side}=bayShape(r);
   rounded(m,x,y-.548,Z,W,.548,D,6.331,chalk10,stone,4);
   skin(m,r,i,true);
   if(garden)belt(m,outline(x,Z,W+.386,D+.386,6.512,5),y-.71,.56,ivory,stone);
   m.panel(X,y+2.041,Z-1.126,22.72,4.081,12.26,0x46515a,mat);
   m.panel(X,y+3.742,Z+7.215,23.287,.704,.413,ivory,stone);
   for(const k of [-1,1]){
    const u=X+6.327*k;
    const pane=(a,h)=>[X+a*k,y+h,Z+7.28];
    const l=k===1?10.378:1.429,p=k===1?1.429:10.378;
    m.face(pane(l,.093),pane(l,3.12),pane(p,3.12),pane(p,.093),0xabc6dd,suiteWindow);
    m.panel(u,y+3.732,Z+9.469,8.432,.673,4.24,ivory,stone);
    m.panel(u,y+3.305,Z+11.477,8.286,.137,.331,0xa99578,wood);
    m.panel(X+k*10.353,y+2.038,Z+9.409,.431,4.076,4.211,ivory,stone);
    m.panel(X+k*2.465,y+1.701,Z+8.219,.411,3.402,1.792,shell10,stone);
    const curtain=1.34+hash(42+k,i)*3.07;
    m.panel(X+k*(10.3-curtain/2),y+1.658,Z+6.94,curtain,3.275,.084,bone,fabric);
    if(k!==side||garden||i%4===2){
     const w=k===side?3.076:(garden?5.47:4.425),cx=X+k*(opening(k)-.352-w/2),z=Z+D/2-.777;
     m.panel(cx,y+.327,z,w,.654,.86,ivory,stone);
     for(let n=0;n<4;n++){
      const x0=cx-w*.5+w*(n+.5)/4,h=.25+.42*hash(n+i,77);
      m.panel(x0,y+.672+h/2,z,w*.266,h,.772,n%2?0x55765f:0x728b64,mat)
     }
    }
    m.panel(X+k*5.27,y+1.971,Z-10.023,5.476,4.334,3.823,graphite,mat)
   }
   const q=outline(x,Z,W-.351,D-.351,6.128,4);
   belt(m,q,y+.041,1.14,0x9db4bf,glass);
   belt(m,q,y+1.166,.066,champagne,metal)
  }
  for(const [y,w,d,r,thick,h] of [[2,46,36,4.236,.47,6.152],[Y2,42,31,5.63,.648,5.052],[sky,38.92,30.18,7.15,.576,5.649],[roof,32.788,26.896,6.335,.751,0]]){
   rounded(m,X,y-thick,Z,w,thick,d,r,ivory,stone,5);
   if(h)for(const k of [-1,1])for(const j of [-1,1])m.panel(X+11.976*k,y+h/2,Z+6.118*j,.735,h,.726,ivory,stone)
  }
  arcadeGlazing(m,null,true);
  rounded(m,X,2,Z-4.476,20.606,F-2,13.605,2.02,0x4d5f67,mat,2);
  m.panel(-45,2.571,-69.11,8.642,1.145,1.012,ivory,stone);
  m.panel(X-2.27,Y2+.547,-61.689,13.57,1.097,.899,0x567562,mat);
  for(const j of [-1,0,1])m.panel(X+j*8.864,Y2+2.199,Z,6.827,4.398,.581,chalk10,stone);
  for(const s of [-1,1])m.panel(X+s*12.445,5.073,Z+15.041,1.83,6.165,.711,chalk10,stone);
  rounded(m,-45.234,6.552,-59.826,16.12,.424,5.496,.779,ivory,stone,4);
  for(const s of [-1,1]){
   m.panel(-45.234+s*7.036,4.231,-59.481,.492,4.462,.614,shell10,stone);
   m.panel(X+s*13.414,2.46,-60.144,6.757,.899,1.772,0x536f59,mat);
   m.panel(X+s*5,sky+5.2,Z-11.517,4.4,10.418,1.02,graphite,metal);
   m.panel(X+s*6.38,sky+.62,Z+13.421,7.154,1.218,1.066,0x547859,mat);
   m.panel(X+s*6.16,roof+.68,Z+12.319,5.147,1.344,1.116,0x638160,mat)
  }
  gardenRoof(m,true);
  m.end();
  const selection=root.children.filter(o=>['湾心酒店 · 商业街与画廊','湾心 · 立体花园','湾心 · 云端观景与风庭','湾心 · 电梯间'].includes(o.name));
  detailCallbacks.push(({position:p},q)=>{
   const d=hypot(p.x-X,p.y-49,p.z-Z),near=d<(q===0?172:q===1?206:249);
   for(let v of selection)v.visible=near;
   far.visible=!near&&d<1360
  })
 }
 function integrate(){
  // Preserve the private V9 array in the original keysAndShades closure.
  // Wrappers compose with the other districts irrespective of script order.
  const old={...Resort9};
  Resort9.hotelRooms=old.hotelRooms.concat(rooms);
  Resort9.roomHere=(...a)=>roomHere(...a)||old.roomHere(...a);
  Resort9.allowedAt=(...a)=>allowedAt(...a)&&old.allowedAt(...a);
  for(let [name,fn] of Object.entries({visit,enterHotel,lift,bed:(h,n)=>rooms[+n-1]?.bed||null})){
   Resort9[name]=(hotel,...args)=>hotel===id?fn(hotel,...args):old[name](hotel,...args)
  }
  Trips.handlers.push(doors);
  Trips.point(id,'湾心酒店',front.x,2,front.z,front.yaw,front.pitch,'在前台领取房卡。穿过两侧商廊，乘观景电梯上楼。',6);
  Trips.point('bayLounge','浮光酒廊',.12,Y2,-35.311,2.907,-.052,'沿餐厅西侧楼梯或湾心画廊的空桥上来，水镜边可以小坐。');
  Trips.point('bayGallery','湾心画廊',-36.174,Y2,-65.36,-.614,.052,'二楼看海岛绘画和摄影，东南侧空桥通往湾顶餐厅。');
  Trips.point('bayView','云端观景台',X,sky,Z+8.62,2.851,-.144,'在十九层看海，或乘观景电梯上一层。');
  Trips.point('bayRoof','风庭天台',X,roof,Z+7.1,2.883,-.191,'二十层屋顶花园，临海一侧可以取景。')
 }
 restaurant();port();bridge();arcade();buildSuites();crown();
 const lifts=visibility(node('湾心 · 电梯间'),X,48,Z-11,271),booth=model(lifts);
 levels10.forEach((y,i)=>{
  const stop=near('湾心 · '+(i+1)+'F 候梯厅',X,y+1.58,Z-11,29,lifts);
  elevator(stop,y,i===19?4.14:levels10[i+1]-y-.49,i,booth);stop.end()
 });
 booth.end();
 distanceModel();integrate();
 return {root,rooms,hotelRooms:rooms,roomHere,allowedAt,enterHotel,visit,lift,levels:levels10,actions,front,design,warmVanity}
})();
