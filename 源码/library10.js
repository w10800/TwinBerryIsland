// 林荫书房 · The western footbridge runs through the building. Local X is
// the old east/west walkway. Strong oak ribs carry a daylight lantern above it.
const Library10=(()=>{
 'use strict';
 const {group,model,phong,hash,visibility,draw,canvasTexture}=R8;
 const station=byId.J,rot=station.rotation*rad,Y0=2.2,Y1=7.34,ceiling=11.499;
 const root=group('林荫书房 · 森林手帐',R8.root,station.x,0,station.z,rot);
 visibility(root,station.x,6,station.z,623);
 const structure=model(group('木拱与天井',root));
 const room=model(visibility(group('双层阅览廊',root),station.x,6,station.z,126));
 const trim=model(visibility(group('精装书脊与灯饰',root),station.x,6,station.z,58),false);
 const low=model(visibility(group('远景书架',root),station.x,6,station.z,339,126),false);
 const ink=0x273d3d,iron=0x3f5353,teal=0x285a58,pine=0x44635d,mist=0x93ada8,
   ivory=0xf5efdf,earth=0xb3a289,bronze=0xc5a775,cocoa=0x695342,ash=0xb49977,
   moss=0x89997b,plaster=0xeae6dc,plum=0x8f5b4c,sun=0xffde98;
 const oak=R8.finish('书房 · 油蜡木',islandTextures.wood,[.373,.632,.417],5.219,.07,23,0x302b29,.613);
 const timber=R8.finish('书房 · 梁架',islandTextures.wood,[.533,.178,.611],5.272,.09,21,0x2b2620,.77);
 const stone=R8.finish('书房 · 米白微孔石',islandTextures.stone,[.215,.363,.216],3.467,.073,27,0x332f2e,.92);
 const cloth=R8.finish('书房 · 亚麻',islandTextures.fabric,[1.331,1.241,1.567],2.374,.113,18,0x1a1715,.787);
 const metal=phong('书房 · 发纹铜',0xffffff,74,0x746658,{vertexColors:true});
 const paint=phong('书房 · 细砂纸',0xffffff,17,0x191916,{vertexColors:true});
 const lamp=phong('书房 · 乳白灯',0xffffff,54,0x5f5044,{vertexColors:true,emissive:0xffca82});
 const glass=phong('书房 · 林影',0xffffff,117,0x809ba3,{transparent:true,opacity:.155,depthWrite:false,vertexColors:true});
 glass.customProgramCacheKey=()=>'library-bent-glass-v10';
 glass.onBeforeCompile=sh=>{
  sh.uniforms.lnDusk=nightMix;
  sh.fragmentShader='uniform float lnDusk;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 slope=normalize(vViewPosition);
    vec3 skyRay=inverseTransformDirection(reflect(-slope,normal),viewMatrix);
    float f=pow(1.-abs(dot(slope,normal)),3.);
    float mixRate=smoothstep(-.07,.42,skyRay.y);
    vec3 glaze=mix(vec3(.039,.112,.089),vec3(.51,.661,.72),mixRate);
    outgoingLight=mix(outgoingLight,glaze*(1.-lnDusk*.68),.53+.31*f);
    diffuseColor.a+=.437*f;
    #include <opaque_fragment>`)
 };
 const leafPaint=phong('榕树 · 透光叶脉',0xffffff,19,0x252b15,{vertexColors:true});
 const lightSet=[oak,timber,stone,cloth,metal,paint,leafPaint];
 detailCallbacks.push(()=>{
   if(!root.visible)return;
   lamp.emissiveIntensity=.33+1.485*nightMix.value;
   for(let a of lightSet){
     const gain=(a===timber?.044:.019)+nightMix.value*.031;
     a.emissive.setRGB(gain, gain*.714,gain*.438)
   }
 });
 const doors=[],coordinates=[],seats=[];
 const stop=frame.clone();setFrame(station.x,station.z,station.rotation);
 const pos=(x,y,z,yaw=0,pitch=-.073)=>{const [u,v]=local(station,x,z);return {x:u,y,z:v,yaw:yaw-rot,pitch}};
 const patchPositions=[];
 const blockAt=(x,z,w,d,l,h,k='wall',a=0)=>{
   patchPositions.push([x,z,w,d,l,h,k,a]);bodyAt(x,z,w,d,l,h,k,a/rad)
 };
 const cap=(m,x,z,w,d,l,h,c,mat=oak,k='wall',r=0,a=0)=>{
   if(h<=l||w<=0||d<=0)return;
   m.panel(x,(l+h)*.5,z,w,h-l,d,c,mat,r,a?[0,a,0]:null);
   blockAt(x,z,w,d,l,h,k,a)
 };
 const beam=(m,a,b,w,c,mat=timber,d=w)=>{
   const dir=new V(b[0]-a[0],b[1]-a[1],b[2]-a[2]),len=dir.length();
   if(len<.003)return;
   const q=new T.Quaternion().setFromUnitVectors(new V(0,1,0),dir.normalize());
   m.panel((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,w,len+.032,d,c,mat,0,q)
 };
 const halo=(x,h,z,p=.57)=>{
   const q=pos(x,h,z);
   Skyline9.lamp(q.x,h,q.z,p,.145,.844);
   recorded.accents.push([q.x,h,q.z,2.142,p])
 };
 const act=(x,y,z,r,label,fn,w=.439)=>{
   const a=pos(x,y,z);
   coordinates.push({x:a.x,y,z:a.z,label});
   return R8.action(a.x,y,a.z,r,label,fn,()=>abs(P.y-y)<.443,w)
 };
 function plank(m,x,y,z,w,d,c,mat,depth=.231){
   cap(m,x,z,w,d,y-depth,y,c,mat,'slab')
 }
 function flat(m,x,y,z,w,d,c,mat=paint){
   m.face([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,mat)
 }
 const sides=[-1,1];


 function architectureJ(){
   const b=structure.panel;
   architecture.buildings.push([...getPose(0,0),20,14,2,14.187]);
   // The original terrace levels are retained at both bridge joints.
   plank(structure,0,2,0,23.01,18.018,0xc7b393,R8.ipe,.311);
   plank(structure,0,Y0,0,19.991,14.023,0xd5c1a2,oak,.211);
   for(let s of sides){
     b(s*11.445,1.811,0,.124,.341,18.059,cocoa,oak);
     b(0,1.819,s*8.954,22.841,.356,.113,cocoa,oak);
     b(0,2.113,s*7.018,19.892,.083,.039,bronze,metal);
     for(let i=-6;i<=6;i++)if(abs(i)>1){
       b(i*1.79,1.407,s*8.517,.176,1.042,.188,cocoa,timber)
     }
   }
   for(let i=-7;i<=7;i++){
     const x=i*1.277;
     b(x,Y0+.007,0,.007,.014,13.851,0x826f5c,oak)
   }
   // The loft has two full openings. The stair is outside the daylit well.
   const deck=(a,b,c,d)=>{
     plank(structure,(a+b)/2,Y1,(c+d)/2,b-a,d-c,0xb29977,oak,.266)
   };
   deck(-9.986,9.986,-6.982,-3.978);
   deck(-9.986,-5.036,-3.978,2.719);
   deck(5.036,9.986,-3.978,2.719);
   deck(-9.986,9.986,2.719,3.545);
   deck(-9.986,.831,3.545,5.851);
   deck(8.233,9.986,3.545,5.851);
   deck(-9.986,9.986,5.851,7.175);
   // River and bridge entrances are through-open at ground level.
   for(let s of sides){
     const x=s*9.876;
     for(let t of sides){
       const z=6.868*t,l=1.929,r=9.77;
       const co=(l+r)*.5*s;
       cap(structure,co,z,r-l,.152,Y0,6.932,0xb1c5bf,glass,'glass');
       b(co,2.356,z,r-l,.311,.24,ash,oak);
       for(let i=0;i<=5;i++){
         const u=(l+(r-l)*i/5)*s;
         b(u,4.597,z,i===0?.161:.078,4.813,.21,i===0?cocoa:iron,i===0?oak:metal);
         trim.panel(u+.035*s,4.707,z+.117*t,.019,4.416,.023,bronze,metal)
       }
       for(let y of [2.44,5.688,6.907])b(co,y,z,r-l,.073,.266,ink,metal);
       const A=2.618,B=6.917,cz=(A+B)*.5*t;
       cap(structure,x,cz,.155,B-A,Y0,6.983,0xb8d0cf,glass,'glass');
       for(let i=0;i<4;i++)b(x,4.615,t*(A+(B-A)*i/3),.191,4.813,.088,ink,metal);
       for(let y of [2.45,5.23,6.91])b(x,y,cz,.235,.134,B-A,cocoa,oak);
       for(const z of [2.629*t,6.792*t]){
         const u=9.563*s;
         cap(structure,u,z,.397,.368,Y0,11.295,cocoa,timber,'post');
         b(u,2.514,z,.519,.629,.502,earth,stone);
         for(let h of [2.834,3.033,6.347,6.61,7.516,10.492,10.663]){
           b(u,h,z,.451,.054,.441,bronze,metal)
         }
         const a=[u,8.965,z],e=[s*7.937,11.091,z];
         beam(structure,a,e,.159,ash,timber,.238);
         beam(structure,[u,10.108,z],[s*8.273,11.284,z],.114,cocoa);
         beam(structure,[u,5.314,z],[s*8.096,6.923,z],.182,ash,timber,.195)
       }
       const outer=2.117*s;
       b(outer,4.628,z,.134,4.748,.416,cocoa,timber);
       b(s*2.259,4.441,z+.217*t,.03,3.697,.053,sun,lamp);
       b(s*2.061,4.179,z+.227*t,.043,.76,.074,bronze,metal);
       const st=2.438;
       for(let i=0;i<6;i++)b(s*(st+i*.143),4.569,z+.219*t,.052,4.449,.237,ash,oak,0,[0,.174*s,0]);
       // Bronze-jointed ledgers leave enough clear height for the covered walks.
       if(s>0){
       cap(structure,0,z,3.89,.274,5.797,7.1,0x735a44,timber,'beam');
       b(0,5.739,z,.119,.069,.498,bronze,metal);
       for(let y of [5.819,6.903])b(0,y,z+.097*t,4.101,.055,.253,bronze,metal);
       }
     }
     cap(structure,x,0,.273,5.289,6.967,7.136,ash,timber,'beam');
     // Upper windows are single thin panes, split by mullions at real bay spacing.
     cap(structure,x,0,.102,13.688,Y1,11.229,0xa6bec2,glass,'glass');
     b(x,Y1+.145,0,.203,.293,13.66,cocoa,oak);
     for(let j=-4;j<=4;j++)b(x,9.313,j*1.687,.152,3.98,.075,iron,metal);
     for(let h of [Y1+.356,10.621,11.189])b(x,h,0,.22,.082,13.697,bronze,metal);
     const z=s*6.841;
     cap(structure,0,z,19.826,.116,Y1,11.425,0xadc8c6,glass,'glass');
     b(0,Y1+.173,z,19.976,.347,.232,ash,oak);
     for(let j=-7;j<=7;j++){
       const u=j*1.391;
       b(u,9.371,z,.084,4.063,.198,iron,metal)
     }
     for(let h of [7.612,10.513,11.312])b(0,h,z,19.812,.082,.201,bronze,metal);
     b(0,7.138,s*7.013,20.656,.292,.412,0x7e644e,timber);
     b(0,7.006,s*7.147,20.39,.048,.219,sun,lamp);
     b(0,6.661,s*7.369,8.66,.166,1.362,ash,oak);
     b(0,6.543,s*7.943,8.731,.088,.127,bronze,metal);
     blockAt(0,s*7.369,8.66,1.362,6.525,6.755,'roof');
     R8.plaque(room.parent,0,6.164,s*7.023,'林 荫 书 房','FIELD   LIBRARY   /   林 间 藏 书',2.736,s>0?0:PI,
       {bg:'#29413d',rim:'#bea884',ink:'#fff3dc'});
     halo(0,6.42,7.746*s,.81);
     {
       const x=s*5.064;
       b(x,6.999,0,.303,.477,13.825,0x7d644b,timber);
       b(x-s*.17,7.004,0,.033,.117,13.8,sun,lamp)
     }
   }
   // Bronze inlay follows a bent laminated timber mezzanine rim.
   function rail(x,z,u,v){
     const d=hypot(u-x,v-z),n=Math.ceil(d/1.377);
     railBody([x,z],[u,v],.119,Y1-.07,Y1+1.296);
     beam(room,[x,Y1+.072,z],[u,Y1+.072,v],.086,cocoa,oak,.157);
     beam(room,[x,Y1+1.246,z],[u,Y1+1.246,v],.083,ash,oak,.11);
     for(let i=0;i<=n;i++){
       const X=x+(u-x)*i/n,Z=z+(v-z)*i/n;
       room.panel(X,Y1+.637,Z,.053,1.214,.052,bronze,metal)
     }
     room.face([x,Y1+.096,z],[u,Y1+.096,v],[u,Y1+1.224,v],[x,Y1+1.224,z],0xbbd6d1,glass)
   }
   for(let s of sides){
     rail(s*5.146,-4.018,s*5.146,2.798);
     rail(.797,s>0?5.903:3.491,8.179,s>0?5.903:3.491)
   }
   rail(-5.146,-4.018,5.146,-4.018);
   rail(-5.146,2.798,5.146,2.798);
   rail(.787,3.491,.787,5.903);
   // A continuous oak stair edged with light. The underside and every tread
   // carry the same geometry as the physics, including the first nosing.
   const a=.835,n=25,d=(8.236-a)/n,h=(Y1-Y0)/n;
   for(let i=0;i<n;i++){
     const x=a+(i+.5)*d,y=Y0+(i+1)*h;
     cap(structure,x,4.69,d+.009,2.218,y-h-.018,y,i%2?ash:0xb3936d,oak,'slab');
     b(x-d*.5,y-.037,4.69,.033,.047,2.189,bronze,metal);
     if(i%2===1)b(x-d*.5,y-.101,4.69,.017,.028,1.932,sun,lamp);
     for(let j of sides){
       const z=4.69+j*1.079;
       blockAt(x,z,d+.009,.091,y-h-.34,y+1.147,'rail');
       b(x,y+.492,z,.029,1.218,.032,bronze,metal)
     }
   }
   for(let j of sides){
     const z=4.69+j*1.084;
     beam(room,[a,Y0-.011,z],[8.24,Y1-.02,z],.271,cocoa,oak,.112);
     beam(room,[a,Y0+1.224,z],[8.24,Y1+1.223,z],.077,ash,oak,.099);
     beam(room,[a,Y0+1.154,z],[8.24,Y1+1.153,z],.031,sun,lamp,.06)
   }
   for(let [x,z,yaw] of [[-9.9,.58,PI/2],[9.9,.04,-PI/2],[0,6.894,0],[0,-6.871,PI]]){
     doors.push(pos(x,Y0,z,yaw))
   }
 }
 function lanternRoof(){
   const beamHeight=x=>11.252+2.718*(1-(x/10.743)**2);
   const mz=7.234,wing=10.674,N=28;
   for(let i=0;i<N;i++){
     const x=wing*(2*i/N-1),u=wing*(2*(i+1)/N-1),y=beamHeight(x),h=beamHeight(u);
     const sky=abs((x+u)*.5)<2.66;
     structure.face([x,y,-mz],[x,y,mz],[u,h,mz],[u,h,-mz],sky?0xb5d3d4:0x58645f,sky?glass:metal);
     if(!sky){
       structure.face([x,y-.126,-mz],[x,y-.126,mz],[u,h-.126,mz],[u,h-.126,-mz],0xb99b73,oak);
       for(const t of sides)structure.face([x,y,mz*t],[x,y-.126,mz*t],[u,h-.126,mz*t],[u,h,mz*t],bronze,metal)
     }
     blockAt((x+u)/2,0,u-x,2*mz,min(y,h)-.192,max(y,h)+.12,'roof');
     if(i%2===0)structure.panel(x,y+.04,0,.062,.106,2*mz,0x627068,metal);
     for(const s of sides){
       const z=s*6.838;
       if(min(y,h)>11.349)structure.face([x,11.267,z],[u,11.267,z],[u,h-.121,z],[x,y-.121,z],0xb7ccca,glass)
     }
     for(let z of [-6.73,-4.454,-2.118,0,2.214,4.671,6.729]){
       const edge=abs(z)>4.43;
       beam(structure,[x,y-.226,z],[u,h-.226,z],edge?.312:.196,cocoa,timber,edge?.252:.171);
       if(edge)beam(room,[x,y-.392,z],[u,h-.392,z],.037,bronze,metal,.111);
       if(z===0||z===-2.118||z===2.214)beam(room,[x,y-.347,z],[u,h-.347,z],.042,sun,lamp,.062)
     }
   }
   for(let s of sides){
     structure.panel(10.165*s,11.281,0,.481,.354,14.14,cocoa,timber);
     structure.panel(10.431*s,11.211,0,.066,.084,14.359,bronze,metal);
     structure.panel(10.298*s,11.139,0,.059,.047,14.037,sun,lamp);
     for(let j=0;j<9;j++)structure.panel(s*(2.996+.816*j),beamHeight(2.996+.816*j)-.309,0,.073,.123,14.137,ash,oak);
     for(let z of [-6.734,-4.454,4.671,6.729]){
       let p=[s*9.456,10.636,z],end=[s*2.443,12.486,z];
       beam(structure,p,end,.169,cocoa,timber,.182);
       for(let j of [.25,.5,.75,1]){
         const x=9.456-7.013*j,y=10.636+1.85*j;
         beam(structure,[s*x,y,z],[s*(x-.983),beamHeight(x-.983)-.295,z],.087,ash,timber,.106);
         room.disc(s*x,y,z,.106,.078,bronze,metal,8)
       }
       beam(structure,end,[0,11.967,z],.114,ash,timber,.138);
       beam(structure,[s*2.443,12.486,z],[s*2.443,13.567,z],.074,bronze,metal,.072)
     }
   }
   for(let [x,z] of [[-9.54,-5.95],[9.54,-5.95],[9.54,6.07],[-9.54,6.07]])halo(x,11.014,z,.642)
 }


 // One atlas, many bindings. Individual book blocks have paper tops, visible
 // spines with gilt rules, letterpress titles, shelf marks and interleaved folios.
 const bindings=[0x485253,0x303f51,0x7b4d41,0xab8668,0xb5baa6,0xcbbd9e,0x576e5e,0x696063,0x2b5558,0xc6a17d,0x476879,0x7b6656];
 const authors=['岛屿志','云瀑记','潮汐','叶脉','自然图录','双莓岛','海边植物','夜航','南岛日记','草木札记','林间书','鸟与岸','花历','风物','藏海记','晴川','贝壳小谱','蓝湾','落霞','礁岸','水鸟志','山路','潮间','春山'];
 const spines={positions:[],uv:[],ix:[]};
 let volumes=0,bays=0;
 const markerTexture=canvasTexture(1024,1024,(p,W,H)=>{
   for(let k=0;k<96;k++){
     const c=bindings[k%bindings.length],label=authors[(k*7+Math.floor(k/12))%authors.length],hi=k%4;
     p.save();p.translate((k%24)*W/24,Math.floor(k/24)*256);p.scale(W/24/48,1);
     const fill='#'+c.toString(16).padStart(6,'0'),paper=[4,5,9].includes(k%bindings.length);
     p.fillStyle=fill;p.fillRect(-1,0,50,256);
     const g=p.createLinearGradient(0,0,48,0);
     for(let [t,color]of [[0,'#18110d88'],[.16,'#fcf8dd39'],[.61,'#d5c69f0d'],[.88,'#0e1b2716'],[1,'#0c0f2366']])g.addColorStop(t,color);
     p.fillStyle=g;p.fillRect(0,0,48,256);
     p.fillStyle=paper?'#664838':'#eed9b2';
     for(let y of [15,20,227,231])p.fillRect(4,y,40,hi===2?3:1.3);
     if(hi===1||hi===2){
       p.fillRect(6,41,36,101);
       p.fillStyle=fill
     }
     p.font='500 21px "Songti SC","STSong",serif';p.textAlign='center';
     Array.from(label).forEach((c,i)=>p.fillText(c,24,69+i*21,31));
     p.fillStyle=paper?'#644837':'#f6e3bb';p.font='15px Georgia,serif';p.fillText('I–'+(k+1),24,188,38);
     p.strokeStyle=p.fillStyle;p.lineWidth=1.2;p.beginPath();p.arc(24,205,6,0,TAU);p.stroke();
     p.restore()
   }
 },'书脊 · 布面精装与烫金题签');
 function boundBook(pt,idx){
    const i=spines.positions.length/3;
    const x=(idx%24)/24,y=1-Math.floor(idx/24)/4;
    spines.positions.push(...pt(-1,-1),...pt(1,-1),...pt(1,1),...pt(-1,1));
    spines.uv.push(x+.0015,y-.246,x+.0401,y-.246,x+.0401,y-.004,x+.0015,y-.004);
    spines.ix.push(i,i+1,i+2,i,i+2,i+3)
 }
 function compileBindings(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(spines.positions,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(spines.uv,2));g.setIndex(spines.ix);
   g.computeVertexNormals();g.computeBoundingSphere();
   const inked=phong('金印书册',0xffffff,18,0x1f1a17,{map:markerTexture,emissive:0x1a1208,emissiveMap:markerTexture});
   draw(trim.parent,g,inked,'装帧与扉页',false);
   spines.positions.length=spines.uv.length=spines.ix.length=0
 }
 function range(x,z,base,w,rows,a=0,feature=false){
   const co=cos(a),si=sin(a),shelf=.432,high=.249+shelf*rows,bay=++bays;
   const at=(u,y,v)=>[x+u*co+v*si,base+y,z-u*si+v*co];
   const b=(part,u,y,v,l,h,d,c,mat=oak,r=0)=>part.panel(...at(u,y,v),l,h,d,c,mat,r,[0,a,0]);
   const n=max(1,Math.round(w/1.056)),span=w/n;
   blockAt(x,z,w,.629,base,base+high,'case',a);
   b(low,0,high*.5,0,w,high,.533,0x645446,paint);
   b(room,0,high*.5,-.239,w,high,.101,cocoa,timber);
   b(room,0,high-.042,0,w+.039,.127,.62,ash,timber);
   b(room,0,.108,0,w,.216,.553,cocoa,oak);
   b(trim,0,.179,.281,w-.041,.021,.021,sun,lamp);
   for(let j=0;j<=n;j++){
     const u=-w*.5+j*span;
     b(room,u,high*.5,.029,.063,high,.528,ash,timber);
     b(trim,u,high*.5,.302,.018,high-.138,.018,bronze,metal)
   }
   for(let j=0;j<rows;j++){
     const y=.227+j*shelf;
     b(room,0,y,0,w,.052,.573,ash,oak);
     b(trim,0,y+.015,.284,w,.014,.021,bronze,metal);
     if(j%3===1)b(room,0,y-.034,.199,w-.07,.015,.037,sun,lamp);
     for(let k=0;k<n;k++){
      const start=-w*.5+span*k+.067,end=start+span-.128,idx=bay*391+j*17+k*41;
      if(feature&&j===rows-2&&(k+bay)%3===0){
        urn(...at((end+start)*.5,y+.026,.046),.283,idx%2?teal:ivory);continue
      }
      let p=start,slot=0;
      if(hash(idx,31)>.767){
        for(let l=0;l<4;l++){
          const L=.389-l*.019;
          b(room,start+.198,y+.059+l*.069,.034,L,.066,.29,bindings[(l+idx)%12],cloth);
          b(trim,start+.198,y+.07+l*.069,.193,L-.041,.036,.027,ivory,paint);volumes++
        }
        p+=.446
      }
      while(p<end-.067){
        const n=idx+slot++,k=hash(n,173),h=.251+hash(n,87)*.121;
        const d=.211+.095*hash(n,635),width=.042+.059*k;
        if(p+width>end)break;
        const code=Math.round(hash(n,27)*95),u=p+width*.5,y0=y+.028,center=.197-d*.5+.028*hash(n,69);
        b(room,u,y0+h*.5,center,width-.002,h,d,bindings[code%12],paint);
        b(trim,u,y0+h,center,width*.624,.003,d*.862,ivory,paint);
        const pt=(l,r)=>at(u+l*width*.482,y0+h*(r+1)*.499,center+d*.5+.0019);
        boundBook(pt,code);p+=width+.005;volumes++;
        if(slot>21)break
      }
     }
   }
   // A library ladder is attached to the back run, clear of the circulation spine.
   if(feature&&rows>=7){
     const X=w*.249;
     for(let s of sides){
       beam(room,at(X+.293*s,.037,.9),at(X+.293*s,high-.084,.398),.066,earth,oak);
       const [u,y,v]=at(X+.293*s,.523,.72);
       blockAt(u,v,.088,.407,base,base+high-.23,'post',a)
     }
     for(let j=0;j<8;j++)b(trim,X,.231+j*.336,.841-j*.05,.597,.054,.123,bronze,metal)
   }
 }
 function stacks(){
   for(let s of sides){
     range(s*5.988,-6.329,Y0,6.14,8,0,true);
     range(s*9.074,-4.449,Y0,2.911,7,-s*PI*.5);
     range(s*8.994,-.916,Y1,5.906,7,-s*PI*.5,true);
     range(s*6.436,-6.319,Y1,5.653,6)
   }
   range(-8.992,3.769,Y1,2.619,5,PI*.5);
   for(let i=0;i<4;i++)range(3.537+i*1.244,4.351,Y0,1.196,2+i*2,PI);
   compileBindings()
 }


 function urn(x,y,z,h=.343,c=teal){
   const profile=[[0,.195],[.17,.254],[.362,.244],[.76,.128],[.961,.113],[1,.146]];
   const p=(i,j)=>[x+h*profile[j][1]*cos(i*TAU/17),y+h*profile[j][0],z+h*profile[j][1]*sin(i*TAU/17)];
   for(let j=1;j<profile.length;j++)for(let i=0;i<17;i++){
     trim.face(p(i,j-1),p(i,j),p(i+1,j),p(i+1,j-1),j===4?bronze:c,j===4?metal:paint)
   }
   trim.disc(x,y+h-.013,z,h*.139,.014,ink,paint,11)
 }
 function islandPlant(x,y,z,r){
    nursery.pot(x,y,z,r,'fig');
    blockAt(x,z,1.83*r,1.83*r,y,y+r*1.71,'pot')
 }
 function trunk(){
    const x=-3.459,z=-3.925;
    room.disc(x,Y0+.305,z,1.256,.61,0x857761,stone,28);
    room.hoop(x,Y0+.613,z,1.239,.043,bronze,metal,'y',33);
    room.disc(x,Y0+.657,z,1.226,.061,0x423f2c,paint,28);
    blockAt(x,z,2.298,2.298,Y0,Y0+.657,'planter');
    blockAt(x+.125,z+.335,1.406,1.411,Y0+.62,5.686,'trunk');
    const stem=[[x,2.742,z],[x+.035,3.224,z+.113],[x+.133,4.432,z+.402],[-2.977,5.651,-3.051],[-2.422,6.715,-2.271],[-2.391,8.086,-2.252]];
    for(let i=1;i<stem.length;i++){
      room.pole(stem[i-1],stem[i],.335-i*.036,0x75614a,timber,12);
      const q=stem[i];
      room.bulb(q[0],q[1],q[2],.339-i*.035,.428-i*.036,.339-i*.035,0x665b49,timber)
    }
    const plants=[0x537949,0x667c42,0x919940,0x9fb466,0x79974e,0x527c41];
    for(let i=0;i<13;i++){
      const ang=TAU*i/13;
      room.pole([x+.818*cos(ang),2.862,z+.77*sin(ang)],[x+.129*cos(ang),3.745,z+.153+.172*sin(ang)],
        .042+.066*hash(i,89),0x73644a,timber,6);

    }
    // Offset fork joints and curved, veined leaves. The live crown is entirely
    // within the open well, so looking down from the rail shows all the roots.
    for(let j=0;j<16;j++){
      const a=j*2.399,span=.828+.593*hash(j,886);
      const u=-2.216+cos(a)*span,v=-1.784+sin(a)*span*.797,h=7.243+.144*j;
      const f=[u-.414*cos(a),h-.613,v-.354*sin(a)];
      room.pole(stem[j<6?3:4],f,.076+.012*(j%4),0x71614d,timber,8);
      room.pole(f,[u,h,v],.049,0x746349,timber,6);
      for(let l=0;l<7;l++){
        const t=l*2.4+a,k=l*.083;
        const U=u+k*cos(t),V0=v+k*sin(t),Y=h+.324*hash(j,l);
        trim.pole([u,h,v],[U,Y,V0],.014,0x776540,oak,4);
        for(let i=0;i<8;i++){
          const p=t+2.4*i,X=cos(p),Z=sin(p),length=.171+.264*hash(j+i,l),rise=.147+.453*hash(l+i,2*j);
          const at=(r,d)=>{
            const w=(.016+sin(r*PI))*length*d*.173;
            return [U+length*r*X+w*Z,Y+rise*r+.069*sin(r*PI)-.192*r*r-.38*abs(w),V0+length*r*Z-w*X]
          };
          for(let s of sides)for(let n=0;n<3;n++)room.face(at(n/3,0),at(n/3,s),at((n+1)/3,s),at((n+1)/3,0),
             plants[(i+j+l+(s+1)/2)%plants.length],leafPaint)
        }
      }
    }
 }
 function installation(){
    // A mobile of paired bronze seeds hangs from the glass lantern. All tips
    // remain over the open void and well clear of the readers on the balcony.
    for(let i=0;i<29;i++){
      const a=i*.577,r=1.939+.242*sin(i*1.314),x=1.756+r*cos(a),z=-.66+1.416*sin(a);
      const h=5.94+.182*i+.361*sin(i*.69);
      const anchor=[x,13.84-.024*x*x,z];
      trim.pole(anchor,[x,h,z],.007,bronze,metal,4);
      room.bulb(x,h-.026,z,.069,.106,.072,i%3?bronze:sun,i%3?metal:lamp);
      for(let s of sides){
        const t=a+s*.561,u=cos(t),v=sin(t),l=(s>0?.523:.331)+.218*hash(i,67);
        const at=(j,k)=>{
          const p=j/6,w=(.012+sin(PI*p))*.108*k;
          return [x+p*l*u-w*v,h+.237*sin(p*2.183)-.179*p+.19*w,z+p*l*v+w*u]
        };
        for(let j=0;j<6;j++)for(let q of sides)room.face(at(j,0),at(j,q),at(j+1,q),at(j+1,0),
           q>0?0xd2b68d:0xb38359,i%5?metal:paint)
      }
      if(i%7===1)halo(x,h,z,.453)
    }
 }
 function runner(x,h,z,w,d){
    room.panel(x,h+.017,z,w,.029,d,0xb5a58d,cloth);
    for(let k of sides){
      for(let a of [.077,.137]){
        trim.panel(x,h+.033,z+k*(d/2-a),w-2*a,.009,.015,teal,cloth);
        trim.panel(x+k*(w/2-a),h+.034,z,.016,.008,d-2*a,teal,cloth)
      }
      for(let j=-10;j<=10;j++){
        const u=x+j*w*.042;
        trim.face([u-.077,h+.042,z+k*(d*.5-.21)],[u,h+.042,z+k*(d*.5-.26)],[u+.077,h+.042,z+k*(d*.5-.21)],
          [u,h+.042,z+k*(d*.5-.164)],j%2?ivory:pine,cloth)
      }
    }
 }
 function readingLamp(x,y,z){
    room.disc(x,y+.052,z,.156,.081,iron,metal,17);
    room.disc(x,y+.271,z,.019,.472,bronze,metal,7);
    room.pole([x,y+.467,z],[x,y+.553,z+.213],.026,bronze,metal,7);
    const p=(i,h,l)=>[x+l*cos(i*TAU/19),y+h,z+.213+l*sin(i*TAU/19)];
    for(let i=0;i<19;i++)trim.face(p(i,.615,.096),p(i+1,.615,.096),p(i+1,.428,.217),p(i,.428,.217),teal,metal);
    trim.disc(x,y+.421,z+.213,.213,.019,sun,lamp,19);
    trim.hoop(x,y+.429,z+.213,.217,.009,bronze,metal,'y',19)
 }
 function tea(x,y,z){
    room.disc(x,y+.017,z,.138,.023,ivory,stone,16);
    room.disc(x,y+.114,z,.083,.166,teal,paint,17);
    room.disc(x,y+.195,z,.072,.012,0x74482d,paint,16);
    trim.hoop(x+.082,y+.119,z,.044,.014,teal,paint,'z',13);
    trim.panel(x-.209,y+.011,z,.019,.017,.19,bronze,metal,0,[0,.312,0])
 }
 function folios(x,y,z,count,t=0){
    for(let j=0;j<count;j++){
      const a=.213*sin(j*2.144+t),c=bindings[(j+t+7)%12];
      room.panel(x,y+.029+j*.061,z,.368,.048,.241,ivory,paint,0,[0,a,0]);
      for(let k of sides)room.panel(x,y+.029+j*.061+.026*k,z,.384,.008,.263,c,cloth,0,[0,a,0]);
      trim.panel(x-.18*cos(a),y+.029+j*.061,z+.18*sin(a),.018,.057,.258,c,cloth,0,[0,a,0])
    }
 }
 function openBook(x,y,z,w,idx,a=0){
    const pose=(u,v)=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)];
    const h=w*.694;
    room.panel(x,y+.028,z,w+.057,.061,h+.077,bindings[(idx+3)%12],cloth,.019,[0,a,0]);
    for(let k of sides){
     const [X,Z]=pose(k*w*.253,0);
     room.panel(X,y+.076,Z,w*.493,.054,h,ivory,paint,.011,[0,a,k*.071]);
     const leaf=printPage(idx+(k>0?1:0));
     const mesh=draw(trim.parent,new T.PlaneGeometry(w*.487,h*.976),leaf,'手帐摊页',false);
     mesh.position.set(X,y+.108,Z);mesh.rotation.set(0,a,k*.071,'YXZ');mesh.rotateX(-PI/2)
    }
    for(let i of [0,1]){
      const [X,Z]=pose(.023+i*.031,h*.426);
      trim.panel(X,y+.108,Z,.021,.007,h*.28,i?teal:plum,cloth,0,[0,a,0])
    }
 }
 function desk(x,y,z,w,d,a,book,drawers=true){
    const c=cos(a),s=sin(a),pt=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
    const top=y+.818;
    room.panel(x,top-.049,z,w,.098,d,0xb5966d,oak,.033,[0,a,0]);
    room.panel(x,top-.111,z,w-.061,.034,d-.057,bronze,metal,0,[0,a,0]);
    blockAt(x,z,w,d,y,top,'table',a);
    for(let k of sides){
      const [u,v]=pt(k*(w*.5-.236),0);
      room.panel(u,y+.373,v,.233,.748,d*.807,cocoa,timber,0,[0,a,0]);
      room.panel(u,y+.084,v,.369,.168,d*.853,ink,metal,0,[0,a,0]);
      if(drawers){
        const [xx,zz]=pt(k*(w*.5-.357),d*.5-.044);
        room.panel(xx,top-.199,zz,.533,.143,.099,ash,oak,.017,[0,a,0]);
        trim.panel(xx+.066*s,top-.198,zz+.066*c,.152,.023,.028,bronze,metal,0,[0,a,0])
      }
    }
    const [u,v]=pt(0,.053);
    openBook(u,top,v,min(.781,w*.363),book,a);
    const [lx,lz]=pt(-w*.331,-d*.223);
    readingLamp(lx,top,lz);
    const [tx,tz]=pt(w*.322,.046);
    if(w>3.22)folios(tx,top,tz,4,book);else tea(tx,top,tz);
    const [hx,hz]=pt(.118,d*.5+.632);
    act(hx,y,hz,1.318,'翻阅 · '+pages[book].name,()=>read(book),.56)
 }
 function seat(x,y,z,len,side,approach,caption,book){
    const v=z-.388*side,w=len-.281;
    room.panel(x,y+.203,z,len,.392,.937,0x77553e,timber,.061);
    room.panel(x,y+.677,v,len,.947,.166,teal,cloth,.082);
    blockAt(x,z,len,.988,y,y+1.083,'seat');
    for(const s of sides){
      const u=x+s*w*.241;
      room.panel(u,y+.463,z+.036*side,w*.479,.191,.794,0xc0b6a0,cloth,.092);
      room.panel(u,y+.814,z-.233*side,w*.492,.692,.249,s<0?pine:teal,cloth,.122,[-.14*side,0,0]);
      room.panel(x+s*(len/2-.085),y+.601,z,.178,.622,.921,cocoa,oak,.043);
      room.panel(x+s*w*.356,y+.798,z+.102*side,.446,.437,.186,s>0?plum:ivory,cloth,.092,[-.224*side,.138*s,.13])
    }
    const q=pos(x,y,z+.112*side,side>0?PI:0);
    const [u,t]=approach;
    const here=act(u,y,t,1.49,caption,()=>settle(q,caption,book),.43);seats.push(here)
 }
 function settle(q,caption,k){
    const x=q.x+(state.seat?.469:-.469)*cos(rot),z=q.z-(state.seat?.469:-.469)*sin(rot);
    const actor=partnerModels[state.seat],e={kind:'librarySeat',title:'休息',pad:true};
    let portrait=false;
    e.buttons=[['KeyE','起身',()=>Trips.leave(true),'main'],['KeyR','读手帐',()=>read(k)],
      ['KeyC','切换镜头',()=>{portrait=!portrait;optics.reset()}],['Space','合影',()=>Trips.snapshot(caption)]];
    e.tick=(dt,j)=>{
      const a=R8.smooth(0,.51,e.t),p=e.origin;
      P.x=R8.lerp(p.x,x,a);P.y=q.y+.062*a;P.z=R8.lerp(p.z,z,a);
      e.pan=clamp(e.pan+j.h*dt,-PI,PI);e.tilt=clamp(e.tilt+j.v*dt,-1.009,.913);
      P.yaw=p.yaw+shortAngle(q.yaw-p.yaw)*a+e.pan;P.pitch=R8.lerp(p.pitch,-.103,a)+e.tilt;
      Trips.status(caption,'按 R 翻开自然手帐　·　按 E 起身')
    };
    e.lens=()=>{
     if(portrait){
      const camera=new V(x+2.233*sin(q.yaw)-.937*cos(q.yaw),q.y+1.786,z-2.233*cos(q.yaw)-.937*sin(q.yaw));
      Trips.gaze(camera,new V(x,q.y+1.003,z),58)
     }else Trips.camera(P.x,P.y+1.281,P.z,P.yaw,P.pitch,68)
    };
    e.cast=t=>{
      if(!portrait)return;
      actor.root.visible=true;actor.root.position.set(x,P.y,z);actor.root.rotation.set(0,PI-q.yaw,0);
      actor.pose(t,0,false,'休息')
    };
    e.free=()=>{actor.root.visible=false;actor.root.rotation.set(0,0,0)};
    Trips.begin(e)
 }


 const pages=[
  {name:'树把雨留住了',subject:'窗前的榕叶',site:'林荫书房',time:'07:10',date:'五月初七',ink:'#365b46',tone:'#b7c185',
   mark:'叶脉与气根',caption:'雨水沿着叶尖滑过去，最后一滴悬在褐色的细根上。',
   text:['昨夜下过雨。开门前，我先把窗台擦干。刚放下抹布，树上又落了三四滴水，恰好打在昨天那张画上。',
    '我捡来一片榕叶，迎着天窗举起。靠近叶柄的纹路很粗，分到叶缘时却细得像书页上的纤维。手边只剩一支铅笔，浅处就干脆留白。'],
   observe:'把左页的枝条放大。那几根从枝干垂下的褐线是气根。雨停很久以后，它们还在滴水。',
   tip:'上二楼，隔着玻璃栏杆向下看。第一片新叶比旁边的叶子亮一些。'},
  {name:'白翅贴着浪走',subject:'海面上的燕鸥',site:'北海峡',time:'09:35',date:'五月初八',ink:'#345769',tone:'#9fc4c6',
   mark:'折起的长翼',caption:'飞行的瞬间。下方两幅小图记下了它转弯时的姿势。',
   text:['快船刚离开栈桥，一只白鸟就跟了上来。它沿船尾落下去，翼尖几乎擦着浅蓝色的浪沫。掌舵的人说那是常来这里的燕鸥。',
    '我想画它的眼睛，抬头时它已经飞远。纸上倒是多出两道漂亮的弧线。一道是它滑过的翅膀，一道是小船转弯时拖出的水痕。'],
   observe:'图中上侧长翼的外缘有几笔很深的灰色。看过实景后我才发现，低飞时最先认出来的也是这几道深色。',
   tip:'到海峡码头乘船，试试从船尾看浪线。'},
  {name:'搬着壳的小客人',subject:'沙滩寄居蟹',site:'贝帆沙滩',time:'11:20',date:'五月十一',ink:'#864a39',tone:'#d9ad7e',
   mark:'螺壳与足迹',caption:'螺纹绕了几圈。右边的钳足探出了壳口投下的阴影。',
   text:['海水退到礁石下面，沙面上留下一串小点。顺着点子找过去，尽头躺着一枚橙色的螺壳。它忽然朝阴凉的地方挪了一小步。',
    '我蹲在旁边等。先露出来的是两粒黑眼睛，然后是一对细须。等我把斑纹画完，它已经拐进一片宽叶子下面了。'],
   observe:'仔细找找壳口，能看见几节红褐色的腿。脚印只有靠近阴影的一小段，前面的痕迹被水抹平了。',
   tip:'在沙滩散步时，给潮池边的小住客留出通道。'},
  {name:'玻璃下的一盏灯',subject:'水母随笔',site:'珊瑚观察站',time:'14:50',date:'五月十二',ink:'#395e77',tone:'#9dbfc9',
   mark:'伞面与触手',caption:'隔着浅蓝色的水，半透明的伞缘只剩下一圈银白的光。',
   text:['午后的观察窗边很安静。有一只水母慢慢飘过来，合起、舒展，再合起。船影从它上方掠过时，它的轮廓一下子清楚了。',
    '我把画纸打湿，在空白处添了一点靛蓝。等水渍沿着纸纹散开，用笔尖挑出细细的白线。第一根线刚干，它就漂出了窗框。'],
   observe:'伞面上那四片淡紫色的花瓣，是我从斜上方看到的轮廓。外沿的短线用了三种深浅不同的蓝。',
   tip:'去观察站的水下窗前，等一束光穿过水面。'},
  {name:'雾从石缝里升起',subject:'云瀑山写生',site:'银涧瀑布',time:'16:15',date:'五月十五',ink:'#3c665f',tone:'#9db7a0',
   mark:'飞瀑与阴湿岩面',caption:'石壁的转角把一股白水分成了两股。湿石几乎是墨色。',
   text:['沿溪往山脚走，先听到低低的轰响。等树梢向两边让开，瀑布才从一面深色山壁上露出来。水落到潭里，几片叶子跟着打转。',
    '我把横过来的纸又竖起来。先画最远的山背，再压深两侧的树影。留在中间的窄窄一条白，终于有了从高处落下来的样子。'],
   observe:'瀑脚最淡的地方是纸本身的颜色。画面左侧的岩面上，我把蕨叶画得很密，几乎盖住了石缝。',
   tip:'在山脚和高处各看一次瀑布，记住水线在哪里转弯。'},
  {name:'把黄昏夹在书里',subject:'晚霞色谱',site:'月牙湾',time:'18:31',date:'五月十六',ink:'#724f65',tone:'#d7a9aa',
   mark:'晚霞的四种颜色',caption:'橙粉、藕紫、灰蓝和最后的深靛。海面比天空晚暗了一会儿。',
   text:['我带着这本册子走回书房，坐在二楼临窗的位置。远处的云底先变成浅杏色，过一小会儿，连桌上的白纸也映出粉红。',
    '最后一页只画了海平线，还有四条叠在一起的色带。合上书时，楼下有人开了灯。明天如果还坐在这里，我会给窗外的第一束光留一页。'],
   observe:'把手帐摊开看，水面那些短线比天空的色带更暖。它们是晚霞从云缝里漏下来的一点余光。',
   tip:'合上手帐，按 K 选择紫霞，再从窗边看出去。'}
 ];
 const paintings=new Map();
 function printPage(i){
   const n=i%pages.length;
   if(paintings.has(n))return paintings.get(n);
   const texture=canvasTexture(288,348,(p,w,h)=>sketch(p,n,w,h,false),'手绘页 · '+pages[n].subject);
   const mat=phong('奶油纸',0xffffff,9,0x121110,{map:texture,emissive:0x38332b,emissiveMap:texture});
   paintings.set(n,mat);return mat
 }


 // The illustrated pages are drawn at the reader's device scale. Small book
 // meshes reuse the same paths at a much lower resolution. There are no URLs
 // or system-font changes. All textured paper fibres use a local random stream.
 function sketch(p,index,w,h,full=true){
    const pg=pages[index],ink=pg.ink,accent=pg.tone,paper='#faf5e8',chalk='#fffdf2',tau=TAU;
    let seed=12747+index*7161;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const between=(a,b)=>a+rand()*(b-a);
    const draw=(d,fill,stroke=null,weight=1,alpha=1)=>{
      const path=new Path2D(d);p.globalAlpha=alpha;
      if(fill){p.fillStyle=fill;p.fill(path)}
      if(stroke){p.strokeStyle=stroke;p.lineWidth=weight;p.stroke(path)}
      p.globalAlpha=1
    };
    const stroke=(d,col=ink,weight=1,alpha=1)=>draw(d,null,col,weight,alpha);
    const pen=(x,y,u,v,col=ink,t=.86,a=1)=>stroke('M'+x+' '+y+'L'+u+' '+v,col,t,a);
    const dot=(x,y,r,c,a=1,ry=r,angle=0)=>{
      p.globalAlpha=a;p.fillStyle=c;p.beginPath();p.ellipse(x,y,r,ry,angle,0,tau);p.fill();p.globalAlpha=1
    };
    function wash(x,y,rx,ry,col,opacity=.33,bristle=.049){
      p.fillStyle=col;
      for(let j=0;j<7;j++){
        p.beginPath();
        for(let i=0;i<81;i++){
          const a=i*tau/80,k=1+between(-bristle,bristle)+.027*sin(7*a+j*.316);
          const X=x+rx*k*cos(a),Y=y+ry*k*sin(a);
          if(i)p.lineTo(X,Y);else p.moveTo(X,Y)
        }
        p.closePath();p.globalAlpha=opacity*.162;p.fill()
      }
      p.globalAlpha=1
    }
    function label(txt,x,y,n=18,c=ink,angle=0){
       p.save();p.translate(x,y);p.rotate(angle);
       p.font='500 '+n+'px "Kaiti SC","STKaiti","Songti SC",serif';
       p.fillStyle=c;p.fillText(txt,0,0);p.restore()
    }
    function tick(x,z,X,Y,text){
       pen(x,z,X,Y,'#584f42',.79,.88);pen(X,Y,X+71,Y,'#584f42',.71,.85);
       dot(x,z,2.47,'#735a3b');label(text,X+3,Y-5,17,'#504937',-.033)
    }
    function grain(){
      for(let j=0;j<(full?13000:1330);j++){
        const x=rand()*600,y=rand()*720;
        p.fillStyle=rand()>.5?'#8a653f15':'#fffef79d';p.fillRect(x,y,between(.36,1.83),between(.21,.91))
      }
    }
    function leaf(x,y,r,a,k){
      p.save();p.translate(x,y);p.rotate(a);p.scale(r,r);
      const olive=['#7d8b48','#517153','#a9aa57','#37604a','#628649','#9f813a'][k%6];
      const g=p.createLinearGradient(-43,-41,43,-115);
      g.addColorStop(0,'#243e33');g.addColorStop(.49,olive);g.addColorStop(1,'#c7c483');
      draw('M0 0 C-62 -36 -43 -105 2 -144 C28 -118 45 -87 38 -52 Q27 -14 0 0Z',g,'#3f5a35',1.42,.931);
      draw('M0 0 C-6 -41 -8 -81 2 -144 Q-15 -122 -26 -97 Q-49 -39 0 0Z','#49673d',null,0,.273);
      stroke('M-2 14 Q-9 -58 2 -144','#f4dd93',2.071,.91);
      for(let s of sides)for(let j=0;j<8;j++){
        let y=-15-14*j,w=(11+30*sin(PI*(j+1)/9))*.94;
        stroke('M-3 '+y+' Q'+(w*.57*s)+' '+(y-5)+' '+((s*w)-2)+' '+(y-23),'#e3d689',.918,.67)
      }
      for(let i=0;i<186;i++){
       const t=between(.16,.91),q=between(-1,1);
       dot(-3+q*26*sin(t*PI),-t*141,.641,rand()>.5?'#ffeba7':'#203e35',.233)
      }
      p.restore()
    }
    function ripple(x,y,w,alpha=1){
      stroke('M'+x+' '+y+'q'+w*.24+' -4 '+w*.54+' 0 t'+w*.47+' 0',chalk,between(.68,2.43),alpha)
    }
    function tern(x,y,s,a){
      p.save();p.translate(x,y);p.rotate(a);p.scale(s,s);
      const g=p.createLinearGradient(-27,11,137,-143);
      g.addColorStop(0,'#faf8ed');g.addColorStop(.62,'#d1ddd6');g.addColorStop(1,'#809ca0');
      draw('M-12 39 C-50 11 -47 -32 -102 -54 L-200 -117 Q-121 -85 -63 -95 Q-25 -105 26 17Z',
           '#a1b6b7',ink,1.8);
      for(let i=0;i<7;i++)stroke('M-25 -8 Q-42 '+(-54-i*7)+' '+(-196+i*15)+' '+(-113+i*4),i<3?ink:'#d3dedc',2.2,.791);
      draw('M-64 54 Q-25 38 21 36 C49 26 52 13 76 17 Q97 17 101 36 Q90 46 69 54 Q20 96 -70 72 L-153 86 L-104 65 L-165 40Z',
           '#fdf9e8',ink,1.72);
      draw('M4 47 Q-5 -3 24 -72 L126 -201 C125 -149 95 -86 84 -43 Q81 -8 50 35 Q33 51 4 47Z',g,ink,1.89);
      for(let i=0;i<9;i++){
        const u=126-i*4,v=-197+i*12;
        stroke('M'+(32+i*3)+' 18 Q'+(65+i*3)+' '+(-70+i*2)+' '+u+' '+v,i<3?ink:'#738f90',i<3?3.2:1.19,.73)
      }
      draw('M58 25 Q71 7 93 23 L99 33 L84 29 Q72 32 58 25Z',ink);
      draw('M97 33 L142 44 L99 42Z','#bc6341','#763d2d',.98);
      dot(84,31,3.7,'#142527');dot(85,30,1.06,chalk);
      stroke('M-87 63 Q-9 83 49 52','#87959a',1.63,.75);
      for(let i=0;i<23;i++)pen(-58+i*3.2,69,-64+i*3.4,64,ink,.7,.51);
      p.restore()
    }
    function rock(x,y,scale,c){
       p.save();p.translate(x,y);p.scale(scale,scale);
       draw('M-66 6 L-53 -23 L-39 -27 L-24 -58 L3 -66 L47 -45 L59 -13 L51 6Z',c,'#3e544c',1.23);
       draw('M-24 -58 L3 -66 L47 -45 L17 -31 L-27 -37Z','#abb795',null,0,.483);
       draw('M14 -33 L47 -45 L59 -13 L51 6 L29 5Z','#1c3b32',null,0,.51);
       for(let i=0;i<39;i++){
         const X=between(-42,42),Z=between(-27,2);
         pen(X,Z,X+between(-5,5),Z-9,'#24362e',.66,.338)
       }
       p.restore()
    }
    p.save();p.scale(w/600,h/720);p.lineJoin='round';p.lineCap='round';
    const background=p.createLinearGradient(0,0,598,690);
    background.addColorStop(0,'#f4eddc');background.addColorStop(.55,'#fcf8ed');background.addColorStop(1,'#efe5cc');
    p.fillStyle=background;p.fillRect(0,0,600,720);
    p.strokeStyle='#8b765b74';p.lineWidth=1.21;p.strokeRect(23,23,554,674);
    p.strokeStyle=ink;p.lineWidth=.91;p.strokeRect(29,29,542,662);
    label('双 莓 岛      /      自 然 手 帐',54,67,18,ink);
    label('PL.   0'+(index+1),456,68,19,ink);
    pen(54,85,547,85,ink,.7);
    if(index===0){
      wash(279,338,169,191,'#bcc17b',.28);
      wash(243,438,164,118,'#7ea376',.22);
      draw('M169 549 Q261 400 274 306 L311 225 Q291 332 263 389 Q231 503 192 571Z','#927454',ink,.91);
      for(let j=0;j<6;j++){
       let x=256+7*j,y=354-8*j;
       stroke('M'+x+' '+y+'q'+(18-j)+' 62 '+(5+j*7)+' 148 t'+j*9+' '+(44+j*7),'#785538',1.43,.83)
      }
      const pts=[[254,365,.976,-1.17],[285,268,1.036,-.764],[308,222,.726,.201],[299,268,.927,1.067],
       [261,358,1.48,1.257],[213,467,.724,-1.527],[221,443,.836,.602],[248,399,1.091,-.183]];
      pts.forEach(([x,y,r,a],j)=>leaf(x,y,r,a,j));
      dot(295,329,11.823,'#b7593b');dot(319,332,9.132,'#d09943');dot(306,347,8.344,'#af483f');
      tick(298,507,399,552,'气根');
      tick(386,303,456,210,'叶脉');
      tick(168,337,61,240,'叶缘')
    }else if(index===1){
      wash(280,365,204,177,'#96bcc6',.536,.132);wash(393,428,119,137,'#93b0b5',.293);
      for(let i=0;i<92;i++)ripple(99+rand()*366,362+rand()*174,11+rand()*62,.6);
      tern(290,324,1.113,-.116);
      tern(448,452,.309,.294);tern(180,502,.217,-.384);
      tick(390,195,448,146,'初级飞羽');
      tick(271,413,182,446,'胸羽')
    }else if(index===2){
      wash(303,473,179,68,'#b58057',.426,.105);
      for(let i=0;i<386;i++)dot(68+rand()*451,379+rand()*157,.41+rand()*1.33,'#806249',.282);
      for(let j=0;j<10;j++)for(let s of sides)dot(74+j*9,509+j*6+s*8,3.177,'#815635',.451,1.22,j*.26);
      const g=p.createRadialGradient(214,246,14,251,326,153);
      g.addColorStop(0,'#efd58b');g.addColorStop(.7,'#c4804e');g.addColorStop(1,'#8f4f32');
      draw('M107 332 Q89 300 151 278 Q156 202 238 201 C337 170 391 316 367 386 Q305 471 201 401 L138 364Z',
        g,'#774527',2.261);
      for(let i=0;i<24;i++){
        let a=i*TAU/24;
        stroke('M248 309 Q'+(238+79*cos(a+.367))+' '+(302+61*sin(a+.367))+' '+(246+102*cos(a))+' '+(310+99*sin(a)),
          i%3===0?'#fff3ca':'#85482e',i%2?3:5,.536)
      }
      p.beginPath();for(let i=0;i<238;i++){
        let a=i*.065,r=i*.447;p.lineTo(251+cos(a)*r,316+sin(a)*r*.89)
      }
      p.strokeStyle='#744633';p.lineWidth=3.811;p.stroke();
      draw('M291 361 Q360 294 377 337 Q403 409 328 429 Q297 442 283 406Z','#643b29','#f2bd78',7.97);
      for(let i=0;i<4;i++){
       let x=333+i*7,y=372+i*11;
       stroke('M'+x+' '+y+'q'+(41-i*24)+' 4 '+(34-i*42)+' 21 l'+(18-i*11)+' 49','#633926',16);
       stroke('M'+x+' '+y+'q'+(41-i*24)+' 4 '+(34-i*42)+' 21 l'+(18-i*11)+' 49','#ba583e',11)
      }
      draw('M328 344 Q351 322 391 334 Q407 351 396 393 Q375 417 331 388Z','#bc5840','#643922',1.7);
      for(let i=0;i<2;i++){
        const x=359+i*29,y=295-i*9;
        pen(x-8,349,x,y,ink,11);pen(x-8,349,x,y,'#cb7755',8);
        dot(x,y,8.63,'#3c2b20');dot(x+2,y-3,2.31,chalk)
      }
      draw('M383 371 Q441 331 473 351 L441 378 L483 379 Q461 419 406 407Z','#c35338','#713523',2.7);
      for(let j=0;j<27;j++)dot(404+rand()*32,358+rand()*39,.617+rand()*2.43,'#fac47f',.62);
      stroke('M391 330 Q422 277 472 269','#813e30',1.79);
      tick(402,310,449,245,'触角');tick(175,276,73,168,'螺纹')
    }else if(index===3){
      wash(304,336,202,221,'#5690ac',.731,.087);
      wash(245,394,159,147,'#4e7b9b',.46);
      for(let i=0;i<94;i++)dot(101+rand()*387,183+rand()*341,.337+2.086*rand(),chalk,.669);
      for(let j=0;j<24;j++){
        const x=205+j*8,u=296+16*sin(11*j),a=sin(j*.37)*40;
        stroke('M'+x+' '+u+'c'+a+' 75 '+(-a)+' 119 '+a+' '+(157+66*rand()),j%2?'#e8eff1':'#d1bedf',.94+rand()*2,.781)
      }
      const g=p.createRadialGradient(239,204,17,304,284,154);
      g.addColorStop(0,'#fcffffde');g.addColorStop(.6,'#cbdff5ad');g.addColorStop(1,'#76b6c9a4');
      draw('M165 302 C156 136 416 86 437 299 Q323 351 165 302Z',g,'#eefaff',3);
      for(let i=0;i<17;i++){
       const x=165+i*16;
       stroke('M302 175 Q'+x+' 202 '+x+' '+(298+25*sin(PI*i/17)),chalk,.981,.469);
       stroke('M'+x+' '+(302+22*sin(PI*i/17))+'q7 17 16 0','#dbf9fd',1.731)
      }
      for(let j=0;j<4;j++){
        let a=j*PI/2+.47;
        dot(301+28*cos(a),257+18*sin(a),19,'#9f82ae',.676,10,a);
        dot(301+28*cos(a),257+18*sin(a),13,'#dce7f0',.64,5,a)
      }
      tick(360,208,439,156,'伞面');tick(267,458,94,546,'触手')
    }else{
      const dusk=index===5;
      const g=p.createLinearGradient(183,132,338,523);
      for(const [s,c] of dusk?[[0,'#635b8c'],[.35,'#c992a9'],[.61,'#ebae82'],[1,'#62728b']]:
        [[0,'#a1bec1'],[.61,'#d8dace'],[1,'#557974']])g.addColorStop(s,c);
      wash(293,342,216,202,g,.981,.037);
      p.save();p.beginPath();p.ellipse(293,342,211,197,0,0,tau);p.clip();
      dot(dusk?385:225,246,37,'#fef7cd',.922);
      for(let k=0;k<4;k++){
        p.beginPath();p.moveTo(56,501);
        for(let x=54;x<=557;x+=4){
          let Y=dusk?314+k*15+sin(x*.027+k)*21:263+k*22-86*abs(sin(x*.012+k*2))+.2*(x-290)*k*.39;
          p.lineTo(x,Y+rand()*7)
        }
        p.lineTo(555,512);p.closePath();p.fillStyle=(dusk?['#a9828b','#80647c','#634b67','#314a59']:['#839b8a','#6e8571','#3d6663','#314f49'])[k];p.fill()
      }
      if(!dusk){
        for(let i=0;i<48;i++){
          const x=255+rand()*79;
          stroke('M'+x+' 205 q-7 100 10 167 l'+between(-23,21)+' 58',i%3?chalk:'#a9d1c9',between(.59,4.71),.772)
        }
      }
      p.fillStyle=dusk?'#706688':'#609492';p.fillRect(0,389,600,184);
      for(let i=0;i<166;i++)ripple(85+rand()*405,390+rand()*146,7+rand()*42,.163+.512*rand());
      if(dusk)for(let k=0;k<63;k++)pen(351+rand()*51,390+2.177*k,378+rand()*39,390+2.177*k,'#f9cf9f',1.782,.64);
      if(!dusk)for(let i=0;i<52;i++)wash(233+rand()*128,390+rand()*16,1+rand()*24,5+rand()*13,chalk,.148);
      for(let i=0;i<8;i++)rock(i%2?164+rand()*66:404+rand()*89,466+rand()*84,.37+.584*rand(),i%3?'#4f6555':'#53695c');
      p.restore();
      if(dusk){
        for(let [k,hue] of ['#eca97d','#b3849c','#6a8093','#344960'].entries()){
         p.fillStyle=hue;p.fillRect(412,441+k*26,87,21)
        }
      }else{
        leaf(130,499,.655,.163,3);leaf(119,518,.566,1.229,1);leaf(145,511,.349,.914,5)
      }
    }
    label(pg.subject,62,620,34,ink,-.029);
    label(pg.date+'   ·   '+pg.site,62,657,18,ink);
    label('0'+(index+1),485,645,44,ink);
    pen(61,581,541,581,ink,.9,.77);
    grain();p.restore()
 }


 const readerStyle=`
 #sheet.libraryJournal{width:min(93vw,937px);max-height:min(94dvh,860px);background:#f6f0e3;color:#283d36;scrollbar-color:#9c9b7c transparent;border:1px solid #d8cdb0}
 #sheet.libraryJournal header{background:#f6f0e3;padding:14px 22px 9px}
 #sheet.libraryJournal header small{display:none}
 #sheet.libraryJournal #heading{font-size:21px;letter-spacing:.065em;color:#35493c}
 #sheet.libraryJournal #content{padding:0 18px 17px}
 #sheet.libraryJournal .spreadJ{display:grid;grid-template-columns:.97fr 1fr;border:1px solid #cebf9c;border-radius:8px;overflow:hidden;background:#faf5e9;box-shadow:0 4px 0 #ebe0c8,0 5px 0 #ccbfa5}
 #sheet.libraryJournal .plateJ{display:grid;place-items:center;background:#f7f0dc;cursor:zoom-in;min-width:0;align-self:stretch}
 #sheet.libraryJournal .plateJ canvas{width:100%;max-height:64dvh;object-fit:contain;display:block;outline-offset:-6px}
 #sheet.libraryJournal .textJ{background:linear-gradient(90deg,#dbd1b9,#f8f4e7 9%,#fffbf0);padding:clamp(18px,2.1vw,33px);display:flex;flex-direction:column;justify-content:center;gap:13px;border-left:1px solid #cdc2ac}
 #sheet.libraryJournal .textJ h3{font-size:clamp(22px,2.45vw,31px);margin:0;color:var(--plantJ);letter-spacing:.04em;font-weight:600}
 #sheet.libraryJournal .textJ small{color:#786642;letter-spacing:.115em;font-size:12px}
 #sheet.libraryJournal .textJ p{font-size:clamp(14px,1.38vw,16px);line-height:1.87;color:#40483d;margin:0;letter-spacing:.012em}
 #sheet.libraryJournal .captionJ{font-size:13px;line-height:1.64;border-top:1px solid #d3c7ae;padding-top:10px;color:#585837}
 #sheet.libraryJournal .actionsJ{display:flex;gap:7px;justify-content:space-between;margin-top:15px;align-items:center;flex-wrap:wrap}
 #sheet.libraryJournal .actionsJ button,#sheet.libraryJournal .textJ button{font-size:13px;line-height:1.35;padding:9px 13px;background:#ebe6d7;color:#395344;border-radius:8px}
 #sheet.libraryJournal .actionsJ button:hover,#sheet.libraryJournal .textJ button:hover{background:#d8dbc4}
 #sheet.libraryJournal .actionsJ .taggedJ,#sheet.libraryJournal .actionsJ .nextJ{background:#35554d;color:#fffced}
 #sheet.libraryJournal .actionsJ .taggedJ:hover,#sheet.libraryJournal .actionsJ .nextJ:hover{background:#44695a}
 #sheet.libraryJournal .actionsJ .pageJ{font-size:13px;letter-spacing:.115em;color:#635f46}
 #sheet.libraryJournal .textJ button{align-self:flex-start;padding:7px 11px}
 #sheet.libraryJournal .spreadJ.zoomJ{display:block}
 #sheet.libraryJournal .zoomJ .plateJ{cursor:zoom-out}
 #sheet.libraryJournal .zoomJ canvas{max-height:76dvh}
 #sheet.libraryJournal .zoomJ .textJ{display:none}
 #sheet.libraryJournal .indexJ{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
 #sheet.libraryJournal .indexJ button{display:flex;gap:13px;text-align:left;justify-content:flex-start;align-items:center;background:#fffaf0;border:1px solid #d7ceb4;border-radius:11px;padding:11px;color:#29433b;font-size:16px}
 #sheet.libraryJournal .indexJ button:hover{background:#f0ebd9}
 #sheet.libraryJournal .indexJ canvas{width:26%;max-width:112px;border-radius:5px}
 #sheet.libraryJournal .indexJ small{display:block;color:#7d6446;font-size:12px;margin-top:7px}
 @media(max-width:675px){
  #sheet.libraryJournal{width:97vw;max-height:95dvh}
  #sheet.libraryJournal header{padding:9px 13px}
  #sheet.libraryJournal #content{padding:0 10px 10px}
  #sheet.libraryJournal #heading{font-size:18px}
  #sheet.libraryJournal .spreadJ{grid-template-columns:1fr}
  #sheet.libraryJournal .plateJ canvas{max-height:40dvh}
  #sheet.libraryJournal .textJ{padding:14px 18px;gap:9px;border-left:none;border-top:1px solid #d7ceb4;background:#fffaf0}
  #sheet.libraryJournal .actionsJ{position:sticky;bottom:0;background:#f6f0e3;padding:8px 0;gap:4px;margin-top:5px}
  #sheet.libraryJournal .actionsJ button{font-size:12px;padding:9px 8px}
  #sheet.libraryJournal .indexJ{grid-template-columns:1fr}
 }
 @media(max-height:470px) and (orientation:landscape){
  #sheet.libraryJournal header{padding:5px 12px}
  #sheet.libraryJournal #heading{font-size:18px}
  #sheet.libraryJournal .textJ{gap:7px;padding:16px}
  #sheet.libraryJournal .textJ{max-height:calc(90dvh - 101px);overflow-y:auto}
  #sheet.libraryJournal .plateJ canvas{max-height:calc(90dvh - 101px)}
  #sheet.libraryJournal .actionsJ{position:sticky;bottom:0;background:#f6f0e3;padding:7px 0;margin-top:5px}
 }
 `;
 let pageNo=0;
 const pageMark=()=>Number.isInteger(Trips.book.banyanLeaf)&&pages[Trips.book.banyanLeaf]?Trips.book.banyanLeaf:-1;
 function show(title,content){
   if(state.full||state.modal==='build9')return false;
   sheet('libraryJournal',title,'<style>'+readerStyle+'</style>'+content);
   $('sheet').className='libraryJournal';
   return true
 }
 function directory(){
   const saved=pageMark();
   if(!show('自然手帐 · 目录','<div class="indexJ">'+pages.map((pg,n)=>
     '<button type="button" data-leaf="'+n+'"><canvas width="196" height="236" aria-hidden="true"></canvas><span>'+pg.name+'<small>'+
     pg.site+'　'+pg.time+(n===saved?'　·　书签':'')+'</small></span></button>').join('')+'</div>'))return;
   for(let el of $('content').querySelectorAll('[data-leaf]')){
     const i=+el.dataset.leaf,canvas=el.querySelector('canvas');
     sketch(canvas.getContext('2d'),i,canvas.width,canvas.height,false);el.onclick=()=>read(i)
   }
 }
 function read(i=pageMark()){
   if(!Number.isInteger(i)||!pages[i])i=0;
   const pg=pages[i];pageNo=i;
   const html=`<div class="spreadJ" style="--plantJ:${pg.ink}">
      <div class="plateJ"><canvas id="folioJ" width="900" height="1080" role="button" tabindex="0" aria-label="放大图版 · ${pg.subject}"></canvas></div>
      <div class="textJ">
       <small>${pg.site}　 /　 ${pg.time}</small>
       <h3>${pg.name}</h3>
       <p>${pg.text[0]}</p><p>${pg.text[1]}</p>
       <div class="captionJ" id="captionJ">${pg.caption}</div>
       <div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" id="detailJ" aria-expanded="false">查看图注 · ${pg.mark}</button><button type="button" id="exploreJ">地图位置</button></div>
      </div>
     </div>
     <div class="actionsJ">
       <button id="indexJ" type="button">目录</button><button id="bookmarkJ" type="button"></button>
       <span class="pageJ">${i+1} / ${pages.length}</span>
       <button id="prevJ" type="button">上一页</button><button id="nextJ" class="nextJ" type="button">${i===pages.length-1?'回到首页':'下一页'}</button>
     </div>`;
   if(!show('林荫书房 · 自然手帐',html))return;
   const paper=$('folioJ'),marker=$('bookmarkJ');
   sketch(paper.getContext('2d'),i,paper.width,paper.height);
   const paint=()=>{
     const marked=pageMark()===i;
     marker.textContent=marked?'取出书签':'夹入书签';
     marker.classList.toggle('taggedJ',marked);marker.setAttribute('aria-pressed',String(marked))
   };
   paint();
   marker.onclick=()=>{
      const previous=pageMark();
      if(previous===i)delete Trips.book.banyanLeaf;else Trips.book.banyanLeaf=i;
      if(!Trips.store()){
        if(previous<0)delete Trips.book.banyanLeaf;else Trips.book.banyanLeaf=previous;
        $('captionJ').textContent='本机存储空间不足，书签未能保存。'
      }else $('captionJ').textContent=previous===i?'已取出这张书签。':'书签已保存在本机。下次打开主阅览台时，会从这一页继续。';
      paint()
   };
   $('indexJ').onclick=directory;
   $('exploreJ').onclick=()=>{
     if(Trips.active)Trips.leave(true);
     showMap(['J','harborHub','beachCove','coral','mistLake','terrace'][i])
   };
   $('detailJ').onclick=()=>{
     const button=$('detailJ'),on=button.getAttribute('aria-expanded')!=='true';
     button.setAttribute('aria-expanded',String(on));
     button.textContent=on?'收起图注':'查看图注 · '+pg.mark;
     $('captionJ').textContent=on?pg.observe+'　'+pg.tip:pg.caption;
     if(on)$('captionJ').scrollIntoView({block:'nearest'})
   };
   $('nextJ').onclick=()=>read((i+1)%pages.length);
   $('prevJ').onclick=()=>read((i+pages.length-1)%pages.length);
   paper.onclick=()=>{
     const on=$('content').querySelector('.spreadJ').classList.toggle('zoomJ');
     paper.setAttribute('aria-label',(on?'还原':'放大')+'图版 · '+pg.subject);
     $('sheet').scrollTop=0
   };
   paper.onkeydown=e=>{if(e.code==='Enter'||e.code==='Space'){e.preventDefault();paper.click()}};
 }
 addEventListener('keydown',e=>{
   if(state.modal!=='libraryJournal'||!$('folioJ')||e.ctrlKey||e.altKey||e.metaKey)return;
   if(e.code!=='ArrowLeft'&&e.code!=='ArrowRight')return;
   e.preventDefault();e.stopImmediatePropagation();read((pageNo+(e.code==='ArrowLeft'?-1:1)+pages.length)%pages.length)
 },true);


 // One modest local light field for both storeys. Its channels represent
 // furniture contact and the wash cast by desk and shelf lamps. All surfaces
 // continue to receive the island's actual daylight and shadows.
 function daylight(){
   const W=192,H=152,px=new Uint8Array(W*H*4);
   function dab(x,z,w,d,r,channel,power,a=0){
     const co=cos(a),si=sin(a),rx=(w*abs(co)+d*abs(si))/2+r,rz=(d*abs(co)+w*abs(si))/2+r;
     const x0=max(0,Math.floor((x-rx+12)*8)),x1=min(W,Math.ceil((x+rx+12)*8));
     const z0=max(0,Math.floor((z-rz+9.5)*8)),z1=min(H,Math.ceil((z+rz+9.5)*8));
     for(let j=z0;j<z1;j++)for(let i=x0;i<x1;i++){
       const X=(i+.5)/8-12-x,Z=(j+.5)/8-9.5-z;
       const u=max(0,abs(X*co-Z*si)-w*.5),v=max(0,abs(X*si+Z*co)-d*.5);
       const id=(j*W+i)*4+channel;
       px[id]=max(px[id],Math.round(255*power*max(0,1-(u*u+v*v)/(r*r))**2))
     }
   }
   for(let [x,z,w,d,l,h,k,a] of patchPositions){
      if(['slab','roof','beam'].includes(k))continue;
      for(let y of [Y0,Y1]){
        const i=y===Y0?0:1;
        if(l>y+1.173||h<y+.021)continue;
        dab(x,z,w*.919,d*.91,k==='post'?.671:.511,i,k==='glass'?.41:.89,a);
        if(k==='case')dab(x,z,w,d,1.713,i+2,.833,a)
      }
   }
   for(let [x,z,r,i] of [[-5.473,4.351,2.785,2],[3.919,-3.82,2.818,2],[-2.441,2.28,1.471,2],
      [-3.499,-3.93,3.23,2],[-7.218,-.75,2.37,3],[7.03,-.53,2.667,3],[0,-6.331,2.87,3],[-4.3,5.419,2.571,3]]){
     dab(x,z,1.251,.826,r,i,1)
   }
   for(let i of [2,3])dab(0,0,4.15,1.438,4.491,i,.73);
   const map=new T.DataTexture(px,W,H);
   map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;
   for(const mat of lightSet){
     const fn=mat.onBeforeCompile,key=mat.customProgramCacheKey();
     mat.customProgramCacheKey=()=>key+'-reading-room10';
     mat.onBeforeCompile=function(shader,...args){
       fn.call(this,shader,...args);
       shader.uniforms.r10Map={value:map};shader.uniforms.r10Dusk=nightMix;
       shader.vertexShader='varying vec3 rvJ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrvJ=position;');
       shader.fragmentShader='uniform sampler2D r10Map;uniform float r10Dusk;varying vec3 rvJ;\n'+shader.fragmentShader.replace('#include <lights_fragment_end>',`
         #include <lights_fragment_end>
         vec4 poolJ=texture2D(r10Map,rvJ.xz/vec2(24.,19.)+.5);
         float storey=smoothstep(6.81,7.28,rvJ.y);
         float relJ=rvJ.y-mix(2.2,7.34,storey);
         float shadowJ=mix(poolJ.r,poolJ.g,storey)*exp(-4.7*abs(relJ));
         float paleJ=mix(poolJ.b,poolJ.a,storey);
         vec3 bayJ=diffuseColor.rgb*mix(vec3(.273,.263,.236),vec3(.146,.099,.065),r10Dusk);
         vec3 lampJ=diffuseColor.rgb*vec3(.41,.279,.146)*paleJ*(.8+.715*r10Dusk)*max(.19,1.-abs(relJ-1.44)*.223);
         reflectedLight.indirectDiffuse=(reflectedLight.indirectDiffuse+bayJ+lampJ)*(1.-.612*shadowJ);
       `)
     }
   }
   patchPositions.length=0
 }
 function carpet(){
   // Thin botanical inlay under the light well. Its centre is deliberately
   // flush with the deck so the uninterrupted walk to both bridges remains.
   const y=Y0+.026,X=.17,Z=-.337;
   room.disc(X,y,Z,1.643,.013,0x907358,timber,54);
   const rim=(r,k)=>[X+cos(k*TAU/72)*r,y+.019,Z+sin(k*TAU/72)*r];
   for(let r of [1.263,1.333,1.604])for(let i=0;i<72;i++)trim.face(rim(r,i),rim(r,i+1),rim(r+.014,i+1),rim(r+.014,i),bronze,metal);
   for(let i=0;i<11;i++){
     const t=i*TAU/11,r=.394+hash(i,72)*.492,a=t+.32;
     const pt=(u,v)=>[X+r*cos(t)*u+.16*v*sin(a),y+.018,Z+r*sin(t)*u-.16*v*cos(a)];
     trim.face(pt(.137,0),pt(.47,1),pt(1,0),pt(.72,-.28),i%3?0xb49760:0xc4af83,metal);
     const edge=j=>[X+1.45*cos(t+j*.022),y+.016,Z+1.45*sin(t+j*.022)];
     trim.pole(edge(-1),edge(1),.011,bronze,metal,5)
   }
   for(let x of [-8.25,8.25])for(let z of [-1.69,1.87]){
      room.panel(x,Y0+.013,z,2.91,.013,.052,bronze,metal);
      room.panel(x,Y0+.014,z+.129,2.91,.013,.018,bronze,metal)
   }
 }
 function accessories(){
   // Bent reading glasses, loose pencils, dividers and a ruled pocket map.
   const glassX=-4.621,z=4.372,y=Y0+.818;
   for(let i of sides){
     trim.hoop(glassX+i*.069,y+.019,z,.053,.004,bronze,metal,'y',16);
     trim.pole([glassX+.111*i,y+.026,z],[glassX+.087*i,y+.024,z+.177],.0037,iron,metal,5)
   }
   trim.panel(glassX,y+.02,z,.057,.007,.009,ink,metal);
   for(let i of sides){
      const x=-5.868+i*.036;
      trim.pole([x,y+.036,3.952],[x-.065,y+.036,4.194],.011,i<0?plum:teal,paint,6)
   }
   for(let j=0;j<6;j++){
      const k=TAU*j/6,x=-3.459+.712*cos(k),v=-3.925+.691*sin(k);
      const q=pos(x,2.865,v);
      nursery.fern(q.x,q.y,q.z,.941+.17*cos(k),k,j%4);
      const u=-3.459+1.092*cos(k),t=-3.925+1.088*sin(k);
      trim.disc(u,2.913,t,.062,.052,sun,lamp,9)
   }
   room.hoop(-3.459,2.331,-3.925,1.26,.031,sun,lamp,'y',29);
 }

 function panels(){
   // Full-size book plates face the timber gallery. Narrow slats, angled
   // picture lights and the recessed mounts cast their own little shadows.
   function poster(x,y,z,w,k,a=0){
     const c=cos(a),s=sin(a),h=w*1.184;
     const b=(u,v,p,W,H,D,col,mat)=>room.panel(x+c*u+s*p,y+v,z-s*u+c*p,W,H,D,col,mat,0,[0,a,0]);
     b(0,0,0,w+.153,h+.146,.097,cocoa,timber);b(0,0,.061,w+.057,h+.058,.043,bronze,metal);
     const q=draw(room.parent,new T.PlaneGeometry(w,h),printPage(k),'手绘收藏 · '+pages[k].subject,false);
     q.position.set(x+.092*s,y,z+.092*c);q.rotation.y=a;
     b(0,h*.5+.186,.162,w*.781,.063,.267,bronze,metal);
     b(0,h*.5+.152,.271,w*.722,.026,.074,sun,lamp)
   }
   for(let s of sides){
    const x=8.946*s;
    cap(room,x,5.344,.258,2.062,Y0,6.585,ash,timber);
    poster(x-s*.151,4.487,5.342,1.499,s>0?2:4,-s*PI*.5);
    poster(2.366*s,4.178,-6.659,.841,s>0?3:1);
    poster(2.486*s,9.212,-6.629,1.106,s>0?5:0);
    blockAt(2.486*s,-6.67,1.306,.287,Y1,10.316,'panel')
   }
   const x=-2.437,z=2.312;
   cap(room,x,z,1.341,.728,Y0,Y0+.831,teal,oak,'display',.054);
   room.panel(x,Y0+.864,z,1.443,.095,.871,ash,oak,.038);
   openBook(x,Y0+.914,z,.835,0);
   room.panel(x,Y0+.478,z+.387,1.107,.315,.027,bronze,metal);
   R8.plaque(trim.parent,x,Y0+.481,z+.407,'自然手帐','FIELD NOTES    /    01 – 06',1.086);
   act(-1.233,Y0,2.499,1.962,'翻阅 · 双莓岛自然手帐',()=>read(),.817);
   for(let j of [-1,1]){
     room.disc(x+j*.554,Y0+.973,z-.092,.051,.136,bronze,metal,13);
     room.bulb(x+j*.554,Y0+1.089,z-.092,.092,.093,.093,sun,lamp)
   }
   // Slender folded linen on full-height tracks, drawn back from the doors.
   for(let [x,z,h,w] of [[-9.116,6.539,Y0,1.261],[-3.473,6.514,Y0,1.037],[7.324,6.518,Y0,1.164],
      [-9.166,6.492,Y1,1.046],[-3.662,6.49,Y1,.834],[2.828,6.48,Y1,.773],[7.686,6.49,Y1,1.106]]){
     const H=h===Y0?4.521:3.683;
     const pt=(i,j)=>[x+w*i/23+.053*sin(j*.71),h+.106+H*j/6+.037*cos(i*1.516),
        z+.077*cos(i*1.578+.23*j)+.018*sin(i*.71)];
     for(let i=0;i<23;i++)for(let j=0;j<6;j++)trim.face(pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j),ivory,cloth)
   }
 }
 function furnish(){
   runner(-5.136,Y0,4.601,5.556,4.182);
   desk(-5.447,Y0,4.271,3.733,1.144,PI,1);
   seat(-5.394,Y0,5.983,3.871,-1,[-7.922,5.424],'坐下 · 林间长窗',1);
   islandPlant(-8.322,Y0,2.964,.416);
   desk(3.981,Y0,-3.828,3.419,1.186,0,2);
   seat(7.246,Y0,-3.982,2.399,1,[7.156,-2.854],'坐下 · 鸟鸣书架',2);
   islandPlant(-7.673,Y0,-2.674,.376);
   urn(5.238,Y0+.829,-3.886,.371,pine);
   // Upper study bays look into the tree crown and out to the ocean.
   runner(-4.056,Y1,4.972,5.197,2.993);
   seat(-4.415,Y1,5.985,3.744,-1,[-4.082,4.881],'坐下 · 二层观景窗',5);
   islandPlant(-7.090,Y1,5.964,.367);
   islandPlant(-1.581,Y1,5.942,.421);
   desk(-7.223,Y1,-.719,2.998,.819,PI*.5,3);
   desk(7.033,Y1,-.622,2.78,.863,-PI*.5,4);
   desk(.007,Y1,-6.225,3.107,.727,0,5);
   act(-1.477,Y1,3.679,1.467,'天井 · 看树冠与木拱',()=>{
      const e={kind:'libraryGaze',title:'林荫书房',buttons:[
        ['KeyE','返回',()=>Trips.leave(true),'main'],
        ['Space','拍照',()=>Trips.snapshot('榕树与木拱')],['KeyR','看手帐',directory]
      ]};
      e.tick=(dt,j)=>{
       e.pan=clamp(e.pan+dt*j.h,-1.036,1.036);
       e.tilt=clamp(e.tilt+dt*j.v,-1.15,.881);
       Trips.status('天井上方','拖动环顾　·　空格留影　·　E 返回')
      };
      const v=pos(-1.486,Y1+1.53,3.117,-.112,.087);
      e.lens=t=>Trips.camera(v.x,v.y+.012*sin(t*.69),v.z,v.yaw+e.pan,v.pitch+e.tilt,73);
      Trips.begin(e)
   });
   act(-6.122,Y0,-4.806,1.716,'图版目录 · 自然观察',directory);
   // These guide points are outside the uninterrupted east-west walking line.
   R8.plaque(trim.parent,1.511,3.193,5.983,'上楼阅览　→','MEZZANINE   /   WINDOW SEATS',1.412);
   cap(room,1.511,5.923,1.502,.097,Y0+.812,Y0+1.216,teal,oak,'sign');
   for(let sign of sides)cap(room,1.511+sign*.537,5.923,.061,.071,Y0,Y0+.826,bronze,metal,'post');
   // Shallow lantern boxes frame the outside entrance. Their posts and
   // planters leave the full centreline open in both directions.
   for(let s of sides)for(let t of sides){
     const z=t*7.951,x=s*3.856;
     cap(room,x,z,2.484,1.004,2.007,2.449,0xc3b6a2,stone,'planter',.073);
     room.panel(x,2.473,z,2.441,.061,.991,cocoa,oak);
     room.panel(x,2.504,z,2.333,.028,.899,0x564737,paint);
     const X=x-s*.812;
     room.panel(X,2.813,z,.233,.593,.241,bronze,metal);
     room.panel(X,2.835,z,.264,.439,.268,sun,lamp);
     room.panel(X,3.103,z,.336,.077,.343,ink,metal);
     for(let j=0;j<4;j++){
       const pt=pos(x+s*(j*.401-.415),2.515,z-.127*cos(j));
       nursery.fern(pt.x,pt.y,pt.z,.821+.21*sin(j),j*2.374,j%4)
     }
   }
   // Lit coffers under the gallery. The front, central void and stair stay open.
   for(let side of sides){
     const x=side*7.448;
     structure.panel(x,Y1-.35,-.543,4.661,.11,6.963,plaster,stone);
     room.panel(x,Y1-.424,-.543,.069,.039,6.615,sun,lamp);
     for(let i=0;i<7;i++)room.panel(x+(i-3)*.483,Y1-.469,-.543,.092,.073,6.577,cocoa,oak)
   }
   for(let i=0;i<13;i++){
     const x=-8.968+i*1.489;
     for(let z of [-5.166,6.288]){
       room.disc(x,Y1-.303,z,.128,.061,iron,metal,11);
       room.disc(x,Y1-.343,z,.097,.031,sun,lamp,11)
     }
   }
   for(let [x,y,z] of [[-5.45,5.027,4.26],[4.04,5.114,-3.863],[-7.077,9.963,-.775],[7.162,9.861,-.681],[.168,9.826,-6.247]]){
     const roof=y>Y1?11.128:6.936;
     room.disc(x,(y+roof)*.5,z,.013,roof-y,ink,metal,6);
     room.disc(x,y+.094,z,.134,.239,bronze,metal,11);
     room.disc(x,y,z,.463,.167,pine,metal,20);
     room.disc(x,y-.083,z,.429,.033,sun,lamp,18);
     room.hoop(x,y-.067,z,.456,.019,bronze,metal,'y',27);halo(x,y-.119,z,.531)
   }
   for(let x of [-6.047,6.047])for(let z of [-7.98,7.966]){
     islandPlant(x,2,z,.413)
   }
 }
 architectureJ();lanternRoof();stacks();trunk();installation();panels();furnish();
 carpet();accessories();daylight();
 structure.end();room.end();low.end();trim.end();nursery.finish();
 frame.copy(stop);
 const lobby=pos(0,Y0,2.5,-.23,.039),loft=pos(-3.474,Y1,4.027,-.046,.018);
 // Retain the original arrival coordinates and give the entrance a view of
 // the tree. The second waypoint lands on the gallery, not in the opening.
 entries.J=[lobby.x,lobby.z,lobby.y,lobby.yaw,lobby.pitch];
 bySpot('J').desc='穿过木拱与天井，按 E 翻阅自然手帐。前窗有通向二楼的木梯。';
 Trips.point('libraryLoft','林荫书房 · 阅览廊',loft.x,loft.y,loft.z,loft.yaw,loft.pitch,
             '绕天井沿廊散步，坐下后按 R 阅读，或从临窗长椅拍照。',2.037);
 Trips.shortcuts.J=()=>read();
 Trips.shortcuts.libraryLoft=directory;
 return {root,read,directory,coordinates,seats,doors,loft,lobby,volumes,pages:pages.length};
})();
