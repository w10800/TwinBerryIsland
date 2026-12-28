// Distance-driven gait for non-player pedestrians. The host still owns
// the position, yaw, costume, interactions and collisions. A detailed rig
// and its instanced stand-in share the same feet and joint trajectories.
const Pedestrian10=(()=>{
 'use strict';
 const {abs,min,max,hypot,cos,sin,PI,atan2,acos,sqrt,exp,floor}=Math,tau=2*PI;
 const clip=(x,a,b)=>max(a,min(b,x)),mix=(a,b,k)=>a+(b-a)*k;
 const S=t=>t*t*(3-2*t),ease=(a,b,x)=>S(clip((x-a)/(b-a),0,1));
 const phase=t=>t-floor(t);
 const keys=['guide','ranger','host','coach'];
 const figure=keys.map(key=>{
    const j=casts[key].joints,A=j[7],B=j[8],C=j[9];
    const u=B[2]-A[2],v=C[2]-B[2],w=A[1]-B[1],h=B[1]-C[1];
    return {key,pelvis:j[0][1],raise:A[1]-j[0][1],x:A[0],z:A[2],ankle:C[1],
       a:hypot(w,u),b:hypot(h,v),restA:atan2(-u,w),restB:atan2(-v,h)}
 });
 const style=type=>max(0,keys.indexOf(type));
 // Measure the ground beneath a *shoe*, not along the body capsule
 // touching a chair. Reject a table edge or the start of a stair riser.
 function footPlane(x,z,h){
    const y=supportAt(x,z,h,.058);
    return Number.isFinite(y)&&abs(y-h)<.157?y:h
 }
 function prepare(holder,key){
    const r=holder.pedestrian10||(holder.pedestrian10={feet:[{},{}],last:-1e6});
    if(r.key!==key){r.key=key;r.last=-1e6}
    return r
 }
 // Phase 0..0.58 is support. In this part the foot moves precisely one
 // stride backwards relative to the body per cycle. A cubic return has
 // zero world speed at transfer and a small toe-off and heel strike.
 function pose(holder,key,t,x,y,z,yaw,scale,kind,seed,speed,seat=0,sitting=seat?1:0,close=true){
    const r=prepare(holder,key),m=figure[kind];
    if(t===r.last&&x===r.x&&y===r.y&&z===r.z&&yaw===r.a&&scale===r.scale&&seat===r.lastSeat)return r;
    r.lastSeat=seat;
    const dt=t-r.last,continuous=dt>0&&dt<=.271;
    const d=continuous?hypot(x-r.x,z-r.z):0;
    const enter=!continuous||d>.661;
    const h=enter?1:1-exp(-12.44*dt);
    const v=clip(enter?speed:d/dt,0,2.12);
    const stride=.912+.154*seed+.106*min(1,v);
    if(enter){
       r.g=phase(seed*.763+t*(.678+seed*.151));
       r.walk=ease(.019,.621,v)
    }else{
       r.g=phase(r.g+min(d,dt*2.212)/(scale*stride));
       r.walk+=h*(ease(.019,.621,v)-r.walk)
    }
    const chair=clip(sitting,0,1),w=r.walk*(1-chair);
    const cyc=tau*(r.g-.272);
    r.x=x;r.z=z;r.y=y;r.last=t;r.a=yaw;r.scale=scale;r.type=kind;
    r.cycle=cyc;r.weight=w;r.seat=chair;r.ankle=m.ankle;
    const idle=(1-w)*(1-chair);
    const wave=sin(t*(.862+.211*seed)+seed*41.77);
    const glance=sin(2.311*t+seed*9.44);
    const pause=phase(t/(5.872+4.769*seed)+seed);
    const scan=(ease(.114,.196,pause)-ease(.362,.473,pause))*(seed>.5?-1:1);
    r.turn=(.114*wave+.272*scan+.022*glance)*(1-.67*w);
    r.nod=(.028*glance+.068*scan)*(1-.486*w);
    r.hipX=.014*idle*wave+.012*w*cos(cyc);
    r.bob=.0031*sin(2.216*t+seed*21.896);
    const sy=sin(yaw),cy=cos(yaw),L=m.a+m.b-.0024;
    let pelvis=m.pelvis-.0145+r.bob*(1-w)-.0098*w*sin(cyc)**2;
    const rest=seat/scale+.088;
    for(let i=0;i<2;i++){
       const f=r.feet[i],side=i?-1:1,u=phase(r.g+.5*i),p=clip((u-.581)/.419,0,1);
       const dz=.2905-u+S(p);
       const toe=ease(.361,.582,u)*(1-ease(.578,.852,u));
       const lift=(.052+.029*seed)*sin(p*PI)**2*w;
       const heel=1-ease(.01,.123,u)+ease(.894,.999,u);
       const angle=(.281*toe-.122*heel)*w;
       const fore=m.z+dz*stride*w+(1-w)*(.025*side-.003);
       const stand=side>0?.375+.024*seed:.397-.056*seed;
       const az=mix(fore,stand,chair);
       const ax=side*m.x+r.hipX;
       const gx=x+scale*(cy*ax+sy*(az+.048)),gz=z+scale*(-sy*ax+cy*(az+.048));
       const terrain=close?footPlane(gx,gz,y):y;
       const floor=(terrain-y)/scale;
       // Local shoe bounds match the sole designed in wardrobe.js:
       // y = 7 mm, heel z = -65 mm, toe z = +187 mm.
       const ankle=(m.ankle-.006)*cos(angle)+max(.185*sin(angle),-.064*sin(angle));
       f.x=gx;f.z=gz;f.h=terrain;f.angle=angle;f.front=az;
       f.y=floor+ankle+lift;f.roll=side*.039;
       const reach=max(0,L*L-(az-m.z)**2);
       if(chair<.01)pelvis=min(pelvis,f.y+sqrt(reach)-m.raise)
    }
    // Start standing by moving the centre of mass over the feet. Keep
    // both feet down while lowering onto the cushion, never through it.
    r.hip=mix(pelvis,rest,chair);
    for(let f of r.feet){
       const dx=f.front-m.z,dy=r.hip+m.raise-f.y;
       const length=hypot(dx,dy);
       if(length>L)f.y=r.hip+m.raise-sqrt(max(.0001,L*L-dx*dx));
       const A=r.hip+m.raise-f.y;
       const k=acos(clip((A*A+dx*dx-m.a*m.a-m.b*m.b)/(2*m.a*m.b),-.9999,.99999));
       f.hipAngle=atan2(-dx,A)-atan2(m.b*sin(k),m.a+m.b*cos(k));
       f.shinAngle=f.hipAngle+k;
       f.kneeY=r.hip+m.raise-m.a*cos(f.hipAngle);
       f.kneeZ=m.z-m.a*sin(f.hipAngle);
       f.clear=max(0,(f.y-(m.ankle-.006)*cos(f.angle)+.052*sin(-f.angle))*scale+y-f.h)
    }
    r.swing=sin(cyc)*w;
    r.rest=(.5+.5*wave)*idle;
    return r
 }
 function sync(a,r){
    a.root.userData.pedestrianCycle10=r.cycle;
    a.root.position.set(r.x,r.y,r.z);a.root.rotation.y=r.a;
    a.root.scale.setScalar(r.scale)
 }
 function finish(a,r,head=true,hands=true){
    const b=a.bones,m=figure[r.type],hip=b[0];
    // Actor.pose keeps breathing, eye movement, speech, garments and
    // social gestures. Change only load transfer and the matched joints.
    hip.position.x=r.hipX;hip.position.y=r.hip;hip.rotation.set(0,0,0);
    if(head){
       b[2].rotation.y+=r.turn*.362;b[3].rotation.y+=r.turn*.638;
       b[3].rotation.x+=r.nod
    }
    b[1].rotation.x+=.186*(4*r.seat*(1-r.seat));
    b[1].rotation.z+=.018*r.rest;
    for(let i=0;i<2;i++){
       const f=r.feet[i],idx=7+i*6;
       b[idx].rotation.set(f.hipAngle-m.restA,0,0);
       b[idx+1].rotation.set(f.shinAngle-f.hipAngle+m.restA-m.restB,0,0);
       b[idx+2].rotation.set(f.angle-f.shinAngle+m.restB,f.roll,0,'XYZ');
       // A quiet counter gesture or shifting a hand across the waist.
       if(hands&&r.rest>.08){
          const s=i?-1:1,factor=i?.28:.74;
          b[idx-3].rotation.x+=factor*.142*r.rest;
          b[idx-2].rotation.x-=factor*.616*r.rest;
          b[idx-2].rotation.z-=factor*s*.187*r.rest
       }
    }
 }
 // A single draw for soft support under each foot and diffuse occlusion
 // under the body. No offscreen render target or global material patch.
 function shadows(parent,count,label){
    const geo=new T.PlaneGeometry(1,1).rotateX(-PI/2);
    const coeff=new T.InstancedBufferAttribute(new Float32Array(3*count),1);
    geo.setAttribute('weight10',coeff);coeff.setUsage(T.DynamicDrawUsage);
    const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
       vertexShader:`attribute float weight10;varying float strength10;varying vec2 pad10;
         void main(){
            pad10=uv*2.-1.;strength10=weight10;
            gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
         }`,
       fragmentShader:`varying float strength10;varying vec2 pad10;
         void main(){
            float a=max(.0,1.-dot(pad10,pad10));
            gl_FragColor=vec4(.039,.03,.026,a*a*strength10);
         }`});
    const mesh=new T.InstancedMesh(geo,mat,count*3);
    mesh.name=label;mesh.count=0;mesh.renderOrder=-2;mesh.frustumCulled=false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(mesh);
    const matrix=new T.Matrix4(),size=new V();
    function stamp(x,y,z,a,w,d,q){
       if(mesh.count>=count*3)return;
       matrix.makeRotationY(a).scale(size.set(w,1,d)).setPosition(x,y,z);
       coeff.setX(mesh.count,q);mesh.setMatrixAt(mesh.count++,matrix)
    }
    function draw(r,ambient=true){
       const b=r.scale;
       if(ambient)stamp(r.x,r.y+.009,r.z,r.a,b*.958,b*.764,.201);
       for(const f of r.feet){
          stamp(f.x,f.h+.013,f.z,r.a+f.roll,.244*b+.686*f.clear,.453*b+.634*f.clear,.728*exp(-17.1*f.clear))
       }
    }
    function reset(){mesh.count=0}
    function flush(){mesh.visible=!!mesh.count;if(mesh.count)mesh.instanceMatrix.needsUpdate=coeff.needsUpdate=true}
    return {mesh,reset,draw,flush}
 }
 return {pose,sync,finish,style,shadows}
})();
