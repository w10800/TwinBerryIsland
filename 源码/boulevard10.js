// Regional boulevards. One invariant cross section from the highway joint
// to the far end, including the main crossroads and all municipal bridges.
// Stations and dimensions are in surveyed world metres. North is −Z.
const Boulevard10=(()=>{
 'use strict';
 const {abs,floor,ceil,sin,cos,min,max,hypot,sqrt,PI}=Math;
 const section=Object.freeze({half:24,curb:20.5,walk:22.15,lane:3.25,median:2,stop:50,turn:44.75});
 const {half,curb,walk}=section,sides=[-1,1];
 const lanes=Array.from({length:6},(_,i)=>1+(i+.5)*section.lane);
 const ivory=0xf0eee1,amber=0xe8af52,edge=0xc9cdca,tar=0x475862;
 const leaf=0x528046,stone=0xb9b4a6,zinc=0x8b979a,ink=0x29414a;
 const avenues=[],works=[],swales=[],lamps=[],trees=[],joints=[];
 const digest={towns:0,roads:0,metres:0,arrows:0,crossings:0,slips:0,blocks:0};
 let asphalt;
 // The asphalt is a single coloured ribbon between adjacent kerbs.
 // Signed lateral UVs are shared with the highway. Continuous tyre wear
 // and the dashed lines are mip-filtered even in an overhead photograph.
 function finishAsphalt(){
    if(asphalt)return asphalt;
    asphalt=R8.phong('十二车道 · 细级配沥青',0xffffff,18,0x202526);
    asphalt.customProgramCacheKey=()=>'boulevard/asphalt/1';
    asphalt.userData.islandLight=true;
    asphalt.onBeforeCompile=sh=>{
       Asphalt10.attach(sh);
       const io='varying vec2 boulevardUV;varying vec3 boulevardSpan;\n';
       sh.vertexShader='attribute vec3 zone100;\n'+io+sh.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\n boulevardUV=uv; boulevardSpan=zone100;');
       sh.uniforms.boulevardNight=nightMix;
       sh.fragmentShader=io+'uniform float boulevardNight;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          vec2 bv=vec2(boulevardUV.x,abs(boulevardUV.y));
          vec2 bw=clamp(fwidth(boulevardUV),vec2(.001),vec2(.9));
          float junction=step(-.5,boulevardSpan.y);
          float r=abs(bv.x),f=abs(mod(r-1.,3.25)-1.625);
          float solid=min(boulevardSpan.y,boulevardSpan.z);
          float dash=1.-smoothstep(1.53,1.61+bw.y,abs(mod(boulevardUV.y,8.)-4.));
          float full=1.-smoothstep(12.9,13.1,solid);
          float clear=step(1.6,r)*step(r,19.54);
          float rail=1.-smoothstep(.064,.088+bw.x,abs(f-1.625));
          float line=rail*max(dash,full)*clear*junction;
          vec3 black=blacktop10(boulevardUV);
          float wheel=tire10(f,.84)*junction;
          float chip=texture2D(asphaltField10,boulevardUV*.012).r-.5;
          float t=1.-smoothstep(.08,.48,bw.x);
          vec3 road=vec3(.079,.101,.116)*(black.x-wheel+.139*chip);
          float mark=line*t;
          diffuseColor.rgb=mix(road,vec3(.844,.849,.796),mark);
          float pale=pow(max(0.,1.-abs(r-19.)*.068),2.);
          float pools=pale*pow(.5+.5*cos(boulevardUV.y*.2199),3.);
          float litRoad=.112+.37*pools+.075*(1.-junction);
       `).replace('#include <opaque_fragment>',`
          outgoingLight+=boulevardNight*diffuseColor.rgb*vec3(1.,.898,.747)*(litRoad+.13*mark);
          #include <opaque_fragment>`)
    };
    return asphalt
 }
 function start(q){
   const work=q.avenue={q,xyz:[],uv:[],ends:[],indices:[],spans:[],trees:[],lights:[],crossings:[]};
   avenues.push(work);digest.towns++;digest.roads+=2;
   // Old sidewalk lights stood in what is now a moving lane.
   const keep=([x,z])=>abs(x-q.x)>24.73&&abs(z-q.z)>24.73;
   q.trees=q.trees.filter(keep);q.lights=q.lights.filter(keep)
 }
 function asphaltQuad(q,h,a,b,axis,w,intersection=false){
    if(b-a<.00001)return;
    const {xyz,uv,ends,indices}=q.avenue,N=xyz.length/3;
    for(const [d,v] of [[a,w],[b,w],[b,-w],[a,-w]]){
       const x=h?d:axis+v,z=h?axis+v:d;
       xyz.push(x,q.G+.009,z);
       uv.push(v,d-(h?q.x:q.z));
       ends.push(-2,intersection?-2:d-a,intersection?-2:b-d)
    }
    if(h)indices.push(N,N+1,N+2,N,N+2,N+3);
    else indices.push(N,N+2,N+1,N,N+3,N+2)
 }
 function end(q){
    const a=q.avenue,g=new T.BufferGeometry();
    const normals=new Int8Array(a.xyz.length);
    for(let i=1;i<normals.length;i+=3)normals[i]=127;
    g.setAttribute('position',new T.Float32BufferAttribute(a.xyz,3));
    g.setAttribute('normal',new T.Int8BufferAttribute(normals,3,true));
    g.setAttribute('uv',new T.Float32BufferAttribute(a.uv,2));
    g.setAttribute('zone100',new T.Float32BufferAttribute(a.ends,3));
    g.setIndex(a.indices);g.computeBoundingSphere();
    a.surface=R8.draw(q.near,g,finishAsphalt(),q.name+' · 中轴与十字街面',false);
    delete a.xyz;delete a.uv;delete a.ends;delete a.indices
 }
 // Coordinate frames turn with the street. Every paint mark faces the sky.
 function horizontal(m,A,B,C,D,tint,style=-1,glow=0){
    const area=(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]);
    if(area>0)m.face(A,B,C,D,tint,style,1,1,glow);
    else m.face(C,B,A,D,tint,style,1,1,glow)
 }
 const space=(q,r)=>(d,v,y=.033)=>r.orientation?[d,q.G+y,r.cross+v]:[r.cross+v,q.G+y,d];
 function rect(kit,at,a,b,p,w,y,col,k=-1,lit=0){
    if(b-a<.0001||w<.0001)return;
    horizontal(kit,at(a,p+w/2,y),at(b,p+w/2,y),at(b,p-w/2,y),at(a,p-w/2,y),col,k,lit)
 }
 function paint(kit,A,B,w,colour,glow=0){
    const x=B[0]-A[0],z=B[2]-A[2],r=w/(2*max(.0001,hypot(x,z)));
    const a=(v,k)=>[v[0]+k*z*r,v[1],v[2]-k*x*r];
    horizontal(kit,a(A,1),a(B,1),a(B,-1),a(A,-1),colour,-1,glow)
 }
 function arrow(kit,at,d,k,v,dir,turn){
    const base=(x,z)=>at(d+dir*x,k*(v+z),.035);
    const strip=(a,b,r=.232)=>paint(kit,base(...a),base(...b),r,ivory,1);
    const head=(p,f,n)=>{
       const t=(x,z)=>base(p[0]+f*x-n*z,p[1]+n*x+f*z);
       horizontal(kit,t(-1.45,-.561),t(-1.45,.561),t(.014,.025),t(.014,-.025),ivory,-1,1)
    };
    if(!turn){
       strip([-2.08,0],[.831,0]);head([2.17,0],1,0)
    }else{
       const arc=t=>[.213+1.11*sin(t),turn*(-.289+1.11*(1-cos(t)))];
       strip([-2.09,-.289*turn],arc(0));
       for(let j=0;j<6;j++)strip(arc(1.066*j/6),arc(1.066*(j+1)/6));
       const a=arc(1.066);
       const f=cos(1.066),n=turn*sin(1.066);
       horizontal(kit,base(a[0]-.463*n,a[1]+.463*f),base(a[0]+.463*n,a[1]-.463*f),
          base(a[0]+f*.978+n*.019,a[1]+n*.978-f*.019),base(a[0]+f*.978-n*.019,a[1]+n*.978+f*.019),ivory,-1,1)
    }
    digest.arrows++
 }
 function planted(q,r,d,gap=0){
    const h=r.orientation,D=abs(d-(h?q.x:q.z));
    const port=h?(d<q.x?'W':'E'):(d<q.z?'N':'S');
    if(q.slow10.routes.ports.includes(port)&&abs(D-25.875)<6.24+gap)return false;
    if(min(d-r.a,r.b-d)<32.6+gap)return false;
    for(const s of q.slow10.routes.lanes)if(s.road===r&&s.folded&&min(abs(d-s.a),abs(d-s.b))<7.5+gap)return false;
    return true
 }
 function green(q,r,s,kit,past,at){
    const l=s.a+(s.prev?4.18:.168),u=s.b-(s.next?4.18:.168);
    if(u-l<5.86)return;
    const shade=[0x425d40,0x608446,0x749c55,0x57885b,0x588450],petals=[0xffd38d,0xfabad0,0xedecc8,0xffc582];
    const near=(p,a,b,w,h,c)=>rect(kit,at,a,b,p,w,h,c);
    const bed=(a,b)=>{
       if(b-a<3.8)return;
       const start=a+.76,stop=b-.76;
       // Shoulder stones, a rounded tip and a bronze light at each end.
       rect(past,at,a,b,0,1.97,.056,0x6d8c4d,-2);
       rect(kit,at,start,stop,0,1.982,.057,0x859091,-2);
       rect(kit,at,start,stop,0,1.572,.125,0x436644,-1);
       for(const e of sides){
          const v=e*.942;
          const A=at(start,v,.011),B=at(stop,v,.011),C=at(stop,v,.154),D=at(start,v,.154);
          kit.face(A,B,C,D,0xb6b7ab);kit.face(D,C,B,A,0xb6b7ab);
          near(e*.833,start,stop,.222,.154,edge);
          const tip=e>0?stop:start;
          for(let j=0;j<9;j++){
             const p=t=>at(tip+e*.762*sin(t),.944*cos(t),.153);
             const q=p(j*PI/9),r=p((j+1)*PI/9),base=at(tip,0,.153);
             horizontal(kit,base,q,r,base,edge);
             paint(kit,q,r,.043,0xf6cf73,1)
          }
          rect(kit,at,tip-.125,tip+.125,0,1.37,.161,0xffd09b,-1,1)
       }
       const n=max(2,ceil((stop-start)/1.501));
       for(let j=0;j<n;j++){
          const i=j+q.index,A=start+j*(stop-start)/n,B=start+(j+1)*(stop-start)/n;
          const height=k=>.487+.086*cos(.793*k)+.068*sin(1.619*k);
          const p=(d,k,s)=>at(d,s*.711,.182),t=(d,k,s)=>at(d,s*.472,height(k));
          const left=t(A,i,-1),right=t(A,i,1),next=t(B,i+1,1),end=t(B,i+1,-1);
          horizontal(kit,left,right,next,end,shade[(i+2)%5]);
          for(let v of sides){
             const c=shade[(i+(v>0?2:0))%5];
             horizontal(kit,p(A,i,v),t(A,i,v),t(B,i+1,v),p(B,i+1,v),c);
             if(j%3===0){
                const [x,y,z]=at((A+B)/2,v*.491,height(i)-.018);
                kit.box(x,y,z,.218,.079,.23,petals[i%4])
             }
          }
       }
       swales.push({q,r,a:start,b:stop})
    };
    let prev=null;
    const n=ceil(u-l);
    for(let i=0;i<=n;i++){
       const d=l+(u-l)*i/n;
       if(planted(q,r,d)){if(prev===null)prev=d}
       else if(prev!=null){bed(prev,d);prev=null}
    }
    if(prev!=null)bed(prev,u)
 }
 function pave(q,s,kit,past){
    const {a,b,road:r}=s,h=r.orientation,L=b-a,at=space(q,r);
    const openings=s.openings=typeof Elevated10==='undefined'?null:Elevated10.sockets?.(q,s);
    const tile=h?-3:-4;
    s.knots=[a,b];s.merges=[];
    s.strips=12;
    const cuts=[a,b];
    for(const p of openings||[])cuts.push(p.a,p.b);
    cuts.sort((i,j)=>i-j);
    q.avenue.spans.push(s);digest.metres+=L;
    asphaltQuad(q,h,a,b,r.cross,curb);
    rect(past,at,a,b,0,2*curb,.009,tar,-2);
    for(let i=1;i<cuts.length;i++){
       const u=cuts[i-1],v=cuts[i],off=(u+v)/2;
       if(openings?.some(p=>p.a<=off&&p.b>=off))continue;
       for(let e of sides){
          for(const dst of [kit,past])
             rect(dst,at,u,v,e*(half+curb)/2,half-curb,.032,stone,tile);
          rect(kit,at,u,v,e*(curb-.194),.129,.019,ivory,-1,1);
          rect(kit,at,u,v,e*(curb+.086),.172,.049,edge);
          rect(kit,at,u,v,e*(curb+.441),.326,.038,0x8e978e,tile);
          rect(kit,at,u,v,e*23.183,.074,.041,0x626e65);
          rect(kit,at,u,v,e*23.656,.566,.041,0x8e957e,tile)
       }
    }
    for(let e of sides){
       const n=e>0?s.next:s.prev,dir=h?e:-e;
       const lo=a+(s.prev?4.35:.05),hi=b-(s.next?4.35:.05);
       rect(kit,at,lo,hi,e*1.11,.122,.026,amber,-1,1);
       for(let d=lo+1.124;d<hi-.21;d+=7.3)
          rect(kit,at,d,d+.188,e*1.134,.146,.037,0xffde9a,-1,1);
       if(!n||L<21)continue;
       const edge=e>0?b:a;
       const d=edge-11.23*e;
       const main=!n.h.j&&!n.v.j;
       const right=n.edges.find(p=>p.motor&&p.road!==r&&(p.prev===n?1:-1)===dir);
       const left=n.edges.find(p=>p.motor&&p.road!==r&&p!==right);
       for(let j=0;j<6;j++){
          const v=lanes[j];
          const bend=j===0&&left?-1:j===5&&right?1:0;
          arrow(kit,at,d,dir,v,e,bend);
          if(L>67&&main)arrow(kit,at,d-e*25.77,dir,v,e,bend)
       }
    }
    green(q,r,s,kit,past,at)
 }
 function zebra(q,n,s,kit,inside){
    const h=s.road.orientation,vertical=!h;
    const end=s.prev===n?s.a:s.b,dir=s.prev===n?-1:1;
    const center=h?n.x:n.z,side=h?dir:-dir;
    const main=!n.h.j&&!n.v.j,R=s.driveWidth/2;
    const d=inside?end+dir*1.85:end-dir*1.98;
    const at=space(q,s.road),step=main?.842:.899,bar=main?.465:.397;
    const N=floor((R-.228)/step),w=inside?1.418:1.305;
    const p={n,walk:d,R,dir,stop:end-dir*3.978,edge:end,side};
    if(s.zebras.some(t=>abs(t-d)<.05))return p;
    for(let j=-N;j<=N;j++)rect(kit,at,d-w,d+w,j*step,bar,.044,ivory,-1,1);
    rect(kit,at,p.stop-.174,p.stop+.174,side*(R+.95)*.5,R-1.29,.037,ivory,-1,1);
    for(let v of sides){
       const offset=v*(R+.531);
       rect(kit,at,d-w,d+w,offset,.534,.052,0xdaaf64);
       for(let j=-4;j<=4;j++)rect(kit,at,d+.278*j-.029,d+.278*j+.029,offset,.441,.056,0x97694a)
    }
    s.zebras.push(d);
    if(s.prev===n)s.inkA=p;else s.inkB=p;
    q.avenue.crossings.push(p);digest.crossings++;
    return p
 }
 function junction(q,n,kit,past){
    const {x,z,h,v}=n,Y=q.G;
    const X=v.width*.5,Z=h.width*.5,hub=!h.j&&!v.j;
    const ax=n.edges.filter(s=>s.motor),arm=(r,e)=>ax.find(s=>s.road===r&&(e>0?s.prev:s.next)===n);
    const rows=(r,e)=>arm(r,e)?.driveWidth*.5||0;
    const W=max(rows(v,1),rows(v,-1)),D=max(rows(h,1),rows(h,-1));
    const id={x,z,y:Y,X,Z,W,D,arms:[]};joints.push(id);
    const owner=n.doubleWay;
    if(owner)owner.junctions.push(id);
    n.mouth10=hub?'boulevard':ax.length>=4?'cross':ax.length===3?'junction':'walkway';
    asphaltQuad(q,true,x-X,x+X,z,Z,true);
    past.horizontal(x,Y+.008,z,X*2,Z*2,tar,-2);
    // A true quadrant return from each side street. Radius meets both
    // straight kerb stones on a tangent, even at a one-sided T junction.
    for(const k of sides)for(const e of sides){
       const w=rows(v,e),d=rows(h,k);
       const radius=max(.02,min(X-w,Z-d));
       const corner=[x+k*X,Y+.031,z+e*Z];
       const p=(a,up=.032,shift=0)=>[x+k*(w+radius-(radius+shift)*cos(a)),Y+up,z+e*(d+radius-(radius+shift)*sin(a))];
       const flat=(A,B,C)=>{for(const out of [kit,past])horizontal(out,corner,A,B,C||corner,stone,-3)};
       if(X>w+radius+.001)flat(p(PI/2),[x+k*X,Y+.032,z+e*d]);
       if(Z>d+radius+.001)flat([x+k*w,Y+.032,z+e*Z],p(0));
       for(let j=0;j<7;j++){
          const a=j*PI/14,b=(j+1)*PI/14;
          flat(p(a),p(b));
          horizontal(kit,p(a,.052),p(b,.052),p(b,.052,-.16),p(a,.052,-.16),edge)
       }
    }
    for(const s of ax){
       if(!s.broad){
          if(owner){
             const p=s.zebras?.length?s.zebras.find(t=>abs(t-(s.prev===n?s.a:s.b))<5):null;
             const data=p!=null?{walk:p,stop:p+(s.prev===n?1:-1)*1.95,dir:s.prev===n?-1:1,R:s.driveWidth/2}:zebra(q,n,s,kit,false);
             id.arms.push({road:s.road,d:data.walk,...data})
          }
          continue
       }
       // One crosswalk on each side of a central box. At a side-street
       // crossing the kerb cut is behind the stop, level with the walk.
       const data=zebra(q,n,s,kit,hub);
       if(owner)id.arms.push({road:s.road,d:data.walk,...data})
    }
    // Curved turn guides and short lane continuations are confined to
    // the inside of the stop bars. Keep the middle of the junction open.
    if(hub){
       for(let k of sides)for(let e of sides){
          for(let i=0;i<5;i++){
             const a=.065+.289*i,b=a+.142;
             const p=t=>[x+k*(20.28-1.434*cos(t)),Y+.026,z+e*(20.28-1.434*sin(t))];
             paint(kit,p(a),p(b),.112,ivory)
          }
          const circle=t=>[x+k*(20.5-23.125*cos(t)),Y+.021,z+e*(20.5-23.125*sin(t))];
          for(let j=1;j<8;j++){
             const a=j*PI/16-.038;paint(kit,circle(a),circle(a+.069),.136,0xe7e1c7)
          }
       }
    }else{
       const r=h.j?v:h,along=r.orientation?x:z,run=r.orientation?X:Z,at=space(q,r);
       for(const e of sides){
          for(let j=1;j<=5;j++)rect(kit,at,along-1.33,along+1.33,e*(1+3.25*j),.123,.029,ivory,-1,1);
          for(const i of [-1,1])rect(kit,at,along+i*run*.738-.64,along+i*run*.738+.64,e*1.11,.097,.028,amber,-1,1)
       }
    }
 }
 // City-specific planting. Trees share their crown geometry only. Stems,
 // mast positions and canopy clearance are measured at each actual site.
 const avenuesOf={
   step:[0,3],bay:[4,0],aero:[3,1],work:[1,4],river:[0,4],east:[2,0],
   south:[1,0],pier:[2,3],arts:[4,1],reef:[2,4],grove:[0,3],lake:[0,4],
   jade:[4,3],head:[3,2],north:[1,3],fruit:[4,4],woods:[3,1],riverbend:[1,0],
   falls:[4,0],garden:[1,4],resort:[4,2],sail:[2,2],quiet:[3,0],hearth:[0,3],
   seaside:[1,2],forest:[3,0],red:[1,1],lodge:[3,3]
 };
 const silver=0x93a3a6,graphite=0x2b424d,bronze=0xaa8758,linen=0xffe5ad;
 const nearRoot=new T.Group();
 nearRoot.name='城市大道 · 林荫与夜间照明';scene.add(nearRoot);
 const templates=new Map(),zones=[],skirt=[],postBoxes=[];
 let crownGeo,bushGeo,lantern;
 function canopy(kind,detail){
    if(!crownGeo)crownGeo=new T.IcosahedronGeometry(1,1);
    if(!bushGeo)bushGeo=new T.IcosahedronGeometry(1,0);
    const g=new T.Group(),m=R8.model(g,false),wood=0x674e39,mid=kind===5;
    const geo=detail?crownGeo:bushGeo;
    const solid=R8.plain;
    const hues=[[0x48733a,0x588440,0x759852,0x80a858],[0x994836,0xb06434,0xce7a3b,0xd89042],
      [0x456b3d,0x658b41,0x78a743,0x8fac56],[0x24523f,0x326748,0x437858,0x63905e],
      [0x975566,0xbd7782,0xe1999c,0xf5bcae],[0x30563d,0x46714c,0x587e45,0x799454]][kind];
    const part=(x,y,z,w,h,d,c,a=0)=>m.primitive(geo,x,y,z,w,h,d,c,solid,[.171,a,.083]);
    const rod=(a,b,r,c)=>m.pole(a,b,r,c,solid,detail?7:4);
    const tall=mid?2.86:4.58;
    rod([0,-.027,0],[0,tall,0],mid?.101:.143,wood);
    if(detail){
       m.disc(0,.084,0,mid?.132:.215,.186,wood,solid,10);
       if(!mid){
          const A=0x737971;
          m.disc(0,.051,0,.436,.061,0x46534a,solid,12);
          for(let i=0;i<6;i++){
             const a=i*PI/3;
             rod([.15*cos(a),.092,.15*sin(a)],[.408*cos(a),.092,.408*sin(a)],.014,A)
          }
       }
    }
    if(kind===2){
       const n=detail?14:8;
       for(let i=0;i<n;i++){
          const a=i*2.4,dx=cos(a),dz=sin(a),t=i%3;
          const end=2.167-.162*t,rise=.46+t*.291;
          const leaf=(f,k)=>{
             const x=f*end,v=k*.328*(.046+sin(PI*f)**.56);
             const y=4.477+rise*sin(2.41*f)-1.13*f*f+t*.314*f-.132*abs(k);
             return [dx*x-dz*v,y,dz*x+dx*v]
          };
          const count=detail?6:3;
          for(let j=0;j<count;j++)for(let k of sides){
             const s=j/count,t=(j+1)/count;
             m.face(leaf(s,0),leaf(s,k),leaf(t,k),leaf(t,0),hues[(j+i)%4],solid)
          }
       }
       if(detail)for(let i=0;i<3;i++)part(.231*cos(i*2.09),4.234,.213*sin(i*2.09),.22,.293,.203,0x8c813a)
    }else if(mid||kind===3){
       const n=mid?3:4;
       for(let j=0;j<n;j++){
          const y=(mid?3.1:4.11)+j*(mid?.76:.731);
          const w=(mid?.954:1.676)*(1-.162*j);
          part(sin(j)*.067,y,.068*cos(j),w,mid?1.075:1.03,w*.94,hues[j],j)
       }
    }else{
       const count=detail?7:3;
       for(let i=0;i<count;i++){
          const a=2.4*i,d=detail?.947:.794;
          const x=d*cos(a),z=d*sin(a),y=4.887+.704*sin(i*1.641)*.536;
          if(detail)rod([0,2.918+i*.141,0],[.924*x,y,.924*z],.055,wood);
          const k=detail?1.31:1.581;
          part(x,y,z,k,1.276+.233*cos(a*3.093),k*.899,hues[i%3],a)
       }
       part(-.04,5.777,.021,1.65,1.23,1.732,hues[3],.291);
       if(detail)for(let i=0;i<13;i++){
          const a=i*2.399,k=1.673+.221*sin(a*.724);
          part(k*cos(a),5.015+.533*sin(1.44*i),k*sin(a),.603,.627,.582,hues[i%4],a)
       }
    }
    return m.end()
 }
 function lightForm(central,detail){
    const g=new T.Group(),m=R8.model(g,false),metal=R8.plain,light=R8.luminous;
    const H=central?8.167:6.233,L=central?3.751:1.787;
    m.disc(0,H*.5,0,central?.109:.073,H,graphite,metal,detail?10:5);
    if(detail){
       m.disc(0,.231,0,.194,.462,graphite,metal,10);
       for(let h of [.47,.657,1.721,H-.117])m.disc(0,h,0,.139,.054,bronze,metal,9);
       m.disc(0,1.337,0,.102,1.269,silver,metal,9)
    }
    for(const e of central?sides:[1]){
       const neck=t=>[e*L*t,H-.716+1.433*(1-(1-t)**2),0];
       const n=detail?5:2;
       for(let j=0;j<n;j++){
          m.pole(neck(j/n),neck((j+1)/n),.084,graphite,metal,5)
       }
       const x=e*L,y=H+.726;
       m.panel(x,y,0,1.382,.188,.464,graphite,metal);
       m.panel(x-e*.038,y-.117,0,1.186,.065,.343,linen,light);
       if(detail){
          m.panel(x,y+.109,0,1.128,.041,.385,silver,metal);
          for(let j of sides)m.panel(x+j*.431,y-.16,0,.022,.027,.368,bronze,metal)
       }
    }
    return m.end()
 }
 function sample(type,detail){
    const key=type+(detail?16:0);
    let set=templates.get(key);
    if(!set){
       const tree=type<6;
       const proto=tree?canopy(type,detail):lightForm(type===7,detail);
       const n=tree?trees.filter(t=>t.kind===type).length:lamps.filter(t=>t.kind===type).length;
       const batches=proto.children.map(src=>{
          const m=new T.InstancedMesh(src.geometry,src.material,max(1,n));
          m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;
          m.name=tree?'大道 · '.concat(['香樟','红枫','棕榈','雪松','海棠','塔柏'][type]):type===7?'主路 · 双臂路灯':'侧街 · 悬挑灯';
          m.count=0;m.visible=false;m.receiveShadow=true;nearRoot.add(m);return m
       });
       set={batches,count:0};templates.set(key,set)
    }
    return set
 }
 // Project each public doorway onto its sidewalk, including the east
 // companion tower. Reserve the unobstructed five metres on either side
 // for the whole route from the zebra to the physical entrance.
 function doorway(q,r,d,v,pad=5.24){
    const h=r.orientation,dir=Math.sign(v);
    if(r.j||!dir)return false;
    const matches=p=>Math.sign((h?p.z:p.x)-r.cross)===dir&&abs(d-(h?p.x:p.z))<pad;
    if(h&&[...(q.civicSites||[]),q.eastCourt].some(p=>p&&matches(p)))return true;
    for(const c of q.mall?.cells||[]){
       if(c.h===h||Math.sign((h?c.z:c.x)-r.cross)!==dir)continue;
       // Qingchuan selects its centre bay during fit-out, after the
       // street crew. Reserve the surveyed gate of both wave pavilions.
       const wave=q.key==='step'&&abs(c.x-c.wing.x)<10&&c.z-c.wing.z< -45;
       const gate=(c===q.mall.gate||wave)&&h?9.263:pad;
       const edge=abs((h?c.z:c.x)-r.cross)-(h?c.rz:c.rx);
       if(edge<39&&abs((h?c.x:c.z)-d)<gate)return true
    }
    for(const b of q.buildings)if(b.street===r&&matches(b))return true;
    return false
 }
 function finish(bridges){
    const flora=landscapeGroup('都市 · 沿街乔木与中央花木',1197);
    const tints=[0xc9efad,0xf5c657,0x9ed4b7,0xa3d9c0,0xffbca8,0x94c384];
    const colorsOfWood=new T.Color(0xc19a72);
    for(const a of avenues){
       const q=a.q,items=[],colors=avenuesOf[q.key];
       const h=q.G,receivers=[],fog=[],glows=[];
       zones.push({q,items});
       function ready(r,d,v,size){
          const p=space(q,r)(d,v,0),x=p[0],z=p[2];
          // A clear crossing includes both tactile fields, the vertical
          // access strips and a boarding path in front of every platform.
          if(bridges.reserved(x,z,size+.51))return false;
          if(abs(x-q.x-24.926)<4&&abs(z-q.z-24.386)<4)return false;
          if(abs(v)>1&&doorway(q,r,d,v))return false;
          if(abs(x-q.x)<29.5&&abs(z-q.z)<29.5)return false;
          if(q.express10&&abs(x-q.express10.X)<33.9&&abs(z-q.z)<28)return false;
          if(TownWays10.reserved(x,z,size+.12))return false;
          if(v&&q.ravine&&inside(q.ravine,x,z,3.06))return false;
          const az=r.orientation?x-q.x:z-q.z;
          const port=r.orientation?(az<0?'W':'E'):(az<0?'N':'S');
          const coach=q.slow10.routes.ports.includes(port);
          if(v&&coach&&abs(abs(az)-50)<5.99&&
             (q.key==='south'&&!r.orientation||v*Math.sign(az)*(r.orientation?1:-1)>0))return false;
          if(v&&q.key==='sail'&&!r.orientation)return false;
          for(const b of walls.get(locKey(x,z))||[]){
             if(b.bottom>=h+7.11||b.top<h+.212||!hit(b,x,z,min(size+.25,.96)))continue;
             return false
          }
          return true
       }
       const inside=(r,x,z,g)=>abs(r.x-x)<r.rx+g&&abs(r.z-z)<r.rz+g;
       const random=(a,b)=>R8.hash(q.index*43217+a,b+7326);
       const put=(r,d,v,kind,s,seed)=>{
          const [x,y,z]=space(q,r)(d,v,.034),central=abs(v)<1;
          const tree=kind<6;
          const turn=tree?random(seed,141)*2*PI:r.orientation?(v>0?PI/2:-PI/2):(v>0?PI:0);
          // The beam soffit of the first public floor is at 7.74 m.
          // Suppress taller masts only where a gallery actually spans it.
          const low=q.mall?.wings.some(w=>inside(w,x,z,2.9))||
             q.mall?.links.some(b=>inside(b,x,z,1.7))||q.express10&&abs(x-q.express10.X)<13;
          if(low)s=min(s,tree?.941:central?.726:.911);
          const m=new T.Matrix4().makeRotationY(turn);
          m.scale(new V(s,s,s));m.setPosition(x,y,z);
          const p={x,y,z,kind,s,central,m,rank:q.index};
          if(!tree||kind===2)items.push(p);
          (tree?trees:lamps).push(p);(tree?a.trees:a.lights).push(p);
          if(tree){
             const R=(central?.933:kind===3?1.572:1.979)*s;
             if(kind!==2){
                const species=kind===3?2:central?3:(kind+q.index)%3;
                const matrix=central?(x,y,z,w,h,d,a)=>Canopy10.frame(x,y,z,w*.566,h,d*.566,a):Canopy10.frame;
                const height=(central?5.89:7.524)*s;
                Canopy10.plant(flora.add,matrix,x,y-.035,z,height,R,.895,turn,
                   new T.Color(tints[kind]),colorsOfWood,species,25,89,1130,true)
             }
             const H=(central?5.79:kind===2?6.24:7.12)*s;
             const r0=(central?.093:.135)*s;
             block(x,z,2*r0,2*r0,0,y-.092,y+H*.762,'trunk');
             canopyAt(x,z,R,y+max(2.69,H*.471),y+H);
             receivers.push([x,y+.052,z,R*1.47,.27])
          }else{
             const w=central?.117:.087,level=y+(central?8.91:6.96)*s;
             block(x,z,w*2,w*2,0,y-.093,level,'streetlight');
             const width=central?3.751:1.787;
             for(let e of central?sides:[1]){
                const t=m.elements,U=x+t[0]*width*e,V=z+t[2]*width*e;
                fog.push([U,level-.167*s,V]);
                Skyline9.lamp(U,level-.167*s,V,.678,.487,.985);
                glows.push([U,y+.053,V,central?8.523:6.614,central?.239:.228])
             }
          }
       };
       for(const [id,s] of a.spans.entries()){
          const {a:l,b:u,road:r}=s;
          const length=u-l-11.64;
          if(length<4.9)continue;
          const n=max(1,ceil(length/5.841));
          for(let j=0;j<n;j++){
             const d=l+5.82+length*(j+.5)/n,seed=id*23+j*11;
             for(let e of sides){
                const side=e*23.554,isLamp=(j+id)%5===0;
                if(!ready(r,d,side,isLamp?.427:.919))continue;
                const kind=colors[(id+(r.orientation?1:0))%2];
                put(r,d,side,isLamp?6:kind,isLamp?1:.845+random(seed+e,83)*.226,seed+e)
             }
          }
       }
       for(const [i,b] of swales.entries()){
          if(b.q!==q)continue;
          const length=b.b-b.a;
          if(length<6.73)continue;
          const n=max(1,floor(length/6.378));
          for(let j=0;j<n;j++){
             const d=b.a+(j+.5)*length/n,offset=(i+j)%2?-.566:.566;
             if(!ready(b.r,d,offset,.283))continue;
             const mast=(j+i)%4===1;
             put(b.r,d,offset,mast?7:5,mast?1:.847+random(i,j)*.197,i*9+j)
          }
       }
       // Each district owns one set of light pools, one bead buffer and
       // one set of shade contacts. No runtime lights or per-tree meshes.
       const planes=(array,mat,lit)=>{
          const xyz=[],uv=[],index=[],tone=[];
          for(const [x,y,z,d,k]of array){
             const i=xyz.length/3;
             for(const [u,v]of [[-1,-1],[1,-1],[1,1],[-1,1]]){
                xyz.push(x+d*u,y,z+d*v);uv.push(u,v);
                if(lit)tone.push(k,k*.734,k*.436)
             }
             index.push(i,i+2,i+1,i,i+3,i+2)
          }
          const g=new T.BufferGeometry();
          g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
          if(lit)g.setAttribute('lightTone',new T.Float32BufferAttribute(tone,3));
          g.setIndex(index);g.computeBoundingSphere();
          const mesh=new T.Mesh(g,mat);mesh.name=q.name+(lit?' · 林荫道灯光':' · 行道树影');mesh.renderOrder=lit?4:2;
          q.near.add(mesh);return mesh
       };
       if(!lantern)lantern=new T.ShaderMaterial({
          transparent:true,depthWrite:false,uniforms:{night:nightMix},
          vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader:'varying vec2 vU;uniform float night;void main(){float t=max(0.,1.-dot(vU,vU));gl_FragColor=vec4(.023,.045,.034,(.285-night*.152)*t*t);}'
       });
       if(receivers.length)planes(receivers,lantern,false);
       if(glows.length){
          // TownLight10 is installed after bridge construction. Delay
          // material lookup until the first view update.
          const light=planes(glows,lantern,true);
          skirt.push(light);
          const g=new T.BufferGeometry();
          g.setAttribute('position',new T.Float32BufferAttribute(fog.flat(),3));
          const dots=new T.Points(g,Boroughs10.lightMaterial);
          dots.name=q.name+' · 星点';dots.renderOrder=5;q.near.add(dots);
          a.halo=dots
       }
    }
    // Two instanced levels per species. Culling is per tree and retains
    // the planted silhouette in the overhead view but not the fine buds.
    flora.finish();
    for(let i of [2,6,7]){sample(i,true);sample(i,false)}
    detailCallbacks.push(refresh)
 }
 const lastView=new T.Vector3(1e5,1e5,1e5);
 let lastQuality=-1;
 function refresh(cam,quality=1,always=false){
    const eye=cam.position,lit=nightMix.value>.024;
    for(const o of skirt){o.material=TownLight10.lit;o.visible=lit}
    for(const a of avenues)if(a.halo)a.halo.visible=lit;
    if(!always&&quality===lastQuality&&lastView.distanceToSquared(eye)<1)return;
    lastView.copy(eye);lastQuality=quality;
    for(const r of templates.values())r.count=0;
    const far=quality===0?704:1150,near=quality===0?83:138;
    for(const {q,items}of zones){
       const dx=max(0,abs(q.x-eye.x)-q.w),dz=max(0,abs(q.z-eye.z)-q.d),dy=q.G-eye.y;
       if(dx*dx+dz*dz+dy*dy>far*far)continue;
       for(const a of items){
          const dist=(a.x-eye.x)**2+(a.z-eye.z)**2+(a.y-eye.y)**2;
          if(dist>far*far)continue;
          const r=sample(a.kind,dist<near*near);
          for(const o of r.batches)o.setMatrixAt(r.count,a.m);
          r.count++
       }
    }
    for(const r of templates.values())for(const o of r.batches){
       o.visible=r.count>0;o.count=r.count;
       if(o.visible){
          const a=o.instanceMatrix;
          a.clearUpdateRanges?.();a.addUpdateRange?.(0,o.count*16);a.needsUpdate=true
       }
    }
 }

 return {finishAsphalt,doorway,section,lanes,avenues,works,swales,trees,lamps,joints,digest,start,pave,junction,end,finish,nearRoot,refresh}
})();
