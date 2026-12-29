// 晴川东岸 · 双鱼花谷. Two independent curved footprints taper into the
// southern gardens. Cross-sections drive the real floor boundaries, terrace
// rails, curtain walls, roof lattice and the street-spanning garden walks.
const Qingchuan10=(()=>{
 'use strict';
 const {sin,cos,sqrt,hypot,abs,min,max,PI,exp,floor,ceil}=Math;
 const {hash,lerp:L,brushed:alloy,travertine:marble,plain,oak,luminous:lamp,softGlass:clear}=R8;
 const tau=2*PI,sides=[-1,1];
 const limestone=0xd5d4c9,bronze=0xbd925b,graphite=0x264b4b,green=0x497247,ivory=0xffedc8,blue=0x9cdddf;
 function init(o){
    const sign=o.index?-1:1;
    o.leaf=sign;
    const limits=[];
    // A concave face on the boulevard, a convex outer shoulder. The
    // concavity deepens across the middle; the upper floors step back.
    function section(v,k){
       const h=o.rz-k*2.82,t=clamp(v/h,-1,1);
       const a=o.rx-1.6;
       const end=sqrt(max(0,1-t*t));
       const head=sin((1+t)*PI*.5);

       const bend=(sign>0?-.38:.29);
       const tail=-9.6*t+sign*5*t*t;
       let inner=-a*(1-.132*abs(t))*(1-t**4)**.385+tail*(1-end)+
          36*exp(-((t-bend+.31*sign)**2)/.154)*end+5.9*k*end;
       // The neck at the central park is sculpted independently of the
       // bulging west wing. Neither volume crosses the 48 m right of way.
       inner+=max(0,24*exp(-((t-.07*sign)**2)/.097))*head;
       inner=min(inner,inner*(1-.03*end));
       const outer=(a-7.02*k)*end*(.918+.083*cos(2.1*t+.43*sign))+.031*t*a+tail*(1-end);
       for(const d of o.doors){
          const delta=abs(v-d.offset);
          const f=1-R8.smooth(d.width/2+.51,d.width/2+14.5,delta);
          const gate=d.width>12?-o.rx+27:-o.rx+21;
          inner=L(inner,gate+(k>2?(k-2)*4:0),f)
       }
       const l=sign>0?inner:-outer,r=sign>0?outer:-inner;
       return [min(l,r),max(l,r)]
    }
    for(let k=0;k<=o.levels;k++){
       const h=o.rz-k*1.631;
       const vs=Array.from({length:97},(_,i)=>-h*cos(PI*i/96));
       for(const d of o.doors)for(const j of sides){
          vs.push(d.offset+j*d.width*.5);
          vs.push(d.offset+j*(d.width*.5+.5))
       }
       const a=vs.sort((a,b)=>a-b).filter((z,i,a)=>!i||z-a[i-1]>.001);
       const rows=a.map(v=>[...section(v,k),v]);
       const span=z=>{
          if(z< -h||z>h)return [1e3,-1e3];
          let i=0,j=rows.length-1;
          while(j-i>1){const k=(i+j)>>1;if(rows[k][2]>z)j=k;else i=k}
          const p=rows[i],q=rows[j],t=(z-p[2])/(q[2]-p[2]);
          return [L(p[0],q[0],t),L(p[1],q[1],t)]
       };
       const has=(x,z,r=0)=>{
          if(abs(z)>h+r)return false;
          const a=span(clamp(z,-h,h));
          return x>=a[0]-r&&x<=a[1]+r
       };
       const path=[...rows.map(a=>[a[1],a[2]]),...rows.slice().reverse().map(a=>[a[0],a[2]])];
       limits.push({k,h,rows,path,span,has})
    }
    o.frames=limits;
    // Doors on street level sit under a real soffit. The four corner
    // parcels are landscaped outdoor courts beneath the overhang.
    for(const c of o.units){
       const u=(c.x-o.x)*sign,v=c.z-o.z;
       if(abs(u)<10){if(v< -45&&!o.index)o.town.mall.gate=c;continue}
       c.garden=abs(v)>35||u<0;
       if(!c.garden)continue;
       const s=Math.sign(v),dz=abs(v)>35?-s*8:0;
       const cx=c.x-Math.sign(u)*sign*(abs(v)>35?9.5:7);
       const cz=c.z+dz;
       c.pavilion={x:cx,z:cz,rx:min(12.5,c.rx-6),rz:min(7.8,c.rz-7.7)}
    }
    for(let j=0;j<o.town.mall.links.length;j++){
       const b=o.town.mall.links[j],d=o.doors[j],row=limits[1].span(d.offset);
       if(o.index)b.l=b.p=o.x+row[1];else b.r=b.end=o.x+row[0];
       b.rx=(b.r-b.l)/2;b.x=(b.l+b.r)/2
    }
 }
 function walls(o,k){
    const a=o.frames[k+1],p=o.ys[k+1];
    for(const s of sides)for(let i=1;i<a.rows.length;i++){
       const ax=s>0?1:0;
       const A=a.rows[i-1],B=a.rows[i],x=A[ax],z=A[2],X=B[ax],Z=B[2];
       const v=(z+Z)*.5;
       const d=o.doors.find(d=>k===d.floor&&s===-o.leaf&&abs(v-d.offset)<d.width*.5);
       if(d)continue;
       const gate=s===o.leaf&&k>=1&&abs(v)<6.38;
       if(!gate)block(o.x+(x+X)*.5,o.z+v,.156,hypot(z-Z,x-X)+.019,Math.atan2(X-x,Z-z)/rad,p,p+6.39,'glass')
    }
    if(k===0)return;
    // Parapets at the actual outer edge of the setback.
    const r=o.frames[k];
    for(let i=0;i<r.path.length;i++){
       const [x,z]=r.path[i],[X,Z]=r.path[(i+1)%r.path.length];
       const d=o.doors.find(a=>a.floor===k&&o.leaf*(x+X)<0&&abs((z+Z)/2-a.offset)<a.width*.5);
       if(d)continue;
       block(o.x+(x+X)/2,o.z+(z+Z)/2,.13,hypot(x-X,z-Z)+.017,Math.atan2(X-x,Z-z)/rad,p-.12,p+1.17,'rail')
    }
 }
 function wells(o){
    // The east court has an oculus and two smaller gardens. The west wing
    // is a promenade of three offset salons around an elongated void.
    return o.index?[[6,-6,24,30,'oval'],[43,28,15.5,13,'roundrect'],[-42,-30,14,14,'oval'],[35,-37,11,12,'oval']]:
      [[-3,1,30,28,'oval'],[-47,34,16,16,'oval'],[44,-26,14,17,'oval'],[42,33,16,11.5,'roundrect']]
 }
 function cores(o,vertical){
    for(const i of [1,7,o.index?3:5])vertical(o,o.units[i])
 }
 // Lay out boutiques tangentially, with full clearances to the curving
 // glazing and to each other. Unlet spans are promenades overlooking trees.
 function stores(o,k,put){
    const {leaf:s}=o,frame=o.frames[k+1],zone=o.programme[k+1];
    const boxes=[];
    function tryShop(x,z,a,W,D){
       const c=cos(a),t=sin(a),u=x-t*D/2,v=z-c*D/2;
       const rx=(abs(c)*W+abs(t)*D)*.5,rz=(abs(c)*D+abs(t)*W)*.5;
       const fit=(b,d)=>abs(b.x-u)<rx+b.rx+d&&abs(b.z-v)<rz+b.rz+d;
       if(o.cores.some(p=>fit(p,3.15))||o.holes.some(p=>fit(p,3.45))||boxes.some(p=>fit(p,2.12)))return false;
       if(o.doors.some(d=>d.floor===k&&u*s<0&&abs(v-d.offset)<rz+d.width/2+2.3))return false;
       if(u*s>45&&abs(v)<rz+7) return false;
       for(let j of sides)for(let i of [-1,0,1])if(!frame.has(u+j*rx,v+i*rz,-1.02)||abs(v+i*rz)>frame.h-1.16)return false;
       const code=zone[(boxes.length>>2)%2][boxes.length%4];
       put(o,k+1,o.x+x,o.z+z,W,D,a,code);
       boxes.push({x:u,z:v,rx,rz});return true
    }
    for(let v of sides){
       const angle=v>0?PI:0;
       for(let j of [1,-1,2,-2,3,-3,4,-4]){
          const x=j*15.57;
          for(let z=frame.h-12;z>=25;z-=2.6)if(tryShop(x,v*z,angle,14.95,9.6))break
       }
    }
    for(let u of sides)for(let j of [-1,1,-2,2,-3,3]){
       const angle=u>0?-PI/2:PI/2;
       for(let x=o.rx-13;x>30;x-=2.71)
          if(tryShop(u*x,j*15.5,angle,14.66,10.2))break
    }
    for(let i=0;i<32;i++){
       const a=tau*i/32;
       for(let r of [51,61,42])if(tryShop(r*sin(a),r*cos(a),a+PI,12.31,9.4))break
    }
 }
 function edges(o,k,m){
    const p=o.frames[k].path,y=k*6.4;
    for(let i=0;i<p.length;i++){
       const [x,z]=p[i],[X,Z]=p[(i+1)%p.length];
       const span=(b,t,c,mat)=>m.face([x,y+b,z],[X,y+b,Z],[X,y+t,Z],[x,y+t,z],c,mat);
       span(-.47,.005,limestone,marble);
       span(-.99,-.468,limestone,plain);
       span(-1.12,-.99,bronze,alloy);
       span(-1.22,-1.12,ivory,lamp)
    }
 }
 // A prismatic screen with a view into the gardens behind it.
 const glass=R8.phong('晴川 · 低铁弯玻璃',0xb2dfdf,109,0xacd8dd,{transparent:true,depthWrite:false,opacity:.235});
 glass.userData.islandLight=true;
 glass.customProgramCacheKey=()=>'qingchuan-glass';
 glass.onBeforeCompile=sh=>{
    sh.uniforms.qcEvening=nightMix;
    sh.fragmentShader='uniform float qcEvening;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 v=normalize(vViewPosition);
      float fres=pow(1.-abs(dot(normal,v)),2.7);
      vec3 r=inverseTransformDirection(reflect(-v,normal),viewMatrix);
      vec3 sky=mix(vec3(.022,.115,.118),vec3(.35,.61,.75),smoothstep(-.22,.24,r.y));
      vec3 pale=mix(sky,vec3(.95,.79,.55),.17);
      float distant=smoothstep(24.,112.,length(vViewPosition));
      outgoingLight=.29*outgoingLight+mix(pale,vec3(.056,.163,.211),qcEvening);
      outgoingLight=mix(outgoingLight,mix(vec3(.012,.063,.081),vec3(.055,.151,.184),fres)*(1.-.58*qcEvening),distant*.714);
      diffuseColor.a=.253+.327*fres+.414*distant;
      #include <opaque_fragment>`)
 };
 function decorate(o,g,m,k,far){
    const p=o.frames[k+1],y=k*6.4;
    const railing=o.frames[k];
    for(const s of sides){
       const ax=s>0?1:0;
       let since=0;
       for(let i=1;i<p.rows.length;i++){
          const A=p.rows[i-1],B=p.rows[i],x=A[ax],z=A[2],X=B[ax],Z=B[2];
          const v=(z+Z)/2,u=(x+X)/2;
          const portal=o.doors.some(d=>k===d.floor&&s===-o.leaf&&abs(v-d.offset)<d.width*.5);
          const gate=s===o.leaf&&k>=1&&abs(v)<6.38;
          const beam=(a,b,c,t)=>m.face([x,y+a,z],[X,y+a,Z],[X,y+b,Z],[x,y+b,z],c,t);
          beam(5.39,6.31,limestone,marble);
          beam(5.18,5.39,bronze,alloy);
          if(!portal&&!gate)beam(.08,5.197,far?0x43818a:blue,far?plain:glass);
          const d=hypot(X-x,Z-z);since+=d;
          if(!far&&since>2.15&&!portal&&!gate){
             since=0;
             m.panel(x,y+2.646,z,.101,5.263,.117,graphite,alloy);
             m.panel(x+.043*s,y+2.646,z,.044,5.178,.058,bronze,alloy)
          }
       }
    }
    for(let i=0;i<railing.path.length;i++){
       const [x,z]=railing.path[i],[X,Z]=railing.path[(i+1)%railing.path.length];
       const mid=(z+Z)*.5;
       if(o.doors.some(d=>k===d.floor&&o.leaf*x<0&&abs(mid-d.offset)<d.width*.5))continue;
       const beam=(a,b,c,t)=>m.face([x,y+a,z],[X,y+a,Z],[X,y+b,Z],[x,y+b,z],c,t);
       if(k>0){
          beam(.33,1.14,blue,far?plain:glass);beam(1.115,1.18,bronze,alloy)
       }else beam(.45,1.17,limestone,plain);
       beam(-.02,.424,limestone,marble);
       beam(.418,.498,ivory,lamp);
       if(far)continue;
       const center=(x+X)*.5;
       const v=clamp(mid,-p.h+.1,p.h-.1),c=p.span(v);
       const d=o.leaf*center>0?o.leaf>0?c[1]:c[0]:o.leaf>0?c[0]:c[1];
       if(abs(center-d)>1.62&&abs(mid)>8){
          const side=Math.sign(d-center),dx=side*min(2.46,abs(d-center)*.53);
          m.face([x,y+.24,z],[X,y+.24,Z],[X+dx,y+.24,Z],[x+dx,y+.24,z],green,plain);
          GalleriaGarden10.bed(g,[x,y+.433,z],[X,y+.433,Z],[x+dx,y+.418,z],i*127+83*k,
             k?.818:.794,k===2&&i%3===0,i%4!==3)
       }
    }
 }
 // A continuous planted roof. The two opposite spines shade a path
 // and dip towards the inner park. The entire translucent canopy is
 // sampled at its real height for jet landings, including the seams.
 // The silver fins follow a twisted grid. Continuous lofted rows share
 // vertices at both ends; unlike offsetting the bounding rectangle, this
 // leaves no corners hanging outside the glass. The two courts have
 // different spans, glass structures and peak elevations.
 const skylight=R8.phong('晴川 · 珠灰玻璃',0xffffff,82,0x303734,{vertexColors:true,transparent:true,opacity:.49,depthWrite:false});
 skylight.userData.hasShopFill=skylight.userData.islandLight=true;
 skylight.customProgramCacheKey=()=>'qingchuan/roof-light';
 skylight.onBeforeCompile=sh=>{
    sh.uniforms.duskQC=nightMix;sh.uniforms.veilQC={value:lut};
    const io='varying vec3 qiLocal;\n';
    sh.vertexShader=io+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n qiLocal=position;');
    sh.fragmentShader=io+'uniform float duskQC;uniform sampler2D veilQC;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 viewQC=normalize(vViewPosition);
       vec3 glintQC=inverseTransformDirection(reflect(-viewQC,normal),viewMatrix);
       float altitudeQC=inverseTransformDirection(viewQC,viewMatrix).y;
       float outerQC=smoothstep(-.14,.19,altitudeQC);
       float fresQC=pow(1.-abs(dot(normal,viewQC)),2.3);
       float reflectionQC=texture2D(veilQC,glintQC.xz*.523).r;
       float loomQC=.748+.112*sin(qiLocal.x*.272+qiLocal.z*.167)+.12*reflectionQC;
       vec3 tintQC=mix(vec3(.024,.11,.107),vec3(.28,.509,.607),smoothstep(.08,.74,glintQC.y));
       outgoingLight=(.56*diffuseColor.rgb+.44*tintQC)*loomQC*(1.-.72*duskQC);
       outgoingLight+=vec3(.227,.446,.434)*duskQC*(.24+.36*fresQC);
       outgoingLight+=vec3(.37,.411,.427)*fresQC;
       diffuseColor.a=mix(.149,.87,outerQC)+.075*fresQC;
       #include <opaque_fragment>`)
 };
 const planted=R8.phong('晴川 · 屋顶草坡',0xffffff,7,0x141810,{vertexColors:true});
 planted.userData.hasShopFill=planted.userData.islandLight=true;
 planted.customProgramCacheKey=()=>'qingchuan/garden';
 planted.onBeforeCompile=sh=>{
    sh.uniforms.duskQC=nightMix;sh.uniforms.fernQC={value:lut};
    const io='varying vec3 qiLocal;\n';
    sh.vertexShader=io+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n qiLocal=position;');
    sh.fragmentShader=io+'uniform float duskQC;uniform sampler2D fernQC;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 pQC=qiLocal.xz;
       float frondQC=texture2D(fernQC,pQC*.367).g;
       float turfQC=texture2D(fernQC,pQC*.031).b*.69+texture2D(fernQC,pQC*.094).r*.31;
       vec3 aQC=mix(vec3(.035,.106,.041),vec3(.22,.40,.091),smoothstep(.24,.79,turfQC));
       outgoingLight=(.47+.92*frondQC)*aQC*(1.-.767*duskQC)+.22*outgoingLight;
       #include <opaque_fragment>`)
 };
 function crown(o,m,mode){
    const H=o.H,far=mode===0,west=!!o.index,top=o.frames.at(-1);
    if(mode>1)return;
    const rows=top.rows,nx=36,nz=rows.length-1;
    const canopy=(i,j)=>{
       const [l,r,z]=rows[j],v=z/top.h;
       // Lines of latitude are shifted together, leaving their ordering intact.
       const u=i/nx*2-1;
       const d=(1-u*u)*(.073*sin(3.7*v+.54)+.046*v);
       const x=L(l,r,(1+u+d)*.5);
       const wide=max(0,(1-u*u)*(1-v*v));
       const a=west?exp(-2.86*((u+.22)**2+(v-.24)**2)):exp(-1.91*((u-.11)**2+(v+.145)**2));
       const b=exp(-7*((u-.34)**2+(v+.391)**2));
       const y=H+.43+wide*(west?1.73+a*8.73+b*5.876:3.2+a*13.65);
       return [x,y,z]
    };
    const arr=rows.map((_,j)=>Array.from({length:nx+1},(_,i)=>canopy(i,j)));
    const gap=(x,z)=>min(...o.holes.map(h=>hypot((x-h.x)/(h.rx+6),(z-h.z)/(h.rz+6))));
    const outer=(i,j)=>abs(i/nx*2-1)>.828||abs(rows[j][2])>top.h*.864;
    const up=(a,v)=>[a[0],a[1]+v,a[2]];
    const tint=west?0x5b978d:0x58919f;
    const grad=(x,z)=>gap(x,z)>1.083;
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
       const a=arr[j][i],b=arr[j][i+1],c=arr[j+1][i+1],d=arr[j+1][i];
       if(far&&o.roof)o.roof(a,b,c,d,.184);
       const x=(a[0]+c[0])/2,z=(a[2]+c[2])/2;
       const garden=grad(x,z)&&(outer(i,j)||west&&i>23);
       const path=grad(x,z)&&(i===2||i===nx-3)&&!outer(nx/2,j);
       const painted=path?0xc5ad8d:garden?0x426444:tint;
       m.face(a,b,c,d,painted,far?plain:path?marble:garden?planted:skylight);
       if(far)continue;
       const rib=(p,q,w,col,t=alloy)=>{
          const dx=q[0]-p[0],dz=q[2]-p[2],len=hypot(dx,dz);
          if(len<1e-5)return;
          const edge=(p,f,h)=>[p[0]+dz*f*w/len,p[1]+h,p[2]-dx*f*w/len];
          m.face(edge(p,-1,.067),edge(q,-1,.067),edge(q,1,.067),edge(p,1,.067),col,t);
          m.face(edge(p,0,-w*1.671),edge(q,0,-w*1.671),edge(q,0,.064),edge(p,0,.064),col,t)
       };
       if(!garden&&!path){
          const main=i%6===0;
          rib(a,d,main?.177:.052,main?limestone:0xa0b8b9);
          if(j%2===0)rib(a,b,.052,0xc6c8be);
          if(j%2===0&&j+2<=nz){
             if((i+(j>>1))%2)rib(a,arr[j+2][i+1],.044,0xb1caca);
             else rib(b,arr[j+2][i],.044,0xb1caca)
          }
          if(main)m.face(up(a,-.51),up(d,-.51),up(d,-.418),up(a,-.418),ivory,lamp)
       }else if(garden&&j%5===0&&i%2===0&&abs(z)<top.h*.83&&abs(b[0]-a[0])>1.2){
          leafTree(m,x,a[1],z,1.191+hash(i,j)*2.247,1.173,i+29*j)
       }
    }
    // Raised white arches tie into the roof along alternate structural
    // nodes. A second luminous underside gives them depth at night.
    for(const hand of sides){
       const edge=(j,w)=>{
          const v=rows[j][2]/top.h,f=1-v*v;
          const u=hand*(west?.556+.184*sin(v*2.604+.68):.747-.161*cos(v*2.916))+.127*sin(v*3.13);
          const raw=clamp((1+u)*nx*.5,0,nx-.01),i=floor(raw);
          const p=arr[j][i].map((x,k)=>L(x,arr[j][i+1][k],raw-i));
          return [p[0]+hand*(w-.5)*(2+3.22*f),p[1]+.831+f*(hand===1?2.23:1.54)+w*.724,p[2]]
       };
       for(let j=0;j<nz;j++){
          const a=edge(j,0),b=edge(j+1,0),c=edge(j+1,1),d=edge(j,1);
          m.face(a,b,c,d,0xe1dcca,alloy);
          m.face(a,b,up(b,-.74),up(a,-.74),bronze,alloy);
          m.face(d,c,up(c,-1.06),up(d,-1.06),limestone,marble);
          m.face(up(a,-.74),up(b,-.74),up(c,-1.06),up(d,-1.06),limestone,plain);
          if(far&&o.roof)o.roof(a,b,c,d,hand>0?.883:.882);
          if(!far){
             m.face(up(d,-.98),up(c,-.98),up(c,-.823),up(d,-.823),ivory,lamp);
             if(!(j%5))m.pole(up(a,-.742),up(c,-3.885),.128,bronze,alloy,6)
          }
       }
    }
 }
 function roofGarden(o,g,m){
    for(let j=0;j<o.levels;j++){
       const f=o.frames[j],y=6.4*j;
       for(let side of sides){
          const n=side<0?0:1;
          let gap=0;
          for(let i=1;i<f.rows.length-1;i++){
            const p=f.rows[i],last=f.rows[i-1];gap+=hypot(p[n]-last[n],p[2]-last[2]);
            if(gap<5.57)continue;
            gap=0;
            const x=p[n],z=p[2],off=(x>0?1:-1);
            if(o.doors.some(d=>abs(z-d.offset)<d.width/2+6)&&side===-o.leaf||abs(z)<8&&side===o.leaf)continue;
            const roof=j===o.levels;
            if(!roof&&abs(z)>f.h-7.13)continue;
            const other=!roof&&o.frames[j+1].span(z);
            if(!roof&&abs(other[n]-x)<2.68)continue;
            const xx=roof?x*.896:x-1.39*off,zz=roof?z*.896:z;
            const base=roof?.323:.38;
            if(roof&&abs(xx)<74&&abs(zz)<59)continue;
            const h=roof?2.76+hash(i,o.index)*2.18:1.422+hash(i,j)*1.62;
            leafTree(m,xx,y+base,zz,h,roof?1.65:1.077,i+j*71)
          }
       }
    }
 }
 function leafTree(m,x,y,z,h,r,seed){
    if(m.parent)(m.parent.userData.grove??=[]).push([x,y,z,h,seed])
 }
 // The centrepiece links the glass crown and the water garden through
 // three real levels. Water contracts as it falls. The animated streams,
 // ropes of spray and the ripples in the basin share the island clock.
 const rain=new T.ShaderMaterial({
    uniforms:{timeQC:waveTime,nightQC:nightMix},
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
       varying vec2 coord;
       varying vec3 view,n;
       void main(){
          coord=uv;
          vec4 v=modelViewMatrix*vec4(position,1.);
          view=-v.xyz;n=normalMatrix*normal;
          gl_Position=projectionMatrix*v;
       }`,
    fragmentShader:`
       uniform float timeQC,nightQC;
       varying vec2 coord;
       varying vec3 view,n;
       float rnd(vec2 st){
          vec3 a=fract(st.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);
          return fract((a.x+a.y)*a.z);
       }
       float noiseF(vec2 v){
          vec2 a=floor(v),s=fract(v);s=s*s*(3.-2.*s);
          return mix(mix(rnd(a),rnd(a+vec2(1.,0.)),s.x),mix(rnd(a+vec2(0.,1.)),rnd(a+1.),s.x),s.y);
       }
       void main(){
          float h=coord.y;
          float depth=sqrt(1.024-h)*2.26-timeQC*.769;
          float u=coord.x+.0011*sin(depth*6.83+28.*coord.x)+.0014*sin(depth*11.2);
          float cord=noiseF(vec2(u*72.,depth*.95));
          float jet=noiseF(vec2(u*387.,depth*9.14));
          float spray=noiseF(vec2(u*543.,depth*27.5));
          float lace=smoothstep(.427,.97,cord*.618+jet*.491);
          float rim=1.-abs(dot(normalize(view),normalize(n)));
          float bubbles=(1.-smoothstep(.0,.13,h))*(.22+spray)+smoothstep(.947,1.,h)*.41;
          vec3 tint=mix(vec3(.036,.331,.385),vec3(.127,.659,.751),nightQC);
          vec3 water=mix(tint,vec3(.83,.987,1.),jet*.55+lace*.38+.107*spray);
          water+=vec3(.71,.913,1.)*(bubbles+.228*rim);
          gl_FragColor=vec4(water,.158+.384*lace+.23*rim+.17*bubbles+spray*.107);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`
 });
 function spring(o,g,m){
    const h=o.holes[0],{x,z}=h,west=!!o.index;
    const well=h.radius,ring=west?3.25:4.15;
    const at=(a,r,y)=>[x+r*cos(a),y,z+r*sin(a)];
    // The picture gallery has a stepped planting well, the other wing
    // a rain veil. Both sit inside the inaccessible pedestal.
    if(west){
       GalleriaGarden10.sprays(g,m,'olive',61,1,0x6f9353,[x,.04,z],2.177);
       for(let j=0;j<7;j++)GalleriaGarden10.sprays(g,m,j%3?'palm':'blossom',43+j,1,0x8db751,at(j*tau/7,2.8,.18),.828);
       return
    }
    const height=o.H-.57;
    m.hoop(x,o.H+.024,z,8.876,.075,bronze,alloy,'y',64);
    for(let j=0;j<12;j++){
       const a=j*tau/12;
       m.pole(at(a,8.876,o.H+.024),at(a,16.29,o.H+14.8),.054,bronze,alloy,5)
    }
    const v=[],uv=[],index=[];
    for(let j=0;j<=36;j++)for(let i=0;i<=100;i++){
       const f=j/36,a=i*tau/100,r=1.934+1.624*f**1.83+.59*Math.exp(-f*18)+.083*sin(a*7-f*12);
       v.push(...at(a,r,.44+f*(height-.47)));uv.push(i/100,f);
       if(j&&i){const k=j*101+i;index.push(k-102,k-1,k,k-102,k,k-101)}
    }
    const shape=new T.BufferGeometry();
    shape.setAttribute('position',new T.Float32BufferAttribute(v,3));shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shape.setIndex(index);
    shape.computeVertexNormals();shape.computeBoundingSphere();
    const veil=R8.draw(g,shape,rain,'雨幕 · 环庭',false);veil.renderOrder=4;
    for(const [u,t,width,c,mat] of [[height,3.62,.176,bronze,alloy],[height-.258,3.637,.081,ivory,lamp],[.54,2.37,.038,0xe5ffff,lamp],[.462,3.445,.041,blue,alloy]])
       m.hoop(x,u,z,t,width,c,mat,'y',64);
    for(let i=0;i<48;i++){
       const a=i*tau/48,y=.389+hash(i,3)*.288;
       const p=at(a,2.56+hash(i,7)*.355,y);
       m.pole(at(a,2.323,.419),p,.046,0xd6fff9,clear,6);
       if(!(i%4))m.pole(at(a,3.62,height),at(a,8.874,o.H+.403),.027,bronze,alloy,5)
    }
    // A floating canopy of folded warm-metal petals at different heights.
    for(let i=0;i<171;i++){
       const f=i/171,a=f*tau*3.37,r=6.2+2.17*sin(a*.49)+1.556*cos(f*43.22);
       const b=a+.228*sin(i*5.119),y=3.86+f*(height-5.13)+.55*cos(i*4.21);
       const p=at(a,r,y),dx=.76*cos(b),dz=.76*sin(b);
       const tip=[p[0]-dz,y+.546,p[2]+dx];
       const tail=[p[0]+dz,y-.416,p[2]-dx];
       for(let j of sides){
          const w=[p[0]+j*.45*dx,y+.31,p[2]+j*.45*dz];
          m.face(tail,w,tip,p,i%7===0?0xfff0c8:i%3?0xe3b56c:0xffdb9a,i%7===0?lamp:alloy)
       }
       if(i%3===0)m.pole(p,at(a,r,o.H+.1),.012,bronze,alloy,4)
    }
    const dot=GalleriaGarden10.contact;dot(g,x,z,well*3.13,well*3.13)
 }
 function shell(o,g,m,lod){
    if(lod<2){
       for(let i=0;i<o.levels;i++)decorate(o,g,m,i,!lod);
       for(let i=0;i<=o.levels;i++)edges(o,i,m);
       crown(o,m,lod);
       if(lod===1){
          // Keep a single fascia above the actual east entrance.
          // The western garden has its own outward-facing sign.
          if(o.index){
             const z=-o.rz;
             const f=R8.plaque(g,0,2.47,z-.212,'西园树庭','WEST   GARDEN',11.4,PI,
                {bg:'#193e3c',rim:'#cfb889',ink:'#fff3d8'});
             f.scale.y=.612
          }
          roofGarden(o,g,m)
       }
    }else{
       spring(o,g,m);
       GalleriaArt10.draw({...o,holes:o.holes.slice(1),onlyArt:true},g,m,2)
    }
 }
 // A covered conservatory on the north chord and an open garden on the
 // south chord. The clear middle strip remains continuous at both doors.
 function bridge(b,g=null,m=null,far=false){
    const open=b.w<13,collision=!m;
    const length=b.end-b.p,half=length/2,N=36;
    const p=(i,s,h,d=0)=>{
       const t=i/N,r=sin(t*PI)**2;
       const w=b.w*.5+(open?6.8:3.34)*r;
       const shift=(open?-4.32:2.71)*r+.966*sin(t*tau);
       return [shift+s*(w-d),h,length*t-half]
    };
    const skin=depth=>{
       if(!collision)return null;
       const f=Skins10.create(b.x,b.y,b.z,depth);
       const v=t=>[t[2],t[1],-t[0]];
       return (a,b,c,d)=>f(v(a),v(b),v(c),v(d))
    };
    const floor=skin(.516),cover=skin(.158);
    const pair=(i,j,h,d)=>[p(i,j,h,d),p(i+1,j,h,d)];
    const roof=(i,j)=>{
       const f=j/6;
       return p(i,f,4.956+(1-f*f)*(.86+2.7*sin(i*PI/N)**2))
    };
    const inlay=(i,z,w,y,col,t)=>m.face(...pair(i,z,y,w),...pair(i,z,y,w+.119).reverse(),col,t);
    const span=(i,s,d,h,k,t,mat)=>m.face(...pair(i,s,h,d),...pair(i,s,k,d).reverse(),t,mat);
    const sideWall=(a,c,h,depth)=>{
       const u=a[0]-c[0],v=c[2]-a[2];
       block(b.x+(a[2]+c[2])/2,b.z-(a[0]+c[0])/2,depth,hypot(u,v)+.027,Math.atan2(v,u)/rad,b.y-.06,b.y+h,'rail')
    };
    for(let i=0;i<N;i++){
       const a=p(i,-1,0),v=p(i,1,0),u=p(i+1,1,0),d=p(i+1,-1,0);
       if(collision)floor(a,v,u,d);
       else{
          m.face(a,v,u,d,0xd4d3c3,marble);
          m.face(p(i,-1,-.518),p(i+1,-1,-.518),p(i+1,1,-.518),p(i,1,-.518),limestone,plain)
       }
       for(let s of sides){
          const k=open?1.27:4.956;
          if(collision){
             sideWall(...pair(i,s,0,.066),k,.18);
             sideWall(...pair(i,s,0,1.78),.77,.179)
          }else{
             span(i,s,0,-.525,.327,limestone,marble);
             span(i,s,-.01,-.32,-.18,ivory,lamp);
             span(i,s,.013,.31,k,blue,glass);
             span(i,s,1.79,.013,.627,limestone,marble);
             span(i,s,1.8,.381,.464,ivory,lamp);
             span(i,s,1.8,.597,.767,bronze,alloy);
             m.face(...pair(i,s,.719,.09),...pair(i,s,.719,1.75).reverse(),0x528046,planted);
             m.pole(...pair(i,s,1.267,.093),.079,bronze,alloy,6);
             inlay(i,s,2.1,.013,bronze,alloy);
             if(!far){
                m.pole(p(i,s,.112,.06),p(i,s,k,.06),.064,bronze,alloy,7);
                if(i>1&&i<N-2&&i%4===1)
                   leafTree(m,...p(i,s,.65,.91),open?2.348:1.857,1.066,i+15*s);
                // Ferns rise from the inner lip on both walks. Keep the
                // centre free, including the open bridge's broad bend.
                GalleriaGarden10.bed(g,p(i,s,.734,1.67),p(i+1,s,.734,1.67),p(i,s,.734,.68),
                   711+i*41+s,1.236,open||i%5===1,false);
                GalleriaGarden10.bed(g,p(i,s,.741,.489),p(i+1,s,.741,.489),p(i,s,.741,1.49),
                   912+i*97+s,1.452,open&&i%2===1,false)
             }
          }
       }
       if(!collision&&!far){
          const stone=(i,k)=>{
             const a=tau*i/N,u=p(i,0,.023);
             u[0]+=k+1.428*sin(1.31*a+.271);return u
          };
          for(let s of sides){
             const a=s*1.694,b=s*1.835;
             m.face(stone(i,a),stone(i,b),stone(i+1,b),stone(i+1,a),s>0?bronze:0x4d9691,alloy);
             const u=s*2.067;
             m.face(stone(i,u),stone(i,u+.043),stone(i+1,u+.043),stone(i+1,u),bronze,alloy)
          }
          if(!open&&i>3&&i<N-3&&i%2===0){
             const z=length*i/N-half;
             const t=tau*i/N,s=2.382*sin(t*1.392);
             const start=roof(i,0),h=start[1]-1.038-.818*sin(t*2.1);
             const x=start[0]+s,a=.287*PI+.497*sin(t);
             const point=(u,v,r)=>[x+u*cos(a)+v*sin(a),h+r,z+v*cos(a)-u*sin(a)];
             m.pole(start,point(0,0,.19),.019,bronze,alloy,5);
             for(const step of sides){
                m.face(point(-1.132,0,0),point(.071,.536*step,-.151),point(1.132,0,0),
                    point(0,0,.286),step>0?bronze:0xefc674,alloy);
                m.pole(point(0,0,.202),point(1.132,0,0),.032,ivory,lamp,5)
             }
          }
       }
       if(open)continue;
       for(let j=-6;j<6;j++){
          const a=roof(i,j),d=roof(i,j+1),b=roof(i+1,j),c=roof(i+1,j+1);
          if(collision)cover(a,b,c,d);
          else{
             m.face(a,b,c,d,abs(j+.5)>4.5?limestone:0x64a4ae,abs(j+.5)>4.5?plain:far?plain:skylight);
             if(!far){
                m.pole(a,d,.087,i%4?limestone:bronze,alloy,6);
                if(!(j%2))m.pole(a,b,.052,j===0?ivory:limestone,j?alloy:lamp,6)
             }
          }
       }
       if(!collision)for(let sign of sides){
          span(i,sign,-.018,4.383,5.01,limestone,marble);
          span(i,sign,-.039,4.284,4.374,ivory,lamp);
          if(!far&&i%3===0)for(let t of sides)m.pole(p(i,sign,2,.125),roof(i+t,5*sign),.129,limestone,alloy,7)
       }
    }
    if(!collision&&!far&&!open)for(let j of [2,N-2]){
       const wing=j===2?'西园　B 馆':'东园　A 馆';
       const a=R8.plaque(g,...p(j,0,3.814),wing,'QINGCHUAN  /  3F',5.381,j===2?0:PI,{bg:'#153e39',rim:'#e2c991'});
       a.scale.y=.756;
       for(const s of sides)m.pole(p(j,0,4.27).map((n,i)=>i?n:n+s*1.915),roof(j,2*s),.026,bronze,alloy,5)
    }
 }
 return {init,cores,wells,stores,walls,shell,bridge}
})();
