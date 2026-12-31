// Walkable commercial streets. 1F is split at the original kerbs. 2F is
// the continuous piano nobile and 3F links the wings across the avenues.
// All cutouts, shop furniture, lifts and bridges are permanent, even while
// the detailed models are out of range of both cameras.
const GalleriaDesign10=(()=>{
 'use strict';
 const {abs,max,min,sin,cos,PI,hypot,ceil,floor,sqrt}=Math;
 const {hash}=R8;
 const head=8.2,pitch=6.4,len=15.6,deck=.46;
 const typography={L:'luxury',T:'tech',B:'culture',G:'food',F:'fashion',C:'cafe',E:'play',H:'home'};
 const label={L:'珠宝与香氛',T:'数码体验',B:'艺术书店',G:'餐厅',F:'设计师时装',C:'咖啡与茶',E:'游戏与放映',H:'生活家居'};
 const letter=i=>String.fromCharCode(65+i);
 const hexColour=n=>'#'+n.toString(16).padStart(6,'0');
 const levels=(o,k)=>o.G+(k?head+(k-1)*pitch:0);
 const cellKey=(x,z)=>floor(x/8)*4096+floor(z/8);
 const prompts=new Map(),belts=new Map();
 function frame(x,y,z,angle=0){
   const c=cos(angle),s=sin(angle);
   const at=(u,h,v)=>new V(x+c*u+s*v,y+h,z-s*u+c*v);
   const box=(u,v,w,d,lo,hi,kind='wall',a=0)=>block(x+c*u+s*v,z-s*u+c*v,w,d,(angle+a)/rad,y+lo,y+hi,kind);
   return {x,y,z,c,s,angle,at,box}
 }
 function index(map,r,a){
   const key=cellKey(r.x,r.z);if(!map.has(key))map.set(key,[]);
   map.get(key).push(a)
 }
 function event(m,p,range,title,fn){
   const a={x:p.x,y:p.y,z:p.z,label:title,fn,range,weight:.53};
   index(prompts,p,a);m.events.push(a);return a
 }
 function forPlayer(q){
   if(!q.mall)return null;
   const key=cellKey(P.x,P.z);
   let best=null,d=1e3;
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     const row=prompts.get(key+4096*i+j);if(!row)continue;
     for(const a of row){
       if(abs(P.y-a.y)>.92)continue;
       const t=(P.x-a.x)**2+(P.z-a.z)**2;
       if(t<d&&t<=a.range*a.range){best=a;d=t}
     }
   }
   return best
 }
 function belt(x,y,z){
   const row=belts.get(cellKey(x,z));if(!row)return null;
   for(const e of row){
     const u=e.c*(x-e.x)-e.s*(z-e.z),v=e.s*(x-e.x)+e.c*(z-e.z);
     const dir=u<0?1:-1;
     if(abs(u)>2.09||abs(u)<.11||dir*v< -len/2-.69||dir*v>len/2+1.04)continue;
     if(abs(y-e.y-e.rise*clamp(v/len+.5,0,1))>.32)continue;
     return dir>0?e.up:e.down
   }
   return null
 }
 function programme(m,o,k){
   const i=(o.index+o.town.index)%4,top=k===o.levels;
   const [a,b]=m.focus;
   if(!k)return [a+'CFH',b+'CGF','餐饮与临街店铺'];
   if(k===1)return [a+'LFF','LH'+b+'B',label[a]+' · 风尚首店'];
   if(top&&o.levels>2)return ['GCGG','GCEB','空中餐厅 · 剧场'];
   if(k===3)return ['HCFB','HTBE','家居 · 文创'];
   return [['ETCB','GBTG'],['BCGT','EGCH'],['HTCE','GBCG'],['GBCE','ETGB']][i].concat(label[b]+' · 天桥与游艺')
 }
 function placeShop(o,k,x,z,W,D,a,code,inner104){
   const m=o.town.mall,kind=typography[code],ord=m.counts[kind]||0;
   m.counts[kind]=ord+1;
   const f=frame(x,levels(o,k),z,a);
   const i=m.shops.length,id=m.id+'_'+i;
   const ctx={...f,kind,W,D,seed:o.town.index*15485863+o.index*1229+k*719+i*151+ord*3,
      id,town:o.town,wing:o.index,floor:k,ordinal:ord,
      action:(x,z,r,t,fn)=>event(m,f.at(x,0,z),r,t,fn)};
   if(inner104)ctx.inner104=inner104;
   const shop=GalleriaShops10.plan(ctx),pt=f.at(0,0,-D/2);
   const item={ctx,shop,o,k,x:pt.x,z:pt.z,rx:(abs(f.c)*W+abs(f.s)*D)/2,rz:(abs(f.c)*D+abs(f.s)*W)/2};
   o.shops.push(item);m.shops.push(item);
   return item
 }
 // All galleria voids are convex. Their inward edge normals are used
 // by hit() so a jet can actually fly down through a chandelier court.
 function aperture(x,z,rx,rz,shape='slot'){
   const path=[];
   if(shape==='slot')path.push([x-rx,z-rz],[x+rx,z-rz],[x+rx,z+rz],[x-rx,z+rz]);
   else{
     const n=shape==='diamond'?8:32;
     for(let i=0;i<n;i++){
       const a=(i+(shape==='diamond'?.5:0))*2*PI/n;
       const curve=p=>shape==='roundrect'?Math.sign(p)*abs(p)**.48:shape==='diamond'?p/.92387953:p;
       path.push([x+rx*curve(cos(a)),z+rz*curve(sin(a))])
     }
   }
   const edges=path.map(([x,z],i)=>{
      const [u,v]=path[(i+1)%path.length],d=hypot(x-u,z-v);
      return {x,z,nx:(z-v)/d,nz:(u-x)/d}
   });
   return {x,z,rx,rz,path,edges,shape}
 }
 function clipped(a,b,pad=0){
   return abs(a.x-b.x)<a.rx+b.rx+pad&&abs(a.z-b.z)<a.rz+b.rz+pad
 }
 function vertical(o,cell){
   const m=o.town.mall,turn=cell.rz<12.8?PI/2:0;
   const p=frame(cell.x,o.G,cell.z-(o.leaf&&cell.j===2?4.38:0),turn);
   const num=o.cores.length+1,base=p.at(-3.05,0,0);
   const c=cell.core={p,cell,o,num,x:p.x-o.x,z:p.z-o.z,rx:turn?11.8:8.1,rz:turn?8.1:11.8,belts:[],calls:[]};
   o.cores.push(c);m.cores.push(c);
   const slot=aperture(base.x-o.x,base.z-o.z,turn?len/2:2.35,turn?2.35:len/2);
   o.slots.push(slot);
   const lift=p.at(6.05,0,0),entrance=p.at(2.48,0,0),angle=turn-PI/2;
   const shaft=frame(lift.x,lift.y,lift.z,angle);
   shaft.box(0,0,4.65,3.96,0,head+o.H-.4,'lift');
   c.shaft=shaft;
   const opts={id:m.id+'_'+o.index+'_'+num,title:m.title+' · '+letter(o.index)+'馆 '+num+'号梯',
     x:entrance.x,z:entrance.z,yaw:PI-angle,pitch:-.074,depth:1.59,half:1.047,levels:o.ys,clearance:5.5};
   c.lift=opts;
   const list=k=>Trips.pick(opts.title,'现在位于 '+(k+1)+'F　·　'+o.programme[k][2],[
      ...o.ys.map((y,j)=>[(j+1)+'F　'+o.programme[j][2],j===k?'本层':j===2?'可经连桥前往其他馆':m.theme,
        ()=>Lift10.ride({...opts,to:j+1}),j===k]),
      ...(c.tunnel?[[ 'B1　'+c.tunnel.name,'从地下展廊步行过街',()=>GalleriaPassage10.ride(c,-1)]]:[]),
      ['查看楼层导览','展馆、店铺与连廊',()=>partial9.galleria.guide(m,o,k)]
   ]);
   for(let k=0;k<=o.levels;k++){
      const y=o.ys[k];
      c.calls.push(event(m,{x:entrance.x,y,z:entrance.z},2.27,'观景电梯 · '+letter(o.index)+'馆 '+num+'号梯　'+(k+1)+'F',()=>list(k)));
   }
   flights(o,c,base,turn,slot)
 }
 function flights(o,c,base,turn,slot){
   for(let k=c.court?1:0;k<o.levels;k++){
      const y=o.ys[k];
      const e=frame(base.x,y,base.z,turn),rise=o.ys[k+1]-y;
      e.rise=rise;e.floor=k;e.number=c.num;
      const transport=d=>({vx:e.s*d*1.32,vz:e.c*d*1.32});
      e.up=transport(1);e.down=transport(-1);
      c.belts.push(e);
      for(let i=floor((e.x-slot.rx-1.6)/8);i<=floor((e.x+slot.rx+1.6)/8);i++)
      for(let j=floor((e.z-slot.rz-1.6)/8);j<=floor((e.z+slot.rz+1.6)/8);j++)
        index(belts,{x:i*8,z:j*8},e);
      const pt=(x,z,h)=>[e.c*x+e.s*z,h,e.c*z-e.s*x];
      const run=Skins10.create(e.x,y,e.z,.32),l=len/2;
      run(pt(-2.35,-l,0),pt(-2.35,l,rise),pt(2.35,l,rise),pt(2.35,-l,0));
      // A sloping handrail cannot guard the horizontal opening beside
      // the lift lobby. Protect both edges and the closed top return.
      if(!c.court){
         e.lobbyRail=true;e.last=k===o.levels-1;
         for(const side of [-1,1])e.box(2.35*side,0,.148,len+.095,rise-.176,rise+1.171,'rail');
         if(e.last)e.box(0,-l,4.72,.136,rise-.164,rise+1.171,'rail')
      }
      for(const x of [-2.28,0,2.28]){
         for(let j=0;j<9;j++)e.box(x,((j+.5)/9-.5)*len,.122,len/9+.028,
           j/9*rise-.21,(j+1)/9*rise+1.08,'rail')
      }
   }
 }
 // A pair of escalators suspended inside the large void. Clip the actual
 // balustrade at the chord and extend a level landing up to the curved lip.
 function chord(o,h){
   h.rails=[];
   const {rx,rz,x,z}=h;
   const swap=rx>rz,A=max(rx,rz),B=min(rx,rz),turn=swap?PI/2:0;
   const offset=(o.index+o.town.index)%2?-1:1;
   const center=offset*(.55*B+2.52),width=2.37;
   const u=p=>swap?z-p[1]:p[0]-x,v=p=>swap?p[0]-x:p[1]-z;
   const crop=(p,q,L,U)=>{
      const t=u(p),d=u(q)-t;
      if(abs(d)<1e-8)return t>=L&&t<=U?[p,q]:null;
      let a=(L-t)/d,b=(U-t)/d;
      if(a>b)[a,b]=[b,a];
      a=max(0,a);b=min(1,b);if(b-a<1e-6)return null;
      const pt=k=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k];
      return [pt(a),pt(b)]
   };
   const full=h.path.map((p,i)=>[p,h.path[(i+1)%h.path.length]]);
   const opening=full.map(([p,q])=>crop(p,q,center-width,center+width)).filter(Boolean);
   const along=opening.flat().map(p=>abs(v(p)));
   if(o.flight||B<13||A<15||!along.length||min(...along)<len/2+1.6){
      h.rails=full;return
   }
   for(const [p,q] of full)for(const [l,r] of [[-1e5,center-width],[center+width,1e5]]){
      const cut=crop(p,q,l,r);if(cut)h.rails.push(cut)
   }
   const b=new V(o.x+x+(swap?0:center),o.ys[1],o.z+z-(swap?center:0));
   const flight=o.flight={court:true,belts:[],base:b,angle:turn,num:0,sides:[],h};
   const slot={rx:swap?len/2:width,rz:swap?width:len/2};
   flights(o,flight,b,turn,slot);
   for(let s of [-1,1]){
      const side=opening.find(a=>a.some(p=>abs(u(p)-center-s*width)<.001));
      const stop=abs(v(side.find(p=>abs(u(p)-center-s*width)<.001)));
      flight.sides.push({s,stop})
   }
   for(let j=2;j<=o.levels;j++){
      const p=frame(b.x,o.ys[j],b.z,turn);
      for(let d of [-1,1]){
         p.box(0,d*(len/2+max(...along))*.5,2*width,max(...along)-len/2,-.36,0,'slab');
         for(const {s,stop} of flight.sides)p.box(s*2.29,d*(len/2+stop)*.5,.149,stop-len/2+.07,-.24,1.144,'rail')
      }
      if(j===o.levels)p.box(0,-len/2,2*width,.15,-.22,1.161,'rail')
   }
   flight.edges=opening
 }
 function court(o){
   const {W,D,rx,rz,cores,town}=o,seed=town.index*43+o.index;
   // Find contiguous areas between the real circulation cores. Grow
   // different light wells towards the shops without narrowing the loop.
   const pattern=['oval','roundrect','diamond','oval','roundrect','oval','diamond'];
   const free=(a,gap)=>!cores.some(c=>clipped(a,c,gap))&&!o.holes.some(h=>clipped(a,h,gap+4.1));
   const custom=o.leaf?Qingchuan10.wells(o):null;
   const target=custom?custom.length:min(5,1+floor(W*D/5650));

   const boundX=rx-(W>68?17:W>45?10.2:6),boundZ=rz-(D>68?17:D>45?10.2:6);
   for(let i=0;i<target;i++){
     let win=custom?{x:custom[i][0],z:custom[i][1],rx:custom[i][2],rz:custom[i][3]}:null,score=0;
     for(let k=0;!custom&&k<250;k++){
       const a=hash(197*seed+42*i,k),b=hash(47*k,19*seed+i);
       const x=(2*a-1)*max(0,boundX-5),z=(2*b-1)*max(0,boundZ-5);
       const ratio=[1,.67,1.44,1.74,.81][(seed+k)%5];
       let u=min(boundX-abs(x),min(30,26*ratio)),v=min(boundZ-abs(z),min(27,27/ratio));
       if(min(u,v)<4.2)continue;
       for(let n=0;n<22&&min(u,v)>=4.2;n++){
         const p={x,z,rx:u,rz:v};
         if(free(p,3.6)){
           const value=u*v*(.71+.29*min(u/v,v/u))*(1.08-.21*hypot(x/W,z/D));
           if(value>score){score=value;win=p}break
         }
         if(n%3===0){u*=.867;v*=.867}
         else if(u>v*ratio)u*=.76;else v*=.76
       }
     }
     if(!win)break;
     const {x,z,rx:u,rz:v}=win;
     const a=aperture(x,z,u,v,custom?custom[i][4]:pattern[(seed+i*3)%pattern.length]);
     o.holes.push(a);chord(o,a);
     for(let j=2;j<o.ys.length;j++)for(const [[l,t],[r,b]] of a.rails){
       const y=o.ys[j];
       block(o.x+(l+r)/2,o.z+(t+b)/2,.109,hypot(l-r,t-b)+.026,Math.atan2(r-l,b-t)/rad,y-.16,y+1.23,'rail')
     }
   }
 }
 // Clockwise from the north-west corner. The main floor is a leaf, an
 // apsidal gallery, a broad bend or a near-square hall, as drawn for each
 // district. The next wing turns or mirrors it according to its frontage.
 // Doors, lift wells and the walking clearance take priority over the arc.
 const shouldersByTown={
    bay:[.086,.098,.393,.422],aero:[.44,.086,.43,.071],
    work:[.063,.043,.067,.08],river:[.376,.11,.317,.12],
    east:[.451,.252,.14,.353],south:[.063,.061,.242,.248],
    pier:[.45,.44,.088,.373],arts:[.061,.312,.086,.132],
    reef:[.458,.427,.296,.23],grove:[.133,.408,.419,.21],
    lake:[.466,.466,.466,.466],jade:[.42,.286,.085,.286],
    head:[.455,.425,.219,.171],north:[.134,.09,.129,.107],
    fruit:[.351,.348,.351,.348],woods:[.393,.232,.091,.419],
    riverbend:[.047,.047,.047,.047],falls:[.126,.112,.41,.434],
    garden:[.363,.208,.08,.249],resort:[.451,.148,.328,.393],
    sail:[.379,.059,.196,.399],quiet:[.057,.074,.086,.072],
    hearth:[.102,.102,.102,.102],seaside:[.107,.297,.226,.063],
    forest:[.421,.18,.42,.185],red:[.071,.084,.061,.361],
    lodge:[.127,.161,.095,.169]
 };
 function shoulders(o){
    const {rx,rz,W,D}=o;
    o.platePath=[];o.cornerR=[];
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
    for(const [i,[u,v]] of corners.entries()){
       const corner=(o.index%2?(5-i)%4:i);
       let r=min(W,D)*shouldersByTown[o.key][(corner+(D>W?1:0))%4];
       for(const d of o.doors){
          if(d.side===(u<0?'W':'E'))r=min(r,rz-v*d.offset-d.width/2-2.28);
          if(d.side===(v<0?'N':'S'))r=min(r,rx-u*d.offset-d.width/2-2.28)
       }
       const busy=[...o.holes,...o.cores];
       for(;r>3.5;r-=.42){
          if(busy.every(p=>hypot(max(0,u*p.x+p.rx-rx+r+1.62),max(0,v*p.z+p.rz-rz+r+1.62))<r-.316))break
       }
       r=max(3.5,r);o.cornerR.push(r);
       const cx=u*(rx-r),cz=v*(rz-r);
       let prev;
       for(let j=0;j<=10;j++){
          const a=PI+(i+j/10)*PI/2,x=cx+r*cos(a),z=cz+r*sin(a);
          o.platePath.push([x,z]);
          if(prev){
             const [u,v]=prev;
             block(o.x+(u+x)/2,o.z+(v+z)/2,.242,hypot(x-u,z-v)+.018,Math.atan2(x-u,z-v)/rad,
                o.ys[1]-.27,o.ys[1]+o.H,'glass')
          }
          prev=[x,z]
       }
    }
    o.inside=(x,z,pad=0)=>{
       const r=o.cornerR[z<0?x<0?0:1:x<0?3:2];
       const u=abs(x)-rx+r,v=abs(z)-rz+r;
       return u<=0||v<=0||u*u+v*v<=(r+pad)**2
    }
 }
 function floors(o){
   o.plates=[];
   for(let k=0;k<=o.levels;k++){
     const y=o.ys[1]+k*pitch;
     const cuts=[...(k===o.levels?[]:o.slots),...(k?o.holes:[])];
     const slab=block(o.x,o.z,o.W,o.D,0,y-deck,y,'slab');
     slab.apertures=cuts;
     slab.profile=o.leaf?o.frames[k].has:o.inside;
     const outline=o.leaf?o.frames[k].path:o.platePath;
     const shape=a=>a.map(([x,z])=>new T.Vector2(x,z));
     const paths=cuts.map(a=>a.path),points=outline.concat(...paths);
     const tris=T.ShapeUtils.triangulateShape(shape(outline),paths.map(shape));
     o.plates.push({k,y:k*pitch,cuts,points,tris});
     if(k===o.levels)continue;
     if(o.leaf){Qingchuan10.walls(o,k);continue}
     for(const side of ['W','N','E','S']){
       const h=side==='N'||side==='S',r=h?o.rx:o.rz;
       const edge=(side==='W'||side==='N'?-1:1)*(h?o.rz:o.rx);
       const span=(l,t,a,b)=>{
         if(t-l<.004)return;
         const x=h?(l+t)/2:edge,z=h?edge:(l+t)/2;
         block(o.x+x,o.z+z,h?t-l:.23,h?.23:t-l,0,y+a,y+b,'glass')
       };
       const [i,j]={W:[0,3],E:[1,2],N:[0,1],S:[3,2]}[side];
       let t=-r+o.cornerR[i];
       for(const d of o.doors.filter(a=>a.side===side&&a.floor===k).sort((a,b)=>a.offset-b.offset)){
         span(t,d.offset-d.width/2,0,pitch);
         span(d.offset-d.width/2,d.offset+d.width/2,4.90,pitch);
         t=d.offset+d.width/2
       }
       span(t,r-o.cornerR[j],0,pitch)
     }
   }
 }
 // Subdivide only usable frontage. The 3F bridges keep a full door-size
 // opening through both the wall and the entire depth of the tenant row.
 function line(l,r,exclude,draw){
   const fill=(a,b)=>{
     const width=b-a;
     if(width<12.8)return;
     const n=max(1,ceil(width/24));
     for(let i=0;i<n;i++)draw(a+width*(i+.5)/n,width/n-.125)
   };
   for(const [p,q] of exclude.sort((a,b)=>a[0]-b[0])){
     if(p>=r)break;
     if(q<=l)continue;
     fill(l,p);l=max(l,q)
   }
   fill(l,r)
 }
 function stores(o){
   const m=o.town.mall,{W,D,style,rx,rz}=o;
   const buffer=[...o.cores,...o.holes];
   for(let k=1;k<=o.levels;k++){
     const codes=o.programme[k];
     if(o.leaf){Qingchuan10.stores(o,k-1,placeShop);continue}
     // Wildly different frontage proportions. Compact wings use their
     // two ends. A deep department store can wrap all four gallery walks.
     for(let [j,side] of ['N','S','W','E'].entries()){
       const h=j<2,sign=j%2?1:-1,r=h?rx:rz,depth=h?rz:rx;
       if(depth<18.9)continue;
       const d=clamp(8.95+depth*.055+(j+k+o.index)%3,9.2,14.4);
       const face=sign*(depth-.48-d),end=r-(h?1.01:rz>=18.9?19.4:1.3);
       const exclude=[];
       for(const p of buffer){
         const u=h?p.x:p.z,v=h?p.z:p.x,a=h?p.rx:p.rz,b=h?p.rz:p.rx;
         if(sign*(v-face)+b< -3.62)continue;
         exclude.push([u-a-3.46,u+a+3.46])
       }
       for(const p of o.doors)if(p.side===side&&p.floor===k-1)exclude.push([p.offset-p.width*.5-1.26,p.offset+p.width*.5+1.26]);
       const row=codes[j%2];
       let n=j+o.index+k+o.town.index;
       const [start,stop]={W:[0,3],E:[1,2],N:[0,1],S:[3,2]}[side];
       const setback=j=>{const a=o.cornerR[j];return a-sqrt(.55*a)+.37};
       line(max(-end,-r+setback(start)),min(end,r-setback(stop)),exclude,(u,w)=>{
         const a=h?(sign>0?PI:0):sign>0?-PI/2:PI/2;
         placeShop(o,k,o.x+(h?u:face),o.z+(h?face:u),w,d,a,row[n++%row.length])
       })
     }
   }
   for(const c of o.units){
     // Two shopfronts look into a street-height covered court. Its centre
     // never has a road through it, even below a continuous upper level.
     if(c.garden){c.stores=[];continue}
     const h=c.rz>c.rx&&!c.core||!!c.core?.p.s;
     const r=h?c.rx:c.rz,span=h?c.rz:c.rx;
     const d=clamp(span-(c.core?10.95:5.45),9.21,13.9);
     c.h=h;c.depth=d;c.stores=[];
     if(span-d< (c.core?10:4.9))continue;
     for(const sign of [-1,1]){
       const u=sign*(span-d-.895);
       const a=h?(sign>0?PI:0):sign>0?-PI/2:PI/2;
       const row=o.programme[0][sign>0?0:1];
       let i=o.index+o.town.index+(sign>0?3:0)+m.shops.length;
       line(-r+1.28,r-1.28,[],(v,w)=>{
         c.stores.push(placeShop(o,0,c.x+(h?v:u),c.z+(h?u:v),w,d,a,row[i++%row.length]))
       })
     }
   }
 }
 function bridge(m,b){
   const y=m.G+head+pitch;
   b.y=y;
   if(b.fromWing.leaf)return Qingchuan10.bridge(b);
   block(b.x,b.z,b.rx*2,b.rz*2,0,y-.55,y,'slab');
   block(b.x,b.z,b.rx*2,b.rz*2,0,y+4.74,y+4.97,'slab');
   for(const i of [-1,1])block(b.x+(b.h?0:i*(b.rx-.14)),b.z+(b.h?i*(b.rz-.14):0),b.h?2*b.rx:.24,b.h?.24:2*b.rz,0,y,y+4.77,'glass')
 }
 function prepare(m){
   const q=m.q;
   Object.assign(m,{events:[],shops:[],counts:{},cores:[],G:q.G+.072});
   for(const o of m.wings){
     o.cores=[];o.slots=[];o.shops=[];o.G=m.G;
     o.ys=Array.from({length:o.levels+1},(_,k)=>levels(o,k));
     o.programme=o.ys.map((y,k)=>programme(m,o,k));
     const units=o.units.slice().sort((a,b)=>hypot(a.x-q.x,a.z-q.z)-hypot(b.x-q.x,b.z-q.z));
     for(const c of units)block(c.x,c.z,2*c.rx,2*c.rz,0,o.G-.51,o.G,'slab');
     if(q.key==='step'){
       Qingchuan10.init(o);
       Qingchuan10.cores(o,vertical)
     }else{
     vertical(o,units[0]);
     if(units.length>=3)vertical(o,units.at(-1));
     if(units.length>=7)vertical(o,units[floor(units.length*.5)]);
     }
     court(o);if(!o.leaf)shoulders(o);floors(o);stores(o);
   }
   for(const b of m.links)bridge(m,b);
   const a=m.gate;
   m.entry=new V(a.x,m.G,a.t+2.18);
   m.name=q.name+' · '+m.title+'购物中心';
   Trips.point(m.id,m.name,m.entry.x,m.entry.y,m.entry.z,PI,.018,m.theme+'，'+m.cells.length+' 格。首层逛街，乘扶梯看中庭，三楼经天桥串馆。',3.34);
   Trips.shortcuts[m.id]=()=>partial9.galleria.guide(m)
 }
 return {prepare,placeShop,head,pitch,len,deck,frame,letter,levels,event,clipped,hexColour,forPlayer,belt}
})();
