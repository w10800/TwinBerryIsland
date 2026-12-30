// Mountain cloud forest, secondary growth and the coastal tree line.
// A reproducible 192 m tile has 256 candidate positions. At ground level
// the physics solver and the foliage renderer request exactly the same tile.
const Nature10=(()=>{
 const {hash,noise,smooth:S}=R8;
 const root=R8.group('森林、沿海与街道行道树',scene);
 // One island-scale surface atlas, metre-registered with the travel map.
 // It keeps roads, forest clearings, airports and harbour streets readable
 // at cruise altitude when a road would otherwise be a fraction of a pixel.
 function makeLandAtlas(){
   const w=2432,h=1584,c=document.createElement('canvas');
   c.width=w;c.height=h;
   const ctx=c.getContext('2d');
   ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);
   ctx.setTransform(1/8,0,0,1/8,9728/8,9280/8);
   ctx.lineJoin=ctx.lineCap='round';
   const stroke=(pts,width,tint)=>{
     ctx.beginPath();
     for(let p of pts)ctx.lineTo(p[0],p[1]);
     ctx.strokeStyle=tint;ctx.lineWidth=width;ctx.stroke()
   };
   const apron=(x,z,w,d,c)=>{ctx.fillStyle=c;ctx.fillRect(x-w/2,z-d/2,w,d)};
   function garden(x,z,r,g){
      const t=ctx.createRadialGradient(x,z,r*.236,x,z,r);
      t.addColorStop(0,'rgba(25,219,123,'+g+')');t.addColorStop(1,'rgba(49,156,73,0)');
      ctx.fillStyle=t;ctx.fillRect(x-r,z-r,r*2,r*2)
   }
   for(let t of town.areas)for(let b of t.buildings){
      garden(b.x,b.z,89+hash(b.index,17)*82,.386)
   }
   for(let [x,z,r] of [[344,-444,186],[615,-496,417],[1001,-276,256],[872,-446,216],[-263,-311,104],[-335,-99,116],[55,-390,276],[-32,-33,127]]){
       garden(x,z,r,.726)
   }
   apron(3350,-390,2982,258,'#0ab430');
   apron(2700,-90,1180,462,'#24b759');
   apron(3350,-390,2660,48,'#cf7d64');
   apron(3350,-263,2600,23,'#8f6e6d');
   for(let r of [...Arteries10.routes,...CoastLink100.routes]){
      const span=r.lanes===12?r.width:24;
      stroke(r.points,span+22,'#1e8b33');stroke(r.points,span,'#a58257')
   }
   for(let q of town.areas){
     for(let b of q.buildings){
       const w=b.rx*2||(b.c?21:17),d=b.rz*2||(b.c?17:21);
       apron(b.x,b.z,w+7,d+6,'#8a9b67')
     }
     for(let r of q.streets){
       const p=r.points?r.points().map(d=>r.orientation?[d,r.cross+r.bend(d)]:[r.cross+r.bend(d),d]):r.orientation?[[r.a,r.cross],[r.b,r.cross]]:[[r.cross,r.a],[r.cross,r.b]];
       stroke(p,r.width,'#ad9261')
     }
     for(const link of q.ways10?.links||[])stroke(link.points,link.width,'#ad9261');
     for(const walk of q.ways10?.walks||[])stroke(walk.points,walk.width,'#82722e');
   }
   for(let e of Roads9.routes)stroke(e.pts,e.width,'#a28742');
   town.terrain?.jadeWest?.atlas(stroke,apron);
   for(let e of Canal10.streets)stroke(e.points,e.width||11,'#b48b32');
   for(let e of Massif.paths){
      const row=[];
      for(let d=0;d<e.length;d+=9){const v=e.at(d);row.push([v.x,v.z])}
      stroke(row,6,'#82722e')
   }
   const tex=new T.CanvasTexture(c);tex.flipY=false;tex.name='岛屿 · 林缘与街区表面';
   tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
   tex.generateMipmaps=true;landUse10.value=tex
 }
 // Coastal avenue palms use the same bent stem and 4-part collider
 // as the beach. Store their deduplicated sites for Littoral9 to batch.
 const avenuePalms=[];
 const tile=192,cell=12,limit=16;
 const active=new Map(),streets=new Map(),scratch=[],town=Boroughs10;
 makeLandAtlas();
 const tileKey=(u,v)=>u*128+v;
 const colour=new T.Color(),bark=new T.Color(0xbf9765);
 const low=Canopy10.proxy;
 let cityCount=0;
 const palettes=[0xbdd297,0x9ab89c,0x98b677,0xb3b9a2,0xe8d6ae];
 const flora=[[],[],[],[]];
 const horizon=packScene9.horizon();
 const prior=new V(1e5,1e5,1e5);
 let lastQ=-1,frame=0;
 function atlas(x,z){
    if(x> -1515&&x<1577&&z> -1631&&z<421)return true;
    if(x>-936&&x< -192&&z>424&&z<1342||x>301&&x<1179&&z>493&&z<1192||x> -281&&x<211&&z> -2822&&z< -2202)return true;
    // Retain the terminal, taxiways, runway lights and the rail forecourt.
    // Measure the approach by climbing back along the final descent. Allow
    // trees beyond it only where terrain and crown stay below the aircraft.
    if(x>1804&&x<4895&&z> -523&&z<119||x>1480&&x<1896&&z>=-220&&z<147)return true;
    if(x>1564&&x<7860&&abs(z+390)<108){
       if(x<5010||groundY(x,z)+39>.091*(x-4580))return true
    }
    return false
 }
 // A coarse distance grid supplies height, but route protection uses the
 // true road edge and the swept radius of the canopy at turns.
 // A wing can project beyond a town's old elliptical flat pad. Index
 // these extensions by the same cells as the wild forest, not by districtAt.
 const shops=new Map();
 for(const q of town.towns)if(q.mall){
    const w=q.w+185,h=q.d+185;
    for(let i=Math.floor((q.x-w)/tile);i<=Math.floor((q.x+w)/tile);i++)
    for(let j=Math.floor((q.z-h)/tile);j<=Math.floor((q.z+h)/tile);j++){
       const k=tileKey(i,j);
       if(!shops.has(k))shops.set(k,[]);
       shops.get(k).push(q)
    }
 }
 function shopAt(x,z){
    const a=shops.get(tileKey(Math.floor(x/tile),Math.floor(z/tile)));
    if(!a)return false;
    for(const q of a)if(GalleriaPlan10.reserved(q,x,z,0,0,5.6))return true;
    return false
 }
 function protectedAt(x,z){
    if(partial9.civicLand104?.reserved(x,z,5.7))return true;
    if(partial9.community104?.reserved(x,z,5.88))return true;
    // The airport exclusion ends at z=119. The coastal spline starts
    // at z=176. Reserve the intervening 16 m deck and its canopy setback.
    if(z>=119&&z<176.25&&abs(x-2840)<15.52)return true;
    if(partial9.airportOverlook?.reserved(x,z,5.7))return true;
    if(partial9.pocketVale?.reserved(x,z,3.9)||partial9.meadowParks?.reserved(x,z,4.7))return true;
    if(partial9.estuaryTown?.reserved(x,z,4.28)||partial9.flowerAxis?.reserved(x,z,3.6)||partial9.tideLandings?.reserved(x,z,5.6))return true;
    if(partial9.pearlBanks?.reserved(x,z,4.25)||partial9.pearlParks?.reserved(x,z,6))return true;
    if(town.terrain?.jadeWest?.reserved(x,z,4.89))return true;
    if(partial9.groves?.reserve(x,z,3.55))return true;
    if(typeof karstReserve10==='function'&&karstReserve10(x,z,4.29))return true;
    if(partial9.passRoad?.reserved(x,z,6.5))return true;
    if(TownWays10.reserved(x,z,5.8))return true;
    if(typeof Elevated10!=="undefined"&&Elevated10.reserved(x,z,6))return true;
    if(atlas(x,z)||coast(x,z)>-5.8||shopAt(x,z))return true;
    if(Arteries10.distance(x,z)<6.79||CoastLink100.reserved(x,z,6.54))return true;
    const q=town.districtAt(x,z);
    if(q&&((x-q.x)/q.w)**2+((z-q.z)/q.d)**2<.79)return true;
    if(Province.star10?.reserve(x,z,4.12)||partial9.walk100?.reserved(x,z,3.7))return true;
    return false
 }
 // Trim only the crowns which overlap the observation deck's two
 // long-lens sightlines. A feathered edge retains the surrounding grove.
 function lensHeight(x,y,z,h){
    const park=partial9.airportOverlook;
    if(!park||x<1745||x>2730||z<84||z>304)return h;
    const eye=park.eye;
    for(const shot of park.shots){
       const [tx,ty,tz]=shot.target,dx=tx-eye.x,dz=tz-eye.z;
       if(dx<=0)continue;
       const u=((x-eye.x)*dx+(z-eye.z)*dz)/(dx*dx+dz*dz);
       if(u<=0||u>=1)continue;
       const r=abs((x-eye.x)*dz-(z-eye.z)*dx)/hypot(dx,dz),width=6.65+u*34+h*.328;
       if(r>=width+9)continue;
       const maxH=max(4.18,(eye.y+(ty-eye.y)*u-y-3.86)/1.19);
       h-=max(0,h-maxH)*(.991-.991*S(width,width+9,r))
    }
    return h
 }
 // The last 117 m radius curve and the terminal walk lie just beyond the
 // airfield's z=119 tree boundary. Fit each actual crown into the verge
 // and plant nothing where the full trunk would pierce the box girder.
 function railTreeHeight(x,z,h){
    if(x<1896||x>2715||z<119||z>155)return h;
    const offset=x<1984?hypot(1984-x,z-17)-117:z-134;
    const rail=max(-6.20-offset,offset-9.94,x-2695.69);
    const ramp=max(2695.54-x,x-2703.87,z-143.96);
    const cap=(min(rail,ramp)-1.24)/.417;
    return cap<4.18?0:min(h,cap)
 }
 function getCell(i,j,renew=true){
    const key=tileKey(i,j),known=active.get(key);
    if(known){if(renew)known.frame=frame;return known}
    const ax=i*tile,az=j*tile;
    const parcel={frame,data:null,ax,az,count:0};
    active.set(key,parcel);
    if(coast(ax+96,az+96)>148)return parcel;
    if(ax>=-1515&&ax+192<=1577&&az>=-1631&&az+192<=421)return parcel;
    const out=new Float32Array(limit*limit*6);
    for(let u=0;u<limit;u++)for(let v=0;v<limit;v++){
       const a=i*limit+u,b=j*limit+v,n=(u+v*limit)*6;
       const x=(a+.139+.722*hash(17*a+413,b-31))*cell;
       const z=(b+.139+.722*hash(a+671,191*b-222))*cell;
       const wet=noise(x*.00534+12.62,z*.00473+.63);
       const wind=noise(x*.0156-13.444,z*.0172);
       // A lakeside canopy gives way to scrub and then exposed rock.
       // Reduce height and density by grade instead of cutting a straight
       // tree line along a single contour. No additional collision grid.
       const shore=z< -1950&&(x>2710&&x<5580&&z> -4960||x< -4060&&x> -5710&&z> -4160);
       const humidity=shore?1-S(91,226,-coast(x,z)):0;
       const chance=S(.207,.638,.69*wet+.31*wind+.176*humidity);
       const spec=hash(a+3261,b*187+2);
       if(spec>.91*chance||protectedAt(x,z))continue;
       const y=groundY(x,z),grade=abs(groundY(x-3,z)-groundY(x+3,z))+abs(groundY(x,z-3)-groundY(x,z+3));
       if(y<.82)continue;
       if(humidity>0){
          const tolerance=1-S(2.55+humidity*1.357,6.66+humidity*(6.91+3.46*wind),grade);
          if(spec>.91*chance*tolerance)continue
       }else if(grade>6.66||grade>3.96&&spec>.18)continue;
       const seaward=-coast(x,z),m=hash(329+b,-667+a*331);
       const height=(9.36+8.433*hash(a*3-41,b+89)+wet*5.48)*(1-.46*S(1.46,6.33,grade))*(.76+.24*S(0,36,seaward));
       const h=railTreeHeight(x,z,Airport10.treeHeight(x,y,z,lensHeight(x,y,z,height)));
       if(h<=0)continue;
       const kind=seaward<36&&m<.72-.32*humidity&&grade<4.3?4:floorKind(y,wind,m);
       out[n]=x;out[n+1]=y;out[n+2]=z;out[n+3]=h;out[n+4]=kind;
       out[n+5]=hash(a*43+7,b*761+6);
       parcel.count++
    }
    if(parcel.count>0)parcel.data=out;
    return parcel
 }
 // Small scenery patches query the same tree origins used for rendering.
 // Do not keep a terrain cell pinned simply because a garden consulted it.
 function forTrees(x,z,r,fn){
    if(!(r>=0&&Number.isFinite(x+z+r)))return;
    for(let i=Math.floor((x-r)/tile);i<=Math.floor((x+r)/tile);i++)
    for(let j=Math.floor((z-r)/tile);j<=Math.floor((z+r)/tile);j++){
       const data=getCell(i,j,false).data;
       if(!data)continue;
       for(let n=0;n<data.length;n+=6){
         if(!data[n+3]||(data[n]-x)**2+(data[n+2]-z)**2>r*r)continue;
         fn(data[n],data[n+1],data[n+2],data[n+3],data[n+4],data[n+5])
       }
    }
 }
 function floorKind(y,r,t){
    if(y>168)return t<.55?2:3;
    return (Math.floor(t*3.99)+Math.floor(r*5.664))%4
 }
 function guard(x,z,y,r,h){
    if(atlas(x,z)||y>502)return false;
    const q=getCell(Math.floor(x/tile),Math.floor(z/tile),false);
    if(!q.data)return false;
    const i=Math.floor((x-q.ax)/cell),j=Math.floor((z-q.az)/cell);
    const D=q.data,n=(i+j*16)*6,th=D[n+3];
    if(!th||y>D[n+1]+th*.817||y+h<D[n+1]-.442)return false;
    return (x-D[n])**2+(z-D[n+2])**2<(r+th*.0257)**2
 }
 // Shallow, flush tree wells. Keep the root collar in dark earth, with
 // recessed drainage channels, a bronze rim and stone trim outside it.
 // The paving stays walkable. One mesh serves all visible paved streets.
 const grates=new Map();
 function rememberWell(key,x,y,z,h,rotation){
    if(!grates.has(key))grates.set(key,[]);
    grates.get(key).push({x,y,z,r:clamp(h*.061+.236,.734,.969),rotation})
 }
 function makeWell(){
   const g=new T.Group(),m=R8.model(g,false),metal=R8.plain;
   const point=(a,r,h)=>[sin(a)*r,h,cos(a)*r];
   const arc=(a,b,start,end,h,colour,y=h)=>{
      m.face(point(a,start,h),point(a,end,y),point(b,end,y),point(b,start,h),colour,metal)
   };
   const iron=0x374746,tea=0x685446,brass=0xb29262;
   for(let j=0;j<48;j++){
      const a=TAU*j/48,b=TAU*(j+1)/48,tone=j%2?0x354746:0x3e4d4a;
      // Stone surround is slightly chamfered along the outside.
      arc(a,b,.926,1,.019,0x998a71,.006);
      arc(a,b,.856,.926,.019,j%6?0xc8bcaa:0xa59985);
      arc(a,b,.844,.857,.016,brass,.019);
      arc(a,b,.811,.844,.016,iron);
      arc(a,b,.426,.812,.007,0x1a2422);
      arc(a+.016,b-.016,.457,.81,.015,tone);
      arc(a,b,.62,.645,.016,0x50615e);
      arc(a,b,.431,.458,.016,0x63594b);
      arc(a,b,.405,.431,.012,brass,.016);
      arc(a,b,.208,.405,.009,j%3===0?0x47392d:0x4d4033);
      arc(a,b,.001,.208,.013,0x28231b,.009);
      if(j%6===0){
        m.disc(.742*sin(a),.018,.742*cos(a),.022,.011,brass,metal,7)
      }
      if(j%2===0){
        const d=.265+.122*R8.hash(j,476),v=R8.hash(35,j);
        m.panel(d*sin(a),.014,d*cos(a),.025+.04*v,.009,.026, v>.8?0x927b58:tea,metal,0,[0,a+.184*v,0])
      }
   }
   m.end();
   const wells=new T.InstancedMesh(g.children[0].geometry,metal,144);
   wells.name='铺装 · 青铜篦与树池';wells.visible=false;wells.count=0;
   wells.frustumCulled=false;wells.receiveShadow=true;
   wells.instanceMatrix.setUsage(T.DynamicDrawUsage);
   root.add(wells);
   return wells
 }
 const wellBatch=makeWell(),wellPose=new T.Matrix4();
 function displayWells(eye,q){
   const limit=eye.y<300?(q===2?86:q===1?65:46):0;
   const cap=wellBatch.instanceMatrix.count;
   let n=0;
   if(limit)for(let cell of scratch){
      if(cell.r>(limit+138)**2||n===cap)break;
      const wells=grates.get(tileKey(cell.i,cell.j));if(!wells)continue;
      for(const p of wells){
         if(n===cap)break;
         const x=p.x-eye.x,z=p.z-eye.z;
         if(x*x+z*z+(p.y-eye.y)**2>limit**2||horizon.outside(x,z,2.4,false))continue;
         const a=p.rotation*TAU,c=p.r*cos(a),s=p.r*sin(a);
         wellPose.set(c,0,s,p.x,0,1,0,p.y,-s,0,c,p.z,0,0,0,1);
         wellBatch.setMatrixAt(n++,wellPose)
      }
   }
   wellBatch.count=n;wellBatch.visible=n>0;
   if(n){
      const attr=wellBatch.instanceMatrix;attr.clearUpdateRanges();attr.addUpdateRange(0,n*16);attr.needsUpdate=true
   }
 }

 function streetTree(x,y,z,h,k,paved=false,town=null){
    h=Airport10.treeHeight(x,y,z,h);
    if(h<=0)return;
    const key=tileKey(Math.floor(x/tile),Math.floor(z/tile));
    let t=streets.get(key);if(!t){t=[];streets.set(key,t)}
    if(t.some((v,i)=>i%6===0&&(v-x)**2+(t[i+2]-z)**2<11.19))return;
    const u=hash(Math.floor(x*413),Math.floor(z*83));
    if(paved)rememberWell(key,x,y,z,h,u);
    if(k===4&&coast(x,z)>-432){
       // Keep the palm's curving lower stem parallel to its street tree
       // row. The crown can lean freely above the two pedestrian paths.
       let heading=null;
       if(paved&&town){
          let best=.056;
          for(const r of town.streets){
             const d=r.orientation?x:z;if(d<r.a||d>r.b)continue;
             const gap=abs(abs((r.orientation?z:x)-r.cross-r.bend(d))-(r.width*.5-1.041));
             if(gap>=best)continue;
             best=gap;
             const turn=Math.atan2(r.bend(d+.53)-r.bend(d-.53),1.06);
             heading=r.orientation?turn:PI/2-turn
          }
       }
       avenuePalms.push([x,y,z,h,TAU*u,heading]);
       t.push(x,y,z,0,k,u);++cityCount;return
    }
    // Street beds need a root flare contained inside the soil aperture.
    t.push(x,y,z,h,paved?k+8:k,u);++cityCount;
    block(x,z,h*.046,h*.046,0,y-.27,y+h*.795,'trunk')
 }
 for(const q of town.areas)for(let [x,z,h,a] of q.trees){
    if(shopAt(x,z))continue;
    const k=hash(Math.floor(x*4),Math.floor(z*5));
    streetTree(x,(q.streetY?.(x,z)??q.G)+.047,z,h,a===2||a&&k<.445?4:(0|k*3.999),!q.marine,q)
 }
 for(let [x,z,h,t,base] of town.parkTrunks){
    const q=town.districtAt(x,z);
    // The graded river gardens own their surveyed trunks. The edge of
    // the overhanging shop canopy does not remove an adjacent park tree.
    if(q&&(base!=null||!shopAt(x,z)))streetTree(x,base??q.G,z,h,t)
 }
 // Instance buffers are reused across the entire archipelago. Only the
 // leading, written range is sent to the GPU, including after teleport.
 const cardPalm=Palms10.distant(),batches=[];
 function bucket(g,m,name,cap,shade=false){
    const mesh=new T.InstancedMesh(g,m,cap);
    mesh.name=name;mesh.setColorAt(0,colour);mesh.count=0;mesh.visible=false;
    mesh.receiveShadow=true;mesh.castShadow=shade;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.instanceColor.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled=false;root.add(mesh);
    const record={mesh,raw:mesh.instanceMatrix.array,tint:mesh.instanceColor.array,cap};
    batches.push(record);return record
 }
 // Constrain the collar, keeping the natural forks, UVs and leaf joints.
 // The source meshes are shared with forest and park trees and stay intact.
 const kerbWood=[],streetBark=new T.Color(0xd5b581);
 const streetStem=Canopy10.streetStem;
 for(let i=0;i<4;i++){
    const o=Canopy10.bodies[i];
    kerbWood[i]=[
       bucket(streetStem(o.wood),Canopy10.bark,'街树 · 树脚',32,true),
       bucket(streetStem(o.timber),Canopy10.bark,'街树 · 侧枝',116)
    ];
    flora[i]=[
       bucket(o.near,Canopy10.leaf,'林间 · 叶簇',160,true),
       bucket(o.wood,Canopy10.bark,'林间 · 树皮',160,true),
       bucket(o.mid,Canopy10.leaf,'林间 · 树冠',524),
       bucket(o.timber,Canopy10.bark,'林间 · 侧枝',524),
       bucket(low,Canopy10.skyline[i],'天际 · 林海',7068)
    ]
 }
 flora[4]=[
    bucket(pinnate[1],archipelagoPlants.solidLeaf,'近岸 · 椰叶',104,true),null,
    bucket(palms[1],leaf,'近岸 · 椰林',376),null,
    bucket(low,cardPalm,'近岸 · 椰影',3974)
 ];
 function add(b,x,y,z,c,s,h,a){
    if(b.mesh.count>=b.cap)return;
    let n=b.mesh.count++,k=n*16;
    const r=b.raw,v=b.tint;
    r[k]=c;r[k+2]=-s;r[k+5]=h;r[k+8]=s;r[k+10]=c;
    r[k+12]=x;r[k+13]=y;r[k+14]=z;
    v[n*3]=a.r;v[n*3+1]=a.g;v[n*3+2]=a.b
 }
 // Soft, metre-registered shade from the same wild trees as the
 // collision cells. The cliff mask uses RGB only. Sharing its spare
 // channel keeps the land within 16 samplers. Both grids face +Z.
 const shade=(()=>{
    const width=576,stamped=new Set();
    let map,bits;
    const centre=treeCentre10.value;
    let dirty=false,ready=false;
    function follow(eye){
       if(!map){map=partial9.scarp10.shadeMap;bits=map.image.data}
       if(ready&&abs(eye.x-centre.x)<304&&abs(eye.z-centre.y)<304)return;
       centre.set(Math.round(eye.x/tile)*tile,Math.round(eye.z/tile)*tile);
       for(let k=3;k<bits.length;k+=4)bits[k]=0;
       stamped.clear();ready=true;dirty=true
    }
    function paint(key,trees){
       if(!trees||stamped.has(key))return;
       stamped.add(key);
       for(let n=0;n<trees.length;n+=6){
          const h=trees[n+3];if(!h)continue;
          const x=(trees[n]-centre.x)*.1875+287.5,z=(trees[n+2]-centre.y)*.1875+287.5;
          const i=Math.round(x),j=Math.round(z);
          if(i<2||i>=574||j<2||j>=574)continue;
          const radius=clamp((.58+.061*h)*(.892+.226*trees[n+5]),1.23,2.29);
          const inv=1/(radius*radius);
          for(let v=j-2;v<=j+2;v++){
             const a=1-(z-v)*(z-v)*inv;if(a<=0)continue;
             for(let u=i-2;u<=i+2;u++){
                const b=a-(x-u)*(x-u)*inv;if(b<=0)continue;
                const k=(v*width+u)*4+3;
                bits[k]=max(bits[k],b*b*(3-2*b)*254)
             }
          }
          dirty=true
       }
    }
    function flush(){if(dirty){map.needsUpdate=true;dirty=false}}
    return {follow,paint,flush}
 })();
 let submitted=0;
 function fill(data,eye,prox,medium,far,thin){
    if(!data)return;
    for(let i=0;i<data.length;i+=6){
       const height=data[i+3];if(!height)continue;
       let x=data[i],y=data[i+1],z=data[i+2],dx=x-eye.x,dz=z-eye.z;
       const dy=eye.y-y-height*.46,r=dx*dx+dy*dy+dz*dz;
       if(r>far||horizon.outside(dx,dz,18,r<prox))continue;
       const paved=data[i+4]>=8,k=data[i+4]%8,u=data[i+5],palm=k===4;
       const band=r<prox?0:r<medium?2:4,plant=flora[k];
       if(band===4&&eye.y>155&&r>far*.26){
          // Use a separate, fixed draw distance for every crown near
          // the edge of the visible forest. Never move or shorten a trunk.
          const fade=1.-.75*u;
          if(r>far*(1.-thin*fade*.69))continue
       }
       const size=height*(.819+.291*u);
       let c=band===4?size:size*cos(u*TAU),s=band===4?0:size*sin(u*TAU);
       const energy=(.686+.399*u);
       if(palm&&band===4){
          colour.set(0x84a868).multiplyScalar(energy);
          add(plant[band],x,y+height*.469,z,height*1.07,0,height*1.252,colour)
       }else{
          colour.set(palettes[k]).multiplyScalar(energy);
          add(plant[band],x,y-(palm?.05:.012)*height,z,c,s,height,colour);
          if(!palm&&band!==4){
             const stem=paved?kerbWood[k][band/2]:plant[band+1];
             add(stem,x,y-.012*height,z,c,s,height,paved?streetBark:bark)
          }
       }
       submitted++
    }
 }
 let pending=false;
 function update(camera,q,always){
    const eye=camera.position;
    if(!horizon.moved(camera,always)&&prior.distanceToSquared(eye)<24.1&&!pending&&lastQ===q&&!always)return;
    prior.copy(eye);lastQ=q;frame++;
    const hq=q===2,medium=hq?113:q===1?86:67,detail=hq?31:22;
    const eyeLift=S(155,606,eye.y)*(1.-S(895,1170,eye.y));
    const far=(hq?1188:q===1?989:743)*(1.+eyeLift*.42),thin=S(155,468,eye.y);
    submitted=0;
    for(const b of batches)b.mesh.count=0;
    if(eye.y<1190){
       shade.follow(eye);
       const x=Math.floor(eye.x/tile),z=Math.floor(eye.z/tile),w=Math.ceil(far/tile);
       scratch.length=0;
       for(let i=x-w;i<=x+w;i++)for(let j=z-w;j<=z+w;j++){
         const dx=(i+.5)*tile-eye.x,dz=(j+.5)*tile-eye.z,r=dx*dx+dz*dz;
         if(r>(far+138)**2||horizon.outside(dx,dz,159,true))continue;
         scratch.push({i,j,r})
       }
       scratch.sort((a,b)=>a.r-b.r);
       const t0=performance.now();pending=false;
       for(let last=0;last<scratch.length;last++){
          const {i,j,r}=scratch[last],key=tileKey(i,j);
          fill(streets.get(key),eye,detail*detail,medium*medium,far*far,thin);
          if(!always&&r>295**2&&!active.has(key)&&performance.now()-t0>1.27){pending=true;continue}
          const block=getCell(i,j);shade.paint(key,block.data);fill(block.data,eye,detail*detail,medium*medium,far*far,thin)
       }
       shade.flush()
    }else pending=false;
    displayWells(eye,q);
    if(active.size>792){
       for(let [k,t] of active)if(t.frame<frame-88)active.delete(k)
    }
    for(let b of batches){
       const o=b.mesh,n=o.count;
       o.visible=n>0;if(!n)continue;
       for(let attr of [o.instanceMatrix,o.instanceColor]){
          attr.clearUpdateRanges?.();attr.addUpdateRange?.(0,n*attr.itemSize);attr.needsUpdate=true
       }
    }
 }
 detailCallbacks.push(update);
 return {root,guard,forTrees,wellBatch,protectedAt,update,avenuePalms,get cached(){return active.size},get drawn(){return submitted},cityCount}
})();
partial9.trees100=Nature10;
