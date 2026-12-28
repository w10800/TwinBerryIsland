// Garment panels, rolled hems, woven hats and leather details share a single
// draw call per character. Each vertex is bound in the neutral human frame.
// Shape, joint weights and UVs are fixed for a given uniform. Keep the
// neutral pattern out of the scene. Each actor still gets its own material,
// dye, mutable vertex colours and (where animated) skirt positions.
const garmentPatterns10=new Map();
function tailor({root,joints,bones,dress,guide,host,ranger,coach,red,blue,female,straw,shirt,accent,shorts,phase,type}){
 const linen='#ffefcf',dark='#3f3028',gold='#d7a653',milk='#fff8eb',rope='#c39961',strap=ranger?'#673d28':'#97472f';
 const c1=(hex,m=1)=>new T.Color(hex).multiplyScalar(m);
 const mat=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:23,specular:0x1b1814});
 mat.defines={PORTRAIT_9:1};
 const clothing={value:0};
 if(red||blue)root.userData.islandShirt9=clothing;
 else root.userData.visitorDye=clothing;
 mat.name='Hand-sewn linen';mat.customProgramCacheKey=()=>'islander-clothes';
 mat.onBeforeCompile=s=>{

  s.uniforms.dye9=clothing;s.uniforms.base9={value:c1(shirt)};
  s.uniforms.warp={value:islandTextures.fabric};s.uniforms.yarn={value:islandTextures.fabricN};s.uniforms.spool={value:lut};
  s.vertexShader='attribute float sewing; varying vec3 fabricUV; varying vec3 stitch;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   fabricUV=vec3(uv,sewing);stitch=position;`);
  s.fragmentShader='varying vec3 fabricUV; varying vec3 stitch;uniform sampler2D warp,yarn,spool;uniform float dye9;uniform vec3 base9;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float fabricType=fabricUV.z;
   vec2 coords=fabricUV.xy;
   vec3 wood=texture2D(spool,stitch.xy*1.9+stitch.zy*vec2(1.,.2)).rgb;
   float result=1.;
   vec2 relief=vec2(0.);
   float sharpness=1.-smoothstep(2.1,7.,length(vViewPosition));
   vec2 patterns=coords*2.86;
   if(fabricType<1.5){
    vec3 raw=texture2D(warp,patterns).rgb;
    relief=(texture2D(yarn,patterns).xy-.5)*.49;
    result=.766+.529*dot(raw,vec3(.26,.62,.12))+.229*(wood.g-.5);
    if(fabricType<.5 && stitch.y>1.01 && stitch.y<1.48){
      float pick=sin((stitch.x+stitch.z*.39)*2820.);
      float weft=sin(stitch.y*2500.+wood.x*5.);
      result*=1.+sharpness*(pick*weft*.054+.11*(wood.y-.5));
    }
    if(fabricType>.5){
      vec2 pattern=coords*vec2(7.,9.);
      pattern.x+=floor(pattern.y)*.5;vec2 motif=fract(pattern)-.5;
      float s=abs(motif.x)+abs(motif.y)*.86;
      float deco=smoothstep(.36,.38,s)*(1.-smoothstep(.41,.425,s));
      result*=.675+.325*(1.-deco*sharpness);
    }
   }else if(fabricType<2.5){
    vec2 fiber=coords*vec2(217.,263.);float strip=floor(fiber.y);
    float stitchLine=sin(fiber.y*6.2832+.6*sin(fiber.x*3.14));
    float twist=sin(3.14159*fiber.x+3.14159*strip);
    result=1.+sharpness*(.101*twist+.092*stitchLine-.05*pow(abs(stitchLine),3.))+.35*(wood.b-.5);
    relief=.084*vec2(twist,stitchLine)*sharpness;
   }else if(fabricType<3.5){
    result=.845+.29*wood.b;
    relief=(texture2D(spool,patterns*4.).gb-.5)*.38;
   }
   // Compare linear chroma, retaining the individually tinted folds,
   // pocket, button holes and dyed hat bands of the original tailoring.
   if(dye9>.5&&fabricType<1.5&&stitch.y>.929&&stitch.y<1.541){
     float shade9=dot(diffuseColor.rgb,base9)/max(.0001,dot(base9,base9));
     if(length(diffuseColor.rgb-base9*shade9)<.00041&&shade9>.071){
       vec2 uv9=vec2(stitch.x+.337*stitch.z,stitch.y);
       float distant9=1.-smoothstep(4.5,10.,length(vViewPosition));
       vec3 cotton=vec3(.828,.789,.662);
       vec3 pigment;
       if(dye9<1.5){
         float stripe=smoothstep(.33,.39,abs(fract(uv9.y*19.)-.5));
         pigment=mix(cotton,vec3(.032,.169,.274),mix(.33,stripe,distant9));
       }else if(dye9<2.5){
         vec2 p=uv9*vec2(15.7,16.4);
         p.x+=.5*floor(p.y);p=fract(p)-.5;
         float a=atan(p.y,p.x),r=length(p);
         float petals=1.-smoothstep(.158,.189,r-.061*cos(a*5.));
         vec3 flower=mix(cotton,vec3(.96,.49,.093),1.-smoothstep(.041,.07,r));
         pigment=mix(vec3(.489,.094,.134),flower,petals*distant9*.944);
       }else if(dye9>3.5){
         vec3 ink=dye9<4.5?vec3(.891,.729,.463):
              dye9<5.5?vec3(.405,.713,.619):dye9<6.5?vec3(.064,.094,.194):
              dye9<7.5?vec3(.393,.128,.067):vec3(.569,.311,.091);
         float rib=abs(fract((stitch.x+.33*stitch.z)*48.)-.5);
         float line=1.-smoothstep(.013,.081,rib);
         float buttonStrip=1.-smoothstep(.01,.018,abs(stitch.x));
         pigment=mix(ink,cotton,(.226*line+.118*buttonStrip)*distant9);
       }else{
         vec2 v=abs(fract(uv9*vec2(33.,32.))-.5);
         float check=smoothstep(.427,.493,max(v.x,v.y))*.39+smoothstep(.44,.491,min(v.x,v.y))*.18;
         pigment=mix(vec3(.014,.142,.137),vec3(.663,.764,.577),mix(.069,check,distant9));
       }
       diffuseColor.rgb=pigment*shade9;
     }
   }
   diffuseColor.rgb*=max(.34,result);
   `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    normal=normalize(normal+vec3(relief*sharpness,.0));
    specularStrength=fabricType>3.5?1.4:fabricType>2.5?.48:.18;
   `).replace('#include <lights_phong_fragment>',`#include <lights_phong_fragment>
    if(fabricType>3.5){material.specularColor=vec3(.46,.368,.27);material.specularShininess=71.;}
   `).replace('#include <opaque_fragment>',`
    float edge=1.-abs(dot(normalize(vViewPosition),normal));
    outgoingLight+=diffuseColor.rgb*(.027+edge*edge*.151);
    #include <opaque_fragment>`)
 };
 // The same skeleton works at the boat dock, at a reception counter
 // and in town. Only the water-sports instructor wears flotation gear.
 const vestOn=!!root.userData.flotation;
 const operator=root.userData.staffRole==='driver';
 const patternKey=[type,+root.userData.onHoliday,+vestOn,+operator,shirt,accent,shorts].join('/');
 const known=garmentPatterns10.get(patternKey);
 if(known)return fitGarment10(known,dress,mat,phase);
 const geom=new T.BufferGeometry(),pos=[],cols=[],index=[],weights=[],ids=[],uvs=[],kinds=[];
 let bone=1,layer=0;
 function vertex(a,u,v,tone,factor=1,bind=bone){
  const off=pos.length/3,t=c1(tone,clamp(factor,.16,1.22));
  pos.push(...a);uvs.push(u,v);kinds.push(layer);cols.push(t.r,t.g,t.b);
  let w=typeof bind==='function'?bind(a,u,v):bind;
  if(Array.isArray(w)){ids.push(w[0],w[1],0,0);weights.push(w[2],1-w[2],0,0)}
  else{ids.push(w,0,0,0);weights.push(1,0,0,0)}
  return off
 }
 function link(last,now){
   for(let i=1;i<now.length;i++)index.push(last[i-1],last[i],now[i-1],now[i-1],last[i],now[i])
 }
 function contour(center,rings,hue,n=36,shape=null){
  let last,v=0;
  for(let k=0;k<rings.length;k++){
   const [y,a,b=a,ox=0,oz=0,value=1]=rings[k],row=[];
   if(k)v+=hypot(y-rings[k-1][0],a-rings[k-1][1]);
   for(let i=0;i<=n;i++){
    const theta=i/n*TAU;
    let pt=[center[0]+sin(theta)*max(a,.00001)+ox,center[1]+y,center[2]+max(b,.00001)*cos(theta)+oz];
    let strength=shape?shape(pt,theta,y,k):1;
    row.push(vertex(pt,i/n*TAU*max(.038,(a+b)*.5),v,hue,value*strength))
   }
   if(last)link(last,row);last=row
  }
 }
 function bulb(x,y,z,w,h,d,col,n=12){
  const rings=[];for(let i=0;i<=8;i++){let a=(i/8-.5)*PI;rings.push([h*sin(a),w*cos(a),d*cos(a),0,0,.93+.07*sin(a)])}
  contour([x,y,z],rings,col,n)
 }
 function piping(pts,r,hue,n=6){
  let up=null,prev,v=0;
  for(let i=0;i<pts.length;i++){
   const ctr=new V(...pts[i]),t=new V(...pts[min(i+1,pts.length-1)]).sub(new V(...pts[max(0,i-1)])).normalize();
   if(!up)up=new V(abs(t.y)>.78?1:0,abs(t.y)>.78?0:1,0);
   let side=t.clone().cross(up).normalize();up=side.clone().cross(t).normalize();
   if(i)v+=ctr.distanceTo(new V(...pts[i-1]));
   let row=[];
   const radius=Array.isArray(r)?r[i]:r;
   for(let j=0;j<=n;j++){
    const a=TAU*j/n;
    row.push(vertex(ctr.clone().addScaledVector(side,radius*cos(a)).addScaledVector(up,radius*sin(a)).toArray(),j/n*radius*TAU,v,hue))
   }
   if(prev)link(prev,row);prev=row
  }
 }
 function panel(a,b,col,n=4,bow=.0){
  let prev;
  for(let i=0;i<a.length;i++){
   let row=[];
   for(let j=0;j<=n;j++){
    let u=j/n,p=a[i].map((x,k)=>x+(b[i][k]-x)*u);
    p[2]+=sin(PI*u)*bow;
    row.push(vertex(p,u*.12,i*.055,col,.81+.19*sin(PI*u)))
   }
   if(prev)link(prev,row);prev=row
  }
 }
 const shirtW=female?1:1.115,offset=female?0:.023;
 const gathers=(p,a,y)=>{
  const f=sin(a*10.+y*7.+phase)+.42*cos(a*19.-y*4.)+.32*sin(29*a-y*21.);
  const t=1.-clamp((y-.98)*1.89,.0,1.);
  let drape=.00181*f+.0054*t*sin(45*y+1.57*cos(4*a)+4.*a);
  p[0]+=drape*sin(a);p[2]+=drape*cos(a);
  p[1]+=(.0025+.0009*abs(cos(4*a)))*sin(3*a+.81);
  return .974+f*.06+.041*cos(a)+.051*t*sin(45*y+1.57*cos(4*a)+4.*a)
 };
 let y0=joints[0].y;
 const topColor=vestOn?'#27495d':shirt;
 const tailored=(p)=>[1,0,clamp((p[1]-.934)*8.6,0,1)];
 bone=tailored;
 const sizes=[[.957,.143,.098,0,.002,.72],[.988,.149,.105],[1.021,.166,.13],[1.046,.155,.132],[1.063,.164,.125],[1.111,.15,.118],[1.152,.151,.125],[1.206,.164,.136],[1.244,.173,.149],[1.279,.178,.147],[1.32,.185,.126],[1.362,.187,.108],[1.398,.198,.102],[1.413,.188,.095],[1.424,.165,.088],[1.436,.141,.084],[1.448,.109,.08],[1.459,.072,.076],[1.46,.046,.06],[1.46,0,0]];
 contour([0,0,0],sizes.map(([y,a,b,x=0,z=0,l=1])=>[y,a*shirtW,b*shirtW,x,z+offset*.45,l]),topColor,68,(p,a,y)=>{
  const k=gathers(p,a,y);
  const v=clamp((y-1.398)/.063,0,1);
  p[1]-=max(0,cos(a))**4*v*.032;
  p[2]+=.012*pow(v,1.8)*max(.0,cos(a));
  return k*(1.-v*.09)
 });
 // Close-fitting stand, turn-down leaves, reinforced placket and shell buttons.
 const collar=host?accent:coach?topColor:guide&&!root.userData.onHoliday?'#edc578':c1(shirt,1.13);
 bone=1;
 contour([0,1.411,offset*.43],[[.0,.099,.093],[.012,.093,.085],[.044,.077,.076],[.062,.071,.076],[.066,.065,.071],[.067,.058,.068]],collar,46,(p,a)=>{
  p[1]-=.060*pow(max(cos(a),0),4);p[2]+=.012*max(.0,cos(a));return .81+.15*sin(2*a)
 });
 if(!vestOn){
  for(let s of [-1,1]){
   let along=[[s*.006,1.363,.127*shirtW],[s*.015,1.369,.123*shirtW],[s*.033,1.41,.110*shirtW],[s*.054,1.46,.073*shirtW],[s*.064,1.473,.002]];
   let outer=[[s*.071,1.325,.144*shirtW],[s*.082,1.346,.130*shirtW],[s*.099,1.409,.094*shirtW],[s*.079,1.451,.057*shirtW],[s*.073,1.461,-.021]];
   panel(along,outer,host?accent:collar,6,.009);piping(outer,.00174,host?milk:c1(shirt,.68));
   piping(along,.0021,c1(collar,1.19));
  }
  const edge=[];for(let [h,z] of [[1.006,.132],[1.045,.137],[1.104,.125],[1.153,.132],[1.206,.143],[1.244,.157],[1.281,.155],[1.323,.138]]){
   edge.push([.012,h,z*shirtW+offset*.45])
  }
  panel(edge,edge.map(([x,y,z])=>[-x,y,z]),c1(shirt,1.014),4,.004);
  for(let i=1;i<=6;i++){
   layer=4;bulb(0,edge[i][1],edge[i][2]+.005,.0056,.0056,.0027,i===4?gold:linen,12)
  }
  layer=0;
  if(guide||blue||ranger||coach){
   const px=.104*shirtW;
   panel([[px-.04,1.17,.125*shirtW],[px-.05,1.226,.141*shirtW],[px-.053,1.274,.154*shirtW]],[[px+.037,1.178,.084*shirtW],[px+.039,1.227,.104*shirtW],[px+.038,1.27,.111*shirtW]],c1(shirt,.93),5,.005);
   panel([[px-.054,1.251,.151*shirtW],[px-.052,1.276,.155*shirtW]],[[px+.041,1.248,.105*shirtW],[px+.04,1.277,.112*shirtW]],c1(shirt,1.084),6,.009);
   layer=4;bulb(px,1.251,.142*shirtW,.005,.005,.003,gold,10);layer=0
  }
 }
 if(guide||ranger||red||blue||operator||coach&&!vestOn){
  // Woven name tab with an enamel island mark and two small brass fasteners.
  const X=.118*shirtW,Y=1.26,Z=.137*shirtW+offset*.27;
  const A=(x,y,add=0)=>[X+x,Y+y,Z-.57*x+add];
  panel([A(-.043,.0),A(-.043,.022)],[A(.041,.0),A(.041,.022)],red?'#f7e5cb':blue?'#efd39d':'#32564e',5,.004);
  for(let j of [-1,1])bulb(...A(.036*j,.011,.005),.002,.002,.002,gold,7);
  for(let j of [-1,1]){
    let q=A(j*.004,.011,.0068);
    bulb(...q,.0055,.005,.002,j<0?'#c9493e':'#5b78ba',9)
  }
 }
 // An embroidered frangipani on the host's lapel.
 if(host||red){
  const cx=.095,cy=1.312,cz=.146;
  for(let j=0;j<6;j++){
   const a=TAU*j/6;
   bulb(cx+.012*sin(a),cy+.011*cos(a),cz-.008*sin(a),.01,.011,.006,red?'#efb0b2':linen)
  }
  bulb(cx,cy,cz+.008,.006,.006,.005,gold)
 }
 // Skirt panels flex with the gait. The hips keep the gathered waist anchored.
 bone=0;
 const skirtStart=pos.length/3,skirtEnd=female?(host?.484:red?.61:.573):.0;
 if(female&&!operator){
  const skew=(p,a,y)=>{
   const k=clamp((.954-y)/(.954-skirtEnd),0,1.09);
   const offset=.007*(.48+.87*k)*(sin(16*a+y*3)+.63*sin(a*27-y*4)+.29*cos(34*a+6*y));
   p[0]+=sin(a)*offset;p[2]+=cos(a)*offset;
   p[1]+=.003*cos(3*a)+.007*sin(a*5+.6)*k;
   return .976+13*offset-.115*k+.044*sin(6*a)
  };
  const wrap=[];
  for(let j=0;j<=18;j++){
   let k=j/18,y=skirtEnd+(.998-skirtEnd)*k;
   wrap.push([y,.233-.052*k-.029*pow(k,6),.162-.029*k-.018*pow(k,5),0,.014,.958-.06*cos(k*PI*2)])
  }
  layer=1;contour([0,0,0],wrap,shorts,84,skew);layer=0;
  for(let n of [0,.024]){
   let a=.231-.112*n;
   contour([0,0,0],[[skirtEnd+n,a+.005,.166-.076*n,0,.014],[skirtEnd+n+.007,a+.005,.166-.076*n,0,.014]],n?c1(shorts,1.62):linen,84,skew)
  }
  for(let j of [-1,1])piping([[j*.14,.98,.068],[j*.176,.93,.051],[j*.156,.86,.096]],.002,c1(shorts,.61))
 }else{
  contour([0,.92,.004],[[-.14,.134,.083],[-.112,.186,.135],[.006,.198,.148],[.073,.165,.126],[.084,.15,.115]],shorts,42)
 }
 const skirtCount=pos.length/3;
 layer=3;
 const belt=host?accent:ranger?strap:guide?'#945536':c1(shorts,.62);
 const bw=female?1:1.138;
 contour([0,0,0],[[.948,.175,.138,0,.004,.57],[.955,.179,.141,0,.004],[.992,.176,.143,0,.004],[1.003,.174,.14,0,.004]].map(([y,x,z,...a])=>[y,x*bw,z*bw,...a]),belt,52);
 layer=4;
 piping([[-.026,.993,.15*bw],[.022,.993,.15*bw],[.022,.955,.15*bw],[-.026,.955,.15*bw],[-.026,.993,.15*bw]],.0032,gold);
 piping([[.024,.973,.151*bw],[-.004,.973,.151*bw]],.0024,gold);
 for(let s of [-1,1]){
   layer=0;
   const id=s>0?4:10,ctr=joints[id].toArray();
   bone=p=>[id,1,clamp((1.437-p[1])*6.2+(abs(p[0])-.171)*3.,0.,1.)];
   const sleeveW=female?.978:1.1;
   const armShape=[[-.184,.071,.074],[-.174,.068,.078],[-.152,.069,.077],[-.143,.073,.08],
     [-.131,.075,.078],[-.115,.072,.081],[-.104,.073,.082],[-.087,.07,.081],[-.067,.072,.087],
     [-.046,.072,.089],[-.019,.073,.094],[.008,.074,.089],[.023,.069,.081],[.034,.061,.071],
     [.045,.05,.056],[.049,.038,.042],[.052,.027,.033],[.054,.008,.011],[.054,0,0]];
   contour(ctr,armShape.map(([h,x,z])=>[h,x*sleeveW,z]),topColor,44,(p,a,y)=>{
     const cap=clamp((y+.116)*6.37,0,1);
     const out=s*sin(a),inner=clamp(.47-.87*out,0,1);
     const roll=clamp((.054-y)*35.,0,1);
     let seedX=p[0],seedY=p[1],seedZ=p[2];
     const gathers9=gathers(p,a,y+1.38);
     p[0]=seedX+(p[0]-seedX)*roll;
     p[1]=seedY+(p[1]-seedY)*roll;
     p[2]=seedZ+(p[2]-seedZ)*roll;
     p[0]-=s*cap*cap*.023;
     p[1]-=cap*(.015*out+.007*inner)*roll+.006*(1.-roll);
     p[2]+=cos(a)*.0056*cap*inner*roll;
     return gathers9*(1.-.097*inner);
   });
   bone=id;
   contour(ctr,[[-.189,.069*sleeveW,.078],[-.184,.076*sleeveW,.084],[-.153,.077*sleeveW,.083],[-.147,.075*sleeveW,.08]],coach?accent:c1(shirt,1.12),40);
   for(let v of [-.18,-.157])contour(ctr,[[v,.077*sleeveW,.084],[v+.002,.077*sleeveW,.084]],host?accent:c1(shirt,.66));
   if(s>0){
    let pt=joints[id+2].toArray();layer=3;bone=id+1;
    contour(pt,[[.027,.03,.031],[.046,.032,.033]],female?gold:dark,22);
    layer=4;bulb(pt[0]+.034,pt[1]+.037,pt[2],.006,.016,.016,gold);
    bulb(pt[0]+.039,pt[1]+.037,pt[2],.005,.013,.013,'#203e46')
   }
   if(!female||operator){
    layer=0;bone=p=>[id+3,0,clamp((.969-p[1])*6.,0,1.)];
    const bottom=operator?.546:coach?.627:.575;
    const cut=[ [bottom,.098,.128],[bottom+.013,.099,.129],[bottom+.041,.095,.124],[.684,.101,.14],[.738,.102,.146],[.815,.098,.155],[.914,.106,.149],[.948,.088,.13],[.969,.074,.105] ];
    const a=[.098*s,0,.005];
    contour(a,cut,shorts,50,(p,k,y)=>{let f=cos(13*k-7*y)+.4*sin(23*k+y*17);p[2]+=.004*f*cos(k);p[0]+=.003*f*sin(k);return .94+.06*f});
    contour(a,[[bottom,.101,.131],[bottom+.012,.102,.133]],c1(shorts,1.36),40);
    if(ranger){
     panel([[s*.174,.66,.096],[s*.174,.776,.12]],[[s*.206,.696,.002],[s*.206,.779,.008]],c1(shorts,1.12));
     piping([[s*.17,.755,.117],[s*.201,.756,.06],[s*.208,.76,.011]],.005,c1(shorts,.71))
    }
   }
   // Separate leather uppers, cushioned collar, sole, stitched toe and cotton laces.
   layer=3;bone=id+5;
   const sole=ranger?'#3e3325':coach?'#282c2b':'#ab8659',leather=ranger?'#845a3e':coach?'#234051':female?'#f2dfbe':'#edece6';
   const ankle=joints[id+5].toArray();ankle[1]=0;
   contour(ankle,[[.007,.05,.126,0,.061],[.014,.057,.138,0,.061],[.036,.057,.139,0,.061],[.042,.051,.134,0,.061]],sole);
   contour(ankle,[[.033,.056,.138,0,.061],[.056,.057,.136,0,.061],[.075,.055,.125,0,.051],[.086,.051,.11,0,.041],[.103,.047,.079,0,.018],[.125,.043,.06],[.129,.042,.056],[.128,.034,.048]],leather);
   contour(ankle,[[.032,.058,.139,0,.061],[.042,.058,.139,0,.061]],coach?'#b96a3c':milk);
   for(let j=0;j<4;j++){
    let z=ankle[2]+.052+j*.018,y=.124-j*.008;
    piping([[ankle[0]-.03,y-.012,z],[ankle[0],y,z],[ankle[0]+.03,y-.012,z+.008]],.0027,ranger?'#e1bd84':linen)
   }
 }

 if(guide||ranger){
  bone=tailored;layer=3;
  let sideA=[[.134,1.426,-.053],[.139,1.436,.011],[.137,1.409,.089],[.105,1.358,.124],[.039,1.286,.156],[-.015,1.231,.154],[-.056,1.164,.125],[-.099,1.098,.11],[-.145,1.021,.106],[-.172,.959,.118]];
  if(ranger){
   sideA=sideA.map(([x,y,z])=>[x,y,z+(y>1.306?.018:.035)]);
   bone=1;contour([0,1.433,.009],[[0,.1,.094],[.017,.088,.085],[.038,.079,.081],[.054,.077,.082],[.055,.058,.079]],c1(shirt,.91),48,(p,a)=>{p[1]-=.018*max(0.,cos(a));return .97+.03*sin(a*5.)});
   bone=tailored
  }
  let sideB=sideA.map(([x,y,z])=>[x+.026,y-.008,z+.006]);
  panel(sideA,sideB,strap,4,.002);
  for(let e of [sideA,sideB])piping(e,.00111,c1(rope,.8));
  panel([[.144,1.418,-.045],[.131,1.32,-.09],[0,1.181,-.142],[-.137,1.027,-.095],[-.174,.946,.087]],[[.165,1.411,-.049],[.159,1.315,-.085],[.027,1.171,-.14],[-.109,1.016,-.103],[-.176,.94,.061]],strap);
  bone=0;
  contour([-.164,.905,.111],[[-.082,0,0],[-.075,.084,.044],[-.065,.099,.05],[.042,.104,.053],[.071,.094,.044],[.079,0,0]],strap);
  const panelA=[[-.253,.962,.144],[-.254,.923,.155],[-.242,.893,.152],[-.171,.875,.172]];
  const panelB=[[-.075,.962,.144],[-.074,.923,.155],[-.086,.893,.152],[-.157,.875,.172]];
  panel(panelA,panelB,c1(strap,1.23),10,.021);
  piping([...panelA,...panelB.reverse()],.00155,rope);
  layer=4;bulb(-.164,.901,.177,.012,.012,.005,gold)
 }
 if(vestOn){
  bone=1;layer=0;
  // The padded flotation panels follow the chest in cross-section. Webbing,
  // retroreflective tape and edging are sampled on the same curved surface.
  const vest=[
   [1.012,.028,.212,.176,.084,.058],
   [1.032,.012,.232,.182,.089,.072],
   [1.097,.012,.232,.187,.094,.078],
   [1.178,.012,.235,.192,.103,.079],
   [1.238,.012,.231,.204,.107,.073],
   [1.294,.014,.226,.197,.103,.071],
   [1.354,.051,.207,.166,.105,.063],
   [1.41,.077,.194,.119,.085,.035],
   [1.439,.088,.186,.077,.051,.02],
   [1.451,.09,.177,.014,.008,.015]
  ];
  function station(y){
   let j=1;while(j<vest.length-1&&vest[j][0]<y)j++;
   let a=vest[j-1],b=vest[j],f=(y-a[0])/(b[0]-a[0]);return a.map((q,i)=>q+f*(b[i]-q))
  }
  const point=(side,u,h,depth=0)=>{
    const [y,x0,x1,z0,z1,arc]=station(h);
    const edge=pow(abs(2*u-1),8);
    return [side*(x0+(x1-x0)*u),y,z0+(z1-z0)*u+arc*sin(u*PI)+depth-.009*edge]
  };
  function strip(s,y0,y1,u0,u1,depth,colour,nv=1){
   let prev;
   for(let j=0;j<=nv;j++){
    let q=[],v=j/nv,y=y0+v*(y1-y0);
    for(let k=0;k<=19;k++){
     let u=u0+(u1-u0)*k/19;
     q.push(vertex(point(s,u,y,depth),u*.25,v*(y1-y0),colour,.82+.17*sin(PI*u)+.032*cos(u*16.+2.*v)))
    }
    if(j)link(prev,q);prev=q
   }
  }
  for(let s of [-1,1]){
    strip(s,1.012,1.451,0,1,0,accent,32);
    const outline=[[],[]],closed=[[],[]];
    for(let v=0;v<=32;v++){
     let h=1.012+.439*v/32;
     for(let k of [0,1]){
      let q=point(s,k,h);outline[k].push(q);
      closed[k].push([q[0],q[1],k?.024:q[2]-.079])
     }
    }
    for(let k of [0,1]){
     panel(outline[k],closed[k],c1(accent,.76),6);
     piping(outline[k],.0054,'#612f25')
    }
    strip(s,1.287,1.354,.235,.733,.003,'#f4dca4',5);
    for(let h of [1.29,1.347])strip(s,h,h+.002,.232,.737,.0048,'#d5c586');
    for(let h of [1.087,1.212])strip(s,h,h+.033,0.,1.,.006,'#172d39',3);
    for(let u of [.157,.83]){
     const thread=[];
     for(let j=0;j<21;j++)thread.push(point(s,u,1.044+.365*j/20,.001));
     piping(thread,.0011,'#b94621',4);
    }
    contour([s*.119,1.235,-.09],[[-.222,.06,.037],[-.19,.107,.084],[.023,.114,.081],[.134,.097,.069],[.192,.069,.056,0,.058],[.219,.047,.038,0,.081]],accent,34);
  }
  layer=3;
  for(let h of [1.087,1.212]){
   const z=point(1,.105,h)[2]+.018;
   panel([[-.039,h-.005,z],[-.039,h+.039,z]],[[.039,h-.005,z],[.039,h+.039,z]],'#152933');
   piping([[-.026,h,z+.002],[-.026,h+.034,z+.002],[.018,h+.034,z+.002],[.018,h,z+.002],[-.026,h,z+.002]],.0035,'#40525a',6);
   piping([[.01,h+.017,z+.003],[.035,h+.017,z+.003]],.005,'#42575c')
  }
  const tape=[];for(let k=0;k<=25;k++){let h=1.023+k*.0098;tape.push([0,h,point(1,0,h)[2]+.009])}
  piping(tape,.009,'#253c42');
  contour([0,1.445,.007],[[-.031,.099,.088],[0,.083,.084],[.026,.078,.076],[.045,.069,.068],[.052,.058,.068]],shirt,48)
 }

 const head=joints[3].toArray();bone=3;
 // The moving lip edges have a narrow opening. Close the volume behind
 // them on the head joint so the bright scenery cannot shine through.
 const [lipY,lipZ]=({red:[1.5469,.1215],blue:[1.5373,.1495],guide:[1.5451,.1217],
    host:[1.5479,.122],ranger:[1.5404,.1476],coach:[1.5512,.1426]})[type];
 layer=3;
 bulb(0,lipY,lipZ-.013,.024,.006,.009,'#692f2a',18);
 bulb(0,head[1]-.034,head[2]+.069,.026,.017,.014,'#421916',16);
 // A shallow dental arch becomes visible during conversation.
 for(let i=0;i<6;i++){
  let q=i-2.5,x=q*.00693;
  bulb(x,head[1]-(female?.030:.028)+q*q*.00052,head[2]+.089-.000826*q*q,.00392,.00586,.0032,'#d5beac',10);
 }
 bulb(0,head[1]-.044,head[2]+.078,.016,.006,.004,'#915044',16);
 // Irregular fine locks beside the temple frame the cheeks below the hat brim.
 if(guide||red){
  for(const side of [-1,1]){
   for(let j=0;j<15;j++){
    const path=[],radii=[],c=j*.00059;
    for(let k=0;k<16;k++){
     const u=k/15,q=sin(u*PI);
     const xx=(.054+.019*q+.018*u+.0022*sin(8*u+phase)+c*(1-u*.53))*side;
     const yy=1.664-(.073+.015*sin(2.5*j)+.025*(j%3===0))*u;
     const zz=head[2]+.076-.052*u-.013*sin(2.71*u)-.78*c+.002*sin(j*.92);
     path.push([xx,yy,zz]);
     radii.push(.00032+.0031*pow(1.-u,.86))
    }
    piping(path,radii,j%4?'#2c1a16':'#472c1e',4)
   }
  }
 }

 if(female){
  layer=4;
  for(let s of [-1,1]){
   const x=s*.079,z=head[2]+.02,y=head[1]-.007;
   bulb(x,y,z,.0048,.005,.0047,gold,10);
   const loop=[];for(let i=0;i<=20;i++)loop.push([x+.004*sin(i*PI/10),y-.012+.012*cos(i*PI/10),z+.009*sin(i*PI/10)]);
   piping(loop,.00113,gold);bulb(x,y-.026,z,.0044,.0053,.0041,linen)
  }
 }
 if(straw){
  let r=guide?.181:ranger?.148:.168,hat=ranger?'#907048':'#e1c48e';
  const origin=[0,1.668,head[2]-.011];
  layer=2;
  function brim(p,a,y,i){
    const d=clamp((hypot(p[0],p[2]-origin[2])-.092)/.093,0,1);
    p[1]+=.005*cos(2*a+.14)+.008*sin(a)+.004*sin(4*a+1.43)*d-.014*d*d+.013*cos(a);
    return .94+.04*cos(103*a)+.025*cos(i*5.)
  }
  contour(origin,[[.004,.078,.099],[.002,.097,.115],[-.003,r-.042,r-.03],[-.018,r,r+.016],[-.014,r+.002,r+.017],[.0,r-.026,r-.021],[.008,.102,.121],[.013,.097,.117]],hat,84,brim);
  contour(origin,[[.006,.103,.124],[.024,.101,.121],[.058,.096,.115],[.082,.092,.112],[.09,.087,.101],[.09,.074,.088],[.078,.063,.081],[.084,0,0]],hat,66,brim);
  contour(origin,[[-.017,r+.002,r+.019],[-.012,r+.002,r+.018]],ranger?strap:c1(hat,.58),84,brim);
  layer=0;
  contour(origin,[[.008,.104,.125],[.03,.104,.123],[.04,.102,.121]],ranger?strap:red?shirt:'#976340',72,brim);
  contour(origin,[[.009,.105,.126],[.012,.105,.126]],ranger?rope:linen,72,brim);
  if(!ranger){
   const cx=.085,cy=1.7,cz=origin[2]+.078;
   for(let i=0;i<5;i++)bulb(cx+.008*sin(i*TAU/5),cy+.013*cos(i*TAU/5),cz-.008*sin(i*TAU/5),.008,.009,.008,linen);
   bulb(cx+.007,cy,cz+.006,.006,.006,.006,gold)
  }
 }else if(blue||coach){
  layer=0;
  const org=[0,1.676,head[2]-.008],hat=blue?shirt:'#203d4b';
  contour(org,[[-.035,.095,.113],[-.023,.095,.116],[.021,.096,.116],[.045,.081,.095],[.063,.033,.039],[.067,0,0]],hat,60,(p,a)=>{p[1]+=.013*cos(a);return .96+.037*cos(a*6)});
  bulb(0,1.743,org[2],.009,.006,.01,hat);
  let prev;
  for(let i=0;i<=16;i++){
   const a=i/16,row=[];
   for(let j=0;j<=36;j++){
    const x=(j-18)/18,zz=.04+(1.-x*x)*(.067+.084*a)+.026*a;
    row.push(vertex([x*.093,1.664-.031*x*x-.008*a,zz+org[2]],x*.107,a*.097,hat))
   }
   if(i)link(prev,row);prev=row
  }
  bulb(0,1.696,org[2]+.115,.014,.014,.003,accent)
 }else{
  let cx=.079,cy=1.628,cz=head[2]+.062;
  for(let i=0;i<5;i++)bulb(cx+.011*sin(i*TAU/5),cy+.015*cos(i*TAU/5),cz-.011*sin(i*TAU/5),.010,.011,.008,milk);
  bulb(cx+.007,cy,cz+.006,.006,.006,.006,gold)
 }
 for(let [attr,a,k] of [['position',pos,3],['color',cols,3],['uv',uvs,2],['sewing',kinds,1],['skinWeight',weights,4]])geom.setAttribute(attr,new T.Float32BufferAttribute(a,k));
 geom.setAttribute('skinIndex',new T.Uint8BufferAttribute(ids,4));geom.setIndex(index);geom.computeVertexNormals();
 // The shader closure outlives its garment builder. The typed attributes
 // already own a copy of every value, including the original skin weights.
 for(const scratch of [pos,cols,index,weights,ids,uvs,kinds])scratch.length=0;
 const pattern={source:geom,start:skirtStart*3,end:skirtCount*3,y0,female:female&&!operator};
 if(garmentPatterns10.size>=12)garmentPatterns10.delete(garmentPatterns10.keys().next().value);
 garmentPatterns10.set(patternKey,pattern);
 return fitGarment10(pattern,dress,mat,phase)
}
function fitGarment10({source,start,end,y0,female},dress,mat,phase){
 const geom=new T.BufferGeometry();
 for(const name in source.attributes){
   const attr=source.attributes[name];
   // Guests9 tints individual travellers. A folded skirt also changes local
   // positions at every pose. Never let either write back to the pattern.
   geom.setAttribute(name,name==='color'||(female&&name==='position')?attr.clone():attr)
 }
 geom.setIndex(source.index);
 dress(geom,mat,'uniform');
 if(!female)return null;
 const dest=geom.getAttribute('position');
 const rest=source.attributes.position.array.subarray(start,end);
 return (time,bend,motion,chair,swimming)=>{
   for(let i=start,k=0;i<end;i+=3,k+=3){
     let x=rest[k],dy=rest[k+1]-y0,z=rest[k+2],fall=max(.0,-dy);
     let shift=clamp(-x*8.1,-1.,1.);
     let wave=sin(7.*x+time*3+phase);
     if(chair||swimming){
      let phi=clamp(fall*8.,0.,1.)*(chair?1.325:-.23);
      const b=dy;dy=b*cos(phi)+z*sin(phi);z=z*cos(phi)-b*sin(phi)
     }else z+=fall*(.335*shift*bend+.136*motion*Math.sign(z)+.029*wave);
     dest.array[i+1]=dy+y0;dest.array[i+2]=z
   }
   dest.clearUpdateRanges?.();dest.addUpdateRange?.(start,end-start);dest.needsUpdate=true
 }
}
