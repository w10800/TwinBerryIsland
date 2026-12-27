// Twin mini-roundabouts. Two central pairs share their concourse;
// the other pairs are two discrete local junctions on the same route.
const Circles10=(()=>{
 'use strict';
 const {sin,cos,PI,abs,max,min,hypot}=Math,TAU=PI*2;
 const both=[-1,1],places=[];
 const palette={
    hearth:[0x1f606a,0xb9915e,0xd5c2ac,0x3c7453,0xe9b571],
    grove:[0x387452,0x9d7349,0xc5b58b,0x688a56,0xefcb74],
    east:[0x18597c,0xb68459,0xe3d6bb,0x528b70,0x76cfcf],
    resort:[0x954c3b,0xc19561,0xefe0c3,0x5c8f66,0xf1b497]
 };
 const styles={
    hearth:{pair:'horizontal',nodes:[[0,0]],name:'月影双环'},
    grove:{pair:'vertical',nodes:[[0,0]],name:'青藤双环'},
    east:{nodes:[[-1,-2],[-1,-1]],name:'碧湾环路'},
    resort:{nodes:[[-1,2],[1,2]],name:'鹭湾双汀'}
 };
 const dark=0x4b555a,warm=0xffdaa2,ivory=0xfdf3d8,bronze=0xc3a174;
 function prepare(q,nodes,terminals){
    const spec=styles[q.key];if(!spec)return;
    for(const [i,[u,v]] of spec.nodes.entries()){
       const n=nodes.find(t=>t.v.j===u&&t.h.j===v);if(!n)continue;
       n.junction10={paired:spec.pair||'',type:i};
       // Pave the arms and their shortest connection to an existing
       // vehicular route in the same pass as other terminal streets.
       for(const edge of n.edges)if(!edge.motor&&!terminals.includes(edge))terminals.push(edge)
    }
 }
 function draw(q,n,kit,past){
    const spec=styles[q.key],{x,z}=n;
    const [enamel,bronzeTone,paver,green,nectar]=palette[q.key];
    const y=max(n.h.grade(x),n.v.grade(z)),dual=!!spec.pair,vertical=spec.pair==='vertical';
    const laneX=n.v.width*.5,laneZ=n.h.width*.5;
    const extent=dual?14.39:laneX;
    const wx=vertical?laneX:extent,wz=vertical?extent:laneZ;
    const mid=dual?6.937:0;
    const floor=dual?.062:.019,paint=floor+.021;
    const wells=[],out={q,n,x,z,y,wx,wz,wells,name:spec.name};
    q.circles10??=[];q.circles10.push(out);places.push(out);
    const world=(u,v,h)=>[x+u,y+h,z+v];
    const pos=(u,v,h)=>({x:x+u,y:y+h,z:z+v});
    const quad=(m,A,B,C,D,c,k=-1,l=0)=>{
       const up=(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]);
       if(up<0)m.face(A,D,C,B,c,k,1,1,l);else m.face(A,B,C,D,c,k,1,1,l)
    };
    const bothLevels=(a,b,c,d,col,type=-1,lit=0)=>{
       quad(kit,a,b,c,d,col,type,lit);quad(past,a,b,c,d,col,type,lit)
    };
    const side=(a,b,h,c,l=0)=>{
       const u=[a[0],a[1]+h,a[2]],v=[b[0],b[1]+h,b[2]];
       kit.face(a,b,v,u,c,-1,1,1,l);kit.face(b,a,u,v,c,-1,1,1,l)
    };
    const cold=(a,b,w,h,c,l=0)=>{
       const u=b[0]-a[0],v=b[1]-a[1],r=.5*w/max(.000001,hypot(u,v));
       quad(kit,world(a[0]+v*r,a[1]-u*r,h),world(b[0]+v*r,b[1]-u*r,h),
          world(b[0]-v*r,b[1]+u*r,h),world(a[0]-v*r,a[1]+u*r,h),c,-1,l)
    };
    const local=(u,v,h)=>vertical?world(-v,u,h):world(u,v,h);
    // A single flush bed carries the two circulating carriageways.
    // Keep a continuous pedestrian strip on the outer shoulders.
    for(const m of [kit,past]){
       m.horizontal(x,y+.004,z,2*laneX,2*laneZ,paver,-2);
       if(dual)m.horizontal(x,y+.049,z,2*wx,2*wz,paver,-3);
       if(dual)quad(m,local(-mid,-4.439,floor),local(mid,-4.439,floor),local(mid,4.439,floor),local(-mid,4.439,floor),dark,-2)
    }
    const arms=[];
    for(const r of [n.h,n.v])for(const sign of both){
       const seg=n.edges.find(s=>s.road===r&&(s.prev===n?1:-1)===sign);
       if(!seg)continue;
       const h=r.orientation,dir=(along,across)=>h?[along*sign,across*sign]:[-across*sign,along*sign];
       const shift=(d,w,H)=>world(...dir(d,w),H);
       const span=h?wx:wz,flat=seg.driveWidth*.5;
       const inner=dual?(h!==vertical?mid+.82:3.85):2.27;
       const throat=dual?(h!==vertical?4.743:6.02):2.792;
       const tip=span+1.32;
       arms.push({r,sign,seg,span});
       for(const m of [kit,past]){
          const h0=dual?floor+.005:floor+.003;
          quad(m,shift(inner,-throat,h0),shift(inner,throat,h0),
             shift(span,flat,h0),shift(span,-flat,h0),dark,-2)
       }
       // The give-way teeth face the arriving lane. The crosswalk is
       // outside the circular carriageway and reachable from both verges.
       const teeth=dual?5:3;
       for(let j=0;j<teeth;j++){
          const a=-.42-(flat-.59)*(j+.45)/teeth;
          const t=span-.557,w=dual?.384:.257;
          const p=shift(t,a-w,paint+.011);
          quad(kit,p,shift(t,a+w,paint+.011),shift(t+.405,a,paint+.011),p,ivory)
       }
       const give=dual?.073:.056;
       const p=shift(span-.78,-.11,paint);
       quad(kit,p,shift(span-.78,-flat+.112,paint),shift(span-.78+give,-flat+.112,paint),shift(span-.78+give,-.11,paint),ivory);
       const steps=dual?13:7;
       for(let j=0;j<steps;j++){
          const a=(j-(steps-1)*.5)*(dual?.85:.713);
          const width=dual?.203:.172;
          quad(kit,shift(tip-.624,a-width,.076),shift(tip+.624,a-width,.076),
            shift(tip+.624,a+width,.076),shift(tip-.624,a+width,.076),ivory)
       }
       const nose=(h!==vertical&&dual?2.141:1.632);
       for(let side of both){
          cold(dir(span-nose,.04*side),dir(span-.31,.283*side),.086,paint+.018,warm,1);
          cold(dir(span-.31,.283*side),dir(span+.361,.069*side),.077,paint+.018,ivory);
       }
    }
    // The coach transfers follow this protected pedestrian seam.
    if(dual){
       for(let j=-6;j<=6;j++){
          const u=j*.837;
          quad(kit,local(-.832,u-.151,paint+.021),local(.832,u-.151,paint+.021),
             local(.832,u+.151,paint+.021),local(-.832,u+.151,paint+.021),ivory)
       }
    }
    out.arms=arms;
    const center=dual?both:[0];
    for(let hand of center){
       const index=dual?(hand<0?0:1):n.junction10.type;
       const u=vertical?0:hand*mid,v=vertical?hand*mid:0;
       const R=dual?6.398:min(wx,wz)-.426;
       const core=dual?(index?2.813:3.008):(q.key==='east'?2.718:2.584);
       const rw=core+.317,drive=(rw+R)/2;
       const body={...pos(u,v,0),R,core,rw,drive,index,owner:q.near};
       wells.push(body);
       const xy=(a,d)=>[u+d*cos(a),v+d*sin(a)];
       const p=(a,d,h)=>world(...xy(a,d),h);
       const N=40,sheet=Skins10.create(0,0,0,.699);
       const disk=(m,a,b,r0,r1,h,c,k=-1,l=0)=>{
          if(!r0){
             const o=world(u,v,h);
             quad(m,o,p(a,r1,h),p(b,r1,h),o,c,k,l)
          }else quad(m,p(a,r0,h),p(a,r1,h),p(b,r1,h),p(b,r0,h),c,k,l)
       };
       for(let j=0;j<N;j++){
          const a=j*TAU/N,b=(j+1)*TAU/N,t=(a+b)*.5;
          const radius=core-.062;
          const gap=(q,d)=>abs(((q-d+PI*3)%TAU)-PI);
          let exit=false;
          for(let {r,sign}of arms){
             const h=r.orientation,axis=h?(sign>0?0:PI):sign*PI*.5;
             if(!dual||h!==vertical&&sign===hand)exit||=gap(t,axis)<(dual?.726:.566)
          }
          if(dual){
             const inward=(vertical?PI*.5:0)+(hand>0?PI:0);
             exit||=gap(t,inward)<1.443
          }
          // Clay apron, inward curb, drainage groove and a pale, unbroken
          // outer edge where no access lane joins.
          disk(kit,a,b,rw-.01,R,floor+.009,dark,-2);
          if(!(j%2))disk(past,a,b+TAU/N,core,R,floor+.009,dark,-2);
          if(!exit){
             disk(kit,a,b,R-.103,R,paint,ivory);
             disk(kit,a,b,R,R+.244,paint-.013,bronzeTone,-3)
          }
          disk(kit,a,b,core,rw,floor+.014,j%4?bronzeTone:paver,-3);
          disk(kit,a,b,rw,rw+.073,paint,warm,-1,1);
          const A=p(a,core,.732),B=p(b,core,.732);
          side(A,B,-.337,paver);side(p(a,core,.4),p(b,core,.4),-.331,enamel);
          side(p(a,core+.006,.419),p(b,core+.006,.419),-.063,warm,.918);
          disk(kit,a,b,radius-.114,core+.026,.738,ivory);
          disk(kit,a,b,0,radius-.107,.731,green,-3);
          const c=world(u,v,.732);sheet(c,A,B);
          if(!(j%2)){
             disk(past,a,b+TAU/N,0,core,.733,green);
             disk(past,a,b+TAU/N,core,rw+.116,.135,paver)
          }
       }
       const compass=dual?.773:.62;
       // Standard counterclockwise travel, with a tapered directional
       // arrow in each quadrant, offset from the give-way slots.
       for(let j=0;j<4;j++){
          const a=PI*(j*.5+.25),point=(t,w,h=paint+.023)=>p(a-t/drive,drive+w,h);
          quad(kit,point(-.788,-.094),point(.117,-.094),point(.117,.094),point(-.788,.094),ivory);
          const A=point(.096,-compass*.713);
          quad(kit,A,point(.096,compass*.713),point(.878,0),A,ivory)
       }
       island(kit,past,body,q.key,[enamel,bronzeTone,paver,green,nectar])
    }
 }


 function island(kit,past,o,key,col){
    const [base,gold,stone,leaf,sun]=col,{x,y,z,index:i,core}=o;
    const bothFaces=(a,b,c,d,tint,glow=0)=>{
       kit.face(a,b,c,d,tint,-1,1,1,glow);kit.face(d,c,b,a,tint,-1,1,1,glow)
    };
    const w=(u,h,v)=>[x+u,y+h,z+v];
    const df=(p,q,a)=>[p[0]+a*(q[0]-p[0]),p[1]+a*(q[1]-p[1]),p[2]+a*(q[2]-p[2])];
    const pi=180/PI;
    function pillar(a,b,r,h=0){
       const dx=b[0]-a[0],dz=b[2]-a[2];
       block((a[0]+b[0])*.5,(a[2]+b[2])*.5,r,r+hypot(dx,dz),Math.atan2(dx,dz)*pi,min(a[1],b[1])-h,max(a[1],b[1])+h,'monument')
    }
    function lamp(p,strength,cool=.213){Skyline9.lamp(...p,strength,cool,.931)}
    function tier(radius,height,rise,tone,segments=22){
       for(let j=0;j<segments;j++){
          const a=j*TAU/segments,b=(j+1)*TAU/segments;
          const p=(a,t)=>w(radius*cos(a),height+t,radius*sin(a));
          const A=p(a,rise),B=p(b,rise);
          kit.face(p(b,0),p(a,0),A,B,tone);
          kit.face(w(0,height+rise,0),B,A,w(0,height+rise,0),stone);
          if(j%2===0)bothFaces(A,B,p(b,rise-.039),p(a,rise-.039),warm,1)
       }
       block(x,z,radius*1.647,radius*1.647,0,y+height,y+height+rise,'island')
    }
    tier(1.47,.727,.272,stone);tier(1.196,1,.434,base);
    const salt=0xf1e1c2,pewter=0xc4ced1,accent=i?base:gold;
    // In the lake quarter the bronze meridians are open at opposing
    // azimuths. Their ribs and upper lips follow occupied segments.
    if(key==='hearth'){
       const point=(a,d=.0,step=.0)=>{
          const theta=.27+1.26*i,v=(1.834+d)*cos(a),h=3.529+(2.148+d)*sin(a);
          return w(v*cos(theta)-step*sin(theta),h,v*sin(theta)+step*cos(theta))
       };
       for(let j=0;j<36;j++){
          const a=j*TAU/36,b=(j+1)*TAU/36;
          if(j>=5+i*6&&j<10+i*6)continue;
          const top=t=>.108+.153*(1-.58*cos(t*2));
          const A=point(a,top(a)),B=point(b,top(b)),C=point(b,-top(b)),D=point(a,-top(a));
          bothFaces(A,B,C,D,i?pewter:gold);
          for(const e of both){
             const h=side=>point(side,e*top(side),-.144);
             const l=side=>point(side,e*top(side),.144);
             bothFaces(h(a),h(b),l(b),l(a),e<0?base:gold)
          }
          const edge=(a,r)=>point(a,top(a)+.006,r);
          bothFaces(edge(a,-.058),edge(b,-.058),edge(b,.054),edge(a,.054),warm,1);
          pillar(point(a),point(b),.353,.143);
          if(j%2===0){
             const u=point(a+2*TAU/36,.264),v=point(a+2*TAU/36,-.264);
             past.face(A,u,v,D,gold);past.face(D,v,u,A,gold)
          }
          if(j%8===0)lamp(A,.761)
       }
    }else{
       const sail=key==='east',wing=key==='resort',height=sail?5.489:wing?3.968:4.613;
       const pieces=wing?2:sail?3:5;
       for(let k=0;k<pieces;k++){
          const theta=k*TAU/pieces+.953*i+(wing?.764:.161);
          const point=(t,e)=>{
             const radius=.21+(.35+i*.152)*sin(t*PI)+t*(wing?1.75:sail?.62:.792);
             const a=theta+(sail?1.387:wing?.58:1.27)*t;
             const w0=.043+.704*sin(t*PI)**.76,dx=e*w0;
             const y0=1.324+height*(sail?1-.113*k:1-.187*(k%2))*t+.53*e*sin(t*PI);
             return w(radius*cos(a)-sin(a)*dx,y0,radius*sin(a)+dx*cos(a))
          };
          for(let j=0;j<10;j++){
             const a=j/10,b=(j+1)/10;
             const L=point(a,-1),R=point(b,-1),U=point(a,1),V=point(b,1);
             const p=point(a,0),q=point(b,0);
             p[1]+=.135*sin(PI*j/10);q[1]+=.135*sin(PI*b);
             bothFaces(L,R,q,p,wing?salt:k%2?pewter:base);
             bothFaces(p,q,V,U,wing?pewter:k%2?accent:salt);
             bothFaces(df(p,L,.083),df(q,R,.083),df(q,V,.083),df(p,U,.083),sun,1);
             pillar(p,q,.19+.847*sin(PI*b),.296);
             if(j%2===0){
                const A=point(b+.1,-1),B=point(b+.1,1);
                past.face(L,A,B,U,i?base:salt);past.face(U,B,A,L,i?base:salt)
             }
          }
          if(k%2===0)lamp(point(.783,0),.861,sail?.712:.168)
       }
    }
    // Low backed signs live on the kerb, outside the swept riding lane.
    const a=PI*.5*(key==='grove'?1:0)+i*PI;
    for(const sign of both){
       const u=a+(sign<0?PI:0),dx=cos(u),dz=sin(u),radius=core-.437;
       const at=(d,h,lip=0)=>w((radius+lip)*dx-d*dz,h,(radius+lip)*dz+d*dx);
       const p=at(0,.726);
       kit.box(p[0],p[1],p[2],.078,1.158,.078,0x475358);
       block(p[0],p[2],.811,.146,(PI*.5-u)*pi,y+.725,y+2.228,'sign');
       const disc=(r,t,depth=.012)=>at(r*cos(t),1.824+r*sin(t),depth);
       for(let j=0;j<20;j++){
          const a=j*TAU/20,b=(j+1)*TAU/20;
          const o=at(0,1.824,.011);
          bothFaces(o,disc(.349,a),disc(.349,b),o,0x23689c);
          bothFaces(disc(.351,a),disc(.351,b),disc(.398,b),disc(.398,a),ivory)
       }
       for(let k=0;k<3;k++){
          const start=k*TAU/3;
          for(let j=0;j<4;j++){
            const a=start+.314*j,b=a+.314;
            bothFaces(disc(.175,a,.026),disc(.175,b,.026),disc(.228,b,.026),disc(.228,a,.026),ivory,1)
          }
          const t=start+1.229,A=disc(.11,t,.028);
          bothFaces(A,disc(.224,t+.526,.028),disc(.289,t,.028),A,ivory,1)
       }
    }
    // Curved perennial beds and spreading leaf groups. Keep the eye
    // level below the directional signs on both sides of the island.
    const green=R8.visibility(R8.group('转盘 · 低花灌木',o.owner,x,y,z),x,y,z,133);
    const bushes=R8.model(green,false);
    for(let j=0;j<52;j++){
       const a=j*2.39996+i*.217,r=1.562+.821*R8.hash(i+47,j);
       const lx=r*cos(a),lz=r*sin(a),h=.926+.319*R8.hash(j,73);
       const tips=[leaf,0x648558,0x799b6b,0x97ac63];
       for(let k=0;k<6;k++){
          const t=a+k*2.399,d=.146+.228*R8.hash(j,47+k);
          const u=d*cos(t),v=d*sin(t);
          bushes.face([lx,.712,lz],[lx+.47*u+.27*v,h,lz+.47*v-.27*u],
             [lx+u,h-.053,lz+v],[lx+.47*u-.24*v,h+.064,lz+.47*v+.24*u],tips[(j+k)%4],R8.plain)
       }
       if(j%3!==1){
          const c=j%2?sun:ivory;
          for(let n=0;n<5;n++){
             const t=TAU*n/5,dx=.106*cos(t),dz=.106*sin(t);
             bushes.face([lx,h,lz],[lx+.51*dx+.41*dz,h+.113,lz+.51*dz-.41*dx],[lx+dx,h+.168,lz+dz],
                [lx+.56*dx-.36*dz,h+.147,lz+.56*dz+.36*dx],c,R8.plain)
          }
       }
    }
    bushes.end()
 }
 // Smooth directions for a through traversal. Positive geographic X
 // keeps to the south on entry. Positive Z keeps to the west.
 function through(q,road,d,dir=1){
    if(!q.circles10)return null;
    for(let o of q.circles10){
       const h=road.orientation;
       if(road!==(h?o.n.h:o.n.v))continue;
       const axis=h?o.x:o.z,pair=o.wells.length===2;
       const along=pair&&h===(o.n.junction10.paired==='horizontal');
       const f=d-axis,D=pair?6.937:0;
       const p=o.wells[pair&&((along?f:(h?1:-1)*dir)>0)?1:0];
       const r=p.drive,v=abs(f),u=along?abs(v-D):v;
       const end=along&&v<D?D:pair?11.025:10.2;
       if(u>end)continue;
       // Tangent cubic easing between the circular segment and the
       // approach. In the twin pair a smooth saddle connects both arcs.
       const a=.516*r,z0=Math.sqrt(r*r-a*a);
       const through=along&&v<D,side=pair&&!along;
       const limit=through?2.538:0;
       const join=side?D-z0:z0,slope=(side?1:-1)*a/z0;
       let w;
       if(u<=a){
          const n=Math.sqrt(r*r-u*u);
          w=side?D-n:n
       }else{
          const t=(u-a)/(end-a);
          w=join+(limit-join)*t*t*(3-2*t)+slope*(end-a)*t*(1-t)*(1-t)
       }
       const k=road.cross+road.bend(d)+(h?1:-1)*dir*w;
       return h?{x:d,z:k,y:road.grade(d)}:{x:k,z:d,y:road.grade(d)}
    }
    return null
 }
 function map(q,path){
    for(const node of q.circles10||[])for(const w of node.wells){
       if(!w.route){
          w.route=[];
          for(let i=0;i<=32;i++)w.route.push([w.x+w.drive*cos(i*TAU/32),w.z+w.drive*sin(i*TAU/32)])
       }
       path(w.route,w.R-w.rw,'#ebbe72');
       path([[w.x-.026,w.z],[w.x+.026,w.z]],2*w.core,'#5f9274')
    }
 }
 return {places,styles,prepare,draw,through,map}
})();
