// Woodland walks start where the last town pavement ends. The survey in
// TownWays10 is also used for the map, planting reserve and bench heading.
const WoodlandGardens10=(()=>{
 'use strict';
 const {min,max,sin,cos,abs,hypot,atan2,sqrt,floor,PI}=Math,TWOPI=2*PI;
 const {brushed:metal,ipe,oak,wool,plain,travertine:stone,luminous:lit,hash,lerp:L,smooth:S}=R8;
 const root=R8.group('林间花园 · 观鸟径',scene),flora=landscapeGroup('林间花园 · 林冠',941);
 const parks=[],byId=new Map(),fleet=[],pairs=[-1,1];
 const lampMat=Boroughs10.lightMaterial.clone();lampMat.size=1.027;
 const ice=0xf4eddb,honey=0xd7b987,bronze=0x987255,iron=0x395458,cedar=0xbb8b5c,sun=0xffe5a7;
 const names=['蓝喉蜜雀','焰尾朱雀','翠背长喙雀','白眉绶带鸟','金冠林鹎','紫翎文鸟','青颊扇尾雀'];
 // Garden, resident, canopy form, foliage and native flower palette.
 const plans={
    work:['银叶花坞',4,3,2,7],east:['潮风松径',2,1,3,5],south:['杏林课堂',1,4,1,6],
    arts:['浮光艺圃',5,6,2,5],reef:['海棠雪廊',0,0,3,6],grove:['茶花小筑',3,2,1,4],
    lake:['苇岸花屋',6,5,0,6],jade:['凝露竹庭',0,4,2,7],head:['风向标庭院',1,1,3,5],
    north:['金穗暖坡',4,5,1,7],fruit:['春果花篱',6,2,0,5],woods:['红杉雾廊',3,3,2,6],
    riverbend:['水纹花汀',2,0,3,4],garden:['夕照石苑',1,6,0,7],resort:['木棉南院',5,1,1,5],
    quiet:['松风书庭',4,0,2,6],hearth:['紫藤山房',5,2,0,4],seaside:['落霞风帆',6,3,3,5],
    forest:['蕨谷苔庭',2,5,1,7],red:['赤陶拱园',3,6,0,4],lodge:['山茶栖亭',0,4,2,5]
 };
 const colours=[0x2f7181,0xe7e3ca,0xbe9168,0x6a8a9b,0x3d635a,0x96886d,0xb36546];
 const scatterRock=new T.MeshPhongMaterial({map:boulders.paint.stone,normalMap:boulders.paint.stoneN,
   vertexColors:false,shininess:14,specular:0x1d2424,name:'林间花园 · 风化片岩'});
 const stones=['stone1L','stone3L','stone5L'].map(k=>{
    const g=boulders.geo[k];g.computeBoundingBox();
    return {g,low:horizonLOD9.stone(g),size:g.boundingBox.getSize(new V()),centre:g.boundingBox.getCenter(new V())}
 });
 const treeHue=[0x96ac89,0xaebb73,0xcacf89,0xa1b39b].map(k=>new T.Color(k)),bark=new T.Color(0xbba38b);
 function placeGarden(q){
    const routes=q.ways10?.walks,trail=q.ways10?.trail;
    if(!routes?.length||!trail)return;
    const [title,bird,style,species,dye]=plans[q.key],id='city'+q.key+'_grove';
    const rank=q.index,seed=723+rank*233,random=(i,j=5)=>hash(seed+117*i,j-123);
    const name=q.name+' · '+title,tone=colours[style],c=trail.bench;
    const C=c.nz,Tn=c.nx,angle=atan2(Tn,C),yaw=atan2(-Tn,C);
    const bench=(u,y,v)=>[c.x+C*u-Tn*v,c.y+y,c.z-Tn*u-C*v];
    const base=R8.group(title,root),detail=R8.group(title+' · 藤花',base);
    const m=R8.model(base,true),fine=R8.model(detail,false),blooms=QuayPlant10.batch();
    const p={id,q,name,title,bird,style,c,rank,base,detail,yaw,trees:[],rocks:[],places:[],rests:[],paths:routes,bench};
    const glows=[],uv=[],tones=[],indices=[],lights=[];
    function lantern(x,y,z,gx,gy,gz,span,strength,fallX=0,fallZ=0){
       lights.push(x,y,z);
       const n=glows.length/3;
       for(let [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
          glows.push(gx+u*span,gy+.036+span*(u*fallX+v*fallZ),gz+v*span);
          uv.push(u,v);tones.push(strength,strength*.684,strength*.364)
       }
       indices.push(n,n+1,n+2,n,n+2,n+3)
    }
    function lightRoute(){
       for(const route of routes){
          const {walk}=route;
          for(let i=2;i<walk.length-(route.spur?3:0);i+=route.spur?9:8){
             if(!route.spur&&abs(i-30)<=4)continue;
             const side=i%2?1:-1,a=walk[i],b=walk[i+1]||a;
             const slope=(b.y-a.y)/max(.01,hypot(b.x-a.x,b.z-a.z));
             const t=side*(a.w-.139),u=a.x+a.nx*t,v=a.z+a.nz*t;
             if(route.spur){
                const Y=groundY(u,v);
                if(Y>a.y+.06||Y<a.y-.43)continue;
                fine.disc(u,a.y+.036,v,.112,.045,iron,metal,10);
                fine.disc(u,a.y+.061,v,.074,.014,sun,lit,10)
             }
             const h=route.spur?.093:.661,shift=t*.659;
             lantern(u,a.y+h,v,a.x+a.nx*shift,a.y,a.z+a.nz*shift,
                route.spur?1.686:2.641,route.spur?.312:.419,-a.nz*slope,a.nx*slope)
          }
       }
       const origin=bench(0,0,-.782);
       for(let s of pairs){
          const [x,y,z]=bench(s*1.646,2.213,-3.6);
          lantern(x,y,z,origin[0]+s*C*1.424,c.y,origin[2]-s*Tn*1.424,3.449,.245)
       }
       const atlas=new T.BufferGeometry();
       atlas.setAttribute('position',new T.Float32BufferAttribute(lights,3));
       const dots=new T.Points(atlas,lampMat);dots.renderOrder=6;dots.name='园径 · 灯火';base.add(dots);
       const g=new T.BufferGeometry();
       g.setAttribute('position',new T.Float32BufferAttribute(glows,3));
       g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
       g.setAttribute('lightTone',new T.Float32BufferAttribute(tones,3));g.setIndex(indices);
       const glow=R8.draw(base,g,TownLight10.lit,'林间花园 · 低位照明',false);glow.renderOrder=4;
       p.light=dots;p.glow=glow
    }
    const width=2.864+random(6)*1.278,long=2.247+random(8,7)*.427;
    const obj=(u,y,v)=>{const [x,h,z]=bench(u,y,v);return {x,y:h,z}};
    const post=(u,v,d,y,h,material,colour,foot=0)=>{
       const a=bench(u,0,v),g=groundY(a[0],a[2]),bottom=foot?c.y+y:min(g-.122,c.y+y);
       m.pole([a[0],bottom,a[2]],bench(u,h,v),d,colour,material,8);
       block(a[0],a[2],2*d,2*d,0,bottom,c.y+h,'post')
    };
    const line=(a,b,r,col,mat)=>m.pole(a,b,r,col,mat,7);
    // A recessed seat looks into a small perennial garden. The roof profile
    // and span respond to the exposure of each shore or valley.
    function shelter(){
       const awning=style===0||style===3||style===6,open=style===2||style===5;
       const skin=Skins10.create(0,0,0,.134),N=24;
       const h=(u,v)=>{
          const k=1-u*u,y=3.144+.39*random(31);
          switch(style){
             case 0:return y+.58*k+.276*cos(u*3.74+.56*v)+.31*v;
             case 1:return y+.273*v+.527*sin((u+.103)*2.36)+.12*u*v;
             case 2:return y+.864*sqrt(max(.013,1-u*u*.959))+.06*v;
             case 3:return y+.847*abs(u)+.435*u*v+.327*v*v;
             case 4:return y+.612*(1-abs(u))+.319*v*v;
             case 5:return y+.348*sin(4*u+.73*v)+.394*v;
             default:return y+1.238*sqrt(max(.05,1-.916*u*u))-.184*v
          }
       };
       const loc=(u,v,y=0)=>bench(u*width,h(u,v)+y,-1.973+v*long*(1-(awning?.261:.056)*u*u));
       const make=(a,b,d,e,col,mat)=>{
           m.face(a,b,d,e,col,mat);skin(a,b,d,e)
       };
       const low=v=>[v[0],v[1]-.133,v[2]];
       const rim=(a,b)=>{m.face(a,b,low(b),low(a),honey,metal);fine.pole(low(a),low(b),.026,sun,lit,5)};
       for(let i=0;i<N;i++){
          const l=2*i/N-1,r=2*(i+1)/N-1;
          for(let j=0;j<4;j++){
             const v=.5*j-1,a=loc(l,v),b=loc(r,v),d=loc(r,v+.5),e=loc(l,v+.5);
             if(!open||i%3!==2){
                make(a,b,d,e,i%4||!awning?tone:ice,awning?wool:ipe);
                m.face(low(a),low(e),low(d),low(b),awning?ice:cedar,awning?wool:oak);
                if(!j)rim(a,b);if(j===3)rim(d,e)
             }
             if(!i||open&&i%3===0)rim(e,a);
             if(i===N-1||open&&i%3===1)rim(b,d)
          }
          if(i%4===0)line(low(loc(l,-1)),low(loc(l,1)),.044,bronze,metal)
       }
       for(let s of pairs){
          const u=s*min(width*.646,2.341),v=-3.6;
          const a=u/width,b=(v+1.973)/(long*(1-(awning?.261:.056)*a*a));
          const y=h(a,b)-.089;
          post(u,v,.108,-.347,y,style===2?oak:metal,style===2?cedar:iron);
          line(bench(u,2.267,v),low(loc(s*.77,.71)),.072,bronze,metal);
          line(bench(u,2.379,v),low(loc(s*.261,-.67)),.052,honey,metal);
          for(let z of [-.78,.78])for(let i=0;i<12;i++){
             const a=low(loc((i/12-1)*s,z)),b=low(loc(((i+1)/12-1)*s,z));
             fine.pole(a,b,.049,cedar,oak,6)
          }
          m.disc(...bench(u,.207,v),.224,.533,bronze,metal,10);
          for(let h of [.443,2.215])m.disc(...bench(u,h,v),.143,.043,sun,lit,10);
          if(open)for(let j=0;j<12;j++){
             const a=(j+3)/18*s,tip=low(loc(a,-.92));
             vine(tip[0],tip[1],tip[2],.57+.71*random(j,s),10,70+j+s*51,true)
          }
       }
    }
    // Bend three pairs of leaves around a common stem. Their tips lean or
    // trail with the substrate. The atlas has botanical alpha silhouettes.
    function vine(x,y,z,r,tile,k,invert=false){
       const colour=new T.Color(invert?0xe6eabd:tile<4?0xc7dfb4:0xfff7e2);
       for(let j=0;j<3;j++){
          const a=k+j*2.09439,dx=sin(a),dz=cos(a),W=r*(.476+.277*random(k,j));
          const H=r*(.774+.482*random(k,11+j))*(invert?-1:1);
          const n=new V(dx,.777,dz).normalize();
          const vertex=(side,t)=>blooms.vertex(new V(x+dz*side*W+dx*r*.314*t,
             y+H*(t-.099)+.073*r*sin(PI*t),z-dx*side*W+dz*r*.314*t),
             n,colour,.709+.473*t,tile,.5+.5*side,t);
          blooms.face(vertex(-1,0),vertex(1,0),vertex(1,1),vertex(-1,1))
       }
    }
    function perch(u,v,h,k){
       // Keep the full landing bar, flowers and flight path outside the
       // inner edge on both tight and broad turns.
       const [x,,z]=bench(u,0,v),y=groundY(x,z);
       const t=.121*(k-1);
       const a=[x,y-.138,z],joint=[x+.09*C,y+h*.613,z-.09*Tn],top=[x+t*C,y+h,z-t*Tn];
       line(a,joint,.057,bronze,oak);line(joint,top,.041,cedar,oak);
       const beam=(u,h)=>[top[0]+u*C,y+h,top[2]-u*Tn];
       line(beam(-.502,h),beam(.497,h),.018,cedar,oak);
       for(const d of [-1,1])fine.pole(beam(d*.47,h),beam(d*.499,h),.02,honey,metal,9);
       fine.disc(...beam(0,h-.051),.043,.023,honey,metal,8);
       fine.disc(x,y+.268,z,.083,.567,iron,metal,8);
       fine.disc(x,y+.571,z,.091,.047,honey,metal,8);
       lantern(...beam(.467,h-.188),x,y,z,2.53,.319);
       line(beam(-.281,h),joint,.016,honey,oak);
       line(beam(.353,h),beam(.518,h+.141),.013,cedar,oak);
       fine.pole(beam(.461,h),beam(.467,h-.132),.012,bronze,metal,6);
       fine.disc(...beam(.467,h-.168),.047,.076,honey,metal,8);
       fine.disc(...beam(.467,h-.209),.049,.021,sun,lit,8);
       const feet=beam(0,h+.018);
       p.rests.push({x:feet[0],y:feet[1],z:feet[2],u,v});
       block(x,z,.317,.22,angle/rad,y-.197,y+h,'post');
       block(top[0],top[2],1.065,.083,angle/rad,y+h-.044,y+h+.123,'rail');
       for(let j=0;j<7;j++){
         const a=j*2.392+k,r=.337+.43*random(k-27,j);
         const b=x+r*sin(a),d=z+r*cos(a);
         vine(b,groundY(b,d),d,.382+.376*random(k,j*7),j<4?dye:(rank+j)%4,81+k+j)
       }
    }
    const spots=routes.flatMap(r=>r.walk),middle=trail.start;
    function land(u,v,h,k){
       let best=null;
       for(const a of [0,.56,-.57,1.214,-1.378,1.988,2.672]){
          for(const b of [0,.344,.733,1.05,1.36]){
             const U=u-b*Math.sign(u),V=v+a;
             const [x,,z]=bench(U,0,V);
             if(spots.some(t=>hypot(t.x-x,t.z-z)<t.w+1.683))continue;
             if(p.rests.some(t=>hypot(t.x-x,t.z-z)<2.023))continue;
             const error=abs(a)+.813*b;
             if(!best||best.error>error)best={U,V,error}
          }
       }
       return perch(best?.U??u,best?.V??v,h,k)
    }
    shelter();
    land(-3.04-.84*random(5),7.31+1.272*random(7),1.521+.22*random(53),0);
    land(.826*(random(8)-.5),8.86+.949*random(18),1.627+.49*random(38),1);
    land(2.971+.727*random(12),6.481+1.192*random(64),1.32+.47*random(15),2);
    const safe=(x,z,r)=>{
       const y=groundY(x,z);
       if(!Number.isFinite(y)||coast(x,z)>-21||Arteries10.distance(x,z)<r+3.21||
          CoastLink100.reserved(x,z,r+2)||TownWays10.reserved(x,z,r+.69)||
          partial9.groves?.reserve(x,z,r+1)||partial9.meadowParks?.reserved(x,z,r+2))return false;
       if(!groveFree10(q,x,z,r+.92)||Skins10.support(x,z,1e4,r,-100)>y-.219)return false;
       const key=locKey(x,z);
       for(const b of walls.get(key)||blank)if(b.top>y-.09&&b.bottom<y+11&&hit(b,x,z,r+.819))return false;
       for(const b of floors.get(key)||blank)if(b.top>y-.109&&hit(b,x,z,r+.481))return false;
       return abs(groundY(x-.92,z)-groundY(x+.92,z))+abs(groundY(x,z-.92)-groundY(x,z+.92))<.97
    };
    const forest=[],busy=[];
    const area=hypot(middle.x-c.x,middle.z-c.z);
    Nature10.forTrees(c.x,c.z,area+79,(x,y,z,h)=>forest.push([x,z,h*.329]));
    function spacing(x,z,r,trees=false){
       if(!safe(x,z,r)||busy.some(p=>hypot(p[0]-x,p[1]-z)<r+p[2]))return false;
       for(const [a,b,d] of forest)if((x-a)**2+(z-b)**2<(r+d*(trees?1:.512))**2)return false;
       if(trees&&spots.some(v=>(x-v.x)**2+(z-v.z)**2<(v.w+r+1.34)**2))return false;
       busy.push([x,z,r]);return true
    }
    // Grow separate, irregular copses on both banks of the path. Larger
    // trees stay away from the branch tips and from visitors' sightlines.
    function tree(x,z,h,k){
       const y=groundY(x,z),r=h*(.323+.051*random(k,17));
       if(!spacing(x,z,r*.831,true))return;
       const tone=treeHue[k%4].clone().multiplyScalar(.91+.173*random(k,122));
       Canopy10.plant(flora.add,Canopy10.frame,x,y-.013*h,z,h,r,.931,random(k,11)*TWOPI,
           tone,bark,(k+species)%4,22,91,866);
       block(x,z,.051*h,.051*h,0,y-.322,y+h*.711,'trunk');
       canopyAt(x,z,r*.923,y+h*.455,y+h*1.122);
       block(x,z,r*1.068,r*1.158,0,y+h*.498,y+h*.858,'foliage');
       forest.push([x,z,r]);p.trees.push([x,y,z,h,r]);
       for(let j=0;j<5;j++){
          const a=2.392*j+random(k,26),l=.781+random(k+j,16);
          const X=x+sin(a)*l,Z=z+cos(a)*l;
          vine(X,groundY(X,Z),Z,.729+.781*random(k+j,69),(species+j)%4,k+j)
       }
    }
    for(let j=0;j<117&&p.trees.length<10+rank%8;j++){
       const f=.057+.851*random(j,319),r=routes[j%3],a=r.walk[floor(f*(r.walk.length-1))];
       const s=j%4>=2?1:-1,d=(5.83+12.38*random(j,91))*s;
       const x=a.x+a.nx*d,z=a.z+a.nz*d;
       if(hypot(x-middle.x,z-middle.z)<17.176)continue;
       if(abs((x-c.x)*C-(z-c.z)*Tn)<5.6&&hypot(x-c.x,z-c.z)<19)continue;
       tree(x,z,6.94+7.98*random(j,42),j+rank*73)
    }
    function rock(x,z,r,k){
       const s=stones[(k+species)%3],h=r*(.49+random(k,721)*.417),d=r*(.64+.29*random(k,72));
       const a=random(k,83)*TWOPI,y=groundY(x,z);
       if(!spacing(x,z,r+.371))return;
       const m=new T.Matrix4().makeRotationY(a).scale(new V(r*2/s.size.x,h*1.531/s.size.y,d*2/s.size.z));
       m.setPosition(x,y+.176*h,z);
       m.multiply(new T.Matrix4().makeTranslation(-s.centre.x,-s.centre.y,-s.centre.z));
       const col=new T.Color(k%2?0xe3d6b8:0xc8bba8).multiplyScalar(.77+.361*random(k,79));
       flora.add(s.g,scatterRock,m,col,0,36,false);flora.add(s.low,scatterRock,m,col,36,294,false);
       block(x,z,r*1.625,d*1.593,a/rad,y-.334,y+.921*h,'boulder');
       p.rocks.push([x,y,z,r,h])
    }
    const step=(u,v,w)=>[u.x+u.nx*v-u.nz*w,u.z+u.nz*v+u.nx*w];
    // Plant in drifts, with a different sheltered or exposed edge in each
    // town. The low flower heads have open gaps at the start and the seat.
    for(const [l,r] of routes.entries()){
       for(let j=1;j<=12;j++){
          const k=j+23*l,i=floor((r.walk.length-1)*(.036+.093*(j-1)*.866));
          const edge=r.walk[i],s=sin(.81*k+rank)>.07?1:-1;
          if(j%4===1){
             const [x,z]=step(edge,s*(edge.w+4.531+random(k,79)*3.824),2.81);
             rock(x,z,.813+1.16*random(k,825),k)
          }
          const grass=cos(k*.777-rank)>.251,cut=8+floor(random(k,21)*9);
          const tint=(dye-4+floor(k*.27))%4+4;
          for(let i=0;i<cut;i++){
             const n=k*35+i,dist=s*(edge.w+1.196+random(n,87)*3.752);
             const [x,z]=step(edge,dist,(random(n,4)-.5)*9.731);
             if(hypot(x-middle.x,z-middle.z)<6.51||hypot(x-c.x,z-c.z)<4.561)continue;
             let y=groundY(x,z);
             if(walls.get(locKey(x,z))?.some(b=>b.top>y+.23&&hit(b,x,z,.84)))continue;
             if(Skins10.support(x,z,y+14,.711,-100)>y-.19||Arteries10.distance(x,z)<3.34||
                !groveFree10(q,x,z,.811)||coast(x,z)>-18.4||CoastLink100.reserved(x,z,2.14))continue;
             if(spots.some(v=>(v.x-x)**2+(v.z-z)**2<(v.w+.981)**2))continue;
             vine(x,y,z,.458+random(n,121)*.818,grass?12+n%2:i%2?(k+rank)%4:tint,n)
          }
       }
    }
    // A low arc of colour behind the three perches, never between eye and
    // bird. The flower beds follow the measured ground beneath the stems.
    for(let j=0;j<85;j++){
       const a=j*.1816,r=.519+random(j,42);
       const [x,,z]=bench(5.466*sin(a)+.51*cos(j*.741),0,10.69+2.134*cos(a)+1.144*random(j,5));
       if(spots.some(p=>hypot(p.x-x,p.z-z)<p.w+1.131))continue;
       if(groveFree10(q,x,z,.62))vine(x,groundY(x,z),z,r,j%3===2?dye:j%4,j)
    }
    // Small engraved identity plates and arm caps are sized for eye level.
    for(let sign of pairs){
       const foot=bench(sign*1.19,.152,-2.24),cap=bench(sign*1.19,.866,-2.24);
       m.pole(foot,cap,.043,bronze,metal,8);
       m.pole(cap,bench(sign*1.19,.824,-1.652),.055,honey,oak,8);
       fine.pole(bench(sign*1.19,.412,-1.699),bench(sign*1.19,.821,-1.699),.031,iron,metal,7)
    }
    const plate=bench(0,1.38,-2.372);
    R8.plaque(detail,...plate,title,names[bird]+'   /   '+q.name,1.477,angle+PI,{bg:'#203d42',ink:'#fff8dd',rim:'#e8c582'});
    m.panel(...bench(0,1.258,-2.438),1.617,.721,.085,iron,metal,.039,[0,angle+PI,0]);
    block(plate[0],plate[2],1.619,.164,angle/rad,c.y+.984,c.y+1.675,'sign');
    lightRoute();m.end();fine.end();p.petalCount=blooms.finish(base,name+' · 林下花带',QuayPlant10.foliage);
    const entry=obj(0,0,.071);
    p.entry=entry;parks.push(p);byId.set(id,p);q.ways10.birdGarden=p;
    const label=title+' · 坐下观鸟';
    p.action=R8.action(entry.x,entry.y,entry.z,2.027,label,()=>watch(p),()=>abs(P.y-entry.y)<.879,.769);
    Trips.point(id,name,entry.x,entry.y,entry.z,yaw,-.033,'顺着弯曲的林间步道来到花园深处。在长椅上找一找'+names[bird]+'，等它停稳后拍照。',3.21);
    Trips.shortcuts[id]=()=>watch(p)
 }
 for(const q of Boroughs10.towns)placeGarden(q);
 flora.finish();
 const time=()=>state.joined?Trips.clock():state.time;
 const birdLabel=i=>'林间观鸟 · '+names[i],cycle=[0,1,2,1];
 const perchLabels=['左枝','中枝','右枝'];
 // Four hops traverse all three branches without looping through the
 // spectator. Foot positions and the animated wing envelope are in metres.
 function pose(p,now){
    const period=7.527+.19*(p.rank%4);
    const clock=now+2.743*p.rank+18.673;
    const i=floor(clock/period),step=clock-i*period;
    const from=cycle[i&3],to=cycle[(i+1)&3],a=p.rests[from],b=p.rests[to];
    const phase=clamp((step-period+1.438)/1.438,0,1);
    const f=S(0,1,phase),r=sin(PI*f),fly=S(.012,.197,phase)*(1-S(.814,.996,phase));
    const forward=sin(PI*phase),rise=(.818+.25*p.bird/6)*r;
    const along=(b.u-a.u>0?1:-1)*PI*.5;
    const turn=k=>(k===0?.486:k===2?-.577:.783*sin((i+(k===to?1:0))*1.27+p.rank*3.31));
    const bend=L(turn(from),turn(to),f);
    const t=L(bend,along,S(.016,.302,phase)*(1-S(.684,.984,phase)));
    return {from,to,fly,phase,x:L(a.x,b.x,f)-p.c.nx*.661*r,y:L(a.y,b.y,f)+rise+.038*forward*fly,
       z:L(a.z,b.z,f)-p.c.nz*.661*r,yaw:atan2(p.c.nx,p.c.nz)+t,
       pitch:fly*(-.389*cos(PI*f)+.115),roll:fly*.323*sin(phase*PI*2),steady:phase<.001&&step>.26}
 }
 function bird(p,v,t){
    let animal=fleet[p.bird];
    if(!animal){
       animal=fleet[p.bird]=Songbird10(root,p.bird)
    }
    animal.root.visible=true;animal.root.position.set(v.x,v.y,v.z);
    animal.root.rotation.set(v.pitch,v.yaw,v.roll,'YXZ');animal.update(t,v.fly)
 }
 function watch(p,invitation=null){
    if(Trips.active)return false;
    const c=p.c,owner=p.bird,bit=1<<owner,title=birdLabel(owner);
    const seat=new V(...p.bench(state.joined?(state.seat?.512:-.512):.011,1.354,-1.981)),targets=p.rests.map(r=>new V(r.x,r.y+.096,r.z));
    const namesOf=()=>Trips.book.photos.some(a=>a.name===title);
    const count=()=>names.reduce((n,k,j)=>n+((Trips.book.woodland10||0)>>j&1),0);
    const s={kind:'groveBird10',title:p.title+' · '+names[owner],garden:p,index:1,zoom:false,pan:0,tilt:0,
        steady:0,ready:false,shutter:null,now:pose(p,time()),kept:namesOf(),aim:targets[1].clone(),token:invitation?.id||0};
    s.net=()=>({route:p.rank+1,index:s.index,mode:+s.zoom,choice:s.now.from,ready:+s.now.steady});
    const select=n=>{
       if(s.shutter)return;
       s.index=(s.index+n+3)%3;s.zoom=true;s.pan=s.tilt=0;s.ready=false;s.steady=0
    };
    const attempt=()=>{
       if(s.shutter)return;
       if(s.kept){Trips.leave(true);Trips.album(true);return}
       if(!s.zoom){select(0);return}
       if(!s.ready)return toast('先把镜头对准它停留的那根树枝。',1.618);
       s.shutter={point:s.aim.clone(),bird:s.now}
    };
    const dial=(x,y)=>{
       if(s.shutter)return;
       const r=s.zoom?.048:.682;
       s.pan=clamp(s.pan+x*r,-.74*r,.74*r);
       s.tilt=clamp(s.tilt+y*r,-.59*r,.59*r)
    };
    s.buttons=[['KeyA','左移',()=>select(-1)],['KeyD','右移',()=>select(1)],
       ['KeyC',()=>s.zoom?'看花园':'望远镜',()=>{s.zoom=!s.zoom;s.pan=s.tilt=0;s.ready=false}],
       ['KeyF',()=>s.kept?'纪念册':s.shutter?'成像中':'拍摄',attempt,'main'],
       ['KeyE','起身',()=>Trips.leave(true)]];
    s.spin=dial;
    s.tap=(x,y)=>{
       if(s.zoom)dial(x*.39,y*.39);
       else{
          const heading=atan2(s.aim.x-seat.x,seat.z-s.aim.z)+s.pan+Math.atan(x*cam.aspect*Math.tan(cam.fov*PI/360));
          const d=targets.map(a=>abs(shortAngle(atan2(a.x-seat.x,seat.z-a.z)-heading)));
          select(d.indexOf(min(...d))-s.index)
       }
    };
    s.tick=(dt)=>{
       const v=s.now=s.shutter?s.shutter.bird:pose(p,time());
       s.aim.lerp(s.shutter?.point||targets[s.zoom?s.index:1],1-Math.exp(-13*dt));
       const sight=s.zoom&&s.index===v.from&&v.steady&&s.aim.distanceTo(targets[s.index])<.073&&
          abs(s.pan)<.014&&abs(s.tilt)<.012;
       s.steady=sight?s.steady+dt:0;s.ready=s.steady>.19;
       const second=Trips.together(s),same=second?.route===p.rank+1;
       const name=(same?'同席　':'')+(s.zoom?'对焦 · '+perchLabels[s.index]:'全景');
       const hint=s.kept?'已收进纪念册。可以继续观察，也可以沿园径返回。':
          !s.zoom?'观察左、中、右三根木枝，点按鸟的方向，或打开望远镜。':
          !v.steady?'它正在换枝，等它收起翅膀。':v.from!==s.index?'它在'+perchLabels[v.from]+'，用左右键换到那一枝。':
          s.ready?'对焦完成，按拍摄键留下羽色。':'让鸟停在画面中央，稳住镜头。';
       Trips.status(name+'　图鉴 '+count()+'/7',hint,s.kept?1:min(1,s.steady/.19))
    };
    s.lens=()=>{
       const d=new V().subVectors(s.aim,seat);
       const vf=s.zoom?(innerWidth<innerHeight?3.914:2.627):58;
       Trips.camera(seat.x,seat.y,seat.z,atan2(d.x,-d.z)+s.pan,atan2(d.y,hypot(d.x,d.z))+s.tilt,vf);
       if(s.zoom){
          if(innerWidth<innerHeight){cam.fov=vf;cam.updateProjectionMatrix()}
          optics.focus(1.216,d.length())
       }
       const job=s.shutter;
       if(!job||job.scheduled)return;
       job.scheduled=true;
       Trips.snapshot(title,()=>{
          if(job!==s.shutter)return;
          s.shutter=null;s.kept=true;Trips.book.woodland10=((Trips.book.woodland10||0)|bit)&127;
          Trips.store();chime()
       })
    };
    s.free=()=>{s.shutter=null};
    return Trips.begin(s)
 }
 let active=null;
 function update(camera,quality){
    const e=camera.position,observing=Trips.active?.kind==='groveBird10'?Trips.active:null;
    const evening=nightMix.value;lampMat.opacity=evening*.839;
    let nearest=observing?.garden||null,shortest=49*49;
    for(const p of parks){
       const d=(p.c.x-e.x)**2+(p.c.z-e.z)**2+(p.c.y-e.y)**2;
       p.base.visible=d<(quality?556:356)**2;
       p.detail.visible=d<(quality?85:61)**2;
       p.light.visible=p.glow.visible=evening>.025&&d<(quality?207:149)**2;
       if(!observing&&d<shortest){shortest=d;nearest=p}
    }
    if(active&&active!==nearest)fleet[active.bird].root.visible=false;
    active=nearest;
    if(!nearest)return;
    const v=observing?.now||pose(nearest,time());
    bird(nearest,v,time())
 }
 detailCallbacks.push(update);
 function invite(packet){
    if(packet?.kind!=='groveBird10'||!Number.isSafeInteger(packet.route)||!(packet.id>0))return null;
    return parks.find(p=>p.rank+1===packet.route)||null
 }
 Trips.receivers.groveBird10=packet=>{
    const p=invite(packet);
    if(!p||packet.done)return toast('同伴已经离开花园。');
    if(warpTo(p.id,{silent:true}))watch(p,packet)
 };
 Trips.handlers.push(t=>{
    const peer=Trips.peer(),p=invite(peer);
    if(!p||!state.peer||hypot(state.peer.x-p.c.x,state.peer.z-p.c.z)>4.23||abs(state.peer.y-p.c.y)>1.01)return;
    const avatar=partnerModels[1-state.seat];
    if(!avatar?.root?.visible)return;
    const point=p.bench(state.seat?-.512:.512,.491-.403*avatar.scale,-1.986);
    avatar.root.position.set(...point);avatar.root.rotation.set(0,PI-p.yaw,0,'YXZ');
    avatar.pose(t,0,false,'休息')
 });
 function guide(q){
    const p=q.ways10?.birdGarden;if(!p)return [];
    return [['去'+p.title,'林间观鸟 · '+names[p.bird]+' · 到长椅旁',()=>warpTo(p.id)]]
 }
 function location(x,y,z){
    for(const p of parks)if(abs(x-p.c.x)<16&&abs(z-p.c.z)<16&&abs(y-p.c.y)<7)return p.name;
    return ''
 }
 function album(){
    const bits=(Trips.book.woodland10|0)&127;
    if(!bits)return '';
    const count=names.filter((_,i)=>bits&(1<<i)).length;
    return '<h3>林间观鸟　'+count+' / 7</h3><div class="stampGrid forestStamps">'+
      names.map((name,i)=>'<button data-roost="'+i+'" class="'+(bits&(1<<i)?'lit':'')+'">'+
       (bits&(1<<i)?'✓ ':'○ ')+name+'</button>').join('')+
      '</div><p>点鸟名，在地图上找附近的观鸟园。手记里的标记会在照片移出后保留。</p>'
 }
 function locate(i){
    const group=parks.filter(p=>p.bird===i);
    const d=p=>hypot(p.c.x-P.x,p.c.z-P.z);
    const p=group.sort((a,b)=>d(a)-d(b))[0];
    if(p)showMap(p.id)
 }
 return {parks,byId,fleet,guide,location,names,pose,watch,update,invite,album,locate,get active(){return active}}
})();
partial9.woodlandGardens=WoodlandGardens10;
