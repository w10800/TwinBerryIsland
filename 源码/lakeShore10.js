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
 const waterfowl=form(894,({oval,blade,stem})=>{
    oval([0,.104,-.031],.153,.137,.294,0x987552,12,6);
    oval([0,.159,.079],.14,.128,.142,0x775237,9,5);
    for(let s of [-1,1]){
      oval([s*.106,.151,-.082],.059,.085,.184,0x625241,8,4);
      blade([s*.147,.191,.014],[s*.157,.173,-.123],[s*.103,.134,-.292],.026,1.28,0x3b6865,0xe1d8b9);
      stem([s*.039,.135,-.213],[s*.071,.197,-.379],.053,.008,0x382f27,5)
    }
    stem([0,.164,.123],[0,.276,.148],.07,.064,0x996538,8);
    oval([0,.294,.166],.089,.094,.111,0x37615a,10,6);
    oval([0,.236,.149],.079,.019,.074,0xe5ded0,10,3);
    for(let s of [-1,1])oval([s*.076,.311,.209],.013,.013,.014,0x151816,5,3);
    oval([0,.274,.288],.049,.024,.094,0xd9a348,7,4)
 });
 const leaf=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
 const rock=R8.phong('山湖 · 雨蚀与苔衣',0xffffff,19,0x3c4645,{vertexColors:true});
 const timber=R8.phong('林径 · 盘根',0xffffff,7,0x141d11,{vertexColors:true});
 const moss=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 const wetLeaf=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
 const plumage=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
 const rings=new T.MeshBasicMaterial({color:0xa8d6c6,side:T.DoubleSide,transparent:true,opacity:.421,depthWrite:false});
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
         `:type>=4?waveCode:''}
       `);
       sh.fragmentShader=vary+'uniform sampler2D bankNoise,surfTile;uniform float shoreNight,shoreT;\n'+sh.fragmentShader;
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


 const mats=new T.PlaneGeometry(1,1).rotateX(-.5*PI);
 const ripple=new T.RingGeometry(.952,1,24,1,.181,5.627).rotateX(-.5*PI);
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
 function flock(t,eye){
    const a=groups[birds],b=groups[trails];
    a.mesh.count=b.mesh.count=0;
    if(habitat>=0){
       const site=sites[habitat],u=habitat?6.521:12.63,v=habitat?28.112:33.739;
       const near=eye.distanceToSquared(site.station)<sq(quality===0?46:74);
       if(near){
          const f=t*.233+habitat*2.84,dx=1.79*cos(f),dz=-1.08*sin(f);
          const bearing=PI-site.yaw+Math.atan2(dx,dz);
          for(let i=0;i<(habitat?3:2);i++){
             const k=i===0?1:i===1?.863:.463;
             const p=site.at(u+1.79*sin(f)-i*.77,v+1.08*cos(f)+i*.57);
             const angle=bearing+.098*sin(3.92*f+i);
             emit(birds,p.x,.044,p.z,k,k,k,angle,shade(i===0?0xffeace:i===1?0xc3b395:0xfed594));
             for(let j=0;j<2;j++){
               const cycle=(i*.37+j*.5+t*.417)%1,w=(.234+cycle*.933)*k;
               const dist=(.151+cycle*.627)*k;
               emit(trails,p.x-dist*sin(angle),.059,p.z-dist*cos(angle),w,1,w*.63,angle,
                     shade(0xffffff,(1-cycle)*.587+.632))
             }
          }
       }
    }
    submit(a);submit(b)
 }
 function refresh(camera,q,force){
    const eye=camera.position;
    // No walk between the two small rectangles. A normal town, airport or
    // high-altitude frame does not iterate a single shoreline cell.
    const west=eye.x> -5024&&eye.x< -4424&&eye.z< -2734&&eye.z> -3281;
    const east=eye.x>3254&&eye.x<4148&&eye.z> -3010&&eye.z< -2010;
    if(eye.y>201||(!east&&!west)){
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
       for(let g of groups)if(g.id<birds)submit(g);
       states.roots=groups[buttress].mesh.count
    }
    flock(waveTime.value,eye);
    states.instances=states.triangles=states.draws=0;
    for(let g of groups)if(g.mesh.visible){
       states.instances+=g.mesh.count;states.triangles+=g.mesh.count*g.tri;states.draws++
    }
 }
 detailCallbacks.push(refresh);
 return {root,states,counts,footprints,clear,corridor,refresh}
})();
