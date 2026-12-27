(()=>{
 // Both courses start and finish offshore, eight kilometres apart.
 // Only the initial mount uses place(). The steering then follows
 // the thalweg, with an offset through the two island bridge spans.
 const O={...P},old={time:state.time,peer:state.peer,seat:state.seat,nav:state.nav,sound:sound.enabled,third:state.third,mark:SurfDrive10.mark};
 const R={failed:[],area:Province.dry,width:[],samples:0,distance:0,frames:0,lines:[],treeRoots:0,clearance:1e5};
 const fail=(...why)=>{if(R.failed.length<40)R.failed.push(why)};
 const q=Province.pearl10,f=x=>+x.toFixed(3);
 function course(x,upper){
    const a=q.at(x);
    const bend=R8.smooth(3670,upper?4155:4095,x)*(1-R8.smooth(4611,4903,x));
    return a.z+((upper?-1196:-887)-a.z)*bend
 }
 const feet=()=>[f(P.x),f(P.y),f(P.z)];
 function adjust(mark){
    for(let i=0;i<12&&SurfDrive10.mark!==mark;i++)SurfDrive10.notch(Math.sign(mark-SurfDrive10.mark))
 }
 function run(upper,dir,dt){
    const a=dir>0?1:8632,b=dir>0?8632:1,s=dir>0?1:-1;
    let j=0,speed=0,loss=0,metres=0,blocks=0;
    clearKeys();place(a,course(a,upper),s*PI*.5,-.09);
    toggleTravel();if(state.travel!=='foil'){fail('未能上板',feet());return}
    adjust(9);keys.add('KeyW');keys.add('ShiftLeft');
    while(s*(b-P.x)>2&&++j<Math.ceil(305/dt)){
       const {x,z}=P,t=x+22*s;
       P.yaw=Math.atan2(t-x,z-course(t,upper));state.time+=dt;seek(dt);
       const step=hypot(P.x-x,P.z-z);metres+=step;
       speed=max(speed,state.speed);R.frames++;
       if(state.travel!=='foil'||P.y!==.02||!inLagoon(P.x,P.z)||!surfFree(P.x,P.z,P.yaw)){
          fail('离水或阻挡',feet(),s,upper,state.travel,f(coast(P.x,P.z)));break
       }
       loss=step<.03?loss+1:0;
       if(loss>12){
          const u=P.x+s*.59,v=P.z-.59*cos(P.yaw);
          const k=solidAtFoot(u,v,-.097,.32,2.31);
          fail('连续停住',feet(),s,upper,k?.kind||k);blocks++;break
       }
    }
    if(s*(b-P.x)>2||speed<43.9)fail('未到外海',feet(),upper,dir);
    R.lines.push({upper,dir,dt,metres:f(metres),speed:f(speed),blocks,finish:feet()});
    R.distance+=metres;clearKeys();adjust(old.mark);dismount(false)
 }
 try{
    clearKeys();stopMotion();state.peer=null;state.seat=0;sound.enabled=false;
    let lo=1e5,hi=0,d=1e4;
    for(let x=0;x<=8640;x++){
       const a=q.at(x);lo=min(lo,a.s-a.n);hi=max(hi,a.s-a.n);
       for(const side of [true,false]){
          const z=course(x,side),e=coast(x,z);R.samples++;d=min(e,d);
          if(e<3||!inLagoon(x,z)||groundY(x,z)>-.317)fail('连通性',x,f(z),f(e));
       }
    }
    R.width=[f(lo),f(hi)];R.minCoast=f(d);
    if(Province.dry!==100000000||lo<139||hi<440||q.islets.length!==2)fail('流域标定',Province.dry,lo,hi);
    for(const {x,z,r,w,rise,species} of PearlBanks10.trees){
       const a=Canopy10.bodies[species];
       for(const g of [a.wood,a.timber]){
          const root=Canopy10.rimStem(g),p=root.attributes.position;
          for(const i of root.index.array){
            if(p.getY(i)*rise>.086)continue;
            const margin=r*.926-rise*clamp(w/rise*2.507,.752,1.28)*hypot(p.getX(i),p.getZ(i)*.946);
            R.treeRoots++;R.clearance=min(R.clearance,margin);
            if(margin<.073)fail('树根穿盆',x,z,f(margin))
          }
       }
    }
    R.clearance=f(R.clearance);
    for(const sign of [-1,1])for(const upper of [false,true])run(upper,sign,sign<0?.071:.033)
 }finally{
    clearKeys();adjust(old.mark);if(state.travel==='foil')dismount(false);
    state.time=old.time;state.peer=old.peer;state.seat=old.seat;state.nav=old.nav;state.third=old.third;sound.enabled=old.sound;
    place(O.x,O.z,O.yaw,O.pitch,O.y)
 }
 R.distance=f(R.distance);return R
})()
