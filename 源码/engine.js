// Horizontal broad phase. The narrow phase tests a circle against each oriented
// rectangle, then checks the body's vertical interval. The grid is independent
// of rendering detail, camera position, shadow passes and instance culling.
const walls=new Map(),floors=new Map(),surfaces=[],ticks=[],acts=[],spots=[],people=[];
const spotIndex10=new Map();
const P={x:3,y:1.62,z:-24.6,yaw:Math.PI-.12,pitch:-.075};
const village=['suite','falls','spring','park','paddle','tea'];
const state={room:null,seat:0,peer:null,latest:0,ping:0,joined:false,look:false,pitchLock:false,ride:null,started:false,dark:false,chat:'',chatUntil:0,chatId:'',wave:0,time:0,netTime:0,speed:0,progress:false,boat:false,swim:false,stopping:false,clicked:false,nowSpot:'',nav:'',noticeUntil:0,seen:new Set(),modal:'',hud:true,keyboard:false,firstMove:0,toastQueue:[],night:0,reset:0,nearest:null,noLock:false,menuBefore:'',localPrevScreen:false,
 travel:'',sky:1,third:false,localAvatar:false,airborne:false,warp:0,bank:0,autoLand:false,climbing:false};
const bodyRadius=.266,bodyHeight=1.822,stepLimit=.428,blank=[],bounds=[];
const locKey=(x,z)=>(Math.floor(x/5)+2048)*4096+Math.floor(z/5)+2048;
function addRect(table,x,z,w,d,angle,bottom,top,kind,track=false){
 const a=angle*rad,c=cos(a),s=sin(a),r={x,z,w:w/2,d:d/2,c,s,bottom,top,kind};
 const rx=abs(r.w*c)+abs(r.d*s)+1.29,rz=abs(r.w*s)+abs(r.d*c)+1.29;
 if(table===walls)bounds.push(r);
 if(track)r.cells=[];
 for(let i=Math.floor((x-rx)/5);i<=Math.floor((x+rx)/5);i++)for(let j=Math.floor((z-rz)/5);j<=Math.floor((z+rz)/5);j++){
  const k=(i+2048)*4096+j+2048,bucket=table.get(k);
  if(bucket)bucket.push(r);else table.set(k,[r]);
  if(track)r.cells.push(k)
 }
 return r
}
// Runtime buildings keep exactly the cell memberships created on insertion.
// Disposing a lot never removes another building's collider.
function liveBlock(...box){
 const r=addRect(walls,...box,true);
 return ()=>{
  for(let k of r.cells){const c=walls.get(k);if(!c)continue;
    const i=c.indexOf(r);if(i>=0)c.splice(i,1);if(!c.length)walls.delete(k)
  }
  const i=bounds.indexOf(r);if(i>=0)bounds.splice(i,1);r.cells=[]
 }
}
function permitted9(x,y,z){
 return (!partial9.residence104||partial9.residence104.allowed(x,y,z))&&(!partial9.resort||partial9.resort.allowedAt(x,y,z))&&(!partial9.plots||partial9.plots.allowed(x,y,z))
}
function hit(r,x,z,pad=0){
 // A shoe rests on the step under its centre. The full capsule radius
 // would put it on the next stair for almost the entire travel cycle.
 if(r.tread)return abs(x-r.x)<=r.w+pad&&abs(z-r.z)<=r.d+min(.004,pad);
 const dx=x-r.x,dz=z-r.z,U=dx*r.c-dz*r.s,Z=dx*r.s+dz*r.c;
 const u=max(0,abs(U)-r.w),v=max(0,abs(Z)-r.d);
 // Convex cutouts are the very same polygons used to triangulate the
 // floor. A capsule wholly within a void has no contact with the slab.
 if(r.profile&&!r.profile(U,Z,pad))return false;
 if(r.apertures&&u*u+v*v<=pad*pad){
   for(const a of r.apertures)if(abs(U-a.x)<a.rx&&abs(Z-a.z)<a.rz&&
     a.edges.every(e=>(U-e.x)*e.nx+(Z-e.z)*e.nz>pad-1e-7))return false
 }
 const e=r.rim10;if(!e)return u*u+v*v<=pad*pad;
 if(u*u+v*v>pad*pad+1e-12)return false;
 // Exact disc vs trapezoid. Clamp to the end cross-section first,
 // then project onto the finite flank, including its two corners.
 const X=U*e.hand,Y=Z+.5*e.d,t=clamp(Y/e.d,0,1);
 const left=X<e.l+t*e.dl;
 if(!left&&X<=e.r+t*e.dr)return abs(Z)<=.5*e.d+pad+1e-9;
 const a=X-(left?e.l:e.r),b=left?e.dl:e.dr;
 const k=clamp((a*b+Y*e.d)/(b*b+e.d*e.d),0,1);
 return (a-b*k)**2+(Y-e.d*k)**2<=pad*pad+1e-12
}
// Short interaction rays use the collision grid, not the scene graph.
// Evaluate them in the player's frame so a follow camera behind the
// player never enables a conversation over the player's shoulder.
const Interaction10=(()=>{
 const {min,max,abs,floor,sin,cos,tan}=Math;
 const structuralKinds=new Set(['wall','outer','glass','window','partition','shopFront','roomWall','shaft',
     'slab','door','gate','doorPocket10','doorDrive10','pier']);
 // Clip the entire 3-D segment in collider coordinates. A handful of
 // evenly spaced samples misses thin panes, especially at a corner.
 function cuts(x,y,z,dx,dy,dz,w,bottom,top,d,rim,holes){
    let lo=.0001,hi=.9999,a,b;
    if(abs(dx)<1e-9){if(abs(x)>w)return false}
    else{
       a=(-w-x)/dx;b=(w-x)/dx;
       lo=max(lo,min(a,b));hi=min(hi,max(a,b));if(lo>hi)return false
    }
    if(abs(dz)<1e-9){if(abs(z)>d)return false}
    else{
       a=(-d-z)/dz;b=(d-z)/dz;
       lo=max(lo,min(a,b));hi=min(hi,max(a,b));if(lo>hi)return false
    }
    if(abs(dy)<1e-9){if(y<bottom||y>top)return false}
    else{
       a=(bottom-y)/dy;b=(top-y)/dy;
       lo=max(lo,min(a,b));hi=min(hi,max(a,b));if(lo>hi)return false
    }
    if(holes){
       // Only reject a convex cut-out when BOTH clipped endpoints
       // stay inside it, including the end nearest the observer.
       holes: for(const a of holes){
          for(const e of a.edges){
             const p=(x-e.x)*e.nx+(z-e.z)*e.nz,q=dx*e.nx+dz*e.nz;
             if(p+min(lo*q,hi*q)<=-1e-7)continue holes
          }
          return false
       }
    }
    if(!rim)return true;
    // Asymmetric façades are registered as oriented trapezoids.
    const t=.5+z/rim.d,u=dz/rim.d;
    for(let side=0;side<2;side++){
       const h=side?rim.r+rim.dr*t-x*rim.hand:x*rim.hand-rim.l-rim.dl*t;
       const k=side?rim.dr*u-dx*rim.hand:dx*rim.hand-rim.dl*u;
       if(abs(k)<1e-9){if(h<0)return false}
       else if(k>0)lo=max(lo,-h/k);
       else hi=min(hi,-h/k)
    }
    return lo<=hi
 }
 const grid=new Map(),cell=(i,j)=>i*8192+j;
 let entries=null,used=0,reach=0;
 function publicDoors(x,y,z,dx,dy,dz){
    const api=partial9.doors10;
    if(!api)return false;
    if(entries!==api.all||used!==api.all.length){
       entries=api.all;used=entries.length;reach=0;grid.clear();
       for(const door of entries){
          const k=cell(floor(door.x/16),floor(door.z/16));
          let list=grid.get(k);if(!list)grid.set(k,list=[]);
          list.push(door);
          reach=max(reach,door.half+door.pitch+abs(door.track)+1.1)
       }
    }
    const left=floor((x+min(0,dx)-reach)/16),right=floor((x+max(0,dx)+reach)/16);
    const near=floor((z+min(0,dz)-reach)/16),far=floor((z+max(0,dz)+reach)/16);
    for(let i=left;i<=right;i++)for(let j=near;j<=far;j++){
       const rows=grid.get(cell(i,j));if(!rows)continue;
       for(const r of rows){
          if(y+max(0,dy)<r.y||y+min(0,dy)>r.y+r.h)continue;
          const a=x-r.x,b=z-r.z,u=a*r.c-b*r.s,v=a*r.s+b*r.c;
          const U=dx*r.c-dz*r.s,V=dx*r.s+dz*r.c;
          if(abs(u)>r.half+r.pitch+abs(U)+.3||abs(v-r.track)>abs(V)+.98)continue;
          for(let n=0;n<r.n;n++){
             const a=api.motion(r,1,n),z=v-api.depth(r,n);
             for(let s=-1;s<=1;s+=2){
                if(cuts(u-s*a,y,z,U,dy,V,r.pitch*.5,r.y+.04,r.y+r.h,.027))return true;
                if(!n&&cuts(u-s*(a-.5*r.pitch+.139),y,z,U,dy,V,.029,r.y+.746,r.y+1.632,.098))return true
             }
          }
       }
    }
    return false
 }
 function lotDoors(x,y,z,dx,dy,dz){
    if(!partial9.plots)return false;
    for(const b of Land9.buildings.values()){
       const {x:X,z:Z,f}=b.slot,leaves=b.unit.gates?.specs;
       if(!leaves||abs(x-X)>15+abs(dx)||abs(z-Z)>15+abs(dz))continue;
       const h=y-Land9.y0;
       for(const g of leaves){
          if(h+max(0,dy)<g.y||h+min(0,dy)>g.y+g.h)continue;
          const a=(x-X)*f-g.x,l=(z-Z)*f-g.z;
          const u=a*g.nz-l*g.nx,v=a*g.nx+l*g.nz;
          const U=(dx*g.nz-dz*g.nx)*f,V=(dx*g.nx+dz*g.nz)*f;
          if(abs(u)>g.w*2+abs(U)+.16||abs(v)>abs(V)+.31)continue;
          const t=g.open*g.open*(3-2*g.open);
          for(const p of g.parts){
             if(cuts(u-p.start-p.travel*t,h,v-p.v,U,dy,V,.5*p.W,p.Y-.5*p.H,p.Y+.5*p.H,.5*p.D))return true
          }
       }
    }
    return false
 }
 function clear(x,y,z,u,v,w,structural=false){
    const dx=u-x,dy=v-y,dz=w-z;
    if(!Number.isFinite(dx+dy+dz)||abs(dx)>32||abs(dz)>32)return false;
    const left=floor(min(x,u)/5),right=floor(max(x,u)/5);
    const near=floor(min(z,w)/5),far=floor(max(z,w)/5);
    for(let i=left;i<=right;i++)for(let j=near;j<=far;j++){
       const list=walls.get(locKey(5*i,5*j));if(!list)continue;
       for(const r of list){
          if(r.bottom>max(y,v)||r.top<min(y,v))continue;
          if(structural&&!r.rim10&&!structuralKinds.has(r.kind))continue;
          const a=x-r.x,b=z-r.z,c=r.c,s=r.s;
          if(cuts(a*c-b*s,y,a*s+b*c,dx*c-dz*s,dy,dx*s+dz*c,r.w,r.bottom,r.top,r.d,r.rim10,r.apertures))return false
       }
    }
    return !publicDoors(x,y,z,dx,dy,dz)&&!lotDoors(x,y,z,dx,dy,dz)
 }
 // An NPC may be looking away or seated. Aim at a visible part of
 // their head or upper chest, respecting vertical, portrait and zoom FOV.
 function aim(x,z,low,high,fixed){
    const dx=x-P.x,dz=z-P.z,sy=sin(P.yaw),cy=cos(P.yaw);
    const forward=dx*sy-dz*cy,side=abs(dx*cy+dz*sy);
    if(forward<=.01||side>forward*.776+.089)return false;
    const c=cos(P.pitch),s=sin(P.pitch),eye=P.y+1.59;
    const y=clamp(eye+forward*s/max(.105,c),low,high);
    const along=forward*c+(y-eye)*s;
    const screen=tan(clamp(cam.fov,12,92)*PI/360);
    if(along<=.01||side>screen*cam.aspect*along+.078||abs((y-eye)*c-forward*s)>screen*along+.073)return false;
    if(!clear(P.x,eye,P.z,x,y,z,fixed))return false;
    if(!fixed){
       // Moving vehicles and the mountain have their own collision
       // solvers. Static solids and sliding panels are already exact.
       const n=Math.ceil(forward/.657);
       for(let j=1;j<n;j++){
          const k=j/n;
          const r=solidAtFoot(P.x+k*dx,P.z+k*dz,eye+(y-eye)*k,.018,.033,false);
          if(typeof r==='string')return false
       }
    }
    return true
 }
 function person(p,head){
    return abs(P.y-p.y)<=1.075&&aim(p.x,p.z,p.y+head-.361,p.y+head+.078,false)
 }
 function entrance(p,f){
    const x=p.x+clamp(P.x-p.x,-1.35,1.35);
    return abs(P.y-p.y)<1.05&&aim(x,p.z-f*3.71,p.y+.37,p.y+2.41,true)
 }
 function post(p){
    return abs(P.y-p.y)<1.05&&aim(p.x,p.z,p.y+.211,p.y+1.293,true)
 }
 function plot(p){
    return abs(P.y-p.y)<1.05&&((P.x-p.x)**2+(P.z-p.z)**2<.25||aim(p.x,p.z,p.y+.033,p.y+1.532,true))
 }
 function access(a){
    return clear(P.x,P.y+1.56,P.z,a.x,a.y+1.36,a.z,true)
 }
 function street(a){
    if(!access(a))return false;
    const b=partial9.boroughs?.lotAt(a.x,a.z,3.24);
    const r=b&&partial9.doors10?.byId.get('street'+b.index);
    // The public street directory is on the entry. Test its entire
    // span without making the lift, escalator or till target a pixel.
    if(!r||abs(a.y-r.y)>.31||hypot(r.x-a.x,r.z-a.z)>1)return true;
    const u=clamp((P.x-r.x)*r.c-(P.z-r.z)*r.s,-1.61,1.61);
    const x=r.x+r.c*u,z=r.z-r.s*u;
    return hypot(P.x-x,P.z-z)<.098||aim(x,z,r.y+.39,r.y+2.56,true)
 }
 function valid(a){
    if(a.range!==undefined&&hypot(a.x-P.x,a.y-P.y,a.z-P.z)>a.range)return false;
    if(a.when&&!a.when())return false;
    return !a.reach10||a.reach10(a)
 }
 return {person,entrance,post,plot,access,street,valid,clear}
})();


