// Motor coaches, local +Z forward. All coordinates below are in the driver's
// deck frame. Only the near people pool owns skeletons, never the fleet.
const CabinCrew10=(()=>{
 'use strict';
 const {sin,cos,min,max,abs,sqrt}=Math;
 let level=1;
 if(typeof detailCallbacks!=='undefined')detailCallbacks.push((_,q)=>{level=q===0?0:q===1?1:2});
 const dir=new V(),pole=new V(),target=new V(),start=new V();
 const parent=new T.Quaternion(),inverse=new T.Quaternion(),line=new V(),lower=new V();
 // Resolve both links in the operator's own coordinates, including the real
 // bone offsets. A bend pole in world space would flip arms on return trips.
 function reach(a,b,end,q,x,y,z,extra){
   const l=b.position.length(),r=end.position.length()+extra;
   dir.subVectors(target,start);
   const span=max(abs(l-r)+.0001,min(l+r-.0001,dir.length()));
   dir.normalize();
   const u=(l*l-r*r+span*span)/(2*span);
   pole.set(x,y,z);pole.addScaledVector(dir,-dir.dot(pole)).normalize();
   pole.multiplyScalar(sqrt(max(0,l*l-u*u))).addScaledVector(dir,u);
   lower.copy(dir).multiplyScalar(span).sub(pole);
   inverse.copy(q).invert();
   a.quaternion.setFromUnitVectors(line.copy(b.position).normalize(),pole.normalize().applyQuaternion(inverse));
   inverse.premultiply(parent.copy(a.quaternion).invert());
   b.quaternion.setFromUnitVectors(line.copy(end.position).normalize(),lower.normalize().applyQuaternion(inverse))
 }
 const upper=new T.Quaternion(),hand=new T.Quaternion();
 // The point 75 mm past the wrist is the closed grip, not the wrist itself.
 function steer(actor,t,turn,rimY,rimZ,radius,tilt,deck,reachZ){
   const bones=actor.bones,[hip,chest,neck,head]=bones,s=actor.root.scale.x;
   chest.rotation.set(.054+.011*sin(t*1.692),.013*sin(t*.713),-.013*turn);
   head.rotation.y+=turn*.196;
   neck.rotation.x-=.023;
   if(actor.grip)actor.grip.morphTargetInfluences[3]=.98;
   upper.multiplyQuaternions(hip.quaternion,chest.quaternion);
   for(let i=0;i<2;i++){
     const j=4+i*6,k=i?-1:1,a=bones[j],b=bones[j+1],w=bones[j+2];
     const angle=turn+k*.218;
     const y=k*radius*sin(angle);
     start.copy(a.position).applyQuaternion(chest.quaternion).add(chest.position).applyQuaternion(hip.quaternion).add(hip.position);
     target.set(k*radius*cos(angle),rimY+y*cos(tilt),rimZ+y*sin(tilt)).multiplyScalar(1/s).add(hip.position);
     reach(a,b,w,upper,k*.69,-1,-.235,.075);
     w.rotation.set(0,k*.23,0);
   }
   feet(actor,deck,reachZ,true)
 }
 function feet(actor,deck,reachZ,driving=false,steps=null){
   if(deck==null)return;
   const bones=actor.bones,hip=bones[0],s=actor.root.scale.x;
   for(let i=0;i<2;i++){
     const k=i?-1:1,j=7+i*6,thigh=bones[j],knee=bones[j+1],foot=bones[j+2];
     start.copy(thigh.position).applyQuaternion(hip.quaternion).add(hip.position);
     // A doorstep can lie under just one shoe. Each keyed ankle has
     // an independent heel level and reach, in the actor's metre frame.
     const step=steps?.[i];
     target.set(k*.143/s,(step?.y??deck)/s+.097,((step?.z??reachZ)+(i?.027:-.02))/s).add(hip.position);
     reach(thigh,knee,foot,hip.quaternion,k*.083,.73,1,0);
     foot.quaternion.copy(inverse).premultiply(hand.copy(knee.quaternion).invert());
     foot.rotateY(k*.07);foot.rotateX(driving?-.12:-.011)
   }
 }
 // Reuse each garment/skin buffer. In closed road vehicles only, the opaque
 // belt and door shells permanently occlude the lower legs. Skip those faces.
 const cuts=new WeakMap();
 function behindDoor(mesh){
   const g=mesh.geometry,idx=g.index;
   if(!idx||!g.attributes.skinIndex)return;
   let indices=cuts.get(idx);
   if(!indices){
     const pos=g.attributes.position,bones=g.attributes.skinIndex,keep=[];
     const visible=i=>pos.getY(i)>.874||bones.getX(i)===6||bones.getX(i)===12;
     for(let i=0;i<idx.count;i+=3){
       const a=idx.array[i],b=idx.array[i+1],c=idx.array[i+2];
       if(visible(a)||visible(b)||visible(c))keep.push(a,b,c)
     }
     indices=new T.Uint16BufferAttribute(keep,1);cuts.set(idx,indices)
   }
   const local=new T.BufferGeometry();
   for(const k in g.attributes)local.setAttribute(k,g.attributes[k]);
   local.morphAttributes=g.morphAttributes;local.morphTargetsRelative=g.morphTargetsRelative;
   local.setIndex(indices);mesh.geometry=local
 }
 function create(type,driver,road){
   const a=makeActor(type,null,driver?'driver':'visitor');
   a.root.name=driver?'驾驶员 · '+type:'随车旅客 · '+type;
   a.root.traverse(o=>{
     if(!o.isMesh)return;
     o.userData.cabinActor=true;
     if(driver&&o.name.endsWith(' · skin'))a.grip=o;
     if(road&&o.isSkinnedMesh)behindDoor(o)
   });
   return a
 }
 // The avatar's first-person camera socket stays independent of the seat
 // cushion. Apply the vehicle pitch to both the cushion and the avatar.
 function passenger(a,t,p,x,y,z,floor){
   const pitch=p.pitch||0,h=y-.396*a.scale;
   const forward=z*cos(pitch)-h*sin(pitch);
   a.root.position.set(p.x-x*p.c+forward*p.s,p.y+h*cos(pitch)+z*sin(pitch),p.z-x*p.s-forward*p.c);
   a.root.rotation.set(-pitch,Math.PI-p.yaw,0,'YXZ');a.pose(t,0,false,'休息');
   feet(a,floor-y-.094*a.scale,.391)
 }
 // A seat is [local X, sitting surface Y, local Z, optional scale].
 // Driver includes [wheel Y, Z, radius, rake, heel floor Y, pedal Z].
 function sit(a,g,seat,t,turn,driver){
   if(a.root.parent!==g)g.add(a.root);
   const [x,y,z,s=a.scale]=seat;
   const hipY=y+.094*s;
   a.root.scale.setScalar(s);
   a.root.position.set(x,hipY-.49*s,z);
   a.root.visible=true;
   a.pose(t,0,false,'休息',driver?-.012:.015+.061*sin(t*.49));
   if(driver){
     steer(a,t,turn,seat[4]-hipY,seat[5]-z,seat[6],seat[7],seat[8]-hipY,seat[9]-z)
   }else{
     if(seat[4]!=null)feet(a,seat[4]-hipY,.391);
     const b=a.bones;b[3].rotation.y+=Math.sign(x)*(.246+.141*cos(t*.47));
     for(let i=4;i<=10;i+=6){
       b[i].rotation.x=-.388;b[i+1].rotation.x=-.945;
       b[i].rotation.z=(i===4?1:-1)*.092;b[i+1].rotation.z=(i===4?-1:1)*.31
     }
   }
 }
 // Candidates are offered by the existing vehicle cull. There is no extra
 // scan of towns or traffic. Sorting is bounded by the number of actors.
 function pool(type,road=false){
   const order=[],crew=[],riders=[];
   const drivers=road?[2,3,5]:[1,2,2],radius=road?[17,24,31]:[24,33,40];
   let n=0,q=1,limit=0,range=0;
   function begin(quality=level){
      q=quality===0?0:quality===1?1:2;n=0;
      limit=drivers[q];range=radius[q]**2
   }
   function add(g,seats,d,turn,id){
     if(d>=range)return;
     let i=n;
     while(i&&d<order[i-1].d)i--;
     if(i>=limit)return;
     if(n<limit)n++;
     const a=order[n-1]||(order[n-1]={});
     for(let j=n-1;j>i;j--)order[j]=order[j-1];
     order[i]=a;a.g=g;a.d=d;a.id=id;a.seats=seats;a.turn=turn
   }
   function end(t){
     if(typeof makeActor!=='function')return;
     // Reserve existing drivers before reassigning any free skeleton. Two
     // passing vehicles can trade distance rank without trading faces.
     for(const a of crew)a.root.visible=false;
     for(let i=0;i<n;i++){
       const c=order[i];c.actor=null;
       for(const a of crew)if(a.owner===c.id){c.actor=a;a.root.visible=true;break}
     }
     let people=0;
     for(let i=0;i<n;i++){
       const {g,d,seats,id,turn,actor}=order[i];
       let a=actor;
       if(!a)for(const other of crew)if(!other.root.visible){a=other;break}
       if(!a){
         a=create(crew.length%2?(type==='coach'?'host':'coach'):type,true,road);
         a.offset=crew.length*2.19;crew.push(a)
       }
       a.owner=id;
       let frame=g;
       if(road){
         frame=a.vehicle;
         if(!frame){frame=a.vehicle=new T.Group();frame.name='街区车厢';g.add(frame)}
         frame.position.set(id.x,id.y+.005,id.z);
         frame.rotation.set(id.pitch||0,Math.atan2(id.tx,id.tz),id.roll||0,'YXZ')
       }
       sit(a,frame,seats[0],t+a.offset,turn,true);
       if(d>(road?range*.47:range*.54)||people>=(q===2?2:1))continue;
       for(let k=1;k<seats.length&&people<(q===2?2:1);k++){
         const b=riders[people]||(riders[people]=create(people?'coach':type==='coach'?'host':'guide',false,road));
         sit(b,frame,seats[k],t+2.73+people*1.13,0,false);people++
       }
     }
     for(let i=people;i<riders.length;i++)riders[i].root.visible=false
   }
   begin();return {begin,add,end}
 }
 // Both blades lie against the actual raked windscreen, only on +Z.
 function blades(m,w,y,z,slope,c,mat){
   for(const k of [-1,1]){
     const x=w*k*.496;
     const p=(a,b,d=0)=>[x+a*w,y+b,z-b*slope+d];
     m.pole(p(.288,0),p(.288,0,.039),.028,c,mat,9);
     m.pole(p(.288,.004,.031),p(.092,.111,.025),.014,c,mat,7);
     m.pole(p(.092,.111,.025),p(-.073,.152,.009),.012,c,mat,7);
     m.pole(p(-.426,.198),p(.332,.109),.012,c,mat,7);
     m.pole(p(-.229,.177,.013),p(.143,.133,.013),.008,c,mat,6)
   }
 }
 // One unlit brake overlay per detailed vehicle, shared geometry
 // across the fleet. White emitters stay exclusively on the nose.
 const red=new T.MeshBasicMaterial({color:new T.Color(2.8,.054,.019)});
 function stopLamp(g,y,z,width,span,low){
   const f=R8.group('制动灯组',g),m=R8.model(f,false);
   m.panel(0,y,z,width,.044,.021,0xffffff,red);
   for(let k of [-1,1])m.panel(k*span,low[0],low[1],low[2],low[3],.018,0xffffff,red);
   m.end();f.visible=false
 }
 function wheel(g,m,s,c,mat){
   const [x,y,z,,h,f,r,tilt,deck,pedal]=s;
   m.pole([x,h-.332,f+.179],[x,h,f],.042,c,mat,10);
   for(let k of [-1,1])m.panel(x+k*.141,deck+.034,pedal+.079,.097,.022,.149,0x2c3136,mat,0,[-.235,0,0]);
   m.panel(x,h-.048,f+.216,.494,.168,.166,c,mat,.034);
   m.panel(x,h-.016,f+.129,.295,.071,.011,0x58b7cc,R8.luminous);
   for(let j=-2;j<=2;j++)m.panel(x+j*.05,h-.01,f+.121,.022,.015,.007,0xdbf7e5,R8.luminous);
   const hub=R8.group('方向盘',g,x,h,f),rim=R8.model(hub,false);
   hub.rotation.x=tilt;
   rim.hoop(0,0,0,r,.017,0x19252c,mat,'z',24);
   for(let k of [-1,1])rim.pole([0,0,0],[k*r,0,0],.017,0xaab9b7,mat,8);
   rim.pole([0,0,0],[0,-r,0],.018,c,mat,8);
   rim.pole([0,0,-.028],[0,0,.029],.062,c,mat,13);
   rim.pole([0,0,-.03],[0,0,-.028],.021,0xe2bc70,mat,10);
   rim.end()
 }
 // Use one Phong variant without environment captures. Near normal incidence
 // stays clear. At the fleet LOD boundary the outside view fades to tint.
 function laminate(mat,road=false){
   mat.customProgramCacheKey=()=>'coach-glass-10';
   mat.onBeforeCompile=shader=>{
     shader.uniforms.glassNight10=nightMix;
     shader.uniforms.glassReach10={value:road?19:29};
     shader.fragmentShader='uniform float glassNight10,glassReach10;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 view10=normalize(vViewPosition);
       float edge10=pow(1.-abs(dot(normal,view10)),2.);
       vec3 refl10=inverseTransformDirection(reflect(-view10,normal),viewMatrix);
       float far10=smoothstep(glassReach10*.57,glassReach10*1.32,length(vViewPosition));
       vec3 tint10=mix(vec3(.075,.148,.178),vec3(.56,.76,.89),smoothstep(.03,.76,refl10.y));
       outgoingLight=mix(outgoingLight,tint10*(1.-.78*glassNight10),.39+.41*edge10);
       outgoingLight=mix(outgoingLight,vec3(.061,.123,.155)*(1.-.7*glassNight10),far10*.65);
       diffuseColor.a=mix(.112+.398*edge10,.799,far10);
       #include <opaque_fragment>`)
   };
   return mat
 }
 return {pool,feet,blades,stopLamp,wheel,steer,passenger,laminate}
})();
