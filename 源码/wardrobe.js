// All appointments use the same four rigs as the promenade. Store the
// pattern and palette on the lane, independent of the actor assigned this
// frame. An unstaffed customer slot never borrows a uniform.
const CounterWear103=(()=>{
 const white=0xfff7e8,brass=0xd3a86c,navy=0x24394d,ink=0x283640;
 function outfit(id,name,shape,shirt,body,pants,trim,scarf,task,hat=white){
    const ceremonial=shape==='host',bib=shape==='apron'||shape==='bake';
    const pieces=new Set(['all','duty',shape,ceremonial?'vest':'buttoned']);
    if(bib)pieces.add('bib');
    if(bib||shape==='cook'||shape==='tea')pieces.add('wrap');
    if(shape!=='cook'&&shape!=='bake')pieces.add('badge');

    if(shape==='bake'||shape==='cook'||shape==='grill')pieces.add('band');
    if(shape==='grill'){pieces.add('wrap');pieces.add('cook');pieces.delete('badge')}
    if(ceremonial)pieces.add('knot');
    const pigment={shirt,body,pants,trim,scarf,hat,bib:trim,shoe:0x302e2a,
        edge:brass,line:shape==='cook'||shape==='grill'?navy:white,band:shape==='deck'?trim:body};
    for(const key of Object.keys(pigment))pigment[key]=new T.Color(pigment[key]);
    return {id,name,shape,task,pieces,pigment}
 }
 const all=[null,
   outfit(1,'海湾礼宾','host',white,0x203c51,navy,brass,0xc55e42,'welcome'),
   outfit(2,'商街顾问','host',0xf1f1e6,0x215859,ink,0xbdd6c8,0xd99959,'show'),
   outfit(3,'热厨','cook',white,white,ink,0x263443,0x305463,'cook'),
   outfit(4,'烘焙','bake',0xfff4d9,0xfff4d9,0x554539,0xa25431,0xf6cd8a,'pack',0xf7e0be),
   outfit(5,'咖啡与调饮','apron',0xf4e9d4,0xf4e9d4,0x2c3738,0x62392b,0xe3ae6e,'pour'),
   outfit(6,'茶席','tea',0x88a493,0x88a493,0x2b4645,0x244647,0xf7dca4,'pour'),
   outfit(7,'医护','clinic',0xc7ede9,0xc7ede9,0x3c7376,0x276c73,0x287470,'check'),
   outfit(8,'水上俱乐部','deck',0x226478,0x226478,navy,0xf5e5c8,0xf67841,'show'),
   outfit(9,'工坊与花艺','apron',0xeee4ce,0xeee4ce,0x323f48,0x345b54,0xe4bb7f,'pack'),
   outfit(10,'芳疗','tea',0xe5d8bd,0xe5d8bd,0x646950,0x596e56,0x8f5139,'welcome'),
   outfit(11,'生鲜与补给','apron',0xd3e4df,0xd3e4df,ink,0x23576b,0xebd7ac,'pack'),
   outfit(12,'票务与航务','deck',white,white,0x283a54,0x24527a,0xbf853e,'check'),
   outfit(13,'银行与邮务','host',0xd0e3ef,0x304362,0x26344b,0xbbcbd0,0x467ea0,'check'),
   outfit(14,'厅面','host',white,0x443939,0x342c30,0xd5b790,0xa84432,'welcome'),
   outfit(15,'明档主厨','grill',white,white,ink,0x263443,0x305463,'grill')
 ];
 function select(l){
    if(!l.post&&!l.client?.uniform&&l.kind!=='店员'&&l.kind!=='礼宾')return null;
    const k=l.kind;
    if(k==='明档主厨'&&l.to==='P')return all[15];
    if(/主厨|炙烤|备餐|配餐/.test(k))return all[3];
    if(/面包|糕点|西点/.test(k))return all[4];
    if(/咖啡|手冲|调饮/.test(k))return all[5];
    if(/茶席|茶师|茶点/.test(k))return all[6];
    if(/护士|药房|理疗/.test(k)||/^(hospital|pharmacy)$/.test(l.to))return all[7];
    if(/泳池|艇|水庭|教练|净巾|环湾值守/.test(k))return all[8];
    if(/花艺|工坊|制皂|染灯|印工|礼品/.test(k))return all[9];
    if(/芳疗|水疗/.test(k))return all[10];
    if(/鱼铺|补给|鲜果|理货/.test(k))return all[11];
    if(/船务|航务|调度|售票|海图/.test(k))return all[12];
    if(/邮务|^柜员$/.test(k))return all[13];
    if(/厅领班|餐饮|明档|迎席|浮光待客/.test(k))return all[14];
    if(/礼宾|前台|行李/.test(k))return all[1];
    if(l.store!==undefined)return all[[5,9,9,11,2,2,14,6][l.store]||2];
    if(l.client?.uniform){
       const counter=l.story||'';
       if(/咖啡|饮品|甜品/.test(counter))return all[5];
       if(/早餐|西点|烘焙/.test(counter))return all[4];
       if(/茶室|茶香/.test(counter))return all[6];
       if(/花艺|手作/.test(counter))return all[9];
       if(/鲜食|市集/.test(counter))return all[11]
    }
    return all[2]
 }
 // Civic tellers use the existing collared cut and hand posture.
 // Their two permanent counters can use separate uniforms without
 // increasing the 64-vector palette for passing, instanced pedestrians.
 const postal=outfit(13,'双莓邮务','host',0xffeed7,0x8b3431,0x43343b,0xefa75d,0x22645a,'check');
 return {all,select,postal}
})();

// All sheets share the original skeleton, skin material and vertex buffers.
// Swap the triangle list only when a pool slot changes hands. Identical cuts
// share their immutable indices; spare hats and straps are never submitted.
function fitCounter103(root,pattern,geom){
 const {ranges,weights,indices,guest,options}=pattern.crew;
 const attr=geom.attributes.color,base=pattern.source.attributes.color.array;
 const data=attr.array;
 let current=null;
 geom.setIndex(guest);
 root.userData.serviceSet103=kit=>{
    if(current===kit)return;
    current=kit;root.userData.station103=kit?.id||0;
    root.userData.hatShadow103.value=kit?Number(kit.pieces.has('band')):+root.userData.savedHat103;
    data.set(base);
    if(!kit)geom.setIndex(guest);
    else{
       let chosen=options.get(kit.shape);
       if(!chosen){
          const keep=ranges.filter(r=>kit.pieces.has(r.cut));
          const out=new Uint16Array(keep.reduce((n,r)=>n+r.count,0));
          let offset=0;
          for(const r of keep){
            out.set(indices.subarray(r.start,r.start+r.count),offset);
            offset+=r.count
          }
          chosen=new T.BufferAttribute(out,1);options.set(kit.shape,chosen)
       }
       geom.setIndex(chosen);
       for(const part of ranges){
          const tint=kit.pigment[part.tone];
          if(!tint||!kit.pieces.has(part.cut))continue;
          for(let i=part.a;i<part.b;i++){
             const s=weights[i];
             data[3*i]=tint.r*s;data[3*i+1]=tint.g*s;data[3*i+2]=tint.b*s
          }
       }
    }
    attr.needsUpdate=true
 }
}

