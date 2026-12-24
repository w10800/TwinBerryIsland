// The top edge of a pool wets the first few centimetres. Spray travels farther
// up the outcrop and leaves the exposed ridges drier than the dark recesses.
const outcrops=(()=>{
 const art=boulders.paint,mesh=boulders.geo,scatter=landscapeGroup('岩岸');
 const materials={},ledges=[];
 for(const id of ['stone','wall','bank']){
  let m=materials[id]=new T.MeshPhongMaterial({map:art[id],normalMap:art[id+'N'],specular:0x393939,
    side:id==='stone'?T.FrontSide:T.DoubleSide,shininess:38});
  m.name='Basalt '+id;m.normalScale.setScalar(id==='stone'?1.42:1.12);
  m.customProgramCacheKey=()=>'volcanic-rock-'+id;
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{facets:{value:art[id+'A']},islet:{value:lut},lichen:{value:art.crag},
    mineralRelief:{value:art.cragN},magmaTime:waveTime,stoneEvening:nightMix});
   const vary='varying vec3 stonePosition,stoneAxis,localRock;\n';
   s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    stonePosition=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
    localRock=position;stoneAxis=inverseTransformDirection(transformedNormal,viewMatrix);`);
   s.fragmentShader=vary+`uniform sampler2D facets,islet,lichen,mineralRelief;
    uniform float magmaTime,stoneEvening;
   `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 R=stonePosition;vec3 N=normalize(stoneAxis);
    vec3 B=pow(abs(N),vec3(3.7));B/=max(.00001,dot(B,vec3(1.)));
    vec3 sampleR=R*.49+R.yzx*.117;
    vec3 roughScan=texture2D(facets,vMapUv).rgb;
    vec3 grit=texture2D(lichen,sampleR.zy).rgb*B.x+texture2D(lichen,sampleR.xz).rgb*B.y+texture2D(lichen,sampleR.xy).rgb*B.z;
    vec3 relA=texture2D(mineralRelief,sampleR.zy).xyz*2.-1.;
    vec3 relB=texture2D(mineralRelief,sampleR.xz).xyz*2.-1.;
    vec3 relC=texture2D(mineralRelief,sampleR.xy).xyz*2.-1.;
    vec3 rel=vec3(0.,relA.y,relA.x)*B.x+vec3(relB.x,0.,relB.y)*B.y+vec3(relC.x,relC.y,0.)*B.z;
    vec2 site=R.xy+R.z*vec2(.38,.77);
    vec3 cloud=texture2D(islet,site*.112).rgb;
    vec3 crystal=texture2D(islet,site*1.34).rgb;
    float cavities=smoothstep(.10,1.,roughScan.r);
    float pale=dot(grit,vec3(.29,.50,.21));
    float rim=R.x<.0?1.84:1.98;
    float wY=R.y-rim-.046*sin(3.91*R.x+2.6*R.z+magmaTime*1.86)-.167*(cloud.b-.5)-.078*(crystal.b-.5);
    float moist=1.-smoothstep(.06,.40,wY);
    float wetArea=1.-smoothstep(.18,1.38,wY);
    float spray=1.-smoothstep(2.55,5.25,abs(R.x+145.1)+(cloud.x-.5)*2.7);
    spray*=smoothstep(-43.,-39.,R.z)*(1.-smoothstep(-37.,-31.,R.z));
    spray=max(spray,.88*(1.-smoothstep(.44,1.56,length(R.xz-vec2(126.79,-43.95)))));
    float slick=clamp(moist+.34*wetArea+.95*spray,0.,1.);
    float arc=smoothstep(.03,.84,N.y);
    float baseM=clamp(.29+.43*arc+.18*(1.-cavities)+.92*(cloud.r-.52)+.88*(cloud.g-.46)+.37*(crystal.b-.5),0.,1.);
    float growth=smoothstep(.498,.659,baseM-.23*moist+.32*(grit.g-.13)+.12*(1.-cavities));
    vec3 greenStone=mix(vec3(.053,.083,.025),vec3(.155,.191,.043),smoothstep(.2,.73,crystal.r));
    vec3 grayrock=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.32,.49,.19))),.34)*vec3(.864,.994,1.037);
    vec3 stone=mix(grayrock,grit,.165)*(.63+1.38*pale+.17*crystal.g);
    stone*=.57+.51*cavities;
    stone*=mix(vec3(1.),vec3(.42,.49,.50),slick);
    stone=mix(stone,(.43+2.8*grit.g)*greenStone*(.51+.49*cavities),growth*.73);
    stone*=mix(.39,1.04,smoothstep(-.89,.45,localRock.y));
    stone*=.68+.32*smoothstep(1.58,2.23,R.y);
    diffuseColor.rgb=stone;
   `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 little=rel*.82+(crystal-.50)*.19;
    normal=normalize(normal+mat3(viewMatrix)*(little-N*dot(little,N)));
    specularStrength=.038+slick*(.57-.42*growth)*(.25+.75*cavities);
   `).replace('#include <lights_phong_fragment>',`#include <lights_phong_fragment>
    material.specularShininess=19.+slick*47.;
   `).replace('#include <opaque_fragment>',`
    vec3 eyes=normalize(vViewPosition);
    float fresnel=pow(1.-abs(dot(normal,eyes)),3.5);
    vec3 bounce=inverseTransformDirection(reflect(-eyes,normal),viewMatrix);
    outgoingLight+=vec3(.069,.093,.102)*(.12+fresnel)*smoothstep(-.32,.79,bounce.y)*slick*(1.-.67*stoneEvening);
    #include <opaque_fragment>`);
  }
 }
 function set(id,pt,dims,angles,tint=0xffffff,sparse=false){
  let piece=mesh[id],distant=mesh[id+'L'],s=max(...dims);
  const colorant=materials[id.replace(/[0-9]/g,'')];
  const matrix=new T.Matrix4().compose(new V(...pt),new T.Quaternion().setFromEuler(new T.Euler(...angles,'YXZ')),new V(...dims));
  const range=clamp(s*17+7,10,57);
  if(s>.19)rockBed.add(sparse?distant:piece,matrix);
  if(!sparse)scatter.add(piece,colorant,matrix,tint,0,range);
  if(pt[0]<-127&&pt[2]<-33&&pt[2]>-54&&pt[1]>2.28&&s>.67){
    const proxy=new T.Mesh(piece,colorant);proxy.matrixWorld.copy(matrix);
    ledges.push(proxy)
  }
  scatter.add(distant,colorant,matrix,tint,sparse?0:range,s<.27?30:s<.74?57:s<1.5?96:320,s>.26)
 }
 const boulder=(i,x,y,z,w,h,d,a=0,b=0,c=0,brightness=1,sparse=false)=>set('stone'+i,[x,y,z],[w,h,d],[a,b,c],color('#f7faf8',brightness),sparse);
 function cliff(){
  // Layer several open rock faces over the closed, walk-safe cliff core.
  set('bank0',[-151,6.13,-40.98],[5.11,5.29,3.61],[.03,.37,-.084],0xd9e2dd);
  set('wall0',[-154.6,5.05,-42.63],[5.25,4.84,3.65],[.04,-.78,.24],0xeef1e8);
  set('wall0',[-139.5,6.40,-40.39],[4.92,5.93,3.52],[-.06,-.14,-.1],0xedf0ed);
  set('bank0',[-134.7,5.65,-41.32],[4.76,4.64,3.46],[.055,.64,.21],0xdde5d9);
  set('bank0',[-145.5,6.59,-41.89],[5.02,5.28,2.38],[.041,.03,-.048],0xc7d1c7);
  set('wall0',[-150.47,3.74,-37.81],[3.66,2.17,2.04],[-.032,.49,-.08],0xdfefec);
  set('bank0',[-139.31,3.26,-37.91],[3.13,1.89,2.41],[.092,-.55,.14],0xcad1c4);
  set('wall0',[125.45,3.035,-44.92],[2.43,1.94,1.52],[-.1,.27,-.19],0xebede7);
  set('bank0',[133.3,2.27,-48.17],[3.68,1.36,2.21],[.096,-.02,.036],0xdce3db);
  // Broken pieces only accumulate at the base, never on paths or in the open pool.
  for(let [x,z,rx,rz,y] of [[-145,-34.45,6.75,5.75,1.84],[132,-41,6.32,4.86,1.98]]){
   let hot=x>0;
   for(let i=0;i<174;i++){
    let t=rng(0,TAU),d=rng(.898,1.172);
    if(hot&&(t<.27||t>5.96||abs(t-PI*.5)<.26)||!hot&&t<.61)continue;
    const s=.032+.222*pow(rng(),1.9);
    let xx=x+rx*d*cos(t),zz=z+rz*d*sin(t);
    boulder(i%6,xx,d>1.10?1.625+s*.21:y+s*.14,zz,s*1.14,s*.61,s*.98,rng(-.26,.24),rng(-PI,PI),rng(-.15,.19),rng(.65,1.42),true)
   }
  }
 }
 function cover(){
   const restore=seed;
   seed=8633;
   const ray=new T.Raycaster();ray.far=20;
   const zdir=new V(0,-.051,-1).normalize();
   for(let j=0;j<186;j++){
    const x=-145+(j%2?1:-1)*rng(3.94,11.29),y=rng(3.36,11.55);
    ray.set(new V(x,y,-27.4),zdir);
    const hit=ray.intersectObjects(ledges,false)[0];
    if(!hit||hit.point.z< -41.52)continue;
    const root=hit.point.clone();root.z-=.058;
    if(j%4===2)nursery.fern(root.x,root.y,root.z+.129,rng(.68,1.37),rng(0,TAU),j%4);
    const reach=rng(.34,1.6),ang=rng(0,6.283),stems=[];
    const n=Math.ceil(reach/.105);
    for(let k=0;k<=n;k++){
      const t=k/n;
      const X=root.x+sin(t*3.+ang)*.117*t,Y=root.y+.041*sin(3*t)-reach*t,Z=root.z+.14*(1.-Math.exp(-12*t))+.028*cos(7*t+ang);
      stems.push([X,Y,Z]);
      if(k===0)continue;
      const direction=k%2?-1:1,rg=rng(.074,.158)*(1.-.44*t);
      const g=furnishings.vertices(X,Y,Z,pick(['#567135','#447843','#80903d','#587837']),11,.08,direction*.55+sin(ang+t*3)*.37,.85*direction);
      furnishings.grid(g,2,5,(u,v)=>[(u-.5)*rg*.82*pow(sin(PI*v),.56),-v*rg,(.27*sin(PI*v)-.09*abs(u-.5))*rg,.59+.46*v])
    }
    furnishings.cord(0,0,0,stems,.0062,'#474927',0,0,0,0,3)
   }
   ledges.length=0;seed=restore
  }
  return {boulder,cliff,cover,finish:scatter.finish}
})();
