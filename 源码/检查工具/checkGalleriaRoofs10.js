(()=>{
 // The regular game has no test entry. Re-emit each surveyed wing in this
 // disposable page and check its physical canopy against visible triangles.
 // The elevated rings and the glazing below are distinct landing surfaces.
 const save={p:{...P},time:state.time,started:state.started,peer:state.peer,seat:state.seat,nav:state.nav,
    snd:sound.enabled,mark:Flight10.mark,third:state.third};
 const out={towns:0,wings:0,voids:0,porticos:0,quads:0,triangles:0,stacked:0,guards:0,coverage:0,rise:0,landings:0,
    stable:0,hover:0,drift:0,drop:0,frames:0,checks:0,failures:{},failed:[]};
 const {ceil,floor,round:nearest}=Math;
 const round=x=>+x.toFixed(4);
 const dt=[.046,.097,.157,1/60];
 const check=(ok,label,...data)=>{
    out.checks++;
    if(ok)return;
    out.failures[label]=(out.failures[label]||0)+1;
    if(out.failed.length<24)out.failed.push([label,...data])
 };
 // Independent vertical ray against the two rendered face diagonals.
 function elevation(r,x,z){
    const a=r[0],u=x-a[0],v=z-a[2],k=1e-6;
    let y=-Infinity;
    for(let j=1;j<3;j++){
       const b=r[j],c=r[j+1],p=b[0]-a[0],q=b[2]-a[2],l=c[0]-a[0],n=c[2]-a[2],d=p*n-q*l;
       if(abs(d)<1e-9)continue;
       const f=(u*n-v*l)/d,g=(v*p-u*q)/d;
       if(f>=-k&&g>=-k&&f+g<=1+k)y=max(y,a[1]+f*(b[1]-a[1])+g*(c[1]-a[1]))
    }
    return y
 }
 const frame=t=>{state.time+=t;seek(t);out.frames++};
 function land(o,x,z,top,label,mustLand){
    clearKeys();place(x,z,0,-.25,top+22);toggleWing();
    const d=dt[out.landings%dt.length];
    check(state.travel==='wing','起飞',o.key,o.index,label,x,z,top);
    if(state.travel!=='wing')return;
    toggleWing();out.landings++;
    let low=P.y;
    if(out.landings%2)keys.add('ShiftLeft');
    for(let j=0;j<ceil(9/d)&&state.travel==='wing'&&state.autoLand;j++){frame(d);low=min(low,P.y)}
    clearKeys();const at=P.y;
    for(let t=0;t<1.21;t+=.074)frame(.074);
    out.drop=max(out.drop,at-P.y);out.drift=max(out.drift,hypot(P.x-x,P.z-z));
    const settled=!state.travel&&!state.autoLand&&grounded&&abs(P.y-top)<.121&&!blocked(x,z,P.y);
    const hold=state.travel==='wing'&&!state.autoLand&&Flight10.fit(x,P.y,z)&&P.y>=top-.041;
    if(settled)out.stable++;
    if(hold)out.hover++;
    check((settled||hold&&!mustLand)&&abs(at-P.y)<.213&&hypot(P.x-x,P.z-z)<.002&&low>=top-.125,
       '天窗着陆',o.key,o.index,label,round(x),round(z),round(top),round(P.y),grounded,state.travel)
 }
 const silent={};
 for(const k of ['panel','face','bulb','box','pole','disc','hoop','pipe'])silent[k]=()=>{};
 const key=p=>nearest(p[0]*10000)+','+nearest(p[1]*10000)+','+nearest(p[2]*10000);
 const tri=(a,b,c)=>key(a)+'/'+key(b)+'/'+key(c);
 const shell=GalleriaBuild10.shell||GalleriaArt10.draw;
 try{
    clearKeys();state.started=true;state.seat=0;state.peer=null;sound.enabled=false;
    for(const mall of Galleria10.malls){
       out.towns++;
       const gate=mall.gate;
       let rain=0;
       GalleriaBuild10.entranceRoof(gate.wing,null,null,(a,b,c,d)=>{
          for(const [r,t] of [[b,c],[c,d]]){
             const x=gate.x+(a[0]+r[0]+t[0])/3,z=gate.t+(a[2]+r[2]+t[2])/3;
             const y=mall.G+(a[1]+r[1]+t[1])/3,top=Skins10.support(x,z,y+.0005,0,-Infinity);
             check(y>mall.G+4.7&&y<mall.G+7.66&&abs(top-y)<.002,'正门雨棚',mall.title,x,z,y,top);rain++
          }
       });
       check(rain>80,'正门雨棚构件',mall.title,rain);
       if(rain>80)out.porticos++;
       for(const o of mall.wings){
          out.wings++;
          const roof=[],prior=o.roof;
          try{
             o.roof=(a,b,c,d,t=.2)=>roof.push([a,b,c,d||a,t]);
             shell(o,new T.Group(),silent,0)
          }finally{
             if(prior===undefined)delete o.roof;else o.roof=prior
          }
          out.quads+=roof.length;
          const fx=o.x,fz=o.z,fy=o.ys[1],label=o.key+'-'+o.index;
          const high=(x,z)=>roof.reduce((y,r)=>max(y,elevation(r,x,z)),-Infinity);
          const wanted=new Set();
          for(const r of roof)for(const v of [1,2]){
             const a=r[0],b=r[v],c=r[v+1];
             if(abs((a[0]-b[0])*(c[2]-b[2])-(a[2]-b[2])*(c[0]-b[0]))<1e-8)continue;
             const x=(a[0]+b[0]+c[0])/3,z=(a[2]+b[2]+c[2])/3,y=(a[1]+b[1]+c[1])/3;
             // Cornices can project past the next level by less than a
             // millimetre at a corner. Query the selected layer without
             // a shoe radius, then separately test real feet on landing.
             const sampled=Skins10.support(fx+x,fz+z,fy+y+.0005,0,-Infinity)-fy;
             out.triangles++;wanted.add(tri(a,b,c));
             out.rise=max(out.rise,y-o.H);
             if(Skins10.support(fx+x,fz+z,Infinity,0,-Infinity)>fy+y+.001)out.stacked++;
             check(abs(sampled-y)<.002,'剖面高度',label,round(x),round(z),round(y),round(sampled))
          }
          const g=new T.Group();
          shell(o,g,{...silent,face(a,b,c,d){
             if(a[1]<0)return;
             wanted.delete(tri(a,b,c));wanted.delete(tri(a,c,d))
          }},1);
          g.traverse(p=>{if(p.isMesh){p.geometry.dispose();p.material.dispose()}});
          check(!wanted.size&&roof.length,'可见屋盖',label,wanted.size,wanted.values().next().value);
          if(!roof.length)continue;
          for(const [i,h] of o.holes.entries()){
             out.voids++;
             for(const tx of [-.999,-.762,-.38,0,.192,.587,.999])for(const tz of [-.999,-.616,-.167,0,.287,.726,.999]){
                const x=h.x+tx*h.rx,z=h.z+tz*h.rz;
                const top=Skins10.support(fx+x,fz+z,Infinity,.003,-Infinity)-fy;
                out.coverage++;
                check(top>o.H,'中庭屋盖缺面',label,i,round(x),round(z),round(top),o.H)
             }
             const points=i||o.index?[[0,0]]:[[0,0],[.123,.288],[.444,.114],[.682,-.193],[-.887,.169],[.909,.905],[.999,.01],[1.12,.069]];
             for(const [u,v] of points){
                const x=fx+h.x+u*h.rx,z=fz+h.z+v*h.rz;
                const y=fy+high(x-fx,z-fz),contact=Flight10.base(x,z,y+64);
                out.guards++;
                check(!Flight10.fit(x,y-.13,z),'天窗穿透',label,i,round(x),round(z),round(y));
                check(abs(y-contact)<.194,'降落接触面',label,i,round(x),round(z),round(y),round(contact));
                land(o,x,z,contact,'中庭'+i+'/'+u+'/'+v,!u&&!v)
             }
          }
          const crest=roof.reduce((a,b)=>a[0][1]>b[0][1]?a:b);
          const X=fx+crest[0][0],Z=fz+crest[0][2],top=Flight10.base(X,Z,fy+o.H+161);
          land(o,X,Z,top,'屋脊',false);
          // Test both rings, independently from the canopy below.
          const rings=roof.filter(r=>r[4]===1.993||r[4]===.941);
          for(let i=0;i<rings.length;i+=max(1,floor(rings.length/12))){
             const row=rings[i],x=fx+row.slice(0,4).reduce((a,p)=>a+p[0]*.25,0),z=fz+row.slice(0,4).reduce((a,p)=>a+p[2]*.25,0);
             const deck=fy+elevation(row,x-fx,z-fz);
             check(abs(Flight10.base(x,z,deck+11)-deck)<.02,'高环表面',label,i);
             land(o,x,z,deck,'高环'+i,true)
          }
       }
    }
    check(out.towns===Boroughs10.towns.length&&out.wings>=out.towns&&out.voids>=out.towns*2,'覆盖城区');
    check(out.landings>=out.wings+out.voids&&out.stable>=out.voids,'着陆覆盖')
 }finally{
    clearKeys();state.travel='wing';state.autoLand=false;
    for(let j=0;j<22&&Flight10.mark!==save.mark;j++)Flight10.notch(Math.sign(save.mark-Flight10.mark));
    state.peer=save.peer;state.seat=save.seat;state.time=save.time;state.nav=save.nav;state.started=save.started;
    state.third=save.third;sound.enabled=save.snd;
    place(save.p.x,save.p.z,save.p.yaw,save.p.pitch,save.p.y)
 }
 return out
})()