function block(x,z,w,d,angle=0,bottom=-2,top=5.2,kind='wall'){return addRect(walls,x,z,w,d,angle,bottom,top,kind)}
function floorArea(x,z,w,d,angle,y){addRect(floors,x,z,w,d,angle,y,y,'floor')}
// Two-sided, sloping or irregular sheets. Each layer is a single height
// surface, sampled on the same face diagonals as R8.model.face. A point
// inside a triangle always wins over a neighbouring edge. At an outer lip
// only the closest point within the requested foot radius can support it.
const Skins10=(()=>{
 // A cell holds triangle IDs. Each local triangle needs only ten doubles,
 // shared by all cells that it crosses. Keep the last page writable so even
 // tiny ramps and public stairs share an allocation. The render mesh, the
 // winding and the full precision of the old barycentric test are unchanged.
 const cells=new Map(),pages=[];
 let count=0;
 function create(x0,y0,z0,depth){
   const sheet={depth},local=new Map();
   function tri(a,b,c){
     const x=x0+a[0],y=y0+a[1],z=z0+a[2];
     const dx=b[0]-a[0],dz=b[2]-a[2],dy=b[1]-a[1],ex=c[0]-a[0],ez=c[2]-a[2],ey=c[1]-a[1];
     const det=dx*ez-dz*ex;if(abs(det)<1e-9)return;
     const lo=x+min(0,dx,ex),hi=x+max(0,dx,ex),back=z+min(0,dz,ez),front=z+max(0,dz,ez);
     const id=count++,j0=(id&2047)*10;
     if(!j0)pages.push(new Float64Array(20480));
     const buf=pages[id>>>11];
     buf[j0]=x;buf[j0+1]=y;buf[j0+2]=z;
     buf[j0+3]=dx;buf[j0+4]=dy;buf[j0+5]=dz;
     buf[j0+6]=ex;buf[j0+7]=ey;buf[j0+8]=ez;buf[j0+9]=1/det;
     for(let i=Math.floor((lo-1)/5);i<=Math.floor((hi+1)/5);i++)
     for(let j=Math.floor((back-1)/5);j<=Math.floor((front+1)/5);j++){
       const k=locKey(i*5,j*5);
       let faces=local.get(k);
       if(faces)faces.push(id);
       else{
         faces=[id];local.set(k,faces);
         const layer={sheet,faces},bucket=cells.get(k);
         if(bucket)bucket.push(layer);else cells.set(k,[layer])
       }
     }
   }
   return (a,b,c,d)=>{tri(a,b,c);if(d)tri(a,c,d)}
 }
 function sample({sheet,faces},x,z,r){
   if(sheet.x===x&&sheet.z===z&&sheet.r===r)return sheet.h;
   let h=-Infinity,best=r*r+1e-10;
   function edge(u,v,y,du,dv,dy){
     const l=du*du+dv*dv;
     if(l<1e-14)return;
     const t=clamp((u*du+v*dv)/l,0,1),d=(u-t*du)**2+(v-t*dv)**2;
     if(d<best){best=d;h=y+dy*t}
   }
   for(const id of faces){
     const g=pages[id>>>11],j=(id&2047)*10;
     const X=g[j],dx=g[j+3],ex=g[j+6];
     if(x<X+min(0,dx,ex)-r||x>X+max(0,dx,ex)+r)continue;
     const Z=g[j+2],dz=g[j+5],ez=g[j+8];
     if(z<Z+min(0,dz,ez)-r||z>Z+max(0,dz,ez)+r)continue;
     const Y=g[j+1],dy=g[j+4],ey=g[j+7],inv=g[j+9];
     const u=x-X,v=z-Z,a=(u*ez-v*ex)*inv,b=(v*dx-u*dz)*inv;
     if(a>=-1e-8&&b>=-1e-8&&a+b<=1.00000001){h=Y+a*dy+b*ey;break}
     edge(u,v,Y,dx,dz,dy);
     edge(u,v,Y,ex,ez,ey);
     edge(u-dx,v-dz,Y+dy,ex-dx,ez-dz,ey-dy)
   }
   sheet.x=x;sheet.z=z;sheet.r=r;sheet.h=h;return h
 }
 function support(x,z,limit,r,h){
   const layers=cells.get(locKey(x,z));if(!layers)return h;
   for(const layer of layers){
     const top=sample(layer,x,z,r);
     if(top<=limit&&top>h)h=top
   }
   return h
 }
 function underside(x,z,head,r,h){
   const layers=cells.get(locKey(x,z));if(!layers)return h;
   for(const layer of layers){
     const y=sample(layer,x,z,r)-layer.sheet.depth;
     if(y>=head-.011&&y<h)h=y
   }
   return h
 }
 function overlaps(x,z,foot,head,r){
   const layers=cells.get(locKey(x,z));if(!layers)return false;
   for(const layer of layers){
     const top=sample(layer,x,z,r);
     if(top>foot+.012&&top-layer.sheet.depth<head-.003)return true
   }
   return false
 }
 return {create,support,underside,overlaps}
})();
const inLagoon=Province.bounds;
function groundLevel(x,z,ref){
 for(let i=surfaces.length-1;i>=0;i--){let h=surfaces[i](x,z,ref);if(Number.isFinite(h))return h}
 let y=max(-1.16,groundY(x,z),Ridge.height(x,z),Cladding.top(x,z,ref),partial9.massif?.height(x,z)??-100,partial9.orchard?.height(x,z)??-100);
 for(let r of floors.get(locKey(x,z))||blank)if(y<r.top&&hit(r,x,z,.041))y=r.top;
 return y
}
// A slab contributes only below a player's step range. This keeps overlapping
// rooms, pools and the basement on distinct floors at the same horizontal point.
function surfaceAt(x,z,ref=P.y){
 let y=groundLevel(x,z,ref);
 for(let r of architecture.ramps){
  const dx=x-r.x,dz=z-r.z,u=dx*r.c-dz*r.s,v=dx*r.s+dz*r.c;
  if(abs(u)>r.r||v<-.035||v>r.l+.035)continue;
  const h=r.lo+(r.hi-r.lo)*clamp((v+.145)/r.l,0,1);
  if(h<=ref+stepLimit||h<.22&&ref<.4)y=h
 }
 for(let r of walls.get(locKey(x,z))||blank){
  if(r.kind==='slab'&&r.top>y&&r.top<=ref+stepLimit&&hit(r,x,z,.062))y=r.top
 }
 return Skins10.support(x,z,ref+stepLimit,.062,y)
}
function stoneTop(x,z,pad){
 if(x< -4870&&x> -5500&&z< -2850&&z> -3486)return partial9.scarp10?.top(x,z,pad)??-100;
 if(x> -119&&x<118||z> -21||z< -71)return -100;
 return rockBed.at(x,z,pad)
}
function solidAtFoot(x,z,y,radius=bodyRadius,height=bodyHeight,checkPeople=true){
 if(!inLagoon(x,z))return 'boundary';
 if(partial9.summitArt104?.contact(x,z,y,radius,height))return 'summitArt';
 if((partial9.lavaLedges?.height(x,z)??-180)>y+.035)return 'lava';
 if(x> -73&&x< -33&&partial9.wheelGuard?.(x,z,y,radius,height))return 'wheel';
 if(Skins10.overlaps(x,z,y,y+height,radius))return 'canopy';
 if(partial9.harbor?.contact(x,z,y,radius,height)||partial9.ferries?.contact(x,z,y,radius,height)||partial9.pearlCruise?.contact(x,z,y,radius,height))return 'ferry';
 if(partial9.traffic?.contact(x,z,y,radius,height)||partial9.road?.contact(x,z,y,radius,height)||partial9.greenway?.contact(x,z,y,radius,height)||partial9.liner?.contact(x,z,y,radius,height)||partial9.coastRide?.contact(x,z,y,radius,height)||partial9.riverRide?.contact(x,z,y,radius,height))return 'bus';
 if(partial9.passRoad?.contact(x,z,y,radius,height))return 'bus';
 if(partial9.incline?.contact(x,z,y,radius,height))return 'incline';
 if(!permitted9(x,y,z))return 'private';
 if(partial9.massif?.contains(x,z)&&!partial9.passRoad?.below(x,z,y)&&partial9.massif.mask(x,z,min(.24,radius))>max(1.797,y+.455))return 'slope';
 if(partial9.orchard&&partial9.orchard.mask(x,z,min(.24,radius))>max(1.797,y+.455))return 'slope';
 if(Ridge.within(x,z)&&(Ridge.mask(x,z,min(.205,radius))>max(1.74,y+.438)||Cladding.body(x,z,y,height)))return 'outcrop';
 for(let r of walls.get(locKey(x,z))||blank){
  if(y>=r.top-.012||y+height<=r.bottom+.003||!hit(r,x,z,radius))continue;
  if(r.kind==='stair'&&y+.268>=r.top)continue;
  return r
 }
 if(stoneTop(x,z,min(.23,radius))>y+.055)return 'rock';
 if(partial9.trees100?.guard(x,z,y,radius,height))return 'trunk';
 const other=state.peer;
 if(checkPeople&&other&&abs(other.y-y)<1.74&&other.mode!=='飞行翼'&&other.mode!=='休息'&&
    (other.x-x)**2+(other.z-z)**2<(radius+(other.boat?.43:.258))**2&&
    (other.x-x)**2+(other.z-z)**2<=(other.x-P.x)**2+(other.z-P.z)**2)return 'companion';
 if(checkPeople&&partial9.guests?.contact(x,z,y,radius))return 'visitor9';
 if(checkPeople&&partial9.plots?.visitorBlock(x,z,y,radius))return 'islander';
 if(checkPeople)for(let n of people){
  if(!n.act||y>n.act.y+1.79||y+height<n.act.y)continue;
  if((x-n.act.x)**2+(z-n.act.z)**2<(radius+.31)**2)return 'islander'
 }
 return null
}
function blocked(x,z,feet,pad=bodyRadius){return !!solidAtFoot(x,z,feet,pad)}
function supportAt(x,z,feet,radius=bodyRadius){
 let h=surfaceAt(x,z,feet),rock=stoneTop(x,z,min(.23,radius));
 if(rock<=feet+stepLimit)h=max(h,rock);
 // Sample the same shoulder of a steep face when landing and when walking.
 // Do not let a descending body end the frame embedded in the rock skin.
 if(Ridge.within(x,z)){
  const high=Ridge.mask(x,z,min(.205,radius));
  if(high>1.75)h=max(h,high-.021)
 }
 if(partial9.massif?.contains(x,z)&&!partial9.passRoad?.below(x,z,feet)){
  const hill=partial9.massif.mask(x,z,min(.216,radius));if(hill>1.69)h=max(h,hill-.018)
 }
 for(let r of walls.get(locKey(x,z))||blank){
  const allowance=r.kind==='slab'?stepLimit:r.kind==='stair'?.269:.021;
  if(r.top<=h||r.top>feet+allowance||!hit(r,x,z,radius))continue;
  h=r.top
 }
 return Skins10.support(x,z,feet+stepLimit,radius,h)
}
// A floorArea has no side volume. Keep a toe on its edge during take-off
// and landing, without widening floors for spawn, navigation or vehicles.
// The nearest point must still belong to that floor (pools override it).
function walkSupport10(x,z,y,radius){
 let h=supportAt(x,z,y,radius);
 if(state.travel||state.boat||h>=y+.001)return h;
 for(const r of floors.get(locKey(x,z))||blank){
  if(r.top<=h||r.top>y+.001||y-r.top>.295||!hit(r,x,z,.196)||hit(r,x,z,.041))continue;
  const dx=x-r.x,dz=z-r.z;
  const u=clamp(dx*r.c-dz*r.s,-r.w,r.w),v=clamp(dx*r.s+dz*r.c,-r.d,r.d);
  if(abs(groundLevel(r.x+r.c*u+r.s*v,r.z-r.s*u+r.c*v,y)-r.top)<.008)h=r.top
 }
 return h
}
function headroom(x,z,feet=P.y,radius=bodyRadius){
 let top=partial9.summitArt104?partial9.summitArt104.headroom(x,z,feet,radius,bodyHeight)+bodyHeight:1000;
 for(let r of walls.get(locKey(x,z))||blank)
  if(r.bottom>=feet+bodyHeight-.011&&r.bottom<top&&hit(r,x,z,radius))top=r.bottom;
 return min(Skins10.underside(x,z,feet+bodyHeight,radius,top)-bodyHeight,Cladding.headroom(x,z,feet,bodyHeight))
}
let stepPrep10=null,waterJump10=false;
// Two separate press edges can arrive before the same simulation frame.
// Keep the air press separate from the coyote-time/landing buffer.
const hop104={available:false,buffered:false,age:0,boost:0,takeoff:0,rail:null};
function resetHop104(){
 hop104.available=hop104.buffered=false;hop104.age=hop104.boost=hop104.takeoff=0;hop104.rail=null
}
let accumulatedRise=0,fall=0,viewY=P.y,velX=0,velZ=0,walkTime=0,tilt=0,grounded=true,grace=.1,jumpQueue=0,landingDip=0;
function stopMotion(){
 resetHop104();
 stepPrep10=null;waterJump10=false;accumulatedRise=0;fall=0;velX=0;velZ=0;jumpQueue=0;grace=0;grounded=true;
 state.airborne=false;state.speed=0;landingDip=0;tilt=0
}
function place(x,z,yaw=PI,pitch=-.04,foot=null){
 stopMotion();P.x=x;P.z=z;P.y=foot??surfaceAt(x,z,1.65);P.yaw=yaw;P.pitch=pitch;viewY=P.y;
 state.travel='';forcedView=null;state.autoLand=state.climbing=false;state.bank=0;state.boat=false;
 state.swim=P.y<-.12&&!game.subsea();state.warp++;state.nearest=null;
 if(typeof document!=='undefined'){const hint=document.getElementById?.('action');if(hint)hint.hidden=true}
}
function toast(msg,secs=3){
 $('toast').textContent=msg;$('toast').classList.add('up');state.noticeUntil=performance.now()+1000*secs
}
const sound={enabled:true,ctx:null,master:null};
try{sound.enabled=localStorage.getItem('twinberry.sound10')!=='off'}catch{}
function unlock(){
 if(!sound.enabled||!partial9.foley)return;
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)return;
 if(!sound.ctx){
    try{
       const ac=new Audio({latencyHint:'interactive'});
       const bus=ac.createGain(),limit=ac.createDynamicsCompressor();
       bus.gain.value=.443;
       limit.threshold.value=-13;limit.knee.value=9;limit.ratio.value=4;
       limit.attack.value=.004;limit.release.value=.181;
       bus.connect(limit).connect(ac.destination);
       partial9.foley.attach(ac,bus);
       sound.ctx=ac;sound.master=bus
    }catch(e){console.warn('暂时无法初始化岛上声音',e.message);return}
 }
 if(sound.ctx.state==='suspended'||sound.ctx.state==='interrupted')sound.ctx.resume().catch(()=>{})
}
function soundEnabled10(enabled){
 sound.enabled=!!enabled;
 if(sound.enabled)unlock();
 const ac=sound.ctx;
 if(ac){
    const gain=sound.master.gain,t=ac.currentTime;
    gain.cancelScheduledValues(t);gain.setValueAtTime(gain.value,t);
    gain.linearRampToValueAtTime(sound.enabled?.443:0,t+.045)
 }
 try{localStorage.setItem('twinberry.sound10',sound.enabled?'on':'off')}catch{}
 const control=$('audio');control.classList.toggle('muted',!sound.enabled);
 control.setAttribute('aria-pressed',String(sound.enabled));
 control.title=sound.enabled?'静音':'打开声音'
}
function tone(freq,duration=.23,volume=.08,offset=0){
 if(sound.enabled&&sound.ctx)partial9.foley?.cue(freq,duration,volume,offset)
}
function chime(){tone(659,.5,.14);tone(988,.67,.12,.105)}
function stamp(id,other=false){
 if(state.nav===id)state.nav='';if(state.seen.has(id))return;
 state.seen.add(id);if(state.nav===id)state.nav='';
 const p=spotIndex10.get(id);
 if(village.includes(id)){
  let n=village.filter(i=>state.seen.has(i)).length;if(!other||state.joined){chime();toast(n===village.length?'六枚岛印集齐了！去岬尖一起看晚霞吧。':(other?'同伴':'你')+'收集了「'+(p?.name||id)+'」　'+n+' / 6')}
 }
 if(id==='pair'&&!other){chime();toast('双人纪念 · 一起比心成功')}
 if(typeof renderStamps==='function')renderStamps()
}
const game={P,seen:state.seen,floor:floorArea,block,surface:f=>surfaces.push(f),subsea:()=>false,inside:(x=P.x,y=P.y,z=P.z)=>game.subsea(x,y,z)||!!partial9.indoor?.room(x,y,z),
 get dark(){return state.dark},get boating(){return state.boat},
 tick:f=>ticks.push(f),poi:(id,name,x,z,desc,r=5)=>{const p={id,name,x,z,desc,r};spots.push(p);if(!spotIndex10.has(id))spotIndex10.set(id,p);return p},
 action:(x,y,z,range,label,fn)=>{let a={x,y,z,range,label,fn};acts.push(a);return a},
 ride:(seconds,step,done,label)=>{if(state.ride)return;stopMotion();state.ride={seconds,step,done,label,t:0}},
 notice:toast,chime,stamp};
