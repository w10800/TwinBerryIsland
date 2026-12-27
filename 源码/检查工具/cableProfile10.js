(()=>{
 // Read-only in the game's existing closure. Distances and elevations are metres.
 const C=Cable10,M=Massif,G=Trails.gliding,failed=[],f=x=>+x.toFixed(5);
 let cases=0;
 function test(ok,...msg){cases++;if(!ok&&failed.length<18)failed.push(msg)}
 const pylons=C.pylons.map(p=>{
   const y=max(groundY(p.x,p.z),M.height(p.x,p.z),Cladding.top(p.x,p.z),Ridge.height(p.x,p.z));
   test(abs(y-p.ground)<.001,'ground',p.s);
   test(p.upper>p.lower&&p.upper<p.height-12,'trestle',p.s);
   for(let q of p.feet){
     const Y=max(groundY(q.u,q.v),M.height(q.u,q.v),Cladding.top(q.u,q.v),Ridge.height(q.u,q.v));
     test(abs(q.y-Y)<.001&&q.bottom<Y&&q.seat>Y,'foundation',p.s,q.a,q.b);
     test(M.roadDistance(q.u,q.v)>5&&M.walkDistance(q.u,q.v)>4,'rail/trail',p.s,q.a,q.b);
     test(!(q.u>-334&&q.u<-219&&q.v<-227&&q.v>-389),'hotel',p.s);
   }
   return [p.s,f(p.x),f(p.z),f(p.ground),f(p.height-p.ground)]
 });
 const spans=[],sag=[];
 for(let [i,p] of C.pylons.entries())if(i){
   const a=C.pylons[i-1].s,b=p.s;
   spans.push(f(b-a));test(b-a<=160.001,'span',i);
   const dip=(C.level(a)+C.level(b))/2-C.level((a+b)/2);
   sag.push(f(dip));test(dip>.1&&dip<7,'sag',a,b,dip)
 }
 test(pylons.length===7&&C.level(0)===82&&C.level(C.D)===540,'terminals');
 let terrain=1e4,low=1e4,crossing=1e4,wing=1e4,critical=null;
 for(let d=0;d<=C.D;d+=.162){
   const y=C.level(d);
   for(let k of [-1,1])for(let u of [-2.304,0,2.304])for(let v of [-1.536,1.536]){
     const [x,,z]=C.across(d+u,k*C.lane+v,y);
     const gap=y-.324-max(groundY(x,z),Ridge.height(x,z),M.height(x,z),Cladding.top(x,z));
     if(x>=-425&&x<=-220)low=min(low,y-.324);
     terrain=min(terrain,gap);test(gap>.007,'cabin terrain',d,x,y,z,gap);
     const b=solidAtFoot(x,z,y-.297,.114,3.41,false);
     test(!b,'cabin walls',f(d),f(x),f(y),f(z),b?.kind)
   }
 }
 test(low>150,'low',low);
 for(let r of M.rails)for(let d=0;d<r.length;d+=.065){
   const p=r.at(d),[s,v]=C.along(p.x,p.z);
   if(abs(v)<7.3&&s>=0&&s<C.D)crossing=min(crossing,C.level(s)-p.y-8.487-.324)
 }
 test(crossing>2&&crossing<1e4,'train crossing',crossing);
 for(let d=0;d<=G.length;d+=.25)for(let k=-19;k<=19;k+=.5){
   const a=R8.smooth(463,413,d),p=M.spot(d,k*a,G.floor(d)-5.488*a);
   const gap=p.y-M.clear(p.x,p.z);
   if(gap<wing){wing=gap;critical=[d,k,f(p.y),f(p.x),f(p.z)]}
   test(Flight10.fit(p.x,p.y,p.z),'glide',d,k)
 }
 test(wing>4,'wing envelope',wing,critical);
 let previous=-1,speed=0,tangent=0;
 for(let j=0;j<=20000;j++){
   const t=C.span*j/20000,s=C.resolve(t);
   if(j)speed=max(speed,hypot(s-previous,C.level(s)-C.level(previous))*2e4/C.span);
   tangent=max(tangent,abs(C.grade(s)-Math.atan2(C.level(s+.0001)-C.level(s-.0001),.0002)));
   test(Number.isFinite(s)&&s>previous,'station',j);previous=s
 }
 test(speed<22&&tangent<.0002,'speed/tangent',speed,tangent);
 const meshes=C.root.children.filter(o=>o.name.startsWith('连山 · 双向承载索'));
 let count=0,join=0,curve=0,end=[];
 for(let group of meshes){
   const o=group.children[0],p=o.geometry.attributes.position,n=p.count/54;
   test(group.children.length===1&&Number.isInteger(n)&&!!o.geometry.attributes.wireLay,'batch',group.name);
   for(let k=0;k<6;k++){
     const first=k*n*9,tail=first+9*(n-1);
     for(let j=0;j<9;j++){
       const v=new V().fromBufferAttribute(p,first+j);
       if(end[k*9+j])join=max(join,v.distanceTo(end[k*9+j]));
       end[k*9+j]=new V().fromBufferAttribute(p,tail+j)
     }
     let last=null;
     for(let j=first;j<=tail;j+=9){
       const [s]=C.along(p.getX(j),p.getZ(j)),h=p.getY(j)-C.hook-(k%3===2?.232:0);
       if(last)curve=max(curve,abs((last.h+h)/2-C.level((s+last.s)/2)));
       last={s,h};count++
     }
   }
 }
 test(meshes.length===10&&join<.0001&&curve<.0032,'wire continuity',join,curve);
 return JSON.stringify({cases,failed,pylons,spans,sag,length:f(C.length),total:f(C.total),maxSpeed:f(speed),
   terrain:f(terrain),low:f(low),crossing:f(crossing),wing:f(wing),critical,
   wire:{batches:meshes.length,sections:count,maxSeamM:join,maxChordErrorM:curve}})
})()
