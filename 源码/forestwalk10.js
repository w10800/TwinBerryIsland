// 西麓行记 · survey shared by the woodland exclusion and the completed walk.
// Hoisted intentionally. Called once by Massif after sampling its final DEM.
// The survey never writes a height, a coast sample or a pre-existing route.
function forestSurvey10(height,rim){
 const {lerp:L}=R8;
 const ground=(x,z)=>max(height(x,z),groundY(x,z));
 const radiusAt=(x,z,r,above)=>{
   let h=ground(x,z)+above;
   for(let i=0;i<24;i++)h=max(h,.22+ground(x+r*cos(i*PI/12),z+r*sin(i*PI/12)));
   return [x,z,h,r]
 };
 const junctions={
  bay:[-410.86,-112,1.851,0],fork:radiusAt(-478,-147,2.22,1.67),
  spring:radiusAt(-538,-214,2.29,1.86),pine:radiusAt(-600,-193,4.15,1.44),
  pass:radiusAt(-710,-177,2.47,2.09),saddle:radiusAt(-876,-216,2.41,4.41),
  fern:radiusAt(-865,-143,2.37,2.78),cape:radiusAt(-917,-100,3.52,.947),
  spa:radiusAt(-436,-328,3.38,4.06)
 };
 // Work in plan, not chainage. An increased summit can change arc length
 // while the fork and its original basalt terrace stay put.
 let tie=0,dist=1e9;
 for(let scale of [6,.25,.013]){
    const lo=scale===6?0:tie-scale*28,hi=scale===6?rim.length:tie+scale*28;
    for(let d=lo;d<=hi;d+=scale){
       const q=rim.at(d),e=(q.x+1038.56)**2+(q.z+759.14)**2;
       if(e<dist){dist=e;tie=d}
    }
 }
 const r=rim.at(tie);
 junctions.rim=[r.x,r.z,ground(r.x,r.z)+.06,0];
 const springLevel=ground(-511,-209.44)+2.82;
 const rests=[149,304,540,630],walks=[];
 function add(id,title,from,to,way,w=1.18){
   const a=junctions[from],b=junctions[to];
   const curve=new T.CatmullRomCurve3([a,...way,b].map(([x,z])=>new V(x,0,z)),false,'centripetal');
   curve.arcLengthDivisions=way.length*30+160;
   const length=curve.getLength(),n=Math.ceil(length/.367),step=length/n;
   const samples=[];
   for(let i=0;i<=n;i++){
     const d=i*step,p=curve.getPointAt(i/n),t=curve.getTangentAt(i/n);
     let width=w;
     if(id==='spring')width=w+(1.56-w)*R8.smooth(16,10,abs(p.x+511));
     const {x,z}=p,u=-t.z,v=t.x;
     const base=ground(x,z);
     const left=ground(x-u*width,z-v*width),right=ground(x+u*width,z+v*width);
     let h=max(left,right,base,ground(x-u*width*.52,z-v*width*.52),ground(x+u*width*.52,z+v*width*.52))+.152;
     let fixed=null;
     if(d<a[3]+.56)fixed=a[2];
     if(length-d<b[3]+.56)fixed=b[2];
     if(id==='bay'&&d<68)fixed=L(a[2],3.22,R8.smooth(2,25,d))-.54*R8.smooth(39,66,d);
     if(id==='spring'&&abs(x+511)<8.1)fixed=springLevel;
     samples.push({x,z,u,v,d,w:width,base,left,right,h,y:fixed??h,fixed})
   }
   const slope=.555*step;
   if(id==='spine')for(const centre of rests){
     const bay=samples.filter(p=>abs(p.d-centre)<1.48);
     let y=0;
     for(const p of bay)y=max(y,p.y,ground(p.x-p.u*3.17,p.z-p.v*3.17)+.16);
     for(const p of bay)p.y=y
   }
   for(let side of [1,-1]){
      let start=side===1?0:n;
      for(let i=start+side;i>=0&&i<=n;i+=side){
        const p=samples[i],o=samples[i-side];
        p.y=max(p.y,o.y-slope)
      }
   }
   const raw=samples.map(p=>p.y);
   for(let i=0;i<=n;i++){
      const p=samples[i];let s=0;
      for(let k=-4;k<=4;k++)s+=raw[clamp(i+k,0,n)]*(5-abs(k));
      p.y=max(p.y-.044,s/25);
      if(p.fixed!=null)p.y=p.fixed
   }
   for(let side of [1,-1]){
     let start=side===1?0:n;
     for(let i=start+side;i>=0&&i<=n;i+=side){
       const p=samples[i],o=samples[i-side];
       if(p.fixed==null)p.y=clamp(p.y,o.y-slope,o.y+slope)
     }
   }
   // Widen only the seaward side at three rest bays. The inner bank stays
   // untouched. All rail and step samples follow this same displacement.
   if(id==='spine')for(const d of rests){
      for(const p of samples){
        const half=1.07*R8.smooth(6.86,1.86,abs(p.d-d));
        if(!half)continue;
        p.x-=p.u*half;p.z-=p.v*half;p.w+=half;
        p.left=ground(p.x-p.w*p.u,p.z-p.w*p.v)
      }
   }
   if(id==='spine')for(const p of samples){
     if(length-p.d<4)p.y=L(p.base+.054,p.y,R8.smooth(1.32,4,length-p.d))
   }
   const at=(d,side=0,h=0)=>{
     const f=clamp(d/step,0,n),i=min(n-1,Math.floor(f)),a=samples[i],b=samples[i+1],t=f-i;
     return new V(L(a.x+side*a.u,b.x+side*b.u,t),L(a.y,b.y,t)+h,L(a.z+side*a.v,b.z+side*b.v,t))
   };
   walks.push({id,title,from,to,length,samples,n,step,at})
 }
 add('bay','泊云桥','bay','fork',[[-424,-112],[-438,-116],[-447,-126],[-460,-134],[-471,-138]],1.65);
 add('spring','碎玉溪','fork','spring',[[-478,-161],[-483,-178],[-489,-190],[-493,-202],[-500,-209.44],[-505,-209.44],[-517,-209.44],[-522,-209.44]],1.28);
 add('moss','苔阶','spring','pine',[[-548,-212],[-559,-204],[-571,-206],[-584,-200],[-592,-193]],1.13);
 add('terrace','汤岚台','spring','spa',[[-530,-224],[-524,-231],[-518,-236],[-495,-235],[-479,-236],[-464,-244],[-456,-252],[-443,-259],[-433,-277],[-433,-296],[-440,-311],[-440,-320]],1.07);
 add('shady','南麓花径','fork','pine',[[-491,-143],[-502,-132],[-517,-124],[-531,-112],[-547,-107],[-560,-116],[-566,-135],[-579,-145],[-597,-154],[-605,-164],[-600,-177]],1.15);
 add('pine','松风径','pine','pass',[[-614,-193],[-628,-183],[-645,-181],[-659,-176],[-681,-173],[-697,-170]]);
 add('north','杜鹃岭','pass','saddle',[[-728,-179],[-747,-189],[-766,-196],[-781,-200],[-791,-212],[-811,-214],[-831,-226],[-849,-229],[-860,-218]],1.12);
 add('south','听潮林','pass','fern',[[-718,-163],[-736,-152],[-751,-135],[-768,-129],[-793,-134],[-810,-145],[-831,-149],[-850,-141]],1.14);
 add('tide','青屿岬','fern','cape',[[-876,-138],[-887,-121],[-899,-109],[-907,-101]],1.28);
 add('ridge','鹤背坡','fern','saddle',[[-872,-150],[-873,-156],[-865,-162],[-852,-165],[-842,-174],[-848,-188],[-864,-198]],1.08);
 add('spine','西脊古道','saddle','rim',[
   [-889,-220],[-901,-225],[-916,-240],[-938,-283],[-941,-303],[-955,-331],[-971,-350],[-996,-376],
   [-1022,-388],[-1042,-395],[-1066,-410],[-1084,-431],[-1095,-458],[-1093,-474],[-1100,-486],[-1102,-500],
   [-1110,-512],[-1117,-532],[-1111,-540],[-1099,-550],[-1101,-564],[-1094,-580],[-1081,-601],
   [-1089,-613],[-1069,-631],[-1077,-657],[-1071,-674],[-1078,-687],[-1070,-709],[-1072,-724],[-1059,-735],[-1046,-739],[-1037,-749]
 ],1.045);
 const cells=new Map(),key=(x,z)=>Math.floor(x/12)*512+Math.floor(z/12);
 for(let route of walks)for(let i=0;i<=route.n;i+=4){
   const p=route.samples[i],k=key(p.x,p.z);
   if(!cells.has(k))cells.set(k,[]);
   cells.get(k).push(p)
 }
 function clear(x,z,pad=0){
   if(x< -1140-pad||x> -401+pad||z< -792-pad||z> -75+pad)return false;
   if(x< -914&&x> -956&&z> -114&&z< -83)return true;
   if(abs(x+511)<9+pad&&abs(z+215)<6.5+pad)return true;
   if(hypot(x+600,z+193)<6.7+pad||hypot(x+436,z+328)<6.2+pad||hypot(x+917,z+100)<6.2+pad)return true;
   const r=pad+4.1;
   for(let u=Math.floor((x-r)/12);u<=Math.floor((x+r)/12);u++)
   for(let v=Math.floor((z-r)/12);v<=Math.floor((z+r)/12);v++){
     const list=cells.get(u*512+v);if(!list)continue;
     for(let p of list)if((p.x-x)**2+(p.z-z)**2<(p.w+pad+1.16)**2)return true
   }
   return false
 }
 return partial9.woodlandWalk10={ground,walks,junctions,clear,springLevel,tie,rests}
}

