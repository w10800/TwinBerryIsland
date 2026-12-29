// Shared stage coordinates. U runs from strawberry to blueberry, V points
// out of the set. All two-link solves are in the original rig's metre frame.
const DatePose103=(()=>{
 'use strict';
 const {sin,cos,abs,atan2,acos,hypot,PI,min,max,exp}=Math;
 const cap=(x,a,b)=>min(b,max(a,x)),mix=(x,y,t)=>x+(y-x)*t;
 const smooth=(a,b,x)=>{const u=cap((x-a)/(b-a),0,1);return u*u*(3-2*u)};
 const pulse=(a,b,c,d,t)=>smooth(a,b,t)*(1-smooth(c,d,t));
 const wrap=q=>atan2(sin(q),cos(q));
 const sessions=new WeakMap();
 const relax=.846,curl=.733,claspRadius=.073;
 const v=()=>new T.Vector3(),quat=()=>new T.Quaternion();
 const work=v(),aim=v(),pole=v(),arm=v(),fore=v();
 const aQ=quat(),bQ=quat(),cQ=quat(),handQ=quat(),parentQ=quat(),turn=new T.Euler();
 const angles=(q,x,y,z,order='YXZ')=>q.setFromEuler(turn.set(x,y,z,order));
 function makeShadows(){
    // One contact batch. No light, scene traversal or render target.
    const N=48,bytes=new Uint8Array(4*N*N);
    for(let i=0;i<N*N;i++){
       const u=(i%N+.5)*2/N-1,d=(Math.floor(i/N)+.5)*2/N-1;
       const fall=max(0,1-u*u-d*d);
       bytes.set([31,21,18,Math.round(187*fall*fall)],i*4)
    }
    const map=new T.DataTexture(bytes,N,N);
    map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;
    const material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.86,toneMapped:false});
    const plane=new T.PlaneGeometry(1,1);plane.rotateX(-PI/2);
    const o=new T.InstancedMesh(plane,material,12),m=new T.Matrix4();
    o.name='双莓约会 · 两人足下与坐垫接触';o.renderOrder=6;
    o.frustumCulled=false;o.count=0;o.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(o);
    return {o,put(x,y,z,a,w,d){
       m.makeRotationY(a).scale(work.set(w,1,d)).setPosition(x,y,z);
       o.setMatrixAt(o.count++,m)
    },release(){o.removeFromParent();o.dispose?.();material.dispose();plane.dispose();map.dispose()}}
 }
 function load(a){
    const face=[],eyes=[];
    let skin=null,uniform=null;
    a.root.traverse(o=>{
       const m=o.morphTargetDictionary;
       if(o.isSkinnedMesh&&o.material?.name==='Hand-sewn linen')uniform=o;
       if(m?.smile!==undefined)face.push(o);
       if(m?.grasp!==undefined)skin=o;
       if(o.isMesh&&o.name?.endsWith(' · iris'))eyes.push(o.parent)
    });
    return {a,b:a.bones,hip:a.bones[0],uniform,lift:[0,0],face,eyes,skin,eye:v(),sole:[v(),v()]}
 }
 function make(s){
    const [a,b]=s.place.poses;
    const x=b[0]-a[0],z=b[2]-a[2],w=hypot(x,z)||1;
    const r={actors:partnerModels.map(load),x:(a[0]+b[0])*.5,z:(a[2]+b[2])*.5,
       yaw:atan2(-z,x),cx:x/w,cz:z/w,half:w*.5,shadows:makeShadows(),last:-Infinity};
    sessions.set(s,r);return r
 }
 function stance(r,c,s,id,t,i){
    const k=i?-1:1,a=c.a,b=a.bones,M=a.scale,seat=s.place.seated;
    const male=c.male=(a.type||a.root.name)==='blue';
    const stamp=s.place.poses[i],h=stamp[1],furniture=id===2;
    const inward=seat?(furniture?.146:.191):.238;
    const side=k*inward,half=min(r.half,seat?(furniture?.421:.432):.397);
    // The two chair shells have different front rolls. The fitted skirt
    // and trouser patterns also have different depth over the seat pad.
    const skirt=a.root.userData.skirt103,modern=skirt!==undefined;
    const forward=furniture?(male?.004:.013):(male?.009:.048);
    const drift=seat?(furniture?.089:.037)+forward+(!furniture&&!male&&i&&skirt?.024:0):(i?-.021:.021);
    const floor=seat?h-(furniture?.467-.012:.468-(i?.034:.053)):h;
    let cushion=furniture?(male?.294:.298):(male?.306:.304);
    if(modern)cushion=furniture?(male?(skirt?.354:.323):(skirt?.297:.268)):
       (male?(skirt?(i?.354:.372):.332):(skirt?(i?.316:.342):(i?.275:.309)));
    const y=seat?h-cushion*M:h;
    const x=r.x-k*r.cx*half-r.cz*drift,z=r.z-k*r.cz*half+r.cx*drift;
    const breath=sin((1.462+.133*i)*t+2.823*i),shift=sin(.704*t+1.781*i);
    const root=a.root;
    root.visible=true;root.position.set(x,y,z);root.rotation.set(0,r.yaw+side,0,'YXZ');
    a.pose(t+i*.397,0,false,seat?'休息':'',0,false);
    c.M=M;c.floor=floor;c.y=y;c.side=side;c.half=half;c.drift=drift;
    c.k=k;c.id=id;c.i=i;c.breath=breath;c.shift=shift;
    // Preserve both heel positions. The pelvic shift loads alternate legs
    // without the knee opening out under the hem or the shoe sliding.
    const pelvis=b[0],dx=k*(seat?.007:.014);
    pelvis.position.x=dx;
    pelvis.position.y=seat?.49:-b[7].position.y+(male?.909:.887)+.00055*breath;
    pelvis.quaternion.identity();
    for(let j=0;j<2;j++){
       const limb=7+6*j,upper=b[limb],lower=b[limb+1],foot=b[limb+2];
       const A=upper.position,B=lower.position,C=foot.position;
       const l=hypot(B.y,B.z),m=hypot(C.y,C.z);
       const footY=(floor-y)/M+(male?.094645:.099783)-.0068;
       const footZ=seat?(furniture?.395:.403)+(male?.0:.007)+(i===j?.011:-.012)-forward/M+(!furniture&&!male&&i&&skirt===false?.025:0):
          (i===j?-.059:.037)+(i?-.009:.004);
       const dy=pelvis.position.y+A.y-footY,dz=footZ-A.z;
       const L=cap(hypot(dy,dz),abs(l-m)+.0001,l+m-.00001);
       const thigh=-atan2(dz,dy)-acos(cap((l*l+L*L-m*m)/(2*l*L),-1,1));
       const shin=atan2(-dz-l*sin(thigh),dy-l*cos(thigh));
       const ab=thigh-atan2(-B.z,-B.y),bc=shin-atan2(-C.z,-C.y);
       upper.rotation.set(ab,0,0);lower.rotation.set(bc-ab,0,0);
       foot.rotation.set(-bc,(j?-1:1)*(seat?.045:.074),0);
       const at=c.sole[j].set(dx+A.x*pelvis.scale.x,footY,footZ);
       at.multiplyScalar(M).applyQuaternion(root.quaternion).add(root.position);
       const angle=root.rotation.y+foot.rotation.y,fx=sin(angle),fz=cos(angle);
       const pY=floor+(seat?(furniture?.014:.005):.016);
       r.shadows.put(at.x+.059*fx,pY,at.z+.059*fz,angle,.231*M,.408*M);
       r.shadows.put(at.x+.069*fx,pY+.0005,at.z+.069*fz,angle,.152*M,.302*M)
    }
    if(seat)r.shadows.put(x,h+.008,z+.001,root.rotation.y,.587*M,.408*M);
    else r.shadows.put(x,h+.014,z,root.rotation.y,.712*M,.462*M);
    const closeness=r.look;
    const lean=k*(.033+.079*closeness+.008*shift);
    const stretch=seat?(id===4?.074:.018):.006;
    angles(b[1].quaternion,stretch+.013*breath-.026*closeness,
      k*(.062+.169*closeness)+.017*shift,-lean,'YXZ');
    c.chest=b[1].quaternion;
    c.eye.copy(b[2].position).add(b[3].position).applyQuaternion(c.chest)
         .add(b[1].position).add(pelvis.position).multiplyScalar(M)
         .applyQuaternion(root.quaternion).add(root.position);
    c.eye.y+=.038*M
 }
 function gaze(c,other,r,s,t){
    const {k,b,i,shift,breath}=c;
    const id=c.id,e=s.elapsed,look=r.look,portrait=r.photo;
    const face=s.paired?atan2(other.eye.x-c.eye.x,other.eye.z-c.eye.z):0;
    const dx=cam.position.x-c.eye.x,dz=cam.position.z-c.eye.z,range=hypot(dx,dz);
    const camera=wrap(atan2(dx,dz)-r.yaw);
    const lens=range>.46&&range<26&&abs(camera)<1.18;
    const cameraYaw=lens?camera:0;
    const cameraPitch=lens?cap(atan2(c.eye.y-cam.position.y,range),-.391,.35):-.034;
    // Follow the launch, the compass, the butterflies and the silver
    // cloches on their own timelines before turning back to each other.
    let yaw=.052*k,pitch=.037;
    if(id===1){
       yaw=-.306*k*(1-smooth(.1,5.83,e))+.061*k;
       pitch=.221+.154*pulse(.82,3.81,6.2,9.4,e)-.107*smooth(11,15,e)
    }else if(id===2){
       yaw=.277*k;pitch=.26+.113*pulse(6.9,9.1,11.84,13.7,e)-.192*smooth(10.5,14.8,e)
    }else if(id===3){
       const key=smooth(8.28,14.9,e);
       yaw=-.323*k*(1-smooth(.67,5.12,e))+.346*k*sin(key*PI*2);
       pitch=.094-.447*pulse(2.84,6.87,13.67,16.86,e)+.037*sin(key*PI)
    }else{
       yaw=.106*k+.233*k*smooth(5,9,e);
       pitch=.234+.088*pulse(1.93,3.7,5.76,7.54,e)-.152*smooth(6.2,10.9,e)
    }
    if(!s.paired){yaw*=.23;pitch*=.7}
    yaw=mix(yaw,cameraYaw,portrait);pitch=mix(pitch,cameraPitch,portrait);
    const glance=look*(.99-.01*i),distance=hypot(c.eye.x-other.eye.x,c.eye.z-other.eye.z);
    const faceYaw=cap(wrap(face-r.yaw),-1.535,1.535);
    yaw=mix(yaw,faceYaw,glance);
    pitch=mix(pitch,atan2(c.eye.y-other.eye.y,max(.3,distance)),glance);
    yaw+=.019*sin(t*.96+1.7*i)+.014*shift;
    pitch+=.012*breath+.027*glance*sin(2.719*t+2.41*i);
    const local=wrap(yaw-c.side),chest=b[1].rotation.y;
    const h=cap(local-chest,-1.003,1.003);
    const residual=cap(local-chest-h,-.193,.193);
    angles(b[2].quaternion,.34*pitch,.338*h,.016*shift,'YXZ');
    parentQ.copy(c.chest).multiply(b[2].quaternion);
    angles(aQ,pitch,local-residual,-k*(.026+.077*glance)+.013*shift);
    b[3].quaternion.copy(parentQ).invert().multiply(aQ);
    for(const eye of c.eyes)eye.rotation.y+=residual;
    const smile=.302+.056*shift+.148*glance+.12*r.photo+.055*smooth(.61,.89,s.p||0);
    for(const mesh of c.face)mesh.morphTargetInfluences[mesh.morphTargetDictionary.smile]=smile;
    if(c.skin){
       const slot=c.skin.morphTargetDictionary,weight=c.skin.morphTargetInfluences;
       weight[slot.grasp]=s.place.seated?.087:.216-.136*r.hold;
       if(slot.pilotGrip!==undefined)weight[slot.pilotGrip]=.282*r.hold
    }
 }
 function reach(c,n,dx,dy,dz,side,up,back,rot,amount){
    // Intersection of the two reach spheres, with an independent elbow
    // pole. Never scale an arm to make a distant palm appear reachable.
    const b=c.b,upper=b[n],lower=b[n+1],wrist=b[n+2];
    const A=lower.position.length(),B=wrist.position.length();
    // Hip and chest breadth can be changed without replacing the person.
    // Invert the live linear transform before solving the elbow circle.
    parentQ.copy(c.chest).invert();
    aim.set(dx,dy,dz).sub(b[0].position).divide(b[0].scale).sub(b[1].position)
       .applyQuaternion(parentQ).divide(b[1].scale).sub(upper.position);
    const d=cap(aim.length(),abs(A-B)+.0001,A+B-.000046);
    aim.normalize();pole.set(side,up,back).divide(b[0].scale).applyQuaternion(parentQ).divide(b[1].scale);
    pole.addScaledVector(aim,-aim.dot(pole)).normalize();
    const u=(d*d+A*A-B*B)/(2*d),v=Math.sqrt(max(0,A*A-u*u));
    arm.copy(aim).multiplyScalar(u).addScaledVector(pole,v);
    fore.copy(aim).multiplyScalar(d).sub(arm);
    aQ.setFromUnitVectors(work.copy(lower.position).normalize(),arm.normalize());
    bQ.setFromUnitVectors(work.copy(wrist.position).normalize(),fore.normalize());
    // Pronate through the forearm. Putting the whole turn on the
    // wrist collapses the ring of weighted skin above the palm.
    cQ.copy(bQ).invert().multiply(parentQ).multiply(rot);
    const roll=wrap(2*atan2(cQ.y,cQ.w));
    aQ.multiply(angles(cQ,0,.294*roll,0));
    bQ.multiply(angles(cQ,0,.762*roll,0));
    upper.quaternion.slerp(aQ,amount);
    cQ.copy(aQ).invert().multiply(bQ);lower.quaternion.slerp(cQ,amount);
    cQ.copy(bQ).invert().multiply(parentQ).multiply(rot);wrist.quaternion.slerp(cQ,amount)
 }
 function project(N,depth,remap,data,index,start,end,read){
    let separation=-2;

       for(let j=start;j<end;j+=3){
          const a=remap[index[j]]-1,u=remap[index[j+1]]-1,w=remap[index[j+2]]-1;
          if(a<0||u<0||w<0)continue;
          const x=data[a],y=data[a+1],ux=data[u]-x,uy=data[u+1]-y,wx=data[w]-x,wy=data[w+1]-y;
          const h=ux*wy-wx*uy;if(abs(h)<1e-7)continue;
          const left=max(0,Math.ceil(x+min(0,ux,wx))),right=min(N-1,Math.floor(x+max(0,ux,wx)));
          const bot=max(0,Math.ceil(y+min(0,uy,wy))),top=min(N-1,Math.floor(y+max(0,uy,wy)));
          for(let row=bot;row<=top;row++)for(let col=left;col<=right;col++){
             const s=((col-x)*wy-(row-y)*wx)/h,t=(ux*(row-y)-uy*(col-x))/h;
             if(s<0||t<0||s+t>1)continue;
             const d=data[a+2]*(1-s-t)+data[u+2]*s+data[w+2]*t,idx=row*N+col;
             if(read)separation=max(separation,depth[idx]-d);
             else depth[idx]=max(depth[idx],d)
          }
       }
    return separation
 }
 function restHand(c,j,lift){
    const {male,b}=c,h=j?-1:1;
    const u=h*(male?.135:.136)*b[0].scale.x+b[0].position.x;
    const y=b[0].position.y+(male?.161:.146)+lift;
    const z=(male?.147:.126)+(c.i===j?.012:-.005);
    angles(handQ,.074,-h*.148,0);
    handQ.multiply(angles(cQ,0,0,h*1.47)).multiply(angles(cQ,-PI/2,0,0));
    reach(c,4+j*6,u,y,z,h*.821,-1.23,-.709,handQ,1)
 }
 function fitLap(c){
    const {a,b,skin,uniform}=c;
    if(!skin||!uniform)return;
    const cloth=uniform.geometry;
    const version=cloth.index.version;
    const width=b[0].scale.x+b[1].scale.x*3+b[1].scale.z*5;
    if(c.fitted===version&&c.width===width&&c.form===cloth)return;
    c.fitted=version;c.width=width;c.form=cloth;
    const slot=skin.morphTargetDictionary.pilotGrip;
    const saved=skin.morphTargetInfluences[slot];
    if(slot!==undefined)skin.morphTargetInfluences[slot]=0;
    restHand(c,0,0);restHand(c,1,0);
    a.root.updateMatrixWorld(true);
    // Cast the two palm footprints onto the worn garment, in the current
    // scale, after the dynamic pleats have wrapped both thighs. Inactive
    // outfit cuts can share this buffer, but are outside the draw range.
    const N=168,depth=new Float32Array(N*N);depth.fill(-2);
    const data=new Float32Array(7800*3),p=v();
    for(const group of [0,6,12]){
       const m=group?skin:uniform,g=m.geometry,attr=g.attributes;
       const ref=attr.skinIndex,remap=new Uint16Array(ref.count);
       let len=0;
       const start=g.drawRange.start,finish=min(start+g.drawRange.count,g.index.count);
       for(let i=start;i<finish;i++){
           const n=g.index.array[i];
           if(remap[n])continue;
           const joint=ref.getX(n);
           if(group?joint!==group:joint!==0&&joint!==7&&joint!==13)continue;
           m.getVertexPosition(n,p);
           if(p.y<.285||p.y>.816||p.z<-.051||p.z>.48||len+4>data.length)continue;
           remap[n]=len+1;
           data[len++]=N*.5+334*p.x;data[len++]=395*p.z;data[len++]=p.y
       }
       const overlap=project(N,depth,remap,data,g.index.array,start,finish,group!==0);
       if(group)c.lift[group===6?0:1]=cap(overlap+.0064,-.079,.065)
    }
    if(slot!==undefined)skin.morphTargetInfluences[slot]=saved
 }

 // Project the two real contact surfaces into a small, palm-sized grid at
 // fitting time. Opposing thumbs and bent fingers need different clearance
 // on each character. A fixed wrist spacing leaves daylight or an overlap.
 // The result is a single cached distance; no mesh readback during casting.
 function spacing(r){
    const c0=r.actors[0],c1=r.actors[1];
    const signature=c=>c.M+2*c.b[0].scale.x+5*c.b[1].scale.x+9*c.b[1].scale.z;
    const v0=signature(c0),v1=signature(c1);
    if(r.first===c0&&r.second===c1&&r.width0===v0&&r.width1===v1)return r.gap;
    r.first=c0;r.second=c1;r.width0=v0;r.width1=v1;
    r.gap=c0.male?.064:.046;
    if(!c0.skin||!c1.skin)return r.gap;
    const N=144,depth=new Float32Array(N*N);depth.fill(-2);
    const m=new T.Matrix4(),chest=new T.Matrix4(),rot=new T.Matrix4();
    const p=v(),q=v(),data=new Float32Array(2048*3);
    let separation=0;
    for(const c of [c0,c1]){
       const {skin,b,k,M,i,side}=c,g=skin.geometry,{skinIndex,position}=g.attributes;
       const n=i?12:6,bind=skin.skeleton.boneInverses[n];
       if(!bind||!skinIndex||!g.index||!g.morphTargetsRelative)return r.gap;
       const maps=g.morphAttributes.position,dict=skin.morphTargetDictionary;
       const grip=maps[dict.pilotGrip],shut=maps[dict.grasp];
       // Project in the shoulder basis with both scale transforms in
       // their real order. Translation is the desired common hand point.
       m.makeRotationX(relax).multiply(rot.makeRotationY(side)).scale(b[0].scale);
       chest.makeRotationFromEuler(turn.set(.019,k*.157,-k*.072,'YXZ'));
       m.multiply(chest).scale(b[1].scale).multiply(chest.invert());
       m.multiply(rot.makeRotationY(-side)).multiply(rot.makeRotationX(-relax)).multiply(rot.makeRotationZ(k*curl)).multiply(rot.makeRotationY(PI/2));
       const remap=new Uint16Array(position.count);
       let length=0;
       for(let j=0;j<position.count;j++)if(skinIndex.getX(j)===n){
          if(length+4>=data.length)return r.gap;
          p.fromBufferAttribute(position,j);
          if(grip)p.addScaledVector(q.fromBufferAttribute(grip,j),.282);
          if(shut)p.addScaledVector(q.fromBufferAttribute(shut,j),.08);
          p.applyMatrix4(bind).applyMatrix4(m).multiplyScalar(M);
          remap[j]=length+1;
          data[length++]=N*.5+540*(p.x-k*claspRadius);
          data[length++]=N*.5+540*(p.y+.064);
          data[length++]=p.z
       }
       separation=project(N,depth,remap,data,g.index.array,0,g.index.count,!!i);
    }
    if(separation>.042&&separation<.184)r.gap=(separation+.0047)*.5;
    return r.gap
 }

 function act(c,r,s,t){
    const {b,k,side,i,M}=c,seat=s.place.seated;
    for(let j=0;j<2;j++){
       const n=4+j*6,h=j?-1:1,inside=i===j,sw=r.wave*(!inside?1:0);
       const arm=b[n],elbow=b[n+1],wrist=b[n+2];
       const stir=sin(1.772*t+2.08*i+1.32*j);
       arm.rotation.set(.043+.024*stir,-h*.063,h*(.206+.012*c.breath));
       elbow.rotation.set(-.399-.051*stir,.026*h,-.048*h);
       wrist.rotation.set(.036*stir,h*.153,.024*h);
       if(seat)restHand(c,j,c.lift[j]+.003*r.hold);
       if(inside&&r.hold>.00001){
          const delta=claspRadius;
          const x=k*(c.half-delta);
          const sep=spacing(r);
          const z=(seat?.155:.108)-c.drift-k*sep*cos(relax);
          const level=seat?s.place.poses[i][1]+.341:s.place.poses[i][1]+1.031;
          const y=level+.024-k*sep*sin(relax)+.007*sin(t*1.292)+.013*r.look;
          angles(handQ,0,PI/2,0);
          handQ.premultiply(angles(cQ,0,0,k*curl));
          handQ.premultiply(angles(cQ,-relax,0,0));
          handQ.premultiply(angles(cQ,0,-side,0));
          reach(c,n,(x*cos(side)-z*sin(side))/M,(y-c.y)/M,(x*sin(side)+z*cos(side))/M,
               k*.694,-1.24,-.81,handQ,r.hold)
       }
       if(sw>.00001){
          // A small wave is on the outside of the portrait. The inner
          // hand remains joined, with the face and hat unobstructed.
          const f=sin(t*4.127+i*2.771);
          angles(aQ,-.472-.091*f,-.193*h,h*(1.133+.127*c.shift),'XYZ');
          angles(bQ,-.424,.154*h,h*(1.577+.136*stir),'XYZ');
          angles(cQ,-.117,h*1.041,h*(.247*f+.175),'XYZ');
          arm.quaternion.slerp(aQ,sw);elbow.quaternion.slerp(bQ,sw);wrist.quaternion.slerp(cQ,sw)
       }
    }
 }
 function cast(s,now){
    const r=sessions.get(s)||make(s),id=s.place.id,e=s.elapsed;
    const t=Number.isFinite(s.time)?s.time:now,pose=s.poseId||0;
    const dt=t-r.last,blend=dt>=0&&dt<.3?1-exp(-7.85*dt):1;r.last=t;
    const pair=!!s.paired;
    const detail=id===1&&s.view===2||id===2&&s.view>=3||id===4&&s.view===3;
    const progress=e>=0?s.p:0;
    const joint=id===1?pulse(2.36,3.84,5.14,6.777,e):id===2?pulse(1.74,3.868,5.53,7.461,e):
       id===3?pulse(.54,1.906,3.116,5.28,e):pulse(3.816,5.398,6.755,8.279,e);
    const pause=e-(s.place.duration||16);
    const after=smooth(1.74,3.71,pause)*smooth(.21,.925,sin(pause*.714));
    const finale=max(pulse(.664,.797,.879,1.046,progress),after);
    const hold=pair?(pose===1?1:s.place.seated?0:smooth(.54,2.61,e)):0;
    const look=pair?(pose===1?1:pose===2?0:max(joint,finale)):0;
    const snap=pair&&pose===2&&!detail;
    const photo=snap?1:smooth(.892,1,progress)*.743;
    // Ease the reach as well as its target. A button press must not
    // throw the wrist across the table in the first frame.
    r.contact=mix(r.contact??hold,hold,blend);
    r.turnTo=mix(r.turnTo??look,look,blend);
    r.raise=mix(r.raise??+snap,+snap,blend);
    r.hold=pair?mix(r.hold??hold,r.contact,blend):0;
    r.look=pair?mix(r.look??look,r.turnTo,blend):0;
    r.wave=mix(r.wave??+snap,r.raise,blend);r.photo=mix(r.photo??photo,photo,blend);
    const sh=r.shadows.o;sh.count=0;
    for(let i=0;i<2;i++){
       // A playerSlot103 keeps its root but may replace every bone and mesh.
       const a=partnerModels[i];
       if(r.actors[i].a!==a||r.actors[i].b!==a.bones||r.actors[i].hip!==a.bones[0])
          r.actors[i]=load(a);
       const c=r.actors[i];c.b=a.bones;
       if(!pair&&s.seat!==i){c.a.root.visible=false;continue}
       stance(r,c,s,id,t,i)
    }
    for(let i=0;i<2;i++){
       if(!pair&&s.seat!==i)continue;
       const c=r.actors[i];
       gaze(c,r.actors[1-i],r,s,t);
       if(s.place.seated)fitLap(c);
       act(c,r,s,t)
    }
    sh.instanceMatrix.needsUpdate=true;sh.visible=sh.count>0
 }
 function free(s){
    const r=sessions.get(s);
    if(!r)return;
    r.shadows.release();
    for(const c of r.actors)c.a.root.visible=false;
    sessions.delete(s)
 }
 return {cast,free}
})();
