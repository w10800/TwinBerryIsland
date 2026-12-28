// 镜山湖 · fractured scarp. The contact solver and the renderer use the
// same indexed surfaces, even when the camera is over the opposite bank.
const Escarpment10=(()=>{
 'use strict';
 const {hash,noise}=R8,root=R8.group('镜山湖 · 断层与岩隙',scene);
 const west=-5472,east=-4896,north=-3456,south=-2880;
 const inRange=(x,z,r=0)=>x>=west-r&&x<=east+r&&z>=north-r&&z<=south+r;
 const rng=seed=>(a=0,b=1)=>a+(b-a)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const rocks=[],batches=[],list=new Map(),cells=new Map(),areas=[];
 const key=(u,v)=>u*128+v;
 const index=v=>Math.floor(v/6);
 const terrain=groundY;
 const sq=v=>v*v;
 const street=(x,z)=>Arteries10.distance(x,z);
 const hearth=Boroughs10.towns.find(a=>a.key==='hearth');
 function safe(x,z,r){
   if(typeof TownWays10!=='undefined'&&TownWays10.reserved(x,z,r+1.2))return false;
    if(!inRange(x,z,-r)||street(x,z)<6.24+r)return false;
    const d=-coast(x,z);
    if(d<max(14.86,12.519+r)||d+r>109.54||terrain(x,z)<=3.21)return false;
    if(hearth&&hypot((x-hearth.x)/(hearth.w+r+5),(z-hearth.z)/(hearth.d+r+5))<.907)return false;
    if(partial9.walk100?.reserved(x,z,r+3.5))return false;
    return true
 }
 const transform=(x,y,z,w,h,d,a,lean,roll)=>new T.Matrix4().compose(
    new V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(lean,a,roll,'YXZ')),new V(w,h,d));
 function submit(g,m,transform,color,far,span,stone){
    let b=list.get(g);
    if(!b){b={g,m,records:[],stone};list.set(g,b)}
    const e=Float32Array.from(transform.elements);
    b.records.push({e,x:e[12],y:e[13],z:e[14],color,far,span})
 }
 // Index projected triangles in 6 m cells. Store one set of transformed
 // vertices per rock, and share the original index buffers with Three.
 function register(g,tr,info){
    const n=rocks.length,src=g.attributes.position,indices=g.index.array;
    const points=new Float32Array(src.count*3),m=tr.elements;
    let embedded=0,exposed=0,top=-1e3,bottom=1e3,edge=1e3,back=0,low=1e3,above=0;
    for(let i=0;i<src.count;i++){
       const u=src.getX(i),v=src.getY(i),s=src.getZ(i);
       const x=points[i*3]=m[0]*u+m[4]*v+m[8]*s+m[12];
       const y=points[i*3+1]=m[1]*u+m[5]*v+m[9]*s+m[13];
       const z=points[i*3+2]=m[2]*u+m[6]*v+m[10]*s+m[14];
       const ground=terrain(x,z),d=-coast(x,z),h=y-ground;
       if(!inRange(x,z)||ground<3.01||d>109.999)return false;
       if(h<-.029)embedded++;
       if(h>.053)exposed++;
       top=max(y,top);bottom=min(y,bottom);low=min(low,ground);
       edge=min(edge,d);back=max(back,d);above=max(above,h)
    }
    if(min(embedded,exposed)<src.count*.066||above<.283)return false;
    const first=n*2048;
    for(let j=0;j<indices.length;j+=3){
       const a=indices[j]*3,b=indices[j+1]*3,c=indices[j+2]*3;
       const il=index(min(points[a],points[b],points[c])-.027),ir=index(max(points[a],points[b],points[c])+.027);
       const jl=index(min(points[a+2],points[b+2],points[c+2])-.027),jr=index(max(points[a+2],points[b+2],points[c+2])+.027);
       for(let ix=il;ix<=ir;ix++)for(let iz=jl;iz<=jr;iz++){
          const k=key(ix,iz);let r=cells.get(k);if(!r)cells.set(k,r=[]);
          r.push(first+j/3)
       }
    }
    rocks.push({...info,indices,points,top,bottom,low,edge,back,above,embedded,exposed});
    return true
 }
 // On a projected triangle the height is affine. Its maximum over a disk
 // lies at a vertex, at an edge of the clipped disk, or in the direction
 // of the plane gradient. This also includes nearly vertical rock faces.
 function segment(x,z,r2,p,i,j){
    const dx=p[j]-p[i],dz=p[j+2]-p[i+2],l=dx*dx+dz*dz;
    const u=x-p[i],v=z-p[i+2];
    if(l<1e-12)return u*u+v*v<=r2?max(p[j+1],p[i+1]):-100;
    const dot=u*dx+v*dz,cross=u*dz-v*dx;
    const d=l*r2-cross*cross;if(d<0)return -100;
    const gap=sqrt(d),lo=dot-gap,hi=dot+gap;
    if(lo>l||hi<0)return -100;
    const dy=p[j+1]-p[i+1],t=dy>0?min(1,hi/l):max(0,lo/l);
    return p[i+1]+dy*t
 }
 function top(x,z,r=0){
    if(!inRange(x,z,r))return -100;
    const r2=r*r;
    let y=-100;
    for(let i=index(x-r);i<=index(x+r);i++)for(let j=index(z-r);j<=index(z+r);j++){
       const set=cells.get(key(i,j));if(!set)continue;
       for(let n=0;n<set.length;n++){
          const code=set[n],o=rocks[code>>11];
          if(o.top<=y)continue;
          const t=(code&2047)*3,ix=o.indices,p=o.points;
          const a=3*ix[t],b=3*ix[t+1],c=3*ix[t+2];
          if(max(p[a+1],p[b+1],p[c+1])<=y)continue;
          const ax=p[a],az=p[a+2],dx=p[b]-ax,dz=p[b+2]-az,ex=p[c]-ax,ez=p[c+2]-az;
          if(x+r<min(ax,p[b],p[c])||x-r>max(ax,p[b],p[c])||
             z+r<min(az,p[b+2],p[c+2])||z-r>max(az,p[b+2],p[c+2]))continue;
          const det=dx*ez-ex*dz;
          if(abs(det)>1e-10){
             const dy=p[b+1]-p[a+1],fy=p[c+1]-p[a+1];
             const gx=(dy*ez-fy*dz)/det,gz=(dx*fy-ex*dy)/det;
             const l=r/max(.00000001,sqrt(gx*gx+gz*gz));
             const u=x-ax+gx*l,v=z-az+gz*l;
             const b1=(u*ez-v*ex)/det,b2=(v*dx-u*dz)/det;
             if(b1>=-.0000001&&b2>=-.0000001&&b1+b2<=1.0000001){
                y=max(y,p[a+1]+dy*b1+fy*b2);continue
             }
          }
          if(r>0)y=max(y,segment(x,z,r2,p,a,b),segment(x,z,r2,p,b,c),segment(x,z,r2,p,c,a))
       }
    }
    return y
 }


 // R: contact shade, G: moist seams and roots, B: the actual rock
 // projection. The first texel is the north-west corner and +Z runs down.
 const shadeSide=576,shadePixels=new Uint8Array(shadeSide*shadeSide*4);
 // A is reserved for the rolling forest contact mask in Nature10.
 function stamp(x,z,w,h,a,ao,lichen,stone){
    const kx=x-west-.5,kz=z-north-.5,span=max(w,h),c=cos(a),s=sin(a);
    const left=max(0,Math.floor(kx-span)),right=min(575,Math.ceil(kx+span));
    const begin=max(0,Math.floor(kz-span)),end=min(575,Math.ceil(kz+span));
    for(let j=begin;j<=end;j++)for(let i=left;i<=right;i++){
       const dx=i-kx,dz=j-kz,d=sq((dx*c-dz*s)/w)+sq((dx*s+dz*c)/h);
       if(d>=1)continue;
       const p=(j*576+i)*4,t=(1-d)*(1-d)*(1+.49*d);
       shadePixels[p]=max(shadePixels[p],255*ao*t);
       shadePixels[p+1]=max(shadePixels[p+1],255*lichen*t);
       shadePixels[p+2]=max(shadePixels[p+2],255*stone*t)
    }
 }
 function finishShading(){
    for(let i=0;i<shadePixels.length;i+=4){
       if(!shadePixels[i]&&!shadePixels[i+1])continue;
       const x=(i/4)%576,z=Math.floor(i/2304),rough=noise(x*.261,z*.179);
       const v=.745+.42*rough+.096*hash(x,z);
       shadePixels[i]=min(255,shadePixels[i]*v);
       shadePixels[i+1]=min(255,shadePixels[i+1]*max(.0,v*2.1-1.19))
    }
    const map=new T.DataTexture(shadePixels,576,576,T.RGBAFormat,T.UnsignedByteType);
    map.name='镜山湖 · 岩下遮蔽与苔带';
    map.flipY=false;map.colorSpace=T.NoColorSpace;map.generateMipmaps=true;
    map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
    map.needsUpdate=true;return map
 }
 // Use the parent slope's actual dip and granite texture. The two scanned
 // surfaces keep their own UV and tangent-space normal maps.
 function mineral(source,tag){
    const m=source?source.clone():new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide});
    m.name='镜山湖 · '+tag;m.shininess=14;m.specular.set(0x292723);
    m.userData.islandLight=true;
    m.customProgramCacheKey=()=>source?'mirror-strata-scan':'mirror-strata-shelf';
    m.onBeforeCompile=sh=>{
       Object.assign(sh.uniforms,{ridgeGrain:{value:lut},ridgeRock:{value:islandTextures.rock}});
       const vars='varying vec3 scarpP;varying float scarpEast;\n';
       sh.vertexShader=vars+sh.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          scarpP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
          vec3 nr=inverseTransformDirection(transformedNormal,viewMatrix);
          scarpEast=smoothstep(-.315,.315,abs(nr.x)-abs(nr.z));
       `);
       sh.fragmentShader=vars+'uniform sampler2D ridgeGrain,ridgeRock;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          float dipS=scarpP.y+.157*scarpP.x-.069*scarpP.z;
          vec2 uvS=vec2(scarpP.x+.66*scarpP.z,dipS);
          vec3 hazeS=texture2D(ridgeGrain,uvS*vec2(.0094,.034)+.059).rgb;
          vec2 driftS=(hazeS.rb-.5)*.072;
          vec3 veinS=mix(texture2D(ridgeRock,vec2(scarpP.x,dipS)*vec2(.069,.056)+driftS).rgb,
                         texture2D(ridgeRock,vec2(scarpP.z,dipS)*vec2(.069,.056)+driftS).rgb,scarpEast);
          vec3 chipS=texture2D(ridgeGrain,uvS*vec2(.002,.023)+.057*hazeS.rg).rgb;
          float gradeS=smoothstep(.293,.684,chipS.r+.471*hazeS.b-.212);
          vec3 toneS=mix(vec3(.119,.101,.082),vec3(.321,.304,.263),gradeS);
          vec3 strataS=toneS*(.419+2.458*veinS)*(.449+.594*hazeS.r+.383*chipS.g);
          ${source?'diffuseColor.rgb=mix(strataS,diffuseColor.rgb,.291);':
             'diffuseColor.rgb*=strataS;'}
       `)
    };
    return m
 }
 const mineralMat={wall:mineral(outcrops.materials.wall,'板岩'),bank:mineral(outcrops.materials.bank,'层岩'),
       stone:mineral(outcrops.materials.stone,'坡积岩'),shelf:mineral(null,'台缘')};
 const shrubs=Canopy10.leaf.clone();
 shrubs.name='镜山湖 · 岩生灌木';shrubs.userData.islandLight=true;
 shrubs.customProgramCacheKey=()=>'mirror-scrub';
 shrubs.onBeforeCompile=(sh,...args)=>{
    Canopy10.leaf.onBeforeCompile.call(shrubs,sh,...args);
    sh.vertexShader='varying float crownScarp;\n'+sh.vertexShader.replace('#include <project_vertex>',`
       crownScarp=.19*max(0.,normal.y)+.81*smoothstep(-.231,.757,position.y);
       #include <project_vertex>`);
    sh.fragmentShader='varying float crownScarp;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
       outgoingLight*=.581+.744*crownScarp;
       outgoingLight+=diffuseColor.rgb*vec3(.32,.29,.18)*crownScarp*(1.-.88*leafNight10);
       #include <opaque_fragment>`)
 };


 // Each entry is a visible field outcrop: point on the strand, inland
 // reach, half-length along strike, exposed scale and number of joint blocks.
 const survey=[
   [-5355,-3119,39,19,1.067,8],[-5353,-3148,31,7,.738,3],
   [-5344,-3179,41,24,1.177,9],[-5316,-3227,52,13,.92,6],
   [-5292,-3266,33,15,1.071,7],[-5250,-3308,27,16,.671,4],
   [-5177,-3359,39,12,.673,3],[-5332,-3088,59,16,.955,5],
   [-5284,-3077,46,18,.878,5],[-5249,-3073,30,12,.571,4],
   [-5181,-3069,43,11,.602,3],[-5082,-3032,61,14,.533,3]
 ];
 const materials=mineralMat;
 const geometry=id=>horizonLOD9.stone(boulders.geo[id+'L']);
 let hardTris=0,softTris=0;
 function outcrop(tag,x,z,rx,ry,rz,a,lean,roll,grade,color,kind,area){
    const span=max(rx,rz)+.32*ry+1.16;
    if(!safe(x,z,span))return false;
    const rock=geometry(tag),amount=rock.index.count/3;
    if(hardTris+amount>43600||amount>=2048)return false;
    const y=terrain(x,z)-ry*(kind==='talus'?.416:.523)-min(3.441,grade*rz*.216);
    const m=transform(x,y,z,rx,ry,rz,a,lean,roll);
    // Quantise once, as the GPU will. Accept only rocks embedded on the
    // uphill side, with their lowest exposed ledges above the strand.
    for(let i=0;i<16;i++)m.elements[i]=Math.fround(m.elements[i]);
    if(!register(rock,m,{tag,kind,area,x,z,y,grade,span}))return false;
    submit(rock,materials[tag.replace(/[0-9]/g,'')],m,color,
      kind==='talus'?min(852,329+92*rx):1184,hypot(span,ry),true);
    stamp(x,z,rx*1.74,rz*2.43,a,.716,.341,.697);
    const patch=rocks[rocks.length-1].points;
    for(let j=0;j<patch.length;j+=12){
       const u=patch[j],v=patch[j+2],dy=patch[j+1]-terrain(u,v);
       if(abs(dy)>max(1.384,ry*.59))continue;
       stamp(u,v,2.318+rx*.317,1.634+.517*rz,a,.857,.293+.151*noise(u*.14,v*.31),.784)
    }
    hardTris+=amount;return true
 }

 // Follow each strike at a nearly constant geological level, not a fixed
 // distance from shore. A broken shelf sits *inside* the upper and lower
 // rock face, with an irregular projecting lip and a shaded undercut.
 const bands={v:[],c:[],ix:[]},originX=-5242,originZ=-3164;
 const origin=new T.Matrix4().makeTranslation(originX,0,originZ);
 function contour(q,u,height,guess){
    let err=1e4,dist=guess;
    const test=d=>{
       const [x,z]=q.at(u,d),h=terrain(x,z);
       const cost=abs(h-height)+.126*abs(d-guess);
       if(cost<err){err=cost;dist=d}
    };
    for(let d=max(16,guess-20);d<min(98,guess+22);d+=1.524)test(d);
    const d0=dist;for(let j=-5;j<=5;j++)test(d0+j*.183);
    return dist
 }
 function ledge(q,i,run,scale,r){
    if(run.length<5)return;
    const vertices=[],rgb=[],indices=[],anchors=[];
    let last=null;
    const face=(a,b,c,d,tone)=>{
       const n=vertices.length/3;
       for(const p of [a,b,c,d]){
          vertices.push(p[0]-originX,p[1],p[2]-originZ);
          const tint=tone*(.923+.144*noise(.196*p[0],.179*p[2]));
          rgb.push(tint,tint*.987,tint*.934)
       }
       indices.push(n,n+1,n+2,n,n+2,n+3)
    };
    for(let j=0;j<run.length;j++){
       const [l,d]=run[j],a=run[max(j-1,0)][1],b=run[min(run.length-1,j+1)][1];
       const at=.532*d+.234*(a+b);
       const [x,z]=q.at(l,at),y=terrain(x,z);
       const p=Math.sin(PI*j/(run.length-1)),lip=scale*(.546+1.983*p)*r(.773,1.267);
       const h=scale*(1.779+3.754*p)*r(.773,1.308);
       const pt=(w,v,s=0)=>[x+w*q.u+s*q.v,y+v,z+w*q.v-s*q.u];
       const levels=[pt(-.832,-.162),pt(lip*.357,.163+.22*p,r(-.18,.17)),
         pt(lip,-.646*h*.41,r(-.337,.331)),pt(lip*.763,-.584*h,r(-.274,.263)),
         pt(lip*.429,-.953*h),pt(-.675,-h)];
       if(last)for(let k=0;k<5;k++)face(last[k],levels[k],levels[k+1],last[k+1],
             [1.04,.973,.894,.696,.461][k]*r(.865,1.133));
       if(!j||j===run.length-1){
          face(levels[0],levels[1],levels[2],levels[3],.749);
          face(levels[0],levels[3],levels[4],levels[5],.638)
       }
       anchors.push([x,z,lip]);last=levels
    }
    const [x,z]=anchors[Math.floor(anchors.length*.5)];
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);
    if(hardTris+indices.length/3>46620||indices.length/3>=2048||
       !register(g,origin,{x,z,y:terrain(x,z),span:run.length,area:i,kind:'shelf',tag:'ledge'}))return;
    const base=bands.v.length/3;
    for(let n of indices)bands.ix.push(n+base);
    bands.v.push(...vertices);bands.c.push(...rgb);
    hardTris+=indices.length/3;q.beds++;
    for(let [x,z,w] of anchors){
       const a=Math.atan2(q.u,q.v);
       stamp(x+q.u*w*.685,z+q.v*w*.685,4.42,w+2.317,a,.943,r(.13,.39),.941);
       stamp(x+q.u*w,z+q.v*w,5.78,w+5.317,a,.616,r(.19,.563),.514)
    }
 }
 function finishBands(){
    if(!bands.ix.length)return;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(bands.v,3));
    g.setAttribute('color',new T.Float32BufferAttribute(bands.c,3));
    g.setIndex(bands.ix);g.computeVertexNormals();g.computeBoundingSphere();
    submit(g,mineralMat.shelf,origin,new T.Color(0xffffff),1281,365,true)
 }


 for(let i=0;i<survey.length;i++){
   const [x,z,reach,w,scale,count]=survey[i],r=rng(223891+i*3071);
   const dx=coast(x+8,z)-coast(x-8,z),dz=coast(x,z+8)-coast(x,z-8),k=max(.01,hypot(dx,dz));
   const u=dx/k,v=dz/k,heading=Math.atan2(u,v);
   const at=(l,d)=>[x+v*l-u*d,z-u*l-v*d];
   const q={x,z,u,v,w,reach,at,blocks:0,talus:0,clumps:0,beds:0,seams:[]};
   areas.push(q);
   const [cx,cz]=at(0,reach),base=clamp(terrain(cx,cz),17,78);
   const strata=base>46&&count>=5?[0,-11.93,9.34]:[0,base>36?-9.87:7.19];
   for(let [layer,dh] of strata.entries()){
      const level=base+dh,half=(w+6.31)*(layer===0?1.486:r(.718,1.12));
      const shift=layer===0?0:r(-.897,.821)*w;
      const n=Math.ceil(2*half/2.71);
      const run=[],guess=clamp(reach+dh*.563,20,79);
      let prev=-1;
      const flush=()=>{
         if(run.length>=5)ledge(q,i,run,scale*(layer===0?1.123:.748),r);
         run.length=0;prev=-1
      };
      for(let j=0;j<=n;j++){
         const l=shift+2*half*(j/n-.5)+r(-.221,.233);
         const target=level-l*(.157*v+.069*u)+.736*sin(l*.242+i);
         const d=contour(q,l,target,guess),p=at(l,d);
         if(!safe(...p,6)||abs(terrain(...p)-target)>3.4||prev>0&&abs(d-prev)>5.28){
            flush();continue
         }
         run.push([l,d]);prev=d;
         q.seams.push([l,d])
      }
      flush()
   }
   // Overlapping splinters follow the bedding. Place their centres below
   // the undisturbed slope so the land rises through most of their volume.
   const lean=r(-.168,.047),roll=r(-.114,.083);
   for(let j=0;j<count;j++){
      const l=(j/(count-1)-.5)*2.146*w+r(-1.67,1.55);
      const goal=base-(.157*v+.069*u)*l+(j%4===1?-9.133:r(-2.55,2.627));
      const d=contour(q,l,goal,reach);
      const [X,Z]=at(l,d);
      const dx=terrain(X+4,Z)-terrain(X-4,Z),dz=terrain(X,Z+4)-terrain(X,Z-4);
      const slope=hypot(dx,dz)/8;if(slope<.582)continue;
      const turn=clamp(Math.atan2(-dx*v+dz*u,-dx*u-dz*v),-.43,.43);
      const skin=j%3!==0,size=scale*r(.782,1.135),tag=skin?'bank0':'wall0';
      const a=size*r(6.427,11.441),b=size*r(skin?1.937:3.247,skin?3.846:6.487),depth=size*r(2.416,4.758);
      if(outcrop(tag,X,Z,a,b,depth,heading+turn+r(-.117,.099),lean,roll+r(-.066,.082),slope,
         shadeRock(r(),r(1.002,1.357)),'joint',i))q.blocks++
   }
   // Loose stones are confined to fans at the low break in slope.
   const side=r(-.814,.621)*w;
   for(let j=0;j<6;j++){
      const l=side+r(-5.731,5.962),d=contour(q,l,r(6.34,15.76),23);
      const [X,Z]=at(l,d),slope=hypot(terrain(X+2,Z)-terrain(X-2,Z),terrain(X,Z+2)-terrain(X,Z-2))*.25;
      if(slope<.39||terrain(X,Z)>19.92)continue;
      const size=r(1.74,3.82)*scale;
      if(outcrop(j%3===1?'stone5':'stone1',X,Z,size*r(1.116,1.895),size*r(.342,.773),size*r(.622,1.067),
         heading+r(-.481,.469),r(-.26,.014),r(-.102,.141),slope,shadeRock(r(),r(.92,1.241)),'talus',i))q.talus++
   }
 }
 finishBands();

 function shadeRock(f,intensity){
    return new T.Color(f<.24?0xbcc6c3:f<.75?0xd9d2c1:0x9da6a2).multiplyScalar(intensity)
 }
 for(let [k,b] of cells)cells.set(k,Uint32Array.from(b));
 // Juniper-like wind-pruned clusters. Follow the actual stone top where
 // it breaks through the terrain. Leave the steeper clean faces exposed.
 const shrubGround=[];
 for(let [i,q] of areas.entries()){
    const r=rng(268913+i*5621);
    for(let j=0;j<5;j++){
       const anchor=q.seams[Math.floor(r()*q.seams.length)];
       const long=anchor?anchor[0]:r(-1.243,1.231)*q.w;
       const offset=anchor?anchor[1]+r(-2.01,3.11):q.reach+r(-9.1,11.48);
       const size=r(1.784,3.884);
       for(let k=0,n=r(3.11,7.02)|0;k<n;k++){
          const [x,z]=q.at(long+r(-5.413,5.217),offset+r(-1.38,1.647));
          const f=size*r(.483,1.143);
          if(!safe(x,z,f*1.17))continue;
          const dx=(terrain(x+1.54,z)-terrain(x-1.54,z))/3.08;
          const dz=(terrain(x,z+1.54)-terrain(x,z-1.54))/3.08;
          const slope=hypot(dx,dz);
          if(slope<.415||slope>3.85&&k%2===1)continue;
          const h=max(terrain(x,z),top(x,z,0)),w=f*r(.877,1.412);
          const a=Math.atan2(-dx,-dz);
          const g=Canopy10.crag[(i*3+j+k)%3].mid,tris=(g.index||g.attributes.position).count/3;
          if(softTris+tris>15100)break;
          const color=new T.Color([0xa4bb87,0xbdc592,0x94ac84,0xb6b975,0x909f6e][(i+k*3)%5]).multiplyScalar(r(.856,1.362));
          const high=f*r(.553,.877);
          const m=transform(x,h+.032*high,z,w,high,f*r(.68,.911),a+r(-.716,.696),
            min(.883,.57*Math.atan(slope)),r(-.302,.364));
          stamp(x,z,w*1.131+.757,f*.881+.923,a,.944,.894,.148);
          stamp(x,z,w*1.781+1.149,f*1.523+1.019,a,.463,.764,.069);
          submit(g,shrubs,m,color,clamp(353+f*167,439,1067),w*1.574,false);
          shrubGround.push([x,z,h]);q.clumps++;softTris+=tris
       }
    }
 }
 const shadeMap=finishShading();
 for(let b of list.values()){
    const o=new T.InstancedMesh(b.g,b.m,b.records.length);
    o.name=b.stone?'镜山湖 · 节理岩与坡积石':'镜山湖 · 坡岸矮灌';
    o.count=0;o.visible=false;o.receiveShadow=true;o.frustumCulled=false;
    o.setColorAt(0,new T.Color());
    o.instanceColor.setUsage(T.DynamicDrawUsage);o.instanceMatrix.setUsage(T.DynamicDrawUsage);
    root.add(o);batches.push({o,records:b.records})
 }
 const sight=packScene9.horizon(),eye=new V(1e5,0,0),stats={active:false,draws:0,triangles:0,instances:0};
 let prior=-1;
 function refresh(camera,q,always){
    const p=camera.position;
    // Reject the entire scarp before any per-instance work.
    const dx=max(0,west-p.x,p.x-east),dz=max(0,north-p.z,p.z-south),dy=max(0,p.y-126);
    const near=dx*dx+dy*dy+dz*dz<sq(1196);
    if(!near||!rocks.length){
       root.visible=false;prior=-1;stats.active=false;stats.draws=stats.instances=stats.triangles=0;return
    }
    if(!sight.moved(camera,always)&&prior===q&&p.distanceToSquared(eye)<17.66)return;
    eye.copy(p);prior=q;
    stats.draws=stats.instances=stats.triangles=0;
    const factor=q===0?.713:q===1?.874:1;
    for(let {o,records}of batches){
       let n=0;
       for(let r of records){
          const x=r.x-p.x,y=r.y-p.y,z=r.z-p.z;
          if(x*x+y*y+z*z>sq(r.far*factor)||sight.outside(x,z,r.span+3,false))continue;
          o.instanceMatrix.array.set(r.e,n*16);o.setColorAt(n++,r.color)
       }
       o.visible=n>0;o.count=n;
       if(!n)continue;
       for(let attr of [o.instanceMatrix,o.instanceColor]){
          attr.clearUpdateRanges?.();attr.addUpdateRange?.(0,n*attr.itemSize);attr.needsUpdate=true
       }
       stats.draws++;stats.instances+=n;stats.triangles+=n*(o.geometry.index||o.geometry.attributes.position).count/3
    }
    stats.active=stats.draws>0;root.visible=stats.active
 }
 detailCallbacks.push(refresh);
 return {root,shadeMap,top,inRange,refresh,stats,rocks,areas,shrubGround,hardTris,softTris}
})();
partial9.scarp10=Escarpment10;
