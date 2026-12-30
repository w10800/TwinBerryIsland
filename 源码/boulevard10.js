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
    asphalt.customProgramCacheKey=()=>'boulevard/asphalt/2';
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
          if(boulevardSpan.x< -3.5){
             float dye103=-boulevardSpan.x;
             vec3 ink103=dye103<4.5?vec3(.92,.835,.603):
                 dye103<5.5?vec3(.799,.444,.093):
                 dye103<6.5?vec3(.034,.242,.231):
                 dye103<7.5?vec3(.286,.301,.216):
                 dye103<8.5?vec3(.479,.423,.30):vec3(.226,.289,.17);
             diffuseColor.rgb=ink103*(.92+.081*black.x+.052*chip);
             mark=dye103<5.5?1.:0.;
          }
          float pale=pow(max(0.,1.-abs(r-19.)*.068),2.);
          float pools=pale*pow(.5+.5*cos(boulevardUV.y*.2199),3.);
          float litRoad=.112+.37*pools+.075*(1.-junction);
       `).replace('#include <opaque_fragment>',`
          outgoingLight+=boulevardNight*diffuseColor.rgb*vec3(1.,.898,.747)*(litRoad+.13*mark);
          #include <opaque_fragment>`)
    };
    return asphalt
 }
 // Two tangent arcs connect each approach with a concentric track. The
 // outside lane is a right-turn bypass. The four through lanes, inside
 // return service and emergency crossing share this position function.
 const centres40=[];
 function planRotary(q){
    const hub=q.slow10.nodes.find(n=>!n.h.j&&!n.v.j);
    if(!hub)return;
    const service=q.slow10.routes.lanes.filter(l=>{
       const u=l.road.orientation?q.x:q.z;
       return !l.road.j&&l.a<u+10&&l.b>u-10
    });
    const right=service.some(l=>!l.folded),fold=service.some(l=>l.folded);
    // The long pedestrian gallery in Sail keeps its two straight axes.
    const radius=q.key==='sail'?0:right?4.27:fold?4.75:5.27;
    const first=right?6.28:fold?6.67:6.72;
    const tracks=[first,first+2.96,first+5.77,first+8.5,first+11.14,first+13.75];
    const info=hub.centre40={x:q.x,z:q.z,y:q.G,radius,right,fold,key:q.key,first,tracks};
    centres40.push(info);q.avenue.centre40=info;
    if(radius)hub.h.rotary40=hub.v.rotary40=info
 }
 function offset40(info,u,v){
    const s=Math.sign(v),w=abs(v),i=max(0,(w-lanes[0])/3.25);
    const lead=10.63+i*1.95,station=abs(u);
    if(station>=lead)return v;
    const j=min(4,floor(i)),f=min(1,i-j);
    const R=info.tracks[j]+f*(info.tracks[j+1]-info.tracks[j]);
    if(R-w<.001)return v;
    // Solve |O1-O2|=R+r. At station J the arcs share position and tangent.
    const r=(lead*lead+w*w-R*R)/(2*(R-w)),J=lead*R/(R+r);
    return s*(station<=J?sqrt(max(0,R*R-u*u)):
       w+r-sqrt(max(0,r*r-(lead-station)**2)))
 }
 function atRotary(r,d,v){
    const h=r.orientation,a=r.rotary40,u=d-(h?a.x:a.z);
    let off=abs(v)>curb?v:offset40(a,u,v);
    if(r.jadeFlare40&&d-r.a<r.jadeFlare40.span){
       const width=jadeWidth(d-r.a);
       off=abs(v)>curb?Math.sign(v)*r.jadeFlare40.walk(d):v*width/curb
    }
    const t=r.cross+(r.bend?.(d)||0)+off;
    return {x:h?d:t,y:r.grade(d),z:h?t:d}
 }
 function terminal40(q,r,sign){
    return q.ways10?.ends.find(e=>e.r===r&&e.side===sign&&e.kind!=='through')
 }
 // Pure survey. Reused by approach paint, furniture reservations and
 // the car's sampled kerb line. Closest mid-block bay to the terminal.
 function bays104(q,r,sign){
    const e=terminal40(q,r,sign);
    if(!e||e.kind==='return')return [];
    const h=r.orientation,home=h?q.x:q.z,last=sign>0?r.b:r.a;
    const stations=[home+49*sign];
    let best=null,least=Infinity;
    for(const s of q.slow10.byRoad.get(r)){
       const d=(s.a+s.b)*.5,gap=sign*(last-d);
       if(s.b-s.a<=53||sign*(d-home)<=110||gap<=41||gap>=least)continue;
       if(s.openings?.some(p=>p.a<d+5&&p.b>d-5))continue;
       least=gap;best=d
    }
    if(best!==null)stations.push(best);
    return stations
 }
 function start(q){
   const work=q.avenue={q,xyz:[],uv:[],ends:[],indices:[],spans:[],trees:[],lights:[],crossings:[]};
   avenues.push(work);planRotary(q);digest.towns++;digest.roads+=2;
   // Old sidewalk lights stood in what is now a moving lane.
   const keep=([x,z])=>abs(x-q.x)>24.73&&abs(z-q.z)>24.73;
   q.trees=q.trees.filter(keep);q.lights=q.lights.filter(keep)
 }
 function asphaltQuad(q,h,a,b,axis,w,intersection=false,endWidth=w){
    if(b-a<.00001)return;
    const {xyz,uv,ends,indices}=q.avenue,N=xyz.length/3;
    for(const [d,v] of [[a,w],[b,endWidth],[b,-endWidth],[a,-w]]){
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
    if(turn===2){
       strip([-2.1,.57],[.426,.57]);
       const p=t=>[.426+.617*sin(t),-.047+.617*cos(t)];
       for(let j=0;j<9;j++)strip(p(j*PI/9),p((j+1)*PI/9));
       strip([.43,-.664],[-.214,-.664]);
       head([-1.475,-.664],-1,0)
    }else if(!turn){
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
    if(d-r.a<37.5+gap&&terminal40(q,r,-1)||r.b-d<37.5+gap&&terminal40(q,r,1))return false;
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
 // West gate of 流晶温泉镇. The formation ends against a 20 m mountain
 // deck, with exactly 6.001 m of blacktop either side of its centre.
 // Start the conversion before the return pockets, on the town slab.
 function jadeWidth(u){
    const t=min(1,max(0,u/58));
    return 6.001+(curb-6.001)*t*t*(3-2*t)
 }
 function jadeGate(q,s,kit,past){
    const {road:r,a,b}=s,L=b-a,at=space(q,r),turn=38;
    const gate=r.jadeFlare40={span:L,turn,walk:d=>{
       const w=jadeWidth(d-a);
       return w+(walk-curb)*(1+.499/3.5*(curb-w)/(curb-6.001))
    }};
    s.merges.push(gate);
    const n=ceil(L/.9),deck=(c)=>c+3.5+.499*(curb-c)/(curb-6.001);
    for(let i=0;i<n;i++){
       const A=i*L/n,B=(i+1)*L/n,l=jadeWidth(A),w=jadeWidth(B);
       const u=a+A,v=a+B;
       asphaltQuad(q,true,u,v,r.cross,l,true,w);
       for(const side of sides){
          const p=(d,k,h)=>at(d,side*k,h);
          const strip=(m,l1,l2,r1,r2,h,c,t=-1,glow=0)=>horizontal(m,
             p(u,l1,h),p(u,l2,h),p(v,r2,h),p(v,r1,h),c,t,glow);
          const line=(start,end,width,h,c,k=0)=>strip(kit,start-width/2,start+width/2,end-width/2,end+width/2,h,c,-1,k);
          strip(past,0,l,0,w,.009,tar,-2);
          for(const m of [kit,past]){
             strip(m,l,deck(l),w,deck(w),.039,stone,-3);
             // A concrete fascia closes the small step onto actual terrain.
             const A=p(u,deck(l),.039),B=p(v,deck(w),.039);
             const C=p(v,deck(w),-.191),D=p(u,deck(l),-.191);
             if(side>0)m.face(B,A,D,C,0x999180);else m.face(A,B,C,D,0x999180)
          }
          strip(kit,l,l+.187,w,w+.187,.052,edge);
          line(l+.94,w+.94,.183,.055,0xd7b06e);
          line(deck(l)-.175,deck(w)-.175,.245,.051,0xa5a38f);
          line(l-.135,w-.135,.123,.032,ivory,1);
          // The return fan is open all the way across the median.
          if(B<23||A>turn+1){
             const mid=t=>.104+1.006*min(1,t/54);
             line(mid(A),mid(B),.096,.029,amber,1)
          }
          // Two lanes reach the mountain, two peel off into the
          // turnback. Outside pockets taper successively in advance.
          if(B<23&&i%6<3)line(2.89+A*.057,2.89+B*.057,.112,.031,ivory,1);
          if(A>turn+.1){
             for(let j=1;j<=5;j++){
                const off=1+3.25*j;
                if(l<off+1.65||A<55&&i%6>2)continue;
                line(off,off,.128,.031,ivory,1)
             }
          }
          if(A>9&&B<28){
             const k=t=>4.812+(t-9)*.304;
             line(k(A),k(B),.115,.03,ivory,1);
             if(i%2===0)strip(kit,k(A)+.256,l-.42,k(B)+.25,w-.42,.027,0x848e83)
          }
       }
    }
    // Pair the entrance with planted crescents. The exposed area beyond
    // the wall is the real graded, textured ground, continuous across the
    // old end of the rectangular lot. A low rolled edge meets the grass.
    const verge=(u,side,k,y)=>at(a+u,side*(deck(jadeWidth(u))+k),y);
    for(const side of sides){
       for(let i=0;i<44;i++){
          const u=i*.55,v=u+.55;
          const edge=(x,k,h)=>verge(x,side,k,h);
          const ring=(x,j)=>{
             const t=x/24.2,e=sin(PI*t)**.75;
             const top=.093+.381*e+.071*e*sin(x*1.3+side),w=.018+4.002*e;
             const row=[[.02,.036],[.319,.16],[.414,.172],[.52,top*.821],[.8,top],
                [1.17,top+.062],[1.66,top-.041],[w*.48+.166,.121],[w,.025],[w+.12,-.16]][j];
             return edge(x,min(row[0],w)*(j>=7?1:e),row[1])
          };
          const shades=[0x887760,0xd7c7aa,0x3d663b,0x528245,0x74984f,0x719340,0x506c38,
             i%3===0?0x628339:0x64833c,0x647450];
          for(let j=0;j<9;j++){
             const A=ring(u,j),B=ring(u,j+1),C=ring(v,j+1),D=ring(v,j);
             if(side>0)kit.face(A,B,C,D,shades[j]);else kit.face(D,C,B,A,shades[j])
          }
          horizontal(past,ring(u,0),ring(u,5),ring(v,5),ring(v,0),0x72934e);
          horizontal(past,ring(u,5),ring(u,8),ring(v,8),ring(v,5),0x53733c);
          if(i>1&&i<42){
             const [x,y,z]=ring((u+v)/2,5);
             for(let j=0;j<4;j++){
                const t=2.34*j+i,w=.13+.075*cos(i);
                kit.box(x+w*cos(t),y-.037,z+w*sin(t),.117,.094,.128,
                   [0xffdf96,0xffb79e,0xeec3de,0xffe1b8][floor(i/5)%4])
             }
          }
       }
    }
    for(const R of [5.875,12.375]){
       const path=t=>at(a+turn-R*sin(t),R*cos(t),.036);
       const n=ceil(PI*R/2.79);
       for(let j=0;j<n;j++){
          const t=PI*(j+.18)/n;
          paint(kit,path(t),path(t+.471*PI/n),.137,ivory,1)
       }
       arrow(kit,at,a+47,-1,R,-1,2)
    }
    const merge=(x,v)=>{
       const p=(u,k)=>at(a+x-u,-v+k,.041);
       paint(kit,p(-2.11,-.72),p(-.52,-.72),.214,ivory,1);
       paint(kit,p(-.52,-.72),p(.96,.231),.214,ivory,1);
       horizontal(kit,p(.49,.511),p(1.079,-.337),p(2.1,1.016),p(2.1,1.016),ivory,-1,1)
    };
    merge(51.72,18.875);merge(47.15,15.625);merge(47.15,9.125);
    for(let v of [1.64,4.66]){
       arrow(kit,at,a+6.41,-1,v,-1,0);arrow(kit,at,a+7.94,1,v,1,0)
    }
    // Broad-end stop and zebra are laid by junction(), as on every arm.
    for(let j=0;j<6;j++){
       const side=s.next?.edges.find(t=>t.motor&&t.road!==r&&(t.prev===s.next?1:-1)===(j?1:-1));
       arrow(kit,at,b-10.16,1,lanes[j],1,side&&j===0?-1:side&&j===5?1:0)
    }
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
    if(q.key==='jade'&&h&&!s.prev)return jadeGate(q,s,kit,past);
    const loTurn=!s.prev&&terminal40(q,r,-1),hiTurn=!s.next&&terminal40(q,r,1);
    const forecourt=e=>!e||e.kind==='return'?18.25:min(34,max(18.25,L-10.6));
    const stripeA=loTurn?min(b,a+forecourt(loTurn)):a,stripeB=hiTurn?max(a,b-forecourt(hiTurn)):b;
    // Release the whole turning fan to TownWays, preserving the surface.
    if(stripeA>=stripeB)asphaltQuad(q,h,a,b,r.cross,curb,true);
    else{
       asphaltQuad(q,h,a,stripeA,r.cross,curb,true);
       asphaltQuad(q,h,stripeA,stripeB,r.cross,curb);
       asphaltQuad(q,h,stripeB,b,r.cross,curb,true)
    }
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
       const lo=a+(s.prev?4.35:loTurn?forecourt(loTurn):.05),hi=b-(s.next?4.35:hiTurn?forecourt(hiTurn):.05);
       rect(kit,at,lo,hi,e*1.11,.122,.026,amber,-1,1);
       for(let d=lo+1.124;d<hi-.21;d+=7.3)
          rect(kit,at,d,d+.188,e*1.134,.146,.037,0xffde9a,-1,1);
       if(!n||L<21||L<forecourt(loTurn||hiTurn)+14.5&&(loTurn||hiTurn))continue;
       const edge=e>0?b:a;
       const d=edge-11.23*e;
       const main=!n.h.j&&!n.v.j;
       const right=n.edges.find(p=>p.motor&&p.road!==r&&(p.prev===n?1:-1)===dir);
       const left=n.edges.find(p=>p.motor&&p.road!==r&&p!==right);
       const through=n.edges.find(p=>p.motor&&p.road===r&&p!==s);
       const last=terminal40(q,r,e),warn=last&&abs((h?last.x:last.z)-edge)<106;
       const fold=q.slow10.routes.lanes.some(l=>l.road===r&&l.folded&&l.dir===e&&
          abs((e>0?l.b:l.a)-(h?n.x:n.z))<.01);
       const turnRight=q.slow10.routes.lanes.some(l=>l.road===r&&!l.folded&&l.dir===e&&
          abs((e>0?l.b:l.a)-(h?n.x:n.z))<10);
       if(right&&L>31&&through)pocket40(kit,at,edge-4.417*e,e,dir);
       for(let j=0;j<6;j++){
          const v=lanes[j];
          const bend=!through?(j<2&&left?-1:j>4&&right?1:2):
             !j?(fold?2:turnRight?1:left?-1:0):j===5&&right&&!warn?1:0;
          arrow(kit,at,d,dir,v,e,bend);
          if(L>67&&main&&!(loTurn||hiTurn))arrow(kit,at,d-e*25.77,dir,v,e,bend);
          else if(L>42&&!main&&!(loTurn||hiTurn)&&(bend||j===4&&right))arrow(kit,at,d-e*15.73,dir,v,e,bend)
       }
    }
    for(const sign of sides)for(const u of bays104(q,r,sign)){
       if(u-4<a||u+4>b)continue;
       for(const k of sides){
          rect(kit,at,u-3.49,u+3.49,k*18.836,2.931,.021,0x416969,-2);
          for(const j of sides){
             rect(kit,at,u-3.49,u+3.49,k*18.836+j*1.41,.116,.026,amber,-1,1);
             rect(kit,at,u+j*3.4-.061,u+j*3.4+.061,k*18.836,2.793,.026,amber,-1,1)
          }
          for(let i=-4;i<=4;i++){
             const d=u+i*.666;
             rect(kit,at,d-.085,d+.085,k*20.933,.52,.055,amber,-1,1)
          }
       }
    }
    green(q,r,s,kit,past,at)
 }
 function zebra(q,n,s,kit,inside){
    const h=s.road.orientation;
    const end=s.prev===n?s.a:s.b,dir=s.prev===n?-1:1;
    const side=h?dir:-dir;
    const main=!n.h.j&&!n.v.j,R=s.driveWidth/2;
    const d=inside?end+dir*1.85:end-dir*1.98;
    const at=space(q,s.road),step=main?.842:.899,bar=main?.465:.397;
    const N=floor((R-.228)/step),w=inside?1.418:1.305;
    const p={n,walk:d,R,dir,stop:end-dir*3.978,edge:end,side};
    if(s.zebras.some(t=>abs(t-d)<.05))return p;
    for(let j=-N;j<=N;j++)if(!s.broad||abs(j)>1)
       rect(kit,at,d-w,d+w,j*step,bar,.044,ivory,-1,1);
    if(s.broad){
       rect(kit,at,d-w,d+w,0,2.036,.045,0xb7af94,-3);
       for(const v of sides){
          rect(kit,at,d-w,d+w,.967*v,.118,.053,amber,-1,1);
          rect(kit,at,d-w,d+w,.623*v,.373,.049,0xdda957);
          for(let j=-3;j<=3;j++)rect(kit,at,d+j*.338-.032,d+j*.338+.032,.623*v,.309,.057,0x8c714f)
       }
    }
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
 // Stone copings, a planted bank and a hollow bronze/ceramic sculpture.
 // Both LODs are baked into the existing two street batches per district.
 function centreGarden(q,n,kit,past){
    const a=n.centre40,{x,z,y,radius:R}=a,period=2*PI;
    const style=q.style,kind=style===6||style===3?0:style===7||style===4?1:2;
    const palette=[[0x17787b,0x85dbc7,0xf1dfb8],[0x467661,0xa4b65c,0xe49c52],
       [0x1c677a,0x8dd2d5,0xd8aa65],[0x7d4853,0xe39e7c,0xffbd8a]][style===8?3:kind];
    const [enamel,glass,gilt]=palette,slate=0x32464b,sand=0xe3d7bd;
    const P=(t,r,v)=>[x+r*cos(t),y+v,z+r*sin(t)];
    const N=64,H=R*(kind===1?1.08:1.19);
    const course=(m,count,r,h,s,k,c,l=0)=>{
       for(let i=0;i<count;i++){
          const t=i*period/count,u=(i+1)*period/count;
          m.face(P(u,r,h),P(t,r,h),P(t,s,k),P(u,s,k),
            typeof c==='function'?c(i):c,-1,1,1,l)
       }
    };
    // Running surface -> drainage slot -> granite apron -> radiused kerb.
    course(kit,N,R+.56,.017,R+.41,.017,0x202e34);
    course(kit,N,R+.405,.024,R+.305,.024,amber,1);
    course(kit,N,R+.285,.022,R,.042,i=>i%2?0x746e66:0x948778);
    course(kit,N,R,.027,R-.045,.235,i=>(i>>1)%2?slate:sand);
    course(kit,N,R-.045,.235,R-.17,.31,0xeee2cb);
    course(kit,N,R-.17,.31,R-.38,.31,i=>i%4?0xc6b69f:0xd8c8b4);
    course(kit,N,R-.38,.31,R-.56,.243,0x887a68);
    course(kit,N,R-.56,.243,.32*R,.569,0x475536);
    course(kit,N,.374*R,.533,.363*R,.778,slate);
    course(kit,N,.363*R,.778,.363*R,.853,gilt,1);
    course(kit,N,.363*R,.853,.302*R,1.013,sand);
    course(kit,N,.302*R,1.013,.297*R,1.219,enamel);
    course(kit,N,.297*R,1.219,0,1.219,0x97b7ae);
    course(past,24,R,.023,R,.281,sand);
    course(past,24,R,.281,0,1.217,0x608647);
    // The sculpture yard supplies closed castings in two resolutions.
    // X and Y span the local ground plane. Convert Z-up to the world
    // frame and feed both sets of faces to the existing street batches.
    const raw=atob({
    // BEGIN castings44
       step:'CCOMoAD/zngBccnBACM7SQDmr1QAF1RzAP+wZQH/78QBA2hmsVVlDi2JZA4bqWQO/dhlDgUhZg6J8WYOm9FmDrmdZQ5L4SRA4TgEO89cdDqxjHU6uNQFOyN9JkA1WcZAUinFQAmdVGWtDARjmyy0Yn1ctWKFqAVj4ThWZfMYtmUR5bRl+JwkgakkRIOXRJSDeXSVg4G8RYPQOCaB4hjWgADp1IAZ5SSU4Iw0m9GwhJyz4IWcuCg2m/GAJpQBXdaSHy3VkmdthZ9MQYWpQW2VqyOhlqsk3YapPwWHn0rdhp1nqYWd1R12o9QdNq7PUWawsYFnsKy1N66ttXejsoE3odBRNqFK0nafYvamqWIyt6tEZrirOpKoqSJqeJ8iLlidQP5Wnaxeh5Pfrseb4/JXncUiWZ23SsmbhPqIk3+2CJKdggeS667XfzYjmIQ9a2iFH59phQ6/mYTDStl/vAIZf9rOF38Dt5djYEvIZGiT+GRKw/lkOOPJZNtSmWPTCnlj8dZ3Y/iCJz5mLwg9bnfoPFCr6Tw+ywk9zxopPsjSSD7lokc+2CZnDlvzZw5jO2gORm9pDjOPaQ6wvmgOqHZoDsZGZw4JAQAIAAEJCgIBCwMCCgIMBAMLAQ0FBAwABQ0OBgEPBwYOAwcPCAABEQkIEAAKCRESAQoSEwsCCxMUDAEVDQwUABYODRUBDhYXDwMXEAgPARkREBgAGhIRGQEbExIaAhwUExsBHRUUHAAVHR4WAR8XFh4DHxgQFwEgIRkYACIaGSEBIxsaIgIcGyMkARwkJR0AHSUmHgEeJicfAyAYHycBKSEgKAAhKSoiASIqKyMCJCMrLAEkLC0lACUtLiYBJi4vJwMoICcvATEpKDAAMiopMQEzKyoyAiwrMzQBLDQ1LQAtNTYuATcvLjYDMCgvNwE5MTA4ADoyMTkBMjo7MwIzOzw0ATQ8PTUANT0+NgE/NzY+AzgwNz8BQTk4QABBQjo5AUM7OkICO0NEPAE8REU9AD1FRj4BPkZHPwNAOD9HAUlBQEgASkJBSQFCSktDAkNLTEQBRExNRQBGRU1OAU9HRk4DSEBHTwFIUFFJAFJKSVEBU0tKUgJLU1RMAUxUVU0ATk1VVgFXT05WA09XUEgBUFhZUQBaUlFZAVJaW1MCU1tcVAFUXF1VAFZVXV4BX1dWXgNXX1hQAVhgYVkAWWFiWgFjW1piAltjZFwBXGRlXQBlZl5dAV5mZ18DYFhfZwECAwABBAQFAAMEAAUGBwRmZWBnBGBlZGMEYGNiYQRoZqF1Zg5PqWQOO5lkDvlYZQ71pGUOR3VnDluBZw6exWYOk+HlRU5d9EQ7UdRE+BDVRPVc9UQ54eZFTe0GRpAxBkaRmeVxV1XkckNJFHMBBRVz/VTlcjeZ5nFLpcZxjenFcaTZVZN0zYSXYcU0mB6BNZgbzYWXStlWk13hppKgJaaSz6mWqq3tNbKb6aWzWKmms1PpNrJ1qZeqh603qcntNqkN+ne4/JVnwu2ld8SqYXjEopVowrP1eLjC6Wi2BS5otlWKGb1WisnHSqoJygdqCsr8icrH/IkavQdm2rpKqtm6mAaLuKtyS8KjpkvEYWZMxFFyTMI/Boy4RtKbtokSm7bHIjyr7PKsseg63bKl+t2ykvKtsW4iPaty2gyqtR4MqtqujJQLw12WCA+ulsXOrpaxwl6WgKqNlIRePZTHojyUy4ZscwXLbXECGy5xv9YucavKbnFyhm1zdTq9c7h6vHOdvqtH4DY9Q92CvUKaQr5ChjY+Q0S6rEdHbixIirIrSFh+ag6qSmwOp5psDmRWbQ5QSm0O/n1rDgIuaw5FcmoOCQEACAUKAgEJAQIKCwMCDAQDCwENBQQMBQ4GBQ0BDwcGDgMHDwgAAREJCBAFCRESCgETCwoSAgsTFAwBFQ0MFAUNFRYOARcPDhYDFxAIDwEZERAYBRoSERkBEhobEwIcFBMbAR0VFBwFHhYVHQEWHh8XAxgQFx8BIRkYIAUZISIaARoiIxsCJBwbIwEcJCUdBR0lJh4BHiYnHwMnIBgfASkhICgFKiIhKQErIyIqAiMrLCQBJCwtJQUlLS4mAS8nJi4DLyggJwExKSgwBTIqKTEBKjIzKwIrMzQsASw0NS0FLTU2LgEuNjcvAzAoLzcBOTEwOAU6MjE5ATszMjoCMzs8NAE0PD01BT42NT0BNj4/NwM4MDc/AUE5OEAFQUI6OQE6QkM7AjtDRDwBPERFPQU9RUY+AUc/PkYDQDg/RwFJQUBIBUpCQUkBQkpLQwJEQ0tMAURMTUUFRkVNTgFGTk9HA0hAR08BSFBRSQVJUVJKAVNLSlICS1NUTAFMVFVNBU5NVVYBTlZXTwNQSE9XAVBYWVEFWlJRWQFSWltTAlNbXFQBVFxdVQVVXV5WAV9XVl4DV19YUAFYYGFZBVlhYloBY1taYgJcW2NkAVxkZV0FZWZeXQFeZmdfA2BYX2cBAgMAAQQEBQADBAAFBgcEZmVgZwRgZWRjBGBjYmEEaGdfKkmxMrpJsfnhSbHCnUmxmflIsYgdSLGSPUextoVGseopRrEkNkaxVa5GsXNyR7F3WkixkMI5vUuaOr312Tq9onE6vWR5Ob1KLTi9WtU2vY/FNb3fNTW9Nko1vYH+Nb2uKje9s4Y4vZneGcVQxhrF9QkbxZyZGsValRnFPjEYxU/FFsWInRXF3QUVxTkeFcWJ3hXFuRoXxb+OGMWb5pnHUc6ax/QRm8eapZrHWJmZxzwxmMdMvZbHhpWVx9z9lMc6EpXHi9aVx7wWl8fCjpjHksqJ0kymitL15YrSoH2K0mKBidJHLYjSV9GG0o65hdLeKYXSNz6F0oP2hdKxJofStoaI0nh2yds+Ksrb913K27IJytt+PcnbaSXI23YJx9uiJcbb5K3F2y2+xdtrVsbbkU7H25VuyNtG2sjjJEbJ4/thyePSMcnjtLnI46gVyOOvccfjyenG4/ClxuMarsbjPgbH41Sax+NXQsjjFkaY5gxqmOb+cZjm8mGY5ug9mObkCZjm5tWX5u+pl+b7kZfmCJaX5hSyl+Yb4pfmHBaY5g4NAAEEDw4BAgQQDwIDBBEQAwQEEhEEBQQTEgUGBBQTBgcEFRQHCAQWFQgJBBcWCQoEGBcKCwQZGAsMBA0ZDAAEGxoNDgYcGw4PBh0cDxAGHh0QEQYfHhESBiAfEhMGISATFAYiIRQVBiMiFRYGJCMWFwYlJBcYBiYlGBkGGiYZDQYbKCcaBxwpKBsHHSopHAcqHR4rBywrHh8HIC0sHwctICEuBy8uISIHMC8iIwckMTAjByUyMSQHMzIlJgcnMyYaBycoNTQGKCk2NQYpKjc2BiorODcGKyw5OAYsLTo5Bi0uOzoGLi88OwYvMD08BjAxPj0GMTI/PgYyM0A/BjMnNEAGNDVCQQY1NkNCBjY3REMGNzhFRAZFODlGBjk6R0YGOjtIRwY7PElIBjw9SkkGPT5LSgY+P0xLBj9ATUwGQDRBTQZBQk9OBkJDUE8GQ0RRUAZERVJRBkVGU1IGRkdUUwZHSFVUBkhJVlUGSUpXVgZKS1hXBktMWVgGTE1aWQZNQU5aBk5PXFsGT1BdXAZQUV5dBlFSX14GUlNgXwZTVGFgBlRVYmEGVVZjYgZWV2RjBldYZWQGWFlmZQZZWmdmBlpOW2cGCwoADAYJCAAKBgcGAAgGAAYFBAYABAMCBgACAQEGXV5bXAZfYFteBmFiW2AGW2JjZAZbZGVmBltmZ2cGAxwavmlFCCB1xAP4DKYElgX3CRa19GSf+HNjd5B1Y+5M9mQj+cSS1nyUnK4Ylpz7kMaS1R02odQdZrCstWewrbk3oaJOB5LovledwFZZnXrqCJL3psdibV+YZUX3mWXPPsliyxI3B2kHeAJAozkDo6qYCAUBAAQAAQUGAgIHAwIGAAQAAwcDBQQICQAFCQoGAgsHBgoABwsIBAMNCQgMAA4KCQ0CCwoODwALDwwIAxENDBAAEg4NEQIOEhMPAA8TEAwDEBQVEQARFRYSAhYXExIAFBATFwMUGBkVABUZGhYCFhobFwAYFBcbAwIDAAEEGhkYGwQcGqmh9glHeaQE7XjFA0+hRwiZxTVxTymkc/UkpXM/xTZx1M0WqafJxbNNycaze8kXqVWG2bpWjgnK/IkKyvuF2rrB/sup8hYNs5kWDrNn/sypw1occw37zXG0+s5xaVodc1BSmgiyejwDWXp9AvZNOwcFAQAEBQYCAQUCBwMCBgUDBwQAAwkFBAgFBQkKBgILBwYKBQgEBwsDDA0JCAUOCgkNAgoODwsFCw8MCAMRDQwQBRIODRECDhITDwUQDA8TAxAUFREFFhIRFQIWFxMSBRQQExcDFBgZFQUaFhUZAhYaGxcFFxsYFAMDAAECBBkYGxoEHBtcIomxAdaJsaUpibGNnYexzF2GsTJahrFyloexne5JyQIeS8ll+UnJPVlHyag1RclVMkXJwkpHyXRq+d0BTvrdjnX53XGF992/8fXdPu713Y96990ofqjlAc6o5diBqOXO1afl6Umn5RZKp+Uy0qflCAcAAQYJCAECBgoJAgMGCwoDBAYMCwQFBg0MBQYGBw0GAAYHCA8OBggJEA8GCQoREAYKCxIRBgsMExIGDA0UEwYNBw4UBg4PFhUGDxAXFgYQERgXBhESGRgGEhMaGQYTFBsaBhQOFRsGBQQABgYABAMCBgACAQEGFxgVFgYVGBkaBhUaGxsG',
       bay:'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',
       aero:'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',
       work:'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',
       river:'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',
       east:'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',
       south:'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',
       pier:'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',
       arts:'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',
       reef:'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',
       grove:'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',
       lake:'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',
       jade:'CBVcZgAjO0kAHKieAChkZACi2sYA1//OAf/x1gDmr1QABx4cf64XD4WyGQ8WAhsPoE0aD5pJGA8J/hYPgLbHN4ciyjcCtss3dd3KN211yDfz4cY3ObZ4vUAam8G8pRzBMdF7vCpxabiu4ee4GCIJzB8uK9CtgazPNskLyzDB+cahaXjHxQ0K7MY1Cuy9TQrstEEK7LQZCuy8AQrsBwYAAQAIBwECAQkIAgMCCgkDBAILCgQFAwYLBQACBgcNDAAHCA4NAg8OCAkDEA8JCgQKCxEQAgsGDBEEEgwNEwQNDhQTBA4PFRQCDxAWFQQQERcWBREMEhcEEhMZGAYTFBoZBRQVGxoEGxUWHAQWFx0cAhcSGB0EBAMABQEAAwIBARobGBkFGBscHQUeHPjqFg/gdhgPfxIZDzYiGA9OlhYPr/oVDz1LZi0gJ2gtq+ZoLVTGZy1x6mUt5i5lLd2zhJPAi1aUTUeHkfcq1o0TUwSNh5vTj9mzZJ7BRzafXudmnBTztZgtY+SXj8OzmsN7xLPBl8SzuqPEs7STxLO2c8SzvWfEswcGAAECCAcBAgIJCAIDAwoJAwQCCwoEBQAGCwUAAQYHDQwDBwgODQQPDggJAhAPCQoECgsREAAGDBELAgwNExICDQ4UEwQODxUUBRUPEBYEFhARFwQRDBIXBBITGRgEExQaGQQUFRsaAhsVFhwEHBYXHQYdFxIYBQQDAAUBAAMCAQEaGxgZBRgbHB0FHhz0KRkPxa0aD1z5Gg8kvRkPUzkYD7zxFw/rufkoso37KDTl+yjwaPooKZX4KKdB+CiGwZuBTY3df9Hk3XuObKx5xqBae0JJWn9kGdyKM6UdicnsLYWPrOyCwCCrhCrZmogIbYybBImMm/yQjJv4eIyb/FiMmwRVjJsHBgABAwgHAQICCQgCAwAKCQMEAQsKBAUCBgsFAAINDAYHAg0HCA4EDw4ICQAJChAPAgoLERADBgwRCwQMDRMSBQ0OFBMEDg8VFAQPEBYVBBARFxYCFxEMEgQSExkYAhMUGhkEFBUbGgYbFRYcBRYXHRwEHRcSGAQEAwAFAQADAgEBGhsYGQUYGxwdBR4c+P0TDxy2FQ/JPRcPUg0XDy5ZFQ+B0RMPF4ITJEKSFSTfZRckUDEXJCQhFSSISRMkRPICbW/6dGwNzjZogJV2ZFWNBGW3vUJpNTqDdFr69HMGhrZvjVn2a2iZhGy8DcNwFwb0gBkq9IATRvSACkL0gAci9IAOAvSABwYAAQAIBwECAQkIAgMCCgkDBAILCgQFAwYLBQACBgcNDAAODQcIAg8OCAkDCQoQDwQKCxEQAgsGDBEEDA0TEgQNDhQTBA4PFRQCDxAWFQQWEBEXBRcRDBIEEhMZGAYTFBoZBRQVGxoEFRYcGwQcFhcdAh0XEhgEBAMABQEAAwIBARobGBkFGBscHQUeHFV1Fw92cRgPS30ZD/+MGQ/ekBgPCYUXD09d5xt3jegbQ83pG+jg6RvBsOgb9HDnGyHF10hI8ahHFS3KRLtAGkOUFDlEx9gXRxEJaE0zDUlMBx1qSbooqkeYKNlIxBi4S/TMyFT34MhU8/TIVO34yFTr5MhU7tDIVAcGAAECCAcBAgIJCAIDAwoJAwQCCwoEBQAGCwUAAQ0MBgcDDg0HCAQPDggJAgkKEA8ECgsREAALBgwRAgwNExICEw0OFAQUDg8VBRUPEBYEEBEXFgQRDBIXBBITGRgEExQaGQQUFRsaAhsVFhwEHBYXHQYXEhgdBQQDAAUBAAMCAQEaGxgZBRgbHB0FKCYcHRoPCt0aDxEZGw8+WRsPTUEbD16BGg9XRRoPKwUaDwTNuSn2aLos/aR6LSnlei04zbosRzG6KT/5+SgTtfko4Tw4ONik2Dzg0Dg+DRU5PhsF2TwkoTg4HHXYNu8w2DYMreZFAwknSwwxt0w4dbdMRm0nS04R50VG5WZEGaFmRJGhJVSNyXVWk+WVV8YxllfQLXZW0wUmVM3pBVOanQVTAQAICQQBCQoCBwsDAgoAAwsMBAcNBQQMBAYFDQ4HDg8HBgMPCAAHBxEJCBAECRESCgcKEhMLABQMCxMHDQwUFQQVFg4NBw4WFw8DCA8XEAcZERAYBBEZGhIHGxMSGgAbHBQTBxQcHRUEHR4WFQcfFxYeAxgQFx8HIRkYIAQaGSEiBxoiIxsAHBsjJAclHRwkBCYeHSUHHiYnHwMgGB8nBwIDAAEHBAUAAwcABQYHByUgJyYHICUkIwchICMiBygm0H4UD5+uFA+W5hQPop4VD7DCFQ/hjhUP6lYVD96eFA+1HrQsjUq0KYWC9CiROvUonlq1KccytSzP+nQtw0J0LUd60zwtljM4KcrTNjSC1DY/pjQ4WY7UPF5WND5SnjM+3fkjS8UR5EXBRWREzf1kRNcl5UXuDSVL8tm0TOYhtEx//XVWdQkmVHItBlOAAQdThxknVJARd1aT7ZZXhRmWVwkBAAgECgIBCQcCCgsDAAwEAwsHBQQMDQQOBgUNBwYODwcDDwgABwcJCBARBBIKCREHEwsKEgALExQMBxUNDBQEDg0VFgcOFhcPAxcQCA8HEBgZEQQZGhIRBxIaGxMAExscFAcdFRQcBB4WFR0HHxcWHgMXHxgQBxkYICEEGhkhIgcaIiMbABwbIyQHJR0cJAQmHh0lBx4mJx8DIBgfJwcCAwABBwQFAAMHAAUGBwclICcmByAlJCMHICMiIQcEDAqJjicKXrZaCJVtqgjBRRcMO65IuQwWzL00yUu4Y2HIs78lCuy7dQrsp20K7KshCuwFBAABAAYFAQICBwYCAwMEBwMABAgEBQkGBQYKCQUKBgcLBAcECAsEAwIBAAEICQoLBQwKAtsWBrYWaQgtMigNePb1CNfDZJCGLyeQ8ja2ikTL84q+j8Szt8fEs6mzxLOxe8SzBQQAAQMGBQECBAMHBgICAAQHAwQEBQkIBAUGCgkECgYHCwILBwQIBAMCAQABCAkKCwUMCv8lSQySMTsHGcV5Boa1pwqIset+E+k9e5Fc/HYGJap6A4WMm/m4jJvtlIyb92CMmwUEAAECBgUBAgQHBgIDAAAEBwMCCAQFCQIFBgoJBAYHCwoGBwQICwUBAAMCAQoLCAkFDAoA2iMGB7r2C0o1lwhDVQQFQvrSakoSZmh/mUZid32zZBAa9IARZvSA/nH0gP0l9IAFBAABAAYFAQICAwcGAgMEBwMABAQFCQgGBQYKCQUKBgcLBAsHBAgEAQADAgEKCwgJBQ==',
       head:'Chk4WwDmr1QA//HWAM5YNwCyxMkAIztJAP/vxAH/yFkBeUIwAP/OeAEMeHbFVtoOYY7bDuLV2w5rFdsOHYXZDguJ1w47rdUOn3XUDh4u1A6V7tQO437WDvV62A7BRhoaXnobGuPBGxpvBRsaInkZGhCNFxo/vRUaookUGh1CFBqR/hQa3ooWGvB2GBqqAoocUxKLHOZNixyAqYocPE2JHC2ZhxxWAYYcrfGEHBq2hByAWoUcxLaGHNNqiByd3mkwTdZqMOgRazCJdWowSzVpMDyhZzBjJWYwsy1lMBjyZDB3jmUwtc5mMMRiaDCVxklBSbJKQenpSkGPVUpBVCVJQUalR0FrPUZBt1FFQRcaRUFxrkVBrN5GQbpeSEF1YtlnOR7aZ+5F2meo1dlneeXYZ2+512eLodZnx+XVZxK+1WdYLtZnhx7XZ5FK2GdtStl4NvrZeO8h2niutdl4gtnYeHi913iTudZ4ygnWeBHi1XhSTtZ4firXeIhG2HiHlpmEQm6ahOudmoSbHZqEZQmZhFmtl4R5bZaEvpWVhBVmlYRl5pWEm/qWhKdWmITLZtqMZKrbjOH124xnLduMFpHZjAOF14w1ndWMnFnUjB8O1IyZ1tSM6nLWjP1+2IzKZqqSY6arkuHxq5JnKauSF42pkgSFp5I2naWSnV2kkh8SpJKZ2qSS6Xamkvx+qJIAAQ0MAAECDg0AAgMPDgADBBAPAAQFERAABQYSEQAGBxMSAAcIFBMACAkVFAAJChYVAAoLFxYACwAMFwAMDRkYAQ0OGhkBDg8bGgEPEBwbARARHRwBERIeHQESEx8eARMUIB8BFBUhIAEVFiIhARYXIyIBFwwYIwEYGSUkAhkaJiUCGhsnJgIbHCgnAhwdKSgCHR4qKQIeHysqAh8gLCsCICEtLAIhIi4tAiIjLy4CIxgkLwIkJTEwAyUmMjEDJiczMgMnKDQzAygpNTQDKSo2NQMqKzc2AyssODcDLC05OAMtLjo5Ay4vOzoDLyQwOwMwMT08AjEyPj0CMjM/PgIzNEA/AjQ1QUACNTZCQQI2N0NCAjc4REMCODlFRAI5OkZFAjo7R0YCOzA8RwI8PUlIAD0+SkkAPj9LSgA/QExLAEBBTUwAQUJOTQBCQ09OAENEUE8AREVRUABFRlJRAEZHU1IARzxIUwBVVEhJAVZVSUoBV1ZKSwFYV0tMAVlYTE0BWllNTgFbWk5PAVxbT1ABXVxQUQFeXVFSAV9eUlMBVF9TSAFhYFRVBGJhVVYEY2JWVwRkY1dYBGVkWFkEZmVZWgRnZlpbBGhnW1wEaWhcXQRqaV1eBGtqXl8EYGtfVARsYGFtAGFibm0Ab25iYwBvY2RwAGRlcXAAcnFlZgByZmdzAGdodHMAdXRoaQB1aWp2AGprd3YAbHdrYAAKCQALBQgHAAkFBgUABwUABQQDBQADAgEFbm9sbQVwcWxvBWxxcnMFbHN0dQVsdXZ3BUhGd2apjzomqo/uTaqPp92pj3fpqI9tuaePiZ2mj8bdpY8StqWPWSamj4kap4+TSqiPeGoJlDsqCpTuVQqUpuEJlHbtCJRruQeUiJkGlMXZBZQSrgWUWiIGlIoWB5SVSgiUjapJl0WKSpfrvUqXljVKl14VSZdRrUeXc1lGl7t5RZcVRkWXas5Fl6LuRpevVkiXh5YZsUJuGrHrnRqxmx0asWUJGbFZrRexeW0Wsb6VFbEVZhWxZeYVsZv6FrGnVhixenJ5tTw2erXtYXq1pOl5tXPxeLVotXe1hpF2tcTNdbUTonW1XBp2tY0Sd7WYTni1eW75tzsy+rfuXfq3peX5t3Tt+Ldpufe3h5X2t8XR9bcSpvW3Wx72t4wW97eXSvi3AAENDAEODQECAQ8OAgMBAwQQDwEREAQFARIRBQYBBgcTEgEUEwcIARUUCAkBCQoWFQEXFgoLAQwXCwABGRgMDQYaGQ0OBhsaDg8GHBsPEAYdHBARBh4dERIGHx4SEwYgHxMUBiEgFBUGIiEVFgYjIhYXBhgjFwwGGBklJAcZGiYlBxobJyYHGxwoJwccHSkoBx0eKikHHh8rKgcfICwrByAhLSwHISIuLQciIy8uByMYJC8HJCUxMAYlJjIxBjImJzMGJyg0MwYoKTU0BjUpKjYGKis3NgYrLDg3BjgsLTkGLS46OQYuLzs6BjsvJDAGMDE9PAExMj49ATIzPz4BMzRAPwE0NUFAATU2QkEBNjdDQgE3OERDATg5RUQBOTpGRQE6O0dGATswPEcBCgkACwEIBwAJAQAHBgUBAAUEAwEAAwIBAT4/PD0BQEE8PwFCQzxBATxDREUBPEVGRwEKCZ3aaY+L8mmPgbZpj4x6aY+dkmmPndqJuovyibqBtom6jHqJup2SiboAAQYFAAECBwYAAgMIBwADBAkIAAQABQkAAwIABAEAAgEBAQcIBQYBBQgJCQEKCff1ao/lDWuP2s1qj+WVao/3rWqP9/WKuuUNi7razYq65ZWKuvetiroAAQYFAAECBwYAAgMIBwADBAkIAAQABQkAAwIABAEAAgEBAQcIBQYBBQgJCQEKCWZBaY9UWWmPShlpj1XhaI9m+WiPZkGJulRZibpKGYm6VeGIumb5iLoAAQYFAAECBwYAAgMIBwADBAkIAAQABQkAAwIABAEAAgEBAQcIBQYBBQgJCQEKCXx1Zo9qiWaPYE1mj2sRZo98KWaPfHWGumqJhrpgTYa6axGGunwphroAAQYFAAECBwYAAgMIBwADBAkIAAQABQkAAwIABAEAAgEBAQcIBQYBBQgJCQEKCSNaZY8RbmWPBjJljxH2ZI8jDmWPI1qFuhFuhboGMoW6EfaEuiMOhboAAQYFAAECBwYAAgMIBwADBAkIAAQABQkAAwIABAEAAgEBAQcIBQYBBQgJCQEKCbMOZ4+hImePl+Zmj6KqZo+0wmaPsw6HuqEih7qX5oa6oqqGurTChroAAQYFAAECBwYAAgMIBwADBAkIAAQABQkAAwIABAEAAgEBAQcIBQYBBQgJCQEYFo2qGaFFihqh670aoZY1GqFeFRmhUa0XoXNZFqG7eRWhFUYVoWrOFaGi7hahr1YYoY2qiaJFioqi672KopY1iqJeFYmiUa2HonNZhqK7eYWiFUaFomrOhaKi7oair1aIogABDQwGAQIODQYCAw8OBgMEEA8GBAUREAYFBhIRBgYHExIGBwgUEwYICRUUBgkKFhUGCgsXFgYLAAwXBgoJAAsHCAcACQcGBQAHBwAFBAMHAAMCAQcODwwNBxARDA8HDBESEwcMExQVBwwVFhcHGBaNqqmpRYqqqeu9qqmWNaqpXhWpqVGtp6lzWaapu3mlqRVGpalqzqWpou6mqa9WqKmNqhmrRYoaq+u9GquWNRqrXhUZq1GtF6tzWRaru3kVqxVGFatqzhWrou4Wq69WGKsAAQ0MBgECDg0GAgMPDgYDBBAPBgQFERAGBQYSEQYGBxMSBgcIFBMGCAkVFAYJChYVBgoLFxYGCwAMFwYKCQALBwgHAAkHBgUABwcABQQDBwADAgEHDg8MDQcQEQwPBwwREhMHDBMUFQcMFRYXB1RSzWpqtGSya7Th/Wu0ZjVrtBSRabQBhWe0M5lltJxRZLQfBmS0ms5ktOxyZrT/fmi0y2a6uGOqu7jh9bu4Zy27uBaNubgDhbe4NZ21uJ1ZtLgfDrS4mda0uOp2trj9fri4tiaavFlKm7zkiZu8d9mavC5lmbwekZe8St2VvKe5lLwcepS8iSqVvNKelrzicpi8WxI5yCymOcjyxTnIvG05yJexOMiPyTfIpfE2yNRdNsgOPjbIRJY2yGlSN8hxOjjIGlI4yw16OMv8hTjL7Gk4y+I1OMvf8TfL5rE3y/OJN8sEfjfLFJo3yx7ON8shEjjLJG4Y0hGmGNL7sRjS5ZEY0tdFGNLU7RfS3JUX0u9dF9IFUhfSG3IX0im+F9IsFhjSCR6I3gQqiN7/LYje+SWI3vYRiN71/Yfe9+WH3vzZh94B1ofeB96H3gryh94LBojeAAENDAABAg4NAAIDDw4AAwQQDwAEBREQAAUGEhEABgcTEgAHCBQTAAgJFRQACQoWFQAKCxcWAAsADBcADA0ZGAEZDQ4aAQ4PGxoBDxAcGwEcEBEdARESHh0BEhMfHgEfExQgARQVISABFRYiIQEiFhcjARcMGCMBGBklJAMZGiYlAxobJyYDGxwoJwMcHSkoAx0eKikDHh8rKgMfICwrAyAhLSwDISIuLQMiIy8uAyMYJC8DJCUxMAglJjIxCCYnMzIIJyg0MwgoKTU0CCkqNjUIKis3NggrLDg3CCwtOTgILS46OQguLzs6CC8kMDsIPTwwMQEyPj0xAT8+MjMBQD8zNAE1QUA0AUJBNTYBQ0I2NwE4REM3AUVEODkBRkU5OgE7R0Y6ATxHOzABSDw9SQE9PkpJAT4/S0oBSz9ATAFAQU1MAUFCTk0BTkJDTwFDRFBPAURFUVABUUVGUgFGR1NSAUc8SFMBCgkACwUIBwAJBQAHBgUFAAUEAwUAAwIBBUpLSEkJTE1ISwlITU5PCUhPUFEJSFFSUwkYFq1SxRN1qsQTY7bEE1MOxRNVVsUTjf7FE5/yxROwmsUTnaalKWb+pClUCqUpQ2KlKUaqpSl9UqYpj0amKaDupSmHduUud0blLmpO5S5UwuUuVvblLmYm5i50HuYuiarlLgkBAAgFCgIBCQEKCwMCCAsMBAMBDQUEDAUFDQ4GAQ8HBg4ICAAHDwERCQgQBRIKCREBChITCwgUDAsTARUNDBQFFg4NFQEOFhcPCBAIDxcBAgMAAQEEBQADAQAFBgcBFhUQFwEQFRQTARATEhEBAx4cvj7KBuOxywYldckGQsXFBh1SxAbbjsYGkLKJPurNij5aGYk+cFGGPhY2hT6m6oY+dGL5aO5B+mh65fhojKH2aBLC9WiGHvdoeGqJgu5VioJ27YiCiJmGghKuhYKKFoeCy2baj+H1248WkdmPNZ3Vjx8O1I/qctaPAAEHBgIBAggHAgIDCQgCAwQKCQIEBQsKAgUABgsCBgcNDAMHCA4NAwgJDw4DCQoQDwMKCxEQAwsGDBEDExIMDQIUEw0OAhUUDg8CFhUPEAIXFhARAhIXEQwCGRgSEwAaGRMUABsaFBUAHBsVFgAdHBYXABgdFxIABAMABQUAAwIBBRobGBkFGBscHQUMCoCCaY/sfWqPbP1oj4CBZo8UhmWPlAZnj3x6KbntaSq5cfUouYSJJrkTmiW5jw4nuQABBwYHAQIIBwcCAwkIBwMECgkHBAULCgcFAAYLBwQDAAUBAAMCAQEICQYHAQYJCgsBGBbQdmq04A1stBCZabQwjWW0IPZjtPBqZrS8Njq746U7uyhxObtEzTW7HV40u9iSNrshZnjM+6F4zNpBeMzfnXfMBWJ3zCbCd8wNJoje/kGI3vIZiN7z3YfeAsKH3g7qh94AAQcGAAECCAcAAgMJCAADBAoJAAQFCwoABQAGCwAGBw0MAwcIDg0DCAkPDgMJChAPAwoLERADCwYMEQMMDRMSARMNDhQBDg8VFAEPEBYVARYQERcBEQwSFwEEAwAFBQADAgEFFBUSEwkSFRYXCQ==',
       north:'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',
       fruit:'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',
       woods:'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',
       riverbend:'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',
       falls:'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',
       garden:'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',
       resort:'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',
       quiet:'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',
       hearth:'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',
       seaside:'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',
       forest:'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',
       red:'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',
       lodge:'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'
    // END castings44
    }[q.key]);
    let pos=0;
    const read=()=>raw.charCodeAt(pos++);
    const swatches=Array.from({length:read()},()=>[read()*65536+read()*256+read(),read()]);
    for(const out of [kit,past]){
       for(let part=read();part;part--){
          const count=read(),faces=read(),points=[];
          for(let k=0;k<count;k++){
             const v=read()|read()<<8|read()<<16|read()<<24;
             points.push([x+((v&1023)-512)*R/1250,
                y+1.219+((v>>>20)-256)*R/3200,z-(((v>>>10)&1023)-512)*R/1250])
          }
          for(let k=0;k<faces;k++){
             const A=points[read()],B=points[read()],C=points[read()],D=points[read()];
             const [colour,light]=swatches[read()];
             out.face(A,B,C,D,colour,-1,1,1,light)
          }
       }
    }
    // Rectangles inscribed in the kerb polygon. Keep the high obstruction
    // tight to the sculpture so raised cameras can see above the hedge.
    for(let i=0;i<8;i++){
       const u=PI/16;
       block(x,z,2*(R-.019)*cos(u),2*(R-.019)*sin(u),i*22.5,y-.02,y+.86,'island')
    }
    block(x,z,.8*R,.8*R,0,y+.85,y+1.28+H,'monument')
 }
 function circleGuides(q,n,kit,past){
    centreGarden(q,n,kit,past);
    rotaryLines(n.centre40,kit)
 }
 function rotaryLines(a,kit){
    const {x,z,y,radius:R,first}=a;
    const p=(t,r,h=.029)=>[x+r*cos(t),y+h,z+r*sin(t)];
    for(let k=0;k<4;k++){
       const u=k*PI/2;
       // Arrow heads follow the counter-clockwise right-hand circulation.
       for(const r of [first,a.tracks[2]]){
          const t=u+.728;
          const tip=p(t-.146,r,.039),v=(a,d)=>p(t+a/r,r+d,.039);
          paint(kit,v(.17,0),v(1.28,0),.206,ivory,1);
          horizontal(kit,v(.21,-.527),v(.21,.527),tip,tip,ivory,-1,1)
       }
       for(let j=0;j<5;j++){
          const r=(a.tracks[j]+a.tracks[j+1])*.5;
          const count=5+j;
          for(let i=0;i<count;i++){
             const t=u+((i+.5)/count-.5)*(j<2?PI*.5:1.284);
             const l=.571/r;
             paint(kit,p(t-l,r),p(t+l,r),.139,j?ivory:0xffda88,1)
          }
       }
       // A dedicated slip lane rounds each corner, clear of the inner ring.
       const sx=cos(u)+sin(u),sz=cos(u)-sin(u);
       const arc=t=>[x+sx*(22.33-5.147*cos(t)),y+.03,z+sz*(22.33-5.147*sin(t))];
       // Mirror the gaps, not just the dash count. Even the outside
       // corner of the final stripe must stop before either crossing.
       const margin=.37,sweep=.156,pitch=(PI*.5-2*margin-sweep)/3;
       for(let i=0;i<4;i++){
          const t=margin+i*pitch;
          paint(kit,arc(t),arc(t+sweep),.138,ivory,1)
       }
       const at=(d,v,h=.033)=>[x+cos(u)*d+sin(u)*v,y+h,z+sin(u)*d-cos(u)*v];
       for(let i=0;i<5;i++){
          const w=1+3.25*i;
          for(let j=0;j<3;j++){
             const v=w+.6+j*1.023;
             const d=19.86-.051*v;
             horizontal(kit,at(d,v-.364),at(d,v+.364),at(d+.628,v),at(d+.628,v),ivory,-1,1)
          }
       }
       // Guide the entry around the nose. Keep the crossing 22.15 m out.
       for(let side of sides){
          const tip=at(16.391,0,.041),apron=at(20.664,side*1.012,.041);
          horizontal(kit,tip,apron,at(20.664,0,.041),tip,0x696e65,-3);
          paint(kit,tip,apron,.137,amber,1);
          for(let j=0;j<3;j++){
             const d=17.47+j*1.121;
             paint(kit,at(d,0,.049),at(d+.24,side*(d-16.36)*.189,.049),.114,ivory,1)
          }
       }
       // Facing chevrons in the kerb, readable from all four entries.
       for(let i=-2;i<=2;i++){
          // Keep the enamel flush on a planar face. Positive d follows
          // increasing polar angle; both through lanes run towards -d.
          const t=u+i*.185,c=cos(t),s=sin(t),r=R-.102;
          const at=(d,v,h=0)=>[x+c*(r+h)-d*s,y+v,z+s*(r+h)+d*c];
          // Seat the return in the sloped stone coping, below its top.
          const A=at(-.39,.26),B=at(-.39,.89),C=at(.364,.89),D=at(.364,.26);
          const E=at(-.39,.26,-.032),F=at(-.39,.89,-.032),G=at(.364,.89,-.032),H=at(.364,.26,-.032);
          kit.face(A,B,C,D,ink);kit.face(H,G,F,E,ink);
          kit.face(E,F,B,A,ink);kit.face(D,C,G,H,ink);kit.face(B,F,G,C,zinc);
          for(const h of sides){
             const v=[at(-.251,.602,.006),at(.04,.602+h*.221,.006),
                at(.254,.602+h*.221,.006),at(-.052,.602,.006)];
             kit.face(...(h<0?v.reverse():v),0xffdd8b,-1,1,1,1)
          }
       }
    }
 }
 // No empty fourth arm at a T or at the head of a pedestrian street.
 // Close the redundant flared throat with a continuous footway.
 function uncut(q,n,kit,past,k,e,w,d,X,Z){
    if(n.h.j&&n.v.j)return false;
    const h=!n.h.j;
    if(h?w:d)return false;

    const at=space(q,h?n.h:n.v),along=h?n.x:n.z,r=h?X:Z;
    const side=h?e:k,a=min(along,along+(h?k:e)*r),b=max(along,along+(h?k:e)*r);
    for(const m of [kit,past])rect(m,at,a,b,side*22.25,3.5,.032,stone,h?-3:-4);
    rect(kit,at,a,b,side*20.594,.188,.058,edge);
    rect(kit,at,a,b,side*20.31,.125,.021,ivory,-1,1);
    rect(kit,at,a,b,side*20.96,.362,.043,0x8b998d,-3);
    // The pedestrian spur continues to the landing with no vehicle bell.
    if(k===1&&h||e===1&&!h){
       const a=along-1.392,b=along+1.392;
       rect(kit,at,a,b,side*22.42,3.15,.045,0xd8c8a9,-3);
       rect(kit,at,a,b,side*20.99,.581,.053,0xd2a45f);
       for(let j=-4;j<=4;j++)rect(kit,at,along+.292*j-.032,along+.292*j+.032,side*20.99,.435,.059,0x91704a)
    }
    return true
 }
 // A contrasting tapered separator between the right-turn pocket and
 // through lanes. The low edge is flush at the walking / bus crossings.
 function pocket40(kit,at,d,s,k){
    const p=(u,v,y=.041)=>at(d+s*u,k*(17.25+v),y);
    const a=-12.36,b=-.81;
    horizontal(kit,p(a,.015),p(b,.354),p(b,-.354),p(a,-.015),0x30424b);
    for(const j of sides)paint(kit,p(a,0,.046),p(b,j*.392,.046),.098,ivory,1);
    for(let j=0;j<5;j++){
       const u=-1.4-1.72*j,r=.27*(u-a)/(b-a);
       paint(kit,p(u-.205,-r,.047),p(u+.213,r,.047),.128,ivory)
    }
    for(let j of sides)paint(kit,p(b,j*.255,.055),p(b+.194,0,.055),.116,amber,1)
 }
 function minorGuides(q,n,kit,past,ax){
    const h=!n.h.j,r=h?n.h:n.v,u=h?n.x:n.z,at=space(q,r);
    const run=(h?n.v:n.h).width*.5,legs=ax.filter(s=>s.road!==r);
    const all=ax.filter(s=>s.road===r).length===2;
    if(all)for(const side of sides){
       // A single flush waiting pad occupies the two-metre median.
       const d=u+side*run;
       for(let j=1;j<=5;j++){
          const m=side*(1+j*3.25);
          if(!legs.length)rect(kit,at,u-run,u+run,m,.117,.028,ivory,-1,1);
          else for(let k of [-1,0,1]){
             const s=u+k*run*.69;
             rect(kit,at,s-.714,s+.714,m,.126,.025,ivory,-1,1)
          }
       }
       if(!legs.length){
          rect(kit,at,u-run,u+run,side*.944,.163,.056,edge);
          rect(kit,at,u-run,u+run,side*1.134,.134,.027,amber,-1,1);
          rect(kit,at,u-run,u+run,side*.417,.843,.049,0x718254,-3)
       }else{
          const nose=min(run-1.33,1.66);
          const start=at(d-side*nose,0,.047);
          horizontal(kit,at(d,.873,.047),at(d,-.873,.047),start,start,0xabaf9c);
          for(const j of sides)paint(kit,at(d,.978*j,.05),at(d-side*nose,0,.05),.116,amber,1)
       }
    }
    for(const s of legs){
       const side=s.prev===n?1:-1,sgn=side*(h?1:-1);
       const R=s.driveWidth/2,lane=R*.5;
       // Draw both sweeps only where there is a receiving arm. The
       // innermost guide gives priority to the oncoming vehicle.
       for(const sign of sides){
          if(!ax.some(t=>t.road===r&&(t.prev===n?1:-1)===sign))continue;
          const start=sign===-sgn?18.875:-2.625;
          const A=t=>at(u+sign*run-(sign*run+sgn*lane)*sin(t),side*(start+(24-start)*(1-cos(t))),.031);
          const count=start>0?4:8;
          for(let j=0;j<count;j++){
             const f=(j+.23)/count;
             paint(kit,A(f*PI*.5),A((f+.423/count)*PI*.5),.105,start>0?ivory:0xe5dac3)
          }
       }
       // Yield marks face drivers arriving from a narrow street.
       for(let i=0;i<3;i++){
          const w=sgn*R*(.16+.318*i),d=side*23.45,b=R*.102;
          const t=at(u+w,d+.425*side,.036);
          horizontal(kit,at(u+w-b,d,.036),at(u+w+b,d,.036),t,t,ivory,-1,1)
       }
    }
 }
 function junction(q,n,kit,past){
    const {x,z,h,v}=n,Y=q.G;
    const X=v.width*.5,Z=h.width*.5,hub=!h.j&&!v.j;
    const ax=n.edges.filter(s=>s.motor),arm=(r,e)=>ax.find(s=>s.road===r&&(e>0?s.prev:s.next)===n);
    const rows=(r,e)=>arm(r,e)?.driveWidth*.5||0;
    const W=max(rows(v,1),rows(v,-1)),D=max(rows(h,1),rows(h,-1));
    const id={x,z,y:Y,X,Z,W,D,arms:[],key:q.key};joints.push(id);
    const owner=n.doubleWay;
    if(owner)owner.junctions.push(id);
    n.mouth10=hub?'boulevard':ax.length>=4?'cross':ax.length===3?'junction':'walkway';
    asphaltQuad(q,true,x-X,x+X,z,Z,true);
    past.horizontal(x,Y+.008,z,X*2,Z*2,tar,-2);
    // A true quadrant return from each side street. Radius meets both
    // straight kerb stones on a tangent, even at a one-sided T junction.
    for(const k of sides)for(const e of sides){
       const w=rows(v,e),d=rows(h,k);
       if(uncut(q,n,kit,past,k,e,w,d,X,Z))continue;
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
    // Each centre gets only one layout and one set of guide markings.
    if(hub&&n.centre40?.radius){
       circleGuides(q,n,kit,past)
    }else if(hub){
       // Return-to-port gallery. Keep the opposing carriageways and
       // cross-street links unobstructed, with a boxed keep-clear area.
       const p=(u,v,H=.034)=>[x+u,Y+H,z+v];
       const D=7.35;
       for(let sign of sides){
          paint(kit,p(-D,D*sign),p(D,D*sign),.166,amber,1);
          paint(kit,p(D*sign,-D),p(D*sign,D),.166,amber,1);
          for(let j=-3;j<=3;j++){
             const a=j*D*.5;
             paint(kit,p(max(-D,-D+a),sign*min(D,D+a)),
               p(min(D,D+a),sign*max(-D,-D+a)),.084,amber,1)
          }
          for(let k of sides){
             const x0=k*20.68,x1=k*15.685;
             const foot=(x,z)=>p(x,z,.042);
             for(const h of [true,false]){
                const f=(x,z)=>h?foot(x,z):foot(z,x);
                const A=f(x0,0),B=f(x0,sign*1.062),C=f(x1,0);
                horizontal(kit,A,B,C,A,0x8b9187,-3);
                paint(kit,B,C,.117,amber,1)
             }
          }
       }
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
       if(!h.j||!v.j){minorGuides(q,n,kit,past,ax);return}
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
       function ready(r,d,v,size,entry=false){
          const p=space(q,r)(d,v,0),x=p[0],z=p[2];
          // A clear crossing includes both tactile fields, the vertical
          // access strips and a boarding path in front of every platform.
          if(bridges.reserved(x,z,size+.51))return false;
          if(!entry&&r.jadeFlare40&&d-r.a<58)return false;
          if(abs(x-q.x-24.926)<4&&abs(z-q.z-24.386)<4)return false;
          if(abs(v)>1&&doorway(q,r,d,v))return false;
          if(abs(x-q.x)<29.5&&abs(z-q.z)<29.5)return false;
          if(q.express10&&abs(x-q.express10.X)<33.9&&abs(z-q.z)<28)return false;
          if(TownWays10.reserved(x,z,size+.12))return false;
          if(v&&q.ravine&&inside(q.ravine,x,z,3.06))return false;
          const az=r.orientation?x-q.x:z-q.z;
          const port=r.orientation?(az<0?'W':'E'):(az<0?'N':'S');
          const coach=q.slow10.routes.ports.includes(port);
          if(v&&!coach&&bays104(q,r,Math.sign(az)).some(t=>abs(t-d)<5.35+size))return false;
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
          if(r.jadeFlare40&&l===r.a){
             // Symmetric tree pairs stop 4+ metres before the first
             // possible stairs. They stay outside the curved walk itself.
             const planting=r.jadeFlare40.planting=[];
             for(const [i,[run,offset,kind,s]]of [[4.42,2.26,4,.958],[10.43,2.929,0,1.124],
                [15.831,2.68,4,.934],[21.222,1.576,0,.897]].entries()){
                const d=l+run,edge=jadeWidth(run),v=edge+3.5+.499*(curb-edge)/(curb-6.001)+offset;
                if(!sides.every(sign=>ready(r,d,sign*v,.829,true)))continue;
                for(const sign of sides){
                   put(r,d,sign*v,kind,s,15+i*73+sign);
                   planting.push([d,r.cross+sign*v])
                }
             }
          }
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
       // Use the existing trunk, canopy and light pools. A terminal adds
       // no per-tree mesh, point light or per-frame scene traversal.
       for(const end of q.ways10.ends){
          const plaza=end.court104;
          if(!plaza)continue;
          for(const [i,p] of plaza.trees.entries())
             put(end.r,p.d,p.offset,p.kind,p.size,803+end.serial*43+i);
          for(const p of plaza.glow){
             glows.push([p.x,h+.113,p.z,p.r,p.strength]);
             fog.push([p.x,p.y,p.z]);
             Skyline9.lamp(p.x,p.y,p.z,.513,.563,.937)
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
 // Retain one planting pool for the closest roundabout. Per-plant matrices
 // stay local to its centre. Other towns only need their shallow soil ribbon.
 const border45=(()=>{
    // First and second flowering stock, ground habit, planting plan,
    // number of drifts, flowering density and the three colour ranges.
    // 3 cosmos, 4 meadow sage, 5 daylily, 6 star-cluster.
    const recipes={
       step:[3,4,1,0,11,2.76,'fff0b8 e8a850 fff5d7','90aae5 7368bf','58804e 739354 a5b459'],
       bay:[6,5,0,1,10,3.23,'88b8dc d1dff9 738bce','fff0bc ffee99','447c5a 6d9252 5f9d76'],
       aero:[4,6,1,2,15,3.06,'9c9ee6 7971c9 a597d2','dfedf7 bbdffa','47735d 7c9d63 8cab78'],
       work:[5,3,2,3,9,2.84,'ec7339 d75022 f9b349','f8b65a ffd591','377444 778348 998b3e'],
       river:[6,4,2,1,12,3.16,'ca6d56 d54845 f38668','fcda9b e1c8e6','2d6b50 718948 457b53'],
       east:[5,6,1,4,11,2.93,'fff2dc fffef2 ffde91','3879ad 94bef4','52885c 79a956 438266'],
       south:[4,3,0,2,12,3.38,'7363be 8581dc a498eb','ffe48a ffbd50 f7d370','416943 789861 63854f'],
       pier:[3,5,1,1,14,2.44,'f1bc41 ffdd78 ffeed8','f38368 d95034','4f7548 758f46 699d56'],
       arts:[6,3,0,3,9,3.61,'d83f65 ec6888 e88595','ffa545 f7bb51','426b44 769452 335f48'],
       reef:[5,3,2,0,13,3.13,'fe977b f5a985 fbd9b6','ffefe2 f6d7bb','4d8161 81a058 44774e'],
       grove:[6,4,0,4,10,2.49,'f9fff2 f3f8e0 c5e58e','b38acb 7d87df','3e7042 7fa34c 388456'],
       lake:[4,5,1,3,13,2.97,'6282cc 98abdf 837ada','faf7ec ffe6b0','3b764e 88a76e 519573'],
       jade:[6,5,1,2,10,2.54,'fdf7ec e4eed2 bfdc86','ee8d68 ffbb7d','519263 7fa444 759466'],
       head:[3,4,1,1,11,2.93,'ef805b ffb34e ffdfa8','6676be 9c9fe8','457044 658a5a a69b59'],
       north:[3,4,1,4,16,3.55,'fff4cb fed156 fff2df','a685cc c8a1ef','4e8344 8f9f49 728e3a'],
       fruit:[6,3,2,0,15,3.84,'b55fa6 dc65b1 ef87b9','f79089 fee0dd','537c3c 86a958 46753e'],
       woods:[4,6,0,1,8,2.13,'e47969 b45458 cc686d','f0c35b e7a144','326549 617f36 547749'],
       riverbend:[3,6,0,4,9,2.85,'fff4cd ffc086 ffeedf','e48a93 f2b5b2','336346 5c904a 90a95b'],
       falls:[6,4,1,3,14,3.09,'8e94d5 b3abef 9397c6','efabc4 ffdbda','47725b 769748 67a466'],
       garden:[5,4,2,2,12,3.12,'bf392c f6653e f49e5d','e27742 ffc273','497c3f 6c842e 8e9d43'],
       resort:[3,6,1,4,11,3.58,'e94c50 f47768 f79e84','fff4db f7bd9c','337347 638d41 769e5c'],
       quiet:[4,3,0,0,11,2.48,'7a5587 a877a9 a591c9','f6efe7 f8dee2','305746 447358 649553'],
       hearth:[6,3,1,1,13,2.75,'a7c5d4 d7e3f5 91addc','ffe8a8 fffff4','4b7867 7fa866 548768'],
       seaside:[5,6,2,4,10,2.86,'e75537 f88556 e1642a','ffcf88 ffe794','49723b 7c8447 a3a548'],
       forest:[4,6,0,2,9,2.29,'ceacd9 eab6ed ac95df','f1efbd f9f5d5','3a743b 75a543 66995a'],
       red:[3,6,2,3,14,3.79,'ee7c87 d04455 fb979a','f59b3c fbbc63','537337 7f983d 667340'],
       lodge:[5,4,0,1,12,2.66,'d98038 f29c4a ffdf84','8564a2 be7db0','456449 728645 62734c']
    };
    // BEGIN planting stock 45
    const stock=[
       ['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'],
       ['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'],
       ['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'],
       ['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nJicmaWdpqWmrp2ep52npp6fqJ6op5+gqZ+pqKChqqCqqaGiq6GrqqKjrKKsq6OkraOtrKSlrqSura6mr66vt6ansKawr6eosaexsKipsqiysamqs6mzsqqrtKq0s6ustau1tKyttqy2ta2ut623trevsLCxsrKztLS1tra3sLCytLC0tp2lpKSjoqKhoKCfnp6dpKSioKSgnr64v76/xbi5wLjAv7m6wbnBwLq7wrrCwbu8w7vDwry9xLzEw72+xb3FxMW/wMDBwsLDxMTFwMDCxLi+vb28u7u6ubm4vb27uQ==','SwBBAEEAk/8AAChAIYCA4P+B/8j/K0UkgIDe/5T/OAAnPiCAgOH/UwNW/1FoNYCAi/9KAyX/WHE5gICL/1oDh/9OZDOAgA0A/AbS/nOMOICAxv8OB6j+fZg9gIDH/xIH/f5vhzaAgJkByQn6/nqXQ4CAagHmCdr+hKRJgIBoAeMJGv92kkGAgLL//gM+/0dZLoCALAHFBW79ZX9CAKKu/8UF6PxSZzX/ohEBaAVa+26KR4C/w/8uBRT/R1kugIAg/vUGNP9lf0IAos3+9QZoAFJnNf+iVP2YBnEAbopHgL+4AccJ/P6ohluAQKgDuAlRAODV2ABm1ANMCkP+08nL/2ahBDoJAwD+8vUAf68ErwmA/u/k5/9/rQHZCdL+nH1VgEDbAxgKy/7Rx8kAZqECugpv/cO6vP9maQTOCf/97eLkAH9tA0kKD/3e09b/f4sB7wm+/pt8VIBAOwO5CrT9z8XHAGZnATwLdv3BuLv/Zj0DuQq8/Orf4gB/3gEWC6L829HU/39lAf4Jxv6lhFmAQB0Ccgsg/dzS1ABmVADXCx7+z8XH/2Z4AdALUfz57vEAfyoAGAwS/erf4v9/SAECCuT+so5ggEDyAM8Lnv3t4uQAZvn/8QvB/9/V1/9m/P88DJ39////AH88/1oMKv/98fT/f0EB9wkP/7aSY4BAOwDEC7r+8ufqAGa4AFULGwHl2t3/ZpD/5gto/////wB/1f+dCywB//j7/39YAeIJM/+ui1+AQBYAWQtSAOjd4ABmwQFrCo0B29DT/2bK/x0LSgH/+/4Af/QAbQpHAvjs7/9/ggHMCTr/oYFXgEAjAY0KUAHXzM8AZuICpwnkAMnAwv9mUQH2CSkC8+jrAH+cAkgJ5wHk2tz/f6cBwwki/5p7U4BAZAIIChEBzcTGAGZuA54JiP/At7n/ZuwCWgluAene4QB/rgMOCUkA2tDS/3/ZAXIJ6v63VRyAgJUBuAly/r5YHYCACgHpCaD+sVIbgID5AMIJNP+0VByAgHgBeQli/79ZHYCARQIiCiX//8QpgID0AXQKl/7/zCuAgE8BrwrN/ve+KICAOgGACn3/+8EogIDSASoKs///zCuAgAIAAwIDBQABBAAEAwECBQEFBAUDBgUGCAMEBwMHBgQFCAQIBwgGCQgJCwYHCgYKCQcICwcLCgwNDg0PDhAREhETEhQVFhUXGBUYFhkaGxocHRodGx4fIB8hIh8iICMkJSQmJyQnJSgpKikrLCksKi0uLy4wMS4xLzIzNDM1NjM2NDc4OTg6Ozg7OTw9Pj0/QD1APkVBRkVGSkFCR0FHRkJDSEJIR0NESUNJSERFSkRKSUpGR0dISUdJSkFFRERDQkRCQQ==','FwAWAEkAg/8AADhRJoCA2/+M/8D/PVgpgIDc/5n/QAA2TiWAgJkB1wn6/nGRSICAaAHbCd7+ep1OgIBpAeAJFv9tjEaAgHkB2wn6/vuaQoCAiQOOCSX//+/tgH+qBKcJBf7/7+2AfysDKArK/f/v7YB/RwPTClf8/+/tgH/zAeUKOv3/7+2AfwcB2wtX/P/v7YB/mABWC8r9/+/tgH88/yQMBf7/7+2Af+b/OQsl///v7YB/8v6DC2UA/+/tgH9EAJ8KgQD/7+2Af1YAVwoTAv/v7YB/fAHiCREB/+/tgH+VAlAJEwL/7+2Af9cCcQmBAP/v7YB/YAQGCWUA/+/tgH8CAAMCAwUAAQQABAMBAgUBBQQGFgcGBwgGCAkGCQoGCgsGCwwGDA0GDQ4GDg8GDxAGEBEGERIGEhMGExQGFBUGFRY='],
       ['5gD0AD0AkP8AAClDIYCAAACH/8P/LEkkgIDD/4v/AAAoQSCAgAAAlP89ACY+H4CA/v+dBHH/UWg1gIDQ/5oEQv9YcTmAgKH/ngRx/05kM4CA0P+iBJ//S2ExgIBGAMAJG/9zjDiAgCIAyAn2/n2YPYCA/v/PCRv/b4c2gIAiAMcJQP9rgjSAgMcBpw2N/3qXQ4CAqwG1DW7/hKRJgICNAb4Njf92kkGAgKkBrw2s/3KNPoCA3v+MBWH/R1kugIAXAfoGLP5edz0AmGIA6Abs/VVrOICYrf/6Bq39TGAy/5h5AXMH4/xsiEcArNQAUQeo/GJ7QICsLwBzB278V245/6w+AfYGfPtuikeAv/n/MgdG/0dZLoCAvv6hCDb/Xnc9AJgQ/48IyP9VaziAmGH/oQhaAExgMv+Y+v0aCbT/bIhHAKxF/vgIOgBie0CArJD+Ggm/AFduOf+sif2dCKMAbopHgL8TANkIKv9HWS6AgM8ASArJ/153PQCY6AA2Clj/VWs4gJgAAUgK5v5MYDL/mIoBwQrn/2yIRwCsoQGfCn//YntAgKy3AcEKGP9Xbjn/rEwCRAqk/26KR4C/8//yBkn/19LXgEAIAYgIKwDy7PIAYQgBGAhJ//Ls8oBhCAGICGf+8uzy/2GxAd8IKwD//f8AdbEBKwhJ///9/4B1sQHfCGj+//3//3UFAu0I1P////8AfwUCFwhJ/////4B/BQLtCL7+/////3/z//IGSf/X0teAQCsAeQj1/fLs8gBhbv8NCGL+8uzygGGx/nkIz/7y7PL/Ydn/zQhp/f/9/wB1Hf8gCNb9//3/gHVh/s0IQv7//f//dWj/2ghM/f///wB/9P4MCI/9////gH+A/toI0v3/////f/P/8gZJ/9fS14BAz/5VCLj/8uzyAGF6//MHGwDy7PKAYSYAVQh+APLs8v9hhv6hCDgA//3/AHUx/wQImgD//f+Addv/oQj9AP/9//91ov6tCJ0A////AH8M//IH2gD///+Af3X/rQgXAf////9/CAA5CDT/087TgECDAHsJNP7u6e4AYdT/Iglf/u7p7oBhJv97CYn+7unu/2FjAMAJs/3/+f8AdbX/Mgnd/f/5/4B1B//ACQf+//n//3URAMsJgv3///8Af6X/Igmc/f///4B/Ov/LCbb9/////38IADkINP/TztOAQAv/WQlI/+7p7gBhev8KCbz/7unugGHp/1kJMADu6e7/YbX+lwma///5/wB1JP8YCQ4A//n/gHWS/5cJggD/+f//dbT+oQnw/////wB/+P4JCTcA////gH89/6EJfwD/////fwgAOQg0/9PO04BAkABJCfr/7unuAGG6AP4IaP/u6e6AYeUASQnX/u7p7v9h/ACECRkA//n/AHUmAQsJiP//+f+AdVEBhAn3/v/5//91QgGNCfL/////AH9dAf4ImP////+Af3cBjQk+//////9/HQCBCR//y8bLgEBM/3QK8/7n4ecAYYr/MQpr/+fh54BhyP90CuT/5+Hn/2Hz/qgKIv/38vcAdTD/PAqZ//fy94B1bv+oChEA9/L3/3Xd/rAKZv//+v8AfwT/MAqx///6/4B/Kv+wCvv///r//38dAIEJH//LxsuAQGIAfAry/+fh5wBhrgA3Cnz/5+HngGH6AHwKBv/n4ef/YboAswoqAPfy9wB1BgFDCrT/9/L3gHVRAbMKP//38vf/dQMBuwoZAP/6/wB/MgE2CtH///r/gH9gAbsKiP//+v//fx0AgQkf/8vGy4BAwgCYCmj+5+HnAGEmAEsKYf7n4eeAYYv/mApZ/ufh5/9hxwDUCvT99/L3AHUsAFkK7f338veAdZH/1Arm/ffy9/91jgDdCrj9//r/AH8uAEoKs/3/+v+Af8//3Qqv/f/6//9/hgDICjj/xsLGgECNAL0LEADi3eIAYfQAegu2/+Ld4oBhWwG9C13/4t3i/2HQAPILXADz7fMAdTYBhgsDAPPt84B1nQHyC6r/8+3z/3UYAfoLYQD79fsAf1gBeQsqAPv1+4B/lwH6C/L/+/X7/3+GAMgKOP/GwsaAQFMB2Qu6/uLd4gBhwwCOC4j+4t3igGEzANkLV/7i3eL/YXcBEwxP/vPt8wB16ACbCx3+8+3zgHVZABMM7P3z7fP/dVMBHAwH/vv1+wB/+gCNC+j9+/X7gH+iABwMyf379fv/f4YAyAo4/8bCxoBAp//oC8D+4t3iAGHF/5kLXf/i3eKAYeT/6Av7/+Ld4v9hMv8mDNf+8+3zAHVQ/6cLdP/z7fOAdW//JgwRAPPt8/91A/8wDB7/+/X7AH8W/5gLf//79fuAfyj/MAzg//v1+/9/BgEQDF3/ycTJgEDaAQgNJP/l3+UAYWkBxAzT/uXf5YBh+AAIDYP+5d/l/2EVAj4Nz/718PUAdaQB0Ax//vXw9YB1NAE+DS/+9fD1/3UIAkYNh/7++P4Af8IBwwxV/v74/oB/fQFGDST+/vj+/38GARAMXf/JxMmAQG0ABA3G/uXf5QBhYADBDE7/5d/lgGFTAAQN1f/l3+X/YQgAOQ29/vXw9QB1+//NDET/9fD1gHXu/zkNy//18PX/ddH/QQ3s/v74/gB/yf/ADD///vj+gH/B/0ENk//++P7/fwYBEAxd/8nEyYBA1ADxDB0A5d/lAGFGAbMM6f/l3+WAYbgB8Qy1/+Xf5f9h+wAhDXIA9fD1AHVtAb0MPgD18PWAdd8BIQ0KAPXw9f91OgEoDYgA/vj+AH+AAbIMaAD++P6Af8cBKA1IAP74/v9/hgFXDYP/0czRgEA1ARUO8P7s5+wAYQ4B4Q1T/+zn7IBh5gAVDrX/7Ofs/2HsAD4O0/799/0AdcQA6g02//33/YB1nQA+Dpj//ff9/3W4AEUO6v7///8Af6AA4A0n/////4B/iABFDmT//////3+GAVcNg//RzNGAQDkBAQ4DAOzn7ABhlwHSDfb/7OfsgGH1AQEO6P/s5+z/YUQBJg5JAP33/QB1oQHaDTsA/ff9gHX+ASYOLgD99/3/dWwBKw5nAP///wB/pgHSDV4A////gH/gASsOVgD/////f4YBVw2D/9HM0YBAEQL0DYX/7OfsAGHaAckNQf/s5+yAYaQB9A38/uzn7P9hRAIWDl3//ff9AHUOAtANGP/99/2AddgBFg7U/v33/f91SQIbDi7/////AH8nAsgNBP////+AfwYCGw7a/v////9/9AE/DY3/b3hFgIDBAT8NR/9zfUiAgG4BPw1i/2x0Q4CAbgE/Dbn/bXZEgIDBAT8N0/90fUiAgNsB9A2N/5SoU4CAuQH0DV//mq9WgICCAfQNcP+Po1CAgIIB9A2q/5KlUoCAuQH0Dbz/mq9XgIADAAQDBAcAAQUABQQBAgYBBgUCAwcCBwYHBAgHCAsEBQkECQgFBgoFCgkGBwsGCwoLCAwLDA8ICQ0IDQwJCg4JDg0KCw8KDw4QERIQEhMRFBURFRISFRYSFhMUFxUVFxYYGRoYGhsZHB0ZHRoaHR4aHhscHx0dHx4gISIgIiMhJCUhJSIiJSYiJiMkJyUlJyYoKSooKispLC0pLSoqLS4qLissLzAsMC0tMDEtMS4yMzQyNDUzNjczNzQ0Nzg0ODU2OTo2Ojc3Ojs3Ozg8PT48Pj89QEE9QT4+QUI+Qj9AQ0RAREFBREVBRUJGR0hGSElHSktHS0hIS0xITElKTU5KTktLTk9LT0xQUVJQUlNRVFVRVVJSVVZSVlNUV1hUWFVVWFlVWVZaW1xaXF1bXl9bX1xcX2BcYF1eYWJeYl9fYmNfY2BkZWZkZmdlaGllaWZmaWpmamdoa2xobGlpbG1pbWpub3BucHFvcnNvc3Bwc3RwdHFydXZydnNzdndzd3R4eXp4ent5fH15fXp6fX56fnt8f4B8gH19gIF9gX6Cg4SChIWDhoeDh4SEh4iEiIWGiYqGioeHiouHi4iMjY6Mjo+NkJGNkY6OkZKOko+Qk5SQlJGRlJWRlZKWl5iWmJmXmpuXm5iYm5yYnJmanZ6anpubnp+bn5ygoaKgoqOhpKWhpaKipaaipqOkp6ikqKWlqKmlqaaqq6yqrK2rrq+rr6ysr7CssK2usbKusq+vsrOvs7C0tba0tre1uLm1uba2ubq2ure4u7y4vLm5vL25vbq+v8C+wMG/wsO/w8DAw8TAxMHCxcbCxsPDxsfDx8TIycrIysvJzM3JzcrKzc7KzsvMz9DM0M3N0NHN0c7S09TS1NXT1tfT19TU19jU2NXW2drW2tfX2tvX29jg3OHg4eXc3eLc4uHd3uPd4+Le3+Te5OPf4OXf5eTl4eLi4+Ti5OXc4N/f3t3f3dw=','UABEAEEAkP8AAChAIYCA3/+G/8j/K0UkgIDf/5L/OAAnPiCAgAkAnQRx/1FoNYCAs/+aBD//WHE5gICz/6IEov9OZDOAgFIAvgkb/3OMOICACgDNCfD+fZg9gIAKAMwJRf9vhzaAgMwBpQ2N/3qXQ4CAmgG8DW7/hKRJgICYAbYNrf92kkGAgN7/jAVh/0dZLoCAWAFTB5H9ZX9CAKLb/1MHC/1SZzX/oj4B9gZ8+26KR4C/+f8yB0b/R1kugIBW/voIZv9lf0IAogP/+giaAFJnNf+iif2dCKMAbopHgL/z//IGSf/X0teAQJ0B2ggtAP/7/wBznQHaCGX+//v//3MFAu0I1P////8AfwUC7Qi+/v////9/8//yBkn/19LXgEBZ/skIbf7/+/8Ac1n+yQglAP/7//9z9f3aCMP+////AH/1/doIz///////fw0Aiwgv/9PO04BAawAECsb9/ff9AHMV/wQKGf799/3/cxYAEgqI/f///wB/Rf8SCrv9/////38NAIsIL//TztOAQLr/3QlyAP33/QBz7ADdCSgA/ff9/3MGAOkJqQD///8Af8EA6Ql8AP////9/RgAkCiX/y8bLgEA2/zcLIf/18PUAc6z/NwsFAPXw9f9zGf9CC2j///r/AH9h/0IL9P//+v//f0YAJAol/8vGy4BAYAFBCyr/9fD1AHPmAEELPf718PX/c34BTAvg/v/6/wB/MwFMC1D+//r//3/mAL4LVP/GwsaAQCABxwxUAPHr8QBz2wHHDLL/8evx/3NpAdEMXwD79fsAf9wB0Qz8//v1+/9/5gC+C1T/xsLGgECmAOQMOP7x6/EAc9b/5Azs/vHr8f9zVADvDCz++/X7AH/W/+8Mmv779fv/f4YBVw2D/8nEyYBAZgJTDhT/9O70AHOmAVMOi/707vT/c18CXQ7O/v74/gB/6gFdDnr+/vj+/3+GAVcNg//JxMmAQKoATw7w//Tu9ABzZwFPDnYA9O70/3OxAFkONQD++P4AfyQBWQ6HAP74/v9/9AE/DY3/b3hFgIDBAT8NR/9zfUiAgG4BPw1i/2x0Q4CAbgE/Dbn/bXZEgIDBAT8N0/90fUiAgNsB9A2N/5SoU4CAuQH0DV//mq9WgICCAfQNcP+Po1CAgIIB9A2q/5KlUoCAuQH0Dbz/mq9XgIACAAMCAwUAAQQABAMBAgUBBQQFAwYFBggDBAcDBwYEBQgECAcIBgkICQsGBwoGCgkHCAsHCwoMDQ4NDw4QERIRExIUFRYVFxgVGBYZGhsaHB0aHRseHyAfISIfIiAjJCUkJickJyUoKSopKywpLCotLi8uMDEuMS8yMzQzNTYzNjQ3ODk4Ojs4Ozk8PT49P0A9QD5BQkNCREVCRUNKRktKS09GR0xGTEtHSE1HTUxISU5ITk1JSk9JT05PS0xMTU5MTk9GSklJSEdJR0Y=','FQAgAEkAhf8AADhRJoCA2/+Q/8D/PVgpgIDc/5T/QAA2TiWAgMsBrg2N/3GRSICAmgGzDXH/ep1OgICaAbUNqv9tjEaAgIcC2QaN/9jO2IBA7gHZBrv+29DbgED3ANkGC//d092AQPcA2QYPAODW4IBA7gHZBmAA49jjgEArA0YKjf/m2+aAQCECRgof/une6YBAcgBGCqv+6+DrgEByAEYKcADu4+6AQCECRgr7AMe+x4BAJQIGDY3/ysDKgEDQAQYNGP/Nw82AQEcBBg1F/8/Gz4BARwEGDdb/0sjSgEDQAQYNAgDVy9WAQAIAAwIDBQABBAAEAwECBQEFBAoGCwoLDwYHDAYMCwcIDQcNDAgJDggODQkKDwkPDg8LEA8QFAsMEQsREAwNEgwSEQ0OEw0TEg4PFA4UExQQERESExETFAYKCQkIBwkHBg=='],
       ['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'],
       ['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ANoIxgL08en/f8//OwlqAdjWz4BAfACaCBIC+vfvAGryAJwJKgHo5d7/av8AuAjQAf//+wB/UAFgCZ4B9PHp/3/P/zsJagHY1s+AQOIAUwkPAfr37wBq5/9eCvIA6OXe/2rUAM8JugD///sAf4UAewrgAPTx6f9/4/8bCVoB8aMygIDA/0EJRAH7qTSAgK//IglxAeqeMICAEQBhCZ0B/9yFgIDk/5EJgQH/5YqAgND/agm4AffVgYCA2f6DCJb/cpNIgIC0/oMIgP97n06AgLT+gwir/26ORoCA0v6YCpb/gJdHgIC4/pgKh/+LpE2AgLj+mAqk/3ySRYCAwf6YCpb/2NbPgEDz/eUK0f769+8Aatb9Mgs2AOjl3v9qgP0KCy3////7AH90/X0LyP/08en/f8H+mAqW/9jWz4BAxv3gChwA+vfvAGoR/y0LpgDo5d7/avv9AwumAP//+wB/iv51C+IA9PHp/3/B/pgKlv/Y1s+AQPP+1QqtAPr37wBq3f8jC57/6OXe/2qG//MKpgD///sAf+z/ZgswAPTx6f9/wf6YCpb/2NbPgEDa/88KvP/69+8AaiD/HAuK/ujl3v9qAQDqCi3////7AH+w/1wLqf708en/f8H+mAqW/9jWz4BAPP/TCpX++vfvAGrf/SAL6P7o5d7/asH+7wpF/v//+wB/Kf5iC2n+9PHp/3/h/n8Klv/xozKAgLD+fwp5//upNICAsP5/CrL/6p4wgIDp/ukKlv//3IWAgKz+6Qpy///lioCArP7pCrn/99WBgIADAAAABAADAAQABwAAAAEABQAAAAUABAABAAIABgABAAYABQACAAMABwACAAcABgAHAAQACAAHAAgACwAEAAUACQAEAAkACAAFAAYACgAFAAoACQAGAAcACwAGAAsACgALAAgADAALAAwADwAIAAkADQAIAA0ADAAJAAoADgAJAA4ADQAKAAsADwAKAA8ADgAQABEAEgAQABIAEwARABQAFQARABUAEgASABUAFgASABYAEwAUABcAFQAVABcAFgAYABkAGgAYABoAGwAZABwAHQAZAB0AGgAaAB0AHgAaAB4AGwAcAB8AHQAdAB8AHgAgACEAIgAgACIAIwAhACQAJQAhACUAIgAiACUAJgAiACYAIwAkACcAJQAlACcAJgAqACgAKwAqACsALQAoACkALAAoACwAKwApACoALQApAC0ALAAuAC8AMAAvADEAMgAvADIAMAAzADQANQA0ADYANwA0ADcANQA4ADkAOgA5ADsAPAA5ADwAOgA9AD4APwA+AEAAQQA+AEEAPwBCAEMARABDAEUARgBDAEYARABJAEcASgBJAEoATABHAEgASwBHAEsASgBIAEkATABIAEwASwBKAEsATABJAEgARwBPAE0AUABPAFAAUgBNAE4AUQBNAFEAUABOAE8AUgBOAFIAUQBTAFQAVQBUAFYAVwBUAFcAVQBYAFkAWgBZAFsAXABZAFwAWgBdAF4AXwBeAGAAYQBeAGEAXwBiAGMAZABjAGUAZgBjAGYAZABnAGgAaQBoAGoAawBoAGsAaQBuAGwAbwBuAG8AcQBsAG0AcABsAHAAbwBtAG4AcQBtAHEAcABvAHAAcQBuAG0AbAB0AHIAdQB0AHUAdwByAHMAdgByAHYAdQBzAHQAdwBzAHcAdgB4AHkAegB5AHsAfAB5AHwAegB9AH4AfwB+AIAAgQB+AIEAfwCCAIMAhACDAIUAhgCDAIYAhACHAIgAiQCIAIoAiwCIAIsAiQCMAI0AjgCNAI8AkACNAJAAjgCTAJEAlACTAJQAlgCRAJIAlQCRAJUAlACSAJMAlgCSAJYAlQCUAJUAlgCTAJIAkQCZAJcAmgCZAJoAnACXAJgAmwCXAJsAmgCYAJkAnACYAJwAmwCdAJ4AnwCeAKAAoQCeAKEAnwCiAKMApACjAKUApgCjAKYApACnAKgAqQCoAKoAqwCoAKsAqQCsAK0ArgCtAK8AsACtALAArgCxALIAswCyALQAtQCyALUAswC4ALYAuQC4ALkAuwC2ALcAugC2ALoAuQC3ALgAuwC3ALsAugC5ALoAuwC4ALcAtgC+ALwAvwC+AL8AwQC8AL0AwAC8AMAAvwC9AL4AwQC9AMEAwADCAMMAxADDAMUAxgDDAMYAxADHAMgAyQDIAMoAywDIAMsAyQDMAM0AzgDNAM8A0ADNANAAzgDRANIA0wDSANQA1QDSANUA0wDWANcA2ADXANkA2gDXANoA2ADdANsA3gDdAN4A4ADbANwA3wDbAN8A3gDcAN0A4ADcAOAA3wDeAN8A4ADdANwA2wDjAOEA5ADjAOQA5gDhAOIA5QDhAOUA5ADiAOMA5gDiAOYA5QDnAOgA6QDoAOoA6wDoAOsA6QDsAO0A7gDtAO8A8ADtAPAA7gDxAPIA8wDyAPQA9QDyAPUA8wD2APcA+AD3APkA+gD3APoA+AD7APwA/QD8AP4A/wD8AP8A/QACAQABAwECAQMBBQEAAQEBBAEAAQQBAwEBAQIBBQEBAQUBBAEDAQQBBQECAQEBAAEIAQYBCQEIAQkBCwEGAQcBCgEGAQoBCQEHAQgBCwEHAQsBCgEMAQ0BDgENAQ8BEAENARABDgERARIBEwESARQBFQESARUBEwEWARcBGAEXARkBGgEXARoBGAEbARwBHQEcAR4BHwEcAR8BHQEgASEBIgEhASMBJAEhASQBIgEnASUBKAEnASgBKgElASYBKQElASkBKAEmAScBKgEmASoBKQEoASkBKgEnASYBJQE=','pABqAEEAif8AAChAIYCA4P+V/8f/K0UkgIDf/4v/OQAnPiCAgHYA3gJLAFFoNYCAIADhAhkAWHE5gIAgANwCfABOZDOAgDkAIAZQAHOMOICA8/8JBiUAfZg9gIDw/xMGegBvhzaAgOH+lAiW/3qXQ4CAtP5zCHf/hKRJgICs/oIItP92kkGAgDQAcgNMAEdZLoCArgE5BXz+ZX9CAKIwADkF9f1SZzX/opMB3QRn/G6KR4C/IwB5BE0AR1kugICB/kAGbQBlf0IAoi3/QAahAVJnNf+itP3kBaoBbopHgL/dAFAJlv/Y1s+AQK4B5whJAPr37wBq5gEdCeL+6OXe/2oTArQI4/////sAf2YCBAlI//Tx6f9/3QBQCZb/2NbPgECOAQEJuf769+8AaswAOQq5/ujl3v9qYAFjCU7+///7AH9HASIKTv708en/f90AUAmW/9jWz4BAcAAZCuL++vfvAGqoAE8KSQDo5d7/ajsAewpI////+wB/jgDLCuP/9PHp/3/dAFAJlv/Y1s+AQIgA9wlyAPr37wBquQErCXIA6OXe/2riAMEJ3QD///sAf6EBoQndAPTx6f9/wf6DCL7/aIw6gIDdAFAJrv+npFGAgMH+gwht/2iMOoCA3QBQCX3/p6RRgIBo/3AJk/3Y1s+AQI4AcAmC/fr37wBqt/8QCWn86OXe/2qiACEJAv3///sAf1cAMAlQ/PTx6f9/aP9wCZP92NbPgEBs/90Ilfz69+8Aanf+5Ang/Ojl3v9q5P4ECV78///7AH+M/q4JR/z08en/f2j/cAmT/djWz4BAYP7RCUb9+vfvAGpZ/50K9f3o5d7/alv+TgqY/f//+wB/2P7fCq399PHp/39o/3AJk/3Y1s+AQID/XAo6/vr37wBqlwDBCYX96OXe/2oVAGAKSP7///sAf6AAVQrC/fTx6f9/wf6DCL7/aIw6gIBo/3AJrP2npFGAgMH+gwht/2iMOoCAaP9wCXv9p6RRgIAL/YEJWP7Y1s+AQMX9RArh/fr37wBq4fx5CRf96OXe/2q//RsKT/3///sAfy39/AnV/PTx6f9/C/2BCVj+2NbPgEDh/B8JRv369+8AatL7QAk6/ujl3v9qVvzlCFP9///7AH+x+ysJmv308en/fwv9gQlY/tjWz4BAAPweCZP++vfvAGqK/FQKHf/o5d7/at/7dQkJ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']
    ];
    const spans=[0.315,0.316,0.277,0.161,0.149,0.204,0.157];
    const heights=[0.309,0.352,0.193,0.388,0.452,0.482,0.361];
    // END planting stock 45
    const tau=PI*2;
    // Under the two sails, a low, level bed. Two drifts bend out in
    // opposite directions and leave the central foot and all signs clear.
    // This uses the same decoded cultivars as the avenues, not their slope.
    function sailBorder(a){
       const {inner,outer,level}=a,plots=Array.from({length:7},()=>[]);
       let seed=70517;
       const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
       const pick=cs=>cs[floor(rand()*cs.length)];
       const greens=[[0x4a795b,0x628849,0x3f735d],[0x72954f,0x859e55,0x5e8548],[0x456f44,0x658941,0x537754]];
       const plant=(k,t,r,w,h,col)=>{
          const spread=min(w,(r-inner-.036)/spans[k],(outer-.078-r)/spans[k]);
          const height=min(h,(.776-level)/heights[k]);
          plots[k].push({k,x:r*cos(t),y:level+.002,z:r*sin(t),w:spread,h:height,
             yaw:rand()*tau,c:col,light:.898+.224*rand()})
       };
       // Infill in irregular rosettes. Keep the low runners next to the
       // copper coping, and the spiky leaves behind the cream flowers.
       const count=272,start=inner+.21,end=outer-.193;
       for(let i=0;i<count;i++){
          const f=(i+.15+.68*rand())/count,t=.418+i*2.39996323+(rand()-.5)*.063;
          const r=sqrt(start*start+(end*end-start*start)*f);
          const swirl=sin(t*2-.41-3.5*f)+.25*sin(t*11+4.1*f);
          const k=f>.82||f>.54&&swirl<-.59?2:swirl>.243||f<.24?0:1;
          plant(k,t,r,1.011+.483*rand(),(.962+.365*rand())*(1-.244*f),pick(greens[k]))
       }
       const gold=[0xffc465,0xffe497,0xffa15e],cream=[0xfff3cc,0xffebc4,0xf8f4e4],
          coral=[0xe76451,0xff9267,0xd94b46],blue=[0x638ee9,0x839ae9,0x9274cd];
       // Angle, radial centre, drift spread, depth, count, cultivar, hue.
       for(const [t,r,len,d,n,k,col] of [
          [.09,2.57,.514,.25,9,4,blue],[.38,3.13,.741,.38,17,6,cream],
          [.88,3.47,.532,.229,10,6,gold],[1.406,3.387,.783,.339,14,6,coral],
          [1.621,2.64,.58,.268,9,4,blue],[2.002,3.227,.846,.28,15,6,cream],
          [2.635,2.83,.611,.308,9,6,gold],[3.004,2.418,.496,.26,7,4,blue],
          [3.501,3.123,.86,.34,14,6,coral],[3.889,3.449,.598,.281,11,6,cream],
          [4.419,3.419,.652,.266,13,6,gold],[4.805,2.635,.578,.232,9,4,blue],
          [5.098,3.178,.697,.303,16,6,cream],[5.793,2.827,.706,.338,13,6,coral]
       ]){
          const phase=rand()*tau;
          for(let j=0;j<n;j++){
             const u=j*2.39996323+phase,l=sqrt((j+.25+rand()*.45)/n);
             const a1=t+len*l*cos(u)/r,rr=r+d*l*sin(u)+.125*sin((a1-t)*6);
             const h=(k===4?1.053:1.114)+.31*rand()-.15*l;
             plant(k,a1,rr,.927+.423*rand(),h,rand()<.081&&k===6?pick(cream):pick(col))
          }
       }
       return plots
    }
    function design(a){
       if(a.flat)return sailBorder(a);
       const {radius:R,key}=a,[hero,accent,habit,plan,n,density,floral,small,foliage]=recipes[key];
       const pigments=s=>s.split(' ').map(hex=>parseInt(hex,16));
       const hues=[pigments(floral),pigments(small),pigments(foliage)];
       const plots=Array.from({length:7},()=>[]);
       let seed=471113;
       for(const c of key)seed=Math.imul(seed^c.charCodeAt(0),16777619);
       const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
       const inner=R*.374,outer=R-.56,area=PI*(outer*outer-inner*inner);
       const angle=rand()*tau,span=outer-inner;
       const plant=(k,t,r,w,h,hue)=>{
          const d=spans[k],y=.243+.326*(outer-r)/(outer-.32*R)+.003;
          // Keep every leaf inside the approach signs and clear of the
          // gilded drum. Height is measured from the graded soil, not zero.
          w=min(w,(r-inner-.009)/d,(R-.414-r)/d);
          h=min(h,(.855-y)/heights[k]);
          plots[k].push({k,x:r*cos(t),y,z:r*sin(t),w,h,yaw:rand()*tau,c:hue,light:.817+.293*rand()})
       };
       // Low foliage migrates between three habits instead of following
       // the kerb's stone divisions. A sunflower sequence avoids radial rows.
       const green=ceil(area*(5.84+.27*(habit===1)+.24*cos(angle)));
       const lo=inner+.212,hi=outer-.103;
       for(let i=0;i<green;i++){
          const f=(i+.258+.42*rand())/green;
          const r=sqrt(lo*lo+(hi*hi-lo*lo)*f);
          const t=i*2.39996323+angle+(rand()-.5)*.079;
          const wave=sin(t*(2+plan)+angle+f*2.104)+.51*sin(t*11+angle*.85);
          const choice=wave+.43*rand();
          const k=f>.817&&choice<.81?2:choice>.10?habit:(habit+1+floor(2*rand()))%3;
          const c=hues[2][floor(1.683*rand()+f+1.026+.81*sin(3*t+f*4))%3];
          const breadth=1.084+.486*rand()-.086*f;
          const tall=(.874+.388*rand())*(1-.194*f+.091*wave);
          plant(k,t,r,breadth,tall,c)
       }
       // Individual drifts bow with the terrain. A dominant hue runs
       // through a patch with small repeats on neighbouring stalks.
       const target=area*density/n;
       for(let i=0;i<n;i++){
          const t=angle+tau*(i+.427*rand())/n;
          const curve=[.493+.24*sin(t*3+angle),.482+.268*(i%2?1:-1),
             .514+.209*cos(t*2+angle),.325+.36*(i%3===0),.224+.566*rand()][plan];
          const r0=inner+span*curve;
          const count=max(4,Math.round(target*(.743+.514*rand())));
          const secondary=(i+1)%3===0||plan===4&&i%4===0;
          const patch=rand(),swing=rand()-.5;
          const reach=min(.981,r0*PI/n)*(.68+.53*rand());
          for(let j=0;j<count;j++){
             const u=j*2.39996323+patch*tau,l=sqrt((j+.363)/count);
             const along=reach*l*cos(u),across=(.454+.262*rand())*l*sin(u);
             const t1=t+along/r0;
             const r=max(inner+.221,min(outer-.091,r0+across+along*swing*(plan===2?1.684:.816)));
             const alt=+(secondary!==(rand()<(plan===4?.163:.076)));
             const k=alt?accent:hero;
             const palette=hues[alt],hue=palette[floor((rand()<.63?patch:rand())*palette.length)];
             const height=.961+.349*rand()+.106*(1-l)-.092*(r-inner)/span;
             plant(k,t1,r,.969+.379*rand(),height,hue)
          }
       }
       return plots
    }
    // Per-stock points in units of 1/8192 m. The two UV lanes carry
    // signed leaf width and axial position, plus the pigment class.
    const library=new Map();
    function decode(k,tier){
       const id=3*k+tier;
       if(library.has(id))return library.get(id);
       const bytes=atob(stock[k][tier]);
       let i=0;
       const u=()=>bytes.charCodeAt(i++),word=()=>u()|u()<<8;
       const count=word(),indices=word()*3;
       const p=new Float32Array(count*3),tint=new Uint8Array(count*3),uv=new Float32Array(count*2);
       const index=new Uint16Array(indices);
       for(let j=0;j<count;j++){
          for(let v=0;v<3;v++)p[j*3+v]=(word()<<16>>16)/8192;
          for(let v=0;v<3;v++)tint[j*3+v]=Math.round((u()/255)**2.2*255);
          uv[j*2]=u()/127.5-1;
          const a=u();
          uv[j*2+1]=(a>>6)*2+(a&63)/63
       }
       for(let j=0;j<indices;j++)index[j]=count<256?u():word();
       const g=new T.BufferGeometry();
       g.setAttribute('position',new T.BufferAttribute(p,3));
       g.setAttribute('color',new T.BufferAttribute(tint,3,true));
       g.setAttribute('uv',new T.BufferAttribute(uv,2));
       g.setIndex(new T.BufferAttribute(index,1));g.computeVertexNormals();g.computeBoundingSphere();
       library.set(id,g);return g
    }
    function leafFinish(){
       const m=new T.MeshLambertMaterial({side:T.DoubleSide,shadowSide:T.DoubleSide,vertexColors:true});
       m.name='环岛 · 叶脉与花喉';m.userData.islandLight=true;
       m.customProgramCacheKey=()=>'boulevard/planting/45';
       m.onBeforeCompile=sh=>{
          const io='varying vec3 whorl45;\n';
          sh.uniforms.night45=nightMix;
          sh.vertexShader=io+sh.vertexShader.replace('#include <color_vertex>',`
             #include <color_vertex>
             float tint45=floor(uv.y*.5+.001);
             if(tint45>1.5)vColor.xyz=color.xyz;
             whorl45=vec3(uv.x,uv.y-tint45*2.,tint45);
          `);
          sh.fragmentShader=io+'uniform float night45;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
             #include <color_fragment>
             float w45=abs(whorl45.x),t45=whorl45.y;
             float fine45=1.-smoothstep(.035,.26,fwidth(w45)+fwidth(t45));
             if(whorl45.z<.5){
                float rib45=1.-smoothstep(.017,.077,w45);
                float vein45=pow(max(0.,cos(53.*t45-8.3*w45-2.4*w45*w45)),9.);
                float rim45=smoothstep(.79,1.,w45);
                diffuseColor.rgb*=1.+fine45*(.341*rib45+.201*vein45+.28*rim45);
                diffuseColor.r+=fine45*.011*rim45;
             }else if(whorl45.z<1.5){
                float stripe45=.094*sin(w45*13.+.65*t45)+.043*sin(w45*32.);
                diffuseColor.rgb*=1.+stripe45*fine45;
                diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.702,.282,.039),
                  .32*(1.-smoothstep(.03,.53,t45)));
             }
          `).replace('#include <opaque_fragment>',`
             float back45=gl_FrontFacing?0.:.055;
             outgoingLight+=diffuseColor.rgb*(.055+.107*night45+back45);
             #include <opaque_fragment>
          `)
       };
       return m
    }

    // A small, periodic bed of shredded cedar. Fine contrast is mip
    // filtered; the larger chips still have actual edges in the soil mesh.
    function earthFinish(){
       const size=256,pixels=new Uint8Array(size*size*4);
       let seed=73117;
       const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
       function tap(x,z,h){
          const i=((x&255)+(z&255)*size)*4;
          pixels[i]=min(255,h*1.11);pixels[i+1]=h;pixels[i+2]=h*.921;pixels[i+3]=255
       }
       for(let i=0;i<size*size;i++)tap(i,i>>8,79+75*rand());
       for(let j=0;j<1674;j++){
          const x=256*rand(),z=256*rand(),a=rand()*tau;
          const u=cos(a),v=sin(a),w=1+rand()*2,h=w+rand()*6;
          const y=89+126*rand(),tilt=rand()-.5;
          for(let k=-h;k<h;k++){
             const b=w*(1-.369*abs((k/h)+tilt));
             for(let l=-b;l<b;l+=.801){
                const bright=l<b-1?y*(1-.173*abs(l/b)+.165*k/h):58;
                tap(Math.round(x+k*u-l*v),Math.round(z+k*v+l*u),bright+rand()*29)
             }
          }
       }
       const map=new T.DataTexture(pixels,size,size);
       map.wrapS=map.wrapT=T.RepeatWrapping;
       map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
       map.anisotropy=2;map.generateMipmaps=true;map.needsUpdate=true;
       const m=new T.MeshPhongMaterial({map,bumpMap:map,bumpScale:.016,
          specular:0x0e0d08,shininess:7,vertexColors:true,side:T.DoubleSide});
       m.userData.islandLight=true;m.name='环岛 · 树皮覆盖层';
       return m
    }

    // A dark, shallow layer follows the existing cone. Contact underneath
    // the foliage is baked into the soil vertices. No transparent discs.
    function mulch(site,plots){
       const {radius:R,flat}=site;
       const steps=128,bands=14,total=steps*(bands+1);
       const A=flat?site.inner+.002:.374*R-.031,B=flat?site.outer-.009:R-.561,d=(B-A)/bands;
       const depth=new Float32Array(total);
       for(const plants of plots)for(const p of plants){
          const cx=Math.round(Math.atan2(p.z,p.x)*steps/tau)+steps,cy=Math.round((hypot(p.x,p.z)-A)/d);
          const w=(p.k>2?.135:.322)*p.w;
          for(let i=cx-5;i<=cx+5;i++){
             const t=i*tau/steps,dx=cos(t),dz=sin(t);
             for(let j=max(0,cy-3);j<=min(bands,cy+3);j++){
                const r=A+d*j,a=max(0,1-((p.x-dx*r)**2+(p.z-dz*r)**2)/(w*w));
                depth[i%steps+j*steps]+=a*a
             }
          }
       }
       const xyz=[],tint=[],indices=[];
       let seed=37219;
       const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
       for(let j=0;j<=bands;j++){
          for(let i=0;i<steps;i++){
             const t=i*tau/steps,r=A+j*d,u=i+j*steps,v=(i+1)%steps+j*steps;
             const y=flat?site.level+.006:.243+.326*(R-.56-r)/(B+.001-.32*R)+.009;
             xyz.push(r*cos(t),y+.003*rand(),r*sin(t));
             const s=(.677+.498*rand())*(j===0?.263:j===bands?.54:1)*max(.154,1-.733*depth[u]);
             tint.push(.266*s,.157*s,.086*s);
             if(j<bands)indices.push(u,v,u+steps,v,v+steps,u+steps)
          }
       }
       // Short individual chips, irregular in plan and in height.
       for(let i=0;i<ceil(43*R);i++){
          const t=tau*rand(),f=rand(),r=A+.071+f*(B-A-.151),a=rand()*tau;
          const b=.012+rand()*.03,w=.009+.008*rand(),k=xyz.length/3;
          const shade=(.153+rand()*.093)*max(.261,1-depth[(floor(t*steps/tau)%steps)+Math.round(f*bands)*steps]);
          const v=cos(a),u=sin(a);
          for(const [s,l,h] of [[-1,.6,.001],[.63,1,.008],[1,-.41,.009],[-.65,-1,.003]]){
             const x=r*cos(t)+v*b*s-u*w*l,z=r*sin(t)+u*b*s+v*w*l;
             xyz.push(x,flat?site.level+.009+h:.258+h+.326*(R-.56-hypot(x,z))/(R-.56-.32*R),z);
             tint.push(shade*1.368,.781*shade,.313*shade)
          }
          indices.push(k,k+1,k+2,k,k+2,k+3)
       }
       const g=new T.BufferGeometry();
       const uv=new Float32Array(xyz.length/3*2);
       for(let j=0;j<xyz.length/3;j++){
          uv[2*j]=xyz[j*3]*1.189;uv[2*j+1]=xyz[j*3+2]*1.189
       }
       g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
       g.setAttribute('uv',new T.BufferAttribute(uv,2));
       g.setAttribute('color',new T.Uint8BufferAttribute(tint.map(v=>Math.round(255*v)),3,true));
       g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
       return g
    }
    let root,material,earth,soil,city,tier=-1,greenTier=-1;
    const pools=[];
    function update(cam,quality){
       let next,best=211*211;
       const eye=cam.position;
       const bay=typeof coastalLinks100==='function'&&coastalLinks100.cache?.lakeGate?.verge47;
       if(bay){
          const d=(eye.x-bay.x)**2+(eye.z-bay.z)**2+(eye.y-bay.y)**2;
          if(d<best){next=bay;best=d}
       }
       for(const a of centres40){
          if(!a.radius)continue;
          const d=(eye.x-a.x)**2+(eye.z-a.z)**2+(eye.y-a.y)**2;
          if(d<best){next=a;best=d}
       }
       const distance=sqrt(best)*max(.588,min(1,sqrt((cam.fov||64)/64)));
       // Narrow lenses keep the flower heads longer. Hysteresis prevents
       // toggling when a stationary viewer shifts slightly at a boundary.
       let level=3;
       if(next){
          const near=quality===0?6.5:quality===1?10.5:15.7;
          const mid=quality===0?26:quality===1?34:48;
          const reach=quality===0?82:quality===1?104:136;
          const slack=i=>city===next&&tier===i?1.088:1;
          level=distance<=near*slack(0)?0:distance<=mid*slack(1)?1:distance<=reach*slack(2)?2:3
       }
       if(level===3){if(root)root.visible=false;tier=3;return}
       if(root)root.visible=true;
       const close=quality===2?8.9:quality===1?5.7:0;
       const green=level===0&&distance>close*(greenTier===0?1.088:1)?1:level;
       if(next===city&&tier===level&&greenTier===green)return;
       if(!root){
          root=new T.Group();root.name='大道花境 · 当区';nearRoot.add(root);
          material=leafFinish();
          earth=earthFinish()
       }
       if(next!==city){
          const plan=design(next);
          root.position.set(next.x,next.y,next.z);
          if(!soil){
             soil=new T.Mesh(mulch(next,plan),earth);
             soil.name='花下 · 覆盖层';soil.receiveShadow=true;root.add(soil)
          }else{
             soil.geometry.dispose();soil.geometry=mulch(next,plan)
          }
          const matrix=new T.Matrix4(),scale=new T.Vector3(),color=new T.Color();
          for(const [k,items] of plan.entries()){
             let obj=pools[k];
             if(!items.length){if(obj){obj.count=0;obj.visible=false}continue}
             if(obj&&obj.instanceMatrix.count<items.length){
                root.remove(obj);obj.dispose();obj=null
             }
             if(!obj){
                obj=pools[k]=new T.InstancedMesh(decode(k,k<3?green:level),material,max(256,items.length));
                obj.name='花境 · '+['玉簪','沿阶草','蔓草','波斯菊','鼠尾草','萱草','繁星花'][k];
                obj.receiveShadow=true;root.add(obj)
             }
             obj.count=items.length;obj.visible=true;
             obj.boundingSphere=new T.Sphere(new T.Vector3(0,.56,0),next.radius);
             let j=0;
             for(const p of items){
                const spread=p.w*(.937+.063*sin(p.yaw*3+.437*j));
                matrix.makeRotationY(p.yaw).scale(scale.set(p.w,p.h,spread)).setPosition(p.x,p.y,p.z);
                obj.setMatrixAt(j,matrix);
                obj.setColorAt(j++,color.setHex(p.c).multiplyScalar(p.light))
             }
             obj.instanceMatrix.needsUpdate=true;obj.instanceColor.needsUpdate=true
          }
       }
       for(let k=0;k<pools.length;k++){
          const obj=pools[k];
          if(!obj?.count)continue;
          obj.geometry=decode(k,k<3?green:level);obj.castShadow=level===0
       }
       soil.visible=level<2;
       city=next;tier=level;greenTier=green
    }
    return {update}
 })();

 const lastView=new T.Vector3(1e5,1e5,1e5);
 let lastQuality=-1;
 function refresh(cam,quality=1,always=false){
    border45.update(cam,quality);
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

 return {bays104,atRotary,centres40,finishAsphalt,doorway,section,lanes,avenues,works,swales,trees,lamps,joints,digest,start,pave,junction,end,finish,nearRoot,refresh}
})();
