// Laminated facade glass. The building, not a global transparency value,
// determines which side of the facade is being viewed. Handrails, shower
// enclosures and displays keep their own materials.
const Veranda10=(()=>{
 'use strict';
 const courts=[],records=new Map(),coatings=new WeakMap(),maps={value:null};
 const assignments=new Map(),grid={value:new T.Vector2(1,1)};
 const pointVertex=`
   varying vec3 windowPoint10;
 `;
 const worldVertex=`
    #include <project_vertex>
    vec4 glassLocation10=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      glassLocation10=instanceMatrix*glassLocation10;
    #endif
    windowPoint10=(modelMatrix*glassLocation10).xyz;
 `;
 const functions=`
 varying vec3 windowPoint10;
 uniform vec4 windowPlan10,windowLevel10,probe10;
 uniform sampler2D facadeView10;
 uniform vec2 courtGrid10;
 vec2 glassAligned10(vec2 p){
    return vec2(windowLevel10.z*p.x-windowLevel10.w*p.y,
                windowLevel10.w*p.x+windowLevel10.z*p.y);
 }
 // Project a reflected ray onto one of four faces, allowing a bounded
 // change of viewpoint across a long terrace. Probe alpha is local cover,
 // so sky colours, sun position and night light remain live.
 vec4 courtImage10(vec3 ray,vec3 relative){
    vec3 aim=ray*max(23.,probe10.z)+relative;
    vec2 pos=relative.xz/windowPlan10.zw;
    vec2 major=step(abs(pos.yx)+.0001,abs(pos.xy));
    aim.xz-=sign(pos)*major*windowPlan10.zw;
    vec2 a=abs(aim.xz);
    float span=max(max(a.x,a.y),.001);
    float index=a.y>=a.x?(aim.z>0.?0.:2.):(aim.x>0.?1.:3.);
    float along=a.y>=a.x?-aim.x*sign(aim.z):aim.z*sign(aim.x);
    vec2 q=vec2(along,-aim.y)/span;
    float fit=1.-smoothstep(.81,1.03,abs(q.y));
    vec2 uv=(vec2(probe10.x+index,probe10.y)+.5+.474*clamp(q,-1.,1.))/courtGrid10.xy;
    vec4 probe=texture2D(facadeView10,uv);
    return vec4(probe.rgb,fit*probe.a);
 }
 `;
 const coating=`
   {
     vec3 wp=windowPoint10;
     vec2 localP=glassAligned10(wp.xz-windowPlan10.xy);
     vec2 localEye=glassAligned10(cameraPosition.xz-windowPlan10.xy);
     vec2 volume=windowPlan10.zw;
     vec3 viewer=cameraPosition-wp;
     float dst=max(.001,length(viewer));
     vec3 V=viewer/dst;
     vec3 N=inverseTransformDirection(normal,viewMatrix);
     if(dot(V,N)<0.)N=-N;
     vec2 axis=glassAligned10(N.xz);
     float face=smoothstep(-.04,.32,dot(localP/volume,axis));
     vec2 lip=abs(localEye)-volume;
     float away=max(max(lip.x,lip.y),max(windowLevel10.x-cameraPosition.y,cameraPosition.y-windowLevel10.y));
     // A guest looking out sees clear water and sky. Across a court the
     // opposite wing can still reflect sky even inside the site boundary.
     float wallSide=face*mix(.38,1.,smoothstep(-2.47,.42,away));
     float horizon=smoothstep(.16,.62,length(axis));
     float outside=mix(.34+.52*step(wp.y,cameraPosition.y),wallSide,horizon);
     float mu=clamp(dot(N,V),0.,1.);
     float fringe=pow(1.-mu,4.);
     // Small optical changes at bent returns and scarf joints. The pattern
     // stays in physical coordinates and never swims with the camera.
     vec2 sheet=vec2(dot(wp.xz,vec2(N.z,-N.x)),wp.y);
     vec2 error=texture2D(islandNoise,sheet*vec2(.035,.026)).gb-.5;
     vec3 ray=normalize(reflect(-V,N)+vec3(error.x,error.y,-error.x)*.0068);
     vec3 sky=skyPaint(ray,0.);
     float sun=pow(max(0.,dot(ray,solarRay)),242.)*smoothstep(.023,.33,solarRay.y);
     vec3 env=pow(max(sky,vec3(.0001)),vec3(2.18));
     float clearDay=1.-smoothstep(.12,.999,sundown*.58+midnightBlend*.71);
     float day=1.-midnightBlend;
     float beach=smoothstep(-.16,.055,ray.y);
     vec3 shade=mix(vec3(.026,.044,.048),vec3(.041,.09,.124),beach);
     vec3 reflected=env*mix(vec3(.41,.54,.61),vec3(.78,.893,.97),fringe);
     reflected=mix(shade*.44,reflected,.828+.172*beach);
     if(probe10.x>=-.01){
        vec3 rel=vec3(localP.x,wp.y-probe10.w,localP.y);
        vec2 a=glassAligned10(ray.xz);
        vec4 sampled=courtImage10(vec3(a.x,ray.y,a.y),rel);
        vec3 sampleTint=mix(vec3(.48,.655,.901),vec3(.868,.958,1.),clearDay);
        vec3 ambient=sampled.rgb*sampleTint*(.074+.71*day);
        ambient+=vec3(.011,.012,.016)*day;
        reflected=mix(reflected,ambient,sampled.a*.941);
     }
     float close=smoothstep(1.17,6.75,dst);
     float depth=smoothstep(2.62,23.6,dst);
     float veil=(.271+.397*close+.246*depth)*(.36+.64*clearDay);
     float weight=mix(.067+.072*close,veil,outside);
     weight+=fringe*(.65+.23*outside)*(1.-weight);
     vec3 aqua=vec3(.738,.874,.967);
     vec3 air=reflected*(.715+.228*fringe)+vec3(.006,.016,.024);
     vec3 spec=vec3(1.,.896,.752)*sun*.547+.284*reflectedLight.directSpecular;
     vec3 clearPane=mix(vec3(.028,.047,.051),.268*env+.099*shade,.68);
     outgoingLight=mix(clearPane,air,outside)+spec;
     outgoingLight=mix(outgoingLight,mix(outgoingLight*aqua,outgoingLight*diffuseColor.rgb,.126),.341);
     diffuseColor.a=clamp(weight,.053,.963);
   }
   #include <opaque_fragment>
 `;
 function glass(base,spec){
    const {x,z,rx,rz,angle=0,low=0,high}=spec;
    if(!Number.isFinite(x+z+rx+rz+angle+low+high)||rx<=0||rz<=0||high<=low)
       throw Error('外窗建筑范围无效 '+base.name+' '+[x,z,rx,rz,angle,low,high]);
    // Identical shells recollected by the near-field pool share a material.
    const key=[x,z,rx,rz,angle,low,high].map(t=>Math.round(t*10)).join('/');
    let list=coatings.get(base);
    if(!list)coatings.set(base,list=new Map());
    if(list.has(key))return list.get(key);
    let region=records.get(key);
    if(!region){
       region={key,x,z,rx,rz,angle,low,high,id:courts.length,label:base.name||'外窗',probe:{value:new T.Vector4(-1,0,30,low+4)}};
       courts.push(region);records.set(key,region);
       if(assignments.has(key))region.probe.value.copy(assignments.get(key))
    }
    const coat=new T.MeshPhongMaterial({name:'隔热外窗 · '+region.label,
      color:base.color?.clone()||new T.Color(0xffffff),side:T.DoubleSide,
      transparent:true,opacity:1,depthWrite:false,vertexColors:!!base.vertexColors,
      shininess:117,specular:0x789399});
    coat.forceSinglePass=true;coat.userData.islandLight=true;coat.userData.glassCourt=key;
    const uniforms={windowPlan10:{value:new T.Vector4(x,z,rx,rz)},windowLevel10:{value:new T.Vector4(low,high,cos(angle),sin(angle))},
        probe10:region.probe,courtGrid10:grid,facadeView10:maps};
    coat.customProgramCacheKey=()=>'glass/facade10-03';
    coat.onBeforeCompile=sh=>{
       commonSky(sh);Object.assign(sh.uniforms,uniforms);
       sh.vertexShader=pointVertex+sh.vertexShader.replace('#include <project_vertex>',worldVertex);
       sh.fragmentShader=skyCode+functions+sh.fragmentShader.replace('#include <opaque_fragment>',coating)
    };
    list.set(key,coat);return coat
 }
 function install(columns,rows,data,placements){
    const env=modelMap('临窗环境 · 庭院与树冠',data);
    env.anisotropy=1;env.wrapS=env.wrapT=T.ClampToEdgeWrapping;
    grid.value.set(columns,rows);maps.value=env;
    for(const [key,x,z,span,y] of placements){
       const tile=new T.Vector4(x,z,span,y);
       assignments.set(key,tile);
       records.get(key)?.probe.value.copy(tile)
    }
 }
 return {courts,glass,install,get texture(){return maps.value}}
})();
