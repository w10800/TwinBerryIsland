// Two campuses in metres. A stable world-space collision plan is independent of the render cache.
const School104=(()=>{
 'use strict';
 const all=[],sites=new Map(),H=4.2,half=PI/2,sg=[-1,1];
 const cream=0xffedcf,ink=0x283e44,bright=0xffefbf,oak=0xca9158,red=0xb8523f,green=0x297874,
  star=0xebae50,ash=0xe4d6b9,white=0xf9f5e5,tile=0xa9cac2,pine=0x355e54,clay=0xd8835e;
 const palette=[green,red,0x426c88,0xa87540,0x88719a,0x709460,0xde9953];
 const geo=new Map(),mats={};
 function atelier(){
   if(mats.stone)return;
   geo.set('box',new T.BoxGeometry());geo.set('rod',new T.CylinderGeometry(1,1,1,10));
   geo.set('disc',new T.CylinderGeometry(1,1,1,32));
   geo.set('ring',new T.TorusGeometry(1,.057,6,24).rotateX(half));
   geo.set('pebble',new T.SphereGeometry(1,10,6));
   // Pressed sheet metal. Walk the cross-section from the underside around the lip
   // and back down into the well. Split the UV seam, never cap across the opening.
   function drawn(name,profile,round=false){
     const p=[],uv=[],faces=[],count=round?16:12;
     for(let [i,[s,y]] of profile.entries())for(let j=0;j<=count;j++){
       const t=(j%count)/count*TAU,k=Math.floor((j%count)/3),a=k*half+j%3*PI/4;
       const x=round?.5*cos(t):.39*(k===0||k===3?1:-1)+.11*cos(a);
       const z=round?.5*sin(t):.39*(k<2?1:-1)+.11*sin(a);
       p.push(x*s,y,z*s);uv.push(j/count,i/(profile.length-1));
       if(j&&i){const n=p.length/3-1;faces.push(n-count-2,n-1,n,n-count-2,n,n-count-1)}
     }
     for(const i of [0,profile.length-1]){
       const n=p.length/3,l=i*(count+1);
       p.push(0,profile[i][1],0);uv.push(.5,i?1.1:-.1);
       for(let j=0;j<count;j++)faces.push(n,l+j+(i?1:0),l+j+(i?0:1))
     }
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(p,3));
     g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces);
     // Give the rolled edge the same normal weight as the long wall of the well.
     const pos=g.attributes.position,accum=Array.from({length:pos.count},()=>new V());
     const point=j=>new V().fromBufferAttribute(pos,j);
     for(let j=0;j<faces.length;j+=3){
       const a=faces[j],b=faces[j+1],c=faces[j+2];
       const n=point(b).sub(point(a)).cross(point(c).sub(point(a))).normalize();
       accum[a].add(n);accum[b].add(n);accum[c].add(n)
     }
     const normals=new T.Float32BufferAttribute(accum.flatMap(n=>n.normalize().toArray()),3);
     g.setAttribute('normal',normals);
     for(let i=0;i<profile.length;i++){
       const j=i*(count+1),v=new V().fromBufferAttribute(normals,j).add(new V().fromBufferAttribute(normals,j+count)).normalize();
       for(const k of [j,j+count])normals.setXYZ(k,v.x,v.y,v.z)
     }
     geo.set(name,g)
   }
   drawn('hotelPan',[[.82,0],[.924,.857],[1,.912],[.977,1],[.896,.997],[.786,.117]]);
   drawn('porcelain',[[.43,0],[.493,.197],[.837,.52],[1,.912],[.97,1],[.55,.37]],true);
   // Original shallow reliefs. The local XY silhouettes are extruded, including the open set square.
   function relief(key,profile,hole){
     const outline=pts=>pts.map(p=>new T.Vector2(...p));
     const shape=new T.Shape(outline(profile));
     if(hole)shape.holes.push(new T.Path(outline(hole)));
     const g=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false,steps:1});
     g.translate(0,0,-.5);geo.set(key,g)
   }
   relief('rule',[[-.5,-.5],[.5,-.5],[-.5,.5]],[[-.367,-.37],[-.365,.189],[.197,-.37]]);
   relief('fin',[[-.5,.327],[-.243,.102],[-.074,.275],[.164,.303],[.342,.186],[.5,.017],[.396,-.133],[.164,-.269],[-.083,-.256],[-.245,-.082],[-.5,-.294],[-.419,.011]]);
   relief('leaf',[[-.43,-.48],[-.486,-.171],[-.396,.148],[-.264,.317],[-.024,.434],[.489,.5],[.478,.192],[.346,-.139],[.255,-.245],[.006,-.381]]);
   relief('hull',[[-.5,.5],[.5,.5],[.312,-.5],[-.324,-.5]]);
   relief('sail',[[-.469,-.474],[.5,-.455],[.257,-.248],[.018,.031],[-.47,.5]]);
   relief('fold',[[-.489,-.5],[.5,-.489],[.434,.332],[-.047,.466],[-.244,.347]]);
   geo.set('contact',new T.PlaneGeometry(2,2).rotateX(-half));
   for(const [key,spec,n] of [['stone',0x242521,14],['wood',0x433321,25],['alloy',0x64605d,62],['kit',0x3d3529,25],['leaf',0x1b2111,12],['tile',0x373530,32]]){
     const m=mats[key]=new T.MeshPhongMaterial({shininess:n,specular:spec,vertexColors:key==='kit'});
     m.name='学园 · '+key;
     // Share one world-scale veneer/terrazzo shader across instanced parts.
     m.userData.islandLight=true;
     m.customProgramCacheKey=()=>'school104-fine-3';
     m.onBeforeCompile=s=>{
       s.uniforms.dye104={value:key==='wood'?1:key==='tile'?2:key==='kit'?3:0};
       s.uniforms.dusk104=nightMix;
       s.vertexShader='varying vec3 pos104;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
          pos104=(instanceMatrix*vec4(position,1.)).xyz;`);
       s.fragmentShader='varying vec3 pos104; uniform float dye104,dusk104;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 p=pos104;
         float h=fract(sin(dot(floor(p*51.),vec3(39.3,57.1,31.7)))*785.32);
         float k=1.-.038*h;
         if(dye104==1.||dye104==3.){
           float v=p.z*1.41+p.y*1.8+.017*sin(p.x*2.6)+.011*sin(p.x*8.+p.y);
           k+=.046*sin(v*84.)+.019*sin(v*159.+h);
         }
         if(dye104==2.){
           vec2 q=abs(fract(p.xz/1.125)-.5);
           float w=max(q.x,q.y);
           k*=1.-.137*smoothstep(.492-fwidth(w),.5,w)*(1.-smoothstep(.013,.16,fwidth(w)));
           k-=.036*fract(dot(floor(p.xz/1.125),vec2(5.176,2.071)));
         }
         float indoor=1.-smoothstep(-3.,-2.67,p.z);
         float band=mod(p.y+.001,4.2);
         float toe=smoothstep(.0,.39,band);
         float top=1.-smoothstep(3.38,4.18,band);
         if(dye104!=2.)k*=.847+.153*toe*top;
         float lamps=.5+.5*cos(1.379*p.x)*sin(1.7*p.z);
         float bounce=.024+dusk104*(.042+.077*lamps+indoor*.143);
         if(dye104==2.){
           vec2 d=vec2(abs(p.x)-3.584,mod(22.83-p.z+3.36,6.72)-3.36);
           if(p.z>-.2&&p.z<26.&&p.y<.18)bounce+=.58*exp(-.37*dot(d,d))*dusk104;
         }
         outgoingLight=(outgoingLight+diffuseColor.rgb*vec3(1.,.842,.607)*bounce)*k;
         #include <opaque_fragment>`);
     }
   }
   const glass=mats.glass=new T.MeshPhongMaterial({transparent:true,opacity:.25,depthWrite:false,shininess:99,specular:0x91babb});
   glass.userData.islandLight=true;glass.customProgramCacheKey=()=>'school104-glass-1';
   glass.onBeforeCompile=sh=>{
     sh.uniforms.eve104=nightMix;
     sh.fragmentShader='uniform float eve104;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 v=normalize(vViewPosition);
       float f=pow(1.-abs(dot(v,normal)),3.);
       float t=inverseTransformDirection(reflect(-v,normal),viewMatrix).y;
       vec3 air=mix(vec3(.053,.183,.176),vec3(.624,.81,.91),smoothstep(-.32,.66,t));
       outgoingLight=mix(outgoingLight,air*(1.-.74*eve104),.57+.34*f)+vec3(.46,.265,.094)*eve104;
       float reflection=.5+.5*sin(v.y*11.+v.x*3.);
       outgoingLight+=vec3(.091,.051,.023)*reflection;
       diffuseColor.a+=.41*f+.16*eve104;
       #include <opaque_fragment>`);
   };
   mats.glow=new T.MeshBasicMaterial({color:0xffebbf});
   mats.shade=new T.MeshBasicMaterial({transparent:true,opacity:.39,depthWrite:false});
   mats.shade.customProgramCacheKey=()=>'school104-feathered-contact';
   mats.shade.onBeforeCompile=sh=>{
     sh.vertexShader='varying vec2 floorUV104;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       floorUV104=uv*2.-1.;`);
     sh.fragmentShader='varying vec2 floorUV104;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
       float r104=dot(floorUV104,floorUV104);
       diffuseColor.a*=exp(-3.9*r104)*(1.-smoothstep(.48,1.,r104));
       #include <opaque_fragment>`);
   };

 }
 function geometry(key){
   if(geo.has(key))return geo.get(key);
   const [colors,v,i]=SchoolKit104[key],ab=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer;
   const b=new DataView(ab(v)),n=b.byteLength/14,g=new T.BufferGeometry(),rgb=colors.map(c=>new T.Color(c));
   const p=new Float32Array(n*3),normal=new Int8Array(n*3),cc=new Float32Array(n*3),uv=new Float32Array(n*2);
   for(let j=0;j<n;j++){
     let k=14*j;
     for(let h=0;h<3;h++){p[3*j+h]=b.getInt16(k+2*h,true)/2000;normal[3*j+h]=b.getInt8(k+6+h)}
     rgb[b.getUint8(k+9)].toArray(cc,j*3);
     for(let h=0;h<2;h++)uv[2*j+h]=b.getInt16(k+10+2*h,true)/(key==='Bag104'?8192:1024)
   }
   g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(normal,3,true));
   g.setAttribute('color',new T.BufferAttribute(cc,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));
   g.setIndex(new T.BufferAttribute(new Uint16Array(ab(i)),1));geo.set(key,g);return g
 }
 // Signage is packed by residency group. Never allocate a texture per book or per room.
 function lettering(parent,tags){
   if(!tags.length)return;
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
   const W=384,D=96;
   canvas.width=W*4;canvas.height=D*Math.ceil(tags.length/4);
   const verts=[],uv=[],idx=[];
   tags.forEach(([x,y,z,a,w,h,name,caption,bg],j)=>{
     const l=j%4*W,r=(j>>2)*D;
     ctx.save();ctx.translate(l,r);ctx.fillStyle='#'+bg.toString(16).padStart(6,'0');ctx.fillRect(0,0,W,D);
     ctx.fillStyle='#ffdda2';ctx.fillRect(12,12,4,D-24);ctx.textAlign='left';
     ctx.font='600 41px "PingFang SC",sans-serif';ctx.fillStyle='#fff8de';ctx.fillText(name,31,52,W-45);
     ctx.font='600 21px "PingFang SC",sans-serif';ctx.fillStyle='#ffdfa6';ctx.fillText(caption,33,81,W-49);
     ctx.restore();
     for(let [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
       verts.push(x+(u-.5)*w*cos(a),y+(v-.5)*h,z-(u-.5)*w*sin(a));
       uv.push((l+2+u*(W-4))/canvas.width,1-(r+2+(1-v)*(D-4))/canvas.height)
     }
     let k=4*j;idx.push(k,k+1,k+2,k,k+2,k+3)
   });
   const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
   const mesh=new T.Mesh(g,new T.MeshBasicMaterial({map:texture}));mesh.userData.schoolLabel=true;parent.add(mesh)
 }
 function batch(parent,name){
   const g=R8.group(name,parent),rows=new Map(),tags=[];
   const temp=new T.Object3D(),color=new T.Color(),up=new V(0,1,0);
   function add(shape,x,y,z,w,h,d,c,m='stone',a=0){
     const key=shape+'/'+m;
     if(!rows.has(key))rows.set(key,[]);
     temp.position.set(x,y,z);temp.scale.set(w,h,d);
     if(a?.isQuaternion)temp.quaternion.copy(a);else temp.rotation.set(0,a,0);
     temp.updateMatrix();rows.get(key).push([temp.matrix.clone(),c])
   }
   const box=(x,y,z,w,h,d,c,m,a)=>add('box',x,y,z,w,h,d,c,m,a);
   const rod=(x,y,z,r,h,c,m='alloy')=>add('rod',x,y,z,r,h,r,c,m);
   function beam(a,b,r,c,m='alloy'){
     const v=new V(...b).sub(new V(...a)),len=v.length(),p=a.map((t,i)=>(t+b[i])*.5);
     add('rod',...p,r,len,r,c,m,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
   }
   const kit=(shape,x,y,z,a=0,w=1,h=1,d=1,tint=0xffffff)=>add(shape,x,y,z,w,h,d,tint,'kit',a);
   const tag=(...q)=>tags.push(q);
   function end(){
     for(const [key,list] of rows){
       const [shape,material]=key.split('/'),o=new T.InstancedMesh(geometry(shape),mats[material],list.length);
       o.name=name+' · '+shape+' '+material;
       const low=({arcade:'arcLow',swell:'swellLow',copper:'copperLow'})[shape];
       if(low)o.userData.schoolProfiles=[shape,low];
       list.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,color.setHex(c))});
       o.castShadow=!['glass','shade','glow'].includes(material);o.receiveShadow=o.castShadow;
       o.computeBoundingSphere();g.add(o)
     }
     lettering(g,tags);tags.length=0;rows.clear();return g
   }
   return {g,add,box,rod,kit,beam,tag,end}
 }
 function drop(g){
   g.removeFromParent();g.traverse(o=>{
     if(o.isInstancedMesh)o.dispose();
     if(o.userData.schoolLabel){o.geometry.dispose();o.material.map.dispose();o.material.dispose()}
   });g.clear()
 }
 const north=[
  [['保健室','nurse'],['教职员室','office'],['校务处','office'],['无障碍卫生间','wc'],['印务资料室','store'],['心理辅导室','rest']],
  [['一年一班','class'],['一年二班','class'],['数学教具室','math'],['无障碍卫生间','wc'],['二年一班','class'],['二年二班','class']],
  [['三年一班','class'],['三年二班','class'],['理科准备室','store'],['无障碍卫生间','wc'],['四年一班','class'],['四年二班','class']],
  [['五年一班','class'],['五年二班','class'],['广播室','radio'],['无障碍卫生间','wc'],['六年一班','class'],['六年二班','class']]
 ];
 const south=[
  [['体能活动厅','sport',11],['体育器材库','store',8],['接待与校长室','office',9],['学生食堂','dining',13],['洗消间','wash',6],['备餐厨房','kitchen',9]],
  [['图书馆','library',14],['绘本剧场','theatre',14],['美术教室','art',11],['个别学习室','rest',8],['年级办公室','office',9]],
  [['科学实验室','lab',12],['自然标本馆','nature',9],['教师备课室','office',7],['家政教室','kitchen',11],['音乐教室','music',10],['乐器库','store',7]],
  [['机器人教室','robot',11],['计算机教室','computer',10],['年级办公室','office',7],['天文教室','sky',10],['多媒体室','theatre',11],['模型工场','art',7]]
 ];
 const grove=[
  [['保健室','nurse'],['教务与校长室','office'],['教职员室','office'],['无障碍卫生间','wc'],['器材库','store'],['运动教室','sport']],
  [['海洋实验室','lab'],['潮间带标本室','nature'],['观测准备室','store'],['无障碍卫生间','wc'],['航海数学室','math'],['教师研究室','office']]
 ];
 const wings=[
  [['潮池一班','class'],['潮池二班','class'],['绘本图书馆','library'],['海风食堂','dining'],['洗消间','wash'],['配膳厨房','kitchen']],
  [['灯塔一班','class'],['灯塔二班','class'],['帆船工坊','art'],['贝壳音乐室','music'],['气象观测室','sky'],['航图机房','computer']]
 ];
 function plan(branch,k){
   let list=[],W=branch?22/3:8;
   function row([name,kind],x,z,a,w,d){
     let no=String((k+1)*100+list.length+1);
     list.push({name,kind,x,z,a,w,d,k,no,paint:palette[(+no+2*k+branch)%palette.length]})
   }
   (branch?grove:north)[k].forEach((d,i)=>row(d,(i<3?-1:1)*(2.5+W*((i<3?2-i:i-3)+.5)),-16.6,0,W,8.4));
   if(branch)wings[k].forEach((d,i)=>row(d,i<3?-21.5:21.5,-8+8*(i%3),i<3?half:-half,8,8.5));
   else{
     let x=-32;
     for(const d of south[k]){
       if(x===-4)x=4;
       row(d,x+d[2]/2,-11.4,PI,d[2],8.4);x+=d[2]
     }
   }
   return list
 }
 function offset(x,z,a,u,v){return [x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]}
 function roomAt(r,u,v){return offset(r.x,r.z,r.a,u,v)}
 function install(site){
   const {id,x:X,z:Z,y:Y,angle:A=0,variant:b=0}=site;
   if(!id||![X,Z,Y,A].every(Number.isFinite)||![0,1].includes(b))throw Error('校园地块参数无效');
   if(sites.has(id))return sites.get(id);
   atelier();
   const title=site.title||(b?'山海潮汐分校':'青藤园中心学校');
   const N=b?2:4,L=b?30:32,front=b?-12:-3,C=b?green:red,base=Y+.10;
   const root=R8.group(title,R8.root,X,base,Z,A),shell=batch(root,'楼板与外墙'),detail=batch(root,'檐廊与校庭'),distant=batch(root,'远景校庭');
   const map=(x,y,z,yaw=0,pitch=-.07)=>{
     const [u,v]=offset(X,Z,A,x,z);
     return {x:u,y:base+y,z:v,yaw:yaw-A,pitch}
   };
   const local=(x,z)=>offset(0,0,-A,x-X,z-Z);
   const levels=Array.from({length:N},(_,i)=>base+i*H);
   const programs=b?['潮池班 · 图书馆 · 食堂和运动','灯塔班 · 海洋科学 · 艺术和航图']:['校务 · 保健 · 体育和供餐','一二年级 · 图书馆 · 美术','三四年级 · 科学 · 音乐和家政','五六年级 · 信息 · 天文和工场'];
   const point={id,name:title,region:site.region||(b?'草莓岛':'蓝莓岛'),category:'学校',...map(0,0,30,0,.06),
     description:b?'沿木廊进树庭，到二楼观潮、学航海。':'穿过球场旁的钟楼门廊，可上课、借书和参加社团。',levels:N};
   const campus={...point,site:{...site},point,root,map,local,actions:[],staff:[],levelsY:levels,programs,
     floors:[],rooms:[],stairs:[],outdoor:[],live:new Map(),bounds:[],entrance:map(0,0,front+1.5),gate:map(0,0,27)};
   const fit=SchoolStudy104.connect(campus);
   function solid(x,z,w,d,y,h,kind='wall',a=0){
     const p=map(x,y,z);
     campus.bounds.push(block(p.x,p.z,w,d,(A+a)/rad,p.y,p.y+h,kind))
   }
   function act(x,z,k,r,label,fn,yaw=0,room=null){
     const p=map(x,k*H,z,yaw);
     const ev=R8.action(p.x,p.y,p.z,r,label,fn,()=>{
       if(abs(P.y-p.y)>.4||state.travel||state.boat)return false;
       if(!room)return true;
       const [u,v]=offset(0,0,-(A+room.a),P.x-room.door.x,P.z-room.door.z);
       return v<-.14&&v>-room.d&&abs(u)<room.w/2
     },.42);
     ev.reach10=Interaction10.access;
     const info={...p,label,event:ev,k,local:[x,z],room:room?.no};campus.actions.push(info);return info
   }
   function wall(x,z,w,d,y,h,c=cream,m='stone',kind='wall'){
     shell.box(x,y+h/2,z,w,h,d,c,m);solid(x,z,w,d,y,h,kind)
   }
   function slab(x,z,w,d,y,c=ash){
     shell.box(x,y-.132,z,w,.264,d,c,'tile');solid(x,z,w,d,y-.264,.264,'slab')
   }
   const hallZ=b?-14.35:-14;
   const lift={id:id+'-lift',title:title+' · 中央梯',...map(0,0,-14.9,PI),levels,labels:programs.map((s,i)=>(i+1)+'F '+s.split(' · ')[0]),
      depth:1.7,half:1.04,clearance:5.5};
   campus.lift=lift;
   campus.choose=k=>Trips.pick(lift.title,'候梯厅　'+(k+1)+'F',programs.map((s,i)=>[(i+1)+'F　'+s,i===k?'当前楼层':'乘梯前往',()=>Lift10.ride({...lift,to:i+1}),i===k]).concat([['楼层索引','查看房号和课程',()=>fit.guide(k)]]));

   // A local wall system. The front of a room is its open corridor door.
   function strip(x,z,a,y){
     function panel(u,t,v,w,h,d,c,m='stone',bar='',layer=shell){
       const [xx,zz]=offset(x,z,a,u,v);
       layer.box(xx,y+t,zz,w,h,d,c,m,a);
       if(bar)solid(xx,zz,w,d,y+t-h/2,h,bar,a)
     }
     function sign(u,t,v,w,h,main,small,color=C){
       const [xx,zz]=offset(x,z,a,u,v);detail.tag(xx,y+t,zz,a,w,h,main,small,color)
     }
     return {panel,sign}
   }
   function windowBay(x,z,a,y,w,paint,privateRoom=false){
     const {panel:p}=strip(x,z,a,y);
     const n=Math.ceil(w/2.45),l=w/n,foot=privateRoom?1.95:.87;
     p(0,foot/2,0,w,foot,.244,cream,'stone','outer');
     p(0,3.72,0,w,.454,.28,paint);
     p(0,3.987,.144,w,.16,.55,cream);
     p(0,foot-.021,.01,w,.119,.414,oak,'wood');
     p(0,3.072,-.239,w-.311,.087,.236,0x9c7651,'wood','',detail);
     p(0,3.021,-.242,w-.321,.036,.186,0xeec784,'glow','',detail);
     for(let s of sg)for(let l=0;l<3;l++)p(s*(w/2-.344-l*.163),2.083,-.214-(l%2)*.049,.181,2.21,.087,l===1?ash:cream,'wood','',detail);
     p(0,(foot+3.5)/2,0,w,3.5-foot,.044,0x80b9c3,'glass','glass');
     p(0,3.162,.03,w,.06,.172,ink,'alloy');
     p(0,3.477,.086,w,.082,.231,ink,'alloy');
     p(0,2.922,.218,w,.034,.333,ash,'wood','',detail);
     for(let j=0;j<=n;j++){
       let t=(j-n/2)*l;
       p(t,(foot+3.5)/2,.012,.088,3.5-foot,.195,ink,'alloy');
       if(j===0||j===n)p(t,1.977,.043,.284,3.95,.45,paint,'stone','outer');
       else{
         p(t+.044,(foot+3.5)/2,.116,.026,3.5-foot,.044,star,'alloy','',detail);
         if(b)p(t,2.131,.279,.095,2.77,.5,oak,'wood','',detail)
       }
     }
   }
   function portal(x,z,a,y,w,span,title,caption,paint,head=2.62){
     const {panel:p,sign}=strip(x,z,a,y),halfWidth=span/2;
     for(let s of sg){
       p(s*(span+w)/4,1.973,0,(w-span)/2,3.946,.154,cream,'stone','partition');
       p(s*(span+w)/4,.525,.078,(w-span)/2,1.05,.038,paint,'wood');
       p(s*(span+w)/4,1.067,.093,(w-span)/2,.068,.074,oak,'wood');
       p(s*halfWidth,head/2,0,.12,head,.266,ink,'alloy','door');
       p(s*(halfWidth+.083),head/2,.104,.053,head,.078,oak,'wood');
       // Fixed, parked pocket leaves with a glazed upper light.
       if(w>2*span+.32){
         const u=s*(span*.75+.088);
         p(u,.486,-.149,halfWidth,.956,.089,oak,'wood');
         p(u,head-.105,-.149,halfWidth,.197,.089,oak,'wood');
         for(let k of sg)p(u+k*(span*.25-.048),head/2,-.149,.084,head,.094,oak,'wood');
         p(u,1.673,-.149,halfWidth-.094,head-1.16,.033,0xaecccc,'glass');
         p(s*(halfWidth+.176),1.072,-.232,.03,.33,.043,ink,'alloy')
       }
     }
     p(0,(head+3.95)/2,0,span,3.95-head,.185,paint,'wood','partition');
     p(0,head+.022,.041,span+.39,.143,.315,ink,'alloy');
     p(0,head+.4,.103,min(3.51,span+.32),.534,.09,paint,'wood');
     sign(0,head+.4,.151,min(3.42,span+.23),.51,title,caption,paint);
     p(0,.004,0,span,.008,.237,0xca9f61,'alloy')
   }
   function buildRoom(r){
     const {x,z,a,k,w,d,kind,no,name,paint}=r,y=k*H;
     if(['class','math','computer'].includes(kind)){
       const h=b?(k===0||kind==='math'?0:2):k-1;
       r.desk={mesh:'desk'+(2+h),top:[.52,.58,.64][h],seat:[.30,.34,.38][h],board:.054,ply:.044}
     }
     r.id=id+'-'+no;r.door=map(x,y,z,-a);
     const [cx,cz]=roomAt(r,0,-d/2);r.center=map(cx,y,cz,-a);
     const [ux,uz]=roomAt(r,0,-1.62);
     r.at=act(ux,uz,k,hypot(w/2,d-1.62),fit.label(r),()=>fit.open(r),-a,r);
     const {panel:p}=strip(x,z,a,y);
     portal(x,z,a,y,w,2.12,no+'　'+name,fit.topic(r),paint);
     // Party walls belong to one room only, except where the adjacent bay is a lobby.
     for(let s of sg){
       const [sideX,sideZ]=roomAt(r,s*w/2,-d/2);
       const edge=b&&abs(a)===half&&abs(sideZ-12)<.01;
       if(edge&&k===0&&kind==='kitchen'){
         portal(sideX,sideZ,0,y,d,2.12,'后勤收货','由东侧步道出入',green);
         campus.delivery=map(sideX,y,sideZ+1.4);continue
       }
       const common=campus.partitions;
       const key=[k,Math.round(sideX*100),Math.round(sideZ*100)].join('/');
       if(common.has(key))continue;
       common.add(key);
       if(!b&&!k&&kind==='kitchen'&&sideX>31.9){
         portal(sideX,sideZ,half,y,d,2.12,'后勤收货','由东侧步道出入',green);
         campus.delivery=map(sideX+1.4,y,sideZ,-half)
       }else{
         p(s*w/2,1.973,-d/2,.162,3.946,d,cream,'stone','partition');
         p(s*w/2,.116,-d/2,.217,.232,d,oak,'wood')
       }
     }
     const [bx,bz]=roomAt(r,0,-d);
     windowBay(bx,bz,a+PI,y,w,b?palette[(+no+1)%6]:clay,kind==='wc'||kind==='nurse');
     furnish(r,null);
   }
   campus.partitions=new Set();
   function stairs(x,k){
     const y=k*H;
     const desc={x,k,from:map(x-1.27,y,-16.11),to:map(x+1.27,y,-16.11,PI)};
     campus.stairs.push(desc);
     // Open through every storey. The outer landing and both flights are true slabs.
     wall(x,-18.93,.16,3.90,y,H,ink,'alloy');
     solid(x,-16.985,5.4,.159,y+2.628,.675,'wall');
     for(let side of sg){
       const up=side<0;
       if(up?k===N-1:k===0){
         wall(x+1.36*side,-17.06,2.61,.113,y,1.21,oak,'wood');
         detail.box(x+1.36*side,y+1.244,-17.06,2.64,.072,.138,ink,'alloy')
       }
     }
     const {sign}=strip(x,-16.933,0,y);
     shell.box(x,y+2.966,-16.985,5.4,.675,.159,C,'wood');
     sign(0,2.956,.037,2.73,.565,(k+1)+'F　'+(x<0?'西楼梯':'东楼梯'),(k<N-1?'左侧上楼　':'')+(k?'右侧下楼':'各层均停靠中央梯'));
     if(k===N-1)return;
     slab(x,-22.92,5.36,4.16,y+2.1,ash);
     for(let s of sg){
       const xx=x+s*1.35;
       for(let j=0;j<12;j++){
         const z=-17-.32*(j+.5),top=y+(s<0?j+1:24-j)*.175;
         shell.box(xx,top-.105,z,2.577,.21,.32,0xe5c29b,'stone');
         detail.box(xx,top+.004,z-s*.133,2.51,.009,.045,0x846040,'wood');
         solid(xx,z,2.577,.32,top-.21,.21,'stair')
       }
       for(let hand of [-1,1]){
         const railX=xx+hand*1.152;
         detail.beam([railX,y+(s<0?1.07:5.13),-17],[railX,y+3.095,-20.84],.046,oak,'wood');
         for(let j of [0,3,6,9,11]){
           const u=(j+.5)/12,h=(s<0?j+1:24-j)*.175,t=(s<0?1.07:5.13)*(1-u)+3.095*u;
           detail.rod(railX,y+(h+t)*.5,-17-.32*(j+.5),.031,t-h,ink)
         }
       }
     }
   }
   function circulation(k){
     const y=k*H;
     if(k){
       slab(0,-21,L*2-11,8,y);
       slab(0,(-17+front)*.5,L*2,front+17,y);
       if(b)for(let s of sg)slab(s*23.5,0,13,24,y)
     }
     for(let s of sg){
       const x=s*(L-2.75);
       stairs(x,k);
       windowBay(x,-25,PI,y,5.5,C);
       const sideFront=!b&&!k&&s>0?-11.4:front;
       windowBay(s*L,(-25+sideFront)*.5,s*half,y,25+sideFront,C);
       for(let t of [-1,1])shell.box(s*(L-2.76)+t*1.32,y+3.77,-14.6,.075,.07,3.1,bright,'glow');
       if(b){
         const edge=17*s;
         if(k){
           wall(edge,0,.165,24,y,1.115,green,'wood');
           detail.box(edge,y+1.13,0,.234,.088,24,oak,'wood');
           for(let j=-11;j<12;j++)detail.box(edge-.105*s,y+.575,j,.058,.939,.176,oak,'wood')
         }
         if(!k){
           wall(edge,-8,.33,7.7,y,.43,green);
           wall(edge,4,.33,7.7,y,.43,green)
         }
         for(let z of [-11.7,-6,0,6,11.7]){
           detail.kit('fork',edge,y,z,half);
           solid(edge,z,.55,.58,y,2.51,'pier')
         }
         if(k){
           wall(s*19.25,12,4.51,.176,y,1.145,green);
           detail.box(s*19.25,y+1.16,12,4.57,.079,.255,oak,'wood')
         }
       }
     }
     wall(0,-20.8,4.96,8.4,y,3.943,ink,'alloy','shaft');
     for(let s of sg){
       shell.box(s*.513,y+1.302,-16.527,1.008,2.603,.119,0xb2b8af,'alloy');
       shell.box(s*1.125,y+1.345,-16.47,.181,2.69,.221,oak,'wood');
       shell.box(s*.985,y+1.32,-16.436,.023,2.58,.021,star,'alloy');
       detail.box(s*1.471,y+1.345,-16.538,.298,.71,.166,ash,'alloy');
       detail.box(s*1.471,y+1.372,-16.437,.103,.118,.042,bright,'glow');
       for(let j=0;j<6;j++)detail.box(s*(1.713+.118*j),y+1.948,-16.544,.039,3.861,.138,oak,'wood')
     }
     shell.box(0,y+2.771,-16.467,2.432,.169,.237,oak,'wood');
     detail.tag(0,y+3.192,-16.396,2*PI,2.27,.548,(k+1)+'F　中央梯','LIFT    /    '+N+' STOPS',C);
     const call=act(0,-14.9,k,2.48,'中央梯 · '+(k+1)+'F',()=>campus.choose(k));
     campus.floors[k].lift=call;
     if(!b){
       if(!k)portal(0,front,0,y,8,5.2,'入校大厅','访客登记　·　中央梯直行',C,2.91);
       else windowBay(0,front,0,y,8,C);
       for(let s of sg){
         detail.box(s*3.61,y+1.2,-7,.46,2.4,4.99,oak,'wood');
         for(let j=-5;j<=5;j++)detail.box(s*3.357,y+1.187,-7+.43*j,.096,2.104,.39,palette[(k+j+7)%7],'wood');
         for(let j=-5;j<=5;j++){
           detail.box(s*3.296,y+1.351,-6.909+.43*j,.029,.173,.028,star,'alloy');
           for(let t of [0,1,2])detail.box(s*3.301,y+1.963+.047*t,-7+.43*j,.024,.019,.206,ink,'alloy')
         }
         detail.box(s*3.3,y+.417,-7,.843,.122,4.85,cream,'wood');
         solid(s*3.49,-7,1.15,5,y,2.415,'furniture')
       }
     }else{
       for(let s of sg){
         if(k)wall(s*8.5,front,.15+17,.168,y,1.13,green,'wood');
         if(!k)wall(s*11.24,front,11.5,.168,y,.48,green,'wood');
         for(let x of [5.45,11.18,16.76]){
           detail.kit('fork',s*x,y,front);
           solid(s*x,front,.55,.51,y,2.51,'pier')
         }
       }
     }
     const length=2*L;
     for(let s of sg)detail.box(0,y+.005,hallZ+s*1.73,length-.22,.009,.085,C,'tile');
     for(let j=-6;j<=6;j++){
       const x=j*4.52;
       shell.box(x,y+3.831,hallZ,2.61,.187,.324,ink,'alloy');
       shell.box(x,y+3.722,hallZ,2.428,.049,.28,bright,'glow')
     }
   }
   slab(0,0,75.9,63.9,0,0xcfc6a9);
   // Ground-floor threshold joint is flush, with a 4 mm change of finish only.
   shell.box(0,.002,(front-25)/2,L*2,.004,25+front,ash,'tile');
   if(b)for(let s of sg)shell.box(23.5*s,.002,0,13,.004,24,ash,'tile');
   for(let k=0;k<N;k++){
     const rooms=plan(b,k);
     campus.floors.push({no:k+1,y:levels[k],name:programs[k],rooms});
     campus.rooms.push(...rooms);
     rooms.forEach(buildRoom);circulation(k)
   }
   delete campus.partitions;
   // Same top surface as the Blender standing-seam study, independent of render LOD.
   function canopy(shape,x,y,z,a,w,h,d){
     detail.kit(shape,x,y,z,a,w,h,d);
     const wave=shape==='swell',sw=wave?.55:.15,depth=wave?13.9:4.5,rise=wave?1.28:.82;
     const skin=Skins10.create(X,base,Z,.167*h);
     function point(i,j){
       const u=i/8-1,v=j*.5-1;
       const [cx,cz]=offset(x,z,a,4*w*u,depth*v*d*.5),[px,pz]=offset(0,0,A,cx,cz);
       const dy=rise*(.5+.5*cos(PI*u))*(1-.11*v*v)+sw*(.42*v+.66*v*v+.26*sin(PI*u)*v);
       return [px,y+dy*h,pz]
     }
     for(let i=0;i<16;i++)for(let j=0;j<4;j++)skin(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j));
   }
   // Roof planes close both stairs. Raised shells, copper gutters and decorative eaves above.
   slab(0,(front-25)/2,L*2+.78,25+front+.78,N*H,b?0x548e89:0xa87758);
   if(b){
     for(let i=0;i<8;i++)canopy('swell',(i-3.5)*7.72,N*H+.203,-18.53,0,.965,1,1.07);
     for(let s of sg){
       slab(s*23.5,.224,13.75,24.44,N*H,0x548e89);
       for(let i=-1;i<=1;i++)canopy('swell',s*23.5,N*H+.252,8.21*i+.38,half*s,1.026,1,1.08);
       detail.box(17*s,N*H-.096,.093,.5,.366,24.86,oak,'wood')
     }
     detail.box(0,N*H-.08,-11.996,34.46,.399,.542,oak,'wood')
   }else{
     for(let s of sg){
       for(let k=0;k<N;k++){
         shell.box(s*18,k*H+4.017,-2.65,28,.302,1.18,cream);
         for(let i=0;i<7;i++)detail.kit('arcade',s*(6+i*4),k*H,-2.491);
       }
       for(let i=0;i<8;i++)solid(s*(4+4*i),-2.487,.419,.47,0,H*N,'pier');
       wall(s*3.81,-2.31,.68,1.51,0,N*H+.34,red);
       shell.box(s*3.81,8.408,-1.523,.435,16.821,.172,cream);
       for(let j=0;j<3;j++)detail.box(s*(3.231-.142*j),8.4,-2.651,.085,16.8,.538,clay,'wood')
     }
     for(let s of sg)for(let j=0;j<8;j++)canopy('copper',(j-3.5)*8,N*H+.248,s*9.63-14,0,1,1,1.18);
     shell.kit('lantern',0,N*H,-4.328);
     solid(0,-4.28,5.09,3.26,N*H,3.22,'wall');
     solid(0,-4.28,1.33,.97,N*H+3.212,1.437,'wall');
     canopy('copper',0,4.3,-.477,0,1.12,1,1.044);
     for(let s of sg){
       detail.kit('fork',s*3.579,0,.983);
       solid(s*3.579,.983,.53,.53,0,2.61,'pier')
     }
   }

   // The exact same recipe registers body envelopes at install and emits instances on demand.
   function furnish(r,B){
     const {w,d,k,kind:t,paint:a}=r,f=k*H,side=w/2-.53,book=t==='library';
     const pt=(x,z)=>roomAt(r,x,z);
     function part(shape,x,y,z,W,h,D,c,m='wood',angle=0){
       if(!B)return;
       const [u,v]=pt(x,z);B.add(shape,u,y+f,v,W,h,D,c,m,r.a+angle)
     }
     const q=(...v)=>part('box',...v),sphere=(...v)=>part('pebble',...v),cyl=(x,y,z,R,h,c,m='alloy')=>part('rod',x,y,z,R,h,R,c,m);
     function body(x,z,W,D,h=1){
       if(B)return;
       const [u,v]=pt(x,z);solid(u,v,W,D,f,h,'furniture',r.a)
     }
     function sign(x,y,z,W,h,main,sub,c=a){
       if(!B)return;
       const [u,v]=pt(x,z);B.tag(u,f+y,v,r.a,W,h,main,sub,c)
     }
     function shadow(x,z,w,d){
       part('contact',x,.016,z,w,1,d,0x3b2c1a,'shade')
     }
     function table(x,z,W=2,D=.84,h=.777,c=oak){
       body(x,z,W,D,h);
       q(x,h-.042,z,W,.084,D,c);
       q(x,h-.148,z,W-.106,.141,D-.077,ash);
       for(let u of sg)for(let v of sg){
         const px=x+u*(W/2-.113),pz=z+v*(D/2-.113);
         cyl(px,(h-.138)/2,pz,.046,h-.138,ink);shadow(px,pz,.221,.221)
       }
     }
     function seat(x,z,c=a){
       body(x,z,.554,.57,.862);
       q(x,.421,z,.53,.096,.49,c);q(x,.673,z+.223,.53,.405,.078,c);
       for(let s of sg)for(let k of sg){
         cyl(x+s*.196,.196,z+.172*k,.024,.392,ink);
         shadow(x+s*.196,z+.172*k,.14,.14)
       }
     }
     function shelf(s,z,style='book',ht=2.1){
       const x=side*s;
       body(x,z,.713,2.72,ht);q(x+.284*s,ht/2,z,.091,ht,2.718,oak);
       for(let v of sg)q(x,ht/2,z+v*1.33,.621,ht,.061,0x916344);
       for(let i=0;i<=4;i++){
         const y=.077+i*(ht-.145)/4;
         q(x,y,z,.622,.065,2.69,oak);
         if(i===4||!B)continue;
         const n=style==='book'?16:4;
         for(let j=0;j<n;j++){
           const h=style==='book'?.22+.106*(1+sin(j*33+i))*.5:.29;
           const u=z+(j-(n-1)/2)*2.51/n,c=palette[(j*4+i+Number(r.no))%7];
           if(style==='orb')sphere(x,y+.202,u,.165,.17,.165,c,'stone');
           else{
             q(x-.048*s,y+h/2+.034,u,.382,h,2.38/n,c);
             q(x-.244*s,y+h*.57,u,.017,.032,1.71/n,cream)
           }
         }
       }
     }
     // School catering. Worktops stop before the delivery cross-aisle on both plans.
     const steel=0xaabbbb,chrome=0xd6e2dc,dark=0x42585e,sea=b?0x32677c:0x267568;
     function tube(x,y,z,u,h,v,R,c=steel){
       if(!B)return;
       const [X,Z]=pt(x,z),[U,V0]=pt(u,v);
       B.beam([X,f+y,Z],[U,f+h,V0],R,c,'alloy')
     }
     function pressed(x,y,z,W,D,h,c=chrome,m='alloy'){
       part('hotelPan',x,y,z,W,h,D,c,m)
     }
     function plate(x,y,z,D=.292,c=white){
       part('porcelain',x,y,z,D,.041,D,c,'stone')
     }
     function combo(x,y,z,full=true){
       // Cast tray with one main and two side wells.
       pressed(x,y,z,.491,.36,.032,sea);
       pressed(x-.096,y+.005,z,.247,.289,.04,white);
       for(let v of sg)pressed(x+.116,y+.005,z+.073*v,.168,.141,.04,white);
       if(full){
         sphere(x-.093,y+.049,z,.096,.046,.096,0xffebbf,'stone');
         for(let i=-1;i<=1;i++)sphere(x+.115+i*.034,y+.042,z-.07,.031,.031,.039,i?0x759147:0x497c50,'stone');
         sphere(x+.11,y+.05,z+.074,.05,.043,.046,0xcd5131,'stone')
       }
     }
     function stock(x,y,z,w0,d0,c){
       // Open injection-moulded return tote, with a doubled rim and side vents.
       q(x,y+.017,z,w0,.034,d0,c,'stone');
       for(let s of sg){
         q(x+s*(w0-.028)*.5,y+.145,z,.028,.036,d0,c,'stone');
         q(x,y+.145,z+s*(d0-.028)*.5,w0,.036,.028,c,'stone');
         for(let i=-2;i<=2;i++){
           q(x+s*(w0-.028)*.5,y+.081,z+i*(d0-.06)/4,.026,.112,.046,c,'stone');
           q(x+i*(w0-.06)/4,y+.081,z+s*(d0-.028)*.5,.048,.112,.026,c,'stone')
         }
       }
     }
     function cabinet(x,z,W,D,paint,height=.908){
       body(x,z,W,D,height);if(!B)return;
       const M='alloy';
       q(x,.127,z,W-.133,.207,D-.109,dark,M);
       q(x,.5*height+.049,z,W-.041,height-.173,D-.042,paint,M);
       q(x,height-.038,z,W,.076,D,chrome,M);
       q(x,height-.092,z,W-.012,.033,D-.012,dark,M);
       shadow(x,z,W*.62,D*.72);
       for(let j of sg){
         const u=x+j*W*.237;
         q(u,.493,z+D/2-.009,W*.453,.537,.033,paint,M);
         q(u,.627,z+D/2+.039,.232,.033,.062,chrome,M);
         for(let k of sg)q(u+k*.094,.64,z+D/2+.016,.035,.055,.035,dark,M);
         for(let l=0;l<3;l++)q(u,.321+.043*l,z+D/2+.009,W*.263,.012,.008,dark,M)
       }
     }
     function washroom(){
       const sign=b?-1:1,ax=min(w/2-1.043,2.057);
       const rack=sign*ax,sink=-rack,back=-d+1.933;
       // Counter and open well on the soiled side. Counter is cut into four pieces.
       const wz=back+.072;
       body(sink,wz,1.736,1.63,1.521);
       for(let s of sg){
         q(sink+.695*s,.879,wz,.342,.077,1.628,steel,'alloy');
         q(sink,.879,wz+.623*s,1.048,.077,.382,steel,'alloy');
         for(let v of sg)cyl(sink+s*.722,.431,wz+v*.685,.041,.836,dark)
       }
       q(sink,.226,wz,1.523,.038,1.409,steel,'alloy');
       pressed(sink,.613,wz,1.19,1.002,.335,chrome);
       cyl(sink,.656,wz,.083,.013,dark);
       for(let u of sg)stock(sink+.349*u,.245,wz,.595,.852,u>0?sea:0x779787);
       for(let i=0;i<12;i++){
         const v=i*PI/12,t=v+PI/12;
         tube(sink,1.33+.189*sin(v),wz-.459-.191*cos(v),sink,1.33+.189*sin(t),wz-.459-.191*cos(t),.022,chrome)
       }
       cyl(sink,1.122,wz-.65,.027,.429,steel);cyl(sink,1.282,wz-.268,.033,.106,dark);
       tube(sink-.133,1.011,wz-.65,sink+.133,1.011,wz-.65,.032,steel);
       for(let s of sg)cyl(sink+.133*s,1.056,wz-.65,.037,.071,s>0?red:green);
       // Free-standing two tier drainer. Plates are supported on twin rails, facing the aisle.
       body(rack,back,1.776,1.09,2.021);
       if(B){
         for(let s of sg)for(let v of sg){
           const x=rack+.815*s,z=back+.452*v;
           cyl(x,1.013,z,.031,1.992,steel);cyl(x,.068,z,.052,.112,dark);shadow(x,z,.177,.177)
         }
         for(let h of [.195,.787,1.419,1.98]){
           q(rack,h,back,1.716,.053,.975,steel,'alloy');
           q(rack,h-.009,back+.489,1.716,.032,.023,sea,'alloy')
         }
         for(let j of sg)stock(rack+j*.381,.222,back,.699,.766,j<0?sea:0x508899);
         for(let i=0;i<2;i++){
           const y=.814+.632*i;
           pressed(rack,y,back,1.613,.851,.058,0x869fa7);
           for(let s of sg){
             for(let z of [-.243,.232])tube(rack+s*.62,y+.135,back+z-.185,rack+s*.62,y+.135,back+z+.185,.013,steel);
             for(let j of sg)tube(rack+s*.62,y+.02,back+j*.382,rack+s*.62,y+.134,back+j*.382,.014,dark)
           }
           for(let line of [-.196,.196]){
             for(let v of sg)tube(rack-.735,y+.089,back+line+v*.083,rack+.735,y+.089,back+line+v*.083,.014,dark);
             for(let j=0;j<11;j++){
               const x=rack-.648+.128*j,zz=back+line;
               const [u,v]=pt(x,zz),rot=new T.Quaternion().setFromEuler(new T.Euler(.041,r.a,-1.12,'YXZ'));
               B.add('porcelain',u,f+y+.203,v,.321,.041,.321,(j+i)%4?white:tile,'stone',rot);
               tube(x-.041,y+.074,zz+.083,x+.032,y+.266,zz+.083,.008,steel)
             }
           }
         }
       }
       const front=1.61*sign;
       cabinet(front,-2.246,1.202,1.662,sea);
       for(let j of sg)stock(front,.908,-2.246+.372*j,.954,.648,j>0?0xcf8a43:sea);
       cabinet(-front,-2.246,1.215,1.662,steel);
       q(-front,1.201,-2.48,1.152,.587,1.135,0x8da4aa,'alloy');
       q(-front,1.51,-2.48,1.198,.041,1.163,chrome,'alloy');
       q(-front,1.112,-1.895,.938,.323,.069,dark,'alloy');
       for(let s of sg)tube(-front+.6*s,.942,-1.86,-front+.6*s,1.273,-1.86,.023,ink);
       tube(-front-.6,1.273,-1.86,-front+.6,1.273,-1.86,.023,ink);
       body(-front,-2.48,1.203,1.163,1.535)
     }
     function mealService(){
       const home=k>0,hand=b?-1:1;
       const W=home?2.62:2.131,ax=hand*(W*.5+(home?1.376:1.071)),z=-d+1.976,y=.908;
       for(const s of sg){
         const x=ax*s;
         cabinet(x,z,W,1.27,home?oak:s>0?sea:0xb96948);
         if(home){
           q(x,y+.022,z-.301,1.961,.043,.558,ink,'alloy');
           for(let j of sg){
             const u=x+j*.513;
             cyl(u,y+.056,z-.291,.232,.024,steel);
             cyl(u,y+.177,z-.291,.183,.236,0xbd6245);
             cyl(u,y+.297,z-.291,.203,.033,chrome);cyl(u,y+.342,z-.291,.047,.068,ink);
             for(let m of sg)q(u+m*.203,y+.211,z-.291,.109,.041,.082,ink,'alloy');
             q(u,y+.015,z+.281,.652,.031,.405,oak);
             pressed(u,y+.031,z+.281,.447,.302,.071,white)
           }
           q(x,2.593,z-.301,2.192,.186,.951,steel,'alloy');
           q(x,2.477,z-.301,1.83,.051,.588,bright,'glow');
           q(x,3.313,z-.301,.664,1.251,.491,steel,'alloy');
           for(let j of sg)seat(x+j*.583,z+1.211,sea);
           continue
         }
         if(s>0){
           // Hot-food pass. Reveal the tray lips below an overhead warming rail.
           q(x,y+.042,z-.058,W-.07,.084,1.041,dark,'alloy');
           for(let j=-1;j<=1;j++){
             const px=x+j*.636;
             pressed(px,y+.084,z-.066,.618,.781,.106,chrome);
             q(px,1.054,z-.066,.491,.072,.595,[0xd6ac66,0x9d533a,0x638350][j+1],'stone');
             for(let a0=-1;a0<=1;a0++)for(let b0=-1;b0<=1;b0++){
               const col=[[0xffe7b0,0xe4c683],[0xbe6238,0xeaa74f],[0x467543,0x95bb59]][j+1][(a0+b0+2)%2];
               sphere(px+.141*a0,1.106+.011*sin(j+a0),z-.071+.168*b0,.082,.056,.097,col,'stone')
             }
             tube(px+.104,1.114,z+.149,px+.202,1.234,z+.418,.014,ink);
             sphere(px+.105,1.123,z+.153,.055,.024,.067,steel,'alloy')
           }
           for(let i of sg){
             for(let j of sg)cyl(x+.998*i,1.302,z+.421*j,.022,.779,steel);
             q(x+.982*i,1.406,z,.015,.536,.854,0xcbe1dd,'glass')
           }
           q(x,1.521,z+.429,1.995,.302,.019,0xabcdd8,'glass');
           q(x,1.362,z+.429,2.012,.024,.03,chrome,'alloy');
           q(x,1.721,z,W,.105,1.022,sea,'alloy');
           q(x,1.651,z,1.819,.042,.439,0xffca76,'glow');
           body(x,z,W,1.27,1.775)
         }else{
           for(let j=-1;j<=1;j++){
             const u=x+j*.642;
             combo(u,y,z+.276,j!==1);
             for(let l=0;l<4+j;l++)plate(u,y+.025*l,z-.265,.371,l===0?tile:white)
           }
           // Sorting rail with six independently recessed topping wells.
           for(let j of sg)cyl(x+j*.918,1.112,z-.539,.025,.416,steel);
           q(x,1.31,z-.473,W,.063,.446,sea,'alloy');
           for(let j=0;j<6;j++){
             const u=x+(j-2.5)*.327;
             pressed(u,1.342,z-.466,.316,.393,.106,chrome);
             for(let h of sg)sphere(u,1.431,z-.466+h*.072,.1,.052,.079,[green,star,red,pine,cream,clay][j],'stone')
           }
           body(x,z-.472,W,.445,1.495)
         }
       }
       if(home){
         board();
         return
       }
       for(let s of sg){
         const x=s*hand*(w/2-.939);
         cabinet(x,-2.177,1.278,1.999,steel);
         if(s<0){
           for(let j of sg){
             stock(x,y,-2.177+j*.441,1.012,.79,sea);
             for(let n=-2;n<=2;n++)for(let m of sg)sphere(x+n*.168,y+.129,-2.177+j*.441+m*.154,.091,.102,.123,j>0?star:green,'stone')
           }
         }else{
           q(x,y+.026,-2.211,1.1,.051,1.661,oak);
           for(let j of sg){
             for(let n=0;n<4;n++)pressed(x,y+.052+n*.031,-2.211+j*.391,.491,.36,.032,sea);
             combo(x,y+.176,-2.211+j*.391,false)
           }
         }
       }
     }
     function desk(x,z,backpack=true){
       const dv=r.desk.seat-.443;
       body(x,z+.21,.918,1.382,.86+dv);
       if(!B)return;
       const [u,v]=pt(x,z);B.kit(r.desk.mesh,u,f+.013,v,r.a);for(const sign of sg){
         for(const off of [-.238,-.025])shadow(x+sign*.348,z+off,.123,.191);
         for(const off of [.244,.517])shadow(x+sign*.191,z+off,.117,.17)
       }
       if(backpack){
         const [bu,bv]=pt(x,z+.741);
         B.kit('Bag104',bu,f+.288+dv,bv,r.a,1,1,1,(+r.no+x>300?0xf9e0c4:0xffffff))
       }
     }
     function teachingWall(){
       // Face the pupils. Mount only one display per classroom, 100 mm or less off the plaster.
       const s=t==='lab'?-1:t==='class'?(r.desk.mesh==='desk3'?1:-1):1;
       const xu=s*(w/2-.102),z0=-4.994,theta=-s*half;
       const x=u=>xu-s*u,z=p=>z0+s*p;
       const panel=(u,v,W,h,color,depth=.029,stand=.035,m='wood')=>q(x(stand),v,z(u),depth,h,W,color,m);
       const tool=(key,u,v,W,h,color,stand=.103)=>part(key,x(stand),v,z(u),W,h,.027,color,'stone',theta);
       const line=(u,v,p,h,radius,c,stand=.141)=>{
         const vtx=(U,V0)=>{const [m,n]=pt(x(stand),z(U));return [m,f+V0,n]};
         B.beam(vtx(u,v),vtx(p,h),radius,c,'alloy')
       };
       const pin=(u,v,R,c,stand=.129)=>sphere(x(stand),v,z(u),.021,R,R,c,'alloy');
       const framed=(u,v,W,h,bg)=>{
         panel(u,v,W,h,0x996136,.071,.016);
         panel(u,v,W-.105,h-.111,bg,.021,.063,'stone')
       };
       function leaf(u,v,height,c){
         tool('leaf',u,v,.8*height,height,c);
         line(u-.403*height,v-.538*height,u+.329*height,v+.424*height,.009,cream);
         for(let j=-1;j<=1;j++){
           const p=u+j*height*.097,h=v+j*height*.146;
           line(p,h,p+.151*height,h-.028*height,.0065,cream);
           line(p,h,p-.046*height,h+.133*height,.0065,cream)
         }
       }
       function boat(origin,H){
         tool('hull',origin,1.622,1.47*H,.276*H,0x884739);
         line(origin,1.629,origin,1.695+.937*H,.018,0x704025);
         tool('sail',origin+.329*H,1.727+.464*H,.667*H,.919*H,cream);
         tool('rule',origin-.266*H,1.674+.302*H,.45*H,.584*H,star);
         panel(origin,1.337,1.807*H,.063,green,.018,.118)
       }
       if(t==='class'&&b){
         if(!k){
           framed(0,1.968,3.39,1.543,0xa3d0c3);
           for(let i=0;i<5;i++){
             const u=[-1.04,-.389,.251,.52,1.114][i],v=[2.19,1.762,2.241,1.629,2.089][i],size=[.823,.712,.532,.468,.683][i];
             tool('fin',u,v,size,size*.788,[0x2f7673,0xb95441,0x40608a,0x966645,0xc87639][i]);
             pin(u+.29*size,v+.03,.035,white)
           }
         }else{framed(0,1.992,3.192,1.749,0x4e8795);boat(-.601,.951);boat(.789,.669)}
       }else if(t==='class'&&r.desk.mesh==='desk2'){
         // A counting frame. Each row separates the natural and painted beads differently.
         for(let side of [-1,1]){
           panel(side*1.186,1.917,.092,1.439,oak,.124,.052);
           panel(0,1.917+side*.684,2.45,.085,0x88492f,.127,.052)
         }
         for(let i=0;i<4;i++){
           const v=1.461+.302*i,n=[10,+r.no%6,3,(+r.no%6)+3][i];
           line(-1.14,v,1.14,v,.014,ink,.081);
           for(let j=0;j<10;j++){
             const u=j<n?-1.037+.157*j:1.037-(9-j)*.157;
             sphere(x(.082),v,z(u),.091,.111,.072,j<n?[red,green,0x416699,clay][i]:0xeec989,'wood')
           }
         }
       }else if(t==='math'||t==='class'&&r.desk.mesh==='desk3'){
         // Plywood set square, chalk scale and brass pins, resting on a pair of pegs.
         tool('rule',-.781,2.135,1.317,1.261,0xe2ab4f,.056);
         for(let j=0;j<=12;j++)panel(-1.394+j*.099,1.549,.014,j%3===0?.074:.038,ink,.013,.078);
         panel(.014,1.295,3.171,.201,oak,.063,.049);
         for(let j=0;j<=30;j++)panel(-1.481+j*.099,1.346,.016,j%5?.069:.136,ink,.011,.091);
         for(let u of [-1.229,1.225])pin(u,1.238,.044,ink);
         line(.231,1.635,1.236,2.554,.068,green,.057);
         line(.127,2.6,1.124,1.674,.049,clay,.059);
         pin(.661,2.101,.058,star,.158)
       }else if(t==='class'){
         framed(0,2.045,3.177,1.815,0x2d6159);
         const n=+r.no%4,count=(+r.no%6)+3,step=Math.min(.456,2.855/count);
         for(let i=0;i<count;i++)for(let j=0;j<5;j++){
           const c=i<Math.min(3+n,Math.ceil(count*.61))?(j<3?0xedc970:0xb8d5c7):j<2?0xc57755:0x598f99;
           panel((i-(count-1)/2)*step,1.419+j*.313,step-.021,.295,c,.033,.09)
         }
       }else if(t==='lab'||t==='nature'){
         if(b||t==='nature'){
           // Mounted fish skeleton. Bone pairs are individual rods to a tapered spine.
           framed(0,2.133,3.53,1.524,0x2d5159);
           tool('fin',-.964,2.135,1.12,1.014,0x658988,.088);
           line(-1.366,2.114,1.063,2.114,.031,cream);
           for(let j=0;j<14;j++){
             const u=-.96+j*.146,h=.131+.383*sin(j*PI/14);
             for(let d of [-1,1])line(u,2.108,u-.15,2.108+d*h,.019,0xffdeaa)
           }
           tool('fold',1.185,2.133,.63,.626,0xe9d9b8,.134);
           pin(1.208,2.193,.081,ink,.168)
         }else{
           for(let j of [-1,0,1]){
             const u=j*.967;
             framed(u,2.032,.862,1.281,0xf2e3bf);
             leaf(u,2.082,.93-j*.15,[0x927045,0x48785c,0x718f56][j+1]);
             panel(u,1.521,.312,.056,ink,.015,.127)
           }
         }
       }else if(t==='art'){
         panel(0,2.83,3.51,.075,oak,.047,.05);
         for(let j of [-1,1]){
           framed(j*.832,2.007,1.482,1.42,j<0?0x447c8a:0xf6ca7a);
           if(j<0)boat(-.833,.705);else leaf(.831,2.084,.997,0x496f45);
           pin(j*.832,2.731,.055,red)
         }
       }else if(t==='robot'||t==='computer'){
         framed(0,2.164,3.42,1.123,0x344954);
         for(let i=0;i<6;i++){
           const u=i*.53-1.325,v=i%2?2.364:1.947;
           panel(u,v,.345,.266,0xdbb269,.047,.106);
           if(i<5){line(u,v,u+.26,v,.019,star);line(u+.26,v,u+.26,4.311-v,.019,star);line(u+.26,4.311-v,u+.53,4.311-v,.019,star)}
         }
       }
     }
     function board(){
       const W=min(4.91,w-1.26),z=-d+.353;
       q(0,1.904,z,W,1.78,.133,oak);q(0,1.904,z+.069,W-.126,1.629,.022,0x26594e,'stone');
       q(0,1.039,z+.136,W,.062,.234,oak);q(-.86,1.111,z+.158,.212,.082,.134,ink);
       sign(0,1.927,z+.093,3.46,1.11,fit.topic(r),fit.chalk(r),0x26594e);
       for(let s of sg){
         q(s*(W/2-.177),.52,z,.09,1.043,.135,ink,'alloy');
         cyl(s*(W/2-.177),.045,z,.143,.09,ink)
       }
       // The chalk ledge protrudes only at waist height. A full-depth wall here
       // would mask rays to the lettering situated 93 mm in front of the board centre.
       body(0,z,W,.174,2.76);
       if(!B){
         const [u,v]=pt(0,z+.136);
         solid(u,v,W,.234,f+1.008,.062,'furniture',r.a)
       }
     }
     function screen(x,z,y){
       q(x,y+.258,z,.647,.38,.064,ink,'alloy');q(x,y+.257,z+.036,.602,.328,.013,0x80c2bf,'glow');
       q(x,y+.055,z,.101,.11,.081,ink);q(x,y+.012,z+.173,.48,.024,.151,ink)
     }
     if(B){
       q(0,.009,-d/2,w-.21,.009,d-.21,['wash','wc','kitchen','lab'].includes(t)?0xd7e3d7:0xecd8b9,'tile');
       for(let s of sg){
         q(s*w*.21,3.748,-d/2,.302,.087,d*.692,oak);
         q(s*w*.21,3.685,-d/2,.254,.043,d*.671,bright,'glow');
         for(let z of [-2.1,-d+2.1])cyl(s*w*.21,3.868,z,.021,.175,ink);
         // The delivery portal carries its own split dado. Do not run the ordinary
         // classroom skirting through the open doorway on the opposite wing.
         if(t==='kitchen'&&!k&&s===(b?1:-1))continue;
         q(s*(w/2-.116),.411,-d/2,.076,.811,d-.25,0xbf9065);
         q(s*(w/2-.142),.831,-d/2,.103,.048,d-.25,oak)
       }
       q(0,3.32,-d+.231,w-.31,.201,.157,oak);
       for(let j=-2;j<=2;j++)q(j*.102,3.208,-d+.246,.051,.028,.033,ink);
       teachingWall()
     }
     if(['class','math','computer'].includes(t)){
       board();table(1.38,-d+1.512,1.427,.715,.916);
       for(let z of [-2.851,-4.291,-5.731])for(let x of [-2.446,-1.167,1.167,2.446]){
         desk(x,z,t==='class'&&((x>0)+(abs(x)>2)+(z===-4.291)+Number(r.no))%2===1);
         if(t==='computer')screen(x,z-.312,r.desk.top+.013)
       }
       if(t==='math')for(let j=0;j<6;j++)sphere(.921+j*.183,1.012,-d+1.5,.092,.096,.092,palette[j],'stone');
       for(let s of sg){
         q(s*(side-.676),.491,-.49,1.765,.982,.631,a);body(s*(side-.676),-.49,1.765,.631);
         for(let j=0;j<4;j++)q(s*(side-.01-j*.438),.494,-.814,.373,.872,.048,oak)
       }
     }else if(t==='lab'||t==='robot'||t==='nature'||t==='art'||t==='sky'){
       if(t!=='nature')board();
       for(let s of sg){
         const x=s*min(1.96,w*.239);
         table(x,-4.219,1.49,3.161,.911,t==='lab'?tile:ash);
         for(let j=0;j<3;j++){
           const z=-3.27-j*.982;
           if(t==='lab'){
             if(j===0){
               // Paired displacement tank. Equal cubes, shared water level, different draft.
               q(x,.939,z,1.162,.055,.705,ink,'alloy');
               q(x,1.146,z,1.094,.366,.647,0x57adb6,'glass');
               for(let v of sg){
                 q(x,1.249,z+.346*v,1.163,.587,.018,0xa4e6e4,'glass');
                 q(x,1.551,z+.346*v,1.171,.026,.027,ink,'alloy');
                 q(x+v*.567,1.249,z,.018,.587,.704,0xabdcdf,'glass');
                 q(x+v*.567,1.551,z,.027,.026,.707,ink,'alloy');
                 q(x+.229*v,v<0?1.374:1.274,z,.244,.244,.244,v<0?star:0x315b9b,'wood');
                 q(x+.229*v,1.332,z,.255,.011,.255,white,'alloy');
                 for(let side of sg)q(x+v*.567,1.253,z+.336*side,.024,.601,.024,ink,'alloy')
               }
               for(let j=0;j<8;j++)q(x-.488,1.038+j*.057,z+.359,j%2?.047:.091,.011,.008,ink,'alloy');
               q(x,1.329,z+.357,1.125,.012,.009,0x22798d,'stone')
             }else if(j===1){
               for(let u of sg){
                 const ox=x+u*.237;
                 cyl(ox,.95,z,.171,.075,ink);cyl(ox,1.188,z,.138,.405,0x68989d,'glass');
                 cyl(ox,1.015+(u>0?.09:.039),z,.132,u>0?.239:.137,u>0?0x4c958a:0x6f91ab,'glass');
                 for(let i=0;i<=5;i++)q(ox,1.062+.05*i,z+.133,i%2?.058:.084,.012,.011,ink,'alloy')
               }
             }else{
               cyl(x,.945,z,.264,.068,ink);cyl(x,1.176,z,.019,.46,ink);
               for(let u of sg){
                 sphere(x+u*.169,1.107,z,.119,.13,.119,u===s?green:0x7183a5,'stone');
                 cyl(x+u*.169,1.26,z,.051,.17,white);cyl(x+u*.169,1.336,z,.064,.03,star)
               }
             }
           }else if(t==='art'){
             if(j===1){
               q(x,.938,z,.929,.051,.548,oak);
               if(b||r.no==='412'){
                 part('hull',x,1.067,z,.823,.202,.282,b?green:red,'wood');
                 cyl(x,1.458,z,.016,.645,ink);
                 part('sail',x+.176,1.451,z,.343,.544,.021,cream,'stone');
                 part('rule',x-.152,1.357,z,.255,.359,.019,star,'stone')
               }else{
                 for(let h of sg)tube(x+h*.293,.964,z+.149,x+h*.026,1.641,z-.093,.022,oak,'wood');
                 tube(x,.964,z-.224,x,1.641,z-.093,.022,oak,'wood');
                 q(x,1.085,z+.128,.704,.036,.198,oak);
                 q(x,1.341,z+.161,.568,.468,.049,cream,'stone');
                 part('leaf',x,1.342,z+.193,.349,.36,.014,green,'stone')
               }
             }else{
               q(x,.923,z,.617,.021,.514,cream);for(let i=0;i<4;i++)cyl(x+.502,.97,z+i*.118-.205,.052,.118,palette[(i+j)%7])
             }
           }else if(t==='robot'){
             q(x,1.048,z,.51,.269,.378,green);q(x,1.277,z,.411,.183,.28,oak);
             for(let u of sg)sphere(x+.111*u,1.296,z+.15,.045,.045,.046,ink)
           }else if(t==='nature'){
             // Two types of vitrines. Exposed fins and branching specimens share the plinth.
             const w0=.784,base=.972;
             q(x,.942,z,w0,.062,.704,oak);
             q(x,base,z,.698,.023,.613,0x43726d,'stone');
             q(x,1.278,z,.752,.588,.651,0xb6d3d2,'glass');
             for(let u of sg)for(let v of sg)cyl(x+.372*u,1.282,z+.324*v,.011,.59,steel);
             q(x,1.581,z,w0,.03,.685,oak);
             q(x,1.002,z+.339,.253,.068,.034,cream);
             for(let j0 of sg)q(x+j0*.045,1.012,z+.358,.061,.009,.008,ink);
             if((j+(s>0?1:0))%2){
               cyl(x,1.103,z,.012,.244,star);
               part('fin',x,1.285,z,.641,.572,.061,[clay,0x528fa1,0xdb963f][j],'stone');
               sphere(x+.189,1.318,z+.037,.022,.022,.012,ink,'stone');
               for(let h=0;h<3;h++)tube(x-.096+h*.068,1.376,z+.034,x-.076+h*.068,1.212,z+.034,.011,cream)
             }else{
               sphere(x,1.053,z,.241,.093,.158,0x907456,'stone');
               for(let h=-2;h<=2;h++){
                 const u=x+.118*h,v=1.461-.064*abs(h);
                 tube(x,1.101,z,u,v,z+.052*h,.024,j>0?red:0xe59a72);
                 tube(u,v,z+.052*h,u-.028,v+.059,z+.07*h,.016,cream);
                 tube(u*.6+x*.4,v*.6+.44,z+.031*h,u+.047,v-.03,z-.068,.013,clay)
               }
             }
           }else if(t==='sky'){
             // The weather wing measures wind and rainfall. The main campus carries optical rigs.
             if(!b&&j!==1){
               for(let u=0;u<3;u++){
                 const theta=u*TAU/3;
                 tube(x,1.426,z,x+.263*cos(theta),.912,z+.263*sin(theta),.021,ink)
               }
               const aim=.179+(j===0?.149:0);
               tube(x-.349*s,1.424-aim,z,x+.296*s,1.424+aim*.848,z,.079,cream);
               tube(x+.263*s,1.424+aim*.754,z,x+.378*s,1.424+aim*1.083,z,.102,green);
               tube(x-.421*s,1.424-aim*1.206,z,x-.317*s,1.424-aim*.908,z,.044,ink);
               cyl(x,1.38,z,.069,.11,star)
             }else if(b&&j===0){
               cyl(x,.947,z,.196,.068,dark);cyl(x,1.281,z,.024,.635,steel);
               for(let i=0;i<3;i++){
                 const phi=i*TAU/3+.263,tx=x+.291*cos(phi),tz=z+.291*sin(phi);
                 tube(x,1.527,z,tx,1.527,tz,.012,dark);
                 if(B){
                   const [u,v]=pt(tx,tz);
                   const rot=new T.Quaternion().setFromEuler(new T.Euler(half,r.a-phi,0,'YXZ'));
                   B.add('porcelain',u,f+1.527,v,.213,.116,.213,white,'alloy',rot)
                 }
               }
               cyl(x,1.61,z,.051,.086,clay)
             }else if(b&&j===1){
               cyl(x,.953,z,.189,.081,ink);cyl(x,1.247,z,.169,.539,0x3b8eaa,'glass');
               cyl(x,1.126,z,.157,.27,0x397499,'glass');
               part('ring',x,1.518,z,.179,.192,.179,steel,'alloy');
               for(let n=0;n<=9;n++)q(x,1.051+.045*n,z+.168,n%3?.049:.102,.012,.008,ink,'alloy')
             }else if(b){
               cyl(x,.947,z,.242,.066,green);cyl(x,1.261,z,.019,.597,dark);
               tube(x-.354,1.503,z,x+.345,1.503,z,.014,steel);
               part('hull',x+.221,1.51,z,.207,.167,.031,clay,'stone');
               tube(x-.353,1.503,z,x-.254,1.574,z,.016,red);
               tube(x-.353,1.503,z,x-.254,1.43,z,.016,red)
             }else{
               cyl(x,.953,z,.214,.084,ink);cyl(x,1.065,z,.027,.152,star);
               sphere(x,1.35,z,.255,.255,.255,s>0?0x427c9d:red,'stone');
               part('ring',x,1.35,z,.304,.28,.304,star,'alloy')
             }
           }

         }
       }
       if(t==='nature')shelf(-1,-6.54,'bin');
     }else if(t==='wc'){
       for(let s of sg){
         for(let j=0;j<3;j++){
           const x=s*(w/2-.98),z=-d+.51+1.781*j;
           q(x,1.044,z,1.76,2.085,.087,a);body(x,z,1.76,.087,2.094);
           if(j===2)continue;
           sphere(x,.32,z+.95,.392,.31,.296,white,'stone');q(x+.311*s,.673,z+.95,.241,.579,.59,white,'stone');
           body(x,z+.95,.97,.613,.963)
         }
         table(s*(side-.092),-1.741,.781,1.804,.793,white);
         cyl(s*(side-.092),.821,-1.741,.261,.062,tile);
         cyl(s*(side+.155),.936,-1.741,.027,.291,ink);
         q(s*(side+.291),1.592,-1.741,.059,1.175,1.549,0x85aebe,'alloy')
       }
     }else if(t==='wash'){
       washroom()
     }else if(t==='kitchen'){
       mealService()
     }else if(t==='dining'||book||t==='rest'){
       for(let s of sg){
         if(book){shelf(s,-2.161);shelf(s,-5.364)}
         const x=s*(w*.225);
         for(let z of t==='rest'?[-5.756]:[-2.753,-5.759]){
           table(x,z,min(2.615,w*.267),1.127,.798,book?oak:ash);
           for(let u of sg){
             seat(x+.457*u,z+.938,book?a:green);
             if(t==='dining'){
               combo(x+.427*u,.798,z);
               cyl(x+.427*u,.877,z-.34,.059,.158,u>0?green:clay)
             }else q(x+.423*u,.838,z,.442,.081,.36,u>0?a:star)
           }
         }
       }
       if(t==='rest'){
         q(0,.026,-4.39,3.65,.021,2.798,0x80a492);shelf(1,-2.012);
         if(r.name.includes('心理')){
           // Break the direct view into the conversation corner. Keep the centre line clear.
           for(let j=0;j<3;j++){
             const x=-w/2+.626+j*.581;
             q(x,1.019,-3.221,.563,1.702,.093,j===1?tile:0x90b0a1,'stone');
             q(x,1.883,-3.221,.57,.037,.122,oak);
             for(let s of sg)q(x+s*.277,.956,-3.221,.036,1.871,.127,oak);
             body(x,-3.221,.578,.127,1.902)
           }
         }
       }
     }else if(t==='nurse'){
       for(let s of sg){
         let x=2.19*s;
         table(x,-5.331,1.423,2.867,.609,white);
         q(x,.7,-5.331,1.36,.19,2.761,tile);sphere(x,.865,-6.289,.515,.122,.294,white,'stone');
         for(let j=0;j<7;j++)q(x+.817*s,1.521,-4.013-j*.38+(j%2)*.018,.074,2.28,.397,j%2?tile:0x8cbdb7);
         body(x+.817*s,-5.169,.08,2.683,2.61);
         q(x+.817*s,3.287,-5.163,.106,1.326,.143,ink,'alloy');
         q(x+.817*s,2.663,-5.163,.113,.063,2.708,ink,'alloy')
       }
       table(-1.962,-1.772);screen(-1.962,-1.911,.778);
       cabinet(2.051,-1.604,1.41,.817,0x77a59e);
       for(let i=0;i<3;i++)pressed(2.051,.908+.061*i,-1.604,1.177,.591,.064,white);
       for(let s of sg){
         const x=2.19*s;
         q(x,.543,-6.776,1.479,.902,.083,0x76a095,'alloy');
         q(x,.692,-3.914,1.395,.189,.064,0x76a095,'alloy');
         for(let u of sg)cyl(x+.655*u,.5,-3.914,.021,.977,steel);
         tube(x-.655,.981,-3.914,x+.655,.981,-3.914,.026,steel)
       }
     }else if(t==='store'||t==='sport'){
       for(let s of sg)for(let z of [-2.211,-5.852])shelf(s,z,t==='sport'||r.name.includes('体育')?'orb':'bin');
       if(t==='sport')for(let i=-1;i<=1;i++)q(i*1.595,.043,-4.532,1.223,.064,4.192,palette[2+i]);
       else for(let s of sg){q(s*1.341,.368,-6.277,1.26,.736,1.081,oak);body(s*1.341,-6.277,1.26,1.081)}
       if(r.name.includes('乐器'))for(let s of sg){
         const x=s*1.341,z=-6.277;
         cyl(x,1.009,z,.438,.543,s>0?red:green);
         for(let y of [.774,1.257])part('ring',x,y,z,.436,.368,.436,star,'alloy');
         cyl(x,1.286,z,.418,.026,cream);
         for(let j=0;j<10;j++){
           const theta=j*PI/5;
           cyl(x+.441*cos(theta),1.012,z+.441*sin(theta),.011,.476,chrome)
         }
         for(let t of sg)tube(x+t*.251,1.312,z-.187,x-t*.182,1.312,z+.19,.012,oak,'wood')
       }
     }else if(t==='music'||t==='theatre'){
       board();
       for(let j=-2;j<=2;j++)for(let z of [-2.464,-3.914,-5.364])if(j)seat(j*1.239,z,palette[3+j]);
       if(t==='music'){
         table(0,-6.42,2.61,.738,.774,ink);
         q(0,.961,-6.682,2.61,.413,.261,ink);
         q(0,1.182,-6.682,2.678,.041,.283,oak);
         for(let s of sg){
           q(1.22*s,.491,-6.447,.128,.978,.731,ink);
           q(.183*s,.976,-6.493,.345,.232,.024,cream,'stone');
           for(let j=0;j<5;j++)q(.183*s,.923+j*.029,-6.477,.249,.006,.006,ink)
         }
         for(let i=-16;i<=16;i++){
           q(i*.074,.796,-6.218,.068,.044,.316,white);
           if(![1,4].includes((i+16)%7))q(i*.074+.037,.842,-6.309,.042,.05,.174,ink)
         }
       }
     }else{
       shelf(-1,-5.12);
       for(let s of sg){
         table(s*w*.191,-4.831,2.237,1.011);screen(s*w*.191,-5.048,.777);
         seat(s*w*.191,-3.941);q(s*w*.191+.67,.814,-4.722,.38,.074,.53,a)
       }
       if(t==='radio')for(let s of sg){
         q(s*1.623,1.086,-6.962,1.041,2.171,.893,ink);
         body(s*1.623,-6.962,1.041,.89,2.18);
         for(let y of [.653,1.63])sphere(s*1.623,y,-6.526,.351,.351,.063,star,'alloy')
       }
     }
   }

   function yard(){
     const {box,add,rod,kit,beam,tag}=detail;
     function outside(kind,x,z,text,r=2.54,yaw=0){
       const item=act(x,z,0,r,text,()=>fit.outside(kind),yaw);
       campus.outdoor.push({...item,kind})
     }
     // Same rooted, wind-animated branch meshes and leaf atlas as the rest of the island.
     // landscapeGroup wants absolute matrices. Keep the render tiers and trunk guards independent.
     const grove=landscapeGroup(title+' · 校园林荫',1040);
     const seedAt=(x,z,i)=>R8.hash(Math.round((x+50)*73)+i,Math.round((z+80)*167)+b*103);
     campus.planting=[];
     function bush(x,z,foot,w,h,n){
       const p=map(x,foot,z),j=seedAt(x,z,n);
       const matrix=Canopy10.frame(p.x,p.y,p.z,w,h,w*(.8+j*.17),A+j*TAU);
       const c=new T.Color(j<.45?0x9eae7e:0xadbc86).multiplyScalar(1.08+j*.32);
       Canopy10.clump(grove.add,matrix,c,1,122,17,false)
     }
     function tree(x,z,R=2.53,n=0){
       const j=seedAt(x,z,n),i=seedAt(z,x,13),species=b&&R>2.9?0:2;
       const amber=!!(b&&n===2),H0=R<2?5.04+1.04*j:R<2.9?6.04+j*1.358:7.19+j*.97;
       const radius=R*(.923+.104*i),angle=A+TAU*j,depth=.823+.151*i;
       const p=map(x,.298,z),tint=amber?new T.Color().setRGB(3.87,.602,.205):
         new T.Color([0xb7c798,0x94bd96,0xa6b484,0xc3c680][Math.floor(4*i)]).multiplyScalar(1.104+.185*j);
       const lower=R>2.93?18:13.6;
       Canopy10.plant(grove.add,Canopy10.frame,p.x,p.y,p.z,H0,radius,depth,angle,tint,
         new T.Color(0xc8b095),species,lower,87,1030,true);
       solid(x,z,2.064,2.064,0,.413,'trunk');
       solid(x,z,.47,.47,.413,H0*.46,'trunk');
       canopyAt(p.x,p.z,radius*.92,p.y+H0*.453,p.y+H0*1.14);
       campus.planting.push({x:p.x,y:p.y,z:p.z,u:x,v:z,species,height:H0,radius,near:lower,mid:87,amber});
       add('disc',x,.142,z,1.4,.274,1.4,cream);
       add('disc',x,.293,z,1.27,.078,1.27,0x68533d);
       add('ring',x,.344,z,1.316,1.37,1.316,oak,'wood');
       for(let k=0;k<5;k++){
         const t=TAU*(k/5+j),u=x+.762*cos(t),v=z+.762*sin(t);
         bush(u,v,.524,.394+.071*i,.386+.096*sin(k*3.612+j),k+6)
       }
       add('contact',x,.016,z,R*1.236,1,R,0x493921,'shade')
     }

     function bench(x,z,len=3.8){
       for(let i=-2;i<=2;i++)box(x,.467,z+i*.122,len,.093,.107,oak,'wood');
       for(let s of sg)box(x+s*len*.358,.22,z,.175,.44,.46,ink,'alloy');
       solid(x,z,len,.578,0,.52,'furniture')
     }
     function fence(x,z,w,d){
       wall(x,z,w,d,0,.396,0xbda583);
       box(x,1.348,z,w,.091,d,green,'alloy');
       const n=Math.ceil(max(w,d)/.603);
       for(let i=0;i<n;i++)rod(x+(w>d?((i+.5)/n-.5)*w:0),.834,z+(w<d?((i+.5)/n-.5)*d:0),.033,.974,green);
       solid(x,z,w,d,.391,.984,'wall')
     }
     fence(0,-30.8,74,.23);
     for(let i=-2;i<=2;i++)tree(i*11.63,-28.032+.31*sin(5.24*i),1.894,i+21);
     for(let s of sg){
       fence(37*s,-1.94,.23,57.9);
       fence(s<0?-20.5:18.08,27,s<0?33:28.16,.25);
       for(let z of [-27.55,-16,-4,8,20])if(s<0||z===-27.55)tree(s*(b?33.41:34.63),z,1.75,z+31);
       for(let j=0;j<4;j++){
         const z=22.83-j*6.72;
         box(3.048*s,.017,z,.231,.019,6.724,star);
         rod(s*3.584,1.109,z,.073,2.218,ink);
         add('pebble',3.584*s,2.25,z,.193,.233,.193,bright,'glow');
         solid(3.584*s,z,.148,.148,0,2.417,'pier')
       }
       box(s*3.86,2.092,26.98,.489,4.184,.634,ink,'alloy');
       solid(s*3.86,26.98,.489,.634,0,4.18,'pier');
       kit('fork',s*3.884,0,26.982,half);
       box(s*3.861,.28,26.979,.883,.56,1.31,cream)
     }
     box(0,.008,(front+31.905)/2,5.94,.014,31.87-front,0xece0c7,'tile');
     box(34.485,.008,10.09,3.465,.014,43.44,0xd6b996,'tile');
     for(let z=29;z>-5;z-=3.51)box(34.48,.018,z,1.371,.009,.267,cream);
     canopy(b?'swell':'copper',0,4.239,27,0,1.27,.844,b?.204:.66);
     box(0,3.911,27,9.311,.582,.544,ink,'alloy');
     tag(0,3.921,27.281,0,4.893,.566,title,b?'TIDAL GARDEN   /   CAMPUS II':'APRICOT COURT   /   CAMPUS I',C);
     // Low hedges follow the square plinths. Deliberate gaps at all paths.
     for(let s of sg)for(let j=0;j<3;j++){
       const x=s*(13.73+j*6.47),z=25.96;
       box(x,.21,z,5.632,.412,1.06,cream);
       box(x,.419,z,5.374,.022,.876,0x835b3c);
       for(let i=0;i<9;i++){
         const u=x+(i-4)*.593;
         bush(u,z+.067*sin(i*4.153),.687,.551+.093*sin(i*2.87),.482+.117*seedAt(u,z,j),i)
       }
       solid(x,z,5.547,1.059,0,.876,'furniture')
     }
     // Visitor pavilion, with an open check-in counter to the pedestrian forecourt.
     wall(-7.753,22.184,5.1,.216,0,3.145,C);
     wall(-10.19,24.27,.213,4.024,0,3.145,cream);
     wall(-7.754,26.298,5.087,.216,0,1.019,oak,'wood');
     for(let s of sg)wall(-5.354,24.303+s*1.976,.237,.239,0,3.127,ink);
     box(-7.73,3.163,24.224,5.714,.233,4.858,ink,'alloy');
     box(-7.738,1.073,26.283,5.19,.135,.699,cream);
     tag(-7.744,2.883,26.447,0,2.172,.476,'门卫 · 来访登记','VISITORS',C);
     outside('guide',-6.02,27.742,'访客登记 · 校园平面',2.8);
     outside('guide',0,24.89,'今天上什么课',2.75);
     outside('guide',0,front-(b?.966:3.24),'校园导览与集章册',2.7);
     box(0,3.382,front+.253,7.126,.732,.297,ink,'alloy');
     tag(0,3.394,front+.413,0,5.112,.613,title,'中央梯 ↑　　　西梯 ←　　　→ 东梯',C);
     if(!b){
       // Measured markings, recessed key, rebound board, hoop, net and shot target.
       const X=-19.006,Z=10.193,line=0xfff5d8;
       box(X,.018,Z,30.13,.031,17.07,red,'tile');
       // A rack in the run-off area, beyond the end line of the shot challenge.
       for(let j of [-1,1]){
         box(X+j*1.44,.45,Z+9.419,.098,.89,.671,ink,'alloy');
         box(X,.627,Z+9.419+j*.234,2.873,.082,.046,ink,'alloy')
       }
       box(X,.474,Z+9.419,2.84,.069,.537,oak,'wood');
       for(let j=-2;j<=2;j++){
         const x=X+j*.512;add('pebble',x,.753,Z+9.419,.242,.242,.242,0xce6435,'stone');
         add('ring',x,.753,Z+9.419,.242,.161,.242,ink,'alloy')
       }
       solid(X,Z+9.419,3,.648,0,1,'furniture');
       box(X,.038,Z,28,.014,15,0x538d88);
       const stroke=(x,z,w,d)=>box(X+x,.057,Z+z,w,.014,d,line);
       stroke(0,0,.071,15);
       function curve(cx,r,lo,hi){
         for(let j=0;j<32;j++){
           const t=lo+(hi-lo)*(j+.5)/32;
           box(X+cx+r*cos(t),.058,Z+r*sin(t),.071,.015,r*(hi-lo)/32+.01,line,'stone',-t)
         }
       }
       curve(0,1.8,0,2*PI);
       for(let s of sg){
         stroke(14*s,0,.082,15);stroke(0,7.5*s,28,.082);
         box(X+11.12*s,.048,Z,5.766,.005,4.81,0xd39b65);
         stroke(8.24*s,0,.059,4.85);
         for(let h of sg)stroke(11.12*s,2.409*h,5.81,.073);
         curve(8.24*s,1.793,0,2*PI);curve(12.45*s,6.75,s<0?-half:half,s<0?half:3*half);
         const p=X+14.411*s;
         rod(p,1.918,Z,.104,3.821,ink);
         beam([p,2.529,Z],[p-1.381*s,3.56,Z],.076,ink);
         box(p-.766*s,3.729,Z,1.53,.126,.116,ink,'alloy');
         box(p-1.532*s,3.507,Z,.09,1.192,1.839,white);
         box(p-1.587*s,3.392,Z,.042,.513,.743,red);
         box(p-1.615*s,3.392,Z,.019,.449,.682,white);
         add('ring',p-1.929*s,3.084,Z,.269,.29,.269,red,'alloy');
         for(let i=0;i<10;i++){
           let a=i*PI/5;
           beam([p-1.929*s+.264*cos(a),3.084,Z+.264*sin(a)],[p-1.929*s+.19*cos(a+.42),2.649,Z+.19*sin(a+.42)],.012,white)
         }
         solid(p,Z,.274,.274,0,3.91,'pier');
         bench(X+s*5,20.173,5.87)
       }
       outside('basket',X+8.24,Z,'体育课 · 定点投篮',3.85,half);
       outside('sprint',X,Z,'体育课 · 触线折返',3.56,-half);
       for(let i=0;i<4;i++){
         let z=9.82+i*1.676;
         wall(17.95,z,19.5,1.441,0,.417+i*.158,cream);
         for(let j=-2;j<=2;j++)box(17.95,.457+i*.158,z+.236*j,19.54,.093,.199,oak,'wood')
       }
       for(let x of [7.25,28.78])for(let z of [5.15,18.661])tree(x,z,2.42,x<10?1:2);
       for(let x of [12,18,24])tree(x,22.482,2.461,x===18?0:2);
       box(17.85,.023,5.467,12.1,.032,5.689,0xbc8860,'wood');
       for(let s of sg){
         rod(17.85+s*4.87,1.844,3.694,.125,3.688,ink);
         solid(17.85+s*4.87,3.694,.264,.264,0,3.688,'pier');
         for(let j=0;j<6;j++)box(17.85+s*(4.74-.21*j),1.883,3.878+.109*(j%2),.228,3.543,.138,j%2?red:0x96342e,'wood')
       }
       box(17.85,3.707,3.695,10.11,.212,.207,oak,'wood');
       for(let j=-4;j<=4;j++)add('pebble',17.85+j*1.104,3.523,3.698,.123,.153,.123,bright,'glow');
       outside('stage',17.85,5.467,'露天剧场 · 排演校庆',4,PI)
     }else{
       for(let s of sg){
         const x=10.091*s;
         add('disc',x,.042,.232,5.322,.071,6.771,0x9bb775,'leaf');
         tree(x,.462,3.541,s<0?2:1);tree(24*s,20,3.02,1);
         for(let j=0;j<6;j++){
           const t=j*PI/3;
           const u=x+3.743*cos(t),v=.462+4.173*sin(t);
           box(u,.416,v,3.265,.168,.698,oak,'wood',half-t);
           for(let l of sg)rod(u+1.156*l*sin(t),.188,v-1.156*l*cos(t),.117,.378,ink);
           solid(u,v,3.265,.698,0,.503,'furniture',half-t)
         }
         for(let j=0;j<6;j++){
           const xx=x+sin(j*2.355)*1.986,zz=15.724+1.584*j;
           add('disc',xx,.047,zz,1.023,.075,.676,palette[j]);
           add('disc',xx,.089,zz,.825,.019,.491,cream)
         }
       }
       outside('grove',-9.832,6.933,'树庭观察课 · 找出叶色',2.51);
       outside('tide',10.046,-5.991,'潮汐课 · 复原观测顺序',2.57,PI);
       outside('relay',10.14,15.831,'运动课 · 踏石接力',3.223,PI)
     }
     grove.finish()
   }
   function silhouette(){
     const {box,kit}=distant;
     for(let s of sg){
       box(s*3.878,2.085,27,.45,4.17,.567,ink);
       if(!b){
         for(let k=0;k<N;k++)for(let i=0;i<7;i++)kit('arcLow',s*(6+i*4),k*H,-2.491);
         for(let j=0;j<8;j++)kit('copperLow',(j-3.5)*8,N*H+.248,s*9.63-14,0,1,1,1.18)
       }else{
         for(let j=-1;j<=1;j++)kit('swellLow',s*23.5,N*H+.252,8.21*j+.38,half*s,1.026,1,1.08);
         for(let x of [5.45,11.18,16.76])box(s*x,4.2,front,.322,8.4,.311,oak);
         for(let z of [-11.7,-6,0,6,11.7])box(17*s,4.2,z,.322,8.4,.311,oak)
       }
     }
     if(b)for(let i=0;i<8;i++)kit('swellLow',(i-3.5)*7.72,N*H+.203,-18.53,0,.965,1,1.07);
     else{
       kit('copperLow',0,4.3,-.477,0,1.12,1,1.044);
       box(-19.006,.018,10.193,30,.03,17,red);box(-19.006,.039,10.193,28,.012,15,green);
       box(17.95,.21,12.2,19.5,.42,6.91,oak)
     }
     kit(b?'swellLow':'copperLow',0,4.239,27,0,1.27,.844,b?.204:.66);
     box(-7.73,3.163,24.224,5.714,.233,4.858,ink);
     box(0,.008,(front+31.905)/2,5.94,.014,31.87-front,0xece0c7)
   }
   yard();silhouette();shell.end();detail.end();distant.end();
   const variable=detail.g.children.filter(o=>o.userData.schoolProfiles);
   let grade=-1;
   function load(camera,q=2){
     const eye=camera.position,dist=hypot(eye.x-X,eye.z-Z);
     const range=dist*clamp((camera.fov||62)/62,.064,1);
     root.visible=range<(q===0?565:984);
     if(!root.visible&&!campus.live.size)return;
     detail.g.visible=range<(q===0?60:q===1?84:112);
     distant.g.visible=!detail.g.visible;
     const low=+(q===0||range>(q===1?55:84));
     if(detail.g.visible&&low!==grade){
       grade=low;
       for(let mesh of variable){
         mesh.geometry=geometry(mesh.userData.schoolProfiles[grade]);
         mesh.computeBoundingSphere()
       }
     }
     mats.glow.color.setRGB(.91+nightMix.value*.68,.836+nightMix.value*.31,.631+.08*nightMix.value);
     const indices=new Set();
     const need=(p,lim,eyeH)=>{
       if(!p||hypot(p.x-X,p.z-Z)>lim)return;
       const h=(p.y+eyeH-base)/H,i=Math.floor(h);
       if(i>=0&&i<N)indices.add(i);
       if(h-i<.163&&i>0&&i<=N)indices.add(i-1);
       if(h-i>.886&&i>=-1&&i<N-1)indices.add(i+1)
     };
     if(root.visible&&range<(q===0?66:97)){
       need(eye,range<63?1000:94,0);need(P,61,1.53);need(state.peer,57,1.53)
     }
     for(let [i,g] of campus.live)if(!indices.has(i)){
       drop(g);campus.live.delete(i)
     }
     for(let i of indices)if(!campus.live.has(i)){
       const m=batch(root,title+' · '+(i+1)+'F');
       for(let r of campus.floors[i].rooms)furnish(r,m);
       campus.live.set(i,m.end())
     }
   }
   campus.load=load;detailCallbacks.push(load);
   campus.guide=fit.guide;campus.diagram=fit.diagram;campus.records=fit.records;
   campus.shots=b?[[0,1.59,25,0,.051],[-1,1.59,8,.28,.09],[16.33,1.59,13,-.137,.08],[-19.4,5.79,-9.89,-.66,-.03]]:
     [[0,1.59,25,0,.169],[.4,1.59,4,0,.064],[0,1.59,-8.9,0,.02],[-22.5,5.79,-17.462,0,-.13]];
   function staff(x,z,k,face,role,story,style,start=475,end=990){
     const p=map(x,k*H,z);
     campus.staff.push({...p,face:A+face,role,story,style,start,end})
   }
   staff(-7.534,25.264,0,0,'值班老师','正门直走到中央梯。东西两端各有一座楼梯，课后也能补课。',2,425,1120);
   for(let r of campus.rooms){
     if(r.kind==='class'){
       // Stand beside the right-hand end of the lectern, turned toward the class.
       // Keep the entire question panel visible even from the outermost front desk.
       const [x,z]=roomAt(r,2.76,-r.d+1.419);
       staff(x,z,r.k,r.a-.37,'班主任','今天上「'+fit.topic(r)+'」。在教室内按互动键，完成三道练习就能收集本班印章。',(+r.no)%4);
       campus.staff[campus.staff.length-1].room=r.no
     }
     if(['library','dining'].includes(r.kind)){
       const [x,z]=roomAt(r,0,-r.d+1.19),book=r.kind==='library';
       staff(x,z,r.k,r.a,book?'图书管理员':'配餐员',book?'先看书架分区，同一区按号码从小到大排。':'从主食开始选择，再挑一份配菜和一种水果。',book?1:3,book?480:660,book?1065:825)
     }
   }
   sites.set(id,campus);all.push(campus);return campus
 }
 function populate(stay,posts){
   for(let c of all)for(let p of c.staff){
     const l=stay(c.id,p.x,p.z,p.face,p.y,p.role,{night:false,style:p.style});
     l.story=p.story;l.post={start:p.start,end:p.end};posts.push(l)
   }
 }
 function shelters(zone){
   for(let c of all){
     const add=(x,z,w,d)=>{
       const p=c.map(x,0,z);
       zone('civic',p.x,p.z,w,d,c.y-.06,c.y+c.levels*H-.19,c.site.angle||0)
     };
     if(c.site.variant){
       add(0,-20.8,60,8.4);add(-25.75,0,8.5,24);add(25.75,0,8.5,24)
     }else add(0,-14,64,22)
   }
 }
 return {install,populate,shelters,all,sites,points:()=>all.map(c=>c.point),get:id=>sites.get(id)}
})();
