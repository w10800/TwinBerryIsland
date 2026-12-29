(()=>{
 const A=GalleriaApron10,R={towns:0,cells:0,doors:0,gates:0,footways:0,main:0,paths:0,steps:0,surfaces:0,trees:0,
   lamps:0,benches:0,rests:0,gardens:0,parkBeds:0,foliage:0,nodes:0,shops:0,returns:0,lobbies:0,
   seatPaths:0,worstGap:0,worstStep:0,counts:{},failed:[]};
 const mover=['road','traffic','liner','greenway','coastRide','riverRide','guests'],hold=mover.map(k=>partial9[k]);
 const before={...P},was={peer:state.peer,seat:state.seat,started:state.started,third:state.third,nav:state.nav};
 const view=cam.position.clone(),rotation=cam.quaternion.clone(),fov=cam.fov,reported=new Set();
 const f=n=>Number.isFinite(n)?+n.toFixed(3):String(n);
 let tag='';
 const expect=(v,name,...args)=>{
    if(v)return true;
    const key=name+'/'+tag;
    R.counts[name]=(R.counts[name]||0)+1;
    if(!reported.has(key)&&R.failed.length<118){
       reported.add(key);R.failed.push([tag,name,...args])
    }
    return false
 };
 // Use the triangles drawn by the actual outdoor batch to check the join.
 function raster(mesh){
    const {geometry:g}=mesh,{x,y,z}=mesh.position,h=g.attributes.position,i=g.index;
    const index=new Map(),cell=(X,Z)=>Math.floor(X/8)*2048+Math.floor(Z/8);
    for(let j=0;j<i.count;j+=3){
       const a=i.getX(j),b=i.getX(j+1),c=i.getX(j+2);
       const X=h.getX(a)+x,Y=h.getY(a)+y,Z=h.getZ(a)+z;
       const u=h.getX(b)+x-X,v=h.getZ(b)+z-Z,w=h.getX(c)+x-X,t=h.getZ(c)+z-Z,d=u*t-v*w;
       if(!Number.isFinite(X+Y+Z+d)){expect(false,'无效顶点',j);continue}
       if(abs(d)<.0000001)continue;
       const p=[X,Y,Z,u,v,w,t,h.getY(b)-h.getY(a),h.getY(c)-h.getY(a),1/d];
       for(let m=Math.floor((X+min(0,u,w))/8);m<=Math.floor((X+max(0,u,w))/8);m++)
       for(let n=Math.floor((Z+min(0,v,t))/8);n<=Math.floor((Z+max(0,v,t))/8);n++){
          const k=m*2048+n;
          if(!index.has(k))index.set(k,[]);
          index.get(k).push(p)
       }
    }
    return (a,b,ref)=>{
       let h=Infinity;
       for(const [x,y,z,u,v,w,t,H,D,k] of index.get(cell(a,b))||[]){
          const dx=a-x,dz=b-z,fx=(dx*t-dz*w)*k,fz=(u*dz-v*dx)*k;
          if(fx<-.0005||fz<-.0005||fx+fz>1.0005)continue;
          const r=y+fx*H+fz*D;
          if(abs(ref-r)<abs(ref-h))h=r
       }
       return h
    }
 }
 function step(a,b,site,mode=''){
    const side=mode?'滑板车入场':'步行入场';
    place(a.x,a.z,Math.atan2(b.x-a.x,a.z-b.z),-.078,a.y);
    state.travel=mode;
    const n=Math.ceil(hypot(a.x-b.x,a.z-b.z)/.134);
    for(let j=1;j<=n;j++){
       const k=j/n,x=a.x+(b.x-a.x)*k,z=a.z+(b.z-a.z)*k,prior=P.y;
       const ok=traverseGround(x,z);
       const d=abs(P.y-prior);
       R.steps++;R.worstStep=max(R.worstStep,d);
       if(!ok||!grounded||d>.255||abs(P.y-site.m.G)>.293){
          const h=supportAt(x,z,prior),body=solidAtFoot(x,z,h,mode?.38:.266,1.87,false);
          state.travel='';
          return expect(false,side,f(x),f(z),f(h),f(P.y),f(d),body?.kind||body,body?.x,body?.z)
       }
    }
    state.travel='';
    return true
 }
 // Survey every through-arcade, not just the threshold that happens
 // to be nearest its wayfinding sign. No warps join two interior cells.
 function floorPlan(site){
    const {m,c}=site,y=m.G;
    if(!c.garden&&!c.stores.length&&!c.core)return;
    const ext=e=>e.width(e.mid)-1.074;
    const W=c.h||!c.stores.length?c.rx:c.rx-c.depth-.895;
    const D=!c.h||!c.stores.length?c.rz:c.rz-c.depth-.895;
    const garden=c.garden;
    const l=garden?c.l-ext(site.x[0]):c.x-W+.426;
    const t=garden?c.t-ext(site.z[0]):c.z-D+.426;
    const r=garden?c.r+ext(site.x[1]):c.x+W-.426;
    const b=garden?c.b+ext(site.z[1]):c.z+D-.426;
    const unit=.572,nx=Math.ceil((r-l)/unit)+1,nz=Math.ceil((b-t)/unit)+1,N=nx*nz;
    const from=new Int32Array(N),queue=new Int32Array(N);from.fill(-1);
    const X=i=>l+(r-l)*(i%nx)/(nx-1),Z=i=>t+(b-t)*Math.floor(i/nx)/(nz-1);
    function clear(x,z){
       const ground=supportAt(x,z,y,.12);
       return abs(ground-y)<.119&&!solidAtFoot(x,z,ground,.352,1.861,false)
    }
    function nearest(p,reachable){
       const a=Math.round((p.x-l)*(nx-1)/(r-l)),b0=Math.round((p.z-t)*(nz-1)/(b-t));
       let found=-1,best=.91;
       for(let j=max(0,b0-2);j<=min(nz-1,b0+2);j++)for(let i=max(0,a-2);i<=min(nx-1,a+2);i++){
          const k=j*nx+i,x=X(k),z=Z(k),d=hypot(x-p.x,z-p.z);
          if(d>=best||(reachable?from[k]<0:!clear(x,z)))continue;
          best=d;found=k
       }
       return found
    }
    const source=site.paths[0]?.gatepoint||(c.h?{x:l,z:c.z}:{x:c.x,z:t});
    const start=nearest(source,false);
    if(!expect(start>=0,'外口无路',f(source.x),f(source.z)))return;
    let size=1;from[start]=start;queue[0]=start;
    for(let j=0;j<size;j++){
       const i=queue[j];
       for(const k of [i-1,i+1,i-nx,i+nx]){
          if(k<0||k>=N||from[k]!==-1||abs((i%nx)-(k%nx))>1)continue;
          const x=X(k),z=Z(k);
          if(!clear(x,z)){from[k]=-2;continue}
          if(!clear((x+X(i))*.5,(z+Z(i))*.5))continue;
          queue[size++]=k;from[k]=i
       }
    }
    R.nodes+=size;
    const check=(p,label,walk)=>{
       const last=nearest(p,true);
       if(!expect(last>=0,'街口到室内未连通',label,f(p.x),f(p.z)))return false;
       if(!walk)return true;
       let i=last,route=[i];
       while(i!==start){i=from[i];route.push(i)}
       const x=X(start),z=Z(start);
       place(x,z,0,0,supportAt(x,z,y,.12));
       const follow=(a,b)=>{
          const w=P.x,v=P.z,n=Math.ceil(hypot(a-w,b-v)/.14);
          for(let s=1;s<=n;s++){
             const u=w+(a-w)*s/n,t=v+(b-v)*s/n;R.steps++;
             if(!traverseGround(u,t)||!grounded||abs(P.y-y)>.127){
                const q=solidAtFoot(u,t,P.y,.273,1.81,false);
                return expect(false,'首层逐步行走',label,f(u),f(t),f(P.y-y),q?.kind||q)
             }
          }
          return true
       };
       for(let j=route.length-2;j>=0;j--)if(!follow(X(route[j]),Z(route[j])))return false;
       if(!follow(p.x,p.z))return false;
       R.paths++;return true
    };
    for(const f of c.stores)if(check(f.ctx.at(0,0,.93),f.shop.name,true))R.shops++;
    for(const a of site.paths.slice(1))if(check(a.gatepoint,'外街另一侧',false))R.returns++;
    if(c.core&&check(c.core.calls[0],'候梯厅',false))R.lobbies++;
    if(c.garden)for(const p of site.placed)if(p.type==='bench'&&check(p.target,'长椅',true))R.seatPaths++
 }

 try{
   if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
   clearKeys();state.peer=null;state.started=true;state.third=false;state.seat=0;
   for(const k of mover)partial9[k]=null;
   for(const m of Galleria10.malls){
      const F=m.forecourt;
      R.towns++;R.foliage+=F.foliage.length;R.gardens+=F.gardens;R.parkBeds+=F.parkBeds;
      const drawn=raster(F.floor);
      tag=m.q.key;
      expect(F.sites.length===m.cells.length&&F.trees.length>0&&F.lamps.length>0,'未铺满全部地块',F.sites.length,m.cells.length,F.trees.length,F.lamps.length);
      for(const site of F.sites){
         const c=site.c;R.cells++;
         const id=m.q.key+'/'+c.i+','+c.j;
         for(const e of site.edges){
            tag=id+'/'+(e.h?'南北':'东西')+e.d;
            const u=e.mid;
            // A continuous threshold at every frontage, including the rear
            // service elevations and returns beyond shortened streets.
            for(let j=0;j<15;j++){
               const span=e.width(u);
               const p=e.at(u,(j+.5)*span/15),h=supportAt(p.x,p.z,p.y,.057),mesh=drawn(p.x,p.z,h);
               const gap=abs(mesh-h);
               R.surfaces++;if(Number.isFinite(gap))R.worstGap=max(R.worstGap,gap);
               if(!expect(span>1.06&&h>=m.G-.287&&h<m.G+1.754&&gap<.093,'立面接缝',f(u),f(span),j,f(h-m.G),f(mesh-m.G)))break
            }
         }
         for(const a of site.paths){
            tag=id+'/'+(a.e.h?'南北':'东西')+a.e.d;
            R.doors++;if(a.e.main)R.main++;
            const start=a.street,p=a.gatepoint;
            if(step(start,p,site)&&step(p,start,site))R.footways++;
            if(a.gate){
               R.gates++;
               for(const x of [0,-2.211,2.211]){
                  const b={...p,x:p.x+x,z:p.z+1.8};
                  step({...start,x:start.x+x},b,site,'scooter')
               }
            }
         }
         tag=id;floorPlan(site);
         for(const fixture of site.placed){
            const {x,y,z,type,high}=fixture;
            tag=id+'/'+type;
            if(type==='bench'){
               R.benches++;
               const t=fixture.target;
               place(t.x,t.z,0,-.069,t.y);discover();
               if(!expect(state.nearest===fixture.action&&!solidAtFoot(P.x,P.z,P.y,.37,1.838,false),'长椅入口',f(t.x),f(t.y),f(t.z),state.nearest?.label))continue;
               interact();
               if(!expect(Trips.active?.kind==='townSeat','坐下',f(x),f(z)))continue;
               Trips.tick(.043);Trips.lens(state.time,.043);R.rests++;
               expect(Number.isFinite(cam.position.x+cam.position.y+cam.position.z)&&cam.position.distanceTo(t)<3.2,'座位视角');
               Trips.press('KeyE');expect(!Trips.active,'起身');
               continue
            }
            if(type==='tree')R.trees++;else R.lamps++;
            const h=supportAt(x,z,y,.047),render=drawn(x,z,y);
            const body=solidAtFoot(x,z,y+.43,.045,.426,false);
            expect(abs(h-y)<.13&&abs(render-y)<.087,'灯杆或树根悬空',f(x),f(z),f(y-h),f(render-y));
            expect(body?.kind===(type==='tree'?'trunk':'post'),'缺碰撞',f(x),f(z),body?.kind||body);
            expect(min(abs(x-m.q.x),abs(z-m.q.z))>24.326,'主路越界',f(x),f(z));
            expect(abs(x-m.gate.x)>8.161||z>m.gate.t+1.4||z<m.gate.t-16,'正门净空',f(x),f(z));
            if(type==='tree')expect(y+high<fixture.ceiling,'树冠高度',f(x),f(z),f(y+high),f(fixture.ceiling))
         }
      }
   }
   const stock=Galleria10.malls.reduce((n,m)=>n+m.shops.filter(s=>s.k===0).length,0);
   expect(R.shops===stock&&R.seatPaths===R.benches,'首层与公园动线',R.shops,stock,R.seatPaths,R.benches);
   expect(R.gates===R.towns&&R.footways===R.doors,'外街到门口未全通',R.gates,R.towns,R.footways,R.doors);
   expect(A.entries.length===28&&R.gardens===10&&R.benches>=10&&R.rests===R.benches,'花园完整性',A.entries.length,R.gardens,R.benches,R.rests)
 }finally{
    if(Trips.active)Trips.leave(true);
    mover.forEach((k,i)=>partial9[k]=hold[i]);
    clearKeys();Object.assign(state,was);place(before.x,before.z,before.yaw,before.pitch,before.y);
    cam.position.copy(view);cam.quaternion.copy(rotation);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 R.worstGap=f(R.worstGap);R.worstStep=f(R.worstStep);return R
})()
