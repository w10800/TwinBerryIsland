// The short links meet the original resort roads as well as the airport.
// Heights are solved on the final terrain, including the old upper range.
function coastalLinks100(){
  if(coastalLinks100.cache)return coastalLinks100.cache;
  const T=THREE;
  const controls=[
    ['airport','机场迎宾大道',1.704,16.734,8,10,
      [[2840,176],[2840,195],[2837,211],[2826,223],[2804,228],[2762,228],[2670,225],[2547,228],[2484,233],[2458,247],[2444,267],[2440,300],[2440,347],[2440,402.31]]],
    ['east','云港滨湖路',1.657,1.734,4.43,10,
      [[842.43,-614],[865,-614],[896,-612],[930,-607],[978,-604],[1048,-608],[1107,-638],[1174,-679],[1247,-691],[1349,-681],[1427,-676],[1494,-713],[1547,-781],[1573,-857],[1602,-909],[1649,-939],[1677,-947],[1707.21,-948]]],
    ['west','西峡景观线',150.734,1.686,10,7,
      [[-1130,-1904.04],[-1130,-1868],[-1112,-1828],[-1070,-1801],[-965,-1742],[-885,-1678],[-759,-1627],[-669,-1606],[-501,-1595],[-428,-1569],[-370,-1502],[-285,-1420],[-200,-1358],[-167,-1287],[-160,-1217],[-156,-1153],[-134,-1089],[-137,-1038],[-116,-979],[-119,-923],[-147,-868],[-148,-802],[-161,-748],[-169,-707],[-139,-647],[-145,-602],[-175,-565],[-185,-547],[-185,-526.3]]],
    ['reef','蓝礁湾 · 海门路',16.734,3.982,10,8,
      [[2440,1051.69],[2440,1118],[2411,1204],[2366,1341],[2351,1438],[2369,1550],[2411,1662],[2458,1748],[2455,1824],[2440,1879],[2440,1925]]]
  ];
  const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
  const map=new Map();
  const routes=controls.map(([key,name,start,end,w0,w1,pts],id)=>{
    const spline=new T.CatmullRomCurve3(pts.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal');
    spline.arcLengthDivisions=1800;
    const n=Math.ceil(spline.getLength()/2.82),rows=[],points=[];
    let len=0;
    for(let j=0;j<=n;j++){
      const t=j/n,p=spline.getPointAt(t),dir=spline.getTangentAt(t),last=rows.at(-1);
      if(last)len+=Math.hypot(p.x-last.x,p.z-last.z);
      const dist=(id===1?t:1-t)*spline.getLength(),gain=clamp((dist-4)/83,0,1);
      const w=id===0?8+2*t:id===1?w0+(w1-w0)*gain:w1+(w0-w1)*gain;
      const r={x:p.x,z:p.z,dx:dir.x,dz:dir.z,u:dir.z,v:-dir.x,d:len,w,h:0};
      rows.push(r);points.push([r.x,r.z,0]);
      if(last){
        last.next=r;last.length=r.d-last.d;
        const rx=(r.x-last.x)/last.length,rz=(r.z-last.z)/last.length;
        last.rx=rx;last.rz=rz;
        for(let i=Math.floor((r.x-37)/64);i<=Math.floor((r.x+37)/64);i++)
        for(let j=Math.floor((r.z-37)/64);j<=Math.floor((r.z+37)/64);j++){
            const k=i*512+j;if(!map.has(k))map.set(k,[]);
            map.get(k).push(last)
        }
      }
    }
    return {key,name,start,end,rows,points,n,length:len}
  });
  function check(x,z,r,ref){
     const row=map.get(Math.floor(x/64)*512+Math.floor(z/64));if(!row)return null;
     let best=1e6,chosen=null;
     for(let a of row){
       const u=x-a.x,v=z-a.z,d=u*a.rx+v*a.rz,k=clamp(d,0,a.length),frac=k/a.length;
       const q=(u-a.rx*k)**2+(v-a.rz*k)**2;
       if(q>best||q>(a.w+(a.next.w-a.w)*frac+r+.074)**2)continue;
       if(ref===undefined)return true;
       // Interpolate the exact two rendered triangles at a bend. The
       // inside and outside radii do not share a perpendicular end plane.
       const b=a.next;
       const ax=a.x-a.u*a.w,az=a.z-a.v*a.w,px=x-ax,pz=z-az;
       const bx=b.x-b.u*b.w-ax,bz=b.z-b.v*b.w-az;
       const cx=b.x+b.u*b.w-ax,cz=b.z+b.v*b.w-az;
       const dx=2*a.u*a.w,dz=2*a.v*a.w;
       let hp;
       const den=bx*cz-bz*cx;
       const m=(px*cz-pz*cx)/den,n=(bx*pz-bz*px)/den;
       if(m>=-.0001&&n>=-.0001&&m+n<=1.0001)hp=m+n;
       else{
         const den2=cx*dz-cz*dx;
         const t=(px*dz-pz*dx)/den2,s=(cx*pz-cz*px)/den2;
         if(t<-.0001||s<-.0001||t+s>1.0001)continue;
         hp=t
       }
       const y=a.h+(b.h-a.h)*hp;
       if(ref==null||ref>=y-.461){best=q;chosen=y}
     }
     return chosen
  }
  return coastalLinks100.cache={routes,check,reserved:(x,z,r=0)=>!!check(x,z,r)}
}
function gradeCoast100(route,ground,cliff){
 const {n,rows,start,end,key}=route;
 const grade=.126;
 for(let i=0;i<=n;i++){
   const r=rows[i],middle=ground(r.x,r.z);
   let top=0,low=999;
   for(let k=-8;k<=8;k++){
      const x=r.x+(r.w+.77)*r.u*k/8,z=r.z+(r.w+.77)*r.v*k/8;
      const value=Math.max(ground(x,z),cliff(x,z));top=Math.max(top,value);low=Math.min(low,value)
   }
   r.low=low;r.earth=middle;r.h=key==='west'?Math.max(top+.193,Math.min(14.872+2.86*Math.cos(r.d*.012),end+Math.max(.03,(route.length-r.d-10.4)*.106))):top+.151;
   if(key==='reef')r.h=Math.max(r.h,3.982,Math.min(16.734,end+.1*(route.length-r.d)));
   const limit=Math.min(r.d,route.length-r.d);
   if(limit<4)r.h=(r.d<4?start:end)+limit*.017;
 }
 function fit(){
   for(let d of [1,-1])for(let i=d===1?1:n-1;i>=0&&i<=n;i+=d){
      const q=rows[i],p=rows[i-d];q.h=Math.max(q.h,p.h-Math.abs(q.d-p.d)*grade)
   }
 }
 fit();
 // Ease curves above abrupt changes, maintaining the surveyed clearance.
 for(let pass=0;pass<3;pass++){
    const alts=rows.map(p=>p.h);
    for(let i=1;i<n;i++){
       let s=0,w=0;
       for(let j=-9;j<=9;j++){
          if(i+j<0||i+j>n)continue;
          const q=10-Math.abs(j);
          s+=q*alts[i+j];w+=q
       }
       const r=rows[i];r.h=Math.max(r.h,r.h+(s/w-r.h)*Math.min(1,i/9,(n-i)/9))
    }
    fit()
 }
 if(key==='west'){
    for(let i=0;i<=n;i++){
      const d=route.length-rows[i].d;
      if(d<39)rows[i].h=Math.max(end+.007,Math.min(rows[i].h,end+.042+.121*Math.max(0,d-8.17)))
    }
 }
 for(let i=0;i<=n;i++)route.points[i][2]=rows[i].h
}

// Light concrete beams and bronze wayfinding on the three public connectors.
const CoastLink100=(()=>{
 const {group,model,plain,brushed,phong,hash}=R8;
 const saved=frame.clone();setFrame();
 const root=group('海岸环廊 · 机场、晴川和西峡通道'),road=coastalLinks100();
 const chalk=0xd8dedf,blue=0x456b82,steel=0x62777d,slate=0x334354,ivory=0xf6ebcc,amber=0xe0b159;
 const glow=phong('岛路 · 地灯',0xffecce,30,0x382c14,{emissive:0xffbd6a});
 const surface=R8.asphalt;
 const coaches=Asphalt10.material('海峡 · 客运车道',true);
 const piers=[],lights=[],slopes=[];
 const span=(r,u,y=0,d=0)=>[r.x+u*r.u+d*r.dx,r.h+y,r.z+u*r.v+d*r.dz];
 const V3=(r,u,y,d=0)=>new V(...span(r,u,y,d));
 // Three shared arms on the original shuttle alignment. No change to
 // lane distances or stop positions. Keep the raised outside walk.
 function valleyJunction(path,mouth){
    const g=group('西峡入口 · 岚谷路口',root),m=model(g,false);
    const line=Roads9.byId.west,n=path.rows[path.n-3],tip=path.rows.at(-1);
    const plane=Skins10.create(0,0,0,.218);
    const a=line.at(mouth[0]),b=line.at(mouth[1]);
    const at=(p,w)=>[p.x-p.tz*w,p.y,p.z+p.tx*w];
    const from=u=>[n.x+n.u*u,n.h,n.z+n.v*u];
    const mix=(p,q,f)=>p.map((v,i)=>v+(q[i]-v)*f);
    const up=(p,v)=>[p[0],p[1]+v,p[2]];
    const hub=[tip.x-3.16,1.693,tip.z+3.25];
    function face(p,q){
       plane(hub,p,q);m.face(hub,p,q,q,0x627078,surface);
       m.face(up(hub,-.218),up(q,-.218),up(p,-.218),up(p,-.218),slate)
    }
    function stroke(a,b,w,h,c){
       const d=w*.5/hypot(b[0]-a[0],b[2]-a[2]);
       const p=(x,s)=>[x[0]+s*d*(b[2]-a[2]),x[1]+h,x[2]-s*d*(b[0]-a[0])];
       m.face(p(a,-1),p(a,1),p(b,1),p(b,-1),c,plain)
    }
    function kerb(a,b,c,d,corner,wall=false){
       for(let j=0;j<8;j++){
         const bend=f=>mix(mix(c,corner,f),mix(corner,d,f),f);
         const p=mix(a,b,j/8),q=mix(a,b,(j+1)/8),u=bend(j/8),v=bend((j+1)/8);
         face(p,q);
         m.face(up(u,.041),up(v,.041),up(q,.041),up(p,.041),0xd7c7ae,R8.travertine);
         m.face(u,v,up(v,.042),up(u,.042),ivory);
         m.face(up(p,.04),up(q,.04),up(q,-.584),up(p,-.584),steel);
         stroke(u,v,.138,.049,ivory);
         if(wall){
           const k=mix(p,u,.086),l=mix(q,v,.086);
           m.pole(up(k,1.146),up(l,1.146),.051,slate,brushed,7);
           m.pole(k,up(k,1.146),.048,slate,brushed,7);
           m.pole(up(k,.49),up(l,.49),.026,steel,brushed,5);
           railBody([k[0],k[2]],[l[0],l[2]],.119,min(k[1],l[1]),max(k[1],l[1])+1.182,'rail')
         }
       }
    }
    face(at(a,-8),at(a,8));face(at(b,8),at(b,-8));face(from(n.w),from(-n.w));
    kerb(at(a,-8),from(-n.w),at(a,-5.1),from(-n.w*.667),[-190.29,1.713,-530.23]);
    kerb(at(b,8),at(a,8),at(b,5.1),at(a,5.1),[-192.09,1.686,-519.87]);
    kerb(from(n.w),at(b,-8),from(n.w*.667),at(b,-5.1),[-180.748,1.702,-520.63],true);
    for(let p of [a,b,n]){
       const dir=p===a?1:-1;
       const atEdge=k=>p===n?from(k):at(p,k);
       const mid=p===a?[hub[0],hub[1],a.z]:p===b?[b.x,hub[1],hub[2]]:[n.x,hub[1],hub[2]];
       const len=hypot(p.x-mid[0],p.z-mid[2]);
       const q=(k,d)=>mix(atEdge(k),mid,d/len);
       for(let j=-5;j<=5;j++)stroke(q(j*.84,1.31),q(j*.84,3.07),.376,.068,ivory);
       stroke(q(.19*dir,.691),q(dir*4.57,.691),.194,.071,ivory)
    }
    m.end()
 }
 for(let [id,path] of road.routes.entries()){
    gradeCoast100(path,groundY,Massif.height);
    const {rows,n,length,key,name}=path;
    // Bell mouths on the two M1 arms. Preserve the surveyed centre
    // line and its grade. The travelled surface, guard and map all
    // use the widened cross section, including the approach taper.
    const joins=key==='west'&&typeof mountainPass10==='function'?mountainPass10():null;
    if(joins)for(let j=0;j<=n;j++){
       const a=rows[j],d=min(abs(j-joins.west.i),abs(j-joins.east.i));
       if(d>=32)continue;
       a.w=10+1.6*(1-R8.smooth(11,32,d))
    }
    let m=null,f=null,marks,u=0,lastPier=-1e6,lastLamp=-1e6;
    const routeOffset=r=>{
       const lane=.432*r.w;
       return key==='airport'?R8.lerp(4,lane,R8.smooth(1,47,r.d)):
              R8.lerp(lane,4.12,R8.smooth(length-42,length-6,r.d))
    };
    const guided=key==='airport'||key==='reef';
    const bell=r=>key==='reef'?.083*R8.smooth(length-43,length-7,r.d):
       key==='airport'?.083*(1-R8.smooth(6,44,r.d)):0;
    let endpoint=0;
    const gate=key==='west'&&typeof Roads9!=='undefined'&&Roads9.byId?.west?.valleyGate;
    if(gate)valleyJunction(path,gate);
    const finish=gate?n-3:n;
    for(let j=1;j<=finish;j++){
       const a=rows[j-1],b=rows[j],x=(a.x+b.x)/2,z=(a.z+b.z)/2,h=.5*(a.h+b.h);
       if(!m){
         endpoint=min(j+118,finish);marks=[];
         const mid=rows[(j+endpoint)>>1];
         m=model(R8.visibility(group(name,root),mid.x,mid.h,mid.z,2372+id*252),false);
         f=model(R8.visibility(group(name+' · 细部',root),mid.x,mid.h,mid.z,513))
       }
       const deck=max(a.h-a.low,b.h-b.low)>1.52;
       const width=a.w+b.w,angle=Math.atan2(a.rx,a.rz);
       const strip=(g,l,r,t,c,mix=plain,repeat=1)=>g.face(span(a,l*a.w,t),span(b,l*b.w,t),span(b,r*b.w,t),span(a,r*a.w,t),c,mix);
       const mouth=joins&&joins.openJunction(j-1);
       const stop=joins&&min(abs(j-.5-joins.west.i),abs(j-.5-joins.east.i));
       strip(m,mouth?-.667: -1,1,0,0x556377,guided?coaches:surface);
       if(guided){
          const u=routeOffset(a),v=routeOffset(b);
          marks.push(-a.w,u,-b.w,v,b.w,v,a.w,u)
       }
       const A=bell(a),B=bell(b);
       for(let k of [-1,1]){
          // Ease the seaward end out by 66 cm rather than dropping the
          // whole shared cycle strip into the terminal in a single bay.
          const course=(kit,start,end,rise,tint,mat=plain,lo=1,hi=1)=>
             kit.face(span(a,k*(start+A*lo)*a.w,rise),span(b,k*(start+B*lo)*b.w,rise),
                      span(b,k*(end+B*hi)*b.w,rise),span(a,k*(end+A*hi)*a.w,rise),tint,mat);
          if(!mouth||k>0){
             course(m,.667,1,.034,0xd9cdb7,R8.travertine,1,0);
             course(f,.673,.691,.046,ivory);
             course(f,.619,.633,.013,ivory);
             course(f,.674,.814,.043,0x3e827d,plain,1,.72)
          }
          if(!mouth)strip(f,k*.011,k*.021,.013,amber);
          if(j%2&&width>15&&(!joins||stop>8))course(f,.318,.329,.019,0xf2efe3,plain,.573,.573);
          const e=k*a.w,v=k*b.w,p0=span(a,e),p1=span(b,v);
          const d=deck?.888:max(.411,h-min(a.low,b.low)+.27);
          if(!mouth||k>0)m.face(p0,p1,span(b,v,-d),span(a,e,-d),deck?chalk:0x847760,plain);
          if(deck&&!(mouth&&k===-1)){
             const left=span(a,e-k*.117,1.049),right=span(b,v-k*.117,1.049);
             m.face(span(a,e,.116),left,right,span(b,v,.116),0x91b8bd,R8.shadedGlass);
             m.pole(left,right,.062,slate,brushed,5);
             f.pole(span(a,e,.213),span(b,v,.213),.04,slate,brushed,5);
             m.pole(p0,span(a,e,1.063),.048,blue,brushed,5);
             railBody([p0[0],p0[2]],[p1[0],p1[2]],.179,min(a.h,b.h)-.191,max(a.h,b.h)+1.078);
             if(j%4===0)f.pole(span(a,e,.892),span(b,v,.892),.024,ivory,glow,5)
          }
       }
       if(deck){
          strip(m,-1,1,-.897,steel);
          bodyAt(x,z,width-.08,a.length+.12,min(a.h,b.h)-.921,min(a.h,b.h)-.147,'bridge',angle/rad);
          canopyAt(x,z,a.w+2,min(a.h,b.h)-1.151,max(a.h,b.h)+1.183)
       }
       const seaLane=key==='west'&&a.z> -1356&&a.z< -661;
       if(deck&&a.h-a.low>2.593&&a.d-lastPier>(seaLane?72:42)){
          lastPier=a.d;
          const anchor=a.h-1.03,base=groundY(a.x,a.z);
          if(!seaLane||a.x< -145.7||a.z> -835){
            const thick=anchor-base>24?1.081:.811;
            const foot=base-1.497;
            m.disc(a.x,(anchor+foot)*.5,a.z,thick,anchor-foot,steel,plain,10);
            m.disc(a.x,base+.35,a.z,thick*1.55,1.635,chalk,plain,10);
            m.panel(a.x,anchor-.311,a.z,a.w*1.613,.811,1.96,chalk,plain,0,[0,angle,0]);
            for(let k of [-1,1])m.pole(span(a,0,max(base-a.h+.89,-7.383)),span(a,k*a.w*.699,-1.491),.381,chalk,plain,6);
            bodyAt(a.x,a.z,thick*2,thick*2,foot,anchor,'pier');
            bodyAt(a.x,a.z,a.w*1.613,1.176,anchor-.771,anchor+.19,'beam',angle/rad);
            piers.push([a.x,a.z,anchor,base])
          }
       }
       if(min(a.d,length-a.d)>12.41&&a.d-lastLamp>34.46&&(!joins||stop>8)){
          lastLamp=a.d;
          const k=++u%2?1:-1,w=k*(a.w-.518),base=span(a,w,.03),top=span(a,w,6.642);
          const roof=span(a,w-k*1.55,6.042);
          m.pole(base,top,.078,steel,brushed,7);
          m.pole(span(a,w,5.62),roof,.087,slate,brushed,6);
          f.pole(span(a,w,6.5),roof,.041,blue,brushed,6);
          m.panel(roof[0],roof[1],roof[2],1.408,.101,.338,ivory,glow,0,[0,angle,0]);
          bodyAt(base[0],base[2],.159,.159,a.h,a.h+6.642,'streetlight');
          lights.push(roof)
       }
       if(j>=endpoint){
          const cluster=m.end();
          if(guided)Asphalt10.bind(cluster,coaches,marks);
          f.end();m=f=null
       }
    }
    // The long, pier-free section over the ferry channel is hung from
    // curved steel ribs with vertical stainless-steel hangers.
    if(id===2){
       const from=rows.findIndex(q=>q.z>=-1141),to=rows.findIndex(q=>q.z>=-871);
       if(from>0&&to>from){
          for(let p=from;p<to;p+=27){
             const end=min(to,p+27),mid=rows[(p+end)>>1];
             const frame=model(R8.visibility(group('西峡 · 双肋桥',root),mid.x,mid.h+8,mid.z,4293),false);
             const rise=(j,k)=>span(rows[j],k*(rows[j].w+.315),.24+16.97*(1-((j-p)*2/(end-p)-1)**2));
             for(let sign of [-1,1]){
                for(let j=p;j<end;j++){
                   const a=rise(j,sign),b=rise(j+1,sign);
                   frame.pole(a,b,.274,blue,plain,8);
                   if(j%2===1)frame.pole(a,span(rows[j],sign*rows[j].w,-.272),.052,steel,brushed,5);
                   if((j-p)%6===3){
                      const c=span(rows[j],sign*(rows[j].w+.61),1.162);
                      frame.pole(c,[c[0],c[1]+.133,c[2]],.079,ivory,glow,6)
                   }
                   if(j>p+3&&end-j>3&&j%7===0&&sign===1)frame.pole(a,rise(j,-1),.118,0xb8cacc,plain,8)
                }
             }
             frame.end()
          }
       }
    }
 }
 const surfaceAt100=(x,z,y)=>road.check(x,z,.039,y??1e5);
 game.surface(surfaceAt100);
 detailCallbacks.push(()=>{glow.emissiveIntensity=.13+nightMix.value*1.789});
 frame.copy(saved);
 return {...road,surface:surfaceAt100,asphalt:surface,root,lights,piers}
})();
