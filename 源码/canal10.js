// 晴川 · The navigable reach, lake gardens and the street crossing are one
// survey. The same metres describe the shoreline, paving and walkable deck.
const Canal10=(()=>{
 'use strict';
 const {model,group,phong,hash,ipe,oak,wool,brushed,plain,shadedGlass,lerp,visibility}=R8;
 const saved=frame.clone(),root=group('晴川 · 城水与三园');
 setFrame();
 const {axis,lakes}=Province.rings.canal10;
 const ground=1.622,road=1.704,walk=1.744,quay=1.716;
 const chalk=0xe4e9e7,frost=0xc7d5d6,mist=0xa4b9c1,white=0xf5f1e6,
       zinc=0x798d98,gun=0x405765,blue=0x326481,navy=0x183f5b,
       copper=0xb99565,amber=0xffdd9a,bark=0x91775c,lake=0x4c877c,red=0xc65c43;
 const stone=R8.finish('晴川 · 水洗石',islandTextures.stone,[.38,.38,.38],3.72,.063,33,0x2b302e,.95);
 const steel=phong('晴川 · 喷砂铝',0xffffff,67,0x667580,{vertexColors:true});
 const roadbed=R8.asphalt;
 const lum=phong('晴川 · 栏杆暖光',0xffffff,37,0xffedc5,{vertexColors:true,emissive:0xffdda3});
 // Separate dimmers for the silvery tower and the pools of reflected light
 // on the ribs. The lenses follow the same clock as the town lights.
 const porcelain=0xfff6e4,teal=0x205664,shadowBlue=0x244451,bronze=0xc79b60;
 const sailLight=phong('银帆 · 冰蓝槽灯',0xffffff,46,0x79979e,{vertexColors:true,emissive:0x90ebff});
 const litRib=phong('月弧 · 暖白氟碳漆',0xffffff,58,0x6c7b83,{vertexColors:true,emissive:0xffdbad});
 const litSpar=phong('银帆 · 塔身掠光',0xffffff,54,0x7c8695,{vertexColors:true,emissive:0xa9dcff});
 const lowE=phong('晴川 · 湖蓝夹胶',0xffffff,100,0x9eabb7,{vertexColors:true,transparent:true,opacity:.339,depthWrite:false});
 const lowProgram=lowE.onBeforeCompile;
 lowE.customProgramCacheKey=()=>'canal-screen-10';
 lowE.onBeforeCompile=function(s,...rest){
   lowProgram.call(this,s,...rest);
   s.uniforms.riverDusk=nightMix;
   s.fragmentShader='uniform float riverDusk;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 dir10=normalize(vViewPosition);
    vec3 env10=inverseTransformDirection(reflect(-dir10,normal),viewMatrix);
    float edge10=pow(1.-abs(dot(normal,dir10)),3.0);
    vec3 horizon10=mix(vec3(.054,.122,.136),vec3(.33,.5,.624),smoothstep(-.079,.193,env10.y));
    outgoingLight=mix(outgoingLight,horizon10*(1.-.69*riverDusk),.44+.31*edge10);
    diffuseColor.a+=.23*edge10;
    #include <opaque_fragment>`)
 };
 const greenery=landscapeGroup('晴川 · 林荫与水草');
 const S=[-1,1],routes=[],branches=[],strolls=[],gates=[],stops=[],places=[],rocks=[],trees=[],spots10=[],seats=[];
 const geoCells=new Map(),sphere=new T.Sphere(),setups=[];
 let seed=84039;
 const rand=(a=0,b=1)=>a+(b-a)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const toward=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
 const length=(a,b)=>hypot(b[0]-a[0],b[1]-a[1]);
 const mix2=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
 const xyz=(p,y)=>[p[0],y,p[1]];
 const ofs=(p,yaw,u,v=0)=>[p[0]+u*cos(yaw)+v*sin(yaw),p[1]-u*sin(yaw)+v*cos(yaw)];
 const at=(x,z,h=walk)=>({x,y:h,z});
 // Permanent distant silhouettes and compact neighbourhood detail. A cell
 // is smaller than a city block. No subsequent mesh builds on approach.
 function cell(x,z,near=0){
   const u=Math.floor((x-845)/84),v=Math.floor((z+430)/84),i=u*1024+v*8+near;
   if(!geoCells.has(i)){
     const obj=group(['桥梁与道路','檐廊与街树','栏栅与花器'][near],root);
     visibility(obj,887+84*u,5,-388+84*v,[935,278,116][near]);
     geoCells.set(i,model(obj,near!==2))
   }
   return geoCells.get(i)
 }
 function label(x,y,z,title,en,width,a=0,small=false){
   return R8.plaque(cell(x,z,small?2:1).parent,x,y,z,title,en,width,a,{bg:'#214357',ink:'#fcfaf3',rim:'#c2cfc7'})
 }
 function touch(x,y,z,d,title,fn,priority=.378){
   const a=R8.action(x,y,z,d,title,fn,()=>abs(P.y-y)<.674,priority);
   spots10.push(a);return a
 }
 function mark(id,title,p,yaw,pitch,note,fn){
   const {x,y,z}=p;
   Trips.point(id,title,x,y,z,yaw,pitch,note,3.88);
   if(fn)Trips.shortcuts[id]=fn;
   places.push(id)
 }
 function glow(x,y,z,power=.59,warm=.22){
   Skyline9.lamp(x,y,z,power,warm,1.036);
   recorded.accents.push([x,y,z,4.63,power]);gates.push(new V(x,y,z))
 }
 function lightPass(){
   const t=R8.canvasTexture(48,48,p=>{
     const q=p.createRadialGradient(24,24,.36,24,24,24);
     for(const [f,a] of [[0,.923],[.23,.371],[.68,.049],[1,0]])q.addColorStop(f,'rgba(255,224,178,'+a+')');
     p.fillStyle=q;p.fillRect(0,0,48,48)
   },'晴川 · 暖灯');
   const dots=new T.Points(new T.BufferGeometry().setFromPoints(gates),new T.PointsMaterial({
     map:t,blending:T.AdditiveBlending,transparent:true,depthWrite:false,size:1.763
   }));root.add(dots);
   detailCallbacks.push(camera=>{
     const p=camera.position;
     root.visible=p.x>91&&p.x<2084&&p.z> -1238&&p.z<812||p.y>323;
     lum.emissiveIntensity=.076+nightMix.value*1.684;
     sailLight.emissiveIntensity=.054+nightMix.value*1.43;
     litRib.emissiveIntensity=nightMix.value*.319;
     litSpar.emissiveIntensity=nightMix.value*.233;
     dots.visible=nightMix.value>.08;dots.material.opacity=nightMix.value*.846
   })
 }
 function lineBox(m,p,q,w,a,b,c=stone,mat=stone,round=0){
   const dx=q[0]-p[0],dz=q[1]-p[1],d=hypot(dx,dz),theta=Math.atan2(dx,dz);
   m.panel((p[0]+q[0])*.5,(a+b)*.5,(p[1]+q[1])*.5,w,b-a,d+.021,c,mat,round,[0,theta,0])
 }
 function solidLine(p,q,w,low,high,tint,mat,kind='slab',near=0){
   const x=(p[0]+q[0])*.5,z=(p[1]+q[1])*.5;
   lineBox(cell(x,z,near),p,q,w,low,high,tint,mat);
   bodyAt(x,z,w,length(p,q)+.029,low,high,kind,toward(p,q)/rad)
 }
 function block(x,z,w,d,low,high,c=chalk,mat=stone,kind='slab',a=0,near=0){
   cell(x,z,near).panel(x,(low+high)*.5,z,w,high-low,d,c,mat,0,[0,a,0]);
   bodyAt(x,z,w,d,low,high,kind,a/rad)
 }
 function groundStrip(a,b,w=3.1,h=walk,tint=chalk,mat=stone){
   solidLine(a,b,w,min(h-.171,groundY(...a)-.063,groundY(...b)-.063),h,tint,mat)
 }
 function post(p,h,H,r,c=gun,mat=steel,kind='post',near=1){
   cell(...p,near).disc(p[0],h+H*.5,p[1],r,H,c,mat,10);
   bodyAt(p[0],p[1],1.89*r,1.89*r,h,h+H,kind)
 }
 function path(points,w=3.118,h=walk,tint=chalk){
   for(let i=1;i<points.length;i++){
     const a=points[i-1],b=points[i];
     groundStrip(a,b,w,h,tint);
     if(i<points.length-1){
       const p=b;
       block(...p,w*.921,w*.921,h-.237,h+.004,tint)
     }
   }
   return points
 }
 function shade(x,z,w,d,y=walk+.013){
   const m=new T.Matrix4().makeScale(w,1,d).setPosition(x,y,z);
   stains.push(m)
 }
 const stains=[];
 function shadows(){
   const blob=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI*.5),
      new T.MeshBasicMaterial({map:shadowMat.map,opacity:.66,transparent:true,depthWrite:false}),stains.length);
   stains.forEach((a,i)=>blob.setMatrixAt(i,a));blob.computeBoundingSphere();root.add(blob)
 }


 // Broad-phase lookup for the swept deck triangles. Stacked road and
 // waterside walk remain independent surfaces even at the same x,z.
 const decks=new Map();
 function slope(a,b,c){
   const X=b[0]-a[0],Z=b[2]-a[2],U=c[0]-a[0],V=c[2]-a[2],den=X*V-Z*U;
   if(abs(den)<.00001)return;
   const x0=Math.floor(min(a[0],b[0],c[0])/8),x1=Math.floor(max(a[0],b[0],c[0])/8),
         z0=Math.floor(min(a[2],b[2],c[2])/8),z1=Math.floor(max(a[2],b[2],c[2])/8);
   const tr={x:a[0],z:a[2],a:V/den,b:-U/den,c:-Z/den,d:X/den,y:a[1],h:b[1]-a[1],k:c[1]-a[1]};
   for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){
     const key=i*256+j;
     if(!decks.has(key))decks.set(key,[]);
     decks.get(key).push(tr)
   }
 }
 function surface(x,z,ref){
   if(x<855||x>1352||z< -432||z> -44)return null;
   const faces=decks.get(Math.floor(x/8)*256+Math.floor(z/8));
   if(!faces)return null;
   let level=-100;
   for(const t of faces){
     const dx=x-t.x,dz=z-t.z,u=dx*t.a+dz*t.b,v=dx*t.c+dz*t.d;
     if(u<-.0002||v<-.0002||u+v>1.0002)continue;
     const y=t.y+t.h*u+t.k*v;
     if(y<=ref+stepLimit&&y>level)level=y
   }
   return level>-99?level:null
 }
 game.surface(surface);
 function sampleRoad(points,step=2.07){
   const all=[];
   for(let i=1;i<points.length;i++){
     const a=points[i-1],b=points[i],n=Math.ceil(hypot(a[0]-b[0],a[1]-b[1])/step);
     for(let k=0;k<n;k++)all.push([lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n),lerp(a[2],b[2],k/n)])
   }
   all.push(points.at(-1).slice());
   return all
 }
 // Both forks share the same nose station. Form the bellmouth by cutting
 // the inside edge of the slip road against the exact through-deck edge.
 // Visual ribbons and their collision triangles use the same cut.
 function rampSurvey(){
   const point=(x,u)=>new V(x,0,u);
   const path=new T.CurvePath();
   const join=point(1181,39.5);
   path.add(new T.CubicBezierCurve3(point(1124.72,5.544),point(1159,5.544),point(1172,12.8),join));
   path.add(new T.CubicBezierCurve3(join,point(1184.1,48.697),point(1183.8,55.3),point(1190.92,55.3)));
   const pts=path.getSpacedPoints(56);
   let end=0;
   const rows=pts.map((p,i)=>{
     const a=pts[max(0,i-1)],b=pts[min(i+1,pts.length-1)];
     const theta=i&&i<pts.length-1?Math.atan2(b.z-a.z,b.x-a.x):0;
     const trim=(8.706-p.z)/cos(theta);
     if(trim> -3.162)end=i;
     return {x:p.x,u:p.z,c:cos(theta),s:sin(theta),trim:max(-3.162,min(3.162,trim))}
   });
   const a=rows[end],b=rows[end+1],f=a.trim+3.162;
   const t=f/(f-3.162-(8.706-b.u)/b.c),ang=lerp(Math.asin(a.s),Math.asin(b.s),t);
   const endX=lerp(a.x,b.x,t);
   rows.splice(end+1,0,{x:endX,u:8.706+3.162*cos(ang),c:cos(ang),s:sin(ang),trim:-3.162});
   return {start:rows[0].x,nose:endX+3.162*sin(ang),rows,flat:end+1}
 }
 const split=rampSurvey();
 // Only draw tube sides where both ends land inside a ferrule or a gusset.
 const tubes=new Map(),axisY=new V(0,1,0),leg=new V(),rot=new T.Quaternion();
 function tube(m,a,b,r,c,mat=steel,N=6){
   leg.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
   const h=leg.length();if(h<.0001)return;
   if(!tubes.has(N))tubes.set(N,new T.CylinderGeometry(1,1,1,N,1,true));
   rot.setFromUnitVectors(axisY,leg.normalize());
   m.primitive(tubes.get(N),(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,h,r,c,mat,rot)
 }
 function railRun(n,a,b,h,k,foot=false,end=false){
   if(length(a,b)<.002)return;
   const Q=(p,y,v)=>xyz(p,y+v);
   railBody(a,b,.105,min(h,k),max(h,k)+1.237);
   const u=Q(a,h,1.199),v=Q(b,k,1.199);
   tube(n,u,v,foot?.069:.054,foot?0xb58256:bronze,foot?oak:steel,7);
   tube(n,Q(a,h,.085),u,.045,shadowBlue,steel,6);
   tube(n,Q(a,h,.179),Q(b,k,.179),.04,shadowBlue,steel,6);
   n.face(Q(a,h,.193),Q(b,k,.193),Q(b,k,1.137),Q(a,h,1.137),0x92bfc6,lowE);
   if(foot)tube(n,Q(a,h,1.127),Q(b,k,1.127),.024,amber,lum,5);
   else n.disc(a[0],h+.106,a[1],.079,.157,gun,steel,6);
   if(end)n.pole(Q(b,k,.032),Q(b,k,1.237),.057,teal,steel,7)
 }
 function elevated(route){
    const {kind,width:w,walkway}=route,s=kind==='branch',foot=kind==='foot',arch=kind==='arch',main=kind==='cable';
    const points=route.points.slice(),A=w*.5,L=A-walkway;
    const wedge=s?Skins10.create(0,-.178,0,.39):null;
    // Keep the T4 control points byte-for-byte stable. Only the painted
    // mesh is split for the junction, independently of the coach survey.
    if(main){
      const i=points.findIndex(p=>p[0]>split.start);
      points[i]=[split.start,-304,8.762];
      points.splice(points.findIndex(p=>p[0]>split.nose),0,[split.nose,-304,8.762])
    }
    const v=(i,u,h=0)=>{
      const [x,z,y]=points[i];
      if(!s)return [x,y+h,z+u];
      const r=split.rows[i],d=max(u,r.trim);
      return [x-r.s*d,y+h,z+route.side*r.c*d]
    };
    for(let i=0;i<points.length-1;i++){
      const a=points[i],b=points[i+1],x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5;
      const m=cell(x,z),n=cell(x,z,1),y1=a[2],y2=b[2];
      const thickness=foot?.496:s?.568:.791,fork=main&&x>split.start&&x<split.nose;
      const band=(lo,hi,h,co,mat=plain,near=false)=>{
        if(s&&max(lo,hi)<=split.rows[i+1].trim)return;
        const p=v(i,lo,h),q=v(i+1,lo,h),r=v(i+1,hi,h),t=v(i,hi,h);
        (near?n:m).face(p,q,r,t,co,mat)
      };
      const web=(pos,lo,hi,tint,mat)=>m.face(v(i,pos,lo),v(i+1,pos,lo),v(i+1,pos,hi),v(i,pos,hi),tint,mat);
      const p=v(i,-A),q=v(i+1,-A),r=v(i+1,A),t=v(i,A);
      slope(p,q,r);slope(p,r,t);
      // The end of the overlap is horizontal. Its wedge has no projecting
      // rectangular collider beyond the outside guard.
      if(s&&i<split.flat){
        wedge(p,q,r,t)
      }else{
        const lo=min(y1,y2);
        bodyAt(x,z,w-.066,length(a,b)+.041,lo-thickness-.008,lo-.178,'bridge',toward(a,b)/rad)
      }
      m.face(p,q,r,t,foot?0xbcd2cf:0x65757d,foot?stone:roadbed);
      band(-A,A,-thickness,0x9baeb3,stone);
      for(let j of S){
        const edge=j*A,open=fork||s&&j<0&&i<split.flat;
        if(!open){
          web(edge,-thickness,-.078,foot?teal:arch?frost:blue,steel);
          web(edge,-.078,.054,white,stone);
          web(edge+j*.013,-.228,-.166,main?frost:amber,main?sailLight:lum);
          band(j*L,edge,.054,foot?0xd4ae80:chalk,foot?ipe:stone);
          // Do not raise the through lanes used by the coach axle survey.
          {
            const a=v(i,j*L,.054),b=v(i+1,j*L,.054),c=v(i+1,edge,.054),d=v(i,edge,.054);
            slope(a,b,c);slope(a,c,d)
          }
          web(j*L,0,.054,frost,stone);
          if(foot){
            band(j*L,j*(L+.081),.062,copper,steel,true);
            tube(n,v(i,j*(L+.036),.064),v(i,j*(A-.05),.064),.012,gun,steel,4)
          }else{
            band(j*(L-.132),j*(L-.239),.015,white,plain,true);
            band(j*L,j*(L+.104),.064,mist,steel,true)
          }
          const u=v(i,edge-j*.127),d=v(i+1,edge-j*.127);
          railRun(n,[u[0],u[2]],[d[0],d[2]],y1,y2,foot,i===points.length-2);
          if(i%4===1&&!foot)tube(n,v(i,edge,.191),v(i+1,edge,.191),.03,white,main?sailLight:lum,5)
        }else if(fork){
          // Let the approach walk peel out with the ramp, then use a
          // short marked crossing to pick up the through sidewalk.
          const at=x=>lerp(L,A,R8.smooth(split.start,1142.86,x));
          if(a[0]<1142.86){
            m.face(v(i,j*at(a[0]),.054),v(i+1,j*at(b[0]),.054),v(i+1,edge,.054),v(i,edge,.054),chalk,stone);
            m.face(v(i,j*at(a[0])),v(i+1,j*at(b[0])),v(i+1,j*at(b[0]),.054),v(i,j*at(a[0]),.054),mist,stone)
          }
          if(b[0]>1156){
            const inner=x=>lerp(7.375,L,R8.smooth(1156,1161,x));
            const u=v(i,j*inner(a[0]),.054),w=v(i+1,j*inner(b[0]),.054);
            const p=v(i,j*A,.054),q=v(i+1,j*A,.054);
            m.face(u,w,q,p,chalk,stone);slope(u,w,q);slope(u,q,p);
            m.face(v(i,j*inner(a[0])),v(i+1,j*inner(b[0])),w,u,mist,stone)
          }
          if(i%2===0)band(j*(L-.132),j*(L-.239),.016,white,plain,true)
        }
        const g=j*A*.674;
        if(!s||i>=split.flat||j===1&&i>=split.flat*.56){
          web(g,-thickness-.276,-thickness,zinc,steel);
          band(g-.227,g+.227,-thickness-.277,gun,steel);
          if(i%6===0&&!open)tube(n,v(i,g,-thickness-.146),v(i,edge,-thickness+.081),.078,zinc,steel,6)
        }
        if(arch){
          // 3.05 m running lane, flush lagoon-green cycle strip and a
          // separate raised stone walk. The colours continue on land.
          band(3.126*j,4.38*j,.007,0x478f8b,roadbed);
          band(3.049*j,3.144*j,.018,white,plain,true);
          if(i%5===0){
            const k=cell(x,z,2);
            const slot=t=>v(i,j*(4.175+t),.021),out=t=>v(i+1,j*(4.175+t),.021);
            k.face(slot(0),out(0),out(.204),slot(.204),shadowBlue,steel);
            for(let t of [.12,.28,.44,.6,.76,.92]){
              const h=lerp(y1,y2,t);
              k.panel(lerp(a[0],b[0],t),h+.025,z+j*4.276,.034,.031,.197,zinc,steel)
            }
          }
        }
      }
      if(!s&&!foot){
        for(let j of S)band(.061*j,.136*j,.016,0xecc374,plain,true);
        if(main&&i%3===1)for(let j of S)band((L*.5-.076)*j,(L*.5+.076)*j,.018,white,plain,true)
      }
      if(foot){
        band(-1.62,1.62,.008,0x6baba5,roadbed);
        if(i%3===0)band(-.051,.051,.018,white,plain,true)
      }
      if(s&&i>split.flat&&i%3===0)band(-.055,.055,.017,white,plain,true)
    }
    routes.push(route)
 }
 // Matched chamfers on each station give the folded box sections continuous
 // edges. A profile can change both taper and lean between two stations.
 const mix3=(p,q,t)=>[lerp(p[0],q[0],t),lerp(p[1],q[1],t),lerp(p[2],q[2],t)];
 function boxRing(to,w,d,b){
   return [[-w+b,-d],[w-b,-d],[w,-d+b],[w,d-b],[w-b,d],[-w+b,d],[-w,d-b],[-w,-d+b]].map(a=>to(...a))
 }
 function skin(m,a,b,col,mat=steel,edge=mat){
   for(let j=0;j<a.length;j++){
     const k=(j+1)%a.length;
     m.face(a[j],b[j],b[k],a[k],Array.isArray(col)?col[j]:col,j%2?edge:mat)
   }
 }
 function pin(n,x,y,z,r,d,col=bronze){
   n.pole([x,y,z-d*.5],[x,y,z+d*.5],r,col,steel,8)
 }
 function shoe(x,z,y,k=1){
   const n=cell(x,z,1),d=cell(x,z,2);
   n.panel(x,y-.042,z,1.14*k,.084,.956*k,shadowBlue,steel);
   n.disc(x,y-.136,z,.394*k,.122,zinc,steel,10);
   n.disc(x,y-.213,z,.426*k,.052,bronze,steel,10);
   n.panel(x,y-.289,z,1.22*k,.112,1.06*k,teal,steel);
   for(const side of S){
     d.panel(x,y-.133,z+.415*side*k,.966*k,.143,.067,gun,steel);
     for(const j of S)d.disc(x+.514*k*j,y-.214,z+.381*k*side,.048,.143,bronze,steel,6)
   }
 }
 function pier(x,z,w,y,kind='sail'){
   const arch=kind==='arch',foot=kind==='foot',tower=kind==='tower',slip=kind==='slip';
   const m=cell(x,z),n=cell(x,z,1),d=cell(x,z,2);
   const soffit=y-(foot?.773:slip?.845:1.068),cap=soffit-.343,base=groundY(x,z)-.69;
   const e=arch?7.12:foot?3.66:tower?10.14:w*.337;
   const depth=foot?.402:arch?.586:.732,lip=e+(foot?.45:.796),spread=foot?1.44:arch?3.46:tower?5.92:4.46;
   const B=cap-depth;
   const head=(level,h,r)=>boxRing((u,v)=>[x+u,level,z+v],h,r,.167);
   skin(m,head(cap,foot?.791:1.198,lip),head(B,foot?.667:.927,lip-.519),frost,stone);
   m.panel(x,cap-.033,z,foot?1.351:2.066,.071,lip*2-.069,chalk,stone);
   m.panel(x,B+.018,z,foot?1.18:1.723,.057,(lip-.568)*2,mist,stone);
   bodyAt(x,z,foot?1.524:2.288,lip*2,B,cap,'bridge');
   for(let s of S){
     const u=z+s*spread,sz=foot?.509:arch?.687:tower?1.168:.897;
     const bottom=base+.862;
     const section=(h,r,a,k=0)=>boxRing((v,t)=>[x+v,h,u+t+s*k],r,a,min(.24,.344*r));
     skin(m,section(base,sz+.291,sz+.426),section(bottom,sz+.261,sz+.392),0x788e8c,stone);
     skin(m,section(bottom,sz,sz),section(B,sz*.95,sz+.212),chalk,stone);
     bodyAt(x,u,2*sz+.134,2*sz+.343,base,B,'pier');
     const rise=min(B-bottom-.051,foot?.878:arch?1.392:2.05);
     if(rise>.239){
       skin(m,section(B-rise,sz*.889,sz*.729),section(B+.148,sz*.908,sz*.906,e-spread-.456),arch?porcelain:frost,stone);
       n.panel(x,B-rise+.019,u,sz*2+.026,.112,sz*2+.261,teal,steel);
       for(const side of S)tube(n,[x+sz*.91*side,B-rise+.116,u+s*sz*.627],[x+sz*.903*side,B+.107,z+s*(e-.348)],.051,arch?bronze:gun,steel,5);
       for(let i=0;i<3;i++){
         const t=(i+.5)/3;
         bodyAt(x,u+s*(e-spread-.456)*t,sz*1.8,sz*1.44+(e-spread-.456)/3,B-rise+(rise+.1)*i/3,B+.113,'brace')
       }
     }
     shoe(x,z+s*e,soffit,foot?.72:1);
     if(arch||foot||tower)shoe(x,z+s*w*.337,soffit,foot?.66:.856);
     if(!foot){
       const face=x+(x>1084?1:-1)*(sz+.019);
       n.panel(face,bottom+.418,u,.037,.793,.382,teal,steel);
       for(let j=0;j<5;j++)d.panel(face,bottom+.21+j*.101,u,.059,.018,.278,j===4?bronze:mist,steel);
     }
   }
   if(arch||tower){
     // Bearing inspection gallery with a folded heel plate, drain and
     // staggered ladder. The handrail returns into the abutment.
     const sign=x>1084?1:-1,Z=z+spread,X=x+1.57*sign,H=B-.17;
     n.panel(X,H,Z-.676,.853,.125,3.89,gun,steel);
     bodyAt(X,Z-.676,.856,3.89,H-.064,H+.062,'girder');
     for(let j of [-2.53,-1.19,0,1.19]){
       tube(n,[X+.342*sign,H,Z+j],[X+.342*sign,H+.932,Z+j],.029,teal,steel,5);
       tube(n,[X+.31*sign,H,Z+j],[x+.811*sign,H+.448,Z+j],.071,zinc,steel,5)
     }
     for(let h of [.473,.935])tube(n,[X+.342*sign,H+h,Z-2.54],[X+.342*sign,H+h,Z+1.22],.034,bronze,steel,6);
     for(let k of S)tube(n,[X+k*.251,base,Z-2.545],[X+k*.251,H+.899,Z-2.545],.037,zinc,steel,6);
     for(let h=ground+.264;h<H;h+=.322)tube(d,[X-.25,h,Z-2.545],[X+.25,h,Z-2.545],.027,teal,steel,5);
     bodyAt(X,Z-2.545,.58,.103,base,H+.903,'ladder');
     const o=z-spread-.778;
     n.pipe([[x,cap+.161,o-.45],[X,cap+.1,o-.45],[X+.076,cap-.436,o],[X-.19*sign,base+.37,o]],.081,gun,steel,6,10);
     bodyAt(X-.108*sign,o,.284,.232,base,cap,'pipe');
     for(let side of S){
       const a=z+side*lip;
       m.panel(x,cap-.217,a-side*.133,1.648,.226,.339,teal,steel);
       n.panel(x,cap-.249,a+side*.045,1.391,.089,.049,white,tower?sailLight:lum);
       glow(x,cap-.228,a+.109*side,.48,tower?.89:.171)
     }
   }
 }
 // Ground streets. Paint has no side faces. The entire intersection is
 // built between the same four cut lines as the incoming pavements.
 const cycleInk=0x478f8b;
 function strip2(m,p,q,w,y,col,mat=plain){
   const dir=toward(p,q);
   m.face(xyz(ofs(p,dir,-w/2),y),xyz(ofs(q,dir,-w/2),y),xyz(ofs(q,dir,w/2),y),xyz(ofs(p,dir,w/2),y),col,mat)
 }
 function bikeStamp(x,z,a,y,scale=1,banked=false){
   const m=cell(x,z,2),p=(u,v)=>ofs([x,z],a,u*scale,v*scale);
   const mark=(u,v,q,r,d=.055)=>{
      const l=p(u,v),t=p(q,r);
      if(!banked)return strip2(m,l,t,scale*d,y,white);
      const b=toward(l,t),k=scale*d*.5;
      const on=(a,w)=>{
         const point=ofs(a,b,w);
         return xyz(point,(surface(...point,y+.35)??y-.029)+.029)
      };
      m.face(on(l,-k),on(t,-k),on(t,k),on(l,k),white)
   };
   for(let f of [-.413,.413]){
     for(let j=0;j<12;j++){
       const b=j*PI/6,c=b+PI/6;
       mark(.207*cos(b),f+.241*sin(b),.207*cos(c),f+.241*sin(c),.051)
     }
   }
   for(let b of [[0,-.413,.265,-.19],[.265,-.19,-.04,.006],[-.04,.006,0,-.413],[.265,-.19,.26,.223],
                 [.26,.223,0,.413],[.26,.223,-.04,.006],[.294,-.309,.294,-.128],[.26,.223,.35,.201],
                 [.35,.201,.35,.362],[0,.966,0,1.563],[-.218,1.303,0,1.563],[.218,1.303,0,1.563]])mark(...b)
 }
 function boulevard(l,z,u,v,w=14.2,opts={}){
   const {high=road,name='街道',stop=false}=opts,p=[l,z],q=[u,v],a=toward(p,q),len=length(p,q);
   const north=z===v&&z===-382,foot=z===v&&z===-162,main=z===v&&z===-304,ting=l===u&&l===1198;
   const wide=foot?1.108:north?2.561:main?2.37:opts.wide??2.25;
   const A=w*.5,L=A-wide,m=opts.endLink?shoreCell(l):cell(...mix2(p,q,.5));
   const band=(off,width,rise,col,mat=plain,b=0,e=len)=>{
     if(e>b)strip2(m,ofs(p,a,off,b),ofs(p,a,off,e),width,high+rise,col,mat)
   };
   const trim=stop?min(len*.315,3.34):0;
   const bike=north||ting,inside=north?3.126:3.337;
   // Deliberately use exact ends here, including the 0.547 m short slab
   // between the west foot ramp and the east side of Rongyin Road.
   m.panel((l+u)/2,(high+1.472)/2,(z+v)/2,w,high-1.472,len,foot?0xbcd2cf:0x65757d,foot?stone:roadbed,0,[0,a,0]);
   bodyAt((l+u)/2,(z+v)/2,w,len+.012,1.472,high,'slab',a/rad);
   for(let s of S){
     if(!foot&&w>6)band(s*.099,.075,.016,0xecc374,plain,opts.startLink?0:trim,len-(opts.endLink?0:trim));
     if(bike){
       band(s*(inside+L)*.5,L-inside,.007,cycleInk,roadbed);
       band(s*inside,.103,.018,white);
       if(len>14)for(let t=7.18;t<len-4.5;t+=32.4){
         const side=s*(inside+L)*.5;
         bikeStamp(...ofs(p,a,side,t),a+(s>0?PI:0),high+.029);
       }
     }
     if(foot)band(s*L,.081,.063,copper,steel);
     else band(s*(L-.185),.107,.015,white);
     band(s*(A-wide*.5),wide,.054,foot?0xd4ae80:chalk,foot?ipe:stone);
     if(!foot)band(s*(L+.064),.123,.061,mist,stone);
     for(let off of [L,A]){
       const r=ofs(p,a,s*off),t=ofs(q,a,s*off);
       m.face(xyz(r,high),xyz(t,high),xyz(t,high+.054),xyz(r,high+.054),mist,stone)
     }
     if(main)for(let j=trim;j+3.17<len-trim;j+=8.31)band(s*L*.5,.121,.018,white,plain,j,j+3.17)
   }
   if(foot){
     band(0,3.24,.008,0x6baba5,roadbed);
     for(let j=1.5;j+2.41<len;j+=6.2)band(0,.097,.018,white,plain,j,j+2.41);
     for(let j=9.38;j<len-7;j+=33.08)for(let s of S)bikeStamp(...ofs(p,a,.834*s,j),a+(s>0?PI:0),high+.029)
   }
   routes.push({name,kind:'street',points:[[l,z,high],[u,v,high]],width:w})
 }
 function seam(x,z,w,d){
   const m=cell(x,z),n=cell(x,z,1),a=w/2,b=d/2,foot=z===-162,north=z===-382;
   const ramp=d<6.4,west=x===859.74,east=x===1310,ting=x===1198;
   const U=west?.673:2.25,V=ramp?.886:foot?1.108:north?2.561:2.37;
   const arm=s=>s>0?!(east||ramp):!west;
   const y=road+.002;
   block(x,z,w,d,1.474,y,0x65757d,roadbed);
   const bar=(u,v,W,D,r,c,mat=plain,k=n)=>{
     const p=(a,b)=>[x+u+a*W*.5,y+r,z+v+b*D*.5];
     k.face(p(-1,-1),p(-1,1),p(1,1),p(1,-1),c,mat)
   };
   const across=(x0,z0,x1,z1,w)=>{
      const p=[x+x0,z+z0],q=[x+x1,z+z1],t=toward(p,q);
      strip2(m,p,q,w,y+(x0===x1?.015:.011),cycleInk,roadbed);
      for(let s of S)for(let f=.079;f<length(p,q)-.268;f+=1.135){
        strip2(n,ofs(p,t,s*(w*.5-.101),f),ofs(p,t,s*(w*.5-.101),min(f+.491,length(p,q))),.139,y+.028,white)
      }
   };
   if(north){
      for(let j of S)across(west?0:-a,j*3.758,east?0:a,j*3.758,1.263);
      if(west||east){
        // Return riders before the far sidewalk, inside the turning box.
        const p=(i,f)=>{
          const t=i*PI/16;
          return [x+(west?-1:1)*(a-U-.747+f)*sin(t),y+.012,z+(3.758+f)*cos(t)]
        };
        for(let k=0;k<16;k++){
          m.face(p(k,-.631),p(k+1,-.631),p(k+1,.631),p(k,.631),cycleInk,roadbed);
          if(k%2===0)n.face(p(k,.531),p(k+1,.531),p(k+1,.628),p(k,.628),white)
        }
      }
   }
   if(foot){
      across(-a+(west?U:0),0,a-(east?U:0),0,3.24);
      for(let k=-2;k<=2;k++)if(abs(k*2.21)<a-1.4)bar(k*2.21,0,1.186,.092,.028,white)
   }
   for(let i of S){
     if(ting){
       // Offset crossings remain continuous through the two T-junctions.
       // The small corner islands are entirely outside the ridden strip.
       if(!ramp||i<0)across(i*4.079,-b,i*4.079,b,1.464);
       else bar(i*4.079,0,1.464,d,.012,cycleInk,roadbed,m)
     }
     if(!arm(i)){
       bar(i*(a-U*.5),0,U,d,.056,chalk,stone,m);
       bar(i*(a-U+.064),0,.128,d,.063,mist,stone,m);
       continue
     }
     for(let j of S){
       const X=x+i*a,Z=z+j*b,r=min(U,V);
       const ring=(ang,k,h=.055)=>[X-i*k*sin(ang),y+h,Z-j*k*cos(ang)];
       for(let l=0;l<6;l++){
         const f=l*PI/12,g=(l+1)*PI/12,p=ring(f,0),q=ring(f,r),t=ring(g,r);
         m.face(p,q,t,p,chalk,stone);
         m.face(q,t,[t[0],y,t[2]],[q[0],y,q[2]],mist,stone);
         n.face(ring(f,r,.063),ring(g,r,.063),ring(g,r-.138,.063),ring(f,r-.138,.063),mist,stone)
       }
       if(U>r)bar(i*(a-(U+r)/2),j*(b-r*.5),U-r,r,.053,chalk,stone,m);
       if(V>r)bar(i*(a-r*.5),j*(b-(V+r)/2),r,V-r,.053,chalk,stone,m)
     }
     // Sidewalk continuity across the ramp, on the same plane as the
     // flush kerb transitions. Motorists yield before the cycling lane.
     const W=ramp?1.62:1.867,X=i*(a-.015);
     if(foot)continue;
     for(let v=.314;v<b-V-.138;v+=.689)for(let j of S)bar(X,j*v,W,.366,.039,white);
     if(ramp){
       for(let j of S)bar(-a+.113,j*(b-.363),.513,.645,.071,0xe5b150,stone);
       for(let k=0;k<4;k++){
         const at=(u,v)=>[x-a+u,y+.041,z+.329+.526*k+v];
         n.face(at(-1.31,-.181),at(-1.31,.181),at(-1.873,0),at(-1.873,0),white)
       }
     }
   }
   if(!ramp){
     for(let j of S){
       const off=j*(b-.092),width=min(1.633,V*1.041);
       if(east&&foot&&j<0)continue; // T4 transfer owns this zebra.
       for(let k=-Math.floor((a-U-.223)/.669);k<=Math.floor((a-U-.223)/.669);k++)bar(.669*k,off,.352,width,.041,white)
     }
   }
   if(ting&&ramp){
     for(let i of S)bar(i*.099,0,.075,d,.016,0xecc374);
     for(let k of S)for(let t of [-.388,-.194,0,.194,.388])
       bar(-a+.296+t,k*(b-.361),.058,.426,.08,bronze,steel)
   }
 }
 // Moon bridge. Two inward-leaning closed boxes over a pair of continuous
 // steel ties. The neutral axis and normal frame also set the shoes,
 // fork eyes, transverse portals and longitudinal lighting recess.
 function twinRibs(){
   const X=1063,Z=-382,H=5.974,E=7.12,half=40;
   const m=cell(1103,Z),n=cell(1103,Z,1),d=cell(1103,Z,2);
   const rib=(s,t)=>{
     const f=4*t*(1-t),x=X+80*t,y=H+.263+16.98*f,z=Z+s*(E-2.327*f);
     const h=.487+.431*(1-f)**2,b=.364+.203*(1-f);
     const a=Math.atan((1-2*t)*16.98/20);
     const point=(v=0,w=0)=>[x-v*sin(a),y+v*cos(a),z+s*w];
     const ring=(add=0)=>boxRing(point,h+add,b+add,.127);
     return {x,y,z,h,b,point,ring}
   };
   for(let s of S){
     const z=Z+s*E;
     // A flush top plate, deep recessed web and drip edge carry right
     // across the expansion-joint faces. The fascia sits outside the rail.
     const box=(y,u,h,w,c,mat=steel)=>m.panel(X+half,H+y,z+s*u,80,h,w,c,mat);
     box(-.481,.081,1.049,.851,teal);
     box(-.995,.074,.146,1.057,shadowBlue);
     box(.041,.103,.153,1.028,porcelain);
     box(-.146,.516,.118,.065,bronze);
     box(-.207,.529,.046,.056,amber,lum);
     box(-.864,.534,.051,.086,frost);
     bodyAt(X+half,z+.074*s,80,1.018,H-1.068,H+.106,'girder');
     for(let i=0;i<64;i++){
       const a=rib(s,i/64),b=rib(s,(i+1)/64);
       skin(m,a.ring(),b.ring(),[porcelain,white,porcelain,white,porcelain,chalk,0x58828a,frost],litRib,steel);
       // Bronze channel with opal diffuser on the outer face. Recesses
       // on the inboard face catch light from the cross beams.
       const line=(v,w,c,mat)=>{
         const q=(r,k)=>r.point(r.h*v+k,r.b+w);
         m.face(q(a,-.066),q(b,-.066),q(b,.066),q(a,.066),c,mat)
       };
       line(-.361,.012,bronze,steel);line(-.13,.014,white,lum);
       if(i%8===4){
         const l=rib(s,(i-.061)/64),r=rib(s,(i+.061)/64);
         skin(n,l.ring(.021),r.ring(.021),mist);
         const v=a.point(.043,a.b+.033);
         Skyline9.lamp(...v,.417,.21,.78)
       }
       // Narrow swept collision volumes stay on the actual rib, away
       // from the bicycle lanes below the two inclined springings.
       railBody([a.x,a.z],[b.x,b.z],a.b*1.92,min(a.y,b.y)-a.h,max(a.y,b.y)+a.h,'arch')
     }
     for(let j of S){
       const x=X+half+j*half;
       const foot=(t,w,h)=>boxRing((u,v)=>[x-j*t,H+h+u,z+s*v],w,.606-.058*t,.093);
       skin(m,foot(-.372,.582,-.109),foot(1.427,1.025,.558),porcelain,litRib);
       m.panel(x,H+.12,z,2.66,.478,1.227,teal,steel);
       m.panel(x,H+.383,z,2.237,.118,1.18,bronze,steel);
       for(let k of S){
         const v=z+k*.615;
         n.face([x+j*.965,H+.347,v],[x-j*1.048,H+.347,v],[x-j*1.891,H+1.734,v],[x-j*.583,H+1.36,v],teal,steel);
         pin(n,x-j*.486,H+.87,v,.322,.164,bronze);
         pin(d,x-j*.486,H+.87,v+k*.086,.179,.054,gun);
         for(let i=0;i<6;i++){
           const a=i*PI/3;
           pin(d,x-j*.486+.251*cos(a),H+.87+.251*sin(a),v+k*.085,.035,.048,white)
         }
       }
       bodyAt(x,z,2.583,1.248,H-.18,H+1.37,'arch');
       glow(x-j*.495,H+.82,z+s*.718,.68)
     }
     // Nielsen pairs. Sockets and split clevises point along the actual
     // hanger. The short central pin remains transverse to both ears.
     for(let i=1;i<=15;i++){
       const x=X+5*i;
       m.panel(x,H+.171,z,.899,.295,.677,gun,steel);
       n.panel(x,H+.342,z,.723,.087,.596,bronze,steel);
       n.panel(x,H-.54,z+s*.534,.124,.623,.101,mist,steel);
       for(let j of S){
         const station=(x-X+2.405*j)/80;
         const r=rib(s,station);
         const a=[x+j*.183,H+.561,z],b=r.point(-r.h-.166);
         const L=hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
         const along=l=>mix3(a,b,l/L);
         tube(m,a,b,.051,0x315664,steel,6);
         tube(n,a,along(.426),.097,shadowBlue,steel,7);
         tube(n,along(.406),along(.616),.111,bronze,steel,8);
         tube(n,along(.615),along(min(1.014,L*.51)),.072,zinc,steel,6);
         tube(n,along(L-.38),b,.091,teal,steel,7);
         tube(n,b,r.point(-r.h+.069),.105,gun,steel,6);
         pin(n,...a,.115,.484,gun);pin(n,...b,.119,.415,bronze);
         for(let k of S){
           d.panel(a[0],H+.488,z+k*.149,.214,.269,.048,mist,steel);
           pin(d,a[0],a[1],z+k*.243,.071,.037,bronze)
         }
       }
       if(i%3===1){
         n.panel(x,H-.574,z+s*.569,.644,.405,.063,gun,steel);
         d.panel(x,H-.57,z+s*.612,.522,.305,.032,zinc,steel);
         for(let k of S)d.panel(x+.192*k,H-.559,z+s*.638,.041,.136,.043,bronze,steel)
       }
     }
     for(let i=0;i<16;i++){
       const x=X+(i+.5)*5;
       // Inboard return duct and rainwater outlets below each gully.
       tube(n,[x-2.5,H-1.087,z-s*.572],[x+2.5,H-1.087,z-s*.572],.092,gun,steel,7);
       if(i%2===1){
         tube(n,[x,H-.973,z-s*.572],[x,H-1.386,z-s*.572],.075,zinc,steel,7);
         n.disc(x,H-1.336,z-s*.572,.098,.056,bronze,steel,7)
       }
     }
   }
   // Lateral restraint is kept high, leaving the end bays entirely open.
   const portals=[.1875,.34375,.5,.65625,.8125];
   for(let [i,t] of portals.entries()){
     const a=rib(-1,t),b=rib(1,t),x=a.x;
     const section=(z,h,w,y)=>boxRing((u,v)=>[x+u,a.y+y+v,z],w,h,.072);
     for(let s of S){
       const u=Z+s*(b.z-Z-.112);
       skin(m,section(u,.383,.355,0),section(Z,.164,.232,.314),chalk,litRib);
       tube(n,[x,a.y-.168,u],[x,a.y+.139,Z],.052,bronze,steel,6);
       n.panel(x,a.y-.414,u-s*.498,.471,.088,.76,teal,steel);
       n.panel(x,a.y-.472,u-s*.498,.347,.051,.602,white,lum);
       glow(x,a.y-.508,u-s*.498,.42)
     }
     if(i>0&&i<4){
       const last=rib(i%2?-1:1,portals[i-1]),next=i%2?b:a;
       tube(m,last.point(),next.point(),.102,mist,steel,7)
     }
   }
   // Diaphragms coincide with the hanger nodes, with a maintenance duct
   // and inspection walkway clear of the river and both bank paths.
   for(let i=0;i<=16;i++){
     const x=X+5*i;
     m.panel(x,H-.924,Z,.269,.295,E*2,zinc,steel);
     n.panel(x,H-1.092,Z,.447,.063,E*2,gun,steel);
     if(i<16){
       const j=i%2?1:-1;
       tube(n,[x,H-1.102,Z+4.53*j],[x+5,H-1.102,Z-4.53*j],.059,gun,steel,6)
     }
   }
   for(let x of [1063,1143]){
     pier(x,Z,13.9,H,'arch');
     joint(x,H,Z,4.389,6.82)
   }
   for(let s of S)for(let x of [1071.8,1111.8])bikeStamp(x,Z+s*3.746,s*PI*.5,H+.03);
   for(let [x,y] of [[1039,road+(H-road)*29/53],[1163,H-(H-road)*20/44]])approachBent(x,Z,y,13.9);
   for(let s of S){
     const z=Z+s*(E+.619);
     n.panel(1103,H-.521,z,3.667,.808,.142,shadowBlue,steel);
     label(1103,H-.521,z+s*.083,'月 弧 桥','C R E S C E N T    /    0 1',3.001,s<0?PI:0)
   }
 }
 function joint(x,h,z,w,edge){
   const m=cell(x,z,1),n=cell(x,z,2);
   // Rubber gland recessed between two steel nosings. Separate cover
   // plates at sidewalk height span the same expansion gap.
   strip2(m,[x,z-w],[x,z+w],.294,h+.024,shadowBlue,steel);
   for(let s of S){
     const u=x+s*.106;
     strip2(m,[u,z-w],[u,z+w],.071,h+.029,zinc,steel);
     m.panel(x,h+.067,z+s*(w+edge)*.5,.326,.023,edge-w,gun,steel);
     for(let k=0;k<7;k++)n.panel(x,h+.081,z+s*lerp(w,edge,(k+.5)/7),.251,.009,.088,mist,steel);
     for(let k=-4;k<=4;k++)n.disc(u,h+.034,z+k*w*.212,.022,.014,gun,steel,6)
   }
 }
 function approachBent(x,z,y,w,theta=PI*.5,thickness=.791){
   const cap=y-thickness-.279,low=groundY(x,z)-.536;
   if(cap-low<.483)return;
   const m=cell(x,z),n=cell(x,z,1);
   const size=min(.758,w*.089),H=cap-.471;
   m.panel(x,cap-.242,z,w*.834,.49,1.487,frost,stone,0,[0,theta,0]);
   bodyAt(x,z,w*.834,1.49,H,cap,'bridge',theta/rad);
   for(let s of S){
     const [u,v]=ofs([x,z],theta,w*.192*s);
     m.disc(u,(low+H)*.5,v,size,H-low,chalk,stone,10);
     n.disc(u,H-.134,v,size+.022,.121,teal,steel,10);
     const [a,b]=ofs([x,z],theta,w*.342*s);
     tube(m,[u,max(low,H-1.611),v],[a,H+.066,b],.45*size,zinc,steel,7);
     bodyAt(u,v,size*1.92,size*1.92,low,H,'column')
   }
 }
 // Silver Sail. The raked A-frames share the tower crossheads with the
 // deck bearings. Each harp terminates at its own saddle and deck shoe.
 function sail(){
   const Z=-304,H=8.762;
   const height=x=>x<1044?lerp(road,H,(x-970)/74):H;
   for(let s of S){
     const x=1084+36.45*s,m=cell(x,Z),n=cell(x,Z,1),d=cell(x,Z,2);
     pier(x,Z,17.412,H,'tower');
     for(let j of S){
       const mast=t=>[x+s*(6.95*t+.809*t*t),H-1.068+t*30.961,Z+j*(10.14-9.37*t+.982*sin(PI*t))];
       const rim=(t,extra=0)=>{
         const [a,h,z]=mast(t),w=1.023-.527*t+extra,r=.916-.49*t+extra;
         return boxRing((u,v)=>[a+u,h,z+v],w,r,.16)
       };
       const base=mast(0),z=base[2];
       m.panel(x,H-.837,z,2.626,.481,2.364,teal,steel);
       m.panel(x,H-.558,z,2.239,.09,2.148,bronze,steel);
       for(let k of S)for(let i of S)d.disc(x+k*1.074,H-.438,z+i*.962,.069,.216,gun,steel,6);
       for(let i=0;i<18;i++){
         const t=i/18,b=(i+1)/18,a=mast(t),p=mast(b);
         skin(m,rim(t),rim(b),[chalk,frost,porcelain,frost,chalk,white,porcelain,frost],litSpar,steel);
         const flank=(t,u,w=0)=>{
           const [x,y,z]=mast(t);
           return [x+u,y,z+j*(.92-.49*t+w)]
         };
         m.face(flank(t,-.282),flank(t,.282),flank(b,.282),flank(b,-.282),0x25566c,steel);
         m.face(flank(t,-.064,.019),flank(t,.064,.019),flank(b,.064,.019),flank(b,-.064,.019),frost,sailLight);
         if(i%4===0)skin(n,rim(t,.019),rim(t+.005,.019),teal);
         const w=1.999-1.034*t;
         bodyAt((a[0]+p[0])/2,(a[2]+p[2])/2,w+.41,w+.329,a[1],p[1],'tower')
       }
       const [u,h,v]=mast(1);
       m.panel(u,h-.105,v,1.022,.289,.929,gun,steel);
       n.disc(u,h+.161,v,.228,.284,frost,sailLight,10);
       tube(n,[u,h+.23,v],[u,h+1.05,v],.035,gun,steel,6);
       glow(u,h+.234,v,.837,.95);
       for(let t=0;t<7;t++){
         const f=.472+.0707*t;
         const seat=mast(f);
         skin(n,rim(f-.008,.053),rim(f+.008,.053),0x3e6379);
         for(let k of S){
           const inner=s!==k;
           // The eastern backstays clear the *whole* fork before landing.
           // Their spacing changes at the abutment rather than terminating
           // a stay above one of the ramps.
           if(!inner&&s>0&&t%2)continue;
           const dx=inner?6.911+4.24*t:s<0?10.51+5.532*t:47.67+3.11*t;
           const xx=x+k*dx,y=height(xx),zz=Z+9.073*j;
           const base=[xx,y+.404,zz],p=seat.slice();
           p[0]+=.477*k;
           const point=t=>mix3(base,p,t);
           const heavy=s>0&&!inner;
           tube(m,base,p,heavy?.097:.079,0xd4e5e9,litSpar,6);
           tube(n,point(.953),p,.155,gun,steel,7);
           tube(n,point(.958),point(.968),.184,bronze,steel,7);
           // A triangular anchorage bracket cantilevers from the floor
           // beam, outboard of the glass. Twin sleeves key into the pin.
           m.panel(xx,y-.179,zz-.276*j,.946,.616,1.066,teal,steel);
           tube(m,[xx,y-.823,zz-j*1.302],[xx,y-.358,zz+.118*j],.153,zinc,steel,6);
           n.panel(xx,y+.198,zz,.61,.494,.48,zinc,steel);
           pin(n,...base,.152,.655,bronze);
           tube(n,base,point(.102),.146,0x215770,steel,7);
           tube(n,point(.058),point(.078),.153,frost,steel,7);
           tube(n,point(.102),point(.114),.163,white,sailLight,7);
           bodyAt(xx,zz,.906,.721,y-.72,y+.653,'stay');
           if(t%2===0)Skyline9.lamp(...point(.111),.462,.79,.744)
         }
       }
     }
     for(let t of [.381,.899,.986]){
       const a=x+s*(6.95*t+.809*t*t),y=H-1.068+t*30.961;
       const D=10.14-9.37*t+.982*sin(PI*t),h=t<.4?1.04:.665;
       m.panel(a,y,Z,1.339,h,D*2,white,litSpar);
       n.panel(a,y-h*.544,Z,.918,.121,D*1.924,teal,steel);
       n.panel(a,y-h*.621,Z,.217,.083,D*1.819,frost,sailLight);
       bodyAt(a,Z,1.344,D*2,y-.712*h,y+.501*h,'tower');
       if(t<.4)glow(a,y-.729,Z,.58,.945)
     }
   }
   for(let x of [1044,1222])joint(x,H,Z,6.336,8.59);
   for(let x of [1157.22,1182.344,1213.88])pier(x,Z,17.412,H);
   for(let x of [996,1021,1244,1270])approachBent(x,Z,x<1044?height(x):height(2266-x),17.412,PI*.5);
   for(let j of S){
     const m=cell(1084,Z,1);
     m.panel(1084,H-.401,Z+j*8.828,3.543,.861,.218,teal,steel);
     label(1084,H-.401,Z+j*8.956,'银 帆 大 桥','S I L V E R    S A I L    /    0 2',3.079,j<0?PI:0);
     for(let i=0;i<11;i++){
       const x=1050.5+i*6.7;
       m.panel(x,H-.896,Z+4.02*j,.242,.282,8.269,gun,steel)
     }
   }
   for(let side of S){
     let len=0;
     const rows=split.rows,points=rows.map(({x,u},i)=>{
       if(i>split.flat)len+=hypot(x-rows[i-1].x,u-rows[i-1].u);
       return [x,Z+side*u,len]
     });
     // Short parabolic vertical transitions and a level pedestrian apron.
     const grade=len-3.42,ease=5.4;
     for(let p of points){
       const t=min(grade,p[2]),d=t<ease?.5*t*t/ease:t>grade-ease?grade-ease-.5*(grade-t)**2/ease:t-ease*.5;
       p[2]=lerp(H,road,d/(grade-ease))
     }
     elevated({name:side===1?'下城匝道':'上城匝道',kind:'branch',side,width:6.324,walkway:.886,points});
     branches.push(points);
     for(let i of [19,30,39]){
       const [x,z,y]=points[i];
       approachBent(x,z,y,6.324,toward(points[i-1],points[i+1]),.568)
     }
     const [x,z,y]=points[split.flat];
     const cross=cell(1155,Z+11*side,1);
     for(let i=0;i<5;i++){
       const p=[1157.29-.367*i,Z+side*(8.925+.653*i)];
       strip2(cross,p,[p[0]+2.076,p[1]+.934*side],.367,H+.026,white)
     }
     const n=cell(x,z,1);
     n.panel(split.nose,y+.337,Z+side*8.724,.327,.62,.51,teal,steel);
     n.panel(split.nose,y+.658,Z+side*8.724,.334,.053,.519,white,sailLight);
     bodyAt(split.nose,Z+side*8.724,.338,.522,y,y+.689,'rail');
     glow(split.nose,y+.684,Z+side*8.724,.48,.893)
   }
 }
 // Heron. The deep part of the Warren truss is raised above the deck to
 // protect headroom on the western bank. Both chords follow the approach
 // break at x=972, not an extrapolated level floor.
 function lightSpan(){
   const m=cell(995,-162),n=cell(995,-162,1),d=cell(995,-162,2);
   const e=3.717,H=5.611,Z=-162,X=966.7;
   const deck=x=>x<972?lerp(road,H,(x-951.47)/(972-951.47)):H;
   const upper=x=>deck(x)+.758+1.033*sin(PI*(x-X)/(1025-X));
   const lower=x=>deck(x)-.636-.787*sin(PI*(x-X)/(1025-X));
   const top=(i,z)=>[X+i*2.65,upper(X+i*2.65),z];
   const low=(i,z)=>[X+i*2.65,lower(X+i*2.65),z];
   for(let s of S){
     const z=Z+s*e;
     for(let i=0;i<22;i++){
       const a=low(i,z),b=top(i+.5,z),c=low(i+1,z);
       const box=(p,q,h,w,co,mat=steel)=>{
         const r=([x,y,z])=>boxRing((u,v)=>[x,y+u,z+v],h,w,.033);
         skin(m,r(p),r(q),co,mat)
       };
       box(a,c,.151,.172,teal);
       box(b,top(min(22,i+1.5),z),.131,.161,0xa7734e,oak);
       if(!i)box(top(0,z),b,.131,.161,0xa7734e,oak);
       for(let p of [a,c]){
         tube(m,p,b,.112,0x327374,steel,6);
         const q=mix3(p,b,.157);
         tube(n,p,q,.14,shadowBlue,steel,6)
       }
       for(let [x,y] of [a,b]){
         pin(n,x,y,z,.191,.373,teal);
         pin(d,x,y,z+.189*s,.091,.042,bronze);
         pin(d,x,y,z-.189*s,.082,.037,bronze)
       }
       bodyAt(a[0]+1.325,z,2.681,.309,min(a[1],c[1])-.156,b[1]+.154,'girder');
       tube(n,[a[0],a[1]-.106,z+s*.176],[c[0],c[1]-.106,z+s*.176],.029,amber,lum,5);
       if(s>0){
          const x=a[0],y=deck(x)-.576;
          n.panel(x,y,Z,.149,.181,e*2,teal,steel);
          if(i>2&&i<21)tube(n,[x,y-.167,Z+(i%2?1:-1)*e],[c[0],y-.167,Z-(i%2?1:-1)*e],.044,gun,steel,5);
          if(i%4===3)glow(b[0],b[1]-.153,z,.332)
       }
     }
     for(let i of [0,22]){
       const p=low(i,z);
       tube(m,p,top(i,z),.169,teal,steel,7);
       pin(n,...p,.203,.379,gun)
     }
     n.panel(995.85,H-.809,z+.232*s,3.163,.839,.156,teal,steel);
     label(995.85,H-.811,z+.322*s,'栖 鹭 桥','H E R O N    /    0 3',2.853,s<0?PI:0)
   }
   for(let x of [972,1025])joint(x,H,Z,2.588,3.551);
   for(let s of S)bikeStamp(986.3,Z+s*.824,s*PI*.5,H+.026);
   for(let x of [X,1025])pier(x,Z,7.392,deck(x),'foot');
   approachBent(1047,Z,lerp(H,road,22/52),7.392,PI*.5,.496)
 }
 // Southern streets continue around the ends of the two riverfront blocks.
 // Coordinates, widths, paint, edge girders and the support triangles all
 // use the same station table. The sea reach is a clear span over the cove.
 // The last approach on each side, bridge, kerbs, handrails and deck
 // share one permanent R8 cell so a distance threshold cannot split them.
 function shoreCell(x){return x<1100?cell(901,-101):cell(1250,-94)}
 function shoreLinks(){
   const H=road+.004,grey=0x65757d,yellow=0xecc374;
   const section=(x,z,a,y=H)=>({x,z,a,y});
   const pt=(p,u,h=0,f=0)=>[p.x+cos(p.a)*u+sin(p.a)*f,p.y+h,p.z-sin(p.a)*u+cos(p.a)*f];
   const plan=p=>[p[0],p[2]];
   const phase=(a,b,u)=>R8.smooth(a,b,u);
   function tile(m,a,b,c,d,tone,mat=plain,solid=false){
      m.face(a,b,c,d,tone,mat);
      if(solid){slope(a,b,c);slope(a,c,d)}
   }
   function lantern(m,p,u,h,dir){
      const [x,y,z]=pt(p,u,h),a=p.a;
      const v=(w,t)=>pt(p,u+dir*w,h+t);
      m.disc(x,y+.13,z,.131,.26,gun,steel,10);
      m.pole(v(0,.023),v(0,4.46),.068,gun,steel,7);
      m.pole(v(0,4.15),v(.631,4.539),.05,gun,steel,6);
      m.pole(v(0,4.465),v(1.16,4.603),.07,gun,steel,6);
      m.panel(...v(1.255,4.568),.743,.124,.282,gun,steel,0,[0,a,0]);
      m.panel(...v(1.255,4.497),.627,.036,.223,porcelain,lum,0,[0,a,0]);
      bodyAt(x,z,.213,.213,y-.08,y+4.51,'post');
      glow(...v(1.254,4.441),.656)
   }
   function grate(n,p,u){
      n.panel(...pt(p,u,.018),.203,.018,.642,shadowBlue,steel,0,[0,p.a,0]);
      for(let k=-3;k<=3;k++)n.panel(...pt(p,u,.031,k*.087),.182,.014,.025,zinc,steel,0,[0,p.a,0])
   }
   function line(east){
      const row=[],x=east?1198:859.74,z=east?-72:-94;
      let run=0;
      const add=(x,z,a)=>{
         const p=section(x,z,a),q=row.at(-1);
         if(q)run+=hypot(x-q.x,z-q.z);
         p.d=run;row.push(p)
      };
      const straight=(x,z,n)=>{
         const p=row.at(-1);
         for(let i=1;i<=n;i++)add(lerp(p.x,x,i/n),lerp(p.z,z,i/n),p.a)
      };
      const curve=(r,n)=>{
         const p=row.at(-1),u=p.x+r*cos(p.a),v=p.z-r*sin(p.a);
         for(let i=1;i<=n;i++){
            const a=p.a+PI*.5*i/n;
            add(u-r*cos(a),v+r*sin(a),a)
         }
      };
      add(x,z,0);
      if(east){
         curve(15,16);straight(1250,-57,18);curve(60,48);straight(1310,-143,13)
      }else{
         straight(x,-78.5,9);curve(11,16);
         straight(922.5,-67.5,26);curve(22.5,26);straight(945,-111,12)
      }
      // The coach alley fans out from a single lane clear of the front
      // gardens. On the east side the cycle lanes ease into shared lanes
      // before the pedestrian railway crossing at the original street.
      for(const p of row){
         const t=p.d,c=east?phase(run-27,run-4,t):phase(0,43,t);
         p.y=H+(east?3.834*phase(32,91,t)*(1-phase(115,run-4,t)):0);
         // Between the flower court and the boat dock the curved reserve
         // is 9.7 m wide. Do not move the quay or its landing sign.
         const dock=east?0:phase(56,81,t)*(1-phase(run-28,run-1,t));
         p.half=east?lerp(7.08,5.933,c):lerp(2.665,5.923,c)-1.698*dock;
         p.lip=p.half-(east?2.25:lerp(.673,2.25,c)-.621*dock);
         p.bike=east?lerp(1.493,0,c):0;
         p.outer=east?t>36&&t<run-7:t>69&&t<run-25;
      }
      const m=shoreCell(x);
      const under=Skins10.create(0,-.165,0,.528);
      const girder=east?Skins10.create(0,-.691,0,.396):null;
      const ink=[];
      let lamp=8,stamp=13,drain=6;
      for(let i=0;i<row.length-1;i++){
         const p=row[i],q=row[i+1],n=cell(p.x,p.z,1);
         const near=cell(p.x,p.z,2);
         const passage=east&&p.outer;
         const foot=east?.693:.316;
         const paint=(a,b,c,d,y,col,mat=plain,solid=false)=>{
            tile(m,pt(p,a,y),pt(q,c,y),pt(q,d,y),pt(p,b,y),col,mat,solid)
         };
         paint(-p.lip,p.lip,-q.lip,q.lip,0,grey,roadbed,true);
         const support=(u,v,h)=>{
           const a=pt(p,-u,h),b=pt(q,-v,h),c=pt(q,v,h),d=pt(p,u,h);
           if(passage)under(pt(p,-u),pt(q,-v),pt(q,v),pt(p,u));
           m.face(a,d,c,b,0x88989a,stone)
         };
         support(p.half,q.half,-foot);
         const fill=east&&(p.d<75||q.d>132)&&passage;
         const toe=.157;
         if(fill){
            // Retained approaches, with a full backwall below each
            // expansion joint. Neither wing projects above the deck.
            if(q.d>=75&&p.d<75||p.d<=132&&q.d>132){
               const end=p.d<75?q:p;
               m.face(pt(end,-end.half,-foot),pt(end,end.half,-foot),
                  pt(end,end.half,toe-end.y),pt(end,-end.half,toe-end.y),zinc,stone);
               bodyAt(end.x,end.z,end.half*2,.392,toe,end.y-foot,'abutment',end.a/rad)
            }
            const y=min(p.y,q.y)-foot;
            if(y>toe)bodyAt((p.x+q.x)*.5,(p.z+q.z)*.5,min(p.half,q.half)*2,q.d-p.d+.03,toe,y,'abutment',(p.a+q.a)*.5/rad)
         }
         for(const k of S){
            const r=k*p.half,t=k*q.half,b=k*p.lip,e=k*q.lip;
            const band=(a,b,c,d,y,tone,mat=plain,solid=false)=>paint(k*a,k*b,k*c,k*d,y,tone,mat,solid);
            const skirt=(u,v,h,l,col,mat)=>m.face(pt(p,u,h),pt(q,v,h),pt(q,v,l),pt(p,u,l),col,mat);
            band(p.lip,p.half,q.lip,q.half,.054,chalk,stone,true);
            skirt(b,e,.054,0,mist,stone);skirt(r,t,.054,-foot,mist,stone);
            band(p.lip,p.lip+.126,q.lip,q.lip+.126,.061,mist,stone);
            band(p.lip-.2385,p.lip-.1315,q.lip-.2385,q.lip-.1315,.015,white);
            if(east||p.d>29)band(.0615,.1365,.0615,.1365,.016,yellow);
            if(p.bike>.001){
               band(p.lip-p.bike,p.lip,q.lip-q.bike,q.lip,.007,cycleInk,roadbed);
               const a=p.lip-p.bike,v=q.lip-q.bike;
               if(p.bike>.31)band(a-.0515,a+.0515,v-.0515,v+.0515,.018,white);
               if(p.d>=stamp&&p.bike>1.3){
                  // Conform each short stroke to the actual transverse grade.
                  const u=k*(p.lip-p.bike*.5);
                  ink.push([...plan(pt(p,u)),p.a+(k>0?PI:0),p.y+.029,1,true])
               }
            }
            if(p.outer&&(east||k<0)){
               const A=pt(p,r-k*.093,.054),B=pt(q,t-k*.093,.054);
               railRun(m,plan(A),plan(B),A[1],B[1],false,!q.outer);
               skirt(r+k*.014,t+k*.014,-.207,-.151,amber,lum);
               if(fill){
                  m.face(pt(p,r,-foot),pt(q,t,-foot),pt(q,t,toe-q.y),pt(p,r,toe-p.y),zinc,stone)
                  const run=(p,y)=>pt(p,k*(p.half+.012),y-p.y);
                  if(i%2===0&&p.y>2.63){
                     n.pole(run(p,1.56),run(p,p.y-.706),.046,gun,steel,6);
                     n.pole(run(p,p.y-.746),run(q,q.y-.746),.025,bronze,steel,5)
                  }
               }else if(east){
                  const box=(a,h)=>pt(p,k*(p.half-a),h);
                  const next=(a,h)=>pt(q,k*(q.half-a),h);
                  girder(box(2.71,0),next(2.71,0),next(.06,0),box(.06,0));
                  m.face(box(.06,-.685),next(.06,-.685),next(2.71,-1.087),box(2.71,-1.087),zinc,steel);
                  m.face(box(2.71,-1.087),next(2.71,-1.087),next(2.71,-.683),box(2.71,-.683),gun,steel)
               }
            }
            if(p.d>=drain&&abs(q.y-p.y)<.012)grate(near,p,k*(p.lip-.361));
            if(p.d>=lamp&&p.half-p.lip>1.85&&(!east||k<0||p.d>23))lantern(n,p,k*(p.half-.307),.054,-k)
         }
         if(p.d>=drain&&abs(q.y-p.y)<.012)drain=p.d+14;
         if(p.d>=lamp&&p.half-p.lip>1.85)lamp=p.d+21;
         if(p.d>=stamp)stamp=p.d+30;
      }
      for(const stamp of ink)bikeStamp(...stamp);
      // Twin columns land on the dry spit between the two free spans.
      // The ends sit on the retaining walls above the tide line.
      if(east){
         const p=row.find(a=>a.d>=101),n=cell(p.x,p.z,1);
         for(const k of S){
            const [x,y,z]=pt(p,3.173*k),bottom=groundY(x,z)-.42,top=y-1.334;
            m.panel(...pt(p,3.173*k,-1.139),1.432,.444,1.442,gun,steel,0,[0,p.a,0]);

            m.pole([x,bottom,z],[x,top,z],.764,frost,stone,16);
            bodyAt(x,z,1.51,1.51,bottom,top+.193,'pier',p.a/rad);
            for(let t of [-1,1]){
               const b=pt(p,3.173*k+t*.492,-2.241),a=pt(p,3.173*k+t*1.317,-1.414);
               m.pole(b,a,.233,frost,stone,10);
               railBody(plan(b),plan(a),.496,b[1]-.141,a[1]+.167,'pier')
            }
            n.disc(x,top-.248,z,.848,.311,zinc,steel,16);
         }
         m.panel(...pt(p,0,-1.22),9.56,.487,1.66,frost,stone,0,[0,p.a,0]);
         m.panel(...pt(p,0,-.795),8.22,.215,1.34,shadowBlue,steel,0,[0,p.a,0]);
         bodyAt(p.x,p.z,9.56,1.66,p.y-1.469,p.y-.704,'beam',p.a/rad)
      }
      routes.push({name:east?'鹭湾弧桥':'花房南街',kind:'shore',width:east?14.16:11.846,points:row.map(p=>[p.x,p.z,p.y]),sections:row})
   }
   line(true);line(false);
   // T4 already owns the 5.832 m one-way wearing course and swept bus
   // path here. Tie the inner walk into both existing corners, using
   // the same 15 chords, end tangents and precise survey normals.
   function market(){
      const line=[[946.816,-411.68]];
      for(let sign of [1,-1]){
         const x=sign>0?939.206:867.35;
         for(let i=0;i<=15;i++){
            const a=-PI*(i/30+(sign>0?0:.5));
            line.push([x+7.61*cos(a),-418.82+7.61*sin(a)])
         }
         if(sign>0)for(let i=1;i<=21;i++)line.push([lerp(x,867.35,i/22),-426.43])
      }
      line.push([859.74,-412.95]);
      const points=line.map((p,i)=>{
         const a=toward(line[max(0,i-1)],line[min(line.length-1,i+1)]);
         return (u,h=.0)=>xyz(ofs(p,a,u),1.774+h)
      });
      // End the walk at the two surveyed stop lines. No plane on top of
      // the coach pavement, including the overrun into the market stop.
      const left=(p,q,u)=>{const a=p(u),b=q(u);return mix3(a,b,(-413-a[2])/(b[2]-a[2]))};
      points[0]=((p,q)=>(u,h=0)=>{const a=left(p,q,u);a[1]+=h;return a})(points[0],points[1]);
      // Match the two independent visibility cells of the original
      // feeder. Beyond their 846 m threshold retain its actual outline
      // for the final 89 m of street LOD, with no overlapping surfaces.
      const distant=[0,1].map(i=>model(visibility(group('汐光回环 · 远景',root),i?959:863,3,i?-341:-403,998,846),false));
      const j=points.length-1,r=2.916,w=5.069;
      points[j]=((p,q)=>(u,h=0)=>{const a=left(p,q,u);a[1]+=h;return a})(points[j],points[j-1]);
      for(let i=0;i<j;i++){
         const a=points[i],b=points[i+1],m=cell(...line[i]);
         distant[+(line[i][0]+line[i+1][0]>=1846)].face(a(-r,-.046),b(-r,-.046),b(r,-.046),a(r,-.046),grey,roadbed);
         tile(m,a(r),b(r),b(w),a(w),chalk,stone,true);
         for(const off of [r,w])m.face(a(off),b(off),b(off,-.302),a(off,-.302),mist,stone);
         for(const d of [r+.052,w-.167])m.face(a(d,.008),b(d,.008),b(d+.08,.008),a(d+.08,.008),zinc,steel);
         if(i>=16&&i<38&&i%5===2){
            const p=b(w+.474);
            post([p[0],p[2]],ground-.082,1.036,.078,gun,steel);
            m.disc(p[0],ground+.996,p[2],.083,.112,amber,lum,8);
            glow(p[0],ground+1.063,p[2],.27)
         }
      }
      for(const far of distant)far.end();
      // The northbound side feeds the one-way road. Its other half is
      // a closed kerb return, with flush passenger access at the corner.
      block(940.412,-414.181,2.67,2.362,1.472,1.774);
      block(863.607,-411.32,2.404,3.36,1.472,1.774);
      block(950.3275,-414.164,1.191,2.328,1.472,1.77);
      // Continuous, asymmetric outside limits, shared with the two
      // planting passes. Keep the transit survey on its original axis.
      const verges=[-r,w].map(u=>points.map(p=>{const [x,,z]=p(u);return {x,z}}));
      routes.push({name:'汐光集回环',kind:'transfer',verges,width:r*2,points:line.map(([x,z])=>[x,z,1.728])})
   }
   market();
   // An accessible shelter on the inside radius of the bend. The fan
   // shares every joint with the first 15 m radius turn and never narrows
   // its through footway. The open side of the seat faces the tree line.
   function shadeBay(){
      const x=1213,z=-72,y=H+.054,m=shoreCell(x),n=cell(x,z,1),d=cell(x,z,2);
      const v=(i,r,h=0)=>[x-r*cos(i*PI/32),y+h,z+r*sin(i*PI/32)];
      const top=(i,r)=>v(i,r,3.31+.146*(r-3.15)+.141*cos((i-8)*PI/12));
      for(let i=2;i<14;i++){
         const p=(r,h)=>v(i,r,h),q=(r,h)=>v(i+1,r,h);
         tile(m,p(2.28),q(2.28),q(7.92),p(7.92),i%2?0xddd5c5:0xe2dacb,stone,true);
         m.face(p(2.28),q(2.28),q(2.28,-.289),p(2.28,-.289),zinc,stone);
         for(let r of [2.47,6.36,7.51])m.face(p(r,.003),q(r,.003),q(r+.042,.003),p(r+.042,.003),bronze,brushed);
         if(i===2||i===13){
            const e=i===2?p:q;
            m.face(e(2.28),e(7.92),e(7.92,-.264),e(2.28,-.264),mist,stone)
         }
         const a=r=>top(i,r),b=r=>top(i+1,r);
         const below=([x,y,z],h=.158)=>[x,y-h,z];
         const r=3.1,w=7.11;
         m.face(a(r),a(w),b(w),b(r),porcelain,steel);
         m.face(below(a(r)),below(a(w)),below(b(w)),below(b(r)),0xc89f71,ipe);
         for(const t of [r,w]){
            m.face(a(t),b(t),below(b(t)),below(a(t)),white,steel);
            n.pole(below(a(t),.172),below(b(t),.172),.026,amber,lum,5)
         }
         if(i===2||i===13){
            const u=i===2?a:b;
            m.face(u(r),u(w),below(u(w)),below(u(r)),white,steel)
         }
         for(let j=0;j<3;j++){
            const at=r=>below(top(i+j/3,r),.192);
            d.pole(at(3.14),at(7.03),.038,0x997958,ipe,5)
         }
         const bottom=min(a(r)[1],b(r)[1])-.205;
         railBody(plan(a(5.1)),plan(b(5.1)),4.15,bottom,max(a(w)[1],b(w)[1]),'roof');
         if([3,8,13].includes(i)){
            const base=p(3.68),cap=a(3.68);
            m.pole(base,cap,.092,shadowBlue,steel,10);
            m.pole(p(3.68,2.61),below(a(5.83),.148),.061,zinc,steel,8);
            m.disc(base[0],base[1]+.181,base[2],.134,.364,gun,steel,10);
            bodyAt(base[0],base[2],.254,.254,y-.045,cap[1],'post');
            glow(...below(a(5.51),.24),.418)
         }
      }
      bench(...plan(v(8,4.81)),-PI/4,'鹭湾 · 林荫弧廊',y);
      for(let i=1;i<16;i+=2)plant(...plan(v(i,1.53)),.849+.073*cos(i),i%6,ground);
      for(const i of [1,15])tree(...plan(v(i,5.47)),i===1?6.3:5.86);
   }
   shadeBay();

   // Two north-facing coves end at salt water, on opposite sides of
   // a tidal inlet. Each has a loop with an outside promenade, a raised
   // island and a widened lookout facing the strait. Match all five
   // boundaries to the original road at the first transverse joint.
   function bay(x,start,z,cycle,title){
      const R=cycle?2.72:3.17,L=cycle?4.275:4.67,C=cycle?1.493:0;
      const A=R+L+C+2.25,m=cell(x,z),n=cell(x,z,1);
      const rows=[],v=(a,u,h=0)=>[x+u*cos(a),H+h,z-u*sin(a)];
      const band=(p,q,a,b,h,color,mat=plain,solid=false)=>{
         tile(m,p.at(a,h),q.at(a,h),q.at(b,h),p.at(b,h),color,mat,solid)
      };
      const verges=[];
      const draw=(p,q,arc)=>{
         verges.push([p,q].map(t=>{const [x,,z]=t.at('edge');return {x,z}}));
         band(p,q,'isle','lip',0,grey,roadbed,true);
         band(p,q,'lip','edge',.054,chalk,stone,true);
         band(p,q,'lip','curb',.061,mist,stone);
         band(p,q,'white','whiteR',.015,white);
         if(cycle){
            band(p,q,'ride','lip',.007,cycleInk,roadbed);
            band(p,q,'rideL','rideR',.018,white)
         }
         band(p,q,'turn','turnR',.013,yellow);
         const wall=(key,l,h,c)=>m.face(p.at(key,l),q.at(key,l),q.at(key,h),p.at(key,h),c,stone);
         wall('lip',0,.054,mist);wall('edge',-.42,.054,frost);
         wall('isle',0,.175,zinc);
         if(p.isle>.01||q.isle>.01){
            band(p,q,'centre','bed',.141,0x657352,stone,true);
            band(p,q,'bed','isle',.175,chalk,stone,true);
            wall('bed',.141,.175,mist)
         }
         if(arc&&p.av>.49&&q.av<PI-.49){
            const a=p.at('fence',.054),b=q.at('fence',.054);
            railRun(m,plan(a),plan(b),a[1],b[1],true,q.av>=PI-.49-PI/44)
         }
      };
      function boundary(t,a,side,arc){
         const r=R*t,lip=r+lerp(cycle?3.337:3.683,L,t)+C,ride=lip-C;
         const edge=lip+2.25+(arc?2.82*phase(.7,1.26,min(a,PI-a)):0);
         const p={av:a,centre:0,isle:r,bed:max(0,r-.183),turn:r+lerp(.0615,.142,t),turnR:r+lerp(.1365,.242,t),
            ride,rideL:ride-.0515,rideR:ride+.0515,lip,curb:lip+.126,
            white:lip-.2385,whiteR:lip-.1315,edge,fence:edge-.121};
         p.at=(key,h=0)=>arc?v(a,p[key],h):[x+side*p[key],H+h,a];
         return p
      }
      for(const side of S){
         let prev=boundary(0,start,side,false);
         for(let i=1;i<=12;i++){
            const t=i/12,q=boundary(phase(0,1,t),lerp(start,z,t),side,false);
            draw(prev,q,false);
            const p=q.at('isle');p[0]+=side*(q.ride-q.isle)*.5;
            (side>0?rows.push(p):rows.unshift(p));prev=q
         }
         const a=section(x,z,0);
         lantern(n,a,side*(A-.391),.054,-side);
         grate(cell(x,z,2),a,side*(A-2.62));
         if(cycle)bikeStamp(x+side*(R+L+C/2),z+1,side>0?PI:0,H+.029)
      }
      const points=[],N=44;
      let prev=boundary(1,0,0,true);
      for(let i=0;i<=N;i++){
         const a=i*PI/N,q=boundary(1,a,0,true);
         if(i)draw(prev,q,true);
         points.push(v(a,R+.5*L));
         if(i%4===0)strip2(n,plan(v(a,R+.064)),plan(v(a,R+.324)),.152,H+.028,white);
         if(i%3===0){
            const p=v(a,R-.5);
            plant(p[0],p[2],.59+.12*cos(a*7),i%6,H+.142)
         }
         prev=q
      }
      // Short directional chevrons stay inside the single circulation lane.
      for(const i of [7,22,37]){
         const a=i*PI/N,ev=(f,u)=>v(a+f/(R+L*.5),R+L*.5+u,.023);
         for(const k of S)strip2(n,plan(ev(-.22,k*.435)),plan(ev(.38,0)),.124,H+.023,white)
      }
      // Inside the tapered divider, obstacles follow the real width.
      for(let i=0;i<9;i++){
         const t=(i+.5)/9,r=R*phase(0,1,t);
         if(r>.31){
            const u=lerp(start,z,t);
            bodyAt(x,u,2*r-.36,(start-z)/9,H,H+.391,'planter');
            for(const s of S)plant(x+s*(r-.34),u,.487+.13*sin(i),i%5,H+.14)
         }
      }
      for(let i=0;i<6;i++){
         const a=(i+.5)/6;
         bodyAt(x,z-a*R,2*R*sqrt(1-a*a)-.24,R/6,H,H+.421,'planter')
      }
      tree(x,z+.439,cycle?7.3:8.11,H+.157);
      bench(x,z-A-.22,PI,title,H+.054);
      const i=rows.length/2,path=rows.slice(i).concat(rows.slice(0,i));
      path.splice(i-1,2,...points);
      const off=cycle?1.6685:1.8415;
      path.unshift([x+off,H,start]);path.push([x-off,H,start]);
      routes.push({name:title,kind:'loop',verges,width:L,points:path.map(([x,y,z])=>[x,z,y])})
   }
   bay(1198,-398.4,-408.44,true,'汀兰 · 看潮');
   bay(1310,-397.5,-408,false,'晴川 · 北湾');
 }

 function canalStreets(){
   const ways=[[859.74,5.33,'榕荫里东巷'],[945,11.846,'榕荫东路'],[1198,14.16,'汀兰大道'],[1310,11.866,'晴川东街']];
   const left=i=>ways[i][0]-ways[i][1]/2,right=i=>ways[i][0]+ways[i][1]/2;
   const cross=(z,w,a,h,b,c,d,kind,name)=>{
     const tie=(l,r)=>boulevard(l,z,r,z,w,{stop:true,name});
     tie(right(0),left(1));
     tie(right(1),a);
     const route={kind,name,width:w,walkway:kind==='foot'?1.108:w>16?2.37:2.561,points:sampleRoad([[a,z,road],[b,z,h],[c,z,h],[d,z,road]])};
     elevated(route);
     for(let [x,width] of ways)if(!(kind==='cable'&&x===1198))seam(x,z,width,w);
     if(d<1198){tie(d,left(2));tie(right(2),left(3))}
     else tie(d,left(3));
     return route
   };
   const main=cross(-304,17.412,970,8.762,1044,1222,1296,'cable','银帆大道');
   const north=cross(-382,13.9,1010,5.974,1063,1143,1187,'arch','月弧路');
   const south=cross(-162,7.392,951.47,5.611,972,1025,1077,'foot','栖鹭步道');
   // At Tinglan the street continues UNDER the main deck. Only the two
   // ground-level branches break its west kerb and its two cycle strips.
   for(let [x,w,name] of ways){
     const west=x===859.74,ting=x===1198;
     const sections=[[x===1310?-397.5:ting?-398.4:-413,-388.95],[-375.05,-312.706],[-295.294,-165.696],
       [-158.304,west?-94:x===945?-111:x===1310?-143:-72]];
     if(ting){
       sections.splice(1,2,[-375.05,-362.462],[-356.138,-251.862],[-245.538,-165.696]);
       for(let z of [-359.3,-248.7])seam(1198,z,w,6.324)
     }
     for(const [u,v] of sections)boulevard(x,u,x,v,w,{high:road+.004,name,stop:true,wide:west?.673:2.25,
        startLink:(ting||x===1310)&&u===sections[0][0],endLink:v===sections.at(-1)[1]})
   }
   twinRibs();sail();lightSpan();
   return {main,north,south}
 }

 // Seeded, stratified planting. All trees share the native scanned leaf
 // materials and the same spatial batches as the surrounding neighbourhoods.
 const parks=[
   {id:'canalJade',name:'曲玉园',bounds:[957,1045,-368,-318],gate:[971,-359]},
   {id:'canalWind',name:'听风园',bounds:[1110,1184,-245,-176],gate:[1177,-188]},
   {id:'canalLake',name:'鹭影湖公园',bounds:[1029,1165,-146,-61],gate:[1154,-134]}
 ];
 const reserves=[
   [870,930,-368,-319],[870,930,-289,-177],[870,930,-146,-74],[958,1023,-289,-240],
   [1214,1294,-368,-319],[1214,1294,-289,-177],[1214,1275,-146,-80],[1129,1183,-365,-350],
   [1214,1230,-406,-394],[1321,1344,-336,-209],[870,930,-408,-394],[1081,1103,-209,-176]
 ];
 const outside=(x,z,pad=0)=>reserves.every(([a,b,c,d])=>x<a-pad||x>b+pad||z<c-pad||z>d+pad);
 function plant(x,z,h=.738,v=0,y=groundY(x,z)){
   const ratio=rand(.78,1.25),a=rand(0,TAU);
   const m=new T.Matrix4().makeRotationY(a).scale(new V(h,ratio*h,h)).setPosition(x,y-.074*h,z);
   greenery.add(archipelagoPlants.shrubs[v%6],archipelagoPlants.shrub,m,color(0xe6efc7,rand(.61,1.034)),0,h>1?58:39,h>1.439)
 }
 function tree(x,z,h=8,y=groundY(x,z)){
   const size=h*rand(.296,.423);
   if(y<1.08||!outside(x,z,size+.6))return;
   const k=trees.length;
   Canopy10.plant(greenery.add,Canopy10.frame,x,y-.139,z,h,size,rand(.814,1.166),rand(0,TAU),
     color(k%4===1?0xb9d59c:0xe1e9cd,rand(.651,.99)),color('#dfd3bd',rand(.736,1.02)),k%4,29,103,h>9?619:462);
   bodyAt(x,z,h*.061,h*.061,y-.137,y+h*.71,'trunk');
   canopyAt(x,z,size*1.114,y+.423*h,y+1.151*h);
   shade(x,z,size*2.24,size*1.88,y+.019);
   for(let i=0;i<5;i++){
     const a=i*TAU/5+rand(-.183,.183);
     plant(x+.724*sin(a),z+.676*cos(a),rand(.422,.786),(k+2*i)%6,y)
   }
   trees.push({x,z,h,size})
 }
 function crag(x,z,r,h,d,angle,base=groundY(x,z),solid=true){
   const k=rocks.length%6,key='stone'+k,far=key+'L';
   const transform=new T.Matrix4().compose(new V(x,base+h*.305,z),new T.Quaternion().setFromEuler(
      new T.Euler(rand(-.148,.18),angle,rand(-.15,.18),'YXZ')),new V(r,h,d));
   const col=color(0xf1eee2,rand(.757,1.125)),mat=outcrops.materials.stone;
   const dist=min(45,13+14*h);
   greenery.add(boulders.geo[key],mat,transform,col,0,dist,h>.474);
   greenery.add(boulders.geo[far],mat,transform,col,dist,h>.931?211:84,h>.948);
   if(solid&&h>.215)bodyAt(x,z,1.65*r,1.671*d,base-.746*h,base+h*1.135,'rock',angle/rad);
   shade(x,z,3.449*r,3.009*d,base+.018);
   rocks.push({x,z,r,h,d,angle})
 }
 function mountain(x,z,scale=1){
   // Tilted, paired uprights, wide buried feet and low moss on the apron.
   const y=groundY(x,z);
   for(let [dx,dz,w,h,d,a] of [
       [0,0,1.77,5.322,1.394,.129],[1.68,.481,1.198,3.617,1.018,-.483],[-1.87,.566,1.521,2.736,1.172,.253],
       [.743,1.417,1.61,1.661,1.424,.683],[-.957,-1.355,1.933,2.818,1.108,-.236],
       [2.799,.312,1.432,1.345,1.223,.743],[-2.672,-1.118,1.923,.928,1.273,.203]
     ]){
     const u=x+scale*dx,v=z+scale*dz,s=scale*rand(.89,1.11);
     crag(u,v,w*s,h*s,d*s,a,y);
     if(h>1.73){
       const m=new T.Matrix4().makeRotationY(a).scale(new V(w*.661*s,h*.255*s,w*.618*s)).setPosition(u,y+h*s*.976,v);
       Canopy10.clump(greenery.add,m,color(0xe0e8c2,.89),Math.floor(h*7)%5,114,25,false)
     }
   }
   for(let j=0;j<18;j++){
     const t=j*2.491,d=rand(2.177,3.768)*scale,a=x+d*cos(t),b=z+.72*d*sin(t);
     if(j%4===0)crag(a,b,.736*scale,.52*scale,.614*scale,t,y);
     plant(a,b,rand(.793,1.671)*scale,j%6,y);
     if(j%2===1)nursery.fern(a,y+.128,b,rand(1.343,2.27),t,j%4)
   }
 }
 function lilies(x,z,groupN=13){
   const m=cell(x,z,1),n=cell(x,z,2);
   for(let i=0;i<groupN;i++){
     const f=i*2.392,r=(.25+.089*i),u=x+r*cos(f),v=z+r*sin(f),h=.094+rand(-.008,.029);
     const radius=rand(.174,.32);
     for(let j=0;j<9;j++){
       const rim=k=>[u+radius*cos(k*.642+f),h+.049*cos(k*1.24),v+radius*sin(k*.642+f)];
       m.face([u,h-.015,v],rim(j+1),rim(j),[u,h-.015,v],i%3?0x62875d:0x829e59)
     }
     if(i%5!==2)continue;
     for(let k=0;k<11;k++){
       const a=k*2.32,d=k<6?.176:.118;
       const tip=(t,w)=>[u+d*t*cos(a)+w*sin(a),h+.062+t*t*(k<6?.11:.179),v+d*t*sin(a)-w*cos(a)];
       n.face(tip(0,0),tip(.558,-.06),tip(1,0),tip(.558,.06),k<6?0xe99db1:0xf6e1e6,wool)
     }
     n.disc(u,h+.179,v,.048,.046,0xf2c662,plain,6)
   }
 }
 function parkLamp(x,z,h=1.146,y=walk){
   post([x,z],y-.19,h,.084,gun,steel,'post',1);
   const m=cell(x,z,1),n=cell(x,z,2);
   m.panel(x,y+h-.127,z,.267,.273,.267,amber,lum);
   m.panel(x,y+h+.029,z,.317,.051,.317,gun,steel);
   n.panel(x,y+h-.289,z,.278,.035,.278,copper,brushed);
   glow(x,y+h-.065,z,.46)
 }
 function roadside(){
   for(let [x,lo,hi] of [[935.939,-412,-128],[1208.415,-401,-70],[1301.671,-365,-172]]){
     for(let j=0,z=lo;z<=hi;j++,z+=13.72){
       if([-382,-304,-162].some(t=>abs(z-t)<16)||abs(z+212)<7)continue;
       if((j+1)%3===0){tree(x,z,rand(7.261,10.916));continue}
       const m=cell(x,z,1),y=groundY(x,z);
       if(y<1.38)continue;
       const k=x===1208.415?-1:1;
       post([x,z],y-.09,6.473,.071,gun,steel,'post',1);
       m.pole([x,y+5.96,z],[x+2.537*k,y+7.203,z],.059,gun,steel,6);
       m.panel(x+2.386*k,y+7.21,z,.867,.115,.312,zinc,steel);
       m.panel(x+2.386*k,y+7.15,z,.761,.043,.307,white,lum);
       glow(x+2.386*k,y+7.117,z)
     }
   }
   for(let [v,l,r] of [[-370.84,873,1012],[-315.832,862,1018],[-292.338,868,1012],[-171.331,864,930],[-154.21,1095,1158],[-371.588,1218,1305],[-316.947,1220,1297]]){
     for(let x=l;x<r;x+=rand(10.172,15.971)){
       if(abs(x-945)<13||abs(x-971)<4||abs(x-1006)<4)continue;
       tree(x,v,rand(6.06,9.247))
     }
   }
 }


 // Keep each bank continuous below the three bridge decks. The landing
 // stair on the western side is level with the top of the canoe float.
 const riversides=[],piers=[];
 function riverAt(x){
   return axis.reduce((a,b)=>abs(x-a.z)<abs(x-b.z)?a:b)
 }
 function shore(p,side,off=5.25){
   return [p.x+side*p.dz*(p.r+off),p.z-side*p.dx*(p.r+off)]
 }
 // The top of the damp zone follows each individual pile, including the
 // little band of marine growth below the visible splash line.
 function splashPile(p,r,h,marker=false){
   const [x,z]=p,m=cell(x,z),n=cell(x,z,1);
   post(p,-1.164,h+1.164,r,0x657277,steel,'pier',0);
   const surface=(i,rise,swim=0)=>{
     const a=TAU*i/10;
     return [x+(r+.012)*cos(a),rise+swim*(.033*sin(a*3+x)+.021*cos(a*4+z)),z+(r+.012)*sin(a)]
   };
   for(let i=0;i<10;i++){
     for(let [l,b,col] of [[-.452,.083,0x315854],[.083,.184,0x43746b],[.184,.334,0x516565]]){
       n.face(surface(i,l,1),surface(i+1,l,1),surface(i+1,b,1),surface(i,b,1),col,stone)
     }
   }
   n.disc(x,h-.082,z,r+.038,.123,bronze,steel,10);
   n.disc(x,.453,z,r+.037,.088,gun,steel,10);
   if(marker){
     m.disc(x,h+.037,z,r+.013,.087,white,lum,10);
     n.disc(x,h+.098,z,r+.027,.047,teal,steel,10);
     glow(x,h+.063,z,.471)
   }
 }
 function lookout(items){
    const H=quay+.029,width=[.001,3.27,5.066,6.117,6.588,6.792,6.588,6.117,5.066,3.27,.001];
    const edge=(i,t=1)=>shore(items[i],1,3.338-width[i]*t);
    const m=cell(...edge(5)),n=cell(...edge(5),1),d=cell(...edge(5),2);
    const floor=Skins10.create(0,-.128,0,.187);
    for(let i=0;i<10;i++){
      const a=edge(i),b=edge(i+1),u=edge(i,0),v=edge(i+1,0),p=xyz(u,H),q=xyz(v,H),r=xyz(b,H),t=xyz(a,H);
      floor(p,q,r,t);slope(p,q,r);slope(p,r,t);m.face(p,q,r,t,i%2?0xbc9168:0xba8f62,ipe);
      m.face(xyz(a,H-.292),xyz(b,H-.292),xyz(v,H-.292),xyz(u,H-.292),gun,steel);
      for(let k=1;k<=6;k++){
        const f=k/6;
        strip2(d,mix2(u,v,f),mix2(a,b,f),.014,H+.006,0x715443,steel)
      }
      for(let [lo,hi,tint,mat] of [[-.383,-.116,teal,steel],[-.116,-.052,bronze,steel],[-.052,.011,0xa97349,oak]]){
        m.face(xyz(a,H+lo),xyz(b,H+lo),xyz(b,H+hi),xyz(a,H+hi),tint,mat)
      }
      n.pole(xyz(a,H+.016),xyz(a,H+1.077),.051,teal,steel,7);
      n.pole(xyz(a,H+1.079),xyz(b,H+1.079),.061,0xb78a60,oak,7);
      n.pole(xyz(a,H+.156),xyz(b,H+.156),.032,teal,steel,6);
      n.face(xyz(a,H+.163),xyz(b,H+.163),xyz(b,H+1.037),xyz(a,H+1.037),mist,lowE);
      railBody(a,b,.108,H,H+1.121);
      n.panel(a[0],H+.088,a[1],.15,.196,.15,teal,steel);
      if(i%2===0){
        const f=edge(i,.87);
        splashPile(f,.246,H-.287);
        n.pole(xyz(f,H-.819),xyz(a,H-.226),.102,zinc,steel,7);
        n.disc(a[0],H+.913,a[1],.073,.136,white,lum,7);
        glow(a[0],H+.929,a[1],.36)
      }
    }
    // A seated view downriver. Entry from the upstream path is left open
    // on both sides of the seat, including the existing route for walkers.
    const sit=edge(4,.264),angle=toward(sit,[1103,-382]);
    bench(...sit,angle,'月弧桥 · 观潮座',H);
    const [x,z]=edge(8,.872);
    n.disc(x,H+.531,z,.068,1.148,gun,steel,7);
    const pt=(t,r)=>[x+r*cos(t)*cos(angle),H+.732+r*sin(t),z-r*cos(t)*sin(angle)];
    for(let j=0;j<24;j++){
       const a=j*PI/12,b=(j+1)*PI/12;
       n.pole(pt(a,.336),pt(b,.336),.083,(j+1)%6<2?porcelain:0xed632e,steel,7);
       d.pole(pt(a,.443),pt(b,.443),.014,white,steel,4);
       if(j%6===0)d.pole(pt(a,.331),pt(a,.444),.023,white,steel,5)
    }
    bodyAt(x,z,.887,.18,H,H+1.143,'post',angle/rad)
 }
 function promenade(side){
   const items=axis.filter(p=>{
      const [x,z]=shore(p,side);
      return z> -411&&z< -49.661&&x>860.77
   });
   const points=items.map(p=>shore(p,side));
   if(side>0)lookout(items);
   // Return the abrupt upstream cuts to the sand with real stair treads.
   const start=points[0],a=toward(points[1],start),m0=cell(...start,1);
   for(let i=0;i<6;i++){
     const p=ofs(start,a,0,i*.462+.231),h=quay-.166*(i+1);
     block(...p,4.107,.466,-.033,h,0xc7b599,stone,'slab',a);
     const q=ofs(p,a,0,.197);
     m0.panel(q[0],h+.013,q[1],4.089,.024,.065,bronze,steel,0,[0,a,0])
   }
   const lane={name:side<0?'晴川西堤':'晴川东堤',side,points:points.map(p=>[...p,quay])};
   strolls.push(lane);riversides.push(lane);
   const w=4.108;
   for(let i=0;i<items.length-1;i++){
      const p=items[i],q=items[i+1],a=points[i],b=points[i+1],mid=mix2(a,b,.5),h=quay;
      const m=cell(...mid),n=cell(...mid,1);
      const at=(u,t,k,uplift=0)=>xyz(shore(u,side,5.25+t),h+k+uplift);
      const band=(l,r,y,c,mat)=>m.face(at(p,l,y),at(q,l,y),at(q,r,y),at(p,r,y),c,mat);
      band(-w/2,w/2,0,i%3?0xd6d6cb:0xd3d5d4,stone);
      band(-w/2,-w/2+.274,.014,mist,stone);band(w/2-.214,w/2,.014,0x87999d,stone);
      band(w/2-.97,w/2-.914,.018,0xcaa272,brushed);
      for(let k of S)m.face(at(p,k*w/2,0),at(q,k*w/2,0),at(q,k*w/2,-1.74),at(p,k*w/2,-1.74),
        k===1?mist:0x859998,stone);
      bodyAt(...mid,w,length(a,b)+.318,-.023,h,'slab',toward(a,b)/rad);
      if(i%2===0)n.pole(at(p,-w/2,.014),at(p,w/2,.014),.012,0x809090,plain,4);
      const near=items[i+1];
      const deckAccess=side<0&&(abs(p.z+390)<4.6||abs(p.z+53)<4.631);
      const apron=side>0&&i<10;
      if(!apron&&!deckAccess&&i%48<40){
        const left=shore(p,side,3.338),right=shore(near,side,3.338);
        n.pole(xyz(left,h+1.094),xyz(right,h+1.094),.041,0x997c5f,oak,6);
        n.face(xyz(left,h+.157),xyz(right,h+.157),xyz(right,h+1.063),xyz(left,h+1.063),0xa9c8d1,lowE);
        if(i%2===0)n.panel(left[0],h+.568,left[1],.067,1.096,.067,gun,steel);
        railBody(left,right,.092,h,h+1.147);
      }
      if(i%13===3&&abs(mid[1]+382)>11&&abs(mid[1]+304)>13&&abs(mid[1]+162)>8&&!deckAccess){
        const pos=shore(p,side,apron?7.135:3.422);
        parkLamp(...pos,1.207,h);
        for(let t=0;t<4;t++){
           const u=shore(items[min(items.length-1,i+t)],side,(apron?7.68:0)+rand(.351,1.993));
           plant(...u,rand(.53,1.26),i%5)
        }
      }
      if(i%4===0&&!deckAccess){
        const v=shore(p,side,(apron&&i>0?8.02:0)+rand(-.262,2.23));
        if(i%16===0)crag(...v,1.02,.538,.81,rand(-1.031,.986));
        else plant(...v,rand(.56,1.573),i%5)
      }
      if(i%9===0&&outside(...shore(p,side,12.05),4.83)){
        const t=shore(p,side,11.348);
        if(abs(t[1]+382)<18||abs(t[1]+304)<18||abs(t[1]+162)<17)continue;
        if(parks.some(({bounds:[x0,x1,z0,z1]})=>t[0]>x0-4&&t[0]<x1+4&&t[1]>z0-4&&t[1]<z1+4))continue;
        if(t[0]<954&&t[1]>-109||!outside(...t,4.9))continue;
        tree(...t,rand(6.46,9.371))
      }
   }
   return points
 }
 function landing(key,name,p,side=-1){
    const y=.597,m=cell(p.x,p.z),n=cell(p.x,p.z,1);
    const sideAt=(d,w=0)=>[p.x+side*p.dz*(p.r+d)+p.dx*w,p.z-side*p.dx*(p.r+d)+p.dz*w];
    const a=Math.atan2(p.dx,p.dz);
    const start=sideAt(5.247);
    // The loop ends short of the top stair on this splayed shore.
    // A landing slab closes the gap to the same six treads on the lake.
    if(key==='canalLake'){
      block(...sideAt(4.337),2.084,4.693,.571,quay,0xcab796,ipe,'slab',a);
      for(let t of [3.412,5.053]){
        const [x,z]=sideAt(t);
        n.panel(x,quay+.011,z,.066,.019,4.683,bronze,steel,0,[0,a,0])
      }
    }
    // A switch in material announces the six low steps to the floating pontoon.
    for(let i=0;i<6;i++){
       const t=sideAt(2.94-.739*i),h=lerp(quay,y,(i+1)/6);
       block(...t,.793,4.693,-.169,h,0xcab796,ipe,'slab',a);
       const front=sideAt(2.602-.739*i);
       n.panel(front[0],h+.009,front[1],.061,.017,4.677,0xe1c595,brushed,0,[0,a,0])
    }
    const mid=sideAt(-2.955);
    block(...mid,3.855,7.779,-.182,y,0xb59772,ipe,'slab',a);
    for(let j of [-1,1]){
       const v=sideAt(2.95,j*2.211),u=sideAt(-1.237,j*2.211);
       const lo=y+.882,hi=quay+.854;
       n.pole(xyz(v,hi),xyz(u,lo),.054,copper,brushed,8);
       for(let t of [0,.5,1]){
         const pos=mix2(v,u,t);
         post(pos,-.184,lerp(hi,lo,t)+.202,.047,gun,steel)
       }
       railBody(v,u,.089,0,hi);
       for(let d of [-4.227,-1.314]){
         const k=sideAt(d,j*3.428);
         if(key==='canalNorth')splashPile(k,.149,1.301,true);
         else{
           post(k,-1.5,2.801,.149,gun,steel);
           n.disc(k[0],1.337,k[1],.153,.087,white,lum,10);
           glow(k[0],1.374,k[1],.513)
         }
       }
       const q=sideAt(-4.791,j*1.825);
       n.panel(q[0],.421,q[1],.319,.271,2.314,gun,plain,.081,[0,a,0])
    }
    if(key==='canalNorth'){
       const close=cell(...mid,2);
       for(let i=-13;i<=13;i++){
         strip2(close,sideAt(-4.84,i*.281),sideAt(-1.074,i*.281),.016,y+.009,0x785c42,steel)
       }
       for(let s of S){
         const at=(w,h)=>xyz(sideAt(-4.609,s*2.526+w),h);
         n.pole(at(-.142,y+.132),at(.142,y+.132),.044,zinc,steel,7);
         for(let j of S)n.pole(at(.059*j,y),at(.069*j,y+.143),.03,gun,steel,6);
         const line=[-4.227,-3.652,-2.823,-1.829,-1.314].map((t,i)=>xyz(sideAt(t,s*3.428),1.088-.233*sin(PI*i/4)));
         n.pipe(line,.026,0xe6d5af,steel,5,12);
         railBody(sideAt(-4.227,s*3.428),sideAt(-1.314,s*3.428),.064,y,1.133);
         n.pole(xyz(sideAt(-4.874,s*3.759),.142),xyz(sideAt(-4.874,s*3.759),y+.047),.104,gun,steel,7);
         for(let t of [-4.227,-1.314]){
           const [x,z]=sideAt(t,s*3.428);
           n.disc(x,1.083,z,.164,.123,0xc7aa80,ipe,10);
           n.disc(x,.716,z,.186,.144,teal,steel,10)
         }
       }
    }
    const plaque=sideAt(6.824,4.181);
    block(...plaque,.194,1.782,1.681,3.564,navy,steel,'sign',a,1);
    const pos=sideAt(6.704,4.181);
    label(...[pos[0],2.989,pos[1]],name,'K A Y A K   /   0'+(piers.length+1),1.707,a+PI*.5);
    const dest={key,name,p,mid,bow:sideAt(-7.36),start,y,side};
    piers.push(dest);
    return dest
 }
 function banks(){
   const l=promenade(-1),r=promenade(1);
   const first=landing('canalNorth','上游艇埠',riverAt(-390));
   const last=landing('canalSouth','南湾艇埠',riverAt(-53));
   const link=(side,z)=>riversides[side].points.reduce((a,b)=>abs(a[1]-z)<abs(b[1]-z)?a:b).slice(0,2);
   // These short paths do not require crossing a traffic lane or a park pond.
   path([[950.89,-401],[1008,-401],[1050,-401],first.start],3.092,1.771);
   path([[1190.98,-400],[1173,-400],link(1,-399)],2.994,1.775);
   path([[1035,-345],link(0,-345)],3.21,1.749);
   path([[1011,-328],[1029,-327],link(0,-326)],2.842,1.725);
   path([[950.89,-222],[978,-222],link(0,-228)],3.588,1.743);
   path([[950.89,-121],link(0,-119)],2.613,1.729);
   path([[950.906,-109.553],[952.41,-88.9],[948.69,-76.2],last.start],2.631,1.735);
   path([[1110,-210],link(1,-211)],3.042,1.733);
   path([[1037,-100],link(1,-104)],3.201,1.728);
 }


 // Leaf-shaped roofs, laminated screens and fitted seats. Local +Z is
 // the open bay facing the water; all solids remain in world coordinates.
 function bench(x,z,a,name='树荫下歇脚',y=walk){
   const q=(u,v)=>ofs([x,z],a,u,v),m=cell(x,z,1),n=cell(x,z,2);
   const board=(b,u,v,h,w,d,t,k,mat=steel,roll=0)=>{
     let p=q(u,v);b.panel(p[0],y+h,p[1],w,t,d,k,mat,0,[roll,a,0])
   };
   for(let i=0;i<6;i++)board(m,0,-.334+.13*i,.464,3.219,.117,.075,i%2?0xa88b68:0x916f54,ipe);
   for(let i=0;i<4;i++)board(m,0,-.382-i*.018,.569+.123*i,3.221,.074,.098,bark,oak,-.119);
   for(let s of S){
     board(m,s*1.163,-.014,.208,.122,.581,.436,gun);
     board(m,s*1.163,-.366,.652,.083,.117,.751,gun,steel,-.13);
     board(n,s*1.462,.054,.589,.057,.059,.306,gun);
     board(n,s*1.462,-.026,.739,.069,.547,.041,copper,brushed)
   }
   bodyAt(x,z,3.227,.866,y-.183,y+1.048,'seat',a/rad);
   shade(x,z,4.418,2.271,y+.018);
   const stand=q(0,1.122),label='坐下 · '+name;
   const action=touch(stand[0],y,stand[1],1.584,label,()=>{
     const seat=q(state.seat?.572:-.572,.037),origin=PI-a;
     const look=q(0,2.08),eye=q(1.93,2.33),target=new V(seat[0],y+.907,seat[1]);
     let photo=false;
     const s={kind:'canalBench10',title:'休息',pad:true,
       buttons:[['KeyE','起身',()=>Trips.leave(true)],['KeyC','换视角',()=>{photo=!photo;optics.reset()}],
        ['KeyR','补水',()=>Life9.service('refill')],['Space','合影',()=>Trips.snapshot(name),'main']]};
     s.tick=(dt,j)=>{
       const f=R8.smooth(0,.471,s.t),o=s.origin;
       P.x=lerp(o.x,seat[0],f);P.y=lerp(o.y,y+.074,f);P.z=lerp(o.z,seat[1],f);
       s.pan=clamp(s.pan+j.h*dt,-PI,PI);s.tilt=clamp(s.tilt+j.v*dt,-1.034,.841);
       P.yaw=o.yaw+shortAngle(origin-o.yaw)*f+s.pan;P.pitch=-.09+s.tilt;
       Trips.status(name,'环顾水岸 · 补水 · 与同伴合影')
     };
     s.lens=()=>photo?Trips.gaze(new V(eye[0],y+1.581,eye[1]),target,56):
       Trips.camera(P.x,P.y+1.227,P.z,P.yaw,P.pitch,65);
     s.cast=t=>{
       if(!photo)return;
       const person=partnerModels[state.seat];person.root.visible=true;
       person.root.position.set(P.x,P.y,P.z);person.root.rotation.set(0,a,0);
       person.pose(t,0,false,'休息')
     };
     s.free=()=>{partnerModels[state.seat].root.visible=false};
     Trips.begin(s)
   });
   seats.push(action)
 }
 function shelter(x,z,a,mode,name){
   const m=cell(x,z),n=cell(x,z,1),d=cell(x,z,2),C=[navy,0x396f79,0x2a547b][mode];
   const base=walk+.039,A=6.517,B=4.036;
   const pt=(u,v)=>ofs([x,z],a,u,v),p=(u,h,v)=>xyz(pt(u,v),base+h);
   const panel=(b,u,v,h,w,t,len,c,mat=steel,solid=false)=>{
      const q=pt(u,v);
      b.panel(q[0],base+h,q[1],w,t,len,c,mat,0,[0,a,0]);
      if(solid)bodyAt(...q,w,len,base+h-t/2,base+h+t/2,solid,a/rad)
   };
   panel(m,0,.014,-.204,13.69,.408,8.447,0xb9a389,ipe,'slab');
   panel(n,0,3.941,.014,13.609,.021,.094,copper,brushed);
   shade(x,z,16.42,11.48,base+.018);
   for(let s of S){
     for(let v of [-2.91,1.696]){
        const q=pt(s*5.572,v);
        post(q,base,3.77,.121,gun,steel,'post',1);
        n.disc(q[0],base+.515,q[1],.181,1.04,frost,stone,10);
        n.disc(q[0],base+1.023,q[1],.193,.059,copper,brushed,10);
        for(let j of S)m.pole(p(s*5.57,2.451,v),p(s*5.543+j*.895,3.736,v+j*.91),.078,mist,steel,7)
     }
     // The return walls stop short of both side paths.
     panel(n,s*5.521,-1.733,1.629,.067,3.243,2.399,0x87b4c7,lowE,'glass');
     panel(n,s*5.532,-.531,1.631,.092,3.273,.083,gun);
     panel(n,s*3.042,-2.934,1.076,4.809,2.174,.09,0x95b2c0,lowE,'glass');
     for(let i=0;i<14;i++){
        const u=s*(.68+.355*i);
        panel(n,u,-2.998,1.699,.074,3.393,.146,i%2?0xae906b:0x957457,oak)
     }
     panel(n,s*3.083,-2.927,.13,5.043,.244,.311,chalk,stone,'wall');
     panel(n,s*3.083,-2.923,2.175,5.077,.059,.108,copper);
     bench(...pt(s*3.147,-1.392),a,name+' · 临水座',base);
     const q=pt(s*4.51,1.171);
     nursery.pot(q[0],base,q[1],.449,s<0?'fig':'palm');
     bodyAt(...q,.778,.778,base,base+.784,'planter');
     // Perforated pendant with a globe and its bronze stem.
     const t=pt(s*3.971,.11);
     d.disc(t[0],base+3.081,t[1],.014,1.045,gun,steel,7);
     d.bulb(t[0],base+2.533,t[1],.244,.268,.244,amber,lum);
     glow(t[0],base+2.541,t[1],.551)
   }
   // The cases live in the shallow return between the existing banquette
   // and the fins, leaving the 1.54 m opening and both lateral walks free.
   // Vessels and castings share the two existing local cell batches.
   const seatWall=['茶器 · 提梁与茶盏','风谱 · 悬管与风舵','鹭洲 · 浅水觅食'][mode];
   for(const s of S){
      const axis=s*3.05,q=pt(axis,-2.46),tone=[0x1e6460,0x264768,0x305458][mode];
      const vert=(u,h,v=0)=>p(axis+u,h,-2.46+v);
      const bar=(u,h,v,w,t,l,c,mat=brushed,batch=d)=>panel(batch,axis+u,-2.46+v,h,w,t,l,c,mat);
      const wire=(pts,r,c,mat=brushed,steps=12)=>d.pipe(pts.map(t=>vert(...t)),r,c,mat,6,steps);
      const dot=(u,h,v,r,t,c,mat=steel)=>d.disc(...vert(u,h,v),r,t,c,mat,14);
      const form=(u,h,v,ring,col,mat=plain)=>Finish10.spin(d,...vert(u,h,v),ring,col,mat,16);
      const pearl=0xf3ede0,clay=0xa25339;
      bodyAt(...q,3.39,.693,base,base+2.43,'cabinet',a/rad);
      bar(0,.528,-.027,3.278,1.044,.568,0x594536,ipe,n);
      bar(0,1.728,-.255,3.345,1.37,.069,tone,oak,n);
      bar(0,1.075,0,3.384,.101,.683,0xd8c3a1,stone,n);
      for(const k of S){
         bar(k*1.65,1.751,0,.06,1.318,.641,copper,brushed,n);
         bar(k*.838,.61,.265,1.574,.808,.045,tone,ipe,n);
         bar(k*.19,.83,.302,.206,.027,.048,copper)
      }
      bar(0,2.385,0,3.391,.09,.663,gun,steel,n);
      bar(0,2.331,.201,3.232,.02,.047,amber,lum);
      if(mode===0){
         // Unglazed teapot with a conical pourer, bent reed bail and
         // closed lid. The tea bowls have a foot, lip and inner glaze.
         const u=-.422*s;
         form(u,1.126,.02,[[0,0],[.151,0],[.177,.037],[.232,.124],[.24,.24],[.194,.334],[.12,.372],[.12,.409],[.097,.412],[.096,.361],[0,.35]],s>0?clay:0x899b7b);
         form(u,1.54,.02,[[0,0],[.14,0],[.146,.025],[.075,.059],[.03,.061],[.042,.083],[.031,.107],[0,.113]],s>0?0x74342a:0xc2b590);
         const pour=[[u+.155*s,1.282,.02],[u+.296*s,1.345,.024],[u+.376*s,1.473,.028],[u+.46*s,1.496,.029]];
         const rim=(i,j)=>{
            const [x,h,v]=pour[i],a=TAU*j/12,t=[.082,.067,.044,.049][i];
            return vert(x-s*.56*cos(a)*t,h+.83*cos(a)*t,v+sin(a)*t)
         };
         for(let i=0;i<3;i++)for(let j=0;j<12;j++)d.face(rim(i,j),rim(i+1,j),rim(i+1,j+1),rim(i,j+1),s>0?clay:0x899b7b,plain);
         const arc=height=>Array.from({length:9},(_,i)=>[u-.218*cos(PI*i/8),1.413+height*sin(PI*i/8),.021]);
         wire(arc(.54),.023,copper);wire(arc(.54).slice(2,7),.033,0xd8ab63,ipe);
         for(let j=0;j<3;j++){
            const x=(.253+.317*j)*s;
            dot(x,1.137,.059,.133,.022,0xb79567,ipe);
            form(x,1.149,.059,[[.053,0],[.058,.018],[.091,.055],[.113,.133],[.103,.137],[.08,.067],[.044,.042],[0,.041]],pearl);
            dot(x,1.239,.059,.089,.006,0xa96632,plain)
         }
         for(let j=0;j<2;j++){
            const x=-s*(1.433-.347*j),t=.57-.117*j;
            dot(x,1.126+t/2,-.037,.153,t,j?navy:tone,steel);
            dot(x,1.139+t,-.037,.161,.041,copper);
            dot(x,1.096+t,-.037,.157,.013,pearl,plain)
         }
      }else if(mode===1){
         // Split vane pivot and a tuned set of freely hanging tubes.
         const u=.879*s;
         dot(u,1.159,0,.19,.066,gun);dot(u,1.583,0,.019,.848,copper);
         for(let j=0;j<3;j++)dot(u,1.895+j*.056,0,.054,.024,pearl);
         bar(u,1.907,0,.94,.019,.021,copper);
         for(let k of S){
            const z=k*.063;
            d.face(vert(u+.164*s,1.925),vert(u+.464*s,2.063,z),vert(u+.435*s,1.769,z),vert(u+.164*s,1.883),k<0?copper:pearl,steel)
         }
         d.face(vert(u-.36*s,2.012),vert(u-.669*s,1.906),vert(u-.36*s,1.806),vert(u-.36*s,1.901,.012),copper,brushed);
         for(let j=0;j<9;j++){
            const x=s*(.018-.175*j),top=2.141+.061*sin(j*1.11),t=.302+.044*(s>0?j:8-j);
            dot(x,(2.337+top)/2,0,.006,2.337-top,gun);
            form(x,top-t,0,[[.05,0],[.056,.012],[.056,t-.014],[.053,t],[.046,t],[.046,.012],[.05,0]],j%3?copper:pearl,brushed);
            dot(x,top-.082,0,.057,.013,tone)
         }
         for(let k of [-1.145,-.105])bar(k*s,1.187,.155,.052,.122,.085,copper);
         wire([[-1.38*s,1.256,.155],[-.705*s,1.256,.155],[.233*s,1.256,.155]],.013,0x956646,ipe);
         d.bulb(...vert(.233*s,1.26,.155),.064,.061,.06,pearl,plain)
      }else{
         // Two elevations of an egret. The long neck is swept through
         // distinct feeding and resting poses, with a split, tapered bill.
         const u=-.321*s;
         for(let k of S){
            const x=u+k*.11,dx=k*(s>0?.092:.041);
            wire([[x,1.56,0],[x+dx*.44,1.33,0],[x+dx,1.12,0]],.016,gun,steel);
            d.bulb(...vert(x+dx*.44,1.33,0),.024,.025,.025,gun,plain)
         }
         d.bulb(...vert(u,1.572,0),.318,.169,.116,pearl,plain,[0,a,0]);
         for(let i=0;i<6;i++){
            const x=u-s*(.082+.041*i);
            d.bulb(...vert(x,1.535+.016*i,.081),.169-.009*i,.036,.041,i%2?0xc5d8d7:pearl,plain,[0,a,0])
         }
         const neck=s>0?[[.145,1.56],[.379,1.68],[.197,1.939],[.248,2.147],[.375,2.174]]:
              [[.132,1.58],[.366,1.655],[.412,1.88],[.58,1.85],[.765,1.55]];
         wire(neck.map(([x,h])=>[u+s*x,h,0]),.057,pearl,plain,22);
         const [dx,h]=neck.at(-1),x=u+dx*s;
         d.bulb(...vert(x,h,0),.119,.077,.075,pearl,plain,[0,a,0]);
         d.bulb(...vert(x+.017*s,h+.016,.072),.015,.015,.013,gun,plain);
         for(let k of S)d.face(vert(x+.059*s,h+.029,.027*k),vert(x+.434*s,h-(s<0?.326:.024)),vert(x+.084*s,h-.039,.026*k),vert(x+.062*s,h-.014,.029*k),0xe2a640,brushed);
         for(let j=0;j<13;j++){
            const r=Math.sin(j*17.4+s);
            const t=1.23+.218*r,y=1.461+.491*Math.abs(r);
            wire([[-s*t,1.112,-.063],[-s*t,1.243,-.063],[-s*(t+.119*r),y,-.095]],.009,0x77906a,oak,6);
            d.bulb(...vert(-s*(t+.119*r),y,-.095),.019,.088,.023,0xbc8854,plain)
         }
      }
      for(const k of S)bar(.493*k,2.462,.119,.024,.131,.028,copper);
      const tag=vert(0,2.576,.152);
      label(...tag,seatWall,['J A D E   /   T E A','B R E E Z E   /   V A N E','R E E D S   /   E G R E T'][mode],1.451,a,true)
   }
   const roof=(t,k,lower=0)=>{
      const u=(2*t-1)*A*1.092;
      const d=4.514+.651*sin(t*PI);
      const r=mode===0?.52*(cos(2*t*PI)+.064):mode===1?.911*sin(PI*t):.821*Math.pow(t*2-1,2);
      return p(u,3.798+r+.19*k+lower,d*k)
   };
   for(let i=0;i<34;i++){
      const t=i/34,q=(i+1)/34;
      m.face(roof(t,-1),roof(t,1),roof(q,1),roof(q,-1),mode===0?zinc:chalk,steel);
      m.face(roof(t,-1,-.212),roof(q,-1,-.212),roof(q,1,-.212),roof(t,1,-.212),i%4?0xb69774:0x9f8469,oak);
      for(let k of S){
        m.face(roof(t,k),roof(q,k),roof(q,k,-.238),roof(t,k,-.238),C,steel);
        n.pole(roof(t,k,-.248),roof(q,k,-.248),.024,amber,lum,5)
      }
      n.pole(roof(t,-1,-.222),roof(t,1,-.222),.049,0x9d805c,oak,5)
   }
   for(let k of [0,1])m.face(roof(k,-1),roof(k,1),roof(k,1,-.219),roof(k,-1,-.219),C,steel);
   bodyAt(x,z,14.21,9.815,base+2.832,base+4.731,'roof',a/rad);
   const h=2.817;
   panel(n,0,2.672,h,3.79,.947,.141,C,steel);
   const q=pt(0,2.75);
   label(q[0],base+h,q[1],name,['J A D E   /   0 1','B R E E Z E   /   0 2','E G R E T   /   0 3'][mode],3.58,a);
   for(let s of S)n.pole(p(s*1.32,h,2.67),p(s*1.32,4.06,2.67),.025,copper,brushed,6)
 }


 // Each pond has its own shore material. The lip follows the surveyed
 // waterline and stops at the boat stair, leaving a shallow beach to swim.
 function lakeEdge(polygon,j){
   for(let i=0;i<polygon.length;i++){
      const a=polygon[i],b=polygon[(i+1)%polygon.length],x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
      if(j===2&&x<1056&&z> -115&&z< -102)continue;
      const h=groundY(x,z);
      if(i%21<11){
        const m=cell(x,z);
        m.face(xyz(a,-.26),xyz(b,-.26),xyz(b,.224),xyz(a,.224),0x999f96,stone);
        lineBox(cell(x,z,1),a,b,.355,.199,.269,j?0xc2bca7:0xb9afa1,stone);
        bodyAt(x,z,.347,length(a,b)+.051,-.276,.259,'slab',toward(a,b)/rad)
      }
      if(i%3===0)plant(x,z,rand(.381,.813),(j+i)%5,h+.083);
      if(i%21>11&&i%3===1)crag(x,z,.631,rand(.244,.611),.584,rand(-1.21,.875),h+.048);
      if(i%7!==2)continue;
      // Hand-bent reed blades and seed heads reach just over the top lip.
      const m=cell(x,z,2);
      for(let k=0;k<9;k++){
        let q=k*2.517+i,d=rand(.262,.588),b=[x+cos(q)*d,h+.01,z+sin(q)*d];
        const t=rand(.628,1.386),gx=.254*cos(q),gz=.266*sin(q);
        const p=(s,w)=>[b[0]+gx*s*s+w*gz,b[1]+s*t,b[2]+gz*s*s-w*gx];
        m.face(p(.01,.084),p(.56,.073),p(.56,-.073),p(.01,-.084),k%2?0x617739:0x85994b);
        m.face(p(.56,.073),p(1,.005),p(1,-.005),p(.56,-.073),0x9ba454);
        if(k%5===2)m.pole(p(.862,0),p(1.173,0),.019,0xae8557,plain,5)
      }
   }
 }
 function ringWalk(name,points,wide=3.671){
   path(points,wide,walk,0xdacab2);
   strolls.push({name,points:points.map(p=>[...p,walk]),circuit:true});
   for(let i=1;i<points.length;i++){
     const a=points[i-1],b=points[i],rot=toward(a,b),k=length(a,b);
     const m=cell(...a,1);
     const u=wide*.5-.198;
     for(let v of [-u,u])lineBox(m,ofs(a,rot,v),ofs(b,rot,v),.112,walk+.002,walk+.022,mist,stone);
     for(let q=1;q<k-1;q+=2.378){
       const p=d=>ofs(a,rot,d,q);
       lineBox(cell(...a,2),p(-u),p(u),.019,walk,walk+.012,0x9e9788,plain)
     }
   }
 }
 function sign(x,z,y,name,sub,rot=0){
   const m=cell(x,z,1),q=(u,v)=>ofs([x,z],rot,u,v);
   block(x,z,4.318,.412,y-.229,y+1.783,0x354d59,stone,'sign',rot,1);
   m.panel(x,y+1.791,z,4.381,.039,.441,copper,brushed,0,[0,rot,0]);
   let a=q(0,.211);
   label(a[0],y+1.052,a[1],name,sub,3.624,rot);
   for(let i of S){
     let b=q(i*1.941,.237);
     m.panel(b[0],y+.961,b[1],.041,1.299,.042,amber,lum);
     plant(...q(i*2.617,0),.89,i+3,y)
   }
 }
 function parklands(){
   lakes.forEach(lakeEdge);
   ringWalk('曲玉环湖路',[[975,-343],[975,-356],[989,-361.7],[1013,-361.4],[1031,-356],
     [1036,-345],[1031,-332],[1014,-325],[989,-325.1],[975,-332],[975,-343]]);
   shelter(967.593,-343,PI*.5,0,'曲玉亭');
   path([[950.89,-343],[975,-343]],3.011,walk-.013);
   path([[975,-356],[971,-363],[971,-375.09]],3.279,walk+.011);
   path([[992,-325],[992,-312.66]],3.07,walk+.007);
   path([[1035.8,-345],[1057,-345]],3.711,walk+.01);
   mountain(1023.6,-337.21,.949);mountain(990.36,-352.54,.639);
   mountain(1006.8,-341.61,.884);
   for(let [x,z] of [[997,-337.7],[989,-341.7],[1015,-348.6],[1009,-345.24]])lilies(x,z);
   for(let [x,z,h] of [[963,-360,8.1],[978,-364,7.7],[992,-365.7,9.18],[1023,-364,7.47],[1037,-356,11.1],
     [1042,-337,8.64],[1019,-322,9.27],[983,-320,7.8],[964,-324,10.3]])tree(x,z,h);
   bench(992,-363.87,0,'松影长椅',ground+.039);bench(1007,-322.65,PI,'曲玉看石',ground+.044);
   sign(965.596,-354.048,ground,'曲 玉 园','J A D E   /   G A R D E N',PI*.43);
   for(let [x,z] of [[976.3,-339],[993,-359.8],[1034.24,-344],[1003,-326.6]])parkLamp(x,z);
   const cp=at(972.351,-343,walk-.012);
   mark('canalJade','曲玉园',cp,1.498,-.074,'湖岸石径、叠石和茶亭。可以坐下赏景，或沿堤前往上游艇埠。',()=>tour(0));
   touch(cp.x,cp.y,cp.z,2.276,'曲玉园 · 看湖岸导览',()=>tour(0));

   ringWalk('听风园步道',[[1121.6,-212],[1122,-227],[1132,-237.3],[1149,-240.1],[1166.5,-228.4],
     [1170.64,-214],[1171.6,-201],[1160,-189.1],[1135,-189.6],[1120,-196.9],[1121.6,-212]]);
   shelter(1175.178,-214,-PI*.5,1,'汀风堂');
   path([[1170.64,-214],[1190.98,-214]],2.94,walk-.006);
   path([[1149,-240],[1173,-239],[1190.98,-239]],3.446,walk+.012);
   path([[1133.55,-189.6],[1130,-176],[1130,-165.64]],3.619);
   path([[1121.6,-212],[1107,-210]],3.171);
   mountain(1156.618,-225.681,.821);
   mountain(1137,-195.393,.781);
   for(let [x,z] of [[1158,-205],[1145,-222],[1133.69,-205.94]])lilies(x,z);
   bench(1119.35,-221,PI*.5,'听风望月',ground+.043);
   bench(1169.77,-192.681,-PI*.636,'候鸟廊',ground+.054);
   for(let [x,z,h] of [[1116,-231,8.22],[1131,-243,10.319],[1159,-239,9.767],[1178,-231,9.132],
     [1181,-202,9.172],[1175,-193.92,7.361],[1160,-183.04,9.24],[1115,-196,8.262],[1111,-218,9.661]])tree(x,z,h);
   sign(1174.013,-182.493,ground,'听 风 园','B R E E Z E    /    C O U R T',PI*.431);
   for(let [x,z] of [[1123,-216],[1146,-238.6],[1168.9,-216.8],[1153,-191.13],[1133,-192.76]])parkLamp(x,z);

   ringWalk('鹭影湖栈道',[[1042,-109],[1044,-122],[1055,-129],[1077,-128.96],[1102,-138.694],[1124,-135.65],
     [1143,-122],[1147.36,-105.35],[1142.711,-88.91],[1120,-78.73],[1106,-78.12],
     [1084,-70.43],[1062,-75.079],[1047.3,-90.13],[1042,-109]],4.283);
   shelter(1153.726,-105.35,-PI*.5,2,'鹭影台');
   path([[1147.36,-105.35],[1169,-105.35],[1190.98,-105.35]],3.629);
   path([[1143,-122],[1152,-131],[1152,-158.36]],3.918);
   path([[1080,-128.96],[1076,-137.373],[1076,-158.36]],3.513);
   path([[1044,-101],[1034,-100]],3.468);
   mountain(1112.698,-119.34,1.377);mountain(1125.877,-91.532,.872);
   mountain(1076.25,-117.184,.718);
   for(let [x,z] of [[1065,-112],[1081,-88.35],[1114,-98.12],[1129,-111.3],[1103,-121.613]])lilies(x,z);
   for(let [x,z,h] of [[1039,-121,8.62],[1050,-134,9.162],[1061,-136.3,8.756],[1088,-139,8.312],
     [1117,-141,12.68],[1132,-136,10.27],[1156.66,-126.71,9.03],[1155,-92,11.373],
     [1138.28,-80,8.314],[1101,-72,10.64],[1088,-65,7.374],[1065,-70,9.71],[1039.8,-92,8.617]])tree(x,z,h);
   sign(1158.27,-135.851,ground,'鹭 影 湖','E G R E T    /    L A K E',PI*1.05);
   for(let [x,z] of [[1044.3,-105.89],[1057.944,-130.73],[1093.7,-137.181],[1128,-134.259],
     [1149.71,-109],[1140,-89.64],[1116.237,-80.43],[1089,-70.13],[1062,-77.8]])parkLamp(x,z);
   bench(1080,-68.364,PI,'湖岸看日落',ground+.053);
   bench(1105.2,-141.461,0,'湖畔书座',ground+.057);
   bench(1036,-114.36,PI*.423,'迎客台',ground+.04);
   landing('canalLake','鹭影湖艇台',{x:1092,z:-108.711,r:43,dx:0,dz:1},-1)
 }
 function tour(k){
   const text=['两岸步道沿河穿过三座桥。茶亭和岸边都可以坐下看水。','到南侧的风标台，转动三层风叶，让三颗金色指针同时对准灯带。','沿栈道绕湖，或从西岸艇台下水。天然水道和园内静水湖各有自己的航线。'][k];
   Trips.pick(parks[k].name,text,[
      ['上游艇埠','手动划过三座桥',()=>warpTo('canalNorth')],
      ['曲玉亭','茶亭、叠石与睡莲',()=>warpTo('canalJade')],
      ['听风园','操作湖畔风标',()=>warpTo('canalWind')],
      ['鹭影湖','在静水区练习划艇',()=>warpTo('canalLake')],
      ['南湾艇埠','穿过三桥去北湾',()=>warpTo('canalSouth')]
   ])
 }


 let voyage=null;
 function launch(d,circuit=false){
   const facing=d===piers[2]?PI*.5:Math.atan2(d.p.dx,-d.p.dz)+(d===piers[1]?PI:0);
   const savedBoat=myBoat;
   for(let f of state.seat?[1,-1,0]:[-1,1,0]){
     myBoat={x:d.bow[0]+d.p.dx*f*1.589,z:d.bow[1]+d.p.dz*f*1.589,yaw:facing};
     if(!boatCanGo(myBoat.x,myBoat.z))continue;
     boardBoat();
     if(!state.boat)break;
     if(circuit){
       const route=d===piers[2]?[[1081,-100],[1118,-108],[1094,-94],[1058,-108]]:
         [riverAt(-382),riverAt(-304),riverAt(-162)].map(p=>[p.x,p.z]);
       if(d===piers[1])route.reverse();
       voyage={route,index:0,time:0,lake:d===piers[2]};
       toast('沿视线划艇 · '+(voyage.lake?'绕过湖中的红白浮标':'顺着河道从三座桥下通过'),3.9)
     }
     return true
   }
   myBoat=savedBoat;toast('请等同伴离开下水口再登艇。');return false
 }
 function marina(){
   for(const d of piers){
      const lake=d===piers[2],name=lake?'鹭影湖公园':d.name;
      const menu=()=>Trips.pick(name,(lake?'鹭影湖 · 静水练习区':EstuaryFlow10.gauge(1))+'。两人可分别登艇，转向后前进，按互动键下艇。',[
        [lake?'湖心绕标':'三桥穿行',lake?'从西岸出发，依次接近湖中四个浮标。':'从弧桥到斜拉桥，再到轻钢桥。逆向亦可。',()=>launch(d,true),true],
        ['自由划艇','免费使用自己的皮艇。',()=>launch(d)],
        ['三园导览','查看园区与步行路线。',()=>tour(lake?2:0)]
      ]);
      const p=at(...d.mid,d.y);
      mark(d.key,name,p,Math.atan2(d.bow[0]-p.x,p.z-d.bow[1]),-.106,'走到艇台，手动划艇游览。',menu);
      touch(p.x,p.y,p.z,2.47,name+' · 登艇',menu,1.32)
   }
   for(let [x,z] of [[1081,-100],[1118,-108],[1094,-94],[1058,-108]]){
      const m=cell(x,z,1);
      m.disc(x,.136,z,.338,.242,red,steel,13);
      m.disc(x,.371,z,.199,.289,white,plain,10);
      m.disc(x,.651,z,.107,.352,red,steel,10);
      m.disc(x,.839,z,.102,.067,amber,lum,10)
   }
   game.tick((t,dt)=>{
     if(!voyage)return;
     if(!state.boat){voyage=null;return}
     voyage.time+=dt;
     let [x,z]=voyage.route[voyage.index];
     if(hypot(x-P.x,z-P.z)>(voyage.lake?4.9:15.9))return;
     chime();
     if(++voyage.index===voyage.route.length){
        toast((voyage.lake?'湖心绕标':'三桥穿行')+'完成 · '+voyage.time.toFixed(1)+' 秒',4);voyage=null
     }else toast('已通过 '+voyage.index+' / '+voyage.route.length+'　·　继续划行')
   })
 }
 function windArt(){
    const x=1147,z=-182.47,y=1.789,it=group('听风园 · 湖上风标',root,x,y,z);
    const m=model(it),rings=[];
    block(x,z,9.84,10.86,1.369,y,0xdcded9,stone);
    path([[1147,-186],[1147,-189.74]],3.154,walk);
    path([[1147,-177.49],[1147,-165.64]],3.334,walk);
    m.disc(0,.235,0,2.97,.461,navy,steel,32);
    m.disc(0,.477,0,2.99,.048,copper,brushed,32);
    m.disc(0,.51,0,2.88,.051,gun,stone,32);
    bodyAt(x,z,5.96,5.96,y,y+1.172,'sculpture');
    for(let i=0;i<3;i++){
       const r=2.431-i*.784,g=group('风叶',it),u=model(g);
       u.hoop(0,.595,0,r,.069,i===1?copper:mist,steel,'y',48);
       for(let j=0;j<8;j++){
         const a=j*PI/4;
         u.panel(r*sin(a),.698,-r*cos(a),.139,.11,.284,j?zinc:amber,j?steel:lum,0,[0,-a,0])
       }
       u.end();rings.push(g);g.rotation.y=PI*.25*(i+2)
    }
    m.panel(0,.71,-2.814,.222,.238,.366,amber,lum);
    m.disc(0,.842,0,.294,.697,blue,steel,16);m.end();
    const play=()=>{
      const vals=[2,3,4],s={kind:'canalWind10',title:'听风园 · 风标盘'};
      let active=0,turns=0,done=false;
      const rotate=j=>{
        if(done)return;
        vals[active]=(vals[active]+j+8)%8;turns++;
        if(vals.every(n=>n===0)){done=true;chime()}
      };
      s.buttons=[['KeyA','左转',()=>rotate(1)],['KeyD','右转',()=>rotate(-1)],
        ['Space','换环',()=>active=(active+1)%3,'main'],['KeyE','离开',()=>Trips.leave(true)]];
      s.tick=()=>{
        for(let i=0;i<3;i++){rings[i].rotation.y=PI*.25*vals[i];rings[i].position.y=active===i?.144:0}
        Trips.status(done?'三环已对齐':('当前 · '+['外环','中环','内环'][active]),done?'共转动 '+turns+' 次　·　E 离开':'将三个亮点都转到正上方　·　空格换环')
      };
      s.lens=()=>Trips.gaze(new V(x,y+9.73+max(0,1-innerWidth/innerHeight)*6,z+1.1),new V(x,y+.55,z),55);
      s.free=()=>rings.forEach(r=>r.position.y=0);
      Trips.begin(s);s.tick()
    };
    const menu=()=>Trips.pick('听风园','让三圈上的金色指针对齐正上方的灯。',[
      ['转动风标盘','方向按钮转动，空格切换圆环。',play,true],['公园导览','看水岸路线。',()=>tour(1)]]);
    mark('canalWind','听风园',at(x,z+4.04,y),0,-.303,'转动环形风标，让金色光点对齐。',menu);
    touch(x,y,z+4.04,2.049,'听风园 · 转动风标盘',menu)
 }


 const links=canalStreets();banks();roadside();parklands();marina();windArt();shoreLinks();
 function finish(){
   for(const q of geoCells.values())q.end();
   for(const g of tubes.values())g.dispose();tubes.clear();
   geoCells.clear();lightPass();shadows();greenery.finish();nursery.finish();
   frame.copy(saved)
 }
 finish();
 return {root,axis,lakes,riversides,piers,reserves,streets:routes,branches,strolls,links,launch,actions:spots10,places,trees,rocks,stops,seats,surface}
})();
