// Planted approaches and civic gardens. A parcel owns the ground from
// the measured shop threshold to the actual back of the public footway.
// All coordinates are surveyed in metres. No scene or mesh downloads.
const GalleriaApron10=(()=>{
 'use strict';
 const {abs,ceil,floor,hypot,min,max,sin,cos,PI,sqrt,pow}=Math,tau=2*PI;
 const {hash,smooth:S,lerp:L}=R8,both=[-1,1],entries=[],places=[],stats={};
 const point=(x,y,z)=>({x,y,z});
 const blend=(a,b,t)=>point(L(a.x,b.x,t),L(a.y,b.y,t),L(a.z,b.z,t));
 const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 const lerpRGB=(a,b,t)=>{
    const f=k=>Math.round(L((a>>k)&255,(b>>k)&255,t));
    return f(16)*65536+f(8)*256+f(0)
 };
 // Tree character, seasonal border, paving grain and fixture family.
 // Four editions of the gate recur around the island. The planting
 // palette and approach rhythm are chosen separately for each garden.
 const accents={
   step:[0,0xf3a69d,0x609466,0xe2ded1,0],bay:[2,0xf4e1ab,0x5c9147,0xd5c5a5,2],
   aero:[1,0xa8c8ec,0x729d79,0xbeccd1,3],work:[4,0xf3b56c,0x7d9655,0xc6af96,1],
   river:[0,0xf1c272,0x4d7f47,0xd8c7a9,0],east:[2,0xfde0d2,0x69aa6a,0xe0dbbf,1],
   south:[1,0xe5c48a,0x629058,0xcdbea2,3],pier:[2,0xecce88,0x467e55,0xd5d3c6,2],
   arts:[3,0xf59d7c,0x739c6a,0xd7bba4,1],reef:[2,0xffa58d,0x6c9e5b,0xeee4cb,0],
   grove:[1,0xcfdda6,0x528057,0xc8c2a9,2],lake:[0,0xa7d8d3,0x5a9055,0xbecacb,0],
   jade:[3,0xdaeac3,0x649661,0xcdd0b6,2],head:[4,0xf5cb91,0x477d5d,0xbac4c2,1],
   north:[1,0xefe29a,0x80994d,0xd4bf97,3],fruit:[3,0xec91ab,0x789b4d,0xe0c4bf,0],
   woods:[4,0xeac07e,0x507146,0xc2a883,1],riverbend:[0,0xffc69a,0x408454,0xc9b8a1,2],
   falls:[4,0xe598a1,0x5c8359,0xd4cbbe,1],garden:[1,0xf2994d,0x839444,0xc7997b,3],
   resort:[3,0xfcc9c0,0x6b954a,0xe0d0bf,0],sail:[2,0xf6cf8d,0x5e9957,0xdad5b9,2],
   quiet:[4,0xb8c387,0x3d7b51,0xc3b89f,1],hearth:[3,0xf6d4a5,0x568152,0xd9c7ac,0],
   seaside:[2,0xf8a577,0x809f58,0xd2a782,2],forest:[1,0xb3d57d,0x40794f,0xabb498,3],
   red:[3,0xf69698,0x809b57,0xd8bea5,0],lodge:[4,0xdeb373,0x547459,0xbfa787,1]
 };
 // A compact two-channel ground map stores soft canopy contact and lamp
 // pools. The largest tile belongs to the open gardens at Qingchuan.
 const page=2048,ink=new Uint8Array(page*page*2);
 const atlas=new T.DataTexture(ink,page,page,T.RGFormat);
 atlas.name='庭园 · 树下光影';atlas.magFilter=atlas.minFilter=T.LinearFilter;atlas.needsUpdate=true;
 function raster(m){
    const index=m.q.index-1,large=index<0;
    const l=min(...m.cells.map(c=>c.l))-21,t=min(...m.cells.map(c=>c.t))-21;
    const w=max(...m.cells.map(c=>c.r))+21-l,h=max(...m.cells.map(c=>c.b))+21-t;
    const ox=large?3:3+340*(index%6),oz=large?4:515+306*floor(index/6);
    const W=large?1194:334,H=large?504:300;
    const sx=W/w,sz=H/h;
    const X=x=>(x-l)*sx+ox,Z=z=>(z-t)*sz+oz;
    function mark(x,z,rx,rz,amount,channel=0){
       const a=X(x),b=Z(z),u=max(.89,rx*sx),v=max(.89,rz*sz);
       for(let i=max(ox,floor(a-u));i<=min(ox+W,ceil(a+u));i++)
       for(let j=max(oz,floor(b-v));j<=min(oz+H,ceil(b+v));j++){
          const d=((i-a)/u)**2+((j-b)/v)**2;if(d>=1)continue;
          const k=2*(j*page+i)+channel,f=1-d;
          ink[k]=min(255,ink[k]+floor(amount*f*f*(255-ink[k])))
       }
    }
    return {mark,X,Z}
 }
 const surface=R8.phong('商场外街 · 石材、溪水与草坡',0xffffff,27,0x242626,{vertexColors:true});
 surface.userData.islandLight=true;
 surface.polygonOffset=true;surface.polygonOffsetFactor=-.58;surface.polygonOffsetUnits=-1;
 surface.customProgramCacheKey=()=>'galleria-walk/v1';
 surface.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{foreGrain:{value:lut},foreGrass:{value:islandTextures.grass},
       foreStone:{value:islandTextures.stone},foreShade:{value:atlas},foreEvening:nightMix,foreClock:waveTime,
       skyPromenade:{value:islandTextures.skyDay},duskPromenade:{value:islandTextures.skyGlow}});
    const io='varying vec3 foreLocal; varying vec3 foreTag; varying vec2 foreST;\n';
    sh.vertexShader='attribute vec3 promenade; attribute vec2 aprUV;\n'+io+sh.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       foreLocal=position;foreTag=promenade;foreST=aprUV;
    `);
    sh.fragmentShader=io+`
       uniform sampler2D foreGrain,foreGrass,foreStone,skyPromenade,duskPromenade;
       uniform float foreEvening,foreClock;uniform sampler2D foreShade;
    `+sh.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       float kind=foreTag.x;
       vec2 ground=foreLocal.xz;
       float dust=texture2D(foreGrain,ground*.38).g-.46;
       vec2 along=ground+foreLocal.y*vec2(.389,.944);
       float vein=texture2D(foreStone,along*.23).g;
       float grain=texture2D(foreGrain,ground*.031+vec2(.26,.53)).g;
       if(kind<.5){
          // Two scales of limestone, a recessed joint and a sparse bronze dot.
          vec2 plan=vec2(dot(ground,vec2(.838,.546)),dot(ground,vec2(-.546,.838)));
          vec2 slab=plan*vec2(.577,.986);
          slab.x+=.5*mod(floor(slab.y),2.);
          vec2 edge=abs(fract(slab)-.5);
          vec2 aa=min(vec2(.196),fwidth(slab));
          vec2 seam=smoothstep(.496-aa,.5+aa,edge);
          float grout=max(seam.x,seam.y);
          float size=length(aa);
          float pins=1.-smoothstep(.023,.044+size*.39,length(edge));
          float granite=.945+.154*(vein-.29)+.026*cos(dot(floor(slab),vec2(2.13,8.171)))+.088*dust;
          diffuseColor.rgb*=granite*(1.-.217*grout*(1.-smoothstep(.012,.126,size)));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.195,.127,.059),pins*(1.-smoothstep(.028,.18,size))*.49);
       }else if(kind<1.5){
          vec3 leaf=texture2D(foreGrass,ground*.187).rgb;
          float shade=clamp(.892+.323*(grain-.471)+2.057*(leaf.g-.17)+.274*dust,.427,1.33);
          diffuseColor.rgb*=shade;
       }else if(kind<2.5){
          diffuseColor.rgb*=.905+.341*vein+.061*dust;
       }else if(kind<3.5){
          float slats=texture2D(foreGrain,along*vec2(.071,1.232)).r;
          diffuseColor.rgb*=.796+.424*slats+.081*dust;
       }
       diffuseColor.rgb*=foreTag.y;
    `).replace('#include <opaque_fragment>',`
       float f=clamp(1.-abs(dot(normal,normalize(vViewPosition))),.0,1.);
       float angle=f*f,soft=.055+.118*foreEvening;
       vec3 groundColor=diffuseColor.rgb;
       vec3 normalA=inverseTransformDirection(normal,viewMatrix);
       float reach=.742+.165*max(0.,normalA.y);
       outgoingLight=outgoingLight*reach+groundColor*soft;
       if(kind<.5)outgoingLight+=groundColor*angle*.094;
       else if(kind>3.5&&kind<4.5){
          vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
          outgoingLight+=groundColor*(.12+.427*angle+.356*pow(max(0.,cos(ray.y*12.2)),11.));
       }else if(kind>4.5&&kind<5.5){
          outgoingLight=groundColor*(.767+.627*foreEvening);
       }else if(kind>5.5){
          vec2 uv=ground;
          float n=texture2D(foreGrain,uv*.133+foreClock*vec2(.012,-.034)).z;
          float m=texture2D(foreGrain,uv.yx*.214+foreClock*vec2(-.023,-.017)).x;
          float rings=pow(max(0.,1.-abs(n+m-1.)*6.3),4.37);
          vec3 viewGA=normalize(inverseTransformDirection(normalize(vViewPosition),viewMatrix));
          vec3 waveGA=normalize(vec3(.104*(m-n),1.,.14*(m+n-1.)));
          vec3 rayGA=reflect(-viewGA,waveGA);
          vec2 st=vec2(.467+.159155*atan(rayGA.z,rayGA.x),.52+.307*asin(clamp(rayGA.y,-.983,.983)));
          vec3 skyGA=mix(texture2D(skyPromenade,st).rgb,texture2D(duskPromenade,st).rgb,foreEvening);
          skyGA=mix(vec3(.062,.136,.082),skyGA,smoothstep(.014,.396,rayGA.y+.193*(m-.44)));
          vec3 water=mix(groundColor*.582,vec3(.023,.253,.276),.187+.196*m);
          water+=(.032+.086*angle)*rings+.038*(n+m-1.);
          outgoingLight=mix(water,skyGA*.62,.078+.64*angle)*mix(vec3(.93,.962,.99),vec3(.147,.388,.49),foreEvening);
       }
       vec2 fall=texture2D(foreShade,foreST).rg;
       if(kind<4.5){
          float speck=clamp(.51+1.93*dust+.167*grain,.01,1.);
          outgoingLight*=1.-fall.r*(.411+.254*speck)*(1.-.42*foreEvening);
          outgoingLight+=foreEvening*fall.g*(groundColor*vec3(.716,.554,.377)+vec3(.082,.055,.017));
       }
       outgoingLight+=vec3(.574,.339,.14)*foreEvening*foreTag.z;
       #include <opaque_fragment>`)
 };
 const shades=new Map(),rgb=c=>{
    let p=shades.get(c);
    if(!p){p=new T.Color(c);shades.set(c,p)}
    return p
 };
 // One material and indexed joint vertices for the whole district.
 // Local positions avoid seams on the long approach to the mountain towns.
 function batch(m,parent,title){
    const xyz=[],col=[],kind=[],ix=[],uv=[],X=m.q.x,Y=m.G,Z=m.q.z,grid=m.forecourt.grid;
    function vertex(p,c,t=0,tone=1,light=0){
       const i=xyz.length/3,r=rgb(c);
       xyz.push(p.x-X,p.y-Y,p.z-Z);
       uv.push((grid.X(p.x)+.5)/page,(grid.Z(p.z)+.5)/page);
       col.push(r.r,r.g,r.b);kind.push(t,tone,light);return i
    }
    function tri(a,b,c){ix.push(a,b,c)}
    function quad(a,b,c,d){ix.push(a,b,c,a,c,d)}
    function face(a,b,c,d,tint,k=2,tone=1,light=0){
       quad(vertex(a,tint,k,tone,light),vertex(b,tint,k,tone,light),vertex(c,tint,k,tone,light),vertex(d,tint,k,tone,light))
    }
    function finish(){
       if(!ix.length)return null;
       const g=new T.BufferGeometry();
       g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
       g.setAttribute('color',new T.Float32BufferAttribute(col,3));
       g.setAttribute('promenade',new T.Float32BufferAttribute(kind,3));
       g.setAttribute('aprUV',new T.Float32BufferAttribute(uv,2));
       g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
       const mesh=R8.draw(parent,g,surface,title,false);
       mesh.position.set(X,Y,Z);return mesh
    }
    return {vertex,face,tri,quad,finish}
 }
 const raise=(p,h)=>point(p.x,p.y+h,p.z),offset=(p,x,z)=>point(p.x+x,p.y,p.z+z);
 const sidePoint=(p,side,d,h=0)=>point(p.x+side.x*d,p.y+h,p.z+side.z*d);
 function ribbon(B,a,b,d,c,k=2,h=.015){
    const t=hypot(a.x-b.x,a.z-b.z);if(t<.002)return;
    const x=(a.z-b.z)*d/(2*t),z=(b.x-a.x)*d/(2*t);
    B.face(offset(raise(a,h),x,z),offset(raise(b,h),x,z),offset(raise(b,h),-x,-z),offset(raise(a,h),-x,-z),c,k)
 }
 const cap=(B,a,b,h,c,k=2)=>B.face(a,b,raise(b,-h),raise(a,-h),c,k);
 function edgeRecord(c,h,d){
    const q=c.wing.town;
    const i=h?c.i:c.i+(d===1),j=h?c.j+(d===1):c.j;
    const row=q.streets.find(s=>s.orientation===h&&s.j===(h?j:i));
    const v=h?(d<0?c.t:c.b):(d<0?c.l:c.r);
    const start=h?c.l:c.t,stop=h?c.r:c.b,mid=(start+stop)/2;
    const neighbour=q.mall.cells.find(p=>p.i===c.i+(h?0:d)&&p.j===c.j+(h?d:0));
    const behind=h?(d<0?neighbour?.b:neighbour?.t):(d<0?neighbour?.r:neighbour?.l);
    const main=!!row&&!row.j;
    // Join two courts directly where their old cross street has ended.
    // On outside edges, return to the natural lawn beyond the kerb line.
    const site=q.key==='step',fallback=neighbour?(v+behind)/2:v+d*(site?(h?14.2:10.15):6.62);
    const reach=u=>row?max(0,row.a-u,u-row.b):1e4;
    function outer(u){
       const dist=reach(u);
       const r=clamp(u,row?.a??u,row?.b??u);
       const vv=row?row.cross+row.bend(r)-d*(main?Boulevard10.section.half:row.width/2):fallback;
       // The last street vertex is the first intercity vertex. At an
       // avenue gate the full 24 m reservation continues past that join.
       // Closing two facing aprons across it creates a kerb in lanes 4–6.
       const t=main?0:S(2.9,10.71,dist);
       const limit=L(vv,fallback,t);
       const raw=row?row.grade(r):q.G;
       return {v:limit,y:L(raw,neighbour?q.G:q.G-.033,t),near:dist<.001}
    }
    const pointAt=(u,v,y)=>h?point(u,y,v):point(v,y,u);
    const street=!!row&&row.a<stop&&row.b>start;
    const e={h,d,row,main,street,v,start,stop,mid,outer,pointAt,c,neighbour};
    e.width=u=>max(0,d*(outer(u).v-v));
    e.at=(u,lateral,y=0)=>{
       const p=outer(u),t=clamp(lateral/max(.05,abs(v-p.v)),0,1);
       return pointAt(u,v+d*lateral,L(q.mall.G,p.y,t)+y)
    };
    return e
 }
 function makeSurvey(m,c){
    const x=both.map(d=>edgeRecord(c,false,d)),z=both.map(d=>edgeRecord(c,true,d));
    // Solve the four corners as intersections of the two *drawn* kerbs.
    // The same end point feeds both pieces, including a curved side road.
    const corners=[];
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){
       const a=x[i],b=z[j];
       let u=a.v,v=b.v;
       for(let n=0;n<3;n++){u=a.outer(v).v;v=b.outer(u).v}
       const l=a.outer(v),r=b.outer(u);
       const y=l.near&&r.near?(l.y+r.y)*.5:l.near?l.y:r.near?r.y:(l.y+r.y)*.5;
       corners[2*i+j]=point(u,y,v)
    }
    for(let i=0;i<2;i++){
       x[i].ends=[corners[2*i],corners[2*i+1]];
       z[i].ends=[corners[i],corners[i+2]]
    }
    const site={c,m,x,z,edges:[...x,...z],corners,paths:[]};
    return site
 }
 function paving(site,e,B,sheet){
    const {m,c}=site,q=m.q;
    const {h,d,row,main,outer,mid,start,stop,pointAt,ends}=e;
    const first=h?ends[0].x:ends[0].z,last=h?ends[1].x:ends[1].z;
    const pts=new Set([first,last,start,mid,stop]);
    if(row){
       for(const t of row.points(max(row.a,first),min(row.b,last)))if(t>first&&t<last)pts.add(t);
       for(const t of [row.a,row.b])if(t>first&&t<last)
          for(let i=-12;i<=12;i+=2)if(t+i>first&&t+i<last)pts.add(t+i)
    }
    const raw=[...pts].sort((a,b)=>a-b);
    const line=raw.filter((u,j)=>!j||u-raw[j-1]>.005);
    let prev;
    const paving=site.paving,rim=site.rim;
    for(const u of line){
       const t=clamp((u-first)/(last-first),0,1),p=outer(u);
       const a=pointAt(L(start,stop,t),e.v,m.G-(main?.023:0));
       const b=u===first?ends[0]:u===last?ends[1]:pointAt(u,p.v,p.y);
       const depth=gap(a,b);
       const visible=raise(a,(c.garden?.0235:.0085)+(main?.023:0)),walk=raise(b,main?.032:.013);
       const strip=blend(visible,walk,min(.626,.373/max(.4,depth)));
       const edge=blend(visible,walk,min(.927,1-.241/max(.62,depth)));
       if(prev){
          sheet(prev.a,prev.b,b,a);
          B.face(prev.visible,prev.strip,strip,visible,rim,2,.716);
          B.face(prev.strip,prev.edge,edge,strip,paving,0);
          B.face(prev.edge,prev.walk,walk,edge,site.trim,2,.91);
          cap(B,prev.walk,walk,.381,rim);
       }
       prev={a,b,visible,walk,strip,edge}
    }
    // A short landing crosses the planted verge to the public path at
    // every open end of a through arcade. No slab crosses the carriageway.
    const entrance=(c.garden||!c.stores?.length||!!c.h!==h);
    if(!entrance||!e.street||!outer(mid).near)return;
    const gate=m.gate===c&&h&&d<0;
    const w=gate?16:c.garden?4.718:6.271;
    // Mature trees and lamp wells in the *side* street predate the
    // arcade. Swing the whole access fan around them before converging
    // on the new portal. The main canopy stays centred on its directory.
    const obstructed=u=>{
       const a=pointAt(u,outer(u).v+d*1.038,0);
       return [q.trees,q.lights].some(list=>list.some(([x,z])=>(a.x-x)**2+(a.z-z)**2<1.486**2))
    };
    const station=main?mid:[0,2.128,-2.128,3.176,-3.176].map(v=>mid+v)
       .find(u=>outer(u).near&&!obstructed(u))??mid;
    const lo=max(start+.63,station-w*.5),hi=min(stop-.63,station+w*.5);
    const reach=u=>{
       if(main)return .006;
       const road=SlowStreets10.section(q,row,u);
       if(!road||road.motor)return 1.334;
       const edge=SlowStreets10.shape(road,u);
       return max(1.37,row.width*.5-edge[1]+d*edge[0]-.02)
    };
    if(!main){
       const n=ceil((hi-lo)/.741);
       const edge=(t,v)=>{
          const u=L(lo,hi,t/n),p=outer(u);return pointAt(u,p.v+d*v*reach(u),p.y+.046)
       };
       for(let i=0;i<n;i++)B.face(edge(i,0),edge(i,1),edge(i+1,1),edge(i+1,0),paving,0)
    }
    const goal=outer(station),outerReach=main?1.85:1.64;
    const street=pointAt(station,goal.v+d*outerReach,goal.y);
    const gatepoint=c.garden?e.at(mid,max(0,e.width(mid)-1.51)):pointAt(mid,e.v,m.G);
    if(abs(station-mid)>.01){
       for(let side of both){
          const a=pointAt(station+side*1.117,goal.v+d*1.38,goal.y);
          const b=pointAt(mid+side*1.117,e.v,m.G);
          ribbon(B,a,b,.084,m.style.metal,4,.055)
       }
    }
    site.paths.push({e,street,gatepoint,gate,station});
    if(gate)entries.push({x:c.x,z:c.t,length:abs(e.v-goal.v),m:c.wing.town.key});
 }

 // No fixture owns the back of an avenue curb, a stop, a directory or the
 // clear 16 m lead-in to the front canopy. Check all existing static bodies
 // at construction time, before actor and vehicle culling can hide one.
 function available(site,p,r,h=3){
    const {m}=site,q=m.q,a=m.gate;
    const u=abs(p.x-q.x),v=abs(p.z-q.z);
    if(min(u,v)<24+r+.151||min(u,v)<27.1+r&&max(u,v)<54.2+r)return false;
    if(abs(p.x-a.x)<8.16+r&&p.z>=a.t-16-r&&p.z<a.t+1.4+r)return false;
    if(abs(p.x-q.x-24.926)<r+3.81&&abs(p.z-q.z-24.386)<r+4.07)return false;
    const atCentre=site.c.pavilion;
    if(atCentre&&hypot(p.x-atCentre.x,p.z-atCentre.z)<max(1.91,r+1.43))return false;
    for(const s of q.streets){
       const d=s.orientation?p.x:p.z;
       if(d<s.a-r||d>s.b+r)continue;
       const k=(s.orientation?p.z:p.x)-s.cross-s.bend(d);
       if(abs(k)<s.width/2+r+.091)return false
    }
    for(const w of walls.get(locKey(p.x,p.z))||blank){
       if(w.top<p.y+.117||w.bottom>p.y+h||w.kind==='slab'&&w.top<p.y+.268)continue;
       if(hit(w,p.x,p.z,r))return false
    }
    if(TownWays10.reserved(p.x,p.z,r+.224)||Elevated10.reserved(p.x,p.z,r+.279))return false;
    for(const f of site.placed)if((f.x-p.x)**2+(f.z-p.z)**2<(r+f.r+.26)**2)return false;
    return true
 }
 function fixture(site,p,r,type,high){
    const target={x:p.x,y:p.y,z:p.z,r,type,high};
    site.placed.push(target);site.m.forecourt[type==='bench'?'benches':type+'s'].push(target);
    return target
 }
 function canopy(site,p,seed,kind,h,r){
    if(r<1||h<3.35||!available(site,p,.689,.972*h))return;
    const {m}=site,land=m.forecourt;
    // Limit the entire crown under the soffit. The taller trees in the
    // park grow outside both the curved shell and the connecting bridge.
    const under=m.wings.some(o=>{
       const x=p.x-o.x,z=p.z-o.z;
       if(abs(x)>o.rx+r+1.5||abs(z)>o.rz+r+1.5)return false;
       return !o.leaf||o.frames[0].has(x,z,r+1.59)
    });
    const overhead=m.links.some(b=>abs(p.x-b.x)<b.rx+r+1.83&&abs(p.z-b.z)<b.rz+r+1.83);
    const ceiling=under?m.G+7.37:overhead?m.G+13.17:m.G+15;
    h=min(h,(ceiling-p.y)/1.096);
    r=min(r,h*.643,abs(p.x-m.q.x)-24.324,abs(p.z-m.q.z)-24.324);
    if(r<1.056||h<3.38)return;
    const c=fixture(site,p,max(.31,r*.368),'tree',h);
    Object.assign(c,{radius:r,kind,seed,angle:tau*hash(seed,75),ceiling});
    const d=max(.155,h*.041);
    block(p.x,p.z,d,d,0,p.y-.116,p.y+h*.762,'trunk');
    canopyAt(p.x,p.z,r*.852,p.y+max(2.36,h*.432),p.y+1.024*h);
    land.grid.mark(p.x,p.z,1.82*r,1.53*r,.857);
    land.grid.mark(p.x+.26*r,p.z-.12*r,.862*r,.71*r,.566);
    land.grid.mark(p.x,p.z,.845,.845,.664);
    return c
 }
 function luminaire(site,p,seed,family,h){
    if(!available(site,p,.641,h+.39))return;
    const {m}=site,land=m.forecourt,s=m.style;
    const t=fixture(site,p,.328,'lamp',h);
    Object.assign(t,{angle:tau*hash(seed,431),kind:family,radius:min(.58,h*.159),tone:s.light});
    block(p.x,p.z,.211,.211,0,p.y-.118,p.y+h+.169,'post');
    land.grid.mark(p.x,p.z,4.41+h*.25,4.41+h*.25,.936,1);
    land.grid.mark(p.x,p.z,.843,.843,.442)
 }
 function undergrowth(site,p,seed,kind,r,h,col){
    if(min(r,h)<.081)return;
    site.m.forecourt.foliage.push({x:p.x,y:p.y,z:p.z,angle:tau*hash(73,seed),kind,radius:r,high:h,tone:col});
    site.m.forecourt.grid.mark(p.x,p.z,r*1.424,r*1.373,.281)
 }
 const vector=p=>[p.x,p.y,p.z];
 function curbBand(B,P,Q,c){
    B.face(P,Q,raise(Q,-.235),raise(P,-.235),c,2,.75);
    ribbon(B,P,Q,.096,c,2,.003)
 }
 // These narrow planters sit outside the building footprint. They flank
 // the entrance axis and leave a continuous walk on the pavement side.
 function border(site,e,B,sheet,from,to,seed){
    const {m,c}=site,q=m.q,land=m.forecourt;
    const [kind,bloom,green,,family]=land.palette;
    const n=to-from;if(n<5.78)return;
    const near=e.main,side=e.d;
    const sample=Array.from({length:9},(_,i)=>e.width(L(from,to,i/8)));
    const range=min(...sample),average=sample.reduce((a,b)=>a+b)/9;
    if(range<2.81||average<3.2)return;
    if(!near&&average>8&&c.garden)return;
    const narrow=range<5.71;
    const closed=!(!!c.h!==e.h)||c.garden;
    const amplitude=min(.822,.143*(range-2));
    const depth=narrow?min(1.053,.25*range):min(3.081,.347*range);
    const variation=hash(seed,47);
    const lead=(t,v)=>{
       const a=L(from,to,t);
       const width=e.width(a);
       const swell=pow(max(.002,1-pow(abs(2*t-1),3.21)),.512);
       const centre=narrow?.965+.124*sin(PI*t):
          min(width-2.331-depth*.55,2.14+.12*(width-6)+amplitude*sin(PI*t+variation*.847));
       return e.at(a,centre+depth*(v-.5)*swell,.157)
    };
    // Keep high fixtures away from other street furniture and from
    // entrances at the ends of the market arcades.
    if([.111,.475,.839].some(t=>!available(site,lead(t,.5),.417,.838)))return;
    const segments=narrow?6:n>24?12:8;
    let last;
    for(let j=0;j<=segments;j++){
       const t=.5-.5*cos(PI*j/segments);
       const inner=lead(t,0),outer=lead(t,1);
       const a=B.vertex(inner,green,1,.746),b=B.vertex(outer,green,1,1.032);
       if(last){
          const {u,v,i,k}=last;
          B.quad(i,k,b,a);
          sheet(u,v,outer,inner);
          curbBand(B,u,inner,site.rim);curbBand(B,v,outer,site.rim);
          if(j%3===2)ribbon(B,v,outer,.037,m.style.metal,4,.009)
       }
       last={u:inner,v:outer,i:a,k:b}
    }
    const f=hash(seed,82);
    if(!narrow){
       const height=(kind===2?7.91:6.68)+2.24*f;
       const count=n>23?2:1;
       for(let i=0;i<count;i++){
          const t=count>1?.247+i*.512:.452+.097*f;
          const p=lead(t,.55),tree=kind===0&&hash(seed,61)<.21?3:kind;
          canopy(site,p,seed+i*79,tree,height*(i?.898:1),min(3.59,range*.354,n*.223))
       }
    }
    if(!near&&(n>12.08||closed)&&hash(seed,14)<(q.key==='step'?.879:.324)){
       const a=lead(seed%2?.17:.833,.56);
       luminaire(site,a,seed+39,family,3.181+.65*variation)
    }
    const amount=max(3,floor(n/(narrow?1.081:1.33)));
    for(let i=0;i<amount;i++){
       const t=(i+.5)/amount,scale=.673+.263*hash(i,seed);
       const a=lead(t,.515);
       undergrowth(site,a,seed+23*i,0,min(.893,depth*.472)*scale,.271+scale*.31,green);
       if(i%3===seed%3)undergrowth(site,lead(t,.71),seed+i,1,min(.572,depth*.338),.447+.149*hash(seed,i),bloom);
       if(!narrow&&i%2===0)undergrowth(site,lead(t,.196),seed+13*i,2,.433,.487+.19*variation,0x75964f)
    }
    land.borders++
 }
 function plantEdges(site,e,B,sheet){
    const {c,m}=site;
    const gate=c===m.gate&&e.h&&e.d<0;
    const entrance=!!c.h!==e.h||!c.stores?.length;
    const seed=m.q.index*2609+73*c.i+29*c.j+(e.h?13:0)+e.d*17+1361;
    const opening=gate?9.154:entrance?7.938:4.715+1.356*hash(seed,37);
    const end=2.267+(e.main?1.098:1.351)*hash(seed,19);
    const empty=site.m.q.key!=='step'&&e.main&&!gate&&hash(seed,18)>.77;
    if(empty)return;
    if(c.garden)return;
    for(const d of both){
       const a=d<0?e.start+end:e.mid+opening,b=d<0?e.mid-opening:e.stop-end;
       border(site,e,B,sheet,a,b,seed+(d>0?23:0))
    }
 }

 // The guest gardens occupy the apron *and* the unbuilt part of the
 // structural pad. Four local axes are reflected about the glass pavilion.
 // Each curved bed is triangulated once for feet, flight and paving.
 function garden(site,B,bedSheet){
    const {m,c}=site,l=m.forecourt,a=c.pavilion;
    const seed=817+c.i*71+c.j*31,style=site.m.style;
    const court=site.m.q.key==='step';
    if(!court||!a)return;
    const sx=a.x<c.x?1:-1,sz=a.z===c.z?(c.i>0?1:-1):a.z<c.z?1:-1;
    const px=sx*(a.x-c.x),pz=sz*(a.z-c.z);
    const eX=u=>site.x[+(sx*u>0)],eZ=v=>site.z[+(sz*v>0)];
    const usable=e=>{
       const span=min(...Array.from({length:19},(_,i)=>e.width(L(e.start,e.stop,i/18))));
       return max(.036,min(span-2.441,span*.862))
    };
    const U0=-c.rx-usable(eX(-1)),U1=c.rx+usable(eX(1));
    const V0=-c.rz-usable(eZ(-1)),V1=c.rz+usable(eZ(1));
    const X0=px-a.rx,X1=px+a.rx,Z0=pz-a.rz,Z1=pz+a.rz;
    const west=c.i<0;
    const [name,wet,treeKind,petals]={
       '0,0':['晴川花谷',0,0,0xf47983],  '2,0':['青瓷水镜',1,1,0xb1baf7],
       '0,1':['银杏中庭',-1,1,0xffbd57], '0,2':['白鹭弯',0,0,0xffefe4],
       '2,2':['山茶丘',-1,3,0xf36b87], '-3,0':['晨曦花坡',-1,2,0xff9956],
       '-1,0':['紫藤庭',1,0,0xb198f6], '-1,1':['星雨花阶',1,3,0xff96a9],
       '-3,2':['落日林',0,1,0xffad32], '-1,2':['绣球园',-1,0,0x8eaff1]
    }[c.i+','+c.j]||['林荫花庭',-1,0,0xfbc297];
    const pavement=lerpRGB(site.paving,0xb9b599,.349);
    const plane=(u,v,h=0)=>point(c.x+sx*u,m.G+h,c.z+sz*v);
    const base=(u,v,h=0)=>{
       const p=plane(u,v,h);
       let y=m.G;
       if(abs(u)>c.rx)y=eX(u).at(p.z,abs(u)-c.rx).y;
       if(abs(v)>c.rz)y=min(y,eZ(v).at(p.x,abs(v)-c.rz).y);
       p.y=y+h;return p
    };
    const at=p=>base((p.x-c.x)*sx,(p.z-c.z)*sz);
    const free=p=>!(abs(p.x-a.x)<a.rx+.86&&abs(p.z-a.z)<a.rz+.86);
    const flat=(u,v)=>plane(u*c.rx,v*c.rz,.0235);
    B.face(flat(-1,-1),flat(1,-1),flat(1,1),flat(-1,1),pavement,0);
    // Narrow inlay at the foot of the original rectangular garden steps.
    const foot=(u,v)=>plane(px+u*(a.rx+.251),pz+v*(a.rz+.251),.037);
    for(let d of both){
       ribbon(B,foot(-1,d),foot(1,d),.115,style.metal,4,.003);
       ribbon(B,foot(d,-1),foot(d,1),.115,style.metal,4,.003)
    }
    l.gardens++;
    site.name=name;
    const swatch=[
       [0x629844,0x899f54,0xed916d],[0x4a8c54,0x86a259,0xffca82],[0x549785,0x629566,0xf797ae],
       [0x669648,0x98ad5c,0xe8e0a3],[0x4b935f,0x739952,0xf6b3c7],[0x64994c,0x9baf4b,0xd99667]
    ][(seed+3)%6];
    function seat(run,n,position,front,loWidth){
       if(n<8.4||loWidth<4.52)return false;
       const mid=run(position,front),inner=run(position,front?.85:.15);
       const outward=1/hypot(mid.x-inner.x,mid.z-inner.z);
       const v={x:(mid.x-inner.x)*outward,z:(mid.z-inner.z)*outward};
       const rest=sidePoint(mid,v,1.358),target=at(rest);
       if(!free(target)||!available(site,target,.531,2.237))return false;
       const length=min(n*.247,5.14),pieces=9,width=.664;
       const ts=Array.from({length:pieces+1},(_,j)=>run(position+(j/pieces-.5)*length/n,front));
       for(const p of ts){
          if(!free(p)||!available(site,p,.237,1.18))return false
       }
       const wood=west?0x965633:0xb1784c,socket=0x444647;
       for(let i=0;i<pieces;i++){
          const a=ts[i],b=ts[i+1],mid=blend(a,b,.5),dx=b.x-a.x,dz=b.z-a.z;
          const point=(p,d,h)=>sidePoint(p,v,d,h);
          const beam=(a,b,d,D,h,t,col,k)=>{
             const l=point(a,d,h),r=point(b,d,h),u=point(a,D,h),w=point(b,D,h);
             B.face(l,r,w,u,col,k);
             cap(B,u,w,t,col,k);cap(B,l,r,t,col,k)
          };
          beam(a,b,-.118,width,.207,.148,socket,4);
          for(let j=0;j<6;j++)beam(a,b,-.084+j*.124,.029+j*.124,.282,.069,
             lerpRGB(wood,0xdfad76,.264*hash(i,j)),3);
          beam(a,b,.584,.624,.082,.035,0xffcb85,5);
          const p=point(mid,.284,0);
          block(p.x,p.z,hypot(dx,dz)+.012,width+.126,Math.atan2(-dz,dx)/rad,
             min(a.y,b.y)-.168,max(a.y,b.y)+.287,'bench')
       }
       const p=fixture(site,mid,.74,'bench',.474),title=name+' · 树下长椅';
       const eye=sidePoint(mid,v,.214,1.123),yaw=Math.atan2(v.x,-v.z);
       p.target=target;p.segments=pieces;
       p.action=GalleriaDesign10.event(m,target,1.418,title+'　坐一会儿',()=>{
          const s={kind:'townSeat',title,buttons:[['KeyF','留影',()=>Trips.snapshot(m.title+' · '+name)],
             ['KeyE','起身',()=>Trips.leave(true),'main']]};
          s.lens=()=>Trips.camera(eye.x,eye.y,eye.z,yaw+s.pan,-.068+s.tilt,66);
          s.enter=()=>Trips.status(m.q.name,'拖动环顾花园　·　按 F 留影');
          Trips.begin(s)
       });
       return true
    }
    // The two boundaries of each spindle have independent sweeps. On the
    // broadest edge the lawns wrap a shallow water lens. On the uphill
    // side, a planted shoulder folds up from the same walkable surface.
    function island(axis,start,end,lo,hi,no,pond=false){
       const length=end-start,depth=hi-lo;
       if(length<6||depth<2.062)return;
       const n=clamp(ceil(length*.831),18,48),id=seed*181+no*47;
       const phase=hash(id,14)*tau,shape=1.69+hash(id,261)*2.33;
       const lift=pond?.123:min(1.217,.082*depth);
       const pointAt=(t,j)=>{
          const q=2*t-1,body=pow(max(.000012,1-pow(abs(q),shape)),.536);
          const radius=depth*(.418+.061*sin(tau*t+phase))*body;
          const line=L(start,end,t),twist=depth*.089*cos(PI*t*1.233+phase);
          const center=clamp((hi+lo)/2+twist,lo+radius,hi-radius);
          const s=center+(2*j-1)*radius;
          let h=.163+lift*body*pow(max(0,4*j*(1-j)),1.34);
          if(pond)h=.183+(j>=.31&&j<=.69?-.043:.029*body);
          return axis?base(s,line,h):base(line,s,h)
       };
       const bands=pond?[0,.049,.19,.282,.31,.69,.719,.826,.955,1]:[0,.076,.189,.388,.617,.771,.905,1];
       const points=[];
       let last;
       for(let i=0;i<=n;i++){
          const t=.5-.5*cos(PI*i/n),p=bands.map(v=>pointAt(t,v));
          const next=[];
          for(let j=0;j+1<bands.length;j++){
             const water=pond&&j===4,rim=pond&&(j===3||j===5);
             const tint=water?(west?0x31899e:0x388d8a):rim?0xcfb987:
                j===0||j===bands.length-2?0x63914d:j%3===1?swatch[1]:swatch[0];
             const kind=water?6:rim?4:1;
             const tone=.982+.073*sin(t*PI*5.17+j*1.63);
             const A=B.vertex(p[j],tint,kind,tone),D=B.vertex(p[j+1],tint,kind,tone);
             if(last){
                const [start,end]=last.index[j];
                B.quad(start,end,D,A);
                bedSheet(last.pts[j],last.pts[j+1],p[j+1],p[j])
             }
             next.push([A,D])
          }
          if(last)for(const j of [0,bands.length-1]){
             const a=last.pts[j],b=p[j];
             cap(B,a,b,.241,site.rim);
             ribbon(B,a,b,.267,0xe2d6b9,2,.019);
             ribbon(B,a,b,.058,style.metal,4,.027);
             if(j===0&&i%6<4)B.face(raise(a,-.036),raise(b,-.036),raise(b,-.059),raise(a,-.059),0xffcd89,5)
          }
          const row={t,pts:p,index:next};points.push(row);last=row
       }
       // Root and shadow positions interpolate on the actual triangulation.
       function on(t,w){
          const j=clamp(floor(Math.acos(1-2*t)*n/PI),0,n-1),i=clamp(bands.findIndex(v=>v>w)-1,0,bands.length-2);
          const a=points[j],b=points[j+1],r=clamp((t-a.t)/(b.t-a.t),0,1),f=clamp((w-bands[i])/(bands[i+1]-bands[i]),0,1);
          if(f>=r)return blend(blend(a.pts[i],a.pts[i+1],(f-r)/max(.0001,1-r)),b.pts[i+1],r);
          return blend(a.pts[i],blend(b.pts[i],b.pts[i+1],f/max(.0001,r)),r)
       }
       const F=(t,j)=>on(t,j===1?.999999:j);
       const broad=depth>8;
       const number=no===4?7:max(1,floor(length/(broad?5.77:7.434)));
       for(let j=0;j<number;j++){
          const t=.086+.828*(j+.37+.28*hash(id,j))/number,variation=hash(j,id);
          const lane=pond?(j%2?.215:.816):.364+.293*sin(j*3.7+phase);
          const pos=on(t,clamp(lane,.187,.831));
          const typ=no===4?treeKind:hash(id,j*31+71)<.19?3:(id+j)%3===1?1:0;
          const width=min(broad?3.69:2.849,depth*.47,2.99+1.444*variation);
          canopy(site,pos,id+j,typ,(no===4?7.87:5.78)+4.14*variation,width)
       }
       for(const u of both){
          const count=ceil(length/(u>0?.607:.714));
          const phaseA=tau*hash(id,34*u);
          for(let i=0;i<count;i++){
             const t=.048+.904*(i+.5)/count,j=id*101+i+43*u;
             const a=.5+u*(.381+.049*cos(t*8.84+phaseA));
             const pos=on(t,a),r=.328+.264*hash(id,i*5);
             const flower=sin(t*13+phaseA)>.054;
             undergrowth(site,pos,j,flower?1:2,r,.31+hash(id,j)*.326,flower?petals:swatch[0]);
             if(i%2===0){
                const b=on(t,.5+u*.285);
                undergrowth(site,b,j+71,0,.726+.268*hash(i,73),.36+.592*hash(id+27,i),i%3===0?0x588947:0x3e7741)
             }
          }
       }
       if(no<2){
          let have=false;
          for(const t of [.438,.618,.307,.748])if(!have)have=seat(F,length,t,0,depth);
          for(let t of [.145,.817])luminaire(site,on(t,.812),id+floor(t*41),no?2:0,3.34+hash(seed,no)*.644)
       }
       l.borders++;l.parkBeds++;
       if(pond){
          l.pools++;
          const count=no===1?5:9;
          for(let j=0;j<count;j++){
             const t=.186+.628*j/(count-1),p=on(t,.5);
             nozzle(site,p,id+j,.447+1.082*pow(sin(t*PI),2.74));
             l.grid.mark(p.x,p.z,1.808,1.808,.71,1)
          }
       }
    }
    // The curved edges are set out independently around each pavilion,
    // leaving a promenade loop and clear lateral paths between the beds.
    island(false,U0+1.11,U1-1.16,Z1+3.017,V1-.418,0,wet===0);
    island(true,V0+1.039,Z1+1.483,X1+2.94,U1-.617,1,wet===1);
    island(false,X0-.264,X1+.083,Z0-.172,Z1+.217,4);
    island(false,U0+.936,X1+.47,V0+.953,Z0-2.232,2);
    island(true,Z0-.129,Z1+.68,U0+.748,X0-2.281,3);
    // Two inlaid promenade bands connect the original portico to the
    // public plaza. They stop at the pavilion without passing below it.
    for(let i of [0,1]){
       const a=base(X1+1.358+.169*i,Z0-.472,.044),b=base(X1+1.358+.169*i,Z1+1.363,.044);
       const d=base(max(U0+2,X0+.061),Z1+1.363,.044);
       ribbon(B,a,b,i?.042:.081,i?style.metal:style.ink,4,.003);
       ribbon(B,b,offset(d,0,sz*i*.169),i?.042:.081,i?style.metal:style.ink,4,.003)
    }
 }

 // A cut-out sheet for foliage, painted once. The broad camphor, willow,
 // palm fan, blossoming plum and upright conifer each have their own crown
 // geometry. The lower row of the sheet supplies shrubs and flower spikes.
 function leafSheet(){
    const tex=R8.canvasTexture(1024,512,(p,W,H)=>{
       const rand=(i,j)=>hash(i+771,j+231);
       p.lineCap='round';
       function leaf(x,y,a,d,w,tint){
          p.save();p.translate(x,y);p.rotate(a);
          p.fillStyle=tint;
          p.beginPath();p.moveTo(0,0);p.bezierCurveTo(-w,-d*.325,-w*.527,-d*.764,0,-d);
          p.bezierCurveTo(w*.681,-d*.614,w*.674,-d*.29,0,0);p.fill();p.restore()
       }
       for(let k=0;k<8;k++){
          const palm=k===2,weeping=k===1,shrub=k===5,needle=k===4,flowers=k===6||k===3,reed=k===7;
          p.save();p.translate(256*(k%4),k>3?256:0);
          p.beginPath();p.rect(4,4,248,248);p.clip();
          const n=palm?1:shrub||flowers?24:reed?43:14;
          for(let b=0;b<n;b++){
             const tilt=(b+1)/(n+1),side=b%2?-1:1;
             const dx=side*(16+104*rand(b,k)),h=reed?148+91*rand(b,21):palm?228:83+157*rand(b+30,527);
             const startX=128+(palm?0:side*rand(b,47)*45),endX=palm?128:clamp(128+dx*(.571+.461*rand(b,83)),34,222);
             const baseY=palm||reed?247:221+21*rand(b,82);
             const t=.42*side*(endX-startX)+.1*(n-b);
             const node=f=>[L(startX,endX,f)+sin(PI*f)*t,baseY-f*h];
             if(reed){
                leaf(startX,baseY,(endX-startX)/201,h,7+6*rand(58,b),b%3?'#eff5ca':'#afc893');continue
             }
             const samples=palm?32:needle?24:13;
             p.strokeStyle=palm?'#acc486':'#8c9169';p.lineWidth=palm?4.13:1.69;
             p.beginPath();p.moveTo(startX,baseY);
             p.quadraticCurveTo((startX+endX)*.5+1.8*t,baseY-h*.49,endX,baseY-h);p.stroke();
             for(let j=0;j<samples;j++){
                const f=(j+1)/(samples+1),q=rand(j+89*b,k),a=(j%2?1:-1);
                const [x,y]=node(f);
                const size=palm?23+92*sin(PI*(f*.857+.116)):needle?39+17*q:weeping?47+19*q:19+26*q;
                const angle=palm?a*(1.37-.726*f):weeping?a*(.052+.657*q):a*(.329+1.02*q)+.472*side;
                const width=palm?8.44:needle?3.64:weeping?8.147:size*(shrub?.526:.372);
                const gray=138+Math.round(116*rand(j+449,b*13+k));
                const tone=flowers?'rgb('+gray+','+gray+','+gray+')':'rgb('+floor(gray*.96)+','+gray+','+floor(gray*.788)+')';
                leaf(x,y,angle,size,width,tone);
                if(flowers&&f>.481&&rand(b*79,j)>.32){
                   p.save();p.translate(x,y);
                   for(let i=0;i<5;i++){
                      p.rotate(tau/5);leaf(0,0,0,9.349,q*3.226+4.195,'#fff7eb')
                   }
                   p.fillStyle='#f7cf74';p.beginPath();p.arc(0,0,2.4,0,tau);p.fill();p.restore()
                }
             }
          }
          p.restore()
       }
       p.fillStyle='white';p.fillRect(0,0,6,6)
    },'街心花园 · 叶与花序');
    tex.anisotropy=2;return tex
 }
 const planting=new T.MeshPhongMaterial({map:leafSheet(),side:T.DoubleSide,vertexColors:true,alphaTest:.422,shininess:12,specular:0x141b12});
 planting.userData.islandLight=true;planting.name='街心花园 · 树影';
 planting.customProgramCacheKey=()=>'promenade-plants/1';
 planting.onBeforeCompile=sh=>{
    sh.uniforms.treeLamp=nightMix;
    const io='varying float leafTag;\n';
    sh.vertexShader='attribute float leafLayer;\n'+io+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n leafTag=leafLayer;');
    sh.fragmentShader=io+'uniform float treeLamp;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
       float lamplit=smoothstep(.15,.865,treeLamp);
       if(leafTag>1.5){
          outgoingLight=diffuseColor.rgb*(.76+lamplit*.95);
       }else if(leafTag>.5){
          vec3 leafN=inverseTransformDirection(normal,viewMatrix);
          vec3 diffuseLeaf=diffuseColor.rgb*(.337+.105*abs(leafN.y)+.094*treeLamp);
          outgoingLight=outgoingLight*.663+diffuseLeaf;
       }else outgoingLight+=diffuseColor.rgb*.107;
       #include <opaque_fragment>`)
 };
 function prototype(code,fine){
    const xyz=[],tint=[],uv=[],layer=[],ix=[];
    const h=(a,b)=>hash(a+33*code,b+577);
    const vertex=(x,y,z,c,t=0,u=.0029,v=.9941)=>{
       const i=xyz.length/3,colour=rgb(c);
       xyz.push(x,y,z);tint.push(colour.r,colour.g,colour.b);
       uv.push(u,v);layer.push(t);return i
    };
    function rod(a,b,r,R,c,n=6,t=0){
       const aspect=code>=8?7.562:2.484;
       const dy=(b[1]-a[1])*aspect,dx=b[0]-a[0],dz=b[2]-a[2],d=hypot(dx,dz);
       const l=max(.00001,hypot(dy,d)),u=d<.00001?1:dz/d,v=d<.00001?0:-dx/d;
       const q=v*dy/l,p=(u*dz-v*dx)/l,k=-u*dy/l;
       const start=xyz.length/3;
       for(let i=0;i<n;i++){
          const A=tau*i/n,C=cos(A),S=sin(A),x=u*C+q*S,y=p*S/aspect,z=v*C+k*S;
          vertex(a[0]+r*x,a[1]+r*y,a[2]+r*z,c,t);
          vertex(b[0]+R*x,b[1]+R*y,b[2]+R*z,c,t);
          const a0=start+i*2,b0=start+(i+1)%n*2;
          ix.push(a0,a0+1,b0,b0,a0+1,b0+1)
       }
    }
    // Bent cards meet at the vein. Leaves do not turn to face the camera.
    const spray=(k,p,a,len,width,rise,c,roll=0)=>{
       const cosA=cos(a),sinA=sin(a),i0=xyz.length/3,count=fine?2:1;
       const f=256*(k%4),g=k>=4?256:0;
       for(let j=0;j<=count;j++){
          const t=j/count,bow=t*(1-t),d=t*len;
          for(const side of both){
             const w=width*(j===0?.373:.518)*side;
             const x=p[0]+cosA*d+sinA*w,z=p[2]+sinA*d-cosA*w;
             const y=p[1]+rise*t+.133*bow+roll*side*.5;
             vertex(x,y,z,c,1,(f+(side===1?251:5))/1024,1-(g+251-246*t)/512)
          }
          const i=i0+2*j;
          if(j)ix.push(i-2,i-1,i+1,i-2,i+1,i)
       }
    };
    const trunk=(x,y,z)=>[x,y,z],bark=0x73523c;
    if(code<5){
       const palm=code===2,pine=code===4,willow=code===1,bloom=code===3;
       const root=trunk(0,-.027,0),foot=trunk(.004,.141,-.014),bend=trunk(palm?.066:.023,.482,.021);
       const stem=trunk(palm?.181:-.011,palm?.803:pine?.917:.684,.038);
       rod(root,foot,.086,.057,bark,fine?10:5);
       rod(foot,bend,.057,.052,bark,fine?8:5);rod(bend,stem,.052,.033,0x836444,fine?8:5);
       if(palm){
          const n=fine?23:12;
          for(let i=0;i<n;i++){
             const a=i*2.399,k=h(i,1),len=.473+.691*k,rise=.194-.291*k;
             if(fine)rod(stem,[stem[0]+.412*cos(a),stem[1]+.057,stem[2]+.412*sin(a)],.017,.01,0x7d7e38,4);
             spray(2,stem,a,len,.592,rise,lerpRGB(0x437247,0x8cab4c,h(1,i)),.066*cos(i))
          }
       }else{
          const n=fine?(pine?24:15):8;
          for(let j=0;j<n;j++){
             const t=(j+.24)/n,a=j*2.399+.43;
             const v=pine?.335+t*.531:.494+.292*t;
             const u=pine?.781*(1-t)+.087:.464+.211*h(j,17)-.241*t;
             const pos=trunk(u*cos(a),v,u*sin(a));
             const base=pine?[0,v-.069,.029]:[.013,.388+.117*t,.008];
             const x=.443*(pos[0]+base[0]),z=.443*(pos[2]+base[2]);
             if(fine){
                const b=trunk(x,L(v,base[1],.341),z);
                rod(base,b,.029,.021,bark,6);
                rod(b,pos,.021,.008,0x8b7146,5);
                if(j%2)rod(b,trunk(pos[0]*.581,v+.116,pos[2]*.716),.013,.004,bark,4)
             }else rod(base,pos,.029,.012,bark,4);
             const leaves=fine?7:4;
             for(let k=0;k<leaves;k++){
                const angle=a+tau*(k*.382+j*.153),rise=pine?.097:willow?.03+.171*cos(k*2.4):.13+.106*sin(1.208*k+j);
                const size=(pine?1-t*.77:.776+.19*h(j,k))*(fine?.731:.96);
                const flower=bloom&&h(k,j)>.481;
                const color=flower?lerpRGB(0xffc8c2,0xe97581,h(j*3,k)):
                     pine?lerpRGB(0x234d39,0x587b45,h(j,k)):willow?lerpRGB(0x43713d,0x95ab4f,h(j,k)):
                     lerpRGB(0x285637,0x7c9f44,h(j,k));
                spray(flower?3:bloom?0:code,pos,angle,size*.546,size,rise,color,.115*sin(k+j))
             }
          }
          for(let i=0;i<(fine?11:6);i++)spray(pine?4:0,[0,pine?.85:.741,0],2.4*i,pine?.166:.628,pine?.341:.884,
              .195+.036*cos(i*7),pine?0x478050:0x729456)
       }
    }else if(code<=7){
       const n=fine?11:5;
       for(let i=0;i<n;i++){
          const a=i*2.4,scale=.679+.311*h(i,409);
          const r=code===7?.227:.343;
          const c=lerpRGB(0x95ac89,0xffffff,h(i,7));
          spray(code,[cos(a)*r,-.127,sin(a)*r],a,.692*scale,1.318,.84*scale,c,.21*sin(a));
          if(i%2===0)spray(code,[0,.026,0],a+.327,.317,1.22,1,c)
       }
    }else{
       const k=code-8,metal=0x314449,gilt=0xc8a269,milk=0xffe2a2;
       const stem=(y,h,r,R,c=metal,glow=0)=>rod([0,y,0],[0,h,0],r,R,c,fine?10:6,glow);
       stem(-.042,.14,.192,.147);stem(.108,.939,.129,.078);
       stem(.12,.146,.19,.19,gilt);stem(.739,.756,.113,.112,gilt);
       if(k===1){
          for(let i of both){
             rod([0,.726,0],[.618*i,.952,0],.064,.084,metal,5);
             rod([.618*i,.856,0],[.618*i,.994,0],.13,.237,milk,8,2);
             rod([.618*i,.995,0],[.618*i,1.022,0],.276,.082,gilt,8)
          }
       }else if(k===2){
          stem(.763,.938,.29,.463,milk,2);stem(.936,.955,.533,.539,metal);
          stem(.957,1.011,.521,.117,gilt);
          if(fine)for(let i=0;i<6;i++)rod([cos(i*PI/3)*.312,.764,sin(i*PI/3)*.312],
             [cos(i*PI/3)*.473,.947,sin(i*PI/3)*.473],.021,.024,gilt,4)
       }else if(k===3){
          stem(.782,.995,.171,.166,milk,2);stem(.984,1.021,.258,.163,gilt);
          if(fine)for(let e of both)rod([.223*e,.726,0],[.223*e,1.029,0],.032,.032,metal,4)
       }else{
          const n=fine?18:10;
          for(let j=0;j<n;j++){
             const p=(i,y,r)=>[r*cos(tau*i/n),y,r*sin(tau*i/n)];
             rod(p(j,.953,.696),p(j+1,.953,.696),.098,.098,metal,5);
             rod(p(j,.934,.682),p(j+1,.934,.682),.071,.071,milk,5,2);
             if(j%3===0)rod([0,.829,0],p(j,.956,.713),.047,.047,gilt,5)
          }
       }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('color',new T.Float32BufferAttribute(tint,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setAttribute('leafLayer',new T.Float32BufferAttribute(layer,1));
    g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
    return g
 }

 // At the two southern corners there is no carriageway to meet. Land the
 // edge in a low, planted berm instead of exposing a square slab above grass.
 function shoreline(site,e,B,cast){
    const {m}=site,q=m.q;
    if(q.key!=='step'||!e.h||e.d<0||e.street||e.neighbour)return;
    const l=m.forecourt,seed=357+site.c.i*319;
    const lo=e.ends[0].x+1.761,hi=e.ends[1].x-1.761;
    const n=ceil((hi-lo)/1.81),s=6;
    const vertex=(t,d)=>{
       const x=L(lo,hi,t),v=e.outer(x);
       const w=pow(max(.003,sin(t*PI)),.593),a=sin(.068*(x-q.x)+.842);
       const r=w*(14.61+3.327*a+1.364*cos(t*9.64+seed));
       const z=v.v+d*r;
       const edge=groundY(x,z);
       const y=L(v.y,edge+.007,d*d*(3-2*d))+.77*w*sin(PI*d)*(.714+.37*a);
       return point(x,y,z)
    };
    let prev;
    for(let i=0;i<=n;i++){
       const row=[];
       for(let j=0;j<=s;j++){
          const p=vertex(i/n,j/s);
          const color=j===0?0x53754d:j<3?0x719d57:0x71924d;
          const k=B.vertex(p,color,1,j===0?.713:1);
          if(i&&j){
             const a=prev[j-1],b=prev[j],c=row[j-1];
             B.quad(a.k,b.k,k,c.k);cast(a.p,b.p,p,c.p)
          }
          row.push({p,k});
          if(i>1&&i<n-1&&j===2&&i%3===1){
             const r=2.69+1.271*hash(i,seed+28);
             canopy(site,p,seed+13*i,i%4===0?3:i%2?0:1,6.3+4.031*hash(i,seed),r)
          }
          if(i&&j===1&&i%2===0){
             undergrowth(site,p,i+seed,0,.897,.741,i%4?0x789352:0x86a852);
             undergrowth(site,vertex((i-.52)/n,.19),i+seed,1,.567,.64,0xf8bbaa)
          }
       }
       prev=row
    }
 }
 function nozzle(site,p,seed,spread){
    const l=site.m.forecourt;
    l.jets.push({x:p.x,y:p.y+.043,z:p.z,seed,spread})
 }
 // Short, staggered jets in the shallow reflecting pools. All droplets
 // share a clock, but each follows its own arc from nozzle to waterline.
 function fountains(m){
    const l=m.forecourt;
    if(!l.jets.length)return;
    const xyz=[],motion=[],phase=[];
    for(const p of l.jets){
       for(let i=0;i<87;i++){
          const drift=hash(i,p.seed)*tau,fan=.121+.167*hash(i,29+p.seed);
          xyz.push(p.x-m.q.x,p.y-m.G,p.z-m.q.z);
          motion.push(cos(drift)*fan,sin(drift)*fan,p.spread*(.867+.172*hash(i,p.seed+4)),i/87);
          phase.push(hash(173,p.seed)*tau)
       }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('flightGA',new T.Float32BufferAttribute(motion,4));
    g.setAttribute('phaseGA',new T.Float32BufferAttribute(phase,1));
    g.computeBoundingSphere();g.boundingSphere.radius+=4;
    const mist=new T.ShaderMaterial({uniforms:{t:waveTime,hour:nightMix},transparent:true,depthWrite:false,
       vertexShader:`attribute vec4 flightGA;attribute float phaseGA;
        uniform float t,hour;varying float a;varying vec3 hue;
        void main(){
           float pulse=.741+.259*sin(t*1.77+phaseGA);
           float age=sqrt(8.*flightGA.z/9.81);
           float k=fract(t/age+flightGA.w);
           vec3 p=position;
           p.y+=4.*k*(1.-k)*pulse*flightGA.z;
           p.xz+=flightGA.xy*k*(.17+k*k*1.79);
           vec4 eye=modelViewMatrix*vec4(p,1.);
           gl_Position=projectionMatrix*eye;
           gl_PointSize=clamp((37.+24.*pulse)/max(1.2,-eye.z),1.09,6.4);
           a=(.78-.289*k)*(.59+.419*pulse)*(1.-smoothstep(55.,158.,-eye.z));
           hue=mix(vec3(.79,.916,1.),vec3(.57,.973,.966),hour);
        }`,
       fragmentShader:`varying float a;varying vec3 hue;
        void main(){vec2 d=gl_PointCoord*2.-1.;gl_FragColor=vec4(hue,a*(1.-smoothstep(.1,1.,dot(d,d))));}`
    });
    const o=l.spray=new T.Points(g,mist);o.name='晴川东岸 · 水镜跳泉';
    o.position.set(m.q.x,m.G,m.q.z);m.root.add(o)
 }

 // A single ring of inlay leads to the doorposts. The metal bases
 // descend to the kerb even at the narrowest (3 m) boulevard setback.
 function welcome(site,B){
    const {c,m}=site,s=m.style,e=site.z[0],d=e.width(c.x);
    const at=(x,t,y=.035)=>e.at(c.x+x,d*t,y);
    for(let side of both){
       for(let x of [7.848,7.648,4.568]){
          const a=at(x*side,.036),b=at(x*side,.93);
          ribbon(B,a,b,x===7.848?.112:.041,x===7.648?s.ink:s.metal,4,.011)
       }
       for(let i=0;i<4;i++)ribbon(B,at(side*(4.995+i*.481),.765),at(side*(5.217+i*.481),.765),.046,s.light,5,.009);
       for(const [x,z,w,span] of [[6.456,3.634,.434,.471],[5.735,.54,.986,.15]]){
          const x0=c.x+side*x,z0=c.t-z;
          const p=(u,v)=>point(x0+u*w,m.G+.016,z0+v*span);
          const a=p(-1,-1),b=p(1,-1),t=p(1,1),l=p(-1,1);
          B.face(a,b,t,l,site.rim,2);
          cap(B,a,b,.164,site.rim);cap(B,b,t,.164,site.rim);
          cap(B,t,l,.164,site.rim);cap(B,l,a,.164,site.rim)
       }
    }
 }
 function build(m){
    const q=m.q;
    const land=m.forecourt={sites:[],trees:[],lamps:[],benches:[],foliage:[],jets:[],gardens:0,pools:0,borders:0,parkBeds:0,
       grid:raster(m),palette:accents[q.key]};
    const B=batch(m,m.root,'商场 · 人行铺地与花园');
    const writer=()=>{
       const s=Skins10.create(0,0,0,.146);
       return (a,b,c,d)=>s(vector(a),vector(b),vector(c),vector(d))
    };
    const deck=writer(),beds=writer(),berm=writer();
    for(const c of m.cells){
       const site=makeSurvey(m,c),s=m.style;
       Object.assign(site,{placed:[],paving:land.palette[3],rim:lerpRGB(s.stone,s.ink,.483),trim:lerpRGB(s.stone,s.ink,.314)});
       for(const e of site.edges)paving(site,e,B,deck);
       if(c.garden)garden(site,B,beds);
       else for(const e of site.edges)plantEdges(site,e,B,beds);
       if(c===m.gate)welcome(site,B);
       shoreline(site,site.z[1],B,berm);
       land.sites.push(site)
    }
    land.floor=B.finish();fountains(m);
    places.push(land);
    stats[q.key]={sites:land.sites.length,entries:land.sites.reduce((n,s)=>n+s.paths.length,0),trees:land.trees.length,
       lamps:land.lamps.length,benches:land.benches.length,borders:land.borders,gardens:land.gardens,parkBeds:land.parkBeds,
       pools:land.pools,foliage:land.foliage.length,triangles:land.floor.geometry.index.count/3};
    return land
 }
 for(const m of Galleria10.malls)build(m);
 const root=R8.group('街心花园 · 乔木与灯具',scene),sets=new Map();
 function select(p,k,fine){
    const key=k*2+Number(fine);
    let row=sets.get(key);
    if(!row){
       row={k,fine,items:[],geom:prototype(k,fine),mesh:null};
       sets.set(key,row)
    }
    row.items.push(p)
 }
 function render(row){
    const n=row.items.length;
    if(!n){if(row.mesh)row.mesh.visible=false;return}
    if(!row.mesh||row.mesh.instanceMatrix.count<n){
       if(row.mesh){row.mesh.removeFromParent();row.mesh.dispose()}
       const maxCount=max(12,2**ceil(Math.log2(n))),mesh=row.mesh=new T.InstancedMesh(row.geom,planting,maxCount);
       mesh.frustumCulled=false;mesh.name='街心花园 · '+(row.k<5?'乔木':row.k<8?'花境':'庭灯');
       mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
       mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(maxCount*3),3);
       mesh.instanceColor.setUsage(T.DynamicDrawUsage);
       mesh.castShadow=row.fine&&row.k<5;mesh.receiveShadow=true;root.add(mesh)
    }
    const o=row.mesh,a=o.instanceMatrix.array,tint=o.instanceColor.array;
    o.visible=true;o.count=n;
    for(let i=0;i<n;i++){
       const p=row.items[i],x=cos(p.angle)*p.radius,z=sin(p.angle)*p.radius,j=i*16;
       a[j]=x;a[j+1]=0;a[j+2]=-z;a[j+3]=0;
       a[j+4]=0;a[j+5]=p.high;a[j+6]=a[j+7]=0;
       a[j+8]=z;a[j+9]=0;a[j+10]=x;a[j+11]=0;
       a[j+12]=p.x;a[j+13]=p.y;a[j+14]=p.z;a[j+15]=1;
       const c=rgb(row.k>=8?0xffffff:p.tone??0xffffff);
       tint[i*3]=c.r;tint[i*3+1]=c.g;tint[i*3+2]=c.b
    }
    for(const attr of [o.instanceMatrix,o.instanceColor]){
       attr.clearUpdateRanges();attr.addUpdateRange(0,n*attr.itemSize);attr.needsUpdate=true
    }
 }
 const frustum=new T.Frustum(),matrix=new T.Matrix4(),sphere=new T.Sphere();
 function update(cam,q){
    for(const row of sets.values())row.items.length=0;
    const eye=cam.position,low=q===0;
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    for(const m of Galleria10.malls){
       const land=m.forecourt;
       if(!m.root.visible)continue;
       const dx=max(0,abs(m.q.x-eye.x)-m.q.w),dz=max(0,abs(m.q.z-eye.z)-m.q.d);
       const level=eye.y-m.G,near=dx*dx+dz*dz+level*level;
       land.floor.visible=near<1620**2;
       if(land.spray)land.spray.visible=near<(low?93:167)**2;
       if(near>(low?547:802)**2)continue;
       const park=m.q.key==='step';
       for(const [group,limit,sharp,type] of [
          [land.trees,low?406:666,low?33:71,0],[land.lamps,low?158:282,low?36:67,2],
          [land.foliage,low?86:park?235:127,low?22:39,1]
       ]){
          if(near>limit*limit)continue;
          for(const p of group){
             const x=p.x-eye.x,z=p.z-eye.z,y=p.y-eye.y;
             const d=x*x+z*z+y*y;
             if(d>limit*limit)continue;
             sphere.center.set(p.x,p.y+p.high*.5,p.z);
             sphere.radius=.38+max(p.high*.61,p.radius*1.39);
             if(!frustum.intersectsSphere(sphere))continue;
             select(p,type===1?p.kind+5:type===2?p.kind+8:p.kind,d<sharp*sharp)
          }
       }
    }
    for(const row of sets.values())render(row)
 }
 detailCallbacks.push(update);
 return {entries,places,stats,root,update}
})();
