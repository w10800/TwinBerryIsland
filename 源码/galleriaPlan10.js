// A block is the full survey pitch sx × sz, not one frontage, one shop or
// one storey. Keep the main axes open to the sky. Long upper concourses can
// span a side street, with individual ground-floor buildings on either bank.
const GalleriaPlan10=(()=>{
 'use strict';
 const {abs,min,max,hypot,ceil,floor}=Math;
 // West / north grid line, width and depth in blocks, public floors above
 // the street arcade. First wing is the arrival hall. The last column is
 // the programme of its two principal salons. No random changes on reload.
 const plans={
   step:['双鱼花谷','EL',[[0,0,3,3,3],[-3,0,3,3,2]]],
   bay:['会展长廊','LG',[[-3,1,3,2,3],[0,1,2,2,3],[-1,0,1,1,2],[-4,-1,2,2,2],[-3,-2,3,1,3],[0,3,2,1,2]]],
   aero:['双梭天街','TF',[[2,-2,2,4,3],[0,0,2,2,4],[0,-2,2,1,2],[0,2,2,1,2],[-3,1,3,1,2]]],
   work:['南北机库','TH',[[1,-2,2,2,3],[1,0,2,2,2],[-3,0,2,2,3],[-3,-1,2,1,2],[0,0,1,1,2],[-2,-2,2,1,2]]],
   river:['四庭一轴','LF',[[-4,-2,2,4,4],[-2,-3,2,2,3],[-2,1,2,2,3],[-1,0,1,1,2],[0,1,2,2,3]]],
   east:['海湾织廊','FC',[[0,0,2,2,3],[1,-2,1,2,2],[-2,1,2,1,2],[-2,-2,3,1,2],[2,-1,1,2,2],[-1,2,2,1,2],[-3,0,1,1,2]]],
   south:['书院与市廊','BC',[[-3,-2,2,4,3],[-1,-3,2,2,2],[0,-1,1,2,4],[-3,2,3,1,2],[0,2,1,1,2]]],
   pier:['港池双岸','GF',[[2,0,2,2,3],[2,-2,2,2,3],[0,-3,2,2,2],[0,1,2,2,2],[-1,0,1,2,2]]],
   arts:['折线艺廊','BT',[[0,0,3,2,3],[1,-2,2,2,4],[0,2,2,1,2],[1,-3,2,1,2],[-1,1,1,2,2],[3,-1,1,2,2]]],
   reef:['贝壳海街','FH',[[0,0,2,2,3],[0,-2,2,2,2],[-2,1,2,1,2],[-2,-2,2,1,2],[2,-1,1,2,2],[-1,2,2,1,2]]],
   grove:['南庭森阶','HC',[[-3,0,3,1,2],[-3,-2,2,2,3],[0,-2,2,2,3],[-2,-3,2,1,2],[1,0,1,2,2],[-2,1,1,2,2]]],
   lake:['湖畔水街','CG',[[-3,0,2,2,3],[-3,-2,2,2,3],[0,-2,1,3,2],[-4,-1,1,2,2],[-1,1,3,1,2]]],
   jade:['温泉台地','HC',[[0,0,2,3,3],[-2,1,2,2,2],[1,-2,1,2,3],[2,-1,1,2,2],[-2,-1,1,2,2]]],
   head:['灯台内街','TG',[[-2,0,2,2,3],[1,-2,1,4,2],[-2,-2,1,2,2],[0,1,1,2,2],[-3,-1,1,2,2],[2,-1,1,2,2]]],
   north:['风廊集市','CH',[[-3,-2,2,4,2],[0,-2,1,3,3],[-1,-2,1,1,2],[-1,1,3,1,2],[1,-2,1,1,2]]],
   fruit:['花园拱街','FC',[[-3,0,2,2,3],[-3,-2,2,2,2],[0,-2,1,3,3],[-1,-3,2,1,2],[0,1,2,1,2],[0,2,2,1,2]]],
   woods:['林下会客厅','BH',[[0,-2,2,2,2],[-1,0,1,2,3],[1,0,2,2,2],[-2,-2,2,1,2],[2,-1,1,1,2],[-2,1,1,1,2],[-1,2,2,1,2]]],
   riverbend:['溪岸三叠','CG',[[0,0,3,2,2],[0,-2,3,2,3],[-2,-2,2,1,2],[-2,1,2,1,2],[0,2,2,1,2]]],
   falls:['剧场前街','EB',[[-3,0,2,2,3],[-3,-2,2,2,3],[0,-3,2,2,2],[-1,1,3,1,3],[0,0,1,1,2],[-1,-2,1,1,2]]],
   garden:['峡谷叠廊','GL',[[-3,0,2,2,2],[-3,-2,2,2,3],[1,-2,2,2,3],[1,0,2,2,2],[-1,0,1,1,2],[-1,-2,2,1,2]]],
   resort:['水鸟花街','FC',[[0,0,2,2,2],[1,-2,1,2,3],[-2,-2,3,1,2],[-2,1,2,1,2],[-1,2,2,1,2],[2,-1,1,2,2],[0,-3,1,1,2]]],
   sail:['帆影西街','LG',[[0,0,2,3,3],[-2,1,2,2,2],[-2,-2,1,3,3],[1,-2,1,2,2],[2,-1,1,2,2]]],
   quiet:['林间书院','BC',[[0,-2,2,2,2],[-2,-2,1,2,3],[-2,0,2,1,2],[1,0,1,2,2],[-1,-3,2,1,2],[-3,-1,1,2,2],[2,-1,1,2,2]]],
   hearth:['镜湖双廊','LH',[[-2,-2,1,4,2],[0,-2,1,3,3],[-1,1,3,1,2],[-1,-2,1,1,2],[-1,2,2,1,2],[-3,-1,1,2,2],[1,-2,1,1,2]]],
   seaside:['红陶回廊','GH',[[0,0,2,2,2],[-2,1,2,1,3],[0,-1,2,1,2],[-2,-2,1,3,2],[1,-2,1,1,2],[2,-1,1,2,2],[-1,2,2,1,2]]],
   forest:['林冠连庭','HB',[[-2,0,2,2,3],[0,-1,2,1,3],[1,0,1,2,2],[-2,-2,1,2,2],[1,-2,1,1,2],[-3,-1,1,2,2],[2,-1,1,2,2],[-1,2,1,1,2]]],
   red:['织锦东街','BF',[[0,-2,3,2,3],[0,0,3,1,2],[1,1,2,1,2],[-3,-2,3,1,2],[-3,-1,2,1,2],[-3,0,2,2,2]]],
   lodge:['山居回廊','CB',[[-2,0,1,2,2],[0,-2,1,3,2],[-2,-2,1,2,2],[-1,1,3,1,2],[0,-3,1,1,2],[1,-2,1,1,2],[-3,-1,1,2,2],[-1,2,2,1,2]]]
 };
 const rect=(l,t,r,b)=>({l,t,r,b,x:(l+r)/2,z:(t+b)/2,rx:(r-l)/2,rz:(b-t)/2});
 const near=(a,x,z,rx,rz,pad)=>abs(x-a.x)<a.rx+rx+pad&&abs(z-a.z)<a.rz+rz+pad;
 function reserved(q,x,z,rx=0,rz=rx,pad=0){
   const p=q.mall;
   return !!p&&(p.wings.some(a=>near(a,x,z,rx,rz,pad))||p.links.some(a=>near(a,x,z,rx,rz,pad)))
 }
 // The link network is an actual set of level, through doors. No gate
 // behind an elevator, bridge across a tower or orphaned upper concourse.
 function links(q,m){
   const {wings,links}=m;
   const candidates=[];
   for(const a of wings)for(const b of wings)for(const h of [true,false]){
     const p=h?a.r:a.b,end=h?b.l:b.t;
     if(p>end)continue;
     const i=max(h?a.t:a.l,h?b.t:b.l),j=min(h?a.b:a.r,h?b.b:b.r);
     if(j-i<17)continue;
     const w=min(12,(j-i)*.32),center=(i+j)/2;
     const first=h?'E':'S',last=h?'W':'N';
     const cross=p<(h?q.x:q.z)&&end>(h?q.x:q.z);
     for(const step of [0,-.19,.19,-.32,.32]){
       const v=center+step*(j-i);
       if(v<i+w/2+3||v>j-w/2-3)continue;
       const r=h?rect(p,v-w/2,end,v+w/2):rect(v-w/2,p,v+w/2,end);
       if(wings.some(o=>o!==a&&o!==b&&near(r,o.x,o.z,o.rx,o.rz,2)))continue;
       if([...q.civicSites,q.eastCourt].some(o=>o&&o.type!=='oasis'&&near(r,o.x,o.z,o.rx||29,o.rz||24,1)))continue;
       const av=v-(h?a.z:a.x),bv=v-(h?b.z:b.x);
       candidates.push({...r,fromWing:a,toWing:b,h,p,end,v,w,cross,first,last,av,bv,cost:end-p+(cross?-16:0)+abs(step)*22})
     }
   }
   const groups=wings.map(o=>o.index);
   function add(c,cycle){
     const {fromWing:a,toWing:b,w,first,last,av,bv}=c,g=groups[a.index],t=groups[b.index];
     if((g===t)!==cycle)return;
     if(cycle&&(c.end-c.p>80||links.some(s=>s.fromWing===a&&s.toWing===b)))return;
     const taken=(o,side,offset)=>o.doors.some(d=>d.side===side&&abs(d.offset-offset)<(w+d.width)/2+7);
     if(taken(a,first,av)||taken(b,last,bv)||links.some(s=>near(s,c.x,c.z,c.rx,c.rz,3)))return;
     const floor=1;
     a.doors.push({side:first,offset:av,width:w-.68,floor,to:b.index});
     b.doors.push({side:last,offset:bv,width:w-.68,floor,to:a.index});
     for(let i=0;i<groups.length;i++)if(groups[i]===t)groups[i]=g;
     links.push(c)
   }
   candidates.sort((a,b)=>a.cost-b.cost);
   for(const c of candidates)add(c,false);
   for(const c of candidates)if(links.length<wings.length+(q.index%3===0?1:0))add(c,true);
   m.connected=new Set(groups).size===1;
   m.groups=groups;
 }
 function reserve(q){
   const {key,x,z,sx,sz}=q;
   const [theme,focus,plots]=plans[key],style=GalleriaArt10.styles[key];
   const old=q.centres.find(t=>t.type==='kite'||t.type==='terrace');
   q.centres=q.centres.filter(t=>t!==old);q.civicSites=q.civicSites.filter(t=>t!==old);
   // Set back the public buildings rather than necking down the avenue.
   // Only the two innermost local streets in the dense survey need moving.
   const xLine=i=>x+i*sx+(q.dense?(abs(i)===1?i*7.25:q.eastCourt&&i===2?7.8:0):0);
   const zLine=i=>z+i*sz+(q.dense&&abs(i)===1?i*7.25:0);
   for(const c of q.civicSites){
      c.x=x+Math.sign(c.x-x)*(q.dense?53.56:q.sx>99?57.9:53.74);
      c.z=z+Math.sign(c.z-z)*(q.dense?49.21:q.sz>89?55.42:49.58)
   }
   if(q.eastCourt){
      const a=q.centres.find(c=>c.type==='twin');
      q.eastCourt.x=a.x+84;q.eastCourt.z=a.z
   }
   if(key==='sail')q.ravine.z=z-114.62;
   if(key==='step'){
      // Move the two ponds into a single cultural park along the north
      // bank. The broad south-facing frontage is open for the two gardens.
      const garden=q.centres.find(p=>p.type==='oasis');
      Object.assign(garden,{x:x-129.625,z:z-49.21,a:0});
      Object.assign(q.ravine,{x,z:z-114.62,a:-Math.PI/2,rx:60,rz:26})
   }
   for(const r of q.streets){
      const v=r.orientation?zLine(r.j):xLine(r.j),change=v-r.cross;
      if(!change)continue;
      for(const a of [...q.trees,...q.lights]){
         const i=r.orientation?1:0,t=a[1-i];
         if(t>=r.a&&t<=r.b&&abs(abs(a[i]-r.cross-r.bend(t))-(r.width/2-1.041))<.011)a[i]+=change
      }
      r.cross=v;r.revised=true
   }
   const wings=[],cells=[],sites=new Set();
   const m=q.mall={q,theme,focus,style,wings,cells,links:[],id:'city'+key+'_'+old.type,title:style.name,prior:old};
   const bed=(i,j,a,b,margin)=>{
     let l=xLine(i)+(i===0?27:margin),r=xLine(i+a)-(i+a===0?27:margin);
     let t=zLine(j)+(j===0?27:margin),u=zLine(j+b)-(j+b===0?27:margin);
     // Cut the outer apron back before the hillside. Preserve the urban
     // footprint but never extend its service entrance into a woodland walk.
     for(let n=0;n<66;n++){
        const west=x-l>r-x,north=z-t>u-z;
        const dx=max(x-l,r-x)/q.w,dz=max(z-t,u-z)/q.d;
        if(hypot(dx,dz)<.896||r-l<40&&u-t<37)break;
        if(dx>dz&&r-l>39||u-t<34&&dx>.45){if(west)l++;else r--}
        else if(north)t++;else u--
     }
     return rect(l,t,r,u)
   };
   function hall(i,j,a,b,levels){
     // Leave the trunk avenue in view between paired department stores.
     // Narrow perimeter wings form actual elevated gateways over a road.
     if(i<0&&i+a>0&&a>=4){hall(i,j,-i,b,levels);hall(0,j,i+a,b,levels);return}
     if(j<0&&j+b>0&&b>=4){hall(i,j,a,-j,levels);hall(i,0,a,j+b,levels);return}
     const index=wings.length,box=bed(i,j,a,b,11.5+(q.index+index*3)%4);
     const o={...box,key,town:q,style,index,i,j,cols:a,rows:b,levels,W:2*box.rx,D:2*box.rz,H:levels*6.4,doors:[],holes:[],units:[]};
     wings.push(o);
     for(let v=j;v<j+b;v++)for(let h=i;h<i+a;h++){
       const k=h+','+v;
       if(sites.has(k))throw Error(q.name+' 重复商场用地 '+k);
       sites.add(k);
       const p=bed(h,v,1,1,15.5);
       const cell={...rect(max(p.l,o.l+.6),max(p.t,o.t+.6),min(p.r,o.r-.6),min(p.b,o.b-.6)),i:h,j:v,wing:o};
       o.units.push(cell);cells.push(cell);
       if(h===Math.floor((old.x-x)/sx)&&v===0)m.gate=cell
     }
   }
   for(const a of plots)hall(...a);
   if(!m.gate||cells.length<16||cells.length>24)throw Error('商场用地 '+q.name);
   if(key==='step'){
      const [east,west]=wings;
      for(const [n,v] of [z+92,z+158].entries()){
        const w=n?10.8:14.2,first='E',last='W',p=west.r,end=east.l;
        west.doors.push({side:first,offset:v-west.z,width:w-.68,floor:1,to:0});
        east.doors.push({side:last,offset:v-east.z,width:w-.68,floor:1,to:1});
        m.links.push({...rect(p,v-w/2,end,v+w/2),fromWing:west,toWing:east,h:true,p,end,v,w,cross:true,first,last})
      }
      m.connected=true
   }else links(q,m);
   // Preserve original serials for retained doors, including old photo
   // links. The compact global index is used only by the geometry pools.
   const street=(p,gap)=>q.streets.some(r=>{
      if(!r.revised)return false;
      const h=r.orientation,t=h?p.x:p.z,v=h?p.z:p.x,a=h?p.rx:p.rz,b=h?p.rz:p.rx;
      if(t+a<r.a||t-a>r.b||abs(v-r.cross)>b+18)return false;
      for(let j=-4;j<=4;j++)if(abs(v-r.cross-r.bend(t+a*j/4))<r.width*.5+b+gap)return true;
      return false
   });
   const conflict=(p,margin)=>q.civicSites.some(o=>abs(p.x-o.x)<29+p.rx+margin&&abs(p.z-o.z)<24+p.rz+margin)||
      q.eastCourt&&near(q.eastCourt,p.x,p.z,p.rx,p.rz,margin)||near(q.ravine,p.x,p.z,p.rx,p.rz,margin);
   const blocked=(p,margin=1.7)=>reserved(q,p.x,p.z,p.rx||8.7,p.rz||8.7,margin)||
     SlowStreets10.reserved(q,p.x,p.z,p.rx||8.7,p.rz||8.7,margin)||street(p,margin)||conflict(p,margin);
   for(const p of q.parks){p.rx=p.rz=8.7}
   for(const b of q.buildings)if(b.street.revised){
      const v=b.street,h=v.orientation,sign=h?b.c:b.s,t=h?b.x:b.z;
      b.dist=(v.cross+v.bend(t)-(h?b.z:b.x))*sign-v.width/2;
      const mid=(b.d+b.dist)/2,half=max(.1,b.dist-b.d)/2;
      b.aw={x:b.x+b.s*mid,z:b.z+b.c*mid,rx:h?3.27:half,rz:h?half:3.27}
   }
   m.removed=q.buildings.filter(b=>b.dist-b.d<2.7||blocked(b)||blocked(b.aw,.25));
   q.buildings=q.buildings.filter(b=>!m.removed.includes(b));
   q.hero=q.buildings.find(b=>b.peak)||q.buildings.reduce((b,a)=>!b||a.h>b.h?a:b,null);
   if(q.hero)q.hero.peak=true;
   q.parks=q.parks.filter(p=>!blocked(p,2.7));
   q.courts=q.courts.filter(c=>{c.list=c.list.filter(b=>q.buildings.includes(b));return c.list.length>1});
   q.groves=q.groves.filter(b=>!blocked(b,3));
   q.byShop=q.byShop.map(bs=>bs.filter(b=>q.buildings.includes(b)));
   const free=([u,v],r)=>!conflict({x:u,z:v,rx:r*.42,rz:r*.42},.28)&&!reserved(q,u,v,r,r,2)&&!SlowStreets10.reserved(q,u,v,r);
   q.trees=q.trees.filter(a=>free(a,3.5));q.lights=q.lights.filter(a=>free(a,1.22));
   m.removed=m.removed.length;
   return m
 }
 function plan(p){
   p.lots=[];
   for(const q of p.towns){
      reserve(q);
      for(const b of q.buildings){b.index=p.lots.length;p.lots.push(b)}
   }
   return p
 }
 return {plan,plans,reserved,rect}
})();
