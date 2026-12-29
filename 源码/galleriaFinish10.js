// Polished stone, with one reflected camera at the active shopping level.
// Off-screen wings, landscape and ocean need no second scene pass. The
// light preset keeps the inlay, cove lighting and material finish only.
const GalleriaFinish10=(()=>{
 const mirror=new T.WebGLRenderTarget(1,1,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
 const mirrorCamera=new T.PerspectiveCamera(),projection=new T.Matrix4();
 const plane=new T.Plane(),clip=new T.Vector4(),q=new T.Vector4(),next=new V(),eye=new V(),direction=new V();
 const uniforms={hallScreen:{value:projection},hallStone:{value:islandTextures.stone},
    hallBounce:{value:null},hallMix:{value:0},hallFloor:{value:-999},hallHour:nightMix,hallTexel:{value:new T.Vector2()}};
 let last=-1e6,inside=null;
 const lobby=R8.phong('商场 · 云石与黄铜嵌条',0xffffff,48,0x272524,{vertexColors:true});
 lobby.userData.hasShopFill=lobby.userData.islandLight=true;
 lobby.customProgramCacheKey=()=>'gallery/polished-stone-3';
 lobby.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,uniforms);
   const io='varying vec3 courtPos;varying vec3 courtWorld;\n';
   sh.vertexShader=io+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n courtPos=position;courtWorld=(modelMatrix*vec4(position,1.)).xyz;');
   sh.fragmentShader=io+`
     uniform mat4 hallScreen;
     uniform sampler2D hallBounce,hallStone;
     uniform float hallMix,hallFloor,hallHour;
     uniform vec2 hallTexel;
   `+sh.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 pos=courtPos.xz;
     vec2 a=vec2(pos.x+pos.y,pos.x-pos.y)*.457;
     float w=max(.001,length(fwidth(a)));
     vec2 edge=abs(fract(a+.5)-.5);
     float seam=1.-smoothstep(.001,.003+w*.39,min(edge.x,edge.y));
     float pin=1.-smoothstep(.034,.038+w*.34,max(edge.x,edge.y));
     float stone10=texture2D(hallStone,pos*.168).g;
     float nMarble=texture2D(hallStone,pos.yx*.043).g;
     float slab10=sin(dot(floor(a),vec2(12.83,31.477)));
     float vein=abs(sin(1.2*a.x+.154*a.y+sin(a.y*1.531+a.x*.246)*.49+(stone10+nMarble)*3.4));
     float grey=.831+.028*slab10+.124*stone10+.083*nMarble-.072*pow(vein,32.);
     diffuseColor.rgb*=grey-.075*seam;
     // INSERT_INLAY
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.248,.176,.074),pin*.8*(1.-smoothstep(.029,.144,w)));
   `).replace('#include <opaque_fragment>',`
      vec3 fNormal=inverseTransformDirection(normal,viewMatrix);
      vec3 colStone=diffuseColor.rgb;
      vec3 radiance=mix(vec3(.424,.391,.329),vec3(.454,.372,.286),hallHour);
      outgoingLight=min(outgoingLight,vec3(.92,.885,.824))*.77+colStone*radiance*(.614+.406*hallHour);
      if(hallMix>.001&&abs(courtWorld.y-hallFloor)<.047&&abs(fNormal.y)>.973){
         vec4 refl=hallScreen*vec4(courtWorld,1.);
         vec2 uvHall=refl.xy/refl.w*.5+.5;
         float fadeHall=smoothstep(0.,.065,min(min(uvHall.x,1.-uvHall.x),min(uvHall.y,1.-uvHall.y)));
         float view10=1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.);
         float distHall=length(vViewPosition);
         vec2 du=hallTexel*vec2(1.7,2.4)*(.56+1.34*min(1.,distHall*.056));
         uvHall+=vec2(nMarble,stone10-.28)*du*.86;
         vec3 image=texture2D(hallBounce,uvHall).rgb*.36;
         image+=(texture2D(hallBounce,uvHall+du).rgb+texture2D(hallBounce,uvHall-du).rgb+
                 texture2D(hallBounce,uvHall+vec2(du.x,-du.y)).rgb+texture2D(hallBounce,uvHall+vec2(-du.x,du.y)).rgb)*.16;
         float weight=(.115+.227*view10*view10)*(1.-smoothstep(24.,82.,distHall))*(1.-seam*.584)*(1.-pin*.721);
         outgoingLight=mix(outgoingLight,image,weight*fadeHall*hallMix);
      }
      #include <opaque_fragment>
   `)
 };
 function render(cam,quality,always){
    const p=cam.position,o=Boroughs10.districtAt(p.x,p.z)?.mall?.wings.find(o=>
        abs(p.x-o.x)<o.rx+1&&abs(p.z-o.z)<o.rz+1&&p.y>o.G+.12&&p.y<o.ys[1]+o.H);
    if(!o||quality===0||state.travel==='wing'&&state.speed>14){
       uniforms.hallMix.value=0;uniforms.hallBounce.value=null;
       if(inside&&mirror.width>2)mirror.setSize(1,1);
       inside=null;return
    }
    const y=o.ys.filter(y=>y<p.y-.08).at(-1);
    if(y==null)return;
    const f=cam.getWorldDirection(next);
    if(!always&&o===inside&&uniforms.hallFloor.value===y&&state.time-last<(quality===2?.058:.114)&&
       eye.distanceToSquared(p)<.39&&f.dot(direction)>.991)return;
    const w=min(always?948:quality===2?640:389,canv.width),h=max(84,Math.round(w/cam.aspect));
    if(mirror.width!==w||mirror.height!==h){
       mirror.setSize(w,h);uniforms.hallTexel.value.set(1/w,1/h)
    }
    inside=o;last=state.time;eye.copy(p);direction.copy(f);
    const r=mirrorCamera;
    r.position.copy(p);r.position.y=2*y-p.y;
    next.y=-next.y;next.add(r.position);
    r.up.set(0,1,0).applyQuaternion(cam.quaternion);r.up.y=-r.up.y;
    r.lookAt(next);r.aspect=cam.aspect;r.fov=cam.fov+7;r.near=.096;r.far=132;
    r.updateProjectionMatrix();r.updateMatrixWorld();
    projection.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse);
    plane.normal.set(0,1,0);plane.constant=-y-.041;plane.applyMatrix4(r.matrixWorldInverse);
    clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
    const e=r.projectionMatrix.elements;
    q.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14]);
    clip.multiplyScalar(2/clip.dot(q));e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1;e[14]=clip.w;
    const prev=ren.getRenderTarget(),shadow=ren.shadowMap.needsUpdate,omitted=[];
    uniforms.hallMix.value=0;uniforms.hallBounce.value=null;
    try{
       for(const a of scene.children){
          if(!a.visible||a.isLight||a===sky||a===o.town.mall.root||a===Crowd10.root||a===GalleriaBuild10.steps)continue;
          a.visible=false;omitted.push(a)
       }
       ren.shadowMap.needsUpdate=false;
       ren.setRenderTarget(mirror);ren.clear();ren.render(scene,r)
    }finally{
       ren.setRenderTarget(prev);ren.shadowMap.needsUpdate=shadow;
       for(const a of omitted)a.visible=true
    }
    uniforms.hallMix.value=1;uniforms.hallBounce.value=mirror.texture;uniforms.hallFloor.value=y
 }
 // Each district's second-floor hall has its own stonecutting diagram.
 // Coordinates are measured from the same wells as the gallery balustrades.
 // Bronze stringing and patterned marble use the same polished layer, so
 // there is no thin overlay to separate from the floor at a grazing angle.
 const patterns={
    step:[0,2,.27],bay:[1,16,.21],aero:[2,9,.72],work:[3,18,0],
    river:[4,7,.16],east:[0,5,1.97],south:[2,6,1.57],pier:[0,3,3.47],
    arts:[2,8,1.64],reef:[5,6,.72],grove:[6,4,0],lake:[4,12,2.61],
    jade:[0,1,1.63],head:[1,8,.65],north:[6,7,1.04],fruit:[5,10,0],
    woods:[5,8,1.23],riverbend:[4,5,2.31],falls:[1,22,.17],garden:[6,3,.35],
    resort:[5,3,.42],sail:[1,12,1.57],quiet:[3,8,.84],hearth:[2,12,.23],
    seaside:[3,13,3.14],forest:[6,5,.88],red:[7,6,1.06],lodge:[2,4,.79]
 };
 const stones=new WeakMap();
 const stoneShader=`
    uniform vec4 hallVoid[5];
    uniform vec3 stoneScheme,stoneRim,stoneBorder,stoneAccent;
    float metalLine(float d,float halfWidth,float pixel){
       return 1.-smoothstep(max(0.,halfWidth-.66*pixel),halfWidth+.71*pixel,abs(d));
    }
    vec3 inlaidMarble(vec2 pos,vec3 background,float grain){
       vec2 p=vec2(5.);
       float dist2=8.,size=10.;
       for(int i=0;i<5;i++){
          vec4 h=hallVoid[i];
          vec2 q=(pos-h.xy)*h.zw;
          float d=dot(q,q);
          if(d<dist2){dist2=d;p=q;size=1./max(h.z,h.w);}
       }
       float pixel=clamp(length(fwidth(pos)),.002,.41);
       if(dist2>1.11)return background;
       float r=sqrt(dist2);
       float a=atan(p.y,p.x),t=stoneScheme.y*a+stoneScheme.z;
       float shape=stoneScheme.x;
       float centre=.62,weight=.04,setting=0.,line=0.,veil=.0;
       vec3 metal=mix(vec3(.641,.393,.139),stoneRim,.38);
       if(shape<.5){
          // Separate strands of jade and champagne follow the water.
          centre=.628+.124*sin(t+r*.763)+.038*sin(t*2.-r*2.);
          weight=.036+.019*sin(t-1.);
          line=metalLine((r-.466-.112*sin(t+1.342*r+.897))*size,.032,pixel);
          setting=metalLine((r-.876+.054*cos(t-.491))*size,.137,pixel);
       }else if(shape<1.5){
          float spoke=pow(.5+.5*cos(t),1.42);
          centre=.527+.148*spoke;weight=.021+.104*spoke;
          setting=metalLine((r-.79)*size,.232,pixel);
          veil=metalLine(r-.412-.342*spoke,.069,pixel/size);
       }else if(shape<2.5){
          float stepAngle=6.283185307/stoneScheme.y;
          float poly=cos(stepAngle*(fract(t/6.283185307+.5)-.5));
          centre=.667/poly;weight=.058;
          line=metalLine((r*poly-.428)*size,.065,pixel);
          float star=.43*abs(sin(t*.5))+abs(r-.493);
          veil=1.-smoothstep(.141,.154+pixel/size,star);
       }else if(shape<3.5){
          float block=floor(1.998*fract(t/6.283185307));
          centre=.67+.043*block;weight=.045+.023*block;
          setting=metalLine((r-.517)*size,.096,pixel);
          line=metalLine((r-.794)*size,.117,pixel)*smoothstep(-.1,.2,sin(t));
       }else if(shape<4.5){
          centre=.624+.037*sin(t);weight=.048;
          setting=metalLine((r-.776)*size,.229,pixel);
          float mark=length(vec2(r-.491,.691*(fract(t/6.283185307)-.5)));
          line=metalLine((mark-.052)*size,.041,pixel);
          veil=(1.-smoothstep(.036,.045+pixel/size,mark))*.84;
       }else if(shape<5.5){
          float petal=.5+.5*cos(t);
          centre=.524+.219*petal;weight=.027+.063*petal;
          setting=metalLine((r-.856)*size,.248,pixel);
          line=metalLine((r-.37-.15*petal)*size,.052,pixel);
       }else if(shape<6.5){
          centre=.642+.09*sin(t-.471)+.053*sin(t*2.);
          weight=.066;
          setting=metalLine((r-centre-.116)*size,.116,pixel);
          line=metalLine((r-centre+.122)*size,.046,pixel);
       }else{
          float braid=sin(t);
          centre=.633+.099*braid;weight=.042;
          veil=metalLine((r-.633+.099*braid)*size,.044*size,pixel);
          line=metalLine((abs(r-.633+.099*braid)-.044)*size,.037,pixel);
       }
       vec3 col=mix(background,stoneBorder*(.679+.49*grain),.76*veil);
       float stroke=abs(r-centre)-weight;
       float inlay=1.-smoothstep(-.72*pixel,.73*pixel,stroke*size);
       col=mix(col,mix(background,stoneAccent,.825)*(.762+.45*grain),inlay);
       col=mix(col,mix(stoneBorder,background,.335),setting*.87);
       line=max(line,metalLine(stroke*size,.042,pixel));
       line=max(line,metalLine((r-.937)*size,.051,pixel));
       line=max(line,metalLine((r-.311)*size,.069,pixel));
       float glint=.47+.53*pow(.5+.5*cos(a*2.+1.214),4.);
       return mix(col,metal*(.832+glint*.474),line*(1.-.32*smoothstep(.099,.36,pixel)));
    }
 `;
 function inlay(o){
    if(!o.holes.length)return lobby;
    if(stones.has(o))return stones.get(o);
    const mat=lobby.clone();
    mat.name=o.style.name+' · 中庭拼花';
    const cuts=Array.from({length:5},(_,j)=>{
       const a=o.holes[j];return a?new T.Vector4(a.x,a.z,1/a.rx,1/a.rz):new T.Vector4(5000,5000,1,1)
    });
    const [id,sectors,angle]=patterns[o.key];
    const info={
       hallVoid:{value:cuts},stoneScheme:{value:new V(id,sectors,angle+o.index*.43)},
       stoneAccent:{value:new T.Color(o.style.accent)},stoneRim:{value:new T.Color(o.style.metal)},
       stoneBorder:{value:new T.Color(o.style.ink)}
    };
    mat.customProgramCacheKey=()=>'gallery/marquetry-1';
    mat.onBeforeCompile=sh=>{
       lobby.onBeforeCompile(sh);
       Object.assign(sh.uniforms,info);
       sh.fragmentShader=stoneShader+sh.fragmentShader.replace('// INSERT_INLAY',
          'diffuseColor.rgb=inlaidMarble(pos,diffuseColor.rgb,stone10);')
    };
    stones.set(o,mat);return mat
 }
 return {lobby,inlay,render}
})();
