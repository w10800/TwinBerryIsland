// 澜江双堤. One survey feeds roads, public lots, contours and collision.
// The grading routine is hoisted into gradeTowns10 before land streaming.
function gradePearlBanks10(plan,tiles){
 'use strict';
 const {min,max,abs,sin,cos,hypot,floor,ceil}=Math,L=(a,b,t)=>a+(b-a)*t;
 const pin=t=>min(1,max(0,t)),S=t=>{t=pin(t);return t*t*(3-2*t)};
 const shore=(e,x)=>Province.pearl10.at(x)[e<0?'n':'s'];
 const groups={A:[],B:[],C:[],D:[],E:[],P:[]},lots=[],banks=[];
 for(const [group,x,y,z,a,w,d,bank] of [
    ["A",3708,19.7,-1370.114,-0.392578695,36,24,"N"],
    ["A",3755,17.9,-1350.089,-0.217546546,34,24,"N"],
    ["A",3799,16.4,-1337.273,-0.131728359,32,22,"N"],
    ["A",3841,15.9,-1329.21,-0.134573251,34,22,"N"],
    ["A",3887,16.3,-1325.333,-0.132838337,38,24,"N"],
    ["A",3935,17.9,-1325.64,-0.126179978,36,25,"N"],
    ["B",4192,17.4,-1304.663,0.052990783,34,24,"N"],
    ["B",4235,15.9,-1302.307,0.087077882,32,23,"N"],
    ["B",4278,15.3,-1302.242,0.077068423,35,22,"N"],
    ["B",4324,16.9,-1312.689,0.183016395,38,24,"N"],
    ["B",4371,19.3,-1329.096,0.215032733,35,24,"N"],
    ["B",4478,21.1,-1351.184,0.115862136,32,24,"N"],
    ["C",4525,20.6,-1351.071,0.032340095,37,24,"N"],
    ["C",4574,20.9,-1349.247,0.006228864,40,26,"N"],
    ["C",4620,23.4,-1350.997,0.033521886,32,22,"N"],
    ["C",4731,28.4,-1345.166,0.015750939,34,23,"N"],
    ["C",4775,29.2,-1343.278,0.04978313,35,24,"N"],
    ["C",4820,29.8,-1343.15,0.074216581,34,24,"N"],
    ["D",3766,14.3,-958.503,2.649957334,34,22,"S"],
    ["D",3825,14.1,-923.011,2.663295045,38,25,"S"],
    ["D",3883,13.4,-888.503,2.685439666,36,25,"S"],
    ["D",3944,11.3,-856.162,2.70774792,36,24,"S"],
    ["D",4003,11.4,-823.317,2.708109761,39,25,"S"],
    ["D",4064,10.4,-800.967,2.764295024,37,24,"S"],
    ["E",4293,9.1,-744.657,3.064769483,36,24,"S"],
    ["E",4345,10.1,-745.873,3.126535088,38,24,"S"],
    ["E",4389,11.3,-749.551,3.207022394,30,22,"S"],
    ["E",4513,14.9,-765.705,3.34642781,37,24,"S"],
    ["E",4564,15.5,-772.377,3.381536017,36,24,"S"],
    ["E",4651,10.3,-795.961,3.459105941,36,24,"S"],
    ["P",4012,18.35,-1315.69,-0.145936734,58,48,"N"],
    ["P",4675,26.21,-1352.264,-0.041537176,58,48,"N"],
    ["P",4181,12.85,-761.186,2.859530952,58,48,"S"]
 ]){
    const c=cos(a),s=sin(a),index=groups[group].length,e=bank==='N'?-1:1;
    const at=(u,h,v)=>new V(x+c*u+s*v,y+h,z-s*u+c*v);
    const b={id:'pb'+group+(index+1),group,index,x,y,z,a,c,s,w,d,bank,e,at};
    b.entry=at(0,0,d*.5);b.front=at(0,0,d*.5+6.713);
    groups[group].push(b);lots.push(b)
 }
 const points=(a,b,h=2.412)=>Array.from({length:ceil(abs(b-a)/h)+1},(_,i)=>L(a,b,i/ceil(abs(b-a)/h)));
 const key=(x,z)=>floor(x/288)*1024+floor(z/288);
 const patch=(left,back,right,front)=>{
    const W=(right-left)/4+1,H=(front-back)/4+1,heights=new Float32Array(W*H);
    const base=new Float32Array(W*H),mod=new Uint8Array(W*H);
    function change(x,z,rx,rz,fn){
       for(let j=max(1,floor((z-rz-back)/4));j<=min(H-2,ceil((z+rz-back)/4));j++)
       for(let i=max(1,floor((x-rx-left)/4));i<=min(W-2,ceil((x+rx-left)/4));i++){
          const k=i+j*W,u=i*4+left,v=j*4+back;
          if(!mod[k]){base[k]=groundY(u,v);mod[k]=1}
          heights[k]=fn(u,v,heights[k]+base[k],base[k])-base[k]
       }
    }
    const commit=()=>{
       const row={left,back,W,H,heights};
       for(let i=floor(left/288);i<=floor(right/288);i++)for(let j=floor(back/288);j<=floor(front/288);j++){
          const k=i*1024+j;if(!tiles.has(k))tiles.set(k,[]);
          tiles.get(k).unshift(row)
       }
    };
    return {change,commit}
 };
 const hub=plan.towns.find(a=>a.key==='aero'),work=plan.towns.find(a=>a.key==='work');
 const townEnd=hub.ways10.ends.find(a=>!a.r.orientation&&!a.r.j&&a.side>0);
 const workEnd=work.ways10.ends.find(a=>a.r.orientation&&a.r.j===-1&&a.side<0);
 const atLimit=(a,x)=>{
    let j=0;while(j<a.length-2&&a[j+1].x<x)j++;
    const p=a[j],q=a[j+1];
    return [p,q,pin((x-p.x)/(q.x-p.x))]
 };
 const mixHeight=(p,q,t)=>L(p.y,q.y,t);
 const fixedHeights=(nodes,x)=>{
    const [p,q,t]=atLimit(nodes,x),s=pin((x-p.x-3.44)/(q.x-p.x-6.88));
    return L(p.y,q.y,.715*s+.285*S(s))
 };
 const LW=6.28,UW=3.881;
 const bankAt=(bank,x)=>{
    const [p,q,t]=atLimit(bank.rows,x);
    return {x,ly:L(p.ly,q.ly,t),lz:L(p.lz,q.lz,t),uy:L(p.uy,q.uy,t),uz:L(p.uz,q.uz,t),e:bank.e}
 };
 for(const e of [-1,1]){
    const north=e<0;
    const dock=north?[4060,-1247.264]:[4592,-838.207];
    const gate=[4435,north?-1302:-782];
    const slots=lots.filter(p=>p.e===e);
    const controls=slots.map(b=>({x:b.front.x,y:b.y,r:e*(b.front.z-shore(e,b.front.x))}));
    const stages=north?[[3670,19.9,62],[4118,18.03,68],[4435,20.28,76],[4850,30.74,39]]:
       [[3670,14.731,56],[4118,11.568,63],[4435,13.185,67],[4803,14.25,47],[4850,16.245,51]];
    for(const [x,y,r] of stages)controls.push({x,y,r});
    controls.sort((a,b)=>a.x-b.x);
    const links=north?[[3682,3934],[4170,4398],[4477,4840]]:[[3683,3894],[4068,3909],[4216,4403],[4470,4711],[4847,4720]];
    const ramps=links.map(([a,b])=>({a,b,lo:min(a,b),hi:max(a,b),path:[]}));
    const stairs=[4118,4435];
    const survey=x=>{
       const [p,q,t]=atLimit(controls,x),d=abs(x-gate[0]),B=shore(e,x);
       let offset=L(p.r,q.r,.73*t+.27*S(t));
       let uy=fixedHeights(controls,x),uz=B+e*offset;
       const dgate=S((63-d)/43);
       const dport=S((31-abs(x-dock[0]))/23);
       const park=S((28-abs(x-4118))/19);
       const gateFlat=S((23-d)/14);
       let ly=3.64+.7*S((117-d)/87);
       let lz=L(B+e*(15.24+.648*sin(x*.071)),gate[1]+e*LW,dgate);
       lz=L(lz,dock[1]+16*e,dport);
       lz=L(lz,shore(e,4118)+e*15.12,park);
       for(const [X,Y,R] of stages){
          if(X!==4118&&X!==4435)continue;
          const t=X===4118?park:gateFlat;
          uz=L(uz,shore(e,X)+e*R,t);uy=L(uy,Y,t)
       }
       // Stop the upper promenade at the sightline of every façade.
       for(let b of slots){
          const d=x-b.entry.x;
          if(abs(d)>b.w*.5*abs(b.c)+6)continue;
          const front=b.entry.z-b.s/b.c*d;
          const cap=front-e*(UW+1.84);
          if((uz-cap)*e>0)uz=L(uz,cap,S((b.w*.5*abs(b.c)+6-abs(d))/5.63))
       }
       const gap=e*(uz-lz)-LW-UW;
       if(gap<5.87)lz-=e*(5.87-gap);
       return {x,ly,lz,uy,uz,e}
    };
    const knots=new Set(points(3670,4850,2.93));
    for(const b of slots){
       for(let j of [-1,0,1]){knots.add(b.entry.x+j*3.19);knots.add(b.front.x+j*3.52)}
    }
    for(const x of stairs)for(let side of [-1,1])for(let h of [0,3.117,6.582,10.641])knots.add(x+side*h);
    for(const x of [dock[0],gate[0]])for(let side of [-1,1])for(let h of [0,5,7.61,11.4,18.178])knots.add(x+side*h);
    for(const r of ramps){
       const count=abs(r.a-r.b);
       const dir=Math.sign(r.b-r.a);r.start=survey(r.a+4*dir);r.end=survey(r.b-4*dir);
       for(let x of [r.lo,r.lo+2.36,r.lo+4,r.hi-4,r.hi-2.36,r.hi])knots.add(x);
       r.grade=abs(r.end.uy-r.start.ly)/(count-8)
    }
    const rows=[...knots].sort((a,b)=>a-b).filter((x,i,a)=>!i||x-a[i-1]>.027).map(x=>{
       const p=survey(x);
       const r=ramps.find(r=>x>=r.lo&&x<=r.hi);
       if(r){
          const l=abs(r.a-r.b),s=pin((abs(x-r.a)-4)/(l-8));
          const z1=p.lz+e*(LW+1.941),z2=p.uz-e*(UW+1.941);
          p.rz=L(z1,z2,S(s));p.ry=L(r.start.ly,r.end.uy,s);
          if(s===0)p.ry=p.ly;
          if(s===1)p.ry=p.uy;
          p.ramp=r;if(abs(x-r.a)>2.181&&abs(x-r.b)>2.181)r.path.push({x,z:p.rz,y:p.ry})
       }
       return p
    });
    for(let r of ramps)if(r.a>r.b)r.path.reverse();
    const bank={e,slots,dock,gate,ramps,stairs,rows,LW,UW};
    const center=(x,upper)=>{const p=bankAt(bank,x);return {x,y:upper?p.uy:p.ly,z:upper?p.uz:p.lz}};
    bank.center=center;banks.push(bank);
    for(const b of slots){
       b.axis=center(b.entry.x,true);
       b.path=[b.entry,b.axis]
    }
 }
 const [north,south]=banks;
 const axisEnd=north.center(4118,true);
 const city=[{x:hub.x,y:hub.G,z:townEnd.z},{x:hub.x,y:hub.G+.013,z:townEnd.z+2.413}];
 for(let z of points(city[1].z,axisEnd.z,2.671).slice(1)){
    const t=S((z-city[1].z-4)/(axisEnd.z-city[1].z-11));
    city.push({x:hub.x,y:L(hub.G+.013,axisEnd.y,t),z})
 }
 const tail=south.center(4850,true);
 const airport=[tail,{x:4885,y:17.38,z:-898},{x:4928,y:18.731,z:-909},
    {x:4972,y:20.13,z:-905},{x:5019,y:20.677,z:-889},{x:5068,y:20.017,z:-866},
    {x:5137,y:18.988,z:-856},{x:5163,y:18.855,z:-844},{x:5172,y:18.842,z:-817},
    {x:workEnd.x-1.45,y:work.G+.028,z:workEnd.z}];
 const curve=new T.CatmullRomCurve3(airport.map(p=>new V(p.x,p.y,p.z)),false,'centripetal');
 curve.arcLengthDivisions=444;
 const connector=curve.getSpacedPoints(ceil(curve.getLength()/2.442)).map((p,i,src)=>{
    const a=src[max(i-1,0)],b=src[min(i+1,src.length-1)],d=hypot(b.x-a.x,b.z-a.z);
    return {x:p.x,y:p.y,z:p.z,nx:(b.z-a.z)/d,nz:(a.x-b.x)/d}
 });
 const data={banks,lots,groups,city,connector};
 gradePearlBanks10.current=data;
 // Keep the natural river edge, islands, existing bridge wells and town
 // platforms. Earth below the deck is benched in the existing 4m grid.
 for(const bank of banks){
    const {e,rows,slots}=bank;
    const {change,commit}=e<0?patch(3640,-1468,4880,-1216):patch(3640,-1124,5200,-644);
    for(let i=0;i<rows.length;i++){
       const a=rows[i],b=rows[min(i+1,rows.length-1)];
       if(a===b)continue;
       const start=a.x,end=b.x;
       const range=min(a.lz,b.lz,a.uz,b.uz),last=max(a.lz,b.lz,a.uz,b.uz);
       change((start+end)/2,(range+last)/2,(end-start)/2,(last-range)/2+19,(u,v,h,raw)=>{
          if(u<start||u>end)return h;
          const t=(u-start)/(end-start),lz=L(a.lz,b.lz,t),ly=L(a.ly,b.ly,t),uz=L(a.uz,b.uz,t),uy=L(a.uy,b.uy,t);
          const l=e*(v-lz),d=e*(v-uz);
          if(l<-LW-2||d>21)return h;
          const fraction=pin((l-LW)/max(1,l-d-LW-UW));
          const bank=L(ly-.377,uy-.367,fraction);
          if(d<UW+.6)return min(raw,bank);
          return L(uy-.44,raw,S((d-UW)/15.4))
       })
    }
    // Geometry is surveyed first. Keep natural soil out of each slab and
    // taper a landward apron beyond its foundation.
    for(const b of slots){
       change(b.x,b.z,51,51,(x,z,y)=>{
          const u=(x-b.x)*b.c-(z-b.z)*b.s,v=(x-b.x)*b.s+(z-b.z)*b.c;
          const gap=max(0,abs(u)-b.w*.5,-v-b.d*.5,v-b.d*.5-1.173);
          if(gap>15)return y;
          return L(b.y-.216,y,S((gap-5.78)/9.11))
       })
    }
    function lid(x,z,y,w,d){
       change(x,z,w,d,(u,v,old)=>min(old,y-.256))
    }
    for(let i=0;i<rows.length;i++){
       const p=rows[i],q=rows[max(0,i-1)],cx=(p.x+q.x)*.5,range=(p.x-q.x)*.5;
       lid(cx,(q.lz+p.lz)/2,min(q.ly,p.ly),range+.16,LW+.18+.5*abs(q.lz-p.lz));
       lid(cx,(q.uz+p.uz)/2,min(q.uy,p.uy),range+.16,UW+.29+.5*abs(q.uz-p.uz));
       if(p.ramp&&p.ramp===q.ramp)lid(cx,(q.rz+p.rz)*.5,min(q.ry,p.ry),range+.11,2.11+.5*abs(q.rz-p.rz))
    }
    for(const b of slots){
       change(b.x,b.z,46,46,(x,z,y)=>{
          const u=(x-b.x)*b.c-(z-b.z)*b.s,v=(x-b.x)*b.s+(z-b.z)*b.c;
          return abs(u)<=b.w*.5+6.02&&abs(v)<=b.d*.5+6.02?min(y,b.y-.184):y
       })
    }
    // A graded shelf can cross a coarse triangle where a switchback
    // ends. Bound all four supporting ground knots by the lower edge
    // of that bay, including the first four metres of its neighbour.
    const bankTop=(p,z,ramp)=>{
       const u=(z-p.lz)*e-LW,v=(p.uz-z)*e-UW;
       if(u<=0)return p.ly;if(v<=0)return p.uy;
       if(!ramp)return L(p.ly,p.uy,u/(u+v));
       const dx=e*(z-p.rz);
       if(dx< -1.921)return L(p.ly,p.ry,u/(u-dx-1.921));
       if(dx>1.921)return L(p.ry,p.uy,(dx-1.921)/(v+dx-1.921));
       return p.ry
    };
    for(let i=1;i<rows.length;i++){
       const a=rows[i-1],b=rows[i],ramp=a.ramp&&a.ramp===b.ramp;
       const low=min(a.lz,b.lz,a.uz,b.uz),high=max(a.lz,b.lz,a.uz,b.uz);
       change(.5*(a.x+b.x),.5*(low+high),.5*(b.x-a.x)+.065,.5*(high-low)+.216,(x,z,h)=>{
          const edge=z-4.16*e;
          return min(h,bankTop(a,edge,ramp)-.14,bankTop(b,edge,ramp)-.14)
       })
    }
    if(e<0){
       for(const [j,p] of city.entries())if(p.z>townEnd.z+9){
          const t=pin((j-5)/(city.length-11)),span=6.591+14.831*sin(Math.PI*t)**2;
          change(p.x,p.z,span+10,2.334,(u,v,before)=>{
             const edge=abs(u-p.x)-span;
             return min(before,L(p.y-.447,before,S((edge-4.23)/6.36)))
          })
       }
    }else{
       for(const p of connector)if(p.x<5164||p.z<-803)lid(p.x,p.z,p.y,3.75,3.75)
    }
    if(typeof serviceAlignments10==='function')serviceAlignments10(bank,change);
    commit()
 }
 return data
}


