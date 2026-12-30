// Paired crossroads on the original street reservation. The parcel survey,
// vertical profile and passenger stops remain the common source of truth.
const DoubleWay10=(()=>{
 'use strict';
 const {abs,hypot,min,max,ceil,floor,sin,cos,PI}=Math;
 const specs={
   step:   [false,-1,2,2,'东岸西路','晴川东岸',0x235a64],
   bay:    [true,  1,1,1,'会展南街','蓝港会展城',0x245677],
   pier:   [true, -1,1,1,'春潮北街','春潮港',0x8b4f38],
   arts:   [true, -1,2,1,'白羽大街','澄湾设计区',0x595580],
   seaside:[false,-1,2,2,'赤礁西路','赤礁港',0x2e6162],
   sail:   [true,  1,2,2,'帆影南街','珊瑚航海城',0x336555]
 };
 const enabled=q=>Object.hasOwn(specs,q.key);
 const profiles=new Map();
 function geometry(q){
    if(!enabled(q))return null;
    const [h,sign,low,high,name,area,tint]=specs[q.key];
    const street=(along,index)=>q.streets.find(r=>r.orientation===along&&r.j===index);
    const main=street(h,sign),parallel=street(h,0),cross=street(!h,0);
    const start=street(!h,-low),end=street(!h,high),edge=street(h,sign*2);
    if(!main||!cross||!parallel||!start||!end||!edge)return null;
    const x=h?cross.cross:main.cross,z=h?main.cross:cross.cross;
    return {q,h,sign,name,area,tint,main,cross,parallel,start,end,edge,x,z};
 }
 // Split the traversals at each actual cross street. Each leg has its own
 // station interval, with exact endpoints on the arclength lookup, so the
 // street classification and the driving survey describe the same blocks.
 function blocks(line){
    const q=line.q,table=line.table,step=line.step,stride=table.length/Math.round(line.length/step);
    line.legs=line.legs.flatMap(e=>{
       const h=e.road.orientation,base=h?q.x:q.z,dir=e.s,axis=h?0:1;
       const coord=j=>base+table[stride*j+axis];
       const pieces=q.streets.filter(t=>h!==t.orientation&&e.road.cross>t.a&&e.road.cross<t.b&&
          (t.cross-e.a)*dir>25&&(e.b-t.cross)*dir>25).map(t=>t.cross).sort((a,b)=>dir*(a-b));
       let d=e.d,a=e.a;
       const result=[];
       for(const b of pieces){
          let j=floor(d/step)+1;
          while(j*step<e.end&&(coord(j)-b)*dir<0)j++;
          const intercept=(j-1+(b-coord(j-1))/(coord(j)-coord(j-1)))*step;
          result.push({...e,a,b,d,end:intercept});a=b;d=intercept
       }
       result.push({...e,a,d});return result
    })
 }
 // Two circuits used to turn apart just before the second junction, so
 // neither approached it in the other lane. Reuse those same drivers on a
 // single round trip. The former carriageways remain open local avenues.
 function route(city,survey,sim=null){
    const v=geometry(city.q);if(!v)return;
    const {q,main,cross,sign,h,start,end,parallel,edge}=v;
    const dir=h?(sign>0?'S':'N'):(sign>0?'E':'W');
    if(city.busy.has(dir))return;
    const near=main.orientation?q.sx:q.sz;
    const pair=city.loops.filter(l=>!l.folded&&l.legs.some(e=>e.road===main&&
      min(e.a,e.b)<cross.cross+near*.5&&max(e.a,e.b)>cross.cross-near*.5));
    if(pair.length!==2)return;
    if(q.key==='sail'&&typeof SailPromenade10!=='undefined')
       return SailPromenade10.route(city,v,pair,survey,sim,blocks);
    const border=main.wayBase10||main;
    if(start.cross<max(main.a,border.a)+5.8||end.cross>min(main.b,border.b)-5.8)return;
    // A short turnback on the wide original boulevard, clear of the next
    // cross street and its turning bus. The central crossing is unchanged.
    const limit={...edge,cross:edge.cross-sign*15.6};
    if(limit.cross<cross.a+5.76||limit.cross>cross.b-5.76)return;
    const service=survey(city,[main,end,main,start],pair[0].seed-q.index*901,true);
    const legs=sign>0?[cross,limit,cross,parallel]:[cross,parallel,cross,limit];
    const stem=survey(city,legs,821,true);
    if(service.gates.length<4||stem.gates.length<2)return;
    blocks(service);blocks(stem);
    const old=pair.flatMap(l=>l.legs.map(a=>({road:a.road,a:min(a.a,a.b),b:max(a.a,a.b)})));
    const target=city.loops.indexOf(pair[0]);
    city.loops=city.loops.filter(l=>!pair.includes(l));
    city.loops.splice(target,0,service);
    city.doubleWay={...v,old,service,stem};
    if(!sim)return;
    // The original IDs, colours, passenger-car mix and fleet size survive.
    const cars=pair.flatMap(a=>a.cars);
    const space=service.length/cars.length;
    cars.forEach((car,i)=>{
       car.loop=service;car.d=(i+.427+.163*sin((i+1)*2.41))*space;
       sim.pose(service,car.d,car);car.vel=sim.initialSpeed(car,city.clock);
       service.cars.push(car)
    });
    sim.orderLane(service)
 }
 function retain(v,segments){
    for(const s of segments){
       if(!s.motor&&v.old.some(a=>s.road===a.road&&max(a.a,s.a)<min(a.b,s.b)-.01)){
         s.motor=true;s.kind='street'
       }
    }
 }
 function apply(q,plan){
    const v=plan.routes.doubleWay;if(!v)return;
    const n=plan.nodes.find(o=>o.h===(v.h?v.main:v.cross)&&o.v===(v.h?v.cross:v.main));
    if(!n)throw Error(q.key+' missing secondary junction');
    const streets=plan.byRoad.get(v.main).filter(s=>s.motor&&s.kind==='street');
    const span=[min(...streets.map(s=>s.a)),max(...streets.map(s=>s.b))];
    const data={...v,n,streets,span,width:min(8,v.main.width-5.42),art:[],signs:[],junctions:[]};
    for(const s of streets){
       s.doubleWay=data;s.driveWidth=s.width=data.width;
    }
    n.doubleWay=data;
    for(const a of plan.nodes){
       if(a===n||!a.turnHead||a.h!==v.main&&a.v!==v.main)continue;
       const t=v.h?a.x:a.z;
       if(abs(t-v.start.cross)<.02||abs(t-v.end.cross)<.02)a.doubleTurn=data
    }
    profiles.set(q.key,data);plan.doubleWay=data;
 }


 const amber=0xf0bc68,white=0xece7d3,bronze=0xa88a53,slate=0x2c414a;
 const asphalt=s=>s.road.orientation?0x384f57:0x365256;
 const mix=(a,b,f)=>a+(b-a)*f;
 function point(r,d,offset,raise){
    const c=r.cross+(r.bend?.(d)||0)+offset,y=r.grade(d)+raise;
    return r.orientation?[d,y,c]:[c,y,d]
 }
 function tile(kit,a,b,c,d,col,light=0,material=-1){
    const up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
    if(up>0)kit.face(a,b,c,d,col,material,1,1,light);
    else kit.face(a,d,c,b,col,material,1,1,light)
 }
 function ribbon(kit,r,a,b,left,right,y,c,light=0,style=-1){
   if(b-a<.0001)return;
   const cuts=r.points?r.points(a,b):[a,b],at=(p,t)=>typeof p==='function'?p(t):p;
   for(let j=1;j<cuts.length;j++){
      const u=cuts[j-1],v=cuts[j];
      tile(kit,point(r,u,at(left,u),y),point(r,v,at(left,v),y),
        point(r,v,at(right,v),y),point(r,u,at(right,u),y),c,light,style)
   }
 }
 function stripe(kit,r,u,v,offset,w,y,c,glow=0){
    const d=(s,k)=>t=>(typeof offset==='function'?offset(t):offset)+s*k;
    ribbon(kit,r,min(u,v),max(u,v),d(-.5,w),d(.5,w),y,c,glow)
 }
 function arrow(kit,r,d,u,dir,turn){
    // The lane on the driver's right is south on an east/west street
    // and west on a north/south one. Arrows are not sign-flipped in plan.
    const sign=r.orientation?dir:-dir;
    const p=(f,k)=>point(r,d+dir*f,u+k*sign,.026);
    const patch=(a,b,c,d)=>tile(kit,a,b,c,d,white,1);
    stripe(kit,r,d-dir*2.46,d+dir*.88,u,.211,.025,white,1);
    patch(p(.65,-.55),p(1.861,-.038),p(1.861,.038),p(.65,.55));
    if(turn){
       patch(p(-1.36,.046),p(-1.002,.046),p(-.295,.715),p(-.501,.778));
       patch(p(-.761,.956),p(.057,.997),p(.061,.921),p(-.284,.391))
    }
 }
 function markings(s,kit){
    const {road:r,a,b,doubleWay:v}=s,R=s.driveWidth*.5,h=r.orientation;
    const span=b-a;
    const inner=s.prev===v.n||s.next===v.n;
    const off=min(2.055,(r.width*.5-2.9)*.503);
    const entry=s.prev===v.n?1:s.next===v.n?-1:0;
    const cutIn=s.prev===v.n?5.12:.19,cutOut=s.next===v.n?5.12:.19;
    const lo=a+cutIn,hi=b-cutOut;
    if(hi<lo+3.5)return;
    for(let k of [-1,1]){
       // Six decimetres of rumble strip sit outside the wheel track.
       const x=k*(R-.236);
       stripe(kit,r,a,b,x,.128,.019,white);
       for(let t=a+2.03;t<b-.543;t+=9.481)
          stripe(kit,r,t,t+.359,k*(R-.109),.087,.03,0xffcd8f,1);
       const u=k*(h?1:-1)*off;
       if(span>28){
          const node=k===1?s.next:s.prev,turn=node===v.n;
          if(!node?.doubleTurn)arrow(kit,r,k>0?b-11.05:a+11.05,u,k,turn);
          if(span>81)arrow(kit,r,(lo+hi)*.5,u,k,false)
       }
    }
    if(inner&&span>35){
       // Curved painted splitter. At full width it leaves the narrower
       // 13.1 m reservation with 3.40 m of clear lane in each direction.
       const foot=entry>0?lo:hi,len=min(26.415,span-17.6);
       const u=t=>foot+entry*t,pad=d=>{
          const f=min(1,max(0,abs(d-foot)/len));
          return .104+.293*(.5+.5*cos(f*PI))+.041*sin(PI*f)
       };
       for(let i=0;i<11;i++){
          const a=u(i/11*len),b=u((i+1)/11*len),l=min(a,b),h=max(a,b);
          ribbon(kit,r,l,h,t=>-pad(t),pad,.016,0x34464b,0,-2);
          for(let k of [-1,1])stripe(kit,r,a,b,t=>k*pad(t),.091,.023,amber,1)
       }
       for(let j=0;j<7;j++){
          const d=u(.75+j*2.356);
          for(let k of [-1,1]){
             const w=k*(pad(d)-.05);
             tile(kit,point(r,d,0,.024),point(r,d+entry*.211,0,.024),
               point(r,d+entry*.59,w,.024),point(r,d+entry*.38,w,.024),amber)
          }
       }
       for(let k of [-1,1])stripe(kit,r,u(len),entry>0?hi:lo,k*.104,.094,.021,amber,1);
       v.art.push({type:'split',r,a:foot,b:u(len)})
    }else{
       for(let k of [-1,1])stripe(kit,r,lo,hi,k*.111,.087,.02,amber,1);
       for(let j=lo+3;j<hi-2;j+=9.81)stripe(kit,r,j,j+.189,0,.08,.027,0xffe2a4,1)
    }
 }
 function zebra(s,n,kit,width){
   const r=s.road,dir=s.next===n?1:-1,end=dir>0?s.b:s.a;
   const d=end-dir*1.912,R=width*.5,N=max(3,floor((R-.291)/.817));
   for(let j=-N;j<=N;j++){
      stripe(kit,r,d-1.267,d+1.267,j*.817,.412,.034,white,1)
   }
   const stop=d-dir*1.918;
   stripe(kit,r,stop-.141,stop+.141,(r.orientation?dir:-dir)*R*.5,R-.352,.036,white,1);
   s.zebras.push(d);
   for(let k of [-1,1]){
      const p=k*(R+.423);
      stripe(kit,r,d-.979,d+.979,p,.388,.053,0xe2ba71);
      for(let j=-3;j<=3;j++)stripe(kit,r,d+j*.245-.026,d+j*.245+.026,p,.327,.055,0xa47f4c)
   }
   return {road:r,d,stop,R,dir}
 }
 function crossing(v,kit,past){
   const {n,x,z}=v,h=n.h,r=n.v,X=r.width/2,Z=h.width/2,Y=max(h.grade(x),r.grade(z));
   const W=v.walk?min(7.96,v.cross.width-5.76)*.5:v.h?6:v.width*.5;
   const D=v.h?v.width*.5:6;
   const corner=min(X-W,Z-D)-.085;
   const stone=0xb5aaa0,black=0x3d5258;
   const info={x,z,y:Y,X,Z,W,D,arms:[]};v.junctions.push(info);
   for(const target of [kit,past]){
     // The Sail return crosses this box on the same 9 mm wearing
     // course as the two straight approaches and the vehicle survey.
     target.horizontal(x,Y+(v.walk?.009:.012),z,2*X,2*Z,black,-2);
     for(let k of [-1,1])for(let j of [-1,1]){
        const centre=[k*(W+corner),j*(D+corner)];
        const p=(a,r,raise)=>[x+centre[0]-k*r*cos(a),Y+raise,z+centre[1]-j*r*sin(a)];
        const cornerPoint=[x+k*X,Y+.039,z+j*Z];
        for(let i=0;i<9;i++){
           const a=PI*i/18,b=PI*(i+1)/18,mid=(a+b)/2;
           // Fan from the back of the footpath, never into a through lane.
           tile(target,cornerPoint,p(a,corner,.039),p(mid,corner,.039),p(b,corner,.039),stone,0,-3);
           if(target!==kit)continue;
           tile(target,p(a,corner,.047),p(b,corner,.047),p(b,corner-.141,.047),
             p(a,corner-.141,.047),0xe2d2ab);
           if(!(i%3))tile(target,p(a,corner-.036,.05),p(b,corner-.036,.05),
             p(b,corner-.111,.05),p(a,corner-.111,.05),0xffce77,1)
        }
        // Fill the two remaining quadrants behind each circular return.
        const wedge=(a,b)=>{
          const mid=a.map((v,i)=>(v+b[i])*.5);
          tile(target,cornerPoint,a,mid,b,stone,0,-3)
        };
        wedge([x+k*W,Y+.039,z+j*Z],p(0,corner,.039));
        wedge([x+k*X,Y+.039,z+j*D],p(PI*.5,corner,.039));
     }
   }
   for(const a of n.edges)info.arms.push(zebra(a,n,kit,a.driveWidth));
   // Small guide dashes show the uninterrupted path through the junction.
   // They follow the outside of each moving lane; the centre stays clear.
   for(let d of [-1,1]){
     for(let k=-2;k<=2;k++){
       if(v.h)kit.horizontal(x+k*2.159,Y+.022,z+d*(D-.222),.783,.094,white,-1);
       else kit.horizontal(x+d*(W-.222),Y+.022,z+k*2.159,.094,.783,white,-1)
     }
   }
 }
 function signage(v,kit,past){
    const {q,n,h,x,z,main}=v;
    // Keep the overview legible at the far representation's transition.
    // The through route uses the exact same sampling as the road surface.
    for(let s of v.streets){
       const a=s.a+(s.prev===n?4.87:.22),b=s.b-(s.next===n?4.87:.22);
       if(b-a>2.41)stripe(past,s.road,a,b,0,.263,.034,amber,1);
       if(s.prev===n||s.next===n){
          const d=s.prev===n?s.a+1.912:s.b-1.912;
          for(let i=-3;i<=3;i++)stripe(past,s.road,d-1.29,d+1.29,i*.962,.477,.041,white)
       }
    }
    // The two turning pockets belong to the real return movements.
    // Broken arcs are flush guidance, not solid central reservations.
    for(let edge of [v.start,v.end]){
       const dir=edge===v.start?-1:1,d=edge.cross;
       const pos=(t,r)=>point(main,d+dir*r*sin(t),dir*(h?1:-1)*r*cos(t),.028);
       for(let i=0;i<28;i++)if(i%4!==3){
          const a=i*PI/28,b=a+PI/28;
          tile(kit,pos(a,3.051),pos(a,3.227),pos(b,3.227),pos(b,3.051),white,1)
       }
       tile(kit,pos(2.462,2.619),pos(2.86,3.094),pos(2.86,3.177),pos(2.462,3.693),white,1);
       v.art.push({type:'turn',r:main,d,dir})
    }
    for(let j of v.stem.gates){
       if(abs(j.x-x)>.031||abs(j.z-z)>.031)continue;
       // Attach to the shared Traffic10 signal rather than adding another
       // post in the pedestrian's path. No support descends below 3.03 m.
       const dir=j.s,X=j.x-dir*(j.h?j.back:j.side),Z=j.z+dir*(j.h?j.side:-j.back);
       const ground=q.streetY?.(X,Z)??v.cross.grade(j.h?X:Z);
       const angle=j.h?-dir*PI*.5:dir>0?PI:0;
       const c=cos(angle),s=sin(angle),centre=[X-1.248*c,Z+1.248*s];
       const info={x:X,y:ground,z:Z,angle,c,s,centre,dir};v.signs.push(info);
       if(!q.near||typeof R8==='undefined')continue;
       const pole=R8.visibility(R8.group('双十字 · '+v.name,q.near,X,ground,Z,angle),X,ground+3.8,Z,121);
       const m=R8.model(pole,false);
       m.disc(0,3.718,0,.061,1.012,0x2b4246,R8.brushed,10);
       m.panel(-1.23,4.108,0,3.456,.12,.169,slate,R8.brushed);
       m.panel(-1.248,4.631,0,3.371,1.008,.181,v.tint,R8.brushed,.039);
       m.panel(-1.248,4.062,0,3.293,.028,.092,0xffd285,R8.luminous);
       for(let k of [-1,1])m.panel(-1.25+k*1.573,4.657,-.109,.028,.84,.024,bronze,R8.brushed);
       m.end();
       R8.plaque(pole,-1.248,4.636,.101,'←  '+v.name+'  →',v.area+'  ·  '+(h?'东西向':'南北向'),3.132,0,{bg:'#203b40',ink:'#fff4d3',rim:'#e1bf83'});
       if(typeof Skyline9!=='undefined')Skyline9.lamp(centre[0],ground+4.037,centre[1],.428,.103,1.729);
       if(typeof block==='function'){
          block(centre[0],centre[1],3.451,.218,angle/(PI/180),ground+4.021,ground+5.145,'sign');
          block(X,Z,.127,.127,0,ground+3.1,ground+4.21,'post')
       }
    }
 }
 return {enabled,route,retain,apply,profiles,asphalt,markings,crossing,signage}
})();
