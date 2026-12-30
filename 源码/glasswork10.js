// Local-space glass for different tower footprints. The storeys are
// packed into a colour attribute so their trim, wavy reflections, blinds
// and lit rooms stay aligned between fine and distant batches.
function skyGlazing10(key,v,glass,volumes,spandrel=null){
  const atlas=skyGlazing10.coatings||(skyGlazing10.coatings=new Map());
  if(atlas.has(key))return atlas.get(key);
  const sceneDay=typeof islandTextures!=='undefined'?islandTextures:{};
  // Twin variants 4–7 do not build eastCourt(). Their last two
  // slots contain template dimensions, but no occupied footprint.
  let count10=volumes.length;
  if(typeof key==='string'&&key.startsWith('tower/')&&v>=4&&v<8)count10=Math.min(4,count10);
  while(count10>0&&volumes[count10-1].w<=0)count10--;
  const uniforms={
   ...T.UniformsUtils.clone(T.UniformsLib.fog),
   skyline10:{value:volumes},tint10:{value:new T.Color(glass)},
   solar10:typeof solar9!=='undefined'?solar9:{value:new V(-.48,.71,.39).normalize()},
   count10:{value:count10},publicPane104:{value:typeof key==='string'&&key.startsWith('tower/')?new T.Color(0xaccded):new V(-2,-2,-2)},
   // Share live values with scene.js. Never update per object or frame.
   quality10:typeof fx!=='undefined'&&fx.quality?fx.quality:{value:.5},
   moon10:typeof lunar9!=='undefined'?lunar9:{value:new V(0,.8,-.6)},
   twilight10:typeof duskMix!=='undefined'?duskMix:{value:new V(0,0,1)},
   skyDrift10:typeof skyMotion9!=='undefined'?skyMotion9:{value:new T.Vector4(1,0,0,0)},
   clock10:typeof waveTime!=='undefined'?waveTime:{value:0},
   evening10:typeof nightMix!=='undefined'?nightMix:{value:0},
   late10:typeof midnight9!=='undefined'?midnight9:{value:0},
   day10:{value:sceneDay.skyDay||null},dusk10:{value:sceneDay.skyGlow||null},
   variant10:{value:v},metal10:{value:new T.Color(spandrel??0x8ba3bb)}
  };
  const vs=`
   #include <common>
   #include <fog_pars_vertex>
   varying vec3 local10,world10,facet10,packed10;
   varying vec3 axisX10,axisZ10;
   uniform float clock10;
   #ifndef TOWER_BAY
    uniform vec4 skyline10[6];
    uniform vec3 publicPane104;
    uniform float quality10,count10;
    varying vec4 room104;
   #endif
   uniform vec4 skyDrift10;
   varying float drift10;
   void main(){
    local10=position;
    packed10=color;
    facet10=normal;
    axisX10=normalize(modelMatrix[0].xyz);
    axisZ10=normalize(modelMatrix[2].xyz);
    drift10=.0027*sin(.041*clock10)+.017*sin(skyDrift10.z*62.831853);
    #ifndef TOWER_BAY
     room104=vec4(0.);
     #if __VERSION__ >= 300
      // Twin10.glazing emits A,B,B',A' as a four-vertex indexed face.
      // Only its measured public light has this tint. Do not assume the
      // same order on a box, roof, balustrade or an encoded office bay.
      vec3 code104=color-publicPane104;
      if(quality10>.25&&dot(code104,code104)<.00004){
       vec3 rel=cameraPosition-modelMatrix[3].xyz;
       vec2 eyeXZ=vec2(dot(rel,axisX10),dot(rel,axisZ10));
       float h=step(1.5,mod(float(gl_VertexID),4.));
       room104.xy=vec2(h,h*position.y);
       // The two glazed transfer bridges have the same 5.28 m cross
       // section. A ray inside them meets the opposite flat window.
       float centreZ=.5*(skyline10[0].y+skyline10[1].y);
       bool bridge=abs(abs(position.z-centreZ)-2.64)<.015&&abs(normal.z)>.995;
       float dx=abs(eyeXZ.x);
       float corridor=dx<10.?8.42-dx:min(eyeXZ.x-24.,75.-eyeXZ.x);
       if(bridge&&corridor>0.){
        room104.z=-2.64;
        room104.w=smoothstep(0.,.7,corridor)*(1.-smoothstep(2.33,2.67,abs(eyeXZ.y-centreZ)));
       }else for(int j=0;j<6;j++){
        if(float(j)>=count10)break;
        vec4 core=skyline10[j];
        if(core.w<=0.||rel.y>core.w+2.)continue;
        vec2 a=core.xy-eyeXZ,b=core.xy-position.xz;
        float inner=core.z-.25,outer=core.z+1.48;
        float weight=1.-smoothstep(inner*inner,outer*outer,dot(a,a));
        if(weight>room104.w&&dot(b,b)<(core.z+4.65)*(core.z+4.65)){
         room104.z=core.z;room104.w=weight;
        }
       }
      }
     #endif
    #endif
    vec4 p=modelMatrix*vec4(position,1.);
    world10=p.xyz;
    vec4 mvPosition=viewMatrix*p;
    gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
   }`;
  const fs=`
   #include <common>
   #include <fog_pars_fragment>
   varying vec3 local10,world10,facet10,packed10,axisX10,axisZ10;
   varying float drift10;
   uniform float quality10,count10;
   #ifndef TOWER_BAY
    varying vec4 room104;
   #endif
   uniform vec3 moon10,twilight10;
   uniform vec4 skyline10[6];
   uniform vec3 tint10,solar10,metal10;
   uniform float evening10,late10,variant10;
   uniform sampler2D day10,dusk10;
   float shard10(vec2 c){
     vec3 h=fract(vec3(c.xyx)*vec3(.1031,.103,.0973));
     h+=dot(h,h.yzx+33.33);
     return fract((h.x+h.y)*h.z);
   }
   float bead10(float t,float width,float delta){
    return (1.-smoothstep(width-delta,width+delta,abs(fract(t+.5)-.5)))*min(1.,2.*width/delta);
   }
   // Relative luminances here are linear. scene.js handles exposure and
   // display encoding once, including for the transparent render pass.
   vec3 windowSky10(vec3 r,float rim,float skyLevel){
    float e=clamp(r.y,0.,.99999);
    float az=atan(r.z,r.x+.000001)*.159154943;
    float y=asin(e)*.318309886;
    float haze=rim*rim;
    float down=smoothstep(.01,1.,evening10);
    vec3 upper=vec3(.008,.017,.043)+vec3(.023,.033,.056)*haze;
    vec3 lower=mix(vec3(.047,.069,.082),vec3(.126,.17,.195),rim);
    if(late10<.999){
     // Match the noon and amber panorama's live cloud drift. A pure
     // day or dusk needs one lookup, deep night needs neither.
     vec3 noon=vec3(.21,.421,.71);
     if(down<.999){
      vec3 d=texture2D(day10,vec2(az+.17615+drift10,.517+y*.93)).rgb;
      noon=mix(d*vec3(.88,.99,1.085),noon,.17);
      noon=mix(noon,vec3(.735,.826,.9),.57*haze);
     }
     vec3 sunset=vec3(.184,.214,.362);
     if(down>.001){
      vec3 amber=texture2D(dusk10,vec2(az+.1529+drift10*.45,.505+y*.94)).rgb;
      vec3 blush=twilight10.x*vec3(.77,.337,.334)+twilight10.y*vec3(.39,.202,.464)
                +twilight10.z*vec3(.925,.417,.154);
      float along=clamp(.5+.5*dot(r.xz,solar10.xz),0.,1.);
      float glow=rim*(.26+.69*along);
      sunset=mix(amber*vec3(.74,.69,.78)+vec3(.035,.049,.115),blush,glow*.75);
      lower=mix(lower,vec3(.054,.056,.078)+blush*(.044+.145*glow),down);
     }
     upper=mix(mix(noon,sunset,down),upper,late10);
    }
    lower=mix(lower,vec3(.004,.009,.016)+vec3(.007,.014,.021)*rim,late10);
    return mix(lower,upper,skyLevel);
   }
   // A finite cylinder is only a low-frequency reflection proxy. Use
   // the near face, not the axis, and let the nearest tower hide the
   // ones behind it. It never writes depth or replaces a real interior.
   vec3 skylineRay10(vec3 env,vec3 pos,vec3 ray,float idx,float night,float fade){
    if(fade<=0.||abs(ray.y)>.998)return env;
    float invLen=inversesqrt(max(.0001,dot(ray.xz,ray.xz)));
    vec2 dir=ray.xz*invLen;
    float slope=ray.y*invLen;
    float nearest=1.e4,rise=0.,curve=0.,roof=0.,border=0.;
    for(int i=0;i<6;i++){
      if(float(i)>=count10)break;
      vec4 proxy=skyline10[i];
      if(proxy.w<=0.||abs(idx-float(i))<.5)continue;
      vec2 off=proxy.xy-pos.xz;
      float along=dot(off,dir);
      if(along<=proxy.z+1.85||along>=nearest+proxy.z)continue;
      float side=dir.x*off.y-dir.y*off.x;
      float edge=proxy.z-abs(side);
      if(edge<-.71)continue;
      float depth=along-sqrt(max(0.,edge*(proxy.z+abs(side))));
      float y=pos.y+depth*slope;
      if(depth>=nearest||y<=-.73||y>=proxy.w+.92)continue;
      nearest=depth;rise=y;curve=side/max(.1,proxy.z);roof=proxy.w-y;border=edge;
    }
    if(nearest>9000.)return env;
    float coverage=smoothstep(-.71,.7,border)*smoothstep(-.73,.78,rise)*smoothstep(-.92,.72,roof);
    vec3 facade=mix(vec3(.046,.101,.147),vec3(.004,.009,.018),night);
    facade+=env*(.109+.35*curve*curve)+metal10*(.042-.034*night);
    if(quality10>.75){
     float storey=.5+.5*cos(rise*1.672);
     float light=shard10(vec2(floor(rise*.266),floor(curve*4.)));
     facade+=(1.-smoothstep(40.,118.,nearest))*(storey*storey*vec3(.042,.051,.06)*(1.-night)
        +vec3(.142,.087,.043)*night*step(.708,light)*(.97-.69*storey));
    }
    return mix(env,facade,coverage*fade*.798);
   }
   void main(){
    vec3 pos=local10;
    vec3 eye=cameraPosition-world10;
    float dist10=length(eye);
    vec3 V10=eye/max(dist10,.0001);
    float night=clamp(max(evening10*.82,late10),0.,1.);
    float near10=(1.-smoothstep(79.,130.+212.*quality10,dist10))*smoothstep(.03,.85,quality10);
    vec3 n=normalize(facet10);
    vec2 panel;
    float idx=-1.;
    #ifdef TOWER_BAY
     idx=floor(packed10.z*8.);
     vec4 self10=skyline10[0];
     if(idx>0.5)self10=skyline10[1];
     if(idx>1.5)self10=skyline10[2];
     if(idx>2.5)self10=skyline10[3];
     if(idx>3.5)self10=skyline10[4];
     if(idx>4.5)self10=skyline10[5];
     vec2 radial=normalize(pos.xz-self10.xy+vec2(.00001,0.));
     n*=dot(n.xz,radial)<0.?-1.:1.;
     // Respect the modelled facets and the pitch of sloped upper lights.
     n.xz=mix(n.xz,radial,.075);
     n=normalize(n);
     float spin=atan(radial.y,radial.x)*.159154943;
     panel=vec2(spin*(idx==2.?30.:40.),(pos.y-192.*packed10.x)/max(.8,12.*packed10.y));
    #else
     panel=vec2(dot(pos.xz,vec2(n.z,-n.x))*.56,pos.y*.27);
    #endif
    vec2 delta=max(vec2(.0001),fwidth(panel)*.55);
    vec2 grid=fract(panel);
    float falloff=1.-smoothstep(.131,.554,max(delta.x,delta.y));
    float detail10=near10*falloff;
    #ifdef TOWER_BAY
     vec2 cell=vec2(floor(panel.x),floor(.266*(192.*packed10.x+floor(panel.y)*12.*packed10.y)+.53));
     vec2 seed=vec2(cell.x,idx*117.+variant10*17.);
     float roll=shard10(seed+vec2(0.,8.));
     float bow=(.0028*sin(grid.x*6.283185)+.005*(roll-.5))*detail10;
     n=normalize(n+vec3(n.z*bow,.0034*(grid.y-.5)*detail10,-n.x*bow));
    #else
     // No synthetic window borders on a through-view pane. The actual
     // profile, jambs, and bridge beams already supply its perimeter.
     vec2 curve=.0016*sin(panel*6.283185)*detail10;
     n=normalize(n+vec3(n.z*curve.x,curve.y,-n.x*curve.x));
    #endif
    vec3 N=normalize(axisX10*n.x+vec3(0.,n.y,0.)+axisZ10*n.z);
    vec3 reflected=reflect(-V10,N);
    float mu=clamp(abs(dot(V10,N)),0.,1.);
    float q10=1.-mu;
    float grazing=q10*q10*q10;
    float fresnel=.041+.959*grazing*q10*q10;
    float rim=exp(-4.83*abs(reflected.y));
    float skyLevel=smoothstep(-.087,.042,reflected.y+.00074*max(0.,pos.y));
    vec3 env=windowSky10(reflected,rim,skyLevel);
    vec3 ray=vec3(dot(reflected,axisX10),reflected.y,dot(reflected,axisZ10));

    float sunH=max(0.,dot(reflected,solar10));
    float gleam=pow(sunH,206.)*.33+pow(sunH,27.)*.106;
    float sunVis=smoothstep(-.071,.044,solar10.y)*(1.-late10);
    env+=sunVis*mix(vec3(1.,.96,.864),vec3(1.,.58,.275),evening10)*gleam;
    if(late10>.01)env+=vec3(.122,.172,.226)*late10*pow(max(0.,dot(reflected,moon10)),177.);
    #ifdef TOWER_BAY
     env=skylineRay10(env,pos,ray,idx,night,near10);
    #else
     float inner=detail10*room104.w;
     if(inner>.001){
       // Reconstruct head and sill from the existing four corners.
       // Twin10's warm cove sits .293 m below the opposite transom.
       // Approximate its reflected elevation along the cylinder chord.
       float head=room104.y/max(.0001,room104.x);
       float sill=(pos.y-room104.y)/max(.0001,1.-room104.x);
       float span=head-sill;
       float credible=smoothstep(2.01,2.51,span)*(1.-smoothstep(7.92,8.24,span));
       bool bridge=room104.z<0.;
       float travel=bridge?5.28/max(.067,abs(ray.z)):2.*room104.z*mu/max(.38,dot(ray.xz,ray.xz));
       float y=pos.y+ray.y*travel;
       float light=1.-smoothstep(.042,.263,abs(y-head+(bridge?.223:.293)));
       if(bridge){
        float hitX=pos.x+travel*ray.x;
        float width=abs(pos.x)<9.?7.94-abs(hitX):min(hitX-24.7,74.58-hitX);
        light*=smoothstep(-.32,.31,width);
       }
       float soffit=smoothstep(head-.45,head+.6,y);
       float plinth=1.-smoothstep(sill-.58,sill+.33,y);
       vec3 indoor=env*(.9-.64*soffit-.44*plinth);
       indoor+=vec3(.118,.088,.052)*(.068+.64*soffit+.3*plinth)*(1.-.62*night);
       indoor+=vec3(.766,.407,.161)*light*(.165+.89*night)*smoothstep(.14,.48,mu);
       env=mix(env,indoor,inner*credible);
     }else env=skylineRay10(env,pos,ray,idx,night,near10*(1.-smoothstep(37.,82.,dist10)));
    #endif

    #ifdef TOWER_BAY
     float high=smoothstep(.01,1.,pos.y*.009);
     float room=shard10(cell+vec2(11.*idx+29.,.21));
     float group10=shard10(vec2(floor(cell.x*.3333)+idx*17.,cell.y+.25));
     float line=bead10(panel.x,.012,delta.x);
     float bolt=bead10(panel.y,.013,delta.y);
     float seam=bead10(panel.y-.055,.055,delta.y);
     float inside=smoothstep(.10,.17,grid.y)*(1.-smoothstep(.89,.971,grid.y));
     float luma=dot(env,vec3(.234,.64,.126));
     vec3 medium=tint10*.80+vec3(.023,.036,.044);
     vec3 backing=medium*(.385+.29*high+.211*roll+.27*luma);
     float edgeShade=smoothstep(.0,.163,min(grid.x,1.-grid.x));
     float drawDown=.514+.54*group10;
     float blind=smoothstep(drawDown-.042,drawDown+.04,grid.y);
     vec3 lamps=mix(vec3(.356,.465,.549),vec3(.868,.568,.302),shard10(cell.yx+.35));
     #ifdef DISTRICT_COATING
      lamps=mix(lamps,metal10*.592+vec3(.21,.152,.094),.205);
     #endif
     float reflectance=.243+.64*fresnel+.086*high;
     float lit=smoothstep(.534,.864,group10*.56+.44*room);
     float layer=0.;
     if(detail10>.0){
       // A recessed blind and shadow return behind the pane. Only the
       // opaque shell carries this pattern, never an occupied floor.
       float slope=clamp(V10.y/max(.3,mu),-1.9,1.9);
       float wall=clamp(grid.y-.19*slope,0.,1.);
       vec2 lateral=vec2(dot(V10,axisX10),dot(V10,axisZ10));
       float reveal=grid.x+.31*dot(lateral,vec2(n.z,-n.x))/max(.25,mu);
       float returnShade=1.-smoothstep(.427,.574,abs(reveal-.5));
       edgeShade*=mix(1.,returnShade,detail10);
       float soffit=smoothstep(.76,.92,wall);
       float slat=.5+.5*cos((grid.y-.016*slope)*93.);
       layer=(.13*blind*(.73+.27*slat*(1.-smoothstep(.009,.037,delta.y)))+.069*soffit)*detail10;
       backing*=1.-detail10*(.307*(1.-edgeShade)+.168*soffit);
     }
     backing=(backing*(.84+.21*inside-.064*room)+medium*layer)*(1.-.91*night);
     float windowLight=inside*lit*(.36+.63*edgeShade-.144*blind+.28*layer);
     float luminous=mix(.134,windowLight,falloff)*night*(.875-.156*late10);
     backing=mix(backing,lamps,luminous);
     vec3 finish=mix(backing,env,reflectance);
     vec3 spandrel=mix(medium*.32*(1.-night*.88),env,.192+.47*fresnel);
     finish=mix(finish,spandrel,seam*.842);
     vec3 metal=mix(vec3(.475,.59,.677),vec3(.028,.043,.067),night);
     #ifdef DISTRICT_COATING
      metal=mix(metal10,env,.28)*(.813-.735*night);
      // Ocean fins, a stainless diagrid, a champagne-coloured fluted
      // wall, a ceramic checkerboard and the theatre's red reveals.
      float z10=.25*panel.x,span10=.064*pos.y;
      float aa10=max(.0008,.55*fwidth(z10)+.49*fwidth(span10));
      float fin10=0.;
      if(variant10<.5)fin10=bead10(z10-.034*pos.y*(idx<.5?-1.:1.),.038,aa10);
      else if(variant10<1.5)fin10=.41*bead10(z10,.026,aa10);
      else if(variant10<2.5)fin10=max(bead10(z10+span10,.042,aa10),bead10(z10-span10,.042,aa10));
      else if(variant10<3.5)fin10=max(bead10(z10,.067,aa10),bead10(z10*.5-.25,.046,aa10));
      else if(variant10<4.5)fin10=bead10(z10*.50+.248*sin(span10*2.18),.046,aa10);
      else if(variant10<5.5)fin10=bead10(.083*pos.y+.10*cos(panel.x*.629),.071,aa10);
      else if(variant10<6.5)fin10=bead10(z10+.25*floor(pos.y*.134),.067,aa10);
      else if(variant10<7.5)fin10=max(bead10(z10+.067*pos.y,.062,aa10),.67*bead10(z10,.04,aa10));
      else if(variant10<8.5)fin10=bead10(.092*pos.y,.073,aa10);
      else if(variant10<9.5)fin10=bead10(z10-.191*sin(pos.y*.187),.037,aa10);
      else if(variant10<10.5)fin10=bead10(z10*.5,.044,aa10);
      else fin10=max(bead10(z10,.046,aa10),bead10(.061*pos.y,.057,aa10));
      finish=mix(finish,metal+metal10*(.128-.103*night),fin10*.924);
     #endif
     // A narrow shadow gasket sits behind the trim. It fades before
     // subpixel widths begin to shimmer along distant verticals.
     float seal=(bead10(panel.x,.024,delta.x)-line)*detail10;
     finish*=1.-.28*max(0.,seal);
     float cap=max(line*.91,bolt*.68);
     finish=mix(finish,metal,cap);
     gl_FragColor=vec4(finish,1.);
    #else
     // The second air interface returns the portion transmitted twice
     // through the first one. Bound the grazing response so that real
     // activity remains legible through more than one bridge window.
     float rear=.79*fresnel*(1.-fresnel)*(1.-fresnel);
     float pair10=fresnel+rear;
     float coat=pair10/(1.+.642*pair10*pair10);
     float absorption=.047+.044*q10+.026*night;
     float opacity=coat+(1.-coat)*absorption;
     vec3 medium=mix(vec3(.055,.091,.104),tint10,.19);
     medium*=1.-.816*night;
     vec3 glassLight=mix(medium,env,coat/max(opacity,.001));
     gl_FragColor=vec4(glassLight,opacity);
    #endif
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
   }`;
  function coat(transparent){
   const mat=new T.ShaderMaterial({name:transparent?'通透视窗':'隔热幕墙',
    uniforms,defines:transparent?{}:spandrel==null?{TOWER_BAY:1}:{TOWER_BAY:1,DISTRICT_COATING:1},vertexColors:true,fog:true,side:T.DoubleSide,
    transparent,depthWrite:!transparent,vertexShader:vs,fragmentShader:fs,extensions:{derivatives:true}});
   mat.forceSinglePass=true;mat.userData.islandLight=true;
   return mat
  }
  // Do not let the district's warm diffuse-light pass turn the silver
  // edge caps yellow. This metal still receives the actual scene lighting.
  const metal=new T.MeshStandardMaterial({name:'冷轧蓝银',side:T.DoubleSide,vertexColors:true,roughness:.36,metalness:.18});
  metal.userData.islandLight=true;
  const result={bay:coat(false),clear:coat(true),metal};atlas.set(key,result);return result
 }
function glazingBay10(index,y,pitch){
  return new T.Color().setRGB(y/192,pitch/12,(index+.25)/8)
}