// Garment panels, rolled hems, woven hats and leather details share a single
// draw call per character. Each vertex is bound in the neutral human frame.
// Shape, joint weights and UVs are fixed for a given uniform. Keep the
// neutral pattern out of the scene. Each actor has its own material,
// dye and, for animated garments, vertex normals and positions.
const garmentPatterns10=new Map(),skirtSides10=84,skirtRows10=18;
function tailor({root,joints,bones,dress,guide,host,ranger,coach,red,blue,female,straw,shirt,accent,shorts,phase,type}){
 const linen='#ffefcf',dark='#3f3028',gold='#d7a653',milk='#fff8eb',rope='#c39961',strap=ranger?'#673d28':'#97472f';
 const c1=(hex,m=1)=>new T.Color(hex).multiplyScalar(m);
 const mat=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:23,specular:0x1b1814});
 mat.defines={PORTRAIT_9:1};
 const clothing={value:0},player=red||blue,baseTone=c1(shirt);
 const yokeTone103=new T.Color();
 if(player)root.userData.yokeTone103=yokeTone103;
 if(player)root.userData.fabric103=baseTone;
 if(red||blue)root.userData.islandShirt9=clothing;
 else root.userData.visitorDye=clothing;
 mat.name='Hand-sewn linen';mat.customProgramCacheKey=()=>'islander-clothes';
 mat.onBeforeCompile=s=>{

  FaceArt103.neckline(s,type,true);
  s.uniforms.yokeTone103={value:yokeTone103};
  s.uniforms.dye9=clothing;s.uniforms.base9={value:baseTone};
  s.uniforms.warp={value:islandTextures.fabric};s.uniforms.yarn={value:islandTextures.fabricN};s.uniforms.spool={value:lut};
  s.vertexShader='attribute float sewing; varying vec3 fabricUV; varying vec3 stitch;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   fabricUV=vec3(uv,sewing);stitch=position;`);
  s.fragmentShader='varying vec3 fabricUV; varying vec3 stitch;uniform sampler2D warp,yarn,spool;uniform float dye9;uniform vec3 base9,yokeTone103;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float fabricType=fabricUV.z;
   vec2 coords=fabricUV.xy;
   vec3 wood=texture2D(spool,stitch.xy*1.9+stitch.zy*vec2(1.,.2)).rgb;
   float result=1.;
   vec2 relief=vec2(0.);
   float sharpness=1.-smoothstep(2.1,7.,length(vViewPosition));
   vec2 patterns=coords*2.86;
   if(fabricType>5.5){
     // Extend the skinned neck beneath the notch. Preserve the pigment
     // selected in the wardrobe when changing body and complexion.
     diffuseColor.rgb=neckline103(diffuseColor.rgb*yokeTone103,stitch);
   }else if(fabricType>4.5){
     float weft=abs(fract(coords.x*21.)-.5);
     float aa=clamp(fwidth(coords.x)*14.,.005,.22);
     float pin=1.-smoothstep(.034-aa,.045+aa,weft);
     float k=1.-smoothstep(2.3,8.1,length(vViewPosition));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.91,.946,.999),.86*mix(.079,pin,k));
     result=.878+.343*texture2D(warp,stitch.xy*2.21).y;
     relief=(texture2D(yarn,stitch.xy*2.21).xy-.5)*.266;
   }else if(fabricType<1.5){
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
    specularStrength=fabricType>5.5?.026:fabricType>4.5?.16:fabricType>3.5?1.4:fabricType>2.5?.48:.18;
   `).replace('#include <lights_phong_fragment>',`#include <lights_phong_fragment>
    if(fabricType>3.5&&fabricType<4.5){material.specularColor=vec3(.46,.368,.27);material.specularShininess=71.;}
   `).replace('#include <opaque_fragment>',`
    float edge=1.-abs(dot(normalize(vViewPosition),normal));
    if(fabricType<5.5)outgoingLight+=diffuseColor.rgb*(.027+edge*edge*.151);
    #include <opaque_fragment>`)
 };
 // The same skeleton works at the boat dock, at a reception counter
 // and in town. Only the water-sports instructor wears flotation gear.
 const vestOn=!!root.userData.flotation;
 const pool=root.userData.staffRole==='counterPool';
 const operator=root.userData.staffRole==='driver';
 const patternKey=[type,+root.userData.onHoliday,+vestOn,+operator,shirt,accent,shorts,+pool].join('/');
 const known=garmentPatterns10.get(patternKey);
 if(known)return fitGarment10(known,dress,mat,phase,bones,root);
 const geom=new T.BufferGeometry(),pos=[],cols=[],index=[],weights=[],ids=[],uvs=[],kinds=[];
 // A range records both triangle and vertex boundaries, not object names.
 // These extra sheets are cut only for the four reusable crowd templates.
 const crew=pool?{ranges:[],shades:[],options:new Map()}:null,sides103=[-1,1];
 function cut(kind,tone){
    if(!crew)return;
    const last=crew.ranges.at(-1);
    if(last){last.count=index.length-last.start;last.b=pos.length/3}
    if(kind!=='end')crew.ranges.push({cut:kind,tone,start:index.length,a:pos.length/3})
 }
 const cuts=player?Style103.pieces({red,shirt,shorts,pos,index}):null;
 const piece=cuts?.start||(()=>{});
 piece('casual','shirt');
 let bone=1,layer=0;
 function vertex(a,u,v,tone,factor=1,bind=bone){
  const off=pos.length/3,t=c1(tone,clamp(factor,.16,1.22));
  if(crew)crew.shades.push(clamp(factor,.16,1.22));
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
 const y0=joints[0].y;
 const topColor=vestOn?'#27495d':shirt;
 const tailored=(p)=>[1,0,clamp((p[1]-.934)*8.6,0,1)];
 bone=tailored;
 const sizes=[[.957,.143,.098,0,.002,.72],[.988,.149,.105],[1.021,.166,.13],[1.046,.155,.132],[1.063,.164,.125],[1.111,.15,.118],[1.152,.151,.125],[1.206,.164,.136],[1.244,.173,.149],[1.279,.178,.147],[1.32,.185,.126],[1.362,.187,.108],[1.398,.198,.102],[1.413,.188,.095],[1.424,.165,.088],[1.436,.141,.084],[1.448,.109,.08],[1.459,.072,.076],[1.46,.046,.06],[1.46,0,0]];
 cut('all','body');
 contour([0,0,0],sizes.map(([y,a,b,x=0,z=0,l=1])=>[y,a*shirtW,b*shirtW,x,z+offset*.45,l]),topColor,68,(p,a,y)=>{
  const k=gathers(p,a,y);
  const v=clamp((y-1.398)/.063,0,1);
  p[1]-=max(0,cos(a))**4*v*.032;
  p[2]+=.012*pow(v,1.8)*max(.0,cos(a));
  return k*(1.-v*.09)
 });
 cut('guest');
 if(player)Style103.neckwear({sizes,width:shirtW,offset,shirt,panel,piping,contour,bulb,start:piece,ink:blue});
 piece('shirt','shirt');
 // Close-fitting stand, turn-down leaves, reinforced placket and shell buttons.
 const collar=host?accent:coach?topColor:guide&&!root.userData.onHoliday?'#edc578':c1(shirt,1.13);
 bone=1;
 contour([0,1.411,offset*.43],[[-.025,.124,.101],[.0,.121,.102],[.012,.103,.102],[.044,.087,.098],[.062,.081,.094],[.066,.075,.089],[.067,.056,.078],[.056,.047,.069]],collar,46,(p,a)=>{
  p[1]-=.043*pow(max(cos(a),0),4);p[2]+=.012*cos(a);return .81+.15*sin(2*a)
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
 cut('all','pants');
 piece('skirt','shorts');
 const bodice=index.length;
 // Skirt panels flex with the gait. The hips keep the gathered waist anchored.
 bone=0;
 const skirtStart=pos.length/3,hasSkirt=female&&!operator||blue;
 const skirtEnd=hasSkirt?(host?.484:red?.658:.573):0;
 let skirtCount=skirtStart;
 const target={pos,cols,index,weights,ids,uvs,kinds};
 if(player){
    Atelier103.stitch('skirt-'+type,'skirt',piece,target);
    skirtCount=pos.length/3;
    layer=0;
  if(red)contour([0,0,.01],[[.947,0,0],[.952,.122,.082],[.98,.125,.087],[.99,0,0]],c1('#de5962',.65),26);
  else contour([0,0,.002],[[.947,0,0],[.952,.132,.09],[.98,.143,.103],[.99,0,0]],shorts,26)
 }else if(hasSkirt){
  const skew=(p,a,y)=>{
   const k=clamp((.954-y)/(.954-skirtEnd),0,1.09);
   const offset=.007*(.48+.87*k)*(sin(16*a+y*3)+.63*sin(a*27-y*4)+.29*cos(34*a+6*y));
   p[0]+=sin(a)*offset;p[2]+=cos(a)*offset;
   p[1]+=.003*cos(3*a)+.007*sin(a*5+.6)*k;
   return .976+13*offset-.115*k+.044*sin(6*a)
  };
  const wrap=[];
  for(let j=0;j<=skirtRows10;j++){
   let k=j/skirtRows10,y=skirtEnd+(.998-skirtEnd)*k;
   wrap.push([y,.233-.052*k-.029*pow(k,6),.162-.029*k-.018*pow(k,5),0,.014,.958-.06*cos(k*PI*2)])
  }
  layer=1;contour([0,0,0],wrap,shorts,skirtSides10,skew);layer=0;
  for(let n of [0,.024]){
   let a=.231-.112*n;
   contour([0,0,0],[[skirtEnd+n,a+.005,.166-.076*n,0,.014],[skirtEnd+n+.007,a+.005,.166-.076*n,0,.014]],n?c1(shorts,1.62):linen,skirtSides10,skew)
  }
  skirtCount=pos.length/3;
  // A sewn lining closes the waistband from the inside. The hem stays
  // open for the legs, including in the side view from a lower seat.
  contour([0,0,.002],[[.947,0,0],[.952,.139,.088],
      [.966,.147,.099],[.985,.145,.104],[.987,0,0]],c1(shorts,.68),26)
 }
 if(!hasSkirt){
  contour([0,.92,.004],[[-.14,.134,.083],[-.112,.186,.135],[.006,.198,.148],[.073,.165,.126],[.084,.15,.115]],shorts,42)
 }
 layer=3;
 cut('guest');
 const bw=female?1:1.138;
 piece('belt','shorts');
 if(player){
   Atelier103.stitch('belt-'+type,'belt',piece,target);
   if(red)Atelier103.stitch('waist-red','waist',piece,target)
 }
 else{
 const belt=host?accent:ranger?strap:guide?'#945536':c1(shorts,.62);
 contour([0,0,0],[[.948,.175,.138,0,.004,.57],[.955,.179,.141,0,.004],[.992,.176,.143,0,.004],[1.003,.174,.14,0,.004]].map(([y,x,z,...a])=>[y,x*bw,z*bw,...a]),belt,52);
 layer=4;
 piping([[-.026,.993,.15*bw],[.022,.993,.15*bw],[.022,.955,.15*bw],[-.026,.955,.15*bw],[-.026,.993,.15*bw]],.0032,gold);
 piping([[.024,.973,.151*bw],[-.004,.973,.151*bw]],.0024,gold);
 }
 for(let s of [-1,1]){
   layer=0;
   cut('all','shirt');
   piece('casual','shirt');
   const id=s>0?4:10,ctr=joints[id].toArray();
   bone=p=>[id,1,clamp((1.437-p[1])*6.2+(abs(p[0])-.171)*3.,0.,1.)];
   const sleeveW=female?.885:.966;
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
   cut('all','shirt');
   contour(ctr,[[-.189,.069*sleeveW,.078],[-.184,.076*sleeveW,.084],[-.153,.077*sleeveW,.083],[-.147,.075*sleeveW,.08]],coach?accent:c1(shirt,1.12),40);
   cut('all','trim');
   for(let v of [-.18,-.157])contour(ctr,[[v,.077*sleeveW,.084],[v+.002,.077*sleeveW,.084]],host?accent:c1(shirt,.66));
   cut('guest');
   piece();
   if(s>0){
    let pt=joints[id+2].toArray();layer=3;bone=id+1;
    contour(pt,[[.027,.03,.031],[.046,.032,.033]],female?gold:dark,22);
    layer=4;bulb(pt[0]+.034,pt[1]+.037,pt[2],.006,.016,.016,gold);
    bulb(pt[0]+.039,pt[1]+.037,pt[2],.005,.013,.013,'#203e46')
   }
   piece('shorts','shorts');
   if(!player&&(!female||operator)){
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
   if(player)continue;
   // Separate leather uppers, cushioned collar, sole, stitched toe and cotton laces.
   layer=3;bone=id+5;
   cut('all','shoe');
   const sole=ranger?'#3e3325':coach?'#282c2b':'#ab8659',leather=ranger?'#845a3e':coach?'#234051':female?'#f2dfbe':'#edece6';
   const ankle=joints[id+5].toArray();ankle[1]=0;
   contour(ankle,[[.007,0,0,0,.061],[.007,.05,.126,0,.061],[.014,.057,.138,0,.061],[.036,.057,.139,0,.061],[.042,.051,.134,0,.061]],sole);
   contour(ankle,[[.033,.056,.138,0,.061],[.056,.057,.136,0,.061],[.075,.055,.125,0,.051],[.086,.051,.11,0,.041],[.103,.047,.079,0,.018],[.125,.043,.06],[.129,.042,.056],[.128,.034,.048]],leather);
   contour(ankle,[[.032,.058,.139,0,.061],[.042,.058,.139,0,.061]],coach?'#b96a3c':milk);
   cut('all');
   for(let j=0;j<4;j++){
    let z=ankle[2]+.052+j*.018,y=.124-j*.008;
    piping([[ankle[0]-.03,y-.012,z],[ankle[0],y,z],[ankle[0]+.03,y-.012,z+.008]],.0027,ranger?'#e1bd84':linen)
   }
 }

 cut('guest');
 if(player){
   for(const cut of ['resort','shorts','trousers','canvas'])Atelier103.stitch(cut+'-'+type,cut,piece,target)
 }
 piece();
 if(guide||ranger){
  if(ranger){
   layer=0;bone=1;contour([0,1.433,.009],[[0,.1,.094],[.017,.088,.085],[.038,.079,.081],[.054,.077,.082],[.055,.058,.079]],c1(shirt,.91),48,(p,a)=>{p[1]-=.018*max(0.,cos(a));return .97+.03*sin(a*5.)});
  }
  bone=tailored;layer=3;
  // Cast onto the actual blouse once, while cutting the shared pattern.
  // This also clears the pocket flap, placket and buttons. Both edges
  // use the same torso/pelvis blend as the cloth underneath.
  const bins=[];
  for(let j=0;j<bodice;j+=3){
    const y=pos[3*index[j]+1],v=pos[3*index[j+1]+1],w=pos[3*index[j+2]+1];
    for(let k=Math.floor(50*min(y,v,w));k<=Math.floor(50*max(y,v,w));k++)(bins[k]??=[]).push(j)
  }
  function textile(x,y,side){
    let z=-1;
    for(const j of bins[Math.floor(50*y)]||[]){
       const a=index[j]*3,b=index[j+1]*3,d=index[j+2]*3;
       const X=pos[a],Y=pos[a+1],u=pos[b]-X,v=pos[b+1]-Y,m=pos[d]-X,n=pos[d+1]-Y;
       const area=u*n-v*m;if(abs(area)<1e-9)continue;
       const f=((x-X)*n-(y-Y)*m)/area,g=((y-Y)*u-(x-X)*v)/area;
       if(f<-.001||g<-.001||f+g>1.001)continue;
       const h=pos[a+2]*(1-f-g)+pos[b+2]*f+pos[d+2]*g;
       z=max(z,h*side)
    }
    return z
  }
  const path=new T.CatmullRomCurve3([
     [-.126,.969,.171],[-.109,1.029,.127],[-.081,1.089,.108],[-.044,1.162,.126],
     [.007,1.233,.161],[.043,1.277,.163],[.091,1.321,.135],[.126,1.41,.081],
     [.132,1.433,.056],[.129,1.446,.005],[.129,1.447,-.042],[.117,1.414,-.076],
     [.092,1.343,-.102],[.042,1.251,-.126],[-.042,1.161,-.118],[-.106,1.078,-.083],
     [-.155,1.015,-.061],[-.189,.983,-.036],[-.207,.964,.013],[-.219,.959,.083],[-.226,.958,.154]
  ].map(([x,y,z],i)=>new V(x*(i>1&&i<18?shirtW:1),y,z*shirtW+offset*.45)));
  const A=[],B=[],N=96;
  for(let i=0;i<=N;i++){
     const p=path.getPoint(i/N),t=path.getTangent(i/N);
     // The webbing wraps over the shoulder, then turns edge-on along
     // the bag. Its width stays constant through the return at the hip.
     const cross=new V(1,0,0).addScaledVector(t,-t.x).normalize();
     if(i>N*.82)cross.lerp(new V(0,1,0),min(1,(i/N-.82)/.076)).normalize();
     const a=p.clone().addScaledVector(cross,-.0143),b=p.clone().addScaledVector(cross,.0143);
     if(i/N<.403||i/N>.512&&i/N<.872){
       const side=i/N<.403?1:-1;
       const fit=q=>{
          const front=side>0&&q.y>1.22&&q.y<1.304;
          const lift=front?.009:.0066;
          q.z=side*max(side*q.z,textile(q.x,q.y,side)+lift)
       };
       fit(a);fit(b);
       const mid=textile(p.x,p.y,side)+.0056;
       const add=max(0,mid-side*(a.z+b.z)*.5)*side;
       a.z+=add;b.z+=add
     }
     A.push(a.toArray());B.push(b.toArray())
  }
  panel(A,B,strap,4,.0003);
  for(let edge of [A,B])piping(edge,.00113,c1(rope,.8),5);
  layer=4;
  const k=13;
  const pathAt=(i,t)=>A[i].map((x,j)=>x+t*(B[i][j]-x)+(j===2?.0022:0));
  piping([pathAt(k,-.077),pathAt(k,1.077),pathAt(k+2,1.077),pathAt(k+2,-.077),pathAt(k,-.077)],.00178,gold,6);
  piping([pathAt(k+1,-.035),pathAt(k+1,1.035)],.00138,gold);
  layer=3;bone=0;
  contour([-.164,.905,.144],[[-.082,0,0],[-.075,.084,.044],[-.065,.099,.05],[.042,.104,.053],[.071,.094,.044],[.079,0,0]],strap);
  const panelA=[[-.253,.962,.177],[-.254,.923,.188],[-.242,.893,.185],[-.171,.875,.205]];
  const panelB=[[-.075,.962,.177],[-.074,.923,.188],[-.086,.893,.185],[-.157,.875,.205]];
  panel(panelA,panelB,c1(strap,1.23),10,.021);
  piping([...panelA,...panelB.reverse()],.00155,rope);
  layer=4;bulb(-.164,.901,.210,.012,.012,.005,gold)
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

 cut('all');
 const head=joints[3].toArray();bone=3;
 // The moving lip edges have a narrow opening. Close the volume behind
 // them on the head joint so the bright scenery cannot shine through.
 const [lipY,lipZ]=FaceArt103.settings[type];
 layer=3;
 bulb(0,lipY,lipZ-.018,.018,.006,.009,'#692f2a',18);
 bulb(0,head[1]-.034,head[2]+.063,.018,.014,.011,'#421916',16);
 // Close the lateral corners as well as the central mouth. Keep this
 // recessed behind the vermilion so it never appears outside the smile.
 for(const side of [-1,1]){
   bulb(.0171*side,lipY+.001,lipZ-.0141,.0067,.0059,.0041,'#492329',12)
 }
 // A shallow dental arch becomes visible during conversation.
 for(let i=0;i<6;i++){
  let q=i-2.5,x=q*.0055;
  bulb(x,lipY+.0024+q*q*.00028,lipZ-.015-.0007*q*q,.00322,.00486,.00268,'#d5beac',10);
 }
 bulb(0,head[1]-.044,head[2]+.078,.016,.006,.004,'#915044',16);
 if(player){
   layer=3;
   Style103.eyewear({eyes:casts[type].eyes,piping,bulb,start:piece})
 }
 piece('temple');
 // Irregular fine locks beside the temple frame the cheeks below the hat brim.
 if(red){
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

 cut('guest');
 piece();
 if(female){
  layer=4;
  for(let s of [-1,1]){
   const x=s*.079,z=head[2]+.02,y=head[1]-.007;
   if(red){bulb(x,y,z,.0043,.0045,.0044,milk,14);continue}
   bulb(x,y,z,.0048,.005,.0047,gold,10);
   const loop=[];for(let i=0;i<=20;i++)loop.push([x+.004*sin(i*PI/10),y-.012+.012*cos(i*PI/10),z+.009*sin(i*PI/10)]);
   piping(loop,.00113,gold);bulb(x,y-.026,z,.0044,.0053,.0041,linen)
  }
 }
 piece('straw','shirt');
 if(straw||player){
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
  contour(origin,[[.008,.104,.125],[.03,.104,.123],[.04,.102,.121]],ranger?strap:player?shirt:'#976340',72,brim);
  contour(origin,[[.009,.105,.126],[.012,.105,.126]],ranger?rope:linen,72,brim);
  if(!ranger){
   const cx=.085,cy=1.7,cz=origin[2]+.078;
   for(let i=0;i<5;i++)bulb(cx+.008*sin(i*TAU/5),cy+.013*cos(i*TAU/5),cz-.008*sin(i*TAU/5),.008,.009,.008,linen);
   bulb(cx+.007,cy,cz+.006,.006,.006,.006,gold)
  }
 }
 piece('cap','shirt');
 if(player||coach){
  layer=0;
  const org=[0,1.676,head[2]-.003],hat=player?shirt:'#203d4b';
  const crown=[[-.032,.1,.121],[-.024,.101,.123],[-.011,.101,.125],[.013,.098,.12],[.031,.092,.108],[.047,.078,.095],[.061,.058,.069],[.071,.034,.041],[.075,0,0]];
  contour(org,crown,hat,66,(p,a,y)=>{p[1]+=.009*cos(a)*(1.-max(0,y)*12.6);return .946+.031*cos(a*6)});
  contour(org,[[-.032,.101,.124],[-.028,.102,.125],[-.021,.102,.126]],c1(hat,.75),66,(p,a)=>{p[1]+=.009*cos(a);return 1});
  for(let j=0;j<6;j++){
    const r=TAU*(j+.5)/6;
    piping(crown.slice(1).map(([y,w,d])=>[(w+.0007)*sin(r),org[1]+y+.009*cos(r)*(1.-max(0,y)*12.6),org[2]+(d+.001)*cos(r)]),.00094,c1(hat,1.21),5)
  }
  bulb(0,1.752,org[2],.009,.005,.009,hat);
  let prev;
  for(let i=0;i<=16;i++){
   const a=i/16,row=[];
   for(let j=0;j<=36;j++){
    const x=(j-18)/18,zz=.04+(1.-x*x)*(.067+.07*a)+.028*a;
    row.push(vertex([x*.097,1.661-.023*x*x-.014*a,zz+org[2]],x*.107,a*.097,hat))
   }
   if(i)link(prev,row);prev=row
  }
  const edge=[];for(let i=0;i<=36;i++){const x=i/18-1;edge.push([x*.097,1.647-.023*x*x,org[2]+.068+(1-x*x)*.137])}
  piping(edge,.0022,c1(hat,.66),6);
  bulb(0,1.693,org[2]+.12,.011,.01,.003,accent);
  bulb(.006,1.703,org[2]+.115,.005,.004,.003,'#95bc77')
 }else if(!straw&&!player){
  let cx=.079,cy=1.628,cz=head[2]+.062;
  for(let i=0;i<5;i++)bulb(cx+.011*sin(i*TAU/5),cy+.015*cos(i*TAU/5),cz-.011*sin(i*TAU/5),.010,.011,.008,milk);
  bulb(cx+.007,cy,cz+.006,.006,.006,.006,gold)
 }
 const guestEnd=index.length;
 if(crew){
   const raw='#ffffff',glint='#e7be76',origin=[0,0,0];
   // Trace pocket seams on the existing tapered blouse. A separate set of
   // flat rectangles on the chest would sink into the bust when it turns.
   function cloth(x,y,gap=.008,side=1){
      let j=1;
      while(j<sizes.length-3&&y>sizes[j][0])j++;
      const a=sizes[j-1],b=sizes[j],k=clamp((y-a[0])/(b[0]-a[0]),0,1);
      const w=(a[1]*(1-k)+b[1]*k)*shirtW,d=(a[2]*(1-k)+b[2]*k)*shirtW;
      const v=d*sqrt(max(.002,1-(x/w)**2)),z=offset*.45;
      return [x,y,z+side*(v+gap+.006*clamp((1.18-y)*5.2,0,1))]
   }
   function fabric(rows,dye=raw,gap=.008,n=10,side=1){
      let edge;
      for(const [y,u,v] of rows){
         const row=[];
         for(let j=0;j<=n;j++){
           const q=j/n,x=u+(v-u)*q;
           const rise=.0029*sin(PI*q);
           row.push(vertex(cloth(x,y,gap+rise,side),q*.22,y,dye,.83+.16*sin(PI*q)))
         }
         if(edge)link(edge,row);edge=row
      }
   }
   const turn=(rows,s)=>rows.map(([y,a,b])=>[y,a*s,b*s]);
   const hem=(rows,s,d=.014,tone=glint)=>piping(rows.map(([y,x])=>cloth(s*x,y,d)),.00165,tone);
   // Continuous pressed slacks, with the crease travelling along the shin
   // and the knee. The shorts and safari pockets belong to the guest cut.
   if(!female)for(const s of sides103){
      cut('duty','pants');layer=0;
      const k=s>0?7:13;
      bone=p=>p[1]>.788?[k,0,clamp((.965-p[1])*6.79,0,1)]:[k,k+1,clamp((p[1]-.443)*6.2,0,1)];
      const slices=[
        [.086,.061,.077,0,-.014,.63],[.092,.062,.079,0,-.016],[.101,.061,.078,0,-.016,.77],
        [.119,.059,.076,0,-.018],[.146,.061,.077,0,-.018],[.188,.056,.074,0,-.018],
        [.243,.061,.074,0,-.022],[.346,.071,.082,0,-.024],[.405,.070,.081,0,-.022],
        [.485,.071,.083,0,-.011],[.52,.072,.085,0,.001],[.541,.074,.091,0,.002],
        [.569,.078,.092,0,.005],[.622,.086,.101,0,.01],[.69,.091,.116,0,.01],
        [.766,.101,.133,0,.008],[.818,.107,.142,0,.004],[.88,.105,.147,0,.005],
        [.934,.098,.138,0,.006],[.962,.081,.123,0,.004]
      ];
      contour([s*.105,0,0],slices,raw,32,(p,a,y)=>{
         const fold=sin(6*a+29*y)+.49*cos(15*a-4*y),front=cos(a);
         if(coach){
            const e=clamp((y-.176)*6,0,1)*clamp((.633-y)*6,0,1);
            p[0]+=.014*e*sin(a);p[2]+=.014*e*cos(a)
         }
         p[2]+=.002*fold+.0043*pow(max(0,front),24);
         p[0]+=.0015*sin(a)*fold;
         return .97+.074*fold-.087*pow(max(0,front),42)
      })
   }
   cut('duty','pants');layer=0;bone=0;
   contour(origin,[[.945,.177*bw,.141*bw,0,.004,.72],[.963,.18*bw,.143*bw,0,.004],[1.006,.177*bw,.135*bw,0,.004]],raw,46);
   cut('duty','band');
   contour(origin,[[.953,.18*bw,.145*bw,0,.004,.68],[.961,.181*bw,.146*bw,0,.004],[.984,.181*bw,.145*bw,0,.004]],raw,46);

   // Waist apron with bias-bound edges and a folded check towel. The bib
   // is shaped on the chest, the lower panel is sewn to the pelvic ring.
   cut('wrap','bib');layer=1;
   const wrapAt=(y,q,raise=0)=>{
      const f=clamp((.993-y)/.381,0,1),x=q*(.171*bw+.022*f);
      const z=.006+.144*bw+.057*f+.013*(1-f)+(.009+.006*f)*cos(2.74*q)
             -.035*pow(abs(q),3)+.0034*f*cos(14*q+1.8*y)+raise;
      return [x,y+.004*f*sin(6*q+.2),z]
   };
   let prev;
   for(let j=0;j<=13;j++){
      const y=.615+.377*j/13,row=[];
      for(let i=0;i<=36;i++){
         const q=i/18-1;
         row.push(vertex(wrapAt(y,q),q*.205,y,raw,.862+.088*cos(14*q+1.8*y)+.04*(j>0)))
      }
      if(prev)link(prev,row);prev=row
   }
   contour(origin,[[.957,.185*bw,.151*bw,0,.004,.76],[.963,.186*bw,.153*bw,0,.004],[1.01,.183*bw,.15*bw,0,.004]],raw,56);
   cut('wrap','scarf');layer=0;
   for(const y of [.628,.637]){
      piping(Array.from({length:35},(_,i)=>wrapAt(y,i/17-1,.0027)),.00132,raw,5)
   }
   for(const s of sides103){
      piping(Array.from({length:10},(_,i)=>wrapAt(.62+i*.04,s*.982,.0031)),.00126,raw,5)
   }
   cut('wrap');layer=0;
   // The side towel bends over the belt and follows the apron front.
   const linenStrip=(q1,q2,high,low,col,rise)=>{
      let before;
      for(let j=0;j<=9;j++){
         const y=low+(high-low)*j/9,row=[];
         for(let i=0;i<=8;i++){
            const q=q1+(q2-q1)*i/8+.023*sin(y*11);
            const d=.0066+.004*cos(18*q)+rise+.009*clamp((y-.933)*29,0,1);
            row.push(vertex(wrapAt(y,q,d),q*.208,y,col,.853+.09*cos(18*q)))
         }
         if(before)link(before,row);before=row
      }
   };
   linenStrip(-.874,-.51,.985,.734,'#f4e6c8',.006);
   linenStrip(-.874,-.51,.773,.756,'#7b4936',.008);
   linenStrip(-.874,-.51,.747,.742,'#7b4936',.008);
   cut('bib','bib');bone=tailored;
   const bibRows=[[.991,-.168,.168],[1.02,-.151,.151],[1.05,-.14,.14],[1.066,-.13,.13],[1.111,-.115,.115],
       [1.152,-.098,.098],[1.206,-.093,.093],[1.244,-.092,.092],[1.273,-.09,.09]];
   fabric(bibRows,raw,.013,18);
   cut('bib','scarf');
   for(const s of sides103){
      let front=turn([[1.26,.058,.08],[1.28,.061,.083],[1.32,.068,.09],[1.362,.079,.101],
       [1.398,.09,.112],[1.425,.095,.117],[1.438,.095,.117]],s);
      fabric(front,raw,.013,4);
      fabric(front,raw,.013,4,-1);
      const at=side=>cloth(s*.106,1.438,.014,side);
      panel([at(1),[s*.108,1.452,-.005],at(-1)],[[s*.116,1.438,at(1)[2]],[s*.119,1.449,-.005],
        [s*.117,1.438,at(-1)[2]]],raw,4,.001);
      fabric(turn([[1.008,-.101,-.074],[1.113,-.041,-.013],[1.196,.006,.032],
        [1.255,.054,.084],[1.28,.061,.083]],s),raw,.018+s*.002,4,-1)
   }
   cut('bib');layer=4;
   for(const s of sides103)bulb(...cloth(.068*s,1.269,.023),.0051,.0051,.0034,glint,8);

   // Folded lapels, a short silk knot, brass piping and a welt pocket.
   cut('vest','shirt');bone=1;layer=0;
   fabric([[1.143,-.001,.001],[1.205,-.026,.026],[1.244,-.038,.038],[1.28,-.054,.054],
      [1.32,-.074,.074],[1.362,-.085,.085],[1.396,-.09,.09],[1.419,-.062,.062]],raw,.007,12);
   cut('vest','body');
   for(const s of sides103){
      const lapel=[[1.144,0,.002],[1.204,.024,.059],[1.244,.038,.078],[1.279,.052,.096],
        [1.32,.069,.126],[1.354,.077,.139],[1.362,.078,.121],[1.383,.079,.132],[1.404,.08,.126],[1.427,.074,.11]];
      fabric(turn(lapel,s),raw,.014,6);
      hem(lapel,s,.017);
      const welt=turn([[1.069,.082,.145],[1.076,.082,.145]],s);
      fabric(welt,'#f1dab0',.016,6)
   }
   layer=0;bone=tailored;
   const spine=[1.009,1.025,1.046,1.063,1.111,1.152,1.206,1.244,1.279,1.32,1.362,1.398].map(y=>[y,-.009,.009]);
   cut('cook','line');
   const border=spine.map(([y])=>[y,.064,.069]);
   fabric(border,raw,.013,4);
   cut('cook','trim');layer=3;
   for(let j=0;j<5;j++)for(const s of sides103){
      const y=1.076+j*.066;bulb(...cloth(.048*s,y,.013),.0068,.0068,.005,raw,8)
   }
   cut('vest','edge');layer=4;
   for(let j=0;j<3;j++)bulb(...cloth(0,1.025+.048*j,.017),.0062,.0062,.0046,raw,9);
   cut('tea','trim');layer=0;bone=1;
   fabric([[1.01,.104,.123],[1.048,.103,.119],[1.112,.086,.101],[1.152,.074,.089],[1.205,.049,.063],
           [1.244,.033,.049],[1.278,.016,.033],[1.32,-.004,.012],[1.365,-.026,-.011],[1.399,-.044,-.032]],raw,.013,6);
   for(let j=0;j<4;j++){
      const x=.027+j*.022,y=1.278-j*.05;
      piping([cloth(x-.017,y,.016),cloth(x,y,.02),cloth(x+.017,y,.011)],.00253,raw,6);
      bulb(...cloth(x,y,.024),.0047,.0045,.0037,raw,8)
   }
   cut('clinic','trim');layer=0;
   for(const s of sides103)fabric(turn([[1.281,.001,.016],[1.321,.024,.045],
      [1.362,.046,.065],[1.398,.057,.078],[1.438,.062,.084]],s),raw,.012,6);
   cut('clinic','shirt');
   fabric([[1.163,.066,.136],[1.21,.052,.141],[1.244,.053,.142],[1.26,.055,.136]],raw,.01,8);
   cut('clinic','trim');
   fabric([[1.244,.053,.142],[1.253,.055,.14]],raw,.013,7);
   cut('deck','trim');
   for(const s of sides103)fabric(turn([[1.257,.156,.169],[1.314,.129,.16],[1.365,.113,.153],
        [1.394,.102,.166],[1.428,.083,.109]],s),raw,.013,5);
   cut('deck','scarf');
   for(const y of [1.173,1.186])fabric([[y,-.137,.137],[y+.006,-.138,.138]],raw,.008,13);
   cut('deck','trim');fabric([[1.261,-.012,.012],[1.322,-.012,.012],[1.395,-.012,.012]],raw,.013,4);

   cut('duty','body');layer=0;bone=1;
   contour([0,1.41,offset*.55],[[0,.091,.091],[.017,.084,.082],[.043,.076,.079],[.066,.071,.074],[.068,.056,.069]],raw,42,
      (p,a)=>{p[1]-=.033*max(0,cos(a))**4;return .906+.067*cos(2*a)});
   cut('duty','trim');
   contour([0,1.467,offset*.55],[[0,.073,.078],[.006,.073,.078]],raw,42,
     (p,a)=>{p[1]-=.033*max(0,cos(a))**4;return 1});
   cut('vest','shirt');
   for(const s of sides103){
      fabric(turn([[1.332,.046,.051],[1.366,.018,.071],[1.401,.023,.086],[1.438,.044,.076]],s),raw,.023,7)
   }
   cut('knot','scarf');
   const main=female?-1:1;
   const sash=turn([[1.221,.071,.072],[1.25,.039,.088],[1.274,.022,.068],[1.319,-.006,.056],
     [1.356,-.019,.037],[1.394,-.03,.019]],main);
   if(female){
      fabric(sash,raw,.026,7);hem(sash,1,.031,'#ffe8b7');
      fabric(turn([[1.267,.025,.026],[1.29,-.01,.041],[1.321,-.026,.019],[1.369,-.025,.026]],main),raw,.032,6)
   }else{
      fabric([[1.151,-.001,.001],[1.176,-.021,.021],[1.203,-.022,.022],[1.243,-.019,.019],[1.28,-.014,.014],
        [1.322,-.012,.012],[1.362,-.014,.014],[1.399,-.02,.02]],raw,.019,6)
   }
   bulb(...cloth(0,1.358,.035),.025,.024,.014,raw);
   cut('knot');layer=4;
   piping([cloth(-.019,1.349,.044),cloth(.002,1.348,.05),cloth(.021,1.349,.044)],.0022,glint);
   // A 76 × 25 mm name badge with a twin enamel pin and two inset lines.
   cut('badge');layer=4;
   const badge=(u,y,d)=>cloth(.114*shirtW+u,1.283+y,d);
   const label=(u,v,y,z,d,col)=>panel([badge(u,y,d),badge(u,z,d)],[badge(v,y,d),badge(v,z,d)],col,5,.008);
   label(-.038,.038,0,.025,.023,glint);
   layer=3;label(-.036,.036,.002,.023,.0244,'#16303e');
   layer=4;
   for(let j=0;j<2;j++)bulb(...badge(-.024+j*.006,.012-j*.002,.033),.0044,.0058,.0029,j?'#99b8cd':'#f09276',8);
   for(let j=0;j<2;j++)label(-.009,.028-.01*j,.014-.005*j,.016-.005*j,.031,'#e5e6d6');

   // Two different kitchen caps. Closely spaced pleats catch highlights
   // across the crown. The lower sweat band is backed by a dark welt.
   const cap=[0,1.647,head[2]-.016];
   const fitBand=(p,a)=>{if(host){p[0]+=.0045*sin(a);p[2]+=.0056*cos(a)}return 1};
   layer=0;bone=3;
   cut('band','hat');
   contour(cap,[[-.006,.108,.131],[0,.109,.132],[.046,.11,.134],[.052,.108,.133]],raw,52,fitBand);
   cut('band','bib');
   contour(cap,[[.003,.109,.132],[.009,.111,.134]],raw,52,fitBand);
   cut('cook','hat');
   contour(cap,[[.043,.105,.13],[.06,.114,.135],[.091,.122,.14],[.137,.131,.148],[.161,.129,.145],
      [.172,.112,.132],[.181,.072,.083],[.181,.002,.002]],raw,96,(p,a,y,k)=>{
      const t=cos(24*a+.12*sin(9*a))*(k<6?1:.24);
      p[0]+=.0033*t*sin(a);p[2]+=.0033*t*cos(a);
      p[1]+=.0035*sin(a)*k*.1;
      return .88+.105*t
   });
   cut('bake','hat');
   contour(cap,[[.043,.103,.119],[.053,.128,.145],[.081,.136,.146],[.106,.129,.138],
      [.134,.093,.094],[.141,.046,.052],[.143,.002,.002]],raw,63,(p,a,y,k)=>{
      const t=cos(15*a+8*y)*sin(PI*k/6);
      p[0]+=.0066*t*sin(a)-.109*(y-.041);
      p[2]+=.0066*t*cos(a)-.017*sin(k*.36);
      return .881+.096*t
   });
   // The spring tongs follow the right wrist, including the rivet, wooden
   // handle cheeks and the curved steel tips. No extra prop draw or skeleton.
   if(ranger){
      cut('grill');layer=4;bone=12;
      const hand=joints[12].toArray();
      const at=(u,v=0,q=0)=>[
       hand[0]+.036+q,hand[1]-.078-.293*u+v*.747,hand[2]-.012+.327*u+v*.665
      ];
      for(const s of sides103){
         piping([at(-.073),at(-.042,.006*s),at(.06,.007*s),at(.251,.008*s),
            at(.697,.014*s),at(.923,.016*s),at(.998,.009*s)],
            [.004,.0042,.0048,.0044,.0039,.0045,.0047],'#a6afb0',8);
         layer=3;
         piping([at(-.01,.006*s),at(.027,.008*s),at(.266,.008*s),at(.286,.008*s)],
            [.006,.0076,.0073,.0044],'#643a23',8);
         layer=4;
         const list=[[.868,.004],[.912,.011],[.982,.014],[1,.008]];
         const edge=k=>list.map(([u,v])=>at(u,s*(.018-.008*clamp((u-.95)*19,0,1)),k*v));
         panel(edge(-1),edge(1),'#c3cacc',5,.001);
         for(let j=0;j<4;j++)piping([at(.929+j*.013,s*.017,-.009),at(.929+j*.013,s*.017,.01)],.00115,'#dcdcd2',5)
      }
      bulb(...at(-.063),.0069,.0069,.0069,glint,9)
   }


   cut('end')
 }

 const style=cuts?.complete();
 for(let [attr,a,k] of [['position',pos,3],['color',cols,3],['uv',uvs,2],['sewing',kinds,1],['skinWeight',weights,4]])geom.setAttribute(attr,new T.Float32BufferAttribute(a,k));
 geom.setAttribute('skinIndex',new T.Uint8BufferAttribute(ids,4));geom.setIndex(index);geom.computeVertexNormals();
 // The shader closure outlives its garment builder. The typed attributes
 // already own a copy of every value, including the original skin weights.
 for(const scratch of [pos,cols,index,weights,ids,uvs,kinds])scratch.length=0;
 if(crew){
    crew.indices=geom.index.array;
    crew.guest=new T.BufferAttribute(crew.indices.subarray(0,guestEnd),1);
    crew.weights=new Float32Array(crew.shades);crew.shades.length=0;
    geom.setIndex(crew.guest)
 }
 const pattern={crew,source:geom,hem:skirtEnd,start:skirtStart*3,end:skirtCount*3,y0,female:hasSkirt,style};
 if(garmentPatterns10.size>=12)garmentPatterns10.delete(garmentPatterns10.keys().next().value);
 garmentPatterns10.set(patternKey,pattern);
 return fitGarment10(pattern,dress,mat,phase,bones,root)
}
// Bind the skirt to the final thigh angles, including the last IK pass
// applied to pedestrians, scooters and boards. The waistband stays on
// the pelvis. Slices below it wrap a capsule spanning *both* thighs.
// No skin is clipped out, resized or hidden by alpha tricks.
function fitGarment10(pattern,dress,mat,phase,bones,root){
 const {source,start,end,y0,female,hem}=pattern;
 const geom=new T.BufferGeometry();
 for(const name in source.attributes){
    const attr=source.attributes[name];
    const moving=female&&(name==='position'||name==='normal');
    geom.setAttribute(name,moving?attr.clone().setUsage(T.DynamicDrawUsage):name==='color'?attr.clone():attr)
 }
 geom.setIndex(source.index);
 if(pattern.crew)fitCounter103(root,pattern,geom);
 const uniform=dress(geom,mat,'uniform');
 if(pattern.style)Style103.fit(uniform,pattern);
 if(!female)return null;
 const dest=geom.attributes.position,normals=geom.attributes.normal;
 const pos=dest.array,nrm=normals.array,rest=source.attributes.position.array;
 const L=new V(),R=new V();
 const high=y0+bones[7].position.y,pivot=bones[7].position.z,half=bones[7].position.x;
 const side=skirtSides10,stride=(side+1)*3,rows=skirtRows10;
 // Radius directions are from the original pleated, not circular, cut.
 if(!pattern.radial){
    const axis=pattern.radial=new Float32Array((rows+1)*stride);
    for(let k=0;k<axis.length;k+=3){
       const x=rest[start+k],z=rest[start+k+2]-.014,r=hypot(x,z);
       axis[k]=x/r;axis[k+1]=r;axis[k+2]=z/r
    }
 }
 const radial=pattern.radial;
 const seam=pattern.style?.sections.find(q=>q.cut==='waist');
 const waist=seam?3*seam.from:-1;
 function finishNormals(){
   // The high waist and the dynamic skirt have separate vertex ranges.
   // Treat them like a continuous grid on both sides of the shared ring.
   const last=waist>=0?rows+7:rows;
   for(let j=0;j<=last;j++){
      const head=j>rows?waist+stride*(j-rows):start+stride*j;
      for(let i=0;i<side;i++){
         const k=head+i*3,l=i?k-3:k+3*(side-1),r=k+3;
         const u=j===last?k:j===rows?waist+stride+3*i:k+stride,d=j===0?k:k-stride;
         const x=pos[r]-pos[l],y=pos[r+1]-pos[l+1],z=pos[r+2]-pos[l+2];
         const a=pos[u]-pos[d],b=pos[u+1]-pos[d+1],c=pos[u+2]-pos[d+2];
         const m=y*c-z*b,n=z*a-x*c,p=x*b-y*a;
         const f=1/sqrt(m*m+n*n+p*p+1e-19);
         nrm[k]=f*m;nrm[k+1]=f*n;nrm[k+2]=f*p
      }
      nrm.copyWithin(head+stride-3,head,head+3)
   }
   if(waist>=0)nrm.copyWithin(waist,start+stride*rows,start+stride*(rows+1));
   // Rolled hems follow the same tessellation so they never flicker into
   // the folds or hang motionless behind the moving fabric.
   for(let j=0;j<4;j++){
      const level=(pattern.style?.red?.017+(j>>1)*.021+(j%2)*(j<2?.009:.006):(j>>1)*.024+(j%2)*.007)*rows/(.998-hem);
      const a=Math.floor(level),u=level-a;
      const lo=start+a*stride,k=start+(rows+1+j)*stride;
      for(let i=0;i<stride;i++){
         const idx=lo+i;
         const n=nrm[idx]+u*(nrm[idx+stride]-nrm[idx]);
         pos[k+i]=restAt(idx,u)+.0029*n;nrm[k+i]=n
      }
   }
 }
 function restAt(i,u){return pos[i]+u*(pos[i+stride]-pos[i])}
 const travel=(.998-hem)/rows;
 function drape(time,motion){
   L.copy(bones[8].position).applyQuaternion(bones[7].quaternion);
   R.copy(bones[14].position).applyQuaternion(bones[13].quaternion);
   const hinge=Math.atan2(-L.z-R.z,-L.y-R.y);
   const folded=clamp((abs(hinge)-.61)*1.46,0,1);
   const open=clamp(abs(L.z-R.z)*2.084,0,1);
   // The short pleats hang from the waist. During toe-off the legs
   // lift in turn, but the front edge should not lift with both knees.
   const hang=pattern.style?.red?clamp((.232+hinge)*14.,0,1)*clamp(-hinge*6.9,0,1):0;
   const fullC=cos(hinge),fullS=sin(hinge);
   const reach=min(-fullC*L.y-fullS*L.z,-fullC*R.y-fullS*R.z);
   const bend=max(bones[8].rotation.x,bones[14].rotation.x)+.5*abs(bones[7].rotation.x-bones[13].rotation.x);
   // Draw up the underside of longer hems at a bent knee.
   const lift=max(0,high-hem-reach+.008+.107*clamp((bend-.11)*.78,0,1));
   const breeze=sin(phase+time*2.37)*(.0031+.0033*motion);
   for(let j=0;j<=rows;j++){
      const h=hem+travel*j,d=high-h,amount=clamp((.955-h)/(.162-.060*max(folded,open)),0,1);
      const drift=clamp((.985-h)/.124,0,1);
      const mixIn=drift*drift*(3-2*drift);
      const fraction=(rows-j)/rows;
      const raise=lift*clamp((d-.047)/(high-hem-.047),0,1);
      const follow=amount*amount*(3-2*amount),angle=hinge*follow;
      const c=cos(angle),s=sin(angle);
      // Intersect each leg axis with the current cross-section. Use
      // the projected radius on large split strides, not a signed offset.
      const dl=max(.18,-c*L.y-s*L.z),dr=max(.18,-c*R.y-s*R.z);
      const xl=L.x/dl,xr=R.x/dr,zl=(-s*L.y+c*L.z)/dl,zr=(-s*R.y+c*R.z)/dr;
      const midX=.5*d*(xl+xr)*follow;
      const midZ=.014-pivot+.5*d*(zl+zr)*follow+breeze*max(0,d)*2.87;
      const ex=half+.5*d*(xl-xr),ez=.5*d*(zl-zr);
      const span=ex*ex+ez*ez;
      const projected=1+.44*max(xl*xl+zl*zl,xr*xr+zr*zr);
      const radius=(.103+.012*clamp((h-.568)*6,0,1)+.006*folded)*projected;
      const r2=radius*radius;
      for(let i=0;i<=side;i++){
         const k=j*stride+i*3,n=start+k;
         const a=radial[k],b=radial[k+2],restR=radial[k+1]*(1.-.241*folded*b*b*follow);
         const along=abs(a*ex+b*ez),height=max(0,span-along*along);
         // Hit the straight edge of the capsule first, or the round
         // section beyond it. Ease to the undeformed pleat radius.
         const bound=height*span>r2*along*along?
            radius*sqrt(span/height):along+sqrt(max(0,r2-height));
         const change=bound-restR;
         const r=restR+.5*follow*(change+sqrt(change*change+.000103));
         const z=midZ+b*r,y=rest[n+1]-high+raise*(.782-.218*b);
         pos[n]=midX+a*r;
         let py=c*y-s*z,pz=s*y+c*z;
         if(folded>0){
            // Follow the lap monotonically from the fixed belt. Directly
            // swinging the front rings around the hip folds them into
            // one another when a chair bends the knees near 90 degrees.
            const top=start+rows*stride+i*3;
            const dy=rest[top+1]-high,dz=rest[top+2]-pivot;
            const startU=-fullC*dy-fullS*dz;
            const endU=high-hem-lift*(.735-.265*b)+.044*folded*max(b,0);
            const u=startU+(endU-startU)*fraction;
            const edge=-fullS*dy+fullC*dz;
            const v=edge+(z-edge)*mixIn;
            py+=folded*(-fullC*u-fullS*v-py);
            pz+=folded*(-fullS*u+fullC*v-pz)
         }
         if(hang&&b>0)py-=hang*fraction*fraction*b*max(0,py-y+.006);
         pos[n+1]=high+py;pos[n+2]=pivot+pz
      }
   }
   finishNormals();
   for(const attr of [dest,normals]){
     attr.clearUpdateRanges?.();attr.addUpdateRange?.(start,end-start);
     if(attr===normals&&waist>=0)attr.addUpdateRange?.(waist,stride*8);
     attr.needsUpdate=true
   }
 }

 // Pose modifiers for visitors, seat pans, jetpacks and boards run
 // after the base stride. Deform at the same matrix update as the
 // skin, before the renderer uploads the attributes, including shadows.
 const update=uniform.updateMatrixWorld;
 const qa=new T.Quaternion(),qb=new T.Quaternion();
 let time=0,motion=0,ka=0,kb=0,dirty=true;
 uniform.updateMatrixWorld=function(force){
    const a=bones[7].quaternion,b=bones[13].quaternion;
    const u=bones[8].rotation.x,v=bones[14].rotation.x;
    if(uniform.parent?.userData.skirt103!==false&&(dirty||u!==ka||v!==kb||!qa.equals(a)||!qb.equals(b))){
       drape(time,motion);
       qa.copy(a);qb.copy(b);ka=u;kb=v;dirty=false
    }
    update.call(this,force)
 };
 return (t,w)=>{time=t;motion=w;dirty=true}
}
