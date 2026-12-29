(()=>{
 // A round trip in each direction. Enter the actual car at street level,
 // walk below all twelve lanes, and board the lift in the opposite hall.
 const out={passages:0,walks:0,rides:0,steps:0,photos:0,upper:0,failed:[]};
 const saved={...P},seat=state.seat,peer=state.peer,tm=state.time;
 const camera=cam.clone(),snap=p=>[p.x,p.y,p.z].map(n=>+n.toFixed(3));
 const check=(yes,...args)=>{if(!yes&&out.failed.length<32)out.failed.push(args);return yes};
 const clear=()=>{if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();clearKeys()};
 const ride=(c,down)=>{
    discover();
    const a=state.nearest;
    if(!check(a?.label.includes?.('梯'),'没有电梯',c.o.key,c.num,down,snap(P),a?.label))return false;
    interact();
    const b=[...document.querySelectorAll('.outingRows button')].find(b=>b.textContent.startsWith(down?'B1':'1F'));
    if(!check(!!b,'没有选层',c.o.key,down))return false;
    b.click();
    if(!check(Lift10.active,'未发车',c.o.key,down,$('toast').textContent))return false;
    const s=Lift10.state;
    check(s.label(s.to)===(down?'B1':'1F'),'楼显',c.o.key,s.label(s.to));
    waitRide10(true);out.rides++;
    return check(abs(P.y-(down?c.tunnel.y:c.o.G))<.082&&!blocked(P.x,P.z,P.y),'梯口',c.o.key,snap(P),down)
 };
 try{
    state.peer=null;clear();
    for(const b of GalleriaPassage10.sites){
       const key=b.m.q.key;out.passages++;
       for(let n=0;n<2;n++){
          clear();state.seat=n;
          const c=b.ends[n],a=c.calls[0],d=b.ends[1-n];
          place(a.x,a.z,PI/2,-.07,a.y);
          if(!ride(c,true))continue;
          let good=true;
          const run=(X,Z)=>{
             const x=P.x,z=P.z,N=Math.ceil(hypot(x-X,z-Z)/.119);
             for(let i=1;i<=N;i++){
                out.steps++;
                const u=x+(X-x)*i/N,v=z+(Z-z)*i/N;
                if(!traverseGround(u,v)||!grounded||abs(P.y-b.y)>.05||abs(P.x-u)+abs(P.z-v)>.01){
                   const h=solidAtFoot(u,v,b.y,.284,1.87,false);
                   good=check(false,'地下步行',key,u,v,b.y,h?.kind||h);return
                }
             }
          };
          run(b.x,P.z);run(b.x,b.z);
          check(location10(P.x,P.y,P.z).includes('B1'),'报站',key);
          const h=surfaceAt(b.x,b.z,b.m.q.G);
          if(check(abs(h-b.m.q.G)<.14&&h-P.y>7.7,'地面分层',key,h,b.y))out.upper++;
          const old=cam.position.clone();
          cam.position.set(b.x,b.y+1.62,b.z);cam.lookAt(b.x,b.y+1.62,d.lift.z);
          cam.updateMatrixWorld();GalleriaPassage10.update(cam);
          check(GalleriaPassage10.inside(cam.position)&&
             !GalleriaPassage10.inside({x:b.x,y:b.m.G+1.6,z:b.z}),'地形显示楼层',key);
          if(check(b.g?.visible&&b.g.children.some(a=>a.geometry?.attributes?.position?.count>32),'展廊未绘制',key))out.photos++;
          // The port subdivision meets the tunnel at z = -4320. A
          // terrain seam must never cut into its blue illuminated ceiling.
          if(key==='head'){
             const draw=scene.onBeforeRender,visible=landTiles.visible;
             let hidden=false;
             scene.onBeforeRender=function(renderer,sc,camera){
                if(camera===cam)hidden=!landTiles.visible;
                return draw.apply(this,arguments)
             };
             try{optics.frame(true)}finally{scene.onBeforeRender=draw}
             check(hidden&&visible===landTiles.visible,'地下展廊地形遮挡',key)
          }
          cam.position.copy(old);
          run(b.x,d.lift.z);run(d.lift.x,d.lift.z);
          if(good&&ride(d,false))out.walks++
       }
       clear();
       Galleria10.guide(b.m);
       check(!!$('gaB1'),'导览缺少地下入口',key);
       $('gaB1')?.click();
       check(!state.modal&&location10(P.x,P.y,P.z).includes('B1')&&!blocked(P.x,P.z,P.y),'导览落地',key)
    }
 }finally{
    clear();state.seat=seat;state.peer=peer;state.time=tm;
    place(saved.x,saved.z,saved.yaw,saved.pitch,saved.y);
    cam.copy(camera);cam.updateMatrixWorld();GalleriaPassage10.update(cam)
 }
 return out
})()
