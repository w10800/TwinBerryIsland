// Flowing tea and pressed citrus. All dimensions are local metres. Bodies
// live in the original displays. Neither liquids nor droplets are colliders.
const PourCraft103=(()=>{
 'use strict';
 const {sin,cos,PI,min,max,sqrt,abs,hypot,exp,pow}=Math,tau=2*PI;
 const {plain,oak,ipe,brushed,hash,lerp:L,smooth,group,draw,model}=R8;
 const gold=0xd8a365,bronze=0x9f713e,iron=0x304143,porcelain=0xf5ebd2;
 const pigments=[0xf68b1c,0x8dbc32,0xffd261],fruitDye=[0xff8224,0x93cc30,0xffcf65];
 const tint=hex=>new T.Color(hex);
 const iceBlue=0xd8f5f0;
 const clamp=(v,lo=0,hi=1)=>min(hi,max(lo,v));
 const sign=[-1,1];
 const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 // BRDF accents go through the normal Phong + island lighting pipeline.
 // No framebuffer copies, transmission pass or room-specific cubemap.
 function finish(name,shine,spec,code,alpha=1){
    const m=R8.phong(name,0xffffff,shine,spec,{vertexColors:true,transparent:alpha<1,
       opacity:alpha,depthWrite:alpha===1,side:T.FrontSide});
    m.customProgramCacheKey=()=>'pourCraft103/'+name;
    m.onBeforeCompile=sh=>{
       sh.uniforms.pcNight=nightMix;
       sh.uniforms.pcNoise={value:lut};
       const v='varying vec3 pcLocal;\n';
       sh.vertexShader=v+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
          pcLocal=position;`);
       sh.fragmentShader=v+'uniform float pcNight;uniform sampler2D pcNoise;\n'+sh.fragmentShader
         .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
            vec2 pcUV=pcLocal.xy+pcLocal.z*vec2(.679,-.537);
            vec3 pcGrain=texture2D(pcNoise,pcUV*.87).rgb;
            ${code.grain||''}`)
         .replace('#include <opaque_fragment>',`
            vec3 pcEye=normalize(vViewPosition);
            float pcF=1.-clamp(abs(dot(normal,pcEye)),0.,1.);
            vec3 pcRefl=reflect(-pcEye,normal);
            float pcSun=exp(-84.*abs(pcRefl.x+.33+.19*pcRefl.y));
            float pcBand=exp(-19.*abs(pcRefl.x-.64-.07*pcRefl.y));
            float pcL=1.-pcNight*.72;
            vec3 pcGlint=pcL*vec3(1.,.924,.753)*(pcSun+.49*pcBand);
            ${code.shine}
            #include <opaque_fragment>`)
    };
    return m
 }
 const glaze=finish('流晶 · 透釉',78,0x706550,{
   grain:`normal=normalize(normal+.024*(pcGrain-.5));
          diffuseColor.rgb*=.902+.201*pcGrain.r;`,
   shine:`outgoingLight+=.056*pcGlint+vec3(.052,.078,.085)*pcL*pcF*pcF;`
 });
 const brass=finish('流晶 · 拉丝黄铜',92,0x968367,{
   grain:'normal=normalize(normal+.017*(pcGrain-.5));',
   shine:`outgoingLight+=pcGlint*vec3(.29,.23,.162)+.155*pcL*diffuseColor.rgb*pcF;`
 });
 const crystal=finish('蜜柚 · 厚底玻璃',116,0xadcacb,{
   shine:`float pcRim=pow(pcF,2.74);
          float bevel=smoothstep(.421,.435,pcLocal.y)+1.-smoothstep(.034,.063,pcLocal.y);
          float pane=exp(-27.*abs(pcRefl.x+.65-.047*pcRefl.y));
          outgoingLight+=pcGlint*.53+vec3(.37,.51,.58)*pcRim*pcL;
          outgoingLight+=pcL*vec3(.39,.49,.46)*(bevel*.62+pane);
          diffuseColor.a=clamp(diffuseColor.a+.52*pcRim+.51*pcSun+.22*pcBand+.33*bevel+.32*pane,.092,.88);`
 },.143);
 const frost=finish('蜜柚 · 冰芯与融边',88,0x9cbdc5,{
   grain:'normal=normalize(normal+.093*(pcGrain-.5));',
   shine:`float frost=pow(max(0.,pcGrain.g-.35),1.7);
          outgoingLight+=pcGlint*.58+vec3(.24,.34,.38)*pcL*(pcF*pcF+frost);
          outgoingLight+=pcL*vec3(.24,.29,.34)*smoothstep(.031,.042,pcLocal.y);
          diffuseColor.a=clamp(.46+.41*pcF+.36*pcBand+frost,.46,.87);`
 },.36);
 const liquid=finish('茶泉 · 液面',108,0xd0be94,{
   grain:'normal=normalize(normal+.021*(pcGrain-.5));',
   shine:`float pcSky=smoothstep(.08,.73,pcRefl.y);
          outgoingLight+=.208*pcGlint+pcL*vec3(.187,.239,.265)*pcF*pcF*(.47+.45*pcSky);
          outgoingLight+=diffuseColor.rgb*(.078+.126*pcL);
          // Small air pockets trapped against the juice glass.
          vec2 cell=vec2(atan(pcLocal.x+.00001,pcLocal.z)*6.3662,pcLocal.y*45.);
          float seed=fract(sin(dot(floor(cell),vec2(12.17,31.851)))*3937.);
          vec2 d=fract(cell)-.5+.34*(fract(seed*vec2(17.6,2.91))-.5);
          float ring=1.-smoothstep(.024,.107,abs(length(d)-(.063+.086*seed)));
          float fleck=(1.-smoothstep(.037,.141,length(d+vec2(.045,-.067))));
          float glassSide=smoothstep(.156,.161,length(pcLocal.xz));
          outgoingLight+=pcL*glassSide*step(.645,seed)*vec3(.86,.77,.48)*(.26*ring+.48*fleck);`
 });
 const water=finish('茶泉 · 流束',112,0x8d7758,{
   shine:`outgoingLight+=pcGlint*.491+pcL*(vec3(.154,.123,.092)*pcF+.11*diffuseColor.rgb);
          diffuseColor.a=min(.98,.68+.15*pcF+.18*pcSun);`
 },.79);
 const rind=finish('蜜柚 · 油胞',39,0x564224,{
   grain:`float lime=step(diffuseColor.r,diffuseColor.g);
          float pomelo=step(.42,diffuseColor.g)*step(.5,diffuseColor.r);
          vec3 pits=texture2D(pcNoise,pcUV*(1.58+lime*.55-pomelo*.46)).rgb;
          float oil=smoothstep(.5,.86,pits.g);
          diffuseColor.rgb*=.87+.285*pcGrain.r-.208*oil;
          normal=normalize(normal+(pits-.5)*(.15+.06*pomelo)+.055*(pcGrain-.5));
          specularStrength*=.73+lime*.61+.18*pits.b-.34*pomelo;`,
   shine:'outgoingLight+=vec3(.056,.065,.024)*pcL*pcF*pcF;'
 });
 // The moving parts are always available to Trips, even in the first
 // tick after a warp. Detailed throwing, wickerwork and fruit sit in a
 // disposable local batch. Keep the two sites out of the building pool.
 function stage(root,centre,silhouette,build){
    const low=group(root.name+' · 远景',root.parent),far=model(low,false);
    low.position.copy(root.position);silhouette(far);far.end();
    const fixed=group('器物细作',root);
    let loaded=false;
    root.visible=false;
    detailCallbacks.push((camera,q)=>{
       const d=camera.position.distanceToSquared(centre),r=q===0?10:17;
       root.visible=d<r*r;low.visible=!root.visible;
       if(root.visible&&!loaded){
          const b=model(fixed,true),f=model(fixed,false);
          build(b,f);b.end();f.end();loaded=true
       }else if(loaded&&d>(r+13)**2){
          for(const o of fixed.children){
             if(o.isInstancedMesh)o.dispose();
             o.geometry.dispose()
          }
          fixed.clear();loaded=false
       }
    })
 }
 function turn(g,x,y,z,profile,c,m=plain,n=32){
    const geometry=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n);
    g.primitive(geometry,x,y,z,1,1,1,c,m);geometry.dispose()
 }
 // Shared ring topology. sin/cos order matches LatheGeometry at every
 // glass/tea contact. Buffers are never replaced within a game.
 function live(parent,name,mat,segments,rows,kind){
    const g=new T.BufferGeometry(),count=segments*rows;
    const attr=()=>new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage);
    const pos=attr(),color=attr(),normal=attr(),ix=[];
    const sn=[],cs=[];
    for(let j=0;j<segments;j++){sn.push(sin(tau*j/segments));cs.push(cos(tau*j/segments))}
    for(let i=1;i<rows;i++)for(let j=0;j<segments;j++){
       const k=i*segments+j,l=i*segments+(j+1)%segments;
       ix.push(k-segments,l-segments,k,l-segments,l,k)
    }
    g.setIndex(ix);g.setAttribute('position',pos);g.setAttribute('normal',normal);g.setAttribute('color',color);
    const mesh=draw(parent,g,mat,name,false);
    mesh.frustumCulled=false;mesh.visible=false;mesh.userData.keepFloats=true;
    mesh.userData.pourCraft=kind;
    function dirty(){
       g.computeVertexNormals();pos.needsUpdate=true;color.needsUpdate=true
    }
    return {mesh,pos,color,sn,cs,dirty}
 }
 // The two free ends advance under the same gravity. After shutoff the
 // upper end leaves the nozzle first, then the last slug hits the drink.
 function stream(parent,x,y,z,r,dye,name){
    const N=12,K=16,body=live(parent,name,water,N,K+1,'stream');
    const {mesh,pos,color,sn,cs}=body;mesh.position.set(x,y,z);mesh.renderOrder=3;
    const shade=tint(dye),matrix=new T.Matrix4();
    const drops=new T.InstancedMesh(foamGeo,foamMat,2);
    drops.name=name+' · 尾滴';drops.visible=false;drops.frustumCulled=false;
    drops.instanceMatrix.setUsage(T.DynamicDrawUsage);
    for(let k=0;k<2;k++)drops.setColorAt(k,shade);
    parent.add(drops);
    function stop(){mesh.visible=drops.visible=false}
    function update(time,top,opened,closed,ink){
       const drop=y-top,travel=t=>.68*t+4.905*t*t;
       const head=min(drop,travel(opened)),tail=travel(closed);
       drops.count=0;
       if(closed>.012&&closed<.5){
          for(let k=0;k<2;k++){
             const age=closed-(ink==null?.049+.074*k:.013+.024*k);
             const dy=(ink==null?.183:.32)*age+4.905*age*age;
             if(age<=0||dy>=drop)continue;
             const R=min((drop-dy)/1.29,r*(k?.36:.49),dy/1.29);
             matrix.makeScale(R,R*1.29,R).setPosition(x+R*.137*sin(12*time),y-dy,z);
             if(ink!=null)drops.setColorAt(drops.count,shade.setHex(ink));
             drops.setMatrixAt(drops.count++,matrix)
          }
       }
       drops.visible=drops.count>0;
       if(drops.visible){drops.instanceMatrix.needsUpdate=true;drops.instanceColor.needsUpdate=true}
       mesh.visible=head>tail+.0002;
       if(!mesh.visible)return false;
       if(ink!=null)shade.setHex(ink);
       const wet=head>=drop-.00001;
       for(let i=0;i<=K;i++){
          const f=i/K,d=L(head,tail,f),age=(sqrt(.4624+19.62*d)-.68)/9.81;
          const pinch=(i===0&&!wet||i===K&&closed>0)?.045:1;
          const slip=smooth(0,.048,d);
          const ripple=slip*sin(39*(time-age)+.67*sin(19*time-53*d));
          const width=r*pinch*pow(1+19.62*d/.4624,-.25)*(1+.065*ripple);
          const bend=sin(PI*d/drop)*r*.24;
          const u=bend*cos(8.1*time-4*d),v=bend*sin(10.3*time-11*d);
          for(let j=0;j<N;j++){
             const k=i*N+j,w=width*(1+.029*slip*sin(j*PI/3+5*time-27*d));
             pos.setXYZ(k,u+sn[j]*w,-d,v+cs[j]*w);
             const l=.88+.09*ripple+.14*sn[j];
             color.setXYZ(k,shade.r*l,shade.g*l,shade.b*l)
          }
       }
       body.dirty();return wet
    }
    return {mesh,update,stop}
 }
 const foamGeo=new T.SphereGeometry(1,7,5),foamMat=R8.phong('斟饮 · 细沫',0xffffff,77,0x806c47);
 const teaR=h=>.093+.349*h,juiceR=h=>.157+.062*h;
 // One continuous sidewall for all colours. The top and side share a
 // contact ring at the true radius of the drink. No caps between layers.
 function drink(parent,x,base,z,isJuice){
    const N=48,K=12,side=isJuice?30:0,radius=isJuice?juiceR:teaR;
    const body=live(parent,isJuice?'蜜柚 · 连续分层果饮':'流晶 · 回旋茶汤',liquid,N,side+K+1,isJuice?'juice':'tea');
    const {mesh,pos,color,sn,cs}=body;
    mesh.position.set(x,base,z);
    const amber=tint(0xac4e12),caramel=tint(0xf39a31);
    const inks=fruitDye.map(tint),mix=tint(0);
    const foam=new T.InstancedMesh(foamGeo,foamMat,18);
    foam.name='落点 · 浮沫';foam.count=0;foam.visible=false;
    foam.instanceMatrix.setUsage(T.DynamicDrawUsage);foam.frustumCulled=false;
    for(let i=0;i<18;i++)foam.setColorAt(i,tint(i%4===0?0xffe4b6:0xfff2d2));
    parent.add(foam);
    const matrix=new T.Matrix4();
    function update(t,h,impact,order){
       mesh.visible=h>.00005;foam.visible=false;
       if(!mesh.visible)return base;
       const lip=min(.0033,h*.18),gain=min(1,h/.014)*impact;
       const dip=-.0054*gain,outer=h+lip;
       for(let j=0;j<N;j++){
          const a=tau*j/N,s=sn[j],c=cs[j];
          // The two interfaces meander in azimuth while the pour spins.
          const bands=isJuice?min(order.length,Math.ceil(h/.091)):1;
          const twist=gain*(.0043*sin(a*3-4.7*t)+.0021*cos(a*5+6.1*t))+.0018*sin(4*a);
          for(let k=0;k<=side+K;k++){
             const p=k*N+j,u=k<side?1:1-(k-side)/K;
             const spin=2*a-5.48*t+u*6.37;
             const wave=.0036*sin(u*18-22*t+.56*sin(spin))+.0029*sin(spin);
             const dy=k<side?outer*k/side:
                h+lip*u**12+dip*exp(-u*u*59)+gain*wave*4*u*(1-u);
             const r=u*(radius(dy)-.000025);
             pos.setXYZ(p,r*s,dy,r*c);
             if(isJuice){
                mix.copy(inks[order[0]]);
                for(let l=1;l<bands;l++){
                   const edge=.091*l+twist*u;
                   mix.lerp(inks[order[l]],smooth(edge-.013,edge+.013,dy)*smooth(.091*l,.091*l+.011,h))
                }
                mix.multiplyScalar(.77+.226*smooth(0,.06,dy)+.10*cs[(j*3+4)%N]*u);
             }else{
                mix.copy(amber).lerp(caramel,.28+.41*u+.084*gain*sin(spin)*u);
                mix.multiplyScalar(.94-.31*u**12+.52*gain*sin(26*u-9*t+sin(spin))*u*(1-u))
             }
             color.setXYZ(p,mix.r,mix.g,mix.b)
          }
       }
       body.dirty();
       // Surface-tethered foam trails in two spirals. Use the actual
       // deformed vertices so no bead is left behind when level changes.
       if(gain>.05){
          foam.visible=true;foam.count=18;
          for(let k=0;k<18;k++){
             const j=Math.floor((t*12.8+(k%2)*24+k*1.88)%N);
             const id=(side+K-2-k%8)*N+j;
             const r=(.0022+.0032*hash(k,37))*gain;
             matrix.makeScale(r,r*.61,r).setPosition(x+pos.getX(id),base+pos.getY(id),z+pos.getZ(id));
             foam.setMatrixAt(k,matrix)
          }
          foam.instanceMatrix.needsUpdate=true
       }
       return base+h+dip
    }
    return {mesh,update}
 }
 // Rolled, glazed foot and a saucer whose seat is exactly 24 mm above
 // the board. The interior is a truncated cone shared with drink().
 function porcelainSet(main,f,x,z,c){
    const top=.967,foot=.991,base=1.036;
    turn(main,x,top,z,[[0,.009],[.124,.009],[.129,0],[.146,0],[.153,.006],[.183,.009],
       [.211,.019],[.231,.032],[.232,.038],[.228,.042],[.213,.042],[.18,.032],
       [.143,.026],[.118,.024],[0,.024]],c,glaze,48);
    turn(main,x,foot,z,[[0,.012],[.074,.012],[.079,.001],[.084,0],[.093,0],[.096,.003],
       [.096,.017],[.105,.023],[.114,.039],[.125,.068],[.148,.138],[.168,.198],
       [.18,.226],[.179,.236],[.175,.24],[teaR(.19),.239],[teaR(.19),.235],
       [teaR(0),base-foot],[0,base-foot]],c,glaze,48);
    // No gold ring straddling an open mouth. Fillets follow the lip.
    turn(f,x,foot,z,[[.1795,.234],[.178,.238],[.175,.2407],[.161,.2397],
       [.1589,.237],[.1593,.235]],gold,brass,48);
    turn(f,x,foot,z,[[.1139,.037],[.1155,.041],[.116,.043]],bronze,brass,48);
    turn(f,x,top,z,[[.232,.036],[.2326,.038],[.2305,.04]],gold,brass,48);
    // Raised rice-grain carving sweeps around the belly; each petal
    // blends back into the taper at its shoulder and at its foot.
    for(let j=0;j<28;j++){
       const p=(k,s)=>{
          const q=k/6,a=(j+.26*q)*tau/28+.024*s*sin(PI*q);
          const h=.071+.117*q,r=.126+(h-.071)/3+.0026*sin(PI*q)*(1-.94*abs(s));
          return [x+r*sin(a),foot+h,z+r*cos(a)]
       };
       for(let k=0;k<6;k++)for(const side of sign){
          const A=p(k,0),B=p(k,side),C=p(k+1,side),D=p(k+1,0);
          // At the foot the two lower corners coincide. Calculate the
          // normal from the real triangle, then repeat its last vertex.
          if(k===0){
             if(side>0)f.face(A,C,D,D,c,glaze);else f.face(B,D,C,C,c,glaze)
          }else if(side>0)f.face(A,B,C,D,c,glaze);else f.face(B,A,D,C,c,glaze)
       }
    }
 }
 function tap(main,f,x,z){
    const a=-.909,b=1.704;
    turn(main,x,.967,a,[[.071,0],[.076,.005],[.076,.016],[.071,.023],[.048,.028],
       [.044,.041],[.036,.059],[.032,.066],[.032,.584],[.039,.601],[.04,.723],
       [.045,.735],[.045,.761],[0,.762]],bronze,brass,24);
    for(const h of [1.007,1.526,1.571,1.714])f.disc(x,h,a,h<1.52?.051:.044,.009,gold,brass,24);
    // Straight sections meet a bent tube tangent to both axes.
    const curve=new T.Curve();
    curve.getPoint=(u,v=vec())=>{
       const r=.069,run=z-a-r,d=u*(run+r*PI*.5);
       if(d<=run)return v.set(x,b,a+d);
       const t=(d-run)/r;
       return v.set(x,b-r+r*cos(t),z-r+r*sin(t))
    };
    const tube=new T.TubeGeometry(curve,32,.031,16,false);
    main.primitive(tube,0,0,0,1,1,1,gold,brass);tube.dispose();
    for(const q of [.047,.069])f.pole([x,b,a+q],[x,b,a+q+.014],.039,bronze,brass,22);
    turn(main,x,1.602,z,[[.017,.028],[.017,0],[.032,0],[.04,.006],[.041,.013],[.041,.033],
       [.048,.038],[.048,.058],[.042,.064],[.035,.064]],bronze,brass,32);
    main.disc(x,1.615,z,.017,.003,iron,plain,20);
    for(let j=0;j<28;j++){
       const u=x+.048*sin(tau*j/28),v=z+.048*cos(tau*j/28);
       f.disc(u,1.65,v,.0023,.017,gold,brass,5)
    }
    f.disc(x,1.623,z,.042,.006,gold,brass,28);
 }
 function handle(parent,x,c){
    const lever=group('开关 · 旋柄',parent,x,1.733,-.909),bld=model(lever);
    turn(bld,0,-.009,0,[[.026,0],[.026,.009],[.047,.012],[.05,.024],[.041,.038],[0,.038]],gold,brass,20);
    bld.pole([0,.018,0],[.092,.018,0],.012,gold,brass,10);
    bld.pole([.079,.018,0],[.141,.018,0],.018,c,glaze,14);
    bld.bulb(.141,.018,0,.014,.018,.018,c,glaze);bld.end();
    return lever
 }
 function tea(parent,at,ctx){
    const root=group('流晶 · 分茶器',parent);
    const stations=[],z=-.452,source=1.602,base=1.036;
    const shades=[0x296978,0xf9efd9,0x80aa94];
    stage(root,at(0,1.2,-.52),far=>{
       far.panel(0,.914,-.602,2.531,.106,.859,0x83573c,ipe);
       for(let j=0;j<3;j++){
          const x=(j-1)*.586;
          turn(far,x,.967,z,[[.17,0],[.228,.038],[.113,.024],[.179,.256],[.158,.262],[0,.138]],shades[j],glaze,12);
          far.pipe([[x,.969,-.909],[x,1.66,-.909],[x,1.704,-.82],[x,1.704,-.54],[x,1.609,z]],.037,bronze,brass,7,12)
       }
    },(main,f)=>{
       // The board, pierced drains and bezel all sit on the former desk.
       main.panel(0,.894,-.602,2.531,.066,.859,iron,ipe,.014);
       main.panel(0,.937,-.602,2.487,.02,.849,bronze,brass,.008);
       main.panel(0,.957,-.602,2.456,.02,.83,0x83573c,ipe,.008);
       for(let j=-10;j<=10;j++){
          const u=.114*j;
          if(abs(u)>.094&&abs(abs(u)-.586)>.115){
             for(let i=0;i<3;i++){
                const x=u+(i-1)*.03;
                f.panel(x,.9676,-.873,.011,.0012,.162,0x281f19,plain)
             }
          }
       }
       for(let j=0;j<3;j++){
          const x=(j-1)*.586;
          porcelainSet(main,f,x,z,shades[j]);tap(main,f,x,z)
       }
       for(const d of sign)turn(main,1.491*d,.966,-1.882,[[.019,.044],[.019,0],[.052,0],[.059,.009],[.059,.041],
          [.074,.056],[.074,.094],[.068,.103],[0,.103]],bronze,brass,18)
    });
    for(let j=0;j<3;j++){
       const x=(j-1)*.586;
       const cock=handle(root,x,shades[j]),cup=drink(root,x,base,z,false);
       const jet=stream(root,x,source,z,.0162,0xe29941,'茶泉 · 茶线 '+(j+1));
       stations.push({cup,jet,cock,height:.093,age:0,off:2,active:false});
       cup.update(0,.093,0)
    }
    // Short open-ended sleeves on the two background spring spouts.
    // Their jets and the bright patches stay centred on the existing pool.
    const rills=[];
    for(const d of sign){
       const u=1.491*d,v=-1.882;
       const q=stream(root,u,.966,v,.016,0x8ccacf,'石泉 · 清流');
       q.update(0,.4505,1,0);
       const rings=group('石泉 · 水晕',root,u,.452,v),batch=model(rings,false);
       for(let j=0;j<3;j++)batch.hoop(0,0,0,.042+j*.052,.0027,0xbce3dd,plain,'y',28);
       batch.end();rills.push({q,rings})
    }
    ctx.tick(t=>{
       if(!root.visible)return;
       for(let j=0;j<2;j++){
          const {q,rings}=rills[j];
          q.update(t+j,.4505,1,0);
          const r=1+.091*sin(7*t+j);
          rings.scale.set(r,1,r)
       }
    });
    function set(s,h){
       s.height=h;s.age=0;s.off=2;s.active=false;
       s.jet.stop();s.cock.rotation.y=0;
       s.cup.update(0,h,0)
    }
    function open(j){
       const s=stations[j];s.active=true;s.age=0;s.off=0
    }
    function close(j,retry){
       const s=stations[j];s.active=false;
       if(retry||s.age<=0)set(s,0)
    }
    function tick(dt,level){
       for(const s of stations){
          if(!s.active&&s.off>=.92)continue;
          s.age+=dt;
          if(s.active)s.height=(.003+.178*level)*smooth(.277,.425,s.age);else s.off+=dt;
          s.cock.rotation.y=-1.35*smooth(0,.103,s.age)*(1-smooth(0,.124,s.off));
          const fall=(sqrt(.4624+19.62*(source-base-s.height))-.68)/9.81;
          const gain=smooth(fall,fall+.074,s.age)*(1-smooth(fall,.905,s.off));
          const top=s.cup.update(s.age,s.height,gain);
          s.jet.update(s.age,top,s.age,s.off)
       }
    }
    function reset(){for(const s of stations)set(s,0)}
    function leave(won){for(const s of stations)set(s,won?s.height:.093)}
    return {reset,open,close,tick,leave}
 }
 // Distinct meridians rather than scaled smooth spheres. The pomelo
 // narrows into a neck, the lime grows two nipples, and an orange has
 // a recessed stalk and a broad navel. Pole heights also drive calyces.
 const fruitProfiles=[],basketX=[-1.298,-.174,1.343];
 function skin(type){
    if(fruitProfiles[type])return fruitProfiles[type];
    const N=22,M=16,p=[],ix=[],skinTint=[];
    for(let i=0;i<=M;i++){
       const t=i/M,c=cos(t*PI),u=sin(PI*t);
       const bud=exp(-103*t*t),navel=exp(-98*(1-t)**2);
       const h=type===2?c+.048*exp(-28*t*t)-.053*bud:
               type===1?c+.08*bud-.084*navel:c-.162*bud+.066*navel;
       for(let j=0;j<N;j++){
          const a=tau*j/N;
          const shoulder=type===2?1-.193*c-.157*exp(-27*(t-.22)**2):
                     type===1?1-.108*c*c:1+.074*c*c;
          const seam=.008*sin(5*a+.25)+.012*cos(3*a+3*t)+.049*bud*sin(5*a);
          const r=u*shoulder*(1+seam);
          p.push(sin(a)*r,h+.009*u*sin(3*a+1.02),cos(a)*r);
          // Instance colour selects the cultivar. Supply the second,
          // independent vertex colour used by the shared rind material.
          // A darker contact patch and less ripe stem preserve its shape.
          const dim=1-.35*t*t-.196*bud-.192*navel;
          const shoulderColour=.1*exp(-12*t*t);
          skinTint.push(dim*(1-shoulderColour),dim*(1+.088*u*pow(sin(a*2+.51*t),2)),
                       dim*(.95+.061*sin(3*a)*u));
          if(i>0){
             const k=i*N+j,l=i*N+(j+1)%N;
             if(i!==1)ix.push(k-N,k,l-N);
             if(i!==M)ix.push(l-N,k,l)
          }
       }
    }
    const geo=new T.BufferGeometry();
    geo.setIndex(ix);geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geo.setAttribute('color',new T.Uint8BufferAttribute(skinTint.map(v=>Math.round(255*min(1,v))),3,true));
    geo.computeVertexNormals();geo.computeBoundingBox();
    return fruitProfiles[type]={geo,top:p[1],bottom:geo.boundingBox.min.y}
 }
 function sprig(b,x,y,z,size,a){
    const point=(u,v)=>{
       const w=.253*v*sin(PI*u)*size;
       return [x+size*u*cos(a)-w*sin(a),y+size*(.453*sin(2.51*u)-.086*u)-.43*abs(w),
          z+size*u*sin(a)+w*cos(a)]
    };
    for(let j=0;j<7;j++){
       const p=j/7,q=(j+1)/7;
       for(const d of sign)b.face(point(p,0),point(q,0),point(q,d),point(p,d),d<0?0x356039:0x63913d,plain);
       b.pole(point(p,0),point(q,0),.0019,0xaca55b,plain,4)
    }
 }
 function basket(b,f,type){
    const x=basketX[type];
    turn(b,x,0,0,[[0,.022],[.199,.022],[.212,0],[.257,0],[.264,.008],[.266,.038],
       [.31,.081],[.353,.258],[.355,.275],[.35,.286],[.333,.287],[.328,.267],
       [.307,.174],[.288,.152],[0,.152]],0xba8851,oak,28);
    // Bent willow ribs under an alternating ribbon warp. Tapered strips
    // are joined to a pair of bound cane rims at the two actual radii.
    for(let j=0;j<36;j++){
       const a=tau*j/36;
       f.pole([x+.312*sin(a),.079,.312*cos(a)],[x+.357*sin(a),.263,.357*cos(a)],
          .0064,0x82522e,oak,6)
    }
    for(let k=0;k<7;k++)for(let j=0;j<72;j++){
       const P=(i,d)=>{
          const a=i*tau/72,y=.088+.024*k+.021*d;
          const r=.317+(y-.081)*.243+.006*cos(a*18+k*PI);
          return [x+r*sin(a),y,r*cos(a)]
       };
       f.face(P(j,0),P(j+1,0),P(j+1,1),P(j,1),k%3?0xd7ac6e:0xbc8c4f,oak)
    }
    for(const [r,y] of [[.314,.079],[.357,.263],[.347,.283]])b.hoop(x,y,0,r,.009,0x84522e,ipe,'y',32);
    // At the fixture scale the three heaps contain six oranges,
    // twelve limes and four pomelos. No two layers share a centre.
    const {geo,top,bottom}=skin(type);
    const fruits=new T.InstancedMesh(geo,rind,[6,12,4][type]);
    fruits.name=['甜橙 · 果脐','青柠 · 油胞','蜜柚 · 梨肩'][type];
    fruits.receiveShadow=fruits.castShadow=true;b.parent.add(fruits);
    function piece(j,a,d,r,h,rise,leaf){
       const u=x+d*cos(a),v=d*sin(a),y=.152-h*bottom+rise;
       const col=tint(pigments[type]).multiplyScalar(.918+.169*hash(j,type+28));
       if(type===1)col.r*=.615+.64*hash(type,j);
       if(type===2)col.g*=.769+.236*hash(j,36);
       fruits.setMatrixAt(j,new T.Matrix4().makeRotationY(j*2.43).scale(vec(r,h,r)).setPosition(u,y,v));
       fruits.setColorAt(j,col);
       const crown=y+h*top,R=r*.206;
       for(let k=0;k<5;k++){
          const a=1.83*j+k*tau/5;
          const p=(s,lift,extra)=>[u+R*s*sin(a+extra),crown+r*lift,v+R*s*cos(a+extra)];
          f.face(p(0,.023,0),p(.47,.059,-.52),p(1,.032,0),p(.47,.059,.52),0x576129,plain)
       }
       f.pole([u,crown-.004,v],[u-.004,crown+.017,v+.003],.0052,0x68532a,ipe,7);
       if(leaf)sprig(f,u-.003,crown+.016,v+.003,r*1.39,a+.563)
    }
    if(type===0){
       for(let j=0;j<5;j++)piece(j,j*tau/5+.61,.19,.104+.003*cos(j),.098+.004*sin(j),0,j===0);
       piece(5,2.969,.005,.112,.103,.10649,true)
    }else if(type===1){
       for(let j=0;j<8;j++)piece(j,j*tau/8+.141,.203,.073+.002*sin(j*3),.079+.004*cos(j*4),0,false);
       piece(8,0,0,.075,.082,0,false);
       for(let j=0;j<3;j++)piece(9+j,j*tau/3+.464,.102,.073,.08,[.11329,.1122,.11178][j],j!==2)
    }else{
       for(let j=0;j<3;j++)piece(j,j*tau/3+.326,.16,.128,.138+.006*sin(j*3),0,false);
       piece(3,1.25,.007,.125,.135,.20647,true)
    }
 }
 function tastingBoard(b,f){
    // Small turned board with a juice moat. On the three cut faces,
    // translucent vesicle lines radiate from a separate central pith.
    const x=-.821,z=.709;
    const profile=[[0,0],[.562,0],[.608,.018],[.61,.042],[.601,.052],[.563,.052],
       [.551,.044],[.537,.044],[.526,.052],[0,.052]];
    const g=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),48);
    b.primitive(g,x,0,z,.9,1,.374,0xc09966,oak);g.dispose();
    for(let i=0;i<3;i++){
       const r=[.146,.114,.171][i],u=x+[-.326,-.041,.262][i],v=z+[.002,.059,-.011][i];
       const height=[.104,.082,.13][i],y=.052+height;
       turn(b,u,.052,v,[[0,0],[r*.33,0],[r*.62,height*.14],[r*.895,height*.543],
          [r*.988,height*.807],[r,height],[r*.95,height]],pigments[i],rind,32);
       b.disc(u,y-.006,v,r*.95,.012,0xffe8b9,plain,32);
       const pulp=[0xff941f,0xc4d86b,0xff9474][i],n=[10,9,12][i];
       for(let k=0;k<n;k++){
          const a=tau*k/n+.761*i;
          const p=(t,d,h)=>[u+r*t*sin(a+tau*d/n),y+h,v+r*t*cos(a+tau*d/n)];
          const reach=i===2?.787:.87;
          for(let j=0;j<4;j++){
             const l=.049+.225*j,w=l+.225;
             const edge=d=>p(reach-.073*abs(d-.5),d,.0037);
             b.face(p(.117,l,.002),edge(l),edge(w),p(.117,w,.002),pulp,glaze);
             f.pole(p(.22+.19*hash(j,k),l+.111,.0038),p(reach-.065,w-.085,.0048),.00183,
                 j%2?0xffd585:0xffeda7,plain,4)
          }
       }
       if(i!==1)sprig(f,u-r*.198,y+.005,v-r*.294,.145,i===2?-1.308:-2.1)
    }
 }
 // Cold glass: thick heel, inner well and a rolled rim. The inside profile
 // and colour skin are coaxial and have identical azimuthal sampling.
 function tumbler(root,b,f,x,z){
    const pad=.017,base=pad+.021;
    turn(b,x,0,z,[[0,0],[.225,0],[.232,.004],[.232,.011],[.227,pad],[0,pad]],iron,ipe,36);
    f.hoop(x,.012,z,.229,.0035,gold,brass,'y',36);
    const glass=model(root,false);
    turn(glass,x,pad,z,[[0,.006],[.125,.006],[.142,0],[.159,0],[.168,.008],[.171,.025],
        [.194,.408],[.193,.418],[.19,.421],[.184,.421],[juiceR(.394),.415],
        [juiceR(0),.021],[0,.021]],iceBlue,crystal,48);
    for(let j=0;j<32;j++){
       const a=tau*j/32;
       const p=(r,h)=>[x+r*sin(a),h,z+r*cos(a)];
       glass.pole(p(.169,.036),p(.175,.133+.021*(j%2)),.0026,iceBlue,crystal,5)
    }
    glass.end();
    const shell=root.children.at(-1);shell.renderOrder=6;shell.name='蜜柚 · 玻璃外壁与内膛';
    // Three chipped, softly bevelled ice crystals. Project each vertex
    // onto a rounded core and chip opposing corners on oblique planes.
    const cube=new T.BoxGeometry(1,1,1,5,5,5);
    const pos=cube.attributes.position,colors=[],lo=vec(),hi=vec(),p=vec();
    const v0=vec(-.031,-.033,-.03),v1=vec(.031,.033,.03);
    for(let i=0;i<pos.count;i++){
       p.fromBufferAttribute(pos,i);
       const fix=u=>Math.sign(u)*(abs(u)>.4?.042:abs(u)>.2?.038:.028);
       hi.set(fix(p.x),fix(p.y),fix(p.z));lo.copy(hi).clamp(v0,v1);
       p.subVectors(hi,lo).normalize().multiplyScalar(.01).add(lo);
       p.y+=.0009*sin(p.x*122+p.z*87);
       const chip=max(0,p.x+p.y-p.z-.078);
       p.x-=.29*chip;p.y-=.4*chip;p.z+=.31*chip;
       pos.setXYZ(i,p.x,p.y,p.z);
       colors.push(.66+2*p.y,.845+1.67*p.y,.938+p.y)
    }
    cube.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    cube.computeVertexNormals();cube.computeBoundingBox();
    const ice=new T.InstancedMesh(cube,frost,3);
    ice.name='蜜柚 · 融冰';ice.renderOrder=5;ice.frustumCulled=false;
    ice.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(ice);
    const mat=new T.Matrix4(),rot=new T.Euler(),q=new T.Quaternion(),size=vec();
    return {base,update(t,h,impact){
       for(let k=0;k<3;k++){
          const scale=[1,.866,.941][k],lift=smooth(.079,.139,h);
          const a=k*tau/3+lift*(t*.36+.106*impact*sin(t*3+k));
          const d=.091+.006*lift*impact*sin(t*7+k),bob=.0032*impact*sin(9*t+k*2);
          const y=max(-cube.boundingBox.min.y*scale,h-.019*scale+bob);
          p.set(x+sin(a)*d,base+y,z+cos(a)*d);
          q.setFromEuler(rot.set(lift*(.159+.11*sin(t*2.6+k)),a*.72+k,
             lift*(.181+.077*cos(t*3+k)),'YXZ'));
          size.set(scale,scale,scale);
          ice.setMatrixAt(k,mat.compose(p,q,size))
       }
       ice.instanceMatrix.needsUpdate=true
    }}
 }
 // Counter-mounted rack press. The moving ram slides through the fixed
 // collar. The bearing and lever share a pivot on the face of the rack.
 function press(root,b,f,z){
    const x=.489,u=x+.25;
    turn(b,x,0,z,[[0,0],[.237,0],[.244,.009],[.244,.036],[.227,.055],[0,.055]],iron,glaze);
    turn(b,x,.055,z,[[.197,0],[.198,.014],[.183,.024],[.153,.028],[.098,.067],[.082,.115],
       [.071,.371],[.125,.435],[.133,.485],[0,.49]],0x306968,glaze);
    b.disc(x,.538,z,.143,.037,gold,brass,26);
    turn(b,x,.551,z,[[.101,0],[.135,.008],[.156,.027],[.171,.072],[.171,.092],
       [.159,.094],[.147,.078],[.119,.063],[0,.063]],0xa8b4ae,brass);
    for(let j=0;j<26;j++){
       const a=j*tau/26;
       f.pole([x+.129*sin(a),.626,z+.129*cos(a)],[x+.153*sin(a),.636,z+.153*cos(a)],
          .0037,iron,plain,5)
    }
    b.pole([x+.093,.056,z],[u,.094,z],.04,iron,glaze,14);
    b.disc(u,.524,z,.042,.899,iron,glaze,16);
    b.pole([u,.908,z],[x,.908,z],.046,iron,glaze,16);
    b.disc(x,.928,z,.061,.125,bronze,brass,20);
    for(const k of sign)b.disc(x,.928+.058*k,z,.066,.016,gold,brass,20);
    for(const h of [.117,.853,.943])b.disc(u,h,z,.047,.029,gold,brass,18);
    b.pole([x,.923,z],[x,.923,z+.116],.023,iron,brushed,14);
    b.pole([x,.923,z+.053],[x,.923,z+.106],.071,gold,brass,20);
    const arm=group('蜜柚 · 压杆',root,x,.923,z+.123),lever=model(arm);
    lever.pole([0,0,-.017],[0,0,.02],.039,iron,brushed,12);
    lever.pole([0,0,0],[.356,0,0],.015,gold,brass,10);
    lever.pole([.332,0,0],[.51,0,0],.029,0x6d4220,oak,16);
    lever.bulb(.511,0,0,.03,.029,.029,0x6d4220,oak);
    lever.pole([.324,0,0],[.35,0,0],.031,bronze,brass,12);
    lever.end();
    const die=group('蜜柚 · 压榨头',root,x,.763,z),shoe=model(die);
    turn(shoe,0,0,0,[[0,.07],[.044,.065],[.077,.0495],[.096,.031],[.117,.005],[.12,0],[.136,0],
       [.132,.024],[.103,.079],[.057,.103],[.027,.108]],0xb5b8ad,brass);
    shoe.disc(0,.223,0,.023,.275,iron,brushed,12);
    shoe.disc(0,.363,0,.032,.018,gold,brass,14);
    shoe.end();
    b.disc(x,.628,z,.111,.028,iron,brushed,26);
    const half=group('蜜柚 · 果皮',root,x,.642,z),skinBatch=model(half);
    turn(skinBatch,0,0,0,[[.09,0],[.102,.017],[.096,.048],[.077,.073],[.044,.093],[0,.1]],0xffffff,rind,24);
    skinBatch.end();const peel=half.children[0];
    peel.material=rind.clone();
    peel.material.onBeforeCompile=rind.onBeforeCompile;peel.material.customProgramCacheKey=rind.customProgramCacheKey;
    // Sloping conduit turns down into an open bell above the glass.
    b.pipe([[x-.064,.59,z],[.306,.558,z],[.096,.538,z],[.018,.521,z],[0,.498,z],[0,.486,z]],.019,gold,brass,12,30);
    turn(b,0,.474,z,[[.013,.026],[.013,0],[.025,0],[.03,.009],[.029,.018],[.021,.024]],iron,brushed,18);
    return (k,stroke)=>{
       arm.rotation.z=.741-1.45*stroke;
       die.position.y=.763-.113*stroke;
       half.scale.y=1-.22*stroke;
       peel.material.color.setHex(pigments[k])
    }
 }
 function citrus(parent,t,z,world){
    const root=group('蜜柚屿 · 压榨吧',parent,0,t,z),b=model(root),f=model(root,false);
    const cupZ=.781,ice=tumbler(root,b,f,0,cupZ),cup=drink(root,0,ice.base,cupZ,true);
    const juice=stream(root,0,.474,cupZ,.0126,fruitDye[0],'蜜柚 · 鲜榨汁流');
    stage(root,world(0,t+.45,z),far=>{
       for(let j=0;j<3;j++){
          turn(far,basketX[j],0,0,[[.26,0],[.355,.27],[.32,.285],[.26,.155],[0,.15]],0xab784b,oak,14);
          turn(far,basketX[j],.174,0,[[.22,0],[.29,.121],[.2,.215],[.073,j===2?.423:.316],[0,j===2?.46:.342]],pigments[j],rind,12)
       }
       turn(far,.489,0,cupZ,[[.239,0],[.114,.127],[.071,.45],[.161,.533],[.158,.642],[0,.644]],0x336968,glaze,12);
       far.pole([.74,.082,cupZ],[.74,.927,cupZ],.041,iron,plain,8);
       far.pole([.74,.91,cupZ],[.489,.91,cupZ],.047,iron,plain,8);
       far.disc(.489,.797,cupZ,.101,.168,gold,brass,10);
       turn(far,0,.017,cupZ,[[.171,0],[.193,.421],[.179,.423],[0,.033]],iceBlue,crystal,12)
    },(main,fine)=>{
       for(let j=0;j<3;j++)basket(main,fine,j);
       tastingBoard(main,fine)
    });
    const stroke=press(root,b,f,cupZ);
    b.end();f.end();
    // Gameplay remains synchronous. Only the press, falling liquid and
    // ice catch up if a player enters several correct answers in a row.
    const order=[];
    let selected=0,elapsed=0,step=0,dwell=0,swirl=0;
    function settle(){
       const h=.091*order.length;
       step=order.length;dwell=1;elapsed=0;
       juice.stop();stroke(order.at(-1)??selected,0);
       cup.update(0,h,0,order);ice.update(swirl,h,0)
    }
    function clear(){
       order.length=0;selected=0;swirl=0;settle()
    }
    function select(k){
       selected=k;
       if(order.length===step)stroke(k,0)
    }
    function add(k){
       order.push(k);dwell=0
    }
    function update(dt){
       if(step===order.length&&dwell>=1)return;
       const cycle=.673;
       if(step<order.length){
          const n=order.length-step;
          elapsed+=dt*(n>1?3.6:order.length===3?2.26:1);
          while(elapsed>=cycle&&step<order.length){elapsed-=cycle;step++}
       }
       let h=.091*step,impact=0;
       if(step<order.length){
          const k=order[step],a=elapsed;
          const flight=(sqrt(.4624+19.62*(.474-ice.base-h))-.68)/9.81;
          const start=.056+flight;
          stroke(k,smooth(0,.204,a)*(1-smooth(.383,.651,a)));
          h+=.091*smooth(start,.538,a);
          impact=smooth(start,start+.036,a)*(1-.67*smooth(.516,cycle,a));
          const top=cup.update(swirl,h,impact,order);
          juice.update(swirl,top,max(0,a-.056),max(0,a-.39),fruitDye[k])
       }else{
          dwell+=dt;
          juice.stop();
          stroke(selected,0);impact=.33*(1-smooth(0,.52,dwell));
          cup.update(swirl,h,impact,order)
       }
       swirl+=dt*(.31+2.69*impact);
       ice.update(swirl,h,impact)
    }
    clear();
    return {select,clear,add,update,settle}
 }
 return {tea,citrus,basketX}
})();
