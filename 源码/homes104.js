// 10.4 双莓岛 • 潮汐木作 / 海风住宅。楼栋、平面、碰撞和售房清单共用米制坐标。
const Homes104=(()=>{
 'use strict';
 const {PI,sin,cos,abs,hypot,min,max,round}=Math,H=3.25,G=3.6,L=PI/2;
 const sides=[-1,1],cl=(x,a,b)=>max(a,min(b,x)),meter=x=>round(x*10)/10;
 const {plans,styles,point,local,info,offset,catalog}=HomeList104;
 const ivory=0xf4eee3,ash=0xc99c70,walnut=0x704832,ink=0x24373c,gold=0xc4995c,
  leaf=0x518268,milk=0xffe9b9,plaster=0xece7dc,terra=0xc56848,black=0x222b30;
 let book=null,stage=null,sales={};
 const hall=new Map(),active=new Map(),swatches=new Map(),forms=new Map();
 function destinations(){
  return book.buildings.map(b=>({id:b.id,name:b.title,region:b.region||b.town,category:'住宅',...b.front,
    description:b.floors+' 层 · '+b.units.length+' 户 · 一楼共享客厅，电梯直达各层',
    levels:b.levels.map(({id,floor,name,x,y,z,yaw,pitch})=>({id,floor,name,x,y,z,yaw,pitch}))}))
 }
 // Rounded upholstery, curved chair backs and lamps use the indexed Blender meshes.
 function craft(key,low){
  const id=key+Number(low);
  if(forms.has(id))return forms.get(id);
  const [n,k,base]=HomeCraft104.assets[key][+low],buf=islandBytes(base),q=new Int16Array(buf),u=new Uint16Array(buf),v=new Int8Array(buf);
  const g=new T.BufferGeometry(),p=new Float32Array(3*n),normal=new Int8Array(3*n),uv=new Uint16Array(2*n),color=new Float32Array(3*n),grain=new Uint8Array(n),dyeMask=new Uint8Array(n);
  const tones=HomeCraft104.pigments.map(([name,c])=>new T.Color(parseInt(c,16)));
  for(let j=0;j<n;j++){
    const i=j*7,t=v[14*j+9];
    for(let h=0;h<3;h++){p[3*j+h]=q[i+h]/12000;normal[3*j+h]=v[14*j+6+h]}
    uv[2*j]=u[i+5];uv[2*j+1]=u[i+6];tones[t].toArray(color,3*j);grain[j]=HomeCraft104.pigments[t][2];dyeMask[j]=t===2?1:0
  }
  for(const [name,a,size,norm] of [['position',p,3],['normal',normal,3,true],['color',color,3],['uv',uv,2,true],['grain104',grain,1],['dye104',dyeMask,1]])g.setAttribute(name,new T.BufferAttribute(a,size,norm));
  g.setIndex(new T.BufferAttribute(new Uint16Array(buf,n*14,k),1));g.name='潮汐木作 · '+id;g.computeBoundingSphere();forms.set(id,g);return g
 }
 function shape(key,low){
  if(HomeCraft104.assets[key])return craft(key,low);
  if(forms.has(key))return forms.get(key);
  let g;
  if(key==='cylinder')g=new T.CylinderGeometry(.5,.5,1,14);
  else if(key==='orb')g=new T.SphereGeometry(.5,10,7);
  else if(key==='pot')g=new T.CylinderGeometry(.5,.373,1,16);
  else if(key==='mat')g=new T.PlaneGeometry().rotateX(-L);
  else if(key==='face')g=new T.PlaneGeometry();
  else if(key==='gable'){
   const q=new T.Shape();q.moveTo(-6.79,3);q.lineTo(5.01,3);q.lineTo(5.01,3.31);q.lineTo(-2.62,6.34);q.lineTo(-6.79,5.81);q.closePath();
   g=new T.ShapeGeometry(q)
  }else if(key==='arch'){
   const arc=new T.Shape();arc.moveTo(-.5,.5);arc.lineTo(.5,.5);arc.lineTo(.5,-.5);arc.absellipse(0,-.5,.5,.88,0,PI,false);arc.closePath();
   g=new T.ExtrudeGeometry(arc,{depth:1,curveSegments:14,bevelEnabled:false});g.translate(0,0,-.5)
  }else g=new T.BoxGeometry();
  forms.set(key,g);return g
 }
 function painting(type){
   const map=document.createElement('canvas'),w=map.width=448,h=map.height=304,c=map.getContext('2d');
   const cols=[['#efdcbc','#d17355','#5d9180','#234d52','#edaa63'],['#d8ddd9','#ebad66','#6b8eb2','#243e5a','#e67961'],['#e8c692','#fcf3d2','#b46e49','#713c45','#506d59']][type];
   c.fillStyle=cols[0];c.fillRect(0,0,w,h);c.fillStyle=cols[1];c.beginPath();c.arc(112+type*104,108,65,0,2*PI);c.fill();
   for(let i=0;i<4;i++){
    c.fillStyle=cols[(2+i%3)];c.beginPath();c.moveTo(0,h);
    for(let j=0;j<=w;j++)c.lineTo(j,150+39*i+38*sin(type+4*j/w+1.81*i)+13*cos(12*j/w+i*1.2));
    c.lineTo(w,h);c.closePath();c.fill()
   }
   c.strokeStyle='#fff4df';c.lineWidth=2.4;
   for(let i=0;i<5;i++){
    let u=230+i*33-type*78,v=82+14*sin(i*9);
    c.beginPath();c.moveTo(u-9,v-3);c.quadraticCurveTo(u-4,v-4,u,v+2);c.quadraticCurveTo(u+4,v-4,u+9,v-3);c.stroke()
   }
   return map
 }
 function label(text){
  const c=document.createElement('canvas'),w=c.width=512,h=c.height=144,p=c.getContext('2d');
  p.fillStyle='#233c3b';p.fillRect(0,0,w,h);p.lineWidth=2;p.strokeStyle='#bea277';p.strokeRect(9,9,w-18,h-18);
  p.font='600 72px "Songti SC", "PingFang SC", serif';p.textAlign='center';p.textBaseline='middle';p.fillStyle='#fff0cd';p.fillText(text,w/2,h/2+3,w-47);
  return c
 }
 // Anodised doorplate. Both the high lintel and the eye-level number use the
 // catalogue ordinal. The smaller plate is shared by all entries of the same number.
 function address(text,side){
   const face=document.createElement('canvas'),w=face.width=side?240:768,h=face.height=side?352:124;
   const p=face.getContext('2d');
   p.fillStyle='#193934';p.fillRect(0,0,w,h);
   p.strokeStyle='#c6a16d';p.lineWidth=2;p.strokeRect(7,7,w-14,h-14);
   p.textAlign='center';p.textBaseline='middle';
   if(side){
     p.strokeStyle='#e6c891';p.lineWidth=4;
     // Crest of two overlapping hills, engraved above the raised numerals.
     for(let i=0;i<3;i++){
       p.beginPath();p.moveTo(66,58+i*9);p.bezierCurveTo(94,13+i*9,135,94+i*9,174,42+i*9);p.stroke()
     }
     p.fillStyle='#ffedc3';p.font='bold 151px Georgia,serif';p.fillText(text.padStart(2,'0'),w/2,156,183);
     p.fillStyle='#b69a73';p.fillRect(39,239,w-78,2);
     p.fillStyle='#ffe6ae';p.font='600 62px "Songti SC",serif';p.fillText('栋',w/2,286)
   }else{
     p.fillStyle='#fff1cf';p.font='600 72px "Songti SC","PingFang SC",serif';p.fillText(text,w/2,h/2+3,w-52);
     for(const x of [37,w-37]){
       p.fillStyle='#ddb878';p.beginPath();p.moveTo(x,h/2-10);p.lineTo(x+6,h/2);p.lineTo(x,h/2+10);p.lineTo(x-6,h/2);p.fill()
     }
   }
   return face
 }
 function material(key){
   // Museum canvases keep their original materials. Never rename or dispose the shared texture.
   if(typeof key==='number')return Art103.cache.get(key);
   if(swatches.has(key))return swatches.get(key);
   let m;
   if(key==='shade'){
     const c=document.createElement('canvas');c.width=c.height=96;
     const p=c.getContext('2d'),q=p.createRadialGradient(48,48,1,48,48,48);
     q.addColorStop(0,'#fff');q.addColorStop(.58,'rgba(255,255,255,.83)');q.addColorStop(1,'rgba(255,255,255,0)');p.fillStyle=q;p.fillRect(0,0,96,96);
     m=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,opacity:.419,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-.2,polygonOffsetUnits:-1})
   }else if(/^(art|txt|adr|num)/.test(key)){
     const value=key.slice(3),surface=key.startsWith('art')?painting(+value):
      key.startsWith('txt')?label(value):address(value,key.startsWith('num'));
     const t=new T.CanvasTexture(surface);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
     m=new T.MeshBasicMaterial({map:t,toneMapped:false})
   }else{
     const glass=key==='glass',metal=key==='metal',craft=key==='craft',woven=key==='fabric',timber=key==='wood',rock=key==='stone';
     const window=key==='bay',lamp=key==='lamp',frost=key==='frost';
     m=new T.MeshPhongMaterial({vertexColors:craft,side:key==='roof'?T.DoubleSide:T.FrontSide,
       specular:glass?0xbadbea:metal?0x7e7164:window?0x526e79:0x24211e,shininess:glass||metal?70:window?48:woven?6:19,
       transparent:glass||frost,opacity:glass?.138:frost?.64:1,depthWrite:!glass&&!frost});
     // Real-time indirect light on the newly added floors. No baked absolute island coordinates.
     m.userData.islandLight=true;
     m.customProgramCacheKey=()=> 'home104/'+key;
     m.onBeforeCompile=sh=>{
       sh.uniforms.eve104=nightMix;
       sh.uniforms.hWood104={value:islandTextures.wood};sh.uniforms.hCloth104={value:islandTextures.fabric};sh.uniforms.hStone104={value:islandTextures.stone};
       const record='varying vec3 hP104,hN104;varying vec2 hUV104;varying float hK104,hTile104;\n';
       sh.vertexShader=record+(craft?'attribute float grain104,dye104;\n':'')+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        hN104=normal;hUV104=uv;hP104=position;hTile104=0.;
        #ifdef USE_INSTANCING
          hP104=(instanceMatrix*vec4(position,1.)).xyz;
          mat3 basis104=mat3(normalize(instanceMatrix[0].xyz),normalize(instanceMatrix[1].xyz),normalize(instanceMatrix[2].xyz));
          hN104=normalize(basis104*normal);
          hTile104=dot(instanceMatrix[3].xyz,vec3(.923,.712,.419));
        #endif
        hK104=${craft?'grain104':timber?'1.':woven?'2.':rock?'6.':'0.'};`);
       if(craft)sh.vertexShader=sh.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>
          #if defined( USE_INSTANCING_COLOR ) && defined( USE_COLOR )
            vColor.rgb=mix(color.rgb,instanceColor,dye104);
          #endif`);
       const spill=`
       float roomPool104(vec3 v,vec3 n){
          float r=dot(v,v);
          return (.4+.6*max(0.,dot(n,v*inversesqrt(.003+r))))/(1.+r*.89);
       }
       `;
       sh.fragmentShader=record+spill+'uniform float eve104; uniform sampler2D hWood104,hCloth104,hStone104;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
         vec3 N104=abs(hN104);
         vec2 st104=N104.y>.55?hP104.xz:N104.x>.55?hP104.zy:hP104.xy;
         float c104=1.;
         ${timber||craft?`if(abs(hK104-1.)<.4){
          vec3 wood104=texture2D(hWood104,st104*vec2(.29,.71)).rgb;
          float wt104=dot(wood104,vec3(.35,.5,.15));
          c104=clamp(.44+2.92*wt104,.55,1.42);
          float grain=texture2D(hWood104,st104*vec2(.64,2.18)).r;
          c104*=.86+.51*grain;
         }`:''}
         ${rock?`c104=.79+.49*texture2D(hStone104,st104*.32).g;`:''}
         ${woven||craft?`if(abs(hK104-2.)<.4){
          vec2 weave=${craft?'hUV104*vec2(3.4,1.81)':'st104*1.21'};
          c104=.655+.721*texture2D(hCloth104,weave).r;
         }`:''}
         diffuseColor.rgb*=c104;
       `).replace('#include <opaque_fragment>',`
         float night104=clamp(eve104,0.,1.);
         ${lamp?'outgoingLight=diffuseColor.rgb*(1.18+.38*night104);':
          window?`float lit104=step(.38,fract(13.17*sin(hTile104*41.41)));
           float stripes104=sin(hUV104.x*143.+hTile104);
           float sky104=smoothstep(.31,.94,hUV104.y);
           float inset104=smoothstep(0.,.29,min(hUV104.x,1.-hUV104.x));
           float veil104=.55+.31*inset104+.16*sky104+stripes104*.07;
           vec3 wDay104=mix(vec3(.026,.062,.075),vec3(.215,.347,.441),sky104);
           vec3 wNight104=mix(vec3(.012,.026,.048),vec3(.877,.442,.145)*(.48+.52*sky104),lit104);
           outgoingLight=mix(wDay104,wNight104,night104)*veil104;`:
          glass?`float glancing104=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
           outgoingLight+=vec3(.083,.159,.195)+glancing104*vec3(.418,.618,.71);
           diffuseColor.a+=.25*glancing104;`:
          `vec3 nh104=normalize(hN104);
           float hx=abs(hP104.x),hz=hP104.z;
           float hy=hP104.y>3.31?mod(hP104.y-.35+.055,3.25)-.055:hP104.y;
           float edge104=min(min(abs(hx-9.6),abs(hx-1.96)),min(abs(hz+6.62),abs(hz-4.85)));
           float rim104=.66+.34*smoothstep(0.,.68,min(edge104+.082,abs(hy)+.049));
           float exposure104=smoothstep(3.33,5.19,hz)+smoothstep(8.11,9.77,hx)+smoothstep(5.03,6.64,-hz);
           float out104=smoothstep(4.93,6.61,hz)+smoothstep(9.57,9.82,hx)+smoothstep(6.52,6.79,-hz);
           vec3 lamp104=vec3(hx,hy,hz);
           vec3 side104=vec3(nh104.x*sign(hP104.x),nh104.y,nh104.z);
           float bedroom104=mix(roomPool104(vec3(2.93,1.27,-5.95)-lamp104,side104),roomPool104(vec3(6.62,1.27,-5.95)-lamp104,side104),smoothstep(4.51,6.27,hx));
           float shower104=roomPool104(vec3(2.33,2.19,-1.236)-lamp104,side104);
           float lobby104=roomPool104(vec3(0.,2.8,-1.33)-lamp104,side104)+roomPool104(vec3(0.,2.8,3.03)-lamp104,side104);
           float sitting104=roomPool104(vec3(4.46,2.31,2.448)-lamp104,side104)+roomPool104(vec3(6.38,1.045,1.)-lamp104,side104);
           float suite104=mix(bedroom104,sitting104,smoothstep(-3.39,-1.13,hz))+shower104*(1.-smoothstep(-1.08,-.39,hz))*smoothstep(-3.13,-2.52,hz);
           float glow104=mix(lobby104,suite104,smoothstep(1.416,2.72,hx));
           vec3 wash104=vec3(.99,.59,.24)*glow104*(.49+2.16*night104);
           float flow104=.5+.47*dot(nh104,normalize(vec3(-.57,.37,.84)));
           float day104=(.43+.48*flow104+.175*min(1.,exposure104));
           float ambient104=mix(day104,.369+.43*flow104,night104)*rim104;
           outgoingLight*=mix(ambient104,.94,clamp(out104,0.,1.));
           outgoingLight+=diffuseColor.rgb*(vec3(.028,.027,.025)+
            (vec3(.094,.169,.216)*min(1.,exposure104)*(1.-night104)+
            vec3(.173,.118,.083)*night104+wash104)*rim104*(1.-clamp(out104,0.,1.)));
           ${craft?'if(hK104>4.5)outgoingLight=diffuseColor.rgb*1.36;':''}`}
         #include <opaque_fragment>`)
     }
   }
   m.name='海风住宅 · '+key;swatches.set(key,m);return m
 }
 function pen(root,low=false){
  const data=new Map(),tmp=new T.Matrix4(),vec=new T.Vector3(),size=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler(),col=new T.Color();
  function add(geo,x,y,z,w,h,d,c=0xffffff,m='plain',yaw=0,rx=0,rz=0){
    if(!(w>0&&h>0&&d>0))return;
    const id=geo+'|'+m;
    if(!data.has(id))data.set(id,{geo,m,ms:[],cs:[]});
    const row=data.get(id);
    q.setFromEuler(e.set(rx,yaw,rz,'YXZ'));tmp.compose(vec.set(x,y,z),q,size.set(w,h,d));
    tmp.toArray(row.ms,row.ms.length);col.set(c).toArray(row.cs,row.cs.length)
  }
  function end(){
    for(const {geo,m,ms,cs} of data.values()){
      const o=new T.InstancedMesh(shape(geo,low),material(m),ms.length/16);
      o.name='家 · '+geo+' · '+m;o.instanceMatrix.array.set(ms);o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(cs),3);
      o.receiveShadow=true;o.castShadow=!o.material.transparent&&!o.material.isMeshBasicMaterial&&m!=='lamp'&&m!=='bay'&&typeof m!=='number';
      if(m==='shade')o.renderOrder=1;
      o.computeBoundingSphere();root.add(o)
    }
    data.clear();return root
  }
  return {add,panel:(...p)=>add('box',...p),end,low}
 }
 function group(b,name,h=0){
   const g=new T.Group();g.name=b.title+' · '+name;g.position.set(b.x,b.y+h,b.z);g.rotation.y=b.a;g.scale.set(b.sx,1,b.sz);stage.add(g);return g
 }
 function release(g){
  if(!g)return;
  g.removeFromParent();g.traverse(o=>{if(o.isInstancedMesh)o.dispose()})
 }
 // Ground floor has a street porch. Above, deep window reveals and loggias sit behind
 // the same outer line. Distant buildings have an independent, solid colour pass.
 // One balcony profile for the facade, the collision grid and floor schedules.
 // The outer ten-blade bank ends at x=9.4843, inside the 9.518 m corner return.
 const deck104=.015;
 function balconyFrame(style,f,k,emit){
   const arch=style===0||style===1&&f%3===1,shift=(f+style)%2===0;
   if(arch)emit(k*5.8,6.595,.158,.303,0,true);
   else{
     const start=shift?2.29:style===1?7.84:8.53;
     for(let j=0;j<(style===1?10:5);j++)emit(k*(start+j*.171),6.548,.072,.368,k*(shift?.403:-.403),false)
   }
   return {arch,shift}
 }
 function envelope(b,near){
  const g=group(b,near?'临街木廊':'外廓'),p=pen(g),B=p.panel,A=p.add;
  const [,cream,frame,wood,accent]=styles[b.style],top=offset(b.floors),high=b.height;
  // Two pitches meet above the loft edge. Local +Z is the entrance elevation.
  for(const [v,w,a,c] of [[-6.94,-2.62,5.79,6.34],[-2.62,6.92,6.34,2.55]]){
    const t=-Math.atan2(c-a,w-v),d=hypot(c-a,w-v);
    B(0,top+(a+c)*.5+.095,(w+v)*.5,19.96,.208,d+.012,frame,'plain',0,t);
    if(near){
      B(0,top+(a+c)*.5-.012,(w+v)*.5,19.8,.055,d,ash,'wood',0,t);
      for(let j=-8;j<=8;j++){
        B(j*1.201,top+(a+c)*.5-.088,(w+v)*.5,.092,.15,d,wood,'wood',0,t);
        B(j*1.201,top+(a+c)*.5+.218,(w+v)*.5,.027,.047,d,0x364947,'metal',0,t)
      }
    }
  }
  B(0,top+6.485,-2.61,19.97,.178,.28,frame);
  for(const k of sides){
   A('gable',k*9.735,top,0,1,1,1,cream,'roof',-L);
   A('gable',k*1.9,top,0,1,1,1,plaster,'roof',-L);
   B(k*5.8,top+3.54,-6.736,7.92,1.06,.164,cream);
   B(k*5.8,top+5.572,-6.736,7.92,.48,.164,cream);
   B(k*5.8,top+4.69,-6.748,7.52,1.36,.04,0x7db8c6,near?'glass':'bay');
   for(const x of [2,3.92,5.8,7.68,9.6])B(k*x,top+4.69,-6.73,x===2||x===9.6?.367:.073,1.43,.172,frame)
  }
  B(0,top+4.22,-6.73,3.88,3.22,.176,frame);
  B(0,top+3.19,4.951,19.619,.412,.203,cream);
  B(0,top+3.348,5.005,19.778,.067,.221,wood,'wood');
  for(const q of b.levels){
   const f=q.floor,y=q.h,lobby=f===1,h=lobby?G:H,d=h-.214;
   const cap=lobby?3.04:2.66;
   B(0,y-.116,0,19.82,.232,13.86,cream,near?'stone':'plain');
   if(!near){
    B(0,y+d/2,-.905,19.46,d,11.63,cream);
    B(0,y+d/2,5.441,3.8,d,1.254,frame);
    B(0,y+d*.5,6.086,2.81,cap-.58,.066,0x58707b,'bay')
   }else{
    // Lift shaft flanks, bronze inset and clear column of air to the rear window.
    B(0,y+d/2,-2.803,3.772,d,.236,frame);
    B(0,y+d/2,-6.741,3.72,d,.19,0x597783,'bay');
    const depth=f===b.floors?4.91:6.15;
    if(!lobby){
     B(0,y+.347,depth,3.8,.694,.19,cream);
     B(0,y+2.85,depth,3.81,.4,.203,cream);
     B(0,y+1.68,depth,3.76,2,.047,0x91bbc7,'glass');
     for(const n of [-1,0,1])B(n*1.79,y+1.68,depth,.115,2.03,.17,frame);
     B(0,y+.689,depth-.043,3.68,.073,.316,wood,'wood')
    }else{
     for(const k of sides){
      B(1.598*k,1.636,6.15,.64,3.274,.235,frame);
      B(1.29*k,1.33,6.15,.089,2.66,.325,gold,'metal');
     }
     // Finial and ribbed glass on the left pier, number on the right.
     B(-1.578,1.551,6.29,.242,1.184,.041,walnut,'wood');
     B(-1.578,1.551,6.339,.178,1.055,.091,milk,'lamp');
     for(const k of sides){
       B(-1.578+k*.099,1.551,6.343,.026,1.084,.101,gold,'metal');
       B(-1.578,1.551+k*.549,6.343,.242,.063,.141,gold,'metal');
       B(-1.578+k*.042,1.551,6.394,.011,1.042,.013,frame,'metal')
     }
     B(0,.001,6.838,19.82,.015,.186,frame,'stone');
     B(0,2.965,6.15,3.802,.872,.241,frame);
     B(0,3.069,6.376,4.39,.211,1.2,wood,'wood');
     B(0,2.943,6.829,4.34,.043,.151,milk,'lamp');
     B(0,2.736,6.281,2.16,.381,.036,walnut,'wood');
     B(0,2.736,6.305,2.128,.353,.027,gold,'metal');
     A('face',0,2.736,6.323,2.084,.323,1,0xffffff,'adr'+b.name+' · '+b.ordinal+'栋');
     // A separate projecting brass escutcheon stays readable beneath the canopy.
     const px=1.573;
     B(px,1.571,6.291,.423,.627,.058,walnut,'wood');
     B(px,1.571,6.327,.396,.594,.027,gold,'metal');
     A('face',px,1.571,6.345,.368,.556,1,0xffffff,'num'+b.ordinal);
     for(const i of sides)for(const j of sides)
       A('cylinder',px+i*.164,1.571+j*.254,6.353,.013,.013,.013,gold,'metal',0,L);
     B(px,1.913,6.324,.452,.041,.133,gold,'metal');
     B(px,1.889,6.362,.381,.014,.039,milk,'lamp')
     B(0,.009,6.172,2.69,.018,.266,gold,'metal')
    }
   }
   for(const k of sides){
    if(near){
     const V=(x,z,w,len,sill,head,vertical=false)=>{
       const pane=vertical?[.037,head-sill,len]:[w,head-sill,.037];
       B(k*x,y+(sill+head)/2,z,...pane,0x98c4d2,'glass');
       for(const a of [sill,head])B(k*x,y+a,z,vertical?.21:w,.077,vertical?len:.21,frame,'metal');
       const count=vertical?3:5;
       for(let i=0;i<=count;i++){
        const v=i/count-.5;
        B(k*(x+(vertical?0:w*v)),y+(sill+head)/2,z+(vertical?len*v:0),vertical?.17:.066,head-sill,vertical?.065:.175,frame,'metal')
       }
     };
     // back wall windows have fixed jambs either side of the bedroom partition.
     B(k*5.8,y+.465,-6.733,7.89,.93,.202,cream);
     B(k*5.8,y+(cap+d)/2,-6.733,7.89,d-cap,.202,cream);
     for(let i=0;i<2;i++){
       const u=i?7.795:3.89;
       V(u,-6.74,3.213,0,.916,cap);
       B(k*u,y+.937,-6.69,3.349,.09,.337,ash,'wood')
     }
     for(const a of [2.065,5.842,9.562])B(k*a,y+(cap+.902)/2,-6.733,a===5.842?.712:.416,cap-.89,.212,cream);
     // An oriel next to the living area, opaque near the service wall.
     B(k*9.734,y+d/2,-3.602,.195,d,6.32,cream);
     B(k*9.734,y+d/2,4.47,.195,d,1.013,cream);
     B(k*9.734,y+.455,1.765,.195,.91,4.42,cream);
     B(k*9.734,y+(d+cap)/2,1.765,.195,d-cap,4.42,cream);
     V(9.74,1.765,0,4.42,.9,cap);
     // The front window has a real 1.70 m gap to the private balcony.
     B(k*5.8,y+(d+cap)/2,4.912,7.9,d-cap,.232,cream);
     for(const u of [2.073,9.553])B(k*u,y+cap/2,4.912,.439,cap,.233,cream);
     for(const [x0,x1] of lobby?[[2.26,9.36]]:[[2.26,4.36],[6.17,9.36]]){
      const w=x1-x0,x=(x1+x0)/2;
      B(k*x,y+cap/2,4.942,w,cap,.038,0x8dbdc5,'glass');
      B(k*x,y+.099,4.923,w,.198,.157,frame);
      for(let j=0;j<=Math.ceil(w/1.69);j++)B(k*(x0+j*w/Math.ceil(w/1.69)),y+cap/2,4.926,.074,cap,.148,frame)
     }
     B(k*1.903,y+d/2,5.816,.18,d,1.887,cream);
     B(k*1.903,y+d/2,-4.731,.176,d,4.035,cream);
     // Projecting jambs, rain lips, closers and folded metal sills to the oriels.
     for(const z of [-.46,3.99])B(k*9.816,y+1.797,z,.252,1.961,.118,frame);
     B(k*9.837,y+.869,1.765,.29,.11,4.683,wood,'wood');
     B(k*9.823,y+2.673,1.765,.29,.125,4.673,frame);
     for(const a of [-.214,.214])B(k*9.855,y+2.41,1.766+a*10.06,.182,.501,.032,frame,'metal');
     for(let a=0;a<3;a++)B(k*9.864,y+2.774+a*.063,1.758,.179,.029,4.698,wood,'wood');
     B(k*9.841,y+d/2,-1.162,.135,d,.244,frame,'metal');
     for(const z of [-1.425,-.904])B(k*9.834,y+d/2,z,.177,d,.048,wood,'wood')
    }else{
     B(k*5.8,y+1.48,4.936,6.998,2.39,.089,0x577989,'bay');
     for(const x of [3.89,7.79])B(k*x,y+1.786,-6.758,3.213,1.71,.091,0x5a7481,'bay');
     B(k*9.758,y+1.775,1.765,.085,1.75,4.38,0x577786,'bay')
    }
    // Different rhythms per building: scalloped arcades, terra-cotta screens,
    // projecting fins and basketweave upper rails. No detail leaves the plot.
    const shift=(f+b.style)%2===0;
    B(k*9.659,y+d/2,5.829,.282,d,1.893,frame);
    B(k*1.913,y+d/2,6.436,.282,d,.83,frame);
    if(!lobby){
      B(k*5.8,y+.176,6.737,7.762,.352,.196,cream);
      B(k*5.8,y+1.125,6.746,7.766,.084,.164,wood,near?'wood':'plain');
      B(k*5.8,y+.723,6.746,7.572,.75,.032,0x8eb6bb,near?'glass':'plain');
      if(near){
       for(let n=0;n<=(b.style===3?28:6);n++)B(k*(2.073+7.45*n/(b.style===3?28:6)),y+.721,6.778,.044,.79,.082,frame,'metal');
       const {arch}=balconyFrame(b.style,f,k,(x,z,w,depth,angle,pier)=>
         B(x,y+d/2,z,w,d,depth,pier?cream:wood,pier?'plain':'wood',angle));
       if(arch)for(const x of [3.86,7.74])A('arch',k*x,y+d-.318,6.59,3.89,.674,.3,cream);
       if(b.style===2)B(k*5.8,y+d-.24,6.623,7.65,.127,.44,wood,'wood');
       const x=shift?7.16:3.61;
       for(const t of [-.54,.54])B(k*(x+t),y+1.104,6.681,.051,.131,.314,frame,'metal');
       B(k*x,y+1.005,6.761,1.542,.259,.29,accent,'stone');
       for(let j=-3;j<=3;j++)A('orb',k*(x+j*.196),y+1.179+.046*sin(3*j+f),6.76,.314,.273,.26,j%2?leaf:0x869d5b,'plain',0,0,j*.24)
      }else B(k*(shift?2.79:8.88),y+d/2,6.55,1.02,d,.237,wood)
    }else{
      for(const x of [2.14,9.422]){
       B(k*x,1.695,6.47,.338,3.39,.51,cream);
       B(k*x,.27,6.47,.453,.54,.588,frame)
      }
      if(near){
       A('arch',k*5.8,2.91,6.468,7.044,1.01,.346,cream);
       for(let j=0;j<10;j++)B(k*(2.47+j*.145),1.36,6.455,.066,2.704,.313,wood,'wood',.29*k)
      }
    }
    if(b.style===2||b.style===3)B(k*9.845,y+d/2,-4.5,.188,d,1.426,accent);
    if(near)for(let j=0;j<(b.style===1?11:4);j++)B(k*9.858,y+d/2,-6.144+j*.38,.185,d,.089,wood,'wood')
   }
   B(0,y-.067,6.925,19.87,.092,.072,frame)
  }
  return p.end()
 }
 // A single sampler generates permanent world collision, a walk-through schedule
 // or the current floor's instances. Expensive furniture is only decoded for a visible room.
 function floorKit(b,q,paint=null,record=null){
   const Y=q.h,top=q.floor===b.floors,lobby=q.floor===1,h=lobby?G:H,ceil=h-.232;
   const [,cream,frame,wood,accent,dye]=styles[b.style],live=!!paint,physics=!live&&!record;
   const B=paint?.panel||(()=>{}),A=paint?.add||(()=>{}),low=paint?.low;
   const ledger=record||{doors:[],points:[],actions:[],solids:[]};
   const pt=(x,z,y=0,a=0)=>point(b,x,Y+y,z,a);
   function solid(x,z,w,d,y,t,kind='wall'){
     if(live)return;
     if(record){record.solids.push({x,z,w,d,y,t,kind});return}
     const p=pt(x,z);
     return block(p.x,p.z,w*b.sx,d*b.sz,b.a*180/PI,p.y+y,p.y+t,kind)
   }
   function goal(name,x,z,y=0){if(record)record.points.push({name,x,z,y,...{world:pt(x,z,y)}})}
   function action(title,x,z,rad,fn,y=0,weight=0){
     if(physics)return;
     const p=pt(x,z,y);
     if(record){record.actions.push({title,x,z,y,world:p});return}
     const a=game.action(p.x,p.y,p.z,rad,title,fn);a.reach10=Interaction10.access;a.weight=weight;
     a.when=()=>abs(P.y-p.y)<.73;ledger.actions.push(a)
   }
   function door(name,x,z,width,axis,sign=1,unit=null){
     const spec={name,x,z,width,axis,sign},span=2.345; // axis 0: along X, 1: along Z
     const add=(a,h,t,w,v,d,c,m)=>axis?B(x+t,h,z+a,d,v,w,c,m):B(x+a,h,z+t,w,v,d,c,m);
     for(const k of sides){
      add(k*width*.5,span/2,0,.069,span,.214,walnut,'wood');
      add(k*width*.5,span/2,.113,.018,span,.016,gold,'metal')
     }
     add(0,span,0,width+.082,.093,.219,walnut,'wood');
     add(0,.009,0,width,.018,.196,wood,'wood');
     // Opening transom and lintel are solid even at the lowest setting.
     solid(x,z,axis?.16:width,axis?width:.16,span-.047,ceil,'partition');
     add(0,(span+ceil)/2,0,width,ceil-span,.158,plaster,'plain');
     if(physics)return;
     ledger.doors.push(spec);
     if(!live)return;
     // A sliding panel parks behind the trim and never narrows a different opening.
     let shut=false,remove=null;
     const data=new T.Group(),p=pen(data),S=p.panel;
     const signA=axis?-L:0;
     data.rotation.y=signA;
     S(0,1.151,0,width-.035,2.286,.056,wood,'wood');
     S(0,1.24,0,width-.195,1.943,.066,frame);
     for(const k of sides){
       S(-sign*(width/2-.127),1.053,k*.052,.047,.304,.041,gold,'metal');
       for(const v of [-1,1])S(v*(width/2-.118),1.248,k*.039,.009,1.938,.014,gold,'metal')
     }
     p.end();paint.root.add(data);
     const locked=()=>unit&&sales.canVisit&&!sales.canVisit(unit);
     function position(){
      // Pocket leaves are telescopic. The exposed stile stays inside the jamb.
      const closed=shut||locked();
      if(closed&&!remove){
         const o=pt(x,z);
         remove=liveBlock(o.x,o.z,(axis?.073:width)*b.sx,(axis?width:.073)*b.sz,b.a*180/PI,o.y,o.y+2.31,'door')
      }else if(!closed&&remove){remove();remove=null}
      data.scale.x=closed?1:.065;
      const move=closed?0:sign*(width*.5-.026);
      data.position.set(x+(axis?0:move),0,z+(axis?move:0));data.visible=closed
     }
     position();
     function use(){
       if(locked()){if(sales.open)sales.open(unit);return}
       if(!shut){
        for(const who of [P,state.peer]){
         if(!who||abs(who.y-b.y-Y)>1.95)continue;
         const [u,v]=local(b,who);
         if(abs(u-x)<(axis?.44:width/2+.33)&&abs(v-z)<(axis?width/2+.33:.44)){toast('请让出门口再关门。');return}
        }
       }
       shut=!shut;position();
       for(const a of list)a.label=(shut?'拉开':'合上')+name
     }
     const list=[];
     for(const k of sides){
       const xx=x+(axis?k*.214:0),zz=z+(axis?0:k*.214);
       action('合上'+name,xx,zz,1.098,use,0,-.05);const a=ledger.actions.at(-1);
       a.when=()=>{const [u,v]=local(b,P);return abs(P.y-b.y-Y)<.65&&k*(axis?u-x:v-z)>=-.01};
       list.push(a)
     }
     spec.free=()=>remove?.();
     spec.open=()=>{if(shut)use()};
     let lastLock=false;
     spec.check=()=>{
       const shutByOwner=!!locked();
       if(shutByOwner!==lastLock){
         if(lastLock)shut=false;
         lastLock=shutByOwner;position();
         for(const a of list)a.label=(shutByOwner?'暂不接待 · ':shut?'拉开':'合上')+name
       }
       if(shutByOwner)return;
       if(!shut||!state.peer||abs(state.peer.y-b.y-Y)>1.87)return;
       const [u,v]=local(b,state.peer);
       if(abs(u-x)<(axis?.45:width/2+.29)&&abs(v-z)<(axis?width/2+.29:.45))use()
     };
     if(unit){
       A('face',x+(axis?-unit.hand*.122:0),2.59,z+(axis?0:-.122),.735,.206,1,0xffffff,'txt'+unit.number,axis?-unit.hand*L:PI)
     }
   }
   function wall(x0,z0,x1,z1,opening=null,mat=plaster){
    const axis=abs(z1-z0)>abs(x1-x0),u0=axis?z0:x0,u1=axis?z1:x1;
    const run=(a,c)=>{
      if(c<=a)return;
      const w=axis?.16:c-a,d=axis?c-a:.16,x=axis?x0:(a+c)*.5,z=axis?(a+c)*.5:z0;
      B(x,ceil/2,z,w,ceil,d,mat);
      B(x,.07,z,w+(axis?.057:0),.14,d+(axis?0:.057),walnut,'wood');
      B(x,ceil-.079,z,w+(axis?.036:0),.077,d+(axis?0:.036),ash,'wood');
      solid(x,z,w,d,0,ceil,'partition')
    };
    const start=min(u0,u1),end=max(u0,u1);
    if(!opening)return run(start,end);
    const [center,width,name,unit]=opening;
    run(start,center-width/2);run(center+width/2,end);
    if(name)door(name,axis?x0:center,axis?center:z0,width,axis?1:0,1,unit)
   }
   function furniture(key,x,z,a=0,y=0,sx=1,sy=1,sz=1,tint=dye){
     A(key,x,y,z,sx,sy,sz,tint,'craft',a)
   }
   function shade(x,z,w,d,y=0){
    A('mat',x,y+.021,z,w,1,d,0x30201c,'shade')
   }
   let editions104;
   function roomPrint104(id){
      if(!live||typeof Art103==='undefined'||!Art103.cache?.size)return null;
      if(!editions104){
         // Only the pre-existing landscape-format images, in stable catalogue order.
         // Using a number keeps the group distinct from the resident's TV channels.
         editions104=[];
         for(let i=0;i<22;i++)if(Art103.cache.has(i))editions104.push(i);
      }
      const n=editions104.length;
      if(n<3)return null;
      const first=(b.seed+7*q.floor)%n;
      return editions104[(first+Math.floor(n/3)*(id%3))%n]
   }
   function picture(x,y,z,w,a,id){
    const c=cos(a),s=sin(a);
    B(x,y,z,w,.714*w,.062,walnut,'wood',a);
    B(x+s*.034,y,z+c*.034,w*.973,w*.686,.018,ivory,'plain',a);
    const print=roomPrint104(id);
    const H=print==null?w*.617:w*.909*.5625;
    A('face',x+s*.045,y,z+c*.045,w*.909,H,1,0xffffff,print??('art'+(id%3)),a)
   }
   function plant(x,z,size=1,y=0){
    if(!live)return;
    const h=.387*size;
    A('pot',x,y+h/2,z,.449*size,h,.449*size,ivory,'stone');
    A('cylinder',x,y+h,z,.41*size,.008,.41*size,0x483b32,'plain');
    for(let i=0;i<(low?6:12);i++){
     const a=i*2.4,tilt=.57+.46*sin(i*7.26),len=(.62+.16*cos(6.54*i))*size;
     const s=sin(a)*sin(tilt),c=cos(a)*sin(tilt);
     A('orb',x+.47*len*s,y+h+.465*len*cos(tilt),z+.47*len*c,.143*size,len,.047*size,
      [leaf,0x759151,0x346658,0x91a55e][i%4],'plain',a,tilt)
    }
    shade(x,z,.78*size,.849*size,y)
   }
   function rug(x,z,w,d,y=0,col=dye){
     B(x,y+.009,z,w,.018,d,col,'fabric');
     if(!live)return;
     for(const k of sides){
       for(const r of [.104,.14]){
        B(x+k*(w/2-r),y+.019,z,.013,.002,d-.207,ivory,'fabric');
        B(x,y+.019,z+k*(d/2-r),w-.207,.002,.013,ivory,'fabric')
       }
       if(!low)for(let j=0;j<32;j++)B(x+(j-15.5)*w/33,y+.009,z+k*(d*.5+.033),w/67,.014,.07,col,'fabric')
     }
   }
   function books(x,y,z,w,k=0){
    if(!live)return;
    const n=Math.floor(w/.069),dyes=[frame,terra,0xdecaa1,0x486574,0x916748,0xe3c997];
    for(let j=0;j<n;j++){
     const h=.202+.070*(1+sin(3.3*j+5.6*k)),c=dyes[(j*5+k)%6],u=x+(j-(n-1)/2)*.069;
     B(u,y+h/2,z,.064,h,.194,c,'fabric');
     if(!low)B(u,y+h*.72,z+.098,.052,.014,.006,ivory)
    }
   }
   function library(x,z,w,y=0){
     B(x,y+1.082,z,w,2.164,.087,walnut,'wood');
     for(const k of sides)B(x+k*(w-.055)/2,y+1.084,z+.142,.055,2.168,.373,wood,'wood');
     for(let j=0;j<=5;j++){
      B(x,y+.058+j*.416,z+.142,w,.052,.368,wood,'wood');
      if(j<5)books(x+(j%2?.11:-.11)*w,y+.084+j*.416,z+.157,w*(j%2?.67:.52),j+q.floor);
      if(j===2||j===4)furniture('vessel',x+(j%2?-.35:.32)*w,z+.205,0,y+.084+j*.416,.509,.5,.51)
     }
     solid(x,z+.148,w,.38,y,y+2.167,'fixture')
   }
   // Reading-room tiles and private oak floors have different finished heights.
   // The mezzanine desk explicitly supplies its own landing elevation.
   const finishY=lobby?.018:.008;
   function desk(x,z,w,y=finishY){
     B(x,y+.748,z,w,.071,.664,ash,'wood');
     for(const k of sides)B(x+k*(w*.5-.099),y+.359,z,.073,.718,.543,frame,'metal');
     B(x,y+1.082,z-.17,.674,.41,.055,ink,'metal');
     B(x,y+1.082,z-.139,.624,.359,.011,0x51848b,'plain');
     B(x,y+.858,z-.18,.16,.155,.085,gold,'metal');
     B(x,y+.801,z+.148,.591,.032,.18,black,'metal');
     furniture('light',x+w*.344,z-.056,0,y+.784,.671,.671,.671);
     furniture('chair',x,z+.669,PI,y);
     solid(x,z,w,.665,y,y+1.3,'fixture');solid(x,z+.669,.524,.543,y,y+.914,'seat');
     shade(x,z+.316,w*1.33,1.64,y)
   }
   function dish(x,y,z,c){
     A('pot',x,y+.031,z,.232,.062,.232,ivory,'plain');
     A('cylinder',x,y+.064,z,.193,.007,.193,c,'plain');
     for(let j=0;j<2;j++)B(x+.153+.014*j,y+.008,z,.01,.013,.245,walnut,'wood')
   }
   function dining(x,z,kind=0,y=finishY){
     const long=kind===2,bar=kind===1,w=long?1.81:bar?.776:1.406;
     const topY=y+.792;
     furniture('table',x,z,0,y,w/1.406,1,1);
     solid(x,z,w,.81,y,topY+.002,'fixture');shade(x,z,w*1.51,1.634,y);
     const count=long?3:bar?1:2;
     for(const k of sides)for(let i=0;i<count;i++){
       const xx=x+(i-(count-1)/2)*.595;
       furniture('chair',xx,z+k*.643,k>0?PI:0,y);
       solid(xx,z+k*.65,.541,.517,y,y+.908,'seat');
       dish(xx,topY,z+k*.226,k>0?0xd18752:0x99a364)
     }
     if(!bar)furniture('vessel',x,z,0,topY,.628,.671,.628);
     const high=top?6.34-(z+2.62)*.397-.117:ceil;
     furniture('pendant',x,z,0,high-.86-(high>3.3?high-3.26:0));
     if(high>3.3)A('cylinder',x,(high+3.26)/2,z,.021,high-3.26,.021,walnut,'metal');
     goal('餐桌边',x+w/2+.399,z)
   }
   function salon(x,z,side=1,y=0,mini=false){
    const scale=mini?.804:1,loc=v=>x+side*scale*v;
    rug(x,z,3.08*scale,3.11*scale,y,accent);
    furniture('sofa',loc(-.96),z,side*L,y+.018,scale,1,scale,[0x39756b,0x486680,0x95583e,0x6c6559][(b.style+q.floor+(x>0?1:0))%4]);
    solid(loc(-.96),z,1.01*scale,2.29*scale,y,y+.987,'seat');
    shade(loc(-.96),z,1.58*scale,2.92*scale,y);
    furniture('tea',loc(.191),z,L,y+.018,scale,1,scale);
    solid(loc(.191),z,.665*scale,1.296*scale,y,y+.451,'fixture');
    shade(loc(.191),z,1.05*scale,1.585*scale,y);
    furniture('vessel',loc(.144),z-.258,0,y+.437,.624,.592,.624);
    if(!low)for(let j=0;j<2;j++)B(loc(.164),y+.456+j*.039,z+.217,.315,.038,.232,j?cream:frame,'fabric',.12*j);
    const shelf=loc(1.561);
    B(shelf,y+.241,z,.416,.403,2.11,walnut,'wood');
    B(shelf,y+.459,z,.463,.046,2.14,wood,'wood');
    for(let i=-1;i<=1;i++){
      B(shelf-side*.214,y+.251,z+i*.686,.025,.318,.672,ash,'wood');
      B(shelf-side*.247,y+.34,z+i*.686,.036,.018,.281,gold,'metal')
    }
    B(shelf,y+1.011,z,.076,.951,1.639,black,'metal');
    B(shelf,y+.518,z,.331,.092,.425,ink,'metal');
    let display=null,channel=(q.floor+b.style+1)%3;
    if(live){
     const screen=new T.Group();paint.root.add(screen);
     const service=pen(screen);
     service.add('face',shelf-side*.043,y+1.017,z,1.54,.841,1,0xe0e3d0,'art'+channel,-side*L);
     service.end();display=screen.children[0]
    }
    action('切换电视画面',shelf-side*.703,z+.198,1.076,()=>{
      channel=(channel+1)%4;display.visible=channel!==3;
      if(display.visible)display.material=material('art'+channel);
      toast(['落日山岚','远海余晖','山茶与霞','电视已关闭'][channel],1.2)
    },y);
    solid(shelf,z,.478,2.144,y,y+1.492,'fixture');
    const chair=pt(loc(-.911),z,y+1.157,side*L);
    action('沙发小坐',loc(-.91),z+1.154*scale+.369,1.401,()=>rest(chair,'海风客厅'),y);
    goal('起居室',loc(.845),z+.934,y)
   }
   function kitchen(k,x,z,wide=false){
    const len=wide?3.653:3.28;
    // Concealed manifold against the same riser as the shower, return under the threshold.
    const panel=(u,y,v,d,h,w,c,m='wood')=>B(k*(x+u),y,z+v,d,h,w,c,m);
    panel(0,.437,0,.575,.874,len,frame);
    panel(.015,.902,0,.674,.065,len+.052,ivory,'stone');
    panel(-.267,1.326,0,.059,.796,len,0xc3d2c8,'stone');
    for(let j=0;j<6;j++){
     const dz=(j-2.5)*len/6;
     panel(.297,.46,dz,.026,.713,len/6-.014,j===3?black:wood,j===3?'metal':'wood');
     panel(.337,.733,dz,.041,.025,.238,gold,'metal');
     panel(-.088,2.047,dz,.362,.775,len/6-.012,j%2?ivory:cream);
     panel(.097,1.688,dz,.023,.047,len/6-.032,gold,'metal');
     if(!low)panel(-.219,1.325,dz,.014,.77,.012,ivory,'stone')
    }
    panel(-.058,1.616,0,.326,.042,len-.138,milk,'lamp');
    panel(.037,.939,-.635,.444,.012,.769,ink,'metal');
    panel(.037,.948,-.635,.392,.012,.689,0x899fa1,'metal');
    for(let i=-1;i<=1;i+=2)panel(-.1,1.066,-.674+i*.088,.037,.238,.03,gold,'metal');
    panel(-.042,1.19,-.674,.199,.038,.207,gold,'metal');
    panel(.021,.953,.493,.496,.037,.803,black,'metal');
    for(const j of [-1,1]){
     A('cylinder',k*(x+.01),.982,z+.494+j*.19,.298,.023,.298,0x5f7174,'metal');
     A('cylinder',k*(x+.01),.995,z+.494+j*.19,.198,.01,.198,black,'metal')
    }
    A('pot',k*x,1.084,z+.67,.25,.17,.25,terra,'metal');A('cylinder',k*x,1.186,z+.67,.275,.037,.275,ivory,'metal');
    panel(.134,1.089,.67,.249,.042,.035,walnut);
    panel(.016,1.062,1.218,.486,.251,.463,cream,'metal');
    for(const j of [-.16,0,.16])A('cylinder',k*x,1.282,z+1.219+j,.106,.187,.106,j?ash:ivory,'plain');
    // Integrated refrigerator and a freezer drawer at the end of the run.
    panel(.035,1.099,-len/2+.314,.656,2.198,.631,0xbcc8c2,'metal');
    panel(.373,.639,-len/2+.314,.028,.019,.616,ink,'metal');
    panel(.392,1.355,-len/2+.549,.038,.865,.04,ink,'metal');
    solid(k*x,z,.716,len+.05,0,2.468,'fixture');
    action('查看厨房收纳',k*(x+.528),z+.4,1.252,()=>Trips.pick('厨房收纳','台面下是烤箱，冰箱下层为冷冻抽屉。',[
      ['厨房留影','保存此刻的厨房',()=>Trips.snapshot('海风厨房')],['查看随身食物','打开岛民背包',()=>{Life9.open('bag')}]
    ]));
    goal('厨房操作面',k*(x+.966),z)
   }
   function bathroom(k,x0,x1,z0,z1,label){
    const w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2;
    B(k*x,.014,z,w-.16,.028,d-.16,0xb6c8c3,'stone');
    B(k*(x0+.095),1.359,z,.026,2.72,d-.172,0x69918c,'stone');
    if(!low&&live){
     for(let j=0;j<6;j++)B(k*(x0+.112),.25+j*.452,z,.009,.012,d-.178,ivory);
     for(let j=1;j<=6;j++)B(k*(x0+.112),1.36,z0+d*j/7,.009,2.72,.012,ivory)
    }
    const vanity=z1-.564;
    B(k*(x0+.354),.469,vanity,.507,.718,.764,wood,'wood');
    B(k*(x0+.358),.859,vanity,.579,.071,.817,ivory,'stone');
    A('pot',k*(x0+.387),.952,vanity,.451,.114,.648,ivory,'plain');
    A('cylinder',k*(x0+.387),1.011,vanity,.382,.011,.515,0xa8bdba,'metal');
    A('cylinder',k*(x0+.199),1.033,vanity,.034,.279,.034,gold,'metal');
    B(k*(x0+.277),1.17,vanity,.189,.035,.035,gold,'metal');
    B(k*(x0+.14),1.684,vanity,.048,.919,.791,gold,'metal');
    B(k*(x0+.169),1.684,vanity,.013,.859,.734,0xabced2,'metal');
    B(k*(x0+.171),2.19,vanity,.089,.038,.747,milk,'lamp');
    solid(k*(x0+.364),vanity,.585,.827,0,1.175,'fixture');
    const toilet=x1-.574;
    furniture('wc',k*toilet,z0+.422,0,.028);
    solid(k*toilet,z0+.422,.47,.679,0,.854,'fixture');
    // Walk-in shower with a clear opening; water fittings share one equipment wall.
    const shower=z0+.729,s=x0+.68;
    B(k*s,.035,shower,1.053,.026,1.059,0x89a29e,'stone');
    B(k*s,.053,shower,.157,.013,.157,ink,'metal');
    B(k*(x0+1.249),1.035,z0+.367,.027,2.05,.542,0x9bc2c3,'glass');
    solid(k*(x0+1.249),z0+.367,.037,.542,0,2.076,'glass');
    B(k*(x0+1.249),2.07,z0+.367,.05,.045,.563,gold,'metal');
    A('cylinder',k*(x0+.166),1.659,shower,.031,1.152,.031,gold,'metal');
    B(k*(x0+.398),2.236,shower,.495,.034,.034,gold,'metal');
    A('cylinder',k*(x0+.641),2.197,shower,.287,.061,.287,gold,'metal');
    B(k*(x0+.173),1.064,shower,.144,.068,.362,gold,'metal');
    B(k*(x1-.177),1.474,z1-.256,.063,.068,.328,frame,'metal');
    B(k*(x1-.198),1.23,z1-.256,.074,.491,.257,ivory,'fabric');
    goal(label,k*x,z1-.828);goal('淋浴位',k*s,shower)
   }
   function bedroom(k,x0,x1,zhi,i,variant){
    const w=x1-x0,mid=(x0+x1)/2;
    const queen=w>=3.74,scale=queen?1:.78;
    const bx=mid+(w>4.88?.46:0),bz=-5.421;
    const col=[dye,0x597584,terra,0x816659][(i+q.floor+(k>0?1:0))%4];
    rug(k*bx,-5.033,min(2.736,w-.361),2.867,0,col);
    furniture('bed',k*bx,bz,0,.018,scale,1,1,col);
    solid(k*bx,bz,1.89*scale,2.224,0,1.083,'fixture');
    shade(k*bx,bz,2.653*scale,2.872);
    for(const u of sides){
      const cx=bx+u*(.94*scale+.319);
      if(cx<x0+.315||cx>x1-.315)continue;
      // Keep the case and its accessories together. Back edge −6.2645, in
      // front of the pleat envelope; the inner plinth bears on the rug.
      const z=-6.020,base=.018,sill=base+.513;
      B(k*cx,base+.2565,z,.486,.513,.489,wood,'wood');
      B(k*cx,base+.3705,z+.25,.417,.187,.021,cream);
      B(k*cx,base+.3795,z+.275,.118,.023,.032,gold,'metal');
      solid(k*cx,z,.486,.489,base,sill+(u===-1?.408:.391),'fixture');
      if(u===-1)furniture('light',k*cx,z+.005,0,sill,.712,.712,.712);
      else furniture('vessel',k*cx,z+.005,0,sill,.57,.57,.57)
    }
    if(w>4.81){
     const cx=k*(x0+.414);
     if(variant==='A')desk(k*(x0+1.344),-5.906,1.878);
     else{
       const v=variant==='D'?-5.695:-4.96,width=variant==='D'?1.453:2.467;
       B(cx,1.205,v,.596,2.41,width,wood,'wood');
       for(let j=0;j<3;j++){
        const zz=v+(j-1)*width/3;
        B(cx+k*.313,1.252,zz,.036,2.228,width/3-.018,cream);
        B(cx+k*.354,1.082,zz+.127,.04,.443,.026,gold,'metal')
       }
       solid(cx,v,.72,width,0,2.412,'fixture')
     }
    }else{
      const xx=x0+.265;
      B(k*xx,1.096,-4.095,.343,2.193,1.057,wood,'wood');
      for(const s of sides){
        B(k*(xx+.18),1.126,-4.095+s*.255,.03,2.049,.496,ivory);
        B(k*(xx+.207),1.11,-4.095+s*.087,.027,.321,.033,gold,'metal')
      }
      solid(k*xx,-4.095,.407,1.058,0,2.21,'fixture')
    }
    picture(k*(x1-.119),1.628,-4.787,1.326,-k*L,(i+b.style)%3);
    const side=bx+.959*scale+.415<x1-.328?1:-1,ax=k*(bx+side*(.96*scale+.366));
    goal('卧室 '+i+' 床侧',ax,-4.799);
    action('坐在床边',ax,-4.865,1.14,()=>rest(pt(k*(bx+.754*scale*side),-4.98,1.266,k*side*L),'窗边卧室'));
    goal('卧室 '+i,k*mid,(zhi-4.258)*.5)
   }
   function mezzanine(k){
    const n=19,x=8.95,z0=2.73,run=.3,rise=H/n,back=z0-run*n;
    const w=1.228;
    for(let j=0;j<n;j++){
     const v=z0-(j+.5)*run,u=rise*(j+1);
     B(k*x,u-.039,v,w,.078,.306,wood,'wood');
     B(k*x,(u-.081)*.5,v,w-.08,u-.081,.297,frame);
     if(!low){
      B(k*x,u-.019,v+.154,w-.074,.018,.014,gold,'metal');
      B(k*(x-.588),u*.5,v,.04,max(.021,u-.123),.286,ash,'wood')
     }
     // One two-sided solid per tread. The standard island capsule handles ascent and descent.
     solid(k*x,v,w,.301,0,u,'stair');
     if(j%2===0)B(k*8.301,u+.471,v,.036,.982,.036,frame,'metal')
    }
    B(k*8.301,H*.5+.998,(z0+back)*.5,.069,.073,hypot(run*n,H),walnut,'wood',0,Math.atan2(H,n*run));
    // Keep players on the treads without creating an invisible wall under the loft.
    for(let j=0;j<n;j++)solid(k*8.301,z0-run*(j+.5),.068,run,0,rise*(j+1)+.984,'partition');
    B(k*5.819,H-.115,(back-6.722)*.5,7.824,.23,6.722+back,cream,'stone');
    solid(k*5.819,(back-6.722)*.5,7.824,6.722+back,H-.23,H,'slab');
    B(k*5.819,H+.009,(back-6.722)*.5,7.824,.018,6.722+back,wood,'wood');
    B(k*5.126,H+1.028,back+.007,6.44,.071,.099,wood,'wood');
    for(let j=0;j<=16;j++)B(k*(1.923+j*.398),H+.516,back+.007,.037,1.001,.037,frame,'metal');
    solid(k*5.126,back+.007,6.44,.099,H,H+1.065,'partition');
    B(k*1.901,3.12,.989,.163,.203,7.98,plaster);
    B(k*1.901,3.12,-4.831,.163,.203,3.734,plaster);
    solid(k*1.901,-.855,.17,11.623,H-.26,6.28,'partition');
    solid(k*9.734,-.855,.203,11.623,ceil-.02,6.28,'outer');
    solid(k*5.815,-6.731,7.84,.21,H-.26,5.812,'outer');
    desk(k*5.895,-6.204,1.997,H+.018);
    library(k*3.61,-6.532,2.171,H+.018);
    rug(k*4.476,-4.247,3.65,1.867,H+.018,frame);
    furniture('chair',k*3.226,-4.32,k*.75,H+.036);
    solid(k*3.226,-4.32,.653,.655,H,H+.951,'seat');
    furniture('tea',k*4.356,-4.286,0,H+.036,.798,.94,.79);
    furniture('light',k*4.526,-4.261,0,H+.43,.701,.7,.7);
    solid(k*4.356,-4.286,1.037,.527,H,H+.869,'fixture');
    plant(k*8.588,-5.991,1.24,H+.018);solid(k*8.588,-5.991,.581,.561,H,H+.819,'fixture');
    action('靠窗读书',k*3.692,-4.809,1.21,()=>rest(pt(k*3.26,-4.345,H+1.22,k*.926),'阁楼书房'),H);
    goal('楼梯起步',k*x,z0+.618);goal('阁楼上口',k*x,back-.641,H);
    goal('阁楼书房',k*5.674,-4.335,H)
   }
   function dwelling(k,unit){
    const code=unit.plan,whole=!unit.hand,master=code==='D'&&k>0;
    const double=['B','C','D','E'].includes(code)&&!master;
    const cut=code==='C'?-3.19:code==='A'?-2.77:-2.97;
    const wet=code==='C'?4.661:4.343;
    const split=code==='C'?6.07:5.82;
    const floorColor=[0xba8c63,0xd5b991,0xb68b6e,0xcaa779][(q.floor+(k===1?1:0)+b.style)%4];
    B(k*5.777,.004,-.846,7.701,.008,11.411,floorColor,'wood');
    if(live&&!low)for(let j=0;j<35;j++)B(k*5.827,.008,-6.424+j*.322,7.602,.002,.004,0x926947,'wood');
    // Storage jamb, bedroom wall, shower compartment and riser are independent of detail.
    wall(k*1.9,-2.727,k*1.9,4.997,[.23,1.431,whole?null:unit.number+' 入户门',unit]);
    wall(k*1.9,cut,k*wet,cut);
    wall(k*wet,cut,k*wet,-.709,[(cut-.709)*.5,1.113,'卫浴移门']);
    wall(k*1.9,-.709,k*wet,-.709);
    bathroom(k,1.9,wet,cut,-.709,'公卫');
    B(k*2.141,1.497,-.949,.305,2.979,.328,frame,'stone');
    solid(k*2.14,-.949,.304,.327,0,2.972,'shaft');
    if(double){
     const leftDoor=(wet+split)*.5;
     wall(k*wet,cut,k*split,cut,[k*leftDoor,1.077,'次卧门']);
     wall(k*split,cut,k*9.72,cut,[k*(split+1.614),1.234,'主卧门']);
     wall(k*split,-6.64,k*split,cut);
     bedroom(k,1.9,split,cut,1,code);
     bedroom(k,split,9.714,cut,2,code)
    }else{
     wall(k*wet,cut,k*9.72,cut,[k*(master?5.692:5.479),1.247,'卧室门']);
     if(master){
      wall(k*wet,-6.638,k*wet,cut,[-3.997,1.11,'套卫门']);
      bathroom(k,1.9,wet,-6.715,cut,'主卧套卫')
     }
     bedroom(k,master?wet:1.9,9.714,cut,1,code)
    }
    // Front landing, reveal, walkable loggia, drying rack and corrugated linen.
    B(k*5.802,.007,5.854,7.578,.014,1.728,0xb69671,'wood');
    for(let j=0;j<10;j++)B(k*5.807,.015,5.066+j*.168,7.534,.003,.011,walnut,'wood');
    for(const u of [2.273,9.328])for(let j=0;j<(low?3:7);j++){
      const w=low?.144:.067;
      A('cylinder',k*(u+(u<5?1:-1)*w*j),1.305,4.746+.047*sin(j*3.04),w*1.489,2.564,.127,j%2?0xe9d9be:ivory,'fabric')
    }
    B(k*5.778,2.63,4.753,7.413,.054,.099,walnut,'wood');
    for(const xx of [2.576,5.8,9.05])B(k*xx,2.642,4.84,.033,.041,.231,gold,'metal');
    let closed=false,left=null,right=null,travel=0;
    if(live){
      // The two draperies hang inside the glazing and never cover the balcony door.
      const drape=(u,v)=>{
        const obj=new T.Group();paint.root.add(obj);const cloth=pen(obj),n=low?11:29;
        for(let i=0;i<n;i++){
          const t=(i+.5)/n;
          cloth.panel(k*t*(v-u),1.372,.028*sin(i*2.83),(v-u)/n*1.17,2.501,.037,i%2?cream:ivory,'fabric',k*(i%2?.228:-.228))
        }
        cloth.end();obj.position.set(k*u,0,4.663);obj.scale.x=.064;return obj
      };
      left=drape(2.38,4.274);right=drape(9.243,6.271);
      (ledger.animation??=[]).push(dt=>{
         travel=cl(travel+(closed?1:-1)*dt*1.581,0,1);
         left.scale.x=right.scale.x=.064+.936*travel*travel*(3-2*travel)
      })
    }
    action('合拢客厅窗帘',k*6.028,4.482,.978,()=>{
      closed=!closed;curtainAction.label=closed?'拉开客厅窗帘':'合拢客厅窗帘'
    });
    const curtainAction=ledger.actions.at(-1);
    // The timber sill projects to −6.5215. Keep the whole folded cloth in
    // the free slot between sill and furniture, in both detail tiers.
    const curtainZ=-6.393;
    for(const side of sides){
      B(k*(5.812+3.457*side),2.711,-6.419,.093,.113,.423,gold,'metal');
      for(let j=0;j<(low?3:8);j++){
        const x=5.816+side*(3.435-(low?.152:.062)*j);
        A('cylinder',k*x,1.421,curtainZ+.037*cos(j*2.46),low?.19:.079,2.531,.131,j%2?cream:0xe5dac6,'fabric');
        B(k*x,2.702,curtainZ,.023,.048,.027,gold,'metal')
      }
    }
    B(k*5.816,2.739,curtainZ,7.077,.047,.092,wood,'wood');
    furniture('chair',k*7.849,5.722,k*.38+PI*.09,deck104);
    solid(k*7.849,5.722,.59,.59,deck104,deck104+.901,'seat');
    plant(k*2.821,5.81,.952,deck104);
    solid(k*2.821,5.81,.431,.449,deck104,deck104+.876,'fixture');
    for(let j=0;j<2;j++){
     const x=k*(3.216+j*.343);
     A('cylinder',x,deck104+.16,6.23,.307,.32,.307,terra,'plain');
     A('orb',x,deck104+.401,6.23,.39,.38,.39,j?0x849756:leaf,'plain');
     solid(x,6.23,.39,.39,deck104,deck104+.591,'fixture')
    }
    if(!live)balconyFrame(b.style,q.floor,k,(x,z,w,d,a,pier)=>{
     // Routing reads conservative axis extents. Walking tests actual rotated blades.
     if(pier||record||b.sx!==b.sz){
       const c=abs(cos(a)),s=abs(sin(a));
       solid(x,z,w*c+d*s,w*s+d*c,0,h-.214,'pier')
     }else{
       const v=pt(x,z);
       block(v.x,v.z,w*b.sx,d*b.sz,(b.a+a)*180/PI,v.y,v.y+h-.214,'pier')
     }
    });
    action('在阳台看风景',k*7.45,5.806,1.05,()=>rest(pt(k*7.849,5.722,deck104+1.232,PI-k*.21),'海风阳台'));
    goal('阳台',k*5.337,5.761);
    // Entry return and a low shoe cabinet keep the line of travel free.
    B(k*3.407,.408,-.448,1.184,.817,.32,wood,'wood');
    B(k*3.407,.838,-.448,1.226,.044,.363,ivory,'stone');
    for(let j=0;j<3;j++)B(k*(3.017+.391*j),.433,-.273,.377,.717,.027,cream);
    furniture('vessel',k*3.091,-.452,0,.861,.512,.521,.512);
    picture(k*3.479,1.623,-.591,1.371,0,(q.floor+b.style)%3);
    solid(k*3.407,-.448,1.201,.348,0,.89,'fixture');
    action(unit.number+' · 看房资料',k*3.454,-.043,1.353,()=>details(unit),0,.08);
    goal('入户',k*2.59,.258);
    if(!whole||k===1)kitchen(k,2.359,2.824,whole);
    else{
     const x=k*2.401;
     B(x,.446,2.978,.602,.893,2.561,wood,'wood');
     B(x,.937,2.978,.637,.078,2.603,ivory,'stone');
     for(let i=0;i<26;i++)B(x+k*.329,.479,1.765+.096*i,.029,.784,.029,walnut,'wood');
     furniture('light',x,3.796,0,.976);plant(x,2.012,.615,.976);
     solid(x,2.978,.654,2.613,0,1.522,'fixture');
     picture(k*2.02,1.81,2.798,1.571,k*L,1)
    }
    if(whole&&k===1){
      dining(5.31,2.334,2);library(8.867,-2.812,1.383);
      B(9.26,.503,1.611,.671,1.006,3.271,wood,'wood');
      B(9.26,1.043,1.611,.712,.075,3.329,ivory,'stone');
      for(let j=0;j<6;j++)B(8.914,.517,.291+j*.524,.021,.824,.492,frame);
      furniture('vessel',9.212,2.837,0,1.081);
      solid(9.26,1.611,.712,3.329,0,1.149,'fixture');
      plant(8.944,4.168,1.21);solid(8.944,4.168,.556,.557,0,1.181,'fixture')
    }else{
      if(top){
        mezzanine(k);
        dining(k*4.102,2.428,1);
        salon(k*6.593,2.429,k,0,true)
      }else{
        if(!whole)dining(k*4.46,2.457,code==='B'?0:1);
        salon(k*(whole?6.634:7.444),code==='C'?2.324:2.528,k);
        const x=k*9.083;
        plant(x,-1.846,1.414);solid(x,-1.846,.623,.623,0,.852,'fixture');
        furniture('light',k*(whole?5.624:6.441),.959,0,.627,.827,.827,.827);
        A('cylinder',k*(whole?5.624:6.441),.587,.959,.547,.08,.547,wood,'wood');
        A('cylinder',k*(whole?5.624:6.441),.285,.959,.193,.571,.193,frame,'metal');
        A('cylinder',k*(whole?5.624:6.441),.031,.959,.483,.062,.483,frame,'metal');
        solid(k*(whole?5.624:6.441),.959,.55,.55,0,1.12,'fixture')
      }
    }
    for(let i=0;i<3;i++)A('cylinder',k*(3.38+i*2.328),ceil-.027,-4.768,.283,.039,.283,milk,'lamp');
    if(!top)for(const i of [2,4])A('cylinder',k*7.62,ceil-.024,i-.254,.311,.042,.311,milk,'lamp')
   }
   // The four house finishes carry into the shared rooms. Every cabinet, mail
   // slot and reading ledge is fixed to its own backing, not the clear opening.
   function neighbours(k){
    const theme=b.style,initials=['海风借阅','陶作茶台','旅人阅览','草木小馆'][theme];
    if(k===-1){
      // The bentwood chair faces the garden, beyond the end of the TV.
      const sx=-8.934,sz=3.879;
      furniture('chair',sx,sz,PI*.245);
      solid(sx,sz,.672,.674,0,.911,'seat');
      const sideX=-8.196;
      A('cylinder',sideX,.054,4.173,.455,.108,.455,frame,'metal');
      A('cylinder',sideX,.317,4.173,.148,.445,.148,wood,'wood');
      A('cylinder',sideX,.559,4.173,.653,.067,.653,cream,'stone');
      furniture('vessel',sideX,4.173,0,.593,.546,.56,.546);
      solid(sideX,4.173,.657,.657,0,.972,'fixture');
      plant(-9.169,.181,1.287);
      solid(-9.169,.181,.601,.601,0,1.152,'fixture');
      B(-8.088,.054,-1.155,2.758,.108,.626,walnut,'wood');
      B(-8.088,.448,-1.155,2.801,.732,.662,frame,'wood');
      B(-8.088,.851,-1.155,2.858,.074,.761,ivory,'stone');
      for(let j=-2;j<=2;j++){
        const u=-8.088+j*.54;
        B(u,.478,-.809,.513,.594,.038,j%2?wood:cream,'wood');
        B(u,.613,-.778,.203,.029,.041,gold,'metal')
      }
      solid(-8.088,-1.155,2.858,.829,0,1.292,'fixture');
      if(theme===0||theme===2){
        books(-8.455,.888,-1.213,1.272,theme*3+1);
        furniture('light',-7.169,-1.144,0,.888,.71,.71,.71);
        for(let j=0;j<3;j++)B(-7.684,.91+.045*j,-1.144,.467,.044,.361,[dye,ivory,accent][j],'fabric',.083*j)
      }else if(theme===1){
        furniture('vessel',-8.981,-1.154,0,.888,.753,.773,.753);
        for(const j of [-1,0,1]){
         const u=-7.802+j*.449;
         A('cylinder',u,.905,-1.144,.349,.034,.349,walnut,'wood');
         A('pot',u,1.026,-1.144,.243,.209,.243,[terra,dye,cream][j+1]);
         A('cylinder',u,1.133,-1.144,.202,.009,.202,0x64402e)
        }
      }else for(const j of [-1,0,1])plant(-8.106+j*.746,-1.138,.573+j*.153,.888);
      picture(-8.077,1.948,-1.562,2.121,0,(theme+1)%3);
      A('face',-8.078,2.931,-1.565,1.203,.329,1,0xffffff,'txt'+initials);
      action(initials+' · 靠窗坐坐',-8.778,3.191,.951,()=>rest(pt(sx,sz,1.174,PI*.755),initials),0,-.105);
      goal(initials,-7.797,.261);
      // A framed glazed end to the reading desk preserves the path to the shelves.
      B(-6.581,.364,-4.439,.101,.692,2.249,wood,'wood');
      B(-6.581,1.183,-4.439,.033,.945,2.217,0x89bbba,'glass');
      for(const j of [-1,0,1])B(-6.581,.843,-4.439+j*1.103,.082,1.652,.065,gold,'metal');
      B(-6.581,1.684,-4.439,.112,.052,2.297,walnut,'wood');
      solid(-6.581,-4.439,.108,2.297,.018,1.715,'glass');
      action('阅览室 · 桌边读书',-7.647,-2.982,.987,()=>rest(pt(-7.923,-3.826,1.235,0),'邻里阅览室'),0,-.072)
    }else{
      // Shelves, folded linen and a hanging rail in the common washroom.
      B(2.485,.074,-3.712,.714,.112,2.661,walnut,'wood');
      B(2.485,.473,-3.712,.745,.759,2.689,dye,'wood');
      B(2.485,.883,-3.712,.807,.061,2.756,ivory,'stone');
      solid(2.485,-3.712,.808,2.756,.018,2.284,'fixture');
      for(let j=0;j<4;j++){
       const z=-4.601+j*.605;
       B(2.873,.463,z,.039,.613,.566,wood,'wood');
       B(2.916,.638,z,.056,.026,.198,gold,'metal');
       const c=[cream,dye,ivory,accent][j];
       for(let i=0;i<3-(j%2);i++){
         const y=.967+i*.107;
         B(2.482,y,z,.581,.106,.453,i%2?ivory:c,'fabric');
         B(2.778,y,z,.015,.082,.418,i%2?c:cream,'fabric')
       }
      }
      for(const j of sides)A('cylinder',2.421,1.584,-3.723+j*1.17,.036,1.341,.036,gold,'metal');
      B(2.421,2.248,-3.723,.045,.045,2.445,gold,'metal');
      for(let j=0;j<6;j++){
        const z=-4.583+j*.322;
        B(2.421,2.163,z,.017,.206,.017,gold,'metal');
        for(const k of sides)B(2.421+k*.106,2.011,z,.246,.034,.035,wood,'wood',0,0,-k*.515);
        B(2.421,1.955,z,.443,.021,.031,wood,'wood');
        if(j%2===0)B(2.421,1.692,z,.367,.553,.034,[cream,accent,ivory][j/2],'fabric')
      }
      for(let i=0;i<3;i++){
       const z=-3.96+i*.416;
       A('cylinder',8.826,1.146,z,.265,.406,.265,i===1?dye:ivory);
       A('cylinder',8.826,1.38,z,.157,.063,.157,gold,'metal');
       B(8.826,1.145,z-.133,.127,.106,.012,accent,'wood')
      }
      action('洗衣间 · 整理衣装',3.421,-3.294,.967,()=>Closet103.open('bag'),0,-.14);
      goal('叠衣与晾衣架',3.421,-3.294);
      // The small return cabinet and upholstered bench do not narrow the gallery axis.
      B(8.656,.161,-.961,1.579,.308,.844,frame,'wood');
      B(8.656,.402,-.961,1.627,.174,.86,cream,'fabric');
      B(8.656,.702,-1.342,1.627,.605,.156,accent,'fabric');
      B(8.656,1.866,-1.541,1.688,1.512,.122,wood,'wood');
      picture(8.656,1.869,-1.462,1.417,0,theme%3);
      solid(8.656,-.961,1.627,.861,0,1.037,'seat')
    }
   }
   function publicRoom(k){
    neighbours(k);
    wall(k*1.9,-2.755,k*1.9,4.997,[1.34,3.183]);
    wall(k*1.9,-1.692,k*9.727,-1.692,[k*5.761,1.852]);
    A('face',k*5.761,2.709,-1.592,1.06,.31,1,0xffffff,'txt'+(k>0?'共享洗衣':'邻里阅览'));
    goal(k>0?'洗衣间':'阅览室',k*5.76,-3.034);
    goal(k>0?'信报厅':'访客厅',k*3.145,1.858);
    if(k<0){
     salon(-6.331,1.77,-1);
     library(-4.695,-6.475,4.231);library(-8.023,-6.475,1.869);
     desk(-7.923,-4.519,2.231);dining(-4.24,-4.046);
     picture(-9.598,1.759,-4.597,2.081,L,1);
     plant(-2.948,3.854,1.498);solid(-2.948,3.854,.673,.673,0,.923,'fixture')
    }else{
     for(let j=0;j<5;j++){
      const x=3.943+j*.959,z=-5.953;
      B(x,.651,z,.909,1.302,.936,ivory,'metal');
      B(x,1.114,z+.484,.826,.172,.047,frame,'metal');
      B(x-.201,1.105,z+.511,.226,.093,.019,milk,'lamp');
      for(const [r,y,v,c] of [[.731,.563,.496,0x97afa9],[.619,.563,.536,black],[.509,.563,.566,0x446473]])
        A('cylinder',x,y,z+v,r,.053,r,c,'metal',0,L)
     }
     B(5.863,1.347,-5.933,4.884,.087,1.076,ash,'wood');
     solid(5.86,-5.905,4.901,1.121,0,1.392,'fixture');
     for(let i=0;i<4;i++)B(4.307,1.448+.111*i,-5.931,.939,.108,.59,i%2?ivory:dye,'fabric');
     B(8.82,.433,-3.567,1.203,.862,2.311,cream,'wood');
     B(8.82,.902,-3.567,1.253,.076,2.363,wood,'wood');
     solid(8.82,-3.567,1.259,2.365,0,.954,'fixture');
     B(3.881,1.34,-1.338,3.237,2.344,.465,walnut,'wood');
     for(let i=0;i<6;i++)for(let j=0;j<6;j++){
      const x=2.587+i*.517;
      B(x,.388+j*.374,-1.093,.488,.343,.028,j%2?wood:cream,'metal');
      B(x,.461+j*.374,-1.065,.301,.048,.035,ink,'metal');
      B(x+.131,.311+j*.374,-1.061,.061,.045,.036,gold,'metal')
     }
     solid(3.881,-1.311,3.247,.523,0,2.522,'fixture');
     B(6.61,.531,1.902,3.227,1.061,.913,frame,'wood');
     B(6.61,1.097,1.902,3.321,.072,.986,cream,'stone');
     for(let j=0;j<35;j++)B(5.047+j*.092,.557,2.379,.036,.953,.039,wood,'wood');
     furniture('light',7.735,1.917,0,1.133);
     furniture('vessel',5.395,1.906,0,1.133);
     B(6.581,1.157,2.061,.677,.048,.359,walnut,'wood');
     B(6.581,1.186,2.061,.622,.011,.311,ivory);
     solid(6.61,1.902,3.321,.986,0,1.169,'fixture');
     action('翻看本栋户型册',6.491,2.761,2.05,()=>listing(b));
     plant(8.911,3.818,1.531);solid(8.911,3.818,.661,.661,0,1.017,'fixture')
    }
    B(k*5.781,.009,-4.139,7.631,.018,4.657,k>0?0xb9c6bc:ash,k>0?'stone':'wood');
    for(let j=0;j<3;j++)for(let i=0;i<2;i++)A('cylinder',k*(3.22+2.519*i),ceil-.032,3.241-3.961*j,.389,.059,.389,milk,'lamp')
   }
   goal('电梯停靠',0,-1.23);
   solid(0,0,19.82,13.86,-.232,0,'slab');
   solid(0,-6.741,19.51,.205,0,ceil,'outer');
   solid(0,-4.735,3.832,4.125,0,ceil,'shaft');
   const depth=top?4.91:6.15;
   if(lobby){
    solid(0,6.15,3.8,.245,2.561,ceil,'outer');
    goal('门内',0,5.28);goal('门槛',0,6.15)
   }else solid(0,depth,3.811,.209,0,ceil,'glass');
   if(q.units.length===1)wall(-1.9,-.44,1.9,-.44,[0,1.729,q.units[0].number+' 入户门',q.units[0]]);
   // Staggered brass and satin stainless lift doors. The cabin takes over at this plane.
   for(const k of sides){
    solid(k*9.734,-.892,.196,11.736,0,ceil,'outer');
    solid(k*1.9,5.829,.199,1.886,0,ceil,'outer');
    if(lobby){
     solid(k*5.817,4.916,7.803,.213,0,ceil,'glass');
     solid(k*1.591,6.146,.676,.276,0,2.638,'outer');
     for(const u of [2.14,9.422])solid(k*u,6.47,.443,.587,0,ceil,'outer');
     solid(k*3.132,6.455,1.49,.324,0,2.708,'outer');
     publicRoom(k)
    }else{
     solid(k*3.147,4.915,2.494,.205,0,ceil,'glass');
     solid(k*7.941,4.915,3.612,.205,0,ceil,'glass');
     solid(k*5.268,4.915,1.753,.213,2.631,ceil,'outer');
     solid(k*5.808,6.755,7.728,.207,0,1.191,'glass');
     solid(k*9.661,5.841,.303,1.859,0,ceil,'outer');
     solid(k*1.923,6.436,.282,.839,0,ceil,'outer');
     const unit=q.units.find(u=>u.hand===k||!u.hand);
     dwelling(k,unit)
    }
    B(k*.499,1.221,-2.656,.986,2.439,.061,0xad9980,'metal');
    B(k*.04,1.219,-2.616,.022,2.434,.024,walnut,'metal');
    B(k*1.074,1.257,-2.641,.134,2.52,.171,gold,'metal');
    B(k*1.169,1.257,-2.638,.032,2.52,.152,milk,'lamp');
    for(let j=0;j<6;j++)B(k*(1.254+j*.097),1.297,-2.615,.039,2.57,.164,wood,'wood');
    B(k*1.392,.009,1.802,.027,.018,6.414,gold,'metal');
    if(lobby){
     B(k*1.788,1.548,4.28,.113,3.096,2.889,wood,'wood');
     for(let i=0;i<22;i++)B(k*1.709,1.55,2.916+.129*i,.074,3.1,.037,walnut,'wood');
     B(k*1.65,1.555,4.727,.101,1.466,.097,milk,'lamp');
     picture(k*1.591,1.655,3.766,1.36,-k*L,k>0?1:2);
     plant(k*1.397,5.206,1.121);solid(k*1.397,5.206,.59,.579,0,1.142,'fixture');
     solid(k*1.739,4.277,.268,2.892,0,3.089,'partition')
    }
   }
   B(0,2.493,-2.645,2.283,.13,.188,gold,'metal');
   A('face',0,2.746,-2.608,.634,.182,1,0xffffff,'txt'+q.floor+'F');
   B(1.486,1.316,-2.446,.237,.549,.069,ink,'metal');
   for(let j=0;j<2;j++)A('cylinder',1.486,1.245+j*.156,-2.399,.069,.029,.069,j?gold:milk,'lamp',0,L);
   action('乘电梯 · '+q.floor+'F',0,-1.724,2.243,()=>lift(b,q),0,.22);
   if(!top){
    B(0,ceil-.057,1.736,2.741,.067,6.81,cream,'stone');
    for(let i=0;i<4;i++)A('cylinder',0,ceil-.124,-.898+i*1.748,.261,.052,.261,milk,'lamp')
   }
   if(!lobby){
    goal('前室',0,1.82);
    const side=(q.floor+b.style)%2?1:-1;
    // A small ceramic-and-book shelf, lit from the picture rail. Even the
    // shallow loft vestibule keeps 2.5 m clear between the two inner walls.
    B(side*1.526,.36,2.986,.414,.676,1.427,wood,'wood');
    B(side*1.526,.735,2.986,.459,.074,1.461,ivory,'stone');
    for(const j of [-1,0,1]){
      B(side*1.304,.373,2.986+.451*j,.023,.563,.415,j?frame:dye,'wood');
      B(side*1.277,.423,2.987+.451*j,.041,.121,.021,gold,'metal')
    }
    solid(side*1.526,2.986,.511,1.47,0,1.096,'fixture');
    if((q.floor+b.style)%3===0)furniture('light',side*1.516,3.301,0,.772,.568,.568,.568);
    else furniture('vessel',side*1.516,3.301,0,.772,.482,.463,.482);
    for(let i=0;i<3;i++)B(side*1.521,.791+i*.038,2.627,.321,.038,.438,[dye,ivory,accent][i],'fabric',i*.062);
    B(side*1.614,2.237,2.987,.319,.071,1.328,frame,'metal');
    B(side*1.512,2.191,2.987,.106,.023,1.256,milk,'lamp');
    B(0,.011,2.957,3.563,.022,3.715,0xbeb2a1,'stone');
    B(0,.336,depth-.569,2.463,.403,.649,wood,'wood');
    B(0,.072,depth-.569,2.279,.145,.533,frame,'wood');
    shade(0,depth-.572,3.245,1.69,.022);
    for(const k of sides){
      B(k*.871,.717,depth-.457,.48,.376,.225,k>0?dye:cream,'fabric',0,.096,k*.071);
      B(k*1.757,1.414,1.39,.089,1.104,.074,milk,'lamp')
    }
    for(let j=0;j<11;j++)B(1.773,1.39,2.224+j*.151,.081,2.526,.052,wood,'wood');
    picture(1.691,1.598,2.947,1.153,-L,(b.style+q.floor+1)%3);
    B(0,.556,depth-.569,2.366,.11,.616,accent,'fabric');
    solid(0,depth-.569,2.461,.651,0,.616,'fixture');
    picture(-1.767,1.613,2.996,1.633,L,(b.style+q.floor)%3);
    if(top){
     B(0,3.059,1.141,3.861,.116,7.781,cream);
     solid(0,1.141,3.86,7.781,3.001,3.116,'slab')
    }
   }else{
    rug(0,3.827,2.466,3.346,0,frame);action('本栋看房导览',0,4.874,1.732,()=>listing(b))
   }
   return ledger
 }
 function rest(p,title){
   const s={kind:'rest9',title,pad:true,exit:{...P},buttons:[['KeyE','起身',()=>Trips.leave(true),'main'],['Space','留影',()=>Trips.snapshot(title)]]};
   const home=locate()?.unit;
   if(home&&sales.stay?.(home))s.buttons.splice(1,0,['KeyR','在家休息',()=>sales.rest(home)]);
   s.tick=(dt,j)=>{s.pan+=dt*j.h;s.tilt=cl(s.tilt+dt*j.v,-1.21,1.126);Trips.status(title,'拖动环顾 · 空格留影 · E 起身')};
   s.lens=t=>Trips.camera(p.x,p.y+.005*sin(t*1.528),p.z,p.yaw+s.pan,p.pitch+s.tilt,64);Trips.begin(s)
 }
 function lift(b,q){
  const rows=b.levels.map(v=>[v.floor+'F　'+v.name,v===q?'所在楼层':v.units.map(u=>info(u)).join(' ／ ')||'返回门厅与社区公园',
   ()=>ride(b,v.floor),q===v]);
  Trips.pick(b.title+' · 住户电梯','选择楼层。出梯后即可进入前室，门旁有对应房号。',rows)
 }
 function ride(b,f){
  if(typeof b==='string')b=building(b);
  if(!b?.levels[f-1])return false;
  const p=b.levels[f-1];
  return Lift10.ride({id:b.id,title:b.title,stops:b.levels,to:f,half:.988,depth:1.45,clearance:4.37,slack:1.13,
    onArrive:()=>{update();if(p.units.length)toast(p.name+' · 到达候梯厅',2)}})
 }
 function listing(b){
   Trips.pick(b.title,b.floors+' 层 · '+b.units.length+' 户　挑选房号即可查看分户面积、阳台与看房入口。',b.units.map(u=>[
    u.number+'　'+u.title+' · '+info(u),u.area+' ㎡ · '+u.price+' 岛币'+(sales.status?' · '+sales.status(u):''),()=>details(u)
   ]))
 }
 function details(u){
   if(typeof u==='string')u=book.lookup.get(u);
   if(!u)return false;
   const b=building(u.plotId),rows=[
    ['到入户门前','从候梯厅步行看房',()=>visit(u.id),true],
    ['回到首层','共享客厅、洗衣房和信报厅',()=>go(b.arrival)],
    ['本栋全部房源',b.units.length+' 户可参观',()=>listing(b)]
   ];
   if(sales.open)rows.unshift(['购房中心',sales.status?.(u)||'查询产权或申请购买',()=>sales.open(u)]);
   Trips.pick(u.name+' · '+u.title,info(u)+'　'+u.description+'。套内约 '+u.area+' ㎡'+(u.loft?'，含阁楼 '+u.loftArea+' ㎡':'')+'，另有阳台 '+u.balcony+' ㎡。参考总价 '+u.price+' 岛币。',rows);
   return true
 }
 function go(p,doorway=null){
  if(!p)return false;
  if(state.ride||Trips.active||state.boat||state.travel==='wing'){toast('请先结束当前行程。');return false}
  // Share a doorway and leave both handles reachable, even on the first
  // simultaneous visit before a peer position has been received.
  const lane=doorway&&(state.joined||state.peer)?(state.seat?.66:-.66):0;
  const advance=doorway&&!doorway.hand?.30:0;
  const pair=doorway?safeSite(p.x+lane*cos(p.yaw)+advance*sin(p.yaw),p.z+lane*sin(p.yaw)-advance*cos(p.yaw),p.y,false,0,state.peer):null;
  const site=pair&&abs(pair.y-p.y)<.16?pair:typeof cityLanding104==='function'?cityLanding104(p,1.081):safeSite(p.x,p.z,p.y,false,1.081,state.peer);
  if(!site||abs(site.y-p.y)>.16){toast('门口有人，请稍后再来。');return false}
  if(state.modal)closeSheet();clearKeys();state.nav='';
  const yaw=doorway?Math.atan2(doorway.door.x-site.x,site.z-doorway.door.z):p.yaw;
  place(site.x,site.z,yaw,p.pitch,site.y);
  if(typeof miniTime!=='undefined')miniTime=-1000;
  optics.reset();update();return true
 }
 function visit(id){
  const u=book.lookup.get(id);
  if(!u)return false;
  if(sales.canVisit&&!sales.canVisit(u)){toast('住户暂不接待访客。');return false}
  const ok=go(u.arrival,u);
  if(ok){const r=active.get(u.plotId+'-f'+u.floor);for(const d of r?.doors||[])if(d.name===u.number+' 入户门')d.open();toast(u.number+' · '+u.title+'　'+info(u),2.6)}
  return ok
 }
 function building(id){return book?.buildings.find(b=>b.id===id)}
 function levelAt(b,y){
   const h=y-b.y;
   if(h<-.584||h>b.height+.1)return null;
   const n=h<G-.29?1:cl(2+Math.floor((h-G+.29)/H),2,b.floors);
   return b.levels[n-1]
 }
 function locate(p=P){
  if(!book)return null;
  for(const b of book.buildings){
    if(abs(b.x-p.x)>b.rx+.1||abs(b.z-p.z)>b.rz+.1)continue;
    const [u,v]=local(b,p),q=levelAt(b,p.y);
    if(!q||abs(u)>9.793||v< -6.78||v>6.8)continue;
    const inHall=abs(u)<1.9;
    if(inHall&&v>(q.floor===b.floors?4.91:6.15)||q.floor===1&&!inHall&&v>4.91)return null;
    const unit=q.units.find(x=>x.hand?x.hand*u>=1.9:!inHall||v>-.44)||null;
    return {building:b,level:q,unit,x:u,z:v,loft:!!unit?.loft&&p.y-q.y>=H-.054}
  }
  return null
 }
 // One instanced draw for all closed drapes in the building. Unused slots are
 // stowed inside the lift core, away from both windows and the moving cabin.
 function shutters(b,parent){
   const g=new T.Group(),p=pen(g),curtains=new Map();parent.add(g);
   let count=0;
   for(const q of b.levels){
    const first=count;
    const shade=(x,y,z,w,h,d)=>{p.panel(x,q.h+y,z,w,h,d,0x67848a,'bay');count++};
    for(const k of sides){
      shade(k*5.808,1.402,4.664,7.231,2.791,.086);
      shade(k*5.808,1.737,-6.516,7.34,2.141,.059);
      shade(k*9.492,1.747,1.749,.054,2.089,4.528);
      if(q.floor===b.floors)shade(k*5.8,4.702,-6.526,7.459,1.513,.071)
    }
    if(q.floor===1)shade(0,1.547,3.805,4.348,3.09,.066);
    curtains.set(q.id,{first,end:count})
   }
   p.end();const mesh=g.children[0],saved=mesh.instanceMatrix.array.slice();
   const folded=new T.Matrix4().makeScale(.001,.001,.001).setPosition(0,.08,-4.12);
   for(const q of b.levels){
     const {first,end}=curtains.get(q.id);
     curtains.set(q.id,{set visible(value){
       if(value)mesh.instanceMatrix.array.set(saved.subarray(first*16,end*16),first*16);
       else for(let j=first;j<end;j++)mesh.setMatrixAt(j,folded);
       mesh.instanceMatrix.needsUpdate=true
     }})
   }
   return curtains
 }
 function mount(b,q,low){
  const root=group(b,q.name,q.h),paint=pen(root,low);paint.root=root;
  const ledger=floorKit(b,q,paint);paint.end();
  active.set(q.id,{...ledger,root,low,b,q});
  const curtain=hall.get(b.id)?.curtains?.get(q.id);if(curtain)curtain.visible=false
 }
 function unmount(id,r){
  const set=new Set(r.actions);
  for(let i=acts.length-1;i>=0;i--)if(set.has(acts[i]))acts.splice(i,1);
  if(set.has(state.nearest))state.nearest=null;
  for(const d of r.doors)d.free();
  release(r.root);active.delete(id);
  const curtain=hall.get(r.b.id)?.curtains?.get(id);if(curtain)curtain.visible=true
 }
 function update(time,dt=0){
  if(!book)return;
  const low=typeof fxPreference!=='undefined'&&fxPreference==='light',wanted=new Map();
  const rider=typeof Lift10!=='undefined'?Lift10.state:null;
  const need=(b,q)=>{if(q)wanted.set(q.id,[b,q])};
  for(const b of book.buildings){
    const r=hall.get(b.id);
    const d=hypot(P.x-b.x,P.z-b.z),other=state.peer,peer=other&&abs(other.x-b.x)<b.rx+.6&&abs(other.z-b.z)<b.rz+.6&&d<108;
    const near=d<(r.skin?61:52)||peer;
    if(!r.far&&d<1630)r.far=envelope(b,false);
    if(r.far)r.far.visible=!near&&d<1580;
    if(near&&!r.skin){
      r.skin=envelope(b,true);r.curtains=shutters(b,r.skin)
    }else if(!near&&r.skin){
      release(r.skin);r.skin=null;r.curtains=null
    }
    if(!near)continue;
    if(peer)need(b,levelAt(b,other.y));
    const [u,v]=local(b,P);
    const here=levelAt(b,P.y);
    if(rider&&hypot(rider.axis.x-b.x,rider.axis.z-b.z)<8.1){
      need(b,b.levels[rider.from-1]);need(b,b.levels[rider.to-1])
    }else if(here===b.levels[0]){
      // Signed distance from the street-facing glazed frontage, plus the walking
      // envelope around the other three sides. Keep the hall for 2.6 m on exit.
      const side=max(0,abs(u)-9.7);
      const shell=hypot(side,max(0,-6.72-v,v-6.15))-3.15;
      const porch=max(4.16-v,hypot(side,v-6.15)-12.75);
      if(min(shell,porch)<=(active.has(here.id)?2.6:0))need(b,here)
    }else if(abs(u)<=12.1&&v>=-9.5&&v<=16.9)need(b,here)
  }
  for(const [id,r] of active){
   if(!wanted.has(id)||r.low!==low)unmount(id,r);
   else{for(const door of r.doors)door.check();if(dt)for(const step of r.animation||[])step(dt)}
  }
  for(const [id,[b,q]] of wanted)if(!active.has(id))mount(b,q,low)
 }
 function build(plots=Community104.plots){
  if(book)return api;
  book=catalog(plots);
  stage=new T.Group();stage.name='海风住宅 · 楼体与当层室内';scene.add(stage);
  const regions=new Map((typeof CommunitySites104!=='undefined'?CommunitySites104.courts:[]).map(c=>[c.id,c.region]));
  for(const b of book.buildings){
   b.region=regions.get(b.court)||b.town;
   hall.set(b.id,{skin:null,far:null,curtains:null});
   for(const q of b.levels)floorKit(b,q);
   // The roof is also a real sloped island surface for flight, camera and shadows.
   if(typeof Skins10!=='undefined'){
    const face=Skins10.create(b.x,b.y,b.z,.218);
    const xyz=(x,y,z)=>{const p=point(b,x,offset(b.floors)+y+.205,z);return [p.x-b.x,p.y-b.y,p.z-b.z]};
    for(const [z0,z1,h0,h1] of [[-6.94,-2.62,5.79,6.34],[-2.62,6.92,6.34,2.55]])face(xyz(-9.98,h0,z0),xyz(-9.98,h1,z1),xyz(9.98,h1,z1),xyz(9.98,h0,z0))
   }
  }
  game.tick(update);
  // Guide jumps and preview photos can precede the next simulation tick.
  let warp=-1;
  detailCallbacks.push(()=>{if(warp!==state.warp){warp=state.warp;update()}});
  update();return api
 }
 function inspect(id,floor){
  const b=building(id),q=b?.levels[floor-1];return q?floorKit(b,q,null,{points:[],doors:[],solids:[],actions:[]}):null
 }
 function stats(){
  return {shells:[...hall.values()].filter(r=>r.skin).length,visible:[...hall.values()].filter(r=>r.far?.visible).length,
    floors:[...active.keys()],geometries:forms.size,materials:swatches.size,actions:[...active.values()].reduce((n,r)=>n+r.actions.length,0)}
 }
 const api={build,update,visit,details,ride,locate,inspect,stats,destinations,building,
  approach:id=>go(building(id)?.front),list:id=>{const b=building(id);if(b)listing(b)},go:(id,f=1)=>go(building(id)?.levels[f-1]),
  buildings:()=>book?.buildings||[],units:id=>id?building(id)?.units||[]:book?.units||[],get:id=>book?.lookup.get(id),
  setSales:handler=>{sales=handler||{}},get root(){return stage}};
 return api
})();
