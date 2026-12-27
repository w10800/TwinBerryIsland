// 望星湖. The route, reserve mask, relief atlas, boat depth and beaches
// all use Province.star10's one survey. No simulation while out of view.
const StarIsle10=(()=>{
 'use strict';
 const {group,model,brushed:alloy,plain,luminous:lit,travertine:stone,frameMat:slate,
        ipe:wood,softGlass:glass,hash,smooth:S,lerp:L}=R8;
 const root=group('望星湖 · 星环山径与双屿',scene),{trails,parks}=Province.star10;
 const gold=0xba9560,ink=0x243d49,blue=0x35627a,fog=0xe6e3d5,cedar=0xa97a56,
       amber=0xffd594,ice=0xabecff,coal=0x445056,light=0x7aabac,teal=0x178d8b;
 const sides=[-1,1],waypoints=[],waters=[],treePlots=[];
 const batch=(tag,x,y,z,range,cast=false)=>model(R8.visibility(group(tag,root,x,y,z),x,y,z,range),cast);
 const forms=[
   ['starPier10','星汀公园 · 回澜桥',0,-.083,'沿岸看萤火，登上回澜桥，经苇屿北上月轮星台。'],
   ['starReed10','苇屿 · 听水亭',.462,.018,'在水杉间静坐，转向月轮岛或寻找湖畔灯塔。'],
   ['starDial10','月轮岛 · 观星台',0,.254,'走进两弯月檐，在黄铜星盘前对准三层星环，拍一张星轮合璧。'],
   ['starPine10','松风岭 · 远岫公园',2.587,-.064,'沿松岭登上林冠观景台，俯瞰湖心双屿。'],
   ['starEast10','流霞坡 · 暮光公园',-1.335,-.103,'在山脊上的风帆下等待晚霞，也可望向南岸小镇。']
 ];
 const radius=[8.46,9.27,16.4,10.82,10.82];
 const topo=parks.map(([x,z],i)=>{
    let h=groundY(x,z);
    for(let n=0;n<24;n++){
       const a=n*TAU/24;
       h=max(h,groundY(x+(radius[i]+1)*sin(a),z+(radius[i]+1)*cos(a)))
    }
    return {x,z,y:h+.312,r:radius[i]}
 });
 const lower=p=>p.y-.074;
 // All strips of a road share one continuous collision surface, including
 // cut-and-fill, junctions and the free span over the two navigation lanes.
 const skin=Skins10.create(0,0,0,.238),forkHeight=groundY(...trails[0].at(-1))+.461;
 const linkEnd=LakeLinks100.links[0].points;
 const entryH=linkEnd[linkEnd.length-5].y+.042;
 const ports=[[entryH,forkHeight],[forkHeight,lower(topo[3])],
   [lower(topo[3]),lower(topo[4])],[lower(topo[4]),entryH],
   [forkHeight,lower(topo[0])],[lower(topo[0]),lower(topo[1])],[lower(topo[1]),lower(topo[2])]];
 const edge=(p,r=0,h=0)=>[p.x+p.nz*r,p.y+h,p.z-p.nx*r];
 const xyz=(a,h=0)=>[a[0],a[1]+h,a[2]];
 const gate=trails[0][0];
 const gap=(x,z,p=gate)=>hypot(x-p[0],z-p[1]);
 const dist=(p,b)=>hypot(p.x-b.x,p.z-b.z);
 const groundEdge=(p,v)=>groundY(p.x+p.nz*v,p.z-p.nx*v);
 function reserve(x,z,r){
    if(gap(x,z)<6+r||gap(x,z,trails[0].at(-1))<5+r)return true;
    for(const p of topo)if(hypot(x-p.x,z-p.z)<p.r+r)return true;
    return false
 }
 // On the main span a tide of amber light runs below the handrail. Tall
 // piers are paired, leaving the middle arch of each span open for boats.
 function survey(id,line){
   const n=line.length-1,ds=(j,k)=>hypot(line[j][0]-line[k][0],line[j][1]-line[k][1]);
   const beam=id>4,half=beam?2.119:id===4?1.812:2.307;
   const samples=[];let length=0;
   for(let j=0;j<=n;j++){
      const a=line[max(0,j-1)],b=line[min(n,j+1)],x=line[j][0],z=line[j][1],d=hypot(b[0]-a[0],b[1]-a[1]);
      if(j)length+=ds(j-1,j);
      const p={x,z,l:length,y:0,nx:(b[0]-a[0])/d,nz:(b[1]-a[1])/d,r:half};
      if(!id||id===3)p.r=L(.981,half,S(2,13,gap(x,z)));
      const g=groundY(x,z),high=max(g,groundEdge(p,p.r+.08),groundEdge(p,-p.r-.08));
      p.y=high+(beam?.342:.194);p.depth=coast(x,z);samples.push(p)
   }
   const [start,end]=ports[id];
   for(let j=0;j<=n;j++){
      const p=samples[j];
      if(beam){
         const t=p.l/length;
         const span=id===5?5.688:4.61;
         p.y=max(p.y,L(start,id===5?end:4.79,t)+span*sin(PI*t)**2*S(0,.23,t)*S(0,.23,1-t))
      }
      if((id===3||!id)&&gap(p.x,p.z)<3.9)p.y=entryH;
      for(const h of topo){
         const d=dist(p,h);
         if(d<h.r+1.88)p.y=lower(h)
      }
   }
   const grade=id===4?.321:beam?.269:.303;
   for(let j=n-1;j>=0;j--)samples[j].y=max(samples[j].y,samples[j+1].y-grade*ds(j+1,j));
   for(let j=1;j<=n;j++)samples[j].y=max(samples[j].y,samples[j-1].y-grade*ds(j-1,j));
   for(let j=0;j<=n;j++){
      const p=samples[j];
      p.y=min(p.y,start+p.l*grade,end+(length-p.l)*grade)
   }
   return {id,n,samples,length,beam,half}
 }
 const routes=trails.map((line,i)=>survey(i,line));
 // On the bridge and the longer hill paths the fixtures are far apart.
 // Bake their pools of light onto the actual triangles of the wood, stone
 // and beach. A single translucent pass follows the island's twilight.
 const walkGlow10=(()=>{
    const a=[],c=[],uv=[],ix=[];
    function face(A,B,C,D,tint,st){
       const index=a.length/3;
       for(const p of [A,B,C,D]){
          a.push(p[0],p[1]+.017,p[2]);c.push(...tint)
       }
       uv.push(...st);ix.push(index,index+1,index+2,index,index+2,index+3)
    }
    function pathLight(line,j,side,beam){
       const q=line[j],length=beam?8.9:6.8;
       const tint=beam?[.84,.422,.147]:[.539,.332,.163];
       // Follow grade breaks on the same seam as the physical route.
       // No layer is drawn beneath or across open water.
       let i=j;
       while(i&&q.l-line[i].l<length)i--;
       for(;i<line.length-1;i++){
          const p=line[i],n=line[i+1];if(p.l-q.l>length)break;
          const x=(p.l-q.l)/length,z=(n.l-q.l)/length;
          const near=side>0?1.449:.008,far=side>0?.008:1.449;
          face(edge(p,-p.r),edge(n,-n.r),edge(n,n.r),edge(p,p.r),tint,[x,near,z,near,z,far,x,far]);
       }
    }
    function circle(x,y,z,r,tint,floor=true){
       // A subdivided patch follows the relief near a tree or a waterside
       // lantern. The height of a pavilion comes from its plinth instead.
       const n=floor?1:4;
       const p=(u,v)=>{
          const X=x+u*r,Z=z+v*r;
          return [X,floor?y:groundY(X,Z)+.037,Z]
       };
       for(let i=0;i<n;i++)for(let j=0;j<n;j++){
          const u=i*2/n-1,v=j*2/n-1,b=u+2/n,d=v+2/n;
          face(p(u,v),p(b,v),p(b,d),p(u,d),tint,[u,v,b,v,b,d,u,d])
       }
    }
    function finish(){
       const g=new T.BufferGeometry();
       g.setAttribute('position',new T.Float32BufferAttribute(a,3));
       g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
       g.setAttribute('wash',new T.Float32BufferAttribute(c,3));
       g.setIndex(ix);g.computeBoundingSphere();a.length=c.length=uv.length=ix.length=0;
       const m=new T.ShaderMaterial({uniforms:{light10:nightMix},
          transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
          polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
          vertexShader:`attribute vec3 wash; varying vec3 tint; varying vec2 local;
            void main(){
              vec4 eye=modelViewMatrix*vec4(position,1.);
              float range=length(eye.xyz);
              float level=mix(.53,.87,smoothstep(20.,218.,range))*(1.-smoothstep(940.,1850.,range));
              tint=wash*level; local=uv;
              gl_Position=projectionMatrix*eye;
            }`,
          fragmentShader:`uniform float light10;varying vec3 tint;varying vec2 local;
            void main(){
              float e=dot(local,local);
              float w=max(0.,1.-e);
              float power=w*w*(.241+.312*exp(-8.12*e));
              gl_FragColor=vec4(tint,power*smoothstep(.016,.814,light10));
            }`
       });
       m.forceSinglePass=true;
       const mesh=new T.Mesh(g,m);mesh.name='回澜 · 低灯下的木纹与石岸';mesh.renderOrder=5;
       mesh.visible=false;root.add(mesh);
       return mesh
    }
    return {pathLight,circle,finish}
 })();
 function path({id,n,samples,beam}){
   const mat=beam?wood:stone,cap=beam?cedar:0xc1b59e;
   let m,o,t;
   const local=p=>[p[0]-o.x,p[1]-o.y,p[2]-o.z];
   const lip=(a,b,h,col,material,slot=m)=>slot.face(local(a),local(b),local(xyz(b,-h)),local(xyz(a,-h)),col,material);
   const panel=(slot,p,w,h,d,c,material,yaw)=>slot.panel(...local(p),w,h,d,c,material,0,[0,yaw,0]);
   // Narrow, open-sided bevels. Four faces per pier instead of a cylinder
   // per railing baluster on the 9.6 km public contour walk.
   function strut(q,a,b,r,c,material=alloy){
      const step=(x,v)=>local([v[0]+x[0],v[1],v[2]+x[1]]);
      const e=[[r,r],[-r,r],[-r,-r],[r,-r]];
      for(let j=0;j<4;j++)q.face(step(e[j],a),step(e[j],b),step(e[(j+1)%4],b),step(e[(j+1)%4],a),c,material)
   }
   const pace=beam?76:59;
   for(let j=0;j<n;j++){
      const p=samples[j],q=samples[j+1];
      if(j%pace===0){
         if(m){m.end();t.end()}
         o=samples[min(n,j+(pace>>1))];
         m=batch(beam?'回澜 · 桥身':'星环 · 铺地',o.x,o.y,o.z,beam?1360:574);
         t=batch(beam?'层叠扶手':'坡侧灯标',o.x,o.y,o.z,beam?298:279)
      }
      const A=edge(p,-p.r),B=edge(q,-q.r),C=edge(q,q.r),D=edge(p,p.r);
      skin(A,B,C,D);
      m.face(local(A),local(B),local(C),local(D),beam?(j%3===0?0xa07857:cap):[cap,0xc2b8a3,0xc4b7a1,0xc2b59e][j%4],mat);
      if(beam)m.face(local(xyz(D,-.241)),local(xyz(C,-.241)),local(xyz(B,-.241)),local(xyz(A,-.241)),ink,plain);
      const yaw=Math.atan2(p.nx,p.nz);
      if(beam||id===4){
         for(let k=1;k<5;k++){
            const u=k*.2;
            const seam=(a,b,v=0)=>[L(a[0],b[0],u)+p.nx*v,L(a[1],b[1],u)+.005,L(a[2],b[2],u)+p.nz*v];
            t.face(local(seam(A,B)),local(seam(D,C)),local(seam(D,C,.016)),local(seam(A,B,.016)),0x695448,plain)
         }
      }
      const inside=reserve(p.x,p.z,.88)||reserve(q.x,q.z,.88);
      for(let e of sides){
         const a=e<0?A:D,b=e<0?B:C,h=p.y-groundEdge(p,e*p.r),k=q.y-groundEdge(q,e*q.r);
         if(beam||id===4){
            lip(a,b,.268,ink,plain);
            if(beam)lip(xyz(a,.044),xyz(b,.044),.072,j%6===0?gold:0xd4b885,alloy)
         }else{
            const skirt=p=>[p[0],groundY(p[0],p[2])-.69,p[2]];
            m.face(local(a),local(b),local(skirt(b)),local(skirt(a)),0x786e62,slate)
         }
         if(!inside){
            const u=edge(p,e*p.r,.013),v=edge(q,e*q.r,.013);
            const trim=beam?.159:.219;
            m.face(local(u),local(v),local(edge(q,e*(q.r-trim),.013)),local(edge(p,e*(p.r-trim),.013)),beam?0x4f5254:0x8e8876,mat)
         }
         const high=beam&&min(p.depth,q.depth)>-16;
         if((beam||id===4)&&!inside&&min(h,k)>.462&&j%(beam?9:3)===0){
            const u=edge(p,e*(p.r-.56),-.19),g=groundY(u[0],u[2])-.302;
            const v=[u[0]-p.nz*e*.37,g,u[2]+p.nx*e*.37];
            strut(m,u,v,.212,0x77776e,stone);
            block((u[0]+v[0])*.5,(u[2]+v[2])*.5,.762,.45,yaw/rad,g,p.y-.162,'post');
            if(beam){
               const beamFoot=edge(p,0,-.329);
               if(e===1)panel(m,beamFoot,4.18,.263,.645,ink,plain,yaw);
               const branch=[u[0],L(u[1],g,.249),u[2]];
               for(let side of sides){
                  const top=samples[clamp(j+side*2,0,n)];
                  if(abs(top.y-p.y)<1.11)m.pole(local(branch),local(edge(top,e*1.516,-.269)),.108,gold,alloy,5)
               }
               if(p.depth>4){
                  panel(m,[v[0],.271,v[2]],.716,.781,.716,coal,stone,yaw);
                  panel(m,[v[0],.706,v[2]],.69,.121,.69,amber,lit,yaw)
               }
            }
         }
         const guarded=!inside&&(high||max(h,k)>.732);
         if(guarded){
            const u=edge(p,e*(p.r-.099)),v=edge(q,e*(q.r-.099));
            block((u[0]+v[0])*.5,(u[2]+v[2])*.5,.143,hypot(v[2]-u[2],v[0]-u[0])+.072,Math.atan2(v[0]-u[0],v[2]-u[2])/rad,min(u[1],v[1])-.112,max(u[1],v[1])+1.061,'rail');
            strut(t,u,xyz(u,1.041),.033,ink);
            lip(xyz(u,1.052),xyz(v,1.052),.116,beam?0xd6c4a1:ink,plain);
            for(const h of [.411,.738])lip(xyz(u,h),xyz(v,h),.031,0x8a9696,alloy,t);
            if(beam){
               lip(xyz(u,.964),xyz(v,.964),.031,amber,lit);
               if(p.depth>.3)lip(xyz(a,-.077),xyz(b,-.077),.081,0xffcf8e,lit)
            }
         }
         const light=beam?j%6===3:id===4?j%9===5:j%8===3&&e===(j%16===3?1:-1);
         if(light&&!inside){
            const v=edge(p,e*(p.r-.114)),h=guarded?1.062:.814;
            if(!guarded){
               strut(t,v,xyz(v,h),.079,ink);
               block(v[0],v[2],.145,.145,0,v[1],v[1]+h+.13,'post')
            }
            panel(t,xyz(v,h+.087),.167,.182,.166,beam?amber:0xffe2b5,lit,yaw);
            panel(t,xyz(v,h+.18),.212,.049,.203,ink,alloy,yaw);
            walkGlow10.pathLight(samples,j,e,beam);
            Skyline9.lamp(v[0],v[1]+h+.094,v[2],beam?1.12:.867,beam?.138:.237,beam?1.323:1.048);
            if(beam&&p.depth>8&&j%12===3)waters.push([v[0],v[2],v[1]+h,e*.044+.214,1])
         }
      }
   }
   m.end();t.end()
 }
 routes.forEach(path);

 // Pavilions use the same terrace edge and palette but different,
 // site-specific spans. Every path mouth is left open.
 const celestial=R8.phong('月辉 · 钛瓷',0xffffff,71,0xa4b6be,{vertexColors:true,emissive:0x243244});
 const ringParts=[],scoreLights=[];
 const polar=(a,r,h=0)=>[r*sin(a),h,r*cos(a)];
 const offset=(p,u,v,a,h=0)=>[p[0]+u*cos(a)+v*sin(a),p[1]+h,p[2]-u*sin(a)+v*cos(a)];
 const star=(m,x,y,z,r,c,a=0)=>{
    const p=(i,s)=>[x+sin(a+i*TAU/8)*r*s,y+cos(a+i*TAU/8)*r*s,z];
    for(let i=0;i<8;i+=2)m.face([x,y,z],p(i-1,.262),p(i,i%4?.65:1),p(i+1,.262),c,lit)
 };
 function pavilion({x:X,z:Z,y:Y,r:R},id){
   const [key,label]=forms[id],m=batch(label,X,Y,Z,id===2?2120:1174),t=batch(label+' · 细作',X,Y,Z,221);
   const floor=Skins10.create(X,Y,Z,.259),n=id===2?64:44;
   const solid=(p,w,d,h,a=0,k='post')=>block(p[0]+X,p[2]+Z,w,d,a/rad,Y+p[1],Y+p[1]+h,k);
   const lamp=(p,power=.63,c=.19,spread=.9)=>Skyline9.lamp(X+p[0],Y+p[1],Z+p[2],power,c,spread);
   const seat=(a,r,l=2.91)=>{
      const origin=polar(a,r,0),rot=[0,a,0],box=(x,y,z,w,h,d,c,mat=wood)=>t.panel(...offset(origin,x,z,a,y),w,h,d,c,mat,0,rot);
      for(const e of sides){
         box(e*l*.384,.247,0,.105,.49,.548,ink,alloy);
         box(e*l*.384,.681,.306,.069,.478,.071,gold,alloy)
      }
      for(let i=0;i<6;i++)box(0,.476,(i-2.5)*.108,l,.077,.096,cedar);
      for(let i=0;i<4;i++)box(0,.586+.117*i,.361+i*.011,l,.103,.077,cedar);
      box(0,.396,-.234,l*.84,.025,.034,amber,lit);
      solid(origin,l,.812,1,a,'bench')
   };
   const tone=id===2?[.224,.427,.663]:[.492,.259,.108];
   for(let j=0;j<8;j++){
      const a=j*PI/4+.17;
      walkGlow10.circle(X+R*.676*cos(a),Y,Z+R*.676*sin(a),R*.32,j%2?tone:[.351,.231,.124])
   }
   walkGlow10.circle(X,Y,Z,R*.63,id===2?[.227,.321,.468]:[.259,.155,.09]);
   const paving=id===1?wood:stone;
   m.disc(0,-.244,0,R,.485,id===1?0xb08b66:0xd6cab2,paving,n);
   for(let i=0;i<n;i++){
      const a=i*TAU/n,b=(i+1)*TAU/n;
      floor([0,0,0],polar(a,R),polar(b,R));
      for(const [r,d,h,c,mat]of [[R-.078,.197,.006,0x56707a,alloy],[R-.323,.044,.009,gold,alloy],[1.83,.042,.013,gold,alloy],[1.94,.021,.009,ink,alloy]]){
          t.face(polar(a,r,h),polar(b,r,h),polar(b,r-d,h),polar(a,r-d,h),c,mat)
      }
      if(i%2===0)t.face(polar(a,2.13,.004),polar(a+.002,2.13,.004),polar(a+.002,R-.471,.004),polar(a,R-.471,.004),0xa08d72,plain);
      t.face(polar(a-.007,1.849,.013),polar(a+.007,1.849,.013),polar(a+.01,i%4?1.716:1.547,.013),polar(a-.01,i%4?1.716:1.547,.013),gold,alloy)
   }
   for(let i=0;i<8;i++){
      const a=i*TAU/8;
      for(let j of sides)t.face(polar(a,.119,.013),polar(a+j*.328,.357,.013),polar(a,i%2?.727:1.391,.013),polar(a,.868,.014),j>0?gold:blue,alloy)
   }
   // A timber fan, with its open side looking over water. The glazing,
   // trim and ribs follow the same ruled surface as the collision sheet.
   function fan(a,b,r0,r1,h,arch,num,c,fins=false){
      const roof=Skins10.create(X,Y,Z,.155);
      const pt=(i,v,dh=0)=>polar(L(a,b,i/num),L(r0,r1,v),h+arch*sin(i*PI/num)+v*(.283+.362*cos(i*PI/num))+dh);
      for(let i=0;i<=num;i++){
         const u=pt(i,0),v=pt(i,1),pi=pt(i,.871);
         if(i===1||i===num-1||i===Math.floor(num*.5)){
            const base=[pi[0],0,pi[2]];
            m.pole(base,pi,.113,ink,alloy,8);
            m.disc(base[0],.216,base[2],.161,.442,light,alloy,9);
            solid(base,.246,.246,pi[1]);
            lamp(pi,.828,.153,.941)
         }
         if(!(i%2)||i===num)m.pole(xyz(u,-.071),xyz(v,-.071),.071,cedar,wood,5);
         if(i===num)continue;
         const w=pt(i+1,1),z=pt(i+1,0);
         roof(u,v,w,z);
         m.face(u,v,w,z,c,fins&&i%3===1?glass:celestial);
         m.face(u,z,xyz(z,-.167),xyz(u,-.167),gold,alloy);
         m.face(v,w,xyz(w,-.192),xyz(v,-.192),ink,alloy);
         t.face(pt(i,.12,-.041),pt(i+1,.12,-.041),pt(i+1,.148,-.041),pt(i,.148,-.041),amber,lit)
      }
   }
   const lantern=(a,r)=>{
      const p=polar(a,r);
      m.disc(p[0],.71,p[2],.077,1.427,ink,alloy,8);
      m.disc(p[0],1.571,p[2],.165,.326,amber,lit,8);
      t.disc(p[0],1.759,p[2],.222,.065,gold,alloy,12);
      solid(p,.219,.219,1.801);lamp(xyz(p,1.588),.791,.163)
   };
   if(id===0){
      fan(.141,2.677,5.254,8.089,3.012,1.364,18,fog,true);
      seat(.672,6.612);seat(2.102,6.612);
      lantern(-2.416,6.793);lantern(-.332,6.83)
   }
   if(id===1){
      fan(-2.64,-.587,4.881,8.851,2.856,1.665,16,0x93bcbf,true);
      seat(-1.073,6.222);seat(-2.09,6.222);
      for(let j=0;j<15;j++){
         const a=.921+j*.073,h=1.192+1.968*(.5+.5*sin(j*.872)),p=polar(a,6.811);
         t.disc(p[0],h*.5,p[2],.048,h,0xb18a4e,alloy,6);
         t.disc(p[0],h+.133,p[2],.058,.266,ice,lit,6);
         solid(p,.131,.131,h+.266);
         if(j%4===0)lamp(xyz(p,h+.13),.763,.707)
      }
      lantern(-.316,7.899);lantern(-2.98,7.911)
   }
   if(id===3){
      fan(2.063,4.306,4.95,10.29,3.376,2.304,21,0xb5996d,true);
      seat(2.569,6.688);seat(3.688,6.688);
      for(let i=0;i<13;i++){
         const a=2.579+i*.092,p=polar(a,9.737),h=3.023+.592*cos(i*.793);
         m.pole(p,xyz(p,h),.091,cedar,wood,5);solid(p,.208,.208,h)
      }
      lantern(.869,9.81);lantern(-.939,9.7)
   }
   if(id===4){
      fan(-.67,.331,4.812,10.391,3.475,1.418,12,0xe4d4bd);
      fan(.372,1.177,5.687,10.271,2.822,.84,10,0xcfa690);
      fan(2.68,4.293,5.97,10.352,3.057,1.947,15,0x9daab8,true);
      seat(.774,7.531);seat(-.363,6.629);seat(3.83,7.11);
      lantern(-.911,8.61);lantern(2.19,9.88)
   }
   if(id===2){
      const roof=Skins10.create(X,Y,Z,.41);
      // A pair of silver crescents. Offset inner ellipses and variable
      // eaves leave an open meridian above the instrument.
      for(const e of sides){
         const tip=(i,s,h=0)=>{
            const t=i/26;
            const x=e*(15.7*cos(t*PI*.524)-.711*t-s*(3.86-2.138*t));
            const z=1.677-17.534*t+3.364*s+e*2.89*t;
            const y=4.259+25.224*sin(1.369*t)+e*3.911*t-1.284*s+h;
            return [x,y,z]
         };
         for(let j=0;j<=26;j++){
            const u=tip(j,0),v=tip(j,1);
            if(j<7&&j%3===0){
               const p=tip(j,.09),foot=[p[0],-.16,p[2]];
               m.pole(foot,p,.176,0xb4a380,alloy,10);solid(foot,.392,.392,p[1]);
               m.pole(xyz(foot,1.76),tip(j+2,.76),.123,0x687580,alloy,8)
            }
            if(j%2===0)m.pole(u,v,.081,0x849cab,alloy,6);
            if(j===26)break;
            const w=tip(j+1,1),z=tip(j+1,0);
            roof(u,v,w,z);
            m.face(u,v,w,z,e>0?0xdde4de:0xb9cddd,celestial);
            m.face(u,z,xyz(z,-.429),xyz(u,-.429),gold,alloy);
            m.face(v,w,xyz(w,-.283),xyz(v,-.283),0xe0eee8,celestial);
            m.face(tip(j,0,-.13),tip(j+1,0,-.13),tip(j+1,0,-.297),tip(j,0,-.297),e>0?amber:ice,lit);
            if(j%4===1)lamp(xyz(u,-.21),1.163,e>0?.23:.697,1.23)
         }
         const horizontal=e*6.749;
         m.pole([horizontal,0,-10.427],[horizontal*.729,3.86,-10.86],.318,gold,alloy,9);
         m.disc(horizontal,.406,-10.427,.631,.82,blue,slate,14);solid([horizontal,0,-10.427],1.18,1.18,1.983);
         seat(e*.713,9.496);lantern(e*.381,13.851)
      }
      fan(-.479,.479,11.619,16.21,3.24,1.495,15,0x9bb1b9,true);
      const z=-10.832,y=7.828;
      const wheel=group('月轮 · 子午星盘',root,X,Y+y,Z+z);
      R8.visibility(wheel,X,Y+y,Z+z,1980);
      const f=model(wheel,false);
      f.hoop(0,0,0,7.615,.23,gold,alloy,'z',64);
      f.hoop(0,0,.095,7.337,.109,0xd2f3fb,lit,'z',64);
      f.pole([0,0,-.72],[0,0,.31],.393,blue,alloy,18);
      star(f,0,0,.51,.661,amber);
      for(let i=0;i<48;i++){
          const a=i*TAU/48,c=sin(a),d=cos(a),r=i%4?7.451:7.145;
          f.pole([c*r,d*r,.243],[c*7.714,d*7.714,.243],i%4?.026:.061,i%4?0xd5c99e:ice,i%4?alloy:lit,5);
          if(i%4)continue;
          lamp([c*7.455,d*7.455+y,z+.19],1.247,.529,1.095)
      }
      f.face([0,6.869,.653],[.451,7.886,.653],[0,7.773,.653],[-.451,7.886,.653],amber,lit);
      f.end();
      for(let i=0;i<3;i++){
         const orbit=group('月轮 · '+['内圈','中圈','外圈'][i],wheel,0,0,.216+i*.077);
         const q=model(orbit,false),r=2.554+i*1.959;
         q.hoop(0,0,0,r,.092,0xd3a86c,alloy,'z',48);
         for(let j=0;j<12;j++){
            const a=j*TAU/12,c=sin(a),d=cos(a);
            if(j%4===0)q.pole([0,0,-.123],[c*r,d*r,0],.034,blue,alloy,6);
            if(j===0)star(q,0,r,.085,.616,amber);
            else q.pole([c*r,d*r,.078],[c*r,d*r,.166],j%4?.062:.135,ice,lit,8)
         }
         q.end();orbit.rotation.z=[3,-4,5][i]*PI/6;ringParts.push(orbit);
         const indicator=group('合相 · '+i,wheel,0,0,.708);
         const hot=model(indicator,false);
         hot.hoop(0,0,0,r,.055,0xbefafb,lit,'z',46);hot.end();
         indicator.visible=false;scoreLights.push(indicator)
      }
      solid([0,0,z],15.64,1.23,15.76,0,'instrument');
      m.panel(0,.377,z,5.277,.731,2.279,ink,slate);
      solid([0,0,z],5.277,2.279,.774,0,'base');
      for(let e of sides){
         t.pole([e*1.588,0,-3.614],[e*1.588,.861,-3.614],.105,blue,alloy,10)
      }
      t.panel(0,.944,-3.611,3.987,.138,.938,gold,alloy,.025);
      t.panel(0,1.021,-3.611,3.911,.023,.894,ink,alloy);
      for(let i=-1;i<=1;i++){
         t.disc(i*.87,1.068,-3.612,.276,.081,gold,alloy,18);
         t.disc(i*.87,1.12,-3.612,.205,.024,teal,alloy,18);
         t.disc(i*.87,1.142,-3.793,.03,.022,amber,lit,7)
      }
      solid([0,0,-3.61],3.987,.932,1.162,0,'console')
   }
   m.end();t.end()
 }
 topo.forEach(pavilion);

 // Physical water reflections still come from the shared lake pass.
 // Recover the tiny subpixel lamps on rippled water with one additive
 // sheet, aligned to the eye. Each glint starts at a real water light.
 function reflections(){
   const pts=[],attrs=[],uv=[],ix=[];
   for(const [x,z,h,c,strength]of waters){
      const j=pts.length/3;
      for(let a of [[-1,0],[1,0],[1,1],[-1,1]]){
         pts.push(x,.039,z);attrs.push(h,c,strength);uv.push(...a)
      }
      ix.push(j,j+1,j+2,j,j+2,j+3)
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
   g.setAttribute('glint',new T.Float32BufferAttribute(attrs,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
   g.computeBoundingSphere();g.boundingSphere.radius+=96;
   const m=new T.ShaderMaterial({uniforms:{evening:nightMix,seconds:waveTime},
     transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
     vertexShader:`attribute vec3 glint;
       varying vec4 tint;
       varying vec2 world,st;
       uniform float evening;
       void main(){
         vec2 v=cameraPosition.xz-position.xz;
         float d=max(.01,length(v)); v/=d;
         float spread=mix(.61,2.82,smoothstep(22.,392.,d));
         float reach=min(min(94.,d*.87),glint.x*(3.84+2.71*spread));
         vec2 w=position.xz+v*(uv.y*reach)+vec2(-v.y,v.x)*uv.x*spread*(.82+.92*uv.y);
         world=w;st=uv;
         float gate=(1.-smoothstep(480.,1390.,d))*(1.-smoothstep(.21,.96,cameraPosition.y/d));
         tint=vec4(mix(vec3(1.,.52,.21),vec3(.32,.72,1.),glint.y),.685*glint.z*evening*gate);
         gl_Position=projectionMatrix*modelViewMatrix*vec4(w.x,.046,w.y,1.);
       }`,
     fragmentShader:`varying vec4 tint;
       varying vec2 world,st;
       uniform float seconds;
       void main(){
         float a=sin(2.21*world.y+world.x+1.6*seconds);
         float b=sin(3.41*world.x-.9*world.y-3.1*seconds);
         float c=sin(1.27*world.x+1.32*world.y+1.4*seconds);
         float wave=smoothstep(.13,.92,.39*a+.21*b+.51*c);
         float k=st.x+.16*(a-b);
         float alpha=exp(-6.7*k*k)*(1.-st.y)*(1.-st.y)*(.066+.934*wave);
         gl_FragColor=vec4(tint.rgb,tint.a*alpha);
       }`
   });
   m.forceSinglePass=true;
   const o=new T.Mesh(g,m);root.add(o);o.name='湖面 · 波光';o.renderOrder=5;
   return o
 }
 const specks=[],dye=[];
 function cluster(x,y,z,count,w,h,phase){
   for(let i=0;i<count;i++){
      const a=TAU*hash(i,phase),r=w*sqrt(hash(i+133,phase));
      specks.push(x+r*sin(a),y+h*hash(i+615,phase),z+r*cos(a));
      dye.push(hash(i+907,phase),hash(i-641,phase),i%4===0?.75:.22)
   }
 }
 function fireflies(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(specks,3));
   g.setAttribute('wing',new T.Float32BufferAttribute(dye,3));
   const m=new T.ShaderMaterial({uniforms:{seconds:waveTime,evening:nightMix},transparent:true,
      blending:T.AdditiveBlending,depthWrite:false,
      vertexShader:`attribute vec3 wing;uniform float seconds,evening;varying vec4 tint;
        void main(){
          float t=wing.x*79.+seconds*(.59+wing.y*.51);
          vec3 p=position+vec3(.522*sin(t),.391*cos(.8*t),.453*cos(1.3*t));
          vec4 m=modelViewMatrix*vec4(p,1.);
          float d=length(m.xyz);
          tint=vec4(mix(vec3(.92,1.,.31),vec3(.21,.95,1.),wing.z),
            (1.-smoothstep(34.,117.,d))*evening*(.08+.92*smoothstep(-.484,1.,sin(t*1.441))));
          gl_Position=projectionMatrix*m;
          gl_PointSize=clamp(213./max(d,1.),2.7,16.);
        }`,
      fragmentShader:`varying vec4 tint;
        void main(){
          vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);
          gl_FragColor=vec4(tint.rgb,tint.a*(exp(-18.*r)+.283*exp(-4.6*r)));
        }`
   });
   const o=new T.Points(g,m);o.name='苇间萤火';root.add(o);return o
 }

 const greens=landscapeGroup('月轮岛 · 水杉与槭林');
 const trees=new Set(),treeKey=(x,z)=>Math.floor(x/6)*1024+Math.floor(z/6);
 function tree(x,z,h,seed){
    if(coast(x,z)>-7||reserve(x,z,2.71))return;
    const key=treeKey(x,z);
    if(trees.has(key))return;
    const y=groundY(x,z);
    if(abs(y-groundY(x+1,z+1))>1.06||abs(y-groundY(x-1,z-1))>1.06)return;
    trees.add(key);
    const w=h*(.287+.079*hash(seed,18)),r=h*.021;
    Canopy10.plant(greens.add,Canopy10.frame,x,y-.138,z,h,w,.884,hash(seed,103)*TAU,
       color(seed%6?0xbacdc5:0xf8c889,.98),color(0xebddbe,.873),seed%4,29,108,1485);
    block(x,z,2*r,2*r,0,y-.212,y+h*.721,'trunk');
    canopyAt(x,z,w*.766,y+h*.517,y+h*.979);treePlots.push([x,z,h]);
    if(seed%8===0){
       Skyline9.lamp(x+.286,y+.931,z+.11,.76,.535,1.046);
       walkGlow10.circle(x,y,z,4.877,[.111,.218,.142],false)
    }
 }
 const clearTrail=(x,z,pad)=>routes.slice(5).every(r=>r.samples.every(p=>(p.x-x)**2+(p.z-z)**2>pad**2));
 for(let id of [1,2]){
    const p=topo[id],m=id===1?1:2.25;
    for(let j=0;j<(id===1?152:466);j++){
       const a=j*2.4,r=sqrt(hash(203,j)),x=p.x+63.446*m*r*sin(a),z=p.z+51.649*m*r*cos(a);
       if(!clearTrail(x,z,6.14)||abs(x-p.x)<(id===2?22:7)&&z>p.z)continue;
       if(id===2&&z>p.z&&hash(j,909)<.436)continue;
       tree(x,z,6.7+hash(j,51)*(id===2?13.52:5.89),j)
    }
 }
 // Trees left on the mountain road are supplied by the streaming forest.
 // Reserve the three pocket gardens for individual silhouettes instead.
 const gaps=[[-.91,-3.09],[.288,2.896],[-1.107],[-1.656,1.34],[1.573,-1.328]];
 for(const [i,p] of topo.entries()){
    const b=batch(forms[i][1]+' · 林下',p.x,p.y,p.z,214);
    for(let j=0;j<27;j++){
       const a=j*2.3996,r=p.r+2.38+7.1*hash(i+13,j),u=p.x+sin(a)*r,v=p.z+cos(a)*r;
       if(gaps[i].some(g=>cos(a-g)>.848)||coast(u,v)>-1.8)continue;
       const y=groundY(u,v);
       if(j%3===0&&i!==1&&i!==2)tree(u,v,6.127+hash(j,601)*4.95,j+35*i);
       if(j%2===0)cluster(u,y+.484,v,13,2.814,1.73+i*.22,j+79*i);
       for(let k=0;k<7;k++){
          const c=j+k*2.497,dx=sin(c),dz=cos(c);
          const x=u-p.x+1.22*dx,z=v-p.z+1.22*dz,h=groundY(p.x+x,p.z+z)-p.y;
          for(let n=0;n<5;n++){
             const t=c+n*2.081,s=.64+.476*hash(271*j+n,k),e=s*sin(t),f=s*cos(t);
             b.face([x,h-.123,z],[x+.37*e-.178*f,h+.543*s,z+.37*f+.178*e],
                    [x+e,h+s*.498,z+f],[x+.37*e+.178*f,h+.683*s,z+.37*f-.178*e],
                    [0x52724d,0x638161,0x8c9a57,0x7a986f,0x678264][n],plain)
          }
          if(k%3===0){
             const top=[x+.163*dx,h+1.071,z+.163*dz];
             b.face([x,h,z],xyz(top,-.067),top,[x+.063,h,z],0x8a8251,plain);
             for(let e of sides){
                b.face(xyz(top,-.219),offset(top,.093*e,.069*e,c,-.059),xyz(top,.164),
                 offset(top,-.077*e,-.033*e,c,.046),i===4?0xc194ae:0xebe0bf,plain)
             }
          }
       }
    }
    b.end()
 }

 // Curved banks broken by small stone outcrops, marker lanterns and
 // floating reeds. Each reflected colour has a corresponding source.
 const shoreStone=new T.MeshPhongMaterial({map:boulders.paint.stone,normalMap:boulders.paint.stoneN,shininess:28,specular:0x363c3d});
 shoreStone.name='星屿 · 石岸';
 for(const [id,coastline] of Province.star10.outlines.entries()){
    const o=topo[id?1:2],t=batch('萤汀 · 低灯',o.x,0,o.z,1307);
    for(let i=0;i<coastline.length;i+=2){
       let [x,z]=coastline[i];
       if(!clearTrail(x,z,6.817))continue;
       const dx=coast(x+2,z)-coast(x-2,z),dz=coast(x,z+2)-coast(x,z-2),d=hypot(dx,dz)||1;
       const u=dx/d,v=dz/d;
       if(i%12===4){
          // Sit the stone plinth on the beach, outside the boating lane.
          const X=x-u*2.1,Z=z-v*2.1,y=groundY(X,Z),h=2.07+1.894*hash(i,632);
          t.disc(X-o.x,y+h*.446,Z-o.z,.226,h,coal,slate,7);
          t.disc(X-o.x,y+h,Z-o.z,.274,.628,i%8?amber:ice,lit,8);
          t.disc(X-o.x,y+h+.371,Z-o.z,.386,.128,gold,alloy,8);
          block(X,Z,.533,.533,0,y-.373,y+h+.392,'post');
          Skyline9.lamp(X,y+h,Z,1.427,i%8?.109:.792,1.38);
          walkGlow10.circle(X-u*1.76,y,Z-v*1.76,5.159,i%8?[.524,.281,.109]:[.153,.317,.419],false);
          waters.push([x+u*2.483,z+v*2.483,h,i%8?.218:.79,.914])
       }else if(i%4===0||hash(i,313)>.418){
          const w=.489+1.312*hash(i,615),X=x-u*1.138,Z=z-v*1.138,y=groundY(X,Z)-.092;
          const g=boulders.geo[i%4?'stone1L':'stone5L'];
          const matrix=new T.Matrix4().makeRotationFromEuler(new T.Euler(.182,i*2.371,.12));
          matrix.scale(new V(w,w*.771,w*.879)).setPosition(X,y,Z);
          greens.add(g,shoreStone,matrix,0xcbc7b7,0,56,false);
          greens.add(horizonLOD9.stone(g),shoreStone,matrix,0xcbc7b7,56,263,false);
          block(X,Z,w*1.62,w*1.386,0,y-w*.54,y+w*.651,'rock')
       }
    }
    t.end()
 }
 greens.finish();
 const glow=reflections(),bugs=fireflies(),patches=walkGlow10.finish();
 detailCallbacks.push(camera=>{
    const {x,z,y}=camera.position;
    const d=(x-3836)**2+(z+3091)**2+y*y,night=nightMix.value>.016;
    patches.visible=night&&d<2920**2;
    glow.visible=night&&y>.141&&d<1540**2;
    bugs.visible=night&&topo.some(o=>(x-o.x)**2+(z-o.z)**2+(y-o.y)**2<163**2)
 });

 // Match three real parts of the instrument. The target is the fixed
 // chevron over the north meridian. One click always equals one mark.
 function dial(){
    const {x,y,z}=topo[2],title='月轮岛 · 三星合相';
    const s={title,kind:'lakeLens100',ring:0,step:[3,-4,5],message:'',notice:0};
    const reset=()=>{
       for(let i=0;i<3;i++){
          ringParts[i].rotation.z=s.step[i]*PI/6;
          scoreLights[i].visible=i<s.ring
       }
    };
    const turn=d=>{
       if(s.ring===3)return;
       s.step[s.ring]=(s.step[s.ring]+d)%12;reset();s.message=''
    };
    const confirm=()=>{
       if(s.ring===3)return Trips.snapshot(title);
       if(s.step[s.ring]!==0){
          s.message='金星还没有对准上方金色箭头';s.notice=s.t+1.75;return
       }
       s.ring++;s.message='';reset();game.chime()
    };
    s.buttons=[['KeyQ','逆时针',()=>turn(1)],['KeyC','顺时针',()=>turn(-1)],
       ['Space',()=>s.ring===3?'拍下合相':'锁定星环',confirm,'main'],['KeyE','离开',()=>Trips.leave()]];
    s.tick=()=>{
       const n=s.ring,t=n===3?0:(s.step[n]+18)%12-6;
       Trips.status(n===3?'三星合相 · 月轮点亮':'对准'+['内环','中环','外环'][n]+'金星　·　'+n+' / 3',
          n===3?'空格留影 · E 离开':s.message&&s.t<s.notice?s.message:t===0?'对准了 · 按空格锁定':
          '转至正上方 · '+(t>0?'C 顺时针':'Q 逆时针')+abs(t)+' 格',n/3)
    };
    s.lens=()=>Trips.camera(x,y+7.83,z+7.111,0,0,s.ring===3?68:56);
    s.free=()=>{s.ring=0;s.step=[3,-4,5];reset()};
    reset();return Trips.begin(s)
 }
 function panorama(i){
    const [key,label,yaw]=forms[i],p=topo[i];
    const s={kind:'lakeRest100',title:label,view:0,zoom:false};
    const headings=[[yaw,.051],[Math.atan2(3890-p.x,p.z+3320),Math.atan2(topo[2].y+9-p.y,hypot(3890-p.x,3320+p.z))],[yaw,.624]];
    s.buttons=[['KeyQ','切换方向',()=>{s.view=(s.view+1)%3;s.pan=s.tilt=0}],
       ['KeyC',()=>s.zoom?'看全景':'望远',()=>s.zoom=!s.zoom],
       ['Space','留影',()=>Trips.snapshot(label),'main'],['KeyE','起身',()=>Trips.leave()]];
    s.tick=(dt,j)=>{
       s.pan+=j.h*dt;s.tilt=clamp(s.tilt+j.v*dt,-.844,.976);
       Trips.status(['湖上风光','月轮星台','夜空与云'][s.view],'拖动环顾 · Q 转向 · C 换焦 · 空格留影')
    };
    s.lens=()=>{
       const [a,h]=headings[s.view];
       Trips.camera(p.x,p.y+1.47,p.z,a+s.pan,h+s.tilt,s.zoom?24:65)
    };
    return Trips.begin(s)
 }
 for(let [i,p]of topo.entries()){
    const [key,title,yaw,pitch,desc]=forms[i],activate=i===2?dial:()=>panorama(i);
    Trips.point(key,title,p.x,p.y,p.z,yaw,pitch,desc,4.2);
    Trips.shortcuts[key]=activate;
    const act=R8.action(p.x,p.y,p.z,3.717,i===2?'转动星环 · 三星合相':'望向湖心 · 取景留影',activate,()=>abs(P.y-p.y)<1.008);
    waypoints.push({key,...p,activate,act})
 }
 const fork=routes[0].samples.at(-1);
 Trips.point('starFork10','星环山径 · 双屿岔口',fork.x,fork.y,fork.z,1.132,-.112,
     '向东转入回澜桥花径，向西沿山路前往松风岭。',3);
 const guide=R8.action(fork.x,fork.y,fork.z,3.3,'循灯下山 · 回澜桥',()=>{
    state.nav='starPier10';toast('沿右下方暖灯走过两道弯，过桥到达湖心双屿。')
 },()=>abs(P.y-fork.y)<1.19);
 function marker(x,y,z,a,cn,en){
    const mark=R8.visibility(group('星环路标',root,x,y,z,a),x,y,z,152);
    const m=model(mark,false),b=groundY(x,z);
    m.panel(0,(b-y+1.401)*.5,0,.154,1.401+y-b,.116,gold,alloy);
    m.panel(0,1.505,0,2.688,.737,.161,ink,alloy);
    m.panel(0,1.891,0,2.703,.038,.173,amber,lit);
    m.end();block(x,z,2.689,.179,a/rad,b,y+1.92,'sign');
    R8.plaque(mark,0,1.516,.091,cn,en,2.46,0)
 }
 marker(fork.x-1.31,fork.y,fork.z-4.493,.119,'松风岭   ←    →   月轮岛','PINE RIDGE     /     MOON ISLE');
 marker(3761.52,topo[0].y,-2776.98,-1.68,'回澜桥  ·  湖心双屿','REED CAY     /     MOON ISLE');
 const edges=[
    ['starTrail100','starFork10','沿星径入口转环湖山路'],
    ['starFork10','starPine10','沿西岸山路到松风岭'],
    ['starPine10','starEast10','绕过北湾到流霞坡'],
    ['starEast10','starTrail100','沿东南山路到林间星径'],
    ['starFork10','starPier10','循灯下山到回澜桥'],
    ['starPier10','starReed10','过回澜桥到苇屿'],
    ['starReed10','starDial10','过北桥登月轮岛']
 ];
 function connect(stop,walk){
    for(const p of waypoints)stop(p.key);
    stop('starFork10');
    const junction=LakeLinks100.links[0].points.slice(-5).reverse();
    for(const [id,[a,b,label]] of edges.entries()){
       const raw=routes[id].samples;
       const pts=raw.filter((p,j)=>j===raw.length-1||j%(id>=4?2:3)===0);
       if(id===0)pts.unshift(...junction);
       if(id===3)pts.push(...junction.slice().reverse());
       walk(a,b,pts,label)
    }
 }
 const segments=[];
 for(const [i,t]of trails.entries())for(let j=0;j<t.length-1;j+=44){
    const pts=t.slice(j,j+45),[x,z]=pts[pts.length>>1];
    segments.push({i,pts,x,z})
 }
 function map(path,rect,inside){
    for(let {i,pts,x,z}of segments)if(inside(x,z,107))path(pts,i>=5?5.1:4.36,i>=5?'#efb374':'#fae6bf');
    for(let [i,p] of topo.entries())rect(p.x,p.z,1.41*p.r,1.41*p.r,i===2?'#e9995a':'#d4a572')
 }

 return {root,topo,routes,forms,waypoints,connect,map,treePlots,waters};
})();
partial9.starIsle10=StarIsle10;
