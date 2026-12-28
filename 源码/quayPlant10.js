// 澜江双堤 · 雨后江岸  /  revision 2
// Optional one-line palette hook in PearlBanks10.build/gap. This declaration
// is hoisted: nothing from the later IIFE is required to finish the bank.
// The actual face, its existing texture, the metal courses, and the walking
// triangles are all retained. No global or shared material is modified.
function quayFinish10(base,lush){
 const store=quayFinish10.store||(quayFinish10.store=new WeakMap());
 if(store.has(base))return store.get(base);
 const mat=base.clone(),old=base.onBeforeCompile;
 mat.name=lush?'汀草 · 疏林地被':'雨洗青灰石 · 细缝';
 mat.customProgramCacheKey=()=>base.customProgramCacheKey()+'/terrace10/'+Number(lush);
 mat.onBeforeCompile=(sh,ren)=>{
   old.call(base,sh,ren);
   sh.uniforms.qpRoots=quayFinish10.cover||(quayFinish10.cover={value:null});sh.uniforms.qpLichen={value:lut};sh.uniforms.qpSward={value:islandTextures.grass};
   sh.vertexShader='varying vec3 qpPt;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n qpPt=position;');
   sh.fragmentShader='varying vec3 qpPt; uniform sampler2D qpLichen,qpSward,qpRoots;\n'+sh.fragmentShader.replace('#include <lights_phong_fragment>',`
     {
       float qpDir=qpPt.z< -1150.?-1.:1.;
       vec2 site=vec2(qpPt.x,qpPt.y+.718*qpDir*qpPt.z);
       vec2 qpCoord=vec2((site.x-3664.)/1200.,(site.y+(qpDir<0.?-842.:1034.))/544.);
       vec3 qpRootsAt=texture2D(qpRoots,qpCoord).rgb;
       vec3 n=texture2D(qpLichen,site*.0281).rgb;
       vec3 grit=texture2D(qpLichen,site*.314).rgb;
       ${lush?`
       vec3 turf=texture2D(qpSward,qpPt.xz*.233+n.xy*.072).rgb;
       vec3 cover=mix(vec3(.423,.59,.443),vec3(.981,.992,.657),smoothstep(.30,.73,n.r+.13*grit.g));
       diffuseColor.rgb*=cover*clamp(turf*3.15+.341,.523,1.574);
       `:`
       vec2 masonry=vec2(qpPt.x*.46,qpPt.y*1.27);
       masonry.x+=fract(13.25*sin(floor(masonry.y)*12.993));
       vec2 cell=floor(masonry);
       float tone=fract(sin(dot(cell,vec2(116.6,33.94)))*457.352);
       vec2 uv=fract(masonry+.019*(grit.xy-.5));
       vec2 line=min(uv,1.-uv);
       vec2 foot=clamp(fwidth(vec2(qpPt.x*.46,qpPt.y*1.27)),.001,.8);
       vec2 joint=1.-smoothstep(vec2(.002,.007),vec2(.009,.023)+foot*.51,line);
       float shadow=max(joint.x*min(1.,.034/foot.x),joint.y*min(1.,.078/foot.y));
       float stain=texture2D(qpLichen,vec2(qpPt.x*.045,qpPt.y*.008)).r;
       float green=smoothstep(.68,.825,n.g*.77+.38*stain+.17*grit.x);
       vec3 brick=mix(vec3(.719,.761,.754),vec3(.563,.693,.413),green);
       diffuseColor.rgb*=brick*(.67+.296*tone+.249*n.b)*(1.-.53*shadow);
       `}
       // Plant locations are projected into this shared contact field.
       // Irregular moss breaks up the masonry joints only in damp pockets.
       float qpD=clamp(qpRootsAt.r+.65*(n.g-.5)+.51*(grit.b-.5),0.,1.);
       float qpLeaf=smoothstep(.137,.776,qpD);
       vec3 qpGrass=texture2D(qpSward,site*.237+.074*n.rb).rgb;
       float qpSpeck=clamp(dot(qpGrass,vec3(.607,1.423,.512)),.125,1.45);
       vec3 qpLush=mix(vec3(.014,.042,.024),vec3(.064,.108,.046),smoothstep(.219,.824,n.b+.21*grit.r));
       diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.80,.85,.817),qpLush*(.706+qpSpeck),qpLeaf);
       diffuseColor.rgb*=1.-.49*qpRootsAt.g-.17*qpRootsAt.b;
     }
     #include <lights_phong_fragment>`)
 };
 store.set(base,mat);return mat
}

