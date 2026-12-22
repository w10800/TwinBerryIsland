// Each little furnishing shares one indexed batch with the others in its vicinity.
// A second, empty level culls the fine joinery far from the first-person camera.
const furnishings=(()=>{
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 mat.customProgramCacheKey=()=> 'island-softgoods-3';
 mat.onBeforeCompile=shader=>{
  shader.uniforms.moonlight=nightMix;shader.uniforms.weaveNoise={value:lut};shader.uniforms.fanTime=waveTime;
  shader.vertexShader='attribute vec3 finishUV; varying vec3 woven; uniform float fanTime; varying vec3 enPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   woven=finishUV;
   if(finishUV.z>3.5 && finishUV.z<4.5) transformed.x+=.098*(1.-finishUV.y)*sin(position.y*1.12+position.x*.55+fanTime*.81)*sin(position.y*.62+position.x*.16+fanTime*.45);
   enPoint=transformed;`);
  shader.fragmentShader='varying vec3 woven; varying vec3 enPoint;uniform float moonlight;uniform sampler2D weaveNoise;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 uv=woven.xy;
  vec2 tx=(enPoint.xz+vec2(.255,1.)*enPoint.y);
  vec3 grain=texture2D(weaveNoise,tx*.77).rgb;
  diffuseColor.rgb*=.926+.14*grain.b;
  if(woven.z<.5){
    vec3 gr=texture2D(weaveNoise,tx*vec2(.17,1.61)).rgb;
    diffuseColor.rgb*=.73+.44*gr.g+.10*gr.b;
  }else if(woven.z<1.5){
    float band=min(uv.y,1.-uv.y);
    if(band<.08)diffuseColor.rgb*=.84;
    diffuseColor.rgb*=.84+.26*grain.b+.09*grain.r;
  }else if(woven.z<2.5){
    float r=max(abs(uv.x-.5),abs(uv.y-.5))*2.;
    vec2 a=abs(fract(uv*vec2(22.,14.))-.5);
    float zig=abs(a.x+a.y-.5);
    diffuseColor.rgb*=.75+.59*grain.b;
    if(r>.966||r>.872&&r<.903||r>.742&&r<.761||r>.756&&r<.87&&zig<.10)diffuseColor.rgb*=.45;
    else if(zig<.04)diffuseColor.rgb*=.75;
  }else if(woven.z<3.5||woven.z>7.5&&woven.z<8.5){
    vec2 meshUV=uv*vec2(30.,16.);
    float lattice=abs(sin(meshUV.x*3.14159+.35*sin(meshUV.y*3.14159)))*abs(cos(meshUV.y*3.14159));
    if(lattice>.66&&uv.y>.08&&uv.y<.96)discard;
    diffuseColor.rgb*=.60+.47*lattice;
  }else if(woven.z<4.5){
    diffuseColor.rgb*=.88+.105*cos(uv.x*34.)-.14*step(uv.y,.06);
    if(abs(uv.y-.063)<.005||abs(uv.y-.076)<.002)diffuseColor.rgb*=.50;
  }else if(woven.z>5.5&&woven.z<6.5){
    vec2 p=uv*vec2(6.,14.);
    p.x+=.5*mod(floor(p.y),2.);
    float seam=min(1.,min(fract(p.x)*380.,fract(p.y)*160.));
    diffuseColor.rgb*=(.73+.47*grain.g+.08*grain.b)*(.78+.22*seam);
  }else if(woven.z>6.5&&woven.z<7.5){
    vec2 p=uv*vec2(39.,8.);
    p.x+=.5*mod(floor(p.y),2.);
    float seam=min(1.,min(fract(p.x)*15.,fract(p.y)*47.));
    diffuseColor.rgb*=.63+.42*seam-.18*fract(p.y);
  }`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   if (woven.z>4.5 && woven.z<5.5) totalEmissiveRadiance+=vec3(1.,.57,.19)*(.36+moonlight*.92);
   if (woven.z>2.5 && woven.z<3.5) totalEmissiveRadiance+=vec3(.75,.31,.045)*(.17+moonlight*.49);`);
 };
 // Lightweight contact falloff, batched once for the entire property.
 const contact=[];
 function shadow(x,y,z,w,d){
  contact.push(new T.Matrix4().makeScale(w,1,d).setPosition(x,y+.031,z).premultiply(frame))
 }
 const soft=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 localUV;void main(){localUV=(uv-.5)*2.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 localUV;void main(){float u=dot(localUV,localUV);gl_FragColor=vec4(.055,.03,.013,.41*(1.-smoothstep(.03,.95,u)));}'
 });
 const buckets=new Map(),M=new T.Matrix4(),v=new V();
 const ecru='#f2e7d0',sienna='#944c38',sea='#367670',oak='#a16d43',coal='#544030',rope='#d6ab70';
 let theme=sea;
 const meshBox=new T.BoxGeometry(1,1,1),meshPad=new T.BoxGeometry(1,1,1,3,3,3);
 function bucket(x,z){
  const key=Math.floor((x+14)/32)+Math.floor((z+14)/32)*36;
  let b=buckets.get(key);if(!b)buckets.set(key,b={p:[],f:[],c:[],i:[]});return b
 }
 function vertices(x,y,z,c,m,rotX=0,rotY=0,rotZ=0){
  M.makeRotationFromEuler(new T.Euler(rotX,rotY,rotZ,'YXZ'));M.setPosition(x,y,z);M.premultiply(frame);
  const b=bucket(M.elements[12],M.elements[14]),offset=b.p.length/3,cc=color(c);
  return {p:(a,h,d,u,w,k=1)=>{
    v.set(a,h,d).applyMatrix4(M);b.p.push(v.x,v.y,v.z);
    b.f.push(u,w,m);b.c.push(cc.r*k,cc.g*k,cc.b*k)
   },t:(...idx)=>{for(const i of idx)b.i.push(i+offset)}}
 }
 function cube(x,y,z,w,h,d,c,r=0,m=0,rx=0,ry=0,rz=0){
  let g=r?meshPad:meshBox,P=g.attributes.position,U=g.attributes.uv;
  const {p,t}=vertices(x,y,z,c,m,rx,ry,rz);
  for(let i=0;i<P.count;i++){
   let a=P.getX(i),b=P.getY(i),f=P.getZ(i);
   if(r){
    const j=abs(a)>.4?Math.sign(a):0,k=abs(b)>.4?Math.sign(b):0,l=abs(f)>.4?Math.sign(f):0,v=r/hypot(j,k,l);
    p(Math.sign(a)*(w*.5-r)+j*v,Math.sign(b)*(h*.5-r)+k*v,Math.sign(f)*(d*.5-r)+l*v,U.getX(i),U.getY(i),.97+.12*b)
   }else p(a*w,b*h,f*d,U.getX(i),U.getY(i))
  }
  t(...g.index.array)
 }
 function lathe(x,y,z,shape,c,m=0,n=12){
  const {p,t}=vertices(x,y,z,c,m);let j=0;
  for(let [r,h] of shape){
   for(let i=0;i<=n;i++){
    let a=i*TAU/n,l=j*(n+1)+i;
    p(r*cos(a),h,r*sin(a),i/n,j/(shape.length-1),.87+.12*(j/(shape.length-1)));
    if(j&&i)t(l-n-2,l-1,l,l-n-2,l,l-n-1)
   }
   j++;
  }
 }
 function vessel(x,y,z,r,h,c){lathe(x,y,z,[[r*.58,0],[r,h*.52],[r*.58,h*.83],[r*.51,h],[r*.38,h],[r*.36,h*.80],[0,h*.73]],c,0,10)}
 function pendant(x,y,z,r,top,ring=false){
  cube(x,(top+y)*.5,z,.015,top-y,.015,coal);
  lathe(x,y,z,[[.72*r,-r*.45],[r,-.34*r],[r,.02*r],[r*.78,.51*r],[r*.20,.82*r],[.10*r,.93*r]],ring?'#e6b978':'#f1cca2',3,24);
  lathe(x,y,z,[[0,-.32*r],[.18*r,-.27*r],[.26*r,0],[.14*r,.29*r],[.09*r,.68*r]],'#fde5ab',5,10);
  lathe(x,y,z,[[.71*r,-.46*r],[.72*r,-.40*r]],'#724c31',0,20);
  lathe(x,y,z,[[.25*r,.79*r],[.25*r,.84*r],[.12*r,.94*r],[.12*r,1.02*r]],oak,0,10)
 }
 function rug(x,y,z,w,d,t='#deb880'){
   const {p,t:tri}=vertices(x,y,z,t,2);
   p(-w/2,0,-d/2,0,0);p(w/2,0,-d/2,1,0);p(-w/2,0,d/2,0,1);p(w/2,0,d/2,1,1);tri(0,2,3,0,3,1)
 }
 function tableware(x,y,z,w){
  cube(x,y+.011,z,.6*w,.012,.41,theme,0,1);
  vessel(x,y+.02,z,.123,.31,'#5e8b81');bouquet(x,y+.32,z,.26);
  for(let j of [-1,1])for(let k of [-1,1]){
   let xx=x+j*w*.34,zz=z+k*.515;
   lathe(xx,y+.01,zz,[[0,0],[.147,.01],[.18,.04],[.173,.043],[.13,.021],[0,.021]],linen,0,14);
   cube(xx,y+.046,zz,.103,.029,.19,k===1?theme:'#c18465',0,1,0,.18);
   cube(xx+.224,y+.018,zz,.018,.014,.180,'#e0c48f');
   lathe(xx-.26,y+.01,zz-.127*k,[[.051,0],[.047,.114],[.037,.115],[.035,.097],[0,.092]],'#fbf6e2',0,10)
  }
 }
 function bouquet(x,y,z,r){
  for(let i=0;i<9;i++){
   let h=(.75+.55*sin(i*3.72))*r,ang=i*2.4;
   const {p,t}=vertices(x,y,z,['#4b7151','#87a360','#597948','#b14828','#f3bb67'][i%5],1,0,ang);
   p(0,0,0,.5,0);p(-.19*r,h*.63,r*.39,0,.5);p(0,h*.64,.63*r,.5,.5);p(.19*r,h*.63,r*.39,1,.5);p(0,h,.95*r,.5,1);
   t(0,1,2,0,2,3,1,4,2,2,4,3);
  }
 }
 function curtain(x,z,y,h,dir,width=.82){
  const {p,t}=vertices(x,y,z,ecru,4);
  // Pulled-back, double-hemmed linen, gathered at hand height.
  for(let j=0;j<10;j++)for(let i=0;i<=25;i++){
   const a=i/25,b=j/9,k=j*26+i;
   const seam=Math.exp(-pow((b-.35)*4,2));
   const wave=sin(a*PI*10+.29*sin(b*6));
   p(dir*(a*width*(1.17-.91*seam)+.02),h*b+.015*sin(a*6),(.097-.068*seam)*wave+.12*sin(b*PI*2),a,b,.89+.115*wave);
   if(i&&j)t(k-27,k-1,k,k-27,k,k-26)
  }
  cube(x+dir*.15,y+.35*h,z+.084,.36,.103,.104,'#b38b52')
 }
 function lamp(x,y,z,r=.19){
  lathe(x,y,z,[[.72*r,0],[.73*r,.048],[.11*r,.06],[.11*r,.34]],coal);
  lathe(x,y,z,[[r,.155],[r*.78,.445],[0,.445]],'#ffd695',5,14);
  lathe(x,y,z,[[r*1.016,.15],[r*1.017,.18]],oak)
 }
 function glassware(x,y,z,w){
  lathe(x,y,z,[[0,.006],[.29,.006],[.30,.044],[.282,.049],[.276,.023],[0,.023]],coal);
  for(let j of [-1,1])lathe(x+j*.13,y+.025,z,[[.06,0],[.078,.083],[.069,.088],[.056,.064],[0,.064]],linen,0,10);
  const side=x-w*.34;
  vessel(side,y,z,.115,.28,'#618985');bouquet(side,y+.25,z,.22)
 }
 function finish(){
  for(const b of buckets.values()){
   if(!b.i.length)continue;
   let g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
   g.setAttribute('finishUV',new T.Float32BufferAttribute(b.f,3));g.setIndex(b.i);g.computeVertexNormals();g.computeBoundingSphere();
   let m=new T.Mesh(g,mat);m.receiveShadow=true;
   const c=g.boundingSphere.center.clone();g.translate(-c.x,-c.y,-c.z);
   const detail=new T.LOD();detail.name='Residential details';detail.position.copy(c);
   detail.addLevel(m,0);detail.addLevel(new T.Group(),64,.07);scene.add(detail)
  }
  if(contact.length){
   let m=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),soft,contact.length);
   for(let [i,a] of contact.entries())m.setMatrixAt(i,a);scene.add(m);contact.length=0
  }
  buckets.clear()
 }
 return {shadow,cube,lathe,rug,pendant,glassware,lamp,bouquet,vessel,tableware,curtain,finish,vertices,get color(){return theme},set color(c){theme=c}}
})();


const eave='#674633',pillar='#885c39',teak='#be9165',linen='#fef3de',cream='#efdeb9',dark='#51382c',edge='#eedaac',green='#597956',clay='#b4624b';
const byId=Object.fromEntries(data.sites.map(s=>[s.id,s]));
const roofRoutes=[],groundRoutes=[],halfDeck=s=>s.w*.5+1.9,frontEdge=s=>s.d/2+(s.pools.length?5.5+Math.max(...s.pools.map(p=>p[1])):2.5);
function project(s,x,z){
 let t=s.rotation*rad,dx=x-s.x,dz=z-s.z;
 return [dx*cos(t)-dz*sin(t),dx*sin(t)+dz*cos(t)]
}
function local(s,u,v){let t=s.rotation*rad;return[s.x+u*cos(t)+v*sin(t),s.z-u*sin(t)+v*cos(t)]}
function footprint(s,x,z,offset=0){
 let [u,v]=project(s,x,z);return abs(u)<s.w*.5+offset&&abs(v)<s.d*.5+offset
}
const colonnade=new T.Group();
pathGroup.add(colonnade);
function bridge({pts:route,width:w=2.6,kind},idx){
 let roof=kind==='roof',pier=kind==='pier',service=kind==='service',swatch=service?'#d7b387':'#f1d5a9';
 const crv=new T.CatmullRomCurve3(route.map(([x,z])=>new V(x,0,z)),false,'catmullrom',.34),length=crv.getLength(),N=Math.ceil(length/.93),pts=crv.getSpacedPoints(N),sides=[-1,1];
 if(roof)roofRoutes.push(crv);
 const segments=pts.map((p,i)=>{
  let [x,z]=[p.x,p.z],d=coast(x,z),t=crv.getTangentAt(i/N),y=roof||pier?1.998:1.68+.264*clamp((d+14)/12,0,1);
  return {x,z,d,y,t,q:(side,h=y)=>[x+t.z*side,h,z-t.x*side],land:d<-9,under:data.sites.some(s=>footprint(s,x,z,.32))}
 });
 groundRoutes.push({segments,width:w,kind});
 let lastPost=-5,roofEdge=5.22+min(.58,.14*w),pitch=.4,reach=w/2+.63,ridge=roofEdge+reach*pitch;
 function top(at,s){return at.q(s,ridge-abs(s)*pitch)}
 for(let i=1;i<=N;i++){
  let a=segments[i-1],b=segments[i],water=!a.land,wooden=water||roof||pier,post=i-lastPost>=4,st=roof?2:1;
  let y0=a.y-.30,y1=b.y-.30;
  if(a.under&&b.under){continue}
  let amber=wooden?color(roof&&!water?'#dfc094':'#c39870',rng(.94,1.045)):swatch;
  quad(a.q(-w/2),b.q(-w/2),b.q(w/2),a.q(w/2),amber);
  if(wooden){
   for(let k=0;k<3;k++){
    const l=k/3,wt=.012;
    const mix=(u,j)=>{let g=a.q(u,a.y+.004),h=b.q(u,b.y+.004);return g.map((x,i)=>x+(h[i]-x)*j)};
    quad(mix(-w/2,l),mix(-w/2,l+wt),mix(w/2,l+wt),mix(w/2,l),'#916b4c')
   }
  }
  for(let k of sides){
   let edge=k*w/2,postW=k*(w/2-.15);
   let [cx,_,cz]=b.q(postW),crossing=false;
   for(let {width,segments} of groundRoutes){
    if(crossing||segments===groundRoutes[groundRoutes.length-1].segments)continue;
    if(kind==='roof')continue;
    const margin=width*.5+1.21;
    if(segments.some(v=>abs(v.x-cx)<margin&&abs(v.z-cz)<margin&&((v.x-cx)**2+(v.z-cz)**2<margin*margin)))crossing=true
   }
   if(roof&&(hypot(cx-177,cz+14)<2.77||hypot(cx-168,cz-13)<3.75||hypot(cx-175.1,cz-25.4)<3.1))crossing=true;
   if(roof&&abs(cx-9.0)<4&&cz> -77&&cz< -69)crossing=true;
   if(roof&&data.sites.some(s=>footprint(s,cx,cz,1.88)))crossing=true;
   quad(a.q(edge),a.q(edge,y0),b.q(edge,y1),b.q(edge),wooden?eave:swatch);
   if(wooden&&!crossing&&!b.under&&!a.under&&(!pier||hypot(b.x-11,b.z+127)>2.16&&hypot(b.x-33,b.z-31)>2.44)){
    bar(a.q(edge,a.y+.025),b.q(edge,b.y+.025),.055,pillar);
    if(roof){
     const corner=(t,f)=>t.q(edge-k*f,t.y+.015);
     quad(corner(a,.297),corner(a,.425),corner(b,.425),corner(b,.297),'#985e39');
     quad(corner(a,.444),corner(a,.463),corner(b,.463),corner(b,.444),'#673c2b');
    }
    if(water&&(roof||!pier)&&hypot(b.x-177,b.z+14)>2.9&&hypot(b.x-168,b.z-13)>3.7&&hypot(b.x-175.1,b.z-25.4)>2.7){
     bar(a.q(postW,a.y+.93),b.q(postW,b.y+.93),.043,pillar);
     for(let h of [.46,.71])bar(a.q(postW,a.y+h),b.q(postW,b.y+h),.016,'#d9c497')
    }
   }
   if(roof&&!(a.under&&b.under)){
    if(!post && i%2===1)bar(b.q(k*reach,roofEdge-.06),b.q(0,ridge-.06),.083,'#875431',true);
    let shade=idx%3?'#a46e43':'#b78054';
    for(let h=0;h<7;h++){
     let u=k*reach*h/7,v=k*reach*(h+1)/7;
     quad(top(a,u),top(a,v),top(b,v),top(b,u),color(shade,1-(h%2)*.073))
    }
    let e=k*reach;
    quad(top(a,e),top(b,e),aFix(b,e,roofEdge-.19),aFix(a,e,roofEdge-.19),dark);
    function aFix(m,t,y){return m.q(t,y)}
    bar(a.q(e,roofEdge-.24),b.q(e,roofEdge-.24),.07,teak);
    bar(a.q(postW,roofEdge-.23),b.q(postW,roofEdge-.23),.112,eave,true)
   }
   if(post&&!crossing&&!b.under){
    let foot=water?-.18:1.52;
    if(water||roof||pier){
     bar(b.q(postW,foot),b.q(postW,b.y-.1),.138,dark);
     if(roof){
      bar(b.q(postW,b.y-.1),b.q(postW,roofEdge-.22),.183,pillar,true);
      bar(b.q(postW,b.y+.04),b.q(postW,b.y+.44),.26,'#ecdfbf',true);
      bar(b.q(postW,b.y+.425),b.q(postW,b.y+.49),.237,'#714929',true);
      bar(b.q(postW,roofEdge-.526),b.q(postW,roofEdge-.44),.265,'#d7ad77',true);
      if(i%12===5&&w>=3.9)furnishings.lamp(...b.q(postW-k*.31,b.y+.023),.178);
      bar(b.q(postW,roofEdge-.94),b.q(postW*.44,roofEdge-.20),.135,teak,true)
     } else{
      bar(b.q(postW,b.y-.15),b.q(postW,b.y+(pier?.42:1.03)),.09,pillar);
      bar(b.q(postW,b.y+(pier?.42:1.03)),b.q(postW,b.y+(pier?.50:1.11)),.093,linen)
     }
    }
   }
  }
  if(roof){
   bar(a.q(0,ridge),b.q(0,ridge),.102,eave);
   if(post&&!b.under){
    bar(b.q(-w/2,roofEdge-.21),b.q(w/2,roofEdge-.21),.23,pillar,true);
    for(let k of sides)bar(b.q(k*reach,roofEdge-.14),b.q(0,ridge-.14),.11,teak,true);
    if(i%8===5){
     let lamp=b.q(0,roofEdge-.88);recorded.lamps.push(lamp);furnishings.pendant(...lamp,.328,roofEdge-.18,true)
    }
   }
  }
  if(post)lastPost=i
 }
}
group=pathGroup;data.routes.forEach(bridge);flush();group=world;setFrame();

const pools=[];
function deck(w,d,x=0,z=0,water=false,y=2){
 stepAt(x,z,w+.09,d+.09,y);box(x,y-.22,z,w,.37,d,water?eave:'#e6cfad');
 box(x,y-.05,z,w+.10,.10,d+.10,water?'#cfab81':'#f0debc');
 if(water){
  for(let xi=-w/2+.64;xi<w/2;xi+=3.4)for(let zi=-d/2+.62;zi<d/2;zi+=3.4)bar([x+xi,-.15,z+zi],[x+xi,y-.28,z+zi],.17,dark);
  for(let z1=-d/2+.22;z1<d/2;z1+=.23)box(x,y+.006,z+z1,w,.004,.009,'#ae855e')
 }else box(x,1.28,z,w-.30,.97,d-.30,'#d3b993')
}
function pool(x,z,w,d,y=2){
 pools.push([x,z,w,d]);if(capturing){const [xx,zz,a]=getPose(x,z);recorded.pools.push([xx,zz,w,d,a])}
 box(x,y+.07,z,w+.50,.15,d+.50,'#fff3de');box(x,y+.132,z,w+.05,.065,d+.05,'#328d98');box(x,y+.154,z,w,.04,d,'#ffffff',0,matPool);
 for(let i=0;i<3;i++)box(x-w/2+.15+.30*i,y+.190,z,.285,.008,d-.03,['#abe9e0','#86d8d1','#5dc6c8'][i]);
 for(let i of [-1,1]){let xx=x+w/2-1+i*.26;bar([xx,y+.1,z-d/2-.14],[xx,y+.54,z-d/2-.14],.032,'#e0dbce');bar([xx,y+.54,z-d/2-.14],[xx,y+.56,z-d/2+.30],.032,'#e0dbce');bar([xx,y+.56,z-d/2+.30],[xx,y+.15,z-d/2+.30],.032,'#e0dbce')}
}
function lounge(x,z,ang=0,y=2){
 const {cube}=furnishings,hue=pick(['#c96a50','#447782','#879d74']);
 shifted(x,y,z,ang,()=>{
  furnishings.shadow(0,0,0,1.68,2.83);
  for(let d of [-1,1]){
   cube(.406*d,.198,0,.077,.118,2.16,'#905536');
   for(let k of [-1,1])cube(.396*d,.12,.83*k,.064,.24,.079,eave)
  }
  cube(0,.166,.03,.91,.065,2.04,teak);
  cube(0,.329,.316,.91,.207,1.401,linen,.061,1);
  cube(0,.478,-.715,.91,.22,.848,linen,.07,1,.419);
  cube(0,.701,-.893,.664,.122,.286,'#f3e0b9',.056,1,.419);
  cube(0,.449,.56,.95,.042,.426,hue,.018,1);
  for(let k of [-1,1]){
   cube(0,.472,.56+.15*k,.95,.008,.02,linen);
   cube(.484*k,.287,.56,.029,.323,.426,hue,0,1)
  }
 })
}
function parasol(x,z,r,y=2){
 bar([x,y,z],[x,y+2.9,z],.047,pillar);bar([x,y,z],[x,y+.12,z],.292,edge);
 for(let i=0;i<10;i++){
  let a=i*TAU/10,b=(i+1)*TAU/10,pt=(t,h,m=1)=>[x+r*m*cos(t),y+h,z+r*m*sin(t)];
  let top=[x,y+2.84,z],col=i%2?linen:'#e9d9b6';
  tri(top,pt(a,2.16),pt(b,2.16),col);
  bar([x,y+2.81,z],pt(a,2.137),.026,oakColor(),true);
  bar([x,y+1.98,z],pt(a,2.47,.49),.019,oakColor(),true);
  for(let j=0;j<4;j++){
   const v=(m,k)=>{let t=m/4,l=pt(a,2.16),u=pt(b,2.16);return [l[0]+(u[0]-l[0])*t,y+(k?2.06-.083*sin(PI*t):2.16),l[2]+(u[2]-l[2])*t]};
   quad(v(j,0),v(j+1,0),v(j+1,1),v(j,1),col)
  }
 }
 function oakColor(){return '#ba8a56'}
}
function sofa(x,z,w=3,y=2){
 solidAt(x,z,w,1.02,0,y,y+1.06);
 const {cube,glassware}=furnishings;
 furnishings.shadow(x,y,z,w*1.37,1.93);furnishings.shadow(x,y,z+1.5,w*.872,1.47);
 let count=Math.max(2,Math.round(w/1.44)),length=(w-.331)/count;
 cube(x,y+.20,z,w,.191,1.02,'#84512e');
 cube(x,y+.503,z-.43,w,.67,.126,pillar);
 for(let i=0;i<count;i++){
  let u=x+length*(i-(count-1)*.5);
  cube(u,y+.402,z+.07,length-.012,.23,.895,linen,.051,1);
  cube(u,y+.715,z-.298,length-.019,.671,.225,'#f7ead5',.068,1,-.13)
 }
 for(let m of [-1,1]){
  cube(x+m*(w/2-.113),y+.54,z,.207,.54,1.03,linen,.053,1);
  cube(x+m*(w/2-.11),y+.118,z-.326,.101,.236,.117,dark);
  cube(x+m*(w/2-.11),y+.118,z+.392,.101,.236,.117,dark);
  cube(x+m*(w/2-.533),y+.748,z+.009,.51,.485,.19,m===1?furnishings.color:'#d78266',.083,1,-.21,-.25*m,.173*m);
  if(w>3.3)cube(x+m*(w/2-.95),y+.706,z+.069,.437,.389,.162,'#cab58c',.072,1,-.241,-.18*m,-.1*m)
 }
 cube(x,y+.38,z+1.5,w*.62,.116,.82,teak,.033);
 for(let k of [-1,1])cube(x+k*w*.21,y+.17,z+1.5,.145,.34,.63,eave);
 glassware(x,y+.438,z+1.47,w*.62)
}

function hip(x,y,z,w,d,h,shade='#b48154'){
 let x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,r=max(.15,(w-d)*.5),a=[x0,y,z0],b=[x1,y,z0],c=[x1,y,z1],f=[x0,y,z1],u=[x-r,y+h,z],v=[x+r,y+h,z];
 box(x,y-.135,z,w,.26,d,'#603d2c');box(x,y-.28,z,w-.25,.11,d-.24,teak);
 for(let [p,q,ap,bp] of [[a,b,u,v],[b,c,v,v],[c,f,v,u],[f,a,u,u]]){
 let steps=Math.ceil(d/.53);
 const pt=(s,t,i)=>s.map((m,j)=>m+(t[j]-m)*i);
 for(let i=0;i<steps;i++){let t=i/steps,k=(i+1)/steps;quad(pt(p,ap,t),pt(q,bp,t),pt(q,bp,k),pt(p,ap,k),color(shade,rng(.87,1.025)))}
 let cap=furnishings.vertices(0,.015,0,shade,7);
 const span=hypot(q[0]-p[0],q[2]-p[2]),edgeU=hypot(ap[0]-p[0],ap[2]-p[2]);
 const u=span/17,delta=abs(u-hypot(ap[0]-bp[0],ap[2]-bp[2])/17)*.5;
 cap.p(...p,0,0);cap.p(...q,u,0);cap.p(...ap,delta,edgeU/3.5);cap.p(...bp,u-delta,edgeU/3.5);
 cap.t(0,2,3,0,3,1);
 bar(p,q,.09,eave,true);bar(p,ap,.084,eave)
 }bar(u,v,.11,eave)
}
function planter(x,z,r=.46,y=2){
 const h=r*1.14;furnishings.shadow(x,y,z,r*3.91,r*3.70);
 furnishings.lathe(x,y,z,[[.62*r,0],[.74*r,.035],[.98*r,h*.67],[r,h],[r*.894,h*1.06],[r*.822,h*.92],[.84*r,h*.87]],'#b8774f',0,16);
 furnishings.lathe(x,y,z,[[r,h*.87],[1.04*r,h*.91],[1.02*r,h],[.92*r,h*1.049]],'#f2d6b1',0,16);
 furnishings.lathe(x,y,z,[[.85*r,h*.91],[0,h*.90]],'#563a2c');
 for(let j=0;j<11;j++){
 let a=j*2.4,b=(.9+j*.087)*r,top=(3.87-j*.23)*r,
 p=[x,y+h,z],m=[x+cos(a)*b*.47,y+h+top*.77,z+sin(a)*b*.47],q=[x+cos(a)*b,y+h+top*.87,z+sin(a)*b],c=j%2?'#609043':'#486d35';
 for(let k of [-1,1]){
   let s=[m[0]+k*r*.311*sin(a),m[1]-.067,m[2]-k*r*.311*cos(a)];tri(p,s,m,k===1?c:'#3a7047');tri(m,s,q,k===1?'#7ca951':c)
 }
 }
}
function bench(x,z,y,w){
 solidAt(x,z,w,2.79,0,y,y+1.04);
 const {cube,tableware}=furnishings;
 cube(x,y+.721,z,w,.111,1.6,'#a97448',.032);
 for(let j of [-1,1]){
  cube(x+j*w*.36,y+.339,z,.217,.679,1.38,eave);
  cube(x+j*w*.36,y+.082,z,.305,.128,1.47,'#84552c')
 }
 cube(x,y+.44,z,w*.72,.18,.12,pillar);
 tableware(x,y+.781,z,w);
 for(let j=0;j<4;j++)for(let k of [-1,1]){
  let xx=x+w*(j-1.5)/4;furnishings.shadow(xx,y,z+k*1.18,1.1,1.12);
  cube(xx,y+.406,z+1.128*k,.66,.071,.613,eave);
  cube(xx,y+.494,z+1.128*k,.66,.141,.613,'#f4e5cd',.038,1);
  for(let m of [-1,1]){
   cube(xx+m*.27,y+.205,z+k*.924,.056,.41,.057,eave);
   cube(xx+m*.27,y+.543,z+k*1.418,.053,1.078,.058,eave,0,0,.089*k)
  }
  cube(xx,y+.81,z+k*1.416,.512,.367,.063,'#bd935e',0,8,.087*k);
  cube(xx,y+1.039,z+k*1.45,.624,.09,.078,pillar,.025);
  cube(xx,y+.634,z+k*1.413,.573,.051,.061,pillar)
 }
}
// One thin, front-facing glazing pass per window. Side-facing sheets
// stay translucent from both rooms and terraces, while their bronze tracks
// draw opaque first. Back-of-house and cabin screens keep the smoked tint.
const villaGlass=new T.MeshPhongMaterial({side:T.FrontSide,transparent:true,depthWrite:false,opacity:.186,shininess:85,specular:0x82afb7});
withFinish(villaGlass,'reflections');
const villaShade=villaGlass.onBeforeCompile;
villaGlass.customProgramCacheKey=()=> 'twin-bay-house-glass';
villaGlass.onBeforeCompile=function(program){
 villaShade.call(this,program);
 program.fragmentShader=program.fragmentShader.replace('#include <alphatest_fragment>',`
 diffuseColor.a+=.46*glancing;
 #include <alphatest_fragment>`);
};
function dressRoom(x,z,w,d,y,h,hasBeds,open,isThrough){
 const {cube,lamp,vessel,curtain,bouquet,rug,pendant}=furnishings,base=y+.204;
 const palette=furnishings.color;
 // Planks inside, offset from the underside of the enclosed floor.
 const {p,t}=furnishings.vertices(x,base,z,'#e2c89d',6);
 p(-w/2,0,-d/2,0,0);p(w/2,0,-d/2,w/17,0);p(-w/2,0,d/2,0,d/3.3);p(w/2,0,d/2,w/17,d/3.3);t(0,2,3,0,3,1);
 // Rafters and an open valance across the window head.
 for(let i=-1;i<=1;i++)cube(x,y+h-.584,z+i*d*.426,w+.42,.245,.20,'#805335');
 for(let u=-w*.5+.7;u<w*.5;u+=1.25)cube(x+u,y+h-.565,z,.069,.168,d+.2,teak);
 cube(x,y+h-.604,z+d/2+.18,w-.02,.231,.13,'#af7a48');
 for(let side of [-1,1]){
  const left=x+side*(w/2-.275);
  curtain(left,z+d/2+.28,base,h-.812,-side,1.12);
  const bx=x+side*w*.298;
  // Carved sun medallions inset in shallow timber frames on the return wall.
  if(!open||side===-1){
   const cz=z-d*.5+.315;
   cube(bx,base+1.81,cz,2.89,2.08,.088,'#6e442a');
   cube(bx,base+1.81,cz+.062,2.756,1.942,.048,'#f9eac7');
   cube(bx,base+1.81,cz+.095,2.46,1.68,.044,palette);
   for(let k=-8;k<=8;k++){
    const q=.36+.245*cos(k*.44);
    cube(bx+k*.132,base+1.747,cz+.122,.055,q*2,.025,'#e7c886')
   }
  }
 }
 if(open){
  const w0=min(w*.29,5.6);
  rug(x-w*.227,base+.026,z+1,w0+1.08,3.83,palette==='#9c5945'?'#dbbd96':'#cdb290');
  for(let i=-1;i<=1;i++)pendant(x-w*.227+i*w0*.293,y+2.73+.18*abs(i),z+1,.42+.034*(1-abs(i)),y+h-.45,i===0)
 }
 if(hasBeds){
  const u=x+w*.28;furnishings.shadow(u,base,z,4.17,3.72);
  rug(u,base+.022,z+.41,4.643,4.331,'#e0c093');
  cube(u,y+.354,z,2.65,.323,2.55,'#936138',.065);
  cube(u,y+.617,z,2.68,.258,2.61,linen,.095,1);
  cube(u,y+.856,z+.381,2.715,.284,2.03,'#fff5e3',.115,1);
  cube(u,y+1.026,z-1.359,3.164,1.464,.188,'#724730',.053);
  cube(u,y+1.278,z-1.227,2.837,.852,.136,'#c69d6d',.052,8);
  for(let j of [-1,1]){
   cube(u+j*.65,y+.928,z-.869,1.132,.467,.47,'#fdf7e6',.14,1,-.32);
   cube(u+j*.535,y+1.005,z-.557,.93,.44,.31,palette,.132,1,-.412);
   cube(u+j*1.93,y+.506,z-1.013,.616,.61,.675,pillar,.036);
   cube(u+j*1.93,y+.625,z-.662,.523,.209,.039,teak);
   cube(u+j*1.93,y+.609,z-.623,.116,.025,.018,'#f8d09a');
   lamp(u+j*1.93,y+.809,z-1,.2);
   cube(u+j*1.37,y+.697,z+.914,.052,.673,.616,palette,.022,1)
  }
  cube(u,y+1.015,z+.914,2.775,.053,.616,palette,.02,1);
  for(let k of [-1,1])cube(u,y+1.046,z+.914+k*.224,2.77,.006,.013,'#f0b986');
  pendant(u,y+h-1.298,z-.22,.53,y+h-.50,true)
 }else if(y>6){
  rug(x,y+.211,z,w*.68,d*.74,'#d0b78e');
  sofa(x,z-.81,3.59,base)
 }
 if(isThrough&&h>5){
  // Family lounge, leaving a 3.5m gallery along the axis of the bedroom wings.
  rug(x+5.247,base+.012,z+1.91,7.7,6.7,'#e6cba3');
  shifted(x+5.71,0,z+.533,0,()=>{
   let cap=capturing;capturing=false;
   sofa(0,0,3.75,base);
   for(let k of [-1,1])shifted(k*2.716,0,1.12,-90*k,()=>sofa(0,0,2.677,base));
   capturing=cap
  });
  for(let k=-1;k<=1;k++)pendant(x+5.7+1.48*k,y+3.9+.38*abs(k),z+2,.77,y+h-.42,true)
 }
}


function room(x,z,w,d,base=2,h=3.65,open=false,roofTone='#ad794e',roof=true,through=false){
 const top=base+h;
 if(base<3)stepAt(x,z,w,d,base+.2);box(x,base+.1,z,w,.20,d,'#dec4a2');
 box(x,top-.27,z,w,.48,d,eave);
 // Recessed open doors and a two-leaf entrance.
 const leafWidth=(w-3.5)*.5;
 for(let side of [-1,1]){
   box(x+side*(w*.25+.875),base+h/2,z-d/2+.13,leafWidth,h,.26,cream);
   box(x,base+h-.35,z-d/2+.13,3.5,.70,.26,pillar);
   box(x+side*1.75,base+(h-.5)*.5,z-d/2+.12,.14,h-.5,.4,pillar);
   box(x+side*w*.29,base+h*.49,z-d*.50-.018,w*.19,h*.65,.09,'#395f5c',0,glass);
   for(let i=0;i<6;i++)box(x+side*w*(.20+i*.036),base+h*.49,z-d*.50-.12,.085,h*.69,.17,teak);
   planter(x+side*(w*.5-.54),z+d*.5+.91,.48,base)
 }
 box(x,base+3.14,z-d*.5-.19,3.8,.235,.74,eave);
 if(open){
  bench(x-w*.227,z+1,base+.195,min(w*.29,5.6));
  for(let j=0;j<8;j++)box(x+w*.28+.34*(j-3.5),base+1.78,z-d*.5+.48,.15,3.09,.14,teak)
 }
 let hasBed=base<=2.2&&(!through||!open);
 dressRoom(x,z,w,d,base,h,hasBed,open,through);
 if(hasBed)solidAt(x+w*.28,z,2.67,2.6,0,2,3.4);
 if(!through)for(let dir of [-1,1]){
 let xx=x+dir*(w/2-.19);
 box(xx,base+h*.48,z-.4*d,.42,h*.96,d*.25,'#dcbd90');
 box(xx,base+h*.46,z+.08*d,.21,h*.9,d*.73,'#436c69',0,villaGlass);
 const lintel=(u,v,dy,hh,ww=.07)=>furnishings.cube(u,base+dy,v,ww,hh,.078,'#593829');
 for(let i=0;i<=7;i++)lintel(xx-dir*.119,z-d*.28+i*d*.109,h*.46,h*.92);
 for(let k of [.07,.84])furnishings.cube(xx-dir*.122,base+h*k,z+.08*d,.118,.092,d*.739,pillar);
 furnishings.cube(xx,base+h*.45,z+.467*d,.435,h*.90,d*.064,'#795034');
 shifted(xx-dir*.316,0,z+d*.09,-dir*90,()=>{
  for(let k of [-1,1])furnishings.curtain(k*d*.323,0,base+.216,h-.823,-k,.93)
 });
 for(let j=0;j<=7;j++)box(xx+dir*.12,base+h*.45,z-d*.28+j*d*.109,.14,h*.93,.128,pillar)
 }
 let bays=Math.ceil(w/4.3),bay=w/bays;
 for(let i=0;i<=bays;i++){
 let xx=x-w/2+i*bay;
 box(xx,base+h/2,z+d/2,.22,h,.23,pillar);
 if(i===bays)continue;
 let fill=(!open&&abs(i+.5-bays*.5)>.9)||(!through&&(i<1||i===bays-1));
 if(i>0&&i<bays&&(!through||h>5)&&abs(i-.5*bays)>=.71){
  furnishings.curtain(xx+.105,z+d/2+.18,base+.201,h-.81,1,.728);
  furnishings.curtain(xx-.105,z+d/2+.18,base+.201,h-.81,-1,.562);
 }
 if(fill){
 box(xx+bay/2,base+h*.46,z+d/2-.25,bay-.05,h*.90,.075,i%2?'#48706a':'#385a57',0,villaGlass);
 furnishings.cube(xx+bay/2,base+h*.46,z+d/2-.31,.077,h*.907,.105,'#51382c');
 for(let k of [.07,.84])furnishings.cube(xx+bay*.5,base+h*k,z+d/2-.31,bay,.092,.114,pillar);
 box(xx+bay/2,base+h*.46,z+d/2-.16,.073,h*.89,.11,teak);
 box(xx+.31,base+h*.45,z+d/2-.17,.36,h*.86,.08,'#e6dabe');
 box(xx+bay-.24,base+h*.45,z+d/2-.17,.23,h*.86,.08,'#fff3db')
 }else if(through&&open){
   let u=xx+bay/2;
   if(i===0||i===bays-1)furnishings.pendant(u,top-1.82,z+d*.36,.41,top-.45)
  }
 }
 for(let face of [-1,1])for(let i=0;i<=bays;i++){
 let xx=x-w/2+i*bay,zz=z+face*(d/2+1.18);
 box(xx,base+h*.50,zz,.19,h,.19,pillar);
 box(xx,base+.24,zz,.29,.48,.29,edge)
 }
 for(let j=0;j<Math.ceil(w/1.2);j++)box(x-w*.5+.3+j*1.2,top-.41,z,.102,.17,d+3.48,pillar);
 if(roof)hip(x,top,z,w+3.1,d+3.95,min(h*.77,(d+3.95)*.168),roofTone)
}
function swimsteps(x,z,y=2){
 for(let i=0;i<9;i++){
 box(x,y-.204*(i+1),z+.26*(i+1),1.42,.15,.27,teak);
 }
 for(let k of [-1,1]){
 let xx=x+.7*k;
 bar([xx,y-.32,z],[xx,y-2.08,z+2.38],.064,eave,true);
 bar([xx,y+.86,z],[xx,y-.98,z+2.38],.041,cream);bar([xx,y-2.05,z+2.38],[xx,y-.98,z+2.38],.041,cream);
 bar([xx,y,z],[xx,y+.87,z],.043,cream)
 }
}
function net(x,z,w,d){
 for(let i=-w/2;i<=w/2;i+=.16){bar([x+i,1.95,z-d/2],[x+i,1.95,z+d/2],.017,linen)}
 for(let i=-d/2;i<=d/2;i+=.16)bar([x-w/2,1.95,z+i],[x+w/2,1.95,z+i],.017,linen);
 for(let k of [-1,1]){
 box(x,1.89,z+k*d/2,w+.2,.22,.2,eave);box(x+k*w/2,1.89,z,.2,.22,d,eave)
 }
}
function tube(points,r,c){
 let g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new V(...p))),50,r,10,false);put(g,c,[0,0,0],[1,1,1])
}
function flume(){
 // Concave curved waterslide and two edge rolls.
 const points=[[-5,6.4,5.5],[-5,6.16,6.9],[-6.8,5.7,8.3],[-8,4.9,10],[-8.05,3.8,11.45],[-7.1,2.97,12.6],[-5.8,2.55,13.1],[-4.2,2.44,13.14]];
 const curve=new T.CatmullRomCurve3(points.map(p=>new V(...p))),rim=[[],[]],edges=[];
 for(let i=0;i<=44;i++){
  let p=curve.getPointAt(i/44),d=curve.getTangentAt(i/44);d.y=0;d.normalize();
  let strip=[];
  for(let j=-6;j<=6;j++){let v=j*PI/12,x=.78*sin(v),y=.78*(1-cos(v));strip.push([p.x+d.z*x,p.y+y,p.z-d.x*x])}
  for(let j=0;j<12;j++)if(i)quad(edges[i-1][j],edges[i-1][j+1],strip[j+1],strip[j],linen);
  edges.push(strip);rim[0].push(strip[0]);rim[1].push(strip[12]);
  if(i===11||i===24||i===32)bar([p.x,2,p.z],[p.x,p.y-.04,p.z],.14,teak)
 }
 rim.forEach(path=>tube(path,.067,'#f9f3e5'))
}
function kayak(x,y,z,ang=0,col='#f2b24a',size=1){
 put(bushG,col,[x,y,z],[.395*size,.23*size,1.9*size],new T.Quaternion().setFromAxisAngle(Y,ang*rad));
 put(bushG,'#465b56',[x,y+.16*size,z],[.26*size,.11*size,.58*size],new T.Quaternion().setFromAxisAngle(Y,ang*rad));
 box(x,y+.34,z,1.8*size,.036,.073,eave,ang+5)
}
function shifted(x,y,z,a,fn,s=1){
 let save=frame.clone();frame.multiply(new T.Matrix4().makeTranslation(x,y,z)).multiply(new T.Matrix4().makeRotationY(a*rad)).multiply(new T.Matrix4().makeScale(s,1,s));fn();frame.copy(save)
}
function rail(x0,z0,x1,z1,y=2,h=.98){
 let n=Math.ceil(hypot(x1-x0,z1-z0)/1.81);
 for(let i=0;i<=n;i++){let x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n;box(x,y+h/2,z,.091,h,.091,pillar)}
 for(let v of [.29,.63,1])bar([x0,y+h*v,z0],[x1,y+h*v,z1],v===1?.082:.048,v===1?pillar:teak,true)
}
function yoke(x,z,h,w,d,tint='#bd8757',airy=true){
 for(let j of [-1,1])for(let k=0;k<=Math.ceil(w/4.5);k++){
 let a=x-w/2+w*k/Math.ceil(w/4.5),b=z+j*d/2;
 if(w===34&&b<0&&abs(a-8)<2.56)continue;if(w===17&&abs(a)<.2)continue;if(w===20&&abs(a)<.2)continue;
 box(a,2+h/2,b,.254,h,.254,pillar);box(a,2.4,b,.41,.8,.41,'#f4dcad');
 for(let t of [-1,1])bar([a,h+.94,b],[a+t*.91,h+1.67,b],.144,pillar,true)
 }
 for(let j=0;j<=Math.ceil(w/1.15);j++)furnishings.cube(x-w/2+w*j/Math.ceil(w/1.15),h+1.62,z,.143,.173,d+2.03,'#784830');
 for(let j of [-1,0,1])furnishings.cube(x,h+1.454,z+j*(d*.48),w+1.83,.223,.224,'#693d26');
 if(w!==34){
  for(let j of [-1,1])furnishings.pendant(x+j*w*.26,h+.407,z+.26,.49,h+1.55,true);
  for(let j of [-1,1])for(let k of [-1,1])furnishings.curtain(x+j*(w/2-.19),z+k*d/2,2.025,h-.73,-j,.92)
 }
 hip(x,h+2,z,w+2.4,d+2.4,(d+2.4)*.174,tint);
 if(airy){
 let wy=w*.69,dy=d*.58,yt=2+h+(d+2.4)*.135;
 box(x,yt,z,wy,1.6,dy,'#5c5143');
 for(let f of [-1,1])for(let k=0;k<=Math.ceil(wy/.89);k++)box(x-wy/2+wy*k/Math.ceil(wy/.89),yt,z+f*dy/2,.093,1.38,.19,teak);
 hip(x,yt+.83,z,wy+2.6,dy+2,min(2.5,(dy+2)*.185),'#ae784e')
 }
}
function awning(x,z,center,w,d,tint='#f7edce',stilts=2){
 let point=(u,v)=>[x+u*w,z+v*d],fall=(u,v)=>center+u*v*1.69-.224*(1.0-u*u*4)-.184*(1.-4*v*v);
 for(let k of [-.5,.5])for(let m of [-.5,.5]){
  let [a,b]=point(k,m);bar([a,stilts,b],[a,fall(k,m)+.11,b],.063,pillar)
 }
 let cloth=(i,j)=>[x+i*w,fall(i,j),z+j*d];
 for(let i=-.5;i<.48;i+=.1)for(let j=-.5;j<.48;j+=.1)quad(cloth(i,j),cloth(i+.1,j),cloth(i+.1,j+.1),cloth(i,j+.1),tint)
}
function sunpair(x,z,y=2){for(let i of [-1,1])lounge(x+i*.98,z,-i*5,y);parasol(x,z-1.31,1.66,y)}
function wallJoin(x,y,z,w,d){box(x,y,z,w,.32,d,pillar);box(x,y+.18,z,w-.08,.08,d-.08,teak)}
function stepFront(w,z){for(let j=0;j<3;j++)box(0,1.906-.105*j,z+.21+j*.405,w,.172,.43,cream)}
function railedSideDeck(w,d){
 for(let k of [-1,1]){
 rail(w*k,-d+.3,w*k,d-1.9);
 rail(w*k,-d+.3,2.35*k,-d+.3)
 }
}
function rimGarden(w,z){for(let side of [-1,1]){planter(side*(w*.5-.91),z,.49);planter(side*(w*.5-2.07),z-.45,.34)}}
function makeGuestDeck(s){
 const sea=['D','E1','E2','E3','G'].includes(s.id),l=halfDeck(s),rear=s.d*.5+2,front=frontEdge(s),[pw,pd]=s.pools[0],p=s.d/2+4,main=s.id==='D',spa=s.id==='G',offset=p+pd*.5;
 deck(l*2,front+rear,0,(front-rear)*.5,sea);
 if(sea)railedSideDeck(l-.10,rear);
 if(main){
 room(.0,0,28,15,2,4.27,true,'#ab7046',false);
 box(0,6.27,0,30.7,.29,18.6,eave);
 hip(0,6.58,0,31,19.2,2.12,'#ae784a');
 room(0,-.54,10,4,8.34,2.77,false,'#bd8852')
 }else if(spa){
 yoke(0,-.36,4.36,23.5,12.3,'#b88355',true);
 for(let k of [-1,1]){box(k*7,4.08,-2.2,9.4,4.16,.22,cream);for(let j=-3;j<=3;j++)box(k*7+j*1.2,4.04,-1.94,.28,4.08,.3,pillar)}
 }else room(0,0,s.w,s.d,2,4.18,s.id!=='B',s.id.startsWith('E')?'#b0794d':'#ad7b4f');
 pool(0,offset,pw,pd);sofa(0,p-2.55,main?5.6:4.92);
 let sx=(l+pw/2)/2;
 if(spa){
 for(let i of [-1,1]){
 let xx=-sx+i*.94;box(xx,2.30,offset,1.05,.6,2.44,pillar);box(xx,2.69,offset,1.14,.18,2.59,linen);box(xx,2.815,offset-.83,.86,.09,.54,cream);box(xx,2.79,offset+.69,1.16,.04,.43,'#7bab9a')
 }
 awning(-sx,offset,5.23,4.39,4.03)
 }else sunpair(-sx,offset-.5);
 sunpair(sx,offset-.5);
 if(sea){
 swimsteps(l-1.09,front);net(sx-.53,front+1.24,main?3.91:3.36,2.51);
 }else stepFront(6.74,front);
 rimGarden(l*2,front-1.25)
}
for(let s of data.sites){
 setFrame(s.x,s.z,s.rotation);
 furnishings.color=({A:'#347672',B:'#707d47',E1:'#41738a',E2:'#28766e',E3:'#ae6745',D:'#a55638',G:'#80926b',F:'#c67354',J:'#364c66',C2:'#87703e',L:'#588776'})[s.id]||'#367b7e';
 switch(s.id){
 case 'A':{
 const l=halfDeck(s),front=frontEdge(s),rear=12.2;
 deck(2*l,rear+front,0,(front-rear)/2);
 // Two 12 × 15 m upper wings enclose the taller family hall.
 room(0,-.51,20.3,18.7,2,6.37,true,'#ad7448',false,true);
 hip(0,8.47,-.41,22.2,21.2,3.36,'#a8724b');box(0,10.98,-.55,12,1.73,7.42,'#5c5345');hip(0,11.87,-.55,14.44,9.64,1.53,'#b37c48');
 for(let k of [-1,1]){
 let x=k*18.43;
 room(x,-.25,15.1,19.5,2,4.33,false,'#b98754',false,true);
 box(x,6.32,-.25,16.39,.32,21.18,eave);box(x,6.53,-.25,16.2,.14,21.02,'#dec59b');
 room(x,-1,12,15,6.6,3.63,false,'#b67f4d');
 rail(x-8,10,x+8,10,6.61);rail(x+k*8,10,x+k*8,-10.42,6.61);
 sofa(x,8.1,3.13,6.61);planter(x-5.21,9.02,.43,6.61);
 planter(x+5.16,9.02,.43,6.61);
 wallJoin(k*10.56,6.07,0,2.4,20);
 for(let j of [-1,1])sofa(k*12.6+5.7*j,11.46,4.3)
 }
 pool(-7,17,32,6);pool(16,16.5,10,5);
 lounge(-25.44,17.14,6);sunpair(24.55,16.77);planter(-25.8,14,.52);
 for(let x of [-12.2,.2,11.8]){planter(x,12,.39);planter(x+.86,12.12,.29)}
 rimGarden(l*2,20.3);stepFront(15.8,front);break
 }
 case 'C1':case 'C2':case 'B':case 'E1':case 'E2':case 'E3':case 'D':case 'G':makeGuestDeck(s);break;
 case 'F':{
 let front=frontEdge(s),p=s.d/2+4;
 deck(35.8,front+9.5,0,(front-9.5)/2);
 room(0,0,32,15,2,4.02,true,'#996941',false,true);
 box(0,6.217,-.05,34.6,.33,17.82,teak);
 for(let [x0,x1] of [[-17.2,-10.89],[-8.86,13.29],[15.62,17.2]])rail(x0,8.73,x1,8.73,6.39);
 for(let j of [-1,1])rail(17.17*j,8.75,17.17*j,-8.79,6.39);
 rail(-17.17,-8.79,17.17,-8.79,6.39);
 room(0,-1.42,20,12,6.4,3.86,true,'#b47a48');
 sofa(-13.5,-.26,3.7,6.4);planter(-11.81,4.75,.46,6.4);planter(11.8,4.75,.46,6.4);
 for(let i=0;i<19;i++)box(14.44,6.33-i*.216,8.75+i*.33,1.9,.23,.36,teak);
 for(let j of [-1,1]){
  let xx=14.44+j*.9;
  bar([xx,7.47,8.76],[xx,3.3,15.02],.055,eave);
  for(let i=0;i<19;i+=3)bar([xx,6.3-i*.216,8.76+i*.33],[xx,7.42-i*.216,8.76+i*.33],.047,eave)
 }
 pool(0,p+6,22,12);
 shifted(-4.85,0,3.26,0,flume);
 sofa(2.34,9.15,4.2);sofa(-4.05,9.15,3.66);
 sunpair(-14.4,21.67);sunpair(14.6,21.2);stepFront(8,front);
 break
 }
 case 'J':
 deck(23,18,0,0);room(0,0,20,14,2,4.75,true,'#97663f',true,true);
 for(let i of [-1,1]){sofa(4.17*i,3,3.87);box(8*i,4,-4.65,3.8,4,.56,pillar);for(let t=0;t<=5;t++){
 let yh=2.30+.6*t;box(8*i,yh,-4.14,3.77,.076,.59,teak);
 if(t===5)continue;
 for(let k=0;k<23;k++){
 let x=8*i-1.67+k*.149;if((k+t)%13===0)continue;
 const h=.31+.17*(.5+.5*sin(k*4+t*3)),hue=['#58716d','#b26549','#f4d8ac','#c8875e','#35595a','#b4bc9d','#e7ab74'][(k*3+t*5)%7];
 box(x,yh+h/2+.04,-4.05,.136,h,.31,hue);
 box(x,yh+.119,-3.886,.109,.016,.017,linen)
 }
 }}
 break;
 case 'P':
 deck(38,21,0,.3);yoke(0,0,5.16,34,16,'#b68152',true);
 for(let j of [-1,1]){
 bench(j*8.43,1.79,2,7.29);sofa(6*j,6.53,5);
 for(let k=-1;k<=1;k++){
 let x=j*8.43+1.9*k;
 furnishings.pendant(x,4.98+.21*abs(k),1.79,k===0?.624:.503,6.94,k===0)
 }
 }
 box(-1,3.55,-5.2,14,3.1,.66,teak);box(-1,2.59,-3.8,12.8,1.18,1.13,linen);
 for(let k of [-1,1]){
  furnishings.rug(8.43*k,2.011,1.79,8.0,4.41,'#d4ad76');
  furnishings.rug(6*k,2.012,7.145,5.845,3.32,'#c9b07d');
  for(let j of [-1,1])furnishings.curtain(k*16.63,j*7.92,2,4.33,-k,1.47)
 }
 for(let j=0;j<3;j++){
  box(-1,3.62+.476*j,-4.373,12.7,.079,.548,pillar);
  for(let a=-16;a<=16;a++){
   if((a*j+a+3)%9===0)continue;
   const color=['#31675b','#cb9152','#495d51','#894033','#e6d7b4','#2b575a'][(30+a+j*7)%6];
   const x=-1+a*.351,y=3.672+j*.476;
   furnishings.lathe(x,y,-4.299,[[.078,0],[.078,.216],[.036,.256],[.036,.356],[0,.356]],color,0,8);
   furnishings.lathe(x,y,-4.299,[[.08,.048],[.08,.157]],linen,0,8)
  }
 }
 for(let j=-4;j<=4;j++){
  const x=j*1.13;
  furnishings.lathe(x,2,-2.72,[[.27,0],[.27,.077],[.065,.123],[.063,.661],[.27,.667],[.27,.712],[0,.714]],'#805432');
  furnishings.lathe(x,2.715,-2.72,[[.27,0],[.283,.096],[.24,.118],[0,.118]],'#427e78');
  furnishings.lathe(x,2.324,-2.72,[[.207,0],[.217,.019],[.182,.038]],'#e7b970')
 }
 for(let i=-6;i<=6;i++){box(-1+i,3.83,-4.71,.146,3.26,.377,pillar)}
 for(let j of [-1,1]){
  box(j*5.1,3.19,-3.8,2.1,.09,1.21,teak);
  for(let i=0;i<3;i++)bar([j*5.1+i*.417-.42,3.21,-3.82],[j*5.1+i*.417-.42,3.39,-3.82],.141,linen)
 }
 

 rimGarden(37,9.58);stepFront(8.4,10.8);break;
 case 'Q':
 deck(21.7,17.55,0,.05,true);yoke(0,0,4.04,18,12,'#b17a46',true);
 sofa(0,-2.6,4.1);for(let k of [-1,1]){
 shifted(k*5.78,0,.05,-k*90,()=>sofa(0,0,4.1));
 rail(10.66*k,-8.5,10.66*k,8.67);planter(8.7*k,7.4,.69);
 rail(10.66*k,-8.5,3.4*k,-8.5)
 }
 furnishings.rug(0,2.013,3.95,5.89,4.0,'#a9bcad');
 furnishings.pendant(0,4.56,3.965,.539,5.746);
 for(let k of [-1,1]){furnishings.rug(k*5.37,2.017,0,3.86,5.46);furnishings.lamp(k*4.11,2.026,-4.67,.23)}
 bench(0,3.96,2,4.46);swimsteps(5.97,8.78);net(-4.1,10.02,4,2.6);
 break;
 case 'K':
 deck(36,22,0,0);room(-8.74,0,15,17,2,3.62,false,'#94765a');room(8.55,-.37,14,16,2,3.28,false,'#8f7554');break;
 }
}
setFrame();flush();
group=pathGroup;
// Four sheltered landings give the branching gallery a place to pause.
for(let [x,z,rot,r] of [[-95,-21,20,3.46],[54,-31,9,3.37],[98,-6,23,3.02],[-43,87,-14,3.20],[168,13,-22,3.1]]){
 setFrame(x,z,rot);let atSea=coast(x,z)>-8;
 deck(r*2,r*2,0,0,atSea,2.016);
 furnishings.pendant(0,5.02,0,.48,6.34,true);
 for(let i of [-1,1])for(let j of [-1,1]){
  let u=i*(r-.23),v=j*(r-.23);
 bar([u,2,v],[u,6.55,v],.129,pillar);
 bar([u,2,v],[u,2.55,v],.195,cream)
 }
 hip(0,6.54,0,2*r+1.18,2*r+1.18,1.6,'#b57b4e')
}
setFrame(-39.7,-39.27,-15);
deck(8.05,3.31,0,0,false,2.016);
sofa(0,-.42,4.77,2.016);planter(-3.24,-.28,.49);planter(3.22,-.28,.46);
for(let i of [-1,1])box(i*3.85,3.82,-1.38,.181,3.62,.181,pillar);
for(let i=-18;i<=18;i++)box(.198*i,3.84,-1.54,.099,3.83,.11,teak,28);
hip(0,5.83,0,9.1,4.92,1.08,'#b07a49');
setFrame();flush();group=world;
function launch(x,z,a,guest=true){
 setFrame(x,z,a);
 // A tapered, flared hull with waterline stripe and a covered helm.
 let cross=[[-5.2,1.31],[-3.55,1.68],[1.68,1.69],[3.05,1.49],[4.3,1.04],[5.45,.28],[5.66,.01]];
 if(!guest)frame.multiply(new T.Matrix4().makeScale(.84,.84,.84));
 let water=(p,j,y)=>[j*p[1]*(y<.08?.77:.89+y*.082),y+max(0,p[0]-2.75)*.082,p[0]];
 for(let i=1;i<cross.length;i++){
 let p=cross[i-1],q=cross[i];
 for(let k of [-1,1]){
 for(let [h,b,c] of [[-.45,.335,'#1d4149'],[.335,.95,guest?'#fffbec':'#405f63'],[.95,1.08,teak]])quad(water(p,k,h),water(q,k,h),water(q,k,b),water(p,k,b),c);
 bar(water(p,k,1.1),water(p,k,1.75),.027,cream);
 bar(water(p,k,1.77),water(q,k,1.77),.031,linen)
 }
 quad(water(p,1,1.078),water(p,-1,1.078),water(q,-1,1.078),water(q,1,1.078),teak)
 }
 box(0,.56,-5.15,2.53,1.12,.15,linen);
 box(0,1.26,-.63,2.69,.53,5.22,linen);
 box(0,1.92,-.84,2.56,1.04,3.90,'#35565f',0,glass);
 for(let i of [-1,1])for(let j of [-1,1])bar([i*1.32,1.36,-.8+j*2.37],[i*1.29,2.67,-.9+j*1.93],.079,linen);
 box(0,2.66,-.82,3.04,.18,4.88,linen);
 box(0,2.80,-.48,1.55,.12,1.63,'#52747b');
 box(0,1.41,2.83,1.92,.37,1.56,linen);box(0,1.67,2.22,1.86,.22,.28,cream);
 box(0,1.23,-4.08,2.37,.27,.64,linen);
 bar([0,2.58,-2.04],[0,3.44,-2.04],.06,linen);
 bar([-.35,3.35,-2.04],[.36,3.35,-2.04],.097,linen);
 for(let i of [-1,1]){bar([i*.61,.13,-5.37],[i*.61,1.02,-5.37],.27,'#334952');for(let zc of [-3.05,-1.06,.94])bar([i*1.77,.37,zc],[i*1.77,1.13,zc],.13,linen)}
 setFrame()
}
function cleat(x,z,y=2){bar([x,y,z],[x,y+.22,z],.133,dark);bar([x,y+.22,z],[x,y+.275,z],.183,teak)}
function board(x,y,z,a,hue){
 shifted(x,y,z,a,()=>{
 put(bushG,linen,[0,.02,0],[.51,.099,2.12]);
 put(bushG,hue,[0,.085,0],[.447,.089,1.94]);
 box(0,.182,-.27,.53,.033,1.43,linen);
 bar([-.29,.18,-1.22],[.27,.18,1.09],.023,pillar);
 put(bushG,dark,[-.30,.192,-1.28],[.12,.032,.26])
 })
}
const clearHull=new T.MeshPhongMaterial({transparent:true,opacity:.41,color:0xc3f3f9,shininess:47,depthWrite:false});
function clearBoat(x,z,a){
 shifted(x,.17,z,a,()=>{
 put(bushG,'#ffffff',[0,0,0],[.58,.246,2.18],null,clearHull);
 const p=t=>[.52*sin(t),.146,2.1*cos(t)];
 for(let i=0;i<22;i++)bar(p(i*TAU/22),p((i+1)*TAU/22),.023,linen);
 for(let i of [-1,1]){box(0,.126,i*.72,.81,.07,.43,'#c88751');bar([-.92,.176,i*.73-.32],[.92,.176,i*.73+.32],.024,linen)}
 })
}
{
 const h=byId.H;setFrame(h.x,h.z,h.rotation);
 deck(23.3,16,0,0);
 yoke(0,-.40,4.1,20,11.5,'#ad8051',false);
 for(let k of [-1,1]){
 box(k*6.15,3.74,-3.55,7.4,3.48,.32,cream);
 for(let j=0;j<5;j++){
 let xc=k*(3.58+j*1.38);
 put(bushG,['#e3bd55','#419799','#bf714a','#6ca48a','#dd9563'][j],[xc,3.76,-2.86],[.434,1.73,.12]);
 box(xc,3.59,-2.77,.51,1.21,.109,linen)
 }
  bar([k*2.82,2.72,-2.53],[k*9.72,2.72,-2.53],.084,pillar);
  for(let m of [3.65,6.32,9.01]){
   const x=k*m;
   furnishings.cube(x,3.64,-2.729,.227,.528,.05,'#fff7d0',0,1);
   furnishings.cube(x,3.91,-2.702,.247,.037,.047,'#c17948');
  }
  for(let a=0;a<3;a++){
   let x=k*(4.13+a*1.9);
   furnishings.cube(x,4.671,-2.695,.366,.318,.045,'#f3c373',0,1,0,0,.71)
  }
 }
 for(let i=0;i<4;i++){kayak(-8.55+i*1.47,2.225,4.36,-6,i%2?'#d78149':'#efc660');board(3.73+i*1.46,2.13,4.78,4,i%2?'#78c1bc':'#cf8751')}
}
{
 const s=byId.L;setFrame(s.x,s.z,s.rotation);
 deck(19.68,12.62,0,0,true);
 yoke(0,0,4.55,17,10.09,'#bb8353',true);
 for(let k of [-1,1]){
 shifted(6.82*k,0,0,-k*90,()=>sofa(0,0,5.18));
  furnishings.rug(6.16*k,2.019,0,3.62,6.24,'#d2bd96');
  for(let j of [-1,1]){planter(7.62*k,4.05*j,.53);rail(9.68*k,j*6.15,2.87*k,j*6.15)}
 rail(k*9.68,-6.07,k*9.68,6.07)
 }
 setFrame();
 for(let j=0;j<10;j++){
  cleat(-9.25+j*4.27,-128.29);
  if(j%2===0)furnishings.lamp(-9.25+j*4.27,2.268,-128.29,.136)
 }
 for(let x of [-9.81,30.35]){bar([x,0,-127],[x,2.78,-127],.144,pillar);bar([x,2.78,-127],[x,3.12,-127],.136,linen)}
 for(let x of [-2,7])bar([x,2.14,-128.17],[x-.78,1.13,-129.87],.036,linen);
 launch(2.1,-130.88,90);
 setFrame(-63,-126,180);deck(12,6,0,0,true);
 for(let x of [-5,-2,2,5])cleat(x,2.7);launch(-63,-131.1,-90,false)
}
// Water sports run from the east bank. Each motor vessel remains outside the bay.
setFrame(33,30,0);
deck(4.5,4.09,0,0,true);setFrame(26,31,-90);box(0,1.91,0,2.56,.17,.42,teak);
for(let i=0;i<8;i++)box(0,1.891-i*.208,.25+i*.37,2.37,.19,.41,teak);
box(0,.345,4.03,5.77,.33,2.55,teak);box(0,.145,4.03,5.45,.24,2.36,eave);
setFrame();clearBoat(18.17,26.33,-39);clearBoat(11.36,37.33,-76);clearBoat(27.83,22.84,37);
board(10.57,.036,21.2,-29,'#d4814c');board(15.26,.036,16,4,'#a1a952');


