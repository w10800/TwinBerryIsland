// Outer districts. Metres, x east, z south. No renderer, random stream or
// mutable world state required by the survey. Call after allocating lots.
function TownWays10(plan,groundY,coast){
 'use strict';
 const {abs,min,max,sqrt,sin,cos,hypot,atan2,floor,ceil,PI}=Math,tau=2*PI;
 const clamp=t=>min(1,max(0,t));
 // 31 two-ended arterial alignments and the four coastal feeders.
 // These through streets keep their surveyed ends exactly, including the
 // apron where the coach line changes to the regional elevation profile.
 const through={step:'WENS',bay:'WEN',aero:'WE',work:'WES',river:'EN',east:'WN',
    south:'WENS',pier:'WE',arts:'WE',reef:'WN',grove:'WENS',lake:'WS',jade:'NS',
    head:'NS',north:'WE',fruit:'NS',woods:'WENS',riverbend:'ENS',falls:'ES',
    garden:'WNS',resort:'S',sail:'WE',quiet:'WE',hearth:'WENS',seaside:'NS',
    forest:'S',red:'W',lodge:'S'};
 const bins=new Map(),key=(i,j)=>i*1024+j;
 function index(a,b,pad){
   const u=b.x-a.x,v=b.z-a.z,e={x:a.x,z:a.z,u,v,pad,k:1/max(.000001,u*u+v*v)};
   const n=pad+12;
   for(let i=floor((min(a.x,b.x)-n)/48);i<=floor((max(a.x,b.x)+n)/48);i++)
   for(let j=floor((min(a.z,b.z)-n)/48);j<=floor((max(a.z,b.z)+n)/48);j++){
     const k=key(i,j);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(e)
   }
 }
 function reserved(x,z,r=0){
   const k=floor(x/48),j=floor(z/48),span=max(0,ceil((r-12)/48));
   for(let i=k-span;i<=k+span;i++)for(let h=j-span;h<=j+span;h++){
     const group=bins.get(key(i,h));if(!group)continue;
     for(const e of group){
       const dx=x-e.x,dz=z-e.z,t=clamp((dx*e.u+dz*e.v)*e.k);
       if((dx-t*e.u)**2+(dz-t*e.v)**2<=(r+e.pad)**2)return true
     }
   }
   return false
 }
 // Retain the two landings and the bench location of each woodland walk.
 const forests={
   work:[5130,-765,5120,-811,-37,8.04347826],
   east:[7324.894733,-900.0686249,7331.0030115,-854.6760631,41.0355148,-5.4814709],
   south:[2298.8079064,1071.6367181,2254.8341596,1061.2190227,-9.985379,43.6730146],
   arts:[4941.5604706,859.0471618,4918.0968014,896.3074342,31.9395516,20.587983],
   reef:[5923.0036047,970.4216009,5928.9769784,1015.2457018,41.0427378,-5.427124],
   grove:[1739.6666661,-1964.7608794,1719.7207387,-1922.9060374,40.4600784,19.2359573],
   lake:[2852.6932614,-1863.4835101,2813.8328796,-1891.6608961,-28.3333318,38.9931059],
   jade:[6048.8768576,-2695.4076226,6019.6696361,-2661.4411899,28.4322126,25.2112929],
   head:[6435.3,-4360.6440229,6440.6427785,-4315.4348228,38.0519,-9.0339937],
   north:[3733.4286304,-5383.9679505,3758.4856682,-5421.8295345,-37.3807663,-24.6924747],
   fruit:[1788.2211298,-3926.0611788,1796.4112401,-3881.1084645,47.4192438,-8.6403311],
   woods:[-829.2002073,-2018.4648301,-856.7527262,-1980.9655846,30.6371587,22.4803137],
   riverbend:[-2260.5558575,-2031.16147,-2225.3808251,-2053.6728914,-22.2660124,-34.9025027],
   garden:[-2684.1191319,535.7940123,-2641.1171186,521.0900688,-15.5662254,-45.6172404],
   resort:[-1667.2332881,1467.1689405,-1672.7051381,1512.5110679,37.7302882,4.5194414],
   quiet:[-3396.2732764,-2741.5744983,-3420.3342264,-2702.0964156,38.2584105,23.3095266],
   hearth:[-5841.2616264,-3500.4765537,-5805.4565189,-3527.1370275,-29.5686341,-38.0648903],
   seaside:[-6408.5489218,-1329.6223897,-6443.6712163,-1358.6541529,-24.0743066,29.4011524],
   forest:[-1473.941503,-4399.5271176,-1464.9688139,-4353.5763549,40.626364,-7.9660873],
   red:[-4959.1315117,-4802.2834995,-4998.4887368,-4821.0316554,-19.1885875,40.4825655],
   lodge:[-6991.5616119,-4318.7334367,-6948.5831232,-4316.508603,5.7011506,-47.8616431]
 };
 // Cross-street bridges are local shortcuts, each joining just two
 // neighbours. Never continue a connector around the next city block.
 const bypass={step:'N',aero:'E',river:'N',grove:'E',hearth:'W',pier:'W',arts:'E'};
 const local={work:'W',east:'S',resort:'N',garden:'W',north:'N',forest:'W',jade:'W',lodge:'S',red:'E',lake:'W',reef:'E'};
 const along=(r,x,z)=>r.orientation?x:z;
 const xy=(r,d,v=0)=>r.orientation?{x:d,z:r.cross+v}:{x:r.cross+v,z:d};
 const between=(r,t)=>r.orientation!==t.orientation&&r.cross>t.a&&r.cross<t.b&&t.cross>r.a&&t.cross<r.b;
 const far=(r,side)=>side>0?'b':'a';
 function district(q){
   // The original lot survey has already placed its building candidates.
   // Replace the provisional width before forming any public street ends.
   for(const r of q.streets)if(!r.j){
     Object.assign(r,{width:48,lanes:12,laneWidth:3.25,median:2});
   }
   const ends=[],links=[],walks=[],bridges=[],junctions=[],beds=[],stops=[];
   const data=q.ways10={rows:[],length:0,ends,links,walks,bridges,junctions,beds,stops,piers:[],width:12.9,lane:3.65};
   const ground=(x,z)=>groundY(x,z)-q.y;
   const plots=[...q.buildings,...(q.mall?.cells||[]),...q.parks,...(q.ravine?[q.ravine]:[])],plants=[...q.trees,...q.lights];
   const flat=(x,z)=>{const h=ground(x,z);return h<.068&&h>-.21&&coast(x,z)<-14};
   const gap=(x,z,b)=>hypot(max(0,abs(x-b.x)-(b.rx||(b.at?b.c?13.45:10.84:8.72))),max(0,abs(z-b.z)-(b.rz||(b.at?b.c?10.84:13.45:8.72))));
   const open=(x,z,pad)=>plots.every(b=>gap(x,z,b)>pad)&&plants.every(a=>(x-a[0])**2+(z-a[1])**2>(pad+.9)**2);
   const distance=(r,x,z)=>hypot(max(0,r.a-along(r,x,z),along(r,x,z)-r.b),max(0,abs(along(r,z,x)-r.cross)-r.width*.5));
   function clearRun(e,target){
      const {r,origin,side}=e;
      const run=side*(target-origin);
      if(run<.01)return true;
      const count=ceil(run/1.33);
      for(let i=0;i<=count;i++){
         const d=origin+(target-origin)*i/count;
         for(let k=-2;k<=2;k++){
            const {x,z}=xy(r,d,k*r.width*.25);
            if(!flat(x,z)||plots.some(b=>gap(x,z,b)<.94))return false
         }
      }
      return true
   }
   function set(e,d,kind){
     e.r[e.prop]=d;e.kind=kind;Object.assign(e,xy(e.r,d));
     e.y=q.G
   }
   function lastCross(e){
     const {r,side}=e;
     const t=q.streets.filter(t=>between(r,t)).sort((u,v)=>side*(v.cross-u.cross))[0];
     e.cross=t;e.edge=t.cross+side*t.width*.5;
     return side*(e.origin-e.edge)
   }
   // Retain the first survey for vehicle turns, even on a repeated call.
   for(let r of q.streets){
     r.wayBase10??={a:r.a,b:r.b};Object.assign(r,r.wayBase10)
   }
   for(let r of q.streets)for(let side of [-1,1]){
     const h=r.orientation,prop=far(r,side),origin=r[prop];
     const port=h?(side<0?'W':'E'):(side<0?'N':'S');
     const lake=q.key==='lake'&&!h&&abs(r.cross-3436)<.01&&side<0;
     const throughRoad=!r.j&&(through[q.key]||'').includes(port);
     const e={r,side,prop,origin,port,lake,locked:lake||throughRoad,serial:ends.length};
     // A second pedestrian street now leads to the estuary beyond this
     // former dead end. Keep the drop-off and its 3.72 m raised apron
     // even when every old shop is replaced by the new shopping wings.
     const estuary=q.key==='work'&&!r.j&&port==='N';
     // The uphill switchback at Mirror Spring follows a fixed cutting.
     // Keep the west abutment even if no shop approaches it any more.
     const west=q.key==='jade'&&!r.j&&port==='W';
     if(west)e.locked=true;
     set(e,west?5539.640159390913:origin,lake?'lake':throughRoad||west?'through':estuary?'drop':'');lastCross(e);
     // Keep both southern drop-off arms of the paired resort circles.
     // The new pedestrian frontage still needs access from the roundabout
     // after the last of the old stand-alone shops has been removed.
     if(q.key==='resort'&&!h&&abs(r.j)===1&&port==='S'){
        set(e,min(origin,e.edge+22.6),'drop')
     }
     ends.push(e)
   }
   const woodland=forests[q.key];
   let entry;
   if(woodland){
     const [ax,az,bx,bz]=woodland;
     const score=e=>hypot(e.x-(ax+bx)*.5,e.z-(az+bz)*.5);
     entry=ends.filter(e=>!e.locked&&e.side*(e.origin-e.edge)>14).sort((a,b)=>score(a)-score(b))[0];
     if(entry)entry.kind='trail'
   }
   // Keep the full urban avenue up to the district boundary. The north
   // walking path in Sail still has its original platform in the meadow.
   for(const e of ends)if(!e.r.j&&!e.kind){
      if(q.key==='sail'&&e.port==='N')set(e,417.42,'garden');
      else if(q.key==='aero'&&e.port==='S')set(e,e.edge,'return');
      else set(e,e.origin,'drop')
   }
   // Find a real crossing by extending the nearer of two ends. An old
   // crossing is never removed, even when a straight approach is shortened.
   const candidates=[];
   for(let e of ends)if(!e.kind&&e.r.j)for(let t of q.streets){
      const {side,r,origin}=e;
      if(r.orientation===t.orientation||!t.j||between(r,t))continue;
      const delta=side*(t.cross-origin);
      if(delta<-.01||delta>54)continue;
      const f=ends.find(a=>a.r===t&&a.side===Math.sign(r.cross-along(r,q.z,q.x)));
      if(!f||f.kind)continue;
      const u=t.cross+side*t.width*.5;
      const v=f.origin+f.side*max(0,f.side*(r.cross-f.origin)+r.width*.5);
      const cost=abs(u-origin)+abs(v-f.origin);
      if(cost>88)continue;
      candidates.push({e,f,u,v,cost})
   }
   candidates.sort((a,b)=>a.cost-b.cost||((a.e.serial+q.index*7)%ends.length)-((b.e.serial+q.index*7)%ends.length));
   const wanted=1+(q.index%3===0?1:0);
   let added=0;
   for(let {e,f,u,v} of candidates){
      if(added===wanted)break;
      if(e.kind||f.kind||!clearRun(e,u)||!clearRun(f,v))continue;
      if((f.origin-v)*f.side<-.001)set(f,v,'join');
      set(e,u,'join');added++
   }
   // One open, straight cut across a busy radial road, or a short
   // skew link within one quarter. The two endpoints have no successor.
   function connect(port,grade){
      const find=j=>ends.find(e=>!e.kind&&e.port===port&&e.r.j===j&&lastCross(e)>16);
      const pairs=grade?[[-1,1]]:(q.index%2?[[-2,-1],[1,2]]:[[1,2],[-2,-1]]);
      for(let [l,r] of pairs){
         const a=find(l),b=find(r);if(!a||!b)continue;
         const h=a.r.orientation,k=a.side;
         for(const [d1,d2] of [[13,22],[22,13],[14,14],[10,9],[9,17],[17,10],[8,8]]){
           let u=a.origin+k*d1,v=b.origin+k*d2;
           if(!clearRun(a,u)||!clearRun(b,v))continue;
           const A=xy(a.r,u),B=xy(b.r,v);
           const dx=B.x-A.x,dz=B.z-A.z,L=hypot(dx,dz),nx=dz/L,nz=-dx/L;
           if(abs(u-v)/L>.566)continue;
           const row=[],num=2*ceil(L/6.24),width=12.9;
           let ok=true;
           for(let i=0;i<=num&&ok;i++){
              const s=i*L/num,x=A.x+dx*i/num,z=A.z+dz*i/num;
              const t=clamp((min(s,L-s)-9)/(L*.5-34)),ease=.13;
              const y=grade?7.31*(t<ease?t*t/(2*ease):t>1-ease?1-ease-(1-t)**2/(2*ease):t-.5*ease)/(1-ease):0;
              if(!open(x,z,7.67)||!flat(x+nx*6.68,z+nz*6.68)||!flat(x-nx*6.68,z-nz*6.68)||!flat(x,z))ok=false;
              for(let road of q.streets){
                if(road===a.r||road===b.r||grade&&!road.j&&road.orientation===h)continue;
                if(distance(road,x,z)<7.72)ok=false
              }
              row.push({x,z,y:q.G+.075+y,h:y,nx,nz,s,low:ground(x,z)})
           }
           if(!ok)continue;
           const type=grade?'overpass':'cut';
           set(a,u,type);set(b,v,type);
           const way={a,b,row,width,length:L,grade,points:row.map(p=>[p.x,p.z,p.y])};
           links.push(way);
           if(grade)bridges.push(way);
           index(A,B,7.11);return true
         }
      }
      return false
   }
   if(bypass[q.key])connect(bypass[q.key],true);
   else if(local[q.key])connect(local[q.key],false);
   for(let e of ends){
      const {r,origin,side}=e,delta=lastCross(e),h=r.orientation;
      if(e.kind&&e.kind!=='trail')continue;
      let front=0,park=0;
      for(let b of q.buildings){
         const a=along(r,b.x,b.z),k=along(r,b.z,b.x);
         if(b.street===r||(!b.street&&abs(k-r.cross)<35&&!!b.c===h)){
            front=max(front,side*(a-e.edge)+6.46)
         }
      }
      for(let b of q.parks){
         const d=side*(along(r,b.x,b.z)-e.edge);
         if(abs(along(r,b.z,b.x)-r.cross)<35&&d>0&&d<delta+8.5)park=max(park,d)
      }
      const activeCurve=r.curves?.some(c=>side*((side>0?c.b:c.a)-e.edge)>0);
      // Keep doors, courtyards, plateaus, existing approach bends and
      // public park frontages on the drivable side of a terminal.
      e.front=front;e.park=park;
      if(!e.kind&&(!front&&!park&&!activeCurve||delta<=.71)&&clearRun(e,e.edge)){
         set(e,e.edge,'return');continue
      }
      if(e.kind==='trail')continue;
      const seed=(q.index*71+e.serial*19)%13;
      let keep=delta;
      if(!activeCurve&&delta>22){
         const used=max(16.1,front+3.4,park+5.21);
         keep=min(delta,used+seed*.89)
      }
      set(e,e.edge+side*keep,park&&!front?'garden':!r.j||seed<5?'drop':'parking')
   }
   // Complete free perimeter corners after reserving the overpasses,
   // walks, lay-bys, addresses and gardens. Require the entire new run
   // to be over dry, open ground, including the two old cut-back lengths.
   // wayBase10 remains the authority for traffic, so a pedestrian link
   // never introduces a new timed route or moves a parked vehicle.
   function perimeter(a,b){
      const free=e=>e.kind==='return'&&e.r.j&&!e.locked;
      if(!free(a)||!free(b)||!a.r.orientation||b.r.orientation)return;
      const u=b.r.cross+a.side*b.r.width*.5,v=a.r.cross+b.side*a.r.width*.5;
      const da=(u-a.x)*a.side,db=(v-b.z)*b.side;
      if(da<=0||db<=0||da>q.sx+.01||db>q.sz+.01)return;
      const room=(e,end)=>{
         const r=e.r,start=r[e.prop],N=ceil(abs(end-start)/1.61);
         for(let i=1;i<=N;i++){
            const d=start+(end-start)*i/N,p=xy(r,d);
            for(let k of [-.5,-.24,0,.24,.5]){
               const {x,z}=xy(r,d,r.width*k);
               if(!flat(x,z)||plots.some(t=>gap(x,z,t)<.98))return false
            }
            if(links.some(l=>l.row.some(t=>hypot(p.x-t.x,p.z-t.z)<15.5)))return false;
            if(woodland&&hypot(p.x-woodland[0],p.z-woodland[1])<64)return false
         }
         return true
      };
      if(!room(a,u)||!room(b,v))return;
      set(a,u,'join');set(b,v,'join');
      a.perimeter40=b.perimeter40=true
   }
   for(let a of ends)if(a.r.orientation&&a.kind==='return')for(let b of ends)perimeter(a,b);
   for(let e of ends){
     const {r,side,origin,prop}=e,h=r.orientation,point=xy(r,origin);
     lastCross(e);
     if(side*(r[prop]-origin)<-.01){
        // Kerb trees and streetlights keep their original survey points
        // and metal grates when unused asphalt is returned to planting.
        for(let [x,z] of plants){
           const t=along(r,x,z),l=along(r,z,x);
           if(side*(t-r[prop])>-.88&&side*(origin-t)>0&&abs(l-r.cross)<r.width*.5+1.2){
             beds.push({x,z});index({x,z},{x,z},1.04)
           }
        }
     }
     if(side*(r[prop]-origin)>.01)index(point,e,r.width*.5+.22);
     if(e.kind==='return'||e.kind==='join')junctions.push(e);
     else if(!e.locked&&e.kind!=='cut'&&e.kind!=='overpass'){
        stops.push(e);
        index(e,xy(r,r[prop]+side*(e.kind==='parking'?6.5:3.72)),r.width*.5)
     }
   }
   if(woodland&&entry){
      const [x0,z0,x1,z1,X,Z]=woodland;
      const start=xy(entry.r,entry.origin+entry.side*1.45);
      // The outer walk still reaches the surveyed bench and its two end
      // landings. Set-backs between those points follow the grove type.
      const n=q.index,k=(n*5+2)%7,dirX=X/hypot(X,Z),dirZ=Z/hypot(X,Z);
      const axis=hypot(x1-x0,z1-z0),sx=(x1-x0)/axis,sz=(z1-z0)/axis;
      const cross=(x,z)=>({x:x*sx+z*dirX,z:x*sz+z*dirZ});
      const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
      const radius=[-.13,.18,-.21,.095,.26,-.14,.053][k];
      const wave=[.18,.09,.22,.143,.062,.157,.094][k];
      const angle=[-.72,.64,1.33,1.8,-1.32,.2,.99][k];
      function arc(t){
         const a=PI*t,s=sin(a),c=cos(a),lobe=sin(2*a);
         const d=sin(4*a+angle)-sin(angle);
         const offset=cross(axis*radius*c*s*s,hypot(X,Z)*(.72*lobe+.41*d)*wave*s*s);
         return {x:x0+(x1-x0)*(.5-.5*c)+X*s+offset.x,z:z0+(z1-z0)*(.5-.5*c)+Z*s+offset.z}
      }
      // A height sample is shared by the contact skin, deck and trim.
      // Both branches start flush with the street and match the tangent
      // and top of the garden walk right through the timber joints.
      function trace(pts,spur){
         const walk=[],points=[];
         for(let i=0;i<pts.length;i++){
            const p=pts[i],a=pts[max(0,i-1)],b=pts[min(pts.length-1,i+1)];
            const dx=b.x-a.x,dz=b.z-a.z,L=hypot(dx,dz);
            let nx=dz/L,nz=-dx/L;
            if(spur&&i===pts.length-1){
               const sign=p.nx*nx+p.nz*nz<0?-1:1;nx=p.nx*sign;nz=p.nz*sign
            }
            const w=spur?1.235:1.36+1.541*max(0,1-abs(i-30)*.132)**2;
            const {x,z}=p;
            const hi=max(groundY(x,z),groundY(x+nx*w,z+nz*w),groundY(x-nx*w,z-nz*w));
            const h=hi+.163,from=spur?q.G+.083:q.G+.137,to=q.G+.137;
            const y=h+(from-h)*(1-smooth(i/4))+(to-h)*(1-smooth((pts.length-1-i)/4));
            points.push([x,z,y]);walk.push({x,z,y,nx,nz,w});
            if(i)index(walk[i-1],walk[i],spur?2.044:3.23)
         }
         walks.push({walk,points,width:spur?2.47:2.72,spur});return walk
      }
      const walk=trace(Array.from({length:61},(_,i)=>arc(i/60)),false);
      // Clear a compact fan in front of the seat for the flowering edge and
      // its three perches. Its outer half remains wooded on both sides.
      const bench=walk[30],pole=(u,v)=>({x:bench.x+u*bench.nz-v*bench.nx,z:bench.z-u*bench.nx-v*bench.nz});
      index(pole(-3.79,7.88),pole(3.79,7.88),3.352);
      index(pole(0,1.34),pole(0,7.88),3.04);
      data.trail={bench,start,pattern:k};
      for(let index=0;index<2;index++){
         const dest=walk[index?60:0],dx=dest.x-start.x,dz=dest.z-start.z,L=hypot(dx,dz),ux=dx/L,uz=dz/L;
         const sign=index?1:-1,m=Math.max(24,ceil(L/1.18));
         const d=(.086+.121*(1+cos(2.36*n+index))*.5)*min(L,56);
         const dx0=entry.r.orientation?entry.side:0,dz0=entry.r.orientation?0:entry.side;
         const move=(1-(dx0*ux+dz0*uz))*.46+.05;
         let path,score=Infinity;
         // The bend alternatives are tested against the actual parcels. A tight
         // frontage can pull one approach in while the other stays broad.
         for(const scale of [1,.633,.33,0,-.46]){
            let ax=start.x+L*.346*(ux*move+dx0*(1-move))+sx*d*sign*scale,
                  az=start.z+L*.346*(uz*move+dz0*(1-move))+sz*d*sign*scale;
            // Even when the far landing folds back behind the roadhead,
            // leave the kerb before bending around the street sign.
            const shoulder=max(0,min(5.378,.138*L)-(ax-start.x)*dx0-(az-start.z)*dz0);
            ax+=dx0*shoulder;az+=dz0*shoulder;
            const length=min(L*(.34+.053*cos(n)),17.37);
            const bx=dest.x-dirX*length,bz=dest.z-dirZ*length;
            let penalty=scale===1?0:1.41*abs(scale-1);
            const samples=[start];
            for(let j=1;j<m;j++){
               const a=j/m,b=1-a,v=a*a*(1-a)*(1-a)*16;
               const offset=(.07*sign+.061*sin(n*2.1+j*.006+3.72*a))*scale*min(L,63)*v;
               const x=b*b*b*start.x+3*b*b*a*ax+3*b*a*a*bx+a*a*a*dest.x+sx*offset;
               const z=b*b*b*start.z+3*b*b*a*az+3*b*a*a*bz+a*a*a*dest.z+sz*offset;
               if(!open(x,z,1.68))penalty+=8;
               if(coast(x,z)>-10)penalty+=12;
               if(!flat(x,z))penalty+=.19;
               const last=samples[j-1];
               if(hypot(last.x-x,last.z-z)<.46)penalty+=.82;
               samples.push({x,z});
            }
            if(penalty<score){score=penalty;path=[...samples,dest]}
         }
         // These three promenades extend to the head of their old
         // woodland approaches. Keep the bench and gate, but tangent
         // the timber paths to the outside of the new shop walls.
         const bypass=({
           head:[[[6421,-4303],[6433.5,-4313],[6433.7,-4330],[6434,-4344],[6430.9,-4359.4]],null],
           woods:[null,[[-833.3,-2056],[-847,-2035],[-847.22,-2005],[-842.62,-1981.51],[-859.93,-1984.83]]],
           resort:[null,[[-1689.9,1460.4],[-1674.15,1469.1],[-1673.9,1489.5],[-1673.62,1503.9],[-1676.13,1512.14]]]
         })[q.key]?.[index];
         if(bypass){
            const ctrl=[start,...bypass.map(([x,z])=>({x,z})),dest];
            path=[];
            for(let j=0;j<=m;j++){
               const t=j/m*2,n=t>=1?3:0,f=t>=1?t-1:t,r=1-f;
               const u=k=>ctrl[n][k]*r**3+3*ctrl[n+1][k]*f*r*r+
                 3*ctrl[n+2][k]*r*f*f+ctrl[n+3][k]*f**3;
               path.push({x:u('x'),z:u('z')})
            }
         }
         trace(path,true)
      }
   }
 }
 const inland=plan.towns.filter(q=>!q.marine);
 for(const q of inland){q.lastPlant40=q===inland.at(-1);district(q)}
 TownWays10.reserved=reserved;
 // Include approved mountable aprons in the same tyre / planting survey
 // as the timber paths. The actual contact skin remains authoritative.
 TownWays10.apron40=(p,radius)=>index(p,p,radius+.18);
 return plan
}
TownWays10.reserved=()=>false;
TownWays10.build=function(q,kit,past){
 const data=q.ways10;
 if(!data)return;
 const {abs,min,max,hypot,sqrt,PI,atan2,sin,cos}=Math;
 const {links,ends,bridges,lane}=data,half=data.width/2;
 const asphalt=0x536064,concrete=0xc9c6b8,paint=0xeee9d8,gold=0xeac16b;
 const dark=0x364c55,light=0xfce2ab;
 const trim=[0x296565,0x446375,0x3b777b,0x377164,0xa8593a,0x535c87,0xb2673b,0x476755,0x906548][q.style]||dark;
 const solid=typeof block==='function'?block:()=>{};
 const sheet=depth=>typeof Skins10==='undefined'?()=>{}:Skins10.create(0,0,0,depth);

 const at=(p,w,h=0)=>[p.x+w*p.nx,p.y+h,p.z+w*p.nz];
 const wall=(a,b,w,lo,hi,kind)=>solid((a[0]+b[0])/2,(a[2]+b[2])/2,w,hypot(b[0]-a[0],b[2]-a[2])+.012,atan2(b[0]-a[0],b[2]-a[2])*180/PI,lo,hi,kind);
 const face=(a,b,c,d,col,k=-1,glow=0)=>kit.face(a,b,c,d,col,k,1,1,glow);
 function ribbon(p,t,l,r,h,c,k=-1,glow=0){
    face(at(p,l,h),at(t,l,h),at(t,r,h),at(p,r,h),c,k,glow)
 }
 function box(x,y,z,w,h,d,color,kind){
   kit.box(x,y,z,w,h,d,color);
   if(kind)solid(x,z,w,d,0,y,y+h,kind)
 }
 // Coordinate u follows a street outwards; v points towards the driver's
 // right. All furnishings remain outside the original travelling lanes.
 function terminal(e){
    const {r,x,z,side}=e,h=r.orientation;
    const w=r.width*.5,lane=w-(r.j?2.9:3.5),code=q.index*11+e.serial;
    const X=(u,v)=>x+side*(h?u:-v),Z=(u,v)=>z+side*(h?v:u);
    const point=(u,v,y)=>[X(u,v),(r.graded&&u<0?r.grade(r[e.prop]+u*side):q.G)+y,Z(u,v)];
    const rect=(u,v,a,b,y,tone,k=-2,lit=0)=>{
       if(!r.graded||!r.grade||u-a*.5>=0){
          kit.horizontal(X(u,v),q.G+y,Z(u,v),h?a:b,h?b:a,tone,k,lit);
          return
       }
       // The platform itself is level. The crossing and approach paint
       // can straddle the last knot of an eased city grade.
       const line=(t,w)=>[X(t,w),r.grade(r[e.prop]+side*min(0,t))+y,Z(t,w)];
       const n=Math.ceil(a/1.33);
       for(let i=0;i<n;i++){
          const lo=u+a*(i/n-.5),hi=lo+a/n;
          face(line(lo,v+b*.5),line(hi,v+b*.5),line(hi,v-b*.5),line(lo,v-b*.5),tone,k,lit)
       }
    };
    const unit=(u,v,a,b,y,d,tone,kind)=>box(X(u,v),q.G+y,Z(u,v),h?a:b,d,h?b:a,tone,kind);
    const sideWalk=r.j?2.9:3.5;
    const oldLength=side*(r[e.prop]-e.edge);
    // Stations are measured outward from the surveyed end. A semicircle
    // in this frame is the actual flight of the returning lane, on every
    // compass bearing. Keep all island noses mountable for scooters.
    function paving(out,A,B,C,D,tint,style=-1,lit=0){
       const area=(B[0]-A[0])*(C[2]-A[2])-(B[2]-A[2])*(C[0]-A[0]);
       if(abs(area)<1e-8)return;
       if(area>0)out.face(C,B,A,D,tint,style,1,1,lit);
       else out.face(A,B,C,D,tint,style,1,1,lit)
    }
    const levels=(...pts)=>{paving(kit,...pts);paving(past,...pts)};
    const ivory=0xf5efe0,granite=0xc6c2af;
    // The rounded return also carries a recessed rain channel and a
    // contrasting outer walk. No depth writes across a connecting road.
    function head(centre,radius,core,outer,main=false,intersects=false){
       const edge=centre+radius,layers=main?36:16;
       const rings=main?(q.dense?[7.5,10.75,14]:[7.5,10.75]):[],base=main?.047:.049;
       const p=(a,k,y)=>point(centre+k*sin(a),k*cos(a),y);
       const outside=(a,y)=>{
          const d=abs(cos(a)),end=-centre;
          return p(a,min(outer/max(.0001,d),end/max(.0001,sin(a))),y)
       };
       const split=Math.atan2(-centre,outer);
       // Add both exact outer corners to the section list so no small
       // triangular pieces of the original straight road show through.
       const steps=[split,PI-split,...Array.from({length:layers+1},(_,j)=>PI*j/layers)].sort((a,b)=>a-b);
       for(let i=1;i<steps.length;i++){
          const a=steps[i-1],b=steps[i];
          const arc=(out,l,r,y,c,k=-1,f=0)=>paving(out,p(a,r,y),p(b,r,y),p(b,l,y),p(a,l,y),c,k,f);
          if(!intersects){
             const path=(angle)=>{
                const s=outside(angle,base);
                if(!main)return s;
                const limit=min(outer/max(.0001,abs(cos(angle))),-centre/max(.0001,sin(angle)));
                return p(angle,min(limit,radius+2.045),base)
             };
             if(main&&q.verge40){
                const grass=(t,y)=>p(t,radius+.119,y);
                paving(q.verge40,grass(a,.036),grass(b,.036),outside(b,.036),outside(a,.036),0x698254,-2)
             }
             for(let out of [kit,past]){
                paving(out,p(a,radius,base),p(b,radius,base),path(b),path(a),granite,h?-3:-4);
                if(!main||min(a,PI-b)>.171)
                  arc(out,radius-.052,radius+.168,base+.011,i%5===0?0xb4b5a7:0xddd8c9);
             }
             if(!main||min(a,PI-b)>.171){
                arc(kit,radius-.32,radius-.093,base+.002,0x485557,-2);
                arc(kit,radius-.433,radius-.322,base+.006,ivory);
                if(i%4===1)arc(kit,radius+.185,radius+.246,base+.016,light,-1,1)
             }
          }
          if(main&&core>0){
             // A low fan of stone protects the median tip. It ends behind
             // the nearest crosswalk even on a very short approach.
             for(let out of [kit,past]){
                paving(out,p(a,core,base+.017),p(b,core,base+.017),point(centre,0,base+.017),p(a,core,base+.017),0x768575,-3);
                arc(out,core-.263,core,base+.029,0xddd3b9);
             }
             arc(kit,core+.112,core+.238,base+.009,gold,-1,1);
             if(i%2===1)arc(kit,core-.578,core-.353,base+.024,0x415b57)
          }
       }
       if(main){
         if(core>0){
            const run=min(8.76,max(.001,oldLength+centre-4.3)),tail=centre-run;
            for(const out of [kit,past])paving(out,point(centre,core,base+.017),point(centre,-core,base+.017),
                 point(tail,-.93,base+.017),point(tail,.93,base+.017),0x768575,-3);
            for(let sign of [-1,1]){
               const flank=(d,v,y)=>point(d,sign*v,base+y);
               paving(kit,flank(centre,core,.029),flank(centre,core-.263,.029),
                    flank(tail,.78,.029),flank(tail,.93,.029),0xddd3b9);
               paving(kit,flank(centre,core+.112,.009),flank(centre,core+.238,.009),
                    flank(tail,1.15,.009),flank(tail,1.04,.009),gold,-1,1)
            }
            for(let j=0;j<3;j++){
               const t=centre+.6+j*.61;
               rect(t,0,.193,3.4-j*.59,base+.025,j===1?light:0xa6ab8b,-1,j===1?1:0)
            }
         }
         for(const k of rings){
            const N=Math.round(PI*k/3.64);
            for(let i=0;i<N;i++){
               const a=PI*(i+.2)/N,b=PI*(i+.73)/N;
               paving(kit,p(a,k-.064,.033),p(a,k+.064,.033),p(b,k+.064,.033),p(b,k-.064,.033),0xe3deca,-1,1)
            }
         }
       }
       // Directional returns follow the tangent, never the end of a lane.
       const arrows=main?(q.dense?[5.875,9.125,15.625]:[5.875,12.375]):[radius-1.47];
       for(const k of arrows)for(let a of (main?[.691,2.451]:[PI*.5])){
          const scale=main?1:.49;
          const at=(u,v)=>p(a+u*scale/k,k+v*scale,.064);
          for(let j=0;j<3;j++){
             const l=-1.28+j*.533,b=l+.533;
             paving(kit,at(l,-.104),at(b,-.104),at(b,.104),at(l,.104),ivory,-1,1)
          }
          paving(kit,at(.315,-.514),at(.315,.514),at(1.317,.022),at(1.317,-.022),ivory,-1,1)
       }
       e.turn40={centre,radius,core,edge,arrows,intersects}
    }
    // The running surfaces stop at a landscaped transfer court. Survey
    // stations measured from the end wall point *into* the approach for
    // a negative u. Only paved depth outside the last crossing is used.
    function avenueFront(){
       const gate=-15,flat=2.875,ends=[5.875,9.125,15.625],stop=-2.25;
       const depth=min(34,max(15,oldLength-10.6));
       const bay=e.court104={gate,flat,stop,ends,depth,parking:[],aux104:[],trees:[],glow:[],benches:[],signs:[],posts:[],pads:[]};
       const ink=0x163f51,blue=0x1162a1,jade=0x167c73,mint=0x6ceac4,ochre=0xeaa548;
       const lamp=0xffe3a5,porcelain=0xf4ebd3;
       function tile(m,u,v,a,b,y,c,k=-1,lit=0){
          paving(m,point(u-a/2,v+b/2,y),point(u+a/2,v+b/2,y),
             point(u+a/2,v-b/2,y),point(u-a/2,v-b/2,y),c,k,lit)
       }
       const deck=(...p)=>{for(const m of [kit,past])tile(m,...p)};
       function furniture(u,v,a,b,y,d,c,kind,lit=0,both=false){
          for(const m of both?[kit,past]:[kit])m.box(X(u,v),q.G+y,Z(u,v),h?a:b,d,h?b:a,c,-1,lit);
          if(kind){
             solid(X(u,v),Z(u,v),h?a:b,h?b:a,0,q.G+y,q.G+y+d,kind);
             bay.posts.push({u,v,a,b,y,d,kind})
          }
       }
       function glow(u,v,y,r,strength){
          const [x,f,z]=point(u,v,y);
          bay.glow.push({x,y:f,z,r,strength})
       }
       function tree(u,v,size,kind){
          const d=r[e.prop]+side*u,offset=v*side*(h?1:-1);
          bay.trees.push({d,offset,kind,size,u,v,x:X(u,v),z:Z(u,v)});
          // Flush iron grating around the trunk, with a warm inlaid rim.
          for(let i=0;i<10;i++){
             const angle=j=>PI*j/5;
             const ring=(a,w,y)=>point(u+w*cos(angle(a)),v+w*sin(angle(a)),y);
             paving(kit,ring(i,.212,.094),ring(i,.535,.094),ring(i+1,.535,.094),ring(i+1,.212,.094),
                i%2?0x344841:0x415a49);
             if(i%2===0)paving(kit,ring(i,.538,.097),ring(i,.587,.097),ring(i+1,.587,.097),ring(i+1,.538,.097),lamp,-1,1)
          }
       }
       // Upright enamel symbols are two-sided, with the same stroke path
       // engraved into the parking pads. Local coordinates run across/up.
       function icon(kind,at,colour,lit=1){
          const swatch=(x,y,w,h)=>{
             const a=x-w*.5,b=x+w*.5,c=y-h*.5,d=y+h*.5;
             kit.face(at(a,c),at(b,c),at(b,d),at(a,d),colour,-1,1,1,lit)
          };
          if(kind==='P'){
             swatch(-.254,0,.162,.908);swatch(.015,.377,.437,.154);
             swatch(.015,-.013,.437,.151);swatch(.253,.185,.152,.389);
             swatch(.197,.338,.131,.127);swatch(.197,.017,.129,.129)
          }else if(kind==='bolt'){
             const p=[[-.043,.48],[.274,.48],[.026,.113],[.338,.113],[-.228,-.49],[-.068,-.061],[-.306,-.061]];
             for(const [a,b,c,d] of [[6,2,1,0],[6,5,3,2],[5,4,3,3]])
                kit.face(at(...p[a]),at(...p[b]),at(...p[c]),at(...p[d]),colour,-1,1,1,lit)
          }else{
             swatch(0,-.179,.163,.573);
             for(const k of [-1,1]){
                const cap=[at(0,.473),at(.372*k,.101),at(.25*k,-.017),at(0,.229)];
                if(k>0)cap.reverse();
                kit.face(...cap,colour,-1,1,1,lit)
             }
          }
       }
       function board(u,v,type,bottom,w,tone,post=true){
          const H=w*1.09;
          if(post)furniture(u,v,.187,.187,.034,bottom+.038,dark,'post',0,true);
          furniture(u,v,.219,w,bottom,H,porcelain,null,1,true);
          furniture(u,v,.241,w-.126,bottom+.063,H-.126,tone,null,0,true);
          bay.signs.push({u,v,w,bottom,H,type});
          for(const dir of [-1,1]){
             const screen=(x,y)=>point(u+dir*.124,v-dir*x*w*.821,bottom+H*.5+y*w*.821);
             icon(type,screen,type==='P'?0xffffff:0xc7ffe7);
          }
          furniture(u,v,.316,w+.137,bottom+H,.067,ink);
          furniture(u,v,.322,w-.104,bottom+H-.041,.039,lamp,null,1);
          glow(u,v,bottom+H,4.55,.298)
       }
       // Bend over an insulated charging lead. Cylindrical sections with
       // a flexible drop, fixed at their wall socket and rear fender.
       function lead(u,v,U,V){
          const c=(i,a)=>{
             const t=i/10,dy=1.13-.427*t-.506*sin(PI*t),z=.026*cos(a),x=.026*sin(a);
             return point(u+(U-u)*t+x,v+(V-v)*t,dy+z)
          };
          for(let i=0;i<10;i++)for(let k=0;k<5;k++){
             const a=2*PI*k/5,b=2*PI*(k+1)/5;
             face(c(i,a),c(i+1,a),c(i+1,b),c(i,b),k===0?0x566a65:0x162a34)
          }
          furniture(U,V,.156,.164,.628,.156,0x213e42);
          furniture(U,V,.101,.179,.676,.065,mint,null,1)
       }
       function park(u,v,dir,type,occupied,model,source,paint){
          const list=u<gate?bay.aux104:bay.parking;
          const [x,y,z]=point(u,v,.049),ix=list.length;
          const p={x,y,z,tx:dir*side*(h?1:0),tz:dir*side*(h?0:1),u,v,type,occupied,model,paint,ix};
          list.push(p);
          const ev=type==='charge',w=abs(v)<4?3.28:3.04;
          deck(u,v,5.89,w,.043,ev?0x247d73:0x486272,-2);
          for(const j of [-1,1]){
             rect(u,v+j*(w-.092)*.5,5.969,.099,.058,ivory,-1);
             rect(u+j*2.929,v,.109,w,.059,ivory,-1);
             rect(u+j*2.693,v,.226,w-.162,.063,ev?mint:0x91aec3,-1,1);
             rect(u-dir*2.31,v+j*.68,.179,.551,.066,ochre,-1,1)
          }
          if(!occupied){
             const at=(a,b)=>point(u-b*1.88,v-a*1.88,.068);
             icon(ev?'bolt':'P',at,ivory)
          }
          if(!ev)return;
          const U=u-dir*1.51,V=source;
          furniture(U,V,.764,.593,.031,.152,0x7a8a82,'stair');
          furniture(U,V,.608,.444,.142,1.536,porcelain,'post',0,true);
          furniture(U,V,.622,.459,1.07,.53,ink,null,0,true);
          furniture(U,V,.628,.464,1.627,.09,mint,null,1,true);
          furniture(U,V,.673,.497,1.719,.086,dark);
          for(const i of [-1,1]){
             furniture(U+i*.318,V,.022,.339,1.214,.277,0x228580);
             furniture(U+i*.336,V,.028,.272,1.398,.032,mint,null,1);
             furniture(U+i*.329,V-.105,.028,.082,1.138,.042,ochre,null,1)
          }
          const [cx,cy,cz]=point(U,V,1.177);
          p.socket={x:cx,y:cy,z:cz};
          if(occupied)lead(U,V,U,v+Math.sign(V-v)*.897);
          else lead(U,V,U+.192,V+Math.sign(v-V)*.321);
          glow(U,V,1.675,3.9,.286)
       }
       // The long sites have a second row of charger and waiting spaces.
       // The short sites stop at the tangent. No street crossing moves.
       const rows=depth>=31.31?2:depth>=24.69?1:0;
       const groundEnd=max(15,min(depth,oldLength-12));
       const centre=(groundEnd+12.88)*.5;
       deck(-centre,0,groundEnd-12.88,8.54,.026,0x807e70,-3);
       for(const k of [-1,1]){
          const colour=k>0?0x367273:0x995d47;
          // Entrance and exit mouths are colour-keyed to their own path.
          if(depth>18){
             const len=depth-15;
             for(const [pos,w] of [[7.5,6.23],[15.625,3.1]]){
                const mid=-(15+depth)/2;
                deck(mid,k*pos,len,w,.019,colour,-2);
                for(const j of [-1,1])rect(mid,k*pos+j*w*.5,len,.102,.026,k>0?0x8bc9bd:0xf1b18a,-1,1);
                for(const j of [-1,1]){
                   const at=(x,y)=>point(-depth+1.15+k*y*1.32,k*pos+j*.035+k*x*1.21,.032);
                   if(j===1)icon('in',at,porcelain)
                }
             }
             for(let j=0;j<len-1;j+=3.29){
                rect(-depth+j+.66,k*7.5,1.253,.133,.027,ivory);
                rect(-depth+j+.386,k*10.56,.38,.11,.038,lamp,-1,1);
                rect(-depth+j+.386,k*14.17,.38,.11,.038,lamp,-1,1)
             }
          }
          // The planted islands have open ends at the accessible crossing.
          // A low concrete coping stands 85 mm proud of the asphalt.
          const ring=(i,d,y)=>{
             const t=.024+(PI*.5-.048)*i/18;
             return point(gate+sin(t)*(d-flat),k*(flat+cos(t)*(d-flat)),y)
          };
          for(let i=0;i<18;i++){
             const fill=(m,a,b,y,c,lit=0)=>paving(m,ring(i,a,y),ring(i,b,y),ring(i+1,b,y),ring(i+1,a,y),c,-1,lit);
             for(const m of [kit,past]){
                fill(m,10.976,13.84,.043,i%3===0?0x547b49:0x496e3d);
                for(const r of [10.976,13.65]){
                   fill(m,r,r+.191,.094,i%4?0xd9d4b8:0xeed6a6);
                   const R=r<11?r:r+.191;
                   const inside=r<11?r+.191:r;
                   const reveal=[ring(i,inside,.043),ring(i+1,inside,.043),ring(i+1,inside,.094),ring(i,inside,.094)];
                   if((r<11)!==(k>0))reveal.reverse();m.face(...reveal,0x66644b,-1);
                   const f=[ring(i,R,.012),ring(i+1,R,.012),ring(i+1,R,.094),ring(i,R,.094)];
                   if((r<11)===(k>0))f.reverse();
                   m.face(...f,0x90917f,-1)
                }
             }
             if(i%3===0){
                fill(kit,10.996,11.147,.101,lamp,1);fill(kit,13.67,13.83,.101,mint,1)
             }
             if(i%2===0){
                const [x,y,z]=ring(i+.69,12.545,.043);
                q.verge40?.tuft(x,y,z,.966+.131*cos(i),code*67+i+3*k,true)
             }
          }
          tree(-6.62,k*7.5,.917,k<0?0:3);
          tree(-10.36,k*10.75,.818,(code+3*k)%3===0?3:0);
          glow(-8.95,k*9,3.31,6.83,.398);
          // A local transverse loading line is enough. No circular
          // turning arrows hide the stopping areas from an aerial view.
          for(const [u,c,p] of [[-12,ivory,0x526679],[-8.75,ivory,0x546d73],[stop,gold,0x90703d]]){
             deck(u,0,2.98,6.064,.024,p,-2);
             rect(u,k*3.055,2.94,.136,.056,c,-1,1);
             rect(u-1.451,k*2.594,.111,.987,.057,c,-1,1);
             rect(u+1.451,k*2.594,.111,.987,.057,c,-1,1)
          }
          for(let i=0;i<rows;i++){
             const u=-21.08-i*6.49;
             park(u,k*2.265,k,'charge',!i||k>0,1,k*4.25,i?0x27737d:k>0?0xe9e6dc:0x376e91);
             park(u,k*12.375,k,'wait',i===0?k>0||code%2===0:k<0, i?3:0,0,k<0?0xbf6c3d:0x497774)
          }
          // At a short approach the divider remains clear of the zebra.
          // An opening through its middle admits people on the old axis.
          const islandEnd=rows?-17.77:-max(14.26,min(18,oldLength-6.08));
          const span=-islandEnd-13.807;
          if(span>.2){
             const mid=islandEnd+span*.5;
             deck(mid,k*2.564,span,3.075,.081,0x4c7944,-2);
             for(const s of [-1,1])rect(mid,k*(2.564+s*1.461),span,.157,.094,porcelain);
             for(const s of [-1,1])rect(mid+s*(span-.148)*.5,k*2.564,.146,2.899,.095,porcelain);
             if(span>1.76)for(let i=0;i<3;i++){
                const [x,y,z]=point(mid+.24*sin(i*2),k*(1.67+i*.87),.082);
                q.verge40?.tuft(x,y,z,1.14,code*53+4*k+i,true)
             }
          }
          if(rows){
             deck(-16.426,k*4.05,1.32,1.17,.082,0x617a49,-2);
             tree(-16.426,k*4.25,.875,0);
             deck(-16.425,k*12.375,2.754,2.823,.082,0x587f46,-2);
             deck(-16.426,k*13.84,1.32,1.17,.083,0x617a49,-2);
             tree(-16.426,k*14,.845,3)
          }
          // Two back-in spaces on each flanking terrace. The charger
          // is on the side of the parked car, away from the walking seam.
          park(-3.32,k*14.762,-1,'charge',true,1,k*17.25,k>0?0x487773:0xf0d794);
          park(-3.32,k*18.979,-1,'wait',k<0||code%3===2,k<0?3:0,0,k<0?0x354c6c:0xb86547);
          for(let j=0;j<6;j++){
             const u=-6.09+j*.917;
             rect(u,k*16.539,.288,.64,.054,j%2?0xf5e2a9:0xd9ddba,-1,1)
          }
          deck(-1.226,k*10.628,2.207,3.587,.074,0x567c43,-2);
          tree(-1.338,k*10.75,.874,0);
          for(const j of [-1,1]){
             rect(-1.236,k*(10.628+j*1.706),2.09,.162,.095,porcelain);
             rect(-1.236+j*1.067,k*10.628,.163,3.574,.095,porcelain)
          }
          glow(-1.18,k*14.5,2.104,6.9,.393);
          glow(-4.56,k*4.28,3.12,5.11,.471);
          // Large P and charging totems face the road and the approach
          // walk. Their broad signs start well above the travel envelope.
          board(-8.45,k*17.25,k<0?'P':'bolt',3.39,2.127,k<0?blue:jade);
          if(rows)board(-depth+.97,k*10.75,k>0?'P':'bolt',3.49,1.832,k>0?blue:jade);
          rect(-.089,k*11.98,.119,17.88,.076,0xe4d5b6,-1);
          rect(1.839,k*11.98,.078,17.88,.078,0x7c7d6e,-1);
          for(let j=0;j<7;j++)rect(1.81,k*(4.21+j*2.464),.134,.186,.079,light,-1,1);
          if(!trail&&!garden)for(const mid of [6.53,14.93]){
             const end=3.447,v=k*mid;
             for(let j of [-1,1]){
                unit(end,v+j*2.412,.119,.168,.03,.867,dark,'post');
                unit(end,v+j*2.412,.168,.196,.888,.061,light)
             }
             unit(end,v,.107,4.907,.526,.083,trim);
             unit(end,v,.133,4.907,.818,.077,dark);
             kit.box(X(end-.069,v),q.G+.836,Z(end-.069,v),h?.027:4.737,.042,h?4.737:.027,light,-1,1);
             wall(point(end,v-2.436,0),point(end,v+2.436,0),.136,q.G+.073,q.G+.891,'rail')
          }
       }
       deck(1.735,0,3.32,41.45,.044,granite,-3);
       deck(-.265,0,.63,6.71,.045,0xd6c5ae,-3);
       deck(-5.63,0,2.99,6.1,.044,0x729085,-3);
       for(const u of [-13.49,-10.375,-7.17,-3.82,-.65])rect(u,0,.113,5.81,.054,u===-.65?gold:ivory,-1,1);
       for(let i=-5;i<=5;i++){
          rect(.185,i*.52,.46,.13,.081,gold,-1,1);
          rect(-5.594,i*.52,2.33,.218,.061,0xded9c1)
       }
       // Twin seating bays in the weather shelter, outside the central
       // wheelchair path. Feet meet the pad, backs face the perimeter.
       for(const k of [-1,1]){
          const v=k*6.87;
          for(const side of [-1,1]){
             const w=v+side*.817;
             furniture(2.68,w,.575,.094,.046,.428,ink);
             furniture(2.941,w,.081,.105,.426,.597,ink);
             furniture(2.619,w,.578,.083,.637,.074,dark)
          }
          for(let i=0;i<5;i++)furniture(2.406+i*.121,v,.11,2.287,.453,.057,i%2?0xbd7845:0xd4985b);
          for(let i=0;i<3;i++)furniture(2.885,v,.082,2.277,.605+.128*i,.111,i%2?0xc28652:0xdda568);
          solid(X(2.658,v),Z(2.658,v),h?.713:2.29,h?2.29:.713,0,q.G+.042,q.G+1.017,'bench');
          bay.benches.push({x:X(1.536,v),y:q.G+.03,z:Z(1.536,v),yaw:atan2(h?-side:0,h?0:side),
             eye:point(2.574,v,1.418),u:2.658,v});
          furniture(2.99,v,.099,2.451,1.126,.238,ink,null,0,true);
          for(const j of [-1,1]){
             const at=v+j*1.101;
             const underside=3.47+.246*cos(at*.543)+.071*(2.99-1)**2-.133;
             furniture(2.99,at,.094,.096,.04,underside-.031,ink,'post')
          }
          furniture(2.991,v,.126,2.4,1.308,.043,ochre,null,1);
          glow(1.36,v,3.077,5.24,.49)
       }
       // The roof is carried beyond the benches. A bright striped
       // fascia and large taxi checkers identify the one boarding lane.
       const roof=(u,v,h)=>point(u,v,3.47+.246*cos(v*.543)+.071*(u-1)**2+h);
       for(const k of [-1,1]){
          const v=k*4.82;
          unit(2.965,v,.282,.336,.03,3.43,trim,'post');
          unit(2.965,v,.37,.391,.03,.344,dark);
          unit(2.965,v,.303,.356,2.42,.186,light);
          unit(1.51,v,3.96,.166,3.086,.187,trim);
          for(const d of [-.095,.095]){
             const a=point(2.96,v+d,2.155),b=point(.411,v+d,3.148),c=point(2.96,v+d,2.861);
             face(a,b,c,a,trim);face(c,b,a,c,trim)
          }
          for(const j of [-1,1])unit(2.98,v+j*.276,.091,.091,.036,.542,dark)
       }
       for(const m of [kit,past]){
          const n=m===kit?36:16;
          for(let i=0;i<n;i++){
             const a=17.78*(i/n-.5),b=a+17.78/n;
             for(let j=0;j<4;j++){
                const u=-.313+.961*j,w=u+.961;
                const A=roof(u,a,0),B=roof(w,a,0),C=roof(w,b,0),D=roof(u,b,0);
                const taxi=abs((a+b)/2)<3.2;
                paving(m,A,B,C,D,taxi?((i+j)%2?0x344249:0xffba36):i%4===0?0x469795:0x1d686e);
                m.face(roof(u,a,-.133),roof(w,a,-.133),roof(w,b,-.133),roof(u,b,-.133),0xd2c6a6,-1);
                if(!i||i===n-1){
                   const v=i?b:a;
                   const side=[roof(u,v,0),roof(w,v,0),roof(w,v,-.133),roof(u,v,-.133)];
                   if(i)side.reverse();m.face(...side,trim,-1)
                }
                if(m===kit)paving(m,roof(u,a,.014),roof(w,a,.014),roof(w,a+.037,.014),roof(u,a+.037,.014),0x83b2ae)
             }
             for(const u of [-.313,3.531]){
                const edge=[roof(u,a,0),roof(u,b,0),roof(u,b,-.216),roof(u,a,-.216)];
                if(u<0)edge.reverse();m.face(...edge,0xe4b058,-1,1,1,1);
                if(m===kit){
                   const l=[roof(u,a,-.217),roof(u,b,-.217),roof(u,b,-.293),roof(u,a,-.293)];
                   if(u<0)l.reverse();m.face(...l,light,-1,1,1,1)
                }
             }
          }
       }
       glow(.24,0,3.552,6.23,.651);
    }
    if(e.kind==='return'||e.kind==='join'){
       // At the airport the final cross street passes through the return.
       // Here the arc is a guide only, so the whole T stays traversable.
       if(!r.j)head(-18.25,17.63,0,lane,true,true);
       // Two closed arms share one diagonal. Formerly the two whole
       // footways, including their kerb bands, occupied the same square.
       const mate=ends.find(b=>b.r===e.cross&&b.cross===r&&(b.kind==='return'||b.kind==='join'));
       const n=q.slow10?.nodes.find(a=>a.h===(h?r:e.cross)&&a.v===(h?e.cross:r));
       if(n?.roundCurb40)return;
       const depth=e.cross.j?2.9:3.5,course=h?-4:-3;
       // Cap only the exposed long edges. The two halves of a paired
       // return meet on the diagonal, so there is no doubled end wall.
       const skirt=(u,lo,hi,normal)=>{
          const at=(v,h)=>{
             const p=point(u,v,h);
             if(r.graded&&r.grade)p[1]=r.grade(r[e.prop]+side*u)+h;
             return p
          };
          const l=normal>0?lo:hi,d=normal>0?hi:lo;
          face(at(l,-.023),at(l,.063),at(d,.063),at(d,-.023),0xb4aa96)
       };
       skirt(0,-w,w,1);
       if(!mate){
          skirt(-depth,-w,w,-1);
          paving(past,point(-depth,-w,.051),point(-depth,w,.051),point(0,w,.051),point(0,-w,.051),concrete,course);
          rect(-.5*(depth-.148),0,depth-.148,2*w,.063,concrete,course);
          rect(-depth+.074,0,.148,2*w,.063,paint,-1);
          return
       }
       // Work from the common outside corner inwards. The ramped
       // control points on both streets share a flat intersection.
       const inset=sideWalk,level=e.r.grade?.(e.r[e.prop])??q.G;
       const sign=mate.side*side*(h?1:-1);
       skirt(-depth,-w+(sign<0?inset:0),w-(sign>0?inset:0),-1);
       const corner=(d,outer)=>{
          const u=side*d,v=mate.side*(outer?2*w:d*inset/depth);
          return h?[x-u,level+.063,mate.z-v]:[mate.x-v,level+.063,z-u]
       };
       const patch=(a,b,col,style)=>{
          const p=corner(a,false),r=corner(b,false),s=corner(b,true),t=corner(a,true);
          levels(p,r,s,t,col,style)
       };
       patch(0,depth-.148,concrete,course);
       patch(depth-.148,depth,paint,-1);
       return
    }
    if(e.kind==='cut'||e.kind==='overpass'){
       // The side road finishes at the transverse link. Pick up the
       // linking deck's two sidewalks at its exact approach angle.
       const link=links.find(l=>l.a===e||l.b===e);
       const a=link.a===e?link.row[0]:link.row.at(-1),b=link.a===e?link.row.at(-1):link.row[0];
       const toward=Math.sign((b.x-a.x)*(h?0:-side)+(b.z-a.z)*(h?side:0));

       // Form a true tangent elbow in the street frame. A skew cut can
       // meet the street at 63–117 degrees. The fourth flat section on
       // a cut (third on a bridge) leaves room for BOTH inside footways.
       const dot=side*(h?b.x-a.x:b.z-a.z)/link.length,theta=Math.acos(min(1,max(-1,dot)));
       const cut=link.grade?3:4,end=link.row[link.a===e?cut:link.row.length-1-cut];
       const L=hypot(end.x-a.x,end.z-a.z),R=L/Math.tan(theta/2),reach=L+1.67;
       const span=link.width/2,drive=data.lane,contact=sheet(.28),N=20;
       // The street does not pave the outer 1.284 m planting verge.
       // Carry its true pavement edge into the elbow, then meet the link
       // at zero crossfall, including the raised 41 mm bridge sidewalk.
       const startWidth=w-1.284;
       // One flush landing around the tight part of the bend. Bring
       // both walks to full width before lifting the kerb on the tangent.
       const ease=t=>t*t*(3-2*t),grade=.075;
       const spanAt=t=>startWidth+(span-startWidth)*ease(min(1,1.5*t/theta));
       const edgeY=t=>grade+.041*ease(max(0,3*t/theta-2));
       const frame=(u,v,y)=>point(u,v*toward,y);
       const p=(t,v,y)=>{
          const a=frame(-L+(R+v)*sin(t),R-(R+v)*cos(t),y);
          a[1]+=(end.y-grade-a[1]+y)*ease(t/theta);
          return a
       };
       // The former straight stub is now grass. Its own top supplies
       // the foot contact, instead of a second, higher rectangular lid.
       const verge=[frame(-L,-w,.052),frame(-L,w,.052),frame(0,w,.052),frame(0,-w,.052)];
       for(const m of q.verge40?[q.verge40]:[kit,past])paving(m,...verge,0x78845f,-2);
       sheet(.28)(...verge);
       const surface=(a,b,c,d,col,k=-2)=>{
          levels(a,b,c,d,col,k);contact(a,b,c,d)
       };
       // The rail parapet starts beyond this flat shoulder, leaving the
       // pedestrian crossing and the approach sight triangle unobstructed.
       // Low coastal scrub follows the outside edge between the old
       // survey corners. Keep the yellow line and two walks plant-free.
       for(let j=0;j<8;j++){
          const t=theta*(j+.53)/8,k=spanAt(t)+.743;
          const [x,y,z]=p(t,k,.029);
          const g=groundY(x,z);
          if(abs(g-y)>.347)continue;
          q.verge40?.tuft(x,y,z,.524+.143*cos(j*2+code),code+j)
       }
       const section=(u,v,y)=>point(u,v*toward,y);
       const seat=(u,v)=>section(u,v,u===-L?grade:.009);
       surface(seat(-reach,-drive),seat(-L,-drive),seat(-L,drive),seat(-reach,drive),asphalt);
       for(const sign of [-1,1]){
          const taper=(u,v)=>section(u,v*sign,u===-L?grade:.038);
          surface(taper(-reach,drive),taper(-L,drive),taper(-L,startWidth),taper(-reach,startWidth),concrete);
          const line=(u,l)=>section(u,sign*l,u===-L?grade+.013:.034);
          paving(kit,line(-reach,drive-.232),line(-L,drive-.232),line(-L,drive-.114),line(-reach,drive-.114),ivory)
       }
       const bend=(x,k,y)=>p(theta*x/N,k,y);
       for(let j=0;j<N;j++){
          const u=theta*j/N,v=theta*(j+1)/N;
          const A=spanAt(u),B=spanAt(v);
          const base=(t,k)=>p(t,k,grade);
          surface(base(u,-drive),base(v,-drive),base(v,drive),base(u,drive),asphalt);
          for(const sign of [-1,1]){
             const edge=(t,k,y)=>p(t,sign*k,y),ta=edge(u,drive,edgeY(u)),tb=edge(v,drive,edgeY(v));
             const a1=edge(u,A,edgeY(u)),b1=edge(v,B,edgeY(v)),a2=edge(u,A,-.414),b2=edge(v,B,-.414);
             surface(ta,tb,b1,a1,concrete);
             face(a1,b1,b2,a2,trim);face(a2,b2,b1,a1,trim);
             face(ta,tb,base(v,sign*drive),base(u,sign*drive),trim);
             face(base(u,sign*drive),base(v,sign*drive),tb,ta,trim);
             const curb=(lo,hi,y,c,l=0)=>paving(kit,edge(u,lo,y(u)),edge(u,hi,y(u)),edge(v,hi,y(v)),edge(v,lo,y(v)),c,-1,l);
             curb(drive-.232,drive-.114,t=>grade+.013+.004*ease(t/theta),ivory);
             curb(drive,drive+.133,t=>edgeY(t)+.008,0xd6d5c9);
             if(j%4===1)curb(drive+.221,drive+.326,t=>edgeY(t)+.011,light,1)
          }
          if(j%4<2||j===N-1)paving(kit,bend(j,-.088,grade+.017),bend(j,.088,grade+.017),
              bend(j+1,.088,grade+.017),bend(j+1,-.088,grade+.017),gold,-1,1)
       }
       // Each arrow follows its own lane radius. In a mirrored elbow
       // the outer lane leads away from the bridge instead of onto it.
       for(const dir of [-1,1]){
          const lateral=-toward*dir*drive*.5;
          const guide=(s,v)=>{
             const t=theta*.5+dir*s/(R+lateral);
             return p(t,lateral+v,grade+.014)
          };
          for(let j=0;j<5;j++){
             const a=-1.34+.372*j,b=a+.372;
             paving(kit,guide(a,-.093),guide(a,.093),guide(b,.093),guide(b,-.093),ivory)
          }
          const apex=guide(1.344,0);
          paving(kit,guide(.511,-.47),guide(.511,.47),apex,apex,ivory)
       }
       const zebra=-reach-1.96,stop=zebra-1.998;
       for(let k=-4;k<=4;k++)rect(zebra,k*.761,2.076,.346,.041,ivory,-1);
       for(const sign of [-1,1]){
          rect(zebra,sign*(drive+.324),1.93,.522,.062,0xd6ab65,-1);
          for(let j=-2;j<=2;j++)rect(zebra+j*.333,sign*(drive+.324),.066,.393,.065,0x947344,-1)
       }
       rect(stop,1.58,.216,2.817,.038,ivory,-1);
       e.elbow40={L,R,theta,toward,cut,centre:[X(-L,R*toward),Z(-L,R*toward)]};
       return
    }
    if(e.kind==='through'){
       // Jade's west flare owns the complete narrow landing.
       if(q.key==='jade'&&!r.j&&r.orientation&&side<0&&r.jadeFlare40)return;
       // These are vertical end faces only. Match the sections actually
       // emitted by Boulevard10.pave: 9 mm road, 32 mm walk, 49 mm kerb.
       // Do not extend the street across the incoming highway.
       const {half,curb}=Boulevard10.section;
       const edge=(lo,hi,y,c)=>face(point(0,lo,0),point(0,lo,y),point(0,hi,y),point(0,hi,0),c);
       edge(-curb,curb,.009,0x475862);
       for(let s of [-1,1]){
          const strip=(l,r,y,c)=>edge(s<0?-r:l,s<0?-l:r,y,c);
          strip(curb,curb+.172,.049,0xc9cdca);
          strip(curb+.172,curb+.278,.032,0xb9b4a6);
          strip(curb+.278,curb+.604,.038,0x8e978e);
          strip(curb+.604,half,.032,0xb9b4a6)
       }
       return
    }
    const garden=e.kind==='garden',trail=e.kind==='trail'||e.kind==='lake',park=e.kind==='parking';
    const pad=e.lake?0:park?6.5:garden?3.31:3.72;
    const opening=lane+.29;
    if(pad>0){
       // Extend only the skirt at a falling outer corner.
       let bottom=-.392;
       for(const u of [0,pad*.5,pad])for(const v of [-opening,0,opening])
          bottom=min(bottom,groundY(X(u,v),Z(u,v))-q.G-.043);
       unit(pad*.5,0,pad,opening*2,bottom,.03-bottom,concrete,'slab');
       past.horizontal(X(pad*.5,0),q.G+.026,Z(pad*.5,0),h?pad:opening*2,h?opening*2:pad,0xb4ad98)
    }
    // Each roadhead is laid out in its own grade frame. The final
    // 1–2 metres in front of the sign remain accessible on foot.
    const section=q.slow10?.byRoad.get(r)?.find(s=>s.end&&s.a<=r[e.prop]+.001&&s.b>=r[e.prop]-.001);
    const short=section?.head40;
    const apron=(u,v,a,b,y,c,k=-3,l=0)=>{
       const corners=[[u-a/2,v+b/2],[u+a/2,v+b/2],[u+a/2,v-b/2],[u-a/2,v-b/2]];
       levels(...corners.map(pair=>point(...pair,y)),c,k,l)
    };
    if(!r.j)avenueFront();
    else if(short){
       head(short.centre,short.radius,0,w-.316);
       const u=short.centre-3.331;
       const R=SlowStreets10.shape(section,r[e.prop]+side*u)[1];
       const count=Math.floor((R-.36)/.819);
       for(let k=-count;k<=count;k++)rect(u,k*.819,1.86,.356,.036,ivory,-1);
       rect(u-1.557,R*.445,.184,R-.59,.038,paint,-1);
       for(let k of [-1,1]){
          rect(u,k*(R+.349),1.809,.532,.056,0xd0ab68,-1);
          for(let j=-2;j<=2;j++)rect(u+j*.321,k*(R+.349),.069,.407,.061,0x907150,-1)
       }
       // A slotted, flush centre stone and two guide studs leave room
       // for the long diagonal of the vehicle at the end of its sweep.
       for(let k=0;k<6;k++){
          const a=k*PI/6,b=(k+1)*PI/6,w=short.radius-3.31;
          const p=t=>point(short.centre+w*sin(t),w*cos(t),.045);
          levels(point(short.centre,0,.045),p(a),p(b),point(short.centre,0,.045),k%2?0xb29b7a:0xb8a382,-3)
       }
       apron(.763,0,1.527,2*lane+.51,.058,granite);
       if(!trail)apron(.341,0,.15,2*lane-.636,.064,gold,-1,1)
    }else if(e.lake){
       // LakeLinks100 starts 4.388 m east of the surveyed centre, with
       // a 2.478 m deck. The last stone course sits under its first board.
       for(let j=0;j<5;j++){
          const u=-.294-j*.519;
          apron(u,4.388,.494,2.469,.016,j%2?0xb3805a:0xa87954,-2)
       }
       for(let side of [-1,1])apron(-1.372,4.388+side*1.17,2.461,.086,.027,0xd9bc86,-1);
       e.walk40='lake'
    }else if(!park){
       // A promenade ends on fan paving rather than a crosswalk painted
       // across grass. The centre stays unobstructed to both forest spurs.
       const atEnd=trail?-1.518:-.958;
       const span=trail?min(lane-.77,1.809):lane-.506;
       apron(atEnd+.637,0,1.269,2*span,.048,trail?0xc3ac89:0xcab38d);
       if(!e.lake){
          apron(.59,0,1.179,2*lane+.524,.049,0xc0ac87);
          if(trail)apron(1.338,0,.36,2.721,.052,0xc8ae8c)
       }
       for(let sign of [-1,1]){
          const width=span-.203;
          apron(atEnd+.651,sign*width,1.298,.109,.053,0xe6ca98,-1);
          for(let j=0;j<3;j++)rect(atEnd+.321+j*.315,sign*width,.057,.152,.059,light,-1,1)
       }
       if(!trail){
          const centre=point(-.906,0,.059),p=(j,w,y)=>point(-.906+w*sin(j*PI/6),w*cos(j*PI/6),y);
          for(let i=0;i<12;i++){
             paving(kit,centre,p(i,.927,.059),p(i+1,.927,.059),centre,i%2?0xbda17e:0xcbaa82,-3);
             paving(kit,p(i,.927,.061),p(i+1,.927,.061),p(i+1,1.023,.061),p(i,1.023,.061),0xe3cf99)
          }
       }
       e.walk40=trail?'trail':'garden'
    }
    if(park){
       const count=w>9?4:3,span=(2*lane-.48)/count;
       apron(1.003,0,5.55,2*lane,.082,0x617070,-2);
       apron(5.043,0,2.522,2*lane+.35,.067,0xd6d6c9);
       apron(3.882,0,.162,2*lane+.22,.073,paint,-1);
       // The wheel stops sit on a subtly darker drainage course.
       apron(3.134,0,.507,2*lane-.311,.089,0x515c5b,-2);
       for(let sign of [-1,1]){
          apron(4.713,sign*(lane-.334),.211,.452,.084,light,-1,1);
          apron(1.003,sign*(lane+.085),5.557,.131,.098,granite,-1)
       }
       e.bays40=count;
       for(let i=0;i<=count;i++)rect(1.005,(i-count*.5)*span,5.47,.086,.098,paint);
       for(let i=0;i<count;i++){
          const f=(i+.5-count*.5)*span;
          // Inlaid T-head at the mouth and amber reflector each side.
          rect(-1.643,f,.097,span*.515,.101,ivory,-1);
          for(let j of [-1,1])rect(-1.643,f+j*span*.365,.117,.134,.104,gold,-1,1);
          unit(3.129,f,.223,span*.614,.082,.117,dark,'stair');
          for(let j of [-1,1])rect(3.129,f+j*.288,.228,.217,.201,gold)
       }
    }else if(!trail){
       if(garden){
          const v=(code%2?1:-1)*min(2.18,lane-.96);
          for(let j of [-1,1])unit(1.56,v+j*.768,.534,.111,.025,.415,dark,'post');
          for(let j=0;j<4;j++)unit(1.329+j*.139,v,.124,2.047,.448,.057,0xb17f51);
          for(let j=0;j<2;j++)unit(1.835,v,.104,2.047,.632+j*.184,.136,0xa27049);
          for(let j of [-1,1])unit(1.823,v+j*.783,.106,.082,.442,.534,dark);
          wall(point(1.57,v-1.033,0),point(1.57,v+1.033,0),.741,q.G+.033,q.G+.978,'bench');
          if(typeof R8!=='undefined'&&R8.action&&typeof Trips!=='undefined'){
             const title=q.name+' · 街角花园';
             R8.action(X(.87,v),q.G,Z(.87,v),2.36,'花园长椅 · 坐一会儿',()=>{
                const yaw=atan2(h?-side:0,h?0:side);
                Trips.begin({kind:'townSeat',title,buttons:[
                   ['KeyF','拍照',()=>Trips.snapshot(title)],['KeyE','起身',()=>Trips.leave(),'main']],
                   tick(){Trips.status(title,'拖动环顾街景，按 F 留影。')},
                   lens(){const s=Trips.active;Trips.camera(X(1.51,v),q.G+1.536,Z(1.51,v),yaw+s.pan,s.tilt-.087,66)}
                })
             },()=>!state.travel,-.44)
          }
          unit(1.73,-v,.83,1.83,.03,.341,0x907e62,'planter');
          unit(1.73,-v,.741,1.738,.371,.037,0x475738);
          // A shallow fan leads around the bench and joins the two
          // pedestrian lines without encroaching on the seat or the well.
          if(r.j&&!short&&section)for(let k of [-1,1]){
             const [centre,spread]=SlowStreets10.shape(section,r[e.prop]-4.12*side);
             const a=side*(h?1:-1)*centre+k*(spread-.56),b=k*(lane-.66);
             const turn=(j,s)=>{
                const f=j*.2,t=f*f*(3-2*f),v=a+(b-a)*t+k*.318*sin(PI*f);
                return point(-4.12+4.728*f,v+s*(.486+.138*f),.033)
             };
             for(let j=0;j<5;j++)levels(turn(j,-1),turn(j,1),turn(j+1,1),turn(j+1,-1),0xbdaa89,h?-3:-4)
          }
          for(let j=-1;j<=1;j++){
             const [x,y,z]=point(1.73,-v+.55*j,.391);
             q.verge40?.tuft(x,y,z,.558+.077*cos(j*2+code),code+j+3,true)
          }
       }else{
          // Furnished passenger pickup: two illuminated bollards and a
          // chamfered inset stripe immediately outside the crossing.

          if(typeof R8!=='undefined'&&R8.action&&typeof Trips!=='undefined'){
             R8.action(X(1.36,0),q.G,Z(1.36,0),3.45,'下客区 · 本区导览',
                ()=>Boroughs10.guide(q),()=>!state.travel,-.71)
          }
          for(let v of [-lane+.42,lane-.42]){
             unit(1.09,v,.16,.16,.027,.719,dark,'post');
             unit(1.09,v,.183,.183,.732,.119,light)
          }
       }
    }
    // A P, pedestrian chevron or trail blaze on both faces of the post.
    const u=trail?-1.32:park?5.91:garden?2.658:2.765;
    const v=trail?(e.lake?.913:!r.j?23.54:lane-.52):-(lane-.154);
    if(r.j&&!e.lake){
       // Plant the outer returns at ground level. The signed entrance,
       // four accessible approaches and both established tree pits stay clear.
       for(let k of [-1,1])for(let j=0;j<4;j++){
          const u=-.536-j*.879,v=k*(w-.528+.095*cos(j*2+code));
          if(trail||abs(r.grade(r[e.prop]+side*u)-q.G)>.084)continue;
          const [x,y,z]=point(u,v,.02);
          q.verge40?.tuft(x,y,z,.431+.073*sin(code+j),code+j)
       }
    }
    const ink=park?0x276191:trail||garden?0x316851:trim;
    unit(u,v,.114,.114,.008,2.347,dark,'post');
    unit(u,v,.168,.861,1.766,.828,ink,'sign');
    for(let t of [-1,1]){
       const stripe=(y,b,d,h)=>unit(u+t*.091,v-t*b,.019,d,y,h,paint);
       if(park){
          stripe(1.891,-.162,.09,.581);
          for(let y of [2.129,2.388])stripe(y,.02,.351,.084);
          stripe(2.169,.156,.085,.234)
       }else if(trail||garden){
          stripe(1.874,0,.086,.211);
          for(let j=0;j<4;j++)stripe(2.026+.108*j,0,.511-.119*j,.109)
       }else{
          stripe(2.044,0,.519,.179);
          stripe(2.221,0,.365,.125);
          for(let sign of [-1,1])stripe(1.94,.159*sign,.106,.131)

       }
    }
    kit.box(X(u, v),q.G+2.598,Z(u,v),h?.244:.91,.057,h?.91:.244,light,-1,1)
 }
 for(let e of ends)terminal(e);
 // The original pavement planting wells do not float in the new grass.
 for(let b of data.beds){
    let lo=groundY(b.x,b.z),hi=lo;
    for(let dx of [-.871,.871])for(let dz of [-.871,.871]){
       const h=groundY(b.x+dx,b.z+dz);lo=min(lo,h);hi=max(hi,h)
    }
    // A well straddling the road end still rests on the pavement.
    for(const r of q.streets){
       const j=r.orientation?b.x:b.z;
       if(j>=r.a-.886&&j<=r.b+.886&&abs((r.orientation?b.z:b.x)-r.cross-r.bend(j))<r.width*.5+.87)
          hi=max(hi,(r.grade?.(j)??q.G)-.019)
    }
    b.baseY=hi+.019;
    box(b.x,lo-.108,b.z,1.742,b.baseY-lo+.15,1.742,0x988870,'slab');
    kit.horizontal(b.x,b.baseY+.049,b.z,1.537,1.537,0x665744,-2)
 }
 for(let link of links){
   const list=link.row,contact=sheet(.644),w=link.width*.5;
   for(let j=0;j+1<list.length;j++){
     const p=list[j],t=list[j+1];
     // The tangent cuts belong to the elbow above. A straight deck
     // through this square would leave contacts over the planted corners.
     if(j<link.a.elbow40.cut||list.length-2-j<link.b.elbow40.cut)continue;
     const deck=[at(p,-lane),at(t,-lane),at(t,lane),at(p,lane)];
     contact(...deck);
     face(...deck,asphalt,-2);
     past.face(...deck,0x808c89);
     ribbon(p,t,-.088,.088,.017,gold);
     for(let side of [-1,1]){
        const s=side>0?p:t,e=side>0?t:p,edge=side*w,v=lane*side;
        const inner=min(edge,v),outer=max(edge,v);
        const walk=[at(p,inner,.041),at(t,inner,.041),at(t,outer,.041),at(p,outer,.041)];
        contact(...walk);
        for(const target of [kit,past]){
           target.face(...walk,concrete,-3);
           target.face(at(s,v),at(e,v),at(e,v,.041),at(s,v,.041),trim)
        }
        ribbon(p,t,side*(lane-.173)-.06,side*(lane-.173)+.06,.017,paint);
        face(at(s,edge,.041),at(e,edge,.041),at(e,edge,-.644),at(s,edge,-.644),trim);
        if(max(s.h,e.h)<.24)continue;
        const outside=side*(w-.068),inside=side*(w-.261);
        const l=at(s,outside,1.061),r=at(e,outside,1.061);
        face(l,r,at(e,outside,-.181),at(s,outside,-.181),trim);
        face(at(e,inside,1.061),at(s,inside,1.061),at(s,inside,.031),at(e,inside,.031),dark);
        // Inset the cap toward the deck on both mirrored parapets.
        const lipA=edge-side*.277,lipB=edge+side*.016;
        ribbon(p,t,min(lipA,lipB),max(lipA,lipB),1.062,concrete);
        face(at(e,inside-side*.014,.927),at(s,inside-side*.014,.927),at(s,inside-side*.014,.856),at(e,inside-side*.014,.856),light,-1,1);
        // Return both exposed ends of the hollow parapet to the deck.
        // The end marker sits inside its existing 390 mm solid footprint.
        for(const [row,other]of [[s,e],[e,s]]){
           const index=row===p?j:j+1,near=list[index+(row===p?-1:1)];
           if(near&&max(row.h,near.h)>=.24)continue;
           const len=hypot(row.x-other.x,row.z-other.z);
           const cap=(v,h,d=0)=>{
              const a=at(row,v,h);a[0]+=(row.x-other.x)*d/len;a[2]+=(row.z-other.z)*d/len;return a
           };
           const end=(u,v,h,l,c,lamp=0)=>{
              const a=cap(u,h,lamp*.004),b=cap(u,l,lamp*.004),f=cap(v,l,lamp*.004),g=cap(v,h,lamp*.004);
              face(a,b,f,g,c,-1,lamp);face(g,f,b,a,c,-1,lamp)
           };
           end(inside,outside,.041,1.061,trim);
           end(inside+.021*side,outside-.021*side,.413,.847,gold,1)
        }
        wall(l,r,.39,min(s.y,e.y)-.251,max(s.y,e.y)+1.065,'rail')
     }
     if(max(p.h,t.h)>.026){
       face(at(p,w,-.644),at(t,w,-.644),at(t,-w,-.644),at(p,-w,-.644),0x697573);
       past.face(at(p,w,-.644),at(t,w,-.644),at(t,-w,-.644),at(p,-w,-.644),dark)
     }
   }
 }
 const piers=data.piers=[];
 for(let b of bridges)for(let side of [-1,1]){
    const target=b.length*.5+31.4*side;
    const p=b.row.reduce((best,a)=>abs(a.s-target)<abs(best.s-target)?a:best);
    if(p.h<2.35)continue;
    piers.push(p);
    const bottom=q.y+min(-.52,p.low-.54),top=p.y-.648;
    const X=p.x,Z=p.z;
    box(X,bottom,Z,2.78,.811,2.78,concrete,'pier');
    box(X,bottom+.694,Z,1.538,top-bottom-.761,1.538,0xabafa6,'pier');
    const angle=atan2(p.nx,p.nz)*180/PI;
    function head(w1,w2,h1,h2,c){
       const atHead=(sign,half,h)=>[X+p.nx*half+p.nz*sign,top+h,Z+p.nz*half-p.nx*sign];
       const base=[[-1,-1],[-1,1],[1,1],[1,-1]];
       const ring=(i,w,h)=>atHead(base[i][0],w*base[i][1],h);
       for(let i=0;i<4;i++){
          let j=(i+1)%4;
          face(ring(i,w1,h1),ring(j,w1,h1),ring(j,w2,h2),ring(i,w2,h2),c)
       }
       solid(X,Z,2,2*w2,angle,top+h1,top+h2,'beam')
    }
    head(.825,4.928,-2.084,-.45,0x9daaa5);
    head(4.928,5.063,-.45,.296,trim);
    past.box(X,bottom,Z,2.116,top-bottom,2.116,0xadb8b4)
 }
 // A flared recess on the woodland side holds a slatted bench outside
 // the walking line. Footings, seat and backrest are one solid obstacle.
 const inlay=q.index%4,deck=[0xb79674,0x987054,0xada69a,0x9a7661][inlay];
 const seam=[0x927551,0x40535a,0x597174,0xa29378][inlay];
 for(const route of data.walks){
   const {walk}=route,contact=sheet(.196);
   for(let i=1;i<walk.length;i++){
      const p=walk[i-1],t=walk[i],a=at(p,-p.w),b=at(t,-t.w),c=at(t,t.w),d=at(p,p.w);
      contact(a,b,c,d);
      face(a,b,c,d,i%4?deck:deck+0x030201,-3);
      past.face(a,b,c,d,deck);
      for(let sign of [-1,1]){
         const s=sign>0?p:t,e=sign>0?t:p;
         face(at(s,s.w*sign),at(e,e.w*sign),at(e,e.w*sign,-.58),at(s,s.w*sign,-.58),0x69543d);
         if(!route.spur||i>2)face(at(s,(s.w-.111)*sign,.021),at(e,(e.w-.111)*sign,.021),at(e,e.w*sign,.021),at(s,s.w*sign,.021),seam);
         if(!route.spur&&i%8===2&&abs(i-30)>4){
            const [x,y,z]=at(p,(p.w-.139)*sign);
            box(x,y,z,.127,.632,.127,dark,'post');
            kit.box(x,y+.621,z,.144,.104,.144,light,-1,1)
         }
      }
   }
   if(route.spur)continue;
   const c=walk[30],n=c.nx,m=c.nz;
   const point=(x,h,z)=>[c.x-m*x+n*z,c.y+h,c.z+n*x+m*z];
   const beam=(x,h,z,w,d,t,col)=>{
      const ring=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>point(x+w*u*.5,h,z+d*v*.5));
      const cap=ring.map(([X,Y,Z])=>[X,Y+t,Z]);
      for(let j=0;j<4;j++){const k=(j+1)%4;face(ring[j],ring[k],cap[k],cap[j],col)}
      face(...cap,col)
   };
   for(let k of [-1,1]){
      beam(k*.817,-.317,2.114,.117,.46,.761,dark);
      beam(k*.817,.37,2.356,.087,.091,.638,dark)
   }
   for(let j=0;j<4;j++)beam(0,.423,1.922+.128*j,2.177,.109,.06,0xc88c56);
   for(let j=0;j<3;j++)beam(0,.593+.144*j,2.354,2.177,.077,.123,0xb77e4e);
   wall(point(-1.09,0,2.132),point(1.09,0,2.132),.61,c.y-.29,c.y+1.031,'bench')
 }
 q.verge40?.finish();
};
// A scooter is longer than the walking capsule. On a sloping two-sided
// skin, the uphill tyre must test at ITS contact height. Never lift the
// player's origin, skip a blocker, or accept a second-storey jump.
TownWays10.tyre=function(x,z,y){
 const h=Skins10.support(x,z,y+.155,.166,y);
 if(!(h>y&&h-y<=.155))return false;
 if(!TownWays10.reserved(x,z,0)&&!(typeof Elevated10!=="undefined"&&Elevated10.reserved(x,z,.42))){
    const q=partial9.boroughs?.districtAt(x,z);
    if(!q)return false;
    const street=q.streets.some(r=>{
       if(!r.graded)return false;
       const t=r.orientation?x:z;
       return t>=r.a&&t<=r.b&&Math.abs((r.orientation?z:x)-r.cross-r.bend(t))<r.width*.5&&Math.abs(h-r.grade(t))<.014
    });
    // The last metres to a shop form a separate sloping slab. Match
    // its narrow side and interpolated height, never a nearby roof.
    if(!street&&!q.buildings.some(b=>{
       const dx=x-b.x,dz=z-b.z,t=dx*b.s+dz*b.c,a=b.d+1.73,e=b.dist-.796;
       if(t<a-.166||t>e+.166||Math.abs(dx*b.c-dz*b.s)>3.431)return false;
       const u=Math.min(1,Math.max(0,(t-a)/(e-a)));
       return Math.abs(h-(b.G+.018+(b.kerb-b.G-.009)*u))<.014
    }))return false
 }
 const contact=solidAtFoot(x,z,h,.166,1.22);
 if(!contact)return true;
 return contact.kind==='slab'&&contact.bottom<h+.012&&contact.top<=Math.min(y+.155,h+.036)&&
   !solidAtFoot(x,z,contact.top,.166,1.22)
};

// Optional parcel-planner hook for enlarged buildings. Test a candidate
// before allocating the address, so a different setback can be tried.
TownWays10.lotFits=function(q,b){
 const {abs,hypot}=Math;
 const outerX=abs(b.x-q.x)+b.rx,outerZ=abs(b.z-q.z)+b.rz;
 if(q.key==='pier'&&b.z<q.z&&outerZ>204&&hypot(outerX/q.w,outerZ/q.d)>.838)return false;
 for(const r of q.streets){
    const h=r.orientation,s=h?b.x:b.z,k=h?b.z:b.x;
    const w=(h?b.rx:b.rz)+1.79,v=(h?b.rz:b.rx)+1.79;
    if(s-w>=r.a&&s+w<=r.b)continue;
    if(abs(k-r.cross)<v+r.width*.5)return false
 }
 return true
};
