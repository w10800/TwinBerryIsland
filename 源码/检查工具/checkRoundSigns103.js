(()=>{
 'use strict';
 // Re-run the exact paint and enamel generators in a read-only collector.
 // Test the points sent to the renderer rather than artwork descriptions.
 const stats={centres:0,plates:0,banyan:0,arrows:0,dashes:0,returns:0,
    stripeGap:Infinity,border:Infinity,minDirection:1,failed:[]};
 function check(ok,...why){if(!ok&&stats.failed.length<24)stats.failed.push(why)}
 const close=(a,b)=>Math.abs(a-b)<1e-5;
 function recorder(){
   return {quads:[],poles:[],
      face(a,b,c,d,col){this.quads.push({p:[a,b,c,d],col})},
      pole(a,b,r){this.poles.push({a,b,r})}}
 }
 // Recover the horizontal U direction and outward-facing normal of the
 // support. Its centre can be offset from the radial construction point.
 function sign(plate,marks,key,planted){
    const [A,B,C,D]=plate,w=Math.hypot(D[0]-A[0],D[2]-A[2]);
    const tx=(D[0]-A[0])/w,tz=(D[2]-A[2])/w;
    const point=p=>[(p[0]-A[0])*tx+(p[2]-A[2])*tz,p[1]-A[1],(p[0]-A[0])*tz-(p[2]-A[2])*tx];
    const high=B[1]-A[1];
    const axis=(planted ? .014 : .602)-A[1];
    for(let i=0;i<marks.length;i++){
       const q=marks[i].p.map(point);
       const margin=Math.min(...q.map(([u])=>Math.min(u,w-u)));
       stats.border=Math.min(stats.border,margin);
       check(margin>.06&&q.every(([u,v,d])=>v>0&&v<high&&close(d,.006)),'outside plate',key,i,margin);
       const [a,b,c]=q;
       check((b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])>.001,'back-facing enamel',key,i);
       // The apex is nearer -U than either end of the tail. Each half
       // shares two vertices on the horizontal midline of the mark.
       const mid=q.filter(p=>close(p[1],axis)),tail=q.filter(p=>!close(p[1],axis));
       check(mid.length===2&&tail.length===2&&Math.max(...mid.map(p=>p[0]))<Math.min(...tail.map(p=>p[0])),'wrong bearing',key,i)
    }
    if(planted){
       const U=h=>h.p.map(p=>point(p)[0]);
       check(close(Math.min(...U(marks[2]))-Math.max(...U(marks[0])),.032),'separation',key)
    }
 }
 for(const city of Traffic10.cities){
    const q=city.q,node=q.slow10.nodes.find(v=>!v.h.j&&!v.v.j),ring=node.centre40;
    if(!ring.radius)continue;
    const {x,y,z,key}=ring,c=recorder();
    Boulevard10.rotaryLines(ring,c);stats.centres++;
    const local=v=>[v[0]-x,v[1]-y,v[2]-z];
    const faces=c.quads.map(v=>({p:v.p.map(local),col:v.col}));
    const crosses=node.edges.map(e=>{
       const w=(e.prev===node?e.inkA:e.inkB).walk;
       return Math.abs(w-(e.road.orientation?x:z))-1.418
    });
    let count=0,arrows=0,slips=0;
    for(let j=0;j<faces.length;j++){
       const {p,col}=faces[j];
       if(col===0xffdd8b&&faces[j-1].col!==col){
          const base=faces[j-5].p,t=base[0],v=base[3];
          check(t[0]*v[2]-v[0]*t[2]>0,'reversed panel',key);
          sign(base,faces.slice(j,j+2),key,false);count++
       }
       if(col!==0xf0eee1)continue;
       if(close(p[0][1],.039)){
          const tip=p[3],tail=p.slice(0,3).filter(a=>!close(a[0],tip[0])||!close(a[2],tip[2]));
          if(tail.length!==2)continue;
          const dx=tip[0]-(tail[0][0]+tail[1][0])/2,dz=tip[2]-(tail[0][2]+tail[1][2])/2;
          const dot=(tip[2]*dx-tip[0]*dz)/(Math.hypot(dx,dz)*Math.hypot(tip[0],tip[2]));
          stats.minDirection=Math.min(stats.minDirection,dot);check(dot>.98,'ground arrow',key,dot);arrows++
       }
       if(close(p[0][1],.03)){
          const gap=Math.min(...crosses)-Math.max(...p.map(v=>Math.max(Math.abs(v[0]),Math.abs(v[2]))));
          stats.stripeGap=Math.min(stats.stripeGap,gap);
          check(gap>.215,'turn hits zebra',key,gap);slips++
       }
    }
    check(count===20&&arrows===8&&slips===16,'wrong counts',key,count,arrows,slips);
    stats.plates+=count;stats.arrows+=arrows;stats.dashes+=slips
 }
 const {bed}=coastalLinks100().lakeGate;
 for(let j=0;j<4;j++)for(let k=-1;k<=1;k++){
    const angle=j*Math.PI/2+k*.25,c=recorder(),cos=Math.cos(angle),sin=Math.sin(angle);
    banyanSign103(c,[(bed-.097)*cos,0,(bed-.097)*sin],angle,0,0,0);
    const marks=c.quads.filter(s=>s.col===0xffebae);
    check(marks.length===4&&c.poles.length===1,'small plate',j,k);
    sign(c.quads[0].p,marks,[j,k],true);
    const support=c.poles[0];
    check(support.a[0]*cos+support.a[2]*sin+support.r<bed-.097,'post',j,k);
    stats.banyan++
 }
 // Switch from a far camera to a standing visitor without changing the
 // clock. Updating culling cannot advance the vehicle, stop or rider.
 const eye=cam.clone(),t=Greenway10,o=t.cars[9],age=o.age,phase=o.q,pose=o.p;
 const show=t.present;
 try{
    for(let i=0;i<4;i++){
       for(let d of [146,80,12,210,6]){
          eye.position.set(pose.x,pose.y||3.3,pose.z+d);
          show(eye,2);
          check(o.g.visible===(d<74)&&o.simple.visible===(d>=74),'same tick',i,d);
          check(o.age===age&&o.q===phase&&o.p===pose,'physics advanced',i,d);
          stats.returns++
       }
    }
 }finally{show(cam,optics.quality())}
 return stats
})()