recorded.floors.forEach(r=>floorArea(...r));recorded.walls.forEach(r=>block(...r));

for(let {segments,width,kind} of groundRoutes){
 for(let i=1;i<segments.length;i++){
  let a=segments[i-1],b=segments[i],x=(a.x+b.x)/2,z=(a.z+b.z)/2;
  if(a.under&&b.under)continue;
  floorArea(x,z,width+.02,hypot(a.x-b.x,a.z-b.z)+.14,Math.atan2(b.x-a.x,b.z-a.z)/rad,(a.y+b.y)/2)
 }
}
// Steps down to the small craft float.
for(let j=0;j<8;j++)floorArea(25.75-j*.37,31,.39,2.38,0,1.976-j*.208);
floorArea(21.97,31,2.55,5.77,0,.51);floorArea(17,54,10,7,-18,.518);
for(let [x,z,w,d,r] of recorded.pools){
 const c=cos(r*rad),s=sin(r*rad);
 game.surface((px,pz)=>{let u=(px-x)*c-(pz-z)*s,v=(px-x)*s+(pz-z)*c;if(abs(u)>w/2||abs(v)>d/2)return null;
 return 2.17-.91*clamp(min(w/2-abs(u),d/2-abs(v)),0,1)})
}

const beachS=byId.F;
// The view follows the centreline used to tessellate the curved flume.
game.action(107.85,levels.slide,-38.74,3.5,'滑进戏水池',()=>{
 const initial={...P},path=architecture.flume,cv=new T.CatmullRomCurve3([new V(P.x,P.y,P.z),...path,new V(103,1.26,-47.9)]);
 game.ride(3.9,(u,p)=>{
  let k=u*u*(1.58-.58*u),v=cv.getPointAt(k),d=cv.getTangentAt(k);p.x=v.x;p.z=v.z;p.y=v.y-.54*sin(PI*k);
  p.yaw=initial.yaw+shortAngle(Math.atan2(d.x,-d.z)-initial.yaw)*min(1,u*4);p.pitch=-.16-.39*sin(k*PI)
 },()=>{chime();toast('落水！沿池边走回廊下。')},'滑水')
});
const shortAngle=t=>Math.atan2(sin(t),cos(t));

