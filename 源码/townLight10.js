// Night accents for the public quarter. Constant shader count; lighting
// is evaluated per fragment of a facade or one small patch of pavement.
// No extra light or shadow pass is incurred per lamp.
const TownLight10=(()=>{
 const mats=new Map();
 function glaze(mesh,role){
   const base=mesh.material;
   if(!base?.isMeshPhongMaterial||!mesh.isMesh)return;
   // Veranda10 already models local sky and room returns. Decorating a
   // second time would leave the fixed panes brighter than moving doors.
   if(base.userData.glassCourt)return;
   const key=base.uuid+'/'+role;
   if(mats.has(key)){mesh.material=mats.get(key);return}
   const mat=base.clone(),old=base.onBeforeCompile;
   mat.userData.islandLight=true;
   const window=base.transparent;
   mat.customProgramCacheKey=()=>base.customProgramCacheKey()+'/townLit/'+role+(window?'/glass':'/body');
   mat.onBeforeCompile=(sh,ren)=>{
      old.call(base,sh,ren);
      const p='varying vec3 shopPos10;\n';
      sh.uniforms.lanternMix10=nightMix;
      sh.vertexShader=p+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n shopPos10=position;');
      sh.fragmentShader=p+'uniform float lanternMix10;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 v=shopPos10;
         vec3 faceN=inverseTransformDirection(normal,viewMatrix);
         float warm=clamp(.51+.24*cos(v.x*.34)+.21*sin(v.z*.363),.14,.84);
         vec3 fill=mix(vec3(.42,.64,.96),vec3(1.,.64,.293),warm);
         float low10=1.-smoothstep(.7,9.8,v.y);
         float accent10=pow(.5+.5*cos(v.x*.91+v.z*.731),5.);
         float rim10=1.-abs(dot(normal,normalize(vViewPosition)));
         vec3 reflected=normalize(reflect(-normalize(vViewPosition),normal));
         vec3 ref10=inverseTransformDirection(reflected,viewMatrix);
         float east10=.5+.5*ref10.y;
         float shore10=smoothstep(.462,.546,east10);
         float roll10=1.-smoothstep(.0,.79,abs(faceN.y));
         float hall10=exp(-.038*(v.y-4.)*(v.y-4.));
         float crown10=smoothstep(7.,14.,v.y)*(.22+.42*pow(abs(sin(.157*v.x+.17*v.z)),4.));
         float glaze10=1.-smoothstep(-.18,.37,faceN.y);
         float env10=lanternMix10;
         ${window?`
         outgoingLight+=mix(vec3(.082,.16,.21),vec3(.33,.64,.83),shore10)*(.1+.41*rim10)*(1.-env10);
         outgoingLight+=fill*(.47+.52*hall10+.285*accent10)*env10;
         diffuseColor.a=min(.741,diffuseColor.a+.063*env10+.09*rim10);
         `:`
         float door10=exp(-.019*v.x*v.x-.27*(v.y-3.18)*(v.y-3.18))*smoothstep(4.,11.,v.z);
         vec3 light10=fill*(.073+.33*low10+.43*hall10+.54*crown10+accent10*(.084+.36*glaze10));
         light10+=vec3(.967,.581,.211)*door10;
         float stone10=.28+.68*smoothstep(.09,.35,v.y);
         outgoingLight+=light10*env10*(.064+diffuseColor.rgb)*stone10;
         outgoingLight*=1.-.15*roll10*(1.-smoothstep(0.,1.1,abs(v.y)));
         `}
         ${role===2?`
         // Keep the balcony soffits in shade on sunny days. Reflected
         // glazing uses its own material. Avoid adding glass light twice.
         float arcade10=1.-smoothstep(21.,30.,v.y);
         float soffit10=1.-smoothstep(-.45,.16,faceN.y);
         float colonnade10=1.-smoothstep(14.4,18.5,abs(v.z));
         float shade10=.166+.187*colonnade10+.169*soffit10;
         outgoingLight*=1.-(shade10*arcade10+.094)*(1.-env10*.72);
         outgoingLight-=.1*env10*max(outgoingLight-.203,vec3(0.));
         `:''}
         ${role===1?`
         // The observation towers have broad curved panes. Long waves
         // follow the real curved normals across both faces of a bay.
         float glass10=smoothstep(.028,.085,diffuseColor.b-diffuseColor.r)*roll10;
         vec3 glazing10=mix(vec3(.064,.162,.25),vec3(.301,.603,.782),shore10);
         float band10=pow(.5+.5*cos(v.y*1.59),24.);
         vec3 sky10=glazing10*(.324+.363*rim10)*(1.-.8*env10);
         sky10+=fill*env10*(.161+.366*band10);
         outgoingLight+=glass10*sky10;
         `:''}
         #include <opaque_fragment>`)
   };
   mesh.material=mat;mats.set(key,mat)
 }
 const glows=[],bulbs=[];
 const lit=new T.ShaderMaterial({
    uniforms:{hour:{value:0}},transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`attribute vec3 lightTone;varying vec3 tone;varying vec2 vUv;
      void main(){vUv=uv;vec4 eye=modelViewMatrix*vec4(position,1.);
       tone=lightTone*(1.-smoothstep(472.,1160.,-eye.z));gl_Position=projectionMatrix*eye;}`,
    fragmentShader:`uniform float hour;varying vec3 tone;varying vec2 vUv;
      void main(){float d=dot(vUv,vUv);float a=max(0.,1.-d);
       gl_FragColor=vec4(tone,hour*a*a*(.614+.386*exp(-8.*d)));}`
 });
 for(const q of Boroughs10.towns){
    const add=[],uv=[],tint=[],idx=[],pins=[];
    const bank=(x,y,z,r,d,p=.33,cold=false)=>{
       const n=add.length/3;
       for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
          add.push(x+u*r,y,z+v*d);uv.push(u,v);
          tint.push(...(cold?[.711*p,.853*p,p]:[p,.648*p,.308*p]))
       }
       idx.push(n,n+1,n+2,n,n+2,n+3)
    };
    for(const [x,y,z] of q.express10?.lights||[]){
       pins.push(x,y,z);
       if(y<q.G+9)bank(x,q.G+.112,z,4.42,4.6,.197,true)
    }
    for(const [x,z,orientation,sign] of q.lights){
       const u=x-(orientation?sign*1.673:0),v=z-(orientation?0:sign*1.673);
       const height=q.streetY(x,z);
       // Boroughs10 already owns the single halo at this LED socket.
       // Shape the pavement wash along the road and follow its grade.
       const i=add.length,dense=q.dense,r=dense?5.79:4.94,w=dense?4.23:3.69;
       bank(u,height+.087,v,orientation?w:r,orientation?r:w,dense?.232:.202,q.style===3);
       for(let j=i;j<add.length;j+=3){
          const y=q.streetY(add[j],add[j+2]);
          if(Math.abs(y-height)<.51)add[j+1]=y+.087
       }
    }
    for(const b of q.buildings){
       const p=b.at(0,b.d+1.672);
       bank(p.x,b.G+.068,p.z,5.3,5.3,.42);pins.push(p.x,b.F+3.49,p.z);
       // Two ground washers, one beneath each projecting wing.
       for(let s of [-1,1]){
          const v=b.at(b.w*s,1.61*s);
          bank(v.x,b.G+.088,v.z,4.9,4.9,.15,b.style>5)
       }
    }
    for(const p of q.civicSites){
       for(const i of [-1,1])for(const j of [-1,1]){
          bank(p.x+i*20.572,p.y+.048,p.z+j*17.41,9.88,9.88,.342,i===j);
          pins.push(p.x+i*24.61,p.y+.51,p.z+j*19.85)
       }
       const entry=p.at(0,.061,20.66);
       bank(entry.x,entry.y,entry.z,12.9,10.89,.418);
       for(const group of [p.main,p.distant,p.close])group.traverse(o=>glaze(o,p.type==='twin'?1:p.type==='podium'?2:0))
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(add,3));g.setAttribute('lightTone',new T.Float32BufferAttribute(tint,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
    const mesh=new T.Mesh(g,lit);mesh.name='人行道 · 街灯漫反射';mesh.renderOrder=4;
    q.near.add(mesh);glows.push(mesh);
    const bead=new T.BufferGeometry();
    bead.setAttribute('position',new T.Float32BufferAttribute(pins,3));
    const light=new T.Points(bead,Boroughs10.lightMaterial);light.name='城市 · 近岸灯晕';light.renderOrder=6;
    q.near.add(light);bulbs.push(light)
 }
 detailCallbacks.push(()=>{
    const night=nightMix.value;
    lit.uniforms.hour.value=night;
    for(let m of glows)m.visible=night>.027;
    for(let m of bulbs)m.visible=night>.027
 });
 return {glows,bulbs,glaze,lit}
})();
