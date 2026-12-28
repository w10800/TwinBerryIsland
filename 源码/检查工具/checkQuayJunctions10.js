(()=>{
 // The museum boardwalk meets the bend at a steep angle. Probe the full
 // width of both transitions, with trees, handrails and actual wheels.
 const saved={...P},travel=state.travel,peer=state.peer;
 const f=v=>Number(v.toFixed(4)),bank=PearlBanks10.banks[0];
 const out={failed:[],walks:0,scooters:0,samples:0,peak:0,residual:0};
 const fail=(...v)=>{if(out.failed.length<24)out.failed.push(v)};
 function test(tag,line,back,drive){
    if(back)line=line.slice().reverse();
    const p=line[0];place(p.x,p.z,0,0,supportAt(p.x,p.z,p.y,.266));
    state.travel=drive?'scooter':'';
    for(let i=1;i<line.length;i++){
       const a=line[i-1],b=line[i],n=Math.ceil(hypot(b.x-a.x,b.z-a.z)/.071);
       P.yaw=Math.atan2(b.x-a.x,a.z-b.z);
       for(let j=1;j<=n;j++){
          const x=a.x+(b.x-a.x)*j/n,y=a.y+(b.y-a.y)*j/n,z=a.z+(b.z-a.z)*j/n,prev=P.y;
          const ok=traverseGround(x,z),r=abs(P.y-y),s=abs(P.y-prev);
          out.samples++;out.peak=max(out.peak,s);out.residual=max(out.residual,r);
          if(!ok||!grounded||r>.16||s>.153||!Number.isFinite(P.y)){
             const h=solidAtFoot(x,z,y,drive?.378:.266,drive?1.99:1.822,false);
             fail(tag,back,drive,i,f(x),f(z),f(y),f(P.y),h?.kind||h||'踏面');return
          }
       }
    }
    out[drive?'scooters':'walks']++
 }
 try{
    clearKeys();state.peer=null;
    for(const [name,first,last] of [['面包房',3670,3684],['科学馆',3970,3984]]){
       for(const offset of [-2.91,-1.738,-1.24,0,1.24,1.738,2.91]){
          const pts=bank.rows.filter(p=>p.x>=first&&p.x<=last).map(p=>({x:p.x,z:p.uz+offset,y:p.uy}));
          if(pts.length<3)fail('缺少路面',name);
          for(let back of [false,true])for(let drive of [false,true])test(name+'主街 '+offset,pts,back,drive)
       }
    }
    for(let id of ['west','museum'])for(let offset of [-.862,0,.862]){
       const route=FlowerAxis10.links[id].pts,q=id==='west'?route.slice(0,13):route.slice(-14);
       const pts=q.map(p=>({x:p.x+p.nx*offset,y:p.y,z:p.z+p.nz*offset}));
       for(let back of [false,true])for(let drive of [false,true])test(id+'园路 '+offset,pts,back,drive)
    }
 }finally{
    place(saved.x,saved.z,saved.yaw,saved.pitch,saved.y);state.peer=peer;state.travel=travel
 }
 out.peak=f(out.peak);out.residual=f(out.residual);
 return out
})()
