// 近岸生态 · the vegetation at the two public walks is independent of
// the terrain sampler, traffic schedule and persistent island state.
const LakeShore10=(()=>{
 'use strict';
 const {noise,hash,smooth:S,lerp:L}=R8,root=R8.group('望星与镜山 · 浅岸生境',scene);
 const sat=t=>clamp(t,0,1),sq=x=>x*x,tau=2*PI;
 const random=seed=>(a=0,b=1)=>a+(b-a)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const shade=(hex,f=1)=>new T.Color(hex).multiplyScalar(f);
 const mix3=(p,q,t)=>[L(p[0],q[0],t),L(p[1],q[1],t),L(p[2],q[2],t)];
 // Small indexed meshes, authored once and reused in the visible 24 m cells.
 function form(seed,draw){
    const x=[],c=[],ix=[],rng=random(seed);
    const vertex=(p,col,f=1)=>{
       const rgb=shade(col,f);x.push(...p);c.push(rgb.r,rgb.g,rgb.b);return x.length/3-1
    };
    const tri=(a,b,d)=>ix.push(a,b,d);
    const quad=(a,b,d,e)=>ix.push(a,b,d,a,d,e);
    function stem(a,b,w,r,color,sides=4){
       const v=new V().fromArray(b).sub(new V(...a)).normalize(),u=new V();
       u.crossVectors(v,abs(v.y)>.94?new V(1,0,0):new V(0,1,0)).normalize();
       const h=new V().crossVectors(v,u);
       let first=x.length/3;
       for(let i=0;i<sides;i++){
          const t=tau*i/sides,dx=u.x*cos(t)+h.x*sin(t),dy=u.y*cos(t)+h.y*sin(t),dz=u.z*cos(t)+h.z*sin(t);
          vertex([a[0]+dx*w,a[1]+dy*w,a[2]+dz*w],color,.741);
          vertex([b[0]+dx*r,b[1]+dy*r,b[2]+dz*r],color,1.083)
       }
       for(let i=0;i<sides;i++){
          const j=first+2*i,k=first+2*((i+1)%sides);quad(j,k,k+1,j+1)
       }
    }
    function blade(a,b,tip,w,ang,col,tint=col,k=1){
       const dx=w*cos(ang),dz=w*sin(ang);
       const l=vertex([b[0]-dx,b[1],b[2]-dz],col,k*.823),
             r=vertex([b[0]+dx,b[1]-.03*w,b[2]+dz],col,k),
             vein=vertex([b[0],b[1]+.392*w,b[2]],col,k*1.26),
             start=vertex(a,col,k*.429),end=vertex(tip,tint,k*1.147);
       tri(start,l,vein);tri(l,end,vein);tri(start,vein,r);tri(vein,end,r)
    }
    function oval(p,w,h,d,tint,n=8,rows=4){
       let last;
       for(let j=0;j<=rows;j++){
          const a=j*PI/rows,ring=[];
          for(let i=0;i<n;i++){
            if((j===0||j===rows)&&i>0){ring.push(ring[0]);continue}
            const t=tau*i/n;
            ring.push(vertex([p[0]+w*cos(t)*sin(a),p[1]+h*cos(a),p[2]+d*sin(t)*sin(a)],tint,1-.28*j/rows))
          }
          if(last)for(let i=0;i<n;i++){let k=(i+1)%n;
            if(j>1)tri(last[i],last[k],ring[i]);
            if(j<rows)tri(last[k],ring[k],ring[i])
          }
          last=ring
       }
    }
    draw({vertex,tri,quad,stem,blade,oval,rng});
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(x,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));
    g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();return g
 }
 function rush(tall){
    return form(tall?7319:4889,({rng,blade,stem})=>{
       for(let j=0;j<(tall?23:13);j++){
          const a=j*2.399+rng(-.33,.31),X=cos(a),Z=sin(a),u=rng(-.397,.463),v=rng(-.326,.372);
          const w=rng(.021,.047),r=rng(.207,tall?.687:.467),h=rng(.316,1.032)*(tall?1.156:.729);
          const green=[0x416636,0x829543,0x75904d,0x4e7534,0x859c52,0x758a3c][j%6];
          const old=j%7===2;
          blade([u,-.098,v],[u+.235*r*X,.751*h,v+.289*r*Z],
             [u+r*X,h*(old?.391:rng(.766,1.12)),v+r*Z],w,a+1.337,
             old?0x927746:green,old?0xb29a5f:green,rng(.684,1.14))
       }
       if(tall)for(let i=0;i<2;i++){
          const x=rng(-.364,.337),z=rng(-.311,.284),h=rng(1.076,1.437),s=rng(-.237,.284);
          const p=t=>[x+s*t*t,h*t,z+.147*t];
          stem(p(.014),p(.94),.015,.009,0x6d8b49,3);
          stem(p(.926),p(1.064),.023,.013,i===1?0xba9c56:0x82532a,4);
          stem(p(1.051),p(1.128),.009,.002,0xd8bd77,3)
       }
    })
 }
 const fern=form(8354,({rng,stem,blade})=>{
    for(let i=0;i<5;i++){
       const a=2.399*i,w=rng(.476,.83),h=rng(.533,.898),c=[0x598142,0x8da942,0x397043][i%3];
       const sample=t=>[w*t*cos(a+.117*t),h*(t*1.996-1.395*t*t)-.027,w*t*sin(a+.117*t)];
       for(let j=0;j<3;j++)stem(sample(j/3),sample((j+1)/3),.012-j*.003,.009-j*.003,0x8ca65b,3);
       for(let j=0;j<6;j++)for(let s of [-1,1]){
          const t=.161+.129*j+rng(.0,.028),p=sample(t);
          const d=sin(t*PI)*rng(.103,.211),b=a+s*(1.051+.169*cos(j));
          const q=[p[0]+d*cos(b),p[1]+.047*cos(t*PI),p[2]+d*sin(b)],m=mix3(p,q,.483);
          m[1]+=.028;
          blade(p,m,q,.035+(.017*sin(t*PI)),a,c,c,.72+.366*t)
       }
       blade(sample(.862),sample(.977),sample(1.103),.031,a+1.571,c,0xa5b268)
    }
 });
 const floorBloom=form(913,({rng,blade,stem})=>{
    for(let i=0;i<9;i++){
       const a=i*2.399,h=rng(.19,.436);
       blade([0,-.058,0],[.16*cos(a),h,.16*sin(a)],[.394*cos(a+.08),h*.736,.394*sin(a+.08)],.097,
          a+1.531,0x386b44,0x859f57)
    }
    for(let i=0;i<3;i++){
       const p=[rng(-.147,.177),rng(.458,.643),rng(-.193,.112)];
       stem([0,-.016,0],p,.013,.007,0x567031,3);
       for(let j=0;j<5;j++){
          const a=j*tau/5+i;
          blade(p,[p[0]+.049*cos(a),p[1]+.035,p[2]+.049*sin(a)],
            [p[0]+.086*cos(a),p[1]+.013,p[2]+.086*sin(a)],.029,a+1.522,0xf0c774,0xfff4dd)
       }
    }
 });
 const duff=form(916,({rng,blade})=>{
    for(let i=0;i<13;i++){
       const a=rng(0,tau),x=rng(-.534,.564),z=rng(-.466,.443),r=rng(.063,.141);
       const c=[0xb9803f,0x876345,0xab7941,0xada664,0x75492d][i%5];
       blade([x-r*cos(a),.004,z-r*sin(a)],[x,.019,z],[x+r*cos(a+.131),.009,z+r*sin(a+.131)],r*.363,a+1.517,c,c)
    }
 });
 const roots=form(9855,({rng,stem})=>{
    for(let i=0;i<7;i++){
       const a=2.399*i+.157,r=rng(.637,1.51),h=rng(.244,.61),k=rng(-.219,.177);
       const at=t=>[r*t*cos(a+k*t),h*(1-t)**3-.101*t,r*t*sin(a+k*t)];
       const col=[0x73533f,0x674934,0x79573a][i%3];
       stem(at(.015),at(.367),.191,.104,col,5);
       stem(at(.367),at(.796),.108,.052,col,5);stem(at(.796),at(1),.054,.023,col,4);
       if(i%3===0)stem(at(.448),[r*cos(a+.474),-.086,r*sin(a+.474)],.068,.023,col,4)
    }
 });
 const pads=form(6241,({rng,vertex,tri,blade})=>{
    for(let i=0;i<6;i++){
       const a=i*2.4,r=rng(.106,.243),x=.484*cos(a),z=.53*sin(a),base=i*.002;
       const col=[0x436a2c,0x58753f,0x638239,0x789044,0x527342,0x8a903a][i],k=vertex([x,base,z],col,.789);
       let prev;
       for(let j=0;j<=12;j++){
          const t=a+.192+5.89*j/12;
          const p=vertex([x+r*cos(t),base+.016+.01*cos(3*t),z+r*.857*sin(t)],col,j%3===0?1.216:.953);
          if(j)tri(k,p,prev);prev=p
       }
    }
    for(let j=0;j<10;j++){
       const a=j*2.399,r=j<5?.101:.061;
       blade([0,.006,0],[.518*r*cos(a),.061,.518*r*sin(a)],
          [r*cos(a),j<5?.093:.141,r*sin(a)],.03,a+1.513,0xf0bbac,0xfff5df)
    }
 });


 const scrub=form(1972,({rng,stem,blade})=>{
    for(let j=0;j<5;j++){
       const a=2.399*j,x=cos(a),z=sin(a),h=rng(.62,1.101),w=rng(.427,.816);
       const pt=s=>[x*w*s,h*(1.761*s-.718*s*s)-.091,z*w*s];
       stem(pt(0),pt(.6),.026,.011,0x625133,3);
       stem(pt(.6),pt(1),.012,.004,0x796f3d,3);
       for(let i=0;i<6;i++){
          const t=.42+.108*i,p=pt(t),theta=a+1.61*(i%2?1:-1)*(.9+.128*cos(j));
          const d=rng(.21,.368),u=cos(theta)*d,v=sin(theta)*d;
          const color=[0x537934,0x57774a,0x415e35,0x63833a,0x70974c,0x84a14c][i];
          blade(p,[p[0]+u*.45,p[1]+.132,p[2]+v*.45],[p[0]+u,p[1]+.126+.09*sin(j+i),p[2]+v],
             rng(.087,.161),theta+1.57,color,color,rng(.691,1.19))
       }
    }
 });


 const gravel=form(1625,({vertex,tri,rng})=>{
    for(let i=0;i<9;i++){
       const x=rng(-.776,.739),z=rng(-.736,.838),r=rng(.058,.212),c=[0x867866,0xaa9372,0x655d58,0x999d8d][i%4];
       const peak=vertex([x+.041,r*rng(.314,.731),z],c,1.273),base=vertex([x,-r*.582,z],c,.728);
       const ring=[];
       for(let j=0;j<5;j++){
          const a=j*1.257+i;
          ring.push(vertex([x+r*cos(a),r*rng(-.137,.231),z+r*sin(a)*.794],c,rng(.617,1.044)))
       }
       for(let j=0;j<5;j++){
          const a=ring[j],b=ring[(j+1)%5];tri(peak,b,a);tri(base,a,b)
       }
    }
 });
 // Little grebe. Local +Z follows the bird. Cross-sections run from the
 // raised rump through the keel to the breast, then up the short neck.
 // Both seasonal liveries and the striped chick use the same indexed skin.
 function grebe(fine){
    const winter=[],chick=[],part=[];
    const g=form(894,({vertex,quad})=>{
       const colour=new T.Color();
       function v(p,summer,dull,young,lod,weight=0,tuft=0){
          const i=vertex(p,summer,lod);
          for(const [target,c] of [[winter,dull],[chick,young]]){
             colour.set(c).multiplyScalar(lod);
             target.push(min(255,Math.round(255*colour.r)),min(255,Math.round(255*colour.g)),min(255,Math.round(255*colour.b)))
          }
          part.push(weight,tuft);return i
       }
       function grid(n,m,point,loop=false){
          let prev;
          for(let j=0;j<=m;j++){
             const row=[];
             for(let k=0;k<(loop?n:n+1);k++)row.push(point(k/n,j/m,k,j));
             if(prev)for(let k=0;k<n;k++){
                const b=(k+1)%row.length;
                quad(prev[k],prev[b],row[b],row[k])
             }
             prev=row
          }
       }
       // Cubic station interpolation avoids pinched joints in the buoyant body.
       function loft(stations,n,steps,sample){
          const last=stations.length-1;
          function row(t){
             const j=min(last-1,Math.floor(t*last)),f=t*last-j;
             return stations[j].map((a,k)=>{
                const b=stations[j+1][k],da=.5*(b-stations[max(j-1,0)][k]),db=.5*(stations[min(j+2,last)][k]-a);
                return a+f*(da+f*(3*(b-a)-2*da-db+f*(2*(a-b)+da+db)))
             })
          }
          grid(n,last*steps,(s,t,k,j)=>sample(tau*s,t,row(t),k,j),true)
       }
       const mixFeather=(a,b,v)=>new T.Color(a).lerp(new T.Color(b),v);
       // Each station carries independent nape/keel endpoints. Turning
       // their chord from vertical to horizontal and back makes the head,
       // throat, breast and back a single closed, deformable skin.
       loft([[-.261,.122,-.261,.122,0],[-.247,.161,-.249,.062,.066],
         [-.185,.193,-.192,-.014,.119],[-.102,.192,-.088,-.057,.146],
         [-.016,.185,.049,-.061,.149],[.037,.182,.142,-.042,.132],
         [.071,.191,.206,.009,.117],[.085,.209,.231,.069,.106],
         [.083,.236,.236,.128,.092],[.076,.269,.221,.179,.076],
         [.069,.314,.22,.219,.071],[.085,.362,.243,.243,.079],
         [.119,.39,.258,.263,.087],[.172,.395,.266,.282,.076],
         [.223,.375,.271,.294,.053],[.254,.345,.272,.306,.032],
         [.268,.318,.268,.318,0]],
         fine?32:18,fine?3:1,(a,t,[back,h,front,low,w])=>{
          const s=.5+.5*sin(a),r=cos(a)*w,y=L(low,h,s),z=L(front,back,s);
          const f=(.692+.354*s+.073*t)*(.967+.041*sin(9*a+7*t)+.032*cos(23*a-t));
          const throat=S(.137,.254,y)*S(.012,.112,z);
          const cap=S(.257,.298,y)*max(1-S(.087,.128,z),S(.294,.334,y+.151*(.17-z)-.007*sin(37*z)));
          const stripe=y-.312+.139*(z-.174)+.011*sin(z*27.571);
          const pale=max((1-S(.216,.26,z))*(1-S(.006,.028,abs(stripe-.033))),
                         (1-S(.221,.26,z))*(1-S(.006,.026,abs(stripe+.019))),1-S(-.079,-.05,stripe));
          const mantle=max(S(.062,.147,y)*(1-S(.067,.144,z)),1-S(-.231,-.135,z));
          const mid=max(throat,S(.142,.197,z)*S(.116,.218,y));
          const feather=(low,body,back,throat,head)=>mixFeather(mixFeather(mixFeather(
             mixFeather(low,body,S(.016,.092,y)),back,mantle),throat,mid),head,cap);
          const summer=feather(0xd2c6ac,0x8e7b64,0x494339,0xa04c27,0x232927);
          const dull=feather(0xefe0ca,0xab967b,0x665949,0xd3b797,0x574c40);
          const young=mixFeather(feather(0xf7e3b0,0xae946c,0x5c432f,0xe5c499,0x453023),
             mixFeather(0x3e2e28,0xffe9bf,pale),S(.218,.268,y));
          return v([r,y,z],summer,dull,young,f,S(.14,.257,y)*S(.003,.061,z),t<.218?.81:0)
       });
       // Upper and lower mandibles meet at a dark, slightly downturned seam.
       for(const side of [-1,1]){
          const upper=side>0;
          loft([[.222,.047,.017],[.265,.032,.019],[.313,.021,.014],[.361,.009,.006],[.382,.002,.0015]],
           fine?14:8,2,(a,t,[z,w,h])=>{
            const s=sin(a)*side,base=.299-.006*t-.007*t*t;
            const colour=t>.767?0xc5a765:upper?0x403627:0x826039;
            return v([w*cos(a),base+side*(.0011+h*(.5+.5*s)),z],
              colour,upper?0x655341:0x937354,t<.35?0x9b5630:0xf4b763,s<-.57?.396:.881+.201*s,1)
           })
       }
       function bead(x,y,z,w,h,d,c,n){
          grid(n,5,(u,t)=>{
             const a=u*tau,b=(t-.5)*3.074;
             return v([x+w*cos(b)*cos(a),y+h*sin(b),z+d*cos(b)*sin(a)],c,c,c,.93+.13*sin(b),1)
          },true)
       }
       for(let side of [-1,1]){
          // Bare gape patch, amber orbital ring, dark pupil and reflected sky.
          bead(side*.053,.291,.241,.011,.012,.025,0xe8c358,8);
          bead(side*.081,.327,.204,.012,.013,.014,0xbd9753,10);
          bead(side*.086,.327,.205,.011,.011,.011,0x161719,10);
          bead(side*.096,.331,.208,.0024,.0028,.0027,0xf7fbff,6);
          if(fine)bead(side*.024,.309,.282,.0036,.0027,.008,0x292322,6);
          // Overlapping coverts, then the elongated folded primaries.
          for(let j=0;j<(fine?18:7);j++){
             const f=j/(fine?17:6),angle=.11+.985*f;
             grid(fine?4:2,fine?6:3,(u,t)=>{
                const s=2*u-1,tip=.128-.029*f+.017*sin(3.73*j);
                const z=L(tip,-.221+.036*f-.019*sin(7*j),t);
                const taper=pow(sin(.091+2.96*t),.574),a=angle+s*(fine?.136:.246)*taper;
                const r=sqrt(max(.014,1-((z+.018)/.253)**2));
                const curl=.049*taper-.029-.009*s*s;
                const x=(.149*r+curl)*cos(a);
                const y=.064+.037*t+(.126*r+curl)*sin(a)-.021*s*s*taper+.014*t;
                return v([side*x,y,z],f>.82?0x433a31:j%3?0x615443:0x76624a,
                  j%3?0x887660:0x96846b,j%4?0x705438:0xd0ac7d,
                  (.933+.126*(1-s*s)+.169*S(.79,.99,t))*(.836+.17*sin(a)),0,t*.62)
             })
          }
          // The species has only a short, downy tail. Each feather fans
          // slightly outwards, with a raised, uneven terminal edge.
          for(let j=0;j<(fine?10:4);j++){
             const u=j/(fine?9:3);
             grid(2,4,(s,t)=>{
               const dx=(s-.5)*(.039-.024*t),rise=sin(t*2.2)*(.033+.013*sin(j*1.31));
               return v([side*(.011+u*.081+dx),.157+rise+.009*sin(s*PI)-.047*u,
                  -.136-t*(.134+.022*cos(j*3.23)-.044*u)],j%3?0x5f5448:0xa08b73,
                  0x9a8668,j%3?0x705235:0xc89d62,.78+.38*t,0,1)
             })
          }
       }
    });
    g.setAttribute('winterGrebe',new T.Uint8BufferAttribute(winter,3,true));
    g.setAttribute('youngGrebe',new T.Uint8BufferAttribute(chick,3,true));
    g.setAttribute('grebeJoint',new T.Float32BufferAttribute(part,2));
    g.setAttribute('grebeMotion',new T.InstancedBufferAttribute(new Float32Array(16),4).setUsage(T.DynamicDrawUsage));
    return g
 }
 const waterfowl=grebe(true),smallFowl=grebe(false);
 // Pose data belongs to each bird, not to the material or the world clock.
 // The breast takes a small part of each nod; the bill and the eye turn as one.
 const grebeKernel=`
 attribute vec3 winterGrebe,youngGrebe;
 attribute vec2 grebeJoint;
 attribute vec4 grebeMotion;
 vec3 grebeTurn(vec3 v,float blend){
    float p=grebeMotion.x*blend;
    vec3 a=vec3(v.x,v.y*cos(p)-v.z*sin(p),v.y*sin(p)+v.z*cos(p));
    float h=grebeMotion.y*blend;
    return vec3(a.x*cos(h)+a.z*sin(h),a.y,a.z*cos(h)-a.x*sin(h));
 }
 `;
 function plumageShader(sh){
   sh.vertexShader=grebeKernel+sh.vertexShader
    .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
      objectNormal=grebeTurn(objectNormal,grebeJoint.x);`)
    .replace('#include <color_vertex>',`#include <color_vertex>
      vColor.xyz=mix(mix(color,winterGrebe,grebeMotion.w),youngGrebe,grebeMotion.z)*instanceColor;`)
    .replace('#include <begin_vertex>',`#include <begin_vertex>
      float chick10=grebeMotion.z;
      vec3 base10=vec3(0.,.106,.107);
      vec3 head10=vec3(0.,.305,.158);
      vec3 young10=mix(position*vec3(.93,.99,.865),head10+(position-head10)*1.19-vec3(0.,.033,.039),grebeJoint.x);
      vec3 local10=mix(position,young10,chick10);
      local10.y+=grebeJoint.y*(.004+.004*sin(shoreT*5.+local10.z*25.));
      transformed=base10+grebeTurn(local10-base10,grebeJoint.x);
    `);
   sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 pixel10=bankLocal*vec3(8.,18.,14.);
     float barbs10=texture2D(bankNoise,vec2(pixel10.y+pixel10.x*.29,pixel10.z+pixel10.y*.35)).g;
     outgoingLight*=.896+.193*barbs10;
     outgoingLight+=diffuseColor.rgb*vec3(.112,.124,.108)*(1.-shoreNight*.85);
     #include <opaque_fragment>`)
 }

 const leaf=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
 const rock=R8.phong('山湖 · 雨蚀与苔衣',0xffffff,19,0x3c4645,{vertexColors:true});
 const timber=R8.phong('林径 · 盘根',0xffffff,7,0x141d11,{vertexColors:true});
 const moss=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 const wetLeaf=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
 const plumage=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
 const rings=new T.MeshBasicMaterial({color:0xc9ebeb,side:T.DoubleSide,transparent:true,opacity:.488,depthWrite:false});
 const waveCode=`
    vec2 srf=bankP.xz;
    float lift=.028*sin(2.21*srf.y+srf.x+1.6*shoreT)+.012*sin(3.41*srf.x-.9*srf.y-3.1*shoreT);
    lift+=.034*sin(1.27*srf.x+1.32*srf.y+1.4*shoreT);
    transformed.y+=lift*(1.-smoothstep(25.,68.,distance(cameraPosition,bankP)))/max(.13,length(instanceMatrix[1].xyz));
 `;
 for(const [type,m] of [leaf,rock,timber,moss,wetLeaf,plumage,rings].entries()){
    const plant=type===0,stone=type===1,woody=type===2,mat=type===3;
    m.userData.islandLight=true;m.customProgramCacheKey=()=>'lake-verge-'+type;
    m.onBeforeCompile=sh=>{
       Object.assign(sh.uniforms,{shoreT:waveTime,shoreNight:nightMix,bankNoise:{value:lut}});
       if(stone||woody)sh.uniforms.surfTile={value:woody?islandTextures.bark:islandTextures.stone};
       const vary='varying vec3 bankP,bankLocal;\n';
       sh.vertexShader=vary+'uniform float shoreT;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         bankLocal=position;
         bankP=(instanceMatrix*vec4(position,1.)).xyz;
         ${plant?`
          float bow=max(.0,position.y-.039);
          float a=dot(bankP.xz,vec2(.353,.181))+shoreT*1.921;
          transformed.xz+=bow*bow*vec2(.027,-.039)*(sin(a)+.327*sin(2.28*a+1.37*position.x));
         `:type===5?waveCode.replace('srf=bankP.xz','srf=instanceMatrix[3].xz'):type>=4?waveCode:''}
       `);
       sh.fragmentShader=vary+'uniform sampler2D bankNoise,surfTile;uniform float shoreNight,shoreT;\n'+sh.fragmentShader;
       if(type===5)plumageShader(sh);
       if(type===6){
          sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>',`
            transformed.y+=.005*sin(shoreT*4.4+bankLocal.x*11.);
            #include <project_vertex>`);
          sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`
            #include <color_fragment>
            float breaks10=.54+.36*cos(15.*bankLocal.x+2.*bankLocal.z+shoreT*1.5);
            diffuseColor.a*=breaks10*(.72+.26*sin(8.*bankLocal.z+.45*shoreT));
            diffuseColor.rgb*=1.-.79*shoreNight;
          `)
       }
       if(mat)sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         vec3 detail=texture2D(bankNoise,bankP.xz*.189).rgb;
         float alpha=1.-smoothstep(.057,.52,length(bankLocal.xz)+(detail.g-.5)*.334);
         diffuseColor.a*=alpha*(.167+.496*detail.g);
         diffuseColor.rgb*=(.527+.827*detail.r+.289*detail.b)*(1.-.918*shoreNight);
         if(diffuseColor.a<.027)discard;
       `);
       if(stone||woody)sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         vec2 uvb=bankP.xz+bankP.y*vec2(.294,.631);
         vec3 grain=texture2D(bankNoise,.351*uvb).rgb;
         vec3 coarse=texture2D(surfTile,uvb*${stone?'.47':'.811'}).rgb;
         float mineral=dot(coarse,vec3(.21,.64,.15));
         diffuseColor.rgb*=clamp(.47+2.482*mineral+.747*(grain.b-.513),.268,1.512);
         ${stone?`
            float damp=1.-smoothstep(.018,.327,bankP.y+.139*(grain.g-.526)+.026*sin(shoreT*1.62+bankP.x));
            float lichen=smoothstep(.534,.746,grain.r*.701+grain.g*.317+.133*bankLocal.y);
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.076,.097,.034)*(.23+1.19*grain.g),.706*lichen*(1.-damp));
            diffuseColor.rgb*=mix(vec3(1.),vec3(.411,.536,.578),damp);
         `:`diffuseColor.rgb*=.678+.462*grain.g;`}
       `);
       if(plant||type===4)sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
         outgoingLight+=diffuseColor.rgb*vec3(.158,.178,.064)*(1.-.836*shoreNight);
         #include <opaque_fragment>`)
    }
 }


 // Preserve the scanned stones' UV coordinates, relief and occlusion. The
 // wet/dry boundary is at lake level rather than the resort's raised pools.
 const granite=new T.MeshPhongMaterial({map:boulders.paint.stone,normalMap:boulders.paint.stoneN,
    specular:0x394245,shininess:29,side:T.FrontSide});
 granite.name='湖岸 · 板理与湿苔';granite.normalScale.setScalar(.989);
 granite.userData.islandLight=true;granite.customProgramCacheKey=()=>'lake-stone-scanned-01';
 granite.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{bankNoise:{value:lut},grainAO:{value:boulders.paint.stoneA},shoreT:waveTime});
    const v='varying vec3 bankP;varying float rockLevel;\n';
    sh.vertexShader=v+sh.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       bankP=(instanceMatrix*vec4(position,1.)).xyz;rockLevel=position.y;
    `);
    sh.fragmentShader=v+'uniform sampler2D bankNoise,grainAO;uniform float shoreT;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec2 nearPt=bankP.xz+.41*bankP.y;
       vec3 patchLS=texture2D(bankNoise,nearPt*.137).rgb;
       float pocket=texture2D(grainAO,vMapUv).r;
       float tide=bankP.y+.064*sin(bankP.x*2.41+shoreT*1.21)+.173*(patchLS.g-.513);
       float stain=1.-smoothstep(.053,.422,tide);
       float growth=smoothstep(.472,.711,.61*patchLS.r+.498*patchLS.g+.083*rockLevel);
       vec3 hue=mix(vec3(1.),vec3(.418,.611,.664),stain);
       vec3 boulder=diffuseColor.rgb*(.883+.411*patchLS.g)*(.51+.56*pocket);
       vec3 lichen=vec3(.103,.126,.059)*(.36+.744*patchLS.b);
       diffuseColor.rgb=mix(boulder,lichen,.694*growth*(1.-stain))*hue*(.656+.344*smoothstep(-.67,.36,rockLevel));
    `)
 };


 // Freshwater beaches use the same land surface, normal maps and time of
 // day as the rest of the island. Vary the sand-to-duff transition by
 // exposure and elevation instead of tinting all coastlines or the sea atlas.
 function wetMargin(){
   if(typeof landMat==='undefined'||!landMat)return;
   const before=landMat.onBeforeCompile,cache=landMat.customProgramCacheKey();
   landMat.customProgramCacheKey=()=>cache+'/reedMargin10';
   landMat.onBeforeCompile=function(sh,...rest){
     before.call(this,sh,...rest);
     const marker='vec3 bumps=mix(texture2D(sandN,duneCoord)';
     if(!sh.fragmentShader.includes('vec4 shoreSample10=atlasCoast10(uv)'))return;
     sh.fragmentShader=sh.fragmentShader.replace(marker,`
       bool lakeBank10=(wPos.x>2830.&&wPos.x<5450.&&wPos.z< -2000.&&wPos.z> -4790.)||
                       (wPos.x> -5480.&&wPos.x< -4170.&&wPos.z< -2600.&&wPos.z> -3980.);
       if(lakeBank10&&wPos.y<4.5){
          float inlandLS=95.5-dot(shoreSample10.rg,vec2(510.,1.9921875));
          float terrLS=smoothstep(-2.8,.1,inlandLS)*(1.-smoothstep(18.,33.,inlandLS));
          float waveLS=.5+.24*sin(dot(uv,vec2(.0361,.074)))+.175*cos(dot(uv,vec2(.0887,-.103)));
          float patchLS=clamp(.73*waveLS+.76*(moss.r-.381)+.118*terrainA.g,.0,1.);
          float rockLS=smoothstep(.13,.9,.71*patchLS+.43*moss.g);
          float fleckLS=clamp(.4*moss.g+.31*granule.r+.36*grains.b,.0,1.);
          float lineLS=.239+patchLS*1.291+(fleckLS-.41)*.623;
          float wetLS=1.-smoothstep(.041,.533,wPos.y+.256*(fleckLS-.38));
          vec3 shaleLS=mix(vec3(.107,.109,.091),vec3(.295,.271,.207),fleckLS);
          vec3 clayLS=mix(vec3(.196,.172,.121),vec3(.408,.355,.236),fleckLS);
          vec3 bankLS=mix(shaleLS,clayLS,rockLS)*(.92+.281*irregularity)*(1.-.28*wetLS);
          vec3 mossLS=mix(vec3(.084,.119,.058),vec3(.237,.257,.131),rockLS)*(.79+.62*moss.g);
          sand=mix(sand,bankLS,terrLS*(1.-.121*smoothstep(.71,.96,patchLS)));
          turf=mix(turf,mossLS,terrLS*.548);
          grass=max(grass,terrLS*smoothstep(lineLS-.196,lineLS+.521,wPos.y));
       }
     `+marker)
   }
 }
 wetMargin();

 // Low eroded shelves. Every point on the visible intertidal skin belongs
 // to the same triangles queried by walking, swimming and aerial landing.
 // One shelf cannot stitch to the next across an inlet.
 const shelfMesh=form(9401,({vertex,quad})=>{
    const rows=[];
    for(let j=0;j<=5;j++){
       const row=[];
       for(let i=0;i<=10;i++){
          const u=i*.2-1,t=j*.2;
          const arc=1-u*u,cut=.17*sin(u*6.14+.91)+.081*cos(u*12.8);
          const x=u+.159*sin(t*2.15)*arc,z=-.749+t*(1.206+(.668+cut)*arc);
          const shoulder=.83+.224*sin(5.4*u+.9)+.124*cos(8.7*u-t*3.2);
          const fade=S(.0,.47,t)*S(0,.483,1-t)*S(0,.578,1-abs(u));
          const height=-.228-.964*z+1.014*shoulder*fade-(j===5?.36:0);
          row.push(vertex([x,height,z],height>.43?0x84836a:height>.07?0x9d907a:0x786e5e,.79+.28*hash(i,j)))
       }
       if(j)for(let i=0;i<10;i++)quad(rows[j-1][i],row[i],row[i+1],rows[j-1][i+1]);
       rows.push(row)
    }
 });
 // Mid-distance texture is supplied by clumps of low alder and bank scrub.
 // The skirts disappear into the terrain. These are not additional tree
 // trunks or road blockers. Nearest foliage uses the existing reed assets.
 const edgeCrown=form(73455,({vertex,tri,quad,rng})=>{
    for(let j=0;j<6;j++){
       const x=(j-2.5)*.288,z=rng(-.273,.238),w=rng(.262,.463),h=(1-.477*abs(x))*rng(.539,1.273);
       const shades=[0x4b653c,0x395641,0x5a7041,0x668143,0x3d6041,0x738647];
       const c=shades[j],top=vertex([x+rng(-.12,.12),h,z+rng(-.11,.13)],c,1.16);
       const shoulder=[],low=[];
       for(let n=0;n<6;n++){
          const a=tau*n/6+j;
          shoulder.push(vertex([x+w*.762*cos(a),h*rng(.478,.849),z+.387*sin(a)],c,rng(.678,1.173)));
          low.push(vertex([x+w*cos(a-.142),-.262,z+.414*sin(a-.142)],c,.434))
       }
       for(let n=0;n<6;n++){
          const k=(n+1)%6;
          tri(top,shoulder[k],shoulder[n]);quad(low[n],shoulder[n],shoulder[k],low[k])
       }
    }
 });


 const mats=new T.PlaneGeometry(1,1).rotateX(-.5*PI);
 const ripple=new T.RingGeometry(.966,1,42,1,.141,5.94).rotateX(-.5*PI);
 const groups=[],cells=new Map(),margins=new Map(),sites=LakeWalk100.sites;
 const footprints=[],counts={},reserved=partial9.walk100.reserved;
 const key=(x,z)=>Math.floor(x/24)*2048+Math.floor(z/24);
 const pathKey=(x,z)=>Math.floor(x/6)*8192+Math.floor(z/6);
 function batch(g,m,name,cap,far){
    const mesh=new T.InstancedMesh(g,m,cap);
    mesh.name='湖岸 · '+name;mesh.frustumCulled=false;mesh.receiveShadow=true;
    mesh.setColorAt(0,new T.Color());mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.instanceColor.setUsage(T.DynamicDrawUsage);
    mesh.count=0;mesh.visible=false;root.add(mesh);
    const id=groups.length;
    groups.push({id,mesh,cap,range:far,tri:(g.index||g.attributes.position).count/3});
    counts[name]=0;return id
 }
 moss.forceSinglePass=rings.forceSinglePass=true;
 const tuft=batch(rush(false),leaf,'林下莎草',284,75),
       frond=batch(fern,leaf,'复叶蕨',39,41),
       flowers=batch(floorBloom,leaf,'野花丛',33,49),
       strand=batch(rush(true),leaf,'香蒲与芦苇',66,127),
       leafFall=batch(duff,leaf,'斑驳落叶',62,29),
       bed=batch(mats,moss,'林地苔斑',234,74),
       pebble=batch(gravel,rock,'卵石滩',41,48),
       under=batch(scrub,leaf,'斑荫野灌',48,75),
       stone=batch(horizonLOD9.stone(boulders.geo.stone1L),granite,'潮痕岩',32,128),
       slate=batch(horizonLOD9.stone(boulders.geo.stone5L),granite,'湖岸片岩',19,118),
       lily=batch(pads,wetLeaf,'睡莲',34,69),
       buttress=batch(roots,timber,'露根',19,40),
       fan=batch(shelfMesh,rock,'冲积岬角',71,1350),
       hedge=batch(edgeCrown,leaf,'浅岸灌丛',128,1350),
       birds=batch(waterfowl,plumage,'滨水小䴙䴘',4,78),
       trails=batch(ripple,rings,'微波',9,51);
 const catalogue=groups.map(q=>q.mesh.name.slice(5));
 function keepPoint(p,r){
    const k=pathKey(p.x,p.z);
    if(!margins.has(k))margins.set(k,[]);
    margins.get(k).push({x:p.x,z:p.z,r})
 }
 for(let i=0;i<2;i++){
    const a=sites[i],b=LakeLinks100.links[i];
    for(let j=0;j<a.track.length;j+=3)keepPoint(a.track[j],i?1.637:1.811);
    for(let j=0;j<b.points.length;j+=2)keepPoint(b.points[j],1.802);
    keepPoint(a.entry,3.479);keepPoint(b.entryHut,4.078);
    if(i===0){
       keepPoint(a.at(0,20),8.673);keepPoint(a.at(9.2,20),2.17)
    }else{
       keepPoint(a.at(-11,5),6.621);keepPoint(a.at(-11,10.391),2.516);
       keepPoint(a.extra,5.814)
    }
 }
 function corridor(x,z,r=0){
   const u=x-sites[1].station.x,v=z-sites[1].station.z,a=sites[1].yaw;
   const along=u*sin(a)-v*cos(a),side=u*cos(a)+v*sin(a);
   return along>=-1-r&&along<68+r&&abs(side)<2.13+.507*max(0,along)+r
 }
 function clear(x,z,r){
   if(typeof TownWays10!=='undefined'&&TownWays10.reserved(x,z,r+1.2))return false;
    if(Province.star10?.reserve(x,z,r))return false;
    if(corridor(x,z,r))return false;
    if(Arteries10.distance(x,z)<r+1.071)return false;
    const k=pathKey(x,z);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
       const list=margins.get(k+i*8192+j);
       if(list)for(let a of list)if(sq(x-a.x)+sq(z-a.z)<sq(a.r+r))return false
    }
    return true
 }
 // Shore tiles are 288 m wide with 72 intervals at walking distance.
 // Follow their actual diagonal split instead of projecting a flat decal
 // through a convex shoulder. Eight-metre inland samples are coincident.
 function surface(x,z){
    const X=4*Math.floor(x/4),Z=4*Math.floor(z/4),u=.25*(x-X),v=.25*(z-Z);
    const a=groundY(X,Z),c=groundY(X+4,Z+4),b=u>v?groundY(X+4,Z):groundY(X,Z+4);
    const dx=(u>v?b-a:c-b)*.25,dz=(u>v?c-b:b-a)*.25;
    return [a+dx*(x-X)+dz*(z-Z),dx,dz]
 }
 const rnd=random(8873241);
 function deposit(id,x,z,w,h,d,angle,ink,dy=0,lean=true){
    const k=key(x,z);let cell=cells.get(k);
    if(!cell){
       cell={x:24*Math.floor(x/24)+12,z:24*Math.floor(z/24)+12,items:[]};
       cells.set(k,cell)
    }
    const [base,dx,dz]=id===lily?[0,0,0]:surface(x,z);
    cell.items.push({id,x,z,y:base+dy,w,h,d,angle,ink,dx:lean?dx:0,dz:lean?dz:0});
    counts[catalogue[id]]++;
    return base+dy
 }
 function leafBank(x,z,scale,cool){
    const angle=rnd(0,tau),w=rnd(.86,1.217)*scale;
    if(!clear(x,z,.665*w))return;
    const richness=rnd(.78,1.128);
    deposit(tuft,x,z,w,.94*scale,rnd(.683,1.126)*scale,angle,
        shade(cool?0xc7ecbb:0xffeeb3,richness),-.031*scale);
    if(rnd()<.414)deposit(bed,x,z,2.417*scale,1,1.717*scale,angle,
        shade(cool?0x526631:0x817348,rnd(.711,1.192)),.022)
 }
 function litter(x,z,s){
    if(!clear(x,z,.726*s))return;
    deposit(leafFall,x,z,s,1,s,rnd(0,tau),shade(0xffe5cd,rnd(.584,1.141)),.023);
    if(rnd()<.67)deposit(bed,x,z,s*2.651,1,s*1.951,rnd(0,tau),shade(0x76623c,rnd(.736,1.11)),.013)
 }
 function boulder(x,z,r,beach){
    const a=rnd(0,tau),height=r*rnd(.354,.913),rz=r*rnd(.446,.882);
    if(!clear(x,z,r*1.21)||reserved(x,z,r*.617))return;
    const y=deposit(hash(Math.round(x*15),Math.round(z*27))<.39?slate:stone,x,z,r,height,rz,a,shade(beach?0xf7efdc:0xdce6bc,rnd(.79,1.231)),-height*.328);
    deposit(bed,x,z,r*2.56,1,rz*2.623,a,shade(0x342e20),.014);
    if(height>.346&&y+height>.106){
       block(x,z,1.738*r,1.789*rz,a/rad,y-height,y+.883*height,'rock');
       footprints.push({x,z,y,r,rz,height})
    }
 }
 function thicket(x,z,amount){
    if(coast(x,z)>-6.7)return;
    for(let i=0;i<3;i++){
       const a=rnd(0,tau),r=i===0?0:rnd(.731,1.626);
       const u=x+r*cos(a),v=z+r*sin(a),w=amount*rnd(.671,1.284);
       if(!clear(u,v,1.114*w))continue;
       deposit(under,u,v,w,rnd(.583,1.119)*w,w*.862,a,shade(rnd()>.48?0xc9d394:0xb8dba1,rnd(.738,1.132)),-.034);
       if(i===0)deposit(bed,u,v,w*3.87,1,w*3.28,a,shade(0x36502b,.912),.02)
    }
 }
 function verge(path,i,link){
    let d=0,run=0,last=path[0];
    for(let j=1;j<path.length-1;j++){
       const pos=path[j],dx=pos.x-last.x,dz=pos.z-last.z,len=hypot(dx,dz);
       d+=len;run+=len;last=pos;
       if(!len||d<(link?22:5))continue;
       if(run<(link?2.27:1.792))continue;
       run=0;
       if(coast(pos.x,pos.z)>-2.4)continue;
       const side=rnd()<.5?-1:1;
       const point=(u,v)=>[pos.x+side*u*dz/len+v*dx/len,pos.z-side*u*dx/len+v*dz/len];
       const density=noise(pos.x*.037,pos.z*.037);
       const full=density>.496;
       if(rnd()>.397+.716*density)continue;
       const gap=rnd(2.532,link?12.633:12.732),spread=rnd(.646,2.073);
       for(let k=0,n=full?11:5;k<n;k++){
          const [x,z]=point(gap+rnd(-1.237,1.441)*spread,rnd(-2,2)*spread);
          if(coast(x,z)>-2.17)continue;
          leafBank(x,z,rnd(.559,1.138),full)
       }
       const [x,z]=point(gap,.0);
       if(full||rnd()<.44)thicket(x,z,full?1.15:.82);
       if(clear(x,z,1.431)){
          const u=rnd(.678,1.721);
          const id=rnd()<.228?flowers:frond;
          deposit(id,x,z,u,u*rnd(.73,1.086),u,rnd(0,tau),shade(i?0xdcebb9:0xfef3c9,rnd(.722,1.143)),-.049*u);
          if(rnd()<.349)boulder(x+1.139,z-.849,rnd(.253,1.146),false)
       }
       for(let j=0;j<(full?4:2);j++){
          const [a,b]=point(rnd(2.741,4.481),rnd(-2.03,1.923));
          if(coast(a,b)<-1.765)litter(a,b,rnd(.361,.915))
       }
    }
 }
 function shoreline(site,index){
    const cluster=Province.rings[15+index],center=site.at(0,0);
    for(let j=0;j<cluster.length;j++){
       let [x,z]=cluster[j];
       if(sq(x-center.x)+sq(z-center.z)>sq(149))continue;
       const a=coast(x+2,z)-coast(x-2,z),b=coast(x,z+2)-coast(x,z-2),d=hypot(a,b);
       if(d<1.51)continue;
       const nx=a/d,nz=b/d,delta=coast(x,z);x-=nx*delta;z-=nz*delta;
       const offset=(u,v)=>[x+u*nz+v*nx,z-u*nx+v*nz];
       const dune=noise(x*.038+12,z*.051);
       const damp=noise(x*.146,z*.148);
       // The reed bed has dense connected stands separated by open
       // sandy runs. Pale juvenile blades fringe the darker taller culms.
       if(damp>.458&&dune>.422&&rnd()<.77){
          const drift=rnd(-1.587,.939),span=rnd(1.14,3.33);
          for(let j=0;j<13;j++){
             const side=rnd(-1,1),near=rnd(-.831,.779);
             const [u,v]=offset(side*span,drift+near+.31*side);
             if(!clear(u,v,1.322))continue;
             const size=(1.09-.411*abs(side)-.21*abs(near))*rnd(.874,1.267);
             const long=j%3===0||near<.14;
             deposit(long?strand:tuft,u,v,size*rnd(1.12,1.54),size*rnd(.734,1.182),size*rnd(.846,1.424),rnd(0,tau),
                shade(long?(index?0xdacda3:0xb5cfa3):0xf6e9ac,rnd(.737,1.143)),-.047);
             if(j%3===0)deposit(bed,u,v,size*3.115,1,size*2.516,rnd(0,tau),shade(0x736345),.012)
          }
       }
       if((dune<.47||damp<.413)&&rnd()<.619){
          const w=rnd(.417,1.561),r=offset(rnd(-.428,.824),rnd(-2.13,1.986));
          boulder(...r,w,true);
          for(let k=0;k<3;k++){
             const [u,v]=offset(rnd(-2.168,2.148),rnd(-3.139,.534));
             if(!clear(u,v,1.537))continue;
             const ss=rnd(.316,1.415);
             deposit(pebble,u,v,ss,ss,rnd(.644,1.351)*ss,rnd(0,tau),shade(0xe0ddcf,rnd(.776,1.211)),.007)
          }
       }
       for(let c=0;c<12;c++){
          const [u,v]=offset(rnd(-4.264,4.964),rnd(-34.41,-4.738));
          if(noise(u*.101,v*.079)<.364||coast(u,v)>-5.8)continue;
          if(c===0&&dune>.44)thicket(u,v,1.074);
          if(c===7&&damp>.41)thicket(u-nx*14.33,v-nz*14.33,1.129);
          leafBank(u,v,rnd(.516,1.274),c%4>0);
          if(c%4===0&&clear(u,v,.987)){
             let size=rnd(.631,1.024);
             deposit(c===4?flowers:frond,u,v,size,size,size,rnd(0,tau),shade(0xf4e8cb,rnd(.72,1.104)),-.032)
          }
       }
       if(rnd()<.16&&dune>.368){
          for(let j=0;j<4;j++){
             const [u,v]=offset(rnd(-2.39,2.46),rnd(2.17,7.19));
             if(coast(u,v)<1.42||!clear(u,v,1.051))continue;
             const size=rnd(.48,1.13);
             deposit(lily,u,v,size,size,size,rnd(0,tau),shade(0xe6e3cb,rnd(.87,1.139)),.047)
          }
       }
    }
    // Two pockets flank the wading steps. The entire throwing sector and
    // the outer stair of the telescope pier are kept open.
    for(let side of [-1,1])for(let i=0;i<15;i++){
       const v=(index?15.32:21.841)+rnd(-3.342,3.714);
       const u=(index?-11:0)+side*((index?8.911:13.47)+rnd(-2.273,2.154));
       const p=site.at(u,v);
       if(!clear(p.x,p.z,1.127)||coast(p.x,p.z)<1.62||rnd()<.36)continue;
       const size=rnd(.517,1.027);
       deposit(lily,p.x,p.z,size,size,size,rnd(0,tau),shade(0xf1ebcf,rnd(.732,1.191)),.049)
    }
 }
 for(let i=0;i<2;i++){
   shoreline(sites[i],i);
   verge(sites[i].track,i,false);
   verge(LakeLinks100.links[i].points,i,true)
 }


 // A coarse spatial index contains only the two lake rims; no city tiles,
 // public paths or lake islands are regenerated. The fine reed clumps retain
 // their original 24 m culling cells and the original random stream.
 const banks=new Map(),shoreStats=[],bankKey=(x,z)=>Math.floor(x/144)*256+Math.floor(z/144);
 const shelfPos=shelfMesh.attributes.position,shelfIdx=shelfMesh.index.array;
 function broad(id,x,y,z,w,h,d,a,ink){
    const key=bankKey(x,z);
    let section=banks.get(key);
    if(!section)banks.set(key,section={x:144*(Math.floor(x/144)+.5),z:144*(Math.floor(z/144)+.5),items:[]});
    section.items.push({id,x,y,z,w,h,d,a,ink});counts[catalogue[id]]++
 }
 function freeBank(x,z,r){
    if(!clear(x,z,r)||reserved(x,z,r))return false;
    if(typeof LakeLinks100.reserved==='function'&&LakeLinks100.reserved(x,z,r))return false;
    if(typeof CoastLink100!=='undefined'&&CoastLink100.reserved(x,z,r))return false;
    if(typeof Boroughs10!=='undefined'&&Boroughs10.terrain?.jadeWest?.reserved(x,z,r))return false;
    // Avoid the approach to the switchbacks, the overwater street,
    // the original star walk, and the mountain hut's long sightline.
    if(x>4690-r&&x<5500+r&&z> -3416-r&&z< -3081+r)return false;
    // The surveyed fault starts above three metres and twelve metres
    // inland. Keep its face and foot clear, retaining the low wet fringe.
    if(x< -4870+r&&x> -5500-r&&z< -2850+r&&z> -3486-r&&
       (groundY(x,z)>2.21||coast(x,z)<-10.43))return false;
    if(sq(x-sites[x<0?1:0].station.x)+sq(z-sites[x<0?1:0].station.z)<sq(45+r))return false;
    return true
 }
 function marginsOfLake(index){
    const route=Province.rings[15+index],rand=random(26319+index*13661);
    const total={name:sites[index].name,bars:0,thickets:0,reeds:0,gravel:0,run:0};
    shoreStats.push(total);
    let gap=2,run=0,nextBar=0;
    for(let i=0;i<route.length;i++){
       const p=route[i],q=route[(i+1)%route.length];
       run+=hypot(p[0]-q[0],p[1]-q[1]);
       if(run<gap)continue;
       gap=run+rand(4.6,12.1);
       let [x,z]=p;
       const a=coast(x+5,z)-coast(x-5,z),b=coast(x,z+5)-coast(x,z-5),d=hypot(a,b);
       if(d<5.9)continue;
       const nx=a/d,nz=b/d,angle=Math.atan2(nx,nz);
       const delta=coast(x,z);if(abs(delta)>7)continue;
       x-=nx*delta;z-=nz*delta;
       if(!freeBank(x,z,3.71))continue;
       const shift=(u,v)=>[x+u*nz+nx*v,z-u*nx+nz*v];
       const wet=noise(.0117*x,.0165*z),exposure=noise(x*.026+38,z*.022);
       const grove=S(.249,.664,.621*wet+.379*exposure);
       if(run>nextBar&&exposure>.357&&rand()<.661){
          const w=rand(6.8,15.211),depth=rand(4.36,8.77);
          const h=depth/6.007,turn=angle+rand(-.114,.114),offset=-.037;
          if(freeBank(x,z,w+depth+2)&&coast(x+nx*7.7,z+nz*7.7)>5.86){
             const c=cos(turn),s=sin(turn);
             const world=k=>{
                const u=w*shelfPos.getX(k),v=depth*shelfPos.getZ(k);
                return [x+c*u+s*v,offset+shelfPos.getY(k)*h,z-s*u+c*v]
             };
             // A sheet's outermost row must terminate below the bed. Reject
             // sharp corners, avoiding ledges visible from below when swimming.
             const P=Array.from({length:shelfPos.count},(_,k)=>world(k));
             if(P.every(([u,y,v],k)=>k>10&&k<55&&k%11!==0&&k%11!==10||y<groundY(u,v)+.064)){
                const add=Skins10.create(0,0,0,3.36);
                for(let j=0;j<shelfIdx.length;j+=6)
                   add(P[shelfIdx[j]],P[shelfIdx[j+1]],P[shelfIdx[j+2]],P[shelfIdx[j+5]]);
                broad(fan,x,offset,z,w,h,depth,turn,shade(0xe3dfd4,rand(.831,1.043)));
                nextBar=run+w*1.94+rand(2,18);
                total.bars++
             }
          }
       }
       if(grove>.172&&rand()<grove*.966){
          const n=1+Math.floor(3.64*grove*rand());
          for(let j=0;j<n;j++){
             const [u,v]=shift(rand(-8.73,9.873),-rand(2.851,14.23)-j*1.715);
             const size=rand(2.428,6.436),alt=groundY(u,v);
             if(!freeBank(u,v,size+1.5)||alt<.278||alt>5.52)continue;
             const H=rand(1.361,5.242)*(.719+.54*wet)*(.87+.29*noise(.063*u,.031*v));
             broad(hedge,u,alt-.173,v,size,H,rand(2.453,6.432),angle+rand(-.712,.766),
               shade(index?0xbfd3c2:0xccdda9,rand(.81,1.267)));
             total.thickets++
          }
       }
       // Reed tongues, pebble fans and the occasional stone interrupt the
       // shallows next to the distant groves; no large new trunk colliders.
       const count=exposure>.462?8:3;
       for(let j=0;j<count;j++){
          const [u,v]=shift(rand(-4.881,4.129),rand(-3.88,1.841));
          if(!clear(u,v,1.637))continue;
          const size=rand(.688,1.439),y=groundY(u,v);
          if(y<-.41||y>.985)continue;
          if(wet>.443&&j%4){
             deposit(strand,u,v,size*1.15,size*.971,size*1.142,rand(0,tau),shade(0xc2cc9c,rand(.83,1.16)),-.055);
             total.reeds++
          }else{
             deposit(pebble,u,v,size*1.12,size*.845,size,rand(0,tau),shade(0xbfc6b9,rand(.867,1.193)),.01);
             total.gravel++
          }
       }
       if(exposure>.373&&rand()<.641){
          // Re-use eroded granite with a submerged foot along the wet edge.
          const [u,v]=shift(rand(-6.1,6.1),-rand(.49,3.86));
          if(!freeBank(u,v,5.627))continue;
          const size=rand(.49,1.554);
          boulder(u,v,size,true)
       }
    }
    total.run=Math.round(run)
 }

 marginsOfLake(0);marginsOfLake(1);
 const broadCells=[];
 function drawMargins(eye,q){
    const range=q===2?1320:q===1?1050:836;
    const i=Math.floor(eye.x/144),j=Math.floor(eye.z/144),reach=Math.ceil(range/144)+1;
    broadCells.length=0;
    for(let x=i-reach;x<=i+reach;x++)for(let z=j-reach;z<=j+reach;z++){
       const cell=banks.get(x*256+z);
       if(!cell)continue;
       const u=cell.x-eye.x,v=cell.z-eye.z;
       cell.distance=u*u+v*v;
       if(cell.distance<sq(range+116)&&!sight.outside(u,v,119,false))broadCells.push(cell)
    }
    broadCells.sort((a,b)=>a.distance-b.distance);
    const far2=sq(range),crowns=groups[hedge];
    for(const cell of broadCells)for(const row of cell.items){
       const u=row.x-eye.x,v=row.z-eye.z,r=u*u+v*v;
       if(r>far2||sight.outside(u,v,18,false))continue;
       if(row.id===hedge){
          if(r<sq(39)){
             // Resolve large, distant crown blocks into nearby twig clusters.
             for(let j=-1;j<=1;j++){
                const d=j*row.w*.477,x=row.x+cos(row.a)*d,z=row.z-sin(row.a)*d,s=row.h*.693;
                emit(under,x,groundY(x,z)-.09,z,s,s*.757,s,row.a+.71*j,row.ink)
             }
             continue
          }
          if(crowns.mesh.count>=crowns.room)continue
       }
       emit(row.id,row.x,row.y,row.z,row.w,row.h,row.d,row.a,row.ink)
    }
 }


 const sight=packScene9.horizon(),previous=new V(1e5,0,0),visible=[],up=new V(0,1,0);
 const mat4=new T.Matrix4(),normal=new V(),scale=new V(),origin=new V(),spin=new T.Quaternion(),tilt=new T.Quaternion();
 const states={quality:-1,instances:0,draws:0,triangles:0,roots:0,active:false};
 let quality=-1,habitat=-1,farAway=true;
 function emit(id,x,y,z,w,h,d,a,ink,dx=0,dz=0){
    const q=groups[id],o=q.mesh;
    if(o.count>=q.room)return false;
    spin.setFromAxisAngle(up,a);
    if(dx||dz){
       tilt.setFromUnitVectors(up,normal.set(-dx,1,-dz).normalize());spin.premultiply(tilt)
    }
    mat4.compose(origin.set(x,y,z),spin,scale.set(w,h,d));
    o.setMatrixAt(o.count,mat4);o.setColorAt(o.count,ink);o.count++;
    return true
 }
 function submit(q){
    const o=q.mesh,n=o.count;o.visible=n>0;
    if(!n)return;
    for(const attr of [o.instanceMatrix,o.instanceColor]){
       attr.clearUpdateRanges?.();attr.addUpdateRange?.(0,n*attr.itemSize);attr.needsUpdate=true
    }
 }
 function nearTree(x,y,z,height,kind,u){
    if(kind===4||height<4.1||!cells.has(key(x,z))||!clear(x,z,1.571))return;
    const d2=sq(x-previous.x)+sq(z-previous.z);
    if(d2>sq(quality===0?18:quality===1?26:35))return;
    const [base,dx,dz]=surface(x,z),r=clamp(height*.079,.561,1.313);
    const angle=(u??hash(Math.round(x*16),Math.round(z*17)))*tau;
    emit(buttress,x,base-.032,z,r,r,r,angle,shade(0xb2a390),dx,dz);
    emit(bed,x,base+.027,z,r*3.149,1,r*2.413,angle,shade(0x332e1f),dx,dz);
    const cluster=random(Math.imul(Math.round(x*17),16777619)^Math.round(z*19));
    for(let j=0;j<12;j++){
       const a=angle+2.399*j+cluster(-.24,.29),dist=r*(j<4?cluster(.67,1.42):cluster(1.14,3.86));
       const px=x+dist*cos(a),pz=z+dist*sin(a);
       if(!clear(px,pz,.636))continue;
       const [g,m,n]=surface(px,pz);
       const size=r*cluster(.582,1.181);
       if(j===0||j===5)emit(frond,px,g-.022,pz,size,size*1.081,size,a,shade(0xd4e1ab),m,n);
       else if(j<4)emit(leafFall,px,g+.024,pz,.921,1,.937,a,shade(0xbda57e),m,n);
       else if(j===8||j===9)emit(under,px,g-.023,pz,size*1.167,size*.913,size,a,shade(0xd5e5ae),m,n);
       else emit(tuft,px,g-.027,pz,size,size*.837,size,a,shade(0xd3ddab),m,n)
    }
 }
 function rooted(eye){
    const r=quality===0?18:quality===1?26:35;
    if(typeof Nature10.forTrees==='function'){
       Nature10.forTrees(eye.x,eye.z,r,nearTree);return
    }
    // Earlier tree builds only published their near and mid bark matrices.
    for(let o of Nature10.root.children){
       if(!o.visible||!o.isInstancedMesh||!/(树皮|侧枝)$/.test(o.name))continue;
       const data=o.instanceMatrix.array;
       for(let i=0;i<o.count*16;i+=16){
          const x=data[i+12],z=data[i+14],h=data[i+5];
          if(sq(x-eye.x)+sq(z-eye.z)<r*r)nearTree(x,data[i+13]+.012*h,z,h,0)
       }
    }
 }
 // The excursion parameter has a positive derivative: feeding slows
 // progress, but the family never jumps or flips when a visit resumes.
 const nests=sites.map((site,i)=>{
    const a=PI-site.yaw;
    return {centre:site.at(i?6.521:12.63,i?28.112:33.739),c:cos(a),s:sin(a),a}
 });
 function birdPose(index,j,t,out){
    const {centre,c,s}=nests[index];
    const phase=t*.226+index*2.84,run=phase+.275*sin(phase*2.0+.4);
    const f=run-.148*j,young=j===2,follow=young?.073*sin(1.123*t):.041*j*sin(.817*t);
    const du=1.794*sin(f)-j*.831+follow,dv=1.07*cos(f)+.591*j+.087*sin(2*f);
    const next=t*.1347+.343*j+.126*index;
    const cycle=next-Math.floor(next);
    const dive=S(.296,.356,cycle)*(1-S(.421,.506,cycle));
    const chew=.066*sin(73.*cycle)*S(.429,.478,cycle)*(1-S(.509,.612,cycle));
    const bearing=nests[index].a+Math.atan2(1.794*cos(f),-1.07*sin(f)+.174*cos(2*f));
    out.x=centre.x+c*du+s*dv;out.z=centre.z-s*du+c*dv;
    out.k=young?.563:j?.884:.964;
    out.a=bearing+.054*sin(t*4.622+j);
    out.dip=.029+.038*sin(t*3.67+j)+dive*(young?1.154:1.096)+chew;
    out.turn=(.298*sin(.913*t+j*2.48)+.143*cos(1.92*t+j))*(1-.9*dive);
    out.young=young?1:0;
    out.y=.004+out.k*(.007*sin(t*3.46+f)-.019*dive);
    out.touch=dive>.673;
    return out
 }
 const birdSample={},wakeSample={},white=new T.Color(0xffffff),ringInk=new T.Color();
 function flock(t,eye){
    const a=groups[birds],b=groups[trails];
    a.mesh.count=b.mesh.count=0;
    if(habitat>=0){
       const centre=nests[habitat].centre;
       const d2=eye.distanceToSquared(centre);
       if(d2<sq(quality===0?47:79)&&!sight.outside(centre.x-eye.x,centre.z-eye.z,5,false)){
          const near=quality===0?10:quality===1?16:24;
          const geo=d2<sq(near+(a.mesh.geometry===waterfowl?1.7:0))?waterfowl:smallFowl;
          a.mesh.geometry=geo;a.tri=geo.index.count/3;
          // Twelve game weeks form a local feather cycle; no system date,
          // timer or modification of the shared clock is needed.
          const days=typeof IslandClock==='undefined'?0:IslandClock.total/1440;
          const moult=.5-.5*cos(days*tau/84);
          const buffer=geo.attributes.grebeMotion;
          for(let j=0;j<3;j++){
             const p=birdPose(habitat,j,t,birdSample);
             const k=p.k;
             if(corridor(p.x,p.z,.46))continue;
             buffer.setXYZW(a.mesh.count,p.dip,p.turn,p.young,sat(moult*.91+(j===1?.089:0)));
             emit(birds,p.x,p.y,p.z,k,k,k,p.a,white);
             // The wake is evaluated from the earlier path, not dragged
             // rigidly behind the current heading around a bend.
             for(let n=0;n<2;n++){
                const u=(j*.291+n*.5+t*.563)%1;
                const past=birdPose(habitat,j,t-u*1.776,wakeSample);
                const x=past.x-.131*k*sin(past.a),z=past.z-.131*k*cos(past.a);
                if(!corridor(x,z,.48))emit(trails,x,.021,z,k*(.151+u*.62),1,k*(.139+u*.458),past.a,
                  ringInk.setRGB(.26,.59,.534).multiplyScalar(1.51-.44*u))
             }
             if(p.touch){
                const x=p.x+.341*k*sin(p.a+p.turn),z=p.z+.341*k*cos(p.a+p.turn);
                if(!corridor(x,z,.45))emit(trails,x,.018,z,.177*k,1,.142*k,p.a,ringInk.setRGB(.54,.76,.713))
             }
          }
          buffer.needsUpdate=true
       }
    }
    submit(a);submit(b)
 }

 // Resolve the nearest detail first. Cull the smallest additional groups
 // if all materials overlap in the reflection of a busy cove.
 const trimOrder=[leafFall,flowers,bed,frond,tuft,under,hedge,pebble,strand,lily,buttress,slate,stone];
 function budget(q){
    let n=0,t=0;
    for(const g of groups){
       const count=g.id<birds?g.requested:g.mesh.count;
       g.mesh.count=count;g.mesh.visible=count>0;
       if(count){n++;t+=g.tri*count}
    }
    const ceiling=q===0?41200:q===1?61500:84600;
    for(let i=0;i<trimOrder.length&&(n>14||t>ceiling);i++){
       const g=groups[trimOrder[i]],o=g.mesh;
       if(!o.count)continue;
       const lost=n>14?o.count:min(o.count,Math.ceil((t-ceiling)/g.tri));
       t-=lost*g.tri;o.count-=lost;
       if(!o.count){n--;o.visible=false}
    }
 }
 function refresh(camera,q,force){
    const eye=camera.position;
    // A cheap basin test rejects every out-of-district camera. The plate
    // geometry is static and no shoreline search takes place on idle frames.
    const west=eye.x> -5630&&eye.x< -4030&&eye.z< -2450&&eye.z> -4120;
    const east=eye.x>2650&&eye.x<5630&&eye.z< -1810&&eye.z> -4970;
    if(eye.y>428||(!east&&!west)){
       if(!farAway)for(let g of groups){g.mesh.visible=false;g.mesh.count=0}
       states.draws=states.instances=states.triangles=states.roots=0;
       states.active=false;root.visible=false;habitat=-1;farAway=true;quality=-1;return
    }
    root.visible=true;farAway=false;states.active=true;habitat=west?1:0;
    const rescan=sight.moved(camera,force)||q!==quality||force||previous.distanceToSquared(eye)>5.69;
    if(rescan){
       quality=q;previous.copy(eye);states.quality=q;
       const lod=q===2?1:q===1?.807:.624,maxReach=134*lod;
       for(let g of groups){
          g.mesh.count=0;
          g.room=g.id>=birds?g.cap:Math.ceil(g.cap*(q===2?1:q===1?.734:.429));
          g.distance=sq(lod*g.range)
       }
       visible.length=0;
       const i=Math.floor(eye.x/24),j=Math.floor(eye.z/24),margin=Math.ceil(maxReach/24)+1;
       for(let u=i-margin;u<=i+margin;u++)for(let v=j-margin;v<=j+margin;v++){
          const cell=cells.get(u*2048+v);if(!cell)continue;
          const x=cell.x-eye.x,z=cell.z-eye.z;
          cell.radius=x*x+z*z;
          if(cell.radius<sq(maxReach+18)&&!sight.outside(x,z,21,false))visible.push(cell)
       }
       visible.sort((a,b)=>a.radius-b.radius);
       if(visible.length&&visible[0].radius<sq(57)&&abs(eye.y-groundY(eye.x,eye.z))<38)rooted(eye);
       for(let cell of visible)for(let a of cell.items){
          const g=groups[a.id],x=a.x-eye.x,z=a.z-eye.z;
          if(g.mesh.count>=g.room||x*x+z*z+sq(a.y-eye.y)>g.distance||sight.outside(x,z,2.47,false))continue;
          emit(a.id,a.x,a.y,a.z,a.w,a.h,a.d,a.angle,a.ink,a.dx,a.dz)
       }
       drawMargins(eye,q);
       for(let g of groups)if(g.id<birds){g.requested=g.mesh.count;submit(g)}
    }
    flock(waveTime.value,eye);budget(q);states.roots=groups[buttress].mesh.count;
    states.instances=states.triangles=states.draws=0;
    for(let g of groups)if(g.mesh.visible){
       states.instances+=g.mesh.count;states.triangles+=g.mesh.count*g.tri;states.draws++
    }
 }
 detailCallbacks.push(refresh);
 return {root,states,counts,footprints,clear,corridor,refresh,shoreStats,birdPose:(habitat,member,t)=>birdPose(habitat,member,t,{})}
})();
