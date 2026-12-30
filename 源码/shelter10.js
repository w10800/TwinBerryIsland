// Indoor acoustics must not change what can be seen through a window,
// remove a street outside, grant a room key, or revoke a flight below a roof.
// This map contains only occupied volumes, in metres. Open decks are excluded.
const Shelter10=(()=>{
 const {abs,min,max,hypot,cos,sin,floor}=Math;
 const bins=new Map(),tile=(x,z)=>floor(x/48)*1024+floor(z/48);
 function zone(tag,x,z,w,d,lo,hi,rot=0,r=0,roof=false){
    const u=w*.5,v=d*.5,a=cos(rot),b=sin(rot);
    const X=abs(u*a)+abs(v*b),Z=abs(v*a)+abs(u*b),bound={x,z,u,v,a,b,r,lo,hi,tag,roof};
    for(let i=floor((x-X)/48);i<=floor((x+X)/48);i++)
    for(let j=floor((z-Z)/48);j<=floor((z+Z)/48);j++){
       const n=i*1024+j;
       if(!bins.has(n))bins.set(n,[]);
       bins.get(n).push(bound)
    }
 }
 if(typeof School104!=="undefined")School104.shelters(zone);
 // Round-ended atrium, six-storey podium and setback galleries, through
 // floor twelve. The two open gardens and the top deck stay outside.
 zone('mall',75,-317,78,52,1.71,34.777,0,9);
 for(let j=0;j<6;j++)zone('mall',73-1.62*j,-334,61-4.1*j,17,34.77+5.5*j,40.27+5.5*j,0,6.2);
 // The hotel plates include public reception and lift lobbies.
 for(const [x,z,w,d,h]of [[355,-578,43.15,29,86],[404.621,-587.469,22.15,29,47],
     [305.379,-600.677,22.15,29,47],[-255,-308,50.1,28,16.91],[-295.1,-308,17.38,27.56,46.91],
     [-46,-77,38.58,27.85,14.4],[-59,121,33.75,20.3,8]]){
    zone('hotel',x,z,w,d,1.64,h,0,1,true)
 }
 zone('hotel',-45.72,-85.82,24,5.1,14.24,88.76);
 zone('hotel',-59,113,21.4,6.83,7.91,61.69);
 for(const s of CitySquares10.extensions){
    if(s.type==='inn')zone('hotel',s.x,s.z-1,43.54,29.56,s.y-.11,s.info.levels[4]-.111,s.a,.54)
 }
 // The housing authority registers the upper floor as well as its lobby.
 for(const home of Quarters9.homes){
    for(const o of home.enclosures||[]){
       if(o.type==='roof'||o.type==='historic')continue;
       zone('house',o.x,o.z,o.w,o.d,o.y-.107,o.y+o.h-.12,o.a,.24)
    }
 }
 for(const p of [...Arcade10.stores,...Arcade10.lots]){
    if(p.w&&p.d)zone('shop',p.x,p.z,p.w,p.d,1.45,135,0,.5,true)
 }
 for(const p of ShoreVenues10.places){
    if(p.aquarium||p.lot.group==='P')continue;
    zone('shop',p.x,p.z,p.lot.w,p.lot.d,p.y-.094,p.y+211,p.a,.42,true)
 }
 for(const p of CitySquares10.all){
    if(['oasis','ravine','inn'].includes(p.type))continue;
    const tag=p.type==='podium'?'mall':'civic';
    zone(tag,p.x,p.z,51.2,37.5,p.y-.164,p.y+310,p.a,4,true);
    if(p.type==='twin'&&p.q.eastCourt)zone('civic',p.x+84,p.z,51.2,37.5,p.y-.164,p.y+310,p.a,4,true)
 }
 for(const p of Resort9.sites)if(!['tide','palm','mall','crescent','laguna'].includes(p.id))
    zone('shop',p.x,p.z,18,16,p.y-.11,p.y+14,0,.1,true);
 for(const id of ['A','D','C1','C2']){
    const p=byId[id],a=rad*p.rotation,large=id==='A';
    const insert=(u,v,w,d,h,y=1.87)=>{
       const [x,z]=local(p,u,v);zone('villa',x,z,w,d,y,h,a,.15,true)
    };
    insert(0,0,24.1,13.4,Villa10.homes[id].heights[1]-.28);
    if(large){
       for(const side of [-1,1])insert(side*18.54,.111,11.64,16.263,7.41);
       insert(-11.23,-1.65,11,10.35,17.68,13.28);
       for(const side of [-1,1])insert(side*17.353,0,9.62,12.33,13.18,7.71)
    }
    insert(0,0,large?24.1:22.14,12.27,Villa10.homes[id].heights[2]-.32,Villa10.homes[id].heights[1]-.159)
 }
 zone('villa',504.54,575.936,12.23,11.14,1.797,5.38);
 zone('cabin',530,591.8,25,13.44,1.75,8,0,1,true);
 const roofAt=(x,y,z)=>headroom(x,z,y,.04)<y+44;
 function atLot(b,x,y,z){
    if(y<Land9.y0-.03||y>=b.top-.02)return null;
    const {slot,p}=b,u=(x-slot.x)*slot.f,v=(z-slot.z)*slot.f,level=y-Land9.y0-.22;
    if(!p.blueprint){
       const factory=p.kind==='factory';
       if(abs(u)>(factory?9.64:7.83)||v< (factory?-9.09:-8.53)||v>4.817||
           level>(factory?5.35:4.1)||level<-.243)return null;
       return p.kind==='house'?'house':'shop'
    }
    const layout=p.blueprint,l=clamp(floor((level+.159)/3.6),0,2);
    const X=floor(u*.5)*2,Z=floor(v*.5)*2;
    let floorHere=false,covered=layout.roof!=='none';
    for(let c of layout.cells)if(c.x===X&&c.z===Z){
       if(c.l===l)floorHere=true;
       if(c.l>l)covered=true
    }
    if(!floorHere||!covered||level-l*3.6>3.551)return null;
    return p.kind==='house'?'house':'shop'
 }
 function room(x=P.x,y=P.y,z=P.z){
    if(!Number.isFinite(x+y+z))return null;
    if(game.subsea(x,y,z))return 'undersea';
    if(y<-.42||y>445)return null;
    if((x>2598&&x<2802)&&y>1.49&&y<44.6){
       const u=abs(x-2700);
       if((u<=101&&z>=-58.8&&z<9.08+2.14*cos(u*PI/101)||
           u<=86&&z>=-116.423&&z< -74.29||u<23&&z>=-74.37&&z< -58.65)&&roofAt(x,y,z))return 'terminal'
    }
    if(x>4389&&x<4481&&z> -1081&&z< -1009&&y>=4.19&&y<20.529){
       const u=(x-4435)/45.25,v=(z+1045)/34.64,t=Math.atan2(u,v);
       const edge=(.991+.016*cos(4*t+.36)+.017*sin(3*t-.31))*.913;
       if(pow(abs(u),4.4)+pow(abs(v),4.4)<pow(edge,4.4))return 'aquarium'
    }
    if(x>230&&x<685&&z< -250&&z> -1090){
       const b=Land9.containing(x,z);if(b)return atLot(b,x,y,z)
    }
    const rooms=bins.get(tile(x,z));
    if(rooms)for(const vol of rooms){
       if(y<vol.lo||y>vol.hi)continue;
       const u=x-vol.x,v=z-vol.z;
       const dx=vol.u-abs(u*vol.a-v*vol.b),dz=vol.v-abs(v*vol.a+u*vol.b);
       if(min(dx,dz)<0||vol.r&&hypot(max(0,vol.r-dx),max(0,vol.r-dz))>vol.r)continue;
       if(!vol.roof||roofAt(x,y,z))return vol.tag
    }
    if(Resort9.roomHere(x,y,z))return 'hotel';
    if(x< -100&&x> -220&&z< -10&&z> -76&&y>1.4&&y<48&&
       (Retreat.rooms.some(s=>abs(s.x-x)<11&&abs(s.z-z)<7&&abs(s.y-y)<3.5)||
          (x> -188&&x< -132&&z< -23&&z> -48&&roofAt(x,y,z))))return 'lodge';
    const ward=Boroughs10.districtAt(x,z);
    if(ward?.mall&&Galleria10.location(ward,x,y,z))return 'shop';
    const b=Boroughs10.lotAt(x,z);
    if(b&&y>=b.F-.21&&y<b.level[b.n]-.13){
       const u=((x-b.x)*b.c-(z-b.z)*b.s)*(b.hand||1),v=(z-b.z)*b.c+(x-b.x)*b.s;
       if(abs(u)<=(b.w??10.28)+.01&&abs(v)<=(b.d??8.283)+.02)return y<b.level[1]?'shop':'salon'
    }
    return null
 }
 // Deck spans retain their actual width and direction. Only search the
 // player's current square, once per heel strike.
 const decks=new Map();
 for(const r of groundRoutes){
    const q=r.segments;
    for(let i=1;i<q.length;i++){
       const a=q[i-1],b=q[i],dx=b.x-a.x,dz=b.z-a.z,w=r.width/2;
       const d=dx*dx+dz*dz;
       if(d<.001||a.under&&b.under)continue;
       const edge={a,dx,dz,d,w,material:r.kind==='service'?'stone':'wood'};
       const X=floor((min(a.x,b.x)-w)/48),Z=floor((min(a.z,b.z)-w)/48);
       for(let j=Z;j<=floor((max(a.z,b.z)+w)/48);j++)for(let k=X;k<=floor((max(a.x,b.x)+w)/48);k++){
          const key=k*1024+j;if(!decks.has(key))decks.set(key,[]);decks.get(key).push(edge)
       }
    }
 }
 function footing(x=P.x,y=P.y,z=P.z,enclosed=room(x,y,z)){
    if(enclosed){
       if(enclosed==='undersea')return 'stone';
       if(['house','villa','lodge','salon','cabin'].includes(enclosed))return 'wood';
       if(enclosed==='hotel'&&x<-211)return 'wood';
       return 'stone'
    }
    if(y<.148)return 'water';
    if(x>1540&&x<4910&&z>=-490&&z<175&&y<14)return 'stone';
    for(let q of decks.get(tile(x,z))||blank){
       const u=x-q.a.x,v=z-q.a.z,t=clamp((u*q.dx+v*q.dz)/q.d,0,1);
       if((u-t*q.dx)**2+(v-t*q.dz)**2<q.w**2&&abs(y-q.a.y)<.64)return q.material
    }
    if(z>555&&z<631&&x>485&&x<572&&y<2.5||z< -478&&z> -522&&x>899&&x<1078&&y>1.74||
       z> -233&&z<82&&x< -208&&x> -391&&y<1.93&&coast(x,z)>-3)return 'wood';
    const ground=groundY(x,z),delta=y-ground,shore=coast(x,z);
    if(shore>0&&y<3.61&&delta>.133&&y<1.54)return 'wood';
    for(const b of walls.get(locKey(x,z))||blank)if(abs(y-b.top)<.124&&hit(b,x,z,.069)){
       if(b.kind==='stair'||b.tread)return 'stone';
       if(b.kind==='slab'&&delta>.053)return shore>-.67&&y<2.47?'wood':'stone'
    }
    if(shore>=-10&&y<1.731)return 'sand';
    if(delta>.05&&Skins10.support(x,z,y+.124,.07,-100)>=y-.106)return shore>0&&y<2?'wood':'stone';
    if(y>ground+.214)return 'stone';
    return 'grass'
 }
 let exposure=0,lastWarp=-1;
 function advance(dt){
   const tag=room(),goal=tag?1:0;
   exposure=lastWarp!==state.warp?goal:exposure+(goal-exposure)*(1-Math.exp(-clamp(dt,0,.2)*5.71));
   lastWarp=state.warp;return exposure
 }
 return {room,footing,advance,get exposure(){return exposure}}
})();
partial9.indoor=Shelter10;
