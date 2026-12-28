(()=>{
 const t=EstuaryFlow10,{abs,hypot}=Math;
 const out={failed:[],samples:0,slack:0,channels:0,turns:0,loads:0,protected:0};
 const verify=(v,...a)=>{if(!v&&out.failed.length<10)out.failed.push(a)};
 for(const [k,r]of [Province.pearl10.axis,Province.rings.canal10.axis].entries()){
   let observed=0;
   for(let i=3;i<r.length-3;i+=3){
      const {x,z}=r[i],a=t.flow(x,z,123),b=t.flow(x,z,483);
      // Test the two directions independently of a harbour clock jump.
      verify(a&&b&&a.k===k&&b.k===k,'水道中心线',k,i);
      if(!a||!b)continue;
      verify(abs(a.vx+b.vx)<1e-5&&abs(a.vz+b.vz)<1e-5&&abs(a.level+b.level)<1e-5,'往复',k,i);
      const d=r[i+1].x-r[i-1].x,g=r[i+1].z-r[i-1].z;
      verify(abs(a.vx*g-a.vz*d)<hypot(d,g)*.095,'切向',k,i);
      if(Math.abs(a.velocity)>.02)observed++;
      out.samples++
   }
   verify(observed>r.length*.1,'退潮通量',k,observed);out.channels++;
   const a=r[Math.floor(r.length*.456)];
   let before=0,count=0;
   for(let m=0;m<=1440;m++){
      const q=t.flow(a.x,a.z,m);
      if(!q)continue;
      const sign=Math.sign(q.velocity);
      if(before&&before!==sign)count++;before=sign;
      if(abs(q.phase)<.007)out.slack++
   }
   verify(count===4,'一个岛日转流',k,count);out.turns+=count
 }
 for(const [x,z]of [[-4780,-3310],[4096,-3400],[1092,-109],[0,0],[-143,-43],[32,580]]){
   verify(!t.flow(x,z,314),'湖、瀑布或外海串流',x,z);out.protected++
 }
 const uv=t.uniforms.estuaryData10.value;
 verify(uv.image.width===2048&&uv.image.height===2,'水系纹理');
 for(const item of [Province.pearl10.at(3043),Province.rings.canal10.axis[117]]){
    const {x,z}=item;
    for(let v of [0,3,6,18,44]){
       const q=t.load(x,z,1,0,v,false);
       verify(v*q<=44.00001&&q>=.847&&(!v?q===1:true),'调速',q,v);out.loads++
    }
 }
 return out
})()
