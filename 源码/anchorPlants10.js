// Meadow ridge and valley communities, outside the built districts.
// 544 survey disks / 6,965 candidates. The 6299 retained references
// use the original station numbers from grassSurvey/anchors.json matched
// to seeds.json, after reserving clearings and the public approach walks.
// X and Z are stored in millimetres. Y always comes from this terrain.
const AnchorPlants10=(()=>{
 'use strict';
 const {sin,cos,sqrt,abs,min,max,hypot,floor,ceil,PI}=Math,TAU=PI*2;
 const {hash,plain,frameMat}=R8;
 const root=R8.group('海岛草原 · 疏林与花汀',scene);
 const grid=new Map(),groups=[],tile=160,key=(x,z)=>x*1024+z;
 // X, ground, Z, height, breadth, spread, yaw cos/sin, tangent grades,
 // hue, model, survey number, anchored base and trunk radius.
 const stride=17,N=6299,raw=new Float32Array(stride*N);
 const counts=new Uint16Array(10),rings=new Int32Array(42),next=new Int32Array(N);
 const tier=packScene9.horizon(),prior=new V(1e5,1e5,1e5);
 const anchorColour=new T.Color();
 const tag=['雨树','榕树','山杜英','黄槿','盐生灌木','野蔷薇','风铃花带','金穗','片岩','苔石'];
 const bark=new T.Color(0xcab493);
 let used=0,sites=0,last=-1;
 const tally={sites:0,trees:0,shrubs:0,flowers:0,rocks:0,hidden:0,shown:0,draws:0,triangles:0,near:0,mid:0,far:0,dropped:0};
 const keyData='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';

 // These are the survey's original candidates. The station numbers stored
 // below are the accepted ones, never a second random scatter on top.
 function anchor(form,X,Z,a,R,B,seed,j,out){
   const p=hash(seed,j),q=hash(j+741,seed),k=hash(j,seed+512),t=hash(j-83,seed);
   const start=hash(seed,42)*6.283;
   let u=0,v=0,kind=0;
   if(j===92){/* centre fallback */}
   else if(form===0){
      const r=p*2-1;
      u=.9*R*r;v=B*(.37*sin(4.38*r+start)+.16*cos(7.94*r-start)+(q-.5)*1.33);
      kind=j<28?(k>.54?2:1):0
   }else if(form===1){
      const phi=start+(j%3)*2.19;
      u=R*(.47*cos(phi)+.64*(q-.5));v=B*(.55*sin(phi)+.78*(p-.5));
      kind=j<18?(k>.49?2:1):0
   }else{
      const phi=p*TAU,r=.26+.71*q;
      u=R*r*sin(phi);v=B*r*cos(phi);kind=j<8&&r>.63&&t>.36?1:0
   }
   out.x=Math.round((X+u*sin(a)+v*cos(a))*1000)*.001;
   out.z=Math.round((Z+u*cos(a)-v*sin(a))*1000)*.001;
   out.u=u;out.v=v;out.kind=kind
 }

 // A complete terrain audit is done when establishing the stations.
 // Reject later geology, changed surfaces and newly reserved sites.
 function excluded(x,y,z,r){
    if(partial9.pocketVale?.reserved(x,z,r)||partial9.meadowParks?.reserved(x,z,r))return true;
    if(Arteries10.distance(x,z)<r+3.84||coast(x,z)>-48||Airport10.paved(x,z)!=null||
       (partial9.lavaLedges?.height(x,z)??-180)>y-.16)return true;
    for(const b of walls.get(locKey(x,z))||blank)
       if(b.top>y-.18&&b.bottom<y+2.7*r+2&&hit(b,x,z,r))return true;
    return Skins10.support(x,z,y+r+4,.95,-1e6)>y-.186
 }
 // Rain-shadow, coastal, high ridge and sheltered valley colours. Each
 // group shares a phase. Seed variations break up the long runs.
 const crowns=[0xd0d596,0xa4c3c7,0xadd89d,0xccca91,0xc6d794,0xa6cfa2,0x9dc4ad,0xbdc698];
 const scrub=[0xb3c889,0xacb5b5,0x9cdb9d,0xc6ba7c,0x9fc296,0xbbcb7d,0x98b379,0xbec18a];
 const bloom=[0xffd5a9,0xd2c7f4,0xffe5c6,0xf3cc99,0xf4b9ab,0xc7b6e6,0xf0cbb0,0xfff1db];
 const grass=[0xe7c68a,0xc9c6a6,0xf1d8a2,0xd6b679,0xe8d193,0xe1ca8c,0xe6cd87,0xd7bb97];
 function grow(g,seed,j,p){
    const {x,z,u,v,kind}=p,{form,zone}=g;
    const r=hash(seed+371,j+63),t=hash(j+73,seed-206),m=hash(seed+j,817);
    const a=u*.122+g.phase+.036*v,wind=.45*sin(a)+.23*cos(.49*a+v*.144)+.32*(2*r-1);
    const y=groundY(x,z);
    if(y<1.31||excluded(x,y,z,kind===2?7.61:kind?4.72:2.23))return;
    let gx=0,gz=0,slope=0;
    if(!kind){
       gx=(groundY(x+.72,z)-groundY(x-.72,z))/1.44;
       gz=(groundY(x,z+.72)-groundY(x,z-.72))/1.44;
       slope=hypot(gx,gz);if(slope>.323)return
    }
    let h,w,d,model,yaw=g.angle+TAU*t,pal,dim=.77+.26*hash(seed+212,j)+.092*wind;
    if(kind){
       const choice=hash(j+39,seed);
       model=zone===1||zone===3?(choice<.76?2:3):zone===2?(choice<.48?1:choice<.811?0:2):
          zone===0?(choice<.523?3:0):choice<.37?(zone+2)%4:floor(m*4);
       h=kind===2?8.612+r*4.13+1.31*g.wet:4.76+3.31*r+.472*g.wet;
       h*=1-.061*(zone===1)+.021*wind;
       w=h*(.798+.179*t);d=w*(.863+.239*m);pal=crowns[zone];
       tally.trees++
    }else{
       // On exposed shoulders, single outcrops interrupt the swathe.
       // Woodier plants fill the lee, with flowers along the open fringe.
       const dry=zone===1||zone===3;
       const ledge=(dry?.244:.047)+slope*.325+.068*max(0,wind);
       const coppice=form===2?.158:form===1?.562:.425;
       const bearing=hypot(gx,gz)>.074?Math.atan2(gx,gz):PI*.5-g.angle;
       yaw=bearing+wind*.428+(m-.5)*.578;
       if(m<ledge*(form===2?.688:1)){
          model=8+(zone===2||zone===0||hash(j,seed+172)>.663?1:0);
          h=.716+1.167*r;w=.976+.839*r+.101*t;d=w*(.591+.235*t);
          pal=model===8?0xc2bbb0:0xd5c8ae;tally.rocks++
       }else if(t<coppice+.267*wind){
          model=4+Number(g.wet+wind>.32);
          h=.796+.876*r+.226*g.wet;w=h*(.841+.327*t);d=w*(.673+.235*m);
          pal=scrub[zone];tally.shrubs++
       }else{
          model=wind<-.159||zone===3&&r<.71?7:6;
          h=.748+.418*r+(model===7?.267:0);w=(1.029+.784*m)*(form===2?1.24:1.04);d=(.754+.436*t)*h;
          pal=model===6?bloom[zone]:grass[zone];dim=.909+.182*r;tally.flowers++
       }
    }
    const unit=used++,i=unit*stride,tree=model<4,rock=model>=8;
    const base=y-(tree?.0176*h:rock?.066*h:.039*h);
    const width=tree?w*.0344:rock?w*.66:model<6?.244*w:.154*w;
    const depth=tree?d*.0344:rock?d*.621:model<6?.244*d:.263*d;
    const limit=base+h*(tree?.716:rock?.788:model<6?.688:.582);
    const rgb=anchorColour.set(pal).multiplyScalar(dim);
    raw[i]=x;raw[i+1]=y;raw[i+2]=z;raw[i+3]=h;raw[i+4]=w;raw[i+5]=d;raw[i+6]=cos(yaw);raw[i+7]=sin(yaw);
    raw[i+8]=gx;raw[i+9]=gz;raw[i+10]=rgb.r;raw[i+11]=rgb.g;raw[i+12]=rgb.b;
    raw[i+13]=model;raw[i+14]=g.id;raw[i+15]=base;raw[i+16]=width;
    counts[model]++;
    const code=key(floor(x/tile),floor(z/tile));
    let cell=grid.get(code);if(!cell)grid.set(code,cell=[]);cell.push(unit);
    // These bodies persist while the render batches are culled. Leaves
    // outside a shrub's woody core bend aside; its roots remain solid.
    block(x,z,2*width,2*depth,yaw/rad,base-.132,limit,
       tree?'trunk':rock?'boulder':'shrub');
    if(tree){
       canopyAt(x,z,.405*max(w,d),base+.335*h,base+1.103*h);
       block(x,z,.47*w,.47*d,yaw/rad,max(base+h*.46,y+2.386),base+h*.923,'foliage')
    }
 }
 function initialize(){
    const stream=atob(keyData),next=()=>stream.charCodeAt(pos++);
    const word=()=>next()|(next()<<8),signed=()=>(word()<<16)>>16;
    const mm=()=>((word()|(next()<<16))<<8>>8)*.001;
    let pos=0,id=0;const p={};
    while(pos<stream.length){
       const x=mm(),z=mm(),B=word()*.001,a=signed()*.001,R=next(),seed=(word()|(word()<<16))>>>0;
       const code=next(),zone=code>>5,direction=a+PI*(code&31)/24;
       const flags=next(),n=flags&15,form=flags>>4;
       const g={id:++id,x,z,angle:a,direction,R,B,zone,form,first:used,count:0,
          wet:zone===2?.89:zone===0?.33:hash(seed,985)*.658,phase:TAU*hash(seed,497)};
       const add=j=>{anchor(form,x,z,a,R,B,seed,j,p);grow(g,seed,j,p)};
       if(n===15){
          for(let j=0;j<12;j++){
             const b=next();for(let k=0;k<8;k++)if(b&(1<<k))add(8*j+k)
          }
       }else for(let j=0;j<n;j++)add(next());
       g.count=used-g.first;groups.push(g);if(g.count)sites++
    }
    tally.sites=sites;tally.hidden=N-used
 }
 initialize();

 // A few shared meshes supply the low layers missing from the tree atlas.
 // A curved leaf has a pale turned edge and a sunken central vein. Panicles
 // have their own axes and twisted bracts, rather than a plane facing the eye.
 function formMesh(type,tier){
    const xyz=[],rgb=[],ix=[],C=new T.Color(),stone=type>7;
    const rnd=(j,k)=>hash(493*type+j,k+37);
    function vertex(p,hue,l){
       xyz.push(p[0],p[1],p[2]);C.set(hue);
       rgb.push(l*C.r,l*C.g,l*C.b);return xyz.length/3-1
    }
    function quad(a,b,c,d){ix.push(a,b,c,a,c,d)}
    function branch(a,b,tone,w){
       const u=b[0]-a[0],v=b[2]-a[2],theta=Math.atan2(v,u);
       for(let j=0;j<(tier?1:2);j++){
          const k=theta+1.571+j*1.571,X=cos(k)*w,Z=sin(k)*w;
          const side=(p,s,l)=>vertex([p[0]+s*X,p[1],p[2]+s*Z],tone,l);
          quad(side(a,1,.48),side(a,-1,.527),side(b,-.6,.862),side(b,.6,.95))
       }
    }
    function blade(x,a,len,H,W,bow,hue){
       let p;
       for(let j=0,n=tier===0?3:2;j<=n;j++){
          const u=j/n,v=sin(u*PI),t=a+.211*u,w=W*(.032+.968*v);
          const row=[];
          for(let k of [-1,0,1]){
             const swing=w*k;
             row.push(vertex([x[0]+u*len*cos(a)-swing*sin(t),x[1]+H*u+bow*v+w*(k*.18-abs(k)*.43),
                x[2]+u*len*sin(a)+swing*cos(t)],hue,(.53+.531*u)*(1+.091*k)))
          }
          if(p)for(let k=0;k<2;k++)quad(p[k],row[k],row[k+1],p[k+1]);
          p=row
       }
    }
    function spray(j,spike){
       const a=j*2.399+type,r=(j===0?0:.168+.78*rnd(j,18));
       const x=1.047*r*cos(a),z=r*.584*sin(a),h=.941-.482*r+.168*rnd(13,j);
       const lean=x*.142+.121*sin(z*7),t=v=>[x+v*v*lean,h*v,z+.098*v*sin(a)];
       const stem=[x,-.192,z],tone=spike?0x8b9053:0x4c773d;
       const leaf=j%3===1?0x749556:spike?0x889349:0x558747;
       if(tier>1){
          const tip=t(1),f=vertex(tip,spike?0xf0d38d:0xfdfbee,.98);
          const k=vertex([x-.142,-.143,z+.083],leaf,.541),l=vertex([x+.149,.029,z-.138],tone,.79);
          const m=vertex([x+.077,.297,z+.163],leaf,.874);
          const q=vertex([tip[0]-.087,tip[1]-.049,tip[2]+.038],spike?0xf2d495:0xfff1df,1.12);
          ix.push(k,l,f,m,k,f,m,f,q);return
       }
       branch(stem,t(spike?.764:1),tone,tier?.026:.012);
       if(!tier){
          for(let k=0;k<3;k++)blade(t(.06+.128*k),a+k*2.24,.243+.219*rnd(j,k),.052+.221*rnd(k,j),spike?.027:.057,.18,leaf)
       }else blade(t(.14),a,.346,.257,.12,.135,leaf);
       if(spike){
          branch(t(.69),t(1.171),0xcdb46d,tier?.044:.017);
          for(let k=0;k<(tier?3:7);k++){
             const q=t(.679+k*(tier?.121:.054));
             blade(q,a+2.4*k,.067,.126,.029,.041,k%2?0xf4eed7:0xe7d6ac)
          }
       }else{
          const b=t(1),u=vertex(b,0xffba39,1.14),size=(tier?.126:.1)*(.722+.414*rnd(j,47));
          for(let k=0;k<5;k++){
             const angle=a+k*1.25664,v=(t,r,y,c)=>vertex([b[0]+r*size*cos(t),b[1]+size*y,b[2]+r*size*sin(t)],c,1);
             const x=v(angle-.535,.652,.277,0xe0d0ca),z=v(angle,.99,.438,0xfff9fc);
             const q=v(angle+.512,.69,.245,0xf3eff0);
             quad(u,x,z,q)
          }
          if(!tier)for(let k=0;k<4;k++){
             const p=[b[0]+.021*cos(k*PI/2),b[1]+.046,b[2]+.021*sin(k*PI/2)];
             branch(b,p,0xffc355,.009)
          }
       }
    }
    function rock(x,y,z,w,h,d,seed){
       const n=tier===0?13:tier===1?8:5;
       const rings=tier===0?[[-.446,.67],[-.154,1],[.218,.932],[.583,.852],[.79,.575],[.851,.221]]:[[-.391,.72],[.143,1],[.696,.72],[.846,.264]];
       let prior=null;
       for(let [j,[lift,radius]] of rings.entries()){
          const band=[];
          for(let k=0;k<n;k++){
             const a=k*TAU/n+.172*j+seed;
             const r=radius*(.867+.162*sin(a*3.13+.437*seed)+.116*cos(5.3*a));
             const l=.116*cos(a+.713)+.067*rnd(37,k+seed)+.063*sin(a*2);
             const p=[x+w*(r*cos(a)+lift*.151),y+h*(lift+l),z+d*(r*sin(a)+.039*lift)];
             const tone=type===9&&lift>.54&&cos(a*3+seed)>.293?0x9eae71:lift<.1?0x8c8b89:0xd7d3c6;
             band.push(vertex(p,tone,.62+.25*rnd(seed+k*27,j)+.15*lift))
          }
          if(prior)for(let k=0;k<n;k++){
             const v=(k+1)%n;quad(prior[k],band[k],band[v],prior[v])
          }
          prior=band
       }
       const cap=vertex([x+.116*w,y+h*.957,z],0xdcd8c9,.97);
       for(let k=0;k<n;k++)ix.push(prior[(k+1)%n],prior[k],cap)
    }
    if(stone){
       rock(0,0,0,.942,1,.859,11+type);
       rock(-.525,-.061,.401,.607,.534,.58,4+type);
       if(tier<2)rock(.702,-.128,-.406,.391,.616,.473,28+type)
    }else for(let j=0;j<(tier===0?17:tier===1?11:8);j++)spray(j,type===7);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals();
    g.name='荒野 · '+tag[type];g.computeBoundingSphere();return g
 }

 // All patches share these few species batches. A camera move rewrites
 // only the changed prefix of each instance buffer. Physics never depends
 // on these draw caps, the current camera or the active level of detail.
 const streams=[],sets=[];
 function bucket(type,g,mat,cap,casts=false,barkOnly=false){
    const o=new T.InstancedMesh(g,mat,cap);
    o.name='山风 · '+tag[type]+(barkOnly?' · 枝干':'');o.frustumCulled=false;
    o.castShadow=casts;o.receiveShadow=true;o.setColorAt(0,bark);o.count=0;o.visible=false;
    o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.instanceColor.setUsage(T.DynamicDrawUsage);root.add(o);
    const b={o,cap,barkOnly,p:o.instanceMatrix.array,c:o.instanceColor.array,
       selected:packScene9.selected(o),n:0,tris:g.index.count/3};
    streams.push(b);return b
 }
 for(let i=0;i<10;i++){
    const tiers=sets[i]=[];
    if(i<4){
       const p=Canopy10.bodies[i];
       tiers.push([bucket(i,p.near,Canopy10.leaf,8,true),bucket(i,p.wood,Canopy10.bark,8,true,true)]);
       tiers.push([bucket(i,p.mid,Canopy10.leaf,37),bucket(i,p.timber,Canopy10.bark,37,false,true)]);
       tiers.push([bucket(i,Canopy10.proxy,Canopy10.skyline[i],209)])
    }else if(i<6){
       const p=Canopy10.crag[i-4];
       tiers.push([bucket(i,p.near,Canopy10.leaf,12,true),bucket(i,p.base,Canopy10.bark,12,false,true)]);
       const crown=[bucket(i,p.mid,Canopy10.leaf,144)];
       tiers.push(crown,crown)
    }else{
       for(let k=0;k<3;k++)tiers.push([bucket(i,formMesh(i,k),i<8?plain:frameMat,k===0?14:k===1?52:144,k===0)])
    }
 }
 function show(b,n){
    const j=b.n++,i=n*stride;
    if(!b.selected.set(j,n))return;
    const c=raw[i+6],s=raw[i+7],w=raw[i+4],d=raw[i+5],h=raw[i+3],gx=raw[i+8],gz=raw[i+9];
    // Upright woody trunks follow gravity. Smaller plants and strata
    // follow an orthonormal tangent frame from four local height probes.
    const u=gx*c-gz*s,X=1/sqrt(1+u*u),Y=1/sqrt(1+gx*gx+gz*gz);
    const a=c*X,v=u*X,t=-s*X,r=-gx*Y,l=-gz*Y,p=b.p,k=j*16;
    p[k]=w*a;p[k+1]=w*v;p[k+2]=w*t;
    p[k+4]=h*r;p[k+5]=h*Y;p[k+6]=h*l;
    p[k+8]=d*(v*l-t*Y);p[k+9]=d*(t*r-a*l);p[k+10]=d*(a*Y-v*r);
    p[k+12]=raw[i];p[k+13]=raw[i+15];p[k+14]=raw[i+2];p[k+15]=1;
    const o=j*3;
    b.c[o]=b.barkOnly?bark.r:raw[i+10];b.c[o+1]=b.barkOnly?bark.g:raw[i+11];b.c[o+2]=b.barkOnly?bark.b:raw[i+12]
 }
 function update(camera,q=1,always=false){
    const eye=camera.position;
    if(!tier.moved(camera,always)&&!always&&last===q&&prior.distanceToSquared(eye)<1.731)return;
    prior.copy(eye);last=q;
    const far=q===2?1035:q===1?807:591,dist=q===2?1:q===1?.819:.633;
    const bx=floor(eye.x/tile),bz=floor(eye.z/tile),range=ceil(far/tile);
    rings.fill(-1);
    let total=0,big=0,middle=0,high=0,treeCap=q===2?7:q===1?4:2,leafCap=q===2?12:q===1?8:6;
    for(let b of streams)b.n=0;
    tally.dropped=0;
    for(let i=bx-range;i<=bx+range;i++)for(let j=bz-range;j<=bz+range;j++){
       const cell=grid.get(key(i,j));if(!cell)continue;
       const dx=(i+.5)*tile-eye.x,dz=(j+.5)*tile-eye.z;
       if(dx*dx+dz*dz>(far+116)**2||tier.outside(dx,dz,124,true))continue;
       for(let a=0;a<cell.length;a++){
          const n=cell[a],p=n*stride,x=raw[p]-eye.x,z=raw[p+2]-eye.z;
          const h=raw[p+3],dy=raw[p+1]+h*.429-eye.y,k=raw[p+13];
          // In a glider, retain the drifts and outcrops below the eye,
          // even after an object this short vanishes into the ground haze.
          const land=(k<6?198:k<8?121:272)*dist;
          const limit=k<4?far:min(446+q*42,land+max(0,-dy-9)*1.19);
          const r=x*x+dy*dy+z*z;
          if(r>limit*limit||tier.outside(x,z,1.26*max(h,raw[p+4]),r<784))continue;
          const e=min(41,floor(sqrt(r)/(3.2*dist)));
          next[n]=rings[e];rings[e]=n
       }
    }
    for(let i=0;i<42;i++)for(let n=rings[i];n>=0;n=next[n]){
       const k=raw[stride*n+13],tree=k<4,flower=k===6||k===7;
       const threshold=tree?8:flower?5:6,medium=tree?31:flower?17:k<6?22:32;
       let level=i<threshold&&(tree?treeCap:leafCap)>0?0:i<medium?1:2;
       const list=sets[k];
       while(level<3&&list[level][0].n>=list[level][0].cap)level++;
       if(level===3){tally.dropped++;continue}
       const pair=list[level];
       show(pair[0],n);if(pair[1])show(pair[1],n);
       if(!level){high++;if(tree)treeCap--;else leafCap--}
       else if(level===1)middle++;
       else big++;
       total++
    }
    let calls=0,tris=0;
    for(let b of streams){
       b.selected.flush(b.n);if(!b.n)continue;
       calls++;tris+=b.tris*b.n
    }
    root.visible=!!total;tally.shown=total;tally.near=high;tally.mid=middle;tally.far=big;
    tally.draws=calls;tally.triangles=tris
 }
 detailCallbacks.push(update);
 function sample(n){
    const i=n*stride;
    return {x:raw[i],y:raw[i+1],z:raw[i+2],h:raw[i+3],w:raw[i+4],d:raw[i+5],
           model:raw[i+13],group:raw[i+14],plant:raw[i+15],radius:raw[i+16]}
 }
 return {root,groups,counts,tally,used,sample,update}
})();
partial9.anchorPlants=AnchorPlants10;