// Upper commercial terraces, continuous cycle promenade and river stairs.
const PearlBanks10=(()=>{
 'use strict';
 const plan=gradePearlBanks10.current;
 if(!plan)throw Error('请在 gradeTowns10 中先接入 gradePearlBanks10(plan,tiles)');
 const {banks,lots,groups,city,connector}=plan;
 const {group,model,hash,lerp:L,travertine:stone,frameMat:rock,plain,brushed:metal,ipe:wood,oak,asphalt,luminous:lit}=R8;
 const root=group('澜江 · 双堤与云帆轴',scene),roads=[],landings=[],stairs=[],lights=[],piers=[],trees=[];
 const sides=[-1,1],slate=0x38505b,teal=0x2d7979,oyster=0xdacbb3,ash=0x9e9c8d,
   salt=0xf0e6cb,warm=0xffda91,brass=0xb49062,cedar=0x916649,moss=0x64805d;
 const obj=a=>({x:a[0],y:a[1],z:a[2]});
 const row=p=>[p.x,p.y,p.z],up=(p,d)=>[p[0],p[1]+d,p[2]];
 const mix=(a,b,f)=>[L(a[0],b[0],f),L(a[1],b[1],f),L(a[2],b[2],f)];
 const segment=(a,b)=>hypot(a[0]-b[0],a[2]-b[2]);
 const key=(x,z)=>Math.floor(x/12)*2048+Math.floor(z/12),ways=new Map();
 const accessKey=(x,z)=>Math.floor(x/48)*512+Math.floor(z/48),zones=new Map();
 function reserve(x,z,d){
    const id=accessKey(x,z);if(!zones.has(id))zones.set(id,[]);
    zones.get(id).push({x,z,d})
 }
 function reserved(x,z,r=0){
    if(x<3580-r||x>5260+r||z< -1492-r||z> -641+r)return false;
    const id=accessKey(x,z),n=max(1,Math.ceil((r+22)/48));
    for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
       const group=zones.get(id+i*512+j);
       if(group)for(const p of group)if((x-p.x)**2+(z-p.z)**2<=(p.d+r)**2)return true
    }
    return false
 }
 function route(name,pts,width=4,style='pedestrian'){
    const data={name,pts,width,style,length:0};
    for(let j=0;j<pts.length;j++){
       const p=pts[j];if(j)data.length+=hypot(p.x-pts[j-1].x,p.z-pts[j-1].z);
       if(j%2===0)reserve(p.x,p.z,width*.5+3.813)
    }
    roads.push(data);return data
 }
 function register(a,b,c,d){
    const u=b[0]-a[0],v=b[2]-a[2],w=c[0]-a[0],r=c[2]-a[2];
    const det=u*r-v*w;if(abs(det)<1e-8)return;
    const t={x:a[0],z:a[2],y:a[1],u,v,w,r,h:b[1]-a[1],b:c[1]-a[1],inv:1/det};
    for(let i=Math.floor(min(a[0],b[0],c[0])/12);i<=Math.floor(max(a[0],b[0],c[0])/12);i++)
    for(let j=Math.floor(min(a[2],b[2],c[2])/12);j<=Math.floor(max(a[2],b[2],c[2])/12);j++){
       const id=i*2048+j;if(!ways.has(id))ways.set(id,[]);ways.get(id).push(t)
    }
 }
 function pathY(x,z){
    const list=ways.get(key(x,z));
    if(list)for(const f of list){
       const u=x-f.x,v=z-f.z,a=(u*f.r-v*f.w)*f.inv,b=(f.u*v-f.v*u)*f.inv;
       if(a>=-.0001&&b>=-.0001&&a+b<=1.0001)return f.y+f.h*a+f.b*b
    }
    return null
 }
 function tyre(x,z,y){
    const h=pathY(x,z);
    if(h===null||h<y||h-y>.155)return false;
    const foot=Skins10.support(x,z,y+.155,.166,y);
    return abs(foot-h)<.028&&foot>y&&!solidAtFoot(x,z,foot,.166,1.22)
 }
 const pavement=Skins10.create(0,0,0,.253);
 const distant=[];
 const medium=[],close=[];
 const alcoves=[[[3758,21],[3946,16],[4118,19],[4296,22],[4696,19]],
     [[3823,16],[4010,22],[4118,17],[4309,18],[4774,19]]];
 const sheltered=(e,x)=>alcoves[e<0?0:1].some(([u,w])=>abs(x-u)<w-.87);

 function batches(x,y,z,name,reach=352){
    const m=model(R8.visibility(group(name,root),x,y,z,reach),false);
    const f=model(R8.visibility(group(name+' · 细部',root),x,y,z,reach*.631),false);
    medium.push(m);close.push(f);return {m,f}
 }
 function deck(m,a,b,c,d,col,mat=stone,skin=pavement,canRide=true){
    m.face(a,b,c,d,col,mat);
    if(skin){skin(a,b,c,d);if(canRide){register(a,b,c);register(a,c,d)}}
 }
 function wall(m,a,b,low,col=ash,mat=rock){
    const c=[b[0],low,b[2]],d=[a[0],low,a[2]];
    m.face(a,b,c,d,col,mat)
 }
 function retaining(m,a,b,h,col=ash){
    m.face(a,b,up(b,-h),up(a,-h),col,rock);
    if(h>.45)m.face(up(a,-.138),up(b,-.138),up(b,-.193),up(a,-.193),brass,metal)
 }
 const physical=(a,b,lo,hi,width=.114,kind='rail')=>{
    const x=(a[0]+b[0])*.5,z=(a[2]+b[2])*.5;
    block(x,z,width,segment(a,b)+.028,Math.atan2(b[0]-a[0],b[2]-a[2])/rad,lo,hi,kind)
 };
 function rail(m,f,a,b,j,high=1.066){
    if(segment(a,b)<.027)return;
    const p=up(a,high),q=up(b,high);
    physical(a,b,min(a[1],b[1])-.079,max(a[1],b[1])+high);
    m.face(p,q,up(q,-.091),up(p,-.091),slate,metal);
    m.face(up(p,-.094),up(q,-.094),up(q,-.128),up(p,-.128),warm,lit);
    if(segment(a,b)>.84){
       const span=segment(a,b),dx=(b[0]-a[0])/span,dz=(b[2]-a[2])/span;
       const side=(v,d)=>[v[0]-d*dz,v[1],v[2]+d*dx];
       const along=(v,d)=>[v[0]+d*dx,v[1],v[2]+d*dz];
       m.face(side(a,-.048),side(a,.048),side(p,.048),side(p,-.048),slate,metal);
       m.face(along(a,-.048),along(a,.048),along(p,.048),along(p,-.048),slate,metal);
       f.face(side(p,-.056),side(p,.056),side(q,.056),side(q,-.056),cedar,wood);
       for(let h of [.35,.691])f.face(up(a,h),up(b,h),up(b,h+.024),up(a,h+.024),brass,metal);
       if(j%6===0)f.panel(p[0],p[1]+.064,p[2],.142,.112,.141,warm,lit)
    }
 }
 function stripe(m,p,q,tone,thickness=.071,mat=metal,dx=0,dz=1){
    const f=(p,h)=>[p[0]+dx*h,p[1]+.014,p[2]+dz*h];
    const k=thickness*.5;
    m.face(f(p,k),f(q,k),f(q,-k),f(p,-k),tone,mat)
 }
 function lamp(m,f,x,y,z,h=3.786){
    const b=y-.043;
    m.panel(x,b+h*.466,z,.114,h*.932,.114,slate,metal);
    m.panel(x,b+h*.879,z,.183,h*.141,.182,warm,lit);
    m.panel(x,b+h*.963,z,.273,.117,.257,brass,metal);
    f.disc(x,y+.187,z,.143,.389,slate,metal,8);
    block(x,z,.196,.196,0,y-.06,y+h,'post');
    Skyline9.lamp(x,y+h*.882,z,.689,.198,.976);lights.push({x,y,z,h})
 }
 const band=(p,t)=>[p.x,p.ly,p.lz+p.e*t],top=(p,t)=>[p.x,p.uy,p.uz+p.e*t];
 const ramp=(p,t)=>[p.x,p.ry,p.rz+p.e*t];
 function build(bank){
    const {rows,e,gate,dock,LW,UW,ramps,center}=bank,north=e<0;
    const title=north?'北岸 · 云帆':'南岸 · 汀兰';
    route(title+'滨江步道',rows.map(o=>obj(band(o,0))),2*LW,'cycle');
    route(title+'商街',rows.map(o=>obj(top(o,0))),2*UW,'street');
    const style=north?0xabc1b4:0xc3b69a;
    for(const p of ramps){
       const a=p.path[0],b=p.path.at(-1),l=center(a.x,false),t=center(b.x,true);
       route(title+'无障碍坡道',[l,...p.path,t],3.758,'ramp')
    }
    let m,f,section,far;
    const cut=(x,u,w)=>abs(x-u)<w;
    const open=x=>cut(x,gate[0],7.42)||cut(x,dock[0],5.03)||sheltered(e,x);
    for(let j=0;j+1<rows.length;j++){
       const a=rows[j],b=rows[j+1],x=(a.x+b.x)*.5,i=Math.floor((x-3670)/147.5);
       if(!section||section.id!==i){
          const t=center(3670+(i+.5)*147.5,true);
          section=batches(t.x,t.y-5,t.z-e*22,title+' · '+(i+1),517);section.id=i;m=section.m;f=section.f;
          far=model(R8.visibility(group(title+' · 远堤',root),t.x,t.y-5,t.z-e*22,2164,517),false);distant.push(far)
       }
       const low=(from,to,c,mat)=>deck(m,band(a,from),band(b,from),band(b,to),band(a,to),c,mat);
       low(-LW,-1.813,oyster,stone);low(-1.813,1.813,north?0x4e8b89:0x8e6654,asphalt);low(1.813,LW,style,stone);
       for(let t of [-1.81,1.81])stripe(m,band(a,t),band(b,t),salt,.087,plain);
       if(j%3)stripe(f,band(a,0),band(b,0),0xf8e097,.062,plain);
       const service=typeof servicePaving10==='function'&&servicePaving10(bank,j,m,f,deck,top,stripe);
       if(!service)deck(m,top(a,-UW),top(b,-UW),top(b,UW),top(a,UW),j%9===0?0xb5ad99:0xc8c1b1,stone);
       for(let t of [-UW+.197,UW-.179])if(t<0||!service)stripe(m,top(a,t),top(b,t),brass,.119);
       const l0=band(a,LW),l1=band(b,LW),t0=top(a,-UW),t1=top(b,-UW);
       const q0=band(a,-LW),q1=band(b,-LW);
       wall(m,q0,q1,.093,ash);
       if(b.x-a.x>.046)physical(q0,q1,.097,min(a.ly,b.ly)-.13,.104,'revetment');
       const f0=band(a,-LW-.029),f1=band(b,-LW-.029);
       m.face(up(f0,-.091),up(f1,-.091),up(f1,-.268),up(f0,-.268),brass,metal);
       if(!open(x))rail(m,f,q0,q1,j);
       for(const p of [a,b]){
          if(!p.ramp||(p===a?p.ramp===b.ramp:p.ramp===a.ramp))continue;
          if(abs(p.x-p.ramp.a)>.101&&abs(p.x-p.ramp.b)>.101)continue;
          const lower=band(p,LW),upper=top(p,-UW);
          const contact=abs(p.x-p.ramp.a)<.101?ramp(p,1.921):ramp(p,-1.921);
          m.face(lower,contact,upper,lower,0x8b806c,rock);
          const t=(contact[2]-lower[2])/(upper[2]-lower[2]),end=mix(lower,upper,t);
          for(let from of [lower,upper]){
             for(let j=0;j<8;j++){
                const u=mix(from,contact,j/8),v=mix(from,contact,(j+1)/8),Y=L(from[1],end[1],(j+.5)/8);
                physical(u,v,min(Y,(u[1]+v[1])*.5)-.057,max(Y,(u[1]+v[1])*.5)+.018,.093,'retaining')
             }
          }
       }
       const isStair=bank.stairs.some(u=>abs(x-u)<3.117);
       const gap=(p,q,v,w)=>{
          const dz=.5*(abs(p[2]-w[2])+abs(q[2]-v[2]));
          const h=.5*(abs(p[1]-w[1])+abs(q[1]-v[1]));
          const lush=dz>h*1.18;
          deck(m,p,q,v,w,lush?(north?0x749768:0x80955c):north?0xb1b09d:0xc6b697,quayFinish10(lush?plain:rock,lush),pavement,false);
          if(!lush&&h>1.03){
             for(let k of [.23,.595,.86]){
                const u=mix(p,w,k),t=mix(q,v,k);
                const A=up(u,.026),B=up(t,.026);
                m.face(A,B,up(B,.126),up(A,.126),k===.595?brass:0x73786d,metal)
             }
          }
       };
       if(a.ramp&&a.ramp===b.ramp){
          const r=a.ramp,RL=1.921;
          const A=ramp(a,-RL),B=ramp(b,-RL),C=ramp(b,RL),D=ramp(a,RL);
          gap(l0,l1,B,A);gap(D,C,t1,t0);
          deck(m,A,B,C,D,north?0xb2a890:0xac8260,north?stone:wood);
          const d=min(abs(x-r.a),abs(x-r.b));
          if(d>4.98){
             rail(m,f,A,B,j);rail(m,f,D,C,j+1);
             if(abs(l0[1]-A[1])>1.12)rail(m,f,l0,l1,j);
             if(abs(t0[1]-D[1])>1.12)rail(m,f,t0,t1,j)
          }else{
             stripe(m,A,B,salt,.27,plain);
             stripe(m,D,C,salt,.27,plain)
          }
       }else if(!isStair){
          gap(l0,l1,t1,t0);
          if(!bank.stairs.some(u=>abs(x-u)<3.774)){
             if(abs(a.uy-a.ly)>1.045)rail(m,f,t0,t1,j);
             if(abs(a.uy-a.ly)>2.15)rail(m,f,l0,l1,j)
          }
       }
       // The far silhouette is a simpler continuous strip, with the
       // retaining course reaching the original bank at the water.
       far.face(q0,q1,band(b,-1.813),band(a,-1.813),style,plain);
       far.face(band(a,-1.813),band(b,-1.813),band(b,1.813),band(a,1.813),north?0x4e8b89:0x996553,plain);
       far.face(band(a,1.813),band(b,1.813),l1,l0,style,plain);
       far.face(l0,l1,t1,t0,0x6e8055,plain);
       far.face(t0,t1,top(b,UW),top(a,UW),service?0x817d76:0xc2b79f,plain);
       wall(far,q0,q1,.097,ash);
       if((j%2===0||b.x-a.x>1.4)&&!isStair){
          const xz=(pt,v)=>[pt.x,pt.ly+.012,pt.lz+v*e];
          const edge=xz(a,-5.65),rear=xz(a,5.671);
          f.face(edge,rear,[rear[0]+.016,rear[1],rear[2]],[edge[0]+.016,edge[1],edge[2]],0x958873,plain)
       }
    }
    for(let x of bank.stairs){
       const l=center(x,false),h=center(x,true),start=l.z+e*LW,end=h.z-e*UW;
       const count=Math.ceil(abs(h.y-l.y)/.16),rise=(h.y-l.y)/count,run=(end-start)/count;
       const {m,f}=batches(x,(h.y+l.y)/2,(h.z+l.z)/2,title+' · 仪式阶',334);
       const line=[l,{x,y:l.y,z:start}];
       for(let j=0;j<count;j++){
          const y=l.y+(j+1)*rise,z=start+(j+.5)*run;
          m.panel(x,y-.154,z,6.244,.308,abs(run)+.002,j%7?oyster:salt,stone);
          block(x,z,6.233,abs(run)+.003,0,y-.308,y,'slab');
          f.panel(x,y+.003,z-e*.293*abs(run),5.867,.008,.039,brass,metal);
          if(j%6===0)f.panel(x,y-.065,z-run*.5,5.681,.031,.019,warm,lit);
          line.push({x,y,z})
       }
       for(let s of sides){
          const X=x+2.982*s;
          for(let j=0;j<count;j+=5){
             const k=min(j+5,count);
             rail(m,f,[X,l.y+rise*j,start+run*j],[X,l.y+rise*k,start+run*k],j)
          }
       }
       line.push(h);stairs.push(route(title+'观江台阶',line,6.23,'stairs'))
    }
    for(let x of [gate[0],dock[0]]){
       const g=x===gate[0],w=g?18.177:5,y=g?4.34:3.24,z=g?gate[1]:dock[1],mid=center(x,false),inner=mid.z-e*LW;
       const {m,f}=batches(x,y,z,g?'虹桥广场':'水上客运站前',456);
       const origin={x,y,z},link=[{x:mid.x,y:mid.y,z:mid.z},{x,y:mid.y,z:inner}];
       if(!g){
          const R=(dz,dx=0)=>[x+dx,L(mid.y,y,min(1,dz/.861)),L(inner,z,dz)];
          for(let t of [0,.861]){
             const b=t?1:.861;
             const p=R(t,-w),q=R(t,w),v=R(b,w),u=R(b,-w);
             deck(m,p,q,v,u,cedar,wood);
             wall(m,u,v,-.121);
             for(let s of sides){rail(m,f,R(t,s*w),R(b,s*w),4);wall(m,R(t,s*w),R(b,s*w),-.146)}
             link.push(obj(R(b)))
          }
       }else{
          // The join is deliberately level across the entire bridge width.
          for(let s of sides){
             const X=x+s*12.924;
             m.panel(X,y+.048,z+e*3.076,8.67,.102,5.914,0xb69b77,stone);
             for(let j of [-1,1])m.panel(X+j*3.271,y+.138,z+e*3.076,.142,.069,5.299,warm,lit)
          }
       }
       link.push(origin);
       const name=(north?'云帆':'汀兰')+(g?'桥头广场':'滨水站');
       route(name,link,2*w,'gate');
       landings.push({name,north,bridge:g,point:origin,mid,link})
    }
 }
 banks.forEach(build);



 function ribbon(path,w,label,detail=true){
    const surface=Skins10.create(0,0,0,.271);
    let m,f;
    const edge=(p,s)=>[p.x+p.nx*s,p.y,p.z+p.nz*s];
    for(let j=0;j<path.length-1;j++){
       const a=path[j],b=path[j+1],A=edge(a,-w),B=edge(b,-w),C=edge(b,w),D=edge(a,w);
       if(!(j%57)){
           const p=path[min(j+28,path.length-1)],q=batches(p.x,p.y,p.z,label,484);m=q.m;f=q.f
       }
       deck(m,A,B,C,D,detail?0xbbab94:0xe5d8ba,stone,surface);
       for(let side of sides){
          const u=edge(a,side*(w-.089)),v=edge(b,side*(w-.089));
          stripe(m,u,v,brass,.148,metal,a.nx,a.nz);
          retaining(m,u,v,1.622);
          if(j>2&&j<path.length-3&&detail&&!(side>0&&a.estuaryExit))rail(m,f,u,v,j)
       }
       const mid=[a.x,a.y,a.z],end=[b.x,b.y,b.z];
       if(detail||j%2===0)stripe(m,mid,end,salt,detail?.088:.214,plain,a.nx,a.nz)
    }
    return route(label,path,2*w,'connector')
 }
 // The town-facing entrance opens onto the undisturbed centre of the
 // existing south kerb. The flanking garden is clear of the old guide.
 for(let p of city){p.nx=1;p.nz=0}
 ribbon(city,6.218,'云帆大道 · 滨江轴',false);
 // A stone crosswalk on the plaza side of the street end. Turnaround
 // traffic can use every lane up to the last station without sharing a
 // line with pedestrians on the way to the north bank or the flower hall.
 const esplanade=city[0],forecourt=batches(esplanade.x,esplanade.y,esplanade.z,'云帆花埠 · 步行接驳',231);
 for(const side of sides){
    const p=(u,v)=>[esplanade.x+u*side,esplanade.y+.018,esplanade.z+v];
    for(let k=0;k<5;k++){
       const a=6.213+(24-6.213)*k/5,b=6.213+(24-6.213)*(k+1)/5;
       deck(forecourt.m,p(a,0),p(a,3.79),p(b,3.79),p(b,0),k%2?0xe4d7c4:0xe7dcca,stone);
       reserve(esplanade.x+(a+b)*side*.5,esplanade.z+1.9,2.73)
    }
    for(const v of [.117,.272,3.61])stripe(forecourt.m,p(6.213,v),p(23.969,v),brass,.065,metal);
    retaining(forecourt.m,p(6.213,3.79),p(24,3.79),.426);
    retaining(forecourt.m,p(24,3.79),p(24,0),.426)
 }
 function cityWalk(district){
    const {x,y,z}=esplanade;
    return [
       {x:x+21.47,z:district.z,y:district.y},
       {x:x+21.47,z:district.z+5.43,y:district.y},
       {x:x+22.15,z:z-2,y},{x:x+22.15,z:z+1.885,y:y+.018},
       {x:x+5.05,z:z+1.885,y:y+.013},{x:x+3.87,y:city[1].y,z:city[1].z}
    ]
 }
 for(let p of connector.slice(0,2)){p.nx=0;p.nz=-1}
 ribbon(connector,3.17,'榕湾 · 工场西街联络线');
 const porches=new Map();
 function house(b){
    const bank=b.e<0?banks[0]:banks[1];
    const {x,y,z,w,d,a,at}=b,e=b.e;
    const id=e*(1+Math.floor((x-3660)/165));
    if(!porches.has(id))porches.set(id,batches(x,y,z,'滨江地台 · '+b.id,511));
    const {m,f}=porches.get(id);
    const plate=(u,v)=>row(at(u,0,v));
    const hw=w*.5+.291,rd=d*.5+.288;
    const corners=[plate(-hw,rd),plate(hw,rd),plate(hw,-rd),plate(-hw,-rd)];
    m.face(...corners,b.group==='P'?0xd5c3a2:0xd6c6ae,stone);
    block(x,z,hw*2,rd*2,a/rad,y-.413,y,'slab');
    for(let j=0;j<4;j++){
       const p=corners[j],q=corners[(j+1)%4],n=Math.ceil(segment(p,q)/3.4);
       for(let k=0;k<n;k++){
          const A=mix(p,q,k/n),B=mix(p,q,(k+1)/n);
          const low=min(y-.42,groundY(A[0],A[2])-.318,groundY(B[0],B[2])-.318);
          wall(m,A,B,low,0x907e6c);
          if(y-low>1.12)physical(A,B,low,y-.164,.168,'retaining')
       }
    }
    const width=b.group==='P'?8.72:4.43;
    const apron=Skins10.create(0,0,0,.21);
    const u=b.entry.x;
    const cuts=[u-width,u+width,...bank.rows.map(r=>r.x).filter(x=>abs(x-u)<width)].sort((a,b)=>a-b);
    const edge=x=>{
       const p=bank.center(x,true);
       return [x,p.y,p.z+e*bank.UW]
    };
    const door=x=>[x,y,b.entry.z-(x-u)*b.s/b.c-e*.21];
    for(let j=1;j<cuts.length;j++){
       const a=cuts[j-1],c=cuts[j],A=door(a),D=edge(a),B=door(c),C=edge(c);
       if(c-a<.00001)continue;
       deck(m,A,B,C,D,b.group==='P'?salt:0xccb494,stone,apron);
       stripe(m,mix(A,D,.281),mix(B,C,.281),brass,.072,metal);
       if(j===1)retaining(m,A,D,.643);
       if(j===cuts.length-1)retaining(m,B,C,.643)
    }
    for(let i of sides){
       const X=u+i*(width-.457),p=mix(door(X),edge(X),.518);
       if(b.group==='P')lamp(m,f,p[0],p[1],p[2],3.013);
       else{
          m.panel(p[0],p[1]+.346,p[2],.16,.764,.22,slate,metal);
          m.panel(p[0],p[1]+.771,p[2],.18,.142,.211,warm,lit);
          block(p[0],p[2],.17,.222,0,p[1]-.15,p[1]+.83,'post')
       }
    }
    for(let i of [-1,0,1])for(let j of [-1,0,1]){
       const p=at(w*.363*i,0,d*.356*j);reserve(p.x,p.z,b.group==='P'?17:12)
    }
    route(b.id+' · 入场',b.path,2*width,'door')
 }
 lots.forEach(house);
 if(typeof serviceForecourt10==='function')serviceForecourt10(banks,deck,rail,batches,reserve);


 // Recessed river rooms. Their landing is the exact outer edge of the
 // paved walk. Curved decks stop on shore, preserving the navigation lane.
 const flora=landscapeGroup('澜江 · 绿岸',2010);
 const view=(p,seat,direction,title)=>{
    const s={kind:'lakeRest100',title,zoom:0};
    s.buttons=[['KeyC',()=>s.zoom?'看全景':'望远',()=>s.zoom=1-s.zoom],['Space','留影',()=>Trips.snapshot(title),'main'],['KeyE','起身',()=>Trips.leave()]];
    s.tick=(dt,j)=>{
       s.pan+=dt*j.h;s.tilt=clamp(s.tilt+j.v*dt,-1.1,.986);
       Trips.status(title,'拖动环顾江面 · C 换焦 · 空格留影')
    };
    s.lens=()=>Trips.camera(seat.x,seat.y+1.427,seat.z,direction+s.pan,-.124+s.tilt,s.zoom?27:64);
    return Trips.begin(s)
 };
 function seat(m,f,p,angle,width=2.671){
    const box=(u,y,v,w,h,d,tint,mat)=>{
       const X=p.x+cos(angle)*u+sin(angle)*v,Z=p.z-sin(angle)*u+cos(angle)*v;
       f.panel(X,p.y+y,Z,w,h,d,tint,mat,0,[0,angle,0])
    };
    m.panel(p.x,p.y+.256,p.z,width,.443,.687,cedar,wood,0,[0,angle,0]);
    for(let j=0;j<6;j++)box(0,.493,(j-2.5)*.106,width,.046,.091,0xca966a,oak);
    for(let j=0;j<3;j++)box(0,.662+j*.129,-.324,width,.104,.082,cedar,wood);
    for(let j of sides){
       box(j*.414*width,.463,0,.058,.434,.553,slate,metal);
       box(j*.414*width,.713,.025,.082,.063,.544,brass,metal)
    }
    box(0,.321,.346,width*.843,.033,.03,warm,lit);
    block(p.x,p.z,width,.793,angle/rad,p.y-.033,p.y+1.006,'bench')
 }
 function plant(m,f,x,y,z,seed,height,small=false){
    const r=small?.664:.883;
    m.disc(x,y+.287,z,r,.603,0xb9b39f,stone,22);
    f.disc(x,y+.088,z,r+.022,.032,0x827158,metal,24);
    f.disc(x,y+.529,z,r+.012,.012,0x947547,metal,24);
    f.disc(x,y+.61,z,r+.021,.07,brass,metal,24);
    f.disc(x,y+.656,z,r*.941,.053,0x4e4c3a,plain,24);
    block(x,z,1.863*r,1.863*r,0,y-.026,y+.688,'planter');
    for(let j=0;j<13;j++){
       const a=j*2.399,v=hash(seed,j),w=r*(.45+.539*v);
       const u=cos(a)*w,t=sin(a)*w,H=y+.719+.479*hash(j,seed);
       f.face([x+.13*u,y+.58,z+.13*t],[x+.62*u+.125*t,H,z+.62*t-.17*u],
              [x+u,H-.12,z+t],[x+.622*u-.176*t,H+.072,z+.622*t+.128*u],j%2?0x5f8552:0x79a16d,plain)
    }
    const rise=height*(.86+.292*hash(seed,123)),w=rise*(.284+.068*hash(seed,28));
    Canopy10.plant(flora.add,Canopy10.frame,x,y+.612,z,rise,w,.946,hash(77,seed)*TAU,
       color(seed%5?0xdbe4c6:0xeed3ac,.922),color(0xd5c6a7,.856),seed%4,34,127,2010,true);
    block(x,z,.046*rise,.046*rise,0,y+.596,y+rise*.811,'trunk');
    canopyAt(x,z,w*.864,y+rise*.438,y+rise+.41);
    trees.push({x,y,z,r,rise,w,species:seed%4})
 }
 function quay(bank,x,w,id){
    const {e,center,LW}=bank;
    const front=center(x,false);
    const name=(e<0?'云帆':'汀兰')+['听潮廊','流光埠','光影台','水杉岸','揽月庭'][id];
    const {m,f}=batches(x,front.y,front.z,name,412);
    const q=(u,d,h=0)=>{
       const p=center(x+u,false);
       return [x+u,p.y+h,p.z-e*(LW+d)]
    };
    const cover=v=>2.11+(id===2?7.91:6.11)*(.5+.5*cos(PI*v/w));
    const n=26;
    for(let i=0;i<n;i++){
       const u=w*(2*i/n-1),v=w*(2*(i+1)/n-1);
       const A=q(u,0),B=q(v,0),C=q(v,cover(v)),D=q(u,cover(u));
       deck(m,A,B,C,D,id%2?0xaa865e:0xdac9af,id%2?wood:stone);
       rail(m,f,D,C,i);
       wall(m,D,C,.033,slate);
       physical(D,C,.027,min(C[1],D[1])-.156,.113,'revetment');
       if(!i||i===n-1){
          const [p,r]=i?[B,C]:[A,D];
          rail(m,f,p,r,i);wall(m,p,r,.114,slate)
       }
       f.face(up(A,.006),up(D,.006),up(mix(D,C,.011),.006),up(mix(A,B,.011),.006),brass,metal)
    }
    const roof=Skins10.create(0,0,0,.148);
    if(id!==1&&id!==3){
       const profile=(j,side)=>{
          const t=j/18,u=(t-.5)*14.46;
          const h=3.167+(id===2?2.446*sin(PI*t):id===0?1.44*abs(2*t-1):1.067+.631*sin(3*PI*t))+.436*side;
          return q(u,1.46+side*(4.183+.764*sin(PI*t)),h)
       };
       for(let j=0;j<18;j++){
          const A=profile(j,0),B=profile(j+1,0),C=profile(j+1,1),D=profile(j,1);
          deck(m,A,B,C,D,j%4===1?0x769fa0:0xe7ded1,j%4===1?metal:stone,roof,false);
          m.face(up(A,-.16),up(B,-.16),up(C,-.16),up(D,-.16),cedar,wood);
          m.face(A,B,up(B,-.162),up(A,-.162),brass,metal);
          m.face(C,D,up(D,-.162),up(C,-.162),warm,lit);
          f.pole(up(A,-.213),up(D,-.213),.072,slate,metal,7);
          if(j===1||j===17)for(const p of [A,D]){
             const low=front.y,t=p[1]-low;
             m.panel(p[0],low+t*.5,p[2],.178,t,.178,slate,metal);
             block(p[0],p[2],.184,.184,0,low,p[1],'post')
          }
       }
    }
    const slope=(q(1,0)[2]-q(-1,0)[2])*.5,angle=-Math.atan(slope)+(e>0?PI:0);
    for(let t of sides){
       const a=obj(q(t*3.89,3.298));
       seat(m,f,a,angle,2.593);
       const b=obj(q(t*.636*w,1.76));
       plant(m,f,b.x,b.y,b.z,34+id*17+(e>0?42:0)+t,5.866,true);
       const g=q(t*.816*w,1.496);
       lamp(m,f,...g,2.718)
    }
    const a=obj(q(0,4.527)),baseSeat=obj(q(-3.89,3.298));
    const label=name+' · 江景留影';
    const action=R8.action(a.x,a.y,a.z,2.192,label,()=>view(a,baseSeat,e>0?0:PI,label),()=>abs(P.y-a.y)<.932&&!state.travel,.262);
    const site={x:a.x,y:a.y,z:a.z,name,action,seat:baseSeat};
    piers.push(site);
    route(name,[front,a],2.6,'view');
    reserve(x,a.z,w+1.842)
 }
 for(const bank of banks){
    const {rows,e,gate,dock,LW,ramps,center}=bank;
    for(const [id,[x,w]] of alcoves[e<0?0:1].entries())quay(bank,x,w,id);
    let next=3679,last=0,m,f,prior=-1;
    for(const [j,p] of rows.entries()){
       if(p.x<next)continue;
       const x=p.x;
       next=x+12.24+3.11*hash(j,371);
       if(abs(x-gate[0])<22||abs(x-dock[0])<16||abs(x-4118)<21||
          ramps.some(o=>min(abs(x-o.a),abs(x-o.b))<9.38))continue;
       if(j>prior){
          const q=batches(x+85,p.ly,p.lz,'行道树与低灯',391);m=q.m;f=q.f;prior=j+75
       }
       const [X,Y,Z]=band(p,4.971);
       if(last++%3)plant(m,f,X,Y,Z,j+(e>0?301:0),7.413+2.18*hash(13,j));
       else lamp(m,f,X,Y,Z,4.167);
       const bend=(t,v)=>[x+t,Y+.026,center(x+t,false).z+v*e];
       if(j%2){
          for(let s of sides){
             const v=s*.968;
             const a=bend(-s*.378,v-.238),b=bend(-s*.16,v),c=bend(-s*.378,v+.238),d=bend(s*.487,v);
             m.face(a,b,c,d,salt,plain)
          }
       }
    }
    for(let [i,s] of ramps.entries()){
       const {m,f}=batches(s.a,s.start.ly,s.start.lz,'坡道示警与花池',256);
       const x=s.path[0].x,side=Math.sign(s.b-s.a);
       for(let [j,c] of [[0,slate],[1,brass],[2,warm]]){
          const k=x-side*(4.845+.681*j),p=bank.center(k,false);
          Pylon(m,k,p.y,p.z+e*4.968,.721+j*.163,c)
       }
    }
 }
 function Pylon(m,x,y,z,h,c){
    m.panel(x,y+h*.5,z,.192,h,.192,c,metal);
    m.panel(x,y+h+.047,z,.201,.106,.201,warm,lit);
    block(x,z,.202,.201,0,y-.032,y+h+.103,'post')
 }
 // A pair of planted garden courts frames the boulevard between the
 // public science hall and the first residential block. No vehicle lanes
 // or existing town lamps are removed at the upper threshold.
 const axis=city.at(-1),G=city[0].y;
 const cityKit=batches(axis.x,G,axis.z-51,'云帆花埠 · 中央广场',411);
 for(let e of sides){
    for(let j=5;j<city.length-6;j++){
       const a=city[j],b=city[j+1],u=(j-5)/(city.length-11);
       const span=t=>6.1+14.831*sin(PI*clamp(t,0,1))**2;
       const p=[a.x+6.204*e,a.y,a.z],q=[b.x+6.204*e,b.y,b.z];
       const p1=[a.x+span(u)*e,a.y,a.z],q1=[b.x+span(u+1/(city.length-11))*e,b.y,b.z];
       if(min(abs(p[0]-p1[0]),abs(q[0]-q1[0]))<.18)continue;
       deck(cityKit.m,p,q,q1,p1,j%4?0xddd1bc:0xc1b398,stone);
       retaining(cityKit.m,p1,q1,2.63);
       if(u>.18&&u<.82&&j%5===1){
          const x=a.x+e*(span(u)-2.126);
          plant(cityKit.m,cityKit.f,x,a.y,a.z,j+171,9.483);
          lamp(cityKit.m,cityKit.f,a.x+e*7.611,a.y,a.z,4.439)
       }
    }
 }
 const vista=[
    ['pearlAvenue10','云帆花埠 · 中央广场',city[Math.floor(city.length*.5)],PI],
    ['pearlNorthBank10','澜江北岸 · 云帆道',banks[0].center(4435,false),PI],
    ['pearlSouthBank10','澜江南岸 · 汀兰道',banks[1].center(4435,false),0]
 ];
 for(const [id,title,p,a]of vista)Trips.point(id,title,p.x,p.y,p.z,a,-.123,'沿江散步或骑行，宽石阶和缓坡通向上层街区。',3.913);


 flora.finish();

 for(const o of [...medium,...close,...distant])o.end();
 const bound=(x,z)=>reserved(x,z,.92);
 const sections=[];
 for(const r of roads)for(let j=0;j<r.pts.length-1;j+=45){
    const pts=r.pts.slice(j,j+46),p=pts[pts.length>>1];
    const radius=max(...pts.map(a=>hypot(a.x-p.x,a.z-p.z)))+r.width;
    sections.push({x:p.x,z:p.z,radius,line:pts.map(a=>[a.x,a.z]),width:r.width,style:r.style})
 }
 const shades={cycle:'#a4cebd',street:'#e7c292',ramp:'#e9e0c3',stairs:'#e7af79',view:'#a8c6ba',gate:'#e4b486',door:'#f6dec8',connector:'#ddae86'};
 function map(path,rect,inside){
    for(let s of sections)if(inside(s.x,s.z,s.radius))path(s.line,s.width,shades[s.style]);
    for(let b of lots)if(inside(b.x,b.z,39)){
       rect(b.x,b.z,b.w,b.d,b.group==='P'?'#cc955f':b.bank==='N'?'#558796':'#977260',b.a/rad);
       rect(b.x,b.z,b.w-4.6,b.d-4.6,b.group==='P'?'#f4dcaa':'#d9d6bd',b.a/rad)
    }
 }
 return {root,lots,groups,banks,roads,stairs,lights,trees,city,cityWalk,connector,landings,piers,bound,reserved,tyre,pathY,map}
})();
partial9.pearlBanks=PearlBanks10;
