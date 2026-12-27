// 澜江双堤 · 南风花阶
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
   sh.uniforms.qpLichen={value:lut};sh.uniforms.qpSward={value:islandTextures.grass};
   sh.vertexShader='varying vec3 qpPt;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n qpPt=position;');
   sh.fragmentShader='varying vec3 qpPt; uniform sampler2D qpLichen,qpSward;\n'+sh.fragmentShader.replace('#include <lights_phong_fragment>',`
     {
       vec2 site=vec2(qpPt.x,qpPt.y+.328*qpPt.z);
       vec3 n=texture2D(qpLichen,site*.0281).rgb;
       vec3 grit=texture2D(qpLichen,site*.314).rgb;
       ${lush?`
       vec3 turf=texture2D(qpSward,qpPt.xz*.233+n.xy*.072).rgb;
       vec3 cover=mix(vec3(.423,.59,.443),vec3(.981,.992,.657),smoothstep(.30,.73,n.r+.13*grit.g));
       diffuseColor.rgb*=cover*clamp(turf*3.15+.341,.523,1.574);
       `:`
       vec2 masonry=vec2(qpPt.x*.528,qpPt.y*1.568);
       masonry.x+=fract(13.25*sin(floor(masonry.y)*12.993));
       vec2 cell=floor(masonry);
       float tone=fract(sin(dot(cell,vec2(116.6,33.94)))*457.352);
       vec2 uv=fract(masonry+.019*(grit.xy-.5));
       vec2 line=min(uv,1.-uv);
       vec2 foot=clamp(fwidth(vec2(qpPt.x*.528,qpPt.y*1.568)),.001,.8);
       vec2 joint=1.-smoothstep(vec2(.002,.007),vec2(.009,.023)+foot*.51,line);
       float shadow=max(joint.x*min(1.,.034/foot.x),joint.y*min(1.,.078/foot.y));
       float stain=texture2D(qpLichen,vec2(qpPt.x*.045,qpPt.y*.008)).r;
       float green=smoothstep(.68,.825,n.g*.77+.38*stain+.17*grit.x);
       vec3 brick=mix(vec3(.719,.761,.754),vec3(.563,.693,.413),green);
       diffuseColor.rgb*=brick*(.67+.296*tone+.249*n.b)*(1.-.53*shadow);
       `}
     }
     #include <lights_phong_fragment>`)
 };
 store.set(base,mat);return mat
}

