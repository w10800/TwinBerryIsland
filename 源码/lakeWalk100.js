// Outer lakes. Survey coordinates are local metres along (+u) and out
// from (+v) the shore. The same samples drive treads, supports and access.
const LakeWalk100=(()=>{
 'use strict';
 const {group,model,lerp:L,smooth:S,hash,plain,brushed:metal,ipe,oak,travertine:stone,wool,luminous:lit}=R8;
 const root=group('湖岸 · 星径与松涛'),sites=[],both=[-1,1];
 const cream=0xeae4ce,brass=0xb89258,blue=0x253f55,bronze=0x726047,graphite=0x213946,
       wood=0xaa794c,ash=0x735039,rock=0x8e9687,moss=0x648060,jade=0x207973,
       salt=0xf3eddc,red=0xe06645,amber=0xffe3a7,light=0xc1e6dd;
 const lantern=R8.phong('湖岸 · 暖光罩',0xffffff,24,0x5c4c34,{vertexColors:true,emissive:0xffd9ac,emissiveIntensity:.321});
 const lensGlass=R8.phong('望星镜 · 镀膜',0xffffff,141,0xe2faff,{vertexColors:true,emissive:0x021d26});
 const plans=[
  {name:'望星湖',start:'starTrail100',end:'starLens100',x:3858.375,z:-2794.047,a:Math.atan2(.23524182,-.97193687),
    way:[[-10,-153],[-14,-138],[-9,-126],[8,-115],[12,-98],[1,-86],[-19,-72],[-28,-65],
      [-26,-54],[-9,-47],[9,-38],[14,-30],[9,-21],[0,-13],[0,3],[0,20]],base:1.436},
  {name:'镜山湖',start:'mirrorTrail100',end:'skipStone100',x:-4791.824,z:-2987.969,a:Math.atan2(-.93259373,-.36092788),
    way:[[-9,-169],[-7,-157],[7,-144],[18,-132],[22,-112],[22,-92],[22,-78],[19,-71],
      [9,-62],[-10,-57],[-23,-54],[-25,-46],[-12,-38],[6,-31],[11,-23],[7,-15],[-5,-8],[-11,-4],[-11,5]],base:.927}
 ];
 function build(q,index){
   const east=index===0,A=q.a,c=cos(A),s=sin(A),yaw=Math.atan2(s,-c);
   const site=group(q.name,root,q.x,0,q.z,A);
   const at=(u,v,y=0)=>new V(q.x+c*u+s*v,y,q.z-s*u+c*v);
   const h=(u,v)=>groundY(q.x+c*u+s*v,q.z-s*u+c*v);
   const protect=[],anchors=[];
   const zone=(u,v,r)=>protect.push([u,v,r]);
   const blockAt=(u,v,w,d,lo,hi,k='rail',angle=0)=>{
      const p=at(u,v);
      block(p.x,p.z,w,d,(A+angle)/rad,lo,hi,k)
   };
   const floor=(u,v,w,d,top,depth=.173,a=0)=>blockAt(u,v,w,d,top-depth,top,'slab',a);
   const batch=(name,x,z,r,shadow=false)=>{
      const p=at(x,z,4);
      return model(R8.visibility(group(q.name+' · '+name,site),p.x,p.y,p.z,r),shadow)
   };
   const route=batch('步道',0,-69,346),trim=batch('踏面与扶手',0,-68,215);
   const shore=batch('临水平台',0,9,546,true),details=batch('岸边设施',0,6,124);
   const curve=new T.CatmullRomCurve3(q.way.map(([u,v])=>new V(u,0,v)),false,'centripetal');
   curve.arcLengthDivisions=624;
   const metres=curve.getLength(),count=Math.ceil(metres/.478),ds=metres/count;
   const r=east?1.286:1.136,Y=q.base;
   const samples=[];
   for(let j=0;j<=count;j++){
      const p=curve.getPointAt(j/count),t=curve.getTangentAt(j/count),u=p.x,v=p.z;
      const edge=(w,dy=0)=>[u+t.z*w,dy,v-t.x*w];
      let ground=h(u,v),top=ground;
      for(let side of both){
         const [x,,z]=edge(side*(r+.077));top=max(top,h(x,z))
      }
      const y=max(top+(east?.173:.109),v> -12?Y:-100);
      samples.push({u,v,dx:t.x,dz:t.z,y,edge,ground});
      if(j%6===0)zone(u,v,r+1.57)
   }
   if(!east){
      const ledge=samples.filter(p=>abs(p.v+78)<3.84);
      const y=max(...ledge.map(p=>p.y))+.014;
      for(let p of ledge)p.y=y
   }
   // Set a conservative rise in *both* directions. Steps can bridge a
   // hollow but never excavate a cliff or flatten the underlying DEM.
   for(let i=1;i<=count;i++)samples[i].y=max(samples[i].y,samples[i-1].y-.382*ds);
   for(let i=count-1;i>=0;i--)samples[i].y=max(samples[i].y,samples[i+1].y-.382*ds);
   const entryY=max(...samples.slice(0,6).map(o=>o.y));
   for(let j=0;j<6;j++)samples[j].y=entryY;
   for(let j=6;j<=count;j++)samples[j].y=max(samples[j].y,samples[j-1].y-.382*ds);
   const end=q.way[q.way.length-1],X=end[0],Z=end[1];
   const landingRadius=east?8.08:4.16;
   const insideDeck=p=>hypot(p.u-X,p.v-Z)<landingRadius+.64;
   const rail=(a,b,r=.054)=>{
      const x=(a[0]+b[0])/2,z=(a[2]+b[2])/2,w=hypot(b[0]-a[0],b[2]-a[2]);
      blockAt(x,z,w,.118,min(a[1],b[1])-.164,max(a[1],b[1])+1.073,'rail',-Math.atan2(b[2]-a[2],b[0]-a[0]));
      route.pole([a[0],a[1]+.973,a[2]],[b[0],b[1]+.973,b[2]],r,east?wood:ash,ipe,7);
      for(let dy of [.355,.688])trim.pole([a[0],a[1]+dy,a[2]],[b[0],b[1]+dy,b[2]],.014,bronze,metal,5)
   };
   const rest=p=>east?hypot(p.u+10,p.v+48)<4.01:hypot(p.u-22,p.v+78)<5.091;
   let previous=[null,null];
   for(let i=0;i<count;i++){
      const a=samples[i],b=samples[i+1],dx=b.u-a.u,dz=b.v-a.v,l=hypot(dx,dz);
      const u=(a.u+b.u)*.5,v=(a.v+b.v)*.5,y=(a.y+b.y)*.5;
      if(v>Z-landingRadius+.22)continue;
      const az=Math.atan2(dx,dz),color=east?[0xac7952,0xba8a5d,0xb27e57,0xa57957][i%4]:
         [0x938877,0x837f70,0x9c9586,0x827f78,0xa7a18e][i%5];
      const material=east?ipe:stone;
      const p=a.edge(-r,y),m=a.edge(r,y),n=b.edge(r,y),o=b.edge(-r,y);
      route.face(p,o,n,m,color,material);
      const front=i+2<samples.length?.5*(samples[i+1].y+samples[i+2].y):y;
      route.face(o,n,[n[0],min(front,y)-.176,n[2]],[o[0],min(front,y)-.176,o[2]],east?ash:rock,material);
      if(i===0)route.face(p,m,[m[0],y-.18,m[2]],[p[0],y-.18,p[2]],ash,material);
      floor(u,v,2*r,l+.045,y,.18,az);
      if(i%2===0)anchors.push(at(u,v,y));
      if(i%3===0)trim.panel(u,y+.002,v,r*1.918,.006,.023,east?ash:0x746e65,material,0,[0,az,0]);
      for(const side of both){
        const [x,,z]=a.edge(side*r),[x1,,z1]=b.edge(side*r);
        route.face([x,y,z],[x1,y,z1],[x1,y-.232,z1],[x,y-.232,z],east?ash:rock,material);
        if(i%6!==0)continue;
        const key=side>0?1:0,here=a.edge(side*(r-.072),y);
        const above=h(here[0],here[2]),bottom=min(y-.16,above-.19);
        if(east||y-above>.333)route.disc(here[0],(bottom+y)*.5-.049,here[2],east?.083:.117,y-bottom+.014,east?ash:rock,material,7);
        const need=!rest(a)&&!insideDeck(a)&&(east||y-above>.286||v> -13||i%54<23);
        if(!need){previous[key]=null;continue}
        route.disc(here[0],y+.405,here[2],.058,1.183,east?graphite:ash,metal,7);
        blockAt(here[0],here[2],.129,.129,y-.12,y+1.018,'post');
        const last=previous[key];if(last)rail(last,here);
        if(i%24===0&&(side===1||v> -18)){
           trim.disc(here[0],y+1.073,here[2],.091,.158,east?0xffba83:amber,lantern,8);
           trim.disc(here[0],y+1.169,here[2],.112,.046,bronze,metal,8)
        }
        previous[key]=here
      }
   }
   const start=samples[0],arrival=at(start.u,start.v,entryY);
   const heading=Math.atan2(c*start.dx+s*start.dz,s*start.dx-c*start.dz);
   Trips.point(q.start,q.name+(east?' · 林间星径':' · 松崖山径'),arrival.x,arrival.y,arrival.z,heading,-.071,
      (east?'沿黄铜灯标走到观星花园。按 E 转动望远镜，夜里寻找月亮。':'沿石阶下行，经过松亭到湖岸试投打水漂。'),3);
   const p0=start.edge(-2.324),sy=h(p0[0],p0[2]);
   route.panel(p0[0],sy+.887,p0[2],1.974,1.282,.146,graphite,ipe);
   route.panel(p0[0],sy+.264,p0[2],1.116,.528,.37,ash,stone);
   blockAt(p0[0],p0[2],1.974,.37,sy,sy+1.537,'sign');
   R8.plaque(site,p0[0],sy+1.074,p0[2]-.086,q.name,east?'STARGAZER   /   '+Math.ceil(metres)+' M':'STONE  SKIPPING   /   '+Math.ceil(metres)+' M',1.852,PI);
   zone(p0[0],p0[2],2.38);
   const handrail=(x,z,dx,dz,lo,hi,y)=>{
      const len=hi-lo,n=Math.ceil(len/2.329);
      let prev=null;
      for(let i=0;i<=n;i++){
         const t=L(lo,hi,i/n),p=[x+t*dx,y,z+t*dz];
         shore.disc(p[0],y+.469,p[2],.064,1.118,graphite,metal,7);
         if(prev)rail(prev,p);prev=p
      }
   };
   const platform=(x,z,w,d,y,c=wood,m=ipe)=>{
      shore.panel(x,y-.132,z,w,.264,d,c,m);
      floor(x,z,w,d,y,.264);zone(x,z,hypot(w,d)*.5+.431);
      for(let u of both)for(let v of both){
        const px=x+u*(w*.5-.338),pz=z+v*(d*.5-.299),b=min(y-.314,h(px,pz)-.154);
        shore.disc(px,(y+b)*.5-.072,pz,.143,y-b,ash,ipe,9)
      }
   };
   const bench=(x,z,y,w)=>{
      for(let i of both)details.panel(x+i*w*.347,y+.23,z,.194,.46,.681,graphite,metal);
      for(let j=0;j<5;j++)details.panel(x,y+.482,z+.123*(j-2),w,.085,.104,wood,ipe);
      for(let j=0;j<3;j++)details.panel(x,y+.663+j*.132,z-.314,.964*w,.111,.094,wood,ipe);
      blockAt(x,z,w,.747,y,y+1.038,'seat')
   };


   function garden(x,z,y,w,d,bloom){
      details.panel(x,y+.264,z,w,.528,d,east?blue:rock,stone);
      details.panel(x,y+.534,z,w-.128,.032,d-.128,ash,plain);
      blockAt(x,z,w,d,y,y+.618,'planter');
      for(let i=0;i<21;i++){
         const a=i*2.399,u=x+w*.406*sin(a),v=z+d*.318*cos(a*.597),base=y+.539;
         const high=.341+.338*hash(i*8,index*13+9),tip=[u+.12*sin(a),base+high,v+.135*cos(a)];
         for(let j=-1;j<=1;j++){
            const h=a+2.084*j,dx=.252*cos(h),dz=.252*sin(h);
            details.face([u,base,v],[u+dx*.5+.061,base+.262,v+dz*.53],
              [u+dx,base+.421+.165*sin(a),v+dz],[u+dx*.45-.061,base+.223,v+dz*.4],j===1?moss:0x45644c,plain)
         }
         if(bloom&&i%2===1){
           details.pole([u,base,v],tip,.008,0x719053,plain,4);
           for(let j=0;j<5;j++){
             const b=j*TAU/5,p=tip,r=.102;
             details.face(p,[p[0]+r*.74*cos(b-.61),p[1]+.055,p[2]+r*.74*sin(b-.61)],
               [p[0]+r*cos(b),p[1]+.043,p[2]+r*sin(b)],[p[0]+r*.74*cos(b+.61),p[1]+.055,p[2]+r*.74*sin(b+.61)],i%3?salt:0xc69aae,plain)
           }
         }
      }
   }
   const beam=(p,q,w,col,mat=ipe)=>shore.pole(p,q,w,col,mat,8);
   const glow=(u,v,y)=>{const p=at(u,v,y);Skyline9.lamp(p.x,p.y,p.z,.444,.14,.759)};
   let interaction,launch,station,extra=null;
   if(east){
     // The last jetty broadens around a compass rose. Openings at the
     // approach and the ladder face the actual gaps in the rails.
     const N=54,R=8.08,arc=(r,a,y)=>[X+r*sin(a),y,Z+r*cos(a)];
     const disk=new T.CylinderGeometry(1,1,1,N);
     shore.primitive(disk,X,Y-.148,Z,R,.293,R,wood,ipe);disk.dispose();
     for(let i=-16;i<=16;i++){
        const dz=i*.488,w=sqrt(R*R-dz*dz);
        floor(X,Z+dz,2*w,.493,Y,.288);
        details.panel(X,Y+.002,Z+dz,w*1.981,.006,.019,ash,ipe)
     }
     zone(X,Z,R+1.269);
     let prev=null;
     for(let i=0;i<=36;i++){
        const a=(i%36)*TAU/36;
        if(cos(a)<-.976||abs(i-9)<1){prev=null;continue}
        const p=arc(7.851,a,Y);
        if(i%2===0){
          shore.disc(p[0],-.031,p[2],.163,3.032,ash,ipe,8);
          shore.disc(p[0],.076,p[2],.176,.154,graphite,metal,8)
        }
        if(prev)rail(prev,p);
        prev=p;
        shore.disc(p[0],Y+.426,p[2],.069,1.172,graphite,metal,8);
        if(i%4===0){
           details.disc(p[0],Y+1.067,p[2],.078,.132,0xff8754,lantern,10);
           details.disc(p[0],Y+1.159,p[2],.129,.069,brass,metal,10)
        }
     }
     for(let j=0;j<5;j++){
        const x=8.14+.437*j,y=Y-(j+1)*.234;
        shore.panel(x,y-.087,Z,.449,.174,2.278,wood,ipe);
        floor(x,Z,.449,2.278,y,.174)
     }
     for(let r of [1.199,1.264,3.165,3.472,6.951])
        details.hoop(X,Y+.011,Z,r,.0176,brass,metal,'y',48);
     for(let i=0;i<64;i++){
        const a=i*TAU/64;
        details.pole(arc(3.198,a,Y+.016),arc(i%4===0?3.423:3.319,a,Y+.016),.012,i%4===0?salt:brass,metal,4);
        if(i%8)continue;
        const u=arc(.449,a-.522,Y+.013),v=arc(.449,a+.522,Y+.013),d=arc(i%16?2.091:2.883,a,Y+.021);
        details.face(u,arc(0,0,Y+.015),v,d,i===0?red:i%16?blue:brass,metal)
     }
     // Low red path lights preserve the sky. A segmented shelter frames
     // the horizon behind two small crescent-shaped garden beds.
     for(let e of both){
       garden(e*4.891,Z-.517,Y,1.943,1.638,true);
       bench(e*3.77,Z-3.697,Y,2.682);
       glow(e*3.916,Z-3.975,Y+.81);
       const canopy=a=>arc(6.645,e*(1.926+a*.675),Y+3.03+.42*sin(a*PI));
       for(let j=0;j<=8;j++){
          const a=j/8,p=canopy(a),dx=(p[0]-X)/6.645,dz=(p[2]-Z)/6.645;
          if(j===0||j===8){
            beam([p[0],Y,p[2]],p,.094,graphite,metal);
            blockAt(p[0],p[2],.197,.197,Y,p[1],'post')
          }
          const r=[p[0]-2.412*dx,p[1]-.121,p[2]-2.412*dz];
          beam(p,r,.057,wood);
          if(j===8)continue;
          const u=canopy((j+1)/8),v=[(u[0]-X)*.637+X,u[1]-.121,(u[2]-Z)*.637+Z];
          shore.face(p,u,v,r,blue,metal);
          beam(p,u,.091,graphite,metal);beam(r,v,.064,brass,metal);
          const mid=e*(1.926+(j+.5)/8*.675),pt=arc(5.46,mid,0);
          blockAt(pt[0],pt[2],.593,2.497,min(p[1],u[1])-.206,max(p[1],u[1])+.093,'roof',mid)
       }
     }
     // Counterweighted refractor, moving with the selected bearing.
     const tz=Z+5.186,level=Y+1.641;
     station=at(0,tz-1.47,Y);
     shore.disc(0,Y+.063,tz,.694,.126,graphite,metal,24);
     shore.disc(0,Y+.687,tz,.184,1.214,blue,metal,16);
     shore.disc(0,Y+1.261,tz,.291,.261,brass,metal,20);
     blockAt(0,tz,1.277,1.236,Y,level+.42,'exhibit');
     for(let e of both){
       beam([e*.21,level,tz],[e*.163,Y+1.211,tz],.057,brass,metal);
       beam([e*.636,Y+.043,tz-.176],[0,Y+.89,tz],.05,cream,metal)
     }
     const sight=group('望星湖 · 寻星镜',site,0,level,tz);
     R8.visibility(sight,station.x,station.y,station.z,122);
     const opticsTube=model(sight,false);
     for(let [a,b,r,col,mat]of [[-.731,-.557,.062,graphite,metal],[-.561,-.227,.109,brass,metal],
         [-.226,1.199,.192,cream,plain],[1.173,1.423,.223,blue,metal],
         [1.421,1.488,.211,brass,metal],[1.482,1.491,.179,0x154867,lensGlass]])
       opticsTube.pole([0,0,a],[0,0,b],r,col,mat,22);
     for(let z of [-.14,.359,.882])opticsTube.hoop(0,0,z,.194,.024,brass,metal,'z',18);
     opticsTube.pole([.066,.227,.247],[.066,.237,.664],.041,graphite,metal,9);
     opticsTube.pole([0,-.063,.097],[0,-.377,.086],.041,brass,metal,9);
     opticsTube.pole([0,-.297,.097],[0,-.43,.086],.127,blue,metal,10);
     opticsTube.end();sight.rotation.x=-.429;
     const origin=at(0,tz,level);
     launch=()=>watch(origin,sight,yaw);
     interaction='转动湖畔望远镜'
   }else{
     // A stone descent, a shaded belvedere at the ridge, and a low
     // take-off ledge over open water. The two access gaps stay unrailed.
     const terraceY=samples.find(p=>abs(p.v+78)<.424).y;
     const x=17.231,z=-78;
     platform(x,z,8.419,6.476,terraceY,ash,ipe);
     for(let e of both){
        handrail(x,z+e*3.103,1,0,-3.992,2.031,terraceY);
        bench(15.44,z+e*2.249,terraceY,2.761);
        for(let k of both){
           const a=x+(e<0?-3.584:2.046),b=z+k*2.631;
           beam([a,terraceY,b],[a,terraceY+3.041,b],.129,wood,ipe);
           blockAt(a,b,.277,.277,terraceY,terraceY+3.283,'post')
        }
        const outside=terraceY+2.973;
        const a=[x-4.444,outside,z+3.22*e],b=[x+4.444,outside,z+3.22*e];
        const c=[b[0],terraceY+4.328,z],d=[a[0],terraceY+4.328,z];
        shore.face(a,b,c,d,0x53695d,metal);beam(a,b,.121,wood);
        for(let i=0;i<=7;i++){
           const u=x-4.444+8.888*i/7;
           beam([u,outside,z+3.22*e],[u,terraceY+4.328,z],.072,wood,ipe)
        }
        for(let j=0;j<5;j++){
           const h=terraceY+4.328-1.355*j/5;
           blockAt(x,z+e*(j+.5)*.644,8.92,.652,h-.349,h+.099,'roof')
        }
     }
     handrail(x-4.088,z,0,1,-3.076,3.076,terraceY);
     extra=at(x,z,terraceY);
     anchors.push(extra);
     const quiet=()=>panorama(extra,yaw);
     R8.action(extra.x,extra.y,extra.z,3.28,'松亭 · 坐望镜山',quiet,()=>abs(P.y-extra.y)<.97);
     glow(x,z,terraceY+2.581);
     shore.disc(x,terraceY+2.543,z,.211,.447,amber,lantern,9);
     beam([x,terraceY+2.71,z],[x,terraceY+4.337,z],.025,graphite,metal);
     const xx=X,zz=Z;
     const lakeRock=R8.finish('镜山湖 · 花岗岩',islandTextures.stone,[.53,.62,.51],3.22,.128,28,0x2c3c3a,.41);
     platform(xx,zz,8.481,8.642,Y,rock,stone);
     handrail(xx-4.073,zz,0,1,-3.46,3.51,Y);
     handrail(xx+4.073,zz,0,1,-3.46,3.51,Y);
     for(let i=0;i<3;i++){
        const h=Y-.242*(i+1);
        shore.panel(xx,h-.102,zz+4.57+i*.492,3.06,.204,.51,rock,stone);
        floor(xx,zz+4.57+i*.492,3.06,.514,h,.204)
     }
     for(let i=0;i<21;i++)details.panel(xx,Y+.003,zz-4+.401*i,8.383,.006,.021,0x697469,stone);
     for(let e of both){
        const a=xx+e*2.789;
        shore.disc(a,Y+.279,zz+2.291,.512,.538,0x685948,ipe,13);
        shore.disc(a,Y+.558,zz+2.291,.529,.038,brass,metal,13);
        blockAt(a,zz+2.291,1.033,1.016,Y,Y+.609,'bin');
        for(let i=0;i<13;i++){
           const angle=i*2.4,r=.337*sqrt(i/13);
           details.bulb(a+r*cos(angle),Y+.605+.063*hash(i,46),zz+2.291+r*sin(angle),
             .106,.044,.067,i%3?rock:graphite,stone,[.143*i,i*.7,.016])
        }
        bench(a,zz-1.87,Y,1.817);
        for(let i=0;i<12;i++){
           const u=xx+e*(4.921+hash(i,47)*1.976),v=zz-7.248+hash(i,88)*8.7;
           const r=.391+.813*hash(i,47+e),y=h(u,v)+.091*r;
           const g=boulders.geo['stone'+(i%6)+'L'];
           details.primitive(g,u,y,v,r,r*.713,r*.857,0xb2ada1,lakeRock,[.193,i*2.451,.11]);
           if(y+.714*r>-.023)blockAt(u,v,r*1.64,r*1.387,y-r*.65,y+r*.691,'rock')
        }
     }
     station=at(xx,zz+2.296,Y);
     interaction='选一块扁石 · 打水漂';
     launch=()=>skip(station,yaw)
   }


   const title=east?'望星湖 · 临水天文台':'镜山湖 · 石漂湾';
   Trips.point(q.end,title,station.x,Y,station.z,yaw,-.129,east?
     '沿铜质星盘走到镜架前。换焦、调节朝向，在夜里跟踪月亮或留影。':
     '看水面找一条平整的投掷线。调整出手角度和力道，让石片多跳几次。',4.3);
   const trigger=R8.action(station.x,Y,station.z,3.018,interaction,launch,()=>abs(P.y-Y)<.94,.55);
   const guide=R8.action(arrival.x,arrival.y,arrival.z,3.15,east?'沿星径前往湖边':'沿石径前往投石台',()=>{
      state.nav=q.end;toast((east?'跟着木栈灯标走':'顺着山径下行')+' · 全程约 '+Math.round(metres)+' 米')
   },()=>abs(P.y-arrival.y)<1.23);
   Trips.shortcuts[q.end]=launch;
   route.end();trim.end();shore.end();details.end();
   zone(start.u,start.v,3.381);
   const sealed=(x,z,r)=>{
      const dx=x-q.x,dz=z-q.z;
      if(abs(dx)>256+r||abs(dz)>256+r)return false;
      const u=c*dx-s*dz,v=s*dx+c*dz;
      if(abs(u)>37+r||v< -175-r||v>34+r)return false;
      for(let i=0;i<protect.length;i++){
         const a=protect[i],p=u-a[0],d=v-a[1],w=a[2]+r;
         if(p*p+d*d<w*w)return true
      }
      return false
   };
   sites.push({start:q.start,end:q.end,name:q.name,site,at,yaw,entry:arrival,station,guide,trigger,extra,metres,anchors,
      launch,sealed,track:samples.map(p=>at(p.u,p.v,p.y))})
 }
 const photo=label=>Trips.snapshot(label);
 function panorama(p,yaw){
   const s={kind:'lakeRest100',title:'镜山湖 · 松亭',zoom:0};
   s.buttons=[['KeyC',()=>s.zoom?'看全景':'看远山',()=>s.zoom=1-s.zoom],['Space','拍照',()=>photo(s.title),'main'],['KeyE','起身',()=>Trips.leave()]];
   s.tick=(dt,axis)=>{
      s.pan=clamp(s.pan+axis.h*dt,-2.18,2.18);s.tilt=clamp(s.tilt+axis.v*dt,-.87,.741);
      Trips.status('面向西岸的松亭','拖动环顾 · C 远眺 · 空格留影')
   };
   s.lens=()=>Trips.camera(p.x,p.y+1.341,p.z,yaw+s.pan,-.163+s.tilt,s.zoom?31:66);
   return Trips.begin(s)
 }
 function watch(origin,sight,yaw){
   const s={kind:'lakeLens100',title:'望星湖 · 寻星镜',focus:0,target:0};
   const fields=[43,23,11.2,6.13];
   const names=['湖心长轴','高空寻星','追踪月轮'];
   const moonHere=()=>lunar9.value.y>.06&&midnight9.value>.047;
   const aiming=()=>{
      const chase=s.target===2&&moonHere();
      const bearing=chase?Math.atan2(lunar9.value.x,-lunar9.value.z):yaw;
      const pitch=chase?Math.asin(clamp(lunar9.value.y,-1,1)):s.target===0?.041:.724;
      return [bearing+s.pan,clamp(pitch+s.tilt,-.31,1.412)]
   };
   s.buttons=[
     ['KeyC',()=>fields[s.focus].toFixed(0)+'° 换焦',()=>{s.focus=(s.focus+1)%fields.length;optics.reset()}],
     ['KeyQ','换目标',()=>{
        s.target=(s.target+1)%(moonHere()?3:2);
        s.pan=s.tilt=0;optics.reset()
     }],
     ['Space','拍照',()=>photo('望星湖 · '+names[s.target]),'main'],
     ['KeyE','离开',()=>Trips.leave()]
   ];
   s.tick=(dt,j)=>{
     if(s.target===2&&!moonHere()){s.target=1;s.pan=s.tilt=0}
     s.pan=clamp(s.pan+j.h*dt*.917,-2.7,2.7);s.tilt=clamp(s.tilt+j.v*dt*.651,-1.123,1.082);
     const [u,v]=aiming();
     sight.rotation.set(-v,yaw-u,0,'YXZ');
     Trips.status(names[s.target]+'　·　仰角 '+Math.round(v/rad)+'°',
       midnight9.value>.126?'拖动校准 · Q 切换观测方向 · 空格留影':'白天可看湖岸，天黑后可见星光')
   };
   s.lens=()=>{
     const [a,p]=aiming(),d=1.683;
     Trips.camera(origin.x+d*sin(a)*cos(p),origin.y+d*sin(p),origin.z-d*cos(a)*cos(p),a,p,fields[s.focus])
   };
   s.free=()=>sight.rotation.set(-.429,0,0);
   return Trips.begin(s)
 }
 let playSet=null,best=0;
 function kit(){
    if(playSet)return playSet;
    const pool=group('镜山湖 · 片石与涟漪',root),pebble=group('溪石',pool);
    const m=model(pebble,false);m.bulb(0,0,0,.119,.033,.085,0x556565,stone);
    m.bulb(.019,.019,-.021,.059,.018,.042,0xb8aea2,stone);m.end();
    const circles=new T.InstancedMesh(new T.RingGeometry(.944,1,29),new T.MeshBasicMaterial({
       color:0xc4f3ec,transparent:true,opacity:.764,depthWrite:false,side:T.DoubleSide}),16);
    circles.frustumCulled=false;pool.add(circles);
    const drops=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
       new T.MeshBasicMaterial({color:0xd6efea}),32);
    drops.frustumCulled=false;pool.add(drops);
    playSet={pool,pebble,circles,drops};return playSet
 }
 function skip(site,yaw){
   const {pool,pebble,circles,drops}=kit(),hits=[];
   const s={kind:'lakeSkip100',title:'镜山湖 · 打水漂',mode:0,shape:1,jumps:0,view:0,power:.5,distance:0};
   const rockP=new V(),ring=new T.Matrix4(),scale=new V();
   let dir=0,vertical=0,speed=0,spin=0,age=0;
   pool.visible=true;pebble.visible=false;circles.count=drops.count=0;
   const launch=()=>{
      if(s.mode===1)return;
      if(s.mode===2){s.mode=0;hits.length=0;s.jumps=0;s.distance=0;pebble.visible=false;return}
      s.mode=1;s.jumps=0;age=0;dir=yaw+clamp(s.pan,-.457,.457);
      speed=10.6+11.61*s.power;vertical=[-.821,.421,3.27][s.shape];
      spin=[.81,1,.738][s.shape]*(.73+.31*s.power);
      rockP.set(site.x+.841*sin(dir),site.y+1.135,site.z-.841*cos(dir));
      pebble.visible=true;pebble.position.copy(rockP)
   };
   s.buttons=[
    ['KeyA',()=>['低掠','平抛','高弧'][s.shape]+' · 换角',()=>{if(!s.mode)s.shape=(s.shape+1)%3}],
    ['KeyC',()=>s.view?'跟随':'岸上看',()=>{s.view=1-s.view;optics.reset()}],
    ['Space',()=>['出手','飞行中','再试一次'][s.mode],launch,'main'],
    ['KeyF','拍照',()=>photo('镜山湖 · '+s.jumps+' 连跳')],['KeyE','离开',()=>Trips.leave()]
   ];
   function step(dt){
     age+=dt;speed*=Math.exp(-.051*dt);
     const ds=speed*dt;
     s.distance+=ds;
     rockP.x+=ds*sin(dir);rockP.z-=ds*cos(dir);
     rockP.y+=vertical*dt-4.905*dt*dt;vertical-=9.81*dt;
     if(rockP.y<.042&&vertical<0){
       hits.push({time:s.t,x:rockP.x,z:rockP.z});
       if(-vertical/speed<.45*spin&&speed>6.19&&s.jumps<6&&s.distance<65){
          s.jumps++;speed*=.796;vertical=max(.811,-vertical*.537);spin*=.923;
          rockP.y=.048
       }else{
          s.mode=2;pebble.visible=false;best=max(best,s.jumps)
       }
       tone(324+s.jumps*46,.076,.027)
     }
   }
   function ripples(){
      let nr=0,nd=0;
      for(let i=0;i<hits.length;i++){
         const h=hits[i],t=s.t-h.time;if(t>1.401)continue;
         for(let delay of [0,.129]){
           const q=t-delay;if(q<0||q>1.16)continue;
           const r=.156+q*1.439;
           ring.makeRotationX(-PI/2);ring.scale(scale.set(r,r,1));
           ring.setPosition(h.x,.133-.026*q,h.z);circles.setMatrixAt(nr++,ring)
         }
         if(t<.392)for(let j=0;j<8&&nd<32;j++){
           const a=j*2.399+i,r=t*(1.45+hash(i,j));
           const y=.1+t*(1.76+.618*hash(j+331,i))-4.905*t*t;
           ring.makeScale(.033,.059,.033);ring.setPosition(h.x+r*cos(a),y,h.z+r*sin(a));drops.setMatrixAt(nd++,ring)
         }
      }
      circles.count=nr;drops.count=nd;circles.instanceMatrix.needsUpdate=drops.instanceMatrix.needsUpdate=true
   }
   s.tick=(dt,j)=>{
      s.pan=clamp(s.pan+j.h*dt,-.457,.457);s.tilt=clamp(s.tilt+j.v*dt,-.29,.48);
      if(s.mode===0)s.power=(1+sin(3.684*s.t-.121))*.5;
      else if(s.mode===1){
        for(let t=dt;t>0&&s.mode===1;t-=1/100)step(min(t,.01));
        pebble.position.copy(rockP);pebble.rotation.set(.143*sin(13*age),age*20*spin,.131,'YXZ')
      }
      ripples();
      const label=s.mode===0?'力度 '+Math.round(s.power*100)+'%　·　最佳 '+best+' 跳':s.jumps+' 跳　·　'+s.distance.toFixed(1)+' m';
      const hint=s.mode===0?'高亮时出手，试试让石片连续弹起三次':s.mode===1?'石片正掠过水面':s.jumps>=3?'成功 · 石片完成三连跳':'试试平抛并加大力度';
      Trips.status(label,hint,s.mode===0?s.power:undefined)
   };
   s.lens=()=>{
     const follow=!s.view&&s.mode>0;
     const d=follow?max(0,s.distance-4.666):0;
     const a=s.mode?dir:yaw+s.pan;
     const height=follow?L(site.y+1.578,1.396,S(0,10,d)):site.y+1.578;
     const tilt=follow?-.157-.167*clamp((1.34-rockP.y)*.83,0,1):-.174+s.tilt;
     Trips.camera(site.x+sin(a)*d,height,site.z-cos(a)*d,a,tilt,follow?48:63)
   };
   s.free=()=>{pool.visible=false};
   return Trips.begin(s)
 }
 for(let i=0;i<2;i++)build(plans[i],i);
 function reserved(x,z,r=0){
    return sites[0].sealed(x,z,r)||sites[1].sealed(x,z,r)
 }
 return {root,sites,reserved,get best(){return best}}
})();
partial9.walk100=LakeWalk100;
