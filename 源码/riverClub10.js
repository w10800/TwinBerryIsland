// 南堤 · 四座滨江运动与造物馆。局部 +Z 朝江，地台和 LOD 由 ShoreVenues10 提供。
function RiverClub10(ctx){
 'use strict';
 const {lot,id,at,box,skin,m,fine:f,far,group,action}=ctx;
 const {abs,cos,sin,min,max,sqrt,hypot,atan2,ceil,floor,PI,exp}=Math;
 const {plain,brushed:alloy,travertine:stone,oak,ipe,wool,shadedGlass:glass,softGlass:clear,luminous:lit,hash,lerp:L}=R8;
 const num=Number(lot.id.slice(-1))-1;
 const [title,brand,caption,task,goods,accent,trim,desc]=[
   ['潮汐桨房','TIDEWAY   /   ROWING','桨手补给站','双桨竞速',['water','goggles','towel','sunscreen'],0x137d91,0xe49a52,'和橙色水翼艇竞速。左右交替划桨，抓住桨柄回到金色区间的节拍。'],
   ['叠石攀岩馆','RIDGE   /   BOULDERING','攀岩装备社','青岩线路',['socks','kit','sun','water'],0x325277,0xe86e44,'在折面岩壁选择落手点，避开灰岩，控制体力攀到顶端。二楼有观赛台。'],
   ['木帆造船社','KEEL   /   MODEL YARD','码头工艺铺','设计一艘帆船',['wood','shell','postcard','lamp'],0x245e81,0xc27a42,'在船台搭配船壳、帆装和条纹，转动模型，把定制帆船拍进纪念册。'],
   ['风眼飞行社','VORTEX   /   WIND LAB','风洞实验铺','风洞悬停',['lens','breeze','grove'],0x2279a3,0xffb160,'在透明风洞里调节升力和侧风，驾驶小滑翔机悬停取标。楼上两层可俯瞰风洞与江面。']
 ][num];
 const W=lot.w/2,D=lot.d/2,X=W-1.753,Z=D-2.856,Y=.032,tau=2*PI,S=[-1,1];
 const ice=0xd3e8e9,white=0xf5f0df,ink=0x142d40,steel=0x557283,sky=0x7cc9d5,
       navy=0x183e5e,sea=0x32909d,brass=0xbd9052,cedar=0xb68152,ash=0xd6b995,coal=0x293537,
       glow=0xffde9b,aqua=0xa9f5ff,orange=0xf77948,fern=0x4b8368;

 const levels=num===3?[Y,5.107,9.501]:num===1?[Y,5.721]:[Y],sy=levels.map(h=>at(0,h,0).y);
 const points=[],counters=[];
 const signStyle={bg:'#15364e',ink:'#fff3d8',rim:'#81e0e0'};
 function spot(x,y,z,r,label,fn){
    const a=action(x,y,z,r,label,fn);
    points.push({x,y,z,label,r,a});return a
 }
 function body(q,x,y,z,w,h,d,col,mat=plain,type='fixture',a=0){
    q.panel(x,y+h*.5,z,w,h,d,col,mat,0,a?[0,a,0]:null);
    box(x,z,w,d,y,y+h,type,a)
 }
 // Only independent moving parts get their own mesh batches. Everything
 // stationary goes into one of the three caller-owned batches.
 function rig(name,x,y,z,draw,parent=group){
    const g=R8.group(name,parent,x,y,z),batch=R8.model(g,false);
    draw(batch);batch.end();return g
 }
 const aim=(p,q,fov=58,roll=0)=>Trips.gaze(at(...p),at(...q),fov,roll);
 const atHeight=(p,y)=>[p[0],y,p[2]];
 const along=(u,v,t)=>[L(u[0],v[0],t),L(u[1],v[1],t),L(u[2],v[2],t)];
 const clamp01=v=>max(0,min(1,v));
 const strip=(q,A,B,w,c,M=plain,n=6)=>q.pole(A,B,w,c,M,n);
 function wallBox(A,B,width,lo,hi,kind='wall'){
   const dx=B[0]-A[0],dz=B[2]-A[2];
   box((A[0]+B[0])*.5,(A[2]+B[2])*.5,hypot(dx,dz)+.014,width,lo,hi,kind,atan2(-dz,dx))
 }
 function run(q,A,B,y,h,d,c,M=plain,kind='wall'){
    const p=along(A,B,.5),dx=B[0]-A[0],dz=B[2]-A[2];
    q.panel(p[0],y+h/2,p[2],hypot(dx,dz)+.007,h,d,c,M,0,[0,atan2(-dz,dx),0]);
    if(kind)wallBox(A,B,d,y,y+h,kind)
 }
 function shade(q,A,B,bottom,top,c,M=plain){
    q.face(atHeight(A,bottom),atHeight(B,bottom),atHeight(B,top),atHeight(A,top),c,M)
 }
 function down(a,d){return [a[0],a[1]-d,a[2]]}
 // Use identical triangle diagonals for glass, roof and player support.
 function sheet(q,a,b,c,d,th,tint,mat,register,soffit=ice,soffitMat=plain){
   q.face(a,b,c,d,tint,mat);
   if(c===d)q.face(down(a,th),down(c,th),down(b,th),down(b,th),soffit,soffitMat);
   else q.face(down(a,th),down(d,th),down(c,th),down(b,th),soffit,soffitMat);
   register(a,b,c,d)
 }
 function cap(q,a,b,th,col,M=plain){q.face(a,b,down(b,th),down(a,th),col,M)}
 const ceiling=[10.4,16.8,12.4,15.7][num];
 // Each shell has its own longitudinal section, transverse curvature and
 // plan. The river door sits between two control stations at x = ±X/N.
 const N=[9,7,9,8][num],K=[9,5,7,7][num];
 function envelope(u,v){
    const t=(u+1)*.5;
    let x=X*u,z,h;
    if(num===0){
      // A tilted wave, tapered toward the two ends of a rowing shell.
      z=v*(Z-2.88*u*u)+.46*cos(PI*u);
      h=7.21+2.96*sqrt(max(0,1-u*u))+.91*sin(t*tau)+1.12*cos(PI*.801*v+.492*u)+v*u*1.262
    }else if(num===1){
      // Structural folds meet at the high crown over the climbing face.
      const ridge=[8.48,12.1,17.56,14.48,16.5,13.7,9.88,11.71,10.23,12.77,9.14,11.48,9.27,9.74,8.86];
      const g=t*14,j=min(13,floor(g));
      h=L(ridge[j],ridge[j+1],g-j)+v*(u<0?-1.084:.543)+.83*(1-abs(v));
      z=v*(Z-1.976*max(0,abs(u)*3-2))+.701*sin(PI*u*2)*min(1,max(0,abs(u)*7-1))
    }else if(num===2){
      // A run of three boat sheds, the central shed raised for tall spars.
      const q=abs((t*3%1)-.5)*2;
      h=6.164+3.634*sqrt(max(0,1-q*q))+2.894*max(0,1-abs(3*u))+.626*v;
      z=v*(Z-(abs(u)>.69?1.276:0))+.413*cos(3*u*PI)
    }else{
      // The outer section swells around the glass wind chamber.
      z=v*(Z-2.116*u*u)+.559*cos(PI*u);
      h=14.881+2.26*cos(2.953*(u+.49))+.721*sin(v*PI-.747*u)+1.672*u
    }
    return [x,h,z]
 }
 function roof(){
    const th=.236,reg=skin(th);
    const p=(i,j)=>envelope(i/N,j/K*2-1);
    for(let i=-N;i<N;i++)for(let j=0;j<K;j++){
      const a=p(i,j),b=p(i,j+1),c=p(i+1,j+1),d=p(i+1,j);
      const light=num===0?i===-3||i===3:num===1?i===-3||i===1:num===2?(i+N)%6===2:i===-6||i===-3||i===2;
      const skylight=light&&j>0&&j<K-1;
      const tint=num===0?i%3===0?ice:white:num===1?i%3===0?steel:i%2?navy:accent:num===2?i%2?ice:white:i%4?accent:sky;
      sheet(m,a,b,c,d,th,skylight?sky:tint,skylight?clear:plain,reg,skylight?sky:num===2?ash:ice,skylight?clear:num===2?oak:plain);
      if(!j||j===K-1){
        const A=j?b:a,B=j?c:d;
        cap(m,A,B,th,white);
        strip(m,down(A,.228),down(B,.228),.052,j?glow:bronzeTone(),j?lit:alloy,5)
      }
      if(i===-N)cap(m,a,b,th,clayTone());
      if(i===N-1)cap(m,c,d,th,clayTone());
      if(i%2===0||light){
         strip(f,a,b,.047,steel,alloy,5);
         strip(m,down(a,.356),down(b,.356),.143,num===2?cedar:navy,num===2?ipe:plain,5);
         strip(f,down(a,.512),down(b,.512),.028,i%3?glow:aqua,lit,4);
         wallBox(a,b,.24,min(a[1],b[1])-.486,max(a[1],b[1]),'rib')
      }
      if(j===2||j===K-2)strip(f,down(a,.337),down(d,.337),.067,bronzeTone(),alloy,5)
    }
    for(let i=-N;i<N;i++)for(let j=0;j<3;j++){
      const a=envelope(i/N,2*j/3-1),b=envelope(i/N,2*(j+1)/3-1),c=envelope((i+1)/N,2*(j+1)/3-1),d=envelope((i+1)/N,2*j/3-1);
      far.face(a,b,c,d,i%4?num%2?accent:milkTone():sky);
      if(j===2)cap(far,b,c,.439,white);
    }
 }
 function bronzeTone(){return num===2?brass:steel}
 function milkTone(){return num===0?white:ice}
 function clayTone(){return num===2?cedar:accent}
 function facade(){
   const lintel=3.668;
   function section(a,b,j,side){
     const portal=side===1&&(j===-1||j===0);
     const high=min(a[1],b[1])-.237,base=portal?lintel:Y;
     const L=atHeight(a,base),R=atHeight(b,base),A=down(a,.233),B=down(b,.233);
     const back=side===-1,opaque=(!side&&(j+num)%3!==1)||(back&&j%4!==1)||num===1&&side===1&&abs(j)>4;
     const tint=opaque?(j%3===0?accent:num===1?steel:ice):glazeColor(j);
     far.face(atHeight(a,0),atHeight(b,0),b,a,opaque?clayTone():0x487088);
     shade(far,a,b,.15,.573,navy);
     if(side===1||j%2===0){
       const E=along(a,b,.073);
       far.face(atHeight(a,.01),atHeight(E,.01),E,a,white)
     }
     const parts=max(1,ceil(abs(a[1]-b[1])/.47));
     for(let j=0;j<parts;j++){
       const u=along(a,b,j/parts),v=along(a,b,(j+1)/parts);
       wallBox(u,v,opaque?.328:.203,base,max(u[1],v[1])-.217,'wall')
     }
     if(opaque){
        m.face(L,R,B,A,tint,stone);
        const t=along(a,b,.79);
        strip(f,atHeight(t,.243),down(t,.467),.061,cedar,ipe,4)
     }else{
        const lower=portal?lintel:.516;
        if(!portal)run(m,a,b,.009,.502,.242,navy,stone,null);
        m.face(atHeight(a,lower),atHeight(b,lower),B,A,num===3?sky:0x84b4c4,side?clear:glass);
        for(let y=4.519;y<high-.3;y+=3.177)run(m,a,b,y,.101,.155,ink,alloy,null);
        if(!portal){
          const p=along(a,b,.5);
          strip(f,atHeight(p,lower),down(p,.24),.039,steel,alloy,4)
        }
     }
     if(!portal||j===-1){
       const q=a;
       const color=num===0&&j%3?cedar:num===1?steel:white;
       m.panel(q[0],q[1]*.5,q[2],.221,q[1],.261,color,num===0?ipe:plain);
       box(q[0],q[2],.236,.274,0,q[1],'post');
       if(side&&j%3===1)f.panel(q[0],high*.5,q[2]+side*.14,.035,high-.254,.016,j%2?aqua:glow,lit)
     }
     if(side===1&&!portal){
       const sign=j<0?-1:1,mid=along(a,b,.5);
       if(num===0){
         for(let h of [4.862,5.177,5.498]){
            const front=p=>[p[0],h,p[2]+.349];
            if(h<high-.14)run(m,front(a),front(b),h,.094,.577,cedar,ipe,'louvre')
         }
       }else if(num===1){
         const u=[a[0]+.135,a[1]-.301,a[2]+.391],v=[b[0]-.135,.326,b[2]+.391];
         if(j%2===0){u[1]=.321;v[1]=b[1]-.327}
         strip(m,u,v,.132,trim,alloy,6);
         for(let t=0;t<6;t++){
           const P=along(u,v,t/6),Q=along(u,v,(t+1)/6);
           wallBox(P,Q,.277,min(P[1],Q[1])-.126,max(P[1],Q[1])+.126,'brace')
         }
       }else if(num===2){
         const h=mid[1]-.435;
         body(m,mid[0],.23,mid[2]+.347,.225,h,.537,j%2?cedar:white,ipe,'fin',sign*.186);
         f.panel(mid[0],2.111,mid[2]+.628,.056,3.366,.024,glow,lit)
       }else{
         for(let h of [5.114,9.49,10.012]){
           const lift=p=>[p[0],h,p[2]+.411];
           run(m,lift(a),lift(b),h,.177,.682,j%2?white:ice,plain,'visor')
         }
       }
     }
   }
   function glazeColor(j){return j%2?sky:steel}
   for(let s of S){
     for(let i=-N;i<N;i++)section(envelope(i/N,s),envelope((i+1)/N,s),i,s);
     for(let j=0;j<K;j++)section(envelope(s,2*j/K-1),envelope(s,2*(j+1)/K-1),j,0)
   }
   const A=envelope(-1/N,1),B=envelope(1/N,1),width=B[0]-A[0],z=A[2];
   for(const sign of S){
     const col=[0x006761,0xb95229,0x774a30,0x234965][num];
     body(m,sign*width*.5,Y,z+.131,.21,lintel,.389,col,num===2?ipe:alloy,'jamb');
     if(num!==1)f.panel(sign*width*.5,1.873,z+.339,.052,3.403,.019,num===3?aqua:glow,lit)
   }
   entrance(z,lintel,width)
 }
 // Timber wave, folded climbing slab, laminated boat-yard gable and a
 // turbine mouth. Their load paths stop outside the full door opening.
 function entrance(z,lintel,width){
   const edge=D-.418;
   const inkText=(x,y,v,w,h,vertical=false)=>{
      const t=R8.canvasTexture(vertical?256:1024,vertical?1024:256,(g,W,H)=>{
         g.textAlign='center';g.textBaseline='middle';
         g.fillStyle=num===1?'#142a3d':num===2?'#ffe2a2':'#ebffff';
         if(vertical){
            g.font='800 171px "PingFang SC",sans-serif';
            Array.from(title).forEach((ch,i)=>g.fillText(ch,128,142+i*246,202))
         }else{
            g.font=(num===2?'600 145px "Songti SC",serif':'750 142px "PingFang SC",sans-serif');
            g.fillText(Array.from(title).join(num===3?'  ':' '),512,97,973);
            g.font='600 37px "Avenir Next",sans-serif';
            g.fillStyle=num===0?'#ffd293':num===2?'#ffefd6':'#96f1fa';
            g.fillText(brand.split('').join(' '),512,209,956)
         }
      },title+' · 门楣字');
      R8.printOn(group,t,x,y,v,w,h)
   };
   // All four nameplates sit on built structures, with no edge hovering
   // over the path. The host still owns the plaza and the approach.
   if(num===0){
      const h=t=>4.61+.691*t*t-.176*sin(t*PI),r=t=>edge-.707*t*t;
      for(let i=0;i<22;i++){
        const p=(j,k)=>{const t=j/11-1;return [t*6.81,h(t)+k*.09,k?r(t):z-.28]};
        const A=p(i,0),B=p(i+1,0),C=p(i+1,1),E=p(i,1);
        m.face(A,E,C,B,ice,alloy);
        m.face(down(A,.229),down(B,.229),down(C,.229),down(E,.229),ash,oak);
        cap(m,E,C,.229,accent,ipe);
        strip(m,down(E,.247),down(C,.247),.047,aqua,lit);
        strip(f,down(A,.306),down(E,.306),.058,cedar,ipe);
        const span=max(C[2],E[2])-A[2];
        box((A[0]+B[0])/2,A[2]+span/2,B[0]-A[0],span,min(A[1],B[1])-.37,max(C[1],E[1]),'wave')
      }
      body(m,0,3.514,edge-.542,5.361,1.065,.356,0x065c69,ipe,'sign');
      inkText(0,4.013,edge-.349,4.432,1.016);
      for(let s of S){
         const x=s*3.15;
         body(m,x,0,edge-.635,.266,4.693,.412,cedar,oak,'pier');
         for(let j=0;j<3;j++)f.panel(x,1.021+j*.115,edge-.412,.282,.062,.048,white);
         const a=s*5.278;
         // Rescue ring and braided line on the wharf bollards.
         body(m,a,0,edge-.756,.479,1.78,.549,sea,ipe,'bollard');
         f.disc(a,1.786,edge-.756,.405,.122,brass,alloy,12);
         lifering(a,1.017,edge-.401,.606);
         box(a,edge-.385,1.424,.25,.241,1.821,'ring');
         for(let l of S){
            const u=s*3.996;
            strip(f,[u+.423*l,.424,edge-.774],[u-.419*l,3.838,edge-.774],.041,cedar,oak,7);
            f.panel(u+.349*l,.7,edge-.774,.231,.833,.094,trim,alloy,0,[0,0,.241*l])
         }
         box(s*3.996,edge-.774,1.064,.184,.251,3.844,'paddle')
      }
   }else if(num===1){
      // An off-centre folded header lands in an ochre climbing fin.
      const band=[[-5.868,3.85],[-2.627,5.836],[.438,4.566],[4.512,7.075]];
      for(let j=0;j<3;j++){
        const a=band[j],b=band[j+1],p=(a,d)=>[a[0],a[1]-.211*d,d?edge:z-.244];
        const A=p(a,0),B=p(b,0),C=p(b,1),E=p(a,1);
        m.face(A,E,C,B,j===1?trim:accent,alloy);
        m.face(down(A,.418),down(B,.418),down(C,.418),down(E,.418),navy);
        cap(m,E,C,.431,j===1?white:orange);
        strip(m,down(E,.421),down(C,.421),.058,glow,lit);
        for(let i=0;i<6;i++){
          const P=along(A,B,i/6),Q=along(A,B,(i+1)/6);
          box((P[0]+Q[0])/2,(z-.244+edge)/2,Q[0]-P[0],edge-z+.244,min(P[1],Q[1])-.723,max(P[1],Q[1]),'fold')
        }
      }
      body(m,3.981,0,edge-.696,1.305,6.584,.861,orange,stone,'sign');
      inkText(3.981,3.37,edge-.247,1.152,4.932,true);
      for(let j=0;j<8;j++)f.panel(4.561,.538+j*.765,edge-.231,.114,.044,.039,ink);
      for(let i=0;i<3;i++){
        const x=-3.344-i*1.077,H=[3.056,3.872,3.451][i],v=edge-.728;
        body(m,x,0,v,1.066,H,.812,[navy,steel,accent][i],stone,'buttress');
        for(let j=0;j<4;j++){
           const u=x+.167*cos(j*3+i),h=.561+j*.631;
           strip(f,[u,h,v+.367],[u+.048,h+.063,v+.59],.158,j===i?orange:ice,plain,5)
        }
        box(x,v+.508,.842,.328,.271,2.844,'grip')
      }
      for(let j=0;j<4;j++)f.panel(-4.421,.312+j*.673,edge-.306,1.007,.026,.021,trim,lit)
   }else if(num===2){
      // Stacked timber bows, iron shoes and two ridge ribs form a slipway.
      for(let j=0;j<4;j++){
         const v=edge-j*.568;
         for(let s of S){
           const u=3.276*s;
           body(m,u,0,v,.286,3.615,.222,cedar,ipe,'rib');
           strip(m,[u,3.553,v],[0,6.383,v],.179,cedar,ipe,8);
           strip(m,[u,3.401,v+.067],[0,6.231,v+.067],.043,glow,lit,6);
           box(u/2,v,abs(u)+.214,.38,3.3,6.567,'gable');
           if(!j){
             body(f,u,0,v,.416,.91,.341,navy,alloy,'shoe');
             for(let l=0;l<3;l++)strip(f,[u,.189+.241*l,v+.168],[u,.189+.241*l,v+.2],.053,brass,alloy);
             const p=[u,3.665,v+.042],q=[0,6.551,v+.042];
             m.face(p,q,[0,6.551,v-1.971],[u,3.665,v-1.971],accent,ipe)
           }
         }
      }
      body(m,0,3.443,edge-.34,5.286,1.157,.391,0x6b3e27,ipe,'sign');
      inkText(0,3.999,edge-.129,4.565,1.119);
      wheel(0,5.151,edge-.254,.524);
      for(let s of S){
        const u=5.217*s;
        body(m,u,0,edge-.951,1.047,.279,.828,cedar,ipe,'post');
        f.disc(u,.561,edge-.951,.22,.715,ink,alloy,9);
        f.disc(u,.913,edge-.951,.366,.094,steel,alloy,11);
        for(let j=0;j<5;j++)f.hoop(u,.332+j*.087,edge-.951,.294,.043,ash,wool,'y',16);
        box(u,edge-.951,.781,.753,.202,1.012,'bollard');
        for(let j=0;j<5;j++){
           const px=s*(3.785+.717*j);
           f.face([px,3.725,z+.63],[px+s*.604,3.755,z+.63],[px+s*.277,3.002,z+.676],[px,3.725,z+.63],j%2?orange:sky,wool)
        }
        strip(f,[u-s*1.794,3.744,z+.63],[s*7.433,3.744,z+.63],.029,ash,ipe)
      }
   }else{
      // Turbine cowl. The opening is a clear semicircle on two low piers.
      for(let j=0;j<24;j++){
        const a=j*PI/24,b=(j+1)*PI/24;
        const p=(a,r,v)=>[r*cos(a),2.641+r*sin(a),v];
        const A=p(a,3.571,edge),B=p(b,3.571,edge),C=p(b,2.659,edge),E=p(a,2.659,edge);
        m.face(A,B,C,E,j%2?white:ice,alloy);
        m.face(A,p(a,3.571,z),p(b,3.571,z),B,accent,alloy);
        m.face(E,C,p(b,2.659,z),p(a,2.659,z),ink,alloy);
        strip(m,p(a,2.811,edge+.027),p(b,2.811,edge+.027),.057,aqua,lit);
        for(let k=0;k<4;k++){
          const v=edge-.263-k*.399;
          strip(f,p(a,2.646,v),p(b,2.646,v),.042,k%2?steel:aqua,k%2?alloy:lit,5)
        }
        strip(m,p(a,3.079,edge+.032),p(a,3.451,edge+.032),.024,steel,alloy,4);
        const xs=[A[0],B[0],C[0],E[0]],xm=min(...xs),xM=max(...xs);
        box((xm+xM)/2,(edge+z)/2,xM-xm+.04,edge-z+.04,min(E[1],C[1]),max(A[1],B[1]),'cowl')
      }
      for(let s of S){
        body(m,s*3.115,0,(edge+z)/2,.912,2.648,edge-z,white,alloy,'cowl');
        f.panel(s*2.813,1.32,edge+.033,.109,2.642,.066,aqua,lit);
        for(let j=0;j<5;j++)f.panel(s*3.251,.439+j*.343,edge+.046,.351,.102,.082,steel,alloy)
      }
      body(m,0,3.821,z+.358,4.876,.952,.433,navy,alloy,'sign');
      inkText(0,4.295,z+.594,4.281,.978);
      for(let s of S)f.panel(0,4.281+s*.466,z+.602,4.63,.039,.033,aqua,lit)
   }
 }
 function lifering(x,y,z,r){
    for(let i=0;i<24;i++){
      const p=t=>[x+r*cos(t*tau/24),y+r*sin(t*tau/24),z];
      strip(f,p(i),p(i+1),.163*r,i%6<2?white:orange,plain,8)
    }
    f.hoop(x,y,z,r*1.212,.029,ash,wool,'z',24)
 }
 function wheel(x,y,z,r){
    f.hoop(x,y,z,r*.821,.094*r,brass,alloy,'z',27);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      strip(f,[x,y,z],[x+r*cos(a),y+r*sin(a),z],.052*r,ash,ipe,6);
      strip(f,[x+r*.847*cos(a),y+r*.847*sin(a),z],[x+r*1.163*cos(a),y+r*1.163*sin(a),z],r*.082,cedar,ipe,7)
    }
    strip(f,[x,y,z-.073],[x,y,z+.123],.146*r,brass,alloy,11)
 }
 // Joinery is independent of the shell. Only actual seating and tabletops
 // obstruct a visitor. The centre route remains open to the river.
 function planter(x,y,z,w,d){
    body(f,x,y,z,w,.49,d,ice,stone,'planter');
    f.panel(x,y+.49,z,w-.156,.052,d-.148,coal);
    f.panel(x,y+.168,z+d/2,w-.054,.042,.029,glow,lit);
    for(let j=-3;j<=3;j++){
       const u=x+j*w*.115;
       for(let i=0;i<6;i++){
          const t=i*2.4+j,r=.197+.127*hash(j+7,i),H=.38+.256*hash(i,j+11);
          const p=(a,h,b)=>[u+a*cos(t)+b*sin(t),y+.486+h,z+a*sin(t)-b*cos(t)];
          const A=p(0,0,0),B=p(r,H,0);
          for(let s of S)f.face(A,p(r*.33,H*.4,.101*s),B,p(r*.54,H*.51,0),s>0?fern:0x85ab65)
       }
    }
    box(x,z,w-.26,d*.677,y+.489,y+.971,'plant')
 }
 function bench(x,y,z,w,c=accent,dir=1){
    body(f,x,y,z,w,.396,.772,cedar,ipe,'seat');
    f.panel(x,y+.467,z,w,.179,.828,c,wool);
    f.panel(x,y+.719,z-.378*dir,w,.673,.168,c,wool,0,[-.084*dir,0,0]);
    f.panel(x,y+.075,z+.398*dir,w-.101,.031,.021,glow,lit);
    for(let s of S){
       f.panel(x+s*(w/2-.08),y+.543,z,.123,.348,.834,ash,oak);
       f.panel(x+s*(w/2-.575),y+.749,z-.134*dir,.698,.461,.176,s<0?trim:ice,wool,0,[-.27*dir,0,s*.117])
    }
    box(x,z,w,.91,y+.311,y+1.064,'seat')
 }
 function table(x,y,z,w,d,H){
    f.panel(x,y+H-.067,z,w,.134,d,cedar,oak);
    for(let i of S)f.panel(x+i*(w/2-.317),y+.47*H,z,.103,.935*H,d-.224,ink,alloy);
    box(x,z,w,d,y,y+H,'table')
 }
 function lamp(x,h,z,r,y){
    f.disc(x,(h+y)/2,z,.016,h-y,ink,alloy,5);
    f.disc(x,y,z,r,.141,accent,alloy,12);
    f.disc(x,y-.083,z,r*.871,.044,glow,lit,12);
    box(x,z,r*2,r*2,y-.112,h,'lamp')
 }
 function exhibit(i,x,y,z,dir){
    const title=i===0?'会馆休息区':num===1?'比赛观察席':i===1?'机翼展廊':'临江观景席';
    const session={title,kind:'rest9',zoom:0,buttons:[
       ['KeyQ',()=>session.zoom?'广角':'拉近',()=>session.zoom^=1],
       ['Space','留影',()=>Trips.snapshot(title)],['KeyE','起身',()=>Trips.leave(true)]
    ]};
    session.tick=()=>Trips.status(title,(i+1)+'F　·　拖动环顾，Q 切换焦段');
    session.lens=()=>{
       const p=at(x,y+1.293,z);
       Trips.camera(p.x,p.y,p.z,dir-lot.a+session.pan,-.116+session.tilt,session.zoom?29:66)
    };
    Trips.begin(session)
 }
 function shop(){
    const x=[8.97,8.167,8.936,8.258][num],z=[-.984,.611,-.764,1.131][num],y=Y;
    const wear=num===3,w=wear?5.884:6.727,h=wear?.779:1.009;
    body(f,x,y,z,w-.219,h-.121,1.144,accent,ipe,'counter');
    body(f,x,y+h-.121,z,w,.121,1.342,white,stone,'counter');
    for(let j=-17;j<=17;j++)f.panel(x+(w-.39)*j/34,y+h*.51,z+.592,.077,h-.291,.071,j%4?cedar:brass,ipe);
    f.panel(x,y+.122,z+.628,w-.287,.037,.038,glow,lit);
    const slots=goods.map((key,j)=>({key,x:(j-(goods.length-1)/2)*(wear?1.709:1.419),y:h,z:.017,scale:wear?1:1.069,tagZ:.371}));
    const use=ctx.counter(caption,x,y,z,0,slots);
    counters.push({x,y,z,slots});
    spot(x,y,z+1.813,2.573,caption+' · 挑选实物',use);
    const arcY=num===1||num===3?levels[1]-.321:5.354;
    for(let i of S){
      body(f,x+i*(w*.5-.135),y,z-.524,.104,arcY,.149,brass,alloy,'rack')
    }
    body(f,x,arcY,z-.507,w,.148,.203,ink,alloy,'rack');
    for(let j=-1;j<=1;j++)lamp(x+j*1.931,arcY,z-.478,.313,3.139);
    body(f,x,3.368,z-.474,4.128,1.093,.115,navy,ipe,'sign');
    R8.plaque(group,x,3.915,z-.399,caption,'R I V E R    /    S U P P L Y',3.804,0,signStyle);
    for(let s of S)f.panel(x+s*2.104,3.927,z-.415,.028,1.086,.074,aqua,lit);
    if(num===0){
       // Standing work rail clears the open trusses.
       for(let s of S){
         const u=x+s*2.474;
         body(f,u,Y,-7.46,4.318,3.417,.456,ink,ipe,'locker');
         for(let j=0;j<4;j++)for(let a=0;a<3;a++){
           const X=u+(j-1.5)*1.022,H=Y+.642+a*1.069;
           f.panel(X,H,-7.196,.971,1.023,.127,j%2?steel:accent,alloy);
           for(let t=0;t<3;t++)f.panel(X,H+.335-t*.057,-7.124,.496,.03,.023,ink);
           f.panel(X+.347,H-.028,-7.102,.069,.224,.077,brass,alloy)
         }
       }
    }
 }
 const lobbyZ=-4.552,carX=7.812;
 function bridge(){
    if(levels.length===1)return;
    const H=levels.at(-1)+2.986;
    body(m,carX,0,-7.455,4.137,H,3.062,ink,ipe,'shaft');
    body(m,carX,H,-7.455,4.37,.19,3.294,ice,stone,'slab');
    for(let [i,y] of levels.entries()){
       for(let s of S){
          f.panel(carX+.481*s,y+1.202,-5.879,.946,2.39,.084,steel,alloy);
          m.panel(carX+1.046*s,y+1.287,-5.841,.146,2.57,.177,brass,alloy);
          f.panel(carX+s*.981,y+1.23,-5.751,.027,2.401,.018,glow,lit);
          f.panel(carX+1.451*s,y+1.206,-5.876,.161,.424,.091,navy);
          f.panel(carX+1.451*s,y+1.207,-5.823,.074,.134,.023,aqua,lit)
       }
       f.panel(carX,y+2.566,-5.838,2.175,.108,.173,brass,alloy);
       for(let l=0;l<levels.length;l++)f.panel(carX+.209*(l-1),y+2.773,-5.881,.133,l===i?.173:.075,.097,l===i?aqua:steel,l===i?lit:plain);
       const names=num===1?['岩壁训练','俯瞰看台']:['风洞试飞','机翼展廊','江景茶座'];
       spot(carX,y,lobbyZ,1.87,'观景电梯 · '+(i+1)+'F',()=>{
         const p=at(carX,0,lobbyZ);
         Trips.pick(title+' · 观景电梯','选择楼层。出梯后向江面前行可到观景区。',names.map((label,j)=>[(j+1)+'F　'+label,j===i?'所在楼层':'乘梯前往',()=>Lift10.ride({
           id,title,from:i+1,to:j+1,x:p.x,z:p.z,levels:sy,depth:1.347,half:1.006,clearance:7.755,yaw:PI-lot.a,pitch:-.043
         }),j===i]))
       });
       if(!i)continue;
       const lo=2.23+(i===2?1.166:0),hi=13.548,a=-9.489,b=7.658-(i-1)*1.073;
       const pts=[[lo,a],[hi,a],[hi,b-1.81],[hi-1.81,b],[lo+1.61,b],[lo,b-1.604]];
       const add=skin(.307),O=[7.707,y,0];
       for(let j=0;j<pts.length;j++){
         const U=pts[j],V=pts[(j+1)%pts.length],A=[U[0],y,U[1]],B=[V[0],y,V[1]];
         sheet(m,O,B,A,A,.307,ice,stone,add,num===1?ice:ash,oak);
         cap(m,A,B,.307,accent);
         shade(m,A,B,y+.04,y+1.127,sky,glass);
         run(m,A,B,y+1.121,.086,.128,brass,alloy,null);
         run(f,A,B,y-.148,.062,.091,glow,lit,null);
         wallBox(A,B,.159,y-.303,y+1.216,'rail');
         const len=hypot(U[0]-V[0],U[1]-V[1]),N=ceil(len/1.739);
         for(let l=0;l<N;l++){
           const p=along(A,B,l/N);f.panel(p[0],y+.578,p[2],.058,1.135,.058,steel,alloy)
         }
       }
       for(let u of [4.079,12.49])for(let v of [-5.373,4.922]){
         body(m,u,i===1?0:levels[1],v,.264,y-(i===1?0:levels[1])-.296,.264,steel,alloy,'post')
       }
       if(num===3&&i===1){
         for(let j of [-1,1]){
            const u=7.872+j*3.071;
            table(u,y,.527,3.369,1.938,.874);
            planeModel(f,u,y+1.467,.527,.856,j>0?trim:sea);
            f.disc(u,y+1.169,.527,.071,.586,brass,alloy,8);
            box(u,.527,2.947,1.741,y+.82,y+1.847,'display')
         }
         spot(5.117,y,2.659,1.518,'研究机翼 · 看展台',()=>exhibit(i,5.077,y+.416,2.812,0))
       }else{
         for(let s of S){
           const u=7.895+s*2.735;
           bench(u,y,1.177,3.54,accent);
           table(u,y,2.975,2.778,.926,.604);
           for(let t of S){
             f.disc(u+t*.823,y+.627,2.975,.182,.043,white,plain,10);
             f.disc(u+t*.823,y+.733,2.975,.109,.191,trim,stone,9);
             f.disc(u+t*.823,y+.834,2.975,.097,.018,coal,plain,8)
           }
         }
         spot(8.036,y,3.912,1.863,num===1?'看台 · 观察岩点':'茶座 · 看江面',()=>exhibit(i,5.164,y,1.351,num===1?-PI/2:PI))
       }
    }
 }
 // Shared session controls leave all input capture and cancellation to Trips.
 const close=()=>Trips.leave(true);
 const photo=()=>Trips.snapshot(title+' · '+task);
 const startButtons=()=>[['KeyE','返回',close]];
 const portrait=()=>innerWidth<innerHeight;
 // Tapered shell with flared gunwales, a sealed keel and a contrasting deck.
 // The positive end is the stem. Draw in an arbitrary material batch.
 function hull(q,x,y,z,Ln,beam,col,planked=false){
   const length=Ln*.5,w=beam*.5;
   function cross(t,s){
      const r=w*(.066+.934*Math.pow(max(0,1-t*t),.631))*(1-.121*t),v=z+length*t,h=beam*(.318+.192*t*t);
      return [[x,y+.122*beam*t*t,v],[x+s*r*.863,y+.57*h,v],[x+s*r,y+h,v],[x,y+h,v]]
   }
   for(let s of S)for(let i=0;i<14;i++){
      const t=i/7-1,A=cross(t,s),B=cross(t+1/7,s);
      for(let j=0;j<3;j++)q.face(A[j],B[j],B[j+1],A[j+1],j===0?navy:j===1?col:planked?ash:white,j===2&&planked?oak:plain);
      strip(q,A[2],B[2],w*.034,brass,alloy,5);
      if(i===0||i===13)q.face(...(i?B:A),ink)
   }
 }
 function rowing(){
   const x=-8.49,y=.787,start=5.41,length=10.82;
   // A twin flume lets the racers and the distance markers share world scale.
   body(f,x,Y,0,6.646,.662,14.295,navy,stone,'tank');
   body(f,x,.689,0,6.369,.098,14.003,sea,alloy,'water');
   for(let s of S){
      body(f,x+s*3.236,Y,0,.219,.868,14.463,white,stone,'rail');
      body(f,x,Y,7.112*s,6.592,.868,.235,white,stone,'rail');
      f.panel(x+s*3.236,.918,0,.093,.036,14.239,aqua,lit);
      for(let i=0;i<29;i++)f.panel(x+2.966*s,y+.014,6.13-.438*i,i%4?.18:.36,.018,.037,white,plain);
      for(let j=0;j<52;j++){
         const u=x+s*(.396+hash(j,4)*2.198),v=13.4*(hash(j,9)-.5);
         f.panel(u,y+.009,v,.17+.451*hash(j,21),.01,.026,j%3?sky:white,plain,0,[0,.12*sin(j),0])
      }
   }
   for(let j=0;j<=40;j++)f.disc(x,y+.024,-6.612+j*.33,.073,.116,j%4?orange:white,plain,6);
   for(let j=-8;j<=8;j++)for(let i=0;i<2;i++)f.panel(x+.344*j,y+.022,-start+.158*i,.331,.021,.147,(i+j)%2?white:ink);
   const boats=S.map(s=>rig(s>0?'雪浪 · 选手':'橘潮 · 对手',x+s*1.48,y+.011,start,q=>{
       hull(q,0,0,0,2.725,.494,s>0?aqua:orange);
       q.panel(0,.188,.01,.313,.121,.708,s>0?sky:trim);
       q.panel(0,.253,-.016,.317,.048,.447,ink);
       q.disc(0,.308,-.046,.122,.086,s>0?white:orange,plain,12);
       for(let r of S){
         q.panel(.36*r,.177,0,.621,.042,.084,ink,alloy);
         q.panel(.664*r,.184,.18,.071,.097,.418,s>0?aqua:orange,lit);
         for(let j=0;j<3;j++)q.panel((.241+.076*j)*r,.026,.775+.207*j,.038,.025,.371,white,plain,0,[0,r*.47,0])
       }
   }));
   // Real floor-mounted rowing machines with flywheel, foot plates and rail.
   const rower=(u,v,active)=>{
      const Q=f;
      for(let s of S)Q.panel(u,.157,v+s*1.338,1.077,.195,.25,ink,alloy);
      Q.panel(u,.309,v,.217,.161,2.89,steel,alloy);
      for(let s of S){
        Q.panel(u+s*.261,.419,v-.606,.292,.489,.134,coal,plain,0,[-.31,0,0]);
        Q.panel(u+s*.261,.49,v-.531,.298,.042,.053,trim)
      }
      strip(Q,[u-.202,.659,v-1.174],[u+.202,.659,v-1.174],.457,ink,alloy,24);
      for(let s of S)Q.hoop(u+s*.212,.659,v-1.174,.351,.036,sky,alloy,'x',18);
      strip(Q,[u,.716,v-1.18],[u,1.327,v-1.147],.047,steel,alloy);
      Q.panel(u,1.315,v-1.117,.514,.333,.085,navy,alloy);
      Q.panel(u,1.315,v-1.071,.424,.263,.021,active?aqua:sky,lit);
      const make=q=>{
         q.panel(0,.537,0,.561,.137,.422,coal,wool);
         q.panel(0,.41,0,.235,.152,.244,steel);
         strip(q,[-.397,.862,-.437],[.397,.862,-.437],.049,trim,alloy,10)
      };
      box(u,v,1.106,3.331,Y,1.494,'rower');
      const a=rig('滑座与手柄',u,0,v+.42,make);
      return a
   };
   const slide=rower(-3.01,2.717,true);
   rower(-14.187,-2.78,false);rower(-14.187,2.781,false);
   for(let j of S){
     const u=-3.431+j*.591,z=-7.961;
     hull(f,u,1.245,z,4.191,.792,j===1?orange:sky);
     for(let side of S)body(f,u,Y,z+side*.964,1.043,1.269,.119,cedar,ipe,'display')
   }
   box(-3.431,-7.961,2.184,4.227,1.228,1.788,'display');
   // Cadence gate, physically mounted on the near lip of the channel.
   for(let j=0;j<25;j++)f.panel(x+(j-12)*.23,.921,7.109,.196,.068,.212,abs(j-12)<4?glow:ink,abs(j-12)<4?lit:plain);
   const cursor=rig('节奏浮标',x,1.046,7.107,q=>q.disc(0,0,0,.129,.158,aqua,lit,10));
   body(f,x,.913,7.107,5.934,.026,.251,steel,alloy,'gauge');
   let best=Infinity;
   function reset(){
     for(let boat of boats){boat.position.z=start;boat.rotation.z=0}
     cursor.position.x=x;slide.position.z=3.137
   }
   function play(){
     let v=0,d=0,elapsed=0,next=-1,started=false,done=false,last=-10,note='';
     const session={kind:'rest9',title:'双桨 · 水道竞速',spin:()=>{},buttons:[
       ['KeyA','左桨',()=>stroke(-1)],['KeyD','右桨',()=>stroke(1)],
       ['KeyQ','重赛',restart],['Space','留影',photo],...startButtons()
     ]};
     const tempo=()=>sin(elapsed*PI/.733);
     function restart(){
       reset();v=d=elapsed=0;next=-1;last=-10;done=started=false;
       Trips.status('左手起桨','A 左桨 · D 右桨。浮标通过金色区时交替划，先到格旗者胜。',0)
     }
     function stroke(hand){
       if(done||elapsed-last<.267)return;
       if(hand!==next){note='换手划桨';v*=.82;return}
       const error=abs(tempo());
       note=error<.285?'漂亮！':error<.63?'稳住节拍':'稍等浮标回中';
       v=min(1.59,v+.38+.457*(1-error));last=elapsed;next=-hand;started=true
     }
     session.enter=restart;session.free=reset;
     session.tick=dt=>{
       if(!started||done)return;
       const N=ceil(dt/.022);
       for(let j=0;j<N;j++){
         const t=dt/N;elapsed+=t;v*=exp(-.971*t);d+=v*t
       }
       const a=tempo(),frac=clamp01(d/length),rival=clamp01(elapsed/17.8);
       boats[1].position.z=start-length*frac;boats[0].position.z=start-length*rival;
       boats[1].rotation.z=.094*next*exp(-4*(elapsed-last));
       boats[0].rotation.z=.038*sin(elapsed*6);
       cursor.position.x=x+2.58*a;
       slide.position.z=2.792+.646*sin(clamp01((elapsed-last)/.723)*PI);
       if(frac>=1||rival>=1){
         done=true;const win=frac>=1;
         if(win)best=min(best,elapsed);
         Trips.status((win?'赢得竞速':'橙艇先到')+' · '+elapsed.toFixed(2)+' 秒',(best<Infinity?'本次最快 '+best.toFixed(2)+' 秒　':'')+'Q 重赛 · 空格留影',frac)
       }else Trips.status((next<0?'← 左桨':'右桨 →')+'　'+(frac*100).toFixed(0)+'%　'+elapsed.toFixed(1)+' 秒',(abs(tempo())<.285?'现在划！':note)+'　·　蓝艇对橙艇',frac)
     };
     session.lens=()=>aim([x,portrait()?8.167:8.052,8.772],[x,.73,2.391],portrait()?68:75);
     Trips.begin(session)
   }
   spot(-3.01,Y,5.471,1.88,task,play);
   return {play,aim:[-3.01,5.471],boats}
 }
 // The holds, guide lights, rope and climber follow the *same* piecewise
 // linear wall profile. The folded return panels are solid on both sides.
 function climbing(){
   const x=-8.391,N=10,H=.835,wall=[-4.717,-4.956,-4.401,-3.971,-4.031,-3.433,-3.482,-3.698,-3.014,-2.95,-3.361,-3.059,-3.528,-3.43];
   const lv=i=>.32+i*H;
   function Z(h){let v=max(0,min(12.999,(h-.32)/H)),j=floor(v);return L(wall[j],wall[j+1],v-j)}
   const route=[0,-1,1,1,-1,1,-1,-1,1,-1,1],track=[0];
   for(let j=1;j<=N;j++)track.push(track[j-1]+route[j]*.699);
   for(let i=0;i<13;i++){
     const A=[x-5.692,lv(i),wall[i]],B=[x+5.692,lv(i),wall[i]],C=[x+5.692,lv(i+1),wall[i+1]],D=[x-5.692,lv(i+1),wall[i+1]];
     const L0=min(wall[i],wall[i+1]),L1=max(wall[i],wall[i+1]);
     box(x,(L0+L1)*.5,11.391,L1-L0+.24,lv(i)-.025,lv(i+1),'crag');
     for(let j=0;j<6;j++){
       const a=j/6,b=(j+1)/6,ul=along(A,B,a),ur=along(A,B,b),vl=along(D,C,a),vr=along(D,C,b);
       m.face(ul,ur,vr,vl,(i+j)%4===1?ice:j%3===0?0xc5d2d3:white,stone);
       strip(f,ul,vl,.023,steel,alloy,4);
       if(j===0||j===5){
         const u=L(ul[0],ur[0],.5),z=L(ul[2],vl[2],.5),h=lv(i)+H*.5;
         f.face(ul,ur,[u,h,z+.626],ul,j===0?navy:trim);
         f.face(ur,vr,[u,h,z+.626],ur,accent);
         f.face(vr,vl,[u,h,z+.626],vr,j===0?trim:ice);
         f.face(vl,ul,[u,h,z+.626],vl,steel);
         box(u,z+.343,1.884,.672,lv(i),lv(i+1),'volume')
       }
     }
     for(let s of S){
       const a=s<0?A:B,d=s<0?D:C;
       m.face(a,d,[d[0],d[1],-6.414],[a[0],a[1],-6.414],steel,alloy);
       box(a[0],(a[2]-6.414)/2,.214,6.414+a[2],a[1],d[1],'return')
     }
     if(i===12)body(m,x,lv(i+1),-4.896,11.462,.228,3.135,navy,alloy,'cap')
   }
   blockMat();
   function blockMat(){
     for(let j=0;j<5;j++){
       const u=x+(j-2)*2.692;
       body(f,u,Y,-.982,2.688,.168,7.47,j%2?0x527791:0x32506b,wool,'slab');
       f.panel(u,.206,2.442,2.506,.015,.091,glow,lit)
     }
     for(let s of S){
       body(m,x+s*5.611,.01,-5.626,.213,11.689,1.528,navy,alloy,'backstay');
       strip(f,[x+s*5.641,.017,-5.623],[x+s*5.641,11.68,-5.623],.106,trim,alloy,8)
     }
     body(m,x,.023,-6.356,11.478,11.341,.21,accent,ipe,'backing')
   }
   function hold(x1,h,c,r){
     const z=Z(h)+.164;
     strip(f,[x1,h,z-.218],[x1,h+.046,z+.059],r,c,plain,7);
     strip(f,[x1,h+.059,z+.042],[x1,h+.06,z+.075],.033,ink,alloy,5);
     box(x1,z-.061,2*r,.312,h-r,h+.071+r,'hold')
   }
   for(let i=1;i<=N;i++){
     const h=lv(i)+.836;
     for(let s of S){
       const u=x+track[i-1]+s*.699;
       hold(u,h,route[i]===s?0x068a93:0xe65b39,.216);
       if(s===route[i])f.hoop(u,h,Z(h)+.253,.279,.024,aqua,lit,'z',13)
     }
     for(let j of [-3,-2,2,3])hold(x+j*1.016+.212*sin(i+j),h+.281,j%2?ink:0x7e96a1,.116)
   }
   for(let i=0;i<3;i++)hold(x+(i-1)*.466,lv(0)+.264+.123*i,navy,.132);
   const puppet=R8.group('攀登者 · 训练假人',group);
   const torso=rig('防护衣与安全带',0,0,0,q=>{
     q.disc(0,0,0,.218,.544,navy,plain,9);
     q.disc(0,.371,0,.163,.226,ash,plain,10);
     q.disc(0,.524,0,.192,.154,orange,plain,11);
     q.disc(0,-.179,0,.239,.079,trim,plain,10);
     for(let s of S)q.panel(s*.109,.026,.207,.055,.511,.046,white);
   },puppet);
   const limbs=Array.from({length:8},(_,i)=>rig('关节',0,0,0,q=>{
     q.disc(0,.5,0,i>3?.076:.059,1,i%2?ink:orange,plain,7)
   },puppet));
   const gloves=S.map(()=>rig('握点',0,0,0,q=>q.disc(0,0,0,.082,.168,ash,plain,7),puppet));
   const cable=rig('安全绳',0,0,0,q=>q.disc(0,.5,0,.017,1,glow,plain,5),puppet);
   const axis=new T.Vector3(0,1,0),tip=new T.Vector3();
   function bone(b,a,c){
     tip.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);
     b.position.set(...a);b.scale.y=tip.length();b.quaternion.setFromUnitVectors(axis,tip.normalize())
   }
   function pose(u,v){
     const X=x+u,y=lv(v)+.465+.276*max(0,1-v),z=Z(y)+.658;
     torso.position.set(X,y,z);
     bone(cable,[X,y,z+.193],[x,11.393,-2.779]);
     for(let side=0;side<2;side++){
       const s=side?1:-1;
       for(let limb=0;limb<2;limb++){
         const close=!limb&&route[Math.round(v)]===s;
         const h=close?lv(v)+.877:y+(limb?-.753:.214),a=[X+s*(limb?.148:.207),y+(limb?-.188:.158),z],
           c=[X+s*(limb?.322:close?.048:.419),h,Z(h)+.242],b=along(a,c,.5);
         if(!limb)gloves[side].position.set(...c);
         b[0]+=s*(limb?.204:.118);b[1]+=limb?.181:-.105;b[2]+=.102;
         bone(limbs[limb*4+side*2],a,b);bone(limbs[limb*4+side*2+1],b,c)
       }
     }
   }
   pose(0,0);
   function play(){
     let level=0,energy=100,time=0,tries=0,done=false,travel=0,old=0,note='';
     function reset(){
       level=old=tries=time=travel=0;energy=100;done=false;note='选择下一排带光圈的青色岩点';pose(0,0);status()
     }
     function status(){
       Trips.status('岩点 '+level+' / '+N+'　体力 '+max(0,Math.round(energy))+'%',done?(level===N?'登顶！用时 '+time.toFixed(1)+' 秒':'保护绳已收紧 · Q 重新出发'):note,level/N)
     }
     function reach(s){
       if(done||travel>0)return;
       tries++;old=level;
       if(s===route[level+1]){level++;energy-=4;note='抓牢了，继续看上方的光圈'}
       else{energy-=18;level=max(0,level-1);note='抓到橙点，滑回一格'}
       travel=.49;status()
     }
     const session={title:'叠石 · 十点登顶',kind:'rest9',spin:()=>{},buttons:[
       ['KeyA','向左',()=>reach(-1)],['KeyD','向右',()=>reach(1)],['KeyQ','重攀',reset],['Space','留影',photo],...startButtons()
     ],enter:reset,free:()=>pose(0,0)};
     session.tick=dt=>{
       if(done)return;
       if(tries){time+=dt;energy-=dt*1.36}
       travel=max(0,travel-dt);
       const t=R8.smooth(0,.49,.49-travel);
       pose(L(track[old],track[level],t),L(old,level,t));
       done=!travel&&(energy<=0||level===N);status()
     };
     session.lens=()=>{
       const h=min(9.386,torso.position.y+.66);
       aim([x,h+.16,portrait()?2.37:1.724],[x,h,-3.756],portrait()?65:55)
     };
     Trips.begin(session)
   }
   spot(x,Y,4.222,1.74,task,play);
   return {play,aim:[x,4.222],torso,route}
 }
 function shipyard(){
   const x=-8.83,z=-1.108;
   // A keel rests in two pairs of triangular bronze cradles. The turntable
   // remains fixed while hull, mast and sail choices rotate together.
   f.disc(x,.237,z,4.649,.416,navy,ipe,40);
   f.disc(x,.471,z,4.529,.087,ash,oak,40);
   f.hoop(x,.508,z,4.302,.032,brass,alloy,'y',40);
   f.hoop(x,.399,z,4.651,.023,glow,lit,'y',40);
   for(let i=0;i<48;i++){
      const a=i*tau/48;
      f.panel(x+4.057*sin(a),.531,z+4.057*cos(a),.054,.023,i%4?.193:.414,i%4?ink:brass,alloy,0,[0,a,0])
   }

   // Parallel strips trace the actual circular base. A separate volume
   // reserves the swept reach of the sails above the rotating cradle.
   for(let i=-10;i<=10;i++){
      let t=abs(i)/10.5;
      box(x,z+i*9.3/21,9.3*sqrt(1-t*t),9.3/21,Y,.519,'plinth');
      box(x,z+i*7.61/21,7.61*sqrt(1-t*t),7.61/21,.519,7.864,'model')
   }
   const turn=R8.group('木模 · 转台',group,x,1.071,z);
   rig('船架与甲板',0,0,0,q=>{
     for(let s of S){
       q.panel(0,-.481,s*1.346,2.571,.144,.248,steel);
       for(let t of S)strip(q,[t*.351,-.406,s*1.346],[t*.966,.516,s*1.346],.121,brass,alloy);
       q.panel(s*.354,1.054,.037,.074,.72,.641,cedar,ipe)
     }
     q.panel(0,.944,0,1.096,.319,1.352,cedar,oak);
     q.panel(0,1.122,0,1.159,.082,1.424,white);
     for(let j=-2;j<=2;j++)q.panel(j*.179,1.178,0,.051,.043,1.351,brass,alloy);
     for(let i=0;i<6;i++){
       const v=-1.879+i*.691;
       for(let s of S)q.panel(s*(1.091-.094*v*v),1.015,v,.064,.568,.061,ink)
     }
   },turn);
   const colors=[0x146486,0xc75532,0x366954,0x593653],canvases=[white,0x95d8d7,0xecc26a];
   const hulls=colors.map((color,i)=>rig('船壳 '+i,0,0,0,q=>{
      hull(q,0,0,0,7.262,2.491,color,true);
      for(let s of S)for(let j=-2;j<=2;j++){
        const v=j*.819,u=s*(1.145-.093*v*v-.026*v);
        strip(q,[u*.866,.589,v],[u*1.027,.589,v],.123,brass,alloy,10);
        strip(q,[u*1.026,.589,v],[u*1.066,.589,v],.083,navy,plain,10)
      }
   },turn));
   function cloth(q,start,end,bottom,top,tint,panelled){
      const P=(i,j)=>{
        const t=i/8,v=j/5,a=1-t*.971;
        return [sin(PI*v)*a*.576,bottom+(top-bottom)*t+.201*v*a,start+(end-start)*v*a]
      };
      for(let i=0;i<8;i++)for(let j=0;j<5;j++){
        q.face(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),panelled&&i%3===1?trim:tint,wool)
      }
      for(let i=0;i<=8;i+=2){
        for(let j=0;j<5;j++)strip(q,P(i,j),P(i,j+1),i?.013:.042,brass,alloy,4)
      }
   }
   const sails=canvases.map((c,i)=>rig('帆装 '+i,0,0,0,q=>{
      const m=i===0?.04:i===1?.524:-.982,H=i===2?5.334:6.381;
      q.disc(0,(H+.924)/2,m,.068,H-.924,cedar,ipe,9);
      cloth(q,m-.084,-2.687,1.561,H-.28,c,i===1);
      cloth(q,m+.089,i===2?.53:3.017,1.576,H-.683,c,i===2);
      if(i===2){
        q.disc(0,2.723,1.186,.054,3.532,brass,alloy,8);
        cloth(q,1.244,2.964,1.616,4.443,ice,true)
      }
      for(let s of S)strip(q,[0,H-.061,m],[0,1.222,s*3.21],.016,coal,plain,5);
      strip(q,[-.024,1.421,m],[0,1.492,-2.614],.037,brass,alloy);
      q.face([0,H,m],[0,H-.361,m],[0,H-.211,m-.826],[0,H-.211,m-.826],orange,wool)
   },turn));
   const deck=rig('左右舷护栏',0,0,0,q=>{
     for(let s of S)for(let i=-4;i<4;i++){
        const point=j=>[s*(1.034-.066*j*j*.42),1.276+.136*(j/4)**2,j*.691];
        strip(q,point(i),point(i+1),.027,white,alloy,5)
     }
   },turn);
   // Lofting bench, bulkhead drawings and a rack of keel templates.
   for(let s of S){
     const u=x+s*5.921;
     for(let j=-2;j<=2;j++){
       const v=j*1.924;
       body(f,u,Y,v,.498,.994,.973,cedar,oak,'tool');
       f.hoop(u,1.61,v,.677,.071,j%2?brass:trim,alloy,'z',16);
       box(u,v,1.532,.219,.969,2.381,'mould')
     }
   }
   body(f,x,Y,-8.447,10.521,4.286,.258,navy,ipe,'board');
   for(let i=-7;i<=7;i++)f.panel(x+i*.665,2.173,-8.304,.014,3.81,.017,sky);
   for(let i=0;i<9;i++)f.panel(x,.529+i*.411,-8.298,9.917,.016,.016,sky);
   for(let s of S)for(let j=0;j<22;j++){
      const p=k=>[x-4.319+k*.393,2.188+s*.926*sin(PI*k/22),-8.254];
      strip(f,p(j),p(j+1),.036,white,plain,5)
   }
   let bodyIndex=0,rigIndex=0,angle=1.238,rails=true;
   const colorsCN=['靛蓝','朱砂','松绿','紫檀'],rigCN=['白帆','条纹斜帆','双桅'];
   function show(){
     turn.rotation.y=angle;
     hulls.forEach((g,j)=>g.visible=j===bodyIndex);
     sails.forEach((g,j)=>g.visible=j===rigIndex);
     deck.visible=rails
   }
   show();
   function play(){
     const status=()=>{show();Trips.status(colorsCN[bodyIndex]+' · '+rigCN[rigIndex]+(rails?' · 铜栏':''),'A 换船壳，D 换帆，W 装护栏。拖动旋转，空格留影。')};
     const s={title:'木帆 · 下水前',kind:'rest9',buttons:[
       ['KeyA','换船壳',()=>{bodyIndex=(bodyIndex+1)%4;status()}],
       ['KeyD','换帆装',()=>{rigIndex=(rigIndex+1)%3;status()}],
       ['KeyW',()=>rails?'卸护栏':'装护栏',()=>{rails=!rails;status()}],
       ['KeyQ','转船台',()=>{angle+=PI/4;show()}],
       ['Space','留影',()=>Trips.snapshot('木帆 · '+colorsCN[bodyIndex]+rigCN[rigIndex]),'main'],...startButtons()
     ],enter:status};
     s.spin=(du,dv)=>{angle+=du*1.72;s.tilt=max(-.237,min(.236,s.tilt+dv));show()};
     s.lens=()=>aim([x,4.102+5.389*s.tilt,8.444],[x,3.923,z],portrait()?74:51);
     Trips.begin(s)
   }
   spot(x,Y,5.058,1.596,task,play);
   return {play,aim:[x,5.058],turn,hulls,sails,deck}
 }
 function planeModel(batch,u,h,v,s,c){
   const p=(x,y,z)=>[u+x*s,h+y*s,v+z*s];
   for(let j of S){
     batch.face(p(0,.152,-.71),p(1.427*j,0,.115),p(1.345*j,-.015,.427),p(0,.059,.193),c,alloy);
     batch.face(p(1.437*j,0,.115),p(1.371*j,.115,.135),p(1.311*j,.079,.468),p(1.345*j,-.015,.427),orange);
     batch.face(p(j*.311,.088,.433),p(0,.183,.377),p(0,.226,.736),p(j*.356,.101,.784),white);
     batch.face(p(.086*j,0,.297),p(.086*j,.419,.627),p(.086*j,.352,.818),p(.086*j,.057,.777),trim)
   }
   strip(batch,p(0,.061,-.819),p(0,.076,.817),.102*s,white,plain,9);
   strip(batch,p(0,.15,-.442),p(0,.156,-.042),.114*s,ink,alloy,9);
   strip(batch,p(0,.061,.812),p(0,.061,.878),.081*s,aqua,lit,7)
 }
 function flying(){
   const x=-7.837,z=-.477,r=5.942,H=12.383,n=32;
   const p=(a,h,d=r)=>[x+sin(a)*d,h,z+cos(a)*d];
   for(let i=0;i<n;i++){
      const a=i*tau/n,b=(i+1)*tau/n;
      const A=p(a,.946),B=p(b,.946);
      m.face(A,B,p(b,H),p(a,H),0x9fd9de,clear);
      wallBox(A,B,.149,Y,H+.429,'tunnel');
      if(i%4===2&&i!==2&&i!==30){
         strip(m,A,p(a,H),.094,steel,alloy,7);
         strip(f,p(a,1.29,r+.089),p(a,H-.144,r+.089),.031,aqua,lit,5)
      }
      if(i%2===0)for(let h of [1.731,H-.842]){
        strip(f,p(a,h,r+.138),p(a+.128,h,r+.138),.056,trim,lit,5)
      }
      if(i%8===4){
         body(m,A[0],Y,A[2],.399,H+.395,.413,ice,alloy,'mast');
         far.panel(A[0],H*.5,A[2],.299,H,.299,white)
      }
      if(i>=11&&i<=21){
         const hue=i%2===1?navy:accent;
         shade(f,p(a,.926,r-.086),p(b,.926,r-.086),.911,H-.891,hue,plain);
         for(let h=2;h<12;h++)strip(f,p(a,h,r-.161),p(a+.045,h,r-.161),.018,h%2?aqua:white,lit,4)
      }
   }
   for(let h of [.627,H]){
     m.disc(x,h,z,r+.238,.857,navy,alloy,32);
     f.hoop(x,h+.338,z,r+.234,.049,glow,lit,'y',32);
     f.hoop(x,h-.315,z,r+.234,.042,aqua,lit,'y',32);
     for(let j=-10;j<=10;j++){
        const d=2*(r+.232)/21;
        box(x,z+j*d,(r+.232)*2*sqrt(1-(j/10.5)**2),d+.008,h-.443,h+.44,'fan')
     }
   }
   m.disc(x,.114,z,r-.077,.221,steel,plain,32);
   for(let h of [1.104,H-.479])for(let j=0;j<26;j++){
      const a=tau*j/26,b=a+.13;
      f.face(p(a,h,.79),p(b,h+.156,5.847),p(b+.156,h+.108,5.77),p(a+.376,h-.099,.831),j%2?steel:ink,alloy)
   }
   const plane=rig('风洞 · 试验机',x,4.6,z,q=>planeModel(q,0,0,0,.781,orange));
   const ring=rig('风洞 · 悬停环',x,5,z-.271,q=>{
     q.hoop(0,0,0,1.277,.058,glow,lit,'z',32);
     for(let i=0;i<8;i++){
        const h=i*PI/4;
        q.panel(1.45*sin(h),1.45*cos(h),0,.075,.297,.082,aqua,lit,0,[0,0,-h])
     }
   });
   const stream=rig('风纹',x,0,z,q=>{
     for(let j=0;j<20;j++){
       const a=j*tau/20;
       for(let k=0;k<3;k++){
          const v=new T.Vector3(4.872*cos(a),1.722+3.41*k+1.073*sin(1.52*j),4.872*sin(a));
          q.panel(v.x,v.y,v.z,.029,.76,.024,j%3?sky:aqua,j%3?plain:lit,0,[0,0,.084*cos(a)])
       }
     }
   });
   const route=[[-2.066,5.272],[1.839,7.991],[2.617,3.261],[-1.442,9.751],[.077,5.914]];
   const idle=()=>{plane.position.set(x,4.677,z);plane.rotation.set(-.284,PI,0);ring.position.set(x+1.816,7.413,z-.271);ring.rotation.z=0;stream.rotation.y=0};
   idle();
   let active=false;
   ctx.tick((t,dt)=>{
     if(active)return;
     plane.position.y=4.766+.256*sin(.912*t);
     plane.rotation.z=.131*sin(t*1.137);stream.rotation.y=t*.071
   });
   // A damped dry-air tunnel. Stick input changes acceleration, not position.
   function play(){
     let dx,dy,u,h,slot,held,time,done,started,score;
     const sync=()=>{const p=route[slot];ring.position.set(x+p[0],p[1],z-.271)};
     function reset(){
       dx=dy=u=slot=held=time=score=0;h=4.736;started=done=false;sync();active=true;
       plane.position.set(x,h,z);plane.rotation.set(-.284,PI,0);
       Trips.status('将机身中心移入金环','WASD 或摇杆调节侧风和升力，每环停稳 0.65 秒，限时 45 秒。',0)
     }
     const s={title:'风洞 · 五环定点',kind:'rest9',pad:true,spin:()=>{},buttons:[
       ['KeyQ','复位',reset],['Space','留影',photo],...startButtons()
     ],enter:reset,free(){active=false;idle()}};
     s.tick=(dt,a)=>{
       if(done)return;
       if(abs(a.h)+abs(a.v)>.039)started=true;
       if(!started)return;
       const N=ceil(dt/.016);
       for(let i=0;i<N;i++){
          const t=dt/N;time+=t;
          const damping=exp(-3.46*t);
          dx=dx*damping+(a.h*4.946+.468*sin(1.438*time))*(1-damping);
          dy=dy*damping+(a.v*4.946+.402*cos(1.873*time))*(1-damping);
          u=max(-4.01,min(4.01,u+t*dx));h=max(1.95,min(10.778,h+t*dy));
          const target=route[slot],ok=hypot(target[0]-u,target[1]-h)<.884&&hypot(dx,dy)<1.81;
          held=ok?held+t:0;
          if(held>.65){
            score++;held=0;
            if(score===route.length){done=true;break}
            slot++;sync()
          }
          if(time>=45){done=true;break}
       }
       stream.rotation.y=-time*.161;
       plane.position.set(x+u,h,z);
       plane.rotation.set(-.284+dy*.041,PI+.096*dx,dx*.097,'YXZ');
       ring.rotation.z=held*2.52+time*.196;
       Trips.status(score+' / 5　'+max(0,45-time).toFixed(1)+' 秒',done?(score===5?'全标通过！空格留影 · Q 重试':'时间到 · Q 再飞一次'):held?'保持悬停':'对准圆心，松开控制减速',(score+held/.65)/5)
     };
     s.lens=()=>aim([x,6.266,portrait()?10.41:9.637],[x,6.116,z],portrait()?86:63);
     Trips.begin(s)
   }
   const X=x,V=z+r+1.248;
   body(f,X,Y,V,3.17,.877,.818,ink,ipe,'control');
   body(f,X,.882,V,3.258,.131,.89,steel,alloy,'control');
   for(let i of S){
     f.disc(X+i*.776,1.08,V,.171,.152,trim,alloy,12);
     f.disc(X+i*.776,1.237,V,.048,.224,coal,plain,8);
     f.disc(X+i*.776,1.368,V,.082,.081,aqua,lit,12)
   }
   box(X,V,2.078,.421,1,1.41,'control');
   spot(X,Y,V+1.449,1.689,task,play);
   return {play,aim:[X,V+1.449],plane,ring}
 }
 function paving(){
    const reg=skin(.128);
    const tile=(A,B,C,D)=>{
       const [a,b,c,d]=[A,B,C,D].map(P=>atHeight(P,Y));
       m.face(a,b,c,d,[0xd8e6e5,0x7a8891,0xe4cba7,0x425d73][num],num===1?wool:stone);reg(a,b,c,d)
    };
    for(let j=-N;j<N;j++){
      tile(envelope(j/N,-1),envelope(j/N,1),envelope((j+1)/N,1),envelope((j+1)/N,-1))
    }
    // Inlaid markings are surfaces, never collision edges. The highest
    // inlay is 18 mm above the finished floor at a rotating compass joint.
    const patch=(x,z,w,d,c,M=plain,h=.038)=>{
      f.face([x-w/2,h,z-d/2],[x-w/2,h,z+d/2],[x+w/2,h,z+d/2],[x+w/2,h,z-d/2],c,M)
    };
    function band(x,z,r,t,width,start,end,col,mat=plain,n=48,h=.046){
      const p=(i,d)=>[x+(r+d)*sin(start+(end-start)*i/n),h,z+(t+d)*cos(start+(end-start)*i/n)];
      for(let i=0;i<n;i++)f.face(p(i,0),p(i,width),p(i+1,width),p(i+1,0),col,mat)
    }
    if(num===0){
      // Pale blue pool tile, staggered timber margins and a brass wake.
      patch(-1.56,.488,7.3,16.838,0x619cad,stone);
      for(let j=-17;j<=17;j++){
         const z=.436*j+.479;
         patch(1.431,z,.982,.413,j%5?ash:cedar,oak,.041);
         patch(-1.681,z,5.106,.011,ice,plain,.042);
         if(j%2===0)patch(-4.779,z,.414,.101,white,plain,.045)
      }
      for(let j=0;j<3;j++)for(let i=0;i<44;i++){
        const point=(k,d)=>[-.263+.317*sin(k*.267)+d+.337*j,.049,9.797-k*.373];
        f.face(point(i,0),point(i+1,0),point(i+1,.093),point(i,.093),j===1?brass:white,j===1?alloy:plain)
      }
      for(let j=1;j<=3;j++)band(-3.01,5.471,.829+.17*j,.829+.17*j,.057,0,PI*1.58,j===1?orange:ice)
    }else if(num===1){
      // The low triangular training route echoes the climbing face. A
      // separate orange belay strip traces the edge of the crash pads.
      for(let j=0;j<11;j++)for(let k=0;k<5;k++){
         const x=k*.907-1.28,z=8.597-j*1.449;
         const p=(u,v)=>[x+.886*u,.039,z-1.436*v];
         f.face(p(0,0),p(1,0),p(1,1),p(1,1),k===0&&j%4===1?trim:0x415567,wool);
         f.face(p(0,0),p(1,1),p(0,1),p(0,1),j%3?0x304050:steel,wool)
      }
      patch(-8.391,2.964,13.534,.284,trim,plain,.047);
      for(let j=-11;j<=11;j++)patch(-8.391+j*.566,2.958,.157,.176,ink,plain,.051);
      for(let j=0;j<8;j++){
         const x=.804+.764*sin(j*1.476),z=7.751-j*1.812;
         band(x,z,.251,.251,.068,0,tau,j%3===2?orange:sky,plain,17);
         if(j){const a=[x,.049,z],b=[.804+.764*sin((j-1)*1.476),.049,z+1.812];strip(f,along(a,b,.182),along(a,b,.818),.024,sky,plain,4)}
      }
    }else if(num===2){
      // Deck planking under a brass compass rose: no arrows or router strip.
      for(let j=-8;j<=8;j++){
        const u=.397*j;
        patch(u,.626,.389,20.294,j%3?0xb98d67:0xcca77d,oak);
        for(let s of S)patch(u,5.876*s+j%3*.651,.389,.033,ink,plain,.041)
      }
      for(let i=0;i<3;i++)band(0,4.272,1.915+i*.174,1.915+i*.174,.055,0,tau,i%2?ink:brass,alloy,64);
      for(let j=0;j<16;j++){
        const a=j*PI/8,tip=j%4===0?1.931:j%2===0?1.523:1.044;
        const p=(r,a)=>[r*sin(a),.048,4.272+r*cos(a)];
        for(let s of S)f.face(p(0,a),p(.528,a+s*.207),p(tip,a),p(tip,a),s<0?navy:ice);
        for(let l=0;l<4;l++)band(0,4.272,2.34,2.34,l===0?.181:.093,a+l*tau/64,a+l*tau/64+.016,brass,alloy,1)
      }
    }else{
      // A calibration grid with offset polar tracks for the wind lab.
      for(let j=0;j<9;j++){
        patch(.327,8.856-1.855*j,3.806,.023,steel);
        patch(-.542+j*.274,4.06,.015,10.817,steel)
      }
      for(let i=0;i<4;i++)band(-7.837,-.477,6.42+.305*i,6.42+.305*i,i? .042:.159,-.41,2.51,i%2?ice:sky,i===2?lit:plain);
      for(let i=0;i<3;i++){
         const r=1.391+i*.233;
         for(let j=0;j<4;j++)band(.862,4.873,r,r,i===1?.167:.042,j*PI/2+.086,(j+1)*PI/2-.086,j===2&&i===1?orange:aqua,i===1?lit:plain,13)
      }
      for(let i=0;i<34;i++){
         const a=i*.076-.278;
         band(-7.837,-.477,7.624,7.624,i%4?.117:.318,a,a+.019,i%4?sky:white,plain,2)
      }
    }
 }
 // The back of each room is its own working space. Nothing from this bay
 // reaches the centre aisle, either lift or the model's turning envelope.
 function outfitter(){
   const z=-7.867,face=z+.17,x=num===0?1.017:num===3?.583:1.067;
   const width=num===0?5.716:num===1?5.981:num===2?5.847:5.24;
   const H=[3.691,4.733,3.291,5.617][num];
   const base=num===3?navy:num===2?cedar:num===0?0x076975:coal;
   body(m,x,Y,z,width,H,.289,base,num===2?ipe:alloy,'wall');
   for(let j=-15;j<=15;j++)f.panel(x+j*(width-.153)/30,H*.5,face,.053,H-.117,.062,num===2?ash:steel,num===2?oak:alloy);
   body(f,x,H-.136,face+.273,width+.14,.161,.718,base,alloy,'cap');
   f.panel(x,H-.236,face+.602,width-.193,.066,.076,num===1||num===2?glow:aqua,lit);
   for(let s of S){
      f.panel(x+s*(width/2-.044),H*.5,face+.202,.119,H-.101,.417,num===2?cedar:ice,plain);
      f.panel(x+s*(width/2-.044),H*.5,face+.426,.051,H-.256,.048,num===2?glow:aqua,lit)
   }
   const rail=face+.441;
   function labelSlot(k,l,w,c,h=.08){f.panel(k,l,rail+.36,w,h,.061,c,lit)}
   // The little upper lights cast onto the bench only in the close LOD.
   const recess=(u,h,v,W)=>{
     f.panel(u,h,v,W,.167,.694,steel,alloy);
     f.panel(u,h-.096,v+.236,W-.058,.044,.054,glow,lit)
   };
   if(num===0){
      // Hand-made whitewater blades and buoyancy vests; two raised
      // shell racks span the gable between the flume and the river doors.
      for(let j=0;j<7;j++){
        const u=x+(j-3)*.689,c=[white,trim,sea,orange,sky,trim,ice][j];
        f.disc(u,1.927,rail,.046,2.557,ash,oak,8);
        strip(f,[u-.169,3.212,rail],[u+.169,3.212,rail],.063,navy,plain);
        const blade=(l,h,w)=>[u+l*w,h,rail+.096];
        for(let s of S){
          f.face(blade(0,.242,0),blade(s,.319,.242),blade(s,.922,.183),blade(0,1.271,0),c,alloy);
          f.face(blade(0,.277,0),blade(0,1.224,0),[u,1.202,rail-.066],[u,.291,rail-.066],white,plain)
        }
        f.panel(u,.515,rail+.107,.397,.083,.021,navy);
        labelSlot(u,.159,.334,glow,.037)
      }
      for(let h of [.27,1.34,2.31])f.panel(x,h,face+.141,width,.132,.176,ash,oak);
      box(x,rail,width-.141,.576,0,H-.151,'blades');
      // Brass race bell and a pair of lifesaving rings frame the locker bay.
      for(let t of S){
        const u=x+t*4.364;
        const v=t===1?-6.425:-6.668;
        if(t===1){
          body(f,u,0,v,.191,2.426,.199,cedar,ipe,'ring');
          lifering(u,1.54,v+.248,.576);
          box(u,v+.247,1.497,.348,.764,2.287,'ring')
        }
      }
      for(let j=0;j<8;j++){
         const u=-11.484+j*.856;
         const h=5.196+.317*sin(j*.931);
         f.panel(u,h,-7.684,.753,.346,.121,navy,alloy);
         f.panel(u,h,-7.603,.636,.159,.041,j%2?glow:aqua,lit);
         const high=envelope(u/X,-.716)[1]-.357;
         f.disc(u,(h+high)*.5,-7.684,.021,high-h,steel,alloy,5)
      }
      box(-8.496,-7.684,6.968,.258,4.68,5.899,'timing')
   }else if(num===1){
      // Helmet shelf, quickdraws, knotted belay bundles and rubber shoes.
      for(let j=-2;j<=2;j++){
        const u=x+j*1.039,s=j%2?trim:sky;
        for(let i=0;i<3;i++)f.hoop(u,2.319,rail+.041*i,.421-i*.024,.039,i===1?white:s,wool,'z',16);
        for(let i of S){
          strip(f,[u+i*.298,2.531,rail],[u+i*.327,1.317,rail+.079],.036,i===1?white:s,wool,6);
          f.hoop(u+i*.327,1.171,rail+.079,.121,.029,brass,alloy,'z',11);
          f.panel(u+i*.191,.499,rail+.017,.283,.324,.432,navy,wool);
          f.panel(u+i*.191,.376,rail+.166,.304,.124,.68,s,wool);
          f.panel(u+i*.191,.311,rail+.166,.316,.056,.684,ink)
        }
        const dome=(a,v)=>[u+.333*cos(a)*cos(v),3.436+.32*sin(v),rail+.294*sin(a)*cos(v)];
        for(let l=0;l<10;l++)for(let t=0;t<4;t++){
           const a=l*PI/5,b=a+PI/5,c=t*PI/8,d=c+PI/8;
           f.face(dome(a,c),dome(a,d),dome(b,d),dome(b,c),l%5===1&&t===2?ink:j%2?orange:white)
        }
        f.disc(u,3.423,rail,.337,.052,ink,plain,11);
        for(let i of S)strip(f,[u+i*.301,3.402,rail],[u,3.163,rail+.104],.019,ink,plain);
        labelSlot(u,4.093,.683,j%2?orange:glow)
      }
      recess(x,.182,rail,width);
      for(let h of [1.473,2.737,3.079])f.panel(x,h,face+.199,width,.088,.271,orange,alloy);
      box(x,rail+.071,width,1.049,.062,4.334,'belay');
      // Serrated orange and ivory status bands, visible below the gallery.
      for(let j=0;j<9;j++){
        const v=-4.27+j*1.341;
        f.panel(7.783,5.321,v,10.281,.146,.191,j%2?steel:trim,alloy);
        f.panel(7.783,5.236,v,9.52,.045,.104,j%3===0?aqua:glow,lit)
      }
      box(7.783,.976,10.291,10.978,5.211,5.414,'soffit');
      for(let t of S){
        const a=-8.391+t*5.208;
        strip(m,[a,.341,-2.998],[a,11.278,-2.998],.061,glow,lit);
        box(a,-2.998,.136,.136,.293,11.312,'light')
      }
   }else if(num===2){
      // Timber half-model, shaping tools and a proper long carpenter's bench.
      body(f,x,Y,rail+.053,width,.917,1.26,cedar,oak,'workbench');
      body(f,x,.927,rail+.041,width+.216,.133,1.432,ash,ipe,'workbench');
      for(let s of S)for(let j=0;j<3;j++){
        const u=x+1.431*s,h=.217+j*.254;
        f.panel(u,h,rail+.704,2.66,.216,.077,cedar,oak);
        f.panel(u,h,rail+.766,.483,.043,.048,brass,alloy)
      }
      for(let j=-5;j<=5;j++){
        const a=x+j*.477;
        const h=1.746+.127*sin(j);
        f.panel(a,h,rail,.05,.864,.075,steel,alloy);
        f.panel(a,h+.341,rail,.112,.396,.146,cedar,ipe);
        if(j%2===0)f.panel(a,h-.363,rail,.294,.158,.186,brass,alloy)
      }
      f.panel(x,1.821,rail-.141,width-.21,.136,.163,ash,oak);
      for(let i=0;i<16;i++){
        const pt=(j,h)=>[x+.301*(j-8),2.359+.31*sin((j+8)*PI/16)*h,rail+.036];
        f.face(pt(i,0),pt(i,1),pt(i+1,1),pt(i+1,0),accent,ipe);
        strip(f,pt(i,0),pt(i+1,0),.031,glow,lit,5)
      }
      box(x,rail,width,.46,1.059,2.969,'tools');
      for(let j=0;j<4;j++){
        const u=6.347+j*2.296;
        body(f,u,Y,-7.492,1.832,.784,1.405,navy,ipe,'cabinet');
        hull(f,u,.817,-7.492,2.668,.997,j%2?orange:white,true);
        box(u,-7.492,1.161,2.697,.807,1.423,'sample')
      }
      for(let s of S){
         const u=9.664+s*1.922;
         body(f,u,0,-8.518,.157,3.693,.18,brass,alloy,'post');
         wheel(u,2.467,-8.264,.953);
         box(u,-8.264,2.23,.498,1.351,3.659,'wheel')
      }
   }else{
      // A scaled nacelle cutaway leaves the active wind chamber unobstructed.
      const u=x+.137;
      f.hoop(u,3.081,rail,1.778,.159,white,alloy,'z',32);
      f.hoop(u,3.081,rail+.108,1.532,.048,aqua,lit,'z',32);
      for(let j=0;j<19;j++){
        const p=(a,r,d)=>[u+r*cos(a),3.081+r*sin(a),rail+.083+d];
        const a=tau*j/19;
        f.face(p(a,.267,0),p(a+.374,1.484,.118),p(a+.629,1.477,0),p(a+.237,.297,-.088),j%3?sky:white,alloy)
      }
      strip(f,[u,3.081,rail-.349],[u,3.081,rail+.348],.38,trim,alloy,18);
      box(u,rail,3.936,.78,1.062,5.086,'rotor');
      for(let j=0;j<16;j++){
         const u=x-2.134+j*.28,h=.173+.426*hash(j,1);
         f.panel(u,.312+h/2,rail,.133,h,.107,j%4?aqua:trim,lit)
      }
      box(x,rail,width-.271,.282,.24,.955,'instrument');
      for(let h of levels.slice(1)){
         for(let i=0;i<3;i++){
           const a=h-.38-.073*i,v=3.986+1.084*i;
           f.panel(8.281,a,v,7.241,.086,.293,ink,alloy);
           f.panel(8.281,a-.058,v,7.132,.038,.144,aqua,lit)
         }
         box(8.281,5.073,7.344,2.746,h-.621,h-.317,'light')
      }
   }
 }

 function fittings(){
   outfitter();
   const x=num===2?10.436:8.464,z=num===2?8.619:7.926;
   bench(x,Y,z,5.763,accent,-1);
   table(x,Y,z-1.754,3.149,.928,.541);
   for(let s of S){
      f.disc(x+s*.862,.603,z-1.758,.163,.047,white,stone,12);
      f.disc(x+s*.862,.731,z-1.732,.108,.209,trim,plain,9);
      f.disc(x+s*.862,.84,z-1.732,.085,.009,coal,plain,9);
      f.panel(x+.154*s,.61,z-1.667,.298,.048,.416,ice,wool)
   }
   spot(x,Y,z-3.891,1.583,'会馆休息区 · 入座',()=>exhibit(0,x,Y,z-.14,0));
   if(num!==1&&num!==3){
     planter(14.856,Y,5.136,2.168,1.076);
     for(let i=0;i<3;i++){
       const u=6.667+1.471*i;
       body(f,u,Y,-3.483,.807,.485,.807,steel,alloy,'seat');
       f.disc(u,.542,-3.483,.431,.157,i%2?white:accent,wool,13)
     }
   }
   // Real storage ribs and hanging equipment, proportioned to their sport.
   const U=X-1.104;
   for(let i=0;i<6;i++){
      const v=-5.513+1.915*i;
      body(f,U,Y,v,.493,3.216,1.762,i%2?navy:ink,ipe,'cabinet');
      for(let j of S)f.panel(U-.268,1.704,v+.754*j,.102,2.931,.107,brass,alloy);
      f.panel(U-.324,2.964,v,.084,.116,1.477,i%2?glow:aqua,lit);
      if(num===0){
         for(let s of S){
            const z=v+.362*s;
            f.disc(U-.445,1.616,z,.039,2.318,ash,oak,8);
            f.panel(U-.445,.719,z,.113,.647,.317,s>0?trim:sky,alloy);
            strip(f,[U-.445,2.767,z-.127],[U-.445,2.767,z+.127],.073,coal,plain)
         }
      }else if(num===1){
         for(let j=0;j<5;j++)f.hoop(U-.395-j*.062,1.795,v,.484,.044,i%2?trim:sky,wool,'x',19);
         strip(f,[U-.452,.512,v+.391],[U-.473,1.895,v+.469],.04,trim,wool)
      }else if(num===2){
         const q=[U-.428,.459,v];
         for(let s of S)f.face(q,[U-.428,2.586,v],[U-.428,1.371,v+s*.677],[U-.428,.667,v+s*.652],s>0?trim:ice,wool);
         strip(f,q,[U-.428,2.794,v],.046,brass,alloy)
      }else{
         for(let s of S)f.panel(U-.424,1.714,v+.34*s,.103,1.519,.476,i%2?trim:sky,alloy,0,[s*.141,0,0]);
         f.disc(U-.534,1.644,v,.144,2.276,white,alloy,9)
      }
      box(U-.414,v,.682,1.724,.317,2.928,'gear')
   }
 }
 // The river elevations use different structural expressions. These parts
 // are fixed to the actual shell or its posts and stay inside the lot.
 function signature(){
    if(num===0){
       // A pair of rising timber wings carries the first row of wave eaves.
       for(let s of S)for(let i=1;i<N;i++){
          const P=(j,d)=>{const a=envelope(s*j/N,1);return [a[0],4.428+.212*(j-1)+d*.185,a[2]+d]};
          for(let t of [0,.824]){
             const p=P(i,t),q=P(i+1,t);
             strip(m,p,q,.108,cedar,ipe,6);
             strip(f,down(p,.085),down(q,.085),.027,glow,lit,4)
          }
          m.face(P(i,0),P(i,.824),P(i+1,.824),P(i+1,0),ash,oak);
          const a=P(i,.41),b=P(i+1,.41);
          wallBox(a,b,1.013,a[1]-.264,b[1]+.217,'wave');
          for(let j=0;j<4;j++){
             const p=along(P(i,0),P(i+1,0),j/4),q=along(P(i,.839),P(i+1,.839),j/4);
             strip(f,p,q,.057,bronzeTone(),alloy,4)
          }
       }
       // Historical eight suspended above the lockers, with paired blades.
       const A=[9.226,4.661,-5.378];
       for(let j=-10;j<10;j++){
          const P=(k,s)=>[A[0]+k*.667,A[1]+.519*(k/10)**2,A[2]+s*.547*(1-.946*(k/10)**2)];
          for(let s of S){
             const p=P(j,s),q=P(j+1,s);
             f.face(p,q,down(P(j+1,0),.398),down(P(j,0),.398),s<0?navy:trim,ipe);
             strip(f,p,q,.04,ash,oak,5)
          }
          if(j%2===0){
             strip(f,P(j,-1),P(j,1),.084,cedar,ipe);
             const p=P(j,0),q=[p[0]-.24,p[1]+.48,p[2]+(j%4===0?1.699:-1.699)];
             strip(f,p,q,.032,white,alloy);
             strip(f,along(p,q,.77),q,.092,orange,plain)
          }
       }
       for(let u of [5.29,12.966]){
          const h=envelope(u/X,-.558)[1];
          f.disc(u,(h+4.72)*.5,A[2],.029,h-4.72,ink,alloy,6)
       }
       box(A[0],A[2],13.56,3.677,4.193,5.888,'suspended')
    }else if(num===1){
       for(let i=-N;i<N;i++){
          const a=down(envelope(i/N,1),.408),b=down(envelope((i+1)/N,1),.408);
          const p=[a[0],a[1],a[2]+.677],q=[b[0],b[1],b[2]+.677];
          m.face(a,p,q,b,trim,alloy);
          cap(m,p,q,.28,white,stone);
          strip(m,down(p,.272),down(q,.272),.044,glow,lit);
          for(let j=0;j<6;j++){
             const U=along(p,q,j/6),V=along(p,q,(j+1)/6);
             U[2]-=.339;V[2]-=.339;
             wallBox(U,V,.74,min(U[1],V[1])-.289,max(U[1],V[1]),'crest')
          }
       }
       // Two training pads with chalk pouches in front of the lesson wall.
       for(let s of S){
          const x=-8.391+s*4.417,z=5.243;
          body(f,x,Y,z,2.117,.489,1.178,accent,wool,'seat');
          f.panel(x,.51,z,2.128,.067,1.191,steel,wool);
          for(let t of S){
            f.disc(x+t*.43,.754,z,.242,.426,t===s?orange:ash,wool,10);
            f.disc(x+t*.43,.985,z,.263,.065,navy,wool,11);
            f.disc(x+t*.43,1.025,z,.171,.032,white,stone,10)
          }
          box(x,z,1.482,.562,.532,1.041,'chalk')
       }
       // A shallow suspended scallop of belay ropes on the gallery side.
       for(let j=0;j<12;j++){
         const z=-4.354+j*.825;
         const rope=(u,h)=>[u,h,z];
         const c=j%2?trim:sky;
         strip(f,rope(2.201,5.471),rope(2.201,3.911),.043,c,wool);
         strip(f,rope(2.201,3.911),rope(2.721,3.388),.043,c,wool);
         strip(f,rope(2.721,3.388),rope(3.291,3.911),.043,c,wool);
         strip(f,rope(3.291,3.911),rope(3.291,5.471),.043,c,wool)
       }
       box(2.751,.174,1.199,9.331,3.348,5.471,'rope')
    }else if(num===2){
       // Timber bows trace all three vaults, inside and on the river face.
       for(let i=-N;i<N;i++){
         const a=envelope(i/N,1),b=envelope((i+1)/N,1);
         const A=[a[0],a[1]-.366,a[2]+.649],B=[b[0],b[1]-.366,b[2]+.649];
         strip(m,A,B,.153,cedar,ipe,7);strip(f,down(A,.159),down(B,.159),.043,glow,lit);
         m.face(a,b,B,A,ice,alloy);
         for(let l=0;l<4;l++){
           const u=along(A,B,l/4),v=along(A,B,(l+1)/4);u[2]-=.25;v[2]-=.25;
           wallBox(u,v,.848,min(u[1],v[1])-.19,max(u[1],v[1])+.372,'arch')
         }
         for(let j of [1,3,5]){
           const u=envelope(i/N,2*j/K-1),v=envelope((i+1)/N,2*j/K-1);
           strip(f,down(u,.416),down(v,.416),.14,cedar,ipe,7);
           strip(f,down(u,.548),down(v,.548),.037,glow,lit,5)
         }
       }
       for(let j of [-2,0,2]){
          const x=j*X/3,v=j<0?-7.193:7.619;
          for(let t of S){
            const a=[x+X*t/3,5.147,v],b=[x,6.71,v];
            strip(f,a,b,.105,cedar,ipe);
            strip(f,a,[x,5.147,v],.124,navy,alloy);
            box((x+a[0])/2,v,abs(x-a[0]),.254,4.989,6.836,'truss')
          }
       }
    }else{
       // Wind scoop and ventilated cap, centred on the actual fan. A real
       // circular core and support strips stamp the flight height grid.
       const x=-7.837,z=-.477,h=17.322;
       const circle=(j,r,y)=>[x+r*sin(tau*j/28),y,z+r*cos(tau*j/28)];
       for(let i=0;i<28;i++){
          const a=circle(i,4.18,h),b=circle(i+1,4.18,h);
          const c=circle(i+1,3.64,12.266),d=circle(i,3.64,12.266);
          m.face(a,b,c,d,i%4===0?sky:ice,i%4===0?glass:plain);
          far.face(a,b,c,d,i%4?ice:accent);
          strip(m,a,b,.116,brass,alloy,6);
          strip(m,down(a,.184),down(b,.184),.056,aqua,lit,5);
          for(let j=0;j<3;j++){
            const P=along(d,a,j/3),Q=along(c,b,j/3);
            wallBox(P,Q,.532,P[1],L(d[1],h,(j+1)/3)+.112,'scoop')
          }
          const u=circle(i,.834,h-.109),v=circle(i+1,1.088,h-.109);
          m.face(u,v,circle(i+3,3.974,h-.109),circle(i+2,3.955,h-.109),i%2?navy:steel,alloy)
       }
       m.disc(x,h-.123,z,.98,.376,trim,alloy,24);
       m.disc(x,h-.302,z,4.102,.135,ink,plain,28);
       far.disc(x,h-.101,z,4.152,.201,ink,plain,16);
       for(let j=-8;j<=8;j++){
         const d=8.282/17;
         box(x,z+j*d,8.28*sqrt(1-(j/8.5)**2),d+.004,h-.401,h+.106,'disk')
       }
    }
 }

 paving();roof();facade();shop();bridge();fittings();signature();
 const activity=[rowing,climbing,shipyard,flying][num]();
 const u=activity.aim[0],v=activity.aim[1];
 for(let j=0;j<24;j++){
    const point=a=>[u+.708*cos(a),.058,v+.708*sin(a)];
    strip(f,point(j*tau/24),point((j+.921)*tau/24),.022,j%3?brass:aqua,j%3?alloy:lit,4)
 }
 // A bilingual hanging sign follows the activity rather than the shop.
 const sx=num===0?-3.001:num===1?-8.391:num===2?-4.43:-3.266,sz=v+1.508;
 const yy=3.649;
 body(f,sx,yy-.461,sz,3.616,.943,.126,navy,ipe,'sign');
 for(let j of S){
    const x=sx+j*1.469;
    const u=x/X;
    const a=envelope(u,-1),b=envelope(u,1),q=2*(sz-a[2])/(b[2]-a[2])-1;
    const h=envelope(u,q)[1]-.174;
    f.disc(x,(yy+h)/2,sz,.017,h-yy,steel,alloy,5)
 }
 R8.plaque(group,sx,yy,sz+.078,task,['PADDLE   /   A + D','CLIMB   /   A + D','SHIPYARD   /   STUDIO','FLIGHT   /   WIND'][num],3.412,0,signStyle);
 return {title,desc,levels:sy,localLevels:levels,points,counters,activity,entry:[0,0,D],lift:levels.length>1?[carX,lobbyZ]:null}
}
