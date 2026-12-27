// Re-parcel the surveyed basins. The two trunk roads and the stops stay
// fixed. Streets bend between successive junctions; the same offsets are
// used by vehicles, pedestrians, planting, the map and street geometry.
function cityBlocks10(plan,ground,coastline){
 const {PI,sin,cos,abs,hypot,max,min,floor,round}=Math;
 const hash=(a,b)=>{
    const seed=Math.imul(a+131,374761393)^Math.imul(b+19,668265263);
    const p=Math.imul(seed^(seed>>>13),1274126177);
    return ((p^(p>>>16))>>>0)/4294967296
 };
 const {ST,FH,storeNames}=plan;
 const highRises=['bay','step','aero','river','sail','pier','arts','falls'];
 const lots=[];
 const sx=[15.16,13.82,16.53,15.83,17.96,14.61,16.19,15.6];
 const sz=[10.21,10.76,9.86,11.32,10.14,10.41,11.74,10.15];
 const names=['竹屿','雨亭','汐湾','远岸','银溪','琉光','榕下','松月','望灯','雪松','清风','云渡','小满','晴海','西窗','浅屿','远山','白塔','棠花','云桥','帆影','春潮','野莓','听风'];
 const scale=(x,k)=>Math.min(1,Math.max(0,x/k));
 for(const q of plan.towns){
   const {x,z,index:k}=q;
   const seed=281+89*k;
   const twin=highRises.indexOf(q.key);
   q.twin=twin;q.centres=[];
   // Reserve the opposite bank of the side street for the bridge
   // complex. Its lobby and its foundations are at the same datum.
   q.eastCourt=twin>=0&&twin<4?{x:x+q.sx*.5+84,z:z-q.sz*.5,rx:29,rz:24}:null;
   // Counter-clockwise from the park: leave the sunnier southern
   // end open. The tallest volumes are on the north side of the square.
   const flip=k%3===1?-1:1;
   for(const [i,j,type] of [[-1,-1,k%4<2?'ripple':'petal'],[flip,1,k%2?'terrace':'kite'],[-flip,1,'oasis'],[1,-1,'twin']]){
     if(type==='twin'&&twin<0)continue;
     q.centres.push({x:x+q.sx*.5*i,z:z+q.sz*.5*j,a:j>0?PI:0,type,variant:type==='twin'?twin:(k*3+floor(k/4)*5+(j>0?1:0))%8})
   }
   // The north-east quarter is the sunnier forecourt of the commercial
   // towers or the small inns. Its two entrances stay clear of planting.
   const podium=['work','jade','head','garden'].indexOf(q.key);
   const inn=['east','resort'].indexOf(q.key);
   q.sideSquare=null;
   if(podium>=0||inn>=0){
      const service=inn>=0;
      q.sideSquare={x:x+q.sx*.5,z:z-q.sz*.5,a:0,rx:29,rz:24,
         type:service?'inn':'podium',variant:service?inn:podium,
         id:service?['brisa','ibis'][inn]:'city'+q.key+'_podium',
         title:service?['风帆客舍','栖霞别院'][inn]:['云翼商廊','镜泉双庭','港湾星门','赤霞叠院'][podium]}
   }
   q.civicSites=q.sideSquare?[...q.centres,q.sideSquare]:q.centres;
   const gardenTypes=[
     ['step','reef','resort'],['bay','work','river','pier'],['jade','falls','forest','lodge'],
     ['woods','quiet','grove','north'],['fruit','garden','red'],['lake','riverbend','hearth'],
     ['east','sail','head','seaside'],['aero','south','arts']
   ];
   const eastWest=['work','south','arts','head','jade','grove','garden','sail','seaside','forest','quiet','red'].includes(q.key);
   const side=q.eastCourt||k%4<2?-1:1;
   q.ravine={type:'ravine',x:x+(eastWest?0:side*q.sx*1.5),z:z+(eastWest?side*q.sz*1.5:0),
      a:eastWest?side*PI/2:side<0?0:PI,rx:eastWest?60:27,rz:eastWest?27:60,
      variant:gardenTypes.findIndex(row=>row.includes(q.key))};
   const centreFree=(u,v,pad)=>!(q.eastCourt&&abs(q.eastCourt.x-u)<q.eastCourt.rx+pad&&abs(q.eastCourt.z-v)<q.eastCourt.rz+pad)&&!q.civicSites.some(p=>abs(p.x-u)<29+pad&&abs(p.z-v)<24+pad)&&
     (abs(q.ravine.x-u)>=q.ravine.rx+pad||abs(q.ravine.z-v)>=q.ravine.rz+pad);
   const clear=(u,v)=>abs(ground(u,v)-q.y)<.047&&coastline(u,v)<-8;
   for(const r of q.streets){
      const h=r.orientation,home=h?x:z,span=h?q.sx:q.sz,curves=[];
      // Lay out complete blocks only. Keep the transit corridors,
      // the central piazza and the surveyed highway links tangent.
      for(let j=-7;j<=6&&r.j;j++){
         const p=home+j*span,l=p+span;
         if(p<r.a-.01||l>r.b+.01||abs(r.j)===1&&(j===0||j===-1))continue;
         const t=hash(seed+18*r.j+(h?7:0),j+17);
         // Keep long straight runs. Only a minority of the secondary
         // blocks bend round a grove or a building setback.
         if(t<.735)continue;
         if(abs(r.j)===1&&(j===1||j===-2)||abs(r.j)===2&&(j===0||j===-1))continue;
         const sign=hash(seed+j*13,r.j+(h?12:19))<.5?1:-1;
         const bow=sign*(3.32+(t-.735)*10.54);
         if(![.25,.5,.75].every(u=>[1,-1].every(d=>{
            const along=p+u*span,v=r.cross+bow+d*(r.width*.5+1);
            return h?clear(along,v):clear(v,along)
         })))continue;
         const a=p+14.8,b=l-14.8;
         curves.push({a,b,bow,inv:1/(b-a)})
      }
      if((q.key==='red'||q.key==='riverbend')&&typeof Dogleg10!=='undefined')Dogleg10.align(q,r,curves);
      r.curves=curves;
      r.bend=d=>{
        for(let c of curves)if(d>c.a&&d<c.b){
           const t=(d-c.a)*c.inv;
           // A broad approach to a broad crest with a horizontal
           // tangent along both crossings, also for the reversing lane.
           return c.bow*(16*t*t*(1-t)*(1-t))
        }
        return 0
      };
      r.points=(a=r.a,b=r.b)=>{
        const line=[a];
        for(let c of curves){
          if(c.b<=a||c.a>=b)continue;
          for(let j=0;j<=16;j++){
             const t=c.a+(c.b-c.a)*j/16;
             if(t>a+.001&&t<b-.001)line.push(t)
          }
        }
        line.push(b);return line
      };
   }
   const accepted=[],buffers=[];
   const test=(a,b)=>max(abs(a.x-b.x)-a.rx-b.rx,abs(a.z-b.z)-a.rz-b.rz);
   const gapToRoad=(a,margin=0)=>{
     if(typeof Elevated10!=="undefined"&&!Elevated10.lotFits(q,a))return false;
     if(typeof TownWays10==='function'&&!TownWays10.lotFits(q,a))return false;
     for(const r of q.streets){
        const h=r.orientation,across=h?a.z:a.x,along=h?a.x:a.z;
        const half=(h?a.rx:a.rz)+margin,threshold=r.width/2+.47+(h?a.rz:a.rx)+margin;
        if(abs(across-r.cross)>threshold+12||along+half<r.a||along-half>r.b)continue;
        for(let j=-4;j<=4;j++){
           const d=along+half*j/4;
           if(d>=r.a-.2&&d<=r.b+.2&&abs(across-r.cross-r.bend(d))<threshold)return false
        }
     }
     return true
   };
   const formerly=q.buildings;
   function equip(b,form,u,v,dist,road){
      const w=sx[form],d=sz[form],rx=b.c?w:d,rz=b.c?d:w;
      // The outer bay of Ibis's north-west block faces its quieter
      // parallel street. Survey the entrance apron on that same side.
      const rear=q.key==='resort'&&b.c===1&&road.j===-1&&u<x-q.sx&&v<road.cross?
         q.streets.find(r=>r.orientation&&r.j===-2&&u>r.a+w&&u<r.b-w):null;
      if(rear){road=rear;dist=v-road.cross-road.bend(u)-road.width*.5}
      if(!centreFree(u,v,max(rx,rz)+1.2))return false;
      const bounds={x:u,z:v,rx,rz};
      if(dist-d<2.7||!gapToRoad(bounds,1.21))return false;
      if(![1,-1].every(i=>[1,-1].every(j=>clear(u+i*(rx+1.1),v+j*(rz+1.1)))))return false;
      if(buffers.some(p=>test(bounds,p)<(p.park?3.8:4.81)))return false;
      // Front approach must reach its own street without going through
      // another plot. Courtyards are not used as shortcuts.
      const aw={x:u+b.s*(d+dist)/2,z:v+(rear?-1:b.c)*(d+dist)/2,rx:b.c?3.27:(dist-d)*.5,rz:b.c?(dist-d)*.5:3.27};
      if(accepted.some(p=>test(aw,p)<1.06||test(bounds,p.aw)<1.06))return false;
      if(rear){b.c=-1;b.a=PI}
      const serial=b.index,hand=hash(serial,12)>.5?1:-1;
      const theme=(form+floor(hash(39,serial)*11)+k)%12;
      const style=floor(8*hash(serial,21));
      const code=(serial*43+k*17+form*67)%231;
      const town=b.town,originalName=b.name;
      const a=Object.assign(b,{x:u,z:v,dist,w,d,form,hand,theme,style,code,rx,rz,aw,street:road,oldName:originalName});
      a.at=(dx,dz,y=a.F)=>({x:u+hand*dx*a.c+dz*a.s,z:v-hand*dx*a.s+dz*a.c,y});
      a.near=(px,pz)=>abs(px-u)<rx+.5&&abs(pz-v)<rz+.5;
      a.shopAngle=[0,-.085,.098,-.139,.145,-.061,.045,0][(a.form+style+theme)%8];
      if(a.form===7&&a.shopAngle<-.1)a.shopAngle=-.085;
      const dx=(a.form===1?[-.04,-.16,.083,-.113,0]:[.18,-.27,.39,-.235,0])[a.code%5],dz=.395+abs(a.shopAngle)*7.38+(a.code%3)*.114;
      const ca=cos(a.shopAngle),sa=sin(a.shopAngle);
      a.shopPose=(x,z)=>({x:dx+x*ca+z*sa,z:dz+z*ca-x*sa});
      const u1=a.shopPose(-5.53,5.31);
      a.seat=a.at(u1.x,u1.z);a.entry=a.at(0,d+1.41,town.G+.018);a.lift=a.at(5.3,-4.63);
      accepted.push(a);buffers.push(a);return true
   }
   // Preserve the natural street orientation and mix of the previous plan.
   // Try offset facade lines, then a narrower footprint before opening a gap.
   for(const b of formerly.slice().sort((a,b)=>Number(b.peak)-Number(a.peak)||hash(a.index,3)-hash(b.index,3))){
      if(!centreFree(b.x,b.z,8))continue;
      const h=!!b.c,sign=h?b.c:b.s,along=h?b.x:b.z,across=h?b.z:b.x;
      const r=q.streets.find(r=>r.orientation===h&&abs(across+sign*(b.dist+r.width*.5)-r.cross)<.08);
      if(!r)continue;
      const form=(floor(hash(b.index,16)*8)+q.style)%8;
      const above=h?b.z<z:b.x<x;
      const series=hash(b.index,223);
      const keep=()=>{
        for(let attempt=0;attempt<12;attempt++){
           const alt=attempt>7?1:form;
           const along2=along+([0,4,-4,1,-2,6,-6,0,0,4,-4,6][attempt])*(above?1:-1)+2.33*(series-.5);
           if(along2<r.a+10.76||along2>r.b-10.76)continue;
           let line=r.cross+r.bend(along2),at=across+.65*r.bend(along2);
           at-=sign*[2.84,4.53,1.39,7.428,10.87,6.927,8.81,-1.23,1.487,3.578,7.25,10.77][attempt];
           const front=(line-at)*sign-r.width/2;
           if(equip(b,alt,h?along2:at,h?at:along2,front,r))return true
        }
      };
      keep()
   }
   // Prefer neighbouring addresses round a shared court. Where fire
   // separation or the shape of the contour left a single isolated
   // building, keep a few low pavilions and give the rest to the park.
   const courts=new Map();
   for(const b of accepted){
      const i=floor((b.x-x)/q.sx),j=floor((b.z-z)/q.sz),id=i*37+j;
      if(!courts.has(id))courts.set(id,{i,j,list:[],x:x+(i+.5)*q.sx,z:z+(j+.5)*q.sz});
      courts.get(id).list.push(b)
   }
   q.groves=[];q.courts=[];
   const lonely=[...courts.values()].filter(o=>o.list.length===1&&!o.list[0].peak);
   for(const block of lonely.sort((a,b)=>a.list[0].h-b.list[0].h)){
      const p=block.list[0],chance=hash(seed+11*p.index,29);
      if(accepted.length<=15||chance>(q.dense?.756:.864)){
         p.n=min(p.n,4);continue
      }
      accepted.splice(accepted.indexOf(p),1);
      buffers.splice(buffers.indexOf(p),1);
      // No asphalt skirt is left around the relinquished parcel.
      const parcel={x:p.x,z:p.z,rx:p.rx,rz:p.rz,park:true,grove:true};
      q.groves.push({...parcel,shape:p.theme%6});
      buffers.push(parcel)
   }
   for(const block of courts.values())if(block.list.length>1)q.courts.push(block);
   if(accepted.length<8)throw Error('街区地块不足 '+q.name);
   // A shop family can move to the next open address when the old one
   // became a public garden. Keep all eight services within each town.
   accepted.sort((a,b)=>a.index-b.index);
   const tally=storeNames.map((_,k)=>accepted.filter(a=>a.kind===k).length);
   for(let i=0;i<8;i++)if(!tally[i]){
      let picked=accepted.filter(b=>!b.peak&&tally[b.kind]>1).sort((a,b)=>tally[b.kind]-tally[a.kind])[0];
      if(!picked)throw Error('店铺位置不足 '+q.name);
      tally[picked.kind]--;picked.kind=i;tally[i]++
   }
   const hero=accepted.find(b=>b.peak)||accepted.reduce((a,b)=>a.n>b.n?a:b);
   q.hero=hero;hero.peak=true;
   const settled=[];
   for(const a of accepted.slice().sort((a,b)=>Number(b.peak)-Number(a.peak)||b.n-a.n)){
      let n=a.n;
      const near=settled.map(b=>[b,hypot(max(0,abs(a.x-b.x)-a.rx-b.rx),max(0,abs(a.z-b.z)-a.rz-b.rz))]);
      const high=near.filter(([b,gap])=>gap<34&&b.n>10);
      // From the south, let light reach northern shopfronts. Preserve
      // sight lines around the performance square and cap nearby clusters.
      if(!a.peak){
        if(high.length)n=min(n,3+floor(hash(a.index,24)*4));
        for(const [b,gap] of near){
          if(gap<11.5&&b.n>4)n=min(n,3+floor(hash(a.index,83)*2));
          if(gap<22&&b.n>=8&&a.z>b.z)n=min(n,4)
        }
        if(a.z>z+q.sz*.45)n=min(n,3+round(hash(a.index,26)*7));
        if(q.civicSites.some(p=>abs(p.x-a.x)<84&&a.z>p.z&&a.z<p.z+94))n=min(n,5)
      }
      a.n=max(2,n);a.h=ST+(a.n-1)*FH;
      a.level=Array.from({length:a.n+1},(_,j)=>j?a.F+ST+(j-1)*FH:a.F);
      a.name=names[(a.index*7+seed+a.form)%names.length]+storeNames[a.kind];
      settled.push(a)
   }
   q.buildings=accepted;
   for(let i=0;i<accepted.length;i++){
      const b=accepted[i];b.index=lots.length;b.no=i+1;lots.push(b)
   }
   q.byShop=storeNames.map((_,k)=>accepted.filter(b=>b.kind===k).sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z)));
   const gardens=[];
   function garden(u,v,kind){
      const box={x:u,z:v,rx:8.4,rz:8.4,park:true};
      if(!centreFree(u,v,11.3)||!clear(u,v)||!gapToRoad(box,.26)||buffers.some(a=>test(box,a)<1.84||a.aw&&test(a.aw,box)<1.046))return;
      gardens.push({x:u,z:v,kind});buffers.push(box)
   }
   for(const p of q.parks)garden(p.x,p.z,p.kind);
   for(const p of formerly)if(!accepted.includes(p)&&hash(p.index+706,k)>.324)garden(p.x,p.z,(p.index+k)%6);
   q.parks=gardens;
   // Align trees with the bent pavement and keep each entrance legible.
   const relocate=p=>{
      const [u,v]=p;
      for(let r of q.streets){
         const h=r.orientation,t=h?u:v,off=(h?v:u)-r.cross;
         if(t<r.a||t>r.b||abs(abs(off)-(r.width*.5-1.041))>.004)continue;
         const shift=r.bend(t);
         p[h?1:0]+=shift;
         break
      }
      const [bx,bz]=p;
      if(typeof Elevated10!=="undefined"&&!Elevated10.plantFits(q,bx,bz))return false;
      if(abs(bx-q.ravine.x)<q.ravine.rx+2.6&&abs(bz-q.ravine.z)<q.ravine.rz+2.6)return false;
      if(q.eastCourt&&abs(bx-q.eastCourt.x)<5.75&&abs(bz-q.eastCourt.z)<q.sz*.5)return false;
      if(q.civicSites.some(p=>abs(bx-p.x)<5.187&&abs(bz-p.z)<q.sz*.5))return false;
      return !buffers.some(b=>abs(b.x-bx)<b.rx+1.236&&abs(b.z-bz)<b.rz+1.236||
        b.aw&&abs(b.aw.x-bx)<b.aw.rx+2.19&&abs(b.aw.z-bz)<b.aw.rz+2.19)&&centreFree(bx,bz,1)
   };
   q.trees=q.trees.filter(relocate);
   q.lights=q.lights.filter(relocate)
 }
 plan.lots=lots;
 return plan
}
