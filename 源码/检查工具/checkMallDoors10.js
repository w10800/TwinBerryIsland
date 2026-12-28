// Additional offline district check, run on its own after the existing chapter.
// Uses the live ground sweep and contact solver, including the current mall model.
(()=>{
 const D=Doors10,save={...P},previous={time:state.time,peer:state.peer,travel:state.travel,boat:state.boat,ride:state.ride,sound:sound.enabled};
 const rows=D.all.map(d=>[d,d.slide,d.open,d.until,d.last]);
 const result={walks:0,steps:0,probes:0,low:Infinity,high:-Infinity,doors:{},errors:[]};
 const check=(ok,...msg)=>{if(!ok&&result.errors.length<26)result.errors.push(msg)};
 const view=new T.PerspectiveCamera(56,1.78,.06,460);
 try{
   clearKeys();state.peer=null;state.travel='';state.boat=false;state.ride=null;sound.enabled=false;
   for(const [id,outside,inside,wide] of [['mallSouth',4.224,-4.55,4.946],['mallWest',3.49,-3,2.144]]){
     const r=D.byId.get(id),at=(u,z,h=0)=>D.coord(r,u,z,h);
     const summary=result.doors[id]={width:r.w,leafCount:2*r.n,tracks:[],paths:0,minOpen:1};
     const eye=at(0,8.56,1.63);view.position.copy(eye);view.lookAt(r.x,3.55,r.z);
     for(const s of [-1,1])for(let j=0;j<r.n;j++){
       const u=D.motion(r,s,j,0),v=D.depth(r,j),p=at(u,v);
       check(Math.sign(u)===s&&Math.sign(D.motion(r,s,j,1))===s,'开合方向',id,s,j);
       check(abs(supportAt(p.x,p.z,1.9)-1.9)<.005,'导轨标高',id,u,v);
       summary.tracks.push([s,j,+u.toFixed(3),+v.toFixed(3)]);
     }
     for(const u of [-wide,-1.17,0,1.17,wide]){
       for(const v of [-.385,0,.375,.71,1.14,1.68,2.31]){
         const p=at(u,v),y=surfaceAt(p.x,p.z,1.9),h=supportAt(p.x,p.z,1.9,.314);
         const hit=solidAtFoot(p.x,p.z,1.9,.314,1.809,false);
         check(!hit&&abs(y-1.9)<.005&&abs(h-1.9)<.005,'门槛',id,u,v,y,h,hit?.kind||hit);
         result.probes++
       }
       for(const dir of [-1,1]){
         const a=dir<0?outside:inside,b=dir<0?inside:outside,from=at(u,a),to=at(u,b);
         place(from.x,from.z,Math.atan2(to.x-from.x,from.z-to.z),0,1.9);
         const length=abs(b-a),count=Math.ceil(length/.078),dt=length/count/pace.walk;
         let crossed=0;
         for(let i=1;i<=count;i++){
           const p=at(u,a+(b-a)*i/count);
           state.time+=dt;const ok=traverseGround(p.x,p.z);riseAndFall(dt);
           D.refresh(view,2,true);
           const [lane,v]=D.local(r,P),sy=supportAt(P.x,P.z,1.9);
           check(ok&&grounded&&abs(P.y-1.9)<.005&&abs(sy-P.y)<.005&&abs(u-lane)<.01,'步进',id,u,dir,i,P.y,sy);
           if(abs(v-r.track)<.6){
              check(r.open>.999&&!D.touches(r,P,.314),'门扇',id,u,dir,i,r.open);
              summary.minOpen=min(summary.minOpen,r.open);crossed++
           }
           result.low=min(result.low,P.y);result.high=max(result.high,P.y);result.steps++
         }
         check(crossed>0&&hypot(P.x-to.x,P.z-to.z)<.02,'全程',id,u,dir);
         summary.paths++;result.walks++
       }
     }
   }
 }finally{
   clearKeys();place(save.x,save.z,save.yaw,save.pitch,save.y);Object.assign(P,save);
   Object.assign(state,{time:previous.time,peer:previous.peer,travel:previous.travel,boat:previous.boat,ride:previous.ride});
   sound.enabled=previous.sound;
   for(const [d,a,b,c,e] of rows){d.slide=a;d.open=b;d.until=c;d.last=e}
   D.refresh(cam,2,true)
 }
 return result
})()