const QuayPlant10=(()=>{
 'use strict';
 const {PI,sin,cos,sqrt,hypot,min,max,abs,floor,ceil}=Math;
 const {group,hash,noise,lerp:L,smooth:S,visibility}=R8;
 const root=group('澜江 · 南风花阶',PearlBanks10.root),sections=[];
 const stats={banks:[],rocks:0,piles:0,palms:0,beds:0,clusters:0,area:0,omitted:0};
 const sides=[-1,1],TAU=2*PI;
 const mix=(p,q,t)=>[L(p[0],q[0],t),L(p[1],q[1],t),L(p[2],q[2],t)];
 const y=(p,h)=>[p[0],h,p[2]],up=(p,h)=>y(p,p[1]+h);
 const tint=(c,f=1)=>new T.Color(c).multiplyScalar(f);
 // A small original shared atlas, with independent alpha-tested branching
 // layers. One UV tile = one plant, never an image of a whole slope.
 function cuttings(g,W,H){
    const w=W/4,h=H/4;
    let seed=617;
    const r=()=>hash(++seed,8914);
    const choose=a=>a[Math.floor(r()*a.length)];
    const line=(x,z,u,v,b,col)=>{
      g.beginPath();g.moveTo(x,z);g.lineTo(u,v);g.strokeStyle=col;g.lineWidth=b;g.stroke()
    };
    const blade=(x,z,theta,l,b,col,curl=0)=>{
       const c=cos(theta),s=sin(theta);
       const add=(i,j)=>[x+c*i-s*j,z+s*i+c*j];
       g.beginPath();g.moveTo(x,z);
       g.bezierCurveTo(...add(l*.26,-b+curl*.4),...add(l*.729,-b*.63+curl*.6),...add(l,curl));
       g.bezierCurveTo(...add(l*.693,b*.713+curl*.6),...add(l*.12,b*.77+curl*.3),x,z);
       g.fillStyle=col;g.fill();
       if(l>41)line(x,z,...add(l*.839,curl*.824),.847,'rgba(224,234,142,.57)')
    };
    const leaf=['#447040','#63863b','#91a956','#4b7e4f','#357249','#8da449','#567b42'];
    const light=['#afbf62','#99bb58','#80af6c','#b8c26b','#76a651'];
    const shade=['#334b2e','#274e36','#50642e','#3e6a34','#2e5834'];
    const flowers=[['#c62c6b','#dd5681','#ff99ad'],['#faba5f','#f49432','#ef611b'],['#fff2c3','#faefd7','#fcce80'],['#aa2868','#d8418d','#f97ea2']];
    function bloom(x,z,pink){
       for(let j=0;j<4;j++)blade(x,z,j*1.573+r()*.43,3+r()*5.46,3.77,choose(pink));
       line(x-1,z,x+1,z,1.76,'#fff5ae')
    }
    for(let id=0;id<16;id++){
       g.save();g.translate(w*(id%4),h*floor(id/4));g.scale(w/384,h/384);
       g.beginPath();g.rect(2,2,380,380);g.clip();g.lineCap='round';
       const kind=id>>2,palette=flowers[id%4];
       if(kind===0||kind===1){
         // Dark twig cores, arching hedge shoots, then sunlit bougainvillea.
         for(let j=0;j<63;j++){
           const f=j/63,x=35+314*r(),v=(x-192)/171;
           const foot=372-46*r(),top=29+79*v*v+r()*108+86*(1-f)+29*sin(8*v+id);
           const X=192+(x-192)*.88,dx=(x-X)*.5+r()*34-17;
           const pt=t=>[L(X,x,t)+dx*sin(PI*t),L(foot,top,t)];
           let last=pt(0);
           for(let i=1;i<=8;i++){
             const t=i/8,p=pt(t);
             line(...last,...p,2.37-1.384*t,'#4b592a');
             for(let d of sides){
               const alpha=1.573+d*(.42+r()*1.34);
               const len=16+r()*29;
               blade(p[0],p[1],-alpha,len,len*.299,choose(f<.25||t<.45?shade:f>.71&&t>.77?light:leaf),r()*6);
             }
             last=p
           }
           if(kind&&f>.525&&r()>.294)for(let i=0;i<15;i++)bloom(x+32*r()-16,top+33*r()-16,palette)
         }
       }else if(kind===2){
          // Creeping fig and firecracker vines: rooted at the top edge.
          for(let j=0;j<34;j++){
             const a=33+318*r(),s=9+13*r(),length=102+241*r(),p=r()*6;
             const point=t=>[a+s*sin(p+t*6),11+t*length];
             let last=point(0);
             for(let i=1;i<=17;i++){
                const t=i/17,q=point(t);line(...last,...q,1.52,'#405b31');
                const l=(22+r()*13)*(1-t*.484);
                for(let d of sides)blade(...q,1.57+d*(.64+.824*r()),l,l*.283,choose(j<12?shade:leaf));
                if(id%2===1&&r()<.136)bloom(q[0],q[1],palette);
                last=q
             }
          }
       }else if(id===12||id===13){
          // A pinna with a bent rachis. Instance it in 3-D frond fans.
          const loc=t=>[22+344*t,185-61*sin(t*PI)+t*t*66];
          for(let j=0;j<31;j++){
             const t=j/31,[x,z]=loc(t),len=(33+74*sin(PI*t)**.7)*(1-.346*t);
             for(let d of sides)blade(x,z,d*(1.183-.44*t)+.33*t,len*(.76+.34*r()),id===12?8.42:14.21,choose(d<0?light:leaf),d*6)
          }
          for(let j=0;j<14;j++)line(...loc(j/14),...loc((j+1)/14),4-j*.172,'#a7a95e')
       }else{
          for(let j=0;j<31;j++){
            const a=-1.57+(r()-.5)*1.8,l=min(104+227*r(),159/max(.01,abs(cos(a))));
            blade(191+44*r()-22,376,a,l,(id===14?.104:.032)*l,choose(j>24?light:j>11?leaf:shade),16*sin(j));
            if(j%6===1&&id===14){
              const x=174+58*r(),z=56+124*r();
              line(194,368,x,z,3.17,'#567337');
              for(let k=0;k<5;k++)blade(x,z-9*k,-1.05-.97*(k%2),33,8,choose(flowers[1]))
            }
          }
       }
       g.restore()
    }
 }
 const atlas=R8.canvasTexture(1536,1536,cuttings,'簕杜鹃 · 龙船花 · 蔓生榕');
 atlas.anisotropy=2;
 const foliage=R8.phong('南风花阶 · 叶群',0xffffff,11,0x1d2418,{map:atlas,alphaTest:.274,vertexColors:true});
 foliage.customProgramCacheKey=()=>'quay10/cuttings';
 foliage.onBeforeCompile=sh=>{
    sh.uniforms.qpWind=waveTime;
    sh.vertexShader='uniform float qpWind;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       vec2 leafXZ=position.xz;
       float gust=sin(dot(leafXZ,vec2(.72,.55))+qpWind*1.183);
       transformed.y+=.035*gust*fract(uv.y*4.);
    `);
    sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       normal*=faceDirection;
    `).replace('#include <opaque_fragment>',`
       outgoingLight+=diffuseColor.rgb*vec3(.067,.093,.046);
       #include <opaque_fragment>`)
 };
 const mineral=R8.finish('澜江 · 叠石与护坡桩',boulders.paint.crag,[.517,.51,.55],3.614,.138,13,0x171713,.68);
 // Static indexed faces, in world metres. Each reach uses at most two
 // active material batches plus two batches for the closest details.
 function batch(){
    const p=[],n=[],rgb=[],uv=[],idx=[];
    const tangent=new V(),normal=new V();
    function quad(a,b,c,d,col,tile=-1){
       const isTri=!d,at=p.length/3;
       tangent.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
       normal.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]).crossVectors(tangent,normal).normalize();
       const flip=tile>=0&&tile!==12&&tile!==13&&((a[0]*12.61|0)&1);
       const pts=isTri?[a,b,c]:[a,b,c,d];
       for(let j=0;j<pts.length;j++){
         const q=pts[j];p.push(...q);
         const planted=tile>=0;
         if(planted){
            uv.push(((tile%4)+((j===0||j===3)!==!!flip?.008:.992))*.25,1-(floor(tile/4)+(j<2?.992:.008))*.25);
            n.push(.29*normal.x,.842,.407*normal.z)
         }else n.push(normal.x,normal.y,normal.z);
         const value=planted&&tile!==12&&tile!==13?(j<2?.66:1.099):1;
         rgb.push(col.r*value,col.g*value,col.b*value)
       }
       idx.push(at,at+1,at+2);if(!isTri)idx.push(at,at+2,at+3)
    }
    function finish(parent,name,mat){
       if(!idx.length)return 0;
       const geo=new T.BufferGeometry();
       for(const [name,a,count] of [['position',p,3],['normal',n,3],['color',rgb,3],['uv',uv,2]])if(a.length)geo.setAttribute(name,new T.Float32BufferAttribute(a,count));
       geo.setIndex(idx);geo.computeBoundingSphere();
       partial9.compress?.(geo);
       R8.draw(parent,geo,mat,name,false);return idx.length/3
    }
    return {quad,finish}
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
 function section(bank,i){
    const x=3670+(i+.5)*147.5,p=bank.center(x,true),z=p.z-22*bank.e;
    const node=group((bank.e<0?'云帆 · 石瀑':'汀兰 · 花屿')+' '+(i+1),root);
    const tiers=['青岩与花阶','近岸叶脉','远岸林带'].map((title,j)=>{
       const g=group(title,node);
       // The far switch exactly follows the bank's own 147.5 m chunks.
       if(j!==1)visibility(g,x,p.y-5,z,j===0?517:1850,j===0?0:517);
       else visibility(g,x,p.y-5,z,158);
       return {g,soil:batch(),sprays:batch()}
    });
    const s={x,z,i,e:bank.e,node,tiers};sections.push(s);return s
 }
 const widthStats=[0,0,0,0];
 function strips(bank,chain,build){
    const e=bank.e;
    let i=1,x=chain[0].x+.547,last=chain.at(-1).x-.547;
    const cut=(a,b,x,t)=>{
       const r={x};for(const k of ['l','h','y','t','lo','hi','ly','uy'])r[k]=L(a[k],b[k],t);
       return r
    };
    while(x<last-.89){
       const station=x;
       const salt=hash(Math.round(x*11),e*499);
       const boundary=3670+147.5*(1+floor((x-3670)/147.5));
       let end=min(last,boundary,x+4.512+salt*3.211);
       if(last-end<1.9&&last<=boundary)end=last;
       if(end-x<1.27){x=end;continue}
       const cells=[];
       while(chain[i]&&chain[i].x<=x)i++;
       for(let j=i;j<chain.length&&chain[j-1].x<end;j++)cells.push([chain[j-1],chain[j]]);
       const read=(pair,x)=>cut(pair[0],pair[1],x,(x-pair[0].x)/(pair[1].x-pair[0].x));
       const A=read(cells[0],x),B=read(cells.at(-1),end),span=end-x;
       // Keep a convex footprint, shrunk to the most restrictive inner
       // row on each side. Every corner and every triangle stays inside
       // the banks, including where the street and the ramp bend apart.
       let left=.356,right=.356;
       for(const [a,b] of cells){
          const dl=(b.l-a.l)/(b.x-a.x),dh=(b.h-a.h)/(b.x-a.x);
          for(let u of [max(x,a.x),min(end,b.x)]){
             const r=(u-x)/span;
             left=max(left,a.l+(u-a.x)*dl-L(A.l,B.l,r)+.381*hypot(1,dl));
             right=max(right,L(A.h,B.h,r)-a.h-(u-a.x)*dh+.381*hypot(1,dh))
          }
       }
       const w=min(A.h-A.l,B.h-B.l)-left-right;
       if(w<.391){stats.omitted++;x=end;continue}
       const range=(u,v)=>L(A.l,B.l,u)+left+v*(L(A.h-A.l,B.h-B.l,u)-left-right);
       const point=(u,v,h)=>[station+clamp(u,0,1)*span,h,e*range(clamp(u,0,1),clamp(v,0,1))];
       // Match the actual A-B-C, A-C-D diagonal, not a bilinear patch.
       function skin(u,v,far=false){
          const xx=station+span*u;
          let ii=0;while(ii+1<cells.length&&cells[ii][1].x<xx)ii++;
          const [a,b]=cells[ii],t=(xx-a.x)/(b.x-a.x),z=range(u,v);
          const l=far?'lo':'l',h=far?'hi':'h',lo=far?'ly':'y',hi=far?'uy':'t';
          const lower=L(a[l],b[l],t),upper=L(a[h],b[h],t);
          return z<L(a[l],b[h],t)?
             L(a[lo],b[lo],t)+(z-lower)*(b[hi]-b[lo])/(b[h]-b[l]):
             L(a[hi],b[hi],t)+(z-upper)*(a[hi]-a[lo])/(a[h]-a[l])
       }
       const height=skin(.5,1)-skin(.5,0);
       const limit=u=>L(A.t,B.t,u)-.308;
       widthStats[w<2?0:w<5?1:w<10?2:3]++;
       stats.area+=span*hypot(w,height);
       build({point,skin,w,height,span,limit,x,e});
       x=end
    }
 }
 // Bundled reeds, clipped ledges and split gneiss are not standable.
 // All of their faces are inset from both existing safety rails.
 function garden(bay,section,counts){
    const {point:P,skin:Y,w,height:h,span,x,e,limit}=bay;
    const [main,near,far]=section.tiers;
    const H=hash(floor(x*27),e*115),d=hypot(w,h),north=e<0;
    const gust=noise(x*.023,e*14.17),weather=noise(x*.009,e*123.17);
    const salt=(x*412|0)^e*7619;
    let seed=0;const rnd=()=>hash(++seed,salt);
    const steep=h>w*.842;
    const count=min(6,max(1,ceil(d/(5.037+gust*1.131))));
    const cadence=noise(x*.018+19,e*33.6);
    const limestone=north?[0x938877,0x796e60,0x8b8874,0xa09980]:[0xaa9171,0x998772,0x7b7b62,0xb5a17b];
    const greens=north?[0x467349,0x315e42,0x738443,0x536e3e]:[0x839441,0x659344,0x336947,0x52824c];
    const shadow=0x354330;
    const colorPick=list=>list[floor(rnd()*list.length)];
    // One projecting, capped sill. Its rear edge dies into the incline;
    // the outer face runs down into the existing stone, never a floating
    // retaining box. X and v are independently kept in [0,1].
    function sill(index){
       const band=1/count,phase=index*2.67+e*3.8;
       const wave=.198*sin(.071*x+phase)+.102*cos(.142*x-.96*phase);
       const k=(index+.51+wave)/count;
       const depth=min((.193+.093*weather)*band,(.74+1.023*rnd())/w);
       const from=max(.012,k-depth*.86),to=min(.987,k+depth*.54);
       const r=(to-from)*w;
       const A=.002+.024*rnd(),B=.998-.024*rnd();
       const toe=max(.003,from-depth*(.337+.532*weather));
       const c=tint(colorPick(limestone),.743+.292*rnd());
       const tilt=.244*sin(x*.143+phase);
       const root=u=>min(limit(u)-.098,Y(u,to)+.145+tilt*(u-.5));
       const pieces=[A,L(A,B,.44+.158*rnd()),B].map(u=>{
          const top=root(u),front=P(u,from,top),back=P(u,to,top);
          return {u,front,back,low:P(u,toe,Y(u,toe)-.292)}
       });
       if(abs(pieces[1].front[1]-L(pieces[0].front[1],pieces[2].front[1],(pieces[1].u-A)/(B-A)))<.125)pieces.splice(1,1);
       for(let i=1;i<pieces.length;i++){
          const a=pieces[i-1],b=pieces[i];
          main.soil.quad(a.low,b.low,b.front,a.front,c);
          main.soil.quad(a.front,b.front,b.back,a.back,tint(shadow,.876));
          const ledge=tint(north?0xb99f77:0xddbf88,.955);
          main.soil.quad(a.back,b.back,up(b.back,-.481),up(a.back,-.481),c);
          const face=q=>P(q.u,max(.0002,from-.052/w),q.front[1]+.037);
          near.soil.quad(face(a),face(b),up(face(b),-.156),up(face(a),-.156),ledge);
          const t=P(a.u,from+.127*(to-from),a.front[1]+.044),v=P(b.u,from+.127*(to-from),b.front[1]+.044);
          near.soil.quad(face(a),face(b),v,t,ledge)
       }
       for(const a of [pieces[0],pieces.at(-1)])main.soil.quad(a.low,a.front,a.back,up(a.back,-.34),c);
       const green=tint(colorPick(greens),.85+.37*rnd());
       const flame=noise(x*.031-17.27,e*36.1+index*.62)>.657;
       const density=noise(x*.037,index*5.41+e*.937);
       const bough=max(.53,min(2.84,d*band*(.352+.273*gust)));
       const flowers=density>.583&&cadence>.297;
       const flower=4+(north?(H>.64?3:0):(H>.72?2:1));
       const leaf=floor(4*rnd());
       // A bank of foliage: an inclined ground layer and several opposing
       // fans sharing the same root line, with independent peaks.
       const spread=.44+.56*rnd()**2;
       function sprig(mesh,v,tilt,width,high,tile,bias){
          const X=(.44+.158*H)*(1-width)+.5*width+bias;
          const u0=max(A-.009,X-width*.5),u1=min(B+.009,X+width*.5);
          const cv=clamp(v+tilt,0,1);
          const foot=u=>P(u,v,root(u)-.063);
          const tip=(u,q)=>P(u,cv,min(limit(u),root(u)+high*q));
          const a=foot(u0),b=foot(u1),c=tip(u1,.899+rnd()*.231),d=tip(u0,.937+.156*rnd());
          mesh.quad(a,b,c,d,tint(0xf1f8c7,.76+.42*spread),tile)
       }
       const v=L(from,to,.35);
       sprig(main.sprays,v,-min(v*.83,.536/w),1,bough,flowers?flower:leaf,0);
       sprig(main.sprays,L(from,to,.81),min(.937-to,.76/w),.96,bough*1.193,leaf,0);
       sprig(main.sprays,v,(to-from)*.376,.698,bough*(1.151+.88*spread),flowers?flower:flame?14:leaf,.155-rnd()*.31);
       // Fall-away cascades hang just in front of a closed stone face.
       if(h>1.46&&(density>.278||steep)){
          const q=max(.001,toe-min((.277+weather*.22)*band,1.531/w)),u=.003+.023*rnd(),b=.997;
          const foot=t=>P(t,q,max(Y(t,q)-.134,root(t)-bough*1.446));
          const tip=t=>P(t,from,root(t)+.215);
          main.sprays.quad(foot(u),foot(b),tip(b),tip(u),tint(0xd1e1b6),8+(flowers?3:2))
       }
       for(let j=0;j<3;j++){
          const side=j===0?-.222:j===1?.222:0;
          const u=L(A,B,.25+j*.24),q=P(u,v,root(u)+.05);
          sprig(near.sprays,v,(rnd()-.5)*min(.628,.67/w),.394,bough*(.791+.729*rnd()),j===1&&flame?14:15,side);
          if(rnd()>.5)continue;
          const ax=min(.193,1.14/span),dv=min(v*.91,(1-v)*.88,.536/w);
          near.sprays.quad(P(u-ax,v-dv,q[1]-.117),P(u+ax,v+dv,q[1]-.117),
            P(u+ax,v+dv,min(limit(u+ax),q[1]+bough*1.144)),P(u-ax,v-dv,min(limit(u-ax),q[1]+bough)),tint(0xe6eeaf),flowers?flower:leaf)
       }
       // A second swathe grows from the toe, not the coping. It obscures
       // the staggered joints in some bays; elsewhere the stone is exposed.
       const basal=max(.002,toe-min(.181*band,.989/w)),day=hash(salt,index*311);
       function understory(out,u0,u1,z,dx,h,tile){
          const p=u=>P(u,z,Y(u,z)-.071),a=p(u0),b=p(u1);
          const leaf=(u,q)=>P(u,max(.001,z-dx),min(limit(u),Y(u,z)+q*h));
          out.quad(a,b,leaf(u1,.81+.34*day),leaf(u0,1.06-.23*day),tint(0xd5e4ba,.891+day*.227),tile)
       }
       if((density>.22||steep)&&day>.09){
          const grass=day>.72&&flame?14:day<.64?leaf:15;
          const h=bough*(.634+.431*day);
          understory(main.sprays,.003,.996,basal,.216/w,h,grass);
          understory(main.sprays,.012+.288*day,.97-.33*(1-day),L(basal,toe,.461),-.257/w,h*1.284,leaf)
       }
       if(day>.246){
          for(let j=0;j<3;j++){
            const u=.17+.32*j,ht=.63+.57*hash(index*65+j,salt);
            const z=L(basal,toe,.24+.24*j);
            understory(near.sprays,u-.161,u+.171,z,.33/w,ht,day>.74&&j===1?14:15);
            // Fan of individual, folded, tapered sword leaves.
            const base=P(u,z,Y(u,z)-.081);
            for(let n=0;n<2;n++){
              const t=2.41*n+j+day*5.,r=.182+.416*hash(j+n,salt);
              const tip=(a,b,q)=>P(u+cos(q)*r*a/span,z+sin(q)*r*a/w,base[1]+ht*b);
              const a=tip(.682,.603,t-.207),b=tip(.682,.621,t+.207),end=tip(1.34,.741+.252*cos(t),t);
              near.soil.quad(base,a,end,b,tint(n===0?0x5d8b49:0x80ad52,.88+.19*day))
            }
          }
       }
       // Free-growing shrubs soften the side joints of neighbouring
       // pockets on the steeper parts. The top still peels off the bank
       // along the original grade; the foot is buried just below it.
       if(steep&&d>3.22){
          const lower=max(.001,k-.528*band),upper=min(.992,k+(.42+.38*gust)*band);
          const vine=(a,b,c)=>{
             const foot=u=>P(u,lower,Y(u,lower)-.091);
             const top=u=>P(u,upper,min(limit(u),Y(u,upper)+.35+.54*day));
             main.sprays.quad(foot(a),foot(b),top(b),top(a),tint(0xc4d7b7,.92+day*.13),c)
          };
          vine(.002,.417+.39*gust,index%4);vine(.45+.189*day,.998,flowers?11:8);
       }
       // Far bank representation has no ramp: project both endpoints to
       // the far deck so the green silhouette cannot hover over a cut.
       const corner=(u,q)=>P(u,q,Y(u,q,true)+.122);
       const p0=corner(A,from),p1=corner(B,from),q0=corner(A,to),q1=corner(B,to);
       const l=up(p0,bough*.916),r1=up(p1,bough);
       far.soil.quad(p0,p1,r1,l,green);
       far.soil.quad(l,r1,q1,q0,tint(green,1.062));
       counts.beds++;stats.beds++;
       if((index+1)%2===1&&r>.5&&rnd()>.332)piles(pieces,from,to);
       if(density>.331)rocks(k,from,to,root);
       if(w>5.78&&index===0&&d>=8.8&&H>.452&&cadence>.242)fan(.465,k,bough,root);
    }
    // Paired hardwood casings, recessed shadow and pale coping.
    function piles(row,front,to){
       const L=row[0],R=row.at(-1),shade=tint(0x67462e),top=tint(0xc49b62);
       const dv=min(.123/w,front*.73);
       for(const u of [L.u+.042,R.u-.042]){
         const u0=u-.093/span,u1=u+.093/span,v=front-dv;
         const h=Y(u,to)+.242,lo=Y(u,v)-.196;
         const a=P(u0,v,h),b=P(u1,v,h),c=P(u1,front,h),d=P(u0,front,h);
         near.soil.quad(y(a,lo),y(b,lo),b,a,shade);
         near.soil.quad(y(a,lo),y(d,lo),d,a,shade);near.soil.quad(y(b,lo),y(c,lo),c,b,shade);
         near.soil.quad(a,b,c,d,top);near.soil.quad(up(a,.003),up(b,.003),up(b,-.078),up(a,-.078),top);
         counts.piles++;stats.piles++
       }
    }
    function rocks(k,from,to,root){
       const u=.235+.53*rnd(),v=max(.054,from-min(.212/count,.93/w));
       const size=min(span*.306,w*.411,1.123+1.654*rnd());
       const r=min(.224,size*1.21/span),t=min(.91*min(v,1-v),size*.781/w);
       const dx=min((weather-.45)*.494*r,u-r),a=.35+rnd()*2,h=min(limit(u)-.21,root(u)+size*(.622*rnd()+.076),Y(u,v)+size*(1.46+.44*gust));
       const stone=tint(colorPick(limestone),.77+.36*rnd());
       const ring=[],rockMesh=hash(salt,floor(k*341))<.35?near.soil:main.soil;
       for(let i=0;i<6;i++){
          const q=TAU*i/6+a,c=cos(q),s=sin(q),rr=.72+.272*rnd();
          const x=u+c*rr*r,z=v+t*s*rr,X=u+dx+c*r*(.52+.216*gust),Z=v+t*(s*.657-.122);
          const base=min(Y(x,z)-.32,h-.214);
          ring.push([P(x,z,base),P(x,z,L(base,h,.673)),P(X,Z,min(limit(X),h+size*(.31*c*(weather*2-1)+.126*s)))])
       }
       // Flatter companion at the foot of a broken block. The shelf
       // between the two rocks is a natural place for a tuft of sedge.
       if(size>.625){
          const off=u<.5?.22:-.22;
          const z0=max(.02,v-.55*t),u0=u+off;
          const radius=min(.173,size*.46/span),d=min(z0*.73,t*.53);
          const level=Y(u0,z0)+size*.297;
          const stonelet=(a,top)=>{const q=u0+radius*cos(a)*(top?.716:1),v=z0+d*sin(a)*(top?.72:1);
             return P(q,v,top?level+sin(a)*.109:Y(q,v)-.192)};
          for(let j=0;j<4;j++){
             const a=j*TAU/4,b=a+TAU/4;
             near.soil.quad(stonelet(a,false),stonelet(b,false),stonelet(b,true),stonelet(a,true),tint(stone,.88));
             near.soil.quad(stonelet(a,true),stonelet(b,true),P(u0,z0,level+.09),null,tint(stone,1.31))
          }
       }
       for(let i=0;i<6;i++){
          const [a,b,c]=ring[i],[d,e,f]=ring[(i+1)%6];
          rockMesh.quad(a,d,e,b,tint(stone,.835));rockMesh.quad(b,e,f,c,tint(stone,.8+.28*rnd()));
          rockMesh.quad(c,f,P(u,v,h+.071),null,tint(stone,1.191));
          if(i%2===0){
             const q=mix(b,c,.916),l=mix(e,f,.867);
             near.soil.quad(c,f,l,q,tint(0xa5a684,.86))
          }
       }
       counts.rocks++;stats.rocks++
    }
    function fan(u,v,h,root){
       const foot=P(u,v,root(u)-.117),height=min(h+2.76+rnd()*1.91,limit(u)-foot[1]-.946);
       if(height<2.236)return;
       const p=up(foot,height),a=.337,b=min(v*.734,(1-v)*.734,2.41/w);
       const color=tint(0x735639);
       for(let j=0;j<4;j++){
         const trunk=(i,y,r)=>P(u+r/span*cos(TAU*i/4),v+r/w*sin(TAU*i/4),y);
         main.soil.quad(trunk(j,foot[1],.127),trunk(j+1,foot[1],.127),trunk(j+1,p[1],.079),trunk(j,p[1],.079),color)
       }
       for(let j=0;j<21;j++){
          const t=j*2.4,c=cos(t),s=sin(t),z=L(p[1]-1.14,p[1]+.881,j/21);
          const leaf=(l,swing,h)=>P(u+a*(l*c-swing*s),v+b*(l*s+swing*c),h);
          const mesh=j%2===0?near:main;
          mesh.sprays.quad(leaf(0,-.212,p[1]-.269),leaf(1.219,-.476,z-.356),leaf(1.219,.476,z+.436),leaf(0,.212,p[1]+.236),tint(0xe6efca,.728+.36*rnd()),j%2?12:13)
       }
       stats.palms++;counts.palms++
    }
    for(let index=0;index<count;index++){
       const f=hash(index+31,salt),vary=sin(index*.91+x*.0721);
       if(count>1&&f<.085+.136*gust&&vary>.09)continue;
       sill(index);stats.clusters++
    }
 }
 for(const bank of PearlBanks10.banks){
    const parts=Array.from({length:8},(_,i)=>section(bank,i));
    const count={e:bank.e,beds:0,piles:0,rocks:0,palms:0};
    for(const parcel of terraces(bank))strips(bank,parcel,bay=>{
       const i=min(7,max(0,floor((bay.x-3670)/147.5)));
       garden(bay,parts[i],count)
    });
    stats.banks.push(count)
 }
 stats.widthStats=widthStats;
 const tri=[0,0,0];
 for(const section of sections){
   for(const [j,t] of section.tiers.entries()){
      const g=t.g;
      const rock=t.soil.finish(g,'石级 · 护坡桩',j===2?R8.plain:mineral);
      const veg=t.sprays.finish(g,'垂花 · 斜植',foliage);
      tri[j]+=rock+veg;
      section.tiers[j]={g,rock,veg}
   }
 }
 stats.triangles={far:tri[2],mid:tri[0],near:tri[0]+tri[1],asset:tri[0]+tri[1]+tri[2]};
 return {root,sections,stats}
})();
