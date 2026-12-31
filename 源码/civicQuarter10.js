// 蓝莓岛 · 潮汐文化里. Install after lakeside10, before littoral and physics.
// The lot, the thresholds and the walkable floors are specified in metres.
const CivicQuarter10=(()=>{
 'use strict';
 const {group,model,hash,lerp,plain,luminous:emit}=R8;
 const {round,rim,shape,letters,stone,tile,linen,lowE,walnut,bronze,brass}=Finish10;
 const walk=1.735,F=1.79,white=0xf3ede1,ice=0xcddfe2,mist=0xb2c9d1,ash=0x849fab,
       navy=0x123754,ink=0x182f3e,blue=0x20577f,glaze=0x3783a1,sky=0x69adbf,
       cedar=0xb67848,glow=0xffdaa1,frost=0xb4f4ff,signs=[-1,1];
 const root=group('蓝莓岛 · 潮汐文化里'),sites=[],zones=[],actions=[],volumes=[],stations=[];
 const saved=frame.clone();setFrame();
 // Share the existing set of public reservations read by Littoral9. The
 // nursery along both avenues respects the same footprint as the walls.
 const reservation=[233.7,-491.9,449.9,-398.1];
 Lakeside10.reservations.push(reservation);
 // One projected light batch per volume. The falloff is evaluated on the
 // plane of the receiver, with no point lights or per-frame mesh changes.
 const nightSheets=[];
 function washMaterial(style){
   const shadow=style==='foot',pane=style==='pane';
   const m=new T.ShaderMaterial({
     uniforms:{duskQ:nightMix,deepQ:midnight9},transparent:true,depthWrite:false,
     side:pane?T.FrontSide:T.DoubleSide,forceSinglePass:true,
     blending:shadow?T.NormalBlending:T.AdditiveBlending,
     vertexShader:`attribute vec3 tintQ;varying vec3 tint;varying vec2 coord;varying float eyeQ;
       void main(){coord=uv;tint=tintQ;vec4 mv=modelViewMatrix*vec4(position,1.);
       eyeQ=length(mv.xyz);gl_Position=projectionMatrix*mv;}`,
     fragmentShader:`uniform float duskQ,deepQ;varying vec3 tint;varying vec2 coord;varying float eyeQ;
       void main(){
         vec2 p=abs(coord*2.-1.);
         float v=1.-smoothstep(.09,1.,dot(p,p));
         ${shadow?'float a=.35*(1.-smoothstep(.34,1.,length(pow(p,vec2(1.7)))));':
           pane?`float f=1.-.62*p.x*p.x;
           float a=(.061+.341*coord.y*coord.y)*f*(.56*duskQ+.44*deepQ)*smoothstep(3.,21.,eyeQ);
           a*=1.-.36*step(.986,p.y);`:
           'float a=v*v*(.006+.213*duskQ+.143*deepQ);'}
         gl_FragColor=vec4(tint,a);
       }`
   });
   m.name='潮汐文化里 · '+style;return m
 }
 const litPane=washMaterial('pane'),reflection=washMaterial('wash'),feet=washMaterial('foot');
 function wash(g,mat){
   const xyz=[],uv=[],tints=[],ix=[],c=new T.Color();
   function quad(a,b,d,e,col){
     const n=xyz.length/3;c.set(col);
     xyz.push(...a,...b,...d,...e);
     for(let j=0;j<4;j++)tints.push(c.r,c.g,c.b);
     uv.push(0,0,0,1,1,1,1,0);ix.push(n,n+1,n+2,n,n+2,n+3)
   }
   function plane(x,y,z,w,d,col,a=0){
     const p=(u,v)=>[x+(u*w*cos(a)+v*d*sin(a))*.5,y,z+(-u*w*sin(a)+v*d*cos(a))*.5];
     quad(p(-1,-1),p(-1,1),p(1,1),p(1,-1),col)
   }
   function finish(){
     if(!ix.length)return;
     const geo=new T.BufferGeometry();
     geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
     geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
     geo.setAttribute('tintQ',new T.Float32BufferAttribute(tints,3));
     geo.setIndex(ix);geo.computeBoundingSphere();
     const o=R8.draw(g,geo,mat,mat.name,false);o.renderOrder=mat===feet?1:2;
     if(mat!==feet)nightSheets.push(o)
   }
   return {plane,quad,finish}
 }

 const config=[
  ['ocean','深蓝海洋科技馆','PELAGIC   /   OCEAN LAB',269,-470,1,47,7.5,blue,['深海潜器展','蓝鲸骨骼展','航海仪器展','海洋研究室']],
  ['stage','云帆剧场','CLOUDSAIL   /   THEATRE',333,-470,1,49,4.2,navy,['灯光编舞','排练厅']],
  ['sport','海崖运动馆','CRAG   /   CLIMBING CLUB',402,-470,1,45,2,glaze,['室内攀岩','体能训练','瑜伽教室']],
  ['care','贝芽亲子中心','COVE   /   FAMILY CLUB',259,-421,-1,37,5.4,sky,['社区托育','康体休息区']],
  ['hall','潮汐市民书院','TIDAL   /   CIVIC LIBRARY',307,-421,-1,39,1.9,blue,['政务服务','阅览室','儿童绘本','地方志档案馆','天光书吧']],
  ['cook','蓝岸烹饪学院','SALT   /   CULINARY SCHOOL',357,-421,-1,38,1.4,glaze,['开放厨房','烘焙课堂','茶室']],
  ['design','海风设计中心','BREEZE   /   DESIGN HOUSE',408,-421,-1,39,3.6,navy,['设计接待','建筑模型展','纺织工坊','蓝图工作室','灯具展','联合办公','设计会议室','天际画室']]
 ];
 function solid(x,z,w,d,lo,hi,kind='civic',radY=0){
   const rect=[x,z,w,d,radY/rad,lo,hi,kind];
   block(...rect);volumes.push(rect)
 }
 function batch(name,parent,x,y,z,shadow=true){
   const g=group(name,parent,x,y,z);
   return model(g,shadow)
 }
 function register(x,y,z,r,label,fn,weight=.68){
   const a=R8.action(x,y,z,r,label,fn,()=>abs(P.x-x)<=r&&abs(P.y-y)<1.16&&abs(P.z-z)<=r,weight);
   actions.push(a);return a
 }
 function build(row){
   const [id,title,en,x,z,s,w,r,col,floors]=row;
   const g=group(title,root,x,F,z,s<0?PI:0);
   const floorsY=floors.map((a,i)=>i*4.9+(i&&s>0?3:0));
   const top=floorsY.at(-1)+4.9;
   const near=group(title+' · 近景',g),far=group(title+' · 轮廓',g);
   const b={id,title,en,x,z,s,w,r,col,top,floors,floorsY,g,near,far,detail:[],locations:[],
     windows:wash(g,litPane),shell:model(near),lo:model(far,false),inner:batch(title+' · 门廊',near,0,0,0,false),
     point:(u,v,y=0)=>[x+s*u,F+y,z+s*v],
     block:(u,v,W,D,l,h,kind,a)=>solid(x+s*u,z+s*v,W,D,F+l,F+h,kind,a)};
   sites.push(b);
   for(let i=0;i<floors.length;i++){
     const y=floorsY[i],ceiling=(floorsY[i+1]??top)-y-.4;
     const [width,r0]=plan(b,i);
     slab(b,y,width+.76,28.8,r0+.38,i?white:ice);
     facade(b,i,y,ceiling,width,r0);
     furnish(b,i,y,ceiling);
   }
   const [W,R]=plan(b,floors.length-1);
   slab(b,top,W+1.24,29.25,R+.62,white);
   roof(b,W,R);entrance(b);lift(b);
   const key='hoodTide'+id[0].toUpperCase()+id.slice(1);
   b.poi=key;
   Trips.point(key,title,...b.point(0,17.28,walk-F),s>0?0:PI,-.044,
    '蓝莓岛 · 潮汐文化里，双莓大街北侧。'+floors.join('、')+'。进门直行至电梯，沿地面引导线到体验台。',3.17);
   register(...b.point(0,16.76,walk-F),2.34,title+' · 看楼层导览',()=>guide(b),.32);
   b.windows.finish();delete b.windows;
   b.shell.end();b.lo.end();b.inner.end();
   b.porch=b.inner.parent;delete b.shell;delete b.lo;delete b.inner;
 }
 function plan(b,i){
   let w=b.w,r=b.r;
   if(b.id==='design'){w-=i>=6?4:i>=3?2:0;r+=i*.17}
   if(b.id==='hall'){w-=i*.73;r+=.62*i}
   if(b.id==='ocean'){w-=i*1.34;r+=i*.55}
   if(b.id==='care'&&i)r+=.84;
   return [w,r]
 }
 // A stack of parallel strips approximates only the curved corners. The
 // player can pass right through the open ends of each ground-floor aisle.
 function slab(b,y,w,d,r,color){
   const m=b.shell;
   const cut=y>.1&&y<b.top-.1;
   if(cut){
     const loop=shape(0,0,w,d,r,5);
     rim(m,loop,null,y-.4,.4,color,tile);
     const corner=j=>[j<6||j>=18?2.116:-2.116,j<12?-7.493:-11.124];
     const at=([x,z],h)=>[x,h,z];
     for(let j=0;j<loop.length;j++){
       const k=(j+1)%loop.length,A=loop[j],B=loop[k],C=corner(j),D=corner(k);
       m.face(at(B,y),at(A,y),at(C,y),at(D,y),color,tile);
       m.face(at(A,y-.4),at(B,y-.4),at(D,y-.4),at(C,y-.4),white,tile)
     }
   }else round(m,0,y-.4,0,w,d,.4,r,color,tile,5);
   rim(m,shape(0,0,w+.04,d+.04,r+.02,5),null,y-.316,.072,b.col,plain);
   round(b.lo,0,y-.41,0,w,d,.41,r,color,plain,2);
   function strip(W,v,l){
     const low=v-l/2,high=v+l/2;
     if(!cut||high<=-11.124||low>=-7.493){b.block(0,v,W,l,y-.4,y,'slab');return}
     const p=max(low,-11.124),q=min(high,-7.493);
     if(p>low)b.block(0,(low+p)*.5,W,p-low,y-.4,y,'slab');
     if(high>q)b.block(0,(high+q)*.5,W,high-q,y-.4,y,'slab');
     for(let s of signs)b.block(s*(W*.25+1.058),(p+q)*.5,W*.5-2.116,q-p,y-.4,y,'slab')
   }
   strip(w,0,d-2*r);
   const count=Math.ceil(r*1.26);
   for(let side of signs)for(let j=0;j<count;j++){
      const q=(j+.48)/count;
      strip(w-2*r+2*r*sqrt(1-q*q),side*(d/2-r+(j+.5)*r/count),r/count+.009)
   }
 }
 function facade(b,i,y,h,w,r){
   const {id,col,shell:m,lo}=b;
   const p=shape(0,0,w,28,r,6);
   const high=id==='design',show=id==='stage',aqua=id==='ocean',lib=id==='hall';
   // Alternate short masonry returns and insulated curtain wall bays.
   const wall=(A,B,front,flank,curve,k)=>{
     const [x,z]=A,[u,v]=B,span=hypot(x-u,z-v);
     const a=Math.atan2(z-v,u-x),cw=cos(a),sw=sin(a);
     const midX=(x+u)*.5,midZ=(z+v)*.5;
     const at=(x1,h1,v1)=>[midX+x1*cw-v1*sw,y+h1,midZ-x1*sw-v1*cw];
     const put=(q,dx,dy,dz,l,height,t,c,mat=plain)=>q.panel(...at(dx,dy,dz),l,height,t,c,mat,0,[0,a,0]);
     let heavy=curve?(show||lib||id==='cook'||id==='sport'):flank?show||k%3===1||lib:show&&abs(midX)>13||high&&abs(midX)>12||i&&k%4===1&&!aqua;
     const distant=(u,v,base,ceil,offset,tint,mat=plain)=>{
       const x=(u-.5)*span,U=(v-.5)*span;
       lo.face(at(x,base,offset),at(x,ceil,offset),at(U,ceil,offset),at(U,base,offset),tint,mat)
     };
     const alternate=hash(i*15+k,Math.floor(midX*18)+Math.floor(midZ*22));
     const tone=heavy?(show?navy:lib?white:k%2?col:ice):alternate>.65?0x618da2:alternate>.36?0x476f85:0x436578;
     distant(0,1,0,h,0,tone);
     if(heavy&&!curve)distant(.176,.824,h*.39,h*.78,.049,ink);
     if(!heavy){
       distant(0,1,0,i?.688:.282,.046,col);
       distant(0,1,h-.6,h,.054,navy);
       distant(0,.042,0,h,.079,ink);
       if(span>2.13)distant(.48,.51,0,h,.079,ink);
       if(alternate>.56)distant(.173,.796,h-.814,h-.679,.067,alternate>.77?glow:frost,emit)
     }
     if(!curve&&(high||show||lib||aqua&&flank))put(lo,0,h/2,.136,high?.51:lib?.914:.283,h,.502,high||show?white:sky);
     if(heavy&&!curve&&alternate>.38){
       const u=span*.327;
       b.windows.quad(at(-u,h*.397,.243),at(-u,h*.764,.243),at(u,h*.764,.243),at(u,h*.397,.243),alternate>.72?0xffbd71:0x69a3ce)
     }
     if(!heavy&&alternate>.16){
        const u=span*.477,h1=i?.78:.341,h2=h-.61;
        b.windows.quad(at(-u,h1,.088),at(-u,h2,.088),at(u,h2,.088),at(u,h1,.088),
          alternate>.77?0xffcb7a:alternate>.37?0xd39d66:0x75afca)
     }
     const D=heavy?.37:.209;
     b.block(midX,midZ,span+.022,D,y,y+h,'civicWall',a);
     if(heavy){
       put(m,0,h*.5,0,span+.024,h,D,show?navy:lib?white:k%2?col:ice,stone);
       put(m,0,h*.5,.21,.062,h,.053,ash,plain);
       if(!curve&&span>1.4){
         put(m,0,h*.585,.204,span*.68,h*.38,.068,ink);
         for(let j of signs)put(m,j*span*.19,h*.584,.242,.041,h*.361,.037,brass,bronze);
       }
     }else{
       const sill=i?(aqua?.75:lib?.94:.67):.276,head=h-(aqua?.29:show?.62:.54);
       put(m,0,sill/2,0,span+.018,sill,.247,i?col:ice,stone);
       put(m,0,(head+h)/2,0,span+.018,h-head,.258,i?col:navy);
       const vtx=(n,l)=>at(n,l,0);
       m.face(vtx(-span/2,sill),vtx(span/2,sill),vtx(span/2,head),vtx(-span/2,head),aqua?0x62aebe:0x86aebe,lowE);
       for(const yy of [sill,head,i?head-.48:3.14]){
         put(m,0,yy,0,span+.021,.065,.154,ink)
       }
       const n=Math.ceil(span/2.27);
       for(let j=0;j<n;j++)put(m,(j/n-.5)*span,h/2,0,.087,h,.206,ink);
       if(!curve&&i>0&&k%3!==1)put(m,0,head-.161,-.19,span*.85,.052,.052,glow,emit)
     }
     if(!curve){
       if(high||show||lib||aqua&&flank){
         const pitch=high?.496:show?.279:.913;
         put(m,0,h/2,.13,pitch,h,high?.79:.495,high?white:show?ice:sky,stone);
         if(high||show)put(m,0,h/2,.14+(high?.403:.251),.041,h,.03,high?ice:brass,bronze)
       }
       if(!heavy&&i&&k%2===0){
         const [x0,y0,z0]=b.point(midX-sw*.27,midZ-cw*.27,y+h-.5);
         Skyline9.lamp(x0,y0,z0,.34,.71,.64)
       }
     }
   };
   for(let j=0;j<p.length;j++){
     const A=p[j],B=p[(j+1)%p.length],long=j%7===6;
     const front=long&&j===6,back=long&&j===20,flank=long&&!front&&!back;
     const u=A[0],v=A[1],U=B[0],V=B[1];
     if(!long){wall(A,B,false,false,true,j);continue}
     const N=Math.ceil(hypot(U-u,V-v)/(high?3.03:aqua?4.84:4.02));
     const gate=!i&&(front||back),door=front?2.43:1.996;
     function row(a,d){
        const n=gate?Math.ceil(N*.5):N,pt=t=>[lerp(u,U,t),lerp(v,V,t)];
        for(let k=0;k<n;k++)wall(pt(lerp(a,d,k/n)),pt(lerp(a,d,(k+1)/n)),front,flank,false,k)
     }
     if(gate){
       row(0,.5-door/abs(U-u));row(.5+door/abs(U-u),1);
       m.panel(0,(h+3.14)*.5,v,2*door,h-3.14,.313,navy,stone);
       b.block(0,v,door*2,.313,3.14,h,'civicLintel')
     }else row(0,1);
   }
   // Balconies here are unoccupied sunbreaks. Daylight and night strips
   // follow the actual change in radius and setback on every floor.
   const d=lib?1.04:aqua?.9:high?.53:.28;
   const line=shape(0,0,w+2*d,28+2*d,r+d,6);
   const fascia=lib||aqua||id==='care';
   if(fascia){
     const inner=shape(0,0,w-.08,27.92,r-.04,6);
     rim(m,line,null,y+h-.124,.145,lib?white:ice,stone);
     for(let j=0;j<line.length;j++){
       const a=line[j],k=(j+1)%line.length,c=line[k],u=inner[j],v=inner[k];
       for(const offset of [-.124,.021]){
         const pt=([x,z])=>[x,y+h+offset,z];
         const faces=[pt(c),pt(a),pt(u),pt(v)];
         if(offset<0)faces.reverse();
         m.face(...faces,lib?white:ice,stone)
       }
     }
     rim(m,line,null,y+h-.163,.044,i%2?frost:glow,emit);
     if(lib)for(let j=0;j<2;j++){
       const off=.68-j*.239;
       rim(m,shape(0,0,w+2*off,28+2*off,r+off,6),null,y+h-.344-j*.195,.115,white,stone)
     }
   }
   // Preserve the window spacing after the detailed model retires.
   if(fascia)round(lo,0,y+h-.13,0,w+2*d,28+2*d,.138,r+d,ice,plain,3);
   if(!i)for(let s of signs){
     lo.panel(0,h*.5,14*s,4.92,h,.22,ink);
     lo.panel(0,4.276,14.82*s,11,.216,2.39,white)
   }
 }
 function roof(b,w,r){
   const {id,top:y,shell:m,lo}=b;
   const deck=(u,v,l,d,col,mat,t,H,a=0)=>{
     for(let q of [m,lo])q.panel(u,y+t+H/2,v,l,H,d,col,q===m?mat:plain,0,[0,a,0]);
     b.block(u,v,l,d,y+t,y+t+H,'civicRoof',a)
   };
   // Glazed lantern on the marine museum. Different seam pitches for the
   // metal and glass faces allow the edge to catch low, evening light.
   if(id==='ocean'||id==='care'){
     const big=id==='ocean',rx=big?14:8.4,rz=big?11:7.9,H=big?6.4:2.55;
     for(let q of [m,lo]){
       const n=q===m?24:12,N=q===m?6:3;
       const arc=(i,j)=>{
         const a=TAU*i/n,t=PI*.5*j/N;
         return [rx*cos(a)*cos(t),y+.22+H*sin(t),rz*sin(a)*cos(t)]
       };
       for(let i=0;i<n;i++)for(let j=0;j<N;j++){
         const A=arc(i,j),B=arc(i+1,j),C=arc(i+1,j+1),D=arc(i,j+1);
         q.face(B,A,D,C,i%3===0?ice:big?glaze:sky,q===m?bronze:plain);
         if(q===m)q.pole(A,D,.089,white,plain,5)
       }
       round(q,0,y,0,rx*2+.49,rz*2+.49,.38,rz-.27,navy,plain,5)
     }
     for(let j=0;j<7;j++){
       const f=j/7;
       let a=sqrt(1-f*f);
       b.block(0,0,rx*2*a,rz*2*a,y+H*f,y+.38+H*(j+1)/7,'civicRoof')
     }
     return
   }
   if(id==='stage'||id==='sport'||id==='cook'){
      const fan=id==='stage',arch=id==='sport',n=arch?1:fan?3:5;
      const span=(w+.64)/n;
      for(let k=0;k<n;k++){
        const X=(k-(n-1)/2)*span;
        const crown=(u,v)=>{
          const a=2*u-1,taper=fan?.91+.17*v:1;
          const h=fan?1.12+sin(PI*u)*((6.8-abs(k-1)*2.41)*(.36+.64*v)+.93)+v*1.52:arch?.35+5.69*(1-a*a):.53+u*2.35;
          return [X+span*a*.496*taper,y+h,29.1*v-14.55]
        };
        for(let q of [m,lo]){
          const nX=arch?q===m?18:8:fan?q===m?10:6:1;
          for(let i=0;i<nX;i++){
             const a=i/nX,d=(i+1)/nX,A=crown(a,0),B=crown(d,0),C=crown(d,1),D=crown(a,1);
             const down=p=>[p[0],y,p[2]];
             q.face(A,D,C,B,fan?white:arch?(i%3?ice:blue):k%2?blue:mist,q===m?stone:plain);
             q.face(down(D),down(C),C,D,fan?blue:arch?glaze:sky);
             q.face(down(B),down(A),A,B,navy);
             if(!i)q.face(A,down(A),down(D),D,glaze);
             if(i===nX-1)q.face(C,down(C),down(B),B,blue);
             if(q===m){
               q.pole(A,D,.078,arch?navy:mist,plain,5);
               for(let edge of [[A,B],[C,D]]){
                 q.pole(...edge,.128,white,plain,6);
                 q.pole(...edge.map(([x,h,z])=>[x,h-.168,z+Math.sign(z)*.032]),.046,glow,emit,5)
               }
               b.block((B[0]+A[0])*.5,0,span/nX,29.1,y,max(A[1],B[1],C[1],D[1]),'civicRoof')
             }
          }
        }
        if(fan||arch)for(let j of signs){
          for(let n1=0;n1<3;n1++){
            const p=crown((n1+1)/4,(j+1)/2);
            m.pole([p[0],y,p[2]],p,.103,white,plain,6)
          }
        }
      }
      if(arch){
        for(let j of signs)for(let i=0;i<5;i++){
          const x=(i-2)*8.08;
          for(let s of signs){
            const foot=[x+s*3.5,.01,j*14.61],cap=[x,y,j*14.83];
            m.pole(foot,cap,.234,s<0?ice:sky,plain,7);
            lo.pole(foot,cap,.243,white,plain,4);
            // Narrow, stepped contacts follow the raking steel braces.
            for(let k=0;k<6;k++)b.block(x+s*3.5*(1-(k+.5)/6),j*14.74,.96,.51,k*y/6,(k+1)*y/6,'civicBrace')
          }
        }
      }
      return
   }
   // Stepped crown of the library and the asymmetric wind screen on the tower.
   const tower=id==='design';
   deck(-3,-2,21,13,blue,stone,0,2.23);
   deck(-3,-2,21.48,13.47,white,tile,2.23,.222);
   for(let i=-4;i<=4;i++)deck(-3+i*2.3,-2,1.97,10,0x225273,bronze,2.46,.154);
   if(tower){
     for(let s of signs)for(let i=0;i<14;i++){
       const X=i*2.06-13.39,H=5.07+3.23*cos(i/13*PI);
       deck(X,10.85*s,.44,1.26,white,stone,0,H);
       m.panel(X,y+H/2,11.51*s,.12,H,.08,frost,emit);
       if(i<13)deck(X+1.032,10.85*s,2.03,.24,blue,bronze,0,H-.817)
     }
     deck(-11.3,0,.29,.29,ash,plain,2.41,9.24);
     m.disc(-11.3,y+11.69,0,.198,.38,glow,emit,8)
   }else{
     for(let s of signs)for(let i=-5;i<=5;i++){
       const X=i*2.91;
       deck(X,10.71*s,2.72,.186,ice,stone,0,1.7-.131*abs(i))
     }
   }
 }
 function entrance(b){
   const {id,lo,shell:m,inner:q}=b;
   for(let sign of signs){
     const Z=14*sign,X=sign<0?1.99:2.43,H=3.99;
     const gate=sign>0;
     const width=id==='stage'?17.8:id==='ocean'?12.1:10.73;
     for(let s of signs){
        const x=(X+.14)*s;
        m.panel(x,1.62,Z+.21*sign,.39,3.24,.582,brass,bronze);
        b.block(x,Z+.21*sign,.39,.582,0,3.24,'civicDoor');
        q.panel(x,1.63,Z+.51*sign,.081,3.1,.042,glow,emit);
        q.panel(x-s*.195,1.6,Z+.21*sign,.038,3.21,.59,ink,plain);
        for(let j=0;j<3;j++)q.panel(x,1.007+j*.09,Z+.55*sign,.2,.03,.02,brass,bronze)
     }
     m.panel(0,H-.352,Z+.216*sign,8.946,1.082,.48,navy,stone);
     letters(q.parent,0,H-.345,Z+.477*sign,b.title,b.en,5.016,sign>0?0:PI);
     const reach=gate?2.38:1.77;
     round(m,0,H+.21,sign*(14+reach*.43),width,reach+.64,.204,.478,white,tile,4);
     b.block(0,sign*(14+reach*.43),width,reach+.64,H+.21,H+.414,'civicHood');
     for(let j=-3;j<=3;j++){
       const X=width*.13*j;
       q.disc(X,H+.205,Z+sign*1.23,.116,.036,glow,emit,8)
     }
     if(id==='cook'||id==='care'){
       for(let s of signs)for(let j=0;j<11;j++){
          const X=s*(6.79+j*.841);
          m.panel(X,3.34,Z+sign*.849,.857,.117,1.884,j%2?white:glaze,linen,0,[.31*sign,0,0]);
          m.panel(X,2.973,Z+sign*1.727,.857,.277,.117,j%2?white:glaze,linen);
          if(j%3===0)q.pole([X,2.487,Z],[X,2.96,Z+sign*1.65],.036,ink,plain,5)
       }
     }
     if(id==='ocean'||id==='stage'){
       // The high marquee remains readable over the timber canopy.
       const y=id==='stage'?8.652:9.013,face=sign*14.694;
       m.panel(0,y,face,9.921,1.813,.315,navy,stone);
       b.block(0,face,9.921,.328,y-.91,y+.91,'civicSign');
       for(let s of signs){
         m.panel(0,y+s*.845,face+sign*.162,9.785,.036,.044,glow,emit);
         m.panel(4.854*s,y,face+sign*.163,.036,1.692,.041,brass,bronze)
       }
       letters(q.parent,0,y,face+sign*.19,b.title,b.en,6.56,sign>0?0:PI);
       lo.panel(0,y,face,9.899,1.813,.302,blue);
       lo.panel(0,y+.852,face+sign*.163,9.821,.058,.041,glow,emit);

       const run=id==='stage'?17:12;
       for(let s of signs)for(let j=0;j<run;j++){
         const X=s*(5.14+j*.762),h=b.top-1.2-.741*cos(.43*j),t=.54+.376*sin(.52*j);
         m.panel(X,h/2+.805,Z+sign*(.277+t/2),.207,h,t,id==='stage'?white:ice,stone,0,[0,s*sign*(.27+.29*cos(.48*j)),0]);
         b.block(X,Z+sign*(.277+t/2),.357+t*.32,t+.03,.805,h+.805,'civicFin');
         if(j%3===1)q.panel(X,h/2+.805,Z+sign*(.304+t),.039,h-.13,.035,frost,emit)
       }
     }
   }
 }
 // A low-density beam and its spot are driven by one clock in one batch.
 // It runs only while the audience can see the stage.
 function stageLight(g){
   const m=model(g,false),light=new T.ShaderMaterial({
     vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
     uniforms:{timeQ:waveTime},side:T.DoubleSide,forceSinglePass:true,
     vertexShader:`varying vec3 hue;varying vec3 pos;void main(){
         pos=position;hue=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
     fragmentShader:`varying vec3 hue;varying vec3 pos;uniform float timeQ;
       void main(){
         float k=clamp(floor((6.44-pos.z)/3.22),0.,3.);
         float sweep=pow(.5+.5*cos(timeQ*1.72+k*1.73),3.);
         float spot=1.-smoothstep(.33,1.18,length(pos.xz-vec2(9.,4.83-k*3.22)));
         float fade=pos.y<.064?spot*.52:.019+.063*smoothstep(3.,6.41,pos.y);
         gl_FragColor=vec4(hue,(.41+.59*sweep)*fade);
       }`
   });
   light.name='水雾与舞台灯';
   for(let i=0;i<4;i++){
     const v=4.83-i*3.22,col=[0x70d2fa,0xffb396,0xa699ff,0x6cdebf][i];
     const p=(j,h)=>[9+h*1.14+(.104+1.017*(1-h))*cos(TAU*j/10),.075+h*6.352,v+(.104+1.017*(1-h))*sin(TAU*j/10)];
     for(let j=0;j<10;j++)m.face(p(j,0),p(j+1,0),p(j+1,1),p(j,1),col,light);
     m.face([7.72,.055,v-1.23],[7.72,.055,v+1.23],[10.28,.055,v+1.23],[10.28,.055,v-1.23],col,light)
   }
   m.end()
 }
 // Front and rear daylight rooms. Each line gives the use, wing, window,
 // worktop, then the two sides of the original brass access path. Dimensions
 // refer to the finished local slab, never the bounding box of a town block.
 const study1042={
   ocean:[
    ['耐压舱工坊',-1,1,'pressure','观察球形舷窗与耐压环','舷窗座嵌在舱壁内，两道压环夹住透明视口。',[-1,-6.7,1.31,7.43,0],[1,-5.4,1.97,2]],
    ['鲸骨测绘间',1,1,'bone','对照肋弓和脊椎','从粗大的脊椎向尾端观察，肋弓的长度逐步缩短。',[1,-6.5,5.8,9.01,1],[-1,-1.2,4.95,4]],
    ['罗盘校读室',-1,-1,'compass','观察磁针和刻度环','外圈分出方位，沿游标观察船首相对指向。',[-1,-6.5,-2.71,6.36,2],[1,-4.06,.66,0]],
    ['切片观察室',1,-1,'scope','比较物镜与载片','环形转盘并列不同长度的物镜，切片放在下方的透光台上。',[1,-6.7,5.8,8.86,0],[-1,-4.91,1.17,1]]
   ],
   stage:[
    ['侧台服装间',-1,1,'costume','看戏服裁片','挂衣轨留出长袍的下垂位置。沿肩线看深浅两层面料。',null,null],
    ['排练备场室',1,-1,'stage','查看提词架与场记板','提词本压在斜面上，转动视角可看到后侧的高度调节轴。',[-1,-6.21,1,6.373,4],[1,5.38,8.888,1]]
   ],
   sport:[
    ['岩具检视间',1,1,'ropes','看保护绳与快挂','挂架分开不同长度的绳圈，靠墙一列是器材归位处。',[-1,-7.12,-5,2.033,3],[1,-4.412,.5,2]],
    ['自由力量区',-1,1,'power','观察可调配重','左右两侧有对应的片架和夹环，外圈颜色区分尺寸。',[-1,-6.59,1.16,7.61,3],[1,-6.2,-2.83,1]],
    ['伸展辅助室',1,-1,'blocks','看瑜伽砖与软轴','圆柱软轴、折叠毯和训练砖分开放在靠墙架上。',[1,-6.44,-1.34,6.322,1],[-1,-3.93,.97,4]]
   ],
   care:[
    ['积木拼搭屋',1,1,'play','观察圆拱与桥墩','桥面由拱片和圆柱撑起，屋顶用了两种坡度的木片。',[-1,-4.262,2,7.215,3],[1,-5.212,-1.74,1]],
    ['浴巾与香草室',-1,1,'linen','看浴巾和草本包','卷巾架在上方，带编绳的草本袋分格收纳。',[1,-6.673,3,7.437,4],[-1,-5.67,.421,1]]
   ],
   hall:[
    ['街坊填表室',1,-1,'post','看门牌与信件分区','文件架依颜色分组，敞开的纸夹可在桌上填写资料。',[1,-6.533,-1.081,5.441,0],[-1,.212,6.723,1]],
    ['窗边研读间',-1,1,'books','读藏书索引','竖排书脊按高度分层，阅读架下方有防止书页滑落的挡边。',[-1,-6.513,2,8.39,1],[1,-4.12,-.126,0]],
    ['立体绘本屋',1,1,'popup','看纸上小镇','打开的跨页展开两种折线，立起的屋顶和桥面围住河湾。',[1,-4.887,3,8.481,3],[-1,-3.499,.253,4]],
    ['图纸修复台',-1,-1,'archive','查看卷轴托架','地图平铺在浅抽屉里。长卷单独存放，避免压在一起。',[1,-6.253,2,7.763,0],[-1,2.771,7.132,1]],
    ['咖啡练习间',1,1,'brew','看滤杯与分享壶','把视线移到滤架下方，能看到玻璃壶口和承托环。',[-1,-6.5,-2.321,4.69,1],[1,-1.962,3.484,2]]
   ],
   cook:[
    ['厨具准备间',-1,-1,'pans','看刀架与铜锅','长柄锅挂在上轨，下层工作台分开存放砧板与备料碗。',[1,-6.3,3.62,8.173,2],[-1,-5.8,.671,0]],
    ['裱花练习间',1,-1,'pastry','近看分层蛋糕','从切面能看到蛋糕胚、奶油层和莓果装饰。',[-1,-6.6,3.62,7.228,0],[1,-6.15,-.73,2]],
    ['茶具研习间',-1,1,'tea','辨认三组茶器','左边是侧把壶，中间放公道杯，右边小盏按次序排在木托上。',[-1,-6.5,.62,8.226,4],[1,-4.223,.619,1]]
   ],
   design:[
    ['材质会谈室',1,1,'samples','近看饰面样板','石材、木材和织物由三排金属卡槽固定。',[1,-6.52,.213,7.345,1],[-1,.741,5.169,2]],
    ['模型装配间',-1,1,'town','查看退台结构','低层沿街，高层向内退让，悬挑构件在步道上留出檐下空间。',[-1,-6.69,3,8.474,0],[1,-1.107,3.314,3]],
    ['纱线配色室',1,-1,'thread','看线轴与经线','木轴按色阶排列，从上方的导线孔可以追踪每束纱线。',[1,-6.376,-.095,6.63,2],[-1,-5.814,-.63,3]],
    ['晒图与校样',-1,1,'press','查看样张与压辊','套印前先看纸边的十字标记，再看压机的两根导轨。',[1,-6.781,2,7.3,0],[-1,3.142,7.638,2]],
    ['灯罩试样间',1,1,'lamps','比较扩散罩','三种灯罩的开口、曲面和反射杯高度不同，近看能分辨结构。',[-1,-5.888,1,6.672,1],[1,.463,5.621,4]],
    ['远程录音室',-1,-1,'voice','看收音与调音设备','麦克风支架隔开桌面的震动，调音台上分列不同声道的推杆。',[1,-6.375,2,8.563,0],[-1,-5.224,.212,4]],
    ['设计样本间',1,1,'review','看拼接节点','双层立面之间的支架把外层遮阳片固定到内侧梁上。',[-1,-6.489,4,8.164,4],[1,-3.1,.621,1]],
    ['窗边调色室',-1,1,'paint','看画具与调色盘','将深浅不同的颜料分格放置，中央留出调色区。',[-1,-6.28,2,7.395,3],[1,3.41,7.896,0]]
   ]
 };
 const walk1042=[],lazy1042=[];
 function chamber1042(b,i,y,h,m,g,body){
    const a=study1042[b.id][i], [title,side,front,t,task,caption,divider,fin]=a;
    const {panel:B,face:face,pole:L,disc:D}=m,S=[-1,1];
    const copper=0xbe965f,stoneWhite=0xeae5d5,sea=0x36797d,leaf=0x627954,clay=0xb16349,
       wood=0xb8814d,night=0x1f414d,steel=0x60737b,sand=0xd3b990,mistGreen=0xa4c0b9;
    const c=({ocean:0x226181,stage:0x7e4050,sport:0x356670,hall:0x396550,care:0xbc7151,cook:0x8b5936,design:0x29516d})[b.id];
    const zCentre=front*11.584,u0=side*8.319,A=2.736;
    const doors=[];
    const light=(x,v,H,w)=>{B(x,H,v,w,.071,.138,night,bronze);B(x,H-.041,v,w-.072,.016,.098,glow,emit)};
    const beam=(p,q,r,col=steel,M=bronze,n=6)=>L(p,q,r,col,M,n);
    function screen(x,v,span,style,H){
       if(span<.23)return;
       const n=Math.max(1,Math.ceil(span/1.584)),step=span/n;
       const half=style===3;
       const skirt=half?.268:style===4?.374:.544;
       body(x,v,.184,span,0,H);
       B(x,skirt*.5,v,.154,skirt,span,c,walnut);
       B(x,H-.084,v,.171,.168,span,style===1?wood:night,walnut);
       for(let j=0;j<n;j++){
          const Z=v-span*.5+(j+.5)*step;
          if(style===4&&j%3===1){
             B(x,(H+skirt-.168)/2,Z,.098,H-skirt-.168,step-.032,stoneWhite,linen);
             for(let k of S)B(x+.063*k,(H+skirt-.168)/2,Z,.026,H-skirt-.328,.137,wood,walnut)
          }else{
             B(x,(H+skirt-.17)/2,Z,.039,H-skirt-.17,step-.009,0xa4cbd2,lowE);
             if(!half)for(let n of [1.119,1.193])B(x,n,Z,.047,.027,step-.011,stoneWhite,linen)
          }
          if(style===1||style===2)for(let m=0;m<5;m++){
             const z=Z+(m-2)*step/5;
             B(x,H*.48,z,.108,H-.186,.042,m%3?wood:c,walnut,0,[0,.183,0])
          }
       }
       for(let j=0;j<=n;j++)B(x,H/2,v+(span-.056)*(j/n-.5),.118,H,.055,steel,bronze);
       if(!half)B(x,H-.208,v,.049,.037,span-.056,glow,emit)
    }
    // Preserve the location of every brass route and the original
    // performance floor. Both entries to the circulation spine stay open.
    if(divider){
       const [s,origin,v,hi,style]=divider,lo=front<0?Math.max(origin,-5.664):origin,x=s*A,H=style===3?2.943:Math.min(h-.146,3.578),gap=1.407;
       const l=v-gap-lo,r=hi-v-gap;
       screen(x,lo+l*.5,l,style,H);screen(x,hi-r*.5,r,style,H);
       B(x,(H+2.477)*.5,v,.171,H-2.477,2*gap+.038,c,walnut);
       B(x,2.491,v,.183,.04,2*gap,copper,bronze);
       body(x,v,.192,2*gap,2.471,H);
       for(let j of S){
          const u=v+j*gap;
          B(x,1.234,u,.191,2.459,.065,wood,walnut);
          B(x-s*.101,1.271,u,.022,2.389,.018,glow,emit)
       }
       doors.push(b.point(x,v,y))
    }
    if(fin){
       const [s,lo,hi,style]=fin;
       screen(s*2.963,(lo+hi)*.5,hi-lo,style,style===3?1.311:style===2?2.216:2.767)
    }
    // The new workroom fits the clipped corners outside the door path.
    // Glass returns make the demonstration and its label visible from the aisle.
    const tall=b.s===1&&i===0,H=tall?3.596:3.257,edge=side*4.758,far=side*11.88;
    const entry=zCentre,near=front*10.153,back=front*13.015;
    for(let d of S){
       const left=side*d*3.48;
       B(u0+left,H*.5,back,.121,H,.127,night,bronze)
    }
    B(u0,H*.5,back,7.201,H,.112,c,linen);
    body(u0,back,7.216,.147,0,H);
    for(let j=-4;j<=4;j++)B(u0+.791*j,H*.5,back-.068*front,.046,H-.074,.039,j%3?wood:copper,walnut);
    const sill=t==='play'||t==='popup'?.293:front<0?.481:.29;
    B(u0,sill*.5,near,7.201,sill,.142,wood,walnut);
    B(u0,H-.135,near,7.212,.267,.158,night,walnut);
    for(let j=-2;j<=2;j++){
       const x=u0+j*1.417;
       B(x,(H+sill-.264)/2,near,1.391,H-sill-.266,.028,mistGreen,lowE);
       for(let side of S)B(x+.697*side,H*.5,near,.039,H,.087,steel,bronze);
       for(let v of [1.083,1.137])B(x,v,near,1.413,.024,.042,0xf9f4df,linen)
    }
    body(u0,near,7.231,.176,0,H);
    screen(far,entry,2.91,front>0?1:4,H);
    for(let d of S)screen(edge,entry+d*1.208,.477,0,H);
    B(edge,(H+2.396)*.5,entry,.152,H-2.396,1.96,c,walnut);
    body(edge,entry,.23,1.96,2.396,H);
    letters(g,edge-side*.1,2.729,entry,title,'WORKSHOP  /  '+(i+1),1.736,-side*PI/2);
    doors.push(b.point(edge,entry,y));
    B(u0,H+.024,entry,7.256,.091,2.971,0xd7cfbc,tile);
    body(u0,entry,7.281,2.992,H-.314,H+.093);
    for(let j of S){
       const x=u0+1.692*j;
       light(x,entry+.126*front,H-.226,2.716);
       for(let s of S)beam([x+1.064*s,H-.224,entry+.126*front],[x+1.064*s,H,entry+.126*front],.014)
    }
    const low=t==='play'||t==='popup',top=low?.581:.823,z=front*12.371;
    const desk=(x,w)=>round(m,x,top-.051,z,w,.934,.051,.102,stoneWhite,tile,3);
    desk(u0,6.294);
    for(let l of [-2,-1,0,1,2]){
       const x=u0+l*1.357;
       B(x,top*.47,z,.103,top-.101,.701,wood,walnut);
       B(x,.081,z,.172,.114,.822,night,bronze);
       B(x,top-.097,z,.239,.1,.802,night,bronze)
    }
    B(u0,top-.163,z+.248*front,5.811,.186,.127,c,walnut);
    body(u0,z,6.319,1.021,0,top+1.767);
    const x0=u0,V=(v=0)=>z-front*v;
    const obj=(x,Y,w,d,h,col,M=walnut,v=0)=>B(x0+x,top+Y+h/2,V(v),w,h,d,col,M);
    const disk=(x,h,r,H,col,M=plain,v=0,n=12)=>D(x0+x,top+h+H/2,V(v),r,H,col,M,n);
    const ax=(x,h,v)=>[x0+x,top+h,V(v)];
    const rod=(a,b,r,col,M,n)=>beam(ax(...a),ax(...b),r,col,M,n);
    const jar=(x,h,r,hi,col)=>Finish10.spin(m,x0+x,top+h,z,[[r*.72,0],[r,.043],[r,hi-.031],[r*.88,hi],[r*.71,hi],[r*.671,.074]],col,tile,12);
    const assembly=[];
    if(t==='pressure'||t==='compass'){
       for(let j of [-1,0,1]){
          const u=1.928*j;
          obj(u,.007,1.518,.719,.085,night);
          for(let s of S)obj(u+s*.471,.088,.127,.487,.174,wood);
          if(t==='pressure'){
             const p=v=>ax(u+v,.553,0);
             rod([u-.588,.553,0],[u+.588,.553,0],.312,j===0?clay:sea,bronze,17);
             for(let s of S){
                m.bulb(x0+u+s*.558,top+.553,z,.231,.311,.311,stoneWhite,plain);
                L(p(s*.443),p(s*.501),.337,copper,bronze,16)
             }
             for(let l=-1;l<=1;l++){
                let a=u+.253*l;
                rod([a,.589,.263],[a,.589,.334],.103,night,bronze,13);
                rod([a,.589,.327],[a,.589,.346],.077,0x6ba1bf,lowE,12)
             }
          }else{
             for(let s of S)rod([u+.479*s,.213,0],[u+.479*s,.716,0],.023);
             m.hoop(x0+u,top+.714,z,.483,.022,copper,bronze,'z',22);
             for(let k=0;k<16;k++){
                const dot=r=>[u+r*sin(k*TAU/16),.714+r*cos(k*TAU/16),0];
                rod(dot(.419),dot(.486),.012,steel)
             }
             rod([u-.297,.48,.025],[u+.294,.945,.025],.024,clay,bronze,7);
             rod([u,.713,-.076],[u,.713,.091],.063,night,bronze,12)
          }
       }
    }else if(t==='bone'){
       obj(0,0,5.221,.614,.086,wood);
       for(let j=0;j<20;j++){
          const x=-2.281+j*.239,h=.637+.112*cos(j*.277);
          rod([x-.109,h,0],[x+.112,h,0],.113-j*.003,stoneWhite,tile,9);
          if(j%5===0)rod([x,.082,0],[x,h,0],.022,steel);
          if(j>=11)continue;
          for(let s of S){
             const q=v=>[x-.127*v,h-.343*v,s*.429*sin(2.51*v)];
             for(let i=0;i<6;i++)rod(q(i/6),q((i+1)/6),.018,stoneWhite,tile,6)
          }
       }
    }else if(t==='scope'||t==='press'||t==='voice'){
       for(let j of [-1,0,1]){
          const u=1.972*j;
          assembly.push([t==='scope'?'Scope':t==='press'?'Press':'Mic',x0+u,top,z,front>0?PI:0]);
          if(t==='scope'){
             for(let l=0;l<4;l++){
                const q=u+.538+.206*(l%2),v=.116*(l>1?1:-1);
                disk(q,0,.081,.294,0x97bfcd,lowE,v,10);disk(q,.282,.086,.04,steel,bronze,v);
                disk(q,.018,.064,.12,l%2?leaf:clay,tile,v,8)
             }
          }else if(t==='press'){
             for(let n=0;n<6;n++)obj(u+.63,.019*n,.395,.604,.018,n===5?c:stoneWhite,linen)
          }else{
             obj(u+.548,0,.681,.51,.083,night,bronze);
             for(let n=-3;n<=3;n++){
                obj(u+.552+n*.078,.081,.018,.374,.013,steel,bronze);
                obj(u+.552+n*.078,.096,.051,.071,.032,n<1?stoneWhite:clay,plain,.112*sin(n*.732+j))
             }
          }
       }
    }else if(t==='costume'||t==='ropes'||t==='thread'){
       for(let s of S)rod([s*2.646,.013,0],[s*2.646,1.497,0],.032);
       rod([-2.65,1.467,0],[2.65,1.467,0],.031,copper);
       for(let j=-3;j<=3;j++){
          const x=.726*j,col=[night,sea,clay,sand][(3+j)%4];
          if(t==='costume'){
             rod([x,1.454,0],[x,1.298,0],.011);
             for(let s of S){
                rod([x,1.325,0],[x+.279*s,1.217,0],.019,wood);
                const flap=(u,y,d)=>ax(x+u*s,y,d);
                face(flap(.094,1.282,0),flap(.323,1.198,.096),flap(.257,.732,.117),flap(.138,.916,.118),col,linen);
                face(flap(0,1.203,.072),flap(.186,1.272,0),flap(.284,.23,.107),flap(0,.217,.157),col,linen);
                face(flap(0,.721,.13),flap(.211,.731,.077),flap(.214,.659,.079),flap(0,.661,.133),copper,linen)
             }
          }else if(t==='ropes'){
             rod([x,1.467,0],[x,1.276,0],.016);
             for(let l=0;l<3;l++)m.hoop(x0+x,top+1.002,V(.064*l),.289,.031,col,linen,'z',16);
             rod([x+.213,.861,.099],[x+.316,.236,.114],.023,col,linen);
             m.hoop(x0+x+.237,top+.203,V(.113),.098,.016,copper,bronze,'z',13)
          }else{
             for(let k of S){
                disk(x+.144*k,0,.111,.486,wood,walnut,0,9);
                disk(x+.144*k,.06,.137,.337,k<0?col:mistGreen,linen,0,12);
                rod([x+.144*k,.407,0],[x+.081*k,1.456,0],.006,col,linen)
             }
          }
       }
    }else if(t==='power'||t==='blocks'||t==='linen'){
       for(let j=-3;j<=3;j++){
          const x=.772*j;
          if(t==='power'){
             const r=.133+(j+3)*.017;
             obj(x,0,.651,.521,.046,night);
             rod([x-.297,.036+r,0],[x+.297,.036+r,0],.032,steel,bronze,7);
             for(let s of S)rod([x+.105*s,.036+r,0],[x+.248*s,.036+r,0],r,j%2?c:clay,bronze,9)
          }else for(let n=0;n<4-(j%2===0?1:0);n++){
             if((j+3)%3)round(m,x0+x,top+n*.133,z,.619,.41,.124,.077,n%2?sand:mistGreen,linen,3);
             else rod([x-.273,.14+n*.262,0],[x+.273,.14+n*.262,0],.131,t==='linen'?stoneWhite:c,linen,12)
          }
       }
    }else if(t==='town'||t==='play'||t==='popup'||t==='review'){
       for(let j=-2;j<=2;j++){
          const x=j*1.15;
          if(t==='popup'){
             obj(x,0,1.051,.578,.083,j%2?c:clay,linen);obj(x,.085,.988,.523,.042,stoneWhite,plain)
          }
          if(t==='review'){
             for(let s of S){
                obj(x+s*.434,0,.062,.368,1.116,night,bronze);
                for(let n=0;n<3;n++)obj(x+s*.416,.387*n+.061,.086,.621,.036,copper)
             }
             obj(x,.019,.849,.029,1.096,0x82a4b9,lowE,.173);
             for(let k=0;k<7;k++)obj(x,.129+k*.146,.982,.089,.027,wood,walnut,.27);
          }else{
             const start=t==='popup'?.127:0;
             const stories=t==='town'?2+((j+2)*3)%5:2;
             for(let k=0;k<stories;k++){
                const w=.876-.096*k;
                for(let s of S)disk(x+(w/2-.087)*s,start+.168*k,.044,.157,wood,walnut);
                obj(x,start+.168*k+.144,w,.544,.038,k%2?stoneWhite:sea)
             }
             if(t!=='town'){
                let base=start+.168*stories;
                for(let s of S)B(x0+x+.164*s,top+base+.091,z,.406,.064,.558,s>0?clay:c,walnut,0,[0,0,-.514*s])
             }
          }
       }
    }else if(t==='pans'||t==='brew'||t==='tea'||t==='pastry'){
       for(let j=-2;j<=2;j++){
          const x=j*1.098;
          if(t==='pans'){
             obj(x,0,.859,.644,.046,wood);
             jar(x,.054,.299,.146,j%2?steel:copper);
             rod([x+.263,.173,0],[x+.517,.261,.042],.032,wood,walnut);
             disk(x,.209,.272,.024,steel,bronze);
             disk(x,.229,.067,.052,wood,walnut)
          }else if(t==='pastry'){
             disk(x,0,.373,.053,stoneWhite,tile);
             for(let n=0;n<4;n++)disk(x,.054+n*.086,.277,.087,n%2?stoneWhite:j%2?0xe2b178:clay,tile);
             for(let k=0;k<7;k++)m.bulb(x0+x+.213*sin(k*TAU/7),top+.43,z+.213*cos(k*TAU/7),.058,.054,.059,j%2?clay:blue,plain)
          }else if(t==='brew'){
             disk(x,0,.347,.047,wood,walnut);
             rod([x-.249,.045,0],[x-.249,.779,0],.022,copper);
             obj(x,.64,.541,.228,.047,copper,bronze);
             Finish10.spin(m,x0+x,top+.664,z,[[.066,0],[.207,.23],[.177,.241],[.056,.038]],stoneWhite,tile,13);
             Finish10.spin(m,x0+x,top+.055,z,[[.124,0],[.181,.081],[.101,.279],[.138,.352]],0x9ebfc2,lowE,14);
             disk(x,.067,.122,.123,wood,plain)
          }else{
             obj(x,0,.93,.686,.051,wood);
             Finish10.spin(m,x0+x,top+.049,z,[[.15,0],[.224,.127],[.122,.294],[.138,.326],[.015,.388]],j%2?sea:stoneWhite,tile,12);
             rod([x+.166,.216,0],[x+.339,.331,0],.037,copper);
             m.hoop(x0+x-.184,top+.221,z,.132,.017,wood,walnut,'z',12);
             for(let s of S)disk(x+.31*s,.056,.085,.105,stoneWhite,tile,.201)
          }
       }
    }else if(t==='lamps'||t==='stage'||t==='paint'){
       for(let j=-2;j<=2;j++){
          const x=j*1.068;
          if(t==='paint'){
             jar(x-.21,.016,.116,.281,sea);
             for(let n=0;n<5;n++){
                const u=x-.332+.059*n;
                rod([x-.211,.134,0],[u,.577,0],.014,wood);
                rod([u,.575,0],[u,.688,0],.026,[night,leaf,clay,sand,steel][n],linen)
             }
             disk(x+.217,0,.263,.047,wood,walnut);
             for(let n=0;n<5;n++)disk(x+.217+.167*sin(n*TAU/5),.047,.049,.017,[night,leaf,clay,sand,steel][n],plain,.164*cos(n*TAU/5))
          }else{
             disk(x,0,.25,.057,night,bronze);
             const h=.846+.166*cos(j*3);
             rod([x,.041,0],[x,h,0],.031,copper);
             if(t==='lamps'){
                Finish10.spin(m,x0+x,top+h,z,[[.231+.1*cos(j*2),0],[.211,.14],[.084,.298],[.036,.327]],j%2?c:stoneWhite,linen,12);
                disk(x,h-.012,.147,.026,glow,emit)
             }else{
                B(x0+x,top+h,z,.87,.47,.057,night,bronze,0,[.27*front,0,0]);
                for(let k of S)B(x0+x+.168*k,top+h,V(.048),.324,.424,.013,0xf9f4df,plain,0,[.27*front,0,0]);
                for(let l=-2;l<3;l++)obj(x,h+l*.067,.486,.021,.014,blue,plain,.069-l*.018)
             }
          }
       }
    }else{
       for(let j=-3;j<=3;j++){
          const x=.767*j;
          if(t==='books'||t==='samples'){
             for(let n=0;n<6;n++){
                const u=x+(n-2.5)*.106,h=.37+.179*cos(j+n+1);
                obj(u,0,.092,.317,h+.189,[wood,c,sand,clay,steel,leaf][n],t==='books'?linen:tile);
                obj(u,h*.587,.063,.014,.062,stoneWhite,plain,.161)
             }
          }else if(t==='archive'){
             for(let n=0;n<4;n++)rod([x-.27,.086+.163*n,0],[x+.29,.086+.163*n,0],.08,n===3?wood:stoneWhite,linen,8)
          }else{
             obj(x,0,.626,.531,.067,c);
             for(let n=0;n<5;n++)obj(x,.067+n*.031,.539,.448,.03,n===4?mistGreen:stoneWhite,linen)
          }
       }
    }
    if(assembly.length)lazy1042.push({g,b,stack:assembly,attached:false});
    const sx=u0,sz=front*11.127,loc=b.point(sx,sz,y),label=title+' · '+task;
    const open=()=>{
       let focus=0,zoom=false;
       const s={kind:'townSeat',title,buttons:[
          ['KeyQ','换观察位置',()=>{focus=(focus+1)%3;s.pan=s.tilt=0}],
          ['KeyC',()=>zoom?'还原':'近看',()=>{zoom=!zoom;s.pan=s.tilt=0}],
          ['KeyF','留影',()=>Trips.snapshot(title)],['KeyE','返回',()=>Trips.leave(true),'main']]};
       s.tick=()=>Trips.status(task,caption);
       s.lens=()=>{
          const dx=[0,-1.94,1.94][focus],u=sx+dx;
          const p=b.point(u+.271,front*10.744,y+top+.926),q=b.point(u,front*12.374,y+top+.357);
          Trips.camera(...p,Math.atan2(q[0]-p[0],p[2]-q[2])+s.pan,-.328+s.tilt,zoom?34:58)
       };
       Trips.begin(s)
    };
    register(...loc,1.213,label,open,.716);
    walk1042.push({id:b.id,i,title,label,loc,doors,side,front,check:caption});
    precinct1042(b,i,y,h,m,g,body,t)
 }
 // Site-specific returns to the workrooms. A reading room gets tall
 // stacks and a low sound screen; the review room gets a glass perimeter.
 function precinct1042(b,i,y,h,m,g,body,t){
    const {panel:B,pole:L,disc:D}=m,{id}=b,S=[-1,1],wall=[0x234956,0x40596b,0x35675f,0x355572,0x675044][i%5],
      timber=0xb78352,linenBlue=0x557a84,pearl=0xf2ead9,coal=0x253b4c,sand=0xd6b083;
    function panel(x,z,w,d,H,glazing,base=.517){
       const along=w>d,span=along?w:d,n=Math.ceil(span/1.633);
       body(x,z,w,d,0,H);
       B(x,base/2,z,w,base,d,glazing?timber:wall,walnut);
       B(x,H-.109,z,w,.216,d,wall,walnut);
       B(x,H-.224,z,w*.996,.023,d*.996,glow,emit);
       for(let l=0;l<n;l++){
          let delta=(l+.5-n*.5)*span/n;
          const X=x+(along?delta:0),Z=z+(along?0:delta),v=span/n;
          B(X,(base+H-.204)*.5,Z,along?v:.053,H-base-.201,along?.053:v,glazing?0x98c2d0:l%2?linenBlue:wall,glazing?lowE:linen);
          if(glazing)for(let r of [1.055,1.134])B(X,r,Z,along?v:.059,.028,along?.059:v,pearl,linen);
          for(let s of S)B(X+(along?v*.489*s:0),H*.502,Z+(along?0:v*.489*s),along?.038:.113,H*.991,along?.113:.038,glazing?coal:sand,bronze)
       }
    }
    function stacks(s,x,v,n,kids){
       const H=kids?1.386:2.933,W=2.34,k=kids?3:6;
       for(let j=0;j<n;j++){
          const z=v+W*(j-(n-1)*.5);
          body(x,z,.561,W,0,H);
          B(x+s*.216,H/2,z,.087,H,W,wall,walnut);
          for(let a of S)B(x,H/2,z+a*1.143,.538,H,.058,timber,walnut);
          for(let u=0;u<=k;u++){
             const y=.118+(H-.176)*u/k;
             B(x,y,z,.539,.051,2.294,timber,walnut);
             if(u===k)continue;
             const N=kids?8:10;
             for(let a=0;a<N;a++){
                const b=2.13/N,w=(a-(N-1)/2)*b,h=(kids?.218:.258)+.092*hash(a+j*11,u);
                const col=[pearl,sand,0xa65741,0x346477,0x47796a,0x74708c][(j+u*3+a)%6];
                B(x-s*.033,y+.026+h/2,z+w,.363,h,b-.023,col,linen);
                B(x-s*.222,y+h*.769,z+w,.018,.048,b*.546,pearl,plain)
             }
          }
          B(x-s*.267,H-.067,z,.018,.029,2.214,glow,emit)
       }
    }
    if(id==='hall'){
       if(i===1){
          stacks(-1,-16.569,0,4,false);stacks(1,16.491,0,3,false);
          panel(-9.79,3.816,11.631,.164,1.383,true,.783);
          panel(14.998,-1.86,.175,6.47,2.703,true);
          for(let a of S){
             B(a*8.113,3.756,-.103,9.11,.152,4.89,0xdbc7a3,walnut);
             for(let k of S){
                L([a*8.113+3.238*k,3.792,-.103],[a*8.113+3.238*k,h,-.103],.036,brass,bronze,7);
                B(a*8.113+2.61*k,3.666,-.103,.113,.04,4.656,glow,emit)
             }
             body(a*8.113,-.103,9.12,4.904,3.627,h)
          }
          letters(g,-9.426,1.053,3.924,'安静研读区','STUDY',2.162)
       }else if(i===2){
          stacks(1,15.327,1.649,4,true);stacks(-1,-15.493,-1.351,4,true);
          for(let j=-3;j<=3;j++){
             const u=-14.186+j*.063,v=2.284+j*.521,r=.151+.089*cos(j);
             D(u,.65,v,r,1.264,[0xebc147,0x6482b2,0x77ada2,0xdf8368][(j+3)%4],linen,10)
          }
          body(-14.186,2.284,.887,3.856,0,1.31)
       }else if(i===3){
          stacks(-1,-14.391,1.222,4,false);
          panel(10.33,3.14,9.096,.21,1.937,true);
          for(let n=0;n<8;n++){
             const x=6.669+n*1.065;
             B(x,1.246,3.142,.83,.779,.092,n%2?pearl:sand,linen)
          }
       }else if(!i){
          panel(-9.184,.028,11.791,.199,1.762,true);
          panel(9.924,-.242,8.896,.192,1.453,true);
          letters(g,-8.871,1.123,.137,'资料核对与等候','CIVIC DESK',2.357)
       }else{
          stacks(-1,-15.241,-1.732,3,false);
          panel(8.4,.979,8.695,.162,1.848,true)
       }
    }else if(id==='design'){
       if(i===6){
          panel(-14.354,-.49,.196,15.142,3.779,true);
          panel(-8.534,5.715,11.827,.182,3.764,true,.38);
          panel(-8.581,-8.528,11.733,.194,3.798,false);
          panel(-3.05,-7.594,.196,2.069,3.57,true);
          B(-8.444,3.894,-1.362,11.873,.297,14.298,0xcebea3,walnut);
          body(-8.444,-1.362,11.887,14.32,3.689,h);
          for(let j=-3;j<=3;j++){
             const x=-8.35+j*1.589;
             B(x,3.721,-1.444,.282,.071,13.681,wall,linen);
             if(j%2)B(x,3.678,-1.444,.071,.021,13.543,glow,emit)
          }
          letters(g,-8.466,2.98,5.827,'海风评审室','DESIGN  /  REVIEW',3.301);
          const items=[];
          for(let u of [-1,1]){
             items.push(['Mic',-8.41+u*2.42,.823,.218,0]);
             B(-8.416+u*2.423,.837,.574,.298,.026,.149,coal,bronze);
             D(-8.394+u*2.423,.854,.578,.019,.008,glow,emit,10)
          }
          lazy1042.push({b,g,stack:items,attached:false})
       }else if(i===5){
          panel(-8.986,2.999,8.153,.168,2.19,true);
          panel(9.169,-2.824,7.634,.147,2.447,true);
          stacks(1,15.478,1.791,2,false)
       }else if(i===2){
          for(let s of S)panel(s*12.14,.206,4.888,.136,2.147,false,.218)
       }else if(i===3){
          panel(-8.071,2.562,8.108,.161,1.403,true);
          stacks(1,15.881,.924,3,false)
       }else if(!i){
          panel(8.76,-.171,10.772,.132,1.974,true);
          panel(-8.862,1.316,10,.18,1.711,true);
       }else if(i===7){
          panel(9.115,2.757,9.204,.18,1.341,true,.298)
       }
    }else if(id==='stage'){
       if(!i){
          // Side walls and screens terminate outside the seated sightlines.
          panel(-9.113,-9.341,12.433,.226,4.439,false);
          panel(-15.556,-5.716,.232,7.396,4.274,false);
          panel(-15.556,5.966,.232,7.818,4.274,true);
          for(let s of S)for(let j=0;j<6;j++){
             const z=s*(2.566+1.149*j);
             B(-15.374,2.098,z,.158,3.247,.84,j%2?0x985441:0x195573,linen);
             B(-15.284,3.403,z,.027,.031,.674,glow,emit)
          }
          letters(g,-15.298,2.406,-6.042,'云帆观众席','AUDITORIUM',2.883,PI/2);
          // Leave the original sound-booth and central stage access.
          body(-15.37,-5.503,.292,6.982,.399,3.741);
          body(-15.37,5.503,.292,6.982,.399,3.741);
          const chairs=[];
          for(let s of S)for(let k=-1;k<2;k++)chairs.push(['Brief',-18.077,.025,s*4.471+k*.935,-PI/2]);
          lazy1042.push({b,g,stack:chairs,attached:false});
          for(let s of S)body(-18.077,s*4.471,.652,2.626,0,.98);
       }else{
          panel(-15.153,-3.448,.19,10.261,3.157,false);
          panel(-15.153,5.736,.19,6.083,3.157,false);
          panel(17.946,-2.74,.173,10.496,2.338,true);
          // Garment rail in the changing bay, clear of the sprung floor.
          for(let s of S)D(19.831,.999,-2.381+s*3.085,.042,1.984,timber,walnut,10);
          L([19.831,1.92,-5.481],[19.831,1.92,.711],.036,0x617582,bronze,9);
          for(let n=-4;n<=4;n++){
             const z=-2.384+.608*n;
             B(19.831,1.12,z,.257,1.172,.449,n%2?sand:wall,linen);
             L([19.831,1.617,z],[19.831,1.968,z],.015,brass,bronze,6)
          }
          body(19.831,-2.381,.366,6.347,0,2.013)
       }
    }else if(id==='sport'){
       const x=17.219;
       for(let s of S){
          panel(s*x,1.694,.203,11.522,i===2?2.891:2.266,i!==0);
          for(let k=-1;k<=1;k++){
             const z=1.707+2.77*k;
             B(s*(x+1.027),.456,z,1.053,.099,2.302,timber,walnut);
             for(let d of S)B(s*(x+1.027),.234,z+d*.896,.802,.451,.102,coal,bronze);
             B(s*(x+.562),.762,z,.15,.598,2.209,linenBlue,linen,.047);
             body(s*(x+1.027),z,1.093,2.331,0,1.087)
          }
       }
    }else if(id==='care'){
       if(i){
          panel(-8.983,3.559,9.248,.16,1.833,true);
          panel(10.754,4.168,7.903,.173,2.133,false)
       }else{
          panel(8.504,1.063,7.69,.211,1.126,true,.317);
          panel(-8.561,.816,7.61,.221,1.171,true,.316)
       }
    }else if(id==='ocean'){
       // Side aisles permit a full-length view of the hull and skeleton.
       const x=17.312-(i===3?.482:0);
       for(let s of S){
          panel(x*s,-5.738,.191,7.311,2.377,i!==3);
          panel(x*s,5.44,.194,6.989,2.376,i!==3);
          const X=x*s+s*1.441;
          for(let j=0;j<3;j++){
             const z=3.641+j*1.981;
             B(X,.36,z,.839,.718,1.927,timber,walnut);
             B(X,.749,z,.879,.129,1.926,linenBlue,linen,.044)
          }
          body(X,5.622,.897,5.941,0,.848)
       }
    }
 }
 const consoles1042=new Map();
 function instrument1042(g,key,x,y,z,w,h,a=0,tilt=0){
    let tex=consoles1042.get(key);
    if(!tex){
       const data=[
        ['潜航操作','潜器采样','观察环形标记','准备下潜'],
        ['鲸类观察','蓝鲸骨骼','脊椎和肋弓','结构导览'],
        ['航海定向','罗盘与舵轮','读出北向','航向练习'],
        ['微观海洋','浮游生物','观察样本','切片导览'],
        ['蓝莓市民服务','事务查询','物品服务','街坊导览'],
        ['海风设计委托','模型与空间','材料与灯具','接待指引'],
        ['天光书吧','手冲咖啡','茶与点心','阅读空间'],
        ['海风设计工作台','平面布置','剖面详图','评审议程'],
        ['微观研究室','样本图鉴','显微观察','海水切片']
       ][key];
       tex=R8.canvasTexture(448,224,(c,W,H)=>{
          const line=(X,Y,U,V,w,col)=>{c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(X,Y);c.lineTo(U,V);c.stroke()};
          const dot=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()};
          const dark='#153545',ink='#182e3b',cream='#f1edd5',pale='#bfe6dc',gold='#e5ad5e';
          c.fillStyle=dark;c.fillRect(0,0,W,H);c.fillStyle='#266476';c.fillRect(0,0,W,53);
          c.font='600 33px "PingFang SC", sans-serif';c.fillStyle=cream;c.fillText(data[0],19,38,377);
          c.font='500 23px "PingFang SC", sans-serif';
          for(let n=1;n<=3;n++){c.fillStyle=n===3?gold:pale;c.fillText(data[n],229,54+51*n,206)}
          if(key===0||key===2){
             for(let j of [68,48,23]){
                c.beginPath();c.arc(111,139,j,0,TAU);c.strokeStyle=pale;c.lineWidth=1.77;c.stroke()
             }
             for(let i=0;i<8;i++){const t=i*PI*.25;line(111+58*sin(t),139+58*cos(t),111+68*sin(t),139+68*cos(t),3,cream)}
             if(!key){for(let i=0;i<4;i++)dot(121+39*sin(i*2.49),138+34*cos(i*2.49),5,gold);line(111,139,77,89,3,pale)}
             else{line(111,139,134,84,8,gold);line(111,139,89,194,8,cream);dot(111,139,8,dark)}
          }else if(key===1){
             for(let j=0;j<15;j++){
                const X=28+j*12,Y=129-21*cos(j*.329);
                dot(X,Y,5,cream);if(j>7)continue;
                c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+14,Y+36,X-8,Y+49);c.strokeStyle=pale;c.lineWidth=3;c.stroke()
             }
          }else if(key===3||key===8){
             dot(118,139,71,'#437f80');for(let j=0;j<11;j++){let x=118+46*sin(2.34*j),y=137+46*cos(1.84*j);
                dot(x,y,8+3*cos(j),j%2?pale:gold);dot(x+2,y,3,ink)}
          }else{
             c.fillStyle=pale;c.fillRect(19,74,181,119);c.strokeStyle=ink;c.lineWidth=4;c.strokeRect(33,89,147,86);
             line(88,90,88,127,5,ink);line(89,139,89,174,5,ink);
             line(91,125,145,125,5,ink);dot(138,153,9,'#b4533c')
          }
       },data[0]);
       consoles1042.set(key,tex)
    }
    return R8.printOn(g,tex,x,y,z,w,h,a,true,tilt)
 }
 function furnish(b,i,y,h){
   const g=group(b.title+' · '+b.floors[i],b.near,0,y,0),m=model(g,false);
   const pools=wash(g,reflection),contacts=wash(g,feet);
   const body=(x,z,w,d,low,hi,a=0)=>{
     b.block(x,z,w,d,y+low,y+hi,'civicFurniture',a);
     if(low<.102&&hi>.12&&w>.19&&d>.19)contacts.plane(x,.033,z,w*1.25+.53,d*1.25+.53,0x121b2a,a)
   };
   const point=(u,v)=>{
     const id=b.id,loc=b.point(u,v,y);
     pools.plane(u,.038,v,5.85,4.85,0xffc781);
     b.locations.push({u,v,loc});
     stations.push({id,i,loc});
     register(...loc,2.19,b.floors[i]+' · '+labels[id][i],()=>use(b,i),.79);
     // Follow the brass studs from the lift. The inlay is flush with the
     // marble and the luminous hook marks the final side of the aisle.
     const s=Math.sign(u);
     for(let j=-5;j<=v;j++){
       m.panel(s*.83,.015,j,.047,.014,.33,brass,bronze)
     }
     m.panel(s*.973,.019,v,.338,.014,.073,glaze,plain);
     for(let j of signs)m.panel(s*1.108,.023,v+j*.073,.194,.01,.05,glaze,plain,0,[0,j*s*.764,0]);
     const n=20;
     for(let j=0;j<n;j++){
       const p=t=>[u+.708*cos(TAU*t/n),.04,v+.708*sin(TAU*t/n)];
       m.pole(p(j),p(j+.93),.022,j%5?brass:frost,j%5?bronze:emit,4)
     }
     // Spotlight and raised lettering above the approach, below the ceiling.
     m.panel(u,h-.055,v,1.82,.092,.757,navy);
     m.panel(u,h-.107,v,1.58,.026,.438,glow,emit);
     const X=s*1.946,Y=3.127;
     m.panel(X,Y,v,1.872,.499,.105,blue,plain);
     for(let side of signs)m.disc(X+side*.71,(Y+h)/2,v,.016,h-Y,ink,plain,5);
     letters(g,X,Y,v+.062,b.floors[i],(i+1)+' F    /    '+(s*b.s>0?'EAST':'WEST'),1.765);
     letters(g,X,Y,v-.062,b.floors[i],(i+1)+' F    /    '+(s*b.s>0?'EAST':'WEST'),1.765,PI);
   };
   const sale=(...args)=>display(b,i,y,m,body,...args);
   const service=(u,v,key,name)=>register(...b.point(u,v,y),1.32,name,()=>Life9.open('service',key),.76);
   const ctx={id:b.id,i,m,g,point,body,sale,service};
   if(['ocean','stage','cook'].includes(b.id))artRooms(ctx);else publicRooms(ctx);
   for(let side of signs){
     for(let x of [-11.5,-4.5,4.5,11.5]){
       pools.plane(x,.034,side*5.712,7.91,13.22,0xdea778);
       pools.plane(x,h-.011,side*5.712,4.63,12.71,0xd09757);
       m.panel(x,h-.054,side*5.712,.186,.067,8.49,ink);
       m.panel(x,h-.092,side*5.712,.113,.028,8.329,glow,emit)
     }
     m.panel(side*1.07,.006,0,.046,.011,14.28,blue);
   }
   if(b.id==='stage'&&!i)stageLight(g);
   chamber1042(b,i,y,h,m,g,body);
   contacts.finish();pools.finish();m.end();b.detail.push({g,h:y+1.56})
 }
 // Free walking stops at the sill. Lift10 owns the moving cabin, the
 // clipped door and validation on both sides of the ride.
 function lift(b){
   const m=b.shell;
   for(let side of signs){
     m.panel(side*2.25,b.top*.5,-9.35,.327,b.top,3.88,blue,stone);
     m.panel(side*1.686,b.top*.5,-7.501,1.449,b.top,.24,navy,stone);
     m.panel(side*2.231,b.top*.5,-7.353,.027,b.top,.11,brass,bronze)
   }
   m.panel(0,b.top*.5,-11.28,4.827,b.top,.25,navy,stone);
   b.block(0,-9.371,4.835,4.13,0,b.top,'civicShaft');

   for(let [i,y] of b.floorsY.entries()){
      const h=(b.floorsY[i+1]??b.top)-y;
      m.panel(0,y+1.26+h/2,-7.501,2.02,h-2.52,.24,navy,stone);

      for(let s of signs){
         m.panel(s*.49,y+1.251,-7.631,.977,2.502,.077,mist,bronze);
         m.panel(s*.039,y+1.25,-7.585,.027,2.5,.032,ink,bronze);
         m.panel(s*1.027,y+1.294,-7.344,.138,2.58,.201,brass,bronze);
         m.panel(s*.978,y+1.255,-7.236,.029,2.51,.03,glow,emit);
         m.panel(s*1.474,y+1.151,-7.341,.223,.464,.132,ink);
         m.panel(s*1.474,y+1.151,-7.265,.075,.105,.026,frost,emit)
      }

      m.panel(0,y+2.577,-7.339,2.139,.111,.198,brass,bronze);
      m.panel(0,y+.018,-7.177,2.102,.029,.47,brass,bronze);
      letters(b.detail[i].g,0,3.1,-7.328,(i+1)+' F　电梯','L I F T　 /　'+b.floors[i],2.385);
      register(...b.point(0,-5.941,y),2.241,b.title+' · 电梯',()=>pickLevel(b,i),.91)
   }
 }
 function pickLevel(b,from){
   Trips.pick(b.title+' · 电梯','现在在 '+(from+1)+' 层，出梯后沿金色地钉前往体验台。',b.floors.map((f,i)=>[
     (i+1)+' F　'+f,(i===from?'本层　':'')+labels[b.id][i],()=>i===from?guide(b):ride(b,from,i),i===from]))
 }
 function ride(b,from,to){
    return Lift10.ride({id:b.poi,title:b.title,levels:b.floorsY.map(y=>y+F),from:from+1,to:to+1,
       x:b.x,z:b.z-5.941*b.s,yaw:b.s>0?PI:0,pitch:-.042,depth:1.492,half:.989,clearance:7.84,slack:1.25,
       onArrive:()=>toast((to+1)+' F　'+b.floors[to]+' · 沿地钉前往体验台。')})
 }
 const labels={
   ocean:['潜器采样','听鲸骨讲解','辨别航向','观察样本'],
   stage:['记忆灯序','排练灯光'],
   sport:['挑战七个岩点','挑选装备','挑选饮品'],
   cook:['挑选鲜食','烘焙试做','挑选茶点'],
   care:['亲子小故事','休养补给'],
   hall:['办理岛民事务','海岛读物','读绘本','查地名','点杯咖啡'],
   design:['看展指南','挑选建筑用地','搭配衣橱','查建筑图册','选购灯饰','查看委托','约同伴会面','制作版画']
 };
 function guide(b){
   Trips.pick(b.title+' · 参观路线','进门直行到海蓝色电梯。各层沿金色地钉找圆环，靠近后按 E 或点互动。',[
     ...b.floors.map((f,i)=>[(i+1)+' F　'+f,labels[b.id][i],()=>toast((i+1)+' F　'+f+' · 出梯后往'+(b.locations[i].u>0?'左':'右')+'侧，在铜圈旁互动。',4)]),
     ['逛附近场馆','潮汐文化里导览图',directory]
   ])
 }
 function directory(){
   Trips.pick('潮汐文化里','两列骑楼之间是东西向步行街。选场馆可在地图上指路或前往。',sites.map(b=>[b.title,(b.s>0?'北廊':'南廊')+'　'+b.floors.length+' 层　·　'+b.floors[0],()=>showMap(b.poi)]))
 }
 // Coordinates for shopfronts are in the floor's own frame, just like
 // the furniture. The south row has been turned 180 degrees in build().
 function display(b,i,y,m,body,id,name,u,v,angle,top,keys,pitch,scale=1,newCase=false,extra=null){
   const [x,level,z]=b.point(u,v,y),a=angle+(b.s<0?PI:0);
   const goods=keys.map((key,j)=>({key,x:(j-(keys.length-1)*.5)*pitch,y:top,z:-.044,scale,tagZ:.366}));
   const store='tidalDesk'+id;
   partial9.shopfront?.register({id:store,name,x,y:level,z,a,goods});
   const browse=()=>{
     const side=(P.x-x)*cos(a)-(P.z-z)*sin(a);
     const chosen=goods.reduce((p,q)=>abs(p.x-side)<=abs(q.x-side)+.0001?p:q);
     partial9.shopfront?.browse(store,chosen.key)
   };
   if(extra)register(...b.point(extra[0],extra[1],y),1.823,name+' · 挑选实物',browse,.78);
   else b.locations[i].shop=browse;
   if(!newCase)return;
   // Fluted sea-blue plinth with a recessed toe kick and a pale stone top.
   const w=keys.length*pitch+.244,d=.978;
   const plank=(k,h,l,W,H,D,tone,mat)=>m.panel(u+cos(angle)*k+sin(angle)*l,h,v-sin(angle)*k+cos(angle)*l,W,H,D,tone,mat,0,[0,angle,0]);
   plank(0,.074,0,w-.268,.148,d-.171,navy,plain);
   plank(0,top/2+.023,0,w-.115,top-.213,d-.114,blue,walnut);
   for(let j=-8;j<=8;j++)plank(j*(w-.236)/16,top*.52,d*.5-.054,.058,top-.322,.064,sky,plain);
   plank(0,.144,0,w-.132,.031,d-.108,glow,emit);
   plank(0,top-.107,0,w-.041,.042,d-.052,brass,bronze);
   plank(0,top-.046,0,w,.092,d,white,tile);
   body(u,v,w,d,0,top,angle)
 }
 function read(title,rows){
   Trips.pick(title,'选一页翻阅。',rows.map(([name,summary,text])=>[name,summary,()=>Trips.pick(name,text,[['再读一页',title,()=>read(title,rows)]])]))
 }
 function bedtime(){
   read('贝芽绘本 · 小鲸的回信',[
     ['一　没有地址的明信片','海浪寄来的信','小鲸收到一张空白的蓝色明信片，背面只有三滴水。它把信举过水面，夕阳在水珠里画了三座金色的小岛。'],
     ['二　有灯的那座岛','藏在树梢的星星','小鲸游过两座小岛，在第三座岛边看见一盏蓝灯。灯里没有灯泡，只有一群举着贝壳的小螃蟹。'],
     ['三　鲸尾邮戳','把浪花寄回去','小鲸把尾巴伸到海面上，轻轻拍了三下。明信片上多了一朵浪花，岸上的孩子们也收到了一阵雨。']
   ])
 }
 function plate(){
   // A small, local print studio. The journal's normal ten-picture limit and
   // fixed picture rules still apply, including when storage is unavailable.
   Trips.menu('海风版画室','<p>选一套油墨，移动太阳与帆船。点画面也能改变太阳的位置。</p><canvas id="cqPrint" width="720" height="405" style="width:100%;border-radius:12px;touch-action:none"></canvas><div class="row"><button id="cqInk">换油墨</button><button id="cqSail">移帆</button><button id="cqSave" class="principal">收入纪念册</button></div>');
   const c=$('cqPrint'),p=c.getContext('2d');
   const palette=[['#f0e8d7','#f2ae66','#87b4c1','#397ba6','#153f61'],['#ffc89d','#ffefbd','#bd7869','#554e72','#1b2d49'],['#193550','#fae8c5','#3c647b','#305063','#172438']];
   let index=0,x=491,y=118,u=226;
   function paint(){
     const [bg,sun,fog,sea,land]=palette[index];
     p.fillStyle=bg;p.fillRect(0,0,720,405);
     const poly=(c,pts)=>{p.beginPath();for(let v of pts)p.lineTo(...v);p.closePath();p.fillStyle=c;p.fill()};
     p.fillStyle=sun;p.beginPath();p.arc(x,y,68,0,TAU);p.fill();
     poly(fog,[[0,181],[127,91],[226,168],[301,125],[409,197],[654,111],[720,141],[720,260],[0,260]]);
     poly(land,[[0,119],[118,146],[312,232],[0,254]]);
     p.fillStyle=sea;p.fillRect(0,218,720,187);
     for(let j=0;j<27;j++){
       p.fillStyle=j%2?fog:land;
       p.fillRect(21+hash(4,j)*564,228+j*5.3,14+hash(j,7)*91,1.7);
       p.fillStyle=sun;p.fillRect(x-hash(j,8)*60,228+j*4.3,79*hash(j,22),1.8)
     }
     poly(bg,[[u,157],[u,274],[u-73,274]]);poly(sun,[[u+5,187],[u+65,274],[u+5,274]]);
     poly(land,[[u-85,280],[u+78,280],[u+61,297],[u-54,297]]);
     p.fillStyle=bg;p.font='bold 17px serif';p.fillText('蓝 莓 岛     /     T I D A L    P R E S S     •     0'+(index+1),38,363);
     p.strokeStyle=bg;p.lineWidth=16;p.strokeRect(8,8,704,389)
   }
   c.onpointerdown=e=>{const r=c.getBoundingClientRect();x=clamp(720*(e.clientX-r.left)/r.width,84,636);y=clamp(405*(e.clientY-r.top)/r.height,84,196);paint()};
   $('cqInk').onclick=()=>{index=(index+1)%palette.length;paint()};
   $('cqSail').onclick=()=>{u=u>490?142:u+96;paint()};
   $('cqSave').onclick=()=>{const img=c.toDataURL('image/jpeg',.92);closeSheet();Trips.keep('蓝莓岛 · 海风版画',img)};paint()
 }
 function baking(step=0){
   const choices=[['牛奶','长棍','食盐'],['椰子油','双莓鲜果','山泉水'],['云岭花茶','椰香面包','回收玻璃']],correct=[0,1,1];
   const hints=['先选一份能打成奶泡的食材。','加一份带果香的红蓝馅料。','最后选一片与岛上蛋糕配方相同的面包。'];
   if(step===3)return Trips.pick('试做成功 · 奶香莓果蛋糕','试做免费。要在工厂正式生产，备好鲜奶、双莓鲜果、椰香面包各一份。也可以在学院购买成品。',[
     ['看成品与食材','在对面甜点橱窗挑选',()=>toast('转身走过中央通道，对面操作台是甜点橱窗。靠近价签挑选。',4)],
     ['查看工厂与用地','岛民建造手册',()=>Life9.open('land')],['再做一次','免费试做',()=>baking()]
   ]);
   Trips.pick('烘焙课堂　'+(step+1)+' / 3',hints[step],choices[step].map((name,i)=>[name,'加入试做盘',()=>i===correct[step]?baking(step+1):Trips.pick('再想想',hints[step],[['重新选食材','试做不扣除背包库存',()=>baking(step)]])]))
 }
 function use(b,i){
   const id=b.id;
   if(!i&&['ocean','stage','sport'].includes(id))return playQuarter(id);
   if(id==='stage')return playQuarter('stage');
   if(b.locations[i].shop)return b.locations[i].shop();
   if(id==='care')return Trips.pick('贝芽亲子中心','坐下来读一则故事，或陪孩子在花园里休息。',[
     ['读绘本','小鲸的回信',bedtime],['亲子花园','免费 · 恢复 15 精力',()=>Life9.pay('nursery')]
   ]);
   if(id==='cook')return baking();
   if(id==='design'){
     if(i===0)return guide(b);
     if(i===1)return Life9.open('land');
     if(i===5)return Life9.open('work');
     if(i===6)return showRoom();
     return plate()
   }
   if(id==='hall')return [
     ()=>Trips.pick('市民服务','在这里办理岛上事务。',[['账户与位置','查看档案，记录当前位置',()=>Life9.open('profile')],['存取岛币','查看流水',()=>Life9.open('money')],['地块与共建','管理蓝图和协作人',()=>Life9.open('land')],['寄明信片','在邮政窗口写一封信',()=>Life9.open('post')]]),
     ()=>read('两岛小旅行',[['借一扇窗','云瀑山上的暮色','等到夕阳贴近山稜，去云瀑山的落日廊看海。带上海岬相机，能从远处看清蓝莓岛的轮廓。'],['顺着水走','月牙湾的白天','从湾内的皮艇船屋出发，划到水色由浅转深的地方，再回到栈桥。站在桥上看，浪尖把走过的水路一点点擦掉了。']]),
     bedtime,()=>Trips.pick('地方志 · 沿路找地名','西面是中央港。北边沿海镜路可去酒店，南边翻过双莓大街便是帆影商街。',[['中央港','访客服务',()=>showMap('visitor')],['海镜大酒店','蓝莓岛度假区',()=>showMap('tide')],['帆影商街','岛民商铺地块',()=>showMap('lotB01')]])
   ][i]();
   if(id==='ocean')return [
     null,()=>read('展签 · 蓝鲸',[['长长的手指','看前鳍内侧','沿着前鳍看过去，肩部以下能找到上臂、前臂和指骨的形状。'],['一座弧形的拱廊','站到展台侧面','视线越过头骨，一对对肋骨朝下弯起。换个角度，能看见它们怎样接在脊柱上。']]),
     ()=>Trips.pick('航海仪器 · 辨向','在这张上北下南的海图上，从市民书院直往中央港，应该向哪边走？',['东','南','西','北'].map((s,j)=>[s,'选择航向',()=>j===2?showMap('visitor'):toast('中央港在图的左侧，再试一次。')])),
     ()=>Trips.pick('珊瑚观察桌','选一条路线回到海洋。',[['操纵采样器','模拟珊瑚监测',()=>playQuarter('ocean')],['到浅海观察','在地图查看珊瑚观察站',()=>showMap('coral')]])
   ][i]()
 }
 // The two colonnades share the spacing of the gaps, not the buildings.
 // Floor level is below every sill and above the existing 1.622 m terrace.
 const Z0=-445.5;
 const promenades=group('两廊 · 灯下步行街',root),planted=landscapeGroup('潮汐文化里 · 椰影');
 function avenue(){
   const p=model(promenades,false),shade=model(promenades,true);
   const pools=wash(promenades,reflection),contacts=wash(promenades,feet);
   const pad=(x,z,w,d,h=walk,c=ice)=>{
     p.panel(x,h-.084,z,w,.168,d,c,tile);
     solid(x,z,w,d,h-.168,h,'slab')
   };
   pad(342,Z0,215.9,84.94,walk,0xdad9d2);
   for(let b of sites)pad(b.x,b.z-b.s*19.988,7.8,3.901,walk-.008,ice);
   for(let x of [282,332,382,438])pad(x,-400.56,4.109,4.99,walk-.008,ice);
   // Double lines appear only outside the continuous wheelchair paths.
   for(let s of signs)for(let d of [2.31,2.455,5.291,9.35,39.84,40.24]){
     p.panel(342,walk+.008,Z0+s*d,215.29,.014,d===5.291?.148:.074,d===2.455?brass:d>=39?ash:glaze,plain)
   }
   const post=(x,z,h)=>{
     contacts.plane(x,walk+.017,z,1.746,1.746,0x172637);
     shade.disc(x,walk+h*.5,z,.176,h,ice,plain,9);
     shade.disc(x,walk+.247,z,.247,.491,navy,plain,9);
     shade.disc(x,walk+.536,z,.212,.089,glow,emit,9);
     for(let t of signs)shade.pole([x,walk+h-.99,z],[x+t*1.419,walk+h-.09,z],.088,ice,plain,5);
     solid(x,z,.47,.47,walk,h+walk,'civicPier')
   };
   for(let s of signs){
     const Z=Z0+s*7.65,Y=walk+3.731;
     for(let j=0;j<25;j++){
       const x=242.9+j*8.05;
       const notch=sites.some(b=>b.s===-s&&abs(x-b.x)<3.77);
       const offset=j%2?0:.17;
       if(!notch){
         shade.panel(x,Y+offset,Z,8.138,.154,4.11,j%3?ice:white,stone);
         solid(x,Z,8.138,4.11,Y+offset-.08,Y+offset+.08,'civicShade');
       }else{
         for(let k of signs)shade.panel(x+k*1.756,Y,Z,3.521,.081,4.13,0x9ccce4,lowE);
         solid(x,Z,7.051,4.13,Y-.04,Y+.04,'civicShade')
       }
       for(let k of signs){
          shade.panel(x,Y-.038,Z+2.024*k,8.077,.453,.15,k===s?blue:navy);
          shade.panel(x,Y-.273,Z+2.024*k,8.077,.032,.133,glow,emit)
       }
       for(let k=-4;k<=4;k++)shade.panel(x+k*.897,Y-.175,Z,.102,.144,4.021,cedar,walnut);
       const px=x-4.03;
       if(sites.every(b=>b.s!==-s||abs(b.x-px)>2.51)){
         post(px,Z-s*1.746,3.633);post(px,Z+s*1.746,3.633)
       }
       if(j%2===0){
         pools.plane(x,walk+.024,Z,11.34,8.52,0xffb267);
         shade.disc(x,Y-.451,Z,.12,.547,navy,plain,6);
         shade.disc(x,Y-.714,Z,.392,.212,glow,emit,12);
         shade.disc(x,Y-.644,Z,.439,.104,glaze,plain,12);
         Skyline9.lamp(x,Y-.747,Z,.59,.44,.89)
       }
     }
     for(let x of [239,282,323,382,438]){
       let z=Z0+s*40.98;
       signpost(x+2.91,z,s,p)
     }
   }
   for(let x of [248,277,299,321,345,368,394,418,439]){
     contacts.plane(x,walk+.018,Z0,13,5.477,0x1d2f38);
     for(let s of signs)pools.plane(x+5*s,walk+.023,Z0,5.6,5.2,0xffc579);
     const v=group('潮汐文化里 · 庭园',promenades),m=model(v,true);
     zones.push({g:v,x,z:Z0,r:x===321||x===394?155:91});
     // Keep a modest planter under the tree at the far LOD, too.
     if(x!==321&&x!==394)round(p,x,walk,Z0,9.316,2.486,.463,1.131,ice,plain,3);
     else round(p,x,walk,Z0,11.38,3.419,.356,1.654,glaze,plain,3);
     if(x===321||x===394){artPool(m,x,Z0,x===321);m.end();continue}
     round(m,x,walk,Z0,9.54,2.562,.496,1.172,white,stone,5);
     round(m,x,walk+.485,Z0,9.116,2.243,.061,.977,ink,plain,4);
     solid(x,Z0,9.48,2.55,walk,walk+.557,'civicBed');
     for(let t of signs){
       seat(m,x,Z0+t*1.485,t,3.813);
       for(let j=-2;j<=2;j++)nursery.fern(x+t*2.891+.586*j,walk+.5,Z0+.51*cos(j*2.1+t),.85+.27*hash(j,x),j+x,abs(j+t)%4)
     }
     palm(x,walk+.53,Z0,8.373+2*hash(x,6));
     for(let t of signs)bollard(m,x+t*4.996,Z0);
     m.end()
   }
   for(let x of [236.4,282.8,330.6,381.6,436.5]){
     for(let k of signs){
       const z=Z0+k*22.9;
       if(sites.some(b=>abs(x-b.x)<b.w*.5+3.402&&abs(z-b.z)<17.51))continue;
       const v=group('侧巷 · 园座',promenades),m=model(v,true);
       zones.push({g:v,x,z,r:81});
       round(p,x,walk,z,3.036,7.012,.481,1.309,ice,plain,3);
       round(m,x,walk,z,3.112,7.146,.514,1.342,ice,stone,4);
       round(m,x,walk+.502,z,2.774,6.787,.069,1.114,ink,plain,4);
       solid(x,z,3.112,7.146,walk,walk+.601,'civicBed');
       palm(x,walk+.56,z,7.36);
       for(let j=-2;j<=2;j++)nursery.fern(x+.514*sin(2*j),walk+.559,z+j*1.221,1.085,j,j+2===4?3:j+2);
       m.end()
     }
   }
   for(let [x,z] of [[241,-445.5],[373.92,-445.5],[427.9,-445.5]])signpost(x,z,1,p);
   contacts.finish();pools.finish();p.end();shade.end();planted.finish();nursery.finish()
 }
 function signpost(x,z,s,m){
   round(m,x,walk,z,2.36,.412,2.624,.177,navy,plain,3);
   m.panel(x,walk+2.523,z,2.416,.042,.453,glow,emit);
   solid(x,z,2.38,.43,walk,walk+2.627,'civicWay');
   const g=group('街区索引',promenades);
   zones.push({g,x,z,r:54});
   for(let side of signs){
     const a=side===1?0:PI;
     letters(g,x,walk+2.08,z+.213*side,'潮汐文化里','T I D A L    /    Q U A R T E R',2.07,a);
     for(let [i,name] of ['北　海洋馆　剧场　运动馆','南　亲子　书院　烹饪　设计'].entries()){
       letters(g,x,walk+1.466-i*.48,z+.214*side,name,i?'S O U T H':'N O R T H',2.016,a)
     }
   }
   register(x,walk,z+1.153*s,1.693,'潮汐文化里 · 街区导览',directory,.37)
 }
 function seat(m,x,z,s,w){
   for(let i of signs){
     m.panel(x+i*(w*.5-.321),walk+.234,z,.131,.456,.524,ink)
   }
   for(let j=-2;j<=2;j++)m.panel(x,walk+.463,z+.126*j,w,.071,.109,cedar,walnut);
   for(let j=0;j<3;j++)m.panel(x,walk+.652+j*.142,z-.273*s,w,.121,.083,cedar,walnut);
   for(let t of signs)m.panel(x+t*1.47,walk+.66,z-.251*s,.098,.579,.11,ink);
   solid(x,z,w,.651,walk,walk+1.046,'civicSeat');
   const a=s>0?PI:0;
   register(x,walk,z+s*1.07,1.386,'廊下小坐 · 看街景',()=>{
     const origin={...P};
     Trips.begin({title:'廊下小坐',kind:'civicSeat',exit:origin,buttons:[['KeyE','起身',()=>Trips.leave(true)]],
       enter(){Trips.status('潮汐文化里','拖动视角看街景');P.x=x;P.z=z+.068*s;P.y=walk+.485;P.yaw=a},
       lens(){Trips.camera(x,walk+1.327,z+.144*s,a+this.pan,this.tilt-.052,64)}
     })
   },.24)
 }
 function bollard(m,x,z){
   m.disc(x,walk+.398,z,.092,.79,ink,plain,8);
   m.disc(x,walk+.843,z,.093,.113,glow,emit,8);
   m.disc(x,walk+.925,z,.111,.042,navy,plain,8);
   solid(x,z,.218,.218,walk,walk+.952,'post')
 }
 function palm(x,y,z,h){
   const k=Math.floor(hash(x,z)*3),mat=new T.Matrix4().makeRotationY(hash(x,34)*TAU).scale(new V(h,h,h)).setPosition(x,y-.065*h,z);
   planted.add(pinnate[k],archipelagoPlants.solidLeaf,mat,0xe2edc5,0,26,true);
   planted.add(palms[k],leaf,mat,0xe2edc5,26,264,true);
   const t=palms[k].userData.trunk;
   let a=new V(x,y,z);
   for(let j=1;j<=5;j++){
     const f=j/5,v=new V(t.lean*f*f,t.h*f,t.sw*sin(f*PI)).applyMatrix4(mat);
     solid((a.x+v.x)*.5,(a.z+v.z)*.5,.38+abs(a.x-v.x),.38+abs(a.z-v.z),a.y-.085,v.y+.06,'trunk');a=v
   }
   canopyAt(a.x,a.z,h*.387,a.y-.222*h,a.y+.283*h)
 }
 function artPool(m,x,z,big){
   const H=walk+.383;
   round(m,x,walk,z,11.53,3.514,.37,1.719,white,stone,7);
   round(m,x,H,z,11.126,3.132,.044,1.526,glaze,bronze,7);
   solid(x,z,11.53,3.534,walk,H+.057,'civicFountain');
   for(let k=-2;k<=2;k++){
      const r=big?1.563-.193*abs(k):1.077-.146*abs(k),u=x+1.756*k;
      m.disc(u,H+.241,z,.181,.481,brass,bronze,8);
      m.hoop(u,H+.47+r,z,r,.101,k%2?blue:ice,bronze,'z',23);
      m.hoop(u,H+.47+r,z,r-.099,.023,k%2?glow:frost,emit,'z',23);
      solid(u,z,r*2+.2,.398,H,H+.57+2*r,'civicArt')
   }
   for(let s of signs)for(let i=-4;i<=4;i++){
     const u=x+i*1.013;
     m.pipe([[u,H,z+s*1.207],[u,H+.542+.13*sin(i),z+.737*s],[u,H,z+.25*s]],.023,0x9ce5f3,lowE,4,7);
     m.disc(u,H+.046,z+1.209*s,.121,.044,frost,emit,8)
   }
 }
 // Crowd10 owns schedules, collision-aware steering and pooled actors.
 // Adding paths at the end preserves all pre-existing schedules and IDs.
 function populate(lane,stories){
   const comments=[
     '到深蓝馆的潜器旁试试操舵。停在金环里才算取到样本。',
     '云帆剧场今晚有排演，你也可以去台前给那四盏灯编舞。',
     '我在海崖馆练抱石。等游标进了金色区域再抓下一块岩点。',
     '亲子馆的绘本角有一册《小鲸的回信》，只有三页。',
     '我在书院楼上的档案馆找到了老地图。楼下也能查岛民账户。',
     '烹饪学院二楼让你动手挑食材，能试着配出奶香莓果蛋糕。',
     '设计中心的天际画室能做一张自己的版画，还能带回家。'
   ];
   sites.forEach((b,k)=>{
      stories[b.poi]=comments[k];
      for(let [i,y] of b.floorsY.entries()){
        // Leave the centre of both doorways, the call panel and the floor
        // marker free for a player and a companion passing side by side.
        const u=b.locations[i].u>0?-.857:.857;
        lane(b.poi,b.x+u*b.s,b.z-2.92*b.s,b.x+u*b.s,b.z+10.82*b.s,{h:F+y,night:k===1,kind:'参观'})
      }
   });
   for(let i=0;i<11;i++){
      const x=239+i*18.27,d=16.62;
      for(let [j,z] of [-453.19,-449.16,-442.11,-437.76].entries()){
        const b=sites[(i+j*2)%sites.length];
        if((i+j)%3===2)continue;
        lane(b.poi,x,z,x+d,z,{h:walk,night:j===1||b.id==='stage'})
      }
   }
   for(let z of [-487.42,-403.56])for(let j=0;j<7;j++){
      const x=242+28*j;
      lane(sites[j].poi,x,z,x+23,z,{h:walk})
   }
 }
 function planView(rect){
   rect(342,-445.5,215.85,84.91,'#eae1cb');
   for(let s of signs)rect(339.4,Z0+s*7.65,201.03,4.31,'#d0c1a1');
   for(let b of sites){
      rect(b.x,b.z,b.w+1.27,29.2,'#264e6b');
      rect(b.x,b.z,b.w-1.67,26.87,'#75a7b6');
      rect(b.x,b.z,b.w*.7,17.46,'#afcdd3');
      rect(b.x,b.z+14*b.s,4.31,3.13,'#eae1cb')
   }
 }

// Gallery furnishings in metres, relative to each finished floor. Only the
// room's geometry batch owns the exhibits. All obstacles use the same plan.
function artRooms(c){
 const {m,g,id,i,body}=c;
 const {pearl,sea,brass,bronze,walnut,tile,linen,plain,lowE,round,spin}=Finish10;
 const {panel:B,pole:L,face:Q,disc:D,pipe:Tub}=m;
 const led=R8.luminous,blue=0x124469,night=0x152c43,azure=0x3588a7,fog=0xb7d7de,oak=0xbd8453,wood=0x724630,
       sand=0xe1ca9f,copper=0xc96745,aqua=0x91eff7,honey=0xffda95,ink=0x202d34,S=[-1,1],tau=Math.PI*2;
 const ring=(x,y,z,r,t,col,mat,axis='y',n=18)=>m.hoop(x,y,z,r,t,col,mat,axis,n);
 const cap=(x,y,z,w,d,h,r,col,mat=plain,n=2)=>round(m,x,y,z,w,d,h,r,col,mat,n);
 const foot=(x,z,w,d,h,col,mat=plain,r=.1)=>{
   cap(x,0,z,w-.13,d-.13,.082,r,ink);
   cap(x,.08,z,w,d,h-.08,r,col,mat);
   body(x,z,w,d,0,h)
 };
 const sign=(x,y,z,s,en,w,a=0)=>R8.plaque(g,x,y,z,s,en,w,a,{bg:'#153c57',rim:'#bae6eb',ink:'#fff3d5'});
 function pendant(x,z,ceil,h,r,col=blue){
   D(x,(ceil+h)/2,z,.024,ceil-h,ink,plain,6);
   spin(m,x,h,z,[[.01,.39],[r*.23,.38],[r*.28,.28],[r,.063],[r,.013]],col,bronze,12);
   D(x,h,z,r*.98,.023,honey,led,12);
   if(h<3.36)body(x,z,r*1.97,r*1.97,h-.012,h+.39)
 }
 // Low-poly solids of revolution along the z axis, with varying centres.
 function hull(x,z,profile,col,mat=plain,n=12){
   let last;
   for(const [v,y,a,b] of profile){
     const line=[];
     for(let j=0;j<=n;j++){
       const t=j*tau/n;line.push([x+a*Math.cos(t),y+b*Math.sin(t),z+v]);
       if(j&&last)Q(last[j-1],last[j],line[j],line[j-1],col,mat)
     }
     last=line
   }
 }
 function lounge(x,z,w){
   foot(x,z,w,1.04,.38,wood,walnut);
   cap(x,.38,z,w+.01,1.045,.15,.13,0x779ba6,linen);
   B(x,.814,z-.425,w, .67,.19,sea,linen);
   body(x,z,w,1.05,.38,.53);body(x,z-.425,w,.19,.53,1.15)
 }
 function consoleDesk(x,z,title,en){
   foot(x,z,1.61,1.43,.92,night);
   cap(x,.91,z,1.73,1.52,.064,.1,brass,bronze);
   B(x+.45,1.175,z,.185,.51,1.16,ink,plain,0,[0,0,-.29]);
   instrument1042(g,i,x+.353,1.204,z,1.091,.424,-PI/2,-.29);
   for(let j=0;j<6;j++)D(x-.31,1.003,z-.384+j*.15,.05,.06,j%3?aqua:copper,led,8);
   B(x-.81,.542,z,.05,.42,1.42,sea);sign(x-.841,.542,z,title,en,1.396,-tau/4);
   body(x+.45,z,.31,1.16,.96,1.435)
 }
 if(id==='ocean'){
   c.point(4,5.8);
   const ceil=i===0?7.5:4.5;
   // Twin exhibition rafts and a backlit interpretation rail.
   for(let s of S){
     const x=s*9.48;
     cap(x,.008,0,12.05,20.8,.012,.81,0x486775,linen,6);
     cap(x,.021,0,11.92,20.67,.011,.76,0x264c61,linen,6);
     for(let j=0;j<17;j++)B(s*3.91,.038,j-8,j%4?.3:.75,.008,.038,j%4?fog:honey,led);
     for(let k of S){
       const u=x+3.83*k;
       B(u,ceil-.186,0,.19,.36,19.48,night);
       B(u,ceil-.378,0,.107,.032,19.3,aqua,led)
     }
   }
   const label=[['深潜试航','DIVE   /   01'],['蓝鲸骨架','B. MUSCULUS'],['海上定向','TRUE NORTH'],['浮游生物','MICROSCOPY']][i];
   consoleDesk(5.83,5.8,...label);
   if(i===0){
     // Manned research sub: frame, ballast runners, hydraulic claws, five
     // viewing ports and guarded thrusters. The black seals are separate.
     const x=10.66;
     foot(x,-.7,7.86,13.68,.36,night,tile,1.85);
     cap(x,.359,-.7,7.78,13.6,.043,1.8,aqua,led);
     cap(x,.402,-.7,7.62,13.42,.086,1.8,sea);
     hull(x,0,[[-6.6,2.69,0,0],[-5,2.68,1.65,1.4],[-3,2.71,2.02,1.69],[1,2.71,2.04,1.73],[2.5,2.71,1.8,1.58],[3.38,2.73,1.1,1.1],[3.41,2.73,0,0]],pearl,plain,24);
     hull(x,0,[[-4.38,2.7,1.81,1.52],[-3,2.71,2.04,1.71],[-2.3,2.71,2.05,1.722]],0xe9a337,plain,24);
     ring(x,2.73,3.36,1.06,.147,ink,bronze,'z',24);
     hull(x,0,[[3.34,2.73,1,1],[3.96,2.73,.78,.78],[4.26,2.73,.3,.3],[4.3,2.73,0,0]],blue,bronze,20);
     for(let s of S){
       const a=x+1.48*s;
       L([a,.676,-5.22],[a,.676,3.62],.188,azure,bronze);
       for(let k of [-3.65,1.99])L([a,.67,k],[x+s,1.92,k],.119,ink);
       for(let k of [-1.34,.43]){
         L([x+s*1.88,2.72,k],[x+s*2.13,2.72,k],.422,blue,bronze);
         ring(x+s*2.12,2.72,k,.43,.082,ink,plain,'x',12)
       }
       const t=x+2.39*s;
       L([t,2.52,-5.6],[t,2.52,-2.66],.668,azure);
       L([t,2.52,-2.65],[t,2.52,-2.61],.55,night);
       for(let j=0;j<3;j++)B(t,2.52,-2.56,1.06,.094,.061,brass,bronze,0,[0,0,j*tau/6]);
       L([t,2.52,-3.33],[x,2.52,-3.33],.183,ink);
       const p=[a,1.75,2.44],q=[x+s*2.33,1.23,3.55],r=[a,1.62,4.96];
       L(p,q,.148,copper);L(q,r,.096,brass,bronze);L([q[0],1.04,q[2]],[q[0],1.42,q[2]],.201,ink);
       for(let k of S)L(r,[a+.251*k,1.65,5.42],.066,ink);
       L([a,3.4,2.47],[a,3.4,3.09],.28,ink);L([a,3.4,3.09],[a,3.4,3.13],.239,honey,led)
     }
     body(x,-.74,4.16,10.12,.36,4.46);
     for(let s of S){
       body(x+2.46*s,-4.13,1.27,2.97,1.84,3.18);
       body(x+1.91*s,3.89,1.09,3.02,1.04,1.92)
     }
     D(x,4.46,-.18,.86,.58,blue);D(x,4.79,-.18,.94,.121,brass,bronze);
     D(x,5.36,-.18,.105,1.07,ink,plain,8);B(x,5.94,-.18,.29,.26,.67,azure);
     sign(x,2.27,7.39,'深蓝一号  ·  载人潜水器','ABYSS   /   DEEP SEA VEHICLE',4.84);
     B(x,2.27,7.31,5.08,1.4,.137,brass,bronze);B(x,1.02,7.23,.21,1.91,.21,night);body(x,7.26,5.08,.26,0,3);
     // Suspended rays above an illuminated bathymetric relief.
     foot(-9.57,-1,9.51,12.25,.74,blue,tile,.62);
     const bed=(a,b)=>[-13.93+a*.63,.747+1.54*R8.noise(a*.34,b*.25)*Math.min(1,a*.6,b*.6,(14-a)*.6,(18-b)*.6),-6.5+b*.61];
     for(let a=0;a<14;a++)for(let b=0;b<18;b++){
       const p=bed(a,b);Q(p,bed(a,b+1),bed(a+1,b+1),bed(a+1,b),p[1]>1.76?fog:p[1]>1.48?azure:sea)
     }
     body(-9.57,-1,9.51,12.25,.74,2.33);
     for(let j=0;j<7;j++){
       let a=-12.98+j%3*3.25,b=-5.17+j*1.79,h=4.14+Math.sin(j*1.8)*.82;
       L([a,h,b],[a,ceil,b],.009,ink,plain,4);
       for(let s of S)Q([a,h+.22,b+.84],[a+s*.48,h+.18,b+.61],[a+s*1.63,h+.38*Math.sin(j),b-.43],[a,h,b-.79],j%3?0x5692ae:0x82d3ca);
       L([a,h,b-.55],[a+.32,h+.21,b-2.5],.033,night,plain,5)
     }
     lounge(-9.53,7.49,7.4)
   }
   if(i===1){
     // Vertebrae, bilateral ribs, pectoral digits, mandibles and flukes.
     // Spine arches away from the dorsal surface and rises towards the tail.
     const x=10,bone=0xede0bf,head=4;
     foot(x,0,5.82,19.37,.242,blue,tile,.87);
     for(let s of S)B(x+s*2.76,.255,0,.072,.024,17.5,aqua,led);
     const spine=v=>2.87+.36*Math.sin(v*.43)+.21*Math.sin(v*.79);
     for(let j=0;j<37;j++){
       const z=head-j*.338,y=spine(z),r=.208-j*.00391;
       L([x,y,z],[x,spine(z-.302),z-.302],r,bone,plain,5);
       for(let s of S)L([x,y,z],[x+s*r*2.78,y-.048,z+.11],r*.32,bone,plain,4);
       L([x,y,z],[x,y+r*3.1,z-.19],r*.4,bone,plain,4);
       if(j%9===2)L([x,y,z],[x,ceil,z],.015,brass,bronze,5);
       if(j<15)for(let s of S){
         const a=s*(1.39+.4*Math.sin(j*.287)-j*.029),d=1.59+.38*Math.sin(j*.22)-j*.026;
         Tub([[x+s*.28,y,z],[x+a*.74,y-.25,z-.07],[x+a,y-.87,z-.22],[x+a*.89,y-d*.82,z-.48],[x+a*.46,y-d,z-.84]],.056-j*.0011,bone,plain,4,7)
       }
     }
     for(let s of S){
       Tub([[x+s*.18,2.92,3.72],[x+s*1.34,2.71,4.39],[x+s*1.28,2.55,5.55],[x+s*.64,2.34,7.48],[x,2.22,8.71]],.148,bone,plain,8,12);
       Tub([[x+s*1.31,2.61,4.41],[x+s*1.43,1.94,5.46],[x+s*1.23,1.73,6.51],[x+s*.12,1.94,8.76]],.105,bone,plain,7,12);
       for(let j=0;j<6;j++)L([x,3.11-j*.132,4+j*.678],[x+s*(1.28-j*.157),2.67-j*.07,4.51+j*.678],.091,bone,plain,6);
       L([x+s*1.64,2.1,2.8],[x+s*2.41,1.39,1.74],.159,bone);
       for(let j=0;j<4;j++)Tub([[x+s*2.39,1.39,1.74],[x+s*(2.55+j*.125),1.05,1.1],[x+s*(2.88+j*.19),.68,-.59+j*.22]],.044,bone,plain,5,5);
       Q([x,2.65,-7.85],[x+s*2.65,3.12,-8.4],[x+s*1.43,2.84,-8.72],[x,2.6,-8.99],sea)
     }
     body(x,2.09,3.37,6.01,1.13,3.97);
     body(x,6.84,2.59,4.03,1.62,3.13);
     body(x,-4.37,1.03,7.47,2.17,3.23);
     for(let s of S)body(x+2.52*s,1.15,.81,3.91,.61,2.18,-s*.41);
     L([x,3.19,3.69],[x,2.22,8.7],.184,bone);
     // Specimen pedestals with a series of bisected, ridged nautiluses.
     for(let j=0;j<3;j++){
       const z=-6+j*5.1,a=-10.5,r=1+j*.17;
       foot(a,z,4.01,3.84,.71,night,tile,.6);
       const pts=[];
       for(let k=0;k<=36;k++){
         const t=k*tau/16,u=.06+r*k/36;
         pts.push([a+Math.cos(t)*u,2.21+Math.sin(t)*u,z]);
         if(k>20)L([a+Math.cos(t)*u*.562,2.21+Math.sin(t)*u*.562,z],[a+Math.cos(t)*u,2.21+Math.sin(t)*u,z],.051,copper,plain,4)
       }
       Tub(pts,.13,bone,plain,5,37);
       D(a,1.42,z,.065,1.43,brass,bronze,8);body(a,z,3.26,.32,.69,3.71);
       pendant(a,z,ceil,3.88,.48)
     }
     for(let s of S)lounge(-9.26+s*3.12,8.61,4.89);
     B(-10.5,2.59,-9.24,6.34,1.64,.14,sea);
     sign(-10.5,2.59,-9.156,'蓝鲸与海洋生灵','CETACEANS    /    LIFE IN THE SEA',6.16);
     for(let s of S)B(-10.5+s*2.63,.91,-9.24,.09,1.82,.09,brass,bronze);
     body(-10.5,-9.24,6.34,.14,0,3.41)
   }
   if(i===2){
     // Armillary sphere and a brass sighting circle, mounted at deck height.
     const x=9.89;
     for(let [z,r] of [[-4.32,1.68],[4.66,1.32]]){
       foot(x,z,5.21,5.43,.447,wood,walnut,.86);
       D(x,.521,z,2.35,.167,brass,bronze,32);
       D(x,.619,z,2.192,.039,night,plain,32);
       for(let k=0;k<32;k++){
         const t=k*tau/32;
         B(x+Math.sin(t)*2.026,.65,z+Math.cos(t)*2.026,.035,.018,k%4?.182:.474,k%4?pearl:honey,led,0,[0,t,0])
       }
       D(x,1.49,z,.096,1.73,brass,bronze);
       ring(x,2.31,z,r,.073,brass,bronze,'x',30);
       ring(x,2.31,z,r*.92,.056,honey,led,'z',30);
       ring(x,2.31,z,r*.85,.079,brass,bronze,'y',30);
       const pts=[];
       for(let j=0;j<=24;j++){
         const t=j*tau/24;
         pts.push([x+Math.cos(t)*r,.6*r*Math.sin(t)+2.31,z+.8*r*Math.sin(t)])
       }
       Tub(pts,.052,pearl,plain,5,24);
       m.bulb(x,2.31,z,.412,.412,.412,z<0?azure:copper,bronze);
       body(x,z,3.47,3.47,.44,4)
     }
     // Clinker-built model on timbers, raked masts and billowing cloth.
     const a=-9.78;
     foot(a,0,5.16,14.56,.38,sea,tile,.86);
     for(let k of [-3,3])B(a,.61,k,2.31,.43,.31,brass,bronze);
     hull(a,0,[[-5,.99,.72,.26],[-2,1.13,1.49,.534],[2,1.13,1.38,.49],[5.85,1.68,.021,.021]],oak,walnut,10);
     for(let s of S)Tub([[a+s*.8,1.34,-5],[a+s*1.53,1.43,-1],[a+s*1.32,1.39,2],[a,1.72,5.86]],.061,pearl,plain,6,12);
     for(let [z,h] of [[-3.94,3.46],[-1.51,4.04],[1.81,3.73]]){
       D(a,(h+1)/2,z,.057,h-1,wood,walnut,8);
       let prev;
       for(let j=0;j<=8;j++){
         const t=j/8,b=[a+.46*Math.sin(t*tau/2),1.77,z+t*2.52],u=[a+.078*Math.sin(t*tau/2),h-.12-(h-2.04)*t,z+t*2.52];
         if(j)Q(prev[0],b,u,prev[1],j===2?azure:pearl,linen);
         prev=[b,u]
       }
       L([a,h,z],[a,1.81,z+3.67],.018,sand,plain,4);
       L([a,1.74,z],[a,1.74,z+2.55],.043,oak,walnut,6)
     }
     body(a,0,3.15,11.8,.38,4.12);
     lounge(-9.54,8.57,6)
   }
   if(i===3){
     // Work benches: reagent shelves, articulated optics and display screens.
     for(let z of [-6,.46,7]){
       const x=-8.42;
       foot(x,z,7.45,2.15,.81,sea,tile);
       B(x,.87,z,7.61,.122,2.28,pearl,tile);
       for(let s of S){
         B(x+3.29*s,1.45,z-.63,.104,1.14,.11,ink);
         const a=x+1.99*s;
         B(a,.98,z+.352,.48,.089,.57,ink);
         Tub([[a,.99,z+.236],[a,1.42,z+.137],[a,1.54,z+.369]],.056,fog,plain,6,6);
         L([a,1.31,z+.34],[a,1.74,z+.58],.081,ink);
         B(a,1.16,z+.41,.41,.04,.32,blue)
       }
       B(x,1.96,z-.63,6.84,.087,.6,ink);B(x,1.899,z-.44,6.74,.023,.059,aqua,led);
       for(let j=0;j<13;j++){
         const p=x-2.91+j*.48,h=.17+.236*R8.hash(j,z);
         D(p,2+h/2,z-.61,.103,h,[copper,azure,pearl][j%3],plain,7);
         D(p,2.046+h,z-.61,.07,.096,night,plain,7)
       }
       B(x,1.44,z+.275,1.17,.74,.125,ink);
       instrument1042(g,8,x,1.444,z+.345,1.093,.655);
       B(x,1.022,z+.21,.13,.25,.14,ink);
       body(x,z,7.45,2.15,.81,2.51);
       pendant(x,z,ceil,3.2,.674)
     }
     for(let j=0;j<3;j++){
       const z=j*6.4-6.4,x=10.65;
       D(x,.38,z,2.38,.76,night,tile,28);
       D(x,.78,z,2.31,.061,aqua,led,28);
       D(x,2.06,z,2.28,2.5,azure,lowE,28);
       D(x,3.37,z,2.36,.16,sea,plain,28);
       D(x,3.49,z,2.21,.09,fog,led,28);
       for(let k=0;k<8;k++){
         const t=k*tau/8,u=x+1.43*Math.sin(t),v=z+1.43*Math.cos(t),h=.26+R8.hash(j,k)*1.31;
         Tub([[u,.82,v],[u+.24,1+h*.39,v+.24],[u-.21,1+h,v]],.076,j%2?0x57a081:0xdc9467,plain,4,6)
       }
       for(let k=0;k<6;k++){
         const t=k*tau/6,u=x+Math.cos(t)*1.19,v=z+Math.sin(t)*1.17,y=1.51+R8.hash(j,k)*1.21;
         hull(u,v,[[-.42,y,0,0],[0,y,.112,.17],[.39,y,0,0]],k%3?honey:pearl,plain,6);
         Q([u,y-.17,v-.55],[u,y+.17,v-.55],[u,y+.04,v-.28],[u,y-.04,v-.28],copper)
       }
       for(let k=-3;k<=3;k++){
         const d=k*.68;body(x,z+d,2*Math.sqrt(2.38**2-d*d),.68,0,3.55)
       }
     }
   }
 }
 if(id==='stage'){
   const theatre=i===0,ceil=theatre?7.5:4.5;
   c.point(...(theatre?[3,0]:[-4,1]));
   // Piano faces the aisle. Flat polygons define the lid, bent rim,
   // sounding board and the keyboard rather than a rectangular case.
   function piano(x,z){
     let rim=[[0,-.89],[0,.89],[-.94,.89],[-1.14,.82],[-1.33,.61],[-1.49,.33],[-1.82,.15],[-2.54,.04],[-2.73,-.08],[-2.82,-.38],[-2.78,-.62],[-2.62,-.81],[-2.43,-.89]];
     const p=(a,h,l=0)=>[x+a[0],h+l*(a[1]+.9),z+a[1]];
     for(let k=0;k<rim.length;k++){
       let a=rim[k],b=rim[(k+1)%rim.length];
       Q(p(a,.648),p(b,.648),p(b,.993),p(a,.993),ink,bronze);
       Q(p(a,.982),p(b,.982),p([-.94,-.41],.982),p([-.94,-.41],.982),oak,walnut);
       Q(p(a,1.003,.41),p(b,1.003,.41),p([-.94,-.41],1.003,.41),p([-.94,-.41],1.003,.41),night,bronze);
       L(p(a,1.003,.41),p(b,1.003,.41),.018,brass,bronze,5)
     }
     L(p([-.71,.74],.98),p([-.71,.74],1.003,.41),.022,brass,bronze,6);
     for(let [a,b] of [[-.12,.71],[-.12,-.71],[-2.4,-.38]]){
       D(x+a,.36,z+b,.078,.679,ink,bronze,8);D(x+a,.043,z+b,.089,.079,brass,bronze,8)
     }
     B(x+.139,.704,z,.325,.097,1.775,ink,bronze);
     for(let j=0;j<42;j++){
       const v=z-.783+.0382*j;
       B(x+.14,.774,v,.268,.046,.036,pearl);
       if(j%7!==2&&j%7!==6&&j!==41)B(x+.084,.815,v+.018,.155,.039,.022,ink)
     }
     body(x-1.19,z,3.039,1.77,0,1.74);
     foot(x+1.04,z,.56,1.19,.48,ink,linen)
   }
   if(theatre){
     // Level stage: no step or invisible barrier at the proscenium.
     cap(9.62,.006,0,10.92,17.74,.015,1.14,brass,bronze,5);
     cap(9.62,.021,0,10.61,17.45,.012,1.11,oak,walnut,5);
     B(14.93,3.41,0,.28,6.82,18.64,night,linen);
     body(14.93,0,.28,18.64,0,6.82);
     // Acoustic shell: staggered fluted maple fins form a wave silhouette.
     for(let j=-22;j<=22;j++){
       const z=j*.397,h=4.7+1.077*Math.sin(j*.267)+.59*Math.cos(j*.52),a=14.32+.245*Math.cos(j*.26);
       B(a,h/2,z,.262,h,.29,j%4?sea:azure,linen);
       B(a-.163,h-.014,z,.141,.093,.302,j%3?fog:honey,led);
       B(a-.151,h/2,z-.089,.055,h,.04,brass,bronze)
     }
     body(14.34,0,.89,17.94,0,6.54);
     // Sails in a line of light on a suspended gold horizon.
     L([13.81,1.31,-6],[13.81,1.31,6],.044,honey,led,7);
     L([13.59,.03,0],[13.59,6.57,0],.063,brass,bronze,7);
     B(13.61,.67,0,.312,1.293,12.17,night,linen);
     body(13.69,0,.48,12.17,0,1.46);
     body(13.19,0,1.17,9.57,1.618,6.55);
     for(let s of S){
       let last;
       for(let j=0;j<=13;j++){
         const t=j/13,v=s*(.14+t*4.65),a=13.49-.91*Math.sin(t*tau/2);
         const lower=[a,1.63+.79*t*t,v],upper=[a,2.42+(s>0?3.93:2.64)*(1-t),v];
         if(j)Q(last[0],last[1],upper,lower,s<0?fog:pearl,linen);
         last=[lower,upper]
       }
       for(let j=0;j<11;j++){
         const x=5+j*.8,z=s*(8.04+.303*Math.sin(j*1.78));
         D(x,3.29,z,.528,6.57,j%2?blue:0x18375f,linen,8);
         D(x,1.52,z,.539,.103,brass,bronze,10)
       }
       body(9,s*8.07,9.16,1.51,0,6.68);
       B(4.73,3.48,s*9.15,.79,6.96,.83,wood,walnut);
       B(4.299,3.48,s*8.862,.09,6.9,.076,honey,led);
       body(4.73,s*9.15,.84,.89,0,7);
       for(let j=0;j<9;j++)D(4.71,.078,s*(.66+j*.791),.102,.068,honey,led,8)
     }
     B(4.73,6.76,0,.92,.892,19.26,night,linen);
     B(4.242,6.409,0,.111,.107,19.24,brass,bronze);
     sign(4.239,6.84,0,'云 帆 剧 场','C L O U D   S A I L   /   T H E A T R E',3.04,-tau/4);
     for(let x of [5.68,9.91]){
       B(x,6.97,0,.12,.18,15.97,night);
       for(let s of S)B(x,7.22,s*6.95,.06,.56,.06,ink);
       for(let j=0;j<4;j++){
         const z=4.83-j*3.22,tint=[0x70d2fa,0xffb396,0xa699ff,0x6cdebf][j];
         L([x,6.96,z],[x+.23,6.47,z],.164,ink,plain,9);
         L([x+.23,6.47,z],[x+.249,6.43,z],.141,tint,led,9);
         if(x>9){
           const arc=[];
           for(let k=0;k<=16;k++)arc.push([9+1.051*Math.cos(k*tau/16),.043,z+1.051*Math.sin(k*tau/16)]);
           Tub(arc,.013,tint,led,4,16)
         }
       }
     }
     // Raked seat backs, armrests and under-seat light strips. The centre
     // aisle runs continuously from the sound booth to the stage mark.
     cap(-8.65,.004,0,14.24,19.3,.013,.47,night,linen);
     for(let s of S){
       B(-8.67,.024,s*1.23,13.83,.013,.062,brass,bronze);
       for(let j=0;j<6;j++){
         const x=-3.78-j*1.79;
         B(x-.13,.108,s*5.05,.63,.188,6.86,ink);
         B(x+.199,.111,s*5.05,.041,.055,6.81,honey,led);
         for(let k=0;k<7;k++){
           const z=s*(2.15+.965*k),col=(k+j)%3?0x38607c:0x255275;
           B(x,.314,z,.28,.29,.32,ink);
           B(x,.491,z,.731,.19,.873,col,linen);
           B(x-.362,.785,z,.169,.821,.862,col,linen,0,[0,0,.127]);
           for(let t of S)B(x,.677,z+t*.425,.665,.097,.08,oak,walnut)
         }
         body(x-.047,s*5.05,.942,6.834,0,1.18)
       }
     }
     for(let j=-3;j<=3;j++){
       const z=j*2.76;
       B(-8.5,7.17,z,13.81,.522,.948,oak,walnut,0,[.132,0,0]);
       B(-8.5,6.845,z+.314,13.62,.048,.063,honey,led)
     }
     // Single standing microphone and a fan of light inlaid into the stage.
     D(5.68,.088,0,.242,.106,ink);D(5.68,.846,0,.029,1.46,ink,plain,8);
     L([5.551,1.474,0],[5.84,1.66,0],.064,brass,bronze);
     body(5.68,0,.42,.42,0,1.72)
   }else{
     cap(9.34,.003,0,12.78,19.62,.024,.23,oak,walnut);
     for(let s of S){
       B(9.34,.035,s*8.49,10.8,.012,.047,pearl);
       B(9.34+s*5.41,.035,0,.046,.012,17.03,pearl)
     }
     for(let j=-4;j<=4;j++){
       B(15.22,1.85,j*2.04,.16,3.7,2.02,fog,bronze);
       B(15.11,1.85,j*2.04-1,.089,3.7,.032,brass,bronze);
       if(j%2===0)D(14.19,.59,j*2.04,.049,1.18,brass,bronze,8)
     }
     for(let y of [.811,1.17])L([14.19,y,-9.04],[14.19,y,9.04],.056,oak,walnut,9);
     body(15.22,0,.22,18.38,0,3.73);body(14.19,0,.139,18.13,0,1.21);
     B(15.04,3.76,0,.34,.115,18.48,honey,led);
     piano(-6.81,1);
     cap(-9.88,.002,1.11,10.89,15.69,.016,.69,sea,linen);
     for(let z of [-6.91,-3.69,5.24,8.44])for(let x of [-7.98,-11.87]){
       D(x,.093,z,.31,.125,ink,plain,9);D(x,.598,z,.024,1.115,brass,bronze,7);
       B(x,1.267,z,.13,.518,.77,night,plain,0,[0,0,-.231]);
       B(x+.071,1.287,z,.023,.424,.676,pearl,plain,0,[0,0,-.231]);
       for(let j=0;j<5;j++)B(x+.064+.014*j,1.17+.056*j,z,.022,.011,.533,sea);
       body(x,z,.54,.721,0,1.52);
       D(x-1.06,.489,z,.326,.105,sea,linen,10);
       D(x-1.06,.247,z,.126,.493,ink,plain,8);body(x-1.06,z,.61,.61,0,.555)
     }
     for(let s of S)for(let k of [-7,0,7])pendant(s*9.4,k,ceil,3.23,.706);
     // A sprung rhythm grid, repeated on the interval lines.
     for(let z=-6;z<=6;z+=2)for(let x of [6.59,9.34,12.09]){
       B(x,.042,z,.328,.015,.037,fog);
       B(x,.042,z,.037,.015,.328,fog)
     }
     B(14.89,3.072,0,.096,.904,3.929,blue);
     sign(14.828,3.072,0,'云 帆 排 练 厅','STUDIO    /    DANCE + KEYS',3.29,-tau/4)
   }
 }
 if(id==='cook'){
   c.point(4,i===0?3.62:3);
   const cake=i===1,tea=i===2;
   const white=0xf8efe3,jade=0x468883,berry=0x684460;
   function pot(x,y,z,r,col){
     spin(m,x,y,z,[[0,0],[r*.65,0],[r,.24],[r*.88,.39],[0,.39]],col,plain,8);
     D(x,y+.41,z,r*.69,.091,brass,bronze,8);
     D(x,y+.494,z,.058,.09,col,plain,6)
   }
   function stool(x,z){
     D(x,.048,z,.301,.09,night,plain,8);
     D(x,.365,z,.071,.662,brass,bronze,7);
     D(x,.677,z,.337,.127,wood,walnut,8);
     D(x,.779,z,.337,.103,blue,linen,8);
     body(x,z,.627,.627,0,.84)
   }
   function cupboard(x,z,w,oven){
     foot(x,z,w,1.38,.904,blue,walnut,.083);
     B(x,.953,z,w+.116,.106,1.464,white,tile);
     B(x,1.928,z-.59,w,2.06,.199,sea,tile);
     for(let s of S)B(x+s*(w*.5-.05),1.923,z,.103,2.047,1.363,wood,walnut);
     for(let h of [1.86,2.976]){
       B(x,h,z,w,.104,1.368,oak,walnut);
       B(x,h-.069,z+.514,w-.2,.036,.081,honey,led)
     }
     body(x,z,w,1.38,.9,3.022);
     const n=5;
     for(let j=0;j<n;j++){
       const u=x+(j-(n-1)*.5)*(w-.33)/n;
       B(u,.477,z+.71,w/n-.099,.74,.065,sea);
       B(u,.709,z+.764,.47,.04,.046,brass,bronze);
       if(oven){
         for(let h of [1.41,2.313]){
           B(u,h,z,1.173,.786,1.14,ink,bronze);
           B(u,h-.081,z+.582,.979,.459,.034,night);
           B(u,h+.152,z+.645,1.025,.052,.123,pearl,bronze);
           for(let k of [-1,0,1]){
             L([u+.259*k,h+.283,z+.566],[u+.259*k,h+.283,z+.621],.059,brass,bronze,7);
             B(u,h-.205+.112*k,z+.607,.847,.017,.013,k===-1?honey:copper,led)
           }
         }
       }else{
         pot(u,1.92,z,.246,j%2?pearl:jade);
         for(let k=0;k<3;k++)D(u,1.049+k*.092,z+.11,.37,.081,k%2?white:fog,plain,9)
       }
     }
   }
   function teaTray(x,z,y){
     B(x,y+.028,z,.75,.05,1.14,wood,walnut);
     pot(x,y+.053,z-.211,.195,jade);
     L([x,y+.307,z-.14],[x-.28,y+.372,z+.041],.04,jade,plain,6);
     Tub([[x+.154,y+.33,z-.29],[x+.308,y+.274,z-.29],[x+.164,y+.164,z-.29]],.021,jade,plain,5,6);
     for(let s of S){
       D(x+s*.146,y+.101,z+.288,.1,.105,white,plain,10);
       D(x+s*.146,y+.154,z+.288,.082,.005,wood,plain,10)
     }
   }
   if(!tea){
     // Two banks of teaching islands, with pass-throughs between stations.
     for(let s of S){
       const x=s*8.54;
       cupboard(x,-9,9.63,s>0);
       for(let k of [-1,1]){
         const z=k*3.62;
         foot(x,z,6.17,2.84,.877,s>0?blue:sea,walnut,.207);
         cap(x,.877,z,6.38,3.01,.137,.236,white,tile);
         for(let j=-2;j<=2;j++){
           const a=x+j*1.108;
           B(a,.481,z+1.431,1.021,.712,.053,sea);
           B(a,.719,z+1.47,.286,.048,.043,brass,bronze)
         }
         if(k===1&&s===(cake?-1:1)){
           // One end of the teaching island doubles as the pass. The
           // mixers, hobs and sample pastry stay on teaching stations only.
           const name=cake?'甜点橱窗':'开放厨房';
           c.sale(cake?'Pastry':'Kitchen',name,x-s*2.691,z,-s*tau/4,1.014,
             cake?['cake','milk','berry','bread']:['meal','juice','loaf','fish'],.691,.946,false,cake?[-4,3.62]:null);
           B(x-s*2.189,1.032,z,.056,.036,2.933,brass,bronze);
           cap(x+.22*s,1.014,z,3.268,2.217,.11,.208,oak,walnut);
           B(x-.781*s,1.389,z,.131,.526,2.008,blue);
           sign(x-.86*s,1.396,z,name,cake?'PASTRY   /   PANTRY':'FRESH   /   DAILY',1.868,-s*tau/4);
           for(let a of S){
             pot(x+.847*s,1.124,z+.477*a,.315,a===1?jade:white);
             pendant(x+.616*s,z+.896*a,4.5,2.911,.411,jade)
           }
           body(x+.22*s,z,3.27,2.23,1.014,1.664);
           if(!cake)c.service(7.717,1.036,'farmers','开放厨房 · 食材篮');
           continue
         }
         if(cake){
           // Planetary mixer, steel bowl and a floured kneading board.
           const a=x-1.77;
           cap(a,1.016,z,1.14,.831,.108,.176,jade);
           B(a+.399,1.515,z,.273,.891,.473,jade);
           cap(a,1.839,z,1.21,.586,.263,.247,jade);
           D(a-.16,1.685,z,.061,.32,brass,bronze,8);
           spin(m,a-.16,1.121,z,[[0,0],[.154,.022],[.289,.271],[.311,.444],[.282,.442],[.171,.084],[0,.062]],pearl,bronze,12);
           B(x+.4,1.041,z,1.76,.054,1.283,oak,walnut);
           L([x-.286,1.191,z-.264],[x+1.067,1.191,z-.264],.111,sand,walnut);
           L([x-.47,1.191,z-.264],[x+1.26,1.191,z-.264],.051,wood,walnut);
           for(let j=0;j<3;j++){
             let u=x+.01+.398*j;
             D(u,1.113,z+.242,.173,.09,sand,plain,10);
             D(u,1.189,z+.242,.158,.073,j%2?berry:white,plain,10)
           }
           for(let k=0;k<6;k++){
             const u=x+.01+.398*(k%3),v=z+.242,t=k*1.047;
             D(u+.074*Math.cos(t),1.255,v+.074*Math.sin(t),.043,.067,blue,plain,5)
           }
           for(let j=0;j<2;j++)D(x+1.975,1.252,z-.29+.563*j,.18,.472,j?white:oak,plain,10);
           for(let j of S)pendant(x+1.74*j,z,4.5,2.93,.512)
         }else{
           // Induction rings under a suspended, folded stainless hood.
           B(x-.828,1.038,z,3.659,.053,1.728,ink,bronze);
           for(let j of S)for(let q of S){
             const a=x-.828+j*.863,b=z+q*.409;
             D(a,1.071,b,.347,.014,j===q?copper:fog,led,14);
             D(a,1.081,b,.312,.012,ink,plain,14);
             if(j===q){
               D(a,1.262,b,.284,.344,sea,bronze,14);
               D(a,1.444,b,.303,.036,brass,bronze,14);
               B(a,1.501,b,.201,.086,.077,ink);
               B(a,1.368,b,.814,.086,.085,ink)
             }
           }
           for(let j=0;j<4;j++){
             B(x+.496,1.079,z-.47+.311*j,.089,.019,.138,j%2?honey:aqua,led);
             B(x+.764,1.148,z-.47+.311*j,.34,.265,.077,brass,bronze)
           }
           B(x+1.96,1.027,z,1.219,.031,1.528,sea,bronze);
           Tub([[x+2.646,1.021,z],[x+2.646,1.512,z],[x+2.293,1.512,z],[x+2.293,1.38,z]],.036,fog,bronze,6,9);
           const a=x-.828;
           B(a,3.863,z,1.72,1.273,1.57,sea,bronze);
           B(a,3.071,z,4.413,.371,2.25,fog,bronze);
           B(a,2.871,z,4.16,.042,1.986,ink);
           for(let j of S)B(a,2.842,z+j*.872,3.928,.034,.099,honey,led);
           body(a,z,4.41,2.25,2.833,4.5)
         }
         body(x,z,6.36,3.01,.877,cake?2.106:1.59)
       }
       for(let j=-2;j<=2;j++)stool(x+j*1.32,6.486);
       lounge(x,9.47,6.42)
     }
     const t=cake?'蓝 莓 烘 焙 教 室':'蓝 岸 开 放 厨 房';
     B(8.54,3.582,-9,4.65,1.157,.127,blue);
     sign(8.54,3.582,-8.914,t,cake?'PASTRY   /   BAKE LAB':'DEMONSTRATION KITCHEN',4.31);
     body(8.54,-9,4.65,.127,3,4.161)
   }else{
     // A tea counter with vertical slats and a brass-edged service shelf.
     cupboard(9.56,-9,9.57,false);
     foot(6.76,1.32,2.51,11.26,.962,blue,walnut,.43);
     body(6.76,1.32,2.73,11.49,.962,1.612);
     cap(6.76,.962,1.32,2.73,11.49,.101,.424,sand,tile);
     for(let k=0;k<39;k++)B(5.474,.526,-3.68+.26*k,.105,.811,.077,oak,walnut);
     c.sale('Tea','听潮茶席',5.884,3,-tau/4,1.063,['tea','jam','bun'],.907,1.064);
     for(let z of [-2.6,.29,3,5.612]){
       if(z!==3)teaTray(6.41,z,1.066);
       pendant(6.76,z,4.5,2.641,.468,jade)
     }
     B(6.71,3.683,1.315,.189,1.115,4.64,night,walnut);
     sign(6.593,3.682,1.315,'听 潮 茶 席','BLUE COAST   /   TEA ROOM',4.044,-tau/4);
     for(let s of S)D(6.71,4.324,1.315+s*2.107,.026,.352,brass,bronze,7);
     body(6.71,1.315,.199,4.64,3.121,4.24);
     // Six private tatami mats and an offset run of rice-paper screens.
     for(let [x,z] of [[-6,-4.8],[-12.13,-4.8],[-6,4.8],[-12.13,4.8],[12.86,4.8],[12.86,-3.07]]){
       cap(x,.006,z,5.16,5.85,.018,.216,jade,linen);
       for(let k of [-1,0,1])B(x+k*1.63,.032,z,1.56,.017,5.56,sand,linen);
       B(x,.517,z,2.46,.103,1.46,wood,walnut);
       for(let k of S){
         B(x+k*.968,.256,z,.123,.457,1.027,oak,walnut);
         cap(x,.053,z+k*1.547,1.653,.976,.161,.219,sea,linen);
         body(x,z+k*1.547,1.65,.976,0,.218)
       }
       body(x,z,2.46,1.46,0,1.09);teaTray(x,z,.572);
       D(x,3.884,z,.023,1.231,ink,plain,6);
       body(x,z,.86,.86,2.264,3.313);
       spin(m,x,2.274,z,[[.137,0],[.337,.111],[.424,.367],[.424,.668],[.324,.909],[.124,1.023]],honey,led,12);
       for(let h of [2.42,2.609,2.957,3.132])D(x,h,z,h<2.5||h>3?.37:.43,.026,oak,walnut,12)
     }
     for(let x of [-12.13,-6]){
       B(x,1.224,0,5.07,2.44,.085,pearl,linen);
       // A copper moon behind the screen lattice.
       L([x,1.174,-.053],[x,1.174,.053],.556,brass,bronze,20);
       for(let k=-4;k<=4;k++)B(x+k*.635,1.267,0,.065,2.53,.152,wood,walnut);
       for(let h of [.043,.402,1.806,2.438])B(x,h,0,5.16,.067,.143,wood,walnut);
       body(x,0,5.17,.163,0,2.521)
     }
   }
 }
}

// Civic Quarter — furnishings in the floor's own frame. No state or RNG side effects.
function publicRooms(c){
 const {id,i,m,g}=c, {panel:B,face:Q,disc:D,pole:L}=m;
 const {walnut:wood,linen:fabric,bronze:metal,plain,spin,round,brass,pearl}=Finish10;
 const {luminous:lit,hash}=R8, sides=[-1,1], pi=Math.PI;
 const ink=0x193551,sea=0x2d6686,blue=0x4786ae,aqua=0x73bfc7,fog=0xd2e4e9,sky=0x99c4dd;
 const sun=0xedae56,pink=0xca7356,mint=0x8eb89e,amber=0xffe4af,oak=0xc5a078,bark=0x895b42,coal=0x26363c;
 const palette=[blue,aqua,ink,pink,pearl,brass,sky,mint,sun,sea,bark];
 const H=id==='sport'&&i===0?7.5:4.5;
 const solid=(x,z,w,d,t,b=0)=>c.body(x,z,w,d,b,t);
 const deck=(x,z,w,d,col=sea)=>B(x,.013,z,w,.026,d,col,fabric);
 const stroke=(a,b,r,col=brass,mat=metal,n=5)=>L(a,b,r,col,mat,n);
 const ring=(x,y,z,r,h,col,mat=plain,n=16)=>D(x,y,z,r,h,col,mat,n);
 const soft=(x,y,z,w,d,h,col,r=.14,mat=fabric)=>round(m,x,y,z,w,d,h,r,col,mat,2);
 const label=(x,y,z,txt,en,w=3.2)=>{
   B(x,y,z,w+.09,w*.258+.09,.09,brass,metal);
   R8.plaque(g,x,y,z+.05,txt,en,w,0,{bg:'#173758',rim:'#ebd3a8',ink:'#fff8e9'})
 };
 // One-sided details are batched into their substrate material.
 function front(x,y,z,w,h,col,mat=plain){
   Q([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],col,mat)
 }
 function pendant(x,z,y,r=.43,col=sea){
   stroke([x,H,z],[x,y+.24,z],.012,coal);
   spin(m,x,y,z,[[r,0],[r*.96,.06],[r*.23,.24],[r*.22,.31],[0,.31]],col,metal,10);
   ring(x,y-.005,z,r*.90,.021,amber,lit,10);
   solid(x,z,r*1.93,r*1.93,y+.308,y-.016)
 }
 function palm(x,z,h=2.3){
   spin(m,x,0,z,[[.284,0],[.414,.611],[.382,.658],[.343,.642],[.34,.599],[0,.599]],pearl,plain,10);
   ring(x,.596,z,.35,.045,bark,wood,10);
   for(let j=0;j<13;j++){
     const a=j*2.4,r=.46+.38*hash(j,13),u=Math.cos(a)*r,v=Math.sin(a)*r,y=.54+(h-.54)*(.49+.49*hash(j,47));
     const p=[x,.56,z],q=[x+.44*u,y,z+.44*v],t=[x+u,y-(j%3)*.123,z+v];
     for(const s of sides)Q(p,[q[0]-v*s*.19,y*.84,q[2]+u*s*.19],t,q,[0x407a60,0x679461,0x8baa72,0x285550][(j+s+1)%4])
   }
   solid(x,z,.75,.75,h)
 }
 function stool(x,z,s=1,col=sea,small=false){
   if(!small&&(id==='design'&&(i===5||i===6)||id==='hall'&&i===1)){
      let batch=lazy1042.find(d=>d.g===g&&d.chairs);
      if(!batch){batch={b:sites.find(q=>q.id===id),g,chairs:true,stack:[],attached:false};lazy1042.push(batch)}
      batch.stack.push(['Brief',x,.021,z,s>0?PI:0]);
      solid(x,z,.574,.579,.953);return
   }
   const k=small?.7:1;
   for(const a of sides)B(x+a*.20*k,.211*k,z,.047,.423*k,.434*k,bark,wood);
   soft(x,.39*k,z,.54*k,.51*k,.10*k,col,.065);
   B(x,.671*k,z-.227*k*s,.513*k,.411*k,.079*k,col,fabric,0,[-s*.12,0,0]);
   solid(x,z,.56*k,.541*k,.884*k)
 }
 function sofa(x,z,s=1,col=blue,w=3.1){
   B(x,.144,z,w-.34,.288,.735,coal,wood);
   soft(x,.231,z,w,.99,.243,col,.17);
   soft(x,.453,z-.393*s,w,.231,.463,col,.101);
   for(const a of sides){
     soft(x+a*(w/2-.103),.464,z,.204,.924,.25,col,.075);
     B(x+a*(w/2-.525),.671,z-.117*s,.438,.408,.195,a<0?fog:sun,fabric,0,[-s*.24,0,a*.18])
   }
   solid(x,z,w,1,.93)
 }
 function bench(x,z,l=3){
   for(const s of sides)B(x+s*(l/2-.24),.197,z,.111,.394,.453,sea,metal);
   for(let j=-2;j<=2;j++)B(x,.435,z+j*.112,l,.09,.101,oak,wood);
   solid(x,z,l,.56,.485)
 }
 function table(x,z,w=3,d=1.29,h=.8,col=oak){
   B(x,h-.057,z,w,.114,d,col,wood);
   for(const s of sides){
     B(x+s*(w/2-.26),h*.49,z,.105,h*.98,d-.21,bark,wood);
     B(x+s*(w/2-.26),.042,z,.155,.084,d-.164,brass,metal)
   }
   solid(x,z,w,d,h)
 }
 function monitor(x,z,y=.8){
   B(x,y+.022,z,.333,.044,.184,ink,metal);
   B(x,y+.153,z,.076,.255,.066,coal,metal);
   B(x,y+.372,z,.739,.414,.065,ink,metal);
   instrument1042(g,id==='design'?(i===0?5:7):i===4?6:4,x,y+.372,z+.036,.694,.359);
   B(x,y+.024,z+.298,.416,.048,.146,fog);
   solid(x,z,.75,.118,y+.573,y)
 }
 function mug(x,y,z){
   ring(x,y+.06,z,.054,.12,pearl,plain,8);ring(x,y+.121,z,.043,.005,bark,plain,8)
 }
 function paper(x,z,y=.8){
   B(x,y+.033,z,.61,.066,.397,bark,wood);
   for(const s of sides)B(x+s*.139,y+.081,z,.276,.05,.368,pearl,plain,0,[0,0,s*.054]);
   B(x+.051,y+.113,z+.03,.024,.008,.398,pink)
 }
 function salon(x,z,col=sea){
   deck(x,z,6.35,4.74,fog);
   for(const s of sides)sofa(x,z-1.68*s,s,col,3.6);
   table(x,z,2.19,1,.45);paper(x-.5,z,.45);mug(x+.57,.45,z);
   pendant(x,z,2.69,.571,brass);palm(x+2.57,z-1.77,1.85)
 }
 function library(x,z,n=4,kids=false){
   const a=kids?.415:.456,w=4.72,h=n*a+.203;
   B(x,h*.5,z-.202,w,h,.133,sea,wood);
   for(const s of [-1,0,1])B(x+s*(w/2-.047),h*.5,z,.094,h,.51,oak,wood);
   for(let j=0;j<=n;j++){
     const y=.112+a*j;
     B(x,y,z,w,.066,.483,oak,wood);
     if(j===n)break;
     for(const s of sides)for(let l=0;l<13;l++){
       const u=x+1.158*s+(l-6)*.162,seed=l+j*19+s*3;
       const ha=(a-.084)*(.68+hash(seed,71)*.32),d=.26+.054*hash(seed,23);
       const color=palette[Math.floor(hash(seed,54)*palette.length)];
       front(u,y+.038+ha/2,z+.167,.15,ha,color);
       const v=y+.038+ha;
       Q([u-.075,v,z+.167],[u+.075,v,z+.167],[u+.075,v,z+.167-d],[u-.075,v,z+.167-d],pearl);
       if(l===12||l===0){
         const e=u+(l===0?-.075:.075);
         Q([e,v-ha,z+.167],[e,v,z+.167],[e,v,z+.167-d],[e,v-ha,z+.167-d],color)
       }
       if(l%3!==0)Q([u-.06,y+.111,z+.168],[u+.06,y+.111,z+.168],[u+.06,y+.137,z+.168],[u-.06,y+.137,z+.168],pearl)
     }
   }
   B(x,h+.014,z+.023,w-.09,.027,.328,brass,metal);
   solid(x,z,w,.53,h+.03)
 }
 // Painted layered coast, split into quadrilaterals for crisp print edges.
 function coastPrint(x,y,z,w,h,night=false){
   B(x,y,z,w+.09,h+.09,.108,brass,metal);
   B(x,y,z+.061,w,h,.036,night?ink:sky);
   stroke([x+w*.214,y+h*.188,z+.08],[x+w*.214,y+h*.188,z+.104],h*.157,night?pearl:sun,plain,16);
   for(let k=0;k<4;k++){
     const pt=j=>[x+w*(j/14-.5),y+h*(.097-.138*k+.095*Math.sin(.59*j+k*3)+.094*(hash(j,k)-.5)),z+.119+.004*k];
     for(let j=0;j<14;j++){
       const a=pt(j),b=pt(j+1);
       Q([a[0],y-h/2,a[2]],[b[0],y-h/2,a[2]],b,a,[fog,blue,sea,night?aqua:ink][k])
     }
   }
 }
 function feature(x,z,txt,en,night=false){
   B(x,1.777,z,9.6,3.554,.225,ink,wood);
   for(let j=-16;j<=16;j++)B(x+.282*j,1.777,z+.142,.113,3.54,.136,oak,wood);
   coastPrint(x,1.77,z+.255,6.86,2.93,night);
   label(x,2.073,z+.46,txt,en,3.73);
   B(x,3.557,z+.061,9.59,.04,.43,amber,lit);solid(x,z+.24,9.6,.74,3.59)
 }
 function reception(x,z,name,en,coffee=false){
   feature(x,z-3.67,name,en,coffee);
   soft(x,0,z,8,1.161,1.06,sea,.48,wood);
   soft(x,1.06,z,8.173,1.31,.104,pearl,.55,plain);
   for(let j=-22;j<=22;j++)B(x+j*.149,.55,z+.584,.071,.918,.047,oak,wood);
   B(x,.113,z+.614,6.78,.034,.023,amber,lit);
   for(const j of [-1,0,1]){
     const u=x+j*2.61;
     pendant(u,z,2.42,.338,j===0?brass:ink);
     if(!coffee)monitor(u,z-.212,1.164);
     else if(j===1)monitor(u+.537,z-.212,1.164);
     else if(j===-1){
       B(u,1.29,z,.88,.25,.57,coal,metal);
       B(u,1.612,z-.18,.88,.417,.23,sea,metal);
       B(u,1.84,z,.922,.141,.572,brass,metal);
       for(let s of sides){
         ring(u+s*.214,1.713,z+.164,.028,.141,coal,metal,8);
         mug(u+s*.214,1.415,z+.16);
         ring(u+s*.214,2.05,z,.152,.281,bark,plain,8);
         ring(u+s*.214,2.207,z,.165,.033,ink,metal,8)
       }
       solid(u,z,.95,.61,2.23,1.164)
     }
   }
   solid(x,z,8.17,1.32,1.165);
   for(const s of sides)palm(x+s*5.23,z-1.3)
 }
 function boulder(x,z,j){
   // Each angled climbing panel carries a deterministic colour-graded circuit.
   const l=10.5,n=5,w=l/n,colors=[sun,blue,pink,ink,mint];
   const corners=[.26,.94,.46,1.02,.22,.64],heights=[5.02,6.38,6.83,5.12,6.49,5.92];
   B(x,.007,z+3.63,l+.9,.014,5.182,sea,fabric);
   for(let k=0;k<n;k++){
     const u=x-l/2+k*w,a=[u,0,z+.206],b=[u+w,0,z+.206];
     const h=heights[(k+j)%6],t=heights[(k+1+j)%6],p=[u,h,z+corners[(k+j)%6]],q=[u+w,t,z+corners[(k+1+j)%6]];
     Q(a,b,q,p,[fog,sky,pearl,fog,sky][(k+j)%5]);
     Q(a,p,[u,h,z],[u,0,z],sea);
     Q(b,q,[u+w,t,z],[u+w,0,z],sea);
     Q(p,q,[u+w,t,z],[u,h,z],ink);
     Q([u,0,z],[u,h,z],[u+w,t,z],[u+w,0,z],blue);
     stroke(p,q,.033,amber,lit);
     stroke(a,p,.02,ink);
     const v=Math.max(p[2],q[2])-z;
     solid(u+w/2,z+(v+.238)/2,w,v+.238,Math.max(h,t));
     B(u+w/2,.016,z+3.534,w-.037,.032,5.012,k%2?blue:sky,fabric);
     // Use a triangular fan rather than one rounded primitive per grip.
     for(let r=0;r<13;r++){
       const t=(r+.55)/14,f=.19+hash(r+14*k,j)*.62;
       const cx=u+w*f,cy=(h+(q[1]-h)*f)*t,cz=(1-t)*a[2]+t*(p[2]+(q[2]-p[2])*f);
       const R=r%4===1?.278:.102+.083*hash(r,j+k),color=colors[(k+(r%4===2?1:0)+j)%5];
       const at=l=>{
         const a=l*pi/3+hash(k,r)*3,dx=R*Math.cos(a),dy=.75*R*Math.sin(a);
         return [cx+dx,cy+dy,cz+dx*(q[2]-p[2])/w*t+dy*(p[2]-z-.206)/h-.024]
       };
       const tip=[cx-.02,cy+.034,cz+.067+R*.39];
       for(let l=0;l<6;l++)Q(at(l),at(l+1),tip,tip,color);
       if(r%4===1)stroke(tip,[tip[0],tip[1],tip[2]+.011],.017,ink,plain,5)
     }
   }
   B(x,.034,z+5.86,l-.14,.004,.097,pearl);
   for(const s of sides)B(x+s*(l/2-.39),.034,z+3.69,.037,.004,4.22,fog)
 }
 function lockers(x,z,n=8){
   B(x,1.016,z,.568*n,2.032,.698,ink);
   for(let j=0;j<n;j++)for(let k=0;k<2;k++){
     const u=x+(j-(n-1)/2)*.568,y=.55+.962*k;
     B(u,y,z+.355,.547,.936,.083,(k+j)%3?sky:sea,metal);
     B(u-.168,y,z+.414,.052,.201,.046,brass,metal);
     for(let r=0;r<3;r++)B(u,y+.247+.037*r,z+.398,.23,.021,.008,ink)
   }
   solid(x,z,.57*n,.886,2.04)
 }
 function rower(x,z){
   B(x,.08,z,.47,.16,2.28,sea,metal);
   B(x,.197,z,.109,.102,2.258,brass,metal);
   soft(x,.241,z+.504,.465,.42,.129,ink);
   stroke([x-.175,.393,z-.891],[x+.175,.393,z-.891],.329,coal,metal,12);
   stroke([x-.197,.393,z-.891],[x+.197,.393,z-.891],.176,sky,plain,10);
   stroke([x,.59,z-.932],[x,1.028,z-1.098],.033,ink);
   stroke([x-.31,.594,z-.493],[x+.31,.594,z-.493],.041,coal);
   B(x,.513,z-.593,.056,.097,.409,sky,metal,0,[-.36,0,0]);
   B(x,1.104,z-1.104,.319,.246,.057,coal,metal,0,[-.29,0,0]);
   B(x,1.122,z-1.074,.263,.179,.013,aqua,lit,0,[-.29,0,0]);
   solid(x,z-.048,.62,2.442,1.23)
 }
 function weights(x,z){
   for(const s of sides){
     B(x+s*1.81,1.032,z,.126,2.064,.149,sea,metal);
     B(x+s*1.81,.055,z,.198,.11,1.27,ink,metal);
     B(x+s*1.81,1.32,z+.081,.19,.124,.27,brass,metal)
   }
   B(x,1.96,z,3.618,.106,.112,ink,metal);
   stroke([x-2.34,1.493,z+.12],[x+2.34,1.493,z+.12],.044,pearl,metal,8);
   for(const s of sides)for(let j=0;j<3;j++){
     const a=x+s*(1.967+j*.134);
     stroke([a-.063,1.493,z+.12],[a+.063,1.493,z+.12],.357-j*.048,[blue,ink,sun][j],plain,10)
   }
   solid(x,z,.12+4.68,.91,1.86,1.117);
   for(const s of sides)solid(x+s*1.81,z,.22,1.29,2.086);
   B(x,.197,z+.923,.186,.393,1.381,coal,metal);
   soft(x,.381,z+.923,.449,1.866,.141,sea);
   solid(x,z+.923,.48,1.87,.522)
 }
 function meditation(x,z,col=blue){
   deck(x,z,.943,2.336,col);
   B(x,.029,z-.802,.796,.007,.015,fog);
   B(x,.029,z+.802,.796,.007,.015,fog);
   stroke([x-.339,.153,z-.614],[x+.339,.153,z-.614],.127,fog,fabric,9);
   stroke([x-.35,.153,z-.614],[x+.35,.153,z-.614],.068,oak,fabric,8);
   B(x+.306,.088,z+.617,.167,.122,.254,oak,wood);
   solid(x,z-.614,.7,.254,.281);solid(x+.306,z+.617,.167,.254,.149)
 }
 if(id==='sport'){
   if(i===0){
     c.point(-7,-5);
     boulder(-9,-8.67,0);boulder(9,-8.67,2);
     for(const s of sides){
       const x=8.8*s;
       lockers(x,3.49,10);
       label(x,2.44,3.703,s<0?'抱石训练':'进阶线路',s<0?'01   /   BOULDERING':'02   /   LEAD WALL',3.53);
       B(x,2.355,3.5,.108,.682,.34,ink,metal);
       solid(x,3.703,3.607,.11,2.941,1.941);
       bench(x,5.31,4.809);
       for(const q of sides)pendant(x+1.722*q,3.69,4.306,.803,q===s?ink:sun);
       palm(x+s*4.539,4.283)
     }
   }else if(i===1){
     c.point(11.766,2.61);
     c.sale('Train','体能馆装备柜',13.236,2.61,-pi/2,.924,['socks','sun','goggles'],.847,1,true);
     feature(-8.94,-8.47,'力量训练','STRENGTH   /   02',true);
     deck(-8.8,-3.66,11.41,5.82,0x536778);
     for(const u of [-11.836,-5.72])weights(u,-4.88);
     for(let j=0;j<5;j++)rower(-13+j*2.035,4.3);
     deck(7.06,0,6.704,18.861,sea);
     for(let j=0;j<5;j++)B(3.978+1.54*j,.031,0,.039,.008,18.29,pearl);
     for(const s of sides){
       B(7.06,.036,s*8.28,6.2,.009,.095,s<0?sun:pearl);
       for(let j=0;j<4;j++)for(let k=0;k<4;k++)B(4.744+1.541*j+.192*s,.035,-5.5+3.7*k,.467,.01,.075,sky,plain,0,[0,-s*.56,0])
     }
     for(let j=0;j<3;j++)bench(12.493,-6+5.8*j,2.63);
     for(let j=-1;j<2;j++)pendant(7.04,j*5.541,3.53,.478,ink)
   }else{
     c.point(-6,7.01);
     c.sale('Hydrate','瑜伽补水台',-6,8.547,pi,.919,['water','juice'],.854,1,true);
     c.service(-6,3,'wellness','瑜伽教室 · 休整');
     for(const s of sides){
       const x=8.674*s;
       feature(x,-8.611,s===-1?'潮息瑜伽':'舒展课',s===-1?'TIDE   /   BREATH':'TIDE   /   STRETCH');
       B(x,.007,.261,11.313,.014,13.921,0xb7a48a,wood);
       for(let j=-1;j<=1;j++){
         for(let k=-1;k<=1;k++)meditation(x+2.67*j,.321+k*4.234,[sea,mint,pearl][j+1]);
         pendant(x+j*3.22,-.433,3.11-.42*(j===0),.573,oak)
       }
       for(const q of sides)palm(x+q*4.443,-5.412,2.969)
     }
   }
   return
 }
 function desk(x,z,mode){
   table(x,z,4.8,1.67);
   for(const s of sides){
     const u=x+s*1.247;
     stool(u,z+1.149,-1,s<0?sea:blue);
     stool(u,z-1.149,1,s<0?blue:sea);
     if(mode==='work'){
       monitor(u,z+.084);
       instrument1042(g,7,u,1.172,z+.046,.694,.358,PI);
       B(u,.835,z-.46,.449,.07,.175,fog);
       mug(u+.64,.8,z+.261)
     }else{
       paper(u,z+.444);paper(u-.117,z-.391);
       ring(u,.83,z,.148,.06,brass,metal,10);
       stroke([u,.86,z],[u,1.273,z],.021);
       B(u,1.314,z,.442,.163,.186,0x337e74,metal);
       B(u,1.239,z,.408,.041,.212,amber,lit);
       solid(u,z,.442,.212,1.399,.8)
     }
   }
 }
 function terminal(x,z){
   soft(x,0,z,.969,.799,.109,ink,.093,metal);
   B(x,.774,z,.791,1.434,.464,sea,metal);
   B(x,1.339,z+.23,.633,.693,.064,ink,metal,0,[-.17,0,0]);
   B(x,1.341,z+.266,.551,.601,.014,0x7ea6bb,lit,0,[-.17,0,0]);
   for(let k=0;k<4;k++)B(x,1.414-.087*k,z+.275+.015*k,.347,.036,.009,k===3?amber:fog,lit,0,[-.17,0,0]);
   B(x,.926,z+.297,.474,.069,.088,coal,metal);
   B(x,.936,z+.359,.211,.012,.107,pearl);
   solid(x,z,.969,.834,1.693)
 }
 function rainbow(x,z,r){
   for(let j=0;j<5;j++){
     const color=[pink,sun,pearl,aqua,blue][j],a=r-j*.198;
     for(const s of sides){
       B(x+s*a,.656,z,.212,1.312,.544,color,wood);
       solid(x+s*a,z,.21,.544,1.312)
     }
     for(let k=0;k<14;k++){
       const t=pi*(k+.5)/14;
       B(x+a*Math.cos(t),1.312+a*Math.sin(t),z,.214,a*.237,.544,color,wood,0,[0,0,t])
     }
   }
   // The opening is tall enough for adults. Segment contacts follow the inner arch.
   for(let k=0;k<18;k++){
     const a=((k+.5)/9-1)*r,low=1.312+Math.sqrt(Math.max(0,(r-.93)**2-a*a));
     const hi=1.312+Math.sqrt(Math.max(0,(r+.11)**2-a*a));
     solid(x+a,z,r/9,.552,hi,low)
   }
 }
 function childTable(x,z){
   ring(x,.545,z,1.027,.086,oak,wood,16);
   ring(x,.253,z,.362,.507,sea,metal,8);
   solid(x,z,1.941,1.941,.59);
   for(let j=0;j<5;j++){
     const t=j*pi*.4,u=x+Math.sin(t)*1.431,v=z+Math.cos(t)*1.431;
     ring(u,.19,v,.283,.38,[pink,sky,sun,mint,sea][j],fabric,9);
     ring(u,.076,v,.295,.047,pearl,fabric,9);
     solid(u,v,.569,.569,.38)
   }
   paper(x+.243,z-.187,.592);
   for(let k=0;k<4;k++)B(x-.61+k*.045,.61,z+.184,.029,.038,.318,palette[k],wood,0,[0,-.17,0])
 }
 function drawers(x,z){
   B(x,1.152,z,4.266,2.304,.941,bark,wood);
   for(let k=0;k<4;k++)for(let j=0;j<5;j++){
     const u=x+(k-1.5)*1.051,y=.31+j*.424;
     B(u,y,z+.478,1.018,.397,.079,oak,wood);
     front(u,y+.023,z+.53,.397,.11,brass,metal);
     front(u,y+.041,z+.536,.26,.057,pearl);
     B(u,y-.08,z+.558,.229,.043,.091,ink,metal)
   }
   solid(x,z,4.266,1.246,2.31)
 }
 function mapTable(x,z,col=ink){
   table(x,z,4.9,2.305,.891,bark);
   B(x,.899,z,4.73,.029,2.16,col);
   const p=(u,v,y=.92)=>[x+u,y,z+v];
   for(let k=-11;k<=11;k++)B(x+k*.207,.915,z,.005,.005,2.132,sky);
   for(let k=-4;k<=4;k++)B(x,.916,z+.217*k,4.68,.004,.005,sky);
   for(let s of sides)for(let k=0;k<22;k++){
     const land=t=>{
       const a=t*pi/11,r=.49+.287*hash(t%22,s);
       return p(s+Math.cos(a)*r*1.32,Math.sin(a)*r)
     };
     const center=p(s,0);
     Q(center,land(k),land(k+1),center,s<0?fog:aqua)
   }
   for(let k=-4;k<=4;k++){
     const pos=t=>p(.463*t,.277*Math.sin(t*1.11),.941);
     stroke(pos(k),pos(k+1),.021,sun,lit,5);
     stroke(pos(k),p(k*.463,.277*Math.sin(k*1.11),1.081),.033,brass,metal,5)
   }
   for(let s of sides)stroke(p(s*2.261,-.941,1.022),p(s*2.261,.941,1.022),.108,pearl,wood,8)
 }
 if(id==='hall'){
   if(i===0){
     c.point(-7,-2);
     reception(-8.81,-4.064,'蓝莓市民服务','CIVIC   /   INFORMATION');
     for(let j=0;j<3;j++)terminal(5.582+2.834*j,-4.82);
     feature(8.46,-7.66,'自助服务区','SELF   /   SERVICE',true);
     for(const s of sides){
       const x=s*8.67;
       deck(x,4.224,10.331,7.329,sky);
       for(let j=-1;j<=1;j++)for(let k=0;k<2;k++)bench(x+2.947*j,2.901+2.51*k,2.346)
     }
   }else if(i===1){
     c.point(-6,2);
     for(const s of sides){
       for(const u of [6,11.534])library(s*u,-7.631,4);
       for(const u of [6.18,11.69])desk(s*u,-.626,'read');
       bench(s*8.3,-4.347,5);
       sofa(8.3*s,6.46,1,ink,5.899);
       pendant(s*8.3,-.626,2.93,.761,sea);
       palm(13.3*s,6.399)
     }
   }else if(i===2){
     c.point(6,3);
     for(const s of sides){
       for(const x of [6.2,11.39])library(s*x,-7.296,3,true);
       childTable(s*8.8,-3.37);
       ring(s*8.8,.018,3.831,3.509,.031,s>0?fog:sky,fabric,30);
       for(let k=-1;k<=1;k++){
         const u=s*8.8+2.159*k,z=5.34-k*k*.816;
         ring(u,.268,z,.685,.47,[sun,blue,mint][k+1],fabric,16);
         solid(u,z,1.369,1.369,.5);
         paper(u,z,.505)
       }
       rainbow(s*8.8,.675,2.809)
     }
   }else if(i===3){
     c.point(6,2);
     for(const s of sides){
       for(let x of [6.356,11.378])drawers(x*s,-7.493);
       mapTable(7.65*s,-.106);
       pendant(7.65*s,-.106,2.34,.428,ink);
       for(let j=0;j<3;j++)stool(7.65*s+(j-1)*1.419,-1.857,1,sea);
       desk(8.84*s,6.374,'read');
       palm(13.351*s,-1.647)
     }
   }else{
     c.point(-8.577,-2.321);
     c.sale('Books','天光书吧',-8.577,-3.974,0,1.164,['coffee','tea','cake','postcard'],.933,1.044);
     c.service(-11.421,-2.34,'cafe','天光书吧 · 手冲体验');
     reception(-8.81,-4.063,'天光书吧','LIGHTWELL   /   COFFEE',true);
     for(const x of [6.2,11.53])library(x,-8.143,4);
     salon(8.94,-3.391);
     for(const s of sides)salon(8.72*s,5.126,s===1?sea:blue)
   }
   return
 }
 function maquette(x,z,k){
   soft(x,0,z,3.94,3.24,.272,ink,.31,wood);
   soft(x,.263,z,3.58,2.91,.497,oak,.253,wood);
   soft(x,.76,z,3.926,3.196,.099,pearl,.321,plain);
   B(x,.87,z,3.517,.059,2.858,sky);
   B(x,.915,z,2.709,.069,2.375,fog);
   for(let j=-1;j<=1;j++){
     const u=x+j*.829,v=z+.22*Math.sin(k+j*3),n=3+(j+1+k)%4;
     if((j+k)%2===0){
       for(let l=0;l<n;l++){
         const dx= .11*Math.cos(l*1.9);
         B(u+dx,1.04+l*.213,v,.497,.212,.738,sea);
         B(u+dx,1.151+l*.213,v,.592,.042,.781,pearl);
         for(const s of sides)B(u+dx+s*.17,1.04+l*.213,v+.374,.035,.203,.025,pearl)
       }
     }else{
       ring(u,.95+.106*n,v,.291,n*.212,blue,plain,9);
       for(let l=1;l<=n;l++)ring(u,.958+l*.212,v,.318,.047,pearl,plain,8)
     }
     for(const s of sides){
       const tz=z+s*.913;
       stroke([u,.946,tz],[u,1.112,tz],.028,bark,wood,5);
       spin(m,u,1.041,tz,[[.127,0],[.074,.21],[0,.317]],mint,plain,5)
     }
   }
   solid(x,z,3.943,3.25,.95);solid(x,z,2.55,1.341,2.31,.95)
 }
 function loom(x,z,k){
   for(const s of sides){
     B(x+s*1.417,1.39,z,.174,2.78,.197,oak,wood);
     B(x+s*1.417,.071,z,.21,.142,1.667,bark,wood);
     stroke([x+1.417*s,.078,z-.773],[x+1.417*s,1.217,z],.065,bark,wood,6)
   }
   for(const y of [.485,1.449,2.552])stroke([x-1.669,y,z],[x+1.669,y,z],.104,bark,wood,8);
   for(let j=0;j<33;j++){
     const u=x+(j-16)*.076;
     front(u,1.994,z+.082,.011,1.174,[fog,pearl,brass][j%3]);
     front(u,.481,z+.132,.022,.183,pearl)
   }
   for(let j=0;j<13;j++)for(let l=0;l<7;l++){
     const u=x+(j-6)*.191,v=.581+l*.134;
     const col=[sky,sea,pearl,sun,ink,pearl,blue,mint][(Math.abs(j-6)+l+k)%8];
     Q([u-.096,v,z+.143],[u+.096,v,z+.143],[u+.096,v+.135,z+.143],[u-.096,v+.135,z+.143],col,fabric)
   }
   B(x,1.471,z+.161,2.55,.104,.18,oak,wood);
   solid(x,z,3.32,.45,2.79);
   for(const s of sides)solid(x+s*1.417,z,.211,1.667,1.217);
   bench(x,z+1.449,2.177)
 }
 function hanging(x,z,j){
   const tint=[sea,sky,brass,pink,blue][j%5];
   stroke([x-1.2,3.48,z],[x+1.2,3.48,z],.035);
   for(const s of sides)stroke([x+s*.86,3.48,z],[x+s*.86,H,z],.012,ink,metal,4);
   for(let k=-7;k<=7;k++){
     const u=x+.137*k,h=2.336+.22*Math.cos(j+k*.53),v=z+.061*Math.sin(k*2);
     B(u,3.48-h/2,v,.14,h,.053,tint,fabric);
     for(let l=0;l<3;l++)front(u,3.575-h+.137*l,v+.031,.141,.083,[pearl,sun,ink][l],fabric)
   }
   solid(x,z,2.116,.241,3.51,.934)
 }
 function lampStudy(x,z,k){
   const r=1.344,base=k%2?.496:.317;
   ring(x,base/2,z,r,base,sea,wood);
   ring(x,base,z,r+.027,.043,brass,metal);
   ring(x,.054,z,r+.004,.023,amber,lit);
   solid(x,z,2.65,2.65,base);
   if(k%3===0){
     stroke([x,base,z],[x,2.642,z],.049,brass,metal,8);
     for(let j=0;j<6;j++){
       const t=j*2.4,u=x+.639*Math.cos(t),v=z+.639*Math.sin(t),y=.993+.303*j;
       stroke([x,y-.267,z],[u,y,v],.024,brass,metal,6);
       spin(m,u,y,v,[[0,-.161],[.162,-.11],[.206,0],[.162,.11],[0,.161]],j%2?amber:fog,lit,8)
     }
   }else if(k%3===1){
     for(const s of [-1,0,1]){
       const y=1.661-s*.413;
       stroke([x+.611*s,H,z],[x+.611*s,y+.54,z],.015,coal);
       spin(m,x+.611*s,y,z,[[.153,-.349],[.32,-.12],[.32,.232],[.071,.456],[.036,.553],[0,.553]],s===0?fog:amber,lit,10);
       for(let l=-1;l<=1;l++)ring(x+.611*s,y+.097*l,z,.329,.016,brass,metal,7)
     }
   }else{
     for(let j=0;j<24;j++){
       const a=j*pi/12,b=(j+1)*pi/12;
       const p=(v,r)=>[x+Math.cos(v)*r,1.747+Math.sin(v)*r,z+.151*Math.sin(v*3)];
       Q(p(a,1.009),p(b,1.009),p(b,.915),p(a,.915),brass,metal);
       Q(p(a,.915),p(b,.915),p(b,.861),p(a,.861),amber,lit)
     }
     for(const s of sides)stroke([x+s*.23,base,z],[x+s*.23,.876,z-.12*s],.036,coal)
   }
   solid(x,z,1.99,1.536,2.893,base)
 }
 function easel(x,z,idx){
   for(const s of sides)stroke([x+.87*s,.035,z+.04],[x+.18*s,2.616,z],.052,oak,wood,6);
   stroke([x,.032,z-.81],[x,2.431,z],.069,bark,wood,6);
   B(x,.883,z+.116,2.216,.104,.346,oak,wood);
   coastPrint(x,1.644,z+.106,2.017,1.31,idx%2===1);
   for(let j=0;j<3;j++)ring(x-.764+j*.107,.989,z+.251,.042,.106,palette[(idx+j)%6],plain,5);
   solid(x,z-.228,2.197,1.179,2.654);
   stool(x+.911,z+1.187,-1,sea)
 }
 if(id==='design'){
   if(i===0){
     c.point(-7,-2);
     reception(-8.81,-4.067,'设计委托','BREEZE   /   COMMISSIONS');
     salon(-8.7,4.937);
     for(let j=-1;j<=1;j++){
       lampStudy(8.413+j*2.976,-4.788,j+1);
       hanging(8.413+j*2.976,-7.837,j+1)
     }
     maquette(8.442,3.756,2)
   }else if(i===1){
     c.point(-7,3);
     for(const s of sides){
       for(let k=-1;k<=1;k++){
         maquette(8.694*s+k*1.351,k*6.193,k+(s>0?4:1));
         pendant(8.694*s+k*1.351,k*6.193,3.289,.674,k===0?brass:ink)
       }
       palm(13.211*s,6.428)
     }
   }else if(i===2){
     c.point(-8.771,2.488);
     c.sale('Loom','纺织工坊 · 试衣台',-8.771,4.058,pi,.8,['breeze','orchid','grove'],1.424,1);
     for(const s of sides){
       for(let j=-1;j<=1;j++)hanging(s*8.732+j*3.347,-8.43,1+j+(s===1?2:0));
       for(const x of [6.1,11.33])loom(s*x,-3.426,Math.floor(x)+s);
       const x=s*8.771;
       table(x,4.217,5.693,1.473);
       // The east bench still holds working fabric rolls. The west bench
       // supports the three finished items on their own garment stands.
       if(s>0)for(let j=-4;j<=4;j++){
         const u=x+j*.56;
         stroke([u,1.013,3.636],[u,1.013,4.812],.204,palette[j+4],fabric,10);
         stroke([u,1.013,3.604],[u,1.013,4.859],.086,oak,wood,7)
       }
       pendant(x,4.217,2.616,.498,sea)
     }
   }else if(i===3){
     c.point(6,2);
     for(const s of sides){
       feature(s*8.591,-8.138,'海岸蓝图','DRAFT   /   SCALE   1 : 500',true);
       for(const k of [-1,1]){
         mapTable(s*8.12,2.446+k*3.028,sea);
         pendant(s*8.12,2.446+k*3.028,2.731,.447,ink);
         for(const l of sides)stool(s*8.12+l*1.381,.708+k*3.028,1)
       }
       drawers(s*12.607,-4.682)
     }
   }else if(i===4){
     c.point(-5.511,1);
     c.sale('Lights','设计商店',-5.511,-.604,0,.91,['lamp','shell','soap'],.856,1,true);
     for(const s of sides){
       deck(s*8.709,0,10.68,18.211,ink);
       for(let k=-1;k<=1;k++){
         lampStudy(s*[5.841,8.714,11.584][k+1],k*5.913,k+(s===1?1:2));
         lampStudy(s*[11.603,12.713,5.519][k+1],k*5.913,k+(s===1?2:1))
       }
     }
   }else if(i===5){
     c.point(6,2);
     for(const s of sides){
       for(let j=-1;j<=1;j++){
         const u=s*(8.73+j*1.226),v=j*5.952;
         desk(u,v,'work');
         pendant(u,v,2.723,.498,sea)
       }
       palm(s*12.75,-5.132);palm(s*5.411,5.573)
     }
   }else if(i===6){
     c.point(-6,4);
     feature(-8.41,-7.863,'设计评审室','STUDIO   /   REVIEW',true);
     deck(-8.41,.328,11.561,8.477,sky);
     table(-8.41,.217,9.1,2.961,.823,bark);
     B(-8.41,.829,.217,8.63,.023,.761,ink,metal);
     for(const s of sides)for(let j=-2;j<=2;j++){
       const u=-8.41+j*1.675;
       stool(u,.217-s*1.871,s,sea);paper(u,.217-s*.869,.823);mug(u+.52,.823,.217-s*.861)
     }
     for(const j of [-1,0,1])pendant(-8.41+j*2.559,.217,2.627,.574,ink);
     salon(8.312,4.853,sea);maquette(8.312,-4.096,3)
   }else{
     c.point(-6,2);
     for(const s of sides){
       for(let j=-1;j<=1;j++){
         const u=s*8.852+3.468*j;
         easel(u,-6.483,1+j);easel(u,-.543,2+j);
         pendant(u,-3.474,3.266,.487,oak)
       }
       table(s*8.773,6.421,5.872,1.456);
       for(let k=-2;k<=2;k++){
         const u=s*8.773+k*1.127;
         paper(u,6.69);
         ring(u,.927,6.141,.097,.246,sea,plain,8);
         for(let j=-1;j<=1;j++)stroke([u,.94,6.141],[u+.094*j,1.288+.071*j,6.141],.016,bark,wood,4)
       }
     }
   }
   return
 }
 function playHouse(x,z,s){
   const tone=s>0?blue:pink;
   // An open gable so children and supervising adults share a clear view.
   for(const a of sides){
     B(x+a*2.848,1.18,z,.167,2.36,3.587,oak,wood);
     solid(x+a*2.848,z,.167,3.59,2.36);
     B(x+a*1.477,2.935,z,3.321,.188,3.923,tone,wood,0,[0,0,-a*.399]);
     solid(x+a*1.494,z,3,3.929,3.692,2.201);
     B(x+a*2.697,1.132,z+1.745,.586,2.264,.185,pearl,wood);
     solid(x+a*2.697,z+1.745,.586,.185,2.264)
   }
   B(x,1.183,z-1.719,5.602,2.366,.174,sky,wood);
   solid(x,z-1.719,5.602,.174,2.366);
   B(x,2.414,z+1.73,5.91,.177,.219,oak,wood);
   for(let j=-4;j<=4;j++){
     const h=.992-.148*Math.abs(j);
     B(x+j*.362,2.438+h/2,z+1.774,.157,h,.245,oak,wood)
   }
   label(x,2.496,z+1.914,s<0?'积木小屋':'扮演厨房',s<0?'PLAY   /   BUILD':'PLAY   /   COOK',2.173);
   coastPrint(x,1.638,z-1.597,3.315,1.141,s>0);
   if(s<0){
     for(let k=0;k<3;k++)for(let j=0;j<5-k;j++){
       B(x+(j-2+k*.5)*.533,.177+k*.354,z-.712,.515,.348,.381,palette[j+2*k],wood)
     }
     solid(x,z-.712,2.663,.402,1.068)
   }else{
     B(x,.43,z-.921,4.848,.86,1.063,oak,wood);
     for(let j=-1;j<=1;j++){
       B(x+j*1.579,.43,z-.383,1.477,.711,.063,fog);
       B(x+j*1.579,.713,z-.332,.434,.064,.052,brass,metal)
     }
     ring(x-1,.89,z-.921,.314,.049,coal,metal);
     ring(x-1,1.025,z-.921,.254,.227,sea,metal);
     B(x-.711,1.081,z-.921,.574,.063,.081,coal);
     B(x+1,.881,z-.921,1.155,.062,.687,sea,metal);
     stroke([x+1,.863,z-1.331],[x+1,1.348,z-1.331],.038);
     stroke([x+1,1.348,z-1.331],[x+1,1.348,z-.961],.038);
     solid(x,z-.921,4.85,1.197,1.349)
   }
 }
 function recliner(x,z,col){
   B(x,.216,z,.748,.432,1.663,oak,wood);
   B(x,.462,z+.363,.972,.172,1.372,col,fabric);
   B(x,.728,z-.732,.972,.176,1.236,col,fabric,0,[.491,0,0]);
   B(x,.999,z-1.031,.76,.173,.384,pearl,fabric,0,[.491,0,0]);
   for(const s of sides){
     B(x+s*.49,.506,z-.354,.072,.312,.081,bark,wood);
     B(x+s*.49,.698,z-.299,.119,.087,.951,oak,wood)
   }
   B(x,.586,z+.62,.953,.081,.441,sky,fabric);
   B(x,.629,z+.515,.955,.012,.041,pearl);
   solid(x,z,1.105,2.157,1.099)
 }
 if(id==='care'){
   if(i===0){
     c.point(-6,2);
     for(const s of sides){
       const x=8.503*s;
       deck(x,-4.461,10.126,9.032,s>0?sky:fog);
       playHouse(x,-5.69,s);
       childTable(x,3.728);
       sofa(x+3.049*s,7.229,1,s>0?sea:mint,3.777);
       pendant(x,3.728,2.956,.551,s>0?sun:blue);
       library(x-2.836*s,7.317,2,true)
     }
   }else{
     c.point(6,3);
     c.sale('Care','康体补给',7.557,2.772,-pi/2,.962,['water','kit'],.798,.985,true);
     c.service(10.745,2.256,'wellness','海风休息室 · 休养');
     for(const s of sides){
       const x=s*8.516;
       feature(x,-8.339,s<0?'静心花园':'海风休息室',s<0?'QUIET   /   GARDEN':'COVE   /   LOUNGE',s>0);
       deck(x,-1.553,10.58,8.31,s>0?sky:mint);
       for(let l=-1;l<=1;l++){
         const u=x+l*2.816;
         recliner(u,-.389,s>0?sea:fog);
         palm(u,-4.967,2.387-.431*l);
         pendant(u,-2.417,2.941,.519,oak);
         ring(u+.904,.242,-.326,.267,.484,oak,wood,10);
         mug(u+.904,.487,-.326);
         solid(u+.904,-.326,.56,.56,.604)
       }
       salon(x,6.41,s>0?sea:mint)
     }
   }
 }
}

// Sessions live inside the existing sheet. No per-world tick, save key, or global key handler.
function playQuarter(id,retry){
 const [job,title,guide,goal]={
   ocean:['reef','深海潜器 · 珊瑚监测','点按或拖动设定航点，也可用方向键操舵。在金环内停稳取样，碰到水母会损失 3 秒。',4],
   stage:['lantern','云帆剧场 · 星灯编舞','记住亮灯顺序，提示「轮到你」后依次点按灯区，或按数字 1–4。共三幕，错两次结束。',3],
   sport:['cliff','抱石馆 · 逐浪线','白色游标进入金色区间时点按岩壁或按空格抓握。连续攀上七个岩点，失手三次结束。',7]
 }[id];
 const fee=Citizen.catalog.jobs[job],left=()=>Math.max(0,Math.ceil((Citizen.profile.cooldowns[job]||0)-Citizen.now()));
 const terms=()=>left()?'练习模式 · '+fee.name+'奖励还需 '+left()+' 秒':'完成后 +'+fee.reward+' 岛币　·　精力 −'+fee.energy+'　饱腹 −'+fee.hunger;
 sheet('quarterGame',title,`<style>
 #sheet:has(#cqGame){width:min(94vw,660px);max-height:95dvh;background:#f8f8f2}
 #sheet:has(#cqGame) header{color:#133b55;background:inherit}
 #cqGame{outline:none;color:#183f5c}
 #cqGame canvas{display:block;width:100%;aspect-ratio:15/8;border-radius:14px;touch-action:none;cursor:crosshair}
 #cqGame .cqLine{display:flex;align-items:center;gap:10px;justify-content:space-between;margin-top:12px}
 #cqGame #cqInfo{font-size:14px;line-height:1.55;font-weight:600;overflow-wrap:anywhere}
 #cqGame #cqStart{background:#145f80;color:#fff;min-width:5.6em;flex:none;touch-action:manipulation}
 #cqGame #cqStart:hover{background:#0e4868}
 #cqGame #cqStart:disabled{opacity:.6}
 #cqGame #cqTerms{font-size:12px;line-height:1.5;color:#5b7180;margin-top:3px}
 #cqGame #cqGuide{font-size:14px;color:#39576d;margin:0 0 10px;line-height:1.55}
 @media(max-height:540px){
 #sheet:has(#cqGame) header{padding-block:6px}
 #sheet:has(#cqGame) header small{display:none}
 #sheet:has(#cqGame) h2{font-size:19px}
 #sheet:has(#cqGame) #content{padding-block:0 7px}
 #cqGame #cqGuide{font-size:12px;margin-bottom:5px}
 #cqGame .cqLine{margin-top:6px}
 #cqGame canvas{max-height:54dvh;width:auto;max-width:100%;height:auto;margin:auto}
 }
 </style><div id="cqGame" tabindex="0"><p id="cqGuide">${guide}</p>
 <canvas width="1200" height="640" aria-label="${title}" aria-describedby="cqGuide"></canvas>
 <div class="cqLine"><div><div id="cqInfo" role="status"></div><div id="cqTerms"></div></div>
 <button id="cqStart">开始挑战</button></div></div>`);
 const root=$('cqGame'),screen=root.querySelector('canvas'),info=$('cqInfo'),termsEl=$('cqTerms'),start=$('cqStart');
 const g=screen.getContext('2d'),{PI,sin,cos,hypot,min,max}=Math,W=600,H=320;
 const cap=(x,a,b)=>max(a,min(b,x));
 const focus=()=>root.focus({preventScroll:true});
 const online=()=>state.modal==='quarterGame'&&root.isConnected;
 const held=new Set();
 let t=0,score=0,miss=0,running=false,result='',last=0,timer=0,practice=false;
 g.scale(2,2);g.lineCap='round';g.lineJoin='round';g.textAlign='center';g.textBaseline='middle';
 function sky(a,b){
   const c=g.createLinearGradient(0,0,0,H);c.addColorStop(0,a);c.addColorStop(1,b);
   g.fillStyle=c;g.fillRect(0,0,W,H)
 }
 function line(c,w,...xy){
   g.strokeStyle=c;g.lineWidth=w;g.beginPath();
   for(let j=0;j<xy.length;j+=2)g.lineTo(xy[j],xy[j+1]);
   g.stroke()
 }
 function area(c,...xy){
   g.fillStyle=c;g.beginPath();
   for(let j=0;j<xy.length;j+=2)g.lineTo(xy[j],xy[j+1]);
   g.closePath();g.fill()
 }
 function box(x,y,w,h,r,c){
   g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
 }
 function dot(x,y,r,c,h=r){
   g.beginPath();g.ellipse(x,y,r,h,0,0,PI*2);g.fillStyle=c;g.fill()
 }
 function arc(x,y,r,c,w=2,f=1){
   g.strokeStyle=c;g.lineWidth=w;g.beginPath();if(f>=1)g.ellipse(x,y,r,r,0,0,PI*2);else g.arc(x,y,r,-PI/2,PI*(f*2-.5));g.stroke()
 }
 function label(x,y,txt,c='#faf9e9',size=18){
   g.fillStyle=c;g.font='600 '+size+'px "PingFang SC", system-ui, sans-serif';g.fillText(txt,x,y)
 }
 function status(s){if(info.textContent!==s)info.textContent=s}
 function hud(a,b){
   box(14,12,170,36,18,'#04192abf');label(99,30,a);
   box(416,12,170,36,18,'#04192abf');label(501,30,b,'#ffe6ab')
 }
 function finish(won,text){
   if(!running)return;
   running=false;held.clear();clearTimeout(timer);result=text;
   start.hidden=false;start.textContent='再来一局';
   if(!won||practice){status(won?'练习完成 · 本局不重复发奖':text);termsEl.textContent=terms();return}
   start.disabled=true;status('挑战完成，正在结算…');
   Citizen.act('job',{id:job}).then(r=>{
     if(!online())return;
     start.disabled=false;
     if(r.ok){status(fee.name+'完成 · +'+fee.reward+' 岛币');chime()}
     else status(r.code==='COOLDOWN'?'已完成 · 这轮奖励已领取':r.message);
     termsEl.textContent=left()?'距下次奖励约 '+left()+' 秒，可继续练习':terms()
   })
 }
 function ocean(){
   // A damped thruster tracks the last waypoint. Keyboard input disengages station-keeping.
   const samples=[[160,203],[323,85],[506,212],[350,258]];
   let x=48,y=110,vx=0,vy=0,target=null,hold=0,seconds=32,invuln=0;
   const jelly=i=>[225+191*i+27*cos(t*1.11+i),165+82*sin(t*1.48+3*i)];
   const aim=(a,b)=>target=[a,b];
   function update(dt){
     const dx=+held.has('ArrowRight')-held.has('ArrowLeft'),dy=+held.has('ArrowDown')-held.has('ArrowUp');
     if(dx||dy)target=null;
     const ux=target?cap((target[0]-x)*4,-146,146):dx*143,uy=target?cap((target[1]-y)*4,-146,146):dy*143;
     const k=1-Math.exp(-dt*6);
     vx+=(ux+sin(y*.026+t)*17-vx)*k;vy+=(uy+cos(x*.015-t)*12-vy)*k;
     x=cap(x+vx*dt,23,577);y=cap(y+vy*dt,61,289);
     seconds-=dt;invuln=max(0,invuln-dt);
     for(let i=0;i<2;i++){
       const [a,b]=jelly(i);
       if(!invuln&&hypot(a-x,b-y)<31){seconds-=3;invuln=1.6;vx=(x<a?-1:1)*172;hold=0}
     }
     if(seconds<=0){finish(false,'到达返航时间');return}
     const [a,b]=samples[score];
     hold=hypot(x-a,y-b)<25&&hypot(vx,vy)<38?hold+dt:0;
     if(hold>.71){hold=0;if(++score===goal){finish(true,'珊瑚图谱已记录');return}}
     status(invuln>1?'触碰水母 · −3 秒':hold?'保持悬停 · 采样中':'驶入第 '+(score+1)+' 个金环，等待采样')
   }
   function paint(){
     sky('#136d8d','#03162c');
     for(let i=0;i<7;i++){
       const a=41+i*96+19*sin(t*.4+i*31);
       const sun=g.createLinearGradient(0,0,0,260);
       sun.addColorStop(0,'#99e8ff25');sun.addColorStop(1,'#99e8ff00');
       area(sun,a,0,a+14,0,a-60,H,a-185,H)
     }
     for(let i=0;i<70;i++)dot((i*173+6*sin(i+t))%600,320-((i*103+t*(5+i%9))%320),i%3*.57+.55,'#d2ffff65');
     for(let i=0;i<14;i++){
       const a=i*47,b=289+14*sin(i*6.9);
       dot(a,b+50,61,'#092f40',69)
     }
     for(let i=0;i<14;i++){
       const a=i*47,b=289+14*sin(i*6.9);
       for(let j=-1;j<=1;j++){
         const c=i%2?'#ba6462':'#498e88',v=a+j*12,h=b-15-11*cos(i*43+j);
         line(c,5,a,b+12,v,h,v+4,h-9);line(c,3,v,h,v-7,h-3,v-7,h-10)
       }
       dot(a,b+31,46,'#072432',30);
       for(let k=-3;k<4;k++)dot(a+6*k,b+9+k*k*.74,1+sin(k*i)*.46,'#18516a')
     }
     for(let j=0;j<6;j++){
       const a=(j*24+22*(j%2)+t*14)%640-20,b=89+j*8+4*sin(j+t*2);
       area('#61b3c180',a-6,b,a-15,b-4,a-15,b+4);dot(a,b,9,'#61b3c180',3)
     }
     samples.forEach(([a,b],i)=>{
       dot(a,b,17,'#153c54d9');
       const color=i===score?'#ffda7c':i<score?'#80f3ca':'#96bfcb';
       arc(a,b,i===score?24+2*sin(t*4):15,color,i===score?3:1.5);
       label(a,b,i<score?'✓':i+1,color);
       if(i===score&&hold)arc(a,b,30,'#7affdb',5,hold/.71)
     });
     for(let i=0;i<2;i++){
       const [a,b]=jelly(i);
       for(let j=-2;j<=2;j++)line('#ffb8d4cd',2,a+j*6,b,a+j*6+4*sin(t*3+j),b+12,a+j*6+4*cos(t*4+j),b+23);
       dot(a,b,18,'#ee89ae88',13);dot(a-5,b-4,7,'#ffc1d7a8',4);
       line('#ffc1ac',3,a-16,b+5,a,b+2,a+16,b+5)
     }
     if(target){line('#c3ffff55',1.5,x,y,...target);arc(...target,6,'#fffad0')}
     g.save();g.translate(x,y);g.rotate(vy*.0017);if(vx< -4)g.scale(-1,1);
     area('#fff2ac2f',9,-4,80,-24,80,24,9,3);
     box(-22,-9,11,18,4,'#6eabbc');box(-13,-14,16,7,3,'#ffad42');
     box(-17,-11,34,22,10,invuln>.9?'#ff7869':'#ffd682');line('#8eb2c9',3,-12,14,12,14);
     dot(5,-1,9,'#133f5b');dot(6,-2,6,'#57c9df');dot(8,-4,2,'#fff8d3');
     g.restore();hud('采样    '+score+' / 4','返航    '+Math.ceil(max(0,seconds))+' s')
   }
   return {update,paint,tap:aim,drag:aim}
 }
 function stage(){
   const colors=['#70d2fa','#ffb396','#a699ff','#6cdebf'],lamps=['蓝','橙','紫','绿'];
   const cues=[Math.floor(Math.random()*4)];
   while(cues.length<5)cues.push((cues.at(-1)+1+Math.floor(Math.random()*3))%4);
   let begin=.45,take=0,spot=-1,until=0,watch=true,wrong=false;
   const pace=()=>.88-score*.085;
   function update(){
     if(!watch){
       if(t>until)spot=-1;
       return
     }
     if(t<begin){if(t>until)spot=-1;return}
     const u=(t-begin)/pace(),n=Math.floor(u);
     if(n>=score+3){spot=-1;watch=false;status('轮到你了 · 依次点按四个灯区');return}
     spot=u-n<.76?cues[n]:-1;wrong=false;
     status('记住灯光 · 第 '+(n+1)+' 拍')
   }
   function press(k){
     if(watch||!running||k<0||k>3)return;
     spot=k;until=t+.28;wrong=cues[take]!==k;
     if(wrong){
       if(++miss>=2){finish(false,'这次没对上灯光');return}
       status('灯序有误 · 本幕重放一次')
     }else{
       if(++take<score+3){status('接着点亮第 '+(take+1)+' 拍');return}
       if(++score===goal){finish(true,'三幕圆满谢幕');return}
       status('本幕通过 · 下一幕多一拍')
     }
     take=0;begin=t+1.16;watch=true
   }
   function paint(){
     sky('#101a35','#274b70');
     for(let i=0;i<34;i++)dot(27+i*47%545,57+i*71%121,1.12+sin(t*2+i)*.76,'#fff8cd9a');
     for(let j of [1,-1]){
       g.save();if(j<0){g.translate(600,0);g.scale(-1,1)}
       for(let i=0;i<5;i++)area(i%2?'#324b70':'#233658',i*16,0,i*16+16,0,13+i*4,134,25+i*5,223,i*4,223,3+i*4,134);
       g.restore()
     }
     for(let i=0;i<3;i++)dot(300,224-i*6,258-i*13,i%2?'#243b59':'#6f92af',26);
     const active=score===goal;
     for(let j=0;j<4;j++){
       const x=j*150+75,c=colors[j],lit=spot===j||active||!running&&!result;
       box(x-21,40,42,24,5,'#152539');box(x-17,60,34,6,3,c);
       if(lit){
         const light=g.createLinearGradient(0,63,0,233);
         light.addColorStop(0,c+'fb');light.addColorStop(1,c+'25');
         area(light,x-15,64,x+15,64,x+66,215,x-66,215);
         dot(x,215,65,c+'88',14);dot(x,215,46,'#fffde558',7);
         arc(x,114,21,'#ffffffd0',1.5);
         label(x,114,j+1,'#fff',23)
       }
       // Four dancers move independently under the cues.
       const sway=sin(t*3+j*1.5),cx=x+8*sway,pulse=lit?1:0,dress=lit?c:'#44638b',skin='#ffcfb4';
       const l=172-28*pulse+6*sway,r=176-32*pulse-6*sway;
       line('#0e1c36',6,x-14,213,x-7,199,cx,183,x+7,200,x+14,213);
       line(skin,3.6,cx-27,l,cx-17,l+5,cx-6,166,cx+6,166,cx+18,r+5,cx+25,r);
       area(dress,cx-9,163,cx+9,163,cx+5,178,cx+10,186,cx-9,186,cx-5,178);
       if(j%2===0)area(dress,cx-5,175,cx+5,175,cx+18+4*sway,193,cx-17+4*sway,193);
       line('#ffdf93',1.8,cx-6,177,cx+6,177);
       dot(cx,154,7,skin,8.5);dot(cx-2,149,8,'#172439',5);
       if(!(j%2))dot(cx-6,145,5,'#172439')
       box(x-69,255,138,53,13,lit?c:'#152a45');
       label(x,282,(j+1)+'   '+lamps[j],lit?'#102544':c,21)
     }
     const n=min(goal+2,score+3);
     for(let k=0;k<n;k++){
       const x=300+24*(k-(n-1)/2);
       dot(x,32,7,score===goal||k<take?colors[cues[k]]:'#45617c');
       if(watch&&spot>=0&&Math.floor((t-begin)/pace())===k)dot(x,32,7,colors[spot])
     }
     hud('幕次    '+min(score+1,goal)+' / 3','失误    '+miss+' / 2');
     box(219,206,162,34,17,'#071327e0');
     label(300,223,score===goal?'谢幕':wrong?'重新排练':watch?(t<begin?'准备':'看灯序'):'轮到你',wrong?'#ffb6a4':'#f8f7db')
   }
   return {update,paint,tap:x=>press(Math.floor(x/150)),press}
 }
 function sport(){
   const route=[[61,175],[127,150],[190,171],[245,123],[320,135],[373,86],[441,115],[505,70]];
   const tone=['#527a98','#739ab4','#355978','#9fbace'];
   let mark=0,zone=0,startTime=0,lastTap=-1,from=0,lean=0;
   const tolerance=()=>.129-score*.0078;
   function update(){
     const dt=max(0,t-startTime-.21);
     mark=.5-.475*cos(dt*(3.37+score*.36));
     zone=score%2?.31:.72;
     lean+=(score-lean)*.35
   }
   function tap(){
     if(!running||t-lastTap<.28)return;
     lastTap=t;
     if(Math.abs(mark-zone)<=tolerance()){
       from=score;startTime=t;score++;
       if(score===goal){lean=score;finish(true,'逐浪线 · 顺利完攀');return}
       update();status('抓牢了 · 下一个岩点在'+(zone<.5?'左侧金区':'右侧金区'))
     }else if(++miss===3)finish(false,'握力耗尽 · 回到软垫');
     else status('失手一次 · 对准金区再抓')
   }
   function rock(x,y,s,c){
     g.save();g.translate(x,y);g.rotate(.34*cos(x+y));g.scale(s,s);
     dot(1,4,14,'#10233671',7);area(c,-13,0,-6,-7,8,-6,14,1,4,7,-10,6);
     area('#ffffff45',-13,0,-6,-7,8,-6,14,1,4,-1);
     dot(1,1,1.55,'#0f3345');g.restore()
   }
   function paint(){
     sky('#507694','#18364e');
     for(let j=0;j<6;j++){
       const a=j*109-19;
       area('#ffffff0b',a,0,a+41,154,a+110,0);
       line('#19365261',1,a,0,a+41,154,a+2,281);
       line('#a5d2df55',1,a+41,154,a+110,0)
     }
     for(let k=0;k<29;k++)for(let j=0;j<11;j++)dot(12+k*21,14+j*23,1.4,'#122a4180');
     for(let j=0;j<45;j++){
       const x=30+(j*79)%548,y=54+(j*37)%190;
       if(route.every(([a,b])=>hypot(x-a,y-b)>29))rock(x,y,.79+.25*cos(j),tone[j%4])
     }
     for(let i=0;i<route.length;i++){
       const [x,y]=route[i];
       if(i)line(i<=score?'#92ffe2aa':'#fbe6b166',2,...route[i-1],x,y);
       rock(x,y,1.13,i<=score?'#7bdec2':i===score+1?'#ffcf79':'#e8e4cb');
       if(i===score+1)arc(x,y,19+1.8*sin(t*4),'#ffdc81',2.7)
     }
     const a=route[from],b=route[score],u=cap(lean-from,0,1);
     const x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u,h=x+sin(t*2.3)*4;
     const ink='#0e2438',skin='#f0b387';
     // Harness follows the hips, independently of the upper body and feet.
     line('#d3deda',1.6,301,0,h-4,y+43,h+21,y+63,h+25,265);
     line(ink,9,h-25,y+67,h-24,y+49,h,y+43,h+23,y+53,h+10,y+71);
     line('#fff6da',5,h-33,y+66,h-24,y+67);line('#fff6da',5,h+10,y+71,h+20,y+71);
     line(skin,6,x,y,x-16,y+10,h-7,y+26,h+19,y+25,h+31,y+8+sin(t*3)*5);
     line('#ef865b',19,h,y+28,h,y+43);line(ink,6,h-9,y+43,h+9,y+43);
     dot(h,y+14,9,skin);dot(h,y+11,10,'#f5b84e',6);
     box(0,258,600,62,0,'#0b2035');box(34,283,532,12,6,'#3a5c7a');
     box(34+532*(zone-tolerance()),277,1064*tolerance(),24,10,'#f8c361');
     box(30+532*mark,269,8,40,4,'#fff');hud('岩点    '+score+' / 7','失手    '+miss+' / 3')
   }
   update();return {update,paint,tap}
 }
 const mode=({ocean,stage,sport})[id]();
 function draw(){
   mode.paint();
   if(result){
     box(121,126,358,65,25,'#071b31ed');
     label(300,158,result,score===goal?'#9dffe2':'#ffe8b8',26)
   }
 }
 function frame(){
   if(!online()||!running)return;
   const now=performance.now(),dt=cap((now-last)*.001,0,.075);last=now;
   if(!document.hidden){t+=dt;mode.update(dt);draw()}else held.clear();
   if(running)timer=setTimeout(frame,30)
 }
 function play(){
   if(!online()||running||start.disabled)return;
   if(result){playQuarter(id,true);return}
   practice=left()>0;running=true;start.hidden=true;termsEl.textContent=practice?'练习模式 · 本局不消耗体力，也不结算岛币':terms();focus();
   last=performance.now();frame()
 }
 function act(e){
   if(!running||!online()||e.isPrimary===false||e.button>0)return;
   const down=e.type==='pointerdown';
   if(!down&&(!mode.drag||!screen.hasPointerCapture(e.pointerId)))return;
   if(down){focus();if(mode.drag&&e.isTrusted)screen.setPointerCapture(e.pointerId)}
   const r=screen.getBoundingClientRect();
   (down?mode.tap:mode.drag)((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height);
   if(!running)draw()
 }
 start.onclick=play;screen.onpointerdown=screen.onpointermove=act;
 root.onkeydown=e=>{
   if(e.metaKey||e.altKey||e.ctrlKey)return;
   const k=e.code;
   if(!/^(Space|Enter|Arrow(Up|Down|Left|Right)|(Digit|Numpad)[1-4])$/.test(k))return;
   e.preventDefault();if(e.repeat)return;
   if(!running){if(k==='Space'||k==='Enter')play();return}
   if(k.startsWith('Arrow'))held.add(k);
   else if(mode.press&&/^[1-4]$/.test(k.at(-1)))mode.press(Number(k.at(-1))-1);
   else if(id==='sport'&&(k==='Space'||k==='Enter'))mode.tap();
   if(!running)draw()
 };
 root.onkeyup=e=>held.delete(e.code);
 root.onblur=()=>held.clear();
 // Escape, map key, a warp, opening another sheet and clicking × all detach this root.
 const stop=new MutationObserver(()=>{
   if(root.isConnected)return;
   stop.disconnect();clearTimeout(timer);running=false;held.clear()
 });
 stop.observe($('content'),{childList:true});
 status(({ocean:'32 秒 · 四处取样点',stage:'三幕灯序 · 从三拍到五拍',sport:'逐浪线 · 七次抓握'})[id]);
 termsEl.textContent=terms();focus();draw();if(retry===true)play()
}


 function location(x,y,z){
   if(x<234||x>450||z< -492||z> -398)return '';
   for(const b of sites)if(abs(b.x-x)<b.w*.5&&abs(b.z-z)<14.7){
     const i=b.floorsY.findIndex(h=>abs(F+h-y)<1.65);
     if(i>=0)return b.title+'　'+(i+1)+'F · '+b.floors[i]
   }
   return y<5.2?'潮汐文化里':''
 }
 function stats(){
   let tris=0,draws=0,bytes=0;
   root.traverseVisible(o=>{if(!o.geometry)return;draws++;tris+=(o.geometry.index||o.geometry.attributes.position).count/3});
   root.traverse(o=>{const g=o.geometry;if(!g)return;for(let a of Object.values(g.attributes))bytes+=a.array.byteLength;bytes+=g.index?.array.byteLength||0});
   return {draws,tris,geometryMB:+(bytes/1048576).toFixed(2),volumes:volumes.length,actions:actions.length}
 }
 config.forEach(build);
 avenue();
 frame.copy(saved);
 root.visible=false;
 const horizon=packScene9.horizon(),prev=new V(1e6,0,0);
 let prior=-1,wasNight=null;
 function update(camera,q,force){
   const p=camera.position;
   if(abs(p.x-342)>889||abs(p.z-Z0)>824||p.y>817){root.visible=false;return}
   if(wasNight!==(nightMix.value>.018)){wasNight=nightMix.value>.018;for(const o of nightSheets)o.visible=wasNight}
   if(root.visible&&!horizon.moved(camera,force)&&prior===q&&prev.distanceToSquared(p)<.945)return;
   if(!root.visible)horizon.moved(camera,true);prior=q;prev.copy(p);root.visible=true;
   const r=q===0?.72:q===1?.862:1;
   for(const b of sites){
     const dx=b.x-p.x,dz=b.z-p.z,d=dx*dx+dz*dz+(p.y-10)**2*.542;
     b.g.visible=d<793*793&&!horizon.outside(dx,dz,43,true);
     if(!b.g.visible)continue;
     b.near.visible=d<(r*114+(b.near.visible?5:0))**2;
     b.far.visible=!b.near.visible;
     if(!b.near.visible)continue;
     b.porch.visible=d<(r*81)**2;
     const rangeToWall=max(0,abs(dx)-b.w/2)**2+max(0,abs(dz)-14)**2;
     for(const {g,h} of b.detail)g.visible=rangeToWall<(r*19+4)**2&&abs(p.y-(F+h))<(b.s>0&&h<3?6.2:3.84)
   }
   // OfficeObjects104 is loaded after these venues. Decode only a
   // visible room's immutable Blender fittings on its first visit.
   for(let slot of lazy1042)if(!slot.attached&&slot.b.g.visible&&slot.b.near.visible&&slot.g.visible){
      OfficeObjects104.attach(slot.g,slot.stack)(q>0);slot.attached=true
   }
   const range=(p.x-342)**2+(p.z-Z0)**2+(p.y-3)**2;
   promenades.visible=range<(r*192+46)**2;
   if(promenades.visible)for(let item of zones){
     item.g.visible=(item.x-p.x)**2+(item.z-p.z)**2+(p.y-3)**2<(item.r*r)**2
   }
 }
 detailCallbacks.push(update);
 return {walk1042,root,sites,actions,stations,volumes,reservation,stats,ride,location,directory,update,populate,planView}
})();
