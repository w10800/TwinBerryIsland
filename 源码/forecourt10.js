// Twin Berry terminal curbs, public parking and ramp service areas.
// The deck of the Airport Express and the aircraft's swept paths are clear.
const Forecourt10=(()=>{
 'use strict';
 const {group,model,visibility,plain,brushed,oak,travertine:stone,shadedGlass:glass,hash,lerp:L}=R8;
 const saved=frame.clone(),root=group('双莓国际机场 · 站前与机务');setFrame();
 const H=1.704,X=2700,link={x:2840,y:H,z:176,width:48},both=[-1,1];
 const ice=0xeaf1ef,pearl=0xc7d7db,sky=0x7aa8c2,ocean=0x316f94,navy=0x133c5a,ink=0x172e3b,
      grey=0x788e99,rubber=0x243139,tint=0x315468,sand=0xc4ae89,amber=0xffc65d,red=0xd85238;
 const tar=R8.asphalt;
 const light=R8.phong('站前雨廊 · 灯槽',0xffffff,35,0xa8cbdb,{vertexColors:true,emissive:0xc6ecff});
 const groups=new Map(),roads=[],vehicles=[],stations=[],islands=[],apron=[],shade=[];
 const flora=landscapeGroup('航站区绿岛');
 const t0=architecture.solids.length;
 function cell(x,z,l=0){
   const span=l?116:282,a=Math.floor((x-2400)/span),b=Math.floor((z+225)/span),id=a*512+b*8+l;
   if(!groups.has(id)){
      const g=group(l===0?'空港 · 边线与剪影':l===1?'空港 · 保温板':'空港 · 近景设施',root);
      visibility(g,2400+(a+.5)*span,H+4,-225+(b+.5)*span,[1670,378,155][l]);
      groups.set(id,model(g,l===1))
   }
   return groups.get(id)
 }
 function rect(x,z,w,d,h,c,mat=plain,l=0){
   const m=cell(x,z,l);
   m.face([x-w/2,h,z-d/2],[x-w/2,h,z+d/2],[x+w/2,h,z+d/2],[x+w/2,h,z-d/2],c,mat)
 }
 function strip(m,a,b,w,h,c,mat=plain){
   const dx=b[0]-a[0],dz=b[1]-a[1],f=w*.5/hypot(dx,dz);
   if(!Number.isFinite(f))return;
   const u=dz*f,v=-dx*f;
   m.face([a[0]+u,h,a[1]+v],[b[0]+u,h,b[1]+v],[b[0]-u,h,b[1]-v],[a[0]-u,h,a[1]-v],c,mat)
 }
 function block(x,z,w,d,y,h,c,mat=brushed,k='wall',l=1){
   cell(x,z,l).panel(x,y+h/2,z,w,h,d,c,mat);bodyAt(x,z,w,d,y,y+h,k)
 }
 function glow(x,y,z,a=.656){Skyline9.lamp(x,y,z,a,.531,.836)}
 function shadow(x,z,w,d,y=H+.067,rot=0){
    shade.push(new T.Matrix4().makeRotationY(rot).scale(new V(w,1,d)).setPosition(x,y,z))
 }
 function plate(x,y,z,title,en,w,a=0){
    R8.plaque(cell(x,z,1).parent,x,y,z,title,en,w,a,{bg:'#183e5e',ink:'#fefff7',rim:'#98d4ed'})
 }
 function taxiway(pts,width,divided=false,surface=H+.035){
    const r=width*.5,transfer=abs(pts[0][0]-2366.319)<.008&&pts[0][1]===26.27;
    const angles=pts.map((p,i)=>{
      const a=pts[max(0,i-1)],b=pts[min(i+1,pts.length-1)];
      return Math.atan2(b[0]-a[0],b[1]-a[1])
    });
    const pos=(i,d,y=surface)=>[pts[i][0]+d*cos(angles[i]),y,pts[i][1]-d*sin(angles[i])];
    let run=0;
    for(let i=1;i<pts.length;i++){
      const p=pts[i-1],q=pts[i],a=angles[i-1],b=angles[i];
      const m=cell((p[0]+q[0])*.5,(p[1]+q[1])*.5),length=hypot(q[0]-p[0],q[1]-p[1]);
      const band=(l,t,y,c,mat=plain)=>m.face(pos(i-1,l,y),pos(i,l,y),pos(i,t,y),pos(i-1,t,y),c,mat);
      band(-r,r,surface,0x63747c,tar);
      for(let k of both){
         band(k*(r-.267),k*(r-.151),surface+.011,ice);
         if(divided||transfer)band(.069*k,.133*k,surface+.014,amber);
         if(abs(p[0]-2700)>14.04&&abs(q[0]-2700)>14.04){
            band((r+.018)*k,(r+.964)*k,surface-.008,pearl,stone)
         }
      }
      if(!transfer&&length>10)for(let j=1.43;j<length-3;j+=7.4){
         for(let side of divided?both:[0]){
           const point=t=>[L(p[0],q[0],t/length)+r*.497*side*cos(a),L(p[1],q[1],t/length)-r*.497*side*sin(a)];
           strip(cell(...point(j),1),point(j),point(j+3.04),.11,surface+.014,ice)
         }
      }
      run+=length
    }
    roads.push({points:pts,width})
 }
 const arc=(x,z,r,a,b,n=12)=>Array.from({length:n+1},(_,k)=>[x+r*cos(L(a,b,k/n)),z+r*sin(L(a,b,k/n))]);
 // The terminal forecourt is still 16 m wide. Flare only the 58 m
 // between the last parking access and the first 48 m surveyed section.
 // Share the interpolation knots with the collision provider.
 const throatSteps=32;
 function sectionAt(i){
   const z=118+58*i/throatSteps,k=R8.smooth(118,172,z);
   return {z,k,edge:L(8.964,24,k),curb:L(8,20.5,k),rise:L(-.008,.034,k),y:H+.035*(1-R8.smooth(151,176,z))}
 }
 const profile=Array.from({length:throatSteps+1},(_,i)=>sectionAt(i));
 function throat(){
   const m=cell(link.x,153);
   const lanes=[[2840,176],[2840,153],[2840,118],[2840,84.79]];
   taxiway(lanes.slice(2),16,true);
   roads[0].points=lanes;
   for(let i=0;i<throatSteps;i++){
     const a=profile[i],b=profile[i+1];
     for(const s of both){
       const p=(t,u,v=0)=>[link.x+s*u,t.y+v,t.z];
       const band=(A,B,C,D,col,mat=plain,walk=false)=>{
         const u=walk?a.rise:0,v=walk?b.rise:0;
         if(B-A<=.00001&&D-C<=.00001)return;
         m.face(p(a,A,u),p(b,C,v),p(b,D,v),p(a,B,u),col,mat)
       };
       const mark=0x556377;
       band(0,.069,0,.069,mark,tar);
       band(.069,.133,.069,.133,0xe0b159);
       let left=.133,right=.133;
       for(let j=0;j<5;j++){
         const line=j?1+3.25*(j+1):4+.25*a.k,next=j?line:4+.25*b.k;
         if(line+.106>a.curb-.38||i%4>1)continue;
         band(left,line,right,next,mark,tar);
         band(line,line+.106,next,next+.106,ice);
         left=line+.106;right=next+.106
       }
       band(left,a.curb-.296,right,b.curb-.296,mark,tar);
       band(a.curb-.296,a.curb-.148,b.curb-.296,b.curb-.148,ice);
       band(a.curb-.148,a.curb,b.curb-.148,b.curb,mark,tar);
       const u=a.curb+.216*a.k,v=b.curb+.216*b.k;
       band(a.curb,u,b.curb,v,0xf6ebcc,plain,true);
       band(u,u+1.145*a.k,v,v+1.145*b.k,0x3e827d,plain,true);
       band(u+1.145*a.k,a.edge,v+1.145*b.k,b.edge,0xd9cdb7,stone,true);
       m.face(p(a,a.curb),p(b,b.curb),p(b,b.curb,b.rise),p(a,a.curb,a.rise),0xb0b4b0,stone);
       m.face(p(a,a.edge,a.rise),p(b,b.edge,b.rise),p(b,b.edge,-.181),p(a,a.edge,-.181),0xafa89b,stone)
     }
   }
 }
 // One feeder feeds directly into P1's outer aisle. The other finishes
 // with a return nose beyond the last parking entrance. Keep the centre
 // paths in the same index order as the survey used by the coach.
 function lotEnds(){
   const z=102.18,curve=5.47,cx=2453-86.681+curve,cz=96.71,W=4.3655;
   const n=24,m=cell(cx,cz),f=cell(cx,cz,1);
   const west=roads[3],east=roads[2];
   const h=H+.027,low=H+.009;
   const P=(x,z,y=h)=>[x,y,z];
   // Merge the inner two parking lanes before the quarter-turn.
   for(let j=1;j<=9;j++){
      const s=(i,w)=>L(5.7225,W,R8.smooth(0,9,i))*w;
      const pt=(i,u,y=h)=>P(L(2392,cx,i/9),z+u,y);
      m.face(pt(j-1,-s(j-1,1)),pt(j,-s(j,1)),pt(j,s(j,1)),pt(j-1,s(j-1,1)),0x63747c,tar);
      for(let k of both){
         const x=s(j-1,k),v=s(j,k);
         f.face(pt(j-1,x-.26*k,h+.012),pt(j,v-.26*k,h+.012),pt(j,v-.148*k,h+.012),pt(j-1,x-.148*k,h+.012),ice);
         m.face(pt(j-1,x,h-.008),pt(j,v,h-.008),pt(j,v+.964*k,h-.008),pt(j-1,x+.964*k,h-.008),pearl,stone);
         f.face(pt(j-1,x,h+.017),pt(j,v,h+.017),pt(j,v+.225*k,h+.017),pt(j-1,x+.225*k,h+.017),pearl,stone);
         f.face(pt(j-1,.058*k,h+.014),pt(j,.058*k,h+.014),pt(j,.13*k,h+.014),pt(j-1,.13*k,h+.014),amber)
      }
   }
   for(let i=0;i<=n;i++){
      const pos=(j,d=0,t=0)=>{const a=PI*.5+PI*.5*j/n;return P(cx+(curve+d)*cos(a),cz+(curve+d)*sin(a),L(h,low,j/n)+t)};
      const [x,,v]=pos(i);west.points.push([x,v]);
      if(!i)continue;
      const band=(r,l,t,c,material=plain,obj=f)=>obj.face(pos(i-1,r,t),pos(i,r,t),pos(i,l,t),pos(i-1,l,t),c,material);
      band(-W,W,0,0x63747c,tar,m);
      for(let k of both){
         band(k*(W-.269),k*(W-.151),.012,ice);
         band(k*W,k*(W+.964),-.008,pearl,stone,m);
         band(k*W,k*(W+.226),.027,pearl,stone);
         band(k*.054,k*.123,.014,amber)
      }
   }
   const A=3172,r=6.27,cy=H+.029,outer=r+.913;
   const sheet=cell(A,z),d=cell(A,z,1);
   east.points.pop();east.points.push([3163,z],[3168,z+3.491],[A,z+3.491]);
   for(let i=1;i<=36;i++){
      const p=(j,r,h)=>P(A+r*sin(PI*j/36),z+r*cos(PI*j/36),cy+h);
      const band=(a,b,h,c,material=plain,kit=d)=>kit.face(p(i-1,a,h),p(i,a,h),p(i,b,h),p(i-1,b,h),c,material);
      const here=p(i,3.491,0);east.points.push([here[0],here[2]]);
      band(.82,r,0,0x63747c,tar,sheet);
      band(r,outer,-.006,pearl,stone,sheet);
      band(r,r+.208,.062,ice,stone);
      band(r-.265,r-.145,.011,ice);
      band(.989,1.087,.012,amber);
      const a=p(i-1,r,.061),b=p(i,r,.061);
      d.face(a,b,p(i,r,-.096),p(i-1,r,-.096),grey,stone);
      const u=p(i-1,outer,-.006),v=p(i,outer,-.006);
      sheet.face(u,v,p(i,outer,-.192),p(i-1,outer,-.192),grey,stone)
   }
   sheet.disc(A,cy+.004,z,.824,.137,pearl,stone,32);
   d.disc(A,cy+.086,z,.572,.039,0x516b70,brushed,24);
   d.disc(A,cy+.119,z,.295,.041,amber,brushed,18);
   bodyAt(A,z,1.327,1.327,H-.061,cy+.121,'slab');
   // Blunt arrows follow the seaward return and the ramp to P1.
   function arrow(x,v,y,a){
      const u=(t,w)=>[x+cos(a)*t-sin(a)*w,v+sin(a)*t+cos(a)*w],p=cell(x,v,1);
      strip(p,u(-.975,0),u(.657,0),.161,y,ice);
      for(let k of both)strip(p,u(.902,0),u(.102,k*.419),.153,y,ice)
   }
   arrow(A+3.672,z,cy+.019,-PI*.5);
   arrow(A-5.822,z-1.571,cy+.019,PI);arrow(A-5.822,z+1.551,cy+.019,0);
   arrow(cx+6.932,z-2.44,h+.021,PI);arrow(cx+6.932,z+2.419,h+.021,0)
 }

 function surface(x,z){
   if(x<2258||x>3238||z< -216||z>176.154)return null;
   if(z<17.4)return x>2949&&x<3235&&z> -211&&z< -42?H:null;
   if(z>=118&&z<=176){
      const f=(z-118)*throatSteps/58,i=min(throatSteps-1,Math.floor(f)),a=profile[i],b=profile[i+1];
      const u=abs(x-link.x),v=f-i;
      if(u<=L(a.edge,b.edge,v))return L(a.y,b.y,v)+(u>L(a.curb,b.curb,v)?L(a.rise,b.rise,v):0);
      return null
   }
   if(x>=2832&&x<=2848&&z>=62&&z<118)return H;
   if(z>=93.93&&z<=96.71){
      const gap=min(abs(x-2453),abs(x-3026));
      if(gap<=4.366||abs(gap-86.681)<=4.366)return H+.009
   }
   if(x<2372&&z>=96.71){
      const d=hypot(x-2371.789,z-96.71);
      if(d>=.882&&d<10.061)return H+.009+.018*Math.atan2(z-96.71,max(0,2371.789-x))*2/PI
   }
   if(x>=3172&&hypot(x-3172,z-102.18)<7.19)return H+.029;
   if((x>2359&&x<2547||x>2932&&x<3120)&&z>=23&&z<=94)return H;
   if((x>=2724&&x<=2832&&z>95&&z<111)||(x>=2848&&x<3173&&z>95&&z<109))return H;
   if(x>=2372&&x<2547&&z>96&&z<109)return H;
   if(x>2541&&x<2579&&z>60&&z<108)return H;
   if(x>=2571&&x<=2822&&(abs(z-42.43)<4.92||abs(z-65.55)<4.92))return H;
   if(x>2565&&x<2584&&abs(hypot(x-2583,z-53.99)-11.56)<4.88)return H;
   if(x>2815.9&&x<2849&&z>=37&&z<86)return H;
   return null
 }
 game.surface(surface);
 function lanes(){
   const west=arc(2583,53.99,11.56,-PI*.5,-PI*1.5);
   const inbound=arc(2820.8,65.63,23.2,0,-PI*.5);
   const outbound=arc(2815.9,85.65,20.1,-PI*.5,0);
   throat();
   taxiway([[2844,84.81],[2844,72.78],...inbound,[2810,42.43],[2711.4,42.43],[2688.6,42.43],[2592,42.43],
      ...west,[2591.91,65.55],[2688.6,65.55],[2711.4,65.55],[2808,65.55],...outbound],7.785);
   // Short feeder loops to the parking aisles stay north of the elevated railway.
   taxiway([[2847.993,102.18],[2921,102.18],[3017,102.18],[3172,102.18]],12.54,true,H+.029);
   taxiway([[2576.17,62.57],[2568.73,72.131],[2558.76,89.87],[2554.97,96.261],[2547.314,101.61],[2541.134,102.18],[2392,102.18]],11.445,true,H+.027);
   lotEnds();
   for(let x of [2583,2700,2818])for(let z of [42.43,65.55]){
     if(x!==2700&&z>60)continue;
     for(let j=-4;j<=4;j++)rect(x,z+.762*j,x===2700?13.713:4.441,.403,H+.066,ice,plain,1)
   }
   for(let k of both){
     for(let z of [42.43,65.55]){
       const x=2700+k*9.353;
       rect(x,z,.176,6.616,H+.052,ice,plain,1)
     }
     for(let i=0;i<7;i++){
        const x=X+k*(18.448+i*10.68);
        rect(x,38.634,9.021,.107,H+.072,amber,plain,1);
        rect(x,61.773,9.279,.142,H+.068,amber,plain,1)
     }
   }
 }

 // Four rolling-stock templates share wheel, roof and cabin geometry.
 // Only the low-poly silhouettes remain at distance. Local +Z is forward.
 const paints=R8.phong('机场车漆',0xffffff,78,0x829ca6,{vertexColors:true});
 const types=new Map(),buckets=new Map();
 function fleetTemplate(kind,near){
   const tag=kind+(near?1:0);
   if(types.has(tag))return types.get(tag);
   const g=new T.Group(),m=model(g,false),p=m.panel;
   const bus=kind==='bus',taxi=kind==='taxi',tug=kind==='tug',wagon=kind==='cart';
   const body=taxi?0xffc65c:tug?0xe89732:ice;
   const track=bus?1.117:tug?.661:wagon?.634:.853;
   const axle=bus?3.517:tug?.782:wagon?.843:1.369,radius=bus?.449:tug?.299:wagon?.213:.319;
   for(let i of both)for(let j of both){
     const x=track*i,z=axle*j;
     m.pole([x-.144,radius,z],[x+.144,radius,z],radius,rubber,plain,near?12:6);
     if(near){
       m.pole([x+.137*i,radius,z],[x+.16*i,radius,z],radius*.59,grey,brushed,9);
       m.pole([x+.158*i,radius,z],[x+.169*i,radius,z],radius*.272,ink,plain,8)
     }
   }
   if(bus){
     p(0,1.061,0,2.363,1.272,10.852,body,paints);
     p(0,2.303,0,2.341,1.309,10.744,tint,plain);
     p(0,2.994,0,2.413,.221,10.838,ice,brushed);
     p(0,3.211,-.764,1.77,.263,5.732,pearl,paints);
     for(let i of both){
       p(i*1.187,.872,0,.062,.733,10.847,ocean,paints);
       p(i*1.188,1.466,0,.051,.076,10.808,sky,paints);
       if(near){
          for(let j=-4;j<=4;j++)p(1.196*i,2.302,j*1.112,.061,1.273,.068,ink,plain);
          for(let z of [-1.538,3.983]){
            p(i*1.206,1.555,z,.054,2.248,1.264,ink,plain);
            for(let j of both)p(i*1.24,1.733,z+.316*j,.034,1.682,.524,tint,plain)
          }
          p(i*1.25,2.225,5.273,.221,.622,.179,ink,plain);
          p(i*1.217,2.593,.552,.048,.079,8.812,sky,brushed)
       }
     }
     for(let k of both){
       p(0,1.257,5.439*k,2.162,.73,.086,navy,paints);
       p(0,2.721,5.419*k,1.748,.371,.097,ink,plain);
       if(near)for(let j=-4;j<=4;j++)p(j*.15,2.727,5.474*k,.097,.116,.019,amber,light);
       for(let i of both)p(i*.844,.751,5.449*k,.396,.144,.056,k>0?ice:red,k>0?light:plain)
     }
   }else if(tug){
     p(0,.591,0,1.532,.658,2.344,body,paints);
     p(0,.911,-.813,1.449,.311,.72,rubber,plain);
     p(0,.95,.921,1.49,.457,.436,ice,paints);
     p(0,1.937,.145,1.587,.116,1.581,ice,paints);
     for(let i of both)for(let j of both)p(i*.69,1.421,.142+j*.634,.061,.98,.072,navy,plain);
     p(0,1.497,.785,1.323,.689,.042,tint,plain,0,[-.109,0,0]);
     p(0,1.106,-.246,.942,.591,.133,ink,plain);
     p(.47,2.118,-.39,.196,.211,.195,amber,light);
     for(let k of both)p(k*.516,.737,1.212,.268,.156,.046,ice,light)
   }else if(wagon){
     p(0,.381,0,1.487,.209,2.398,grey,brushed);
     for(let k of both){
       p(0,.724,1.157*k,1.417,.616,.083,ocean,paints);
       p(k*.707,.679,0,.042,.071,2.336,grey,brushed)
     }
     for(let i=0;i<6;i++){
       const u=i%2?.356:-.356,v=(Math.floor(i/2)-1)*.707;
       p(u,.851,v,.611,.674,.631,[ocean,red,sand,sky,ink,amber][i],plain);
       if(near){
         p(u,1.208,v,.231,.091,.066,rubber,plain);
         p(u,.839,v,.622,.061,.641,pearl,plain)
       }
     }
     p(0,.393,1.381,.069,.083,.446,ink,brushed)
   }else{
     const bands=[[.291,.809,-2.217,2.194],[.459,.952,-2.266,2.277],[.879,.961,-2.177,2.108],
        [.997,.918,-2.073,1.643],[1.036,.911,-1.883,1.384],[1.482,.743,-1.124,.778],[1.556,.666,-.943,.446]];
     const row=([h,w,a,b])=>{
       const d=w*.229;
       return [[-w+d,h,a],[w-d,h,a],[w,h,a+.189],[w,h,b-.173],[w-d,h,b],[-w+d,h,b],[-w,h,b-.173],[-w,h,a+.189]]
     };
     for(let j=1;j<bands.length;j++){
       const a=row(bands[j-1]),b=row(bands[j]);
       for(let k=0;k<8;k++){
         const i=(k+1)%8,window=j===5;
         m.face(a[k],a[i],b[i],b[k],window?tint:j===1?ink:body,window||j===1?plain:paints)
       }
     }
     p(0,1.543,-.245,1.356,.041,1.393,body,paints);
     for(let i of both){
        p(0,.514,i*2.257,1.303,.174,.057,ink,plain);
        p(.41*i,.692,2.245,.366,.107,.043,ice,light);
        p(.604*i,.746,-2.234,.332,.14,.057,red,plain);
        if(near){
           m.pole([.896*i,.983,-.31],[.724*i,1.496,-.294],.041,ink,plain,6);
           p(i*1.007,.986,1.032,.161,.121,.206,body,paints);
           p(i*.941,.933,-.116,.051,.061,2.584,ink,plain);
           for(let k of both)p(i*.976,.866,-.371+k*.654,.028,.051,.193,pearl,brushed);
           p(0,.604,i*2.294,.421,.121,.037,sky,paints)
        }
     }
     if(taxi){
        p(0,1.691,-.037,.671,.226,.321,navy,plain);
        p(0,1.696,-.031,.549,.141,.33,ice,light);
        for(let k of both){
          p(.969*k,.699,-.172,.029,.159,3.56,navy,plain);
          if(near)for(let j=-6;j<=6;j++)p(.983*k,.714,j*.223,.014,.096,.103,pearl,plain)
        }
     }
   }
   m.end();types.set(tag,g.children);return g.children
 }
 function vehicle(kind,x,z,yaw=0,index=0){
   const [w,d,h]=kind==='bus'?[2.476,10.956,3.364]:kind==='tug'?[1.544,2.453,2.207]:kind==='cart'?[1.48,2.544,1.27]:[1.89,4.52,kind==='taxi'?1.839:1.57];
   const paint=kind==='car'?[0xc0e4f1,0x539aba,0xc4cccf,0x596674,0x748993,0xebcbac,0xd16a4d,0xf9fbfb][index%8]:0xffffff;
   const pose=new T.Matrix4().makeRotationY(yaw).setPosition(x,H+.029,z);
   vehicles.push({kind,x,z,w,d,yaw});
   bodyAt(x,z,w,d,H-.023,H+h,kind==='bus'?'shuttle':'vehicle',yaw/rad);
   shadow(x,z,w*1.65,d*1.39,H+.087,yaw);
   const block=kind+'-'+Math.floor((x-2100)/213);
   let list=buckets.get(block);if(!list)buckets.set(block,list={kind,items:[]});
   list.items.push({pose,paint})
 }
 function finalizeFleet(){
   const totals={};
   for(const {kind,items} of buckets.values()){
     for(let near of [false,true]){
       const parts=fleetTemplate(kind,near),container=group(near?'前景 · '+kind:'停靠 · '+kind,root);
       const mean=new V(),tmp=new V();
       for(let q of items)mean.add(tmp.setFromMatrixPosition(q.pose));
       mean.divideScalar(items.length);
       const range=near?194:713;
       visibility(container,mean.x,H+1,mean.z,range,near?0:194);
       for(let part of parts){
          const o=new T.InstancedMesh(part.geometry,part.material,items.length);
          o.name=container.name;o.receiveShadow=true;
          for(let i=0;i<items.length;i++){
            const v=items[i];o.setMatrixAt(i,v.pose);
            if(kind==='car'&&part.material===paints)o.setColorAt(i,new T.Color(v.paint))
          }
          o.computeBoundingSphere();container.add(o)
       }
     }
     totals[kind]=(totals[kind]||0)+items.length
   }
   buckets.clear();types.clear();return totals
 }

 function tree(x,z,h=7.82,y=1.622){
   const v=hash(Math.round(x*6),Math.round(z*9)),width=h*(.287+v*.073);
   Canopy10.plant(flora.add,Canopy10.frame,x,y-.109,z,h,width,.959,v*TAU,
     color(v>.5?0xb1cda6:0xdcdfae,.913),color(0xd7ccb2,.87),Math.floor(v*4)%4,28,98,556);
   bodyAt(x,z,h*.055,h*.055,y-.094,y+h*.711,'trunk');
   canopyAt(x,z,width*1.18,y+h*.42,y+h*1.178);
   shadow(x,z,width*2.156,width*1.964,y+.041)
 }
 function garden(x,z,w,d,n=2){
   const h=H+.352;
   block(x,z,w,d,H-.169,.54,pearl,stone,'planter',0);
   rect(x,z,w-.281,d-.297,h+.051,0x648253,plain);
   islands.push({x,z,w,d});
   for(let j=0;j<n;j++){
      const u=(j+.5)/n-.5;
      const a=x+(w>d?w*.881*u:0),b=z+(d>w?d*.874*u:0);
      tree(a,b,6.074+3.821*hash(j,Math.round(x)),h+.042);
      for(let i=0;i<4;i++){
         const m=new T.Matrix4().makeRotationY(i*.682).scale(new V(1.249,.786,1.084));
         m.setPosition(a+1.251*cos(i*1.563),h+.019,b+1.16*sin(i*1.563));
         flora.add(archipelagoPlants.shrubs[(i+j)%6],archipelagoPlants.shrub,m,0xe8edcd,0,78,false)
      }
   }
   if(!n)for(let i=0;i<18;i++){
      const u=x+w*((i+.5)/18-.5);
      const a=new T.Matrix4().makeRotationY(1.812*i).scale(new V(1.786,1.153,1.442));
      a.setPosition(u,h+.016,z);flora.add(archipelagoPlants.shrubs[i%6],archipelagoPlants.shrub,a,0xe5efc9,0,103,false)
   }
   for(let s of both)rect(x,z+d*.5*s,w-.127,.067,h+.068,sky,light,1)
 }
 function lamp(x,z,y=6.1,s=1){
   const m=cell(x,z,1);
   m.disc(x,H+y*.5,z,.087,y,ink,brushed,7);
   m.pole([x,H+y-.612,z],[x+s*1.941,H+y+.314,z],.057,grey,brushed,6);
   m.panel(x+s*1.841,H+y+.333,z,.931,.116,.293,grey,brushed);
   m.panel(x+s*1.844,H+y+.259,z,.779,.041,.283,ice,light);
   bodyAt(x,z,.179,.179,H-.181,H+y+.493,'post');glow(x+s*1.846,H+y+.195,z)
 }
 function portico(){
   const m=cell(X,28),n=cell(X,28,1);
   const edge=(t,s,h=0)=>{
      const x=(2*t-1)*119.63;
      const lift=.716*cos(x*.0631)+2.326*Math.exp(-(x*x)/752);
      return [X+x,8.629+lift+h+(s>0?.647:0),25.197+s*(6.414+.642*cos(x*.084))]
   };
   for(let i=0;i<72;i++){
      const a=i/72,b=(i+1)/72;
      m.face(edge(a,-1),edge(a,1),edge(b,1),edge(b,-1),i%7===2?sky:ice,brushed);
      m.face(edge(a,-1,-.317),edge(b,-1,-.317),edge(b,1,-.317),edge(a,1,-.317),i%4?pearl:sky,plain);
      for(let s of both){
        m.face(edge(a,s),edge(b,s),edge(b,s,-.336),edge(a,s,-.336),navy,brushed);
        n.pole(edge(a,s,-.368),edge(b,s,-.368),.051,ice,light,5)
      }
      n.pole(edge(a,-1,-.413),edge(a,1,-.413),.096,ocean,brushed,5);
      if(i%6===0)glow(...edge(a,1,-.377));
      const u=edge(a,-1),v=edge(b,1);
      bodyAt((u[0]+v[0])/2,25.197,v[0]-u[0]+.031,14.023,u[1]-.628,v[1]+.234,'roof')
   }
   for(let k of both){
      for(let i=0;i<=6;i++){
        const x=X+k*(15.289+i*16.36),t=((x-X)/119.63+1)*.5;
        const h=edge(t,1,-.398)[1];
        m.disc(x,(h+H-.71)/2,26.697,.161,h-H-.71,ice,brushed,8);
        bodyAt(x,26.697,.351,.351,H,h,'column');
        for(let j of both)m.pole([x,h-2.061,26.697],edge(t+.011*j,j,-.384),.134,sky,brushed,6)
      }
      for(let j=0;j<3;j++){
         const x=X+k*(33+j*36.427);
         for(let s of both)n.pole([x+s*2.351,6.218,28.84],[x+s*2.351,7.774,28.84],.024,navy,brushed,5);
         n.panel(x,5.546,28.84,7.227,1.842,.151,navy,brushed);
         plate(x,5.551,28.934,j===1?'出 发　 ↑':k<0?'出租车候客区':'市区摆渡车',
           j===1?'DEPARTURES':k<0?'TAXI   /   PICK UP':'SHUTTLE   /   ARRIVALS',6.924)
      }
   }
   // The glazed centre aisle is open on all four sides. The only columns
   // lie beyond the station's pedestrian strip and away from the kerbs.
   for(let i=0;i<12;i++){
      const u=30.312+i*3.637,v=u+3.638,d=.243*sin(i*.52),y=7.327+d;
      m.panel(X,y,(u+v)*.5,16.631,.163,3.701,i%4?0xc7e1eb:pearl,i%4?glass:brushed);
      m.panel(X,y-.132,u,16.742,.164,.211,ice,brushed);
      for(let s of both){
         m.panel(X+s*8.217,y-.111,(u+v)*.5,.207,.436,3.709,ocean,brushed);
         n.panel(X+s*7.921,y-.243,(u+v)*.5,.117,.072,3.736,ice,light);
         if(i%2===1)glow(X+s*7.884,y-.271,u)
      }
   }
   bodyAt(X,52.11,16.63,43.668,6.684,7.746,'roof');
   for(let z of [32.1,49.28,55.119,72.633])for(let k of both){
      const x=X+7.824*k;
      m.disc(x,4.39,z,.128,5.488,ice,brushed,8);
      n.pole([x,5.483,z],[x-k*1.93,7.064,z],.079,sky,brushed);
      bodyAt(x,z,.274,.274,H,7.294,'column')
   }
   for(let k of both){
     for(let z of [22.117,51.24,72.677]){
       const x=X+k*6.941;
       n.panel(x,1.789,z,.123,.059,z>68?4.076:8.443,ice,light)
     }
   }
 }
 function wayfinding(x,z,coach){
   const title=coach?'接驳候车区':'出租车候车区',en=coach?'SHUTTLE   /   B':'TAXI   /   A';
   block(x,z,2.192,.297,H,3.127,navy,brushed,'sign');
   plate(x,4.232,z+.157,title,en,2.067);
   plate(x,3.417,z+.157,'↑　航站楼','TERMINAL',1.924);
   plate(x,2.811,z+.157,'↓　机场快线','EXPRESS',1.912);
   plate(x,4.234,z-.159,title,en,2.061,PI);
   plate(x,3.48,z-.159,'↑　机场快线','EXPRESS',1.913,PI);
   const q=R8.action(x,H,z+1.536,2.071,title+' · 查看换乘指引',()=>Trips.pick(title,'选择要前往的位置，沿指引步行。',[
     ['航站楼','大堂与航班信息',()=>navigateTo('airportHall'),true],
     ['机场快线','乘车前往晴川东街',()=>navigateTo('airportRailHall')],
     ['1 号登机口','TB 108 全景航班',()=>navigateTo('airportGate')]
   ]),()=>abs(P.y-H)<.46,.552);
   stations.push(q)
 }
 function terminal(){
   portico();lanes();
   for(let x of [2596,2602.1,2608.43,2614.76,2620.79,2647.11,2653.52,2659.94,2666.21,2672.535,2678.864])vehicle('taxi',x,39.88,-PI*.5);
   for(let x of [2723,2740.8,2787.84,2804.91])vehicle('bus',x,39.863,-PI*.5);
   for(let x of [2608,2634,2662,2740,2774,2802])vehicle('bus',x,62.843,PI*.5);
   for(let k of both){
     const a=X+18.84*k;
     wayfinding(a,51.174,k>0);
     garden(X+k*105.647,51.324,20.467,6.479,2);
     for(let j=0;j<=4;j++)lamp(X+k*(29.7+j*17.344),73.58,5.873,-k);
     const sp=X+103.373*k;
     block(sp,58.917,23.811,4.833,5.613,.282,ice,brushed,'roof',0);
     const m=cell(sp,59);
     for(let j of both){
        block(sp+j*10.22,57.42,.169,.258,H,4.034,ocean,brushed,'post');
        m.panel(sp+j*10.216,4.161,57.415,2.357,.084,.221,sky,brushed)
     }
     m.panel(sp,5.661,61.379,23.829,.364,.088,ocean,brushed);
     m.panel(sp,5.527,61.431,23.78,.05,.057,ice,light);
     for(let j of [-1,0,1]){
       const u=sp+6.148*j;
       block(u,57.881,4.162,.681,H,.456,0x997858,oak,'seat',1);
       m.panel(u,H+.717,57.596,4.213,.577,.099,navy,brushed)
     }
     for(let x of [sp-3.623,sp+3.623])glow(x,5.485,60.424)
   }
   for(let i=0;i<6;i++){
     const x=2620.37+i*11.473;
     if(abs(x-2700)<20)continue;
     garden(x,85.44,8.717,5.631,1)
   }
   garden(2770,92.464,74.34,6.343,6);
   garden(2770,114.254,74.34,6.343,6);
   for(let j=0;j<9;j++){
     const x=2735.5+8.31*j;
     vehicle('taxi',x,105.37,PI*.5);
     rect(x,108.019,5.622,.094,H+.052,amber,plain,1)
   }
   rect(2776,103.39,102.613,14.678,H+.004,0x747d84,tar);
   for(let x=2730;x<2823;x+=6.2)rect(x,101.517,2.974,.103,H+.029,ice,plain,1);
   taxiway([[2825,103.401],[2832.12,103.401]],14.544,false,H+.014)
 }

 function parking(cx,east){
   const left=cx-92,end=cx+92;
   rect(cx,58.52,187.18,70.22,H+.003,0x737f85,tar);
   for(let x of [left+5.319,cx,end-5.319]){
      taxiway([[x,26.27],[x,96.71]],8.731,false,H+.009);
      for(let k of both){
        if(abs(x-cx)<5)continue;
        lamp(x+k*5.418,90.762,6.832,-k)
      }
   }
   for(let k of both){
      const u=cx+43.379*k;
      for(let z of [27.086,58.466,89.37])garden(u,z,70.236,4.217,z===58.466?0:6);
      for(let i=0;i<4;i++){
        const z=[34.436,51.183,65.31,81.936][i],f=i%2?1:-1;
        const outer=z+f*2.688;
        rect(u,outer,70.645,.134,H+.019,ice,plain,1);
        for(let j=0;j<=22;j++){
           const x=u+(j-11)*3.196;
           rect(x,z,.096,5.694,H+.022,ice,plain,1);
           if(j===22||j===10||j===11)continue;
           const dice=hash(j*7+i*137,k*217+(east?54:83));
           if(dice>.382)continue;
           vehicle('car',x+1.599,z+(dice-.19)*.431,(f>0?PI:0)+(dice-.2)*.13,(j+i*3+(east?3:0))%8)
        }
      }
      for(let x of [u-19.38,u+25.72])lamp(x,58.419,6.779,1);
      const m=cell(u,60);
      m.panel(u,6.294,58.48,65.837,.274,19.586,ice,brushed);
      bodyAt(u,58.48,65.847,19.597,6.136,6.472,'roof');
      for(let j of both){
        m.panel(u,6.276,58.48+j*9.831,65.842,.324,.098,ocean,brushed);
        m.panel(u,6.117,58.48+j*8.446,65.621,.051,.116,ice,light);
        for(let i=0;i<18;i++){
           const v=u+(i-8.5)*3.581;
           rect(v,58.48+j*4.694,3.487,9.118,6.444,0x274c63,brushed)
        }
        glow(u,6.091,58.48+8.449*j)
      }
      for(let j of [-1,0,1]){
        const x=u+j*24;
        m.panel(x,4.017,58.576,.239,4.611,.238,ocean,brushed);
        bodyAt(x,58.576,.24,.24,H,6.348,'post')
      }
   }
   const x=cx+(east?-5.331:5.331);
   block(x,90.379,.239,.257,H,4.097,navy,brushed,'post');
   block(x,90.38,4.211,.212,4.817,1.009,ocean,brushed,'sign');
   plate(x,5.317,90.506,east?'东区　P2':'西区　P1','P A R K I N G',3.88)
 }
 function hangar(x,z,w,d,id){
    const m=cell(x,z),b=cell(x,z,1),half=w/2,front=z-d*.5,h=H+13.287;
    rect(x,z,w,d,H+.026,0x8e9f9e,stone);
    block(x,z+d*.5,w,.333,H,13.29,pearl,brushed,'wall',0);
    for(let side of both){
       block(x+side*half,z,.362,d,H,13.326,pearl,brushed,'wall',0);
       block(x+side*(half+13.461)*.5,front,half-13.461,.284,H,12.821,sky,brushed,'wall',0);
       for(let j=0;j<6;j++){
          const q=x+side*(14.11+j*(half-13.81)/6);
          b.panel(q,H+5.863,front-.169,.114,11.804,.138,navy,brushed)
       }
       for(let j=0;j<6;j++){
          const v=front+4+j*(d-8)/5;
          b.panel(x+side*(half-.51),H+5.962,v,.515,11.871,.256,grey,brushed);
          b.panel(x+side*(half-.326),11.37,v,.819,2.373,6.936,navy,brushed)
       }
       block(x+side*(half-4.15),z,5.43,d*.687,H,2.16,grey,brushed,'cargo');
       for(let j=0;j<5;j++)b.panel(x+side*(half-4.136),H+2.536,z-11.13+j*5.668,4.47,.746,5.461,j%2?sky:sand,brushed);
       vehicle('tug',x+side*7.432,z-4.16,PI);
       vehicle('cart',x+side*7.432,z+.012,PI)
    }
    block(x,front,w,.631,H+11.631,1.739,navy,brushed,'beam',0);
    const a=(j,k)=>[x+(j/16-.5)*(w+2.826),h+4.82*sin(j*PI/16),z+k*(d/2+1.368)];
    for(let j=0;j<16;j++){
       const p=a(j,-1),q=a(j+1,-1);
       m.face(p,a(j,1),a(j+1,1),q,j%2?ice:pearl,brushed);
       for(let k of both){
          const c=a(j,k),e=a(j+1,k);
          m.face(c,e,[e[0],h,e[2]],[c[0],h,c[2]],ocean,brushed)
       }
       bodyAt((p[0]+q[0])/2,z,q[0]-p[0]+.052,d+2.781,min(p[1],q[1])-.267,max(p[1],q[1])+.113,'roof');
       if(j%3===0)b.pole(a(j,-1),a(j,1),.128,grey,brushed,6)
    }
    for(let t of [-1,0,1]){
       const q=x+t*11.4;
       b.panel(q,H+11.72,front-1.358,9.991,.113,.293,ice,light);glow(q,H+11.624,front-1.49)
    }
    plate(x,h+1.74,front-1.417,'机 务　'+id,'M A I N T E N A N C E',11.444,PI);
    apron.push([x,front,w,d])
 }
 function service(){
   rect(3091.937,-126.662,285.867,168.813,H+.011,0xa7b1b1,stone);
   rect(2961.122,-129.667,17.07,157.029,H+.019,grey,tar);
   for(let x of [3001.141,3092.51,3183.127]){
     // The painted apron stops well before the active taxi strip.
     rect(x,-194.922,.204,25.49,H+.034,amber);
     for(let k of both)rect(x+17.918*k,-194.922,.166,25.49,H+.034,ice)
   }
   hangar(3001.141,-155.886,67.413,52.4,'01');
   hangar(3092.51,-155.886,72.113,52.4,'02');
   hangar(3183.127,-155.886,65.67,52.4,'03');
   function train(x,z,f,n=3){
      const a=f*PI*.5;
      vehicle('tug',x,z,a);
      for(let j=0;j<n;j++){
         const u=x-f*(j+1)*2.872;
         vehicle('cart',u,z,a);
         cell(u,z,2).panel(u+f*1.387,H+.391,z,.641,.09,.088,navy,brushed)
      }
   }
   train(2667.768,-164.375,-1);train(2732.928,-176.11,1);
   train(2589.51,-143.62,-1);train(2830.734,-163.49,1);
   train(2886.326,-190.22,-1);
   for(let s of both){
     for(let j=0;j<3;j++){
       vehicle('bus',X+s*(112.241+j*15.376),-195.117,s*PI*.5);
       vehicle('bus',X+s*(112.241+j*15.376),-201.391,-s*PI*.5)
     }
     for(let i=0;i<4;i++){
       const x=X+s*(24.622+i*3.142),z=-184.431;
       const m=cell(x,z,2);
       m.panel(x,H+.043,z,.439,.079,.439,rubber,plain);
       m.disc(x,H+.162,z,.124,.26,red,plain,7);
       m.disc(x,H+.337,z,.092,.084,ice,plain,7);
       m.disc(x,H+.432,z,.07,.124,red,plain,7);
       bodyAt(x,z,.324,.323,H,H+.52,'cone')
     }
   }
   const who=[
    ['阿禾 · 行李员',2669.44,-161.112,'行李寄存和提取在一层。向南穿过候机厅就能到达。','airportHall'],
    ['知远 · 机坪引导员',2729.762,-171.518,'TB 108 从 1 号门出发。沿机坪的白色斑马线就能到登机点。','airportGate']
   ];
   for(let [name,x,z,text,place] of who){
      npc('ranger',name,x,z,0,.31,[[text,place]]);
      const staff=people.at(-1);staff.ground=diskShadow();staff.act.range=2.977
   }
 }
 terminal();parking(2453,false);parking(3026,true);service();
 for(let z of [22.79,111.84])for(let j=0;j<54;j++){
   const x=2223+j*20.1;
   if(x>2534&&x<2929||z<27&&(x>2344&&x<2565||x>2916&&x<3148))continue;
   if(z>100&&x>2442&&x<2552)continue;
   if(Express10.piers.some(p=>hypot(p[0]-x,p[1]-z)<13))continue;
   tree(x,z,6.78+4.582*hash(j,z|0),groundY(x,z))
 }
 for(const m of groups.values())m.end();
 groups.clear();flora.finish();
 const totals=finalizeFleet();
 const patchGeo=new T.PlaneGeometry(1,1).rotateX(-PI*.5),patchMat=new T.MeshBasicMaterial({map:shadowMat.map,transparent:true,depthWrite:false,opacity:.68});
 const patches=new T.InstancedMesh(patchGeo,patchMat,shade.length);
 shade.forEach((p,i)=>patches.setMatrixAt(i,p));patches.computeBoundingSphere();root.add(patches);
 detailCallbacks.push(camera=>{
    const p=camera.position;
    root.visible=p.x>955&&p.x<4400&&p.z> -1450&&p.z<1450||p.y>1161;
    light.emissiveIntensity=.19+nightMix.value*1.282;
    patches.visible=p.x>2172&&p.x<3470&&p.z> -410&&p.z<419
 });
 frame.copy(saved);
 return {root,link,roads,vehicles,stations,islands,apron,totals,firstSolid:t0,solidEnd:architecture.solids.length}
})();
