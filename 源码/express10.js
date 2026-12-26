// Twin Berry Airport Express. Metres, +Z south. Both trains, the walk and
// the alignment of every span follow the same straight / circular survey.
const Express10=(()=>{
 const {group,model,phong,visibility,action,plaque,lerp:L,smooth:S}=R8;
 const previous=frame.clone();setFrame();
 const root=group('晴川 · 机场快线'),A=1274.4,B=2690,R=117,H=9.704,land=1.704;
 const first=1750-A,curve=PI*R/2,across=299-2*R,exit=first+2*curve+across,length=exit+B-1750-2*R;
 const half=4.49,path=7.914,both=[-1,1],piers=[],cars=[],signs=[],gates=[];
 const white=0xf0f1ed,pearl=0xcbdae1,sky=0x6996af,blue=0x2a617f,ink=0x123751,
       dim=0x162b38,zinc=0x7f99a8,gold=0xb79665,cedar=0xaf997c;
 const steel=phong('机场线 · 拉丝钢',0xffffff,76,0x81878c,{vertexColors:true});
 const veil=phong('机场线 · 影蓝玻璃',0xffffff,102,0xbbdeea,{vertexColors:true,opacity:.281,transparent:true,depthWrite:false});
 const light=phong('机场线 · 行车灯',0xf5faff,41,0x8e9194,{emissive:0xffe5aa,emissiveIntensity:.179});
 const style={bg:'#113650',rim:'#97d5f0',ink:'#f7f4e8'};
 const stations=[
   {id:'airportRailCity',name:'晴川东街',x:1272,z:-165,title:'机场南门　→',en:'A I R P O R T   /   T E R M I N A L'},
   {id:'airportRailHall',name:'机场南门',x:2690,z:134,title:'←　晴川东街',en:'C I T Y   /   Q I N G C H U A N'}];
 function axis(d){
   if(d<first)return [A+d,-165,0];
   if(d<first+curve){let t=(d-first)/R;return [1750+R*sin(t),-165+R*(1-cos(t)),t]}
   if(d<first+curve+across)return [1750+R,-165+R+d-first-curve,PI*.5];
   if(d<exit){let t=(exit-d)/R;return [1750+2*R-R*sin(t),134-R*(1-cos(t)),t]}
   return [B+d-length,134,0]
 }
 function at(d,o=0,h=0){const [x,z,a]=axis(d);return [x-o*sin(a),H+h,z+o*cos(a)]}
 function strip(m,p,q,y,h,w,c,mat,solid=false){
   const u=q[0]-p[0],v=q[2]-p[2],d=hypot(u,v),a=-Math.atan2(v,u);
   m.panel((p[0]+q[0])*.5,y,(p[2]+q[2])*.5,d+.016,h,w,c,mat,0,[0,a,0]);
   if(solid)bodyAt((p[0]+q[0])*.5,(p[2]+q[2])*.5,d+.029,w,y-h/2,y+h/2,solid,a/rad)
 }
 function span(a,b){
   const centre=at((a+b)*.5,0,0),m=model(visibility(group('机场快线 · 箱梁',root),...centre,1195),false);
   const n=model(visibility(group('机场快线 · 铁道与扶手',root),...centre,271),false);
   const count=Math.ceil((b-a)/((a>=first&&b<=exit)?3.86:12.11));
   for(let i=0;i<count;i++){
     const l=L(a,b,i/count),u=L(a,b,(i+1)/count);
     const Q=(x,h=0)=>at(l,x,h),T=(x,h=0)=>at(u,x,h);
     const band=(x1,x2,y,c,g=m,mat=steel)=>g.face(Q(x1,y),T(x1,y),T(x2,y),Q(x2,y),c,mat);
     band(-6.186,9.911,-.113,pearl);band(-5.922,9.587,-1.137,zinc);
     for(let [x,z] of [[-6.186,-5.922],[9.911,9.587]]){
        m.face(Q(x,-.113),Q(z,-1.137),T(z,-1.137),T(x,-.113),white,steel);
        strip(n,Q(x),T(x),H-.481,.083,.06,blue,steel)
     }
     for(let side of both){
       const o=side*half;
       band(o-1.54,o+1.54,-.084,dim);
       for(let dir of both)strip(n,Q(o+.745*dir),T(o+.745*dir),H-.026,.117,.084,zinc,steel);
       for(let j=0;j<(u-l)/.819;j++){
         const d=l+(j+.5)*.819;if(d>u)break;
         let [x,y,z]=at(d,o,-.079);
         n.panel(x,y,z,.153,.066,2.016,0x415866,steel,0,[0,-axis(d)[2],0])
       }
       const p=Q(o),q=T(o);
       railBody([p[0],p[2]],[q[0],q[2]],3.395,H-1.14,H+3.621,'guideway')
     }
     // The 3.9 m cycle track has a shallow centre stripe and two continuous
     // guardrails. Each collision chord overlaps its neighbour by 12 cm.
     band(5.969,9.909,0,0x80abb2);
     band(7.886,7.944,.009,white,n);
     const p=Q(path),q=T(path);
     R8.floor((p[0]+q[0])*.5,(p[2]+q[2])*.5,hypot(p[0]-q[0],p[2]-q[2])+.251,3.956,H,1.128,-axis((l+u)*.5)[2]/rad);
     for(let v of [6.159,9.726]){
       strip(m,Q(v),T(v),H+1.134,.072,.067,blue,steel,'rail');
       n.face(Q(v,.094),T(v,.094),T(v,1.094),Q(v,1.094),sky,veil);
       strip(n,Q(v),T(v),H+.993,.027,.028,white,light);
       for(let k=0;k<(u-l)/2.446;k++){
         const c=at(l+k*2.446,v,.562);n.disc(...c,.041,1.154,zinc,steel,7)
       }
       const f=Q(v),g=T(v);railBody([f[0],f[2]],[g[0],g[2]],.106,H-.147,H+1.173,'rail')
     }
     if(i%2===0){
       const v=at(l,9.708),top=at(l,9.708,3.891);
       m.pole(v,top,.065,blue,steel,6);n.disc(...top,.118,.31,white,light,8);
       Skyline9.lamp(...top,.692,.43,.88)
     }
     const shaft=Q(.5);
     canopyAt(shaft[0],shaft[2],max(7.34,(u-l)*.71),H-1.136,H+4.148)
   }
   m.end();n.end()
 }
 function bridge(){
   for(let [a,b] of [[-5.892,first],[first,exit],[exit,length+5.669]]){
     const count=Math.ceil((b-a)/126);
     for(let j=0;j<count;j++)span(L(a,b,j/count),L(a,b,(j+1)/count))
   }
   const m=model(root,false);
   const anchors=[1289,1326,1364,1411,1459,1507,1553,1639,1687,1733].map(x=>x-A);
   for(let d=first+26;d<length-9;d+=42)anchors.push(d);
   anchors.push(length+2);
   for(let d of anchors){
     const [x,,z]=at(d,d<23?-5.427:1.69),a=axis(d)[2],low=groundY(x,z)-.741;
     m.disc(x,(H+low-1.241)*.5,z,1.083,H-low-1.241,pearl,R8.travertine,12);
     m.disc(x,low+1.027,z,1.432,1.916,zinc,steel,14);
     m.panel(...at(d,1.69,-1.434),3.072,.661,15.624,white,steel,0,[0,-a,0]);
     for(let k of both)m.pole([x,H-4.791,z],at(d,1.69+k*5.778,-1.532),.361,pearl,steel,9);
     bodyAt(x,z,2.249,2.249,low,H-1.116,'pier');
     bodyAt(x,z,2.889,2.889,low,low+2.026,'pier');
     const centre=at(d,1.69);bodyAt(centre[0],centre[2],3.097,15.629,H-1.821,H-1.091,'beam',-a/rad);piers.push([x,z,low])
   }
   // Two canted basket arches leave the navigation lane completely open
   // below the box girders, including the reach used by the island launch.
   for(let k of both){
     const P=u=>[1553+86*u,H-.18+18.944*sin(PI*u),-163.062+k*(8.621-1.212*sin(PI*u))];
     for(let j=0;j<32;j++){
       const p=P(j/32),q=P((j+1)/32);
       m.pole(p,q,.363,white,steel,10);
       if(j&&j%2===0){
          const a=[p[0],H-.377,-163.062+k*8.551];
          m.pole(p,a,.046,zinc,steel,7);
          Skyline9.lamp(...p,.968,.479,1.038)
       }
       canopyAt(p[0],p[2],1.81,min(p[1],q[1])-.47,max(p[1],q[1])+.36)
     }
   }
   m.end()
 }
 bridge();
 function ramp(m,x,z,X,Z,w){
   const dx=X-x,dz=Z-z,len=hypot(dx,dz),a=Math.atan2(dx,dz),ux=dx/len,uz=dz/len;
   const P=(u,v,h=0)=>[x+dx*u+uz*v,L(land,H,u)+h,z+dz*u-ux*v];
   recordSlope([x,land,z],[X,H,Z],w);
   for(let j=0;j<24;j++){
      const k=j/24,t=(j+1)/24;
      m.face(P(k,-w*.5),P(k,w*.5),P(t,w*.5),P(t,-w*.5),0x81afb0,steel);
      m.face(P(k,-w*.5,-.46),P(t,-w*.5,-.46),P(t,w*.5,-.46),P(k,w*.5,-.46),pearl,steel);
      m.face(P(k,-.043,.01),P(k,.043,.01),P(t,.043,.01),P(t,-.043,.01),white,steel);
      let B=P((k+t)*.5,0);
      bodyAt(B[0],B[2],w,len/24+.02,B[1]-.659,B[1]-.179,'stair',a/rad);
      for(let h of both){
         const v=h*(w*.5-.074);
         m.face(P(k,v),P(k,v,-.471),P(t,v,-.471),P(t,v),pearl,steel);
         m.pole(P(k,v,1.107),P(t,v,1.107),.046,blue,steel,7);
         m.face(P(k,v,.089),P(t,v,.089),P(t,v,1.061),P(k,v,1.061),sky,veil);
         const [u,y,f]=P(k,v);
         m.disc(u,y+.56,f,.053,1.149,zinc,steel,7);
         const q=P((k+t)*.5,v);bodyAt(q[0],q[2],.136,len/24+.044,q[1]-.29,q[1]+1.296,'rail',a/rad);
         if(j%4===1){m.disc(u,y+1.155,f,.089,.082,white,light,8);Skyline9.lamp(u,y+1.161,f,.61,.284,1)}
      }
   }
 }
 function sign(g,m,x,y,z,title,en,w,a=0){
   m.panel(x,y,z,w+.182,w*.266+.111,.113,ink,steel,.042,[0,a,0]);
   plaque(g,x+.062*sin(a),y,z+.062*cos(a),title,en,w,a,style);
   bodyAt(x,z,w+.196,.152,y-w*.138-.073,y+w*.138+.073,'sign',a/rad)
 }
 function join(a,b,m,w){
   m.pole([a[0],H+1.14,a[1]],[b[0],H+1.14,b[1]],.046,blue,steel,9);
   m.face([a[0],H+.067,a[1]],[b[0],H+.067,b[1]],[b[0],H+1.102,b[1]],[a[0],H+1.102,a[1]],sky,veil);
   railBody(a,b,.101,H-.087,H+1.19)
 }
 function station(i){
   const s=stations[i],z=s.z,x=i?B:A,side=i?1:-1;
   const g=visibility(group(s.name+' · 机场快线',root),x,H,z,583),m=model(g);
   const fine=visibility(group('快线 · 候车与灯带',g),x,H,z,136),n=model(fine,false);
   const deck=(u,v,w,d,y=H)=>{
     m.panel(u,y-.199,v,w,.392,d,pearl,R8.travertine);
     if(y===H&&(u<1268||u>2698)){
       // A scooter's front axle reaches the nosing before the rider. Use
       // the same shallow underside allowance as on the sloping sections.
       bodyAt(u,v,w,d,y-.472,y-.054,'stair');
       game.surface((x,z,h)=>abs(x-u)<w*.5+.031&&abs(z-v)<d*.5+.031&&h>H-.473?H:null)
     }else R8.floor(u,v,w,d,y,.412);
     n.panel(u,y-.016,v,w-.032,.034,d-.034,0xabc3ca,steel)
   };
   if(!i){
     deck(1266.266,-159.53,4.521,15.987);
     deck(1299.641,-156.931,3.359,10.412,land);
     ramp(m,1298,-153.369,1268.49,-153.369,3.596);
     join([1264.077,-151.641],[1264.077,-167.482],m);
     join([1264.077,-151.641],[1268.47,-151.641],m);
     sign(fine,m,1298.83,land+3.17,-157.692,'←  机场快线','CITY     /     AIRPORT',3.45,PI);
     m.disc(1297.274,land+1.6,-157.694,.087,3.311,blue,steel,10);
     bodyAt(1297.274,-157.694,.188,.19,land,land+3.24,'post')
   }else{
     deck(2699.612,135.322,7.967,17.218);
     deck(2700,78.016,7.446,4.063,land);
     ramp(m,2700,80.037,2700,126.741,7.416);
     join([2703.539,126.789],[2703.539,143.849],m);
     join([2695.733,143.849],[2703.539,143.849],m);
     for(let k of both){
       const u=2700+k*3.357;
       m.disc(u,land+2.118,78.994,.123,4.282,blue,steel,12);
       bodyAt(u,78.994,.261,.261,land,land+4.324,'post')
     }
     sign(fine,m,2700,land+3.677,78.99,'↑   双莓机场    ·    1号门','DEPARTURES    /    GATE 01',5.137);
     sign(fine,m,2700,land+3.677,78.836,'晴川快线　↑','CITY    /    EXPRESS',5.137,PI)
   }
   deck(x,z,12.061,5.57);
   const tint=i?0x205d85:0x186076;
   for(let k of both){
     const u=x+5.318*k;
     for(let j of both){
       const v=z+2.396*j;
       m.panel(u,H+1.872,v,.196,3.864,.183,tint,steel);
       bodyAt(u,v,.217,.216,H,H+3.883,'column');
       m.pole([u,H+2.681,v],[u,H+4.304,v-j*1.719],.079,pearl,steel,9);
       n.panel(u,H+1.681,v-j*.101,.057,2.914,.023,white,light);
       Skyline9.lamp(u,H+2.997,v,.86,.416,1)
     }
     const v=z+k*2.711;
     for(let j of both){
       join([x+j*1.179,v],[x+j*5.926,v],m);
       n.panel(x+j*3.414,H+.012,z+k*2.389,4.99,.016,.103,gold,steel)
     }
     const door=group('快线 · 站台门',g,x,H,v),panel=model(door,false);
     panel.panel(0,.622,0,2.328,1.245,.068,sky,veil);
     panel.panel(0,1.232,0,2.349,.066,.074,tint,steel);
     panel.panel(0,.937,0,2.298,.022,.077,white,light);panel.end();
     const gate={door,k,i};gates.push(gate);
     gate.move=open=>{door.position.x=x+open*2.47};
     bodyAt(x,v,2.352,.112,H-.14,H+1.274,'gate')
   }
   for(let j=0;j<22;j++){
     const p=v=>[x-7.444+v*14.888,H+4.068+.526*sin(PI*v),z];
     const a=p(j/22),b=p((j+1)/22);
     const f=(p,t,h=0)=>[p[0],p[1]+h,p[2]+t];
     m.face(f(a,-3.171),f(b,-3.171),f(b,3.171),f(a,3.171),white,steel);
     m.face(f(a,-3.171,-.122),f(b,-3.171,-.122),f(b,3.171,-.122),f(a,3.171,-.122),cedar,R8.oak);
     n.pole(f(a,-3.036,-.138),f(a,3.036,-.138),.053,zinc,steel,6);
     for(let k of both)m.face(f(a,3.156*k),f(b,3.156*k),f(b,3.156*k,-.17),f(a,3.156*k,-.17),blue,steel)
   }
   bodyAt(x,z,14.922,6.342,H+3.872,H+4.673,'roof');
   const u=x+side*4.88;
   for(let k of both){
     sign(fine,m,u+.062*k,H+3.113,z,s.title,s.en,4.013,k*PI/2);
     n.pole([u,H+3.671,z+k*1.638],[u,H+4.326,z+k*1.638],.036,zinc,steel,8)
   }
   const bench=x-side*4.283;
   m.panel(bench,H+.433,z,.769,.147,3.663,cedar,R8.oak,.062);
   m.panel(bench-side*.284,H+.727,z,.096,.544,3.669,sky,steel,.042);
   for(let j of [-1,0,1])n.panel(bench,H+.229,z+j*1.293,.508,.424,.117,blue,steel);
   bodyAt(bench,z,.824,3.726,H,H+1.066,'seat');
   m.end();n.end();
   s.x=x+side*2.296;s.y=H;s.yaw=-side*PI/2;
   Trips.point(s.id,'机场快线 · '+s.name,s.x,H,z,s.yaw,-.119,i?'北侧蓝线坡道通往机场南门，沿站厅继续前往 1 号门。':'栖鹭步道东段，沿蓝色绿道上桥，乘轻轨直达双莓机场。',4.62);
   action(s.x,H,z,3.918,i?'乘快线 · 晴川东街':'乘快线 · 双莓机场',()=>ride(i),()=>abs(P.y-H)<.844,.89);
   Trips.shortcuts[s.id]=()=>ride(i)
 }
 station(0);station(1);


 function tram(){
   const g=new T.Group(),inside=group('行李架与软席',g),m=model(g,false),n=model(inside,false);
   m.panel(0,.018,0,8.292,.426,3.033,blue,steel,.194);
   m.panel(0,.209,0,8.157,.055,2.969,cedar,R8.oak);
   m.panel(0,3.068,0,8.22,.273,3.161,white,steel,.129);
   m.panel(0,2.886,0,8.166,.157,3.102,blue,steel,.063);
   m.panel(0,3.241,0,5.94,.168,2.262,zinc,steel,.058);
   for(let k of both){
      for(let j of both){
        m.panel(k*2.512,.584,j*1.46,3.021,.832,.158,white,steel,.066);
        m.panel(k*2.524,.711,j*1.546,2.939,.139,.03,sky,steel);
        m.panel(k*2.511,1.914,j*1.462,3.018,1.866,.052,sky,veil);
        n.panel(k*2.53,1.086,j*1.411,2.947,.046,.056,zinc,steel);
        n.panel(k*2.076,2.731,j*.883,3.596,.057,.083,white,light);
        for(let z of [1.065,2.494,3.887])m.panel(k*z,1.861,j*1.461,.096,2.012,.122,ink,steel);
        const d=group('气密门'+k+'/'+j,g,j*.499,0,k*1.511),p=model(d,false);
        p.panel(0,.614,0,.986,.841,.083,blue,steel);
        p.panel(0,1.974,0,.954,1.712,.033,pearl,veil);
        p.panel(0,1.044,0,.979,.103,.087,white,steel);
        p.panel(-j*.473,1.578,0,.052,2.472,.085,zinc,steel);p.end();
        for(let v of [1.74,3.011]){
           const x=v*k,z=j*.848;
           n.panel(x,.489,z,.561,.477,1.061,blue,steel);
           n.panel(x,.779,z,.612,.164,1.134,0x8eafbf,R8.wool,.077);
           n.panel(x+k*.263,1.158,z,.175,.762,1.135,blue,R8.wool,.074,[0,0,-k*.163]);
           n.panel(x+k*.282,1.486,z,.163,.277,.965,pearl,R8.wool,.077)
        }
        n.pole([k*1.1,.237,j*1.291],[k*1.1,2.875,j*1.291],.037,zinc,steel,10);
        n.panel(k*2.576,2.314,j*1.214,2.732,.099,.423,zinc,steel);
        n.panel(k*2.571,2.391,j*1.044,2.739,.083,.059,gold,steel)
      }
      m.panel(4.086*k,.641,0,.312,.944,3.014,white,steel,.14);
      m.panel(3.993*k,1.926,0,.112,1.918,2.927,sky,veil,0,[0,0,.109*k]);
      for(let j of both){
         m.panel(4.247*k,.827,j*.886,.036,.096,.849,white,light);
         m.panel(3.883*k,1.86,j*1.428,.23,2.093,.198,ink,steel,.06,[0,0,.11*k]);
         m.pole([k*2.751,-.144,j*1.037],[k*2.751,-.144,j*.67],.218,dim,steel,12)
      }
      n.panel(3.856*k,2.621,0,.087,.412,1.829,ink,steel);
      plaque(inside,k*3.799,2.621,0,'双莓国际机场','A I R P O R T    E X P R E S S',1.479,-k*PI/2,style)
   }
   m.end();n.end();return g
 }
 const car=tram();
 for(let i=0;i<2;i++){
    const g=i?car.clone(true):car;
    root.add(g);const detail=g.getObjectByName('行李架与软席'),doors=[];
    for(let k of both)for(let j of both)doors.push({leaf:g.getObjectByName('气密门'+k+'/'+j),k,j});
    const c={i,g,detail,doors,d:0,side:i?1:-1};
    c.set=(d,open=0)=>{
      c.d=d;c.a=axis(d)[2];g.position.fromArray(at(d,half*c.side));g.rotation.y=-c.a;
      for(let q of doors)q.leaf.position.x=q.j*(.499+(q.k===-c.side?open*.919:0))
    };
    cars.push(c)
 }
 // Speeds are integrated in metres along the rail. Brake before each bend
 // and before the terminal. Express playback advances this same schedule.
 const count=850,dx=length/count,v=new Float32Array(count+1),times=new Float64Array(count+1);
 for(let j=1;j<count;j++){
   const d=j*dx;
   v[j]=min(d>first&&d<exit?13.724:29.8,sqrt(v[j-1]*v[j-1]+3.96*dx))
 }
 for(let i=count-1;i>0;i--)v[i]=min(v[i],sqrt(v[i+1]*v[i+1]+3.96*dx));
 for(let i=1;i<=count;i++)times[i]=times[i-1]+2*dx/(v[i]+v[i-1]);
 const run=times[count],wait=8.5,enter=3.979,release=3.622,total=wait+enter+run+release;
 function distance(t){
   if(t<=0)return 0;if(t>=run)return length;
   let a=0,b=count;while(b-a>1){let j=(a+b)>>1;if(t<times[j])b=j;else a=j}
   let u=(t-times[a])/(times[b]-times[a]);return (a+u*(2*v[a]+u*(v[b]-v[a]))/(v[a]+v[b]))*dx
 }
 let home=0,shadowRide=null;
 function park(q){
   home=q;cars[0].set(q?length:0);cars[1].set(q?0:length);
   for(let a of gates)a.move(0)
 }
 park(0);
 function show(from,slot,time){
   const t=time-wait,u=t-enter,m=u-run;
   const boarding=S(.037,.778,t)*(1-S(3.024,3.834,t)),exit=S(.016,.737,m)*(1-S(2.793,3.515,m));
   const d=distance(from?run-u:u);
   cars[slot].set(d,max(boarding,exit));cars[1-slot].set(distance(from?u:run-u));
   for(let q of gates)q.move(q.k===cars[slot].side?(q.i===from?boarding:exit):0);
   return d
 }
 const valid=p=>p?.kind==='airportRail'&&(p.from===0||p.from===1)&&(p.slot===0||p.slot===1)&&Number.isFinite(p.age);
 Trips.handlers.push(()=>{
    if(Trips.active?.kind==='airportRail')return;
    const p=Trips.peer();
    if(valid(p)){show(p.from,p.slot,p.age);shadowRide=p}
    else if(shadowRide){const q=shadowRide;park(q.slot^q.from^+(q.age>total*.5));shadowRide=null}
 });
 function getSeat(c,j){
    const x=(j?1:-1)*1.597,z=c.side*.781,C=cos(c.a),U=sin(c.a);
    return {x:c.g.position.x+C*x-U*z,y:H+.339,z:c.g.position.z+U*x+C*z,yaw:(j?-1:1)*PI/2+c.a,pitch:-.109}
 }
 function blend(a,b,t){
    t=S(0,1,t);for(let k of ['x','y','z','pitch'])P[k]=L(a[k],b[k],t);
    P.yaw=a.yaw+shortAngle(b.yaw-a.yaw)*t
 }
 function ride(from,peer=null){
    if(peer&&!valid(peer))return false;
    if(!peer&&valid(Trips.peer())&&Trips.canJoin())return Trips.join();
    const to=1-from,slot=peer?peer.slot:home^from,c=cars[slot],j=state.seat;
    const s={title:'晴川机场快线',kind:'airportRail',token:peer?.id,from,to,slot,age:peer?.age||0,fast:false,mode:0};
    const pos=i=>({x:stations[i].x+(j?.752:-.752),z:stations[i].z,y:H,yaw:stations[i].yaw,pitch:-.086});
    const step=i=>({x:i?B:A,y:H,z:stations[i].z+c.side*1.697,yaw:i?0:PI,pitch:-.041});
    const next=()=>{s.mode=(s.mode+1)%3;s.pan=s.tilt=0};
    s.buttons=[['KeyC',()=>['看侧窗','看外景','回座位'][s.mode],next],
      ['KeyF','留影',()=>Trips.snapshot('机场快线 · '+stations[to].name)],
      ['KeyE',()=>s.age<wait?'立即发车':s.fast?'正常速度':'加速行驶',()=>{
        if(s.age<wait)s.age=wait;else s.fast=!s.fast
      },'main']];
    s.tick=dt=>{
      const other=Trips.together(s);
      if(peer&&valid(other)){s.fast=!!other.gear;s.age=max(s.age,other.age)}
      const elapsed=s.age-wait-enter;
      s.age+=dt*(s.fast&&elapsed>0&&elapsed<run?3.5:1);
      const d=show(from,slot,s.age),t=s.age-wait,m=t-enter-run,seat=getSeat(c,j);
      if(t<=0)blend(s.origin,pos(from),s.t/.747);
      else if(t<1.201)blend(pos(from),step(from),t/1.2);
      else if(t<enter)blend(step(from),seat,(t-1.2)/2.011);
      else if(m<=0)Object.assign(P,seat);
      else if(m<2.23)blend(seat,step(to),(m-.665)/1.565);
      else blend(step(to),pos(to),(m-2.23)/1.216);
      s.travel=clamp(from?1-d/length:d/length,0,1);
      const left=Math.ceil(length*(1-s.travel));
      Trips.status(t<0?'候车 · '+Math.ceil(-t)+' 秒':t<enter?'开门上车':m>0?'到站下车':left+' 米　·　'+stations[to].name,
        to?'机场南口下车，沿影蓝坡道直行至 1 号门。':'步行至栖鹭步道，西侧通往三园。',s.travel);
      if(s.age>=total){
        Trips.leave(true,stations[to].id);chime();
        toast(to?'机场南门 · 继续向北走进候机厅。':'晴川东街 · 由南侧坡道下到河岸。',3.8)
      }
    };
    s.enter=()=>{if(peer)s.origin=pos(from);s.tick(0)};
    s.lens=()=>{
      const en=s.age-wait,air=S(2.41,3.389,en)*(1-S(0,.673,en-enter-run));
      if(s.mode===2&&air>.92){
        const P0=c.g.position,a=c.a+s.pan+(from?2.459:-.784);
        Trips.gaze(new V(P0.x-15*cos(a),H+5.673+5.25*s.tilt,P0.z-15*sin(a)),new V(P0.x,H+1.528,P0.z),57)
      }else{
        const yaw=(from?-1:1)*PI/2+c.a;
        const side=from?-PI*.5:PI*.5;
        const turn=yaw+(s.mode===1?side:0);
        Trips.camera(P.x,P.y+1.639-.263*air,P.z,P.yaw+shortAngle(turn-P.yaw)*air+s.pan,P.pitch+s.tilt,68)
      }
    };
    s.cast=t=>{
      if(s.age<wait+enter||s.age>wait+enter+run)return;
      for(let k of [0,1]){
        if(k!==j&&!Trips.together(s))continue;
        const actor=partnerModels[k],p=getSeat(c,k);actor.root.visible=k!==j||s.mode===2;
        if(!actor.root.visible)continue;
        actor.root.position.set(p.x,p.y,p.z);actor.root.rotation.set(0,PI-p.yaw,0);
        actor.pose(t,0,false,'休息')
      }
    };
    s.exit=()=>stations[s.travel>.5?to:from].id;
    s.free=()=>{park(slot^(s.travel>.5?to:from));shadowRide=null;partnerModels[j].root.visible=false};
    s.net=()=>({from,to,age:s.age,slot,gear:+s.fast,done:+(s.age>total-.26)});
    return Trips.begin(s)
 }
 Trips.receivers.airportRail=p=>ride(p.from,p);
 detailCallbacks.push(camera=>{
    const eye=camera.position;
    root.visible=eye.x>-.37e3&&eye.x<4090&&abs(eye.z)<1850&&!game.inside();
    light.emissiveIntensity=.291+nightMix.value*2.183;
    for(let c of cars){
       const d=c.g.position.distanceToSquared(eye);
       c.g.visible=d<1160**2;c.detail.visible=d<88**2
    }
 });
 frame.copy(previous);
 return {root,stations,piers,cars,gates,axis,at,length,run,total,distance,ride,wait,enter}
})();
partial9.express=Express10;