{
 let arc=new T.CatmullRomCurve3([[-39,-20],[-21,-10],[-14,5],[-12,22],[-32,37]].map(([x,z])=>new V(x,.145,z)));
 let pts=arc.getSpacedPoints(31);
 pts.forEach((p,i)=>{
 let c=i%2?'#ff813e':linen;
 if(i)bar(pts[i-1].toArray(),p.toArray(),.056,'#f3e4b7');
 put(bushG,c,p.toArray(),[.383,.41,.383])
 })
}
{
 setFrame(17,54,-18);
 box(0,.161,0,9.88,.56,6.88,eave);box(0,.465,0,10,.09,7,'#d1ae82');
 for(let i=0;i<29;i++)box(0,.515,-3.38+i*.242,9.94,.012,.012,teak);
 awning(-2.2,-1.24,3.84,4.98,3.88,'#fff2d9',.52);
 sofa(-2.15,-2.16,3.38,.52);lounge(1.74,-1.17,2,.52);lounge(3.46,-1.17,2,.52);
 for(let j=0;j<4;j++)box(-3.26+j*2.13,.553,2.05,1.91,.052,.73,['#7faaa5','#ce9177','#817d96','#e7c575'][j]);
 bar([4.96,.53,-1.81],[4.96,1.13,-1.81],.053,linen);bar([4.96,.53,-.58],[4.96,1.13,-.58],.053,linen);
 setFrame();clearBoat(11.12,51.62,11);
}
{
 const x=2,z=91,y=groundY(x,z)+.056;
 furnishings.lamp(x+1.19,groundY(x+1.19,z+2.3),z+2.3,.25);
 setFrame(x,z,98);sunpair(0,0,y);setFrame()
}
flush();



furnishings.finish();
