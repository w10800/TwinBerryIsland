// 珊瑚航海城 · 归帆步行街. The two central kerbs and the 20 m
// reservation stay on the existing civic datum; only the east–west
// avenue remains a through route. No stop or building changes position.
const SailPromenade10=(()=>{
 'use strict';
 const {abs,min,max,hypot,sin,cos,PI,ceil,floor}=Math;
 const turnRadius=2.54;
 // Both the axle contacts and the two mesh levels follow this profile.
 function crown45(t,a,b){
    const d=max(a-t,t-b),u=max(0,min(1,(d+14.2)/3.2,(8-d)/1.9));
    return .009+.047*u*u*(3-2*u)
 }
 const id='sailWalk10',title='珊瑚航海城 · 归帆步行街';
 let site=null;
 // Called by the actual traffic builder and by its lightweight planner.
 // Reuse every driver from the two loops that shared the northern cut.
 function route(city,v,pair,survey,sim,split){
    const {q,cross:walk,main,start,end,parallel,edge}=v;
    const street=(along,j)=>q.streets.find(r=>r.orientation===along&&r.j===j);
    const cross=street(false,1),west=street(false,-1),north=street(true,-3),park=street(true,-1);
    const former=city.loops.filter(l=>!pair.includes(l)&&l.legs.some(e=>e.road===walk));
    if(former.length!==2||!cross||!west||!north||!park)throw Error('归帆街外环线路变更');
    function replace(removed,trip,speed){
       const i=city.loops.indexOf(removed[0]);
       city.loops=city.loops.filter(l=>!removed.includes(l));city.loops.splice(i,0,trip);
       if(!sim)return;
       for(let j=5;j<trip.table.length;j+=6)trip.table[j]=min(speed,trip.table[j]);
       const cars=removed.flatMap(l=>l.cars),space=trip.length/cars.length;
       cars.forEach((c,k)=>{
          c.loop=trip;c.d=(k+.446+.125*sin(k*2.185))*space;
          sim.pose(trip,c.d,c);c.vel=sim.initialSpeed(c,city.clock);trip.cars.push(c)
       });
       sim.orderLane(trip)
    }
    const loop=survey(city,[north,cross,park,west],former[0].seed-q.index*901);
    split(loop);replace(former,loop,7.25);
    const service=survey(city,[main,end,main,start],pair[0].seed-q.index*901,true);
    split(service);replace(pair,service,6.86);
    // The short return uses only the previously surveyed local street.
    // Both ends turn back before the through road and the south loop.
    // Stay beyond the full-width boulevard, zebra and stop bar.
    const a=parallel.cross+parallel.width*.5+12.4,b=edge.cross-15.6;
    const stem=survey(city,[cross,{...edge,cross:b},cross,{...parallel,cross:a}],821,true,false,turnRadius);
    // The wheel origin is already five millimetres above the survey.
    stem.deck45={orientation:false,graded:true,grade:t=>cross.grade(t)+crown45(t,a,b)-.005};
    split(stem);if(sim)for(let k=5;k<stem.table.length;k+=6)stem.table[k]=min(5.16,stem.table[k]);
    const old=pair.flatMap(l=>l.legs.filter(e=>e.road!==walk)
       .map(e=>({road:e.road,a:min(e.a,e.b),b:max(e.a,e.b)})));
    city.doubleWay={...v,x:cross.cross,cross,walk,old,service,stem,loop,a,b};
    if(city.loops.some(l=>l.legs.some(e=>e.road===walk)))throw Error('归帆街内仍有机动车')
 }
 function segment(q,r,s){
    // Through traffic uses the boulevard. The two pedestrian galleries
    // sit behind the same flush kerbs as the other 27 districts.
    lot(q).segments.push(s)
 }

 const tide=0x638986,ink=0x284b55,shell=0xd8c9ae,salt=0xece2ce,brass=0xa98554,coral=0xbc7154,
    pavingEdge=0x968a78,shadow=0x435b60,wood=0x946341,blue=0x396d80,pool=0x65aab0,glow=0xffd8a1;
 const sides=[-1,1];
 function lot(q){
    if(site&&site.q===q)return site;
    const r=q.streets.find(t=>!t.orientation&&!t.j);
    return site={q,r,id,title,segments:[],crossings:[],seats:[],art:[],plants:[],lights:[],awnings:[],actions:[],lanes:[],paint:[],waypoints:[]}
 }
 function flag(kit,p,y,c,n=0,style=-1){
    // A small inlay or pavement loft, clockwise in plan. Skip no physical
    // surface: the entire street slab still comes from the town survey.
    const [a,b,d,e]=p.map(([x,z])=>[x,typeof y==='function'?y(z):y,z]);
    if((b[2]-a[2])*(d[0]-a[0])>(b[0]-a[0])*(d[2]-a[2]))kit.face(a,b,d,e,c,style,1,1,n);
    else kit.face(a,e,d,b,c,style,1,1,n)
 }
 function rosette(m,x,y,z,r){
    const pt=(i,k)=>[x+r*k*cos(i),z+r*k*sin(i)];
    for(let j=0;j<32;j++){
       const a=j*PI/16,b=a+PI/16;
       flag(m,[pt(a,.934),pt(b,.934),pt(b,1),pt(a,1)],y,brass);
       flag(m,[pt(a,.816),pt(b,.816),pt(b,.916),pt(a,.916)],y,j%4?0x8f9788:ink,+(j%4===0));
       flag(m,[pt(a,.075),pt(b,.075),pt(b,.813),pt(a,.813)],y,0xd5ceb7)
    }
    for(let j=0;j<8;j++){
       const a=j*PI/4,d=.178,v=j%2?.488:.774;
       flag(m,[pt(a,.002),pt(a-d,.176),pt(a,v),pt(a,.271)],y+.008,j%2?brass:blue);
       flag(m,[pt(a,.002),pt(a+d,.176),pt(a,v),pt(a,.271)],y+.008,j%2?coral:ink)
    }
 }
 function paving(q,s,kit,past){
    const d=lot(q),{a,b,road:r}=s;
    const x=q.x,z=(a+b)*.5,L=b-a,y=q.G;
    d.segments.push(s);
    const bridge=abs(z-q.ravine.z)<23;
    for(let t of [kit,past]){
       const fill=(X,W,h,col,style=-4)=>t.horizontal(x+X,y+h,z,W,L,col,style);
       fill(0,20,.011,bridge?0xae8055:0xc8b69a,-2);
       fill(0,6.44,.016,bridge?0xc99c72:0xe1d6bd);
       for(let e of sides){
          fill(e*4.808,3.175,.018,bridge?0x9f7050:0xa6b7a0);
          fill(e*6.262,.277,.021,ink,-1);
          fill(e*3.209,.174,.025,(e>0?0x33696e:0x447d7c),-1);
          if(t===past)continue;
          fill(e*2.982,.062,.024,brass,-1);
          fill(e*3.443,.086,.026,brass,-1);
          fill(e*8.983,1.908,.015,bridge?0xa5794f:0xc3b296);
          for(let j=0;j<floor(L/3.38);j++)t.horizontal(x+e*2.674,y+.022,a+1.764+j*3.38,.116,.117,0x799892,-1)
       }
    }
    const n=ceil(L/(bridge?.469:2.778));
    for(let i=1;i<n;i++){
       const v=a+L*i/n;
       if(!bridge&&abs(v-z)<2.45)continue;
       kit.horizontal(x,y+.027,v,6.044,bridge?.017:.033,bridge?wood:0x9d9585,-1);
       if(!bridge)for(let e of sides)kit.horizontal(x+e*7.266,y+.022,v+.883,1.684,.033,pavingEdge,-1)
    }
    if(!bridge)rosette(kit,x,y+.032,z,min(2.18,.131*L));
    for(const frontage of s.frontage){
       const e=frontage.x<x?-1:1,u=x+6.576*e;
       for(let t of [kit,past])t.horizontal(u,y+.032,frontage.z,6.797,5.639,0xd8cab3,-3);
       for(let k of sides)kit.horizontal(u,y+.034,frontage.z+k*2.678,6.747,.117,brass,-1)
    }
 }
 function crossing(q,n,kit,past){
    const {x,z,h,v}=n,X=v.width*.5,Z=h.width*.5,Y=max(h.grade(x),v.grade(z));
    const trans=n.edges.filter(k=>k.road===h&&k.motor);
    const lane=max(...trans.map(s=>s.driveWidth*.5),0),motor=lane>.01;
    const data={x,z,y:Y,lane,Z,motor,j:h.j,marks:[],signals:[]};lot(q).crossings.push(data);
    for(let t of [kit,past]){
       const bar=(u,w,a,b,y,col,type=-1,lit=0)=>t.horizontal(x+u,Y+y,z+w,a,b,col,type,lit);
       // Continuous survey course under the stone, including the all-pedestrian junction.
       bar(0,0,X*2,Z*2,.012,0xc5b49a,-2);
       bar(0,0,6.44,Z*2,.016,shell,-4);
       for(let e of sides)bar(e*3.311,0,.206,Z*2,.019,ink);
       if(!motor){
          bar(0,0,X*2,3.5,.023,0xd8c6a4,-3);
          if(t===kit)rosette(t,x,Y+.031,z,2.245);
          continue
       }
       const C=!h.j?0x47575d:0x54676a;
       bar(0,0,X*2,lane*2,.025,C,-2);
       // Only through lanes receive asphalt. The promenade meets a flush,
       // marked passage, with a pair of tactile panels on each landing.
       for(let side of sides){
          bar(0,side*(lane+.488),6.45,.446,.029,0xd4ab73);
          bar(0,side*(lane+.922),6.45,.079,.03,pavingEdge);
          // Incoming lanes stop before the stripe; the outbound mouth
          // stays open, without a second line across the exiting traffic.
          bar(side*6.777,-side*lane*.5,.228,lane-.203,.037,0xf0ebde);
          for(let k of sides)bar(side*7.341,k*(lane-.199),5.245,.109,.038,0xe6decf);
          if(h.j===0){
             bar(side*7.558,.126,4.88,.099,.043,0xe6b964,-1,1);
             bar(side*7.558,-.126,4.88,.099,.043,0xe6b964,-1,1)
          }
       }
       const count=floor((lane-.197)/.842);
       for(let i=-count;i<=count;i++)bar(0,i*.842,5.74,.405,.041,0xf2ebe0);
       if(t===kit){
          data.marks.push(x);
          for(let s of sides)for(let i=-8;i<=8;i++)bar(i*.357,s*(lane+.488),.059,.312,.038,0xaa7541)
       }
    }
 }
 // Keep the two through sidewalks outside the swept corners of the
 // shuttle, with the approach edge and the turn tangent at each join.
 function turnBay(q,v,kit,past){
    const x=v.x,h=offset=>t=>v.cross.grade(t)+offset;
    // The ground follows the same cross-sections as the wearing
    // course. A second freestanding slab would stop an approaching
    // scooter tyre before it can climb the shallow transition.
    const deck=t=>v.cross.grade(t)+crown45(t,v.a,v.b),pads=[];
    const half=.5*min(7.96,v.cross.width-5.76);
    game.surface((u,t,ref)=>{
       if(abs(u-x)>4.76||t<v.a-8||t>v.b+8)return null;
       if(t>v.a+14.2&&t<v.b-14.2){
          const y=deck(t);
          return abs(u-x)<=half&&(ref==null||ref>=y-.46)?y:null
       }
       for(const p of pads){
          if(t<p.lo||t>p.hi)continue;
          const f=(t-p.z)*p.inv;
          if(u<p.xl+f*p.dx||u>p.xr+f*p.dw)continue;
          const y=p.y+f*p.dy;
          if(ref==null||ref>=y-.46)return y
       }
       return null
    });
    function course(pts){
       for(const target of [kit,past])flag(target,pts,deck,0x616e6d,0,-2);
       const [[xl,z],[xr],[r,t],[l]]=pts;
       pads.push({lo:min(z,t),hi:max(z,t),z,inv:1/(t-z),xl,xr,dx:l-xl,dw:r-xr,y:deck(z),dy:deck(t)-deck(z)})
    }
    const ease=t=>{t=max(0,min(1,t));return t*t*(3-2*t)};
    for(const [dir,z] of [[-1,v.a],[1,v.b]]){
       const p=(u,t)=>[x+u,z+dir*t],width=t=>3.98+.78*ease(t<0?(t+11)/9:(6.1-t)/5);
       const fill=(u,w,a,b,lo,hi,y,c,kind=-1)=>{
          const corners=[p(a,u),p(b,u),p(hi,w),p(lo,w)];
          for(const target of [kit,past])flag(target,corners,h(y),c,0,kind)
       };
       // The crown covers the straight curb under both flares. Carry
       // the original stone cap around each bay and back to the street.
       for(const [first,last,count] of [[-14.2,-11,12],[6.1,8,10]]){
          for(let j=0;j<count;j++){
             const u=first+(last-first)*j/count,w=first+(last-first)*(j+1)/count;
             const points=[p(-3.93,u),p(3.93,u),p(3.93,w),p(-3.93,w)];
             course(points)
          }
       }
       const steps=27;
       for(let j=0;j<steps;j++){
          const u=-11+17.1*j/steps,w=-11+17.1*(j+1)/steps;
          const a=width(u),b=width(w);
          course([p(-a,u),p(a,u),p(b,w),p(-b,w)]);
          for(const e of sides)fill(u,w,(a-.049)*e,(a+.049)*e,(b-.049)*e,(b+.049)*e,.067,0xb4b5a3)
       }
       const ink=pts=>flag(kit,pts,h(.071),0xefe6d6,1);
       const arc=(t,r)=>p(r*cos(t),r*sin(t));
       for(let j=0;j<24;j++){
          const a=PI*j/24,b=PI*(j+1)/24;
          if(j%6<4)ink([arc(a,turnRadius-.088),arc(b,turnRadius-.088),
             arc(b,turnRadius+.088),arc(a,turnRadius+.088)])
       }
       const at=t=>2.055+(turnRadius-2.055)*ease(1+t/9.76);
       for(const e of sides)for(let i=0;i<3;i++){
          const u=-9.56+i*3.06,w=u+1.97;
          ink([p(e*at(u)-.082,u),p(e*at(u)+.082,u),p(e*at(w)+.082,w),p(e*at(w)-.082,w)])
       }
    }
 }

 function finish(q,v,kit,past){
    const d=lot(q),{segments,crossings,seats,art,plants,lights,awnings,actions}=d;
    const {group,model,hash,travertine:stone,luminous:lit,brushed:metal,plain,ipe:teak,oak,wool,shadedGlass:glass}=R8;
    turnBay(q,v,kit,past);
    for(const n of q.slow10.nodes)if(n.v===v.walk){
       const approaches=n.edges.filter(s=>s.road===n.h&&s.motor);
       const lane=max(0,...approaches.map(s=>s.driveWidth*.5));
       crossings.push({x:q.x+22.15,z:n.z,y:q.G,lane,Z:n.h.width/2,motor:!!lane,j:n.h.j,
          marks:lane?[q.x+22.15]:[],signals:[]})
    }
    d.root=group(title,q.near||scene);d.entry={x:q.x+22.15,y:q.G,z:q.z-38.35};
    d.waypoints=[{x:q.x+22.15,y:q.G,z:v.walk.a},...crossings.map(({x,y,z})=>({x,y,z})),{x:q.x+22.15,y:q.G,z:v.walk.b}];
    const groups=[],flora=landscapeGroup('归帆 · 岸街绿荫',1037),G=q.G,X=q.x;
    const get=z=>{
       const k=max(0,min(3,floor((z-417)/120)));
       if(!groups[k]){
          const at=(tag,reach,near=0)=>model(R8.visibility(group('归帆 · '+tag+(k+1),d.root),X,G,477+k*120,reach,near),false);
          groups[k]={m:at('林下街角',351),f:at('饰面',166),a:at('远帆',1315,351)}
       }
       return groups[k]
    };
    const body=(x,z,w,D,l,h,kind)=>block(x,z,w,D,0,G+l,G+h,kind);
    const pad=(x,z,width,length,y,col)=>kit.horizontal(x,G+y,z,width,length,col,-1);
    function act(x,z,r,label,fn){
       const a=R8.action(x,G,z,r,label,fn,()=>!state.travel&&abs(P.y-G)<.397,.159);
       actions.push(a);return a
    }
    function choose(){
       const items=[q.ravine,...q.civicSites].map(a=>{
          const direction=a.z<q.z?'北侧':'南侧',side=a===q.ravine?'水园':a.x<X?'西廊':'东廊';
          return [a.title,'步行 '+Math.round(hypot(P.x-a.entry.x,P.z-a.entry.z))+' 米 · '+direction+' · '+side,
             ()=>navigateTo(a.id)]
       });
       items.push(['城际观光车','东西大道两边均有候车点',()=>Liner100.menu(q)]);
       Trips.pick('归帆街 · 街区路标','沿水园木桥、商业双塔和市集步行。横街仍有车辆，请走斑马线。',items)
    }
    function rest(x,z,side,label,watch=false){
       const trip={kind:'townSeat',title:label,zoom:false};
       trip.buttons=[['KeyC',()=>trip.zoom?'全景':'望远',()=>trip.zoom=!trip.zoom],
          ['KeyF','留影',()=>Trips.snapshot(label)],['KeyE',watch?'离开':'起身',()=>Trips.leave(),'main']];
       trip.tick=(dt,j)=>{
          trip.pan+=dt*(j?.h||0);trip.tilt=max(-.823,min(1.08,trip.tilt+(j?.v||0)*dt));
          Trips.status(label,'左右环顾 · C 调焦 · F 拍照')
       };
       trip.lens=()=>Trips.camera(x,G+(watch?1.672:1.348),z,(watch?side:-side)*PI*.5+trip.pan,trip.tilt-(watch?.182:.041),trip.zoom?28:64);
       return Trips.begin(trip)
    }
    function light(x,z,h=2.969){
       const {m,f}=get(z);
       m.panel(x,G+h*.431,z,.139,h*.874,.147,ink,metal);
       m.panel(x,G+h*.914,z,.159,h*.197,.164,glow,lit);
       m.panel(x,G+h*1.013,z,.316,.074,.288,brass,metal);
       f.disc(x,G+.13,z,.186,.267,0x736855,metal,10);
       f.panel(x,G+h*.843,z,.194,.038,.195,brass,metal);
       Skyline9.lamp(x,G+h*.943,z,.771,.194,.891);
       body(x,z,.188,.188,-.04,h+.083,'post');lights.push({x,z,h,y:G})
    }
    function bench(e,z,label='归帆街 · 看人来人往',cafe=false){
       const {m,f}=get(z),x=X+e*(cafe?25.65:25.61);
       const L=cafe?3.014:3.455;
       const apron=X+e*25.434;
       pad(apron,z,2.943,L+.866,.036,0x8b9b92);
       body(apron,z,2.943,L+.866,-.263,.033,'slab');
       m.panel(x,G+.258,z,.664,.446,L,0xbba890,stone);
       m.panel(x,G+.478,z,.744,.088,L+.088,wood,teak);
       m.panel(x+e*.367,G+.773,z,.089,.444,L,0xa26946,teak,0,[-.001,0,-e*.106]);
       for(let i=-2;i<=3;i++)f.panel(x+(i-.5)*.114,G+.537,z,.099,.032,L+.067,0xc88f5f,oak);
       for(let k of sides){
          f.panel(x,G+.635,z+k*L*.397,.658,.069,.063,brass,metal);
          m.panel(x,G+.341,z+k*L*.415,.706,.581,.056,ink,metal);
          f.panel(x+.394*e,G+.766,z+k*L*.421,.058,.45,.063,brass,metal)
       }
       f.panel(x-e*.336,G+.302,z,.025,.033,L-.23,glow,lit);
       body(x,z,.846,L+.083,-.033,1.031,'bench');
       const caption=cafe?'树下冰饮':'靠背长椅';
       const p={x,y:G,z,e,label,cafe};
       if(!cafe)p.action=act(x-e*.762,z,1.728,caption+' · 坐下',()=>rest(x,z,e,label));
       else {
          const t=x-e*1.02;
          for(let k of sides){
             const u=z+k*.857;
             m.disc(t,G+.438,u,.053,.83,ink,metal,7);
             m.disc(t,G+.866,u,.473,.054,shell,stone,16);
             f.disc(t,G+.837,u,.482,.041,brass,metal,16);
             f.disc(t,G+1.019,u,.076,.232,k>0?0x736648:0xc27943,plain,10);
             f.disc(t,G+1.142,u,.09,.024,salt,stone,10);
             f.pole([t,G+1.152,u],[t+.024,G+1.296,u+.021],.009,0x66816b,plain,5);
             body(t,u,.967,.967,.022,1.149,'table')
          }
          p.action=act(t-e*.721,z,1.761,caption+' · 去咖啡馆点单',()=>Life9.service('cafe'))
       }
       seats.push(p)
    }
    function mast(e,z,style=0){
       const {m,f}=get(z),x=X+e*25.34,span=style?4.185:5.17;
       const roof=Skins10.create(0,0,0,.143),color=style?0xcce3d8:0xf4e8ca;
       const path=(s,k)=>{
          const wave=sin(PI*s),knot=.262*wave;
          const u=x+e*k*(1.437+.166*wave);
          return [u,G+3.66+.696*wave+k*.303*cos(s*PI)+.117*k*k-knot*.43,z+span*(s*2-1)+k*.222]
       };
       for(let j=0;j<16;j++){
          const t=j/16,w=(j+1)/16;
          for(let k of [-1,0]){
             const a=path(t,k),b=path(t,k+1),c=path(w,k+1),d=path(w,k);
             m.face(a,b,c,d,color,wool);roof(a,b,c,d);
             if(j%4===0)f.pole(a,b,.024,brass,metal,6)
          }
          for(let k of sides){
             const p=path(t,k),r=path(w,k);
             m.pole(p,r,.053,brass,metal,7);
             const low=t=>[t[0],t[1]-.061,t[2]];
             f.pole(low(p),low(r),.021,glow,lit,6)
          }
       }
       for(let k of sides){
          const t=z+span*.897*k,Xp=x+e*.886;
          m.disc(Xp,G+2.113,t,.086,4.228,ink,metal,9);
          m.disc(Xp,G+4.163,t,.099,.183,glow,lit,8);
          f.disc(Xp,G+.226,t,.172,.412,brass,metal,9);
          for(let dir of sides){
             const a=path(k===1?1:0,dir);
             m.pole([Xp,G+3.146,t],a,.044,ink,metal,7);
             f.pole([Xp,G+4.186,t],a,.013,brass,metal,5)
          }
          body(Xp,t,.216,.219,-.08,4.27,'post')
       }
       // Carry the true silhouette into the aerial tier. One shared
       // material per sector, with no repeated underside mesh or labels.
       const sky=get(z).a;
       for(let i=0;i<6;i++)for(let j=-1;j<1;j++){
          const p=path(i/6,j),u=path(i/6,j+1),v=path((i+1)/6,j+1),w=path((i+1)/6,j);
          sky.face(p,u,v,w,color,plain)
       }
       for(let k of sides){
          const t=z+span*.897*k;
          sky.panel(x+e*.886,G+2.017,t,.153,4.084,.164,ink,plain)
       }
       awnings.push({x,z,e,span,at:path});
       bench(e,z,style?'潮园 · 树下小憩':'归帆街 · 帆下听风',style===1)
    }
    function bed(e,z,L,seed,tree=true){
       const {m,f}=get(z),x=X+25.36*e,W=1.936;
       const tint=seed%3?0xd3c9b5:0xb7b4a9;
       m.panel(x,G+.286,z,W,.546,L,tint,stone);
       m.panel(x,G+.523,z,W+.091,.101,L+.104,0xb8aa90,stone);
       m.panel(x,G+.577,z,W-.287,.113,L-.271,0x4d6240,plain);
       f.panel(x-e*(W*.5+.058),G+.456,z,.021,.029,L-.052,glow,lit);
       f.panel(x+e*(W*.5+.056),G+.449,z,.018,.023,L-.051,brass,metal);
       body(x,z,W+.079,L+.066,.007,.672,'planter');
       for(let j=0;j<ceil(L*.867);j++){
          const p=z-L*.5+.666+j*1.048;
          const t=Canopy10.frame(x+.247*sin(j*2),G+.776,p,.471,.577,.556,j*2.4+seed);
          Canopy10.clump(flora.add,t,[0x8eb964,0x7d985c,0x63955c][(seed+j)%3],(seed+j)%3,215,22,false);
          for(let h=0;h<8;h++){
             const a=h*2.4+seed,U=.36*cos(a),V=.32*sin(a),u=x+U,w=p+V,H=.991+.275*hash(seed+j,h);
             f.face([u,G+.62,w],[u+U*.67+V*.247,G+H-.181,w+V*.625-U*.351],
               [u+U,G+H,w+V],[u+U*.67-V*.268,G+H-.144,w+V*.613+U*.278],h%3?0x71a055:0x528569,plain);
             if(h===0||h===6)f.face([u-.13,G+H,w-.111],[u-.142,G+H+.096,w+.093],
                [u+.082,G+H,w+.119],[u+.134,G+H+.068,w-.084],h?0xf3c886:0xe48875,plain)
          }
       }
       if(tree){
          const h=6.137+hash(seed,81)*2.816,w=h*(.262+hash(seed,16)*.066);
          Canopy10.plant(flora.add,Canopy10.frame,x,G+.56,z,h,w,.973,hash(31,seed)*PI*2,
             color(seed%5?0xe1ecc5:0xe7cc99,.877),color(0xe0c296,.847),seed%4,38,142,1377,true);
          body(x,z,.333,.337,.513,h*.785,'trunk');canopyAt(x,z,w*.864,G+h*.447,G+h+.622)
       }
       const sky=get(z).a;
       sky.panel(x,G+.247,z,W,.476,L,tint,plain);
       sky.panel(x,G+.592,z,W-.21,.233,L-.212,seed%3?0x659054:0x7e9957,plain);
       plants.push({x,z,L,tree})
    }

    // The silhouettes of three racing dinghies at the theatre corner.
    // A timber hull, separate sail cloths, shrouds and a copper waterline.
    function fleet(e,z){
       const x=X+e*25.219,{m,f}=get(z);
       m.panel(x,G+.272,z,2.113,.487,7.716,ink,stone);
       m.panel(x,G+.514,z,2.042,.038,7.568,pool,glass);
       body(x,z,2.111,7.719,0,2.79,'sculpture');
       for(let j=-1;j<=1;j++){
          const a=.612+.674*j,u=x+.339*j,t=z+j*2.463,scale=j?.862:1.371;
          const p=(s,h,k)=>[u+scale*(s*cos(a)+k*sin(a)),G+.578+h*scale,t+scale*(k*cos(a)-s*sin(a))];
          const hull=(s,k)=>p(s*.216*(.112+sin((k+.911)*PI/1.82)),.186+.087*(k+.211)**2,k);
          for(let i=0;i<8;i++){
             const a=-.911+i*.22775,b=a+.22775;
             m.face(hull(-1,a),hull(1,a),hull(1,b),hull(-1,b),0xb68455,teak);
             for(let r of sides)m.face(hull(r,a),hull(r,b),p(0,-.063,b),p(0,-.063,a),j?blue:coral,metal)
          }
          m.pole(p(0,.113,-.121),p(0,1.618,-.121),.024,brass,metal,6);
          for(let k of sides){
             const sail=(u,t)=>p(.276*sin(u*PI)*(1-t),.303+(1.246-u*.074)*t,-.121+k*(.043+u*.731*(1-t)));
             const tint=k<0?salt:j===0?0xbf6e49:j>0?0x73a19a:0x517d95;
             for(let n=0;n<5;n++){
                const a=n/5,b=(n+1)/5;
                m.face(sail(a,0),sail(b,0),sail(b,.982),sail(a,.982),tint,wool);
                f.pole(sail(b,.003),sail(b,.974),.005,brass,metal,4)
             }
             f.pole(p(0,1.592,-.119),hull(k,k*.746),.007,ink,metal,4)
          }
          f.panel(x,G+.545,t,1.892,.023,.043,glow,lit)
       }
       art.push({x,z})
    }
    function board(e,z,name,sub){
       const x=X+e*25.22,{m,f}=get(z),y=G+1.616;
       m.panel(x,y,z,.161,1.038,2.866,ink,metal);
       for(let k of sides){
          m.panel(x,G+.611,z+k*1.177,.096,1.206,.096,brass,metal);
          f.panel(x,y+.438*k,z,.174,.038,2.918,glow,lit)
       }
       R8.plaque(m.parent,x-e*.086,y,z,name,sub,2.738,-e*PI/2,{bg:'#244854',rim:'#e1bb83',ink:'#fff7df'});
       body(x,z,.174,2.928,-.037,2.18,'sign');
       const index=act(x-e*.976,z,2.976,'归帆街 · 看沿街导览',choose);
       art.push({x,z,index})
    }
    function scope(e,z){
       const x=X+e*23.567,{m,f}=get(z);
       m.disc(x,G+.086,z,.271,.168,brass,metal,12);
       m.disc(x,G+.727,z,.073,1.421,ink,metal,9);
       m.disc(x,G+1.401,z,.147,.214,brass,metal,12);
       const p=(t,s)=>[x+e*t,G+1.559-.176*t,z+s];
       for(let k of sides){
          m.pole(p(-.19,k*.128),p(.291,k*.128),.09,ink,metal,12);
          f.pole(p(.22,k*.128),p(.241,k*.128),.109,brass,metal,11);
          f.pole(p(-.26,k*.128),p(-.197,k*.128),.068,shell,metal,9)
       }
       body(x,z,.538,.513,0,1.71,'post');
       art.push({x,z,index:act(x-e*.783,z,1.892,'望远镜 · 看水园',()=>rest(x,z,e,'归帆街 · 观水台',true))})
    }
    // The sculpture, sail shades and low benches line the outer edge.
    // The entire 3.5 m through sidewalk is left continuous at the crossing.
    const occupied=[];
    function station(e,nominal,radius,make,search=22){
       for(let j=0;j<=search*2;j++){
          const z=nominal+(j%2?1:-1)*Math.ceil(j/2);
          if(z<v.walk.a+radius+1.33||z>v.walk.b-radius-1.33)continue;
          if(crossings.some(c=>abs(c.z-z)<c.Z+radius+2.17)||abs(z-q.ravine.z)<28.63+radius)continue;
          if(q.mall?.cells.some(c=>(c.x-X)*e>0&&abs(c.x-X)-c.rx<35&&abs(c.z-z)<radius+5.37))continue;
          if(occupied.some(p=>p.e===e&&abs(p.z-z)<radius+p.radius+.82))continue;
          occupied.push({e,z,radius});make(z);return
       }
    }
    for(const e of sides){
       station(e,e<0?780:633,4.65,z=>fleet(e,z));
       station(e,e<0?625:706,1.61,z=>board(e,z,e<0?'归帆步行街':'水园 · 帆影南街',
         e<0?'G U I F A N    /    S A I L    W A L K':'CANAL GARDEN    /    SOUTH MARKET'));
       for(const [i,z]of [479,611,719,795,868,903].entries())
          station(e,z,5.54,p=>mast(e,p,(i+(e>0?1:0))%2));
       for(let z of [432,498,615,757,878,914])station(e,z,2.25,p=>bench(e,p));
       for(let z of [429,467,507,607,642,714,765,799,834,880])
          station(e,z,2.48,p=>bed(e,p,4.71,p+e,false),16);
       for(let z of [436,474,516,601,715,752,793,853,901])
          station(e,z,.255,p=>light(X+e*25.743,p,3.157),9)
    }
    scope(1,q.ravine.z-6.325);scope(-1,q.ravine.z+6.593);
    for(const k of crossings)if(k.motor)for(let e of sides)for(let s of sides)
       k.signals.push({x:X+e*23.61,z:k.z+s*(k.lane+.553)});
    flora.finish();
    for(let g of groups){if(!g)continue;g.m.end();g.f.end();g.a.end()}
    Trips.point(id,title,d.entry.x,G,d.entry.z,0,-.079,'沿东侧行廊经过水园，北行可到蝶汀谷。西侧有帆船展台与观景座。',1.21);
    Trips.shortcuts[id]=choose
 }
 function people(q,lane,stay){
    const d=site;
    if(!d||d.q!==q||d.lanes.length)return;
    // Stop on the near kerb; the next visitor starts on the far side.
    for(let [i,s]of d.segments.entries())for(let e of sides){
       if(s.b-s.a<18)continue;
       const night=e>0||i%2===1,x=q.x+e*21.61;
       const to=i===2?q.ravine.id:i===3?'citysail_twin':id;
       const l=lane(to,x,e<0?s.a+2.57:s.b-2.57,x,e<0?s.b-2.57:s.a+2.57,{h:q.G,night});
       l.road=s.road;l.story='沿着铜色地砖走，水园木桥的两侧都能看船。';d.lanes.push(l)
    }
    for(let p of d.art)if(!p.index){
       const e=p.x>q.x?1:-1;
       const person=stay(id,q.x+23.162*e,p.z,PI*e*.5,q.G,'看船模');
       person.story='这三艘小帆船的帆向都不一样。风从水园过来，傍晚这里最凉快。';d.lanes.push(person)
    }
 }
 return {id,route,segment,paving,crossing,finish,people,get site(){return site}}
})();