const QuayPlant10=(()=>{
 'use strict';
 const {PI,sin,cos,sqrt,hypot,min,max,abs,floor,ceil}=Math;
 const {group,hash,noise,lerp:L,visibility}=R8;
 const root=group('澜江 · 雨后江岸',PearlBanks10.root),sections=[];
 const stats={banks:[],rocks:0,piles:0,palms:0,beds:0,sprays:0,flowers:0,clusters:0,area:0,omitted:0};
 const sides=[-1,1],TAU=2*PI;


 const tint=(c,f=1)=>new T.Color(c).multiplyScalar(f);
 // Each tile is a clump, shoot, hanging vine or single pinna. Paint both
 // halves of a blade separately. Shadows remain inside the transparent
 // contour, including the lower branches and inner folds of a flower.
 function cuttings(g,W,H){
    let seed=419287;
    const r=()=>hash(++seed,9327);
    const rgb=(c,k)=>'rgb('+c.map(v=>min(255,floor(v*k))).join(',')+')';
    const stroke=(a,b,w,c)=>{
       g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineWidth=w;g.strokeStyle=c;g.stroke()
    };
    function blade(x,y,a,l,w,color,shade,bend=0){
       const c=cos(a),s=sin(a),tx=x+c*l-s*bend,ty=y+s*l+c*bend;
       for(let side of [-1,1]){
          const k=side*w;
          g.beginPath();g.moveTo(x,y);
          g.bezierCurveTo(x+.19*l*c-s*k,y+.19*l*s+c*k,x+.68*l*c-s*(k+.7*bend),y+.68*l*s+c*(k+.7*bend),tx,ty);
          g.quadraticCurveTo(x+.54*l*c-.27*bend*s,y+.54*l*s+.27*bend*c,x,y);
          g.fillStyle=rgb(color,shade*(side>0?1:.794));g.fill()
       }
       if(l>18)stroke([x,y],[tx*.83+.17*x,ty*.83+.17*y],min(1.38,w*.14),'rgba(212,223,171,.33)')
    }
    const greens=[[46,95,65],[37,91,57],[69,114,56],[66,122,86],[82,128,67],[102,139,71]];
    const dyes=[[203,31,93],[226,48,41],[165,58,170],[255,191,136]];
    const sample=(a)=>a[floor(a.length*r())];
    function floret(x,y,h,dye){
       const t=TAU*r();
       for(let j=0;j<4;j++)blade(x,y,t+1.57*j,h*(.65+.46*r()),.486*h,dye,.89+.37*r(),h*.35*r());
       g.fillStyle=r()>.5?'#ffd093':'#ffe6dd';g.fillRect(x-1.031,y-1.031,2.4,2.4)
    }
    function leafSpray(x,y,a,l,c,density,shine){
       const curl=(r()-.5)*1.2;
       let p=[x,y];
       for(let i=0;i<density;i++){
          const k=i/density,h=a+k*curl;
          const q=[p[0]+cos(h)*l/density,p[1]+sin(h)*l/density];
          stroke(p,q,1.8-1.066*k,r()>.31?'#385334':'#624936');
          for(let b of sides){
            const len=l*(.124+.17*r())*(1-.34*k);
            blade(...q,h+b*(.311+.983*r()),len,len*(.172+.255*r()),r()>.25?c:sample(greens),shine*(.72+.41*k+.174*r()),(r()-.5)*len*.44)
          }
          p=q
       }
       return p
    }
    for(let id=0;id<16;id++){
       g.save();g.translate(W*(id%4)/4,H*floor(id/4)/4);g.scale(W/2048,H/2048);
       g.beginPath();g.rect(4,4,504,504);g.clip();g.lineCap='round';
       if(id<8){
          // The flowering twigs grow in small panicles, not a line of dots.
          const dye=dyes[id%4],phase=r()*TAU;
          for(let j=0;j<68;j++){
             const t=j/68,a=-PI*.5+(r()-.5)*3.37;
             const power=.7+.254*r()+.115*sin(a*4.27+phase);
             const x=256+164*cos(a)*power,y=319+224*sin(a)*power+46*r()-50*t;
             const origin=[256+(x-256)*.552,387+48*r()];
             const edge=[x+7*sin(j),y+43];
             stroke(origin,edge,1.12+2.046*(1-t),'#314831');
             const c=greens[(id+j%3)%6],shade=.639+.377*t+.192*r();
             const az=a*.68-PI*.16;
             if(j%3)leafSpray(...origin,Math.atan2(y-origin[1],x-origin[0]),min(142,hypot(x-origin[0],y-origin[1])*.781),c,6,shade*.832);
             const p=leafSpray(...edge,az,52+43*r(),c,6,shade);
             if(id>=4&&t>.482&&r()>.355){
               const scale=.711+r()*.56;
               for(let n=0;n<12;n++){
                  const d=2.4*n,s=6.05*sqrt(n)*scale;
                  floret(p[0]+s*cos(d),p[1]+s*sin(d),scale*(5.4+6.14*r()),dye)
               }
             }
          }
       }else if(id<=11){
          // The extra margin lets individual side tendrils end naturally.
          for(let i=0;i<24;i++){
             const a=66+359*r(),len=(443-abs(a-242)*.71)*(.62+.371*r()),phase=TAU*r(),baseY=17+44*r();
             let p=[a,baseY];
             const c=sample(greens),shade=.566+.423*r();
             for(let j=1;j<=18;j++){
               const t=j/18,dx=19*sin(phase+t*9)+9*sin(phase+t*23);
               const q=[a+dx,baseY+len*t];
               stroke(p,q,2.31-1.34*t,'#425138');
               const d=(1-t*.35)*(.712+.381*r());
               for(let side of sides)blade(...q,1.571+side*(.66+1.17*r()),d*36,10*d,c,shade+.225*r(),(r()-.5)*10);
               if(id>9&&t<.71&&r()>.827)floret(q[0]+9*sin(i),q[1],10.1,dyes[(id+2)%4]);
               p=q
             }
          }
       }else if(id<=13){
          // Fronds run vertically, from the base of the atlas tile to its tip.
          let p=[250,492];
          const c=greens[id===12?3:4],phase=r()*TAU;
          for(let i=1;i<=33;i++){
            const t=i/33,spread=(id===12?155:127)*(.264+.712*sin(Math.pow(t,.731)*PI))*(1-.4*t);
            const q=[264+22*sin(phase+t*4.78),492-459*t];
            stroke(p,q,5.16-4*t,id===12?'#6e945a':'#71834c');
            for(let side of sides){
               const a=-1.571+side*(1.48-.659*t+.107*r());
               const l=spread*(.817+.226*r());
               blade(...q,a,l,(id===12?9.24:15.942)*(1-.54*t),c,.654+.428*t+.16*r(),l*side*.213);
               if(id===12&&i<29)for(let j=1;j<7;j++){
                   const d=j/8;
                   for(let b of sides)blade(q[0]+cos(a)*d*l,q[1]+sin(a)*d*l,a+b*.55,l*.131,3.06,c,.62+.436*t)
               }
            }
            p=q
          }
       }else{
          for(let i=0;i<29;i++){
             const a=-1.571+(r()-.5)*(id===14?1.98:1.36),l=min(173+262*r(),197/max(.05,abs(cos(a))));
             blade(255+(r()-.5)*33,471-r()*14,a,l,id===14?l*.101:l*.043,sample(greens),.631+.454*r(),26*sin(i))
          }
          if(id===15)for(let i=0;i<5;i++){
             const q=[201+107*r(),77+160*r()];
             stroke([259,446],q,3.6,'#42603a');
             for(let j=0;j<6;j++)blade(q[0],q[1]-7*j,-.839-(j%2)*1.42,26,8.93,j%2?[222,46,31]:[240,96,39],.841+.216*r())
          }
       }
       g.restore()
    }
 }
 const atlas=R8.canvasTexture(2048,2048,cuttings,'雨后江岸 · 蕨叶、簕杜鹃与垂榕');
 atlas.anisotropy=4;
 const foliage=R8.phong('雨后江岸 · 分枝叶幕',0xffffff,8,0x070b0a,{map:atlas,alphaTest:.339,vertexColors:true});
 foliage.customProgramCacheKey=()=>'quay10/frondV2';
 foliage.onBeforeCompile=sh=>{
    sh.uniforms.qpWind=waveTime;
    sh.vertexShader='uniform float qpWind;varying vec3 qpLeafP;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       qpLeafP=position;
       float gust=sin(dot(position.xz,vec2(.991,.682))+qpWind*1.076);
       transformed.y+=.014*gust*fract(uv.y*4.);
    `);
    sh.fragmentShader='varying vec3 qpLeafP;\n'+sh.fragmentShader.replace('#include <alphatest_fragment>',`
       #ifdef USE_ALPHATEST
          if(diffuseColor.a<alphaTest*(1.-.426*smoothstep(245.,858.,length(vViewPosition))))discard;
       #endif
    `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       normal*=faceDirection;
    `).replace('#include <opaque_fragment>',`
       float qpShelter=.558+.137*sin(.31*qpLeafP.x+.76*qpLeafP.y)+.057*cos(dot(qpLeafP,vec3(1.19,-1.314,.51)));
       float qpPetal=smoothstep(.036,.221,diffuseColor.r-diffuseColor.g);
       outgoingLight*=mix(vec3(.862,.875,.925)*qpShelter,vec3(.768,.684,.771),qpPetal);
       outgoingLight+=diffuseColor.rgb*(.083+.12*qpPetal);
       #include <opaque_fragment>`)
 };
 const mineral=R8.finish('澜江 · 浸水花岗岩',boulders.paint.crag,[.559,.623,.647],3.321,.238,11,0x131410,.784);
 // A vertex belongs to one individual shoot, not an entire planting tier.
 function batch(){
    let p=[],n=[],rgb=[],uv=[],idx=[];
    // A park action may keep the builder alive. Geometry already owns
    // its typed buffers, so the source arrays can be dropped immediately.
    function release(){p=[];n=[];rgb=[];uv=[];idx=[]}
    function vertex(q,norm,col,shade,tile=-1,u=0,v=0){
       const id=p.length/3;
       p.push(q.x,q.y,q.z);n.push(norm.x,norm.y,norm.z);
       rgb.push(col.r*shade,col.g*shade,col.b*shade);
       if(tile>=0)uv.push((tile%4+.008+.984*u)*.25,1-(floor(tile/4)+.992-.984*v)*.25);
       return id
    }
    function face(a,b,c,d){
       idx.push(a,b,c);
       if(d!==undefined)idx.push(a,c,d)
    }
    function finish(parent,name,mat){
       if(!idx.length){release();return 0}
       const geo=new T.BufferGeometry();
       for(const [name,a,count] of [['position',p,3],['normal',n,3],['color',rgb,3],['uv',uv,2]])if(a.length)geo.setAttribute(name,new T.Float32BufferAttribute(a,count));
       geo.setIndex(idx);geo.computeBoundingSphere();
       partial9.compress?.(geo);
       const triangles=idx.length/3;
       R8.draw(parent,geo,mat,name,false);
       release();return triangles
    }
    return {vertex,face,finish}
 }
 // Monotonic bank-local coordinate v=e*z increases inland. For each
 // pair of rows, use the lower promenade lip, both ramp lips, and the
 // street lip. This matches PearlBanks10.build's exact splitting tests.
 function terraces(bank){
    const {e,rows,LW,UW}=bank,RL=1.921,runs=[];
    const cross=(p,type)=>{
       const a=type===2,b=type===1;
       return {x:p.x,l:a?p.rz*e+RL:p.lz*e+LW,h:b?p.rz*e-RL:p.uz*e-UW,
               y:a?p.ry:p.ly,t:b?p.ry:p.uy,lo:p.lz*e+LW,hi:p.uz*e-UW,ly:p.ly,uy:p.uy}
    };
    const prev=[null,null,null];
    for(let i=1;i<rows.length;i++){
       const p=rows[i-1],q=rows[i],x=(p.x+q.x)*.5;
       if(bank.stairs.some(t=>p.x<t+4.35&&q.x>t-4.35))continue;
       const ramp=p.ramp&&p.ramp===q.ramp?p.ramp:null;
       if(ramp&&(p.x-ramp.lo<5.06||ramp.hi-q.x<5.06))continue;
       for(let k of ramp?[1,2]:[0]){
          const a=cross(p,k),b=cross(q,k);
          // Deliberately leave open seams and ramp flush-outs unplanted.
          if(min(a.h-a.l,b.h-b.l)<.996||min(a.t-a.y,b.t-b.y)<(k===0?2.151:1.127))continue;
          let chain=prev[k];
          if(!chain||chain.at(-1).x!==a.x){
             chain=[a];prev[k]=chain;runs.push(chain)
          }
          chain.push(b)
       }
    }
    return runs
 }
 // Keep medium and far windows aligned with PearlBanks10. Subdivide only
 // the foreground into 49 m reaches so close detail is off well before the
 // next switchback. No per-frame plant processing.
 function tier(node,x,y,z,role){
    const g=group(['岸坡 · 背景叶丛','前缘 · 羽叶细节','远岸 · 灌木影'][role],node);
    if(role!==1)visibility(g,x,y,z,role===0?517:1850,role===0?0:517);
    else visibility(g,x,y,z,87);
    return {g,soil:batch(),sprays:batch(),role,x,z}
 }
 function section(bank,i){
    const x=3670+(i+.5)*147.5,p=bank.center(x,true),z=p.z-22*bank.e;
    const node=group((bank.e<0?'云帆 · 叠石':'汀兰 · 疏影')+' '+(i+1),root);
    const local=[-1,0,1].map(d=>{
      const u=x+147.5*d/3,b=bank.center(u,true),l=bank.center(u,false);
      return tier(node,u,(b.y+l.y)/2,(l.z+b.z)/2,1)
    });
    const s={x,z,i,e:bank.e,node,tiers:[tier(node,x,p.y-5,z,0),tier(node,x,p.y-5,z,2),...local]};
    sections.push(s);return s
 }
 const UP=new V(0,1,0);
 const clamp1=x=>min(1,max(0,x));
 const point=(p,d,t)=>p.clone().addScaledVector(d,t);
 const sum=(p,d,t,b,u)=>p.clone().addScaledVector(d,t).addScaledVector(b,u);
 const orient=(d,b,a)=>d.clone().multiplyScalar(cos(a)).addScaledVector(b,sin(a));
 const rockDyes=[0x797667,0x797d78,0x736e62,0x616962,0x8d8170,0x5a6056];
 // A single low-density contact map avoids thousands of transparent
 // undergrowth planes and does not add any walkable geometry.
 stats.toe=0;
 const coverW=2048,coverH=1024,field=new Uint8Array(coverW*coverH*4);
 const rootsTexture=new T.DataTexture(field,coverW,coverH);
 rootsTexture.magFilter=rootsTexture.minFilter=T.LinearFilter;rootsTexture.needsUpdate=true;
 (quayFinish10.cover||(quayFinish10.cover={value:null})).value=rootsTexture;
 function imprint(p,e,r,drift,wet,stone){
   const x=(p.x-3664)*coverW/1200-.5,
      y=(p.y+.718*e*p.z+(e<0?-842:1034))*coverH/544-.5;
   const R=r*(stone?1.17:2.38),rx=R*coverW/1200,ry=R*coverH/544;
   const dx=ceil(rx),dy=ceil(ry+abs(drift)*rx);
   for(let j=max(0,floor(y)-dy);j<=min(coverH-1,ceil(y)+dy);j++){
     for(let i=max(0,floor(x)-dx);i<=min(coverW-1,ceil(x)+dx);i++){
       const u=(i-x)/rx,v=(j-y-.72*drift*(i-x))/ry;
       const d=u*u+v*v;if(d>=1)continue;
       const t=1-d,k=(i+j*coverW)*4;
       if(!stone)field[k]=max(field[k],min(255,(139+161*wet)*t));
       field[k+1]=max(field[k+1],255*t**7);
       if(stone)field[k+2]=max(field[k+2],251*t*t);
       field[k+3]=255
     }
   }
 }

 // Continuous cover field: rock outcrops, leafy hollows, then drifts of
 // colour. Breaks traverse several survey sections; no repeating cell pitch.
 function density(x,y,z){
   const f=.43*sin(x*.108+y*.367)+.23*sin(z*.289-x*.165-y*.609)+.17*cos(x*.388+z*.084);
   return .5+.376*f+.387*(noise(x*.071+y*.016,z*.049)-.47)
 }
 // Make one local convex planting window at a time, overlapping adjacent
 // windows. Clip neither the visual survey nor the existing collision skin.
 // A shear along the contour leaves an invariant, rail-free parallelogram.
 function margin(chain,i,x){
    const a=chain[i-1],b=chain[i],f=clamp1((x-a.x)/(b.x-a.x));
    const l=L(a.l,b.l,f),h=L(a.h,b.h,f);
    const dx=3.07,left=max(chain[0].x+.62,x-dx),right=min(chain.at(-1).x-.62,x+dx);
    let j=i;while(j>1&&chain[j-1].x>left)j--;
    const pieces=[];
    while(j<chain.length&&chain[j-1].x<right){pieces.push([chain[j-1],chain[j]]);j++}
    if(!pieces.length)return null;
    const raw=(q,m,p)=>L(q[0][m],q[1][m],(p-q[0].x)/(q[1].x-q[0].x));
    const avg=(q,p)=>(raw(q,'l',p)+raw(q,'h',p))*.5;
    const drift=(avg(pieces.at(-1),right)-avg(pieces[0],left))/(right-left);
    let low=l+.426,high=h-.426;
    for(const q of pieces){
       const w=q[1].x-q[0].x;
       const grade=k=>hypot(1,(q[1][k]-q[0][k])/w);
       for(const u of [max(left,q[0].x),min(right,q[1].x)]){
         low=max(low,raw(q,'l',u)-drift*(u-x)+.423*grade('l'));
         high=min(high,raw(q,'h',u)-drift*(u-x)-.423*grade('h'))
       }
    }
    if(high-low<.406)return null;
    function surface(u,v,far=false){
       let i=0;while(i+1<pieces.length&&u>pieces[i][1].x)i++;
       const [a,b]=pieces[i],t=clamp1((u-a.x)/(b.x-a.x));
       const l=far?'lo':'l',h=far?'hi':'h',lo=far?'ly':'y',hi=far?'uy':'t';
       return v<L(a[l],b[h],t)?
           L(a[lo],b[lo],t)+(v-L(a[l],b[l],t))*(b[hi]-b[lo])/(b[h]-b[l]):
           L(a[hi],b[hi],t)+(v-L(a[h],b[h],t))*(a[hi]-a[lo])/(a[h]-a[l])
    }
    return {x,left,right,drift,low,high,surface,ceiling:L(a.t,b.t,f)}
 }
 // Uniformly scale an entire shoot or rock when it approaches the road.
 // Never stretch or shear a texture into the leftover horizontal gap.
 function fitting(W,e,p){
    const u=p.x-W.x,v=e*p.z-W.drift*u;
    const a=p.x-W.left,b=W.right-p.x,c=v-W.low,d=W.high-v;
    return q=>{
       const dx=q.x-p.x,dz=(q.z-p.z)*e-W.drift*dx;
       return min(1,dx<0?-a/dx:dx>0?b/dx:1,dz<0?-c/dz:dz>0?d/dz:1)
    }
 }
 function plant(W,x,v,e,seed,main,near,far,counts,toe=false){
   const rnd=()=>hash(++seed,e*8161),rand=(a,b)=>L(a,b,rnd());
   const Y=W.surface(x,v),P=new V(x,Y,e*v);
   const moisture=density(x,Y,e*v),full=moisture>.545;
   const run=1/sqrt(1+W.drift*W.drift),U=new V(run,0,e*W.drift*run);
   const slope=(W.surface(x,v+.081)-W.surface(x,v-.081))/.162;
   const N=new V(W.drift*slope,1,-e*slope).normalize();
   const B=new V().crossVectors(U,N).multiplyScalar(e).normalize();
   const fit=fitting(W,e,P);
   const flowerField=sin(.078*x+.234*Y)+.621*cos(.34*P.z-.53*Y)+.263*sin(x*.31-Y*.47);
   const bloom=flowerField>.306&&moisture>.381&&rnd()<.816;
   const specimen=4+((floor(5*noise(x*.014,e*184.3)+e*4.75+Y*.071)%4+4)%4);
   const stone=rnd()<(full?.034:.117);
   const seam=W.high-W.low<2.87;
   if(!stone&&moisture<.34&&rnd()>.227&&!(seam&&toe))return;
   const r=rand(.895,1.442)*(.837+.923*moisture);
   const pGain=rand(.726,1.137),dist=rand(-.628,.628);
   const color=tint([0xe0e6d1,0xdfe9de,0xdee3a6,0xc0d7cd][floor(rnd()*4)],pGain);
   const dye=tint(0xf9e2e1,pGain*.91);
   const species=floor(rnd()*4);
   // A spray uses two orthogonal axes and a low crown, never an entire
   // section of path. World-space width / height is bounded even at the
   // short end of the stair. Tips are individually lit and rooted.
   function spray(mesh,p,A,D,size,aspect,tile,col,curvature=0){
      const axis=A.clone().addScaledVector(D,-A.dot(D));
      if(axis.lengthSq()<.061)return;
      axis.normalize();
      const Vh=new V().crossVectors(axis,D).normalize();
      if(Vh.dot(N)<0)Vh.negate();
      const L0=size*aspect*.5,t=point(p,D,size);
      const a=point(p,axis,-L0),b=point(p,axis,L0),c=point(t,axis,L0*.94),d=point(t,axis,-L0*.94);
      const mid=point(p,D,size*.557).addScaledVector(Vh,size*curvature);
      const g=point(mid,axis,-L0),h=point(mid,axis,L0);
      const scale=min(fit(a),fit(b),fit(c),fit(d),curvature?min(fit(g),fit(h)):1);
      if(scale*size<.216)return;
      const invert=rnd()<.5;
      const add=(q,u,vertical,value)=>{
         const p=scale<1?P.clone().lerp(q,scale):q;
         if(mesh===far.sprays)p.y+=(1-scale)*(W.surface(x,v,true)-Y);
         const normal=N.clone().multiplyScalar(.67).addScaledVector(Vh,.48).addScaledVector(axis,(u-.5)*1.088).addScaledVector(D,(vertical-.463)*.88).normalize();
         return mesh.vertex(p,normal,col,value,tile,invert?1-u:u,vertical)
      };
      const lo=tile>=8&&tile<=11;
      const i=add(a,0,0,lo?.921:.644),j=add(b,1,0,lo?.928:.655),k=add(c,1,1,1.045),l=add(d,0,1,.918);
      if(curvature){
         const u=add(g,0,.533,.837),v=add(h,1,.533,.94);
         mesh.face(i,j,v,u);mesh.face(u,v,k,l)
      }else mesh.face(i,j,k,l);
      stats.sprays++;
      if(tile>=4&&tile<=7)stats.flowers++
   }
   const tuft=(q,s,t,a,mesh,depth,lean)=>{
      const side=orient(U,B,a),along=orient(U,B,a+PI*.5);
      const D=orient(along,N,lean);
      const foot=sum(q,along,-.39*s,N,-.033*s);
      spray(mesh,foot,side,D,s,rand(.86,1.259),t,t>=4&&t<=7?dye:color,depth)
   };
   // At the edge the incline can gain several metres in less than
   // a metre of horizontal run. Add a low fan in its own direction,
   // with independent roots offset from the taller hillside rosettes.
   if(toe){
      const scale=rand(.754,1.28);
      if(seam){
         // Narrow planting pockets: grow vertically along the contour,
         // never squeeze the atlas into the remaining depth of the bank.
         for(const side of sides){
            const off=rand(.246,.675);
            const p=point(P,U,side*off);
            const axis=point(U,N,side*.126).normalize(),dir=point(UP,N,.121).normalize();
            const size=min(W.ceiling-Y+.42,rand(.91,1.576));
            if(size<.48)continue;
            spray(main.sprays,p,axis,dir,size,1.126,bloom&&side>0?specimen:species,color);
            const tip=point(p,UP,.477*size);
            spray(near.sprays,p,U,point(UP,N,.46).normalize(),size*.961,.881,side===1?15:14,color,.185);
            const up=point(UP,N,-.241).normalize();
            spray(near.sprays,point(tip,up,-size*.738),U,up,size*.738,.859,side>0?11:9,color,-.212);
         }
      }
      imprint(P,e,scale,W.drift,moisture,false);
      if(slope>.77&&rand(0,1)>.4)tuft(P,scale*1.539,species,dist,main.sprays,0,.277);
      for(let k=0;k<5;k++){
         const yaw=dist+k*2.401,dir=orient(U,B,yaw);
         const up=orient(dir,N,rand(.267,.949)),axis=orient(U,B,yaw+PI/2);
         const foot=point(P,dir,.12*scale);
         const tile=k===0&&bloom?specimen:k%2?13:12;
         spray(near.sprays,foot,axis,up,scale*rand(.77,1.299),.89,tile,tile<8?dye:color,rand(.154,.262))
      }
      stats.toe++;
      return
   }
   // A scoured stone shoulder uses rings of smooth, jittered vertices
   // aligned with the slope, not a vertical prism with a pointed cap.
   function boulder(mesh,p,r,turn,detail){
      const a=orient(U,B,turn),b=orient(U,B,turn+PI*.5),n=detail?7:6;
      const rx=r*rand(.887,1.333),ry=r*rand(.48,.81),rz=r*rand(.371,.729);
      const col=tint(rockDyes[floor(rnd()*rockDyes.length)],rand(.71,1.06));
      const layers=detail?[[-.429,.689],[.237,1],[.731,.871],[.962,.512]]:
                           [[-.389,.857],[.398,.994],[.877,.614]];
      const ring=[],squash=rand(-.246,.277),bias=rand(-.171,.191),phase=rnd()*TAU;
      let scale=1;
      for(const [h,d] of layers){
         const row=[];
         for(let i=0;i<n;i++){
            const t=TAU*i/n,c=cos(t),s=sin(t);
            const l=d*(1+.104*sin(3*t+phase)+rand(-.059,.066));
            const z=h+.103*sin(2*t+phase)*d+rand(-.039,.039);
            const q=sum(p,a,(c*l+squash*h)*rx,b,(s*l+bias*h)*ry).addScaledVector(N,z*rz);
            const norm=sum(new V(),a,c*d/rx,b,s*d/ry).addScaledVector(N,h/rz).normalize();
            row.push([q,norm,rand(.816,1.07)*(.71+.283*h)]);
            scale=min(scale,fit(q))
         }
         ring.push(row)
      }
      const peak=sum(p,a,squash*rx,b,bias*ry).addScaledVector(N,rz*1.006);
      scale=min(scale,fit(peak));
      if(scale*r<.188)return;
      const add=(v,n,b)=>mesh.vertex(P.clone().lerp(v,scale),n,col,b);
      let last;
      for(const row of ring){
        const ix=row.map(r=>add(...r));
        if(last)for(let i=0;i<n;i++){const j=(i+1)%n;if(e>0)mesh.face(last[j],last[i],ix[i],ix[j]);else mesh.face(last[i],last[j],ix[j],ix[i])}
        last=ix
      }
      const top=add(peak,N,1.092);
      for(let i=0;i<n;i++)if(e>0)mesh.face(last[(i+1)%n],last[i],top);else mesh.face(last[i],last[(i+1)%n],top);
      counts.rocks++;stats.rocks++
   }
   if(stone){
      const theta=rand(-1.06,1.082);
      boulder(main.soil,P,r*rand(.812,1.395),theta,false);
      for(let i=0,extra=rnd()<.56?2:1;i<extra;i++){
         const off=orient(U,B,theta+(i?3.92:-.833));
         boulder(near.soil,point(P,off,r*.886),r*rand(.36,.798),theta+rand(-.95,.95),true)
      }
   }
   // Draw discreet, overlapping islands at long range. Re-project each
   // anchor onto the simplified embankment which has no modeled ramp.
   if(!stone&&rnd()<.91){
      const fp=new V(x,W.surface(x,v,true),P.z);
      tuft(fp,r*2.313,bloom?specimen:species,dist,far.sprays,0,.346)
   }
   imprint(P,e,r,W.drift,moisture,stone);
   if(!stone){
      tuft(P,r*2.157,species,dist,main.sprays,0,.426);
      tuft(P,r*1.928,(species+1)%4,dist+rand(.754,1.362),main.sprays,0,.97);
      if(moisture>.415)tuft(P,r*1.382,bloom?specimen:(rnd()<.52?14:species),dist-rand(.644,1.25),main.sprays,0,.894)
   }
   if(slope>1.04&&moisture>.374&&rnd()<.711){
      const a=rand(-.42,.42);
      const tilt=orient(orient(U,B,a-PI*.5),N,.238);
      const dir=orient(U,B,a);
      const foot=sum(P,B,.33*r,N,.077);
      const back=point(foot,tilt,r*1.889);
      spray(main.sprays,back,dir,tilt.clone().negate(),r*1.889,rand(.684,.89),bloom?10:8,color);
      for(let j=0;j<2;j++){
         const d=rand(1.015,1.79)*r,peak=sum(foot,dir,(j-.5)*.842*r,N,.19*r);
         spray(near.sprays,point(peak,tilt,d),dir,tilt.clone().negate(),d,rand(.626,.81),bloom?11:9,color,-.122)
      }
   }
   // Fern rosettes: each pinna has its own bend, inclination and shadow.
   const fan=rnd()>.716;
   const n=fan?6:4;
   for(let i=0;i<n;i++){
      const a=i*2.4+dist,u=orient(U,B,a),axis=orient(U,B,a+PI/2),size=r*rand(.65,1.164);
      const D=orient(u,N,rand(.36,1.37));
      const q=sum(P,u,r*rand(.266,.579),N,stone?.068:r*.123);
      const tile=fan?(i%2?12:13):bloom&&i===2?specimen:i%3?species:(rnd()<.213?15:14);
      spray(near.sprays,q,axis,D,size,fan?.839:rand(.834,1.23),tile,bloom&&!fan?dye:color,rand(.117,.287))
   }
   if(!stone&&rnd()<.036&&Y+3.26<W.ceiling&&slope<1.02&&W.high-W.low>4.6){
      const height=min(W.ceiling-Y-.534,rand(3.34,5.811)),lean=rand(-.42,.437);
      const crown=point(P,U,lean).addScaledVector(UP,height);
      const Z=new V(-U.z,0,U.x);
      for(let i=0;i<4;i++){
         const along=j=>orient(U,Z,j*PI*.5);
         const wood=tint(0x67503a);
         const v=(i,p,r)=>{const q=point(p,along(i),r);return main.soil.vertex(P.clone().lerp(q,fit(q)),along(i),wood,.84)};
         const base=point(P,UP,-.134);
         main.soil.face(v(i,base,.11),v(i+1,base,.11),v(i+1,crown,.067),v(i,crown,.067))
      }
      for(let i=0;i<15;i++){
         const a=i*2.4+dist,D=orient(orient(U,Z,a),UP,-.851+i*.107);
         spray(i%2?near.sprays:main.sprays,crown,orient(U,Z,a+PI*.5),D,rand(1.63,2.168),.667,13,color,.221)
      }
      counts.palms++;stats.palms++
   }
   if(stone&&rnd()<.243){
      for(let j of [-1,1]){
         const center=point(P,U,j*r*.73),d=rand(.632,1.241),wood=tint(0x684333);
         if(fit(center)<1)continue;
         const cut=point(center,N,.145);
         if(fit(cut)<1)continue;
         const hand=new V(-U.z,0,U.x);
         const vertex=(i,h)=>{const radial=orient(U,hand,i*TAU/6),q=point(cut,radial,.071);q.y+=h;return near.soil.vertex(P.clone().lerp(q,min(1,fit(q))),radial,wood,.894)};
         for(let i=0;i<6;i++){
            const q=vertex(i,d),t=vertex(i+1,d);
            near.soil.face(vertex(i,-.49),vertex(i+1,-.49),t,q);
            near.soil.face(q,t,near.soil.vertex(point(cut,UP,d),UP,wood,1.226))
         }
         counts.piles++;stats.piles++
      }
   }
   stats.clusters++;counts.beds++;stats.beds++
 }
 function seedBank(bank,chain,parts,counts){
    const e=bank.e;
    let j=1,x=chain[0].x+.749,last=chain.at(-1).x-.718;
    while(x<last){
       while(j<chain.length-1&&chain[j].x<x)j++;
       const W=margin(chain,j,x),salt=hash(floor(316.93*x),e*31);
       if(W){
         const {low,high,surface}=W;
         const d=hypot(high-low,surface(x,high)-surface(x,low));
         const n=floor(d/2.217+salt);
         const section=parts[min(7,max(0,floor((x-3670)/147.5)))],main=section.tiers[0],far=section.tiers[1];
         const near=section.tiers[2+min(2,max(0,floor((x-section.x+73.75)/49.16667)))];
         stats.area+=d*(2.154+.718*salt);
         if((n>0&&hash(floor(x*11),e)>.158)||high-low<2.87){
            const a=hash(floor(x*317),41),z=low+(high-low)*(high-low<2.87?.351+.212*a:min(.395,(.934+a*.711)/d));
            plant(W,x,z,e,floor(x*939),main,near,far,counts,true)
         }
         for(let i=0;i<n;i++){
            const seed=(floor(x*311)+121*i)^e*73;
            const anchor=max(chain[0].x+.67,min(last,x+2.736*(hash(seed,801)-.5)));
            let at=j;
            while(at<chain.length-1&&chain[at].x<anchor)at++;
            while(at>1&&chain[at-1].x>anchor)at--;
            const window=margin(chain,at,anchor);
            if(!window)continue;
            const v=L(window.low,window.high,(i+.064+.872*hash(seed,362))/n);
            plant(window,anchor,v,e,seed,main,near,far,counts)
         }
       }else stats.omitted++;
       x+=2.154+.718*salt
    }
 }
 for(const bank of PearlBanks10.banks){
    const parts=Array.from({length:8},(_,i)=>section(bank,i));
    const count={e:bank.e,beds:0,piles:0,rocks:0,palms:0};
    for(const parcel of terraces(bank))seedBank(bank,parcel,parts,count);
    stats.banks.push(count)
 }
 const tri=[0,0,0];
 for(const section of sections){
   for(const [j,t] of section.tiers.entries()){
      const {g,role}=t;
      const rock=t.soil.finish(g,'石簇 · 雨痕',mineral);
      const veg=t.sprays.finish(g,'垂叶 · 蕨与花',foliage);
      tri[role]+=rock+veg;
      section.tiers[j]={g,role,rock,veg}
   }
 }
 stats.triangles={far:tri[2],mid:tri[0],near:tri[0]+tri[1],asset:tri[0]+tri[1]+tri[2]};
 return {root,sections,stats,batch,foliage}
})();
