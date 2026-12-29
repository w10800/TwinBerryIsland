// South end of the Blue Reef causeway. A3 travels on the right, so the
// inbound coach is west of the island. Its doors face the eastern quay
// after the turn. All dimensions below are metres, on the surveyed pier.
const ReefGate10=(()=>{
 'use strict';
 const {min,max,abs,floor,hypot,cos,sin,atan2,PI}=Math;
 function build({root,quay,BH,reefY,turnR,turnZ,reefZ,linkY}){
    const {group,model,plain,brushed,travertine:stone,visibility,lerp:L,smooth:S}=R8;
    const X=quay.x,Z=quay.z,T=turnZ,R=turnR,Y=reefY;
    const outer=7.954,inner=2.673,promenade=9.63,toe=1930.872,neck=1927.85;
    const centerZ=1929.471,halfZ=1.156,curb=.202;
    const lamp=0xffdfae,cream=0xeeeae0,slate=0x354957,stoneGrey=0xb2b9b7;
    const amber=0xe0b159,white=0xecece3,green=0x3e827d,road=0x556377;
    const tar=Asphalt10.material('海门 · 迎宾车辙',true);
    const base=visibility(group('蓝礁湾 · 海门回车场',root),X,BH,1940,841);
    const near=visibility(group('海门 · 短距引导',root),X,BH,1940,184);
    const lens=visibility(group('海门 · 让行与停靠',root),X,BH,1940,336);
    const m=model(base,false),f=model(near,false),ink=model(lens,false);
    const guides=[],piers=[];
    const width=z=>L(6,outer,S(Z,1935.26,z));
    // Full-width arrival plaza behind the six paired approach lanes.
    // The circular shore shuttle runs through the middle of the apron.
    const dry=z=>24-(24-12.26)*S(Z+1.64,1935.75,z)-(12.26-promenade)*S(1937.45,T,z);
    const bed=z=>z<toe?0:1.34+(inner-1.34)*S(toe,1935.73,z);
    const lane=z=>L(4.12,R,S(Z,Z+10,z));
    const apron=z=>z<=neck?L(.034,.009,(z-Z)/(neck-Z)):.009;
    const tide=z=>.009+.052*S(toe,toe+1.48,z);
    // At the joint, rise from the bridge's 34 mm walking edge instead
    // of presenting the full curb height to arriving wheels.
    const flare=(z,k)=>z<1926.47?L(.034,.10,S(Z,1926.47,z)):
       .009+.091*max(1-S(1926.47,1928.16,z),S(1930.76,1931.88,z))*
       (k>0?max(1-S(1930.76,1931.78,z),S(1936.71,1938.133,z)):1);
    const endLip=(x,center)=>.009+.091*S(1.332,1.99,abs(x))*(center?.79:1);
    const mid=x=>.009+.052*S(1.01,1.94,abs(x));
    // The eastern approach continues onto bare caisson. At the centre it
    // meets the inset promenade instead, just 24 mm higher.
    const apronEnd=(x,z)=>L(.009,BH-.016-Y+.024*(1-S(3.08,3.54,abs(x))),S(T,T+1.62,z));
    const halfAxle=2.019,track=1.087;
    const rollRadius=.5*(hypot(R-track,halfAxle)+hypot(R+track,halfAxle));
    const wp=(x,z,y=Y)=>[X+x,y,z],up=(p,h)=>[p[0],p[1]+h,p[2]];
    const circle=(a,r,y=0)=>wp(-cos(a)*r,T+sin(a)*r,Y+y);
    const low=BH-.065;
    function paint(q,A,B,C,D,col,mat=plain){
       const v=(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]);
       if(v<0)q.face(B,A,D,C,col,mat);else q.face(A,B,C,D,col,mat)
    }
    function pave(a,b,c,d,u,v,w,j,g,h){
       m.face(a,b,c,d,road,tar);
       guides.push(u,g,v,h,w,h,j,g)
    }
    function wall(a,b,ay,by,col=stoneGrey){
       m.face(a,b,[b[0],by,b[2]],[a[0],ay,a[2]],col)
    }
    function line(p,q,w,col=white,kit=ink){
       const x=q[0]-p[0],z=q[2]-p[2],k=w*.5/hypot(x,z);
       const a=(p,i)=>[p[0]+i*z*k,p[1],p[2]-i*x*k];
       paint(kit,a(p,-1),a(q,-1),a(q,1),a(p,1),col)
    }
    function edge(p,q,w,c=white){line(up(p,.014),up(q,.014),w,c)}
    const slab=Skins10.create(0,0,0,.15);
    // The foot of the bridge is not a decal. The running plane, outer
    // walks and the two dropped kerbs have independent contact heights.
    function support(x,z,ref=Y){
       if(ref<BH-.47||z<Z-.0001||z>T+promenade+.001)return null;
       const d=abs(x-X);
       if(z<=T){
          if(d>dry(z)+.001)return null;
          const road=width(z),i=bed(z);
          if(d>=road)return linkY(z)+apron(z);
          if(d<i)return Y+tide(z);
          return linkY(z)
       }
       const r=hypot(x-X,z-T);
       if(r>promenade+.001)return null;
       if(r>outer){
          const f=clamp((r-outer-curb)/(promenade-outer-curb),0,1);
          return Y+L(.009,apronEnd(d*promenade/r,T+(z-T)*promenade/r),f)
       }
       if(r>=inner)return Y;
       return Y+L(tide(T),mid(d*(inner-curb)/r),min(1,r/(inner-curb)))
    }
    game.surface(support);
    // The quay and its raised edge share a deck but not a height. A
    // scooter's wheel can reach the coping before the rider's footprint.
    // Use the actual contact triangles and the same 104 mm step as a flat
    // curb. The second probe still checks the wheel, fork and other traffic.
    function tyre(x,z,y){
       const pad=.166,d=abs(x-X);
       if(z<Z-pad||z>T+outer+curb+pad||d>outer+curb+pad)return false;
       if(z<T){
          const u=width(max(Z,z)),v=bed(min(T,z+pad));
          // The flare has a maximum 0.286 lateral slope. Include the
          // width swept by the tyre at the seam, but not the lane centre.
          if((d<u-.19||d>u+curb+.19)&&
             (!v||d<v-curb-.322||d>v+.19))return false
       }else{
          const r=hypot(d,z-T);
          if(r>inner+pad&&abs(r-outer-curb*.5)>curb*.5+pad+.003)return false
       }
       const h=Skins10.support(x,z,y+.104,pad,y);
       if(h<=y+.012||h>linkY(max(Z,z-pad))+.101)return false;
       return !solidAtFoot(x,z,h,pad,1.22)
    }
    function coping(a,b,d,c){
       paint(m,a,b,c,d,cream,stone);slab(a,b,c,d);
       wall(a,b,a[1]-.126,b[1]-.126,0xb0b2a9);
       wall(c,d,c[1]-.126,d[1]-.126,0xa9aca8)
    }
    // Tangent approach. The carriageway grows from 12 m at the shear
    // joint to a single return lane wrapping a walkable central refuge.
    const stations=[Z,1925.57,1926.08,1926.47,1927.13,neck,1928.16,1928.923,1929.812,1930.76,toe,
       1931.39,1931.88,1932.55,1933.69,1934.56,1935.26,1935.73,1936.71,1937.45,1938.133,1938.893,1940.18,T];
    for(let n=1;n<stations.length;n++){
       const z=stations[n-1],t=stations[n],A=linkY(z),B=linkY(t),I=bed(z),J=z<toe?0:bed(t);
       const a=width(z),b=width(t),u=dry(z),v=dry(t);
       for(const k of [-1,1]){
          const L0=(r,h=0)=>wp(k*r,z,A+h),L1=(r,h=0)=>wp(k*r,t,B+h);
          pave(L0(I),L1(J),L1(b),L0(a),I,J,b,a,lane(z),lane(t));
          const h=apron(z),g=apron(t);
          const l=flare(z,k),r=flare(t,k);
          const f0=L0(a+curb,h),f1=L1(b+curb,g),d0=L0(u,h),d1=L1(v,g);
          paint(m,f0,f1,d1,d0,0xd9cdb7,stone);
          wall(d0,d1,low,low);
          coping(L0(a,l),L1(b,r),L0(a+curb,l),L1(b+curb,r));
          if(t<=1928.16){
             const stripe=q=>1-S(Z+.19,1928.31,q);
             const i=a+curb+.054,j=b+curb+.054;
             paint(m,L0(i,h+.011),L1(j,g+.011),L1(j+.921*stripe(t),g+.011),L0(i+.921*stripe(z),h+.011),green)
          }
          if(I>0){
             const left=L0(I-curb,tide(z)),right=L1(J-curb,tide(t));
             paint(m,L0(0,tide(z)),L1(0,tide(t)),right,left,0xcec8b9,stone);
             const h0=.009+.079*S(toe,1932.55,z),h1=.009+.079*S(toe,1932.55,t);
             coping(L0(I,h0),L1(J,h1),L0(I-curb,h0),L1(J-curb,h1));
             edge(L0(I+.184),L1(J+.184),.09,amber)
          }
          if(t<=1928.16||z>=toe)edge(L0(a-.296),L1(b-.296),.105);
          if(t<=1927.13)edge(L0(.127),L1(.127),.084,amber);
          if(t<=1926.47)edge(L0(a*.495),L1(b*.495),.09)
       }
    }
    // The inner and outer arcs have common radial stations. Neither lane
    // lines nor asphalt run through the central stone and planting beds.
    const segments=72;
    for(let i=1;i<=segments;i++){
       const a=PI*(i-1)/segments,b=PI*i/segments;
       const p=(r,h=0)=>circle(a,r,h),q=(r,h=0)=>circle(b,r,h);
       const ca=cos(a),cb=cos(b);
       const wear=t=>L(R,rollRadius,S(0,2.019,R*min(t,PI-t)));
       pave(p(inner),q(inner),q(outer),p(outer),inner,inner,outer,outer,wear(a),wear(b));
       const e=p(promenade,apronEnd(ca*promenade,T+sin(a)*promenade));
       const h=q(promenade,apronEnd(cb*promenade,T+sin(b)*promenade));
       paint(m,p(outer+curb,.009),q(outer+curb,.009),h,e,0xd9cdb7,stone);
       wall(e,h,low,low);
       const a0=endLip(outer*ca),b0=endLip(outer*cb),ai=endLip(inner*ca,true),bi=endLip(inner*cb,true);
       coping(p(outer,a0),q(outer,b0),p(outer+curb,a0),q(outer+curb,b0));
       coping(p(inner,ai),q(inner,bi),p(inner-curb,ai),q(inner-curb,bi));
       const hub=wp(0,T,Y+tide(T));
       // The refuge tapers back to the step-free crossing at the crown.
       const G=p(inner-curb,mid(ca*(inner-curb))),H=q(inner-curb,mid(cb*(inner-curb)));
       paint(m,hub,G,H,H,0xcec8b9,stone);slab(hub,G,H);
       if(abs((ca+cb)*.5)*outer>1.533)edge(p(outer-.296),q(outer-.296),.108);
       if(abs((ca+cb)*.5)*inner>1.58)edge(p(inner+.184),q(inner+.184),.093,amber)
    }
    // Dropped toes lead to the same stone at the promenade. No split rail
    // gap remains between the quay and the two ends of the bridge deck.
    for(const k of [-1,1]){
       const rail=(x,y)=>wp(k*x,Z,y),a=rail(23.883,quay.h+1.049),b=rail(25.34,BH+1.048);
       m.pole(a,b,.062,slate,brushed,7);
       for(let t of [23.883,24.57,25.34]){
          const h=L(quay.h+1.049,BH+1.048,(t-23.883)/1.457);
          m.pole(rail(t,BH-.229),rail(t,h),.057,slate,brushed,6)
       }
       m.face(rail(23.883,quay.h+.151),rail(25.34,BH+.137),up(b,-.06),up(a,-.06),0x89acb4,R8.shadedGlass);
       f.pole(up(a,-.193),up(b,-.193),.017,lamp,R8.luminous,5);
       railBody([a[0],a[2]],[b[0],b[2]],.177,BH-.094,quay.h+1.108,'rail');
       if(k>0)for(let j=0;j<3;j++){
          const z=1932.424+j*1.615;
          line(wp(width(z)-.759,z,Y+.014),wp(width(z+.738)-.759,z+.738,Y+.014),.087,amber)
       }
    }
    // A west-to-east zebra before the bay and a radial crossing at the
    // south end form a continuous accessible walk to the central plaza.
    for(let i=-8;i<=8;i++){
       const x=i*.731;
       line(wp(x,centerZ-halfZ,Y+.018),wp(x,centerZ+halfZ,Y+.018),.362)
    }
    for(let i=0;i<7;i++){
       const z=T+3.019+i*.737;
       line(wp(-1.291,z,Y+.018),wp(1.291,z,Y+.018),.352)
    }
    const stopN=1927.537,stopS=1931.311;
    line(wp(-width(stopN)+.317,stopN,linkY(stopN)+.019),wp(-.132,stopN,linkY(stopN)+.019),.258);
    line(wp(bed(stopS)+.188,stopS,Y+.019),wp(width(stopS)-.284,stopS,Y+.019),.255);
    line(circle(.674,inner+.26,.017),circle(.674,outer-.345,.017),.239);
    const stud=(x,z,y)=>f.panel(X+x,y+.015,z,.087,.025,.088,0xc8984d,brushed);
    for(let i=-4;i<=4;i++)for(let side of [-1,1])for(let k of [0,1]){
       stud(side*(7.337+k*.16),centerZ+i*.199,Y+.008);
       stud(.215*i,side===1?T+outer+.433+k*.17:T+inner-.442-k*.151,Y+.009)
    }
    function arrow(x,z,a,y,l){
       const p=(t,v)=>wp(x+v*cos(a)+t*sin(a),z+v*sin(a)-t*cos(a),y);
       line(p(-l*.48,0),p(l*.22,0),.179);
       const tip=p(l*.5,0),A=p(l*.083,-.479),B=p(l*.083,.479);
       paint(ink,tip,A,B,B,white)
    }
    arrow(-lane(1934.9),1934.9,PI,Y+.016,3.135);
    arrow(lane(1938.94),1938.94,0,Y+.016,2.539);
    for(const a of [.351,PI-.531]){
       const p=circle(a,R);
       arrow(p[0]-X,p[2],PI-a,Y+.018,2.47)
    }
    // Anodised blue edging and two low planted fingers frame a clear
    // centre. The cast-stone band sits wholly outside the body sweep.
    for(const k of [-1,1]){
       const x=X+k*1.853,y=Y+.061,z=1938.299;
       const dims=[x,z,.886,5.804,0,y-.126,y+.484,'planter'];
       m.panel(x,y+.164,z,.878,.47,5.79,0xaaa99f,stone,.061);
       m.panel(x,y+.395,z,.913,.121,5.823,0xe3dfd3,stone,.031);
       m.panel(x,y+.464,z,.716,.031,5.616,0x4e5649,plain);
       m.panel(x-k*.447,y+.231,z,.058,.074,5.629,0x346069,brushed);
       f.panel(x-k*.478,y+.209,z,.02,.032,5.486,lamp,R8.luminous);
       bodyAt(x,z,dims[2],dims[3],dims[5],dims[6],dims[7]);
       piers.push(dims)
    }
    if(typeof Canopy10!=='undefined'){
       const g=Canopy10.crag[1].mid,bushes=new THREE.InstancedMesh(g,Canopy10.leaf,20);
       const M=new THREE.Matrix4(),size=new V(),col=new THREE.Color();
       for(let i=0;i<20;i++){
          const k=i<10?-1:1,o=i%10;
          M.makeRotationY(i*1.87).scale(size.set(.411,.536+.088*(o%4),.413))
             .setPosition(X+k*1.853+.079*sin(i*7.151),Y+.681,1935.937+.524*o);
          bushes.setMatrixAt(i,M);bushes.setColorAt(i,col.setHex(i%3?0xb0c698:0x9db69a))
       }
       bushes.name='海门 · 银叶矮篱';bushes.receiveShadow=true;
       bushes.computeBoundingSphere();lens.add(bushes)
    }
    const roadGroup=m.end();f.end();ink.end();
    Asphalt10.bind(roadGroup,tar,guides);
    const obj={X,Z,T,R,outer,inner,toe,promenade,neck,centerZ,halfZ,stopN,stopS,
       width,dry,lane,bed,support,tyre,base,near,lens,tar,piers,linkY};
    obj.brake=yieldAt(obj,Y);
    partial9.reefGate=obj;return obj
 }
 // Forecast the full swept body, not an infinitely long tangent at the
 // entry to the bend. Only the last few metres of this one line use it.
 function yieldAt(q,Y){
    const {X,T,R,lane,centerZ,stopN,stopS}=q,L=PI*R;
    return (p,u,r)=>{
       if(!u||abs(u.x-X)>9.68||u.z<1926.63||u.z>T+8.99||abs(u.y-Y)>1.34)return 1;
       const t=p.z<T?p.x<X?p.z-T:L+T-p.z:R*atan2(p.z-T,X-p.x);
       const reach=2.21+p.speed*.891;
       // At a timetabled stop only movement is held, never the clock.
       if(p.leg===2&&p.speed===0)return 1;
       const x=u.x-X;
       if(abs(u.z-centerZ)<1.239+r&&abs(x)<6.689+r){
          if(t<0&&x<r&&p.z<stopN)return clamp((stopN-p.z-3.979)/reach,0,1);
          if(t>L&&x>-r&&p.z>stopS)return clamp((p.z-stopS-4.073)/reach,0,1)
       }
       if(abs(x)<1.413+r&&u.z>T+2.491-r&&u.z<T+8.05+r&&t<R*.674)
          return clamp((R*.674-4.402-t)/reach,0,1);
       for(let d=0;d<=reach+.64;d+=.294){
          const g=t+d,a=clamp(g/R,0,PI),dx=sin(a),dz=cos(a);
          const z=g<0?T+g:g>L?T+L-g:T+R*sin(a);
          const x=X+(g<0?-lane(z):g>L?lane(z):-R*cos(a));
          const forward=(u.x-x)*dx+(u.z-z)*dz,side=(u.x-x)*dz-(u.z-z)*dx;
          if(abs(side)<1.412+r&&forward>=-.126&&forward<=3.726+r)
             return clamp((d-.595)/reach,0,1)
       }
       return 1
    }
 }
 return {build}
})();
