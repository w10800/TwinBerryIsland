// Two joined public gardens. Coordinates are metres from the top of
// the street bridge. A single survey supplies the earth, winding paths,
// shoreline and plant roots. Model batches belong to CitySquares10.
function Ravine10(ctx){
 'use strict';
 const {m,far,fine,group,variant:k}=ctx;
 const {PI,cos,sin,abs,min,max,hypot,sqrt}=Math,tau=2*PI;
 const {frameMat:rock,travertine:limestone,ipe:timber,oak,plain,luminous:lit,
        brushed:metal,softGlass:glass,hash,smooth:S,lerp:L}=R8;
 const clamp=(x,l,h)=>max(l,min(h,x));
 const both=[-1,1],paths=[],sites=[],trees=[];
 const titles=['双汀镜湖','柳岸运河','云梯瀑谷','松屿曲溪','花田水湾','揽月水庭','帆影海角','云台叠园'];
 // Transects at 10,18,24,30,36,42,48,52 m. Centre and half-width
 // have independent profiles on either side of the road.
 const plans=[
  [[0,-1,-2,-1,1,2,1,0],[5,10,14,16.2,16,13,9,.47],[0,1,3,1,-2,-4,-3,-2],[5,6,10,12,10,11,7,.47],3.2,34,0x346767,0x369799,0x94aea0,0x668b62,0xf1cf94],
  [[0,0,0,0,0,0,0,0],[5.6,5.7,5.7,6,7,10,9,.37],[0,0,0,-1,-3,-4,-3,-2],[5.6,5.7,5.7,7,7,7,6,.33],2.47,28,0x35546c,0x478e99,0xccbeb0,0x5d897b,0xffde91],
  [[0,2,4,6,2,-4,-5,-5],[3.7,6,7,6,4,3.5,3.7,.34],[0,-2,-5,-4,-1,2,5,6],[3.7,4.7,6.2,4.3,3.8,5.5,4,.39],13.6,26,0x28554a,0x459b88,0x887765,0x457862,0xd6efc2],
  [[0,-3,-5,-3,2,6,5,4],[3.8,4.6,4.3,3.4,3.3,4.5,4,.31],[0,2,5,4,-1,-5,-3,-2],[3.8,4,5,3.4,3,5,4,.35],11.34,30,0x2f616a,0x428886,0x768577,0x447352,0xd7eeed],
  [[0,0,-2,-4,-5,-2,1,1],[4.31,4.8,7.8,9,6.7,5.7,4,.32],[0,-2,-4,-2,3,5,5,5],[4.31,7,8,7,5.3,6.8,4,.32],6.97,30,0x9c5062,0x558884,0xd6ab90,0x95a95d,0xfbd7cd],
  [[0,3,5,3,-1,-6,-7,-7],[4,5,8,9.6,8.5,7,5,.31],[0,-3,-6,-4,0,3,5,5],[4,5,8.4,7.7,4,7,5,.33],4.38,32,0x42586f,0x397a8d,0x879791,0x62846d,0xc7e6ff],
  [[0,-2,-2,0,2,4,3,1],[6,9,12,10.1,9.4,9.8,5,.35],[0,1,3,5,6,5,2,0],[6,10,9.3,7,6,8,5,.31],7.65,36,0x2b5f78,0x388daa,0xb6b7a7,0x629574,0xffcc95],
  [[0,1,1,1,-3,-5,-6,-5],[4.83,4.83,4.83,7.8,6,4.7,5,.33],[0,0,2,2,0,-4,-4,-3],[4.83,6.5,7.2,6,5.5,6,6,.4],9.3,28,0x456278,0x418b9a,0x99a7a0,0x689066,0xbbe6f8]
 ];
 const [xc,rw,xn,rn,relief,cross,accent,water,ash,grass,fire]=plans[k];
 const high=k===2||k===3||k===7,urban=k===1||k===7;
 const stone=0xd9cbb1,slate=0x354853,brass=0xac8656,cedar=0x946449,ivory=0xeee6d5;
 const title=titles[k],lake=-.764,walkWidth=urban?1.607:1.427;
 const earth=ctx.skin(.136),arches=ctx.skin(.189),canopies=ctx.skin(.147);
 const vertical=(p,h)=>[p[0],p[1]+h,p[2]];
 const mix=(a,b,t)=>[L(a[0],b[0],t),L(a[1],b[1],t),L(a[2],b[2],t)];
 const solid=(x,z,w,d,lo,hi,kind='post',a=0)=>ctx.box(x,z,w,d,lo,hi,kind,a);
 const spot=(key,x,y,z,yaw,label,fn)=>{
    const obj={key,x,y,z,yaw,label};sites.push(obj);
    ctx.action(x,y,z,2.038,label,fn);return obj
 };
 const P=(q,x,y,z,w,h,d,c,t=plain,az=0)=>q.panel(x,y,z,w,h,d,c,t,0,az?[0,az,0]:null);
 const dual=(a,b,c,d,col,material=plain)=>{m.face(a,b,c,d,col,material);far.face(a,b,c,d,col,plain)};
 const fix=(p,q,w,lo,hi,kind='rail')=>solid((p[0]+q[0])/2,(p[2]+q[2])/2,w,hypot(p[0]-q[0],p[2]-q[2])+.021,lo,hi,kind,Math.atan2(q[0]-p[0],q[2]-p[2]));
 const color=(c,t=1)=>new T.Color(c).multiplyScalar(t);
 const rand=(i,j)=>hash(131*k+i+934,j+177);
 function spline(line,t){
    const z=[10,18,24,30,36,42,48,52];
    if(t<=10)return line[0];if(t>=52)return line[7];
    let i=0;while(t>z[i+1])i++;
    const f=(t-z[i])/(z[i+1]-z[i]),a=line[i],b=line[i+1],c=line[max(0,i-1)],d=line[min(7,i+2)];
    return a+.5*f*((b-c)+f*(2*c-5*a+4*b-d+f*(3*(a-b)+d-c)))
 }
 // Shared low-cost water. The reflected sky gradient turns with the eye.
 // Street shadows, reed shallows and the daylight clock stay island-local.
 if(!Ravine10.water){
    const surface=R8.phong('城中溪谷 · 清流',0xffffff,117,0x9fc4ca,{vertexColors:true});
    surface.userData.islandLight=true;
    surface.customProgramCacheKey=()=>'ravinewater.1';
    surface.onBeforeCompile=s=>{
       Object.assign(s.uniforms,{rTime:waveTime,rNight:nightMix});
       s.vertexShader='varying vec3 rivWorld;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
          rivWorld=(modelMatrix*vec4(transformed,1.)).xyz;`);
       s.fragmentShader='varying vec3 rivWorld;uniform float rTime,rNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 ray=normalize(cameraPosition-rivWorld);
         vec2 p=rivWorld.xz;
         float w=sin(1.84*p.x-.79*p.y+.85*rTime)+.52*sin(3.72*p.y+.81*p.x-1.32*rTime);
         float v=cos(.92*p.x-1.21*p.y-.71*rTime)+.35*sin(6.78*p.x+.86*p.y+1.14*rTime);
         vec3 slope=normalize(cross(dFdx(rivWorld),dFdy(rivWorld)));
         float falls=1.-smoothstep(.17,.83,abs(slope.y));
         float view=clamp(ray.y+.046*v+.054*w,0.,1.);
         vec3 sky=mix(vec3(.43,.705,.879),vec3(.038,.093,.167),rNight);
         float gloss=pow(1.-view,2.)*.73+.096;
         float glint=smoothstep(1.59,2.018,w+v*.708);
         outgoingLight=mix(outgoingLight*.63+diffuseColor.rgb*(.28-.21*rNight),sky,gloss);
         outgoingLight+=vec3(.58,.75,.81)*glint*(.43-.276*rNight);
         float rush=.64+.19*sin(12.3*rivWorld.y+rTime*4.9+3.64*w)+.16*v;
         outgoingLight=mix(outgoingLight,vec3(.65,.89,.95)*rush*(1.-.667*rNight),falls);
         #include <opaque_fragment>`)
    };
    Ravine10.water=surface
 }
 const waterMat=Ravine10.water;
 const laneZ=s=>s>0?cross:([26,36,32,32,26,30,28,36][k]);
 function row(v){
    const s=v>0?1:-1,t=abs(v),bay=t<=52,bridge=t<=10;
    const cx=spline(s>0?xc:xn,t),r=max(.32,spline(s>0?rw:rn,t));
    const creek=bay?lake:0,center=[cx,bay?-1.133:0,v],map={s,t,v,cx,r};
    for(let e of both){
       const rim=cx+e*r;
       const ratio=clamp((t-10)/42,0,1),wave=sin(ratio*PI);
       const offset=urban?.69:.47+.103*sin(.222*t+1.828*k+e);
       let lane=L(rim*e+2.245,23.713,offset);
       lane=L(lane,20.04,1-S(18,28,t));
       lane=L(lane,11.883,S(42,52,t));
       lane=clamp(lane,e*rim+2.152,23.104);
       if(k===5&&t>42&&t<52)lane=max(lane,e*rim+2.427);
       const distance=abs(laneZ(s)-t);
       const grade=relief*(high?.534:.33)*S(16,33,t)*(1-S(37,52,t));
       let level=grade*(.933+.222*e*s*sin(k+1.1));
       const plateau=relief*(high?.104:.041);
       level=L(level,plateau,1-S(2,10,distance));
       if(t>=52||bridge)level=0;
       // Raised folds are set back from the water. Open buffers berth
       // the pavilion, protect the street and soften the outside edges.
       const lift=S(17,35,t)*(1-S(38,54,t));
       const shoulder=relief*lift*(.553+.409*sin(k*.847+e*s*1.421+.152*t)**2);
       const spur=high&&e===s?1.181:1;
       const ridge=max(level*.914,shoulder*spur);
       const edge=lane+walkWidth,inner=lane-walkWidth;
       const shelf=inner-e*rim;
       const ledge=bay?creek+.163+.07*wave:0;
       const raised=urban?max(0,level-.13):level*.587;
       const lands=[
          center,[rim,creek,v],[rim+e*min(.58,.318*shelf),ledge,v],
          [rim+e*.72*shelf,raised,v],[inner*e,level,v],
          [edge*e,level,v],[e*L(edge,27,.455),ridge,v],[e*L(edge,27,.796),ridge*.474,v],[e*27,0,v]
       ];
       if(t>=54){
          for(let p of lands)p[1]=0
       }
       if(s===1&&e===1&&t>=10&&t<=22){
          for(let j=4;j<lands.length;j++)lands[j][1]=0
       }
       const drop=(k===2||k===3||k===7),focus=k===2?40:k===3?42:46;
       if(drop&&e===-s&&abs(focus-t)<6){
          const peak=(s>0?1:.747)*(k===2?9.921:k===3?5.719:4.14);
          lands[3][1]+=peak*S(0,6,6-abs(focus-t))
       }
       map[e]=lands
    }
    return map
 }
 const rows=[];
 for(let z=-60;z<=60;z+=2)rows.push(row(z));
 const at=z=>rows[(z+60)/2];
 const lane=(p,e)=>mix(p[e][4],p[e][5],.5);
 // The grade of each approach is bounded independently of the
 // surrounding peaks, in both travel directions.
 for(const s of both)for(const e of both)for(let d of both){
    let u=d===1?10:54;
    for(let j=1;j<=22;j++){
       const a=at(s*u)[e],b=at(s*(u+2*d))[e];
       b[4][1]=b[5][1]=min(b[4][1],a[4][1]+.732);
       if(!high)b[3][1]=min(b[3][1],b[4][1]+.081);u+=2*d
    }
 }
 // The foreground and walking samples share one triangle diagonal. In
 // the far model a ribbon replaces the detailed shoulders and joints.
 for(let j=0;j<rows.length-1;j++){
    const p=rows[j],q=rows[j+1];
    const under=abs(p.v+q.v)<20,wet=p.t<=52&&q.t<=52;
    for(const e of both){
       const a=p[e],b=q[e];
       for(let i=0;i<8;i++){
          const A=a[i],B=b[i],C=b[i+1],D=a[i+1];
          earth(A,B,C,D);
          if(under&&i>2)continue;
          const sand=urban?ash:0xbcb196;
          let col=[water,sand,urban?0xb29672:0x7f9a65,ash,
             urban?0xc4a88b:0xd6c8ad,grass,grass,grass][i],mat=i===4?(urban?timber:limestone):i===1||urban&&i===2?rock:plain;
          if(min(p.t,q.t)>=54&&max(p.t,q.t)<=56){
             if(i<=4){col=0xd6c8ad;mat=limestone}
          }
          if(i<4&&!wet&&p.t>=56&&q.t>=56)col=grass;
          if(i===0&&wet){
             const shade=under?.267:p.t<14||q.t<14?.637:1;
             col=color(water,shade*.69);
             const a0=vertical(A,lake-A[1]+.012),b0=vertical(B,lake-B[1]+.012);
             const c0=vertical(C,.012),d0=vertical(D,.012);
             m.face(a0,b0,c0,d0,color(water,shade),waterMat);
             far.face(a0,b0,c0,d0,col)
          }
          if(high&&(i===2||i===3)&&max(a[3][1]-a[4][1],b[3][1]-b[4][1])>1.02){col=0x878980;mat=rock}
          const tint=i>=5?.82+.241*rand(31*j+e,i):1;
          m.face(A,B,C,D,color(col,tint),mat);
          if(i===4&&!under&&min(p.t,q.t)>=10&&max(p.t,q.t)<=54){
             for(let s of [0,1]){
                const a=s?D:A,b=s?C:B;
                const c=s?B:C,d=s?A:D;
                m.face(vertical(a,.015),vertical(b,.015),vertical(mix(b,c,.066),.015),vertical(mix(a,d,.066),.015),s?slate:cedar,timber)
             }
             fine.face(vertical(A,.016),vertical(D,.016),vertical(mix(D,C,.013),.016),vertical(mix(A,B,.013),.016),ash,limestone)
          }
       }
       if(!under&&(j%2===0||p.v===10)){
          const c=rows[j+(abs(p.v)===10||p.v===-12?1:2)][e];
          for(const [u,v,colour] of [[1,4,grass],[4,5,0xc6b59c],[5,6,grass],[6,8,grass]])far.face(a[u],c[u],c[v],a[v],colour);
          if(!wet)far.face(a[0],c[0],c[1],a[1],grass)
       }
    }
 }

 // Point-on-triangle height query. The water and bridges are separate
 // levels. Plant bases and step heights use the ruled landscape itself.
 function base(x,z){
    const i=clamp(Math.floor((z+60)/2),0,rows.length-2);
    const a=rows[i],b=rows[i+1],t=(z-a.v)*.5;
    const e=x>L(a.cx,b.cx,t)?1:-1;
    const A=a[e],B=b[e];
    for(let j=0;j<8;j++){
       const u=A[j],v=B[j],w=B[j+1],l=A[j+1];
       if(e*(x-L(l[0],w[0],t))>.00001)continue;
       const diag=L(u[0],w[0],t),h=L(u[1],w[1],t);
       return e*(x-diag)<0?h+(v[1]-w[1])*(x-diag)/(v[0]-w[0]):h+(l[1]-u[1])*(x-diag)/(l[0]-u[0])
    }
    return 0
 }
 const lamps=[];
 const lamp=(x,y,z,h=1.172,wide=.073)=>{
    P(m,x,y+h*.5,z,wide*1.5,h,wide*1.5,slate,metal);
    P(m,x,y+h+.082,z,wide*2.31,.18,wide*2.31,fire,lit);
    P(fine,x,y+h+.189,z,wide*2.99,.049,wide*2.99,brass,metal);
    solid(x,z,wide*1.87,wide*1.87,y-.052,y+h+.211);
    lamps.push([x,y+h+.082,z])
 };
 function guard(p,q,j,h=1.084,heavy=false){
    const a=vertical(p,h),b=vertical(q,h);
    m.face(a,b,vertical(b,-.123),vertical(a,-.123),urban?slate:cedar,timber);
    m.face(vertical(a,-.14),vertical(b,-.14),vertical(b,-.184),vertical(a,-.184),fire,lit);
    fix(p,q,.138,min(p[1],q[1])-.052,max(p[1],q[1])+h,'rail');
    for(let y of [.314,.655])fine.pole(vertical(p,y),vertical(q,y),.022,brass,metal,5);
    fine.pole(a,b,.071,heavy?ash:brass,metal,7);
    P(m,p[0],p[1]+h*.5,p[2],.103,h,.103,heavy?brass:slate,metal);
    if(j%4===1)P(fine,a[0],a[1]+.101,a[2],.131,.227,.131,fire,lit)
 }
 const spans=[];
 for(let s of both){
    for(let j=0;j<18;j++)guard([-18+2*j,0,s*10.084],[-16+2*j,0,s*10.084],j,1.131,true);
    for(let e of both){
       lamp(e*18.031,0,s*10.108,1.426,.113);
       const segment=[[0,0,s*8.5],[e*20.04,0,s*8.5]];
       for(let t=10;t<=54;t+=2)segment.push(lane(at(s*t),e));
       segment.push([11.32*e,0,s*55],[0,0,s*55]);
       paths.push(segment);
       for(let t=16;t<=50;t+=8){
          const a=at(t*s),p=a[e][4];
          if(abs(t-laneZ(s))<4)continue;
          const x=p[0]+e*.081;
          lamp(x,p[1],p[2],.708+rand(43+t,e)*.29)
       }
    }
    const v0=laneZ(s),row=at(v0*s),left=lane(row,-1),right=lane(row,1);
    const n=20,beam=1.179,camber=1.183+.361*rand(68,s);
    const delta=[2.47,.741,1.956,-1.232,-2.143,2.286,-1.184,.706][k]*s;
    const line=[],pts=[],X0=left[0]+.989,X1=right[0]-.989;
    const curve=t=>{
       const shape=sin(PI*t);
       const x=L(X0,X1,t),y=L(left[1],right[1],t)+.109+camber*(k===1||k===7?min(1,shape*1.448):shape);
       const z=s*v0+delta*shape*(k%3?1:cos(PI*t));
       return [x,y,z]
    };
    for(let j=0;j<=n;j++){
       const p=curve(j/n),a=curve(j/n-.001),b=curve(j/n+.001),d=hypot(b[0]-a[0],b[2]-a[2]);
       const edge=r=>[p[0]-r*(b[2]-a[2])/d,p[1],p[2]+r*(b[0]-a[0])/d];
       pts.push(p);
       const width=beam+(k%2===0?.284:.069)*sin(PI*j/n)**2;
       line.push([edge(width),edge(-width)])
    }
    spans.push({s,pts,v0});paths.push([left,...pts,right]);
    for(let j=0;j<n;j++){
       const [a,d]=line[j],[b,c]=line[j+1];
       arches(a,b,c,d);
       const c1=k===3||k===2?0x986d47:urban?0xd0c7af:0xb79565;
       dual(a,b,c,d,c1,urban?limestone:timber);
       m.face(vertical(a,-.187),vertical(b,-.187),vertical(c,-.187),vertical(d,-.187),slate,metal);
       for(let h=0;h<2;h++){
          const u=line[j][h],v=line[j+1][h];
          m.face(u,v,vertical(v,-.213),vertical(u,-.213),accent,metal);
          if(j>=1&&j<n-1)guard(u,v,j,1.014);
          if(j===3||j===n-3||j===10&&k%2){
             const p=mix(u,pts[j],.274),floor=base(p[0],p[2])-.158,h=max(.107,p[1]-floor-.157);
             P(m,p[0],floor+h*.5,p[2],.284,h,.327,ash,rock);
             solid(p[0],p[2],.285,.325,floor,floor+h,'pier')
          }
       }
       if(j%2===0)for(let h=0;h<2;h++){
          const A=vertical(line[j][h],.925),B=vertical(line[j+2][h],.925);
          far.face(A,B,vertical(B,-.183),vertical(A,-.183),accent)
       }
       for(let i=0;i<4;i++){
          const a0=vertical(mix(a,b,i/4),.008),b0=vertical(mix(d,c,i/4),.008);
          const p=vertical(mix(a,b,i/4+.014),.008),q=vertical(mix(d,c,i/4+.014),.008);
          fine.face(a0,b0,q,p,0x685641,timber)
       }
    }
    // A shallow bow makes an uninterrupted structural ring below the deck.
    for(let h=0;h<2;h++)for(let j=0;j<n;j++){
       const u=line[j][h],v=line[j+1][h];
       const low=(p,j)=>vertical(p,-.292-.433*(1-sin(j*PI/n)));
       m.face(vertical(u,-.168),vertical(v,-.168),low(v,j+1),low(u,j),urban?accent:ash,rock);
       far.face(vertical(u,-.114),vertical(v,-.114),low(v,j+1),low(u,j),slate)
    }
 }
 // Open shelter over the long view. Only end columns land on the garden
 // path so one can walk across the court even during a photo session.
 function pavilion(s,id){
    const depth=s>0?4.872:4.381,width=s>0?6.616:5.68;
    const z0=56.719*s;
    const skin=canopies;
    const curve=(t,a)=>{
       const x=L(-width,width,t),y=3.45+[1.892*sin(PI*t)+.416*a,.292*cos(4*PI*t)-.34*a,
          2.287*(1-abs(t*2-1)),.743*(a>0?1-t:t)+.374,
          .963*(.56+.5*sin(3*PI*t))+.362*a,.91*sin(PI*t)-.478*cos(2*PI*t),
          2.187*(a>0?t:1-t)+.551*sin(t*PI),1.49*(1-abs(cos(PI*t)))+.417*a][id];
       const flared=k===4||k===5||k===0?.518*sin(t*PI):0;
       return [x,y,z0+a*(depth*.5+flared)]
    };
    for(let i=0;i<12;i++){
       const t=i/12,w=(i+1)/12,A=curve(t,-1),B=curve(w,-1),C=curve(w,1),D=curve(t,1);
       const col=id%2?accent:ivory;
       dual(A,B,C,D,col,i%4===1?metal:limestone);
       skin(A,B,C,D);
       fine.face(vertical(A,-.14),vertical(B,-.14),vertical(C,-.14),vertical(D,-.14),cedar,oak);
       for(const [a,b]of [[A,B],[D,C]]){
          m.face(a,b,vertical(b,-.142),vertical(a,-.142),accent,metal);
          m.face(vertical(a,-.112),vertical(b,-.112),vertical(b,-.149),vertical(a,-.149),fire,lit)
       }
       fine.pole(vertical(A,-.173),vertical(D,-.173),.064,brass,metal,6);
       if(i===1||i===10)for(const p of [A,D]){
          P(m,p[0],p[1]*.5,p[2],.204,p[1],.204,slate,metal);
          solid(p[0],p[2],.207,.207,0,p[1])
       }
    }
    for(let j of [-1,0,1]){
       const x=j*2.811,z=z0+.841*s;
       P(m,x,.293,z,2.497,.57,.727,0x997558,timber);
       P(m,x,.812,z+s*.36,2.488,.592,.121,accent,plain);
       solid(x,z,2.49,.836,0,1.095,'bench');
       for(let p=0;p<5;p++)P(fine,x,.589,z+(p-2)*.143,2.5,.038,.12,0xc6a17d,timber);
       for(let p of [-1,1])P(fine,x+p*.577,.867,z+.23*s,.994,.471,.183,ivory,R8.wool)
    }
 }
 pavilion(-1,(k+3)%8);
 // A sheltered produce kiosk directly beside the east promenade.
 const kioskX=23.256,kioskZ=16.317;
 const goods=[['water','tea','cake'],['coffee','bun','milk'],['tea','berry','socks'],['water','towel','jam'],
    ['flowers','juice','postcard'],['tea','soap','shell'],['juice','sunscreen','water'],['coffee','loaf','postcard']][k];
 P(m,kioskX,.541,kioskZ,3.244,1.082,1.066,accent,timber);
 P(m,kioskX,1.116,kioskZ,3.441,.076,1.188,ivory,limestone);
 solid(kioskX,kioskZ,3.442,1.19,0,1.154,'counter');
 for(let i=-5;i<=5;i++)P(fine,kioskX+.246*i,.551,kioskZ+.544,.056,.921,.042,brass,metal);
 for(let j of both){
    const x=kioskX+j*1.838;
    P(m,x,1.533,kioskZ-.41,.138,3.066,.131,brass,metal);
    solid(x,kioskZ-.41,.14,.139,0,3.061,'post')
 }
 P(m,kioskX,3.125,kioskZ,4.331,.187,4.299,accent,metal);
 solid(kioskX,kioskZ,4.333,4.297,3.03,3.218,'roof');
 P(m,kioskX,3.037,kioskZ+2.163,4.24,.074,.081,fire,lit);
 for(let j of both){
    P(m,kioskX+j*1.121,.861,kioskZ-1.168,.873,1.721,.521,cedar,timber);
    solid(kioskX+j*1.121,kioskZ-1.168,.875,.521,0,1.732,'cabinet')
 }
 P(m,kioskX,2.579,kioskZ-1.814,3.014,.787,.103,slate,metal);
 solid(kioskX,kioskZ-1.814,3.018,.106,2.181,2.974,'sign');
 R8.plaque(group,kioskX,2.582,kioskZ-1.756,title,'WATER   /   GARDEN',2.57,0);
 const stock=goods.map((key,i)=>({key,x:(i-1)*.988,y:1.154,z:-.074,scale:.981}));
 const select=ctx.counter('园路小站',kioskX,0,kioskZ,0,stock);
 spot('shop',kioskX,0,18.326,0,'园路小站 · 选购',select);
 paths.push([[20.04,0,18],[kioskX,0,18.326]]);

 // Ground cover, shallow beaches and layered rock walls.
 function boulder(x,z,w,h,d,key,main=false){
    const y=base(x,z)-.083;
    const q=main?m:fine;
    const N=main?7:6,phase=rand(43,key)*tau;
    const pt=(i,j)=>{
       const a=i*tau/N+phase-.147*j,scale=(j?.656:1)*(.751+.374*rand(i%N,key));
       return [x+w*scale*cos(a),y+h*(j?.689+.235*rand(key,i%N):-.377),z+d*scale*sin(a)]
    };
    for(let i=0;i<N;i++){
       const p=pt(i,1),r=pt(i+1,1);
       q.face(pt(i,0),pt(i+1,0),r,p,0x777e73,rock);
       q.face(p,r,[x,y+h,z],p,0x979a87,rock);
       if(main)q.face(mix(pt(i,0),p,.71),mix(pt(i+1,0),r,.67),r,p,0x92978a,rock)
    }
    if(main){solid(x,z,1.56*w,1.52*d,y-.489,y+h*.81,'rock')}
 }
 if(high)for(let s of both){
    const focus=k===2?40:k===3?42:46;
    const bank=(v,j)=>at(v*s)[-s][j];
    for(let sector=-1;sector<=0;sector++){
       const v=focus+sector*2;
       const stream=(u,t)=>{
          const top=mix(bank(v,3),bank(v+2,3),u),foot=mix(bank(v,1),bank(v+2,1),u);
          return [L(top[0],foot[0]+.477*s,Math.pow(t,.698)),L(top[1]+.067,lake+.037,t*t),
             top[2]+.111*s*sin(t*5.34+u*7.221)*t]
       };
       for(let j=0;j<6;j++){
          const a=j/6,b=(j+1)/6;
          const A=stream(0,a),B=stream(0,b),C=stream(1,b),D=stream(1,a);
          m.face(A,B,C,D,0x9ccbce,waterMat);
          if(j%2===0)far.face(A,stream(0,b+1/6),stream(1,b+1/6),D,0x8fc8c9);
          for(let i=0;i<11;i++){
             const u=i*.09+.013,c=stream(u,a),d=stream(u,b);
             const x=.047*s,z=.014+.031*rand(i,34);
             fine.face([c[0]+x,c[1],c[2]],[d[0]+x,d[1],d[2]],[d[0]+x,d[1],d[2]+z],[c[0]+x,c[1],c[2]+z],
                i%3?0xb2d8d7:0xe7f4ed,glass)
          }
       }
       for(let i=0;i<12;i++){
          const p=stream(i/12,.999);
          fine.bulb(p[0]+s*rand(i,38)*.331,lake+.071,p[2],.382,.089,.137,0xdbefed,glass)
       }
    }
    for(let i of [-2,-1,1,2]){
       const p=mix(bank(focus+2*i,2),bank(focus+2*i,3),.297);
       boulder(p[0],p[2],.667,.887+rand(i,11),.747,i+9,true)
    }
 }
 // Places beyond the path, never on the sightline to the road.
 function spray(x,z,w,col,key,bloom=false){
    const y=base(x,z);
    for(let i=0;i<10;i++){
       const t=i*2.399+key*.761,r=.482+.519*rand(i,key);
       const dx=cos(t)*w*r,dz=sin(t)*w*r,h=w*(.397+rand(i,821)*.496);
       const u=[x+dx*.367+.14*dz,y+h*.741,z+dz*.367-.14*dx],v=[x+dx*.407-.176*dz,y+h*.794,z+dz*.407+.176*dx];
       const p=[x+.075*dx,y-.041,z+.075*dz],q=[x+dx,y+h*.668,z+dz];
       fine.face(p,u,q,v,i%3===1?0x86a871:grass,plain);
       if(bloom&&i%2===0){
          const d=[x+dx*.537,y+h+.109,z+dz*.537];
          fine.face(q,u,d,v,col,plain);
          for(let e of both)fine.face(d,[d[0]+.082*e,d[1]+.155,d[2]],
             [d[0]+.043,d[1]+.163,d[2]+.123*e],[d[0]-.046,d[1]+.086,d[2]+.068],col,plain)
       }
    }
 }
 for(let s of both)for(let e of both){
    // Native trees use the common town tree batch, with one registered
    // trunk per tree. No local foliage geometry is repeated at a distance.
    for(let j=0;j<9;j++){
       const t=14+5*j,v=s*(t+.63*rand(j,41*e));
       if(s===1&&e===1&&t<23)continue;
       const p=at((t-t%2)*s)[e],x=L(p[5][0],27*e,.468+.176*rand(j+32,e*13));
       const h=base(x,v),size=4.815+4.67*rand(j+25*k,e*10+s)+(high?.85:0);
       if(abs(x)>25.594||abs(x-p[5][0])<1.09)continue;
       trees.push([x,h,v,size,(j+k+(s>0?1:2))%4,rand(157,j+e)*tau])
    }
    for(let j=0;j<18;j++){
       const t=13+2.28*j,v=t*s,p=at(Math.round(t/2)*2*s)[e];
       if(abs(t-laneZ(s))<3.3||s>0&&e>0&&t<23)continue;
       const u=L(p[5][0],p[6][0],.261+.549*rand(j,64+s));
       const hue=[0xe69f9d,0xeee8df,0xaec3dd,0xd9ba83,0xd383a0,0xf1c959,0xeae2b9,0x996e9c][k];
       spray(u,v,.636+.426*rand(j,e+18),hue,j,k===4||j%4===1);
       if(j%2===0){
          const a=p[1][0]+e*.286;
          spray(a,v,.537,hue,18+j,j%3===0);
          if(!urban)boulder(a,v,.34,.27,.312,j)
       }
    }
    if(k===4||k===7||k===1){
       // Terraced planting rows on the outside bank follow each break
       // in grade instead of drawing straight through the mounded land.
       for(let t=22;t<=46;t+=2){
          const p=at(t*s)[e],q=at((t+2)*s)[e];
          const A=mix(p[5],p[6],.18),B=mix(p[5],p[6],.74),C=mix(q[5],q[6],.74),D=mix(q[5],q[6],.18);
          const tone=k!==4?0x597e54:[0xb56278,0xc68193,0xd6a455,0xab776c][Math.floor((t-22)/8)];
          dual(vertical(A,.116),vertical(B,.116),vertical(C,.116),vertical(D,.116),tone,plain);
          for(let i=0;i<5;i++){
             const u=i/5,v=u+.141;
             m.face(vertical(mix(A,D,u),.123),vertical(mix(B,C,u),.123),vertical(mix(B,C,v),.221),vertical(mix(A,D,v),.203),
                k===4?(i%2?0xecce9a:0xec88a4):leafTone(i),plain)
          }
       }
    }
    function leafTone(i){return i%2?0x628c52:0x8b9f69}
    for(let t=22;t<=48;t+=2){
       if(abs(t-laneZ(s))<=4)continue;
       const a=at(t*s)[e][1];
       for(let j=0;j<8;j++){
          const x=a[0]+e*rand(j,66)*.321,z=a[2]+(rand(j,t)-.5)*.878,h=.38+.566*rand(t,j);
          const p=[x,base(x,z)-.034,z],v=[x+.071*e,lake+h,z+.104];
          m.face(p,[x+.054,lake+.35*h,z+.059],v,[x-.032,lake+.389*h,z+.084],j%3?0x79a381:0xb6b977,plain);
          if(j%4===0)fine.pole([v[0],v[1]-.118,v[2]],v,.021,0x906047,timber,5)
       }
    }
 }
 // South court: open elliptical halo, urban folded arcade, hillside
 // timber shelter or a fan of broad tensile sails according to the town.
 function lookout(){
    const teeth=[20,10,12,9,14,18,10,10][k];
    const halo=k===0||k===4||k===5,steel=urban||k===6;
    const tip=(j,t)=>{
       const u=j/teeth,a=u*tau;
       if(halo){
          const r=t?2.457:6.81;
          return [r*sin(a),3.471+.86*t+.343*sin((k===4?5:2)*a),55.492+(t?1.289:3.186)*cos(a)]
       }
       const x=(u-.5)*(k===3?10:14);
       const y=k===1?.77*(1-abs(2*u-1)):k===2?1.931*sin(u*PI):k===3?.445*sin(u*tau):k===6?2.36*(t?u:1-u):.82*abs(sin(u*PI*3));
       return [x,3.468+y+.368*t,t?58.86:52.741+.44*sin(PI*u)]
    };
    for(let j=0;j<teeth;j++){
       const a=tip(j,0),b=tip(j+1,0),c=tip(j+1,1),d=tip(j,1);
       const col=j%3===0?accent:k===3?cedar:ivory;
       dual(a,b,c,d,col,steel?metal:limestone);canopies(a,b,c,d);
       m.face(a,b,vertical(b,-.146),vertical(a,-.146),accent,metal);
       m.face(c,d,vertical(d,-.147),vertical(c,-.147),fire,lit);
       fine.pole(vertical(a,-.067),vertical(d,-.067),.072,brass,metal,5);
       if(j===1||j===teeth-2){
          for(let p of halo?[tip(j===1?Math.round(teeth*.123):Math.round(teeth*.872),0),tip(j===1?Math.round(teeth*.38):Math.round(teeth*.62),0)]:[a,d]){
             P(m,p[0],p[1]*.5,p[2],.193,p[1],.193,slate,metal);
             solid(p[0],p[2],.194,.194,0,p[1])
          }
       }
    }
    for(let e of both){
       const x=e*3.24,z=57.138;
       P(m,x,.282,z,3.049,.539,.772,cedar,timber);
       P(m,x,.741,z+.393,3.036,.518,.126,accent,metal);
       solid(x,z,3.049,.93,0,1.01,'bench')
    }
 }
 lookout();
 for(const s of both)for(let e of both){
    const x=18.824*e,z=s*56.418;
    P(m,x,.284,z,5.34,.571,2.411,urban?ash:slate,rock);
    P(m,x,.586,z,5.147,.065,2.31,0x513e32,plain);solid(x,z,5.34,2.411,0,.662,'planter');
    for(let i=-3;i<=3;i++){
       const p=x+i*.697;
       for(let j=0;j<9;j++){
          const a=j*2.399,h=.91+.681*rand(j,i);
          fine.face([p,.588,z],[p+.26*cos(a),h-.078,z+.248*sin(a)], [p+.519*cos(a+.291),h,z+.522*sin(a+.291)],
             [p+.327*cos(a+.46),h-.047,z+.315*sin(a+.46)],j%2?grass:0x82a166,plain)
       }
    }
    lamp(x+e*3.418,0,z,1.938,.132)
 }


 // Independent leisure activities use only local transient state. A
 // resident may photograph the egret or pilot a model in the upper reach.
 const makeActor=(key,build)=>{
    if(!Ravine10[key]){
       const g=new T.Group(),q=R8.model(g,false);build(q,g);q.end();Ravine10[key]=g
    }
    const copy=Ravine10[key].clone(true);group.add(copy);return copy
 };
 const bird=makeActor('egret',(q,g)=>{
    q.bulb(0,0,0,.123,.12,.319,ivory,plain);
    q.pipe([[0,.033,.16],[0,.116,.281],[0,.088,.371]],.048,ivory,plain,5,6);
    q.bulb(0,.119,.377,.063,.069,.108,ivory,plain);
    q.pole([0,.117,.467],[0,.104,.68],.017,brass,metal,5);
    for(let e of both){
       q.pole([e*.041,-.059,-.143],[e*.064,-.087,-.665],.014,slate,metal,4);
       const wing=new T.Group(),w=R8.model(wing,false);g.add(wing);
       w.face([0,0,.198],[e*.494,.073,.171],[e*.743,.094,-.121],[0,0,-.23],ivory,plain);
       for(let j=0;j<7;j++)w.face([e*.389,.051,.128-j*.048],[e*(.817+.166*sin(j*.45)),.068,.087-j*.084],
          [e*(.81+.156*sin(j*.45)),.048,.018-j*.081],[e*.383,.051,.077-j*.051],j>4?0xcbd8de:ivory,plain);
       w.end()
    }
 });
 function glide(t){
    const a=t*.442+k;
    bird.position.set(3.089*sin(a),1.449+.329*cos(a*3),19.482+2.073*cos(a));
    bird.rotation.y=Math.atan2(3.089*cos(a),-2.073*sin(a));
    bird.children[0].rotation.z=.184+.451*sin(t*3.62);
    bird.children[1].rotation.z=-bird.children[0].rotation.z
 }
 const boat=makeActor('launch',q=>{
    for(let e of both){
       q.face([0,0,-.584],[.196*e,.073,-.393],[.217*e,.081,.248],[0,0,.631],0x9e4831,metal);
       q.face([0,.13,-.592],[.197*e,.163,-.426],[.22*e,.167,.255],[0,.151,.631],ivory,plain)
    }
    q.panel(0,.138,0,.369,.161,.711,0xc0804c,timber);
    q.panel(0,.271,-.114,.289,.14,.328,0x3a6473,metal);
    q.panel(0,.362,-.114,.323,.046,.368,ivory,plain);
    q.disc(0,.448,-.104,.026,.141,0xffdaa7,lit,6)
 });
 const gateV=laneZ(-1),startV=48.333,endV=gateV+3.78;
 const channel=(a,b)=>{
    const v=L(startV,endV,a),x=spline(xn,v)+b*max(.881,spline(rn,v)-.82);
    return [x,lake+.089,-v]
 };
 let driving=false;
 const gates=[.368,.672,.951].map((t,i)=>{
    const f=i===1?.481:-.377,p=channel(t,f);
    for(let e of both){
       fine.disc(p[0]+e*.877,p[1]+.059,p[2],.13,.301,i===1?accent:0xdd8443,metal,8);
       fine.disc(p[0]+e*.877,p[1]+.235,p[2],.081,.11,fire,lit,8)
    }
    return {t,f,p}
 });
 ctx.tick(t=>{
    glide(t);
    if(!driving)boat.position.set(...channel(.037,.106*sin(t*.39)));
    boat.rotation.z=.044*sin(2.856*t)
 });
 glide(0);boat.position.set(...channel(.037,0));
 const gaze=(from,to,f=58)=>Trips.gaze(ctx.at(...from),ctx.at(...to),f);
 const photo=name=>Trips.snapshot(ctx.name+' · '+name);
 const centre=spans.find(r=>r.s===1).pts[10];
 spot('watch',...centre,0,'白鹭追焦 · 寻找湖上的飞鸟',()=>{
    const q={title:'白鹭追焦',kind:'lakeLens100',zoom:0,shots:0};
    const eye=vertical(centre,1.609);
    const aim=()=>{
       const p=bird.position,dx=p.x-eye[0],dz=p.z-eye[2];
       return [Math.atan2(dx,-dz),Math.atan2(p.y-eye[1],hypot(dx,dz))]
    };
    const focus=()=>{[q.pan,q.tilt]=aim()};
    const locked=()=>{const [u,v]=aim();return hypot(q.pan-u,q.tilt-v)<.154};
    q.buttons=[['KeyQ','重新对焦',focus],['KeyC','换焦距',()=>q.zoom=1-q.zoom],
       ['Space','拍摄',()=>{if(locked())q.shots++;photo('白鹭追焦')},'main'],['KeyE','收镜',()=>Trips.leave()]];
    q.enter=focus;
    q.tick=(dt,j)=>{
       q.pan=clamp(q.pan+j.h*dt,-1.58,1.58);q.tilt=clamp(q.tilt+j.v*dt,-1.178,.636);
       Trips.status((locked()?'白鹭入镜':'寻找白鹭')+'  ·  清晰留影 '+q.shots+' 张','拖动跟拍 · Q 对焦 · C 变焦 · 空格拍摄',locked()?1:0)
    };
    q.lens=()=>gaze(eye,[eye[0]+sin(q.pan),eye[1]+Math.tan(q.tilt),eye[2]-cos(q.pan)],q.zoom?21:48);
    return Trips.begin(q)
 });
 spot('north',0,0,-55,PI,'遥控船 · 穿过三道灯标',()=>{
    const q={title:'航模穿门',kind:'lakeRest100',a:0,b:0,power:0,next:0,score:0};
    const reset=()=>{q.a=q.b=q.power=q.next=q.score=0};
    const target=()=>gates[min(2,q.next)];
    const move=()=>{if(q.a>=1)reset();q.power=.286};
    q.buttons=[['KeyQ','对准航门',()=>q.b=target().f],['Space',()=>q.a>=1?'再来一局':'前进',move,'main'],
       ['KeyF','留影',()=>photo('航模穿门')],['KeyE','靠岸',()=>Trips.leave()]];
    q.tick=(dt,j)=>{
       q.b=clamp(q.b-dt*j.h*.81,-.89,.89);
       q.power=max(0,q.power-dt*.126);q.a=min(1,q.a+dt*max(0,q.power+j.v*.22));
       while(q.next<3&&q.a>=target().t){
          if(abs(channel(target().t,q.b)[0]-target().p[0])<.819)q.score++;
          q.next++
       }
       const p=channel(q.a,q.b),t=channel(min(1,q.a+.02),q.b);
       boat.position.set(...p);boat.rotation.y=Math.atan2(t[0]-p[0],t[2]-p[2]);
       Trips.status('通过 '+q.score+' / 3　·　'+(q.a>=1?'已抵终点':'下一道灯标 '+min(3,q.next+1)),
          q.a>=1?'空格再玩 · E 离开':'A / D 转向 · Q 对准 · 按空格加速',q.a)
    };
    q.lens=()=>{
       const p=boat.position;
       gaze([p.x+.196,2.396,p.z-3.928],[p.x,lake+.081,p.z+1.262],58)
    };
    q.free=()=>{driving=false;boat.position.set(...channel(.037,0));boat.rotation.y=0};
    driving=true;return Trips.begin(q)
 });
 spot('south',0,0,55,0,'水岸观景台 · 坐看湖光',()=>{
    const q={title:title+' · 观景台',kind:'lakeRest100',lensFar:false};
    q.buttons=[['KeyC','换望远镜',()=>q.lensFar=!q.lensFar],['Space','拍照',()=>photo(title),'main'],['KeyE','起身',()=>Trips.leave()]];
    q.tick=(dt,j)=>{
       q.pan+=dt*j.h;q.tilt=clamp(q.tilt+dt*j.v,-1.16,.97);
       Trips.status(title,'轻拖环顾 · C 望远 · 空格留影')
    };
    q.lens=()=>gaze([0,1.469,55],[sin(q.pan),1.456+Math.tan(q.tilt),55-cos(q.pan)],q.lensFar?29:66);
    return Trips.begin(q)
 });
 return {paths,sites,trees,title,lamps}
}
