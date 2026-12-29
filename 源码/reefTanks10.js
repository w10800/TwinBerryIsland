// A single small pigment sheet for the museum. The lobby, displays and
// shell trims use different aggregate sizes and colours. No square block
// joins or mortar are repeated across the hall or along the sea passage.
function ReefFinish10(){
 if(ReefFinish10.value)return ReefFinish10.value;
 const side=256,data=new Uint8Array(4*side*side);
 let seed=74891;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const palette=[[65,92,98],[180,166,149],[151,162,147],[217,216,193],[81,112,116],[86,99,88],
   [184,144,96],[58,105,123],[209,196,166],[144,114,91],[182,191,172]];
 for(let i=0;i<data.length;i+=4){
    const lum=118+22*rand();
    data[i]=lum+.3;data[i+1]=lum;data[i+2]=lum-2.9;data[i+3]=0
 }
 for(let j=0;j<1492;j++){
    const x=rand()*side,y=rand()*side,a=TAU*rand(),c=cos(a),s=sin(a);
    const rx=.489+3.38*rand()**2,ry=rx*(.327+.534*rand());
    const angle=rand()*TAU,shade=palette[Math.floor(rand()*palette.length)];
    const range=Math.ceil(rx*1.28);
    for(let h=-range;h<=range;h++)for(let k=-range;k<=range;k++){
       const dx=Math.floor(x)+k+.5-x,dy=Math.floor(y)+h+.5-y;
       const u=(dx*c+dy*s)/rx,v=(dx*s-dy*c)/ry,phi=Math.atan2(v,u);
       const edge=1.-u*u-v*v+.187*cos(phi*3+a)+.132*cos(phi*5+angle);
       if(edge<=0)continue;
       const f=min(1,edge*3.318);
       const index=4*((Math.floor(x)+k&255)+(Math.floor(y)+h&255)*side);
       for(let n=0;n<3;n++)data[index+n]=Math.round(data[index+n]+(shade[n]+9*u-data[index+n])*f);
       data[index+3]=Math.round(255*f)
    }
 }
 const sheet=new T.DataTexture(data,side,side,T.RGBAFormat);
 sheet.name='澜心 · 贝砂和釉陶碎片';
 sheet.generateMipmaps=true;sheet.minFilter=T.LinearMipmapLinearFilter;sheet.magFilter=T.LinearFilter;
 sheet.wrapS=sheet.wrapT=T.RepeatWrapping;sheet.needsUpdate=true;
 function mix(name,slot,gloss,highlight,repeat){
    const mat=R8.phong(name,0xffffff,gloss,highlight,{vertexColors:true});
    const control={value:new T.Vector2(slot,repeat)};
    mat.customProgramCacheKey=()=> 'reef-satin-10';
    mat.onBeforeCompile=sh=>{
       sh.uniforms.chipFieldRT={value:sheet};
       sh.uniforms.detailRT=control;
       const vars='varying vec3 inlayRT,axisRT;\n';
       sh.vertexShader=vars+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        inlayRT=position;axisRT=normal;`);
       sh.fragmentShader=vars+'uniform sampler2D chipFieldRT; uniform vec2 detailRT;\n'+sh.fragmentShader
       .replace('#include <color_fragment>',`#include <color_fragment>
          vec3 nRT=abs(axisRT);
          vec2 qRT=nRT.y>.554?inlayRT.xz:nRT.x>nRT.z?inlayRT.zy:inlayRT.xy;
          vec2 tileRT=qRT*detailRT.y;
          vec4 chipRT=texture2D(chipFieldRT,tileRT);
          vec4 fineRT=texture2D(chipFieldRT,mat2(.827,.562,-.562,.827)*tileRT*2.175);
          vec3 stoneRT=chipRT.rgb*1.437+fineRT.rgb*.565;
          float bandRT=abs(detailRT.x-1.);
          vec3 bodyRT=diffuseColor.rgb*mix(vec3(1.),stoneRT,.635+.192*bandRT);
          if(detailRT.x<.5){
             vec2 bRT=abs(inlayRT.xz);
             float wRT=.5+.5*cos(.461*inlayRT.x-.291*inlayRT.z);
             bodyRT*=mix(vec3(.941,.98,.978),vec3(.831,.943,.942),wRT);
             float sRT=max(bRT.x,bRT.y),tRT=min(bRT.x,bRT.y);
             float outsideRT=abs(tRT-3.04-.236*sin(.353*sRT));
             float aaRT=clamp(fwidth(tRT),.005,.092);
             float waveRT=(1.-smoothstep(.071,.071+aaRT,outsideRT))*smoothstep(3.22,5.96,sRT);
             float wireRT=(1.-smoothstep(.011,.011+aaRT,abs(outsideRT-.124)))*smoothstep(3.22,6.14,sRT);
             float thetaRT=atan(inlayRT.z,inlayRT.x+.00001),dRT=length(inlayRT.xz);
             float rRT=abs(dRT-3.132-.136*sin(thetaRT*4.));
             waveRT=max(waveRT,1.-smoothstep(.039,.043+aaRT,rRT));
             wireRT=max(wireRT,1.-smoothstep(.014,.015+aaRT,abs(rRT-.104)));
             float shellRT=abs(cos(8.*thetaRT+1.215*dRT));
             float pearlRT=smoothstep(.321,.872,dRT)*(1.-smoothstep(1.872,2.54,dRT));
             waveRT=max(waveRT,pearlRT*smoothstep(.846,.964,shellRT));
             bodyRT=mix(bodyRT,vec3(.047,.178,.208)*stoneRT,waveRT);
             bodyRT=mix(bodyRT,vec3(.722,.479,.244),wireRT);
          }else if(detailRT.x>1.5){
             bodyRT=mix(bodyRT,diffuseColor.rgb*vec3(.807,.927,.972),.651);
             bodyRT+=vec3(.036,.072,.091)*smoothstep(.77,.934,chipRT.a);
          }else{
             bodyRT*=vec3(1.037,.981,.9);
             bodyRT=mix(bodyRT,vec3(.173,.314,.323),.227*chipRT.a);
          }
          diffuseColor.rgb=bodyRT;`)
       .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
          normal=normalize(normal+vec3(chipRT.g-.493,fineRT.b-.483,.0)*.043);
       `)
    };
    return mat
 }
 const floor=mix('澜心 · 贝砂水磨石',0,47,0x454e51,.87),
       counter=mix('澜心 · 珍珠白台面',1,78,0x615850,1.187),
       fascia=mix('澜心 · 海雾釉瓷',2,73,0x596d72,.537);
 return ReefFinish10.value={sheet,floor,counter,fascia}
}

