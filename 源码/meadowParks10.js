// Surveyed footpaths on both islands. The playable apron and the walking
// profile are made from the same terrain samples as the rendered strip.
const MeadowParks10=(()=>{
 const root=R8.group('林野公园 · 游径与活动',scene),places=[],byId=new Map(),cells=new Map();
 const designs={Sport:MeadowSport10,Botany:MeadowBotany10,Ride:MeadowRide10,Workshop:MeadowWorkshop10,Picnic:MeadowPicnic10};
 const minerals=Array.from({length:4},(_,id)=>{
    const g=new T.IcosahedronGeometry(1,1),a=g.attributes.position;
    for(let i=0;i<a.count;i++){
       const x=a.getX(i),y=a.getY(i),z=a.getZ(i),r=.79+.31*R8.noise(17*x+y*3+id*4,17*z-5*y);
       a.setXYZ(i,r*(x+.144*y),r*y+.037*z,r*z)
    }
    g.computeVertexNormals();return g
 });
 const pebble=R8.finish('米灰洗石',boulders.paint.grit,[.403,.35,.403],4.61,.115,11,0x121212,.87);
 // Code, activity, variant, centre, footprint, town, road, verge and pavement.
 const sites=[
   ["G01","Sport",0,-2027.393,22.355,1787.668,32,22,"resort","朱鹭湾","R08",-1984.429,20.164,1843.116,-1983.777,20.164,1844.848],
   ["G06","Sport",1,2500.978,6,-965.045,20,14,"step","晴川东岸","R15",2468.937,3.604,-983.55,2467.346,3.604,-984.493],
   ["G10","Sport",2,1386.856,109.25,-2673.718,32,22,"grove","青藤园","R24",1486.13,101.809,-2622.368,1487.596,101.809,-2621.24],
   ["G19","Sport",3,-6480.229,120.308,-3731.582,20,14,"lodge","赤岭山庄","R11",-6460.397,129.239,-3641.429,-6460.685,129.239,-3639.601],
   ["G28","Sport",4,1607.104,104.876,-2495.059,20,14,"grove","青藤园","R24",1473.289,102.044,-2569.239,1471.672,102.044,-2570.136],
   ["G02","Botany",0,1892.286,107.988,-2042.144,32,22,"grove","青藤园","R25",1903.602,104.194,-2092.714,1903.678,104.194,-2094.562],
   ["G08","Botany",1,-5343.686,216.84699999999998,-4838.793,20,14,"red","栖光艺村","R12",-5378.88,216.884,-4852.011,-5380.699,216.884,-4852.346],
   ["G20","Botany",2,5938.11,96.441,-2433.999,13,9,"jade","流晶温泉镇","R20",5920.025,96.764,-2399.743,5918.715,96.764,-2398.436],
   ["G22","Botany",3,2680.927,48.775000000000006,-2139.882,20,14,"lake","星环湖畔","R25",2659.042,47.349,-2030.278,2659.005,47.349,-2028.428],
   ["G27","Botany",4,-5366.497,217.04399999999998,-5009.583,20,14,"red","栖光艺村","R12",-5348.458,213.404,-4982.532,-5347.174,213.404,-4981.2],
   ["G03","Ride",0,-6880.141,82.546,-3762.46,32,22,"lodge","赤岭山庄","R11",-6933.519,80.314,-3763.761,-6935.298,80.314,-3763.253],
   ["G05","Ride",1,-5021.947,45.841,-24.365,26,19,"sail","珊瑚航海城","R09",-5047.719,43.019,6.226,-5048.91,43.019,7.642],
   ["G09","Ride",2,1057.455,101.592,-2267,26,19,"grove","青藤园","H01",997.785,98.359,-2114,997.785,98.359,-2112.15],
   ["G11","Ride",3,-4087.812,25.389,-2786.447,26,19,"quiet","云杉研修镇","R13",-4082.447,26.559,-2872.279,-4082.333,26.559,-2874.126],
   ["G17","Ride",4,6737.63,13.661,-979.533,13,9,"east","碧海湾","R18",6700.083,11.979,-847.622,6700.127,11.979,-845.773],
   ["G04","Workshop",0,-2006,129.279,-1399.075,26,19,"riverbend","月溪里","R04",-2038,128.754,-1408.995,-2039.85,128.754,-1408.995],
   ["G07","Workshop",1,-2581.536,156.02499999999998,-2466.354,26,19,"riverbend","月溪里","R05",-2579.822,145.764,-2348.296,-2580.47,145.764,-2346.564],
   ["G13","Workshop",2,-6491.875,171.398,-3059.714,20,14,"hearth","镜湖镇","R10",-6541.192,168.299,-3045.588,-6543.042,168.299,-3045.629],
   ["G18","Workshop",3,-5797.083,98.759,-725.278,32,22,"seaside","赤礁港","R09",-5828.703,103.394,-649.986,-5829.892,103.394,-648.569],
   ["G25","Workshop",4,1884.135,107.077,-2202.493,32,22,"grove","青藤园","R25",1897.008,104.664,-2112.983,1896.941,104.664,-2111.135],
   ["G21","Picnic",0,-2538.89,117.474,1318.914,13,9,"garden","丹霞南园","R08",-2506.063,113.199,1329.023,-2504.218,113.199,1328.888],
   ["G23","Picnic",1,-4462.97,15.027,455.765,20,14,"sail","珊瑚航海城","R09",-4493.118,12.959,472.223,-4494.308,12.959,473.64],
   ["G24","Picnic",2,-1873.764,22.717,1777.618,32,22,"resort","朱鹭湾","R08",-1910.313,21.674,1768.815,-1912.16,21.674,1768.704],
   ["G31","Picnic",3,-4962.447,28.754,156.229,20,14,"sail","珊瑚航海城","R09",-4924.762,27.059,135.657,-4923.572,27.059,134.24],
   ["G32","Picnic",4,-5184.521,39.762,88.503,32,22,"sail","珊瑚航海城","R09",-5100.204,45.114,-11.755,-5099.014,45.114,-13.171]
 ];
 const bucket=(x,z)=>Math.floor(x/128)*512+Math.floor(z/128);
 function index(p){
    const {x,z,w,d,landing}=p.lot,room=hypot(w,d)*.5+20;
    for(let i=Math.floor((min(x,landing.x)-room)/128);i<=Math.floor((max(x,landing.x)+room)/128);i++)
    for(let j=Math.floor((min(z,landing.z)-room)/128);j<=Math.floor((max(z,landing.z)+room)/128);j++){
       let k=i*512+j;if(!cells.has(k))cells.set(k,[]);
       cells.get(k).push(p)
    }
 }
 function near(x,z,r,lanes=false){
    const group=cells.get(bucket(x,z));if(!group)return null;
    for(const p of group){
       const {c,s,w,d}=p.lot,dx=x-p.x,dz=z-p.z,u=abs(c*dx-s*dz),v=s*dx+c*dz;
       if(!lanes&&u<w*.5+8.61+r&&abs(v)<d*.5+8.61+r)return p;
       if(u<(lanes?1.9:3.17)+abs(p.sweep)+r&&v>=d*.5-r&&v<=p.span+r)return p
    }
    return null
 }
 function reserved(x,z,r=0){return !!near(x,z,r)}
 function location(x,y,z){
    const p=near(x,z,0);if(!p||y>p.y+p.height+6||y<p.y-3)return '';
    return p.title
 }
 function tyre(x,z,y){
    if(!near(x,z,.19,true))return false;
    const h=Skins10.support(x,z,y+.162,.166,y);
    return h>y&&h-y<=.162&&!solidAtFoot(x,z,h,.166,1.22)
 }
 function ground(ctx,info){
    const {lot,m,fine,far,skin,group,box}=ctx,{at,w,d,y,landing,code}=lot,hw=w*.5,hd=d*.5;
    const green=info.surface==='grass',wood=info.surface==='wood';
    const finish=green?landMat:wood?R8.ipe:R8.travertine,tint=green?0xffffff:wood?0xbc9069:0xdcd2ba;
    const span=hypot(landing.x-lot.x,landing.z-lot.z),len=span-hd;
    const walk=skin(.279),perimeter=skin(.452),path=[],profile=[],survey=(u,v)=>{
       const p=at(u,0,v);return groundY(p.x,p.z)-y
    };
    const a=1.58,seed=Number(code.slice(1)),shape=seed*2.39996;
    const ease=R8.smooth,L=R8.lerp,H=R8.hash;
    const plants=QuayPlant10.batch(),drifts=QuayPlant10.batch(),lamps=[];
    const white=new T.Color(0xffffff),shadow=new T.Color(0x848845);
    let cursor=seed*1023;
    const rand=()=>H(cursor++,752);
    // Build short interleaved fans from the same local leaf atlas used on
    // the riverbank. Scale and flowering sit in drifts, not individual dots.
    function tuft(x,h,z,r,flower=false,small=false){
       const g=small?drifts:plants,j=rand()*PI,tile=flower?4+seed%4:floor4(rand()),ratio=.78+.41*rand();
       for(let i=0;i<3;i++){
          const v=j+i*2.094,k=sin(v),l=cos(v),w=(.59+rand()*.23)*r;
          const norm=new V(k,.673,l).normalize(),b=r*(small?.17:.117);
          const leaf=(side,top)=>g.vertex(new V(x+side*l*w+top*k*r*.222,h+top*r*ratio-b,z-side*k*w+top*l*r*.222),
                norm,white,top?1.12:.665,tile,side*.5+.5,top);
          g.face(leaf(-1,0),leaf(1,0),leaf(1,1),leaf(-1,1))
       }
       function floor4(k){return Math.floor(k*3.998)}
    }
    function stone(x,h,z,r){
       const mat=(rand()*minerals.length)|0,wide=.87+rand()*.44;
       m.primitive(minerals[mat],x,h-.094*r,z,r*wide,r*(.37+.42*rand()),r*(.54+.47*rand()),
          [0x71695b,0x777463,0x857860,0x665850][mat],R8.frameMat,[.11*rand(),rand()*PI,.218*rand()]);
       if(r>.68)box(x,z,1.23*r,.939*r,h-.38*r,h+.352*r,'slab')
    }
    // A fitted shelf, then a planted berm. The outer ring follows the
    // contour, and the infield merges into the same shader as native land.
    const r=min(1.12+H(seed,9)*2.49,hw*.372,hd*.53),ring=[];
    function rim(x,z,nx,nz){
       const phi=Math.atan2(x,z),door=ease(a+.012,a+2.25,abs(x))+(1-ease(a+.012,a+2.25,abs(x)))*(1-ease(-2,1,z));
       const offset=(green?1.53:wood?.12:.52)*door*(.8+.37*cos(phi*3+shape)+.31*sin(phi*5-shape));
       const px=x+offset*nx,pz=z+offset*nz;
       const y0=survey(px,pz),base=max(.32,-y0);
       const depth=clamp(3.25+base*2.39+1.2*sin(phi*3+shape)+.66*cos(5*phi-shape),3.051,11.46);
       const chain=[[px,0,pz]];
       for(const t of [.06,.225,.442,.708,1]){
          const u=px+nx*t*depth,v=pz+nz*t*depth;
          const h=survey(u,v);
          const blend=ease(-.074,1,t);
          chain.push([u,min(-.009,(h-.17*t)*blend-(green?.024:.086)*(1-blend)),v])
       }
       ring.push({chain,nx,nz,phi})
    }
    function edge(x,z,X,Z,nx,nz){
       const k=Math.ceil(hypot(X-x,Z-z)/1.52);
       for(let i=0;i<k;i++)rim(L(x,X,i/k),L(z,Z,i/k),nx,nz)
    }
    function corner(x,z,a){
       for(let i=0;i<6;i++){
          const b=a+i*PI/12,nx=sin(b),nz=cos(b);
          rim(x+r*nx,z+r*nz,nx,nz)
       }
    }
    edge(a,hd,hw-r,hd,0,1);corner(hw-r,hd-r,0);
    edge(hw,hd-r,hw,r-hd,1,0);corner(hw-r,r-hd,PI*.5);
    edge(hw-r,-hd,r-hw,-hd,0,-1);corner(r-hw,r-hd,PI);
    edge(-hw,r-hd,-hw,hd-r,-1,0);corner(r-hw,hd-r,PI*1.5);
    edge(r-hw,hd,-a,hd,0,1);rim(-a,hd,0,1);
    const centre=[0,0,0];
    const mix=(p,q,t)=>[L(p[0],q[0],t),L(p[1],q[1],t),L(p[2],q[2],t)];
    for(let i=0;i<ring.length;i++){
       const l=ring[i],b=ring[(i+1)%ring.length],p=l.chain,q=b.chain;
       m.face(centre,p[0],q[0],q[0],tint,finish);
       far.face(centre,p[0],q[0],q[0],tint,green?landMat:R8.plain);
       perimeter(centre,p[0],q[0]);
       if(i===ring.length-1)continue;
       const roll=.5+.269*sin(4*l.phi+shape)+.22*cos(7*l.phi-shape)+.10*rand();
       for(let j=1;j<p.length;j++){
          const seam=j===1&&!green;
          const points=[p[j-1],p[j],q[j],q[j-1]];
          m.face(...points,seam?wood?0x966844:0xaa9f89:0xffffff,seam?wood?R8.ipe:pebble:landMat);
          perimeter(...points);
          if(j===1||j===4||roll<.164)continue;
          const bed=mix(mix(p[j-1],q[j-1],.48),mix(p[j],q[j],.48),.54);
          const [x,h,z]=bed;if(z>hd-1&&abs(x)<3.046)continue;
          const level=max(h,survey(x,z));
          if(j===3&&roll>.526&&rand()<.457)stone(x,level,z,.415+rand()*.44);
          else if(j!==5||roll>.57)tuft(x,level,z,(.47+rand()*.59)*(.64+roll*.67),j===2&&roll>.55);
          if(roll>.547)for(let t=0;t<4;t++){
             const q0=mix(mix(p[j-1],p[j],.36),mix(q[j-1],q[j],.68),rand());
             tuft(...q0,.283+rand()*.445,t%3===1,true)
          }
       }
       far.face(p[0],p.at(-1),q.at(-1),q[0],0xffffff,landMat)
    }
    const lights=[],tones=[],uv=[],elements=[];
    function wash(x,h,z,w,d,strength=.27,slope=0){
       const v=lights.length/3;
       for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
          lights.push(x+w*i,h+.048+j*d*slope,z+d*j);
          tones.push(strength,.657*strength,.329*strength);uv.push(i,j)
       }
       elements.push(v,v+1,v+2,v,v+2,v+3)
    }
    function bollard(u,h,v,slope=0){
       const k=min(h-.081,survey(u,v)-.186);
       m.panel(u,(k+h+.652)/2,v,.138,h+.652-k,.138,0x324444,R8.brushed);
       m.panel(u,h+.697,v,.149,.119,.149,0xffdfac,R8.luminous);
       m.panel(u,h+.784,v,.187,.06,.187,0x745039,R8.ipe);
       lamps.push(u,h+.705,v);wash(u*.936,h,v,3.53,3.68,.301,slope);
       box(u,v,.146,.146,k,h+.813)
    }
    // A narrow recreational path may bow around a group of shrubs. The
    // opening stays square to the park and flush with the sloped pavement.
    const sweep=len<39?0:min(3.19,(len-39)*.053)*sin(shape+.6);
    const offset=v=>{
       const t=(v-hd)/len;
       return sweep*ease(0,.325,t)*ease(0,.326,1-t)*sin(t*4.56+.17)
    };
    const road=(u,v)=>{
       const p=at(u,0,v);return Arteries10.surface(p.x,p.z,null)
    };
    function seam(u){
       let lo=span-6.9,hi=span;
       for(let i=0;i<14;i++){
          const t=(lo+hi)/2;if(road(u,t)==null)lo=t;else hi=t
       }
       const v=hi+.067;
       return {u,v,h:(road(u,v)??landing.y)-y+.014}
    }
    const curb=[seam(-a),seam(0),seam(a)],limit=curb[1].v;
    const count=Math.ceil((limit-hd)/1.096),step=(limit-hd)/count;
    const grade=.166,need=[];
    for(let i=0;i<=count;i++){
       const v=hd+i*step,u=offset(v);
       let h=-Infinity;
       for(let j=-2;j<=2;j++)h=max(h,survey(u+a*j/2,v));
       need.push(i===0?0:i===count?curb[1].h:h+.091)
    }
    // Solve both directions. Raising an approach to clear a hump must
    // also leave enough length for both a cyclist and a person on foot.
    for(let i=1;i<=count;i++)need[i]=max(need[i],need[i-1]-step*grade);
    for(let i=count-1;i>=0;i--)need[i]=max(need[i],need[i+1]-step*grade);
    const inside=i=>need[clamp(i,0,count)];
    for(let i=0;i<=count;i++){
       const v=hd+i*step,u=offset(v);
       let h=max(need[i],(inside(i-2)+2*inside(i-1)+3*need[i]+2*inside(i+1)+inside(i+2))/9+.014);
       h=min(h,i*step*grade,curb[1].h+(count-i)*step*grade);
       if(i===0)h=0;
       if(i===count)h=curb[1].h;
       const p=at(u,h,v),w=ease(limit-7.24,limit,v);
       path.push({x:p.x,y:p.y,z:p.z});
       profile.push({u,h,v,points:[curb[0],curb[2]].map(e=>[u+e.u,h+w*(e.h-curb[1].h),v+w*(e.v-limit)])})
    }
    path.push({...landing});
    for(let i=1;i<=count;i++){
       const lo=profile[i-1],hi=profile[i],p=lo.points,q=hi.points;
       const slope=(hi.h-lo.h)/step;
       walk(p[0],q[0],q[1],p[1]);
       m.face(p[0],q[0],q[1],p[1],seed%3===0?0xc1b7a5:0xd1bea0,pebble);
       far.face(p[0],q[0],q[1],p[1],0xcbbda4,R8.plain);
       for(let j=0;j<2;j++){
          const sign=j?1:-1,side=(p,j)=>{
             const [u,h,v]=p,dh=max(.013,h-survey(u,v)),anchor=abs(v-hd)<.01;
             const width=min(.18+max(0,limit-v)*.6,clamp(1.31+dh*2.29+.39*sin(v*.4+shape),1.15,5.96));
             const pts=[p];
             for(let t of [.139,.54,1]){
                const x=u+width*t*sign;
                const slope=survey(x,v);
                pts.push([x,L(h,min(h-.14,slope-.125),ease(-.086,1,t))-(anchor?.04:0),v])
             }
             return pts
          };
          const A=side(p[j]),B=side(q[j]);
          for(let k=1;k<=3;k++){
             const points=sign===1?[A[k-1],B[k-1],B[k],A[k]]:[A[k-1],A[k],B[k],B[k-1]];
             m.face(...points,0xffffff,landMat);
             walk(...points)
          }
          far.face(...(sign===1?[p[j],q[j],B[3],A[3]]:[p[j],A[3],B[3],q[j]]),0xffffff,landMat);
          const inset=([x,h,v],o)=>[x-o*sign,h+.007,v];
          fine.face(inset(p[j],.04),inset(q[j],.04),inset(q[j],.138),inset(p[j],.138),0xb18b65,R8.ipe);
          if(i<5||i>count-6)continue;
          const cluster=sin(hi.v*.396+shape*sign)+cos(hi.v*.816+sign);
          if(cluster>-.03){
             const t=mix(B[1],B[2],.473+rand()*.47);
             tuft(t[0],max(t[1],survey(t[0],t[2])),t[2],.72+rand()*.38,cluster>.58&&rand()>.43);
             if(cluster>.47&&i%4===0)stone(...B[2],.316+rand()*.264);
             for(let k=0;k<4;k++)tuft(...mix(mix(A[1],B[1],rand()),mix(A[2],B[2],rand()),rand()),.246+rand()*.5,k===1,true)
          }
       }
       if(i%12===4&&i+9<count)bollard(hi.u+(Math.floor(i/12)%2?1:-1)*1.791,hi.h,hi.v,slope)
    }
    const sample=profile[count-5],u=3.098,v=sample.v,h=sample.h;
    const sign=R8.group(code+' · 林野路标',m.parent);
    for(let k of [-1,1]){
       const x=u+k*.814,b=min(survey(x,v)-.195,h-.13);
       m.panel(x,(b+h+1.86)*.5,v,.136,h+1.86-b,.138,0x764b37,R8.ipe);
       box(x,v,.136,.138,b,h+1.86)
    }
    m.panel(u,h+1.437,v,2.21,.587,.156,0x30514a,R8.ipe);
    m.panel(u,h+1.824,v,2.37,.093,.317,0xa77c51,R8.ipe);
    m.panel(u,h+1.748,v+.119,2.01,.024,.024,0xffe0b5,R8.luminous);
    box(u,v,2.23,.158,h+1.123,h+1.83);
    R8.plaque(sign,u,h+1.445,v+.081,info.title,code+'    /    '+Math.ceil(v-hd)+' m',2.113,0,{bg:'#234842',rim:'#c29864'});
    for(let k=0;k<13;k++){
       const x=u-.64+rand()*1.948,dz=v+.65-rand()*1.42;
       tuft(x,survey(x,dz),dz,.516+rand()*.376,k%3===2)
    }
    bollard(-1.92,h,v,(profile[count-4].h-h)/step);
    const lp=(pts,name,mat)=>{
       const g=new T.BufferGeometry();
       g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
       const o=name?new T.Mesh(g,mat):new T.Points(g,mat);
       o.name=name||'庭灯';m.parent.add(o);o.renderOrder=name?4:6;return g
    };
    // Rim lighting has an actual source near each pool of light.
    for(let i of [-1,1])for(let j of [-1,1]){
       const x=hw*.742*i,z=hd*.86*j;
       const h=2.994+(green?.529:0);
       m.pole([x,0,z],[x,h,z],.044,0x39433d,R8.brushed,7);
       m.pole([x,h,z],[x-i*.453,h+.109,z],.047,0x39433d,R8.brushed,7);
       m.panel(x-i*.498,h+.121,z,.386,.068,.206,0x835538,R8.ipe);
       m.panel(x-i*.498,h+.078,z,.327,.032,.172,0xffdfac,R8.luminous);
       box(x,z,.093,.093,0,h);
       lamps.push(x-i*.498,h+.057,z);
       wash(x-i*1.467,0,z-j*1.136,6.12,6.28,.427)
    }
    wash(0,0,0,hw,hd,.097);wash(0,0,hd-.382,4.46,4.82,.22);
    const lay=lp(lights,'地面漫反射',TownLight10.lit);
    lay.setAttribute('uv',new T.Float32BufferAttribute(uv,2));lay.setAttribute('lightTone',new T.Float32BufferAttribute(tones,3));lay.setIndex(elements);
    lp(lamps,null,Boroughs10.lightMaterial);
    plants.finish(m.parent,'林缘花境',QuayPlant10.foliage);
    drifts.finish(fine.parent,'低矮野花',QuayPlant10.foliage);
    return {span,path,profile,sweep}
 }
 const holder={root,places,byId,ground};
 for(const [code,group,index10,x,surveyY,z,w,d,key,name,road,ex,ey,ez,tx,ty,tz] of sites){
    const a=Math.atan2(tx-x,tz-z),c=cos(a),s=sin(a),id='meadow'+code;
    // The original survey was a disk large enough to turn the facility.
    // Fit the smaller actual footprint, keeping only a shallow stone bed.
    let y=0;
    for(let i=-6;i<=6;i++)for(let j=-5;j<=5;j++){
       const u=w*i/12,v=d*j/10;
       y=max(y,groundY(x+c*u+s*v,z+c*v-s*u)+.235)
    }
    y=Math.ceil(max(surveyY-1.59,y)*1000)/1000;
    const at=(u,h,v)=>new V(x+c*u+s*v,y+h,z+c*v-s*u);
    const lot={x,y,z,w,d,a,c,s,id,at,group,index:index10,code,town:{id:key,name},road,
       edge:{x:ex,y:ey,z:ez},landing:{x:tx,y:ty,z:tz}};
    const p=ShoreVenues10.build(lot,designs[group],name,key,holder);
    for(let g of [p.main,p.close])for(let o of g.children){
       if(o.material?.transparent||o.material===QuayPlant10.foliage||o.material===pebble||o.material===R8.frameMat)continue;
       TownLight10.glaze(o,1)
    }
    // The primary activity is distinct from the optional seats and
    // lookout actions. Walking still uses the normal proximity test.
    const sideActivity={G09:2,G04:1,G07:1,G13:1,G18:1,G25:1,G23:2,G24:2,G31:2,G32:2};
    p.button=p.actions[sideActivity[code]??0];
    Trips.shortcuts[id]=guest=>play(id,guest);
    index(p)
 }
 function play(id,guest=null){
    const p=byId.get(id),a=p?.button;
    if(!a||Trips.active)return false;
    // A visitor or partner may be at the centre of the action marker.
    // Keep the arrival in range. Never place a person in the equipment.
    const near=safeSite(a.x,a.z,a.y,false,max(.48,a.range-.35),state.peer);
    if(!near||hypot(near.x-a.x,near.z-a.z)>a.range||abs(near.y-a.y)>.25){
       toast('这里有人在用，走到活动台边再试。',2.21);return false
    }
    place(near.x,near.z,-p.a,-.083,near.y);
    a.fn(guest);
    return !!Trips.active
 }
 function map(path,rect,inside){
    for(const p of places){
       const {x,z,w,d,a}=p.lot;
       if(!inside(x,z,p.span+13))continue;
       path(p.path.map(v=>[v.x,v.z]),3.16,'#e4c594');
       rect(x,z,w,d,p.info.surface==='grass'?'#71935a':p.info.surface==='wood'?'#c0936c':'#dcd5bf',a/rad)
    }
 }
 function update(camera,q){
    const pos=camera.position;
    for(const p of places){
       const y=pos.y-p.y,h=y-clamp(y,0,p.height);
       const d=(pos.x-p.x)**2+(pos.z-p.z)**2+h*h;
       p.root.visible=d<(q===0?1150:1733)**2;
       if(!p.root.visible)continue;
       p.distant.visible=d>(q===0?250:345)**2;p.main.visible=!p.distant.visible;
       p.group.visible=p.close.visible=d<(q===0?54:79)**2
    }
 }
 detailCallbacks.push(update);
 return {root,places,byId,revision:1,update,reserved,tyre,map,location,play}
})();
partial9.meadowParks=MeadowParks10;
partial9.meadowMarkings=meadowMarkings10();
