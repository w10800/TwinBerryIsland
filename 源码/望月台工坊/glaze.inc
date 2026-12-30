 // One program for the two teas and both mesh densities. The local frame
 // starts at the centre of each dial; the backdrop stays in world space.
 function deckMaterial47(){
    // A repeat is 96 mm. Derive the tangent normal from a periodic height
    // field. Alpha carries correlated roughness and the smaller crumb pits.
    const n=128,mask=n-1,px=new Uint8Array(n*n*4),h=new Float32Array(n*n);
    let seed=470213;
    const r=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
    const at=(x,y)=>(x&mask)+((y&mask)*n);
    for(let j=0;j<h.length;j++)h[j]=.26*(r()-.5)+.15*(r()-.5);
    for(let i=0;i<412;i++){
       const x=Math.floor(r()*n),y=Math.floor(r()*n),d=.251+.512*r();
       for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
          const w=Math.max(0,1-(a*a+b*b)*.214);
          h[at(x+a,y+b)]-=d*w*w*w
       }
    }
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
       const id=at(x,y),i=id*4;
       const a=h[at(x-1,y)]-h[at(x+1,y)],b=h[at(x,y-1)]-h[at(x,y+1)];
       const len=127.5/Math.sqrt(1+a*a+b*b);
       px[i]=Math.round(127.5+a*len);px[i+1]=Math.round(127.5+b*len);
       px[i+2]=Math.round(127.5+len);
       px[i+3]=Math.round(255*Math.min(1,Math.max(0,.455-.71*h[id])))
    }
    const pores=new T.DataTexture(px,n,n,T.RGBAFormat,T.UnsignedByteType);
    pores.name='等月 · 釉孔与酥皮';pores.colorSpace=T.NoColorSpace;
    pores.wrapS=pores.wrapT=T.RepeatWrapping;pores.generateMipmaps=true;
    pores.minFilter=T.LinearMipmapLinearFilter;pores.magFilter=T.LinearFilter;
    pores.anisotropy=2;pores.needsUpdate=true;
    const material=new T.MeshStandardMaterial({name:'等月 · 釉彩与茶汤',side:T.FrontSide,
       vertexColors:true,roughness:1,metalness:0,normalMap:pores});
    material.userData.islandLight=true;
    material.customProgramCacheKey=()=>'laguna-deck47/porcelain-v1';
    material.onBeforeCompile=sh=>{
       const sky=typeof islandTextures==='undefined'?{}:islandTextures;
       Object.assign(sh.uniforms,{
          teaDusk47:nightMix,teaDeep47:typeof midnight9==='undefined'?nightMix:midnight9,
          teaTint47:typeof duskMix==='undefined'?{value:new T.Vector3(0,0,1)}:duskMix,
          teaDrift47:typeof waveTime==='undefined'?{value:0}:waveTime,
          teaSpin47:typeof skyMotion9==='undefined'?{value:new T.Vector4()}:skyMotion9,
          teaNoon47:{value:sky.skyDay||null},teaEven47:{value:sky.skyGlow||null}
       });
       const shared='varying vec4 vService47,vPlace47;\n';
       sh.vertexShader=shared+'attribute vec4 service47;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          vService47=service47;
          vec4 axis47=vec4(0.,0.,0.,1.);
          #ifdef USE_INSTANCING
             axis47=instanceMatrix*axis47;
          #endif
          vPlace47=vec4(position,sign((modelMatrix*axis47).x+59.));
       `);
       sh.fragmentShader=shared+`
          uniform float teaDusk47,teaDeep47,teaDrift47;
          uniform vec3 teaTint47;
          uniform vec4 teaSpin47;
          uniform sampler2D teaNoon47,teaEven47;
          // The panoramas use the same longitudes and slow cloud motion
          // as the sky dome. Use a wider, sky-coloured lobe as polish falls.
          vec3 skyTea47(vec3 r,float blur){
             float h=clamp(r.y,0.,.99999),a=atan(r.z,r.x+.000001)*.159154943,y=asin(h)*.318309886;
             float t=.0027*sin(.041*teaDrift47)+.017*sin(62.831853*teaSpin47.z);
             vec3 day=texture2D(teaNoon47,vec2(a+.17615+t,.517+y*.93)).rgb;
             vec3 gold=texture2D(teaEven47,vec2(a+.1529+.45*t,.505+y*.94)).rgb;
             vec3 air=mix(vec3(.787,.884,.98),vec3(.13,.34,.755),sqrt(h));
             day=mix(air,day,.64-.54*blur);
             vec3 glow=teaTint47.x*vec3(1.,.534,.445)+teaTint47.y*vec3(.601,.391,.809)+teaTint47.z*vec3(1.,.536,.246);
             vec3 sunset=mix(glow,vec3(.131,.083,.274),smoothstep(.01,.84,h))*(.74+(.9-.65*blur)*gold);
             vec3 sky=mix(day,sunset,teaDusk47);
             sky=mix(sky,mix(vec3(.079,.135,.268),vec3(.009,.026,.084),sqrt(h)),teaDeep47);
             vec3 sea=mix(vec3(.093,.286,.413),vec3(.015,.042,.079),teaDusk47);
             return mix(sea,sky,smoothstep(-.093-blur*.21,.031+blur*.16,r.y));
          }
          // Intersect the reflected ray with the crescent's actual two
          // cusps at x=.16*cos(t)-.018 and its concave inner edge.
          float moonTea47(vec3 p,vec3 r,float blur){
             float t=(.404-p.z)/max(r.z,.047);
             vec2 q=p.xy+t*r.xy;
             float u=clamp((q.y-.24)/.165,-1.,1.),v=sqrt(max(0.,1.-u*u));
             float halfWidth=.0365*v*v;
             vec2 d=vec2(max(0.,abs(q.x+.018-.16*v+halfWidth)-halfWidth),max(0.,abs(q.y-.24)-.165));
             float w=.007+blur*min(t,2.);
             return smoothstep(.09,.25,r.z)*(1.-smoothstep(0.,w,length(d)))*(.06/(.06+w));
          }
       `+sh.fragmentShader
       .replace('#include <roughnessmap_fragment>',`
          float code47=floor(vService47.w*255.+.5);
          float liquid47=1.-step(.5,abs(code47-1.));
          float fruit47=(code47==2.||code47==8.||code47==11.)?1.:0.;
          float inside47=1.-step(.5,abs(code47-9.));
          float blue47=1.-step(.5,abs(code47-10.));
          float cream47=1.-step(.5,abs(code47-3.));
          float shell47=1.-step(.5,abs(code47-5.));
          float occl47=clamp(vService47.z,.041,1.);
          // At the tea's 73.35 mm inner radius the liquid rises 1.8 mm.
          // Darken only its contact with the cup. The shaped meniscus
          // supplies its own normal, including the reflected strip light.
          vec2 cup47=vec2(abs(vPlace47.x)-.273,vPlace47.z+.246);
          float wall47=smoothstep(.0678,.07335,length(cup47))*liquid47;
          occl47*=1.-.31*wall47;
          vec4 grain47=texture2D(normalMap,vNormalMapUv);
          float roughnessFactor=clamp(vService47.x+(grain47.a-.5)*(.041+.21*shell47+.125*blue47),.064,1.);
          diffuseColor.rgb*=1.-shell47*.34*smoothstep(.55,.95,grain47.a);
          diffuseColor.rgb+=blue47*vec3(.012,.019,.033)*smoothstep(.18,.67,grain47.a);
       `)
       .replace('#include <metalnessmap_fragment>','float metalnessFactor=vService47.y;')
       .replace('#include <normal_fragment_maps>',`
          float grainWeight47=(.082+.063*fruit47+.157*cream47+.097*blue47+.761*shell47)
                              *(1.-.93*liquid47)*(1.-.45*metalnessFactor);
          vec3 tooth47=grain47.xyz*2.-1.;
          normal=normalize(tbn*vec3(tooth47.xy*grainWeight47,max(.35,tooth47.z)));
       `)
       .replace('#include <lights_physical_fragment>',`
          #include <lights_physical_fragment>
          float f047=.044-.023*liquid47-.011*fruit47-.018*cream47-.015*shell47-.01*blue47-.019*inside47;
          material.specularColor=mix(vec3(f047),diffuseColor.rgb,metalnessFactor);
       `)
       .replace('#include <aomap_fragment>',`
          #include <aomap_fragment>
          vec3 p47=vPlace47.xyz;
          vec3 n47=inverseTransformDirection(normal,viewMatrix);
          vec3 e47=normalize(vViewPosition);
          vec3 r47=inverseTransformDirection(reflect(-e47,normal),viewMatrix);
          float nv47=clamp(dot(e47,normal),0.,1.);
          // Tea below the surface sees a longer absorption path at a
          // grazing angle. Preserve the brewed colour of each cup.
          float path47=1./sqrt(.4375+.5625*nv47*nv47)-1.;
          material.diffuseColor*=1.-liquid47*path47*.36;
          float alpha47=material.roughness*material.roughness;
          float blur47=min(.83,alpha47+.39*length(fwidth(r47)));
          vec3 ret47=skyTea47(r47,blur47);
          // Trim lamps follow the two elliptical edges of the saddle.
          // First-order height and radial position reconstructed in metres.
          vec2 home47=vec2(5.713*vPlace47.w,8.093)+p47.xz;
          vec2 panel47=home47+(4.64-p47.y)*r47.xz/max(.097,r47.y);
          vec2 unit47=panel47/vec2(12.949,8.998);
          float a47=atan(unit47.y,unit47.x+.000001);
          float edgeH47=4.78+1.707*sin(2.*a47+.63)+.752*sin(a47);
          panel47=home47+(edgeH47-p47.y)*r47.xz/max(.097,r47.y);
          float outer47=length(panel47/vec2(12.949,8.998));
          float inner47=length((home47+(4.464-p47.y)*r47.xz/max(.097,r47.y))/vec2(3.723,2.348));
          float edge47=.014+.63*blur47;
          float rim47=abs(outer47-1.);
          float in47=abs(inner47-1.);
          float cover47=(1.-smoothstep(1.-edge47,1.+edge47,outer47))*smoothstep(.99-edge47,1.+edge47,inner47)*smoothstep(.085,.261,r47.y);
          ret47=mix(ret47,vec3(.259,.146,.071)*(.79-.24*teaDeep47),.88*cover47);
          float strip47=(1.-smoothstep(.002,edge47,min(rim47,.33*in47)))*smoothstep(.085,.25,r47.y)/(1.+17.*blur47);
          vec3 gold47=vec3(1.,.547,.224);
          ret47+=strip47*vec3(1.,.758,.454)*(2.7+1.7*teaDusk47);
          // The luminous voile is behind the cups, open in the middle.
          vec2 sail47=p47.xy+(p47.z+2.11)*r47.xy/max(.08,-r47.z);
          float b47=blur47*.91;
          float silk47=(1.-smoothstep(.34,.58+b47,abs(abs(sail47.x)-1.358)))
                     *(1.-smoothstep(.57,.804+b47,abs(sail47.y-.545)))*smoothstep(.22,.48,-r47.z);
          ret47=mix(ret47,vec3(1.,.599,.281),silk47*(.78-.27*blur47));
          float fall47=length(p47.xz+r47.xz*p47.y/max(-r47.y,.019));
          float desk47=smoothstep(.015,.12,-r47.y)*(1.-smoothstep(.613,.691+b47,fall47));
          ret47=mix(ret47,vec3(.028,.057,.086)+gold47*.453*(1.-smoothstep(.017,.044+b47,abs(fall47-.655))),desk47);
          vec3 toMoon47=vec3(.052,.242,.404)-p47;
          float pool47=1./(1.+dot(toMoon47,toMoon47)*5.4);
          float facing47=clamp(dot(n47,normalize(toMoon47)),0.,1.);
          ret47+=gold47*(3.6+4.9*teaDusk47)*moonTea47(p47,r47,blur47);
          vec3 spec47=material.specularColor+(max(vec3(1.-material.roughness),material.specularColor)-material.specularColor)*pow(1.-nv47,5.);
          reflectedLight.indirectSpecular+=ret47*spec47*(1.-.86*blur47)*(1.-.79*inside47);
          // Warm fill from the side screens, and a small grazing return
          // along the pastry's folded cream and the fruit's translucent rim.
          vec3 fill47=vec3(.059,.061,.065)+gold47*((.074+.116*teaDusk47)+(.148+.46*teaDusk47)*pool47*(.24+.76*facing47));
          float velvet47=(1.-nv47)*(1.-nv47);
          fill47+=velvet47*(.13*cream47+.153*fruit47+.092*blue47)*vec3(1.,.77,.655);
          reflectedLight.indirectDiffuse+=material.diffuseColor*fill47;
          reflectedLight.indirectDiffuse*=occl47;
          reflectedLight.indirectSpecular*=mix(occl47,1.,.074);
          reflectedLight.directDiffuse*=mix(.62,1.,occl47);
          reflectedLight.directSpecular*=mix(.33,1.,occl47);
       `)
    };
    return material
 }
