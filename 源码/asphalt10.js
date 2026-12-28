// All distances are metres. The existing 512 texel mip chain contains
// octave bands up to 256 cycles. At 0.526 repeats/m the fine aggregate is
// about 7.4 mm across. Do not use a boulder albedo or a screen-space hash.
const Asphalt10=(()=>{
 'use strict';
 const code=`
 uniform sampler2D asphaltField10;
 vec3 blacktop10(vec2 p){
    vec2 area=fwidth(p);
    float size=max(area.x,area.y);
    vec3 fine=texture2D(asphaltField10,p*.526).rgb-.5;
    vec3 bed=texture2D(asphaltField10,mat2(.0221,-.0113,.0113,.0221)*p).rgb-.5;
    float grainFade=1.-smoothstep(.003,.025,size);
    float stainFade=1.-smoothstep(.031,.287,size);
    float slabFade=1.-smoothstep(.53,2.94,size);
    float binder=bed.r*.124+bed.g*.092*stainFade;
    float sand=(fine.b*.43+fine.g*.203)*grainFade;
    return vec3(1.+binder*slabFade+sand+fine.r*.068*stainFade,grainFade*fine.gb);
 }
 float tire10(float offset,float axle){
    float d=abs(abs(offset)-axle);
    float smear=max(.018,fwidth(offset));
    float tyre=1.-smoothstep(.078,.226+smear,d);
    float shoulder=1.-smoothstep(.133,.511+smear,d);
    return (tyre*.053+shoulder*.034)*(1.-smoothstep(.124,.593,smear));
 }
 `;
 function attach(sh){
   sh.uniforms.asphaltField10={value:lut};sh.fragmentShader=code+sh.fragmentShader
 }
 function material(name,guide=false){
   const m=new T.MeshPhongMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide,
      shininess:14,specular:0x161a1b});
   m.name=name;m.userData.islandLight=true;
   m.customProgramCacheKey=()=>guide?'wear10/guide/3':'wear10/matte/3';
   m.onBeforeCompile=sh=>{
      attach(sh);
      const p='varying vec2 pavedXZ10;\n'+(guide?'varying vec2 course10;\n':'');
      sh.vertexShader=p+(guide?'attribute vec2 roadGuide10;\n':'')+
         sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
            pavedXZ10=position.xz;
            ${guide?'course10=roadGuide10;':''}`);
      sh.fragmentShader=p+sh.fragmentShader
         .replace('#include <color_fragment>',`#include <color_fragment>
           vec3 pavement10=blacktop10(pavedXZ10);
           float dull10=${guide?'tire10(abs(course10.x)-course10.y,1.072)':'0.'};
           diffuseColor.rgb*=vec3(1.024,1.,.937)*(pavement10.r-dull10);
         `)
         .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
           normal=normalize(normal+mat3(viewMatrix)*vec3(pavement10.g,0.,pavement10.b)*.063);
         `)
   };
   return m
 }
 // R8 builds one indexed face stream per material. The tyre guide uses
 // the same four transverse offsets as each strip, not a global X/Z grid.
 function bind(group,material,guide){
    const o=group.children.find(q=>q.material===material);
    if(!o||o.geometry.attributes.position.count*2!==guide.length)
       throw Error('路面横断面和车辙坐标不一致');
    o.geometry.setAttribute('roadGuide10',new T.Float32BufferAttribute(guide,2))
 }
 return {attach,material,bind}
})();
