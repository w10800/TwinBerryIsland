// 八屿 · local +Z is seaward. Keep landing transforms independent of the
// rendering LOD and the ferry timetable. All distances here are metres.
const Islets10=(()=>{
 const {group,model,visibility,action,plain,brushed:metal,luminous:lit,oak,ipe,wool,travertine:stone,softGlass:glass,lerp,hash}=R8;
 const root=group('八屿 · 海上公园'),sites=[],byIndex={},both=[-1,1];
 const sand=0xe4d7bc,snow=0xfff7e4,wood=0xbd9e79,dark=0x243b40,brass=0xc59c63,amber=0xffdc95,coral=0xdd6b51,jade=0x47867c,blue=0x4e849b;
 const Y0=1.726,H=1.622;
 const specs=[
  ['寒星屿','星环天文台','调校三重星环',0x49637e,111,-1480,0,88],
  ['逐风屿','南风箭场','试射三箭',0x557c69,-48,-1418,0,113],
  ['飞羽屿','白鹭湿地','捕捉飞羽',0x70865c,1519,-255,90,36],
  ['绯珊屿','珊瑚玻璃艺廊','拼制琉璃海花',0xb46857,1270,224,0,63],
  ['云帆屿','帆船会馆','驾驶微型帆船',0x337f9e,606,239,-90,73],
  ['蜜柚屿','柑橘园','调一杯鲜果饮',0xb67b3d,-789,213,180,77],
  ['弦月屿','海陶窑场','拉坯与施釉',0xaa725e,-1094,-8,0,67],
  ['回澜屿','泉水庭院','重现喷泉节奏',0x367f80,124,256,180,82]
 ];
 const circuits=[
  [[-15,8],[-13,-17],[12,-19],[19,15],[13,49],[0,49]],
  [[-49,29],[-42,-38],[11,-56],[44,-13],[31,46],[0,60]],
  [[-27,6],[-26,-10],[23,-10],[67,4],[97,22],[94,36],[48,14],[0,11]],
  [[-55,23],[-116,78],[-114,93],[-55,39],[-16,32],[0,32],[24,26],[49,-21],[16,-26],[14,12],[0,11]],
  [[-44,10],[-53,0],[-30,-9],[-14,-15],[24,-28],[35,4],[16,28],[0,32]],
  [[-48,27],[-40,-16],[-9,-43],[34,-37],[48,6],[23,37],[0,43]],
  [[-51,18],[-65,-12],[-17,-19],[25,-28],[42,3],[24,31],[0,32]],
  [[-54,9],[-40,1],[-15,-12],[13,-20],[16,-56],[42,-41],[47,9],[28,33],[0,39]]
 ];
 // All meshes in each vegetation class share existing island assets and
 // one instance buffer. Far crowns replace entire stands outside 140m.
 const plants=new Map(),tmp=new T.Matrix4(),v=new V(),q=new T.Quaternion();
 function pose(x,y,z,w,h,d,a){
  return tmp.compose(v.set(x,y,z),q.setFromAxisAngle(Y,a),new V(w,h,d))
 }
 function send(g,m,mat,c,lo,hi,cast=false){
  let key=g.id+'/'+m.id+'/'+cast,b=plants.get(key);
  if(!b)plants.set(key,b={g,m,cast,list:[]});
  b.list.push({t:mat.clone(),c,lo:lo*lo,hi:hi*hi})
 }
 function forest(){
  for(let b of plants.values()){
   const o=new T.InstancedMesh(b.g,b.m,b.list.length);
   o.name='离岛林冠';o.frustumCulled=false;o.castShadow=b.cast;o.receiveShadow=true;
   o.setColorAt(0,new T.Color());o.count=0;o.visible=false;root.add(o);b.o=o
  }
  const last=new V(9000,9000,9000),sight=packScene9.horizon();let quality=-1;
  detailCallbacks.push((camera,level,force)=>{
   const eye=camera.position,change=sight.moved(camera,force);
   if(!force&&quality===level&&!change&&last.distanceToSquared(eye)<5.8)return;
   quality=level;last.copy(eye);let k=level===0?1.62:level===1?1.22:1;
   for(let {o,list} of plants.values()){
    let n=0;
    for(let a of list){
     const t=a.t.elements,x=t[12]-eye.x,z=t[14]-eye.z,d=(x*x+z*z+(t[13]-eye.y)**2)*k;
     if(d>=a.hi||d<a.lo||sight.outside(x,z,19,true))continue;
     o.setMatrixAt(n,a.t);o.setColorAt(n++,a.c)
    }
    o.count=n;o.visible=n>0;
    if(n)o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true
   }
  })
 }
 function pottery(m,x,y,z,outline,c,mat=plain,k=20,stretch=1){
  const g=new T.LatheGeometry(outline.map(p=>new T.Vector2(...p)),k);
  m.primitive(g,x,y,z,1,1,stretch,c,mat);g.dispose()
 }
 function beam(m,a,b,y,w,h,c,mat=oak,extra=0){
  let dx=b[0]-a[0],dz=b[1]-a[1];
  m.panel((a[0]+b[0])/2,y,(a[1]+b[1])/2,hypot(dx,dz)+extra,h,w,c,mat,0,[0,-Math.atan2(dz,dx),0])
 }
 function dist(x,z,[a,b],[u,v]){
  const p=u-a,r=v-b,t=clamp(((x-a)*p+(z-b)*r)/max(.001,p*p+r*r),0,1);
  return hypot(x-a-t*p,z-b-t*r)
 }
 function inside(loop,x,z){
  let k=false;
  for(let i=0,j=loop.length-1;i<loop.length;j=i++){
   let [a,b]=loop[i],[u,v]=loop[j];
   if(b>z!==v>z&&x<(u-a)*(z-b)/(v-b)+a)k=!k
  }
  return k
 }
 const ripple=new T.MeshPhongMaterial({color:0xffffff,shininess:72,vertexColors:true,side:T.DoubleSide,specular:0x81bfca,emissive:0x103b3e});
 ripple.onBeforeCompile=sh=>{
  sh.uniforms.wakeTime=waveTime;
  sh.vertexShader='varying vec2 lagoonPos;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n lagoonPos=position.xz;');
  sh.fragmentShader='uniform float wakeTime;varying vec2 lagoonPos;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 isoPt=lagoonPos;float isoT=wakeTime*.57;
   float isoA=sin(isoPt.x*3.65+isoT+sin(2.7*isoPt.y))+cos(isoPt.y*4.71+sin(isoPt.x*3.-isoT));
   diffuseColor.rgb+=vec3(.14,.24,.21)*(.25*isoA+exp(-14.*abs(isoA)));`)
 };
 function create([name,story,play,hue,X,Z,angle,L],index){
  let n=index+1,id='islet'+n,A=angle*rad,C=Math.round(cos(A)),S=Math.round(sin(A)),yaw=-A;
  const zone=group(name,root,X,0,Z,A),hub=group(story,zone);
  const xyz=(x,y,z)=>[X+C*x+S*z,y,Z-S*x+C*z],pt=(x,z,y=H)=>{let [u,f,v]=xyz(x,y,z);return {x:u,y:f,z:v}};
  const world=(x,y,z)=>new V(...xyz(x,y,z)),rim=(x,z)=>coast(X+C*x+S*z,Z-S*x+C*z);
  const s={id,n,name,story,play,angle,L,yaw,hub:pt(0,0,Y0),landing:pt(0,L,.62),berth:pt(0,L+7,0),approach:pt(0,L+29,0),zone,actions:[],tokens:[],trees:0,found:0};
  sites.push(s);byIndex[n]=s;
  function wall(x,z,w,d,lo,hi,k='wall',a=0){
   const u=pt(x,z);block(u.x,u.z,w,d,angle+a/rad,lo,hi,k)
  }
  const floor=(x,z,w,d,y,h=.23,a=0)=>wall(x,z,w,d,y-h,y,'slab',a);
  function use(x,z,y,label,fn,r=2.64){
   let pos=pt(x,z,y),a=action(...xyz(x,y,z),r,label,fn,()=>abs(P.y-y)<1.12,.18);
   s.actions.push({x,z,y,pos,a});return a
  }
  const glow=(x,y,z,strength=.38)=>Skyline9.lamp(...xyz(x,y,z),strength,.12,.88);
  const layer=(title,x,z,reach,shadow=true,parent=zone)=>model(visibility(group(name+' · '+title,parent),...xyz(x,3,z),reach),shadow);
  const main=layer('屋身',0,0,1250,true,hub),detail=layer('门窗',0,0,164,true,hub),
   room=layer('内作',0,0,66,true,hub),fine=layer('细部',0,0,39,false,hub),
   strip=layer('海堤和花径',0,0,540,false),street=layer('步道小品',0,0,240);
  function moving(title,x,y,z,make,reach=69){
   const g=visibility(group(title,zone,x,y,z),...xyz(x,y,z),reach),m=model(g,false);
   make(m);m.end();return g
  }
  function lamp(m,x,y,z,h){
   m.panel(x,y+.5*h,z,.113,h,.113,dark,metal);
   m.panel(x,y+h,z,.124,.168,.124,amber,lit);
   m.panel(x,y+h+.108,z,.157,.048,.157,brass,metal);
   glow(x,y+h,z,.27);wall(x,z,.152,.152,y,y+h+.13,'lamp')
  }
  // Low open landing, paired bathing steps, long shaded approach. The
  // boardwalk spans the beach transition instead of cutting through sand.
  const level=1.69,shore=max(14.876,L-27);
  function deck(x,z,w,d,h){
   strip.panel(x,h-.105,z,w,.21,d,wood,ipe);floor(x,z,w,d,h,.21);
   for(let k of both)strip.panel(x+k*(w*.5-.061),h-.019,z,.052,.055,d,brass,metal)
  }
  deck(0,L,10,5,.62);
  const pierWood=typeof pierFinish10==='function'?pierFinish10():ipe;
  s.piles=[];
  for(let i of both){
   for(let j=1;j<=3;j++)deck(i*(5+.46*(j-.5)),L,.46,2.45,.62-.157*j);
   for(let k of [-1,1]){
    let x=i*4.487,z=L+1.982*k;
    s.piles.push({...pt(x,z),r:.151,head:k===1});
    strip.disc(x,.029,z,.151,1.87,0x936a47,pierWood,14);
    strip.disc(x,.89,z,.164,.118,amber,lit,9);wall(x,z,.312,.312,-1.4,.976,'post')
   }
  }
  for(let j=0;j<6;j++)deck(0,L-2.5-(j+.5)*.593,4.62,.596,level-(5-j)*(level-.62)/6);
  const end=L-6.058;
  deck(0,(end+shore)/2,4.62,end-shore,level);
  for(let i of both){
   let x=i*2.21;
   wall(x,(end+shore)/2,.09,end-shore,level-.1,level+1.038,'rail');
   for(let j=0;j<6;j++){
    let z=lerp(shore,end,j/5);
    if(rim(x,z)>.25)s.piles.push({...pt(x,z),r:.082});
    strip.disc(x,.984,z,.082,3.466,brass,metal,8);wall(x,z,.156,.156,-1.2,2.717,'post');
    strip.disc(x,2.712,z,.106,.065,amber,lit,8);glow(x,2.716,z)
   }
   for(let y of [2.02,2.342,2.676])strip.pole([x,y,shore],[x,y,end],y===2.676?.039:.012,brass,metal,5);
   strip.pole([x,2.676,end],[x,1.616,L-2.5],.046,brass,metal,7)
  }
  const path=[[0,11],...circuits[index]];
  s.path=path;s.access=[[0,L,.62],[0,end-1,level],[0,shore+.22,level],[0,10.2,H],[0,7.24,H],[0,2.47,Y0]];
  const lines=[];
  function trail(a,b,w=2.58){
   let d=hypot(a[0]-b[0],a[1]-b[1]);if(d<.084)return;
   lines.push([a,b]);
   let dx=(b[0]-a[0])/d,dz=(b[1]-a[1])/d;
   // Top at 1.65, shallow enough to walk onto the path at any point.
   let y=1.648+.001*(lines.length%4);
   beam(strip,a,b,y-.069,w,.138,sand,stone,.036);
   for(let e of both){
    let u=dz*e*(w/2-.112),v=-dx*e*(w/2-.112);
    beam(strip,[a[0]+u,a[1]+v],[b[0]+u,b[1]+v],y+.004,.068,.011,brass,metal);
    if(d>16)for(let j=0;j<Math.floor(d/13);j++){
     let t=(j+.5)/Math.floor(d/13);
     const x=lerp(a[0],b[0],t)+u*1.374,z=lerp(a[1],b[1],t)+v*1.374;
     if(abs(x)>3.6||abs(x)>1.7&&abs(a[0]-b[0])<.1)lamp(street,x,H,z,.61)
    }
   }
   strip.disc(b[0],y-.014,b[1],w*.536,.034,ivoryPath,stone,15)
  }
  const ivoryPath=0xe5dbc8;
  if(shore>9.1)trail([0,9.084],[0,shore+.02],3.68);
  for(let i=1;i<path.length;i++)trail(path[i-1],path[i]);
  lines.push([[0,7],[0,L]]);
  const entry=pt(0,7.9,Y0);
  Trips.point(id,name+' · '+story,entry.x,entry.y,entry.z,yaw,-.052,'沿海堤进入'+story+'，可以'+play+'。沿金色边线走完环径，找齐三枚贝印。',5.8);
  s.entry=entry;
  // The original doors, floor level and central game station remain on axis.
  function oval(m,x,y,z,rx,rz,h,c,mat,k=40){
   const g=new T.CylinderGeometry(1,1,1,k);m.primitive(g,x,y-h*.5,z,rx,h,rz,c,mat);g.dispose()
  }

  // All eight halls share the old entrance and game-table datums. Each
  // roof is assembled from its surveyed sections. A contact strip never
  // spans the air between a low eave and an unrelated high ridge.
  let roofCells=0,crestY=Y0;
  const slate=0x344d55,cedar=0xa97448,ash=0x775344,pewter=0x78979c,
     linen=0xebe4d7,clay=0xa9553a,moss=0x527364,lime=0xd4cebe,smoke=0x19383d;
  const mix3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
  const addY=(p,h)=>[p[0],p[1]+h,p[2]];
  function envelope(points,below,above,kind='roof'){
     let dx=1,dz=0,long=0,y0=1e4,y1=-1e4;
     for(let i=0;i<points.length;i++){
       const p=points[i],q=points[(i+1)%points.length];
       const u=q[0]-p[0],v=q[2]-p[2],len=hypot(u,v);
       if(len>long){dx=u/len;dz=v/len;long=len}
       y0=min(y0,p[1]);y1=max(y1,p[1])
     }
     let a=1e4,b=-1e4,c=1e4,d=-1e4;
     for(let [x,y,z]of points){
        const u=x*dx+z*dz,v=z*dx-x*dz;
        a=min(a,u);b=max(b,u);c=min(c,v);d=max(d,v)
     }
     wall(((a+b)*dx-(c+d)*dz)*.5,((a+b)*dz+(c+d)*dx)*.5,
       b-a+.018,d-c+.018,y0-below,y1+above,kind,-Math.atan2(dz,dx));
     crestY=max(crestY,y1+above);roofCells++
  }
  function contact(a,b,c,d,h,depth=0){
     const x=max(abs(a[1]-b[1]),abs(d[1]-c[1])),z=max(abs(a[1]-d[1]),abs(b[1]-c[1]));
     if(depth<3&&max(x,z)>.742){
        if(x>=z){
          const e=mix3(a,b,.5),f=mix3(d,c,.5);
          contact(a,e,f,d,h,depth+1);contact(e,b,c,f,h,depth+1)
        }else{
          const e=mix3(a,d,.5),f=mix3(b,c,.5);
          contact(a,b,f,e,h,depth+1);contact(e,f,c,d,h,depth+1)
        }
     }else envelope([a,b,c,d],h+.032,.061)
  }
  function roof(a,b,c,d,col,mat=metal,h=.157,soffit=wood){
     main.face(a,b,c,d,col,mat);
     if(soffit)detail.face(addY(d,-h),addY(c,-h),addY(b,-h),addY(a,-h),soffit,oak);
     contact(a,b,c,d,h)
  }
  function fascia(a,b,col=brass,h=.189,litEdge=false){
     main.face(a,b,addY(b,-h),addY(a,-h),col,metal);
     if(litEdge)detail.face(addY(a,-h),addY(b,-h),addY(b,-h-.028),addY(a,-h-.028),amber,lit)
  }
  function upright(x,z,high,w=.208,c=cedar,mat=oak,front=Y0,d=w){
     main.panel(x,(front+high)/2,z,w,high-front,d,c,mat);
     wall(x,z,w,d,front,high,'post');
     detail.panel(x,front+.114,z,w+.064,.228,d+.064,slate,metal)
  }
  function gable(a,b,y){
    const n=max(1,Math.ceil(abs(b[1]-a[1])/.577));
    for(let i=0;i<n;i++){
       const p=mix3(a,b,i/n),q=mix3(a,b,(i+1)/n);
       wall((p[0]+q[0])/2,p[2],abs(q[0]-p[0])+.024,.124,y,max(p[1],q[1])+.038,'roof');
       roofCells++
    }
  }
  function poleContact(p,q,r){
     const steps=Math.ceil(max(abs(q[1]-p[1])/.78,1));
     for(let j=0;j<steps;j++){
       const a=mix3(p,q,j/steps),b=mix3(p,q,(j+1)/steps);
       wall((a[0]+b[0])*.5,(a[2]+b[2])*.5,hypot(b[0]-a[0],b[2]-a[2])+2*r,2*r,
         min(a[1],b[1])-r,max(a[1],b[1])+r,'roof',-Math.atan2(b[2]-a[2],b[0]-a[0]));
       roofCells++
     }
     crestY=max(crestY,p[1]+r,q[1]+r)
  }
  function slab(x,z,w,d,y,h,c,m=stone,kind='wall'){
     main.panel(x,y+.5*h,z,w,h,d,c,m);
     wall(x,z,w,d,y,y+h,kind);
     if(kind==='roof'){roofCells++;crestY=max(crestY,y+h)}
  }
  function screen(a,b,top,style,base=Y0){
     const dx=b[0]-a[0],dz=b[1]-a[1],w=hypot(dx,dz),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
     const at=t=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
     const brace=(p,q,bottom,hi,c,m=stone,depth=.214)=>beam(main,p,q,.5*(bottom+hi),depth,hi-bottom,c,m,.021);
     const sill=style==='blind'?.991:style==='glass'?.317:style==='rope'?.218:.67;
     const lintel=style==='blind'?.594:.239;
     const color=style==='kiln'?clay:style==='blind'?ash:style==='rope'?cedar:style==='plank'?wood:lime;
     const mat=style==='plank'||style==='rope'||style==='blind'?ipe:stone;
     const glaze=(p,q,y,h,tint=0x8ecdc7)=>main.face([p[0],y,p[1]],[q[0],y,q[1]],[q[0],h,q[1]],[p[0],h,p[1]],tint,glass);
     const solid=style==='solid'||style==='kiln'||style==='plank';
     if(solid){
       brace(a,b,base,top-.561,color,mat,.294);
       if(style==='kiln'){
         for(let y=base+.34;y<top-.68;y+=.342)beam(detail,a,b,y,.306,.017,0x805236,stone)
       }
       glaze(a,b,top-.561,top-.138);
       brace(a,b,top-.138,top,smoke,metal,.238);
       for(let i=1;i<6;i++){
         let p=at(i/6);
         detail.panel(p[0],(base+top-.561)/2,p[1],.069,top-base-.561,.347,style==='kiln'?0x874632:style==='solid'?pewter:ash,mat,0,[0,-Math.atan2(dz,dx),0])
       }
     }else{
       brace(a,b,base,base+sill,color,mat);
       glaze(a,b,base+sill,top-lintel,n===4?0xc49487:0x80b5b8);
       brace(a,b,top-lintel,top,style==='glass'?moss:slate,metal);
       for(let y of [base+sill+.026,top-lintel-.044])beam(detail,a,b,y,.147,.055,brass,metal);
       if(style==='blind'){
         for(let y=base+1.991;y<top-lintel;y+=.254)
            beam(detail,a,b,y,.354,.126,wood,ipe);
         for(let i=0;i<5;i++)beam(detail,a,b,base+.126+i*.172,.273,.063,wood,ipe);
       }
       if(style==='rope')for(let i=0;i<3;i++)beam(detail,a,b,base+.47+i*.289,.034,.038,sand,plain);
     }
     const divisions=Math.ceil(w/(solid?3.01:1.955));
     for(let i=0;i<=divisions;i++){
       const [u,v]=at(i/divisions);
       detail.panel(u,(base+top)*.5,v,.116,top-base,.116,style==='glass'?moss:slate,metal)
     }
     wall(x,z,w+.033,style==='blind'?.343:solid?.285:.163,base,top,solid?'wall':'glass',-Math.atan2(dz,dx))
  }
  function rectangle(w,d,h,style,endStyle){
    for(let e of both){
      for(let i=0;i<4;i++)screen([e*w,-d+i*d*.5],[e*w,-d+(i+1)*d*.5],h,typeof style==='string'?style:style[i]);
      screen([e*2.04,d],[e*w,d],h,endStyle);
      screen([e*2.04,-d],[e*w,-d],h,style==='glass'?'glass':endStyle==='blind'?'blind':'solid')
    }
  }
  function terrace(x,z,w,d,c=wood){
    main.panel(x,Y0-.136,z,w,.266,d,c,ipe);
    floor(x,z,w,d,Y0,.271);
    for(let j=1;j<d/.337;j++)detail.panel(x,Y0+.001,z-d/2+.338*j,w,.004,.012,ash,oak)
  }
  function planter(x,z,w,d,grass,material=stone){
    main.panel(x,Y0+.193,z,w,.386,d,grass?lime:dark,material);
    wall(x,z,w,d,Y0,Y0+.398,'planter');
    room.panel(x,Y0+.392,z,w-.139,.029,d-.139,grass?0x3b4630:0x36878b,grass?plain:ripple);
    if(!grass)return;
    for(let i=0;i<17;i++){
       const a=hash(i+77,n+18)*TAU,u=x+(.5-hash(i+277,n))*w*.847,v=z+(.5-hash(i+728,n))*d*.744;
       const y=Y0+.391,h=.318+.413*hash(i,328);
       for(let j=-1;j<2;j++){
          const t=a+j*2.121,r=.19+.091*j;
          room.face([u,y,v],[u+.088*cos(t+1),y+h*.551,v+.088*sin(t+1)],
             [u+r*cos(t),y+h,v+r*sin(t)],[u+.099*cos(t-1),y+h*.498,v+.099*sin(t-1)],
             [moss,0x8ba45a,0x447542][j+1],plain)
       }
    }
  }
  const circle=n===1||n===4;
  if(circle){
    oval(main,0,Y0,0,10.33,8.77,.36,n===1?slate:snow,stone);
    oval(main,0,Y0-.089,0,10.372,8.803,.064,brass,metal);
    for(let j=-9;j<=9;j++)floor(0,j*.913,20.66*sqrt(1-(j/9.6)**2),.914,Y0,.33);
  }else{
    const w=n===5?19.46:18.834,d=n===3?13.274:14.146;
    slab(0,0,w,d,Y0-.32,.32,n===7?0xc58b69:n===8?0xb7c9c3:sand,stone,'slab');
    terrace(0,7.916,8.372,3.763,n===8?ash:wood);
    for(let e of both)terrace(e*9.075,0,1.683,11.464)
  }



  // North observatory. The slit is a real opening between two segmental
  // shutters. The objective, dew cap and counterweight rise through it.
  if(n===1){
    const ring=(a,r=1)=>[8.052*r*cos(a),6.889*r*sin(a)],at=(a,r,y)=>[8.052*r*cos(a),y,6.889*r*sin(a)];
    for(let j=0;j<24;j++){
       const a=j*TAU/24,b=(j+1)*TAU/24,p=ring(a),v=ring(b);
       if(abs(cos((a+b)/2))>.24)screen(p,v,5.871,j%3===0?'glass':'solid');
       beam(main,p,v,5.994,.395,.391,slate,metal,.11);
       if(abs(cos((a+b)/2))<=.24)wall((p[0]+v[0])/2,(p[1]+v[1])/2,hypot(p[0]-v[0],p[1]-v[1])+.112,
            .4,5.788,6.191,'ceiling',-Math.atan2(v[1]-p[1],v[0]-p[0]));
       beam(detail,p,v,5.829,.421,.045,amber,lit,.09);
       roof(at(a,.766,6.416),at(b,.766,6.416),at(b,1.074,6.416),at(a,1.074,6.416),pewter,metal,.441,ash);
       fascia(at(a,1.074,6.416),at(b,1.074,6.416),slate,.46);
       if(j%2===0)uptake(a);
    }
    function uptake(a){
       const [x,z]=ring(a,1.016);
       if(abs(x)>2.1)upright(x,z,6.021,.198,slate,metal)
    }
    for(let sign of both){
       const cap=(u,v)=>[sign*(.978+6.189*sin(u)),6.396+6.138*cos(u)*cos(v),6.257*cos(u)*sin(v)];
       for(let i=0;i<7;i++)for(let j=0;j<16;j++){
          const u=i*PI/14,U=(i+1)*PI/14,v=-PI/2+j*PI/16,V=v+PI/16;
          const a=cap(u,v),b=cap(u,V),c=cap(U,V),d=cap(U,v);
          roof(a,b,c,d,[0xa8b4be,0x8198a8,0x98adba,0x8ca1ae][i%4],metal,.166,slate);
          if(i<6)detail.pole(addY(a,.014),addY(b,.014),i?.026:.097,i?slate:brass,metal,6);
          if(i===0)fascia(a,b,slate,.234,true)
       }
       upright(sign*2.28,6.722,5.68,.214,slate,metal);
       terrace(sign*5.273,6.223,3.326,2.48);
       planter(sign*5.481,6.662,2.186,.917,true)
    }
    const axis=t=>[0,7.041+5.678*t,-2.771+9.48*t];
    const tube=(a,b,r,c,m=metal)=>{
       main.pole(axis(a),axis(b),r,c,m,16);
       poleContact(axis(a),axis(b),r)
    };
    tube(-.041,.914,.574,ivoryPath);tube(.799,1.011,.683,smoke);
    for(let j of [.066,.282,.671,.84,.971])tube(j,j+.023,j>.78?.727:.612,brass);
    tube(1.011,1.019,.581,0x286978,glass);
    slab(0,-.554,13.641,.982,6.141,.268,slate,metal,'roof');
    main.pole([0,6.36,-.554],axis(.24),.43,slate,metal,12);
    poleContact([0,6.36,-.554],axis(.24),.43);
    for(let side of both)detail.pole([side*.814,6.326,-.623],axis(.309),.102,brass,metal,9);
    glow(0,6.09,5.31,.736)
  }
  // Long-span archery hall and citrus conservatory use exposed gables
  // with separate truss and lantern profiles.
  if(n===2||n===6){
    const orchard=n===6,palette=orchard?moss:ash;
    const curve=orchard?[[-10.024,5.494],[-4.893,7.116],[-4.891,8.053],[0,10.67],
      [4.891,8.053],[4.893,7.116],[10.024,5.494]]:
      [[-10.317,5.41],[-7.49,6.856],[-4.411,6.02],[0,9.429],[4.411,6.02],[7.49,6.856],[10.317,5.41]];
    const top=(i,z)=>[curve[i][0],curve[i][1]+(orchard?0:.058*(z+7)),z];
    const bay=orchard?6.213:6.032;
    rectangle(8.353,bay,5.685,orchard?'glass':['plank','window','plank','window'],orchard?'glass':'plank');
    for(let j=0;j<curve.length-1;j++){
      const divisions=orchard?7:4;
      for(let k=0;k<divisions;k++){
         const z=lerp(-7.441,8.114,k/divisions),v=lerp(-7.441,8.114,(k+1)/divisions);
         const a=top(j,z),b=top(j+1,z),c=top(j+1,v),d=top(j,v);
         roof(a,b,c,d,orchard?(j===1||j===4?0x93d7c5:0x9fc8b4):j%2?0xa47247:0x875842,
            orchard?glass:ipe,orchard?.088:.211,orchard?0:sand);
         main.pole(a,b,orchard?.054:.129,palette,orchard?metal:oak,7);
         if(k===divisions-1){
            fascia(c,d,palette,orchard?.124:.305,true);
            main.pole(c,d,orchard?.061:.119,palette,orchard?metal:oak,7)
         }
         for(let s of [.234,.5,.764])
           detail.pole(mix3(a,b,s),mix3(d,c,s),orchard?.022:.041,orchard?moss:brass,metal,6)
      }
      main.pole(top(j,-7.441),top(j,8.114),orchard?.067:.164,palette,metal,9);
      if(!orchard)poleContact(top(j,-7.441),top(j,8.114),.166);
      for(let z of [-bay,bay]){
         const a=top(j,z),b=top(j+1,z);
         main.face([a[0],5.649,z],a,b,[b[0],5.649,z],orchard?0xa5daca:0x6b8080,glass);
         detail.pole([a[0],5.71,z],b,.066,palette,oak,7);
         gable(a,b,5.611)
      }
    }
    for(let e of both){
       for(let j=0;j<=4;j++){
          const z=bay*(j*.5-1);
          upright(e*8.309,z,(orchard?6.14:6.402)+(orchard?0:(z+7)*.058),.19,palette,orchard?metal:oak)
       }
       upright(e*4.406,bay+.063,orchard?8.303:6.762,.219,palette,oak);
       upright(e*4.406,-bay-.049,orchard?8.303:6.036,.213,palette,oak);
       terrace(e*6.411,6.098,4.234,2.968);
       planter(e*6.341,7.206,3.256,.657,true,ipe)
    }
    if(orchard){
       for(let z of [-4.839,-.341,4.201]){
         detail.pole([-4.9,7.909,z],[4.9,7.909,z],.043,moss,metal,7);
         for(let j=-2;j<=2;j++){
            detail.pole([j*1.637,7.912,z],[j*1.637,5.876,z],.014,smoke,metal,5);
            detail.bulb(j*1.637,5.813,z,.132,.111,.132,0xffe8ba,lit)
         }
       }
       for(let j=0;j<5;j++){
          const z=-4.9+j*2.39;
          detail.panel(.071,10.698,z,.43,.12,2.042,slate,metal,0,[0,0,.086]);
          wall(.071,z,.462,2.05,10.618,10.787,'roof');roofCells++
       }
       crestY=max(crestY,10.787)
    }else{
       for(let z of [-5.91,0,5.91]){
          const h=5.919+.058*(z+7);
          detail.panel(0,h,z,16.768,.231,.209,ash,ipe);
          for(let e of both){
             detail.pole([e*5.193,h,z],[0,h+3.152,z],.121,wood,oak,8);
             detail.pole([e*2.41,h,z],[e*1.632,h+1.941,z],.075,brass,metal,7)
          }
          detail.pole([0,h,z],[0,h+3.361,z],.123,wood,oak,8)
       }
       const bow=[[-3.356,6.967,6.273],[-1.631,7.191,6.306],[0,7.897,6.348],
          [1.631,7.191,6.306],[3.356,6.967,6.273]];
       main.pipe(bow,.112,brass,metal,8,22);
       for(let i=1;i<bow.length;i++)poleContact(bow[i-1],bow[i],.141);
       detail.pole([-3.356,6.967,6.273],[3.356,6.967,6.273],.029,snow,plain,6)
    }
  }
  if(n===3){
    // Two overlapping mono-pitches with a recessed clerestory. The
    // remnant reed screens are open above the birdwatching slots.
    rectangle(8.467,5.802,5.073,'blind','blind');
    for(let e of both){
       const ridge=e<0?8.433:6.957;
       const plane=(u,z)=>[.543+e*u*10.416,lerp(ridge,5.34,u)+z*.043,z];
       for(let j=0;j<7;j++){
          const a=plane(0,-7.017+2.161*j),b=plane(1,a[2]),c=plane(1,a[2]+2.161),d=plane(0,c[2]);
          roof(a,b,c,d,e<0?0x52695e:0x708577,metal,.273,wood);
          fascia(b,c,slate,.312);detail.pole(a,b,.078,wood,ipe,7);
          if(j===6)fascia(d,c,slate,.273,true);
          if(e<0)main.face(a,d,addY(d,-1.476),addY(a,-1.476),0x84b9c1,glass);
       }
       for(let i=-2;i<=2;i++){
          const z=i*2.901;
          upright(e*8.427,z,plane((8.427-e*.543)/10.416,z)[1]-.117,.184,ash,ipe);
       }
       for(let j=0;j<16;j++)detail.pole(plane(j/16,-7.023),plane(j/16,8.108),.026,pewter,metal,5);
       terrace(e*6.569,6.289,6.195,2.871);
       planter(e*6.229,7.192,4.914,.801,true,ipe);
       for(let z of [-5.793,5.793]){
         const a=plane(.0,z),b=plane(.807,z);
         main.face([a[0],5.074,z],a,b,[b[0],5.074,z],moss,ipe);
         gable(a,b,5.043)
       }
    }
    wall(.543,.536,.153,15.119,6.461,8.803,'glass');
    for(let j=-2;j<=2;j++){
       const z=j*2.879;
       detail.pole([.52,6.58+.043*z,z],[.52,8.55+.043*z,z],.054,ash,ipe,7)
    }
  }


  if(n===4){
    const petal=R8.phong('海花 · 夹丝珊瑚玻璃',0xffffff,107,0xbbe2e0,{
       vertexColors:true,opacity:.684,transparent:true,depthWrite:false,emissive:0x100807});
    petal.forceSinglePass=true;
    const flower=(a,q)=>{
       const lobe=.5+.5*cos(8*a);
       const r=lerp(.146,.967+.173*lobe,q);
       return [9.693*cos(a)*r,7.971-2.191*q+1.789*lobe*q*q+1.19*sin(PI*q),8.306*sin(a)*r]
    };
    for(let i=0;i<48;i++){
       const a=i*TAU/48,b=(i+1)*TAU/48;
       for(let j=0;j<4;j++){
          const p=flower(a,j/4),v=flower(b,j/4),u=flower(b,(j+1)/4),w=flower(a,(j+1)/4);
          const color=[0xeac7ac,0x85b1b9,0xb3d5ce,0xf3d9c3][Math.floor((i+3)/6)%4];
          roof(p,v,u,w,j===0?0xf6ddce:color,petal,.059,0);
          if(i%3===0)main.pole(p,w,.066,brass,metal,7);
          else detail.pole(p,w,.027,snow,metal,5);
          if(j===3)fascia(w,u,brass,.154,true);
          if(j===1)detail.pole(p,v,.027,snow,metal,6)
       }
    }
    oval(main,0,8.017,0,1.49,1.343,.098,0x8bb8c3,glass,28);
    wall(0,0,2.856,2.498,7.905,8.077,'roof');
    for(let j=0;j<16;j++){
       const a=TAU*(j+.5)/16,b=a+PI/8;
       const pos=q=>[7.992*cos(q),6.486*sin(q)];
       const p=pos(a),v=pos(b);
       if(abs(cos((a+b)*.5))<.203)continue;
       screen(p,v,5.843,j%4===2?'solid':'glass');
       const base=[p[0],Y0,p[1]],tip=flower(a,.923);
       main.pole(base,tip,.116,brass,metal,8);
       poleContact(base,tip,.117);
       if(j%2===0)detail.pole([p[0],4.023,p[1]],flower(a-.291,.954),.088,brass,metal,7)
    }
    for(let e of both){
       terrace(e*5.331,5.994,4.178,3.416);
       planter(e*5.479,6.721,3.581,1.044,false)
    }
  }
  if(n===5){
    rectangle(8.427,5.854,5.224,['plank','rope','rope','plank'],'rope');
    // Opposite high corners prestress each saddle between spars.
    for(let e of both){
       const surf=(u,v)=>{
          const s=e>0?v:1-v;
          const z=lerp(-7.081,8.341,v),curve=sin(PI*v);
          return [e*(.082+(10.527-.819*curve)*u),
            lerp(lerp(9.53,6.361,s),lerp(6.012,11.537,s),u)
             -1.296*sin(u*PI)*curve-.233*curve,z]
       };
       for(let i=0;i<6;i++)for(let j=0;j<8;j++){
          const a=surf(i/6,j/8),b=surf((i+1)/6,j/8),c=surf((i+1)/6,(j+1)/8),d=surf(i/6,(j+1)/8);
          roof(a,b,c,d,i===5?0xb1d5d8:snow,wool,.074,0);
          if(i%2===0)detail.pole(a,d,.018,pewter,metal,5);
          if(j===7)fascia(d,c,hue,.113,true);
          if(i===5)fascia(b,c,hue,.124)
       }
       const z=e>0?5.942:-5.942,top=[e*8.331,13.573,z];
       main.pole([top[0],Y0,z],top,.152,pewter,metal,12);
       wall(top[0],z,.342,.342,Y0,13.717,'post');
       const gate=surf(.0,e>0?1:0),low=surf(.927,e>0?.067:.933);
       for(const p of [gate,low,surf(1,e>0?1:0)]){
          main.pole(p,top,.034,slate,metal,6);poleContact(p,top,.054)
       }
       for(let j=0;j<5;j++){
          const xy=i=>[top[0]+e*i*.417,top[1]-.239-.194*sin(i*1.483),z+.158*cos(i*.941)];
          main.face(xy(j),xy(j+1),addY(xy(j+1),-.324),addY(xy(j),-.324),j<2?coral:jade,wool);
          envelope([xy(j),xy(j+1),addY(xy(j+1),-.324),addY(xy(j),-.324)],.024,.024);
       }
       for(let j=-1;j<=1;j++){
          const z=j*3.69,q=(z+7.081)/15.422;
          const p=surf((8.312-.082)/(10.527-.819*sin(PI*q)),q);
          upright(e*8.312,z,p[1]-.037,.193,wood,ipe);
          const low=[e*8.312,p[1]-1.047,z];
          detail.pole(low,surf(.654,q),.056,brass,metal,6)
       }
       const foot=[e*8.427,Y0,-z];
       const lee=surf(.81,e>0?.093:.91);
       main.pole(foot,lee,.102,pewter,metal,8);
       poleContact(foot,lee,.105);
       terrace(e*6.533,6.123,4.624,3.386);
       detail.hoop(e*5.921,3.142,6.036,.437,.092,coral,plain,'z',28);
       detail.hoop(e*5.921,3.142,6.036,.573,.019,sand,wool,'z',24);
       detail.panel(e*5.921,3.142,5.907,.168,1.983,.125,wood,ipe)
    }
    for(let e of both)for(let j=0;j<6;j++){
       const z=lerp(-7.08,8.34,j/6),u=lerp(-7.08,8.34,(j+1)/6);
       const h=v=>lerp(9.53,6.361,(v+7.081)/15.422);
       const a=[e*.08,h(z),z],b=[e*.08,h(u),u],c=[-e*.08,h(-u+1.26),u],d=[-e*.08,h(-z+1.26),z];
       if(e===1){main.face(a,b,c,d,0x98b9bc,glass);envelope([a,b,c,d],.162,.031)}
    }
  }
  if(n===7){
    // Two independent brick flues rise out of the kiln annex. The workroom
    // uses a clay barrel vault over an open, recessed entrance arch.
    rectangle(8.439,5.964,5.183,['kiln','window','kiln','plank'],'kiln');
    const arch=(j,z)=>{
      const a=j*PI/19;
      return [2.91-6.292*cos(a),5.159+3.821*sin(a),z]
    };
    for(let j=0;j<19;j++){
       const a=arch(j,-6.813),b=arch(j+1,-6.813),c=arch(j+1,7.662),d=arch(j,7.662);
       roof(a,b,c,d,j%3===0?0xc88b62:0xb96e45,stone,.235,ash);
       fascia(d,c,0x834533,.302,true);
       detail.pole(a,d,.041,0x85432e,stone,7);
       for(let z of [-5.91,5.91]){
          const p=arch(j,z),q=arch(j+1,z),u=[p[0],5.068,z],v=[q[0],5.068,z];
          main.face(p,q,v,u,j%3===1?0x704a39:0xb07355,j%3===1?glass:stone);
          gable(p,q,5.014);
          detail.pole(p,q,.112,dark,ipe,7)
       }
       for(let k=0;k<=4;k+=2)detail.pole(addY(arch(j,k*2.34-4.678),-.242),addY(arch(j+1,k*2.34-4.678),-.242),.114,wood,ipe,7)
    }
    slab(-6.16,.093,6.71,13.893,5.109,.379,ash,stone,'roof');
    for(let i=0;i<2;i++){
       const x=i?-5.012:-7.296,z=i?2.764:-1.601,h=i?4.157:7.433,r=i?.777:1.123;
       pottery(main,x,5.351,z,[[r*1.196,0],[r,1.434],[r*.674,h-.352],[r*.849,h-.32],[r*.842,h],[r*.552,h],[r*.552,h-.697]],clay,stone,16);
       for(let k=0;k<4;k++){
         const w=r*(2.294-.234*k);
         wall(x,z,w,w,5.309+k*h*.25,5.428+(k+1)*h*.25,'roof');roofCells++
       }
       crestY=max(crestY,5.492+h);
       for(let j=0;j<4;j++)detail.hoop(x,5.617+h*(.151+j*.204),z,r*(1.077-.109*j),.038,ash,metal,'y',16)
    }
    for(let e of both){
       terrace(e*5.893,6.213,5.537,3.074);
       for(let i=0;i<3;i++){
          const x=e*(4.422+i*1.215),h=1.436-(i%2)*.38;
          pottery(detail,x,Y0,6.83,[[.26,0],[.48,.564],[.49,h-.311],[.316,h-.103],[.338,h],[.246,h],[.212,h-.146]],i%2?clay:0x865239,stone,14);
          wall(x,6.83,.85,.838,Y0,Y0+h,'ceramic')
       }
    }
  }
  if(n===8){
    rectangle(8.316,5.893,5.461,['solid','window','window','solid'],'solid');
    // Open square oculus, with floating cap courses on recessed drum walls.
    for(let i=0;i<3;i++){
       const w=10.388-i*2.997,d=7.976-i*2.166,y=5.481+i*1.513;
       const insetW=i===2?2.11:w-3.777,insetD=i===2?1.636:d-2.81;
       for(let e of both){
          for(let [x,z,W,D]of [[0,e*(d+insetD)*.5,2*w,d-insetD],
             [e*(w+insetW)*.5,0,w-insetW,2*insetD]]){
             slab(x,z,W,D,y,.278,i===1?0xa5b4ae:0xd8d6c9,stone,'roof');
             detail.panel(x,y-.044,z,W,.037,D,wood,oak)
          }
          if(i<2){
             slab(0,insetD*e,2*insetW,.154,y+.278,1.235,0x488583,glass,'glass');
             slab(insetW*e,0,.154,2*insetD,y+.278,1.235,0x488583,glass,'glass');
             for(let k=-4;k<=4;k++){
                detail.panel(k*insetW/4,y+.912,e*insetD,.118,1.337,.213,slate,metal)
             }
          }
          detail.panel(0,y+.041,e*(d+.018),2*w,.078,.059,amber,lit)
       }
    }
    for(let e of both){
       terrace(e*5.814,6.577,5.263,4.214,ash);
       planter(e*5.997,7.349,4.823,2.286,false);
       for(let j=0;j<4;j++){
          const y=3.782-.471*j,z=6.135+.429*j,x=e*5.782;
          slab(x,z,3.217,.481,Y0,y-Y0,slate,stone);
          main.panel(x,y+.038,z,3.124,.071,.491,0x68b9b7,ripple);
          detail.panel(x,y+.092,z+.241,3.091,.021,.042,0xcef0db,lit);
          for(let i=0;i<12;i++){
             const dx=(i-5.5)*.239;
             fine.pole([x+dx,y+.047,z+.257],[x+dx+.025,y-.421,z+.317],.009,0x94e4d0,glass,4)
          }
          detail.face([x-1.55,y+.06,z+.251],[x+1.55,y+.06,z+.251],
            [x+1.55,y-.463,z+.314],[x-1.55,y-.463,z+.314],0x58aaae,ripple)
       }
       for(let j=0;j<4;j++)upright(e*8.281,j*3.764-5.641,5.529,.321,slate,stone);
       glow(e*5.8,3.2,7.32,.481)
    }
  }



  // The centre and both doors stay clear. A visitor can walk right up to
  // each collection before stepping to the original interactive exhibit.
  const faceZ=[6.641,6.062,5.834,6.355,5.904,6.239,5.984,5.927][index];
  const lintel=n===3?4.62:5.057;
  for(let e of both){
    upright(e*2.054,faceZ,lintel+.213,n===7?.39:.217,n===7?clay:n===6?moss:ash,n===7?stone:oak);
    detail.panel(e*1.938,(Y0+lintel)*.5,faceZ+.124,.034,lintel-Y0,.042,amber,lit);
    room.panel(e*1.672,Y0+.018,4.297,.043,.033,4.163,brass,metal);
    glow(e*1.971,lintel-.133,faceZ+.123,.634)
  }
  slab(0,faceZ,4.382,.338,lintel,.23,n===6?moss:n===7?clay:slate,n===7?stone:metal,'ceiling');
  R8.plaque(hub,0,lintel+.053,faceZ+.184,story,name,2.312,0,
     {bg:['#264354','#684934','#3e513c','#8b4f49','#225478','#365a49','#743f2e','#2c555a'][index],rim:'#cdac75',ink:'#fff9ed'});
  detail.panel(0,lintel-.198,faceZ+.184,3.816,.03,.054,amber,lit);
  function stool(x,z,c){
    room.disc(x,Y0+.224,z,.162,.445,ash,oak,9);
    room.disc(x,Y0+.47,z,.318,.113,c,wool,14);
    wall(x,z,.568,.568,Y0,Y0+.534,'seat')
  }
  function dais(x,z,w,d,h,c,mat=oak){
    room.panel(x,Y0+h*.5,z,w,h,d,c,mat);
    room.panel(x,Y0+h+.028,z,w+.04,.056,d+.041,ivoryPath,stone);
    wall(x,z,w,d,Y0,Y0+h+.06,'table')
  }
  function seat(x,z,w,c){
    dais(x,z,w,.924,.387,wood);
    room.panel(x,Y0+.512,z,w-.078,.159,.891,sand,wool,.073);
    room.panel(x,Y0+.843,z-.391,w-.06,.701,.169,c,wool,.046);
    wall(x,z-.391,w,.174,Y0+.39,Y0+1.18,'seat')
  }
  // Each side bay extends the existing exhibit. The two axial door
  // openings and the sight from the public play point remain clear.
  function fieldPrint1042(side){
     const tag=['','星盘与刻度','箭羽与弓身','白鹭的足迹','珊瑚与光','海风与航线','叶脉与果瓣','火候与器形','涌泉与石隙'][n];
     const map=R8.signTexture(640,432,(g,W,H)=>{
        const blue='#174755',pale='#e8d6ae',paper='#f6f0d8',rust='#c56e47',gold='#e4b861',leaf='#2d6353';
        const night=n===1||n===5,base=night?blue:paper,pen=night?paper:blue;
        const brush=(c,d,fn)=>{g.fillStyle=g.strokeStyle=c;g.lineWidth=d||1;g.beginPath();fn();d?g.stroke():g.fill()};
        const path=(c,P,d=0)=>brush(c,d,()=>P.forEach(([x,y])=>g.lineTo(x,y)));
        const dot=(c,x,y,w,h=w,a=0,d=0)=>brush(c,d,()=>g.ellipse(x,y,w,h,a,0,TAU));
        g.fillStyle=base;g.fillRect(0,0,W,H);
        g.strokeStyle=gold;g.lineWidth=2;g.strokeRect(13,12,614,408);
        g.textAlign='center';g.font='bold 30px "Songti SC",serif';g.fillStyle=pen;
        g.fillText(tag,320,391,570);
        g.save();g.beginPath();g.rect(24,25,592,316);g.clip();
        if(n===1){
           const x=side<0?247:390;
           for(let i=0;i<4;i++)dot(gold,x,181,44+31*i,44+31*i,0,1.7);
           for(let i=0;i<120;i++){
              const a=i*PI/60,r=i%5?143:152;
              path(pale,[[x+138*cos(a),181+138*sin(a)],[x+r*cos(a),181+r*sin(a)]],1.34)
           }
           for(let j=0;j<172;j++)dot(pale,hash(j,1)*640,hash(29,j)*347,.67+hash(138,j));
           for(let j=0;j<3;j++){
              const P=[];for(let i=0;i<7;i++)P.push([72+82*i,75+j*91+63*hash(i+side*29,j+428)]);
              path(paper,P,1.85);P.forEach(([x,y],j)=>dot(j%2?gold:paper,x,y,5-j*.271))
           }
        }else if(n===2){
           for(let j=0;j<3;j++){
              g.save();g.translate(319,87+j*98);g.rotate(.052*j*side);
              path(pen,[[58,-13],[-237,-13],[-237,13],[58,13]],2);
              path(rust,[[245,0],[155,-29],[168,-9],[58,-7],[58,7],[168,9],[155,29]]);
              for(let k=0;k<11;k++)for(let s of both){
                 const u=-224+9*k;path(k%3?leaf:rust,[[u,0],[u-31,34*s],[u-24,34*s],[u+7,0]])
              }
              g.restore()
           }
        }else if(n===3){
           dot(gold,433,122,71);
           for(let i=0;i<63;i++){
              const x=hash(i,side)*570,y=261+76*hash(i,381);
              path('#77ab9d',[[x,y],[x+61,y-3]],1.97)
           }
           for(let j=0;j<3;j++){
              g.save();g.translate(157+j*157,173+57*sin(2*j+side));g.rotate(.16*j);
              for(let k of both)brush(k===1?blue:leaf,0,()=>{
                 g.moveTo(0,0);g.bezierCurveTo(37*k,-62,61*k,-77,121*k,-83);
                 g.bezierCurveTo(53*k,-60,39*k,-26,0,12)
              });
              path(rust,[[0,3],[69,9],[0,14]]);g.restore()
           }
        }else if(n===5){
           for(let i=0;i<10;i++)dot('#6ba3ae',402,167,72+i*26,44+i*19,-.17,1.75);
           const curve=Province.rings[n+2],xs=curve.map(k=>k[0]),zs=curve.map(k=>k[1]);
           const cx=(min(...xs)+max(...xs))/2,cz=(min(...zs)+max(...zs))/2;
           const s=min(391/(max(...xs)-min(...xs)),258/(max(...zs)-min(...zs)));
           path(pale,curve.map(([x,z])=>[297+(x-cx)*s,165+(z-cz)*s]));
           g.setLineDash([8,5]);path(rust,[[37,308],[147,247],[371,283],[446,208],[562,37]],4);
           g.setLineDash([]);dot(gold,108,106,43,43,0,2);
           for(let i=0;i<8;i++){
              const t=PI*i/4;
              path(paper,[[108-6*sin(t),106+6*cos(t)],[108+45*cos(t),106+45*sin(t)],[108+6*sin(t),106-6*cos(t)]])
           }
        }else if(n===6){
           for(let i=0;i<3;i++){
              const x=148+i*166,y=162+39*sin(i+side);
              dot(leaf,x+67,y-69,61,21,-.59);
              dot(gold,x,y,89);dot(paper,x,y,77);
              for(let j=0;j<10;j++){
                 let t=j*PI/5;
                 path(j%4?gold:rust,[[x+4*cos(t),y+4*sin(t)],[x+71*cos(t+.047),y+71*sin(t+.047)],[x+73*cos(t+.296),y+73*sin(t+.296)],[x+71*cos(t+.566),y+71*sin(t+.566)]])
              }
           }
        }else if(n===7){
           for(let i=0;i<3;i++){
              const x=135+i*179;
              brush([rust,leaf,blue][i],0,()=>{
                 const h=81+37*((i+side+3)%3);
                 g.moveTo(x-39,h);g.lineTo(x+39,h);g.bezierCurveTo(x+11,218,x+123,201,x+51,314);
                 g.lineTo(x-51,314);g.bezierCurveTo(x-123,201,x-11,218,x-39,h)
              });
              for(let j=0;j<3;j++)path(pale,[[x-59,246+j*7],[x+59,246+j*7]],2.6)
           }
        }
        g.restore()
     },name+' · '+tag+' '+side);
     return map
  }
  function references1042(e){
     const x=e*[0,3.922,5.351,4.968,0,5.258,4.876,5.434,5.285][n],
        z=[0,-4.879,-5.523,-5.216,0,-5.277,-5.357,-5.357,-5.336][n];
     const a=n===1?-e*.493:0,c=cos(a),d=sin(a);
     const p=(u,h,v)=>[x+c*u+d*v,Y0+h,z-d*u+c*v];
     const panel=(q,u,h,v,w,k,b,t,f)=>q.panel(...p(u,h,v),w,k,b,t,f,0,[0,a,0]);
     const rod=(q,A,B,r,col=brass,f=metal)=>q.pole(p(...A),p(...B),r,col,f,8);
     const violet=0x315961,cream=0xf2e6cf;
     const torch=(u,h,v,w)=>panel(fine,u,h,v,w,.023,.048,amber,lit);
     if(n===8&&e>0){
        // A dry ledge opposite the spill wall holds five soapstone cups.
        panel(room,0,.451,0,3.845,.884,.691,slate,stone);
        panel(room,0,.917,.019,3.944,.094,.821,cream,stone);
        for(let i=-2;i<=2;i++){
           const u=.693*i,h=1.736+(.5+.5*cos(i*1.742))*1.143;
           panel(room,u,h*.5,-.192,.422,h,.232,i%2?ash:pewter,ipe);
           panel(fine,u,h-.087,-.061,.392,.039,.052,amber,lit);
           pottery(room,...p(u,.966,.133),[[0,0],[.106,0],[.172,.097],[.174,.154],[.151,.154],[.143,.106],[0,.049]],i%2?violet:pewter,stone,18);
           fine.disc(...p(u,1.091,.133),.149,.017,0x85b8c6,ripple,14)
        }
        wall(x,z,3.959,.842,Y0,Y0+2.879,'exhibit',a);return
     }
     if(n===8){
        // A three-course spill wall, with sheltered pebble niches.
        const w=3.827;
        panel(room,0,1.604,0,w,3.171,.335,slate,stone);
        panel(room,0,.281,.36,w+.094,.556,.778,pewter,stone);
        panel(room,0,.571,.386,w-.124,.037,.627,0x4e8989,ripple);
        for(let j=-2;j<=2;j++){
           const u=j*.679,k=abs(j),h=2.973-k*.414;
           panel(room,u,h,.293,.652,.161,.497,lime,stone);
           panel(fine,u,h-.082,.491,.489,.041,.049,amber,lit);
           const point=(t,b)=>p(u+b*(.217-.039*t),h-.058-(h-.645)*t,.529+.088*sin(PI*t));
           for(let i=0;i<9;i++){
             const t=i/9,r=(i+1)/9;
             room.face(point(t,-1),point(t,1),point(r,1),point(r,-1),0x91c4bf,ripple)
           }
           fine.bulb(...p(u,.609,.528),.227,.062,.134,0xa0bfc3,glass);
           panel(fine,u-.327,1.793,.186,.016,2.498,.032,brass,metal)
        }
        wall(x,z+.278,w+.083,.959,Y0,Y0+3.207,'fountain');return
     }
     const tall=n===1||n===2||n===5||n===7,W=n===1?2.779:n===3?2.563:n===6?3.287:3.945;
     const height=tall?3.232:n===3?1.666:1.844,tint=n===2?cedar:n===7?clay:n===6?moss:violet;
     panel(room,0,.152,0,W-.151,.297,.568,ash,ipe);
     panel(room,0,.542,0,W,.559,.649,tint,oak);
     panel(room,0,.857,0,W+.041,.091,.711,ivoryPath,stone);
     panel(fine,0,.811,.314,W-.1,.018,.044,brass,metal);
     for(let i=-1;i<=1;i++){
        const u=i*(W-.14)/3;
        panel(fine,u,.546,.326,(W-.17)/3-.018,.471,.031,i?ash:tint,oak);
        rod(fine,[u-.094,.652,.373],[u+.094,.652,.373],.016)
     }
     for(const i of both){
       const u=i*(W/2-.078);
       rod(room,[u,.879,-.216],[u,height,-.216],.043,ash,oak)
     }
     panel(room,0,height,-.158,W+.09,.126,.348,cedar,ipe);torch(0,height-.078,-.023,W-.142);
     if(e>0){
        // On this bank the study is a working object, not a second print.
        if(n===1||n===5){
           const y=2.079,rad=n===1?.857:.911;
           panel(room,0,y,-.175,2.169,2.174,.091,n===1?smoke:ash,ipe);
           panel(room,0,y,-.126,2.024,2.033,.042,n===1?violet:blue,oak);
           for(let i of both)rod(room,[i*.957,.86,-.239],[i*.957,3.221,-.239],.056,cedar,oak);
           for(let i of [0,1,2]){
              const g=new T.TorusGeometry(i===0?.209:i===1?rad:rad-.11,i===1?.061:.025,6,31);
              fine.primitive(g,...p(0,y,.063),1,1,1,i===1&&n===5?wood:brass,i===1&&n===5?ipe:metal,[0,a,0]);g.dispose()
           }
           rod(room,[0,y,-.181],[0,y,.182],.157,brass);
           for(let j=0;j<(n===1?32:8);j++){
              const t=TAU*j/(n===1?32:8),ray=(r,d)=>[r*cos(t),y+r*sin(t),d];
              if(n===5){
                 rod(fine,ray(.14,.063),ray(1.078,.063),.039,cedar,oak);
                 rod(fine,ray(.898,.063),ray(.949,.063),.052,brass)
              }else{
                 rod(fine,ray(j%4?.794:.722,.066),ray(.884,.066),.014,brass);
                 if(j%8===0)rod(fine,ray(.171,.066),ray(rad,.066),.021,brass)
              }
           }
           if(n===1){
              for(let j=0;j<8;j++){
                 const u=j*PI*.25+.25;
                 const a0=p(.49*cos(u),y+.49*sin(u),.049);
                 const Q=t=>[a0[0]+.149*cos(t)*c,a0[1]+.149*sin(t),a0[2]-.149*cos(t)*d];
                 for(let i=0;i<18;i++){
                    const a=i*TAU/18,b=(i+1)*TAU/18;
                    fine.face(a0,Q(a),Q(b),a0,cos(a-u)<cos(j*PI/4)?smoke:ivoryPath,j===0?metal:plain)
                 }
              }
           }else{
              for(let i of both)for(let j=0;j<8;j++)fine.hoop(...p(i*1.433,.943+j*.061,.074),.201,.026,ivoryPath,wool,'y',17)
           }
        }else if(n===2){
           for(let i of both){
              const u=i*.838,y=2.073+(i===1?-.181:.062);
              panel(room,u,1.953,-.248,.066,2.328,.131,cedar,ipe);
              for(let j=0;j<5;j++)rod(room,[u,y,-.124+j*.027],[u,y,-.088+j*.027],.671-j*.134,[ash,ivoryPath,blue,coral,brass][j],j?plain:ipe);
              const A=p(u-.088,y+.092,.017),B=p(u-.248,y+.307,.353);
              fine.pole(A,B,.017,wood,ipe,7)
           }
           panel(room,0,1.124,.01,3.493,.086,.297,wood,oak)
        }else if(n===3){
           for(let j=0;j<4;j++){
              const u=(j-1.5)*.496;
              rod(fine,[u,.906,0],[u,1.272,.011],.017,wood,ipe);
              const w=.112+.024*j;
              for(let k=0;k<8;k++){
                 const a=k/8,b=(k+1)/8,P=(t,r)=>p(u+.143*t+w*sin(t*PI)*r,1.084+t*.427,.015+.056*sin(t*PI));
                 for(let d of both)fine.face(P(a,0),P(a,d),P(b,d),P(b,0),j%2?ivoryPath:pewter,wool)
              }
           }
        }else if(n===6){
           for(let j of both){
              const u=j*.722;
              pottery(room,...p(u,.901,.012),[[0,0],[.296,0],[.43,.181],[.434,.272],[.393,.271],[.29,.064],[0,.068]],cedar,oak,19);
              for(let i=0;i<9;i++){
                 const t=i*TAU/9;fine.bulb(...p(u+.248*cos(t),1.149+.056*sin(i*2),.224*sin(t)),.11,.117,.119,i%3?amber:0xdb7a30,plain)
              }
           }
        }else{
           for(let i of [-1,0,1]){
              panel(room,i*1.724,2.021,-.112,.116,2.223,.422,ash,ipe)
           }
           for(let j=0;j<3;j++){
              const y=1.013+j*.683;
              panel(room,0,y,0,3.714,.059,.581,cedar,oak);
              for(const d of both)for(let i of [0,1,2]){
                 const u=d*(.35+.507*i);
                 const t=[slate,ivoryPath,clay,blue,moss][(i+j+(d>0?1:0))%5];
                 const profile=j===0?[[0,0],[.109,0],[.179,.156],[.203,.191],[.183,.191],[.146,.138],[0,.066]]:
                    j===1?[[0,0],[.146,0],[.179,.197],[.088,.317],[.093,.429],[.062,.431],[.052,.341]]:
                    [[0,0],[.121,0],[.181,.146],[.132,.234],[.092,.268],[0,.269]];
                 pottery(room,...p(u,y+.034,.024),profile,t,stone,14)
              }
           }
        }
        wall(x,z,W+.044,.782,Y0,Y0+height+.073,'shelf',a);
        return
     }
     const size=tall?min(2.364,W-.223):.992;
     const plate=!tall?(n===3?.447:-.941)*e:0,y=tall?2.159:n===3?1.255:1.368;
     panel(room,plate,y,-.238,size+.126,size*.675+.124,.095,ash,ipe);
     panel(room,plate,y,-.18,size+.068,size*.675+.066,.048,brass,metal);
     for(let d of both){
       const U=plate+d*.372*size;
       rod(fine,[U,y,-.307],[U,height,-.307],.018,brass);
     }
     if(n===7)for(let i of both)panel(room,1.619*i,1.982,-.195,.431,2.158,.127,ash,ipe);
     const art=R8.printOn(room.parent,fieldPrint1042(e),...p(plate,y,-.151),size,size*.675,a,false);
     art.material.emissiveMap=art.material.map;art.material.emissive.setHex(0x494942);
     if(n===1){
        for(let i of [-1,0,1]){
           const b=p(i*.632,.902,.135);
           pottery(fine,...b,[[0,0],[.144,0],[.157,.036],[.143,.081],[.068,.112],[.068,.207],[.093,.215],[.094,.247],[.074,.248],[.074,.231]],pewter,metal,16);
           fine.disc(b[0],b[1]+.237,b[2],.072,.011,0x18445e,glass,16)
        }
     }else if(n===2){
        for(let i of [-1,1]){
           const u=i*1.476;
           pottery(room,...p(u,.904,.061),[[.126,0],[.182,.121],[.187,.587],[.204,.632],[.174,.632],[.134,.092]],wood,ipe,18);
           for(let j=0;j<6;j++){
              const x=u+.166*sin(j*2.4),h=2.11+.119*cos(j*.78),v=.053+.113*cos(j*2.4);
              rod(fine,[u,.975,.057],[x,h,v],.009,brass,oak);
              for(const k of both)fine.face(p(x,h,v),p(x+k*.035,h-.043,v),p(x+k*.028,h-.166,v),p(x,h-.143,v),i>0?coral:jade,wool)
           }
        }
     }else if(n===3){
        const u=-e*.572;
        room.disc(...p(u,.954,.086),.149,.1,pewter,metal,17);
        rod(room,[u,.986,.057],[u,1.208,.057],.03);
        for(let i of both){
           rod(fine,[u+i*.079,1.144,.148],[u+i*.079,1.218,-.086],.076,slate);
           rod(fine,[u+i*.079,1.136,.176],[u+i*.079,1.15,.144],.05,violet,metal)
        }
     }else if(n===5){
        for(let j of both){
           const u=j*1.529;
           rod(room,[u,.92,.081],[u,2.433,.081],.033,cedar,oak);
           for(let k=0;k<7;k++)fine.hoop(...p(u,.982+k*.057,.078),.209,.024,sand,wool,'y',19);
           fine.pipe([p(u-.094,2.199,.054),p(u-.151,1.66,.086),p(u,1.531,.081),p(u+.153,1.698,.081),p(u+.106,2.26,.081)],.025,sand,wool,6,20)
        }
     }else if(n===6){
        for(let j=0;j<3;j++){
           const u=e*(.059+.497*j);
           pottery(room,...p(u,.905,0),[[0,0],[.138,0],[.213,.211],[.209,.236],[.198,.236],[.117,.052],[0,.052]],clay,stone,14);
           room.disc(...p(u,1.116,0),.189,.019,ash,ipe,12);
           for(let i=0;i<6;i++){
             const t=TAU*i/6,r=.124+.047*cos(t);
             const A=p(u,1.117,0),B=p(u+r*cos(t),1.374+.149*sin(j+i),.143*sin(t));
             fine.pipe([A,p(u+cos(t)*.037,1.263,0),B],.008,moss,oak,5,5);
             fine.bulb(...B,.086,.026,.051,i%2?moss:jade,wool,[.012,t,.496])
           }
        }
     }else if(n===7){
        for(let j=-2;j<=2;j++){
           const u=.647*j;
           pottery(room,...p(u,.904,.083),[[0,0],[.169,0],[.218,.097],[.232,.177],[.212,.185],[.191,.131],[.134,.048],[0,.031]],j%2?jade:j?ash:clay,stone,16);
           fine.hoop(...p(u,1.087,.083),.223,.006,brass,metal,'y',18)
        }
        for(let j of both){
           const u=1.617*j;
           for(let i=0;i<5;i++)panel(fine,u,1.505+i*.286,-.091,.336,.251,.108,[slate,clay,brass,snow,jade][i],stone)
        }
     }
     wall(x,z,W+.044,.782,Y0,Y0+height+.073,'shelf',a)
  }
  if(n!==4)for(let e of both)references1042(e);
  for(let e of both){
     const u=e*5.243;
     room.panel(u,Y0+.008,.062,3.854,.016,6.191,
         [0x3e526a,0xb39067,0x788469,0xc39a86,0x8aa5ae,0xb9b894,0xa96b4a,0x9ebbb9][index],n===8?stone:wool);
     for(let r of both)fine.panel(u+1.774*r,Y0+.019,.066,.041,.006,6.002,brass,metal);
     if(n===1){
        seat(u,-2.183,3.031,hue);
        const x=e*5.404;
        pottery(room,x,Y0,1.012,[[.602,0],[.551,.144],[.277,.236],[.181,.895],[.377,1.014]],pewter,metal,15);
        room.bulb(x,Y0+1.664,1.012,.65,.65,.65,0x193444,plain);
        for(let j=0;j<4;j++)room.hoop(x,Y0+1.664,1.012,.683+.044*j,.021,
           j===0?amber:brass,j===0?lit:metal,['x','z','y','z'][j],26);
        for(let j=0;j<15;j++){
           const a=j*2.399,v=2*j/15-1,r=.658*sqrt(1-v*v);
           fine.bulb(x+r*cos(a),Y0+1.67+.651*v,1.012+r*sin(a),.033,.033,.033,amber,lit)
        }
        wall(x,1.012,1.421,1.421,Y0,Y0+2.47,'exhibit')
     }else if(n===2){
        seat(u,2.398,3.244,moss);
        const z=-1.514;
        dais(u,z,3.362,.676,.526,ash,ipe);
        for(let r of both)room.panel(u+e*r*1.502,Y0+1.682,z,.149,2.737,.148,wood,ipe);
        for(let h of [.972,2.112,2.944])room.panel(u,Y0+h,z,3.164,.147,.116,wood,oak);
        for(let j=-2;j<=2;j++){
           const x=u+.555*j;
           const p=t=>[x+.241*sin(t*PI),Y0+.66+2.021*t,z+.182+.101*sin(t*TAU)];
           room.pipe([p(0),p(.236),p(.5),p(.764),p(1)],.033,j%2?wood:brass,oak,6,9);
           fine.pole(p(0),p(1),.005,ivoryPath,plain,4);
           fine.pole(p(.446),p(.55),.042,dark,ipe,6)
        }
        wall(u,z,3.211,.398,Y0+.52,Y0+3.046,'rack')
     }else if(n===3){
        dais(e*6.981,.0,.826,5.791,.926,ash,ipe);
        for(let j=-1;j<=1;j++){
           const z=j*1.883;
           stool(e*5.821,z,moss);
           for(let side of both){
              const at=[e*6.926,Y0+1.211,z+.085*side];
              room.pole(at,[e*7.275,Y0+1.307,z+.085*side],.074,slate,metal,9);
              fine.pole([e*6.872,Y0+1.194,z+.085*side],at,.049,0x2d5364,glass,8)
           }
           room.disc(e*7.096,Y0+1.121,z,.033,.289,brass,metal,8)
        }
        for(let j=0;j<2;j++)bird(detail,e*(2.913+j*1.466),Y0+3.071+j*.39,-3.587,1.07,j?-.32:.908)
     }else if(n===4){
        for(let j=0;j<3;j++){
           const x=e*(5.443-.843*cos(j*2.736)),z=2.34-j*2.421,r=.817+.363*hash(218,j+e*5);
           dais(x,z,1.267,1.197,.693,snow,stone);
           detail.panel(x,Y0+.779,z,1.217,.054,1.124,amber,lit);
           room.panel(x,Y0+1.656,z,1.177,1.721,1.142,0x91bdbe,glass);
           const Y=Y0+.809;
           const tint=[0xe98166,0xe3b574,0x63a2ac][j];
           room.disc(x,Y+.027,z,.435,.061,slate,metal,23);
           fine.hoop(x,Y+.057,z,.4,.011,brass,metal,'y',21);
           for(const side of both){
             fine.panel(x+.568*side,Y+.844,z-.551,.019,1.685,.024,brass,metal);
             fine.panel(x,Y+1.684,z+.552*side,1.149,.022,.024,brass,metal)
           }
           // Two collections of cast coral. The lobes and polished
           // ridges use a shared parametric skin, not flat colour cards.
           const scale=.884+.091*r;
           if(j===0){
              const branch=(a,b,q,k)=>{
                 const P=(d,i)=>[lerp(a[0],b[0],d)+q*cos(i)*(1-d*.537),lerp(a[1],b[1],d),
                    lerp(a[2],b[2],d)+q*sin(i)*(1-d*.537)];
                 for(let t=0;t<8;t++)room.face(P(0,t*PI/4),P(0,(t+1)*PI/4),P(1,(t+1)*PI/4),P(1,t*PI/4),tint,metal);
                 fine.bulb(...b,q*.531,q*.611,q*.531,k?0xecac8c:tint,plain)
              };
              for(let i=0;i<5;i++){
                 const u=i*2.4+.271*e;
                 const p=[x,Y+.047,z],a=[x+.164*cos(u),Y+.331,z+.142*sin(u)],b=[x+.293*cos(u),Y+.821+.158*cos(i),z+.258*sin(u)];
                 branch(p,a,.078);branch(a,b,.059);
                 for(let d of both){
                    const w=u+d*.994,c=[b[0]+.147*cos(w),b[1]+.279+.097*d,b[2]+.15*sin(w)];
                    branch(b,c,.04,1);branch(c,[c[0]-.043*cos(w),c[1]+.106,c[2]-.05*sin(w)],.02,1)
                 }
              }
           }else if(j===1){
              for(let i=0;i<9;i++){
                 const a=TAU*i/9+.26*e;
                 const petal=(t,l)=>{
                    const w=.163*l*sin(t*PI),R=.099+.277*t*t+.036*cos(a*3)*sin(PI*t);
                    return [x+R*cos(a)+w*sin(a),Y+.056+t*(1.084+.226*cos(a*3))-.131*abs(l)*sin(PI*t),
                        z+R*sin(a)-w*cos(a)]
                 };
                 for(let k=0;k<7;k++)for(let d of both)room.face(petal(k/7,0),petal(k/7,d),petal((k+1)/7,d),petal((k+1)/7,0),i%2?tint:0xd7865e,metal)
              }
              fine.bulb(x,Y+.767,z,.141,.297,.141,amber,lit)
           }else{
              const P=(u,v)=>{
                 const t=TAU*2.27*u+.478*e,R=.045+.278*sin(u*PI),w=.123*(.431+.569*u);
                 return [x+cos(t)*(R+w*cos(v)),Y+.1+1.225*u+w*sin(v),z+sin(t)*(R+w*cos(v))]
              };
              for(let k=0;k<42;k++)for(let t=0;t<6;t++)room.face(P(k/42,t*PI/3),P(k/42,(t+1)*PI/3),
                P((k+1)/42,(t+1)*PI/3),P((k+1)/42,t*PI/3),t===2?0xbacbba:tint,metal);
              room.pole([x,Y+.032,z],[x,Y+1.335,z],.029,brass,metal,9);
              fine.bulb(...P(1,0),.118,.119,.119,tint,metal)
           }
           wall(x,z,1.194,1.155,Y0+.66,Y0+2.52,'exhibit')
        }
     }else if(n===5){
        seat(u,-2.291,3.541,blue);
        dais(u,1.264,3.771,1.242,.524,ash,ipe);
        const p=(x,y,z)=>[u+x,Y0+.623+y,1.264+z];
        const hull=(t,k,h)=>{
          const r=sin(t*PI),w=.411*pow(max(.0001,r),.714)*pow(h,.741);
          return p(-1.485+t*2.991,.114+.13*(1-r)+.417*h+.141*h*t**4,k*w)
        };
        for(let k of both){
           for(let i=0;i<19;i++){
              const a=i/19,b=(i+1)/19;
              for(let j=0;j<4;j++){
                 const l=j/4,v=(j+1)/4;
                 room.face(hull(a,k,l),hull(b,k,l),hull(b,k,v),hull(a,k,v),j===1?ivoryPath:j===3?hue:ash,j===1?plain:ipe)
              }
              fine.pole(hull(a,k,1),hull(b,k,1),.022,brass,metal,5);
              if(k===1)room.face(hull(a,-1,1),hull(a,1,1),hull(b,1,1),hull(b,-1,1),wood,oak)
           }
           for(let i of both)room.pole(p(.744*k,-.046,.123*i),hull(.5+.253*k,i,.496),.047,pewter,metal,8);
           const flag=(t,j)=>{
              const x=k*(.044+(1-t)*j*(k>0?1.299:1.173));
              return p(x,.737+(e<0?(k<0?1.656:1.361):(k<0?1.241:1.707))*t+.116*j*(1-t),e*.301*sin(j*PI)*pow(1-t,.753))
           };
           for(let j=0;j<8;j++)for(let i=0;i<8;i++){
              const a=j/8,b=(j+1)/8,c=i/8,d=(i+1)/8;
              room.face(flag(a,c),flag(a,d),flag(b,d),flag(b,c),j===1||j===6?e<0?coral:hue:k<0?snow:0xb1d5cf,wool);
              if(i===0||i===7)fine.pole(flag(a,i?1:0),flag(b,i?1:0),.007,wood,ipe,5)
           }
           room.pole(flag(0,1),flag(0,0),.022,cedar,ipe,7);
           fine.pole(hull(.5+k*.48,k,1),p(0,2.394,0),.009,ivoryPath,wool,5)
        }
        room.pole(p(0,.461,0),p(0,2.448,0),.038,wood,oak);
        room.face(p(0,2.44,0),p(.336,2.402,0),p(.038,2.296,.021),p(0,2.301,0),coral,wool);
        wall(u,1.264,3.11,.586,Y0+.53,Y0+3.043,'exhibit')
     }else if(n===6){
        planter(e*6.276,0,1.727,5.918,true,ipe);
        for(let j=-1;j<=1;j++){
           const x=e*6.25,z=1.871*j,h=2.177+.28*(j+1);
           room.pole([x,Y0+.406,z],[x,Y0+h,z],.089,ash,ipe,8);
           for(let k=0;k<9;k++){
              const a=k*2.399+j*1.332,r=.631-.271*(k%3)/2;
              const u=x+r*cos(a),v=z+r*sin(a),y=Y0+h+.444*sin(k*1.617);
              room.pole([x,Y0+h-.626,z],[u,y,v],.021,ash,ipe,5);
              for(let sign of both)room.face([u,y,v],[u+.171*sign,y+.092,v-.108],
                 [u+.37*sign,y+.223,v+.072],[u+.138*sign,y+.141,v+.154],k%2?0x597b38:0x829041,plain);
              for(let i=0;i<4;i++){
              const t=a+i*1.456,tip=[u+.303*cos(t),y+.207*sin(i+1.03*k),v+.303*sin(t)];
              room.face([u,y,v],[u+.17*cos(t-.51),y+.15,v+.17*sin(t-.51)],tip,
                [u+.17*cos(t+.51),y+.116,v+.17*sin(t+.51)],i%2?0x749341:0x3a7145,plain)
           }
           if(k%2===0)room.bulb(u,y-.097,v,.124,.122,.124,k%3?0xe7a335:0xd78b31,plain)
           }
           wall(x,z,.248,.243,Y0+.36,Y0+h+.44,'trunk')
        }
        stool(e*4.022,-1.1,moss);stool(e*4.022,1.1,moss)
     }else if(n===7&&e<0){
        const x=-5.749;
        pottery(room,x,Y0,0,[[1.369,0],[1.339,1.265],[1.109,1.831],[.693,2.284],[.376,2.437],[.376,3.388]],clay,stone,24);
        room.panel(x,Y0+.76,1.281,1.033,1.299,.131,smoke,metal);
        room.panel(x,Y0+.66,1.354,.797,.914,.063,0xee7529,lit);
        for(let j=-2;j<=2;j++)room.panel(x+j*.166,Y0+.704,1.394,.039,1.037,.039,slate,metal);
        for(let y of [.418,1.147,1.739])detail.hoop(x,Y0+y,0,y>1.7?1.171:1.379,.038,ash,metal,'y',25);
        wall(x,.077,2.691,2.72,Y0,Y0+3.404,'kiln');glow(x,Y0+.684,1.52,.783)
     }else if(n===7){
        dais(u,.247,3.14,1.669,.796,wood);
        for(let j=-2;j<=2;j++)for(let row of [-1,1]){
           const x=u+.57*j,z=.247+row*.396;
           const h=.466+.264*hash(j+412,123*row);
           pottery(room,x,Y0+.854,z,[[.135,0],[.253,.257],[.235,h-.167],[.14,h-.02],[.157,h],[.115,h],[.097,h-.104]],j%2?clay:hue,stone,14);
           fine.hoop(x,Y0+.975,z,.198,.018,brass,metal,'y',12)
        }
        stool(u,2.26,ash)
     }else{
        planter(u,-.283,2.947,4.381,false);
        for(let j=-2;j<=2;j++){
           const x=u+.746*sin(j*4.67),z=-.27+.732*j;
           room.bulb(x,Y0+.419,z,.473,.196,.381,j%2?pewter:slate,stone,[0,1.63*j,0]);
           room.disc(x,Y0+.627,z,.152,.038,amber,lit,13)
        }
        seat(u,3.107,2.886,jade);glow(u,Y0+.671,.112,.442)
     }
  }
  for(let e of both)for(let j of [-1,1]){
     let x=e*3.183,z=3.427*j;
     if(n===1||n===4||n===8){
        const r=n===8?.163:.118;
        const theta=Math.atan2(z/8.306,x/9.693),lobe=.5+.5*cos(theta*8);
        const t=(hypot(x/9.693,z/8.306)-.146)/(.821+.173*lobe);
        const anchor=n===4?7.971-2.191*t+1.789*lobe*t*t+1.19*sin(PI*t):n===8?6.995:6.223;
        detail.pole([x,5.873,z],[x,anchor,z],.022,brass,metal,5);
        detail.bulb(x,5.765,z,r,.238,r,amber,lit)
     }
  }
  if(n===1){
     const radius=hypot(3.183,3.427);
     detail.hoop(0,6.222,0,radius,.059,brass,metal,'y',42);
     for(let j=0;j<8;j++){
        const a=j*PI/4;
        detail.pole([radius*cos(a),6.22,radius*sin(a)],[6.85*cos(a),6.19,5.86*sin(a)],.042,pewter,metal,6)
     }
  }
  s.roofSurvey={cells:roofCells,high:crestY};
  const tableY=Y0+.944;
  if(n===1||n===4||n===7){
     oval(room,0,Y0+.103,-.84,1.97,1.33,.102,brass,metal);
     oval(room,0,Y0+.873,-.84,1.885,1.252,.775,n===7?clay:hue,oak);
     oval(room,0,tableY,-.84,2.007,1.384,.102,snow,stone);
     for(let j=0;j<32;j++){
        const a=j/32*TAU;
        fine.panel(1.887*cos(a),Y0+.47,-.84+1.253*sin(a),.057,.747,.053,wood,oak,0,[0,-a,0])
     }
  }else{
     room.panel(0,Y0+.429,-.84,3.742,.852,2.566,hue,n===8?stone:ipe,.076);
     room.panel(0,tableY-.052,-.84,3.901,.104,2.691,n===5?wood:snow,n===5?oak:stone,.036);
     for(let j=-7;j<=7;j++)fine.panel(.229*j,Y0+.447,.451,.031,.778,.035,brass,metal)
  }
  wall(0,-.84,3.775,2.578,Y0,tableY,'table');

  const desk=use(0,1.906,Y0,play,()=>launch(),3.07);
  s.desk=desk;s.station=pt(0,2.47,Y0);
  // Discovery walk. Three stations mark different parts of the physical
  // circuit. Their lights and pearl inlays stay on until the route is reset.
  const badges=[1,Math.floor((path.length-1)*.54),path.length-2];
  const stops=[];
  for(let j of badges){
   let [x,z]=path[j],u=0,v=0,best=-1;
   for(let i=0;i<24;i++){
    let a=i*TAU/24,dx=2.423*cos(a),dz=2.423*sin(a);
    let margin=min(...lines.map(([p,q])=>dist(x+dx,z+dz,p,q)));
    if(margin>best){u=x+dx;v=z+dz;best=margin}
   }
   stops.push([u,v]);
   const i=s.tokens.length,token=[['角宿','参宿','心宿'],['东风','南风','西风'],['苍鹭','夜鹭','白鹭'],['枝珊瑚','海扇','鹿角'],['左舷','右舷','船首'],['香橙','青柠','蜜柚'],['陶土','松灰','月白'],['涟漪','潮声','浪花']][index][i];
   street.disc(u,2.107,v,.326,1.037,ivoryPath,stone,10);
   street.disc(u,2.666,v,.394,.069,brass,metal,14);
   street.hoop(u,3.219,v,.486,.036,brass,metal,'z',22);
   const star=moving(token,u,3.214,v,m=>{
    for(let p=0;p<8;p++)m.panel(.236*sin(p*PI/4),.236*cos(p*PI/4),0,.056,.196,.027,amber,lit,0,[0,0,-p*PI/4]);
    m.bulb(0,0,0,.136,.136,.123,amber,lit)
   },178);star.visible=false;
   // The visibility callback controls the group, the token controls its child.
   star.children[0].visible=false;
   wall(u,v,.672,.672,H,3.727,'post');glow(u,3.121,v,.6);
   const badge={j,token,star,seen:false,x:u,z:v};
   badge.act=use(u,v,H,()=>badge.seen?token+' · 查看下一枚':'拾取贝印 · '+token,()=>{
    if(!badge.seen){badge.seen=true;star.children[0].visible=true;s.found++;chime();if(s.found===3&&s.completed)adjust(jewel,true)}
    const next=s.tokens.find(t=>!t.seen);
    if(next){
     let q=pt(next.x,next.z),dx=q.x-P.x,dz=q.z-P.z;
     const dirs=['北','东北','东','东南','南','西南','西','西北'];
     toast(name+'　'+s.found+' / 3　·　'+next.token+'在'+dirs[(Math.round(Math.atan2(dx,-dz)/(PI/4))+8)%8]+'方 '+Math.round(hypot(dx,dz))+' 米',4)
    }else toast(s.completed?'三枚贝印齐了 · '+story+'的纪念光环已亮。':'三枚贝印齐了 · 回到'+story+'，在体验结束时点亮纪念光环。',4)
   },3.426);
   s.tokens.push(badge)
  }
  // Quiet deck on the far side of the walking loop.
  let [lx,lz]=path[badges[1]],deckX=0,deckZ=0,score=-1;
  for(let j=0;j<32;j++){
   let x=lx+5.47*cos(j*PI/16),z=lz+5.47*sin(j*PI/16),
    value=min(...lines.map(([p,q])=>dist(x,z,p,q)),...stops.map(([u,v])=>hypot(x-u,z-v)-1.2),-rim(x,z)-10,hypot(x,z)-10);
   if(value>score){score=value;deckX=x;deckZ=z}
  }
  const cx=deckX,cz=deckZ;
  let distDeck=hypot(cx-lx,cz-lz);
  let dir=[(lx-cx)/distDeck,(lz-cz)/distDeck];
  oval(street,cx,1.814,cz,3.69,3.69,.263,wood,ipe,29);
  floor(cx,cz,6.34,6.34,1.814,.268);
  const alcove=layer('海风廊',cx,cz,112);
  for(let i=0;i<12;i++){
   let a=i*PI/6,u=cx+3.232*cos(a),v=cz+3.232*sin(a);
   if(cos(a)*dir[0]+sin(a)*dir[1]>.68)continue;
   street.disc(u,3.378,v,.08,3.218,brass,metal,9);wall(u,v,.164,.164,1.74,4.989,'post')
  }
  for(let j=0;j<23;j++){
   let h=(j-11)*.295;
   const y=5.012+.43*cos(h*.394),d=2*sqrt(14.39-h*h);
   street.panel(cx+h,y,cz,.133,.18,d,wood,oak);
   wall(cx+h,cz,.149,d,y-.098,y+.098,'roof')
  }

  const bx=cx-dir[0]*1.673,bz=cz-dir[1]*1.673;
  oval(alcove,bx,2.097,bz,1.26,1.26,.289,hue,oak);
  oval(alcove,bx,2.338,bz,1.292,1.292,.249,ivoryPath,wool);
  alcove.hoop(bx,2.271,bz,1.286,.025,brass,metal,'y',24);
  wall(bx,bz,2.12,2.12,1.814,2.384,'seat');
  s.lookout=pt(cx,cz,1.814);s.lookPath=badges[1];s.rest=use(cx,cz,1.814,'歇脚 · 海风廊',()=>relaxHere(),2.539);
  glow(cx,4.732,cz,.56);
  function relaxHere(){
   const p=world(bx,3.055,bz),heading=Math.atan2(p.x-X,Z-p.z);
   Trips.begin({kind:'cay10',title:name+' · 海风廊',buttons:[['KeyQ','拉近',a=>a.zoom=!a.zoom],['KeyF','留影',()=>Trips.snapshot(name+' · 海风廊')],['KeyE','起身',()=>Trips.leave()]],
    enter(){Trips.status('贝印 '+s.found+' / 3','拖动环顾 · Q 切换望远镜')},
    lens(){Trips.camera(p.x,p.y,p.z,heading+this.pan,this.tilt-.041,this.zoom?23:64)}
   })
  }
  // Physical tabletop exhibits. Controls manipulate the same objects that are
  // visible to a walking visitor. No overlay canvas or separate renderer.
  const t=tableY,Zt=-.843;
  function unit(label,x,y,z,build){
   const o=moving(label,x,t+y,Zt+z,build,73);
   return o
  }
  const jewel=unit('三贝纪念光环',0,n===6?.0165:.014,0,m=>{
   const rx=n===6?1.856:1.76,rz=n===6?1.265:1.171;
   for(let i=0;i<36;i++){
    let a=i*TAU/36;
    m.panel(rx*cos(a),0,rz*sin(a),.088,.033,.082,amber,lit,0,[0,-a,0])
   }
  });
  jewel.children[0].visible=false;
  const adjust=(o,on)=>{for(let v of o.children)v.visible=on};
  const signs=['蓝','金','红'],tones=[blue,brass,coral];
  let pieces=[],needle,boat,fruit=[],citrus,pots=[],sprays=[],marks=[];
  function lensRing(r,m,x,y,z,c,w=.024){m.hoop(x,y,z,r,w,c,metal,'z',28)}
  function bird(m,x,y,z,sz,k){
   const p=(i,j,l)=>[x+i*sz,y+j*sz,z+l*sz];
   m.bulb(...p(0,0,0),.272*sz,.104*sz,.14*sz,snow,plain);
   m.pipe([p(.143,0,0),p(.26,.041,0),p(.176,.183,0),p(.329,.228,0)],.043*sz,snow,plain,5,8);
   m.bulb(...p(.34,.231,0),.083*sz,.062*sz,.066*sz,snow,plain);
   m.face(p(.391,.25,0),p(.609,.223,0),p(.393,.207,0),p(.397,.224,.037),brass,metal);
   for(let e of both){
    m.face(p(.134,0,0),p(.121,.36*k,e*.44),p(-.201,.337*k,e*.427),p(-.162,.018,0),snow,plain);
    for(let j=0;j<6;j++){
     let h=.144-.068*j;
     m.face(p(h,.364*k,.427*e),p(h-.084,.322*k,.426*e),p(h-.251,.243*k,e*(.74-.02*j)),p(h-.127,.264*k,e*(.771-.02*j)),ivoryPath,plain)
    }
   }
  }
  if(n===1){
   // Armillary dial with three engraved orbital hoops.
   for(let i=0;i<3;i++){
    const r=.48+i*.309;
    let o=unit('黄铜星轨',0,1.337,0,m=>{
     lensRing(r,m,0,0,0,brass,.031);
     for(let j=0;j<12;j++){
      let a=j*TAU/12;
      m.panel(sin(a)*r,cos(a)*r,0,.026,.094,.025,sand,metal,0,[0,0,-a])
     }
     m.bulb(0,r,.012,.092,.092,.092,tones[i],plain)
    });o.rotation.z=(i+1)*PI/2;pieces.push(o)
   }
   room.bulb(0,t+1.337,Zt,.221,.221,.221,amber,lit);
   room.pole([0,t,Zt-.155],[0,t+1.33,Zt-.155],.053,brass,metal,8);
   fine.panel(0,t+2.572,Zt,.049,.172,.042,amber,lit);
  }else if(n===2){
   const y=t+1.073,z=Zt-.765;
   for(let i=0;i<5;i++){
    room.pole([0,y,z+i*.012],[0,y,z+.042+i*.012],.924-i*.182,[dark,snow,blue,coral,brass][i],plain,38)
   }
   for(let e of both)room.pole([e*.557,t,z],[e*.332,y,z-.047],.051,wood,oak,8);
   needle=unit('准星',0,1.073,-.607,m=>{
    lensRing(.093,m,0,0,0,snow,.013);
    m.panel(0,0,0,.318,.016,.016,amber,lit);
    m.panel(0,0,0,.016,.318,.016,amber,lit)
   });
   for(let j=0;j<3;j++){
    let o=unit('羽箭',0,.697,1.03,m=>{
     m.pole([0,0,-.29],[0,0,.29],.018,wood,oak,6);
     m.face([0,0,.102],[0,.079,.189],[0,.079,.276],[0,0,.252],coral,plain)
    });adjust(o,false);pieces.push(o)
   }
   room.pipe([[-.893,t+.23,.019],[-.608,t+.285,-.191],[0,t+.207,-.374],[.608,t+.285,-.191],[.893,t+.23,.019]],.038,0x8a6947,oak,8,20);
   room.pole([-.893,t+.23,.019],[.893,t+.23,.019],.006,ivoryPath,plain,4)
  }else if(n===3){
   oval(room,0,t+.037,Zt,1.847,1.194,.043,0x609e96,ripple);
   needle=unit('低飞的白鹭',0,1.219,0,m=>bird(m,0,0,0,1.047,1));
   lensRing(.479,room,0,t+1.27,Zt+.436,brass);
   room.pole([0,t,Zt+.436],[0,t+.795,Zt+.436],.028,brass,metal,6);
   for(let j=0;j<31;j++){
    let a=TAU*j/31;
    if(sin(a)<.27)room.panel(1.49*cos(a),t+.277+.106*cos(j*2.4),Zt+.789*sin(a),.031,.477+.211*cos(j*2.4),.036,0x87a45e,plain,0,[0,0,.23*sin(j)])
   }
  }else if(n===4){
   for(let i=0;i<3;i++)pieces.push(unit('熔彩花瓣',0,1.37,.093*i,m=>{
    for(let j=0;j<6;j++){
     let a=TAU*j/6,r=1.165-.253*i;
     const p=(k,f)=>[sin(a+k)*r*f,cos(a+k)*r*f,0];
     m.face(p(0,.143),p(-.297,.575),p(0,1),p(.297,.575),[coral,brass,jade][i],plain);
     for(let e of both){
      m.pole(p(0,.143),p(e*.297,.575),.014,brass,metal,5);
      m.pole(p(e*.297,.575),p(0,1),.014,brass,metal,5)
     }
    }
   }));
   lensRing(1.244,room,0,t+1.37,Zt-.091,brass,.053);
   room.bulb(0,t+1.37,Zt+.276,.144,.144,.124,amber,lit)
  }else if(n===5){
   room.panel(0,t+.027,Zt,3.227,.056,1.576,0x488f93,ripple);
   for(let e of both)room.panel(e*1.641,t+.054,Zt,.065,.115,1.698,brass,metal);
   boat=unit('袖珍帆船',0,.091,.474,m=>{
    pottery(m,0,0,0,[[.052,0],[.116,.057],[.128,.124],[0,.124]],coral,plain,12,1.61);
    m.pole([0,.109,0],[0,.489,0],.009,brass,metal,5);
    for(let e of both)m.face([0,.171,0],[0,.476,0],[.023*e,.408,0],[.167*e,.187,.076],e>0?snow:amber,plain)
   });
   for(let j=0;j<4;j++)marks.push(unit('赛道浮标',0,.087,0,m=>{
    for(let e of both){
     m.disc(e*.398,.093,0,.049,.187,e<0?coral:jade,plain,9);
     m.disc(e*.398,.185,0,.052,.039,ivoryPath,plain,8)
    }
   }))
  }else if(n===6){
   citrus=PourCraft103.citrus(room.parent,t,Zt,world);
   for(let i=0;i<3;i++)fruit.push(unit('果篮选环',PourCraft103.basketX[i],.028,0,
      m=>m.hoop(0,0,0,.402,.028,amber,lit,'y',40)));
  }else if(n===7){
   oval(room,0,t+.127,Zt,.936,.931,.132,wood,oak);
   const curves=[
    [[.39,0],[.58,.092],[.868,.592],[.845,.659],[.787,.649],[.46,.237],[0,.133]],
    [[.325,0],[.567,.246],[.53,.855],[.328,1.234],[.326,1.378],[.271,1.381],[.29,1.213]],
    [[.334,0],[.577,.248],[.703,.686],[.571,1.065],[.186,1.33],[.196,1.718],[.165,1.728],[.143,1.331]]
   ];
   for(let [k,profile] of curves.entries()){
    const o=unit('旋坯',0,.142,0,m=>{
     pottery(m,0,0,0,profile,snow,plain,32);
     for(let j of [1,2,3])m.hoop(0,profile[j][1],0,profile[j][0],.015,brass,metal,'y',30)
    });
    let body=o.children[0];body.material=body.material.clone();pots.push(o)
   }
  }else{
   oval(room,0,t+.107,Zt,1.856,1.181,.109,0x589588,ripple);
   for(let i=0;i<3;i++){
    let u=.994*(i-1);
    room.disc(u,t+.14,Zt,.316,.146,tones[i],plain,18);
    sprays.push(unit('光泉',u,.186,0,m=>{
     for(let k=0;k<6;k++){
      let a=TAU*k/6;
      m.pipe([[0,0,0],[.093*cos(a),.765,.093*sin(a)],[.21*cos(a),1,.21*sin(a)],[.325*cos(a),.064,.325*sin(a)]],.023,[0x6acbff,amber,0xff997b][i],lit,5,12)
     }
    }))
   }
  }
  function prime(){
   if(n===5)marks.forEach((o,i)=>{adjust(o,true);o.position.x=[-.502,.328,-.233,.721][i];o.position.z=Zt+.138-i*.278});
   if(n===2)pieces.forEach(o=>adjust(o,false));
   if(n===6){fruit.forEach((o,i)=>adjust(o,i===0));citrus.clear()}
   if(n===7)pots.forEach((o,i)=>{adjust(o,i===2);o.children[0].material.color.set(hue)});
   if(n===8)sprays.forEach((o,i)=>o.scale.y=.43+.38*(i%2));
  }
  prime();
  const mod=(a,l)=>(a+l)%l;
  function launch(){
   let round=0,sel=0,score=0,mode=0,phase=0,running=false,cycle=0,next=.9;
   let seq=[],aim=0,time=0,shown='',fired=-1;
   const buttons=[],tap=(k,label,fn)=>buttons.push([k,label,()=>{if(!a.done)fn()}]);
   const eye=n===5?[0,t+2.675,.352]:[.078,t+(n===6?1.839:1.611),n===2?2.046:2.58];
   const target=[0,t+([1.31,1.044,1.164,1.295,.039,.214,.836,.668][index]),Zt];
   const a={kind:'cay10',title:name+' · '+play,buttons,done:false,
    lens(){let p=world(...eye),d=world(...target).sub(p);Trips.camera(p.x,p.y,p.z,Math.atan2(d.x,-d.z)+this.pan,Math.atan2(d.y,hypot(d.x,d.z))+this.tilt,n===5?52:54)},
    enter(){prime();reset();refresh()},
    tick(dt){if(!a.done){update(dt);refresh()}if(n===6)citrus.update(dt)},
    free(){if(!a.done)prime();else if(n===6)citrus.settle();if(n===2)adjust(needle,true)}
   };
   function finish(msg){
    a.done=true;s.completed=true;chime();
    const memory=s.found===3;
    adjust(jewel,memory);
    Trips.status(msg,memory?'三枚贝印已齐 · 纪念环已亮':'沿步道收集贝印　'+s.found+' / 3',1);
    Trips.panel([['Space','再玩一次',()=>{a.t=0;a.done=false;prime();reset();Trips.panel(buttons);refresh()}],['KeyF','留影',()=>Trips.snapshot(name+' · '+story)],['KeyE','离开',()=>Trips.leave()]])
   }
   const recipe=['香橙','青柠','蜜柚'],glaze=['天青','蜜黄','胭脂'],shape=['浅钵','茶罐','长颈瓶'];
   function reset(){
    round=score=sel=cycle=mode=phase=time=aim=0;next=.9;running=false;shown='';fired=-1;
    seq=[1,2,0,2,1].map(v=>mod(v+Math.floor(state.time)%3,3));
    if(n===1)pieces.forEach((o,i)=>o.rotation.z=(i+1)*PI/2);
    if(n===2){adjust(needle,true);pieces.forEach(o=>adjust(o,false))}
    if(n===4)pieces.forEach((o,i)=>o.rotation.z=[.52,.13,.67][i]);
    if(n===5){boat.position.set(0,t+.091,Zt+.539);cycle=0}
    if(n===7)sel=2;
    update(0)
   }
   function update(dt){
    time+=dt;
    if(n===2){
     if(fired>=0){
      const o=pieces[round],p=min(1,(time-fired)*2.93);
      o.position.set(lerp(.24,aim,p),t+lerp(.824,1.073,p)+.128*sin(p*PI),Zt+lerp(1.072,-.354,p));
      if(p>=1){
       score+=max(1,5-Math.floor(abs(aim)/.183));round++;fired=-1;adjust(needle,true);
       if(round===3){adjust(needle,false);finish('三箭合计 '+score+' / 15 环')}
      }
     }else needle.position.x=.878*sin(time*(1.814+.356*round)+.932)
    }else if(n===3){
     needle.position.x=1.893*sin(1.594*time+1.442);needle.position.y=t+1.263+.193*sin(time*3);
     needle.rotation.y=cos(1.594*time+1.442)>0?0:PI
    }else if(n===5&&running){
     boat.position.x+=(sel*.426-boat.position.x)*min(1,dt*8);
     cycle+=dt*.649;
     marks.forEach((o,i)=>{o.position.z=Zt+1.244*(cycle-i)-.689;adjust(o,abs(o.position.z-Zt)<.796)});
     if(cycle>=round+.932){
      if(abs(boat.position.x-marks[round].position.x)<.347)score++;
      if(++round===4){prime();marks.forEach(o=>adjust(o,true));finish('穿过 '+score+' / 4 道浮标门')}
     }
    }else if(n===6){
     fruit.forEach((o,i)=>adjust(o,i===sel));citrus.select(sel);
    }else if(n===7){
     pots.forEach((o,i)=>{adjust(o,i===sel);o.rotation.y=time*1.78;o.children[0].material.color.set(mode?[0x689b92,0xe3ac57,0xbb6655][phase]:0xd4b599)})
    }else if(n===8){
     if(!mode&&time>=3.72){mode=1;shown='依次选中，确认四次'}
     let pulse=Math.floor(time/.912);
     sprays.forEach((o,i)=>o.scale.y=mode?(sel===i?.789:.213):(pulse<4&&seq[pulse]===i&&time% .912<.72?1.813:.173))
    }
   }
   function refresh(){
    if(a.done)return;
    const say=(label,guide,u)=>Trips.status(label,guide,u);
    if(n===1)say('星环 '+(round+1)+' / 3','把当前星珠转到正上方金针处 · 从内圈到外圈',round/3);
    if(n===2)say('命中 '+score+' 环　·　余 '+(3-round)+' 箭',fired>=0?'羽箭飞行中':'等待准星掠过金色靶心再松弦',round/3);
    if(n===3)say('已捕捉 '+score+' / 3',shown||'白鹭穿过铜圈时按快门',score/3);
    if(n===4)say('第 '+(round+1)+' 层　·　'+['绯红','琥珀','松石'][round],'转动花瓣后逐层封合，拼出自己的珊瑚花。',round/3);
    if(n===5)say('通过 '+score+' / '+round+' 门',running?'左右调舵，让船头穿过红绿浮标之间。':'起航后用 A 和 D 调整船道。',round/4);
    if(n===6)say('果篮 · '+recipe[sel],(shown||'依次加入')+'　'+seq.slice(0,3).map(i=>recipe[i]).join(' → '),round/3);
    if(n===7)say(shape[sel]+'　·　'+(mode?glaze[phase]:'素坯'),mode?'选釉，确认后出窑。':'选择器形，确认后上釉。',mode*.5);
    if(n===8)say(mode?'已复现 '+round+' / 4　·　'+signs[sel]+'泉':'记住四次喷水的颜色',mode?shown:'从左至右为蓝、金、红，等演示完成。',round/4)
   }
   if(n===1||n===4){
    const turn=k=>{pieces[round].rotation.z+=k*PI/(n===1?4:18);tone(513,.072,.032)};
    tap('KeyA','左转',()=>turn(1));tap('KeyD','右转',()=>turn(-1));
    tap('Space',n===1?'对齐':'封合',()=>{
     if(n===1&&cos(pieces[round].rotation.z)<.987){toast('星珠还没对上金针。',1.2);return}
     if(++round===3)finish(n===1?'三颗星珠已对齐':'琉璃海花已封合');else tone(664,.121,.04)
    })
   }
   if(n===2)tap('Space','松弦',()=>{if(fired>=0)return;fired=time;aim=needle.position.x;adjust(needle,false);adjust(pieces[round],true);update(0)});
   if(n===3)tap('Space','快门',()=>{
    if(time<next){shown='等下一次掠过';return}
    if(abs(needle.position.x)<.437){score++;next=time+1;shown='入镜了！等它折返。';tone(772,.111,.048);if(score===3)finish('三次掠水都捕捉到了')}
    else shown='再等一等，白鹭尚未入圈。'
   });
   if(n===5){
    tap('KeyA','左舵',()=>sel=max(-2,sel-1));tap('KeyD','右舵',()=>sel=min(2,sel+1));tap('Space','起航',()=>running=true)
   }
   if(n>=6){
    const choose=k=>{if(n===8&&!mode)return;if(n===7&&mode)phase=mod(phase+k,3);else sel=mod(sel+k,3);update(0);refresh()};
    tap('KeyA','上一项',()=>choose(-1));tap('KeyD','下一项',()=>choose(1));
    tap('Space',n===6?'榨汁':n===7?'定型 / 出窑':'确认',()=>{
     if(n===7){if(mode)finish(glaze[phase]+' · '+shape[sel]+' 已出窑');else mode=1;update(0);return}
     if(n===8&&!mode)return;
     if(seq[round]!==sel){
      if(n===6)shown='按配方再试';
      else{round=mode=time=0;shown='再看一遍'}return
     }
     if(n===6){shown='';citrus.add(sel)}
     tone(470+round*80,.147,.05);round++;
     if(round===(n===8?4:3)){if(n===8)sprays.forEach(o=>o.scale.y=1.632);finish(n===8?'四拍全中 · 喷泉齐放':'三层鲜榨果饮完成')}
    })
   }
   tap('KeyE','离开',()=>Trips.leave());Trips.begin(a)
  }
  // Dock sign is off the fairway. The timed route can be tried directly,
  // and is independent of the three optional collectables.
  const signZ=min(shore+.461,L-7.12);
  street.panel(1.932,2.998,signZ,.101,2.641,.101,dark,metal);
  street.panel(1.932,4.149,signZ,2.13,.604,.126,brass,metal);
  wall(1.932,signZ,.119,.119,1.689,4.454,'post');
  wall(1.932,signZ,2.13,.126,3.847,4.451,'ceiling');
  R8.plaque(zone,1.932,4.149,signZ+.071,name,'主馆直行    /    金环计时跑',2.082,0,{bg:'#244644',rim:'#dbbd8a',ink:'#fff5da'});
  // Outdoor landmarks occupy clearings along the ring, never the trail.
  const clearings=[],animate=[];
  const random=i=>hash(n*179+19,i+781);
  function clearing(j,r){
   let [u,v]=path[j],best=-1,p=null;
   for(let k=0;k<32;k++){
    let a=k*PI/16,x=u+cos(a)*(r+4.06),z=v+sin(a)*(r+4.06);
    let margin=min(...lines.map(([a,b])=>dist(x,z,a,b)-r-1.556),
     ...stops.map(([a,b])=>hypot(x-a,z-b)-r-1.2),hypot(x,z)-r-11.3,hypot(x-cx,z-cz)-4.53-r,
     ...clearings.map(([a,b,s])=>hypot(x-a,z-b)-r-s-2.411),-rim(x,z)-10-r);
    if(margin>best){p=[x,z,r];best=margin}
   }
   if(best<0)return null;
   clearings.push(p);return p
  }
  function folly(j,k,r){
   let p=clearing(j,r);if(!p)return;
   const [x,z]=p,y=H;
   const m=layer('林间景物',x,z,571),q=layer('近岸景物',x,z,132,false);
   if(n===1){
    // Stargazer's second, larger astrolabe.
    m.disc(x,y+.299,z,1.378,.594,sand,stone,20);
    m.pole([x,y+.32,z],[x,y+5.373,z],.113,brass,metal,9);
    const o=moving('天球仪',x,y+4.48,z,a=>{
     for(let e=0;e<4;e++){
      let g=new T.TorusGeometry(2.632-e*.373,.068,5,36);
      a.primitive(g,0,0,0,1,1,1,e%2?brass:ivoryPath,metal,[e*.692,e*.496,0]);g.dispose()
     }
     a.bulb(0,0,0,.463,.463,.463,amber,lit)
    },544);
    animate.push(t=>o.rotation.y=t*.084);wall(x,z,2.623,2.623,H,8.95,'post');glow(x,y+4.48,z,.78)
   }else if(n===2){
    const h=12+k*1.92;
    pottery(m,x,H,z,[[1.984,0],[1.94,.467],[.717,h-.987],[.701,h],[0,h]],snow,stone,16);
    for(let i=0;i<4;i++)m.disc(x,H+.961+i*2.406,z,1.963-i*.227,.122,hue,metal,12);
    const rotor=moving('风翼',x,H+h-.526,z+1.082,b=>{
     for(let i=0;i<4;i++){
      let a=PI*i/2;
      let p=(u,v)=>[u*cos(a)+v*sin(a),v*cos(a)-u*sin(a),0];
      b.pole(p(0,0),p(0,6.626),.089,wood,oak,6);
      b.face(p(0,1.321),p(0,6.582),p(1.085,6.243),p(.642,2.085),snow,wool)
     }
     b.bulb(0,0,0,.325,.325,.317,brass,metal)
    },883);
    m.pole([x,H+h-.526,z],[x,H+h-.526,z+1.09],.314,dark,metal,10);
    animate.push(t=>rotor.rotation.z=t*(.311+.071*k));wall(x,z,3.529,3.529,H,H+h+.174,'post');
    wall(x,z+1.082,13.233,.218,H+h-7.2,H+h+6.2,'roof')
   }else if(n===3||n===8){
    oval(m,x,H+.277,z,r,r*.752,.29,ivoryPath,stone,28);
    oval(m,x,H+.296,z,r-.187,r*.752-.176,.031,0x398c8e,ripple,29);
    for(let h=0;h<31;h++){
     let a=h*TAU/31;
     if(n===3){
      let y=.299+random(h)*.953,u=x+(r-.317)*cos(a),v=z+(r*.752-.302)*sin(a);
      for(let i=0;i<4;i++)q.panel(u+.117*sin(i*3.34),H+.26+y*.5,v+.137*cos(i*3.34),.032,y,.059,0x75924a,plain,0,[.12*sin(i),0,.159*cos(i)])
     }else{
      q.disc(x+(r-.169)*cos(a),H+.304,z+(r*.752-.116)*sin(a),.062,.053,amber,lit,7)
     }
    }
    floor(x,z,1.637*r,1.15*r,H+.296,.289);
    if(n===3){
     for(let i=0;i<3;i++)bird(q,x+1.376*(i-1),H+.822+i*.468,z+.366*cos(i*4),1.39,i%2?1:-.316);
     const egret=moving('掠水',x,H+4.1,z,b=>bird(b,0,0,0,1.522,.74),184);
     animate.push(t=>{let a=t*.38+k;egret.position.set(x+4.931*sin(a),H+4.08+.536*cos(2*a),z+4.28*cos(a));egret.rotation.y=a})
    }else{
     for(let i=0;i<4;i++){
      const o=moving('雾泉',x+(i-1.5)*1.119,H+.237,z,b=>{
       for(let j=0;j<4;j++){
        let a=j*PI/2;
        b.pipe([[0,0,0],[0,.942,0],[.21*cos(a),1.13,.21*sin(a)],[.423*cos(a),.08,.423*sin(a)]],.027,0xa5ece5,lit,5,9)
       }
      },178);
      animate.push(t=>o.scale.y=1.99+1.23*sin(1.433*t+i*1.62))
     }
    }
   }else if(n===4){
    for(let i=0;i<8;i++){
     let a=i*PI/4,h=4.951+1.821*sin(4.205*i);
     const p=(s,v)=>[x+s*cos(a),H+v,z+s*sin(a)];
     let c=[coral,0xf8b484,0xe1d396,0xb96961][i%4];
     m.pipe([p(.25,.034),p(1.76,h*.311),p(2.131,h*.71),p(2.596,h)],.154,c,plain,7,9);
     q.pipe([p(2,h*.561),p(2.944,h*.786),p(3.124,h*.969)],.092,c,plain,6,7);
     q.bulb(...p(2.596,h),.176,.176,.176,amber,lit)
    }
    wall(x,z,4.415,4.415,H,H+6.781,'sculpture')
   }else if(n===5){
    m.disc(x,H+.226,z,2.876,.402,sand,stone,24);
    m.pole([x,H,z],[x,H+9.111,z],.091,brass,metal,7);
    for(let e of both){
     for(let j=0;j<8;j++){
      const p=(t,u)=>[x+e*(.161+2.743*u*(1-t)),H+1.409+t*(e===1?7.441:5.751),z+sin(u*PI)*.638*(1-t)];
      m.face(p(0,j/8),p(0,(j+1)/8),p(.985,(j+1)/8),p(.985,j/8),e>0?snow:hue,wool)
     }
    }
    wall(x,z,5.275,1.357,H,H+9.119,'mast');floor(x,z,4.38,3.84,H+.427,.45)
   }else if(n===6){
    for(let e of both)for(let side of both){
     let u=x+e*2.363,v=z+side*2.389;
     m.pole([u,H,v],[u,H+3.924,v],.143,wood,oak,8);
     wall(u,v,.315,.315,H,H+4,'post');
     for(let j=0;j<6;j++){
      const a=j*2.4;
      q.pipe([[u,H+2.48,v],[u+.884*sin(a),H+3.655,v+.844*cos(a)],[u+1.51*sin(a),H+4.193,v+1.491*cos(a)]],.051,wood,oak,5,5);
      const D=pose(...xyz(u+sin(a)*1.21,H+3.854,v+cos(a)*1.21),1.585,1.168,1.61,a);
      send(archipelagoPlants.shrubs[j%2],archipelagoPlants.shrub,D,color(0xc1e788),0,103);
      for(let i=0;i<4;i++)q.disc(u+1.371*sin(a)+.394*sin(i*2.4),H+3.712-.461*random(i+j),v+1.301*cos(a)+.381*cos(i*2.4),.117,.189,i%3?0xf9b439:0xe49032,plain,8)
     }
    }
    for(let j=-5;j<=5;j++)m.panel(x+j*.544,H+3.881,z,.157,.142,5.806,wood,oak);
    wall(x,z,5.874,5.821,H+3.779,H+4.24,'roof')
   }else{
    pottery(m,x,H,z,[[2.866,0],[2.943,1.241],[2.79,2.895],[1.883,4.453],[.786,4.897],[.672,6.221],[.54,6.216],[.497,5.356]],hue,stone,28);
    for(let j=0;j<12;j++)q.hoop(x,H+.178+j*.208,z,2.912-.009*abs(6-j),.023,0x9c6655,oak,'y',23);
    // The firebox sits on a stone cheek, with a real iron grate and
    // a ring of wedge-shaped kiln bricks around the loading throat.
    const base=H+.296,gate=z+2.953;
    m.panel(x,base+.43,gate,1.388,.929,.18,smoke,metal);
    m.pole([x,base+.853,gate-.128],[x,base+.853,gate+.091],.693,smoke,metal,28);
    m.panel(x,base+.446,gate+.097,1.163,.846,.018,0xc14d28,metal);
    m.pole([x,base+.852,gate+.091],[x,base+.852,gate+.111],.573,0xbc5733,metal,28);
    for(let j=0;j<13;j++){
       let a=j*PI/13,b=(j+.925)*PI/13;
       const P=(v,r,d)=>[x+r*cos(v),base+.818+r*sin(v),gate+d];
       const C=j%3?0xa65339:0xbe7451;
       m.face(P(a,.614,.184),P(b,.614,.184),P(b,.877,.184),P(a,.877,.184),C,stone);
       m.face(P(a,.877,.184),P(b,.877,.184),P(b,.877,-.405),P(a,.877,-.405),C,stone);
       m.face(P(a,.614,.184),P(b,.614,.184),P(b,.614,.051),P(a,.614,.051),ash,stone)
    }
    for(let d of both)for(let j=0;j<5;j++)m.panel(x+.758*d,base+.085+j*.159,gate-.107,.259,.153,.578,j%2?hue:clay,stone);
    for(let j=-4;j<=4;j++){
       const u=x+j*.126;
       q.pole([u,base,gate+.138],[u,base+.849+sqrt(.3721-(j*.126)**2),gate+.138],.024,slate,metal,7);
       const h=.321+.371*random(j+k*17);
       q.face([u-.097,base+.125,gate+.119],[u+.081,base+.094,gate+.119],[u+.041,base+h*.661,gate+.119],[u-.078,base+h,gate+.119],j%2?amber:0xff8e54,lit)
    }
    for(let a of [.147,.803])q.panel(x,base+a,gate+.149,1.366,.057,.029,smoke,metal);
    m.panel(x,H+.16,gate-.065,1.964,.318,.772,slate,stone);
    wall(x,gate-.079,1.968,.669,H,H+2.022,'kiln');
    wall(x,z,5.461,5.461,H,H+6.28,'kiln');glow(x,H+1.33,z+3,.69)
   }
   m.end();q.end()
  }
  for(let j=0;j<3;j++)folly(badges[j],j,n===1?2:n===2?7.1:n===3||n===8?4.271:4);
  s.clearings=clearings;
  // Pearl walk: physically cross three markers in order and return to the
  // start. No per-player persistence, server RPC or new transport mode.
  const gateX=-2.902,gateZ=12.691;
  s.runStart=pt(gateX+.873,gateZ,H);
  street.disc(gateX,H+.541,gateZ,.244,1.077,sand,stone,12);
  street.hoop(gateX,H+1.451,gateZ,.427,.049,brass,metal,'z',22);
  street.disc(gateX,H+1.454,gateZ,.11,.16,amber,lit,9);
  wall(gateX,gateZ,.488,.488,H,H+1.944,'post');
  let attempt=null;
  function nextGate(){
   const target=attempt.i<3?pt(...path[badges[attempt.i]]):s.runStart;
   ring.position.set(C*(target.x-X)-S*(target.z-Z),H+.136,S*(target.x-X)+C*(target.z-Z))
  }
  const ring=moving('下一站',0,H+.146,0,m=>{
   m.hoop(0,.021,0,1.683,.061,amber,lit,'y',30);
   for(let e of both)m.pole([1.612*e,.021,0],[1.612*e,2.528,0],.039,amber,lit,6)
  },253);
  adjust(ring,false);
  function stop(){attempt=null;adjust(ring,false)}
  s.race=use(gateX+.783,gateZ,H,()=>attempt?'结束计时':'贝径计时跑'+(s.best?' · '+s.best.toFixed(1)+' 秒':''),()=>{
   if(attempt){stop();toast('计时已结束。');return}
   attempt={i:0,t:0,warp:state.warp};adjust(ring,true);nextGate();chime();toast('徒步依次穿过三道金环，再跑回起点。',3)
  },2.144);
  game.tick(s.advance=(time,dt)=>{
   if(animate.length&&abs(P.x-X)<510&&abs(P.z-Z)<510)for(let f of animate)f(time);
   if(!attempt)return;
   if(state.travel||state.boat||Trips.active||state.ride||state.warp!==attempt.warp||hypot(P.x-X,P.z-Z)>186){stop();return}
   attempt.t+=dt;
   const tx=attempt.i<3?pt(...path[badges[attempt.i]]):s.runStart;
   if(hypot(P.x-tx.x,P.z-tx.z)>1.79||abs(P.y-H)>.91)return;
   if(attempt.i===3){
    s.best=min(s.best||Infinity,attempt.t);toast(name+' · 一圈 '+attempt.t.toFixed(1)+' 秒　最佳 '+s.best.toFixed(1)+' 秒',4);chime();stop()
   }else{attempt.i++;nextGate();tone(625,.119,.051);toast(attempt.i+' / 3　'+(attempt.i===3?'回起点':'寻找下一道金环'),1.76)}
  });
  // Use only this island's polygon. A nearby mainland/cay can be closer
  // than the end of a long sand spit, so coast() alone is insufficient.
  const loop=Province.rings[n+2],xs=loop.map(p=>p[0]),zs=loop.map(p=>p[1]);
  const minX=min(...xs),maxX=max(...xs),minZ=min(...zs),maxZ=max(...zs),woodland=[];
  let seqIndex=0;const rand=(a,b)=>lerp(a,b,hash(n+2049,++seqIndex));
  const limit=[24,94,39,62,49,83,53,61][index];
  for(let i=0;i<limit*29&&woodland.length<limit;i++){
   let x=rand(minX,maxX),z=rand(minZ,maxZ);
   if(n===3&&z>-200||!inside(loop,x,z)||coast(x,z)>-4.22)continue;
   let u=(x-X)*C-(z-Z)*S,v=(z-Z)*C+(x-X)*S,h=rand(4.671,10.13);
   if(hypot(u,v)<14.571||hypot(u-cx,v-cz)<7.234||
    stops.some(([a,b])=>hypot(a-u,b-v)<4.106)||
    lines.some(([a,b])=>dist(u,v,a,b)<4.55)||
    clearings.some(([a,b,r])=>hypot(a-u,b-v)<r+3.416)||
    woodland.some(([a,b])=>hypot(a-u,b-v)<5.781))continue;
   const y=groundY(x,z),a=rand(0,TAU),k=Math.floor(rand(0,4));
   woodland.push([u,v]);s.trees++;
   if(coast(x,z)>-17&&n>2&&n!==6&&rand(0,1)<.62){
    const crown=palms[k].userData.trunk,tr=pose(x,y-.046*h,z,h,h,h,a);
    const shade=color(0xe0edd4,rand(.79,1.087));
    send(pinnate[k],archipelagoPlants.solidLeaf,tr,shade,0,26,true);
    send(palms[k],leaf,tr,shade,26,212,true);
    let rootPos=new V(x,y,z);
    for(let i=1;i<=4;i++){
     let f=i/4,o=new V(crown.lean*f*f,crown.h*f,crown.sw*sin(PI*f)).applyMatrix4(tr);
     block((rootPos.x+o.x)/2,(rootPos.z+o.z)/2,.038*h+abs(o.x-rootPos.x),.038*h+abs(o.z-rootPos.z),0,rootPos.y-.1,o.y+.06,'trunk');
     rootPos=o
    }
    canopyAt(rootPos.x,rootPos.z,h*.36,rootPos.y-h*.183,rootPos.y+.247*h);
    send(Canopy10.proxy,Canopy10.skyline[k],pose(x,y,z,.711*h,h,.719*h,a),shade,212,1118)
   }else{
    Canopy10.plant(send,pose,x,y-.043,z,h,.328*h,rand(.81,1.16),a,color(0xd6e5c5,.976),color(0xe7d6b7,.89),k,31,131,1128);
    block(x,z,h*.06,h*.06,0,y-.023,y+h*.773,'trunk');canopyAt(x,z,h*.385,y+.483*h,y+h*1.16)
   }
   for(let j=0;j<4;j++){
    let u=x+rand(-1.497,1.497),v=z+rand(-1.497,1.497),w=rand(.489,1.185);
    send(archipelagoPlants.shrubs[(j+n)%6],archipelagoPlants.shrub,pose(u,groundY(u,v)-.057,v,w,w*.814,w,a+j),color(0xe5ebc8,.87),0,79)
   }
  }
  for(let m of [main,detail,room,fine,strip,street,alcove])m.end()
 }
 specs.forEach(create);forest();
 return {sites,byIndex,root}
})();
