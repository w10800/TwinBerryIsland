// 25F Blue Reef | meters, X east, Z south. The two public lift banks,
// shops, their seven original programmes and their activity anchors stay put.
function azureGallery104(layout){
 'use strict';
 const {west,east,CX,CZ,SH,sky,base,lit,pulse,shell}=layout;
 const {PI,sin,cos,abs,hypot,max,min,sqrt,exp}=Math,TAU=2*PI,S=[-1,1];
 const {model,group,plain,brushed:metal,oak,ipe,wool,travertine:stone,hash,lerp:L}=R8;
 const pearl=0xf0f1eb,brass=0xc39759,steel=0x527184,slate=0x203b46,deep=0x173a4c,
   green=0x37736c,teal=0x27848b,cedar=0x91634c,ash=0xd6b991,flax=0xe3c991,sand=0xe1d6be,clay=0xc15b41;
 const root=group('双帆 · 天光层',sky,CX,SH,CZ),half=CX-west.x-8.26,pitch=half/20,edge=4.198;
 const W=(x,z,h=0)=>({x:x+CX,y:SH+h,z:z+CZ}),eye=(x,h,z)=>new V(CX+x,SH+h,CZ+z);
 const trimGroups=[],zones=[],actions=[],places=[],levels=[],walks=[],stations=[],restaurants=[],art=[],cache=new Map();
 const metrics={loads:0,releases:0,bytes:0,peak:0,visible:0,levels:0};
 const g=model(root),near=group('双帆 · 步行层',root),s=model(near,false);
 const footprint=(x,z,w,d,lo,h,k='wall',theta=0)=>block(CX+x,CZ+z,w,d,theta/rad,SH+lo,SH+lo+h,k);
 const stays=Skins10.create(CX,SH,CZ,.286),spans=Skins10.create(CX,SH,CZ,.135),slabs=Skins10.create(CX,SH,CZ,.48);
 const pane=R8.phong('高廊 · 低铁夹胶',0xffffff,99,0x84acbd,{vertexColors:true,transparent:true,
    opacity:.142,depthWrite:false,side:T.DoubleSide});
 pane.forceSinglePass=true;
 pane.customProgramCacheKey=()=> 'azure104/laminated';
 pane.onBeforeCompile=sh=>{
    sh.uniforms.azDusk=nightMix;
    sh.fragmentShader='uniform float azDusk;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 azV=normalize(vViewPosition),azRay=inverseTransformDirection(reflect(-azV,normal),viewMatrix);
      float azRim=pow(1.-clamp(abs(dot(azV,normal)),0.,1.),3.35);
      float azHorizon=exp(-12.*abs(azRay.y-.031));
      vec3 azSky=mix(vec3(.33,.62,.78),vec3(.05,.118,.215),azDusk);
      outgoingLight=mix(outgoingLight,azSky*(.64+.32*azRay.y)+azHorizon*vec3(.23,.17,.11),.64);
      diffuseColor.a+=.357*azRim+.036*azHorizon;
      #include <opaque_fragment>`)
 };
 // One vertex palette across Blender pieces. Positions stay in their own
 // frames; quantized UVs, split normals and tangent signs survive instancing.
 const ceramic=R8.phong('帆塔 · 釉瓷、经纬与光学镀膜',0xffffff,68,0x6b6354,{vertexColors:true});
 ceramic.customProgramCacheKey=()=> 'azure104/workshop';
 ceramic.onBeforeCompile=sh=>{
    const v='varying vec2 azST; varying float azFinish; varying vec3 azT,azCut;\n';
    sh.uniforms.azDusk=nightMix;sh.uniforms.azFibre={value:lut};
    sh.vertexShader=v+'attribute float surface104;\n#ifndef USE_TANGENT\nattribute vec4 tangent;\n#endif\n'+sh.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      azFinish=surface104;azST=uv;azCut=position;
      vec3 azD=tangent.xyz*tangent.w;
      #ifdef USE_INSTANCING
        azD=mat3(instanceMatrix)*azD;
      #endif
      azT=normalMatrix*azD;`);
    sh.fragmentShader=v+'uniform float azDusk;uniform sampler2D azFibre;\n'+sh.fragmentShader
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 azSeed=texture2D(azFibre,azST*vec2(.83,1.37)).rgb;
        float azSoft=step(3.5,azFinish);
        float azBump=.012+.17*azSoft;
        normal=normalize(normal+azBump*(azSeed.g-.5)*azT);
        diffuseColor.rgb*=1.+(azSeed.r-.5)*(.076+.21*azSoft);
        specularStrength*=mix(1.04,.202,azSoft);
        if(azFinish>5.5){
           // The UV walks the nonuniform muscle sections of the Blender
           // loin. Render a subdued broken vein, not a white material band.
           vec2 grainUV=vec2(azCut.x+.571*azCut.z,azCut.z+.92*azCut.y);
           vec3 glaze=texture2D(azFibre,grainUV*3.62).rgb;
           vec3 flake=texture2D(azFibre,grainUV*1.73+vec2(.27,.74)).rgb;
           float edge=azST.y*10.+.051*sin(azST.x*45.+azST.y*9.)+.104*(flake.b-.5);
           float split=abs(fract(edge+.5)-.5);
           float radius=.009+.028*glaze.g;
           float vein=(1.-smoothstep(radius,radius+.062,split))*smoothstep(.27,.73,flake.r);
           float skin=smoothstep(7.6,7.9,azFinish);
           float crust=1.-smoothstep(6.,6.5,azFinish);
           float sear=smoothstep(.37,.78,.45*glaze.g+.55*flake.r+.078*cos(129.*grainUV.y));
           diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.555,.297),vein*.57*(1.-skin)*(.98-.62*crust));
           diffuseColor.rgb*=.833+.281*glaze.r+.091*glaze.b;
           diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.314,.066,.017),sear*(.23+.59*crust));
           diffuseColor.rgb+=crust*.084*vec3(1.,.716,.24)*smoothstep(.44,.79,flake.g);
           normal=normalize(normal+azT*(.28*glaze.b-.14)+.077*(flake-.5));
           specularStrength*=2.62+.64*glaze.g;
        }
`)
      .replace('#include <opaque_fragment>',`
        vec3 azE=normalize(vViewPosition),azR=reflect(-azE,normal);
        float azG=pow(1.-clamp(abs(dot(normal,azE)),0.,1.),2.54);
        float azS=exp(-44.*abs(azR.x-.41+.116*azR.y));
        float azClear=1.-step(.4,abs(azFinish-3.));
        float azBrass=1.-step(.4,abs(azFinish-1.));
        outgoingLight+=(1.-.74*azDusk)*((.077+.314*azBrass+.44*azClear)*vec3(.705,.878,1.)*azG
            +(.016+.316*azClear+.207*azBrass)*azS);
        outgoingLight+=azDusk*diffuseColor.rgb*vec3(.322,.181,.071);
        #include <opaque_fragment>`)
 };
 function decode(key){
    const {count,tris,min:lo,max:hi,bytes}=AzureAssets104.items[key];
    const raw=atob(bytes),buffer=new Uint8Array(raw.length);
    for(let j=0;j<raw.length;j++)buffer[j]=raw.charCodeAt(j);
    const dv=new DataView(buffer.buffer),geo=new T.BufferGeometry(),p=new Float32Array(3*count),
       n=new Int8Array(3*count),t=new Int8Array(4*count),uv=new Uint8Array(2*count),
       c=new Float32Array(3*count),slots=new Uint8Array(count);
    const palette=AzureAssets104.palette.map(([hex,role])=>[new T.Color(hex),role]);
    for(let i=0;i<count;i++){
       const j=i*16,[rgb,role]=palette[buffer[j+15]];
       for(let d=0;d<3;d++){
          p[3*i+d]=L(lo[d],hi[d],dv.getUint16(j+d*2,true)/65535);
          n[3*i+d]=dv.getInt8(j+6+d);t[4*i+d]=dv.getInt8(j+9+d)
       }
       t[4*i+3]=127*dv.getInt8(j+12);
       uv[2*i]=buffer[j+13];uv[2*i+1]=buffer[j+14];slots[i]=role;rgb.toArray(c,3*i)
    }
    const ix=new Uint16Array(tris*3);
    for(let j=0;j<ix.length;j++)ix[j]=dv.getUint16(count*16+j*2,true);
    geo.setIndex(new T.BufferAttribute(ix,1));
    for(const [id,a,m,normal] of [['position',p,3],['normal',n,3,true],['color',c,3],
      ['uv',uv,2,true],['tangent',t,4,true],['surface104',slots,1]])geo.setAttribute(id,new T.BufferAttribute(a,m,!!normal));
    geo.computeBoundingSphere();partial9.compress?.(geo,ceramic);geo.name='帆塔 · '+key;
    return geo
 }
 // Film strips, food and chairs are released as a group. Do not create a
 // building recipe per floor or add a global update handler per table.
 function meshBytes(geo){
    let n=geo.index?.array.byteLength||0;for(const a of Object.values(geo.attributes))n+=a.array.byteLength;
    return n
 }
 function placeAssets(parent,key,points){
    let ref=cache.get(key);if(!ref)cache.set(key,ref={g:decode(key),refs:0});
    ref.refs++;
    const obj=new T.InstancedMesh(ref.g,ceramic,points.length),mx=new T.Matrix4();
    obj.userData.azureWork=key;obj.name='工坊 · '+key;obj.receiveShadow=true;obj.castShadow=key==='chair'||key==='tide';
    points.forEach(([x,h,z,yaw=0,r=1],i)=>{
       mx.makeRotationY(yaw).scale(new V(r,r,r)).setPosition(x,h,z);obj.setMatrixAt(i,mx)
    });
    obj.computeBoundingSphere();parent.add(obj);return obj
 }
 function zone(parent,name,p,r,build,floor=false){
    const o=group(name,parent);o.visible=false;
    const a={o,p,r,build,floor,loaded:false,bytes:0};zones.push(a);return a
 }
 function load(a){
    a.build(a.o);a.loaded=true;metrics.loads++;
    a.o.traverse(o=>{
       if(o.geometry)a.bytes+=meshBytes(o.geometry)+(o.instanceMatrix?.array.byteLength||0)
    });
    metrics.bytes+=a.bytes;metrics.peak=max(metrics.peak,metrics.bytes)
 }
 function release(a){
    a.o.traverse(o=>{
       const k=o.userData.azureWork;
       if(k){
          const ref=cache.get(k);if(!--ref.refs){ref.g.dispose();cache.delete(k)}
          o.dispose()
       }else if(o.geometry)o.geometry.dispose();
       if(o.userData.azurePrint){o.material.map.dispose();o.material.dispose()}
    });
    a.o.clear();metrics.bytes-=a.bytes;metrics.releases++;a.loaded=false;a.bytes=0
 }
 function update(camera,q=2){
    const v=camera.position;
    const low=q===0,r=(v.x-CX)**2+(v.z-CZ)**2+(v.y-SH)**2;
    root.visible=r<(low?221:361)**2;
    far.visible=!root.visible&&r<2120**2;
    near.visible=r<(low?117:167)**2;
    for(const {o,p} of trimGroups)o.visible=(v.x-p.x)**2+(v.z-p.z)**2+(v.y-p.y)**2<(low?21:32)**2;
    metrics.visible=metrics.levels=0;
    const shut=Trips.active?.kind==='lift10'&&Trips.active.phase==='cruise';
    for(const a of zones){
       const p=a.p,limit=a.r*(low?.755:1);
       const d=(p.x-v.x)**2+(p.y-v.y)**2+(p.z-v.z)**2;
       const peer=state.joined&&state.peer;
       const guest=a.floor&&peer&&d<51*51&&abs(peer.y+1.596-p.y)<1.806&&hypot(peer.x-p.x,peer.z-p.z)<13;
       const show=!!guest||d<limit*limit&&(!a.floor||!shut&&abs(v.y-p.y)<1.826);
       if(show&&!a.loaded)load(a);
       a.o.visible=show;if(a.proxy)a.proxy.visible=!show;
       if(show){metrics.visible++;if(a.floor)metrics.levels++}
       if(a.loaded&&!show&&(a.floor||d>(limit+8)**2))release(a)
    }
 }
 const plank=(b,p,t,w,h,c,M=metal)=>{
    const dx=t[0]-p[0],dy=t[1]-p[1],dz=t[2]-p[2];
    b.panel((p[0]+t[0])/2,(p[1]+t[1])/2,(p[2]+t[2])/2,hypot(dx,dy,dz),h,w,c,M,0,[0,-Math.atan2(dz,dx),Math.atan2(dy,hypot(dx,dz))])
 };
 function guard(b,a,c,h=1.286){
    const p=[a[0],0,a[1]],q=[c[0],0,c[1]],up=(p,y)=>[p[0],y,p[2]];
    const d=hypot(a[0]-c[0],a[1]-c[1]);
    footprint((a[0]+c[0])/2,(a[1]+c[1])/2,.126,d+.047,-.016,h+.072,'rail',Math.atan2(c[0]-a[0],c[1]-a[1]));
    plank(b,up(p,.079),up(q,.079),.146,.158,steel);
    plank(b,up(p,.686),up(q,.686),.037,1.112,0xb7dfdf,pane);
    plank(b,up(p,h-.076),up(q,h-.076),.084,.111,slate);
    plank(b,up(p,h),up(q,h),.113,.057,ash,oak);
    const n=Math.ceil(d/2.15);
    for(let i=0;i<n;i++){
       const x=L(p[0],q[0],i/n),z=L(p[2],q[2],i/n);
       b.disc(x,h/2,z,.043,h,steel,metal,8);
       s.disc(x,.183,z,.056,.146,brass,metal,12)
    }
 }
 function use(x,z,r,label,fn,side=0){
    const a=R8.action(CX+x,SH,CZ+z,r,label,fn,()=>abs(P.y-SH)<.51&&(!side||side*(P.z-CZ)>4.33),.844);
    a.reach10=Interaction10.access;actions.push(a);return a
 }
 // All bridges share the original axis. North and south apertures are
 // cut in the railing as well as in the pedestrian collision geometry.
 function bridge(){
    const loc=(i,z=0,y=0)=>[i*pitch,y,z];
    const low=i=>-.737-11.718*cos(PI*i/40);
    g.panel(0,-.416,0,half*2,.696,8.792,0xb8c8cc,shell);
    g.panel(0,-.037,0,half*2,.064,8.772,0xe1ded0,stone);
    footprint(0,0,half*2,8.792,-.764,.764,'slab');
    for(let k=-60;k<60;k++){
       g.panel((k+.5)*half/60,-.002,0,half/60-.011,.004,3.674,k%3?0xb99b78:0xaf8f6a,ipe)
    }
    for(const d of S){
       g.panel(0,-.315,4.384*d,half*2,.624,.218,slate,metal);
       g.panel(0,-.162,4.507*d,half*2,.055,.048,teal,pulse);
       g.panel(0,-.001,1.89*d,half*2,.007,.062,brass,metal);
       for(let i=-20;i<20;i++){
          const a=loc(i,d*edge,low(i)),b=loc(i+1,d*edge,low(i+1)),p=loc(i,d*edge,-.47),q=loc(i+1,d*edge,-.47);
          plank(g,a,b,.493,.683,pearl,shell);
          plank(g,a,p,.304,.236,steel);
          plank(g,i%2?a:b,i%2?q:p,.219,.187,0x8aa5ae);
          footprint((i+.5)*pitch,d*edge,pitch+.184,.527,min(a[1],b[1])-.337,-min(a[1],b[1])-.116,'truss');
          if(abs(i+.5)>2&&abs(i+.5-9*d)>1)guard(g,[i*pitch,d*edge],[(i+1)*pitch,d*edge]);
          if(d===1){
             plank(g,a,loc(i,-edge,low(i)),.322,.286,steel);
             const face=(i,t,z)=>[i*pitch+t,low(i)+.143,z];
             stays(face(i,-.161,-edge),face(i,.161,-edge),face(i,.161,edge),face(i,-.161,edge));
             if(abs(i)<19&&!(i%2))stays(face(i,-.104,edge),face(i,.104,edge),face(i+1,.104,-edge),face(i+1,-.104,-edge));
             if(abs(i)<19&&!(i%2))plank(g,a,loc(i+1,-edge,low(i+1)),.188,.162,steel)
          }
       }
    }
    // Ribs rise from edge shoes. A narrow open section over the central
    // lookouts allows sky views without sending a pier through the route.
    const P=(i,k)=>{
       const a=k*PI/10;
       return [pitch*i,3.317+(1.483+.394*cos(i*.72))*cos(a),edge*sin(a)]
    };
    for(let i=-19;i<=19;i++){
       if(abs(i)<2)continue;
       for(const d of S){
          const p=loc(i,d*edge),q=P(i,d*5);
          if(i!==d*9){
             g.pole(p,q,.091,pearl,shell,10);
             footprint(p[0],p[2],.206,.206,0,q[1],'post');
             s.disc(p[0],.19,p[2],.126,.38,slate,metal,12);
             s.disc(p[0],.411,p[2],.116,.054,brass,metal,12)
          }
       }
       for(let k=-5;k<5;k++){
          const p=P(i,k),q=P(i,k+1);
          plank(g,p,q,.177,.153,pearl,shell);
          if(i%3===0)plank(s,[p[0],p[1]-.084,p[2]],[q[0],q[1]-.084,q[2]],.079,.023,pearl,lit);
          if(i===-2||i===19)continue;
          const r=P(i+1,k+1),u=P(i+1,k);
          g.face(p,q,r,u,abs(k+.5)<2?0xacdce2:pearl,abs(k+.5)<2?pane:shell);
          spans(p,q,r,u);
          if(k!==-5)plank(g,p,u,.064,.061,steel)
       }
    }
    for(const d of S)for(const j of S){
       const x=d*19*pitch;
       g.panel((x+d*half)/2,3.19,j*edge,pitch,.294,.218,steel,metal);
       g.pole([d*(half-.197),0,j*edge],[d*(half-.197),3.32,j*edge],.109,steel,metal,12);
       footprint(d*(half-.197),j*edge,.235,.235,0,3.32,'post')
    }
    for(const k of S){
       const x=k*(half-.364);
       g.panel(x,2.826,0,.224,.674,8.49,deep,metal);
       footprint(x,0,.224,8.49,2.489,.674,'lintel');
       R8.plaque(near,x-.124*k,2.826,0,k<0?'西帆塔  25 F':'东帆塔  25 F',k<0?'WEST  /  GALLERY':'EAST  /  LOUNGE',2.46,-k*PI*.5,{bg:'#163949'})
    }
 }
 // The two open projections have a trapezoidal floor, not a rectangle
 // with invisible corners. Their fan ribs return to the lower chord.
 function belvedere(d){
    const w=pitch*2,a=5.65,z=9.728;
    const p=(i,h=0)=>[i*w,h,d*edge],q=(i,h=0)=>[i*a,h,d*z];
    slabs(p(-1),p(1),q(1),q(-1));
    g.face(p(d),p(-d),q(-d),q(d),0xcdbda0,oak);
    g.face(p(-d,-.488),p(d,-.488),q(d,-.488),q(-d,-.488),pearl,shell);
    const poly=[p(-1),q(-1),q(1),p(1)];
    for(let j=1;j<4;j++){
       const v=poly[j-1],u=poly[j];
       guard(g,[v[0],v[2]],[u[0],u[2]]);
       plank(g,[v[0],-.241,v[2]],[u[0],-.241,u[2]],.138,.478,pearl,shell);
       plank(g,[v[0],-.397,v[2]],[u[0],-.397,u[2]],.144,.041,teal,pulse)
    }
    for(let i=-2;i<=2;i++){
       const k=i*.5,A=p(k,-.558),B=q(k,-.558),C=p(k,-.737-11.718*cos(PI*i/40));
       plank(g,A,B,.341,.469,slate);
       const knee=[L(A[0],B[0],.79),-.582,L(A[2],B[2],.79)];
       plank(g,C,knee,.258,.329,pearl,shell);
       for(let j=0;j<8;j++){
          const y=L(C[1],knee[1],j/8);
          footprint(L(C[0],knee[0],(j+.5)/8),L(C[2],knee[2],(j+.5)/8),.71,.723,y-.222,(knee[1]-C[1])/8+.418,'truss')
       }
       for(let j=0;j<6;j++){
          const v=L(-1,1,j/6);
          if(!i)plank(s,p(v,.004),q(v,.004),.026,.008,brass)
       }
    }
    instrument(d);
    // A sheltered small group can use the opposite end of each bay.
    const x=-d*3.427,v=d*8.369;
    g.panel(x,.218,v,3.018,.417,.763,0x8f6947,oak,.064);
    s.panel(x,.47,v,3.041,.12,.767,d<0?0x86baba:0xdfb994,wool,.059);
    footprint(x,v,3.04,.776,0,.536,'seat');
    use(x,v-d*.938,1.185,d<0?'北台 · 看港':'南台 · 看海',()=>rest(x+(state.seat?.427:-.427),v,d,d<0?'港湾':'外海'),d)
 }
 function rest(x,z,d,title,table=0){
    const angle=d<0?0:PI;
    let photo=false,plate=false;
    const q={kind:'azureSeat',title:'休息',pad:true,buttons:[
       ['KeyC','换视角',()=>{plate=false;photo=!photo;optics.reset()}],
       ['KeyF','留影',()=>Trips.snapshot(title)],['KeyE','起身',()=>Trips.leave(true),'main']]};
    if(table)q.buttons.splice(1,0,['KeyQ','看餐盘',()=>{photo=false;plate=!plate;optics.reset()}]);
    const back=table&&state.seat===1;
    q.tick=(dt,j)=>{
       q.pan=clamp(q.pan+j.h*dt*1.33,-PI,PI);q.tilt=clamp(q.tilt+j.v*dt,-.86,.72);
       const a=q.origin,t=R8.smooth(0,back?1.638:.528,q.t);
       // The second diner comes in from the side aisle, clear of the
       // pedestal and the occupied facing seat.
       const side=back?1.215*R8.smooth(0,.158,t)*(1-R8.smooth(.852,1,t)):0;
       const walk=back?R8.smooth(.142,.868,t):t;
       P.x=L(a.x,CX+x,t)+side;P.z=L(a.z,CZ+z,walk);P.y=L(a.y,SH+.032,t);
       P.yaw=a.yaw+shortAngle(angle-a.yaw)*t+q.pan;P.pitch=L(a.pitch,-.198,t)+q.tilt;
       Trips.status(title,'拖动环顾 · C 换视角 · F 留影')
    };
    q.lens=()=>{
       if(plate)return Trips.gaze(eye(x,1.131,z+.321*d),eye(x,.791,z+.661*d),51);
       if(photo)return Trips.gaze(eye(x+(table?-1.418*table:1.58*d),1.612,z+1.694*d),eye(x,1.028,z),57);
       Trips.camera(P.x,P.y+L(1.625,1.278,R8.smooth(back?1.293:.124,back?1.638:.528,q.t)),P.z,P.yaw,P.pitch,65)
    };
    q.cast=t=>{
       const actor=partnerModels[state.seat];actor.root.visible=photo;
       if(photo){
          actor.root.position.set(P.x,P.y,P.z);actor.root.rotation.y=PI-angle;
          actor.pose(t,0,false,'休息')
       }
    };
    q.free=()=>{partnerModels[state.seat].root.visible=false};
    return Trips.begin(q)
 }
 function instrument(d){
    const x=d*2.624,z=d*7.806,y=1.537,name=d>0?'外海望台':'海港望台';
    const p=W(x,z-d*1.067),yaw=d<0?0:PI;
    const swivel=group(name+' · 方位轴',root,x,0,z),pivot=group('俯仰轴',swivel,0,y,0),fork=model(swivel);
    Finish10.spin(g,x,0,z,[[.283,0],[.281,.043],[.236,.074],[.126,.095],[.107,.182],[.064,1.028],
       [.069,1.116],[.116,1.181],[.118,1.206],[0,1.206]],slate,metal,24);
    for(const h of [.072,.168,1.118,1.189])s.disc(x,h,z,h<.1?.242:h<.18?.113:h<1.13?.082:.123,.02,brass,metal,20);
    for(let j=0;j<8;j++)s.disc(x+.242*cos(j*PI/4),.066,z+.242*sin(j*PI/4),.016,.035,brass,metal,6);
    fork.disc(0,1.235,0,.129,.062,steel,metal,22);
    fork.pipe([[-.162,y,0],[-.162,1.332,0],[-.113,1.273,0],[.113,1.273,0],[.162,1.332,0],[.162,y,0]],.028,slate,metal,10,25);
    for(const k of S)fork.pole([.15*k,y,0],[.179*k,y,0],.049,brass,metal,16);
    fork.end();
    const housing=group('望镜远形',pivot),lo=model(housing,false);
    for(const k of S)lo.pole([.073*k,0,-.168],[.073*k,0,.18],.061,slate,metal,10);
    lo.end();
    const mount=zone(pivot,'双目海景镜',W(x,z,y),18,o=>placeAssets(o,'scope',[[0,0,0]]));mount.proxy=housing;
    footprint(x,z,.517,.517,0,1.69,'scope');
    const pose=(pan,tilt)=>{swivel.rotation.y=PI-yaw-pan;pivot.rotation.x=-tilt};
    pose(0,-.168);
    const zoom=[56,22,8];
    function enter(){
       let k=1;
       const s={kind:'azureScope104',title:name,buttons:[
          ['KeyQ','换倍率',()=>{k=(k+1)%3;optics.reset()}],
          ['KeyR','回正',()=>{s.pan=0;s.tilt=0;k=1}],
          ['KeyF','留影',()=>Trips.snapshot(name)],['KeyE','离开',()=>Trips.leave(true),'main']]};
       const angles=()=>[clamp(s.pan,-1.047,1.047),clamp(s.tilt-.391,-.59,.414)];
       s.tick=(dt,j)=>{
          const speed=zoom[k]/43;
          s.pan=clamp(s.pan+dt*j.h*speed,-1.047,1.047);s.tilt=clamp(s.tilt+dt*j.v*speed,-.589,.805);
          pose(...angles());
          Trips.status(name+' · '+zoom[k]+'°','拖动观察 · Q 切换视场 · R 回正 · F 留影')
       };
       s.lens=()=>{
          const [u,v]=angles(),a=yaw+u;
          Trips.camera(CX+x+.246*sin(a)*cos(v),SH+y+.246*sin(v),CZ+z-.246*cos(a)*cos(v),a,v,zoom[k])
       };
       s.free=()=>pose(0,-.168);return Trips.begin(s)
    }
    const action=use(x,z-d*1.067,1.056,name+' · 使用望远镜',enter,d);
    const id=d>0?'azureSouthOptic104':'azureNorthOptic104';
    stations.push({id,d,p,x,z,action,enter});
    places.push({id,name,region:'蓝礁湾',category:'观景',...p,yaw,pitch:-.077,description:'25F 高廊中段，走到双筒镜的目镜一侧按 E。',levels:[25]})
 }
 // A catenary of linen held between a continuous header and a weighted
 // hem. Keep one collider per physical bay, leaving both aisles open.
 function pleat(b,x,z,depth,h,dye,phase){
    const P=(j,k)=>{
       const u=j/40,a=u*16*PI+phase;
       return [x+(.066+.038*(1-k))*sin(a)+.054*sin(PI*k),.094+k*(h-.134)+.021*(1-k)*cos(a),z+(u-.5)*depth]
    };
    for(let j=0;j<40;j++)for(let i=0;i<3;i++){
       const k=i/3,w=(i+1)/3;
       b.face(P(j,k),P(j+1,k),P(j+1,w),P(j,w),dye,wool)
    }
    b.panel(x,h,z,.132,.108,depth+.13,brass,metal);
    for(let a of S)b.disc(x,h/2,z+a*(depth+.092)/2,.036,h,brass,metal,9)
 }
 function chandelier(b,x,z,h,mode){
    const y=2.313,d=h-y;
    b.disc(x,h-.056,z,.12,.139,brass,metal,16);
    b.disc(x,y+d/2,z,.012,d,slate,metal,6);
    Finish10.spin(b,x,y,z,[[.183,.016],[.214,.039],[.213,.098],[.172,.188],[.094,.253],[.053,.274],[0,.281]],pearl,lit,18);
    for(let i=0;i<14;i++){
       const a=i*TAU/14,pt=(r,h)=>[x+r*sin(a),y+h,z+r*cos(a)];
       b.pipe([pt(.232,0),pt(.249,.084),pt(.187,.213),pt(.05,.314)],.009,mode?cedar:brass,mode?oak:metal,5,8)
    }
    for(const [r,h]of [[.231,.003],[.052,.307]])b.hoop(x,y+h,z,r,.012,brass,metal,'y',22)
 }
 // Two lateral dining rooms, four sea-view tables in each. Local +v
 // looks out over the glass. All positions use the same table datum.
 // Bent timber surrounds at the north booths. Keep the pair-access
 // path on the opposite side of each table from the cane surround.
 function booth(b,f,u,v){
    const P=(j,y,r=1.202)=>{
       const a=(j/18-.5)*1.967;return [u+r*cos(a),y,v+1.36*sin(a)]
    };
    for(let i=0;i<18;i++){
       const h=k=>1.238+.499*sin(k*PI/18);
       const p=P(i,h(i)),q=P(i+1,h(i+1)),a=P(i,0),c=P(i+1,0);
       plank(b,P(i,.081),P(i+1,.081),.138,.161,cedar,oak);
       plank(f,p,q,.086,.073,ash,oak);
       b.face(P(i,.132),P(i+1,.132),q,p,0x92b8a9,pane);
       b.pole(a,p,.018,ash,oak,7);
       if(i===17)b.pole(c,q,.018,ash,oak,7);
       for(let k of [.26,.71,.79]){
          const l=P(i,k),r=P(i+1,k);
          f.pole(l,r,.008,brass,metal,5)
       }
    }
 }
 function kitchen(b,f,u,z){
    // An open rack over the pass, with copper ladles, hanging pans and
    // boxed herb pots. Clear the line from the pass to the window.
    for(const k of S)b.panel(u+2.248*k,1.699,z-.414,.059,1.366,.06,brass,metal);
    b.panel(u,2.132,z-.379,4.633,.072,.388,cedar,oak);
    b.pole([u-2.099,1.93,z-.433],[u+2.099,1.93,z-.433],.021,brass,metal,10);
    for(let j=0;j<5;j++){
       const x=u-1.719+j*.865,v=z-.396,r=.162+.033*(j%3);
       f.hoop(x,1.941,v-.037,.044,.009,brass,metal,'x',15);
       f.pole([x,1.908,v],[x,1.622,v],.019,slate,metal,9);
       f.pole([x,1.574,v-.013],[x,1.574,v+.044],r,0xb66c47,metal,28);
       f.pole([x,1.574,v+.044],[x,1.574,v+.046],r*.936,0x583931,metal,28);
       f.hoop(x,1.574,v+.059,r-.006,.012,brass,metal,'z',22)
    }
 }
 function teaShelf(b,f,u,z){
    const body=0x305458;
    for(let j=-2;j<=2;j++){
       const x=u+j*.676,y=1.002;
       Finish10.spin(f,x,y,z,[[.124,0],[.139,.019],[.139,.225],[.112,.251],[.12,.279],[0,.279]],j%2?body:clay,plain,24);
       f.disc(x,1.224,z,.145,.012,brass,metal,20);
       f.disc(x,1.291,z,.127,.021,ash,oak,22);
       f.disc(x,1.318,z,.027,.042,brass,metal,15)
    }
    b.panel(u,1.671,z-.041,4.972,.064,.352,cedar,oak);
    for(const k of S)b.panel(u+1.835*k,1.319,z-.108,.054,.637,.069,brass,metal);
    for(let i=0;i<9;i++){
       const x=u-2.024+i*.506;
       Finish10.spin(f,x,1.703,z-.041,[[.05,0],[.05,.013],[.099,.078],[.105,.107],[.095,.109],[.055,.034],[0,.026]],i%2?pearl:teal,plain,16);
       f.hoop(x,1.809,z-.041,.101,.004,brass,metal,'y',14)
    }
    for(const k of S){
       const x=u+k*1.835;
       f.pipe([[x,1.441,z-.108],[x,1.643,z+.064],[x,1.656,z-.123]],.017,brass,metal,8,10)
    }
 }
 // The glazed prospect remains open from sill to lintel. Occupy only
 // the service end bays; their mouldings project inward from the jamb.
 function endBay(parent,side,tea,w){
    const bay=group(tea?'茶寮 · 月洞与茶器':'晚帆 · 船模与海图',parent,side*(w-.132),0,2.858,-side*PI*.5);
    const b=model(bay,false),dark=tea?0x67452f:0x172f42,spruce=0x174851;
    b.panel(0,.093,0,4.296,.186,.224,dark,oak);
    if(tea)b.panel(0,1.659,.012,2.488,3.268,.136,0xe9d3a4,wool);
    else{
       // Open upper quarters preserve the sight line through the end
       // window. The display hull is secured to a shallow blue transom.
       b.panel(0,1.111,.012,4.232,.854,.136,0x255168,metal);
       b.panel(0,2.356,.01,4.232,1.661,.027,0x427e8b,pane);
       for(const k of S)b.pole([2.081*k,1.53,.066],[2.081*k,3.246,.066],.029,brass,metal,9)
    }
    for(const k of S){
       b.panel(2.124*k,1.63,.009,.091,3.26,.238,dark,oak);
       b.panel(0,1.729+1.492*k,.104,4.177,.082,.112,brass,metal)
    }
    b.panel(0,.416,.227,4.296,.691,.529,dark,oak);
    b.panel(0,.788,.227,4.329,.082,.602,tea?ash:pearl,tea?oak:stone,.016);
    for(let j=-8;j<=8;j++){
       b.panel(j*.245,.438,.505,.233,.529,.04,tea?0xb4874e:slate,oak);
       if(j%2===0)b.disc(j*.245,.601,.543,.021,.034,brass,metal,7)
    }
    if(tea){
       // A moon opening with turned display porcelain, pin-jointed
       // shelving, and a counterweight of open timber lattice.
       b.pole([0,1.969,.09],[0,1.969,.127],1.104,spruce,plain,64);
       b.hoop(0,1.969,.224,1.093,.059,cedar,oak,'z',60);
       b.hoop(0,1.969,.25,1.044,.012,brass,metal,'z',56);
       for(let j=0;j<3;j++){
          const y=[1.276,1.877,2.463][j],a=sqrt(1.091**2-(y-1.969)**2);
          b.panel(0,y,.241,2*a,.057,.302,0x915834,oak);
          b.panel(0,y-.036,.367,2*a-.15,.016,.027,pearl,lit);
          for(let i=-1;i<=1;i++){
             const x=i*[.506,.619,.459][j],base=y+.029,h=(i+j+3)%3;
             if(h===0)Finish10.spin(b,x,base,.246,[[.043,0],[.053,.023],[.103,.125],[.114,.181],[.091,.227],[.032,.264],[.029,.374],[.041,.386],[.023,.386],[.021,.286],[0,.265]],pearl,plain,24);
             if(h===1)Finish10.spin(b,x,base,.243,[[.087,0],[.109,.017],[.133,.102],[.114,.217],[.068,.254],[.076,.281],[.063,.281],[.06,.25],[0,.229]],clay,plain,24);
             if(h===2)for(let i=0;i<3;i++)Finish10.spin(b,x,base+.078*i,.24,[[.055,0],[.057,.03],[.119,.095],[.129,.137],[.118,.138],[.086,.085],[.063,.066],[0,.066]],i===1?teal:0xcece9e,plain,17)
          }
       }
       for(let k of S)for(let j=0;j<8;j++){
          const u=k*(1.236+j*.109);
          b.panel(u,1.999,.172,.049,2.353,.109,cedar,oak,0,[0,.421*k,0]);
          if(!(j%2))b.panel(u,1.989,.244,.023,1.123+.24*cos(j),.019,brass,metal)
       }
    }else{
       // A plank-on-frame half hull built against the end bulkhead.
       // Bow, transom, reefed jib and stays are actual curved surfaces.
       const keel=(t,v)=>[-1.827+3.612*t,1.004+.284*v+.317*t**4+.083*(1-t)**7,
          .131+.31*(1-.94*t**3)*sqrt(v)*(.72+.28*sin(t*PI))];
       for(let j=0;j<24;j++){
          const p=j/24,q=(j+1)/24;
          for(let v=0;v<6;v++)b.face(keel(p,v/6),keel(q,v/6),keel(q,(v+1)/6),keel(p,(v+1)/6),v===4?clay:v===5?brass:pearl,v===5?metal:plain);
          const a=keel(p,1),r=keel(q,1);
          b.face(a,r,[r[0],r[1],.084],[a[0],a[1],.084],ash,oak);
          b.pole(a,r,.012,brass,metal,7)
       }
       for(const t of [0,1])b.face(keel(t,0),keel(t,1),[keel(t,1)[0],keel(t,1)[1],.094],[keel(t,0)[0],keel(t,0)[1],.094],pearl,plain);
       for(const t of [.217,.619]){
          const x=keel(t,0)[0];b.disc(x,.969,.174,.039,.282,brass,metal,12)
       }
       b.pole([-.174,1.23,.212],[-.174,3.066,.212],.029,ash,oak,10);
       b.pole([-.174,3.062,.212],[-.174,3.207,.113],.019,brass,metal,8);
       b.pole([1.43,2.456,.027],[1.43,2.456,.118],.043,brass,metal,12);
       for(let d of S){
          const cloth=(t,v)=>[-.174+d*(.065+1.433*t*(1-.923*v)),1.368+1.622*v+.164*t*(1-v),
             .226+.152*sin(t*PI)*sin(.21+v*2.6)];
          for(let i=0;i<9;i++)for(let j=0;j<7;j++){
             const a=i/9,c=(i+1)/9,p=j/7,q=(j+1)/7;
             b.face(cloth(a,p),cloth(c,p),cloth(c,q),cloth(a,q),j===2?(d>0?clay:0x638da1):pearl,wool);
             if(!j)b.pole(cloth(a,0),cloth(c,0),.018,cedar,oak,6)
          }
          b.pole([-.174,3.066,.212],keel(d<0?.018:.989,1),.009,flax,wool,6)
       }
       for(let n=0;n<7;n++){
          const a=1.364+n*.141;
          b.hoop(1.43,2.456,.103,.339+n*.017,.006,0xa7bcb3,metal,'z',32);
          b.pole([1.43,2.456,.109],[1.43+.371*cos(a*7),2.456+.37*sin(a*7),.109],.007,brass,metal,5)
       }
    }
    b.end()
 }
 function northWindow(b,w,D){
    // Pleated cotton shades, tied up over the view. The scallop never
    // drops below 2.38 m even between the suspension points.
    for(let i=-3;i<3;i++){
       const x=i*pitch;
       const P=(j,k)=>{
          const t=j/24,f=k/7;
          return [x+pitch*t,2.978-f*(.237+.332*sin(PI*t))+.032*sin(5*PI*f),
             D-.219-.068*sin(f*PI*5)-.019*sin(t*12*PI)*f]
       };
       for(let j=0;j<24;j++)for(let k=0;k<7;k++){
          b.face(P(j,k),P(j+1,k),P(j+1,k+1),P(j,k+1),k===6?0xb99557:0xead6aa,k===6?oak:wool);
          if(k===6)b.pole(P(j,7),P(j+1,7),.009,0x845239,oak,6)
       }
       for(let j=0;j<2;j++){
          const v=x+pitch*(.17+.66*j);
          b.pole([v,3.021,D-.167],P(j?20:4,7),.009,brass,metal,6)
       }
       b.panel(x+pitch*.5,2.996,D-.213,pitch,.099,.129,cedar,oak)
    }
 }
 function seaWall(b,w,D){
    // Overlapping hammered fins grow out of the spandrel, tracing
    // a single crest line across the whole salon.
    for(let j=0;j<114;j++){
       const u=(2*j/114-1)*w+.104,y=3.265+.227*sin(u*1.21)+.086*cos(u*2.51);
       const a=[u,3.048,D-.136],m=[u+.109,y,D-.334],p=[u+.177,y+.244,D-.14],e=[u+.018,y,D-.133];
       b.face(a,m,p,e,j%4===1?0xb57743:0x92b2ba,metal);
       b.face(a,e,p,[u-.061,y,D-.273],0x496b79,metal);
       b.pole([u,3.047,D-.154],[u+.18,3.047,D-.154],.013,pearl,lit,6)
    }
 }
 function reedScreen(parent,b,x,z,seed){
    const map=R8.signTexture(656,472,(c,w,h)=>{
       c.fillStyle='#f2e4bf';c.fillRect(0,0,w,h);
       const r=j=>hash(j+18,seed+421);
       function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
       dot(200+r(54)*260,142,72,'#dc8758');
       // Hand-cut skyline layers and a fine field of rice-paper fibres.
       for(let k=0;k<4;k++){
          c.fillStyle=['#d9d2a8','#b9be9d','#779483','#315c56'][k];c.beginPath();c.moveTo(0,h);
          for(let j=0;j<=112;j++)c.lineTo(j*w/112,224+k*46+39*sin(j*.065+2.71*k+seed)+18*cos(1.284*k+j*.174)+r(j*k)*6);
          c.lineTo(w,h);c.closePath();c.fill()
       }
       for(let j=0;j<29;j++){
          const y=298+r(j*18)*157,u=w*r(752+j);
          c.fillStyle='#ede3b7';c.fillRect(u,y,16+r(j+14)*78,1.7)
       }
       for(let k=0;k<4;k++){
          const X=42+r(113+k)*214;const x=t=>X+t*(k-1.5)*94+17*sin(2.94*t),y=t=>h-(413-18*k)*t;
          for(let j=0;j<7;j++){
             const a=j/7,p=(j+1)/7;c.strokeStyle='#254b3b';c.lineWidth=8-j*.87;c.beginPath();
             c.moveTo(x(a),y(a));c.lineTo(x(p),y(p));c.stroke();dot(x(p),y(p),4.6-j*.4,'#28483b');
             for(const s of S)for(let q=0;q<3;q++){
                if(j<3||r(j*k*37+q+seed)<.33)continue;
                c.save();c.translate(x(p),y(p));c.rotate(-1.47+q*.654);c.scale(s,1);
                c.fillStyle=q===0?'#436656':'#193e37';
                c.beginPath();c.moveTo(0,0);c.bezierCurveTo(18,-11,46,-24,89,13);
                c.bezierCurveTo(43,-2,23,9,0,0);c.fill();c.restore()
             }
          }
       }
       for(let i=0;i<2900;i++){
          c.fillStyle=i%2?'rgba(255,239,212,.18)':'rgba(89,73,39,.1)';
          c.fillRect(r(724+i)*w,r(4580+i)*h,1+.946*r(i),3)
       }
    },'汐影茶寮 · 山海竹影');
    const pos=[],uv=[],idx=[];
    const P=(j,y)=>[x+(j%2?.111:-.111),y,z-1.284+j*.642];
    for(let j=0;j<=4;j++){
       const a=P(j,0),b0=P(j,2.257);
       b.pole(a,b0,.033,cedar,oak,8);
       b.disc(a[0],.073,a[2],.064,.146,brass,metal,10);
       if(j===4)continue;
       const m=pos.length/3;
       pos.push(...P(j,.177),...P(j+1,.177),...P(j+1,2.166),...P(j,2.166));
       uv.push(j/4,0,(j+1)/4,0,(j+1)/4,1,j/4,1);idx.push(m,m+1,m+2,m,m+2,m+3);
       for(const y of [.169,2.187])plank(b,P(j,y),P(j+1,y),.064,.102,cedar,oak)
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
    const mat=R8.phong('汐影 · 竹影纱屏',0xffffff,11,0x131313,{map});
    R8.signCache.bind(mat);R8.draw(parent,geo,mat,'朱日 · 四折屏',true)
 }
 function reefLattice(b,f,x,z,seed){
    // Three twisted fins carry a drooping rope light over a planted sill.
    const p=t=>[x,1.918+.319*cos(PI*t*2),z-1.26+t*2.52];
    b.panel(x,.183,z,.421,.366,2.657,slate,metal,.052);
    f.panel(x,.346,z,.433,.025,2.629,brass,metal);
    f.panel(x,.373,z,.345,.02,2.52,0x463322,plain);
    for(const u of [0,.5,1]){
       const q=p(u);
       b.pole([x,.367,q[2]],q,.028,brass,metal,10)
    }
    for(let j=0;j<24;j++){
       const lo=j/24,hi=(j+1)/24;
       f.pole(p(lo),p(hi),.026,brass,metal,8);
       const q=p(lo);
       f.pole([x,.382,q[2]],q,.005,0xbfa476,metal,4);
       const a=cos(j*1.91+seed),y=1.15+.274*sin(j*.426+seed);
       const P=(t,e)=>[x+.067*sin(t*PI+a)+e*.062*cos(a)*sin(t*PI),
          y+(t-.5)*(.619+.14*cos(j)),q[2]+.171*(t-.5)+.059*e*sin(a)*sin(t*PI)];
       for(let i=0;i<5;i++)for(const k of S)f.face(P(i/5,0),P(i/5,k),P((i+1)/5,k),P((i+1)/5,0),
          j%4===1?0x89b9bc:j%4===2?0xc4825b:0x598b92,metal)
    }
    for(let j=0;j<39;j++){
       const h=.207+.49*hash(seed,j),a=2.4*j,v=z-1.145+2.29*j/39;
       const leaf=(u,k)=>[x+.149*sin(a)*u+.049*k*cos(a)*sin(PI*u),
         .373+h*u-.133*u*u,v+.17*u*cos(a)-.049*k*sin(a)*sin(PI*u)];
       for(const k of S){
          f.face(leaf(0,0),leaf(.32,k),leaf(.68,k),leaf(.5,0),j%3?green:0x90ab63,plain);
          f.face(leaf(.5,0),leaf(.68,k),leaf(.912,k),leaf(1,0),j%3?0x719152:0xb0c978,plain)
       }
    }
 }
 function reefLamp(f,u,v,top){
    f.pole([u-.391,top-.13,v],[u+.391,top-.13,v],.02,brass,metal,10);
    for(const k of S)f.disc(u+.35*k,top-.065,v,.018,.154,brass,metal,9);
    for(let i=-1;i<=1;i++){
       const x=u+i*.286,z=v,h=[2.193,2.518,2.344][i+1],r=[.116,.146,.129][i+1];
       const d=top-.13-h;
       f.disc(x,h+d*.5,z,.009,d,slate,metal,6);
       f.disc(x,h+r*.982,z,.047,.094,brass,metal,13);
       f.bulb(x,h,z,r,r*1.09,r,pearl,lit);
       f.hoop(x,h,z,r*1.036,.008,brass,metal,'y',18)
    }
 }
 function teaMat(b,x,z){
    for(let j=0;j<40;j++){
       const p=(i,r,h)=>[x+1.137*r*sin(i*TAU/40),h,z+1.515*r*cos(i*TAU/40)];
       b.face(p(j,1,.001),p(j+1,1,.001),p(j+1,.89,.002),p(j,.89,.002),j%2?0xb2905b:0x856645,wool);
       b.face(p(j,.89,.002),p(j+1,.89,.002),p(j+1,.32,.002),p(j,.32,.002),0xd8bd8a,wool);
       b.face(p(j,.32,.002),p(j+1,.32,.002),p(j+1,.14,.001),p(j,.14,.001),0xc6a86f,wool)
    }
 }
 function restaurant(d){
    const tea=d<0,X=d*9*pitch,w=3*pitch,D=8.112,z0=d*edge,theta=tea?PI:0;
    const title=tea?'汐影茶寮':'晚帆餐厅',id=tea?'azureTeaWing104':'azureReefWing104';
    const rootBay=group(title,root,X,0,z0,theta),b=model(rootBay),f=model(group('临窗灯具与织物',near,X,0,z0,theta),false);
    const local=(u,v,h=0)=>[X+d*u,h,d*(edge+v)];
    const pt=(u,v,h=0)=>W(X+d*u,d*(edge+v),h);
    const wall=(u,v,a,t,h,y=0,k='wall')=>footprint(X+d*u,d*(edge+v),a,t,y,h,k);
    const act=(u,v,r,label,fn)=>use(X+d*u,d*(edge+v),r,title+' · '+label,fn,d);
    const pal=tea?0x547f76:0x243958;
    const front=pt(0,1.11),bay={id,title,d,X,pt,front,tables:[],gates:[pt(0,0),pt(0,3.64),pt(0,7.196)]};
    restaurants.push(bay);trimGroups.push({o:f.parent,p:pt(0,4,1)});
    places.push({id,name:title,region:'蓝礁湾',category:'餐饮',...front,yaw:tea?0:PI,pitch:-.107,
       description:tea?'25 楼高廊西段北侧，茶点柜台与海港窗席。':'25 楼高廊东段南侧，海鲜餐台与外海窗席。',levels:[25]});
    b.panel(0,-.286,D/2+.096,2*w,.44,D-.192,pearl,shell);
    b.panel(0,-.034,D/2+.099,2*w,.068,D-.198,tea?0xc8ad89:0xe7e0ce,tea?oak:stone);
    wall(0,D/2+.094,2*w,D-.188,.501,-.501,'slab');
    // Deck seam above the existing steel edge. The corridor is level.
    b.panel(0,.002,.116,2*pitch-.21,.004,.229,brass,metal);
    for(let j=-3;j<=3;j++){
       const u=pitch*j;
       b.panel(u,-.565,D/2,.236,.244,D,slate,metal);
       const anchor=[u,-.737-11.718*cos((9+j)*PI/40),0],knee=[u,-.578,D*.871];
       plank(b,anchor,knee,.31,.424,pearl,shell);
       for(let k=0;k<8;k++){
          const y=L(anchor[1],knee[1],k/8);
          wall(u,D*.871*(k+.5)/8,.373,D*.871/8+.117,(knee[1]-anchor[1])/8+.427,y-.223,'truss')
       }
       if(j)f.panel(u,.003,D/2,.015,.006,D-.168,brass,metal)
    }
    b.panel(0,-.431,D,2*w+.276,.71,.232,slate,metal);
    b.panel(0,-.325,D+.123,2*w+.305,.058,.022,teal,pulse);
    b.panel(0,3.265,0,2*w,.272,.265,slate,metal);
    const roof=(u,v)=>3.297+.529*v/D+(tea?.665:.882)*sin(PI*v/D)*(.813+.187*cos(PI*u/w))+.128*sin(u*.63)*v/D;
    const top=(u,v,drop=0)=>[u,roof(u,v)-drop,v];
    for(let j=-6;j<6;j++){
       const u=pitch*j/2,a=u+pitch/2;
       for(let k=0;k<5;k++){
          const v=D*k/5,z=D*(k+1)/5,A=top(u,v),B=top(a,v),C=top(a,z),E=top(u,z);
          const skylight=k===2&&j%3!==0;
          b.face(A,E,C,B,skylight?0xbfd9dd:pearl,skylight?pane:shell);
          if(!skylight)b.face(top(u,v,.137),top(a,v,.137),top(a,z,.137),top(u,z,.137),tea?ash:0xf3ede3,tea?oak:plain);
          spans(local(u,v,A[1]),local(a,v,B[1]),local(a,z,C[1]),local(u,z,E[1]));
          plank(b,top(u,v,.165),top(u,z,.165),.151,.194,tea?cedar:0x386275,tea?oak:metal);
          if(j===5)plank(b,top(a,v,.165),top(a,z,.165),.151,.194,tea?cedar:0x386275,tea?oak:metal);
          if(k===2||k===3)plank(f,top(u,v,.141),top(a,v,.141),.068,.095,brass)
       }
       // An inclined upper light sits above the clear eye-level panes.
       const q=top(u,D),r=top(a,D);
       b.face([u,2.976,D],[a,2.976,D],r,q,pal,metal);
       plank(b,top(u,D,.091),top(a,D,.091),.287,.232,pearl,shell);
       b.panel((a+u)*.5,1.644,D,pitch*.5-.061,2.771,.039,0xb6d9dd,pane);
       b.panel(u,q[1]/2,D,.091,q[1],.174,slate,metal);
       f.panel(u,1.644,D-.095,.026,2.654,.027,brass,metal)
    }
    b.panel(0,.149,D,2*w,.298,.221,pal,metal);
    b.panel(0,3.004,D,2*w,.172,.199,brass,metal);
    b.panel(0,.309,D-.1,2*w,.068,.2,ash,oak);
    wall(0,D,2*w,.181,3.787,0,'glass');
    for(const j of S){
       const u=w*j;
       b.panel(u,1.744,D/2,.049,3.426,D,0xafceda,pane);
       b.panel(u,.195,D/2,.171,.39,D,slate,metal);
       wall(u,D/2,.178,D+.112,4.04,0,'glass');
       for(let i=0;i<5;i++){
          const v=D*i/5,z=D*(i+1)/5;
          const q=top(u,v),r=top(u,z);
          b.face([u,3.396,v],[u,3.396,z],r,q,pal,metal);
          b.panel(u,r[1]/2,z,.211,r[1],.152,slate,metal);
          plank(b,top(u,v,.081),top(u,z,.081),.248,.262,pearl,shell)
       }
       b.panel(u,-.273,D/2,.174,.547,D,pearl,shell);
       endBay(f.parent,j,tea,w);
       wall(j*(w-.376),2.858,.667,4.37,3.29,0,'cabinet');
       if(tea)reedScreen(rootBay,b,j*1.5*pitch,6.379,j*223);
       else reefLattice(b,f,j*1.5*pitch,6.379,j*43);
       wall(j*1.5*pitch,6.379,tea?.35:.443,2.734,tea?2.257:2.247,0,'partition')
    }
    if(tea)northWindow(f,w,D);else seaWall(f,w,D);
    const stationsZ=1.518,counter=-6.975,service=7.13;
    for(const [u,length]of [[counter,5.644],[service,5.238]]){
       b.panel(u,.071,stationsZ,length-.267,.142,.886,slate,metal);
       b.panel(u,.504,stationsZ,length,.743,.931,pal,oak);
       b.panel(u,.937,stationsZ,length+.15,.13,1.104,tea?0xf4e5c9:0xe9eaed,stone,.043);
       wall(u,stationsZ,length+.15,1.104,1.002,0,'counter');
       f.panel(u,.857,stationsZ+.501,length,.031,.023,pearl,lit);
       for(let k=-19;k<=19;k++)f.panel(u+length*k/40,.492,stationsZ+.473,.041,.667,.043,tea?cedar:ash,oak);
       for(let v of S)b.panel(u+v*length*.43,1.606,stationsZ-.439,.057,1.236,.057,brass,metal);
       b.panel(u,2.245,stationsZ-.439,length,.082,.246,slate,metal);
       f.panel(u,2.198,stationsZ-.354,length-.18,.017,.041,pearl,lit)
    }
    if(tea)teaShelf(b,f,counter,stationsZ-.371);
    else kitchen(b,f,service,stationsZ);
    const menu=tea?['tea','cake','berry','coffee']:['meal','loaf','juice','water'];
    const goods=menu.map((key,i)=>({key,x:(i-1.5)*1.275,y:1.002,z:.124,scale:1,tagZ:.378,pack:false}));
    partial9.shopfront?.register({id,name:title,...pt(counter,stationsZ),a:theta,goods});
    for(let i=0;i<4;i++){
       const key=menu[i],u=counter+goods[i].x;
       act(u,2.881,1.133,(typeof civicSpec==='undefined'?'选购':civicSpec.items[key].name),()=>partial9.shopfront?.browse(id,key))
    }
    bay.sale=pt(counter,2.881);bay.service=pt(service,2.881);
    // Pass shelf with stacked dishes, covered portion and a real place
    // setting on the central service board.
    for(const k of S){
       const u=service+1.8*k;
       for(let j=0;j<4;j++)Finish10.spin(f,u,1.002+j*.032,stationsZ,
          [[.081,0],[.101,.002],[.159,.026],[.158,.032],[.122,.029],[.082,.024],[0,.024]],pearl,plain,24);
       const v=u-.619*k;
       Finish10.spin(f,v,1.002,stationsZ,[[.139,0],[.169,.017],[.165,.091],[.143,.147],[.096,.183],[0,.202]],brass,metal,24);
       f.disc(v,1.222,stationsZ,.025,.054,slate,metal,12)
    }
    b.panel(service,1.021,stationsZ,1.676,.038,.691,tea?cedar:0x314552,tea?oak:stone,.018);
    for(const k of S){
       f.panel(service+.78*k,1.041,stationsZ,.026,.002,.599,brass,metal);
       f.panel(service,1.041,stationsZ+.304*k,1.56,.002,.013,brass,metal)
    }
    const type=tea?'tea':'meal',dishes=[[service,1.04,stationsZ,0,1.26]],chairs=[];
    b.panel(0,2.815,0,4.321,.709,.184,deep,metal);
    for(const k of S)b.disc(k*1.863,3.192,0,.021,.32,brass,metal,10);
    R8.plaque(rootBay,0,2.807,-.103,title,tea?'NORTH   /   TEA':'SOUTH   /   DINING',2.624,PI,{bg:'#153641'});
    R8.plaque(rootBay,service,.534,stationsZ+.512,'出餐台','P A S S',1.792,0,{bg:'#29474a'});
    act(service,2.881,1.257,'查看今日出品',()=>{
       const from=pt(service,2.261,1.557),to=pt(service,stationsZ,1.11);
       Trips.begin({kind:'azurePass104',title,buttons:[['KeyF','留影',()=>Trips.snapshot(title)],['KeyE','离开',()=>Trips.leave(true),'main']],
         lens:()=>Trips.gaze(new V(from.x,from.y,from.z),new V(to.x,to.y,to.z),47),
         tick:()=>Trips.status(tea?'莓果挞与乌龙茶':'炙烤鱼柳与芦笋','餐饮选购在对侧柜台 · F 留影')})
    });
    const distant=group('餐椅远形',rootBay),lo=model(distant,false);
    for(const u of [-2.25,-.75,.75,2.25].map(i=>i*pitch)){
       const v=6.079;
       if(tea){
          booth(b,f,u,v);
          for(let j=0;j<6;j++){
             const loc=k=>[u+1.202*cos((k/6-.5)*1.967),v+1.36*sin((k/6-.5)*1.967)];
             const p=loc(j),q=loc(j+1);
             footprint(X+d*(p[0]+q[0])*.5,d*(edge+(p[1]+q[1])*.5),.128,hypot(p[0]-q[0],p[1]-q[1])+.036,
                 0,1.726,'partition',Math.atan2(q[0]-p[0],q[1]-p[1]))
          }
       }
       if(tea){
          teaMat(f,u,v);
          Finish10.spin(b,u,0,v,[[.349,0],[.35,.034],[.24,.069],[.107,.222],[.088,.531],[.213,.663],[.356,.684]],pal,metal,20);
          b.disc(u,.721,v,.644,.074,0xf4e9d1,stone,40);
          f.disc(u,.688,v,.65,.018,brass,metal,40);
          chandelier(f,u,v,roof(u,v)-.137,true)
       }else{
          for(const side of S){
             const x=u+.421*side;
             for(const dir of S)b.pole([x,0,v+dir*.462],[x-.063*side,.68,v+dir*.298],.032,brass,metal,10);
             b.panel(x,.21,v,.037,.066,.807,brass,metal);
             b.panel(x-.063*side,.67,v,.092,.055,.92,slate,metal)
          }
          Finish10.round(b,u,v,1.259,1.204,.685,.073,.174,0x905733,oak,6);
          f.panel(u,.759,v,.76,.002,1.212,0xd6dacc,wool);
          for(let d of S)f.panel(u+.349*d,.7604,v,.011,.001,1.202,0x325d68,wool);
          reefLamp(f,u,v,roof(u,v)-.137)
       }
       wall(u,v,1.29,1.255,.758,0,'table');
       for(const a of S){
          const z=v+a*.971;
          chairs.push([u,0,z,a>0?PI:0]);wall(u,z,.682,.63,.871,0,'seat');
          lo.disc(u,.349,z,.264,.517,teal,plain,10);
          lo.panel(u,.646,z+.214*a,.526,.36,.113,pal,oak);
          dishes.push([u,tea?.758:.760,v+a*.31,a>0?PI:0]);
          if(!tea)for(const v0 of S){
             const x=u+v0*.239,z=v+a*.31;
             f.pole([x,.764,z-.118],[x,.764,z+.11],.006,0xc7c8bc,metal,8);
             f.panel(x,.766,z+a*.073,.029,.009,.098,0xc7c8bc,metal,.004)
          }
       }
       const anchor=pt(u,v-1.812);
       const prompt=act(u,v-1.812,1.07,'窗边双人席',()=>{
          const r=state.seat===1?1:-1;
          return rest(X+d*u,d*(edge+v+r*.971), -r*d,title,d)
       });
       bay.tables.push({u,v,anchor,prompt});
       Finish10.spin(f,u+.481,.758,v,[[.036,0],[.053,.013],[.048,.091],[.018,.112],[.018,.143],[.011,.143],[.011,.114]],tea?teal:clay,plain,14);
       for(let k=0;k<3;k++){
          const p=[u+.481,.862,v],q=[u+.48+(k-1)*.076,1.018+.066*(k%2),v+.031*(k-1)];
          f.pole(p,q,.004,green,plain,5);
          for(let i=0;i<6;i++){
             const a=i*PI/3;
             const petal=(r,k,h)=>[q[0]+r*cos(a+k),q[1]+h,q[2]+r*sin(a+k)];
             for(let j of S)f.face(q,petal(.024,.626*j,.011),petal(.042,.084*j,.008),
                petal(.022,0,.016),tea?0xffebc1:0xf6a090,plain)
          }
       }
    }
    lo.end();b.end();f.end();
    const furniture=zone(rootBay,title+' · 餐具与弧背椅',pt(0,4,1),18.7,o=>{
       placeAssets(o,type,dishes);placeAssets(o,'chair',chairs)
    });furniture.proxy=distant
 }
 // A small edition of relief prints. Content is seeded by the exact
 // address, not by frame order. The paper and mat sit behind the battens.
 const titles=['泊潮','群鸟入港','生长线','浮游','港灯','沉舟与月','风中的苇叶'];
 function marinePrint(o,seed,kind,x,h,z,w,angle){
    const ink=['#123849','#103b44','#6d3e34','#17334c','#172e51','#72433d','#244f46'][kind];
    const jade=['#478085','#2d8277','#b47c50','#367999','#425a89','#c06c53','#50826b'][kind];
    const paper='#fff3d1',sun=kind===3?'#9dc8d6':'#ffbf75';
    const rand=j=>hash(seed,j+37);
    const W=640,H=344;
    const tex=R8.canvasTexture(W,H,c=>{
       const curve=(tint,fill,...a)=>{
          c.beginPath();c.moveTo(...a[0]);
          for(let i=1;i<a.length;i++)a[i].length===2?c.lineTo(...a[i]):c.bezierCurveTo(...a[i]);
          if(fill){c.fillStyle=tint;c.fill()}else{c.strokeStyle=tint;c.stroke()}
       };
       const dot=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()};
       c.fillStyle=paper;c.fillRect(0,0,W,H);
       const line=126+58*rand(4),cx=127+396*rand(8);
       dot(cx,line-21,76+42*rand(0),sun);
       for(let j=0;j<4;j++){
          const a=rand(14+j)*118;
          curve(j%2?ink:jade,true,[0,line+6*j-57],[181+a,line-74+a,186,line-23,301,line+7*j],
             [387,line+3*j,572,line-a*.643,640,line-a*.474+18*j],[640,H],[0,H])
       }
       c.lineWidth=1.6;
       for(let j=0;j<21;j++){
          const y=line+24+j*9.1,u=rand(j+12);
          curve(j%5?jade:sun,false,[u*113-64,y],[173+123*u,y+25*sin(j*.73),495,y-43*cos(j*.31),690,y+12])
       }
       if(kind===0||kind===5){
          for(let j=0;j<(kind===5?3:2);j++){
             const a=115+j*183+rand(60+j)*67,y=232+30*rand(87+j),r=.51+.51*rand(98+j);
             c.save();c.translate(a,y);c.scale(r,r);
             curve(paper,true,[-78,-4],[61,-4],[52,6],[-61,10]);
             curve(j===1?sun:paper,true,[2,-158],[12,-82,28,-42,76,-13],[4,-13]);
             curve(j===1?paper:sun,true,[-6,-124],[-9,-44],[-9,-12],[-64,-17]);
             c.lineWidth=2;curve(paper,false,[-1,0],[-1,-163]);c.restore()
          }
       }else if(kind===2||kind===3){
          const X=kind===3?377:271,Y=174;
          for(let j=0;j<(kind===3?3:1);j++){
             c.save();c.translate(X+(j?j===1?-215:146:0),Y+rand(j+56)*74-32);
             c.scale(j?.48:1,j?.48:1);c.rotate(rand(44+j)-.5);
             for(let k=0;k<61;k++){
                const a=k*.211,r=12*exp(.183*a),p=(l,t)=>[l*r*cos(a+t),l*r*sin(a+t)];
                const A=p(.346,0),B=p(1,0),C=p(1.04,.214),D=p(.36,.214);
                curve(k%3?paper:sun,true,A,B,C,D);curve(ink,false,A,p(.743,-.08),B)
             }
             c.restore()
          }
       }else if(kind===4){
          for(let j=0;j<31;j++){
             const x=j*21,h=41+rand(j+21)*133;
             c.fillStyle=j%3?ink:jade;c.fillRect(x,224-h,22,h);
             for(let n=0;n<h-21;n+=12)if(rand(n+j)>.43){
                c.fillStyle=sun;c.fillRect(x+5,231-h+n,4,6);c.fillRect(x+13,231-h+n,4,6)
             }
          }
       }else if(kind===6){
          for(let j=0;j<17;j++){
             const x=31+j*39,h=98+211*rand(40+j),u=x+81*rand(86+j);
             curve(j%3?paper:sun,true,[x,H],[x-9,H-.53*h,u-43,H-h,u,H-h],[u+27,H-.87*h,x+18,H-.71*h,x,H]);
             curve(ink,false,[x,H],[u-11,H-h+23])
          }
       }else{
          for(let j=0;j<23;j++){
             const x=54+j*24,y=54+143*rand(58+j),r=.33+.73*rand(92+j);
             c.save();c.translate(x,y);c.scale(r,r);c.rotate(.7*rand(j)-.47);
             curve(y>line?paper:ink,true,[-58,-31],[-36,-26,-21,-28,0,-5],[21,-26,34,-17,62,-22],
                [36,-7,19,-12,0,6],[-15,-12,-29,-13,-58,-31]);c.restore()
          }
       }
       c.strokeStyle=paper;c.lineWidth=3;c.strokeRect(9,9,W-18,H-18);
       for(let j=0;j<1971;j++){
          c.fillStyle=j%2?'rgba(68,29,19,.14)':'rgba(254,247,229,.21)';
          c.fillRect(rand(1000+j)*W,rand(3000+j)*H,1+2*rand(j),1)
       }
    },'潮线版画 · '+titles[kind]);
    const obj=R8.printOn(o,tex,x,h,z,w,w*H/W,angle,false);obj.userData.azurePrint=true
 }
 function sign(o,x,y,z,w,title,en,a=0){
    const tex=R8.canvasTexture(480,112,c=>{
       c.fillStyle='#183e49';c.fillRect(0,0,480,112);
       c.textAlign='center';c.fillStyle='#faecd0';c.font='600 43px "PingFang SC",sans-serif';
       c.fillText(title,240,53,432);c.fillStyle='#e6b47a';c.font='20px Georgia';c.fillText(en,240,88,410)
    },title);
    const mesh=R8.printOn(o,tex,x,y,z,w,w*112/480,a,false);
    mesh.userData.azurePrint=true
 }
 // Every stop is surveyed from the original lift array. Keep store
 // counters, films, albums, luggage and window seats tied to their own
 // floor. Only the physical annex and its print change with the address.
 function floorIndex(b){
    const westTower=b===west,code=westTower?'azureWest':'azureEast',name=westTower?'西帆塔':'东帆塔';
    const entry=b.at(0,11.96,b.town.G+.018),yaw=-b.a;
    const manifest={id:code,name,region:'蓝礁湾',category:'海上商圈',...entry,yaw,pitch:-.039,
       description:'从临港正门进入，走向右后方候梯厅。25 楼通过蓝礁高廊到另一塔。',levels:[]};
    places.push(manifest);
    for(let k=0;k<=b.n;k++){
       const y=b.level[k],at=(u,v)=>b.at(u,v,y),kind=(b.variant+k-1)%7;
       const floor=k+1,id=code+'F'+floor,seed=b.variant*337+floor*89;
       const rec={id,tower:b.no,k,floor,y,name:Boroughs10.label(b,k),landing:at(5.3,-4.63),yaw:PI-b.a,
          lobby:at(0,-4.63),shaft:at(5.3,-7.074),public:true};
       manifest.levels.push(rec);levels.push(rec);
       if(!k){rec.entry=entry;rec.store=b.name;continue}
       if(k===b.n){rec.seat=at(-5.68,.227);rec.photo=at(0,7.211);continue}
       const galleryKind=(Math.floor((k-1)/7)*2+kind+(westTower?0:3))%7;
       const face=-6.431+.42*sin(seed),v=6.842,plan=(k+(westTower?0:2))%3;
       const mark=at(face,5.206),point=at(face,v),directory=at(7.967,-5.986);
       const title=titles[galleryKind]+' · '+(westTower?'西':'东')+floor;
       Object.assign(rec,{art:title,artPoint:mark,seat:at(5.736,4.773),main:at(-3.537,1.048),luggage:at(0,-5.948)});
       if(k===b.bridgeLevel)rec.portal=at(0,8.283);
       art.push({id,seed,piece:title,code:galleryKind,plan,mark});
       block(point.x,point.z,3.564,.377,b.a/rad,y,y+2.58,'partition');
       block(directory.x,directory.z,1.687,.248,b.a/rad,y,y+2.376,'directory');
       const side=plan===2?1:-1,trim=at(face+side*1.938,v-.437);
       if(plan!==0)block(trim.x,trim.z,.245,1.134,b.a/rad,y,y+2.54,'partition');
       const action=R8.action(mark.x,y,mark.z,1.173,name+' '+floor+'F · 细看《'+title+'》',()=>{
          let crop=0;
          const view=(u,h,v)=>{const w=at(u,v);return new V(w.x,y+h,w.z)};
          const s={title,kind:'azurePrint104',buttons:[
             ['KeyC','换构图',()=>{crop=(crop+1)%3;optics.reset()}],
             ['KeyF','收藏留影',()=>Trips.snapshot(title)],['KeyE','返回',()=>Trips.leave(true),'main']],
             tick:()=>Trips.status(title,'C 看细节 · F 留影'),
             lens:()=>Trips.gaze(view(face+(crop===1?-.55:crop===2?.58:0),1.47,v-(crop?1.247:2.308)),
                view(face+(crop===1?-.557:crop===2?.466:0),1.433,v),crop?49:53)};
          Trips.begin(s)
       },()=>abs(P.y-y)<.389,.623);
       action.reach10=Interaction10.access;actions.push(action);
       zone(base,code+' · '+floor+'F',{x:b.x,y:y+1.596,z:b.z},20,o=>{
          o.position.set(b.x,y,b.z);o.rotation.y=b.a;
          const m=model(o,false),wood=plan===0?cedar:plan===1?ash:slate;
          // Hotel-grade soft separation: one free end, no false collision
          // across the transverse aisle between the lift and the glazing.
          m.panel(face,.079,v,3.538,.129,.378,slate,metal);
          for(const j of S){
             m.disc(face+j*1.644,1.298,v,.041,2.563,brass,metal,12);
             m.disc(face+j*1.644,.187,v,.073,.136,slate,metal,14)
          }
          m.panel(face,1.408,v,3.292,1.876,.114,wood,oak);
          m.panel(face,2.428,v,3.429,.114,.267,wood,oak);
          m.panel(face,2.364,v-.093,3.162,.022,.044,pearl,lit);
          for(const j of S){
             m.panel(face,1.423+j*.801,v-.067,2.966,.036,.047,brass,metal);
             m.panel(face+j*1.468,1.428,v-.067,.036,1.608,.049,brass,metal)
          }
          for(let j=0;j<16;j++){
             const i=(j-7.5)*.184;
             m.panel(face+i,1.392,v+.086,.132,1.783,.062,j%2?wood:ash,oak,0,[0,.18*sin(j*.41+seed),0])
          }
          if(plan!==0)pleat(m,face+side*1.938,v-.437,.997,2.427,plan===1?0xc7b8a1:0x83a5a4,.177*seed);
          marinePrint(o,seed,galleryKind,face,1.424,v-.061,2.898,PI);
          m.panel(7.967,.081,-5.986,1.699,.137,.247,slate,metal);
          for(let k of S)m.disc(7.967+k*.68,1.139,-5.986,.034,2.252,brass,metal,9);
          m.panel(7.967,1.689,-5.986,1.694,.486,.172,wood,oak);
          m.panel(7.967,2.247,-5.986,1.697,.067,.181,slate,metal);
          m.panel(7.967,2.207,-5.916,1.686,.022,.029,pearl,lit);
          sign(o,7.967,1.689,-5.894,1.58,floor+'F · '+rec.name,westTower?'WEST   /   FRAME':'EAST   /   SAIL');
          m.end()
       },true)
    }
 }
 function salons(){
    // A walkable central spine is shared by the two original pedestrian
    // lanes. Furniture and glazing stay beyond +/- 2.32 m.
    for(let dir of S){
       for(let j of [4,14,17]){
          const x=dir*(j+.5)*pitch,z=(j===14?dir:-dir)*3.407;
          const plant=j!==4;
          g.panel(x,.214,z,3.051,.428,.952,plant?0x557476:cedar,plant?stone:oak,.037);
          s.panel(x,.448,z,3.117,.077,.984,plant?brass:ash,plant?metal:oak,.027);
          footprint(x,z,3.117,.984,0,plant?1.203:.489,plant?'garden':'seat');
          if(plant){
             s.panel(x,.49,z,2.939,.048,.843,0x3d3826,plain);
             for(let h=0;h<8;h++)for(let k=0;k<7;k++){
                const a=k*2.4+h+dir,r=.287*hash(h,k+j)+.174,height=.48+hash(j+3*k,31+h)*.35;
                const pt=(u,v)=>[x-1.269+h*.358+r*sin(a)*u+v*.094*cos(a),
                     .49+height*(1.884*u-u*u-.125*abs(v)),z+.106*cos(h)+u*r*cos(a)-v*.094*sin(a)];
                for(let d of S){
                   s.face(pt(0,0),pt(.36,d),pt(.73,d*.697),pt(.515,0),k%2?0x618250:0x3e725c,plain);
                   s.face(pt(.515,0),pt(.73,d*.697),pt(.962,d*.22),pt(1,0),k%2?0x80a069:0x668744,plain)
                }
             }
          }else{
             for(let i=-3;i<=3;i++)s.panel(x,.496,z+i*.127,3.071,.026,.107,ash,oak);
             use(x,z-Math.sign(z),1.184,'高廊 · 坐看双帆',()=>rest(x+(state.seat?.427:-.427),z,-Math.sign(z),'蓝礁高廊'))
          }
       }
       for(let j of [6,12]){
          const x=dir*(j+.5)*pitch,z=-dir*3.167;
          g.panel(x,.293,z,2.57,.586,1.288,slate,stone,.056);
          s.panel(x,.598,z,2.488,.024,1.214,brass,metal);
          footprint(x,z,2.57,1.288,0,2.269,'sculpture');
          if(j===12){
             // A pair of opposing combs supports the porcelain beads,
             // each ending in a different register along the rising chord.
             for(let t=-7;t<=7;t++){
                const h=1.56+.439*sin(t*.46+dir*.879),u=x+t*.139;
                const point=k=>[u+.088*k, h+.169*k, z+.14*k];
                g.disc(u,(h+.604)/2,z,.017,h-.604,brass,metal,7);
                g.bulb(u,h,z,.062,.086,.058,t%3?pearl:clay,plain);
                if(t%2===0)for(let a of S){
                   s.pole(point(0),point(a),.012,brass,metal,6);
                   s.bulb(...point(a),.041,.051,.046,a>0?teal:ash,plain)
                }
             }
             continue
          }
          const distant=group('潮汐 · 外轮廓',root),proxy=model(distant,false);
          proxy.hoop(x,1.442,z,.656,.071,teal,metal,'z',21);
          proxy.disc(x,.68,z,.119,.209,brass,metal,10);
          proxy.end();
          const edition=zone(root,'潮汐 · 铜带',W(x,z,1.56),22,o=>placeAssets(o,'tide',[[x,.61,z,j===6?.232:-.364,.974]]));
          edition.proxy=distant
       }
    }
 }
 // A moving-looking sequence of gulls, each a folded pair of wings.
 // Wingtips vary in height; the thin pendants meet the underside of a rib.
 function flock(){
    for(let d of S)for(let i=0;i<7;i++){
       const x=d*(3+i*2)*pitch,side=(i%2?1:-1)*d,origin=side*(1.07+.178*sin(i));
       const height=3.049+.122*cos(i),span=.737+.284*hash(i,12+d);
       const roof=3.317+(1.483+.394*cos(x/pitch*.72))*sqrt(1-(origin/edge)**2);
       s.pole([x,height,origin],[x,roof,origin],.007,brass,metal,6);
       s.bulb(x,height,origin,.236,.067,.068,pearl,lit);
       for(const k of S)for(let j=0;j<12;j++){
          const pt=(t,e)=>[x+.162*t-.183*t*t+e*span*(.147-.094*t)*sin(PI*(.081+.914*t)),
             height+.368*sin(t*2.47+.04)-.102*t+.043*e*e,
             origin+k*span*t];
          const a=j/12,b=(j+1)/12;
          for(const h of S)s.face(pt(a,0),pt(b,0),pt(b,h),pt(a,h),h<0?pearl:brass,h<0?lit:metal);
          if(j%2===0)s.pole(pt(a,1),pt(a,-1),.006,cedar,oak,4)
       }
    }
    for(let d of S){
       const x=d*pitch*2;
       s.panel(x,3.019,0,.159,.627,3.576,deep,metal);
       for(let k of S)s.disc(x,3.942,k*1.433,.024,1.855,brass,metal,8);
       footprint(x,0,.164,3.576,2.698,.669,'lintel');
       for(let k of S)R8.plaque(near,x+k*.086,3.027,0,d>0?'东帆塔 · 晚帆餐厅':'西帆塔 · 汐影茶寮',
          d>0?'EAST   /   DINING':'WEST   /   TEA',2.31,k*PI*.5,{bg:'#163949'})
    }
 }
 // From the harbour silhouette the two cantilevers, truss and the clear
 // gap above the overlooks are still visible, without the furnishings.
 const far=group('双帆 · 高廊远形',sky,CX,SH,CZ),short=model(far,false);
 short.panel(0,-.364,0,half*2,.73,8.793,pearl,plain);
 for(const d of S){
    short.panel(9*pitch*d,-.276,d*(edge+4.056),6*pitch,.56,8.112,steel,plain);
    short.panel(9*pitch*d,3.647,d*(edge+4.056),6*pitch,.394,8.112,pearl,plain,0,[-d*.059,0,0]);
    short.panel(9*pitch*d,1.816,d*(edge+8.112),6*pitch,3.579,.104,0x7196ab,plain);
    for(let j of S){
       short.panel((9*d+j*3)*pitch,1.816,d*(edge+4.056),.127,3.562,8.112,0x6991a6,plain)
    }
    short.face([d*2*pitch,0,d*edge],[-d*2*pitch,0,d*edge],[-d*5.65,0,d*9.728],[d*5.65,0,d*9.728],ash,plain);
    const length=17*pitch,x=d*10.5*pitch;
    for(let j of S){
       const a=2.121*j;
       short.panel(x,4.21,a,length,.193,4.6,pearl,plain,0,[j*.36,0,0]);
       for(let k=2;k<20;k+=2)short.panel(k*pitch*d,1.788,edge*j,.168,3.579,.172,pearl,plain)
    }
    const pt=i=>[i*pitch,-.737-11.718*cos(PI*i/40),d*edge];
    for(let i=-20;i<20;i+=2){
       const p=pt(i),q=pt(i+2);
       plank(short,p,q,.489,.692,pearl,plain);
       plank(short,p,[q[0],-.422,q[2]],.227,.156,steel,plain)
    }
 }
 short.end();
 function directory(){
    const mid=W(0,0);
    places.push({id:'azureBridge',name:'蓝礁高廊',region:'蓝礁湾',category:'空中连廊',
       ...mid,yaw:-PI/2,pitch:-.057,description:'步行穿过两座帆塔，可到南北观景挑台和两侧餐厅。',levels:[25]});
    for(const b of [west,east]){
       const f=levels.find(r=>r.tower===b.no&&r.k===b.bridgeLevel);
       walks.push({id:f.id,path:[f.landing,f.lobby,b.at(0,0,SH),f.portal,mid]})
    }
    for(const b of restaurants)walks.push({id:b.id,path:[mid,b.pt(0,-edge),...b.gates]});
    for(const a of stations)walks.push({id:a.id,path:[mid,W(0,a.z-a.d*1.067),a.p]})
 }
 bridge();flock();salons();floorIndex(west);floorIndex(east);belvedere(-1);belvedere(1);restaurant(-1);restaurant(1);directory();
 g.end();s.end();
 detailCallbacks.push(update);
 return {root,far,places,levels,stations,restaurants,walks,actions,art,metrics,update}
}
