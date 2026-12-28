// TB 108 · local +Z is the nose, +X is port. All distances in metres.
// Only the clock is condensed. Path length, speeds and bank use world units.
const AirTour10=(()=>{
 'use strict';
 const {model,group,draw}=R8;
 const gate=Airport10.gate,ground=1.704,standX=2700,standZ=-192;
 const L=(a,b,q)=>a+(b-a)*q,sat=x=>clamp(x,0,1);
 const ease=x=>(x=sat(x),x*x*(3-2*x)),rise=(a,b,x)=>ease((x-a)/(b-a));
 const HALF=PI*.5;
 const root=group('双莓航空 · TB 108');
 // The two long straights on the eastern side stay in the clear final
 // approach corridor. Clear the terrain before entering either turn.
 const fixes=[
    [3980,0,-390],[4130,14,-390],[4720,117,-390],[5440,253,-390],
    [6070,378,-490],[6790,525,-1060],[6990,594,-2030],
    [6300,658,-3370],[5080,719,-4320],[3680,733,-4590],
    [2130,729,-3670],[280,711,-2860],[-1490,789,-3070],
    [-3230,821,-4300],[-5060,833,-5000],[-6650,835,-4390],
    [-7370,828,-2590],[-6800,786,-845],[-4890,742,68],
    [-2940,732,374],[-1690,746,284],[-809,762,-69],[-30,706,-261],
    [1020,628,144],[2430,543,866],[4200,486,1494],[6020,452,1980],
    [7300,421,1875],[8170,397,1360],[8500,414,657],[8350,404,55],
    [7940,389,-243],[7270,311,-390],[6410,185,-390],
    [5330,83,-390],[4730,24,-390],[4520,5.4,-390],[4400,0,-390]
 ];
 const path=new T.CatmullRomCurve3(fixes.map(a=>new V(...a)),false,'centripetal');
 path.arcLengthDivisions=1640;path.updateArcLengths();
 const pathLength=path.getLength();
 const along=s=>path.getPointAt(sat(s/pathLength));
 const yawAt=(s,r=44)=>{
   const a=along(s-r),b=along(s+r);return Math.atan2(b.x-a.x,b.z-a.z)
 };
 const turn=(a,b)=>Math.atan2(sin(b-a),cos(b-a));
 const N=1056,ages=new Float32Array(N+1),vel=new Float32Array(N+1),step=pathLength/N;
 for(let i=0;i<=N;i++){
    const s=i*step;
    const curve=abs(turn(yawAt(s-117),yawAt(s+117)))/234;
    const corner=sqrt(9.81*.511/max(.000001,curve));
    vel[i]=min(127,74+rise(0,3100,s)*53,67+rise(0,5290,pathLength-s)*60,max(68,corner))
 }
 for(let i=N-1;i>=0;i--)vel[i]=min(vel[i],sqrt(vel[i+1]**2+3.3*step));
 for(let i=1;i<=N;i++){
    vel[i]=min(vel[i],sqrt(vel[i-1]**2+3.3*step));
    ages[i]=ages[i-1]+2*step/(vel[i]+vel[i-1])/4.68
 }
 function routeDistance(t){
   let a=0,b=N;while(a+1<b){const k=(a+b)>>1;if(ages[k]<=t)a=k;else b=k}
   const f=sat((t-ages[a])/(ages[b]-ages[a]));
   return [(a+f)*step,L(vel[a],vel[b],f)]
 }
 const boardEnd=7.5,pushEnd=13.96,taxiEnd=23.94,wheelsOff=33.61,
       touch=wheelsOff+ages[N],taxiHome=touch+11.5,parked=taxiHome+10.24,duration=parked+2.25;
 const arc=22*HALF,pushLength=49+arc,taxiLength=240+arc*2+83;
 const departure=2962,rollout=4400-departure;
 function position(x,z,yaw,phase,speed=0,altitude=0,pitch=0,roll=0,retract=0,distance=0){
   return {x,y:ground+altitude+1.36*sin(max(0,pitch)),z,yaw,phase,speed,altitude,pitch,roll,retract,distance}
 }
 // A speed trapezoid with controlled entry/exit preserves tangency at the
 // apron and avoids stopping at the four curved links.
 function groundTravel(t,seconds,metres,entry,exit){
   const q=sat(t/seconds),peak=metres/(seconds*(1-.5*(entry+exit)));
   if(q<entry)return [peak*seconds*.5*q*q/entry,peak*q/entry];
   if(q>1-exit)return [metres-peak*seconds*.5*(1-q)**2/exit,peak*(1-q)/exit];
   return [peak*seconds*(q-.5*entry),peak]
 }
 function taxi(d,back,speed){
   const p=(x,z,yaw)=>position(x,z,yaw+(back?PI:0),back?'回坪':'滑行',speed);
   if(d<240)return p(2678+d,-263,HALF);
   d-=240;
   if(d<arc){const a=d/22;return p(2918+22*sin(a),-285+22*cos(a),HALF+a)}
   d-=arc;
   if(d<83)return p(2940,-285-d,PI);
   const a=(d-83)/22;return p(2962-22*cos(a),-368-22*sin(a),PI-a)
 }
 function pointAt(t){
   t=clamp(t,0,duration);
   if(t<boardEnd)return position(standX,standZ,0,'登机');
   if(t<pushEnd){
      const [d,v]=groundTravel(t-boardEnd,pushEnd-boardEnd,pushLength,.235,.28);
      if(d<=49)return position(standX,standZ-d,0,'推出',v*.33);
      const a=(d-49)/22;return position(2678+22*cos(a),-241-22*sin(a),a,'推出',v*.33)
   }
   if(t<taxiEnd){
      const [d,v]=groundTravel(t-pushEnd,taxiEnd-pushEnd,taxiLength,.14,.107);
      return taxi(d,false,v*.306)
   }
   if(t<wheelsOff){
      const u=(t-taxiEnd)/(wheelsOff-taxiEnd);
      return position(L(departure,3980,u*u),-390,HALF,'起飞滑跑',74*u,0,.117*rise(.84,1,u))
   }
   if(t<touch){
      const [d,speed]=routeDistance(t-wheelsOff);
      const p=along(d),a=along(d-19),b=along(d+19),h=yawAt(d,23),remain=pathLength-d;
      const curvature=turn(yawAt(d-96),yawAt(d+96))/(min(pathLength,d+96)-max(0,d-96));
      const roll=clamp(-Math.atan(speed*speed*curvature/9.81),-.481,.481)*rise(0,413,d)*rise(0,553,remain);
      const slope=Math.atan2(b.y-a.y,hypot(b.x-a.x,b.z-a.z));
      const pitch=L(.061,slope+.024+.042*rise(5390,1546,remain),rise(0,439,remain));
      const retract=rise(18,177,d)*rise(1911,3124,remain);
      const phase=remain<3690?'最后进近':remain<8210?'下降':d<3110?'爬升':'巡航';
      return position(p.x,p.z,h,phase,speed,max(0,p.y),pitch,roll,retract,d)
   }
   if(t<taxiHome){
     const u=(t-touch)/(taxiHome-touch),d=rollout*(1-(1-u)**1.706);
     return position(4400-d,-390,-HALF,'着陆滑跑',67*(1-u)**.706,0,.061*(1-rise(0,.18,u)))
   }
   if(t<parked){
     const [dist,speed]=groundTravel(t-taxiHome,parked-taxiHome,taxiLength-44+arc+49,.12,.151);
     const remain=taxiLength-dist;
     if(remain>44)return taxi(remain,true,speed*.302);
     const u=dist-(taxiLength-44);
     if(u<=arc){
       const a=u/22;
       return position(2722-22*sin(a),-241-22*cos(a),a-HALF,'回坪',speed*.302)
     }
     return position(standX,-241+(u-arc),0,'靠桥',speed*.302)
   }
   return position(standX,standZ,0,'到达')
 }
 function pose(t){return pointAt(Number.isFinite(t)?t:0)}


 const ink=0x0c324d,ocean=0x12568d,lagoon=0x20b7c1,aqua=0x9ce3e4,porcelain=0xe9f1f4,
       pearl=0xdbe7ed,skyGrey=0xb7cad2,metal=0x77919d,chrome=0xb0bfc1,night=0x102538,rubber=0x152228,
       felt=0x1d5262,wood=0xb88961,sand=0xd6c7ac,snow=0xfaf8ef;
 const coat=(name,shine,spec,more={})=>{
    const m=R8.phong(name,0xffffff,shine,spec,{vertexColors:true,...more});
    m.userData.islandLight=true;return m
 };
 const skin=coat('航材 · 珍珠面漆',78,0x5b7986);
 const matt=coat('航材 · 橡胶与织物',8,0x222322);
 const alloy=coat('航材 · 冷压铝合金',94,0xb6c9cc);
 const lining=coat('客舱 · 枫木与羊毛',21,0x33302f,{emissive:0x050604});
 const panes=coat('舷窗 · 隔热夹层',132,0x98d0dc,{transparent:true,opacity:.24,depthWrite:false});
 panes.forceSinglePass=true;
 const hot=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const flash=hot.clone(),beacon=hot.clone();
 skin.customProgramCacheKey=()=>'tb108-pearl';
 skin.onBeforeCompile=sh=>{
    sh.uniforms.tbDusk=nightMix;
    sh.fragmentShader='uniform float tbDusk;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 eyeJet=normalize(vViewPosition);
        vec3 refJet=inverseTransformDirection(reflect(-eyeJet,normal),viewMatrix);
        float edgeJet=pow(1.-abs(dot(eyeJet,normal)),3.2);
        vec3 tintJet=mix(vec3(.074,.129,.166),vec3(.623,.821,.964),smoothstep(-.07,.48,refJet.y));
        float horizonJet=exp(-abs(refJet.y-.035)*15.);
        outgoingLight+=tintJet*(.047+.17*edgeJet+.093*horizonJet)*(1.-.821*tbDusk);
        #include <opaque_fragment>`)
 };
 const frame=(name,parent)=>group('TB 108 · '+name,parent);
 const tree=frame('岚航号',root),fine=frame('近景涂装',tree),coarse=frame('远景机身',tree);
 const detail=frame('机体部件',fine),rotors=[],legs=[],bins=[];
 const shellR=1.509,shellH=1.565,center=3.021,pitch=.944,edge=8.5*pitch;
 const stations=[
    [-13.5,.052,.076,4.286],[-13.24,.206,.242,4.248],[-12.64,.381,.442,4.116],
    [-11.16,.937,.952,3.594],[-9.61,1.354,1.37,3.186],[-edge,shellR,shellH,center],
    [9.67,shellR,shellH,center],[10.314,1.477,1.47,2.988],
    [10.99,1.372,1.299,2.891],[11.53,1.232,1.07,2.786],
    [12.244,.998,.827,2.65],[12.866,.743,.594,2.597],
    [13.22,.513,.421,2.574],[13.462,.227,.204,2.576],[13.5,.012,.013,2.582]
 ];
 function section(z){
    let i=1;while(i<stations.length-1&&stations[i][0]<z)i++;
    const a=stations[i-1],b=stations[i],k=sat((z-a[0])/(b[0]-a[0]));
    return [L(a[1],b[1],k),L(a[2],b[2],k),L(a[3],b[3],k)]
 }
 function sideAt(s,z,a,r=0){
    const [rx,ry,y]=section(z);
    return [s*(rx+r)*cos(a),y+(ry+r)*sin(a),z]
 }
 function buildSkin(parent,cheap){
    const positions=[],normals=[],shades=[],indices=[],tmp=new T.Color();
    const b=model(parent);
    function quad(s,a,b,c,d,col){
       const n=positions.length/3;tmp.set(col);
       for(const [z,t,extra=0] of [a,b,c,d]){
          const pos=sideAt(s,z,t,extra),[rx,ry]=section(z);
          const l=sideAt(s,z-.217,t),h=sideAt(s,z+.217,t);
          const x=s*cos(t)/rx,y=sin(t)/ry,v=-((h[0]-l[0])*x+(h[1]-l[1])*y)/.434;
          const length=hypot(x,y,v);
          positions.push(...pos);normals.push(x/length,y/length,v/length);
          shades.push(tmp.r,tmp.g,tmp.b)
       }
       if(s>0)indices.push(n,n+3,n+2,n,n+2,n+1);else indices.push(n,n+1,n+2,n,n+2,n+3)
    }
    const band=(s,l,r,a,b,c)=>quad(s,[l,a],[r,a],[r,b],[l,b],c);
    function stripe(s,l,r,top){
       const tide=z=>-.459-.149*sin(1.33+.242*z)+.226*rise(-6,-12.5,z);
       const wave=(z,k)=>min(top-.002,tide(z)+k);
       for(const [base,last,c] of [[-2,-.1,ink],[-.1,.0,ocean],[0,.026,porcelain],[.026,.094,lagoon],[.094,.116,aqua],[.116,1,porcelain]]){
          const rows=base===-2?(cheap?3:8):last===1?(cheap?2:4):1;
          const t=(z,q)=>L(base===-2?-HALF:wave(z,base),last===1?top:wave(z,last),q);
          for(let j=0;j<rows;j++)quad(s,[l,t(l,j/rows)],[r,t(r,j/rows)],
             [r,t(r,(j+1)/rows)],[l,t(l,(j+1)/rows)],c)
       }
    }
    function roof(s,l,r,from,to,count){
      for(let j=0;j<count;j++)band(s,l,r,L(from,to,j/count),L(from,to,(j+1)/count),porcelain)
    }
    function passenger(s,l,r){
       const z=(l+r)/2,a=.355,hero=!cheap&&abs(z/pitch-(s>0?3:-4))<.01;
       const n=cheap?8:hero?96:24;
       const shape=t=>Math.sign(t)*Math.pow(abs(t),.867);
       const oval=(t,d,h,x=0)=>[z+d*shape(cos(t)),a+h*shape(sin(t)),x];
       // The sample count must be divisible by eight. Each cell then has
       // actual corner vertices, including where it meets the ceiling.
       const border=(t,x=0,extra=0)=>{
          const u=cos(t),v=sin(t),m=max(abs(u),abs(v));
          return [z+(.5*pitch+extra)*u/m,a+(.316+extra)*v/m,x]
       };
       stripe(s,l,r,.039);roof(s,l,r,.671,HALF,cheap?3:7);
       const profile=hero?[
           [.279,.254,0],[.268,.244,.012,pearl,alloy],[.258,.239,.014,skyGrey,alloy],
           [.251,.233,.01,chrome,alloy],[.242,.226,.003,ink,matt],[.238,.221,-.011,night,matt],
           [.237,.217,-.021,0x5e7682,alloy],[.239,.218,-.028,0x22363d,matt],
           [.242,.22,-.033,0x94aab7,alloy],[.247,.224,-.037,0x415567,matt],
           [.249,.226,-.042,0x75827e,lining],[.251,.229,-.054,0xb7bec2,lining],
           [.256,.234,-.071,0xd3d7d6,lining],[.264,.243,-.081,0xe2e6df,lining],
           [.273,.252,-.087,0xf3f4f2,lining],[.282,.26,-.089,0xe6ebe9,lining],
           [.285,.262,-.086,0x8d999a,lining],[.288,.265,-.084,0x6d7f83,lining],
           [.291,.268,-.089,0xb7c2c4,lining],[.297,.273,-.098,0xe8e8df,lining]
       ]:[[.271,.244,0],[.244,.227,.012,chrome,alloy],[.238,.219,-.017,ink,matt],
          [.26,.239,-.078,skyGrey,lining],[.286,.264,-.092,pearl,lining]];
       for(let j=0;j<n;j++){
         const p=j*PI*2/n,q=(j+1)*PI*2/n;
         const edge=(t,i)=>oval(t,...profile[i]);
         const pos=(t,i)=>sideAt(s,...edge(t,i));
         quad(s,border(p),border(q),edge(q,0),edge(p,0),porcelain);
         if(!cheap){
            for(let k=1;k<profile.length;k++)b.face(pos(p,k-1),pos(q,k-1),pos(q,k),pos(p,k),profile[k][3],profile[k][4]);
            const last=profile.length-1;
            b.face(pos(p,last),pos(q,last),sideAt(s,...border(q,-.089,.009)),sideAt(s,...border(p,-.089,.009)),0xd7dedf,lining)
         }
         const i=cheap?0:hero?5:2;
         b.face(pos(p,i),pos(q,i),sideAt(s,z,a,-.019),sideAt(s,z,a,-.019),
             cheap?0x153854:0x74a3af,cheap?skin:panes)
       }
    }

    const ends=stations.map(r=>r[0]);
    for(let s of [-1,1]){
       for(let i=0;i<17;i++)passenger(s,(i-8.5)*pitch,(i-7.5)*pitch);
       for(let j=0;j<ends.length-1;j++){
          let l=ends[j],r=ends[j+1];
          if(l===-edge)continue;
          stripe(s,l,r,.039);roof(s,l,r,.039,HALF,cheap?6:13)
       }
       // A real forward port opening. The plug and cabin lining move
       // independently during boarding; the other side stays closed.
       for(const [l,r]of [[edge,8.261],[8.261,9.383],[9.383,9.67]]){
          if(l===8.261&&s>0&&!cheap){
             stripe(s,l,r,-.419);roof(s,l,r,.962,HALF,6)
          }else{stripe(s,l,r,.039);roof(s,l,r,.039,HALF,cheap?6:12)}
       }
       // The windshield follows the narrowing nose. A thin strip of bare
       // alloy and the mullions separate the five dark laminate panels.
       const windows=[[10.065,10.621,.262,.339,.754,.846],[10.66,11.226,.34,.462,.848,.976],
                      [11.275,11.791,.487,.61,1.00,1.398],[11.835,12.01,.647,1.411,1.414,1.523]];
       for(let [u,v,a,c,d,e]of windows)for(let j=0;j<4;j++){
         const at=(f,h)=>sideAt(s,L(u,v,f),L(L(a,c,f),L(d,e,f),h),.041);
         for(let k=0;k<2;k++)b.face(at(j/4,k*.5),at((j+1)/4,k*.5),at((j+1)/4,(k+1)*.5),at(j/4,(k+1)*.5),0x122c3e,skin)
       }
    }
    const geo=new T.BufferGeometry();
    for(const [key,data] of [['position',positions],['normal',normals],['color',shades]])
       geo.setAttribute(key,new T.Float32BufferAttribute(data,3));
    geo.setIndex(indices);geo.computeBoundingSphere();draw(parent,geo,skin,'耐盐蒙皮 · 双层弧面',true);
    b.end()
 }
 buildSkin(fine,false);buildSkin(coarse,true);


 function ringBody(b,x,y,profile,n){
   for(let i=1;i<profile.length;i++){
     const [z,r]=profile[i-1],[z1,r1,c,m]=profile[i];
     const p=(a,d,w)=>[x+w*cos(a*PI*2/n),y+w*sin(a*PI*2/n),d];
     for(let j=0;j<n;j++)b.face(p(j,z,r),p(j+1,z,r),p(j+1,z1,r1),p(j,z1,r1),c,m||skin)
   }
 }
 // The inner and outer Fowler panels have different sweep and dihedral.
 // Cut the original loft at the hinge. Each panel has a closed leading
 // spar, matching end ribs, top and undersurface. Parked clones keep the
 // neutral transforms, even while the tour aircraft is on short final.
 const surfaces108=[],configuration={flaps:0,spoilers:0,gear:'DOWN'};
 function highLift108(b,s,j,chord){
    const start=j===1?.545:0,end=1;
    const P=(u,v,t)=>{
       const a=chord(j-1,v,t),c=chord(j,v,t);
       return [L(a[0],c[0],u),L(a[1],c[1],u),L(a[2],c[2],u)]
    };
    const hinge=.721;
    const endRib=(obj,at,u,col)=>{
       for(let [l,r] of [[hinge,.89],[.89,1]])
          obj.face(at(u,l,1),at(u,r,1),at(u,r,-1),at(u,l,-1),col,skin)
    };
    // Fixed root fillet and closed rear web. The wing retains its
    // original thickness; a view from below sees the rail bearings.
    if(start){
       for(let [l,r] of [[hinge,.89],[.89,1]])for(let t of [-1,1])
          b.face(P(0,l,t),P(start,l,t),P(start,r,t),P(0,r,t),t>0?porcelain:skyGrey,skin);
       endRib(b,P,start,metal)
    }
    b.face(P(start,hinge,1),P(end,hinge,1),P(end,hinge,-1),P(start,hinge,-1),0x415566,skin);
    if(j===2)endRib(b,P,1,metal);
    function axisPart(name,u,v,t,spoiler=false){
       const g=frame(name,detail),a=new V(...P(u,v,t)),axis=new V(...P(end,v,t)).sub(a).normalize();
       g.position.copy(a);
       const geo=model(g),at=(x,f,d,dy=0)=>{
          const p=P(x,f,d);return [p[0]-a.x,p[1]-a.y+dy,p[2]-a.z]
       };
       surfaces108.push({g,a,axis,s,spoiler,index:j});return {geo,at}
    }
    const {geo,at}=axisPart((s>0?'左':'右')+(j===1?'内':'外')+'襟翼',start,hinge,-1);
    const l=start+.004,r=end-.004;
    for(const [p,q] of [[hinge,.89],[.89,.969],[.969,1]])for(let k of [-1,1]){
       geo.face(at(l,p,k),at(r,p,k),at(r,q,k),at(l,q,k),q===1?0xb8c9d1:k>0?0xdeeaee:0xb2c7d2,skin)
    }
    endRib(geo,at,l,metal);endRib(geo,at,r,metal);
    geo.face(at(l,hinge,1),at(r,hinge,1),at(r,hinge,-1),at(l,hinge,-1),0x6b7d85,skin);
    for(let u of j===1?[.784]:[.217,.792]){
       const rail=P(u,hinge,-1);
       b.pole(P(u,.516,-1),[rail[0],rail[1]-.09,rail[2]],.066,metal,skin,8);
       const q=at(u,hinge,-1);
       geo.pole([q[0]-.106,q[1]-.035,q[2]],[q[0]+.106,q[1]-.035,q[2]],.057,0x5c7786,skin,8);
       // A taper around the moving carriage, not a fairing over the flap.
       const skinPoint=(z,k,rad)=>[q[0]+rad*cos(k*PI*.25),q[1]-.072+rad*sin(k*PI*.25),q[2]+z];
       const profile=[[.246,.039],[.094,.107],[-.31,.095],[-.68,.012]];
       for(let h=1;h<profile.length;h++)for(let i=0;i<8;i++){
          const edge=(idx,k)=>skinPoint(profile[idx][0],k,profile[idx][1]);
          geo.face(edge(h-1,i),edge(h-1,i+1),edge(h,i+1),edge(h,i),pearl,skin)
       }
    }
    geo.end();
    if(j!==2)return;
    const brake=axisPart((s>0?'左':'右')+'地面扰流板',.064,.409,1,true);
    // These panels coincide with a planar station interval of the loft.
    for(let k=0;k<3;k++){
       const u=.061+.294*k,v=u+.283;
       const edge=(x,f,y)=>brake.at(x,f,1,y);
       const corners=[[u,.409],[v,.409],[v,.703],[u,.703]];
       for(let t of [.009,.032])
          brake.geo.face(...corners.map(([x,f])=>edge(x,f,t)),t>.01?pearl:0x67808b,skin);
       for(let i=0;i<4;i++){
          const A=corners[i],B=corners[(i+1)%4];
          brake.geo.face(edge(...A,.009),edge(...A,.032),edge(...B,.032),edge(...B,.009),metal,skin)
       }
    }
    brake.geo.end()
 }
 // Pure functions of the same clock as pose(). No history or separate
 // interpolation to diverge on pause, quick travel or co-passenger sync.
 function controls108(t,p){
    const depart=13*rise(pushEnd+.35,taxiEnd-1.14,t)*(1-rise(376,1850,p.distance));
    const remaining=pathLength-p.distance;
    const approach=12*rise(6620,3860,remaining)+17*rise(2840,926,remaining);
    const flap=t<touch?depart+approach:29*(1-rise(taxiHome-.479,taxiHome+2.394,t));
    const brake=rise(touch+.073,touch+.686,t)*(1-rise(taxiHome-3.146,taxiHome-.448,t));
    configuration.flaps=flap;configuration.spoilers=43*brake;
    configuration.gear=p.retract===0?'DOWN':p.retract===1?'UP':'TRANSIT';
    for(let {g,a,axis,s,spoiler,index} of surfaces108){
       const deflection=spoiler?brake*43:-flap*(index===1?1:.914);
       const travel=spoiler?0:flap/29;
       g.quaternion.setFromAxisAngle(axis,s*deflection*rad);
       g.position.set(a.x,a.y-.046*travel,a.z-.164*travel)
    }
 }
 function wingShell(b,s,tail,cheap){
    const rows=tail?[[.09,4.521,-8.42,-11.673,.28],[4.948,4.977,-10.692,-12.19,.102]]:
      [[.88,1.981,3.423,-2.961,.682],[4.659,2.015,2.055,-2.353,.464],
       [10.7,2.455,-.164,-3.257,.227],[13.773,2.911,-1.555,-3.478,.119],
       [14,3.97,-2.163,-3.59,.067],[13.963,4.392,-2.686,-3.717,.021]];
    const chord=(i,v,d)=>{
       const [x,y,a,z,h]=rows[i],lift=h*(.082+.206*sin(v*PI));
       return [s*x,y+lift+d*h*.58*sqrt(max(0,v))*(1-v)*2.361,L(a,z,v)]
    };
    const steps=cheap?[0,.22,.788,1]:[0,.034,.145,.409,.703,.721,.89,1];
    for(let j=1;j<rows.length;j++){
     const moving=!cheap&&!tail&&j<=2;
     if(moving)highLift108(b,s,j,chord);
     for(let k=1;k<steps.length;k++){
       if(moving&&steps[k]>.721)break;
       for(let top of [-1,1]){
         const tone=j>=4?(j===5?lagoon:ocean):k===1?chrome:!cheap&&k===5?metal:top>0?porcelain:skyGrey;
         b.face(chord(j-1,steps[k-1],top),chord(j,steps[k-1],top),chord(j,steps[k],top),chord(j-1,steps[k],top),tone,k===1?alloy:skin)
       }
     }
     if(!cheap&&!tail&&j<=3){
       const a=chord(j,.188,1),d=chord(j,moving?.721:.992,1);
       b.pole(a,d,.012,metal,matt,5);
       if(moving)continue;
       const u=chord(j-1,.767,-1),v=chord(j,.767,-1);
       b.bulb((u[0]+v[0])*.5,(u[1]+v[1])*.5-.077,(u[2]+v[2])*.5-.153,.138,.151,.813,pearl,skin)
     }
    }
    if(!tail){
      b.bulb(s*13.865,3.316,-1.879,.093,.074,.128,s>0?0xff3520:0x18efa5,hot);
      b.bulb(s*13.943,3.469,-3.594,.078,.087,.181,0xedffff,flash)
    }
 }
 function turbofan(b,s,cheap){
   const x=s*4.349,y=1.423;
   const pylon=[[1.841,1.452],[2.417,1.526],[2.492,2.911],[2.407,3.475],[2.108,3.761],[1.93,3.166]];
   for(let j=0;j<pylon.length;j++){
      const a=pylon[j],v=pylon[(j+1)%pylon.length];
      const edge=(p,sign)=>[x+sign*.137,p[0],p[1]];
      b.face(edge(a,-1),edge(v,-1),edge(v,1),edge(a,1),pearl,alloy);
      for(let k of [-1,1])b.face(edge(a,k),edge(v,k),[x+k*.137,2.207,2.516],
           [x+k*.137,2.207,2.516],pearl,alloy)
   }
   const profile=cheap?[[1.246,.434],[1.991,.61,metal],[2.609,.858,ink],[4.782,.947,porcelain],
     [4.987,.827,chrome],[4.87,.001,night]]:
   [[1.032,.023],[1.652,.311,metal,alloy],[1.679,.406,night,matt],
    [2.527,.577,metal,alloy],[2.583,.668,rubber,matt],[2.187,.779,ink],
    [2.226,.84,chrome,alloy],[2.784,.901,ocean],[2.831,.903,aqua],
    [3.081,.928,lagoon],[4.417,.979,porcelain],[4.801,.945,pearl],
    [4.926,.916,chrome,alloy],[4.999,.862,chrome,alloy],
    [4.957,.796,metal,alloy],[4.623,.779,ink,matt],[4.576,.001,night,matt]];
   ringBody(b,x,y,profile,cheap?12:52);
   if(cheap)return;
   const rotor=frame('风扇',detail),v=model(rotor,false);
   rotor.position.set(x,y,4.638);
   const tip=(a,r,z)=>[r*cos(a),r*sin(a),z];
   for(let i=0;i<19;i++){
     let a=i*PI*2/19;
     v.face(tip(a,.118,.02),tip(a+.35,.14,.088),tip(a+.527,.764,.099),tip(a+.239,.769,.003),i%2?0x445763:0x243743,alloy)
   }
   v.bulb(0,0,.076,.188,.188,.253,metal,alloy);
   const mark=[];
   for(let i=0;i<=13;i++){
     const r=.007+i*.009;mark.push(tip(i*.441,r,.078+.256*sqrt(1-(r/.188)**2)))
   }
   v.pipe(mark,.011,porcelain,skin,4,15);v.end();rotors.push(rotor)
 }
 function empennage(b,s,cheap){
    const outside=(f,q)=>{
       const span=L(.269,.091,f);
       return [s*span,L(4.258,8.839,f),L(L(-6.221,-11.046,f),L(-12.312,-13.355,f),q)]
    };
    const stripes=[.049,.18,.237,.317,.825,1];
    for(let i=1;i<stripes.length;i++){
       const a=stripes[i-1],e=stripes[i];
       b.face(outside(a,0),outside(a,1),outside(e,1),outside(e,0),
          [0,ink,aqua,lagoon,ocean,ink][i],skin)
    }
    // Stop the fin just inside the shell. Its old root pierced the
    // headliner and exposed a blue rectangle over the aft aisle.
    if(s>0){
       const a=stripes[0],other=(t,u)=>{const [x,y,z]=outside(t,u);return [-x,y,z]};
       b.face(outside(a,0),outside(1,0),other(1,0),other(a,0),ocean,skin);
       b.face(outside(a,1),other(a,1),other(1,1),outside(1,1),ink,skin);
       b.face(outside(1,0),outside(1,1),other(1,1),other(1,0),ink,skin);
       b.face(outside(a,0),other(a,0),other(a,1),outside(a,1),ink,skin)
    }
    if(!cheap){
       for(let i=0;i<2;i++){
          const a=outside(.564+.073*i,.401+.214*i),r=.462-.084*i;
          b.bulb(a[0]+s*.031,a[1],a[2],.018,r,r,i?aqua:porcelain,skin)
       }
       b.pole(outside(.342,.817),outside(.963,.802),.016,lagoon,skin,6)
    }
 }
 for(const [parent,cheap]of [[fine,false],[coarse,true]]){
   const b=model(parent);
   for(let s of [-1,1]){
     wingShell(b,s,false,cheap);wingShell(b,s,true,cheap);turbofan(b,s,cheap);empennage(b,s,cheap)
   }
   b.bulb(0,1.791,-.142,1.52,.431,3.787,ink,skin);
   b.bulb(0,4.636,.941,.099,.087,.174,0xff361a,beacon);
   b.bulb(0,1.343,-.463,.096,.084,.131,0xff3927,beacon);
   if(!cheap){
     b.bulb(0,4.568,-2.76,.187,.127,.679,pearl,skin);
     for(let z of [-6.159,5.963])b.panel(0,4.687,z,.049,.276,.166,porcelain,skin,0,[-.31,0,0]);
     for(let s of [-1,1]){
       for(let z of [-6.624,6.669])b.panel(s*1.19,2.033,z,.094,.046,.061,metal,alloy);
       b.bulb(s*1.37,2.136,2.813,.177,.176,.208,0xfff6cb,hot)
     }
   }
   b.end()
 }
 // Landing gear pivots about the bays. The two bogies fold inboard.
 const wheelSet=new T.CylinderGeometry(1,1,1,24),hubSet=new T.CylinderGeometry(1,1,1,12);
 for(let s of [-1,0,1]){
    const leg=frame(s?'主起落架':'前起落架',tree),b=model(leg,false),pivot=s?1.963:1.657,
        r=s?.461:.338,zc=s?-1.36:9.197,axle=r-pivot;
    leg.position.set(s*2.333,pivot,zc);
    b.pole([0,0,0],[0,axle,0],.086,chrome,alloy,10);
    b.pole([0,0,0],[0,axle*.593,0],.133,skyGrey,alloy,10);
    b.pole([0,-.013,-.56],[0,axle*.72,0],.064,metal,alloy,8);
    b.pole([-.311,axle,0],[.311,axle,0],.072,rubber,matt,8);
    for(let v of [-1,1]){
       const gap=s?.223:.147,thick=s?.282:.193;
       b.primitive(wheelSet,v*gap,axle,0,r,thick,r,rubber,matt,[0,0,HALF]);
       b.primitive(hubSet,v*(gap+thick*.5),axle,0,r*.572,.032,r*.572,chrome,alloy,[0,0,HALF]);
       b.primitive(hubSet,v*(gap+thick*.5+.018),axle,0,r*.292,.027,r*.292,metal,alloy,[0,0,HALF])
    }
    b.end();legs.push([leg,s])
 }
 wheelSet.dispose();hubSet.dispose();
 const hatch=frame('前舱门',detail),door=model(hatch,false);
 for(let i=0;i<10;i++){
    const l=L(-.419,.962,i/10),r=L(-.419,.962,(i+1)/10);
    door.face(sideAt(1,8.256,l,.011),sideAt(1,9.388,l,.011),sideAt(1,9.388,r,.011),sideAt(1,8.256,r,.011),
       i===0?lagoon:porcelain,skin)
 }
 door.pole([1.541,3.29,8.64],[1.541,3.29,8.958],.033,metal,alloy);
 door.bulb(1.419,3.61,8.853,.057,.226,.16,ink,skin);door.end();
 // Curved livery lettering. The decal follows the original skin exactly.
 const title=R8.canvasTexture(1024,96,(ctx,w,h)=>{
   ctx.fillStyle='#144475';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.font='bold 63px Arial,sans-serif';ctx.fillText('TWINBERRY   AIR',w*.46,h*.506,w*.74);
   ctx.fillStyle='#0e929c';ctx.font='bold 41px sans-serif';ctx.fillText('双莓航空',w*.895,h*.5,w*.179)
 },'双莓航空 · 机身字样');
 const label=new T.MeshBasicMaterial({map:title,side:T.DoubleSide,transparent:true,depthWrite:false});
 for(let s of [-1,1]){
   const geo=new T.PlaneGeometry(1,1,12,5),v=geo.attributes.position;
   for(let i=0;i<v.count;i++){
     const xyz=sideAt(s,5.21-s*v.getX(i)*5.41,.919+.309*v.getY(i),.018);
     v.setXYZ(i,...xyz)
   }
   geo.computeBoundingSphere();draw(detail,geo,label,'航司标识',false)
 }


 const hide=coat('座椅 · 雾蓝细纹皮革',33,0x334a4e);
 const carpet=coat('客舱 · 深海绒毯',5,0x192523);
 // Cabin lights have a bounded local response. No extra shadow lights or
 // world-space light grids are allocated on the two islands.
 for(const [index,m]of [lining,hide,carpet].entries()){
    m.customProgramCacheKey=()=>'tb108-interior-'+index;
    m.onBeforeCompile=sh=>{
       sh.uniforms.night108=nightMix;sh.uniforms.grain108={value:lut};
       sh.vertexShader='varying vec3 spot108;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         #ifdef USE_INSTANCING
           spot108=(instanceMatrix*vec4(position,1.)).xyz;
         #else
           spot108=position;
         #endif`);
       sh.fragmentShader='varying vec3 spot108;uniform float night108;uniform sampler2D grain108;\n'+sh.fragmentShader
         .replace('#include <opaque_fragment>',`
           vec3 p108=spot108;
           float side108=abs(p108.x);
           float station108=fract(p108.z/.944+.5)-.5;
           float zone108=exp(-7.1*station108*station108);
           float cove108=exp(-13.*abs(side108-.481))*smoothstep(4.,4.32,p108.y);
           float lamp108=exp(-6.8*abs(side108-.775))*zone108;
           float wash108=zone108*exp(-2.2*abs(side108-1.326))*exp(-1.69*abs(p108.y-3.63));
           float bias108=.231+.138*smoothstep(2.42,3.882,p108.y)+.366*wash108+.429*lamp108;
           vec3 bounce108=vec3(1.,.831,.617)*(.541*cove108+.72*lamp108+.238*night108);
           vec3 tone108=diffuseColor.rgb*(bounce108+vec3(.81,.896,.992)*bias108);
           outgoingLight=outgoingLight*(.584-.232*night108)+tone108;
           outgoingLight*=.694+.306*smoothstep(2.31,2.807,p108.y);
           ${index?`float grain108v=texture2D(grain108,(p108.xy+p108.z*vec2(.374,.515))*2.09).b;
           outgoingLight*=.804+.375*grain108v;`:''}
           #include <opaque_fragment>`)
    }
 }
 // Extruded radiused profiles. The bevel is part of the mesh even in the
 // nearest row. All sixty seats share the same small set of geometries.
 function cushion(w,h,d,r,e=.013,n=4){
   const p=[],ix=[],step=(n+1)*4;
   for(let [inset,z] of [[e,-d*.5],[0,-d*.5+e],[0,d*.5-e],[e,d*.5]]){
     const base=p.length/3;
     for(let side=0;side<4;side++){
       const x=(side===0||side===3?1:-1)*(w*.5-r),y=(side<2?1:-1)*(h*.5-r);
       for(let i=0;i<=n;i++){
         const a=HALF*(side+i/n);p.push(x+(r-inset)*cos(a),y+(r-inset)*sin(a),z)
       }
     }
     if(base)for(let i=0;i<step;i++){
        const a=base+i,b=base+(i+1)%step;
        ix.push(a-step,b-step,b,a-step,b,a)
     }
   }
   for(let i=1;i<step-1;i++)ix.push(0,i+1,i,3*step,3*step+i,3*step+i+1);
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
   return g
 }
 // Two posts and a transverse seat beam per pair; exactly three arm
 // rests serve each two-seat bank. The dark pocket and tray slip behind
 // the belt anchors, away from the adjacent passenger's knees.
 function cabinRails(b){
    const jig=new T.Group(),unit=model(jig,false),cap=model(jig,false);
    const positions=new T.Matrix4();
    const repeat=(part,near)=>{
       const mesh=new T.InstancedMesh(part.geometry,part.material,near?4:15);
       mesh.name=near?'座椅 · 控制与转轴':'座椅 · 双联扶手与交叉支撑';
       let n=0;
       for(let i=-7;i<=7;i++)if(!near||abs(i)>=6){
         mesh.setMatrixAt(n++,positions.makeTranslation(0,0,i*pitch))
       }
       mesh.computeBoundingSphere();b.parent.add(mesh)
    };
    for(let s of [-1,1]){
       for(let u of [.473,1.017]){
         b.panel(s*u,2.36,0,.051,.014,14.482,0x576c75,lining);
         b.panel(s*u,2.367,0,.016,.001,14.464,metal,lining)
       }
       {
          const z=0;
          const pad=(u,h,v,w,H,D,c,mat=lining)=>unit.panel(s*u,h,z+v,w,H,D,c,mat);
          pad(.809,2.679,-.025,1.076,.067,.286,0x294656);
          for(let u of [.473,1.017]){
             pad(u,2.396,-.036,.082,.058,.384,metal);
             for(let t of [-1,1]){
                const p=[s*u,2.423,z-.04+t*.151],q=[s*u,2.676,z-.04+t*.059];
                unit.pole(p,q,.031,chrome,lining,5)
             }
          }
          for(let u of [.292,.809,1.324]){
             pad(u,2.784,-.169,.041,.237,.081,0x415b67);
             pad(u,2.903,-.194,.039,.302,.058,0x6c858e);
             pad(u,3.044,-.046,.046,.039,.435,0x254250);
             pad(u,3.073,-.048,.052,.021,.429,0xbb9879);
             pad(u,3.054,-.258,.047,.052,.044,metal);
             {
                cap.panel(s*u,3.087,.104,.027,.009,.046,0x436172,lining);
                cap.pole([s*u-.027,3.041,z-.211],[s*u+.027,3.041,z-.211],.019,chrome,lining,9)
             }
          }
       }
    }
    unit.end();const count=jig.children.length;cap.end();
    jig.children.forEach((part,j)=>repeat(part,j>=count))
 }
 function lapWebbing(b){
    // Full strap width is measured in the seat frame. Occupied belts
    // arc over the thighs. Unoccupied belts rest open on the cushion.
    for(let row=-7;row<=7;row++)for(let x of seatX108){
       const z=row*pitch,i=occupiedRows.findIndex(([n,u])=>row===n&&u===x);
       const seated=i>=0,col=seated?0x364756:0x4c616b,h=2.932+.012*cos(i*2.837);
       for(let s of [-1,1]){
          const line=seated?[[.223,2.777,-.115],[.221,2.944,.049],[.196,h+.095,.137],
             [.113,h+.122,.156],[.02,h+.126,.163]]:
             [[.219,2.783,-.114],[.207,2.847,-.087],[.108,2.849,-.017],[.059,2.85,.049+.047*s]];
          const edge=(j,k)=>{
             const [u,y,v]=line[j];return [x+s*u,y+k*(j<2?.007:.002),z+v+k*.021]
          };
          for(let j=1;j<line.length;j++){
             b.face(edge(j-1,-1),edge(j-1,1),edge(j,1),edge(j,-1),col,lining)
          }
          const [u,H,v]=line[line.length-1];
          if(!seated||s>0){
             const a=x+(seated?0:s*u);
             b.panel(a,H+.006,z+v,seated?.069:.047,.015,.049,chrome,lining);
             b.panel(a,H+.014,z+v,.027,.006,.036,s>0?0x6c8691:night,lining)
          }
       }
    }
 }
 const seatX108=[-1.067,-.551,.551,1.067];
 const seatBatches=[];
 function rowArray(parent,geometry,mat,name,x=0,y=0,z=0,angle=0,range=0){
    const seats=new T.InstancedMesh(geometry,mat,range===1?16:range===2?44:60),m=new T.Matrix4();
    seats.name=name;
    let index=0;
    for(let i=-7;i<=7;i++)for(let p of seatX108){
        if(range===1&&abs(i)<6||range===2&&abs(i)>=6)continue;
        m.makeRotationY(angle);m.setPosition(x+p,y,z+i*pitch);seats.setMatrixAt(index++,m)
    }
    seats.computeBoundingSphere();parent.add(seats);seatBatches.push(seats)
 }
 function seatbacks(){
    const jig=new T.Group(),b=model(jig,false);
    const soft=(x,y,z,w,h,d,r,col,m=hide,a=0)=>{
       const g=cushion(w,h,d,r,min(.013,r*.49,d*.35),r>.039?4:2);
       b.primitive(g,x,y,z,1,1,1,col,m,[a,0,0]);g.dispose()
    };
    soft(0,2.775,-.034,.454,.15,.478,.051,0x397681);
    b.panel(0,2.708,-.051,.424,.047,.397,0x193946,lining);
    soft(0,3.203,-.296,.439,.863,.159,.073,0x163d53,hide,-.117);
    soft(0,3.591,-.336,.427,.292,.182,.091,0x2d6771);
    soft(0,3.604,-.338,.337,.249,.194,.058,0xdfd0b5);
    soft(0,3.581,-.439,.27,.144,.009,.027,0xe9ddc7,hide);
    for(let side of [-1,1]){
       const x=side*.203;
       b.pipe([[x,3.494,-.384],[x*.993,3.633,-.391],[x*.904,3.698,-.391],[x*.607,3.729,-.391]],.0027,sand,lining,4,7);
       b.pole([side*.143,3.528,-.438],[side*.143,3.659,-.438],.0014,wood,lining,4);
       b.pole([side*.161,2.985,-.387],[side*.161,3.121,-.401],.0058,metal,lining,6);
       b.panel(side*.161,2.991,-.383,.023,.029,.039,chrome,lining);
    }
    soft(0,3.298,-.399,.358,.219,.043,.022,0x132833,hide);
    soft(0,3.052,-.367,.338,.184,.034,.017,0xc5c2ad,lining);
    b.panel(0,3.128,-.391,.061,.019,.014,metal,alloy);
    b.panel(0,3.109,-.396,.017,.042,.012,0x455a69,lining);
    b.panel(0,2.84,-.371,.326,.021,.01,0x122d3c,lining);
    b.panel(.093,2.841,-.378,.035,.03,.007,metal,lining);
    soft(0,2.83,-.352,.337,.171,.031,.024,0x214856);
    b.panel(.046,2.921,-.358,.167,.051,.012,pearl,lining);
    b.panel(.045,2.935,-.368,.154,.009,.011,lagoon,lining);
    b.pole([-.163,2.893,-.369],[.163,2.893,-.369],.0046,wood,lining,5);
    b.end();
    for(let part of jig.children)rowArray(cabin,part.geometry,part.material,'云湾座椅 · '+part.material.name,0,0,0,0,1);
    // The middle eleven rows sit behind the close seat backs. They keep
    // the same outlines, screens and armrests but omit the hidden stitching.
    const middle=new T.Group(),far=model(middle,false);
    far.panel(0,2.775,-.034,.454,.15,.478,0x397681,lining);
    far.panel(0,2.708,-.051,.424,.047,.397,0x193946,lining);
    far.panel(0,3.201,-.296,.439,.866,.159,0x153b49,lining,0,[-.117,0,0]);
    const pad=cushion(.407,.29,.186,.072,.014,2);
    far.primitive(pad,0,3.591,-.336,1,1,1,0x295965,lining);
    far.primitive(pad,0,3.605,-.346,.815,.826,1.031,0xe0d3bb,lining);
    pad.dispose();
    far.panel(0,3.298,-.399,.358,.219,.042,ink,lining);
    far.panel(0,3.052,-.367,.338,.184,.034,0xcecfbd,lining);
    far.panel(0,2.832,-.352,.337,.171,.031,0x223947,lining);
    far.panel(0,3.128,-.391,.06,.026,.014,metal,lining);
    far.panel(0,2.84,-.373,.323,.019,.008,0x112e3c,lining);
    far.panel(.027,2.928,-.356,.194,.033,.014,0x9ac8c5,lining);
    far.end();
    for(let part of middle.children)rowArray(cabin,part.geometry,part.material,'云湾座椅 · 中排',0,0,0,0,2);
    const map=R8.canvasTexture(512,288,(ctx,w,h)=>{
       const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#123650');sky.addColorStop(1,'#177895');
       ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
       ctx.fillStyle='#eff7fc';ctx.font='bold 31px Arial';ctx.fillText('TB 108',24,43);
       ctx.font='19px sans-serif';ctx.fillText('双莓岛   /   ISLAND TOUR',214,40);
       const px=x=>262+x*.022,pz=z=>214+z*.018;
       if(typeof data!=='undefined'&&data.districts)for(let k of ['west','east']){
         const points=data.districts[k];if(!points?.length)continue;
         ctx.fillStyle=k==='east'?'#54c2ac':'#47a09c';ctx.beginPath();
         for(let [x,z]of points)ctx.lineTo(px(x),pz(z));
         ctx.closePath();ctx.fill()
       }
       ctx.lineWidth=4;ctx.strokeStyle='#ffe4a1';ctx.beginPath();
       for(let [x,y,z]of fixes)ctx.lineTo(px(x),pz(z));
       ctx.stroke();
       ctx.fillStyle='#ffffff';ctx.beginPath();ctx.moveTo(211,223);ctx.lineTo(244,214);ctx.lineTo(213,207);
       ctx.lineTo(219,214);ctx.closePath();ctx.fill();
       ctx.fillStyle='#effcff';ctx.fillRect(23,264,457,3)
    },'TB 108 · 航线图');
    const mat=new T.MeshBasicMaterial({map});
    rowArray(cabin,new T.PlaneGeometry(.319,.178),mat,'航线屏',0,3.299,-.422,PI)
 }


 function stairs(x,z){
   const platform=frame('登机梯',root),b=model(platform);
   platform.position.set(x,ground,z);
   b.panel(2.052,2.28,8.822,1.198,.137,1.379,porcelain,skin);
   b.panel(4.484,.392,8.822,4.742,.287,1.341,ink,skin);
   for(let s of [-1,1]){
      const lane=8.822+s*.648;
      b.pole([2.51,2.276,lane],[6.62,.139,lane],.102,chrome,alloy,8);
      b.pole([2.471,3.291,lane],[6.619,1.101,lane],.033,lagoon,skin,8);
      b.pole([1.386,3.291,lane],[2.477,3.291,lane],.039,lagoon,skin,8);
      for(let xx of [2.881,5.795]){
         b.pole([xx,.236,lane-.134*s],[xx,.236,lane+.129*s],.236,rubber,matt,14);
         b.pole([xx,.236,lane],[xx,.236,lane+.141*s],.121,chrome,alloy,9)
      }
      b.pole([2.516,.394,lane],[2.516,3.298,lane],.042,skyGrey,alloy,7)
   }
   for(let i=0;i<13;i++){
      const x=6.432-.302*i,y=(i+1)*.1674;
      b.panel(x,y-.046,8.822,.324,.092,1.217,porcelain,skin);
      b.panel(x+.107,y+.004,8.822,.047,.011,1.164,ink,matt);
      if(i%3===0)for(let s of [-1,1])b.pole([x,y-.081,8.822+s*.648],[x,y+1.039,8.822+s*.648],.026,chrome,alloy,8)
   }
   b.end();return platform
 }
 const boarding=stairs(standX,standZ);
 const cabin=frame('观光客舱',tree);
 const passengers=[],travellers=frame('客舱 · 乘客',cabin);
 const clothing=[
  ['#d9c7a6','#7e8d98','#374450',.932],['#50647b','#abc8b8','#d7cdaf',.981],
  ['#c16758','#f4c9a1','#675467',.94],['#357675','#769db5','#ddd1bc',.97],
  ['#bbc4bf','#c79362','#3f3a46',.935],['#80715e','#efc294','#294457',.989]
 ];
 // Leave the aisle and both window viewpoints free.
 const occupiedRows=[[-5,-.551],[-5,1.067],[-4,.551],[-3,-1.067],[-2,.551],[-2,1.067],
    [-1,-.551],[0,1.067],[1,-1.067],[1,-.551],[2,.551],[3,-1.067],[4,-.551],[4,1.067],[5,.551],[6,-1.067]];
 // Keep the existing adult skeleton and the rest pose outside this aircraft.
 // In the local sagittal plane solve both leg links once, with the shoe
 // parallel to the 7 mm sole datum used by the wardrobe meshes.
 const carpetY=2.3665;
 function seatFit(a,type,i){
    const scale=a.scale,legAngles=[],hip=2.932+.012*cos(i*2.837),z=-.039;
    for(let k of [7,13]){
       const u=a.bones[k].position,v=a.bones[k+1].position,w=a.bones[k+2].position;
       const ankle=carpetY+scale*(casts[type].joints[k+2][1]-.007);
       const dy=(hip-ankle)/scale+u.y,dz=(.299+.013*sin(i*1.27+k)-z)/scale-u.z;
       const h=hypot(v.y,v.z),l=hypot(w.y,w.z),d=hypot(dy,dz);
       const bend=(b,c)=>Math.acos(clamp((d*d+b*b-c*c)/(2*d*b),-1,1));
       const angle=Math.atan2(dz,dy);
       const thigh=Math.atan2(v.z,-v.y)-angle-bend(h,l);
       const shank=Math.atan2(w.z,-w.y)-angle+bend(l,h);
       legAngles.push([thigh,shank-thigh,-shank])
    }
    a.root.position.set(occupiedRows[i][1],hip-.49*scale,pitch*occupiedRows[i][0]+z);
    return legAngles
 }
 function seated(a,t,i){
    a.pose(t,0,false,'休息');
    const b=a.bones;
    b[0].rotation.set(0,0,0);
    b[1].rotation.set(.083+.009*cos(t*.714),.013*sin(t*.38),.006*cos(t*.433));
    b[2].rotation.y+=.059*sin(t*.62);
    b[3].rotation.y+=(.151+.088*(i%3))*sin(.473*t+i*9.37);
    b[3].rotation.x+=i%3?.116:.052;
    for(let j=0;j<2;j++){
       const id=4+j*6,s=j?-1:1,leg=a.sitting108[j];
       b[id].rotation.set(-.617,-s*.104,-s*.156);
       b[id+1].rotation.set(-.808,-s*(.396+.042*sin(t*.604)),-s*.116);
       b[id+2].rotation.set(.052,-s*.078,0);
       for(let k=0;k<3;k++)b[id+3+k].rotation.set(leg[k],0,0)
    }
 }
 function guests(t,view){
    const visible=view===3||t>3.153&&t<boardEnd;
    travellers.visible=visible;
    if(!local||t<.11)return;
    if(passengers.length<occupiedRows.length){
       const i=passengers.length;
       const look=['host','ranger','coach','host','guide','ranger'][(i*7+2)%6];
       const a=makeActor(look,clothing[(i*5+1)%6]),g=a.root;
       travellers.add(g);g.name='旅客 · '+(i+1);
       if(g.userData.visitorDye)g.userData.visitorDye.value=(i*5+2)%9;
       a.sitting108=seatFit(a,look,i);
       seated(a,t+i*.716,i);
       passengers.push(a)
    }
    if(!visible)return;
    for(let i=0;i<passengers.length;i++)seated(passengers[i],t+.716*i,i)
 }
 let furnished=false;
 function furnish(){
   if(furnished)return;furnished=true;
   const b=model(cabin,false);

   b.panel(0,2.31,.12,2.598,.113,19.918,0x233843,carpet);
   b.panel(0,2.37,.28,.581,.014,18.424,0x33515b,carpet);
   const roofY=x=>4.43-.277*x*x;
   for(let j=0;j<14;j++){
      const x=(j-7)*.07,u=x+.07;
      b.face([x,roofY(x),-8.917],[u,roofY(u),-8.917],[u,roofY(u),9.597],[x,roofY(x),9.597],0xdfdbce,lining)
   }
   for(let s of [-1,1]){
      b.panel(s*.322,2.374,-.15,.019,.021,17.194,0x917c5a,lining);
      // The heel cove follows the real shell, clear of window-seat legs.
      for(let a of [-.44,-.352,-.264,-.176]){
        const edge=(u,z)=>sideAt(s,z,u,-.108);
        b.face(edge(a,-8.01),edge(a,8.01),edge(a+.088,8.01),edge(a+.088,-8.01),0x879ca2,lining)
      }
      function liner(a,d,steps){
         for(let i=0;i<steps;i++){
           const u=L(a,d,i/steps),v=L(a,d,(i+1)/steps);
           b.face(sideAt(s,-8.092,u,-.089),sideAt(s,8.154,u,-.089),
              sideAt(s,8.154,v,-.089),sideAt(s,-8.092,v,-.089),0xd6dee1,lining)
         }
      }
      liner(-.455,.048,6);liner(.656,1.209,6);
      // The bins live INSIDE the barrel. A continuous suspension rail and
      // transverse cheeks carry the load floor. The front plug opening
      // remains clear at z=8.261. Only the two working lids are articulated.
      const out=(u,h,v,w,H,D,c,mat=lining)=>b.panel(s*u,h,v,w,H,D,c,mat);
      const profile=[[.455,4.355],[.449,4.326],[.439,4.256],[.434,4.159],
         [.441,4.111],[.456,4.075],[.479,4.043],[.511,4.02],[.551,4.005],[.586,4.003]];
      const end=8.5*pitch;
      const cheek=[[.47,4.357],[.696,4.286],[.902,4.141],[1.009,4.009],
         [.572,4.009],[.491,4.046],[.461,4.114]];
      const point=(q,z)=>[s*q[0],q[1],z];
      const run=(a,d,c,z0=-end,z1=end)=>b.face(point(a,z0),point(a,z1),point(d,z1),point(d,z0),c,lining);
      run([.571,3.976],[1.051,3.976],0xe0e3df);
      run([1.051,3.976],[1.051,4.011],0xb0bdbf);
      run([1.051,4.011],[.571,4.011],0x73848a);
      run([.571,4.011],[.571,3.976],0x4d6068);
      for(let i=0;i<=2;i++)run(cheek[i],cheek[i+1],0x6c767a);
      out(.484,4.357,0,.081,.041,2*end,0x606d72);
      out(.556,3.989,0,.035,.029,2*end,0xc9b495);
      out(.568,3.975,0,.014,.008,2*end,0xffebc3,hot);
      out(.392,4.368,0,.104,.041,2*end,0xf3f1e9);
      out(.423,4.345,0,.029,.012,2*end,0xffeccb,hot);
      out(.322,4.375,0,.032,.008,2*end,0x849399);
      for(let j=0;j<=9;j++){
         const v=-end+min(2*j,17)*pitch;
         for(let sign of [-1,1])for(let i=0;i<cheek.length;i++){
            const z=v+.009*sign;
            b.face(point(cheek[i],z),point(cheek[(i+1)%cheek.length],z),[s*.667,4.132,z],[s*.667,4.132,z],0x728287,lining)
         }
         for(let i=0;i<cheek.length;i++)run(cheek[i],cheek[(i+1)%cheek.length],0x59696e,v-.009,v+.009);
         b.pole([s*.467,4.319,v],[s*.647,4.297,v],.022,chrome,lining,7);
         b.pole([s*.645,4.304,v],[s*.962,4.039,v],.026,metal,lining,7);
         if(j===9)break;
         const width=(j===8?1:2)*pitch-.009,z=v+.5*(width+.009);
         const opening=(s>0&&j===7)||(s<0&&j===2);
         const lid=opening?frame('行李舱 · 上翻门',cabin):null;
         const obj=opening?model(lid,false):b;
         const origin=opening?[s*.455,4.355,z]:[0,0,0];
         const xyz=(u,h,v)=>[s*u-origin[0],h-origin[1],v-origin[2]];
         const skinPoint=(i,t,inside=0)=>xyz(profile[i][0]+inside,profile[i][1],z+t*width*.5);
         // Share vertices along each roll so specular light turns around
         // the lower lip without the dark bands of the planar lining.
         const doorSkin=new T.BufferGeometry(),coords=[],indices=[];
         for(let i=0;i<profile.length;i++){
            for(const t of [-1,1])coords.push(...skinPoint(i,t));
            if(!i)continue;
            const a=2*i;
            indices.push(a-2,a,a+1,a-2,a+1,a-1)
         }
         doorSkin.setAttribute('position',new T.Float32BufferAttribute(coords,3));
         doorSkin.setIndex(indices);doorSkin.computeVertexNormals();
         obj.primitive(doorSkin,0,0,0,1,1,1,0xe7e8e1,lining);doorSkin.dispose();
         for(let i=1;i<profile.length;i++){
            if(opening){
               obj.face(skinPoint(i-1,-1,.015),skinPoint(i,-1,.015),skinPoint(i,1,.015),skinPoint(i-1,1,.015),0xb6c1c1,lining);
               for(let t of [-1,1])obj.face(skinPoint(i-1,t),skinPoint(i,t),skinPoint(i,t,.015),skinPoint(i-1,t,.015),metal,lining)
            }
         }
         const pad=(u,h,p,w,H,D,c)=>obj.panel(...xyz(u,h,z+p),w,H,D,c,lining);
         pad(.431,4.166,0,.012,.06,.214,0x9ca8a8);
         pad(.424,4.161,0,.007,.037,.172,0x445965);
         pad(.415,4.178,0,.022,.015,.163,0xe6e2d9);
         pad(.414,4.177,.088,.021,.012,.016,lagoon);
         if(opening){
           lid.position.set(...origin);obj.end();bins.push([lid,s]);
           for(let k of [-1,1]){
             const lane=z+k*.414;
             const shape=cushion(.288,.161,.684,.043,.012,4);
             b.primitive(shape,s*.704,4.092,lane,1,1,1,k<0?0x43657d:0xb57d52,lining);
             shape.dispose();
             for(let m of [-1,1])out(.558,4.092,lane+m*.176,.008,.128,.031,0x314653);
             out(.539,4.094,lane,.014,.021,.151,0x354b55);
             for(let m of [-1,1])out(.549,4.094,lane+m*.079,.032,.032,.019,chrome)
           }
         }
      }
      // A row-specific passenger service unit with two adjustable air
      // outlets, a pair of recessed reading lights and a call button.
      const lens=new T.CircleGeometry(1,16).rotateX(HALF);
      for(let i=-7;i<=7;i++){
         const z=i*pitch,close=abs(i)>=5;
         out(.813,3.966,z,.392,.024,.436,0xabb9b8);
         out(.817,3.952,z,.345,.009,.395,0xe3e4dc);
         for(let u of [.731,.897]){
            b.disc(s*u,3.946,z+.079,.061,.012,0x627478,lining,close?14:9);
            b.primitive(lens,s*u,3.939,z+.079,.043,1,.043,u<.81?0xffedce:0xe2dfcf,u<.81?hot:lining);
            b.disc(s*u,3.944,z-.077,.043,.017,0x9aa8a9,lining,close?11:8);
            b.primitive(lens,s*u,3.934,z-.077,.028,1,.028,0x344952,lining)
         }
         out(.813,3.942,z-.014,.036,.012,.044,lagoon,lining);
         out(.813,3.933,z-.014,.016,.006,.021,0xbaf7ef,hot);
         out(1.331,3.52,z+.471,.018,.837,.014,0xc6ced0)
      }
      lens.dispose();
      // Rear/forward returns step in from the end ribs of the load floor.
      out(.785,4.061,-8.421,.518,.174,.789,0xd7dcd9);
      if(s<0)out(.791,4.088,8.787,.441,.184,1.517,0xd6dad7)
   }
   for(let j=-7;j<=7;j++){
      const z=pitch*j;
      b.panel(0,4.404,z,.398,.024,.147,0x98a3a4,lining);
      b.panel(0,4.389,z,.338,.01,.094,0xe8edeb,hot);
      for(let side of [-1,1]){
         b.panel(side*.284,2.381,z,.016,.008,.134,0xe3dfb9,hot);
         b.panel(side*.256,4.402,z,.029,.008,.847,0xd5d8d3,lining)
      }
   }
   seatbacks();
   const railGroup=frame('座轨 · 共用扶手和腰带',cabin),rails=model(railGroup,false);
   cabinRails(rails);lapWebbing(rails);rails.end();seatBatches.push(railGroup);
   // A contact shadow stays with each shoe on the moving deck. One small
   // texture shared by the foot pairs, independent of sun and flight phase.
   const penumbra=R8.canvasTexture(64,64,ctx=>{
      const fade=ctx.createRadialGradient(32,32,0,32,32,32);
      fade.addColorStop(0,'rgba(0,0,0,.86)');fade.addColorStop(.49,'rgba(0,0,0,.56)');
      fade.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=fade;ctx.fillRect(0,0,64,64)
   },'鞋底柔影');
   const contact=new T.InstancedMesh(new T.PlaneGeometry(.212,.398).rotateX(-HALF),
      new T.MeshBasicMaterial({map:penumbra,transparent:true,depthWrite:false}),occupiedRows.length*2);
   const M=new T.Matrix4();let index=0;
   for(const [row,x] of occupiedRows)for(const k of [-1,1])contact.setMatrixAt(index++,
     M.makeTranslation(x+.099*k,carpetY+.002,pitch*row+.357));
   contact.name='客舱 · 接地影';contact.computeBoundingSphere();railGroup.add(contact);

   b.panel(0,3.386,9.565,2.497,2.186,.111,pearl,lining);
   b.panel(0,3.324,9.489,.896,1.877,.07,ink,lining);
   b.panel(0,3.91,9.448,.195,.117,.009,lagoon,hot);
   for(let s of [-1,1]){
      const edge=i=>sideAt(s,-8.924,-.579+(HALF+.579)*i/23,-.058);
      for(let i=0;i<23;i++)b.face(edge(i),edge(i+1),[0,3.36,-8.924],[0,3.36,-8.924],0xd0d5d3,lining);
      b.panel(s*.63,3.146,-8.842,.29,1.448,.079,0xe1dfd3,lining);
      b.panel(s*.474,3.148,-8.793,.019,1.478,.043,metal,lining);
      b.panel(s*.64,3.378,-8.793,.145,.024,.029,0x6b838a,lining)
   }
   b.panel(0,3.287,-8.916,2.207,1.84,.091,sand,lining);
   b.panel(0,3.118,-8.833,.9,1.503,.081,0x1c4354,lining);
   b.panel(0,3.206,-8.782,.364,.252,.024,0x537483,lining);
   b.panel(.358,3.186,-8.764,.053,.213,.035,metal,lining);
   b.panel(0,4.19,-8.842,.819,.043,.077,0xffe9bb,hot);
   b.panel(-.921,3.051,8.729,.541,1.369,1.012,pearl,lining);
   for(let y of [2.632,2.971,3.314,3.621])b.panel(-.64,y,8.711,.027,.042,.654,metal,alloy);
   b.end();
   const signage=R8.canvasTexture(512,98,(ctx,w,h)=>{
     ctx.fillStyle='#07574c';ctx.fillRect(0,0,w,h);
     ctx.fillStyle='white';ctx.font='bold 58px sans-serif';ctx.textAlign='center';ctx.fillText('←  出口    EXIT',245,70)
   },'客舱 · 应急出口');
   R8.printOn(cabin,signage,0,4.207,9.407,.717,.137,PI);
   R8.printOn(cabin,signage,0,3.98,-8.816,.717,.137,0)
 }
 const parking=[];
 function solids(x,z,yaw,ramp){
   const co=cos(yaw),si=sin(yaw);
   const box=(u,v,w,d,y0,y1)=>bodyAt(x+u*co+v*si,z-u*si+v*co,w,d,
     y0+ground,y1+ground,'aircraft',yaw/rad);
   box(0,.3,2.877,19.735,1.418,4.596);
   box(0,11.294,2.017,3.323,1.684,4.096);
   box(0,12.985,1.128,.918,2.122,3.167);
   box(0,-10.971,1.707,3.071,2.763,4.548);
   box(0,-10.264,.516,4.688,4.278,8.879);
   box(0,-10.557,9.972,2.172,4.077,5.225);
   box(0,9.198,.471,.692,0,1.717);
   for(const s of [-1,1]){
     box(s*2.339,-1.271,.753,1.221,0,2.126);
     box(s*4.344,3.241,1.912,3.41,.444,2.356);
     box(s*3.223,.036,3.794,5.095,1.77,2.547);
     box(s*6.823,-.59,3.74,4.051,1.943,2.589);
     box(s*10.007,-1.691,3.451,3.227,2.188,2.823);
     box(s*12.813,-2.212,2.494,2.175,2.496,3.113);
     box(s*13.907,-2.409,.417,2.128,2.667,4.446)
   }
   if(ramp)box(4.136,8.822,5.112,1.448,0,3.287)
 }
 function park(x,z,yaw=0,index=1){
   const dock=tree.clone(true);
   dock.name='双莓航空 · 备用机 '+index;
   dock.position.set(x,ground,z);dock.rotation.y=yaw;root.add(dock);
   const [near,far]=dock.children,inner=frame('遮阳帘',near),b=model(inner,false);
   b.panel(0,3.492,0,2.286,1.051,16.456,index%2?ink:0x376076,matt);b.end();
   const item={dock,near,far,x,z};
   parking.push(item);solids(x,z,yaw,false);return item
 }
 park(2638,-192,0,2);park(2762,-192,0,3);
 solids(standX,standZ,0,true);


 // Soft contact under the wheel bogies, nacelles and belly. The same
 // metre-scaled pattern serves the two parked aircraft and TB 108. The
 // moving patch stays horizontal as the aeroplane pitches for rotation.
 const apronShade=(()=>{
   const size=34;
   const texture=R8.canvasTexture(512,512,(p,w,h)=>{
      p.translate(w*.5,h*.5);p.scale(w/size,h/size);
      function shadow(x,z,width,depth,strength,a=0){
         p.save();p.translate(x,z);p.rotate(a);p.scale(width,depth);
         const b=p.createRadialGradient(0,0,.03,0,0,1);
         b.addColorStop(0,'rgba(13,30,39,'+strength+')');
         b.addColorStop(.61,'rgba(14,26,35,'+.588*strength+')');
         b.addColorStop(1,'rgba(18,39,42,0)');
         p.fillStyle=b;p.fillRect(-1,-1,2,2);p.restore()
      }
      shadow(0,.9,3.027,13.59,.36);shadow(0,.93,1.739,12.46,.266);
      shadow(0,-10.157,6.6,2.871,.279);
      shadow(0,9.198,.699,.863,.926);
      for(let k of [-1,1]){
         shadow(6.942*k,-.538,9.151,3.637,.286,-.21*k);
         shadow(4.344*k,3.241,1.563,2.693,.528);
         shadow(2.339*k,-1.271,.837,1.286,.886);
         for(let j of [-1,1])shadow(2.339*k,-1.271+.388*j,.422,.341,.838)
      }
   },'机腹与轮胎接触光影');
   const mat=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,polygonOffset:true,
      polygonOffsetFactor:-1,polygonOffsetUnits:-1,opacity:.94});
   const unit=new T.PlaneGeometry(size,size);unit.rotateX(-PI/2);
   const o=new T.InstancedMesh(unit,mat,3);
   o.frustumCulled=false;o.name='双莓航空 · 停机位与滑行接地';
   o.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(o);
   const M=new T.Matrix4();
   parking.forEach(({x,z,dock},i)=>o.setMatrixAt(i,M.makeRotationY(dock.rotation.y).setPosition(x,ground+.045,z)));
   const update=p=>{
      o.count=p.altitude<.068?3:2;
      if(o.count===3){
         o.setMatrixAt(2,M.makeRotationY(p.yaw).setPosition(p.x,ground+.045,p.z));
         o.instanceMatrix.needsUpdate=true
      }
   };
   return {o,update}
 })();
 const flightDeck=frame('前挡与仪表遮光罩',tree);
 let refreshDeck=null;
 function cockpit(){
   if(refreshDeck)return;
   const b=model(flightDeck,false);
   b.panel(0,2.962,11.065,2.454,.59,.296,night,matt);
   b.panel(0,3.257,10.996,2.528,.123,.444,0x192932,matt,.037);
   b.panel(0,3.311,11.141,2.166,.064,.246,0x2b4048,matt,.019);
   b.panel(0,2.859,10.853,2.14,.041,.317,metal,alloy);
   b.panel(0,4.223,11.127,2.461,.173,.373,0x283944,matt,.036);
   for(let sign of [-1,1]){
     b.pole([sign*.831,3.236,11.196],[sign*1.076,4.243,11.084],.047,0x293d49,matt,10);
     b.pole([sign*.838,3.227,11.176],[sign*1.039,4.243,11.089],.015,metal,alloy,8);
     b.panel(sign*.738,3.057,10.884,.264,.296,.104,ink,matt,.017);
     for(let j=0;j<3;j++)for(let k=0;k<3;k++){
       const x=sign*(.644+j*.089),y=3.14-.088*k;
       b.pole([x,y,10.827],[x,y,10.791],.027,0x506672,alloy,10);
       b.panel(x,y+.036,10.826,.031,.006,.004,(j+k)%3?0x82d6ec:0xffb660,hot)
     }
   }
   b.panel(.204,3.786,11.245,.041,1.031,.059,0x182a33,matt,.012);
   b.end();
   let last=-1,ctx,lastGear='',lastDetent=-1,lastBrake=false;
   const texture=R8.canvasTexture(832,244,c=>{ctx=c},'航电 · 主飞行显示');
   texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;
   R8.printOn(flightDeck,texture,0,3.049,10.837,1.152,.337,PI);
   refreshDeck=(p,age)=>{
      const detent=Math.round(configuration.flaps),braking=configuration.spoilers>1;
      if(abs(age-last)<.235&&configuration.gear===lastGear&&detent===lastDetent&&braking===lastBrake)return;
      lastGear=configuration.gear;lastDetent=detent;lastBrake=braking;
      last=age;
      const block=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
      const type=(x,y,s,c='#cdecf2',size=23)=>{
         ctx.fillStyle=c;ctx.font='bold '+size+'px monospace';ctx.textAlign='center';ctx.fillText(s,x,y)
      };
      const deg=Math.round(((PI-p.yaw)/rad+720)%360);
      block(0,0,832,244,'#101b20');
      block(9,8,235,226,'#23465c');block(12,12,229,218,'#0a191e');
      type(126,47,'TB 108','#8fe6d4',32);
      type(126,96,'GS   '+Math.round(p.speed*1.944)+' KT');
      type(126,142,'HDG     '+String(deg).padStart(3,'0')+'°');
      type(126,192,'ALT '+Math.round(p.altitude*3.281)+' FT','#e6ce9e');
      ctx.save();ctx.beginPath();ctx.rect(257,11,314,218);ctx.clip();
      ctx.translate(414,118);ctx.rotate(-p.roll);
      const y=p.pitch*218;
      block(-246,-203,492,203+y,'#2b83a4');block(-246,y,492,204,'#916852');
      block(-233,y,466,3,'#eff7ed');
      for(let i=-3;i<=3;i++)if(i)block(-31,y+i*25,62,2,'#ebecde');
      ctx.restore();block(336,117,59,5,'#f4cf72');block(430,117,59,5,'#f4cf72');
      block(410,113,9,9,'#ffdfa3');
      for(let i=0;i<2;i++){
         const x=639+i*113;ctx.lineWidth=9;ctx.strokeStyle='#48c9ac';ctx.beginPath();
         ctx.arc(x,104,41,PI,PI*(1.15+1.369*min(1,(p.speed+18)/135)));ctx.stroke();
         type(x,116,String(22+Math.round(min(69,p.speed*.56))),'#abeaca');
         type(x,188,'N1 '+(i+1),'#7cbfc7',21)
      }
      block(587,206,232,28,'#101b20');
      type(641,227,'FLP '+detent,'#d5eafa',17);
      type(753,227,braking?'SPLR  G DN':'G '+lastGear,lastGear==='TRANSIT'?'#ffc57d':lastGear==='DOWN'?'#8ae9bf':'#d8e9f3',16);
      texture.needsUpdate=true
   }
 }


 const views=['机外','左舷','右舷','客舱','机头'];
 const sectors=[
   [0,'蓝莓东岸'],[.132,'星湾湖群'],[.316,'双岛海峡'],[.404,'草莓西岬'],
   [.586,'蓝莓与草莓湾'],[.672,'双莓南岸'],[.81,'外海回转']
 ];
 const zone=p=>{
   let i=0;
   while(i+1<sectors.length&&p.distance>=sectors[i+1][0]*pathLength)i++;
   return i
 };
 const album=()=>{
   let book=Trips.book;
   if(!book.tb108||typeof book.tb108!=='object')book.tb108={};
   return book.tb108
 };
 let local=null;
 function placeAircraft(p,t,view=0){
   apronShade.update(p);controls108(t,p);
   tree.position.set(p.x,p.y,p.z);
   tree.rotation.set(-p.pitch,p.yaw,p.roll,'YXZ');
   for(const [leg,s]of legs){
      const stow=rise(.38,1,p.retract);
      leg.position.y=s?1.963:1.657+.231*stow;
      leg.visible=p.retract<1;
      leg.rotation.set(s?0:HALF*p.retract,0,-s*HALF*p.retract)
   }
   const open=1-rise(6.611,boardEnd-.166,t)+rise(parked,parked+1.13,t);
   hatch.position.set(.156*rise(0,.23,open),0,-1.224*open);
   boarding.position.x=standX+2.418*min(rise(boardEnd-.386,boardEnd+.83,t),1-rise(parked-.836,parked+.15,t));
   for(let o of rotors)o.rotation.z=t*4.75+.188*p.distance;
   flightDeck.visible=!!local&&view===4&&t>=boardEnd;
   if(flightDeck.visible){cockpit();refreshDeck(p,t)}
   cabin.visible=!!local&&(view===1||view===2||view===3||t>3.5&&t<boardEnd);
   if(cabin.visible&&!furnished)furnish();
   for(const [lid,s] of bins){
      const closed=rise(boardEnd-.696+(s>0?0:.293),boardEnd+.241+(s>0?0:.293),t);
      lid.rotation.z=-s*1.413*(1-closed)
   }
   if(local)guests(t,view);
   for(const seats of seatBatches)seats.visible=view===3||t<boardEnd;
 }
 placeAircraft(pose(0),0);
 detailCallbacks.push(camera=>{
    const eye=camera.position;
    const d=eye.distanceToSquared(tree.position);
    // The scope resolves the landing gear at a kilometre. Keep the
    // ordinary aircraft batches for all other views of the airfield.
    const lens=Trips.active?.kind==='airportOverlook10'&&Trips.active.index===1;
    tree.visible=!!local||d<1640*1640;
    const close=lens||!!local||d<212*212;
    apronShade.o.visible=lens||d<497*497||parking.some(o=>eye.distanceToSquared(o.dock.position)<491*491);
    fine.visible=close&&!flightDeck.visible;coarse.visible=!close;
    if(!local)for(const [leg]of legs)leg.visible=close;
    for(let o of parking){
       const range=eye.distanceToSquared(o.dock.position);
       o.dock.visible=range<1170*1170;
       o.near.visible=lens||range<133*133;o.far.visible=!o.near.visible;
       for(let i=2;i<o.dock.children.length;i++)o.dock.children[i].visible=o.near.visible
    }
    boarding.visible=lens||eye.distanceToSquared(boarding.position)<247*247;
    const t=waveTime.value;
    flash.color.setScalar((t%1.22<.074||t%1.22>.193&&t%1.22<.263)?4.81:.112);
    beacon.color.setScalar(.116+4.11*Math.pow(max(0,cos(5.22*t)),22));
    lining.emissive.setRGB(.008+.023*nightMix.value,.009+.016*nightMix.value,.012+.006*nightMix.value)
 });
 function viewSet(s,n){
    s.view=(n+views.length)%views.length;s.pan=s.tilt=0;
    if(s.view>=1&&s.view<=3)furnish();
    placeAircraft(s.p,s.age,s.view);optics.reset()
 }
 function aircraftPoint(x,y,z){return new V(x,y,z).applyQuaternion(tree.quaternion).add(tree.position)}
 const boardingPath=[
   [0,0,1.623,50,0,3.28,8.7],[2.864,7.17,1.69,14.3,1.18,3.32,9.984],
   [3.863,6.982,1.682,8.822,1.15,3.361,8.822],
   [5.993,2.511,3.941,8.822,.48,3.546,8.822],
   [6.69,.679,3.974,8.822,-.04,3.316,6.359],
   [boardEnd,.025,3.962,7.57,0,3.18,-5.61]
 ];
 function boardingView(age){
    let i=1;while(i<boardingPath.length-1&&boardingPath[i][0]<age)i++;
    const a=boardingPath[i-1],b=boardingPath[i],f=ease((age-a[0])/(b[0]-a[0]));
    const coord=j=>L(a[j],b[j],f);
    return [aircraftPoint(coord(1),coord(2),coord(3)),aircraftPoint(coord(4),coord(5),coord(6))]
 }
 function lens(s){
   const p=s.p,pan=s.pan,tilt=s.tilt;
   if(s.age<boardEnd)return Trips.gaze(...boardingView(s.age),66);
   if(s.view===0){
      const a=pan+.367,vertical=clamp(.216+tilt,-.31,1.13);
      const d=innerHeight>innerWidth?42.17:32.83;
      const pos=aircraftPoint(-d*sin(a)*cos(vertical),3.01+d*sin(vertical),-d*cos(a)*cos(vertical));
      pos.y=max(ground+2.421,pos.y);
      const target=aircraftPoint(0,2.97,1.047);
      Trips.gaze(pos,target,56,-.109*p.roll);
      return
   }
   let origin,dir,fov,bank;
   if(s.view===1||s.view===2){
      const k=s.view===1?1:-1,z=k>0?pitch*3:-pitch*4;
      origin=aircraftPoint(k*1.152,3.498,z);
      const heading=clamp(pan,-.429,.429);
      dir=new V(k*cos(heading),Math.tan(clamp(tilt-.159,-.573,.191)),k*sin(heading)+.183);
      fov=65;bank=0
   }else if(s.view===3){
      origin=aircraftPoint(.0,3.852,-7.645);
      const a=clamp(pan,-1.27,1.27);
      dir=new V(-sin(a),Math.tan(clamp(tilt-.071,-.678,.486)),cos(a));fov=68;bank=-p.roll
   }else{
      origin=aircraftPoint(0,3.571,10.126);
      const a=clamp(pan,-.416,.416);
      dir=new V(-sin(a),Math.tan(clamp(tilt-(p.altitude>80?.139:.067),-.316,.211)),cos(a));
      fov=68;bank=-p.roll
   }
   Trips.gaze(origin,dir.applyQuaternion(tree.quaternion).add(origin),fov,bank)
 }
 function stage(s){
    if(s.age<boardEnd)return '就座';
    if(s.age<taxiEnd)return '到跑道';
    if(s.age<wheelsOff)return '去空中';
    if(s.age<touch-11.89)return '返航';
    return '下机'
 }
 function finish(s){
    if(Trips.active!==s||s.done)return;
    s.done=true;
    Trips.leave(true,'airportGate');
    toast('已回到 1 号登机口 · 本程留影 '+s.photos+' 张',2.8)
 }
 function update(s){
    const p=s.p=pose(s.age);
    placeAircraft(p,s.age,s.view);
    P.x=p.x;P.z=p.z;P.y=p.y+2.38;P.yaw=Math.atan2(sin(p.yaw),-cos(p.yaw));P.pitch=-.18;
    if(s.age<boardEnd){
       const [eye,target]=boardingView(s.age),seat=rise(boardEnd-.634,boardEnd,s.age);
       P.x=L(eye.x,p.x,seat);P.z=L(eye.z,p.z,seat);P.y=L(eye.y-1.623,p.y+2.38,seat);
       P.yaw=Math.atan2(target.x-eye.x,eye.z-target.z);
       P.pitch=Math.atan2(target.y-eye.y,hypot(target.x-eye.x,target.z-eye.z))
    }
    state.speed=p.speed;
    if(s.cut){
       const amount=1-rise(.025,.259,abs(s.age-boardEnd));
       s.cut.style.opacity=String(amount);s.cut.hidden=amount<.001
    }
    const airborne=s.age>=wheelsOff&&s.age<touch,slot=zone(p);
    const sight=airborne?sectors[slot][1]:p.phase;
    let message=s.age<boardEnd?'沿登机梯入舱　·　E 直接就座':
      '拖动环顾　·　C 换机位　·　F 调速　·　空格拍照';
    if(airborne)message=sight+'　·　'+(album()[slot]?'已留影':'拍照收藏')+'　·　已收集 '+sectors.filter((_,i)=>album()[i]).length+'/'+sectors.length;
    const view=s.age<boardEnd?'登机梯':views[s.view];
    Trips.status(p.phase+' · '+view+'　'+Math.round(p.altitude)+' m　'+Math.round(3.6*p.speed)+' km/h',message,s.age/duration)
 }
 function skip(s){
   s.follow=false;s.paused=false;
   if(s.age<boardEnd)s.age=boardEnd+.264;
   else if(s.age<taxiEnd)s.age=taxiEnd;
   else if(s.age<wheelsOff)s.age=wheelsOff+2.19;
   else if(s.age<touch-11.89)s.age=touch-11.89;
   else return finish(s);
   update(s);s.pan=s.tilt=0;state.warp++;optics.reset()
 }
 function start(peer=null){
   if(local)return local;
   const s={kind:'airTour10',title:'TB 108 · 双岛观光',token:peer?.id,age:clamp(peer?.age||0,0,duration),
     view:0,exit:'airportGate',follow:!!peer,rate:1,paused:false,photos:0,done:false,pan:0,tilt:0};
   local=s;
   s.buttons=[
     ['KeyC',()=>views[(s.view+1)%views.length],()=>{
        if(s.age<boardEnd){s.follow=false;s.age=boardEnd+.264;update(s)}
        viewSet(s,s.view+1)
     }],
     ['KeyF',()=>s.rate+'× 调速',()=>{s.follow=false;s.rate=s.rate===1?2:s.rate===2?4:1}],
     ['KeyQ',()=>s.paused?'继续':'暂停',()=>{s.follow=false;s.paused=!s.paused}],
     ['Space','拍照',()=>{
       const airborne=s.age>=wheelsOff&&s.age<touch;
       const slot=zone(s.p),label=airborne?sectors[slot][1]:s.p.phase;
       Trips.snapshot('双莓航空 · '+label,()=>{
         s.photos++;
         if(airborne){album()[slot]=1;Trips.store()}
       })
     }],
     ['KeyE',()=>stage(s),()=>skip(s),'main']
   ];
   s.enter=()=>{
     // Hide the cut from the end of the boarding dolly to the chase camera.
     if(typeof document!=='undefined'){
        s.cut=document.createElement('div');
        s.cut.style.cssText='position:fixed;inset:0;pointer-events:none;background:#112331;z-index:14';
        document.body.appendChild(s.cut)
     }
     update(s)
   };
   s.tick=(dt,axis)=>{
     s.pan=clamp(s.pan+axis.h*dt*1.27,-PI,PI);s.tilt=clamp(s.tilt+axis.v*dt,-1.18,1.18);
     if(!s.paused)s.age+=dt*s.rate;
     if(s.follow){
        const remote=Trips.together(s);
        if(remote&&Number.isFinite(remote.age)){
          s.rate=[1,2,4].includes(remote.rate)?remote.rate:1;s.paused=!!remote.hold;
          const delta=remote.age-s.age;
          if(abs(delta)>.618)s.age=clamp(remote.age,0,duration);
          else if(abs(delta)>.06)s.age+=delta*min(1,dt*3.91)
        }else{s.follow=false;s.paused=false}
     }
     if(s.age>=duration)return finish(s);
     update(s)
   };
   s.lens=()=>lens(s);
   s.free=()=>{
     s.cut?.remove();local=null;state.speed=0;
     placeAircraft(pose(0),0);
     cabin.visible=false
   };
   s.net=()=>({age:s.age,hold:+s.paused,rate:s.rate,done:+s.done});
   return Trips.begin(s)
 }
 function board(){
    if(local)return local;
    const d=hypot(P.x-gate.x,P.y-gate.y,P.z-gate.z);
    if(d>5.31){
       state.nav='airportGate';toast('请从机场 1 号登机口登机',2.4);return false
    }
    return start()
 }
 R8.action(gate.x,gate.y,gate.z,4.916,'登机 · TB 108 双岛观光',board,()=>abs(P.y-gate.y)<1.84,.65);
 Trips.receivers.airTour10=p=>start(p);
 Trips.handlers.push(()=>{
   const peer=Trips.peer();
   if(peer?.kind==='airTour10'&&!peer.done&&state.joined){
      const guest=partnerModels[1-state.seat];
      if(guest?.root)guest.root.visible=false
   }
 });
 return {root,tree,gate,park,parking,board,pose,duration,pathLength,boardEnd,pushEnd,taxiEnd,wheelsOff,touch,taxiHome,parked,
     get active(){return local},get configuration(){return {...configuration}},views,sectors}
})();
