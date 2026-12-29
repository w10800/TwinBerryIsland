
// All distances, lanes and markings are in world metres. The path catalogue
// is also used by the bus controller, map and vegetation exclusion checks.
const Roads9=(()=>{
 const {group,model,draw,phong,lerp:L,smooth:S,brushed,plain,travertine,ipe}=R8;
 const saved=frame.clone();setFrame();
 const root=group('双莓岛 · 滨海公路和步桥');
 const routes=[],byId={},stops=[],junctions=[];
 const roadY=1.686,footY=1.734,boardY=1.998;
 const ink=0x193c3f,rail=0x37504e,steel=0x99aaa4,ivory=0xf1ebd6,brass=0xbc8853,teal=0x306e67;
 const sand=0xdbc7a9,amber=0xedba64;
 const mix2=(a,b,t)=>[L(a[0],b[0],t),L(a[1],b[1],t)];
 const dist2=(a,b)=>hypot(b[0]-a[0],b[1]-a[1]);
 // Insert a tangent quadratic where there is a through bend. The adjoining
 // straight portions are unchanged, including the centre of every junction.
 function round(control){
   const pts=[control[0].slice(0,2)];
   for(let i=1;i<control.length-1;i++){
     const a=control[i-1],b=control[i],c=control[i+1],r=b[2]||0;
     if(r<.01){pts.push(b.slice(0,2));continue}
     const f=mix2(b,a,r/dist2(a,b)),g=mix2(b,c,r/dist2(c,b));
     const count=Math.ceil(r*1.4);
     for(let j=0;j<=count;j++){
       let t=j/count;
       pts.push(mix2(mix2(f,b,t),mix2(b,g,t),t))
     }
   }
   pts.push(control[control.length-1].slice(0,2));
   return pts
 }
 const grid=new Map(),blockSize=40;
 const key=(i,j)=>(i+64)*144+j+64;
 function addLine(id,name,width,controls,kind='road'){
   const pts=round(controls),segments=[],dist=[0],crossings=[],clip=[];
   let length=0;
   for(let j=1;j<pts.length;j++){
     const a=pts[j-1],b=pts[j],len=dist2(a,b);
     const tx=(b[0]-a[0])/len,tz=(b[1]-a[1])/len;
     let s={x:a[0],z:a[1],tx,tz,len,d:length,id,width};
     segments.push(s);length+=len;dist.push(length);
     for(let i=Math.floor((min(a[0],b[0])-89)/blockSize);i<=Math.floor((max(a[0],b[0])+89)/blockSize);i++)
     for(let k=Math.floor((min(a[1],b[1])-89)/blockSize);k<=Math.floor((max(a[1],b[1])+89)/blockSize);k++){
        const h=key(i,k);
        if(!grid.has(h))grid.set(h,[]);
        grid.get(h).push(s)
     }
   }
   function closest(x,z){
      let best=Infinity,d=0;
      for(let s of segments){
        const a=x-s.x,b=z-s.z,f=clamp(a*s.tx+b*s.tz,0,s.len);
        const q=(a-s.tx*f)**2+(b-s.tz*f)**2;
        if(q<best){best=q;d=s.d+f}
      }
      return d
   }
   function at(d,offset=0){
     d=clamp(d,0,length);
     let a=0,b=segments.length;
     while(a+1<b){let c=(a+b)>>1;if(dist[c]<=d)a=c;else b=c}
     const s=segments[a],next=segments[a+1]||s,prev=segments[a-1]||s,u=d-s.d;
     const shift=clamp(.5-u/.987,0,.5),tail=clamp(.5-(s.len-u)/.987,0,.5);
     let tx=s.tx+shift*(prev.tx-s.tx)+tail*(next.tx-s.tx),tz=s.tz+shift*(prev.tz-s.tz)+tail*(next.tz-s.tz);
     const l=hypot(tx,tz);tx/=l;tz/=l;
     const X=s.x+s.tx*u,Z=s.z+s.tz*u;
     const w=half(id,X,width);
     return {x:X-offset*tz,z:Z+offset*tx,y:level(id,X,Z,d,length,offset),d,yaw:Math.atan2(tx,-tz),tx,tz,half:w,width:2*w}
   }
   let line={id,name,kind,pts,width,at,length,closest,dist,crossings,clip,stops:[]};
   routes.push(line);byId[id]=line;
   return line
 }
 function half(id,x,width){
    return id==='main'?7+S(137,146,abs(x)):width*.5
 }
 function level(id,x,z,d,len,offset=0){
   if(id==='board')return boardY;
   if(id==='villas')return L(1.991,1.717,S(1.09,12.4,d));
   if(id==='beach')return 1.707;
   let h=roadY;
   if(id==='main'){
      // Thin, gently cambered approaches leave a clear central channel.
      h+=.287*S(-179,-165,x)*S(-137,-150,x);
      h+=.287*S(138,161,x)*S(236,212,x)
   }
   if(id==='hub')h=L(h,boardY,S(-250,-220,z));
   if(id==='west')h=L(h,1.986,S(6.05,0,d));
   if(id==='east')h=L(h,1.68,S(8,0,len-d));
   if(id==='hotel')h=L(h,1.68,S(8,0,len-d));
   const cut=(id==='east'||id==='hotel')?S(0,5.6,len-d):1;
   return h+(abs(offset)>5.055?(footY-roadY)*cut:0)
 }
 function distance(x,z){
   let list=grid.get(key(Math.floor(x/blockSize),Math.floor(z/blockSize)));
   if(!list)return 80;
   let best=80;
   for(let i=0;i<list.length;i++){
     let s=list[i],dx=x-s.x,dz=z-s.z;
     let d=clamp(dx*s.tx+dz*s.tz,0,s.len);
     const w=half(s.id,s.x+s.tx*d,s.width);
     const u=(dx-d*s.tx)**2+(dz-d*s.tz)**2;
     if(best+w>0&&u<(best+w)**2)best=sqrt(u)-w
   }
   return best
 }
 const hub=addLine('hub','海风大道',16,[[0,-533],[0,-390],[0,-220]]);
 const main=addLine('main','双莓大街',16,[[-185,-390],[-137,-390],[0,-390],[137,-390],[462,-390]]);
 const west=addLine('west','岚谷路',16,[[-236,-525],[-187,-525,17],[-185,-437],[-185,-390],
   [-185,-346],[-188,-290],[-188,-233,17],[-255,-233,12],[-255,-256]]);
 // Replace just the rounded cap: the incoming road supplies the new T.
 const gate9=typeof coastalLinks100==='function'?[coastalLinks100().valleyCut??west.dist[1],west.dist[25]]:null;
 if(gate9)west.valleyGate=gate9;
 const east=addLine('east','蓝莓环路',16,[[462,-1026],[462,-903],[462,-748],[462,-500],[462,-390],[462,-320],[462,-170,24],[660,-170,24],[660,-232]]);
 const factory=addLine('factory','山泉工坊路',16,[[380,-1140],[380,-1026,18],[462,-1026],[688,-1026]]);
 const house=addLine('house','风铃路',16,[[216,-903],[462,-903]]);
 const harbor=addLine('harbor','蓝莓港路',16,[[220,-748],[462,-748]]);
 const hotel=addLine('hotel','海镜路',16,[[239,-500],[462,-500],[480,-500]]);
 const shop=addLine('shop','帆影商街',16,[[245,-320],[462,-320]]);
 const bay=[];
 for(let j=0;j<=38;j++)bay.push([31*S(0,38,j),-220+37*j/38]);
 bay.push([31,-127]);
 const board=addLine('board','迎宾湾海上步桥',5,bay,'walk');
 const beach=addLine('beach','榕荫海滨步道',5,[[556,-232],[556,-170],[556,-120]],'walk');
 const villas=addLine('villas','椰林小径',4.48,[[295,-236],[295.5,-256],[295.5,-320]],'walk');
 function stop(line,x,z){
   const d=line.closest(x,z),p=line.at(d);
   const q={...p,id:line.id+(line.stops.length+1),line:line.id};
   stops.push(q);line.stops.push(q)
 }
 for(let z of [-517,-453,-333,-264])stop(hub,0,z);
 for(let x of [-111,111,254,411])stop(main,x,-390);
 for(let [x,z] of [[-222,-525],[-186,-433],[-189,-301],[-222,-233]])stop(west,x,z);
 for(let [x,z] of [[462,-959],[462,-820],[462,-609],[462,-444],[462,-247],[520,-170],[607,-170],[660,-212]])stop(east,x,z);
 for(let [x,z] of [[380,-1114],[557,-1026],[667,-1026]])stop(factory,x,z);
 for(let [line,z,a,b] of [[house,-903,232,375],[harbor,-748,239,355],[hotel,-500,258,376],[shop,-320,261,389]]){
   stop(line,a,z);stop(line,b,z)
 }
 function cross(line,x,z){line.crossings.push(line.closest(x,z))}
 function join(x,z,ns,ew,arms){
    const dx=ns.width*.5,dz=half(ew.id,x,ew.width);
    const q={x,z,ns:ns.id,ew:ew.id,arms,dx,dz};junctions.push(q);
    for(let [line,side] of [[ns,dz],[ew,dx]]){
      const d=line.closest(x,z);
      line.clip.push([max(0,d-side),min(line.length,d+side)]);
      for(let k of [-1,1]){
         const at=d+k*(side+3.37);
         if(at>2&&at<line.length-2){
            line.crossings.push(at);(line.approaches??=new Map()).set(at,{q,side:-k})
         }
      }
    }
 }
 join(0,-390,hub,main,'NESW');
 join(-185,-390,west,main,'NES');
 join(462,-1026,east,factory,'ESW');
 join(462,-903,east,house,'NSW');
 join(462,-748,east,harbor,'NSW');
 join(462,-500,east,hotel,'NESW');
 join(462,-390,east,main,'NSW');
 join(462,-320,east,shop,'NSW');
 for(let x of [-73,-37,37,73])cross(main,x,-390);
 for(let z of [-423,-359,-281])cross(hub,0,z);
 for(let x of [294.5,355])cross(hotel,x,-500);
 for(let x of [295.5,346.5,397.5])cross(shop,x,-320);
 for(let x of [285,335,385])cross(house,x,-903);
 for(let x of [523,573,623])cross(factory,x,-1026);
 cross(east,556,-170);cross(west,-207,-233);
 cross(west,-185,-469);cross(west,-188,-271);
 beach.clip.push([54,70]);villas.clip.push([villas.length-8,villas.length]);
 // Use the last straight of each actual cul-de-sac for a low-speed
 // turning head. Both entrances to 榕荫里 stay through roads. All bus
 // stops are outside the turn, including the short stem at 岚谷山门.
 const heads=[];
 function turnhead(line,side,theme){
    // Finish the flare before the tactile boarding strip.
    const compact=line===west;
    const extent=compact?(side===1?min(9.816,gate9?.[0]??9.816):10.46):line===hub&&side===1?11.8:14.24;
    const radius=compact?5.49:5.85,centre=compact?7.76:8.68;
    const d=v=>side===1?v:line.length-v;
    const end={id:line.id,side,theme,centre,radius,extent,d,axis:line.at(d(centre))};
    heads.push(end);(line.heads??=[]).push(end)
 }
 turnhead(hub,1,teal);turnhead(hub,-1,teal);
 turnhead(west,1,rail);turnhead(west,-1,rail);
 turnhead(factory,1,0x596e41);turnhead(factory,-1,0xa76448);
 turnhead(house,1,0x536765);turnhead(harbor,1,teal);
 turnhead(hotel,1,0x3b626f);turnhead(shop,1,0x9b5343);
 const onHead=(line,d,pad=0)=>line.heads?.some(h=>h.side===1?d<h.extent+pad:d>line.length-h.extent-pad);
 // A 48 mm walk steps down to the two flush entrances in Quarters9.
 const district=(line,d)=>(line===east||line===hotel)&&line.length-d<=5.6;
 const pavementRise=(line,d)=>(footY-roadY)*(district(line,d)?S(0,5.6,line.length-d):1);
 // Right-hand, single-lane mini-roundabouts. The incoming reverse
 // curve, circulating lane and departure are tangent at both joints.
 const angle=35*rad,circulation=4.6,offset=2.14;
 const entryR=(circulation-offset)/(1-cos(angle))-circulation;
 const reach=(entryR+circulation)*sin(angle);
 const circles=junctions.filter(q=>q.arms.length===4);
 for(const q of circles)q.circle={reach,circulation,bed:1.967};
 function orbit(q,ux,uz,vx,vz){
   const points=[],turn=ux*vz-uz*vx;
   const at=(x,z)=>points.push(new V(q.x+x,roadY+.008,q.z+z));
   const bend=(a,b,l,f)=>{
      const n=Math.ceil(l/.526);
      for(let i=points.length?1:0;i<=n;i++)f(L(a,b,i/n))
   };
   if(turn>.5){
      const r=reach-offset;
      bend(0,PI/2,r*PI/2,a=>at(ux*(-reach+r*sin(a))+vx*(reach-r*cos(a)),
           uz*(-reach+r*sin(a))+vz*(reach-r*cos(a))))
   }else{
      const leg=(tx,tz,k,a)=>{
         const f=k*(reach-entryR*sin(a)),u=offset+entryR*(1-cos(a));
         at(tx*f-tz*u,tz*f+tx*u)
      };
      bend(0,angle,entryR*angle,a=>leg(ux,uz,-1,a));
      const start=Math.atan2(uz,ux)+PI/2+angle,arc=angle*2-turn*PI/2;
      bend(start,start-arc,circulation*arc,a=>at(circulation*cos(a),circulation*sin(a)));
      bend(angle,0,entryR*angle,a=>leg(vx,vz,1,a))
   }
   return points
 }
 const planting=landscapeGroup('双莓环岛 · 海岸低灌木',139);
 function roundabout(q,g,skin){
   const {x,z,circle:{bed,cap=2.913}}=q;
   const m=model(g),apron=Skins10.create(0,0,0,.12);
   const at=(a,r,h)=>[x+cos(a)*r,roadY+h,z+sin(a)*r];
   const panel=(a,b,c,d,ink,material=6,ride=false)=>{
      skin.face(a,b,c,d,material,ink,[a[0],b[0],c[0],d[0]],[a[2],b[2],c[2],d[2]]);
      if(ride)apron(a,b,c,d)
   };
   const pale=q.ns==='hub',tone=pale?teal:0x346886;
   for(let j=0;j<48;j++){
      const a=j*PI/24,b=(j+1)*PI/24;
      const ring=(r,s,h,w,t,k=5,ride=true)=>panel(at(a,r,h),at(b,r,h),at(b,s,w),at(a,s,w),t,k,ride);
      ring(bed,bed+.113,.095,.074,0xc4b6a1);
      ring(bed+.113,cap-.116,.074,.021,j%2?0xc89f78:0xc5ae97,1);
      ring(cap-.116,cap,.021,.007,ivory,6);
      ring(bed,bed,.091,.368,tone,5,false);
      ring(bed,bed-.181,.368,.382,0xe8d7b9,5,false);
      ring(bed-.181,bed-.181,.382,.276,rail,5,false);
      ring(bed-.181,0,.276,.306,0x526348,1,false);
      if(j%3===0){
         ring(bed+.002,bed+.002,.225,.276,0xffd38a,6,false);
         lights.push(...at(a,bed+.021,.26))
      }
      if(j%2===0){
         const c=j*PI/24+PI/24,p=at(c,bed-.155,0);
         bodyAt(p[0],p[2],.347,.521,roadY-.041,roadY+.49,'planter',-c/rad)
      }
   }
   bodyAt(x,z,2.54,2.54,roadY-.041,roadY+.646,'planter');
   for(let i=0;i<23;i++){
      const a=i*2.4,r=1.445*sqrt(i/22),s=.528+.139*cos(i*2.58);
      const transform=new T.Matrix4().makeRotationY(a).scale(new V(s,.52*s,s)).setPosition(...at(a,r,.262));
      planting.add(archipelagoPlants.shrubs[(i%2)+(pale?0:2)],archipelagoPlants.shrub,
        transform,i%3?0xe6ebc1:0xc7df9c,0,106,false)
   }
   for(let k=0;k<4;k++){
      const a=k*PI/2+PI/4;
      for(let j=0;j<6;j++){
         const t=a+.304-j*.067;
         panel(at(t,4.437,.014),at(t,4.676,.014),at(t-.067,4.676,.014),at(t-.067,4.437,.014),ivory)
      }
      panel(at(a-.098,4.018,.014),at(a-.098,5.07,.014),at(a-.35,4.57,.014),at(a-.35,4.534,.014),ivory);
      // Keep the eye line across the junction open. An illuminated
      // chevron stands on the inward edge of each planted quadrant.
      const b=k*PI/2,atSign=(v,h,r=1.78)=>{
         const p=at(b,r,h);p[0]-=sin(b)*v;p[2]+=cos(b)*v;return p
      };
      for(let s of [-1,1])m.pole(atSign(s*.48,.331),atSign(s*.48,.974),.032,rail,brushed,7);
      const plot=(x,y,u,v,r,c)=>m.face(atSign(x,y,r),atSign(u,y,r),atSign(u,v,r),atSign(x,v,r),c,plain);
      plot(-.628,.625,.628,1.068,1.785,ivory);
      plot(-.609,.64,.609,1.05,1.79,tone);
      for(let t of [-.281,.099,.479]){
         const f=(v,h)=>atSign(v,h,1.796);
         for(let s of [-1,1])m.face(f(t-.242,.845),f(t-.128,.845),
            f(t+.035,.845+s*.144),f(t-.079,.845+s*.144),ivory,lines)
      }
   }
   m.end()
 }
 // The tram terminus and the market promenade have the same rounded
 // edge construction. Neither belongs to Transit9's path catalogue.
 const returns=[];
 function returnBay({label,parent,x,z,tx,tz,y,half,radius,centre,extent,lane,theme}){
    const line={at:d=>({x:x+tx*d,y,z:z+tz*d,tx,tz,d,half})};
    const h={id:label,side:1,radius,centre,extent,lane,half,theme,flat:true,
       d:v=>v,axis:line.at(centre)};
    const skin=paving(),mark=paving();
    returns.push(h);landing(line,h,skin,mark,null);
    skin.end(parent,label+' · 回车与步行广场');mark.end(parent,label+' · 回转导向')
 }
 // CoastLink100.mouthBand drops the walk by 48 mm over the last
 // 3.38 m of each approach. Project in its own tangent frame: a tyre
 // can be on the 133 mm kerb, or up to one wheelbase offset beyond.
 const valleyLips=gate9?gate9.map(d=>west.at(d)):[];
 function valleyTyre(x,z,y){
    if(y<roadY-.001||y>footY+.001)return false;
    return valleyLips.some((p,i)=>{
       const dx=x-p.x,dz=z-p.z,along=(i?-1:1)*(dx*p.tx+dz*p.tz);
       const u=abs(dz*p.tx-dx*p.tz);
       return along>=-.166&&along<=3.38+.166&&u>=5-.166&&u<=5.133+.515+.166
    })
 }
 // Only re-test reachable apron heights, never an overhead obstruction.
 function tyre(x,z,y){
    if(y<1.55||y>2.09||x< -265||x>880||z< -1142||z> -218)return false;
    const inside=junctions.some(q=>abs(x-q.x)<=q.dx+.166&&abs(z-q.z)<=q.dz+.166)||
       [...heads,...returns].some(h=>{
          const p=h.axis,f=(x-p.x)*p.tx+(z-p.z)*p.tz;
          return abs((z-p.z)*p.tx-(x-p.x)*p.tz)<8.17&&f*h.side>=-h.centre-.17&&f*h.side<=h.extent-h.centre+.17
       })||abs(x-660)<=8.17&&abs(z+229.2)<=2.97||abs(z+500)<=8.17&&abs(x-477.2)<=2.97;
    if(!inside&&!valleyTyre(x,z,y))return false;
    const limit=inside?y+.104:min(y+.049,footY+.001);
    const top=Skins10.support(x,z,limit,.166,y);
    if(top<=y||top>limit)return false;
    const obstacle=solidAtFoot(x,z,top,.166,1.22);
    if(!obstacle)return true;
    // Across a joint the same wheel can touch the approach slab too.
    // Keep the original grade and re-test the full fork at its top.
    return !inside&&obstacle.kind==='slab'&&obstacle.bottom<y+.012&&obstacle.top<=limit&&
       !solidAtFoot(x,z,obstacle.top,.166,1.22)
 }
 // Common coordinates for both faces of the mesh and every collider.
 const pos=(p,w,h=0)=>[p.x-p.tz*w,p.y+h,p.z+p.tx*w];
 const point=(p,w)=>[p.x-p.tz*w,p.z+p.tx*w];
 const near=(line,d,r)=>line.crossings.some(t=>abs(d-t)<r);
 const isStop=(line,d,r)=>line.stops.some(t=>abs(d-t.d)<r);
 const clipped=(line,d,pad=0)=>line.clip.some(([a,b])=>d>a-pad&&d<b+pad);
 const inWater=(id,x,z)=>id==='board'||id==='main'&&(x> -177.42&&x< -139.15||x>138.13&&x<234.16)||id==='hub'&&z> -247.35;
 const section=(line,d)=>{const p=line.at(d);p.wet=inWater(line.id,p.x,p.z);return p};


 // The road, drain, curb, paving and timber share one shader and draw call
 // per section. Longitudinal texture coordinates continue across tile seams.
 const finish=phong('沥青、珊瑚石与跨海桥木栈道',0xffffff,28,0x21201c,{vertexColors:true});
 finish.userData.islandLight=true;
 finish.customProgramCacheKey=()=>'roads9:sand-coral-weave';
 finish.onBeforeCompile=shader=>{
    Asphalt10.attach(shader);
    Object.assign(shader.uniforms,{
      coral9:{value:islandTextures.stone},
      wood9:{value:islandTextures.deck},random9:{value:lut},eveningRoad:nightMix
    });
    const common='varying vec3 paving9;varying vec3 pavement9;\n';
    shader.vertexShader=common+'attribute vec3 stripes9;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     pavement9=position;paving9=stripes9;`);
    shader.fragmentShader=common+`
     uniform sampler2D coral9,wood9,random9;
     uniform float eveningRoad;
     float cut9(float x,float w){
        float f=max(.00001,fwidth(x));
        return (1.-smoothstep(w,w+f,abs(fract(x+.5)-.5)))*(1.-smoothstep(.08,.412,f));
     }
    `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 move9=paving9.xy;
     vec3 grain9=texture2D(random9,pavement9.xz*.7089).rgb;
     float mat9=paving9.z;
     if(mat9<.5){
       vec3 grit9=blacktop10(pavement9.xz);
       float wear9=tire10(abs(move9.x)-2.433,.839);
       float gap9=cut9(move9.y*.08333,.0007);
       diffuseColor.rgb*=vec3(.96,.971,.984)*(grit9.r-wear9-.074*gap9);
     }else if(mat9<1.5){
       vec2 stoneST=move9*vec2(1.621,1.246);
       stoneST.y+=.5*mod(floor(stoneST.x),2.);
       float seams9=max(cut9(stoneST.x,.0063),cut9(stoneST.y,.0043));
       float tile9=texture2D(random9,floor(stoneST)*.3176).b;
       vec3 chalk=texture2D(coral9,pavement9.xz*.494).rgb;
       diffuseColor.rgb*=mix(vec3(.674),clamp(chalk*3.196,vec3(.427),vec3(1.293)),.581);
       diffuseColor.rgb*=1.091+.169*(tile9-.54)-seams9*.478;
     }else if(mat9<2.5){
       vec3 plank=texture2D(wood9,move9.yx*vec2(.563,.218)).rgb;
       float joint9=cut9(move9.y*5.344,.017);
       float seams9=cut9((move9.x+sin(floor(move9.y*5.344)*7.792)*1.177)*.317,.002);
       float board9=texture2D(random9,vec2(.216,floor(move9.y*5.344)*.914)).g;
       diffuseColor.rgb*=clamp(plank*4.312,.363,1.403)*(1.063+.157*board9-.491*joint9-.306*seams9);
     }else if(mat9<3.5){
       float tracks9=max(cut9(move9.y*.821,.013),cut9(move9.y*11.37,.124));
       diffuseColor.rgb*=1.07-tracks9*.624;
     }else if(mat9<4.5){
       vec2 u9=fract(move9*16.442)-.5;
       float d9=length(u9),scale9=1.-smoothstep(.127,.614,fwidth(move9.y)*16.442);
       float dot9=(1.-smoothstep(.17,.253,d9))*scale9;
       diffuseColor.rgb*=.862+(1.02*u9.x+.661*u9.y+.22)*dot9;
     }else if(mat9<5.5){
       diffuseColor.rgb*=.97+.087*grain9.g-.231*cut9(move9.y*.578,.0031);
     }else{
       diffuseColor.rgb*=.952+.112*grain9.z;
     }
    `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      normal=normalize(normal+(grain9-.5)*(mat9<.5?.137:.052));
      specularStrength=mat9<.5?.131:mat9<2.5?.277:.247;`)
    .replace('#include <opaque_fragment>',`
       if(mat9>5.5)outgoingLight+=.137*eveningRoad*diffuseColor.rgb;
       #include <opaque_fragment>`)
 };
 function paving(){
    const xyz=[],ink=[],uv=[],ix=[];
    function face(a,b,c,d,k,tint,us,vs){
      const n=xyz.length/3,col=color(tint);
      xyz.push(...a,...b,...c,...d);
      for(let i=0;i<4;i++){ink.push(col.r,col.g,col.b);uv.push(us[i],vs[i],k)}
      ix.push(n,n+1,n+2,n,n+2,n+3)
    }
    function strip(a,b,left,right,tint,k=0,h=0,rightH=h,leftB=left,rightB=right){
      face(pos(a,left,h),pos(a,right,rightH),pos(b,rightB,rightH),pos(b,leftB,h),k,tint,
           [left,right,rightB,leftB],[a.d,a.d,b.d,b.d])
    }
    function end(parent,label){
      if(!ix.length)return;
      const g=new T.BufferGeometry();
      for(let [id,arr] of [['position',xyz],['color',ink],['stripes9',uv]])g.setAttribute(id,new T.Float32BufferAttribute(arr,3));
      g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
      draw(parent,g,finish,label,false)
    }
    return {strip,face,end}
 }
 function slab(a,b,width,offset=0,add=0,thick=.19){
    let x=point(a,offset),y=point(b,offset),dx=y[0]-x[0],dz=y[1]-x[1];
    const ang=Math.atan2(dx,dz)/rad,reach=width*.54*abs(a.tx*b.tz-a.tz*b.tx);
    const top=.5*(a.y+b.y)+add;
    floorBoard((x[0]+y[0])*.5,(x[1]+y[1])*.5,width,hypot(dx,dz)+.03+reach,top,thick,ang)
 }
 function floorBoard(x,z,w,d,y,h,a=0){bodyAt(x,z,w,d,y-h,y,'slab',a)}
 function modelAt(tag,x,z,near,cast=true){
    const g=group(tag,root);
    R8.visibility(g,x,2,z,near);
    return model(g,cast)
 }
 const lighting=phong('海风路灯 · 琥珀色扩散罩',0xffebb7,52,0x987959,{emissive:0xffc568,emissiveIntensity:.22});
 lighting.userData.islandLight=true;
 const lines=phong('桥上引导灯',0xf5d7a5,44,0x8e634d,{emissive:0xfbb565,emissiveIntensity:.168});
 lines.userData.islandLight=true;
 const lights=[],pools=[];
 // Positive local U is the driver's right, in either direction. At a
 // crosswalk on an arm only its incoming lane receives the stop bar and
 // arrow. A stem facing a closed arm has two turning tips and no shaft
 // pointing at the opposite footway.
 function direction(mark,line,crossing,side,approach){
    if(approach&&side!==approach.side)return;
    const stop=crossing-side*2.299;
    if(approach?.q.circle){
       // Give way before the zebra. Teeth on the inbound half only.
       for(let j=0;j<6;j++){
          const u=side*(.532+j*.731),a=line.at(stop+.28*side),b=line.at(stop-.337*side);
          mark.strip(a,b,u-.253,u+.253,ivory,6,.017,.017,u-.016,u+.016)
       }
       return
    }
    if(stop>.4&&stop<line.length-.4&&!clipped(line,stop,.067)){
       mark.strip(line.at(stop-.118),line.at(stop+.118),side>0?.117:-4.53,side>0?4.53:-.117,ivory,6,.017)
    }
    const d=crossing-side*10.11;
    if(d<3.72||d>line.length-3.72||clipped(line,d,3.63)||near(line,d,5.723)||onHead(line,d,2.38))return;
    let straight=true,left=false,right=false;
    if(approach){
       const p=line.at(d),compass='NESW',axis=abs(p.tx)>abs(p.tz)?(p.tx*side>0?1:3):(p.tz*side>0?2:0);
       const open=n=>approach.q.arms.includes(compass[(axis+n)%4]);
       straight=open(0);left=open(3);right=open(1)
    }
    const at=(f,u)=>pos(line.at(d+f*side),side*(2.41+u),.019);
    const band=(a,b,c,e)=>mark.face(at(...a),at(...b),at(...c),at(...e),6,ivory,[0,1,1,0],[0,0,1,1]);
    const tip=straight?.594:.742;
    band([-1.931,-.143],[-1.931,.143],[tip,.143],[tip,-.143]);
    if(straight)band([tip,-.643],[tip,.643],[2.106,.018],[2.106,-.018]);
    if(!straight||left!==right)for(const k of [-1,1]){
       if(k>0?!right:!left)continue;
       const f=straight?-.233:.601;
       band([f-.141,.143*k],[f-.141,.914*k],[f+.141,.914*k],[f+.141,.143*k]);
       band([f-.603,.914*k],[f-.017,1.894*k],[f+.017,1.894*k],[f+.603,.914*k])
    }
 }
 // A semi-circular kerb and a flared neck replace the rectangular last
 // bay. There is no strip of asphalt below the pedestrian forecourt.
 // Use the very same points and diagonal for walking and tyre contacts.
 function landing(line,h,skin,mark,posts){
    const {centre:C,radius:R,extent,d,side,theme,half:W=8,lane=5}=h;
    const H=h.flat?0:.048,edge=W-.37;
    const support=Skins10.create(0,0,0,line===hub&&side<0?.271:.173);
    const axis=(v,u,y=0)=>pos(line.at(d(v)),side*u,y);
    const ring=(a,r,y=0)=>axis(C-r*cos(a),r*sin(a),y);
    const face=(a,b,c,e,color,k,solid=true)=>{
       skin.face(a,b,c,e,k,color,[a[0],b[0],c[0],e[0]],[a[2],b[2],c[2],e[2]]);
       if(solid)support(a,b,c,e)
    };
    const paint=(a,b,c,e,tint=ivory)=>mark.face(a,b,c,e,6,tint,[0,1,1,0],[0,0,1,1]);
    const front=C-R-.133,lip=v=>H*v/front;
    const wall=(v,u,f,w,dy=H,dz=H)=>{
       face(axis(v,u,dy),axis(f,w,dz),axis(f,w,-.203),axis(v,u,-.203),0x918b79,5,false)
    };
    wall(0,-W,0,W,0,0);
    for(let k of [-1,1]){
       // Along the far edge the surfacing meets the level of the jetty,
       // footbridge or lane. Leave the entire middle landing accessible.
       const entry=(v,u)=>axis(v,u*k,lip(v));
       wall(0,k*W,front,k*W,0);wall(front,k*W,C,k*W);wall(C,k*W,extent,k*W);
       for(const [u,v,tint,mat] of [[0,2.87,sand,1],[2.87,3.13,0xc59662,4],
          [3.13,edge,sand,1],[edge,W,0xb5a282,5]]){
          face(entry(0,u),entry(front,u),entry(front,v),entry(0,v),tint,mat)
       }
       const forward=(i,r,y)=>ring(k*i*PI/28,r,y);
       for(let i=0;i<14;i++){
          const arc=(r,t,g,m,y=0,z=y)=>face(forward(i,r,y),forward(i+1,r,y),forward(i+1,t,z),forward(i,t,z),g,m);
          arc(0,3.58,0x71787b,0);
          arc(3.58,R-.313,0x71787b,0);
          arc(R-.313,R-.217,0xffdea3,6);
          arc(R-.217,R,0x71787b,0);
          arc(R,R+.133,ivory,5,0,H);
          const a=forward(i,R+.133,H),b=forward(i+1,R+.133,H);
          const walk=(j,u)=>axis(C-(R+.133)*cos(j*PI/28),k*u,H);
          face(a,b,walk(i+1,edge),walk(i,edge),sand,1);
          face(walk(i,edge),walk(i+1,edge),walk(i+1,W),walk(i,W),0xb5a282,5)
       }
       const neck=i=>L(C,extent,i/6),road=v=>L(R,lane,S(C,extent,v));
       for(let i=0;i<6;i++){
          const a=neck(i),b=neck(i+1);
          const band=(u,v,g,m,y=0,z=y)=>{
             const p=(d,f,h)=>axis(d,k*(typeof f==='function'?f(d):road(d)+f),h);
             face(p(a,u,y),p(b,u,y),p(b,v,z),p(a,v,z),g,m)
          };
          band(()=>0,-.313,0x71787b,0);
          band(-.313,-.217,0xffdea3,6);
          band(-.217,0,0x71787b,0);
          band(0,.133,ivory,5,0,H);
          band(.133,()=>edge,sand,1,H);
          band(()=>edge,()=>W,0xb5a282,5,H)
       }
       // The ascent crosses this forecourt northwards at x=-235.
       // Recess the lighting in its two paving edges. Follow the actual
       // sloping face between the entry joints, leaving no vertical post.
       if(posts&&line===west&&side===1&&k<0){
          const light=(t,u)=>{
             const a=entry(0,u),b=entry(front,u);
             return [L(a[0],b[0],t),L(a[1],b[1],t)+.006,L(a[2],b[2],t)]
          };
          for(const t of [.077,.923])for(let j=0;j<5;j++){
             const u=3.48+j*.857;
             posts.face(light(t-.023,u),light(t+.023,u),light(t+.023,u+.311),
                light(t-.023,u+.311),ivory,lines)
          }
       }else if(posts){
          const v=front*.52,[x,y,z]=axis(v,k*4.084,H*.52);
          posts.disc(x,y+.088,z,.167,.176,rail,brushed,10);
          posts.disc(x,y+.444,z,.112,.652,ink,brushed,10);
          posts.disc(x,y+.687,z,.118,.105,ivory,lines,10);
          posts.disc(x,y+.787,z,.124,.058,brass,brushed,10);
          bodyAt(x,z,.295,.295,y-.072,y+.818,'post');lights.push(x,y+.696,z);
       }
       // Two tangent arrows read as one continuous right-hand return.
       const a=k*.877,tip=a+.397;
       for(let j=0;j<5;j++){
          const l=a-.452+j*.105,b=l+.105;
          paint(ring(l,3.216,.017),ring(l,3.458,.017),ring(b,3.458,.017),ring(b,3.216,.017))
       }
       paint(ring(a+.073,2.81,.017),ring(a+.073,3.877,.017),ring(tip,3.35,.017),ring(tip,3.313,.017))
    }
    // Flush amber surround, a shallow overrun apron, and a stone centre.
    // Long vehicles can overrun it. It is a separate contact layer because
    // the low centre sits above the continuous road in the mouth of the bay.
    const low=Skins10.create(0,0,0,.062);
    for(let i=0;i<28;i++){
       const arc=(r,t,g,m,y,z)=>{
          const a=i*PI/14,b=(i+1)*PI/14;
          const p=ring(a,r,y),q=ring(b,r,y),u=ring(b,t,z),v=ring(a,t,z);
          face(p,q,u,v,g,m,false);low(p,q,u,v)
       };
       arc(0,.76,theme,1,.042,.042);
       arc(.76,.879,0xe2b464,6,.042,.039);
       arc(.879,1.223,i%2?0xd7c9ad:0xb8b4a8,1,.039,.014);
       arc(1.223,1.346,ivory,6,.014,.009)
    }
 }
 function span(line,l,r){
   const mid=line.at((l+r)*.5),skin=paving(),mark=paving();
   const parent=group(line.name+' · 路床',root);
   const road=line.kind==='road',wood=line.id==='board';
   const support=modelAt('桥梁 · 箱梁、桥面和边梁',mid.x,mid.z,785,true);
   const fence=modelAt('护栏 · 缆索与立柱',mid.x,mid.z,328,false);
   const lamps=modelAt('路灯 · 灯杆和挑臂',mid.x,mid.z,436,true);
   const close=modelAt('路灯 · 黄铜节点和检修盖',mid.x,mid.z,112,false);
   const linkSkin=(line===east||line===hotel)&&r>line.length-5.6?Skins10.create(0,0,0,.174):null;
   const input=[l,r],insert=x=>{if(x>l+.001&&x<r-.001)input.push(x)};
   for(let x of line.dist)insert(x);
   if(line.valleyGate)insert(line.valleyGate[0]);
   for(const h of line.heads||[]){
      insert(h.d(h.extent));
      if(h.side===1?l===0:r>=line.length-.001)landing(line,h,skin,mark,lamps)
   }
   if(line===east||line===hotel)for(let j=0;j<=7;j++)insert(line.length-5.6*j/7);
   if(line.id==='west'&&l===0)for(let d=.32;d<6.7;d+=.32)insert(d);
   if(line.id==='board'&&l===0)insert(4.102);
   for(let [x,z] of line.clip){insert(x);insert(z)}
   for(let t of line.crossings)for(let off of [-4.713,-1.663,-1.117,1.117,1.663,4.713])insert(t+off);
   const spacing=road?3.716:2.672;
   const count=Math.ceil((r-l)/spacing);
   for(let i=1;i<count;i++)insert(L(l,r,i/count));
   input.sort((a,b)=>a-b);
   let chain=[input[0]];
   for(let v of input)if(v-chain[chain.length-1]>.012)chain.push(v);
   if(chain[chain.length-1]<r)chain[chain.length-1]=r;
   for(let i=1;i<chain.length;i++){
     let j=chain[i-1],k=chain[i],t=(j+k)*.5;
     if(onHead(line,t)){
       if(line===hub&&section(line,t).wet)bridgePieces(line,section(line,j),section(line,k),section(line,t),support,fence,false);
       continue
     }
     if(clipped(line,t)||line.valleyGate&&t>gate9[0]&&t<gate9[1])continue;
     const a=section(line,j),b=section(line,k),p=section(line,t);
     const width=(a.half+b.half),mix=footY-roadY;
     const crossing=near(line,t,1.663),curbCut=near(line,t,4.713)||isStop(line,t,8.37);
     if(road&&district(line,t)){
       const contact=linkSkin;
       const edge=(u,v,tint,mat,c=1,e=c)=>{
          const p=pos(a,u,pavementRise(line,j)*c),q=pos(a,v,pavementRise(line,j)*e);
          const r=pos(b,v,pavementRise(line,k)*e),s=pos(b,u,pavementRise(line,k)*c);
          skin.face(p,q,r,s,mat,tint,[u,v,v,u],[j,j,k,k]);contact(p,q,r,s)
       };
       edge(-5,5,0x71787b,0,0);
       for(let dir of [-1,1]){
          edge(5*dir,5.133*dir,ivory,5,0,1);edge(5.133*dir,8*dir,sand,1);
          skin.strip(a,b,dir*4.748-.037,dir*4.748+.037,ivory,6,.008)
       }
     }else if(road){
       skin.strip(a,b,-5,5,0x71787b,0);
       slab(a,b,10.019,0,0,p.wet?.271:.17);
       for(let side of [-1,1]){
         const A=a.half,B=b.half;
         const f=5.133,plus=side>0;
         const start=plus?f:-A,end=plus?A:-f;
         skin.strip(a,b,start,end,sand,1,mix,mix,plus?f:-B,plus?B:-f);
         slab(a,b,max(1.93,width*.5-5.074),side*(width*.5+5.074)*.5,mix,.184);
         // Sloped kerbs double as flush ramps at crossings and bus bays.
         const edge=side*5,back=side*f;
         if(plus)skin.strip(a,b,edge,back,curbCut?0xe3cab1:0xc2c3b3,5,0,mix);
         else skin.strip(a,b,back,edge,curbCut?0xe3cab1:0xc2c3b3,5,mix,0);
         if(!curbCut){
           skin.strip(a,b,side*4.924-.069,side*4.924+.069,0x686961,3,.003);
           skin.strip(a,b,side*4.728-.044,side*4.728+.044,0xffdea3,6,.008)
         }
         if(crossing)skin.strip(a,b,side*5.442-.223,side*5.442+.223,0xe8b45c,4,mix+.01);
         if(!crossing){
           const axis=side*5.771;
           skin.strip(a,b,axis-.092,axis+.092,0xbc905e,4,mix+.004)
         }
         const a0=side*(A-.197),a1=side*(B-.197);
         skin.strip(a,b,a0-.157,a0+.157,0xb5a282,5,mix+.003,mix+.003,a1-.157,a1+.157);
         skin.strip(a,b,side*A,side*A,0x918b79,5,mix,-.223,side*B,side*B)
       }
     }else{
       skin.strip(a,b,-a.half,a.half,wood?0xc88e55:0xe2ccaa,wood?2:1);
       slab(a,b,width,0,0,wood?.24:.163);
       for(let side of [-1,1]){
          let u=side*(a.half-.162),v=side*(b.half-.162);
          skin.strip(a,b,u-.151,u+.151,wood?ink:0x997254,5,.006,.006,v-.151,v+.151);
          skin.strip(a,b,side*a.half,side*a.half,wood?ink:0x988165,5,.003,-.188,side*b.half,side*b.half)
       }
     }
     if(p.wet)bridgePieces(line,a,b,p,support,fence,wood);
     if(line.id==='west')seawall(a,b,p,support,fence)
   }
   if(road){
     // A painted arrow is a handful of polygons. Its shaft runs from the
     // approach toward the junction, and stays in the correct driving lane.
     for(let t=3;t<line.length-2;t+=6){
       if(t<l||t>=r||onHead(line,t,1.36)||near(line,t,4.87)||clipped(line,t,3.116)||line.id==='west'&&t<6)continue;
       if(line.valleyGate&&t>gate9[0]-1.15&&t<gate9[1]+1.15)continue;
       mark.strip(line.at(t-1.144),line.at(t+1.144),-.068,.068,ivory,6,.016)
     }
     for(let t of line.crossings){
       if(t<l||t>=r)continue;
       const a=line.at(t-1.36),b=line.at(t+1.36);
       for(let j=-5;j<=5;j++)mark.strip(a,b,j*.821-.221,j*.821+.221,ivory,6,.017);
       for(let side of [-1,1])direction(mark,line,t,side,line.approaches?.get(t))
     }
   }
   // Stagger poles rather than repeating them on the same elevations.
   let pitch=road?17.37:wood?13.38:17.830;
   for(let i=0,d=road?10.376:7.65;d<line.length-6.477;d+=pitch,i++){
      if(d<l||d>=r||clipped(line,d,6.412)||near(line,d,4.782)||isStop(line,d,10.02))continue;
      const p=section(line,d),side=i%2?1:-1;
      if(wood||road&&line.id==='main'&&p.wet)continue;
      if(road&&line.id==='hotel'&&abs(p.x-355)<7)continue;
      if(road&&['factory','house','shop'].includes(line.id)){
         const [X,D]=line.id==='factory'?[498,50]:line.id==='house'?[260,50]:[270,51];
         if(abs(p.x-X-D*Math.round((p.x-X)/D))<(line.id==='shop'?8.853:4.373))continue
      }
      if(line.valleyGate&&d>gate9[0]&&d<gate9[1])continue;
      luminaire(line,p,side,road,lamps,close)
   }
   skin.end(parent,line.name+' · 车道与铺装');
   const decals=group('路面标识',parent);mark.end(decals,line.name+' · 过街线和方向');
   R8.visibility(decals,mid.x,2,mid.z,418);
   support.end();fence.end();lamps.end();close.end()
 }
 function luminaire(line,p,side,large,m,f){
   const u=(p.half-(large?.302:.356))*side;
   const v=(dx,h)=>pos(p,u-dx*side,h);
   const [x,y,z]=v(0,0),H=large?5.842:1.143;
   m.disc(x,y+.24,z,large?.182:.106,.501,ink,brushed,8);
   m.disc(x,y+H*.452,z,large?.08:.094,H*.919,ink,brushed,8);
   f.disc(x,y+.044,z,large?.235:.129,.094,brass,brushed,10);
   f.disc(x,y+.519,z,large?.186:.113,.052,brass,brushed,8);
   bodyAt(x,z,large?.376:.241,large?.376:.241,y-.153,y+H+.167,'lamp');
   if(large){
     const q=v(2.737,H+.109);
     m.pole(v(0,H-.541),v(.379,H-.101),.084,ink,brushed,7);
     m.pole(v(.379,H-.101),v(1.143,H+.059),.079,ink,brushed,7);
     m.pole(v(1.143,H+.059),q,.063,ink,brushed,7);
     f.pole(v(.014,H-1.02),v(.939,H-.022),.028,brass,brushed,6);
     f.disc(x,y+H-1.124,z,.104,.153,brass,brushed,9);
     const [X,Y,Z]=v(2.597,H+.027);
     m.panel(X,Y,Z,.919,.104,.417,rail,brushed,0,[0,-p.yaw,0]);
     m.panel(X,Y-.066,Z,.801,.057,.329,0xffe8bd,lighting,0,[0,-p.yaw,0]);
     lights.push(X,Y-.149,Z);Skyline9.lamp(X,Y-.089,Z,.859,.23,1.281);
     pools.push([line,p.d,u-2.53*side,4.277,6.723,.231])
   }else{
     m.disc(x,y+1.021,z,.089,.271,0xffe8c3,lighting,8);
     m.disc(x,y+1.176,z,.149,.089,ink,brushed,8);
     lights.push(x,y+1.041,z);Skyline9.lamp(x,y+1.041,z,.63,.12,.89);
     pools.push([line,p.d,u*.613,1.215,1.654,.183])
   }
 }


 // On the mountain coast the seaward pavement follows two tidal
 // coves. Return the stone facing into the bank. The bus stop stays open.
 function seawall(a,b,p,m,f){
    const t=p.d;if(t<31||t>342||t>121&&t<193)return;
    // Keep the guard on both sides of the new junction.
    const corner=point(p,-7.833);
    if(p.z< -516&&coastalLinks100().reserved(corner[0],corner[1],1.51))return;
    const inner=-7.81,outer=-8.024;
    m.face(pos(a,outer,.031),pos(b,outer,.031),pos(b,outer-.147,-1.974),pos(a,outer-.147,-1.974),0x766f60,R8.frameMat);
    m.face(pos(a,outer,.064),pos(a,inner,.064),pos(b,inner,.064),pos(b,outer,.064),0xc1b09a,travertine);
    m.face(pos(a,outer,.064),pos(a,outer,-.174),pos(b,outer,-.174),pos(b,outer,.064),0x8c846f,plain);
    if(t<38||t>334||t>79&&t<279)return;
    const u=-7.833;
    railBody(point(a,u),point(b,u),.112,.137,2.942,'rail');
    m.pole(pos(a,u,1.166),pos(b,u,1.166),.053,ink,brushed,7);
    f.pole(pos(a,u,1.091),pos(b,u,1.091),.018,amber,lines,5);
    for(let j=1;j<=3;j++)f.pole(pos(a,u,.241*j),pos(b,u,.241*j),.016,steel,brushed,5);
    for(let d=Math.ceil(a.d/2.183)*2.183;d<b.d;d+=2.183){
       let q=west.at(d);
       m.pole(pos(q,u,.018),pos(q,u,1.18),.061,ink,brushed,7);
       f.pole(pos(q,u,.077),pos(q,u,.209),.093,brass,brushed,9)
    }
 }
 // The continuous deck has a physical underside. Water users pass between
 // the piers, under the shallow box and outside its two edge beams.
 function bridgePieces(line,a,b,p,m,f,wood){
    const y=wood?0:footY-roadY,h=wood?1.08:1.186;
    const W=a.half-.032,D=b.half-.032;
    m.face(pos(a,-W,-.218),pos(b,-D,-.218),pos(b,D,-.218),pos(a,W,-.218),ink,plain);
    for(let sign of [-1,1]){
      let u=sign*W,v=sign*D,k=sign*(W-.174),l=sign*(D-.174);
      m.face(pos(a,u,y-.032),pos(a,u,-.456),pos(b,v,-.456),pos(b,v,y-.032),0x2e5355,plain);
      m.face(pos(a,u,-.456),pos(b,v,-.456),pos(b,v-sign*.553,-.456),pos(a,u-sign*.553,-.456),rail,plain);
      m.face(pos(a,u+sign*.013,-.237),pos(a,u+sign*.013,-.304),pos(b,v+sign*.013,-.304),pos(b,v+sign*.013,-.237),brass,brushed);
      if(wood&&(p.d<4.1||sign>0&&p.z>-131.012||sign<0&&p.z>-163.296&&p.z<-150.792))continue;
      // The public promenade ends in an open landing and a viewing bay.
      railBody(point(a,k),point(b,l),.132,min(a.y,b.y)-.047,max(a.y,b.y)+y+h+.067,'rail');
      m.pole(pos(a,k,y+.126),pos(b,l,y+.126),.067,steel,brushed,6);
      m.pole(pos(a,k,y+h),pos(b,l,y+h),.059,wood?brass:ink,brushed,6);
      m.pole(pos(a,k,y+h-.089),pos(b,l,y+h-.089),.023,ivory,lines,5);
      for(let j=1;j<=3;j++)f.pole(pos(a,k,y+.115+j*.217),pos(b,l,y+.115+j*.217),.014,steel,brushed,4);
      // Even post spacing independent of seams in the deck and road paint.
      for(let j=Math.ceil(a.d/1.971);j*1.971<b.d-.00001;j++){
         let q=line.at(j*1.971),v=sign*(q.half-.206);
         m.pole(pos(q,v,y+.014),pos(q,v,y+h),.058,rail,brushed,6);
         f.pole(pos(q,v,y+.042),pos(q,v,y+.139),.096,brass,brushed,7);
         if(j%3===0){
           f.pole(pos(q,v,y+h-.283),pos(q,v,y+h-.143),.076,amber,lines,8);
           lights.push(...pos(q,v-sign*.087,y+h-.189))
         }
      }
    }
 }
 function junction(q){
   const {x,z,dx,dz,arms,ew}=q;
   const strips=paving(),outer=group('路口 · 缓坡缘石',root),H=footY-roadY;
   const skin=Skins10.create(0,0,0,.183);
   // Draw each arm once. The eastern edge of 岚湾桥 joins a sloping
   // approach, so use the surveyed height at the abutment, too.
   const road=byId[ew],edge=i=>road.at(road.closest(x+i*dx,z)).y-roadY;
   const left=edge(-1),right=edge(1);
   const at=(u,v,h=0)=>[x+u,roadY+h+(u<0?left:right)*S(5,dx,abs(u)),z+v];
   function face(a,b,c,d,tint,m,contact=true){
      strips.face(a,b,c,d,m,tint,[a[0],b[0],c[0],d[0]],[a[2],b[2],c[2],d[2]]);
      if(contact)skin(a,b,c,d)
   }
   const fill=(p,a,b,c,d,t,m,h=0,k=h)=>face(p(a,c,h),p(b,c,h),p(b,d,k),p(a,d,k),t,m);
   fill(at,-5,5,-5,5,0x71787b,0);
   for(const k of [-1,1]){
      const north=k<0?'N':'S',east=k<0?'W':'E';
      for(const long of [true,false]){
         const p=(u,v,h)=>long?at(u,v*k,h):at(v*k,u,h),limit=long?dz:dx;
         if(arms.includes(long?north:east)){
            fill(p,-5,5,5,limit,0x71787b,0);
            continue
         }
         fill(p,-5,5,5,5.133,ivory,5,0,H);
         fill(p,-5,5,5.133,limit,sand,1,H);
         // Follow the footway along the closed side. Only a short double
         // yellow edge faces the incoming driver, never a straight arrow.
         const atLip=(u,v)=>p(u,v,.013);
         for(let v of [4.624,4.807])face(atLip(-4.83,v),atLip(4.83,v),
            atLip(4.83,v+.083),atLip(-4.83,v+.083),amber,6,false);
         for(let u of [-1,1])for(let i=0;i<3;i++){
            const w=u*(.46+1.239*i),ink=(a,b)=>atLip(w+a*u,3.861+b);
            face(ink(-.218,-.52),ink(.004,-.52),ink(.501,0),ink(.279,0),ivory,6,false);
            face(ink(.279,0),ink(.501,0),ink(.004,.52),ink(-.218,.52),ivory,6,false)
         }
      }
      for(let i of [-1,1]){
         const vertical=arms.includes(north),horizontal=arms.includes(i<0?'W':'E');
         if(!vertical||!horizontal){
            const p=(u,v,h)=>vertical?at(i*v,k*u,h):at(i*u,k*v,h);
            const l=vertical?dz:dx,w=vertical?dx:dz;
            fill(p,5,l,5,5.133,ivory,5,0,H);fill(p,5,l,5.133,w,sand,1,H);
            continue
         }
         const curve=(j,w=0,h=0)=>at(i*(dx-(dx-5-w)*cos(j*PI/20)),k*(dz-(dz-5-w)*sin(j*PI/20)),h);
         const pavement=at(i*dx,k*dz,H),inner=at(i*5,k*5);
         for(let j=0;j<10;j++){
            const a=curve(j),b=curve(j+1),c=curve(j+1,.133,H),d=curve(j,.133,H);
            face(inner,a,b,inner,0x71787b,0);
            face(a,b,c,d,ivory,5);
            face(d,c,pavement,pavement,sand,1);
            if(j%2===0)face(curve(j,-.29,.012),curve(j+1,-.29,.012),
               curve(j+1,-.205,.012),curve(j,-.205,.012),amber,6,false)
         }
      }
   }
   if(q.circle)roundabout(q,outer,strips);
   strips.end(outer,'道路交叉口')
 }
 // Connect the curb ramps to the existing plaza pavements without
 // leaving a grass strip across the pedestrian route.
 function thresholds(){
    const t=paving();
    function slabAt(x,z,w,d,h=1.714){
       const a={x:x-w*.5,y:h,z,tx:1,tz:0,d:x-w*.5};
       const b={...a,x:x+w*.5,d:x+w*.5};
       t.strip(a,b,-d*.5,d*.5,0xe1c9a4,1);
       t.strip(a,b,-d*.48,-d*.48+.059,0xb59066,5,.005);
       t.strip(a,b,d*.48-.059,d*.48,0xb59066,5,.005);
       floorBoard(x,z,w,d,h,.129)
    }
    for(let k of [-1,1]){
      for(let z of [-423,-400.37,-379.63,-359,-281])slabAt(8.999*k,z,2.1,4.473);
      for(let x of [-73,-37,37,73])slabAt(x,-390+k*7.503,4.231,1.091)
    }
    slabAt(355,-508.578,9.727,1.228);
    slabAt(-255,-256.124,6.672,.317);
    t.end(root,'人行横道 · 无障碍接驳')
 }
 // Basket-handle ribs curve inward above the footways. The slender hangers
 // are on the outside of the railing, clear of the passenger space.
 function arch(a,b,rise,title,english){
    const mid=(a+b)*.5,z=-390,span=b-a,r=span>45?.361:.227;
    const m=modelAt(title+' · 拱肋和横撑',mid,z,1390);
    const f=modelAt(title+' · 吊杆、螺栓和栏灯',mid,z,618);
    const d0=main.closest(a,z),d1=main.closest(b,z);
    const green=0x1f5659,stone=0xddd9c7;
    const point=(u,sign,off=0,dy=0)=>{
      let p=main.at(L(d0,d1,u)),h=4*u*(1-u);
      return [p.x,p.y+.329+rise*h+dy,z+sign*(p.half+.451-h*.907+off)]
    };
    for(let sign of [-1,1]){
       let n=span>48?42:26;
       const curve=[];
       for(let i=0;i<=n;i++)curve.push(point(i/n,sign));
       m.pipe(curve,r,stone,plain,10,n);
       const rib=curve.map(([x,y,z])=>[x,y-.478,z+sign*.263]);
       m.pipe(rib,r*.491,green,brushed,7,n);
       f.pipe(curve.map(([x,y,z])=>[x,y+r*.951,z-sign*.044]),.046,0xfcda97,lines,6,n);
       for(let k=0;k<n;k++){
         const A=curve[k],B=curve[k+1];
         railBody([A[0],A[2]],[B[0],B[2]],r*1.86,min(A[1],B[1])-r,max(A[1],B[1])+r,'bridge')
       }
       for(let i=2;i<n-1;i+=2){
         const t=i/n,q=main.at(L(d0,d1,t)),side=(q.half+.083)*sign;
         const A=point(t,sign,0,-.071),B=pos(q,side,-.092);
         m.pole(A,B,.041,0x788782,brushed,5);
         f.pole(A,point(t,sign,.233,-.516),.081,brass,brushed,7);
         f.pole(B,pos(q,side,.729),.113,green,brushed,8);
         f.pole(pos(q,side,.451),pos(q,side,.596),.128,brass,brushed,10);
         f.pole(pos(q,side,.102),pos(q,side,.219),.131,ivory,lighting,9);
         lights.push(...pos(q,side,.244));
         if(i%6===0){
           const s=point(t,sign,-.096,-.198);
           lights.push(...s)
         }
       }
       // Springing blocks, bearing pads, and inspection collars.
       for(let d of [d0,d1]){
         let p=main.at(d),x=p.x,v=z+sign*(p.half+.217);
         m.panel(x,p.y-.424,v,2.431,1.184,1.428,0xcabfaa,travertine);
         m.panel(x,p.y+.182,v,1.681,.153,1.162,green,brushed);
         m.panel(x,p.y+.311,v,1.231,.117,1.051,brass,brushed);
         bodyAt(x,v,2.434,1.443,p.y-1.18,p.y+.389,'springing')
       }
    }
    for(let v of [.29,.5,.71]){
       const left=point(v,-1),right=point(v,1);
       const top=rise>10?1.174:.697;
       const arc=[];
       for(let i=0;i<=12;i++){
          const t=i/12;
          arc.push([left[0],left[1]+top*4*t*(1-t),L(left[2],right[2],t)])
       }
       m.pipe(arc,.167,0x789b96,brushed,8,18);
       f.pipe(arc.map(([x,y,z])=>[x,y-.146,z]),.033,ivory,lines,6,19);
       for(let i=1;i<arc.length;i+=2){
          const q=arc[i],t=arc[min(i+2,arc.length-1)];
          bodyAt(q[0],(q[2]+t[2])*.5,.364,abs(t[2]-q[2])+.061,min(q[1],t[1])-.219,max(q[1],t[1])+.219,'bridge')
       }
       const cen=arc[6];lights.push(cen[0],cen[1]-.206,cen[2]);
       pools.push([main,main.closest(cen[0],z),0,5.714,6.171,.141])
    }
    // Two piers by each abutment leave a broad unobstructed waterway.
    for(let x of [a,b]){
       const p=main.at(main.closest(x,z));
       m.panel(x,p.y-.551,z,2.65,.482,2*p.half+.971,0xbabbb2,travertine);
       for(let s of [-1,1]){
          const u=z+s*(p.half-.801);
          m.disc(x,-.53,u,.927,3.742,0xc7c4b4,travertine,12);
          m.disc(x,.296,u,1.039,.294,green,brushed,13);
          m.disc(x,.514,u,1.018,.114,brass,brushed,13);
          bodyAt(x,u,1.823,1.823,-2.74,p.y-.287,'pier')
       }
    }
    m.end();f.end()
 }
 // Compact timber path across the old bay. The widened landing steps around
 // the existing low post. The opening in the west rail leads to the old pier.
 function timberPier(){
    let m=modelAt('迎宾湾 · 引桥与看海平台',27,-172,728);
    let f=modelAt('迎宾湾 · 凉篷与座椅',27,-172,228);
    const y=boardY;
    // Splay the bridge entrance out onto the forecourt instead of letting
    // the first cable post project into the turning lane.
    const portal=paving();
    m.panel(0,y-.129,-219.778,16.017,.258,.617,0xc1b297,travertine);
    floorBoard(0,-219.778,16,.613,y,.26);
    for(let sign of [-1,1]){
      const a=board.at(0),b=board.at(4.102);
      const start=sign>0?2.46:-4.465,end=sign>0?4.465:-2.46;
      portal.strip(a,b,start,end,0xc68955,2,-.008,-.008,sign>0?2.31:-2.508,sign>0?2.508:-2.31);
      const p=[-sign*4.251,-219.549],q=point(b,sign*2.294),r=[-sign*7.805,-219.549];
      R8.fence(m,r,p,y,1.114,true,ink);R8.fence(m,p,q,y,1.104,true,ink);
      const t=point(board.at(1.746),sign*2.906);
      floorBoard(t[0],t[1],1.417,3.611,y-.013,.216,sign>0?27:-27)
    }
    portal.end(root,'迎宾湾 · 展宽桥头');
    for(let d=4;d<board.length-3.7;d+=9.33){
       const p=board.at(d);
       m.pole(pos(p,-2.52,-.358),pos(p,2.52,-.358),.17,brass,brushed,6);
       for(let side of [-1,1]){
          const [x,z]=point(p,side*1.972);
          m.disc(x,.016,z,.223,3.22,ink,brushed,9);
          m.disc(x,.341,z,.276,.293,brass,brushed,10);
          m.disc(x,1.374,z,.246,.16,steel,brushed,9);
          bodyAt(x,z,.459,.459,-1.73,1.682,'pier');
          m.pole([x,1.028,z],pos(board.at(d+side*1.347),side*1.914,-.311),.092,rail,brushed,7)
       }
    }
    const timber=(x,z,w,d,height)=>{
      m.panel(x,height-.193,z,w,.377,d,0x8b5c3c,ipe);
      const skin=paving(),a={x:x-w/2,y:height,z,tx:1,tz:0,d:0},b={...a,x:x+w/2,d:w};
      skin.strip(a,b,-d*.5,d*.5,0xdaac74,2);
      skin.end(root,'临海防腐木铺板');floorBoard(x,z,w,d,height,.373)
    };
    timber(31,-125.997,5,2.016,1.991);
    R8.fence(m,[33.31,-127.394],[33.31,-125.14],y,1.097,true,ink);
    R8.fence(m,[33.31,-125.14],[28.64,-125.14],y,1.097,true,ink);
    timber(35.921,-157.043,4.894,12.744,y);
    for(let k of [-1,1]){
      let z=-157.043+6.268*k;
      R8.fence(m,[33.364,z],[38.247,z],y,1.059,true,ink);
      const u=-157.043+4.933*k;
      m.disc(37.66,.062,u,.216,3.514,ink,brushed,9);
      bodyAt(37.66,u,.443,.443,-1.64,1.831,'pier')
    }
    R8.fence(m,[38.217,-163.316],[38.217,-150.772],y,1.068,true,ink);
    for(let i of [-1,1]){
       const z=-157.04+i*3.761;
       for(let k of [-1,1]){
         f.panel(35.941+k*.906,y+.229,z,.148,.461,.622,ink,brushed);
         f.panel(35.943+k*.906,y+.594,z+i*.243,.126,1.008,.081,ink,brushed)
       }
       for(let k=0;k<6;k++)f.panel(35.94,y+.481,z+k*.099-.248,2.527,.061,.091,0xbc8955,ipe);
       for(let k=0;k<3;k++)f.panel(35.94,y+.716+k*.137,z+i*.274,2.527,.096,.067,0xbc8955,ipe);
       bodyAt(35.94,z,2.58,.68,y-.027,y+1.049,'bench');
       for(let x of [33.821,37.689]){
          m.disc(x,y+1.862,z,.066,3.744,ink,brushed,9);
          m.disc(x,y+.123,z,.102,.245,brass,brushed,9);
          bodyAt(x,z,.194,.194,y-.066,y+3.781,'post')
       }
    }
    for(let j=0;j<9;j++){
       let x=33.592+j*.542;
       m.panel(x,y+3.731,-157.041,.13,.262,8.477,0x805636,ipe);
       if(j%4===0){
          f.panel(x,y+3.561,-157.041,.081,.053,7.877,ivory,lighting);
          lights.push(x,y+3.474,-157.041)
       }
    }
    for(let k of [-1,1])m.panel(35.757,y+3.495,-157.041+k*3.761,4.717,.241,.137,rail,brushed);
    for(let j=0;j<24;j++)f.panel(35.76,y+3.893,-161.073+j*.349,4.888,.106,.135,0xb78047,ipe);
    bodyAt(35.757,-157.041,4.881,8.514,y+3.376,y+3.951,'roof');
    m.end();f.end()
 }


 function signage(line,d,side,title,en,colour='#153f43'){
    const p=line.at(d),u=side*(p.half-.317),q=pos(p,u,.085);
    const g=group(title+' · 街牌',root,q[0],q[1],q[2],-p.yaw+(side<0?0:PI));
    R8.visibility(g,q[0],q[1],q[2],137);
    const m=model(g);
    m.disc(0,1.83,0,.065,3.812,ink,brushed,8);
    m.disc(0,.136,0,.174,.289,brass,brushed,9);
    m.panel(0,3.277,0,3.147,.894,.128,brass,brushed,.027);
    for(let k of [-1,1])R8.plaque(g,0,3.276,k*.069,title,en,3.014,k<0?PI:0,{bg:colour});
    m.panel(0,3.697,0,3.187,.099,.241,ink,brushed);
    m.panel(0,3.649,.09,2.713,.043,.027,ivory,lighting);
    m.end();
    bodyAt(q[0],q[2],.236,.236,q[1]-.077,q[1]+3.822,'sign');
    bodyAt(q[0],q[2],3.148,.142,q[1]+2.812,q[1]+3.799,'sign',-p.yaw/rad);
    lights.push(q[0],q[1]+3.599,q[2])
 }
 // The transit module calls this when it actually opens a stop. This
 // leaves reserve stops unbuilt and avoids keeping a second timetable.
 const platforms=new Map();
 function platform(stop,side){
   const label=stop.id+'-'+side;
   if(platforms.has(label))return platforms.get(label);
   const road=byId[stop.line];
   if(!road||road.kind!=='road'||abs(side)!==1)return null;
   const current=frame.clone();setFrame();
   const g=group(road.name+' · 候车亭基座',root);
   const curb=paving(),rim=model(g,false);
   const h=stop.half,base=footY-roadY;
   const center=road.at(stop.d),anchor=road.at(stop.d,side*(h-.616));
   const s0=road.at(stop.d-4.116),s1=road.at(stop.d+4.116);
   const start=road.at(stop.d-5.531),end=road.at(stop.d+5.531);
   const deck=(a,b,x0,x1)=>{
      const k=h-.015;
      curb.strip(a,b,side<0?-x0:k,side<0?-k:x0,0xdbc7a9,1,base+.001,base+.001,side<0?-x1:k,side<0?-k:x1);
      curb.strip(a,b,x0*side,x0*side,0x978a77,5,base,-.237,x1*side,x1*side);
      const w=(x0+x1)*.5-k;
      slab(a,b,w,side*(k+w*.5),base,.204)
   };
   deck(start,s0,h+.027,h+1.247);deck(s0,s1,h+1.247,h+1.247);deck(s1,end,h+1.247,h+.027);
   const axis=side*(h+1.166);
   curb.strip(s0,s1,axis-.077,axis+.077,0xac8053,5,base+.006);
   const stripe=side*5.261;
   curb.strip(s0,s1,stripe-.128,stripe+.128,0xf5b855,4,base+.009);
   // Opposite-direction waiting strip. The valley stop is partly in a
   // dropped crossing; use that actual grade instead of raising a panel
   // through the coach approach or placing a second shelter at the kerb.
   const opposite=-side,edge=d=>{
      const p=road.at(d);
      if(road.valleyGate&&d>gate9[0]&&d<gate9[1])p.y-=.048*clamp((d-gate9[0])/3.38,0,1);
      return p
   };
   for(let j=0;j<12;j++){
      const d=stop.d-3.816+j*.636,p=edge(d),q=edge(d+.636);
      const back=opposite*5.335;
      curb.strip(p,q,back-.126,back+.126,0xf5b855,4,base+.009);
      if(j%2===0&&(!road.valleyGate||d+.636<gate9[0]||d>gate9[1]))
          curb.strip(p,q,opposite*4.817-.061,opposite*4.817+.061,0xedb559,6,.015)
   }
   // A short dotted amber bay line keeps the painted centre and cycle
   // crossing clear. Its geometry stays below the vehicle's lowest tread.
   for(let j=0;j<9;j++){
     const t=stop.d-3.81+j*.953;
     curb.strip(road.at(t-.274),road.at(t+.274),side*4.497-.062,side*4.497+.062,0xf4cf85,6,.018)
   }
   for(let q of [s0,s1]){
      let pt=pos(q,side*(h+1.078),base-.177);
      rim.disc(...pt,.116,.357,ink,brushed,8)
   }
   curb.end(g,'接驳站 · 防滑地坪');rim.end();
   const info={group:g,id:stop.id,side,x:anchor.x,y:anchor.y,z:anchor.z};
   platforms.set(label,info);frame.copy(current);
   return info
 }
 function radiance(){
    const dot=R8.canvasTexture(128,128,(g,w,h)=>{
      let c=g.createRadialGradient(64,64,0,64,64,63);
      c.addColorStop(0,'#fff8ce');c.addColorStop(.081,'rgba(255,222,144,.793)');
      c.addColorStop(.391,'rgba(255,179,92,.234)');c.addColorStop(1,'rgba(255,157,83,0)');
      g.fillStyle=c;g.fillRect(0,0,w,h)
    },'道路 · 灯晕');
    const mat=new T.PointsMaterial({size:2.548,map:dot,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(lights,3));
    const spr=new T.Points(g,mat);spr.name='路灯辉光';spr.renderOrder=6;root.add(spr);
    const xyz=[],uv=[],ix=[];
    for(let [line,d,offset,w,h,intensity] of pools){
      let n=xyz.length/3;
      for(let j=-2;j<=2;j++){
        let p=line.at(d+h*j*.5);
        for(let i=-2;i<=2;i++){
          const k=offset+w*i*.5;
          xyz.push(...pos(p,k,line.kind==='road'?.083:.037));
          uv.push(.5*i,.5*j,intensity);
          if(i>-2&&j>-2){let k=n+(j+2)*5+i+2;ix.push(k-6,k-5,k,k-6,k,k-1)}
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geo.setAttribute('glow9',new T.Float32BufferAttribute(uv,3));
    geo.setIndex(ix);geo.computeBoundingSphere();
    const spill=new T.ShaderMaterial({depthWrite:false,side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,
      uniforms:{dusk9:nightMix},
      vertexShader:`attribute vec3 glow9;varying vec3 coord9;
        void main(){
          coord9=glow9;
          coord9.z*=1.-.58*smoothstep(68.,248.,length(cameraPosition-position));
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`varying vec3 coord9;uniform float dusk9;
        void main(){
          float q=1.-smoothstep(.017,1.,length(coord9.xy));
          gl_FragColor=vec4(vec3(1.,.709,.33),q*q*coord9.z*dusk9);
        }`
    });
    const mesh=draw(root,geo,spill,'路灯 · 柔和照明',false);mesh.renderOrder=1;
    detailCallbacks.push(()=>{
       const e=nightMix.value;
       mesh.visible=spr.visible=e>.031;mat.opacity=e*.766;
       lighting.emissiveIntensity=.113+e*1.83;lines.emissiveIntensity=.083+e*1.26
    })
 }
 for(const route of routes){
    const n=Math.ceil(route.length/129);
    for(let i=0;i<n;i++)span(route,route.length*i/n,route.length*(i+1)/n)
 }
 for(let q of junctions)junction(q);
 planting.finish();
 thresholds();
 arch(-173.041,-144.463,7.146,'岚湾桥','MIST CHANNEL');
 arch(147.183,224.482,15.633,'海镜桥','SEA GLASS BRIDGE');
 timberPier();
 signage(main,main.closest(-132,-390),-1,'岚湾桥','MIST CHANNEL   /   WEST');
 signage(main,main.closest(131,-390),1,'海镜桥','SEA GLASS BRIDGE   /   EAST');
 signage(main,main.closest(315,-390),-1,'滨港街区','PORT DISTRICT');
 signage(hub,hub.closest(0,-496),-1,'海风客运港','NORTH PIER');
 signage(east,east.closest(462,-860),1,'蓝莓西码头','WEST LANDING');
 signage(east,east.closest(462,-551),-1,'海镜路','SEA GLASS AVENUE');
 signage(east,east.closest(462,-361),1,'帆影商街','SAILMAKER WALK');
 signage(factory,factory.closest(425,-1026),-1,'双莓工坊','ISLAND WORKS');
 radiance();
 frame.copy(saved);
 return {root,routes,byId,distance,junctions,stops,platform,platforms,heads,circles,orbit,tyre,returnBay,returns}
})();
partial9.roads=Roads9;
