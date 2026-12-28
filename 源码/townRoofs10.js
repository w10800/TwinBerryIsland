// City terraces. One district draw for all roof envelopes. The surfaces,
// eave depths and bearing positions are also the permanent flight model.
const TownRoofs10=(()=>{
 'use strict';
 const {cos,sin,PI,ceil,floor,max,min,hypot,abs,atan2,sqrt}=Math,TAU=PI*2;
 const {hash}=R8;
 const stone=1,timber=2,zinc=3,shake=4,solar=5,leaves=6,light=7,fins=8,steel=9,tile=10,lawn=11;
 const chalk=0xeae9e0,cloud=0xc3c8c7,silver=0x9ba7a7,shell=0xd6d2c5,
    dark=0x243c47,gun=0x40525b,sand=0xcdbda7,gold=0xaa865f,brass=0xbc9768,
    cedar=0x996d4f,cedarPale=0xbd9271,pool=0x345d70,ink=0x273e4d,glass=0x365462,
    warm=0xffdd9d,green=0x6e9161;
 const tones=[
    [0xdce2e3,0x366179,0x546d78,0x8c7464,0xcba578,0xbac1bb],
    [0xeceae2,0x445967,0x72828a,0x946e50,0xab845a,0xc9c3b5],
    [0xe8e8e1,0x255864,0x467775,0xa67750,0xbc8c56,0xa9b9b7],
    [0xe8e0d2,0x434b54,0x5a676c,0x905e40,0xc49b6c,0xc3b5a1],
    [0xd5dadd,0x33445b,0x58728a,0x856249,0xad9068,0xabbabd],
    [0xeee8d8,0x40616a,0x637c77,0x906b57,0xc29972,0xcebeaa],
    [0xe5e4d9,0x40534c,0x617370,0x86624d,0xbd906b,0xb8b3a2],
    [0xece7dc,0x30566a,0x768688,0x8f6345,0xb28f66,0xc6b9a8]
 ];
 // Symbolic tints permit the same joint or coping to pick up a town's
 // stone, marine metal and local timber without new material instances.
 const ivory=-1,blue=-2,slate=-3,wood=-4,copper=-5,ash=-6;
 const material=R8.phong('海风露台 · 叠瓦、立边咬合与覆土',0xffffff,27,0x393938,{vertexColors:true});
 material.customProgramCacheKey=()=> 'townRoof10-r3';
 material.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{trNight10:nightMix,trGrain10:{value:lut},trTimber10:{value:islandTextures.wood}});
    const io='varying vec3 crownUV10;\n';
    sh.vertexShader='attribute vec3 roofPack10;\n'+io+sh.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        crownUV10=vec3(roofPack10.xy/256.,roofPack10.z);
    `);
    sh.fragmentShader=io+`
       uniform float trNight10;
       uniform sampler2D trGrain10,trTimber10;
       float trNoise10(vec2 p){
          vec3 d=fract(p.xyx*vec3(.1031,.1030,.0973));
          d+=dot(d,d.yzx+33.33);return fract((d.x+d.y)*d.z);
       }
       float trEdge10(float d,float a,float w){
          return 1.-smoothstep(max(0.,a-w),a+w+.0001,d);
       }
    `+sh.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 tc10=crownUV10.xy;
       float k10=crownUV10.z;
       vec2 fw10=clamp(fwidth(tc10)*.68,vec2(.0001),vec2(.95));
       float d10=length(vViewPosition);
       float local10=1.-smoothstep(80.,271.,d10);
       float close10=1.-smoothstep(32.,122.,d10);
       float trShade10=1.;
       if(k10>6.5&&k10<7.5){
          outgoingLight+=diffuseColor.rgb*(.057+1.51*trNight10);
       }else if(k10>.5&&d10<279.){
          vec2 p=tc10;
          float n10=texture2D(trGrain10,p*.231).g;
          if(k10<1.5){
             vec2 st=p/vec2(1.725,.83);st.x+=.5*mod(floor(st.y),2.);
             vec2 seam=abs(fract(st+.5)-.5);
             float u=trEdge10(min(seam.x,seam.y),.004,max(fw10.x,fw10.y));
             trShade10=.909+.12*n10+.059*trNoise10(floor(st))-.192*close10*u;
          }else if(k10<2.5){
             vec3 grain=texture2D(trTimber10,p*vec2(.373,1.45)).rgb;
             trShade10=.723+.58*grain.r+.143*n10;
          }else if(k10<3.5){
             float lane=p.x/.542;
             float line=abs(fract(lane+.5)-.5),w=fw10.x*1.84;
             float cut=trEdge10(line,.025,w)-.52*trEdge10(abs(fract(lane+.554)-.5),.023,w);
             trShade10=.912+.067*n10+.077*trNoise10(vec2(floor(lane),4.))-.436*cut*(1.-smoothstep(.12,.54,w));
          }else if(k10<4.5||k10>9.5&&k10<10.5){
             vec2 pitch=k10<4.5?vec2(.238,.345):vec2(.326,.422);
             vec2 a=p/pitch;
             float course=floor(a.y);
             a.x+=.5*mod(course,2.)+trNoise10(vec2(course,23.))*.117;
             vec2 stepSize=fw10/pitch,dist=abs(fract(a+.5)-.5);
             float joi=max(trEdge10(dist.y,.026,stepSize.y),trEdge10(dist.x,.014,stepSize.x));
             float gr=.744+.306*trNoise10(floor(a))+.128*n10;
             trShade10=mix(1.,gr+.076*fract(a.y)-.32*joi+.091*trEdge10(abs(fract(a.y+.429)-.5),.021,stepSize.y),
                            1.-smoothstep(.25,.91,max(stepSize.x,stepSize.y)));
          }else if(k10<5.5){
             vec2 panel=p/vec2(1.098,1.887);
             vec2 seam=abs(fract(panel+.5)-.5);
             float silver=max(trEdge10(seam.x,.011,fw10.x),trEdge10(seam.y,.009,fw10.y*.55));
             vec2 a=abs(fract(panel*vec2(6.,11.)+.5)-.5);
             float cell=max(trEdge10(a.x,.013,fw10.x*5.5),trEdge10(a.y,.013,fw10.y*5.76));
             float tilt=clamp(normalize(vViewPosition).y*.39+.38,0.,1.);
             outgoingLight=mix(outgoingLight,vec3(.105,.202,.289)*(.94-.672*trNight10),tilt*local10);
             outgoingLight+=vec3(.193,.257,.293)*local10*(silver*.73+cell*.076*close10)*(1.-.74*trNight10);
             trShade10=.798+.144*trNoise10(floor(panel))+.068*n10;
          }else if(k10<6.5||k10>10.5){
             trShade10=.861+.227*n10+.098*texture2D(trGrain10,p*.661).b;
          }else if(k10<8.5){
             float line=abs(fract(p.y*5.25+.5)-.5);
             trShade10=.926-.473*trEdge10(line,.229,fw10.y*5.25)*close10;
          }else{
             trShade10=.923+.126*n10;
          }
          outgoingLight*=mix(1.,trShade10,local10);
       }
       #include <opaque_fragment>
    `)
 };
 // The close subassemblies are in local metres. The middle range uses
 // world coordinates and a packed 16-bit metric texture frame per face.
 const packs=new Map(),kits=new Map(),rgb=new Map();
 const stats={count:0,plans:{},components:0,facets:0,quads:0,far:0,near:0,bytes:0,closeBytes:0,blocks:0};
 const blend=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t];
 const up=(p,h)=>[p[0],p[1]+h,p[2]];
 const lerp=(a,b,t)=>a+(b-a)*t;
 const corners=(a,b,c,d,y)=>[[a,y,c],[a,y,d],[b,y,d],[b,y,c]];
 const rect=(x,z,w,d,y)=>corners(x-w/2,x+w/2,z-d/2,z+d/2,y);
 const paint=n=>{
    let c=rgb.get(n);if(c)return c;
    const t=new T.Color(n);c=[Math.round(t.r*255),Math.round(t.g*255),Math.round(t.b*255)];rgb.set(n,c);return c
 };
 function packet(){
   const p=[],n=[],t=[],c=[],e=[];
   function add(A,B,C,D,col,s,uv,flip){
      const i=p.length/3;
      const ax=B[0]-A[0],ay=B[1]-A[1],az=B[2]-A[2],bx=C[0]-A[0],by=C[1]-A[1],bz=C[2]-A[2];
      const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
      const len=hypot(nx,ny,nz);if(len<1e-6)return;
      const k=(flip?-127:127)/len,dx=Math.round(k*nx),dy=Math.round(k*ny),dz=Math.round(k*nz);
      const [r,g,b]=paint(col);
      p.push(...A,...B,...C,...D);
      for(let h=0;h<4;h++){n.push(dx,dy,dz);c.push(r,g,b);t.push(Math.round(uv[h*2]*256),Math.round(uv[h*2+1]*256),s)}
      if(flip)e.push(i,i+2,i+1,i,i+3,i+2);else e.push(i,i+1,i+2,i,i+2,i+3)
   }
   function finish(parent,close){
      if(!e.length)return;
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Int8BufferAttribute(n,3,true));
      g.setAttribute('color',new T.Uint8BufferAttribute(c,3,true));g.setAttribute('roofPack10',new T.Int16BufferAttribute(t,3));
      g.setIndex(e);g.computeBoundingSphere();
      const o=new T.Mesh(g,material);o.name=close?'屋面细部 · 檐口、椽条和屋顶花境':'滨海城镇 · 屋顶与花房';
      o.receiveShadow=o.castShadow=true;parent.add(o);
      const bytes=g.index.array.byteLength+p.length*8;
      if(close){stats.near+=e.length/6;stats.closeBytes+=bytes}else{stats.quads+=e.length/6;stats.bytes+=bytes}
      return o
   }
   return {add,finish}
 }

 // Local u is mirrored about the lift core by the district plan. A single
 // column schedule feeds the rendered frame, shaft soffit and hard limits.
 // The district permanently owns its contact surfaces and shell. Only
 // a first close visit needs the decorative faces. borrow() keeps the
 // resulting geometry for all later instances of that roof family.
 function closeFaces(){return assemble(this.id,true)}
 function assemble(id,detail=false){
    const body=[],fine=[],far=[],solids=[],skins=[],posts=[],tops=[],beds=[];
    const uvBase=[0,0,1,0,1,1,0,1];
    function face(list,a,b,c,d,col,s=0,axis=0){
       if((list===fine)!==detail)return;
       const p=[a,b,c,d],uv=[];
       if(!s)list.push([p,col,s,uvBase]);
       else{
          const dx=abs(a[0]-b[0])+abs(c[0]-b[0]),dz=abs(a[2]-b[2])+abs(c[2]-b[2]);
          for(const q of p){
             if(axis===1)uv.push(q[0],q[2]);
             else if(axis===2)uv.push(q[2],q[0]);
             else if(axis===3)uv.push(q[0],-q[2]);
             else if(axis===4)uv.push(q[2],-q[0]);
             else uv.push(dx>dz?q[0]:q[2],q[1])
          }
          list.push([p,col,s,uv])
       }
    }
    const lower=(a,h)=>a.map(p=>up(p,-h));
    const solid=(x,z,w,d,y0,y1,kind='post',angle=0)=>solids.push([x,z,w,d,y0,y1,kind,angle]);
    function sides(list,ring,h,col,s=0){
       for(let i=0;i<ring.length;i++){
          const a=ring[i],b=ring[(i+1)%ring.length];
          face(list,up(a,-h),up(b,-h),b,a,col,s)
       }
    }
    function box(list,x,z,w,d,y0,y1,col,s=0,capped=1){
       const q=rect(x,z,w,d,y1);sides(list,q,y1-y0,col,s);
       if(capped)face(list,...q,col,s,w>d?1:2);
       if(capped>1)face(list,...lower(q,y1-y0).reverse(),col,s,w>d?1:2)
    }
    function bar(list,p,q,w,h,col,s=steel,closed=true){
       const dx=q[0]-p[0],dz=q[2]-p[2],k=w*.5/max(.00001,hypot(dx,dz)),x=-dz*k,z=dx*k;
       const at=(a,hand)=>[a[0]+hand*x,a[1],a[2]+hand*z];
       const rim=[at(p,-1),at(p,1),at(q,1),at(q,-1)];
       if(closed)sides(list,rim,h,col,s);
       else for(let i of [1,3]){
          const a=rim[i],b=rim[(i+1)%4];
          face(list,up(a,-h),up(b,-h),b,a,col,s)
       }
       face(list,...lower(rim,h).reverse(),col,s,abs(dx)>abs(dz)?1:2);
       if(closed)face(list,...rim,col,s,abs(dx)>abs(dz)?1:2)
    }
    function strut(p,q,w,h,col,s){
       bar(fine,p,q,w,h,col,s);
       const dx=q[0]-p[0],dz=q[2]-p[2],k=w*.5/hypot(dx,dz);
       const offset=(r,j)=>[r[0]-j*dz*k,r[1],r[2]+j*dx*k];
       skins.push({depth:h,panels:[[offset(p,-1),offset(p,1),offset(q,1),offset(q,-1)]]})
    }
    function bearing(x,z,h,w=.338,wooden=false){
       const mat=wooden?timber:steel,col=wooden?wood:blue;
       box(body,x,z,w,w,0,h,col,mat,0);solid(x,z,w,w,0,h);
       box(fine,x,z,w+.117,w+.117,.005,.218,cloud,stone);
       box(fine,x,z,w+.035,w+.035,.219,.366,dark,steel);
       box(fine,x,z,w+.076,w+.076,h-.178,h-.064,brass,steel);
       box(fine,x,z,w+.126,w+.126,h-.047,h+.003,dark,steel);
       posts.push([x,z,h,w])
    }
    function beam(a,b,h,w=.25,d=.382,t=blue,j=steel){
       const [x,z]=a,[u,v]=b;
       const len=hypot(u-x,v-z);
       bar(body,[x,h,z],[u,h,v],w,d,t,j,false);
       solid((x+u)*.5,(z+v)*.5,w,len,h-d,h,'beam',atan2(u-x,v-z));
       const hard=h-d+.005;
       for(let [u,v]of [a,b])box(fine,u,v,w+.022,w+.022,hard,h-.011,gun,steel,1);
       bar(fine,[x,h-d-.002,z],[u,h-d-.002,v],w*.809,.031,gold,steel,false)
    }
    function bracket(x,z,s,h,wooden){
       const x2=x+s*.728,a=[x,h-.754,z],b=[x2,h,z];
       bar(fine,a,b,.149,.148,wooden?cedar:gun,wooden?timber:steel);
       for(let i=0;i<2;i++){
          const p=blend(a,b,i/2),q=blend(a,b,(i+1)/2);
          solid((p[0]+q[0])/2,z,.375,.142,p[1]-.14,q[1], 'brace')
       }
       box(fine,x2,z,.198,.18,h-.074,h+.028,brass,steel);
       for(let v of [-1,1])box(fine,x+s*.183,z+.076*v,.043,.015,h-.668,h-.623,silver,steel)
    }
    // All horizontal sheets carry their own upper envelope, thickness and
    // edge. Bands belong to the same layer so feet do not catch a diagonal.
    function skin(depth=.278){
       const layer={depth,panels:[]};skins.push(layer);
       return (q,col,s,axis=1,back=ash,outline=true)=>{
          let [a,b,c,d]=q;
          if((b[2]-a[2])*(c[0]-a[0])<(b[0]-a[0])*(c[2]-a[2])){if(c===d){d=b;b=c;c=d}else [b,d]=[d,b]}
          const points=[a,b,c,d];
          layer.panels.push(points);tops.push(points);
          face(body,...points,col,s,axis);
          if(outline)face(far,...points,col);
          const sub=lower(points,depth);
          face(body,sub[0],sub[3],c===d?sub[1]:sub[2],sub[1],back,back===wood?timber:stone,axis)
       }
    }
    function edge(points,depth,col=ivory,family=stone){
       sides(body,points,depth,col,family);
       // One fascia remains on the distant skyline. At the district LOD
       // the other 24 cm edges subtend less than half a pixel.
       if(points.length===4){
          const a=points[1],b=points[2];face(far,up(a,-depth),up(b,-depth),b,a,col)
       }
       for(let i=0;i<points.length;i++){
          const a=points[i],b=points[(i+1)%points.length];
          bar(fine,up(a,-depth+.044),up(b,-depth+.044),.072,.068,dark,steel,false);
          bar(fine,up(a,.014),up(b,.014),.073,.046,silver,steel,false)
       }
    }
    // Straight metal or timber cassettes. A two-step fascia projects
    // beyond its supporting beam and the drip is recessed underneath.
    function cover(a,b,c,d,h,col=ivory,s=stone,rise=0,depth=.282,tint=ivory){
       const top=x=>h+rise*(x-a)/(b-a);
       const pts=corners(a,b,c,d,h);
       pts[2][1]=pts[3][1]=top(b);
       skin(depth)(pts,col,s,1,tint===wood?wood:ash);
       edge(pts,depth,tint,tint===wood?timber:steel);
       return top
    }
    function blade(x,z,w,d,lo,hi,col,kind=steel){
       box(fine,x,z,w,d,lo,hi,col,kind,2)
    }
    function batten(a,b,c,d,y,n=0,mat=timber,t=cedarPale){
       const count=n||ceil((b-a)/.658);
       for(let i=0;i<=count;i++){
          const x=lerp(a,b,i/count),height=typeof y==='function'?y(x):y;
          bar(fine,[x,height,c],[x,height,d],.082,.136,t,mat,false)
       }
    }
    // Solar cells are a finished roof system. The active surface is
    // physically pitched and inset on its own perimeter carrier.
    function PV(a,b,c,d,y,run=.491){
       const h=.152,low=y+.186,p=cover(a,b,c,d,low,ink,solar,run,h,blue),w=b-a;
       const n=max(1,Math.round((d-c)/1.887));
       for(let i=1;i<n;i++){
          const z=lerp(c,d,i/n);
          bar(fine,[a,low+.014,z],[b,low+run+.014,z],.033,.022,silver,steel,false)
       }
       for(let x of [a+.171,b-.171]){
          const high=p(x)-h;
          if(high-y>.031){
             box(body,x,(d+c)*.5,.118,d-c-.086,y,high+.011,blue,steel,0);
             solid(x,(d+c)*.5,.118,d-c-.086,y,high+.01,'beam')
          }
       }
    }
    // Planters use a chamfered rim, dark soil, low ornamental grasses and
    // dense clusters of broad foliage. No texture planes stand in for trees.
    function garden(x,z,w,d,h,seed=0,bodyHeight=.482,kind=0){
       const y=h+bodyHeight,s=w>d?1:0;
       const top=rect(x,z,w,d,y);
       box(body,x,z,w,d,h,y,kind?slate:ash,stone,0);
       solid(x,z,w,d,h,y,'planter');
       face(body,...top,0x526047,lawn,s?1:2);
       const margin=.059;
       for(let i=0;i<4;i++)bar(fine,up(top[i],.032),up(top[(i+1)%4],.032),margin,.076,kind?dark:shell,stone,false);
       beds.push([x,z,w,d,y,2]);
       const c=rect(x,z,w-.17,d-.17,y+.27);
       face(far,...c,green);
    }
    // The four datum lines through the lift, the seat and the photo
    // roundel stay unobstructed. Columns bear on the gallery, not its lip.
    function frame(xs,z0,z1,top,wooden=false,inner=true){
       const n=xs.length,steelTone=wooden?wood:blue;
       const left=xs[0],right=xs[n-1];
       const y=x=>typeof top==='function'?top(x):top;
       const mat=wooden?timber:steel;
       for(const x of xs){
          for(const z of [z0,z1])bearing(x,z,y(x)-.36,wooden?.372:.347,wooden);
          beam([x,z0-.303],[x,z1+.303],y(x),.277,.386,steelTone,mat);
          if(x===left||x===right)for(const z of [z0,z1])bracket(x,z,x===left?1:-1,y(x)-.372,wooden)
       }
       if(inner)for(const z of [z0,z1]){
          const h=min(y(left),y(right));
          if(abs(y(left)-y(right))<.052)beam([left,z],[right,z],h,.241,.373,steelTone,mat);
          else{
             const p=[left,y(left),z],q=[right,y(right),z];
             bar(body,p,q,.256,.388,steelTone,mat);
             for(let j=0;j<3;j++){
                const u=blend(p,q,j/3),v=blend(p,q,(j+1)/3);
                solid((u[0]+v[0])/2,z,v[0]-u[0],.25,min(u[1],v[1])-.382,max(u[1],v[1]),'beam')
             }
          }
       }
    }
    function shallow(a,b,c,d,h,rise,kind,cap=ivory,posts=0){
       const col=kind===solar?ink:kind===shake?wood:kind===zinc?slate:ivory;
       const top=cover(a,b,c,d,h,col,kind,rise,.283,cap),tim=kind===shake;
       const xs=posts||[a+1.76,b-1.76];
       frame(xs,c+1.73,d-1.76,x=>top(x)-.404,tim);
       batten(a+.169,b-.16,c+.124,d-.152,x=>top(x)-.277,0,tim?timber:steel,tim?cedar:cloud);
       bar(fine,[a+.138,h-.29,d-.337],[b-.138,h+rise-.29,d-.337],.074,.046,warm,light,false);
       return top
    }
    function hip(a,b,c,d,h,rise,kind=tile,col=slate){
       const tim=kind===shake,l=b-a,w=d-c,m=(a+b)*.5,z=(c+d)*.5;
       const outer=corners(a,b,c,d,h),[A,B,C,D]=outer;
       const run=min(l*.318,w*.451);
       const E=[a+run,h+rise,z],F=[b-run,h+rise,z],skinTop=skin(.312);
       const panel=(q,i)=>skinTop(q,col,kind,i,tim?wood:ash);
       panel([A,B,E,E],2);panel([B,C,F,E],1);panel([C,D,F,F],4);panel([D,A,E,F],3);
       edge(outer,.312,tim?wood:blue,tim?timber:steel);
       const H=(x,v)=>h+rise*min(1,(x-a)/run,(b-x)/run,(v-c)*2/w,(d-v)*2/w);
       const f=E=>up(E,.024);
       for(const [p,q]of [[A,E],[B,E],[C,F],[D,F],[E,F]]){
          bar(body,f(p),f(q),.166,.059,tim?wood:blue,tim?timber:steel,false);
          bar(fine,up(p,-.294),up(q,-.294),.191,.197,tim?cedar:silver,tim?timber:steel,false)
       }
       const o=1.85;
       const xs=l>16?[a+o,-1.943,1.939,b-o]:[a+o,b-o];
       frame(xs,c+o,d-o,H(a+o,c+o)-.438,tim);
       const count=ceil(l/.655);
       for(let j=0;j<=count;j++){
          const x=lerp(a+.157,b-.157,j/count);
          const dx=min(1,(x-a)/run,(b-x)/run)*w*.5;
          for(let s of [-1,1]){
             const v=s===1?d-.091:c+.091,t=s===1?d-dx:c+dx;
             if(abs(t-v)<.061)continue;
             bar(fine,[x,H(x,v)-.298,v],[x,H(x,t)-.298,t],.091,.143,tim?cedar:cloud,tim?timber:steel,false)
          }
       }
       const n=ceil(w/.646);
       for(let j=1;j<n;j++){
          const v=lerp(c,d,j/n),d0=run*(1-abs(v-z)*2/w);
          for(let s of [-1,1]){
             const l=s>0?b-.062:a+.062,r=s>0?b-d0:a+d0;
             bar(fine,[l,H(l,v)-.308,v],[r,H(r,v)-.308,v],.088,.144,tim?cedar:cloud,tim?timber:steel,false)
          }
       }
       // Couple the pitched rafters to the horizontal tie beam at the
       // bearing lines. The two half trusses always meet the same ridge.
       const tie=H(a+o,c+o)-.44;
       for(let x of xs){
          const head=H(x,z)-.318;
          if(head-tie<.435)continue;
          const crest=[x,head,z];
          for(let k of [-1,1]){
             const e=z+k*(w*.5-o),waist=[x,tie,e],t=blend(waist,crest,.623);
             strut(waist,crest,.133,.203,tim?cedar:gun,tim?timber:steel);
             strut([x,tie,z+.34*k],up(t,-.064),.093,.107,tim?cedarPale:silver,tim?timber:steel);
             blade(x,e,.234,.194,tie-.21,tie+.034,gun)
          }
          blade(x,z,.134,.166,tie-.119,head,gun);solid(x,z,.134,.166,tie-.119,head,'beam');
          blade(x,z,.194,.268,head-.232,head-.101,gold)
       }
       bar(fine,up(E,-.304),up(F,-.304),.178,.263,tim?cedar:gun,tim?timber:steel);
       // Horizontal lap lines terminate at the hip. With the 1:1 vertical
       // scale the projecting lower lip of a shake is under two centimetres.
       for(let j=1;j<=floor(w*.5/.394);j++){
          const t=j*.394*2/w;if(t>.985)break;
          for(const s of [-1,1]){
             const v=z+s*(1-t)*w*.5,y=h+t*rise+.011;
             bar(fine,[a+run*t,y,v],[b-run*t,y,v],.027,.022,tim?0x604638:gun,steel,false)
          }
       }
       const led=up(B,-.317);
       bar(fine,[a+.22,led[1],d-.182],[b-.22,led[1],d-.182],.035,.039,warm,light,false);
    }
    function pergola(a,b,c,d,h,trail=true){
       const xs=[a+1.146,b-1.146],y=h-.172;
       frame(xs,c+1.183,d-1.183,y,true);
       // Genuine open bays, including the voids between the slats.
       const n=ceil((b-a)/.652),w=(b-a)/n*.449,m=skin(.178);
       for(let i=0;i<n;i++){
          const x=a+(i+.5)*(b-a)/n;
          const ring=rect(x,(c+d)/2,w,d-c,h);
          m(ring,i%4?wood:ash,timber,2,wood,false);
          for(let s of [-1,1]){
             const u=x+w*.5*s;
             face(body,[u,h-.178,c],[u,h-.178,d],[u,h,d],[u,h,c],wood,timber)
          }
          if(i%3===1){
             face(far,...rect(x,(c+d)*.5,w*4.3,d-c,h),wood)
          }
          for(const z of [c,d])blade(x,z,w+.002,.036,h-.183,h+.003,dark)
       }
       if(trail){
          // A continuous wire under the cantilever picks up the stems
          // where they pass the open slots in the trellis.
          bar(fine,[a,h-.064,d-.128],[b,h-.064,d-.128],.037,.038,gun,steel,false);
          beds.push([(a+b)*.5,d,b-a,.245,h,3])
       }
    }
    // Closed mechanical rooms are set back on the landward side. A
    // narrow screened strip and a projecting cover frame the lift.
    function housing(x,z,w,d,y,h,tint,kind=fins,offset=.161){
       const p=y+h,lo=x-w*.5,hi=x+w*.5,back=z-d*.5,front=z+d*.5;
       const cut=min(.243*w,.369*d,1.293),bevel=min(cut*.327,.35);
       const chamfer=(g,Y)=>{
          const a=lo-g,b=hi+g,c=back-g,e=front+g;
          const lt=bevel+g*.586,lh=cut+g*.586,rh=.643*cut+g*.586;
          return [[a,Y,c+lt],[a,Y,e-lh],[a+lh,Y,e],[b-rh,Y,e],
             [b,Y,e-rh],[b,Y,c+lt],[b-lt,Y,c],[a+lt,Y,c]]
       };
       const ring=chamfer(0,p-.15),q=chamfer(offset,p);
       const cap=skin(.179),core={depth:h-.15,panels:[]};skins.push(core);
       for(let j=1;j<7;j+=2){
          const slice=v=>[v[0],v[j],v[j+1],v[j+2]];
          core.panels.push(slice(ring));
          cap(slice(q),ivory,stone,1,ash,false)
       }
       sides(body,ring,h-.15,tint,kind);
       const skyline=rect(x,z,w+offset,d+offset,p);
       sides(far,skyline,h,tint);face(far,...skyline,ivory);
       // A centre box keeps the coarse airspace envelope conservative.
       // Exact shoulder contacts at the chamfers come from the sheet.
       solid(x,z,w-2*cut,d,y,p-.15,'casing');
       edge(q,.179,ivory);
       for(let i=0;i<8;i++){
          const a=ring[i],b=ring[(i+1)%8];
          if(i%2===1||h>2.42){
             const A=up(a,-.41),B=up(b,-.41);
             bar(fine,A,B,.092,.093,dark,steel,false);
             bar(fine,up(A,.018),up(B,.018),.104,.026,warm,light,false)
          }
       }
       for(let sign of [-1,1]){
          const v=z+sign*d/2;
          const a=lo+(sign>0?cut:bevel),b=hi-(sign>0?.643*cut:bevel);
          const bays=ceil((b-a)/.942);
          for(let i=0;i<=bays;i++){
             const u=lerp(a,b,i/bays);
             blade(u,v,.064,.129,y+.072,p-.206,gun)
          }
       }
       return p
    }
    function crisp(a,b,c,d,h,top=ash,s=stone){
       cover(a,b,c,d,h,top,s,0,.313);
       frame(b-a>13?d< -2.16?[a+1.812,-1.973,b-1.81]:[a+1.812,-1.973,2.274,b-1.81]:[a+1.81,b-1.811],c+1.69,d-1.722,h-.441);
       batten(a+.198,b-.198,c+.168,d-.143,h-.312,0,steel,cloud);
       bar(fine,[a+.136,h-.32,d-.137],[b-.136,h-.32,d-.137],.061,.057,warm,light,false);
       return h
    }
    function hood(variant=0){
       // Transverse cheeks remain outside the two-person landing circle.
       const H=3.681+.197*variant;
       const q=cover(2.529,8.072,-8.475,-3.687,H,variant===1?slate:ivory,variant===1?zinc:stone,0,.253);
       for(let u of [3.311,7.283]){
          box(body,u,-6.629,.261,2.483,0,H-.243,blue,steel,0);
          solid(u,-6.629,.261,2.483,0,H-.243,'post');
          blade(u,-5.404,.149,.024,1.06,H-.423,gold);
          beam([u,-6.624],[u,-3.96],H-.246,.166,.206);
       }
       batten(2.772,7.83,-5.941,-3.812,H-.243,8,steel,cloud);
       if(variant===2)garden(5.23,-6.895,4.13,1.501,H,51,.342)
    }
    function stepped(left,h){
       // Glazed clerestory blades sit above occupied terrace height.
       const a=left?-11.31:1.39,b=left?-.538:10.782;
       const q=crisp(a,b,-8.764,left?2.736:5.816,h);
       const x=left?-5.917:6.085;
       const t=housing(x,-4.324,left?7.37:6.687,5.533,q,3.035,blue);
       garden(x,.079,left?6.37:5.682,1.382,q,84,.476);
       if(!left)garden(x,3.921,5.835,1.459,q,37,.443,1);
       if(left)PV(-8.949,-2.61,-6.887,-2.151,t,.262);
       else housing(6.267,-5.109,4.51,2.608,t,1.97,slate)
    }
    function liftWing(side){
       const h=3.899+.22*side;
       housing(.414,-7.128,6.129,2.336,0,h,slate);
       hood(side?1:0);
       if(side)housing(.688,-7.173,3.965,1.857,h,1.813,blue);
       else garden(.254,-7.13,4.661,1.415,h,11,.437,1)
    }

    switch(id){
     case 0: hip(-11.687,11.687,-9.014,7.238,3.78,2.676,shake,wood);break;
     case 1: hip(-11.232,11.232,-8.988,6.927,3.836,2.119,tile,slate);break;
     case 2: hip(-11.431,-.463,-7.306,6.635,3.679,2.381,tile,slate);hood(1);break;
     case 3: shallow(-11.254,-.461,-6.489,6.826,3.649,1.307,zinc);
             shallow(1.09,10.971,-8.787,5.91,5.397,-1.712,zinc);break;
     case 4: shallow(-11.467,10.836,-8.873,1.324,3.696,1.403,solar,ivory,[-9.573,-2.274,2.297,8.923]);break;
     case 5: {const h=crisp(-11.319,-.567,-6.68,5.813,3.942);
             garden(-5.85,4.968,9.482,1.157,h,31);garden(-10.415,-.565,1.211,8.926,h,10);
             hood(2);break}
     case 6: pergola(-10.364,-1.08,-3.618,5.18,3.949);hood(2);break;
     case 7: liftWing(0);break;
     case 8: liftWing(1);pergola(-10.17,-1.16,-3.27,4.98,3.847);break;
     case 9: {const h=crisp(-11.291,10.582,-8.879,-2.859,4.246,ash);
             housing(-5.349,-5.923,8.38,3.873,h,2.747,slate);
             garden(4.758,-3.793,8.76,1.052,h,41,.471);break}
     case 10: stepped(false,4.269);break;
     case 11: stepped(true,4.012);hood(0);break;
     case 12: {const h=crisp(1.15,10.793,-8.875,5.154,4.16);
             PV(1.837,10.076,-7.99,4.395,h,.697);
             pergola(-10.287,-1.413,-3.436,5.17,3.756);break}
     // The two sail towers have permanent external stays. Keep both
     // shoulder cantilevers clear of the entire swept cable envelope.
     case 18:
     case 13: {const h=id===18?crisp(-8.986,8.986,-8.572,6.154,4.351):crisp(-11.523,11.325,-8.967,5.74,4.351);
             const k=housing(.711,-3.963,15.118,6.873,h,3.104,blue);
             housing(3.179,-4.687,8.43,4.377,k,2.947,slate);
             garden(-1.73,4.382,14.082,1.698,h,26);break}
     case 19:
     case 14: {const h=id===19?crisp(-8.986,8.986,-8.572,-1.381,4.419):crisp(-11.319,10.938,-8.846,-1.381,4.419);
             const k=housing(id===19?-3.86:-4.338,-5.038,id===19?9.28:10.17,5.926,h,4.609,slate);
             PV(id===19?-8.04:-8.765,-.216,-7.419,-2.65,k,.442);
             housing(4.763,-5.284,4.291,4.99,h,2.587,blue);break}
     case 15: {const h=crisp(-11.137,-.611,-6.934,5.467,4.18);
             garden(-10.212,-.992,1.179,9.585,h,62,.491);
             PV(-9.051,-1.235,-6.221,4.751,h,.694);hood(1);break}
     case 16: shallow(-11.411,10.984,-8.841,5.722,3.863,.977,zinc,ivory,[-9.493,-2.384,2.572,9.051]);break;
     case 17: {const h=crisp(1.154,10.957,-8.808,5.82,4.261);
             housing(6.216,-2.717,6.148,7.363,h,3.813,blue);
             garden(6.312,4.264,7.193,1.614,h,47);
             break}
    }
    if(detail)return fine;
    const shape={id,body,far,solids,skins,posts,tops,beds};
    return Object.defineProperty(shape,'fine',{get:closeFaces,enumerable:true})
 }

 // One static nursery atlas, four small instanced meshes. The distribution
 // data is recorded here and bound only after the common garden materials
 // are available. No canvas, wind simulation or per-plant callback.
 const beds=[];
 function nursery(b,kit){
    const hand=b.hand||1;
    const add=(kind,u,v,h,w,d,height=1,angle=0)=>{
       const p=b.at(u,v);
       beds.push([kind,p.x,b.level[b.n]+h,p.z,w,height,d,b.a+angle])
    };
    add(0,6.29,2.397,.645,.982,1.17,1.123,b.index%2?PI:0);
    add(0,-5.03,-5.044,.645,1.275,.926,.964,b.index%2?0:PI);
    if(!b.town.marine){
       for(let side of [-1,1]){
          const u=side*(b.w-2.028),v=(hash(b.index,41+side)-.5)*1.98;
          const h=.462+.127*hash(b.code,side+78);
          add(1,u,v,h,1,(6.83+1.302*hash(b.index,63+side))/7,.825+.289*hash(b.index,side+31),hand*side>0?0:PI)
       }
       add(2,0,b.d-1.17,.52,.632,.674,.778)
    }
    for(let [x,z,w,d,h,k]of kit.beds){
       if(k===3){add(3,x,z,h,w/8.94,1,.93);continue}
       if(w>d)add(2,x,z,h,w/6,d/1.337,.921+.248*hash(w*46,d*31));
       else add(2,x,z,h,d/6,w/1.337,1,PI*.5)
    }
 }
 let planted=false;
 function establish(){
    if(planted||!beds.length||typeof QuayPlant10==='undefined')return;
    planted=true;
    const foliage=R8.phong('露台 · 马缨丹与袖珍椰子',0xffffff,9,0x11110c,
       {map:QuayPlant10.foliage.map,alphaTest:.412,vertexColors:true});
    // Crossed shoots receive sky light on the back as well as the front.
    foliage.customProgramCacheKey=()=> 'town-roof-gardens10';
    foliage.onBeforeCompile=sh=>{
       sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>',
          '#include <normal_fragment_maps>\nnormal*=faceDirection;').replace('#include <opaque_fragment>',
          'outgoingLight+=diffuseColor.rgb*.096;\n#include <opaque_fragment>')
    };
    const bank=landscapeGroup('滨海城区 · 花槽与垂枝',189),white=new T.Color(0xffffff);
    const templates=[];
    for(let kind=0;kind<4;kind++){
       const plants=QuayPlant10.batch(),g=new T.Group();
       let n=3;
       const rand=()=>hash(n++,517+kind);
       function sprig(x,y,z,w,h,a,tile,slope=.27){
          const c=cos(a),s=sin(a);
          const fern=tile===12||tile===13;
          const drape=tile>=8&&tile<=11;
          const norm=new T.Vector3(s*.6,.802,c*.6).normalize();
          const column=(k,v)=>{
             const r=v*(fern?1.163+.33*v:1),bend=fern?(.82*v+.56*sin(v*PI)):v;
             const u=x+c*k*w*.5+s*w*r*slope,d=z-s*k*w*.5+c*w*r*slope;
             return plants.vertex(new T.Vector3(u,y+h*(drape?.085-bend:bend-.106),d),norm,white,
                drape?1.06-.298*v:.724+.512*v,tile,k*.5+.5,drape?1-v:v)
          };
          let A=column(-1,0),B=column(1,0);
          for(let i=1;i<=(fern?4:1);i++){
             const v=i/(fern?4:1),C=column(1,v),D=column(-1,v);
             plants.face(A,B,C,D);A=D;B=C
          }
       }
       if(kind===0){
          for(let i=0;i<4;i++){
             const x=(i-1.5)*.55,z=.171*sin(i*2.018),height=1.16+.191*rand();
             for(let j=0;j<7;j++){
                const a=2.39*j+i*.431;
                sprig(x,0,z,.458+rand()*.208,height*(.56+.384*rand()),a,12+(i+j)%2,.69)
             }
             for(let j=0;j<3;j++)sprig(x,0,z,.832,1.16+rand()*.36,1.047*j+.94*i,14,.129)
          }
          for(let i=0;i<17;i++){
             const a=TAU*i/17;
             sprig(1.052*cos(a),.014,.64*sin(a),.752,.612+.291*rand(),.592+i*1.91,i%4?floor(rand()*4):7)
          }
       }else if(kind===3){
          // Each strand starts at a louvre. Curved tips fall past the
          // fascia; the gap between neighbouring slats stays transparent.
          for(let j=0;j<13;j++){
             const x=-4.155+j*.692;
             if(j===2||j===8||j===9)continue;
             for(let i=0;i<3;i++){
                const u=x+.167*rand();
                sprig(u,-.015,-.105,.752+.287*rand(),.472+.597*rand(),(rand()-.5)*.52,8+floor(rand()*4),.248)
             }
             sprig(x,.021,-.15,.734,.412,rand(),j%3?2:4)
          }
       }else{
          const n=kind===1?16:13;
          for(let j=0;j<n;j++){
             const d=((j+.5)/n-.5)*(kind===1?6.97:5.879),v=.328*sin(j*2.723),h=.468+.142*cos(1.84*j)+.42*rand();
             const x=kind===1?v:d,z=kind===1?d:v;
             for(let i=0;i<3;i++)sprig(x,0,z,.692+.331*rand(),h*(.91+rand()*.19),i*1.047+.923*j,
               j%6===2?7:j%7===1?4:j%5===3?14:j%3,.156);
             if(j%3===1)sprig(x,.061,z,.96,h*.95,.67+j*1.612,15,.048)
          }
       }
       plants.finish(g,'枝叶',foliage);
       templates.push(g.children[0].geometry)
    }
    const tone=new T.Color(),scale=new T.Vector3();
    for(const [kind,x,y,z,w,h,d,a]of beds){
       const matrix=new T.Matrix4().makeRotationY(a).scale(scale.set(w,h,d)).setPosition(x,y,z);
       const tint=kind===3?0xe5f1b4:kind===0?0xc3dda9:0xd7e5ba;
       bank.add(templates[kind],foliage,matrix,tone.set(tint).clone(),0,kind===3?106:177,false)
    }
    bank.finish();beds.length=0
 }
 if(typeof detailCallbacks!=='undefined')detailCallbacks.push(()=>{if(!planted)establish()});

 // Upholstery is shared by all the close terrace sets. Widen the crown
 // at the middle and round the foam towards each stitched edge.
 const cushions=new Map();
 function padShape(w,h,d,r,seat){
    const key=[w,h,d,r,seat].join(':');
    if(cushions.has(key))return cushions.get(key);
    const g=new T.BoxGeometry(1,1,1,6,6,4),p=g.attributes.position,n=g.attributes.normal;
    function corner(t,q){
       const core=q*.5-r,k=abs(t)*2;
       return Math.sign(t)*(k>.994?q*.5:k>.64?core+r*.419:k>.47?max(.001,core-.014):core*k*1.34)
    }
    for(let i=0;i<p.count;i++){
       let x=corner(p.getX(i),w),y=corner(p.getY(i),h),z=corner(p.getZ(i),d);
       const a=clamp(x,r-w/2,w/2-r),b=clamp(y,r-h/2,h/2-r),e=clamp(z,r-d/2,d/2-r);
       const dx=x-a,dy=y-b,dz=z-e,L=1/max(1e-6,hypot(dx,dy,dz));
       x=a+r*dx*L;y=b+r*dy*L;z=e+r*dz*L;
       const u=2*x/w,v=2*y/h,j=2*z/d;
       const lump=(1-u*u)*(1-(seat?j*j:v*v)),lift=seat?.022:.037;
       const k=(seat?dy:dz)*L;
       if(seat)y+=k*lift*lump;else z+=k*lift*lump;
       const t=4*lift*k*k,l=seat?j:v;
       const nx=dx*L+t*u*(1-l*l)/w,ny=dy*L+(seat?0:t*l*(1-u*u)/h),nz=dz*L+(seat?t*l*(1-u*u)/d:0);
       const s=1/max(.001,hypot(nx,ny,nz));
       p.setXYZ(i,x,y,z);n.setXYZ(i,nx*s,ny*s,nz*s)
    }
    cushions.set(key,g);return g
 }
 function lounge(m,k){
    const {brushed:alloy,oak,ipe,travertine:limestone,wool:weave}=R8;
    const x=-5.68,z=1.662,base=0x33454a;
    const soft=[0xe8e4d9,0xe5dece,0xd6e2dd,0xe5dcd2][k%4];
    const accent=[0x396766,0xbf7653,0x345363,0x799787][k%4];
    const shell=[0x966a49,0xa16e47,0x7e6757,0xac825b][k%4];
    const back=padShape(1.793,.461,.204,.081,false),seat=padShape(.892,.184,.832,.069,true);
    const pad=padShape(.39,.394,.146,.065,false),roll=padShape(.464,.244,.164,.077,false);
    // Bronze runners, raised stringers and a slatted teak rear screen
    // keep a real air gap beneath the three independent seating modules.
    for(let i=-1;i<=1;i++){
       const u=x+1.867*i;
       for(let side of [-1,1]){
          const a=u+side*.749;
          m.panel(a,.108,z,.067,.068,.878,base,alloy);
          for(let dx of [-1,1]){
             const b=z+dx*.358;
             m.pole([a,.086,b+dx*.054],[a-side*.047,.347,b],.028,base,alloy,7);
             m.disc(a,.072,b+.043*dx,.046,.036,brass,alloy,8)
          }
          m.pole([a,.282,z+.348],[a,.92,z+.485],.019,base,alloy,6);
          m.primitive(seat,u+.456*side,.419,z-.083,1,1,1,soft,weave);
          m.pole([u+.456*side-.377,.445,z-.497],[u+.456*side+.377,.445,z-.497],.006,0xbab19e,weave,5)
       }
       m.panel(u,.278,z,1.829,.095,.923,shell,oak,.018);
       m.primitive(back,u,.727,z+.317,1,1,1,soft,weave,[.18,0,0]);
       // The reverse is visible when approaching from the photo rail.
       for(let j=0;j<6;j++){
          const v=z+.418+.014*j;
          m.panel(u,.445+j*.081,v,1.831,.059,.033,j===0?base:shell,j===0?alloy:ipe,0,[.168,0,0])
       }
       for(let s of [-1,1])m.panel(u+s*.905,.624,z+.457,.038,.594,.065,base,alloy,0,[.166,0,0]);
       m.primitive(i?pad:roll,u+(i?.483*i:.139),i?.711:.657,z+.067,1,1,1,i?accent:0xced6c3,weave,[.234,-.127*i,i*.114])
    }
    for(let s of [-1,1]){
       const u=x+2.823*s;
       for(let v of [-.37,.372])m.pole([u,.283,z+v],[u,.652,z+v],.023,base,alloy,7);
       m.panel(u,.659,z,.098,.048,.838,shell,oak,.019);
       m.panel(u,.623,z,.072,.036,.797,brass,alloy);
       m.panel(u,.288,z,.072,.086,.901,base,alloy)
    }
    for(let [u,v,w,d]of [[6.29,2.397,2.932,2.933],[-5.03,-5.044,3.834,2.212]]){
       m.panel(u,.123,v,w-.241,.153,d-.241,base,alloy);
       m.panel(u,.399,v,w,.493,d,0xcac7bc,limestone,.066);
       m.panel(u,.646,v,w-.159,.038,d-.158,0x544335,ipe);
       for(let s of [-1,1]){
          m.panel(u,.624,v+s*(d*.5-.044),w-.047,.089,.088,0xe4e2d6,limestone);
          m.panel(u+s*(w*.5-.045),.624,v,.088,.089,d-.175,0xe4e2d6,limestone);
          m.panel(u,.197,v+s*(d*.5-.008),w-.155,.024,.026,brass,alloy)
       }
    }
    // Drainage slots and a backlit reveal align the roof lift with its
    // existing doorway. Nothing crosses the passenger threshold.
    for(let t of [-1,1]){
       const u=5.3+1.38*t;
       m.panel(u,1.554,-5.915,.349,3.086,.093,base,alloy);
       for(let j of [-1,0,1])m.panel(u+j*.101,1.517,-5.849,.051,2.966,.063,shell,oak);
       m.panel(u,2.845,-5.813,.327,.033,.047,warm,R8.luminous)
    }
    m.panel(5.3,3.061,-5.862,3.186,.097,.171,base,alloy)
 }

 const names=['沙岸叠木','石板缓坡','侧翼瓦房','错落立边','朝阳屋面','空中庭院','攀藤游廊','压顶花台','层叠花廊',
    '悬庭','台阶双层亭','西向空中客厅','光伏花廊','云阶','双层机房','日光庭','金属横脊','海风阁','西帆天庭','东帆光脊'];
 const towers=[9,10,11,12,13,14,17],edgeTowns=['east','reef','seaside','resort','pier','sail','lodge'];
 const inland=[1,2,3,4,5,6,7,7,8,9,12,15,16,17],coast=[0,1,2,3,4,5,6,7,8,9,12,15,16,17],
       modern=[3,4,5,7,8,9,10,11,12,15,16,17],high=[9,10,11,13,14,17];
 function style(b){
    const q=b.town,key=q.key,k=b.code??b.variant;
    const choice=q.marine?[12,14,5,17,11,3,9,10,8,15,14,4,18,19,17,10,1,11,5,16][b.no-1]:
       b.peak&&b.n>=10?[13,14][q.index%2]:null;
    if(choice!=null)return choice;
    const a=b.n>15?high:b.n>9?towers:b.n<6&&edgeTowns.includes(key)?coast:q.dense||b.n>6?modern:inland;
    return a[floor(hash(b.index*351+37*k,b.variant*31+247)*a.length)]
 }
 const spec=b=>{
    const key=style(b);
    if(!kits.has(key))kits.set(key,assemble(key));
    return kits.get(key)
 };
 function build(b,far){
    const kit=spec(b),H=b.level[b.n],q=b.town,hand=b.hand||1;
    const {x,z,c,s}=b;
    const at=([u,h,v])=>[x+c*u*hand+s*v,H+h,z-s*u*hand+c*v];
    const key=q.style-1,palette=tones[(b.index+3*b.kind)%7===0?((key+1+(b.code||0)%5)%8):key];
    const tone=t=>t<0?palette[-t-1]:t;
    let shared=packs.get(q);
    if(!shared)packs.set(q,shared=packet());
    for(let [f,t,k,uv]of kit.body){
       shared.add(at(f[0]),at(f[1]),at(f[2]),at(f[3]),tone(t),k,uv,hand<0)
    }
    // Marine buildings omit the street-garden pass. Keep solid plinths
    // beneath the palms even between the room and canopy LOD thresholds.
    if(q.marine)for(const [u,v,w,d]of [[6.29,2.397,2.932,2.933],[-5.03,-5.044,3.834,2.212]]){
       const ring=rect(u,v,w-.047,d-.047,.616);
       for(let j=0;j<4;j++){
          const a=ring[j],b=ring[(j+1)%4];
          shared.add(at(up(a,-.543)),at(up(b,-.543)),at(b),at(a),shell,stone,
             [0,0,2,0,2,.54,0,.54],false)
       }
       shared.add(...ring.map(at),0x475543,lawn,[0,0,2,0,2,2,0,2],false)
    }
    for(let [f,t]of kit.far){
       const a=at(f[0]),e=at(f[1]),g=at(f[2]),v=at(f[3]);
       if(hand<0)far.face(a,v,g,e,tone(t));else far.face(a,e,g,v,tone(t))
    }
    for(let skin of kit.skins){
       const hold=Skins10.create(0,0,0,skin.depth);
       for(let [a,e,g,d]of skin.panels){
          hold(at(a),at(e),at(g),at(d));stats.facets++
       }
    }
    for(let [u,v,w,d,low,hi,kind,a] of kit.solids){
       const p=b.at(u,v);
       block(p.x,p.z,w,d,(b.a+hand*a)/rad,H+low,H+hi,kind)
    }
    stats.count++;stats.far+=kit.far.length;stats.blocks+=kit.solids.length;
    stats.plans[kit.id]=(stats.plans[kit.id]||0)+1;
    nursery(b,kit);b.crown10=kit.id
 }
 function finish(q){
    const batch=packs.get(q);
    if(!batch)return;
    batch.finish(q.near,false);
    packs.delete(q);stats.components++
 }
 function close(b,borrow){
    const kit=kits.get(b.crown10);if(!kit)return;
    const object=borrow('海风屋架 '+kit.id,g=>{
       const d=packet();
       const t=tones[0];
       for(let [f,m,k,uv]of kit.fine)d.add(...f,m<0?t[-m-1]:m,k,uv,false);
       d.finish(g,true)
    },b.x,b.level[b.n],b.z,b.a);
    object.scale.x=b.hand||1
 }
 return {build,finish,close,lounge,establish,stats,spec,names,material}
})();
