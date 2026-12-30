// 双莓岛 · 两岛医院 10.4. A site registers a deterministic floor schedule
// and static world OBBs. Detail callbacks never add actions or colliders.
const Hospital104=(()=>{
 const sites=[],staffPool=[],{PI,sin,cos,hypot,abs,min,max}=Math;
 const kit=HospitalKit104;
 let fillMat,shadow;
 function material(k){
  if(k==='oak')return R8.oak;
  if(k==='fabric')return R8.wool;
  if(k==='stone')return kit.finish('board');
  if(k==='light'){
   if(!fillMat){fillMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});fillMat.name='医院 · 暖光'}
   return fillMat
  }
  return kit.finish(k)
 }
 function groundShade(group,items){
  if(!items.length)return;
  if(!shadow){
   const map=R8.canvasTexture(64,64,p=>{
    const g=p.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'rgba(34,44,46,.32)');g.addColorStop(.57,'rgba(34,44,46,.19)');g.addColorStop(1,'rgba(34,44,46,0)');
    p.fillStyle=g;p.fillRect(0,0,64,64)
   },'医院 · 足影');
   shadow=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
   shadow.name='医院 · 足影'
  }
  const p=[],uv=[],ix=[];
  for(let [x,z,w,d,a] of items){
   const n=p.length/3;
   for(const [s,t] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
    p.push(x+s*w*cos(a)+t*d*sin(a),.026,z-s*w*sin(a)+t*d*cos(a));
    uv.push((1+s)/2,(1+t)/2)
   }
   ix.push(n,n+1,n+2,n,n+2,n+3)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  R8.draw(group,g,shadow,'器物 · 接触阴影',false)
 }
 function install(site){
  if(!site?.id||![site.x,site.y,site.z,site.angle??0].every(Number.isFinite))throw Error('缺少医院地块坐标');
  const previous=sites.find(s=>s.id===site.id);if(previous)return previous;
  const {x:X,y:Y,z:Z,angle=0,id}=site;
  const community=+site.variant===1,title=site.title||(community?'邻海社区医院':'海港综合医院');
  const C=cos(angle),S=sin(angle),base=Y+.096;
  const toWorld=(x,z)=>({x:X+x*C+z*S,z:Z-x*S+z*C});
  const local=(x,z)=>({x:(x-X)*C-(z-Z)*S,z:(x-X)*S+(z-Z)*C});
  const floors=HospitalPlan104(community),N=floors.length;
  const roof={id,index:N,number:N+1,name:community?'屋脊花园':'临海空中花园',
   description:'园路、休息椅和后侧设备检修区',h:N*4.2+.074,y:base+N*4.2+.074,
   tag:'RF',angle,toWorld,rooms:[],lifts:[],seats:[],walks:[],plant:[]};
  const play=HospitalPlay104(title,community,floors,roof);
  const root=R8.group(title,scene,X,base,Z,angle),actions=[],walls104=[],zones=[],staff=[];
  const entry={...toWorld(0,25),y:Y+.036,yaw:-angle,pitch:.025};
  const data={id,name:title,region:site.region||(community?'社区院区':'综合院区'),category:'医院',...entry,
   description:community?'走近木拱下的门厅，从家庭中心可到短住病区。':'急诊和门诊分设入口，客梯连通影像、监护和住院部。',
   levels:N};
  function area(label,F=null){
   const y=F?F.y:base,cmd=[],signs=[],props=[],spots=[],crew=[];
   const group={label,F,render:null};
   const box=(x,y,z,w,h,d,c,m='paint',r=0,a=0)=>cmd.push(['panel',[x,y,z,w,h,d,c,m,r,a?[0,a,0]:null],7]);
   const pole=(p,q,r,c,m='paint',n=8)=>cmd.push(['pole',[p,q,r,c,m,n],4]);
   const face=(a,b,c,d,k,m='paint')=>cmd.push(['face',[a,b,c,d,k,m],5]);
   const sign=(...args)=>signs.push(args);
   function hit(x,z,w,d,b,t,kind='wall',a=0){
    const p=toWorld(x,z),r=block(p.x,p.z,w,d,(a+angle)*180/PI,y+b,y+t,kind);
    walls104.push(r);return r
   }
   function prop(name,x,z,a=0,h=0,solid=true){
    const [w,d,H]=kit.recipes[name];
    props.push({name,x,z,a,y:h+(F?.019:0)});
    if(solid){
     hit(x,z,w,d,h,h+H+.018,'fixture',a);
     if(h<.144)spots.push([x,z,w*.81,d*.83,a])
    }
   }
   function action(label,x,z,range,info,room){
    const p={...toWorld(x,z),y,label,range,info,room,floor:F.number,u:x,v:z};
    const a=R8.action(p.x,y,p.z,range,label,()=>play.visit(F,p),()=>abs(P.y-y)<.692,info.kind==='lift'?.754:.635);
    a.reach10=Interaction10.access;actions.push(p);return p
   }
   function plant(x,z,k,seed){
    hit(x,z,.638*k,.638*k,0,.718*k,'fixture');
    spots.push([x,z,.591*k,.567*k,0]);
    pole([x,.019,z],[x,.679*k,z],.306*k,0xd6b28b,'paint',14);
    pole([x,.625*k,z],[x,.697*k,z],.337*k,0xa2654a,'paint',14);
    for(let j=0;j<10;j++){
     const a=j*2.4+seed,h=(.834+.411*R8.hash(j+2,seed))*k;
     const A=[x,.632*k,z],U=[x+.294*k*sin(a),.681*k+.7*h,z+.294*k*cos(a)];
     const D=[x+.51*k*sin(a),.682*k+h*(.88+.37*(j%2)),z+.51*k*cos(a)];
     for(let b of [-1,1]){
      const V=[U[0]+b*.134*k*cos(a),U[1]-.034,U[2]-b*.134*k*sin(a)];
      face(A,U,D,V,b===1?0x648c62:0x819d6a,'oak')
     }
    }
   }
   function cabinet(x,z,w,style,a,seed){
    const c=cos(a),s=sin(a),oak=community?0xc4996c:0x8fa99f;
    const q=(u,y,v,W,H,D,t,m='paint')=>box(x+u*c+v*s,y,z-u*s+v*c,W,H,D,t,m,0,a);
    hit(x,z,w,.741,0,2.115,'fixture',a);
    q(0,1.054,-.288,w,2.108,.079,0x59726f);
    for(const j of [-1,1])q((w/2-.032)*j,1.063,.012,.065,2.088,.692,oak,'oak');
    if(style==='locker'){
     const m=Math.max(2,Math.round(w/.456));
     for(let i=0;i<m;i++){
      const u=(i+.5-m/2)*w/m;
      q(u,1.072,.054,w/m-.024,2.004,.57,i%2?0x90b9b5:0xe6decc);
      q(u+.1,1.005,.36,.026,.194,.043,0x314d53);
      for(let k=0;k<3;k++)q(u,1.729+k*.044,.346,.172,.012,.016,0x304850)
     }return
    }
    for(let j=0;j<=4;j++){
     const y=.093+j*.492;
     q(0,y,.028,w,.061,.71,oak,'oak');
     if(j===4)break;
     const m=Math.max(2,Math.floor(w/(/files|stock/.test(style)?.292:.612)));
     for(let i=0;i<m;i++){
      const u=(i+.5-m/2)*(w-.193)/m,pw=(w-.193)/m-.042;
      const k=(i+j+seed)%5,t=[0xc3d9d3,0xf4eadc,0xc78b6a,0x629894,0xe1b874][k];
      if(style==='linen'){
       for(let f=0;f<3;f++)q(u,y+.089+.121*f,.056,pw,.112,.499,f%2?0xbad9cd:0xf2eadb)
      }else{
       const h=.282+.11*R8.hash(i+seed,j);
       q(u,y+.032+h/2,.041,pw,h,.48,style==='cartons'?0xb98758:t);
       q(u,y+.037+h*.667,.287,pw*.691,.053,.012,0xfff8e3)
      }
     }
    }
   }
   function lobby(x,z,seed){
    // A suspended shoal over the central axis. Alternate lantern drops
    // mark the community dining room. Each suspension meets the slab.
    for(let i=-6;i<=6;i++){
     const u=x+i*.479,v=z+sin(i*.608)*.811,y=3.023+.39*cos(.61*i);
     pole([u,y,v],[u,3.954,v],.009,0xa8906c,'metal',5);
     if(community){
      pole([u,y-.179,v],[u,y+.176,v],.166,0xffd79b,'light',14);
      for(let j of [-1,1])pole([u,y+j*.173,v],[u,y+j*.191,v],.171,0x986741,'oak',14)
     }else{
      const A=[u-.314,y+.061,v],C=[u+.263,y-.115,v+.13];
      face(A,[u,y+.049,v-.244],C,[u,y-.06,v],i%3?0x419391:0xffcb71,'oak');
      face(A,[u,y-.06,v],C,[u,y+.093,v+.25],0xffe8b4,'light')
     }
    }
   }
   function tree(x,h,z,warm){
    pole([x,h,z],[x+.085,h+2.942,z-.126],.119,0x8a6348,'oak',9);
    for(let i=0;i<9;i++){
     const a=i*2.37+x,u=x+1.018*sin(a),v=z+1.026*cos(a),y=h+2.377+i*.256;
     pole([x+.043,h+1.341+i*.14,z-.084],[u,y,v],.067,0x91694c,'oak');
     const palette=warm?[0xb6783d,0x89894e,0xc5a05b,0xb6b367]:[0x345a47,0x497b57,0x638c62,0x799953];
     for(let k=0;k<5;k++){
      const t=k*2.49+i*.237,r=.61*R8.hash(i+7,k);
      const A=[u+r*cos(t),y+.631*R8.hash(k+2,i+4),v+r*sin(t)];
      const U=[A[0]-.638,A[1],A[2]],V=[A[0]+.638,A[1]+.22,A[2]];
      const N=[A[0],A[1]+.113,A[2]-.694],D=[A[0],A[1]-.11,A[2]+.709];
      const T=[A[0],A[1]+.696,A[2]],L=[A[0],A[1]-.531,A[2]];
      const ring=[U,D,V,N];
      for(let j=0;j<4;j++){
       const p=ring[j],b=ring[(j+1)%4],tint=palette[(i+j+k)%4];
       const mid=p.map((v,a)=>(b[a]+v)/2+(a===1?.087:0));
       face(T,p,mid,b,tint,'oak');face(L,b,mid,p,palette[k%2],'oak')
      }
     }
    }
   }
   function append(to,H){
    for(const [method,args,m] of cmd){
     if(method==='panel'||method==='bulb')args[1]+=H;
     else for(let i=0;i<(method==='face'?4:2);i++){args[i]=args[i].slice();args[i][1]+=H}
     to.commands.push([method,args,m])
    }
    for(const row of signs){row[1]+=H;to.sign(...row)}
    cmd.length=0;signs.length=0
   }
   function build(q){
    const g=R8.group(label,root,0,y-base,0),m=R8.model(g,!F||F.tag==='RF');
    for(const [name,params,j] of cmd){
     const a=params.slice();a[j]=material(a[j]);m[name](...a)
    }
    m.end();kit.board(g,signs,q===0);
    groundShade(g,spots);
    const select=kit.instance(g,props,community?1:0,q);
    group.render={g,select}
   }
   function show(wanted,x,z,q){
    if(wanted){
     if(!group.render)build(q);
     group.render.select(x,z,q)
    }else if(group.render){
     kit.clear(group.render.g);group.render=null
    }
   }
   function slope(depth,points){
    // The flying capsule and straps see the same triangular roof as the renderer.
    const corners=points.map(([u,h,v])=>{const p=toWorld(u,v);return [p.x,y+h,p.z]});
    Skins10.create(0,0,0,depth)(...corners)
   }
   Object.assign(group,{append,slope,commands:cmd,box,hit,pole,face,prop,action,sign,plant,cabinet,lobby,tree,staff:crew,build,show,props});
   zones.push(group);return group
  }
  const outline=area('院区 · 远景'),shell=area('院区 · 外墙');
  HospitalFacade104(outline,N,community,title,true);
  HospitalFacade104(shell,N,community,title,false);
  const roofUnit=area('RF · '+roof.name,roof);
  HospitalRoof104(roofUnit,roof,community);
  zones.pop();
  outline.build(0);
  for(const f of floors){
   f.y=base+f.h;f.angle=angle;f.toWorld=toWorld;f.id=id;
   const fixed=area('结构 · '+f.number,f);
   HospitalShell104(fixed,f,N,community);
   fixed.append(shell,f.h);zones.pop();
   const unit=area(f.number+'F　'+f.name,f);

   HospitalRooms104(unit,f,community);
   if(f.index===N-1){
    unit.prop('kiosk',-6.771,5.676,0,0,true);
    unit.action('病区邮袋 · 投递',-6.771,6.604,1.115,{kind:'task',key:'post'},null);
    unit.sign(-6.771,2.249,5.026,.986,.326,0,'病区邮袋','#31554e','#ffdfb8')
   }
   for(const l of f.lifts){
    l.stop={...toWorld(l.x,l.front),y:f.y,yaw:(l.dir>0?PI:0)-angle,pitch:-.043}
   }
   f.arrival={...toWorld(0,6.777),y:f.y,yaw:-angle,pitch:-.056};
   for(const p of unit.staff)staff.push({...p,...toWorld(p.x,p.z),a:p.a+angle,y:f.y});
   f.facilities=unit.props;
   for(const r of f.rooms)r.entrance={...toWorld(r.x,r.door-.92*r.dir),y:f.y,yaw:(r.dir>0?0:PI)-angle,pitch:-.052}
  }
  function update(camera,q=1){
   const p=camera.position,{x,z}=local(p.x,p.z),dist=hypot(x,z);
   root.visible=dist<1550;
   const inside=abs(x)<28&&abs(z)<19;
   const near=inside||dist<(shell.render?147:125);
   outline.render.g.visible=!near;
   shell.show(near,x,z,q);
   // The slab occludes the roof for interior eyes. Keep its uploaded
   // buffers until district exit to avoid rebuilds crossing the entrance.
   const roofVisible=p.y>=roof.y-.106||abs(x)>26.95||abs(z)>17.95;
   roofUnit.show(near&&(roofVisible||!!roofUnit.render),x,z,q);
   if(roofUnit.render)roofUnit.render.g.visible=roofVisible;
   for(let j=2;j<zones.length;j++){
    const unit=zones[j],a=unit.F;
    const eye=abs(p.y-a.y-1.61),peer=state.peer;
    const personal=abs(P.y-a.y)<2.91&&hypot(P.x-X,P.z-Z)<37;
    const companion=peer&&abs(peer.y-a.y)<2.91&&hypot(peer.x-X,peer.z-Z)<37;
    const seen=near&&(personal||companion||dist<(unit.render?70:58)&&eye<(inside?3.41:6.09));
    unit.show(seen,x,z,q)
   }
  }
  const item={...data,site:{...site},entry,root,actions,staff,floors,roof,toWorld,local,update,play,walls:walls104,
   directory:()=>({...data}),get live(){return [...zones,roofUnit].filter(o=>o.render?.g.visible).map(o=>o.label)}};
  sites.push(item);return item
 }
 function update(camera,q=1){
  const near=[];
  if(fillMat)fillMat.color.setScalar(.847+.581*nightMix.value);
  for(const s of sites){
   s.update(camera,q);
   if(!s.root.visible)continue;
   for(const a of s.staff){
    const d=hypot(a.x-camera.position.x,a.z-camera.position.z);
    if(d<(q?19:12)&&abs(camera.position.y-a.y-1.593)<2.647)near.push({d,a})
   }
  }
  if(typeof Crowd10==='undefined')return;
  near.sort((a,b)=>a.d-b.d);
  for(let i=0;i<3;i++){
   let o=staffPool[i],v=near[i];
   if(!v||i>q+1){if(o)o.root.visible=false;continue}
   if(!o){o=Crowd10.reserve103(['host','ranger','guide'][i]);scene.add(o.root);staffPool[i]=o}
   const {a,d}=v;
   if(o.post!==a){
    o.post=a;Crowd10.assign103(o,a.key);o.identify?.(4140+a.number);
    o.root.position.set(a.x,a.y,a.z);o.root.rotation.y=a.a
   }
   o.root.visible=true;
   o.pose(state.time,0,d<4&&(state.time+i*3.94)%21<1.911,'',0,d<4&&!!state.modal);
   Crowd10.attend103(o,state.time)
  }
 }
 detailCallbacks.push(update);
 const directory=()=>sites.map(s=>s.directory());
 function location(x,y,z){
  for(const s of sites){
   const p=s.local(x,z);
   if(abs(p.x)>27||abs(p.z)>18)continue;
   if(y>=s.roof.y-.08&&y<s.roof.y+2.58)return s.name+' · RF '+s.roof.name;
   const f=s.floors.find(f=>y>=f.y-.18&&y<f.y+4.02);
   if(f)return s.name+' · '+f.number+'F '+(f.rooms.find(r=>p.x>r.l&&p.x<r.r&&p.z>r.t&&p.z<r.b)?.title||f.name)
  }
  return ''
 }
 return {install,sites,directory,location,update}
})();