// Native Canopy10 trees share Massif's instance lists, root shadows,
// envelope and collision bodies. The parent restores the RNG after planting.
function forestEdge10(plan,tree,bush,free){
 let count=0;
 for(const [j,r] of plan.walks.entries()){
   if(!j)continue;
   for(let k=0,d=6;d<r.length-7;k++,d+=6.7+5*R8.hash(k,j+45)){
     const a=R8.hash(j+81,k),s=(k%2?1:-1),u=r.at(d,s*(4.29+2.37*a));
     const x=u.x,z=u.z,y=plan.ground(x,z);
     if(plan.clear(x,z,1.5)||!free(x,z,.6)||z> -110&&x<-885||x> -440&&z<-275)continue;
     const lean=hypot(plan.ground(x+.7,z)-plan.ground(x-.7,z),plan.ground(x,z+.7)-plan.ground(x,z-.7));
     if(lean>1.77||y<2||y<r.at(d).y-5.11)continue;
     const h=(j===6||j===7?15.4:12.41)+4.62*R8.hash(j,k);
     tree(x,y,z,h,lean>1.23);
     count++;
     const q=r.at(d+1.78,s*(2.62+a*.86));
     if(!plan.clear(q.x,q.z,.08)&&free(q.x,q.z,0))bush(q.x,plan.ground(q.x,q.z),q.z,.914+.44*a,k%5)
   }
 }
 plan.trees=count
}
// Mineral steps, flood crossings and headland walks · shared metre coordinates.
const ForestWalk10=(()=>{
 const {ground,walks,junctions,trees,clear,springLevel,tie}=partial9.woodlandWalk10;
 const {model,group,visibility,hash,lerp:L}=R8;
 const previous=frame.clone();setFrame();
 const root=group('云瀑山 · 西麓行记');
 const dark=0x283e3b,oak=0x8f5533,brass=0xc89b5c,wood=0xaf754a,ink=0x224c46,paper=0xffda99;
 const truss=R8.plain,alloy=R8.brushed,bright=R8.luminous;
 const lights=[],posts=[],circles=[],pockets=[],solidsBefore=architecture.solids.length;
 const blockAt=(x,z,w,d,y,h,angle=0,kind='forest10')=>bodyAt(x,z,w,d,y,h,kind,angle/rad);
 const tag=(name,x,y,z,r,parent=root)=>visibility(group(name,parent),x,y,z,r);
 const stone=R8.finish('西麓 · 雨花板石',boulders.paint.grit,[.42,.52,.42],3.84,.17,18,0x242526,.79);
 const timber=R8.finish('西麓 · 坚木',islandTextures.wood,[.41,.92,.38],5.26,.087,28,0x39291b,.32);
 // Vertex irradiance is baked from the lamps on the walk. No extra point
 // lights, per-frame CPU searches or transparent quads draped across steps.
 for(const m of [stone,timber]){
   let old=m.onBeforeCompile;
   m.onBeforeCompile=sh=>{
     old(sh);sh.uniforms.trailDusk10=nightMix;
     sh.vertexShader='attribute float ember10;varying float glow10;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n glow10=ember10;');
     sh.fragmentShader='uniform float trailDusk10;varying float glow10;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
       outgoingLight+=trailDusk10*glow10*vec3(1.,.47,.154)*(.124+diffuseColor.rgb*1.14);
       #include <opaque_fragment>`)
   }
 }
 function lamp(p,amount=1){
   lights.push([p.x,p.y,p.z,amount]);
   Skyline9.lamp(p.x,p.y,p.z,.33*amount,.05,.73)
 }
 function lightBatch(){
   root.updateMatrixWorld(true);
   const pt=new V(),anchor=new V();
   root.traverse(o=>{
     if(o.material!==stone&&o.material!==timber)return;
     let g=o.geometry,b=g.boundingSphere,p=g.attributes.position,lum=new Uint8Array(p.count);
     anchor.copy(b.center).applyMatrix4(o.matrixWorld);
     const local=lights.filter(([x,y,z])=>(x-anchor.x)**2+(z-anchor.z)**2+(y-anchor.y)**2<(b.radius+6)**2);
     for(let i=0;i<p.count;i++){
       pt.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
       let intensity=0;
       for(let j=0;j<local.length;j++){
          const a=local[j],d2=(a[0]-pt.x)**2+(a[1]-pt.y)**2+(a[2]-pt.z)**2;
          if(d2<35)intensity+=a[3]*2.22*(1-d2/35)**2/(d2+1.8)
       }
       lum[i]=min(255,Math.round(255*intensity))
     }
     g.setAttribute('ember10',new T.BufferAttribute(lum,1,true))
   });
   const halo=R8.canvasTexture(96,96,ctx=>{
     const r=ctx.createRadialGradient(48,48,0,48,48,48);
     r.addColorStop(0,'#fff2c4');r.addColorStop(.12,'rgba(255,190,103,.56)');
     r.addColorStop(.41,'rgba(255,145,54,.14)');r.addColorStop(1,'rgba(247,116,51,0)');
     ctx.fillStyle=r;ctx.fillRect(0,0,96,96)
   },'林灯 · 琥珀光');
   const mat=new T.PointsMaterial({map:halo,size:1.49,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
   const g=new T.BufferGeometry().setFromPoints(lights.map(([x,y,z])=>new V(x,y,z)));
   const glow=new T.Points(g,mat);glow.name='石阶 · 灯火';glow.renderOrder=5;root.add(glow);
   detailCallbacks.push(c=>{
     glow.visible=nightMix.value>.03&&c.position.x< -258&&c.position.y<399&&c.position.z<70&&c.position.z> -911;
     mat.opacity=.77*nightMix.value
   })
 }
 const tapered=new Map(),sphere=new T.SphereGeometry(1,10,7);
 function studio(title,x,y,z,yaw=0,range=158){
    const g=group(title,root,x,y,z,yaw);visibility(g,x,y,z,range);
    const m=model(g),s=sin(yaw),c=cos(yaw);
    const at=(u,v,w)=>new V(x+c*u+s*w,y+v,z-s*u+c*w);
    const box=(u,v,w,a,b,d,col,ry=0,rx=0,rz=0)=>m.panel(u,v,w,a,b,d,col,timber,0,[rx,ry,rz]);
    function rod(x,y,z,a,b,d,r,col,n=8,top=r){
      if(top===r){m.pole([x,y,z],[a,b,d],r,col,timber,n);return}
      const k=n+'_'+top/r;
      let geo=tapered.get(k);
      if(!geo){geo=new T.CylinderGeometry(top/r,1,1,n);tapered.set(k,geo)}
      const dir=new V(a-x,b-y,d-z),len=dir.length();
      m.primitive(geo,(x+a)/2,(y+b)/2,(z+d)/2,r,len,r,col,timber,new T.Quaternion().setFromUnitVectors(Y,dir.normalize()))
    }
    const ball=(x,y,z,a,b,d,col)=>m.primitive(sphere,x,y,z,a,b,d,col,alloy);
    function wall(u,v,a,b,angle,low,high){
      const p=at(u,0,v);blockAt(p.x,p.z,a,b,y+low,y+high,angle+yaw,low>=3.2?'slab':'forest10')
    }
    function glow(u,v,w,a,b,d,col,ry=0){
      lamp(at(u,v,w),1.37);m.panel(u,v,w,a,b,d,col,bright,0,[0,ry,0])
    }
    function label(u,v,w,W,H,text,bg,fg,ang=0){
      const css=c=>'#'+new T.Color(c).getHexString();
      const t=R8.canvasTexture(512,Math.round(512*H/W),(ctx,a,b)=>{
        ctx.fillStyle=css(bg);ctx.fillRect(0,0,a,b);
        ctx.strokeStyle=css(fg);ctx.lineWidth=2;ctx.strokeRect(6,6,a-12,b-12);
        ctx.font='600 '+Math.round(b*.61)+'px "Songti SC",serif';
        ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=css(fg);ctx.fillText(text,a/2,b*.53,a-28)
      },text);
      R8.printOn(g,t,u,v,w,W,H,ang)
    }
    return {at,box,rod,ball,wall,glow,label,root:g,yaw,m,end:()=>m.end(),ground:(u,v)=>{let p=at(u,0,v);return ground(p.x,p.z)-y}}
 }
 // The collision surface follows the exact treads, not the centreline of
 // a sloping volume. Below a bridge, the original stream or slope stays live.
 const grid=new Map(),cell=(i,j)=>i*512+j;
 function record(a,b,y,flat){
   const x=b.x-a.x,z=b.z-a.z,w=max(a.w,b.w)+.11;
   const e={a,x,z,y,flat,dy:b.y-a.y,inv:1/(x*x+z*z),dw:b.w-a.w};
   for(let i=Math.floor((min(a.x,b.x)-w)/5);i<=Math.floor((max(a.x,b.x)+w)/5);i++)
   for(let j=Math.floor((min(a.z,b.z)-w)/5);j<=Math.floor((max(a.z,b.z)+w)/5);j++){
     const k=cell(i,j);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(e)
   }
 }
 function floorWalk(x,z,feet){
   if(x> -409||x< -1140||z> -93||z< -762)return null;
   const list=grid.get(cell(Math.floor(x/5),Math.floor(z/5)));
   let best=Infinity,y=null;
   if(list)for(let i=0;i<list.length;i++){
     const e=list[i],a=e.a,dx=x-a.x,dz=z-a.z;
     const t=clamp((dx*e.x+dz*e.z)*e.inv,0,1),d=(dx-e.x*t)**2+(dz-e.z*t)**2;
     if(d>=best||d>(a.w+e.dw*t+.02)**2)continue;
     const h=e.flat?e.y:a.y+t*e.dy;
     if(h>feet+stepLimit+.001)continue;
     best=d;y=h
   }
   if(y==null)return null;
   return max(y,ground(x,z))
 }
 game.surface(floorWalk);
 const edge=(p,side,y=p.y)=>[p.x+side*p.u,y,p.z+side*p.v];
 function railing(m,trim,A,B,first,light=false){
    const x=A[0],h=A[1],z=A[2],u=B[0],k=B[1],v=B[2],t=1.053;
    const a=l=>[x,h+l,z],b=l=>[u,k+l,v];
    const post=(p,big)=>{
      m.pole(p(-.183),p(big?1.24:1.12),.069,oak,timber,6);
      trim.pole(p(.021),p(.173),.086,dark,truss,6);
      trim.pole(p(1.087),p(1.143),.079,brass,truss,6);
      if(big){
        m.pole(p(1.126),p(1.351),.083,paper,bright,6);
        m.pole(p(1.347),p(1.413),.112,dark,truss,6);
        lamp(new V(...p(1.22)))
      }
    };
    if(first)post(a,false);post(b,light);
    m.pole(a(t),b(t),.062,wood,timber,7);
    trim.pole(a(.17),b(.17),.034,dark,truss,5);
    for(let i of [.47,.742])trim.pole(a(i),b(i),.0125,0xc7b18d,truss,4);
    railBody([x,z],[u,v],.137,min(h,k)-.217,max(h,k)+1.146,'forestRail')
 }
 function pillar(m,p){
   const l=p.w-.229,A=edge(p,-l),B=edge(p,l);
   const y=p.y-.269;
   for(let a of [A,B]){
      const x=a[0],z=a[2],g=ground(x,z)-.336;
      if(y<g+.054)continue;
      const wet=g<.2;
      m.pole([x,g,z],[x,y,z],.124,wet?0x614535:0x63402b,timber,7);
      m.pole([x,g-.32,z],[x,min(g+.711,y),z],.231,0x888379,stone,8);
      blockAt(x,z,.248,.248,g,y-.16,0,'forestPier');
      if(y-g>1.71){
        m.pole([x,y-1.33,z],edge(p,a===A?-.16:.16,y),.076,oak,timber,6)
      }
   }
   const highFloor=max(ground(A[0],A[2]),ground(B[0],B[2]));
   for(let v=y-1.59;v>highFloor+2;v-=2.467){
     m.pole(edge(p,-l,v),edge(p,l,v),.102,dark,truss,6);
     for(const dir of [-1,1]){
        m.pole(edge(p,dir*l,v),edge(p,-dir*l,v-2.457),.064,oak,timber,6);
        m.pole(edge(p,dir*l,v-.109),edge(p,dir*l,v+.109),.148,dark,truss,7)
     }
   }
   m.pole(edge(p,-l-.2,y),edge(p,l+.2,y),.13,dark,timber,6)
 }
 const pathStats=[];
 function buildTrail(r,j){
   const {samples:s,n,from,to,id}=r;
   r.heading=d=>{let a=r.at(d-.26),b=r.at(d+.26);return Math.atan2(b.x-a.x,a.z-b.z)};
   const A=junctions[from][3],B=junctions[to][3];
   const over=p=>p.y-min(p.left,p.right,p.base);
   let boards=0,stoneSteps=0;
   // Runs are six treads wide so that each post lands exactly on a sill.
   let deck=[],rail=[[],[]],lampCount=0;
   for(let i=0;i<n;i+=6){
     const k=min(n,i+6),mid=s[(i+k)>>1];
     let high=0;
     for(let t=i;t<=k;t++)high=max(high,over(s[t]));
     const wood=id==='bay'||id==='spring'&&abs(mid.x+511)<10.8||high>2.17;
     deck.push(wood);
     for(let f of [-1,1]){
       let drop=mid.y-(f===1?mid.right:mid.left);
       const q=mid.y-ground(mid.x+f*mid.u*(mid.w+.8),mid.z+f*mid.v*(mid.w+.8));
       rail[+(f===1)].push(wood||drop>1.11||q>1.57||abs(s[i].y-s[k].y)>.67&&f===1)
     }
   }
   for(let a of [deck,...rail])for(let i=1;i<a.length-1;i++)if(a[i-1]&&a[i+1])a[i]=true;
   for(let l=0;l<n;l+=156){
     const stop=min(l+156,n),p=s[(l+stop)>>1];
     const g=tag(r.title,p.x,p.y,p.z,112),fine=tag('榫头、绳索与铺缝',p.x,p.y,p.z,69,g);
     const proxy=group(r.title+' · 远景',root),silhouette=model(proxy,false);
     visibility(proxy,p.x,p.y,p.z,276,112);
     for(let i=l;i<stop;i+=4){
        const a=s[i],b=s[min(stop,i+4)],col=deck[Math.floor(i/6)]?0x93643d:0xada38c;
        silhouette.face(edge(a,-a.w),edge(a,a.w),edge(b,b.w),edge(b,-b.w),col,truss);
        for(const dir of [-1,1]){
           silhouette.face(edge(a,dir*a.w),edge(b,dir*b.w),edge(b,dir*b.w,b.y-.29),edge(a,dir*a.w,a.y-.29),0x675139,truss)
        }
     }
     silhouette.end();
     const m=model(g),detail=model(fine,false);
     for(let i=l;i<stop;i++){
       const a=s[i],b=s[i+1],d=(a.d+b.d)/2;
       const bidx=Math.floor(i/6),isWood=deck[bidx];
       const flat=abs(a.y-b.y)>.049,level=(a.y+b.y)/2;
       if(id==='spine'&&d>r.length-1.18)continue;
       record(a,b,level,flat);
       if(d<A-.15||d>r.length-B+.15)continue;
       const left=flat?level:a.y,right=flat?level:b.y;
       const a0=edge(a,-a.w,left),a1=edge(a,a.w,left),b0=edge(b,-b.w,right),b1=edge(b,b.w,right);
       const material=isWood?timber:stone,col=isWood?0xab764b:0xb8ad97;
       if(isWood)boards++;else if(flat)stoneSteps++;
       let tone=color(col,.8+.32*hash(i,j+7));
       if(isWood||flat)m.face(a0,a1,b1,b0,tone,material);
       else{
         const seam=-.77+1.54*hash(Math.floor(i/2),j+257);
         m.face(a0,edge(a,seam,left),edge(b,seam,right),b0,tone,material);
         m.face(edge(a,seam,left),a1,b1,edge(b,seam,right),color(col,.74+.42*hash(i,j)),material)
       }
       const f=(q,y,t,k)=>edge(q,t*q.w,y+k);
       const prev=i===0?a.y:abs(s[i-1].y-a.y)>.049?(s[i-1].y+a.y)/2:a.y;
       const shadow=isWood?0x503524:0x797362;
       if(abs(prev-left)>.002)m.face(a0,a1,edge(a,a.w,prev),edge(a,-a.w,prev),shadow,material);
       if(isWood||flat||i%2===0){
         const aa=f(a,left,-1,.004),ab=f(a,left,1,.004),ba=f(b,right,-1,.004),bb=f(b,right,1,.004);
         const lerpPt=(p,q,u)=>[L(p[0],q[0],u),L(p[1],q[1],u),L(p[2],q[2],u)];
         detail.face(aa,ab,lerpPt(ab,bb,.038),lerpPt(aa,ba,.038),isWood?0x493227:0x70674e,truss)
       }
       for(let dir of [-1,1]){
          const depth=(q,y)=>isWood?y-.234:min(y-.286,(dir>0?q.right:q.left)-.215);
          const aBottom=edge(a,a.w*dir,depth(a,left)),bBottom=edge(b,b.w*dir,depth(b,right));
          m.face(edge(a,a.w*dir,left),edge(b,b.w*dir,right),bBottom,aBottom,shadow,material);
          if(!isWood&&d>A+.72&&d<r.length-B-.72){
            const w=.141+.054*hash(i>>1,j+12);
            const c=color(0x888774,.72+.31*hash(i>>1,j+29));
            const ua=edge(a,(a.w-w)*dir,left+.036),ub=edge(b,(b.w-w)*dir,right+.036);
            detail.face(f(a,left,dir,.036),ua,ub,f(b,right,dir,.036),c,stone);
            detail.face(ua,ub,edge(b,(b.w-w)*dir,right),edge(a,(a.w-w)*dir,left),shadow,stone)
          }
       }
       if(isWood)m.face(f(a,left,1,-.234),f(a,left,-1,-.234),f(b,right,-1,-.234),f(b,right,1,-.234),0x553828,timber);
       if(i%6)continue;
       const last=min(n,i+6),q=s[last],mid=s[(i+last)>>1];
       if(a.d<A-.14||q.d>r.length-B+.14||id==='spine'&&q.d>r.length-3.11)continue;
       const angle=Math.atan2(q.x-a.x,q.z-a.z);
       // Footings and the under-deck cross section stay solid for swimmers
       // and for walkers approaching a retaining wall from the hollow.
       const low=min(a.y,q.y)-.389;
       if(isWood){
         if(i%12===0||!deck[bidx-1])pillar(m,a);
         for(let dir of [-1,1]){
           m.pole(edge(a,(a.w-.193)*dir,a.y-.267),edge(q,(q.w-.193)*dir,q.y-.267),.098,oak,timber,5)
         }
       }
       blockAt(mid.x,mid.z,2*mid.w-.12,q.d-a.d+.03,isWood?low-.28:min(low-.15,mid.base-.13),low,angle,'forestBed');
       for(let dir of [-1,1]){
         let list=rail[+(dir===1)];
         if(!list[bidx]&&!isWood)continue;
         const light=(bidx%7===(dir===1?2:5));
         railing(m,detail,edge(a,dir*(a.w-.063)),edge(q,dir*(q.w-.063)),i===l||!list[bidx-1]||a.d<A+2.3,light);
         if(light)lampCount++
       }
       if(i%42===18&&!isWood&&!rail[0][bidx]&&!rail[1][bidx]){
         const e=edge(a,a.w-.074),x=e[0],y=e[1],z=e[2];
         m.disc(x,y+.352,z,.067,.822,dark,truss,7);
         m.disc(x,y+.777,z,.086,.149,paper,bright,7);
         m.disc(x,y+.88,z,.107,.066,brass,truss,7);
         lamp(new V(x,y+.77,z));lampCount++;
         blockAt(x,z,.141,.141,y-.102,y+.921)
       }
       Massif.protect(mid.x,mid.z,mid.w+.4,max(a.y,q.y)+1.38)
     }
     m.end();detail.end()
   }
   pathStats.push({id,boards,stoneSteps,lampCount})
 }
 walks.forEach(buildTrail);
// 山泉从岩缝流出，左股经一层浅石槽，右股直落桥下。
// Local +Z points at the boardwalk. Keep all colliders behind its parapet.
function cascade(f){
 const out=new T.Group();out.name='石隙双泉 · 蕨岸与月潭';
 const center=f.at(0,1.8,-4.3),tau=2*Math.PI;
 let seed=42687131;
 const rnd=(a=0,b=1)=>a+(b-a)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const wet=new T.Group();wet.name='苔岸 · 水线细节';out.add(wet);
 const near=new T.Group();near.name='水蕨与垂藤';out.add(near);
 const {min,max,cos,sin,sqrt}=Math;
 const xyz=[],rgb=[],tri=[],rocks=[],sprigs=[],tuffs=[];
 let basin=-.28;
 for(let x=-1.8;x<=1.8;x+=.6)for(let z=-3.2;z<-.7;z+=.58)
   basin=max(basin,min(.16,f.ground(x,z)+.07));
 const ledge=max(basin+2.26,min(2.85,f.ground(-.85,-4.84)+.19));
 const crest=max(5.18,min(5.56,f.ground(-.47,-6.24)+.42));
 // Solid cores under the three water levels. The shelving edges carry a
 // continuous colour gradient from the wet rock through lichens to moss.
 function spur(x,z,y,a,b,bottom,tilt=0,cap=0x768041,bank=false){
   let low=min(y-.35,bottom),n=bank?44:18,phase=rnd(0,tau),base=xyz.length/3;
   const sections=bank?[[0,.9],[.62,.98],[.94,1.02],[1,.99],[1,.54]]:[[0,.91],[.29,1.075],[.51,1.02],[.69,.93],[.8,.84],[.94,.88],[1,.67],[1,.31]];
   for(let j=0;j<sections.length;j++){
     const [v,r]=sections[j];
     for(let i=0;i<n;i++){
       const q=i*tau/n,k=r*(1+(.072*cos(q*3+phase)+.054*sin(q*6-v)+rnd(-.049,.049))*(bank?.24:1));
       const px=x+a*k*cos(q)+tilt*(v-.4),pz=z+b*k*sin(q);
       const py=low+(y-low)*v+(bank?0:(.135*sin(q*2+phase)+rnd(-.143,.143))*v);
       xyz.push(px,py,pz);
       let c=new T.Color(0x535651).lerp(new T.Color(0x948c77),v*.72);
       if(j>=sections.length-2)c.lerp(new T.Color(cap),rnd(.2,.94));
       else if(!bank)c.lerp(new T.Color(0x5b6f31),max(0,sin(q*4+phase+v*.71))*.74);
       c.multiplyScalar(rnd(.74,1.2)*(v<.55?.64:1));rgb.push(c.r,c.g,c.b);
       const l=base+j*n+i,m=base+j*n+(i+1)%n;
       if(j)tri.push(l-n,l,m,m,m-n,l-n);
     }
   }
   let end=base+(sections.length-1)*n;
   for(let i=1;i<n-1;i++)tri.push(base,base+i,base+i+1,end,end+i+1,end+i);
   const rows=bank?5:3;
   for(let j=0;j<rows;j++){
     let dz=((j+.5)/rows*2-1)*b;
     f.wall(x+tilt*.32,z+dz,1.83*a*sqrt(1-(dz/b)**2),b*1.96/rows,0,low,y);
   }
 }
 function footing(x,z,a,b){
   let h=f.ground(x,z);
   for(let i=0;i<10;i++)h=min(h,f.ground(x+a*cos(i*tau/10),z+b*sin(i*tau/10)));
   return h-.38
 }
 function stone(x,y,z,a,b,c,angle=0,green=false){
   const rx=rnd(-.13,.13),rz=rnd(-.24,.24),rot=new T.Quaternion().setFromEuler(new T.Euler(rx,angle,rz,'YXZ'));
   const mat=new T.Matrix4().compose(new V(x,y,z),rot,new V(a,b,c));
   const e=mat.elements;
   z=min(z,-.038-Math.abs(e[2])-Math.abs(e[6])-Math.abs(e[10]));
   e[14]=z;
   const tint=new T.Color(green?0xabbc7f:0xc6ccc2).multiplyScalar(rnd(.61,1.21)*(y<basin+.25?.69:1));
   let list=max(a,b,c)>.5?rocks:tuffs;
   list.push([mat,tint]);
   if(b>.27)f.wall(x,z,a*1.6,c*1.57,angle,y-b*.81,y+b*.8);
   if(green&&b>.3)sprigs.push([x,y+b*.8,z,rnd(.9,1.68)]);
 }
 spur(0,-2.43,basin-.057,3.72,2.25,footing(0,-2.43,3.7,2.25),0,0x45583e,true);
 spur(-.86,-5.2,ledge-.054,1.88,1.14,min(basin-.39,footing(-.86,-5.2,1.88,1.14)),0,0x415139,true);
 spur(-.34,-6.94,crest-.061,1.85,.91,min(basin-.4,footing(-.34,-6.94,1.85,.91)),0,0x62694a,true);
 for(let [x,z,y,a,b,t] of [
   [-4.7,-5.06,2.46,1.67,1.46,.38],[-3.67,-6.65,4.54,1.94,1.82,-.45],
   [-2.71,-5.69,3.82,1.02,.94,.29],[-2.18,-7.14,5.68,1.21,1.35,-.43],
   [-.47,-7.87,6.02,1.81,.836,-.31],[1.44,-7.44,5.89,1.32,1.24,.12],
   [2.39,-6.17,4.34,1.14,1.18,.41],[3.69,-6.61,4.97,1.55,1.7,-.28],
   [4.53,-5.34,3.09,1.92,1.17,-.53],[3.13,-4.35,1.63,1.25,1.29,.17],
   [-3.35,-4.03,1.29,1.32,1.15,.16],[1.28,-5.93,3.09,.53,.71,.24]
 ]){
   let high=max(y,min(6.15,f.ground(x,z)+.68));
   spur(x,z,high,a,b,footing(x,z,a,b),t);
   if(a>1.5||x<0)sprigs.push([x+t*.6,high-.109,z+.28*b,rnd(1.11,1.87)]);
 }
 const core=new T.BufferGeometry();
 core.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 core.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 core.setIndex(tri);core.computeVertexNormals();
 const cliff=R8.draw(out,core,R8.frameMat,'泉台 · 苔衣层岩');
 // Displaced slabs break the continuity of each lip, leaving three clear
 // channels in the lower sill and a faster jet across the eastern face.
 for(let r of [
   [-2.04,crest-.11,-6.38,.66,.45,.52,-.37,true],[-.46,crest+.33,-7.13,1.33,.45,.59,.08],
   [.06,crest-.04,-6.34,.24,.23,.36,.13],[1.45,crest-.22,-6.51,.53,.58,.62,-.29,true],
   [-1.24,crest-.89,-6.12,.94,.53,.37,-.23],[.52,crest-1.11,-6.22,.77,.83,.36,.16],
   [-2.13,ledge+.05,-4.86,.57,.52,.64,-.54,true],[-1.31,ledge-.07,-4.26,.21,.17,.28,-.3],
   [.32,ledge-.01,-4.58,.55,.32,.34,.23],[.64,ledge+.36,-5.33,.63,.78,.56,.34,true],
   [-1.06,ledge-.53,-4.32,1.42,.57,.51,-.07],[-2.85,1.5,-4.13,1.06,.62,.82,.34,true],
   [-3.78,1.01,-3.3,.78,1.09,.72,-.44,true],[2.53,1.13,-4.29,.98,.93,.95,.36,true],
   [1.52,.21,-4.53,.92,.58,.69,-.12],[3.65,.29,-3.11,1.17,.92,.74,.51,true],
   [.39,basin+.01,-2.58,.4,.33,.27,-.4],[1.93,basin-.07,-2.99,.47,.3,.6,.63],
   [-2.49,basin-.06,-2.62,.53,.44,.39,-.39],
   [-2.84,3.3,-4.99,.89,.47,.59,.3],[-3.67,2.57,-5.05,.73,.54,.77,.37],
   [2.59,3.03,-5.26,.94,.6,.62,-.32],[.16,.94,-4.23,.76,.74,.46,.37],
   [-1.24,ledge-.067,-4.16,.35,.29,.28,-.29]
 ])stone(...r);
 for(let i=0;i<=22;i++){
   let q=-.15+3.45*i/22,x=3.59*cos(q),z=-2.43+2.16*sin(q);
   let s=rnd(.26,.51),front=sin(q)>.62;
   stone(x,basin+rnd(-.18,-.04),z,s*1.45,s*(front?.64:1.34),min(s*.97,-z*.65),Math.atan2(.6*cos(q),sin(q)),i%3===1);
   if(i%2===0){
     let u=rnd(-.13,.13)+q,d=rnd(.76,.952),k=rnd(.062,.213);
     stone(3.61*d*cos(u),basin-rnd(.017,.104),-2.43+2.1*d*sin(u),k,k*.69,k*.81,rnd(0,6));
   }
 }
 function instances(parent,key,g,material,items,cast){
   const o=new T.InstancedMesh(g,material,items.length);
   o.name=key;o.receiveShadow=true;o.castShadow=cast;
   items.forEach(([m,t],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,t)});
   o.computeBoundingSphere();parent.add(o);
   return o
 }
 const blocks=instances(out,'断裂基岩',boulders.geo.stone3L,outcrops.materials.stone,rocks,true);
 const coarse=horizonLOD9.stone(blocks.geometry);
 const chips=instances(wet,'水蚀卵石',horizonLOD9.stone(boulders.geo.stone1L),outcrops.materials.stone,tuffs,false);
 sprigs.push([-2.8,3.58,-4.88,1.97],[2.63,3.42,-5.16,1.99],[.24,1.48,-4.1,1.78]);
 // Seat the roots on the actual triangles before attaching the local group.
 const ray=new T.Raycaster(new V(),new V(0,-1,0),0,1.52);
 const fronds=sprigs.filter((_,i)=>i%3!==1).map(([x,y,z,s])=>{
   ray.ray.origin.set(x,y+.69,z);
   const anchor=ray.intersectObjects([cliff,blocks,chips],false)[0]?.point.y??y;
   s*=1.21;
   return [new T.Matrix4().makeRotationY(rnd(0,tau)).scale(new V(s,s*rnd(.8,1.17),s)).setPosition(x,anchor-.042,z),
           new T.Color(0xd9ea97).multiplyScalar(rnd(.72,1.11))]
 });
 const foliage=new T.MeshPhongMaterial({map:flowers.paint.fern,normalMap:flowers.paint.fernN,side:T.DoubleSide,alphaTest:.385,shininess:21,specular:0x232e16});
 instances(near,'裂隙水蕨',flowers.geo.fern2,foliage,fronds,false);
 // Trailing saxifrage. Each stem starts inside one of the visible shelves.
 const trail=R8.model(near,false);
 for(let [x,y,z,s] of [[-2.65,3.58,-5.06,.85],[-3.84,2.24,-4.29,1.19],[2.53,3.91,-5.6,1.3],
     [3.33,1.49,-3.91,.77],[-1.95,5.17,-6.33,.87],[1.68,5.38,-6.39,1.07],[-2.29,2.09,-4.62,.77]]){
   for(let i=0;i<3;i++){
     const a=rnd(0,tau),drift=rnd(-.3,.3),L=s*rnd(.53,1.38);
     let old;
     for(let j=0;j<=11;j++){
       const t=j/11,u=x+.2*cos(a)+t*drift+.05*sin(7*t+a),v=y-L*t,w=z+.63*(1-Math.exp(-16*t))+.11*sin(a+4*t);
       if(j){
         const q=j%2?1:-1,r=rnd(.07,.131)*(1-.45*t);
         trail.pole(old,[u,v,w],.0052,0x4d6029,R8.plain,3);
         let tip=[u+q*r,v-.81*r,w+.62*r],base=[u,v,w],ridge=[u+q*r*.43,v-.33*r,w+.64*r];
         for(let side of [-1,1]){
           const edge=[u+q*r*(.39+side*.31),v-r*(.28-side*.28),w+.31*r];
           trail.face(base,edge,tip,ridge,side===1?0x85983f:0x567332,R8.plain);
         }
         if(j===5&&i%2){
           for(let k=0;k<5;k++){
             const r=.044,phi=tau*k/5;
             trail.face([u,v,w+.03],[u+r*cos(phi-.54),v+r*sin(phi-.54),w+.028],
               [u+r*1.56*cos(phi),v+r*1.56*sin(phi),w+.039],[u+r*cos(phi+.54),v+r*sin(phi+.54),w+.028],0xfff0c7,R8.plain);
           }
           trail.bulb(u,v,w+.038,.017,.017,.012,0xefaa37);
         }
       }
       old=[u,v,w]
     }
   }
 }
 trail.end();
 // Position is always local. Only the lighting and view vector need a
 // world-space transform. No CPU stepping, no extra reflection target.
 const uniforms={tm:waveTime,night:nightMix,grain:{value:lut},ripples:{value:seaTiles},keySun:fx.dir};
 const header=`
   uniform sampler2D grain,ripples;
   uniform float tm,night;
   uniform vec3 keySun;
   varying vec3 pos,worldHit;
   varying vec2 st;
   varying vec4 jet;
   vec3 sunlight(vec3 c){
     return c*mix(vec3(1.),vec3(.28,.41,.58),night);
   }`;
 function batch(name,parent){
   let p=[],uv=[],attr=[],ix=[];
   function patch(cols,rows,fn){
     const base=p.length/3;
     for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
       const [x,y,z,u,v,...meta]=fn(i/cols,j/rows);
       p.push(x,y,z);uv.push(u,v);attr.push(...meta);
       if(i&&j){let k=base+j*(cols+1)+i;ix.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1)}
     }
   }
   function finish(vert,frag,translucent){
     const g=new T.BufferGeometry();
     for(const [n,a,k] of [['position',p,3],['uv',uv,2],['flow',attr,4]])g.setAttribute(n,new T.Float32BufferAttribute(a,k));
     g.setIndex(ix);g.computeBoundingSphere();g.boundingSphere.radius+=.19;
     const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms,transparent:translucent,depthWrite:!translucent,
       vertexShader:header+`
         attribute vec4 flow;
         void main(){
           jet=flow;st=uv;pos=position;
           ${vert}
           worldHit=(modelMatrix*vec4(pos,1.)).xyz;
           gl_Position=projectionMatrix*viewMatrix*vec4(worldHit,1.);
         }`,
       fragmentShader:header+`
         void main(){
           ${frag}
           gl_FragColor=vec4(sunlight(col),alpha);
           #include <tonemapping_fragment>
           #include <colorspace_fragment>
         }`});
     m.forceSinglePass=true;
     const mesh=new T.Mesh(g,m);mesh.name=name;mesh.renderOrder=translucent?3:0;parent.add(mesh);
   }
   return {patch,finish}
 }
 const pools=batch('泉眼、石槽与月潭',out);
 for(let [x,y,z,a,b,id] of [[0,basin,-2.43,3.64,2.195,0],[-.86,ledge,-5.2,1.84,1.114,1],[-.34,crest,-6.94,1.78,.884,2]]){
   pools.patch(52,9,(u,v)=>{
     let q=tau*u,r=v*(1+.012*sin(6*q)+.017*cos(3*q));
     return [x+a*r*cos(q),y,z+b*r*sin(q),r*cos(q),r*sin(q),id,0,0,0]
   });
 }
 pools.finish(`
    pos.y+=.009*sin(12.*pos.z+4.8*pos.x-tm*5.1)+.006*cos(7.2*pos.x+8.5*pos.z+tm*3.4);
 `,`
    vec2 p=pos.xz;
    vec2 d=p-vec2(-1.26,-2.64),e=p-vec2(1.49,-3.1);
    d.x*=.66;
    if(jet.x>.5){d=p-vec2(-.97,-4.95);e=d;}
    if(jet.x>1.5){d=p-vec2(-.3,-6.79);e=d;}
    if(length(e)<length(d))d=e;
    float r=length(d);
    vec2 drift=normalize(d+vec2(.003,.001));
    vec3 a=texture2D(grain,p*.21+tm*vec2(-.018,-.029)-.021*sin(6.*r-3.*tm)*drift).rgb;
    vec3 b=texture2D(ripples,p*.53+.09*a.rg+tm*vec2(.017,-.065)).rgb;
    vec3 c=texture2D(grain,p*.69+.1*b.xy-.053*sin(8.*r-5.*tm)*drift-tm*vec2(.036,.024)).rgb;
    float wave=sin(16.7*r-7.8*tm+2.5*a.g);
    float impact=(1.-smoothstep(.12,1.48,r+.42*(b.y-.51)))*(1.-.71*step(1.5,jet.x));
    float shore=smoothstep(.59,.998,length(st)+a.b*.082);
    vec3 normal=normalize(vec3(.46*(b.x+c.g-1.)+.094*wave*drift.x,1.,.41*(b.g+c.x-1.)+.082*wave*drift.y));
    vec3 view=normalize(cameraPosition-worldHit);
    float glancing=pow(1.-abs(dot(view,normal)),2.55);
    vec3 tree=mix(vec3(.017,.069,.051),vec3(.28,.58,.65),smoothstep(.16,.73,reflect(-view,normal).y+.56*(c.x-.45)));
    vec3 pebble=mix(vec3(.011,.089,.079),vec3(.079,.39,.301),.23+.54*shore+.21*a.x);
    vec3 col=mix(pebble*(.8+.1*wave+.34*b.y),tree,.2+.61*glancing);
    float foam=smoothstep(.49,.84,.37*b.y+.31*c.g+.18*a.b+.5*impact+.11*shore+.067*wave);
    col=mix(col,vec3(.8,.957,.93)*(.47+.47*a.r+.25*b.y),foam);
    col+=vec3(.97,.92,.8)*pow(max(0.,dot(view,reflect(-keySun,normal))),132.)*.95;
    float alpha=1.;
 `,false);
 // The same flight time controls parabolic ribbons and their droplets.
 const falls=batch('三股斜帘与细流',out),points=[],meta=[],motion=[];
 function particle(x,y,z,mode,size,life,dx,dy,dz){
   points.push(x,y,z);meta.push(rnd(),1/life,mode,size);motion.push(dx,dy,dz,0)
 }
 for(let [x,y,z,width,dx,low,dz] of [
   [-1.56,crest,-6.33,.23,-.14,ledge,1.42],[-.93,crest,-6.22,.84,.29,ledge,1.35],
   [-.28,crest,-6.22,.17,.24,ledge,1.48],[.57,crest,-6.27,.58,.94,basin,3.13],
   [.98,crest,-6.45,.13,1.29,basin,3.26],
   [-2.11,ledge,-4.54,.24,-.32,basin,1.81],[-1.65,ledge,-4.32,.69,-.25,basin,1.84],
   [-.68,ledge,-4.29,.58,-.03,basin,1.7],[-.08,ledge,-4.35,.21,.17,basin,1.59]
 ]){
   let drop=y-low+.08,flight=sqrt(2*drop/9.81),seed0=rnd(0,5);
   for(let i=0;i<3;i++){
     const tint=seed0+i*.35,power=i===0?1:i===1?.73:.43;
     const shift=i===0?0:rnd(-.15,.16)*width;
     const reach=dz*(i===0?1:i===1?.94:1.07);
     const radius=width*(i===0?1.12:i===1?.93:.55);
     falls.patch(5,14,(u,v)=>{
       const q=(u-.5)*radius,breaks=.053*cos(9*q+tint)+.03*sin(28*q+tint*.72);
       const X=x+shift+dx*v+q*(1+.27*v*v)+.039*v*sin(11*q+tint+v*6.7);
       const Z=z+breaks+v*reach+.043*v*cos(7*v+13*q+tint);
       return [X,y+.006-drop*v*v,Z,u,v,flight,tint,power,q]
     });
   }
   for(let j=0;j<width*139;j++){
     const side=width*rnd(-.57,.57);
     particle(x+side,y,z+rnd(-.056,.114),0,rnd(.006,.033),flight*rnd(.95,1.04),dx+rnd(-.12,.13),drop,dz*rnd(.86,1.11));
     particle(x+dx+side,low+.008,z+dz+rnd(-.22,.22),1,rnd(.009,.056),rnd(.22,.91),rnd(-.61,.61),rnd(.035,.48),rnd(-.24,.73));
   }
   for(let j=0;j<width*6;j++)
     particle(x+dx+rnd(-.42,.42)*width,low+.1,z+dz,2,rnd(.56,1.44),rnd(1.1,2.13),rnd(-.46,.51),rnd(.36,.96),rnd(.16,.58));
 }
 falls.finish(`
    float v=st.y,k=(v-tm/jet.x)*8.+jet.y;
    pos.z+=v*(.052*sin(k+jet.w*15.)+.03*cos(k*1.65+jet.w*22.));
    pos.x+=v*v*.054*sin(k+jet.w*9.);
 `,`
    float v=st.y,t=v-tm/jet.x,q=jet.w+jet.y;
    vec2 p=vec2(q*.53,t*.73);
    vec3 base=texture2D(grain,p*vec2(.83,.46)).rgb;
    vec2 twist=(base.rg-.49)*(.018+v*.073);
    vec3 streak=texture2D(grain,p*vec2(1.34,.142)+.41*twist).rgb;
    vec3 fine=texture2D(grain,p*vec2(3.1,1.63)+twist).rgb;
    vec3 foam=texture2D(ripples,p*vec2(.9,.46)+twist).rgb;
    float filaments=texture2D(grain,vec2(q*.79,jet.y+.019*tm)).g;
    float edge=min(st.x,1.-st.x)+.14*(streak.r-.48)+(.11+.22*v)*(fine.b-.51)+.11*(filaments-.5);
    float air=smoothstep(.364,.77,.36*base.g+.32*streak.b+.22*foam.r+.17*fine.g+.12*v);
    float gaps=smoothstep(.49,.8,.65*filaments+.2*streak.g+.22*base.b);
    float alpha=smoothstep(.002,.17,edge)*(.37+.53*air)*jet.z*(1.-.69*gaps);
    if(alpha<.027)discard;
    vec3 col=mix(vec3(.075,.227,.221),vec3(.87,.97,1.),.2+.8*air);
    col*=.57+.34*streak.g+.24*foam.r+.31*fine.b;
 `,true);
 const spray=new T.BufferGeometry();
 for(const [n,a,k] of [['position',points,3],['meta',meta,4],['motion8',motion,4]])spray.setAttribute(n,new T.Float32BufferAttribute(a,k));
 spray.computeBoundingSphere();spray.boundingSphere.radius+=5.6;
 const mist=new T.Points(spray,cascades.haze.material);mist.name='浅雾与飞沫';mist.renderOrder=4;near.add(mist);
 out.visible=false;f.root.add(out);
 detailCallbacks.push((camera,q)=>{
   const d=center.distanceToSquared(camera.position);
   out.visible=d<(q===2?14400:8100);
   if(!out.visible)return;
   blocks.visible=d<5184;blocks.geometry=d<(q===2?841:441)?boulders.geo.stone3L:coarse;
   wet.visible=d<(q===2?1296:625);near.visible=d<(q===2?1156:529);
   mist.visible=d<(q===0?196:784);
 });
}
// 松籁亭 · local origin on the deck. +Z is the main path, both flanks stay open.
function pavilion(f){
 const {box,rod,ball,wall,glow,label,at}=f;
 const cedar=0x88462d,heart=0x5e3024,sap=0xb87040,ink=0x302523,
       jade=0x226059,verdigris=0x427b70,brass=0xdeaa59,granite=0x867d6d;
 const post=2.48,half=3.54,anchor=at(0,2.6,0);
 // A swept hip with curved corners. Both faces of the eave, the fascia and
 // the end tiles use exactly the same profile, including the four hips.
 const shell=R8.group('松籁亭 · 青瓦攒尖',f.root),m=R8.model(shell);
 const distant=R8.group('松籁亭 · 远檐',f.root),coarse=R8.model(distant,false);
 const cap=[0x30484c,0x344f50,0x364e52,0x3e5656,0x33494b];
 const rise=(s,u)=>3.39+2.04*max(0,1-s)**1.72+.33*s**3*u**4;
 for(let k=0;k<4;k++){
   const X=[1,0,-1,0][k],Z=[0,1,0,-1][k],ang=k*PI/2;
   const p=(u,s,dh=0)=>[half*s*(u*X+Z),rise(s,u)+dh,half*s*(X-u*Z)];
   const beam=(u,y,d,w,h,b,c)=>box(X*u+Z*d,y,X*d-Z*u,w,h,b,c,ang);
   const stalk=(a,b,r,c,n=6)=>rod(...a,...b,r,c,n);
   for(let i=0;i<6;i++){
     const a=i/3-1,b=a+1/3;
     for(let j=0;j<4;j++){
       const s=.025+.975*j/4,t=.025+.975*(j+1)/4;
       coarse.face(p(a,s,.033),p(a,t,.033),p(b,t,.033),p(b,s,.033),cap[(i+j)%5]);
       coarse.face(p(a,s,-.15),p(b,s,-.15),p(b,t,-.15),p(a,t,-.15),cedar)
     }
     coarse.face(p(a,1,.033),p(a,1,-.15),p(b,1,-.15),p(b,1,.033),heart)
   }
   const cols=22,rows=10;
   for(let j=0;j<rows;j++){
     const s=.025+.975*j/rows,t=.025+.975*(j+1)/rows;
     for(let i=0;i<cols;i++){
       const a=2*i/cols-1,b=2*(i+1)/cols-1,c=(a+b)/2;
       const tint=cap[(i*3+j+(i*j)%7+k)%cap.length];
       // Folded pan tiles, slightly lapped at the foot of each course.
       const h=.052*s**.63,g=.052*t**.63;
       const A=p(a,s,h),B=p(b,s,h),C=p(c,s),D=p(a,t,g+.016),E=p(b,t,g+.016),F=p(c,t,.016);
       m.face(A,D,F,C,tint);
       m.face(C,F,E,B,tint);
       m.face(D,p(a,t,g),p(c,t),F,0x273a3d);
       m.face(F,p(c,t),p(b,t,g),E,0x26393a);
       if(j===rows-1){
         m.face(p(a,t,g),p(a,t,-.09),p(c,t,-.09),p(c,t),0x354340);
         m.face(p(c,t),p(c,t,-.09),p(b,t,-.09),p(b,t,g),0x354340);
         m.face(p(a,t,-.09),p(a,t,-.16),p(b,t,-.16),p(b,t,-.09),sap);
         stalk(p(a,.966,-.012),p(a,1.013,-.009),.071,0x425e5d,8);
         stalk(p(a,1.012,-.009),p(a,1.017,-.009),.034,0xc88e4b,8)
       }
     }
     for(let i=0;i<10;i++){
       const a=i*.2-1,b=a+.2;
       m.face(p(a,s,-.15),p(b,s,-.15),p(b,t,-.15),p(a,t,-.15),i%3===1?0x8d4b2f:0x995438);
       if(j>=6)stalk(p(a,s,-.159),p(a,t,-.159),.045,heart)
     }
     stalk(p(1,s,.074),p(1,t,.074),.107,0x243e41,8);
     stalk(p(1,s,.164),p(1,t,.164),.027,0xc49054)
   }
   // Bronze upturned tips, copper drip edges and crossing bracket beams.
   const tip=p(1,1.033,.265);
   stalk(p(1,.952,.075),tip,.068,0x80613a,8);
   ball(...tip,.073,.093,.073,brass);
   beam(0,2.794,post,5.63,.235,.208,heart);
   beam(0,2.807,post,5.53,.111,.23,jade);
   beam(0,2.792,post,5.58,.029,.244,brass);
   beam(0,3.049,post+.212,6.014,.183,.192,cedar);
   beam(0,3.17,post+.384,6.17,.111,.175,heart);
   for(let i=-4;i<=4;i++){
     beam(i*.47,2.955,post+.082,.105,.164,.564,i%2?cedar:sap);
     beam(i*.47,2.955,post+.365,.078,.133,.023,jade)
   }
   for(let dir of [-1,1]){
     const u=dir*post;
     stalk([u*X+post*Z,2.214,post*X-u*Z],[(u-dir*.577)*X+post*Z,2.693,post*X-(u-dir*.577)*Z],.067,cedar,8);
     beam(u-dir*.184,2.625,post,.611,.099,.18,sap);
     beam(u-dir*.11,2.52,post,.418,.115,.206,jade)
   }
   wall(post*Z,post*X,5.625,.222,ang,2.67,3.19)
 }
 m.end();coarse.end();
 R8.visibility(shell,anchor.x,anchor.y,anchor.z,69);
 R8.visibility(distant,anchor.x,anchor.y,anchor.z,600,69);
 // Roof underside and stepped landing envelope for gliders. It leaves the
 // central headroom open up to the ridge and the seat bays free of solids.
 for(let j=0;j<12;j++){
   const outer=1-j/12,inner=outer-1/12;
   const d=half*(outer+inner),w=half/12;
   const low=rise(outer,0)-.17,high=rise(inner,0)+.062;
   for(let side of [-1,1]){
     wall(0,side*d*.5,2*half*outer,w,0,low,high);
     if(j<11)wall(side*d*.5,0,w,2*half*inner,0,low,high)
   }
 }
 rod(0,5.112,0,0,5.493,0,.188,heart,12);
 rod(0,5.345,0,0,5.495,0,.36,0x243c3c,12,.23);
 rod(0,5.486,0,0,5.53,0,.253,brass,12);
 ball(0,5.643,0,.144,.151,.144,0xac763d);
 rod(0,5.744,0,0,5.966,0,.085,brass,10,.007);
 wall(0,0,.434,.434,0,5.286,5.94);
 for(let x of [-post,post])for(let z of [-post,post]){
   rod(x,0,z,x,.106,z,.34,granite,8,.32);
   rod(x,.105,z,x,.238,z,.286,0xaca38c,8,.239);
   rod(x,.233,z,x,.304,z,.251,granite,8,.235);
   rod(x,.303,z,x,2.816,z,.17,cedar,12,.148);
   for(let y of [.344,2.166,2.471]){
     rod(x,y-.04,z,x,y+.048,z,.182,ink,12);
     rod(x,y-.016,z,x,y+.011,z,.185,brass,12)
   }
   box(x,2.59,z,.408,.158,.408,heart);
   box(x,2.687,z,.51,.056,.51,brass);
   box(x,2.91,z,.432,.313,.432,jade);
   box(x,3.092,z,.608,.11,.608,sap);
   box(x,3.286,z,.472,.334,.472,heart);
   box(x,3.44,z,.563,.073,.563,jade);
   box(x,3.544,z,.36,.221,.36,cedar);
   rod(x,3.386,z,x*1.322,3.481,z*1.322,.086,cedar,8);
   wall(x,z,.59,.59,0,0,.288);
   wall(x,z,.336,.336,0,.26,3.476)
 }
 box(0,2.706,2.625,1.706,.523,.132,ink);
 box(0,2.706,2.697,1.65,.475,.025,brass);
 label(0,2.706,2.715,1.607,.439,'松 籁 亭',0x143e3c,0xffdc8b,0);
 wall(0,2.63,1.71,.163,0,2.444,2.97);
 // Four silk lamps under the side beams. Thin wood ribs silhouette the paper.
 for(let x of [-post,post])for(let z of [-1.494,1.494]){
   rod(x,2.673,z,x,2.539,z,.014,ink);
   glow(x,2.322,z,.292,.39,.292,0xffc477,0);
   for(let y of [2.106,2.545]){
     box(x,y,z,.365,.059,.365,heart);
     box(x,y+.002,z,.375,.018,.375,brass)
   }
   for(let i of [-1,1])for(let j of [-1,1])box(x+i*.15,2.324,z+j*.15,.024,.436,.024,cedar);
   box(x,2.282,z,.311,.016,.311,0x9f6232);
   wall(x,z,.366,.366,0,2.066,2.578)
 }
 // A continuous cedar bench, two camera positions. A low lattice back keeps
 // the view towards the trees, with solid cross braces at every support.
 for(let x of [-2.084,-1.05,0,1.05,2.084]){
   box(x,.216,-2.204,.119,.428,.487,heart);
   box(x,.579,-2.439,.108,.88,.108,cedar);
   box(x,.376,-2.189,.165,.082,.608,sap)
 }
 for(let j=0;j<4;j++)box(0,.448,-1.975-j*.145,4.492,.066,.135,j%2?sap:0xb16a3f);
 for(let j=0;j<16;j++){
   const x=-2.088+j*.261;
   rod(x,.564,-2.43,x+.261,.939,-2.43,.021,jade,6);
   rod(x+.261,.564,-2.455,x,.939,-2.455,.021,verdigris,6)
 }
 box(0,.55,-2.448,4.653,.073,.09,heart);
 box(0,.976,-2.445,4.67,.086,.154,cedar);
 box(0,1.03,-2.438,4.727,.025,.172,sap);
 wall(0,-2.201,4.492,.602,0,0,.48);
 wall(0,-2.439,4.658,.157,0,.437,1.044);
 for(let side of [-1,1]){
   const foot=at(side*1.028,0,-1.554),eye=at(side*1.028,1.238,-2.132);
   const seat=game.action(foot.x,foot.y,foot.z,1.222,'松籁亭 · 坐听风声',()=>{
     const s={kind:'pineSeat10',title:'松籁亭',pad:false,
       buttons:[['KeyF','留影',()=>Trips.snapshot('松籁亭 · 林间小憩')],['KeyQ','起身',()=>Trips.leave(),'main']],
       tick(){Trips.status('檐下小憩','拖动环顾四周，按 F 留影。')},
       lens(){Trips.camera(eye.x,eye.y,eye.z,PI-f.yaw+s.pan,clamp(.034+s.tilt,-1,1),68)}
     };
     Trips.begin(s)
   });
   seat.when=()=>abs(P.y-foot.y)<.36&&(P.x-foot.x)*sin(f.yaw)+(P.z-foot.z)*cos(f.yaw)>-.49
 }
 // Cast bell, separate clapper and pennant. Only a local impulse is stored.
 const bell=R8.group('松籁亭 · 风铎',f.root,1.65,2.675,post);
 R8.visibility(bell,anchor.x,anchor.y,anchor.z,48);
 const shellBell=R8.model(bell,false),metal=R8.brushed;
 shellBell.disc(0,-.065,0,.013,.145,heart,metal,8);
 shellBell.hoop(0,-.145,0,.034,.01,brass,metal,'z',12);
 const bellGeo=new T.LatheGeometry([[.009,-.172],[.082,-.195],[.112,-.246],[.12,-.336],[.151,-.392],[.142,-.403],[.099,-.343],[.091,-.254],[.064,-.223],[.002,-.202]].map(([x,y])=>new T.Vector2(x,y)),20);
 shellBell.primitive(bellGeo,0,0,0,1,1,1,0x477666,metal);
 bellGeo.dispose();
 shellBell.hoop(0,-.39,0,.146,.012,brass,metal,'y',20);
 shellBell.hoop(0,-.273,0,.116,.007,brass,metal,'y',20);
 for(let i=0;i<8;i++)shellBell.bulb(.116*sin(i*PI/4),-.318,.116*cos(i*PI/4),.013,.02,.013,brass,metal);
 shellBell.end();
 const tongue=R8.group('铎舌与风签',bell,0,-.204,0),t=R8.model(tongue,false);
 t.disc(0,-.171,0,.007,.344,0xb53f26,metal,7);
 t.bulb(0,-.159,0,.049,.043,.049,brass,metal);
 t.panel(0,-.435,0,.091,.219,.009,0xb94229,metal);
 t.panel(0,-.428,0,.042,.042,.014,brass,metal,0,[0,0,PI/4]);
 t.panel(0,-.519,0,.091,.011,.013,brass,metal);
 t.end();
 const hand=at(1.65,0,post);
 let strike=-100,settled=false;
 const ring=game.action(hand.x,hand.y,hand.z,1.874,'松籁亭 · 轻摇铜铃',()=>{
   if(state.time-strike<.55)return;
   strike=state.time;
   // Inharmonic partials of the same bronze bell, two softer rebounds.
   for(let [delay,amp] of [[0,.063],[.37,.036],[.745,.016]]){
     tone(997,1.47,amp,delay);
     tone(2527,.59,.41*amp,delay);
     tone(3646,.31,.18*amp,delay)
   }
 });
 ring.when=()=>abs(P.y-hand.y)<.47;
 game.tick(now=>{
   if(!bell.visible||!f.root.visible||cam.position.distanceToSquared(anchor)>48*48){
     if(!settled){bell.rotation.set(0,0,0);tongue.rotation.set(0,0,0);settled=true}
     return
   }
   settled=false;
   const dt=now-strike,a=Math.exp(-1.07*dt),q=sin(8.38*dt);
   bell.rotation.z=.026*sin(2.44*now)+.46*a*q;
   bell.rotation.x=.014*cos(1.78*now)+.134*a*sin(6.1*dt);
   tongue.rotation.z=-.097*sin(2.75*now)+.414*a*cos(8.38*dt);
   tongue.rotation.y=.46*sin(2.12*now)+.66*a*sin(9.013*dt)
 })
}
 // A radial landing is planked in individual chords. Each route gets an
 // opening cut from its actual tangent, including the skew junctions.
 const names={fork:'云桥埠',spring:'松溪口',pine:'松籁亭',pass:'花径口',saddle:'西脊口',fern:'海风坂',cape:'青屿岬',spa:'汤岚台',bay:'岚湾里',rim:'主峰山脊'};
 const labels={fork:120,spring:98,pass:-81,fern:-60,saddle:130,cape:122,spa:-144};
 function terrace(id){
   const [x,z,y,w]=junctions[id],r=w+.45;
   const g=tag(names[id],x,y,z,163),m=model(g),n=model(tag('铆钉、榫卯与灯柱',x,y,z,86,g));
   const h=y+.018;
   const portals=[],pt=(a,t=r,k=h)=>[x+t*cos(a),k,z+t*sin(a)];
   const approach=[];
   for(const route of walks){
     if(route.from!==id&&route.to!==id)continue;
     const back=route.to===id,q=route.at(back?route.length-w:w),t=Math.atan2(q.z-z,q.x-x);
     const half=route.samples[back?route.n:0].w;
     portals.push([t,Math.asin((half+.135)/r)]);
     approach.push([t,names[back?route.from:route.to],route])
   }
   const k=Math.ceil(r*7.86),width=2*r/k;
   for(let j=0;j<k;j++){
     const u=-r+j*width,v=u+width;
     let a=sqrt(max(.001,r*r-u*u)),b=sqrt(max(.001,r*r-v*v));
     const l=z+u+.004,o=z+v-.004;

     m.face([x-a,h+.006,l],[x-b,h+.006,o],[x+b,h+.006,o],[x+a,h+.006,l],color(j%4?0xb48050:0xc28c5b,.87+hash(k,j)*.15),timber);
     const radius=sqrt(max(.001,r*r-((u+v)/2)**2));
     R8.floor(x,(l+o)/2,2*radius,width+.018,h,.256);
     for(let side of [-1,1])if(j%2&&radius>.62){
       n.disc(x+side*(radius-.245),h+.012,(l+o)/2,.021,.009,dark,truss,6)
     }
   }
   const count=24,step=TAU/count,gate=t=>portals.some(([a,o])=>abs(shortAngle(t-a))<o+.079);
   m.disc(x,h-.145,z,r,.273,0x61442e,timber,count);
   for(let i=0;i<count;i++){
     const a=step*i,b=a+step,t=a+.5*step;
     m.pole(pt(a,r,h-.157),pt(b,r,h-.157),.088,dark,truss,5);
     if(i%4===0){
       const [u,,v]=pt(a,r-.45),low=min(h-.52,ground(u,v)-.32);
       m.disc(u,(low+h-.23)/2,v,.156,h-.23-low,0x614837,timber,8);
       blockAt(u,v,.3,.3,low,h-.25,0,'forestPier');
       m.disc(u,low+.16,v,.25,.55,0x837966,stone,8)
     }
     if(!gate(t))railing(m,n,pt(a,r-.098),pt(b,r-.098),gate(t-step),i%9===2)
   }
   m.end();n.end();
   Massif.protect(x,z,r,id==='pine'?h+6.34:h+2.7);
   if(labels[id]!=null){
      const t=labels[id]*rad,[u,,v]=pt(t,r-.568);
      sign(u,h+.013,v,-PI/2-t,id,approach)
   }
   if(id!=='pine'){
     const a=({fork:-21,spring:-126,pass:-135,fern:80,saddle:-80,cape:-70,spa:13})[id]*rad;
     const [u,,v]=pt(a,r-.68);
     seatStone(u,h+.01,v,-PI/2-a,names[id])
   }
   circles.push({x,y:h,z,r,id})
 }
 function seatStone(x,y,z,a,title){
   const g=tag('石坐墩 · '+title,x,y,z,87),m=model(g);
   const n=9;
   for(let [d,h,r,c] of [[.036,.072,.406,0x675e53],[.101,.065,.35,0x92846c],[.214,.203,.313,0x897c65],[.315,.058,.348,0x564e40],[.398,.113,.428,0xb8ab90],[.463,.021,.395,0xd0be9e]]){
     m.disc(x,y+d,z,r,h,c,stone,n)
   }
   for(let i=0;i<9;i++){
     let k=i*TAU/9;
     m.pole([x+.31*cos(k),y+.116,z+.31*sin(k)],[x+.31*cos(k),y+.311,z+.31*sin(k)],.022,0xa59478,stone,5)
   }
   blockAt(x,z,.752,.752,y-.055,y+.483,a,'forestSeat');m.end();
   pockets.push([x,y,z,title]);
   const act=game.action(x,y,z,1.726,'坐在石墩上 · '+title,()=>{
     const s={kind:'forestSeat10',title:title+' · 石墩小憩',buttons:[
       ['KeyE','起身',()=>Trips.leave(),'main'],['KeyC','留影',()=>Trips.snapshot(title+' · 山间片刻')]],
       tick(){Trips.status('石墩小憩','拖动环顾山林')},
       lens(){Trips.camera(x,y+1.319,z,PI-a+s.pan,clamp(s.tilt-.093,-1.2,1.2),64)}
     };
     Trips.begin(s)
   });
   act.when=()=>abs(P.y-y)<.51&&!state.travel
 }
 function sign(x,y,z,a,id,approach){
   const f=studio('木路标 · '+names[id],x,y,z,a,81);
   const {box,rod,m}=f;
   const tall=2.31;
   box(0,tall/2,0,.113,tall,.126,oak);
   rod(0,.014,0,0,.211,0,.169,dark,8,.137);
   box(0,tall+.032,0,.23,.054,.24,brass);
   f.glow(0,tall-.068,0,.127,.13,.143,paper);
   f.wall(0,0,.247,.244,0,-.046,tall);
   const head=names[id];
   const boards=[head,...approach.map(([t,title,r])=>{
      const dir=cos(t+a);
      let dest=r.id==='spring'?'碎玉溪':r.id==='shady'?'南麓花径':title;
      return (abs(dir)<.32?sin(t+a)<0?'↑ ':'↓ ':dir>0?'→ ':'← ')+dest
   })];
   for(let i=0;i<boards.length;i++){
     const h=1.987-i*.315,W=i?1.214:1.313;
     box(0,h,.083,W,.296,.076,i?0x775236:brass);
     f.label(0,h,.127,W-.052,.259,boards[i],i?0x563c27:ink,i?0xf8efd9:paper);
   }
   f.wall(0,.083,1.284,.076,0,2.133-.315*boards.length,2.131);
   f.end();
   const p=game.action(x,y,z,1.994,'查看路标 · '+head,()=>guide(id));
   p.when=()=>abs(y-P.y)<.75;posts.push([x,y,z,id])
 }
 function guide(id){
   const paths=walks.filter(r=>r.from===id||r.to===id);
   Trips.pick(names[id]+' · 西麓步道','选一条路，沿罗盘上的标记走。',paths.map(r=>{
     const next=r.from===id?r.to:r.from;
     const [x,z,y]=junctions[next];
     return [r.title+'　→　'+names[next],Math.round(r.length)+' 米　·　'+(y>=junctions[id][2]?'上行':'下行')+Math.round(abs(y-junctions[id][2]))+' 米',()=>{
       customSpot={x,z,level:y,id:'pin',name:names[next],desc:r.title,r:3};
       state.nav='pin';miniTime=-1000;toast('沿「'+r.title+'」前往'+names[next],2.6)
     }]
   }))
 }
 for(let id in junctions)if(junctions[id][3])terrace(id);
 const pineY=junctions.pine[2]+.024,capeY=junctions.cape[2]+.024,spaY=junctions.spa[2]+.024;
 const pine=studio('松籁亭 · 檐下听风',-600,pineY,-193,0,196);
 pavilion(pine);pine.end();
 const falls=studio('碎玉溪 · 双泉',-511,springLevel,-211,0,151);
 cascade(falls);falls.end();Massif.protect(-511,-215,7.17,springLevel+6.81);
 // Walk-up portals at the stone quay and the original mountain traverse.
 function portal(r,d,side,title,sub){
    const anchor=r.at(d,side),yaw=-r.heading(d)+(d<10?0:PI);
    const f=studio(title,anchor.x,anchor.y,anchor.z,yaw,112);
    f.box(0,1.149,0,.161,2.537,.163,oak);
    f.box(0,2.438,0,1.628,.512,.136,brass);
    f.box(0,2.734,0,1.802,.096,.361,ink);
    f.glow(0,2.165,0,1.52,.031,.139,paper);
    f.wall(0,0,.17,.17,0,-.22,2.235);
    f.wall(0,0,1.645,.134,0,2.165,2.783);
    R8.plaque(f.root,0,2.438,.073,title,sub,1.577,0);
    f.box(0,2.438,-.096,1.628,.512,.11,brass);
    const bridge=d<10;
    R8.plaque(f.root,0,2.438,-.155,bridge?'岚湾里':'山脊步道',bridge?'岩汀陶舍  ·  山海书局':'听涛悬廊   ·   云瀑主峰',1.577,PI);
    f.rod(0,-.084,0,0,.21,0,.162,dark,8,.129);
    for(const side of [-1,1]){
      f.rod(0,1.835,0,.513*side,2.181,0,.048,oak,6);
      f.box(.573*side,2.738,.012,.049,.138,.399,brass)
    }
    f.end()
 }
 portal(walks[0],2.62,1.437,'西麓步道','碎玉溪   ·   松籁亭   ·   青屿岬');
 // The long traverse has four rest bays on its downhill side.
 const long=walks.at(-1);
 portal(long,long.length-5.57,-1.247,'西麓步道','经海风坂   至岚湾里');
 for(const d of partial9.woodlandWalk10.rests){
    const p=long.at(d,-1.397);
    seatStone(p.x,p.y+.015,p.z,PI/2-long.heading(d),'西脊古道')
 }
 const points=['forest10Stream','forest10Pine','forest10Cape','forest10Bath'];
 Trips.point(points[0],'碎玉溪',-511,springLevel,-208.77,0,.126,'沿泊云桥入林，在森林步道的栈桥上看溪水从两层苔岩跌进月潭。',6);
 Trips.point(points[1],'松籁亭',-600,pineY,-190.22,0,.027,'走西麓步道到松籁亭，檐下摇铃，长凳上歇脚。',5);
 Trips.point(points[2],'青屿岬',-917.31,capeY,-100,-1.646,-.071,'用铜望远镜跟随海鸟，拍一张西海岸的照片。',5);
 Trips.point(points[3],'汤岚台',-436,spaY,-328,1.562,-.35,'从温泉旅馆后山远眺索道与海湾。',6);
 // Fern drifts hug the shore of each step and use the island's existing
 // wind-shaded geometry and instance batches.
 for(const [j,r] of walks.entries()){
   if(!j)continue;
   for(let i=18;i<r.n-13;i+=7+Math.floor(hash(i,j)*9)){
     const p=r.samples[i],side=hash(j+2,i+3)>.5?1:-1;
     if(idleBank(p))continue;
     for(let a=0;a<(i%3===0?3:1);a++){
       const [x,,z]=edge(r.samples[i+a*2],side*(p.w+.411+hash(i,j+a)*.802)),y=ground(x,z);
       if(y<p.y-1.36||y>p.y+2.18)continue;
       nursery.fern(x,y-.097,z,.764+.66*hash(j+38,i+a),i+j*3+a,(a+i)&3)
     }
   }
 }
 function idleBank(p){return (p.x< -899&&p.z> -120)||abs(p.x+511)<11&&abs(p.z+211)<7}
 nursery.finish();
 // The same whorl produces arching lance leaves, flower bells and spent
 // seed heads. A few colour variants are reused in the cool damp hollows.
 function glade(){
   const beds=landscapeGroup('西麓 · 石缝杜鹃');
   const leaf=R8.phong('西麓 · 杜鹃与麦冬',0xffffff,18,0x1b2816,{vertexColors:true});
   leaf.customProgramCacheKey=()=>'forest10-breeze';
   leaf.onBeforeCompile=shader=>{
      shader.uniforms.forestTime=waveTime;
      shader.vertexShader='uniform float forestTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 origin=instanceMatrix[3].xyz;
        transformed.x+=.037*position.y*position.y*sin(forestTime*1.64+origin.z*.72+origin.x*.35+position.x*2.1);
      `)
   };
   function bush(kind){
      const xyz=[],rgb=[],idx=[];
      function petal(p,a,len,rise,arch,width,c,tilt=0){
        const u=cos(a),v=sin(a),o=xyz.length/3;
        for(let j=0;j<=3;j++){
          const t=j/3,h=rise*t+arch*sin(PI*t),w=width*(j===0?.04:j===3?.072:1);
          for(let k of [-1,1]){
            xyz.push(p[0]+len*t*u-w*k*v,p[1]+h+w*k*tilt,p[2]+len*t*v+w*k*u);
            const f=.49+.54*t+.093*k;rgb.push(c.r*f,c.g*f,c.b*f)
          }
          if(j){let i=o+j*2;idx.push(i-2,i-1,i,i,i-1,i+1)}
        }
      }
      for(let i=0;i<(kind?13:26);i++){
         const a=i*2.396+.18*hash(i,kind),r=.091+.377*hash(i,48),h=.35+.47*hash(i,20);
         const c=color(i%3===0?0x99ad3f:i%3===1?0x749f3b:0x538039,.73+.32*hash(i,83));
         if(kind===0){petal([0,0,0],a,r+.15,h-.165,.152,.027,c,.38);continue}
         const pos=[r*cos(a),h,r*sin(a)];
         petal([0,0,0],a,r,h,0,.017,c,.6);
         for(let j=0;j<7;j++){
           const f=.67+.053*j;
           petal(pos.map(q=>q*f),a+j*2.396,.13+.131*hash(j,i),.02+.079*hash(i,j),.056,.059,c,j%2?.66:-.65)
         }
         if(i%3===1)continue;
         for(let j=0;j<5;j++){
            const d=a+j*TAU/5;
            const cream=[0xf2c989,0xfaf5d9],pink=[0xc43453,0xf18b92];
            petal(pos,d,.098,.062+.016*sin(j),.017,.058,color((kind===2?cream:pink)[+(j%3!==0)],1.37),.349)
         }
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      geo.setIndex(idx);geo.computeVertexNormals();return geo
   }
   const types=[bush(0),bush(1),bush(2)];
   const rock=horizonLOD9.stone(boulders.geo.stone3L);
   let counter=0;
   function stamp(x,z,k,size,a){
      const y=ground(x,z);
      if(y<2)return;
      const tr=new T.Matrix4().makeRotationY(a).scale(new V(size,.85*size,size)).setPosition(x,y-.044,z);
      if(k===3){
        tr.elements[13]=y-size*.305;
        beds.add(rock,outcrops.materials.stone,tr,0xb9b696,0,55)
      }else beds.add(types[k],leaf,tr,color(0xffffff,.75+hash(counter++,4)*.37),0,k?47:30,false)
   }
   for(const [j,r] of walks.entries()){
     if(!j)continue;
     for(let i=16;i<r.n-17;i+=9+(hash(i,j+51)*10|0)){
       const a=hash(i,j)*TAU,p=r.samples[i],side=hash(i,j+76)>.5?-1:1;
       if(idleBank(p))continue;
       const [x,,z]=edge(p,side*(p.w+.793+hash(i,45))),y=ground(x,z);
       if(y<p.y-1.9||y>p.y+1.65)continue;
       const k=j===6||j===4||j===7?(i%4?1:2):(i%5===1?2:0);
       stamp(x,z,k,.722+.54*hash(i,j+4),a);
       const q=r.samples[i+3],[u,,v]=edge(q,side*(q.w+.77));
       stamp(u,v,i%3?0:3,.29+.572*hash(j,i),a+.33);
       if(i%3)continue;
       const [X,,Z]=edge(p,side*(p.w+2.6));stamp(X,Z,3,.57+.371*hash(i,j),a)
     }
   }
   for(const id of ['pine','fork','pass','spring']){
      const [x,z,y,r]=junctions[id];
      for(let i=0;i<52;i++){
         const a=i*2.381,rho=r+.991+hash(i,512)*2.3,u=x+rho*cos(a),v=z+rho*sin(a);
         if(walks.some(w=>(w.from===id||w.to===id)&&w.at(w.from===id?rho:w.length-rho).distanceToSquared(new V(u,y,v))<5.1))continue;
         stamp(u,v,i%6<2?3:i%3,1.04+hash(i,86)*.49,a)
      }
   }
   beds.finish()
 }
 glade();
 // A small colony of black-tipped terns uses the lift above the windward
 // edge. The telescope follows the same birds that can be seen from the path.
 function ternPoint(i,t){
   const u=t*.143+i*.387;
   return new V(-976-23*cos(u)-i*1.36,capeY-5.96+2.33*sin(t*.426+i)+1.562*i,-106+37*sin(u)+i*3.2)
 }
 const count=6,positions=new Float32Array(count*28*9),tints=new Float32Array(positions.length);
 const g=new T.BufferGeometry(),pos=new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage);
 g.setAttribute('position',pos);g.setAttribute('color',new T.BufferAttribute(tints,3));
 const flight=new T.Mesh(g,R8.plain);flight.name='青屿岬 · 燕鸥乘风';flight.frustumCulled=false;flight.castShadow=false;
 root.add(flight);flight.visible=false;
 function birdFrame(t){
   let n=0;
   function face(a,b,c,shade){
     for(const p of [a,b,c]){
       positions[n]=p.x;positions[n+1]=p.y;positions[n+2]=p.z;
       tints[n++]=shade.r;tints[n++]=shade.g;tints[n++]=shade.b
     }
   }
   const grey=color(0xadbcc4),white=color(0xfffdf0),coal=color(0x282f36),red=color(0xe37242);
   for(let i=0;i<count;i++){
     const p=ternPoint(i,t),u=t*.143+i*.387;
     const a=Math.atan2(37*cos(u),23*sin(u)),s=sin(a),c=cos(a);
     const beat=(.26+.14*sin(t*2+i))*sin(t*7.9+i*2),bank=.284*sin(u+.26);
     const point=(x,y,z)=>new V(p.x+c*x-s*z,p.y+y+z*bank,p.z+s*x+c*z);
     let head=point(.224,.038,0),crown=point(.181,.098,0),beak=point(.37,.025,0);
     let back=point(-.022,.102,0),belly=point(.008,-.091,0),tail=point(-.293,.008,0);
     for(let k of [-1,1]){
       let cheek=point(.185,.028,k*.056),neck=point(.102,.014,k*.076),rib=point(-.1,.013,k*.091);
       let elbow=point(.088,.119+beat*.52,k*.445),wrist=point(-.118,.073+beat*.59,k*.505);
       let lead=point(-.02,.126+beat*.85,k*.681),tip=point(-.19,.116+beat,k*.858),aft=point(-.373,.024,k*.174);
       face(beak,cheek,head,red);face(crown,head,cheek,coal);face(crown,cheek,neck,coal);
       face(cheek,neck,belly,white);face(crown,back,neck,grey);face(back,rib,neck,white);
       face(belly,neck,rib,white);face(tail,rib,back,grey);face(tail,belly,rib,white);
       face(aft,tail,rib,white);face(neck,rib,elbow,white);face(elbow,rib,wrist,grey);
       face(elbow,wrist,lead,white);face(wrist,lead,tip,coal)
     }
   }
   g.setDrawRange(0,n/3);pos.needsUpdate=true;g.computeVertexNormals()
 }
 birdFrame(0);
 game.tick(t=>{
   const q=cam.position;
   flight.visible=abs(q.x+960)<143&&abs(q.z+100)<145&&abs(q.y-110)<108;
   if(flight.visible)birdFrame(t)
 });
 const scope=studio('青屿岬 · 黄铜观鸟镜',-919.15,capeY,-100,PI/2,108);
 function telescope(f){
   const {m,box,rod,wall}=f;
   const bronze=0xb07738;
   for(let [y,a,r,c] of [[.045,.09,.341,dark],[.115,.067,.261,brass],[.18,.076,.199,dark],[.661,.95,.104,ink],[1.159,.118,.178,bronze],[1.263,.096,.14,dark]]){
      m.disc(0,y,0,r,a,c,alloy,24)
   }
   for(let j=0;j<8;j++)m.disc(.297*cos(j*PI/4),.098,.297*sin(j*PI/4),.018,.028,brass,alloy,6);
   for(let k of [-1,1]){
      rod(0,1.276,0,k*.212,1.49,0,.052,ink);
      rod(k*.212,1.49,0,k*.212,1.624,0,.057,ink);
      m.pole([k*.086,1.624,0],[k*.258,1.624,0],.074,brass,alloy,16);
      m.pole([k*.252,1.624,0],[k*.278,1.624,0],.039,ink,alloy,8);
      m.pole([k*.148,1.624,.14],[k*.24,1.381,.321],.025,bronze,alloy,9);
      m.pole([k*.24,1.381,.321],[k*.24,1.347,.419],.032,ink,alloy,10)
   }
   const optic=d=>[0,1.624+.094*d,d];
   const glass=R8.phong('萤青镜片',0x246872,128,0xcedcef);
   for(let [a,b,r,c] of [[-.571,-.53,.159,bronze],[-.54,-.35,.138,ink],[-.363,-.227,.151,brass],[-.249,.169,.124,ink],[.162,.246,.126,bronze],[.245,.421,.085,brass],[.421,.493,.07,dark]]){
     m.pole(optic(a),optic(b),r,c,alloy,24)
   }
   for(let i=0;i<5;i++)m.pole(optic(-.46+i*.034),optic(-.45+i*.034),.142,brass,alloy,24);
   m.pole(optic(-.574),optic(-.569),.129,0xffffff,glass,30);
   m.pole(optic(.491),optic(.495),.054,0xffffff,glass,22);
   f.label(0,.877,.111,.426,.126,'青屿岬',ink,paper);box(0,.878,.06,.46,.149,.089,bronze);
   wall(0,0,.492,.491,0,0,1.408);wall(0,-.041,.541,1.069,0,1.327,1.827);
   f.end()
 }
 telescope(scope);
 const eye=scope.at(0,1.564,-.704);
 function watch(){
    const s={kind:'forestGlass10',title:'青屿岬 · 观鸟镜',index:2,tracking:true,narrow:false};
    const aim=()=>{
      const p=ternPoint(s.index,state.time).sub(eye);
      s.a=Math.atan2(p.x,-p.z);s.e=Math.atan2(p.y,hypot(p.x,p.z))
    };
    s.enter=()=>{aim();s.tick()};
    s.spin=(x,y)=>{
      if(abs(x)+abs(y)<1e-6)return;
      s.tracking=false;
      s.a=clamp(s.a+x*.276,-2.96,-.35);s.e=clamp(s.e+y*.276,-.91,.73)
    };
    s.tick=()=>{
      if(s.tracking)aim();
      Trips.status((s.narrow?'8×':'3×')+(s.tracking?'　追踪燕鸥 '+(s.index+1):'　自由观察'),'拖动望远镜环顾西海岸')
    };
    s.buttons=[['Space','追踪下一只',()=>{s.tracking=true;s.index=(s.index+1)%count;aim()}],
     ['KeyC',()=>s.narrow?'广角':'放大',()=>{s.narrow=!s.narrow}],
     ['KeyE','留影',()=>Trips.snapshot('青屿岬 · 翼下潮声'),'main'],['KeyQ','离镜',()=>Trips.leave()]];
    s.lens=()=>Trips.camera(eye.x,eye.y,eye.z,s.a,s.e,s.narrow?8:21);
    return Trips.begin(s)
 }
 const scopeAction=game.action(-918.68,capeY,-100,2.17,'青屿岬 · 用望远镜追踪燕鸥',watch);
 scopeAction.when=()=>abs(P.y-capeY)<.48;
 lightBatch();
 frame.copy(previous);
 return {walks,junctions,root,pathStats,points,posts,pockets,circles,trees,clear,springLevel,tie,floorWalk,watch,ternPoint,scopeAction,lights,solidCount:architecture.solids.length-solidsBefore}
})();
