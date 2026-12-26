// 望海主峰. World-space metres, north = −Z. The sea escarpment, low saddle,
// interior plunge pool, railway and both long traverses share one sampled surface.
const Massif=(()=>{
 const {lerp:L,smooth:S,noise:N,hash,draw,group}=R8;
 const root=group('草莓岛 · 望海主峰');
 const range={x0:-1110,x1:-196,z0:-1280,z1:-108};
 const {x0,x1,z0,z1}=range,cell=2;
 const width=(x1-x0)/cell+1,rows=(z1-z0)/cell+1,size=width*rows;
 const tops=new Float32Array(size),grade=new Float32Array(size).fill(-100);
 const corridor=new Float32Array(size).fill(999);
 const trailBed=new Float32Array(size).fill(-100);
 const trailDist=new Float32Array(size).fill(999);
 const envelope=new Float32Array(size).fill(-100);
 const contains=(x,z)=>x>=x0&&x<=x1&&z>=z0&&z<=z1;
 let salt=38092447;
 const rnd=(a=0,b=1)=>a+(b-a)*((salt=Math.imul(salt,1664525)+1013904223>>>0)/4294967296);
 const between=(a,b,c)=>abs(a-b)<c;
 const points={};
 function point(id,title,x,y,z,yaw,pitch,desc){
   points[id]={id,title,x,y,z,yaw,pitch,desc}
 }
 point('crestGate','岚谷山门',-247,2,-525,-.312,.053,'登观景列车，或沿林间步道去银涧瀑潭。');
 point('mistLake','银涧瀑潭',-427,101,-596,-1.135,.461,'内陆一侧的飞瀑从 268 米处跌进山谷。在栈桥上驻足拍照。');
 point('crestTop','望海主峰',-670,400,-710,-1.576,-.063,'主峰海拔 400 米。沿山脊去西面的听涛悬廊，或借上升气流滑翔。');
 point('cliffWalk','听涛悬廊',-1041,148,-748,-1.566,-.234,'从西崖玻璃步道看海，用望远镜寻找鲸群。');
 point('slopeTrail','照林步道',-417,126,-790,1.327,-.104,'沿东坡走一段林间小径，在路标旁辨认山里的动植物。');
 const C=.915,D=sqrt(1-C*C);
 const local=(x,z)=>[(x+670)*C+(z+710)*D,-(x+670)*D+(z+710)*C];
 const spot=(s,k=0,y=0)=>new V(-670+s*C-k*D,y,-710+s*D+k*C);
 const bends=s=>3.31*sin((s-147)*.047)+1.31*sin((s-147)*.087);
 const lakeY=100.276;
 const terrainWater=(s,k)=>hypot((s-215)/61.2,(k-1.1)/38.4);
 const SILL=147.3,ledgeY=196.718;
 const brook=s=>268.077+28.336*(1-S(62,108,s))+18.348*(1-S(94,111,s))+7.421*(1-S(111,139,s));
 const streamCentre=s=>bends(s)+7.127*sin(.091*s-.6)*(1-S(95,132,s));
 const breakline=k=>SILL-.834+2.9*(N(k*.083,.493)-.547)+1.44*sin(k*.41);
 const lowerLip=k=>171.291+2.916*sin(k*.327+1.163)+1.64*N(k*.231,.73);
 const benchWeight=k=>S(-1.44,3.27,k)*(1-S(17.93,34.773,k));
 function smoothMax(a,b,d){
   const f=max(0,d-abs(a-b));return max(a,b)+f*f/(4*d)
 }
 function rectangular(x,z,left,right,north,south,pad){
   return 1-S(0,pad,max(0,left-x,x-right,north-z,z-south))
 }
 function route(rows,ride=false){
   const curve=new T.CatmullRomCurve3(rows.map(a=>new V(...a)),false,'centripetal');curve.arcLengthDivisions=1440;
   curve.updateArcLengths();
   const length=curve.getLength();
   const at=(d,shift=0,h=0)=>{
     let p=curve.getPointAt(clamp(d/length,0,1));
     if(ride){
       p.y=clamp(p.y,rows[0][1],rows[rows.length-1][1]);
       p.y=L(rows[0][1],p.y,S(13,22,d));
       p.y=L(rows[rows.length-1][1],p.y,S(13,22,length-d))
     }
     if(shift!==0){const a=heading(d);p.x+=cos(a)*shift;p.z+=sin(a)*shift}
     p.y+=h;return p
   };
   const heading=d=>{let a=at(d-.618),b=at(d+.618);return Math.atan2(b.x-a.x,a.z-b.z)};
   return {length,at,heading,curve}
 }
 const railA=route([
  [-247,2,-531],[-264,2,-531],[-285,10,-529],[-317,32,-521],
  [-354,61,-525],[-390,94,-551],[-405,101,-554],[-420,101,-554]
 ],true);
 const railB=route([
  [-420,101,-554],[-437,101,-554],[-460,117,-551],[-504,149,-548],
  [-554,192,-555],[-605,244,-564],[-643,294,-578],[-678,344,-608],[-685,368,-631],
  [-676,385,-652],[-659,396,-669],[-657,400,-680],[-657,400,-695]
 ],true);
 const trail=route([
  [-417,126,-790],[-402,126,-790],[-390,124,-796],[-376,120,-798],[-367,115,-786],
  [-374,108,-763],[-387,104,-746],[-397,103,-732],[-386,96,-716],
  [-374,91,-701],[-376,91,-684],[-396,98,-676],[-410,102,-660],
  [-416,104,-641],[-406,103,-620],[-420,101,-600],[-427,101,-596]
 ]);
 const ascent=route([
  [-235,1.686,-525],[-237,1.674,-560],[-244,4,-598],[-259,18,-641],
  [-271,27,-670],[-296,33,-691],[-327,39,-705],[-340,47,-721],[-348,59,-748],
  [-337,65,-787],[-341,81,-822],[-363,94,-839],[-386,107,-836],
  [-410,123,-819],[-417,126,-804],[-417,126,-790]
 ]);
 const rim=route([
  [-674,399.931,-719],[-689,399.36,-729],[-708,387,-747],[-724,372,-767],[-749,354,-772],
  [-776,340,-765],[-798,328,-756],[-798,315,-734],[-812,304,-715],
  [-840,293,-709],[-867,279,-711],[-887,266.772,-697],[-902,249.613,-672],
  [-920,234.767,-657],[-936,222.247,-674],[-946,213,-702],[-954,206,-725],[-969,199,-758],
  [-981,189.214,-774],[-997,178.848,-773],[-1005,162.211,-749],[-1018,153.081,-741],[-1038,147.874,-748]
 ]);
 const lakePath=route([[-420,100.89,-560],[-420,100.89,-568],[-431,100.89,-578],[-427,100.89,-596]]);
 const rails=[railA,railB],paths=[trail,ascent,rim,lakePath];
 // Project the closest point on each route to every sample in its band. The
 // interpolation includes Y, so a steep railway span doesn't impose terraces.
 function mark(row,r,nearest,value){
  const n=Math.ceil(row.length/1.05);let u=row.at(0);
  for(let l=1;l<=n;l++){
    const v=row.at(l*row.length/n),dx=v.x-u.x,dz=v.z-u.z,inv=1/max(.001,dx*dx+dz*dz);
    let xA=max(0,Math.floor((u.x-x0-r)*.5)),xB=min(width-1,Math.ceil((u.x-x0+r)*.5));
    let zA=max(0,Math.floor((u.z-z0-r)*.5)),zB=min(rows-1,Math.ceil((u.z-z0+r)*.5));
    for(let j=zA;j<=zB;j++)for(let i=xA;i<=xB;i++){
     let x=x0+cell*i-u.x,z=z0+cell*j-u.z;
     let a=clamp((x*dx+z*dz)*inv,0,1),d2=(x-a*dx)**2+(z-a*dz)**2;
     let at=j*width+i;
     if(d2<nearest[at]*nearest[at]){
       nearest[at]=sqrt(d2);value[at]=L(u.y,v.y,a)
     }
    }
    u=v
  }
 }
 for(let r of rails)mark(r,28,corridor,grade);
 for(let r of paths)mark(r,21,trailDist,trailBed);
 // Closed lava dome and radial buttresses. The west and north profiles keep
 // their shoulders near the sea; their sheltered counterparts erode further.
 const lobes=[
   [-733,-964,322,261,279,.48,1.526],
   [-512,-997,343,219,242,.53,1.293],
   [-611,-1147,254,208,152,.58,1.57],
   [-466,-1116,197,143,157,.31,1.376],
   [-859,-847,272,226,246,.72,1.41],
   [-961,-752,202,139,235,.78,1.67],
   [-831,-492,339,229,226,.57,1.361],
   [-724,-328,222,217,181,.351,1.427],
   [-495,-420,142,167,202,.17,1.29],
   [-662,-352,165,306,220,.18,1.31],
   [-579,-926,213,234,271,.43,1.219],
   [-460,-762,148,173,193,.393,1.54],
   [-477,-397,116,182,193,.279,1.59],
   [-457,-997,111,132,212,.482,1.72]
 ];
 function relief(x,z,i){
   let b=groundY(x,z);
   if(b<1.616||x> -203||z> -142)return b;
   const e=min(x-x0,x1-x,z-z0,z1-z);
   const lc=-coast(x,z);
   const first=N(x*.00521,z*.00542),second=N(x*.01291,z*.01237);
   const rib=N(x*.03962,z*.0322),chip=N(x*.1133,z*.0793),edge=N(x*.252,z*.257);
   const X=x+41*(first-.46)+16*(second-.5)+3.9*(rib-.5);
   const Z=z+35*(N(x*.00918+47,z*.00532)-.5)+10*(second-.427)+4*(chip-.5);
   const vx=(X+670)/449,vz=(Z+710)/548;
   const radius=sqrt(vx*vx+vz*vz),heading=Math.atan2(vz,vx);
   const exposure=1-S(-.69,.47,vx+vz*.49);
   const ridgeA=1-abs(2*(first-.5)),ridgeB=1-abs(2*(second-.5)),ridgeC=1-abs(2*(rib-.5));
   const drainage=sin(heading*8.+5.9*first+1.073*second+radius*3.67)+.63*sin(heading*15.+2.14*first+radius*7.492);
   let score=413.52*pow(max(0,1-pow(radius,1.057+exposure*.524)),1.542-.466*exposure);
   score+=drainage*24.27*S(.041,.28,radius)*S(1.25,.68,radius);
   for(let l=0;l<lobes.length;l++){
     const [u,v,high,w,d,lean,shape]=lobes[l];
     let a=(X-u)/w,c=(Z-v)/d;
     let g=sqrt(a*a+c*c);
     if(g<1){let f=high*pow(1.-pow(g,shape),1.37-.397*lean);score=smoothMax(score,f,min(22.15,.427*f+.005))}
   }
   const texture=49.226*(ridgeA-.643)+22.681*(ridgeB-.625)+10.78*(ridgeC-.645)+4.11*(chip-.5)+1.727*(edge-.5);
   score+=texture*S(3,36,score)*(.693+.419*exposure);
   // Irregular basalt scarps under the western cap. A bench just inland of
   // this edge carries the transparent perch spanning the drop.
   const westReach=S(-623,-733,z)*S(-969,-778,z);
   const limit=-1057+21*(second-.4)+11*(rib-.5);
   const westRock=(1.527+S(limit-35,limit+25,x)*148.436)*S(-1099,-1062,x)*S(-898,-995,x);
   score=max(score,westReach*westRock);
   // Wave-notched ribs under the windward rim. Vary the slope break with
   // elevation as well as distance to shore, keeping the walkable base open.
   if(x< -922||z< -1046){
     const impact=max(S(-922,-1088,x),S(-1046,-1191,z));
     const seep=N((z*.0691+x*.0158)+first*.83,score*.0087+second*.38);
     const vein=N(z*.155+first*.617,x*.051+score*.0288);
     score+=S(5,56,score)*impact*(29.83*(seep-.49)+12.694*(vein-.482)+3.31*sin(.278*score+.109*z+2.473*first))
   }
   score+=S(7,89,score)*(.714*sin(score*.399+first*7)+.303*sin(score*.817+second*4));
   if(score>360)score=360+38.427*(1.-Math.exp(-(score-360)/34.2));
   let longitudinal=(x+670)*C+(z+710)*D,transverse=-(x+670)*D+(z+710)*C;
   const saddleA=(transverse+168+20*(second-.461))/64;
   const saddleB=(transverse-158+20*(first-.518))/57;
   const pass=S(-366,-63,longitudinal)*S(329,136,longitudinal);
   score-=pass*(43.73*Math.exp(-saddleA*saddleA)+44.675*Math.exp(-saddleB*saddleB));
   const lower=N(x*.02191+first*1.92,z*.0232+second*.98);
   const runs=1.-abs(2*lower-1);
   const watershed=S(33,190,score)*(1.-S(335,408,score));
   score+=watershed*((runs-.631)*22.438+(chip-.641)*4.39+(.834*sin(1.3*first+z*.079)+1.267*sin(x*.147+second*3.8))*1.415);
   const waveCut=8.48+12.63*first+7.18*second+2.6*rib;
   const headland=S(waveCut*.426,waveCut+19.31+32.17*second,lc);
   let y=L(b,min(398.686,max(b,score)),headland*S(3.72,45.879+25.976*rib,e));
   if(x>-350&&z>-451)y=L(y,b,rectangular(x,z,-332,-178,-375,-232,44));
   if(x>-282&&z>-600)y=L(y,b,rectangular(x,z,-268,-170,-536,-513,21));
   if(x>-702&&x< -308&&z>-780&&z< -454){
     let sx=(x+670)*C+(z+710)*D,dx=-(x+670)*D+(z+710)*C;
     let k=dx-streamCentre(sx),wind=abs(k);
     // The upper stream, vertical chute and catchment are one valley.
     const lip=breakline(dx);
     const cap=sx<lip?brook(sx)+.166*sin(.167*sx):L(266.31,94.441,S(lip-.51,lip+7.83,sx));
     let crease=L(12.314,26.33,S(89,182,sx));
     let blend=(1-S(crease,crease+21.516+11.*second,wind))*S(37,57,sx)*S(291,251,sx);
     if(sx>lip+9.77)blend*=S(286,256,sx);
     let margin=4.8+5.79*S(68,139,sx);
     let localBed=L(cap-1.342,cap+1.42+rib,S(margin*.74,margin*1.51,wind));
     let bank=S(lip+10,lip+26,sx);
     let canyon=L(localBed,cap,bank);
     y=L(y,canyon,blend);
     const pond=terrainWater(sx,dx);
     const bottom=lakeY-2.517+.138*(chip-.64);
     let shoal=L(bottom,100.78+.46*rib,S(.759,1.014,pond));
     // Meet the plunge face at the back of the pool. Elsewhere feather the
     // banks into natural ground, including a dry access point on the east.
     const room=S(150,162,sx)*S(1.646,1.07,pond);
     y=L(y,shoal,room);
     // One stream is caught on a hard basalt bench halfway down the face.
     // It turns, pools briefly, then spills diagonally into the main basin.
     const apron=lowerLip(dx);
     if(sx>144.21&&sx<apron+13.72&&dx>-2&&dx<37){
        let shelf=ledgeY-1.104+.721*(chip-.5)+2.614*(1-S(0.,2.841,min(dx-1.24,18.516-dx)));
        let lipHeight=L(shelf,96.814,S(apron-.076,apron+7.293,sx));
        y=max(y,L(94.441,lipHeight,benchWeight(dx)*S(144.21,151.7,sx)))
     }
   }
   // Individual trail and rail benches. A narrow cut suffices for each; there
   // is no global height flattening. Surface orientation follows the contour.
   if(trailDist[i]<18.19){
     let d=trailDist[i];
     const h=trailBed[i]-.117-.199*S(1.44,3.69,d);
     y=L(h,y,S(3.157,17.96,d))
   }
   if(corridor[i]<26){
     const h=grade[i]-.619;
     let target=min(y,h);
     y=L(target,y,S(4.967,24.176,corridor[i]))
   }
   // Landing fills stop short of the passenger platforms so the sleeper
   // beds remain visible underneath the rails.
   const pads=[
    [-247,-526,42,21,1.622,17],
    [-420,-557,38,17,100.665,14],
    [-427,-596,21,16,100.745,9],
    [-417,-790,24,21,125.684,14],
    [-1041,-748,24,19,147.738,14],
    [-670,-710,42,48,399.708,23]
   ];
   for(let [cx,cz,w,d,level,flank] of pads){
     if(abs(cx-x)>w*.5+flank+2||abs(cz-z)>d*.5+flank+2)continue;
     const sx=abs(x-cx)/(w*.5),sz=abs(z-cz)/(d*.5),q=pow(sx**3+sz**3,1/3);
     const edge=1+2*flank/max(w,d);
     let a=1-S(.928,edge,q+.044*(first-.38));
     if(level===1.622)a=max(a,rectangular(x,z,cx-w*.5,cx+w*.5,cz-d*.5,cz+d*.5,flank*.542));
     y=L(y,level,a)
   }
   if(trailDist[i]<6.132){
     const d=trailDist[i];
     let road=trailBed[i]-.098;
     if(trailBed[i]<2.1)road=max(1.667,road);
     y=L(road,y,S(2.78,6.112,d))
   }
   let cliff=1-S(8,24,abs(z+748));
   if(cliff>0&&x< -1052)y=L(y,min(y,L(4.83,147.213,S(-1072,-1052,x))),cliff);
   if(corridor[i]<6.713)y=L(min(y,grade[i]-.611),y,S(3.286,6.713,corridor[i]));
   if(x>-340&&z>-386&&z<-223)y=L(y,b,rectangular(x,z,-329,-178,-375,-234,8));
   return L(b,clamp(y,b,399.751),S(1.13,18,e))
 }
 for(let j=0;j<rows;j++)for(let i=0;i<width;i++){
   const q=i+j*width,x=x0+cell*i,z=z0+cell*j;
   tops[q]=relief(x,z,q)
 }
 function field(buf,x,z,other){
   if(!contains(x,z))return other;
   const a=(x-x0)*.5,b=(z-z0)*.5,m=min(width-2,a|0),n=min(rows-2,b|0),i=m+n*width;
   const u=a-m,v=b-n;
   return u>v?buf[i]+u*(buf[i+1]-buf[i])+v*(buf[i+1+width]-buf[i+1]):
     buf[i]+v*(buf[i+width]-buf[i])+u*(buf[i+1+width]-buf[i+width])
 }
 function height(x,z){
   const y=field(tops,x,z,-100);
   if(y>96.8&&y<100&&x>-550&&x< -380&&z> -690&&z< -536){
     const s=(x+670)*C+(z+710)*D,k=-(x+670)*D+(z+710)*C;
     if(terrainWater(s,k)<1.04)return max(y,lakeY-.547)
   }
   return y
 }
 function mask(x,z,r=.241){
   if(!contains(x,z))return -100;
   return max(height(x,z),height(x+r,z),height(x-r,z),height(x,z+r),height(x,z-r))
 }
 function clear(x,z){
   if(!contains(x,z))return -100;
   const i=Math.round((x-x0)*.5)+Math.round((z-z0)*.5)*width;
   return max(height(x,z),envelope[i])
 }
 function protect(x,z,r,h){
   let A=max(0,Math.floor((x-r-x0)*.5)),B=min(width-1,Math.ceil((x+r-x0)*.5));
   let J=max(0,Math.floor((z-r-z0)*.5)),E=min(rows-1,Math.ceil((z+r-z0)*.5));
   for(let j=J;j<=E;j++)for(let i=A;i<=B;i++){
     const d2=(x0+cell*i-x)**2+(z0+cell*j-z)**2;
     if(d2<=(r+1.438)**2)envelope[i+width*j]=max(envelope[i+width*j],h)
   }
 }
 for(let j=0;j<rows;j++)for(let i=0;i<width;i++){
   const at=j*width+i;
   let h=tops[at];if(h<2.)continue;
   // Reserve a glider wing radius, including neighbouring sharp rock lips.
   let high=h;
   for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++)high=max(high,tops[clamp(i+dx,0,width-1)+clamp(j+dz,0,rows-1)*width]);
   envelope[at]=high
 }
 for(let r of rails)for(let d=0;d<=r.length;d+=1.937){
   let p=r.at(d);protect(p.x,p.z,3.014,p.y+7.291)
 }
 function roadDistance(x,z){return field(corridor,x,z,999)}
 function walkDistance(x,z){return field(trailDist,x,z,999)}
 function unrestricted(x,z,r=0){
   if(!contains(x,z)||roadDistance(x,z)<r+4.879||walkDistance(x,z)<r+3.681)return false;
   for(let p of Object.values(points))if(hypot(x-p.x,z-p.z)<r+(p.id==='crestTop'?31:21))return false;
   const [s,k]=local(x,z);
   if(s>42-r&&s<169+r&&abs(k)<27+r||terrainWater(s,k)<1.039+r/39)return false;
   if(s>167-r&&s<258+r&&abs(k)<27+r)return false;
   if(x<-1044&&abs(z+748)<26+r)return false;
   return true
 }

 // Tiled terrain shares all border samples, including when one neighbour
 // uses full geometry and the other is drawn at a four-metre step.
 const basalt=R8.phong('风蚀玄武岩 · 湿坡',0xffffff,29,0x404441,{vertexColors:true});
 basalt.userData.islandLight=true;
 basalt.customProgramCacheKey=()=>'massif9:columnar-triplanar';
 basalt.onBeforeCompile=sh=>{
   const u=sh.uniforms;
   Object.assign(u,{lava:{value:boulders.paint.crag},silica:{value:boulders.paint.cragN},beachStone:{value:islandTextures.rock},deepMeadow:{value:islandTextures.grass},stoneDust:{value:lut},rise:fx.dir,nightMass:nightMix,clockMass:waveTime});
   const common='varying vec3 basaltP,basaltN;\n';
   sh.vertexShader=common+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    basaltP=position;basaltN=normal;`);
   sh.fragmentShader=common+`
    uniform sampler2D lava,silica,beachStone,deepMeadow,stoneDust;
    uniform vec3 rise;uniform float nightMass,clockMass;
    vec3 basaltRead(sampler2D tex,vec3 p,vec3 a){
     return texture2D(tex,p.zy).rgb*a.x+texture2D(tex,p.xz).rgb*a.y+texture2D(tex,p.xy).rgb*a.z;
    }
    vec3 basaltRelief(vec3 p,vec3 a){
     vec2 x=texture2D(silica,p.zy).rg*2.-1.,y=texture2D(silica,p.xz).rg*2.-1.,z=texture2D(silica,p.xy).rg*2.-1.;
     return vec3(0.,x.y,x.x)*a.x+vec3(y.x,0.,y.y)*a.y+vec3(z.x,z.y,0.)*a.z;
    }
    `+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec3 p9=basaltP,up9=normalize(basaltN);
     vec3 axis9=pow(abs(up9),vec3(4.));
     axis9/=max(.001,dot(axis9,vec3(1.)));
     vec2 base9=vec2(p9.x+p9.y*.421,p9.z+p9.y*.669);
     vec3 coarse9=texture2D(stoneDust,base9*.00981).rgb;
     vec3 wash9=texture2D(stoneDust,(base9+coarse9.rg*17.412)*.002706).rgb;
     vec3 sand9=texture2D(stoneDust,base9*.194).rgb;
     vec3 big9=p9*vec3(.033,.021,.031)+coarse9*.307;
     vec3 small9=p9*vec3(.201,.123,.193)+sand9*.057;
     big9.y+=p9.x*.0056+p9.z*.0049;small9.y+=p9.x*.034+p9.z*.013;
     vec3 rock9=basaltRead(beachStone,big9,axis9);
     vec3 crag9=basaltRead(lava,small9,axis9);
     vec3 moss9=basaltRead(deepMeadow,small9*.731,axis9);
     vec3 bump9=basaltRelief(small9,axis9);
     float steep9=1.-smoothstep(.354,.876,up9.y);
     float seam9=abs(fract(p9.y*.176-p9.x*.039+p9.z*.047+coarse9.r*1.62+sand9.b*.349)-.48);
     float flow9=texture2D(stoneDust,vec2(p9.x-p9.z*.547+p9.y*.097,p9.y*.173)*.041).g;
     float fault9=(1.-smoothstep(.005,.076,seam9))*.297+smoothstep(.524,.749,flow9)*.653;
     float fern9=smoothstep(.229,.587,.823-.614*steep9+.66*(coarse9.g-.427)+.411*(sand9.r-.487)+.508*(flow9-.441)-fault9*.159+.614*(wash9.g-.513));
     vec2 mid9=p9.xz+vec2(670.,710.);
     float long9=dot(mid9,vec2(.915,.40345)),short9=dot(mid9,vec2(-.40345,.915));
     float wet9=(1.-smoothstep(17.,44.,abs(short9)))*smoothstep(86.,146.,long9)*(1.-smoothstep(172.,221.,long9))*(1.-smoothstep(250.,285.,p9.y));
     float wetLine9=(1.-smoothstep(99.35,102.43,p9.y))*(1.-smoothstep(58.,74.,length(vec2(long9-215.,short9*1.49))));
     float wet=clamp(.29*flow9+.76*wet9+.679*wetLine9,.0,1.);
     vec3 stone9=(rock9*.617+crag9*.731)*mix(vec3(.686,.73,.783),vec3(.923,.79,.624),coarse9.b);
     stone9*=clamp(.942+.789*(coarse9.r-.52)+.578*(flow9-.53)-fault9*.441,.19,1.261);
     vec3 soil9=moss9*vec3(.447,.793,.381)+.053*crag9;
     soil9*=mix(vec3(.867,1.059,.937),vec3(1.22,.93,.891),smoothstep(202.,386.,p9.y))*(.623+.65*sand9.g+.21*flow9);
     vec3 blend9=mix(stone9,soil9,fern9);
     blend9*=mix(vec3(.748,.793,.911),vec3(1.302,1.196,.864),smoothstep(.317,.714,wash9.b));
     blend9*=mix(vec3(1.),vec3(.335,.426,.463),wet);
     diffuseColor.rgb*=blend9*clamp(.994+.749*(coarse9.g-.5)+.461*(sand9.r-.5),.367,1.49);
     `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      vec3 detail9=bump9-up9*dot(up9,bump9);
      normal=normalize(normal+mat3(viewMatrix)*(detail9*.711+(sand9-.472)*.157));
      specularStrength=.036+.33*wet*wet*(1.-.886*fern9);
     `).replace('#include <opaque_fragment>',`
      float rim9=pow(max(.0,1.-abs(dot(normal,normalize(vViewPosition)))),2.187);
      outgoingLight+=vec3(.046,.076,.109)*rim9*wet;
      outgoingLight+=diffuseColor.rgb*(.179+.092*max(.0,dot(up9,rise)))*(1.-nightMass*.783);
      #include <opaque_fragment>
     `)
 };
 const terrainTiles=[],tileSize=70;
 function tile(u,v){
   const w=min(tileSize,width-1-u),h=min(tileSize,rows-1-v),stride=w+1;
   const count=stride*(h+1),p=new Float32Array(count*3),n=new Float32Array(count*3),rgb=new Float32Array(count*3);
   let top=-100,bottom=1000;
   for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
     const X=u+i,Z=v+j,idx=X+Z*width,row=(i+j*stride)*3;
     let y=tops[idx];top=max(top,y);bottom=min(bottom,y);
     const px=x0+cell*X,pz=z0+cell*Z;
     p[row]=px;p[row+1]=y<1.646?y-.031:y;p[row+2]=pz;
     const a=X===0?0:tops[idx-1]-tops[idx],b=X===width-1?0:tops[idx]-tops[idx+1];
     const c=Z===0?0:tops[idx-width]-tops[idx],d=Z===rows-1?0:tops[idx]-tops[idx+width];
     const nx=(a+b)/(cell*2),nz=(c+d)/(cell*2),norm=1/sqrt(nx*nx+1+nz*nz);
     n[row]=nx*norm;n[row+1]=norm;n[row+2]=nz*norm;
     let occlusion=0;
     for(let k=0;k<8;k++){
       let xk=cos(k*PI/4),zk=sin(k*PI/4),dist=0;
       for(let r of [2,7,18]){
        let i1=clamp(Math.round(X+xk*r),0,width-1),j1=clamp(Math.round(Z+zk*r),0,rows-1);
        dist=max(dist,(tops[i1+j1*width]-y)/(r*cell))
       }
       occlusion+=dist/sqrt(1+dist*dist)
     }
     const light=(1.064-.079*occlusion)*(.898+.214*N(px*.117,pz*.217));
     rgb[row]=light;rgb[row+1]=light*.966;rgb[row+2]=light*.914
   }
   if(top<1.69)return;
   function indices(inc){
     const list=[];
     for(let y=0;y<h;y+=inc)for(let x=0;x<w;x+=inc){
       let dx=min(inc,w-x),dy=min(inc,h-y),a=x+y*stride,b=a+dy*stride,c=b+dx,d=a+dx;
       let s0=u+x+(v+y)*width;
       if(max(tops[s0],tops[s0+dx],tops[s0+dy*width],tops[s0+dy*width+dx])<1.643&&inc===1)continue;
       let edge=inc>1&&min(dx,dy)>1&&(!x||!y||x+dx===w||y+dy===h);
       if(!edge){list.push(a,b,c,a,c,d);continue}
       const centre=a+Math.floor(dx/2)+Math.floor(dy/2)*stride;
       const fan=(a,b,k,n,border)=>{
          if(!border)list.push(a,b,centre);
          else for(let i=0;i<n;i++)list.push(a+i*k,a+(i+1)*k,centre)
       };
       fan(a,b,stride,dy,x===0);fan(b,c,1,dx,y+dy===h);
       fan(c,d,-stride,dy,x+dx===w);fan(d,a,-1,dx,y===0)
     }
     return new T.Uint16BufferAttribute(list,1)
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setAttribute('color',new T.BufferAttribute(rgb,3));
   const levels=[indices(1),indices(2),indices(5)];g.setIndex(levels[0]);g.computeBoundingSphere();
   const o=draw(root,g,basalt,'望海峰 · 山体分片',false);
   terrainTiles.push({o,g,levels,px:x0+cell*(u+w*.5),pz:z0+cell*(v+h*.5),w:w*cell/2,d:h*cell/2,top,bottom})
 }
 for(let u=0;u<width-1;u+=tileSize)for(let v=0;v<rows-1;v+=tileSize)tile(u,v);
 detailCallbacks.push((camera,q,always)=>{
   let eye=camera.position;
   for(let t of terrainTiles){
    const distance=hypot(max(0,abs(eye.x-t.px)-t.w),max(0,abs(eye.z-t.pz)-t.d),max(0,t.bottom-eye.y,eye.y-t.top));
    let i=distance<(q===2?255:q===1?189:121)?0:distance<(q===2?812:q===1?621:491)?1:2;
    if(t.g.index!==t.levels[i])t.g.setIndex(t.levels[i]);
    t.o.castShadow=distance<147;
    t.o.visible=distance<max(1597,2720*clamp((eye.y-21)/150,0,1))
   }
 });


 // Silver Creek. Distances across the spillway and downstream are measured
 // in the same rotated frame as the terrain cut, unlike the main bay cataract.
 // A parcel leaving the lip at 5 m/s has just under six seconds of free fall.
 function silverCreek(){
   const out=group('银涧 · 飞瀑与雾潭',root);
   const shared={mistClock:waveTime,mistNight:nightMix,light9:fx.dir,foamTex:{value:seaTiles},jitter9:{value:lut},valleyAir:{value:scene.fog.color},valleyDensity:{value:scene.fog.density}};
   const atmosphere=`
     uniform float mistClock,mistNight,valleyDensity;
     uniform vec3 light9,valleyAir;
     uniform sampler2D foamTex,jitter9;
     vec3 dampAir(vec3 tint,vec3 p){
       float d=length(cameraPosition-p)*valleyDensity;
       return mix(tint*mix(vec3(1.),vec3(.36,.452,.61),mistNight),valleyAir,1.-exp(-d*d));
     }
   `;
   const spill=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:shared,
    vertexShader:`
      attribute vec4 spill;
      varying vec2 uvF;
      varying vec3 posF;
      varying vec4 jet;
      uniform float mistClock;
      void main(){
        jet=spill;uvF=uv;
        float t=(uv.y-mistClock/spill.x)*23.;
        float swing=sin(t*.39+uv.x*3.+spill.y)+.43*cos(t*.79+uv.x*9.23-spill.y)+.255*cos(t*1.391+spill.w*4.73);
        float rough=sin(t*.934+uv.x*19.61+uv.y*6.17);
        vec2 drift=vec2(.915,.403454)*(.47*swing+.153*rough)+vec2(-.403454,.915)*(.241*rough+.51*swing*uv.y);
        posF=position;
        posF.xz+=drift*uv.y*(.321+1.7*uv.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(posF,1.);
      }`,
    fragmentShader:atmosphere+`
      varying vec2 uvF;varying vec3 posF;varying vec4 jet;
      void main(){
        float v=uvF.y,fracture=smoothstep(.047,.823,v);
        float t=v-mistClock/jet.x;
        vec2 p=vec2(jet.w*.0214+jet.y,t*1.081);
        vec3 whorl=texture2D(jitter9,p*vec2(.99,1.101)).rgb;
        vec2 twist=(whorl.yx-.482)*(.024+.136*fracture);
        vec3 swash=texture2D(foamTex,p*vec2(2.69,1.84)+twist).rgb;
        vec3 line=texture2D(jitter9,p*vec2(11.43,.41)+twist*.18).rgb;
        vec3 veil=texture2D(jitter9,p*vec2(3.591,2.737)+twist).rgb;
        vec3 fleck=texture2D(jitter9,p*vec2(16.36,6.087)+twist*1.732).rgb;
        float groove=texture2D(jitter9,vec2(p.x*7.681,mistClock*.0093+jet.y)).r;
        float glint=smoothstep(.167,.854,.43*swash.r+.387*fleck.g+.23*line.b);
        float white=smoothstep(.434,.85,.437*whorl.g+.267*veil.b+.33*line.r+.376*(fleck.g-.5)+.164*fracture);
        float edge=min(uvF.x,1.-uvF.x)+(.071+.258*fracture)*(whorl.r-.5)+.118*(line.b-.46)+.14*(groove-.496)+.109*(fleck.b-.46);
        float fade=smoothstep(.0,.197+fracture*.063,edge);
        float aeration=smoothstep(.331,.858,groove*.607+line.g*.315+veil.g*.297);
        vec3 c=mix(vec3(.069,.164,.183),vec3(.794,.901,.943),.159+.841*white);
        c+=glint*vec3(.103,.091,.089);
        c*=.533+.334*groove+.272*veil.r+.117*fracture;
        float alpha=fade*mix(.348,.787,jet.z)*(.489+.512*white+.193*glint)*(1.-.811*aeration)*(.982-.176*fracture);
        if(alpha<.027)discard;
        gl_FragColor=vec4(dampAir(c,posF),alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
   });
   const tarn=new T.ShaderMaterial({uniforms:shared,side:T.DoubleSide,
    vertexShader:`
      varying vec3 waterP;varying vec2 waterU;
      uniform float mistClock;
      void main(){
        vec3 p=position;
        p.y+=.048*sin(p.x*.614+p.z*1.328-mistClock*2.932)+.034*cos(p.z*2.37-p.x*1.43+mistClock*2.253);
        waterP=p;waterU=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:atmosphere+`
      varying vec3 waterP;varying vec2 waterU;
      void main(){
        float t=mistClock;
        float stream=step(173.,waterP.y);
        vec2 p=waterU;
        vec2 origin=vec2(p.x-176.,p.y+10.);
        vec2 secondJet=vec2(p.x-198.,p.y-15.);
        if(length(secondJet)<length(origin)) origin=secondJet;
        float spray=length(origin*vec2(.048,.039));
        float shore=length((p-vec2(215.,1.1))*vec2(.01634,.02604));
        vec2 d=mix(normalize(origin+vec2(.016,.011)),vec2(1.,0.),stream);
        vec2 fast=d*(.37+stream*.823+.547*(1.-smoothstep(0.,1.45,spray)));
        vec3 base=texture2D(jitter9,p*.031-fast*t*.0241).rgb;
        vec3 puff=texture2D(jitter9,p*.184+base.gr*.125-fast*t*.11).rgb;
        vec3 a=texture2D(foamTex,p*.15+base.rg*.046-fast*t*.124).rgb;
        vec3 b=texture2D(foamTex,p.yx*.36+a.gr*.096+vec2(.011,.0276)*t).rgb;
        vec3 c=texture2D(jitter9,p*.434+a.gr*.158-fast*t*.11).rgb;
        float circles=sin(length(origin)*1.57+base.y*2.39-t*4.);
        vec3 n=normalize(vec3(.496*(a.x+b.z-1.)+.07*d.x*circles,1.,.411*(a.y+b.x-1.)+.073*d.y*circles));
        vec3 view=normalize(cameraPosition-waterP);
        float fresnel=pow(1.-abs(dot(n,view)),2.71);
        float sunFlash=pow(max(0.,dot(view,reflect(-light9,n))),126.);
        vec3 glint=mix(vec3(.026,.102,.093),vec3(.468,.694,.794),smoothstep(-.12,.79,reflect(-view,n).y+b.r*.21));
        float bank=smoothstep(.582,.973,shore+.133*(base.b-.479));
        vec3 deep=mix(vec3(.003,.084,.077),vec3(.056,.318,.272),.193+bank*.658+.179*base.g);
        vec3 col=mix(deep*(.824+.349*a.y+.152*circles),glint,.12+.578*fresnel);
        col=mix(col,col*vec3(.613,.759,.727),stream*.881);
        float strikes=1.-smoothstep(.189,1.628,spray+.563*(base.r-.5)+.633*(puff.g-.5));
        float chute=1.-smoothstep(0.,1.,abs(sin(.191*p.x+.73*p.y+base.r*4.76)));
        float crest=mix(strikes+.21*bank, .27+.21*smoothstep(108.,146.,p.x)+.29*chute,stream);
        float foam=smoothstep(.448,.853,a.y*.17+puff.g*.27+c.r*.364+crest*.395+.276*(b.r-.53));
        col=mix(col,vec3(.807,.947,.934)*(.693+.246*puff.r+.291*b.r),foam);
        col+=vec3(1.,.908,.62)*sunFlash*.82;
        gl_FragColor=vec4(dampAir(col,waterP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
   });
   function make(){
     const g=new T.BufferGeometry(),pos=[],uv=[],indices=[],jets=[];
     function patch(rows,cols,f){
       const start=pos.length/3;
       for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
         const [s,k,y,u,v,...params]=f(i/cols,j/rows);
         pos.push(-670+s*C-k*D,y,-710+s*D+k*C);uv.push(u,v);
         if(params.length)jets.push(...params);
         if(i&&j){let a=start+j*(cols+1)+i;indices.push(a-cols-2,a-cols-1,a,a-cols-2,a,a-1)}
       }
     }
     function end(mat,name){
       g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
       if(jets.length)g.setAttribute('spill',new T.Float32BufferAttribute(jets,4));
       g.setIndex(indices);g.computeBoundingSphere();
       return draw(out,g,mat,name,false)
     }
     return {patch,end}
   }
   const bodies=make(),surface=make(),splash=[],meta=[],motion=[];
   surface.patch(81,62,(u,v)=>{
     const q=(u-.5)*(12.915+12.011*S(.44,1,v)+1.149*cos(v*10.87)+.72*sin(v*33.27));
     const s=L(42.412,breakline(q)+.421,v),k=q+streamCentre(s)*(1-S(.79,.981,v));
     return [s,k,brook(s)+.122*(1-v),s,k]
   });
   surface.patch(21,53,(u,v)=>{
     const k=L(3.18+.364*sin(v*4.16),16.973+1.181*sin(v*4.83),u);
     const s=L(148.612,lowerLip(k)+.617,v);
     return [s,k,ledgeY+.103*(1-v),s,k]
   });
   surface.patch(39,134,(u,v)=>{
     let a=u*TAU,s=215+61.2*cos(a)*v,k=1.1+38.4*sin(a)*v;
     return [s,k,lakeY,s,k]
   });
   surface.end(tarn,'潭水 · 冲击环与回流');
   function spray(s,k,y,type,w,time,dx,dy,dz){
     const p=spot(s,k,y);
     splash.push(p.x,p.y,p.z);meta.push(rnd(),1/time,type,w);motion.push(C*dx-D*dz,dy,D*dx+C*dz,0)
   }
   // Lateral offset, width, speed at the sill, cross-current and stage.
   // The west fork drops all the way; east splits around a resistant sill.
   const jets=[
      [-13.237,1.23,4.96,-1.36,0],
      [-10.416,3.31,5.27,-1.12,0],
      [-6.74,5.47,6.59,-.74,0],
      [-2.13,3.96,4.42,-.635,0],
      [1.72,2.371,4.146,.976,1],
      [5.164,4.418,4.534,.72,1],
      [9.183,3.41,4.634,.31,1],
      [12.447,1.67,3.79,.758,1],
      [4.39,1.917,4.816,.391,2],
      [7.946,4.549,4.138,1.83,2],
      [12.119,3.521,6.176,1.49,2],
      [16.197,1.998,4.91,1.727,2]
   ];
   for(const [h,[offset,width,velocity,sideVelocity,section]] of jets.entries()){
     let lip=section===2?lowerLip:breakline;
     const sourceY=section===2?ledgeY:268.074,finishY=section===1?ledgeY:lakeY;
     const drop=sourceY-finishY,flightTime=sqrt(2*drop/9.81);
     const reach=velocity*flightTime,drift=sideVelocity*flightTime;
     for(let j=0;j<5;j++){
       const main=j<2,span=width*(j===0?1.093:j===1?.793:rnd(.317,.671)),centre=offset+(main?0:(j-3)*width*.391);
       const seed=h*.143+j*.621,depth=j===0?0:j===1?-.53:rnd(.297,1.63);
       const jump=reach*(j===0?1:j===1?.915:rnd(.883,1.247)),fan=drift+rnd(-1.71,1.631);
       bodies.patch(main?43:29,main?17:9,(u,v)=>{
         const w=centre+span*(u-.5);
         const turbulence=sin(w*1.428+seed+v*8.463)*.722+.411*cos(w*.726+v*13.7+seed);
         const s=lip(w)+depth+jump*v+v*(.91*turbulence+v*1.092*sin(seed+w*.643+v*4.942));
         const k=w+v*(fan+v*(span*(u-.5)*1.119+turbulence));
         return [s,k,sourceY+.026-(drop+.899)*v*v,u,v,flightTime,seed,main?1:.15,w]
       })
     }
     for(let i=0;i<width*(liteDevice?76:151);i++){
       let k=offset+width*rnd(-.866,.887);
       spray(lip(k)+rnd(-.417,1.249),k,sourceY,0,rnd(.049,.256),flightTime*rnd(.943,1.071),reach*rnd(.863,1.239),drop+.671,drift+rnd(-3.76,3.118))
     }
     for(let i=0;i<width*(liteDevice?40:88);i++){
       const k=offset+width*rnd(-.964,.88)+drift;
       spray(lip(offset)+reach+rnd(-2.49,2.87),k,finishY+.04,1,rnd(.049,.364),rnd(.587,2.69),rnd(-3.551,10.3),rnd(.351,8.291),rnd(-6.681,6.492))
     }
     for(let i=0;i<width*(liteDevice?2.91:5.19);i++){
       let k=offset+width*rnd(-1.713,1.695)+drift;
       let scale=section===1?.52:section===2?.809:1;
       spray(lip(offset)+reach+rnd(-2.93,4.516),k,finishY+1.217,2,rnd(11.7,30.78)*scale,rnd(4.365,9.731),rnd(-2.32,18.813)*scale,rnd(4.897,25.48)*scale,rnd(-7.938,13.378)*scale)
     }
   }
   for(let i=0;i<741;i++){
     let s=rnd(63,139),k=streamCentre(s)+rnd(-6.641,6.91);
     spray(s,k,brook(s)+.072,1,rnd(.031,.149),rnd(.41,1.089),rnd(.47,2.11),rnd(.027,.635),rnd(-.699,.711))
   }
   const ribbons=bodies.end(spill,'银涧 · 分股落水');ribbons.renderOrder=3;
   const g=new T.BufferGeometry();
   for(let [key,val,n] of [['position',splash,3],['meta',meta,4],['motion8',motion,4]])g.setAttribute(key,new T.Float32BufferAttribute(val,n));
   const mist=new T.Points(g,cascades.haze.material);mist.name='飞沫与吹雾';mist.renderOrder=4;out.add(mist);
   g.computeBoundingSphere();g.boundingSphere.radius+=63;
   detailCallbacks.push((camera,q)=>{
      shared.valleyDensity.value=scene.fog.density;
      shared.valleyAir.value=scene.fog.color;
      const eye=camera.position,d=hypot(eye.x+521,eye.y-182,eye.z+647);
      out.visible=d<1840;
      mist.visible=d<(q===2?589:419);
   });
   return out
 }
 const cataract=silverCreek();


 // Trees, rock ribs and wet ledges share distance buckets. Culling is in
 // three dimensions so climbing 400 m never activates every lowland plant.
 function forest(){
   setFrame();
   const grove=group('山地常绿林 · 藤本与海崖',root);
   const recipes=new Map(),umbra=new Float32Array(size);
   let planted=0,blocks=0;
   const transform=(x,y,z,a,b,c,ry,rx=0,rz=0)=>new T.Matrix4().compose(new V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new V(a,b,c));
   function add(g,m,tr,tint,near,far,cast=false){
     const key=g.id+'/'+m.id+(cast?'s':'n');
     let bucket=recipes.get(key);
     if(!bucket)recipes.set(key,bucket={g,m,cast,entries:[]});
     const e=tr.elements;
     bucket.entries.push({tr,tint,x:e[12],y:e[13],z:e[14],a:near*near,b:far*far})
   }
   function rootShade(x,z,r,strength){
     for(let j=max(0,Math.floor((z-r-z0)*.5));j<=min(rows-1,Math.ceil((z+r-z0)*.5));j++)
     for(let i=max(0,Math.floor((x-r-x0)*.5));i<=min(width-1,Math.ceil((x+r-x0)*.5));i++){
       let d=((x0+i*cell-x)**2+(z0+j*cell-z)**2)/(r*r);
       if(d<1)umbra[i+j*width]+=strength*(1-d)**2
     }
   }
   function basaltBlock(x,y,z,a,b,c,ry,shade,key='stone0',solid=true,priority=false){
     const sculpt=boulders.geo[key],low=boulders.geo[key+'L'];
     const m=outcrops.materials[key.replace(/[0-9]/g,'')];
     const tr=transform(x,y,z,a*.528,b*.544,c*.537,ry,rnd(-.116,.131),rnd(-.179,.173));
     const tint=color('#ece6d5',shade*1.314),r=max(a,c);
     const range=priority?(key[0]==='s'?r>3.4?491:216:614):r>7?238:r>3?162:85;
     add(sculpt,m,tr,tint,0,Math.min(31,14+r*1.8),true);
     const lodAt=max(74,min(194,r*8));
     add(low,m,tr,tint,Math.min(31,14+r*1.8),min(lodAt,range));
     if(range>lodAt)add(horizonLOD9.stone(low),m,tr,tint,lodAt,range);
     if(solid&&max(a,b,c)>.643){
       bodyAt(x,z,a*.823,c*.876,y-b*.469,y+b*.419,'rock',ry/rad);
       protect(x,z,r*.64,y+b*.69)
     }
     rootShade(x,z,r*.78,.76);
     blocks++
   }
   function bush(x,y,z,scale,variant=0,wide=1){
     let tr=transform(x,y-.081*scale,z,scale*wide,scale,scale*wide,rnd(0,TAU));
     add(archipelagoPlants.shrubs[variant],archipelagoPlants.shrub,tr,color('#e5efbd',rnd(.674,1.043)),0,scale>2.4?120:61,scale>1.26);
     if(scale>.982)rootShade(x,z,scale,.416)
   }
   function palm(x,y,z,h){
     const j=0|rnd(0,5);
     let tr=transform(x,y-.069*h,z,h,h,h,rnd(0,TAU)),tint=color('#ebffd4',rnd(.661,1.119));
     add(pinnate[j],archipelagoPlants.solidLeaf,tr,tint,0,32,true);
     add(palms[j],leaf,tr,tint,32,405);
     bodyAt(x,z,h*.05,h*.05,y-.072,y+h*.816,'trunk');
     protect(x,z,h*.377,y+h*1.23);rootShade(x,z,h*.344,.37)
   }
   const lattice=R8.canvasTexture(512,512,(g,W,H)=>{
     function stem(x,y,a,l,w){
       g.lineCap='round';g.lineWidth=w;g.strokeStyle='#76643c';
       g.beginPath();g.moveTo(x,y);
       g.quadraticCurveTo(x+cos(a-.24)*l*.4,y+sin(a-.24)*l*.4,x+cos(a)*l,y+sin(a)*l);g.stroke()
     }
     function blade(x,y,a,l,w){
       g.save();g.translate(x,y);g.rotate(a);
       const hue=rnd(76,112),brightness=rnd(31,66);
       for(let side of [-1,1]){
         g.fillStyle=`hsl(${hue},${rnd(26,61)}%,${brightness+side*4}%)`;
         g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.51,w*side,l,0);g.lineTo(l*.51,-1);g.closePath();g.fill()
       }
       g.strokeStyle='rgba(243,238,172,.43)';g.lineWidth=1.22;g.beginPath();g.moveTo(0,0);g.lineTo(.894*l,0);g.stroke();g.restore()
     }
     for(let j=0;j<13;j++){
       let a=.483*j+.079*sin(j),l=rnd(139,196),x=W*.482+rnd(-10,10),y=H*.511+rnd(-12,12);
       stem(x,y,a,l,4.071);
       for(let i=0;i<8;i++)for(let sign of [-1,1]){
         let d=l*(.122+.109*i),X=x+d*cos(a),Z=y+d*sin(a);
         let angle=a+sign*rnd(.522,1.267),length=rnd(49,77)*(1-i*.047);
         stem(X,Z,angle,length*.33,2.21);blade(X+.182*length*cos(angle),Z+.182*length*sin(angle),angle,length,rnd(18,42))
       }
       blade(x+.886*l*cos(a),y+.886*l*sin(a),a,rnd(43,68),28)
     }
   },'海岛常绿林 · 复叶');
   const leafMat=R8.phong('木本冠层',0xffffff,9,0x152113,{vertexColors:true,map:lattice,alphaTest:.26});
   leafMat.userData.islandLight=true;
   leafMat.customProgramCacheKey=()=>'sw9-foliage';
   leafMat.onBeforeCompile=sh=>{
      Object.assign(sh.uniforms,{cecTime:waveTime,cecNoise:{value:lut}});
      const p='varying vec3 wood9;\n';
      sh.vertexShader=p+'uniform float cecTime;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       wood9=(instanceMatrix*vec4(position,1.)).xyz;
       transformed.x+=.017*sin(.85*cecTime+wood9.z*.69+wood9.x*.13)*(.93+position.y);
       transformed.z+=.011*cos(1.29*cecTime+wood9.y);`);
      sh.fragmentShader=p+'uniform sampler2D cecNoise;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       vec3 sunspot=texture2D(cecNoise,(wood9.xy+wood9.z*vec2(.87,-.27))*.231).rgb;
       diffuseColor.rgb*=.467+.772*sunspot.r+.31*sunspot.g;
      `)
   };
   function fronds(n,scale){
     const g=new T.BufferGeometry(),p=[],normal=[],uv=[],ink=[],ix=[];
     for(let i=0;i<n;i++){
       let h=(i+.51)*1.927/n-.93,r=sqrt(1-h*h),a=i*2.3993,sw=rnd(.76,1.074);
       const u=new V(r*cos(a),h,r*sin(a)),center=u.clone().multiplyScalar(sw);
       const right=new V(sin(a),0,-cos(a)),across=new V().crossVectors(right,u),s=scale*rnd(.75,1.284);
       const light=color('#eae9d2',rnd(.682,1.014)*(.829+h*.28));
       for(let [x,y] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
         let pt=center.clone().addScaledVector(right,x*s).addScaledVector(across,y*s*.874).addScaledVector(u,s*(x>0?.215:-.187));
         p.push(pt.x,pt.y,pt.z);normal.push(u.x,u.y,u.z);uv.push(.5+.5*x,.5+.5*y);ink.push(light.r,light.g,light.b)
       }
       let k=i*4;ix.push(k,k+1,k+2,k,k+2,k+3)
     }
     for(const [name,v,w] of [['position',p,3],['normal',normal,3],['uv',uv,2],['color',ink,3]])g.setAttribute(name,new T.Float32BufferAttribute(v,w));
     g.setIndex(ix);return g
   }
   const close=fronds(158,.293),far=fronds(29,.513);
   const heart=new T.IcosahedronGeometry(.739,1),hp=heart.attributes.position,hue=new T.Color();
   for(let i=0;i<hp.count;i++){
     const a=hp.getX(i),b=hp.getY(i),c=hp.getZ(i),d=.94+.167*N(a*43+c*4.7,b*12+c);
     hp.setXYZ(i,a*d,b*d,c*d)
   }
   const dark=R8.phong('树冠透影',0xffffff,8,0x11130a);
   dark.userData.islandLight=true;
   dark.customProgramCacheKey=()=>'sw9-heart';
   dark.onBeforeCompile=sh=>{
     sh.uniforms.branchNoise={value:lut};
     const p='varying vec3 branchP;\n';
     sh.vertexShader=p+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       branchP=(instanceMatrix*vec4(position,1.)).xyz;`);
     sh.fragmentShader=p+'uniform sampler2D branchNoise;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       vec2 treeST=branchP.xy+branchP.z*vec2(.52,.317);
       vec3 leaflets=texture2D(branchNoise,treeST*.124).rgb;
       float spot=texture2D(branchNoise,treeST*.512).g;
       diffuseColor.rgb*=.283+leaflets.r*.612+leaflets.b*.43+spot*.44;
     `)
   };
   function bole(){
     const g=new T.BufferGeometry(),v=[],ix=[],c=[];
     function wood(a,b,r1,r2,n){
       let d=b.clone().sub(a).normalize(),q=new T.Quaternion().setFromUnitVectors(Y,d);
       let from=v.length/3;
       for(let i=0;i<n;i++){
         let angle=i*TAU/n,around=new V(cos(angle),0,sin(angle)).applyQuaternion(q);
         for(let [p,r] of [[a,r1],[b,r2]]){
           let base=p.clone().addScaledVector(around,r),col=color(i%2?'#6e6245':'#7a6d52',.641+.65*base.y);
           v.push(...base.toArray());c.push(col.r,col.g,col.b)
         }
         let l=from+i*2,h=from+((i+1)%n)*2;
         ix.push(l,l+1,h,h,l+1,h+1)
       }
     }
     const base=new V(0,-.218,0),mid=new V(.021,.382,.0),top=new V(.0,.69,.027);
     wood(base,mid,.044,.022,7);wood(mid,top,.024,.014,6);
     for(let i=0;i<6;i++){
       let a=i*2.397;
       wood(new V(.012,.134,.008),new V(.149*cos(a),-.062,.149*sin(a)),.023,.011,4);
       wood(i%2?mid:top,new V(cos(a)*.203,.646+i*.028,.212*sin(a)),.016,.007,4)
     }
     g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();
     return g
   }

   // Alpha-tested distant crowns take the place of hundreds of tiny leaf
   // triangles. Each silhouette is painted locally from twigs and leaflets.
   function crownTile(variant){
     const tex=R8.canvasTexture(384,384,(g,w,h)=>{
       const branches=[];
       for(let j=0;j<29;j++){
         let a=j*2.399963,r=pow(j/29,.543)*119;
         branches.push([w*.5+cos(a)*r,h*.42+sin(a)*r*(.622+variant*.049),rnd(37,67)])
       }
       g.lineCap='round';g.strokeStyle='#746651';g.lineWidth=15;g.beginPath();g.moveTo(190,384);g.quadraticCurveTo(196,302,191,207);g.stroke();
       for(let [x,y] of branches){
         g.lineWidth=4;g.strokeStyle='#725d3b';g.beginPath();g.moveTo(192,278);g.quadraticCurveTo(190,235,x,y);g.stroke()
       }
       branches.sort((a,b)=>b[1]-a[1]);
       for(let [x,y,size] of branches){
         let shade=rnd(.713,.99)*(1.24-y*.0026);
         for(let j=0;j<392;j++){
           let a=j*2.399963,r=sqrt(rnd())*size*(.84+.174*cos(a*4.67+variant));
           let px=x+cos(a)*r,py=y+sin(a)*r*.834;
           let k=clamp((.948-.0063*(py-y)-.000086*r*r)*shade*rnd(.674,1.13),.162,1.134);
           g.fillStyle=`rgb(${236*k|0},${249*k|0},${216*k|0})`;
           g.beginPath();g.ellipse(px,py,rnd(2.2,6.7),rnd(2.1,3.89),a,0,TAU);g.fill()
         }
       }
     },'山谷远树');
     const m=new T.MeshBasicMaterial({map:tex,alphaTest:.33,side:T.DoubleSide});
     m.name='树冠远景';m.userData.islandLight=true;
     m.customProgramCacheKey=()=>'massif9-crown-sky';
     m.onBeforeCompile=sh=>{
       sh.uniforms.duskCrown=nightMix;
       sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
         vec3 treeCentre=instanceMatrix[3].xyz;
         vec3 toward=normalize(cameraPosition-treeCentre);
         vec3 right=normalize(cross(vec3(.0,1.,.0),toward+vec3(.0001,.0,.0)));
         vec3 up=normalize(cross(toward,right));
         float h=length(instanceMatrix[1].xyz);
         float w=length(instanceMatrix[0].xyz);
         vec3 corner=right*(position.x*w)+up*(position.y*h);
         float f=smoothstep(.6,1.,abs(toward.y));
         corner.y+=f*h*.049;
         transformed=corner/vec3(w,h,w);
       `);
       sh.fragmentShader='uniform float duskCrown;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
         diffuseColor.rgb*=vec3(1.76,1.51,1.83)*mix(vec3(1.),vec3(.263,.335,.454),duskCrown);`)
     };
     return m
   }
   const mirage=[crownTile(0),crownTile(1),crownTile(2)],card=new T.PlaneGeometry(1,1);
   const trunk=bole();
   const bark=R8.phong('多枝树干',0xffffff,18,0x191611,{vertexColors:true});
   bark.userData.islandLight=true;
   function tree(x,y,z,h,sloped){
     const angle=rnd(0,TAU),k=h*rnd(.277,.533),depth=rnd(.653,1.322),crownH=h*rnd(.234,.483);
     const high=y+h*.797;
     let tr=transform(x,high,z,k,crownH,k*depth,angle);
     const colour=color(['#397239','#719746','#424e27','#7c872c','#558244','#466622','#426c3b','#536430'][planted%8],rnd(.56,.983));
     const bright=color('#ebf6cb',rnd(.78,1.127)).lerp(colour,.307);
     add(heart,dark,tr,colour,0,166);
     add(card,mirage[planted%3],transform(x,y+h*.476,z,k*2.57,h*1.351,k*2.57,0),colour,158,h>8?1417:827);
     add(close,leafMat,tr,bright,0,59,true);add(far,leafMat,tr,bright,59,159);
     add(trunk,bark,transform(x,y,z,h,h,h,angle),color('#e9e3c5',rnd(.662,1.137)),0,159,true);
     if(h>7.8&&!sloped){
       let d=h*.264;
       let lo=transform(x+d*cos(angle),high-.082*h,z+d*sin(angle),k*.752,crownH*.682,k*depth*.812,angle+.147);
       add(heart,dark,lo,colour,0,159);
       add(far,leafMat,lo,bright,0,159)
     }
     let radius=h*.058;
     bodyAt(x,z,radius,radius,y-.087,y+h*.679,'trunk');
     rootShade(x,z,k*1.65,.671);protect(x,z,k,high+crownH*1.22);
     planted++
   }
   for(let j=0;j<31261;j++){
     salt=(Math.imul(j+31,2654435761)^0x619a2c8d)>>>0;
     const x=rnd(x0+6,x1-7),z=rnd(z0+9,z1-9),y=height(x,z);
     if(y<3.72||y>391||!unrestricted(x,z,2.624))continue;
     const dx=height(x+1,z)-height(x-1,z),dz=height(x,z+1)-height(x,z-1);
     const slope=.5*hypot(dx,dz);
     const humid=N(x*.0183,z*.0167)+.287*N(.0873*x,.0791*z);
     const density=.263+.975*humid-.517*S(.427,1.687,slope)-.38*S(268,362,y);
     if(slope>1.23&&rnd()<.127||j%13===0&&slope>.765){
       const kind=j%11===0?'wall0':j%11===1?'bank0':'stone'+j%6;
       const r=rnd(3.31,11.819)*(slope>2.4?1.27:.918);
       if(unrestricted(x,z,r*.772))basaltBlock(x,y-r*.166,z,r,r*rnd(.66,1.427),r*rnd(.473,1.038),Math.atan2(-dx,-dz)+rnd(-.68,.73),rnd(.613,1.016),kind);
       continue
     }
     if(slope>2.081||rnd()>density*.876||humid<.27)continue;
     let h=rnd(4.61,13.361)*(1.-.462*S(226,389,y));
     if(y<158&&j%16===0&&slope<.816)palm(x,y,z,h);
     else tree(x,y,z,h,slope>.947)
   }
   salt=9171633;
   for(let side of [-1,1]){
     // Irregular vertically jointed ledges support individual patches of ferns.
     for(let column=0;column<14;column++){
       let k=side*(14.15+column*2.334+rnd(-1.113,1.581));
       for(let j=0;j<8;j++){
         let y=109.11+j*20.61+rnd(-4.87,4.46);
         let s=151.61+.16*column+(257-y)*.0269+1.233*cos(column*2.13+j*.94);
         let p=spot(s,k,y),w=rnd(6.719,11.891),h=rnd(21.671,32.113);
         if(abs(k)>23&&height(p.x,p.z)<y-14)continue;
         let a=-Math.atan2(D,C)+rnd(-.431,.368);
         basaltBlock(p.x,y,p.z,w,h,rnd(5.62,10.01),a,rnd(.314,.692),j%3?'wall0':'bank0',true,true);
         if(j<7&&column>1&&rnd()<.39){
           let q=spot(s+w*.37,k,y+h*.342);
           bush(q.x,q.y,q.z,rnd(1.77,3.94),column%5,1.363)
         }
       }
     }
     for(let i=0;i<118;i++){
       let s=rnd(59,145),k=side*rnd(7.24+4.17*S(66,141,s),13.47+5.42*S(64,137,s))+streamCentre(s),q=spot(s,k);
       let y=height(q.x,q.z),r=rnd(.483,3.817);
       if(y>265)basaltBlock(q.x,y+.016,q.z,r,r*rnd(.486,1.137),r*1.18,rnd(0,TAU),rnd(.644,.973),'stone'+i%6,true,true)
     }
   }
   // Apron of shattered basalt at the plunge bench and a source under
   // the overhanging block at the top of the high stream.
   for(let j=0;j<8;j++)for(let k=0;k<6;k++){
      const side=j*3.02+1.14+rnd(-.67,1.21);
      const y=104.72+14.771*k+rnd(-2.761,2.834);
      let p=spot(lowerLip(side)+3.698+(196-y)*.0417+rnd(-1.238,2.571),side,y);
      basaltBlock(p.x,y,p.z,rnd(5.27,11.24),rnd(13.41,23.42),rnd(5.65,12.98),-.395+rnd(-.291,.234),rnd(.388,.728),k%3?'wall0':'bank0',true,true)
   }
   for(let k=0;k<72;k++){
      let side=rnd(1.09,21.8),s=lowerLip(side)-rnd(.139,3.671);
      if(side>3.6&&side<16.4&&k%7!==0)continue;
      let p=spot(s,side),w=rnd(.887,5.649);
      basaltBlock(p.x,ledgeY-.949,p.z,w,w*.83,w*.937,rnd(0,TAU),rnd(.465,.777),'stone'+k%6,true,true)
   }
   for(let i=0;i<126;i++){
      let s=rnd(57.441,145.482),k=streamCentre(s)+rnd(-9.442,9.864),p=spot(s,k);
      if(s>136&&abs(k)<4.172)continue;
      const y=brook(s),r=rnd(.931,4.221)*(.816+.283*cos(s*.213));
      basaltBlock(p.x,y-.616,p.z,r,r*rnd(.721,1.29),r*rnd(.633,1.477),rnd(0,TAU),rnd(.496,.894),'stone'+i%6,true,true)
   }
   for(let i=0;i<64;i++){
      let k=(i%2?2.244:18.102)+rnd(-1.131,1.919);
      let s=rnd(152.147,lowerLip(k)-.613),p=spot(s,k);
      const r=rnd(1.392,5.353);
      basaltBlock(p.x,ledgeY-.371,p.z,r,r*rnd(.796,1.31),r*rnd(.72,1.351),rnd(0,TAU),rnd(.362,.672),'stone'+i%6,true,true)
   }
   for(let i=0;i<17;i++){
      let s=rnd(56.422,62.477),k=rnd(-9.87,10.768)+streamCentre(s),p=spot(s,k);
      if(height(p.x,p.z)>340)continue;
      const r=rnd(4.116,10.479);
      basaltBlock(p.x,brook(s)+3.79,p.z,r,r*.766,r*1.092,rnd(-.978,.447),rnd(.316,.794),i%2?'wall0':'bank0',true,true)
   }
   for(let i=0;i<281;i++){
      let a=rnd(0,TAU),w=rnd(.924,1.234),q=spot(215+61.2*w*cos(a),1.1+38.4*w*sin(a));
      let y=height(q.x,q.z);
      if(y>121||y<99||walkDistance(q.x,q.z)<5||roadDistance(q.x,q.z)<6||hypot(q.x+427,q.z+596)<16)continue;
      let r=rnd(.67,5.482);
      basaltBlock(q.x,y-r*.141,q.z,r,r*rnd(.463,1.28),r*.817,rnd(0,TAU),rnd(.568,.922),'stone'+i%6,true,true);
      if(i%3===0&&w>1.04)bush(q.x,y+.27*r,q.z,rnd(.951,2.86),i%6)
   }
   // Sea stacks follow the coast's measured signed distance. Breaks leave
   // several pocket beaches between the headlands for reaching the water.
   for(let z=-1060;z<=-327;z+=rnd(3.56,9.19)){
      if(N(z*.01271,1.271)<.346||abs(z+749)<19.38)continue;
      let left=-1172,right=-802;
      if(coast(right,z)>0)continue;
      for(let i=0;i<13;i++){let mid=(left+right)*.5;if(coast(mid,z)<0)right=mid;else left=mid}
      const reach=22.437+46.58*N(z*.027,7.913);
      for(let i=0;i<5;i++){
         let t=rnd(),x=right-1.511+reach*t,zz=z+rnd(-5.813,5.162),base=max(height(x,zz),groundY(x,zz));
         if(coast(x,zz)>1.723||base>34.241||!Province.bounds(x,zz))continue;
         let size=rnd(2.34,9.97)*(.58+1.07*t);
         let h=size*(.37+.946*N(x*.044,zz*.037));
         if(i===1||i===3)size*=.51;
         basaltBlock(x,base-.135*h,zz,size,h,size*.74,rnd(-.63,1.336),rnd(.375,.729),'stone'+(0|rnd(0,6)),true,true);
         if(x> x0+5&&base>1.58&&t>.42&&i===4)bush(x,base+h*.219,zz,rnd(1.241,3.632),i%5)
      }
   }
   for(let path of paths){
      for(let d=7;d<path.length-6;d+=rnd(.79,2.847)){
       let side=rnd()>.5?1:-1,offset=rnd(2.483,6.371);
       let q=path.at(d,offset*side),y=height(q.x,q.z);
       if(walkDistance(q.x,q.z)<2.47||roadDistance(q.x,q.z)<5||Object.values(points).some(p=>hypot(q.x-p.x,q.z-p.z)<11))continue;
       let s=rnd(.635,min(3.04,offset*.579));
       if(d%7<1.12)nursery.fern(q.x,y-.12,q.z,s,rnd(0,TAU),0|rnd(0,4));
       else if(d%7<3.09)basaltBlock(q.x,y-s*.092,q.z,s*1.091,s*.873,s*1.17,rnd(0,TAU),rnd(.65,1.088),'stone'+(0|rnd(0,6)));
       else bush(q.x,y,q.z,s,0|rnd(0,6))
      }
   }
   nursery.finish();
   for(let tile of terrainTiles){
     const pos=tile.g.attributes.position,c=tile.g.attributes.color;
     for(let i=0;i<pos.count;i++){
       const idx=Math.round((pos.getX(i)-x0)*.5)+Math.round((pos.getZ(i)-z0)*.5)*width;
       let dark=.44+.56*Math.exp(-umbra[idx]*1.87);
       c.setXYZ(i,c.getX(i)*dark,c.getY(i)*dark,c.getZ(i)*dark)
     }
   }
   let patches=[];
   for(let {g,m,cast,entries} of recipes.values()){
      const o=new T.InstancedMesh(g,m,entries.length);
      o.name='望海峰 · '+m.name;o.receiveShadow=true;o.castShadow=cast;
      o.setColorAt(0,hue);o.instanceColor.setUsage(T.DynamicDrawUsage);o.instanceMatrix.setUsage(T.DynamicDrawUsage);
      o.count=0;o.visible=false;grove.add(o);patches.push({o,entries})
   }
   let previous=new V(1e6,1e6,0),prevQ=-1;
   detailCallbacks.push((camera,q,always)=>{
     let eye=camera.position;
     if(!always&&prevQ===q&&previous.distanceToSquared(eye)<11.93)return;
     previous.copy(eye);prevQ=q;
     let f=q===2?1:q===1?.837:.643,scale=1/(f*f);
     for(let {o,entries} of patches){
       let n=0;
       for(let i=0;i<entries.length;i++){
         const e=entries[i];
         let dd=((eye.x-e.x)**2+(eye.y-e.y)**2+(eye.z-e.z)**2)*scale;
         if(dd<e.a||dd>=e.b)continue;
         o.setMatrixAt(n,e.tr);o.setColorAt(n++,e.tint)
       }
       o.count=n;o.visible=n>0;
       if(n){
         o.instanceColor.needsUpdate=o.instanceMatrix.needsUpdate=true;
         o.computeBoundingSphere()
       }
     }
   });
   return {planted,blocks,grove,treeParts:{heart,dark,close,far,leafMat,card,mirage,trunk,bark}}
 }
 // Identical collision geometry for touch, desktop and host peers. The
 // device-specific number of spray particles must not choose tree positions.
 salt=340157791;
 const woodland=forest();
 return {height,mask,clear,contains,unrestricted,range,points,paths,trail,ascent,rim,lakePath,rails,railA,railB,roadDistance,walkDistance,spot,local,route,lakeY,rnd,protect,root,woodland,cataract,terrainTiles}
})();
partial9.massif=Massif;
