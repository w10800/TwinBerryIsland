// Optional offline summit sculpture. The distribution contains no artwork.
// Local assembly fills this single slot before the mountain is surveyed.
const SummitArt104=(()=>{
 'use strict';
 const edition=/* localSculpture104 */null;
 const site=edition?.site;
 const {sin,cos,PI,hypot,min,max,abs,sqrt}=Math;
 const tau=2*PI;
 const clamp=(v,a=0,b=1)=>min(b,max(a,v));
 let active=null;
 function decode(block){
    const {n,parts,data}=block;
    const raw=atob(data),bytes=new Uint8Array(raw.length);
    for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i);
    const view=new DataView(bytes.buffer);
    const p=new Float32Array(3*n),norm=new Float32Array(3*n),rgb=new Float32Array(3*n);
    const style=new Float32Array(4*n);
    const lin=Float32Array.from({length:256},(_,i)=>i<=10?i/3294.6:((i/255+.055)/1.055)**2.4);
    for(let i=0;i<n;i++){
      const k=i*16;
      for(let j=0;j<3;j++){
         p[i*3+j]=view.getInt16(k+j*2,true)*.004;
         norm[i*3+j]=view.getInt8(k+6+j)/127;
         rgb[i*3+j]=lin[bytes[k+10+j]]
      }
      const rim=bytes[k+9];
      style[i*4]=(rim&127)*.01;style[i*4+1]=bytes[k+13]&7;
      style[i*4+3]=(rim&128?-1:1)*(bytes[k+13]>>3)/31;style[i*4+2]=view.getInt16(k+14,true)*.001
    }
    const g=new T.BufferGeometry();
    for(const [name,a,k] of [['position',p,3],['normal',norm,3],['tint',rgb,3],['finish',style,4]])
       g.setAttribute(name,new T.BufferAttribute(a,k));
    const index=new Uint16Array((bytes.length-n*16)/2);
    for(let i=0;i<index.length;i++)index[i]=view.getUint16(n*16+i*2,true);
    g.setIndex(new T.BufferAttribute(index,1));
    g.computeBoundingBox();g.computeBoundingSphere();g.userData.parts=parts;
    return g
 }
 function makeFinish(outline){
    const uniforms={...T.UniformsUtils.clone(T.UniformsLib.fog),
       dusk:nightMix,graded:{value:0},keyDir:{value:new T.Vector3()},edgeSize:{value:outline?2.403:0}};
    const mat=new T.ShaderMaterial({fog:true,side:outline?T.BackSide:T.FrontSide,uniforms,
       vertexShader:`
        #include <fog_pars_vertex>
        attribute vec3 tint;
        attribute vec4 finish;
        varying vec3 vN,vD,vAlbedo;
        varying float vType,vRim,vCut,vInk,vPenView,vCheekTurn;
        uniform float edgeSize;
        void main(){
          vec3 ray=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
          float taper=clamp(length(ray)*.011,.053,1.);
          vec3 viewAxis=normalize(cameraPosition-(modelMatrix*vec4(0.,58.,0.,1.)).xyz);
          float keyView=smoothstep(.41,.824,dot(viewAxis,normalize(mat3(modelMatrix)[2])));
          // On a left orbit the frontal cheek return turns broadside.
          // Limit just that mark to grazing normals before it fills the jaw.
          float left=-dot(viewAxis,normalize(mat3(modelMatrix)[0]));
          vCheekTurn=position.x<0.&&position.y<58.&&finish.y<.5?smoothstep(.023,.344,left):0.;
          float width=mix(.741,finish.x,keyView);
          float under=smoothstep(.018,.21,-viewAxis.y);
          if(finish.y>3.6&&finish.y<4.5)width=0.;
          if(finish.y<.5&&position.y>52.)width=max(width,.81*under);
          if(finish.y>4.5){
             float belly=1.-smoothstep(6.7,12.5,position.y);
             width=mix(width,.708,belly*under);
          }
          float along=dot(normalize(ray),normalize(mat3(modelMatrix)[2]));
          vPenView=smoothstep(.48,.91,along);
          float lift=smoothstep(.06,.87,-finish.w);
          if(position.y>67.)lift*=keyView;
          width*=1.-lift;
          vec3 p=position+normal*width*edgeSize*taper;

          vN=mat3(modelMatrix)*normal;
          vD=ray;
          vAlbedo=tint;vType=finish.y;vCut=finish.z;vInk=finish.w;vRim=width;
          vec4 mvPosition=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*mvPosition;
          if(edgeSize>0.){
             float bias=min(5.33,length(ray)*.068)*smoothstep(2.19,11.5,position.y);
             if(finish.y>4.5){
                float belly=1.-smoothstep(8.,17.,position.y);
                float apron=max(under,.089*projectionMatrix[3][3]+.016*smoothstep(.04,.22,viewAxis.y));
                bias+=belly*apron*min(64.,length(ray)*.37);
             }
             vec4 back=projectionMatrix*(mvPosition-vec4(0.,0.,bias,0.));
             gl_Position.z=back.z*gl_Position.w/back.w;
          }
          #include <fog_vertex>
        }`,
       fragmentShader:`
        #include <fog_pars_fragment>
        varying vec3 vN,vD,vAlbedo;
        varying float vType,vRim,vCut,vInk,vPenView,vCheekTurn;
        uniform float dusk,edgeSize,graded;
        uniform vec3 keyDir;
        void main(){
          vec3 n=normalize(vN),v=normalize(vD);
          float light=dot(n,normalize(keyDir));
          float sky=smoothstep(-.85,.95,n.y);
          float facing=max(0.,dot(n,v));
          // Broad, nearly flat pools of colour like the owner's drawing.
          // The shadow tone follows the surface, not a fixed view angle.
          float wash=smoothstep(-.73,.048,light+.198*sky);
          float fold=(1.-smoothstep(.015,.24,facing));
          vec3 day=mix(vec3(.951,.949,.973),vec3(1.005),wash);
          vec3 moon=mix(vec3(.286,.349,.54),vec3(.595,.667,.82),wash);
          vec3 base=vAlbedo;
          if(vType<.5){
            base*=mix(vec3(1.),vec3(.687),smoothstep(-.49,.49,vCut));
          }else if(vType>4.5){
            base=mix(vec3(1.),vec3(.31855,.31855,.39155),smoothstep(-.63,.63,vCut));
            base+=vec3(.13,.123,.136)*smoothstep(0.,1.6,vCut)*smoothstep(-5.1,-1.7,-vCut);
          }
          vec3 col=base*mix(day,moon,dusk);
          if(vType<.5||vType>4.5){
             // In the island render target scene.js applies its highlight
             // shoulder + sRGB, followed by the warmer optics.js curve.
             // Correct only our pigment before those passes. Keep the
             // direct low-end canvas and studio in the original palette.
             float paper=smoothstep(.724,.93,base.g);
             vec3 grey=mix(vec3(1.),vec3(.87,.886,.901),smoothstep(.397,.675,base.g));
             vec3 grade=mix(grey,vec3(1.153,1.164,1.197),paper*(1.-dusk));
             col*=mix(vec3(1.),grade,graded);
             // Keep the snow-white muzzle above even the lit crown at
             // moonrise. Preserve both the blush and the grey haunch.
             if(vType<.5){
                float bib=paper*(1.-smoothstep(-.55,.21,vCut));
                col=mix(col,max(col,base*vec3(.532,.624,.786)),bib*dusk);
             }
             col*=1.-.028*fold;
             if(vType>4.5){
                float shade=smoothstep(.27,.93,-n.y)*smoothstep(.009,.31,-v.y);
                col*=mix(vec3(1.),vec3(.778,.781,.869),shade);
             }
          }else if(vType<1.5){
             col=vec3(.00064,.00064,.00083);
          }else if(vType<2.5){
             col=base*mix(vec3(1.),vec3(.979,.912,.74),dusk);
          }else if(vType<3.5)col=base*(1.12-.146*dusk);
          // Toe crescents are painted into the visible surface, so they
          // still read when the terrain occludes the inverted outline.
          float brush=0.;
          if(vType>4.5){
             float cutoff=.436+.327*(1.-smoothstep(.196,.325,v.y));
             float press=smoothstep(cutoff-.082,cutoff+.061,vInk);
             brush=press*vPenView*smoothstep(-.125,.031,v.y);
          }else if(vType<.5){
             float tip=smoothstep(.74,.99,vPenView)*smoothstep(-.055,.097,v.y);
             float wear=mix(.25,.716,tip);
             if(vCheekTurn>0.&&vInk>0.){
                float remain=1.-vCheekTurn;
                wear=wear*remain*remain-.113*vCheekTurn;
             }
             brush=smoothstep(.19,.396,vInk)*(1.-smoothstep(wear,wear+.111,facing));
          }
          col=mix(col,vec3(.00051,.00051,.00055),brush);
          if(edgeSize>0.){
             if(vRim<.147)discard;
             col=vec3(.00041,.00041,.00059);
          }
          gl_FragColor=vec4(col,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
        }`
    });
    mat.name=outline?'山巅雕塑 · 收边':'山巅雕塑 · 手绘色层';
    return mat
 }
 function sculpture(root,level,scale){
    const cache={far:decode(edition.far)};
    const a=new T.Mesh(cache.far,makeFinish(false)),b=new T.Mesh(cache.far,makeFinish(true));
    a.name=site.title;b.name=site.title+' · 轮廓';
    a.castShadow=true;
    const islandCurve=T.ShaderChunk.colorspace_fragment.includes('photoMax');
    a.onBeforeRender=renderer=>{
       a.material.uniforms.graded.value=islandCurve&&renderer.getRenderTarget()?1:0
    };
    for(const q of [a,b]){q.scale.setScalar(scale);q.position.y=level;root.add(q)}
    let near=false;
    const mid=new T.Vector3(site.x,level+55*scale,site.z);
    function update(camera,quality){
       const d=camera.position.distanceTo(mid)*Math.tan((camera.fov||70)*PI/360)/(camera.zoom||1);
       const threshold=[148,218,294][quality]??294;
       const want=d<threshold*(near?1.12:1);
       if(want!==near){
          near=want;
          if(near&&!cache.near)cache.near=decode(edition.near);
          a.geometry=b.geometry=near?cache.near:cache.far
       }
       const u=a.material.uniforms.keyDir.value;
       u.copy(sun.position).sub(sun.target.position).normalize();
       b.material.uniforms.keyDir.value.copy(u)
    }
    detailCallbacks.push(update);update(cam,2);
    return {cache,mesh:a,outline:b,update}
 }
 // Site adaptation is horizontal only, so that both LODs share the same
 // surveyed load plane and clearance volume.
 function reserved(x,z,r=0){
    if(!site||abs(x-site.x)>73+r||abs(z-site.z)>73+r)return false;
    const dx=x-site.x,dz=z-site.z,a=site.approach;
    const u=dx*cos(site.angle)-dz*sin(site.angle),v=dx*sin(site.angle)+dz*cos(site.angle);
    return (abs(u)/(46+r))**3.5+(abs(v-8.8)/(35+r))**3.5<1||abs(dx*cos(a)-dz*sin(a))<8+r&&dx*sin(a)+dz*cos(a)>0&&hypot(dx,dz)<70+r
 }
 function foundation(root,scale){
    // Survey only this shoulder. The outside two grid rows are buried.
    // Both the player and the rendered surface use this same diagonal.
    const {x:X,z:Z,angle,approach}=site,s=sin(angle),c=cos(angle);
    const step=1.36*scale,N=104,W=N+1,half=N*step*.5;
    const p=[],rgb=[],ids=[],terrain=new Float32Array(W*W);
    const world=(u,v)=>[X+c*u+s*v,Z-s*u+c*v];
    const local=(x,z)=>[c*(x-X)-s*(z-Z),s*(x-X)+c*(z-Z)];
    const ease=(a,b,t)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k)};
    const blend=(a,b,t)=>a+(b-a)*t;
    const ground=(u,v)=>groundY(...world(u,v));
    const {noise,hash}=R8;
    const marks=site.pads;
    let peak=0;
    for(let j=-22;j<=22;j++)for(let i=-22;i<=22;i++)
       if(i*i+j*j<22**2)peak=max(peak,ground(i*step,j*step));
    const y=site.level??Math.ceil((peak+.3)*20)/20;
    const radial=(u,v)=>(abs(u/37.7)**3.8+abs((v-8.8)/26.1)**3.8)**(1/3.8);
    const warp=a=>1+0.049*max(0,-.912*sin(a)-.419*cos(a))**16+.015*sin(4*a+.84)+.018*sin(7*a+1.14);
    const up=sin(approach-angle),vp=cos(approach-angle);
    const roadEnd=ground(66*scale*up,66*scale*vp)-.32;
    const shade=new T.Color(),lichen=new T.Color(0x73944a),rock=new T.Color(0x746e60),
      moss=new T.Color(0x446536),path=new T.Color(0xc1aa7b);
    for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
       const h=i+W*j,u=(i-N/2)*step,v=(j-N/2)*step;
       const r=hypot(u,v)/scale,a=Math.atan2(u,v),bed=ground(u,v);
       const front=(u*up+v*vp)/scale,side=(u*vp-v*up)/scale;
       const n=noise(u*.113+13,v*.111-64),grain=hash(i+227,j+512);
       const ridge=noise(u*.052+130,v*.061-41),bedrock=noise(u*.21-281,v*.172+63);
       const bearing=Math.atan2(u/scale,v/scale-8.8);
       const q=radial(u/scale,v/scale)/warp(bearing);
       const band=abs(q-1)*30,turn=1.038*sin((front-39)*.205);
       const ramp=ease(10,3.4,abs(side-turn))*ease(33,39,front);
       const spur=sin(.21*u+.067*v+1.58*n);
       const face=ease(-12,-28,v/scale);
       const f=ease(.874,1.52+.18*(ridge-.5)+.068*spur-.145*face,q);
       const lane=min(band,front>38?abs(side-turn):999);
       const cut=ease(2.7,1.32,lane+.29*(n-.5));
       let foot=1e3;
       for(const [x,z,w,d] of marks)foot=min(foot,hypot((u/scale-x)/w,(v/scale-z)/d));
       const level=1-ease(.949,1.39,foot);
       // Only the four footprint collars meet the datum. Everywhere else
       // the shoulder falls away towards the existing coastal relief.
       const coastward=ease(-7,-24,v/scale);
       const crest=2.69*ease(.52,1.043,q)+.33+1.06*ridge+.12*grain+.17*n
          +coastward*(9.95-3.04*ease(13,29,abs(u/scale)));
       const fold=(1-.914*cut)*(.33*sin(14.74*f+5.06*ridge)+1.98*(n-.5)+1.4*(bedrock-.5));
       const terrace=y-crest*(1-level);
       const cliff=clamp(f+.39*fold*f*(1-f));
       const riseCap=11.26+2.3*ridge+.79*spur+1.24*(n-.5);
       let Y=blend(terrace,bed-2.15,cliff);
       Y=blend(Y,min(Y,bed+riseCap),coastward*ease(.92,1.098,q));
       const fracture=ease(1.036,1.186,q)*ease(1.72,1.43,q)*(1-ramp);
       Y+=fracture*ease(1.59,1.25,q)*(1.74*spur+.956*sin(.24*v+.49*u)+1.36*(n-.5)+.91*(grain-.5));
       const run=clamp((front-39)/27);
       const rise=blend(y-2.61,roadEnd,run);
       const trail=blend(rise,bed-1.92,ease(64,68,front));
       Y=blend(Y,trail,ramp);
       Y=blend(Y,y,level);
       const walkLevel=y-2.79-10.13*ease(.21,.94,-cos(bearing))-.135*sin(bearing*4+.34);
       const corridor=ease(3.154,1.43,band)*(1-ease(33,39,front)*ramp);
       Y=blend(Y,walkLevel,corridor*ease(.874,1.078,foot));
       if(r>69)Y=bed-2.15;
       terrain[h]=Y;
       const steep=ease(-10,-23,v/scale);
       const stone=clamp(steep*.78+fracture*ease(.299,.83,.48*n+.22*grain+.41*ridge+.14*spur));
       const foldShade=1+fracture*(.16*sin(.94*Y+.046*u+.43*v)+.239*(grain-.5)+.138*spur);
       const ao=(1-.28*ease(48,21,hypot(u/scale+1,v/scale+4)))*(1-.39*ease(1.35,.31,foot));
       shade.copy(moss).lerp(lichen,clamp(.22*grain+.35*ridge+.44*n))
          .lerp(rock,stone).lerp(path,cut*.596).multiplyScalar(ao*foldShade*(.84+.177*grain+.13*bedrock));
       p.push(u,terrain[h],v);rgb.push(shade.r,shade.g,shade.b);
       if(i&&j){
          const l=h-W-1;
          if(r<70.6&&(q<1.854||ramp>.001||front>58&&abs(side)<14))
             ids.push(l,h,l+1,l,l+W,h)
       }
    }
    const mesh=new T.BufferGeometry();
    mesh.setAttribute('position',new T.Float32BufferAttribute(p,3));
    mesh.setAttribute('color',new T.Float32BufferAttribute(rgb,3));mesh.setIndex(ids);
    mesh.computeVertexNormals();mesh.computeBoundingSphere();
    const stone=R8.finish('山脊 · 风化岩与地衣',islandTextures.rock,[.15,.286,.164],4.47,.085,17,0x151611,.72);
    stone.side=T.FrontSide;
    const shore=new T.Mesh(mesh,stone);shore.name='山脊 · 连坡岩台';shore.receiveShadow=true;root.add(shore);
    function levelAt(x,z){
       const dx=x-X,dz=z-Z;if(dx*dx+dz*dz>(69*scale)**2)return -Infinity;
       const a=(dx*c-dz*s+half)/step,b=(dx*s+dz*c+half)/step;
       const i=Math.floor(a),j=Math.floor(b),idx=i+W*j;
       const q=a-i,t=b-j,v=terrain[idx],m=terrain[idx+W+1];
       return q>t?v*(1-q)+terrain[idx+1]*(q-t)+m*t:v*(1-t)+terrain[idx+W]*(t-q)+m*q
    }
    const approachAt=d=>world(up*d*scale,vp*d*scale);
    // Public polar stations are bearings about the world-space anchor.
    // The centre of the drawn path is offset, so the azimuth about the
    // local superellipse cannot be used for the link from the approach.
    function ringAt(bearing){
       const U=sin(bearing-angle),V=cos(bearing-angle);
       let a=0,b=59;
       for(let k=0;k<25;k++){
          const d=(a+b)*.5,u=U*d,v=V*d;
          if(radial(u,v)<warp(Math.atan2(u,v-8.8)))a=d;else b=d
       }
       const r=(a+b)*.5*scale;
       return world(U*r,V*r)
    }
    return {y,peak,world,local,levelAt,approachAt,ringAt,shore}
 }
 // Build vertical intervals from the actual triangles, separately for
 // the six closed pieces. Keep the overhang below the belly walkable.
 function physical(base,art,scale){
    const {x:X,z:Z,angle}=site,s=sin(angle),c=cos(angle);
    const cells=new Map(),size=3,offset=72,span=49;
    const idx=(u,v)=>Math.floor((u+offset)/size)+span*Math.floor((v+offset)/size);
    const ceiling=new Float32Array(span*span);
    // High fidelity is fixed for physics irrespective of the current view.
    // Its typed arrays are also used for drawing when a player comes close.
    const geo=art.cache.near??(art.cache.near=decode(edition.near));
    const p=geo.attributes.position.array,indices=geo.index.array;
    const parts=geo.userData.parts;
    for(let k=0;k<parts.length;k++){
       const [,start,length]=parts[k];
       for(let i=start;i<start+length;i+=3){
          const A=indices[i]*3,B=indices[i+1]*3,C=indices[i+2]*3;
          const x=p[A],z=p[A+2],y=p[A+1];
          const dx=p[B]-x,dz=p[B+2]-z,ex=p[C]-x,ez=p[C+2]-z;
          const det=dx*ez-dz*ex;if(abs(det)<1e-10)continue;
          const i0=Math.floor((x+min(0,dx,ex)+offset)/size),i1=Math.floor((x+max(0,dx,ex)+offset)/size);
          const j0=Math.floor((z+min(0,dz,ez)+offset)/size),j1=Math.floor((z+max(0,dz,ez)+offset)/size);
          for(let a=i0;a<=i1;a++)for(let b=j0;b<=j1;b++){
             const key=a+span*b;
             let cell=cells.get(key);
             if(!cell){cell=[];cells.set(key,cell)}
             cell.push(i,k);
             ceiling[key]=max(ceiling[key],y,p[B+1],p[C+1])
          }
       }
    }
    for(const [key,values] of cells)cells.set(key,new Uint32Array(values));
    const count=parts.length,lo=new Float64Array(count),hi=new Float64Array(count);
    let prevU=Infinity,prevV=Infinity;
    function slice(u,v){
       if(prevU===u&&prevV===v)return;
       prevU=u;prevV=v;lo.fill(Infinity);hi.fill(-Infinity);
       const cell=cells.get(idx(u,v));if(!cell)return;
       for(let j=0;j<cell.length;j+=2){
          const i=cell[j],k=cell[j+1],a=indices[i]*3,b=indices[i+1]*3,d=indices[i+2]*3;
          const x=p[a],z=p[a+2],ux=u-x,vz=v-z;
          const dx=p[b]-x,dz=p[b+2]-z,ex=p[d]-x,ez=p[d+2]-z;
          const det=dx*ez-dz*ex,t=(ux*ez-vz*ex)/det,r=(dx*vz-dz*ux)/det;
          if(t<-.000001||r<-.000001||t+r>1.000001)continue;
          const h=base.y+scale*(p[a+1]+(p[b+1]-p[a+1])*t+(p[d+1]-p[a+1])*r);
          lo[k]=min(lo[k],h);hi[k]=max(hi[k],h)
       }
    }
    const within=(x,z)=>abs(x-X)<70*scale&&abs(z-Z)<70*scale;
    const checks=[[0,0],...[0,1,2,3,4,5,6,7].map(i=>[sin(i*PI/4),cos(i*PI/4)])];
    function ground(x,z,ref){
       if(!within(x,z))return;
       const rise=base.levelAt(x,z),dx=x-X,dz=z-Z;
       const u=(dx*c-dz*s)/scale,v=(dx*s+dz*c)/scale;
       if(!cells.has(idx(u,v))&&rise<=groundY(x,z))return;
       let h=max(groundY(x,z),rise);
       if(ref>=base.y-.42){
          slice(u,v);
          for(let k=0;k<count;k++)if(hi[k]<=ref+.428&&hi[k]>h)h=hi[k]
       }
       return h
    }
    // Sole height comes from the centre ray. A sloping back is a
    // continuous support only if the SAME component is also under the
    // centre of the foot. Else keep the full wall/overhang clearance.
    const underFoot=new Float64Array(count);
    function contact(x,z,feet,r,tall){
       if(!within(x,z)||feet>base.y+110*scale)return false;
       if(feet<base.levelAt(x,z)-.029)return true;
       if(feet+tall<=base.y)return false;
       const dx=x-X,dz=z-Z,u=(dx*c-dz*s)/scale,v=(dx*s+dz*c)/scale;
       for(let n=0;n<checks.length;n++){
          slice(u+checks[n][0]*r/scale,v+checks[n][1]*r/scale);
          if(n===0)underFoot.set(hi);
          for(let k=0;k<count;k++){
             if(hi[k]<=feet+(n?.082:.012)||lo[k]>=feet+tall-.003)continue;
             if(n&&underFoot[k]<=feet+.012&&feet-underFoot[k]<.428&&
                hi[k]-underFoot[k]<=min(.412,r*1.076))continue;
             return true
          }
       }
       return false
    }
    function headroom(x,z,feet,r,tall){
       if(!within(x,z)||feet>=base.y+110*scale)return 1000;
       const dx=x-X,dz=z-Z,u=(dx*c-dz*s)/scale,v=(dx*s+dz*c)/scale;
       let h=1000;
       for(const [a,b] of checks){
          slice(u+a*r/scale,v+b*r/scale);
          for(let k=0;k<count;k++)if(lo[k]>=feet+tall-.011)h=min(h,lo[k]-tall)
       }
       return h
    }
    // Survey gliders use a wider span than personal jets. Include
    // the edge of the plateau without imposing a rectangular sky box.
    function clear(x,z){
       if(!within(x,z))return 0;
       const dx=x-X,dz=z-Z,key=idx((dx*c-dz*s)/scale,(dx*s+dz*c)/scale);
       let h=0;
       for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)h=max(h,ceiling[key+i+j*span]||0);
       return h?base.y+h*scale+1.36:base.levelAt(x,z)+2.12
    }
    game.surface(ground);
    return {ground,headroom,contact,clear,cells:cells.size}
 }
 function entries(){
    if(!active)return [];
    const {base,scale}=active;
    const [x,z]=base.approachAt(61.85),y=max(base.levelAt(x,z),groundY(x,z));
    const {id,title:name,region,category,description}=site;
    return [{id,name,region,category,x,y,z,yaw:Math.atan2(site.x-x,z-site.z),
       pitch:Math.atan2(base.y+40*scale-y,61.85*scale),description,levels:[]}]
 }

 function install(){
    if(!site||active)return active;
    const root=new T.Group();
    root.name=site.title+' · '+site.id;
    root.position.set(site.x,0,site.z);
    root.rotation.y=site.angle;scene.add(root);
    const scale=Ridge.wheelSpec.radius/55;
    const base=foundation(root,scale),art=sculpture(root,base.y,scale);
    active={site,root,base,art,scale,height:110*scale,physics:physical(base,art,scale)};
    partial9.summitArt104=Object.assign(active.physics,{entries,photoCamera});
    return active
 }
 // Returns an independent camera. The caller owns the render and can
 // restore the player's perspective without mutating their flight or pose.
 function photoCamera(mode='natural',aspect=1462/836){
    if(!active)return null;
    const {base,scale}=active,unit=(edition.unit??site.unit)*scale;
    const flat=mode==='ink',r=3.9*PI/180,e=7*PI/180;
    const x=-12.7*cos(r)+83.22*sin(r),h=12.7*sin(r)+83.22*cos(r);
    const [tx,tz]=base.world(unit*x,-unit*h*sin(e));
    const target=new T.Vector3(tx,base.y+unit*h*cos(e),tz);
    const half=unit*112*max(1,248/224/aspect);
    const distance=(flat?427:326)*scale;
    const elevation=flat?e:9.8*PI/180;
    const fov=2*Math.atan(half*1.052/distance)*180/PI;
    const camera=flat?new T.OrthographicCamera(-half*aspect,half*aspect,half,-half,112,5000)
       :new T.PerspectiveCamera(fov,aspect,.14,5000);
    const d=distance*cos(elevation);
    camera.position.copy(target).add(new T.Vector3(sin(site.angle)*d,distance*sin(elevation),cos(site.angle)*d));
    camera.lookAt(target);camera.rotateZ(flat?-r:-.85*r);camera.updateMatrixWorld(true);
    camera.userData.summit104={mode:flat?'ink':'natural',target:target.toArray(),half,roll:flat?-r:-.85*r};
    return camera
 }
 return {install,reserved,entries,photoCamera,get current(){return active},get site(){return site}}
})();
