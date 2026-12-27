// A shopping street can have one shared centre even when the shop doors
// are on opposite sides of a slope. The vehicle survey remains authoritative.
// Here d is chainage along the pedestrian walk, w is the cross-street offset.
const CourtWalk10=(()=>{
 'use strict';
 const {PI,abs,hypot,cos,sin,min,max,ceil}=Math;
 const {plain,brushed,wool,ipe,luminous,hash}=R8;
 const stone=0xf2e8d2,brass=0xcc9b60,ash=0x9e6741,mast=0x273b48,amber=0xffdf9b;
 const colour=[
   [0x1e566f,0x638faa,0xe4b47d],[0x75402d,0xb07047,0xffd9a2],
   [0x215064,0x42718d,0xb4e4e5],[0x6e303d,0xb65c52,0xffcc97],
   [0x345442,0x82966b,0xe9ce8c],[0x3e4d72,0x627aa2,0xdabb7c]
 ];
 const labels=['白帆里','杉木拱巷','琉光廊','花灯市街','青藤凉廊','云折里'];
 const rows=[],at=SlowStreets10.at;
 // A canopy is supported between the door aprons. Keep an uninterrupted
 // 4.8 m through-strip in the middle and both original pedestrian lanes.
 function select(q){
   const proposals=[];
   for(const s of q.slow10.courtyards){
     const r=s.road,h=r.orientation;
     if(s.motor||s.traffic||!s.frontage.length||!r.j)continue;
     const doors=s.frontage.map(b=>h?b.x:b.z).sort((x,y)=>x-y);
     const centre=.5*(doors[0]+doors.at(-1));
     const gaps=[],w=min(3.37,r.width*.5-3.34);
     const L=s.roomA,U=s.roomB;
     for(let d=L;d<=U;d+=.53){
       if(doors.some(k=>abs(d-k)<4.184))continue;
       const p=at(r,d);
       if(Elevated10.reserved(p.x,p.z,w+3.1)||Footbridge10.reserved(p.x,p.z,w+3.1))continue;
       if(q.ravine&&abs(p.x-q.ravine.x)<q.ravine.rx+w+2&&abs(p.z-q.ravine.z)<q.ravine.rz+w+2)continue;
       if(q.eastCourt&&abs(p.x-q.eastCourt.x)<q.sx*.5+2&&abs(p.z-q.eastCourt.z)<q.sz*.5+2)continue;
       if(q.civicSites.some(e=>abs(p.x-e.x)<34.3&&abs(p.z-e.z)<31))continue;
       if([1,-1].some(sign=>{
         const a=at(r,d,sign*w);
         return q.trees.some(t=>abs(a.x-t[0])<1.91&&abs(a.z-t[1])<1.91)||
          q.lights.some(t=>abs(a.x-t[0])<1.29&&abs(a.z-t[1])<1.29)
       }))continue;
       gaps.push(d)
     }
     let best=Infinity,legs;
     for(const a of gaps){
       for(const count of [2,3,4]){
         const target=count===2?9.9:count===3?9.35:8.95;
         const ends=[a];
         for(let i=1;i<=count;i++){
           const u=ends[i-1];
           let choice,cost=Infinity;
           for(let d of gaps){
             if(d-u<6.95||d-u>12.73)continue;
             const gap=abs(d-u-target);
             if(gap<cost){choice=d;cost=gap}
           }
           if(choice===undefined)break;
           ends.push(choice)
         }
         if(ends.length!==count+1)continue;
         const b=ends.at(-1),length=b-a;
         let value=abs(centre-.5*(a+b))*.91+abs(length-(doors.length>1?33:24))*.52;
         for(let i of doors)if(i<a||i>b)value+=6;
         if(value>=best)continue;
         let clear=true;
         for(let d=a;d<b;d+=1.21){
            const p=at(r,d);
            if(Elevated10.reserved(p.x,p.z,w+1.43)||Footbridge10.reserved(p.x,p.z,w+1.43)){clear=false;break}
         }
         if(clear){best=value;legs=ends}
       }
     }
     if(!legs)continue;
     const from=legs[0],to=legs.at(-1),mid=at(r,(from+to)/2);
     const score=doors.length*22+(s.kind==='court'?50:0)-best*.42-hypot(mid.x-q.x,mid.z-q.z)*.031+4*hash(s.seed,q.index);
     proposals.push({s,q,r,h,w,legs,from,to,mid,doors,score})
   }
   const picked=[];
   for(const c of proposals.sort((a,b)=>b.score-a.score)){
     if(picked.some(e=>hypot(c.mid.x-e.mid.x,c.mid.z-e.mid.z)<87))continue;
     if(picked.length>=1&&c.doors.length===1&&c.s.kind==='grove')continue;
     c.style=(q.index+q.style*2+5*picked.length)%6;
     c.title=labels[c.style];c.id='city'+q.key+'_walk'+picked.length;
     picked.push(c);
     if(picked.length>=(q.dense?3:2))break
   }
   return picked
 }
 function construct(c,m){
   const {s,r,h,w,from,to,legs,style:k}=c;
   const [deep,dye,trim]=colour[k],lift=4.39+(k===1?.33:k===3?.6:0);
   const world=(d,u,y)=>{const a=at(r,d,u);return [a.x,a.y+y,a.z]};
   const poles=c.poles=[],places=c.places=[],roofs=c.roofs=[];
   function pylon(d,j,side){
     const p=at(r,d,w*side),{x,y,z}=p;
     m.disc(x,y+.193,z,.219,.398,deep,plain,8);
     m.disc(x,y+.424,z,.201,.081,brass,brushed,8);
     m.disc(x,y+lift*.5,z,.103,lift+.036,k===4||k===1?ash:mast,k===1||k===4?ipe:brushed,8);
     m.disc(x,y+lift-.174,z,.153,.145,brass,brushed,8);
     m.disc(x,y+lift+.017,z,.137,.206,deep,brushed,8);
     m.disc(x,y+lift-.431,z,.127,.223,amber,luminous,8);
     const sign=j===0?1:-1;
     if(!j||j===legs.length-1){
       const a=world(d,side*w,lift-.69),b=world(d+1.326*sign,side*(w-.032),lift-.69);
       m.pole(a,b,.04,brass,brushed,6);
       const l=world(d+.31*sign,w*side,lift-.711),t=world(d+1.135*sign,side*w,lift-.711);
       const bottom=(p,z)=>[p[0],p[1]-z,p[2]];
       m.face(l,t,bottom(t,1.26),bottom(l,1.47),dye,wool);
       m.face(bottom(l,1.47),bottom(t,1.26),bottom(t,1.34),bottom(l,1.55),trim,plain)
     }
     block(x,z,.323,.323,0,y-.08,y+lift+.148,'post');poles.push(p)
   }
   for(let j=0;j<legs.length;j++)for(let side of [-1,1])pylon(legs[j],j,side);
   // Endpoints use grade(d) throughout. There is no stepped transition
   // under the ribbons, even on the grade change at a street crossing.
   const shape=(v,u,j)=>{
      const high=sin(PI*v),end=1-u*u;
      if(k===0)return 1.087*end-.51*high+.66*high*(1-2*v)*u*(j%2?1:-1);
      if(k===1)return 1.37*end;
      if(k===2)return .673*(1-abs(u))+.473*high*end;
      if(k===3)return -1.14*end;
      if(k===4)return .162*end+.196*high;
      return .913*end+.644*abs(1-2*v)*end+.12*high
   };
   for(let j=1;j<legs.length;j++){
      const a=legs[j-1],b=legs[j],length=b-a;
      const point=(v,u)=>world(a+length*v,w*u,lift+shape(v,u,j));
      const tension=k===0||k===5;
      const glass=k===2;
      const cover=k!==3&&k!==4;
      if(cover){
        const surface=Skins10.create(0,0,0,glass?.081:.12),steps=k===1?2:k===5?4:6;
        for(let i=0;i<steps;i++)for(let l=0;l<8;l++){
           const left=l*.25-1,right=left+.25;
           const A=point(i/steps,left),B=point(i/steps,right),C=point((i+1)/steps,right),D=point((i+1)/steps,left);
           const tint=k===0?((j+l)%4?stone:0xe2b078):k===1?(l%2?0xb1703e:0x855130):
             k===2?(l%3?0x79a8c2:0x8faecb):((i+j)%4?0xdad5cb:0x7c94af);
           m.face(A,B,C,D,tint,k===1?ipe:glass?R8.shadedGlass:wool);
           surface(A,B,C,D)
        }
        const p=point(.5,0);roofs.push({x:p[0],y:p[1],z:p[2]});
      }
      const ribs=k===3?2:k===1||k===4?6:3;
      for(let n=0;n<ribs+(j===legs.length-1?1:0);n++){
        const t=n/ribs;
        let prev=point(t,-1);
        for(let l=1;l<=8;l++){
          const u=l*.25-1,p=point(t,u);
          m.pole(prev,p,k===3?.022:k===4?.076:n?.036:.078,k===4?ash:n?brass:mast,k===4?ipe:brushed,5);
          if(k===3&&l<8){
             const [x,y,z]=p;
             m.disc(x,y-.193,z,.081,.217,l%2?amber:trim,luminous,6);
             m.disc(x,y-.063,z,.092,.043,brass,brushed,6)
          }
          prev=p
        }
      }
      for(let l=0;l<(k===4?9:2);l++){
         const u=k===4?-1+.25*l:l?1:-1;
         const near=point(0,u),centre=point(.5,u),far=point(1,u);
         for(let p of [[near,centre],[centre,far]]){
            m.pole(p[0],p[1],k===3?.023:.081,tension||glass?brass:ash,k===1||k===4?ipe:brushed,6)
         }
         if(k===4&&(l===1||l===7)){
            for(let n=0;n<22;n++){
              const [x,y,z]=point(.045+.909*n/21,u);
              const r=.193+.254*hash(n*73,j);
              const tone=[0x65884d,0x4b7943,0x7e9541][n%3];
              m.face([x-r,y+.052,z],[x-.12,y+.243,z-r],[x+r,y+.077,z],[x+.095,y-.201,z+r],tone,plain)
            }
         }
      }
      if(k!==3){
         const p=point(.5,0);
         m.pole(p,[p[0],p[1]-.522,p[2]],.019,brass,brushed,5);
         m.disc(p[0],p[1]-.646,p[2],.19,.265,amber,luminous,10);
         m.disc(p[0],p[1]-.512,p[2],.235,.061,mast,brushed,10)
      }
      // Six slim bands pick out the changing slope of the pedestrian
      // carpet, leaving a broad strip for the approaching store entrances.
      const sections=max(4,ceil(length/1.42));
      for(let i=0;i<sections;i++)for(let side of [-1,1]){
         const d=a+i*length/sections,e=a+(i+1)*length/sections;
         for(const [u,z,tone] of [[1.846,1.902,brass],[2.053,2.17,deep],[2.25,2.29,stone]]){
           const A=world(d,u*side,.055),B=world(e,u*side,.055),C=world(e,z*side,.055),D=world(d,z*side,.055);
           m.face(A,B,C,D,tone,plain)
         }
      }
   }
   for(let j=1;j<legs.length&&places.length<2;j++){
      const d=.5*(legs[j-1]+legs[j]),side=(s.seed+j)%2?1:-1;
      if(c.doors.some(k=>abs(d-k)<4.52)||s.beds.some(p=>abs(p.d-d)<1.36+p.radius&&side*p.offset>0))continue;
      const diff=abs(r.bend(d-1.44)-r.bend(d+1.44)),slope=abs(r.grade(d-1.39)-r.grade(d+1.39));
      if(diff>.321||slope>.249)continue;
      const p=at(r,d,side*(w-.248)),{x,y,z}=p;
      function panel(u,v,dy,a,height,b,tone,mat){
         m.panel(x+(h?u:v),y+dy,z+(h?v:u),h?a:b,height,h?b:a,tone,mat)
      }
      for(let sign of [-1,1])panel(sign*.863,0,.161,.167,.616,.55,mast,brushed);
      for(let n=-2;n<=2;n++)panel(0,n*.134,.486,2.517,.086,.121,n%2?0xb87d50:0xa36640,ipe);
      for(let sign of [-1,1])panel(sign*1.117,0,.483,.033,.099,.659,brass,brushed);
      block(x,z,h?2.54:.69,h?.69:2.54,0,y-.117,y+.537,'seat');
      const look=at(r,d,side*1.73);
      const action=R8.action(look.x,look.y,look.z,1.69,c.title+' · 坐下看街景',()=>{
        Trips.begin({kind:'townSeat',title:c.q.name+' · '+c.title,buttons:[
          ['KeyC','看晚霞',skyMenu],['Space','留影',()=>Trips.snapshot(c.title)],['KeyE','起身',()=>Trips.leave(),'main']],
          tick(){Trips.status('在步行街歇脚','拖动环顾，看看哪家小店开着灯。')},
          lens(){const s=Trips.active;Trips.camera(x,y+1.31,z,(h?side===1?0:PI:-side*PI/2)+s.pan,s.tilt+.025,67)}
        })
      },()=>abs(P.y-look.y)<.86,.32);
      places.push({p,d,look,action})
   }
 }
 for(const q of Boroughs10.towns){
    q.spines=select(q);
    if(!q.spines.length)continue;
    const obj=R8.group(q.name+' · 露天商街',q.near);
    const m=R8.model(obj,true);
    for(const c of q.spines){
       construct(c,m);
       const a=at(c.r,c.from-2.183),l=at(c.r,c.from+7.1);
       const name=q.name+' · '+c.title;
       const stores=c.s.frontage.map(p=>p.name).join('、');
       c.entry=a;c.name=name;c.stores=stores;rows.push(c);
       Trips.point(c.id,name,a.x,a.y,a.z,Math.atan2(l.x-a.x,a.z-l.z),.025,'步行街　·　'+stores,1.36)
    }
    m.end()
 }
 const guide=q=>q.spines?.map(c=>[c.title,c.stores,()=>navigateTo(c.id)])||[];
 return {rows,guide}
})();
partial9.courts=CourtWalk10;
