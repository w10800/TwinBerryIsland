// Local-space glass for different tower footprints. The storeys are
// packed into a colour attribute so their trim, wavy reflections, blinds
// and lit rooms stay aligned between fine and distant batches.
function skyGlazing10(key,v,glass,volumes,spandrel=null){
  const atlas=skyGlazing10.coatings||(skyGlazing10.coatings=new Map());
  if(atlas.has(key))return atlas.get(key);
  const sceneDay=typeof islandTextures!=='undefined'?islandTextures:{};
  const uniforms={
   ...T.UniformsUtils.clone(T.UniformsLib.fog),
   skyline10:{value:volumes},tint10:{value:new T.Color(glass)},
   solar10:typeof solar9!=='undefined'?solar9:{value:new V(-.48,.71,.39).normalize()},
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
   void main(){
    local10=position;
    packed10=color;
    facet10=normal;
    axisX10=modelMatrix[0].xyz;
    axisZ10=modelMatrix[2].xyz;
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
   void main(){
    vec3 pos=local10;
    vec3 V10=normalize(cameraPosition-world10);
    float night=clamp(max(evening10*.82,late10),0.,1.);
    float dist10=length(cameraPosition-world10);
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
     vec2 radial=normalize(pos.xz-self10.xy);
     n*=dot(n.xz,radial)<0.?-1.:1.;
     n.xz=mix(n.xz,radial,.31);
     n=normalize(n);
     float spin=atan(radial.y,radial.x)/6.283185307;
     panel=vec2(spin*(idx==2.?30.:40.),(pos.y-192.*packed10.x)/max(.8,12.*packed10.y));
    #else
     panel=vec2(dot(pos.xz,vec2(n.z,-n.x))*.56,pos.y*.27);
    #endif
    vec2 delta=max(vec2(.0001),fwidth(panel)*.55);
    // Keep each interior a single room even when a row is a taller
    // service floor. The far shell encodes the same metre-scale pitch.
    vec2 cell=vec2(floor(panel.x),floor(.266*(192.*packed10.x+floor(panel.y)*12.*packed10.y)+.53));
    vec2 grid=fract(panel);
    float high=smoothstep(.01,1.,pos.y*.009);
    vec2 seed=vec2(cell.x,idx*117.+variant10*17.);
    float roll=shard10(seed+vec2(0.,8.));
    float bow=sin(grid.x*6.283185)*.0026+.009*(roll-.5);
    n=normalize(n+vec3(n.z*bow,.004*(grid.y-.5),-n.x*bow));
    vec3 N=normalize(axisX10*n.x+vec3(0.,n.y,0.)+axisZ10*n.z);
    vec3 reflected=reflect(-V10,N);
    float grazing=pow(clamp(1.-abs(dot(V10,N)),0.,1.),3.);
    float az=atan(reflected.z,reflected.x)/6.283185307;
    float el=asin(clamp(abs(reflected.y),.0,.9999))/3.14159265;
    vec3 noon=texture2D(day10,vec2(az+.17615,.517+el*.93)).rgb;
    vec3 dusk=texture2D(dusk10,vec2(az+.1529,.505+el*.94)).rgb;
    float cloud=dot(noon,vec3(.23,.57,.2));
    float silver=smoothstep(.12,.81,cloud);
    float rim=exp(-abs(reflected.y)*4.8);
    vec3 sky=mix(vec3(.027,.164,.417),vec3(.54,.751,.968),.56*silver+.424*rim);
    sky+=vec3(.037,.054,.072)*noon;
    vec3 horizon=mix(vec3(.15,.276,.424),vec3(.022,.071,.177),smoothstep(.0,.64,-reflected.y));
    float skyline=sin(az*104.)*.044+.025*cos(az*38.)+.042*sin(az*17.+1.);
    sky=mix(horizon,sky,smoothstep(skyline-.19,skyline+.077,reflected.y+.00132*pos.y));
    vec3 duskBlue=vec3(.045,.083,.174)+vec3(.15,.167,.243)*dusk;
    vec3 nightSky=mix(duskBlue,vec3(.009,.027,.078)+rim*vec3(.039,.069,.13),late10);
    vec3 env=mix(sky,nightSky,night);
    #ifdef TOWER_BAY
     // Reflection proxies follow the neighbouring towers' actual positions,
     // heights and widths. The same code works after a lot is rotated.
     vec2 rd=vec2(dot(reflected,axisX10),dot(reflected,axisZ10));
     float mag=max(.001,dot(rd,rd));
     for(int i=0;i<4;i++){
      vec4 proxy=skyline10[i];
      if(proxy.w>0.&&abs(idx-float(i))>.1){
       vec2 offset=proxy.xy-pos.xz;
       float along=dot(offset,rd)/mag;
       vec2 lateral=offset-along*rd;
       float reach=proxy.z-length(lateral);
       float height=pos.y+along*reflected.y;
       float hit=smoothstep(-.54,.54,reach)*smoothstep(-.33,.33,along)*smoothstep(-.5,.5,height)*(1.-smoothstep(proxy.w-.76,proxy.w+.76,height));
       float bands=pow(.5+.5*cos(1.68*height),10.)*.043;
       env=mix(env,vec3(.028,.093,.211)*(.97-.68*night)+bands*vec3(.53,.79,1.),hit*.47);
      }
     }
    #endif
    float sunH=max(0.,dot(reflected,solar10));
    float gleam=pow(sunH,190.)*.37+pow(sunH,22.)*.16;
    env+=(1.-night)*vec3(1.,.97,.884)*gleam;
    vec3 finish=mix(tint10*(.73+.38*high),env,.642+.237*grazing);
    finish=mix(finish,env,night*.768);
    finish*=.91+.137*roll;
    #ifdef TOWER_BAY
     float line=bead10(panel.x,.013,delta.x);
     float bolt=bead10(panel.y,.014,delta.y);
     float seam=bead10(panel.y-.053,.042,delta.y);
     float inside=smoothstep(.105,.16,grid.y)*(1.-smoothstep(.89,.97,grid.y));
     float room=shard10(cell+vec2(11.*idx+29.,.21));
     float lit=step(.736,room)*inside;
     float blinds=1.-.32*smoothstep(.69,.74,grid.y);
     vec3 lamps=mix(vec3(.339,.489,.724),vec3(.911,.572,.292),shard10(cell.yx+.35));
     float falloff=1.-smoothstep(.45,1.47,max(delta.x,delta.y));
     finish*=1.-(.064+.091*room)*inside;
     float vertical=pow(max(.0,.5+.5*cos(panel.x*1.5707963)),9.);
     finish+=vec3(.038,.054,.067)*vertical*(1.-night*.79)*(1.-smoothstep(470.,1230.,dist10));
     #ifdef DISTRICT_COATING
      // Coloured interlayers are kept on the opaque office floors only.
      // The public galleries still have clear, low-reflectance windows.
      float towerSilver=dot(env,vec3(.227,.667,.106));
      float backPaint=.286+.544*high+.227*roll;
      vec3 plateTint=tint10*(backPaint+.434*towerSilver)+.133*env;
      float reveal10=.23+.41*grazing;
      finish=mix(plateTint,env,reveal10)*(.84+.21*inside-.072*room);
      finish=mix(finish,env,night*.768);
      lamps=mix(lamps,metal10*.692+vec3(.24,.163,.117),.241);
     #endif
     finish=mix(finish,lamps,(.024+night*.795)*lit*blinds*(.36+.64*falloff));
     finish=mix(finish,vec3(.014,.059,.142),seam*.66);
     vec3 metal=mix(vec3(.51,.665,.801),vec3(.089,.139,.226),night);
     #ifdef DISTRICT_COATING
      metal=mix(metal10,env,.28)*(.84-.67*night);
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
      finish=mix(finish,metal+metal10*(.14+.126*night),fin10*.924);
     #endif
     finish=mix(finish,metal,max(line*.91,bolt*.68));
     finish+=vec3(.041,.069,.103)*grazing;
     gl_FragColor=vec4(finish,1.);
    #else
     // On the public floors retain real sightlines from the interior.
     gl_FragColor=vec4(env+vec3(.038,.064,.096),.115+.258*grazing+.052*(1.-night));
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
