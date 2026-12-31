// Central harbour south mouth. Perimeter shells, piled terraces and the
// original coast have separate collision records. Build after roads9, before
// physics, with Lift10 installed after travel. +z points towards the cove.
const Wharf10=(()=>{
 'use strict';
 const {model,group,hash,lerp:L,luminous:lit,plain,brushed,ipe}=R8;
 const {round,shape,rim,spin,lowE,tile,stone,walnut,bronze,linen,letters}=Finish10;
 const pearl=0xe1e9ea,slate=0x536e82,steel=0x98b4c5,ice=0x94dce4,ink=0x173344,
   teal=0x237f92,copper=0xba8157,wood=0xc58e59,led=0xffdfab,gold=0xdab479,deep=0x223d50;
 const F=1.94,root=group('中央港 · 南口双埠'),both=[-1,1],buildings=[],piers=[],actions=[],targets={},walks=[],solidList=[];
 const zero=()=>{},dryModel={panel:zero,disc:zero,bulb:zero,pole:zero,hoop:zero,face:zero,pipe:zero,primitive:zero};
 function solid(x,z,w,d,y,t,kind='wharfFurn',angle=0){
   let v=[x,z,w,d,angle/rad,y,t,kind];block(...v);solidList.push(v)
 }
 // Render the occupied storeys with real glass, and shade the outer low-E
 // coating elsewhere. The primary camera controls this cut even in mirrors.
 const anchor={value:new V(9e4,0,9e4)};
 const skin=R8.phong('蓝岬 · 丝印夹层幕墙',0xffffff,60,0x8da3b5,{vertexColors:true});
 skin.userData.islandLight=true;
 skin.customProgramCacheKey=()=>'bluecape10';
 skin.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,{eyeWharf:anchor,sunWharf:solar9,duskWharf:nightMix,blueWharf:midnight9,grainWharf:{value:lut}});
   sh.vertexShader='varying vec3 wpWharf;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    wpWharf=(modelMatrix*vec4(position,1.)).xyz;`);
   sh.fragmentShader=`varying vec3 wpWharf; uniform vec3 sunWharf,eyeWharf;
   uniform float duskWharf,blueWharf; uniform sampler2D grainWharf;
   `+sh.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 p=wpWharf;
     float H=floor(vColor.r*60.+.5)*.1;
     float storey=(p.y-1.94)/H;
     float row=floor(storey+.00002);
     vec3 N=inverseTransformDirection(normal,viewMatrix),eye=normalize(cameraPosition-p);
     float run=abs(N.z)>.7?p.x:p.z;
     float col=run*.557;
     vec2 tile=vec2(floor(col),row);
     vec2 fr=fract(vec2(col,storey));
     vec2 fw=min(fwidth(vec2(col,storey)),vec2(.28));
     float mullion=1.-smoothstep(.006,.016+fw.x,min(fr.x,1.-fr.x));
     float transom=1.-smoothstep(.034,.045+fw.y,min(fr.y,1.-fr.y)*.85);
     if(abs(1.94+H*(row+.5)-eyeWharf.y)<4.21&&distance(p.xz,eyeWharf.xz)<32.&&mullion<.57&&transom<.52)discard;
     vec3 ray=reflect(-eye,N);
     vec3 noise=texture2D(grainWharf,vec2(ray.x*.37+ray.z*.4,ray.y*.65)).rgb;
     float hashP=fract(sin(dot(tile,vec2(9.513,78.231)))*1541.57);
     float blockP=fract(sin(dot(floor(tile*vec2(.333,1.)),vec2(2.711,26.159)))*317.91);
     vec3 glassDay=mix(vec3(.021,.080,.126),vec3(.105,.33,.437),smoothstep(-.46,.01,ray.y));
     glassDay=mix(glassDay,vec3(.537,.744,.803),smoothstep(-.08,.038,ray.y+noise.r*.027));
     glassDay=mix(glassDay,vec3(.059,.242,.437),smoothstep(.04,.63,ray.y));
     glassDay+=smoothstep(.54,.734,noise.r)*.163;
     float horizon=smoothstep(.029,.054,ray.y+.03-.162*noise.b);
     glassDay*=.72+.28*horizon;
     float flash=pow(max(dot(sunWharf,ray),.0),156.);
     vec3 base=mix(vec3(.286,.61,.761),vec3(.465,.825,.885),vColor.g);
     vec3 sky=glassDay*base*(.68+.22*blockP+.064*hashP);
     sky=mix(sky,sky*vec3(1.25,.68,.713)+vec3(.08,.015,.025),duskWharf);
     sky+=flash*vec3(1.45,1.02,.725);
     sky=mix(sky,vec3(.006,.021,.056)+sky*.068,blueWharf);
     float lip=.09+.22*hashP;
     float shade=smoothstep(.22,.28,fr.y)*smoothstep(.0,.05,1.-fr.y-lip);
     float lamp=smoothstep(.48,.558,blockP)*(.52+.48*hashP);
     float privacy=.39+.61*smoothstep(.13,.155,fr.x+.09*blockP);
     vec3 fill=mix(vec3(.18,.37,.48),vec3(1.,.593,.272),step(.29,blockP-.28*hashP));
     sky+=fill*shade*privacy*(.041+lamp*(.083+blueWharf*.086))*duskWharf;
     float blind=smoothstep(.26,.29,blockP)*smoothstep(.37,.48,hashP);
     float shadeTop=mix(.91,.43,blind*hashP);
     float slats=.5+.5*sin(fr.y*74.);
     float blinds=smoothstep(shadeTop-.017,shadeTop,fr.y)*(.04+.092*slats*(1.-smoothstep(.005,.066,fw.y)));
     float office=smoothstep(.011,.072,abs(fr.x-.4))*smoothstep(.721,.739,fr.y)*(1.-smoothstep(.748,.768,fr.y));
     sky=sky*(.75+.178*hashP+.059*slats*blind*(1.-smoothstep(.0,.046,fw.y)))+vec3(.62,.781,.845)*blinds*(1.-blueWharf*.83);
     sky+=office*lamp*vec3(.32,.24,.153)*(.41+.59*duskWharf)*(1.-smoothstep(.02,.085,fw.y));
     sky*=.88+.12*smoothstep(.0,.135,1.-fr.y);
     float beam=max(transom,mullion*(1.-smoothstep(.081,.26,fw.x)));
     outgoingLight=mix(sky,vec3(.022,.052,.075)*(.74+.36*blockP)*(1.-.69*blueWharf),beam*.91);
     #include <opaque_fragment>`)
 };
 // Broad tint for late sun in the reading lounges. No per-room point lights.
 const floorMat=R8.phong('海盐磨石 · 楼层',0xffffff,38,0x363a40,{vertexColors:true});
 floorMat.userData.islandLight=true;
 floorMat.customProgramCacheKey=()=>'wharfFloor10';
 floorMat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{shadeWharf:nightMix,stoneWharf:{value:islandTextures.stone}});
   s.vertexShader='varying vec3 wf;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n wf=position;');
   s.fragmentShader='varying vec3 wf;uniform float shadeWharf;uniform sampler2D stoneWharf;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 a=wf.xz*.723,b=abs(fract(a)-.5);
    float joint=smoothstep(.493-length(fwidth(a))*.6,.503,max(b.x,b.y))*(1.-smoothstep(.025,.15,length(fwidth(a))));
    float grain=texture2D(stoneWharf,a*.422).r;
    float band=1.-smoothstep(1.8,1.87,abs(wf.x));
    vec3 roomTint=mix(vec3(.089,.099,.117),vec3(.41,.269,.148),shadeWharf);
    float pool=.34+.66*pow(.5+.5*cos((wf.x-1.2)*1.076)*cos(wf.z*1.149),2.);
    outgoingLight=(outgoingLight+diffuseColor.rgb*roomTint*pool)*(.894+grain*.38-.197*joint+.083*band);
    #include <opaque_fragment>`)
 };
 function sides(path,fn){for(let n=0;n<path.length;n++)fn(path[n],path[(n+1)%path.length],n)}
 function span(m,a,b,y,h,c,mat){
   const [x,z]=a,[u,v]=b;
   m.face([u,y,v],[x,y,z],[x,y+h,z],[u,y+h,v],c,mat)
 }
 function lineBody(fn,a,b,w,y,t,kind){
   fn((a[0]+b[0])/2,(a[1]+b[1])/2,w,hypot(a[0]-b[0],a[1]-b[1])+.012,y,t,kind,Math.atan2(b[0]-a[0],b[1]-a[1]))
 }
 function band(m,b,y,h,r,c,mat=plain,n=3){
   const ring=shape(0,0,b.w+2*r,b.d+2*r,2.5+r,n);
   rim(m,ring,null,y,h,c,mat)
 }
 // The roof and projecting brise-soleil use strips with a real lower return.
 function eave(m,b,y,thick,reach,c,f=0,light=false,n=3){
   const contour=r=>{
     const ring=shape(0,0,b.w+2*r,b.d+2*r,2.5+r,n);
     if(!f)return ring;
     let out=[];
     sides(ring,(a,k,j)=>{
       let N=j%(n+1)===n?(n===1?4:10):1;
       for(let i=0;i<N;i++)out.push([L(a[0],k[0],i/N),L(a[1],k[1],i/N)])
     });
     return out
   };
   const rimA=contour(0),rimB=contour(reach);
   const coords=(p,j)=>[p[0],y+j+(f?f(p[0],p[1]):0),p[1]];
   sides(rimA,(a,k,j)=>{
     const q=rimB[j],r=rimB[(j+1)%rimA.length],p=coords;
     m.face(p(q,0),p(r,0),p(r,thick),p(q,thick),c);
     m.face(p(q,thick),p(a,thick),p(k,thick),p(r,thick),c);
     m.face(p(r,0),p(k,0),p(a,0),p(q,0),steel);
     if(light)m.face(p(r,0),p(q,0),p(q,-.058),p(r,-.058),ice,lit)
   })
 }
 // Each entry is both a lift destination and the brief for a fitted interior.
 // Charts are sampled once from the navigable strait. The replay uses
 // the ferry's own path, acceleration and timebase without issuing a ticket.
 let waterPlate103=null;
 const paired103=new Map();
 let dispatch36=null;
 const desk36=(b,i,x,z)=>typeof Workdesk36!=='undefined'&&b.id==='harborlab'&&i===1&&x>0&&z<0;
 function plate103(){
   if(waterPlate103)return waterPlate103;
   const c=document.createElement('canvas');c.width=480;c.height=228;
   const p=c.getContext('2d');
   for(let y=0;y<228;y+=2)for(let x=0;x<480;x+=2){
      const gap=coast((x-197)/.784,(y-117)/.784-670);
      p.fillStyle=gap<0?'#326659':gap<3?'#a9cba8':gap<13?'#216b73':'#134654';
      p.fillRect(x,y,2,2)
   }
   p.strokeStyle='rgba(196,238,229,.13)';p.lineWidth=1;
   for(let k=0;k<480;k+=39.2){
     p.beginPath();p.moveTo(k,0);p.lineTo(k,228);p.moveTo(0,k);p.lineTo(480,k);p.stroke()
   }
   return waterPlate103=c
 }
 function console103(g,b,i,x,z,gap=.921,offset=0){
   const key=b.key+'-'+i+'-'+x+'-'+z,base=(i+Number(x<0)+Number(z>0))%Harbor9.routes.length;
   const {ink}=HarborStudio103;
   const make=(side)=>{
     const tex=R8.canvasTexture(480,282,()=>{},side<0?'北海峡 · 航迹回放':'航线核对表');
     tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
     const card=R8.printOn(g,tex,x+side*gap,1.211+offset,z-.119,.743,.436,0,true,-.078);
     card.renderOrder=1;
     return tex
   };
   const maps=[make(-1),make(1)];
   let last='';
   function redraw(lane=base,portion=.33,playing=false){
     const stamp=lane+'-'+Math.round(portion*120)+'-'+playing;
     if(last===stamp)return;
     last=stamp;
     const route=Harbor9.routes[lane],ports=Harbor9.piers;
     const ship=Harbor9.pose(route,portion,route.a,portion*route.duration);
     const chart=maps[0].image.getContext('2d'),sheet=maps[1].image.getContext('2d');
     const honey='#ffcb70',white='#f4f3df',aqua='#9be1d4',deep='#143b48';
     const dot=(x,y,r,col)=>{chart.beginPath();chart.fillStyle=col;chart.arc(x,y,r,0,TAU);chart.fill()};
     const point=(x,z)=>[197+.784*x,160+.784*(z+670)];
     chart.fillStyle='#102d38';chart.fillRect(0,0,480,282);
     chart.drawImage(plate103(),0,43);
     ink(chart,(i+1)+'F  '+briefs103[b.id][i][0]+(playing?'  /  回放':'  /  预览'),15,29,20,white,296,600);
     ink(chart,Math.round(portion*route.duration)+' s   /   '+Math.ceil(route.duration)+' s',345,28,18,honey,124,600);
     for(const r of Harbor9.routes){
       chart.beginPath();
       for(let j=0;j<=36;j++){
         const p=r.curve.getPointAt(j/36),q=point(p.x,p.z);
         if(!j)chart.moveTo(...q);else chart.lineTo(...q)
       }
       chart.strokeStyle=route===r?honey:'#6fa7a9';chart.lineWidth=route===r?3:1.4;chart.stroke()
     }
     for(let [j,p] of ports.entries()){
        const [x,z]=point(...p.berth);dot(x,z,5.35,j===route.a||j===route.b?honey:aqua);
        ink(chart,p.name,j===2?x+9:x-122,z+6,17,white,110)
     }
     const pos=point(ship.x,ship.z);
     chart.save();chart.translate(...pos);chart.rotate(ship.yaw);
     chart.fillStyle='#fff4c0';chart.beginPath();chart.moveTo(0,-11);chart.lineTo(6,8);chart.lineTo(0,5);chart.lineTo(-6,8);chart.fill();chart.restore();
     ink(chart,'N',443,77,16,white,20);chart.fillStyle=aqua;chart.fillRect(449,82,2,20);
     chart.beginPath();chart.moveTo(444,89);chart.lineTo(450,78);chart.lineTo(456,89);chart.fill();
     sheet.fillStyle='#eef1e8';sheet.fillRect(0,0,480,282);sheet.fillStyle=deep;sheet.fillRect(0,0,480,52);
     ink(sheet,(i+1)+'F  /  '+b.floors[i],14,35,23,white,355,600);ink(sheet,'海燕号',392,33,18,honey,75);
     for(let [j,r] of Harbor9.routes.entries()){
       const y=57+j*53;
       sheet.fillStyle=j===lane?'#addaca':'#fffdf3';sheet.fillRect(8,y,464,49);
       if(j===lane){sheet.fillStyle='#cf8042';sheet.fillRect(8,y,6,49)}
       ink(sheet,ports[r.a].name+' → '+ports[r.b].name,20,y+31,18,deep,258,600);
       ink(sheet,Math.round(r.length)+' m',299,y+30,18,deep,73);
       ink(sheet,Math.ceil(r.duration)+' s',395,y+30,18,deep,63)
     }
     ink(sheet,'航向 '+((ship.yaw*180/PI+360)%360).toFixed(0)+'°',20,257,22,deep,148);
     ink(sheet,ship.speed.toFixed(1)+' m/s',177,257,22,deep,127);
     ink(sheet,'单程 '+civicSpec.services.ferry.price+' 岛币',324,257,19,deep,145);
     for(let t of maps)t.needsUpdate=true
   }
   redraw();
   const record={key,base,redraw,gap,offset};
   g.userData.panels103??=[];g.userData.panels103.push(record);
   paired103.set(key,record)
 }
 function useDesk103(b,i,x,z){
   room(b,i);
   const key=b.key+'-'+i+'-'+x+'-'+z,unit=paired103.get(key);
   if(!unit)return;
   const Y=b.levels[i];
   let lane=unit.base,age=0,focus=0,held=false;
   const route=()=>Harbor9.routes[lane],label=()=>Harbor9.piers[route().a].name+' 至 '+Harbor9.piers[route().b].name;
   const s={kind:'rest9',title:b.floors[i]+' · 海燕号航线回放',
     buttons:[
       ['KeyQ','下一条航线',()=>{lane=(lane+1)%Harbor9.routes.length;age=0}],
       ['KeyC','海图 / 数据',()=>{focus=1-focus}],
       ['Space','暂停 / 继续',()=>{held=!held}],
       ['KeyR','进入'+tasks[b.id],()=>{Trips.leave(true);playWharf(b,i)}],
       ['KeyE','离开',()=>Trips.leave(true),'main']
     ]};
   s.tick=dt=>{
     const r=route();
     if(!held)age=(age+dt)%r.duration;
     unit.redraw(lane,age/r.duration,true);
     if(desk36(b,i,x,z))dispatch36?.led(focus,held);
     Trips.status(label()+'　'+Math.round(r.length)+' 米 · '+Math.ceil(r.duration)+' 秒','航程预览 · '+(held?'已暂停':'正在回放')+' · 前往海风客运港可购票')
   };
   s.lens=()=>{
     const u=x+(focus?1:-1)*unit.gap;
     Trips.camera(b.x+b.s*u,Y+1.336+unit.offset,b.z+b.s*(z+.688),(b.s>0?0:PI)+s.pan,-.149+s.tilt,47)
   };
   s.free=()=>{
     if(desk36(b,i,x,z))dispatch36?.led(-1,false);
     if(paired103.get(key)===unit)unit.redraw(lane)
   };
   Trips.begin(s)
 }
 function rest103(b,i,x,z,j){
   const title=b.floors[i]+' · 临窗座';
   const r={kind:'rest9',title,buttons:[['Space','留影',()=>Trips.snapshot(title)],['KeyE','起身',()=>Trips.leave(true),'main']]};
   r.tick=()=>Trips.status(title,'拖动视角环顾，空格留影');
   r.lens=()=>Trips.camera(b.x+b.s*x,b.levels[i]+1.319,b.z+b.s*(z-j*.119),
     (b.s*j===1?0:PI)+r.pan,-.094+r.tilt,64);
   Trips.begin(r)
 }

 // <boatshop45>
 // South piers, hand-faired sections, sail cuts and upholstered furniture.
 // Repack with 南口双埠工坊/export.py and pack.py. These meshes use their
 // own UVs; the architectural model batch intentionally has no UV stream.
 const boatshop45=(()=>{
    const bundle={"names":["本布","金合欢","滚边","衬布","旧铜","白帆","朱砂","舷窗","海盐白","风帆","系缆","衬垫","浅橡","海军蓝","底漆","反光带","漆青","橘红"],"mat":[[41,101,104,209,0,3],[46,20,9,130,0,2],[229,142,70,184,0,1],[224,181,134,207,0,1],[157,90,32,77,171,0],[229,208,157,199,0,1],[151,30,12,94,26,0],[4,14,22,38,120,0],[235,222,171,87,20,0],[170,76,27,189,0,1],[10,17,18,158,0,0],[149,87,42,201,0,1],[146,66,23,130,0,2],[2,12,20,74,46,0],[76,12,6,153,13,0],[239,156,49,112,28,0],[8,49,49,82,43,0],[131,41,16,199,0,1]],"mesh":{"wing":[2822,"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AhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwIQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDwAQAhESDxICAgACAgACAgALBAAEBAICAgACAgACAgALBAAEBAICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAxMBHBkaAh0GGh8gAxUEGBscARUEFhkaARMEFBcYAREEEhUWAQ8EEBMUAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQkBEA0OAhEEEBMUAwsCEBESAQ0CEBESAQ0CEBESAQ0CEBESAQ0CEBESAQQCAgACAgACAgALBAAEBAICAgACAgACAgALBAAEBAICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwsBFBESAhUGEhcYAw0EEBMUAQ0EDhESAQsEDA8QAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQQCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwsBFBESAhUGEhcYAw0EEBMUAQ0EDhESAQsEDA8QAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQQCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgALBAAEBAICAgACAgACAgALBAAEBAICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgALBAAEBAICAgACAgACAgALBAAEBAICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgALBAAEBAICAgACAgACAgALBAAEBAICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgALBAAEBAICAgACAgACAgALBAAEBAICAgMEAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAn+CAQKDAYQBgQEAggECgwGEAX8AgAECgQGCAX0AfgJ/gAF7AHwCfX55AHoCe3x3AHgCeXp1AHYCd3hzAHQCdXZxAHICc3RvAHACcXJtAG4Cb3BrAGwCbW5pAGoCa2xnAGgCaWplAGYCZ2hjAGQCZWZhAGICY2RfAGACYWJdAF4CX2BbAFwCXV5ZAFoCW1xXAFgCWVpVAFYCV1hTAFQCVVZRAFICU1RPAFACUVJNAE4CT1BLAEwCTU5JAEoCS0xHAEgCSUpFAEYCR0hDBEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAkICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAkICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAkICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAkICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAkICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAkICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAkICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAkICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAkICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAkICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAkICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBRAICAAICAAICAAICAAICAAICAAICAAICAAICAAICAAICAAICAAICAAICAAICAAI9AAQEAAQEAAQEAAQEAAQEAAQEAAQEAAQ7AAgIAAgIAAgIAAg3ABAQABAvQAICAAICAAICAAICAAICAAICAAICAAICAAICAAICAAICAAICAAICAAICAAICAAI9AAQEAAQEAAQEAAQEAAQEAAQEAAQEAAQ7AAgIAAgIAAgIAAg3ABAQABAvQAICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAwYCBwgFBAQCBQYDAgQCBQYDAgQCBQYDAgQCBQYDAgQCBQYDBgICAAICAAICAAsEAAQEAgICAAICAAICAAsEAAQEAgICAwQCAwYCBwgFBAQCBQYDAgQCBQYDAgQCBQYDAgQCBQYDAgQCBQYDBgICAAICAAICAAsEAAQEAgICAAICAAICAAsEAAQEAgICAwQCAwYCBwgFBAQCBQYDAgQCBQYDAgQCBQYDAgQCBQYDAgQCBQYDBgICAAICAAICAAsEAAQEAgICAAICAAICAAsEAAQEAgICAwQCAwYCBwgFBAQCBQYDAgQCBQYDAgQCBQYDAgQCBQYDAgQCBQYDBgICAAICAAICAAsEAAQEAgICAAICAAICAAsEAAQEAgICAwQCAwYCBwgFBAQCBQYDAgQCBQYDAgQCBQYDCwEUERICFQYSFxgDDQQQExQBDQQOERIBCwQMDxABBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBAICAAICAwQHCgICAAICAwQHCgICAwQCAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICf4IBAoMBhAGBAQCCAQKDAYQBfwCAAQKBAYIBfQB+An+AAXsAfAJ9fnkAegJ7fHcAeAJ5enUAdgJ3eHMAdAJ1dnEAcgJzdG8AcAJxcm0AbgJvcGsAbAJtbmkAagJrbGcAaAJpamUAZgJnaGMAZAJlZmEAYgJjZF8AYAJhYl0AXgJfYFsAXAJdXlkAWgJbXFcAWAJZWlUAVgJXWFMAVAJVVlEAUgJTVE8AUAJRUk0ATgJPUEsATAJNTkkASgJLTEcASAJJSkUARgJHSEMEQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREECQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREECQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREECQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREECQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREECQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREECQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREECQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREECQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREECQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREECQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREECQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREFEAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAj0ABAQABAQABAQABAQABAQABAQABAQABDsACAgACAgACAgACDcAEBAAEC9AAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAj0ABAQABAQABAQABAQABAQABAQABAQABDsACAgACAgACAgACDcAEBAAEC8="],"wingL":[672,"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AP/i/v8vcQhvfFMJMRkA/wAA6C9uCG5/UwlXHAD/HgH/L3EIkXxTCX0fAP+PAUkwfAiRe1MJoyIA/7MBAjGaCJJ7UwnJJQD/HgH/L8wYAO7mBewKAOGPAUkw1xgA7gIG/QoA4bMBAjH1GADuEQYnCwDfjwG7MRMZAO4PBlELAN4eAQUyHxkA7vkFYgsA3QAAHDIjGQDuuAVnCwDd4v4FMh8ZAO52BWILAN1x/rsxExkA7loFUQsA3k3+AjH1GADuSwUnCwDfcf5JMNcYAO5MBf0KAOHi/v8vzBgA7mMF7AoA4QAA6C/JGADupAXnCgDijwG7MbgIbX9XAlELAP+zAQIxmghtf1gCJwsA/48BSTB8CG1/SQL9CgD/HgH/L3EIbX8tAuwKAP8AAOgvbghtf+sB5woA/+L+/y9xCG1/qwHsCgD/cf5JMHwIbX+TAf0KAP9N/gIxmghtf5IBJwsA/3H+uzG4CG1/oQFRCwD/4v4FMsQIbX++AWILAP8AABwyyQhtfwACZwsA/x4BBTLECG1/QAJiCwD/AAICAwQCAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICGx4CHyAdAB4CHyAbABwCHR4ZABoCGxwXABgCGRoVABYCFxgTABQCFRYRBBACERIPABACERIPABACERIPABACERIPABACERIPABACERIPABACERIPAhACERIPABACERIPABACERIPABACERIPABACERIPABACERIPABACERIPAhACERIPABACERIPABACERIPABACERIPABACERIPABACERIPABACERIPAhACERIPABACERIPABACERIPABACERIPABACERIPABACERIPABACERIPAhACERIPABACERIPABACERIPABACERIPABACERIPABACERIPABACERIPAhACERIPABACERIPABACERIPABACERIPABACERIPABACERIPABACERIPAhACERIPABACERIPABACERIPABACERIPABACERIPABACERIPABACERIPAhACERIPABACERIPABACERIPABACERIPABACERIPABACERIPABACERIPAhACERIPABACERIPABACERIPABACERIPABACERIPABACERIPABACERIPAhACERIPABACERIPABACERIPABACERIPABACERIPABACERIPABACERIPEgICAAICAAICAAsEAAQEAgICAAICAAICAAsEAAQEAgICAwQCAwYCBwgFBAQCBQYDAgQCBQYDAgQCBQYDAgQCBQYDAgQCBQYDEwEcGRoCHQYaHyADFQQYGxwBFQQWGRoBEwQUFxgBEQQSFRYBDwQQExQBCQEQDQ4CEQQQExQDCwIQERIBDQIQERIBDQIQERIBDQIQERIBDQIQERIBCQEQDQ4CEQQQExQDCwIQERIBDQIQERIBDQIQERIBDQIQERIBDQIQERIBCQEQDQ4CEQQQExQDCwIQERIBDQIQERIBDQIQERIBDQIQERIBDQIQERIBCQEQDQ4CEQQQExQDCwIQERIBDQIQERIBDQIQERIBDQIQERIBDQIQERIBCQEQDQ4CEQQQExQDCwIQERIBDQIQERIBDQIQERIBDQIQERIBDQIQERIBCQEQDQ4CEQQQExQDCwIQERIBDQIQERIBDQIQERIBDQIQERIBDQIQERIBCQEQDQ4CEQQQExQDCwIQERIBDQIQERIBDQIQERIBDQIQERIBDQIQERIBCQEQDQ4CEQQQExQDCwIQERIBDQIQERIBDQIQERIBDQIQERIBDQIQERIBCQEQDQ4CEQQQExQDCwIQERIBDQIQERIBDQIQERIBDQIQERIBDQIQERIBCQEQDQ4CEQQQExQDCwIQERIBDQIQERIBDQIQERIBDQIQERIBDQIQERIBBAICAAICAAICAAsEAAQEAgICAAICAAICAAsEAAQEAgICAwQCAwYCBwgFBAQCBQYDAgQCBQYDAgQCBQYDAgQCBQYDAgQCBQYDBgICAAICAAICAAsEAAQEAgICAAICAAICAAsEAAQEAgICAwQCAwYCBwgFBAQCBQYDAgQCBQYDAgQCBQYDAgQCBQYDAgQCBQYDBgICAAICAAICAAsEAAQEAgICAAICAAICAAsEAAQEAgICAwQCAwYCBwgFBAQCBQYDAgQCBQYDAgQCBQYDAgQCBQYDAgQCBQYDBgICAAICAAICAAsEAAQEAgICAAICAAICAAsEAAQEAgICAwQCAwYCBwgFBAQCBQYDAgQCBQYDAgQCBQYDAgQCBQYDAgQCBQYDBgICAAICAAICAAsEAAQEAgICAAICAAICAAsEAAQEAgICAwQCAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICLzICMzQxADICMzQvADACMTItAC4CLzArACwCLS4pACoCKywnACgCKSolACYCJygjACQCJSYhACICIyQfACACISIdAB4CHyAbBBoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZAhoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZAhoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZHAICAAICAAICAAICAAICAAIVAAQEAAQEAAQTCAgPGAICAAICAAICAAICAAICAAIVAAQEAAQEAAQTCAgPGAICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAgICAwQCAwYCBwgFBAQCBQYDAgQCBQYDAgQCBQYDCwEUERICFQYSFxgDDQQQExQBDQQOERIBCwQMDxABBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBQEMCQoCDQQMDxADBwIMDQ4BCQIMDQ4BCQIMDQ4BBAICAAICAwQHCgICAAICAwQHCgICAwQCAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICLzICMzQxADICMzQvADACMTItAC4CLzArACwCLS4pACoCKywnACgCKSolACYCJygjACQCJSYhACICIyQfACACISIdAB4CHyAbBBoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZAhoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZAhoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZHAICAAICAAICAAICAAICAAIVAAQEAAQEAAQTCAgPGAICAAICAAICAAICAAICAAIVAAQEAAQEAAQTCAgP"],"sloop":[4268,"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BI6DD2oUo0O6RqsOAAAE9OQPAxPLQ+acqw5nAATXsRA+E+1DOcirDpoABPznEA8U60NXGqsOzgAE/1AQpRTFQxplqw4BAQRmgw9qFKNDukarDjUBBPRjDr0Tokia2AAQMwAEoZgOjhSmSLpFABAAAAT4+w4nE8JI5ZoAEGcABLrID2IT5kg6xwAQmgAE/P0PMxTqSFcZABDOAAT/ZQ/JFMpIGWQAEAEBBGaYDo4Upki6RQAQNQEE+AIAbRhNooxEruqPBQS8lgC8GMShjESx6qEFBPj/ADcYP6GMRKrqgwUE/9YAYxdDoYxEoupSBQT5QgAUF8yhjESf6kAFBO3Z/5kXUaKMRKbqXwUEeGUPyRTKSO0DERS7BARimA6OFKZI7QPaE64EBO1jDr0TokjtA80TfgQE9/sOJxPCSO0D9xNcBAT3yA9iE+ZI7QMuFGkEBP/9DzMU6kjtAzsUmQQE/wACAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAycBMC0uAjEGLjM0AykELC8wASkEKi0uAScEKCssASUEJikqASMEJCcoASEEIiUmAR8EICMkAR0EHiEiARsEHB8gARkEGh0eARMBGhcYAhsEGh0eAxUCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARMBGhcYAhsEGh0eAxUCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARMBGhcYAhsEGh0eAxUCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARMBGhcYAhsEGh0eAxUCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARMBGhcYAhsEGh0eAxUCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARMBGhcYAhsEGh0eAxUCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscAQQCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwcBEA0OAhEGDhMUAwkEDA8QAQkECg0OAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQQCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwcBEA0OAhEGDhMUAwkEDA8QAQkECg0OAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQQCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAycBMC0uAjEGLjM0AykELC8wASkEKi0uAScEKCssASUEJikqASMEJCcoASEEIiUmAR8EICMkAR0EHiEiARsEHB8gARkEGh0eARMBGhcYAhsEGh0eAxUCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARMBGhcYAhsEGh0eAxUCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARMBGhcYAhsEGh0eAxUCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARMBGhcYAhsEGh0eAxUCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARMBGhcYAhsEGh0eAxUCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARMBGhcYAhsEGh0eAxUCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARMBGhcYAhsEGh0eAxUCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARMBGhcYAhsEGh0eAxUCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscARcCGhscAQQCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgACAgAPBAAEBAcIBAICAgACAgACAgACAgAPBAAEBAcIBAICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgACAgAPBAAEBAcIBAICAgACAgACAgACAgAPBAAEBAcIBAICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgACAgAPBAAEBAcIBAICAgACAgACAgACAgAPBAAEBAcIBAICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgACAgAPBAAEBAcIBAICAgACAgACAgACAgAPBAAEBAcIBAICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgACAgAPBAAEBAcIBAICAgACAgACAgACAgAPBAAEBAcIBAICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgACAgAPBAAEBAcIBAICAgACAgACAgACAgAPBAAEBAcIBAICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgACAgAPBAAEBAcIBAICAgACAgACAgACAgAPBAAEBAcIBAICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgACAgAPBAAEBAcIBAICAgACAgACAgACAgAPBAAEBAcIBAICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgACAgAPBAAEBAcIBAICAgACAgACAgACAgAPBAAEBAcIBAICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgACAgAPBAAEBAcIBAICAgACAgACAgACAgAPBAAEBAcIBAICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgACAgAPBAAEBAcIBAICAgACAgACAgACAgAPBAAEBAcIBAICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgACAgAPBAAEBAcIBAICAgACAgACAgACAgAPBAAEBAcIBAICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwcBEA0OAhEGDhMUAwkEDA8QAQkECg0OAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQQCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwcBEA0OAhEGDhMUAwkEDA8QAQkECg0OAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQQCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwcBEA0OAhEGDhMUAwkEDA8QAQkECg0OAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQQCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwcBEA0OAhEGDhMUAwkEDA8QAQkECg0OAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQQCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwcBEA0OAhEGDhMUAwkEDA8QAQkECg0OAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQQCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwcBEA0OAhEGDhMUAwkEDA8QAQkECg0OAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQQCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwcBEA0OAhEGDhMUAwkEDA8QAQkECg0OAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQQCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwcBEA0OAhEGDhMUAwkEDA8QAQkECg0OAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQQCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwcBEA0OAhEGDhMUAwkEDA8QAQkECg0OAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQQCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwcBEA0OAhEGDhMUAwkEDA8QAQkECg0OAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQQCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwcBEA0OAhEGDhMUAwkEDA8QAQkECg0OAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQQCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwcBEA0OAhEGDhMUAwkEDA8QAQkECg0OAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQQCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwYCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwYCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwYCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwYCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwYCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwYCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwYCAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwcBEA0OAhEGDhMUAwkEDA8QAQkECg0OAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQQCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwcBEA0OAhEGDhMUAwkEDA8QAQkECg0OAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQQCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgACDQAEBAAECxACAgACAgACAgACDQAEBAAECxACAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACCQQEBwwCAgACAgACCQQEBwwCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACCQQEBwwCAgACAgACCQQEBwwCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgACDQAEBAAECxACAgACAgACAgACDQAEBAAECxACAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgALBAAEBAICAgACAgACAgALBAAEBAICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgALBAAEBAICAgACAgACAgALBAAEBAICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgALBAAEBAICAgACAgACAgALBAAEBAICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgALBAAEBAICAgACAgACAgALBAAEBAICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgMGAgcIBQgCAgMEAgICAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgMEAgICAgMEAgICAgMEAgICAgMEAgMGAgcIBQgCAgMEAm8BdHFyAnUGcnd4A2UBbmtsAmUBamdoAmEBZmNkAl0BYl9gAmMGYGVmA1sEXmFiAVsEXF9gAVkEWl1eAVcEWFtcAVUEVllaAVMEVFdYAVEEUlVWAUcBTktMAkUBSkdIAkEBRkNEAj0BQj9AAkMGQEVGAwYCAgMEAjsBQD0+AkEEQENEAzcBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAzsCQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCATkBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAwYCAgMEAjsBQD0+AkEEQENEAzcBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAzsCQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCATkBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAwYCAgMEAjsBQD0+AkEEQENEAzcBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAzsCQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCATkBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAwYCAgMEAjsBQD0+AkEEQENEAzcBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAzsCQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCATkBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAwYCAgMEAjsBQD0+AkEEQENEAzcBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAzsCQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCATkBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAwYCAgMEAjsBQD0+AkEEQENEAzcBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAzsCQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCATkBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAwYCAgMEAjsBQD0+AkEEQENEAzcBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAzsCQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCATkBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAwYCAgMEAjsBQD0+AkEEQENEAzcBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAzsCQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCATkBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAwYCAgMEAjsBQD0+AkEEQENEAzcBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAzsCQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCATkBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAwYCAgMEAjsBQD0+AkEEQENEAzcBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAzsCQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCATkBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAwYCAgMEAgICAgICAgkEAgYCDRACBQgCBQgCBQgCBQgCBQgCBR8GBAAaAwADAwADAwADCwAKFgAHBxAPDygCAgICAgkEAgYCDRACBQgCBQgCBQgCBQgCBQgCBR8GBAAaAwADAwADAwADCwAKFgAHBxAPDygCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAw8BGBUWAhkGFhscAxEEFBcYAREEEhUWAQ8EEBMUAQ0EDhESAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQQCAgACAgACCQQEBwwCAgACAgACCQQEBwwCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAw8BGBUWAhkGFhscAxEEFBcYAREEEhUWAQ8EEBMUAQ0EDhESAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQQCAgACAgACCQQEBwwCAgACAgACCQQEBw=="],"sloopL":[680,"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AgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwcBEA0OAhEGDhMUAwkEDA8QAQkECg0OAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQQCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwcBEA0OAhEGDhMUAwkEDA8QAQkECg0OAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQQCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwYCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwYCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwYCAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgACDQAEBAAECxACAgACAgACAgACDQAEBAAECxACAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgACDQAEBAAECxACAgACAgACAgACDQAEBAAECxACAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAlcBXFlaAlMBWFVWAk8BVFFSAksBUE1OAkcBTElKAk0GSk9QA0UESEtMAUUERklKAUMEREdIATkBQD0+AjcBPDk6AjMBODU2Ai8BNDEyAgICAgMEAi8BNDEyAi8BNDEyAi8BNDEyAi8BNDEyAi8BNDEyAjUENDc4Ay8CNDU2ATECNDU2ATECNDU2AS0BNDEyAi8BNDEyAi8BNDEyAi8BNDEyAgICAgMEAi8BNDEyAi8BNDEyAi8BNDEyAi8BNDEyAi8BNDEyAjUENDc4Ay8CNDU2ATECNDU2ATECNDU2AS0BNDEyAi8BNDEyAi8BNDEyAi8BNDEyAgICAgMEAi8BNDEyAi8BNDEyAi8BNDEyAi8BNDEyAi8BNDEyAjUENDc4Ay8CNDU2ATECNDU2ATECNDU2AS0BNDEyAi8BNDEyAi8BNDEyAi8BNDEyAgICAgMEAi8BNDEyAi8BNDEyAi8BNDEyAi8BNDEyAi8BNDEyAjUENDc4Ay8CNDU2ATECNDU2ATECNDU2AS0BNDEyAi8BNDEyAi8BNDEyAi8BNDEyAgICAgMEAgICAgACAgACAgACAgACAgICAgkEAg0EBA8EBA4EGQgIBg0OFRwCAgACAgACAgACAgACAgICAgkEAg0EBA8EBA4EGQgIBg0OFRwCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwcBEA0OAhEGDhMUAwkEDA8QAQkECg0OAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQQCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwcBEA0OAhEGDhMUAwkEDA8QAQkECg0OAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQQCAgMEAgICAgMEAg=="],"feeder":[7907,"Y+7RKM0pAIF99v77CFtj7tEokyoAgVD2/vsIW8Ht0SiTKgCBUPbZ+wjKwe3RKM0pAIF99tn7CMrB7cMwkSYAfzn32fsI2sHtwzBXJwB/DPfZ+wjaY+7DMFcnAH8M9/77CNZj7sMwkSYAfzn3/vsI1sHt0SjNKYEAffZKCQh4we3RKJMqgQBQ9koJCHjB7cMwVyeBAAz3GQsIkMHtwzCRJoEAOfcZCwiQwe3RKJMqACXZ+0oJCIVj7tEokyoAJf77SgkIdGPuwzBXJwAl/vsZCwhjwe3DMFcnACXZ+xkLCLlj7tEokyp/AFD2SgkIiGPu0SjNKX8AffZKCQiIY+7DMJEmfwA59xkLCGpj7sMwVyd/AAz3GQsIamPu0SjNKVqB/vtKCQhzwe3RKM0pWoHZ+0oJCLTB7cMwkSZagdn7GQsIgmPuwzCRJlqB/vsZCwhZY+7RKK0xAIGy9P77CFtj7tEoczIAgYX0/vsIW8Ht0ShzMgCBhfTZ+wjKwe3RKK0xAIGy9Nn7CMrB7cMwcS4Af2/12fsI2sHtwzA3LwB/QvXZ+wjaY+7DMDcvAH9C9f77CNZj7sMwcS4Af2/1/vsI1sHt0SitMYEAsvRKCQh4we3RKHMygQCF9EoJCHjB7cMwNy+BAEL1GQsIkMHtwzBxLoEAb/UZCwiQwe3RKHMyACXZ+0oJCIVj7tEoczIAJf77SgkIdGPuwzA3LwAl/vsZCwhjwe3DMDcvACXZ+xkLCLlj7tEoczJ/AIX0SgkIiGPu0SitMX8AsvRKCQiIY+7DMHEufwBv9RkLCGpj7sMwNy9/AEL1GQsIamPu0SitMVqB/vtKCQh0we3RKK0xWoHZ+0oJCLTB7cMwcS5agdn7GQsIgmPuwzBxLlqB/vsZCwhZY+7RKI05AIHn8v77CFtj7tEoUzoAgbry/vsIW8Ht0ShTOgCBuvLZ+wjAwe3RKI05AIHn8tn7CMbB7cMwUTYAf6Tz2fsI2sHtwzAXNwB/d/PZ+wjaY+7DMBc3AH938/77CNZj7sMwUTYAf6Tz/vsI1sHt0SiNOYEA5/JKCQh4we3RKFM6gQC68koJCHfB7cMwFzeBAHfzGQsIkMHtwzBRNoEApPMZCwiQwe3RKFM6ACXZ+0oJCHpj7tEoUzoAJf77SgkIaWPuwzAXNwAl/vsZCwhjwe3DMBc3ACXZ+xkLCLlj7tEoUzp/ALrySgkIf2Pu0SiNOX8A5/JKCQiEY+7DMFE2fwCk8xkLCGpj7sMwFzd/AHfzGQsIamPu0SiNOVqB/vtKCQh0we3RKI05WoHZ+0oJCLTB7cMwUTZagdn7GQsIgmPuwzBRNlqB/vsZCwhZPxLRKM0pAIF99icECMg/EtEokyoAgVD2JwQIyJ0R0SiTKgCBUPYCBAhenRHRKM0pAIF99gIECF6dEcMwkSYAfzn3AgQI150RwzBXJwB/DPcCBAjXPxLDMFcnAH8M9ycECNw/EsMwkSYAfzn3JwQI3J0R0SjNKYEAffZKCQiGnRHRKJMqgQBQ9koJCIadEcMwVyeBAAz3GQsIap0RwzCRJoEAOfcZCwhqnRHRKJMqACUCBEoJCG4/EtEokyoAJScESgkIhj8SwzBXJwAlJwQZCwi6nRHDMFcnACUCBBkLCGA/EtEokyp/AFD2SgkIeT8S0SjNKX8AffZKCQh5PxLDMJEmfwA59xkLCJE/EsMwVyd/AAz3GQsIkT8S0SjNKVqBJwRKCQisnRHRKM0pWoECBEoJCHSdEcMwkSZagQIEGQsIXD8SwzCRJlqBJwQZCwh9PxLRKK0xAIGy9CcECMg/EtEoczIAgYX0JwQIyJ0R0ShzMgCBhfQCBAhenRHRKK0xAIGy9AIECF6dEcMwcS4Af2/1AgQI150RwzA3LwB/QvUCBAjXPxLDMDcvAH9C9ScECNw/EsMwcS4Af2/1JwQI3J0R0SitMYEAsvRKCQiGnRHRKHMygQCF9EoJCIadEcMwNy+BAEL1GQsIap0RwzBxLoEAb/UZCwhqnRHRKHMyACUCBEoJCG4/EtEoczIAJScESgkIhj8SwzA3LwAlJwQZCwi6nRHDMDcvACUCBBkLCGA/EtEoczJ/AIX0SgkIeT8S0SitMX8AsvRKCQh5PxLDMHEufwBv9RkLCJE/EsMwNy9/AEL1GQsIkT8S0SitMVqBJwRKCQisnRHRKK0xWoECBEoJCHSdEcMwcS5agQIEGQsIXD8SwzBxLlqBJwQZCwh9PxLRKI05AIHn8icECMU/EtEoUzoAgbryJwQIwZ0R0ShTOgCBuvICBAhenRHRKI05AIHn8gIECF6dEcMwUTYAf6TzAgQI150RwzAXNwB/d/MCBAjXPxLDMBc3AH938ycECNw/EsMwUTYAf6TzJwQI3J0R0SiNOYEA5/JKCQiGnRHRKFM6gQC68koJCIadEcMwFzeBAHfzGQsIap0RwzBRNoEApPMZCwhqnRHRKFM6ACUCBEoJCGg/EtEoUzoAJScESgkIdz8SwzAXNwAlJwQZCwi6nRHDMBc3ACUCBBkLCGA/EtEoUzp/ALrySgkIdz8S0SiNOX8A5/JKCQh4PxLDMFE2fwCk8xkLCJE/EsMwFzd/AHfzGQsIkT8S0SiNOVqBJwRKCQisnRHRKI05WoECBEoJCHSdEcMwUTZagQIEGQsIXD8SwzBRNlqBJwQZCwh9RfpFImQ2kp+y/swHBv9F+schhDaSn7L+pAcG/9353yGgNpKfm/6kBwb/xvlGIpo2kp+J/s4HBv9F+pMh/DbJnX3zsv4G/8b5yCEFN8mde/OJ/gb/3fnfIaA2yZ2S84n+Bv9F+schhDbJnabzsv4G/5H5RyIaN5jNdvPNBwb/xvlGIpo2mM2f884HBv/d+d8hoDaYzaPzuAcG/8b5yCEFN5jNe/OkBwb/RfpFIopD592y/swHBv/G+UYiVEPn3Yn+ywcG/d353yEtQ+fdif6yBwb8RfrHIUJD592y/qQHBvyR+Uci1EK54svwzQcG08b5yCHBQrniz/CkBwbQ3fnfIS1DueK38KQHBt/G+UYiVEO54qLwywcG5EX6kyG6QuW10fCy/ga9RfrHIUJD5bWo8LL+BuTd+d8hLUPltajwm/4G4cb5yCHBQuW1z/CJ/gbBbwZHItRCR+LL8M0HBs46BkYiVENH4qLwywcG5SMG3yEtQ0fipvCyBwbiOgbIIcFCR+LP8KQHBsa7BUUiikMZ3U4BzAcG+7sFxyFCQxndTgGkBwb5IwbfIS1DGd1lAaQHBvk6BkYiVEMZ3XcBywcG+rsFkyG6Qhu10fBOAQbIOgbIIcFCG7XP8HcBBs0jBt8hLUMbtbfwdwEG4bsFxyFCQxu1qPBOAQbjuwVFImQ2bp9OAcwHBv86BkYimjZun3cBzgcG/yMG3yGgNm6fdwG4Bwb/uwXHIYQ2bp9OAaQHBv9vBkciGjdozXbzzQcG/zoGyCEFN2jNe/OkBwb/IwbfIaA2aM2S86QHBv86BkYimjZozZ/zzgcG/7sFkyH8NjedffNOAQb/uwXHIYQ2N52m804BBv8jBt8hoDY3nabzZQEG/zoGyCEFNzede/N3AQb/RfqLOi46pGay/lINBozG+Yo6ZDqkZon+VA0GjN358TqLOqRmif5sDQaRRfoJO3Y6pGay/nsNBpSR+Yk65DqfOJnyUg0GhMb5CDv3Op84lfJ7DQaM3fnxOos6nziu8nsNBozG+Yo6ZDqfOMLyVA0GiEX6PTv+Osxkk/Ky/gaiRfoJO3Y6zGS88rL+BqDd+fE6izrMZLzym/4Gm8b5CDv3OsxklfKJ/gackfmJOp5GtBfu71INBoPG+Yo6Hke0F8XvUA0Ght358ToYR7QXwu9nDQaJxvkIO7NGtBfq73sNBopF+os6VEfiEbL+Ug0GgUX6CTs0R+IRsv57DQaG3fnxOhhH4hGb/nsNBobG+Yo6HkfiEYn+UA0GhEX6PTu8RuRI5++y/gacxvkIO7NG5Ejq74n+Bpfd+fE6GEfkSNPvif4GlEX6CTs0R+RIvu+y/gaWuwWLOlRHHhFOAVINBoI6Boo6HkceEXcBUA0GgyMG8ToYRx4RdwFnDQaFuwUJOzRHHhFOAXsNBodvBok6nkZMF+7vUg0GgjoGCDuzRkwX6u97DQaIIwbxOhhHTBfT73sNBoc6Boo6HkdMF8XvUA0GhrsFPTu8RhxI5+9OAQaauwUJOzRHHEi+704BBpUjBvE6GEccSL7vZQEGkjoGCDuzRhxI6u93AQaWuwWLOi46XGZOAVINBoy7BQk7djpcZk4Bew0GlCMG8TqLOlxmZQF7DQaROgaKOmQ6XGZ3AVQNBoy7BT07/jo0ZJPyTgEGojoGCDv3OjRklfJ3AQadIwbxOos6NGSu8ncBBpy7BQk7djo0ZLzyTgEGoG8GiTrkOmE4mfJSDQaEOgaKOmQ6YTjC8lQNBocjBvE6izphOL/ybA0GjDoGCDv3OmE4lfJ7DQaMRfpFImQ2ZYGy/swHBv+7BUUiZDZlgU4BzAcG/7sFxyGENmWBTgGkBwb/RfrHIYQ2ZYGy/qQHBv9F+schhDYmgabzsv4G/7sFxyGENiaBpvNOAQb/uwWTIfw2JoF9804BBv9F+pMh/DYmgX3zsv4G/7sFkyG6QiWm0fBOAQaeuwWTIfw2JaZ9804BBv86BsghBTclpnvzdwEG/zoGyCHBQiWmz/B3AQaqOgbIIcFCWtvP8KQHBqw6BsghBTda23vzpAcG/28GRyIaN1rbdvPNBwb/bwZHItRCWtvL8M0HBrZF+pMhukIApNHwsv4Gw7sFkyG6QgCk0fBOAQbDuwXHIUJDAKSo8E4BBudF+schQkMApKjwsv4G50X6xyFCQwDSsv6kBwb9uwXHIUJDANJOAaQHBv27BUUiikMA0k4BzAcG/0X6RSKKQwDSsv7MBwb/RfqTIfw226Z987L+Bv9F+pMhukLbptHwsv4GlMb5yCHBQtumz/CJ/gaqxvnIIQU326Z784n+Bv/G+cghBTem23vzpAcG/8b5yCHBQqbbz/CkBwarkflHItRCptvL8M0HBrOR+UciGjem23bzzQcG/0X6PTv+OiN/k/Ky/gaouwU9O/46I3+T8k4BBqe7BQk7djojf7zyTgEGpUX6CTt2OiN/vPKy/galRfoJO3Y6UX+y/nsNBpe7BQk7djpRf04Bew0GmrsFizouOlF/TgFSDQaQRfqLOi46UX+y/lINBo6R+Yk65DqmJZnyUg0Gg5H5iTqeRqYl7u9SDQaFxvkIO7NGpiXq73sNBozG+Qg79zqmJZXyew0Gi8b5CDv3OttalfKJ/gadxvkIO7NG21rq74n+BppF+j07vEbbWufvsv4Gn0X6PTv+Ottak/Ky/gakRfqLOlRHABqy/lINBoO7BYs6VEcAGk4BUg0GgbsFCTs0RwAaTgF7DQaHRfoJOzRHABqy/nsNBolF+gk7NEcAWb7vsv4Gm7sFCTs0RwBZvu9OAQaYuwU9O7xGAFnn704BBp9F+j07vEYAWefvsv4Gom8GiTqeRlol7u9SDQaEbwaJOuQ6WiWZ8lINBoQ6Bgg79zpaJZXyew0GjjoGCDuzRlol6u97DQaLOgYIO7NGJVrq73cBBpk6Bgg79zolWpXydwEGoLsFPTv+OiVak/JOAQamuwU9O7xGJVrn704BBp+R+UciGjeHKXbzzQcG/5H5iTrkOocpmfJSDQaBxvmKOmQ6hynC8lQNBoXG+UYimjaHKZ/zzgcG/8b5RiKaNo5dif7OBwb/xvmKOmQ6jl2J/lQNBolF+os6LjqOXbL+Ug0Gh0X6RSJkNo5dsv7MBwb/RfpFIopD3vOy/swHBv9F+os6VEfe87L+Ug0Ggsb5ijoeR97zif5QDQaFxvlGIlRD3vOJ/ssHBv/G+UYiVEOq+qLwywcG6Mb5ijoeR6r6xe9QDQaDkfmJOp5Gqvru71INBn+R+Uci1EKq+svwzQcG1G8GRyLUQlb6y/DNBwbYbwaJOp5GVvru71INBn86Boo6HkdW+sXvUA0GgjoGRiJUQ1b6ovDLBwbmOgZGIlRDIvN3AcsHBvw6Boo6Hkci83cBUA0GhLsFizpURyLzTgFSDQaCuwVFIopDIvNOAcwHBv67BUUiZDZyXU4BzAcG/7sFizouOnJdTgFSDQaHOgaKOmQ6cl13AVQNBoc6BkYimjZyXXcBzgcG/zoGRiKaNnkpn/POBwb+OgaKOmQ6eSnC8lQNBoRvBok65Dp5KZnyUg0GgG8GRyIaN3kpdvPNBwb+uwVFImQ2bn9OAcwHBv9F+kUiZDZuf7L+zAcG/0X6izouOm5/sv5SDQaKuwWLOi46bn9OAVINBoq7BZMh/DYAgX3zTgEG/7sFkyG6QgCB0fBOAQaURfqTIbpCAIHR8LL+Bm1F+pMh/DYAgX3zsv4G/5H5RyIaN4EAdvPNBwb/kflHItRCgQDL8M0HBrGR+Yk6nkaBAO7vUg0GgJH5iTrkOoEAmfJSDQZ+RfpFIopDAO+y/swHBv+7BUUiikMA704BzAcG/7sFizpURwDvTgFSDQaBRfqLOlRHAO+y/lINBoNvBkci1EJ/AMvwzQcGtm8GRyIaN38AdvPNBwb+bwaJOuQ6fwCZ8lINBn9vBok6nkZ/AO7vUg0Gf0X6PTv+OgB/k/Ky/gasRfo9O7xGAH/n77L+Bqi7BT07vEYAf+fvTgEGprsFPTv+OgB/k/JOAQat0PYUFjWvMzMAAAAACPo/9hsWBa++RwAAJwAIoMvyjhRMubxEmgEnAAjVX/OJFHC5NjaaAQAACPQ/9oQV7660tAAATQAIW8ry9xM8uba3mgFNAAhf0PZ9FR+vOMMAAHQACG5e8/ITYLk4wJoBdAAIa9D2FBY1rzMzAACaAAj6X/OJFHC5NjaaAZoACPRI8KQTqsa/RDMDJwAIsd7woBPExjo4MwMAAAj8RfAME6DGubszA00ACF3c8AgTusY6wjMDdAAIbt7woBPExjo4MwOaAAj8n+26EqHXvkDNBCcACN837rcSrNc8PM0EAAAI0pztIRKc17u/zQRNAAhqNO4eEqfXO77NBHQACG437rcSrNc8PM0EmgAI0p/tchI16sJAZgYnAAjrN+5vEjXqQD5mBgAACLyc7dkRM+q/wWYGTQAIajXu1hEz6j+/ZgZ0AAhrN+5vEjXqQD5mBpoACLyf7U4SOATCQAAIJwAI6TfuSxI4BEE+AAgAAAi4nO21ETgEv8EACE0ACGo17rIROAQ+vwAIdAAIYTfuSxI4BEE+AAiaAAi4n+1OEmsbwUGaCScACOk37ksSaxtBP5oJAAAIuJzttRFtG8DCmglNAAhqNe6yEW0bPsCaCXQACGE37ksSaxtBP5oJmgAIuJ/tuhI+L8BBMwsnAAjsN+63Ej4vQj8zCwAACNKc7SESQi/BwjMLTQAIaTXuHhJCLz3AMwt0AAhoN+63Ej4vQj8zC5oACNKf7TgTFDrAP80MJwAI5TfuNRMLOkNDzQwAAAjRnO2fEh06wsbNDE0ACGk17pwSFDo9vs0MdAAIZTfuNRMLOkNDzQyaAAjR6+7+E89DxT5mDicACOaC7/oTuENGRmYOAAAI4unuZhPYQ8XJZg5NAAhpgO9iE8FDQbxmDnQACG+C7/oTuENGRmYOmgAI4uDvIhTSSMc9ABAnAAjsdvAeFLVIR0UAEAAACPzd74oT10jGyAAQTQAIwXPwhhO6SEK6ABB0AAiQdvAeFLVIR0UAEJoACPzQ9n0VH69yYoHr5AQInj/2hBXvrnJiVevlBAiDP/YbFgWvcmJa6wgFCJ3Q9hQWNa9yYobrBgUIunbwHhS1SBQDAg2UBAj/4O8iFNJIFAPnDJUECP/d74oT10gUA+cMcgQI/3PwhhO6SBQDAw1xBAj/xAkYFgSvRUUAAAAACJs0CRcWNa/PNQAAJwAI96QMjBRwuc04mgEnAAjzOA2LFEu5R0KaAQAACMYtCYAVIK/GxgAATQAId58M9RNhucbDmgFNAAhyvgmBFe+uSrIAAHQACFozDfQTPLlItZoBdAAIXsQJGBYEr0VFAACaAAibOA2LFEu5R0KaAZoACMYkD6MTw8bJOjMDJwAI9LsPoROpxkRCMwMAAAi0IQ8LE7vGxMQzA00ACG+4DwkTocZFuTMDdAAIWLsPoROpxkRCMwOaAAi0yxG5EqzXxj7NBCcACNdkErcSoddEPs0EAAAI5ckRIRKn18PBzQRNAAhrYRIfEpzXQ73NBHQACGZkErcSoddEPs0EmgAI5csRcRI16sJAZgYnAAi7ZBJvEjXqQD5mBgAACOrJEdkRM+q/wWYGTQAIZmIS1xEz6j+/ZgZ0AAhkZBJvEjXqQD5mBpoACOrLEU0SOATBQAAIJwAIu2QSSxI4BEA+AAgAAAjqyRG1ETgEwMEACE0ACGViErMROAQ/vwAIdAAIZGQSSxI4BEA+AAiaAAjqyxFNEmsbwUGaCScACLlkEksSaxtBP5oJAAAI5skRtRFtG8DCmglNAAhkYhKzEW0bPsCaCXQACGRkEksSaxtBP5oJmgAI5ssRuRI+L8BBMwsnAAjQZBK3Ej4vQj8zCwAACOfJESESQi/BwjMLTQAIa2ISHxJCLz3AMwt0AAhkZBK3Ej4vQj8zC5oACOfLETcTCzq+Rc0MJwAI0GQSNRMUOkI9zQwAAAjpyRGfEhQ6wcDNDE0ACGhhEp0SHTo8xc0MdAAIZ2QSNRMUOkI9zQyaAAjpgBD8E7hDvEdmDicACOsXEfwTz0M8PGYOAAAI4H4QZBPBQ729Zg5NAAhtFRFkE9hDOsdmDnQACGoXEfwTz0M8PGYOmgAI4IwPIBS2SLtGABAnAAj7IhAgFNJIOjsAEAAACOqLD4gTuki8uwAQTQAIoiEQiBPWSDnGABB0AAjOIhAgFNJIOjsAEJoACOq+CYEV766OYsXv5QQIjS0JgBUgr45ir+/lBAikNAkXFjWvjmK17wcFCMbECRgWBK+OYsvvBwUIoCIQIBTSSOwDPhSUBAj/jA8gFLZI7AMVFJQECP+LD4gTukjsAxYUcgQI/yEQiBPWSOwDPxRyBAj/fwD0FJmtQAAAAAAACMqgAPQUyKx/KwAAMwAI2qAAECnIrH8rABAzAAj/fwAQKZmtQAAAEAAACP/k//QUaKyBbgAAZwAI5OT/EClorIFuABBnAAj/Tv/0FP6sgREAAJoACNRO/xAp/qyBEQAQmgAI/67/9BS6rdUAAADOAAjJrv8QKbqt1QAAEM4ACP9/APQUma1AAAAAAQEIyn8AECmZrUAAABABAQj/fwD0FJmtAIFd7cUECP+u//QUuq0AgTXtxQQI/07/9BT+rACB9OzFBAj/5P/0FGisAIH07MUECP+gAPQUyKwAgTXtxQQI/67/ECm6rQB/Ne1YCQj/fwAQKZmtAH9d7VgJCP+gABApyKwAfzXtWAkI/+T/EClorAB/9OxYCQj/Tv8QKf6sAH/07FgJCP/YALIyPis/AAAAAAAEyTIBsjJmKn8AAAA3AATIMgHGSGYqfwAAEDcABP/YAMZIPis/AAAQAAAE/dgAsjKOKX9AAABtAATL2ADGSI4pf0AAEG0ABP0AALIyNCl/fwAApAAEzAAAxkg0KX9/ABCkAAT/KP+yMo4pgUAAANsABMso/8ZIjimBQAAQ2wAE/87+sjJmKoEAAAARAQTFzv7GSGYqgQAAEBEBBPwo/7IyPivBAAAASAEEySj/xkg+K8EAABBIAQT/AACyMpgrAAAAAH8BBMoAAMZImCsAAAAQfwEE/9gAsjI+Kz8AAAC2AQTJ2ADGSD4rPwAAELYBBP3YALIyPisAgQgKiQsEwAAAsjKYKwCB7AmJCwTAKP+yMj4rAIGmCYkLBMDO/rIyZioAgWAJiQsEwCj/sjKOKQCBQwmJCwTAAACyMjQpAIFgCYkLBMDYALIyjikAgaYJiQsEwDIBsjJmKgCB7AmJCwTAAADGSJgrAH/sCY8QBP/YAMZIPisAfwgKjxAE/zIBxkhmKgB/7AmPEAT/2ADGSI4pAH+mCY8QBP8AAMZINCkAf2AJjxAE/yj/xkiOKQB/QwmPEAT/zv7GSGYqAH9gCY8QBP8o/8ZIPisAf6YJjxAE/zAA1CgxrTMzAAAAAApfy//NKDStyCsAABoACmBXAQse48DELQAIGgAK6bwBEx7fwDc1AAgAAArW0P90KAOttLQAADMACnBcAbEdtcC5swAIMwAK+TUAeygArVS5AABNAAprwQG5HbHAT7kACE0ACu8wANQoMa0zMwAAZwAKX7wBEx7fwDc1AAhnAArWewEmHfLDxTIAEBoACongASwd78M2OgAQAAAK6IABxBzVw7u3ABAzAAqP5QHKHNLDTbwAEE0ACuvgASwd78M2OgAQZwAK6DUAeygArax5Ke02CQpp0P90KAOtrHkT7TQJCmrL/80oNK2seR3tSQkKaDAA1Cgxrax5M+1KCQpn4AEsHe/DBOTC8qMGCuF7ASYd8sME5KzyogYK0YABxBzVwwTkpvKMBgrT5QHKHNLDBOS98o0GCuKV79QTRcQAgZgNRPwGY5Xv1BNlxQCBVg1E/AZ38+7UE2XFAIFWDR/8Bn/z7tQTRcQAgZgNH/wGffPuOB9FxAB/mA0f/Abe8+44H2XFAH9WDR/8Bt6V7zgfZcUAf1YNRPwGd5XvOB9FxAB/mA1E/AZ58+7UE0XEgQCYDYMEBn3z7tQTZcWBAFYNgwQGgfPuOB9lxYEAVg0bBwb/8+44H0XEgQCYDRsHBv/z7tQTZcUAAB/8gwQGeZXv1BNlxQAARPyDBAanle84H2XFAABE/BsHBq3z7jgfZcUAAB/8GwcGy5Xv1BNlxX8AVg2DBAbHle/UE0XEfwCYDYMEBsKV7zgfRcR/AJgNGwcG0ZXvOB9lxX8AVg0bBwbVle/UE0XEf39E/IMEBn3z7tQTRcR/fx/8gwQGgfPuOB9FxH9/H/wbBwbJle84H0XEf39E/BsHBqCV79QTb8cAgd8MRPwGdpXv1BOPyACBngxE/AZ18+7UE4/IAIGeDB/8Bnfz7tQTb8cAgd8MH/wGaPPuOB9vxwB/3wwf/Abe8+44H4/IAH+eDB/8Bt6V7zgfj8gAf54MRPwGfJXvOB9vxwB/3wxE/AZ88+7UE2/HgQDfDIMEBmfz7tQTj8iBAJ4MgwQGiPPuOB+PyIEAngwbBwb/8+44H2/HgQDfDBsHBv/z7tQTj8gAAB/8gwQGpJXv1BOPyAAARPyDBAajle84H4/IAABE/BsHBq3z7jgfj8gAAB/8GwcGy5Xv1BOPyH8AngyDBAbPle/UE2/HfwDfDIMEBsyV7zgfb8d/AN8MGwcG2JXvOB+PyH8AngwbBwbZle/UE2/Hf39E/IMEBqDz7tQTb8d/fx/8gwQGcPPuOB9vx39/H/wbBwbFle84H2/Hf39E/BsHBqqV79QTmcoAgScMRPwGc5Xv1BO5ywCB5QtE/AZx8+7UE7nLAIHlCx/8Bozz7tQTmcoAgScMH/wGh/PuOB+ZygB/Jwwf/Abe8+44H7nLAH/lCx/8Bt6V7zgfucsAf+ULRPwGfJXvOB+ZygB/JwxE/AZ88+7UE5nKgQAnDIMEBrTz7tQTucuBAOULgwQGu/PuOB+5y4EA5QsbBwb/8+44H5nKgQAnDBsHBv/z7tQTucsAAB/8gwQGrpXv1BO5ywAARPyDBAaqle84H7nLAABE/BsHBq3z7jgfucsAAB/8GwcGy5Xv1BO5y38A5QuDBAbble/UE5nKfwAnDIMEBtqV7zgfmcp/ACcMGwcG2pXvOB+5y38A5QsbBwbale/UE5nKf39E/IMEBqHz7tQTmcp/fx/8gwQGnPPuOB+Zyn9/H/wbBwbFle84H5nKf39E/BsHBq6V79QTw80AgW8LRPwGd5Xv1BPjzgCBLQtE/AZ68+7UE+POAIEtCx/8Bo7z7tQTw80AgW8LH/wGjfPuOB/DzQB/bwsf/Abe8+44H+POAH8tCx/8Bt6V7zgf484Afy0LRPwGfJXvOB/DzQB/bwtE/AZ88+7UE8PNgQBvC4MEBsjz7tQT486BAC0LgwQGzvPuOB/jzoEALQsbBwb/8+44H8PNgQBvCxsHBv/z7tQT484AAB/8gwQGsZXv1BPjzgAARPyDBAasle84H+POAABE/BsHBq3z7jgf484AAB/8GwcGxJXv1BPjzn8ALQuDBAbfle/UE8PNfwBvC4MEBt+V7zgfw81/AG8LGwcG2pXvOB/jzn8ALQsbBwbale/UE8PNf39E/IMEBqTz7tQTw81/fx/8gwQGrfPuOB/DzX9/H/wbBwbFle84H8PNf39E/BsHBq6V79QT7dAAgbYKRPwGfZXv1BMN0gCBdQpE/AZ98+7UEw3SAIF1Ch/8BpTz7tQT7dAAgbYKH/wGifPuOB/t0AB/tgof/Abe8+44Hw3SAH91Ch/8Bt6V7zgfDdIAf3UKRPwGfJXvOB/t0AB/tgpE/AZ88+7UE+3QgQC2CoMEBtjz7tQTDdKBAHUKgwQG3PPuOB8N0oEAdQobBwb38+44H+3QgQC2ChsHBvfz7tQTDdIAAB/8gwQGs5Xv1BMN0gAARPyDBAasle84Hw3SAABE/BsHBq3z7jgfDdIAAB/8GwcGvJXv1BMN0n8AdQqDBAbfle/UE+3QfwC2CoMEBt+V7zgf7dB/ALYKGwcG2pXvOB8N0n8AdQobBwbale/UE+3Qf39E/IMEBqfz7tQT7dB/fx/8gwQGsPPuOB/t0H9/H/wbBwa2le84H+3Qf39E/BsHBq6V79QTF9QAgf4JRPwGfZXv1BM31QCBvAlE/AZ98+7UEzfVAIG8CR/8BqLz7tQTF9QAgf4JH/wGmfPuOB8X1AB//gkf/Abe8+44HzfVAH+8CR/8Bt6V7zgfN9UAf7wJRPwGfJXvOB8X1AB//glE/AZ88+7UExfUgQD+CYMEBuLz7tQTN9WBALwJgwQG4PPuOB831YEAvAkbBwb38+44HxfUgQD+CRsHBvfz7tQTN9UAAB/8gwQGu5Xv1BM31QAARPyDBAagle84HzfVAABE/BsHBqPz7jgfN9UAAB/8GwcGy5Xv1BM31X8AvAmDBAbale/UExfUfwD+CYMEBt6V7zgfF9R/AP4JGwcG2JXvOB831X8AvAkbBwbVle/UExfUf39E/IMEBqjz7tQTF9R/fx/8gwQGsfPuOB8X1H9/H/wbBwa2le84HxfUf39E/BsHBq4NEdQTRcQAgZgN4QMPfA0R1BNlxQCBVg3hAw99axDUE2XFAIFWDbwDD3RrENQTRcQAgZgNvAMPZ2sQOB9FxAB/mA28Aw9+axA4H2XFAH9WDbwDD3sNETgfZcUAf1YN4QMP3g0ROB9FxAB/mA3hAw/eaxDUE0XEgQCYDYMED8NrENQTZcWBAFYNgwQPxmsQOB9lxYEAVg0bBw/VaxA4H0XEgQCYDRsHD9JrENQTZcUAALwDgwQPoQ0R1BNlxQAA4QODBA94DRE4H2XFAADhAxsHD89rEDgfZcUAALwDGwcPpw0R1BNlxX8AVg2DBA+CDRHUE0XEfwCYDYMED34NETgfRcR/AJgNGwcP/w0ROB9lxX8AVg0bBw//DRHUE0XEf3/hA4MED4VrENQTRcR/f7wDgwQPgWsQOB9FxH9/vAMbBw+gDRE4H0XEf3/hAxsHD9MNEdQTb8cAgd8M4QMPaQ0R1BOPyACBngzhAw93axDUE4/IAIGeDLwDD31rENQTb8cAgd8MvAMPeGsQOB9vxwB/3wy8Aw+AaxA4H4/IAH+eDLwDD4ANETgfj8gAf54M4QMP3g0ROB9vxwB/3wzhAw/eaxDUE2/HgQDfDIMED8trENQTj8iBAJ4MgwQPymsQOB+PyIEAngwbBw/ZaxA4H2/HgQDfDBsHD9hrENQTj8gAALwDgwQPow0R1BOPyAAA4QODBA+eDRE4H4/IAADhAxsHD89rEDgfj8gAALwDGwcPpw0R1BOPyH8AngyDBA+MDRHUE2/HfwDfDIMED2ENETgfb8d/AN8MGwcP/w0ROB+PyH8AngwbBw//DRHUE2/Hf3/hA4MED21rENQTb8d/f7wDgwQPo2sQOB9vx39/vAMbBw+qDRE4H2/Hf3/hAxsHD9ANEdQTmcoAgScM4QMPhg0R1BO5ywCB5QvhAw+LaxDUE7nLAIHlC7wDD3hrENQTmcoAgScMvAMPd2sQOB+ZygB/Jwy8Aw+AaxA4H7nLAH/lC7wDD4ANETgfucsAf+UL4QMP3g0ROB+ZygB/JwzhAw/eaxDUE5nKgQAnDIMED9JrENQTucuBAOULgwQP22sQOB+5y4EA5QsbBw/ZaxA4H5nKgQAnDBsHD9lrENQTucsAALwDgwQPpg0R1BO5ywAA4QODBA+xDRE4H7nLAADhAxsHD89rEDgfucsAALwDGwcPpw0R1BO5y38A5QuDBA/DDRHUE5nKfwAnDIMED7wNETgfmcp/ACcMGwcP/w0ROB+5y38A5QsbBw//DRHUE5nKf3/hA4MED6JrENQTmcp/f7wDgwQPpWsQOB+Zyn9/vAMbBw+rDRE4H5nKf3/hAxsHD9ANEdQTw80AgW8L4QMPig0R1BPjzgCBLQvhAw+OaxDUE+POAIEtC7wDD4BrENQTw80AgW8LvAMPfmsQOB/DzQB/bwu8Aw+AaxA4H+POAH8tC7wDD4ANETgf484Afy0L4QMP3g0ROB/DzQB/bwvhAw/eaxDUE8PNgQBvC4MED91rENQT486BAC0LgwQP3WsQOB/jzoEALQsbBw/ZaxA4H8PNgQBvCxsHD9lrENQT484AALwDgwQPqQ0R1BPjzgAA4QODBA+1DRE4H+POAADhAxsHD8NrEDgf484AALwDGwcPpw0R1BPjzn8ALQuDBA/VDRHUE8PNfwBvC4MED9ENETgfw81/AG8LGwcP/w0ROB/jzn8ALQsbBw//DRHUE8PNf3/hA4MED6prENQTw81/f7wDgwQPpmsQOB/DzX9/vAMbBw+rDRE4H8PNf3/hAxsHD9ANEdQT7dAAgbYK4QMPkg0R1BMN0gCBdQrhAw+aaxDUEw3SAIF1CrwDD4JrENQT7dAAgbYKvAMPgmsQOB/t0AB/tgq8Aw+AaxA4Hw3SAH91CrwDD4ANETgfDdIAf3UK4QMP3g0ROB/t0AB/tgrhAw/eaxDUE+3QgQC2CoMED91rENQTDdKBAHUKgwQP3WsQOB8N0oEAdQobBw/ZaxA4H+3QgQC2ChsHD9lrENQTDdIAALwDgwQPqQ0R1BMN0gAA4QODBA+3DRE4Hw3SAADhAxsHD8JrEDgfDdIAALwDGwcPpw0R1BMN0n8AdQqDBA/fDRHUE+3QfwC2CoMED9sNETgf7dB/ALYKGwcP8Q0ROB8N0n8AdQobBw/xDRHUE+3Qf3/hA4MED65rENQT7dB/f7wDgwQPqWsQOB/t0H9/vAMbBw+rDRE4H+3Qf3/hAxsHD8kNEdQTF9QAgf4J4QMPnw0R1BM31QCBvAnhAw+kaxDUEzfVAIG8CbwDD4FrENQTF9QAgf4JvAMPgmsQOB8X1AB//gm8Aw+AaxA4HzfVAH+8CbwDD34NETgfN9UAf7wJ4QMP3g0ROB8X1AB//gnhAw/eaxDUExfUgQD+CYMED91rENQTN9WBALwJgwQP2msQOB831YEAvAkbBw/WaxA4HxfUgQD+CRsHD9lrENQTN9UAALwDgwQPng0R1BM31QAA4QODBA/BDRE4HzfVAADhAxsHD9JrEDgfN9UAALwDGwcPmA0R1BM31X8AvAmDBA/jDRHUExfUfwD+CYMED+MNETgfF9R/AP4JGwcP8Q0ROB831X8AvAkbBw/4DRHUExfUf3/hA4MED7JrENQTF9R/f7wDgwQPqmsQOB8X1H9/vAMbBw+rDRE4HxfUf3/hAxsHD8mV7+oSi9sAgUwIRPwQfJXv6hKr3ACBCghE/BB98+7qEqvcAIEKCB/8EIXz7uoSi9sAgUwIH/wQhPPuTh6L2wB/TAgf/BDe8+5OHqvcAH8KCB/8EN6V704eq9wAfwoIRPwQd5XvTh6L2wB/TAhE/BB58+7qEovbgQBMCE4EEMfz7uoSq9yBAAoITgQQyPPuTh6r3IEACgjlBhD/8+5OHovbgQBMCOUGEP/z7uoSq9wAAB/8TgQQpJXv6hKr3AAARPxOBBCsle9OHqvcAABE/OUGEK3z7k4eq9wAAB/85QYQy5Xv6hKr3H8ACghOBBDfle/qEovbfwBMCE4EENqV704ei9t/AEwI5QYQ0ZXvTh6r3H8ACgjlBhDVle/qEovbf39E/E4EEJ/z7uoSi9t/fx/8TgQQrPPuTh6L239/H/zlBhDJle9OHovbf39E/OUGEKCV7+oStd4AgZMHRPwQfZXv6hLV3wCBUgdE/BB98+7qEtXfAIFSBx/8EIfz7uoStd4AgZMHH/wQh/PuTh613gB/kwcf/BDe8+5OHtXfAH9SBx/8EN6V704e1d8Af1IHRPwQfJXvTh613gB/kwdE/BB88+7qErXegQCTB04EEKbz7uoS1d+BAFIHTgQQwfPuTh7V34EAUgflBhD/8+5OHrXegQCTB+UGEP/z7uoS1d8AAB/8TgQQqZXv6hLV3wAARPxOBBCsle9OHtXfAABE/OUGEK3z7k4e1d8AAB/85QYQy5Xv6hLV338AUgdOBBDfle/qErXefwCTB04EEN+V704etd5/AJMH5QYQ2JXvTh7V338AUgflBhDZle/qErXef39E/E4EEKjz7uoStd5/fx/8TgQQrfPuTh613n9/H/zlBhDFle9OHrXef39E/OUGEKqV7+oS3+EAgdsGRPwQfZXv6hL/4gCBmgZE/BB98+7qEv/iAIGaBh/8EI7z7uoS3+EAgdsGH/wQjfPuTh7f4QB/2wYf/BDe8+5OHv/iAH+aBh/8EN6V704e/+IAf5oGRPwQfJXvTh7f4QB/2wZE/BB88+7qEt/hgQDbBk4EEMrz7uoS/+KBAJoGTgQQyvPuTh7/4oEAmgblBhD/8+5OHt/hgQDbBuUGEP/z7uoS/+IAAB/8TgQQqpXv6hL/4gAARPxOBBCsle9OHv/iAABE/OUGEK3z7k4e/+IAAB/85QYQy5Xv6hL/4n8AmgZOBBDfle/qEt/hfwDbBk4EEN+V704e3+F/ANsG5QYQ2pXvTh7/4n8AmgblBhDale/qEt/hf39E/E4EEKjz7uoS3+F/fx/8TgQQrPPuTh7f4X9/H/zlBhDFle9OHt/hf39E/OUGEK6V7+oSCeUAgSMGRPwQfZXv6hIp5gCB4QVE/BB98+7qEinmAIHhBR/8EJDz7uoSCeUAgSMGH/wQj/PuTh4J5QB/IwYf/BDe8+5OHinmAH/hBR/8EN6V704eKeYAf+EFRPwQfJXvTh4J5QB/IwZE/BB88+7qEgnlgQAjBk4EEMvz7uoSKeaBAOEFTgQQy/PuTh4p5oEA4QXlBhD/8+5OHgnlgQAjBuUGEP/z7uoSKeYAAB/8TgQQqpXv6hIp5gAARPxOBBCsle9OHinmAABE/OUGEK3z7k4eKeYAAB/85QYQxJXv6hIp5n8A4QVOBBDfle/qEgnlfwAjBk4EEN+V704eCeV/ACMG5QYQ2pXvTh4p5n8A4QXlBhDale/qEgnlf39E/E4EEKjz7uoSCeV/fx/8TgQQsPPuTh4J5X9/H/zlBhDFle9OHgnlf39E/OUGEK6V7+oSM+gAgWoFRPwQfZXv6hJT6QCBKQVE/BB98+7qElPpAIEpBR/8EJLz7uoSM+gAgWoFH/wQkfPuTh4z6AB/agUf/BDe8+5OHlPpAH8pBR/8EN6V704eU+kAfykFRPwQfJXvTh4z6AB/agVE/BB88+7qEjPogQBqBU4EEM3z7uoSU+mBACkFTgQQy/PuTh5T6YEAKQXlBhD38+5OHjPogQBqBeUGEPfz7uoSU+kAAB/8TgQQq5Xv6hJT6QAARPxOBBCsle9OHlPpAABE/OUGEK3z7k4eU+kAAB/85QYQvJXv6hJT6X8AKQVOBBDfle/qEjPofwBqBU4EEN+V704eM+h/AGoF5QYQ2pXvTh5T6X8AKQXlBhDale/qEjPof39E/E4EEKjz7uoSM+h/fx/8TgQQsfPuTh4z6H9/H/zlBhC2le9OHjPof39E/OUGEK6V7+oSXesAgbIERPwQfZXv6hJ97ACBcQRE/BB98+7qEn3sAIFxBB/8EJPz7uoSXesAgbIEH/wQk/PuTh5d6wB/sgQf/BDe8+5OHn3sAH9xBB/8EN6V704efewAf3EERPwQfJXvTh5d6wB/sgRE/BB88+7qEl3rgQCyBE4EENDz7uoSfeyBAHEETgQQ0fPuTh597IEAcQTlBhD38+5OHl3rgQCyBOUGEPfz7uoSfewAAB/8TgQQtJXv6hJ97AAARPxOBBCgle9OHn3sAABE/OUGEKPz7k4efewAAB/85QYQy5Xv6hJ97H8AcQROBBDale/qEl3rfwCyBE4EEN6V704eXet/ALIE5QYQ2JXvTh597H8AcQTlBhDVle/qEl3rf39E/E4EEKjz7uoSXet/fx/8TgQQsPPuTh5d639/H/zlBhC2le9OHl3rf39E/OUGEK4NEeoSi9sAgUwI4QMIhA0R6hKr3ACBCgjhAwiEaxDqEqvcAIEKCLwDCIJrEOoSi9sAgUwIvAMIgmsQTh6L2wB/TAi8Awh+axBOHqvcAH8KCLwDCHsNEU4eq9wAfwoI4QMI3g0RTh6L2wB/TAjhAwjeaxDqEovbgQBMCE4ECNZrEOoSq9yBAAoITgQI3GsQTh6r3IEACgjlBgjVaxBOHovbgQBMCOUGCNJrEOoSq9wAALwDTgQIqQ0R6hKr3AAA4QNOBAiqDRFOHqvcAADhA+UGCM9rEE4eq9wAALwD5QYIpw0R6hKr3H8ACghOBAjIDRHqEovbfwBMCE4ECMgNEU4ei9t/AEwI5QYI/w0RTh6r3H8ACgjlBgj/DRHqEovbf3/hA04ECK1rEOoSi9t/f7wDTgQInWsQTh6L239/vAPlBgigDRFOHovbf3/hA+UGCNINEeoStd4AgZMH4QMIhg0R6hLV3wCBUgfhAwiGaxDqEtXfAIFSB7wDCIJrEOoStd4AgZMHvAMIgmsQTh613gB/kwe8AwiAaxBOHtXfAH9SB7wDCIANEU4e1d8Af1IH4QMI3g0RTh613gB/kwfhAwjeaxDqErXegQCTB04ECN1rEOoS1d+BAFIHTgQI3WsQTh7V34EAUgflBgjZaxBOHrXegQCTB+UGCNhrEOoS1d8AALwDTgQIqQ0R6hLV3wAA4QNOBAiuDRFOHtXfAADhA+UGCM9rEE4e1d8AALwD5QYIpw0R6hLV338AUgdOBAi+DRHqErXefwCTB04ECKkNEU4etd5/AJMH5QYI/w0RTh7V338AUgflBgj/DRHqErXef3/hA04ECKdrEOoStd5/f7wDTgQIqmsQTh613n9/vAPlBgiqDRFOHrXef3/hA+UGCNANEeoS3+EAgdsG4QMIiA0R6hL/4gCBmgbhAwiIaxDqEv/iAIGaBrwDCIJrEOoS3+EAgdsGvAMIgmsQTh7f4QB/2wa8AwiAaxBOHv/iAH+aBrwDCIANEU4e/+IAf5oG4QMI3g0RTh7f4QB/2wbhAwjeaxDqEt/hgQDbBk4ECN1rEOoS/+KBAJoGTgQI3WsQTh7/4oEAmgblBgjZaxBOHt/hgQDbBuUGCNlrEOoS/+IAALwDTgQIqQ0R6hL/4gAA4QNOBAivDRFOHv/iAADhA+UGCM9rEE4e/+IAALwD5QYIpw0R6hL/4n8AmgZOBAjTDRHqEt/hfwDbBk4ECNMNEU4e3+F/ANsG5QYI/w0RTh7/4n8AmgblBgj/DRHqEt/hf3/hA04ECKhrEOoS3+F/f7wDTgQIqmsQTh7f4X9/vAPlBgirDRFOHt/hf3/hA+UGCNANEeoSCeUAgSMG4QMIiQ0R6hIp5gCB4QXhAwiKaxDqEinmAIHhBbwDCIJrEOoSCeUAgSMGvAMIgmsQTh4J5QB/Iwa8AwiAaxBOHinmAH/hBbwDCIANEU4eKeYAf+EF4QMI3g0RTh4J5QB/IwbhAwjeaxDqEgnlgQAjBk4ECN1rEOoSKeaBAOEFTgQI3WsQTh4p5oEA4QXlBgjZaxBOHgnlgQAjBuUGCNlrEOoSKeYAALwDTgQIqQ0R6hIp5gAA4QNOBAiwDRFOHinmAADhA+UGCMNrEE4eKeYAALwD5QYIpw0R6hIp5n8A4QVOBAjZDRHqEgnlfwAjBk4ECNgNEU4eCeV/ACMG5QYI/w0RTh4p5n8A4QXlBgj/DRHqEgnlf3/hA04ECK1rEOoSCeV/f7wDTgQIqmsQTh4J5X9/vAPlBgirDRFOHgnlf3/hA+UGCNANEeoSM+gAgWoF4QMIiw0R6hJT6QCBKQXhAwiMaxDqElPpAIEpBbwDCIJrEOoSM+gAgWoFvAMIgmsQTh4z6AB/agW8AwiAaxBOHlPpAH8pBbwDCIANEU4eU+kAfykF4QMI3g0RTh4z6AB/agXhAwjeaxDqEjPogQBqBU4ECN1rEOoSU+mBACkFTgQI3WsQTh5T6YEAKQXlBgjZaxBOHjPogQBqBeUGCNlrEOoSU+kAALwDTgQIqQ0R6hJT6QAA4QNOBAiwDRFOHlPpAADhA+UGCMJrEE4eU+kAALwD5QYIpw0R6hJT6X8AKQVOBAjZDRHqEjPofwBqBU4ECNgNEU4eM+h/AGoF5QYI8Q0RTh5T6X8AKQXlBgjxDRHqEjPof3/hA04ECK5rEOoSM+h/f7wDTgQIqmsQTh4z6H9/vAPlBgirDRFOHjPof3/hA+UGCMkNEeoSXesAgbIE4QMIjQ0R6hJ97ACBcQThAwiNaxDqEn3sAIFxBLwDCIFrEOoSXesAgbIEvAMIgmsQTh5d6wB/sgS8AwiAaxBOHn3sAH9xBLwDCH4NEU4efewAf3EE4QMI3g0RTh5d6wB/sgThAwjeaxDqEl3rgQCyBE4ECN1rEOoSfeyBAHEETgQI2msQTh597IEAcQTlBgjWaxBOHl3rgQCyBOUGCNlrEOoSfewAALwDTgQIng0R6hJ97AAA4QNOBAi0DRFOHn3sAADhA+UGCNFrEE4efewAALwD5QYImA0R6hJ97H8AcQROBAjZDRHqEl3rfwCyBE4ECNkNEU4eXet/ALIE5QYI8Q0RTh597H8AcQTlBgj4DRHqEl3rf3/hA04ECK9rEOoSXet/f7wDTgQIqmsQTh5d639/vAPlBgirDRFOHl3rf3/hA+UGCMmV75AS0fIAgQADRPwNfJXvkBLx8wCBvgJE/A198+6QEvHzAIG+Ah/8DYHz7pAS0fIAgQADH/wNgPPuWiTR8gB/AAMf/A3e8+5aJPHzAH++Ah/8Dd6V71ok8fMAf74CRPwNd5XvWiTR8gB/AANE/A158+6QEtHygQAAAzkEDcPz7pAS8fOBAL4COQQNw/PuWiTx84EAvgJGCA3/8+5aJNHygQAAA0YIDf/z7pAS8fMAAB/8OQQNp5XvkBLx8wAARPw5BA2sle9aJPHzAABE/EYIDa3z7lok8fMAAB/8RggNy5XvkBLx838AvgI5BA3fle+QEtHyfwAAAzkEDdqV71ok0fJ/AAADRggN0ZXvWiTx838AvgJGCA3Vle+QEtHyf39E/DkEDZ/z7pAS0fJ/fx/8OQQNp/PuWiTR8n9/H/xGCA3Jle9aJNHyf39E/EYIDaCV75AS+/UAgUgCRPwNfZXvkBIb9wCBBgJE/A198+6QEhv3AIEGAh/8DYHz7pAS+/UAgUgCH/wNgfPuWiT79QB/SAIf/A3e8+5aJBv3AH8GAh/8Dd6V71okG/cAfwYCRPwNfJXvWiT79QB/SAJE/A188+6QEvv1gQBIAjkEDcfz7pASG/eBAAYCOQQNx/PuWiQb94EABgJGCA3/8+5aJPv1gQBIAkYIDf/z7pASG/cAAB/8OQQNp5XvkBIb9wAARPw5BA2sle9aJBv3AABE/EYIDa3z7lokG/cAAB/8RggNy5XvkBIb938ABgI5BA3fle+QEvv1fwBIAjkEDd+V71ok+/V/AEgCRggN2JXvWiQb938ABgJGCA3Zle+QEvv1f39E/DkEDajz7pAS+/V/fx/8OQQNqPPuWiT79X9/H/xGCA3Fle9aJPv1f39E/EYIDaqV75ASJfkAgY8BRPwNfZXvkBJF+gCBTgFE/A198+6QEkX6AIFOAR/8DYLz7pASJfkAgY8BH/wNgvPuWiQl+QB/jwEf/A3e8+5aJEX6AH9OAR/8Dd6V71okRfoAf04BRPwNfJXvWiQl+QB/jwFE/A188+6QEiX5gQCPATkEDcfz7pASRfqBAE4BOQQNx/PuWiRF+oEATgFGCA3/8+5aJCX5gQCPAUYIDf/z7pASRfoAAB/8OQQNp5XvkBJF+gAARPw5BA2sle9aJEX6AABE/EYIDa3z7lokRfoAAB/8RggNy5XvkBJF+n8ATgE5BA3fle+QEiX5fwCPATkEDd+V71okJfl/AI8BRggN2pXvWiRF+n8ATgFGCA3ale+QEiX5f39E/DkEDajz7pASJfl/fx/8OQQNq/PuWiQl+X9/H/xGCA3Fle9aJCX5f39E/EYIDa6V75AST/wAgdcARPwNfZXvkBJv/QCBlgBE/A198+6QEm/9AIGWAB/8DYPz7pAST/wAgdcAH/wNgvPuWiRP/AB/1wAf/A3e8+5aJG/9AH+WAB/8Dd6V71okb/0Af5YARPwNfJXvWiRP/AB/1wBE/A188+6QEk/8gQDXADkEDcfz7pASb/2BAJYAOQQNx/PuWiRv/YEAlgBGCA3/8+5aJE/8gQDXAEYIDf/z7pASb/0AAB/8OQQNqJXvkBJv/QAARPw5BA2sle9aJG/9AABE/EYIDa3z7lokb/0AAB/8RggNxJXvkBJv/X8AlgA5BA3fle+QEk/8fwDXADkEDd+V71okT/x/ANcARggN2pXvWiRv/X8AlgBGCA3ale+QEk/8f39E/DkEDajz7pAST/x/fx/8OQQNrPPuWiRP/H9/H/xGCA3Fle9aJE/8f39E/EYIDa6V75ASef8AgR8ARPwNfZXvkBKZAACB3f9E/A198+6QEpkAAIHd/x/8DYTz7pASef8AgR8AH/wNg/PuWiR5/wB/HwAf/A3e8+5aJJkAAH/d/x/8Dd6V71okmQAAf93/RPwNfJXvWiR5/wB/HwBE/A188+6QEnn/gQAfADkEDcfz7pASmQCBAN3/OQQNx/PuWiSZAIEA3f9GCA338+5aJHn/gQAfAEYIDffz7pASmQAAAB/8OQQNqJXvkBKZAAAARPw5BA2sle9aJJkAAABE/EYIDa3z7lokmQAAAB/8RggNvJXvkBKZAH8A3f85BA3fle+QEnn/fwAfADkEDd+V71okef9/AB8ARggN2pXvWiSZAH8A3f9GCA3ale+QEnn/f39E/DkEDajz7pASef9/fx/8OQQNrPPuWiR5/39/H/xGCA22le9aJHn/f39E/EYIDa6V75ASowIAgWb/RPwNfZXvkBLDAwCBJf9E/A198+6QEsMDAIEl/x/8DYTz7pASowIAgWb/H/wNhPPuWiSjAgB/Zv8f/A3e8+5aJMMDAH8l/x/8Dd6V71okwwMAfyX/RPwNfJXvWiSjAgB/Zv9E/A188+6QEqMCgQBm/zkEDcfz7pASwwOBACX/OQQNx/PuWiTDA4EAJf9GCA338+5aJKMCgQBm/0YIDffz7pASwwMAAB/8OQQNrJXvkBLDAwAARPw5BA2gle9aJMMDAABE/EYIDaPz7lokwwMAAB/8RggNy5XvkBLDA38AJf85BA3ale+QEqMCfwBm/zkEDd6V71okowJ/AGb/RggN2JXvWiTDA38AJf9GCA3Vle+QEqMCf39E/DkEDajz7pASowJ/fx/8OQQNrfPuWiSjAn9/H/xGCA22le9aJKMCf39E/EYIDa4NEZAS0fIAgQAD4QMGgQ0RkBLx8wCBvgLhAwaBaxCQEvHzAIG+ArwDBoJrEJAS0fIAgQADvAMGgmsQWiTR8gB/AAO8AwZ+axBaJPHzAH++ArwDBnsNEVok8fMAf74C4QMG3g0RWiTR8gB/AAPhAwbeaxCQEtHygQAAAzkEBtZrEJAS8fOBAL4COQQG3GsQWiTx84EAvgJGCAbVaxBaJNHygQAAA0YIBtJrEJAS8fMAALwDOQQGqQ0RkBLx8wAA4QM5BAasDRFaJPHzAADhA0YIBs9rEFok8fMAALwDRggGpw0RkBLx838AvgI5BAbEDRGQEtHyfwAAAzkEBsQNEVok0fJ/AAADRggG/w0RWiTx838AvgJGCAb/DRGQEtHyf3/hAzkEBqxrEJAS0fJ/f7wDOQQGnWsQWiTR8n9/vANGCAagDRFaJNHyf3/hA0YIBtMNEZAS+/UAgUgC4QMGgQ0RkBIb9wCBBgLhAwaBaxCQEhv3AIEGArwDBoJrEJAS+/UAgUgCvAMGgmsQWiT79QB/SAK8AwaAaxBaJBv3AH8GArwDBoANEVokG/cAfwYC4QMG3g0RWiT79QB/SALhAwbeaxCQEvv1gQBIAjkEBt1rEJASG/eBAAYCOQQG3WsQWiQb94EABgJGCAbZaxBaJPv1gQBIAkYIBthrEJASG/cAALwDOQQGqQ0RkBIb9wAA4QM5BAasDRFaJBv3AADhA0YIBs9rEFokG/cAALwDRggGpw0RkBIb938ABgI5BAbFDRGQEvv1fwBIAjkEBsUNEVok+/V/AEgCRggG/w0RWiQb938ABgJGCAb/DRGQEvv1f3/hAzkEBqVrEJAS+/V/f7wDOQQGqmsQWiT79X9/vANGCAaqDRFaJPv1f3/hA0YIBtANEZASJfkAgY8B4QMGgg0RkBJF+gCBTgHhAwaCaxCQEkX6AIFOAbwDBoJrEJASJfkAgY8BvAMGgmsQWiQl+QB/jwG8AwaAaxBaJEX6AH9OAbwDBoANEVokRfoAf04B4QMG3g0RWiQl+QB/jwHhAwbeaxCQEiX5gQCPATkEBt1rEJASRfqBAE4BOQQG3WsQWiRF+oEATgFGCAbZaxBaJCX5gQCPAUYIBtlrEJASRfoAALwDOQQGqQ0RkBJF+gAA4QM5BAatDRFaJEX6AADhA0YIBs9rEFokRfoAALwDRggGpw0RkBJF+n8ATgE5BAbGDRGQEiX5fwCPATkEBsYNEVokJfl/AI8BRggG/w0RWiRF+n8ATgFGCAb/DRGQEiX5f3/hAzkEBqVrEJASJfl/f7wDOQQGqmsQWiQl+X9/vANGCAarDRFaJCX5f3/hA0YIBtANEZAST/wAgdcA4QMGgw0RkBJv/QCBlgDhAwaDaxCQEm/9AIGWALwDBoJrEJAST/wAgdcAvAMGgmsQWiRP/AB/1wC8AwaAaxBaJG/9AH+WALwDBoANEVokb/0Af5YA4QMG3g0RWiRP/AB/1wDhAwbeaxCQEk/8gQDXADkEBt1rEJASb/2BAJYAOQQG3WsQWiRv/YEAlgBGCAbZaxBaJE/8gQDXAEYIBtlrEJASb/0AALwDOQQGqQ0RkBJv/QAA4QM5BAatDRFaJG/9AADhA0YIBsNrEFokb/0AALwDRggGpw0RkBJv/X8AlgA5BAbHDRGQEk/8fwDXADkEBsYNEVokT/x/ANcARggG/w0RWiRv/X8AlgBGCAb/DRGQEk/8f3/hAzkEBqVrEJAST/x/f7wDOQQGqmsQWiRP/H9/vANGCAarDRFaJE/8f3/hA0YIBtANEZASef8AgR8A4QMGgw0RkBKZAACB3f/hAwaEaxCQEpkAAIHd/7wDBoJrEJASef8AgR8AvAMGgmsQWiR5/wB/HwC8AwaAaxBaJJkAAH/d/7wDBoANEVokmQAAf93/4QMG3g0RWiR5/wB/HwDhAwbeaxCQEnn/gQAfADkEBt1rEJASmQCBAN3/OQQG3WsQWiSZAIEA3f9GCAbZaxBaJHn/gQAfAEYIBtlrEJASmQAAALwDOQQGqQ0RkBKZAAAA4QM5BAatDRFaJJkAAADhA0YIBsJrEFokmQAAALwDRggGpw0RkBKZAH8A3f85BAbIDRGQEnn/fwAfADkEBscNEVokef9/AB8ARggG8Q0RWiSZAH8A3f9GCAbxDRGQEnn/f3/hAzkEBqZrEJASef9/f7wDOQQGqmsQWiR5/39/vANGCAarDRFaJHn/f3/hA0YIBskNEZASowIAgWb/4QMGhA0RkBLDAwCBJf/hAwaEaxCQEsMDAIEl/7wDBoFrEJASowIAgWb/vAMGgmsQWiSjAgB/Zv+8AwaAaxBaJMMDAH8l/7wDBn4NEVokwwMAfyX/4QMG3g0RWiSjAgB/Zv/hAwbeaxCQEqMCgQBm/zkEBt1rEJASwwOBACX/OQQG2msQWiTDA4EAJf9GCAbWaxBaJKMCgQBm/0YIBtlrEJASwwMAALwDOQQGng0RkBLDAwAA4QM5BAaxDRFaJMMDAADhA0YIBtJrEFokwwMAALwDRggGmA0RkBLDA38AJf85BAbJDRGQEqMCfwBm/zkEBsgNEVokowJ/AGb/RggG8Q0RWiTDA38AJf9GCAb4DRGQEqMCf3/hAzkEBqZrEJASowJ/f7wDOQQGqmsQWiSjAn9/vANGCAarDRFaJKMCf3/hA0YIBsmV734SFwoAgbT9RPwPfJXvfhI3CwCBc/1E/A998+5+EjcLAIFz/R/8D4Hz7n4SFwoAgbT9H/wPgfPu4h0XCgB/tP0f/A/e8+7iHTcLAH9z/R/8D96V7+IdNwsAf3P9RPwPd5Xv4h0XCgB/tP1E/A958+5+EhcKgQC0/TUED8fz7n4SNwuBAHP9NQQPx/Pu4h03C4EAc/3NBg//8+7iHRcKgQC0/c0GD//z7n4SNwsAAB/8NQQPp5XvfhI3CwAARPw1BA+sle/iHTcLAABE/M0GD63z7uIdNwsAAB/8zQYPy5XvfhI3C38Ac/01BA/fle9+EhcKfwC0/TUED9qV7+IdFwp/ALT9zQYP0ZXv4h03C38Ac/3NBg/Vle9+EhcKf39E/DUED5/z7n4SFwp/fx/8NQQPq/Pu4h0XCn9/H/zNBg/Jle/iHRcKf39E/M0GD6CV734SQQ0Agfz8RPwPfZXvfhJhDgCBuvxE/A998+5+EmEOAIG6/B/8D4Hz7n4SQQ0Agfz8H/wPgfPu4h1BDQB//Pwf/A/e8+7iHWEOAH+6/B/8D96V7+IdYQ4Af7r8RPwPfJXv4h1BDQB//PxE/A988+5+EkENgQD8/DUED8fz7n4SYQ6BALr8NQQPx/Pu4h1hDoEAuvzNBg//8+7iHUENgQD8/M0GD//z7n4SYQ4AAB/8NQQPp5XvfhJhDgAARPw1BA+sle/iHWEOAABE/M0GD63z7uIdYQ4AAB/8zQYPy5XvfhJhDn8Auvw1BA/fle9+EkENfwD8/DUED9+V7+IdQQ1/APz8zQYP2JXv4h1hDn8AuvzNBg/Zle9+EkENf39E/DUED6jz7n4SQQ1/fx/8NQQPq/Pu4h1BDX9/H/zNBg/Fle/iHUENf39E/M0GD6qV734SaxAAgUT8RPwPfZXvfhKLEQCBAvxE/A998+5+EosRAIEC/B/8D4Hz7n4SaxAAgUT8H/wPgfPu4h1rEAB/RPwf/A/e8+7iHYsRAH8C/B/8D96V7+IdixEAfwL8RPwPfJXv4h1rEAB/RPxE/A988+5+EmsQgQBE/DUED8fz7n4SixGBAAL8NQQPx/Pu4h2LEYEAAvzNBg//8+7iHWsQgQBE/M0GD//z7n4SixEAAB/8NQQPp5XvfhKLEQAARPw1BA+sle/iHYsRAABE/M0GD63z7uIdixEAAB/8zQYPy5XvfhKLEX8AAvw1BA/fle9+EmsQfwBE/DUED9+V7+IdaxB/AET8zQYP2pXv4h2LEX8AAvzNBg/ale9+EmsQf39E/DUED6jz7n4SaxB/fx/8NQQPq/Pu4h1rEH9/H/zNBg/Fle/iHWsQf39E/M0GD66V734SlRMAgYv7RPwPfZXvfhK1FACBSvtE/A998+5+ErUUAIFK+x/8D4Hz7n4SlRMAgYv7H/wPgfPu4h2VEwB/i/sf/A/e8+7iHbUUAH9K+x/8D96V7+IdtRQAf0r7RPwPfJXv4h2VEwB/i/tE/A988+5+EpUTgQCL+zUED8fz7n4StRSBAEr7NQQPx/Pu4h21FIEASvvNBg//8+7iHZUTgQCL+80GD//z7n4StRQAAB/8NQQPp5XvfhK1FAAARPw1BA+sle/iHbUUAABE/M0GD63z7uIdtRQAAB/8zQYPxJXvfhK1FH8ASvs1BA/fle9+EpUTfwCL+zUED9+V7+IdlRN/AIv7zQYP2pXv4h21FH8ASvvNBg/ale9+EpUTf39E/DUED6jz7n4SlRN/fx/8NQQPq/Pu4h2VE39/H/zNBg/Fle/iHZUTf39E/M0GD66V734SvxYAgdP6RPwPfZXvfhLfFwCBkfpE/A998+5+Et8XAIGR+h/8D4Hz7n4SvxYAgdP6H/wPgfPu4h2/FgB/0/of/A/e8+7iHd8XAH+R+h/8D96V7+Id3xcAf5H6RPwPfJXv4h2/FgB/0/pE/A988+5+Er8WgQDT+jUED8fz7n4S3xeBAJH6NQQPx/Pu4h3fF4EAkfrNBg/38+7iHb8WgQDT+s0GD/fz7n4S3xcAAB/8NQQPp5XvfhLfFwAARPw1BA+sle/iHd8XAABE/M0GD63z7uId3xcAAB/8zQYPvJXvfhLfF38Akfo1BA/fle9+Er8WfwDT+jUED9+V7+IdvxZ/ANP6zQYP2pXv4h3fF38AkfrNBg/ale9+Er8Wf39E/DUED6jz7n4SvxZ/fx/8NQQPq/Pu4h2/Fn9/H/zNBg+2le/iHb8Wf39E/M0GD66V734S6RkAgRv6RPwPfZXvfhIJGwCB2flE/A998+5+EgkbAIHZ+R/8D4Hz7n4S6RkAgRv6H/wPgfPu4h3pGQB/G/of/A/e8+7iHQkbAH/Z+R/8D96V7+IdCRsAf9n5RPwPfJXv4h3pGQB/G/pE/A988+5+EukZgQAb+jUED8bz7n4SCRuBANn5NQQPw/Pu4h0JG4EA2fnNBg/38+7iHekZgQAb+s0GD/fz7n4SCRsAAB/8NQQPq5XvfhIJGwAARPw1BA+gle/iHQkbAABE/M0GD6Pz7uIdCRsAAB/8zQYPy5XvfhIJG38A2fk1BA/ale9+EukZfwAb+jUED96V7+Id6Rl/ABv6zQYP2JXv4h0JG38A2fnNBg/Vle9+EukZf39E/DUED6jz7n4S6Rl/fx/8NQQPq/Pu4h3pGX9/H/zNBg+2le/iHekZf39E/M0GD64NEX4SFwoAgbT94QMQgg0RfhI3CwCBc/3hAxCCaxB+EjcLAIFz/bwDEIJrEH4SFwoAgbT9vAMQgmsQ4h0XCgB/tP28AxB+axDiHTcLAH9z/bwDEHsNEeIdNwsAf3P94QMQ3g0R4h0XCgB/tP3hAxDeaxB+EhcKgQC0/TUEENZrEH4SNwuBAHP9NQQQ3GsQ4h03C4EAc/3NBhDVaxDiHRcKgQC0/c0GENJrEH4SNwsAALwDNQQQqQ0RfhI3CwAA4QM1BBCsDRHiHTcLAADhA80GEM9rEOIdNwsAALwDzQYQpw0RfhI3C38Ac/01BBDFDRF+EhcKfwC0/TUEEMUNEeIdFwp/ALT9zQYQ/w0R4h03C38Ac/3NBhD/DRF+EhcKf3/hAzUEEK1rEH4SFwp/f7wDNQQQnWsQ4h0XCn9/vAPNBhCgDRHiHRcKf3/hA80GENINEX4SQQ0Agfz84QMQgg0RfhJhDgCBuvzhAxCCaxB+EmEOAIG6/LwDEIJrEH4SQQ0Agfz8vAMQgmsQ4h1BDQB//Py8AxCAaxDiHWEOAH+6/LwDEIANEeIdYQ4Af7r84QMQ3g0R4h1BDQB//PzhAxDeaxB+EkENgQD8/DUEEN1rEH4SYQ6BALr8NQQQ3WsQ4h1hDoEAuvzNBhDZaxDiHUENgQD8/M0GENhrEH4SYQ4AALwDNQQQqQ0RfhJhDgAA4QM1BBCsDRHiHWEOAADhA80GEM9rEOIdYQ4AALwDzQYQpw0RfhJhDn8Auvw1BBDFDRF+EkENfwD8/DUEEMUNEeIdQQ1/APz8zQYQ/w0R4h1hDn8AuvzNBhD/DRF+EkENf3/hAzUEEKVrEH4SQQ1/f7wDNQQQqmsQ4h1BDX9/vAPNBhCqDRHiHUENf3/hA80GENANEX4SaxAAgUT84QMQgg0RfhKLEQCBAvzhAxCCaxB+EosRAIEC/LwDEIJrEH4SaxAAgUT8vAMQgmsQ4h1rEAB/RPy8AxCAaxDiHYsRAH8C/LwDEIANEeIdixEAfwL84QMQ3g0R4h1rEAB/RPzhAxDeaxB+EmsQgQBE/DUEEN1rEH4SixGBAAL8NQQQ3WsQ4h2LEYEAAvzNBhDZaxDiHWsQgQBE/M0GENlrEH4SixEAALwDNQQQqQ0RfhKLEQAA4QM1BBCsDRHiHYsRAADhA80GEM9rEOIdixEAALwDzQYQpw0RfhKLEX8AAvw1BBDFDRF+EmsQfwBE/DUEEMUNEeIdaxB/AET8zQYQ/w0R4h2LEX8AAvzNBhD/DRF+EmsQf3/hAzUEEKVrEH4SaxB/f7wDNQQQqmsQ4h1rEH9/vAPNBhCrDRHiHWsQf3/hA80GENANEX4SlRMAgYv74QMQgg0RfhK1FACBSvvhAxCCaxB+ErUUAIFK+7wDEIJrEH4SlRMAgYv7vAMQgmsQ4h2VEwB/i/u8AxCAaxDiHbUUAH9K+7wDEIANEeIdtRQAf0r74QMQ3g0R4h2VEwB/i/vhAxDeaxB+EpUTgQCL+zUEEN1rEH4StRSBAEr7NQQQ3WsQ4h21FIEASvvNBhDZaxDiHZUTgQCL+80GENlrEH4StRQAALwDNQQQqQ0RfhK1FAAA4QM1BBCsDRHiHbUUAADhA80GEMNrEOIdtRQAALwDzQYQpw0RfhK1FH8ASvs1BBDFDRF+EpUTfwCL+zUEEMUNEeIdlRN/AIv7zQYQ/w0R4h21FH8ASvvNBhD/DRF+EpUTf3/hAzUEEKVrEH4SlRN/f7wDNQQQqmsQ4h2VE39/vAPNBhCrDRHiHZUTf3/hA80GENANEX4SvxYAgdP64QMQgg0RfhLfFwCBkfrhAxCCaxB+Et8XAIGR+rwDEIJrEH4SvxYAgdP6vAMQgmsQ4h2/FgB/0/q8AxCAaxDiHd8XAH+R+rwDEIANEeId3xcAf5H64QMQ3g0R4h2/FgB/0/rhAxDeaxB+Er8WgQDT+jUEEN1rEH4S3xeBAJH6NQQQ3WsQ4h3fF4EAkfrNBhDZaxDiHb8WgQDT+s0GENlrEH4S3xcAALwDNQQQqQ0RfhLfFwAA4QM1BBCsDRHiHd8XAADhA80GEMJrEOId3xcAALwDzQYQpw0RfhLfF38Akfo1BBDFDRF+Er8WfwDT+jUEEMUNEeIdvxZ/ANP6zQYQ8Q0R4h3fF38AkfrNBhDxDRF+Er8Wf3/hAzUEEKVrEH4SvxZ/f7wDNQQQqmsQ4h2/Fn9/vAPNBhCrDRHiHb8Wf3/hA80GEMkNEX4S6RkAgRv64QMQgg0RfhIJGwCB2fnhAxCCaxB+EgkbAIHZ+bwDEIFrEH4S6RkAgRv6vAMQgmsQ4h3pGQB/G/q8AxCAaxDiHQkbAH/Z+bwDEH4NEeIdCRsAf9n54QMQ3g0R4h3pGQB/G/rhAxDeaxB+EukZgQAb+jUEEN1rEH4SCRuBANn5NQQQ2msQ4h0JG4EA2fnNBhDWaxDiHekZgQAb+s0GENlrEH4SCRsAALwDNQQQng0RfhIJGwAA4QM1BBCxDRHiHQkbAADhA80GENJrEOIdCRsAALwDzQYQmA0RfhIJG38A2fk1BBDFDRF+EukZfwAb+jUEEMQNEeId6Rl/ABv6zQYQ8Q0R4h0JG38A2fnNBhD4DRF+EukZf3/hAzUEEKVrEH4S6Rl/f7wDNQQQqmsQ4h3pGX9/vAPNBhCrDRHiHekZf3/hA80GEMm572gT2MGcnEz8agQGdrnvHBP4wZycTPxSBAaMe+8qEwbCnJw+/FIEBltt72gT+MGcnDP8agQGdrnv/BJEwsqcDA5M/Aawbe8cE0TCypwMDjP8Bld77yoTBsLKnBoOM/wGWbnvHBP4wcqcJQ5M/AalTe9oE0TCnMoMDmoEBnFt72gT+MGcyiUOagQGcnvvKhMGwpzKJQ5cBAZYbe8cE0TCnMoMDlIEBle572gTpNfl5Uz8agQGv23vaBOE1+XlM/xqBAa/e+8qE3bX5eUz/FwEBrq57xwThNfl5Uz8UgQGuk3vaBM417flSAlqBAbIbe8cEzjXt+VICVIEBr977yoTdte35TkJUgQGwW3vaBOE17flLwlqBAbKue/8EjjX5bdICUz8Bpq57xwThNflty8JTPwGo3vvKhN21+W3Lwk+/Aajbe8cEzjX5bdICTP8BqH7/mgTONdJ5UgJagQGxNv+aBOE10nlLwlqBAbFzf4qE3bXSeUvCVwEBsDb/hwTONdJ5UgJUgQGv4/+aBOk1xvlrP9qBAbAj/4cE4TXG+Ws/1IEBrvN/ioTdtcb5br/UgQGwNv+aBOE1xvlxf9qBAbGj/78EjjXG7dICaz/Bpzb/hwTONcbt0gJxf8Gos3+KhN21xu3OQnF/wakj/4cE4TXG7cvCaz/BqKP/mgT2MFknKz/agQGkNv+aBP4wWScxf9qBAaRzf4qEwbCZJzF/1wEBtuP/hwT+MFknKz/UgQG3fv+aBNEwmTKDA5qBAaZ2/4cE0TCZMoMDlIEBtTN/ioTBsJkyhoOUgQG0tv+aBP4wWTKJQ5qBAaaj/78EkTCNpwMDqz/Bv+P/hwT+ME2nCUOrP8G/83+KhMGwjacJQ66/wb/2/4cE0TCNpwMDsX/Bv+576Qf2MGcZEz8MwcG/23vpB/4wZxkM/wzBwb/e+/iHwbCnGQz/EEHBv+57/Af+MGcZEz8TAcG/03vpB9Ewpw2DA4zBwb/be/wH0TCnDYMDkwHBv977+IfBsKcNhoOTAcG/23vpB/4wZw2JQ4zBwb/ue8QIETCymQMDkz8Bv+57/Af+MHKZCUOTPwG/3vv4h8GwspkJQ4+/Ab/be/wH0TCymQMDjP8Bv9N76QfONe3G0gJMwcG/23vpB+E17cbLwkzBwb/e+/iH3bXtxsvCUEHBv9t7/AfONe3G0gJTAcG/7nvpB+k1+UbTPwzBwb2ue/wH4TX5RtM/EwHBvd77+IfdtflGz78TAcG923vpB+E1+UbM/wzBwb3ue8QIDjX5UlICUz8Bv9t7/AfONflSUgJM/wG/3vv4h921+VJOQkz/Ab/ue/wH4TX5UkvCUz8Bv+P/qQfpNcbG6z/MwcG9dv+pB+E1xsbxf8zBwb6zf7iH3bXGxvF/0EHBvqP/vAfhNcbG6z/TAcG+Pv+pB8410kbSAkzBwbt2/7wHzjXSRtICUwHBvfN/uIfdtdJGzkJTAcG99v+pB+E10kbLwkzBwbyj/4QIDjXG0lICaz/BvyP/vAfhNcbSS8JrP8G/M3+4h921xtJLwm6/wb72/7wHzjXG0lICcX/BvuP/qQf2MFkZKz/MwcG/4/+8B/4wWRkrP9MBwb/zf7iHwbCZGS6/0wHBv3b/qQf+MFkZMX/MwcG/4/+ECBEwjZkDA6s/wb/2/7wH0TCNmQMDsX/BvvN/uIfBsI2ZBoOxf8G/4/+8B/4wTZkJQ6s/wb/+/6kH0TCZDYMDjMHBvLb/qQf+MFkNiUOMwcG9M3+4h8GwmQ2JQ5BBwb12/7wH0TCZDYMDkwHBvW572gT2MFagUz8agQGc4/+aBPYwVqBrP9qBAaJj/4cE/jBWoGs/1IEBt+57xwT+MFagUz8UgQGpbnvHBP4wSWBJQ5M/Aa7j/4cE/jBJYElDqz/Bv+P/vwSRMIlgQwOrP8G/7nv/BJEwiWBDA5M/AbDj/78EjjXJaZICaz/Bp2P/vwSRMIlpgwOrP8G/9v+HBNEwiWmDA7F/wb/2/4cEzjXJaZICcX/BqTb/hwTONda20gJUgQGyNv+HBNEwlrbDA5SBAbU+/5oE0TCWtsMDmoEBo77/mgTONda20gJagQGxrnv/BI41wCmSAlM/Aabj/78EjjXAKZICaz/BpiP/hwThNcApi8JrP8GnbnvHBOE1wCmLwlM/Aahue8cE4TXANtM/FIEBq6P/hwThNcA26z/UgQGr4/+aBOk1wDbrP9qBAa3ue9oE6TXANtM/GoEBrO57/wSRMLbpgwOTPwGrbnv/BI419umSAlM/Aabbe8cEzjX26ZICTP8Bp1t7xwTRMLbpgwOM/wGVm3vHBNEwqbbDA5SBAZXbe8cEzjXpttICVIEBr1N72gTONem20gJagQGwk3vaBNEwqbbDA5qBAZwue8QIETCJX8MDkz8Bv+P/hAgRMIlfwwOrP8G/4/+8B/4wSV/JQ6s/wb/ue/wH/jBJX8lDkz8Bv+57/Af+MFaf0z8TAcG/4/+8B/4wVp/rP9MBwb/j/6kH9jBWn+s/zMHBv+576Qf2MFaf0z8MwcG/03vpB9EwqYlDA4zBwb/Te+kHzjXpiVICTMHBv9t7/AfONemJUgJTAcG/23v8B9EwqYlDA5MBwb/be/wH0TC21oMDjP8Bv9t7/AfONfbWkgJM/wG/7nvECA419taSAlM/Ab/ue8QIETC21oMDkz8Bv+576QfpNcAJUz8MwcG+I/+pB+k1wAlrP8zBwb0j/7wH4TXACWs/0wHBve57/AfhNcAJUz8TAcG+Lnv8B+E1wBaLwlM/Ab/j/7wH4TXAFovCaz/Bv+P/hAgONcAWkgJrP8G/7nvECA41wBaSAlM/Ab/+/6kHzjXWiVICTMHBuv7/qQfRMJaJQwOMwcG89v+8B9EwlolDA5MBwb12/7wHzjXWiVICUwHBvTb/vAfONclWkgJxf8G+9v+8B9EwiVaDA7F/wb7j/4QIETCJVoMDqz/Bv+P/hAgONclWkgJrP8G+03vaBNEwoElDA5qBAZ3Te+kH0TCgSUMDjMHBv9t76Qf+MGBJSUOMwcG/23vaBP4wYElJQ5qBAZ5be9oE/jBgVoz/GoEBoNt76Qf+MGBWjP8MwcG/7nvpB/YwYFaTPwzBwb/ue9oE9jBgVpM/GoEBoO572gTpNfbAEz8agQGx7nvpB+k19sATPwzBwbvbe+kH4TX2wAz/DMHBvht72gThNfbADP8agQG023vaBOE16YALwlqBAbgbe+kH4TXpgAvCTMHBv9N76QfONemAEgJMwcG/03vaBM416YASAlqBAbd+/5oEzjXWgBICWoEBtf7/qQfONdaAEgJMwcG79v+pB+E11oALwkzBwbz2/5oE4TXWgAvCWoEBtnb/mgThNclAMX/agQG0dv+pB+E1yUAxf8zBwbyj/6kH6TXJQCs/zMHBuqP/mgTpNclAKz/agQGyo/+aBPYwX+mrP9qBAayj/6kH9jBf6as/zMHBvzb/qQf+MF/psX/MwcG+9v+aBP4wX+mxf9qBAaz2/5oE/jBfyUlDmoEBqzb/qQf+MF/JSUOMwcG8Pv+pB9Ewn8lDA4zBwbv+/5oE0TCfyUMDmoEBqyP/mgT2MF/f6z/agQGsrnvaBPYwX9/TPxqBAaCue+kH9jBf39M/DMHBv+P/qQf2MF/f6z/MwcG/4/+/BJEwgCBDA6s/wb/j/78EjjXAIFICaz/BpO57/wSONcAgUgJTPwGkbnv/BJEwgCBDA5M/AbNTe9oE0TCgQAMDmoEBndN72gTONeBAEgJagQG3U3vpB8414EASAkzBwb/Te+kH0TCgQAMDjMHBv+572gTpNcAAEz8agQGwY/+aBOk1wAArP9qBAbDj/6kH6TXAACs/zMHBu6576QfpNcAAEz8MwcG8vv+aBM4138ASAlqBAbW+/5oE0TCfwAMDmoEBq/7/qQfRMJ/AAwOMwcG7vv+pB84138ASAkzBwbpue8QIETCAH8MDkz8Bv+57xAgONcAf0gJTPwG/4/+ECA41wB/SAms/wb/j/4QIETCAH8MDqz/Bv9xAWgT2MGcnFQAagQPk3EBHBP4wZycVABSBA/ZMwEqEwbCnJxGAFIED9QlAWgT+MGcnDsAagQPk3EB/BJEwsqcDA5UAA//JQEcE0TCypwMDjsAD/8zASoTBsLKnBoOOwAP/3EBHBP4wcqcJQ5UAA//BQFoE0TCnMoMDmoED5UlAWgT+MGcyiUOagQPmDMBKhMGwpzKJQ5cBA/QJQEcE0TCnMoMDlIED9JxAWgTpNfl5VQAagQPwCUBaBOE1+XlOwBqBA/CMwEqE3bX5eU7AFwED71xARwThNfl5VQAUgQPuwUBaBM417flSAlqBA/JJQEcEzjXt+VICVIED78zASoTdte35TkJUgQPwiUBaBOE17flLwlqBA/KcQH8EjjX5bdICVQAD6FxARwThNflty8JVAAPpzMBKhN21+W3LwlGAA+pJQEcEzjX5bdICTsAD6ezEGgTONdJ5UgJagQPypMQaBOE10nlLwlqBA/KhRAqE3bXSeUvCVwED8GTEBwTONdJ5UgJUgQPv0cQaBOk1xvltANqBA+9RxAcE4TXG+W0A1IED7qFECoTdtcb5cIDUgQPvpMQaBOE1xvlzQNqBA/CRxD8EjjXG7dICbQDD5eTEBwTONcbt0gJzQMPmoUQKhN21xu3OQnNAw+cRxAcE4TXG7cvCbQDD5tHEGgT2MFknLQDagQPdpMQaBP4wWSczQNqBA94hRAqEwbCZJzNA1wED1xHEBwT+MFknLQDUgQPlbMQaBNEwmTKDA5qBA9zkxAcE0TCZMoMDlIED1eFECoTBsJkyhoOUgQPV5MQaBP4wWTKJQ5qBA9zRxD8EkTCNpwMDrQDD7NHEBwT+ME2nCUOtAMPrIUQKhMGwjacJQ7CAw9YkxAcE0TCNpwMDs0DD1ZxAaQf2MGcZFQAMwcP+yUBpB/4wZxkOwAzBw/7MwHiHwbCnGQ7AEEHD/9xAfAf+MGcZFQATAcP/AUBpB9Ewpw2DA4zBw/1JQHwH0TCnDYMDkwHD/YzAeIfBsKcNhoOTAcP+CUBpB/4wZw2JQ4zBw/3cQEQIETCymQMDlQAD/9xAfAf+MHKZCUOVAAP/zMB4h8GwspkJQ5GAA//JQHwH0TCymQMDjsAD/8FAaQfONe3G0gJMwcP8SUBpB+E17cbLwkzBw/xMwHiH3bXtxsvCUEHD/UlAfAfONe3G0gJTAcP9XEBpB+k1+UbVAAzBw/0cQHwH4TX5RtUAEwHD/YzAeIfdtflG0YATAcP9iUBpB+E1+UbOwAzBw/2cQEQIDjX5UlICVQAD/4lAfAfONflSUgJOwAP/TMB4h921+VJOQk7AA/9cQHwH4TX5UkvCVQAD/5HEKQfpNcbG7QDMwcP9ZMQpB+E1xsbzQMzBw/6hRDiH3bXGxvNA0EHD/pHEPAfhNcbG7QDTAcP+LMQpB8410kbSAkzBw//kxDwHzjXSRtICUwHD/+FEOIfdtdJGzkJTAcP/5MQpB+E10kbLwkzBw//RxAQIDjXG0lICbQDD/9HEPAfhNcbSS8JtAMP/4UQ4h921xtJLwnCAw//kxDwHzjXG0lICc0DD/9HEKQf2MFkZLQDMwcP/0cQ8B/4wWRktANMBw//hRDiHwbCZGTCA0wHD/+TEKQf+MFkZM0DMwcP/0cQECBEwjZkDA60Aw//kxDwH0TCNmQMDs0DD/+FEOIfBsI2ZBoOzQMP/0cQ8B/4wTZkJQ60Aw//sxCkH0TCZDYMDjMHD/+TEKQf+MFkNiUOMwcP/4UQ4h8GwmQ2JQ5BBw//kxDwH0TCZDYMDkwHD/9xAWgT2MFagVQAagQPiUcQaBPYwVqBtANqBA91RxAcE/jBWoG0A1IED6NxARwT+MFagVQAUgQP33EBHBP4wSWBJQ5UAA//RxAcE/jBJYElDrQDD8BHEPwSRMIlgQwOtAMPyHEB/BJEwiWBDA5UAA//RxD8EjjXJaZICbQDD5JHEPwSRMIlpgwOtAMPs5MQHBNEwiWmDA7NAw9WkxAcEzjXJaZICc0DD5uTEBwTONda20gJUgQPw5MQHBNEwlrbDA5SBA9ZsxBoE0TCWtsMDmoED3ezEGgTONda20gJagQPynEB/BI41wCmSAlUAA+aRxD8EjjXAKZICbQDD5hHEBwThNcApi8JtAMPnXEBHBOE1wCmLwlUAA+gcQEcE4TXANtUAFIED69HEBwThNcA27QDUgQPsUcQaBOk1wDbtANqBA+4cQFoE6TXANtUAGoED7RxAfwSRMLbpgwOVAAP+nEB/BI419umSAlUAA+cJQEcEzjX26ZICTsAD6MlARwTRMLbpgwOOwAP+CUBHBNEwqbbDA5SBA/WJQEcEzjXpttICVIED8AFAWgTONem20gJagQPxwUBaBNEwqbbDA5qBA+RcQEQIETCJX8MDlQAD/9HEBAgRMIlfwwOtAMP/0cQ8B/4wSV/JQ60Aw//cQHwH/jBJX8lDlQAD/9xAfAf+MFaf1QATAcP/0cQ8B/4wVp/tANMBw//RxCkH9jBWn+0AzMHD/9xAaQf2MFaf1QAMwcP/wUBpB9EwqYlDA4zBw/xBQGkHzjXpiVICTMHD+8lAfAfONemJUgJTAcP8iUB8B9EwqYlDA5MBw/yJQHwH0TC21oMDjsAD/0lAfAfONfbWkgJOwAP/3EBECA419taSAlUAA//cQEQIETC21oMDlQAD/5xAaQfpNcAJVQAMwcP+EcQpB+k1wAltAMzBw/2RxDwH4TXACW0A0wHD/hxAfAfhNcAJVQATAcP+HEB8B+E1wBaLwlUAA//RxDwH4TXAFovCbQDD/9HEBAgONcAWkgJtAMP/3EBECA41wBaSAlUAA//sxCkHzjXWiVICTMHD/+zEKQfRMJaJQwOMwcP/5MQ8B9EwlolDA5MBw//kxDwHzjXWiVICUwHD/+TEPAfONclWkgJzQMP/5MQ8B9EwiVaDA7NAw//RxAQIETCJVoMDrQDD/9HEBAgONclWkgJtAMP/wUBaBNEwoHbDA5qBA+pBQGkH0TCgdsMDjMHD/MlAaQf+MGB2yUOMwcP+CUBaBP4wYHbJQ5qBA+wJQFoE/jBgVo7AGoED68lAaQf+MGBWjsAMwcP+HEBpB/YwYFaVAAzBw/2cQFoE9jBgVpUAGoED69xAWgTpNfbAFQAagQPx3EBpB+k19sAVAAzBw/tJQGkH4TX2wA7ADMHD/YlAWgThNfbADsAagQP0CUBaBOE16YALwlqBA/cJQGkH4TXpgAvCTMHD/IFAaQfONemAEgJMwcP7QUBaBM416YASAlqBA/SsxBoEzjXWgBICWoED9mzEKQfONdaAEgJMwcP/pMQpB+E11oALwkzBw/+kxBoE4TXWgAvCWoED9qTEGgThNclAM0DagQP0ZMQpB+E1yUAzQMzBw/3RxCkH6TXJQC0AzMHD+5HEGgTpNclALQDagQPyEcQaBPYwX9atANqBA+ARxCkH9jBf1q0AzMHD/+TEKQf+MF/Ws0DMwcP/5MQaBP4wX9azQNqBA+CkxBoE/jBfyUlDmoED3uTEKQf+MF/JSUOMwcP/7MQpB9Ewn8lDA4zBw//sxBoE0TCfyUMDmoED3lHEGgT2MF/f7QDagQPgHEBaBPYwX9/VABqBA+ycQGkH9jBf39UADMHD/tHEKQf2MF/f7QDMwcP/0cQ/BJEwgCBDA60Aw/ORxD8EjjXAIFICbQDD5NxAfwSONcAgUgJVAAPlXEB/BJEwgCBDA5UAA//BQFoE0TCgQAMDmoED68FAWgTONeBAEgJagQP1AUBpB8414EASAkzBw/qBQGkH0TCgQAMDjMHD+5xAWgTpNcAAFQAagQPwEcQaBOk1wAAtANqBA/DRxCkH6TXAAC0AzMHD/BxAaQfpNcAAFQAMwcP77MQaBM4138ASAlqBA/isxBoE0TCfwAMDmoED36zEKQfRMJ/AAwOMwcP/7MQpB84138ASAkzBw//cQEQIETCAH8MDlQAD/9xARAgONcAf0gJVAAP/0cQECA41wB/SAm0Aw//RxAQIETCAH8MDrQDD/+5734SHtmcnEz8NQQQoLnvMhI+2ZycTPwdBBCLe+9AEkzZnJw+/B0EEI9t734SPtmcnDP8NQQQn7nvEhKK2cqcwQhM/BBgbe8yEorZypzBCDP8EHB770ASTNnKnM8IM/wQcLnvMhI+2cqc2QhM/BBvTe9+EorZnMrBCDUEEJ9t734SPtmcytkINQQQoHvvQBJM2ZzK2QgnBBCObe8yEorZnMrBCB0EEI25734S6u7l5Uz8NQQQrm3vfhLK7uXlM/w1BBCse+9AErzu5eUz/CcEEKW57zISyu7l5Uz8HQQQok3vfhJ+7rfl/AM1BBC0be8yEn7ut+X8Ax0EEJ9770ASvO635e4DHQQQpG3vfhLK7rfl4wM1BBC2ue8SEn7u5bf8A0z8EHm57zISyu7lt+MDTPwQgXvvQBK87uW34wM+/BCFbe8yEn7u5bf8AzP8EID7/n4Sfu5J5fwDNQQQtNv+fhLK7knl4wM1BBC0zf5AErzuSeXjAycEEKzb/jISfu5J5fwDHQQQqo/+fhLq7hvlrP81BBCtj/4yEsruG+Ws/x0EEKHN/kASvO4b5br/HQQQptv+fhLK7hvlxf81BBCxj/4SEn7uG7f8A6z/EHbb/jISfu4bt/wDxf8Qf83+QBK87hu37gPF/xCDj/4yEsruG7fjA6z/EICP/n4SHtlknKz/NQQQsdv+fhI+2WScxf81BBCxzf5AEkzZZJzF/ycEEKOP/jISPtlknKz/HQQQnvv+fhKK2WTKwQg1BBCs2/4yEorZZMrBCB0EEJ3N/kASTNlkys8IHQQQotv+fhI+2WTK2Qg1BBCvj/4SEorZNpzBCKz/EF+P/jISPtk2nNkIrP8QbM3+QBJM2Tac2Qi6/xBx2/4yEorZNpzBCMX/EGy577oeHtmcZEz8/gYQ323vuh4+2ZxkM/z+BhDne+/4HkzZnGQz/AwHEOy57wYfPtmcZEz8FwcQ603vuh6K2Zw2wQj+BhD+be8GH4rZnDbBCBcHEP977/geTNmcNs8IFwcQ/23vuh4+2Zw22Qj+BhD+ue8mH4rZymTBCEz8EP+57wYfPtnKZNkITPwQ+nvv+B5M2cpk2Qg+/BD6be8GH4rZymTBCDP8EPtN77oefu63G/wD/gYQ/W3vuh7K7rcb4wP+BhD8e+/4HrzutxvjAwwHEPxt7wYffu63G/wDFwcQ/Lnvuh7q7uUbTPz+BhDYue8GH8ru5RtM/BcHENt77/gevO7lGz78FwcQ3m3vuh7K7uUbM/z+BhDeue8mH37u5Un8A0z8EPRt7wYffu7lSfwDM/wQ9Hvv+B687uVJ7gMz/BDyue8GH8ru5UnjA0z8EPGP/roe6u4bG6z//gYQ1tv+uh7K7hsbxf/+BhDezf74HrzuGxvF/wwHEN+P/gYfyu4bG6z/FwcQ2fv+uh5+7kkb/AP+BhDk2/4GH37uSRv8AxcHEO7N/vgevO5JG+4DFwcQ7dv+uh7K7kkb4wP+BhDoj/4mH37uG0n8A6z/EO+P/gYfyu4bSeMDrP8Q683++B687htJ4wO6/xDq2/4GH37uG0n8A8X/EO6P/roeHtlkZKz//gYQ3o/+Bh8+2WRkrP8XBxDlzf74HkzZZGS6/xcHEObb/roePtlkZMX//gYQ6I/+Jh+K2TZkwQis/xD/2/4GH4rZNmTBCMX/EPrN/vgeTNk2ZM8Ixf8Q+Y/+Bh8+2TZk2Qis/xD5+/66HorZZDbBCP4GEPDb/roePtlkNtkI/gYQ8M3++B5M2WQ22QgMBxDx2/4GH4rZZDbBCBcHEPK5734SHtlagUz8NQQQoI/+fhIe2VqBrP81BBCpj/4yEj7ZWoGs/x0EEJG57zISPtlagUz8HQQQkLnvMhI+2SWB2QhM/BBnj/4yEj7ZJYHZCKz/EGeP/hISitklgcEIrP8QXbnvEhKK2SWBwQhM/BBdj/4SEn7uJab8A6z/EHKP/hISitklpsEIrP8QVdv+MhKK2SWmwQjF/xBi2/4yEn7uJab8A8X/EH3b/jISfu5a2/wDHQQQsNv+MhKK2VrbwQgdBBCU+/5+EorZWtvBCDUEEKv7/n4Sfu5a2/wDNQQQsrnvEhJ+7gCm/ANM/BBxj/4SEn7uAKb8A6z/EHeP/jISyu4ApuMDrP8Qf7nvMhLK7gCm4wNM/BB5ue8yEsruANtM/B0EEJqP/jISyu4A26z/HQQQm4/+fhLq7gDbrP81BBCiue9+EuruANtM/DUEEKS57xISitnbpsEITPwQWrnvEhJ+7tum/ANM/BBvbe8yEn7u26b8AzP8EHZt7zISitnbpsEIM/wQZm3vMhKK2abbwQgdBBCJbe8yEn7uptv8Ax0EEJtN734Sfu6m2/wDNQQQrk3vfhKK2abbwQg1BBCbue8mH4rZJX/BCEz8EPuP/iYfitklf8EIrP8Q94/+Bh8+2SV/2Qis/xD1ue8GHz7ZJX/ZCEz8EPq57wYfPtlaf0z8FwcQ5I/+Bh8+2Vp/rP8XBxDij/66Hh7ZWn+s//4GENq577oeHtlaf0z8/gYQ3E3vuh6K2aYlwQj+BhD/Te+6Hn7upiX8A/4GEP9t7wYffu6mJfwDFwcQ/23vBh+K2aYlwQgXBxD/be8GH4rZ21rBCDP8EP9t7wYffu7bWvwDM/wQ+rnvJh9+7tta/ANM/BD5ue8mH4rZ21rBCEz8EP+577oe6u4AJUz8/gYQ0Y/+uh7q7gAlrP/+BhDUj/4GH8ruACWs/xcHENi57wYfyu4AJUz8FwcQ1LnvBh/K7gBa4wNM/BDsj/4GH8ruAFrjA6z/EOWP/iYffu4AWvwDrP8Q6rnvJh9+7gBa/ANM/BDw+/66Hn7uWiX8A/4GEOj7/roeitlaJcEI/gYQ79v+Bh+K2VolwQgXBxDy2/4GH37uWiX8AxcHEPHb/gYffu4lWvwDxf8Q9Nv+Bh+K2SVawQjF/xD7j/4mH4rZJVrBCKz/EP+P/iYffu4lWvwDrP8Q9E3vfhKK2YElwQg1BBC7Te+6HorZgSXBCP4GEP9t77oePtmBJdkI/gYQ/m3vfhI+2YEl2Qg1BBC6be9+Ej7ZgVoz/DUEELNt77oePtmBWjP8/gYQ6rnvuh4e2YFaTPz+BhDhue9+Eh7ZgVpM/DUEEK+5734S6u7bAEz8NQQQurnvuh7q7tsATPz+BhDYbe+6Hsru2wAz/P4GEOht734Syu7bADP8NQQQv23vfhLK7qYA4wM1BBDFbe+6HsrupgDjA/4GEP9N77oefu6mAPwD/gYQ/03vfhJ+7qYA/AM1BBDD+/5+En7uWgD8AzUEEMj7/roefu5aAPwD/gYQ5dv+uh7K7loA4wP+BhDo2/5+EsruWgDjAzUEEMrb/n4Syu4lAMX/NQQQwdv+uh7K7iUAxf/+BhDej/66HuruJQCs//4GENKP/n4S6u4lAKz/NQQQu4/+fhIe2X+mrP81BBC9j/66Hh7Zf6as//4GENvb/roePtl/psX//gYQ3Nv+fhI+2X+mxf81BBC82/5+Ej7ZfyXZCDUEEL7b/roePtl/JdkI/gYQ7fv+uh6K2X8lwQj+BhDr+/5+EorZfyXBCDUEEL6P/n4SHtl/f6z/NQQQurnvfhIe2X9/TPw1BBCuue+6Hh7Zf39M/P4GENWP/roeHtl/f6z//gYQ1I/+EhKK2QCBwQis/xBUj/4SEn7uAIH8A6z/EGu57xISfu4AgfwDTPwQa7nvEhKK2QCBwQhM/BBUTe9+EorZgQDBCDUEELtN734Sfu6BAPwDNQQQxE3vuh5+7oEA/AP+BhD/Te+6HorZgQDBCP4GEP+5734S6u4AAEz8NQQQto/+fhLq7gAArP81BBC2j/66HuruAACs//4GENG577oe6u4AAEz8/gYQ0/v+fhJ+7n8A/AM1BBDJ+/5+EorZfwDBCDUEEL37/roeitl/AMEI/gYQ6vv+uh5+7n8A/AP+BhDnue8mH4rZAH/BCEz8EP+57yYffu4Af/wDTPwQ+I/+Jh9+7gB//AOs/xD1j/4mH4rZAH/BCKz/EP9xAX4SHtmcnFQANQQIpnEBMhI+2ZycVAAdBAiSMwFAEkzZnJxGAB0ECJYlAX4SPtmcnDsANQQIpnEBEhKK2cqcwQhUAAhgJQEyEorZypzBCDsACHAzAUASTNnKnM8IOwAIdnEBMhI+2cqc2QhUAAhvBQF+EorZnMrBCDUECKYlAX4SPtmcytkINQQIrjMBQBJM2ZzK2QgnBAigJQEyEorZnMrBCB0ECJlxAX4S6u7l5VQANQQIryUBfhLK7uXlOwA1BAixMwFAErzu5eU7ACcECKdxATISyu7l5VQAHQQIpQUBfhJ+7rfl/AM1BAixJQEyEn7ut+X8Ax0ECKUzAUASvO635e4DHQQIqCUBfhLK7rfl4wM1BAiycQESEn7u5bf8A1QACHdxATISyu7lt+MDVAAIgjMBQBK87uW34wNGAAiGJQEyEn7u5bf8AzsACIKzEH4Sfu5J5fwDNQQItpMQfhLK7knl4wM1BAi3hRBAErzuSeXjAycECKaTEDISfu5J5fwDHQQIpUcQfhLq7hvltAM1BAivRxAyEsruG+W0Ax0ECJmFEEASvO4b5cIDHQQInpMQfhLK7hvlzQM1BAixRxASEn7uG7f8A7QDCHOTEDISfu4bt/wDzQMIfIUQQBK87hu37gPNAwh/RxAyEsruG7fjA7QDCH1HEH4SHtlknLQDNQQIqJMQfhI+2WSczQM1BAinhRBAEkzZZJzNAycECJlHEDISPtlknLQDHQQImbMQfhKK2WTKwQg1BAihkxAyEorZZMrBCB0ECI6FEEASTNlkys8IHQQIkZMQfhI+2WTK2Qg1BAijRxASEorZNpzBCLQDCF9HEDISPtk2nNkItAMIbIUQQBJM2Tac2QjCAwhtkxAyEorZNpzBCM0DCGxxAboeHtmcZFQA/gYI2yUBuh4+2ZxkOwD+BgjdMwH4HkzZnGQ7AAwHCOdxAQYfPtmcZFQAFwcI5wUBuh6K2Zw2wQj+BgjuJQEGH4rZnDbBCBcHCPIzAfgeTNmcNs8IFwcI8yUBuh4+2Zw22Qj+BgjwcQEmH4rZymTBCFQACP1xAQYfPtnKZNkIVAAI9zMB+B5M2cpk2QhGAAj3JQEGH4rZymTBCDsACPgFAboefu63G/wD/gYI6iUBuh7K7rcb4wP+BgjoMwH4HrzutxvjAwwHCOwlAQYffu63G/wDFwcI73EBuh7q7uUbVAD+BgjScQEGH8ru5RtUABcHCNYzAfgevO7lG0YAFwcI2CUBuh7K7uUbOwD+BgjXcQEmH37u5Un8A1QACPElAQYffu7lSfwDOwAI8TMB+B687uVJ7gM7AAjucQEGH8ru5UnjA1QACO5HELoe6u4bG7QD/gYI3JMQuh7K7hsbzQP+BgjkhRD4HrzuGxvNAwwHCOVHEAYfyu4bG7QDFwcI37MQuh5+7kkb/AP+Bgj7kxAGH37uSRv8AxcHCPqFEPgevO5JG+4DFwcI+pMQuh7K7kkb4wP+Bgj6RxAmH37uG0n8A7QDCPRHEAYfyu4bSeMDtAMI8IUQ+B687htJ4wPCAwjxkxAGH37uG0n8A80DCPRHELoeHtlkZLQD/gYI4EcQBh8+2WRktAMXBwjnhRD4HkzZZGTCAxcHCOmTELoePtlkZM0D/gYI7EcQJh+K2TZkwQi0Awj/kxAGH4rZNmTBCM0DCP+FEPgeTNk2ZM8IzQMI+kcQBh8+2TZk2Qi0Awj6sxC6HorZZDbBCP4GCP+TELoePtlkNtkI/gYI/4UQ+B5M2WQ22QgMBwj/kxAGH4rZZDbBCBcHCP9xAX4SHtlagVQANQQIqkcQfhIe2VqBtAM1BAioRxAyEj7ZWoG0Ax0ECJNxATISPtlagVQAHQQIkHEBMhI+2SWB2QhUAAhnRxAyEj7ZJYHZCLQDCGdHEBISitklgcEItAMIXXEBEhKK2SWBwQhUAAhdRxASEn7uJab8A7QDCHJHEBISitklpsEItAMIVZMQMhKK2SWmwQjNAwhikxAyEn7uJab8A80DCHeTEDISfu5a2/wDHQQIm5MQMhKK2VrbwQgdBAiMsxB+EorZWtvBCDUECJmzEH4Sfu5a2/wDNQQIrnEBEhJ+7gCm/ANUAAh0RxASEn7uAKb8A7QDCHRHEDISyu4ApuMDtAMIe3EBMhLK7gCm4wNUAAh7cQEyEsruANtUAB0ECJhHEDISyu4A27QDHQQIlUcQfhLq7gDbtAM1BAikcQF+EuruANtUADUECKNxARISitnbpsEIVAAIXXEBEhJ+7tum/ANUAAh4JQEyEn7u26b8AzsACH8lATISitnbpsEIOwAIaSUBMhKK2abbwQgdBAiYJQEyEn7uptv8Ax0ECKcFAX4Sfu6m2/wDNQQIsQUBfhKK2abbwQg1BAimcQEmH4rZJX/BCFQACPlHECYfitklf8EItAMI90cQBh8+2SV/2Qi0Awj1cQEGHz7ZJX/ZCFQACPhxAQYfPtlaf1QAFwcI40cQBh8+2Vp/tAMXBwjlRxC6Hh7ZWn+0A/4GCN1xAboeHtlaf1QA/gYI3AUBuh6K2aYlwQj+BgjvBQG6Hn7upiX8A/4GCOwlAQYffu6mJfwDFwcI7yUBBh+K2aYlwQgXBwjxJQEGH4rZ21rBCDsACPslAQYffu7bWvwDOwAI+HEBJh9+7tta/ANUAAj4cQEmH4rZ21rBCFQACPxxAboe6u4AJVQA/gYIz0cQuh7q7gAltAP+BgjXRxAGH8ruACW0AxcHCNpxAQYfyu4AJVQAFwcI0nEBBh/K7gBa4wNUAAjqRxAGH8ruAFrjA7QDCOdHECYffu4AWvwDtAMI7HEBJh9+7gBa/ANUAAjvsxC6Hn7uWiX8A/4GCP+zELoeitlaJcEI/gYI/5MQBh+K2VolwQgXBwj/kxAGH37uWiX8AxcHCP+TEAYffu4lWvwDzQMI+ZMQBh+K2SVawQjNAwj/RxAmH4rZJVrBCLQDCP9HECYffu4lWvwDtAMI+AUBfhKK2YElwQg1BAi6BQG6HorZgSXBCP4GCO8lAboePtmBJdkI/gYI8iUBfhI+2YEl2Qg1BAjBJQF+Ej7ZgVo7ADUECLklAboePtmBWjsA/gYI4HEBuh4e2YFaVAD+BgjccQF+Eh7ZgVpUADUECLRxAX4S6u7bAFQANQQIvXEBuh7q7tsAVAD+BgjUJQG6Hsru2wA7AP4GCOMlAX4Syu7bADsANQQIwyUBfhLK7qYA4wM1BAjOJQG6HsrupgDjA/4GCOsFAboefu6mAPwD/gYI5wUBfhJ+7qYA/AM1BAjEsxB+En7uWgD8AzUECMizELoefu5aAPwD/gYI+pMQuh7K7loA4wP+Bgj5kxB+EsruWgDjAzUECMiTEH4Syu4lAM0DNQQIw5MQuh7K7iUAzQP+BgjnRxC6HuruJQC0A/4GCNtHEH4S6u4lALQDNQQIvUcQfhIe2X9atAM1BAi/RxC6Hh7Zf1q0A/4GCOGTELoePtl/Ws0D/gYI5JMQfhI+2X9azQM1BAi9kxB+Ej7ZfyXZCDUECLuTELoePtl/JdkI/gYI/7MQuh6K2X8lwQj+Bgj/sxB+EorZfyXBCDUECLlHEH4SHtl/f7QDNQQIvHEBfhIe2X9/VAA1BAi2cQG6Hh7Zf39UAP4GCNJHELoeHtl/f7QD/gYI10cQEhKK2QCBwQi0AwhURxASEn7uAIH8A7QDCGtxARISfu4AgfwDVAAIa3EBEhKK2QCBwQhUAAhUBQF+EorZgQDBCDUECLwFAX4Sfu6BAPwDNQQIxgUBuh5+7oEA/AP+BgjmBQG6HorZgQDBCP4GCOlxAX4S6u4AAFQANQQItkcQfhLq7gAAtAM1BAi3RxC6HuruAAC0A/4GCNVxAboe6u4AAFQA/gYIz7MQfhJ+7n8A/AM1BAjHsxB+EorZfwDBCDUECL6zELoeitl/AMEI/gYI/7MQuh5+7n8A/AP+Bgj/cQEmH4rZAH/BCFQACP9xASYffu4Af/wDVAAI9kcQJh9+7gB//AO0Awj1RxAmH4rZAH/BCLQDCP+57yQSZPCcnEz8IQQNnrnv2BGE8JycTPwIBA2Ge+/mEZLwnJw+/AgEDYxt7yQShPCcnDP8IQQNnbnvuBHQ8MqcdQNM/A32be/YEdDwypx1AzP8DWh77+YRkvDKnIMDM/wNb7nv2BGE8MqcjQNM/A1oTe8kEtDwnMp1AyEEDZxt7yQShPCcyo0DIQQNnXvv5hGS8JzKjQMTBA2Nbe/YEdDwnMp1AwgEDYi57yQSMAbl5Uz8IQQNpG3vJBIQBuXlM/whBA2ke+/mEQIG5eUz/BMEDZu579gREAbl5Uz8CAQNl03vJBLEBbflsP4hBA2jbe/YEcQFt+Ww/ggEDZR77+YRAga35aL+CAQNl23vJBIQBrflmP4hBA2kue+4EcQF5bew/kz8DWO579gREAblt5j+TPwNb3vv5hECBuW3mP4+/A10be/YEcQF5bew/jP8DW/7/iQSxAVJ5bD+IQQNqtv+JBIQBknlmP4hBA2qzf7mEQIGSeWY/hMEDaPb/tgRxAVJ5bD+CAQNoI/+JBIwBhvlrP8hBA2ij/7YERAGG+Ws/wgEDZPN/uYRAgYb5br/CAQNmdv+JBIQBhvlxf8hBA2lj/64EcQFG7ew/qz/DWHb/tgRxAUbt7D+xf8Na83+5hECBhu3ov7F/w1wj/7YERAGG7eY/qz/DWyP/iQSZPBknKz/IQQNpNv+JBKE8GScxf8hBA2qzf7mEZLwZJzF/xMEDZ+P/tgRhPBknKz/CAQNmvv+JBLQ8GTKdQMhBA2m2/7YEdDwZMp1AwgEDZfN/uYRkvBkyoMDCAQNn9v+JBKE8GTKjQMhBA2pj/64EdDwNpx1A6z/DfaP/tgRhPA2nI0DrP8NZs3+5hGS8DacjQO6/w1s2/7YEdDwNpx1A8X/DWa578YkZPCcZEz8XggN/23vxiSE8JxkM/xeCA3/e+8EJZLwnGQz/GwIDf+57xIlhPCcZEz8dwgN/03vxiTQ8Jw2dQNeCA3/be8SJdDwnDZ1A3cIDf977wQlkvCcNoMDdwgN/23vxiSE8Jw2jQNeCA3/ue8yJdDwymR1A0z8Df+57xIlhPDKZI0DTPwN/3vvBCWS8MpkjQM+/A3/be8SJdDwymR1AzP8Df9N78YkxAW3G7D+XggN/23vxiQQBrcbmP5eCA3/e+8EJQIGtxuY/mwIDf9t7xIlxAW3G7D+dwgN/7nvxiQwBuUbTPxeCA3/ue8SJRAG5RtM/HcIDf977wQlAgblGz78dwgN/23vxiQQBuUbM/xeCA3/ue8yJcQF5Umw/kz8Df9t7xIlxAXlSbD+M/wN/3vvBCUCBuVJov4z/A3/ue8SJRAG5UmY/kz8Df+P/sYkMAYbG6z/XggN/9v+xiQQBhsbxf9eCA3/zf4EJQIGGxvF/2wIDf+P/hIlEAYbG6z/dwgN//v+xiTEBUkbsP5eCA3u2/4SJcQFSRuw/ncIDfjN/gQlAgZJG6L+dwgN+Nv+xiQQBkkbmP5eCA30j/4yJcQFG0mw/qz/DfyP/hIlEAYbSZj+rP8N/M3+BCUCBhtJmP66/w372/4SJcQFG0mw/sX/DfuP/sYkZPBkZKz/XggN/4/+EiWE8GRkrP93CA3/zf4EJZLwZGS6/3cIDf/b/sYkhPBkZMX/XggN/4/+MiXQ8DZkdQOs/w3/2/4SJdDwNmR1A8X/DfvN/gQlkvA2ZIMDxf8N/4/+EiWE8DZkjQOs/w3/+/7GJNDwZDZ1A14IDfXb/sYkhPBkNo0DXggN9s3+BCWS8GQ2jQNsCA332/4SJdDwZDZ1A3cIDfe57yQSZPBagUz8IQQNmY/+JBJk8FqBrP8hBA2lj/7YEYTwWoGs/wgEDYa579gRhPBagUz8CAQNibnv2BGE8CWBjQNM/A1fj/7YEYTwJYGNA6z/DWKP/rgR0PAlgXUDrP8N9rnvuBHQ8CWBdQNM/A32j/64EcQFJaaw/qz/DVqP/rgR0PAlpnUDrP8N/9v+2BHQ8CWmdQPF/w1c2/7YEcQFJaaw/sX/DWbb/tgRxAVa27D+CAQNndv+2BHQ8FrbdQMIBA2N+/4kEtDwWtt1AyEEDaf7/iQSxAVa27D+IQQNqLnvuBHEBQCmsP5M/A1fj/64EcQFAKaw/qz/DWGP/tgREAYAppj+rP8Nbbnv2BEQBgCmmP5M/A1pue/YERAGANtM/AgEDYmP/tgREAYA26z/CAQNjo/+JBIwBgDbrP8hBA2cue8kEjAGANtM/CEEDZu577gR0PDbpnUDTPwN9bnvuBHEBdumsP5M/A1fbe/YEcQF26aw/jP8DWZt79gR0PDbpnUDM/wNYG3v2BHQ8KbbdQMIBA2Kbe/YEcQFptuw/ggEDYxN7yQSxAWm27D+IQQNnU3vJBLQ8KbbdQMhBA2Yue8yJdDwJX91A0z8Df+P/jIl0PAlf3UDrP8N/4/+EiWE8CV/jQOs/w3/ue8SJYTwJX+NA0z8Df+57xIlhPBaf0z8dwgN/4/+EiWE8Fp/rP93CA3/j/7GJGTwWn+s/14IDf+578YkZPBaf0z8XggN/03vxiTQ8KYldQNeCA3/Te/GJMQFpiWw/l4IDf9t7xIlxAWmJbD+dwgN/23vEiXQ8KYldQN3CA3/be8SJdDw21p1AzP8Df9t7xIlxAXbWrD+M/wN/7nvMiXEBdtasP5M/A3/ue8yJdDw21p1A0z8Df+578YkMAYAJUz8XggN/4/+xiQwBgAlrP9eCA3/j/4SJRAGACWs/3cIDf+57xIlEAYAJUz8dwgN/7nvEiUQBgBamP5M/A3/j/4SJRAGAFqY/qz/Df+P/jIlxAUAWrD+rP8N/7nvMiXEBQBasP5M/A3/+/7GJMQFWiWw/l4IDe37/sYk0PBaJXUDXggN89v+EiXQ8FoldQN3CA312/4SJcQFWiWw/ncIDfbb/hIlxAUlWrD+xf8N+9v+EiXQ8CVadQPF/w37j/4yJdDwJVp1A6z/Df+P/jIlxAUlWrD+rP8N+03vJBLQ8IEldQMhBA2yTe/GJNDwgSV1A14IDf9t78YkhPCBJY0DXggN/23vJBKE8IEljQMhBA25be8kEoTwgVoz/CEEDa5t78YkhPCBWjP8XggN/7nvxiRk8IFaTPxeCA3/ue8kEmTwgVpM/CEEDai57yQSMAbbAEz8IQQNtrnvxiQwBtsATPxeCA3/be/GJBAG2wAz/F4IDf9t7yQSEAbbADP8IQQNu23vJBIQBqYAmP4hBA28be/GJBAGpgCY/l4IDf9N78YkxAWmALD+XggN/03vJBLEBaYAsP4hBA26+/4kEsQFWgCw/iEEDcD7/sYkxAVaALD+XggN8dv+xiQQBloAmP5eCA322/4kEhAGWgCY/iEEDcPb/iQSEAYlAMX/IQQNudv+xiQQBiUAxf9eCA38j/7GJDAGJQCs/14IDf2P/iQSMAYlAKz/IQQNuI/+JBJk8H9arP8hBA22j/7GJGTwf1qs/14IDf7b/sYkhPB/WsX/XggN/dv+JBKE8H9axf8hBA222/4kEoTwfyWNAyEEDbvb/sYkhPB/JY0DXggN8vv+xiTQ8H8ldQNeCA3x+/4kEtDwfyV1AyEEDbqP/iQSZPB/f6z/IQQNs7nvJBJk8H9/TPwhBA2lue/GJGTwf39M/F4IDf+P/sYkZPB/f6z/XggN/4/+uBHQ8ACBdQOs/w3/j/64EcQFAIGw/qz/DVe577gRxAUAgbD+TPwNV7nvuBHQ8ACBdQNM/A3/Te8kEtDwgQB1AyEEDbtN7yQSxAWBALD+IQQNu03vxiTEBYEAsP5eCA3/Te/GJNDwgQB1A14IDf+57yQSMAYAAEz8IQQNr4/+JBIwBgAArP8hBA2wj/7GJDAGAACs/14IDf+578YkMAYAAEz8XggN//v+JBLEBX8AsP4hBA3A+/4kEtDwfwB1AyEEDbr7/sYk0PB/AHUDXggN7vv+xiTEBX8AsP5eCA3sue8yJdDwAH91A0z8Df+57zIlxAUAf7D+TPwN/4/+MiXEBQB/sP6s/w3/j/4yJdDwAH91A6z/Df9xASQSZPCcnFQAIQQGonEB2BGE8JycVAAIBAaLMwHmEZLwnJxGAAgEBpElASQShPCcnDsAIQQGoXEBuBHQ8MqcdQNUAAb3JQHYEdDwypx1AzsABmgzAeYRkvDKnIMDOwAGb3EB2BGE8MqcjQNUAAZoBQEkEtDwnMp1AyEEBqElASQShPCcyo0DIQQGqTMB5hGS8JzKjQMTBAaZJQHYEdDwnMp1AwgEBpJxASQSMAbl5VQAIQQGpiUBJBIQBuXlOwAhBAamMwHmEQIG5eU7ABMEBppxAdgREAbl5VQACAQGlgUBJBLEBbflsP4hBAamJQHYEcQFt+Ww/ggEBpszAeYRAga35aL+CAQGnSUBJBIQBrflmP4hBAancQG4EcQF5bew/lQABmFxAdgREAblt5j+VAAGbTMB5hECBuW3mP5GAAZxJQHYEcQF5bew/jsABmyzECQSxAVJ5bD+IQQGpZMQJBIQBknlmP4hBAalhRDmEQIGSeWY/hMEBpmTENgRxAVJ5bD+CAQGlUcQJBIwBhvltAMhBAaaRxDYERAGG+W0AwgEBoyFEOYRAgYb5cIDCAQGj5MQJBIQBhvlzQMhBAadRxC4EcQFG7ew/rQDBl6TENgRxAUbt7D+zQMGaIUQ5hECBhu3ov7NAwZtRxDYERAGG7eY/rQDBmlHECQSZPBknLQDIQQGnJMQJBKE8GSczQMhBAaghRDmEZLwZJzNAxMEBpVHENgRhPBknLQDCAQGmrMQJBLQ8GTKdQMhBAaYkxDYEdDwZMp1AwgEBpCFEOYRkvBkyoMDCAQGj5MQJBKE8GTKjQMhBAacRxC4EdDwNpx1A7QDBvZHENgRhPA2nI0DtAMGZoUQ5hGS8DacjQPCAwZskxDYEdDwNpx1A80DBmZxAcYkZPCcZFQAXggG/yUBxiSE8JxkOwBeCAb7MwEEJZLwnGQ7AGwIBv9xARIlhPCcZFQAdwgG/wUBxiTQ8Jw2dQNeCAb1JQESJdDwnDZ1A3cIBvYzAQQlkvCcNoMDdwgG+CUBxiSE8Jw2jQNeCAb3cQEyJdDwymR1A1QABv9xARIlhPDKZI0DVAAG/zMBBCWS8MpkjQNGAAb/JQESJdDwymR1AzsABv8FAcYkxAW3G7D+XggG8yUBxiQQBrcbmP5eCAb0MwEEJQIGtxuY/mwIBvclARIlxAW3G7D+dwgG93EBxiQwBuUbVABeCAb/cQESJRAG5RtUAHcIBv8zAQQlAgblG0YAdwgG/yUBxiQQBuUbOwBeCAb/cQEyJcQF5Umw/lQABv8lARIlxAXlSbD+OwAG/zMBBCUCBuVJov47AAb/cQESJRAG5UmY/lQABv9HEMYkMAYbG7QDXggG/5MQxiQQBhsbzQNeCAb/hRAEJQIGGxvNA2wIBv9HEBIlEAYbG7QDdwgG/7MQxiTEBUkbsP5eCAb/kxASJcQFSRuw/ncIBv+FEAQlAgZJG6L+dwgG/5MQxiQQBkkbmP5eCAb/RxAyJcQFG0mw/rQDBv9HEBIlEAYbSZj+tAMG/4UQBCUCBhtJmP7CAwb/kxASJcQFG0mw/s0DBv9HEMYkZPBkZLQDXggG/0cQEiWE8GRktAN3CAb/hRAEJZLwZGTCA3cIBv+TEMYkhPBkZM0DXggG/0cQMiXQ8DZkdQO0Awb/kxASJdDwNmR1A80DBv+FEAQlkvA2ZIMDzQMG/0cQEiWE8DZkjQO0Awb/sxDGJNDwZDZ1A14IBv+TEMYkhPBkNo0DXggG/4UQBCWS8GQ2jQNsCAb/kxASJdDwZDZ1A3cIBv9xASQSZPBagVQAIQQGo0cQJBJk8FqBtAMhBAajRxDYEYTwWoG0AwgEBohxAdgRhPBagVQACAQGiXEB2BGE8CWBjQNUAAZfRxDYEYTwJYGNA7QDBmJHELgR0PAlgXUDtAMG9nEBuBHQ8CWBdQNUAAb2RxC4EcQFJaaw/rQDBlpHELgR0PAlpnUDtAMG/5MQ2BHQ8CWmdQPNAwZckxDYEcQFJaaw/s0DBmaTENgRxAVa27D+CAQGipMQ2BHQ8FrbdQMIBAaFsxAkEtDwWtt1AyEEBpezECQSxAVa27D+IQQGpnEBuBHEBQCmsP5UAAZiRxC4EcQFAKaw/rQDBmFHENgREAYAppj+tAMGbXEB2BEQBgCmmP5UAAZscQHYERAGANtUAAgEBotHENgREAYA27QDCAQGh0cQJBIwBgDbtAMhBAaWcQEkEjAGANtUACEEBplxAbgR0PDbpnUDVAAG9nEBuBHEBdumsP5UAAZhJQHYEcQF26aw/jsABm0lAdgR0PDbpnUDOwAGYyUB2BHQ8KbbdQMIBAaUJQHYEcQFptuw/ggEBpkFASQSxAWm27D+IQQGpgUBJBLQ8KbbdQMhBAakcQEyJdDwJX91A1QABv9HEDIl0PAlf3UDtAMG/0cQEiWE8CV/jQO0Awb/cQESJYTwJX+NA1QABv9xARIlhPBaf1QAdwgG/0cQEiWE8Fp/tAN3CAb/RxDGJGTwWn+0A14IBv9xAcYkZPBaf1QAXggG/wUBxiTQ8KYldQNeCAbxBQHGJMQFpiWw/l4IBvElARIlxAWmJbD+dwgG9CUBEiXQ8KYldQN3CAbyJQESJdDw21p1AzsABv0lARIlxAXbWrD+OwAG/3EBMiXEBdtasP5UAAb/cQEyJdDw21p1A1QABv5xAcYkMAYAJVQAXggG/0cQxiQwBgAltANeCAb/RxASJRAGACW0A3cIBv9xARIlEAYAJVQAdwgG/3EBEiUQBgBamP5UAAb/RxASJRAGAFqY/rQDBv9HEDIlxAUAWrD+tAMG/3EBMiXEBQBasP5UAAb/sxDGJMQFWiWw/l4IBv+zEMYk0PBaJXUDXggG/5MQEiXQ8FoldQN3CAb/kxASJcQFWiWw/ncIBv+TEBIlxAUlWrD+zQMG/5MQEiXQ8CVadQPNAwb/RxAyJdDwJVp1A7QDBv9HEDIlxAUlWrD+tAMG/wUBJBLQ8IEldQMhBAa1BQHGJNDwgSV1A14IBvMlAcYkhPCBJY0DXggG+CUBJBKE8IEljQMhBAa9JQEkEoTwgVo7ACEEBrQlAcYkhPCBWjsAXggG+3EBxiRk8IFaVABeCAb/cQEkEmTwgVpUACEEBq1xASQSMAbbAFQAIQQGtXEBxiQwBtsAVABeCAb/JQHGJBAG2wA7AF4IBv8lASQSEAbbADsAIQQGuiUBJBIQBqYAmP4hBAbKJQHGJBAGpgCY/l4IBvUFAcYkxAWmALD+XggG7wUBJBLEBaYAsP4hBAa/sxAkEsQFWgCw/iEEBr2zEMYkxAVaALD+XggG/5MQxiQQBloAmP5eCAb/kxAkEhAGWgCY/iEEBr6TECQSEAYlAM0DIQQGspMQxiQQBiUAzQNeCAb/RxDGJDAGJQC0A14IBv9HECQSMAYlALQDIQQGt0cQJBJk8H9atAMhBAa5RxDGJGTwf1q0A14IBv+TEMYkhPB/Ws0DXggG/5MQJBKE8H9azQMhBAazkxAkEoTwfyWNAyEEBrqTEMYkhPB/JY0DXggG/7MQxiTQ8H8ldQNeCAb/sxAkEtDwfyV1AyEEBrpHECQSZPB/f7QDIQQGtXEBJBJk8H9/VAAhBAarcQHGJGTwf39UAF4IBv9HEMYkZPB/f7QDXggG/0cQuBHQ8ACBdQO0Awb/RxC4EcQFAIGw/rQDBldxAbgRxAUAgbD+VAAGV3EBuBHQ8ACBdQNUAAb/BQEkEtDwgQB1AyEEBroFASQSxAWBALD+IQQGwAUBxiTEBYEAsP5eCAbrBQHGJNDwgQB1A14IBu5xASQSMAYAAFQAIQQGrUcQJBIwBgAAtAMhBAazRxDGJDAGAAC0A14IBv9xAcYkMAYAAFQAXggG/7MQJBLEBX8AsP4hBAa+sxAkEtDwfwB1AyEEBr2zEMYk0PB/AHUDXggG/7MQxiTEBX8AsP5eCAb/cQEyJdDwAH91A1QABv9xATIlxAUAf7D+VAAG/0cQMiXEBQB/sP60Awb/RxAyJdDwAH91A7QDBv+57xISqgecnEz8HQQPlbnvxhHKB5ycTPwEBA+Le+/UEdgHnJw+/AQED5Bt7xISygecnDP8HQQPm7nvphEWCMqcKf5M/A9cbe/GERYIypwp/jP8D2p779QR2AfKnDf+M/wPabnvxhHKB8qcQv5M/A9oTe8SEhYInMop/h0ED55t7xISygecykL+HQQPn3vv1BHYB5zKQv4OBA+Qbe/GERYInMop/gQED4u57xISdh3l5Uz8HQQPrm3vEhJWHeXlM/wdBA+ue+/UEUgd5eUz/A4ED5i578YRVh3l5Uz8BAQPk03vEhIKHbflZPkdBA+bbe/GEQodt+Vk+QQED4l779QRSB235Vb5BAQPjm3vEhJWHbflTPkdBA+due+mEQod5bdk+Uz8D/W578YRVh3lt0z5TPwPZHvv1BFIHeW3TPk+/A9kbe/GEQod5bdk+TP8D1/7/hISCh1J5WT5HQQPqtv+EhJWHUnlTPkdBA+rzf7UEUgdSeVM+Q4ED53b/sYRCh1J5WT5BAQPmI/+EhJ2HRvlrP8dBA+vj/7GEVYdG+Ws/wQED53N/tQRSB0b5br/BAQPoNv+EhJWHRvlxf8dBA+vj/6mEQodG7dk+az/D/bb/sYRCh0bt2T5xf8PY83+1BFIHRu3VvnF/w9oj/7GEVYdG7dM+az/D2OP/hISqgdknKz/HQQPn9v+EhLKB2Scxf8dBA+lzf7UEdgHZJzF/w4ED52P/sYRygdknKz/BAQPlfv+EhIWCGTKKf4dBA+n2/7GERYIZMop/gQED5nN/tQR2Adkyjf+BAQPntv+EhLKB2TKQv4dBA+rj/6mERYINpwp/qz/D1yP/sYRygc2nEL+rP8PZc3+1BHYBzacQv66/w9v2/7GERYINpwp/sX/D2q5704eqgecZEz85QYP3G3vTh7KB5xkM/zlBg/ke++MHtgHnGQz/PQGD+G575oeygecZEz8/gYP303vTh4WCJw2Kf7lBg/8be+aHhYInDYp/v4GD/x774we2AecNjf+/gYP+23vTh7KB5w2Qv7lBg/7ue+6HhYIymQp/kz8D/W575oeygfKZEL+TPwP8nvvjB7YB8pkQv4+/A/3be+aHhYIymQp/jP8D/lN704eCh23G2T55QYP/23vTh5WHbcbTPnlBg//e++MHkgdtxtM+fQGD/9t75oeCh23G2T5/gYP/7nvTh52HeUbTPzlBg/2ue+aHlYd5RtM/P4GD/Z774weSB3lGz78/gYP+W3vTh5WHeUbM/zlBg/4ue+6Hgod5Ulk+Uz8D/1t75oeCh3lSWT5M/wP/XvvjB5IHeVJVvkz/A/8ue+aHlYd5UlM+Uz8D/yP/k4edh0bG6z/5QYP/9v+Th5WHRsbxf/lBg//zf6MHkgdGxvF//QGD/+P/poeVh0bG6z//gYP//v+Th4KHUkbZPnlBg/u2/6aHgodSRtk+f4GD/jN/oweSB1JG1b5/gYP+Nv+Th5WHUkbTPnlBg/0j/66HgodG0lk+az/D/yP/poeVh0bSUz5rP8P/M3+jB5IHRtJTPm6/w/72/6aHgodG0lk+cX/D/uP/k4eqgdkZKz/5QYP2I/+mh7KB2RkrP/+Bg/ezf6MHtgHZGS6//4GD9/b/k4eygdkZMX/5QYP4Y/+uh4WCDZkKf6s/w/z2/6aHhYINmQp/sX/D/DN/owe2Ac2ZDf+xf8P8Y/+mh7KBzZkQv6s/w/u+/5OHhYIZDYp/uUGD+zb/k4eygdkNkL+5QYP683+jB7YB2Q2Qv70Bg/t2/6aHhYIZDYp/v4GD+657xISqgdagUz8HQQPkI/+EhKqB1qBrP8dBA+ij/7GEcoHWoGs/wQED42578YRygdagUz8BAQPi7nvxhHKByWBQv5M/A9gj/7GEcoHJYFC/qz/D2CP/qYRFgglgSn+rP8PW7nvphEWCCWBKf5M/A9Xj/6mEQodJaZk+az/D/+P/qYRFgglpin+rP8PUtv+xhEWCCWmKf7F/w9f2/7GEQodJaZk+cX/D1vb/sYRCh1a22T5BAQPk9v+xhEWCFrbKf4EBA+T+/4SEhYIWtsp/h0ED6f7/hISCh1a22T5HQQPpLnvphEKHQCmZPlM/A/2j/6mEQodAKZk+az/D/aP/sYRVh0Apkz5rP8PZLnvxhFWHQCmTPlM/A9fue/GEVYdANtM/AQED5eP/sYRVh0A26z/BAQPm4/+EhJ2HQDbrP8dBA+sue8SEnYdANtM/B0ED6y576YRFgjbpin+TPwPV7nvphEKHdumZPlM/A/1be/GEQod26Zk+TP8D2Bt78YRFgjbpin+M/wPY23vxhEWCKbbKf4EBA+Hbe/GEQodpttk+QQED4pN7xISCh2m22T5HQQPmE3vEhIWCKbbKf4dBA+Zue+6HhYIJX8p/kz8D/SP/roeFgglfyn+rP8P74/+mh7KByV/Qv6s/w/pue+aHsoHJX9C/kz8D/C575oeygdaf0z8/gYP2I/+mh7KB1p/rP/+Bg/Vj/5OHqoHWn+s/+UGD9K5704eqgdaf0z85QYP1E3vTh4WCKYlKf7lBg/8Te9OHgodpiVk+eUGD/9t75oeCh2mJWT5/gYP/23vmh4WCKYlKf7+Bg/7be+aHhYI21op/jP8D/tt75oeCh3bWmT5M/wP/7nvuh4KHdtaZPlM/A//ue+6HhYI21op/kz8D/u5704edh0AJUz85QYP94/+Th52HQAlrP/lBg//j/6aHlYdACWs//4GD/+575oeVh0AJUz8/gYP9bnvmh5WHQBaTPlM/A/3j/6aHlYdAFpM+az/D/+P/roeCh0AWmT5rP8P/7nvuh4KHQBaZPlM/A/5+/5OHgodWiVk+eUGD+37/k4eFghaJSn+5QYP7Nv+mh4WCFolKf7+Bg/u2/6aHgodWiVk+f4GD/bb/poeCh0lWmT5xf8P+9v+mh4WCCVaKf7F/w/0j/66HhYIJVop/qz/D/mP/roeCh0lWmT5rP8P+03vEhIWCIElKf4dBA+7Te9OHhYIgSUp/uUGD/tt704eygeBJUL+5QYP+m3vEhLKB4ElQv4dBA+7be8SEsoHgVoz/B0ED69t704eygeBWjP85QYP4rnvTh6qB4FaTPzlBg/Yue8SEqoHgVpM/B0ED6q57xISdh3bAEz8HQQPwrnvTh52HdsATPzlBg/6be9OHlYd2wAz/OUGD/1t7xISVh3bADP8HQQPvG3vEhJWHaYATPkdBA+6be9OHlYdpgBM+eUGD/9N704eCh2mAGT55QYP/03vEhIKHaYAZPkdBA+3+/4SEgodWgBk+R0ED8H7/k4eCh1aAGT55QYP8dv+Th5WHVoATPnlBg/22/4SElYdWgBM+R0ED8Tb/hISVh0lAMX/HQQPx9v+Th5WHSUAxf/lBg/8j/5OHnYdJQCs/+UGD/2P/hISdh0lAKz/HQQPx4/+EhKqB39arP8dBA+yj/5OHqoHf1qs/+UGD9bb/k4eygd/WsX/5QYP19v+EhLKB39axf8dBA+y2/4SEsoHfyVC/h0ED73b/k4eygd/JUL+5QYP5/v+Th4WCH8lKf7lBg/n+/4SEhYIfyUp/h0ED72P/hISqgd/f6z/HQQPr7nvEhKqB39/TPwdBA+nue9OHqoHf39M/OUGD8+P/k4eqgd/f6z/5QYPz4/+phEWCACBKf6s/w9Rj/6mEQodAIFk+az/D/+576YRCh0AgWT5TPwP/7nvphEWCACBKf5M/A9RTe8SEhYIgQAp/h0ED7tN7xISCh2BAGT5HQQPuk3vTh4KHYEAZPnlBg//Te9OHhYIgQAp/uUGD/+57xISdh0AAEz8HQQPx4/+EhJ2HQAArP8dBA/Hj/5OHnYdAACs/+UGD/+5704edh0AAEz85QYP9vv+EhIKHX8AZPkdBA+/+/4SEhYIfwAp/h0ED7z7/k4eFgh/ACn+5QYP6fv+Th4KHX8AZPnlBg/sue+6HhYIAH8p/kz8D/q577oeCh0Af2T5TPwP/I/+uh4KHQB/ZPms/w//j/66HhYIAH8p/qz/D/lxARISqgecnFQAHQQQmXEBxhHKB5ycVAAEBBCPMwHUEdgHnJxGAAQEEJQlARISygecnDsAHQQQnnEBphEWCMqcKf5UABBcJQHGERYIypwp/jsAEGozAdQR2AfKnDf+OwAQbnEBxhHKB8qcQv5UABBoBQESEhYInMop/h0EEKMlARISygecykL+HQQQqzMB1BHYB5zKQv4OBBCcJQHGERYInMop/gQEEJRxARISdh3l5VQAHQQQsSUBEhJWHeXlOwAdBBCxMwHUEUgd5eU7AA4EEJ9xAcYRVh3l5VQABAQQmQUBEhIKHbflZPkdBBCkJQHGEQodt+Vk+QQEEJMzAdQRSB235Vb5BAQQmCUBEhJWHbflTPkdBBCncQGmEQod5bdk+VQAEPVxAcYRVh3lt0z5VAAQZDMB1BFIHeW3TPlGABBpJQHGEQod5bdk+TsAEGSzEBISCh1J5WT5HQQQpJMQEhJWHUnlTPkdBBClhRDUEUgdSeVM+Q4EEIiTEMYRCh1J5WT5BAQQjkcQEhJ2HRvltAMdBBCkRxDGEVYdG+W0AwQEEJGFENQRSB0b5cIDBAQQkpMQEhJWHRvlzQMdBBCiRxCmEQodG7dk+bQDEPaTEMYRCh0bt2T5zQMQXoUQ1BFIHRu3VvnNAxBjRxDGEVYdG7dM+bQDEF9HEBISqgdknLQDHQQQmpMQEhLKB2SczQMdBBCehRDUEdgHZJzNAw4EEJRHEMYRygdknLQDBAQQlLMQEhIWCGTKKf4dBBCakxDGERYIZMop/gQEEI2FENQR2Adkyjf+BAQQkZMQEhLKB2TKQv4dBBCkRxCmERYINpwp/rQDEFxHEMYRygc2nEL+tAMQZYUQ1BHYBzacQv7CAxBvkxDGERYINpwp/s0DEGpxAU4eqgecZFQA5QYQ1iUBTh7KB5xkOwDlBhDaMwGMHtgHnGQ7APQGENxxAZoeygecZFQA/gYQ2gUBTh4WCJw2Kf7lBhDpJQGaHhYInDYp/v4GEOszAYwe2AecNjf+/gYQ6yUBTh7KB5w2Qv7lBhDqcQG6HhYIymQp/lQAEPNxAZoeygfKZEL+VAAQ7zMBjB7YB8pkQv5GABDzJQGaHhYIymQp/jsAEPUFAU4eCh23G2T55QYQ8yUBTh5WHbcbTPnlBhD0MwGMHkgdtxtM+fQGEPclAZoeCh23G2T5/gYQ93EBTh52HeUbVADlBhD/cQGaHlYd5RtUAP4GEP8zAYweSB3lG0YA/gYQ/yUBTh5WHeUbOwDlBhD/cQG6Hgod5Ulk+VQAEP8lAZoeCh3lSWT5OwAQ/zMBjB5IHeVJVvk7ABD/cQGaHlYd5UlM+VQAEP9HEE4edh0bG7QD5QYQ+pMQTh5WHRsbzQPlBhD8hRCMHkgdGxvNA/QGEPtHEJoeVh0bG7QD/gYQ+bMQTh4KHUkbZPnlBhD/kxCaHgodSRtk+f4GEP+FEIweSB1JG1b5/gYQ/5MQTh5WHUkbTPnlBhD/RxC6HgodG0lk+bQDEPtHEJoeVh0bSUz5tAMQ+IUQjB5IHRtJTPnCAxD7kxCaHgodG0lk+c0DEPxHEE4eqgdkZLQD5QYQ3EcQmh7KB2RktAP+BhDhhRCMHtgHZGTCA/4GEOSTEE4eygdkZM0D5QYQ50cQuh4WCDZkKf60AxD0kxCaHhYINmQp/s0DEPaFEIwe2Ac2ZDf+zQMQ9EcQmh7KBzZkQv60AxDwsxBOHhYIZDYp/uUGEPyTEE4eygdkNkL+5QYQ+4UQjB7YB2Q2Qv70BhD7kxCaHhYIZDYp/v4GEPxxARISqgdagVQAHQQQmUcQEhKqB1qBtAMdBBCgRxDGEcoHWoG0AwQEEI5xAcYRygdagVQABAQQi3EBxhHKByWBQv5UABBgRxDGEcoHJYFC/rQDEGBHEKYRFgglgSn+tAMQW3EBphEWCCWBKf5UABBXRxCmEQodJaZk+bQDEP9HEKYRFgglpin+tAMQUpMQxhEWCCWmKf7NAxBfkxDGEQodJaZk+c0DEFuTEMYRCh1a22T5BAQQh5MQxhEWCFrbKf4EBBCKsxASEhYIWtsp/h0EEJezEBISCh1a22T5HQQQlXEBphEKHQCmZPlUABD2RxCmEQodAKZk+bQDEPZHEMYRVh0Apkz5tAMQZHEBxhFWHQCmTPlUABBkcQHGEVYdANtUAAQEEJtHEMYRVh0A27QDBAQQl0cQEhJ2HQDbtAMdBBCkcQESEnYdANtUAB0EEKxxAaYRFgjbpin+VAAQWnEBphEKHdumZPlUABD2JQHGEQod26Zk+TsAEGYlAcYRFgjbpin+OwAQZiUBxhEWCKbbKf4EBBCXJQHGEQodpttk+QQEEJYFARISCh2m22T5HQQQpAUBEhIWCKbbKf4dBBCicQG6HhYIJX8p/lQAEPFHELoeFgglfyn+tAMQ8EcQmh7KByV/Qv60AxDrcQGaHsoHJX9C/lQAEO1xAZoeygdaf1QA/gYQ1UcQmh7KB1p/tAP+BhDZRxBOHqoHWn+0A+UGENdxAU4eqgdaf1QA5QYQ0QUBTh4WCKYlKf7lBhDqBQFOHgodpiVk+eUGEPElAZoeCh2mJWT5/gYQ9CUBmh4WCKYlKf7+BhDsJQGaHhYI21op/jsAEPclAZoeCh3bWmT5OwAQ/3EBuh4KHdtaZPlUABD/cQG6HhYI21op/lQAEPhxAU4edh0AJVQA5QYQ/0cQTh52HQAltAPlBhD4RxCaHlYdACW0A/4GEPVxAZoeVh0AJVQA/gYQ/3EBmh5WHQBaTPlUABD/RxCaHlYdAFpM+bQDEPhHELoeCh0AWmT5tAMQ93EBuh4KHQBaZPlUABD/sxBOHgodWiVk+eUGEP+zEE4eFghaJSn+5QYQ/JMQmh4WCFolKf7+BhD8kxCaHgodWiVk+f4GEP+TEJoeCh0lWmT5zQMQ+5MQmh4WCCVaKf7NAxD6RxC6HhYIJVop/rQDEPpHELoeCh0lWmT5tAMQ+wUBEhIWCIElKf4dBBC3BQFOHhYIgSUp/uUGEOolAU4eygeBJUL+5QYQ7CUBEhLKB4ElQv4dBBC/JQESEsoHgVo7AB0EELMlAU4eygeBWjsA5QYQ2HEBTh6qB4FaVADlBhDTcQESEqoHgVpUAB0EEK1xARISdh3bAFQAHQQQx3EBTh52HdsAVADlBhD/JQFOHlYd2wA7AOUGEP8lARISVh3bADsAHQQQxyUBEhJWHaYATPkdBBDHJQFOHlYdpgBM+eUGEPUFAU4eCh2mAGT55QYQ7wUBEhIKHaYAZPkdBBC8sxASEgodWgBk+R0EEL2zEE4eCh1aAGT55QYQ/5MQTh5WHVoATPnlBhD/kxASElYdWgBM+R0EEL+TEBISVh0lAM0DHQQQu5MQTh5WHSUAzQPlBhD7RxBOHnYdJQC0A+UGEPpHEBISdh0lALQDHQQQvUcQEhKqB39atAMdBBC1RxBOHqoHf1q0A+UGEN2TEE4eygd/Ws0D5QYQ4ZMQEhLKB39azQMdBBC1kxASEsoHfyVC/h0EELyTEE4eygd/JUL+5QYQ+7MQTh4WCH8lKf7lBhD8sxASEhYIfyUp/h0EELtHEBISqgd/f7QDHQQQsXEBEhKqB39/VAAdBBCtcQFOHqoHf39UAOUGEMxHEE4eqgd/f7QD5QYQ1EcQphEWCACBKf60AxBRRxCmEQodAIFk+bQDEP9xAaYRCh0AgWT5VAAQ/3EBphEWCACBKf5UABBRBQESEhYIgQAp/h0EELwFARISCh2BAGT5HQQQvQUBTh4KHYEAZPnlBhDrBQFOHhYIgQAp/uUGEOlxARISdh0AAFQAHQQQx0cQEhJ2HQAAtAMdBBDBRxBOHnYdAAC0A+UGEPdxAU4edh0AAFQA5QYQ/7MQEhIKHX8AZPkdBBC+sxASEhYIfwAp/h0EEL6zEE4eFgh/ACn+5QYQ/7MQTh4KHX8AZPnlBhD/cQG6HhYIAH8p/lQAEPhxAboeCh0Af2T5VAAQ/0cQuh4KHQB/ZPm0AxD5RxC6HhYIAH8p/rQDEPnu9tVFCysAPwAAAAAI/+7280RIKwDlAAA4AAj/EgnzREgrAOUAEDgACP8SCdVFCysAPwAQAAAI/+72TkSjKgCcAABwAAj/EglORKMqAJwAEHAACP/u9otEwSlAgQAApwAI/xIJi0TBKUCBABCnAAj/7vZtRYQpZH8AAN8ACP8SCW1FhClkfwAQ3wAI/+72EkYpKht/AAAXAQj/EgkSRikqG38AEBcBCP/u9tVFCysAPwAATwEI/xIJ1UULKwA/ABBPAQj/7vbVRQsrgQC7B+QPCP/u9hJGKSqBAIgH8g8I/+72bUWEKYEAYgfMDwj/7vaLRMEpgQBwB5kPCP/u9k5EoyqBAKMHiw8I/+7280RIK4EAyQexDwj/EgkSRikqfwCoC/IPCP8SCdVFCyt/ANwL5A8I/xIJ80RIK38A6guxDwj/EglORKMqfwDEC4sPCP8SCYtEwSl/AJELmQ8I/xIJbUWEKX8AgwvMDwj/mvkqOVc5nJyL/gINDf+a+as4jDmcnIv+2QwN/zL5wjijOZycdP7ZDA3/G/kqOYw5nJxi/gINDf+a+XY4CzrKnMvyi/4N7Rv5qzgLOsqcy/Ji/g3yMvnCOKM5ypzi8mL+DfSa+as4jDnKnPTyi/4N9Ob4KjkLOpzKy/ICDQ3/G/kqOYw5nMr08gINDf8y+cI4ozmcyvTy6gwN/xv5qzgLOpzKy/LZDA3/mvkqOQlI5eWL/gINDf8b+So51Efl5WL+Ag0N/zL5wji9R+XlYv7qDA3/mvmrONRH5eWL/tkMDf/m+Co5VUe35cXvAg0N/xv5qzhVR7flxe/ZDA3/MvnCOL1Ht+Wt79kMDf8b+So51Ee35ZzvAg0N/5r5djhVR+W3xe+L/g39mvmrONRH5bec74v+Df8y+cI4vUflt5zvdP4N/xv5qzhVR+W3xe9i/g38GgcqOVVHSeXF7wINDf/lBio51EdJ5ZzvAg0N/84Gwji9R0nlnO/qDA3/5QarOFVHSeXF79kMDf9mBio5CUgb5XUBAg0N/2YGqzjURxvldQHZDA3/zgbCOL1HG+WMAdkMDf/lBio51Ecb5Z4BAg0N/2YGdjhVRxu3xe91AQ365QarOFVHG7fF754BDf7OBsI4vUcbt63vngEN/mYGqzjURxu3nO91AQ38ZgYqOVc5ZJx1AQINDf/lBio5jDlknJ4BAg0N/84GwjijOWScngHqDA3/ZgarOIw5ZJx1AdkMDf8aByo5CzpkysvyAg0N/+UGqzgLOmTKy/LZDA3/zgbCOKM5ZMri8tkMDf/lBio5jDlkyvTyAg0N/2YGdjgLOjacy/J1AQ3mZgarOIw5Npz08nUBDfPOBsI4ozk2nPTyjAEN9OUGqzgLOjacy/KeAQ3ymvkePFc5nGSL/q4NDf8b+R48jDmcZGL+rg0N/zL5hjyjOZxkYv7GDQ3/mvmdPIw5nGSL/tcNDf/m+B48CzqcNsvyrg0N/xv5nTwLOpw2y/LXDQ3/MvmGPKM5nDbi8tcNDf8b+R48jDmcNvTyrg0N/5r50jwLOspky/KL/g3/mvmdPIw5ymT08ov+Df8y+YY8oznKZPTydP4N/xv5nTwLOspky/Ji/g3/5vgePFVHtxvF764NDf8b+R481Ee3G5zvrg0N/zL5hjy9R7cbnO/GDQ3/G/mdPFVHtxvF79cNDf+a+R48CUjlG4v+rg0N/5r5nTzUR+Ubi/7XDQ3/MvmGPL1H5Rt0/tcNDf8b+R481EflG2L+rg0N/5r50jxVR+VJxe+L/g3/G/mdPFVH5UnF72L+Df8y+YY8vUflSa3vYv4N/5r5nTzUR+VJnO+L/g3/ZgYePAlIGxt1Aa4NDf/lBh481EcbG54Brg0N/84Ghjy9RxsbngHGDQ3/ZgadPNRHGxt1AdcNDf8aBx48VUdJG8Xvrg0N/+UGnTxVR0kbxe/XDQ3/zgaGPL1HSRut79cNDf/lBh481EdJG5zvrg0N/2YG0jxVRxtJxe91AQ3/ZgadPNRHG0mc73UBDf/OBoY8vUcbSZzvjAEN/+UGnTxVRxtJxe+eAQ3/ZgYePFc5ZGR1Aa4NDf9mBp08jDlkZHUB1w0N/84GhjyjOWRkjAHXDQ3/5QYePIw5ZGSeAa4NDf9mBtI8Czo2ZMvydQEN/+UGnTwLOjZky/KeAQ3/zgaGPKM5NmTi8p4BDf9mBp08jDk2ZPTydQEN/xoHHjwLOmQ2y/KuDQ3/5QYePIw5ZDb08q4NDf/OBoY8ozlkNvTyxg0N/+UGnTwLOmQ2y/LXDQ3/mvkqOVc5WoGL/gINDfxmBio5VzlagXUBAg0N/2YGqziMOVqBdQHZDA3/mvmrOIw5WoGL/tkMDfqa+as4jDklgfTyi/4N7WYGqziMOSWB9PJ1AQ3qZgZ2OAs6JYHL8nUBDdya+XY4Czolgcvyi/4N3WYGdjhVRyWmxe91AQ31ZgZ2OAs6JabL8nUBDeTlBqs4CzolpsvyngEN6+UGqzhVRyWmxe+eAQ385QarOFVHWtvF79kMDf/lBqs4Czpa28vy2QwN/xoHKjkLOlrby/ICDQ3/GgcqOVVHWtvF7wINDf+a+XY4VUcApsXvi/4N8mYGdjhVRwCmxe91AQ35ZgarONRHAKac73UBDfya+as41EcAppzvi/4N+Zr5qzjURwDbi/7ZDA3/ZgarONRHANt1AdkMDf9mBio5CUgA23UBAg0N/5r5KjkJSADbi/4CDQ3/mvl2OAs626bL8ov+Deaa+XY4VUfbpsXvi/4N+Bv5qzhVR9umxe9i/g35G/mrOAs626bL8mL+DfEb+as4Czqm28vy2QwN/xv5qzhVR6bbxe/ZDA3/5vgqOVVHptvF7wINDf/m+Co5Czqm28vyAg0N/5r50jwLOiV/y/KL/g3/ZgbSPAs6JX/L8nUBDf9mBp08jDklf/TydQEN/5r5nTyMOSV/9PKL/g3/mvmdPIw5Wn+L/tcNDf9mBp08jDlaf3UB1w0N/2YGHjxXOVp/dQGuDQ3/mvkePFc5Wn+L/q4NDf/m+B48CzqmJcvyrg0N/+b4HjxVR6Ylxe+uDQ3/G/mdPFVHpiXF79cNDf8b+Z08CzqmJcvy1w0N/xv5nTwLOttay/Ji/g3/G/mdPFVH21rF72L+Df+a+dI8VUfbWsXvi/4N/5r50jwLOttay/KL/g3/mvkePAlIACWL/q4NDf9mBh48CUgAJXUBrg0N/2YGnTzURwAldQHXDQ3/mvmdPNRHACWL/tcNDf+a+Z081EcAWpzvi/4N/2YGnTzURwBanO91AQ3/ZgbSPFVHAFrF73UBDf+a+dI8VUcAWsXvi/4N/xoHHjxVR1olxe+uDQ3/GgcePAs6WiXL8q4NDf/lBp08CzpaJcvy1w0N/+UGnTxVR1olxe/XDQ3/5QadPFVHJVrF754BDf/lBp08CzolWsvyngEN/2YG0jwLOiVay/J1AQ3/ZgbSPFVHJVrF73UBDf/m+Co5CzqBJcvyAg0N/+b4HjwLOoEly/KuDQ3/G/kePIw5gSX08q4NDf8b+So5jDmBJfTyAg0N/xv5KjmMOYGmYv4CDQ3/G/kePIw5gaZi/q4NDf+a+R48VzmBpov+rg0N/5r5KjlXOYGmi/4CDQ3/mvkqOQlI2wCL/gINDf+a+R48CUjbAIv+rg0N/xv5HjzUR9sAYv6uDQ3/G/kqOdRH2wBi/gINDf8b+So51EemAJzvAg0N/xv5HjzUR6YAnO+uDQ3/5vgePFVHpgDF764NDf/m+Co5VUemAMXvAg0N/xoHKjlVR1oAxe8CDQ3/GgcePFVHWgDF764NDf/lBh481EdaAJzvrg0N/+UGKjnUR1oAnO8CDQ3/5QYqOdRHJQCeAQINDf/lBh481EclAJ4Brg0N/2YGHjwJSCUAdQGuDQ3/ZgYqOQlIJQB1AQINDf9mBio5Vzl/WnUBAg0N/2YGHjxXOX9adQGuDQ3/5QYePIw5f1qeAa4NDf/lBio5jDl/Wp4BAg0N/+UGKjmMOX/b9PICDQ3/5QYePIw5f9v08q4NDf8aBx48Czp/28vyrg0N/xoHKjkLOn/by/ICDQ3/ZgYqOVc5f391AQINDf+a+So5Vzl/f4v+Ag0N/5r5HjxXOX9/i/6uDQ3/ZgYePFc5f391Aa4NDf9mBnY4CzoAgcvydQENyWYGdjhVRwCBxe91AQ3tmvl2OFVHAIHF74v+Dema+XY4CzoAgcvyi/4NzOb4KjkLOoEAy/ICDQ3/5vgqOVVHgQDF7wINDf/m+B48VUeBAMXvrg0N/+b4HjwLOoEAy/KuDQ3/mvkqOQlIAACL/gINDf9mBio5CUgAAHUBAg0N/2YGHjwJSAAAdQGuDQ3/mvkePAlIAACL/q4NDf8aByo5VUd/AMXvAg0N/xoHKjkLOn8Ay/ICDQ3/GgcePAs6fwDL8q4NDf8aBx48VUd/AMXvrg0N/5r50jwLOgB/y/KL/g3/mvnSPFVHAH/F74v+Df9mBtI8VUcAf8XvdQEN/2YG0jwLOgB/y/J1AQ3/9vQoIwYfPz8AAAAABvks8/0jBx8KdAAAdQAG5yzz6yMDKQp0ABB1AAbQ9vQWIwIpPz8AEAAABvFF8XsjBh/MSgAA6gAG80XxaSMCKcxKABDqAAbAI/DdIQMfnBsAAGABBv8j8Msh/yicGwAQYAEGc0/w5h8AH6nXAADVAQb/T/DUH/woqdcAENUBBoK08YEe/R7XqQAASgIG7LTxbx75KNepABBKAgblq/NVHv0eG5wAAL8CBu2r80Me+SgbnAAQvwIG/0n1dx//HkvLAAA1AwbzSfVlH/soS8sAEDUDBv/L9V4hAh91CgAAqgMG/8v1TCH+KHUKABCqAwb/9vQoIwYfPz8AAB8EBvn29BYjAik/PwAQHwQG8fb0KCMGH4J/jAQACAb/y/VeIQIfgn+8BJgHBvxJ9Xcf/x6Cf50EKQcG56vzVR79HoJ/PwTnBgbVtPGBHv0egn/MA/EGBttP8OYfAB+Cf3wDQgcG8yPw3SEDH4J/cwO1Bwb+RfF7IwYfgn+1AxMIBv8s8/0jBx+CfyQEMQgG/8v1TCH+KAD/AgeUBwb/9vQWIwIpAP/SBvwHBvss8+sjAykA/2oGLAgG9UXxaSMCKQD/+wUPCAbqI/DLIf8oAP+4BbEHBspP8NQf/CgA/8EFPgcG0LTxbx75KAD/EgbtBgbzq/NDHvkoAP+EBuMGBv9J9WUf+ygA/+MGJQcG/x4PKCMGHz8/AAAAAAb5VA39IwcfCnQAAHUABudUDesjAykKdAAQdQAGzR4PFiMCKT8/ABAAAAawbQt7IwYfzEoAAOoABvNtC2kjAinMSgAQ6gAG50sK3SEDH5wbAABgAQb/SwrLIf8onBsAEGABBv93CuYfAB+p1wAA1QEG+ncK1B/8KKnXABDVAQb/3AuBHv0e16kAAEoCBuzcC28e+SjXqQAQSgIG/9MNVR79HhucAAC/Agbv0w1DHvkoG5wAEL8CBvRxD3cf/x5LywAANQMG+3EPZR/7KEvLABA1Awad8w9eIQIfdQoAAKoDBv/zD0wh/ih1CgAQqgMGZx4PKCMGHz8/AAAfBAb5Hg8WIwIpPz8AEB8EBrAeDygjBh+Cf4AKAAgG//MPXiECH4J/sAqYBwb9cQ93H/8egn+RCikHBuzTDVUe/R6CfzMK5wYG1dwLgR79HoJ/wAnxBgbbdwrmHwAfgn9vCUIHBvFLCt0hAx+Cf2YJtQcG/W0LeyMGH4J/qQkTCAb/VA39Iwcfgn8YCjEIBv/zD0wh/igA//UMlAcGwB4PFiMCKQD/xQz8BwbgVA3rIwMpAP9eDCwIBvFtC2kjAikA/+4LDwgG+UsKyyH/KAD/rAuxBwb/dwrUH/woAP+1Cz4HBv/cC28e+SgA/wYM7QYG/9MNQx75KAD/eAzjBgb3cQ9lH/soAP/XDCUHBtew+rYWAKdAAAAAAAAIZsT6thaDpn8rAAAfAAiBxPqMHIOmfysAEB8ACP+w+owcAKdAAAAQAAAI/1P6thZJpoFuAAA+AAhsU/qMHEmmgW4AED4ACP/5+bYWo6aBEQAAXQAIZvn5jByjpoERABBdAAj/M/q2FhSn1QAAAHwACIwz+owcFKfVAAAQfAAIZbD6thYAp0AAAACaAAhmsPqMHACnQAAAEJoACP+w+rYWAKcAgYrqKwUIaDP6thYUpwCBcuorBQhs+fm2FqOmAIFL6isFCGdT+rYWSaYAgUvqKwUIZsT6thaDpgCBcuorBQhmM/qMHBSnAH9y6n8GCFuw+owcAKcAf4rqfwYI9sT6jByDpgB/cup/Bgj2U/qMHEmmAH9L6n8GCP/5+Ywco6YAf0vqfwYI5HD1qBVer0AAAAAAAAhshPWoFeGufysAAB8ACHuE9X4b4a5/KwAQHwAI2HD1fhter0AAABAAAAj6E/WoFaeugW4AAD4ACHgT9X4bp66BbgAQPgAI5Ln0qBUBr4ERAABdAAhiufR+GwGvgREAEF0ACP/y9KgVcq/VAAAAfAAIivL0fhtyr9UAABB8AAhmcPWoFV6vQAAAAJoACGxw9X4bXq9AAAAQmgAI+nD1qBVerwCBQOvuBAhm8vSoFXKvAIEo6+4ECGy59KgVAa8AgQHr7gQIZhP1qBWnrgCBAevuBAhmhPWoFeGuAIEo6+4ECGTy9H4bcq8AfyjrQgYIWnD1fhterwB/QOtCBgjbhPV+G+GuAH8o60IGCFwT9X4bp64AfwHrQgYIxrn0fhsBrwB/AetCBgjte/EcFKK5QAAAAAAACHCP8RwUJbl/KwAAHwAIdo/x8hkluX8rABAfAAjke/HyGaK5QAAAEAAACPce8RwU67iBbgAAPgAIfR7x8hnruIFuABA+AAhcxPAcFEW5gREAAF0ACGHE8PIZRbmBEQAQXQAI//7wHBS2udUAAAB8AAiJ/vDyGba51QAAEHwACGl78RwUorlAAAAAmgAIcHvx8hmiuUAAABCaAAj3e/EcFKK5AIGv7JMECGT+8BwUtrkAgZfskwQIacTwHBRFuQCBcOyTBAhkHvEcFOu4AIFw7JMECGWP8RwUJbkAgZfskwQIYv7w8hm2uQB/l+znBQhbe/HyGaK5AH+v7OcFCNGP8fIZJbkAf5fs5wUIvB7x8hnruAB/cOznBQhbxPDyGUW5AH9w7OcFCO2b7jIT/sZAAAAAAAAIca7uMhOBxn8rAAAfAAhyru4IGYHGfysAEB8ACIib7ggZ/sZAAAAQAAAIkz3uMhNHxoFuAAA+AAiAPe4IGUfGgW4AED4ACF/j7TITocaBEQAAXQAIYePtCBmhxoERABBdAAj/He4yExLH1QAAAHwACIgd7ggZEsfVAAAQfAAIaZvuMhP+xkAAAACaAAhxm+4IGf7GQAAAEJoACJOb7jIT/sYAgRLvXgQIZB3uMhMSxwCB+u5eBAhp4+0yE6HGAIHT7l4ECGQ97jITR8YAgdPuXgQIZq7uMhOBxgCB+u5eBAhiHe4IGRLHAH/67rIFCFub7ggZ/sYAfxLvsgUIpK7uCBmBxgB/+u6yBQiePe4IGUfGAH/T7rIFCFzj7QgZocYAf9PusgUI4I7rSBLw1z8AAAAAAAhzoutIEnPXfysAAB8ACHGi6x4Yc9d/KwAQHwAI+o7rHhjw1z8AABAAAAj3MetIEjnXgW4AAD4ACIMx6x4YOdeBbgAQPgAIYdfqSBKT14ERAABdAAhg1+oeGJPXgREAEF0ACP8R60gSBNjVAAAAfAAIgBHrHhgE2NUAABB8AAhajutIEvDXPwAAAJoACHOO6x4Y8Nc/AAAQmgAI947rSBLw1wCBO/IpBAhjEetIEgTYAIEj8ikECGjX6kgSk9cAgfzxKQQIZDHrSBI51wCB/PEpBAhmoutIEnPXAIEj8ikECGIR6x4YBNgAfyPyfQUIWY7rHhjw1wB/O/J9BQi8ouseGHPXAH8j8n0FCM8x6x4YOdcAf/zxfQUIXNfqHhiT1wB//PF9BQjtjusAEoDqPwAAAAAACHKi6wASA+p/KwAAHwAIaaLr1hcD6n8rABAfAAj3juvWF4DqPwAAEAAACPMx6wASyemBbgAAPgAIhDHr1hfJ6YFuABA+AAhk1+oAEiPqgREAAF0ACGLX6tYXI+qBEQAQXQAI/xHrABKU6tUAAAB8AAiAEevWF5Tq1QAAEHwACFuO6wASgOo/AAAAmgAIco7r1heA6j8AABCaAAjzjusAEoDqAIF19hkECGMR6wASlOoAgV32GQQIaNfqABIj6gCBNvYZBAhlMesAEsnpAIE29hkECGai6wASA+oAgV32GQQIYhHr1heU6gB/XfZtBQhZjuvWF4DqAH919m0FCLui69YXA+oAf132bQUI2DHr1hfJ6QB/NvZtBQhc1+rWFyPqAH829m0FCO2O69wRhAQ/AAAAAAAIcqLr3BEHBH8rAAAfAAhpouuyFwcEfysAEB8ACPeO67IXhAQ/AAAQAAAI9THr3BHNA4FuAAA+AAiFMeuyF80DgW4AED4ACGTX6twRJwSBEQAAXQAIYtfqshcnBIERABBdAAj/EevcEZgE1QAAAHwACIAR67IXmATVAAAQfAAIW47r3BGEBD8AAACaAAhyjuuyF4QEPwAAEJoACPWO69wRhAQAgWD8EAQIYxHr3BGYBACBSPwQBAho1+rcEScEAIEh/BAECGUx69wRzQMAgSH8EAQIZqLr3BEHBACBSPwQBAhjEeuyF5gEAH9I/GQFCFqO67IXhAQAf2D8ZAUIvKLrshcHBAB/SPxkBQjYMeuyF80DAH8h/GQFCFzX6rIXJwQAfyH8ZAUI7Y7r3BG4Gz8AAAAAAAhxouvcETsbfysAAB8ACGmi67IXOxt/KwAQHwAI947rshe4Gz8AABAAAAj1MevcEQEbgW4AAD4ACIUx67IXARuBbgAQPgAIZNfq3BFbG4ERAABdAAhi1+qyF1sbgREAEF0ACP8R69wRzBvVAAAAfAAIgRHrshfMG9UAABB8AAhbjuvcEbgbPwAAAJoACHGO67IXuBs/AAAQmgAI9Y7r3BG4GwCBqAEQBAhjEevcEcwbAIGQARAECGfX6twRWxsAgWkBEAQIZTHr3BEBGwCBaQEQBAhmouvcETsbAIGQARAECGMR67IXzBsAf5ABZAUIWo7rshe4GwB/qAFkBQi8ouuyFzsbAH+QAWQFCNgx67IXARsAf2kBZAUIXNfqshdbGwB/aQFkBQjtjutIEowvPwAAAAAACHGi60gSDy9/KwAAHwAIaaLrHhgPL38rABAfAAj9juseGIwvPwAAEAAACP4x60gS1S6BbgAAPgAIhTHrHhjVLoFuABA+AAhl1+pIEi8vgREAAF0ACGLX6h4YLy+BEQAQXQAI/xHrSBKgL9UAAAB8AAiBEeseGKAv1QAAEHwACFuO60gSjC8/AAAAmgAIcY7rHhiMLz8AABCaAAj+jutIEowvAIErBikECGIR60gSoC8AgRMGKQQIZ9fqSBIvLwCB7AUpBAhlMetIEtUuAIHsBSkECGei60gSDy8AgRMGKQQIYxHrHhigLwB/EwZ9BQhajuseGIwvAH8rBn0FCL2i6x4YDy8AfxMGfQUI2jHrHhjVLgB/7AV9BQhc1+oeGC8vAH/sBX0FCO2O68YSYDo/AAAAAAAIeaLrxhLjOX8rAAAfAAhpouucGOM5fysAEB8ACP2O65wYYDo/AAAQAAAI4jHrxhKpOYFuAAA+AAiFMeucGKk5gW4AED4ACGXX6sYSAzqBEQAAXQAIYtfqnBgDOoERABBdAAj/EevGEnQ61QAAAHwACH0R65wYdDrVAAAQfAAI447rxhJgOj8AAACaAAh5juucGGA6PwAAEJoACOKO68YSYDoAgaIIRgQIYhHrxhJ0OgCBighGBAhm1+rGEgM6AIFjCEYECGYx68YSqTkAgWMIRgQIZ6LrxhLjOQCBighGBAhjEeucGHQ6AH+KCJoFCLKO65wYYDoAf6IImgUIqKLrnBjjOQB/igiaBQjaMeucGKk5AH9jCJoFCFvX6pwYAzoAf2MImgUI7QrtjBMURD8AAAAAAAh+Hu2ME5dDfysAAB8ACGUe7WIZl0N/KwAQHwAI+ArtYhkURD8AABAAAAjireyME11DgW4AAD4ACImt7GIZXUOBbgAQPgAIZlPsjBO3Q4ERAABdAAhmU+xiGbdDgREAEF0ACP+N7IwTKETVAAAAfAAIeo3sYhkoRNUAABB8AAjsCu2MExREPwAAAJoACH4K7WIZFEQ/AAAQmgAI4grtjBMURACBLQtzBAhjjeyMEyhEAIEVC3MECGZT7IwTt0MAge8KcwQIaK3sjBNdQwCB7wpzBAhoHu2ME5dDAIEVC3MECGON7GIZKEQAfxULxwUIvQrtYhkURAB/LQvHBQhaHu1iGZdDAH8VC8cFCOOt7GIZXUMAf+8KxwUIW1PsYhm3QwB/7wrHBQjkIu6wExJJPwAAAAAACPM27rATlUh/KwAAHwAIYzbuhhmVSH8rABAfAAj/Iu6GGRJJPwAAEAAACP/F7bATW0iBbgAAPgAIiMXthhlbSIFuABA+AAhna+2wE7VIgREAAF0ACGhr7YYZtUiBEQAQXQAI/6XtsBMmSdUAAAB8AAj/pe2GGSZJ1QAAEHwACP8i7rATEkk/AAAAmgAI8yLuhhkSST8AABCaAAj/Iu6wExJJAIGQDHsECNWl7bATJkkAgXgMewQI3mvtsBO1SACBUQx7BAhjxe2wE1tIAIFRDHsECGY27rATlUgAgXgMewQIXqXthhkmSQB/eAzPBQj/Iu6GGRJJAH+QDM8FCP827oYZlUgAf3gMzwUI7cXthhlbSAB/UQzPBQhca+2GGbVIAH9RDM8FCNvpBbYWAKdAAAAAAAAIjP0FthaDpn8rAAAfAAhi/QWMHIOmfysAEB8ACP/pBYwcAKdAAAAQAAAIZYsFthZJpoFuAAA+AAh6iwWMHEmmgW4AED4ACP8yBbYWo6aBEQAAXQAIejIFjByjpoERABBdAAj/awW2FhSn1QAAAHwACHBrBYwcFKfVAAAQfAAI/+kFthYAp0AAAACaAAiM6QWMHACnQAAAEJoACGXpBbYWAKcAgRjtKwUIa2sFthYUpwCBAO0rBQhkMgW2FqOmAIHZ7CsFCGGLBbYWSaYAgdnsKwUIZf0FthaDpgCBAO0rBQhmawWMHBSnAH8A7X8GCOPpBYwcAKcAfxjtfwYIWv0FjByDpgB/AO1/Bgj2iwWMHEmmAH/Z7H8GCP8yBYwco6YAf9nsfwYI/ykLqBVerz8AAAAAAAiHPQuoFeGufysAAB8ACGA9C34b4a5/KwAQHwAI/ykLfhterz8AABAAAAhczAqoFaeugW4AAD4ACIDMCn4bp66BbgAQPgAIX3IKqBUBr4ERAABdAAhycgp+GwGvgREAEF0ACO6rCqgVcq/VAAAAfAAIdasKfhtyr9UAABB8AAjuKQuoFV6vPwAAAJoACIcpC34bXq8/AAAQmgAIXCkLqBVerwCBMfDuBAhrqwqoFXKvAIEZ8O4ECGVyCqgVAa8AgfLv7gQIYMwKqBWnrgCB8u/uBAhlPQuoFeGuAIEZ8O4ECGarCn4bcq8AfxnwQgYI2SkLfhterwB/MfBCBghZPQt+G+GuAH8Z8EIGCOTMCn4bp64Af/LvQgYIXnIKfhsBrwB/8u9CBgjQHg8cFKK5PwAAAAAACH8yDxwUJbl/KwAAHwAIYTIP8hkluX8rABAfAAj/Hg/yGaK5PwAAEAAACOLADhwU67iBbgAAPgAIhMAO8hnruIFuABA+AAhkZw4cFEW5gREAAF0ACGlnDvIZRbmBEQAQXQAI/6AOHBS2udUAAAB8AAh5oA7yGba51QAAEHwACOQeDxwUork/AAAAmgAIfx4P8hmiuT8AABCaAAjiHg8cFKK5AIFt85MECGmgDhwUtrkAgVXzkwQIZGcOHBRFuQCBL/OTBAhewA4cFOu4AIEv85MECGQyDxwUJbkAgVXzkwQIZaAO8hm2uQB/VfPnBQjGHg/yGaK5AH9t8+cFCFkyD/IZJbkAf1Xz5wUI5MAO8hnruAB/L/PnBQhfZw7yGUW5AH8v8+cFCNr+ETIT/sY/AAAAAAAIfhISMhOBxn8rAAAfAAhjEhIIGYHGfysAEB8ACP/+EQgZ/sY/AAAQAAAI46ERMhNHxoFuAAA+AAiGoREIGUfGgW4AED4ACGpHETITocaBEQAAXQAIZkcRCBmhxoERABBdAAh+gREyExLH1QAAAHwACHmBEQgZEsfVAAAQfAAImv4RMhP+xj8AAACaAAh+/hEIGf7GPwAAEJoACOP+ETIT/sYAgR/3XgQIaYERMhMSxwCBB/deBAhkRxEyE6HGAIHg9l4ECF+hETITR8YAgeD2XgQIZRISMhOBxgCBB/deBAhmgREIGRLHAH8H97IFCI3+EQgZ/sYAfx/3sgUIWBISCBmBxgB/B/eyBQjcoREIGUfGAH/g9rIFCF5HEQgZocYAf+D2sgUIpgoVSBLw1z8AAAAAAAh3HhVIEnPXfysAAB8ACGMeFR4Yc9d/KwAQHwAI/woVHhjw1z8AABAAAAj5rRRIEjnXgW4AAD4ACIitFB4YOdeBbgAQPgAIaVMUSBKT14ERAABdAAhlUxQeGJPXgREAEF0ACPqNFEgSBNjVAAAAfAAIgo0UHhgE2NUAABB8AAhbChVIEvDXPwAAAJoACHcKFR4Y8Nc/AAAQmgAI+QoVSBLw1wCBrPspBAhojRRIEgTYAIGU+ykECGNTFEgSk9cAgW37KQQIX60USBI51wCBbfspBAhmHhVIEnPXAIGU+ykECGaNFB4YBNgAf5T7fQUIWQoVHhjw1wB/rPt9BQi9HhUeGHPXAH+U+30FCOOtFB4YOdcAf237fQUIXVMUHhiT1wB/bft9BQjaChUAEoDqPwAAAAAACHYeFQASA+p/KwAAHwAIah4V1hcD6n8rABAfAAj/ChXWF4DqPwAAEAAACPmtFAASyemBbgAAPgAIhq0U1hfJ6YFuABA+AAhkUxQAEiPqgREAAF0ACGNTFNYXI+qBEQAQXQAI9o0UABKU6tUAAAB8AAiBjRTWF5Tq1QAAEHwACFsKFQASgOo/AAAAmgAIdgoV1heA6j8AABCaAAj5ChUAEoDqAIHl/xkECGmNFAASlOoAgc3/GQQIY1MUABIj6gCBpv8ZBAhfrRQAEsnpAIGm/xkECGQeFQASA+oAgc3/GQQIZ40U1heU6gB/zf9tBQhZChXWF4DqAH/l/20FCLQeFdYXA+oAf83/bQUI2q0U1hfJ6QB/pv9tBQhcUxTWFyPqAH+m/20FCOwKFdwRhAQ/AAAAAAAIdh4V3BEHBH8rAAAfAAhqHhWyFwcEfysAEB8ACP8KFbIXhAQ/AAAQAAAI+a0U3BHNA4FuAAA+AAiGrRSyF80DgW4AED4ACGRTFNwRJwSBEQAAXQAIY1MUshcnBIERABBdAAj4jRTcEZgE1QAAAHwACIGNFLIXmATVAAAQfAAIWwoV3BGEBD8AAACaAAh2ChWyF4QEPwAAEJoACPkKFdwRhAQAgdEFEAQIaI0U3BGYBACBuQUQBAhjUxTcEScEAIGSBRAECF+tFNwRzQMAgZIFEAQIZR4V3BEHBACBuQUQBAhnjRSyF5gEAH+5BWQFCFoKFbIXhAQAf9EFZAUItB4VshcHBAB/uQVkBQjarRSyF80DAH+SBWQFCFxTFLIXJwQAf5IFZAUI7AoV3BG4Gz8AAAAAAAh1HhXcETsbfysAAB8ACGoeFbIXOxt/KwAQHwAI/woVshe4Gz8AABAAAAj5rRTcEQEbgW4AAD4ACIatFLIXARuBbgAQPgAIZFMU3BFbG4ERAABdAAhjUxSyF1sbgREAEF0ACPiNFNwRzBvVAAAAfAAIgI0UshfMG9UAABB8AAhbChXcEbgbPwAAAJoACHUKFbIXuBs/AAAQmgAI+QoV3BG4GwCBGQsQBAhojRTcEcwbAIEACxAECGNTFNwRWxsAgdoKEAQIX60U3BEBGwCB2goQBAhlHhXcETsbAIEACxAECGeNFLIXzBsAfwALZAUIWgoVshe4GwB/GQtkBQi0HhWyFzsbAH8AC2QFCNqtFLIXARsAf9oKZAUIXFMUshdbGwB/2gpkBQjsChVIEowvPwAAAAAACHQeFUgSDy9/KwAAHwAIah4VHhgPL38rABAfAAj/ChUeGIwvPwAAEAAACP+tFEgS1S6BbgAAPgAIhq0UHhjVLoFuABA+AAhlUxRIEi8vgREAAF0ACGNTFB4YLy+BEQAQXQAI/Y0USBKgL9UAAAB8AAh+jRQeGKAv1QAAEHwACFsKFUgSjC8/AAAAmgAIdAoVHhiMLz8AABCaAAj/ChVIEowvAIGcDykECGiNFEgSoC8AgYQPKQQIYlMUSBIvLwCBXQ8pBAhfrRRIEtUuAIFdDykECGceFUgSDy8AgYQPKQQIaI0UHhigLwB/hA99BQhaChUeGIwvAH+cD30FCLQeFR4YDy8Af4QPfQUI2q0UHhjVLgB/XQ99BQhcUxQeGC8vAH9dD30FCO0KFcYSYDo/AAAAAAAIbB4VxhLjOX8rAAAfAAhqHhWcGOM5fysAEB8ACP8KFZwYYDo/AAAQAAAI/60UxhKpOYFuAAA+AAiHrRScGKk5gW4AED4ACGVTFMYSAzqBEQAAXQAIY1MUnBgDOoERABBdAAj9jRTGEnQ61QAAAHwACIKNFJwYdDrVAAAQfAAIYwoVxhJgOj8AAACaAAhsChWcGGA6PwAAEJoACP8KFcYSYDoAgRISRgQIZ40UxhJ0OgCB+hFGBAhiUxTGEgM6AIHTEUYECGCtFMYSqTkAgdMRRgQIaB4VxhLjOQCB+hFGBAhojRScGHQ6AH/6EZoFCF0KFZwYYDoAfxISmgUI0B4VnBjjOQB/+hGaBQjarRScGKk5AH/TEZoFCFtTFJwYAzoAf9MRmgUI7Y4TjBMUREAAAAAAAAhuohOME5dDfysAAB8ACHCiE2IZl0N/KwAQHwAI/44TYhkUREAAABAAAAj3MROME11DgW4AAD4ACIQxE2IZXUOBbgAQPgAIYdcSjBO3Q4ERAABdAAhi1xJiGbdDgREAEF0ACPkRE4wTKETVAAAAfAAIhxETYhkoRNUAABB8AAhpjhOMExREQAAAAJoACG6OE2IZFERAAAAQmgAI944TjBMURACB8RNzBAhpEROMEyhEAIHZE3MECGTXEowTt0MAgbITcwQIYDETjBNdQwCBshNzBAhnohOME5dDAIHZE3MECGsRE2IZKEQAf9kTxwUIXI4TYhkURAB/8RPHBQjRohNiGZdDAH/ZE8cFCNoxE2IZXUMAf7ITxwUIWtcSYhm3QwB/shPHBQjrdhKwExJJPwAAAAAACP+KErATlUh/KwAAHwAIc4oShhmVSH8rABAfAAj/dhKGGRJJPwAAEAAACP8ZErATW0iBbgAAPgAIgRkShhlbSIFuABA+AAhfvxGwE7VIgREAAF0ACJ6/EYYZtUiBEQAQXQAI//kRsBMmSdUAAAB8AAj/+RGGGSZJ1QAAEHwACP92ErATEkk/AAAAmgAI/3YShhkSST8AABCaAAj/dhKwExJJAIHUFHsECM35EbATJkkAgbwUewQIz78RsBO1SACBlRR7BAiYGRKwE1tIAIGVFHsECGOKErATlUgAgbwUewQIZ/kRhhkmSQB/vBTPBQj/dhKGGRJJAH/UFM8FCP+KEoYZlUgAf7wUzwUI0BkShhlbSAB/lRTPBQhbvxGGGbVIAH+VFM8FCPaa+sIc3aYuLgAAAAAI/zL6zxydpr5SAAAfAAj/7vTAGwGvvU10AR8ACP9c9bUbNq8vMXQBAAAI/y76VhyLpq+vAAA+AAhZ6/RHG+6urrN0AT4ACFmV+kkcy6YtwwAAXQAIY1n1PBsjrzDBdAFdAAhimvrCHN2mLi4AAHwACP9c9bUbNq8vMXQBfAAI//bwMxpMub1H6QIfAAj/bPErGm25NjPpAgAACP/y8LkZP7mzuOkCPgAIW2fxsRlguTW/6QJdAAhgbPErGm25NjPpAnwACP8V7kgZq8bARl0EHwAI+43uQRnCxjo2XQQAAAilEO7PGKLGtrxdBD4ACFyH7sgYucY4wF0EXQAIX43uQRnCxjo2XQR8AAilCOteGKHXwELRBR8ACP+C61gYq9c9OtEFAAAI/ALr5Bed17nB0QU+AAhcfOveF6fXObzRBV0ACGCC61gYq9c9OtEFfAAI/AjrFhg16sRCRgcfAAj/gusQGDXqQjxGBwAACPsC65wXM+q9w0YHPgAIXHzrlhcz6j29RgddAAhggusQGDXqQjxGB3wACPsI6/IXOATDQroIHwAI/4Lr7Bc4BEI8uggAAAj7Aut4FzgEvsO6CD4ACFx863IXOAQ9vboIXQAIYILr7Bc4BEI8ugh8AAj7COvyF2sbw0MvCh8ACP+C6+wXaxtDPS8KAAAI+wLreBdtG77ELwo+AAhcfOtyF20bPL4vCl0ACF+C6+wXaxtDPS8KfAAI+wjrXhg+L8JDowsfAAj/gutYGD4vRD2jCwAACP4C6+QXQi+/xKMLPgAIXHzr3hdCLzu/owtdAAhfgutYGD4vRD2jC3wACP4I69wYFDrCQBcNHwAI/4Lr1hgMOkVCFw0AAAj+AutiGBw6wcgXDT4ACFx861wYFDo7vBcNXQAIYILr1hgMOkVCFw18AAj+hOyiGc5Dxz+MDh8ACP/97JwZuUNIRYwOAAAI/H/sKBnXQ8TLjA4+AAhb+OwiGcJDP7mMDl0ACF/97JwZuUNIRYwOfAAI/J3txhnRSMk+ABAfAAj/FO7AGbdISUQAEAAACP+X7UwZ1UjFygAQPgAIXA/uRhm7SEG4ABBdAAhgFO7AGbdISUQAEHwACP+V+kkcy6Z2UnjqcAYIXS76VhyLpnZSUupzBghcMvrPHJ2mdlJX6o4GCO2a+sIc3aZ2Un3qiwYI9hTuwBm3SBYDeAzcBQjtne3GGdFIFgNjDN0FCO2X7UwZ1UgWA2IMwgUIXQ/uRhm7SBYDeAzABQhe1gXGHJemTEwAAAAACP9vBcwc2abYNwAAHwAI/60Kvhszr9g7dAEfAAj/Ggu3G/yuTUd0AQAACP9jBVIc0abNzQAAPgAIW58KRRsor8rLdAE+AAhdygVMHI+mSKkAAF0ACGEMCz4b8a5JrXQBXQAIZdYFxhyXpkxMAAB8AAj/Ggu3G/yuTUd0AXwACP+dDjMabLnRPOkCHwAI/xIPKhpJuUxA6QIAAAj/kQ66GWO5xMjpAj4ACFwGD7EZQLlFsekCXQAIZRIPKhpJuUxA6QJ8AAj/exFKGcHGzT5dBB8ACKrzEUAZqcZJP10EAAAI+3ER0Bi7xsHJXQQ+AAhb6BHGGKPGQbVdBF0ACGHzEUAZqcZJP10EfAAI+4YUYBir18tD0QUfAAj9ABVWGKDXSDvRBQAACP98FOYXqNfAxdEFPgAIXPYU3Bed10C50QVdAAhgABVWGKDXSDvRBXwACP+GFBgYNerGREYHHwAI+gAVDhg16kQ6RgcAAAj/fBSeFzPqu8VGBz4ACFv2FJQXM+o7u0YHXQAIYAAVDhg16kQ6Rgd8AAj/hhT0FzgExkS6CB8ACPwAFeoXOARFOroIAAAI/3wUehc4BLvFugg+AAhb9hRwFzgEOru6CF0ACGAAFeoXOARFOroIfAAI/4YU9BdrG8VFLwofAAj6ABXqF2sbRTsvCgAACP98FHoXbRu8xi8KPgAIW/YUcBdtGzq8LwpdAAhgABXqF2sbRTsvCnwACP+GFGAYPi/ERaMLHwAI/gAVVhg+L0Y7owsAAAj/fBTmF0IvvcajCz4ACFv2FNwXQi85vKMLXQAIYAAVVhg+L0Y7owt8AAj/hhTdGAw6wkoXDR8ACP4AFdQYFTpFOBcNAAAI/3wUZBgTOr3DFw0+AAhc9hRbGBw6OMEXDV0ACF8AFdQYFTpFOBcNfAAI/wsToxm6Q8BMjA4fAAj8gxObGdBDPzeMDgAACP8BEykZwEO4wIwOPgAIXHkTIRnWQzXEjA5dAAhegxObGdBDPzeMDnwACP/zEccZuEi+SwAQHwAI/2oSvxnSSD02ABAAAAj/6hFNGbpIt74AED4ACFxhEkUZ1Eg0wwAQXQAIX2oSvxnSSD02ABB8AAj/ygVMHI+milL37HAGCF1jBVIc0aaKUu7scgYIXW8FzBzZpopS8+yNBgjt1gXGHJemilL77IwGCPZqEr8Z0kjqA8MU3AUI7fMRxxm4SOoDohTeBQjt6hFNGbpI6gOgFMIFCF1hEkUZ1EjqA8EUwAUIXtL/VEc4KrRZAAAAAAqGMgAFRx0qcK8AACAACnT47lE0hSJwrwAQIAAK0ZjuoDSgIrRZABAAAAr8LgDYRpQqJs0AAEAACn307iQ0/CImzQAQQAAKqc7/J0evKtIPAABhAAp9lO5zNBcj0g8AEGEACujS/1RHOCq0WQAAgQAKhpjuoDSgIrRZABCBAAr8zv8nR68qMjerCTEQCo4uANhGlCoyN7sJHxAKezIABUcdKjI3oQkpEApY0v9URzgqMjeRCTsQCpCY7qA0oCK4s+sD+gsKvvjuUTSFIriz+wPoCwqx9O4kNPwiuLMVBN4LCqqU7nM0FyO4swUE7wsKt8T/90YqKpuzAAAAAApdIQBORygqUGMAACAACoNbEZo0kCJQYwAQIAAK+P4QQzSSIpuzABAAAArHPAA1R6IqMhoAAEAACoB2EYE0CiMyGgAQQAAK+t//3kakKuTRAABhAAqAGREqNAwj5NEAEGEACqnE//dGKiqbswAAgQAKXf4QQzSSIpuzABCBAArH3//eRqQqzjesCSAQCno8ADVHoirON8EJNBAKjiEATkcoKs43nwk6EAqOxP/3RioqzjeLCSYQClr+EEM0kiJIs7wL5QsKrVsRmjSQIkiz0Av4Cwq7dhGBNAojSLPyC/MLCrcZESo0DCNIs94L3wsKqMnw7xI9JT8CAAAAAArf+vDxEgMkfSwAAE0ACqVq8H0mAyR9LAAQTQAKgTnweyY9JT8CABAAAAqc4O/pEnMjgZIAAJoACuNQ73UmcyOBkgAQmgAKv//u4hJUJITsAADoAArNb+5uJlQkhOwAEOgACp2Q7+YSbyXW/wAANQEKxgDvciZvJdb/ABA1AQqxyfDvEj0lPwIAAIIBCt858HsmPSU/AgAQggEKnMnw7xI9JQSFAwVPBAqCkO/mEm8lBIXHBE0ECpP/7uISVCQEhWYETAQKmODv6RJzIwSFZgROBAqa+vDxEgMkBIXHBE8ECncA73ImbyX8e6YEwAgKzTnweyY9Jfx74gTCCApnavB9JgMk/HumBMIICl5Q73UmcyP8e0UEwAgK22/ubiZUJPx7RQS/CArPtRDlEj0lP/4AAAAACtLmEOMSAyR91AAATQAK0nYRbyYDJH3UABBNAAqkRRFxJj0lP/4AEAAACq/MD+sScyOBbgAAmgAK5FwQdyZzI4FuABCaAArG6w7yElQkhBQAAOgACrx7D34mVCSEFAAQ6AAKk3wP7hJvJdYBAAA1AQrRDBB6Jm8l1gEAEDUBCnu1EOUSPSU//gAAggEK0kURcSY9JT/+ABCCAQqvtRDlEj0l/IVGDE0ECpN8D+4SbyX8hQoMTwQKgusO8hJUJPyFqQtQBAqEzA/rEnMj/IWpC04ECpzmEOMSAyT8hQoMTAQKlgwQeiZvJQR7KwzBCAq8RRFxJj0lBHtnDL8ICs12EW8mAyQEeysMvwgK0VwQdyZzIwR7ygvBCArVew9+JlQkBHvKC8IICm3N61ILt+M3DQAAAAAK+yHsUgt+4nrmAABNAAr/HOzMDBjidOAlAU0ACv7Z61YNNeM3FyUBAAAK+jzrUguZ4WyZAACaAAqOK+tuDFThXJQlAZoACpgD6lIL7eGNvgAA6AAK+Pfpmgyu4Za+JQHoAAr4r+lSCybjqAcAADUBCv+06SMNzOKtDyUBNQEK/5TqUgsL5OwUAACCAQripeqBDY/j8CQlAYIBCt7N61ILt+M3DQAAzwEK+9nrVg014zcXJQHPAQr6F+zvDRzhatpJAk0ACvvk6+oO4+E4J0kCAAAK9BvrUA2d4ECPSQKaAAqf7OmqDeXgpMBJAugACv656aQOrOGzHEkCNQEK/7XqRA8s4vRASQKCAQrT5OvqDuPhOCdJAs8BCvQQ7IYOwd9g2m4DTQAK5u7rwA8J4EAzbgMAAArTC+vMDZffIYxuA5oACqXi6UsOtN+uyW4D6AAK/8DphQ/737IobgM1AQr/xepAECbg9l9uA4IBCsXu68APCeBAM24DzwEK0wrseA5O3lTdkgRNAArd9+uzDwbeTjySBAAACtX76soNdt4GnpIEmgAKt9npWA5V3rXWkgToAAr/xumTDw3eqzSSBDUBCv7V6kEQ5t3keZIEggEKvffrsw8G3k48kgTPAQrVA+zODQvdTOS3BU0ACvn/68sOQdxcPrcFAAAK9OzqTQ1y3QG6twWaAAq/0enJDQ/dtuK3BegACv/N6cYORdyiPLcFNQEK/uTqRw/e28d+twWCAQq//+vLDkHcXD63Bc8BCvT7664MNNxK79sGTQAK+wbsOg0R22w52wYAAAr83eprDL7c/djbBpoACsHK6bUMJNyx8NsG6AAK/9XpQg0A25U92wY1AQr98+qEDXbaV3zbBoIBCr0G7DoNEdtsOdsGzwEK/PTrUgvw21AAAAhNAAr9DOxSC63afy4ACAAACv/Q6lILfdz3AAAImgAKyMTpUgvH26YAAAjoAAr/3OlSC4TagckACDUBCv8A61IL99l/dwAIggEKvAzsUgut2n8uAAjPAQr/7OsACkjcRBMlCU0ACv4R7HQJJttuzSUJAAAK/8PqOAq83PUmJQmaAArNv+nkCQ/cqg0lCegACv/k6VkJ7NqXvSUJNQEK/w3rIQl42lmKJQmCAQq0Eex0CSbbbs0lCc8BCv/l6/gIJt1AI0kKTQAK/Rbs/gde3GPOSQoAAAr/t+pVCXDd8z9JCpoACtS66bYI8tyoFkkK6AAK/+vpvAcq3Ki6SQo1AQr/GetgB+DbP41JCoIBCqsW7P4HXtxjzkkKzwEK/97rbAhd3kMxbgtNAAr6Guw1BxbeXNVuCwAACv+s6tUIdd7uWG4LmgAK27bpBwhG3qEabgvoAAr/8unRBv/duL1uCzUBCv8k62gG590lkW4LggEKqBrsNQcW3lzVbgvPAQr/1+tzCK7fTD+SDE0ACvcd7D8H9N9X35IMAAAK/6Pq0wiY39dqkgyaAArcs+n+B8jfmBySDOgACv/56ckGD+DGyJIMNQEK/y3ragYl4BOokgyCAQqjHew/B/TfV9+SDM8BCv/R6woJ2OBYRrcNTQAK+CDsFAic4VTotw0AAAr/mepQCaDgvGu3DZoACt2w6aAILOGRHbcN6AAK///pqgfw4c3Wtw01AQr/N+tkByjiEsO3DYIBCqAg7BQInOFU6LcNzwEK/8vrEQqh4WlC2w5NAAr3IuyJCbviUfLbDgAACv+R6jQKWeGkbNsOmgAK4K7pzwkp4oog2w7oAAr/BepICULjyOjbDjUBCv8/6yUJi+MO29sOggEKniLsiQm74lHy2w7PAQr/IexSC37ieCUAEE0ACv7N61ILt+NA9AAQAAAK+TzrUguZ4WpwABCaAAqXA+pSC+3hjDoAEOgACv2v6VILJuOz9wAQNQEK/5TqUgsL5PnqABCCAQrYzetSC7fjQPQAEM8BCvn9FVILt+M3DQAAAAAK/1EWUgt+4nrmAABNAAr/TBbMDBjidOAlAU0ACv8JFlYNNeM3FyUBAAAK/mwVUguZ4WyZAACaAArfWxVuDFThXJQlAZoACtwzFFIL7eGNvgAA6AAK9CcUmgyu4Za+JQHoAAr03xNSCybjqAcAADUBCv/kEyMNzOKtDyUBNQEK/8QUUgsL5OwUAACCAQqf1RSBDY/j8CQlAYIBCp/9FVILt+M3DQAAzwEK/wkWVg014zcXJQHPAQr+RxbvDRzhatpJAk0ACv8UFuoO4+E4J0kCAAAK/UsVUA2d4ECPSQKaAArRHBSqDeXgpMBJAugACvPpE6QOrOGzHEkCNQEK+uUURA8s4vRASQKCAQqjFBbqDuPhOCdJAs8BCv1AFoYOwd9g2m4DTQAK/x4WwA8J4EAzbgMAAAr7OxXMDZffIYxuA5oACskSFEsOtN+uyW4D6AAK0vAThQ/737IobgM1AQrf9RRAECbg9l9uA4IBCqYeFsAPCeBAM24DzwEK+zoWeA5O3lTdkgRNAAr/JxazDwbeTjySBAAACv0rFcoNdt4GnpIEmgAKwQkUWA5V3rXWkgToAAri9hOTDw3eqzSSBDUBCt4FFUEQ5t3keZIEggEKqCcWsw8G3k48kgTPAQr9MxbODQvdTOS3BU0ACv8vFssOQdxcPrcFAAAK/RwVTQ1y3QG6twWaAAq+ARTJDQ/dtuK3BegACv/9E8YORdyiPLcFNQEK9RQVRw/e28d+twWCAQq4LxbLDkHcXD63Bc8BCv0rFq4MNNxK79sGTQAK/zYWOg0R22w52wYAAAr/DRVrDL7c/djbBpoACrj6E7UMJNyx8NsG6AAK/wUUQg0A25U92wY1AQr7IxWEDXbaV3zbBoIBCsk2FjoNEdtsOdsGzwEK/yQWUgvw21AAAAhNAAr/PBZSC63afy4ACAAACv8AFVILfdz3AAAImgAKs/QTUgvH26YAAAjoAAr/DBRSC4TagckACDUBCvowFVIL99l/dwAIggEK0jwWUgut2n8uAAjPAQr/HBYACkjcRBMlCU0ACv9BFnQJJttuzSUJAAAK//MUOAq83PUmJQmaAAqw7xPkCQ/cqg0lCegACv8UFFkJ7NqXvSUJNQEK/T0VIQl42lmKJQmCAQrXQRZ0CSbbbs0lCc8BCv8VFvgIJt1AI0kKTQAK/UYW/gde3GPOSQoAAAr/5xRVCXDd8z9JCpoACqbqE7YI8tyoFkkK6AAK/xsUvAcq3Ki6SQo1AQr7SRVgB+DbP41JCoIBCt5GFv4HXtxjzkkKzwEK/w4WbAhd3kMxbgtNAAr8ShY1BxbeXNVuCwAACv/cFNUIdd7uWG4LmgAKneYTBwhG3qEabgvoAAr/IhTRBv/duL1uCzUBCvVUFWgG590lkW4LggEK30oWNQcW3lzVbgvPAQr/BxZzCK7fTD+SDE0ACv1NFj8H9N9X35IMAAAK/9MU0wiY39dqkgyaAAqU4xP+B8jfmBySDOgACv8pFMkGD+DGyJIMNQEK810VagYl4BOokgyCAQrpTRY/B/TfV9+SDM8BCv8BFgoJ2OBYRrcNTQAK+1AWFAic4VTotw0AAAr/yRRQCaDgvGu3DZoACozgE6AILOGRHbcN6AAK/y8Uqgfw4c3Wtw01AQr0ZxVkByjiEsO3DYIBCudQFhQInOFU6LcNzwEK//sVEQqh4WlC2w5NAAr7UhaJCbviUfLbDgAACv/BFDQKWeGkbNsOmgAKsd4Tzwkp4oog2w7oAAr/NRRICULjyOjbDjUBCvtvFSUJi+MO29sOggEK5VIWiQm74lHy2w7PAQr/URZSC37ieCUAEE0ACv79FVILt+NA9AAQAAAK/WwVUguZ4WpwABCaAArdMxRSC+3hjDoAEOgACvrfE1ILJuOz9wAQNQEK/8QUUgsL5PnqABCCAQqj/RVSC7fjQPQAEM8BCv1O8XoTOiOcnKj8bwQI5E7xYhKuI5ycqPwUBAi+afCVEuEjnJx0/BQECMc28HoTriOcnE78bwQIVU7x7hHGJMqcoveo/AhoNvBiEsYkypyi9078CIpp8JUS4SPKnNb3TvwImE7xYhKuI8qc/Peo/AiRwu96E8YknMqi928ECHM28HoTriOcyvz3bwQIZ2nwlRLhI5zK/Pc7BAizNvBiEsYknMqi9xQECJ5O8XoTukLl5aj8bwQIojbwehNGQuXlTvxvBAiXafCVEhNC5eVO/DsECOZO8WISRkLl5aj8FAQI7MLvehMuQbflK/FvBAiINvBiEi5Bt+Ur8RQECONp8JUSE0K35ffwFAQI4TbwehNGQrfl0fBvBAiKTvHuES5B5bcr8aj8CP9O8WISRkLlt9HwqPwI/GnwlRITQuW30fB0/Aj5NvBiEi5B5bcr8U78CPo+EHoTLkFJ5SvxbwQIgsoPehNGQknl0fBvBAiFlw+VEhNCSeXR8DsECOPKD2ISLkFJ5SvxFAQI57IOehO6QhvlWANvBAiYsg5iEkZCG+VYAxQECO6XD5USE0Ib5YwDFAQI6MoPehNGQhvlsgNvBAiRsg7uES5BG7cr8VgDCP/KD2ISLkEbtyvxsgMI/pcPlRITQhu39/CyAwj+sg5iEkZCG7fR8FgDCP+yDnoTOiNknFgDbwQI48oPehOuI2ScsgNvBAhclw+VEuEjZJyyAzsECMeyDmISriNknFgDFAQIvT4QehPGJGTKovdvBAhyyg9iEsYkZMqi9xQECKCXD5US4SNkytb3FAQIvsoPehOuI2TK/PdvBAhnsg7uEcYkNpyi91gDCGeyDmISriM2nPz3WAMIiZcPlRLhIzac/PeMAwiTyg9iEsYkNpyi97IDCIVO8cIlOiOcZKj8mAgIqDbwwiWuI5xkTvyYCAimafCnJuEjnGRO/MwICNlO8domriOcZKj88ggI3cLvwiXGJJw2oveYCAhzNvDaJsYknDai9/IICMtp8Kcm4SOcNtb38ggIzjbwwiWuI5w2/PeYCAiFTvFOJ8YkymSi96j8CMNO8domriPKZPz3qPwI2WnwpybhI8pk/Pd0/AjaNvDaJsYkymSi9078CM7C78IlLkG3GyvxmAgI/jbwwiVGQrcb0fCYCAj/afCnJhNCtxvR8MwICP828NomLkG3Gyvx8ggI/U7xwiW6QuUbqPyYCAj/TvHaJkZC5Ruo/PIICP9p8KcmE0LlG3T88ggI/zbwwiVGQuUbTvyYCAj/TvFOJy5B5Ukr8aj8CP828NomLkHlSSvxTvwI/2nwpyYTQuVJ9/BO/Aj/TvHaJkZC5UnR8Kj8CP+yDsIlukIbG1gDmAgI/8oPwiVGQhsbsgOYCAj/lw+nJhNCGxuyA8wICP+yDtomRkIbG1gD8ggI/z4QwiUuQUkbK/GYCAj9yg/aJi5BSRsr8fIICP6XD6cmE0JJG/fw8ggI/8oPwiVGQkkb0fCYCAj/sg5OJy5BG0kr8VgDCP+yDtomRkIbSdHwWAMI/5cPpyYTQhtJ0fCMAwj/yg/aJi5BG0kr8bIDCP+yDsIlOiNkZFgDmAgIp7IO2iauI2RkWAPyCAjelw+nJuEjZGSMA/IICNrKD8IlriNkZLIDmAgImLIOTifGJDZkovdYAwi+yg/aJsYkNmSi97IDCM2XD6cm4SM2ZNb3sgMI2LIO2iauIzZk/PdYAwjXPhDCJcYkZDai95gICHLKD8IlriNkNvz3mAgIgpcPpybhI2Q2/PfMCAjRyg/aJsYkZDai9/IICMxO8XoTOiNagaj8bwQI47IOehM6I1qBWANvBAjisg5iEq4jWoFYAxQECLtO8WISriNagaj8FAQIuU7xYhKuIyWB/Peo/AiHsg5iEq4jJYH891gDCIeyDu4RxiQlgaL3WAMIYk7x7hHGJCWBoveo/Ahisg7uES5BJaYr8VgDCP+yDu4RxiQlpqL3WAMIW8oPYhLGJCWmoveyAwiDyg9iEi5BJaYr8bIDCP7KD2ISLkFa2yvxFAQI6MoPYhLGJFrbovcUBAijPhB6E8YkWtui928ECHA+EHoTLkFa2yvxbwQIgU7x7hEuQQCmK/Go/Aj/sg7uES5BAKYr8VgDCP+yDmISRkIAptHwWAMI/07xYhJGQgCm0fCo/Aj/TvFiEkZCANuo/BQECPGyDmISRkIA21gDFAQI8bIOehO6QgDbWANvBAidTvF6E7pCANuo/G8ECJ5O8e4RxiTbpqL3qPwIZE7x7hEuQdumK/Go/Aj/NvBiEi5B26Yr8U78CP028GISxiTbpqL3TvwIhDbwYhLGJKbbovcUBAiTNvBiEi5Bptsr8RQECOXC73oTLkGm2yvxbwQIh8LvehPGJKbbovdvBAhvTvFOJ8YkJX+i96j8CL+yDk4nxiQlf6L3WAMIwbIO2iauIyV//PdYAwjWTvHaJq4jJX/896j8CNRO8domriNaf6j88ggI3rIO2iauI1p/WAPyCAjesg7CJTojWn9YA5gICJ1O8cIlOiNaf6j8mAgInsLvwiXGJKYloveYCAhwwu/CJS5BpiUr8ZgICP428NomLkGmJSvx8ggI/Dbw2ibGJKYlovfyCAjMNvDaJsYk21qi9078CMw28NomLkHbWivxTvwI/E7xTicuQdtaK/Go/Aj6TvFOJ8Yk21qi96j8CLxO8cIlukIAJaj8mAgI/7IOwiW6QgAlWAOYCAj/sg7aJkZCACVYA/IICP9O8domRkIAJaj88ggI/07x2iZGQgBa0fCo/Aj/sg7aJkZCAFrR8FgDCP+yDk4nLkEAWivxWAMI/07xTicuQQBaK/Go/Aj/PhDCJS5BWiUr8ZgICP4+EMIlxiRaJaL3mAgIb8oP2ibGJFolovfyCAjJyg/aJi5BWiUr8fIICP3KD9omLkElWivxsgMI/MoP2ibGJCVaoveyAwjJsg5OJ8YkJVqi91gDCLyyDk4nLkElWivxWAMI+8LvehPGJIElovdvBAh2wu/CJcYkgSWi95gICIA28MIlriOBJfz3mAgImzbwehOuI4El/PdvBAhoNvB6E64jgVpO/G8ECFY28MIlriOBWk78mAgItE7xwiU6I4FaqPyYCAi1TvF6EzojgVqo/G8ECO9O8XoTukLbAKj8bwQIt07xwiW6QtsAqPyYCAj/NvDCJUZC2wBO/JgICP828HoTRkLbAE78bwQIszbwehNGQqYA0fBvBAiZNvDCJUZCpgDR8JgICP/C78IlLkGmACvxmAgI/8LvehMuQaYAK/FvBAiPPhB6Ey5BWgAr8W8ECJo+EMIlLkFaACvxmAgI/8oPwiVGQloA0fCYCAj/yg96E0ZCWgDR8G8ECJ/KD3oTRkIlALIDbwQIpsoPwiVGQiUAsgOYCAj/sg7CJbpCJQBYA5gICP+yDnoTukIlAFgDbwQIuLIOehM6I3+mWANvBAjwsg7CJTojf6ZYA5gICLfKD8IlriN/prIDmAgIqcoPehOuI3+msgNvBAhbyg96E64jf9v8928ECGfKD8IlriN/2/z3mAgIhT4QwiXGJH/boveYCAh6PhB6E8Ykf9ui928ECHayDnoTOiN/f1gDbwQI8U7xehM6I39/qPxvBAjwTvHCJTojf3+o/JgICLSyDsIlOiN/f1gDmAgIt7IO7hHGJACBovdYAwhYsg7uES5BAIEr8VgDCP9O8e4RLkEAgSvxqPwI/07x7hHGJACBoveo/AhYwu96E8YkgQCi928ECHHC73oTLkGBACvxbwQIkcLvwiUuQYEAK/GYCAj+wu/CJcYkgQCi95gICHxO8XoTukIAAKj8bwQIu7IOehO6QgAAWANvBAi5sg7CJbpCAABYA5gICP9O8cIlukIAAKj8mAgI/z4QehMuQX8AK/FvBAiYPhB6E8YkfwCi928ECHI+EMIlxiR/AKL3mAgIeD4QwiUuQX8AK/GYCAj+TvFOJ8YkAH+i96j8CLZO8U4nLkEAfyvxqPwI+rIOTicuQQB/K/FYAwj5sg5OJ8YkAH+i91gDCLQH87kTY8EAgT8ODP0EawfzuRMFwgCBGw4M/QRtZfK5EwXCAIEbDuf8BGtl8rkTY8EAgT8O5/wEamXyUx9jwQB/Pw7n/ATvZfJTHwXCAH8bDuf8BHcH81MfBcIAfxsODP0EdwfzUx9jwQB/Pw4M/QTvZfK5E2PBgQA/Dn0EBIBl8rkTBcKBABsOfQQEgmXyUx8FwoEAGw4hBwSeZfJTH2PBgQA/DiEHBNxl8rkTBcIAAOf8fQQEygfzuRMFwgAADP19BATOB/NTHwXCAAAM/SEHBNpl8lMfBcIAAOf8IQcE2QfzuRMFwn8AGw59BASlB/O5E2PBfwA/Dn0EBKsH81MfY8F/AD8OIQcE1gfzUx8Fwn8AGw4hBwSjB/O5E2PBf38M/X0EBLhl8rkTY8F/f+f8fQQEpmXyUx9jwX9/5/whBwT/B/NTH2PBf38M/SEHBP/j+7kTY8EAgT8OEP8Ea+P7uRMFwgCBGw4Q/wRwQfu5EwXCAIEbDuz+BHBB+7kTY8EAgT8O7P4Ea0H7Ux9jwQB/Pw7s/gTvQftTHwXCAH8bDuz+BHfj+1MfBcIAfxsOEP8Ed+P7Ux9jwQB/Pw4Q/wTvQfu5E2PBgQA/Dn0EBKpB+7kTBcKBABsOfQQEnEH7Ux8FwoEAGw4hBwSkQftTH2PBgQA/DiEHBNtB+7kTBcIAAOz+fQQEzeP7uRMFwgAAEP99BATM4/tTHwXCAAAQ/yEHBNhB+1MfBcIAAOz+IQcE2eP7uRMFwn8AGw59BASd4/u5E2PBfwA/Dn0EBKvj+1MfY8F/AD8OIQcE2OP7Ux8Fwn8AGw4hBwSc4/u5E2PBf38Q/30EBMRB+7kTY8F/f+z+fQQExEH7Ux9jwX9/7P4hBwT/4/tTH2PBf38Q/yEHBP+/BLkTY8EAgT8OFAEEa78EuRMFwgCBGw4UAQRwHQS5EwXCAIEbDvAABHAdBLkTY8EAgT8O8AAEax0EUx9jwQB/Pw7wAATvHQRTHwXCAH8bDvAABHe/BFMfBcIAfxsOFAEEd78EUx9jwQB/Pw4UAQTvHQS5E2PBgQA/Dn0EBKodBLkTBcKBABsOfQQElR0EUx8FwoEAGw4hBwScHQRTH2PBgQA/DiEHBNkdBLkTBcIAAPAAfQQEzb8EuRMFwgAAFAF9BATOvwRTHwXCAAAUASEHBNodBFMfBcIAAPAAIQcE2r8EuRMFwn8AGw59BASlvwS5E2PBfwA/Dn0EBKu/BFMfY8F/AD8OIQcE1r8EUx8Fwn8AGw4hBwSjvwS5E2PBf38UAX0EBMQdBLkTY8F/f/AAfQQExB0EUx9jwX9/8AAhBwT/vwRTH2PBf38UASEHBP+bDbkTY8EAgT8OGQMEa5sNuRMFwgCBGw4ZAwRw+Qy5EwXCAIEbDvQCBHD5DLkTY8EAgT8O9AIEa/kMUx9jwQB/Pw70AgTv+QxTHwXCAH8bDvQCBHebDVMfBcIAfxsOGQMEd5sNUx9jwQB/Pw4ZAwTv+Qy5E2PBgQA/Dn0EBKr5DLkTBcKBABsOfQQEnPkMUx8FwoEAGw4hBwSk+QxTH2PBgQA/DiEHBNv5DLkTBcIAAPQCfQQEzZsNuRMFwgAAGQN9BATEmw1THwXCAAAZAyEHBNf5DFMfBcIAAPQCIQcE2ZsNuRMFwn8AGw59BASJmw25E2PBfwA/Dn0EBIObDVMfY8F/AD8OIQcE2JsNUx8Fwn8AGw4hBwSbmw25E2PBf38ZA30EBLH5DLkTY8F/f/QCfQQEvvkMUx9jwX9/9AIhBwT/mw1TH2PBf38ZAyEHBP8H888SqdgAgfQIDP0EgQfzzxJL2QCBzwgM/QR4ZfLPEkvZAIHPCOf8BHdl8s8SqdgAgfQI5/wEgWXyaR6p2AB/9Ajn/ATdZfJpHkvZAH/PCOf8BHcH82keS9kAf88IDP0EdwfzaR6p2AB/9AgM/QTdZfLPEqnYgQD0CEgEBKtl8s8SS9mBAM8ISAQEl2XyaR5L2YEAzwjsBgSeZfJpHqnYgQD0COwGBMFl8s8SS9kAAOf8SAQE1AfzzxJL2QAADP1IBATUB/NpHkvZAAAM/ewGBNpl8mkeS9kAAOf87AYE2QfzzxJL2X8AzwhIBASpB/PPEqnYfwD0CEgEBKcH82keqdh/APQI7AYEuAfzaR5L2X8AzwjsBgSjB/PPEqnYf38M/UgEBKhl8s8Sqdh/f+f8SAQEqGXyaR6p2H9/5/zsBgSmB/NpHqnYf38M/ewGBKTj+88SqdgAgfQIEP8EgeP7zxJL2QCBzwgQ/wR4QfvPEkvZAIHPCOz+BHhB+88SqdgAgfQI7P4EgUH7aR6p2AB/9Ajs/gTdQftpHkvZAH/PCOz+BHfj+2keS9kAf88IEP8Ed+P7aR6p2AB/9AgQ/wTdQfvPEqnYgQD0CEgEBKpB+88SS9mBAM8ISAQEn0H7aR5L2YEAzwjsBgSkQftpHqnYgQD0COwGBL5B+88SS9kAAOz+SAQE1OP7zxJL2QAAEP9IBATT4/tpHkvZAAAQ/+wGBNhB+2keS9kAAOz+7AYE2eP7zxJL2X8AzwhIBASg4/vPEqnYfwD0CEgEBKfj+2keqdh/APQI7AYEu+P7aR5L2X8AzwjsBgSc4/vPEqnYf38Q/0gEBKdB+88Sqdh/f+z+SAQEp0H7aR6p2H9/7P7sBgSk4/tpHqnYf38Q/+wGBKS/BM8SqdgAgfQIFAEEgb8EzxJL2QCBzwgUAQR4HQTPEkvZAIHPCPAABHcdBM8SqdgAgfQI8AAEgR0EaR6p2AB/9AjwAATdHQRpHkvZAH/PCPAABHe/BGkeS9kAf88IFAEEd78EaR6p2AB/9AgUAQTdHQTPEqnYgQD0CEgEBKwdBM8SS9mBAM8ISAQEmB0EaR5L2YEAzwjsBgSeHQRpHqnYgQD0COwGBMEdBM8SS9kAAPAASAQE1L8EzxJL2QAAFAFIBATVvwRpHkvZAAAUAewGBNodBGkeS9kAAPAA7AYE2r8EzxJL2X8AzwhIBASpvwTPEqnYfwD0CEgEBKe/BGkeqdh/APQI7AYEuL8EaR5L2X8AzwjsBgSjvwTPEqnYf38UAUgEBKgdBM8Sqdh/f/AASAQEqB0EaR6p2H9/8ADsBgSmvwRpHqnYf38UAewGBKSbDc8SqdgAgfQIGQMEgZsNzxJL2QCBzwgZAwR4+QzPEkvZAIHPCPQCBHj5DM8SqdgAgfQI9AIEgfkMaR6p2AB/9Aj0AgTd+QxpHkvZAH/PCPQCBHebDWkeS9kAf88IGQMEd5sNaR6p2AB/9AgZAwTd+QzPEqnYgQD0CEgEBKr5DM8SS9mBAM8ISAQEn/kMaR5L2YEAzwjsBgSk+QxpHqnYgQD0COwGBL75DM8SS9kAAPQCSAQE1JsNzxJL2QAAGQNIBATTmw1pHkvZAAAZA+wGBNf5DGkeS9kAAPQC7AYE2ZsNzxJL2X8AzwhIBASgmw3PEqnYfwD0CEgEBKebDWkeqdh/APQI7AYEu5sNaR5L2X8AzwjsBgSbmw3PEqnYf38ZA0gEBKf5DM8Sqdh/f/QCSAQEp/kMaR6p2H9/9ALsBgSkmw1pHqnYf38ZA+wGBKQH83US7+8AgagDDP0EfgfzdRKR8ACBgwMM/QR4ZfJ1EpHwAIGDA+f8BHdl8nUS7+8AgagD5/wEfmXydSTv7wB/qAPn/ATvZfJ1JJHwAH+DA+f8BHcH83UkkfAAf4MDDP0EdwfzdSTv7wB/qAMM/QTvZfJ1Eu/vgQCoAzMEBKRl8nUSkfCBAIMDMwQEl2XydSSR8IEAgwNMCASeZfJ1JO/vgQCoA0wIBNxl8nUSkfAAAOf8MwQE1AfzdRKR8AAADP0zBATUB/N1JJHwAAAM/UwIBNpl8nUkkfAAAOf8TAgE2QfzdRKR8H8AgwMzBASpB/N1Eu/vfwCoAzMEBKYH83Uk7+9/AKgDTAgE1gfzdSSR8H8AgwNMCASjB/N1Eu/vf38M/TMEBJ1l8nUS7+9/f+f8MwQEn2XydSTv739/5/xMCAT/B/N1JO/vf38M/UwIBP/j+3US7+8AgagDEP8EfuP7dRKR8ACBgwMQ/wR4Qft1EpHwAIGDA+z+BHhB+3US7+8AgagD7P4EfkH7dSTv7wB/qAPs/gTvQft1JJHwAH+DA+z+BHfj+3UkkfAAf4MDEP8Ed+P7dSTv7wB/qAMQ/wTvQft1Eu/vgQCoAzMEBKFB+3USkfCBAIMDMwQEn0H7dSSR8IEAgwNMCASkQft1JO/vgQCoA0wIBNtB+3USkfAAAOz+MwQE1OP7dRKR8AAAEP8zBATT4/t1JJHwAAAQ/0wIBNhB+3UkkfAAAOz+TAgE2eP7dRKR8H8AgwMzBASg4/t1Eu/vfwCoAzMEBKbj+3Uk7+9/AKgDTAgE2OP7dSSR8H8AgwNMCASc4/t1Eu/vf38Q/zMEBJ1B+3US7+9/f+z+MwQEnUH7dSTv739/7P5MCAT/4/t1JO/vf38Q/0wIBP+/BHUS7+8AgagDFAEEfr8EdRKR8ACBgwMUAQR4HQR1EpHwAIGDA/AABHcdBHUS7+8AgagD8AAEfh0EdSTv7wB/qAPwAATvHQR1JJHwAH+DA/AABHe/BHUkkfAAf4MDFAEEd78EdSTv7wB/qAMUAQTvHQR1Eu/vgQCoAzMEBKUdBHUSkfCBAIMDMwQEmB0EdSSR8IEAgwNMCASeHQR1JO/vgQCoA0wIBNwdBHUSkfAAAPAAMwQE1L8EdRKR8AAAFAEzBATVvwR1JJHwAAAUAUwIBNodBHUkkfAAAPAATAgE2r8EdRKR8H8AgwMzBASpvwR1Eu/vfwCoAzMEBKa/BHUk7+9/AKgDTAgE1r8EdSSR8H8AgwNMCASjvwR1Eu/vf38UATMEBJ0dBHUS7+9/f/AAMwQEnx0EdSTv739/8ABMCAT/vwR1JO/vf38UAUwIBP+bDXUS7+8AgagDGQMEfpsNdRKR8ACBgwMZAwR4+Qx1EpHwAIGDA/QCBHj5DHUS7+8AgagD9AIEfvkMdSTv7wB/qAP0AgTv+Qx1JJHwAH+DA/QCBHebDXUkkfAAf4MDGQMEd5sNdSTv7wB/qAMZAwTv+Qx1Eu/vgQCoAzMEBKH5DHUSkfCBAIMDMwQEn/kMdSSR8IEAgwNMCASk+Qx1JO/vgQCoA0wIBNv5DHUSkfAAAPQCMwQE1JsNdRKR8AAAGQMzBATTmw11JJHwAAAZA0wIBNf5DHUkkfAAAPQCTAgE2ZsNdRKR8H8AgwMzBASgmw11Eu/vfwCoAzMEBKWbDXUk7+9/AKgDTAgE2JsNdSSR8H8AgwNMCASbmw11Eu/vf38ZAzMEBJ35DHUS7+9/f/QCMwQEnfkMdSTv739/9AJMCAT/mw11JO/vf38ZA0wIBP8H82MSNQcAgVz+DP0EfQfzYxLXBwCBN/4M/QR4ZfJjEtcHAIE3/uf8BHdl8mMSNQcAgVz+5/wEfWXy/R01BwB/XP7n/ATUZfL9HdcHAH83/uf8BHcH8/0d1wcAfzf+DP0Edwfz/R01BwB/XP4M/QTUZfJjEjUHgQBc/i8EBKVl8mMS1weBADf+LwQEl2Xy/R3XB4EAN/7TBgSeZfL9HTUHgQBc/tMGBMFl8mMS1wcAAOf8LwQE1AfzYxLXBwAADP0vBATUB/P9HdcHAAAM/dMGBNpl8v0d1wcAAOf80wYE2QfzYxLXB38AN/4vBASpB/NjEjUHfwBc/i8EBKMH8/0dNQd/AFz+0wYEtwfz/R3XB38AN/7TBgSjB/NjEjUHf38M/S8EBJNl8mMSNQd/f+f8LwQElWXy/R01B39/5/zTBgSdB/P9HTUHf38M/dMGBJvj+2MSNQcAgVz+EP8EfeP7YxLXBwCBN/4Q/wR4QftjEtcHAIE3/uz+BHhB+2MSNQcAgVz+7P4EfUH7/R01BwB/XP7s/gTUQfv9HdcHAH83/uz+BHfj+/0d1wcAfzf+EP8Ed+P7/R01BwB/XP4Q/wTUQftjEjUHgQBc/i8EBKJB+2MS1weBADf+LwQEn0H7/R3XB4EAN/7TBgSkQfv9HTUHgQBc/tMGBLxB+2MS1wcAAOz+LwQE1OP7YxLXBwAAEP8vBATT4/v9HdcHAAAQ/9MGBNhB+/0d1wcAAOz+0wYE2eP7YxLXB38AN/4vBASg4/tjEjUHfwBc/i8EBKPj+/0dNQd/AFz+0wYEuuP7/R3XB38AN/7TBgSc4/tjEjUHf38Q/y8EBJNB+2MSNQd/f+z+LwQEk0H7/R01B39/7P7TBgSb4/v9HTUHf38Q/9MGBJu/BGMSNQcAgVz+FAEEfb8EYxLXBwCBN/4UAQR4HQRjEtcHAIE3/vAABHcdBGMSNQcAgVz+8AAEfR0E/R01BwB/XP7wAATUHQT9HdcHAH83/vAABHe/BP0d1wcAfzf+FAEEd78E/R01BwB/XP4UAQTUHQRjEjUHgQBc/i8EBKYdBGMS1weBADf+LwQEmB0E/R3XB4EAN/7TBgSeHQT9HTUHgQBc/tMGBMEdBGMS1wcAAPAALwQE1L8EYxLXBwAAFAEvBATVvwT9HdcHAAAUAdMGBNodBP0d1wcAAPAA0wYE2r8EYxLXB38AN/4vBASpvwRjEjUHfwBc/i8EBKO/BP0dNQd/AFz+0wYEt78E/R3XB38AN/7TBgSjvwRjEjUHf38UAS8EBJMdBGMSNQd/f/AALwQElR0E/R01B39/8ADTBgSdvwT9HTUHf38UAdMGBJubDWMSNQcAgVz+GQMEfZsNYxLXBwCBN/4ZAwR4+QxjEtcHAIE3/vQCBHj5DGMSNQcAgVz+9AIEffkM/R01BwB/XP70AgTU+Qz9HdcHAH83/vQCBHebDf0d1wcAfzf+GQMEd5sN/R01BwB/XP4ZAwTU+QxjEjUHgQBc/i8EBKL5DGMS1weBADf+LwQEn/kM/R3XB4EAN/7TBgSk+Qz9HTUHgQBc/tMGBLz5DGMS1wcAAPQCLwQE1JsNYxLXBwAAGQMvBATTmw39HdcHAAAZA9MGBNf5DP0d1wcAAPQC0wYE2ZsNYxLXB38AN/4vBASgmw1jEjUHfwBc/i8EBKKbDf0dNQd/AFz+0wYEupsN/R3XB38AN/7TBgSbmw1jEjUHf38ZAy8EBJP5DGMSNQd/f/QCLwQEk/kM/R01B39/9ALTBgSbmw39HTUHf38ZA9MGBJvY7mMbqc8AgQALGfwIwtjuYxtb1QCBtAkZ/Ai/bO5jG1vVAIG0CQD8CNts7mMbqc8AgQALAPwI2WzujR6pzwB/AAsA/AjkbO6NHlvVAH+0CQD8COTY7o0eW9UAf7QJGfwI1tjujR6pzwB/AAsZ/AjYbO5jG6nPgQAACzsGCP9s7mMbW9WBALQJOwYI/mzujR5b1YEAtAn0Bgj/bO6NHqnPgQAAC/QGCP9s7mMbW9UAAAD8OwYI4NjuYxtb1QAAGfw7BgjI2O6NHlvVAAAZ/PQGCMhs7o0eW9UAAAD89AYI5NjuYxtb1X8AtAk7Bgho2O5jG6nPfwAACzsGCG/Y7o0eqc9/AAAL9AYIdtjujR5b1X8AtAn0Bgho2O5jG6nPf38Z/DsGCMFs7mMbqc9/fwD8OwYI0mzujR6pz39/APz0BgjX2O6NHqnPf38Z/PQGCMiUEWMbqc8AgQALAAQI0pQRYxtb1QCBtAkABAjYKBFjG1vVAIG0CecDCL8oEWMbqc8AgQAL5wMIwCgRjR6pzwB/AAvnAwjYKBGNHlvVAH+0CecDCMaUEY0eW9UAf7QJAAQI5JQRjR6pzwB/AAsABAjlKBFjG6nPgQAACzsGCG8oEWMbW9WBALQJOwYIaSgRjR5b1YEAtAn0BghpKBGNHqnPgQAAC/QGCHYoEWMbW9UAAOcDOwYIz5QRYxtb1QAAAAQ7BgjllBGNHlvVAAAABPQGCOUoEY0eW9UAAOcD9AYI0JQRYxtb1X8AtAk7Bgj+lBFjG6nPfwAACzsGCP2UEY0eqc9/AAAL9AYI/5QRjR5b1X8AtAn0Bgj/lBFjG6nPf38ABDsGCNQoEWMbqc9/f+cDOwYIvCgRjR6pz39/5wP0Bgi8lBGNHqnPf38ABPQGCNvY7nka7+YAgbQFGfwIx9jueRqh7ACBaAQZ/Ai/bO55GqHsAIFoBAD8CNxs7nka7+YAgbQFAPwI22zuox3v5gB/tAUA/AjkbO6jHaHsAH9oBAD8COTY7qMdoewAf2gEGfwI1djuox3v5gB/tAUZ/AjYbO55Gu/mgQC0BQYGCP5s7nkaoeyBAGgEBgYI/mzuox2h7IEAaAS+Bgj/bO6jHe/mgQC0Bb4GCP9s7nkaoewAAAD8BgYI4NjueRqh7AAAGfwGBgjI2O6jHaHsAAAZ/L4GCMhs7qMdoewAAAD8vgYI5NjueRqh7H8AaAQGBgho2O55Gu/mfwC0BQYGCG/Y7qMd7+Z/ALQFvgYIdtjuox2h7H8AaAS+Bgho2O55Gu/mf38Z/AYGCMJs7nka7+Z/fwD8BgYI0mzuox3v5n9/APy+BgjX2O6jHe/mf38Z/L4GCMiUEXka7+YAgbQFAAQI1ZQReRqh7ACBaAQABAjXKBF5GqHsAIFoBOcDCMAoEXka7+YAgbQF5wMIwSgRox3v5gB/tAXnAwjYKBGjHaHsAH9oBOcDCMaUEaMdoewAf2gEAAQI5JQRox3v5gB/tAUABAjlKBF5Gu/mgQC0BQYGCG8oEXkaoeyBAGgEBgYIaSgRox2h7IEAaAS+BghpKBGjHe/mgQC0Bb4GCHYoEXkaoewAAOcDBgYIz5QReRqh7AAAAAQGBgjklBGjHaHsAAAABL4GCOUoEaMdoewAAOcDvgYIz5QReRqh7H8AaAQGBgj/lBF5Gu/mfwC0BQYGCP+UEaMd7+Z/ALQFvgYI/5QRox2h7H8AaAS+Bgj/lBF5Gu/mf38ABAYGCNUoEXka7+Z/f+cDBgYIvCgRox3v5n9/5wO+Bgi8lBGjHe/mf38ABL4GCNvY7oUgNf4AgWgAGfwIx9juhSDnAwCBHf8Z/Ai/bO6FIOcDAIEd/wD8CNxs7oUgNf4AgWgAAPwI22zuryM1/gB/aAAA/AjkbO6vI+cDAH8d/wD8COTY7q8j5wMAfx3/GfwI1tjuryM1/gB/aAAZ/AjYbO6FIDX+gQBoAGYHCP9s7oUg5wOBAB3/ZgcI/2zuryPnA4EAHf8fCAj/bO6vIzX+gQBoAB8ICP9s7oUg5wMAAAD8ZgcI4djuhSDnAwAAGfxmBwjI2O6vI+cDAAAZ/B8ICMhs7q8j5wMAAAD8HwgI5djuhSDnA38AHf9mBwho2O6FIDX+fwBoAGYHCG/Y7q8jNf5/AGgAHwgIdtjuryPnA38AHf8fCAho2O6FIDX+f38Z/GYHCMJs7oUgNf5/fwD8ZgcI0mzuryM1/n9/APwfCAjX2O6vIzX+f38Z/B8ICMiUEYUgNf4AgWgAAAQI1pQRhSDnAwCBHf8ABAjYKBGFIOcDAIEd/+cDCMAoEYUgNf4AgWgA5wMIwigRryM1/gB/aADnAwjYKBGvI+cDAH8d/+cDCMaUEa8j5wMAfx3/AAQI5JQRryM1/gB/aAAABAjlKBGFIDX+gQBoAGYHCG8oEYUg5wOBAB3/ZgcIaSgRryPnA4EAHf8fCAhpKBGvIzX+gQBoAB8ICHYoEYUg5wMAAOcDZgcI0JQRhSDnAwAAAARmBwjmlBGvI+cDAAAABB8ICOYoEa8j5wMAAOcDHwgI0JQRhSDnA38AHf9mBwj/lBGFIDX+fwBoAGYHCP+UEa8jNf5/AGgAHwgI/5QRryPnA38AHf8fCAj/lBGFIDX+f38ABGYHCNUoEYUgNf5/f+cDZgcIvCgRryM1/n9/5wMfCAi8lBGvIzX+f38ABB8ICNvY7g0aexUAgR37GfwIx9juDRotGwCB0fkZ/Ai/bO4NGi0bAIHR+QD8CNxs7g0aexUAgR37APwI22zuNx17FQB/HfsA/AjkbO43HS0bAH/R+QD8COTY7jcdLRsAf9H5GfwI1tjuNx17FQB/HfsZ/AjYbO4NGnsVgQAd++4FCP5s7g0aLRuBANH57gUI/mzuNx0tG4EA0fmmBgj/bO43HXsVgQAd+6YGCP9s7g0aLRsAAAD87gUI4djuDRotGwAAGfzuBQjI2O43HS0bAAAZ/KYGCMhs7jcdLRsAAAD8pgYI5djuDRotG38A0fnuBQho2O4NGnsVfwAd++4FCG/Y7jcdexV/AB37pgYIdtjuNx0tG38A0fmmBgho2O4NGnsVf38Z/O4FCMJs7g0aexV/fwD87gUI0mzuNx17FX9/APymBgjX2O43HXsVf38Z/KYGCMiUEQ0aexUAgR37AAQI1ZQRDRotGwCB0fkABAjXKBENGi0bAIHR+ecDCMAoEQ0aexUAgR375wMIwSgRNx17FQB/HfvnAwjYKBE3HS0bAH/R+ecDCMaUETcdLRsAf9H5AAQI5JQRNx17FQB/HfsABAjlKBENGnsVgQAd++4FCG8oEQ0aLRuBANH57gUIaSgRNx0tG4EA0fmmBghpKBE3HXsVgQAd+6YGCHYoEQ0aLRsAAOcD7gUI0JQRDRotGwAAAATuBQjmlBE3HS0bAAAABKYGCOYoETcdLRsAAOcDpgYI0JQRDRotG38A0fnuBQj+lBENGnsVfwAd++4FCP6UETcdexV/AB37pgYI/5QRNx0tG38A0fmmBgj/lBENGnsVf38ABO4FCNUoEQ0aexV/f+cD7gUIvCgRNx17FX9/5wOmBgi8lBE3HXsVf38ABKYGCNsg+EQTFLw/AAAAAAAKxXj4RBMau38NAAA/AArLePhmGBq7fw0AED8ACv8g+GYYFLw/AAAQAAAK/+v3RBM5un9OAAB9AArZ6/dmGDm6f04AEH0ACv/j9kQTG7qBXgAAvAAK2uP2ZhgbuoFeABC8AAr/J/ZEE9e6gSEAAPoACskn9mYY17qBIQAQ+gAK/0X2RBPfu7IAAAA5AQrDRfZmGN+7sgAAEDkBCv8m90QTbLzzAAAAdwEKvyb3ZhhsvPMAABB3AQr/IPhEExS8PwAAALYBCsUg+GYYFLw/AAAQtgEK/yD4RBMUvACBwe5iBAr/JvdEE2y8AIGc7mIECv9F9kQT37sAgUjuYgQK/yf2RBPXugCBBe5iBAr/4/ZEExu6AIEF7mIECv/r90QTOboAgUjuYgQK/3j4RBMauwCBnO5iBAr/JvdmGGy8AH+c7o0FCv8g+GYYFLwAf8HujQUK/3j4ZhgauwB/nO6NBQr/6/dmGDm6AH9I7o0FCv/j9mYYG7oAfwXujQUK/yf2ZhjXugB/Be6NBQr/RfZmGN+7AH9I7o0FCv8g+EQTckI/AAAAAAAKcHj4RBN4QX8NAAA/AAqyePhmGHhBfw0AED8ACuwg+GYYckI/AAAQAAAKiOv3RBOXQH9OAAB9AArA6/dmGJdAf04AEH0ACv/j9kQTeUCBXgAAvAAKwuP2Zhh5QIFeABC8AAr/J/ZEEzVBgSEAAPoACrwn9mYYNUGBIQAQ+gAK+EX2RBM9QrIAAAA5AQqGRfZmGD1CsgAAEDkBCqcm90QTykLzAAAAdwEKrSb3ZhjKQvMAABB3AQr/IPhEE3JCPwAAALYBCnAg+GYYckI/AAAQtgEKiCD4RBNyQgCBVA1iBApUJvdEE8pCAIEvDWIEClJF9kQTPUIAgdwMYgQKVif2RBM1QQCBmQxiBApd4/ZEE3lAAIGZDGIECmLr90QTl0AAgdwMYgQKYXj4RBN4QQCBLw1iBApbJvdmGMpCAH8vDY0FCq4g+GYYckIAf1QNjQUKwHj4Zhh4QQB/Lw2NBQro6/dmGJdAAH/cDI0FCvXj9mYYeUAAf5kMjQUK9if2Zhg1QQB/mQyNBQrtRfZmGD1CAH/cDI0FCsqQCUQTFLw/AAAAAAAKxegJRBMau38NAAA/AArL6AlmGBq7fw0AED8ACv+QCWYYFLw/AAAQAAAK/1sJRBM5un9OAAB9AArZWwlmGDm6f04AEH0ACv9TCEQTG7qBXgAAvAAK2lMIZhgbuoFeABC8AAr/lwdEE9e6gSEAAPoACsmXB2YY17qBIQAQ+gAK/7UHRBPfu7IAAAA5AQrDtQdmGN+7sgAAEDkBCv+WCEQTbLzzAAAAdwEKv5YIZhhsvPMAABB3AQr/kAlEExS8PwAAALYBCsWQCWYYFLw/AAAQtgEK/5AJRBMUvACBuPJiBAr/lghEE2y8AIGT8mIECv+1B0QT37sAgUDyYgQK/5cHRBPXugCB/fFiBAr/UwhEExu6AIH98WIECv9bCUQTOboAgUDyYgQK/+gJRBMauwCBk/JiBAr/lghmGGy8AH+T8o0FCv+QCWYYFLwAf7jyjQUK/+gJZhgauwB/k/KNBQr/WwlmGDm6AH9A8o0FCv9TCGYYG7oAf/3xjQUK/5cHZhjXugB//fGNBQr/tQdmGN+7AH9A8o0FCv+QCUQTckI/AAAAAAAKcOgJRBN4QX8NAAA/AAqy6AlmGHhBfw0AED8ACuyQCWYYckI/AAAQAAAKiFsJRBOXQH9OAAB9AArAWwlmGJdAf04AEH0ACv9TCEQTeUCBXgAAvAAKwlMIZhh5QIFeABC8AAr/lwdEEzVBgSEAAPoACryXB2YYNUGBIQAQ+gAK+LUHRBM9QrIAAAA5AQqGtQdmGD1CsgAAEDkBCqeWCEQTykLzAAAAdwEKrZYIZhjKQvMAABB3AQr/kAlEE3JCPwAAALYBCnCQCWYYckI/AAAQtgEKiJAJRBNyQgCBTBFiBApUlghEE8pCAIEnEWIEClK1B0QTPUIAgdQQYgQKVpcHRBM1QQCBkRBiBApdUwhEE3lAAIGREGIECmJbCUQTl0AAgdQQYgQKYegJRBN4QQCBJxFiBApblghmGMpCAH8nEY0FCq6QCWYYckIAf0wRjQUKwOgJZhh4QQB/JxGNBQroWwlmGJdAAH/UEI0FCvVTCGYYeUAAf5EQjQUK9pcHZhg1QQB/kRCNBQrttQdmGD1CAH/UEI0FCsqV+EY7DCGcnFD+fQ0I/5X4ujpGIZycUP5QDQj/I/jUOmAhnJw2/lANCP8J+EY7RiGcnCP+fQ0I/5X4gDrSIcqcTvhQ/gj/Cfi6OtIhypxO+CP+CP8j+NQ6YCHKnGj4I/4I/5X4ujpGIcqce/hQ/gj/z/dGO9IhnMpO+H0NCP8J+EY7RiGcynv4fQ0I/yP41DpgIZzKe/hjDQj/Cfi6OtIhnMpO+FANCP+V+EY7lCPl5VD+fQ0I/Qn4RjtaI+XlI/59DQj7I/jUOkAj5eUj/mMNCP2V+Lo6WiPl5VD+UA0I/8/3RjvOIrflFPh9DQj/Cfi6Os4it+UU+FANCP4j+NQ6QCO35fr3UA0I/gn4RjtaI7fl5/d9DQj9lfiAOs4i5bcU+FD+CP6V+Lo6WiPlt+f3UP4I/iP41DpAI+W35/c2/gj9Cfi6Os4i5bcU+CP+CP8xCEY7ziJJ5RT4fQ0I//cHRjtaI0nl5/d9DQj/3QfUOkAjSeXn92MNCP/3B7o6ziJJ5RT4UA0I/2sHRjuUIxvlsAF9DQj/awe6OlojG+WwAVANCP7dB9Q6QCMb5coBUA0I/vcHRjtaIxvl3QF9DQj9aweAOs4iG7cU+LABCP/3B7o6ziIbtxT43QEI/90H1DpAIxu3+vfdAQj/awe6OlojG7fn97ABCP9rB0Y7DCFknLABfQ0I//cHRjtGIWSc3QF9DQj/3QfUOmAhZJzdAWMNCP9rB7o6RiFknLABUA0I/zEIRjvSIWTKTvh9DQj/9we6OtIhZMpO+FANCP/dB9Q6YCFkymj4UA0I//cHRjtGIWTKe/h9DQj/aweAOtIhNpxO+LABCP9rB7o6RiE2nHv4sAEI/90H1DpgITace/jKAQj/9we6OtIhNpxO+N0BCP+V+I47DCGcZFD+jQ0I/wn4jjtGIZxkI/6NDQj/I/gAPGAhnGQj/qcNCP+V+Bo8RiGcZFD+ug0I/8/3jjvSIZw2TviNDQj/CfgaPNIhnDZO+LoNCP8j+AA8YCGcNmj4ug0I/wn4jjtGIZw2e/iNDQj/lfhUPNIhymRO+FD+CP+V+Bo8RiHKZHv4UP4I/yP4ADxgIcpke/g2/gj/CfgaPNIhymRO+CP+CP/P9447ziK3GxT4jQ0I/An4jjtaI7cb5/eNDQj7I/gAPEAjtxvn96cNCPsJ+Bo8ziK3GxT4ug0I/pX4jjuUI+UbUP6NDQj8lfgaPFoj5RtQ/roNCPwj+AA8QCPlGzb+ug0I/Qn4jjtaI+UbI/6NDQj9lfhUPM4i5UkU+FD+CP8J+Bo8ziLlSRT4I/4I/yP4ADxAI+VJ+vcj/gj9lfgaPFoj5Unn91D+CP1rB447lCMbG7ABjQ0I+/cHjjtaIxsb3QGNDQj73QcAPEAjGxvdAacNCP1rBxo8WiMbG7ABug0I/DEIjjvOIkkbFPiNDQj+9wcaPM4iSRsU+LoNCP7dBwA8QCNJG/r3ug0I/vcHjjtaI0kb5/eNDQj8awdUPM4iG0kU+LABCP9rBxo8WiMbSef3sAEI/90HADxAIxtJ5/fKAQj/9wcaPM4iG0kU+N0BCP9rB447DCFkZLABjQ0I/2sHGjxGIWRksAG6DQj/3QcAPGAhZGTKAboNCP/3B447RiFkZN0BjQ0I/2sHVDzSITZkTviwAQj/9wcaPNIhNmRO+N0BCP/dBwA8YCE2ZGj43QEI/2sHGjxGITZke/iwAQj/MQiOO9IhZDZO+I0NCP/3B447RiFkNnv4jQ0I/90HADxgIWQ2e/inDQj/9wcaPNIhZDZO+LoNCP+V+EY7DCFagVD+fQ0I/2sHRjsMIVqBsAF9DQj/awe6OkYhWoGwAVANCP+V+Lo6RiFagVD+UA0I/5X4ujpGISWBe/hQ/gj/awe6OkYhJYF7+LABCP9rB4A60iElgU74sAEI/5X4gDrSISWBTvhQ/gj/aweAOs4iJaYU+LABCP9rB4A60iElpk74sAEI//cHujrSISWmTvjdAQj/9we6Os4iJaYU+N0BCP/3B7o6ziJa2xT4UA0I/vcHujrSIVrbTvhQDQj/MQhGO9IhWttO+H0NCP8xCEY7ziJa2xT4fQ0I/5X4gDrOIgCmFPhQ/gj/aweAOs4iAKYU+LABCP9rB7o6WiMApuf3sAEI/5X4ujpaIwCm5/dQ/gj/lfi6OlojANtQ/lANCP5rB7o6WiMA27ABUA0I/msHRjuUIwDbsAF9DQj+lfhGO5QjANtQ/n0NCP2V+IA60iHbpk74UP4I/5X4gDrOItumFPhQ/gj/Cfi6Os4i26YU+CP+CP4J+Lo60iHbpk74I/4I/wn4ujrSIabbTvhQDQj/Cfi6Os4iptsU+FANCP/P90Y7ziKm2xT4fQ0I/c/3RjvSIabbTvh9DQj/lfhUPNIhJX9O+FD+CP9rB1Q80iElf074sAEI/2sHGjxGISV/e/iwAQj/lfgaPEYhJX97+FD+CP+V+Bo8RiFaf1D+ug0I/2sHGjxGIVp/sAG6DQj/aweOOwwhWn+wAY0NCP+V+I47DCFaf1D+jQ0I/8/3jjvSIaYlTviNDQj/z/eOO84ipiUU+I0NCP8J+Bo8ziKmJRT4ug0I/gn4GjzSIaYlTvi6DQj/CfgaPNIh21pO+CP+CP8J+Bo8ziLbWhT4I/4I/ZX4VDzOIttaFPhQ/gj+lfhUPNIh21pO+FD+CP+V+I47lCMAJVD+jQ0I/WsHjjuUIwAlsAGNDQj/awcaPFojACWwAboNCPuV+Bo8WiMAJVD+ug0I/JX4GjxaIwBa5/dQ/gj9awcaPFojAFrn97ABCP9rB1Q8ziIAWhT4sAEI/5X4VDzOIgBaFPhQ/gj9MQiOO84iWiUU+I0NCP8xCI470iFaJU74jQ0I//cHGjzSIVolTvi6DQj/9wcaPM4iWiUU+LoNCP/3Bxo8ziIlWhT43QEI//cHGjzSISVaTvjdAQj/awdUPNIhJVpO+LABCP9rB1Q8ziIlWhT4sAEI/s/3RjvSIYElTvh9DQj/z/eOO9IhgSVO+I0NCP8J+I47RiGBJXv4jQ0I/wn4RjtGIYEle/h9DQj/CfhGO0YhgVoj/n0NCP8J+I47RiGBWiP+jQ0I/5X4jjsMIYFaUP6NDQj/lfhGOwwhgVpQ/n0NCP+V+EY7lCPbAFD+fQ0I/ZX4jjuUI9sAUP6NDQj9CfiOO1oj2wAj/o0NCP0J+EY7WiPbACP+fQ0I/wn4RjtaI6YA5/d9DQj+CfiOO1ojpgDn940NCP7P9447ziKmABT4jQ0I/s/3RjvOIqYAFPh9DQj/MQhGO84iWgAU+H0NCPwxCI47ziJaABT4jQ0I/PcHjjtaI1oA5/eNDQj79wdGO1ojWgDn930NCP73B0Y7WiMlAN0BfQ0I+/cHjjtaIyUA3QGNDQj7aweOO5QjJQCwAY0NCP1rB0Y7lCMlALABfQ0I/2sHRjsMIX9asAF9DQj/aweOOwwhf1qwAY0NCP/3B447RiF/Wt0BjQ0I//cHRjtGIX9a3QF9DQj/9wdGO0YhfyV7+H0NCP/3B447RiF/JXv4jQ0I/zEIjjvSIX8lTviNDQj/MQhGO9IhfyVO+H0NCP9rB0Y7DCF/f7ABfQ0I/5X4RjsMIX9/UP59DQj/lfiOOwwhf39Q/o0NCP9rB447DCF/f7ABjQ0I/2sHgDrSIQCBTviwAQj/aweAOs4iAIEU+LABCP+V+IA6ziIAgRT4UP4I/5X4gDrSIQCBTvhQ/gj/z/dGO9IhgQBO+H0NCP/P90Y7ziKBABT4fQ0I/8/3jjvOIoEAFPiNDQj/z/eOO9IhgQBO+I0NCP+V+EY7lCMAAFD+fQ0I/msHRjuUIwAAsAF9DQj/aweOO5QjAACwAY0NCP+V+I47lCMAAFD+jQ0I/jEIRjvOIn8AFPh9DQj/MQhGO9IhfwBO+H0NCP8xCI470iF/AE74jQ0I/zEIjjvOIn8AFPiNDQj/lfhUPNIhAH9O+FD+CP+V+FQ8ziIAfxT4UP4I/2sHVDzOIgB/FPiwAQj+awdUPNIhAH9O+LABCP8l8GgcWSsAgSP2ZPwHxSXwaBzvLgCBUvVk/AfFO+9oHO8uAIFS9S/8B9M772gcWSsAgSP2L/wH0zvvoCBZKwB/I/Yv/AfSO++gIO8uAH9S9S/8B9Il8KAg7y4Af1L1ZPwHxSXwoCBZKwB/I/Zk/AfCO+9oHFkrgQAj9ncGB/8772gc7y6BAFL1dwYH/zvvoCDvLoEAUvVtBwf/O++gIFkrgQAj9m0HB/8772gc7y4AAC/8dwYHxyXwaBzvLgAAZPx3BgfHJfCgIO8uAABk/G0HB8s776Ag7y4AAC/8bQcHzCXwaBzvLn8AUvV3Bgf/JfBoHFkrfwAj9ncGB/4l8KAgWSt/ACP2bQcH+SXwoCDvLn8AUvVtBwf/JfBoHFkrf39k/HcGB8c772gcWSt/fy/8dwYHyzvvoCBZK39/L/xtBwfLJfCgIFkrf39k/G0HB74l8GgcsTAAgez0ZPwHxSXwaBxHNACBG/Rk/AfFO+9oHEc0AIEb9C/8B9M772gcsTAAgez0L/wH0zvvoCCxMAB/7PQv/AfSO++gIEc0AH8b9C/8B9Il8KAgRzQAfxv0ZPwHxSXwoCCxMAB/7PRk/AfFO+9oHLEwgQDs9HcGB/8772gcRzSBABv0dwYH/zvvoCBHNIEAG/RtBwf/O++gILEwgQDs9G0HB/8772gcRzQAAC/8dwYHxyXwaBxHNAAAZPx3BgfHJfCgIEc0AABk/G0HB8s776AgRzQAAC/8bQcHzCXwaBxHNH8AG/R3Bgf/JfBoHLEwfwDs9HcGB/8l8KAgsTB/AOz0bQcH/yXwoCBHNH8AG/RtBwf/JfBoHLEwf39k/HcGB8I772gcsTB/fy/8dwYHyjvvoCCxMH9/L/xtBwfGJfCgILEwf39k/G0HB8gl8GgcCTYAgbTzZPwHxSXwaByfOQCB4/Jk/AfFO+9oHJ85AIHj8i/8B9M772gcCTYAgbTzL/wH0zvvoCAJNgB/tPMv/AfSO++gIJ85AH/j8i/8B9Il8KAgnzkAf+PyZPwHxSXwoCAJNgB/tPNk/AfFO+9oHAk2gQC083cGB/8772gcnzmBAOPydwYH/zvvoCCfOYEA4/JtBwf/O++gIAk2gQC0820HB/8772gcnzkAAC/8dwYHzCXwaByfOQAAZPx3BgfLJfCgIJ85AABk/G0HB8s776AgnzkAAC/8bQcHzCXwaByfOX8A4/J3Bgf/JfBoHAk2fwC083cGB/8l8KAgCTZ/ALTzbQcH/yXwoCCfOX8A4/JtBwf/JfBoHAk2f39k/HcGB8I772gcCTZ/fy/8dwYHyjvvoCAJNn9/L/xtBwfGJfCgIAk2f39k/G0HB8jFEGgcWSsAgSP20QMHzMUQaBzvLgCBUvXRAwfM2w9oHO8uAIFS9ZwDB8vbD2gcWSsAgSP2nAMHy9sPoCBZKwB/I/acAwfF2w+gIO8uAH9S9ZwDB8jFEKAg7y4Af1L10QMHy8UQoCBZKwB/I/bRAwfL2w9oHFkrgQAj9ncGB/7bD2gc7y6BAFL1dwYH/9sPoCDvLoEAUvVtBwf/2w+gIFkrgQAj9m0HB/rbD2gc7y4AAJwDdwYHwMUQaBzvLgAA0QN3BgfOxRCgIO8uAADRA20HB9LbD6Ag7y4AAJwDbQcHxcUQaBzvLn8AUvV3Bgf/xRBoHFkrfwAj9ncGB//FEKAgWSt/ACP2bQcH/8UQoCDvLn8AUvVtBwf/xRBoHFkrf3/RA3cGB9LbD2gcWSt/f5wDdwYHxNsPoCBZK39/nANtBwezxRCgIFkrf3/RA20HB9LFEGgcsTAAgez00QMHzMUQaBxHNACBG/TRAwfM2w9oHEc0AIEb9JwDB8vbD2gcsTAAgez0nAMHy9sPoCCxMAB/7PScAwfI2w+gIEc0AH8b9JwDB8jFEKAgRzQAfxv00QMHy8UQoCCxMAB/7PTRAwfL2w9oHLEwgQDs9HcGB//bD2gcRzSBABv0dwYH/9sPoCBHNIEAG/RtBwf/2w+gILEwgQDs9G0HB//bD2gcRzQAAJwDdwYHwMUQaBxHNAAA0QN3BgfOxRCgIEc0AADRA20HB9LbD6AgRzQAAJwDbQcHxcUQaBxHNH8AG/R3Bgf/xRBoHLEwfwDs9HcGB//FEKAgsTB/AOz0bQcH/8UQoCBHNH8AG/RtBwf/xRBoHLEwf3/RA3cGB8jbD2gcsTB/f5wDdwYHxdsPoCCxMH9/nANtBwe/xRCgILEwf3/RA20HB9LFEGgcCTYAgbTz0QMHzMUQaByfOQCB4/LRAwfM2w9oHJ85AIHj8pwDB8vbD2gcCTYAgbTznAMHy9sPoCAJNgB/tPOcAwfI2w+gIJ85AH/j8pwDB8jFEKAgnzkAf+Py0QMHy8UQoCAJNgB/tPPRAwfL2w9oHAk2gQC083cGB//bD2gcnzmBAOPydwYH/9sPoCCfOYEA4/JtBwf/2w+gIAk2gQC0820HB//bD2gcnzkAAJwDdwYHxcUQaByfOQAA0QN3BgfTxRCgIJ85AADRA20HB9PbD6AgnzkAAJwDbQcHxcUQaByfOX8A4/J3Bgf/xRBoHAk2fwC083cGB//FEKAgCTZ/ALTzbQcH/8UQoCCfOX8A4/JtBwf/xRBoHAk2f3/RA3cGB8jbD2gcCTZ/f5wDdwYHxdsPoCAJNn9/nANtBwe/xRCgIAk2f3/RA20HB9KS/1gXyKGLuQAAAAANZZH/6RKQoo+2AADmAA3/W/orElunjb4wA+YADf9k+m4WtKaJwDADAAANZ5L/mRBio5ayAADMAQ3/ZPrzDwqok7swA8wBDf+S/5kQYqOWsgAAzAEE/5L/tg/Co5qvAACyAgT/ZPoYD1qol7cwA7ICBP9k+vMPCqiTuzADzAEE/5L/tg/Co5qvAACyAg3/kv/wB1uooqkAAJgDDf9k+qAHL6yesTADmAMN/2T6GA9aqJe3MAOyAg3/kv/wB1uooqkAAJgDCP+S/90GKKmnpQAAfgQI/2T6mAbarKKuMAN+BAj/ZPqgBy+snrEwA5gDCP+S/90GKKmnpQAAfgQO/5P/TQVlqqujAABkBQ7/e/oXBeKtqKowA2QFDv9k+pgG2qyirjADfgQO/6H/eQLUrLCiAABKBg7/MfthAumvsacwA0oGDv+4/6EAjK64oQAAMAcO/1X8mwBZscGhMAMwBw7/0f8AACmv2pQAABYIDv+i/QAA27HekzADFggO/y8AAAApryaUAAD8CA7/XgIAANuxIpMwA/wIDv9IAKEAjK5IoQAA4gkO/6sDmwBZsT+hMAPiCQ7/XwB5AtSsUKIAAMgKDv/PBGEC6a9PpzADyAoO/20ATQVlqlWjAACuCw7/hQUXBeKtWKowA64LDv9uAN0GKKlZpQAAlAwO/5wFmAbarF6uMAOUDA7/bgDdBiipWaUAAJQMCP9uAPAHW6heqQAAeg0I/5wFoAcvrGKxMAN6DQj/nAWYBtqsXq4wA5QMCP9uAPAHW6heqQAAeg0N/24Atg/Co2avAABgDg3/nAUYD1qoabcwA2AODf+cBaAHL6xisTADeg0N/24Atg/Co2avAABgDgT/bgCZEGKjarIAAEYPBP+cBfMPCqhtuzADRg8E/5wFGA9aqGm3MANgDgT/bgCZEGKjarIAAEYPDf9vAOkSkKJxtgAALBAN/6UFKxJbp3O+MAMsEA3/nAXzDwqobbswA0YPDf9uAFgXyKF1uQAAEhENY5wFbha0pnfAMAMSEQ1mbgBYF8ihAGsAABIREHSS/1gXyKEAawAA+BEQemT6bha0pgBrMAP4ERBvnAVuFrSmAGswAxIREGwT9VARgK+Iz2AG5gAN/yP1YBUSr4XSYAYAAA1mI/UzD/SvjMxgBswBDf8j9WMOKbCOyWAGsgIE/yP1Mw/0r4zMYAbMAQT/I/VEB7Gyk8RgBpgDDf8j9WMOKbCOyWAGsgIN/yP1SQYjs5i/YAZ+BAj/I/VEB7Gyk8RgBpgDCP9R9doE0bOkt2AGZAUO/yP1SQYjs5i/YAZ+BA7/sfZEAii1tq1gBkoGDv/m+JQAG7bOoGAGMAcO/2r7AABxtuyOYAYWCA7/lgQAAHG2FI5gBvwIDv8aB5QAG7YyoGAG4gkO/08JRAIotUqtYAbICg7/rwraBNGzXLdgBq4LDv/dCkkGI7Nov2AGlAwO/90KRAexsm3EYAZ6DQj/3QpJBiOzaL9gBpQMCP/dCmMOKbByyWAGYA4N/90KRAexsm3EYAZ6DQ3/3QozD/SvdMxgBkYPBP/dCmMOKbByyWAGYA4E/+0KUBGAr3jPYAYsEA3/3QozD/SvdMxgBkYPDf/dCmAVEq970mAGEhENaZwFbha0pgBxMAMSERBtZPpuFrSmAHEwA/gREG8j9WAVEq8AcWAG+BEQat0KYBUSrwBxYAYSERBrGPEQEH+5hd+PCeYADf8v8dQTVrmBHo8JAAANZi/xGQ6quYfdjwnMAQ3/L/FYDb25ht2PCbICBP8v8RkOqrmH3Y8JzAEE/y/xvgauuojZjwmYAw3/L/FYDb25ht2PCbICDf8v8dQF2LqQ048JfgQI/y/xvgauuojZjwmYAwj/bfGABBi7pMOPCWQFDv8v8dQF2LqQ048JfgQO/07zGgKYu76xjwlKBg7/UPaJAPK72J6PCTAHDv+/+QAAErzzi48JFggO/0EGAAASvA2Ljwn8CA7/sAmJAPK7KJ6PCeIJDv+yDBoCmLtCsY8JyAoO/5MOgAQYu1zDjwmuCw7/0Q7UBdi6cNOPCZQMDv/RDr4Grrp42Y8Jeg0I/9EO1AXYunDTjwmUDAj/0Q5YDb25et2PCWAODf/RDr4Grrp42Y8Jeg0N/9EOGQ6quXndjwlGDwT/0Q5YDb25et2PCWAOBP/oDhAQf7l7348JLBAN/9EOGQ6quXndjwlGDw3/0Q7UE1a5fx6PCRIRDWjdCmAVEq8AbmAGEhEQayP1YBUSrwBuYAb4ERBqL/HUE1a5AG6PCfgREGnRDtQTVrkAbo8JEhEQbDPuUg+yxoPpvwzmAA3/Tu7qErLGhBe/DAAADWdO7nMNssaE6L8MzAEN/07uuwyyxoLqvwyyAgT/Tu5zDbLGhOi/DMwBBP9O7m4GssaC6b8MmAMN/07uuwyyxoLqvwyyAg3/Tu6QBbLGjeC/DH4ECP9O7m4GssaC6b8MmAMI/5nuSwSyxqnJvwxkBQ7/Tu6QBbLGjeC/DH4EDv/W8AECssbHsL8MSgYO/270gwCyxuKbvwwwBw7/iPgAALLG94m/DBYIDv94BwAAssYJib8M/AgO/5ILgwCyxh6bvwziCQ7/Kg8BArLGObC/DMgKDv9nEUsEssZXyb8MrgsO/7IRkAWyxnPgvwyUDA7/shFuBrLGfum/DHoNCP+yEZAFssZz4L8MlAwI/7IRuwyyxn7qvwxgDg3/shFuBrLGfum/DHoNDf+yEXMNssZ86L8MRg8E/7IRuwyyxn7qvwxgDgT/zRFSD7LGfem/DCwQDf+yEXMNssZ86L8MRg8N/7IR6hKyxnwXvwwSEQ1q0Q7UE1a5AHePCRIREGwv8dQTVrkAd48J+BEQbk7u6hKyxgB3vwz4ERBtshHqErLGAHe/DBIREG0i65QOpNeD9O8P5gAN/0LrABKk14UO7w8AAA1nQuvMDKTXhfLvD8wBDf9C6x0MpNeBCu8PsgIE/0LrzAyk14Xy7w/MAQT/QusfBqTXgQrvD5gDDf9C6x0MpNeBCu8PsgIN/0LrSwWk14/p7w9+BAj/QusfBqTXgQrvD5gDCP+Z6xYEpNevy+8PZAUO/0LrSwWk14/p7w9+BA7/Ou7oAaTXzq/vD0oGDv9w8nwApNfnme8PMAcO/z73AACk1/mI7w8WCA7/wggAAKTXB4jvD/wIDv+QDXwApNcZme8P4gkO/8YR6AGk1zKv7w/ICg7/ZxQWBKTXUcvvD64LDv++FEsFpNdx6e8PlAwO/74UHwak138K7w96DQj/vhRLBaTXcenvD5QMCP++FB0MpNd/Cu8PYA4N/b4UHwak138K7w96DQ3/vhTMDKTXe/LvD0YPBP2+FB0MpNd/Cu8PYA4E/d4UlA6k13307w8sEA3/vhTMDKTXe/LvD0YPDf2+FAASpNd7Du8PEhENabIR6hKyxgB5vwwSERBtTu7qErLGAHm/DPgREG1C6wASpNcAee8P+BEQbb4UABKk1wB57w8SERBtIutaDjTqg/4fE+YADf9C67gRNOqGBR8TAAANaELrmQw06oX8HxPMAQ3/QuvtCzTqgQAfE7ICBP9C65kMNOqF/B8TzAEE/0LrBgY06oEAHxOYAw3/QuvtCzTqgQAfE7ICDf9C6zYFNOqR8B8TfgQI/0LrBgY06oEAHxOYAwj/mesGBDTqs80fE2QFDv9C6zYFNOqR8B8TfgQO/zru4QE06tOuHxNKBg7/cPJ6ADTq6pcfEzAHDv8+9wAANOr6hx8TFggO/8IIAAA06gaHHxP8CA7/kA16ADTqFpcfE+IJDv/GEeEBNOotrh8TyAoO/2cUBgQ06k3NHxOuCw7/vhQ2BTTqb/AfE5QMDv++FAYGNOp/AB8Teg0I/74UNgU06m/wHxOUDAj/vhTtCzTqfwAfE2AODf++FAYGNOp/AB8Teg0N/74UmQw06nv8HxNGDwT/vhTtCzTqfwAfE2AOBP/eFFoONOp9/h8TLBAN/74UmQw06nv8HxNGDw3/vhS4ETTqegUfExIRDWq+FAASpNcAfe8PEhEQa0LrABKk1wB97w/4ERBsQuu4ETTqAH0fE/gREGu+FLgRNOoAfR8TEhEQayLrPQ44BIP+TxbmAA3/QuuUETgEhgVPFgAADWhC64AMOASF/E8WzAEN/0Lr1As4BIEATxayAgT/QuuADDgEhfxPFswBBP9C6/oFOASBAE8WmAMN/0Lr1As4BIEATxayAg3/QusrBTgEkfBPFn4ECP9C6/oFOASBAE8WmAMI/5nr/QM4BLTNTxZkBQ7/QusrBTgEkfBPFn4EDv867t0BOATTrk8WSgYO/3DyegA4BOqXTxYwBw7/PvcAADgE+odPFhYIDv/CCAAAOAQGh08W/AgO/5ANegA4BBaXTxbiCQ7/xhHdATgELa5PFsgKDv9nFP0DOARMzU8WrgsO/74UKwU4BG/wTxaUDA7/vhT6BTgEfwBPFnoNCP++FCsFOARv8E8WlAwI/74U1As4BH8ATxZgDg3/vhT6BTgEfwBPFnoNDf++FIAMOAR7/E8WRg8E/74U1As4BH8ATxZgDgT/3hQ9DjgEff5PFiwQDf++FIAMOAR7/E8WRg8N/74UlBE4BHoFTxYSEQ1qvhS4ETTqAH4fExIREGtC67gRNOoAfh8T+BEQa0LrlBE4BAB+Txb4ERBrvhSUETgEAH5PFhIREGsi6z0ObBuD/n4Z5gAN/0LrlBFsG4YFfhkAAA1oQuuADGwbhfx+GcwBDf9C69QLbBuBAH4ZsgIE/0LrgAxsG4X8fhnMAQT/Quv6BWwbgQB+GZgDDf9C69QLbBuBAH4ZsgIN/0LrKwVsG5Hwfhl+BAj/Quv6BWwbgQB+GZgDCP+Z6/0DbBu0zX4ZZAUO/0LrKwVsG5Hwfhl+BA7/Ou7dAWwb065+GUoGDv9w8noAbBvql34ZMAcO/z73AABsG/qHfhkWCA7/wggAAGwbBod+GfwIDv+QDXoAbBsWl34Z4gkO/8YR3QFsGy2ufhnICg7/ZxT9A2wbTM1+Ga4LDv++FCsFbBtv8H4ZlAwO/74U+gVsG38Afhl6DQj/vhQrBWwbb/B+GZQMCP++FNQLbBt/AH4ZYA4N/74U+gVsG38Afhl6DQ3/vhSADGwbe/x+GUYPBP++FNQLbBt/AH4ZYA4E/94UPQ5sG33+fhksEA3/vhSADGwbe/x+GUYPDf++FJQRbBt6BX4ZEhENar4UlBE4BAB/TxYSERBrQuuUETgEAH9PFvgREGtC65QRbBsAf34Z+BEQa74UlBFsGwB/fhkSERBrIuuUDkAvg/6uHOYADf9C6wASQC+FBa4cAAANaELrzAxAL4X8rhzMAQ3/QusdDEAvgQCuHLICBP9C68wMQC+F/K4czAEE/0LrHwZAL4EArhyYAw3/QusdDEAvgQCuHLICDf9C60sFQC+R8a4cfgQI/0LrHwZAL4EArhyYAwj/mesWBEAvs86uHGQFDv9C60sFQC+R8a4cfgQO/zru6AFAL9OvrhxKBg7/cPJ8AEAv6ZiuHDAHDv8+9wAAQC/6h64cFggO/8IIAABALwaHrhz8CA7/kA18AEAvF5iuHOIJDv/GEegBQC8tr64cyAoO/2cUFgRAL03OrhyuCw7/vhRLBUAvb/GuHJQMDv++FB8GQC9/AK4ceg0I/74USwVAL2/xrhyUDAj/vhQdDEAvfwCuHGAODf++FB8GQC9/AK4ceg0N/74UzAxAL3v8rhxGDwT/vhQdDEAvfwCuHGAOBP/eFJQOQC99/q4cLBAN/74UzAxAL3v8rhxGDw3/vhQAEkAvewWuHBIRDWm+FJQRbBsDf34ZEhEQa0LrlBFsGwN/fhn4ERBrQusAEkAvA3+uHPgREGu+FAASQC8Df64cEhEQayLr+w4QOoz+3h/mAA3/Qut+EhQ6jgTeHwAADWdC6yYNDDqP+94fzAEN/0LrcgwJOoz/3h+yAgT/QusmDQw6j/veH8wBBP9C60oG6DmO/t4fmAMN/0LrcgwJOoz/3h+yAg3/QutwBeI5m/DeH34ECP9C60oG6DmO/t4fmAMI/5nrMwTYObfS3h9kBQ7/QutwBeI5m/DeH34EDv867vYBxDnTs94fSgYO/3DygAC1Oemb3h8wBw7/PvcAALA5+YjeHxYIDv/CCAAAsDkHiN4f/AgO/5ANgAC1OReb3h/iCQ7/xhH2AcQ5LbPeH8gKDv9nFDME2DlJ0t4frgsO/74UcAXiOWXw3h+UDA7/vhRKBug5cv7eH3oNCP++FHAF4jll8N4flAwI/74UcgwJOnT/3h9gDg3/vhRKBug5cv7eH3oNDf++FCYNDDpx+94fRg8E/74UcgwJOnT/3h9gDgT/3hT7DhA6dP7eHywQDf++FCYNDDpx+94fRg8N/74UfhIUOnIE3h8SEQ1ovhQAEkAvBn+uHBIREGtC6wASQC8Gf64c+BEQa0LrfhIUOgZ/3h/4ERBrvhR+EhQ6Bn/eHxIREGuh7JsPl0OY/Q4j5gAN/77sRBPIQ5cCDiMAAA1ovuyzDVdDm/oOI8wBDf++7PcMN0Ob+w4jsgIE/77ssw1XQ5v6DiPMAQT/vuyNBntBn/kOI5gDDf++7PcMN0Ob+w4jsgIN/77sqgUmQanuDiN+BAj/vuyNBntBn/kOI5gDCP8P7WAEn0C/1A4jZAUO/77sqgUmQanuDiN+BA7/gO8LAo4/1bcOI0oGDv9p84UAxz7png4jMAcO/9/3AAB/PvmJDiMWCA7/IQgAAH8+B4kOI/wIDv+XDIUAxz4Xng4j4gkO/4AQCwKOPyu3DiPICg7/8RJgBJ9AQdQOI64LDv9CE6oFJkFX7g4jlAwO/0ITjQZ7QWH5DiN6DQj/QhOqBSZBV+4OI5QMCP9CE/cMN0Nl+w4jYA4N/0ITjQZ7QWH5DiN6DQ3/QhOzDVdDZfoOI0YPBP9CE/cMN0Nl+w4jYA4E/18Tmw+XQ2j9DiMsEA3/QhOzDVdDZfoOI0YPDf9CE0QTyENpAg4jEhENab4UfhIUOgl/3h8SERBrQut+EhQ6CX/eH/gREGu+7EQTyEMJfw4j+BEQa0ITRBPIQwl/DiMSERBsuu24D35Im/09JuYADf/W7WgTxkiZAj0mAAANXdbtzA0fSJ/5PSbMAQ3/1u0PDfBHn/o9JrICBP/W7cwNH0if+T0mzAEE/9btmQZgRaP3PSaYAw3/1u0PDfBHn/o9JrICDf/W7bUF4kSs7j0mfgQI/9btmQZgRaP3PSaYAwj/Iu5oBBxEv9Y9JmQFDv/W7bUF4kSs7j0mfgQO/2/wDwKJQta5PSZKBg7/IPSGAGJB6Z89JjAHDv9V+AAA+ED6iT0mFggO/6sHAAD4QAaJPSb8CA7/4AuGAGJBF589JuIJDv+RDw8CiUIquT0myAoO/94RaAQcREHWPSauCw7/KhK1BeJEVO49JpQMDv8qEpkGYEVd9z0meg0I/yoStQXiRFTuPSaUDAj/KhIPDfBHYfo9JmAODf8qEpkGYEVd9z0meg0N/yoSzA0fSGH5PSZGDwT/KhIPDfBHYfo9JmAOBP9GErgPfkhl/T0mLBAN/yoSzA0fSGH5PSZGDw3/KhJoE8ZIZwI9JhIRDV1CE0QTyEMDfw4jEhEQa77sRBPIQwN/DiP4ERBr1u1oE8ZIA389JvgREF0qEmgTxkgDfz0mEhEQX5L/WBfIoa6BdupQBQ1XbgBYF8ihroGp6lAFDVdvAOkSkKKugdbqTQQN/24AmRBio66BBuvHAw3/bgC2D8KjroEc65MDDf9uAPAHW6iugSfszgEN/5L/mRBio66B1OrHAw3/kf/pEpCiroGk6k0EDf9uAN0GKKmugVbskAEN/20ATQVlqq6Bnuw1AQ3/XwB5AtSsroEo7ZAADf9IAKEAjK6ugYftJQAN/y8AAAApr66Bpe0AAA3/0f8AACmvroGQ7QAADf+4/6EAjK6ugWftJQAN/6H/eQLUrK6B/eyQAA3/k/9NBWWqroFs7DUBDf+S/90GKKmugSTskAEN/5L/8AdbqK6B9evOAQ3/kv+2D8KjroHp6pMDDf8qEmgTxkgA3bIUagQN7dbtaBPGSADdbQxqBA3xuu24D35IAN1WDJQDDf/W7cwNH0gA3UcMJAMN/yoSzA0fSADdjBQkAw3/RhK4D35IAN2nFJQDDf/W7Q8N8EcA3T0M+QIN/yoSDw3wRwDdgRT5Ag3/1u2ZBmBFAN2nC4ABDf/W7bUF4kQA3YsLTAEN/yLuaAQcRADdbwsBAQ3/3hFoBBxEAN2QEwEBDf8qErUF4kQA3c8TTAEN/yoSmQZgRQDd6xOAAQ3/b/APAolCAN2ZC3gADf8g9IYAYkEA3S0MHwAN/1X4AAD4QADdCg0AAA3/qwcAAPhAAN2HEAAADf/gC4YAYkEA3ZURHwAN/5EPDwKJQgDdrxJ4AA3/Kv9iF0Khr6QAAAAABP+8/xQXzaEVmAAAMwAEtJD6Kxa4phSUVQEzAASv6/l0FkGmr6pVAQAABP4jAJoXU6Iz5QAAZwAEewn7tRYrpznlVQFnAAS3+f9uGE6iIy4AAJoABO3c+ogXJ6cnMFUBmgAE92f/vBjDoelqAADOAAT/N/rRF7Cm42dVAc4ABGsA/zYYPaGcTAAAAQEE/7/5Rxc9pppFVQEBAQT/Kv9iF0Khr6QAADUBBP/r+XQWQaavqlUBNQEE/lf1HhUOrxmXqwIzAAS9nPRgFbuusbGrAgAABPzf9a4VZq9G56sCZwAEXqv1gBZpry4zqwKaAAT27/TCFhav5WSrAs4ABGto9DIWvq6aOasCAQEE/5z0YBW7rrGxqwI1AQT8ZfGTE1C5G5gABDMABMqd8NATHLm2tgAEAAAE+ffxJxSKuVDmAARnAASHwfH4FJC5NDYABJoABPH48DUVXLnkYQAEzgAEa2bwoRQiuZgtAAQBAQT/nfDQExy5trYABDUBBPmE7qkSsMYbmlUFMwAE1Ljt5BKMxrm5VQUAAAT5G+8/E9bGVudVBWcABGrl7hAU2MY4OFUFmgAEhhjuSxS0xuZkVQXOAARqgu21E47GmihVBQEBBP+47eQSjMa5uVUFNQEE+XnrvxGi1xmZqwYzAATTqer5EZLXvL6rBgAABPkS7FYStNdd5asGZwAEo9vrJxO21zs8qwaaAAT4C+thE6bX5GKrBs4ABGty6soSlNeaIasGAQEE/6nq+RGS17y+qwY1AQT5eet3ETLqG5sACDMABNep6rARM+rAwAAIAAAE+RLsDxIz6mTkAAhnAASh2+vgEjXqQD8ACJoABO0L6xkTNurmZAAIzgAEanLqgRI16pwbAAgBAQT/qeqwETPqwMAACDUBBPl561MRNwQbm1UJMwAE16nqjBE4BMDBVQkAAAT5EuzrETgEZOVVCWcABKHb67wSOARAP1UJmgAE7Qvr9RI5BOZkVQnOAARqcupdEjgEnBtVCQEBBP+p6owROATAwVUJNQEE+XnrUxFuGxqcqwozAATXqeqMEW0bwcGrCgAABPkS7OsRbRtj5asKZwAEoNvrvBJrG0A/qwqaAATtC+v1Emob5WWrCs4ABGpy6l0SaxucG6sKAQEE/6nqjBFtG8HBqwo1AQT5eeu/EUYvGp4ADDMABNep6vgRRS/BwgAMAAAE+RLsVxJCL2PlAAxnAASd2+soEzsvQUAADJoABPIL62ETOi/jZQAMzgAEanLqyRI+L5wcAAwBAQT/qer4EUUvwcIADDUBBPl56z0SHToYnVUNMwAEyqnqdxIoOsTGVQ0AAAT5EuzVEgg6ZN9VDWcABJ3b66UTADpDRFUNmgAE+Avr3xMLOuBjVQ3OAARrcupHEyA6oBlVDQEBBP+p6ncSKDrExlUNNQEE+fXsAxPLQxmbqw4zAATMKOw9E+xDx8irDgAABPmM7ZoTqENn2asOZwAElVXtaxSkQ0VHqw6aAATxh+ylFMVD5WSrDs4ABGrx6w4U6EOpGasOAQEE/yjsPRPsQ8fIqw41AQT5C+4nE8BIHJoAEDMABJdA7WET60jIxwAQAAAE/qHuvhObSGfWABBnAASsbO6PFKFIRkcAEJoABPmh7ckUzEjnYwAQzgAEawrtMhTxSKsYABABAQT/QO1hE+tIyMcAEDUBBP4q/2IXQqF0Q0DqUgUE8wD/Nhg9oXRDNeqCBQT5Z/+8GMOhdENr6qEFBO35/24YTqJ0Q6zqjwUExiMAmhdTonRDt+pfBQSAvP8UF82hdEOB6kAFBOYK7TIU8UgWA0kMmQQE70DtYRPrSBYDUwxpBAT/C+4nE8BIFgN4DFwEBPeh7r4Tm0gWA5IMfgQE92zujxShSBYDhwyuBATpoe3JFMxIFgNiDLsEBGIHAG4YTqLdLgAAAAAE7d3/mhdTos3lAAAzAAR29wS1Fiunx+VVATMABK8kBYgXJ6fZMFUBAAAE+kQAFBfNoeuYAABnAAS0cAUrFrim7JRVAWcABLDWAGIXQqFRpAAAmgAE/xUGdBZBplGqVQGaAAT6AAE2GD2hZEwAAM4ABP9BBkcXPaZmRVUBzgAE/5kAvBjDoRdqAAABAQT/yQXRF7CmHWdVAQEBBGgHAG4YTqLdLgAANQEE7SQFiBcnp9kwVQE1AQT6IQquFWavuuerAjMABF5VCoAWaa/SM6sCAAAE+KkKHhUOr+eXqwJnAATEZAtgFbuuT7GrApoABPmYCzIWvq5mOasCzgAE/xELwhYWrxtkqwIBAQRmVQqAFmmv0jOrAjUBBPgJDicUirmw5gAEMwAEiT8O+BSQucw2AAQAAATxmw6TE1C55ZgABGcABM1jD9ATHLlKtgAEmgAE/5oPoRQiuWgtAATOAAT/CA81FVy5HGEABAEBBGY/DvgUkLnMNgAENQEE8eUQPxPWxqrnVQUzAARjGxEQFNjGyDhVBQAABH58EakSsMblmlUFZwAE0EgS5BKMxke5VQWaAAT9fhK1E47GZihVBc4ABP/oEUsUtMYaZFUFAQEEZhsREBTYxsg4VQU1AQR+7hNWErTXo+WrBjMABJolFCcTttfFPKsGAAAE7IcUvxGi1+eZqwZnAATQVxX5EZLXRL6rBpoABP6OFcoSlNdmIasGzgAE//UUYROm1xxiqwYBAQRmJRQnE7bXxTyrBjUBBOzuEw8SM+qc5AAIMwAEmCUU4BI16sA/AAgAAATyhxR3ETLq5ZsACGcABN1XFbARM+pAwAAImgAE+44VgRI16mQbAAjOAAT/9RQZEzbqGmQACAEBBGYlFOASNerAPwAINQEE8u4T6xE4BJzlVQkzAASYJRS8EjgEwD9VCQAABPSHFFMRNwTlm1UJZwAE3VcVjBE4BEDBVQmaAAT7jhVdEjgEZBtVCc4ABP/1FPUSOQQaZFUJAQEEZiUUvBI4BMA/VQk1AQT07hPrEW0bneWrCjMABJglFLwSaxvAP6sKAAAE9IcUUxFuG+acqwpnAATdVxWMEW0bP8GrCpoABPyOFV0SaxtkG6sKzgAE//UU9RJqGxtlqwoBAQRmJRS8EmsbwD+rCjUBBPTuE1cSQi+d5QAMMwAEmiUUKBM7L79AAAwAAAT4hxS/EUYv5p4ADGcABN1XFfgRRS8/wgAMmgAE/I4VyRI+L2QcAAzOAAT/9RRhEzovHWUADAEBBGYlFCgTOy+/QAAMNQEE+O4T1RIIOpzfVQ0zAASbJRSlEwA6vURVDQAABPeHFD0SHTronVUNZwAE1VcVdxIoOjzGVQ2aAAT+jhVHEyA6YBlVDc4ABP/1FN8TCzogY1UNAQEEZiUUpRMAOr1EVQ01AQT3dBKaE6hDmdmrDjMABJurEmsUpEO7R6sOAAAE8gsTAxPLQ+ebqw5nAATV2BM9E+xDOcirDpoABPwPFA4U6ENXGasOzgAE/3kTpRTFQxtkqw4BAQRmqxJrFKRDu0erDjUBBPJfEb4Tm0iZ1gAQMwAErZQRjxShSLpHABAAAAT39REnE8BI5JoAEGcABKrAEmET60g4xwAQmgAE//YSMhTxSFUYABDOAAT/XxLJFMxIGWMAEAEBBGaUEY8UoUi6RwAQNQEE9wcAbhhOooxDr+qPBQTHmQC8GMOhjEOx6qEFBPgAATYYPaGMQ6rqggUE+tYAYhdCoYxDoupSBQT5RAAUF82hjEOg6kAFBObd/5oXU6KMQ6fqXwUEeF8SyRTMSOoDvxS7BARilBGPFKFI6gOHFK4EBO1fEb4Tm0jqA3kUfgQE9/URJxPASOoDpBRcBAT3wBJhE+tI6gPcFGkEBP/2EjIU8UjqA+oUmQQE/6H+2h9gxACBkQ2w/wTDof7aH6TFAIFIDbD/BMen79ofpMUAgUgNSPwEu6fv2h9gxACBkQ1I/AS7p+9GIGDEAH+RDUj8BP+n70YgpMUAf0gNSPwE/6H+RiCkxQB/SA2w/wT/of5GIGDEAH+RDbD/BP+n79ofYMSBAJENPwcEX6fv2h+kxYEASA0/BwRgp+9GIKTFgQBIDVgHBPan70YgYMSBAJENWAcE9qfv2h+kxQAASPw/BwSYof7aH6TFAACw/z8HBJGh/kYgpMUAALD/WAcE0afvRiCkxQAASPxYBwTUof7aH6TFfwBIDT8HBGCh/tofYMR/AJENPwcEYKH+RiBgxH8AkQ1YBwTuof5GIKTFfwBIDVgHBO6h/tofYMR/f7D/PwcEj6fv2h9gxH9/SPw/BwSPp+9GIGDEf39I/FgHBMWh/kYgYMR/f7D/WAcE0FkQ2h9gxACBkQ24AwS6WRDaH6TFAIFIDbgDBMRfAdofpMUAgUgNUAAEwl8B2h9gxACBkQ1QAAS/XwFGIGDEAH+RDVAABP9fAUYgpMUAf0gNUAAE/1kQRiCkxQB/SA24AwT/WRBGIGDEAH+RDbgDBP9fAdofYMSBAJENPwcEYF8B2h+kxYEASA0/BwRgXwFGIKTFgQBIDVgHBOZfAUYgYMSBAJENWAcE5l8B2h+kxQAAUAA/BwSYWRDaH6TFAAC4Az8HBJFZEEYgpMUAALgDWAcE1V8BRiCkxQAAUABYBwTSWRDaH6TFfwBIDT8HBGBZENofYMR/AJENPwcEYFkQRiBgxH8AkQ1YBwT/WRBGIKTFfwBIDVgHBP9ZENofYMR/f7gDPwcEj18B2h9gxH9/UAA/BwSPXwFGIGDEf39QAFgHBMNZEEYgYMR/f7gDWAcE1aH+8B6m2wCBRgiw/wTDof7wHurcAIH8B7D/BMen7/Ae6twAgfwHSPwEu6fv8B6m2wCBRghI/AS7p+9cH6bbAH9GCEj8BP+n71wf6twAf/wHSPwE/6H+XB/q3AB//Aew/wT/of5cH6bbAH9GCLD/BP+n7/AeptuBAEYICgcEX6fv8B7q3IEA/AcKBwRgp+9cH+rcgQD8ByMHBPan71wfptuBAEYIIwcE9qfv8B7q3AAASPwKBwSYof7wHurcAACw/woHBJGh/lwf6twAALD/IwcE0afvXB/q3AAASPwjBwTUof7wHurcfwD8BwoHBGCh/vAeptt/AEYICgcEYKH+XB+m238ARggjBwTuof5cH+rcfwD8ByMHBO6h/vAeptt/f7D/CgcEj6fv8B6m239/SPwKBwSPp+9cH6bbf39I/CMHBMWh/lwfptt/f7D/IwcEz1kQ8B6m2wCBRgi4AwS6WRDwHurcAIH8B7gDBMRfAfAe6twAgfwHUAAEwl8B8B6m2wCBRghQAAS/XwFcH6bbAH9GCFAABP9fAVwf6twAf/wHUAAE/1kQXB/q3AB//Ae4AwT/WRBcH6bbAH9GCLgDBP9fAfAeptuBAEYICgcEYF8B8B7q3IEA/AcKBwRgXwFcH+rcgQD8ByMHBOZfAVwfptuBAEYIIwcE5l8B8B7q3AAAUAAKBwSYWRDwHurcAAC4AwoHBJFZEFwf6twAALgDIwcE1V8BXB/q3AAAUAAjBwTSWRDwHurcfwD8BwoHBGBZEPAeptt/AEYICgcEYFkQXB+m238ARggjBwT/WRBcH+rcfwD8ByMHBP9ZEPAeptt/f7gDCgcEj18B8B6m239/UAAKBwSPXwFcH6bbf39QACMHBMNZEFwfptt/f7gDIwcE1KH+/CTs8gCB+gKw/wTDof78JDD0AIGwArD/BMen7/wkMPQAgbACSPwEu6fv/CTs8gCB+gJI/AS7p+9oJezyAH/6Akj8BP+n72glMPQAf7ACSPwE/6H+aCUw9AB/sAKw/wT/of5oJezyAH/6ArD/BP+n7/wk7PKBAPoCaggEX6fv/CQw9IEAsAJqCARgp+9oJTD0gQCwAoMIBPan72gl7PKBAPoCgwgE9qfv/CQw9AAASPxqCASYof78JDD0AACw/2oIBJGh/mglMPQAALD/gwgE0afvaCUw9AAASPyDCATUof78JDD0fwCwAmoIBGCh/vwk7PJ/APoCaggEYKH+aCXs8n8A+gKDCATuof5oJTD0fwCwAoMIBO6h/vwk7PJ/f7D/aggEj6fv/CTs8n9/SPxqCASPp+9oJezyf39I/IMIBMWh/mgl7PJ/f7D/gwgE0FkQ/CTs8gCB+gK4AwS6WRD8JDD0AIGwArgDBMRfAfwkMPQAgbACUAAEwl8B/CTs8gCB+gJQAAS/XwFoJezyAH/6AlAABP9fAWglMPQAf7ACUAAE/1kQaCUw9AB/sAK4AwT/WRBoJezyAH/6ArgDBP9fAfwk7PKBAPoCaggEYF8B/CQw9IEAsAJqCARgXwFoJTD0gQCwAoMIBOZfAWgl7PKBAPoCgwgE5l8B/CQw9AAAUABqCASYWRD8JDD0AAC4A2oIBJFZEGglMPQAALgDgwgE1V8BaCUw9AAAUACDCATSWRD8JDD0fwCwAmoIBGBZEPwk7PJ/APoCaggEYFkQaCXs8n8A+gKDCAT/WRBoJTD0fwCwAoMIBP9ZEPwk7PJ/f7gDaggEj18B/CTs8n9/UABqCASPXwFoJezyf39QAIMIBMNZEGgl7PJ/f7gDgwgE1aH+hB4yCgCBrv2w/wTDof6EHnYLAIFk/bD/BMen74QedgsAgWT9SPwEu6fvhB4yCgCBrv1I/AS7p+/wHjIKAH+u/Uj8BP+n7/AedgsAf2T9SPwE/6H+8B52CwB/ZP2w/wT/of7wHjIKAH+u/bD/BP+n74QeMgqBAK798gYEX6fvhB52C4EAZP3yBgRgp+/wHnYLgQBk/QoHBPan7/AeMgqBAK79CgcE9qfvhB52CwAASPzyBgSYof6EHnYLAACw//IGBJGh/vAedgsAALD/CgcE0afv8B52CwAASPwKBwTUof6EHnYLfwBk/fIGBGCh/oQeMgp/AK798gYEYKH+8B4yCn8Arv0KBwTuof7wHnYLfwBk/QoHBO6h/oQeMgp/f7D/8gYEj6fvhB4yCn9/SPzyBgSPp+/wHjIKf39I/AoHBMWh/vAeMgp/f7D/CgcEz1kQhB4yCgCBrv24AwS6WRCEHnYLAIFk/bgDBMRfAYQedgsAgWT9UAAEwl8BhB4yCgCBrv1QAAS/XwHwHjIKAH+u/VAABP9fAfAedgsAf2T9UAAE/1kQ8B52CwB/ZP24AwT/WRDwHjIKAH+u/bgDBP9fAYQeMgqBAK798gYEYF8BhB52C4EAZP3yBgRgXwHwHnYLgQBk/QoHBOZfAfAeMgqBAK79CgcE5l8BhB52CwAAUADyBgSYWRCEHnYLAAC4A/IGBJFZEPAedgsAALgDCgcE1V8B8B52CwAAUAAKBwTSWRCEHnYLfwBk/fIGBGBZEIQeMgp/AK798gYEYFkQ8B4yCn8Arv0KBwT/WRDwHnYLfwBk/QoHBP9ZEIQeMgp/f7gD8gYEj18BhB4yCn9/UADyBgSPXwHwHjIKf39QAAoHBMNZEPAeMgp/f7gDCgcE07ztnBOw3pZKAAAAAArqYu5bE6rea7MAAC0ACqY460ULqt5rswAQLQAKZpLqhguw3pZKABAAAArqaO5YE1zfNesAAFoACpY+60ILXN816wAQWgAK4MLtmRNi384UAACHAArtmOqDC2LfzhQAEIcACuW87ZwTsN6WSgAAtAAK6pLqhguw3pZKABC0AArqwu2ZE2LfJFtt9HYECtlo7lgTXN8kW5L0ZwQKvGLuWxOq3iRbaPRnBArCvO2cE7DeJFtD9HYECtmS6oYLsN7cpYvznwIK3jjrRQuq3tylr/OQAgrDPutCC1zf3KXZ85ACCsOY6oMLYt/cpbXznwIK35gRWBOw3pa2AAAAAAqYPhKZE6rea00AAC0ACuhoFYMLqt5rTQAQLQAK5cIUQguw3pa2ABAAAArcRBKcE1zfNRUAAFoACu1uFYYLXN81FQAQWgAK6p4RWxNi387sAACHAAqlyBRFC2LfzuwAEIcACmaYEVgTsN6WtgAAtAAKmMIUQguw3pa2ABC0AArcnhFbE2Lf3FuW/GcECr5EEpwTXN/cW7v8dgQK2z4SmROq3txbkfx2BArZmBFYE7De3Fts/GcECr3CFEILsN4kpSX9kAIKvWgVgwuq3iSlSf2fAgrZbhWGC1zfJKVz/Z8CCtrIFEULYt8kpU/9kAIKv9L9ETQCH5ycgf/ZCwT/0v2FMzwfnJyB/6wLBO5g/Z8zVh+cnGf/rAsE7kb9ETQ8H5ycVP/ZCwT40v1LM8gfypzF+IH/BLFG/YUzyB/KnMX4VP8EcGD9nzNWH8qc3/hU/wS60v2FMzwfypzy+IH/BLgM/RE0yB+cysX42QsEzkb9ETQ8H5zK8vjZCwTjYP2fM1YfnMry+L8LBN1G/YUzyB+cysX4rAsErNL9ETSeJeXlgf/ZCwS9Rv0RNGQl5eVU/9kLBL1g/Z8zSiXl5VT/vwsEn9L9hTNkJeXlgf+sCwSTDP0RNNgkt+We99kLBLxG/YUz2CS35Z73rAsEmmD9nzNKJbflhPesCwSjRv0RNGQlt+Vx99kLBLzS/Usz2CTlt573gf8E1dL9hTNkJeW3cfeB/wRdYP2fM0ol5bdx92f/BGdG/YUz2CTlt573VP8EXfQCETTYJEnlnvfZCwTDugIRNGQlSeVx99kLBMOgAp8zSiVJ5XH3vwsEqboChTPYJEnlnvesCwSWLgIRNJ4lG+V/ANkLBLouAoUzZCUb5X8ArAsEmKACnzNKJRvlmQCsCwSfugIRNGQlG+WsANkLBLsuAksz2CQbt573fwAE2boChTPYJBu3nvesAARdoAKfM0olG7eE96wABGYuAoUzZCUbt3H3fwAEXS4CETQCH2ScfwDZCwT4ugIRNDwfZJysANkLBPigAp8zVh9knKwAvwsE7i4ChTM8H2ScfwCsCwTu9AIRNMgfZMrF+NkLBNS6AoUzyB9kysX4rAsEq6ACnzNWH2TK3/isCwTWugIRNDwfZMry+NkLBOouAkszyB82nMX4fwAEry4ChTM8Hzac8vh/AAS4oAKfM1YfNpzy+JkABLG6AoUzyB82nMX4rAAEcNL9dzoCH5xkgf9ODQT/Rv13OjwfnGRU/04NBP9g/ek6Vh+cZFT/aA0E/9L9Azs8H5xkgf97DQT/DP13OsgfnDbF+E4NBPxG/QM7yB+cNsX4ew0E/2D96TpWH5w23/h7DQT/Rv13OjwfnDby+E4NBP/S/T07yB/KZMX4gf8E+tL9Azs8H8pk8viB/wT8YP3pOlYfymTy+Gf/BPtG/QM7yB/KZMX4VP8E+gz9dzrYJLcbnvdODQT8Rv13OmQltxtx904NBP1g/ek6SiW3G3H3aA0E/Eb9AzvYJLcbnvd7DQT60v13Op4l5RuB/04NBP7S/QM7ZCXlG4H/ew0E/mD96TpKJeUbZ/97DQT/Rv13OmQl5RtU/04NBP/S/T072CTlSZ73gf8E/0b9AzvYJOVJnvdU/wT9YP3pOkol5UmE91T/BP/S/QM7ZCXlSXH3gf8E/y4CdzqeJRsbfwBODQT+ugJ3OmQlGxusAE4NBP+gAuk6SiUbG6wAaA0E/y4CAztkJRsbfwB7DQT+9AJ3OtgkSRue904NBPq6AgM72CRJG573ew0E/qAC6TpKJUkbhPd7DQT/ugJ3OmQlSRtx904NBP0uAj072CQbSZ73fwAE/y4CAztkJRtJcfd/AAT/oALpOkolG0lx95kABP+6AgM72CQbSZ73rAAE/y4CdzoCH2RkfwBODQT/LgIDOzwfZGR/AHsNBP+gAuk6Vh9kZJkAew0E/7oCdzo8H2RkrABODQT/LgI9O8gfNmTF+H8ABP+6AgM7yB82ZMX4rAAE/6AC6TpWHzZk3/isAAT/LgIDOzwfNmTy+H8ABP/0Anc6yB9kNsX4Tg0E+7oCdzo8H2Q28vhODQT8oALpOlYfZDby+GgNBPu6AgM7yB9kNsX4ew0E+dL9ETQCH1qBgf/ZCwT5LgIRNAIfWoF/ANkLBPkuAoUzPB9agX8ArAsE7tL9hTM8H1qBgf+sCwTu0v2FMzwfJYHy+IH/BLguAoUzPB8lgfL4fwAEuC4CSzPIHyWBxfh/AASt0v1LM8gfJYHF+IH/BKwuAksz2CQlpp73fwAE3C4CSzPIHyWmxfh/AATGugKFM8gfJabF+KwABGa6AoUz2CQlpp73rAAEVLoChTPYJFrbnvesCwSMugKFM8gfWtvF+KwLBJr0AhE0yB9a28X42QsEzvQCETTYJFrbnvfZCwTA0v1LM9gkAKae94H/BNguAksz2CQApp73fwAE2C4ChTNkJQCmcfd/AARe0v2FM2QlAKZx94H/BF7S/YUzZCUA24H/rAsEly4ChTNkJQDbfwCsCwSYLgIRNJ4lANt/ANkLBLbS/RE0niUA24H/2QsEttL9SzPIH9umxfiB/wTB0v1LM9gk26ae94H/BNdG/YUz2CTbpp73VP8EXkb9hTPIH9umxfhU/wRnRv2FM8gfptvF+KwLBKJG/YUz2CSm2573rAsElAz9ETTYJKbbnvfZCwS6DP0RNMgfptvF+NkLBMzS/T07yB/bf8X4gf8E/y4CPTvIH9t/xfh/AAT/LgIDOzwf23/y+H8ABP/S/QM7PB/bf/L4gf8E/9L9Azs8H6Z/gf97DQT/LgIDOzwfpn9/AHsNBP8uAnc6Ah+mf38ATg0E/9L9dzoCH6Z/gf9ODQT/DP13OsgfpiXF+E4NBPYM/Xc62CSmJZ73Tg0E80b9AzvYJKYlnvd7DQT2Rv0DO8gfpiXF+HsNBPtG/QM7yB/bWsX4VP8E9Eb9AzvYJNtanvdU/wT20v09O9gk21qe94H/BPvS/T07yB/bWsX4gf8E+tL9dzqeJQAlgf9ODQT+LgJ3Op4lACV/AE4NBP8uAgM7ZCUAJX8Aew0E/9L9AztkJQAlgf97DQT+0v0DO2QlAFpx94H/BP8uAgM7ZCUAWnH3fwAE/y4CPTvYJABanvd/AAT/0v09O9gkAFqe94H/BP/0Anc62CRaJZ73Tg0E8fQCdzrIH1olxfhODQTvugIDO8gfWiXF+HsNBPS6AgM72CRaJZ73ew0E9boCAzvYJCVanvesAAT5ugIDO8gfJVrF+KwABPQuAj07yB8lWsX4fwAE9C4CPTvYJCVanvd/AAT6DP0RNMgfgSXF+NkLBOkM/Xc6yB+BJcX4Tg0E/Eb9dzo8H4El8vhODQT+Rv0RNDwfgSXy+NkLBOtG/RE0PB+BWlT/2QsE/0b9dzo8H4FaVP9ODQT/0v13OgIfgVqB/04NBP/S/RE0Ah+BWoH/2QsE/9L9ETSeJdsAgf/ZCwTQ0v13Op4l2wCB/04NBP5G/Xc6ZCXbAFT/Tg0E/0b9ETRkJdsAVP/ZCwTQRv0RNGQlpgBx99kLBNdG/Xc6ZCWmAHH3Tg0E/wz9dzrYJKYAnvdODQT+DP0RNNgkpgCe99kLBNf0AhE02CRaAJ732QsE2PQCdzrYJFoAnvdODQT7ugJ3OmQlWgBx904NBP26AhE0ZCVaAHH32QsE2LoCETRkJSUArADZCwTQugJ3OmQlJQCsAE4NBP8uAnc6niUlAH8ATg0E/i4CETSeJSUAfwDZCwTQLgIRNAIff1p/ANkLBPkuAnc6Ah9/Wn8ATg0E/7oCdzo8H39arABODQT/ugIRNDwff1qsANkLBPi6AhE0PB9/JfL42QsE87oCdzo8H38l8vhODQT/9AJ3OsgffyXF+E4NBPz0AhE0yB9/JcX42QsE7C4CETQCH39/fwDZCwT/0v0RNAIff3+B/9kLBP/S/Xc6Ah9/f4H/Tg0E/y4CdzoCH39/fwBODQT/LgJLM8gfAIHF+H8ABMUuAksz2CQAgZ73fwAE2dL9SzPYJACBnveB/wTZ0v1LM8gfAIHF+IH/BMUM/RE0yB+BAMX42QsE3Qz9ETTYJIEAnvfZCwTXDP13OtgkgQCe904NBPUM/Xc6yB+BAMX4Tg0E+tL9ETSeJQAAgf/ZCwTPLgIRNJ4lAAB/ANkLBM8uAnc6niUAAH8ATg0E/tL9dzqeJQAAgf9ODQT+9AIRNNgkfwCe99kLBNf0AhE0yB9/AMX42QsE5fQCdzrIH38AxfhODQT49AJ3OtgkfwCe904NBPPS/T07yB8Af8X4gf8E9NL9PTvYJAB/nveB/wT/LgI9O9gkAH+e938ABP8uAj07yB8Af8X4fwAE9OHuJynaJKyaG/xdCQd84e6iKEQlrJob/DMJB7Nv7r8oWCWsmgH8MwkHu1XuLikZJaya7vtaCQeH4e5uKOYlzp1g9xv8B8xV7qso1iXOnWT37vsHym/uvyhYJc6dgffu+wfH4e6iKEQlzp2N9xv8B8Ub7jQpqSWjx273YAkHo1XuLikZJaPHnPdaCQeab+6/KFglo8eS9z8JB61V7qso1iWjx2T3MwkHq+HuJykCP9oBG/xdCQf8Ve4uKb8+2gHu+2QJB/1v7r8o0z7aAe77TAkH/OHuoij9PtoBG/wzCQf7G+40KSo+r+3b8WAJB/9V7qsoZD6v7c3xMwkH/2/uvyjTPq/ttPEzCQf/Ve4uKb8+r+2s8WQJB//h7m4ogj7gusfxG/wH9eHuoij9PuC6mvEb/Af3b+6/KNM+4Lqa8QH8B/lV7qsoZD7gus3x7vsH+OURNCkqPlHt2/FgCQf/qxEuKb8+Ue2s8WQJB/+REb8o0z5R7aPxTAkH/6sRqyhkPlHtzfEzCQf/HxEnKQI/JgHlA10JB/0fEaIo/T4mAeUDMwkH/JERvyjTPiYB/wMzCQf+qxEuKb8+JgESBGQJB/4fEW4ogj4gusfx5QMH9asRqyhkPiC6zfESBAf4kRG/KNM+ILq08RIEB/gfEaIo/T4guprx5QMH9h8RJynaJFSa5QNdCQdtqxEuKRklVJoSBFoJB3mREb8oWCVUmhIEPwkHwB8RoihEJVSa5QMzCQe15RE0KaklXcdu92AJB6SrEaso1iVdx2T3MwkHrpERvyhYJV3HgfczCQexqxEuKRklXcec91oJB6IfEW4o5iUynWD35QMHzB8RoihEJTKdjfflAwe5kRG/KFglMp2N9/8DB8irEaso1iUynWT3EgQHyeHuSTAqIoKnG/z9CgfAVe5CMG0igqfu+/YKB9Fv7rEwWSKCp+77DgsHoeHuzjAvIoKnG/wnCweVG+48MAIjlC4J+PoKB8FV7sUwyCKULhb4JwsHqm/usTBZIpQuL/gnCwekVe5CMG0ilC43+PYKB7zh7gIxqiLHXx34G/wH2OHuzjAvIsdfSvgb/AfIb+6xMFkix19K+AH8B9VV7sUwyCLHXxb47vsH1hvuPDCDO7oidfL6CgesVe5CMBM8uiJH8gALB7Bv7rEw1Du6IlLyGwsHs1XuxTBWO7oif/InCwe44e5JMFI85ysb/P0KB6zh7s4w6DvnKxv8JwsHuW/usTDUO+crAfwnCwezVe5CMBM85yvu+wALB6fh7gIxRjvkTYPyG/wHz1XuxTBWO+RNf/Lu+wfPb+6xMNQ75E1j8u77B83h7s4w6DvkTVbyG/wHzh8RSTBSPBkr5QP9CgetqxFCMBM8GSsSBAALB6eREbEw1DsZKxIEGwsHsx8RzjDoOxkr5QMnCwe45RE8MIM7RiJ18voKB7GrEcUwVjtGIn/yJwsHuJERsTDUO0YiY/InCweyqxFCMBM8RiJH8gALB7AfEQIxRjscTYPy5QMH1B8RzjDoOxxNVvLlAwfRkRGxMNQ7HE1W8v8DB9CrEcUwVjscTX/yEgQH0x8RSTAqIn6n5QP9Cge7HxHOMC8ifqflAycLB5aREbEwWSJ+p/8DJwsHp6sRQjBtIn6nEgT2CgfMHxECMaoiOV8d+OUDB9mrEcUwyCI5Xxb4EgQH2JERsTBZIjlfL/gSBAfQHxHOMC8iOV9K+OUDB8/lETwwAiNsLgn4+goHwqsRQjBtImwuN/j2Cge7kRGxMFkibC5A+A4LB6WrEcUwyCJsLhb4JwsHr+HuJynaJLmBG/xdCQdqHxEnKdokuYHlA10JB2ofEaIoRCW5geUDMwkHpuHuoihEJbmBG/wzCQen4e6iKEQlH4GN9xv8B7gfEaIoRCUfgY335QMHtx8RbijmJR+BYPflAwfG4e5uKOYlH4Fg9xv8B8cfEW4ogj4mp8fx5QMH8R8RbijmJSanYPflAwfJqxGrKNYlJqdk9xIEB8erEasoZD4mp83xEgQH9qsRqyhkPlnazfEzCQf/qxGrKNYlWdpk9zMJB6rlETQpqSVZ2m73YAkHpeURNCkqPlna2/FgCQf84e5uKII+AKbH8Rv8B+4fEW4ogj4Apsfx5QMH7B8Roij9PgCmmvHlAwfu4e6iKP0+AKaa8Rv8B/Dh7qIo/T4A/Bv8MwkH+x8Roij9PgD85QMzCQf7HxEnKQI/APzlA10JB/zh7icpAj8A/Bv8XQkH/OHubijmJdqnYPcb/AfK4e5uKII+2qfH8Rv8B/JV7qsoZD7ap83x7vsH91XuqyjWJdqnZPfu+wfGVe6rKNYlp9pk9zMJB6hV7qsoZD6n2s3xMwkH/BvuNCkqPqfa2/FgCQf7G+40Kaklp9pu92AJB6Ph7gIxqiLbfx34G/wH1R8RAjGqItt/HfjlAwfUHxHOMC8i239K+OUDB77h7s4wLyLbf0r4G/wHv+HuzjAvIoV/G/wnCweIHxHOMC8ihX/lAycLB4ofEUkwKiKFf+UD/QoHpeHuSTAqIoV/G/z9CgeiG+48MAIjpyYJ+PoKB60b7jwwgzunJnXy+goHrVXuxTBWO6cmf/InCwe6Ve7FMMgipyYW+CcLB7tV7sUwyCLaWRb47vsH1VXuxTBWO9pZf/Lu+wfS4e4CMUY72lmD8hv8B9Xh7gIxqiLaWR34G/wH2eHuSTBSPAA4G/z9CgeeHxFJMFI8ADjlA/0KB54fEc4w6DsAOOUDJwsHuuHuzjDoOwA4G/wnCwe74e7OMOg7AGBW8hv8B9IfEc4w6DsAYFby5QMH0h8RAjFGOwBgg/LlAwfV4e4CMUY7AGCD8hv8B9blETwwgztZJnXy+goHsuURPDACI1kmCfj6CgeyqxHFMMgiWSYW+CcLB76rEcUwVjtZJn/yJwsHuqsRxTBWOyZZf/ISBAfTqxHFMMgiJlkW+BIEB9cfEQIxqiImWR345QMH2B8RAjFGOyZZg/LlAwfVG+40KakljdNu92AJB8Ab7jwwAiON0wn4+goH1VXuQjBtIo3TN/j2CgfUVe4uKRkljdOc91oJB65V7i4pGSWboe77WgkHl1XuQjBtIpuh7vv2Cgfe4e5JMCoim6Eb/P0KB9Dh7icp2iSboRv8XQkHi+HuJykCP+AaG/xdCQf+4e5JMFI84Bob/P0KB7hV7kIwEzzgGu77AAsHs1XuLim/PuAa7vtkCQf+Ve4uKb8+rgys8WQJB/9V7kIwEzyuDEfyAAsHwhvuPDCDO64MdfL6CgfDG+40KSo+rgzb8WAJB//lETQpKj5SDNvxYAkH/+URPDCDO1IMdfL6CgfDqxFCMBM8UgxH8gALB8KrES4pvz5SDKzxZAkH/6sRLim/PiAaEgRkCQf/qxFCMBM8IBoSBAALB7kfEUkwUjwgGuUD/QoHsx8RJykCPyAa5QNdCQf/HxEnKdokZaHlA10JB4kfEUkwKiJloeUD/QoH0asRQjBtImWhEgT2CgfdqxEuKRklZaESBFoJB5yrES4pGSVz05z3WgkHrqsRQjBtInPTN/j2CgfT5RE8MAIjc9MJ+PoKB93lETQpqSVz0273YAkHwB8RJynaJFyB5QNdCQd54e4nKdokXIEb/F0JB3/h7kkwKiJcgRv8/QoHtB8RSTAqIlyB5QP9Cge2HxFuKOYlAIFg9+UDB88fEW4ogj4Agcfx5QMH5+HubiiCPgCBx/Eb/Afo4e5uKOYlAIFg9xv8B8ob7jQpqSWBAG73YAkH0RvuNCkqPoEA2/FgCQf/G+48MIM7gQB18voKB80b7jwwAiOBAAn4+goHzeHuJykCPwAjG/xdCQf9HxEnKQI/ACPlA10JB/0fEUkwUjwAI+UD/QoHt+HuSTBSPAAjG/z9Cge35RE0KSo+fwDb8WAJB//lETQpqSV/AG73YAkH0uURPDACI38ACfj6CgfI5RE8MIM7fwB18voKB8jh7gIxqiIAfx34G/wH2+HuAjFGOwB/g/Ib/AfYHxECMUY7AH+D8uUDB9cfEQIxqiIAfx345QMH26/t4ibeHpyc1fvZCAb/r+09JiMfnJzV+6QIBv8o7VsmQR+cnLb7pAgG/wrt4iYjH5ycoPvZCAb/r+34JcgfypzF+NX7Bv8K7T0myB/KnMX4oPsG/yjtWyZBH8qc4/ig+wb/r+09JiMfypz6+NX7Bv/F7OImyB+cysX42QgG/wrt4iYjH5zK+vjZCAb/KO1bJkEfnMr6+LoIBv8K7T0myB+cysX4pAgG/6/t4iYePOXl1fvZCAb7Cu3iJtk75eWg+9kIBv4o7Vsmuzvl5aD7uggG/a/tPSbZO+Xl1fukCAb6xeziJjQ7t+WH8tkIBv8K7T0mNDu35YfypAgG/yjtWya7O7flaPKkCAb/Cu3iJtk7t+VS8tkIBv+v7fglNDvlt4fy1fsG/q/tPSbZO+W3UvLV+wb+KO1bJrs75bdS8rb7Bv8K7T0mNDvlt4fyoPsG/zsT4iY0O0nlh/LZCAb/9hLiJtk7SeVS8tkIBv/YElsmuztJ5VLyuggG//YSPSY0O0nlh/KkCAb/URLiJh48G+UrBNkIBv5REj0m2Tsb5SsEpAgG/tgSWya7OxvlSgSkCAb/9hLiJtk7G+VgBNkIBv9REvglNDsbt4fyKwQG+vYSPSY0Oxu3h/JgBAb92BJbJrs7G7do8mAEBv1REj0m2Tsbt1LyKwQG+lES4ibeHmScKwTZCAb/9hLiJiMfZJxgBNkIBv/YElsmQR9knGAEuggG/1ESPSYjH2ScKwSkCAb/OxPiJsgfZMrF+NkIBv/2Ej0myB9kysX4pAgG/9gSWyZBH2TK4/ikCAb/9hLiJiMfZMr6+NkIBv9REvglyB82nMX4KwQG/1ESPSYjHzac+vgrBAb/2BJbJkEfNpz6+EoEBv/2Ej0myB82nMX4YAQG/6/tJijeHpxk1fsjCQb/Cu0mKCMfnGSg+yMJBv8o7a0oQR+cZKD7QgkG/6/tyygjH5xk1ftYCQb/xewmKMgfnDbF+CMJBv8K7csoyB+cNsX4WAkG/yjtrShBH5w24/hYCQb/Cu0mKCMfnDb6+CMJBv+v7RApyB/KZMX41fsG/6/tyygjH8pk+vjV+wb/KO2tKEEfymT6+Lb7Bv8K7csoyB/KZMX4oPsG/8XsJig0O7cbh/IjCQb/Cu0mKNk7txtS8iMJBv8o7a0ouzu3G1LyQgkG/wrtyyg0O7cbh/JYCQb/r+0mKB485RvV+yMJBu6v7cso2TvlG9X7WAkG5yjtrSi7O+UbtvtYCQb5Cu0mKNk75Rug+yMJBvqv7RApNDvlSYfy1fsG4grtyyg0O+VJh/Kg+wbyKO2tKLs75Ulo8qD7BvCv7cso2TvlSVLy1fsG5FESJigePBsbKwQjCQbz9hImKNk7GxtgBCMJBvrYEq0ouzsbG2AEQgkG9lESyyjZOxsbKwRYCQbsOxMmKDQ7SRuH8iMJBv/2EssoNDtJG4fyWAkG/9gSrSi7O0kbaPJYCQb/9hImKNk7SRtS8iMJBv9REhApNDsbSYfyKwQG4VESyyjZOxtJUvIrBAbi2BKtKLs7G0lS8koEBuz2EssoNDsbSYfyYAQG7lESJijeHmRkKwQjCQb/URLLKCMfZGQrBFgJBv/YEq0oQR9kZEoEWAkG//YSJigjH2RkYAQjCQb/URIQKcgfNmTF+CsEBv/2EssoyB82ZMX4YAQG/9gSrShBHzZk4/hgBAb/URLLKCMfNmT6+CsEBv87EyYoyB9kNsX4IwkG//YSJigjH2Q2+vgjCQb/2BKtKEEfZDb6+EIJBv/2EssoyB9kNsX4WAkG/6/t4ibeHlqB1fvZCAb/URLiJt4eWoErBNkIBv9REj0mIx9agSsEpAgG/6/tPSYjH1qB1fukCAb/r+09JiMfJYH6+NX7Bv9REj0mIx8lgfr4KwQG/1ES+CXIHyWBxfgrBAb/r+34JcgfJYHF+NX7Bv9REvglNDslpofyKwQG+1ES+CXIHyWmxfgrBAb/9hI9JsgfJabF+GAEBv/2Ej0mNDslpofyYAQG/vYSPSY0O1rbh/KkCAb/9hI9JsgfWtvF+KQIBv87E+ImyB9a28X42QgG/zsT4iY0O1rbh/LZCAb/r+34JTQ7AKaH8tX7BvdREvglNDsApofyKwQG9VESPSbZOwCmUvIrBAb1r+09Jtk7AKZS8tX7Bvev7T0m2TsA29X7pAgG9VESPSbZOwDbKwSkCAb5URLiJh48ANsrBNkIBvqv7eImHjwA29X72QgG9q/t+CXIH9umxfjV+wb/r+34JTQ726aH8tX7Bv8K7T0mNDvbpofyoPsG/wrtPSbIH9umxfig+wb/Cu09JsgfptvF+KQIBv8K7T0mNDum24fypAgG/8Xs4iY0O6bbh/LZCAb/xeziJsgfptvF+NkIBv+v7RApyB8lf8X41fsG/1ESECnIHyV/xfgrBAb/URLLKCMfJX/6+CsEBv+v7csoIx8lf/r41fsG/6/tyygjH1p/1ftYCQb/URLLKCMfWn8rBFgJBv9REiYo3h5afysEIwkG/6/tJijeHlp/1fsjCQb/xewmKMgfpiXF+CMJBv/F7CYoNDumJYfyIwkG/wrtyyg0O6Ylh/JYCQb/Cu3LKMgfpiXF+FgJBv8K7csoyB/bWsX4oPsG/wrtyyg0O9tah/Kg+wb0r+0QKTQ721qH8tX7BuWv7RApyB/bWsX41fsG/6/tJigePAAl1fsjCQbjURImKB48ACUrBCMJBuhREsso2TsAJSsEWAkG2q/tyyjZOwAl1ftYCQbVr+3LKNk7AFpS8tX7Bs1REsso2TsAWlLyKwQGx1ESECk0OwBah/IrBAbHr+0QKTQ7AFqH8tX7Bs07EyYoNDtaJYfyIwkG/zsTJijIH1olxfgjCQb/9hLLKMgfWiXF+FgJBv/2EssoNDtaJYfyWAkG//YSyyg0OyVah/JgBAbw9hLLKMgfJVrF+GAEBv9REhApyB8lWsX4KwQG/1ESECk0OyVah/IrBAbixeziJsgfgSXF+NkIBv/F7CYoyB+BJcX4IwkG/wrtJigjH4El+vgjCQb/Cu3iJiMfgSX6+NkIBv8K7eImIx+BWqD72QgG/wrtJigjH4FaoPsjCQb/r+0mKN4egVrV+yMJBv+v7eIm3h6BWtX72QgG/6/t4iYePNsA1fvZCAb9r+0mKB482wDV+yMJBvkK7SYo2TvbAKD7IwkG/Art4ibZO9sAoPvZCAb/Cu3iJtk7pgBS8tkIBv8K7SYo2TumAFLyIwkG/8XsJig0O6YAh/IjCQb/xeziJjQ7pgCH8tkIBv87E+ImNDtaAIfy2QgG/zsTJig0O1oAh/IjCQb/9hImKNk7WgBS8iMJBv/2EuIm2TtaAFLy2QgG//YS4ibZOyUAYATZCAb99hImKNk7JQBgBCMJBvtREiYoHjwlACsEIwkG+VES4iYePCUAKwTZCAb9URLiJt4ef1orBNkIBv9REiYo3h5/WisEIwkG//YSJigjH39aYAQjCQb/9hLiJiMff1pgBNkIBv/2EuImIx9/Jfr42QgG//YSJigjH38l+vgjCQb/OxMmKMgffyXF+CMJBv87E+ImyB9/JcX42QgG/1ES4ibeHn9/KwTZCAb/r+3iJt4ef3/V+9kIBv+v7SYo3h5/f9X7IwkG/1ESJijeHn9/KwQjCQb/URL4JcgfAIHF+CsEBv9REvglNDsAgYfyKwQG9K/t+CU0OwCBh/LV+wb2r+34JcgfAIHF+NX7Bv/F7OImyB+BAMX42QgG/8Xs4iY0O4EAh/LZCAb/xewmKDQ7gQCH8iMJBv/F7CYoyB+BAMX4IwkG/6/t4iYePAAA1fvZCAb2URLiJh48AAArBNkIBvZREiYoHjwAACsEIwkG7K/tJigePAAA1fsjCQbqOxPiJjQ7fwCH8tkIBv87E+ImyB9/AMX42QgG/zsTJijIH38AxfgjCQb/OxMmKDQ7fwCH8iMJBv+v7RApyB8Af8X41fsG/6/tECk0OwB/h/LV+wbLURIQKTQ7AH+H8isEBsZREhApyB8Af8X4KwQG/6fvCyiHJACBsPdI/Ai8p+8LKE0lAIGD90j8CLYF7wsoTSUAgYP3I/wIuwXvCyiHJACBsPcj/Ai/Be9BMUshAH9t+CP8CNAF70ExESIAfz/4I/wI06fvQTERIgB/P/hI/AjUp+9BMUshAH9t+Ej8CNEF7wsohySBALD3HQkIuAXvCyhNJYEAg/cdCQi2Be9BMREigQA/+DULCL0F70ExSyGBAG34NQsIugXvCyhNJQAhI/wdCQitp+8LKE0lACFI/B0JCKan70ExESIAIUj8NQsIywXvQTERIgAhI/w1CwjLp+8LKE0lfwCD9x0JCLyn7wsohyR/ALD3HQkIxqfvQTFLIX8Abfg1CwjDp+9BMREifwA/+DULCMGn7wsohyRegUj8HQkI1gXvCyiHJF6BI/wdCQjSBe9BMUshXoEj/DULCKCn70ExSyFegUj8NQsIoTX1CyiHJACBsPeL/QieNfULKE0lAIGD94v9CI6T9AsoTSUAgYP3Zv0IjpP0CyiHJACBsPdm/Qiek/RBMUshAH9t+Gb9CNGT9EExESIAfz/4Zv0I1DX1QTERIgB/P/iL/QjUNfVBMUshAH9t+Iv9CNGT9AsohySBALD3HQkIuZP0CyhNJYEAg/cdCQixk/RBMREigQA/+DULCL+T9EExSyGBAG34NQsIwZP0CyhNJQAhZv0dCQibNfULKE0lACGL/R0JCJs19UExESIAIYv9NQsIy5P0QTERIgAhZv01CwjLNfULKE0lfwCD9x0JCLY19QsohyR/ALD3HQkIxDX1QTFLIX8Abfg1CwjDNfVBMREifwA/+DULCME19QsohyRegYv9HQkI1ZP0CyiHJF6BZv0dCQjVk/RBMUshXoFm/TULCKI19UExSyFegYv9NQsIosP6CyiHJACBsPfP/giew/oLKE0lAIGD98/+CI4h+gsoTSUAgYP3qv4IjiH6CyiHJACBsPeq/gieIfpBMUshAH9t+Kr+CNEh+kExESIAfz/4qv4I1MP6QTERIgB/P/jP/gjUw/pBMUshAH9t+M/+CNEh+gsohySBALD3HQkIuSH6CyhNJYEAg/cdCQixIfpBMREigQA/+DULCL8h+kExSyGBAG34NQsIwSH6CyhNJQAhqv4dCQibw/oLKE0lACHP/h0JCJvD+kExESIAIc/+NQsIyyH6QTERIgAhqv41CwjLw/oLKE0lfwCD9x0JCLbD+gsohyR/ALD3HQkIxMP6QTFLIX8Abfg1CwjDw/pBMREifwA/+DULCMHD+gsohyRegc/+HQkI1SH6CyiHJF6Bqv4dCQjVIfpBMUshXoGq/jULCKLD+kExSyFegc/+NQsIolEACyiHJACBsPcSAAieUQALKE0lAIGD9xIACI6v/wsoTSUAgYP37v8Ijq//CyiHJACBsPfu/wier/9BMUshAH9t+O7/CM2v/0ExESIAfz/47v8I0FEAQTERIgB/P/gSAAjQUQBBMUshAH9t+BIACM6v/wsohySBALD3HQkIua//CyhNJYEAg/cdCQixr/9BMREigQA/+DULCL6v/0ExSyGBAG34NQsIwK//CyhNJQAh7v8dCQibUQALKE0lACESAB0JCJtRAEExESIAIRIANQsIya//QTERIgAh7v81CwjJUQALKE0lfwCD9x0JCLZRAAsohyR/ALD3HQkIxFEAQTFLIX8Abfg1CwjDUQBBMREifwA/+DULCMBRAAsohyRegRIAHQkI1a//CyiHJF6B7v8dCQjVr/9BMUshXoHu/zULCKJRAEExSyFegRIANQsIot8FCyiHJACBsPdWAQie3wULKE0lAIGD91YBCI49BQsoTSUAgYP3MQEIjj0FCyiHJACBsPcxAQiePQVBMUshAH9t+DEBCNE9BUExESIAfz/4MQEI1N8FQTERIgB/P/hWAQjU3wVBMUshAH9t+FYBCNE9BQsohySBALD3HQkIuT0FCyhNJYEAg/cdCQixPQVBMREigQA/+DULCL89BUExSyGBAG34NQsIwT0FCyhNJQAhMQEdCQib3wULKE0lACFWAR0JCJvfBUExESIAIVYBNQsIyz0FQTERIgAhMQE1CwjL3wULKE0lfwCD9x0JCLbfBQsohyR/ALD3HQkIxN8FQTFLIX8Abfg1CwjD3wVBMREifwA/+DULCMHfBQsohyRegVYBHQkI1T0FCyiHJF6BMQEdCQjVPQVBMUshXoExATULCKLfBUExSyFegVYBNQsIom0LCyiHJACBsPeaAgiebQsLKE0lAIGD95oCCI7LCgsoTSUAgYP3dQIIjssKCyiHJACBsPd1AgieywpBMUshAH9t+HUCCNHLCkExESIAfz/4dQII1G0LQTERIgB/P/iaAgjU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AgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwcBEA0OAhEGDhMUAwkEDA8QAQkECg0OAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQQCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwcBEA0OAhEGDhMUAwkEDA8QAQkECg0OAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQQCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgACDQAEBAAECxACAgACAgACAgACDQAEBAAECxACAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwcBEA0OAhEGDhMUAwkEDA8QAQkECg0OAQQCAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACCQQEBwwCAgACAgACCQQEBwwCAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgACAgAPBAAEBAcIBAICAgACAgACAgACAgAPBAAEBAcIBAICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgACAgAPBAAEBAcIBAICAgACAgACAgACAgAPBAAEBAcIBAICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwcBEA0OAhEGDhMUAwkEDA8QAQkECg0OAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQQCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwcBEA0OAhEGDhMUAwkEDA8QAQkECg0OAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQMBCgcIAgsECg0OAwUCCgsMAQcCCgsMAQQCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwYCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwYCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgMEBwoCAgACAgMEBwoCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAw8BGBUWAhkGFhscAxEEFBcYAREEEhUWAQ8EEBMUAQ0EDhESAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQQCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAw8BGBUWAhkGFhscAxEEFBcYAREEEhUWAQ8EEBMUAQ0EDhESAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQQCAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgALBAAEBAICAgACAgACAgALBAAEBAICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgALBAAEBAICAgACAgACAgALBAAEBAICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgALBAAEBAICAgACAgACAgALBAAEBAICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgACAgACAgALBAAEBAICAgACAgACAgALBAAEBAICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgMGAgcIBQgCAgMEAgICAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAwYCAgMEAgICAgMEAgICAgMEAgICAgMEAgMGAgcIBQgCAgMEAm8BdHFyAnUGcnd4A2UBbmtsAmUBamdoAmEBZmNkAl0BYl9gAmMGYGVmA1sEXmFiAVsEXF9gAVkEWl1eAVcEWFtcAVUEVllaAVMEVFdYAVEEUlVWAUcBTktMAkUBSkdIAkEBRkNEAj0BQj9AAkMGQEVGAwYCAgMEAjsBQD0+AkEEQENEAzcBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAzsCQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCATkBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAwYCAgMEAjsBQD0+AkEEQENEAzcBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAzsCQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCATkBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAwYCAgMEAjsBQD0+AkEEQENEAzcBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAzsCQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCATkBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAwYCAgMEAjsBQD0+AkEEQENEAzcBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAzsCQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCATkBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAwYCAgMEAjsBQD0+AkEEQENEAzcBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAzsCQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCATkBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAwYCAgMEAjsBQD0+AkEEQENEAzcBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAzsCQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCATkBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAwYCAgMEAjsBQD0+AkEEQENEAzcBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAzsCQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCATkBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAwYCAgMEAjsBQD0+AkEEQENEAzcBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAzsCQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCATkBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAwYCAgMEAjsBQD0+AkEEQENEAzcBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAzsCQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCATkBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAwYCAgMEAjsBQD0+AkEEQENEAzcBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAzsCQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCAT0CQEFCATkBQD0+AjsBQD0+AjsBQD0+AjsBQD0+AkEEQENEAwYCAgMEAgICAgICAgkEAgYCDQwLBgAEBgACAgACAgACAgACAgACAgIZBRoEAg0EBA8EBA4fCggIBhUIDgICAgMEAgICCQgHBgIBBgIFBAQCAgUBBAYCAgALAgAECAACAgACAgACDwAECQAMBAAEDQUQCRICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAw8BGBUWAhkGFhscAxEEFBcYAREEEhUWAQ8EEBMUAQ0EDhESAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQQCAgACAgACCQQEBwwCAgACAgACCQQEBwwCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwIEAgUGAw8BGBUWAhkGFhscAxEEFBcYAREEEhUWAQ8EEBMUAQ0EDhESAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQcBDgsMAg8EDhESAwkCDg8QAQsCDg8QAQsCDg8QAQsCDg8QAQQCAgACAgACCQQEBwwCAgACAgACCQQEBwwCAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwYCAgMEAgICAgMEAgICAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwYCAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAgICAgMEAg=="],"feederL":[688,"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BAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAIDBgIHCAUEBAIFBgMCBAIFBgMCBAIFBgMCBAIFBgMGAgIAAgIAAgkEBAcMAgIAAgIAAgkEBAcMAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAIDBgIHCAUEBAIFBgMCBAIFBgMCBAIFBgMGAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAJXAVxZWgJTAVhVVgJPAVRRUgJLAVBNTgJHAUxJSgJNBkpPUANFBEhLTAFFBEZJSgFDBERHSAE5AUA9PgI3ATw5OgIzATg1NgIvATQxMgICAgIDBAIvATQxMgIvATQxMgIvATQxMgIvATQxMgIvATQxMgI1BDQ3OAMvAjQ1NgExAjQ1NgExAjQ1NgEtATQxMgIvATQxMgIvATQxMgIvATQxMgICAgIDBAIvATQxMgIvATQxMgIvATQxMgIvATQxMgIvATQxMgI1BDQ3OAMvAjQ1NgExAjQ1NgExAjQ1NgEtATQxMgIvATQxMgIvATQxMgIvATQxMgICAgIDBAIvATQxMgIvATQxMgIvATQxMgIvATQxMgIvATQxMgI1BDQ3OAMvAjQ1NgExAjQ1NgExAjQ1NgEtATQxMgIvATQxMgIvATQxMgIvATQxMgICAgIDBAIvATQxMgIvATQxMgIvATQxMgIvATQxMgIvATQxMgI1BDQ3OAMvAjQ1NgExAjQ1NgExAjQ1NgEtATQxMgIvATQxMgIvATQxMgIvATQxMgICAgIDBAICAgIDBAICBwYEAgIFAQQGBwIABAQAAgIAAgIACQUACAQLDAQCAgIDBAICBwYEAgIFAQQGBwIABAQAAgIAAgIACQUACAQLDAQCAgIDBAIDBgIHCAUEBAIFBgMCBAIFBgMHARANDgIRBg4TFAMJBAwPEAEJBAoNDgEDAQoHCAILBAoNDgMFAgoLDAEHAgoLDAEDAQoHCAILBAoNDgMFAgoLDAEHAgoLDAEDAQoHCAILBAoNDgMFAgoLDAEHAgoLDAEDAQoHCAILBAoNDgMFAgoLDAEHAgoLDAEEAgIDBAICAgIDBAICAgIDBAIDBgIHCAUEBAIFBgMCBAIFBgMHARANDgIRBg4TFAMJBAwPEAEJBAoNDgEDAQoHCAILBAoNDgMFAgoLDAEHAgoLDAEDAQoHCAILBAoNDgMFAgoLDAEHAgoLDAEDAQoHCAILBAoNDgMFAgoLDAEHAgoLDAEDAQoHCAILBAoNDgMFAgoLDAEHAgoLDAEEAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAICAgIDBAI="],"pillow":[665,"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Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQI6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQI6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQI6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQI6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQI6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQI6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQI6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQI6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQI6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQI6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OQA6Ajs8OTwCAgACAgMEAgILBAoCAwYDAQAHBgoCAgsBCgYHBRACAgUNCA4FBAAFBQAEDAACAgMEAgkLEAgJAQ4CAwYCBQkGDAADAwABCwAEEgAHDRgCAgACAgICAgkEAgYPBA4CAwYCBQQDAQALBgAEDAACAgMEAg8FEAgLBRQCAgURChAFBAAFBwAGDAACAgACAgACCwABDQASBAAECQ8WBQ4CAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwsBFBESAhUGEhcYAw0EEBMUAQ0EDhESAQsEDA8QAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQ=="],"pillowL":[86,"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"],"cushion":[1514,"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DA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQQCAgMEAgMGAgcIBQQEAgUGAwIEAgUGAwIEAgUGAwsBFBESAhUGEhcYAw0EEBMUAQ0EDhESAQsEDA8QAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQUBDAkKAg0EDA8QAwcCDA0OAQkCDA0OAQkCDA0OAQQCAgMEAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAgABBAECAn+CAQKDAYQBgQEAggECgwGEAX8AgAECgQGCAX0AfgJ/gAF7AHwCfX55AHoCe3x3AHgCeXp1AHYCd3hzAHQCdXZxAHICc3RvAHACcXJtAG4Cb3BrAGwCbW5pAGoCa2xnAGgCaWplAGYCZ2hjAGQCZWZhAGICY2RfAGACYWJdAF4CX2BbAFwCXV5ZAFoCW1xXAFgCWVpVAFYCV1hTAFQCVVZRAFICU1RPAFACUVJNAE4CT1BLAEwCTU5JAEoCS0xHAEgCSUpFAEYCR0hDBEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAkICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAkICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAkICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAkICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAkICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAkICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAkICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAkICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAkICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAkICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAkICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBAEICQ0RBRAICAAICAAICAAICAAICAAICAAICAAICAAICAAICAAICAAICAAICAAICAAICAAI9AAQEAAQEAAQEAAQEAAQEAAQEAAQEAAQ7AAgIAAgIAAgIAAg3ABAQABAvQAICAAICAAICAAICAAICAAICAAICAAICAAICAAICAAICAAICAAICAAICAAICAAI9AAQEAAQEAAQEAAQEAAQEAAQEAAQEAAQ7AAgIAAgIAAgIAAg3ABAQABAvQAICAwQCAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICf4IBAoMBhAGBAQCCAQKDAYQBfwCAAQKBAYIBfQB+An+AAXsAfAJ9fnkAegJ7fHcAeAJ5enUAdgJ3eHMAdAJ1dnEAcgJzdG8AcAJxcm0AbgJvcGsAbAJtbmkAagJrbGcAaAJpamUAZgJnaGMAZAJlZmEAYgJjZF8AYAJhYl0AXgJfYFsAXAJdXlkAWgJbXFcAWAJZWlUAVgJXWFMAVAJVVlEAUgJTVE8AUAJRUk0ATgJPUEsATAJNTkkASgJLTEcASAJJSkUARgJHSEMEQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREECQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREECQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREECQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREECQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREECQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREECQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREECQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREECQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREECQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREECQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREECQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREEAQgJDREFEAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAj0ABAQABAQABAQABAQABAQABAQABAQABDsACAgACAgACAgACDcAEBAAEC9AAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAgIAAj0ABAQABAQABAQABAQABAQABAQABAQABDsACAgACAgACAgACDcAEBAAEC8="],"cushionL":[204,"HwKsLy4hCu0AAAAAAP+5Gawvxx4d8RUCAAAA/6gX9Ti5IB4EFQKrAwD/8wFwMFMhCe8AAKsDAP8vEXQ83SENFxUCVgcA/2sBujBiIQb0AABWBwD/AACSPZoiABwVAgALAP8AANEwaCEA9QAAAAsA/9HudDzdIfMXFQKrDgD/lf66MGIh+vQAAKsOAP9Y6PU4uSDiBBUCVhIA/w3+cDBTIffvAABWEgD/R+asL8ce4/EVAgEWAP/h/awvLiH27QAAARYA/1joYyYyHejjFQKsGQD/Df7oLgkh9+sAAKwZAP/R7uQiAR321RUCVh0A/5X+ni78IPvmAABWHQD/AADGIVIdAM8VAgEhAP8AAIcu+CAA5AAAASEA/y8R5CIBHQrVFQKsJAD/awGeLvwgBeYAAKwkAP+oF2MmMh0Y4xUCVygA//MB6C4JIQnrAABXKAD/uRmsL8ceHfEVAgIsAP8fAqwvLiEK7QAAAiwA/+IhrC/8GU/5KgQAAAD/Kh/nO6AcOCMqBKsDAP+jFoNAUh4YQCoEVgcA/wAA+0GFHwBUKgQACwD/XemDQFIe6EAqBKsOAP/W4Oc7oBzIIyoEVhIA/x7erC/8GbH5KgQBFgD/1uBxI/oXytUqBKwZAP9d6dUe7BfptyoEVh0A2wAAXR2QGACkKgQBIQCloxbVHuwXF7cqBKwkANgqH3Ej+hc21SoEVygA/+IhrC/8GU/5KgQCLAD/4iGsL8cPdzY/BgAAAP8qH+c7axJUTT8GqwMA/6MWg0AdFDRsPwZWBwD/AAD7QVAVI38/BgALAP9d6YNAHRTMbD8Gqw4A/9bg5ztrEqxNPwZWEgD/Ht6sL8cPiTY/BgEWAP/W4HEjxQ2jtT8GrBkA413p1R63DcOVPwZWHQD9AABdHVsO1IE/BgEhAPyjFtUetw09lT8GrCQA/iofcSPFDV21PwZXKADi4iGsL8cPdzY/BgIsAP+5Gawv2AxublQIAAAA/6gX9TjLDl9zVAirAwD/LxF0PO4PUn1UCFYHAP8AAJI9rBBRf1QIAAsA/9HudDzuD659VAirDgD/WOj1OMsOoXNUCFYSAP9H5qwv2AySblQIARYA/1joYyZDC4WRVAisGQDR0e7kIhMLl4NUCFYdAPEAAMYhZAtogVQIASEA+S8R5CITC2mDVAisJADxqBdjJkMLe5FUCFcoANS5Gawv2AxublQIAiwA/x8CrC/sDZV6aQoAAAD/8wFwMBIOlnppCqsDAP9rAbowIQ6We2kKVgcA/wAA0TAmDmp/aQoACwD/lf66MCEOantpCqsOAP8N/nAwEg5qemkKVhIA/+H9rC/sDWt6aQoBFgD/Df7oLscNbXppCqwZAP+V/p4uug1se2kKVh0A/wAAhy63DWt/aQoBIQD/awGeLroNlHtpCqwkAP/zAeguxw2TemkKVygA/x8CrC/sDZV6aQoCLAD/awGeLvwgAOzUB5wKAP/zAeguCSEA7PYHrQoA/x8CrC8uIQDsCAjZCgD/8wFwMFMhAOwHCAYLAP9rAbowYiEA7OsHFgsA/wAA0TBoIQDsmgccCwD/lf66MGIhAOxGBxYLAP8N/nAwUyEA7CQHBgsA/+H9rC8uIQDsEQfZCgD/Df7oLgkhAOwTB60KAP+V/p4u/CAA7C8HnAoA/wAAhy74IADsgQeWCgD/8wFwMBIOa3+lAwYLAP8fAqwv7A1rf6cD2QoA//MB6C7HDWt/lAOtCgD/awGeLroNa39yA5wKAP8AAIcutw1rfx8DlgoA/5X+ni66DWt/zQKcCgD/Df7oLscNa3+xAq0KAP/h/awv7A1rf7AC2QoA/w3+cDASDmt/wgIGCwD/lf66MCEOa3/kAhYLAP8AANEwJg5rfzgDHAsA/2sBujAhDmt/iQMWCwD/GAKsFAL7BocAAAAAAP9pGb0VAvsYmYACAAAA/8IXvRXOCxWggAKBBAD/9QGsFGT8BYcAAIEEAP9fEr0VuxAIoIACAQkA/4QBrBTM/AKIAAABCQD/AAC9FT4SAJuAAoINAP8AAKwU7PwAhwAAgg0A/6HtvRW7EPiggAICEgD/fP6sFMz8/ogAAAISAP8+6L0VzgvroIACgxYA/wv+rBRk/PuHAACDFgD/l+a9FQL76JmAAgQbAP/o/awUAvv6hwAABBsA/z7ovRU26uGWgAKEHwD/C/6sFKD5+oYAAIQfAP+h7b0VSeXhiYACBSQA/3z+rBQ4+fmDAAAFJAD/AAC9FcbjGoGAAoYoAP8AAKwUGPkGgQAAhigA/18SvRVJ5R+JgAIGLQD/hAGsFDj5B4MAAAYtAP/CF70VNuofloAChzEA//UBrBSg+QaGAACHMQD/aRm9FQL7GJmAAgc2AP8YAqwUAvsGhwAABzYA/3ohJhkC+07P/wQAAAD/TB8mGSIROtn/BIEEAP80GCYZnxcb2P8EAQkA/wAAJhmdGQDP/wSCDQD/zOcmGZ8X5dj/BAISAP+04CYZIhHG2f8EgxYA/4beJhkC+7LP/wQEGwD/tOAmGeLkqLv/BIQfAP/M5yYZZd6pnP8EBSQA/wAAJhln3LKB/wSGKAD/NBgmGWXeV5z/BAYtAP9MHyYZ4uRYu/8EhzEA/3ohJhkC+07P/wQHNgD/eiEHIgL7TTJ/BwAAAP9MHwciIhE6KH8HgQQA7DQYByKfFxsofwcBCQC8AAAHIp0ZADF/B4INANLM5wcinxflKH8HAhIAvrTgByIiEcYofweDFgDzht4HIgL7szJ/BwQbAP+04Aci4uSpRX8HhB8A/8znByJl3qlkfwcFJAD/AAAHImfcsn9/B4YoAP80GAciZd5XZH8HBi0A/0wfByLi5FdFfweHMQD/eiEHIgL7TTJ/Bwc2AP9pGVYlAvsWaf4JAAAA/8IXViXOCxRi/gmBBACxXxJWJbsQB2L+CQEJAPwAAFYlPhIAZ/4Jgg0A/qHtViW7EPli/gkCEgD8PuhWJc4L7GL+CYMWALeX5lYlAvvqaf4JBBsA/z7oViU26uNr/gmEHwD/oe1WJUnl43j+CQUkAP8AAFYlxuPof/4JhigA/18SViVJ5R14/gkGLQD/whdWJTbqHWv+CYcxAP9pGVYlAvsWaf4JBzYA/xgCbCUC+wB/fgwAAAD/9QFsJWT8AH5+DIEEAP+EAWwlzPwAfn4MAQkA/wAAbCXs/AB+fgyCDQD/fP5sJcz8AH5+DAISAP8L/mwlZPwAfn4MgxYA/+j9bCUC+wB/fgwEGwD/C/5sJaD5/39+DIQfAP98/mwlOPn/f34MBSQA/wAAbCUY+f9/fgyGKAD/hAFsJTj5AX9+DAYtAP/1AWwloPkBf34MhzEA/xgCbCUC+wB/fgwHNgD/hAGsFDj5AIHN/rQEAP/1AawUoPkAgf/+tAQA/xgCrBQC+wCBV/+0BAD/9QGsFGT8AIGg/7QEAP+EAawUzPwAgZ7/tAQA/wAArBTs/ACBTf+0BAD/fP6sFMz8AIHt/rQEAP8L/qwUZPwAgbz+tAQA/+j9rBQC+wCBY/60BAD/C/6sFKD5AIEa/rQEAP98/qwUOPkAgR3+tAQA/wAArBQY+QCBbv60BAD/9QFsJWT8AH+g/4QIAP8YAmwlAvsAf1f/hAgA//UBbCWg+QB///6ECAD/hAFsJTj5AH/N/oQIAP8AAGwlGPkAf27+hAgA/3z+bCU4+QB/Hf6ECAD/C/5sJaD5AH8a/oQIAP/o/WwlAvsAf2P+hAgA/wv+bCVk/AB/vP6ECAD/fP5sJcz8AH/t/oQIAP8AAGwl7PwAf03/hAgA/4QBbCXM/AB/nv+ECAD/AAICAwQCAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICLzICMzQxADICMzQvADACMTItAC4CLzArACwCLS4pACoCKywnACgCKSolACYCJygjACQCJSYhACICIyQfACACISIdAB4CHyAbBBoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZAhoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZAhoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZHAICAAICAAICAAICAAICAAIVAAQEAAQEAAQTCAgPGAICAAICAAICAAICAAICAAIVAAQEAAQEAAQTCAgPGAICAwQCAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICAAEEAQICLzICMzQxADICMzQvADACMTItAC4CLzArACwCLS4pACoCKywnACgCKSolACYCJygjACQCJSYhACICIyQfACACISIdAB4CHyAbBBoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZAhoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZAhoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZABoCGxwZHAICAAICAAICAAICAAICAAIVAAQEAAQEAAQTCAgPGAICAAICAAICAAICAAICAAIVAAQEAAQEAAQTCAgP"]}},shared=new Map();
    let mat;
    function geometry(name){
       if(shared.has(name))return shared.get(name);
       const [n,raw]=bundle.mesh[name],bytes=atob(raw),byte=i=>bytes.charCodeAt(i);
       const word=i=>((byte(i)|(byte(i+1)<<8))<<16)>>16;
       const p=new Float32Array(3*n),N=new Int16Array(3*n),uv=new Float32Array(2*n),rgb=new Uint8Array(3*n),finish=new Uint8Array(4*n);
       for(let j=0;j<n;j++){
          const o=j*14,k=j*3,layer=bundle.mat[byte(o+12)];
          let x=(byte(o+6)<<24>>24)/127,y=(byte(o+7)<<24>>24)/127,z=1-abs(x)-abs(y);
          if(z<0){const u=x;x=(1-abs(y))*(u<0?-1:1);y=(1-abs(u))*(y<0?-1:1)}
          const r=32767/hypot(x,y,z);
          N[k]=Math.round(x*r);N[k+1]=Math.round(y*r);N[k+2]=Math.round(z*r);
          for(let h=0;h<3;h++){p[k+h]=word(o+2*h)/18000;rgb[k+h]=layer[h]}
          uv[j*2]=word(o+8)/4096;uv[j*2+1]=word(o+10)/4096;
          finish[j*4]=layer[3];finish[j*4+1]=layer[4];finish[j*4+2]=layer[5];finish[j*4+3]=byte(o+13)
       }
       const idx=[];
       for(let t=n*14,v=0;t<bytes.length;){
          let d=0,k=0,a;
          do{a=byte(t++);d|=(a&127)<<k;k+=7}while(a&128);
          v+=(d>>>1)^-(d&1);idx.push(v)
       }
       const g=new T.BufferGeometry();
       g.name='双埠 · '+name;g.userData.boatshop45=true;g.setIndex(idx);
       for(const [label,values,width,norm] of [['position',p,3],['normal',N,3,1],['uv',uv,2],['color',rgb,3,1],['coat45',finish,4,1]])
         g.setAttribute(label,new T.BufferAttribute(values,width,!!norm));
       g.computeBoundingBox();g.computeBoundingSphere();shared.set(name,g);
       return g
    }
    function material(){
       // Straight and cross-cut yarns. UV distances follow the section rolls.
       const m=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:1,metalness:1});
       m.name='双埠 · 织物与船漆';m.customProgramCacheKey=()=>'wharf45.craft.3';
       m.onBeforeCompile=sh=>{
          Object.assign(sh.uniforms,{cloth45:{value:islandTextures.fabric},oak45:{value:islandTextures.wood},dusk45:nightMix});
          const defs='varying vec2 yardUV45; varying vec4 finish45;\n';
          sh.vertexShader=defs+'attribute vec4 coat45;\n'+sh.vertexShader.replace('#include <color_vertex>',`
             #include <color_vertex>
             yardUV45=uv; finish45=coat45;
             #ifdef USE_INSTANCING_COLOR
                vColor.xyz=coat45.z>.0098?instanceColor.xyz:color.xyz;
             #endif`);
          sh.fragmentShader=defs+'uniform sampler2D cloth45, oak45; uniform float dusk45;\n'+sh.fragmentShader
          .replace('#include <roughnessmap_fragment>','float roughnessFactor=finish45.x;')
          .replace('#include <metalnessmap_fragment>','float metalnessFactor=finish45.y;')
          .replace('#include <normal_fragment_maps>',`
             #include <normal_fragment_maps>
             float code45=finish45.z*255.;
             float w45=1.-step(.44,abs(code45-2.));
             float f45=step(.5,code45)-w45;
             vec3 board45=texture2D(oak45,yardUV45*vec2(1.23,2.73)).rgb;
             float grain45=dot(board45,vec3(.31,.54,.15));
             float nap45=texture2D(cloth45,yardUV45*.93).g;
             float bump45=w45*.167*grain45+f45*.203*nap45;
             normal=normalize(normal+vec3(dFdx(bump45),dFdy(bump45),0.));
             diffuseColor.rgb*=mix(1.,clamp(.87+.61*nap45,.82,1.28),f45)*mix(1.,clamp(.714+1.16*grain45,.743,1.42),w45);
          `)
          .replace('#include <lights_fragment_end>',`
             #include <lights_fragment_end>
             reflectedLight.indirectDiffuse*=finish45.w;
             reflectedLight.directDiffuse*=.68+.32*finish45.w;
             vec3 ray45=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
             float shine45=smoothstep(.57,.948,ray45.y*.601+.763*abs(ray45.x));
             float gloss45=(.036+finish45.y)*(1.-finish45.x)*shine45*finish45.w;
             reflectedLight.indirectSpecular+=mix(vec3(.218,.255,.298),vec3(.17,.129,.079),dusk45)*gloss45;
          `)
       };
       return m
    }
    function add(host,key,x,y,z,yaw=0,w=1,h=1,d=1,tone=0xffffff,pitch=0,roll=0){
       const set=host.userData.fit45??={};
       const item=new T.Object3D();
       item.position.set(x,y,z);item.rotation.set(pitch,yaw,roll,'YXZ');
       item.scale.set(w,h,d);item.updateMatrix();
       (set[key]??=[]).push({matrix:item.matrix,tone})
    }
    function bind(host){
       const data=host.userData;
       if(!data.fit45)return;
       const list=data.boats45=[];
       for(const [id,items] of Object.entries(data.fit45)){
          const g=geometry(id+'L'),mesh=new T.InstancedMesh(g,mat??=material(),items.length);
          mesh.name='船作 · '+id;mesh.receiveShadow=true;host.add(mesh);
          items.forEach(({matrix,tone},j)=>{mesh.setMatrixAt(j,matrix);mesh.setColorAt(j,new T.Color(tone))});
          mesh.computeBoundingSphere();
          list.push({mesh,id,near:false,items})
       }
       delete data.fit45
    }
    // Keep a contiguous index prefix per material for a view through glass.
    // Defer only entire, small opaque fittings. A ship hull or a curved
    // jamb never loses isolated triangles to this optimisation.
    function workshop(primary){
       const late=[],count=new Map(),host=primary.parent;
       function route(op,args,material,indices){
          const mat=material||R8.plain;
          if(!indices||mat.transparent){primary[op](...args);return}
          late.push([op,args]);count.set(mat,(count.get(mat)||0)+indices)
       }
       const fitted={...primary,
          panel(...a){
             const w=a[3],h=a[4],d=a[5];
             route('panel',a,a[7],min(w,h,d)>0&&max(w,h,d)<.548?(a[8]?900:36):0)
          },
          pole(...a){
             const [p,q]=a,r=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);
             route('pole',a,a[4],r<.623&&r>=1e-6?12*(a[5]??12):0)
          },
          disc(...a){
             route('disc',a,a[6],a[3]>0&&a[3]<.216&&a[4]>.00001&&a[4]<.511?12*(a[7]??40):0)
          },
          bulb(...a){
             const r=max(a[3],a[4],a[5]);
             route('bulb',a,a[7],r<.199&&min(a[3],a[4],a[5])>0?(r<.124?324:1188):0)
          },
          end(){
             for(const [op,args] of late)primary[op](...args);
             const first=host.children.length;
             primary.end();
             const ranges=host.userData.close45=[];
             for(let j=first;j<host.children.length;j++){
                const m=host.children[j],g=m.geometry,n=count.get(m.material);
                if(!n||!g?.index)continue;
                const ix=g.index.array,lim=ix.length-n;
                if(lim<0||lim%3!==0)continue;
                // Fail open if the shared primitive topology ever changes.
                let last=-1,next=1e8;
                for(let k=0;k<lim;k++)last=max(last,ix[k]);
                for(let k=lim;k<ix.length;k++)next=min(next,ix[k]);
                if(last+1===next)ranges.push([g,lim])
             }
             return host
          }
       };
       fitted.box=fitted.panel;return fitted
    }
    function sync(group,b,i,p,q){
       const data=group.userData;
       const threshold=(q===0?21:q===1?24:27)+(data.full45?1.4:0);
       const full=b.eyeRange2<threshold*threshold;
       if(full!==data.full45){
          for(const [geom,cut] of data.close45||[])geom.setDrawRange(0,full?Infinity:cut);
          data.full45=full
       }
       const ms=data.boats45;if(!ms)return;
       const dx=(p.x-b.x)*b.s,dz=(p.z-b.z)*b.s,dy=p.y-b.levels[i];
       for(const item of ms){
          const {id,mesh,near}=item;
          const maxD=(q===0?4.4:q===1?7.8:10.75)+(near?.72:0);
          const live=item.items.some(({matrix:{elements:e}})=>(dx-e[12])**2+(dy-e[13])**2+(dz-e[14])**2<maxD*maxD);
          if(live===near)continue;
          item.near=live;mesh.geometry=geometry(id+(live?'':'L'));
          mesh.boundingBox=null;mesh.boundingSphere=null;mesh.computeBoundingSphere()
       }
    }
    return {add,bind,sync,workshop}
 })();
 // </boatshop45>
 const wharfUses={
   harborlab:['航运服务大厅','码头总调度','港图资料室','集装箱配载室','船舶代理处','气象会商室','航线推演室','远洋联络组','数字海图室','船东会客厅','潮流研究组','冷链调配室','靠港计划室','联合值班室','航运数据室','领航员休息厅','海上气象台','近岸测绘组','海运档案馆','配载模拟室','航务研讨室','国际联运组','航道设计室','船模陈列厅','海事研修室','远洋计划室','港口沙盘厅','船务签约厅','港湾设计院','观海会客厅','天际调度台','蓝岬观景廊'],
   salon:['海色序厅','礁影拼贴展','渔帆绘画展','潮光雕塑厅','海天调色室'],
   press:['油墨体验台','活版印刷室','海报装帧间'],
   expo:['观众服务厅','滨海设计展','岛屿模型展','会务洽谈区','蓝色科技展','城市规划展','创意路演厅','国际会议厅','会展观景厅'],
   shells:['鲜味市集','渔港餐厅','海景小宴厅'],
   signal:['船员接待厅','旗语学堂','帆船模型厅','海图研习室','船长会客厅','观帆茶座']
 };
 // Programme, object, service island, four window bays (NW NE SW SE),
 // screen run, soffit, west workroom. Bay order follows local +z, including
 // the return side of the south quay. These are also the action anchors.
 const briefs103={
  harborlab:[
   ['船期问询','折页旁取阅登船指南','shop','welcome','window radar mapseat daybed','foyer','cloud','ferry'],
   ['舷侧靠泊','按岸桥与缆桩核对泊位','berth','radio','desk desk pilot nook','watch','line','radio'],
   ['图幅检索','沿索引查找展开海图','plotter','folio','shelf atlas rolls reader','library','beam','drawer'],
   ['配箱校核','辨认吊具下的重箱与空箱','crane','boxes','pilot relay atlas bench','yard','truss','stack'],
   ['代理交接','查验委托书与交船印章','agency','seal','atlas desk relay reader','suite','panels','ferry'],
   ['风场会商','对照风向袋和杯式风速计','wind','met','radar meteo atlas window','forum','orbit','chart'],
   ['航标推演','按浮标位置模拟进出港','buoys','chart','mapseat ferry desk bench','lab','truss','markers'],
   ['短波联络','追踪抛物面天线的馈源','dish','radio','relay pilot relay daybed','signal','panels','radio'],
   ['航迹叠绘','阅读背光图台和叠片','light','folio','atlas relay atlas reader','chart','beam','plotter'],
   ['船东茶叙','比较木帆船与船体线型','yacht','tea','nook timber treaty window','saloon','cloud','tea'],
   ['潮汐采样','沿采水瓶找到中心探头','rosette','met','pilot atlas relay bench','lab','line','bottles'],
   ['冷链交割','从风道追踪分区冷柜','chill','cold','relay relay desk window','yard','panels','cold'],
   ['泊位编组','对照船首缆与护舷位置','dock','chart','desk atlas relay reader','watch','truss','markers'],
   ['海事交班','查看值班电话和对讲机架','calls','radio','pilot desk desk bench','watch','beam','locker'],
   ['航时比对','循透明机门查看光纤跳线','racks','data','relay atlas pilot nook','signal','line','drawer'],
   ['领航休整','辨认救生衣和领航包','kit','tea','daybed locker tea nook','rest','cloud','tea'],
   ['高空测风','寻找探空气球下的仪器盒','balloon','met','atlas pilot desk window','weather','orbit','meteo'],
   ['岸基测角','对齐三脚架与测量标尺','survey','folio','pilot relay atlas bench','chart','panels','rolls'],
   ['航海编目','查看索引抽屉与布面年鉴','files','seal','rolls atlas shelf reader','library','line','shelf'],
   ['稳性校验','观察舱骨和逐层配重','cutaway','boxes','atlas pilot desk nook','yard','beam','stack'],
   ['引航圆桌','沿席位核对发言次序','round','report','panel notes desk bench','forum','panels','chart'],
   ['跨海转运','沿小车轨道寻找中转箱','rail','boxes','relay desk atlas window','yard','truss','dock'],
   ['航道放样','对照曲线尺和模型水道','channel','draw','atlas desk pilot reader','chart','line','rolls'],
   ['船型鉴赏','寻找肋骨与甲板的接合处','ribs','timber','timber ferry tools bench','gallery','beam','yacht'],
   ['驾驶研修','辨认舵轮和双车钟','helm','report','notes panel pilot reader','forum','truss','radar'],
   ['大圆航线','沿经线追踪远洋航段','globe','chart','desk pilot atlas daybed','suite','orbit','rolls'],
   ['堆场踏勘','找到防波堤内的货运栈桥','port','dock','markers dock chart nook','gallery','panels','crane'],
   ['合约会签','核对双份文书与签字笔','treaty','seal','flags notes desk window','suite','cloud','tea'],
   ['剖面审图','观察桁架屋盖下的码头','terminal','draw','atlas relay desk reader','lab','beam','plotter'],
   ['湾景小聚','从望远镜前看向海湾','optic','tea','window tea timber daybed','saloon','orbit','yacht'],
   ['夜航指挥','沿雷达刻度查找目标方位','radar','radio','pilot desk relay bench','signal','truss','globe'],
   ['海天观测','调节倍率眺望港湾','scope','chart','bench markers mapseat window','view','cloud','telescope']
  ],
  salon:[
   ['海色导赏','从色票认识本馆藏品','shop','paint','easel wave tools window','foyer','orbit','mobile'],
   ['碎瓷拼贴','分辨磨砂与釉面碎片','mosaic','tile','tiles easel palette bench','gallery','line','tiles'],
   ['风帆写生','近看画架、绷框和调色台','easel','paint','yacht canvas palette reader','atelier','beam','canvas'],
   ['潮光装置','绕看错层的透光弧片','wave','glass','mobile tiles timber daybed','view','panels','mosaic'],
   ['色彩采集','按色相查找颜料抽屉','pigment','paint','easel palette canvas nook','lab','cloud','wave']
  ],
  press:[
   ['滚墨试色','观察上墨辊和套准规','pressShop','press','rollers palette paper bench','atelier','line','dryer'],
   ['铅字压印','沿曲柄找到压印平台','flywheel','type','typecase paper rollers reader','yard','beam','typecase'],
   ['海报锁线','查看绷书架的麻绳和线帖','bind','paper','dryer easel typecase window','library','panels','paper']
  ],
  expo:[
   ['展会签到','从导览台确认楼层与动线','shop','welcome','nook terminal models window','foyer','truss','island'],
   ['海岸构造','检查挑檐与遮阳片的关系','canopy','draw','tools terminal panel bench','atelier','beam','wave'],
   ['岛屿地貌','沿木质等高层寻找海湾','island','map','ferry markers chart reader','gallery','orbit','channel'],
   ['项目洽谈','对照样板和设计委托书','contract','report','tea panel desk nook','suite','line','models'],
   ['离岸供电','从风机追踪浮式能源阵列','power','data','globe tools meteo window','weather','truss','dish'],
   ['路网规划','沿跨河桥梁寻找城市中心','city','map','channel chart models bench','lab','panels','terminal'],
   ['方案路演','观察路演台和观众席','stage','draw','models chairs relay reader','forum','beam','mic'],
   ['同声传译','寻找译席上的监听耳机','summit','report','mic flags desk daybed','suite','orbit','calls'],
   ['建筑远眺','透过双筒镜寻找港口天际线','binocular','tea','window city tea bench','view','cloud','optic']
  ],
  shells:[
   ['鲜货分拣','沿冰台确认当日食材','market','seafood','grill trays supper pairs','yard','truss','market'],
   ['港味现烤','在炙烤台旁查看今日配餐','kitchen','grill','supper grill pairs supper','saloon','cloud','noodle'],
   ['海景茶宴','观赏茶具和分餐转盘','dessert','sweet','banquet tea supper nook','suite','orbit','sweet']
  ],
  signal:[
   ['帆队报到','识别本队出航用具','shop','rope','bench kit yacht daybed','foyer','beam','flags'],
   ['国际旗语','观察缆绳上的双色信号旗','flags','flags','chairs ropes relay window','forum','panels','kit'],
   ['索具装配','分辨主帆和前帆的索具','sails','timber','tools timber yacht reader','gallery','truss','ribs'],
   ['方位量读','对准分规、直尺与罗盘','compass','folio','chart notes atlas bench','chart','line','markers'],
   ['船长掌舵','识别辐条和铜质舵轴','wheel','rope','nook flags mapseat window','saloon','orbit','helm'],
   ['观帆煮茶','寻找陶壶和茶盏的摆位','cha','tea','daybed telescope pairs reader','rest','cloud','sails']
  ]
 };
 // One-shot inspection cameras use the existing seated session. They never
 // move a player or keep a room alive after the session has been left.
 function watch103(b,i,x,z,focus,spot){
    const [what,hint]=briefs103[b.id][i],title=b.floors[i]+' · '+what;
    const view=focus==='scope'||focus==='optic'||focus==='binocular',Y=b.levels[i];
    let near=false,side=0,time=0,running=false;
    const mechanism=room(b,i).userData.motion103;
    const drive=t=>{for(const part of mechanism||[])part(t)};
    const s={kind:'rest9',title,buttons:[
       ['KeyQ',view?'镜内 / 镜外':'左侧 / 右侧',()=>{side=1-side}],
       ['KeyC','变焦',()=>{near=!near}],
       ...(mechanism?[['KeyF','运转 / 暂停',()=>{running=!running}]]:[]),
       ['Space','留影',()=>Trips.snapshot(title)],
       ['KeyR',tasks[b.id],()=>{Trips.leave(true);playWharf(b,i)}],
       ['KeyE','离开',()=>Trips.leave(true),'main']
    ]};
    s.tick=dt=>{
       if(running){time+=dt;drive(time)}
       Trips.status(title,hint+'　·　'+(near?'近看':'全景')+(mechanism?(running?'　运转中':'　已停机'):''))
    };
    if(mechanism)s.free=()=>drive(0);
    s.lens=()=>{
       const sight=view&&side,dx=sight?.94:-spot,dz=sight?.12:(side?1:-1)*.93;
       const yaw=sight?PI*.5:Math.atan2(-dx,dz);
       Trips.camera(b.x+b.s*(x+dx),Y+(sight?1.69:near?1.82:2.13),b.z+b.s*(z+dz),
          (b.s===1?0:PI)+yaw+s.pan,(sight?-.095:Math.atan2((near?1.112:1.19)-(near?1.82:2.13),hypot(dx,dz)))+s.tilt,
          sight?(near?14:37):near?34:62)
    };
    Trips.begin(s)
 }
 function furnishWharf(b,i,m,solid,tag){
   const {plain,walnut,bronze,linen,spin}=Finish10,{hash,luminous:lit}=R8;
   const B=(...args)=>m.panel(...args),D=(...args)=>m.disc(...args),Q=(...args)=>m.face(...args),{id,w,d,h}=b, use=wharfUses[id][i], H=h-.485;
   const navy=0x1c3547,paper=0xf7edd9,oak=0xbe875a,gold=0xd9ae70,ice=0xb6dedf,coral=0xd86348,sun=0xffdc9c;
   const tones=[0x2d7584,0x406998,0x3b8d83,0x506984,0xb55143,0x926842],a=tones[(i+Object.keys(wharfUses).indexOf(id))%6];
   const mx=w*.5-1.16,mz=d*.5-1.16,X=(mx+2.6)*.5,Z=mz*.691,both=[-1,1];
   const gallery=id==='salon', dining=id==='shells', ink=id==='press',expo=id==='expo',club=id==='signal';
   const archive=/资料|档案|装帧|印刷/.test(use), relax=/会客|观景|休息|茶座|小宴|服务|接待/.test(use);
   const talks=/会议|会商|洽谈|研讨|研修|推演|签约|学堂|研习|路演/.test(use);
   const exhibit=gallery||/沙盘|模型|船模|设计展|科技展|规划展/.test(use);
   const accent=gallery||ink?coral:dining?0xeaa95c:ice;
   const shade=HarborStudio103.grounding(m.parent),floorY=i?.006:.019;
   function drawingKit103(x,z,fitted){
     if(m===dryModel)return;
     // A bound log, tabbed route notes, clocked pencil and brass dividers.
     const tex=R8.canvasTexture(464,334,(c,W,H)=>{
        c.fillStyle='#fff7e1';c.fillRect(0,0,W,H);
        c.fillStyle='#ae9b7c';c.fillRect(230,0,4,H);
        const text=HarborStudio103.ink;
        for(let k=0;k<2;k++){
           text(c,k?'靠港记录':'值班日志',17+k*231,49,26,'#234847',193,600);
           for(let n=0;n<8;n++){
              c.fillStyle='#abbbad';c.fillRect(19+k*231,79+n*30,181,2);
              if(n>=5)continue;
              const r=Harbor9.routes[n%3];
              text(c,k?Harbor9.piers[r.b].name:'海燕号  /  '+Math.ceil(r.duration)+' 秒',22+k*231,102+n*30,18,'#3a5355',176)
           }
        }
     },'调度笔记');
     R8.printOn(m.parent,tex,x,.843,z+.19,.387,.292,0,false,-PI/2);
     const X=x-1.669;
     D(X,.836,z+.117,.076,.085,0xcfd6ca,plain,12);
     D(X,.879,z+.117,.066,.006,0x8e5e35,plain,10);
     m.hoop(X-.073,.848,z+.117,.034,.009,0xbfcdbd,plain,'z',9);
     for(let j=0;j<3;j++)B(X,.811+j*.024,z-.26,.346,.023,.342,[navy,0x736050,0xd9cca9][j],linen);
     if(!fitted)for(const k of both){
        const U=x+k*.921;
        B(U,.79,z+.312,1.113,.016,.404,0x49585d,linen);
        B(U,.801,z+.507,1.077,.008,.009,0x98ada8);
        B(U,.81,z-.151,.351,.034,.268,0x242e32,brushed);
        B(U,.892,z-.269,.108,.136,.081,navy,brushed);
        B(U,.972,z-.225,.198,.062,.118,0x898f8d,brushed)
     }
     B(x,.338,z-.042,.54,.589,.852,0x9e865e,walnut);
     B(x,.052,z-.051,.531,.084,.745,0x515f62,brushed);
     for(let j=0;j<3;j++){
       B(x,.16+.181*j,z+.399,.503,.166,.033,0xbfa47e,walnut);
       B(x,.19+.181*j,z+.426,.163,.018,.029,navy,brushed)
     }
     shade(x,floorY,z,5.32,2.61);
     for(const k of both)shade(x+1.661*k,floorY,z,.586,1.746)
   }
   // Two folded leaves per blade. The broad bases are enclosed by the pot.
   function plant(x,z,small=false){
     const s=small?.74:1;
     spin(m,x,0,z,[[.231,0],[.348,.41],[.349,.5],[.29,.5],[.29,.454],[0,.454]],small?oak:paper,plain,9);
     solid(x,z,small?.818:1.108,small?.818:1.108,0,small?1.484:1.792);
     for(let k=0;k<11;k++){
       const t=k*2.4+i,dx=Math.cos(t),dz=Math.sin(t),r=s*(.21+.331*hash(k,23)),y=.54+s*(.93+.4*hash(k,11)-r*.71);
       const p=[x+.14*dx,.45,z+.14*dz],q=[x+dx*r,y,z+dz*r],v=[x+dx*r*.64,y-.21,z+dz*r*.64];
       for(const j of both)Q(p,[v[0]+j*.108*dz,v[1]-.017,v[2]-j*.108*dx],q,v,[0x28583e,0x4e8560,0x729d4c][(k+j+1)%3],plain)
     }
   }
   // Shade, lining and a small warm aperture; the bottom clears a jumping player.
   function pendant(x,z){
     B(x,H-.289,z,.025,.578,.025,navy);
     spin(m,x,H-.81,z,[[.428,0],[.37,.139],[.118,.266],[.059,.268]],dining?oak:a,dining?walnut:bronze,9);
     D(x,H-.782,z,.393,.042,sun,lit,9);
     solid(x,z,.855,.855,H-.81,H,'wharfLight')
   }
   function hanging(x,z,len,along=false){
     const y=H-.46;
     for(const j of both)B(x+(along?0:j*len*.38),H-.21,z+(along?j*len*.38:0),.025,.49,.025,navy);
     B(x,y,z,along?.21:len,.104,along?len:.21,gold,bronze);
     B(x,y-.061,z,along?.159:len-.048,.026,along?len-.048:.159,sun,lit);
     solid(x,z,along?.21:len,along?len:.21,y-.078,H,'wharfLight')
   }
   // Laminated wraparound backs have a separate padded liner. The two
   // base designs share their dimensions with the physical seat footprint.
   function seat(x,z,j,c,task=false){
     const y=task?.472:.455,shell=task?0x263f4b:0x87664e;
     solid(x,z+j*.021,.617,.637,0,task?1.102:.958);
     if(m===dryModel)return;
     shade(x,floorY,z,.926,.937);
     if(task){
       D(x,.238,z,.044,.389,navy,bronze,9);D(x,.298,z,.026,.279,0xb8c0bc,brushed,9);
       for(let r=0;r<5;r++){
         const phi=r*TAU/5+.33,u=sin(phi),v=cos(phi);
         const a=x+u*.254,b=z+v*.254;
         m.pole([x,.168,z],[a,.091,b],.023,0x35464e,brushed,5);
         m.pole([a-.028*v,.049,b+.028*u],[a+.028*v,.049,b-.028*u],.046,navy,plain,7)
       }
       m.pole([x,.372,z],[x,.431,z+j*.23],.034,navy,brushed,6);
       m.pole([x,.424,z+j*.233],[x,.851,z+j*.294],.036,navy,brushed,7)
     }else for(const k of both){
       const p=x+.21*k;
       m.pole([p,.415,z+.169],[x+.258*k,.019,z+.226],.022,oak,walnut,7);
       m.pole([p,.415,z-.169],[x+.258*k,.019,z-.226],.022,oak,walnut,7)
     }
     round(m,x,y-.103,z,.551,.553,.064,.133,shell,walnut,3);
     round(m,x,y-.052,z,.542,.543,.103,.141,task?0x778f92:c,linen,4);
     const top=task?1.073:.904;
     const at=(t,h,r)=>[x+sin(t)*(.292+r),h,z+j*(cos(t)*(.339+r)-.096+.103*(h-y))];
     const angle=task?.963:1.254;
     for(let k=0;k<11;k++){
       const u=angle*(k/5.5-1),v=angle*((k+1)/5.5-1);
       const high=t=>top-.092*(t/angle)**2,l=task?.532:.48;
       const U=high(u),V=high(v);
       Q(at(u,l,.014),at(v,l,.014),at(v,V,.014),at(u,U,.014),shell,task?plain:walnut);
       Q(at(u,l,-.028),at(v,l,-.028),at(v,V,-.028),at(u,U,-.028),task?0x466777:c,linen);
       Q(at(u,U,.014),at(v,V,.014),at(v,V,-.028),at(u,U,-.028),0xc3b6a1,linen);
       Q(at(u,l,.014),at(v,l,.014),at(v,l,-.028),at(u,l,-.028),shell,plain);
       if(!k||k===10){
         const t=k?v:u;
         Q(at(t,l,.014),at(t,high(t),.014),at(t,high(t),-.028),at(t,l,-.028),shell,walnut)
       }
     }
     for(const k of both){
       const a=x+k*.177;
       m.pole([a,y-.085,z+j*.154],[a,y+.184,z+j*.229],.019,0xa4967c,brushed,6);
       B(a,y+.165,z+j*.227,.052,.066,.041,0x665749,brushed)
     }
     if(task)for(const k of both){
       B(x+k*.282,.54,z+j*.052,.031,.266,.041,navy,brushed);
       B(x+k*.282,.687,z-j*.031,.061,.031,.297,0x3b494c,linen)
     }
   }

   function table(x,z,len,depth,top=.794,c=oak){
     B(x,top-.052,z,len,.104,depth,c,walnut);
     B(x,top-.128,z,len-.17,.051,depth-.138,navy);
     for(const j of both)B(x+j*(len*.5-.26),(top-.143)/2,z,.117,top-.143,depth-.22,gold,bronze);
     solid(x,z,len,depth,0,top)
   }
   function monitor(x,z){
     B(x,.807,z-.065,.312,.022,.24,navy,brushed);
     B(x,.975,z-.059,.054,.337,.05,0x71858a,brushed);
     B(x,1.213,z,.797,.483,.049,0x202f36,brushed,0,[-.078,0,0]);
     B(x,1.201,z-.047,.471,.288,.053,0x949b95,brushed);
     B(x,1.001,z+.012,.049,.006,.011,a,lit);
     // Low profile keyboard, separate control key and scroll track.
     B(x,.812,z+.476,.448,.029,.157,0x465254,bronze);
     for(let row=0;row<5;row++)for(let col=0;col<15;col++){
       if(row===4&&col>3&&col<10)continue;
       B(x+(col-7)*.028+(row===4&&col===3?.084:0),.832,z+.417+row*.029,
          row===4&&col===3?.193:.024,.011,.022,row===0&&col===0?coral:0xd9dfdb,plain)
     }
     round(m,x+.348,.797,z+.415,.227,.269,.012,.024,navy,linen,2);
     round(m,x+.348,.81,z+.42,.077,.136,.034,.037,0xd5dcd6,brushed,3);
     B(x+.348,.846,z+.383,.009,.009,.03,navy,brushed);
     m.pole([x,.919,z-.081],[x+.041,.796,z-.263],.009,navy,plain,5);
     D(x+.041,.797,z-.263,.042,.013,navy,brushed,10)
   }
   function office(x,z){
     // A view down the channel remains clear between the acoustic returns.
     // The east dispatch bench is the sole authored fitout. Reuse the live
     // maps, paper, privacy baffles, task lamp, cabinets and action anchors.
     const fitted=desk36(b,i,x,z);
     if(fitted&&m===dryModel)dispatch36=Workdesk36.install(root,b,i,x,z);
     drawingKit103(x,z,fitted);
     if(!fitted)B(x,.758,z,3.831,.072,1.323,0xcab18f,R8.oak);
     B(x,.683,z-.344,3.694,.086,.239,navy,brushed);
     B(x,.608,z-.389,3.273,.061,.166,0x8a9596,brushed);
     solid(x,z,3.845,1.337,0,.879);
     solid(x,z-.19,.29,.354,.877,1.13);
     solid(x+1.485,z+.02,.586,.282,.879,1.565)
     for(const j of both){
       const X=x+j*1.66;
       B(X,.385,z-.061,.108,.684,.326,0x617779,brushed);
       B(X,.045,z,.187,.089,1.044,navy,brushed);
       B(X,.722,z,.149,.072,1.166,navy,brushed);
     }
     if(m!==dryModel){
       if(!fitted)for(const j of both)monitor(x+j*.921,z-.158);
       console103(m.parent,b,i,x,z)
     }else{
       for(const s of both)solid(x+s*.921,z-.158,.805,.272,.794,1.461);
       touch(b,i,x,z+1.457,use+' · 操作双屏',()=>useDesk103(b,i,x,z),1.742,.671)
     }
     for(const j of both){
       const u=x+j*.921;
       if(!fitted||m===dryModel)seat(u,z+1.052,1,a,true);
       if(fitted){
          // Thin cable return and the chair are inside the old operator bay.
          solid(u,z-.312,.287,.065,.876,1.025);
          if(m!==dryModel){
             shade(u,floorY,z+1.052,.94,1.062);
             for(let k=0;k<5;k++){
                const phi=k*TAU/5+.15;
                shade(u+.264*sin(phi),floorY+.002,z+1.052+.264*cos(phi),.153,.148)
             }
             shade(u,.7947,z-.225,.512,.328);
             shade(u-.06,.7991,z+.389,.534,.208);
             shade(u+.303,.8039,z+.405,.126,.172)
          }
       }
     }
     // Annotated logbook, pencil, radio handset and gooseneck microphone.
     B(x,.808,z+.19,.413,.022,.316,0x9e583e,linen);
     B(x,.824,z+.19,.406,.017,.308,paper);
     B(x,.835,z+.19,.008,.004,.309,0xc0b399);
     for(let k=0;k<7;k++){
       B(x-.102,.837,z+.109+k*.024,.123+.044*hash(k,i),.002,.004,0x728388);
       B(x+.074,.837,z+.109+k*.024,.073+.055*hash(k,i+5),.002,.004,0x6e8a81)
     }
     m.pole([x+.188,.842,z+.267],[x+.269,.847,z+.079],.008,gold,bronze,5);
     B(x,.825,z-.284,.284,.061,.199,navy);
     for(let k=0;k<3;k++)B(x-.073+.042*k,.862,z-.243,.031,.012,.037,k?ice:coral,lit);
     m.pole([x,.85,z-.328],[x,.993,z-.332],.012,navy,brushed,6);
     m.pole([x,.993,z-.332],[x,1.064,z-.211],.013,navy,brushed,6);
     m.pole([x,1.064,z-.211],[x,1.085,z-.17],.027,navy,plain,8);
     // Upholstered modesty baffle and a light shelf below the pelmet.
     B(x,.776,z-.615,3.713,.651,.063,0x6f8988,linen);
     B(x,1.103,z-.615,3.74,.036,.075,0xbd9c75,walnut);
     solid(x,z-.615,3.74,.077,.451,1.123);
     for(const s of both){
       const u=x+s*1.919;
       B(u,.547,z-.27,.051,1.097,.726,0x7b9292,linen);
       solid(u,z-.27,.06,.735,0,1.103)
     }
     const tip=x+1.638;
     D(tip,.809,z+.017,.136,.031,0x475554,brushed,12);
     m.pole([tip,.827,z],[tip,1.347,z-.069],.016,gold,bronze,6);
     m.pole([tip,1.347,z-.069],[tip-.288,1.529,z+.089],.015,navy,brushed,6);
     B(tip-.287,1.535,z+.082,.289,.048,.126,navy,brushed);
     B(tip-.287,1.506,z+.087,.273,.014,.101,sun,lit)
   }

   function plate(x,z,y,n){
     D(x,y+.014,z,.183,.028,0xd7cebc,plain,12);
     D(x,y+.036,z,.202,.022,paper,plain,14);
     D(x,y+.061,z,.096,.036,n%2?0xe48f63:0xf1c376,plain,9);
     for(let j=0;j<5;j++){
        const t=j*.596+.323;
        D(x+.127*sin(t),y+.056,z+.127*cos(t),.025,.023,j%2?0xb74329:0x477a56,plain,6)
     }
     // Folded slices and parsley.
     for(const s of both){
       const u=x+s*.039;
       Q([u-.037,y+.04,z-.098],[u-.037,y+.04,z+.098],[u+.041,y+.084,z+.087],[u+.041,y+.084,z-.092],n%2?0xdd7750:0xf0bb57)
     }
     for(const j of both)Q([x,y+.081,z],[x+.029,y+.137,z+j*.079],[x+.087,y+.167,z+j*.11],[x+.093,y+.14,z+j*.053],0x598346,plain)
   }
   function rawBar(x,z){
     for(let k=-1;k<2;k++){
       const v=z+k*1.095;
       B(x,.997,v,1.21,.09,.963,navy);
       B(x,1.042,v,1.105,.048,.861,ice);
     }
     solid(x,z,1.215,3.164,.951,1.149)
   }
   function supper(x,z){
     table(x,z,3.482,1.361);
     solid(x,z,3.48,1.36,.793,1.094);
     solid(x,z,.51,.51,1.093,1.293)
     B(x,.801,z,.361,.013,1.334,0x597876,linen);
     shade(x,floorY,z,5.327,2.765);
     if(m!==dryModel)HarborStudio103.sprig(m,x,.81,z,.727);
     for(const j of both)for(const p of both){
       seat(x+j*.753,z+p*1.055,p,j*p>0?0x418584:0xcd754b);
       plate(x+j*.753,z+p*.351,.795,i+(j+p)/2);
       B(x+j*.753+.31,.816,z+p*.35,.032,.029,.328,gold,bronze);
       B(x+j*.753-.341,.811,z+p*.35,.147,.029,.334,0xf4e6ca,linen);
       for(let r of both)B(x+j*.753-.338+.022*r,.832,z+p*.35,.014,.011,.327,0x7b684e,walnut);
       D(x+j*.753+.487,.889,z+p*.197,.062,.188,0x91bec4,lowE,10)
     }
   }
   function shelves(x,z){
     const shop=ink&&x>0&&i===0;
     shade(x,floorY,z+.152,5.463,1.353);
     B(x,1.083,z,3.628,2.166,.406,navy);
     for(const j of both)B(x+j*1.791,1.108,z+.152,.109,2.216,.621,oak,walnut);
     for(let row=0;row<5;row++){
       const y=.087+row*.518;
       B(x,y,z+.113,3.591,.072,.742,oak,walnut);
       if(row===2&&shop)B(x,y,z+.567,3.569,.072,.235,oak,walnut);
       if(row===4)break;
       if(row===2&&shop)continue;
       if(row===0||row===3&&archive){
         for(let j=0;j<7;j++){
            const u=x+(j-3)*.481,front=z+.429;
            B(u,y+.217,z+.301,.453,.357,.251,j%3===1?0x89674f:0xb19b76,linen);
            B(u,y+.382,z+.299,.472,.034,.278,0x705a47,walnut);
            B(u,y+.237,front,.263,.102,.018,paper);
            B(u,y+.241,front+.012,.138,.016,.013,navy);
            B(u,y+.127,front,.134,.035,.036,0x967447,bronze)
         }
         continue
       }
       for(let k=0;k<21;k++){
         const u=x-1.625+k*.155,bottom=y+.036,top=bottom+.229+.201*hash(k+i,row);
         const c=[paper,gold,a,ice,coral][Math.floor(hash(k,i+row)*5)];
         Q([u,bottom,z+.39],[u+.145,bottom,z+.39],[u+.145,top,z+.39],[u,top,z+.39],c);
         Q([u,top,z+.39],[u+.145,top,z+.39],[u+.145,top,z+.18],[u,top,z+.18],paper);
         if(k%3===0)Q([u,bottom+.093,z+.393],[u+.145,bottom+.093,z+.393],[u+.145,bottom+.111,z+.393],[u,bottom+.111,z+.393],gold)
       }
     }
     solid(x,z+.11,3.692,.75,0,2.218);
     if(shop)solid(x,z+.561,3.569,.239,1.112,1.211);
     if(m!==dryModel){
       B(x,2.396,z,2.673,.469,.07,0x745847,walnut);
       tag(x,2.393,z+.062,2.27,0,shop?'海岸版画 · 手信':archive?'港图档案':'馆藏阅览',shop?'PRINTED GOODS':'ARCHIVE  /  '+(i+1));
     }
     solid(x,z,2.673,.081,2.168,2.64,'display')
   }
   function print(x,z,side,key){
     const W=side?4.09:3.84;
     const P=(u,v,f)=>side?[x+f,v,z-u]:[x+u,v,z+f];
     const field=(u,v,width,height,depth,f,c,mat=plain)=>B(...P(u,v,f),side?depth:width,height,side?width:depth,c,mat);
     field(0,1.493,W,2.921,.183,0,0xeae3d2,plain);
     field(0,.106,W+.116,.212,.61,0,0x7a6b5d,walnut);
     field(0,1.637,W-.348,2.179,.079,.123,0x645d51,walnut);
     field(0,1.637,W-.438,2.089,.024,.171,0xfdf6e8);
     const index=11*i+key+Object.keys(wharfUses).indexOf(id)*71;
     if(m!==dryModel){
       HarborStudio103.art(m.parent,...P(0,1.637,.187),W-.662,1.878,index,side?PI/2:0);
       const text=['归帆','水下花园','夜渡','回望灯塔'][index%4];
       const t=R8.canvasTexture(360,94,c=>{
         c.fillStyle='#eae2d2';c.fillRect(0,0,360,94);
         HarborStudio103.ink(c,text+'   /   '+(i+1)+'·'+key,18,44,32,'#214746');
         HarborStudio103.ink(c,['月湾帆影','潮间带植物志','两岸夜景','燕尾洲写生'][index%4],18,78,19,'#685946')
       },text);
       R8.printOn(m.parent,t,...P(W*.307,.474,.103),.78,.2,side?PI/2:0,false)
     }
     for(let s of both){
       field(.963*s,2.892,.045,.044,.455,.209,gold,bronze);
       field(.963*s,2.873,.41,.081,.112,.411,navy,brushed);
       field(.963*s,2.822,.369,.024,.094,.411,sun,lit)
     }
     solid(x,z,side?.188:W,side?W:.188,.214,2.956);
     solid(x,z,side?.612:W+.118,side?W+.118:.612,0,.214);
     solid(x,z+.154,W,.092,.269,2.76,'display');
     solid(x,z+.303,2.476,.478,2.781,2.947,'wharfLight')
   }

   // Workboats float alongside the caisson. Models outside the wet berth
   // rest on paired keel blocks; the sheets follow the actual mast slope.
   function ship(x,z,y,canvas,moored){
      const h=y+(moored?0:.064);
      boatshop45.add(m.parent,canvas?'sloop':'feeder',x,h,z,0,1,canvas?.983:1,1);
      shade(x,y+.003,z-.053,1.279,3.028);
      if(moored){
         for(let s of both)for(let i of both){
            const v=z+(i<0?-.978:.933);
            const u=x+s*.124;
            m.pipe([[x+s*.614,y+.19,z+i*.982-.12],[x+s*.38,y+.277,z+i*.922-.038],[x+s*.256,y+.356,v],[u,y+.317,v]],.009,0xdcb779,linen,5,9);
            D(x+s*.614,y+.231,z-.12+i*.982,.059,.024,navy,brushed,10)
         }
      }else for(let side of both){
         const v=z+side*.483;
         pad(x,y,v,.827,.136,.034,.041,navy,walnut);
         B(x,y+.049,v,.266,.03,.111,oak,walnut);
         for(let s of both)B(x+s*.218,y+.082,v,.181,.059,.104,gold,bronze,0,[0,0,s*.638])
      }
      if(canvas&&club){
         tube([x+.012,h+1.58,z-.096],[x+.086,h+.442,z+.901],.005,navy,4);
         for(let k=0;k<4;k++){
            const v=z+.179+.127*k,t=h+1.266-.145*k;
            const pt=(u,f)=>[x+.034+.008*k+u*.029,t-f*.069-.026*u,v+.113*u+.059*f];
            Q(pt(0,0),pt(0,1),pt(1,1),pt(1,0),[gold,coral,a,ice][k],linen)
         }
      }
   }
   function printer(x,z,y){
     B(x,y+.054,z,.851,.108,1.191,navy);
     B(x+.049,y+.117,z,.708,.018,1.081,paper);
     for(const j of both){
       B(x,y+.407,z+j*.494,.081,.718,.081,gold,bronze);
       B(x+.103,y+.16,z+j*.21,.212,.072,.275,j>0?a:coral)
     }
     B(x,y+.778,z,.181,.105,1.214,navy);
     D(x,y+.568,z,.046,.71,gold,bronze,8);
     B(x,y+.268,z,.615,.096,.843,navy);
     B(x,y+.937,z,.701,.052,.046,oak,walnut);
     solid(x,z,.872,1.219,y,y+.965)
   }
   function palette(x,z,y){
     for(let k=0;k<7;k++){
       const t=k*Math.PI*2/7;
       D(x+.311*Math.sin(t),y+.063,z+.556*Math.cos(t),.124,.126,[coral,navy,0xe5ad42,paper,ice,0x3e997d,a][k],plain,8)
     }
     D(x,y+.171,z,.122,.342,oak,walnut,10);
     for(const j of both)B(x,y+.36,z+.082*j,.031,.481,.033,j>0?gold:navy,plain,0,[j*.201,0,0]);
     solid(x,z,.237,.343,y,y+.609)
   }
   const ops=!dining&&!gallery&&!ink&&!relax&&!exhibit;
   function sessionPanel103(){
      // East wall display and a low preparation cabinet. The plate is a
      // rendered map of the very routes used on the adjacent consoles.
      const x=mx+.528;
      B(x,.116,0,.719,.232,4.147,navy,brushed);
      B(x,.492,0,.783,.693,4.252,0x936b4c,walnut);
      B(x,.874,0,.844,.088,4.337,paper,stone);
      for(let j=0;j<6;j++){
         const z=(j-2.5)*.688;
         B(x-.413,.496,z,.037,.623,.656,0xc9aa81,walnut);
         B(x-.451,.637,z,.049,.024,.211,0x827862,bronze)
      }
      solid(x,0,.977,4.368,0,1.251);
      solid(x,1.783,.871,.793,1.248,1.782,'display');
      shade(x,floorY,0,1.518,6.527);
      if(m===dryModel)return;
      HarborStudio103.sprig(m,x,.918,1.783,1.371,0xf0e5d3);
      HarborStudio103.folded(m,x,.918,-1.716,0x6a6578);
      const p=x+.286;
      B(p,1.895,0,.118,2.053,3.439,0x504635,walnut);
      B(p-.076,1.942,0,.053,1.819,3.212,0x303d42,brushed);
      const board=R8.canvasTexture(576,312,(c,W,H)=>{
         const {ink:text}=HarborStudio103;
         c.fillStyle='#163d46';c.fillRect(0,0,W,H);
         c.fillStyle='#e6e7db';c.fillRect(9,64,558,239);
         text(c,(i+1)+'F   '+use+'    /    '+service,18,43,31,'#fcf0cb',534,600);
         if(dining||['port','contract','summit','stage','yacht','sails','berth','dock'].includes(feature))plate45(c,feature);
         else if(ops){
            c.drawImage(plate103(),20,92,318,168);
            const map=t=>[20+318*(197+.784*t.x)/480,92+168*(117+.784*(t.z+670))/228];
            for(let [n,r] of Harbor9.routes.entries()){
               c.beginPath();c.lineWidth=n===i%3?4:2;c.strokeStyle=n===i%3?'#efbd53':'#7ad7cf';
               for(let j=0;j<=40;j++)c.lineTo(...map(r.curve.getPointAt(j/40)));
               c.stroke()
            }
            text(c,'北海峡   /   航程',355,116,20,'#25494a',201);
            for(let j=0;j<3;j++){
               const r=Harbor9.routes[j];
               text(c,r.a+1+' → '+(r.b+1)+'   '+Math.round(r.length)+' m   '+Math.ceil(r.duration)+' s',356,155+j*39,18,'#214d50',196)
            }
            text(c,'01 海风客运港     02 燕尾洲     03 蓝莓西码头',24,289,17,'#204849',520)
         }else{
            const first=clamp(i-1,0,max(0,b.floors.length-5));
            for(let k=first;k<min(b.floors.length,first+5);k++){
               const y=106+42*(k-first);
               c.fillStyle=k===i?'#b5d9cf':'#f5f2e6';c.fillRect(19,y-30,536,38);
               text(c,(k+1)+'F    '+b.floors[k],36,y,24,'#24454c',376,600);
               if(k===i)text(c,'本层',456,y,20,'#a54c33',80)
            }
         }
      },use+' · 导览');
      R8.printOn(m.parent,board,p-.107,1.943,0,3.099,1.678,-PI/2);
      for(let j=0;j<4;j++)B(x-.111,.971+.083*j,.956,.384,.078,.522,[oak,ice,0xba7657,0x315160][j],linen)
   }
   // Bind just the moving part to a pivot, and batch its geometry locally.
   // Never allocate a controller for a copy in a side bay, or for physics.
   let activeExhibit=false;
   function pivot(center,pose,draw){
      if(!activeExhibit||dry){draw();return}
      const base=m,p=group(service,base.parent,...center);
      const layer=group('活动部件',p,-center[0],-center[1],-center[2]);
      m=model(layer,false);
      try{draw();m.end()}finally{m=base}
      (base.parent.userData.motion103??=[]).push(t=>pose(p,t))
   }
   const [service,hint,feature,host,bays,layout,light,annex]=briefs103[id][i];
   const dry=m===dryModel,tin=0x85989c,bone=0xe9e4d8,blue=0x295e76,steelBlue=0x587888,melon=0xe49a58;
   const col=[a,ice,coral,navy,gold,paper,0x50877e,melon];
   const tube=(A,B,r=.023,c=tin,n=7)=>m.pole(A,B,r,c,brushed,n);
   function wheel(x,y,z,r,t=.026,c=gold,axis='x'){
      if(r>.19){m.hoop(x,y,z,r,t,c,bronze,axis,18);return}
      // Small cord, cup handle and headset loops use four sides rather
      // than a full torus. The same normals are batched with the metalwork.
      const pt=(j,k)=>{
         const R=r+t*cos(k*PI/2),U=R*cos(j*PI/6),V=R*sin(j*PI/6),e=t*sin(k*PI/2);
         return axis==='x'?[x+e,y+U,z+V]:axis==='y'?[x+U,y+e,z+V]:[x+U,y+V,z+e]
      };
      for(let j=0;j<12;j++)for(let k=0;k<4;k++)Q(pt(j,k),pt(j+1,k),pt(j+1,k+1),pt(j,k+1),c,bronze)
   }
   const oval=(x,y,z,w,h,d,c,M=plain)=>m.bulb(x,y,z,w,h,d,c,M);
   const pad=(x,y,z,w,d,h,r,c,M=stone)=>round(m,x,y,z,w,d,h,r,c,M,2);
   function covers(x,z,W,L,t,k='wharfFurn',y=0){
      solid(x,z,W,L,y,t,k);
      if(!y)shade(x,floorY+.006,z,W*1.35+.38,L*1.35+.38)
   }
   function angular(x,z,W,L,t,ang,c,M=walnut,y=0,k='wharfFurn'){
      B(x,(y+t)*.5,z,W,t-y,L,c,M,0,[0,ang,0]);solid(x,z,W,L,y,t,k,ang)
   }
   // A harbour plan is traced from the same curves and berths used in
   // voyage playback. The translucent overlay sits in the map table.
   function plot(x,y,z,w,d,kind=0,ry=0){
     if(dry)return;
     const tex=R8.canvasTexture(432,284,c=>{
        const {ink:t}=HarborStudio103;
        c.fillStyle=kind?'#d6e4df':'#fff4d7';c.fillRect(0,0,432,284);
        t(c,use+'   /   '+service,12,28,19,'#1b3d47',385,600);t(c,'N',398,28,15,'#934c33');
          c.drawImage(plate103(),9,40,414,230);
          for(const [j,r] of Harbor9.routes.entries()){
             c.beginPath();c.strokeStyle=j===i%3?'#ffcf63':'#7ed4cf';c.lineWidth=j===i%3?4:2;
             for(let n=0;n<=40;n++){
                const p=r.curve.getPointAt(n*.025);
                c.lineTo(9+.8625*(197+.784*p.x),40+230/228*(117+.784*(p.z+670)))
             }
             c.stroke()
          }
        c.strokeStyle='#cfdfdc5a';c.lineWidth=.9;
        for(let l=0;l<9;l++)c.strokeRect(9+l*46,40,46,230);
        for(let l=0;l<5;l++)c.strokeRect(9,40+l*46,414,46);
     },use+' · '+service);
     R8.printOn(m.parent,tex,x,y+.004,z,w,d,ry,false,-PI/2)
   }
   function leaves(x,y,z,seal=false){
     for(let s of both){
       const v=z+s*.225;
       B(x,y+.015,v,.415,.03,.383,seal?0x794239:navy,linen);
       B(x,y+.04,v,.393,.02,.369,paper);
       for(let k=0;k<7;k++)B(x+.094-k*.027,y+.051,v,.004,.0015,k?.243:.127,k?tin:navy);
       if(seal)D(x-.122,y+.052,v-.09,.043,.004,coral,plain,10);
       tube([x-.169,y+.061,v-.12],[x-.151,y+.061,v+.087],.009,gold)
     }
     if(seal){
       D(x+.285,y+.029,z,.108,.056,coral,linen,10);
       spin(m,x+.285,y+.056,z,[[.066,0],[.066,.024],[.025,.044],[.045,.123],[0,.147]],navy,walnut,10)
     }
   }
   function teaSet(x,y,z,n=3){
      pad(x,y,z,.668,.963,.045,.07,0x80503b,walnut);
      for(let k=-4;k<=4;k++)B(x+k*.064,y+.048,z,.012,.008,.855,oak,walnut);
      spin(m,x,y+.051,z-.193,[[.084,0],[.155,.066],[.141,.157],[.094,.181],[.102,.194],[.042,.21],[.019,.24],[0,.24]],a,plain,14);
      tube([x-.075,y+.143,z-.193],[x-.24,y+.272,z-.193],.034,a,9);
      wheel(x+.144,y+.177,z-.193,.075,.015,a,'z');
      for(let k=0;k<n;k++){
         const u=x+.197*(k-(n-1)*.5);
         D(u,y+.06,z+.243,.087,.019,paper,plain,12);
         spin(m,u,y+.07,z+.243,[[.043,0],[.066,.077],[.058,.08],[.04,.022]],paper,plain,10);
         D(u,y+.129,z+.243,.055,.008,0x99491a,plain,10)
      }
   }
   function cargo(x,y,z,c,w=.52){
      B(x,y+w*.215,z,w,w*.43,w*.421,c,brushed);
      if(w>.61){
         for(const s of both){
            for(const j of both){
               B(x+s*w*.506,y+w*.215,z+j*w*.026,.018,w*.404,.009,navy,brushed);
               B(x+s*w*.511,y+w*.226,z+j*w*.126,.017,w*.402,.008,tin,brushed)
            }
            B(x+s*w*.518,y+w*.176,z,.017,.014,w*.174,gold,bronze);
            B(x+s*w*.515,y+w*.37,z+w*.066,.014,w*.071,w*.085,bone)
         }
         for(let j=-5;j<=5;j++)B(x+j*w*.079,y+w*.429,z,w*.019,.009,w*.401,c,brushed);
      }
      for(const s of both){
         for(let j=-4;j<=4;j++)B(x+w*.1*j,y+w*.215,z+w*.213*s,w*.032,w*.396,.017,c);
         for(const k of both)B(x+s*w*.506,y+w*.215,z+w*.106*k,.014,w*.396,.017,paper,brushed)
      }
   }
   function flagline(x,y,z,n=4){
      for(let s of both){
         D(x,y+.056,z+s*1.12,.185,.112,navy,brushed,10);
         tube([x,y+.08,z+s*1.12],[x,y+2.37,z+s*1.12],.033,gold)
      }
      for(let j=0;j<2;j++){
         const Y=y+2.264-j*.752;
         tube([x,Y,z-1.12],[x,Y,z+1.12],.012,oak);
         for(let k=0;k<n;k++){
            const v=z+(k-(n-1)/2)*.526,p=(s,t)=>[x+.074*sin(3.9*s)*t,Y-.507*t,v+(s-.5)*.429];
            for(let r=0;r<4;r++)for(let l=0;l<2;l++){
               const tone=(j===0?[r>1,l,k===2?r%2:l!==r>>1,r<2]:[l!==r>>1,r%2,r>1,l])[k];
               const q=[p(r/4,l/2),p((r+1)/4,l/2),p((r+1)/4,(l+1)/2),p(r/4,(l+1)/2)],c=tone?[paper,coral,gold,paper][k]:[blue,paper,navy,coral][k];
               Q(...q,c,linen)
            }
         }
      }
   }
   function wheelhouse(x,y,z,classic=false){
      const Y=y+1.27;
      D(x,y+.053,z,.452,.106,navy,brushed,14);
      B(x+.083,y+.578,z,.33,1.045,.363,classic?oak:tin,classic?walnut:brushed);
      tube([x-.215,Y,z],[x+.214,Y,z],.103,gold,12);
      pivot([x-.163,Y,z],(p,t)=>p.rotation.x=.724*sin(t*1.56),()=>{
      wheel(x-.163,Y,z,.442,.043,classic?oak:navy);
      for(let k=0;k<8;k++){
        const v=k*PI/4,point=r=>[x-.163,Y+r*cos(v),z+r*sin(v)];
        tube(point(.082),point(classic?.612:.442),.021,classic?gold:tin);
        if(classic)tube(point(.48),point(.645),.036,oak)
      }
      });
      for(let s of both){
         const v=z+s*.839;
         D(x,y+.54,v,.044,1.08,gold,bronze,8);D(x,y+.045,v,.219,.09,navy,brushed,10);
         tube([x-.057,Y,v],[x+.057,Y,v],.222,gold,14);
         tube([x-.063,Y,v],[x-.061,Y,v],.192,paper,14);
         for(let k=0;k<12;k++)tube([x-.07,Y+.149*cos(k*PI/6),v+.149*sin(k*PI/6)],[x-.07,Y+.183*cos(k*PI/6),v+.183*sin(k*PI/6)],.005,navy,4);
         tube([x-.084,Y,v],[x-.084,Y+.145,v+.075*s],.012,coral)
      }
   }
   function radioGear(x,y,z,phone=false){
      for(let j=0;j<3;j++){
         const v=z+(j-1)*.718;
         B(x,y+.175,v,.495,.35,.618,tin,brushed);
         B(x-.263,y+.179,v,.043,.319,.595,navy);
         if(phone){
            for(let l=0;l<3;l++)for(let n=0;n<4;n++)B(x-.292,y+.102+n*.049,v+.071+l*.046,.022,.038,.038,n===3?coral:paper);
            tube([x-.298,y+.178,v-.202],[x-.298,y+.178,v-.014],.035,blue);
            for(let k of both)tube([x-.3,y+.161,v-.115+k*.117],[x-.333,y+.131,v-.115+k*.117],.054,navy,8)
         }else{
            B(x-.286,y+.249,v,.013,.093,.481,ice,lit);
            for(let k=-2;k<3;k++){
               tube([x-.289,y+.116,v+k*.106],[x-.332,y+.116,v+k*.106],k?.028:.046,k?tin:gold);
               B(x-.296,y+.248,v+k*.084,.015,.046,.017,k===j?coral:navy)
            }
         }
         if(!phone)tube([x+.183,y+.35,v],[x+.183,y+.855+.123*j,v],.009,steelBlue);
      }
   }
   function pedestal(x,z,W,L,y=.846,kind=0){
      if(kind===0){
        pad(x,0,z,W*.79,L*.83,.112,.13,navy);
        pad(x,.112,z,W*.736,L*.813,y-.219,.122,bone,stone);
        pad(x,y-.113,z,W*.878,L*.889,.032,.127,gold,bronze)
      }else if(kind===1){
         for(let s of both){
           B(x,(y-.08)*.5,z+s*L*.33,W*.82,y-.08,.113,oak,walnut);
           B(x,.043,z+s*L*.33,W*.91,.086,.203,navy)
         }
         B(x,y-.132,z,.132,.116,L*.739,navy,brushed)
      }else{
         B(x,y*.5,z,W*.932,y-.087,L-.069,steelBlue,brushed);
         for(let k of both){
            B(x-W*.47,y*.5,z+k*L*.24,.043,y-.174,L*.46,bone,brushed);
            B(x-W*.5,y*.643,z+k*.116,.042,.184,.035,navy,bronze)
         }
         B(x,.046,z,W*.86,.092,L*.89,navy)
      }
      pad(x,y-.084,z,W,L,.084,.064,kind===1?oak:paper,kind===1?walnut:stone)
   }
   function tripod(x,y,z,ht=1.32,r=.56){
      for(let k=0;k<3;k++){
         const p=k*TAU/3,pt=t=>[x+t*r*cos(p),y+ht*(1-t),z+t*r*sin(p)];
         tube(pt(1),pt(.4),.023,tin);tube(pt(.603),pt(0),.047,melon);
         tube(pt(.6),[x,y+.36*ht,z],.014,navy)
      }
      D(x,y+ht,z,.141,.08,navy,brushed,10)
   }
   function optic(x,y,z,name){
      const survey=name==='survey',bin=name==='binocular'||name==='scope';
      tripod(x,y,z,1.43);
      D(x,y+1.526,z,.072,.192,gold,bronze,10);
      if(survey){
        B(x,y+1.723,z,.217,.302,.339,melon,brushed);
        B(x-.117,y+1.676,z,.041,.132,.193,navy);
        B(x-.14,y+1.676,z,.012,.105,.162,ice,lit);
        for(let j=0;j<20;j++)B(x+.111,y+.063+j*.125,z+.925,.049,.125,.089,j%2?paper:coral);
        D(x+.111,y+.028,z+.925,.163,.056,navy,brushed,10)
      }
      for(const k of bin?both:[0]){
         const v=z+k*.119,pt=t=>[x+t,y+1.675+t*.106,v];
         tube(pt(-.292),pt(.337),.089,bin?steelBlue:oak,12);
         tube(pt(-.43),pt(-.279),.055,navy,10);
         tube(pt(.275),pt(.41),.114,gold,12);
         tube(pt(.411),pt(.418),.098,blue,12);
         tube(pt(-.436),pt(-.431),.045,0x486b84,10)
      }
      if(bin)B(x,y+1.622,z,.159,.104,.327,tin,brushed)
   }
   function arm(x,y,z){
      // Ship-to-shore gantry: head beams, diagonal ties, trolley, spreader.
      for(let k of both){
         for(let j of both){
            const X=x+k*.397;
            tube([X,y,z+j*.58],[X,y+1.096,z+j*.29],.041,melon);
            tube([X,y+1.1,z+j*.286],[X,y+1.611,z],.032,gold);
            tube([X,y+1.611,z],[X,y+1.11,z+j*1.169],.014,navy);
            B(X,y+.056,z+j*.584,.207,.112,.282,steelBlue,brushed)
         }
         B(x+k*.397,y+1.08,z,.077,.093,2.389,melon,brushed)
      }
      pivot([x,y+1.106,z+.521],(p,t)=>p.position.z=z+.521-.349*(1-cos(t*1.067)),()=>{
      B(x,y+1.106,z+.521,.94,.128,.338,navy,brushed);
      for(let k of both)tube([x+k*.26,y+1.07,z+.52],[x+k*.26,y+.68,z+.52],.009,navy);
      B(x,y+.677,z+.52,.734,.074,.305,gold,bronze);
      cargo(x,y+.331,z+.52,coral,.718)
      });
      cargo(x,y,z-.552,a,.633)
   }
   function ribs(x,y,z,cut=false){
      for(let k=-5;k<=5;k++){
         const v=z+k*.213,r=.526*(1-k*k*.031),h=.46+k*k*.004,point=j=>[x+r*sin(j*PI/8),y+.066+h*(1-cos(j*PI/8)),v];
         for(let n=-4;n<4;n++)tube(point(n),point(n+1),.022,k%2?oak:gold,5);
         if(k!==5)for(let n of [-4,0,4]){
            const p=point(n),r2=.526*(1-(k+1)**2*.031);
            tube(p,[x+r2*sin(n*PI/8),p[1]+(n?.004*(2*k+1):0),v+.213],.023,navy,5)
         }
      }
      B(x,y+.045,z,.096,.09,2.312,navy,brushed);
      if(cut)for(let j=-1;j<=1;j++)for(let k=0;k<2+(j===0);k++)cargo(x,y+.124+k*.217,z+j*.305,col[(3*j+4+k)%8],.496)
   }
   // Instruments share only the fabrication details. Each named installation
   // has its own envelope; run the same placement on the collision pass.
   function city(x,y,z,name){
      if(name==='port'||name==='channel'){
         // A tidal cut through the scale model, with a sawtooth transit
         // shed on one bank and a working apron with rails on the other.
         const port=name==='port';
         const bank=t=>-.413+.044*sin(t*2.47)-.088*t*t;
         const tide=y+.071,quay=tide+.076;
         pad(x,y,z,1.788,2.597,.068,.079,0x275e6e,plain);
         pad(x,y+.066,z,1.767,2.579,.005,.063,0x437e89,bronze);
         for(let k=0;k<15;k++){
            const a=k/15*2.53-1.265,b=a+2.53/15;
            const p=(u,v=0,h=0)=>[x+bank(u)+v,quay+h,z+u];
            Q([x-.869,quay,z+a],p(a),p(b),[x-.869,quay,z+b],0x7e9c81,stone);
            Q(p(a),p(a,0,-.077),p(b,0,-.077),p(b),0x806a51,stone);
            Q(p(a),p(a,.017),p(b,.017),p(b),bone);
            for(let j=0;j<3;j++){
               const u=a+j*.054+.016;
               Q(p(u,-.014,.003),p(u+.035,-.014,.003),p(u+.035,-.055,.003),p(u,-.055,.003),j===2?paper:0x947e67);
               tube(p(u,.054,-.071),p(u+.033,.054,-.071),.002,0xa9d4c9,4)
            }
         }
         B(x-.865,quay-.038,z,.013,.076,2.534,0x758768);
         for(let k of both)B(x-.688,quay-.038,z+1.264*k,.363,.076,.009,0x718571);
         B(x+.571,tide+.038,z,.594,.076,2.536,0x8e9694,stone);
         for(let s of both){
            B(x+.361+.072*s,quay+.007,z,.011,.014,2.509,navy,brushed);
            B(x+.761+.059*s,quay+.006,z,.005,.007,2.498,paper);
            for(let k=-5;k<=5;k++)B(x+.762,quay+.006,z+k*.214,.008,.007,.099,paper)
         }
         for(let k=-5;k<=5;k++){
            B(x+.271,quay-.028,z+k*.222,.021,.063,.072,0x273539);
            B(x+.283,quay+.003,z+k*.222+.063,.017,.007,.121,k%2?paper:melon)
         }
         if(port){
            boatshop45.add(m.parent,'feeder',x+.092,tide,z-.289,0,.414,.414,.414);
            shade(x+.092,tide+.002,z-.28,.55,1.269);
            for(let k=0;k<2;k++){
               const zc=z+(k?.589:-.847),col=k?0xc4583e:0xd99149;
               for(let s of both){
                  const a=zc+s*.103;
                  B(x+.367,quay+.039,a,.214,.051,.047,navy,brushed);
                  tube([x+.288,quay+.034,a],[x+.341,y+.683,a],.017,col,5);
                  tube([x+.434,quay+.034,a],[x+.356,y+.509,a],.016,col,5);
                  tube([x+.344,y+.668,a],[x-.219,y+.491,a],.005,navy,4);
                  tube([x+.344,y+.668,a],[x+.537,y+.487,a],.005,navy,4);
                  B(x+.158,y+.475,a,.824,.043,.03,col,brushed);
                  for(let j=0;j<2;j++)tube([x-.094+j*.139,y+.45,a],[x-.094+j*.139,y+.249,a],.003,navy,4)
               }
               B(x+.348,y+.681,zc,.037,.023,.242,col);
               B(x+.541,y+.447,zc,.107,.071,.254,bone);
               B(x+.176,y+.408,zc,.098,.111,.153,navy);
               B(x+.176,y+.454,zc,.112,.032,.176,paper);
               B(x-.025,y+.235,zc,.158,.036,.249,melon);
               for(let j=-4;j<5;j++)B(x+.423,quay+.145+j*.024,zc-.128,.022,.008,.057,bone)
            }
            for(let j=-5;j<=5;j++){
               const v=z+j*.21,c=[0x2d6162,0xcc6243,0x41596d,0xe2ab5f,0x9cb0b3][(j+5)%5];
               for(let r=0;r<(j%3===0?2:1);r++){
                  const u=quay+.046+r*.092;
                  B(x+.597,u,v,.093,.091,.186,c);
                  for(let s of both)B(x+.597,u+.044,v+s*.077,.099,.009,.011,bone)
               }
            }
            for(let j=-2;j<=1;j++){
               const v=z+(j+.55)*.263;
               B(x-.691,quay+.065,v,.244,.129,.239,0x996249,walnut);
               for(let s of both)B(x-.691+.073*s,quay+.152,v,.166,.037,.254,bone,stone,0,[0,0,-s*.371]);
               for(let k=-1;k<=1;k++)B(x-.565,quay+.073,v+k*.07,.014,.061,.048,0x35566d)
            }
         }else{
            // A leading line of sectored lights marks the centre of the fairway.
            for(let j=-5;j<=5;j++){
               const u=x-.095+.098*sin(j*.63);
               D(u,tide+.005,z+j*.207,.022,.011,sun,lit,8);
               if(j%2)for(let s of both){
                  const t=u+s*.228;
                  D(t,tide+.05,z+j*.207,.023,.099,s>0?coral:0x388065,plain,7);
                  D(t,tide+.112,z+j*.207,.016,.027,sun,lit,7)
               }
            }
         }
         for(let j=0;j<11;j++){
            const u=-1.164+j*.231,X=x+(port&&(j===0||j>7)?-.645:port?-.793:-.633);
            if(port&&j>2&&j<8)continue;
            D(X,quay+.043,z+u,.011,.087,oak,walnut,5);
            oval(X,quay+.109,z+u,.052,.071,.057,j%2?0x527358:0x728c5d)
         }
         return
      }
      const high=name==='city',terminal=name==='canopy'||name==='terminal';
      B(x,y+.032,z,1.756,.064,2.575,0x548b9c);
      y+=.065;
      for(let s of both){
         B(x+s*.603,y+.043,z,.549,.086,2.564,0x9aa984,stone);
         if(!terminal)for(let j=-2;j<=2;j++){
            const v=z+j*.463;
            {
               const h=.114+(high?.161:.062)*(2+((j*3+s+7)%4));
               B(x+s*.599,y+.087+h*.5,v,.244,h,.261,s<0?bone:tin);
               for(let k=.093;k<h+.05;k+=.119)B(x+s*.599,y+.087+k,v,.265,.018,.286,paper);
               D(x+s*.383,y+.168,v,.048,.166,0x57857c,plain,7)
            }
         }
      }
      if(terminal){
         for(let j=-3;j<=3;j++){
            const v=z+j*.355,h=1.032+.147*cos(j*.885),p=[x-.531,y+h,v];
            for(let s of both){
               const q=[x+s*.43,y+.097,v],r=[x+s*.773,y+h+s*.148,v];
               tube(q,[x+s*.45,y+h+s*.09,v],.021,tin);
               tube(q,[x+s*.708,y+h+s*.143,v],.018,gold);
               tube([x,y+h,v],r,.026,navy)
            }
            B(x,y+h+.047,v,1.692,.039,.319,j%2&&name==='canopy'?ice:paper,j%2&&name==='canopy'?lowE:stone,0,[0,0,.187]);
            if(j<3)tube(p,[x-.531,y+1.032+.147*cos((j+1)*.885),v+.355],.017,navy)
         }
         B(x,y+.173,z,1.38,.105,2.48,bone,stone)
      }else{
         B(x,y+.155,z,1.17,.054,.212,bone,stone);
         for(let j of both)for(let s of both){
            tube([x+s*.235,y+.109,z+j*.089],[x+s*.235,y+.526,z+j*.089],.019,navy);
            for(let t of both)tube([x+s*.235,y+.512,z+j*.089],[x+s*.235+t*.237,y+.177,z+j*.089],.008,gold)
         }
      }
   }
   function reef(x,y,z){
      B(x,y+.033,z,1.726,.066,2.547,blue,stone);
      for(let k=0;k<8;k++){
         const pt=j=>{
            const t=j*TAU/28,r=(1-k*.101)*(.835+.087*sin(t*5)+.067*cos(t*3));
            return [x+r*sin(t)+.015*k,y+.127+k*.065,z+r*1.243*cos(t)-.056*k]
         };
         for(let j=0;j<28;j++){
            const p=pt(j),q=pt(j+1),down=([u,h,v])=>[u,h-.066,v],c=k<2?paper:k>5?oak:0x82a679;
            Q(p,q,down(q),down(p),k?0x8e795e:gold,walnut);
            Q(p,q,[x+.015*k,p[1],z-.056*k],[x+.015*k,p[1],z-.056*k],c,stone)
         }
      }
      for(let j=-2;j<3;j++){
         const v=z+.942+j*.031;
         B(x+j*.152,y+.18,v,.124,.228,.181,paper);
         B(x+j*.152,y+.301,v,.143,.031,.213,coral)
      }
   }
   function radial(x,y,z,n,r=1){
      for(let j=0;j<n;j++){
         const a=TAU*j/n;
         tube([x,y,z],[x+.49*r*sin(a),y,z+.49*r*cos(a)],.015,navy);
         D(x+.49*r*sin(a),y,z+.49*r*cos(a),.094*r,.108*r,melon,bronze,9)
      }
   }
   function cabinet(x,z,kind){
      const deep=kind==='racks',cold=kind==='cold'||kind==='chill',kit=kind==='kit',w=deep?1.13:.92;
      covers(x-.101,z,w+.269,2.71,2.316);
      if(dry)return;
      B(x,.071,z,w,.142,2.552,navy,brushed);
      B(x+.022,1.166,z,w-.044,2.141,2.645,deep?navy:cold?steel:oak,cold||deep?brushed:walnut);
      B(x,2.247,z,w+.046,.098,2.697,bone,stone);
      const u=x-w/2;
      for(let j=-1;j<=1;j++){
         const v=z+j*.872;
         if(cold||deep){
            B(u,1.097,v,.049,1.847,.781,navy,brushed);
            for(let k=0;k<(deep?12:4);k++){
               const yy=.297+(deep?.128:.384)*k;
               B(u-.039,yy,v,.079,.102,.686,deep?tin:ice,brushed);
               if(deep){
                  for(let n=-4;n<=4;n++)B(u-.081,yy,v+.068*n,.009,.024,.031,n<0?navy:n===k%4?coral:ice,n<0?plain:lit);
                  if(k%2)tube([u-.087,yy,v-.278],[u-.087,yy-.135,v-.127],.007,k%3?melon:blue)
               }else for(let n=-1;n<2;n++){
                  const Z=v+n*.184;
                  D(u-.067,yy+.151,Z,.067,.202,k%2?bone:0x8cc1c8,plain,8);
                  D(u-.067,yy+.271,Z,.042,.039,k%2?coral:navy,brushed,8)
               }
            }
            B(u-.151,1.04,v,.026,1.654,.712,0x8dbad4,lowE);
            B(u-.161,1.087,v+.349,.07,.616,.047,tin,brushed);
            B(u-.028,2.103,v,.067,.083,.342,ice,lit)
         }else if(kind==='locker'||kit){
            B(u,1.102,v,.055,1.893,.802,j?bone:a,brushed);
            B(u-.053,1.027,v-.27,.069,.247,.045,navy);
            for(let k=0;k<4;k++)B(u-.031,1.746+.049*k,v,.018,.019,.409,navy);
            if(kit&&j!==1){
               for(let s of both){
                  B(u-.1,1.298,v+.142*s,.139,.657,.238,coral,linen,.047);
                  B(u-.098,1.67,v+s*.107,.128,.177,.154,melon,linen,0,[s*.336,0,0])
               }
               for(let s of both)B(u-.174,1.244+s*.111,v,.024,.048,.529,navy,linen);
               tube([u-.092,1.791,v],[u-.09,1.903,v],.021,navy)
            }
         }else for(let k=0;k<8;k++){
            const Y=.315+k*.244;
            B(u-.034,Y,v,.086,.216,.832,k%2?0xa47c55:oak,walnut);
            B(u-.082,Y,v,.012,.104,.242,paper);
            B(u-.093,Y+.011,v,.014,.014,.169,navy);
            for(let s of both)B(u-.118,Y-.008,v+s*.24,.063,.028,.128,gold,bronze)
         }
      }
   }
   function display(kind,x,z,main=false){
      activeExhibit=main;
      if(['racks','locker','kit','files','cold','chill','drawer'].includes(kind)){cabinet(x,z,kind);return}
      if(kind==='shelf'){shelves(x,z);return}
      if(kind==='canvas'){print(x,z,false,1);return}
      if(kind==='supper'){supper(x,z);return}
      if(kind==='flags'){
         covers(x,z,.476,2.634,2.383);if(!dry)flagline(x,0,z);return
      }
      if(['telescope','optic','survey','binocular','scope','helm','wheel'].includes(kind)){
         const steer=kind==='wheel'||kind==='helm';
         covers(x,z,1.27,steer||kind==='survey'?2.18:1.31,steer?1.96:kind==='survey'?2.5:1.928);
         if(dry)return;
         if(steer)wheelhouse(x,0,z,kind==='wheel');else optic(x,0,z,kind);
         return
      }
      if(['treaty','agency','summit','round','contract','pairs','banquet','mapseat','chairs','notes','panel','mic','stage'].includes(kind)){
         assembly(kind,x,z);return
      }
      if(['easel','mosaic','tiles','wave','mobile','dryer'].includes(kind)){atelier(kind,x,z);return}
      const tall=['globe','dish','meteo','crane','power','radar','balloon','wind','sails','yacht','rosette','flywheel'].includes(kind);
      const craft=['paper','tools','palette','typecase','timber','bind','pigment','tea','cha','rolls','ropes','chart'].includes(kind);
      const lab=['plotter','rollers','calls','radio','grill','noodle','market','bottles','trays','light'].includes(kind);
      const W=craft?1.478:lab?1.598:1.863,L=2.758,Y=tall?.653:lab?.916:craft?.812:.759;
      const lift={radar:1.21,dish:1.82,globe:1.82,meteo:1.92,crane:1.68,power:2.03,balloon:2.09,wind:1.92,sails:1.773,yacht:1.773,rosette:.89,flywheel:1.346,
         calls:.41,radio:1.124,plotter:.643,rollers:.632,grill:.352,noodle:.619,market:.307,bottles:.897,trays:.213,light:.167,
         tea:.334,cha:.423,paper:.962,bind:.962,pigment:.664,palette:.642,typecase:.427,timber:.173,rolls:.194,tools:.173,ropes:.169,chart:.214,
         ferry:1.211,dock:1.211,berth:1.211,port:.729,channel:.313,terminal:1.489,canopy:1.489,city:1.293,models:.768,island:.708,stack:.693,
         ribs:.692,cutaway:.795,rail:.976,compass:.244,buoys:.807,markers:.807,sweet:.389}[kind];
      covers(x,z,W,L,Y);covers(x,z,W-.037,L-.046,Y+lift,'display',Y);
      if(dry)return;
      pedestal(x,z,W,L,Y,lab?2:craft?1:0);
      const p=(u,h,v)=>[x+u,Y+h,z+v],pillar=(u,v,r,t,c)=>D(x+u,Y+t/2,z+v,r,t,c,brushed,12);
      switch(kind){
      case 'yacht':case 'sails':case 'ferry':case 'berth':case 'dock':
         ship(x,z+.12,Y,kind==='yacht'||kind==='sails',kind==='dock'||kind==='berth');
         if(kind==='dock'||kind==='berth'){
            for(let s of both){
               B(x+s*.621,Y+.059,z,.39,.118,2.621,tin,stone);
               for(let j=-2;j<=2;j++){
                  const v=j*.491;
                  pillar(s*.614,v,.048,.219,melon);
                  B(x+s*.413,Y+.122,z+v,.048,.161,.221,navy);
                  if(Math.abs(j)===2)B(...p(s*.59,.119,v),.297,.007,.037,gold,bronze)
               }
            }
         }else if(kind==='sails'){
            for(let s of both)for(let j=0;j<3;j++)wheel(x+s*.572,Y+.014+j*.025,z-.748,.143,.013,gold,'y')
         }
         break;
      case 'city':case 'models':case 'port':case 'terminal':case 'canopy':case 'channel':city(x,Y,z,kind);break;
      case 'island':reef(x,Y,z);break;
      case 'crane':arm(x,Y,z);break;
      case 'cutaway':case 'ribs':ribs(x,Y,z,kind==='cutaway');break;
      case 'rail':case 'stack':
         for(let s of both)for(let j=-1;j<2;j++){
           B(...p(s*.401,.035,j*.757),.756,.07,.357,tin,brushed);
           cargo(x+s*.401,Y+.072,z+j*.757,col[2+j+s],.658);
           if(kind==='stack'&&s===1)cargo(x+.401,Y+.361,z+j*.757,col[5+j],.658)
         }
         if(kind==='rail'){
            for(let s of both){
               B(...p(s*.543,.457,0),.062,.914,.063,melon,brushed);
               B(...p(s*.61,.025,0),.045,.05,2.68,navy)
            }
            B(...p(0,.91,0),1.301,.08,.076,melon);
            for(let s of both)tube(p(s*.235,.485,0),p(s*.235,.891,0),.012,navy)
         }
         break;
      case 'radar':case 'compass':{
         const r=kind==='radar';
         pillar(0,0,.622,.171,navy);
         D(x,Y+.182,z,.591,.023,r?0x205957:paper,plain,32);
         for(let n=0;n<36;n++){
            const pt=t=>p(t*sin(n*PI/18),.203,t*cos(n*PI/18));
            tube(pt(n%3?.521:.488),pt(.574),.006,r?ice:navy,4)
         }
         for(let k of [1,2,3])wheel(x,Y+.199,z,.143*k,.005,gold,'y');
         pivot(p(0,.217,0),(g,t)=>g.rotation.y=t*(r?1.934:.345),()=>{
            if(r){
               tube(p(0,.217,0),p(.344,.217,-.444),.016,ice);
               const o=p(0,.215,0);
               Q(o,p(.344,.215,-.444),p(.487,.215,-.245),o,ice,lowE)
            }else tube(p(-.288,.217,.385),p(.344,.217,-.444),.021,coral)
         });
         if(r){
            for(let k=1;k<6;k++)D(x+.393*sin(k*32),Y+.213,z+.346*cos(k*5),.022,.019,ice,lit,6);
            pillar(0,-1,.082,1.126,tin);B(...p(0,1.124,-1),1.627,.13,.183,paper);
         }else for(let s of both)tube(p(-.563,.058,s*.876),p(.488,.058,s*1.111),.038,oak);
         break
      }
      case 'globe':
         pillar(0,0,.247,.154,navy);pillar(0,0,.049,.471,gold);
         pivot(p(0,1.046,0),(g,t)=>g.rotation.y=t*.372,()=>{
         oval(x,Y+1.046,z,.655,.655,.655,0x2e8199);
         for(let s of both)wheel(x,Y+1.046+s*.311,z,.581,.009,gold,'y');
         wheel(x,Y+1.046,z,.736,.024,gold);wheel(x,Y+1.046,z,.661,.013,bone,'z');
         // Enamel relief fitted to the chart globe. The coastal outline is
         // cut into the sphere in latitude bands instead of a pile of beads.
         const pp=(lon,lat,r=.667)=>p(r*cos(lat)*cos(lon),1.046+r*sin(lat),r*cos(lat)*sin(lon));
         for(const [lon,lat,w,h,tilt] of [[.02,.56,.94,.386,-.43],[.82,.194,.242,.353,.201],[.371,-.343,.333,.431,-.59],
             [1.919,-.582,.361,.232,.18],[2.713,.683,.582,.332,.52],[3.117,.319,.354,.327,-.4],[3.431,-.274,.386,.603,-.327],
             [4.185,.934,.221,.269,.116],[5.41,.731,.492,.279,.214],[5.958,.076,.346,.399,.212]]){
            const coord=(j,k)=>{
               const q=k*.167,r=w*(.917+.109*cos(k*2.645+lon)+.061*sin(k*.962))*sqrt(max(0,1-q*q));
               return pp(lon+tilt*q*h+r*j*.1667,lat+h*q)
            };
            for(let k=-6;k<6;k++)for(let j=-6;j<6;j++)
               Q(coord(j,k),coord(j,k+1),coord(j+1,k+1),coord(j+1,k),k===5?0xdce0ca:0x97b477)
         }
         });
         break;
      case 'dish':{
         pillar(0,0,.413,.08,navy);pillar(0,0,.061,.677,tin);
         pivot(p(0,.771,0),(g,t)=>g.rotation.y=1.09*sin(t*.591),()=>{
         const ring=(k,r)=>p((r*r-.476)*.742+.433*r*cos(k*.314159),.976+.903*r*cos(k*.314159)-.352*(r*r-.476),r*sin(k*.314159));
         for(let j=0;j<20;j++)for(let k=0;k<4;k++){
            const a=k*.189,b=a+.189,P=[ring(j,a),ring(j+1,a),ring(j+1,b),ring(j,b)];
            Q(...P,paper);
            if(k===3&&j%5===0)tube(P[0],p(-.645,1.253,0),.013,navy)
         }
         oval(...p(-.645,1.253,0),.091,.091,.091,gold)
         });
         break
      }
      case 'power':
         for(let j of both){
            const v=j*.614;
            pillar(0,v,.216,.095,navy);pillar(0,v,.038,1.437,bone);
            pivot(p(0,1.43,v),(g,t)=>g.rotation.x=t*(2.116+j*.324),()=>{
            for(let k=0;k<3;k++){
               const a=k*TAU/3+j*.8;
               tube(p(0,1.43,v),p(0,1.43+.523*cos(a),v+.523*sin(a)),.034,paper,8)
            }
            });
            B(...p(-.522,.179,v),.532,.04,.919,blue,brushed,0,[0,0,.28]);
            for(let k=-3;k<=3;k++)B(...p(-.522,.203,v+k*.127),.532,.011,.009,ice,brushed,0,[0,0,.28])
         }break;
      case 'meteo':case 'wind':case 'balloon':
         if(kind==='balloon'){
            pivot(p(0,.466,0),(g,t)=>g.rotation.x=.112*sin(t*1.372),()=>{
            oval(...p(0,1.499,0),.453,.572,.453,paper,linen);
            for(let k of both)tube(p(0,1.041,k*.143),p(0,.466,k*.11),.009,navy);
            });
            B(...p(0,.316,0),.368,.331,.309,coral);pillar(0,0,.083,.181,navy)
         }else{
            pillar(0,0,.313,.107,navy);pillar(0,0,.038,1.821,tin);pivot(p(0,1.812,0),(g,t)=>g.rotation.y=t*2.73,()=>radial(x,Y+1.812,z,3));
            for(let k=0;k<8;k++)D(x,Y+.459+k*.057,z,.25,.023,bone,brushed,12);
            for(let k=0;k<5;k++)tube(p(0,1.364-k*.04,.201+k*.205),p(0,1.324-k*.04,.406+k*.205),.172-.021*k,k%2?paper:coral,12);
            tube(p(0,1.352,0),p(0,1.352,.257),.022,navy)
         }break;
      case 'bottles':case 'rosette':
         pillar(0,0,.586,.127,navy);pillar(0,0,.103,.856,melon);
         for(let k=0;k<10;k++){
            const u=.399*cos(k*TAU/10),v=.399*sin(k*TAU/10);
            pillar(u,v,.09,.741,k%2?a:ice);pillar(u,v,.047,.84,tin);
            for(let j of [.19,.661])D(x+u,Y+j,z+v,.098,.058,gold,brushed,10)
         }
         wheel(x,Y+.783,z,.555,.023,tin,'y');
         for(let k of both)tube(p(k*.551,.074,0),p(k*.551,.789,0),.024,tin);
         break;
      case 'markers':case 'buoys':
         pad(x,Y,z,1.738,2.594,.082,.133,0x365f67,bronze);
         pad(x,Y+.079,z,1.686,2.547,.009,.126,0x4e9294,plain);
         for(let j=-1;j<2;j++){
            const u=.471*(j?1:-1),v=j*.798,f=j?(j===1?0xc35137:0xd26433):0x2b7960;
            const x0=x+u,z0=z+v,h=Y+.088;
            shade(x0,h+.002,z0,.795,.793);
            spin(m,x0,h,z0,[[.179,0],[.204,.045],[.197,.111],[.138,.152],[0,.152]],f,brushed,19);
            D(x0,h+.038,z0,.208,.019,navy,brushed,18);
            D(x0,h+.094,z0,.203,.031,paper,plain,18);
            D(x0,h+.163,z0,.13,.026,f,brushed,16);
            for(let k=0;k<4;k++){
               const xa=sin(k*PI/2),za=cos(k*PI/2),xb=za,zb=-xa;
               const post=(h,q,dx=xa,dz=za)=>[x0+dx*q,Y+h,z0+dz*q];
               tube(post(.254,.104),post(.579,.066),.011,f,6);
               tube(post(.27,.104),post(.536,.066,xb,zb),.006,f,4);
               tube(post(.478,.074),post(.478,.074,xb,zb),.009,f,5)
            }
            D(x0,Y+.577,z0,.101,.033,f,brushed,14);
            D(x0,Y+.637,z0,.057,.093,0xffce79,lit,12);
            D(x0,Y+.699,z0,.065,.037,navy,bronze,13);
            if(j<0)spin(m,x0,Y+.713,z0,[[.053,0],[0,.087]],f,brushed,11);
            else D(x0,Y+.749,z0,.047,.069,f,brushed,10);
            for(let k=0;k<20;k++){
               const r=.297,pt=t=>[x0+r*cos(t*PI/10),Y+.091,z0+r*sin(t*PI/10)];
               if(k%4)tube(pt(k),pt(k+1),.003,0xbde1d8,4)
            }
         }
         for(let j=-6;j<=6;j++)B(...p(.04*sin(j*.337),.092,j*.184),.013,.008,.106,bone,linen);
         break;
      case 'radio':case 'calls':radioGear(x,Y,z,kind==='calls');break;
      case 'tea':case 'cha':
         teaSet(x,Y,z);
         for(let k of both){
            plate(x,z+k*.878,Y,k+2);
            if(kind==='cha')spin(m,x+.441,Y,z+k*.919,[[.104,0],[.143,.087],[.109,.301],[.067,.362],[0,.383]],a,plain,12)
         }break;
      case 'grill':case 'noodle':case 'market':case 'trays':case 'sweet':
         food(x,Y,z,kind);break;
      default:studio(x,Y,z,kind)
      }
   }
   function food(x,y,z,kind){
      if(kind==='grill'){
         B(x,y+.073,z,1.111,.146,1.515,navy,brushed);
         for(let k=-8;k<=8;k++)B(x,y+.155,z+k*.086,1.074,.019,.021,tin,brushed);
         for(let k=-2;k<3;k++){
            const v=z+k*.237;
            tube([x-.436,y+.209,v],[x+.453,y+.209,v],.014,oak);
            for(let j=-1;j<2;j++)B(x+j*.188,y+.225,v,.157,.119,.132,j?melon:0x82a36c,plain,0,[0,.15,j*.243])
         }
         for(let s of both)plate(x,z+s*1.029,y,s);
         return
      }
      for(let j=-1;j<2;j++){
         const v=z+j*.864;
         if(kind==='noodle'){
            D(x,y+.159,v,.321,.318,tin,brushed,14);
            D(x,y+.321,v,.276,.014,0xd3a368,plain,14);wheel(x,y+.331,v,.303,.023,paper,'y');
            tube([x-.143,y+.289,v],[x-.351,y+.563,v+.03],.021,navy)
         }else if(kind==='market'){
            B(x,y+.049,v,.984,.098,.765,tin,brushed);B(x,y+.111,v,.911,.034,.721,ice);
            for(let s of both){
               const Z=v+s*.146;
               oval(x,y+.182,Z,.248,.063,.094,s>0?steelBlue:coral);
               Q([x+.174,y+.186,Z],[x+.343,y+.186,Z+.105],[x+.343,y+.186,Z-.105],[x+.174,y+.186,Z],tin);
               D(x-.179,y+.234,Z,.013,.019,navy,plain,6)
            }
         }else if(kind==='sweet'){
            D(x,y+.055,v,.342,.11,bone,plain,14);
            for(let k=-1;k<=1;k++){
               D(x+k*.185,y+.194,v,.081,.168,k?melon:paper,plain,10);
               oval(x+k*.185,y+.304,v,.039,.039,.038,coral)
            }
         }else{
            B(x,y+.023,v,1.03,.046,.682,oak,walnut);
            for(let s of both)plate(x+s*.234,v,y+.046,j+s+3)
         }
      }
   }
   const trim45=0x42626b,shadow45=0x483326;
   // Printed plans are drawn straight on the real desk / cabinet surfaces,
   // not added to the HUD. The route playback displays remain independent.
   function plate45(c,kind){
      const label=HarborStudio103.ink,cream='#fbf0d7',deep='#153e49',coral='#cc6247',aqua='#78beb4',yellow='#e8b166';
      const panel=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
      const line=(x,y,u,v,f,w=2)=>{
         c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
      };
      const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
      const hull=kind==='port'||kind==='sails'||kind==='yacht'||kind==='berth'||kind==='dock';
      panel(10,64,556,238,'#f4ecd5');
      if(kind==='flags'||kind==='summit'){
         label(c,'同传接收机  /  AUDIO',27,103,24,deep,510,600);
         for(let r=0;r<3;r++){
            const y=138+r*55;
            label(c,'0'+(r+1),25,y+9,19,coral,49,600);
            label(c,['会场原音','中文声道','英文声道'][r],68,y+9,21,deep,99,500);
            for(let j=0;j<64;j++){
               const h=2+(1+sin(.64*j+r))*4*hash(j,r)*2;
               panel(181+j*5,y-h,3,2*h,j>50?coral:deep)
            }
            dot(531,y,9,r===0?coral:aqua)
         }
         return
      }
      if(hull){
         const sail=kind==='sails'||kind==='yacht';
         label(c,sail?'拂晓号    /    帆装图':'渡岬号    /    总布置图',28,99,24,deep,377,600);
         label(c,sail?'SLOOP':'FEEDER',414,96,16,coral,120,600);
         const mid=sail?227:201;
         for(let j=0;j<8;j++)line(32,116+j*21,545,116+j*21,'#dfd8c5',1);
         c.fillStyle=deep;c.beginPath();c.moveTo(52,mid-8);c.lineTo(517,mid);
         c.lineTo(495,mid+27);c.lineTo(94,mid+27);c.closePath();c.fill();
         line(46,mid+19,533,mid+19,aqua,4);
         if(sail){
            line(247,117,247,mid,deep,5);line(64,mid-11,247,117,coral,3);
            line(249,118,467,mid,deep,2);
            for(let j=0;j<5;j++)line(257,137+14*j,291+j*31,137+14*j,yellow,10);
            for(let j=0;j<5;j++)line(229,136+15*j,219-j*30,136+15*j,coral,9)
         }else{
            for(let i=0;i<6;i++)for(let j=0;j<2;j++)panel(118+44*i,mid-26-j*21,41,19,[aqua,coral,yellow][(i+j)%3]);
            panel(401,mid-49,70,49,deep);panel(386,mid-67,88,17,coral);
            line(422,mid-67,422,mid-85,deep,4)
         }
         label(c,sail?'01 主帆          02 支索          03 舵叶':'01 首缆          02 舱面货柜          03 驾驶台',41,286,17,deep,487);
         return
      }
      if(dining){
         label(c,['当季鲜货','现烤一席','茶点小宴'][i],27,108,25,deep,230,600);
         for(let r=0;r<3;r++){
            panel(28,127+r*53,510,1,'#c7ac7c');
            label(c,['鲜鱼','莓果','牛奶','果汁','海味套餐','清水','咖啡','果味蛋糕','热茶'][3*i+r],38,158+r*53,23,deep,296);
            label(c,['渔港直送','当日果园','低温鲜奶','鲜果现榨','主厨出品','冷藏饮用','深烘拼配','每日烘烤','瓷盏慢饮'][3*i+r],318,158+r*53,18,coral,212)
         }
         return
      }
      panel(23,81,313,201,deep);
      for(let j=0;j<14;j++)line(32+j*22,89,32+j*22,276,'#2e5961',1);
      for(let j=0;j<9;j++)line(30,95+j*22,330,95+j*22,'#2e5961',1);
      for(let j=0;j<4;j++){
         const x=47+j*72,y=124+.001*j;
         panel(x,y,56,121,'#709995');panel(x+3,y+4,50,113,deep);
         if(j%2)line(x+3,241,x+52,128,yellow,3);
         for(let t=0;t<4;t++)line(x+4,y+17+t*23,x+52,y+17+t*23,cream,2)
      }
      line(37,118,326,118,cream,5);line(37,252,326,252,cream,5);
      label(c,'滨海会展   /   东馆',356,114,20,deep,193,600);
      for(let r=0;r<3;r++){
         panel(357,146+r*47,25,22,[aqua,coral,yellow][r]);label(c,['遮阳挑檐','立面样板','门廊收口'][r],394,166+r*47,20,deep,147)
      }
   }

   // Letterpress case. The sorts sit in a timber matrix, with a pulled
   // proof, brayer, folded paper and reglets sharing the other half.
   function case45(x,y,z){
      const u=x+.008,v=z-.468;
      pad(x,y,z,1.287,2.465,.092,.078,0x65412e,walnut);
      pad(x,y+.092,z,1.243,2.412,.026,.044,0xb28154,walnut);
      B(u,y+.149,v,1.131,.069,1.351,shadow45,walnut);
      const w=.167,d=.16;
      for(let s of both){
         B(u+s*.54,y+.185,v,.036,.149,1.364,wood,walnut);
         B(u,y+.185,v+s*.652,1.096,.135,.033,wood,walnut);
         for(let a of both)D(u+s*.538,y+.266,v+a*.612,.01,.016,gold,bronze,8)
      }
      for(let k=-2;k<=2;k++)B(u+k*w,y+.201,v,.009,.067,1.274,0xc1a181,walnut);
      for(let j=-3;j<=3;j++)B(u,y+.201,v+j*d,1.012,.067,.009,0xc1a181,walnut);
      const letters='岛海潮风帆港湾花日出落月灯塔星空渔船墨纸铅印版线装帧回浪听见沙雨山川光与影晴夏夜泊行记旅途南岸';
      const tex=R8.canvasTexture(432,576,(c,W,H)=>{
         const txt=HarborStudio103.ink;
         c.clearRect(0,0,W,H);c.textAlign='center';
         for(let k=0;k<6;k++)for(let j=0;j<8;j++){
            c.fillStyle=(k+j)%3===0?'#35535b':'#2c363c';c.fillRect(k*72+5,j*72+5,62,62);
            txt(c,letters[(6*j+k+i*7)%letters.length],k*72+36,j*72+54,43,'#dfc093',58,600)
         }
      },'潮版 · 字范');
      for(let k=0;k<6;k++)for(let j=0;j<8;j++){
         const X=u+(k-2.5)*w,Z=v+(j-3.5)*d;
         B(X,y+.226,Z,.14,.091,.137,0x594c42,brushed);
         B(X,y+.274,Z,.145,.008,.142,0xaa9573,bronze)
      }
      R8.printOn(m.parent,tex,u,y+.279,v,w*6,d*8,0,true,-PI/2);
      const center=z+.702;
      for(let k=0;k<5;k++)B(x,y+.131+.018*k,center,1.048,.018,.726,k%2?0xd6c29d:paper,linen,0,[0,(k-2)*.008,0]);
      const sheet=R8.canvasTexture(520,328,(c,W,H)=>{
         c.fillStyle='#f7edd0';c.fillRect(0,0,W,H);const txt=HarborStudio103.ink;
         txt(c,'潮 版 工 房',35,65,41,'#8a482d',427,600);txt(c,'双莓岛     /     港口装帧样张',37,99,21,'#365454',408);
         for(let t=0;t<7;t++){
            c.beginPath();c.strokeStyle=t===2?'#c56543':'#2e6976';c.lineWidth=t===2?10:6;
            for(let j=0;j<=50;j++)c.lineTo(34+j*8.88,142+t*23+sin(j*.254+t*.617)*9);
            c.stroke()
         }
      },'潮版 · 试印');
      R8.printOn(m.parent,sheet,x,y+.214,center,.979,.632,PI,false,-PI/2);
      tube([x+.017,y+.267,center+.106],[x+.346,y+.267,center+.106],.055,0x3a4641,12);
      for(let s of both){
         const u=x+.181+s*.182;
         tube([u,y+.272,center+.117],[u,y+.288,center-.043],.011,gold,6);
         tube([u,y+.288,center-.043],[x+.182,y+.294,center-.094],.011,gold,6)
      }
      tube([x+.182,y+.294,center-.073],[x+.182,y+.317,center-.267],.029,oak,8)
   }

   function listening45(x,v){
      const w=.639,d=2.792;
      covers(x,v,w,d,.915);
      solid(x,v,.372,d,.915,2.512,'display');
      if(dry)return;
      pad(x,.067,v,w-.1,d-.111,.808,.081,trim45,walnut);
      pad(x,0,v,w-.163,d-.189,.079,.099,shadow45,brushed);
      pad(x,.839,v,w,d,.077,.063,bone,stone);
      for(let s of both){
         B(x+.275,.439,v+s*.648,.018,.621,1.214,0x81573b,walnut);
         B(x+.294,.675,v+s*.648,.026,.033,.196,gold,bronze)
      }
      B(x-.182,1.912,v,.113,1.328,2.491,navy,walnut);
      B(x-.112,1.912,v,.037,1.231,2.428,gold,bronze);
      for(let s of both)B(x-.279,1.924,v+s*.831,.141,1.218,.136,shadow45,walnut);
      const card=R8.canvasTexture(576,312,(c,w,h)=>{
         c.fillStyle='#183f4a';c.fillRect(0,0,w,h);HarborStudio103.ink(c,'国际会议厅    /    监听席',24,42,28,'#f5e8be',522,600);
         plate45(c,'flags')
      },'同传 · 监听席');
      R8.printOn(m.parent,card,x-.091,1.912,v,2.341,1.179,PI*.5,false);
      for(let j=-1;j<=1;j++){
         const z=v+j*.737;
         pad(x+.042,.917,z,.383,.544,.047,.026,navy,brushed);
         D(x-.041,1.169,z,.019,.413,tin,brushed,9);
         tube([x-.061,1.358,z],[x+.137,1.358,z],.021,gold);
         const arc=Array.from({length:15},(_,k)=>[x+.046,1.206+.151*sin(k*PI/14),z+.145*cos(k*PI/14)]);
         m.pipe(arc,.019,j===-1?0xbe7646:navy,linen,7,14);
         for(let s of both){
            tube([x+.046,1.167,z+s*.105],[x+.046,1.167,z+s*.153],.084,0x172533,10);
            tube([x+.046,1.167,z+s*.136],[x+.046,1.167,z+s*.166],.071,j===1?gold:steelBlue,12)
         }
         D(x+.184,.976,z-.161,.028,.026,coral,lit,9);
         for(let k=0;k<3;k++)B(x+.177,.976,z+.116*k-.066,.046,.022,.073,k===j+1?melon:bone)
      }
   }

   function commission45(x,z,y){
      // Felt-covered sample board, brass edging and elevation print; the
      // bolts and clips hold the drawings just clear of the textile.
      const tex=R8.canvasTexture(512,304,(c,w,h)=>{
         c.fillStyle='#f5ead4';c.fillRect(0,0,w,h);
         c.save();c.scale(.91,.948);
         HarborStudio103.ink(c,'东馆    /    沿海立面',31,45,30,'#20424b',420,600);
         plate45(c,'contract');c.restore()
      },'滨海设计 · 立面样板');
      pad(x,y,z,.888,.779,.026,.025,navy,linen);
      B(x,y+.033,z,.852,.017,.743,0xc9aa7e,walnut);
      R8.printOn(m.parent,tex,x-.138,y+.043,z,.473,.682,PI/2,false,-PI/2);
      for(let j=-1;j<=1;j++){
         const u=x+.26,v=z+j*.22;
         B(u,y+.067,v,.239,.049,.182,j===0?0x508c8a:j<0?0xbd6b44:0xd5c19b,j===1?walnut:j===0?bronze:stone);
         B(u+.084,y+.095,v,.025,.009,.167,gold,bronze);
         B(x-.364,y+.052,v,.027,.018,.054,gold,bronze)
      }
      for(let s of both){
         const u=x+s*1.164;
         D(u,y+.019,z,.132,.033,0xa98c62,walnut,14);
         spin(m,u,y+.034,z,[[.053,0],[.063,.009],[.074,.112],[.063,.116],[.061,.102]],bone,plain,14);
         D(u,y+.136,z,.063,.002,0x914f36,plain,15);
         wheel(u-.078,y+.102,z,.035,.008,bone,'z')
      }
   }
   function studio(x,y,z,kind){
      switch(kind){
      case 'pigment':case 'palette':
        palette(x,z+.477,y);
        for(let k=-2;k<3;k++)for(let j=0;j<3;j++){
           const u=x+k*.21,v=z-.552-.243*j;
           D(u,y+.104,v,.084,.208,col[(k+3+j)%8],plain,8);
           D(u,y+.226,v,.089,.036,tin,brushed,8)
        }break;
      case 'paper':case 'bind':{
        // In the binding room the stubs of the signatures are sewn to
        // pairs of linen tapes. Each thread runs from a key to a top hook.
        const v=z-.576,base=y+.144;
        pad(x,y,v,1.061,1.146,.105,.074,0x66452e,walnut);
        pad(x,y+.103,v,1.049,1.138,.041,.058,0xba8d58,walnut);
        for(let s of both){
           const u=v+s*.472;
           D(x+.193,base+.346,u,.022,.696,gold,bronze,12);
           D(x+.193,base+.022,u,.089,.044,navy,brushed,10);
           for(let j=0;j<6;j++)D(x+.193,base+.503+j*.024,u,.029,.009,0x967044,bronze,8);
           spin(m,x+.193,base+.735,u,[[.04,0],[.061,.018],[.052,.046],[.025,.069],[0,.07]],gold,bronze,10);
           B(x-.288,base+.021,u,.237,.041,.049,gold,bronze)
        }
        pad(x+.193,base+.651,v,.138,1.152,.089,.043,0x4d3626,walnut);
        B(x+.126,base+.714,v,.011,.015,1.066,gold,bronze);
        const pages=kind==='paper'?5:8;
        for(let j=0;j<pages;j++){
           const H=base+j*.024;
           B(x-.096,H+.012,v,.533,.023,.711,j%2?bone:paper,plain);
           tube([x-.351,H+.013,v-.359],[x-.351,H+.013,v+.359],.013,j%2?0xcfb18b:bone,7);
           B(x-.091,H+.008,v+.358,.512,.003,.004,0x957957)
        }
        for(let j=-2;j<=2;j++){
           const u=v+j*.141,L=base+pages*.024;
           B(x+.193,base+.688,u,.161,.112,.038,gold,bronze);
           D(x+.193,base+.616,u,.016,.084,gold,bronze,7);
           wheel(x+.193,base+.581,u,.022,.006,navy,'z');
           B(x-.412,base+.018,u,.084,.036,.041,gold,bronze);
           for(let s of both){
              m.pipe([[x-.408,base+.009,u+.009*s],[x-.377,L-.003,u+.013*s],[x-.342,L+.011,u+.013*s],
                    [x+.154,L+.011,u+.013*s],[x+.192,L+.027,u+.012*s],[x+.193,base+.576,u+.007*s]],.0053,j===-2||j===2?0xc76542:0xe3c68e,linen,5,12)
           }
        }
        // Cloth spines, inset page blocks, foil title, open brass shears.
        const guide=['潮版手记','沿岸海报','春潮版画'][i%3],cx=x+.068,cz=z+.614;
        const ht=.091;
        for(let j=0;j<3;j++){
           const t=y+j*ht,u=cx+.018*(j-1),v=cz+.016*j,c=[0x284f58,0xb25c41,0x42665d][j];
           for(let q of [t+.006,t+ht-.006])B(u,q,v,.726,.012,.822,c,linen);
           B(u+.018,t+.045,v,.661,.069,.793,0xefe3c6,plain);
           tube([u-.334,t+.046,v-.409],[u-.334,t+.046,v+.409],.046,c,9);
           for(let k of both){
              tube([u-.334,t+.046,v-.007+k*.318],[u-.334,t+.046,v+.008+k*.318],.048,gold,9);
              B(u-.38,t+.045,v+k*.138,.006,.036,.052,gold,bronze)
           }
           B(u+.096,t+.037,v+.433,.049,.003,.089,c,linen)
        }
        const title=R8.canvasTexture(360,308,(c,W,H)=>{
           const text=HarborStudio103.ink;
           c.fillStyle='#224e4d';c.fillRect(0,0,W,H);
           c.strokeStyle='#c99a64';c.lineWidth=3;c.strokeRect(8,8,W-16,H-16);
           text(c,guide,38,70,46,'#ffdda8',287,600);text(c,'双 莓 岛     /     海 风 录',40,114,23,'#f9d9a6',280);
           for(let w=0;w<7;w++){
              c.beginPath();c.strokeStyle=w%2?'#a1bfac':'#f0bb78';
              for(let k=0;k<44;k++)c.lineTo(41+k*6.5,158+w*15+14*sin(k*.182+.271*w));
              c.stroke()
           }
        },'潮版 · 书衣');
        R8.printOn(m.parent,title,cx+.081,y+.275,cz+.032,.713,.542,-PI/2,false,-PI/2);
        const r=y+.016;
        for(let s of both){
           wheel(x-.476+s*.054,r,z+.412,.051,.009,gold,'y');
           tube([x-.476+s*.033,r,z+.448],[x-.476-s*.039,r,z+.73],.011,tin,7)
        }
        D(x-.476,r+.011,z+.583,.017,.019,gold,bronze,8)
        break
      }
      case 'typecase':case45(x,y,z);break;
      case 'tools':case 'timber':case 'ropes':case 'rolls':
        for(let k=-2;k<3;k++){
           const X=x+k*.217;
           if(kind==='ropes'){
             for(let j=0;j<3;j++)wheel(X,y+.021+j*.041,z+k*.408,.156,.022,j%2?gold:oak,'y')
           }else{
             tube([X,y+.093,z-.766],[X,y+.093,z+.791],kind==='rolls'?.091:.051,kind==='rolls'?paper:k%2?oak:tin,9);
             tube([X,y+.093,z+.761],[X,y+.093,z+1.054],.074,col[k+3],9)
           }
        }break;
      case 'flywheel':
        printer(x,z,y);
        wheel(x-.57,y+.686,z,.575,.049,navy);
        for(let k=0;k<7;k++)tube([x-.571,y+.686,z],[x-.571,y+.686+.558*cos(k*TAU/7),z+.558*sin(k*TAU/7)],.019,gold);
        tube([x-.71,y+.681,z],[x+.321,y+.681,z],.056,tin);
        tube([x-.757,y+1.113,z+.29],[x-.568,y+1.113,z+.29],.038,oak);break;
      case 'rollers':case 'plotter':
        B(x,y+.038,z,.97,.076,2.249,paper);
        for(let j of both)B(x,y+.309,z+j*1.019,1.016,.592,.08,tin,brushed);
        for(let j=-1;j<=1;j++)tube([x+j*.262,y+.32,z-.966],[x+j*.262,y+.32,z+.969],.119,kind==='rollers'?col[j+2]:navy,12);
        if(kind==='plotter'){
           B(x,y+.555,z,.718,.086,2.219,bone);
           B(x-.401,y+.545,z+.685,.144,.072,.316,blue);
           B(x-.474,y+.548,z+.685,.014,.036,.123,ice,lit);
           plot(x-.49,y+.077,z,.385,1.811,1)
        }
        break;
      case 'chart':case 'light':
        B(x,y+.031,z,1.307,.062,2.395,paper,kind==='light'?lit:stone);
        plot(x,y+.063,z,2.321,1.23,0,PI/2);
        if(kind==='light'){
           B(x,y+.124,z,1.243,.022,2.349,ice,lowE);
           for(let s of both)B(x+s*.62,y+.109,z,.049,.082,2.435,gold,bronze)
        }
        tube([x-.531,y+.154,z+.633],[x+.319,y+.154,z+.122],.021,gold);break;
      default:throw new Error('Unknown south wharf fixture '+kind)
      }
   }
   function atelier(kind,x,z){
      if(kind==='wave'||kind==='mobile'){
         const mobile=kind==='mobile';
         covers(x,z,1.824,2.786,mobile?H:2.736);
         if(dry)return;
         pad(x,0,z,1.812,2.783,.162,.177,navy);
         if(mobile)B(x,H-.103,z,.128,.206,2.688,gold,bronze);
         for(let j=-6;j<7;j++){
            const v=z+j*.193,Y=1.566+.684*sin(j*.467);
            if(mobile){
               tube([x,H-.132,v],[x,Y,v],.008,gold);
               B(x,Y,v,1.271,.098,.117,j%3?ice:coral,brushed,0,[0,j*.048,.221*cos(j*.616)])
            }else{
               const X=x+.444*cos(j*.51);
               const pt=(k,s)=>[X+s*.206+.253*sin(k*.61+j*.4),.152+k*(Y+.29)*.125,v];
               for(let n=0;n<8;n++){
                  const q=[pt(n,-1),pt(n,1),pt(n+1,1),pt(n+1,-1)];
                  Q(...q,j%3?ice:gold,j%3?lowE:bronze);
                  for(let s of both)tube(pt(n,s),pt(n+1,s),.012,j%3?navy:gold,5)
               }
            }
         }return
      }
      covers(x,z,1.387,2.759,2.65);
      if(dry)return;
      if(kind==='dryer'){
        for(let k of both)B(x,1.225,z+k*1.201,.101,2.45,.09,navy);
        for(let j=0;j<6;j++){
           const y=.539+j*.351;
           B(x,y,z,1.207,.028,2.48,tin,brushed);
           for(let s of both){
              B(x,y+.026,z+s*.581,.92,.019,.889,paper);
              D(x,y+.043,z+s*.581,.221,.013,col[j+1],plain,12);
              B(x,y+.048,z+s*.642,.067,.018,.722,s<0?coral:navy,plain,0,[0,j*.311,0])
           }
        }return
      }
      for(let k of both){
         tube([x-.39,0,z+k*.917],[x+.006,2.547,z+k*.749],.046,oak);
         tube([x+.547,0,z+k*.917],[x+.006,2.547,z+k*.749],.046,oak)
      }
      B(x-.133,1.538,z,.109,1.678,2.307,oak,walnut);
      B(x-.208,1.538,z,.057,1.591,2.223,bone,linen);
      B(x-.22,.682,z,.484,.089,2.526,oak,walnut);
      if(kind==='easel'){
         HarborStudio103.art(m.parent,x-.241,1.54,z,2.135,1.515,43+11*i,-PI/2);
         for(let k=-3;k<=3;k++)D(x-.336,.781,z+k*.197,.081,.103,col[k+3],plain,8)
      }else{
         // Two irregular glazed tesserae per cell. Curved bands of white
         // and indigo describe a breaking wave from the public aisle.
         for(let k=0;k<13;k++)for(let j=0;j<9;j++){
            const v=z-1.077+k*.164,t=.791+j*.164,X=x-.246-.023*hash(j,k),tone=j-4-2.26*sin(.467*k+1.2*i);
            const p=[X,t,v],q=[X,t+.154,v],r=[X,t+.154,v+.154],s=[X,t,v+.154];
            Q(p,s,r,r,tone<0?blue:tone<1?paper:ice);Q(p,r,q,q,tone<0?a:tone<1.5?gold:bone,brushed)
         }
      }
   }
   function contract45(x,z,len,depth,top){
      solid(x,z,len,depth,0,top);
      if(dry)return;
      for(let side of both){
         const u=x+side*(len*.5-.432);
         pad(u,.023,z,.461,depth-.214,.071,.19,0x664532,walnut);
         pad(u,.089,z,.399,depth-.251,.026,.19,gold,bronze);
         for(let j=-5;j<=5;j++){
            const v=z+j*.082;
            B(u-side*.071,.418,v,.215,.647,.059,j%3?0x8d5d3c:0xab7755,walnut,0,[0,0,.189*side])
         }
         shade(u,floorY+.028,z,1.34,1.799)
      }
      round(m,x,top-.101,z,len-.167,depth-.099,.052,.231,navy,walnut,4);
      round(m,x,top-.068,z,len-.04,depth-.033,.024,.229,gold,bronze,4);
      round(m,x,top-.049,z,len,depth,.049,.23,0x956847,walnut,5)
   }
   function assembly(kind,x,z){
      const dining=kind==='banquet'||kind==='pairs',circular=dining||kind==='round',podium=kind==='stage'||kind==='panel',meeting=kind==='summit'||kind==='mic';
      if(kind==='chairs'){
         for(let j of both)for(let k=-1;k<2;k++)seat(x+k*.868,z+j*.606,1,k===0?ice:a);
         return
      }
      const W=circular?1.849:podium?2.279:meeting?3.79:3.231,L=circular?W:1.264,y=podium?1.037:.793;
      if(circular){
        D(x,.069,z,.527,.138,navy,bronze,14);
        D(x,.431,z,.156,.703,oak,walnut,12);
        D(x,y-.053,z,W/2,.106,kind==='banquet'?bone:oak,kind==='banquet'?stone:walnut,24);
        covers(x,z,W,L,y)
      }else{
         if(['agency','contract','summit','round','treaty'].includes(kind))contract45(x,z,W,L,y);else table(x,z,W,L,y);
         shade(x,floorY,z,W*1.39,L*1.86)
      }
      if(podium){
         for(let s of both)B(x+s*.92,.461,z-.106,.157,.91,.722,a,brushed);
         B(x,.543,z+.376,1.898,.885,.107,navy);
         if(!dry)tag(x,.574,z+.443,1.651,0,use,service);
         covers(x,z,W,L,1.572,'display',y)
      }else{
         const chairs=circular?1:meeting?3:2;
         for(let j of both)for(let k=0;k<chairs;k++){
            const X=x+(k-(chairs-1)/2)*(meeting?1.139:1.349),Z=z+j*(L/2+.349);
            seat(X,Z,j,k===1?0xb36247:a);
            if(dining){
               plate(X,z+j*.557,y,i+k);D(X+.288,y+.123,z+j*.524,.063,.237,ice,lowE,9)
            }else if(meeting){
               wheel(X,y+.041,z+j*.351,.119,.011,navy,'y');
               for(let k of both)D(X+k*.112,y+.049,z+j*.404,.043,.093,navy,brushed,8)
            }else if(!circular){
               B(X,y+.016,z+j*.345,.451,.032,.307,a,linen);
               B(X,y+.039,z+j*.345,.416,.017,.282,paper);
               B(X+.174,y+.055,z+j*.345,.015,.014,.226,gold,bronze)
            }
         }
         covers(x,z,W,L,1.292,'display',y)
      }
      if(dining){
         if(kind==='banquet'){
            D(x,y+.063,z,.399,.126,ice,lowE,22);
            plate(x,z,y+.126,1);
            for(let j of both){
               seat(x+1.267*j,z-.139,1,0x4d7977);
               plate(x+.642*j,z,y,i+1)
            }
         }else teaSet(x,y,z,2)
      }else if(podium||meeting||circular){
         for(let j of both){
            const X=x+j*(circular?.43:.641);
            B(X,y+.032,z,.27,.064,.111,navy);
            tube([X,y+.056,z],[X,y+.357,z-.041],.012,navy);
            tube([X,y+.357,z-.041],[X,y+.388,z+.113],.026,navy)
         }
      }else if(kind==='contract'){if(!dry)commission45(x,z,y)}
      else if(kind==='mapseat'){plot(x,y,z,1.162,.884)}
      else leaves(x,y,z,kind==='agency'||kind==='treaty')
   }
   function workstation(kind,x,z){
      if(kind==='desk'){office(x,z);return}
      const field=kind==='atlas',dispatch=kind==='pilot';
      const gap=field?1.086:dispatch?.753:.531,y=field?.822:dispatch?.771:1.026,offset=y-.794;
      const width=field?3.777:dispatch?3.237:2.454;
      covers(x,z,width,1.275,y);
      for(let j of both)covers(x+j*gap,z-.158,.809,.286,y+.679,'display',y);
      if(dry){
         touch(b,i,x,z+1.457,use+' · 操作双屏',()=>useDesk103(b,i,x,z),1.742,.671)
      }else{
         if(field){
            for(let s of both){
               B(x+s*1.438,y*.467,z,.754,y-.083,1.23,0x8d6544,walnut);
               for(let k=0;k<5;k++){
                  B(x+s*1.438,.134+k*.13,z+.616,.69,.114,.054,oak,walnut);
                  B(x+s*1.438,.136+k*.13,z+.661,.184,.022,.038,navy)
               }
            }
            pad(x,y-.077,z,width,1.27,.077,.071,bone);
            B(x,y+.014,z,1.031,.028,1.043,navy);
            plot(x,y+.03,z,.991,1.014,0)
         }else if(dispatch){
            pad(x,0,z,2.768,1.176,.141,.224,navy);
            pad(x,.14,z,2.532,.99,y-.177,.181,steelBlue);
            pad(x,y-.087,z,width,1.271,.087,.204,navy);
            for(let s of both){
               const X=x+s*1.351;
               B(X,y+.042,z+.027,.273,.084,.577,tin,brushed);
               for(let k=0;k<4;k++)B(X+s*.078,y+.097,z+k*.092-.167,.064,.027,.062,k===1?coral:ice,lit);
               tube([X,y+.086,z],[X,y+.216,z-.041],.019,navy);
               oval(X,y+.237,z-.047,.042,.041,.053,navy)
            }
         }else{
            for(let s of both){
               B(x+s*.933,y/2,z,.117,y,.892,navy,brushed);
               B(x+s*.933,.037,z,.314,.074,1.198,tin,brushed)
            }
            B(x,y-.143,z-.383,2.191,.17,.177,tin);
            B(x,y-.042,z,width,.084,1.134,oak,walnut);
            B(x,.73,z-.45,1.85,.353,.061,ice,lowE);
            for(let k=-2;k<=2;k++)B(x+k*.229,y+.009,z+.463,.173,.019,.087,k?navy:gold,brushed)
         }
         for(let j of both){
            const u=x+j*gap;
            B(u,y+.017,z-.243,.339,.034,.288,tin,brushed);
            B(u,y+.212,z-.199,.067,.39,.059,navy,brushed);
            B(u,y+.419,z-.158,.801,.482,.049,navy,brushed,0,[-.078,0,0]);
            B(u,y+.396,z-.207,.461,.247,.061,tin,brushed);
            B(u,y+.207,z-.14,.016,.009,.016,ice,lit);
            tube([u,y+.358,z-.216],[u+.107,y+.032,z-.309],.012,navy);
            if(field||dispatch){
               B(u,y+.016,z+.341,.42,.032,.157,navy);
               for(let k=-6;k<=6;k++)for(let j=-1;j<2;j++)B(u+.029*k,y+.036,z+.346+j*.043,.023,.008,.028,k===-6?melon:bone)
            }else{
               D(u,y+.031,z+.16,.105,.062,navy,brushed,10);
               D(u,y+.081,z+.16,.083,.042,tin,brushed,10);
               B(u,y+.105,z+.108,.009,.008,.05,coral)
            }
         }
         console103(m.parent,b,i,x,z,gap,offset)
      }
      if(!dispatch&&!field)solid(x,z+.16,1.311,.235,y,y+.117);
      if(dispatch)for(let j of both)covers(x+j*1.351,z,.32,.582,y+.313,'display',y);
      if(dispatch)seat(x-gap,z+1.064,1,a,true);
      if(field)seat(x+gap,z+1.031,1,steelBlue)
   }
   // The point of view, standing prompt and original footboard centre stay
   // fixed. At a window there is room to sit opposite the user, while the
   // high-sided chair in the pilot room makes a sheltered reading corner.
   function loungeBay(kind,x,z,j){
      if(dry)touch(b,i,x+1.181,z-j*1.088,'临窗座 · 入座',()=>rest103(b,i,x,z,j),1.227,.531);
      const nook=kind==='nook',bed=kind==='daybed',read=kind==='reader',wide=kind==='window';
      const count=nook?1:read||bed?2:3,span=bed?1.381:wide?1.211:1.053,W=count*span+.185,depth=bed?1.348:1.044;
      const strait=x<0?-1:1,direction=j<0?PI:0;
      const cabin=layout==='rest'||club||dining;
      const tint=dining?0x995743:gallery?0x567872:club?0x306271:ink?0x515064:
         layout==='rest'?0x426259:wide?0x467388:read?0x95704f:a;
      const rugW=nook?3.914:W+.957,rugD=nook||wide?3.393:3.018;
      const rugX=x-(nook?.387:0),rugZ=z-j*.719;
      covers(x,z,W,depth,nook?1.384:wide?.96:1.043);
      if(!dry){
         pad(rugX,floorY-.001,rugZ,rugW,rugD,.005,.361,0x9f876b,linen);
         pad(rugX,floorY+.004,rugZ,rugW-.081,rugD-.081,.004,.344,cabin?0xab8764:0xb5aba0,linen);
         pad(rugX,floorY+.008,rugZ,rugW-.215,rugD-.215,.004,.286,cabin?0xd8b997:0xd9d3c3,linen);
         for(let r of both){
            const u=rugX+r*(rugW*.5-.246);
            for(let k=-6;k<=6;k++){
               const v=rugZ+k*.172,w=k%3===0?.089:.049;
               Q([u-w,.013+floorY,v],[u,.013+floorY,v-.066],[u+w,.013+floorY,v],[u,.013+floorY,v+.066],k%3?tint:0xb3835d,linen)
            }
         }
         if(nook){
            boatshop45.add(m.parent,'wing',x,.009,z,direction,1.022,1,1.013,tint);
            shade(x,floorY+.014,z,1.589,1.669)
         }else{
            for(let s of both)for(let k of both){
               const U=x+s*(W/2-.231),V=z+k*.336;
               B(U,.127,V,.079,.227,.083,0x5f493a,walnut);
               B(U,.039,V,.084,.055,.087,gold,bronze);
               shade(U,floorY+.016,V,.454,.397)
            }
            pad(x,.18,z,W,depth,.12,.083,0x7d553b,walnut);
            pad(x,.216,z,W+.007,depth+.009,.019,.087,gold,bronze);
            shade(x,floorY+.015,z,W*1.52,depth*1.97);
            for(let k=0;k<count;k++){
               const u=x+(k-(count-1)/2)*span;
               boatshop45.add(m.parent,'cushion',u,.005,z,direction,(span-.006)/.983,1,bed?1.218:1,tint);
               if(k===0||k===count-1&&(!read||bed)){
                  const s=k===0?-1:1;
                  const U=u+s*.216;
                  boatshop45.add(m.parent,'pillow',U,.736,z+j*.026,direction-s*.156,1,s===-1?1.05:.964,1,0xffffff,-.063,-.167*s)
               }
            }
            for(let s of both){
               const U=x+s*(W*.5-.043);
               B(U,.474,z,.067,.405,depth-.131,0x7b5332,walnut);
               B(U,.683,z,.093,.048,depth-.096,0xc19869,walnut);
               for(let k=-2;k<=2;k++)B(U+s*.036,.47,z+.122*k,.013,.336,.018,gold,bronze)
            }
         }
      }
      // A second reading chair is angled towards the first, on the side
      // away from the interaction. Compact kitchens retain an open side.
      if(nook||wide&&x>0&&mx-x>3.611){
         const u=x-(nook?1.425:1.825),v=z-j*(nook?.434:1.424),theta=direction-j*(nook?.711:1.913);
         const offer=nook?1:.865;
         solid(u,v,1.081*offer,.954*offer,0,1.023,'seat',theta);
         if(!dry){
            boatshop45.add(m.parent,'wing',u,.016,v,theta,offer,.951,offer,dining?0xb28a65:wide?0xc08c60:0x957151);
            shade(u,floorY+.016,v,1.76,1.56)
         }
      }
      if(nook||read||wide){
         const U=x+(nook?1:strait)*(W*.5+.457);
         covers(U,z,.727,.831,read?1.57:.918);
         if(!dry){
            spin(m,U,.011,z,[[.304,0],[.305,.057],[.221,.093],[.076,.148],[.05,.526],[.111,.619],[.314,.645]],gold,bronze,14);
            D(U,.665,z,.351,.058,oak,walnut,20);
            if(read){
               D(U,.961,z,.021,.576,navy,brushed,8);
               spin(m,U,1.243,z,[[.269,0],[.217,.193],[.073,.241],[0,.25]],bone,linen,14);
               D(U,1.246,z,.248,.029,sun,lit,12);
               for(let k=0;k<3;k++)B(U+.155,.718+.047*k,z+.115,.24,.047,.239,col[k+1],linen,0,[0,k*.161,0])
            }else HarborStudio103.sprig(m,U,.694,z,.817,tint)
         }
      }
      const u=x-(nook?.341:wide?.312:.465),v=z-j*(bed?1.639:nook?1.601:1.468);
      const l=wide?1.781:nook?1.136:1.261,d=wide?.877:.762;
      covers(u,v,l,d,.734);
      if(!dry){
         shade(u,floorY+.016,v,l*1.472,d*1.632);
         for(const s of both){
            const U=u+s*l*.272;
            spin(m,U,.015,v,[[.19,0],[.197,.044],[.146,.091],[.105,.309],[.161,.374],[.183,.416]],tint,plain,12);
            D(U,.424,v,.176,.017,gold,bronze,14)
         }
         round(m,u,.431,v,l,d,.059,d*.426,dining?0xa66c43:cabin?0xba8551:bone,cabin?walnut:stone,6);
         if(dining||club||wide){
            teaSet45(u,v,.489,wide?tint:0xe6e2cf);
            if(wide)HarborStudio103.folded(m,u+.526,.49,v+.027,navy)
         }else{
            HarborStudio103.folded(m,u-.125,.49,v-.028,ink?0x863d35:navy);
            D(u+.271,.506,v,.112,.024,paper,plain,16);
            spin(m,u+.271,.518,v,[[.054,0],[.067,.093],[.064,.107],[.057,.107],[.056,.075]],tint,plain,14);
            D(u+.271,.603,v,.057,.008,0x7c442a,plain,14);
            wheel(u+.344,.57,v,.035,.008,tint,'z')
         }
      }
   }
   function teaSet45(x,z,y,tone){
      round(m,x-.043,y,z,.793,.476,.037,.112,0x79543b,walnut,5);
      for(let i=-4;i<=4;i++)B(x-.045+i*.07,y+.039,z,.017,.011,.396,oak,walnut);
      const c=x-.211;
      spin(m,c,y+.043,z,[[.07,0],[.073,.014],[.107,.04],[.115,.092],[.102,.135],[.08,.159],[.082,.17],[.036,.181],[.021,.196],[.031,.207],[.027,.222],[0,.222]],tone,plain,18);
      m.pipe([[c+.062,y+.113,z],[c+.128,y+.145,z],[c+.151,y+.199,z],[c+.186,y+.218,z]],.018,tone,plain,7,8);
      wheel(c-.106,y+.152,z,.056,.012,tone,'z');
      for(let k of both){
         const u=x+.162,v=z+.107*k;
         D(u,y+.051,v,.092,.015,paper,plain,12);
         spin(m,u,y+.059,v,[[.035,0],[.039,.01],[.066,.073],[.059,.074],[.047,.046]],tone,plain,12);
         D(u,y+.116,v,.055,.004,0x9b5421,plain,10)
      }
   }
   function station(){
      const x=-3.576,z=0;
      const chart=['draw','map','chart','folio','dock'].includes(host),technical=['data','radio','cold','met','boxes'].includes(host);
      const craft=['paper','type','press','tile','timber','glass','paint'].includes(host);
      const meeting=host==='seal'||host==='report',low=meeting||host==='tea',start=host==='welcome',short=low||host==='flags'||host==='rope';
      const top=chart?.927:technical?1.023:low?.786:craft?.884:1.012,span=start?4.159:short?2.679:craft?3.353:technical?3.168:3.624;
      const W=short?1.412:1.535;
      covers(x,0,W,span,top);
      covers(x,0,W,span,top+(start?.753:host==='met'?1.357:host==='press'||host==='paper'?1.01:host==='radio'?1.114:host==='flags'?1.384:craft?.726:technical?.801:.573),'display',top);
      if(!dry){
         if(start||host==='tea'){
            pad(x,0,z,1.149,span-.261,.111,.473,navy);
            pad(x,.111,z,1.317,span-.096,top-.207,.474,host==='tea'?oak:bone,host==='tea'?walnut:stone);
            pad(x,top-.106,z,1.394,span-.037,.032,.478,gold,bronze);
            pad(x,top-.074,z,W,span,.074,.488,paper,stone);
            if(start){
              for(let k of both){
                 B(x-.273,top+.129,k*1.261,.062,.255,.16,tin,brushed);
                 B(x-.253,top+.372,k*1.261,.102,.433,.627,navy,brushed);
                 tag(x-.193,top+.375,k*1.262,.619,PI/2,k===-1?'问询':'导览',(i+1)+'F   '+service)
              }
              HarborStudio103.sprig(m,x+.222,top,z,1.075,0x7eaba8)
            }else teaSet(x,top,z)
         }else if(chart||craft||meeting){
            pedestal(x,0,W,span,top,1);
            if(chart){
               B(x,top+.027,0,1.288,.053,2.429,navy);
               plot(x,top+.054,z,2.361,1.246,host==='folio'?1:0,PI/2);
               for(let j of both)tube([x-.594,top+.081,j*1.294],[x+.603,top+.081,j*1.294],.061,bone);
               if(host==='draw')for(let k of both)tube([x-.357,top+.09,-.577],[x+.34,top+.09,k*.319],.016,gold);
               if(host==='dock')for(let j=0;j<3;j++)cargo(x-.233,top+.069,-.583+j*.484,col[j+1],.513)
            }else if(meeting){
               leaves(x,top,z,host==='seal');
               for(let k of both)HarborStudio103.folded(m,x,top,k*.962,a)
            }else if(host==='press')printer(x,0,top);
            else if(host==='paint')palette(x,0,top);
            else if(host==='glass'||host==='tile'){
               for(let j=-2;j<=2;j++)for(let k of both){
                  B(x+k*.214,top+.033,j*.436,.384,.066,.383,col[k+j+4],host==='tile'?stone:lowE);
                  if(host==='glass')B(x+k*.206,top+.249,j*.436,.032,.372,.337,ice,lowE)
               }
            }else studio(x,top,z,host==='type'?'typecase':host)
         }else{
            pedestal(x,z,W,span,top,2);
            if(host==='radio')radioGear(x,top,z);
            if(host==='met'){
               spin(m,x,top,0,[[.236,0],[.239,.039],[.219,.052],[.219,.356],[.223,.411],[.19,.446],[0,.446]],a,brushed,16);
               for(let r=0;r<=3;r++)D(x,top+.153+r*.048,0,.223,.016,0x324b55,brushed,18);
               D(x,top+.46,0,.119,.031,gold,bronze,16);
               for(let s of both){
                  const v=.858*s;
                  for(let k=0;k<5;k++)D(x,top+.379+k*.034,v,.122-k*.006,.015,bone,brushed,13);
                  D(x,top+.444,v,.052,.193,navy,brushed,9);
                  D(x,top+.553,v,.099,.03,bone,brushed,13);
                  B(x+.142,top+.22,v,.029,.137,.137,navy);
                  B(x+.16,top+.22,v,.014,.088,.107,ice,lit)
               }
               for(let j of both)tube([x-.371,top+.003,.148*j],[x-.371,top+.456,.148*j],.017,tin,8);
               {
                  B(x-.372,top+.442,0,.079,.275,.592,navy,brushed);
                  B(x-.325,top+.442,0,.018,.218,.513,0x286876);
                  for(let q=-8;q<9;q++)B(x-.308,top+.437,q*.026,.016,.026+.114*hash(q,i),.016,q>4?melon:ice,lit)
               }
               D(x,top+.754,0,.031,1.045,gold,brushed,8);
               radial(x,top+1.284,0,3);
               for(let s of both)D(x,top+.181,s*.858,.128,.362,tin,brushed,12)
            }
            if(host==='boxes'){
               B(x,top+.017,0,1.384,.034,2.748,0x214953,walnut);
               for(let j of [-1,1])B(x+j*.502,top+.037,0,.036,.013,2.682,gold,bronze);
               for(let j=-1;j<=1;j++)for(let k=0;k<(j?1:2);k++)cargo(x,top+.036+k*.354,j*.536,col[3+j+k],.81);
               for(let k of both){
                  const v=k*1.072;
                  D(x,top+.071,v,.216,.061,tin,brushed,16);
                  D(x,top+.108,v,.119,.026,paper,plain,12);
                  tube([x,top+.124,v],[x+.043,top+.124,v+.083],.009,coral,6)
               }
            }
            if(host==='data')studio(x,top,0,'light');
            if(host==='cold')for(let j=-1;j<=1;j++){
               B(x,top+.172,j*.84,.851,.344,.733,ice,brushed);B(x,top+.368,j*.84,.927,.049,.811,bone);
               B(x+.441,top+.178,j*.84,.045,.163,.285,navy);
               B(x+.466,top+.179,j*.84,.018,.093,.189,ice,lit)
            }
            if(dining)food(x,top,0,host==='seafood'?'market':host);
            if(host==='rope')studio(x,top,z,'ropes');
            if(host==='flags'){
               for(let s of both)D(x,top+.58,s*.979,.026,1.16,gold,bronze,8);
               tube([x,top+1.047,-.98],[x,top+1.047,.98],.009,navy);
               for(let k=-1;k<2;k++)for(let j of both)B(x,top+.83,k*.584+j*.122,.024,.437,.244,j<0?col[k+2]:paper,linen)
            }
         }
         // A customer-facing strip belongs to the actual worktop. The task
         // prompt is distinct from the floor and featured installation.
         B(x+W/2-.062,top-.227,0,.104,.351,1.582,0x534938,walnut);
         tag(x+W/2-.004,top-.225,0,1.342,PI/2,service,tasks[id]+'   /   '+(i+1)+'F')
      }
      if(!short&&light!=='orbit')hanging(x,0,span-.243,true);else pendant(x,0)
   }
   function market(){
      if(feature==='pressShop'){shelves(X,0);return}
      if(feature!=='shop'&&!dining){
         display(feature,X,0,true);
         const step=2.368;
         if(dry)touch(b,i,X-step,0,'细看 · '+service,()=>watch103(b,i,X,0,feature,step+.084),1.524,.553);
         return
      }
      const Y=.95;
      covers(X,0,1.575,3.612,Y);
      // The shelf labels hang from a bronze carrier under the slab, even
      // when the pedestal is open-sided or curved.
      B(X-.712,.598,0,.06,.523,1.974,oak,walnut);
      for(let s of both)B(X-.713,.843,s*.791,.065,.157,.051,gold,bronze);
      if(dining){
         pedestal(X,0,1.57,3.589,Y,i===2?1:2);rawBar(X,0);
         const u=X+.633;
         for(let s of both)B(u,1.227,s*1.671,.082,.549,.081,gold,bronze);
         B(u,1.432,0,.04,.872,3.421,ice,lowE);
         covers(u,0,.094,3.476,1.878,'display',.949);
         if(!dry)tag(X-.769,.609,0,1.83,-PI/2,use,['鲜鱼  /  果品  /  牛奶','果汁  /  套餐  /  清水','咖啡  /  蛋糕  /  茶'][i])
      }else{
         pedestal(X,0,1.57,3.589,Y,gallery?0:expo?1:2);
         for(let k of both){
           B(X+k*.713,1.017,0,.042,.132,3.582,gold,bronze);
           B(X,1.029,k*1.764,1.442,.154,.041,gold,bronze)
         }
         covers(X,0,1.574,3.598,1.109,'display',.949);
         if(!dry)tag(X-.768,.547,0,1.917,-PI/2,foyerStock103[id][0],'HARBOUR EDITIONS')
      }
      hanging(X,0,3.349,true)
   }
   function serviceReturn(){
      const screen=host==='welcome'||host==='radio'||host==='data'||host==='report';
      const craft=['paint','tile','type','press','rope','cold'].includes(host);
      const maps=host==='chart'||host==='folio'||host==='draw'||host==='map';
      if(!screen&&!craft&&!maps)return;
      // Two clear sides behind the reception point. No plinth crosses the
      // route to the west cabinet, and no occupied chair is hidden behind it.
      const x=-5.967,z=host==='radio'?-.413:host==='welcome'?0:.403;
      const L=screen?3.092:craft?2.618:2.973,h=craft?2.094:2.569;
      covers(x,z,.547,L,h+.058);
      if(dry)return;
      B(x,.081,z,.487,.162,L-.092,navy,brushed);
      B(x-.067,(h+.136)/2,z,.151,h-.136,L-.039,maps?bone:craft?oak:a,craft?walnut:linen);
      for(let s of both){
         B(x,h/2,z+s*(L*.5-.051),.284,h,.097,oak,walnut);
         if(screen)B(x+.151,h/2,z+s*(L*.5-.051),.023,h-.207,.036,sun,lit)
      }
      B(x,h,z,.407,.082,L,0x77604c,walnut);
      B(x+.113,h-.051,z,.157,.023,L-.228,sun,lit);
      if(craft){
         for(let row=0;row<3;row++){
            const Y=.407+row*.509;
            B(x+.094,Y,z,.313,.048,L-.091,0x805238,walnut);
            for(let n=-3;n<=3;n++){
               const v=z+n*.311,ht=.157+.115*hash(n+7,row+4);
               if(host==='paint'||host==='tile'||host==='cold'){
                  D(x+.123,Y+.025+ht/2,v,.101,ht,col[(n+row+5)%8],plain,8);
                  D(x+.123,Y+.046+ht,v,.103,.039,host==='cold'?ice:tin,brushed,8);
                  B(x+.225,Y+.109,v,.008,.075,.076,paper)
               }else if(host==='rope'){
                  tube([x+.06,Y+.18,v],[x+.185,Y+.18,v],.044,tin);
                  wheel(x+.133,Y+.173,v,.118,.017,n%2?oak:gold)
               }else{
                  B(x+.115,Y+.16,v,.223,.269,.279,n%2?bone:0xb1784a,linen);
                  B(x+.231,Y+.174,v,.013,.097,.167,paper);
                  B(x+.239,Y+.181,v,.009,.023,.104,navy)
               }
            }
         }
      }else if(maps){
         B(x+.051,1.48,z,.079,1.633,2.603,0x8d724a,walnut);
         const tx=R8.canvasTexture(480,303,c=>{
            c.fillStyle='#e6eadf';c.fillRect(0,0,480,303);
            HarborStudio103.ink(c,use+'  /  '+service,21,36,24,'#234e59',441,600);
            c.drawImage(plate103(),11,51,458,238);
            for(const [j,r] of Harbor9.routes.entries()){
               c.beginPath();c.strokeStyle=j===i%3?'#f4ce7e':'#aed7cc';c.lineWidth=j===i%3?5:2;
               for(let n=0;n<=42;n++){
                  const p=r.curve.getPointAt(n/42);
                  c.lineTo(11+458/480*(197+.784*p.x),51+238/228*(117+.784*(p.z+670)))
               }
               c.stroke()
            }
         },service+' · 航线索引');
         R8.printOn(m.parent,tx,x+.096,1.48,z,2.477,1.521,PI/2,false)
      }else{
         const directory=R8.canvasTexture(512,320,c=>{
            const txt=HarborStudio103.ink;
            c.fillStyle='#f5ecda';c.fillRect(0,0,512,320);
            c.fillStyle='#25505a';c.fillRect(0,0,512,84);
            txt(c,b.title,21,55,32,'#f6edda',352,600);
            txt(c,(i+1)+'F',403,56,33,'#f5bc68',88,600);
            txt(c,use+'    /    '+service,24,136,27,'#133e49',454,600);
            txt(c,hint,24,187,22,'#484440',458);
            c.fillStyle='#bb8e5a';c.fillRect(22,214,468,2);
            txt(c,'本层体验    '+tasks[id],24,251,21,'#29454a',444);
            txt(c,i?'东侧展台    近看与留影':'东侧展柜    挑选实物',24,293,21,'#29454a',444)
         },use+' · 工作间');
         B(x+.062,1.382,z,.108,1.746,2.725,navy,brushed);
         R8.printOn(m.parent,directory,x+.122,1.382,z,2.64,1.65,PI/2)
      }
   }
   // Signed segments are pocket walls, screens, acoustic fins and glazed
   // returns. The centre route and lift sill are continuous at all heights.
   // Annex fit-out. Local +x is the exhibit side even on the two buildings
   // with reversed entrances. One transverse edge addresses each outer room;
   // the lift, central spine and two places behind the service desk stay clear.
   function bays45(){
      const [aft,forward,west,finish,profile]={
         foyer:  ['open','sail','stack',0x427879,'beam'],
         watch:  ['stack','glass','glass',0x35576c,'truss'],
         library:['stack','leaf','stack',0x7a5a41,'rail'],
         yard:   ['glass','open','stack',0x356971,'truss'],
         suite:  ['leaf','silk','glass',0x965740,'cove'],
         forum:  ['open','glass','sail',0x8d5739,'rail'],
         lab:    ['glass','stack','open',0x4b736e,'beam'],
         signal: ['sail','glass','open',0x335577,'truss'],
         chart:  ['stack','open','glass',0x275761,'beam'],
         saloon: ['silk','leaf','sail',0x70422d,'cove'],
         rest:   ['leaf','silk','stack',0x42675d,'cove'],
         weather:['open','sail','glass',0x7a6049,'truss'],
         gallery:['leaf','open','sail',0x29636c,'rail'],
         view:   ['sail','open','leaf',0x52787f,'cove'],
         atelier:['stack','leaf','glass',0x73473c,'beam']
      }[layout];
      const warm=dining||ink||gallery||layout==='suite'||profile==='cove';
      const wood45=dining?0x915737:club?0x876247:ink?0x76482f:warm?0xa36e48:0x94694c;
      const trim=dining?0x70362a:club?0x275255:ink?0x603834:gallery?0x71604d:finish;
      const shadow=0x463829,cotton=warm?0xefe0c6:0xe1e4df;
      const shipyard=feature==='port'||feature==='dock'||feature==='crane'||feature==='berth'||feature==='cutaway';
      const spec=bays.split(' ');
      const zrail=Math.min(Z-2.16,Z*.536);
      const bayH=Math.min(H-.39,dining?3.06:gallery?3.67:3.344);
      const edge=mx+.455;
      const steps=ink?9:gallery?6:5;
      // Scalloped canopy on the meeting side. The two jamb returns frame
      // seating at eye level without closing the seaward view.
      function reveal(t,key){
         const z=t*zrail;
         const end=b.id==='expo'&&feature==='summit'&&t<0?2.43:layout==='rest'?1.287:
                   key==='glass'?1.76:key==='sail'?1.47:dining?1.413:1.668;
         const a=X-(t===1&&layout==='saloon'&&!dining?2.751:2.345);
         const b0=X+end,blockW=edge-b0,h=bayH;
         const compact=dining||club;

         const header=key==='open'?2.932:compact?2.66:2.776;
         let inner=max(3.53,a-(key==='open'?.28:key==='glass'?.81:.648));
         if(t<0&&feature==='stage')inner=max(inner,4.159);
         const hasJamb=a-inner>.158;
         if(hasJamb)covers((a+inner)/2,z,a-inner,.217,h,'wharfJamb');
         covers((edge+b0)/2,z,blockW,key==='stack'?.516:.246,h,'wharfScreen');
         solid((a+b0)/2,z,b0-a,.355,header,H,'wharfLight');
         if(dry)return;
         if(hasJamb){
            B((a+inner)/2,h*.5,z,a-inner,h,.138,trim,linen);
            for(let v of both){
               B((a+inner)/2,.45,z+v*.083,a-inner-.017,.877,.042,wood45,walnut);
               for(let j=0;j<3;j++)B(inner+(a-inner)*(.132+j*.123),h*.5,z+v*.085,.023,h-.093,.033,gold,bronze)
            }
            B(a-.037,h*.5,z,.074,h,.219,wood45,walnut);
            B(a-.029,1.485,z,.032,2.689,.23,gold,bronze)
         }
         const W=b0-a,U=(b0+a)*.5;
         B((edge+inner)/2,(h+H+.019)/2,z,edge-inner,H-h+.019,.207,cotton,linen);
         B((edge+inner)/2,h-.074,z,edge-inner,.153,.331,wood45,walnut);
         B((edge+inner)/2,h-.16,z,edge-inner,.026,.354,gold,bronze);
         for(let u of [b0+.065,edge-.065]){
            B(u,h/2,z,.13,h,.201,wood45,walnut);
            B(u,.176,z,.134,.352,.224,trim,bronze);
            B(u,.364,z,.142,.035,.233,gold,bronze)
         }
         // A pair of real jamb curvatures, lined on the inside and faced
         // on *both* sides. Meeting bays use an elliptical, recessed fascia.
         const arch=!shipyard&&(profile==='cove'||key==='leaf'||key==='silk');
         const lo=u=>header+(arch?.305*sqrt(max(0,1-(2*u-1)**2)):.039);
         const face=(u,v,y)=>[a+u*W,y,z+v*.136];
         const segments=arch?18:1;
         for(let q=0;q<segments;q++){
            const u=.5-.5*cos(PI*q/segments),v=.5-.5*cos(PI*(q+1)/segments);
            for(let side of both){
               Q(face(u,side,lo(u)),face(v,side,lo(v)),face(v,side,h-.124),face(u,side,h-.124),key==='leaf'?trim:cotton,linen);
               tube(face(u,side,lo(u)+.061),face(v,side,lo(v)+.061),.014,gold,5)
            }
            Q(face(u,-1,lo(u)),face(u,1,lo(u)),face(v,1,lo(v)),face(v,-1,lo(v)),shadow,walnut)
         }
         const m0=b0+.123,m1=edge-.123,w=m1-m0,x=(m0+m1)/2;
         B(x,.104,z,w,.208,.194,shadow,walnut);
         B(x,.219,z,w,.037,.206,gold,bronze);
         if(key==='stack'){
            // A shallow, two-faced catalogue rack, with cassette drawers in
            // the lower part. Books rest on the shelf on either side.
            B(x,h*.5,z,w,h-.216,.059,trim,walnut);
            B(x,.498,z,w,.583,.432,wood45,walnut);
            const n=Math.max(2,Math.floor(w/.637));
            for(let j=0;j<n;j++){
               const u=m0+(j+.5)*w/n;
               for(let side of both){
                  B(u,.508,z+side*.226,w/n-.019,.512,.029,wood45,walnut);
                  B(u,.639,z+side*.242,.172,.036,.022,gold,bronze)
               }
            }
            for(let k=0;k<4;k++){
               const y=.798+k*.591;
               B(x,y,z,w,.057,.503,wood45,walnut);
               B(x,y+.005,z,w,.008,.515,gold,bronze);
               if(k===3)continue;
               for(let s of both){
                  const n=Math.max(3,Math.floor(w/.175)),inc=w/n;
                  for(let r=0;r<n;r++){
                     if((k+r+i+(s>0?1:0))%7===0)continue;
                     const u=m0+inc*(r+.5),ht=.236+.192*hash(r+i,k*s+22);
                     const color=[trim,shadow,0xb18e64,0xcdc5ab,0x567c75,0x965039][(r+k*3+i)%6];
                     B(u,y+.028+ht*.5,z+s*.145,inc-.022,ht,.19,color,linen);
                     if(r%3)B(u,y+.106,z+s*.242,inc-.053,.027,.006,bone)
                  }
               }
            }
            B(x,2.736,z,w,.181,.33,trim,linen)
         }else if(key==='silk'||key==='leaf'){
            // The two hems hang from recessed rollers. Alternating warp
            // lengths break up the turned edge at the floor.
            const h0=key==='leaf'?.678:.321;
            B(x,h0*.5,z,w,h0,.16,trim,walnut);
            B(x,h0,z,w,.041,.208,oak,walnut);
            const folds=Math.max(7,Math.floor(w/.183)),n=folds*5;
            function knot(u,s){
               const theta=u*folds*TAU+.11*sin(u*11.67+1.238*s);
               const v=.069*sin(theta)*(.85+s*.12)+.012*sin(2*theta);
               return [m0+u*w,h0+.027+.012*cos(theta)+s*(h-.132-h0),z+v]
            }
            for(let r=0;r<n;r++){
               const low=r/n,high=(r+1)/n,range=[0,.069,.082,.912,.926,1];
               for(let j=0;j<5;j++){
                  const a=range[j],b=range[j+1];
                  Q(knot(low,a),knot(high,a),knot(high,b),knot(low,b),j===0||j===4?trim:j===2?cotton:gold,linen)
               }
            }
            if(key==='leaf')for(let r=1;r<=steps;r++){
               const v=m0+r*w/(steps+1);
               for(let s of both)B(v,h0*.53,z+s*.088,.016,h0*.808,.027,gold,bronze)
            }
         }else if(key==='sail'){
            B(x,.491,z,w,.563,.138,trim,walnut);
            B(x,.782,z,w,.053,.209,wood45,walnut);
            const n=Math.max(7,Math.round(w/.225));
            for(let j=0;j<=n;j++){
               const u=m0+.041+(w-.082)*j/n;
               for(let s of both){
                  const f=(y,v)=>[u+sin(y*PI)*.083*s,.809+y*(h-.951),z+.078*s+.017*v];
                  for(let k=0;k<4;k++)tube(f(k*.25,k%2?.15:-.15),f((k+1)*.25,k%2?-.15:.15),.016,k===1||k===2?cotton:oak,5);
                  D(u+.083*s,1.806,z+.078*s,.033,.097,gold,bronze,7)
               }
            }
         }else if(key==='open'){
            const n=Math.floor(w/.198);
            for(let k=0;k<n;k++){
               const u=m0+(k+.5)*w/n;
               B(u,h*.5,z,.055,h-.111,.199,wood45,walnut,0,[0,.501*t+.127*sin(k*.814),0])
            }
            B(x,.517,z,w,.548,.141,trim,linen);
            B(x,.826,z,w,.061,.212,oak,walnut)
         }else{
            B(x,h*.5,z,w,h-.224,.033,ice,lowE);
            B(x,.554,z,w,.671,.137,trim,walnut);
            for(let s of both)B(x,1.359+.053*s,z,w,.026,.041,bone,linen);
            const n=Math.max(4,Math.round(w/.342));
            for(let k=1;k<n;k++)B(m0+k*w/n,h*.5,z,.021,h-.139,.115,wood45,walnut)
         }
         for(let s of both)B(U,h-.168,z+.163*s,W-.252,.028,.024,sun,lit);
      }
      for(let t of both)reveal(t,t<0?aft:forward);
      // Clip the return to the available span on the service side. The
      // other return was already supplied by the entrance waiting room.
      const westSide=layout==='foyer'||layout==='suite'||layout==='lab'&&feature!=='city'?-1:1;
      const zw=westSide*(Z*.521),U=-edge,A=-X+(feature==='city'?-1.167:ink?.637:1.417),W=A-U,M=(U+A)*.5;
      covers(M,zw,W,.257,bayH,'wharfScreen');
      if(!dry){
         B(M,.39,zw,W,.78,.203,wood45,walnut);
         B(M,.792,zw,W,.048,.235,gold,bronze);
         B(M,bayH-.048,zw,W,.103,.217,trim,walnut);
         for(let s of both)B(M+s*(W*.5-.043),bayH/2,zw,.086,bayH,.209,wood45,walnut);
         for(let s of both)B(M+s*(W*.5-.043),(H+bayH)/2,zw,.036,H-bayH,.041,navy);
         if(west==='stack'||west==='leaf'){
            B(M,bayH*.5,zw,W-.137,bayH-.187,.138,cotton,linen);
            const w=Math.min(2.789,W-.53);
            for(const q of both){
               B(M,1.966,zw+.079*q,w+.103,1.643,.039,shadow,walnut);
               B(M,1.966,zw+.103*q,w+.029,1.567,.022,0xceb991,linen);
               if(q===westSide)HarborStudio103.art(m.parent,M,1.966,zw+.117*q,w,1.534,51+7*i+(ink?2:0),q<0?PI:0);
               else for(let j=-5;j<=5;j++){
                  const s=1.127-.793*abs(j)/6;
                  B(M+j*w/13,1.977+sin(j*.823+i)*.231,zw+.119*q,w/14,s,.018,j%2?trim:wood45,linen)
               }
            }
            B(M,bayH-.117,zw,w+.362,.082,.46,wood45,walnut);
            B(M,bayH-.168,zw,w-.03,.027,.432,sun,lit)
         }else{
            if(west==='glass')B(M,bayH*.5,zw,W-.159,bayH-.162,.031,ice,lowE);
            const n=west==='glass'?6:19;
            for(let j=0;j<n;j++){
               const u=U+.143+j*(W-.286)/(n-1);
               B(u,bayH*.5,zw,west==='glass'?.027:.064,bayH-.063,.149,wood45,walnut,0,[0,west==='glass'?0:.494,0])
            }
         }
      }
      if(!dry){
         // The lobby compass is an inlay, flush with the public spine.
         // No new object at standing height shares the click path.
         if(i===0||i===b.floors.length-1||layout==='view'||layout==='foyer'){
            const v=layout==='foyer'?1.226:-.241;
            const y=floorY+.011;
            const radius=i===0?1.673:1.247;
            const pt=(t,k)=>[sin(t)*radius*k,y,v+cos(t)*radius*k];
            for(let j=0;j<32;j++){
               const u=j*PI/16,f=(j+1)*PI/16;
               Q(pt(u,.879),pt(u,.911),pt(f,.911),pt(f,.879),gold,bronze);
               Q(pt(u,.966),pt(u,1),pt(f,1),pt(f,.966),trim,walnut);
               Q(pt(u,.778),pt(u,.843),pt(u+.027,.843),pt(u+.027,.778),j%4?trim:wood45,walnut)
            }
            for(let j=0;j<8;j++){
               const a=PI*j/4;
               for(let k of both)Q(pt(a,.076),pt(a+k*PI/8,.236),pt(a,j%2?.642:.83),pt(a,j%2?.642:.83),k===1?trim:wood45,walnut)
            }
            D(0,y,v,.082,.008,gold,bronze,16);
            const ceiling=H-.311;
            // Joints and alternating lamellas give the long passage an
            // address. Leave the cross-signed lintel unobstructed.
            for(let j of both){
               B(j*1.562,H-.075,0,.087,.144,d-5.806,wood45,walnut);
               B(j*1.562,H-.153,0,.031,.026,d-5.951,gold,bronze)
            }
            for(let j=-3;j<=3;j++){
               const u=j*.689;
               B(0,ceiling+.088,u,3.216,.177,.126,trim,walnut);
               B(0,ceiling,u,2.833,.018,.042,sun,lit)
            }
         }
      }
      // The hanging gallery raft is an independent ceiling above the
      // principal exhibit. The centre cross aisle deliberately has none.
      const belt=y=>Math.min(H-.382,y);
      const Y=belt(dining?3.063:gallery?3.694:profile==='cove'?3.223:3.359);
      const depth=zrail*2-.544,W0=Math.min(4.683,X-2.287),cx=X+.179;
      solid(cx,0,W0,depth,Y-.19,H,'wharfLight');
      if(!dry){
         for(let s of both)for(let t of both)B(cx+s*(W0*.5-.346),.5*(Y+H),t*(depth*.5-.481),.076,H-Y,.079,tin,brushed);
         if(!shipyard&&feature!=='sails'&&feature!=='yacht'&&(profile==='cove'||profile==='rail')){
            round(m,cx,Y,0,W0,depth,.119,profile==='cove'?1.043:.338,trim,walnut,6);
            round(m,cx,Y-.09,0,W0-.284,depth-.271,.095,.353,cotton,linen,6);
            for(let s of both){
               B(cx+s*(W0*.5-.319),Y-.104,0,.071,.034,depth-1.179,wood45,walnut);
               B(cx+s*(W0*.5-.319),Y-.121,0,.039,.014,depth-1.238,sun,lit)
            }
         }else{
            for(let s of both){
               const u=cx+s*(W0*.5-.329);
               B(u,Y+.079,0,.175,.213,depth,trim,walnut);
               B(u,Y-.042,0,.088,.041,depth-.268,sun,lit)
            }
            for(let j=-5;j<=5;j++){
               const z=j*(depth-.224)/10;
               B(cx,Y+.036,z,W0-.179,.103,.172,profile==='truss'?steelBlue:wood45,profile==='truss'?brushed:walnut);
               if(j%2===0)B(cx,Y-.041,z,W0-.913,.067,.034,sun,lit)
            }
         }
         // Offset edge inlays register the main table against the gallery.
         for(let s of both){
            B(cx+s*(W0*.5-.009),floorY+.002,0,.027,.009,depth,0xad8856,bronze);
            B(cx,floorY+.002,s*depth/2,W0,.009,.023,0xad8856,bronze)
         }
      }
      // Fitted finishes in the main room. Each plan answers to its use:
      // maintenance rails above the ship models, a quiet oval light and
      // wool floor for talks, jointed timber above the printing bench.
      const meeting=['contract','summit','agency','treaty','stage','round','panel'].includes(feature);
      const craft=ink||gallery;
      if(!dry){
         if(shipyard||feature==='sails'||feature==='yacht'){
            // The plan of a dry dock, including two linked runways and
            // tapered lifting frames. Suspended housings face the model.
            for(let j of both){
               const u=cx+j*1.173;
               for(let k of both)B(u,Y-.066,k*(depth-.224)*.4,.059,.187,.063,tin,brushed);
               B(u,Y-.191,0,.102,.151,depth-.258,navy,brushed);
               B(u,Y-.246,0,.163,.035,depth-.243,gold,bronze);
               for(let k=-2;k<=2;k++){
                  const v=k*.931;
                  B(u,Y-.312,v,.137,.126,.165,navy,brushed);
                  tube([u,Y-.331,v],[u-j*.123,Y-.467,v],.091,navy,10);
                  tube([u-j*.12,Y-.461,v],[u-j*.132,Y-.476,v],.084,sun,10)
               }
               // Rounded end rails, an inset datum and cot markings.
               for(let r=0;r<3;r++)B(cx+j*(W0*.5-.102-r*.051),floorY+.009,0,.019,.007,depth-.162-r*.14,r===0?trim:wood45,walnut);
               for(let t=-8;t<=8;t++){
                  const w=t%4===0?.193:.09;
                  B(cx+j*(W0*.5-.228-w*.5),floorY+.008,t*.272,w,.008,.018,t%4===0?0xb3673f:trim)
               }
            }
            const u=X-.714,base=.336;
            B(u,base,0,.143,.445,2.157,trim,walnut);
            for(let s of both){
               B(u-.077,base,s*1.022,.033,.444,.047,gold,bronze);
               B(u-.079,base+s*.223,0,.022,.016,2.008,gold,bronze)
            }
            tag(u-.094,base,0,1.717,-PI/2,feature==='port'?'渡岬号   /   装卸栈桥':service,(i+1)+'F    '+use)
         }
         if(meeting){
            const w=min(W0-.104,4.414),d=min(depth-.183,4.875);
            for(let [r,k,c] of [[0,.004,0x8a7055],[.079,.008,0xb1936e],[.118,.012,0x435f65],[.289,.016,0x829595],[.318,.019,0x5d7978]]){
               round(m,X,floorY+k,0,w-r,d-r,.004,.479-r*.45,c,linen,7)
            }
            for(let side of both)for(let k=-6;k<=6;k++){
               const v=k*.232,u=X+side*(w*.5-.223);
               Q([u-.039,floorY+.025,v],[u,floorY+.025,v-.067],[u+.039,floorY+.025,v],[u,floorY+.025,v+.067],k%3?0xbeae8d:cotton,linen)
            }
            // Twin suspension rods and oval luminous diffusers. Keep every
            // fitting above the lift and jump envelope at minimum floor height.
            for(let s of both){
               const hight=Y-(s>0?.392:.581);
               const r=s===1?1.181:.811;
               const point=(j,y,a)=>[X+r*a*cos(j*TAU/34),y,r*a*1.453*sin(j*TAU/34)];
               for(let j=0;j<34;j++){
                  const u=j+1,v=j;
                  for(let a of [1,.929])Q(point(v,hight,a),point(u,hight,a),point(u,hight+.103,a),point(v,hight+.103,a),a===1?gold:trim,bronze);
                  Q(point(v,hight,1),point(u,hight,1),point(u,hight,.929),point(v,hight,.929),sun,lit);
                  Q(point(v,hight+.102,1),point(u,hight+.102,1),point(u,hight+.102,.929),point(v,hight+.102,.929),gold,bronze)
               }
               for(let j of [0,8,17,25])tube(point(j,hight+.101,.961),point(j,Y+.011,.961),.009,navy,5)
            }
            // Lay broad sample books in the deep reveal.
            const p=mx+.154;
            for(let n=-4;n<=4;n++){
               const v=-.92+n*.145;
               B(p+.14,1.114,v,.218,.391,.124,[0x376771,0xefe1c4,0x93452d,0x70523a][(n+4)%4],linen);
               B(p+.028,1.139,v,.013,.092,.077,bone)
            }
         }
         if(craft){
            for(let s of both){
               const u=X+s*(W0*.5-.187);
               for(let j=-3;j<=3;j++){
                  const v=j*(depth-.879)/7;
                  B(u,floorY+.009,v,.113,.009,.033,gold,bronze);
                  B(u-.033*s,floorY+.009,v+.051,.027,.009,.099,wood45,walnut)
               }
            }
         }
      }
      if(meeting)solid(X,0,2.4,3.467,Y-.59,Y-.111,'wharfLight');
      if(shipyard||feature==='sails'||feature==='yacht')for(let j of both)solid(cx+1.173*j,0,.374,depth-.242,Y-.487,Y-.11,'wharfLight');
      // A corner cabinet sits *behind* the chairs, following the window
      // return. Tall portions stay to one side, with the horizon visible
      // from the person seated in the centre. Every bay retains a rear aisle.
      function windowRoom(k,s,t,purpose){
         const read=['nook','daybed','window','bench','reader'].includes(purpose);
         const pressCase=ink&&purpose==='typecase',headset=purpose==='flags'&&feature==='summit';
         const proofs=ink&&(purpose==='paper'||purpose==='dryer'||purpose==='rollers');
         const catering=dining&&(purpose==='supper'||purpose==='banquet'||purpose==='pairs');
         const charts=purpose==='chart'||purpose==='atlas'||purpose==='mapseat'||purpose==='channel';
         const desk=['desk','relay','pilot','atlas'].includes(purpose);
         const priority=read||pressCase||headset||proofs||catering||charts;

         const side=read? (xSide(purpose,k)):i%2?1:-1;
         function xSide(p,k){return p==='nook'||p==='reader'?1:k===0?-1:k===2?-1:i%2?1:-1}
         const target=pressCase||headset||proofs;
         const show=priority||k===1||k===2&&!desk;
         if(!show)return;
         // The low dresser is held clear of the projecting wall spur at
         // x = X - 2.53. Leave a wider return where the chair sits forward.
         const offset=desk?2.247:read?1.639:2.188;
         const edgeX=s*(X+(s===1?.265:.134));
         const back=t*(Z+offset),width=desk?3.177:catering?3.393:headset?3.151:pressCase?3.716:read?3.965:3.43;
         const dx=width*.5,depth=desk?.372:read?.539:.464;
         const surface=read?.817:target?.884:desk?.711:.948;
         const tallSide=edgeX+side*(dx-.681);
         const tall=target||charts||read||catering||(!desk&&purpose!=='easel');
         const height=tall?Math.min(H-.367,read?2.925:3.022):surface+.492;
         solid(edgeX,back,width,depth,0,surface+.449,'wharfReturn');
         if(tall)solid(tallSide,back,1.339,depth+.037,surface+.449,height,'wharfReturn');
         if(dry)return;
         const v=back-t*(depth*.5),w=width-.166;
         shade(edgeX,floorY+.012,back,width*1.518,1.097);
         pad(edgeX,0,back,w,.91*depth,.12,.06,shadow,walnut);
         pad(edgeX,.119,back,width-.042,depth-.049,surface-.199,.067,wood45,walnut);
         pad(edgeX,surface-.096,back,width-.027,depth-.011,.024,.051,gold,bronze);
         pad(edgeX,surface-.077,back,width,depth,.077,.058,warm?0xe2c8a7:bone,stone);
         const panelCount=pressCase||desk?4:5;
         for(let j=0;j<panelCount;j++){
            const u=edgeX-w*.5+(j+.5)*w/panelCount;
            B(u,surface*.519,v+.012*t,w/panelCount-.019,surface-.285,.033,(j+i)%3===1?trim:wood45,walnut);
            B(u,surface-.219,v-.018*t,.183,.033,.031,gold,bronze);
            if(target||charts)B(u,.26,v-.017*t,.138,.057,.012,cotton,linen)
         }

         if(tall){
            B(tallSide,(height+surface)/2,back+t*(depth*.5-.044),1.297,height-surface,.059,trim,linen);
            for(let j of both){
               B(tallSide+j*.638,(height+surface)/2,back,.066,height-surface,depth+.003,wood45,walnut);
               B(tallSide+j*.637,(height+surface)/2,v-.004*t,.019,height-surface,.017,gold,bronze)
            }
            B(tallSide,height-.031,back,1.339,.066,depth+.042,wood45,walnut);
            B(tallSide,height-.079,v+.04*t,1.217,.029,.044,sun,lit);
            // Backlit cases have three real shelves with vessel sets,
            // passenger binders, printer's paper, or a single display print.
            if((read&&(!desk&&(purpose==='window'||purpose==='reader')))||target){
               B(tallSide,height-.866,back,1.09,1.45,.062,0xd4bb8b,walnut);
               const tex=poster45(purpose,target);
               R8.printOn(m.parent,tex,tallSide,height-.866,back-t*.036,1.012,1.372,t===1?PI:0,false);
               const tagY=(height+surface)*.5;
               for(let j of both)B(tallSide+j*.414,tagY,back+t*.136,.029,height-surface,.172,wood45,walnut);
               for(let j=0;j<4;j++)B(tallSide,surface+.034+j*.049,back,.651,.05,.309,j%2?cotton:trim,linen,0,[0,j*.071,0])
            }else{
               const step=(height-surface-.044)/4;
               for(let j=0;j<4;j++){
                  const y=surface+j*step;
                  if(j)B(tallSide,y-.019,back,1.267,.038,depth-.036,wood45,walnut);
                  if((j+1)%2===0&&catering||read&&j===1||charts&&j===2){
                     for(let c of both){
                        const x=tallSide+c*.262,z=back-.03*t;
                        spin(m,x,y,z,[[.105,0],[.105,.026],[.13,.082],[.128,.16],[.063,.198],[.074,.224],[.074,.235],[.053,.235],[.052,.193]],c<0?cotton:0x72a093,plain,12);
                        shade(x,y+.002,z,.429,.367)
                     }
                  }else{
                     const n=j===0?5:8,ww=1.088/n;
                     for(let a=0;a<n;a++){
                        const u=tallSide+(a-(n-1)*.5)*ww;
                        const h=(step-.063)*(.627+.341*hash(i+3*j,11*a+k));
                        const col=[cotton,0x984f3c,0x344455,trim,0x947358,0xc89c5e][(j*3+a+i)%6];
                        B(u,y+h*.5,back,ww-.016,h,depth*.768,col,linen);
                        if(a%2||j===0)B(u,y+h*.701,back-.388*depth*t,ww*.62,.044,.014,cotton)
                     }
                  }
               }
            }
         }
         // Framed seaward end and a low sill. No full-height panel across
         // the windows and no tall loose objects on the unguarded side.
         const sill=tall?edgeX-side*.649:edgeX,span=tall?width-1.402:width-.158;
         const rail=back+t*(depth*.5-.068);
         if(tall){
            const tail=sill-side*(span*.5-.101),cap=height-.062;
            for(let j=0;j<3;j++){
               const u=tail+side*.079*j;
               B(u,(height+surface)/2,rail,.04,height-surface,.109,j===1?gold:wood45,j===1?bronze:walnut)
            }
            B(sill,cap,rail,span+.171,.106,.142,wood45,walnut);
            B(sill,cap-.067,rail,span-.161,.033,.062,sun,lit);
            B(sill,surface+.17,rail,span,.335,.111,trim,linen);
            if(catering||layout==='rest'||ink){
               const folds=8,h0=cap-.587;
               const point=(k,y)=>[sill+span*(k/(folds*4)-.5),h0+.528*y+.018*sin(.927*k),rail+sin(k*PI*.5)*.06];
               for(let j=0;j<folds*4;j++)Q(point(j,0),point(j+1,0),point(j+1,1),point(j,1),j%4===0?0xd3b086:cotton,linen)
            }
         }
         const endX=sill-side*(span*.5-.357);
         if(desk||catering||read||target){
            HarborStudio103.sprig(m,endX,surface,back,catering?.94:.868,read?trim:cotton);
            for(let j=0;j<3;j++){
               const u=sill+side*(span*.5-.409);
               for(let e=0;e<=j;e++)D(u-side*j*.213,surface+.035+e*.06,back,.092,.067,(j+e)%2?cotton:trim,plain,12)
            }
         }else{
            for(let j=0;j<3;j++)HarborStudio103.folded(m,sill+(j-1)*.571,surface,back,j===1?trim:0x926346)
         }
         // An independent suspended track follows the cabinet, below the
         // structural slab. Its uprights clear the existing lantern shade.
         const h=H-.189;
         for(let p of both){
            B(edgeX+p*1.13,h+.098,back,.023,.204,.028,navy);
            B(edgeX+p*1.13,h-.095,back,.139,.194,.149,navy);
            B(edgeX+p*1.13,h-.195,back,.115,.019,.11,sun,lit)
         }
         B(edgeX,h,back,width,.076,.079,trim,brushed)
      }
      function poster45(purpose,edition){
         const title=purpose==='flags'?'同声传译':ink?'潮版工房':dining?'海味小宴':club?'远帆':use;
         return R8.canvasTexture(286,388,(ctx,w,h)=>{
            const text=HarborStudio103.ink;
            const gold='#eebc7f',teal='#1d4850',sea='#478682',red='#bd6242',pale='#ffedce';
            ctx.fillStyle=edition?pale:teal;ctx.fillRect(0,0,w,h);
            ctx.fillStyle=edition?red:gold;ctx.beginPath();ctx.arc(184,154,44,0,TAU);ctx.fill();
            for(let j=0;j<5;j++){
               ctx.beginPath();ctx.moveTo(0,192);
               for(let k=0;k<42;k++){
                  const a=k/41;
                  ctx.lineTo(a*w,186+j*24+20*sin(a*3.91+j*1.07+i*.83)+9*sin(a*14.21+j))
               }
               ctx.lineTo(w,318);ctx.lineTo(0,318);ctx.closePath();
               ctx.fillStyle=[sea,teal,edition?red:gold,sea,teal][j];ctx.fill()
            }
            ctx.strokeStyle=edition?teal:pale;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(93,104);ctx.lineTo(93,248);ctx.stroke();
            for(let j of both){
               ctx.beginPath();ctx.moveTo(93+j*5,119);ctx.quadraticCurveTo(103+j*30,177,93+j*69,228);ctx.lineTo(93+j*5,224);ctx.fillStyle=j<0?red:pale;ctx.fill()
            }
            ctx.beginPath();ctx.moveTo(14,233);ctx.lineTo(168,233);ctx.lineTo(142,255);ctx.lineTo(51,255);ctx.fillStyle=gold;ctx.fill();
            text(ctx,title,19,48,30,edition?teal:pale,248,600);
            text(ctx,String(i+1).padStart(2,'0')+'   /   '+b.en.replace(/ +/g,' '),18,76,15,edition?red:gold,252);
            text(ctx,service,18,361,22,edition?teal:pale,249,500)
         },title+' · 印记')
      }
      for(let k=0;k<4;k++)windowRoom(k,k%2?1:-1,k<2?-1:1,spec[k])
   }
   function partitions(){
      // Four characters in bay order: g glazed study, w library, f fins,
      // t transverse reveal, b low banquet back, p framed alcove, - open.
      const run={foyer:'gt-f',watch:'pgfp',library:'wgtw',yard:'ftgp',suite:'gwpb',forum:'tpgf',lab:'pggt',
         signal:'fgpt',chart:'gpwg',saloon:'bgt-',rest:'bpbf',weather:'tfgp',gallery:'w-pt',view:'-ftb',atelier:'fwgt'}[layout];
      const names=bays.split(' ');
      for(let n=0;n<4;n++){
         const s=n%2?1:-1,t=n<2?-1:1,v=t*Z,x=s*X,k=run[n];
         const q=s*(X-(id==='signal'?2.428:2.527)),L=k==='w'?4.067:k==='g'?3.693:2.959;
         const tall=k==='w'||k==='g'||k==='p';
         if(k!=='-'&&k!=='t'){
            const ht=k==='b'?1.207:k==='f'?H-.398:H,half=L/2;
            covers(q,v,.265,L,ht);
            B(q,.122,v,.237,.244,L,0x685546,walnut);
            B(q,.211,v,.25,.027,L-.04,gold,bronze);
            B(q,ht-.113,v,.231,.226,L,k==='f'?oak:bone,walnut);
            for(let j of both)B(q,ht*.5,v+j*(half-.054),.198,ht,.108,oak,walnut);
            if(k==='f'){
               for(let j=-6;j<=6;j++)B(q,ht*.5,v+j*.204,.164,ht-.389,.062,oak,walnut,0,[0,s*.46,0])
            }else{
               const opaque=k==='w'||k==='b';
               B(q,ht*.5,v,opaque?.148:.039,ht-.429,L-.156,opaque?k==='w'?bone:a:ice,opaque?linen:lowE);
               if(!opaque){
                  for(let j of [1.094,1.238,1.669])B(q,j,v,.046,j===1.238?.091:.032,L-.135,bone,linen);
                  B(q,ht-.505,v,.156,.638,L-.189,a,linen)
               }else if(k==='w'){
                  B(q-s*.081,1.73,v,.021,1.416,2.237,navy,walnut);
                  if(!dry)HarborStudio103.art(m.parent,q-s*.094,1.73,v,2.097,1.306,39+i+n,-s*PI/2)
               }
               if(k==='p'){
                  const zz=v+t*(half-.264);
                  B(q+s*.605,ht/2,zz,1.214,ht,.157,0xcdb491,walnut);
                  solid(q+s*.606,zz,1.215,.169,0,ht)
               }
               if(tall)B(q-s*.085,ht-.242,v,.051,.036,L-.199,sun,lit)
            }
         }
         if(k==='t'||k==='p'||layout==='suite'&&t<0){
            // Short angled return on the aisle side of the bay. Keep the
            // operator's place between the desk chairs and well off the fin.
            const zz=t*(Z-2.229),u=s*(2.227+.144*(n%2)),ang=s*t*.176;
            const width=1.762;
            angular(u,zz,width,.146,H,ang,k==='p'?a:bone,k==='p'?linen:stone);
            B(u,H-.102,zz,width+.084,.201,.219,oak,walnut,0,[0,ang,0]);
            for(let j of both)B(u+j*.812*cos(ang),H/2,zz-j*.812*sin(ang),.039,H,.191,gold,bronze,0,[0,ang,0]);
            B(u,.116,zz,width,.231,.19,0x86796a,brushed,0,[0,ang,0])
         }
         if((k==='g'||k==='p')&&n<2){
            const label=['relay','atlas','desk','pilot'].includes(names[n])?'航迹回放':talks?'会商席':use;
            if(!dry)tag(q-s*.064,1.663,v,1.546,-s*PI/2,label,(i+1)+'F   /   '+service)
         }
         // Distinct dropped ceilings make the side rooms legible from outside.
         const V=t*(d*.5-.442),drop=k==='w'?.747:light==='beam'?.568:.316;
         if(k!=='-'&&k!=='b'){
            B(x,H-.081,V,4.337,.151,.181,steelBlue,brushed);
            B(x,H-.124-drop*.5,V,4.21,drop,.02,bone,linen);
            B(x,H-.127-drop,V,4.241,.029,.04,oak,walnut);
            solid(x,V,4.354,.197,H-.15-drop,H,'wharfLight')
         }
         if(light==='orbit'||light==='cloud'){
            D(x,H-.116,v,1.342,.168,light==='orbit'?bone:0xf0dcc1,stone,18);
            D(x,H-.202,v,1.222,.047,navy,brushed,18);
            D(x,H-.226,v,1.191,.011,light==='orbit'?sun:bone,light==='orbit'?lit:linen,18);
            solid(x,v,2.689,2.689,H-.237,H,'wharfLight');
            if(light==='cloud')pendant(x,v)
         }else if(light==='truss'){
            for(let k of both){
               const V=v+k*.932;
               for(let j of [H-.063,H-.41])B(x,j,V,4.327,.071,.09,tin,brushed);
               for(let j=-4;j<=4;j++)B(x+j*.47,H-.231,V,.587,.045,.061,steelBlue,brushed,0,[0,0,j%2?.632:-.632]);
               B(x,H-.452,V,3.648,.039,.063,sun,lit);
               solid(x,V,4.337,.103,H-.474,H,'wharfLight')
            }
         }else{
            const beam=light==='beam',rail=light==='line';
            B(x,H-.078,v,4.367,.154,3.117,beam?0xb18d69:0xd9d6cc,beam?walnut:linen);
            for(let j=-2;j<=2;j++){
               const u=x+j*.77;
               B(u,H-.176,v,beam?.119:.043,beam?.158:.044,3.029,rail?tin:beam?0x865f43:bone,beam?walnut:brushed);
               if(Math.abs(j)===1&&!rail)B(u,H-.287,v,beam?.068:.49,beam?.049:.207,beam?2.857:2.426,sun,lit)
            }
            solid(x,v,4.389,3.143,H-(beam?.318:.393),H,'wharfLight');
            if(rail)hanging(x,v,3.391)
         }
      }
      // A shorter cross-ceiling forms a doorway between the entry and the
      // work floor. All signage is above the jump and arrival volumes.
      // Split the sightline with a door-height timber lining. The actual
      // walking envelope remains 2.60 m wide even in the smallest gallery.
      const gate=layout==='library'||layout==='forum'||layout==='lab'||layout==='suite'||layout==='foyer';
      const spot=layout==='foyer'||feature==='agency'?Z-.469:layout==='view'?-Z+.608:layout==='forum'?2.813:light==='orbit'?-2.882:3.375;
      const edge=layout==='suite'?1.917:layout==='foyer'?1.803:layout==='forum'?1.576:1.366;
      if(gate){
         // Back out of the existing angled jamb rather than placing a second
         // one in the same bay. A framed clear side light filters each wing.
         for(let s of both){
            const U=s*(edge+.104),v=spot+(s<0?-.557:feature==='stage'?.524:.118),h=H-.307;
            const n=(s===1&&layout==='lab')||(s===-1&&layout==='suite')?3:1;
            B(U,h*.5,v,.178,h,.34,0x936f4a,walnut);
            B(U-s*.091,h*.5,v,.027,h,.177,gold,bronze);
            B(U,h*.5,v+.172,.042,h-.293,.019,sun,lit);
            B(U,H-.183,(v+spot)/2,.242,.368,.862,oak,walnut);
            solid(U,v,.244,.379,0,h);
            solid(U,(v+spot)/2,.244,.886,h-.112,H,'wharfLight');
            if(n>1){
               for(let k=1;k<=n;k++)B(U+s*k*.119,h/2,v,.041,h,.197,0xb49372,walnut);
               solid(U+s*.214,v,.398,.206,0,h)
            }
         }
      }
      const V=spot;
      const clear=H-.759;
      B(0,H-.197,V,6.042,.396,.679,light==='truss'?tin:bone,stone);
      for(let j of both)B(0,H-.392,V+j*.25,5.843,.063,.058,sun,lit);
      B(0,clear+.336,V,3.321,.683,.183,a,linen);
      if(!dry){
         const flip=V>0?1:-1;
         tag(0,clear+.331,V+flip*.123,2.698,flip>0?0:PI,(i+1)+'F  '+use,service+'    /    '+b.en)
      }
      solid(0,V,6.063,.689,clear-.018,H,'wharfLight');
      // Break the long open apron on the non-service side into a workroom.
      // Keep both passages behind the counter and the staff coordinate free.
      const sign=layout==='foyer'||layout==='suite'||layout==='lab'&&feature!=='city'?1:-1;
      const len=mx-6.227;
      const zi=sign*(Z*.481+.046),u=-mx+len/2+.236;
      if(len>1.8){
         const h=layout==='view'?1.159:layout==='saloon'?1.334:H-.441;
         B(u,.428,zi,len,.856,.163,oak,walnut);
         B(u,(h+.821)/2,zi,len,h-.826,.037,ice,lowE);
         for(let k of both)B(u+k*(len*.5-.056),h/2,zi,.116,h,.169,navy,brushed);
         B(u,h,zi,len,.057,.176,gold,bronze);
         solid(u,zi,len,.174,0,h+.03)
      }
      // Underfoot the brass line follows the lift axis. The high-pile
      // carpet ends at the flush floor inlay, before any door threshold.
      const y=floorY-.003;
      for(let k of both){
         const W=mx-2.09,x=k*(2.07+W/2);
         const tone=layout==='yard'||layout==='lab'?0xc7d4d0:gallery?0xe4dac7:layout==='signal'?0x9eafb2:0xd8c6ae;
         B(x,y,0,W,.005,2*mz,tone,layout==='yard'?stone:linen);
         B(k*2.047,y+.001,0,.034,.006,2*mz,0xb19972,bronze);
         if(light==='beam'||light==='truss')for(let j=-3;j<=3;j++)
            B(x,y+.003,j*mz*.243,W,.002,.015,0x9e998a,brushed)
      }
   }
   const names=bays.split(' ');
   partitions();bays45();station();serviceReturn();market();
   if(feature==='summit')listening45(X-1.992,-Z);
   const west=annex==='shelf'||annex==='canvas'||annex==='mic'?1.847:.927;
   display(annex,-mx+west,0);
   for(let n=0;n<4;n++){
      const s=n%2?1:-1,t=n<2?-1:1,x=X*s,z=t*Z,k=names[n];
      if(['desk','relay','atlas','pilot'].includes(k))workstation(k,x,z+(t<0?-.225:-.541));
      else if(['window','bench','nook','reader','daybed'].includes(k))loungeBay(k,x,z,t);
      else display(k,x,z)
   }
   if(layout==='rest'||layout==='foyer'||layout==='saloon'||layout==='view'){
      plant(-mx+.121,Z+.986,true);plant(mx-.179,-Z-1.179)
   }
   if(!['optic','scope','binocular'].includes(feature)){
      solid(mx+.816,0,.238,3.447,.876,2.978,'display');
      sessionPanel103()
   }
   shade.end()
 }
// Harbour desks. All drawing, button bindings and puzzle state live only in the open sheet.
const playWharf=(()=>{
 const memory=new Map();
 const ink='#153e56',sea='#158b99',red='#d45843',gold='#ffca77',cream='#fff7df',mist='#b9e4e0';
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
 const path=(d,c,stroke='none',width=1)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`;
 const label=(x,y,value,c=cream,size=16)=>`<text x="${x}" y="${y}" font-family="system-ui,sans-serif" font-size="${size}" font-weight="600" text-anchor="middle" fill="${c}">${value}</text>`;
 const at=(x,y,art,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
 const seq=(n,f)=>Array.from({length:n},(_,k)=>f(k));
 const draw=(n,f)=>seq(n,f).join('');
 const pick=(name,fn,active=false)=>[name,fn,active];
 const titles={harborlab:'排定航线',salon:'三联画配色',press:'套色印刷',expo:'编排展位',shells:'配餐出单',signal:'旗语接力'};
 return function playWharf(b,i){
   const key='twinberry.wharf10.'+(Citizen.online?'room.':'solo.')+(Citizen.profile?.guest?'guest':Citizen.profile?.id||'guest')+'.'+b.id+'.'+i;
   let total=memory.get(key)||0;
   try{const v=Number(localStorage.getItem(key));if(Number.isSafeInteger(v)&&v>total&&v<1e8)total=v}catch(_){}
   let level,seed,won=false;
   const rand=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)*n/4294967296)|0;
   function shuffle(a){for(let j=a.length-1;j>0;j--){let k=rand(j+1);[a[j],a[k]]=[a[k],a[j]]}return a}
   Trips.menu(b.title+' · '+titles[b.id],'<div id="wharfDesk" style="font-size:14px;line-height:1.6;font-variant-numeric:tabular-nums"></div>');
   const root=$('wharfDesk');
   function paint(svg,note,actions,msg='',success=''){
     if(success&&!won){
       won=true;total++;memory.set(key,total);
       try{localStorage.setItem(key,String(total))}catch(_){msg='本次成绩暂存在游戏里。'}
       chime()
     }
     const prev=root.contains?.(document.activeElement)?document.activeElement.id:'';
     if(won)actions=[pick('再接一单',begin,true),pick('收工',closeSheet)];
     root.innerHTML=`<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:3px;color:#436463;font-size:13px;margin-bottom:8px"><span>${i+1}F　${b.floors[i]}</span><span>${['初试','进阶','熟练'][level]}　已完成 ${total} 单</span></div>
       <svg aria-hidden="true" viewBox="0 0 360 150" style="display:block;width:100%;border-radius:13px;background:${ink}">${svg}</svg>
       <div role="status" style="padding:9px 0 10px">${success?'<b>✓ '+success+'</b>':note}${msg?'<div style="color:#9d422e">'+msg+'</div>':''}</div>
       <div style="display:grid;grid-template-columns:repeat(${actions.length===3||actions.length>4?3:2},minmax(0,1fr));gap:7px">
       ${actions.map(([text,fn,active],k)=>`<button type="button" id="w10choice${k}" style="padding:7px 3px;min-height:44px;line-height:1.3;gap:4px;touch-action:manipulation;opacity:${fn?1:.52}" ${active?'class="principal"':''} ${!fn?'disabled aria-disabled="true"':''}><span style="opacity:.72;font-size:11px;border:1px solid currentColor;line-height:15px;min-width:16px;border-radius:50%">${k+1}</span>${text}</button>`).join('')}</div>`;
     const btns=Array.from(root.querySelectorAll('button'));
     btns.forEach((btn,k)=>btn.onclick=actions[k][1]||null);
     root.onkeydown=e=>{
       if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
       const button=btns[Number(e.key)-1];if(button){e.preventDefault();button.click()}
     };
     (btns.find(q=>!q.disabled&&q.id===prev)||btns.find(q=>!q.disabled))?.focus({preventScroll:true})
   }
   function begin(){
     won=false;level=Math.min(2,total);seed=(i+1)*53201+total*142991;
     ({harborlab:route,salon:salon,press:print,expo:expo,shells:meal,signal:flags})[b.id]()
   }
   // Backwards cost propagation gives a reachable budget for every shuffled chart.
   function route(){
     const n=4+level,fees=seq(n,()=>seq(3,()=>rand(8)+1)),rows=['北','中','南'],track=[];
     let values=[0,0,0];
     for(let col=n-1;col>=0;col--){
       const c=fees[col].map((v,j)=>v+values[j]);values=[Math.min(c[0],c[1]),Math.min(...c),Math.min(c[1],c[2])]
     }
     const tank=values[1]+2-level;
     function render(msg=''){
       const spent=track.reduce((s,q,k)=>s+fees[k][q],0),end=track.length===n,here=track.at(-1)??1;
       const xy=(k,j)=>[46+(k+1)*282/(n+1),32+43*j];
       let board=draw(n+1,k=>draw(3,j=>(k||j===1)?draw(3,q=>(k<n||q===1)&&Math.abs(q-j)<=1?path('M'+xy(k-1,j)+'L'+xy(k,q),'none','#386078',1.4):''):''));
       board+=path('M46 75'+track.map((j,k)=>'L'+xy(k,j)).join('')+(end?'L328 75':''),'none',gold,4);
       board+=dot(46,75,16,sea)+label(46,80,'港')+dot(328,75,16,sea)+label(328,80,'湾');
       board+=draw(3,j=>label(15,37+43*j,rows[j],mist,14)+draw(n,k=>{
         const [x,y]=xy(k,j),live=track.length===k&&Math.abs(here-j)<2;
         return dot(x,y,14,track[k]===j?gold:live?cream:'#2a526b')+label(x,y+5,fees[k][j],track[k]===j||live?ink:cream)
       }));
       const actions=rows.map((name,j)=>pick(name+'线 '+(fees[track.length]?.[j]??''),!end&&Math.abs(j-here)<2?()=>{track.push(j);render()}:null));
       actions.push(pick('撤回',track.length?()=>{track.pop();render()}:null),pick('重排',()=>{track.length=0;render()}));
       paint(board,`油耗 ${spent} / ${tank}。从港向右逐列选点，保持航线或换到相邻一行。数字是该点油耗。`,actions,
         spent>tank?'已超出预算，撤回一步或重排航线。':msg,end&&spent<=tank?'抵达月牙湾，余油 '+(tank-spent)+' 格。':'')
     }
     render()
   }
   function salon(){
     const colors=[mist,'#f39c76',gold,'#878ec0'],names=['潮青','柿红','贝黄','藤紫'],parts=['天空','山岬','海面'];
     const goal=shuffle([0,1,2,3]).slice(0,3),now=goal.slice();
     function change(j,n){now[j]=(now[j]+n)%4;if(j<level)now[j+1]=(now[j+1]+n)%4}
     for(let j=0;j<3;j++)change(j,1+rand(3));
     function art(a){
       return box(0,0,144,92,colors[a[0]])+dot(107,25,15,cream)+path('M0 57L27 26L58 55L80 40L144 67V91H0Z',colors[a[1]])+
       path('M0 61Q45 52 72 62T144 57V92H0Z',colors[a[2]])+draw(3,j=>box(12+j*24,67+j*6,32,2,cream,1))+box(47,0,3,92,ink)+box(96,0,3,92,ink)
     }
     function render(){
       const ok=now.every((v,j)=>v===goal[j]);
       const board=at(18,17,art(goal))+at(198,17,art(now))+label(90,133,'馆藏样稿',mist,15)+label(270,133,'展墙试色',gold,15);
       const actions=parts.map((s,j)=>pick(s+' · '+names[now[j]],()=>{change(j,1);render()},now[j]===goal[j]));
       paint(board,'按天空、山岬、海面依次换成 '+goal.map(v=>names[v]).join('、')+'。'+['每次换一种颜色。','换天空时山岬也会变色。','换天空会带动山岬，换山岬会带动海面。'][level],actions,'',ok?'《海与岬》三联画已上墙。':'')
     }
     render()
   }
   function print(){
     const drift=n=>(1+rand(n))*(rand(2)?1:-1),plates=seq(level?2:1,()=>[drift(level+1),drift(level+1)]);let current=0;
     function cross(c){return draw(4,j=>at(34+j%2*292,24+Math.floor(j/2)*102,path('M-8 0H8M0 -8V8','none',c,2)))}
     function render(){
       const [x,y]=plates[current],ok=plates.every(([u,v])=>!u&&!v);
       let board=box(0,0,360,150,cream)+cross(ink)+path('M95 98H267L250 114H121Z M173 15H177V97H173Z',ink)+draw(3,j=>path('M85 '+(119+7*j)+'q13 -6 26 0t26 0t26 0t26 0t26 0t26 0t26 0','none',ink,1.2));
       for(let j of [1-current,current]){
         if(!plates[j])continue;
         const [u,v]=plates[j],c=j?red:sea;
         board+=at(8*u,7*v,(j?dot(229,44,19,c)+path('M182 32L224 92H182Z',c):path('M169 18L108 92H169Z',c))+(j===current&&!ok?cross(c):''))
       }
       function move(dx,dy){return ()=>{plates[current]=[Math.max(-3,Math.min(3,x+dx)),Math.max(-3,Math.min(3,y+dy))];render()}}
       const actions=[pick('← 左',move(-1,0)),pick('右 →',move(1,0)),pick('↑ 上',move(0,-1)),pick('↓ 下',move(0,1))];
       if(plates.length>1)actions.push(pick('换色版',()=>{current=1-current;render()},true));
       const tag=(v,a,b)=>v?(v>0?a:b)+Math.abs(v)+' 格':'已齐';
       paint(board,`${current?'朱红':'海青'}版偏移（${tag(x,'偏右','偏左')}，${tag(y,'偏下','偏上')}）。移动色版，让四角十字对准底稿。${plates.length===2?'两版都需归零。':''}`,actions,'',ok?'揭纸完成，收下一张《起帆》版画。':'')
     }
     render()
   }
   function expo(){
     const n=4+level,names=['灯塔','织帆','船模','摄影','海图','贝雕'].slice(0,n),order=shuffle(seq(n,j=>j)),placed=[];
     const clues=shuffle(seq(n-1,j=>names[order[j]]+'紧邻'+names[order[j+1]]+'左侧'));
     function render(){
       const step=302/n;
       const board=label(180,24,'海流展厅　·　主通道',mist,15)+draw(n,k=>{
         const x=29+k*step,q=placed[k];
         return box(x,37,step-4,69,q===undefined?'#39637c':mist,4)+label(x+step/2-2,62,k+1,q===undefined?cream:ink)+label(x+step/2-2,88,names[q]||'·',ink,15)
       })+path('M31 128H323L312 120M323 128L312 136','none',gold,2);
       const full=placed.length===n,wrong=placed.findIndex((v,j)=>v!==order[j]);
       const actions=names.map((name,j)=>pick(name,placed.includes(j)?null:()=>{placed.push(j);render()}));
       actions.push(pick('撤回',placed.length?()=>{placed.pop();render()}:null),pick('清场',()=>{placed.length=0;render()}));
       paint(board,'从左到右布展。'+clues.join('，')+'。',actions,full&&wrong>=0?'第 '+(wrong+1)+' 展位起需调整。':'',full&&wrong<0?'动线验收通过，海流展厅开馆。':'')
     }
     render()
   }
   function meal(){
     const names=['青花鱼','海苔卷','蒜蓉贝','梅渍藕','鲜虾粥','凉海藻'],prices=seq(6,j=>3+j+rand(3)),tray=[],n=2+level;
     const sample=shuffle(seq(6,j=>j)).slice(0,n);
     const sum=a=>a.reduce((s,j)=>s+prices[j],0),hot=a=>a.filter(j=>!(j%2)).length;
     const food=[
       path('M-24 -3L-12 -7Q-2 -21 24 -3Q2 15 -12 2L-24 6Z',sea)+dot(15,-4,2,ink)+path('M-6 1L-1 -8M1 2L6 -7','none',cream,2),
       draw(3,v=>at(v<2?v*21-10:0,v<2?-10:7,dot(0,0,10,ink)+dot(0,0,7,cream)+dot(0,0,4,red))),
       draw(3,v=>at(v<2?v*21-10:0,v<2?-10:7,dot(0,0,10,gold)+dot(0,0,8,cream)+dot(1,-1,5,'#df8457')+dot(4,1,2,sea))),
       draw(3,v=>at(v<2?v*21-10:0,v<2?-10:7,dot(0,0,10,'#e89684')+draw(5,k=>dot(Math.sin(k*1.257)*5,Math.cos(k*1.257)*5,2,cream)))),
       dot(0,-3,28,cream)+draw(3,v=>at(v<2?v*21-10:0,v<2?-10:7,path('M7 -4C-8 -18 -13 8 6 5','none','#df764e',5)+dot(10,-2,2,sea))),
       draw(5,v=>path('M-15 '+(v*6-14)+'q6 -8 12 -1t18 -3','none',v%2?sea:'#4f744b',4))
     ];
     function render(){
       const w=318/n,ok=tray.length===n&&hot(tray)===hot(sample)&&sum(tray)===sum(sample);
       const board=draw(n,k=>{
         const j=tray[k];
         return at(21+w*(k+.5),65,dot(0,0,37,'#0c2c41')+dot(0,-3,36,j===undefined?'#345c76':cream)+
           (j===undefined?label(0,2,k+1,mist):dot(0,-3,29,'#ebddbc')+food[j]+dot(-7,16,5,'#83af61')+dot(5,-22,5,gold)+label(0,63,names[j],cream,15)))
       });
       const actions=names.map((name,j)=>pick('<span>'+name+'<br><small>'+(j%2?'凉':'热')+' · '+prices[j]+'元</small></span>',()=>{if(tray.includes(j))tray.splice(tray.indexOf(j),1);else if(tray.length<n)tray.push(j);render()},tray.includes(j)));
       paint(board,`客单要 ${n} 道菜，含 ${hot(sample)} 热，共 ${sum(sample)} 元。已配 ${tray.length} 道，${hot(tray)} 热，${sum(tray)} 元。再点一次可撤菜。`,actions,tray.length===n&&!ok?'请换一道菜，核对冷热与金额。':'',ok?'正好 '+sum(tray)+' 元，海风套餐出餐。':'')
     }
     render()
   }
   function flags(){
     const n=3+level,prompt=seq(n,()=>rand(4)),names=['日轮','十字','双浪','斜帆'],answer=[];
     if(prompt.every(q=>q===prompt[0]))prompt[1]=(prompt[1]+1)%4;
     const icons=[box(-25,-20,50,40,cream)+dot(0,0,13,red),box(-25,-20,50,40,sea)+box(-5,-20,10,40,cream)+box(-25,-5,50,10,cream),box(-25,-20,50,40,gold)+box(-25,-13,50,9,ink)+box(-25,4,50,9,ink),box(-25,-20,50,40,red)+path('M-25 -20H25L-25 20Z',cream)];
     function render(show=true){
       const done=answer.length===n,ok=done&&answer.every((q,k)=>q===prompt[k]),line=show?prompt:answer;
       const board=path('M15 34H345','none',mist,1.5)+draw(n,j=>at(180+(j-(n-1)/2)*66,55,box(-28,-29,3,78,cream)+dot(-26.5,-29,4,gold)+(line[j]===undefined?label(0,4,'?',mist):icons[line[j]]+label(0,62,names[line[j]],cream,15))));
       const actions=show?[pick('收旗作答',()=>render(false),true)]:names.map((name,j)=>pick(name,done?null:()=>{answer.push(j);render(false)}));
       if(!show)actions.push(pick('重看',()=>{answer.length=0;render()}));
       paint(board,show?'记住俱乐部从左到右的旗序，收旗后依次升起。':'依次选旗，重现刚才的旗序。',actions,done&&!ok?'旗序不同，点重看再试一次。':'',ok?'船队已收到旗语，接力完成。':'')
     }
     render()
   }
   begin()
 }
})();
 const tasks={harborlab:'排定航线',salon:'三联画配色',press:'套色印刷',expo:'编排展位',shells:'配餐出单',signal:'旗语接力'};
 function lift(b,i){
   Trips.pick(b.title+' · 选层',b.floors.length+' 层　／　'+(i+1)+'F '+b.floors[i]+'　·　顶层有海景露台。',b.floors.map((label,j)=>[
     (j+1)+'F　'+label,j===i?'本层':j===0?'水上骑楼与出入口':(j===b.floors.length-1?'临海露台 · ':'')+briefs103[b.id][j][0],()=>{
       if(i===j)return;
       Lift10.ride({id:b.key,title:b.title,levels:b.levels,from:i+1,to:j+1,x:b.x,z:b.landing,yaw:b.s>0?PI:0,pitch:-.044,depth:1.76,half:1.07,clearance:6.25,slack:1.36})
     },i===j
   ]))
 }
 function slabBox(body,w,d,lo,hi){
   body(0,0,w,d-5,lo,hi,'slab');
   for(let s of both)for(let k=0;k<4;k++){
     const a=(k+.5)*.625;
     body(0,s*(d/2-2.5+a),w-5+2*sqrt(6.25-a*a),.626,lo,hi,'slab')
   }
 }
 function roomSolid(b,i){
   return (x,z,w,d,y,t,k,a=0)=>solid(b.x+b.s*x,b.z+b.s*z,w,d,b.levels[i]+y,b.levels[i]+t,k,a)
 }
 function touch(b,i,x,z,name,fn,range,weight){
   const y=b.levels[i],ax=b.x+b.s*x,az=b.z+b.s*z;
   const e=R8.action(ax,y,az,range,name,fn,()=>abs(P.y-y)<.88,weight);
   actions.push(e);return e
 }
 const foyerStock103={
   harborlab:['航海拾记',['postcard','lens','lamp']],
   salon:['回澜艺品',['lamp','shell','postcard']],
   expo:['设计选品',['shell','lamp','postcard']],
   signal:['船员补给',['sun','water','towel']]
 };
 // Six lookout ends. Keep the full centre of the terrace open for the lift
 // approach. Orientation follows the building, including both south gates.
 function lookout(b,i,m){
    const family=['salon','press','expo'].includes(b.id)?1:0;
    const u=family?-3.185:3.185,v=b.d/2+2.083,y=b.levels[i];
    const x=b.x+b.s*u,z=b.z+b.s*v,j=b.s;
    const title=b.title+(family?' · 海景取景框':' · 航道观景镜');
    if(!m){
       solid(x,z,family?1.069:.721,.729,y,y+1.738,'instrument');
       const point=touch(b,i,u,v-1.061,title,()=>{
          const yaw=j>0?PI:0;
          const s={kind:'wharfView104',title,scope104:!family,buttons:[
             ['KeyQ',family?'切换画幅':'切换镜档',()=>{
                if(family)s.frame=(s.frame+1)%3;
                else Scope104.set(({0:10,10:25,25:50,50:0})[Scope104.ratio]);
                optics.reset()
             }],
             ['KeyR','回正',()=>{s.pan=s.tilt=0;s.frame=0;if(!family)Scope104.set(0)}],
             ['KeyF','留影',()=>Trips.snapshot(title)],
             ['KeyE','离开',()=>Trips.leave(true),'main']
          ],frame:0};
          s.tick=()=>Trips.status(title,family?'Q 换画幅 · F 留影':'Q 切换倍率 · R 回正');
          s.lens=()=>{
             const a=yaw+clamp(s.pan,-1.19,1.19),t=clamp(s.tilt-(i>12?.545:.293),-.926,.311);
             Trips.camera(x,y+1.574,z+.648*j,a,t,family?[53,34,72][s.frame]:63)
          };
          return Trips.begin(s)
       },1.162,.598);
       b.lookout={x,y,z,point,family};return
    }
    const dark=0x25424b,base=0xbe9764;
    const ring=(Y,r,h,c,M=brushed)=>m.disc(u,Y,v,r,h,c,M,22);
    // Cast shoe, hand bolt pattern, flared column and fine adjustment ring.
    spin(m,u,0,v,[[0,0],[.278,0],[.278,.051],[.242,.066],[.193,.073],
       [.149,.137],[.116,.348],[.084,.848],[.084,1.139],[.119,1.183],[.119,1.241],[0,1.241]],dark,brushed,20);
    for(let k=0;k<8;k++){
       const t=k*PI/4;m.disc(u+.226*sin(t),.072,v+.226*cos(t),.019,.024,steel,brushed,6)
    }
    ring(.148,.153,.038,base);ring(1.169,.126,.043,base);
    if(family){
       // Matte board with a stepped aperture, rule-of-thirds notches and
       // separate engraved scales. There is no polygon over the opening.
       m.panel(u,1.236,v,.116,.073,.106,base,brushed);
       for(const k of both){
          m.panel(u,1.453+k*.244,v,1.015,.075,.094,dark,brushed);
          m.panel(u+k*.47,1.453,v,.075,.418,.094,dark,brushed);
          m.panel(u,1.453+k*.216,v-.048,.934,.012,.01,gold,bronze);
          m.panel(u+k*.436,1.453,v-.048,.012,.436,.01,gold,bronze);
          for(let l=-8;l<=8;l++){
             m.panel(u+l*.049,1.453+k*.249,v-.049,.005,l%3?.012:.029,.005,pearl,plain)
          }
       }
       for(const d of both)m.pole([u,1.184,v],[u+d*.307,1.183,v],.016,gold,bronze,8);
       return
    }
    ring(1.239,.164,.042,base);ring(1.291,.138,.061,dark);
    const axis=(x,h,w)=>[u+x,1.543+h-.157*w,v+w];
    m.panel(u,1.287,v,.452,.087,.131,dark,brushed,.019);
    for(let k=0;k<16;k++){
       const a=k*PI/8;
       m.panel(u+.144*sin(a),1.245,v+.144*cos(a),.009,.018,.032,k%4?deep:pearl,plain,0,[0,a,0])
    }
    for(const k of both){
       m.panel(u+k*.199,1.392,v,.059,.341,.113,dark,brushed);
       m.pole(axis(k*.149,0,0),axis(k*.243,0,0),.057,gold,bronze,13);
       const lens=(a,b,r,c,M)=>m.pole(axis(k*.083,0,a),axis(k*.083,0,b),r,c,M,18);
       lens(-.227,.207,.071,steel,brushed);
       lens(-.277,-.219,.047,dark,brushed);
       lens(-.277,-.274,.039,0x183844,brushed);
       lens(-.279,-.278,.037,0x1a485d,lowE);
       lens(-.288,-.277,.048,0x343e42,plain);
       lens(-.293,-.288,.039,0x1c3c48,brushed);
       lens(-.296,-.293,.039,0x366f85,lowE);
       m.bulb(...axis(k*.083+.015,.014,-.296),.009,.005,.003,ice,brushed);
       lens(-.111,.122,.08,dark,brushed);
       lens(.126,.201,.079,base,bronze);
       lens(.201,.309,.081,dark,brushed);
       lens(.31,.315,.074,0x427e94,lowE);
       for(let t=0;t<4;t++)lens(-.208+t*.022,-.199+t*.022,.076,dark,brushed)
    }
    m.pole(axis(-.214,0,0),axis(.214,0,0),.037,deep,brushed,14)
 }
 function readyLevel(b,i){
   const y=b.levels[i],w=b.w,d=b.d/2,D=b.h-.34,u=b.s,v=d-2.34,body=roomSolid(b,i);
   const door=i===0||i===b.floors.length-1;
   if(i)slabBox(body,w,b.d,-.45,0);
   body(0,-d+1.12,4.13,2.44,0,b.h,'wharfLift');
   body(0,-d+2.442,4.03,.235,0,3.452,'wharfLift');
   for(let side of both)body(side*1.81,.05,.079,b.d-5.72,b.h-.529,b.h-.483,'wharfLight');
   if(door){
     body(0,d,3.46,.29,2.87,b.h,'lintel');
     for(let j of both)body(j*1.65,d,.22,.44,0,2.91,'jamb')
   }
   furnishWharf(b,i,dryModel,body,zero);
   const service=touch(b,i,-2,0,b.floors[i]+' · '+briefs103[b.id][i][0]+' / '+tasks[b.id],()=>playWharf(b,i),2.25,.56);
   const elevator=touch(b,i,0,-v+1.76,b.title+' · 电梯',()=>lift(b,i),1.915,.87);
   // Keep the order puzzle on the left. The separate chilled counter
   // faces the central aisle, with one item on each existing tray.
   if(b.id==='shells'){
     const id='wharfShellsF'+(i+1),X=(w*.5-1.16+2.6)*.5;
     const keys=[['fish','berry','milk'],['juice','meal','water'],['coffee','cake','tea']][i];
     partial9.shopfront?.register({id,name:b.title+' · '+b.floors[i],x:b.x+b.s*X,y,z:b.z,a:-b.s*PI/2,
       goods:keys.map((key,k)=>({key,x:(k-1)*1.095,y:1.066,z:.09,tagZ:.35}))});
     touch(b,i,X-1.796,0,'挑选 · '+b.floors[i],()=>partial9.shopfront?.browse(id),2.18,.57)
   }
   if(i===0&&foyerStock103[b.id]){
     const [name,keys]=foyerStock103[b.id],X=(w*.5-1.16+2.6)*.5;
     const id='portEditions'+b.id;
     partial9.shopfront?.register({id,name,x:b.x+b.s*X,y,z:b.z,a:-b.s*PI/2,
       goods:keys.map((key,j)=>({key,x:(j-1)*1.051,y:.95,z:.129,scale:.827,tagZ:.417}))});
     touch(b,i,X-1.826,0,name+' · 挑选实物',()=>{
       const index=clamp(Math.round((P.z-b.z)*b.s/1.051)+1,0,2);
       partial9.shopfront?.browse(id,keys[index])
     },1.909,.573)
   }
   if(b.id==='press'&&i===0){
     const keys=['postcard','shell','postcard','lamp'],X=(w*.5-1.16+2.6)*.5;
     partial9.shopfront?.register({id:'pressGift103',name:'潮版工房 · 手信架',x:b.x-X,y,z:b.z,a:PI,
        goods:keys.map((key,k)=>({key,x:(k-1.5)*.813,y:1.159,z:.397,scale:.644,tagZ:.318}))});
     touch(b,i,X,1.517,'潮版工房 · 挑选手信',()=>partial9.shopfront?.browse('pressGift103'),1.744,.587)
   }
   b.stops.push({service,elevator});
   if(i===b.levels.length-1)lookout(b,i,null)
 }
 // Only instantiate (and label) the floors being inspected. All physical
 // geometry was already registered by readyLevel before the physics pass.
 const liveRooms=new Map();
 function room(b,i){
   const k=b.key+i;
   const held=liveRooms.get(k);
   if(held){liveRooms.delete(k);liveRooms.set(k,held);held.visible=true;return held}
   const g=group(b.floors[i],b.near,0,b.h*i,0),m=boatshop45.workshop(model(g,false)),w=b.w/2,d=b.d/2,H=b.h-.45,v=-d+2.34;
   liveRooms.set(k,g);
   const theme=briefs103[b.id][i][5];
   const brass=['saloon','library','suite','atelier','rest'].includes(theme);
   const pearlCard=['gallery','view','weather','foyer'].includes(theme);
   const bg=brass?'#4c3930':pearlCard?'#ede8dc':'#163548';
   const fg=brass?'#f6ecda':pearlCard?'#183e50':'#faf4df';
   const tag=(x,y,z,width,a,text,sub)=>{
     m.panel(x,y,z,width,.243*width,.055,ink,plain,0,[0,a,0]);
     const tx=R8.canvasTexture(544,132,(p,W,H)=>{
       p.fillStyle=bg;p.fillRect(0,0,W,H);p.fillStyle=fg;p.textAlign='center';
       p.font='600 54px "PingFang SC",sans-serif';p.fillText(text,W/2,66,W-20);
       p.fillStyle=brass?'#e7c886':pearlCard?'#576863':'#9fdde1';p.font='500 26px "Avenir Next","PingFang SC",sans-serif';p.fillText(sub,W/2,110,W-16)
     },text);
     R8.printOn(g,tx,x+.031*sin(a),y,z+.031*cos(a),width,width*.243,a)
   };
   if(i)round(m,0,-.45,0,b.w,b.d,.45,2.5,i%3?0xd8d4c8:0xc0cdce,floorMat,3);
   else round(m,0,-.021,0,b.w,b.d,.035,2.5,0xd6d6cd,floorMat,3);
   round(m,0,H-.014,0,b.w,b.d,.012,2.5,pearl,floorMat,3);
   for(let [a,c] of b.panes){
     span(m,a,c,.147,H-.19,0x72acc1,lowE);
     const len=hypot(a[0]-c[0],a[1]-c[1]);
     let N=Math.ceil(len/2.52);
     for(let j=0;j<N;j++){
       const x=L(a[0],c[0],j/N),z=L(a[1],c[1],j/N);
       m.panel(x,H/2,z,.066,H,.066,deep)
     }
   }
   if(i>0&&i+1<b.floors.length)span(m,[1.66,d],[-1.66,d],.15,H-.15,0x73adc0,lowE);
   const wall=({salon:0x825644,expo:0x426278,signal:0x2c665f,shells:0x7e523e,press:0x565760})[b.id]||0x395468;
   m.panel(0,H/2,v,4.1,H,.077,wall,walnut);
   for(let s of both){
     m.panel(.523*s,1.24,v+.064,1.03,2.48,.052,0xa3b6bf,bronze);
     m.panel(1.108*s,1.267,v+.107,.124,2.534,.162,0x233948);
     m.panel(1.09*s,1.267,v+.207,.021,2.534,.025,led,lit);
     m.panel(1.462*s,1.217,v+.088,.174,.491,.069,ink);
     m.panel(1.462*s,1.25,v+.138,.097,.048,.045,ice,lit);
     m.panel(1.462*s,1.145,v+.138,.097,.048,.045,gold,lit);
     for(let j=0;j<4;j++)m.panel(s*(1.718+.081*j),H/2,v+.069,.036,H,.093,gold,bronze);
     m.panel(1.335*s,.024,-.08,.021,.007,b.d-5.04,gold,bronze);
     m.panel(1.81*s,H-.057,.05,.073,.031,b.d-5.72,led,lit)
   }
   m.panel(0,2.54,v+.132,2.33,.093,.163,ink);
   tag(0,3.052,v+.072,3,0,(i+1)+'F　'+b.floors[i],briefs103[b.id][i][0]+'    /    LIFT');
   furnishWharf(b,i,m,zero,tag);boatshop45.bind(g);
   if(i===b.levels.length-1)lookout(b,i,m);
   m.end();
   for(let o of g.children)if(o.material===floorMat)o.castShadow=true;
   while(liveRooms.size>9){
     let stale=[...liveRooms].find(([key,o])=>!o.visible);if(!stale)break;
     let [key,o]=stale;liveRooms.delete(key);o.removeFromParent();
     for(const r of o.userData.panels103||[])paired103.delete(r.key);
     o.traverse(a=>{
         if(!a.isMesh)return;
         if(a.geometry.userData.boatshop45){a.dispose();return}
         a.geometry.dispose();if(a.material.map?.isCanvasTexture){a.material.map.dispose();a.material.dispose()}
      })
   }
   return g
 }
 function portal(b,m,i){
   const z=b.d/2,y=b.h*i,H=b.h,top=!!i;
   for(let s of both){
     m.panel(s*1.647,y+1.486,z,.202,2.972,.414,gold,brushed);
     m.panel(s*1.48,y+1.433,z+.131,.055,2.866,.19,deep);
     m.panel(s*1.686,y+1.514,z+.224,.043,2.783,.049,led,lit);
     // Glazed bypass leaves in the fully retracted position.
     m.panel(s*2.337,y+1.404,z+.124,1.39,2.785,.024,0x7eafbc,lowE);
     for(let k of both)m.panel(s*2.337,y+1.404+k*1.348,z+.132,1.391,.065,.057,deep);
     m.panel(s*1.778,y+1.15,z+.214,.045,.69,.067,pearl,brushed);
     m.panel(s*2.26,y+1.48,z+.158,1.18,.034,.017,ice)
   }
   m.panel(0,y+2.914,z,3.457,.128,.417,slate);
   m.panel(0,y+2.965+(H-3.33)/2,z,3.35,H-3.33,.16,ink);
   if(top){
     const t=3.06,Y=y+1.14;
     m.panel(0,y-.195,z+t/2,10.02,.39,t,pearl);
     m.panel(0,y-.172,z+t+.012,9.916,.06,.062,ice,lit);
     solid(b.x,b.z+b.s*(z+t/2),10.02,t,F+y-.39,F+y,'slab');
     for(let s of both){
       solid(b.x+s*4.9,b.z+b.s*(z+t/2),.115,t,F+y,F+Y,'rail');
       m.panel(s*4.9,y+.565,z+t/2,.028,1.13,t,ice,lowE);
       m.panel(s*4.9,Y,z+t/2,.103,.072,t,deep)
     }
     solid(b.x,b.z+b.s*(z+t-.06),9.905,.101,F+y,F+Y,'rail');
     m.panel(0,y+.56,z+t-.06,9.827,1.13,.035,ice,lowE);
     m.panel(0,Y,z+t-.06,9.938,.08,.119,deep);
     for(let j=-3;j<=3;j++)m.panel(j*1.635,y+.553,z+t-.06,.051,1.121,.066,slate);
     return
   }
   const w=b.w*.69,h=b.h-.554;
   round(m,0,h,z+1.268,w,4.46,.261,1.27,pearl,plain,4);
   round(m,0,h-.111,z+1.243,w-.37,4.209,.111,1.235,wood,walnut,4);
   for(let s of both){
     let x=s*(w/2-1.45);
     m.disc(x,h/2,z+2.449,.189,h,steel,brushed,10);
     m.disc(x,.128,z+2.449,.311,.256,deep,plain,12);
     m.disc(x,h-.345,z+2.449,.224,.146,gold,brushed,12);
     for(let j=0;j<3;j++)m.panel(s*(3.82+.337*j),h-.125,z+1.47,.093,.04,2.732,led,lit);
     solid(b.x+x,b.z+b.s*(z+2.449),.518,.518,F,F+h,'colonnade');
   }
   m.panel(0,3.211,z+3.163,6.14,1.083,.181,deep);
   m.panel(0,2.671,z+3.19,6.11,.03,.178,led,lit);
   letters(b.near,0,3.214,z+3.267,b.title,b.en,4.872);
   solid(b.x,b.z+b.s*(z+3.163),6.14,.181,F+2.65,F+3.758,'lintel');
   solid(b.x,b.z+b.s*(z+1.268),w,4.46,F+h-.135,F+h+.261,'roof')
 }
 function venue(id,title,en,x,z,w,d,h,s,col,desc){
   const floors=wharfUses[id],n=floors.length,H=n*h,r=2.5,key='portW'+id,
     levels=floors.map((_,i)=>F+i*h),shell=group(title,root,x,F,z,s===1?0:PI),
     near=group(title+' · 门廊',shell),far=group(title+' · 海天线',shell),
     facade=group(title+' · 幕墙',shell),m=model(near),low=model(far,false),coat=model(facade,false);
   const b={id,title,en,key,x,z,w,d,h,s,col,floors,levels,H,shell,near,far,facade,stops:[],panes:[],landing:z+s*(-d/2+4.1)};
   buildings.push(b);
   const A=w/2,B=d/2,top=H-h,curve=shape(0,0,w,d,r,3),tint=new T.Color().setRGB(h/6,hash(w*10,x),.7);
   const skinBody=roomSolid(b,0);
   function pane(a,c,opaque=false){
     let u=a[0],v=a[1],U=c[0],V=c[1];
     const len=hypot(U-u,V-v),t=Math.atan2(v-V,U-u);
     lineBody(skinBody,a,c,opaque?.31:.128,0,H,opaque?'wall':'wharfGlass');
     if(opaque){
       coat.panel((u+U)/2,H/2,(v+V)/2,len+.025,H,.307,col,plain,0,[0,t,0]);
       for(let j of both)m.panel((u+U)/2+j*cos(t)*len*.416,H/2,(v+V)/2-j*sin(t)*len*.416,.072,H,.346,gold,brushed,0,[0,t,0])
     }else{
       b.panes.push([a,c]);span(coat,a,c,0,H,tint,skin)
     }
   }
   sides(curve,(a,c,k)=>{
     if(k===3){
       for(let j of both){
         const q=A-r-1.15;
         pane([j*(A-r),B],[j*q,B],true);
         pane([j*q,B],[j*1.66,B])
       }
       span(coat,[1.66,B],[-1.66,B],h,top-h,tint,skin);
       skinBody(0,B,3.325,.124,h,top,'wharfGlass')
     }else if(k===11){
       pane(a,[-2.118,-B]);pane([-2.118,-B],[2.118,-B],true);pane([2.118,-B],c)
     }else if(k===7||k===15){
       let sign=Math.sign(a[0]),q=B-r;
       pane(a,[sign*A,-1.021*sign]);
       pane([sign*A,-1.021*sign],[sign*A,1.021*sign],true);
       pane([sign*A,1.021*sign],c)
     }else pane(a,c)
   });
   m.panel(0,H/2,-B+1.12,4.13,H,2.44,deep);
   // The full flight of slabs is solid even if the skin is culled.
   for(let i=0;i<n;i++)readyLevel(b,i);
   slabBox(skinBody,w,d,H-.45,H);
   round(coat,0,H-.45,0,w,d,.45,r,steel,plain,3);
   // Recessed sill and structural spandrel behind the vertical blades.
   for(let i=1;i<n;i++)band(m,b,i*h-.353,.413,.042,(i%3?deep:slate));
   const unit=shape(0,0,w+.13,d+.13,r+.065,3);
   sides(unit,([u,v],[U,V],k)=>{
     const count=Math.ceil(hypot(U-u,V-v)/2.42);
     if(k%4!==3)return;
     for(let j=0;j<count;j++){
       let a=L(u,U,j/count),q=L(v,V,j/count);
       if(q>B&&abs(a)<1.93)continue;
       m.panel(a,H/2,q,.105,H,.121,steel)
     }
   });
   portal(b,m,0);portal(b,m,n-1);
   // Recessed entry, balcony and deep canopy stay readable in the horizon pass.
   low.panel(0,h/2,B-.154,3.34,h,.279,ink);
   low.panel(0,top+h/2,B-.154,3.34,h,.277,slate);
   low.panel(0,top-.191,B+1.53,10.02,.38,3.06,pearl);
   low.panel(0,h-.487,B+1.268,w*.69,.311,4.46,pearl);
   for(let j of both){
     low.panel(j*(w*.345-1.45),h*.5,B+2.449,.311,h,.313,steel);
     for(let i=0;i<n;i+=n>10?4:2)for(let q=-2;q<=2;q++){
       Skyline9.lamp(x+q*w*.183,F+(i+.68)*h,z+j*(B+.289),.498,.47,.914)
     }
     Skyline9.lamp(x+2.68*j,F+3.016,z+s*(B+3.29),.849,.31,1.42)
   }
   architectureStyle(b,m,false);architectureStyle(b,low,true);
   m.end();low.end();coat.end();near.visible=false;
   const outside=z+s*(B+5.36),yaw=s>0?0:PI;
   Trips.point(key,title,x,F,outside,yaw,.022,desc,3.11);
   targets[key]={x,y:F,z:outside,yaw,pitch:.022};
   return b
 }
 // Different sections share the same glazing vocabulary. The masonry returns
 // of the curtain wall carry the screens, fins and roof lanterns.
 function architectureStyle(b,m,far){
   const {id,h,H,col}=b,A=b.w/2,B=b.d/2,N=b.floors.length,M=far?1:3;
   const trim=(y,t,r,c,f=0,l=false)=>eave(m,b,y,t,r,c,f,l&&!far,M);
   const rib=(a,c,w,d,tint,material=plain)=>{
     let p=new V(...a),q=new V(...c),v=q.clone().sub(p),mid=p.addScaledVector(v,.5);
     m.primitive(boxG,...mid.toArray(),w,v.length(),d,tint,material,new T.Quaternion().setFromUnitVectors(Y,v.normalize()))
   };
   const roof=(x,z,w,d,base,t,c)=>{
     m.panel(x,H+base+t/2,z,w,t,d,c);
     if(!far)roomSolid(b,0)(x,z,w,d,H+base,H+base+t,'roof')
   };
   if(id==='harborlab'){
     // Paired white keels rising into a split crown. A continuous dark reveal
     // separates each pair from its champagne-coloured inner edge.
     for(let j of both){
       for(let u of both){
         const p=t=>[j*(A+.31+.36*sin(t*PI*2)),t*H,u*(B-2.77-4.62*t+1.67*sin(t*PI*2+j*.7))];
         for(let k=0,n=far?6:16;k<n;k++){
           let a=p(k/n),q=p((k+1)/n);
           rib(a,q,.846,1.156,pearl);
           if(!far)for(let s of both)rib([a[0]+.415*j,a[1],a[2]+.51*s],[q[0]+.415*j,q[1],q[2]+.51*s],.106,.119,s>0?gold:ice,s>0?brushed:lit)
         }
         const a=p(1),v=[j*(A-.36),H+7.22+j*2.5,u*2.972];rib(a,v,.708,1.199,pearl);
         if(!far){
           roomSolid(b,0)(a[0],a[2],1.32,1.23,0,H,'fin');
           roomSolid(b,0)(j*A,(a[2]+v[2])*.5,1.42,1.23+abs(a[2]-v[2]),H,v[1],'roof')
         }
       }
       const peak=H+7.22+j*2.5;
       m.panel(j*(A-.37),peak,0,.725,.62,7.12,pearl);
       for(let i=-2;i<=2;i++){
         m.panel(j*(A-.38),(H+peak)/2,i*1.12,.36,peak-H,.203,steel);
         if(!far)m.panel(j*(A-.173),(H+peak)/2,i*1.12,.047,peak-H,.086,ice,lit)
       }
       if(!far)roomSolid(b,0)(j*(A-.38),0,.99,7.14,H,peak+.31,'roof');
       for(let s of both){
         const end=[s*(A-.46),H+7.16+s*2.5,j*3.11];
         rib([s*(A-2.48),H-.12,j*(B-.26)],end,.586,.724,pearl);
         if(!far)rib([s*(A-2.48),H,j*(B-.26)],[-s*(A-2.48),H-.012,j*(B-.26)],.24,.13,ice,lit)
       }
     }
     for(let i=0;i<=N;i+=8)trim(i===0?h-.32:i*h-.39,i===N?.76:.55,1.19,pearl,0,true);
     if(!far)for(let x of [-8,-6.6,6.6,8])for(let j of both){
       m.panel(x,H/2,j*(B+.214),.211,H,.448,0x96b9c7);
       m.panel(x,H/2,j*(B+.451),.035,H,.039,ice,lit)
     }
     roof(0,0,17.8,9.3,0,2.89,slate);roof(0,.1,13.71,6.58,2.89,1.865,deep);
     for(let s of both){
       roof(5.19*s,1.1,.151,.151,4.755,s<0?6.695:11.88,steel);
       m.disc(5.19*s,H+(s<0?11.41:16.66),1.1,.17,.259,0xff6846,far?plain:lit,6)
     }
   }else if(id==='salon'){
     // Stacked scallops with a continuous curved ceramic sunshade.
     for(let i=1;i<=N;i++){
       const f=(x,z)=>.479*sin(x*.213+i*.972)+.271*cos(z*.223+i*1.273);
       trim(h*i-.424,.668,1.163+.375*cos(i*1.709),pearl,f,true)
     }
     for(let j of both){
       for(let i=-3;i<=3;i++){
         const x=i*3.396,l=H+1.624+1.279*cos(.221*x),u=x+j*1.199;
         rib([x,H-.13,j*(B-1.6)],[u,l,0],.353,.352,pearl);
         if(i<3){
           const v=x+3.396,n=H+1.624+1.279*cos(.221*v);
           m.face([x,H,j*(B-1.62)],[v,H,j*(B-1.62)],[v+j*1.199,n,0],[u,l,0],i%2?0xa5c4d0:0xc3d5de)
         }
       }
       if(!far)for(let k=-6;k<=6;k++){
         const z=k*1.116;
         rib([j*(A+.342),.02,z],[j*(A+.361),H,z-1.45],.446,.164,k%3===0?gold:pearl);
         roomSolid(b,0)(j*(A+.36),z,.436,.24,0,2.9,'fin')
       }
     }
     if(!far)roomSolid(b,0)(0,0,21.4,b.d-2.94,H,H+2.9,'roof')
   }else if(id==='press'){
     // Clear north lights over a working print hall, with copper soffits.
     for(let j=1;j<=N;j++)trim(h*j-.39,.484,j===N?1.04:.506,j===2?copper:pearl,0,j===N);
     for(let i=-2;i<=2;i++){
       const z=i*3.07,t=H+1.53;
       m.face([-A+.96,H,z-1.535],[A-.96,H,z-1.535],[A-.96,t,z+.9],[-A+.96,t,z+.9],pearl);
       m.face([-A+.96,t,z+.9],[A-.96,t,z+.9],[A-.96,H,z+1.535],[-A+.96,H,z+1.535],slate);
       for(let s of both){
         const x=s*(A-.96);
         m.face([x,H,z-1.535],[x,t,z+.9],[x,H,z+1.535],[x,H,z+1.535],steel);
         if(!far)for(let j of both){
           let u=s*(A+.171),q=z+j*.58;
           m.panel(u,H/2,q,.386,H,.128,copper,brushed,0,[0,.37,0]);
           roomSolid(b,0)(u,q,.386,.128,0,H,'fin',.37)
         }
       }
     }
     if(!far)roomSolid(b,0)(0,0,b.w-1.92,15.35,H,H+1.53,'roof')
   }else if(id==='expo'){
     for(let i=0;i<3;i++){
       const y=i*3*h;
       trim(y+3*h-.67,.696,1.44+i*.27,pearl,0,true);
       for(let j of both){
         for(let s of both){
           let x=j*(A+.489);
           rib([x,y,s*7.58],[x,y+3*h,0],.448,.446,pearl);
           rib([s*(A-2.47),y,j*(B+.43)],[s*5.25,y+3*h,j*(B+.43)],.382,.414,pearl);
           if(!far&&i===0){
             roomSolid(b,0)(x,s*7.1,.47,1.48,0,2.6,'fin');
             roomSolid(b,0)(s*(A-3.02),j*(B+.43),1.54,.44,0,2.6,'fin')
           }
         }
       }
     }
     roof(0,0,b.w-7.33,b.d-7.96,0,1.418,slate);
     for(let s of both)for(let j=0;j<5;j++){
       let y=H+1.418;
       m.panel((j-2)*3.74,y+.48,s*3.101,3.579,.135,5.581,0x274550,plain,0,[.147,0,0])
     }
     if(!far)roomSolid(b,0)(0,0,18.724,11.84,H+1.418,H+2.376,'roof')
   }else if(id==='signal'){
     for(let i=1;i<=N;i++)trim(h*i-.375,.382,.65+.13*i,pearl,0,i%3===0);
     roof(-2,0,.256,.256,0,11.229,steel);roof(2.78,1.192,.181,.181,0,7.382,steel);
     for(let j of both){
       let a=[-2,H+10.8,0],c=[j*(A-1.296),H+.161,0];rib(a,c,.065,.065,pearl);
       for(let i=1;i<=7;i++){
         let f=i/8,x=L(a[0],c[0],f),y=L(a[1],c[1],f);
         m.face([x,y,0],[x+.651,y-.241,.179],[x+.753,y-.696,.217],[x,y-.601,.031],[0xf1b554,0xe7edea,0xbd4b3a,teal][i%4])
       }
       rib([j*(A+.425),0,-B+2.51],[j*(A+.425),H,B-2.816],.514,.624,pearl);
       if(!far)roomSolid(b,0)(j*(A+.424),-B+3,.55,1.61,0,2.75,'fin')
     }
     trim(H+.477,.188,1.716,steel,(x,z)=>z*.066,true)
   }else{
     const wave=(x,z)=>.661+.125*abs(x)+.391*cos(.326*z);
     for(let i=1;i<=N;i++)trim(i*h-.41,.484,1.35,i%2?pearl:copper,(x,z)=>.457*sin(x*.217+i),true);
     // Twin folded wings over the dining room.
     for(let j of both)for(let k=0;k<8;k++){
       let x=j*k*(A+1.26)/8,u=j*(k+1)*(A+1.26)/8;
       const p=(v,z)=>[v,H+wave(v,z)+.485*sin(PI*abs(v)/(A+1.26)),z];
       for(let r=0;r<5;r++){
         let z=(B+1.197)*(2*r/5-1),v=z+(B+1.197)*.4;
         m.face(p(x,z),p(u,z),p(u,v),p(x,v),k%3===1?steel:pearl);
         if(!far)rib(p(u,z),p(u,v),.104,.143,copper)
       }
     }
     if(!far)roomSolid(b,0)(0,0,b.w+2.52,b.d+2.394,H+.26,H+2.944,'roof');
     for(let j of both)for(let i=-3;i<=3;i++){
       m.panel(j*(A+.342),H*.5,1.84*i,.624,H,.16,wood);
       if(!far)roomSolid(b,0)(j*(A+.342),1.84*i,.624,.16,0,H,'fin')
     }
   }
 }
 // A tiling of disjoint slabs. Compute the external boundary so that rail
 // breaks coincide exactly with bridge landings, rather than hiding fences.
 const west=[
   [-125,-27,-186,-172],[-125,-88,-215,-186],[-88,-82,-254.65,-186,1],
   [-68,-27,-215,-186],[-115,-71,-172,-141],[-76.1,-71.9,-141,-128.1,1],
   [-76.1,-69,-128.1,-123.9,1],[-62,-40,-172,-163]
 ];
 const east=[
   [44,111,-184,-171],[44,111,-216,-184],[81.62,85.18,-254.81,-216,1],
   [73,106,-171,-142],[54,73,-171,-156],[67.94,72.06,-156,-79.6,1]
 ];
 const paths=[west,east],green=landscapeGroup('港南 · 夹竹桃与海枣');
 function perimeter(rects,fn){
   for(let [l,r,a,b] of rects)for(let vertical of [true,false])for(let s of both){
     const [q0,q1]=vertical?[a,b]:[l,r],x=vertical?s<0?l:r:s<0?a:b;
     let pieces=[[q0,q1]];
     for(let [L,U,A,B] of rects){
       if(abs((vertical?s<0?U:L:s<0?B:A)-x)>.001)continue;
       const [u,v]=vertical?[A,B]:[L,U];
       pieces=pieces.flatMap(([p,q])=>q<=u||p>=v?[[p,q]]:[[p,min(u,q)],[max(p,v),q]].filter(([w,h])=>h-w>.002))
     }
     for(let [p,q] of pieces){
       if(!vertical&&[-254.65,-254.81,-79.6].includes(x)||vertical&&x===-69)continue;
       if(vertical&&q===-79.6)q=-81.38;
       const u=x-.086*s;
       fn(vertical?[u,p]:[p,u],vertical?[u,q]:[q,u],vertical)
     }
   }
 }
 function garden(m,x,z,h,n){
   const a=n*2.399,k=n%2,r=1.16;
   m.disc(x,F+.233,z,r,.466,pearl,plain,12);
   m.disc(x,F+.525,z,r+.055,.152,0xb58c67,ipe,12);
   m.disc(x,F+.612,z,r-.168,.052,0x483128,plain,12);
   solid(x,z,2.224,2.224,F,F+.648,'planter');
   const t=new T.Matrix4().makeRotationY(a).scale(new V(h,h,h)).setPosition(x,F+.471,z);
   green.add(palms[k],leaf,t,0xf1f9d4,22,190);
   green.add(pinnate[k],archipelagoPlants.solidLeaf,t,0xf4fddc,0,22);
   const {lean,h:H,sw}=palms[k].userData.trunk;
   let tip=f=>new V(lean*f*f,H*f,sw*sin(f*PI)).applyMatrix4(t),p=tip(0);
   for(let i=1;i<=6;i++){
     const q=tip(i/6),r=h*(.054-.0035*i);
     solid((p.x+q.x)/2,(p.z+q.z)/2,r+abs(p.x-q.x),r+abs(p.z-q.z),p.y,q.y,'trunk');p=q
   }
   canopyAt(p.x,p.z,h*.379,p.y-h*.238,p.y+h*.266);
   for(let i=0;i<5;i++){
     let f=i*2.4+a,X=x+.65*sin(f),Z=z+.65*cos(f),s=.478+.281*hash(i,n);
     const mat=new T.Matrix4().makeRotationY(f).scale(new V(s,s*.86,s)).setPosition(X,F+.596,Z);
     green.add(archipelagoPlants.shrubs[i%2],archipelagoPlants.shrub,mat,i%2?0xc8e9a7:0xf4ffd4,0,61,false)
   }
 }
 function seat(m,x,z,face){
   for(let s of both){
     m.panel(x+1.025*s,F+.234,z,.119,.47,.629,deep);
     m.panel(x+1.025*s,F+.618,z-face*.259,.118,.718,.135,deep)
   }
   for(let i=-2;i<=2;i++)m.panel(x,F+.485,z+i*.128,2.52,.083,.114,wood,ipe);
   for(let i=0;i<3;i++)m.panel(x,F+.683+.143*i,z-face*.321,2.51,.128,.068,wood,ipe);
   solid(x,z,2.52,.725,F,F+1.03,'bench')
 }
 function lantern(m,x,z){
   Skyline9.lamp(x,F+3.411,z,.85,.21,1.31);
   m.disc(x,F+1.873,z,.067,3.746,deep,plain,7);
   m.disc(x,F+.135,z,.161,.27,slate,plain,8);
   m.disc(x,F+3.411,z,.198,.611,led,lit,9);
   m.disc(x,F+3.726,z,.352,.105,deep,plain,9);
   m.disc(x,F+3.101,z,.243,.12,copper,plain,9);
   solid(x,z,.204,.204,F,F+3.79,'lamp')
 }
 function arcade(m,x,z,w){
   const N=Math.ceil(w/4.6),a=x-w/2;
   for(let i=0;i<=N;i++)for(let j of both){
     const u=a+i*w/N,v=z+1.75*j;
     m.panel(u,F+1.84,v,.116,3.68,.147,deep);
     m.panel(u,F+3.626,z,.175,.225,4.33,slate);
     solid(u,v,.154,.173,F,F+3.706,'colonnade')
   }
   for(let j of both){
     m.panel(x,F+3.625,z+1.83*j,w+.88,.214,.191,slate);
     m.panel(x,F+3.5,z+j*1.794,w+.84,.028,.078,led,lit)
   }
   for(let i=0;i<=N*8;i++)m.panel(a-.43+(w+.86)*i/(8*N),F+3.788,z,.229,.167,4.11,wood,ipe);
   solid(x,z,w+.88,4.33,F+3.489,F+3.879,'roof')
 }
 function tideMark(m,x,z,east){
   // Nested elliptical fins over a polished tidal dial.
   m.disc(x,F+.107,z,1.731,.214,deep,plain,24);
   m.disc(x,F+.259,z,1.572,.113,steel,brushed,24);
   m.disc(x,F+.312,z,1.366,.047,teal,plain,20);
   for(let s of [-1,0,1]){
     const a=s*.82+(east?1.672:.36);
     let last;
     for(let i=0;i<=28;i++){
       let t=TAU*i/28,r=sin(t)*1.161,f=.651*(1-cos(t)),p=[x+cos(a)*r+sin(a)*(.656*s+.526*f),F+.289+(1-cos(t))*(2.568-.46*abs(s)),z-sin(a)*r+cos(a)*(.656*s+.526*f)];
       if(last)m.pole(last,p,.117,s?ice:gold,brushed,5);
       last=p
     }
   }
   solid(x,z,3.074,3.074,F,F+5.52,'sculpture')
 }
 function parasol(m,x,z,shade){
   const c=shade?0x307d91:0xcf7556;
   m.disc(x,F+1.465,z,.061,2.93,deep,plain,7);
   m.disc(x,F+.073,z,.313,.145,deep,plain,9);
   m.disc(x,F+.788,z,.714,.108,wood,ipe,15);
   m.disc(x,F+.685,z,.372,.108,slate,plain,9);
   solid(x,z,1.36,1.36,F,F+.863,'table');
   solid(x,z,.136,.136,F,F+2.93,'post');
   const edge=(a,h=2.479)=>[x+2.121*sin(a),F+h,z+2.121*cos(a)];
   for(let i=0;i<12;i++){
     let a=i*TAU/12,u=(i+1)*TAU/12,p=edge(a),q=edge(u),tip=[x,F+3.135,z],col=i%2?pearl:c;
     m.face(p,q,tip,tip,col);
     m.face(p,edge(a,2.29),edge(u,2.29),q,col);
     m.pole([x,F+2.71,z],p,.021,deep,plain,4)
   }
   solid(x,z,3.99,3.99,F+2.29,F+3.13,'roof');
   for(let j of both){
     const a=x+j*1.145;
     m.panel(a,F+.464,z,.594,.137,.676,c);
     m.panel(a+.264*j,F+.728,z,.084,.494,.652,slate);
     for(let k of both)m.panel(a,F+.208,z+k*.252,.49,.421,.06,wood,ipe);
     solid(a,z,.619,.681,F,F+.979,'chair');
     m.disc(x+j*.51,F+.931,z,.084,.169,pearl,plain,7)
   }
   Skyline9.lamp(x,F+2.565,z,.88,.166,1.43)
 }
 function pier(rects,ix){
   const g=group(ix?'东埠 · 帆影栈桥':'西埠 · 蓝岬栈桥',root),
     near=group('水岸细部',g),mid=group('平台与排架',g),low=group('海堤',g),
     m=model(mid),f=model(near,false),l=model(low,false);
   piers.push({g,near,mid,low,x:ix?77:-77});
   for(let [x,u,z,v,t] of rects){
     const w=u-x,d=v-z,X=(x+u)/2,Z=(z+v)/2;
     m.panel(X,F-.334,Z,w,.532,d,deep);
     m.panel(X,F-.049,Z,w,.098,d,t?0xc99661:0xd5d7d5,t?ipe:tile);
     l.panel(X,F-.354,Z,w,.707,d,steel);
     solid(X,Z,w,d,F-.601,F,'slab');
     const n=Math.ceil(w/10.6),k=Math.ceil(d/10.6);
     for(let i=0;i<n;i++)for(let j=0;j<k;j++){
       let a=x+(i+.5)*w/n,b=z+(j+.5)*d/k,r=t?.289:.456;
       m.disc(a,-.146,b,r,3.323,slate,plain,8);
       m.panel(a,1.186,b,min(4,w-.13),.421,min(d-.13,1.231),ink);
       solid(a,b,2*r,2*r,-1.81,1.441,'pier');
       solid(a,b,min(4,w-.13),min(d-.13,1.231),.975,1.397,'beam')
     }
     if(t&&d>10){
       for(let j of both){
         m.panel(X+j*(w*.5-.24),F+.007,Z,.109,.014,d,slate);
         m.panel(X+j*(w*.5-.153),F+.012,Z,.021,.012,d,ice,lit)
       }
       for(let p=0;p<Math.floor((d-7)/15);p++){
         const a=X+(p%2?-1:1)*(w*.5-.181),b=z+6+p*15;
         lantern(f,a,b)
       }
     }
   }
   perimeter(rects,(a,b,vertical)=>{
     let length=hypot(a[0]-b[0],a[1]-b[1]),N=Math.ceil(length/3.192),p=(f,y)=>[L(a[0],b[0],f),F+y,L(a[1],b[1],f)];
     lineBody(solid,a,b,.114,F-.054,F+1.14,'rail');
     const bar=(o,y,h,d,c,mat=plain)=>o.panel(...p(.5,y),vertical?d:length,h,vertical?length:d,c,mat);
     bar(m,-.189,.163,.235,pearl);bar(m,-.303,.038,.235,ice,lit);
     bar(m,1.111,.069,.098,deep);bar(f,1.158,.048,.097,wood,ipe);
     for(let i=0;i<=N;i++){
       m.panel(...p(i/N,.568),.065,1.135,.065,deep);
       f.panel(...p(i/N,.085),.127,.17,.127,slate)
     }
     for(let j=1;j<=4;j++)bar(f,.22*j,.016,.016,steel)
   });
   const pathZ=ix?-177.9:-178.6,x=ix?77.5:-76,w=ix?65:94;
   m.panel(x,F+.009,pathZ,w,.018,5.45,0x92aabb,tile);
   for(let s of both){
     m.panel(x,F+.021,pathZ+s*2.714,w,.017,.138,ink);
     m.panel(x,F+.021,pathZ+s*2.853,w,.018,.065,gold);
     for(let i=0;i<Math.floor(w/4);i++)f.panel(x-w/2+2+i*4,F+.034,pathZ+s*2.698,.609,.011,.058,led,lit)
   }
   const gardens=ix?[[47,-212],[80,-211],[108,-208],[46.7,-185.4],[77.8,-185],[107,-184],[56,-168],[78,-168.9],[102,-167],[104,-145],[61,-159]]:[
     [-121,-212],[-91,-212],[-64,-212],[-31,-211],[-121,-184],[-94,-184],[-77,-184],[-63,-184],[-32,-184],[-112,-169],[-82,-170],[-112,-145],[-54,-165],[-42,-165]
   ];
   gardens.forEach(([x,z],j)=>garden(m,x,z,5.81+2.18*hash(j,99),j+23*ix));
   for(let [x,z,j] of ix?[[50.3,-185,1],[74,-184.9,1],[60,-168,-1],[99,-169,-1],[62,-159,1]]:[[-118,-184,1],[-91,-184,1],[-60,-184,1],[-35,-184,1],[-109,-169,-1],[-49,-165,-1]])seat(f,x,z,j);
   for(let [x,z] of ix?[[46,-182],[71,-182],[108,-182],[57,-173],[79,-173],[99,-173],[69,-159]]:[[-122,-182.9],[-98,-183],[-80,-183],[-57,-183],[-30,-183],[-111,-174],[-89,-174],[-66,-174],[-40,-174]])lantern(m,x,z);
   if(ix){tideMark(m,65,-164,true);arcade(m,81.89,-188.6,8.11)}
   else{tideMark(m,-57,-167,false);arcade(m,-72,-185.55,14.3)}
   const cafes=ix?[[47.03,-191.8],[75.65,-151],[81.07,-144.55],[97.2,-144.55]]:[[-120.6,-191],[-90.91,-191.9],[-111.3,-160.83],[-110.73,-151.8],[-91.57,-143.79],[-83.9,-143.79],[-52.13,-168.011],[-43.3,-168.88]];
   for(let [i,[x,z]] of cafes.entries())parasol(f,x,z,(i+ix)%3);
   const x0=ix?83.4:-85,z0=ix?-243:-244;
   m.panel(x0,F+3.25,z0,ix?3.548:5.96,.249,.391,deep);
   for(let j of both){
     let a=x0+j*(ix?1.681:2.882);
     m.panel(a,F+1.597,z0,.152,3.19,.255,slate);
     solid(a,z0,.182,.267,F,F+3.25,'colonnade')
   }
   solid(x0,z0,ix?3.548:5.96,.774,F+2.656,F+3.41,'lintel');
   for(let j of both)R8.plaque(near,x0,F+3.093,z0+j*.199,j<0?(ix?'东埠  ·  帆影':'西埠  ·  蓝岬'):'中央港',j<0?(ix?'SAIL QUAY    /    EAST':'BLUE CAPE    /    WEST'):'CENTRAL    HARBOUR',ix?3.233:4.12,j<0?PI:0,{bg:'#14354a',rim:'#96d5dc'});
   m.end();f.end();l.end();near.visible=mid.visible=false
 }
 venue('harborlab','蓝岬航运中心','BLUE CAPE   /   MARITIME',-106,-199,24.4,20.6,4.3,1,0x416982,'西埠 · 在调度台排定进港次序，乘梯上 32 层看山海。');
 venue('salon','回澜美术馆','RIPPLE   /   ART CENTRE',-47,-199,27.6,20.8,4.9,1,0x7994a3,'西埠 · 到展厅为三联画选择颜色，顶层可看潮汐。');
 venue('press','潮版工房','TIDELINE   /   PRINT WORKS',-96,-155.4,22.4,17.4,4.4,-1,0x477588,'西埠 · 体验多色套印，乘梯上楼看海报装帧。');
 venue('expo','海流会展中心','CURRENT   /   EXHIBITION',61,-199,26.2,21,5.1,1,0x427b91,'东埠 · 为滨海设计展编排展位，九楼能俯瞰海峡。');
 venue('shells','贝汐食堂','COQUILLE   /   KITCHEN',90,-156,22.6,17.8,4.4,-1,0x377880,'东埠 · 照顾食客口味，搭配一份渔港鲜食。');
 venue('signal','帆影俱乐部','SEMAPHORE   /   SAIL CLUB',96,-199,20.6,18.4,4.6,1,0x416078,'东埠 · 在旗语台读懂海上信号，再到茶座看帆影。');
 paths.forEach(pier);green.finish();
 // These routes are parallel to the main walk. Visitors yield the entire lane
 // near player or companion. There is no second global crowd or polling task.
 const lanes=[
   [-118,-180.12,-92,-180.12],[-76,-177.29,-36,-177.29],[-86.16,-223,-86.16,-191],
   [-72.82,-165,-72.82,-144],[48,-179.27,76,-179.27],[79,-176.5,105,-176.5],
   [82.56,-243,82.56,-219],[69.19,-146,69.19,-94]
 ];
 const roster=[],visitors=group('双埠 · 访客',root);
 let active=0;
 function guests(t){
   if(abs(P.x)>162||P.z< -287||P.z> -52||abs(P.y-F)>7){
     if(active){for(const g of roster)g.root.visible=g.pad.visible=false;active=0}
     return
   }
   active=0;
   for(let i=0;i<lanes.length&&active<2;i++){
     const [a,b,u,v]=lanes[i],d=hypot(u-a,v-b),f=(t*.996/d+hash(i,121)*2)%2,
       k=1-abs(1-f),x=L(a,u,k),z=L(b,v,k);
     if(hypot(P.x-x,P.z-z)>23||hypot(P.x-x,P.z-z)<1.41||state.peer&&hypot(state.peer.x-x,state.peer.z-z)<1.31)continue;
     if(active>=roster.length){
       const g=makeActor(active?'ranger':'host');visitors.add(g.root);
       g.pad=diskShadow();visitors.add(g.pad);roster.push(g)
     }
     const g=roster[active++];
     g.root.position.set(x,F+(v===b?.019:0),z);g.root.visible=g.pad.visible=true;
     g.pad.position.set(x,F+.057,z);
     g.root.rotation.y=Math.atan2(u-a,v-b)+PI*(R8.smooth(.978,1.022,f)+R8.smooth(1.976,2,f)-1+R8.smooth(0,.024,f));
     g.pose(t,.996,false,'',0,false)
   }
   for(let j=active;j<roster.length;j++)roster[j].root.visible=roster[j].pad.visible=false
 }
 game.tick(guests);
 // Collapse the complete distant skyline of each bank to two static meshes.
 // Preserve local vertex tints (which encode the window pitch) and normals.
 function distant(pier){
   const g=group('港南 · 远岸',root),sets=new Map(),v=new V();
   const add=part=>{
     part.updateWorldMatrix(true,true);
     part.traverse(o=>{
       if(!o.isMesh)return;
       const geo=o.geometry,mat=o.material,A=geo.attributes;
       if(!sets.has(mat))sets.set(mat,{position:[],normal:[],color:[],index:[]});
       const batch=sets.get(mat),base=batch.position.length/3;
       for(let i=0;i<A.position.count;i++){
         v.fromBufferAttribute(A.position,i).applyMatrix4(o.matrixWorld).toArray(batch.position,batch.position.length);
         v.fromBufferAttribute(A.normal,i).transformDirection(o.matrixWorld).toArray(batch.normal,batch.normal.length);
         v.fromBufferAttribute(A.color,i).toArray(batch.color,batch.color.length)
       }
       for(let n of geo.index.array)batch.index.push(n+base)
     })
   };
   pier.sites=buildings.filter(b=>b.x*pier.x>0);
   for(let b of pier.sites){add(b.facade);add(b.far)}
   add(pier.low);
   for(let [mat,batch] of sets){
     const geo=new T.BufferGeometry();
     for(let k of ['position','normal','color'])geo.setAttribute(k,new T.Float32BufferAttribute(batch[k],3));
     geo.setIndex(batch.index);geo.computeBoundingSphere();R8.draw(g,geo,mat,'港南 · '+mat.name,false)
   }
   g.visible=false;return g
 }
 for(let pier of piers)pier.distant=distant(pier);
 // A packed bank contains only shells. Keep its detailed hierarchy whenever
 // a room can be seen. Test against the full height of each tower, including
 // when the camera is looking in from a balcony or floating above the roof.
 const roomRange=48,glassRange=32.5,roomBand=4.67;
 function roomDemand(b,p,release){
   const x=abs(p.x-b.x),z=abs(p.z-b.z),y=max(0,F-p.y,p.y-F-b.H);
   const r=x*x+y*y+z*z;
   b.eyeRange2=r;
   // Retain the original 48 m approach to the doors. At a wide corner
   // the eye can be further away yet within the shader's 32 m cutout.
   // The 0.5 m guard also covers its vertical overlap with the end floors.
   const dx=max(0,x-b.w*.5),dz=max(0,z-b.d*.5),box=dx*dx+dz*dz+y*y;
   b.showRooms=y+b.h*.5<roomBand&&(r<=roomRange*roomRange||box<=glassRange*glassRange);
   // Once the camera is well above the roof, a small horizontal offset
   // alone should not force a whole bank out of the two-mesh far batch.
   const pad=release?4:0;
   return y<=2*b.h+pad&&(r<=(roomRange+pad)**2||box<=(glassRange+pad)**2)
 }
 const last=new V(2e5,0,0);
 let lastQuality=-1;
 function update(camera,q,always=false){
   const p=camera.position;
   if(!always&&q===lastQuality&&last.distanceToSquared(p)<.096)return;
   last.copy(p);anchor.value.copy(p);lastQuality=q;
   root.visible=abs(p.x)<1400&&p.z>-1620&&p.z<1220&&p.y<1560;
   visitors.visible=abs(p.x)<156&&p.z>-275&&p.z<-68&&p.y<18;
   if(!root.visible){
      if(dispatch36)dispatch36.sync(p,q,false,liveRooms.has(dispatch36.level));
      return
   }
   let limit=q===0?79:q===1?92:116;
   for(let pier of piers){
     const dist=(p.x-pier.x)**2+(p.z+181)**2+(p.y-18)**2;
     // Only the bank switch gets a release margin. Do not extend the
     // range of bridge fittings or allocate extra floors on the way out.
     const release=pier.packed===false;
     let pack=dist>(limit+39)**2;
     for(const b of pier.sites)if(roomDemand(b,p,release))pack=false;
     pier.packed=pack;
     pier.distant.visible=pier.packed&&dist<(pier.x<0?1310:884)**2;
     if(pier.packed){pier.g.visible=false;for(let b of pier.sites)b.shell.visible=false}
   }
   for(let g of liveRooms.values())g.visible=false;
   for(let pier of piers)if(!pier.packed)for(let b of pier.sites){
     const r=b.eyeRange2;
     b.shell.visible=r<(b.H>100?1700000:709000);
     if(!b.shell.visible)continue;
     b.near.visible=r<(limit+(b.near.visible?6:0))**2;
     b.far.visible=!b.near.visible;
     if(!b.showRooms)continue;
     const mid=Math.floor((p.y-F)/b.h);
     for(let i=max(0,mid-1);i<min(b.floors.length,mid+2);i++){
       if(abs(p.y-b.levels[i]-b.h*.5)<roomBand)boatshop45.sync(room(b,i),b,i,p,q)
     }
   }
   if(dispatch36){
      const g=liveRooms.get(dispatch36.level);
      dispatch36.sync(p,q,!!(g?.visible&&g.parent.visible&&g.parent.parent.visible),!!g)
   }
   for(let pier of piers)if(!pier.packed){
     let r=(p.x-pier.x)**2+(p.z+174)**2+(p.y-3)**2;
     pier.g.visible=r<680*680;
     pier.near.visible=r<(q===0?94:128)**2;
     pier.mid.visible=r<(limit+49)**2;
     pier.low.visible=!pier.mid.visible
   }
 }
 detailCallbacks.push(update);
 return {root,buildings,actions,targets,paths,lanes,solidList,update,get rooms(){return liveRooms.size}}
})();
