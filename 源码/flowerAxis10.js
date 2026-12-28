// 花汀云廊 · a chain of public gardens between the port and the upper quay.
// The geometry, on-foot routes and M map all use the same surveyed ribbons.
const FlowerAxis10=(()=>{
 'use strict';
 const {abs,sin,cos,PI,min,max,hypot,ceil,floor,sqrt,atan2}=Math,tau=2*PI;
 const {lerp:L,smooth:S,hash,model,group,plain,brushed:metal,luminous:lit,oak,travertine:stone,frameMat:slate}=R8;
 const root=group('云帆科创港 · 花汀云廊',scene),saved=frame.clone();setFrame();
 const land=groundY,bank=PearlBanks10.banks.find(b=>b.e<0);
 const routes=[],links={},trees=[],blooms=[],plots=[],lights=[],views=[],actions=[],pools=[],bays=[],bodies=[],patches=[];
 const H=21.744,sand=0xe4d9c6,cream=0xf4eee1,bronze=0xc69c63,teal=0x376467,stoneGrey=0x899390,
     ink=0x263e43,honey=0xffd69e,walnut=0xa47651,silver=0xc8cfca;
 const shade=(hex,p=1)=>new T.Color(hex).multiplyScalar(p);
 const D=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 const xyz=(x,z,y=H)=>({x,y,z}),arr=(p,h=0)=>[p.x,p.y+h,p.z];
 const aim=(a,b)=>atan2(b.x-a.x,a.z-b.z);
 const above=(a,d)=>[a[0],a[1]+d,a[2]];
 const lerp3=(a,b,t)=>[L(a[0],b[0],t),L(a[1],b[1],t),L(a[2],b[2],t)];
 const rim=(p,d=0,h=0)=>[p.x+d*p.nx,p.y+h,p.z+d*p.nz];
 const u0=(x,z,h)=>[x,h,z];
 function wall(x,z,w,d,lo,hi,k='rail',a=0){
    const b=block(x,z,w,d,a/rad,lo,hi,k);bodies.push(b);return b
 }
 function link(a,b,w,lo,hi,k='rail'){
    const d=hypot(a[0]-b[0],a[2]-b[2]);
    if(d>.006)wall((a[0]+b[0])*.5,(a[2]+b[2])*.5,w,d+.018,lo,hi,k,atan2(b[0]-a[0],b[2]-a[2]))
 }
 function glow(x,y,z,w=.592,h=.486,p=1.196){
    lights.push({x,y,z});Skyline9.lamp(x,y,z,w,h,p)
 }
 const far=model(group('石径与水庭',root),false),sculpt=model(group('构架与雕塑',root),true);
 const bands=[];
 function patch(x){
    const i=min(4,max(0,floor((x-3630)/99)));
    if(!bands[i]){
       const a=group('灯与坐凳',root),b=group('黄铜嵌条与花叶',a);
       const obj={x:3679+99*i,a,b,m:model(a,false),f:model(b,false)};
       bands[i]=obj;patches.push(obj)
    }
    return bands[i]
 }
 const segments=new Map();
 const key=(i,j)=>i*2048+j;
 function index(a,b,r){
    const dx=b.x-a.x,dz=b.z-a.z,inv=1/max(.00001,dx*dx+dz*dz);
    const s={x:a.x,z:a.z,dx,dz,inv,r};
    const p=r+12;
    for(let u=floor((min(a.x,b.x)-p)/24);u<=floor((max(a.x,b.x)+p)/24);u++)
    for(let v=floor((min(a.z,b.z)-p)/24);v<=floor((max(a.z,b.z)+p)/24);v++){
       const k=key(u,v);if(!segments.has(k))segments.set(k,[]);
       segments.get(k).push(s)
    }
 }
 function near(x,z,r=0){
    const q=segments.get(key(floor(x/24),floor(z/24)));if(!q)return false;
    for(let p of q){
       const u=x-p.x,v=z-p.z,t=clamp((u*p.dx+v*p.dz)*p.inv,0,1);
       if((u-t*p.dx)**2+(v-t*p.dz)**2<(p.r+r)**2)return true
    }
    return false
 }
 function garden(x,z,rx,rz){
    plots.push({x,z,rx,rz})
 }
 function inBeds(x,z,r=0){
    for(let a of plots)if(((x-a.x)/(r+a.rx))**2+((z-a.z)/(r+a.rz))**2<1)return true;
    return false
 }
 function reserved(x,z,r=0){
    if(x<3640-r||x>4120+r||z> -1286+r||z< -1510-r)return false;
    return near(x,z,r+1.126)||inBeds(x,z,r+.416)||bays.some(p=>(x-p.x)**2+(z-p.z)**2<(r+p.r)**2)
 }
 function curve(id,w,nodes,grade=.096,wood=false){
    const route={id,w,width:w,pts:[],len:0,wood},pts=route.pts;
    const v=new T.CatmullRomCurve3(nodes.map(([x,z,y=H])=>new V(x,y,z)),false,'centripetal');
    v.arcLengthDivisions=256;v.updateArcLengths();
    const n=ceil(v.getLength()/(wood?1.48:2.128)),skin=Skins10.create(0,0,0,wood?.372:.257);
    const lift=routes.length%9*.0037;
    for(let i=0;i<=n;i++){
       let u=i/n,q=v.getPointAt(u),a=v.getTangentAt(u),d=hypot(a.x,a.z);
       const p={x:q.x,z:q.z,nx:a.z/d,nz:-a.x/d,y:q.y+lift,l:0};
       const t=pts.at(-1);if(t)route.len+=D(t,p);
       p.l=route.len;
       const half=p.w=w*.5;
       for(let v of [-1,-.55,0,.55,1])p.y=max(p.y,land(q.x+p.nx*half*v,q.z+p.nz*half*v)+.063);
       pts.push(p)
    }
    // Limit changes of grade at the two quay landings. This also holds
    // the deck above the higher shoulder of the bank on both sides.
    for(let j=1;j<=n;j++)pts[j].y=max(pts[j].y,pts[j-1].y-grade*D(pts[j],pts[j-1]));
    for(let j=n;j;j--)pts[j-1].y=max(pts[j-1].y,pts[j].y-grade*D(pts[j-1],pts[j]));
    // Meet the *edge* of the sloping quay. Both approaches are oblique.
    // A square end or a shared centre height cuts across one lane at each
    // end. Taper each edge separately into the surveyed street surface.
    const quay=id==='west'||id==='museum';
    const shoulder=(x,z)=>{
       const p=bank.center(x,true);return {h:p.y,d:p.z-z-bank.UW}
    };
    const edgePoint=(p,d,h=0)=>{
       if(!quay)return rim(p,d,h);
       const x=p.x+d*p.nx,z=p.z+d*p.nz;
       if((id==='west'?p.l:route.len-p.l)>33)return rim(p,d,h);
       const v=shoulder(x,z);
       const y=min(p.y,v.h+.007+grade*max(0,v.d));
       return [x,y+h,z]
    };
    if(quay)for(let p of pts){
       const h=edgePoint(p,0)[1];
       if(h<p.y)p.y=h
    }
    for(let j=1;j<=n;j++){
       const a=pts[j-1],b=pts[j],w=a.w;
       const {m,f}=patch(a.x);
       index(a,b,w);
       const band=(kit,k,t,h,c,mat)=>kit.face(edgePoint(a,k,h),edgePoint(a,t,h),edgePoint(b,t,h),edgePoint(b,k,h),c,mat);
       // All layers trace the same diagonal as the physical surface.
       const A=edgePoint(a,-w),B=edgePoint(a,w),C=edgePoint(b,w),E=edgePoint(b,-w);
       const inside=u=>shoulder(u[0],u[2]).d;
       if(quay&&max(inside(A),inside(B),inside(C),inside(E))<-.05)continue;
       skin(A,B,C,E);
       far.face(A,B,C,E,shade(wood?0xb28660:sand,.966+.051*hash(j,127)),wood?R8.ipe:stone);
       for(let e of [-1,1]){
          const v=e*w;
          const P=edgePoint(a,v),Q=edgePoint(b,v);
          const setback=quay?min(inside(P),inside(Q)):Infinity;
          const ca=land(P[0],P[2]),cb=land(Q[0],Q[2]);
          const dark=wood?0x504942:0x9f9985;
          far.face(P,Q,above(Q,-.284),above(P,-.284),dark,plain);
          if(!wood&&min(ca,cb)<max(a.y,b.y)-.249){
             far.face(above(P,-.236),above(Q,-.236),above(Q,min(-.36,cb-b.y-.21)),above(P,min(-.36,ca-a.y-.21)),0x83796d,slate)
          }
          band(far,v,v-.346*e,.009,wood?0x536364:0xb4b0a3,plain);
          band(m,v-.453*e,v-.511*e,.015,teal,metal);
          band(f,v-.521*e,v-.555*e,.018,bronze,metal);
          const rail=wood?j>1&&j<n:max(a.y-ca,b.y-cb)>.824&&j>2&&j<n-2;
          if(rail&&setback>.347){
             const p=edgePoint(a,v-e*.08),q=edgePoint(b,v-e*.08);
             m.pole(p,above(p,1.041),.042,ink,metal,6);
             if(wood&&j===n-1)m.pole(q,above(q,1.041),.042,ink,metal,6);
             for(let h of [.193,.411,.623,.815])f.pole(above(p,h),above(q,h),.011,silver,metal,4);
             m.pole(above(p,1.027),above(q,1.027),.053,walnut,oak,8);
             m.pole(above(p,.957),above(q,.957),.017,honey,lit,5);
             link(p,q,.112,min(p[1],q[1])-.189,max(p[1],q[1])+1.068);
          }
          if(wood){
             m.face(above(P,-.131),above(Q,-.131),above(Q,-.168),above(P,-.168),bronze,metal);
             if(j%5===0&&setback>.479){
                const base=edgePoint(a,v*.681,-.214);
                if(base[1]-ca>.246){
                   const y0=land(base[0],base[2])-.247;
                   if(base[1]>y0)far.pole([base[0],y0,base[2]],base,.198,dark,plain,8);
                   if(base[1]>y0+.21)wall(base[0],base[2],.367,.367,y0,base[1],'pier')
                }
             }
          }
       }
       if(wood)far.face(above(A,-.281),above(E,-.281),above(C,-.281),above(B,-.281),ink,plain);
       const q=wood?5:1,edge=a.w-.368;
       for(let i=0;i<q;i++){
          const p=lerp3(edgePoint(a,-edge,.013),edgePoint(b,-edge,.013),i/q),v=lerp3(edgePoint(a,edge,.013),edgePoint(b,edge,.013),i/q);
          const u=.018/D(a,b);
          f.face(p,v,above(lerp3(v,C,u),.002),above(lerp3(p,E,u),.002),wood?0x765842:0xbcb6a9,plain)
       }
    }
    routes.push(route);links[id]=route;return route
 }
 const west=bank.center(3674.48,true),landing=bank.center(3977.842,true),A=PearlBanks10.city[4];
 const W=[3722,-1424],N=[3786,-1446],E=[3855,-1424],B=[3882,-1413],C=[3922,-1380],F=[4018,-1378],J=[4061,-1381];
 const P0=[3786,-1479],Q=[3859,-1447],U=[3786,-1392];
 const start=[west.x,west.z,west.y+.012];
 curve('west',5.26,[start,[3674.65,-1381.4,19.92],[3675,-1388,20.37],[3683,-1406],[3698,-1419],W],.101);
 curve('grove',4.234,[W,[3699,-1436],[3670,-1465],[3677,-1482],[3707,-1492],[3753,-1485],P0]);
 curve('gateNW',4.455,[[3792.31,-1497.38,21.77],[3789,-1488],P0]);
 curve('thicket',5.53,[P0,[3782,-1461],N]);
 curve('petalN',7.22,[W,[3741,-1430],[3763,-1441],N]);
 curve('lawn',4.55,[P0,[3808,-1467],[3829,-1455],Q]);
 curve('eastN',7.22,[N,[3810,-1444],[3832,-1432],E]);
 curve('petalS',6.81,[W,[3744,-1410],[3766,-1396],U]);
 curve('eastS',6.81,[U,[3814,-1394],[3834,-1409],E]);
 curve('gateN',5.15,[[3866,-1462.42,21.77],[3865,-1456],Q]);
 curve('bough',5.22,[Q,[3855,-1436],E]);
 curve('spine',8.281,[E,[3870,-1419],B]);
 curve('gateWest',4.827,[[3912.48,-1428.12,21.77],[3896,-1424],B]);
 curve('shade',7.925,[B,[3902,-1392],C]);
 curve('orchid',4.866,[E,[3854,-1396],[3864,-1376],[3892,-1369],C]);
 curve('sunrise',5.107,[[3950,-1421.16,21.741],[3945,-1400],C]);
 curve('arc',8.73,[C,[3951,-1375],[3973,-1379],[3997,-1383],F]);
 curve('gateEast',5.18,[[4034,-1392.22,21.77],[4030,-1386],F]);
 curve('east',6.661,[F,[4038,-1376],J]);
 curve('portal',6.96,[J,[4080,-1396],[4093,A.z], [4112.427,A.z,A.y+.018]]);
 curve('moon',5.67,[F,[4034,-1368],[4028,-1357],[4013,-1353.76]]);
 curve('museum',3.59,[[4013,-1353.76],[4006,-1348,21.723],[3994,-1346.11,20.931],[3981,-1340.43,19.964],
    [3976.75,-1331,19.35],[3976.331,-1316,18.59],[3977.113,-1300,18.224],[landing.x,landing.z,landing.y+.008]],.087,true);
 curve('azalea',4.966,[J,[4078,-1370],[4081,-1350],[4066,-1336],[4054,-1346],[4047,-1366],[4038,-1376]]);

 // Inlaid junction tables cover only the branching points. The ramp to
 // the museum and the turning head retain their original clear widths.
 const band=(p,q,u,v,c,mat,m=far)=>m.face(p,q,u,v,c,mat);
 const oval=(x,y,z,rx,rz,t)=>[x+rx*cos(t),y,z+rz*sin(t)];
 function disk(x,z,y,rx,rz,style=0,n=40){
    const top=Skins10.create(0,0,0,.436),{m,f}=patch(x),O=[x,y,z];
    const uv=(s,t,h=0)=>oval(x,y+h,z,rx*s,rz*s,t);
    for(let j=0;j<n;j++){
       const a=j*tau/n,b=(j+1)*tau/n,A=uv(1,a),B=uv(1,b);
       top(O,B,A);
       band(O,B,A,O,shade(style?0xd5cbb8:0xe2ddd1,.962+.042*hash(j,3)),stone);
       const h=min(-.32,land(A[0],A[2])-y-.213,land(B[0],B[2])-y-.213);
       band(A,B,above(B,h),above(A,h),0x978c7e,plain);
       for(let [s,r,k] of [[.981,.919,style?0x899f96:0x7e999d],[.89,.882,bronze]]){
          m.face(uv(s,a,.013),uv(s,b,.013),uv(r,b,.013),uv(r,a,.013),k,plain)
       }
       if(!style&&!(j%2)){
          const A=uv(.882,a,.012),B=uv(.53,a,.012),l=(b-a)*.033;
          f.face(A,uv(.882,a+l,.012),uv(.53,a+l,.012),B,0x9d947e,plain)
       }
    }
 }
 const Y0=H+.099,X0=3786,Z0=-1419;
 const Y1=H+.083,X1=3881,Z1=-1389.4;
 const Y2=H+.074,X2=4009,Z2=-1367;
 const Y3=H+.081,X3=3719,Z3=-1460;
 for(let p of [W,E,C,F,B,J,P0,N,U])disk(...p,H+.053, p===E||p===W?7.762:5.67, p===E?7.762:5.48);
 curve('westPool',5.623,[W,[3733,-1420],[3747,-1419]]);
 curve('eastPool',5.624,[E,[3839,-1422],[3825,-1419]]);
 curve('overture',4.98,[[3702,-1492],[3708,-1474],[3719,-1460],[3727,-1440],W]);
 curve('arbour',4.881,[[3754,-1484.5],[3749,-1467],[3741,-1451],[3741,-1430]]);
 curve('tea',4.36,[W,[3711,-1444],[3702,-1456],[3692,-1465],[3674,-1478]]);
 curve('veranda',4.34,[[3854,-1396],[3869,-1392],[3884,-1388],[3904,-1385],[3911,-1385.1]]);
 disk(X0,Z0,Y0,46.31,26.193,1,100);
 disk(X1,Z1,Y1,15.37,10.76,0,52);
 disk(X2,Z2,Y2,18.02,11.04,1,64);
 disk(X3,Z3,Y3,16.44,14.86,1,64);
 garden(X0,Z0,51.143,29.193);garden(X1,Z1,18,13.3);
 garden(X2,Z2,20.346,12.061);garden(X3,Z3,18.03,17.87);
 // The shallow pool is a physical bowl with a raised perimeter and a
 // non-blocking water line. Fine inlaid brass follows its stone courses.
 const clock0={value:0},pulse={value:0},bloom={value:0};
 const water=R8.phong('潋光 · 玻璃马赛克',0xffffff,144,0x9ce3db,{vertexColors:true,emissive:0x0a2428});
 water.customProgramCacheKey=()=>'aero/patina-water';
 water.onBeforeCompile=sh=>{
    sh.uniforms.faSeconds=clock0;sh.uniforms.faBurst=bloom;sh.uniforms.faNight=midnight9;sh.uniforms.faSky=solar9;
    sh.vertexShader='varying vec2 faP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n faP=position.xz-vec2(3786.,-1419.);');
    sh.fragmentShader='varying vec2 faP;uniform float faSeconds,faBurst,faNight;uniform vec3 faSky;\n'+sh.fragmentShader
       .replace('#include <color_fragment>',`#include <color_fragment>
       vec2 fp0=faP;
       float t0=faSeconds;
       vec2 w0=vec2(sin(dot(fp0,vec2(3.8,2.7))+1.91*t0),cos(dot(fp0,vec2(-3.7,6.1))-.73*t0));
       vec2 w1=vec2(cos(fp0.x*2.39+w0.y+t0),sin(fp0.y*2.1+w0.x-1.24*t0));
       float e0=abs(w0.x+w1.x*.64+w0.y*.42+w1.y*.52);
       diffuseColor.rgb*=.871+.104*e0;
       diffuseColor.rgb+=vec3(.086,.154,.132)*smoothstep(2.16,2.51,e0);
       float axial=length(fp0*vec2(.467,1.));
       diffuseColor.rgb+=vec3(.46,.32,.18)*faBurst*(1.-smoothstep(.24,1.87,abs(axial-(1.-faBurst)*17.)));`)
       .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       normal=normalize(normal+mat3(viewMatrix)*vec3(.035*(w0.x+w1.x),0.,.044*(w0.y+w1.y)));`)
       .replace('#include <opaque_fragment>',`
       // View-dependent grazing sheen, broken highlights below the flower,
       // and circular ripples centred on the actual nozzle landing points.
       vec3 eye0=cameraPosition-vec3(3786.,22.216,-1419.);
       vec3 view0=normalize(vec3(fp0.x,0.,fp0.y)-eye0);
       vec2 wav0=w0+w1*.683;
       vec3 refl0=reflect(view0,normalize(vec3(wav0.x*.023,1.,wav0.y*.022)));
       float fres0=pow(1.-clamp(abs(view0.y),0.,1.),2.75);
       vec3 sky0=mix(vec3(.39,.628,.766),vec3(.805,.457,.451),.824*(1.-smoothstep(.045,.334,faSky.y)));
       sky0=mix(sky0,vec3(.031,.091,.164),faNight);
       outgoingLight=mix(outgoingLight,sky0,.502*fres0);
       float away0=max(.001,dot(refl0.xz,refl0.xz));
       float along0=max(0.,-dot(refl0.xz,fp0)/away0);
       float top0=along0*refl0.y;
       float r0=length(fp0+refl0.xz*along0)+wav0.x*.457;
       float shade0=(1.-smoothstep(14.,16.,top0))*(1.-smoothstep(.95+.244*top0,2.436+.416*top0,r0));
       vec3 silk0=mix(vec3(.44,.38,.229),vec3(.737,.522,.218),faNight);
       outgoingLight=mix(outgoingLight,silk0,(.166+.193*fres0)*shade0*(.79+.17*wav0.y));
       float a0=clamp(floor((27.825-abs(fp0.x))/1.640867+.5),0.,15.);
       float b0=a0/15.;
       float spread0=1.569+.932*(.5+.5*cos(a0*1.782+sign(fp0.x)*.916+sign(fp0.y)*1.273));
       vec2 jet0=vec2(28.773-24.613*b0,5.021+5.991*sin((b0+.1)*1.324));
       vec2 delta0=abs(fp0)-jet0+vec2(.948,spread0);
       float ring0=length(delta0+.039*wav0);
       float foam0=(1.-smoothstep(.097,.387,ring0))*(.737+.177*wav0.x);
       float halo0=.5+.5*cos(ring0*22.4-7.45*t0);
       foam0+=.424*pow(halo0,4.)*(1.-smoothstep(.262,1.128,ring0));
       outgoingLight=mix(outgoingLight,vec3(.675,.862,.885),clamp(foam0,0.,1.)*(.678-.269*faNight));
       float beam0=length(abs(fp0)-jet0-vec2(.473,.873));
       outgoingLight+=faNight*(.134*vec3(.261,.82,.914)*max(0.,1.-beam0*.518)+vec3(.085,.223,.198)*(.341+.072*wav0.x));
       #include <opaque_fragment>`)
 };
 function basin(x,z,y,rx,rz){
    const h=y+.461,w=h-.088;
    const top=Skins10.create(0,0,0,.61),lip=Skins10.create(0,0,0,.63),{m,f}=patch(x),O=[x,w-.045,z];
    const uv=(j,u,d=0)=>{
       const a=j*tau/88,shape=1+.045*sin(a*3)-.031*cos(a*2)+.014*sin(a*6);
       return [x+cos(a)*(rx*shape+u),h+d,z+sin(a)*(rz*shape+u)]
    };
    for(let j=0;j<88;j++){
       const a=uv(j,.5),b=uv(j+1,.5),c=uv(j+1,-.23),d=uv(j,-.23);
       lip(a,b,c,d);
       band(a,b,c,d,j%4?0xf1e6cd:0xddd3c3,stone);
       band(a,b,above(b,-.524),above(a,-.524),0x435958,slate);
       band(d,c,above(c,-.216),above(d,-.216),0xa4744c,metal);
       const p=above(c,-.088),q=above(d,-.088);
       top(O,p,q);
       band(O,p,q,O,0x409c99,water);
       link(uv(j,.104),uv(j+1,.104),.761,y-.101,h,'poolRim');
       m.face(uv(j,.509,-.113),uv(j+1,.509,-.113),uv(j+1,.509,-.157),uv(j,.509,-.157),honey,lit);
       m.face(uv(j,-.193,.007),uv(j+1,-.193,.007),uv(j+1,-.115,.007),uv(j,-.115,.007),bronze,metal);
       for(let i of [0,1,2,3,4]){
          let k=i*.986+.967;
          m.face(uv(j,k,.013-.461),uv(j+1,k,.013-.461),uv(j+1,k+.032,.013-.461),uv(j,k+.032,.013-.461),i%2?0xadad9d:0xba9f78,plain)
       }
       f.pole(above(a,.007),above(d,.007),.013,0xb7ad96,plain,4);
       if(j%6===0)glow(a[0],a[1]-.134,a[2],.692,.31,1.141)
    }
    pools.push({x,z,y:h,rx,rz});return w
 }
 const W0=basin(X0,Z0,Y0,34.96,15.738);
 // Folded petals. Each shell has two curved faces and a raised spine.
 // A separate sampled collision surface follows each half instead of
 // boxing the projected footprint or cutting off an entire view.
 const pearl=R8.phong('贝母 · 丝釉',0xffffff,78,0x93b0b3,{vertexColors:true,emissive:0x151512});
 pearl.customProgramCacheKey=()=>'flower/lantern';
 pearl.onBeforeCompile=sh=>{
    sh.uniforms.faNight=midnight9;sh.uniforms.faBurst=bloom;
    sh.vertexShader='varying vec3 faD;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n faD=position-vec3(3786.,22.216,-1419.);');
    sh.fragmentShader='varying vec3 faD;uniform float faNight,faBurst;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
       float distance0=length(faD.xz);
       float foot0=1.-smoothstep(0.,16.2,faD.y);
       float rib0=.51+.38*cos(6.*atan(faD.z,faD.x)+faD.y*.043);
       vec3 lit0=mix(vec3(.184,.086,.122),vec3(.867,.417,.213),foot0);
       if(distance0<13.&&faD.y>0.)outgoingLight+=faNight*lit0*(.23+.41*rib0)+faBurst*lit0*.356;
       #include <opaque_fragment>`)
 };
 function flower(){
    const {m,f}=patch(X0);
    for(let i=0;i<9;i++){
       const big=i<6,base=i*(big?tau/6:tau/3)+.316;
       const h=big?9.526+hash(i,7)*3.92:14.121+hash(3,i)*2.548;
       const len=big?8.231+hash(i,8)*1.823:4.782;
       const p=(u,v,q=0)=>{
          const a=base+(big?.79:-1.071)*u;
          const w=(.108+sin(PI*u)**.72)*(big?2.421:1.412);
          const r=1.28+len*u*u-.681*abs(v)*w;
          return [X0+cos(a)*r-sin(a)*v*w,W0+.082+h*(.608*u+.392*sin(PI*.5*u))-.301*v*w+q,Z0+sin(a)*r+cos(a)*v*w]
       };
       const tint=big?[0xf5e9d4,0xe8f0e9,0xffefdb,0xe9ded9,0xcaddd5,0xefe9de][i]:0xdba770;
       for(let s of [-1,1]){
          const skin=Skins10.create(0,0,0,.122);
          for(let j=0;j<14;j++){
             const a=j/14,b=(j+1)/14;
             const A=p(a,0),B=p(a,s),C=p(b,s),D=p(b,0);
             sculpt.face(A,B,C,D,shade(tint,s<0?1:.833),big?pearl:metal);
             skin(A,B,C,D);
             const u=p(a,s,-.151),v=p(b,s,-.151);
             sculpt.face(B,u,v,C,s<0?bronze:0xbbe0d4,metal);
             m.pole(B,C,.034,s<0?honey:0xdaf6ef,lit,5);
             if(s<0){
                f.pole(A,D,.061,bronze,metal,5);
                m.pole(A,D,.027,honey,lit,4)
             }
          }
       }
       link(p(.04,0),p(.34,0),.43,W0-.235,W0+4.8,'post')
    }
    sculpt.disc(X0,W0+.21,Z0,2.061,.61,0x416163,metal,36);
    sculpt.disc(X0,W0+.51,Z0,2.136,.086,bronze,metal,36);
    wall(X0,Z0,3.25,3.25,W0-.133,W0+1.056,'sculpture');
    glow(X0,W0+1.62,Z0,1.23,1.47,1.9)
 }
 flower();

 // Folded garden eaves, open inner arcs, tapered ribs and pairs of
 // uprights. The actual saddle sections double as traversable roofs.
 const clear=(x,y,z,r=.71)=>{
    for(let a of walls.get(locKey(x,z))||[]){
       if(a.top<=y+.148||a.bottom>=y+2.31||a.kind==='slab')continue;
       if(hit(a,x,z,r))return false
    }
    return true
 };
 function placeView(p,name,eye,target,range=2.083){
    const k=aim(eye,target),pitch=atan2(target.y-eye.y,D(eye,target));
    const open=()=>{
       const s={kind:'lakeRest100',title:name,zoom:0};
       s.buttons=[['KeyC',()=>s.zoom?'还原':'看近景',()=>s.zoom=1-s.zoom],['Space','留影',()=>Trips.snapshot(name),'main'],['KeyE','起身',()=>Trips.leave()]];
       s.tick=(dt,j)=>{
          s.pan+=dt*j.h;s.tilt=clamp(s.tilt+j.v*dt,-1.01,1.05);
          Trips.status(name,'拖动环顾 · C 调焦 · 空格拍照')
       };
       s.lens=()=>Trips.camera(eye.x,eye.y,eye.z,k+s.pan,pitch+s.tilt,s.zoom?28:65);
       return Trips.begin(s)
    };
    const a=R8.action(p.x,p.y,p.z,range,name,open,()=>abs(P.y-p.y)<1.12&&!state.travel&&!state.boat,.418);
    views.push({p,name,eye,target,open});actions.push(a)
 }
 function bench(x,y,z,a,w=2.864,title='',target=null){
    if(near(x,z,.765)||!clear(x,y,z,w*.55+.238))return false;
    const {m,f}=patch(x),c=cos(a),s=sin(a);
    const node=(u,h,v)=>[x+u*c+v*s,y+h,z-u*s+v*c];
    const panel=(kit,u,h,v,l,t,d,color,mat)=>kit.panel(...node(u,h,v),l,t,d,color,mat,0,[0,a,0]);
    for(let k of [-1,1]){
       panel(m,w*.384*k,.217,0,.133,.41,.576,teal,metal);
       panel(f,w*.384*k,.642,-.33,.074,.683,.081,teal,metal);
       panel(f,w*.424*k,.586,.063,.062,.294,.074,teal,metal);
       panel(f,w*.424*k,.732,-.054,.088,.049,.541,bronze,metal)
    }
    panel(m,0,.401,0,w,.129,.64,0xa6784f,oak);
    panel(m,0,.708,-.319,w,.286,.073,0xb98f67,oak);
    for(let j=0;j<6;j++)panel(f,0,.476,-.262+.105*j,w+.015,.053,.097,j%2?0xcf9966:0xb8865b,oak);
    for(let j=0;j<3;j++)panel(f,0,.602+.111*j,-.273,w+.012,.094,.042,j===1?0xd2a773:0xb7804e,oak);
    panel(m,0,.329,.213,w*.754,.034,.04,honey,lit);
    wall(x,z,w,.717,y-.085,y+.889,'bench',a);
    if(title){
       const pos=xyz(x+1.229*s,z+1.229*c,y);
       if(clear(pos.x,pos.y,pos.z,.374))placeView(pos,title,xyz(x,z,y+1.42),target)
    }
    return true
 }
 function eave(x,z,y,rx,rz,start,end,depth,crest,style=0){
    const n=ceil((end-start)*.5*(rx+rz)/1.189),{m,f}=patch(x);
    const outer=Skins10.create(0,0,0,.172),inner=Skins10.create(0,0,0,.172);
    const Q=(i,u,d=0)=>{
       const t=i/n,s=L(start,end,t),l=sin(PI*t),k=(1-u)*depth*(.756+.244*l);
       const A=1.522*(.61+.39*cos(2*s-.48));
       const h=3.494+crest*l*l*.692+u*(1.-u)*A+.475*cos(s*3.18)*u+.219*sin(4.09*s)*l+
          (style===1?.334*sin(8*t*PI):style===2?.431*u:.152*u);
       return [x+cos(s)*(rx-k),y+h+d,z+sin(s)*(rz-k)]
    };
    const color=style===1?0xf2ded1:style===2?0xeef0e2:0xf2ece0;
    for(let j=0;j<n;j++){
       const a=Q(j,0),b=Q(j,.5),c=Q(j+1,.5),d=Q(j+1,0),e=Q(j,1),g=Q(j+1,1);
       for(let [A,B,C,D,skin] of [[a,b,c,d,inner],[b,e,g,c,outer]]){
          skin(A,B,C,D);
          sculpt.face(A,B,C,D,shade(color,j%3===0?.933:1),pearl);
          far.face(above(A,-.173),above(B,-.173),above(C,-.173),above(D,-.173),style===2?0xc8ba93:0xc9a881,oak);
          m.pole(above(A,-.205),above(B,-.205),.061,walnut,oak,5);
          for(let l=1;l<=3;l++){
             const u=l/4;
             f.pole(above(lerp3(A,D,u),-.193),above(lerp3(B,C,u),-.193),.027,0x976841,oak,4)
          }
       }
       for(let [A,B] of [[a,d],[e,g]]){
          far.face(A,B,above(B,-.194),above(A,-.194),cream,plain);
          m.pole(above(A,-.195),above(B,-.195),.055,bronze,metal,6);
          m.pole(above(A,-.226),above(B,-.226),.032,honey,lit,5)
       }
       if(j===0||j===n-1)for(let k of [0,.5]){
          const j1=j===0?0:n,p=Q(j1,k),q=Q(j1,k+.5);
          far.face(p,q,above(q,-.201),above(p,-.201),bronze,metal)
       }
    }
    const npost=ceil(n/4.8);
    let seats=0;
    for(let k=0;k<=npost;k++){
       let u=n*(.033+.934*k/npost),a=Q(u,.712),c=[a[0],y,a[2]];
       if(!near(a[0],a[2],.812)&&clear(a[0],y,a[2],.467)){
          const r=[c[0],y+2.459,c[2]];
          sculpt.pole(c,r,.126,style===2?teal:ink,metal,8);
          for(let d of [-1,1])m.pole(r,Q(u+d*.881,d<0?.354:.924,-.162),.082,bronze,metal,6);
          m.disc(...above(c,.087),.228,.182,bronze,metal,10);
          wall(c[0],c[2],.263,.263,y-.113,a[1]-.126,'post');
          if(k%2===0)glow(c[0],a[1]-.294,c[2],.647,.307,1.114)
       }
       if(k===npost)continue;
       const e=Q(u+.448*n/npost,.303),v=atan2(x-e[0],z-e[2]);
       const title=style===2?'月弧庭 · 望向科学馆':style===1?'绢花亭 · 林间休息':'池畔观礼席 · 花影水台';
       const target=style===2?xyz(4012,-1316,34.114):style===1?xyz(3730,-1431,24.08):xyz(X0,Z0,W0+4.163);
       if(bench(e[0],y,e[2],v,2.812,!seats?title:'',target))seats++
    }
    bays.push({x,z,y,rx,rz,start,end,depth,r:1.005*rx})
 }
 eave(X0,Z0,Y0,45.47,25.812,3.449,4.578,5.042,2.336);
 eave(X0,Z0,Y0,45.47,25.812,4.849,5.938,5.67,3.39);
 eave(X3,Z3,Y3,15.679,14.19,.775,3.973,5.663,3.817,1);
 eave(X3,Z3,Y3,15.679,14.19,4.694,6.764,4.91,2.421,1);
 eave(X2,Z2,Y2,17.571,10.846,1.936,4.914,5.143,3.248,2);
 // An open ceramic court. Its slatted bronze upper loop is interrupted
 // on the main east-west desire line; all paths through it stay clear.
 for(let i=0;i<31;i++){
    const a=i*tau/31,p=oval(X1,Y1,Z1,13.279,8.778,a);
    if(near(p[0],p[2],1.74))continue;
    const h=1.277+2.237*(.53+.47*sin(4*a+.64))+.56*sin(7*a),{m,f}=patch(X1);
    const turn=atan2(cos(a),sin(a)),w=.477;
    const c=i%4===1?0xcf895e:i%4===2?0x6d9b91:0xe7d8b1;
    m.panel(p[0],Y1+h*.5,p[2],w,h,.273,c,pearl,0,[0,turn,0]);
    f.panel(p[0],Y1+h-.157,p[2],w+.016,.032,.286,bronze,metal,0,[0,turn,0]);
    f.panel(p[0],Y1+h-.216,p[2],w+.031,.034,.307,honey,lit,0,[0,turn,0]);
    wall(p[0],p[2],w,.28,Y1-.055,Y1+h,'post',turn);
    if(i%5===0)glow(p[0],Y1+h,p[2],.376,.363,.816)
 }

 // Long drifts of snapdragons, liriope and ivory windflowers. Each strip
 // is surveyed on the real grass and tapers independently at both ends.
 const flora=landscapeGroup('花汀云廊 · 乔木和宿根花境',2110);
 const district=Boroughs10.towns.find(a=>a.key==='aero');
 function urban(x,z,r){
    // The city gardener already surveyed these clearings, including
    // the full walking line to each glade and a space for landing.
    if(partial9.groves?.reserve(x,z,min(1.916,r+.283)))return true;
    if(x<3650||x>4095||z> -1355||z< -1494)return true;
    if(z> -1374&&x<3760||z> -1400&&x<3717)return true;
    for(let a of district.streets){
       const u=a.orientation?x:z,v=a.orientation?z:x;
       if(u>a.a-r&&u<a.b+r&&abs(v-a.cross-a.bend(u))<r+.5*a.width)return true
    }
    for(let b of bank.slots)if(abs((x-b.x)*b.c-(z-b.z)*b.s)<r+b.w*.5+1.98&&
       abs((x-b.x)*b.s+(z-b.z)*b.c)<r+b.d*.5+1.78)return true;
    for(let row of district.trees)if((x-row[0])**2+(z-row[1])**2<(r+1.233)**2)return true;
    for(let [a,b] of Boroughs10.parkTrunks)if((x-a)**2+(z-b)**2<(r+1.172)**2)return true;
    return false
 }
 const petals=new T.Group(),stem=model(petals,false);
 for(let i=0;i<11;i++){
    const a=2.39996*i,d=.504*sqrt((i+.37)/11),x=d*cos(a),z=d*sin(a);
    const y=.247+hash(i,74)*.285;
    stem.pole([.66*x,-.01,.66*z],[x,y,z],.007,0x557046,plain,3);
    for(let q=0;q<5;q++){
       const b=tau*q/5+a,tip=(k,h=.031,s=.068)=>[x+s*cos(b+k),y+h,z+s*sin(b+k)];
       stem.face([x,y-.016,z],tip(-.57),tip(.03,.063,.106),tip(.54,.029),i%4?0xffffff:0xffebce,plain)
    }
    for(let u of [-1,1]){
       const A=[x*.66,0,z*.66],v=.216+.133*hash(i,2);
       stem.face(A,[x*.813+u*.076,y*.33,z*.776],[x+u*v,y*.623,z+.143],[x*.767,y*.284,z+.074],0x72a551,plain)
    }
 }
 stem.end();
 // The full flower heads become small stippled patches at mid-distance.
 const meadow=new T.Group(),tops=model(meadow,false);
 for(let j=0;j<9;j++){
    const a=j*2.39996,x=.45*sqrt(j/9)*cos(a),z=.45*sqrt(j/9)*sin(a),y=.274+.231*hash(j,74);
    tops.face([x-.127,y+.051,z],[x,y-.048,z+.124],[x+.144,y+.066,z],[x,y+.054,z-.128],j%3?0xffffff:0xffefc5,plain);
    if(j%3===0)tops.face([x*.74,-.087,z*.74],[x+.182,y-.036,z],[x,y,z-.108],[x-.161,y-.072,z],0x6f8b4a,plain)
 }
 tops.end();
 const palette=[0xf3b09f,0xfbf3cf,0xdf89a1,0xb9a4d5,0xf5d082,0xffeac1];
 const driftColors=[0xb98068,0xcac88c,0xba7080,0x987f9b,0xd6a36e,0xd6c68e];
 const drifts=[];
 function drift(id,side,from,to,width,tone,k){
    const row=links[id],a=row.pts,cut=Skins10.create(0,0,0,.204);
    let old=null;
    const idx=ceil(from*(a.length-1)),end=floor(to*(a.length-1));
    const pos=(q,h,w)=>[q.x+q.nx*w,q.y+h,q.z+q.nz*w];
    for(let j=idx;j<=end;j++){
       const p=a[j],t=(j-idx)/max(1,end-idx),u=sin(PI*t);
       const m0=p.w+.477+.376*sin(t*8.27);
       const w=(.071+u**.533)*width*(.867+.128*cos(t*8+k*3.2));
       const line=[];
       for(let i=0;i<=4;i++){
          const v=i/4,offset=side*(m0+w*v);
          const x=p.x+p.nx*offset,z=p.z+p.nz*offset,y=land(x,z);
          const h=.024+(.143+.053*cos(2*t+k))*u*sin(v*PI);
          if(i>1&&(inBeds(x,z,.836)||urban(x,z,.936)||near(x,z,.349)||!clear(x,y,z,.517)))break;
          if(y<20.15||abs(p.y-y)>1.12)break;
          line.push([x,y+h,z])
       }
       if(line.length!==5){old=null;continue}
       if(old){
          for(let j=0;j<4;j++){
             const A=old[j],B=old[j+1],C=line[j+1],D=line[j];
             far.face(A,B,C,D,shade(j===0?0x69865a:j===1?driftColors[tone]:j===2?0x94a065:0x617c51,.902+.163*hash(k,j)),plain);
             cut(A,B,C,D)
          }
          const {m}=patch(p.x);
          m.face(above(old[0],.016),above(line[0],.016),above(lerp3(line[0],line[1],.176),.019),
             above(lerp3(old[0],old[1],.176),.019),0xb4ae93,plain);
          let n=w>2.35?3:1;
          for(let l=0;l<n;l++){
             const loc=(l+hash(k*101+j,l)*.52+.27)/n;
             const q=lerp3(lerp3(old[1],line[1],loc),lerp3(old[2],line[2],loc),hash(j+l,911));
             const size=.99+.577*hash(j,k+l+12);
             const tr=Canopy10.frame(q[0],q[1]-.076,q[2],size,size*.81,size,k*19+l);
             for(let o of petals.children)flora.add(o.geometry,o.material,tr,palette[tone],0,21,false);
             for(let o of meadow.children)flora.add(o.geometry,o.material,tr,palette[tone],21,82,false);
             blooms.push(q)
          }
          if(j%2===1&&w>1.27){
             const h=.667+.631*hash(j,k),q=lerp3(old[2],old[4],.432);
             Canopy10.clump(flora.add,Canopy10.frame(q[0],q[1]-.137,q[2],h*1.552,h*.871,h,k*j),0x99b273,j%3,113,25,false)
          }
       }
       old=line;drifts.push(line[2])
    }
 }
 const patterns=[
   ['west',1,.42,.933,4.573,5],['west',-1,.4,.92,3.742,2],['grove',1,.082,.431,5.55,3],
   ['grove',-1,.061,.306,4.842,1],['grove',1,.548,.946,4.789,4],['grove',-1,.339,.767,4.531,2],
   ['thicket',1,.072,.792,5.633,0],['thicket',-1,.076,.749,4.793,1],['lawn',1,.109,.842,5.414,3],
   ['westPool',1,.083,.72,4.124,3],['petalS',1,.116,.883,4.39,0],['eastS',1,.113,.93,4.189,5],
   ['petalN',-1,.111,.957,4.38,5],['eastN',-1,.09,.824,6.42,2],['spine',-1,.184,.91,5.33,1],
   ['gateWest',-1,.187,.846,5.61,4],['bough',1,.35,.842,3.681,2],['sunrise',1,.106,.837,4.96,4],
   ['shade',1,.071,.887,4.967,3],['orchid',-1,.118,.838,4.312,4],['orchid',1,.141,.915,5.573,1],
   ['arc',1,.063,.934,5.614,2],['arc',-1,.071,.567,5.716,0],['arc',-1,.538,.928,4.384,1],
   ['east',-1,.113,.844,3.841,2],['portal',-1,.086,.806,5.378,3],['portal',1,.169,.692,4.932,1],
   ['azalea',-1,.095,.818,4.3,2],['azalea',1,.111,.883,4.684,0],
   ['arbour',-1,.153,.8,3.954,2],['overture',-1,.13,.87,3.795,4],['tea',1,.22,.966,3.839,4]
 ];
 patterns.forEach((args,i)=>drift(...args,i));
 const foliage=[0xa9c287,0x97be89,0xb2bd83,0x8eb29a];
 function tree(x,z,k,h,kind=0){
    const w=h*(.323+.048*hash(k,321));
    const y=land(x,z);
    if(y<20.545||y>22.396||inBeds(x,z,w*.77)||urban(x,z,w*.71)||near(x,z,1.241)||!clear(x,y,z,.876))return;
    for(let t of trees)if((x-t.x)**2+(z-t.z)**2<((w+t.w)*.957+1.19)**2)return;
    if(abs(y-land(x-1.52,z))+abs(y-land(x,z+1.52))>.327)return;
    const species=(k>>1)%4,season=hash(754,k);
    const t=kind&&season>.63?0xefbea4:foliage[species];
    Canopy10.plant(flora.add,Canopy10.frame,x,y-.068,z,h,w,.82+.2*hash(839,k),tau*hash(k,494),
       shade(t,.877+.222*hash(k,94)),shade(0xceb494,.806+hash(70,k)*.16),species,30,136,2070);
    const r=.048*h;
    wall(x,z,r,r,y-.21,y+h*.714,'trunk');
    canopyAt(x,z,w*.917,y+h*.368,y+h*1.117);
    trees.push({x,y,z,w,h,species})
 }
 let seed=78;
 for(const route of routes){
    if(route.wood||route.len<25)continue;
    let cut=6+4*hash(184,seed);
    for(let q of route.pts){
       if(q.l<cut||route.len-q.l<3.4)continue;
       for(let e of [-1,1]){
          const k=seed++,dense=route.w>6;
          if(hash(k,33)<(dense?.119:.316))continue;
          const r=e*(q.w+(dense?2.891:3.13)+3.455*hash(k,19));
          tree(q.x+r*q.nx,q.z+r*q.nz,k,6.872+5.367*hash(k,55),dense)
       }
       cut+=8.193+5.244*hash(seed,23)
    }
 }
 const orchards=[[3716,-1454,61,33,13],[3815,-1466,37,19,7],[3830,-1396,41,27,7],[3898,-1444,26,19,6],[3957,-1395,36,14,8],
    [3986,-1363,22,12,4],[4053,-1367,36,21,7],[4070,-1399,26,14,7],[3778,-1376,55,12,9],[3888,-1362,41,13,6]];
 for(let [x,z,u,v,n] of orchards){
    const before=trees.length;
    for(let j=0;j<7*n&&trees.length-before<n;j++){
       let i=++seed,a=j*2.399,h=sqrt(hash(i,529));
       tree(x+u*h*cos(a),z+v*h*sin(a),i,7.443+7.783*hash(i,363),true)
    }
 }
 function lamp(x,y,z,k){
    if(inBeds(x,z,.806)||near(x,z,.414)||urban(x,z,.84)||!clear(x,y,z,.563)||y<20.328)return;
    const {m,f}=patch(x),h=3.986+.25*hash(k,647);
    m.pole([x,y-.097,z],[x,y+h-.561,z],.058,ink,metal,6);
    m.disc(x,y+.102,z,.131,.222,bronze,metal,8);
    m.disc(x,y+h-.277,z,.134,.654,honey,lit,9);
    m.disc(x,y+h+.052,z,.184,.049,bronze,metal,8);
    for(let i of [-1,1])f.panel(x+i*.143,y+h-.25,z,.026,.796,.066,bronze,metal);
    glow(x,y+h-.27,z,.742,.81,1.104);
    wall(x,z,.167,.167,y-.079,y+h+.1,'lamp')
 }
 const roadsToLight=['west','grove','thicket','lawn','gateWest','shade','orchid','arc','portal','azalea','sunrise','arbour'];
 for(let name of roadsToLight){
    const path=links[name];let to=6,j=0;
    for(let p of path.pts){
       if(p.l<to||p.l>path.len-5)continue;
       let side=++j%2===0?1:-1;
       const x=p.x+(p.w+.833)*p.nx*side,z=p.z+(p.w+.833)*p.nz*side;
       lamp(x,land(x,z),z,j+710);to+=19.411
    }
 }
 // Four planted stone seats frame the south viewing apron, clear of
 // its centreline. The inner coping doubles as a low timber bench.
 for(let side of [-1,1])for(let k=0;k<2;k++){
    const a=PI*.5+side*(k?.624:.324);
    const p=oval(X0,Y0,Z0,40.742,21.369,a),x=p[0],z=p[2],{m,f}=patch(x);
    const angle=atan2(-.512*cos(a),-sin(a)),c=cos(angle),s=sin(angle);
    const loc=(u,h,v)=>[x+c*u+s*v,Y0+h,z-s*u+c*v];
    const bar=(mesh,u,h,v,w,t,d,col,material=plain)=>mesh.panel(...loc(u,h,v),w,t,d,col,material,0,[0,angle,0]);
    const width=k?3.867:4.441;
    const safe=[-1,0,1].every(dir=>{
       const [u,v,w]=loc(dir*(width*.5-.071),0,-.426);
       return !near(u,w,.378)&&clear(u,v,w,.659)
    });
    if(!safe)continue;
    bar(far,0,.249,-.03,width,.436,1.38,0x978e7c,slate);
    bar(m,0,.611,-.262,width-.038,.314,.876,0xd8cfbb,stone);
    bar(m,0,.771,-.265,width-.172,.059,.767,0x514734);
    bar(m,0,.488,.292,width+.012,.083,.653,0xb77e4d,oak);
    bar(m,0,.417,.657,width-.035,.021,.022,honey,lit);
    for(let j=0;j<4;j++)bar(f,0,.543,.265+j*.098,width+.018,.041,.089,0xbe965c,oak);
    wall(x,z,width,1.384,Y0-.112,Y0+.813,'planter',angle);
    for(let i=0;i<7;i++){
       const v=i/6,[u,h,w]=loc((v-.5)*(width-.557),.762,-.224);
       Canopy10.clump(flora.add,Canopy10.frame(u,h-.128,w,.661,.516,.497,i),0x8baf68,i%3,148,15,false);
       const tr=Canopy10.frame(u,h+.077,w,.722,.969,.837,i*1.694);
       for(let o of petals.children)flora.add(o.geometry,o.material,tr,palette[side<0?i%2?1:2:i%2?0:5],0,24,false);
       for(let o of meadow.children)flora.add(o.geometry,o.material,tr,0xffbd82,24,132,false)
    }
    glow(x,Y0+1,z,.478,.536,1.134)
 }
 flora.finish();

 // Two converging waves. Positions and impact strokes are immutable;
 // only three uniforms change. No texture fetch or per-frame tessellation.
 const main=xyz(3786,-1397.5,Y0),id='flowerAxis10',title='花汀云廊 · 合瓣水台';
 const rig=group('水花 · 两翼合流',root),control={live:null,t:0};
 function jets(){
    const P=[],M=[],idx=[],foam=[],motion=[],origin=new V(X0,W0,Z0);
    const {m,f}=patch(X0);
    for(let i=0;i<16;i++)for(let d of [-1,1])for(let k of [-1,1]){
       const u=i/15,x=d*(28.773-24.613*u),z=k*(5.021+5.991*sin((u+.1)*1.324));
       const h=.883+.717*u+.367*hash(i+k,d);
       const wide=1.569+.932*(.5+.5*cos(i*1.782+d*.916+k*1.273));
       const x0=x+d*.473,z0=z+k*.873;
       const A=[X0+x0,W0+.058,Z0+z0];
       m.disc(...A,.164,.12,bronze,metal,9);
       f.disc(...above(A,.053),.123,.039,0xe2f6eb,lit,8);
       const endX=x-d*.948,endZ=z-k*wide;
       for(let j=0;j<=14;j++){
          const v=j/14,w=.037+.012*cos(v*tau)+.014*v*v;
          for(let t=0;t<3;t++){
             const a=t*tau/3;
             P.push(L(x0,endX,v)+w*cos(a),.02+h*4*v*(1-v)+.026*cos(a),L(z0,endZ,v)+w*sin(a));
             M.push(u,v,(i*2.301+k*.782+d)*.529);
             if(j){
                const n=P.length/3-1,r=n+(t===2?-2:1);
                idx.push(n-3,r-3,n,n,r-3,r)
             }
          }
       }
       for(let j=0;j<24;j++){
          const n=foam.length/3,angle=j*2.4+.812*d,reach=.171+.384*hash(n,5);
          foam.push(endX,.023,endZ);
          motion.push(reach*cos(angle),reach*sin(angle),hash(n,17),.079+.241*hash(n,9))
       }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(P,3));
    geo.setAttribute('pulseData',new T.Float32BufferAttribute(M,3));
    geo.setIndex(idx);geo.boundingSphere=new T.Sphere(new V(0,5,0),36);
    const spray=new T.MeshBasicMaterial({color:0xe2fbff,transparent:true,opacity:.703,depthWrite:false,side:T.DoubleSide});
    spray.customProgramCacheKey=()=>'cloud/bloom';
    spray.onBeforeCompile=sh=>{
       sh.uniforms.faClock=clock0;sh.uniforms.faPhase=pulse;sh.uniforms.faHit=bloom;
       sh.vertexShader='attribute vec3 pulseData; varying vec2 faStream; uniform float faClock,faPhase,faHit;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       float u=pulseData.x;
       float s=pulseData.y;
       float envelope=4.*s*(1.-s);
       float burst=1.-smoothstep(.016,.206,abs(u-faPhase));
       float pinch=sin(2.71*faClock+pulseData.z);
       transformed.y+=envelope*(.244*pinch+burst*(1.54+2.102*u)+faHit*(2.01+2.1*pow(u,3.)));
       float stream0=faClock*12.714+pulseData.z;
       transformed.x+=.036*sin(2.8*stream0+s*17.)*s*envelope;
       transformed.z+=.044*sin(2.1*stream0+s*11.)*s*envelope;
       faStream=vec2(s*29.-faClock*17.+pulseData.z,burst);`);
       sh.fragmentShader='varying vec2 faStream;uniform float faHit;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.696,.34),faStream.y*.885);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.515,.601),faHit*.87);
       float fleck0=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));
       float sparkle0=.5+.5*sin(faStream.x*3.718);
       diffuseColor.a*=.231+.228*fleck0+.303*sparkle0+.144*faStream.y+.067*sin(faStream.x);
       diffuseColor.rgb+=.24*fleck0*sparkle0;`)
    };
    R8.draw(rig,geo,spray,'金色水脉',false).position.copy(origin);
    const particles=new T.BufferGeometry();
    particles.setAttribute('position',new T.Float32BufferAttribute(foam,3));
    particles.setAttribute('faThrow',new T.Float32BufferAttribute(motion,4));particles.computeBoundingSphere();
    const dust=new T.PointsMaterial({size:.058,color:0xd3f6fd,opacity:.811,transparent:true,depthWrite:false});
    dust.customProgramCacheKey=()=>'flower/mist';
    dust.onBeforeCompile=sh=>{
       sh.uniforms.faClock=clock0;sh.uniforms.faHit=bloom;
       sh.vertexShader='attribute vec4 faThrow;uniform float faClock,faHit;varying float faFade;\n'+
          sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
          float q0=fract(faThrow.z+faClock*(2.54-3.11*faThrow.w));
          transformed.xz+=faThrow.xy*q0;
          transformed.y+=4.*q0*(1.-q0)*faThrow.w*(1.+faHit*.677);
          faFade=1.-.42*q0;`);
       sh.fragmentShader='varying float faFade;\n'+sh.fragmentShader.replace('#include <color_fragment>',
          '#include <color_fragment>\n diffuseColor.a*=faFade*(1.-smoothstep(.194,.508,length(gl_PointCoord-.5)));')
    };
    const mist=new T.Points(particles,dust);
    mist.position.copy(origin);rig.add(mist);R8.visibility(mist,X0,W0,Z0,131)
 }
 jets();
 const frameAt=t=>((t%3.18)+3.18)%3.18;
 function play(){
    const s={kind:'lakeRest100',title,score:0,view:0,round:-1,flash:-4,note:'',start:0};
    const read=()=>frameAt(s.t-s.start)/3.18;
    function tap(){
       if(s.score===3){s.start=s.t;s.round=-1;s.score=0;s.flash=-4;s.note='';return}
       const cycle=floor((s.t-s.start)/3.18);
       if(s.round===cycle)return;
       s.round=cycle;
       const u=read(),ok=abs(u-.794)<.092;
       if(ok){s.score++;s.flash=s.t;s.note=s.score===3?'花开满庭 · 可自由取景':'水光合拢'}
       else s.note=u<.794?'早了一点，等两边的金色水花接近花心。':'慢了一点，等下一道水光。'
    }
    s.buttons=[['Space',()=>s.score===3?'再试一次':'合瓣',tap,'main'],['KeyC','换机位',()=>{s.view=(s.view+1)%3;s.pan=s.tilt=0}],
       ['KeyF','留影',()=>Trips.snapshot(title)],['KeyE','离开',()=>Trips.leave()]];
    s.enter=()=>{control.live=s};
    s.tick=(dt,j)=>{
       s.pan=clamp(s.pan+dt*j.h,-1.18,1.18);s.tilt=clamp(s.tilt+dt*j.v,-.741,.714);
       const u=read(),end=s.score===3;
       const cue=end?'三朵水花已点亮':abs(u-.794)<.092?'现在合瓣！':'金色水花到达花心时按空格';
       const note=s.note&&(s.round===floor((s.t-s.start)/3.18)||end)?s.note:'C 换机位 · F 留影';
       Trips.status(cue+'  '+s.score+' / 3',note,end?1:min(1,u/.794))
    };
    s.lens=()=>{
       const [x,y,z,h,f]=[[X0,Y0+2.036,Z0+23.871,6.4,72],[X0+25.776,Y0+5.992,Z0+20.533,5.775,62],[X0-8.72,Y0+18.357,Z0+27.173,4.383,71]][s.view];
       const dx=X0-x,dz=Z0-z;
       Trips.camera(x,y,z,atan2(dx,-dz)+s.pan,atan2(Y0+h-y,hypot(dx,dz))+s.tilt,f)
    };
    s.free=()=>{if(control.live===s){control.live=null;bloom.value=0}};
    Trips.begin(s);s.tick(0,{h:0,v:0});return s
 }
 Trips.point(id,title,main.x,main.y,main.z,0,.206,'沿花廊走到水台。两侧金色水花涌向花心时按下合瓣，点亮三轮花雨。',2.654);
 Trips.shortcuts[id]=play;
 actions.push(R8.action(main.x,main.y,main.z,2.762,'合瓣水台 · 点亮花雨',play,()=>abs(P.y-main.y)<1.162&&!state.travel&&!state.boat,.673));
 function clock(t){
    if(!root.visible)return;
    const s=control.live,d=cam.position;
    rig.visible=!!s||(d.x-X0)**2+(d.y-W0)**2+(d.z-Z0)**2<533**2;
    fill.visible=rig.visible&&midnight9.value>.007;
    if(!rig.visible)return;
    fill.material.opacity=.416*midnight9.value;
    clock0.value=t%1700;
    const phase=s?frameAt(s.t-s.start)/3.18:frameAt(t*.487)/3.18;
    pulse.value=phase*1.614-.281;
    bloom.value=s?max(s.score===3?.25:0,1-S(0,2.417,s.t-s.flash)):0
 }
 game.tick(clock);
 // A matched pair of nameplates, clear of both the walk and the view.
 function plate(x,z,y,name,en,angle,w=1.838){
    const {m}=patch(x);
    m.panel(x,y+.636,z,w+.126,1.143,.152,teal,metal,0,[0,angle,0]);
    m.panel(x,y+1.227,z,w+.144,.051,.16,bronze,metal,0,[0,angle,0]);
    m.panel(x,y+.24,z,w+.16,.412,.194,0x666559,slate,0,[0,angle,0]);
    wall(x,z,w+.169,.2,y-.144,y+1.262,'plaque',angle);
    R8.plaque(root,x+.087*sin(angle),y+.827,z+.087*cos(angle),name,en,w,angle,{bg:'#234b4a',rim:'#dab479'});
    glow(x,y+.843,z,.343,.261,.971)
 }
 plate(3789.583,-1398.425,Y0,'合瓣水台','WATER   /   BLOSSOM',-.271,1.854);
 plate(3746.516,-1424.535,Y0,'花汀云廊','PETAL    PROMENADE',-1.467,2.028);
 // A single faded light mesh follows the stone and the grass at every
 // lantern. Its opacity follows the sky continuously and it is omitted
 // in daylight. The spray and flower use the same dusk input.
 const fill=(()=>{
    const pos=[],uv=[],idx=[];
    for(let p of lights){
       const h=supportAt(p.x,p.z,H+.024,.053);
       const r=clamp((p.y-h)*1.27,1.348,4.317);
       if(h>H+.453||h<H-1.52)continue;
       const start=pos.length/3;
       pos.push(p.x,h+.034,p.z);uv.push(0,0);
       for(let j=0;j<14;j++){
          const a=j*tau/14,x=p.x+r*cos(a),z=p.z+r*sin(a);
          const t=clamp(supportAt(x,z,h,.034),h-.326,h+.044);
          pos.push(x,t+.03,z);uv.push(cos(a),sin(a));
          idx.push(start,start+1+j,start+1+(j+1)%14)
       }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('faLocal',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
    const m=new T.MeshBasicMaterial({color:0xffce8c,transparent:true,depthWrite:false,fog:false,side:T.DoubleSide,blending:T.AdditiveBlending});
    m.customProgramCacheKey=()=>'flower/warm-pool';
    m.onBeforeCompile=sh=>{
       sh.vertexShader='varying vec2 faLoc;attribute vec2 faLocal;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n faLoc=faLocal;');
       sh.fragmentShader='varying vec2 faLoc;\n'+sh.fragmentShader.replace('#include <color_fragment>',
          '#include <color_fragment>\n diffuseColor.a*=pow(max(0.,1.-length(faLoc)),1.673);')
    };
    const light=R8.draw(root,g,m,'灯下余晖',false);
    light.visible=false;light.renderOrder=3;return light
 })();
 const across=(u,v)=>bank.rows.filter(p=>p.x>min(u,v)&&p.x<max(u,v)).map(p=>bank.footway({x:p.x,z:p.uz,y:p.uy}));
 function fromShop(tag,key){
    const b=bank.slots.find(v=>v.id===tag),end=bank.footway(b.axis),route=links[key];
    const a=key==='west'?route.pts[0]:route.pts.at(-1),p=across(a.x,end.x);
    return [b.entry,end,...(end.x>a.x?p.reverse():p)]
 }
 const rev=k=>links[k].pts.slice().reverse(),way=(...segments)=>segments.flat().filter((p,i,a)=>!i||D(a[i-1],p)>.091);
 const trunk=way(rev('arc'),rev('shade'),rev('spine'),rev('eastS'),main);
 const city=PearlBanks10.city;
 const access={
   museum:way(fromShop('pbP1','museum'),rev('museum'),rev('moon'),trunk),
   boulevard:way(A,rev('portal'),rev('east'),trunk),
   west:way(fromShop('pbA1','west'),links.west.pts,links.petalS.pts,main)
 };
 function navigation(district,pair,stop){
    const flower=stop(id,'花汀云廊'),x=city[0].x+6.248;
    pair(district,flower,[xyz(x-.98,district.z,district.y),xyz(x,district.z+5.43,district.y),xyz(x,city[0].z-2,city[0].y),
       xyz(city[0].x+4.76,city[1].z,city[1].y),...city.slice(2,4),...access.boulevard],
       '沿云帆大道向南，从西侧花廊到水台','从花廊东口转入云帆大道，北行至科创港');
    pair(stop('pbP1'),flower,access.museum,'沿科学馆西侧木桥上行，向西穿过月弧庭','沿花廊向东，走下科学馆西侧缓坡');
    pair(stop('pbA1'),flower,access.west,'从面包房往西，沿花园弯道到合瓣水台','沿花园缓坡回到面包房')
 }

 far.end();sculpt.end();for(let q of patches){q.m.end();q.f.end()}
 const page=routes.map(a=>({line:a.pts.map(p=>[p.x,p.z]),w:a.w,wood:a.wood,p:a.pts[a.pts.length>>1],r:.66*a.len+8}));
 function map(path,rect,inside){
    if(!inside(3880,-1414,282))return;
    for(let s of page)if(inside(s.p.x,s.p.z,s.r))path(s.line,s.w,s.wood?'#b6956e':'#ecd5b1');
    for(let a of pools)if(inside(a.x,a.z,a.rx+3)){
       const line=[];
       for(let i=0;i<25;i++)line.push([a.x+(a.rx-a.rz*.91)*cos(i*tau/24),a.z+(a.rz*.23)*sin(i*tau/24)]);
       path(line,1.49*a.rz,'#63b6ac')
    }
 }
 detailCallbacks.push((camera,q)=>{
    const {x,y,z}=camera.position;
    const dx=x-3887,dz=z+1414,b=(dx*dx+dz*dz+(y-23)**2);
    root.visible=b<2470**2;
    if(!root.visible)return;
    const k=q===0?.734:q===2?1:.873;
    for(let p of patches){
       let d=(x-p.x)**2+dz*dz+(y-23)**2;
       p.a.visible=d<(357*k)**2;p.b.visible=d<(172*k)**2
    }
 });
 frame.copy(saved);
 function tyre(x,z,y){
    if(x<3640||x>4120||z< -1512||z> -1285||!near(x,z,.188))return false;
    const h=Skins10.support(x,z,y+.102,.166,y);
    return h>y&&h-y<=.102&&!solidAtFoot(x,z,h,.166,1.22)
 }
 return {root,routes,links,reserved,map,tyre,trees,blooms,views,bodies,lights,actions,plots,bays,pools,near,access,navigation,clock,main,play,control}
})();
partial9.flowerAxis=FlowerAxis10;
