// Moon Bay · the sea baths, tidal circuit, double flume and overwater tea house.
// All dimensions are metres. The original landing points, low water levels
// and neighbouring structures are shared with the earlier bay.
const MoonBay10=(()=>{
 const {model,draw,phong,finish,group:make,action,visibility,lerp:L,smooth:S,hash}=R8;
 const root=make('月牙湾 · 海浴场'),previous=frame.clone();setFrame();
 const shell=0xede7d9,porcelain=0xf7f4eb,linen=0xf8f0dd,biscuit=0xd5c5a8,
   fog=0xc6bfaf,ash=0xada79d,smoke=0x80776d,tobacco=0x80654f,deep=0x173546,
   ink=0x183c52,indigo=0x305770,seaGlass=0x769993,rope=0xe3d6bb,metal=0x514b42,
   iron=0x354549,bronze=0x887359,champagne=0xbda778,pewter=0x999f9f;
 const stone=finish('月牙湾 · 贝壳石',islandTextures.stone,[.365,.424,.329],3.65,.062,41,0x43413c,.883);
 const oak=finish('月牙湾 · 银灰柚木',islandTextures.deck,[.278,.455,.319],4.89,.067,31,0x36332e,.907);
 const walnut=finish('月牙湾 · 碳化木',islandTextures.wood,[.442,.625,.341],5.161,.061,31,0x3b332b,.697);
 const fabric=finish('月牙湾 · 航海帆布',islandTextures.fabric,[1.77,1.61,1.37],2.651,.121,19,0x2a2422,.818);
 const patina=phong('细拉丝古铜',0xffffff,89,0x94856d,{vertexColors:true}),smooth=phong('烤漆铝材',0xffffff,97,0x838f8b,{vertexColors:true});
 const enamel=phong('湿润陶釉',0xffffff,106,0x8b958f,{vertexColors:true});
 const glass=phong('烟灰低铁玻璃',0xffffff,119,0x8eb6c7,{vertexColors:true,transparent:true,opacity:.213,depthWrite:false});
 const light=phong('2700 K · 暖光',0xffe5ba,34,0x654320,{emissive:0xffb865,emissiveIntensity:.153});
 const glow=R8.luminous,flat=R8.plain,blush=0xffd294;
 const batches=new Map(),obstacles=[],leds=[],pools=[],settings=[],recliners=[];
 const metrics={floats:0,slats:0,glasses:0};
 const bin=new T.BoxGeometry(),slender=new T.CylinderGeometry(1,1,1,9),cylinder=new T.CylinderGeometry(1,1,1,21);
 const sphere=new T.SphereGeometry(1,15,9),chip=new T.IcosahedronGeometry(1,0);
 const ring=new T.TorusGeometry(1,.057,6,30).rotateX(-PI/2),loop=new T.TorusGeometry(1,.104,6,24);
 const bolt=phong('甲板五金',0xffffff,79,0x877a67),wood=phong('板件',0xffffff,41,0x48433c);
 const powder=phong('海盐陶瓷',0xffffff,78,0x928378);
 const plane=new T.PlaneGeometry(1,1).rotateX(-PI/2);
 const shade=new T.MeshBasicMaterial({map:shadowMat.map,transparent:true,depthWrite:false,opacity:.619});
 const loc=(x,y,z,a=0)=>new T.Matrix4().makeRotationY(a).setPosition(x,y,z);
 const unitQ=new T.Quaternion(),angleQ=new T.Quaternion(),E=new T.Euler(),pt=new V(),size=new V();
 const pose=(x,z,a,u,v)=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)];
 const roundVec=(x,y,z,r,a)=>[x+r*cos(a),y,z+r*sin(a)];
 // Stage small, recurring pieces by area. No per-frame matrix rebuilding
 // for the stationary guard rails, bronze screws or deck inserts.
 function placePart(g,m,x,y,z,w,h,d,tint,rot=null,reach=86,casts=false){
   const q=rot?.isQuaternion?rot:rot?angleQ.setFromEuler(E.set(...rot,'YXZ')):unitQ;
   const tr=new T.Matrix4().compose(pt.set(x,y,z),q,size.set(w,h,d)).premultiply(frame);
   const X=tr.elements[12],Z=tr.elements[14],sector=Z<21?0:X>5?1:X< -23?2:3;
   reach=reach<63?62:92;
   const key=[g.id,m.id,sector,reach,+casts].join('/');
   let b=batches.get(key);
   if(!b)batches.set(key,b={g,m,reach,casts,transforms:[],colors:[]});
   b.transforms.push(tr);b.colors.push(tint)
 }
 function pipe(a,b,r,c,m=bolt,reach=97){
   let d=pt.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]),h=d.length();if(h<.0001)return;
   const q=angleQ.setFromUnitVectors(Y,d.normalize());
   placePart(slender,m,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r,h,r,c,q,reach)
 }
 function batch(){
   for(let b of batches.values()){
    // Finish shaders multiply face colour and instance tint. Unit meshes
    // shared by mattresses, tables and rails need an explicit neutral channel.
    if(b.m.vertexColors&&!b.g.getAttribute('color')){
      const n=b.g.attributes.position.count;
      b.g.setAttribute('color',new T.BufferAttribute(new Uint8Array(3*n).fill(255),3,true))
    }
    const o=new T.InstancedMesh(b.g,b.m,b.transforms.length);
    b.transforms.forEach((p,i)=>{o.setMatrixAt(i,p);o.setColorAt(i,color(b.colors[i]))});
    o.name='月牙湾 · '+b.m.name;o.receiveShadow=!b.m.transparent;o.castShadow=b.casts;
    root.add(o);o.computeBoundingSphere();const s=o.boundingSphere;
    visibility(o,s.center.x,s.center.y,s.center.z,s.radius+b.reach)
   }
   batches.clear()
 }
 function sector(name,x,y,z,near=84,far=417){
   const shell=visibility(make(name,root),x,y,z,far);
   const details=visibility(make(name+' · 五金与边饰',shell),x,y,z,near);
   const m=model(shell),n=model(details,false);
   return {shell,details,m,n,finish(){m.end();n.end()}}
 }
 function shadow(x,y,z,w,d,a=0){
    placePart(plane,shade,x,y+.016,z,w,1,d,0x202625,[0,a,0],99)
 }
 function wash(x,y,z,w,d,a=0,power=.31,c=0xffbd7a){
    pools.push([loc(x,y+.026,z,a).scale(new V(w,1,d)).premultiply(frame),c,power])
 }
 function glowAt(x,y,z,r,p=.71,far=false,c=0xffbe78){
   const v=new V(x,y,z).applyMatrix4(frame);
   leds.push([v.x,v.y,v.z,r,p,c]);
   if(far)Skyline9.lamp(v.x,v.y,v.z,.57*p,.182,r*.477)
 }
 function shape(x,z,w,d,a=0){
    obstacles.push([x,z,w*.5+.83,d*.5+.83,cos(a),sin(a)])
 }
 game.bayObstructed=(x,z)=>{
   if(x< -60||x>76||z< -22||z>95)return false;
   for(let [u,v,w,d,c,s] of obstacles){
    if(abs((x-u)*c-(z-v)*s)<w&&abs((x-u)*s+(z-v)*c)<d)return true
   }
   return false
 };
 function stop(x,z,w,d,b,t,kind='structure',a=0){bodyAt(x,z,w,d,b,t,kind,a/rad)}
 function slab(x,z,w,d,y,h,a=0){R8.floor(x,z,w,d,y,h,a/rad)}
 function cap(m,x,y,z,r,c=bronze){
   m.disc(x,y,z,r,.082,c,patina,15);
   m.disc(x,y+.047,z,r*.79,.022,champagne,patina,15)
 }
 function hardware(x,y,z,r=.021){
   placePart(cylinder,bolt,x,y,z,r,.011,r,pewter,null,46);
   placePart(bin,bolt,x,y+.006,z,r*1.211,.003,.003,iron,[0,x*.722+z*.31,0],46)
 }
 function frameBetween(m,p,q,w,d,c,material=walnut){
   const u=new V(...q).sub(new V(...p)),l=u.length();
   if(l<.001)return;
   const r=new T.Quaternion().setFromUnitVectors(Y,u.normalize());
   m.primitive(bin,(p[0]+q[0])*.5,(p[1]+q[1])*.5,(p[2]+q[2])*.5,w,l,d,c,material,r)
 }
 // Indexed doubly-curved sheet, with a real UV chart for every fabric panel.
 function sheet(parent,title,m,nu,nv,fn,tint=porcelain,cast=true,editable=false){
   const coords=[],inks=[],uv=[],ix=[];
   for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
     const u=i/nu,v=j/nv,p=fn(u,v),k=i+j*(nu+1);
     coords.push(p[0],p[1],p[2]);uv.push(u,v);
     let c=color(typeof tint==='function'?tint(u,v):tint,p[3]??1);
     inks.push(c.r,c.g,c.b);
     if(i&&j)ix.push(k-nu-2,k-nu-1,k,k-nu-2,k,k-1)
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(coords,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setAttribute('color',new T.Float32BufferAttribute(inks,3));
   g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
   if(editable){g.attributes.position.setUsage(T.DynamicDrawUsage);g.attributes.normal.setUsage(T.DynamicDrawUsage)}
   return parent?draw(parent,g,m,title,cast):g
 }
 // No extra scene lights. The same dusk and wave uniforms used by the water
 // drive the undercroft caustics, warm soffits and diffuse local spill.
 function shoreline(m,glassMode=false){
   const polished=m===patina||m===bolt,porcelainTint=(m===smooth||m===powder||m===enamel);
   const init=m.onBeforeCompile,key=m.customProgramCacheKey();
   m.userData.islandLight=true;m.customProgramCacheKey=()=>key+'-sea-baths-'+(+glassMode)+(+polished)+(+porcelainTint);
   m.onBeforeCompile=(sh,...args)=>{
     init.call(m,sh,...args);
     Object.assign(sh.uniforms,{bathFlow:{value:seaTiles},bathGrit:{value:lut},bathDusk:nightMix,bathNight:midnight9,bathT:waveTime});
     const prefix='varying vec3 bathPoint;\n';
     sh.vertexShader=prefix+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      vec4 bathLocal=vec4(transformed,1.);
      #ifdef USE_INSTANCING
       bathLocal=instanceMatrix*bathLocal;
      #endif
      bathPoint=(modelMatrix*bathLocal).xyz;
     `);
     sh.fragmentShader=prefix+'uniform sampler2D bathFlow,bathGrit;uniform float bathDusk,bathNight,bathT;\n'+sh.fragmentShader;
     sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
       vec3 seatNormal=inverseTransformDirection(normal,viewMatrix);
       float wing10=1.-smoothstep(8.,13.7,length((bathPoint.xz-vec2(30.16,73.4))*vec2(.92,1.215)));
       float tower10=1.-smoothstep(4.9,11.,length(bathPoint.xz-vec2(-31.,62.)));
       float sealight=1.-smoothstep(.56,3.46,bathPoint.y);
       vec2 p10=bathPoint.xz+vec2(.23,.17)*bathPoint.y;
       vec4 w10=texture2D(bathFlow,p10*.094+bathT*.019);
       float refract10=texture2D(bathFlow,p10*.173+w10.xy*.037-bathT*.014).a;
       float light10=smoothstep(.38,.87,w10.b*.486+refract10*.739);
       vec3 golden=vec3(.928,.663,.429);
       vec3 haze10=vec3(.026,.142,.153)*(.28+light10*.953)*sealight*(.712-.466*seatNormal.y);
       float d10=.173+.503*wing10+.383*tower10;
       float nearStrip=exp(-.619*abs(bathPoint.y-1.648))*(.38+.54*w10.y);
       float under=(.33+.67*max(.0,-seatNormal.y))*(.76+.21*w10.w);
       reflectedLight.indirectDiffuse+=diffuseColor.rgb*(
        haze10*(1.-bathDusk*.75)+d10*(
        (.106+.102*under)*vec3(.87,.92,.93)+golden*(.235+.384*nearStrip+.124*under)*bathDusk));
       // Soft indirect occlusion under the two landings, with a
       // continuous strip spilling onto the polished stair treads.
       float casts10=smoothstep(.74,1.87,bathPoint.y)* (1.-smoothstep(7.83,8.58,bathPoint.y));
       float side10=(1.-smoothstep(.8,2.3,abs(bathPoint.x+30.6)))*(1.-smoothstep(2.68,4.9,abs(bathPoint.z-61.34)));
       reflectedLight.indirectDiffuse*=1.-.43*casts10*side10*(1.-.26*bathDusk);
       float portal10=length((bathPoint.xz-vec2(-27.707,62.))*vec2(.41,.617));
       float pool10=tower10*(.072+.197*(1.-smoothstep(0.,1.92,portal10)));
       float roof10=smoothstep(8.39,12.44,bathPoint.y);
       reflectedLight.indirectDiffuse+=diffuseColor.rgb*golden*bathDusk*(pool10+.231*tower10*roof10);
       reflectedLight.directSpecular*=.811;
     `);
     if(m===fabric)sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       // Fade fibres when the warp and weft become finer than a pixel.
       vec2 weaveUV10=(millP.xz+millP.y*vec2(.769,.661))*175.;
       vec2 footprint10=fwidth(weaveUV10);
       float close10=1.-smoothstep(.21,1.44,max(footprint10.x,footprint10.y));
       vec2 threads10=sin(weaveUV10*6.283);
       vec3 fuzz10=texture2D(bathGrit,(millP.xz+millP.y*vec2(.773,1.847))*1.91).rgb-.5;
       diffuseColor.rgb*=.974+.144*fuzz10.z+.145*close10*(threads10.x*threads10.y);
       normal=normalize(normal+fuzz10*.133+vec3(threads10,0.)*.056*close10);
     `);
     if(polished||porcelainTint)sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 ray10=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
       vec2 grit10=vec2(bathPoint.x+bathPoint.z*.73,bathPoint.y+.137*bathPoint.z);
       vec3 brush10=texture2D(bathGrit,grit10*vec2(.343,4.718)).rgb;
       float f10=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),.001,1.),2.37);
       float stripe10=.84+.154*brush10.r+.129*brush10.g;
       float d10sky=ray10.y+.023*(brush10.x-.5)+.025*sin(14.*ray10.x+6.*ray10.z);
       vec3 sky10=mix(vec3(.767,.813,.823),vec3(.142,.337,.591),smoothstep(.065,.863,d10sky));
       vec3 sea10=mix(vec3(.207,.427,.458),vec3(.187,.184,.144),smoothstep(-.372,.01,d10sky));
       vec3 refl10=mix(sea10,sky10,smoothstep(-.078,.152,d10sky));
       refl10*=1.-.877*bathDusk;
       float ledray10=1.-smoothstep(.017,.119,abs(d10sky-.334));
       refl10+=golden*ledray10*(.068+.316*bathDusk);
       vec3 fmt10=${polished?'mix(vec3(.47),min(vec3(1.),1.56*sqrt(diffuseColor.rgb)),.816)':'mix(diffuseColor.rgb,vec3(1.),.741)'};
       float spread10=${polished?'.347+.39*f10':'.051+.187*f10'};
       outgoingLight=mix(outgoingLight*stripe10,refl10*fmt10,spread10);
       #include <opaque_fragment>`);
     if(glassMode)sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 view10=normalize(vViewPosition);
       vec3 ray10=inverseTransformDirection(reflect(-view10,normal),viewMatrix);
       float graze=pow(1.-abs(dot(normal,view10)),2.37);
       vec3 glassSky=mix(vec3(.34,.657,.836),vec3(.567,.284,.236),bathDusk);
       glassSky=mix(glassSky,vec3(.023,.053,.098),bathNight);
       outgoingLight=mix(outgoingLight,glassSky*(.64+.327*ray10.y),.43+graze*.49);
       diffuseColor.a=.104+.438*graze;
       #include <opaque_fragment>`)
   }
 }
 for(let q of [oak,walnut,stone,patina,smooth,fabric,enamel,bolt,wood,powder])shoreline(q);
 shoreline(glass,true);
 function lights(){
    const pos=[],rgba=[];
    for(let [x,y,z,r,p,c] of leds){
     const col=color(c).convertLinearToSRGB();pos.push(x,y,z);rgba.push(r,col.r*p,col.g*p,col.b*p)
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('cast10',new T.Float32BufferAttribute(rgba,4));
    const lanterns=new T.Points(g,new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      uniforms:{dusk10:nightMix,scale10:{value:600}},
      vertexShader:`attribute vec4 cast10;uniform float dusk10,scale10;varying vec3 ink10;
       void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        float d=max(.3,-eye.z);eye.z+=min(.105,cast10.x*.115);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(cast10.x*scale10/d,1.8,91.);
        ink10=cast10.yzw*dusk10*smoothstep(.93,2.673,d);
       }`,
      fragmentShader:`varying vec3 ink10;void main(){
       float r=length(gl_PointCoord-.5);
       gl_FragColor=vec4(ink10,(.91*exp(-17.*r)+.227*exp(-31.*r*r))*(1.-smoothstep(.32,.5,r)));
      }`
    }));
    lanterns.renderOrder=7;root.add(lanterns);
    const mat=new T.ShaderMaterial({depthWrite:false,transparent:true,blending:T.AdditiveBlending,
     uniforms:{evening10:nightMix},vertexShader:`varying vec2 rad10;varying vec3 enamel10;
      void main(){
       rad10=position.xz*2.;enamel10=instanceColor;
       gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
      fragmentShader:`varying vec2 rad10;varying vec3 enamel10;uniform float evening10;
       void main(){float q=max(0.,1.-dot(rad10,rad10));gl_FragColor=vec4(enamel10,evening10*q*q*q);}`
    });
    const deckLights=new T.InstancedMesh(plane,mat,pools.length);
    pools.forEach(([tr,c,p],i)=>{deckLights.setMatrixAt(i,tr);deckLights.setColorAt(i,color(c).convertLinearToSRGB().multiplyScalar(p))});
    deckLights.computeBoundingSphere();deckLights.renderOrder=1;root.add(deckLights);
    detailCallbacks.push((camera,q)=>{
      const e=camera.position,d2=e.x**2+e.y**2+(e.z-43)**2;
      root.visible=!game.inside()&&d2<468**2;
      light.emissiveIntensity=.112+nightMix.value*1.921;
      lanterns.visible=nightMix.value>.024&&d2<221**2;
      deckLights.visible=d2<184**2&&nightMix.value>.027;
      lanterns.material.uniforms.scale10.value=canv.height*.893
    })
 }
 function rideLerp(o,a,b,u){
    u=S(0,1,u);
    for(let k of ['x','y','z','pitch'])o[k]=L(a[k],b[k],u);
    o.yaw=a.yaw+shortAngle(b.yaw-a.yaw)*u
 }
 function atEnd(v,range=3){
   return safeSite(v.x,v.z,v.y,false,range,state.peer)||v
 }
 function pier(m,x,z,y,r=.156,top=.244){
   const foot=groundY(x,z);
   if(foot<y-.086){
    m.pole([x,min(-.216,foot-.327),z],[x,y-.122,z],r,iron,smooth,10);
    m.disc(x,y-.357,z,r*1.19,.331,smoke,walnut,12);
    stop(x,z,r*2,r*2,min(-1.63,foot-.242),y-.111,'post')
   }
   if(top>.024){
    m.disc(x,y+top*.5,z,r,top,metal,patina,12);
    m.disc(x,y+top-.072,z,r*1.031,.063,champagne,patina,13);
    stop(x,z,r*2,r*2,y-.064,y+top,'post')
   }
 }
 function bollard(m,x,z,y,r=.126,h=.654){
    m.disc(x,y+h*.45,z,r,h*.891,iron,patina,9);
    m.disc(x,y+.044,z,r*1.24,.077,bronze,patina,12);
    m.disc(x,y+h*.879,z,r*.953,h*.173,porcelain,light,13);
    cap(m,x,y+h,z,r*1.174);
    stop(x,z,.232,.232,y-.053,y+h+.058,'post');
    glowAt(x,y+h*.901,z,1.81,.82,true);
    wash(x,y,z,3.164,2.844,0,.257)
 }
 function rail(m,a,b,y,h=1.028,type='cable'){
    const length=hypot(b[0]-a[0],b[1]-a[1]);if(length<.136)return;
    const steps=Math.ceil(length/2.176),point=(j,k)=>[L(a[0],b[0],j/steps),y+k,L(a[1],b[1],j/steps)];
    for(let j=0;j<=steps;j++){
     m.pole(point(j,-.049),point(j,h),.038,bronze,patina,10);
     const [x,yy,z]=point(j,0);
     m.disc(x,y+.041,z,.077,.073,metal,patina,9);
     if(j&&type==='glass')m.face(point(j-1,.093),point(j,.093),point(j,h-.067),point(j-1,h-.067),0xa3d3d8,glass)
    }
    if(type!=='glass')for(let j=1;j<4;j++)m.pole(point(0,h*j/4),point(steps,h*j/4),.012,pewter,patina,6);
    m.pole(point(0,h),point(steps,h),.052,ash,oak,10);
    m.pole(point(0,h-.062),point(steps,h-.062),.016,champagne,patina,6);
    railBody(a,b,.112,y-.058,y+h+.055)
 }
 // A pontoon is a hollow edge trim around cross-laid teak, with a shadow
 // reveal, a marine-rubber rubbing strake and separately capped cleats.
 function patio(m,n,x,z,w,d,y,deepBox=.487,sea=true,flip=false){
   const h=deepBox;
   m.panel(x,y-h*.5-.035,z,w-.129,h,d-.129,deep,smooth,.08);
   m.panel(x,y-.136,z,w,.162,d,ash,oak,.037);
   m.panel(x,y-.057,z,w-.047,.09,d-.047,smoke,walnut);
   for(let k of [-1,1]){
     m.panel(x,y-.255,z+k*(d*.5-.038),w-.233,.112,.123,iron,smooth,.042);
     m.panel(x+k*(w*.5-.038),y-.255,z,.123,.112,d-.234,iron,smooth,.042);
     n.panel(x,y-.151,z+k*(d*.5+.01),w-.273,.031,.021,champagne,patina);
     n.panel(x+k*(w*.5+.01),y-.151,z,.021,.031,d-.274,champagne,patina);
   }
   const count=Math.ceil((flip?w:d)/.226);
   const sw=(flip?w:d)-.43,pitch=sw/count;
   for(let j=0;j<count;j++){
      const v=(j+.5)*pitch-sw*.5;
      const tint=color(fog,.841+.252*hash(j,Math.round((x+z)*9)));
      m.panel(x+(flip?v:0),y-.032,z+(flip?0:v),flip?pitch-.009:w-.398,.064,flip?d-.398:pitch-.009,tint,oak);
      for(let k of [-1,1]){
       const u=(flip?d:w)*.5-.273;
       if(j%2===0)hardware(x+(flip?v:k*u),y+.003,z+(flip?k*u:v),.012)
      }
   }
   for(let k of [-1,1]){
     m.panel(x,y-.034,z+(d*.5-.111)*k,w-.421,.068,.182,0xc2b197,oak);
     m.panel(x+(w*.5-.111)*k,y-.034,z,.183,.068,d-.043,0xc2b197,oak)
   }
   metrics.slats+=count;
   if(sea){game.floor(x,z,w,d,0,y);shape(x,z,w,d)}
   else slab(x,z,w,d,y,deepBox+.036)
 }
 function rescueRing(m,x,y,z,angle=0){
   const ring=(a,r)=>[x+r*cos(a)*cos(angle),y+r*sin(a),z-r*cos(a)*sin(angle)];
   for(let j=0;j<32;j++){
    const a=TAU*j/32,b=TAU*(j+1)/32;
    m.pole(ring(a,.298),ring(b,.298),.072,j%8<2?linen:0xa75432,smooth,8);
    m.pole(ring(a,.439),ring(b,.439),.014,rope,fabric,5);
    if(j%8===1)m.pole(ring(a,.356),ring(a,.442),.028,rope,fabric,6)
   }
 }

 // Curved gangways are sampled in arc-length space. The outer beams, brass
 // inlays, handrails and collision strips use the same local frame.
 const bridges=[];
 function gangway(st,title,knots,width,rails=true){
   const {m,n}=st;
   const curve=new T.CatmullRomCurve3(knots.map(p=>new V(...p)),false,'centripetal');
   curve.arcLengthDivisions=317;curve.updateArcLengths();
   const length=curve.getLength();
   const point=(u,shift=0,h=0)=>{
      const p=curve.getPointAt(clamp(u,0,1)),t=curve.getTangentAt(clamp(u,0,1));t.y=0;t.normalize();
      return [p.x+shift*t.z,p.y+h,p.z-shift*t.x]
   };
   const w=width/2,count=Math.ceil(length/.247);
   const frames=Math.ceil(length/1.164),posts=Math.ceil(length/3.31);
   for(let i=0;i<frames;i++){
     const a=i/frames,b=(i+1)/frames,A=point(a),B=point(b);
     const ang=Math.atan2(B[0]-A[0],B[2]-A[2]),d=hypot(B[0]-A[0],B[2]-A[2]);
     const X=(A[0]+B[0])/2,Z=(A[2]+B[2])/2,Y=(A[1]+B[1])/2;
     game.floor(X,Z,width,d+.12,ang/rad,Y);shape(X,Z,width,d+.12,ang);
     m.face(point(a,-w,-.101),point(a,w,-.101),point(b,w,-.101),point(b,-w,-.101),iron,smooth);
     for(let k of [-1,1]){
       const v=(w-.11)*k,T=(t,d,y)=>point(t,k*d,y);
       m.face(T(a,w,.0),T(a,w,-.373),T(b,w,-.373),T(b,w,.0),smoke,walnut);
       m.face(T(a,w,-.188),T(a,w-.009,-.281),T(b,w-.009,-.281),T(b,w,-.188),champagne,patina);
       m.face(T(a,w,-.001),T(a,w-.174,-.001),T(b,w-.174,-.001),T(b,w,-.001),ash,oak);
       n.face(T(a,w-.212,.009),T(a,w-.241,.009),T(b,w-.241,.009),T(b,w-.212,.009),champagne,patina);
       if(rails){
         m.pole(point(a,v,.956),point(b,v,.956),.046,ash,oak,10);
         n.pole(point(a,v,.893),point(b,v,.893),.013,porcelain,light,6);
         for(let r of [.249,.437,.628])n.pole(point(a,v,r),point(b,v,r),.011,bronze,patina,6);
         const p=point(a,v),q=point(b,v);
         railBody([p[0],p[2]],[q[0],q[2]],.097,Y-.16,Y+1.01)
       }
     }
   }
   for(let i=0;i<count;i++){
     const a=(i+.017)/count,b=(i+.982)/count,edge=w-.178;
     const tint=color(fog,.797+.243*hash(i,3));
     m.face(point(a,-edge),point(a,edge),point(b,edge),point(b,-edge),tint,oak);
     if(i%2===0)for(let k of [-1,1])hardware(...point((a+b)*.5,k*(edge-.128),.002),.013)
   }
   for(let i=0;i<=posts;i++){
    const t=clamp(i/posts,.023,.977);
    for(let k of [-1,1]){
      let [x,y,z]=point(t,k*(w-.11));
      pier(m,x,z,y,.115,0);
      if(rails){
       m.disc(x,y+.488,z,.049,.974,bronze,patina,9);n.disc(x,y+.127,z,.081,.262,metal,patina,9);
       n.disc(x,y+.723,z,.058,.073,champagne,patina,9);
       if(i%2===0){
        n.disc(x,y+.787,z,.061,.101,porcelain,light,9);
        glowAt(x,y+.788,z,1.515,.611,true);
        const p=point(t,k*(w-.44));wash(p[0],p[1],p[2],2.853,2.815)
       }
      }else if(i&&i<posts)bollard(m,x,z,y,.113,.611)
    }
   }
   metrics.slats+=count;
   const q={title,point,length,width};bridges.push(q);return q
 }
 function medallion(m,x,y,z,r,a=0){
   const p=(i,u,Y=y+.014)=>[x+r*u*cos(a+i*PI/8),Y,z+r*u*sin(a+i*PI/8)];
   m.disc(x,y,z,r,.028,bronze,patina,40);
   m.disc(x,y+.014,z,r*.928,.01,deep,smooth,40);
   m.hoop(x,y+.028,z,r*.834,.009,champagne,patina,'y',40);
   for(let j=0;j<8;j++){
     m.face(p(2*j,j%2?.59:.788,y+.025),p(2*j+.721,.179,y+.023),p(2*j,.067,y+.023),
       p(2*j-.721,.179,y+.023),j%2?ash:champagne,patina)
   }
 }
 function entryPier(){
   const st=sector('月湾 · 西引桥',-32,1,44);
   gangway(st,'西引桥',[[-38.807,1.764,47.097],[-36.689,1.486,47.126],[-34.356,1.051,45.491],[-31.746,.681,44.176],[-26.341,.56,44]],3.233,true);
   st.finish()
 }
 entryPier();
 // The suspension is a real pendulum. The hinge, ropes, cushion, hands and
 // viewpoint are transformed about the same axis instead of sliding on screen.
 const swings=[];
 function marineSwings(){
    const X=-39,H=5.591;
    const st=sector('潮摆 · 海上秋千',X,3,9.591,76,311),{m,n}=st;
    shape(X,9.6,5.3,8.9);
    for(let end of [-1,1]){
      const z=9.6+end*4.011;
      for(let side of [-1,1]){
       const x=X+2.134*side;
       m.disc(x,.201,z,.367,1.611,ash,walnut,16);
       m.disc(x,.846,z,.387,.351,bronze,patina,18);
       n.disc(x,.797,z,.398,.063,porcelain,light,16);
       n.disc(x,1.019,z,.345,.044,champagne,patina,16);
       stop(x,z,.763,.763,-1.62,1.038,'post');
       glowAt(x,.836,z,2.051,.717,true);
       const A=new V(x,.969,z),B=new V(X+side*1.641,3.376,z-end*.092),C=new V(X+side*.484,5.384,z-end*.222);
       const c=new T.QuadraticBezierCurve3(A,B,C);
       const edge=(u,offset)=>c.getPoint(u).add(new V(offset,0,0)).toArray();
       for(let i=0;i<12;i++){
         const p=c.getPoint(i/12),q=c.getPoint((i+1)/12);
         frameBetween(m,p.toArray(),q.toArray(),.247,.308,tobacco,walnut);
         n.pole(edge(i/12,.127*side),edge((i+1)/12,.127*side),.023,champagne,patina,7);
         stop(.5*(p.x+q.x),.5*(p.z+q.z),.234+abs(p.x-q.x),.31,p.y-.031,q.y+.023,'brace')
       }
       n.panel(X+side*.474,5.431,z-end*.222,.324,.534,.346,bronze,patina,.046);
       for(let i=0;i<4;i++){
         n.disc(x,1.092+.052*i,z,.176,.037,rope,fabric,16)
       }
      }
      frameBetween(m,[X-1.068,4.549,z-.197*end],[X+1.068,4.549,z-.197*end],.115,.268,bronze,patina);
      stop(X,z-.197*end,2.176,.283,4.484,4.658,'brace')
    }
    m.panel(X,H+.097,9.6,.454,.416,8.733,tobacco,walnut,.043);
    m.panel(X,H+.308,9.6,.468,.036,8.771,champagne,patina);
    m.panel(X,H-.117,9.6,.279,.029,8.569,porcelain,light);
    // A shallow scalloped baffle, clear of the open launch corridor east.
    const wave=(u,v,dy=0)=>[X+1.081*u,H+.583+.137*u*u+.056*sin(v*TAU)+dy,5.128+8.944*v];
    for(let j=0;j<36;j++){
      const a=j/36,b=(j+1)/36;
      m.face(wave(-1,a),wave(1,a),wave(1,b),wave(-1,b),shell,stone);
      m.face(wave(-1,a,-.109),wave(-1,b,-.109),wave(1,b,-.109),wave(1,a,-.109),ash,oak);
      for(let k of [-1,1]){
       m.face(wave(k,a),wave(k,b),wave(k,b,-.113),wave(k,a,-.113),bronze,patina);
       n.pole(wave(k,a,-.114),wave(k,b,-.114),.014,porcelain,light,5)
      }
      n.pole(wave(-1,a,-.167),wave(1,a,-.167),.046,tobacco,oak,7);
      if(!(j%5))n.pole(wave(0,a,-.284),wave(0,a,-.087),.052,bronze,patina,9)
    }
    stop(X,9.6,2.177,8.94,H-.159,H+.772,'roof');
    for(let i=0;i<2;i++){
      const z=8+i*3.2;
      const seat=make('潮摆 · '+(i+1),st.shell,X,H,z);
      const q=model(seat,false),L0=H-.514;
      for(let k of [-1,1]){
        const v=k*1.182;
        m.panel(X,H+.061,z+v,.505,.409,.179,bronze,patina,.032);
        n.pole([X-.355,H-.059,z+v],[X+.353,H-.059,z+v],.089,champagne,patina,18);
        q.hoop(0,-.19,v,.132,.038,bronze,patina,'x',20);
        q.hoop(0,-.367,v,.095,.031,pewter,patina,'z',18);
        for(let j of [-1,1]){
          const path=[[0,-.419,v],[.057*j,-2.296,v-.027*k],[.219*j,-L0+.917,v-.082*k],[.453*j,-L0+.056,v-.105*k]];
          q.pipe(path,.025,rope,fabric,7,15);
          q.pole([.419*j,-L0+.194,v-.101*k],[.465*j,-L0+.023,v-.106*k],.037,bronze,patina,9);
          for(let t=0;t<4;t++)q.pole([j*.449,-L0+.029+t*.041,v-k*.106],[j*.433,-L0+.053+t*.041,v-k*.106],.045,biscuit,fabric,7)
        }
        q.panel(-.005,-L0+.233,k*1.006,.944,.376,.146,ash,oak,.071);
        q.panel(-.026,-L0+.434,k*1.006,.927,.071,.171,champagne,patina,.028);
        q.panel(-.267,-L0+.532,k*.822,.494,.504,.244,i?seaGlass:indigo,fabric,.118,[.066*k,.037,-.16])
      }
      q.panel(0,-L0,0,1.049,.18,2.294,ash,oak,.076);
      q.panel(0,-L0-.081,0,1.036,.058,2.251,bronze,patina,.025);
      q.panel(.027,-L0+.167,0,.912,.191,1.927,linen,fabric,.089);
      q.panel(-.401,-L0+.44,0,.162,.588,1.923,linen,fabric,.073,[0,0,.176]);
      for(let j=-9;j<=9;j++)q.panel(-.526,-L0+.389,j*.102,.05,.687,.063,j%2?smoke:ash,oak,0,[0,0,.176]);
      for(let layer of [.148,.205])q.pole([.487,-L0+layer,-.863],[.487,-L0+layer,.863],.012,indigo,fabric,6);
      q.end();
      const body={seat,z,x:X,h:H,length:L0,busy:false};swings.push(body);
      stop(X,z,1.063,2.231,.312,1.235,'seat');
      action(X,-.671,z,2.889,'荡海上秋千',()=>pendulum(i),()=>P.y<1.52,.61);
      glowAt(X,H-.163,z,2.029,.522,true)
    }
    game.tick(t=>{for(let s of swings)if(!s.busy)s.seat.rotation.z=.018*sin(1.431*t+.617*s.z)});
    st.finish();
    game.poi('swing','海上秋千',X,8,'从主宅前的沙滩游来。登上双人悬椅，可以自己加力、换镜头或拍照。',3.8);
    entries.swing[4]=.42;
    Trips.shortcuts.swing=()=>pendulum(0)
 }
 function pendulum(index){
    const f=swings[index],body=f.seat,seat=state.seat;
    const s={kind:'baySwing',title:'潮摆 · 海上秋千',angle:body.rotation.z,v:0,external:false,clock:0};
    const start={...P};
    s.exit=()=>{
      let p={x:f.x+2.091,y:-1.16,z:f.z,yaw:PI/2,pitch:.091};
      return {...p,...atEnd(p,2.53)}
    };
    function push(){
      if(s.t<.53)return;
      const energy=.5*s.v*s.v+(9.81/f.length)*(1.-cos(s.angle));
      if(energy>.551){toast('已是这一轮最高摆幅。',1.5);return}
      s.v=clamp(s.v+(s.v>=0?.241:-.241),-1.173,1.173);s.clock=s.t
    }
    s.buttons=[['KeyC',()=>s.external?'回到座位':'看海岸',()=>s.external=!s.external],['Space','加力',push],
      ['KeyF','留影',()=>Trips.snapshot('月牙湾 · 潮摆')],['KeyE','下椅',()=>Trips.leave(true),'main']];
    s.enter=()=>{f.busy=true;s.tick(0)};
    s.tick=dt=>{
      let remain=dt;
      while(remain>1e-6){
       const q=min(.008,remain);remain-=q;
       const drive=s.t>.534&&s.t<1.534?.847*sin(PI*(s.t-.534)):0;
       s.v+=q*(drive-9.81*sin(s.angle)/f.length-.133*s.v);
       s.angle=clamp(s.angle+s.v*q,-.898,.898)
      }
      const u=S(0,.617,s.t);
      body.rotation.z=s.angle;body.updateMatrixWorld();
      const p=body.localToWorld(new V(.203,-f.length-.181,.037));
      P.x=L(start.x,p.x,u);P.y=L(start.y,p.y,u);P.z=L(start.z,p.z,u);
      P.yaw=start.yaw+shortAngle(PI/2-start.yaw)*u+s.pan;P.pitch=L(start.pitch,.127*s.angle-.068,u)+s.tilt;
      Trips.status(s.external?'海岸外景':'海上秋千','在最低点加力，拖动环顾。')
    };
    s.lens=()=>{
      if(s.external){
       const a=.571+s.pan;
       Trips.gaze(new V(f.x+8.541*cos(a),3.096+2.228*s.tilt,f.z+8.541*sin(a)),new V(f.x,2.328,f.z),57)
      }else Trips.camera(P.x,P.y+1.528,P.z,P.yaw,P.pitch,69)
    };
    s.cast=t=>{
      const av=partnerModels[seat];av.root.visible=s.external;if(!s.external)return;
      av.root.position.set(.217,-f.length-.186,0);body.localToWorld(av.root.position);
      av.root.rotation.set(0,PI/2,s.angle,'ZXY');av.pose(t,0,false,'休息',.041)
    };
    s.free=()=>{f.busy=false;body.rotation.z=0;partnerModels[seat].root.visible=false};
    return Trips.begin(s)
 }
 marineSwings();
 // An unassisted, five-checkpoint pontoon run. The entrance deck, all
 // landing pads, the rebound bed and the original finish line retain their
 // coordinates. The low walkway provides a second, quiet way to the tower.
 const deckY=.56,tx=-15.5,tz=60;
 const gates=[[-13.5,44,PI/2],[-8.5,48,PI*.86],[-9.6,54.2,PI*1.155],[-15.5,60,PI*1.35],[-22,62,-1.951]];
 const race={running:false,elapsed:0,next:0,record:0,remain:0,splits:[]},tokens=[];
 const loadRace=()=>{const q=Number(Trips.book.circuit10);race.record=q>0&&Number.isFinite(q)?q:0};
 Trips.adjustBook?.add(loadRace);loadRace();
 const flags=[];
 let trampoline=null,compression=0;
 function flutter(parent,x,y,z,a,ink){
    const flag=make('双尾信号旗',parent,x,y,z,a),base=ink;
    const f=sheet(flag,'斜裁旗面',fabric,20,8,(u,v)=>{
      let width=1.818-.312*sin(v*PI);
      return [width*u,-v*.876*(1.-.183*u)-.169*u+.02*sin(u*12.+v),.158*sin(u*7.941)*u]
    },(u,v)=>u>.15&&u<.259?biscuit:v>.768?smoke:base,false,true);
    const g=f.geometry,rest=g.attributes.position.array.slice();flags.push({g,rest,x})
 }
 function plaque(parent,x,y,z,title,sub,w,a=0,reverse=false){
    const h=w*.25781;
    const m=model(parent,false);
    m.panel(x,y,z,w+.146,h+.144,.114,bronze,patina,.044,[0,a,0]);
    m.panel(x+.069*sin(a),y,z+.069*cos(a),w+.096,h+.084,.045,deep,smooth,.016,[0,a,0]);
    R8.plaque(parent,x+.095*sin(a),y,z+.095*cos(a),title,sub,w,a,{bg:'#142e3c',rim:'#cead7a',ink:'#fff5e4'});
    if(reverse)R8.plaque(parent,x-.061*sin(a),y,z-.061*cos(a),title,sub,w,a+PI,{bg:'#142e3c',rim:'#cead7a',ink:'#fff5e4'});
    m.end();stop(x,z,w+.17,.174,y-h/2-.076,y+h/2+.076,'sign',a)
 }
 function signPost(m,x,z,y,h){
    m.pole([x,y-.153,z],[x,y+h,z],.061,bronze,patina,10);
    m.disc(x,y+.061,z,.132,.106,metal,patina,13);
    stop(x,z,.135,.135,y-.036,y+h,'post')
 }
 function startJetty(){
   const st=sector('月牙湾 · 浮桥会所',-22,2,44),{m,n}=st;
   patio(m,n,-22.694,44,8.427,8.276,deckY);
   patio(m,n,-22,62,5.268,5.589,deckY);
   gangway(st,'归航廊',[[-22,.56,48.061],[-22.077,.56,52.516],[-22,.56,59.283]],2.717,true);
   for(let k of [-1,1]){
     const x=-22.683+k*3.258,z=40.427,H=5.861-(k>0?.49:0);
     signPost(m,x,z,deckY,H);
     m.disc(x,1.237,z,.112,1.22,deep,smooth,13);
     n.disc(x,1.854,z,.119,.067,champagne,patina,12);
     n.pole([x+.063,1.773,z],[x+.062,H+.401,z],.009,rope,fabric,6);
     n.bulb(x,H+.528,z,.126,.126,.126,bronze,patina);
     m.disc(x,H+.659,z,.059,.153,porcelain,light,12);
     flutter(st.details,x,H+.344,z,k>0?-.107:PI+.285,k<0?indigo:deep);
     glowAt(x,H+.703,z,2.354,.829,true);
     bollard(m,x,47.632,deckY,.109,.67);
     for(let j=0;j<5;j++)hardware(x-.096,deckY+.008,z+.12+j*.328,.018)
   }
   for(let i=0;i<2;i++){
     const x=i?-20.773:-24.597;
     signPost(m,x,40.273,deckY,2.396);
     n.panel(x,1.179,40.347,.061,.823,.059,porcelain,light)
   }
   plaque(st.shell,-22.687,2.337,40.261,'月牙浮桥赛','M O O N    B A Y     /     0 1  —  0 5',4.793,0,true);
   n.panel(-22.672,1.608,40.397,4.661,.044,.056,porcelain,light);
   for(let k of [-1,1]){
     n.panel(-22.694+k*3.871,1.002,40.082,.226,1.062,.292,iron,smooth,.067);
     stop(-22.694+k*3.871,40.082,.227,.303,.521,1.553);
     rescueRing(n,-22.694+k*3.841,1.46,40.258);
     glowAt(-22.694+k*1.73,1.623,40.416,2.508,.671);
     wash(-22.694+k*1.722,deckY,41.126,3.639,2.332)
   }
   for(let z of [59.656,64.339])for(let x of [-24.23,-19.746]){
     pier(m,x,z,deckY,.119,.228)
   }
   medallion(n,-22.296,.589,44,1.214);
   for(let k of [-1,1])for(let i=0;i<3;i++){
    n.pole([-20.819+i*.575,.588,44+k*.581],[-20.513+i*.575,.588,44],.041,bronze,patina,6);
    n.pole([-21.847+i*.432,.585,62+k*.57],[-22.122+i*.432,.585,62],.041,champagne,patina,6)
   }
   for(let z of [60.016,64.18])n.panel(-23.89,.579,z,1.35,.023,.099,bronze,patina);
   st.finish()
 }
 function steppingPad(m,n,A,B,lead,tail,num){
   const dist=hypot(B[0]-A[0],B[1]-A[1]),a=Math.atan2(B[0]-A[0],B[1]-A[1]);
   const len=(dist-lead-tail)/num,w=2.662;
   for(let j=0;j<num;j++){
     let t=(lead+len*(j+.5))/dist,x=L(A[0],B[0],t),z=L(A[1],B[1],t),h=.447+.058*sin(PI*t);
     const local=(u,v)=>pose(x,z,a,u,v),lay=(u,v,H,W,D,height,c,mtrl,r=0)=>{
      const [X,Z]=local(u,v);m.panel(X,H,Z,W,height,D,c,mtrl,r,[0,a,0])
     };
     lay(0,0,h-.229,w-.087,len-.052,.375,deep,smooth,.127);
     lay(0,0,h-.083,w-.217,len-.065,.147,shell,smooth,.046);
     lay(0,0,h-.017,w-.409,len-.114,.033,ash,oak);
     for(let k of [-1,1]){
      const p=(u,v,H)=>{const [X,Z]=local(u,v);return [X,H,Z]};
      m.pole(p(1.157*k,-len*.46,h-.081),p(1.157*k,len*.46,h-.081),.092,ink,smooth,10);
      n.pole(p(k*.971,-len*.421,h+.012),p(k*.971,len*.421,h+.012),.012,champagne,patina,7);
      for(let side of [-1,1]){
        const [X,Z]=local(k*1.108,side*.232*len);
        n.panel(X,h+.024,Z,.123,.053,.211,bronze,patina,.022,[0,a,0]);
        n.pipe([p(k*1.109,side*.23*len-.074,h+.043),p(k*1.109,side*.23*len,h+.089),
          p(k*1.109,side*.23*len+.074,h+.043)],.012,rope,fabric,5,6)
      }
      n.pole(p(k*.328,-.102,h+.017),p(0,.135,h+.017),.022,deep,smooth,7)
     }
     for(let i=0;i<6;i++){
       const [X,Z]=local(.273*(i-2.5),0);
       n.panel(X,h+.003,Z,.009,.009,len-.143,smoke,walnut,0,[0,a,0])
     }
     game.floor(x,z,w,len+.083,a/rad,h);shape(x,z,w,len,a);metrics.floats++
   }
 }
 function checkpoint(st,index){
    const {m,n}=st,[x,z,a]=gates[index],lane=i=>i<3?2.021:1.984;
    const normal=[sin(a),-cos(a)],right=[cos(a),sin(a)];
    const axis=(u,h,v=0)=>[x+right[0]*u+normal[0]*v,h,z+right[1]*u+normal[1]*v];
    const highlight=phong('检录灯 '+(index+1),0xffffff,37,0x8b8d81,{emissive:0xffbf64,emissiveIntensity:.11});
    let badgePos;
    if(index!==3){
      const rain=model(st.shell,false),w=lane(index);
      if(index<3){
        m.disc(x,.167,z,w+.169,.437,deep,smooth,48);
        m.disc(x,.399,z,w+.091,.127,bronze,patina,48);
        m.disc(x,.48,z,w,.127,fog,oak,48);
        n.hoop(x,.542,z,w-.084,.019,champagne,patina,'y',52);
        for(let j=0;j<32;j++){
          let p=roundVec(x,.553,z,w-.216,j*TAU/32);hardware(...p,.025)
        }
        game.surface((u,v)=>abs(u-x)>2.118||abs(v-z)>2.118||hypot(u-x,v-z)>2.053?null:.543);
        shape(x,z,4.171,4.171);
        medallion(n,x,.568,z,.394,a)
      }
      // Clear span at shoulder height is 3.3 m. Aluminium side channels
      // carry a continuous inner light and a narrow bronze nosing.
      for(let k of [-1,1]){
        const A=axis(k*1.796,.191),B=axis(k*1.796,3.14);
        m.pole(A,B,.118,deep,smooth,14);
        m.pole(axis(k*1.782,.334),axis(k*1.782,1.29),.154,bronze,patina,16);
        rain.pole(axis(k*1.704,.734,.049),axis(k*1.704,3.17,.049),.043,shell,highlight,8);
        m.pole(axis(k*1.824,1.25,-.079),axis(k*1.824,3.16,-.079),.044,champagne,patina,8);
        stop(A[0],A[2],.287,.287,-.441,3.21,'post');
        glowAt(A[0],1.34,A[2],1.816,.676,true);
        wash(A[0],.549,A[2],1.916,2.191,0,.258)
      }
      const section=(t,r,v)=>axis((1.796+r)*cos(t),3.121+(1.513+r)*sin(t),v);
      for(let j=0;j<36;j++){
       const u=j*PI/36,v=(j+1)*PI/36;
       for(let k of [-1,1]){
         const l=section(u,.125,.098*k),r=section(v,.125,.098*k);
         m.face(l,r,section(v,-.111,.098*k),section(u,-.111,.098*k),indigo,smooth);
         n.pole(l,r,.023,champagne,patina,7)
       }
       m.face(section(u,.125,-.098),section(v,.125,-.098),section(v,.125,.098),section(u,.125,.098),bronze,patina);
       rain.face(section(u,-.111,-.098),section(u,-.111,.098),section(v,-.111,.098),section(v,-.111,-.098),porcelain,highlight);
       if(!(j%3)){
         const c=section(u,0,0),d=section((j+3)*PI/36,0,0);
         const low=min(c[1],d[1])-.119,high=max(c[1],d[1])+.127;
         stop((c[0]+d[0])*.5,(c[2]+d[2])*.5,hypot(c[0]-d[0],c[2]-d[2])+.196,.241,low,high,'arch',-a)
       }
      }
      rain.end();badgePos=axis(0,4.657,-.04)
    }else{
      badgePos=[-17.896,3.96,57.712];
      const [u,y,v]=badgePos;
      m.pole([u,-.47,v],[u,3.91,v],.091,bronze,patina,12);
      m.disc(u,1.038,v,.155,1.536,deep,smooth,18);stop(u,v,.281,.281,-1,4.38,'post');
      m.disc(u,3.131,v,.118,.508,porcelain,highlight,14)
    }
    const [u,h,v]=badgePos,centre=make('检录 · '+(index+1),st.shell,u,h,v,-a);
    const seal=model(centre,false);
    seal.pole([0,0,-.119],[0,0,.119],.431,bronze,patina,40);
    seal.pole([0,0,-.126],[0,0,.126],.381,deep,smooth,40);
    for(let k of [-1,1])seal.hoop(0,0,.127*k,.41,.027,porcelain,highlight,'z',42);
    seal.end();
    const t=R8.canvasTexture(176,176,(c,W,H)=>{
      c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff5da';
      c.font='italic 700 109px Georgia, serif';c.fillText(String(index+1),88,86)
    },'浮桥赛 · '+(index+1));
    for(let k of [-1,1])R8.printOn(centre,t,0,0,.138*k,.763,.763,k<0?PI:0);
    stop(u,v,.879,.278,h-.458,h+.458,'sign',-a);
    const lamp=make('追光 · '+(index+1),root,u,h+.981,v,-a),chevron=model(lamp,false);
    for(let j of [-1,1])chevron.pole([.334*j,.227,0],[0,0,0],.054,0xffca7d,glow,8);
    chevron.end();lamp.visible=false;
    tokens.push({highlight,lamp,base:h+.981})
 }
 function rebound(st){
    const {m,n,shell:area}=st;
    m.disc(tx,.128,tz,3.163,.412,deep,smooth,64);
    m.hoop(tx,.391,tz,2.88,.307,ink,smooth,'y',76);
    m.hoop(tx,.61,tz,2.872,.104,ash,oak,'y',80);
    n.hoop(tx,.698,tz,2.822,.024,champagne,patina,'y',80);
    n.hoop(tx,.67,tz,2.962,.019,porcelain,light,'y',80);
    m.hoop(tx,.464,tz,2.397,.043,biscuit,fabric,'y',72);
    const p=(r,a,h)=>roundVec(tx,h,tz,r,a);
    for(let i=0;i<60;i++){
      const a=i*TAU/60;
      n.pole(p(2.398,a,.487),p(2.758,a,.606),.018,pewter,patina,7);
      n.pole(p(2.458,a,.5),p(2.699,a,.58),.029,porcelain,smooth,6);
      if(!(i%5))glowAt(...p(3.086,a,.577),1.428,.557,true)
    }
    const weave=finish('弹网 · 海洋纤维',islandTextures.fabric,[1.321,1.321,1.321],2.576,.086,24,0x364345,.62);
    const mesh=sheet(area,'张力网',weave,88,21,(u,v)=>p(v*2.405,u*TAU,.489+.015*(1-v*v)),
      (u,v)=>v>.916||abs(v-.411)<.027||v<.09?linen:v>.887?champagne:indigo,false,true);
    const pos=mesh.geometry.attributes.position,rest=pos.array.slice();
    let prior=0;
    trampoline=dt=>{
      const k=clamp(compression,0,.326);
      if(abs(k-prior)<.0001)return;prior=k;
      for(let j=0;j<pos.count;j++){
        const f=Math.floor(j/89)/21;
        pos.array[3*j+1]=rest[j*3+1]-k*(1.-f*f)**2
      }
      pos.needsUpdate=true;mesh.geometry.computeVertexNormals()
    };
    game.surface((x,z)=>{
      if(abs(x-tx)>3.21||abs(z-tz)>3.21)return null;
      const r=hypot(x-tx,z-tz);
      if(r<2.438)return .487+.018*max(0,1-(r/2.439)**2);
      if(r<=3.191)return .511+.191*S(0,1,1-abs(r-2.871)/.461);
      return null
    });
    shape(tx,tz,6.42,6.42)
 }
 function course(){
    const st=sector('逐潮 · 浮桥赛',-15,1.71,52,82,312),{m,n}=st;
    steppingPad(m,n,[-18.569,44],gates[0],0,1.898,2);
    for(let j=1;j<4;j++)steppingPad(m,n,gates[j-1],gates[j],1.861,j===3?3.022:1.856,2);
    steppingPad(m,n,gates[3],gates[4],2.932,2.391,1);
    gates.forEach((p,i)=>checkpoint(st,i));rebound(st);st.finish()
 }
 function bounce(){
   const from={...P},target={x:tx,y:.5,z:tz,yaw:.478,pitch:-.111};
   const phases=[9.829,5.221,2.252,.831].map(H=>({H,dt:2*sqrt(2*H/18.41)}));
   const reach=.728,seconds=reach+phases.reduce((t,b)=>t+b.dt+.19,0);
   game.ride(seconds,(u,p)=>{
    let t=u*seconds;
    if(t<=reach){
      rideLerp(p,from,target,t/reach);compression=.279*S(.38,reach,t);p.y-=compression;return
    }
    t-=reach;
    for(let i=0;i<phases.length;i++){
     const {H,dt}=phases[i],d=clamp(t/dt,0,1);
     if(t<=dt+.19){
      const amount=t<dt?.279*(1-S(0,.086,t))*(1-i*.188):
          .279*(i===3?sin(PI*clamp((t-dt)/.19,0,1)):(1-i*.188)*S(0,.096,t-dt));
      compression=max(0,amount);
      p.x=tx;p.z=tz;p.y=.505+4*d*(1-d)*H-compression;p.yaw=.478;p.pitch=-.11-.294*sin(PI*d)*H/phases[0].H;
      return
     }
     t-=dt+.19
    }
   },()=>{compression=0;chime()},'海上蹦床')
 }
 function triggerRace(){
   Object.assign(race,{running:true,elapsed:0,next:0,remain:30,splits:[]});
   game.chime();game.notice('浮桥赛 · 向东依次穿过五道光门，限时 30 秒。')
 }
 function raceTick(t,dt){
   if(!state.ride)compression=0;
   trampoline(dt);
   for(let [i,token] of tokens.entries()){
     const on=race.running&&i===race.next,done=race.running&&i<race.next;
     token.lamp.visible=on;
     token.lamp.position.y=token.base+.107*sin(t*3.19);
     token.highlight.emissive.setHex(on?0xffa52a:done?0x68dac2:0xffd797);
     token.highlight.emissiveIntensity=on?1.47+.43*sin(4.8*t):.12+nightMix.value*.782
   }
   if(!race.running||state.modal||dialogueNPC)return;
   race.elapsed+=dt;
   let left=Math.ceil(30-race.elapsed);
   if(left<=0){race.running=false;game.notice('时间到 · 回双旗木台可以再试一次。');return}
   if(left<race.remain&&[20,10,5,3].includes(left)){
    race.remain=left;game.notice('还剩 '+left+' 秒 · 前往 '+(race.next+1)+' 号门')
   }
   const [x,z]=gates[race.next];
   if(game.boating||state.travel||P.y<.15||P.y>2.649||hypot(P.x-x,P.z-z)>(race.next===3?2.39:1.636))return;
   race.next++;race.splits.push(+race.elapsed.toFixed(3));chime();
   if(race.next===5){
     const best=!race.record||race.elapsed<race.record;race.running=false;
     if(best){race.record=Trips.book.circuit10=+race.elapsed.toFixed(2);Trips.store()}
     game.notice((best?'新纪录！':'完赛！')+' 用时 '+race.elapsed.toFixed(2)+' 秒 · 向西登上三层水滑塔。',4.01)
   }else game.notice('已通过 '+race.next+' / 5 · 下一道是 '+(race.next+1)+' 号门。')
 }
 startJetty();course();
 game.cancelRace=()=>{race.running=false};
 game.poi('park','浮桥乐园',-22,44,'双旗台向东出发，穿过五道光门。三号门后有飞鱼跳板，第四站是弹网，终点以西是三层水滑塔。',6.8);
 action(-22,deckY,44,3.238,()=>race.running?'重新开始浮桥赛':race.record?'再跑浮桥赛 · 最佳 '+race.record.toFixed(2)+' 秒':'开始 30 秒浮桥赛',triggerRace);
 game.action(tx,.517,tz,2.307,'海上蹦床 · 弹向天空',bounce);
 game.tick(raceTick);Trips.shortcuts.park=triggerRace;
 entries.park[4]=.066;
 // Sea-bath tower. The broad first stair retains its exact original pitch.
 // A two-flight return stair turns behind it to reach the new prospect.
 const lower=4.49,mid=6.442,upper=8.394,summit=17.634,halfWay=13.014;
 function stair(a,b,z,h0,h1,width,count,m,n,first=false){
   const dx=(b-a)/count,dh=(h1-h0)/count;
   const riser=abs(dx),step=x=>L(h0,h1,clamp((x-a)/(b-a),0,1));
   game.surface((x,v,ref)=>{
      if(x<min(a,b)-.019||x>max(a,b)+.019||abs(v-z)>width*.5+.023)return null;
      const y=step(x);return first||ref>y-.438?y:null
   });
   for(let j=0;j<count;j++){
     const x=a+dx*(j+.5),y=h0+dh*(j+1);
     m.panel(x,y-.139,z,riser+.006,.278,width,ash,oak);
     n.panel(x-.466*dx,y-.047,z,.042,.104,width-.059,pewter,patina);
     for(let row of [-.158,-.024,.117]){
       n.panel(x+row*dx,y+.003,z,.012,.008,width-.24,iron,patina);
       n.panel(x+row*dx,y+.008,z,.006,.004,width-.251,pewter,patina)
     }
     n.panel(x-.502*dx,y-.139,z,.012,.059,width-.216,metal,patina);
     n.panel(x-.544*dx,y-.134,z,.008,.017,width-.271,porcelain,light);
     if(j%3===1){
       glowAt(x-.552*dx,y-.131,z,2.381,.474);
       wash(x,y+.006,z,.39,width*.911,0,.299,0xffdfa3)
     }
     n.panel(x-.337*dx,y+.004,z,.032,.012,width-.052,deep,smooth);
     n.panel(x+.279*dx,y+.004,z,.009,.011,width-.114,tobacco,walnut);
     stop(x,z,riser+.028,width,h0+dh*j-.479,h0+dh*j-.279,'stair');
     for(let s of [-1,1]){
       const v=z+s*(width*.5-.057);
       stop(x,v,riser+.018,.116,y-.463,y+1.147,'rail');
       if(j%3===0||j===count-1){
        m.pole([x,y-.13,v],[x,step(x)+1.096,v],.044,pewter,patina,12);
        shadow(x,y,v,.413,.397);
        n.disc(x,y+.012,v,.084,.021,pewter,patina,16);
        hardware(x+.045,y+.023,v,.013);hardware(x-.045,y+.023,v,.013);
        n.disc(x,y+.088,v,.069,.179,deep,smooth,10);
        n.panel(x-.524*dx,y-.138,z+s*(width*.5-.312),.013,.037,.334,porcelain,light);
        glowAt(x-.497*dx,y-.105,z+s*(width*.5-.314),1.154,.533)
       }
     }
   }
   for(let s of [-1,1]){
    const v=z+s*(width*.5-.057);
    for(let q of [.337,.603,.843,1.081]){
     m.pole([a,h0+q,v],[b,h1+q,v],q>1?.055:.016,q>1?pewter:bronze,patina,q>1?14:8)
    }
    frameBetween(m,[a,h0-.143,v],[b,h1-.143,v],.215,.274,deep,smooth);
    n.pole([a,h0-.225,v+.144*s],[b,h1-.225,v+.144*s],.029,champagne,patina,7);
    n.pole([a,h0+.993,v],[b,h1+.993,v],.021,porcelain,light,6)
   }
   shape(.5*(a+b),z,abs(a-b),width)
 }
 function canopy(st){
   const {m,n,shell:body}=st;
   // Thin inverted shells, separated by a continuous skylight. The underside
   // is not a duplicate flat plane: all transverse ribs land on its curve.
   for(let k of [-1,1]){
    const point=(u,v,h=0)=>{
      const s=2*v-1,bow=.396*cos(PI*.5*s);
      const x=-31.078+4.927*s-.481*sin(PI*u)+.271*u*s;
      const y=12.164+1.304*Math.pow(u,1.44)+.372*s*u+.136*s-.289*bow+.092*cos(PI*v);
      const z=60.988+k*(.241+4.036*u+bow*u);
      return [x,y+h,z]
    };
    sheet(body,'升帆 · 云白金属屋面',smooth,14,25,(u,v)=>point(u,v),shell);
    sheet(body,'升帆 · 贴面底板',oak,14,25,(u,v)=>point(u,v,-.191),fog);
    for(let j=0;j<32;j++){
      const a=j/32,b=(j+1)/32;
      m.face(point(1,a),point(1,b),point(1,b,-.194),point(1,a,-.194),porcelain,stone);
      m.face(point(0,a),point(0,b),point(0,b,-.194),point(0,a,-.194),bronze,patina);
      n.pole(point(1,a,-.188),point(1,b,-.188),.027,bronze,patina,7);
      n.pole(point(.977,a,-.232),point(.977,b,-.232),.025,porcelain,light,6);
      if(!(j%4))glowAt(...point(.976,a,-.25),1.917,.52,true);
      const v=(j+.5)/32;
      for(let i=0;i<6;i++){
       const t=i/6,u=(i+1)/6;
       n.pole(point(t,v,-.273),point(u,v,-.273),.062,ash,oak,7);
       if(!j||j===31){
        const side=j?1:0;
        m.face(point(t,side),point(u,side),point(u,side,-.191),point(t,side,-.191),champagne,patina)
       }
      }
    }
    for(let i=0;i<7;i++){
     for(let j=0;j<6;j++){
       const p=point((i+.5)/7,(j+.5)/6);
       stop(p[0],p[2],1.823,.756,p[1]-.561,p[1]+.316,'roof')
     }
    }
    for(let v of [.169,.849]){
     const p=point(.522,v,-.189),a=[p[0],10.315,61.047+k*2.603];
     m.pole([a[0],upper-.147,a[2]],a,.133,bronze,patina,14);
     stop(a[0],a[2],.327,.328,upper-.083,11.068,'post');
     cap(n,a[0],upper+.197,a[2],.229);
     for(let u of [.076,.926]){
      const end=point(u,v,-.223);
      m.pole(a,end,.097,tobacco,walnut,11);
      n.pole([a[0]+.072,a[1],a[2]],[end[0]+.072,end[1],end[2]],.022,champagne,patina,7)
     }
     n.disc(a[0],9.422,a[2],.145,1.781,metal,patina,14);
     for(let y of [8.741,9.733,10.16])n.disc(a[0],y,a[2],.155,.044,pewter,patina,17);
     n.disc(a[0],10.001,a[2],.152,.171,porcelain,light,17);
     shadow(a[0],upper,a[2],1.732,1.544);
     glowAt(a[0],10.321,a[2],3.427,.732,true);
     wash(a[0],upper,a[2],4.15,4.151,0,.364)
    }
   }
   m.panel(-31.076,12.019,60.988,9.824,.086,.501,seaGlass,glass);
   m.panel(-31.081,11.829,60.988,9.823,.17,.267,bronze,patina)
 }
 function pedestal(m,n,x,z,h,r=1){
   const low=groundY(x,z)-.605;
   m.pole([x,low,z],[x,h-.115,z],.164*r,bronze,patina,14);
   m.disc(x,.226,z,.311*r,1.736,0x958e78,stone,18);
   n.disc(x,1.047,z,.341*r,.162,bronze,patina,18);
   n.disc(x,1.123,z,.266*r,.063,champagne,patina,18);
   m.disc(x,h-.488,z,.244*r,.431,metal,patina,16);
   n.disc(x,h-.786,z,.231*r,.137,porcelain,light,16);
   stop(x,z,.431*r,.431*r,low,h-.134,'post');
   stop(x,z,.614*r,.614*r,-.821,1.112,'post');
   glowAt(x,h-.772,z,2.186,.562,true)
 }
 // The upper return flights stand east of the two original eaves. The
 // outermost edge of the new deck is kept clear of the binocular sightline.
 function skyDeck(st,build){
   const {m,n}=st,A=-25.848,B=-19.348,C=-17.142,lowerRun=65.701,upperRun=63.491,W=1.956;
   build(-27.432,A,64.618,66.79,upper);
   stair(A,B,lowerRun,upper,halfWay,W,26,m,n);
   build(B,C,62.372,66.794,halfWay);
   stair(B,A,upperRun,halfWay,summit,W,26,m,n);
   build(-35.181,-28.721,57.317,64.589,summit);
   build(-28.722,A,62.373,64.589,summit);
   for(let [u,v,x,z,h] of [
     [-27.55,64.707,A,64.707,upper],[-27.55,66.69,A,66.69,upper],
     [B,62.485,C-.102,62.485,halfWay],[C-.102,62.485,C-.102,66.68,halfWay],[B,66.68,C-.102,66.68,halfWay],
     [-35.081,58.064,-35.081,57.431,summit],[-35.081,57.431,-28.842,57.431,summit],
     [-28.842,57.431,-28.842,62.482,summit],[-28.842,62.482,A,62.482,summit],
     [A,64.482,-35.081,64.482,summit],[-35.081,64.482,-35.081,60.414,summit]
   ])rail(m,[u,v],[x,z],h,1.095,'glass');
   // Three feet clear the route to the trampoline and the old finish line.
   for(let [x,z] of [[-17.445,66.431],[-19.044,66.431],[-17.439,62.761]]){
     pedestal(m,n,x,z,halfWay,1.234);
     m.disc(x,halfWay-2.028,z,.236,.377,metal,patina);
     m.disc(x,halfWay-1.883,z,.247,.049,porcelain,light)
   }
   for(let y of [1.356,6.025]){
     for(let s of [-1,1]){
       const p=[-17.45,y,s<0?62.76:66.431],q=[-17.45,y+4.514,s<0?66.431:62.76];
       m.pole(p,q,.046,pewter,patina,9);
       n.pole(p,[p[0],p[1]+.61,p[2]-.49*s],.082,bronze,patina,9)
     }
   }
   stop(-17.447,64.597,.126,3.741,1.363,10.543,'brace');
   // Short cantilevers tie into the original four canopy piers. Columns do
   // not descend through an older terrace or a portion of the lower flume.
   for(let [x,z] of [[-34.746,57.812],[-34.736,63.994],[-28.883,57.741],[-29.673,64.001]]){
     const h=summit-.421;
     const base=[x,upper+.018,z];
     m.pole(base,[x,h,z],.143,deep,smooth,14);
     stop(x,z,.324,.324,upper-.081,h,'post');
     shadow(x,upper,z,.871,.857);
     for(let y of [upper+.114,upper+.391,12.14,summit-1.877,h-.153]){
       n.disc(x,y,z,.176,.172,bronze,patina,16);
       n.disc(x,y+.056,z,.184,.028,champagne,patina,16)
     }
     const u=x< -31?1:-1;
     m.pole([x,14.145,z],[x+1.539*u,h,z],.102,bronze,patina,10);
     m.pole([x,14.145,z],[x,h,z+(z<61?1.47:-1.47)],.077,pewter,patina,10);
     m.pole([x+.134*u,13.24,z],[x+.134*u,h-.173,z],.023,porcelain,light,7);
     glowAt(x,16.986,z,3.617,.474,true)
   }
   // Twin transfer beams carry the return landing beyond the old canopy.
   for(let v of [62.579,64.339]){
     frameBetween(m,[-29.673,summit-.524,v],[A,summit-.524,v],.259,.244,deep,smooth);
     m.pole([-29.673,14.443,64.001],[A-.175,summit-.542,v],.101,bronze,patina,11);
     n.pole([-29.673,summit-.659,v],[A,summit-.659,v],.022,champagne,patina,8);
     for(let j=0;j<4;j++){
       const t=(j+.5)/4;
       stop(L(-29.673,A-.175,t),L(64.001,v,t),1.09,.519,L(14.324,summit-.653,j/4),L(14.566,summit-.428,(j+1)/4),'brace')
     }
   }
   // Handrails, floor inlays and two-sided directions point to the real stairs.
   for(let [x,z,y,a] of [[-28.313,65.697,upper,1],[-18.224,63.502,halfWay,-1],
     [-27.134,63.522,summit,-1],[-31.465,59.245,summit,-1]]){
     for(let u of [-.226,.167])for(let s of [-1,1]){
       n.pole([x+u-a*.17,y+.021,z+.227*s],[x+u+a*.063,y+.021,z],.02,champagne,patina,7)
     }
   }
   plaque(st.details,-27.973,9.119,68.654,'三层  ↗  环湾','S K Y    R U N    /    0 3',1.652,PI);
   plaque(st.details,-17.289,halfWay+.827,64.651,'03　云帆','S K Y    R U N',1.851,-PI/2,true);
   plaque(st.details,-34.946,summit+.762,62.34,'环湾长滑道','0 3    /    9 6    M',2.206,PI*.5);
   m.panel(-34.991,summit+.127,62.34,.205,.248,2.576,deep,smooth);
   for(let s of [-1,1])signPost(m,-34.95,62.344+s*.864,summit,.779);
   rescueRing(n,-32.696,summit+.679,64.362,PI);
   // Sailcloth is tensioned between four dissimilar corner heights. A
   // sampled contact mesh leaves both the roof edges and west lip open.
   const fabricAt=(u,v)=>{
     const a=sin(PI*u),b=sin(PI*v);
     return [-32.931+4.357*u+(.58-1.119*u)*b,
       summit+3.764+.936*(1-2*u)*(1-2*v)-.579*a-.265*b,
       57.018+7.654*v+(.398-.834*v)*a]
   };
   sheet(st.shell,'高台 · 贝白张拉风帆',fabric,16,20,fabricAt,linen);
   const skin=Skins10.create(0,0,0,.137);
   for(let j=0;j<10;j++)for(let i=0;i<8;i++){
     const f=(a,b)=>fabricAt((i+a)/8,(j+b)/10);
     skin(f(0,0),f(1,0),f(1,1),f(0,1))
   }
   for(let a of [0,1])for(let b of [0,1]){
     const q=fabricAt(a,b),x=a?-29.121:-32.442,z=b?64.024:57.775;
     m.pole([x,summit,z],q,.077,bronze,patina,12);
     for(let i=0;i<4;i++){
       const u=i/4,v=(i+1)/4;
       stop(L(x,q[0],u+.125),L(z,q[2],u+.125),.312,.373,L(summit,q[1],u),L(summit,q[1],v),'post')
     }
     n.disc(x,summit+.039,z,.159,.077,metal,patina,14);
     m.disc(...q,.137,.149,champagne,patina,14);
     n.disc(q[0],q[1]+.085,q[2],.099,.044,porcelain,light,13);
     glowAt(q[0],q[1]-.14,q[2],3.262,.587,true);
     wash(x,summit,z,4.033,4.061,0,.218)
   }
   for(let k of [0,1])for(let side of [0,1]){
     const edge=Array.from({length:17},(_,i)=>side?fabricAt(i/16,k):fabricAt(k,i/16));
     m.pipe(edge,.062,deep,smooth,8,20);
     n.pipe(edge.map(([x,y,z])=>[x,y-.055,z]),.019,porcelain,light,6,20)
   }
   for(let i=1;i<7;i++){
     n.pipe(Array.from({length:13},(_,j)=>fabricAt(i/7,j/12)),.012,biscuit,fabric,6,12)
   }
   const tip=fabricAt(1,1);
   flutter(st.details,tip[0],tip[1]+1.327,tip[2],-.253,indigo);
   m.pole(tip,[tip[0],tip[1]+1.449,tip[2]],.036,pewter,patina,9);
   stop(tip[0],tip[2],.086,.086,tip[1],tip[1]+1.489,'post')
 }
 function tower(){
   const st=sector('云帆 · 三层水滑塔',-31.48,6.76,62.31,102,632),{m,n}=st;
   const build=(x0,x1,z0,z1,y)=>{
      const x=(x0+x1)*.5,z=(z0+z1)*.5,w=x1-x0,d=z1-z0;
      patio(m,n,x,z,w,d,y,.356,false);
      m.panel(x,y-.193,z,w+.021,.373,d+.021,shell,stone,.041);
      n.panel(x,y-.371,z,w+.045,.044,d+.045,bronze,patina);
      n.panel(x,y-.427,z,w-.127,.073,d-.129,ash,oak);
      shape(x,z,w,d);
      for(let k of [-1,1]){
       n.panel(x,y-.421,z+k*(d/2-.038),w-.179,.047,.032,porcelain,light);
       n.panel(x+k*(w/2-.036),y-.417,z,.034,.046,d-.134,porcelain,light)
      }
   };
   build(-32.784,-28.693,58.496,64.535,lower);
   build(-30.199,-28.693,64.535,66.832,lower);
   build(-35.768,-33.616,64.538,68.898,mid);
   build(-35.183,-27.431,57.264,64.482,upper);
   // Set the binoculars on the seaward nose, in front of the sail's eave.
   // A pair of diagonal steel props keeps the lower slide corridor open.
   build(-31.686,-27.431,52.824,57.264,upper);
   for(let [x,z,u,v] of [[-32.44,58.812,-31.325,53.071],[-29.038,58.788,-27.836,53.071]]){
      const p=[x,5.619,z],q=[u,7.961,v];
      m.pole(p,q,.089,pewter,patina,16);
      n.pole([x+.129,5.717,z],[u+.134,7.961,v],.037,bronze,patina,10);
      n.disc(x,5.657,z,.184,.233,metal,patina,14);
      n.disc(u,7.936,v,.178,.118,bronze,patina,15);
      for(let k=0;k<6;k++){
        const t=(k+.5)/6;
        stop(L(x,u,t),L(z,v,t),.428,.988,L(p[1],q[1],t)-.282,L(p[1],q[1],t)+.288,'brace')
      }
   }
   for(let k of [-1,1]){
      const x=-29.559+1.846*k;
      bollard(m,x,53.181,upper,.089,.764);
      n.panel(x,upper+.006,55.441,.051,.013,3.841,bronze,patina)
   }
   medallion(n,-29.512,upper+.02,55.343,.871,-.187);
   plaque(st.details,-31.434,9.061,55.647,'观 海 台','V I E W    D E C K',1.739,PI/2,true);
   build(-30.213,-27.431,64.481,68.912,upper);
   stair(-24.39,-28.704,62,deckY,lower,2.482,19,m,n,true);
   stair(-30.193,-33.616,65.652,lower,mid,1.931,12,m,n);
   stair(-33.616,-30.196,67.811,mid,upper,1.938,12,m,n);
   for(let [x,z,h,r] of [[-32.44,58.812,upper,1.213],[-29.038,58.788,upper,1.239],[-29.031,63.987,upper,1.25],
       [-32.476,63.924,upper,1.216],[-34.726,66.038,mid,1.006],[-35.447,68.487,mid,1.018],
       [-29.021,66.429,lower,.97],[-27.931,68.346,upper,1.16],[-34.751,58.581,upper,1.13]]){
      const start=h===upper&&x> -32.5&&z<64.1;
      if(start){
       // The upper pier lands on the perimeter of the lower terrace instead
       // of filling the clear stair and slide approach.
       pedestal(m,n,x,z,lower,r);
       m.pole([x,lower,z],[x,upper-.296,z],.149,bronze,patina,14);
       stop(x,z,.298,.298,lower-.04,upper-.239,'post');
       cap(n,x,lower+.189,z,.171)
      }else pedestal(m,n,x,z,h,r)
   }
   for(let k of [-1,1]){
     let x=k===1?-29.02:-32.401;
     m.pole([x,1.188,63.883],[x,3.976,58.824],.057,pewter,patina,7);
     m.pole([x,1.188,58.824],[x,3.976,63.883],.057,bronze,patina,7)
   }
   // Sun screens around the service core. The lower landing stays open.
   for(let i=0;i<18;i++){
      const z=59.152+.247*i;
      n.panel(-29.263,2.313,z,.067,3.379,.115,i%2?smoke:ash,oak,0,[0,-.217,0]);
   }
   stop(-29.263,61.251,.168,4.397,.571,4.094,'wall');
   m.panel(-31.126,2.247,58.681,3.462,3.36,.226,0xcfc6b1,stone);
   stop(-31.126,58.681,3.461,.248,.531,3.968,'wall');
   plaque(st.details,-31.09,2.466,58.495,'海湾滑梯','S L I D E S    /    0 1   —   0 3',2.611,PI);
   for(let j=0;j<13;j++){
     let x=-35.542+.434*j;
     m.panel(x,3.417,68.754,.128,5.768,.167,j%3?tobacco:bronze,j%3?walnut:patina,0,[0,.184,0])
   }
   stop(-32.94,68.739,5.412,.257,.421,6.258,'wall');
   // Lower, intermediate and upper guardrails. Leave both slide lips open.
   for(let [u,v,x,z,y] of [
      [-32.679,58.606,-28.813,58.606,lower],[-32.667,58.606,-32.667,60.862,lower],
      [-32.667,63.129,-32.667,64.457,lower],[-32.662,64.415,-30.231,64.415,lower],
      [-28.767,58.629,-28.767,60.762,lower],[-28.767,63.248,-28.767,66.731,lower],
      [-28.757,66.682,-30.142,66.682,lower],
      [-35.673,64.637,-35.673,68.768,mid],[-35.628,64.639,-33.697,64.639,mid],[-35.628,68.789,-33.707,68.789,mid],
      [-35.076,57.361,-31.551,57.361,upper],[-31.571,57.366,-31.571,52.958,upper],
      [-31.571,52.958,-27.552,52.958,upper],[-27.552,52.958,-27.552,57.366,upper],[-35.071,57.416,-35.071,64.361,upper],[-35.019,64.364,-30.21,64.364,upper],
      [-27.554,57.368,-27.554,64.707,upper],[-27.554,66.69,-27.554,68.776,upper],[-27.536,68.796,-30.187,68.796,upper],
      [-30.116,64.428,-30.116,66.806,upper]
   ])rail(m,[u,v],[x,z],y,1.056,'glass');
   for(let i of [-1,1]){
     bollard(m,-35.454,66.678+1.497*i,mid,.117,.741);
     if(i>0)bollard(m,-27.868,68.265,upper,.131,.796)
   }
   // A real slatted spandrel conceals the stair turn on the marine side.
   for(let j=0;j<27;j++){
     const v=57.797+.236*j;if(v>60.671&&v<63.298)continue;
     m.panel(-27.754,6.285,v,.111,3.338,.071,j%5?smoke:bronze,j%5?walnut:patina,0,[0,.239,0])
   }
   // Keep the stair opening unobstructed, including overhead at the last tread.
   // Spandrel bays on the two sides deliberately skip the full entrance width.
   stop(-27.761,59.219,.133,2.886,4.59,7.961,'wall');
   stop(-27.761,63.505,.133,1.121,4.59,7.961,'wall');
   plaque(st.details,-27.509,6.791,61.271,'云 帆 海 浴 场','M O O N   B A Y    /    0 1   —   0 3',3.611,PI*.5);
   plaque(st.details,-30.217,6.423,58.716,'01　内湾','B A Y    /    + 4 . 5   M',1.722);
   plaque(st.details,-28.773,5.49,65.038,'观海台　↑','U P P E R    /    0 2',1.442,-PI*.5,true);
   for(let s of [-1,1]){
      n.pole([-30.217+s*.613,6.624,58.716],[-30.217+s*.613,8.218,58.716],.022,pewter,patina,9);
      n.pole([-28.773,5.666,65.038+s*.551],[-28.773,8.151,65.038+s*.551],.022,pewter,patina,9);
      n.pole([-27.509,7.258,61.271+s*1.462],[-27.509,8.151,61.271+s*1.462],.041,pewter,patina,9);
      n.pole([-27.439,7.389,61.271+s*1.462],[-27.137,7.361,61.271+s*1.462],.021,bronze,patina,9);
      n.panel(-27.141,7.291,61.271+s*1.462,.194,.129,.711,pewter,patina,.044);
      n.panel(-27.189,7.213,61.271+s*1.462,.127,.031,.63,porcelain,light);
      glowAt(-27.199,7.172,61.271+s*1.462,3.479,.785,true);
      m.panel(-27.619,6.163,62.033+s*1.402,.183,3.524,.171,metal,patina,.039);
      m.panel(-27.515,6.113,62.033+s*1.402,.026,3.31,.092,porcelain,light);
      glowAt(-27.453,5.184,62.033+s*1.402,3.477,.663,true);
      n.panel(-30.598,7.946,61.715+s*1.962,3.984,.041,.153,metal,smooth);
      n.panel(-30.598,7.911,61.715+s*1.962,3.857,.031,.102,porcelain,light);
      glowAt(-30.381,7.839,61.715+s*1.962,3.665,.889,true);
      wash(-30.563,lower,61.715+s*1.962,5.892,4.888,0,.293,0xffd599);
      for(let k of [-1,1]){
       const u=-31.099+2.047*s,v=61.121+k*1.867;
       n.disc(u,12.041,v,.187,.143,bronze,patina,15);
       n.pole([u,11.865,v],[u,12.698,v],.041,bronze,patina,9);
       n.disc(u,11.938,v,.154,.068,porcelain,light,15);
       glowAt(u,11.858,v,4.467,.881,true);wash(u,upper,v,5.851,6.771,0,.387);
      }
   }
   plaque(st.details,-34.17,9.196,62.842,'环湾直达','0 3    /    E X P R E S S',1.479,PI*.5);
   stop(-34.746,62.842,.39,3.783,upper,9.844,'wall');
   m.panel(-34.824,9.083,62.842,.248,1.381,3.478,deep,smooth,.061);
   n.panel(-34.643,9.823,62.842,.047,.028,3.369,porcelain,light);
   for(let i=0;i<13;i++)n.panel(-34.661,9.107,61.379+i*.247,.077,1.406,.084,ash,oak);
   n.panel(-34.42,9.166,62.842,.334,.276,.116,bronze,patina);
   rescueRing(n,-31.878,5.012,64.456);
   canopy(st);skyDeck(st,build);st.finish()
 }
 tower();

 // Both channels use the same arc-length model for the shell, flowing film,
 // transverse collars, hull clearance and the rider's acceleration.
 const channels=[];
 const wetLiner=phong('瓷白 · 湿式航槽',0xffffff,117,0xb0c9c3,{vertexColors:true});
 const wake={value:new T.Vector2(-30,-30)};
 const flumeFilm=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,
   uniforms:{tiles10:{value:seaTiles},washTime:waveTime,bathSun:fx.dir,night10:nightMix,late10:midnight9,rides10:wake},
   vertexShader:`uniform float washTime;
    uniform vec2 rides10; attribute vec4 crest10;
    varying vec4 slip;varying vec3 waterPoint,axis;
    void main(){
      vec3 p=position;
      float s=crest10.x,v=uv.y*2.-1.,lead=mix(rides10.x,rides10.y,crest10.w)-s;
      float rider=smoothstep(-.66,.45,lead)*(1.-smoothstep(.45,3.78,lead));
      float curl=max(0.,crest10.y*v);
      float crest=.18*curl+.059*rider;
      p.y+=(.0067+crest*.085)*sin(s*5.4-washTime*14.4+cos(v*6.17));
      p.y+=.0039*sin(s*9.25-washTime*19.+v*5.64);
      p.y+=crest*smoothstep(.13,.88,abs(v))*(.763+.237*sin(s*7.91-washTime*8.84));
      slip=vec4(s,v,crest10.z,crest);waterPoint=p;axis=normal;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
   fragmentShader:`uniform sampler2D tiles10;uniform vec3 bathSun;
    uniform float washTime,night10,late10;
    varying vec4 slip;varying vec3 waterPoint,axis;
    void main(){
      float side=abs(slip.y);
      vec4 wave=texture2D(tiles10,vec2(slip.x*.131-.492*washTime,slip.y*.263));
      vec4 foam=texture2D(tiles10,vec2(slip.x*.419-.965*washTime,slip.y*.593)+wave.rg*.079);
      float haze=smoothstep(.18,.72,mix(wave.z,foam.z,.56)+.22*wave.a);
      float bands=pow(abs(sin(16.39*slip.y+9.*wave.r+foam.b)),2.);
      vec3 eye=normalize(cameraPosition-waterPoint);
      vec3 n=normalize(axis*sign(dot(axis,eye))+vec3(wave.r-.5,.22*foam.a,wave.g-.5)*.47);
      float shine=pow(max(0.,dot(reflect(-eye,n),bathSun)),64.);
      float rim=pow(1.-clamp(dot(eye,n),0.,1.),2.);
      vec3 colour=mix(vec3(.264,.712,.794),vec3(.842,.973,.977),haze*.5+bands*.136+rim*.229);
      colour=mix(colour,vec3(.381,.624,.767),.27*night10);
      colour=mix(colour,vec3(.171,.49,.637),.64*late10);
      float outer=smoothstep(.54,.993,side+.123*(wave.b-.5));
      float lace=smoothstep(.49,.86,foam.g*.647+wave.a*.592+.32*bands);
      float froth=clamp((slip.w*14.+.227*outer)*lace,0.,1.);
      colour+=vec3(.26,.19,.17)*(outer*.463+shine+.23*rim);
      colour=mix(colour,vec3(.969,.998,1.)*(1.-.267*night10),froth);
      float opacity=mix(.621+.29*haze,.152+.124*haze+.224*rim,slip.z);
      gl_FragColor=vec4(colour,clamp(opacity+.148*outer+froth*.51,0.,1.)*(1.-smoothstep(.892,1.,side)));
    }`
 });
 // Only the active lane emits this tiny local bow wave. No CPU particles.
 function sprayBow(st){
   const g=new T.BufferGeometry(),seeds=[];
   for(let i=0;i<136;i++)seeds.push(hash(i,27),hash(i,212),hash(737,i));
   g.setAttribute('position',new T.Float32BufferAttribute(seeds,3));
   const m=new T.ShaderMaterial({
     uniforms:{phase:waveTime,pixel:{value:620},dusk:nightMix,force:{value:0}},
     transparent:true,depthWrite:false,
     vertexShader:`uniform float phase,pixel,force;varying float a;
      void main(){
       float side=sign(position.z-.5);
       float u=fract(position.x+phase*(2.64+.72*position.y));
       float r=position.y*(.66+.34*force);
       vec3 p=vec3(side*(.31+.392*u+.12*r),.092+.141*u+.439*r*4.*u*(1.-u),-.49+1.17*u+.257*position.z);
       vec4 eye=modelViewMatrix*vec4(p,1.);
       gl_Position=projectionMatrix*eye;
       gl_PointSize=clamp(pixel*(.006+.018*r)/max(.24,-eye.z),1.,14.);
       a=(1.-smoothstep(.427,1.,u))*(.172+.524*force);
      }`,
     fragmentShader:`uniform float dusk;varying float a;
      void main(){
       float f=1.-smoothstep(.05,.485,length(gl_PointCoord-.5));
       gl_FragColor=vec4(mix(vec3(.932,.984,1.),vec3(.578,.804,.883),dusk),f*a);
      }`
   });
   const bow=new T.Points(g,m);bow.name='滑行 · 近身水花';bow.visible=false;
   bow.frustumCulled=false;bow.renderOrder=7;st.details.add(bow);mirrorExcluded.push(m);
   detailCallbacks.push(()=>{if(bow.visible)m.uniforms.pixel.value=canv.height*.823});
   return (p=null,index=0,d=0,angle=0)=>{
     if(!p){bow.visible=false;wake.value.set(-30,-30);return}
     bow.position.copy(p);bow.rotation.y=-angle;bow.visible=true;
     wake.value.setComponent(index,d);m.uniforms.force.value=S(.13,8.917,d)
   }
 }
 function splashSite(st,x,z,yaw,r=1,onDemand=false){
   const mist=new T.BufferGeometry(),data=[];
   for(let j=0;j<327;j++)data.push(hash(j,13),hash(j,22),hash(727,j));
   mist.setAttribute('position',new T.Float32BufferAttribute(data,3));
   const delta={value:0};
   const droplets=new T.Points(mist,new T.ShaderMaterial({
    uniforms:{clock:waveTime,pixels:{value:658},depth10:nightMix,dip:delta},
    depthWrite:false,transparent:true,
    vertexShader:`uniform float clock,pixels,dip;varying float fade;
     void main(){
       float f=fract(position.x+clock*(1.148+.207*position.z));
       float w=.468+.543*position.z;
       vec3 q=vec3((position.y-.5)*(1.12+.86*f+dip*.94),.068+4.*f*(1.-f)*(.096+.291*w+.671*dip*w),-f*(1.834+.868*w+dip*1.066));
       vec4 eye=modelViewMatrix*vec4(q,1.);
       gl_Position=projectionMatrix*eye;
       gl_PointSize=clamp(pixels*(.018+.045*w)/max(.231,-eye.z),1.,17.);
       fade=(1.-smoothstep(.43,1.,f))*smoothstep(.013,.257,f)*(.618+.286*dip);
     }`,
    fragmentShader:`varying float fade;uniform float depth10;void main(){
      float h=1.-smoothstep(.039,.489,length(gl_PointCoord-.5));
      gl_FragColor=vec4(mix(vec3(.923,.982,.997),vec3(.732,.843,.969),depth10),fade*h);
     }`
   }));
   droplets.position.set(x,.113,z);droplets.rotation.y=-yaw;droplets.renderOrder=6;droplets.frustumCulled=false;
   st.details.add(droplets);mirrorExcluded.push(droplets.material);
   const mat=new T.ShaderMaterial({uniforms:{foamT:waveTime,seaTex:{value:seaTiles},grain:{value:lut},night10:nightMix,impact10:onDemand?delta:{value:1}},
     depthWrite:false,transparent:true,
     vertexShader:`varying vec2 q;void main(){
      q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
     fragmentShader:`uniform float foamT,night10,impact10;uniform sampler2D seaTex,grain;varying vec2 q;
      void main(){
       vec2 uv=vec2(q.x,q.y-.356*foamT);
       vec4 a=texture2D(seaTex,uv*.633);
       vec4 b=texture2D(grain,uv*1.19+a.gr*.061);
       float g=length((q-.5)*vec2(2.32,2.128));
       float t=smoothstep(.281,.79,a.b*.41+b.g*.76+a.a*.381);
       float shape=1.-smoothstep(.34,.96,g+.27*(b.r-.5));
       gl_FragColor=vec4(mix(vec3(.826,.947,.936),vec3(.497,.671,.729),night10),shape*(.217+.621*t)*impact10);
      }`
   });
   const foam=draw(st.details,plane,mat,'出水口 · 泡沫',false);
   foam.position.set(x+sin(yaw)*1.498,.113,z-cos(yaw)*1.498);foam.rotation.y=-yaw;foam.scale.set(3.944*r,1,5.242*r);
   foam.renderOrder=2;mirrorExcluded.push(mat);
   detailCallbacks.push(()=>{droplets.material.uniforms.pixels.value=canv.height*.946});
   if(onDemand)foam.visible=droplets.visible=false;
   game.tick((t,dt)=>{
     if(delta.value>.001)delta.value*=Math.exp(-3.173*dt);
     if(onDemand)foam.visible=droplets.visible=delta.value>.031
   });
   return delta
 }
 // A separate south-east branch starts on the float after the third arch.
 // A swimmer returns via a second, lower flight outside the launching lane.
 function flyingFish(){
   const st=sector('飞鱼 · 海上跳板',-.45,1.997,60.586,86,312),{m,n}=st;
   const z=61.309,H=2.488,tip=3.264,target=6.464,topX=.862;
   const floatStart=[-11.876,56.449],floatEnd=[-5.137,z];
   steppingPad(m,n,floatStart,floatEnd,1.13,-.285,3);
   patio(m,n,-3.845,60.863,3.214,7.032,deckY);
   patio(m,n,-.262,58.758,3.958,2.826,deckY);
   // The side lane is deliberately below the diving flight: its final tread
   // sits below the mean waterline so a player can swim up and walk out.
   for(let i=0;i<5;i++){
     const x=1.921+.394*i,y=deckY-.175*(i+1);
     m.panel(x,y-.093,58.773,.402,.184,2.379,ash,oak);
     n.panel(x+.141,y-.014,58.772,.047,.035,2.383,champagne,patina);
     n.panel(x+.201,y-.061,58.769,.015,.043,2.016,porcelain,light);
     game.floor(x,58.773,.408,2.379,0,y);
     shape(x,58.773,.413,2.379)
   }
   for(let s of [-1,1]){
     const u=58.769+s*1.091;
     m.pipe([[1.262,deckY,u],[1.422,1.379,u],[2.184,1.194,u],[3.422,.68,u],[3.608,-.317,u]],.039,pewter,patina,9,16);
     stop(2.411,u,2.464,.106,-.758,1.362,'rail');
     pier(m,1.422,u,deckY,.133,0);
     n.disc(1.418,.837,u,.081,.397,bronze,patina,12);
     glowAt(1.41,1.233,u,1.767,.587)
   }
   stair(-2.252,.488,z,deckY,H,1.964,11,m,n);
   patio(m,n,1.037,z,1.113,2.104,H,.298,false);
   for(let s of [-1,1]){
     const u=z+s*.926;
     pedestal(m,n,1.382,u,H,.947);
     rail(m,[.498,u],[1.459,u],H,1.048,'glass');
     m.pole([1.396,1.214,u],[2.121,2.257,z+s*.386],.057,bronze,patina,11);
     n.pole([1.328,1.228,u],[2.04,2.235,z+s*.386],.019,pewter,patina,8);
     stop(1.814,z+s*.636,.618,.474,1.367,2.312,'brace');
     m.panel(.586,H-.347,u,.977,.077,.082,bronze,patina)
   }
   const board=make('弹性跳板',st.shell,1.561,H,z),b=model(board);
   b.panel(.926,-.079,0,1.928,.151,1.041,shell,smooth,.037);
   b.panel(.936,-.003,0,1.843,.018,.937,0x529591,fabric);
   for(let s of [-1,1]){
     b.panel(.922,-.086,s*.516,1.851,.038,.019,deep,smooth);
     b.panel(.926,-.077,s*.532,1.819,.022,.015,porcelain,light)
   }
   for(let j=0;j<17;j++)b.panel(.117+.102*j,.011,0,.028,.009,.844,j>13?linen:0x427878,fabric);
   b.end();slab(2.484,z,1.939,1.053,H,.159);
   shape(1.083,z,4.825,2.137);
   for(let s of [-1,1]){
     const x=-3.824+1.274*s;
     bollard(m,x,64.086,deckY,.104,.619);
     pier(m,x,57.679,deckY,.109,.14)
   }
   rail(m,[-5.324,64.258],[-2.379,64.258],deckY,.994);
   rail(m,[-2.379,64.258],[-2.379,62.375],deckY,.994);
   rail(m,[-5.327,57.499],[-.074,57.499],deckY,.996);
   rescueRing(n,-4.617,1.083,57.645);
   plaque(st.details,-3.885,1.399,64.177,'飞鱼跳台','F L Y I N G   F I S H',1.887,PI,true);
   rescueRing(n,-2.556,1.086,63.327,-PI/2);
   medallion(n,-3.799,.589,z,.561,-PI/2);
   wash(-3.867,deckY,z,4.122,5.32,0,.259);
   // Soft floating foam segments yield to the swimmer, just like the
   // existing bath rope. The gap is large enough to land inside the ring.
   const buoy=make('跳水浮圈',st.shell,target,.062,z),r=model(buoy,false);
   for(let j=0;j<32;j++){
     const a=j*TAU/32,b=(j+1)*TAU/32;
     const pick=j%8;
     r.pole(roundVec(0,0,0,1.321,a),roundVec(0,0,0,1.321,b),.121,
         pick===0||pick===7?linen:pick===1||pick===6?champagne:indigo,smooth,9);
     if(pick===0)r.disc(1.32*cos(a),.111,1.32*sin(a),.059,.04,porcelain,light,12)
   }
   r.hoop(0,.016,0,1.47,.021,rope,fabric,'y',46);r.end();
   shape(target,z,3.636,3.636);
   const splash=splashSite(st,target-1.27,z,PI/2,.648,true);
   const elapsed=3.982,step=(u,p,start)=>{
     const t=u*elapsed;
     if(t<.76){
       rideLerp(p,start,{x:1.976,y:H,z,yaw:PI/2,pitch:-.311},t/.76);
       return
     }
     if(t<1.364){
       const f=(t-.76)/.604,dip=sin(PI*f)**2;
       board.rotation.z=-.074*dip;
       p.x=L(1.976,tip,f*f);p.y=H-.147*dip;p.z=z;
       p.pitch=L(-.311,.079,f);p.yaw=PI/2;
       return
     }
     board.rotation.z=0;
     const f=clamp((t-1.364)/1.281,0,1),v=S(2.645,2.914,t);
     p.x=L(tip,target,f)+.274*v;p.z=z;p.y=H*(1-f)+4*2.532*f*(1-f)-.607*f- .553*v;
     p.pitch=.079-.621*S(.097,.886,f)+.489*S(2.457,2.997,t);p.yaw=L(PI/2,-.916,S(2.573,elapsed,t));
     if(f>.931&&v<.824)splash.value=1
   };
   const jump=()=>{
     const start={...P};
     game.ride(elapsed,(u,p)=>step(u,p,start),()=>{
       board.rotation.z=0;
       const q=atEnd({x:target+.274,y:-1.16,z},2.389);
       place(q.x,q.z,-.916,-.053,q.y);chime()
     },'飞鱼跳台')
   };
   const near=()=>abs(P.y-H)<.292&&P.x>.146&&abs(P.z-z)<.951;
   action(1.842,H,z,2.136,'飞鱼跳台 · 跃入浮圈',jump,near,.566);
   Trips.point('bayDive','飞鱼跳台',topX,H,z,PI/2,-.299,'浮桥赛三号门后接东侧浮台。沿短梯上跳板，跃入蓝白浮圈，从旁边的亲水踏步上岸。',2.374);
   Trips.shortcuts.bayDive=jump;
   detailCallbacks.push(camera=>{
     if(!st.details.visible||!st.shell.visible)return;
     const time=waveTime.value;
     buoy.position.y=.062+.031*sin(2.644*time)-.119*splash.value;
     buoy.rotation.set(.016*sin(2.39*time),.061*sin(.783*time),.023*cos(2.94*time))
   });
   st.finish();
   return {floatStart,floatEnd,tip,target,z,height:H,landing:[target+.274,-1.16,z],elapsed,jump}
 }
 const dive=flyingFish();
 function channel(st,title,nodes,r,outer=false){
   const {m,n}=st,curve=new T.CatmullRomCurve3(nodes.map(p=>new V(...p)),false,'centripetal');
   curve.arcLengthDivisions=681;curve.updateArcLengths();
   const length=curve.getLength(),sectionCount=Math.ceil(length/(outer?.321:.243));
   function section(u){
     let p=curve.getPointAt(u),dir=curve.getTangentAt(u);
     let yaw=Math.atan2(dir.x,-dir.z),pitch=Math.atan2(dir.y,hypot(dir.x,dir.z));
     const v=curve.getTangentAt(clamp(u-.012,0,1)),w=curve.getTangentAt(clamp(u+.012,0,1));
     const bend=outer?.362*Math.tanh((w.x*v.z-v.x*w.z)*3.476)*S(0,.039,u)*S(1,.928,u):clamp((w.x*v.z-v.x*w.z)*2.417,-.171,.171)*S(0,.104,u)*S(1,.891,u);
     const edge=(a,rim=0,lift=0)=>{
       const X=(r+rim)*sin(a),h=p.y+r-(r+rim)*cos(a)+lift+bend*X;
       return [p.x+cos(yaw)*X,h,p.z+sin(yaw)*X]
     };
     return {p,yaw,pitch,bend,edge,u}
   }
   let sections=Array.from({length:sectionCount+1},(_,i)=>section(i/sectionCount));
   const p=(u,v)=>sections[Math.round(u*sectionCount)].edge(PI*(v-.5));
   const outerP=(u,v)=>sections[Math.round(u*sectionCount)].edge(PI*(v-.5),.09);
   const film=(u,v)=>sections[Math.round(u*sectionCount)].edge((v-.5)*1.719,-.027,.064*(1.-.864*(2*v-1)**2));
   // Use the actual section indices on both sides of each glazing joint.
   // In the clear spans the opaque ceramic and its backing are physically
   // absent. A single shared water film runs continuously over the joints.
   const windows=outer?[[.322,.531],[.619,.786]].map(ab=>ab.map(v=>Math.round(sectionCount*v))):[];
   function surface(label,mat,fn,nv,tint,clear=false){
     const geo=sheet(null,label,mat,sectionCount,nv,fn,tint);
     if(windows.length){
       const ix=geo.index.array,list=[];
       for(let j=0;j<nv;j++)for(let i=0;i<sectionCount;i++){
         if(clear!==windows.some(([a,b])=>i>=a&&i<b))continue;
         const t=(i+j*sectionCount)*6;
         for(let k=0;k<6;k++)list.push(ix[t+k])
       }
       geo.setIndex(list)
     }
     return draw(st.shell,geo,mat,title+' · '+label,!clear)
   }
   surface('内槽',wetLiner,p,26,(u,v)=>abs(v-.5)>.46?indigo:porcelain);
   surface('外壳',smooth,outerP,22,(u,v)=>abs(v-.5)>.377?(outer?deep:ink):shell);
   if(outer){
     surface('夹层玻璃 · 内面',glass,p,26,0xc6edf1,true).renderOrder=2;
     surface('夹层玻璃 · 外面',glass,outerP,22,0x82ced4,true).renderOrder=1;
     for(const j of windows.flat()){
       const q=sections[j],hoop=[];
       for(let k=0;k<=26;k++){
         const a=PI*(k/26-.5);
         hoop.push(q.edge(a,.112));
         if(!k)continue;
         const b=a-PI/26;
         m.face(q.edge(a),q.edge(b),q.edge(b,.095),q.edge(a,.095),champagne,patina)
       }
       m.pipe(hoop,.067,champagne,patina,8,28);
       n.pipe(hoop.map(p=>[p[0],p[1]-.034,p[2]]),.04,porcelain,light,7,28)
     }
   }
   const filmFace=sheet(st.shell,title+' · 流水',flumeFilm,sectionCount,16,film,porcelain,false);
   const pulses=[];
   for(let j=0;j<=16;j++)for(let i=0;i<=sectionCount;i++){
     const clear=windows.some(([a,b])=>i>=a&&i<=b);
     pulses.push(length*i/sectionCount,sections[i].bend,clear?1:0,outer?1:0)
   }
   filmFace.geometry.setAttribute('crest10',new T.Float32BufferAttribute(pulses,4));
   filmFace.renderOrder=3;mirrorExcluded.push(flumeFilm);
   for(let j of [-1,1]){
      const cords=sections.map(q=>q.edge(j*PI*.5,.057));
      const inlay=sections.map(q=>q.edge(j*1.321,.094));
      m.pipe(cords,.082,outer?deep:indigo,smooth,8,sectionCount);
      n.pipe(inlay,.022,champagne,patina,6,sectionCount);
      const edge=sections.map(q=>q.edge(j*1.254,.094));
      n.pipe(edge,.014,porcelain,light,6,sectionCount)
   }
   for(let j of [0,sectionCount]){
     const q=sections[j];
     for(let k=0;k<28;k++){
       const a=PI*(k/28-.5),b=PI*((k+1)/28-.5);
       m.face(q.edge(a),q.edge(b),q.edge(b,.091),q.edge(a,.091),shell,stone)
     }
   }
   const collarCount=Math.ceil(length/2.483);
   for(let j=0;j<=collarCount;j++){
      let u=clamp(j/collarCount,.013,.986),q=section(u);
      const pts=Array.from({length:23},(_,i)=>q.edge(PI*(i/22-.5),.129));
      n.pipe(pts,.048,bronze,patina,7,24);
      for(let k of [-1,1]){
       const [x,y,z]=q.edge(k*1.432,.159);
       n.bulb(x,y,z,.067,.119,.071,champagne,patina);
       if(!(j%2))glowAt(x,y,z,outer?1.771:1.437,.541,false,outer&&j%4?0x7ac6d9:0xffc690)
      }
   }
   const y0=nodes[0][1],steps=Math.ceil(length/.347),ds=length/steps;
   const schedule=[0];
   let duration=0,lastSpeed=1.031;
   for(let i=0;i<steps;i++){
    const a=section(i/steps),b=section((i+1)/steps),q=section((i+.5)/steps);
    const x=q.p.x,z=q.p.z;
    const speed=sqrt(max(.979,outer?lastSpeed**2+17.937*(a.p.y-b.p.y)-ds*(.436+.0061*lastSpeed**2):1.061+17.937*(y0-b.p.y)-.436*(i+1)*ds));
    duration+=2*ds/(speed+lastSpeed);
    schedule.push(duration);lastSpeed=speed;
    const high=max(a.p.y,b.p.y)+r+.153+abs(q.bend)*r,lo=min(a.p.y,b.p.y)-.128;
    stop(x,z,2*r+.25,ds+.224,lo,high,'slide',-q.yaw);
    if(i%5===2)shape(x,z,r*2+.251,1.784,-q.yaw)
   }
   const supports=outer?[.089,.148,.279,.362,.447,.539,.621,.703,.777,.856,.935]:[.054,.221,.427,.612,.792,.917];
   for(let f of supports){
    const q=section(f),p=q.p,low=groundY(p.x,p.z);
    if(p.y-low<.117)continue;
    if(outer){
      const close=channels[0].sections.some(v=>hypot(v.p.x-p.x,v.p.z-p.z)<2.52);
      if(close)continue
    }
    const h=p.y-.109,tall=outer&&h>4.34,R=tall?.174+.071*S(4,14,h):.156;
    m.pole([p.x,low-.627,p.z],[p.x,h,p.z],R,tall?indigo:bronze,tall?smooth:patina,12);
    m.disc(p.x,h-.104,p.z,R+.106,.215,metal,patina,14);
    n.disc(p.x,h-.241,p.z,R+.035,.047,champagne,patina,14);
    if(h>.487){
      m.disc(p.x,.028,p.z,R+.125,.831,0x857e72,stone,14);
      stop(p.x,p.z,2*R+.25,2*R+.25,-.392,.445,'post')
    }
    stop(p.x,p.z,R*2+.058,R*2+.058,low-.627,h-.148,'post');
    for(let k of [-1,1]){
      const end=q.edge(k*.881,.114);
      frameBetween(m,[p.x,max(-.075,h-.471),p.z],end,.106,.128,metal,patina)
    }
    if(!tall)continue;
    // Forks meet the changing pitch of the keel, not a horizontal line
    // below it. The collision for each diagonal is split along its rise.
    const rise=min(2.793,h*.337),reach=rise*.773;
    for(let k of [-1,1]){
      const base=[p.x,h-rise,p.z],to=section(f+k*reach/length).edge(0,.389);
      m.pole(base,to,.084,bronze,patina,10);
      m.disc(to[0],to[1]+.151,to[2],.102,.327,metal,patina,10);
      n.disc(...to,.144,.103,pewter,patina,12);
      for(let j=0;j<4;j++){
        const a=j/4,b=(j+1)/4;
        railBody([L(p.x,to[0],a),L(p.z,to[2],a)],[L(p.x,to[0],b),L(p.z,to[2],b)],.186,
          L(base[1],to[1],a)-.091,L(base[1],to[1],b)+.069,'brace')
      }
    }
    for(let y of [.466,1.144,h-rise]){
      m.disc(p.x,y,p.z,R+.051,.171,bronze,patina,14);
      n.disc(p.x,y+.059,p.z,R+.061,.022,champagne,patina,14)
    }
    n.disc(p.x,1.283,p.z,R+.01,.097,porcelain,light,16);
    glowAt(p.x,1.271,p.z,2.561,.435,false,0xa0d5d7)
   }
   function sample(seconds){
     seconds=clamp(seconds,0,duration);
     let a=0,b=steps;
     while(a+1<b){const i=(a+b)>>1;if(schedule[i]>seconds)b=i;else a=i}
     return section((a+(seconds-schedule[a])/(schedule[a+1]-schedule[a]))/steps)
   }
   const head=section(0),last=section(1),yaw=last.yaw,entry=nodes[0];
   const spray=splashSite(st,last.p.x,last.p.z,yaw);
   const endX=last.p.x+2.87*sin(yaw),endZ=last.p.z-2.87*cos(yaw);
   const landing={x:endX,y:max(-1.16,groundY(endX,endZ)),z:endZ,yaw,pitch:-.031};
   const axis={name:title,curve,length,sections,section,duration,sample,schedule,head,last,entry,landing,spray,windows:windows.map(ab=>ab.map(v=>v/sectionCount))};
   channels.push(axis);return axis
 }
 function channelsAtSea(){
   const st=sector('海湾 · 双线滑道',-13,8.17,59.26,104,454);
   channel(st,'内湾',[
     [-32.78,4.46,62],[-35.43,4.1,61.861],[-37.46,3.627,60.564],
     [-37.97,3.092,58.032],[-36.719,2.431,55.629],[-34.138,1.579,54.067],
     [-30.812,.98,53.23],[-29.211,.57,51.704],[-28.753,.247,49.782]],1.043);
   channel(st,'回湾',[
     [-35.181,17.589,59.244],[-37.762,16.693,59.105],[-40.109,15.738,60.164],
     [-40.731,14.681,62.873],[-38.427,13.375,65.863],[-33.736,12.221,67.194],
     [-27.918,11.336,68.041],[-19.452,10.043,69.614],[-11.678,8.718,71.088],
     [-4.235,7.391,73.644],[3.164,6.553,74.108],[9.964,5.637,70.097],
     [11.701,4.796,64.027],[9.27,3.619,58.876],[4.786,2.196,53.741],
     [2.415,1.052,48.958],[2.08,.526,45.212],[2.674,.247,41.877]],1.081,true);
   const bow=sprayBow(st);
   for(let [i,q] of channels.entries()){
    const [x,y,z]=q.entry;
    const outer=i===1;
    for(let s of [-1,1]){
      const u=x+1.155,v=z+s*.927;
      st.m.pipe([[u,y,v],[u-.097,y+.391,v],[u-.469,y+.537,v],[u-1.066,y+.217,v]],.029,pewter,patina,9,14);
      stop(u-.474,v,1.111,.092,y-.068,y+.534,'rail');
      st.n.disc(x+.207,y+.191,v,.061,.44,bronze,patina,11)
    }
    st.m.panel(x+.151,y+.083,z,.418,.154,1.694,deep,smooth,.071);
    st.n.panel(x+.145,y+.151,z,.174,.033,1.513,champagne,patina);
    for(let i=-4;i<=4;i++)st.n.panel(x+.463,y+.057,z+i*.153,.247,.017,.046,deep,smooth);
    const run=(p,elapsed,from)=>{
     const lead=.911,travel=elapsed-lead;
     let q0=q.head;
     if(travel<0){
       const start={x:x+.267,y:y-.411,z,yaw:q0.yaw,pitch:-.276};
       rideLerp(p,from,start,elapsed/lead);return q0
     }
     const last=q.last;
     if(travel<=q.duration){
       const a=q.sample(travel),f=S(0,.325,travel),tilt=clamp(a.pitch-.123,-.542,.041);
       p.x=a.p.x+.267*(1-f);p.y=a.p.y-.411+.02*sin(travel*15);p.z=a.p.z;
       p.yaw=a.yaw;p.pitch=L(-.276,tilt,f);
       bow(a.p,i,a.u*q.length,a.yaw);
       return a
     }
     const u=clamp((travel-q.duration)/.763,0,1),v=(1-pow(1-u,2.281));
     bow();if(u<.17)q.spray.value=1;
     p.x=L(last.p.x,q.landing.x,v);p.z=L(last.p.z,q.landing.z,v);
     p.y=L(last.p.y-.411,q.landing.y,S(0,1,u))-.162*sin(PI*u);
     p.yaw=last.yaw;p.pitch=-.112+.116*sin(PI*u);
     return last
    };
    const ride=()=>{
     // The original second-floor entry is an express transfer. Never
     // interpolate through the old canopy to reach the third-floor seat.
     if(outer&&P.y<summit-1)place(-33.596,z,-PI/2,-.184,summit);
     const from={...P},span=.911+q.duration+.763;
     if(!outer){
       game.ride(span,(u,p)=>run(p,u*span,from),()=>{
         bow();const pos=atEnd(q.landing,3.24);
         place(pos.x,pos.z,q.landing.yaw,q.landing.pitch,pos.y);chime()
       },'海湾滑梯');
       return
     }
     const s={title:'云帆 · 环湾长滑道',kind:'bayChute',external:false,
       exit:()=>s.t>span-.476?{...q.landing,...atEnd(q.landing)}:'bayRun'};
     let a=q.head;
     s.enter=()=>{s.tick(0)};
     s.tick=dt=>{
       a=run(P,s.t,from);
       Trips.status(Math.round(min(1,s.t/span)*100)+' %　·　'+Math.ceil(span-s.t)+' 秒','转动视角看海湾，或切换外景。',s.t/span);
       if(s.t>=span){Trips.leave(true);chime()}
     };
     s.buttons=[['KeyC',()=>s.external?'回到滑道':'外景跟拍',()=>{s.external=!s.external;s.pan=s.tilt=0}],
       ['KeyF','拍照',()=>Trips.snapshot('云帆 · 环湾长滑道')],['KeyE','直接入水',()=>{s.t=span;Trips.leave(true);chime()},'main']];
     s.lens=()=>{
       if(s.external){
          const v=S(0,.61,s.t);
          const angle=Math.atan2(P.x+31.175,P.z-63.115)+clamp(s.pan,-.53,.53);
          const eye=new V(max(-42.288,P.x+sin(angle)*(6.177+1.643*v)),P.y+7.817+clamp(s.tilt,-.64,.598)*3.641,P.z+cos(angle)*7.239);
          Trips.gaze(eye,new V(P.x,P.y+1.077,P.z),58)
       }else Trips.camera(P.x,P.y+1.622,P.z,P.yaw+s.pan,P.pitch+s.tilt,71,.311*a.bend)
     };
     s.cast=t=>{
       const actor=partnerModels[state.seat];
       actor.root.visible=s.external;if(!s.external)return;
       actor.root.position.set(P.x,P.y+.141,P.z);actor.root.rotation.set(-.11,PI-P.yaw,0,'YXZ');
       actor.pose(t,0,false,'滑车')
     };
     s.free=()=>{bow();partnerModels[state.seat].root.visible=false};
     return Trips.begin(s)
    };
    q.start=ride;
    if(outer){
      Trips.point('bayRun','回湾长滑道',-33.596,summit,59.244,-PI/2,-.184,'从云帆三层出发，滑过悬海玻璃段，沿 96 米长弧环湾入海。可切换外景跟拍。',3.461);
      action(-33.596,upper,59.244,2.425,'环湾长滑道 · 直达三层出发',ride,()=>abs(P.y-upper)<.824,.634);
      action(-33.596,summit,59.244,2.425,'环湾长滑道 · 96 米',ride,()=>abs(P.y-summit)<.824,.634);
      Trips.shortcuts.bayRun=ride
    }else{
      action(-31.36,4.49,62,2.293,'沿弧形滑道入海',ride,()=>abs(P.y-lower)<.849,.539);
      Trips.shortcuts.tower=ride
    }
   }
   st.finish()
 }
 channelsAtSea();
 function prospect(){
   const x=-28.478,z=53.493,y=upper;
   const g=visibility(make('云帆 · 黄铜观景镜',root,x,y,z),x,y,z,101);
   const m=model(g),pivot=make('观景镜云台',g,0,1.534,0),head=model(pivot);
   m.disc(0,.062,0,.401,.122,deep,smooth,29);
   m.disc(0,.16,0,.296,.132,bronze,patina,25);
   m.disc(0,.753,0,.109,1.165,champagne,patina,18);
   m.disc(0,1.263,0,.218,.242,deep,smooth,21);
   m.disc(0,1.367,0,.216,.04,bronze,patina,21);
   for(let i=0;i<8;i++){
     const a=i*TAU/8;
     m.disc(.327*cos(a),.131,.327*sin(a),.028,.027,pewter,patina,6)
   }
   for(let k of [-1,1]){
     const u=.137*k;
     head.pole([u,0,-.37],[u,0,.187],.124,bronze,patina,21);
     head.pole([u,0,-.371],[u,0,-.481],.151,deep,smooth,23);
     head.pole([u,0,-.489],[u,0,-.5],.129,seaGlass,enamel,23);
     head.pole([u,0,.182],[u,0,.267],.084,champagne,patina,17);
     head.pole([u,0,.249],[u,0,.321],.067,iron,smooth,17);
     head.pole([u,0,.318],[u,0,.326],.053,deep,enamel,17);
     head.pipe([[u*.8,-.055,.045],[u*2.461,-.071,.091],[u*2.589,-.286,.177]],.021,tobacco,walnut)
   }
   m.end();head.end();stop(x,z,.673,.783,upper-.041,upper+1.707,'equipment');
   const views=[['三叠飞瀑',-141.253,42.746,-54.138,28,11],['月牙摩天轮',...Ridge.wheel,101,31],
     ['云顶观星台',-133,84,-69,27,10],['蓝莓岸珊瑚站',36.81,4.658,35.861,21,10]];
   const at=(i,zoom=false)=>{
    const a=views[i],range=hypot(a[1]-x,a[3]-z),height=a[2]-y-1.534;
    if(i===1&&!zoom){
       // From the observation terrace a nearby wheel is taller than
       // the horizon. Bisect its lower and upper angles, not its height.
       const half=Ridge.wheelSpec.radius+1.51;
       const tilt=(Math.atan2(height+half,range)+Math.atan2(height-half,range))*.5;
       return [-Ridge.wheelSpec.yaw*rad+.065,tilt]
    }
    return [Math.atan2(a[1]-x,z-a[3]),Math.atan2(height,range)]
   };
   function face(a){pivot.rotation.set(a[1],-a[0],0,'YXZ')}
   face(at(0));
   function turn(){
     const s={kind:'bayView',title:'云帆 · 观海台',index:0,zoom:false};
     const next=d=>{s.index=(s.index+d+views.length)%views.length;s.pan=s.tilt=0;s.zoom=false};
     s.buttons=[['KeyA','上一景',()=>next(-1)],['KeyD','下一景',()=>next(1)],
       ['KeyC',()=>s.zoom?'广角':'放大',()=>s.zoom=!s.zoom],
       ['KeyF','拍照',()=>Trips.snapshot('云帆 · '+views[s.index][0])],['KeyE','离开',()=>Trips.leave(true),'main']];
     s.tick=()=>{Trips.status(views[s.index][0]+'　'+(s.index+1)+' / '+views.length,'拖动观景镜，轻点画面切换远近。')};
     s.tap=()=>s.zoom=!s.zoom;
     s.lens=()=>{
       let [a,b]=at(s.index,s.zoom);a+=s.pan;b=clamp(b+s.tilt,-.731,1.177);
       face([a,b]);
       Trips.camera(x+.533*sin(a),y+1.534+.419*sin(b),z-.533*cos(a),a,b,views[s.index][s.zoom?5:4])
     };
     s.free=()=>face(at(0));return Trips.begin(s)
   }
   Trips.point('baySky','云帆观海台',-29.559,upper,55.381,.512,-.098,'从滑梯二层的北侧走上悬挑平台，转动黄铜观景镜看三叠瀑、摩天轮、云顶和蓝莓岸。',2.887);
   action(-29.491,upper,55.079,2.271,'转动黄铜观景镜',turn,()=>abs(P.y-upper)<.781,.414);
   Trips.shortcuts.baySky=turn
 }
 prospect();

 // The tea-house is on the old eastern pontoon. Its bridge lands slightly
 // west of the palm on the waterline, without moving that tree or the sand.
 const seaDeck=.73,teaX=29.837,teaZ=73.093;
 function eastJetty(){
   const st=sector('蓝莓海岸 · 弧形引桥',47.2,1.771,63.2,108),{m,n}=st;
   const path=gangway(st,'东引桥',[
      [54.38,1.453,53.23],[52.49,.994,56.837],[47.2,.583,63.2],[42.904,.645,65.657],[40.71,seaDeck,67.956]
   ],3.48,true);
   const a=path.point(.161),b=path.point(.194),angle=Math.atan2(b[0]-a[0],b[2]-a[2]);
   for(let k of [-1,1]){
     const [x,y,z]=path.point(.161,k*1.647);
     m.disc(x,y+2.386,z,.097,4.722,metal,patina,14);
     stop(x,z,.196,.196,y-.071,y+4.828,'post');
     m.disc(x,y+1.204,z,.117,.131,pewter,patina,14);
     n.disc(x,y+1.317,z,.107,.096,porcelain,light,14);
     n.disc(x,y+3.203,z,.123,.686,ash,oak,14);
     m.pole([x,y+3.151,z],path.point(.161,k*1.04,4.02),.055,bronze,patina,9);
     m.pole(path.point(.161,k*1.646,4.659),path.point(.161,k*2.286,4.689),.045,pewter,patina,9);
     glowAt(x,y+1.317,z,2.192,.63,true);glowAt(x,y+4.161,z,2.973,.667,true);
     flutter(st.details,x,y+4.617,z,angle+(k<0?PI:0),k>0?indigo:seaGlass)
   }
   m.panel(a[0],a[1]+3.984,a[2],3.623,.16,.314,ash,oak,.044,[0,angle,0]);
   n.panel(a[0],a[1]+3.888,a[2],3.415,.064,.15,porcelain,light,0,[0,angle,0]);
   plaque(st.details,a[0],a[1]+3.453,a[2],'浮岛茶吧','M O O N   B A Y   /   T E A   H O U S E',2.678,angle+PI,true);
   wash(a[0],a[1],a[2],3.757,4.303,angle,.372);
   st.finish()
 }
 eastJetty();
 function planter(m,x,y,z,r,tone='palm'){
   m.disc(x,y+.614*r,z,.824*r,1.144*r,shell,stone,19);
   m.disc(x,y+.147*r,z,.843*r,.119*r,bronze,patina,20);
   m.disc(x,y+1.154*r,z,.879*r,.168*r,biscuit,stone,19);
   m.disc(x,y+1.254*r,z,.769*r,.047*r,metal,walnut,15);
   nursery.pot(x,y+1.219*r,z,r,tone);
   stop(x,z,r*1.592,r*1.592,y-.062,y+1.824*r,'pot');
   shadow(x,y,z,r*4.1,r*4.02)
 }
 function teaHouse(){
   const st=sector('浮岛 · 观潮茶吧',teaX,4.41,teaZ,106,481),{m,n}=st;
   const deck=(x0,x1,z0,z1,side=false)=>{
     patio(m,n,(x0+x1)*.5,(z0+z1)*.5,x1-x0,z1-z0,seaDeck,.619,true,side)
   };
   deck(20.856,39.51,67.583,80.857);
   deck(39.51,44.89,67.583,73.964,true);
   deck(39.51,42.426,76.667,80.857);
   deck(33.803,42.426,80.857,84.982,true);
   deck(20.856,26.093,80.857,84.982,true);
   for(let [x,z,X,Z] of [
     [21.028,67.744,37.966,67.744],[43.238,67.744,44.721,67.744],
     [44.721,67.754,44.721,73.793],[44.711,73.793,41.016,73.793],
     [41.428,76.848,42.263,76.848],[42.261,76.849,42.261,84.804],
     [42.258,84.804,34.021,84.804],[21.028,84.804,25.934,84.804],
     [21.028,67.748,21.028,84.804]
   ])rail(m,[x,z],[X,Z],seaDeck,1.016,'glass');
   for(let [x,z] of [[21.277,68.016],[26.204,68.026],[32.874,68.026],[37.933,68.026],
       [44.429,68.026],[44.427,73.55],[41.97,77.12],[41.973,84.483],[34.284,84.474],[25.63,84.488],
       [21.278,84.476],[21.277,76.129],[21.277,71.899],[41.973,80.991]]){
     pier(m,x,z,seaDeck,.166,0);
     bollard(m,x,z,seaDeck,.127,.727)
   }
   for(let [x,z,r,k] of [[22.3,68.911,.611,'palm'],[23.513,68.749,.412,'fig'],[36.101,68.751,.51,'fig'],
       [43.531,72.628,.539,'palm'],[35.211,83.924,.495,'fig'],[24.752,83.964,.511,'palm'],
       [25.036,72.202,.499,'fig'],[34.619,72.359,.531,'fig']])planter(m,x,seaDeck,z,r,k);
   // Independent treads with inset drainage grooves, rub rail and submerged
   // toe board. The final quarter metre is always clear of the pontoon.
   for(let j=0;j<10;j++){
     let x=39.666+.319*j,y=.72-.1756*j;
     m.panel(x,y-.089,75.32,.328,.178,2.427,ash,oak,.024);
     m.panel(x+.154,y-.089,75.32,.039,.14,2.433,bronze,patina);
     for(let t of [-1,1])n.panel(x+.069*t,y+.003,75.32,.034,.011,2.21,iron,smooth)
   }
   for(let k of [-1,1]){
     const z=75.32+k*1.101;
     const r=[[39.364,.646,z],[39.372,1.543,z],[39.622,1.792,z],[40.648,1.193,z],[41.413,.593,z],[41.543,-.514,z]];
     m.pipe(r,.044,pewter,patina,11,19);m.disc(39.348,.818,z,.081,.126,bronze,patina,12);
     stop(40.397,z,2.187,.109,-.368,1.229,'rail');glowAt(39.318,.837,z,1.384,.537,true)
   }
   shape(40.579,75.32,2.366,2.732);
   game.surface((x,z)=>x>39.5&&x<42.697&&abs(z-75.32)<1.21?.72-.55*(x-39.5):null);
   medallion(n,40.754,seaDeck+.002,70.443,.984,-.321);
   rescueRing(n,42.342,1.32,73.669);
   plaque(st.details,42.072,1.527,76.958,'下海','B A T H I N G',1.283,PI);
   shellRoof(st);counter(st);wovenBeds(st);
   st.finish()
 }
 // Double-skin fan roof with a high elliptical oculus. Perimeter fins,
 // laminated rafters and ceiling lights all follow its cambers.
 function shellRoof(st){
   const {m,n}=st;
   const X=teaX,Z=teaZ;
   function point(a,v,d=0){
     const x=X+(2.827+v*5.84)*cos(a)*(1+.035*sin(4*a))+.217*(1-v);
     const z=Z+(1.776+4.072*v)*sin(a)-.362*(1-v);
     const y=7.691-2.052*S(0,1,v)-.293*v*(1-v)+.429*sin(2*a+.618)*v+.231*v*sin(a);
     return [x,y+d,z]
   }
   const roof=(u,v)=>point(u*TAU,v),rim=(u,v)=>point(u*TAU,v,-.214);
   sheet(st.shell,'茶屋 · 钛白翼面',smooth,84,16,roof,porcelain);
   sheet(st.shell,'茶屋 · 编木天井',oak,84,14,rim,fog);
   const centre=[X+.217,7.886,Z-.362];
   for(let j=0;j<84;j++){
     let a=j*TAU/84,b=(j+1)*TAU/84;
     for(let e of [0,1]){
       const p=point(a,e),q=point(b,e);
       m.face(p,q,point(b,e,-.212),point(a,e,-.212),e?shell:ash,stone);
       m.face(point(a,e,-.205),point(b,e,-.205),point(b,e,-.278),point(a,e,-.278),bronze,patina);
       n.face(point(a,e,-.279),point(b,e,-.279),point(b,e,-.304),point(a,e,-.304),porcelain,light);
       if(!(j%6))glowAt(...point(a,e,-.311),2.366,e?.614:.736,true)
     }
     // Tilted glass segments meet a ring beam over the counter.
     m.face(point(a,0),point(b,0),centre,centre,0xbddee7,glass);
     if(!(j%7))m.pole(point(a,0),centre,.029,pewter,patina,8);
     for(let i=0;i<10;i++){
       let u=i/10,v=(i+1)/10;
       if(j%3===0){
        const w=.0063;
        n.face(point(a-w,u,.018),point(a+w,u,.018),point(a+w,v,.018),point(a-w,v,.018),0xbec6c3,smooth)
       }
       let width=.0094-.004*v;
       n.face(point(a+width,u,-.211),point(a+width,v,-.211),point(a+width,v,-.351),point(a+width,u,-.351),smoke,walnut);
       n.face(point(a-width,u,-.341),point(a+width,u,-.341),point(a+width,v,-.341),point(a-width,v,-.341),j%7?biscuit:champagne,j%7?oak:patina);
       if(j%7===0)n.face(point(a-.005,u,-.356),point(a+.005,u,-.356),point(a+.005,v,-.356),point(a-.005,v,-.356),porcelain,light)
     }
   }
   // Short collision ribbons enclose the roof above the open visitor levels.
   for(let j=0;j<30;j++)for(let i=0;i<4;i++){
     let a=(j+.5)*TAU/30,b=(i+.5)/4;
     const p=point(a,b),q=point(a+.012,b),u=point(a,b-.128),v=point(a,b+.128);
     let angle=Math.atan2(p[2]-q[2],q[0]-p[0]);
     stop(p[0],p[2],.246*(2.8+5.77*b),hypot(u[0]-v[0],u[2]-v[2])+.123,
       min(u[1],v[1])-.334,max(u[1],v[1])+.027,'roof',angle)
   }
   stop(30.044,72.734,5.434,3.525,7.31,7.927,'roof');
   for(let [x,z,a] of [[23.535,72.634,PI],[25.5,69.753,4.08],[34.273,69.661,5.357],
       [36.935,73.246,0],[34.116,76.399,.921],[25.703,76.407,2.312]]){
     const joint=[x,3.396,z];
     pier(m,x,z,seaDeck,.194,0);
     m.disc(x,1.992,z,.183,2.731,bronze,patina,16);
     m.disc(x,1.076,z,.265,.739,porcelain,stone,17);
     n.disc(x,1.412,z,.284,.091,bronze,patina,19);
     n.disc(x,1.492,z,.244,.084,porcelain,light,19);
     n.disc(x,2.377,z,.199,1.68,ash,oak,16);
     stop(x,z,.452,.452,.64,3.917,'post');
     shadow(x,seaDeck,z,1.721,1.712);
     glowAt(x,1.49,z,2.168,.62,true);
     wash(x,seaDeck,z,3.64,3.451,0,.32);
     m.disc(x,3.316,z,.193,.259,champagne,patina,16);
     for(let k of [-1,1]){
       const p=point(a+k*.286,.872,-.204);
       const mid=[L(x,p[0],.372),3.892,L(z,p[2],.293)];
       const cr=new T.QuadraticBezierCurve3(new V(...joint),new V(...mid),new V(...p));
       const q=t=>cr.getPoint(t).toArray();
       const ar=Array.from({length:7},(_,i)=>q(i/6));
       m.pipe(ar,.132,ash,oak,10,10);
       n.pipe(ar.map(([X,Y,Z])=>[X-.123*cos(a),Y,Z-.119*sin(a)]),.017,champagne,patina,7,10);
       n.disc(p[0],p[1]-.089,p[2],.214,.127,metal,patina,13);
       for(let j=0;j<3;j++){
         const A=q(j/3),B=q((j+1)/3);
         stop((A[0]+B[0])*.5,(A[2]+B[2])*.5,abs(A[0]-B[0])+.225,abs(A[2]-B[2])+.225,A[1]-.1,B[1]+.037,'brace')
       }
     }
   }
   // Oval pendant lights hang below the oculus on four adjustable stems.
   for(let i=0;i<2;i++){
     const X0=X+.192,Z0=Z-.158,H=4.786-.681*i;
     const arc=(a,y=0)=>[X0+(3.188-.889*i)*cos(a),H+.08*cos(a*2.007)+y,Z0+(1.627-.571*i)*sin(a)];
     for(let j=0;j<56;j++){
       let a=TAU*j/56,b=TAU*(j+1)/56;
       if(!(j%14))m.pole(arc(a,.074),point(a,.093,-.222),.019,bronze,patina,8);
       m.face(arc(a,.07),arc(b,.07),arc(b,-.045),arc(a,-.045),bronze,patina);
       n.face(arc(a,-.043),arc(b,-.043),arc(b,-.122),arc(a,-.122),porcelain,light);
       pipe(arc(a,.072),arc(b,.072),.039,champagne);
       if(!(j%5))glowAt(...arc(a,-.142),1.94,.667)
     }
   }
 }


 // Continuous rounded cabinetry with a profile shadow and no sharp corners
 // at waist height. The brass strips follow the same bends as the stone.
 function radiusTop(m,x,h,z,w,d,r,deep,tint,mat){
    const u=w*.5-r,v=d*.5-r,edge=[];
    for(let i=0;i<4;i++)for(let j=0;j<8;j++){
       const a=(i+j/7)*PI/2;
       edge.push([x+(i===0||i===3?u:-u)+r*cos(a),z+(i<2?v:-v)+r*sin(a)])
    }
    for(let i=0;i<edge.length;i++){
       const a=edge[i],b=edge[(i+1)%edge.length],P=(s,y)=>[s[0],y,s[1]];
       const A=P(a,h),B=P(b,h),C=P(b,h-deep),D=P(a,h-deep);
       m.face(A,B,C,D,tint,mat);
       m.face([x,h,z],B,A,[x,h,z],tint,mat);
       m.face([x,h-deep,z],D,C,[x,h-deep,z],tint,mat)
    }
 }
 const turn=(profile,N=20)=>new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),N);
 const jar=turn([[.001,.002],[.061,.002],[.069,.011],[.069,.182],[.064,.219],[.029,.251],[.025,.258],[.024,.348],[.031,.357],[.032,.376],[.025,.38],[0,.38]],17);
 const glassCup=turn([[0,.001],[.033,.001],[.042,.009],[.006,.016],[.006,.101],[.012,.118],
   [.051,.141],[.062,.162],[.063,.183],[.054,.227],[.051,.228],[.058,.181],[.039,.14],[.018,.132],[0,.132]],17);
 const tumbler=turn([[.001,.001],[.052,.001],[.062,.014],[.071,.142],[.065,.153],[.061,.151],[.056,.018],[0,.014]],18);
 const cushion=turn([[0,.006],[.273,.006],[.31,.015],[.329,.042],[.326,.117],[.318,.14],[.287,.155],[.142,.16],[.004,.158]],26);
 const tray=turn([[.001,.0],[.171,.0],[.208,.027],[.21,.044],[.195,.044],[.183,.027],[.147,.018],[.056,.011],[0,.011]],24);
 const dryGlass=phong('茶室 · 水晶',0xffffff,114,0x96d2eb,{transparent:true,opacity:.464,depthWrite:false});
 shoreline(dryGlass,true);
 const citrus=[0xbec95c,0xadc55a,0xdc9735,0x9ca73b,0x678751,0xeaab4d];
 const drinks=[0x386048,0x3a5250,0x9f5e37,0x793a30,0xb27843,0x305455];
 const sprig=[0x5a8a3e,0x709541,0x518146];
 function bottle(x,y,z,j=0,size=1){
   let tint=drinks[j%drinks.length];
   placePart(jar,powder,x,y,z,size,size,size,tint,null,54);
   placePart(cylinder,powder,x,y+.138*size,z,.07*size,.115*size,.07*size,j%3?linen:biscuit,null,54);
   placePart(cylinder,bolt,x,y+.361*size,z,.033*size,.059*size,.033*size,j%3?champagne:bronze,null,54);
   placePart(bin,powder,x,y+.137*size,z+.071*size,.038*size,.034*size,.005*size,tint,[0,0,PI/4],54)
 }
 function coupe(x,y,z,j=0){
   placePart(tumbler,dryGlass,x,y,z,1,1,1,0xbed4d5,null,39);
   placePart(cylinder,powder,x,y+.066,z,.055,.106,.055,j?0x9f5836:0xf3cd82,null,39);
   for(let k=0;k<4;k++){
     const a=k*1.78;
     placePart(chip,powder,x+.024*cos(a),y+.146,z+.024*sin(a),.032,.023,.029,0xdfdda6,[.341,k,.249],39)
   }
   pipe([x+.013,y+.118,z],[x+.077,y+.292,z+.064],.0047,champagne,bolt,39);
   placePart(cylinder,powder,x-.051,y+.157,z,.044,.014,.044,citrus[j],[1.361,.414,.55],39);
   metrics.glasses++
 }
 function teaLamp(x,y,z,h=.263){
    placePart(cylinder,bolt,x,y+.006,z,.296*h,.049,.296*h,bronze,null,65);
    placePart(cylinder,bolt,x,y+h*.42,z,.062*h,.823*h,.062*h,champagne,null,65);
    placePart(cylinder,powder,x,y+h*.851,z,.29*h,.229*h,.29*h,linen,null,65);
    placePart(sphere,bolt,x,y+.965*h,z,.339*h,.128*h,.339*h,bronze,null,65);
    glowAt(x,y+.833*h,z,h*4.361,.799);
    wash(x,y,z,h*4.867,h*4.867,0,.476)
 }
 function fruitDish(x,y,z){
   placePart(tray,wood,x,y,z,1.251,1.18,1.251,tobacco,null,51);
   for(let i=0;i<11;i++){
     const a=i*TAU/7,w=i<7?.163:.082;
     placePart(sphere,powder,x+w*cos(a),y+.102+(i<7?0:.121),z+w*sin(a),.078,.086,.082,citrus[i%6],[.13,a,.231],51)
   }
 }
 const rind=phong('青椰果皮',0xffffff,28,0x504335,{vertexColors:true});
 shoreline(rind);
 {
   const film=rind.onBeforeCompile;
   rind.customProgramCacheKey=()=>'moon-coconut-rind';
   rind.onBeforeCompile=(sh,...args)=>{
     film.call(rind,sh,...args);
     sh.vertexShader='varying vec3 coconutP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n coconutP=position;');
     sh.fragmentShader='varying vec3 coconutP;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       vec2 peel10=vec2(atan(coconutP.x,coconutP.z)*.15914+.007*sin(coconutP.y*7.),coconutP.y);
       vec3 fiber10=texture2D(bathGrit,peel10*vec2(2.95,.364)).rgb;
       float ridge10=sin(peel10.x*37.699+.81*fiber10.x)*.5+.5;
       float bruise10=smoothstep(.71,.91,texture2D(bathGrit,peel10*vec2(.56,.71)).x);
       vec3 green10=mix(vec3(.25,.307,.047),vec3(.436,.501,.061),.572*fiber10.g+.453*ridge10);
       green10*=.786+.428*fiber10.r;
       green10=mix(green10,vec3(.327,.168,.055),bruise10*.74);
       diffuseColor.rgb=green10*(.712+.391*smoothstep(.039,.252,coconutP.y));
     `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       normal=normalize(normal+(fiber10-.5)*.093);
     `)
   }
 }
 function icedCoconut(st,x,y,z){
   const g=make('现开椰青',st.details,x,y,z),n=model(g,false);
   const husk=turn([[0,.006],[.083,.006],[.119,.031],[.151,.072],[.173,.121],[.173,.178],[.156,.234],[.131,.267],[.108,.293],[.079,.287],[0,.217]],34);
   const v=husk.attributes.position;
   for(let i=0;i<v.count;i++){
     const u=v.getX(i),h=v.getY(i),w=v.getZ(i),a=Math.atan2(u,w);
     const k=1+.031*sin(a*3+h*.38)+.009*sin(a*9.1)-.004*cos(h*29+a*13);
     v.setXYZ(i,u*k,h,w*k)
   }
   husk.computeVertexNormals();n.primitive(husk,0,0,0,1,1.065,1,0xbac765,rind);
   n.primitive(turn([[.151,.244],[.126,.281],[.091,.314],[.064,.315],[.058,.303],[.057,.285],[0,.276]],32),0,0,0,1,1,1,linen,stone);
   n.disc(0,.302,0,.057,.006,0xa19a6e,enamel,25);
   for(let j=0;j<28;j++){
     const a=-.819+hash(7,j)*1.628,h=.097+.097*hash(j,4),r=.173*(1+.031*sin(a*3+h*.38)+.009*sin(a*9.1)-.004*cos(h*29+a*13));
     const q=.0019+.003*hash(2,j);
     n.primitive(chip,r*sin(a),h,r*cos(a),q,q*1.123,q,0xdddcb5,enamel)
   }
   const straw=[[.009,.283,.019],[.029,.392,.031],[.04,.484,.076],[.047,.51,.104],[.051,.517,.216]];
   n.pipe(straw,.0087,champagne,patina,9,12);
   n.pole([.051,.517,.215],[.051,.517,.218],.006,iron,smooth,9);
   for(let j=0;j<3;j++)n.bulb(-.061+j*.041,.368,.054,.022,.064,.011,sprig[j],oak,[.369+.161*j,.477,.71-.418*j]);
   // Two cross-sections of lime, with visible pith around each segment.
   const mat=new T.Matrix4().makeRotationFromEuler(new T.Euler(-.516,-.43,.213)).setPosition(-.086,.319,.076);
   const p=(a,r,h)=>new V(r*cos(a),r*sin(a),h).applyMatrix4(mat).toArray();
   n.pole(p(0,0,-.009),p(0,0,.006),.059,0x75a045,enamel,24);
   n.pole(p(0,0,.006),p(0,0,.007),.053,linen,stone,24);
   for(let k=0;k<9;k++){
     let a=TAU*k/9;
     n.face(p(a,.007,.008),p(a+.047,.048,.008),p(a+.332,.05,.008),p(a+.638,.049,.008),k%2?0xc7dc77:0xd5de6e,enamel)
   }
   n.end();
   return g
 }
 let drinkSession=null,drinkGlass=null,drinkCounter=0;
 function drink(){
   if(state.ride||Trips.active)return false;
   const start={...P},g=drinkGlass;
   const stand={x:29.685,y:.73,z:75.328,yaw:.013,pitch:-.122};
   const seat={x:29.692,y:.791,z:74.297,yaw:.03,pitch:-.374};
   const still=g.position.clone();
   const done=()=>{
     g.position.copy(still);g.rotation.set(0,0,0);drinkSession=null
   };
   const onServe=(v,p)=>{
     // Approach through the clear centre bay and lean over the serving ledge.
     // The glass remains on its coaster during the entire drink.
     const approach=S(0,.22,v)*(1-S(.821,1,v));
     rideLerp(p,start,stand,approach);
     const u=S(.216,.454,v)*(1-S(.679,.829,v));
     if(u>0)rideLerp(p,stand,seat,u);
     const sip=S(.421,.547,v)*(1-S(.578,.689,v));
     p.pitch+=sip*.056;p.y-=sip*.074;
     g.rotation.y=.069*sin(PI*u);
     if(v>.489&&v<.538&&!drinkSession?.poured){
       if(drinkSession)drinkSession.poured=true;
       chime()
     }
   };
   game.ride(5.149,onServe,()=>{
     done();drinkCounter++;
     game.notice('清甜的椰子水 · 绕过吧台，海面网床就在南侧。')
   },'冰椰青');
   drinkSession={done,ride:state.ride,poured:false};
   return true
 }
 function teaKeeper(){
   // The actor borrows the standard island rig. Allocate it the first time
   // someone comes to the pavilion, and park it whenever the camera is away.
   const x=28.804,z=71.531;
   let actor=null;
   stop(x,z,.461,.395,seaDeck-.015,seaDeck+1.721,'shopkeeper');
   shadow(x,seaDeck,z,1.114,1.067);
   game.tick(t=>{
     if(drinkSession&&state.ride!==drinkSession.ride)drinkSession.done();
     const d=hypot(P.x-x,P.z-z);
     if(d>39.67||game.inside()){if(actor)actor.root.visible=false;return}
     if(!actor){actor=makeActor('host');root.add(actor.root);actor.root.position.set(x,seaDeck,z)}
     actor.root.visible=true;
     actor.root.rotation.y=clamp(Math.atan2(P.x-x,P.z-z),-.746,.746);
     actor.pose(t,0,d>5.84&&d<14.63&&t%21<2.11,'',.042,!!drinkSession||d<8&&!!state.modal)
   })
 }
 function counter(st){
    const {m,n}=st,x=29.724,z=73.062,y=1.849;
    radiusTop(m,x,1.794,z,7.903,1.343,.421,.951,smoke,walnut);
    radiusTop(m,x,.924,z,7.859,1.289,.417,.193,metal,patina);
    radiusTop(m,x,y,z,8.294,1.56,.522,.144,shell,stone);
    radiusTop(n,x,1.759,z,8.315,1.577,.538,.021,champagne,patina);
    stop(x,z,8.213,1.498,seaDeck-.033,y,'counter');
    shadow(x,seaDeck,z,10.117,2.746);
    for(let j=0;j<59;j++){
      let X=x+(j-29)*.122;
      n.panel(X,1.299,z+.689,.068,.808,.076,j%5?ash:biscuit,oak);
      if(j%6===0)n.panel(X-.04,1.287,z+.723,.011,.757,.019,champagne,patina)
    }
    n.panel(x,1.671,z+.718,7.256,.043,.051,porcelain,light);
    n.panel(x,.925,z+.704,7.173,.027,.043,porcelain,light);
    for(let k of [-1,1]){
      n.pole([x+k*3.379,1.109,z+.578],[x+k*3.379,1.108,z+.929],.031,bronze,patina,11);
      n.disc(x+k*3.379,1.067,z+.928,.047,.108,bronze,patina,12);
      glowAt(x+k*2.486,1.597,z+.739,2.377,.946);
      wash(x+k*2.154,seaDeck,z+.97,5.067,1.946,0,.283)
    }
    n.pole([x-3.379,1.109,z+.931],[x+3.379,1.109,z+.931],.029,champagne,patina,11);
    for(let j=0;j<5;j++){
      if(j===2)continue;
      const X=x+(j-2)*(j===0||j===4?1.474:1.062),Z=74.351;
      m.disc(X,.783,Z,.287,.087,bronze,patina,24);
      m.disc(X,1.152,Z,.069,.811,pewter,patina,15);
      n.disc(X,.842,Z,.143,.074,iron,smooth,17);
      n.disc(X,1.452,Z,.289,.059,ash,oak,22);
      n.primitive(cushion,X,1.48,Z,1,1,1,j%2?0x55716e:ink,fabric);
      placePart(ring,bolt,X,1.067,Z,.217,.227,.217,champagne,null,58);
      for(let k of [-1,1]){
        pipe([X+.203*k,1.065,Z],[X,1.067,Z],.024,pewter);
        n.pole([X+k*.252,1.465,Z+.163],[X+k*.281,1.861,Z+.219],.021,bronze,patina,10)
      }
      const arc=(u,h,r=.318)=>[X+r*sin(u),h,Z+r*cos(u)];
      for(let i=0;i<13;i++){
        const a=L(-1.136,1.136,i/13),b=L(-1.136,1.136,(i+1)/13);
        n.face(arc(a,1.718),arc(b,1.718),arc(b,1.861),arc(a,1.861),ash,oak);
        n.face(arc(a,1.718,.291),arc(b,1.718,.291),arc(b,1.861,.291),arc(a,1.861,.291),biscuit,fabric);
        pipe(arc(a,1.861),arc(b,1.861),.019,champagne)
      }
      shadow(X,seaDeck,Z,1.16,1.096);
      stop(X,Z,.651,.644,seaDeck-.05,1.88,'seat')
    }
    // A stone worktop, integrated backlighting, tea chests and a two-head
    // espresso machine keep the service side active from both approaches.
    const Z=69.961;
    radiusTop(m,x,1.685,Z,6.413,.894,.194,.901,deep,smooth);
    radiusTop(m,x,1.802,Z,6.642,.981,.222,.126,shell,stone);
    stop(x,Z,6.585,.908,seaDeck-.061,3.85,'counter');
    shadow(x,seaDeck,Z,8.644,1.949);
    for(let j=-4;j<=4;j++){
      const X=x+j*.683;
      n.panel(X,1.201,Z+.441,.659,.761,.052,smoke,oak);
      n.panel(X,1.443,Z+.483,.214,.037,.043,champagne,patina)
    }
    m.panel(x,2.772,Z-.287,6.254,2.157,.143,tobacco,walnut,.034);
    m.panel(x,2.964,Z-.212,3.091,1.612,.055,deep,smooth);
    for(let j=-21;j<=21;j++){
      const X=x+j*.144;
      n.panel(X,2.79,Z-.389,.079,1.979,.074,j%4?ash:champagne,j%4?oak:patina,0,[0,.261,0]);
      n.panel(X,2.791,Z-.147,.069,1.954,.082,abs(j)<11?ink:ash,abs(j)<11?smooth:oak)
    }
    n.panel(x,2.756,Z-.453,3.61,1.835,.117,deep,smooth,.06);
    for(let k of [-1,1]){
      n.panel(x+1.726*k,2.744,Z-.518,.047,1.727,.029,champagne,patina);
      n.panel(x,2.744+.819*k,Z-.518,3.507,.048,.029,champagne,patina);
      n.panel(x+k*2.378,3.714,Z-.493,1.168,.053,.131,bronze,patina);
      n.panel(x+k*2.378,3.673,Z-.54,1.076,.038,.089,porcelain,light);
      glowAt(x+k*2.378,3.588,Z-.548,2.568,.838,true)
    }
    R8.plaque(st.details,x,2.564,Z-.529,'浮 岛 茶 吧','M O O N   B A Y   /   T E A   H O U S E',2.585,PI,
      {bg:'#142e3c',rim:'#cead7a',ink:'#fff5e4'});
    for(let j=-6;j<=6;j++){
      const a=j*.191;
      n.pole([x+.139*sin(a),2.992+.129*cos(a),Z-.538],[x+.504*sin(a),2.971+.495*cos(a),Z-.538],.016,j%2?champagne:porcelain,j%2?patina:light,7)
    }
    glowAt(x,3.123,Z-.566,2.416,.672,true);
    plaque(st.details,x,3.012,Z-.026,'浮 岛 茶 吧','M O O N   B A Y    /    T E A   H O U S E',2.813);
    n.panel(x,3.683,Z+.024,6.449,.139,.418,bronze,patina);
    n.panel(x,3.577,Z+.152,6.304,.084,.085,porcelain,light);
    glowAt(x,3.538,Z+.151,2.668,.687);
    for(let k of [-1,1]){
     const X=x+k*2.364;
     for(let a of [-1,1])n.pole([X+a*.788,1.766,Z+.197],[X+a*.788,3.789,Z+.197],.021,champagne,patina,9);
     for(let j=0;j<3;j++){
       const H=2.151+j*.494;
       n.panel(X,H,Z+.064,1.613,.065,.39,ash,oak);
       n.panel(X,H-.016,Z+.268,1.628,.044,.031,pewter,patina);
       n.panel(X,H-.041,Z+.086,1.593,.025,.133,porcelain,light);
       for(let i=0;i<6;i++)bottle(X+.211*(i-2.5),H+.033,Z+.051,3*j+abs(i+k),.776+.234*hash(i+4,j*5+k));
       glowAt(X,H-.061,Z+.171,1.412,.703)
     }
    }
    const X=x+.638;
    n.panel(X,1.891,Z+.253,1.131,.137,.467,pewter,patina,.043);
    n.panel(X,2.159,Z+.051,1.103,.588,.096,ink,smooth);
    n.panel(X,2.368,Z+.273,1.154,.234,.582,ash,patina,.056);
    for(let i of [-1,1]){
      n.disc(X+i*.237,2.189,Z+.401,.077,.116,pewter,patina,12);
      n.pole([X+i*.237,2.163,Z+.412],[X+i*.271,2.128,Z+.629],.024,metal,patina,10);
      n.pole([X+i*.263,2.355,Z+.563],[X+i*.263,2.355,Z+.599],.042,bronze,patina,14);
      n.disc(X+i*.237,2.017,Z+.338,.067,.126,linen,enamel,16);
      n.disc(X+i*.237,2.081,Z+.338,.058,.012,0x654638,enamel,16);
      n.disc(X+i*.269,2.581,Z+.212,.128,.17,0x513932,walnut,16);
      n.disc(X+i*.269,2.683,Z+.212,.137,.04,pewter,patina,16);
    }
    for(let j=0;j<11;j++){
      for(let k of [-1,1]){
        const X=x+k*(.556+j*.207),Z=z-.152;
        placePart(glassCup,dryGlass,X,3.551,Z,1,1,1,0xadd1df,[PI,0,0],51);
        metrics.glasses++
      }
    }
    for(let k of [-1,1]){
      n.pole([x+k*.383,3.541,z-.152],[x+k*2.79,3.541,z-.152],.022,champagne,patina,10);
      n.pole([x+k*1.517,3.522,z-.152],[x+k*1.517,4.088,z-.152+k*.863],.015,pewter,patina,9);
      n.pole([x+k*2.51,3.531,z-.152],[x+k*2.51,4.912,z-.152+k*1.056],.015,pewter,patina,9)
    }
    for(let i=0;i<3;i++)bottle(x-1.211+i*.236,1.808,Z+.134,i+2,1.131);
    for(let i=0;i<5;i++){
      const X=x+(i-2)*1.446,Z=z+.477;
      placePart(tray,wood,X,y+.003,Z,1,1,1,tobacco,null,58);
      if(i===2){drinkGlass=icedCoconut(st,X,y+.024,Z)}
      else if(i===0||i===3)icedCoconut(st,X,y+.024,Z);
      else coupe(X,y+.024,Z,i%2);
      teaLamp(X+.621,y+.003,z+.15,.363)
    }
    for(let k of [-1,1]){
      fruitDish(x+k*2.243,y+.002,z-.16);
      bottle(x+k*1.973,y+.002,z-.203,1+(k>0?3:0),.913)
    }
    teaKeeper()
 }


 // Rolled seams and tapering corners are modelled once and reused by the
 // mattresses, little neck pillows, seat pads and cotton bolster covers.
 function textileBlock(width,height,length,r){
   const g=new T.BoxGeometry(1,1,1,15,7,13),v=g.attributes.position;
   const edge=(a,l)=>{
      let t=clamp((abs(a)-.227)/.273,0,1);
      return Math.sign(a)*L(abs(a)*2*l,l-1.17*r+1.17*r*t,S(0,.981,t))
   };
   for(let i=0;i<v.count;i++){
     let u=v.getX(i),s=v.getY(i),t=v.getZ(i);
     let a=edge(u,width*.5),b=edge(s,height*.5),c=edge(t,length*.5);
     let x=clamp(a,r-width*.5,width*.5-r),y=clamp(b,r-height*.5,height*.5-r),z=clamp(c,r-length*.5,length*.5-r);
     const q=new V(a-x,b-y,c-z).normalize().multiplyScalar(r);
     let tuck=(.015*sin(u*42+.46*sin(t*23))+.011*sin(t*31.7))*(u*u+t*t);
     const puff=max(0,1-4*u*u)*max(0,1-4*t*t);
     v.setXYZ(i,x+q.x,y+q.y+s*(puff*.083+tuck),z+q.z)
   }
   g.computeVertexNormals();g.computeBoundingSphere();return g
 }
 const bolster=textileBlock(.773,.213,.391,.092),seatPad=textileBlock(.862,.166,1.297,.078);
 // One cloth surface covers both the top and the hanging return, so gravity
 // can pull the end down the footboard without a visible horizontal join.
 function towelPoint(u,v){
   const a=clamp((v-.517)/.247,0,1)*PI/2,k=S(.526,.916,v);
   const t=2*u-1,x=t*(.298+.006*cos(11*v))-.082;
   let z=.433+.939*min(.517,v)+.174*sin(a)+.009*sin(t*5.92+v*6.);
   let y=.531-.073*(1-cos(a))-.924*max(0,v-.764);
   y+=.011*sin(9.47*t+v*3.34)+.004*cos(t*12.-v*7.73)-.019*t*t;
   z+=k*(.017*sin(t*11.61+v*3.715)+.007*sin(t*17.612+v));
   return [x,y,z,.887+.089*cos(11.94*t+3.96*v)]
  }
 const throwHem=sheet(null,'海盐毛巾',fabric,33,35,towelPoint,
   (u,v)=>v>.938||v>.811&&v<.843||u<.027||u>.976?0xc8cdd1:porcelain);
 // Rolled terry has an exposed spiral at both ends. A woven stripe crosses
 // the whole roll and does not break when it curls underneath.
 const roll=sheet(null,'浴巾 · 卷面',fabric,48,22,(u,v)=>{
    let a=TAU*v,r=.097+.003*sin(7.41*u+3.47*v)+.002*sin(33*u);
    let y=r*cos(a)+.005*cos(TAU*u),z=r*sin(a);
    return [(u-.5)*.697,y,z,.9+.089*cos(a)]
 },u=>abs(u-.5)>.409?0xe2ddce:abs(u-.5)>.352||abs(abs(u-.5)-.286)<.017?indigo:linen);
 const rollEdge=sheet(null,'浴巾 · 卷边',fabric,98,3,(u,v)=>{
    let a=TAU*u*4.941,r=.003+.078*u+.0168*v;
    return [.349+.006*sin(u*TAU*2.144)+.006*sin(v*PI),r*cos(a),r*sin(a),.592+.359*sin(v*PI)]
 },linen);
 const pipeTrim=sheet(null,'靠枕滚边',fabric,52,5,(u,v)=>{
    let a=u*TAU,c=cos(a),s=sin(a),q=v*TAU;
    let x=.383*Math.sign(c)*pow(abs(c),.325),z=.197*Math.sign(s)*pow(abs(s),.325);
    return [x+.004*cos(q)*c,.005*sin(q),z+.004*cos(q)*s]
 },biscuit);
 const backRest=textileBlock(.862,.153,.836,.071),armrest=textileBlock(.078,.065,.844,.021);
 function restOnSeat(r){
   const start={...P},s={kind:'bayLounge',title:'月牙湾 · 海滨躺椅',raised:false};
   const p={x:r.x,y:r.y-.16,z:r.z,yaw:PI-r.a,pitch:.157};
   const [u,v]=pose(r.x,r.z,r.a,0,-.428);
   let slope=0;
   s.tick=dt=>{
     slope=L(slope,+s.raised,1-Math.exp(-5.4*dt));p.y=r.y-.147+.46*slope;
     p.x=L(u,r.x,slope);p.z=L(v,r.z,slope);p.pitch=L(.137,-.049,slope);
     rideLerp(P,start,p,s.t/.714);
     Trips.status(s.raised?'坐起看海':'躺下休息','拖动环顾，轻点画面切换坐姿。')
   };
   s.enter=()=>s.tick(0);
   s.lens=()=>Trips.camera(P.x,P.y+1.418,P.z,P.yaw+s.pan,P.pitch+s.tilt,61);
   s.tap=()=>s.raised=!s.raised;
   s.buttons=[['KeyC',()=>s.raised?'躺下':'坐起',s.tap],['KeyF','留影',()=>Trips.snapshot('海滨躺椅')],['KeyE','起身',()=>Trips.leave(true),'main']];
   s.exit=()=>({...start,...atEnd(start,2.712)});
   return Trips.begin(s)
 }
 function sunLounger(x,y,z,a,tint=indigo){
   const keep=frame.clone();frame.copy(loc(x,y,z,a));
   const box=(u,h,v,w,b,d,t,m=wood,rx=0)=>placePart(bin,m,u,h,v,w,b,d,t,[rx,0,0],69,true);
   for(let k of [-1,1]){
     box(k*.438,.269,0,.059,.112,2.146,ash,oak);
     box(k*.447,.234,0,.064,.037,2.121,bronze,bolt);
     for(let j of [-1,1]){
       const u=.389*k,v=.864*j;
       box(u,.147,v,.091,.293,.112,ash,oak);
       box(u,.046,v,.104,.07,.122,pewter,bolt);
       hardware(u,.319,v,.023)
     }
     pipe([k*.446,.304,-.651],[k*.443,.584,-.957],.019,pewter);
     pipe([.432*k,.267,-.196],[.432*k,.771,-.941],.034,bronze);
     placePart(armrest,walnut,k*.493,.571,.03,1,1,1,0xa78666,[-.031,0,0],66,true);
     for(let j of [-1,1]){
       placePart(cylinder,bolt,k*.493,.606+j*.01,.034+j*.337,.012,.007,.012,champagne,null,45)
     }
     for(let i of [-1,1])pipe([k*.482,.29,.359*i],[k*.493,.555,.349*i],.022,pewter);
     placePart(cylinder,bolt,.433*k,.105,-.899,.1,.065,.1,iron,[0,0,PI/2],65);
     placePart(cylinder,bolt,.472*k,.105,-.899,.033,.025,.033,pewter,[0,0,PI/2],65)
   }
   box(0,.228,1.038,.873,.098,.109,ash,oak);
   box(0,.228,-1.028,.863,.098,.109,ash,oak);
   for(let i=0;i<15;i++)box(0,.291,-.994+.144*i,.849,.041,.106,i%3?smoke:ash,oak);
   placePart(seatPad,fabric,0,.399,.388,1,1,1,linen,null,86,true);
   placePart(backRest,fabric,0,.616,-.603,1,1,1,linen,[.55,0,0],86,true);
   placePart(bolster,fabric,0,.891,-.753,1,1,1,tint,[.409,0,.026],86,true);
   placePart(pipeTrim,fabric,0,.892,-.753,1,1,1,shell,[.409,0,.026],59);
   for(let k of [-1,1]){
     pipe([k*.429,.414,-.227],[k*.429,.414,.978],.009,biscuit,wood);
     pipe([k*.429,.417,-.261],[k*.429,.808,-.935],.009,biscuit,wood);
   }
   const side=recliners.length%2;
   if(side){
     placePart(throwHem,fabric,0,.009,0,1,1,1,tint,[0,.049,.01],61,true);
     const wrap=new T.Matrix4().makeRotationFromEuler(new T.Euler(0,.049,.01,'YXZ')).setPosition(0,.009,0);
     for(let k=0;k<29;k++){
       let u=(k+.45)/29;
       let end=new V(...towelPoint(u,1)).applyMatrix4(wrap);
       pipe([end.x,end.y+.006,end.z],[end.x+.005*cos(12*u),end.y-.048-.014*sin(14*u),end.z+.004],.0048,tint,wood,52)
     }
   }
   const r=[.022,side?.036:-.089,side?-.01:.014];
   const h=side?.648:.614;
   placePart(roll,fabric,.019,h,.719,1,1,1,shell,r,61,true);
   for(let k of [-1,1]){
      let dir=k===-1?PI:0;
      placePart(rollEdge,fabric,.019,h,.719,1,1,1,porcelain,[r[0],r[1]+dir,r[2]*k],53)
   }
   shadow(0,0,0,1.89,3.546);frame.copy(keep);
   stop(x,z,.974,2.144,y-.068,y+.581,'seat',a);
   const [X,Z]=pose(x,z,a,0,-.718);
   stop(X,Z,.944,.692,y+.449,y+.939,'seat',a);
   let chair={x,y,z,a,rest:()=>restOnSeat(chair)};
   recliners.push(chair);
   action(x,y,z,1.746,'在海滨躺椅上小憩',chair.rest,()=>abs(P.y-y)<.611,.338)
 }
 function sideTable(x,y,z,index=0){
    shadow(x,y,z,1.17,1.091);
    for(let i=0;i<3;i++){
      const a=TAU*i/3;
      pipe([x+.237*cos(a),y,z+.237*sin(a)],[x+.102*cos(a),y+.517,z+.102*sin(a)],.032,bronze)
    }
    placePart(cylinder,wood,x,y+.524,z,.319,.057,.319,biscuit,null,67,true);
    placePart(ring,bolt,x,y+.517,z,.321,.82,.321,champagne,null,67);
    placePart(tray,wood,x-.093,y+.555,z+.084,.51,.52,.51,smoke,null,58);
    coupe(x-.093,y+.576,z+.084,index%2);
    teaLamp(x+.063,y+.554,z-.116);
    stop(x,z,.58,.588,y-.04,y+.717,'seat')
 }
 const netBeds=[];
 function wovenBeds(st){
   const {m,n}=st;
   for(let x of [28.05,31.85]){
     const z=82.72,rx=1.803,rz=1.793;
     function height(u,v){return .889-.267*max(0,1-u*u)*max(0,1-v*v)}
     function point(u,v,rise=0){return [x+u*rx,height(u,v)+rise,z+v*rz]}
     for(let k of [-1,1]){
       m.panel(x+k*1.868,.764,z,.169,.226,3.678,ash,oak,.041);
       if(k>0||x<30)n.panel(x+k*1.854,.879,z,.028,.014,3.611,champagne,patina);
       m.panel(x,.757,z+k*1.821,3.589,.208,.131,ash,oak,.035);
       for(let h of [-1,1])hardware(x+k*1.848,.877,z+h*1.749,.025)
     }
     for(let axis=0;axis<2;axis++){
       for(let j=0;j<30;j++){
         const v=2*(j+.5)/30-1;
         const line=Array.from({length:17},(_,i)=>{
           let u=i/8-1;
           let w=.004*sin(i*2.87+PI*(j%2))+(axis?.008:-.008);
           return axis?point(u,v,w):point(v,u,w)
         });
         n.pipe(line,.0148,j%4?rope:linen,fabric,5,17);
         for(let k of [-1,1]){
           const p=axis?point(k,v):point(v,k);
           placePart(cylinder,bolt,...p,.028,.042,.028,champagne,null,51)
         }
       }
     }
     for(let k of [-1,1]){
       placePart(bolster,fabric,x+k*.43,.984,z-1.289,1.112,1.322,1.436,x<30?seaGlass:deep,[.143,-.07*k,.038*k],79,true);
       n.pole([x+k*.731,1.089,z-1.526],[x+k*.731,1.087,z-1.101],.015,linen,fabric,6)
     }
     game.surface((u,v)=>abs(u-x)<1.937&&abs(v-z)<1.859?height((u-x)/rx,(v-z)/rz)+.012:null);
     const rest=()=>{
       const a={...P},b={x,z:82.027,y:-.118,yaw:PI-.487,pitch:.231};
       game.ride(8.741,(f,p)=>{
         const k=clamp((f-.163)/.67,0,1);
         b.pitch=.224+.067*sin(k*PI);b.yaw=PI-.487+.997*S(0,1,k);
         b.y=-.119+.03*sin(k*TAU*1.566);b.x=x+.057*sin(k*TAU);
         rideLerp(p,a,b,min(f,1-f)/.163)
       },()=>{},'海风小憩')
     };
     netBeds.push({x,z,height,rest});
     action(x,.89,82.38,1.888,'在网床上看海',rest,()=>P.y>.184,.471)
   }
   shape(29.95,82.72,7.689,3.81)
 }


 // Tufted parasols have tensile seams, a raised rain cap and separate
 // umbrella stretchers. A cantilevered mast leaves the space between the
 // two chairs free of structural posts.
 function parasol(st,x,y,z,a,r,tint){
   const {m,n}=st,H=y+3.271;
   const p=(u,h,v)=>{const [X,Z]=pose(x,z,a,u,v);return [X,y+h,Z]};
   const [u,v]=pose(x,z,a,0,-1.469);
   stop(u,v,.194,.194,y-.047,H+.211,'post');
   m.pole([u,y-.022,v],[u,H+.229,v],.067,pewter,patina,14);
   m.disc(u,y+.104,v,.227,.194,smoke,stone,19);
   n.disc(u,y+.209,v,.143,.024,bronze,patina,16);
   n.disc(u,y+.914,v,.081,1.27,ash,oak,16);
   shadow(u,y,v,.971,.964);
   const top=(u,v,h=0)=>{
      const A=TAU*u-a;
      const g=sin(PI*10*u)**2;
      const R=r*v*(1.-.043*g);
      return [x+R*cos(A),H+h-.442*v-.103*g*v-.086*sin(PI*v)+.013*sin(20*A)*v,z+R*sin(A)]
   };
   m.pipe([p(0,3.12,-1.469),p(0,3.382,-1.388),p(0,3.483,-1.184),p(0,3.465,-.19),p(0,3.429,.003)],.059,pewter,patina,10,14);
   m.disc(x,H-.132,z,.043,.969,champagne,patina,15);
   m.disc(x,H-.422,z,.099,.132,porcelain,light,15);
   n.disc(x,H-.526,z,.121,.063,bronze,patina,15);
   glowAt(x,H-.508,z,2.972,.797,true);
   wash(x,y,z,r*2,r*2,0,.246);
   sheet(st.shell,'张拉伞 · 珍珠色织布',fabric,60,7,(u,v)=>top(u,.049+v*.951),shell);
   sheet(st.shell,'张拉伞 · 双层顶帽',fabric,50,4,(u,v)=>top(u,.027+v*.294,.112),linen);
   for(let j=0;j<60;j++){
     const A=j/60,B=(j+1)/60;
     const e=(s,d)=>top(s,1,d-.011*sin(s*TAU*10));
     n.face(e(A,.006),e(B,.006),e(B,-.164),e(A,-.164),shell,fabric);
     n.face(e(A,-.123),e(B,-.123),e(B,-.152),e(A,-.152),tint,fabric);
     n.face(e(A,-.089),e(B,-.089),e(B,-.102),e(A,-.102),tint,fabric);
     if(j%6)continue;
     let T=top(A,.443,-.054);
     m.pole([x,H-.369,z],T,.014,pewter,patina,7);
     n.pole([x,H-.061,z],T,.018,ash,oak,7);
     m.pole(T,top(A,1,-.018),.017,ash,oak,7);
     for(let t=0;t<4;t++)pipe(top(A,t*.25),top(A,(t+1)*.25),.009,rope,wood)
   }
   stop(x,z,r*1.697,r*1.688,H-.733,H+.191,'shade',a)
 }
 function loungePair(st,x,y,z,a,tint,number){
   const at=(u,v)=>pose(x,z,a,u,v);
   for(let k of [-1,1]){
     const [X,Z]=at(.868*k,0);
     sunLounger(X,y,Z,a,tint)
   }
   let [U,W]=at(0,.167);sideTable(U,y,W,number);
   [U,W]=at(0,-.336);parasol(st,U,y,W,a,2.158,tint);
   settings.push({x,y,z,a,tint})
 }
 function shoreTerrace(x,y,z,a,tint,index){
   const st=sector('白沙 · 海浴亭 '+index,x,y,z,79,297),{m,n}=st;
   const lateral=index===3,W=lateral?4.398:5.824,D=lateral?5.824:4.398;
   patio(m,n,x,z,W,D,y,.361,true,lateral);
   m.panel(x,y-.861,z,W-.174,1.287,D-.184,0xb3afa1,stone);
   for(let j=0;j<(lateral?6:4);j++){
     const u=lateral?x-W*.5-(.205+.381*j):x,v=lateral?z:z+D*.5+.205+.381*j;
     const h=y-.185*(j+1);
     const w=lateral?.389:W-.191,d=lateral?D-.191:.389;
     m.panel(u,h-.511,v,w,1.022,d,shell,stone);
     n.panel(u,h-.12,v,w+.012,.049,d+.012,smoke,oak);
     n.panel(u,h-.083,v,w+.015,.027,d+.015,bronze,patina);
     for(let k of [-1,1]){
       const X=lateral?u-w*.5-.019:u+k*(w*.5-.486),Z=lateral?v+k*(d*.5-.486):v+d*.5+.024;
       n.panel(X,h-.124,Z,lateral?.026:.526,.029,lateral?.526:.026,porcelain,light);
       glowAt(X,h-.121,Z,1.562,.482)
     }
     n.panel(u,h+.001,v,lateral?.069:w-.112,.009,lateral?d-.112:.069,ash,oak);
     game.floor(u,v,w,d,0,h);
     shape(u,v,w,d)
   }
   for(let k of [-1,1]){
     const X=x+k*(W*.5-.25),Z=z-D*.5+.272;
     bollard(m,X,Z,y,.117,.666);
     for(let j of [-1,1])pier(m,x+k*(W*.5-.516),z+j*(D*.5-.519),y,.144,0)
   }
   const [U,V]=pose(x,z,a,index===2?-2.202:2.233,-1.296);
   planter(m,U,y,V,.429,index%2?'palm':'fig');
   loungePair(st,x,y,z,a,tint,index);
   st.finish()
 }

 // The swimming boundary uses the original spline. Soft rope and floats
 // yield to swimmers, while the two mooring piles and boat exclusion zone
 // stay fixed. The same three wave components displace the near sea mesh.
 const mooring=[];
 function bathLine(){
   const st=sector('月湾 · 浅水浮标线',-22,.463,9,117,282),{m,n}=st;
   const track=new T.CatmullRomCurve3([[-39,-20],[-21,-10],[-14,5],[-12,22],[-32,37]].map(([x,z])=>new V(x,.14,z)));
   const markers=track.getSpacedPoints(31),last=markers.length-1;
   const ropeGeo=new T.CylinderGeometry(.023,.023,1,9,5),a=ropeGeo.attributes.position;
   const inks=[];
   for(let i=0;i<a.count;i++){
      let k=.8+.2*sin(37*a.getY(i)+1.7*i);
      inks.push(k,k*.884,k*.655)
   }
   ropeGeo.setAttribute('color',new T.Float32BufferAttribute(inks,3));
   const hose=new T.InstancedMesh(ropeGeo,fabric,last);
   hose.name='张紧的编织浮绳';hose.castShadow=false;hose.receiveShadow=true;
   const proto=make('泡棉软浮标',new T.Group()),b=model(proto,false);
   function profile(h,r,H,R,c,mat=smooth){
      b.primitive(turn([[r,h],[R,H]],27),0,0,0,1,1,1,c,mat)
   }
   // Radius and lengths are physically smaller than the old .8 m spheres.
   b.primitive(turn([[.001,-.281],[.091,-.281],[.137,-.267],[.177,-.233],[.206,-.178],
      [.211,-.107],[.211,.108],[.206,.178],[.177,.233],[.137,.267],[.091,.281],[.001,.281]],27),
      0,0,0,1,1,1,shell,smooth);
   profile(-.069,.214,.069,.214,0xb15a39);
   for(let k of [-1,1]){
     profile(.174*k,.212,.236*k,.181,deep);
     profile(.079*k,.214,.091*k,.214,0xdbab71,patina);
     b.disc(0,.286*k,0,.094,.056,bronze,patina,17);
     b.disc(0,.325*k,0,.054,.087,iron,smooth,19);
     b.hoop(0,.343*k,0,.051,.009,pewter,patina,'y',17)
   }
   b.end();
   const parts=proto.children.map(c=>{
     const body=new T.InstancedMesh(c.geometry,c.material,last-1);
     body.name='救生浮标 · 反光带与护套';body.receiveShadow=true;return body
   });
   const ropes=[hose,...parts];
   for(let body of ropes){
     body.instanceMatrix.setUsage(T.DynamicDrawUsage);
     body.boundingSphere=new T.Sphere(new V(-22,.112,8.38),39.641);
     st.shell.add(body)
   }
   for(let i=0;i<=last;i++){
     const p=markers[i],anchor=!i||i===last;
     mooring.push({x:p.x,z:p.z,water:coast(p.x,p.z),anchor});
     if(!anchor)continue;
     const x=p.x,z=p.z,depth=min(-.711,groundY(x,z)-.234);
     m.pole([x,depth,z],[x,.744,z],.137,pewter,patina,15);
     m.disc(x,.147,z,.209,.244,metal,patina,19);
     m.disc(x,.41,z,.148,.228,deep,smooth,18);
     n.disc(x,.591,z,.129,.139,porcelain,light,18);
     cap(n,x,.732,z,.151);glowAt(x,.589,z,1.956,.713,true);
     for(let j=0;j<4;j++)n.hoop(x,.033+j*.048,z,.208,.018,rope,fabric,'y',17);
     stop(x,z,.331,.331,depth,.814,'post');shape(x,z,.581,.581)
   }
   const dir=new V(),origin=new V(),unit=new V(1,1,1),spin=new T.Quaternion(),matrix=new T.Matrix4();
   const update=(eye,t)=>{
      const scale=1-S(94,165,hypot(eye.x+21,eye.y,eye.z-7));
      if(scale<.001)return;
      for(let i=1;i<last;i++){
        const p=markers[i],q=mooring[i],x=q.x,z=q.z,w=q.water;
        const wave=.028*sin(2.21*z+x+1.6*t)+.012*sin(3.41*x-.9*z-3.1*t)+.034*sin(1.27*x+1.32*z+1.4*t);
        const surf=.055*sin(w*1.46+t*1.29+sin(z*.56+x*.24)*.32);
        const level=L(surf,wave,S(1,6,w))*(1-S(25,68,hypot(eye.x-x,eye.z-z,eye.y)));
        let touch=P.y<.192?(1-S(.198,.873,hypot(P.x-x,P.z-z))):0;
        p.y=.064+.94*level-.216*touch;
        p.x=x+.014*sin(t*1.039+i)+.073*touch*(x-P.x);
        p.z=z+.021*cos(t*1.23+i)+.073*touch*(z-P.z)
      }
      for(let i=0;i<last;i++){
        const p=markers[i],q=markers[i+1];
        dir.subVectors(q,p);unit.y=dir.length();
        spin.setFromUnitVectors(Y,dir.normalize());origin.lerpVectors(p,q,.5);
        hose.setMatrixAt(i,matrix.compose(origin,spin,unit));
        if(i){
          dir.subVectors(q,markers[i-1]);dir.y+=.101*sin(t*1.913+i*.756);
          spin.setFromUnitVectors(Y,dir.normalize());unit.y=1;
          matrix.compose(p,spin,unit);
          for(let part of parts)part.setMatrixAt(i-1,matrix)
        }
      }
      for(let body of ropes)body.instanceMatrix.needsUpdate=true
   };
   update(new V(),0);
   detailCallbacks.push(eye=>{if(root.visible&&st.shell.visible)update(eye.position,waveTime.value)});
   st.finish()
 }
 bathLine();

 teaHouse();
 const salons=sector('浮岛 · 日光露台',30,2,79.461,78,296);
 loungePair(salons,36.971,seaDeck,78.744,-17*rad,indigo,0);
 loungePair(salons,23.542,seaDeck,79.685,.307,seaGlass,1);
 salons.finish();
 shoreTerrace(10,.784,-9.922,.113,indigo,1);
 shoreTerrace(-16.751,.799,-17.364,-.028,seaGlass,2);
 shoreTerrace(47.21,1.094,50.711,-PI*.5+.016,indigo,3);
 game.poi('reef','浮岛茶吧',32,76,'沿蓝莓岸引桥到露天茶吧，品尝椰青，在南侧网床吹海风。东侧有下水台阶。',6.8);
 action(29.733,.74,75.277,3.127,'喝一杯冰椰青',drink,()=>abs(P.y-seaDeck)<.783,.56);
 action(25.61,.751,74.613,2.238,'浮岛茶吧 · 点单',()=>Life9.service('cafe'),()=>abs(P.y-seaDeck)<.835,.368);
 Trips.shortcuts.reef=drink;
 game.tick(t=>{
   if(!root.visible||game.inside()||P.x**2+(P.z-45)**2>143**2)return;
   for(let {g,rest,x} of flags){
     const attr=g.attributes.position,a=attr.array;
     for(let i=0;i<a.length;i+=3){
       const u=rest[i]/1.818,v=rest[i+1],phase=u*8.973+v*.463+x*.62-t*3.212;
       a[i]=rest[i]-.052*u*(1.+sin(phase));
       a[i+1]=rest[i+1]+.078*u*sin(phase-1.468);
       a[i+2]=.066*rest[i+2]+u*(.177*sin(phase)+.061*sin(phase*2.133+t*1.761))
     }
     attr.needsUpdate=true;g.computeVertexNormals()
   }
 });
 batch();lights();nursery.finish();frame.copy(previous);
 return {root,bridges,gates,metrics,swings,race,settings,recliners,channels,dive,netBeds,mooring,drink,get served(){return drinkCounter}}
})();
partial9.moon=MoonBay10;

