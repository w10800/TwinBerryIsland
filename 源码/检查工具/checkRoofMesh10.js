(()=>{
 // Check the actual uploaded city position/index arrays. A correct physics
 // slab alone cannot detect a missing or back-facing painted roof.
 const failed=[],summary={near:0,far:0,negative:0,triangles:0,worstRatio:0};
 const {abs,max,round}=Math;
 function fail(...msg){if(failed.length<20)failed.push(msg)}
 for(const q of Boroughs10.towns){
    const centres=new Map();
    for(const b of q.buildings){
       const ring=Frontage10.shape(b).ring;
       let area=0;
       for(let i=0;i<ring.length;i++){
          const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
          area+=x*v-z*u
       }
       const H=b.level[b.n],key=round(Math.fround(b.x))*32768+round(Math.fround(b.z));
       centres.set(key,{b,H,area:abs(area)*.5,n:ring.length,count:0,seen:0});
       if(b.hand<0)summary.negative++
    }
    for(let key of ['near','far']){
       const g=q[key].children.find(o=>o.name===q.name+(key==='near'?' · 城市立面':' · 天际线'))?.geometry;
       if(!g?.index||!g.attributes?.position){fail('mesh',q.key,key);continue}
       const index=g.index.array,p=g.attributes.position.array;
       for(let i=0;i<index.length;i+=6){
          const a=index[i]*3;
          const c=centres.get(round(p[a])*32768+round(p[a+2]));
          if(!c||abs(c.b.x-p[a])>.001||abs(c.b.z-p[a+2])>.001||abs(c.H-p[a+1])>.001)continue;
          const b=index[i+1]*3,d=index[i+2]*3;
          if(abs(c.H-p[b+1])>.001||abs(c.H-p[d+1])>.001)continue;
          const area=((p[b+2]-p[a+2])*(p[d]-p[a])-(p[b]-p[a])*(p[d+2]-p[a+2]))*.5;
          if(area<=0)fail('normal',key,c.b.index,area);
          c.seen+=area;c.count++;summary.triangles++
       }
       const s=key==='near'?.173:.132;
       for(const c of centres.values()){
          const target=c.area*(1+s/c.b.w)*(1+s/c.b.d),ratio=abs(c.seen/target-1);
          if(ratio>.00017||c.count!==c.n)fail('fan',key,c.b.index,c.b.hand,c.count,c.n,c.seen,target);
          summary.worstRatio=max(summary.worstRatio,ratio);summary[key]++;c.count=c.seen=0
       }
    }
 }
 return {summary,failed}
})()
