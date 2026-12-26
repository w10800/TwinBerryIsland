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
 const roadbed=R8.finish('晴川 · 洗面沥青',boulders.paint.grit,[.139,.153,.157],4.09,.082,19,0x151819,.96);
 const lum=phong('晴川 · 栏杆暖光',0xffffff,37,0xffedc5,{vertexColors:true,emissive:0xffdda3});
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
     lum.emissiveIntensity=.134+nightMix.value*1.684;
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
   if(x<855||x>1352||z< -419||z> -44)return null;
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
 function rail(p,q,h,k,r=.086,lo=.022,hi=1.164,show=false){
   const m=cell(...mix2(p,q,.5),1),a=xyz(p,h+hi),b=xyz(q,k+hi);
   const bottom=min(h,k)+lo,top=max(h,k)+hi;
   railBody(p,q,r,bottom,top,'rail');
   m.pole(a,b,.048,zinc,steel,7);
   m.pole(xyz(p,h+.139),xyz(q,k+.139),.036,gun,steel,6);
   m.pole(xyz(p,h+.104),a,.044,gun,steel,7);
   if(show)m.face(xyz(p,h+.16),xyz(q,k+.16),xyz(q,k+hi-.036),xyz(p,h+hi-.036),0xa1c5ce,lowE);
   else for(let t of [.31,.489,.663,.842,1.026])m.pole(xyz(p,h+t),xyz(q,k+t),.011,0x657b83,steel,4)
 }
 function elevated(route){
    const {name,points,width:w,walkway,kind}=route,Y=p=>p[2],s=kind==='branch',
        pathOnly=kind==='foot',lengthN=points.length;
    const row=points.map((p,i)=>toward(points[max(0,i-1)],points[min(lengthN-1,i+1)]));
    const v=(i,u,add=0)=>xyz(ofs(points[i],row[i],u),points[i][2]+add);
    for(let i=0;i<lengthN-1;i++){
      const a=points[i],b=points[i+1],x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5;
      const m=cell(x,z),n=cell(x,z,1),A=w/2,L=A-walkway,y1=Y(a),y2=Y(b);
      const thickness=pathOnly?.496:s?.568:.791;
      const band=(lo,hi,h,co,mat=plain,near=false)=>{
        const p=v(i,lo,h),q=v(i+1,lo,h),r=v(i+1,hi,h),t=v(i,hi,h);
        (near?n:m).face(p,q,r,t,co,mat)
      };
      const web=(pos,lo,hi,tint,mat)=>m.face(v(i,pos,lo),v(i+1,pos,lo),v(i+1,pos,hi),v(i,pos,hi),tint,mat);
      const p=v(i,-A),q=v(i+1,-A),r=v(i+1,A),t=v(i,A);
      {
        slope(p,q,r);slope(p,r,t);
        // Segment undersides protect jump/flight without turning the ramp
        // into a series of flat stair treads. Wheelbase is about a metre.
        const lo=min(y1,y2);
        bodyAt(x,z,w-.066,length(a,b)+.041,lo-thickness-.008,lo-.178,'bridge',toward(a,b)/rad)
      }
      m.face(p,q,r,t,pathOnly?0xc6c9bd:0x687a83,pathOnly?stone:roadbed);
      band(-A,A,-thickness,0x9baeb3,stone);
      for(let j of S){
        const edge=j*A;
        web(edge,-thickness,-.078,kind==='arch'?frost:blue,steel);
        web(edge,-.078,.014,white,stone);
        web(edge+j*.009,-.239,-.189,amber,lum);
        if(walkway){
          band(j*L,edge,.054,pathOnly?0xcbba9c:chalk,pathOnly?ipe:stone);
          web(j*L,0,.054,frost,stone)
        }
        if(!pathOnly)band(j*(L-.194),j*(L-.322),.018,white,plain,true);
        const joinMain=kind==='cable'&&x>1124&&x<1161.5;
        const landing=s&&(i<4||i>lengthN-7||route.side*edge>0&&abs(z+304)<12.74);
        if(!joinMain&&!landing){
          const a0=ofs(a,row[i],edge-j*.103),b0=ofs(b,row[i+1],edge-j*.103);
          rail(a0,b0,y1,y2,.092,0,1.184,true);
          if(i%5===3)n.pole(v(i,edge,.224),v(i+1,edge,.224),.023,white,lum,6)
        }
        // Shallow box girders and flanges on the underside.
        const g=j*A*.674;
        web(g,-thickness-.276,-thickness,zinc,steel);
        band(g-.227,g+.227,-thickness-.277,gun,steel);
        if(i%7===0)n.pole(v(i,g,-thickness-.146),v(i+1,edge,-thickness+.081),.061,zinc,steel,6)
      }
      if(!s&&!pathOnly){
        for(let j of S)band(.061*j,.136*j,.016,0xecc374,plain,true);
        if(w>15.8&&i%3===1)for(let j of S)band((L*.5-.076)*j,(L*.5+.076)*j,.018,white,plain,true)
      }
      if(pathOnly)band(-.038,.038,.013,0xb49b72,brushed,true)
    }
    routes.push(route)
 }
 function pier(x,z,width,y,accent=blue){
    const m=cell(x,z),n=cell(x,z,1),B=y-.788;
    const h=B+.311;
    for(let side of S){
      const u=z+side*width*.267;
      const p=[x,u];
      post(p,-1.183,h,1.026,frost,stone,'column',0);
      m.disc(x,.299,u,1.467,1.352,0x7c9698,stone,16);
      n.disc(x,.82,u,1.495,.136,white,stone,15);
      n.disc(x,B-2.03,u,1.067,.174,accent,steel,13);
      m.pole([x,B-2.687,u],[x,B-.356,z+side*width*.436],.431,zinc,steel,8)
    }
    m.panel(x,B-.393,z,2.193,.806,width*.908,frost,stone);
    n.panel(x,B-.592,z,2.213,.164,width*.913,accent,steel);
    bodyAt(x,z,2.187,width*.908,B-.819,B,'bridge')
 }
 function boulevard(l,z,u,v,w=14.2,opts={}){
   const {high=road,wide=2.25,name='街道',stop=false}=opts,d=hypot(u-l,v-z),a=toward([l,z],[u,v]);
   const p=[l,z],q=[u,v],half=w*.5,shoulder=half-wide;
   const ix=(l+u)/2,iz=(z+v)/2;
   const m=cell(ix,iz);
   solidLine(p,q,w,1.472,high,0x65757d,roadbed);
   const strip=(off,width,h,col,mat=plain)=>lineBox(m,ofs(p,a,off),ofs(q,a,off),width,h-.013,h,col,mat);
   for(let k of S){
     strip(k*.079,.065,high+.015,0xffdfa0);
     strip(k*(shoulder-.152),.101,high+.014,white);
     strip(k*(half-wide*.5),wide,high+.043,chalk,stone);
     strip(k*(shoulder+.057),.119,high+.054,mist,stone);
     if(w>15.8)for(let j=0;j+3.17<d;j+=8.31){
       const U=k*shoulder*.5;
       lineBox(cell(...ofs(p,a,U,j+1.5),1),ofs(p,a,U,j),ofs(p,a,U,j+3.17),.111,high,high+.017,white)
     }
   }
   if(stop&&d>17){
     for(let end of [2.38,d-2.38]){
       let count=Math.floor(shoulder/.481);
       for(let i=1-count;i<count;i++){
         const U=i*.463;
         lineBox(cell(...ofs(p,a,U,end),1),ofs(p,a,U,end-1.062),ofs(p,a,U,end+1.062),.267,high+.017,high+.027,white)
       }
     }
   }
   routes.push({name,kind:'street',points:[[l,z,high],[u,v,high]],width:w})
 }
 function seam(x,z,w,d,y=road){
    block(x,z,w,d,1.48,y,0x62737f,roadbed);
    for(let j of S)for(let i of S){
      const u=x+i*w*.5,v=z+j*d*.5;
      cell(u,v,1).panel(u,y+.014,v,2.267,.027,2.267,frost,stone)
    }
 }


 // The three spans are different structures. The northern span hangs from
 // two ribs. The southern footpath is a slender timber-lined steel truss.
 // A paired fan of stays carries the middle route over road and water.
 function twinRibs(){
   const m=cell(1103,-382),n=cell(1103,-382,1);
   for(let s of S){
     const z=-382+s*6.728;
     const p=(t,k=0)=>[1063+80*t,6.42+14.621*4*t*(1-t),z+s*(k-1.204*sin(t*PI))];
     for(let i=0;i<24;i++){
       const a=i/24,b=(i+1)/24;
       m.pole(p(a),p(b),.307,chalk,steel,9);
       n.pole(p(a,.29),p(b,.29),.034,white,lum,6);
       if(i&&i%2===0){
         const q=p(a);
         m.pole(q,[q[0],6.089,z],.057,navy,steel,6);
         n.disc(q[0],6.449,z,.101,.83,blue,steel,8)
       }
       if(s===1&&i>=6&&i<=18&&i%3===0){
         const [x,y,v]=p(a);
         m.pole([x,y,v],[x,y,-764-v],.122,frost,steel,7);
         n.pole([x,y-.184,v],[x,y-.184,-764-v],.031,white,lum,5);
         glow(x,y-.22,-382,.54)
       }
     }
   }
   for(let x of [1063,1143])pier(x,-382,13.8,5.974);
   label(1103,5.458,-374.968,'月 弧 桥','C R E S C E N T    /    0 1',3.319)
 }
 function sail(){
   for(let s of S){
     const x=1084+36.45*s,m=cell(x,-304),n=cell(x,-304,1);
     const y=8.762;
     pier(x,-304,17.43,y,navy);
     // The two inclined forks rise from the side of the carriageway.
     for(let j of S){
       const a=[x,7.821,-304+10.526*j],b=[x+6.044*s,32.69,-304+1.076*j],f=[x+6.593*s,36.84,-304+.813*j];
       const line=(q,t)=>a.map((v,i)=>lerp(v,q[i],t));
       m.pole(a,b,.884,frost,steel,10);
       m.pole(b,f,.591,chalk,steel,10);
       n.pole([a[0]+.799,a[1],a[2]],[b[0]+.798,b[1],b[2]],.127,blue,steel,7);
       n.pole([a[0]-.797,a[1],a[2]],[b[0]-.797,b[1],b[2]],.045,white,lum,6);
       const z=-304+j*9.785;
       m.panel(x,y+1.81,z,2.136,3.977,.943,0xa4b3b7,steel);
       bodyAt(x,z,2.241,1.433,y-.962,y+4.437,'tower');
       for(let t=0;t<6;t++){
         const h=t/5;
         const p=line(b,.548+.427*h);
         for(let k of S){
           const len=k===s?10.11+6.74*t:6.74+5.411*t;
           const xx=x+k*len;
           if(s===1&&k===1&&xx<1151)continue;
           const deck=xx<1044?lerp(road,y,(xx-970)/74):y;
           const v=[xx,deck+.116,j*8.332-304];
           m.pole(p,v,.06,0xc6d9df,steel,5);
           n.pole(v,v.map((p0,u)=>lerp(p0,p[u],.062)),.117,blue,steel,8);
           if(t%2===1)n.disc(xx,deck+.464,-304+8.35*j,.121,.913,white,lum,6)
         }
       }
       for(let i=1;i<=12;i++){
         const p=line(b,i/13);
         bodyAt(p[0],p[2],1.682,1.518,p[1]-1.471,p[1]+1.231,'tower')
       }
       glow(f[0],f[1]+.118,f[2],1.123,.52);
       n.disc(f[0],f[1]+.097,f[2],.346,.266,white,lum,12)
     }
     m.panel(x+6.01*s,32.277,-304,1.261,1.47,3.211,frost,steel);
     m.panel(x+6.592*s,36.22,-304,1.195,.931,2.108,blue,steel);
     bodyAt(x+6.03*s,-304,2.36,4.044,30.918,37.217,'tower')
   }
   for(let x of [1120.45,1157.22,1182.344,1213.88]){
     if(x===1120.45)continue;
     pier(x,-304,17.43,8.762)
   }
   for(let s of S)label(1084,8.345,-304+s*8.75,'银 帆 大 桥','R I V E R    /    0 2',4.023,s<0?PI:0);
   // Continuous curved ramps leave the through deck in both directions.
   for(let side of S){
     const p=(x,v)=>new V(x,0,-304+v*side);
     const bend=new T.CubicBezierCurve3(p(1125.81,7.31),p(1163.7,9.022),p(1181,23.19),p(1189.612,55.3));
     const pts=bend.getSpacedPoints(48).map((q,i)=>[q.x,q.z,8.762-(8.762-road)*R8.smooth(.312,.937,i/48)]);
     elevated({name:side===1?'下城匝道':'上城匝道',kind:'branch',side,width:6.324,walkway:.886,points:pts});
     branches.push(pts);
     for(let i of [13,23,32]){
       const [x,z,y]=pts[i],k=y-ground-.648;
       const m=cell(x,z);
       post([x,z],ground-.042,k,.741,frost,stone,'column',0);
       m.panel(x,y-.843,z,1.663,.648,4.566,zinc,steel,0,[0,toward(pts[i-1],pts[i+1]),0])
     }
     const p1=pts[22];
     glow(p1[0],p1[2]+.514,p1[1]+2.708*side,.54)
   }
 }
 function lightSpan(){
   const m=cell(994,-162),n=cell(994,-162,1);
   for(let s of S){
     const z=-162+3.624*s;
     for(let i=0;i<20;i++){
       const shift=i*2.65;
       const a=[972+shift,5.016,z],b=[973.325+shift,4.23+.246*cos((i-9.5)*.297),z],c=[974.65+shift,5.016,z];
       m.pole(a,b,.117,0x316177,steel,6);m.pole(b,c,.117,0x316177,steel,6);
       const d=b.slice();d[0]+=2.65;
       d[1]=4.23+.246*cos((i-8.5)*.297);
       if(i<19){
          m.pole(b,d,.143,gun,steel,7);
          n.pole([b[0],b[1]+.127,z],[d[0],d[1]+.127,z],.029,white,lum,6)
       }
       if(i%3===0)m.pole(b,[b[0],b[1],-324-z],.112,mist,steel,6);
       bodyAt(b[0],z,2.806,.187,b[1]-.041,5.064,'girder')
     }
   }
   pier(967.832,-162,7.355,4.764);pier(1025,-162,7.355,5.611);
   label(994,5.23,-158.267,'栖 鹭 桥','H E R O N    /    0 3',2.829)
 }
 function canalStreets(){
   const cross=(z,w,a,h,b,c,d,kind,name)=>{
     const startX=kind==='foot'?945+w*.5:951.948;
     boulevard(857,z,939.049,z,w,{stop:true,name});
     seam(945,z,11.86,w);
     if(a>951.9)boulevard(950.902,z,a,z,w,{stop:true,name});
     const route={kind,name,width:w,walkway:kind==='foot'?1.108:w>16?2.37:2.561,points:sampleRoad([[a,z,road],[b,z,h],[c,z,h],[d,z,road]])};
     elevated(route);
     if(d<1198){
       boulevard(d,z,1190.91,z,w,{stop:true,name});
       seam(1198,z,14.16,w);
       boulevard(1205.09,z,1304.1,z,w,{stop:true,name})
     }else{
       if(d<1304.1)boulevard(d,z,1304.1,z,w,{name})
     }
     seam(1310,z,11.87,w);
     return route
   };
   const main=cross(-304,17.412,970,8.762,1044,1222,1296,'cable','银帆大道');
   const north=cross(-382,13.9,1010,5.974,1063,1143,1187,'arch','月弧路');
   const south=cross(-162,7.392,951.47,5.611,972,1025,1077,'foot','栖鹭步道');
   for(let [x,w,name] of [[945,11.846,'榕荫东路'],[1198,14.16,'汀兰大道'],[1310,11.866,'晴川东街']]){
     const sections=[[x===1310?-401:-413,-388.95],[-375.05,-312.706],[-295.294,-165.696],[-158.304,x===945?-111:x===1310?-143:-60]];
     if(x===1198)sections.splice(1,2,[-375.049,-165.696]);
     for(const [u,v] of sections)boulevard(x,u,x,v,w,{high:road+.004,name,stop:v-u>35})
   }
   // Short connections into the two old east-west residential lanes.
   for(let [a,b] of [[-413,-389],[-375,-313],[-295,-166],[-158,-94]])boulevard(859.74,a,859.74,b,5.33,{wide:.673,name:'榕荫里东巷'});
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
 function promenade(side){
   const items=axis.filter(p=>{
      const [x,z]=shore(p,side);
      return z> -411&&z< -49.661&&x>860.77
   });
   const points=items.map(p=>shore(p,side));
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
      if(!deckAccess&&i%48<40){
        const left=shore(p,side,3.338),right=shore(near,side,3.338);
        n.pole(xyz(left,h+1.094),xyz(right,h+1.094),.041,0x997c5f,oak,6);
        n.face(xyz(left,h+.157),xyz(right,h+.157),xyz(right,h+1.063),xyz(left,h+1.063),0xa9c8d1,lowE);
        if(i%2===0)n.panel(left[0],h+.568,left[1],.067,1.096,.067,gun,steel);
        railBody(left,right,.092,h,h+1.147);
      }
      if(i%13===3&&abs(mid[1]+382)>11&&abs(mid[1]+304)>13&&abs(mid[1]+162)>8&&!deckAccess){
        const pos=shore(p,side,3.422);
        parkLamp(...pos,1.207,h);
        for(let t=0;t<4;t++){
           const u=shore(items[min(items.length-1,i+t)],side,rand(.351,1.993));
           plant(...u,rand(.53,1.26),i%5)
        }
      }
      if(i%4===0&&!deckAccess){
        const v=shore(p,side,rand(-.262,2.23));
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
         post(k,-1.5,2.801,.149,gun,steel);
         n.disc(k[0],1.337,k[1],.153,.087,white,lum,10);
         glow(k[0],1.374,k[1],.513)
       }
       const q=sideAt(-4.791,j*1.825);
       n.panel(q[0],.421,q[1],.319,.271,2.314,gun,plain,.081,[0,a,0])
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
   path([[951.48,-401],[1008,-401],[1050,-401],first.start],3.092,1.771);
   path([[1190.41,-400],[1173,-400],link(1,-399)],2.994,1.775);
   path([[1035,-345],link(0,-345)],3.21,1.749);
   path([[1011,-328],[1029,-327],link(0,-326)],2.842,1.725);
   path([[951.59,-222],[978,-222],link(0,-228)],3.588,1.743);
   path([[951.53,-121],link(0,-119)],2.613,1.729);
   path([[946.93,-109.553],[951,-89],last.start],2.631,1.735);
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
   path([[951.69,-343],[975,-343]],3.011,walk-.013);
   path([[975,-356],[971,-363],[971,-374.61]],3.279,walk+.011);
   path([[992,-325],[992,-313.1]],3.07,walk+.007);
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
   path([[1170.64,-214],[1189.91,-214]],2.94,walk-.006);
   path([[1149,-240],[1173,-239],[1190.31,-239]],3.446,walk+.012);
   path([[1133.55,-189.6],[1130,-176],[1130,-166]],3.619);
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
   path([[1147.36,-105.35],[1169,-105.35],[1189.71,-105.35]],3.629);
   path([[1143,-122],[1152,-131],[1152,-157.51]],3.918);
   path([[1080,-128.96],[1076,-137.373],[1076,-157.97]],3.513);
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
      ['南湾艇埠','从海边逆流上行',()=>warpTo('canalSouth')]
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
      const menu=()=>Trips.pick(name,'两人可分别登艇。转向后前进，按互动键下艇。',[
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
    path([[1147,-177.49],[1147,-166.23]],3.334,walk);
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


 const links=canalStreets();banks();roadside();parklands();marina();windArt();
 function finish(){
   for(const q of geoCells.values())q.end();
   geoCells.clear();lightPass();shadows();greenery.finish();nursery.finish();
   frame.copy(saved)
 }
 finish();
 return {root,axis,lakes,riversides,piers,reserves,streets:routes,branches,strolls,links,launch,actions:spots10,places,trees,rocks,stops,seats,surface}
})();