// 澜心海洋馆 | The glass, landforms and collision stay in building-local metres.
// The host owns the scene, the three R8 batches and the four-way entrance floor.
function ReefTanks10(ctx){
 'use strict';
 const {m,fine,group,at,box}=ctx,{brushed,plain,ipe,lerp:L,smooth:S,hash}=R8;
 const wings=[-1,1],radius=4.6,spring=1.84,crown=6.44,level=11.91;
 const shell=0x122c3c,petrol=0x144d5e,bronze=0xd0a369,nickel=0x99bac1,opal=0xe5f1e8;
 const bands=[6.16,11.153,16.21,21.21,26.72,31.84],origin=at(0,0,0),views=[],actions=[];
 const dimensions={start:6,end:32,radius,spring,crown,level,half:12,top:12.2};
 const grain=typeof lut!=='undefined'?lut:null;
 const tides={value:typeof seaTiles!=='undefined'?seaTiles:grain};
 const clock=typeof waveTime!=='undefined'?waveTime:{value:0};
 const dusk=typeof nightMix!=='undefined'?nightMix:{value:0};
 // Fine contact field directly below the planted footprints. The four
 // regions share one small red-channel chart. Retain the coarse sand grid
 // for its actual bed relief rather than subdividing it for shadows.
 const sandShade=new Uint8Array(512*256);
 const silt=new T.DataTexture(sandShade,512,256,T.RedFormat);
 silt.name='澜心 · 礁脚积砂与遮蔽';
 silt.minFilter=silt.magFilter=T.LinearFilter;silt.needsUpdate=true;
 function footprint(s,side,x,z,w,d){
    const u=256*(s>0?1:0),v=128*(side>0?1:0),sx=256/26,sz=128/7.36;
    const cx=(abs(x)-6.)*sx-.5,cz=(abs(z)-4.6)*sz-.5;
    const a=w*sx,b=d*sz;
    for(let i=max(0,Math.floor(cx-a));i<=min(255,Math.ceil(cx+a));i++){
       for(let j=max(0,Math.floor(cz-b));j<=min(127,Math.ceil(cz+b));j++){
          const r=((i-cx)/a)**2+((j-cz)/b)**2;
          if(r>=1)continue;
          const k=(j+v)*512+i+u;
          sandShade[k]=max(sandShade[k],Math.round(255*(1-r)*(1-r)*(1+1.3*r)))
       }
    }
 }
 const uniforms={rtSilt:{value:silt},rtTime:clock,rtDusk:dusk,rtTile:tides,rtGrain:{value:grain},rtBase:{value:origin},rtChip:{value:ReefFinish10().sheet},
   rtLime:{value:typeof boulders==='undefined'?grain:boulders.paint.crag||grain}};
 const header=`
   uniform float rtTime,rtDusk;
   uniform sampler2D rtTile,rtGrain;
   uniform vec3 rtBase;
   varying vec3 aquariumP,aquariumN,aquariumC;
 `;
 const vertex=header+`
   void main(){
     aquariumP=position;aquariumN=normal;aquariumC=color;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`;
 // Local-space optical path from a dry eye to a submerged point. The
 // barrel is cylindrical above the spring and vertical at the plinth.
 // The refracted virtual depth is bounded so that bodies stay in water
 // and side views of the building and the animal cameras remain untouched.
 const lensCode=`
   // Distance through the basin alone, leaving out the dry passage.
   float wetSpan(vec3 e, vec3 p){
     vec3 d=p-e;
     vec2 q=e.zy-vec2(.0,1.84),a=d.zy;
     float R=length(vec2(q.x,max(.0,q.y)));
     float L=length(d);
     if(R>=4.6)return min(L,13.);
     float A=max(.0001,dot(a,a)),B=dot(q,a);
     float t=(-B+sqrt(max(.0,B*B+A*(21.16-dot(q,q)))))/A;
     if(q.y+t*a.y<0.)t=(4.6-sign(a.x)*q.x)/max(.0001,abs(a.x));
     return L*(1.-clamp(t,0.,1.));
   }

   vec3 aquariumImage(vec3 p,vec3 e){
     vec3 d=p-e;
     vec2 o=e.zy-vec2(0.,1.84);
     float originD=length(vec2(o.x,max(o.y,0.)));
     if(originD>4.51||e.y<-.2||abs(e.x)>44.||p.x*e.x< -6.)return p;
     vec2 a=d.zy;
     float A=max(dot(a,a),.0001),B=dot(o,a);
     float t=(-B+sqrt(max(0.,B*B+A*(21.16-dot(o,o)))))/A;
     if(o.y+t*a.y<0.)t=(4.6-sign(a.x)*o.x)/max(.0001,abs(a.x));
     t=clamp(t,0.,1.);
     vec3 w=e+d*t;
     vec3 n=vec3(0.,max(.0,w.y-1.84),w.z);
     n/=max(length(n),.001);
     float c=clamp(dot(n,d)/max(length(d),.001),.0,1.);
     float path=max(dot(p-w,n),0.);
     float virtualDepth=c/sqrt(.774+c*c);
     float support=smoothstep(6.12,7.1,abs(w.x))*(1.-smoothstep(30.96,31.86,abs(w.x)));
     float gain=support*(1.-smoothstep(4.,4.5,originD))*smoothstep(.09,.51,c);
     return p-n*(gain*min(.31,path*(1.-virtualDepth)*.354));
   }
 `;
 const wetVertex=header+ lensCode +`
   void main(){
     aquariumP=position;aquariumN=normal;aquariumC=color;
     vec3 p=aquariumImage(position,cameraPosition-rtBase);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`;
 // One continuous light field in metres. The two orthogonal walls and
 // the surface see the same volume, with no per-wall texture coordinates.
 const opticsCode=header+lensCode+`
   vec2 movingWater(vec2 p){
     vec2 t=rtTime*vec2(.006,.004);
     vec4 a=texture2D(rtTile,p*.033+t);
     vec4 b=texture2D(rtTile,mat2(.77,.638,-.638,.77)*p*.061-t.yx+(a.rg-.5)*.046);
     return (a.rg+b.rg-1.)*.52;
   }
   float ribbons(vec2 p){
     vec2 t=rtTime*vec2(.005,.008);
     vec2 swirl=texture2D(rtGrain,p*.036+t*.37).gr-.5;
     vec4 a=texture2D(rtTile,p*.043+t+swirl*.068);
     vec4 b=texture2D(rtTile,mat2(.46,-.887,.887,.46)*p*.069-t.yx+swirl*.072+(a.gr-.5)*.046);
     return max(0.,a.b*(.27+.57*b.a)+b.b*(.24+.53*a.a)-.033);
   }
   float luminanceBand(vec3 p){
     vec2 uv=p.xz+p.y*vec2(-.293,.415);
     return ribbons(uv)*(.68+.29*sin(.81*uv.x+.57*uv.y+rtTime*.46));
   }
   vec3 lagoon(float east,float h){
     vec3 deep=mix(vec3(.003,.056,.091),vec3(.002,.018,.064),east);
     vec3 mid=mix(vec3(.006,.19,.244),vec3(.003,.093,.215),east);
     vec3 bright=mix(vec3(.084,.546,.579),vec3(.032,.353,.576),east);
     return mix(mix(deep,mid,smoothstep(-.02,.72,h)),bright,smoothstep(.49,1.07,h));
   }
   vec3 scatter(vec3 lit,vec3 p,float east){
     float d=wetSpan(cameraPosition-rtBase,p);
     vec3 through=exp(-vec3(.153,.055,.036)*d);
     vec3 veil=lagoon(east,.217+.049*p.y);
     return lit*through+veil*(1.-through);
   }
 // The back glass sees several distances through the same refracted
 // ray. Shade submerged outcrops at three depths beyond the live animal
 // lane. They shift relative to one another whenever the visitor moves.
 vec3 reefDistance(vec3 colorIn,vec3 start,vec3 ray,float east,float path){
    vec3 c=colorIn;
    float range=smoothstep(.97,4.73,path);
    for(int i=0;i<3;i++){
       float layer=float(i);
       float d=25.27-7.63*layer;
       vec3 q=start+ray*d;
       vec2 loc=q.xz+q.y*vec2(.127,-.201);
       vec3 bed=texture2D(rtGrain,loc*.0073+layer*.344).rgb;
       vec3 face=texture2D(rtGrain,loc*.022+bed.gb*.036).rgb;
       vec3 coarse=texture2D(rtGrain,loc*.08+vec2(.341,.075)).rgb;
       float flank=6.01-layer*1.876+6.47*(bed.g-.46)+2.241*(face.b-.48)+1.143*(coarse.r-.49);
       flank+=1.26*sin(.275*loc.x+.243*loc.y+1.76*layer+.447*coarse.r);
       flank+=.327*cos(1.614*loc.x-.548*loc.y+2.17*face.r);
       flank+=.662*cos(.331*loc.x+.157*loc.y+2.721*bed.b);
       float shadow=1.-smoothstep(flank-.51,flank+.447,q.y);
       float relief=clamp(.35+.59*face.g+.166*coarse.b+.13*bed.r,.27,1.12);
       vec3 amber=mix(vec3(.067,.207,.206),vec3(.027,.104,.169),east);
       vec3 dark=mix(vec3(.003,.044,.067),vec3(.0027,.013,.036),east);
       vec3 mass=mix(dark,amber,relief*(.331+.272*layer));
       mass=mix(mass*.341,c*vec3(.414,.512,.631),.523);
       c=mix(c,mass,shadow*range*(.478+.213*layer));
    }
    return c;
 }
   // A direction-space field removes the hard corner where the outer
   // wall meets the waterline. Depth weighting is along the refracted
   // view ray. Light shafts move laterally at different depths.
   vec3 column(vec3 e,vec3 p,float east){
     vec3 dir=normalize(p-e);
     float path=wetSpan(e,p);
     vec3 at=p-dir*path;
     vec3 n=vec3(0.,max(.0,at.y-1.84),at.z);
     n/=max(length(n),.00001);
     float inBore=1.-smoothstep(4.35,4.61,length(vec2(e.z,max(e.y-1.84,0.))));
     vec3 travel=mix(dir,refract(dir,-n,.751),inBore*.74);
     vec3 virtualEnd=at+travel*8.73;
     vec2 q=virtualEnd.xz;
     vec2 shift=movingWater(q*.83);
     float up=smoothstep(-.18,.91,travel.y+.081*shift.y);
     float h=clamp(.132+.487*virtualEnd.y/11.91+.226*up+.036*shift.x,.0,1.);
     vec3 col=reefDistance(lagoon(east,h),at,travel,east,path);
     float beam=0.;
     for(int k=0;k<3;k++){
       float t=(float(k)+.45)/3.;
       vec3 v=at+travel*(8.45*t);
       vec2 st=v.xz+vec2(.37,.18)*v.y;
       st=mat2(.766,-.643,.643,.766)*st;
       vec2 drift=vec2(rtTime*.004,-rtTime*.002);
       float f=texture2D(rtGrain,st*vec2(.081,.029)+drift).r;
       float b=texture2D(rtGrain,st*vec2(.217,.067)-drift).g;
       beam+=pow(clamp(.79*f+.53*b-.087,.0,1.),4.)*(1.12-.51*t);
     }
     float attenuation=1.-exp(-.124*path);
     // Soft pools of light from above fall away towards the deep shelf.
     float shaft=.5+.5*cos(.626*virtualEnd.x+.375*virtualEnd.z+shift.y*1.68);
     col*=.946+.067*shaft;
     col+=vec3(.012,.043,.052)*pow(shaft,6.)*attenuation*up;
     col+=vec3(.083,.239,.256)*beam*(.12+.84*up)*attenuation;
     float crown=smoothstep(.442,.858,travel.y);
     float sun=pow(max(0.,dot(travel,normalize(vec3(.231,.978,.114)))),12.);
     col+=vec3(.092,.214,.235)*crown*(.29+ribbons(q+shift*1.149)*.563+sun*.549);
     col*=1.-.167*rtDusk;
     return col;
   }
 `;
 function effect(name,code,extra={},v=vertex){
   const mat=new T.ShaderMaterial({uniforms,vertexColors:true,side:T.DoubleSide,vertexShader:v,
     fragmentShader:opticsCode+code,forceSinglePass:true,...extra});
   mat.name='澜心 · '+name;mat.userData.islandLight=true;
   return mat
 }
 // There is one physical wall, not nested transparent boxes. The visible
 // *exit* face carries the water column. Fish and foreground reef write depth
 // before this pass and consequently never receive a screen-wide blue wash.
 // A ray crossing the dry tunnel must not tint the second water volume too.
 const water=effect('单层弧窗 · 水柱',`
   float tunnel(vec3 q){vec2 a=vec2(q.z,max(0.,q.y-1.84));return dot(a,a)-21.16;}
   // An eye outside the dry bore can be in the exterior gallery OR
   // swimming in this wing. Match tank()'s rounded X/Y/Z fillets. The
   // inset keeps the test clear of the faceted rim and its moving lid.
   bool inWaterRT(vec3 eye,float wing){
     vec3 local=vec3(abs(eye.x-wing*19.),eye.y,abs(eye.z));
     vec3 corner=max(local-vec3(11.418,8.46,8.816),vec3(0.))/vec3(1.49,3.45,3.13);
     return eye.y>.135 && tunnel(eye)>0. && dot(corner,corner)<.96*.96;
   }
   void main(){
     vec3 p=aquariumP,eye=cameraPosition-rtBase;
     float east=step(0.,p.x),wing=east*2.-1.;
     vec3 diff=eye-p;float reach=max(.001,length(diff));vec3 ray=diff/reach;
     vec3 s=step(vec3(0.),ray)*2.-1.;
     vec3 edge=vec3(wing*19.,5.955,0.)+s*vec3(12.997,5.955,11.997);
     vec3 run=max(vec3(0.),(edge-p)*s)/max(abs(ray),vec3(.00001));
     float span=min(reach,min(run.x,min(run.y,run.z)));
     vec3 entry=p+ray*span;
     // When the origin of this clipped ray lies in water, count only its
     // first exit. Test both halves of the analytic semicircular cut-out.
     float endInTunnel=tunnel(entry);
     if(tunnel(p)>.12&&endInTunnel>.05){
       vec2 q=vec2(p.z,p.y-1.84),u=ray.zy;
       float k=clamp(-dot(q,u)/max(.00001,dot(u,u)),0.,span);
       float j=clamp(-p.z/(s.z*max(.00001,abs(ray.z))),0.,span);
       if(min(tunnel(p+ray*k),tunnel(p+ray*j))<-.087)discard;
     }
     // The virtual reef continues past a short physical sight line.
     // Evaluate the same three reef layers and shafts only once. No
     // camera state survives a cut, reflection, photo or trip exit.
     bool wetEye=inWaterRT(eye,wing);
     float depthRT=6.75+6.*smoothstep(.0,19.,reach);
     vec3 farRT=wetEye?eye-ray*depthRT:p;
     vec3 waterLight=column(eye,farRT,east);
     float H=smoothstep(.0,3.1,p.y);
     if(wetEye){
       float skyRT=clamp(farRT.y/11.91,.0,1.);
       vec3 veilRT=lagoon(east,.088+.7*skyRT)*(1.-.167*rtDusk);
       vec3 extinctionRT=1.-exp(-vec3(.153,.055,.036)*reach);
       vec3 c=mix(waterLight,veilRT,.105+.238*extinctionRT);
       // Complete the ray at the first water exit. Foreground animals
       // and corals already own their depth; no dry-side RGB leaks in.
       gl_FragColor=vec4(c*(.852+.148*H),1.);
     }else{
       float outside=smoothstep(4.6,5.5,length(vec2(eye.z,max(.0,eye.y-1.84))));
       vec3 c=mix(waterLight,lagoon(east,.088+.7*p.y/11.91),.42*outside);
       gl_FragColor=vec4(c*(.671+.329*H),mix(1.,.952,outside));
     }
     #include <colorspace_fragment>
   }`,{side:T.BackSide,transparent:true,depthWrite:true,depthTest:true});
 const surface=effect('潮光 · 反射水面',`
   void main(){
     vec3 p=aquariumP,eye=cameraPosition-rtBase;
     float east=step(0.,p.x);
     vec3 dir=normalize(p-eye);
     vec3 col=column(eye,p,east);
     vec2 w=movingWater(p.xz);
     float nearTop=smoothstep(.61,.96,dir.y);
     float aboveWater=smoothstep(4.6,5.5,length(vec2(eye.z,max(eye.y-1.84,0.))));
     vec3 n=normalize(vec3(.516*w.x,1.,.516*w.y));
     float sheen=pow(abs(dot(reflect(dir,n),normalize(vec3(.19,1.,-.16)))),32.);
     col+=nearTop*vec3(.041,.142,.149)*sheen*smoothstep(10.44,11.907,p.y);
     col=mix(col,lagoon(east,.817+.142*w.x)+vec3(.214,.412,.428)*sheen,aboveWater*.531);
     gl_FragColor=vec4(col,1.);
     #include <colorspace_fragment>
   }`);
 const floorMat=effect('海纹石 · 水光投影',`
   uniform sampler2D rtChip;
   void main(){
     vec3 p=aquariumP;float x=abs(p.x),z=abs(p.z),east=step(0.,p.x);
     vec2 st=p.xz;
     vec3 grain=texture2D(rtGrain,st*.393).rgb;
     vec3 pearl=texture2D(rtChip,st*.719).rgb;
     vec3 stone=mix(vec3(.048,.134,.149),vec3(.034,.082,.128),east);
     float sheen=luminanceBand(p);
     float taper=smoothstep(.0,3.,min(x-6.,32.-x));
     float shade=1.-.502*smoothstep(3.26,4.59,z);
     float track=.5+.5*cos((x-6.)*.96663);
     vec3 col=stone*(.896+.198*grain.y)*shade*mix(vec3(1.),1.899*pearl,.718);
     col+=vec3(.058,.201,.221)*sheen*(.132+.561*taper)*(.577+.423*track);
     col+=vec3(.009,.117,.129)*pow(max(.0,1.-abs(z-3.684)*1.806),2.);
     float aa=clamp(fwidth(z),.001,.084);
     float inlay=abs(z-3.34-.101*sin(x*.729));
     float beacon=1.-smoothstep(.027,.032+aa,inlay);
     float trim=1.-smoothstep(.012,.016+aa,abs(inlay-.136));
     col=mix(col,vec3(.689,.474,.206),beacon*.916);
     col=mix(col,vec3(.369,.649,.686),trim*.759);
     col+=vec3(.018,.052,.062)*smoothstep(.56,1.,track)*taper*(.22+.66*sheen);
     gl_FragColor=vec4(col*(1.-.16*rtDusk),1.);
     #include <colorspace_fragment>
   }`);
 const bedMat=effect('白沙与玄武岩砂 · 沙脊',`
   uniform sampler2D rtSilt,rtChip;
   void main(){
     vec3 p=aquariumP;float east=step(0.,p.x);
     vec3 coarse=texture2D(rtGrain,p.xz*.115).rgb;
     vec3 grains=texture2D(rtGrain,p.xz*.951).rgb;
     float slope=sin(12.1*p.z+1.19*p.x+1.113*sin(2.06*p.x)+2.17*coarse.g);
     vec4 shellRT=texture2D(rtChip,p.xz*.747+coarse.rg*.137);
     float dust=.674+.227*coarse.r+.326*grains.b+.092*slope;
     dust*=.724+.512*shellRT.g+.236*shellRT.a;
     vec3 sand=mix(vec3(.526,.622,.398),vec3(.118,.277,.321),east);
     vec3 col=sand*dust*(.682+.373*luminanceBand(p))*aquariumC;
     col+=vec3(.057,.163,.203)*luminanceBand(p)*aquariumC;
     vec2 axisRT=vec2((abs(p.x)-6.)/26.,(abs(p.z)-4.6)/7.36);
     vec2 chart=.5*(clamp(axisRT,.004,.996)+step(vec2(.0),p.xz));
     float occlusion=texture2D(rtSilt,chart).r;
     float pocket=smoothstep(.461,.747,coarse.b+.36*grains.r);
     col*=1.-.742*occlusion;
     col=mix(col,col*vec3(.593,.796,.721),pocket*sqrt(occlusion));
     col=scatter(col,p,east);
     gl_FragColor=vec4(col*(1.-.144*rtDusk),1.);
     #include <colorspace_fragment>
   }`);
 // One light response for living tissue, laminated carbonate and basalt.
 // A vertex tag distinguishes mineral, branches, whorls, sponge and grass.
 const reefVertex=header+lensCode+`
   attribute float kindRT;
   varying float growthRT;
   void main(){
     aquariumP=position;aquariumN=normal;aquariumC=color;growthRT=kindRT;
     vec3 p=aquariumImage(position,cameraPosition-rtBase);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`;
 const livingCode=`
   uniform sampler2D rtLime;
   varying float growthRT;
   // Surface coordinates are in metres. The same smooth weighting avoids a
   // smeared vertical texture on the eroded walls and the crests.
   vec3 chalkRT(vec3 uv,vec3 weights){
     return weights.x*texture2D(rtLime,uv.zy).rgb+
            weights.y*texture2D(rtLime,uv.xz).rgb+
            weights.z*texture2D(rtLime,uv.xy).rgb;
   }
   void main(){
     vec3 p=aquariumP;
     vec3 ray=normalize(cameraPosition-rtBase-p);
     vec3 n=normalize(aquariumN);
     if(dot(n,ray)<.0)n=-n;
     vec2 f=p.xz+vec2(.313,.676)*p.y;
     vec3 basin=texture2D(rtGrain,f*.132).rgb;
     vec3 grain=texture2D(rtGrain,f*.943+basin.xy*.039).rgb;
     float east=step(0.,p.x);
     float height=smoothstep(.201,.91,p.y);
     float lamp=luminanceBand(p);
     float tissue=step(.6,growthRT),grass=step(3.6,growthRT);
     vec3 dye=aquariumC;
     vec3 light=normalize(vec3(-.293,.866,.513));
     if(tissue<.5){
        vec3 wt=n*n;wt*=wt;wt/=max(.0001,wt.x+wt.y+wt.z);
        vec3 lime=chalkRT(p*vec3(.93,1.42,.93)+.052*basin.gbr,wt);
        float salt=dot(lime,vec3(.935,1.976,.679));
        float bedding=sin(p.y*15.24+p.x*3.133+p.z*1.398+5.24*basin.r+2.016*grain.b);
        float seam=smoothstep(.611,.981,bedding)*smoothstep(.171,.767,basin.g);
        float pore=smoothstep(.677,.827,grain.g+.321*(lime.g-.193));
        float relief=clamp(.566+1.16*salt+.229*(grain.r-.5),.433,1.775);
        n=normalize(n+.226*(grain.gbr-.5)+.327*(lime.brg-lime.ggg)+vec3(.0,.16*seam,.0));
        vec3 moss=mix(vec3(.093,.213,.116),vec3(.04,.156,.157),east);
        float growth=smoothstep(.36,.83,basin.g+.303*grain.r+.157*n.y);
        dye=mix(dye,moss*(.614+.513*grain.b),growth*.478);
        dye*=relief*(1.-.351*seam)*(1.-.376*pore);
     }else{
        // Fine calices on the lit surface, pale lips on growth margins.
        // Taper them out before they become subpixel moire.
        vec2 uv=(p.xy+vec2(.457,-.73)*p.z)*97.+.937*(grain.gb-.5);
        float lod=1.-smoothstep(.45,1.45,max(length(dFdx(uv)),length(dFdy(uv))));
        uv.x+=.5*mod(floor(uv.y),2.);
        vec2 uv1=fract(uv)-.5;
        uv1+=vec2(.317,.286)*(grain.bg-.5);
        float r=length(uv1);
        float polyps=1.-smoothstep(.021,.103,abs(r-.297));
        float cups=1.-smoothstep(.023,.217,r);
        float lip=smoothstep(.57,.86,grain.b+.059*basin.g);
        float ripple=.104*sin(177.*p.y+15.641*basin.b+5.22*basin.g);
        float variation=(1.-grass)*((polyps-cups)*lod*.218+ripple*(.244+.281*growthRT));
        dye*=.938+variation+.37*(grain.g-.428);
        dye+=vec3(.052,.042,.019)*lip;
        // Plate margins grow in folded terraces. On the sponge necks
        // break up the chalky skin with deeper, soft-edged pores.
        float shelves=1.-smoothstep(.13,.4,abs(growthRT-2.));
        float cupsRT=1.-smoothstep(.13,.4,abs(growthRT-3.));
        float rippleRT=sin(123.*p.y+8.3*basin.r+9.7*grain.r);
        float sponge=smoothstep(.692,.881,grain.g+.196*grain.b);
        dye*=1.+shelves*.091*rippleRT-.221*cupsRT*sponge;
        n=normalize(n+(grain-.5)*(.112+.171*cupsRT));
     }
     float sun=max(0.,dot(light,n));
     float wrap=max(0.,dot(n,ray));
     float rim=pow(1.-wrap,3.);
     float crevice=(.123+.649*sun+.251*wrap+.163*n.y);
     float diffuse=max(.151,crevice+.038*lamp);
     float skylight=(.329+.624*sun)*lamp*(.847+.532*tissue);
     vec3 col=dye*(diffuse+skylight)*(.511+.594*height);
     float shadowRT=smoothstep(.219,.452,p.y+.132*(grain.g-.52));
     col*=.676+.324*shadowRT;
     col+=vec3(.014,.067,.083)*rim*(.55+.291*tissue);
     col+=dye*vec3(.211,.114,.058)*tissue*(.481+.519*height);
     col*=mix(vec3(.971,.995,.967),vec3(.924,.952,1.08),east);
     vec3 fog=scatter(col,p,east);
     vec3 shaded=mix(fog,col,tissue*.283+.049);
     shaded*=1.-.126*rtDusk;
     gl_FragColor=vec4(shaded,1.);
     #include <colorspace_fragment>
   }`;
 const reefMat=effect('活礁 · 层理与微孔',livingCode,{},reefVertex);
 bedMat.vertexShader=wetVertex;
 // Keep the top meniscus continuous under the lid, even in oblique views
 // close to an end wall. The same displacement is used on shared grid edges.
 surface.vertexShader=header+`
   void main(){
     float t=rtTime;
     vec3 p=position;
     float edge=min(8.816-abs(p.z),11.415-abs(abs(p.x)-19.));
     float wave=.026*sin(1.18*p.x+.63*p.z+t*1.41)+.016*cos(1.89*p.z-.57*p.x+t*1.8);
     float d=length(vec2(abs(p.x)-16.,abs(p.z)-8.3));
     p.y+=(wave+.018*sin(d*8.1-3.16*t)*exp(-.365*d))*smoothstep(.0,1.44,edge);
     aquariumP=p;aquariumN=normal;aquariumC=color;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`;
 const light=R8.luminous;
 // Wall normals always point from water into the air, including the curved
 // inner surface. A BackSide pane thus shows the far water wall in either
 // visitor direction. All quads use a single, unambiguous winding.
 const tint=0xffffff,faces={wall:0,tube:0,cap:0,top:0};
 function wall(a,b,c,d,n,key){
   const u=new V(...b).sub(new V(...a)),v=new V(...c).sub(new V(...a));
   if(u.cross(v).dot(new V(...n))>0)m.face(a,b,c,d,tint,water);
   else m.face(d,c,b,a,tint,water);
   faces[key]++
 }
 const arc=(x,t,r=radius)=>[x,spring+r*cos(t),r*sin(t)],N=96;
 // Visible on the air side only. A single low-opacity, depth-tested
 // interface shows the polished inner radius and the rail reflections.
 // The existing back-face pass remains the only water exit surface.
 const acrylic=effect('浇铸弧板 · 干面',`
   void main(){
     vec3 p=aquariumP,e=cameraPosition-rtBase;
     vec3 n=normalize(vec3(0.,max(.0,p.y-1.84),p.z));
     vec3 v=normalize(p-e);
     float incidence=dot(n,v);
     if(incidence<=.0||length(vec2(e.z,max(0.,e.y-1.84)))>4.52)discard;
     float F=.039+.961*pow(1.-clamp(incidence,.0,1.),5.);
     vec3 ray=reflect(v,-n);
     vec3 t=refract(refract(v,-n,.67114),-n,1.11703);
     float angle=atan(n.z,n.y);
     vec2 uv=vec2(p.x,angle*4.516)+.066*t.xz;
     vec2 wave=movingWater(uv);
     float reach=(p.y-.746)/max(.002,-ray.y);
     vec2 mirrorPos=p.xz+ray.xz*reach;
     float rail=(1.-smoothstep(.009,.143+.006*reach,abs(abs(mirrorPos.y)-4.314)))*step(.01,-ray.y);
     rail*=smoothstep(6.,7.,abs(mirrorPos.x))*(1.-smoothstep(31.,32.,abs(mirrorPos.x)));
     float glint=pow(max(0.,dot(ray,normalize(vec3(.17,-.977,.124)))),57.);
     float refraction=.5+.5*sin(1.23*p.x+1.87*angle+.731*rtTime);
     float falloff=.38+.62*smoothstep(1.,6.34,p.y);
     float haze=falloff*(.27+ribbons(uv+wave)*.44);
     // The pale edge is the thickness of a casting joint, registered to
     // the same six collars as the metalwork, never an axial painted stripe.
     float u=abs(p.x);
     float j=min(min(abs(u-6.16),abs(u-11.153)),min(abs(u-16.21),abs(u-21.21)));
     j=min(j,min(abs(u-26.72),abs(u-31.84)));
     float aa=clamp(fwidth(j),.001,.036);
     float inner=1.-smoothstep(.077,.193+aa,j);
     float lip=1.-smoothstep(.007,.027+aa,abs(j-.168));
     float wash=exp(-j*3.82)*(.69+.31*wave.y);
     float bevel=lip*.32+inner*.42+wash*.152;
     float crown=smoothstep(.1,.78,n.y);
     float reflection=pow(clamp(.5+.5*cos(3.*angle+.44*wave.x+.22*v.x),0.,1.),5.);
     vec3 edgeDye=mix(vec3(.023,.178,.216),vec3(.52,.908,.964),lip);
     vec3 light=vec3(.182,.569,.698)+vec3(.461,.351,.227)*(glint+rail);
     light=mix(light,edgeDye,clamp(bevel*2.9,.0,1.));
     float opacity=.012+.091*F+.036*haze+.013*refraction+.019*rail+.038*glint;
     opacity+=bevel+.032*reflection*crown;
     gl_FragColor=vec4(light*(1.-rtDusk*.287),clamp(opacity,.014,.48));
     #include <colorspace_fragment>
   }`,{transparent:true,depthWrite:true,depthTest:true});
 const bore=4.516,ribRadius=4.488;
 function liner(){
   const positions=[],normals=[],indices=[];
   function side(x,th,y){
     positions.push(x,y+bore*cos(th),bore*sin(th));
     normals.push(0,-cos(th),-sin(th))
   }
   for(const s of wings){
     const start=positions.length/3;
     for(let j=-1;j<=N+1;j++){
       let t=PI*(clamp(j,0,N)/N-.5),h=j<0||j>N?.314:spring;
       for(let k of wings)side(19*s+k*12.908,t,h);
       if(j<0)continue;
       const i=start+2*j;
       indices.push(i,i+2,i+1,i+1,i+2,i+3)
     }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
   g.setAttribute('color',new T.Uint8BufferAttribute(new Uint8Array(positions.length).fill(255),3,true));
   g.setIndex(indices);g.computeBoundingSphere();
   const windowMesh=R8.draw(group,g,acrylic,'双翼 · 弧面亚克力',false);
   // Resolve fish, reef, water and bubble sprites first. The inner acrylic
   // then supplies the continuous curved eye-space depth to contact and
   // lens passes. Occlusion must not be computed from the distant cistern.
   windowMesh.renderOrder=18;
   return windowMesh
 }

 const sleeve=liner();
 // Gallery backlights face dry visitors only. The tunnel side of the
 // plinth is matt, and the sand bank meets it below the living reef.
 const edgeLight=new T.MeshBasicMaterial({vertexColors:true,side:T.FrontSide});
 edgeLight.name='澜心 · 外廊嵌灯';
 function tank(s){
   const x=s*19,lo=x-12.908,hi=x+12.908,bottom=.135,outer=11.946;
   const color=s<0?0x85fbdc:0x60cdff,dark=s<0?0x0d5255:0x12334b;
   // An ellipsoidal fillet links all three far surfaces. End and side
   // seams use the very same vertices as the meniscus. Leave a flat
   // upper run over the tunnel and the unchanged transport envelope.
   const sx=1.49,sz=3.13,sy=3.45,ix=12.908-sx,iz=outer-sz,iy=level-sy,F=5;
   function round(u,h,v){
      const dx=max(abs(u-x)-ix,0),dy=max(h-iy,0),dz=max(abs(v)-iz,0);
      const q=1-1/max(1,hypot(dx/sx,dy/sy,dz/sz));
      return [u-Math.sign(u-x)*q*dx,h-q*dy,v-Math.sign(v)*q*dz]
   }
   const subdivide=(a,b,n)=>Array.from({length:n},(_,j)=>L(a,b,j/n));
   const XS=[...subdivide(lo,x-ix,F),...subdivide(x-ix,x+ix,10),...subdivide(x+ix,hi,F),hi];
   const ZS=[...subdivide(-outer,-iz,F),...subdivide(-iz,-radius,2),...subdivide(-radius,radius,6),...subdivide(radius,iz,2),...subdivide(iz,outer,F),outer];
   const YS=[bottom,...subdivide(iy,level,F),level];
   for(let k of wings){
     const z=k*outer,i=k*radius;
     for(let a=1;a<XS.length;a++)for(let j=1;j<YS.length;j++){
       const p=(l,h)=>round(XS[l],YS[h],z);
       wall(p(a-1,j-1),p(a,j-1),p(a,j),p(a-1,j),[0,0,k],'wall')
     }
     wall([lo,.108,i],[hi,.108,i],[hi,spring,i],[lo,spring,i],[0,0,-k],'tube');
     // The wings are full solids from the visitor's side. No colliders
     // protrude into the public 7 m by 4.1 m clearance.
     box(x,k*(12+bore)*.5,26,12-bore,0,level,'aquarium');
     box(x,k*11.811,26,.378,level,12.2,'slab');
     const u=x+k*12.908;
     for(let j=1;j<YS.length;j++)for(let a=1;a<ZS.length;a++){
       const p=(l,h)=>round(u,YS[h],ZS[l]);
       if(j===1&&abs((ZS[a-1]+ZS[a])*.5)<radius)continue;
       wall(p(a-1,j-1),p(a-1,j),p(a,j),p(a,j-1),[k,0,0],'cap')
     }
     box(x+k*12.814,0,.372,23.622,level,12.2,'slab')
   }
   for(let j=0;j<N;j++){
     const a=PI*(j/N-.5),b=PI*((j+1)/N-.5),v=(a+b)/2;
     const pa=arc(lo,a),pb=arc(lo,b);
     wall(pa,arc(hi,a),arc(hi,b),pb,[0,-cos(v),-sin(v)],'tube');
     for(let k of wings){
       const u=k<0?lo:hi;
       wall(arc(u,a),arc(u,b),[u,iy,pb[2]],[u,iy,pa[2]],[k,0,0],'cap')
     }
     // Solid water above each chord. Projected shoulder clearance is
     // conservative for both jumping and scooter steering under the vault.
     const za=bore*sin(a),zb=bore*sin(b);
     const low=spring+bore*min(cos(a),cos(b));
     box(x,(za+zb)*.5,26,zb-za+.0001,low,level,'aquariumCrown')
   }
   for(let i=0;i<XS.length-1;i++)for(let j=0;j<ZS.length-1;j++){
     const p=(a,b)=>round(XS[a],level,ZS[b]);
     m.face(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),tint,surface);faces.top++
   }
   // Inlaid illuminated flooring on the existing slab. No separate walkable
   // layer, no change to ground support and no interference with touchdowns.
   m.face([lo,.014,-4.596],[lo,.014,4.596],[hi,.014,4.596],[hi,.014,-4.596],tint,floorMat);
   for(let k of wings){
     const z=k*11.827,baseZ=k*11.998;
     m.panel(x,.229,z,25.978,.458,.337,shell,plain);
     m.panel(x,.389,k*11.986,25.968,.037,.019,bronze,brushed);
     m.face([x-k*12.928,.407,baseZ],[x+k*12.928,.407,baseZ],
            [x+k*12.928,.478,baseZ],[x-k*12.928,.478,baseZ],color,edgeLight);
     m.panel(x,12.104,z,25.978,.18,.331,shell,plain);
     m.panel(x,11.85,k*11.974,25.932,.041,.044,color,light);
     m.panel(x,11.784,k*11.978,25.915,.025,.028,nickel,brushed);
     for(let h of wings){
       m.panel(x+12.955*h,6.021,k*11.966,.088,12.042,.068,shell,plain);
       m.panel(x+12.773*h,6.064,k*11.983,.111,11.288,.029,bronze,brushed)
     }
     // No opaque mullion at the observation centres.
     for(let t of [11.402,25.718]){
       m.panel(t*s,6.09,k*11.973,.031,11.257,.045,0x286779,brushed);
       fine.panel((t+.017)*s,6.09,k*11.984,.007,11.235,.009,0x96d1d6,light)
     }
     for(let h of wings){
       const u=x+12.802*h;
       const endX=x+12.998*h,a=k*8.309-h*3.659,b=k*8.309+h*3.659;
       m.panel(u,.227,k*8.305,.389,.454,7.356,shell,plain);
       m.face([endX,.394,a],[endX,.479,a],[endX,.479,b],[endX,.394,b],color,edgeLight)
     }
     const u=x+12.811*k;
     m.panel(u,12.104,0,.372,.18,23.687,shell,plain);
     m.panel(x+12.956*k,11.831,0,.051,.052,23.718,color,light);
     m.panel(x+12.957*k,11.718,0,.036,.046,23.742,bronze,brushed);
     // Ankle-height reveal and flush light line. The 76 cm handrail runs
     // continuously to the portals, on sealed supports rather than thin air.
     m.panel(x,.173,k*4.436,25.913,.346,.32,dark,brushed);
     m.panel(x,.333,k*4.405,25.914,.041,.284,bronze,brushed);
     m.panel(x,.227,k*4.263,25.862,.027,.039,color,light);
     m.panel(x,.046,k*4.378,25.923,.087,.271,shell,plain);
     box(x,k*4.427,25.913,.367,.001,.799,'rail');
     m.pole([lo,.746,k*4.314],[hi,.746,k*4.314],.051,bronze,brushed,9);
     m.pole([lo,.698,k*4.306],[hi,.698,k*4.306],.017,color,light,6);
     for(let i=0;i<=12;i++){
       const a=L(lo+.113,hi-.113,i/12);
       m.pole([a,.338,k*4.447],[a,.734,k*4.314],.027,nickel,brushed,6);
       fine.panel(a,.352,k*4.449,.095,.055,.095,bronze,brushed)
     }
     // Recessed wayfinding pulses at the true slab level.
     for(let j=0;j<26;j++){
       const a=L(lo+.34,hi-.34,j/25);
       const inlay=(mesh,z,y,w,d,tone,mat)=>mesh.face(
          [a-w,y,z-d],[a-w,y,z+d],[a+w,y,z+d],[a+w,y,z-d],tone,mat);
       inlay(m,k*3.891,.023,.3395,.016,j%3===0?opal:color,light);
       inlay(fine,k*3.993,.022,.4255,.0065,bronze,brushed)
     }
   }
   // Bolted invert collar on a stainless sole plate. A
   // narrow expansion joint follows the acrylic along its tangent plane.
   for(let [j,t] of bands.entries()){
     const end=j===0||j===bands.length-1,u=s*t,dir=(j===0?-s:s);
     const profile=end?[
       [-.173,bore,.047,bore,nickel,brushed],
       [.047,bore,-.112,4.717,shell,plain],
       [-.112,4.717,.006,4.801,bronze,brushed],
       [.006,4.801,.01,4.873,color,light],
       [.01,4.873,-.017,5.051,dark,brushed],
       [-.017,5.051,-.103,5.127,nickel,brushed],
       [-.103,5.127,-.171,5.133,shell,plain]
     ]:[
       [-.109,4.536,-.061,ribRadius,nickel,brushed],
       [-.061,ribRadius,.058,ribRadius,0x526d7b,brushed],
       [.058,ribRadius,.109,4.536,nickel,brushed],
       [.109,4.536,-.109,4.536,0x33556a,brushed],
       [-.044,4.485,-.029,4.485,0x82b9c8,light]
     ];
     const sections=N/2,band=end?m:fine;
     for(const sign of wings){
       const z=sign*4.425,foot=end?u-dir*.159:u;
       m.panel(foot,.687,z,.479,.686,.276,dark,brushed);
       fine.panel(u,1.357,sign*4.487,.226,.951,.128,nickel,brushed);
       fine.panel(foot,.948,z,.443,.062,.295,bronze,brushed);
       fine.panel(foot,.374,z,.611,.074,.338,nickel,brushed);
       m.panel(foot,.558,sign*4.276,.326,.057,.018,color,light);
       for(const side of wings)fine.pole([foot+side*.197,.413,z],[foot+side*.197,.462,z],.042,bronze,brushed,6)
     }
     // Additional metal thickness is local to the ring. Conservative
     // chordal spans leave the full 7 x 4.1 metre travel envelope clear.
     if(!end){
       for(let e=0;e<N;e++){
         const a=PI*(e/N-.5),b=PI*((e+1)/N-.5);
         const low=spring+ribRadius*min(cos(a),cos(b));
         const A=ribRadius*sin(a),B=ribRadius*sin(b);
         box(u,(A+B)*.5,.17,B-A+.0001,low,low+.281,'aquariumRib')
       }
       for(const side of wings)box(u,side*4.492,.219,.078,.331,spring+.08,'aquariumRib')
     }
     for(let [l,r,h,w,c,mat] of profile){
       const p=(a,k)=>arc(u+dir*(k?h:l),a,k?w:r);
       for(let i=0;i<sections;i++){
         const a=PI*(i/sections-.5),b=PI*((i+1)/sections-.5);
         band.face(p(a,0),p(a,1),p(b,1),p(b,0),c,mat)
       }
       for(let k of wings){
         const a=p(k*PI/2,0),b=p(k*PI/2,1);
         band.face(a,b,[b[0],.327,b[2]],[a[0],.327,a[2]],c,mat)
       }
     }
     if(end){
       for(let k of wings){
         m.panel(u,1.014,4.892*k,.283,1.997,.487,dark,plain);
         m.panel(u+dir*.121,1.014,4.678*k,.063,1.981,.054,color,light)
       }
       for(let j=0;j<15;j++){
         const a=PI*((j+.5)/15-.5);
         const v=arc(u+dir*.022,a,4.981);
         fine.pole(v,[v[0]+dir*.032,v[1],v[2]],.026,bronze,brushed,6);
         const b=arc(u+dir*.018,a,4.757);
         if(j%3===1)fine.face(b,arc(u+dir*.018,a+.014,4.757),arc(u+dir*.018,a+.014,4.789),arc(u+dir*.018,a,4.789),opal,light)
       }
       // Exterior-only face mounted on the dry jamb. A centred header
       // would show its back above the far portal when looking down the bore.
       const px=u+dir*.121,pz=dir*6.836;
       if(typeof R8.plaque==='function')R8.plaque(group,px+dir*.019,2.439,pz,
           s<0?'珊 瑚 浅 湾':'深 蓝 洄 游',s<0?'01    /    SUNLIT    REEF':'02    /    BLUE    PASSAGE',
           2.613,dir*PI*.5,{bg:s<0?'#10444d':'#142f49',rim:'#b9e6e2',ink:'#f6edda'});
       m.panel(px,2.439,pz,.031,.735,2.695,nickel,brushed)
     }
   }
 }
 for(let s of wings)tank(s);
 // Emit one indexed wet mesh per seabed and one for the tall colonies.
 // Every branch and each scroll is welded to its host's actual crown
 // vertex. This remains true under the refraction vertex transform.
 const banks=[],caves=[],jets=[],pigments=new Map();
 const digits=[],poseRT=new T.Matrix4(),normalRT=new T.Quaternion(),scaleRT=new V(),upRT=new V(0,1,0);
 const toneChip=c=>pigments.get(c);
 function roomFor(q,r){
    const u=abs(q.x),v=abs(q.z);
    if(u-r<6.46||u+r>31.488||q.y+r>3.354||v+r>11.87||q.y-r<.212)return false;
    return (q.y+r<1.638&&v-r>4.908&&v+r<11.533)||
       (v-r>4.79&&v+r<5.168)||v-r>11.072||u+r<7.59||u-r>30.416
 }
 let randomState=715071;
 const R=(a=0,b=1)=>a+(b-a)*(randomState=Math.imul(1664525,randomState)+1013904223>>>0)/4294967296;
 const select=arr=>arr[Math.floor(R(0,arr.length))];
 const sandY=(x,z)=>.241+.057*sin(1.173*x+z*.421)+.038*cos(z*2.462-x*.97)+.019*sin(x*4.43+.84*z)
      +.092*pow(.5+.5*sin(x*.94+sin(z*.97)+.357*z),3);
 const stoneTone=[
    [0x546552,0x876952,0x608672,0x8c8763,0x50675d],
    [0x435760,0x416372,0x485e73,0x556576,0x3b555f]
 ];
 const livingTone=[
    [0xdd6746,0xf88b4c,0xf79880,0xca6488,0xd87644,0xe99d63],
    [0xb46ea8,0xda785c,0x779bbd,0xb6528d,0xa095ce,0xda9763]
 ];
 const frillTone=[
   [0xde8e6a,0xeb778c,0x60b396,0xd06054,0xe58d4c],
   [0xb091cd,0xc96e67,0x477ea3,0x4aaaa2,0xbb6a92]
 ];
 function meshKit(){
    const coords=[],indices=[],tips=[],colors=[],kinds=[],roots=[];
    const node=(p,c,l=1,k=0)=>{
       if(!pigments.has(c))pigments.set(c,new T.Color(c));
       const tone=pigments.get(c),n=kinds.length;
       coords.push(p.x,p.y,p.z);kinds.push(k);
       for(const v of [tone.r,tone.g,tone.b])colors.push(Math.round(clamp(255*v*l,0,255)));
       return n
    };
    function ring(n,fn){
       const r=[];
       for(let i=0;i<n;i++)r.push(fn(i*TAU/n,i));
       return r
    }
    function bridge(a,b){
       for(let i=0;i<a.length;i++){
          const j=(i+1)%a.length;
          indices.push(a[i],b[i],b[j],a[i],b[j],a[j])
       }
    }
    function seal(a,n,reverse=false){
       for(let i=0;i<a.length;i++){
          const j=(i+1)%a.length;
          indices.push(reverse?a[j]:a[i],n,reverse?a[i]:a[j])
       }
    }
    function rock(x,z,w,h,d,color,angle=0,big=false){
       const phase=R(.0,TAU),tilt=R(-.167,.167);
       const foot=.063,amount=big?.116:.083,n=big?13:w<.347?6:h<.546?9:10;
       const c=cos(angle),s=sin(angle);
       const at=(u,y,v)=>new V(x+c*u-s*v,y,z+s*u+c*v);
       const skew=R(-.196,.193),groove=R(.271,.61);
       const footIndex=node(at(0,foot-.016,0),color,.4);
       const length=big?5:w<.347?2:h<.546?3:4;
       let prior;
       for(let j=0;j<=length;j++){
          const v=j/length;
          const ledge=.056*cos(13.39*v+phase)+.076*sin(18.27*v+phase);
          const radial=(.952+.109*sin(v*PI+phase)-.112*cos(8.43*v-phase)+ledge)
              *(.21+.79*sqrt(max(0.,1.-pow(v,3.196))));
          const row=ring(n,a=>{
             const broken=.069*cos(5.*a+phase+1.137*v)+amount*sin(3*a+phase)+.042*cos(7*a-.371*phase);
             const r=radial*(1+broken);
             const lift=.98*v+.047*sin(a*3.186+phase+v)*sin(PI*v);
             const abrasion=.191*sin(a*3.417+5.13*v)+.091*cos(4.883*a+phase);
             const p=at(w*(cos(a)*r+v*tilt),foot+lift*h,d*(sin(a)*r+skew*v));
             return node(p,color,(.391+.789*v+abrasion)*(1.-.283*Math.exp(-((v-groove)**2)*247.)))
          });
          if(prior)bridge(prior,row);else seal(row,footIndex,true);
          prior=row
       }
       const p=at(w*tilt,h+foot,d*skew),tip=node(p,color,1.178);
       seal(prior,tip);
       return {p,tip,host:footIndex}
    }
    // Tapered three-dimensional skeleton. Axial cap centres are shared
    // across forks while the rings keep their own shading normals.
    function limb(a,b,r,r2,c,tip,sides,terminal=false){
       const start=a.p.clone();
       // Overlap the incoming branch beyond the junction, then fair the
       // leading edge into the taper. A zero-radius hinge leaves a gap.
       if(a.axis)start.addScaledVector(a.axis,-r*1.31);
       else start.y-=r*1.118;
       const v=b.clone().sub(start),axis=v.clone().normalize(),length=max(.001,v.length());
       const u=new V(axis.y,-axis.x,0);
       if(u.lengthSq()<.003)u.set(0,1,0);
       u.normalize();
       const w=new V().crossVectors(u,axis).normalize();
       const e=Math.round((a.p.x+a.p.z*4.731+b.y)*4812),near=abs(a.p.z)<5.186;
       const arch=!terminal&&r>.024&&length>.219;
       const flex=arch?(1.14*hash(e,9947)-.57)*r:0;
       const make=(t,width,color,high,offset=0)=>ring(sides,ang=>{
          const rad=width*(1+.044*sin(3*ang+2.56*t+b.x));
          const p=start.clone().addScaledVector(v,t).addScaledVector(u,rad*cos(ang)+offset).addScaledVector(w,rad*sin(ang));
          return node(p,color,high+.09*sin(ang*2.392+b.z),1)
       });
       const branchStart=indices.length;
       const stem=make(.0,r,c,.627),end=make(terminal?1.-.876*r2/length:1.+.224*r2/length,r2,tip,1.006),head=node(b,tip,1.096,1);
       seal(stem,a.tip,true);
       if(arch){
          const arc=make(.543,L(r,r2,.617),c,.921,flex);
          bridge(stem,arc);bridge(arc,end)
       }else if(terminal&&r2>.010){
          // Round the calcified growth tip with a small shoulder.
          const collar=make(1-.387*r2/length,r2*.82,tip,1.127);
          bridge(stem,end);bridge(end,collar);seal(collar,head)
       }else bridge(stem,end);
       if(!terminal||r2<=.010)seal(end,head);
       // A terminal polyp is closed at both ends. Keep complete tips in
       // the final index range so the distant tank can skip just that cut.
       if(terminal)tips.push(...indices.splice(branchStart));
       // The six-sided brackets support plating coral, whose growing
       // rim is continuous. Buds belong to the branching colonies only.
       if(sides!==6&&(!terminal||near)){
          const hue=toneChip(c),count=terminal?1:near?5:r<.019?2:3;
          for(let j=0;j<count;j++){
             // The buried first stem has a conical joint inside the
             // mineral. Start its radial branches above this joint.
             const baseT=a.axis?.121:.289;
             const t=baseT+(.879-baseT)*(j+.849*hash(e,j*27+349))/count;
             const spin=TAU*hash(e,231)+2.39996*j+.571*hash(e,j+193);
             const radial=u.clone().multiplyScalar(cos(spin)).addScaledVector(w,sin(spin));
             const side=hash(e,11*j+581);
             const width=(.177+.252*side)*L(r,r2,t),len=(.918+2.36*side)*L(r,r2,t);
             const base=start.clone().addScaledVector(v,t).addScaledVector(radial,L(r,r2,t)*.527);
             if(arch)base.addScaledVector(u,flex*min(t/.543,(1-t)/.457));
             const axis=radial.clone().multiplyScalar(.903).addScaledVector(v,.899/length);
             axis.y+=.187;axis.normalize();
             const distal=base.clone().addScaledVector(axis,len);
             if(!roomFor(base,width)||!roomFor(distal,width))continue;
             normalRT.setFromUnitVectors(upRT,axis);
             poseRT.compose(base,normalRT,scaleRT.set(width,len,width));
             const weight=.616+.43*hash(e,j+734);
             digits.push(...poseRT.elements,hue.r*weight,hue.g*weight,hue.b*weight)
          }
       }
       return {p:b,tip:head,axis}
    }
    function colony(anchor,slot,size,angle,spread=1){
       const p=anchor.p,slot0=kinds.length,east=p.x>0?1:0;
       const col=select((slot===2?frillTone:livingTone)[east]);
       const tip=east?0xf2d3bd:0xffdbb0;
       const start=cos(angle),turn=sin(angle);
       const germ=Math.round(329*p.x+53*p.z);
       const low=p.y<1.08&&abs(p.z)>5.46&&abs(p.z)<11;
       const current=(.027+.21*hash(germ,121))*(p.z>0?1:-1);
       // A shared current leans a group of live fans while spacing,
       // fork angles, polyp tips and side branches stay individual.
       function plus(o,x,h,z){
          return o.clone().add(new V(start*x-turn*z*spread,h,turn*x+start*z*spread))
       }
       if(slot<2){
          const staghorn=slot===0,off=R(-.143,.133)+current,sway=R(-.153,.168);
          const near=abs(p.z)<5.19;
          function fan(a,spin,len,r,n,seed){
             const swing=spin+R(-.141,.161),v=swing*.613+R(-.497,.497);
             const x=sin(swing)*len*(low?.819+.382*hash(germ,112):1),z=staghorn?len*sin(seed*2.31+v)*.856:len*sin(seed*1.74+v)*.297;
             const h=max(.13,cos(swing))*len;
             const b=plus(a.p,x,h,z);
             const head=limb(a,b,r,r*(n?.852:.576),col,n?col:tip,n?5:4,n===0);
             if(!n)return;
             for(const side of wings){
               const dir=spin*(staghorn?.637:.821)+side*R(.328,.809)+sway;
               fan(head,dir,len*R(.613,.861),r*R(.692,.884),n-1,seed+side*1.114)
             }
          }
          const stalk=plus(p,.234*size*off,(.143+.083*hash(germ,681))*size,.021*size);
          const large=near?.053:.061;
          const centre=limb(anchor,stalk,size*large,size*.044,col,col,7);
          const rate=near?.727+.088*hash(germ,82):low?.758+.115*hash(germ,121):.896;
          const skirt=near||low&&hash(germ,638)>.25?2:1;
          fan(centre,off-.64-.332*hash(germ,418),size*(.25+.121*hash(germ,172))*rate,size*.032,skirt,R(0,TAU));
          fan(centre,off,size*.371*rate,size*.041,near||low&&hash(germ,23)>.537?3:2,R(0,TAU));
          fan(centre,off+.57+.411*hash(germ,144),size*.344*rate,size*.032,near||low?2:1,R(0,TAU));
          if(low&&staghorn){
            const b=limb(centre,plus(stalk,-size*.091,size*.093,size*.192),
               size*.024,size*.019,col,col,5);
            fan(b,off+.208,size*.203,size*.018,1,R(0,TAU))
          }
       }else if(slot===2){
          // A plate has a convex upper face, a pale fleshy rim, a darker
          // underside and a shared calcified stem all the way to the rock.
          let stem=anchor;
          const steps=low&&hash(germ,7)>.44?3:2;
          for(let j=0;j<steps;j++){
             const a=R(.0,TAU),phase=R(-.283,.257);
             const radius=size*(low?(.616-.113*j)*(.839+.23*hash(germ,j)):j?.484:.586),h=size*(.143+.171*j);
             const centre=plus(p,.351*radius*cos(a),h,.326*radius*sin(a));
             stem=limb(stem,centre,.091*size,.067*size,col,col,6);
             let prev;
             const rim=plus(centre,0,.093*radius,0);
             const cap=node(rim,col,1.079,2);
             for(const [r,y,sun,c] of [[.502,.006,.49,col],[.985,.141,.79,col],[1,.218,1.16,tip],[.837,.214,1.04,col],[.418,.097,.957,col]]){
                const row=ring(low&&j>0?12:15,t=>{
                   const k=radius*r*(1+.086*cos(t*5+a)+.062*sin(t*3-a));
                   const tilt=phase*cos(t)+.092*cos(t*4+a)+.048*sin(t*3)+.067*sin(t*2-2*a);
                   return node(plus(centre,k*cos(t),radius*y+k*tilt,k*sin(t)),c,sun+.066*cos(t*5.314),2)
                });
                if(prev)bridge(prev,row);else seal(row,stem.tip,true);
                prev=row
             }
             seal(prev,cap)
          }
       }else{
          // Vase sponges, growing outward from a common buried holdfast.
          const cups=low&&hash(germ,92)>.51?4:3;
          for(let j=0;j<cups;j++){
             const a=j*TAU/cups+angle+.387*sin(p.x*2.49+p.z*.519+j*5.11);
             const h=size*R(.374,.916),w=R(.082,.143)*size;
             const q=R(.205,.377)*size,c=cos(a),s=sin(a);
             const ink=select(east?[0xb480a9,0xdd975f,0xb68e92]:[0xffa338,0xc55d44,0xe87e6b]);
             let prev;
             for(const [r,t,g,color] of [[.964,-.071,.61,ink],[.958,.32,.864,ink],[1.213,.734,.994,ink],[1.,1.,1.126,tip],[.765,.972,.551,ink],[.673,.68,.193,ink]]){
                const line=ring(low&&w<.093?7:9,b=>{
                   const v=r*w*(1.+.044*cos(3*b+a)+.047*cos(5*b-a)+.058*cos(2*b+t+a));
                   const brim=.272*cos(b+a)+.092*sin(4.*b+p.x*1.14)+.073*cos(3.*b+a);
                   const bow=q*(t+.38*t*(1-t));
                   const crease=.047*cos(b*3.14+t*1.76);
                   return node(plus(p,bow*c+v*cos(b),h*t+w*brim*t,bow*s+v*sin(b)*(.931+.184*cos(a))),color,g+crease,3)
                });
                if(prev)bridge(prev,line);else seal(line,anchor.tip,true);
                prev=line
             }
             seal(prev,node(plus(p,q*c*.61,h*.561,q*s*.61),ink,.155,3))
          }
       }
       roots.push([anchor.tip,anchor.host,slot0,kinds.length,slot])
    }
    function publish(name,mat){
       const g=new T.BufferGeometry();
       g.setAttribute('position',new T.Float32BufferAttribute(coords,3));
       g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true));
       g.setAttribute('kindRT',new T.Uint8BufferAttribute(kinds,1));
       const full=indices.length+tips.length;
       g.setIndex(tips.length?indices.concat(tips):indices);g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();
       const mesh=R8.draw(group,g,mat,name,false);mesh.userData.colonies=roots;
       if(tips.length){
          mesh.userData.tipFaces=tips.length/3;
          const end=indices.length;
          const centre=g.boundingSphere.center.clone().add(origin);
          const radius=g.boundingSphere.radius;
          detailCallbacks.push((camera,quality)=>{
             // The tall wall mesh spans both wings. Its bounding sphere
             // covers the whole exhibit, not just the closest side.
             const reach=radius+(quality===0?7.6:quality===1?12.7:18.6);
             const n=camera.position.distanceToSquared(centre)>reach*reach?end:full;
             if(g.drawRange.count!==n)g.setDrawRange(0,n)
          })
       }
       return mesh
    }
    return {rock,colony,node,bridge,seal,ring,publish,indices}
 }
 function garden(s,side){
    const k=meshKit(),east=s>0?1:0,shadow=[];
    const stone=()=>select(stoneTone[east]);
    const shade=(x,z,w,d)=>{
       shadow.push([x,z,1/(w*w),1/(d*d)]);
       footprint(s,side,x,z,w,d)
    };
    // Retain the through-water cavities and their 3 m approach on each
    // side. Rock feet below the spring are independent of the swim lane.
    const arches=(east?[12.181,24.94]:[14.151,26.627]).map(q=>s*(q+(side<0?-.96:.45)));
    const safe=x=>arches.every(u=>abs(x-u)>1.27);
    for(let j=0;j<arches.length;j++){
       const x=arches[j],z=side*(8.491+.129*cos(abs(x))),w=1.337+.119*j,h=.911+.047*j;
       const phase=R(0,TAU),tone=stone(),zRadius=.565+.054*j;
       let last;
       for(let m=0;m<=18;m++){
          const t=m*PI/18,dx=-w*cos(t),dy=h*sin(t);
          const row=k.ring(10,a=>{
             const breakage=1+.118*cos(5*a+t)+.077*sin(9*t+a)+.049*cos(7*a+phase);
             const thick=(.378+.128*cos(2*t))*breakage;
             const u=dx-thick*cos(t)*cos(a)+s*.113*sin(t);
             const v=zRadius*breakage*sin(a)+.122*cos(3*t);
             const y=.138+dy+sin(t)*thick*cos(a)+.033*sin(7*t+2.4*a);
             return k.node(new V(x+u,y,z+v),tone,(.73+.302*cos(a)+.105*sin(4*t+a))*(1+.143*cos(a*7)))
          });
          if(last)k.bridge(last,row);
          last=row
       }
       for(const sign of wings){
          const u=x+sign*w,v=z+sign*.339;
          const foot=k.rock(u,v,.652,.631,.546,stone(),.237*sign,true);
          k.colony(foot,sign<0?2:3,.721,.11,.889);shade(u,v,1.207,1.092)
       }
       caves.push({x,z,w,h,d:zRadius,opening:[x,.631,z]})
    }
    // Broad, partially buried steps link the two planting depths. The
    // young colonies face the public gallery as well as the main bore.
    const phase=1.381*s+.874*side;
    // Four broken mineral terraces with sand runs between them. Each
    // record is a footprint, not a repeated interval. The three inner
    // heights around a spur are deliberately quite different.
    const beds=[
      [[8.06,6.37,.47,2],[9.38,6.88,.746,1],[10.48,6.05,.39,3],
       [13.2,6.11,.56,2],[16.99,6.64,.526,3],[18.24,6.18,.885,0],
       [19.49,6.796,.421,2],[22.697,6.088,.782,1],[24.26,6.71,.458,0],[28.931,6.21,.648,3]],
      [[8.45,10.32,.582,1],[11.385,9.754,.433,3],[12.394,10.58,.827,2],
       [15.831,10.51,.414,0],[16.886,9.912,.792,2],[20.452,10.31,.627,0],
       [21.419,9.77,.438,1],[22.693,10.625,.811,3],[26.623,10.59,.612,0],[29.78,10.23,.673,2]]
    ];
    // Keep miniature colonies rooted on the toes of the same outcrop.
    // Reserve a clear ray through each of the eight rock windows.
    for(let edge=0;edge<2;edge++)for(let j=0;j<beds[edge].length;j++){
       const [foot,offset,h,variant]=beds[edge][j];
       const flip=s*side>0;
       const x=s*((flip?37.79-foot:foot)+.157*sin(2.137*j+phase));
       const close=abs(x)<8.419||abs(x)>29.431||!safe(x)||!safe(x+s*.4);
       const z=side*(close?(edge?10.699:6.048):offset+.089*cos(.89*j-phase));
       const width=close?.677:R(.663,.887),depth=close?.32:R(.349,.547);
       const H=h+.047*cos(phase+1.697*j);
       if(!close){
          const rear=side*(edge?10.166:6.221);
          k.rock(x+s*.284,rear,.971,.258+.187*R(),.489,stone(),.138*sin(j*phase));
          shade(x,rear,1.733,.827)
       }
       const a=k.rock(x,z,width,H,depth,stone(),R(-.187,.184),j%3===0);
       shade(x,z,1.61*width,1.77*depth);
       const type=(variant+(east?1:0)+(side<0?2:0))%4;
       const size=min(R(.766,1.039),(1.578-a.p.y)/(type===2?.71:type===3?1.003:1.123));
       k.colony(a,type,size,R(-.321,.276),close?.571:.854);
       if(!close){
          const u=x+.79*s,v=z-(edge?side:-side)*.316;
          const toe=k.rock(u,v,.381,.337+.131*hash(j,120),.281,stone(),.361);
          shade(u,v,.734,.616);
          if(safe(u)&&j%3!==1)k.colony(toe,(type+2)%4,.439+.147*hash(j,312),R(-.46,.37),.731)
       }
    }
    for(let j=0;j<7;j++){
       const x=s*([8.38,11.633,15.99,17.61,21.912,23.156,29.5][j]+.292*cos(j*phase));
       if(!safe(x))continue;
       const z=side*R(7.67,9.29);
       const p=k.rock(x,z,.629,.33+.306*hash(j+23*s,511),.526,stone(),.347);
       k.colony(p,[3,2,0,1,3,0,2][j],.629+.172*hash(j,747),.75,.798);shade(x,z,.86,.831)
    }
    // Fold each ribbon of eelgrass down its midrib. Vary the spread
    // along the root instead of repeating the same tuft on every terrace.
    for(let j=0;j<20;j++){
       const x=s*R(7.324,30.77),z=side*(j%2?R(6.981,7.27):R(9.55,9.77));
       if(!safe(x))continue;
       shade(x,z,.317,.256);
       for(let b=0;b<6;b++){
          const dir=R(.0,.61)+b*2.399+x,amp=R(.389,1.129),swing=R(.173,.53),twist=R(-1.41,1.561);
          const ink=select(east?[0x437667,0x5c9b8c,0x569778]:[0x487845,0x62945f,0x668243]);
          let prior;
          for(let i=0;i<=3;i++){
             const t=i/3,az=dir+t*twist,r=.031+swing*t*t+.183*t*sin(t*PI);
             const w=.041*sqrt(1.-t)+.022*sin(PI*t),height=.068+amp*t;
             if(i===3){
                const point=k.node(new V(x+r*cos(dir),height,z+r*sin(dir)),ink,1.219,4);
                k.indices.push(prior[0],point,prior[1],prior[1],point,prior[2]);
                break
             }
             const row=[-1,0,1].map(v=>{
                const dx=w*v,d=r+(v?.023:0);
                return k.node(new V(x+d*cos(dir)-dx*sin(az),height,z+d*sin(dir)+dx*cos(az)),ink,
                   (.366+t*.763)*(v?.951:1.164),4)
             });
             if(prior)for(let h=0;h<2;h++)k.indices.push(prior[h],row[h],row[h+1],prior[h],row[h+1],prior[h+1]);
             prior=row
          }
       }
    }
    const base=k.publish((east?'深蓝 · 玄武岩':'浅湾 · 珊瑚礁')+(side>0?'南':'北'),reefMat);
    const bedKit=meshKit();
    let previous;
    for(let j=0;j<=14;j++){
       const row=[];
       for(let i=0;i<=42;i++){
          const x=s*L(6.094,31.906,i/42),z=side*L(4.605,11.944,j/14);
          let shade=.566+.434*S(0,.17,min(j,14-j)/14);
          for(let [u,v,w,d] of shadow){
             const r=(x-u)**2*w+(z-v)**2*d;
             if(r<1.)shade*=1.-.761*(1.-r)**2
          }
          const outer=max(S(10.956,11.706,abs(z)),S(11.915,12.703,abs(abs(x)-19)));
          const bank=.536+.085*sin(2.15*x+z)+.086*cos(.883*x-.806*z);
          row.push(bedKit.node(new V(x,sandY(x,z)+outer*bank,z),tint,shade*(1-.51*outer)))
       }
       if(previous)for(let i=0;i<42;i++)bedKit.indices.push(previous[i],row[i],row[i+1],previous[i],row[i+1],previous[i+1]);
       previous=row
    }
    const bed=bedKit.publish('水底 · 落砂',bedMat);
    banks.push({side,s,base,bed});
    for(const u of [9.6,15.61,22.77,28.912]){
       const x=s*(u+.287*side),z=side*R(6.669,10.127);
       jets.push([x,1.493,z])
    }
 }
 for(const s of wings)for(const z of wings)garden(s,z);
 function buildShelf(){
    const k=meshKit();
    // Alternating ridges run behind the swimming lanes. Each occupies
    // a real volume, with a closed crown and a foot embedded in the bed.
    // The centre window remains open to viewers in the outer gallery.
    for(const s of wings)for(const side of wings){
       const east=s>0?1:0;
       const stone=()=>select(stoneTone[east]);
       for(const end of wings)for(const cap of [false,true]){
          const a=cap?PI*.5:0,phase=1.511*s+end*1.683+side*2.681+(cap?1.311:0);
          const span=cap?5.23:8.459,base=cap?8.29:19+6.638*end;
          // Each bench has two faces, a cap and a buried foundation. The
          // survey runs around each bed and returns along the wet back.
          // Alternate concave seams and projecting shelves up the slope.
          const N=cap?13:17,front=[],back=[];
          const host=stone(),rim=stone();
          for(let row=0;row<=8;row++){
             const t=row/8,q=.5-.5*cos(t*PI),F=[],B=[];
             for(let j=0;j<=N;j++){
                const u=j/N;
                const along=base+span*(u-.5);
                const fleck=.167*sin(6.37*u+phase*3.23)+.092*sin(18.16*u-1.57*phase);
                const cut=.5+.5*sin(4.727*u+.57*phase);
                const height=max(.394+2.617*sin(PI*u),sqrt(max(.0,sin(PI*u)))*(.96+4.16*cut+2.55*fleck)+.617+.404*cos(21.17*u-phase));
                const notch=.147*cos(8.71*u+phase+t*4.17)+.126*sin(9.71*t+phase*1.127)+.096*sin(23.861*u-t);
                const x=along+notch;
                const y=.052+q*height+.074*sin(8.7*u+phase+row)*sin(PI*t);
                const reach=[.766,.611,.923,.375,.891,.448,.687,.571,.27][row];
                const inward=.06+.251*reach+.043*cos(j*.938+t*6.33+phase);
                const outward=.156+.079*cos(t*5.151-u+phase)+.021*sin(4.13*u+phase+.282*row);
                const value=.425+.59*q+.223*reach+.144*sin(7.481*u+1.134*row+phase);
                const point=(v,z)=>cap?new V(s*(19+end*(11.932+v)),z,side*x):new V(s*x,z,side*(11.501+v));
                const p=point(-inward,y);
                const kF=k.node(p,(j+row)%4?host:rim,value);
                F.push({p,tip:kF,host:row?front[0][j].tip:kF});
                B.push(k.node(point(outward,y*(1.+.061*cos(phase+4.31*u))),rim,.571*value))
             }
             const ring=F.map(v=>v.tip).concat(B.slice().reverse());
             if(row)k.bridge(front[row-1].map(v=>v.tip).concat(back[row-1].slice().reverse()),ring);
             front.push(F);back.push(B)
          }
          for(const row of [0,8])for(let j=0;j<N;j++){
             const A=front[row][j].tip,B=front[row][j+1].tip,C=back[row][j],D=back[row][j+1];
             if(row)k.indices.push(A,C,D,A,D,B);
             else k.indices.push(A,B,D,A,D,C)
          }
          // Seat the attached growth at surveyed ledges, leaving the
          // roofline eroded rather than capping each peak with a tree.
          for(const n of [0,1]){
             const i=Math.round(N*(.264+.493*n+.056*sin(phase*3.04+n)));
             const stone=front[n?4:2][i];
             if(n){
                // Calcified buttress below the projecting colony. Its
                // root is locked to this surveyed face and grows down
                // into the slope, with a darker concave underside.
                const p=stone.p,d=cap?s*end:side;
                const pad=(u,v,h)=>cap?new V(p.x-d*v,p.y+h,p.z+u):new V(p.x+u,p.y+h,p.z-d*v);
                const width=.437+.067*cos(phase);
                const depth=cap?.176:Math.min(.131,abs(p.z)-11.075);
                let prior;
                for(const [scale,y,offset,glow] of [[.58,-.324,-.026,.39],[1,-.111,0,.748],[.91,-.034,0,1.021]]){
                   const line=k.ring(10,t=>{
                      const f=scale*(1+.116*cos(3*t+phase)+.073*sin(5*t-phase));
                      const pt=pad(width*f*cos(t),offset+depth*.831*f*sin(t),y+.023*cos(t*3+phase));
                      return k.node(pt,rim,glow+.073*sin(t+phase))
                   });
                   if(prior)k.bridge(prior,line);
                   else k.seal(line,k.node(pad(0,-.056,-.411),host,.384),true);
                   prior=line
                }
                k.seal(prior,stone.tip)
             }
             k.colony(stone,n?2:1,n?.674:.839,a,cap?.218:.129)
          }
       }
       // Front ledges are intentionally shallow in depth to keep the
       // lower schools and the tracking cameras outside every tip.
       for(let j=0;j<4;j++){
          const u=[8.643,13.471,22.18,28.362][j],phase=1.771*j+s*3.6+.861*side;
          const x=s*(u+.457*sin(phase)),z=side*4.977;
          const h=.814+.277*cos(2.879*phase);
          k.rock(x-.472,z,.459,h*.741,.1,stone(),0);
          const toe=k.rock(x,z,.52,h,.108,stone(),0,true);
          k.colony(toe,1,1.294+.358*cos(phase),0,.154)
       }
    }
    const mat=effect('岩壁 · 扇珊瑚林',livingCode,{},reefVertex);
    return k.publish('立礁 · 潮汐林',mat)
 }
 const shelves=buildShelf();
 // Fine growing tips follow their host limbs. Keep the normal wet
 // refraction and the same occlusion path on the visible part of each bud.
 // Compact all active outgrowths into one small draw near the visitor.
 function microColonies(points){
    const r=6,p=[],normals=[],color=[],indices=[];
    const ring=[[.797,0.,-.244],[1.,.312,-.095],[.828,.741,.231],[.456,.935,.664]];
    for(let j=0;j<ring.length;j++){
       const [w,h,normal]=ring[j];
       for(let k=0;k<r;k++){
          const a=k*TAU/r+.217*j,x=cos(a),z=sin(a),s=sqrt(1.-normal*normal);
          p.push(x*w+.304*h*h,h,z*w);normals.push(x*s,normal,z*s);color.push(1,1,1);
          const u=j*r+k,v=j*r+(k+1)%r;
          if(j)indices.push(u-r,u,v,u-r,v,v-r);
          if(!j)indices.push(v,4*r,u);
          if(j===3)indices.push(u,4*r+1,v)
       }
    }
    p.push(0,-.063,0,.326,1,0);normals.push(0,-1,0,0,1,0);color.push(1,1,1,1,1,1);
    const g=new T.BufferGeometry();
    for(const [key,data] of [['position',p],['normal',normals],['color',color]])g.setAttribute(key,new T.Float32BufferAttribute(data,3));
    g.setIndex(indices);g.computeBoundingSphere();
    const material=effect('绒枝 · 生长端',`
       void main(){
         vec3 p=aquariumP,n=normalize(aquariumN);
         vec3 eye=normalize(cameraPosition-rtBase-p);
         if(dot(eye,n)<0.)n=-n;
         float edge=pow(max(0.,1.-dot(eye,n)),2.57);
         float sun=max(.0,dot(n,normalize(vec3(-.293,.866,.513))));
         vec3 tissue=aquariumC*(.584+.483*sun+(.247+sun*.346)*luminanceBand(p));
         tissue+=vec3(.087,.059,.048)*edge;
         gl_FragColor=vec4(scatter(tissue,p,step(.0,p.x))*(1.-.126*rtDusk),1.);
         #include <colorspace_fragment>
       }`,{},header+lensCode+`
       void main(){
         vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
         mat3 basis=mat3(instanceMatrix);
         vec3 n=normal;
         n/=vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
         aquariumP=p;
         aquariumN=normalize(basis*n);
         aquariumC=mix(instanceColor*(.691+.384*smoothstep(.0,.526,position.y)),
            vec3(1.,.791,.573),.642*smoothstep(.511,1.,position.y));
         p=aquariumImage(p,cameraPosition-rtBase);
         gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
       }`);
    const front=new T.InstancedMesh(g,material,642);
    front.name='澜心 · 鹿角侧芽';front.setColorAt(0,new T.Color());
    front.frustumCulled=false;front.visible=false;front.count=0;
    front.instanceColor.setUsage(T.DynamicDrawUsage);
    front.instanceMatrix.setUsage(T.DynamicDrawUsage);
    group.add(front);
    const survey=new Float32Array(points),prior=new V(1e4,0,1e4);
    let previous=-1;
    function refresh(camera,quality=2,always=false){
       const eye=camera.position;
       if(!always&&previous===quality&&prior.distanceToSquared(eye)<.0173)return;
       previous=quality;prior.copy(eye);
       const x=eye.x-origin.x,y=eye.y-origin.y,z=eye.z-origin.z;
       if(abs(x)>42||abs(z)>21||y>13||y< -8){front.count=0;front.visible=false;return}
       const cutoff=quality===0?3.91:quality===1?4.73:5.48;
       const max2=cutoff*cutoff,dst=front.instanceMatrix.array,col=front.instanceColor.array;
       let n=0;
       for(let i=0;i<survey.length;i+=19){
          const d=(survey[i+12]-x)**2+(survey[i+13]-y)**2+(survey[i+14]-z)**2;
          if(d>=max2)continue;
          const fade=1-S(.417*max2,max2,d);
          if(fade<.051)continue;
          const index=n*16;
          for(let j=0;j<12;j++)dst[index+j]=survey[i+j]*fade;
          dst[index+12]=survey[i+12];dst[index+13]=survey[i+13];dst[index+14]=survey[i+14];dst[index+15]=1;
          col[n*3]=survey[i+16];col[n*3+1]=survey[i+17];col[n*3+2]=survey[i+18];
          if(++n===front.instanceMatrix.count)break
       }
       front.count=n;front.visible=n>0;
       if(n)for(const a of [front.instanceMatrix,front.instanceColor]){
          a.clearUpdateRanges?.();a.addUpdateRange?.(0,n*a.itemSize);a.needsUpdate=true
       }
    }
    detailCallbacks.push(refresh);
    return {front,refresh,survey}
 }
 const fingers=microColonies(digits);
 digits.length=0;
 // The plume origins and rise rates are immutable. A single point primitive
 // computes drift, pearl glints and a thin meniscus without sorting sprites.
 function air(){
   const p=[],tag=[];
   for(let [i,[x,y,z]] of jets.entries())for(let j=0;j<23;j++){
     p.push(x+R(-.11,.11),y+R(-.366,.284),z+R(-.071,.071));
     tag.push((j+R(.02,.93))/23,R(.057,.107),R(.009,.042),R(0,TAU))
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setAttribute('seedRT',new T.Float32BufferAttribute(tag,4));
   g.boundingSphere=new T.Sphere(new V(0,6,0),37);
   const pixels={value:672};
   const material=new T.ShaderMaterial({
     uniforms:{clockRT:clock,pxRT:pixels},transparent:true,depthWrite:false,depthTest:true,
     vertexShader:`
       uniform float clockRT,pxRT;
       attribute vec4 seedRT;
       varying float alphaRT;
       void main(){
         float k=fract(clockRT*seedRT.y+seedRT.x),ang=clockRT*.71+seedRT.w;
         vec3 p=position;
         p.y=mix(p.y,11.849,k);
         p.x+=.27*sin(.81*ang+4.2*k)+k*.391*sin(ang*.246);
         p.z+=.089*sin(2.21*ang+k)+k*.32*cos(ang+.81);
         vec4 mv=modelViewMatrix*vec4(p,1.);
         gl_Position=projectionMatrix*mv;
         gl_PointSize=clamp(seedRT.z*(1.+k*.61)*pxRT*projectionMatrix[1][1]/max(.08,-mv.z),1.,26.);
         alphaRT=smoothstep(.0,.088,k)*(1.-smoothstep(.93,.998,k))*(1.-smoothstep(13.,37.,-mv.z));
       }`,
     fragmentShader:`
       varying float alphaRT;
       void main(){
         vec2 uv=gl_PointCoord-.5;float r=length(uv);
         float hi=1.-smoothstep(.02,.147,length(uv+vec2(.19,.22)));
         float rim=1.-smoothstep(.0,.071,abs(r-.411));
         float dark=1.-smoothstep(.0,.199,length(uv-vec2(.177,.166)));
         float a=(.393*rim+.683*hi+.13*dark+.069)*(1.-smoothstep(.412,.497,r));
         gl_FragColor=vec4(mix(vec3(.43,.873,1.),vec3(1.),hi),a*alphaRT);
         #include <colorspace_fragment>
       }`
   });
   const node=new T.Points(g,material);node.name='澜心 · 升流气泡';node.renderOrder=14;group.add(node);
   ctx.tick(t=>{
     if(typeof waveTime==='undefined')clock.value=t;
     if(typeof canv!=='undefined')pixels.value=canv.height;
     if(typeof cam!=='undefined'){
       const q=cam.position;node.visible=Math.abs(q.x-origin.x)<55&&Math.abs(q.z-origin.z)<35&&Math.abs(q.y-origin.y)<19
     }
   });
   return node
 }
 const bubbles=air();
 const view=(id,eye,target,fov)=>views.push({id,eye,target,fov});
 view('reefWestPass',[-4.43,1.66,.11],[-19,3.01,.07],69);
 view('reefWestCoral',[-18.6,1.62,2.26],[-20.3,1.69,8.387],63);
 view('reefWestDome',[-17.486,1.82,-.131],[-20.901,7.47,1.579],72);
 view('reefEastPass',[7.9,1.619,-.2],[22.3,3.614,1.513],73);
 view('reefEastShoal',[18.6,1.621,2.26],[20.22,3.221,7.33],64);
 view('reefEastDome',[18.411,1.75,.641],[19.21,7.817,-.541],72);
 view('reefOutside',[-19,1.634,13.91],[-18.3,3.772,6.721],72);
 view('reefCrossing',[.17,1.662,9.22],[1.03,4.806,-4.23],80);
 return {actions,views,dimensions,faces,banks,caves,jets,bubbles,sleeve,shelves,fingers,bore,ribRadius,bands,lensCode,materials:{acrylic,water,surface,floor:floorMat,bed:bedMat,reef:reefMat},
   clearHeight:(z,x=0)=>{const r=bands.slice(1,-1).some(u=>abs(u-abs(x))<=.0865)?ribRadius:bore;return abs(z)>=r?0:spring+sqrt(r*r-z*z)}}
}
