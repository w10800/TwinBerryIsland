(()=>{
 // Closure expression, usable by the district runner after the game loads.
 const A=Arteries10,L=Liner100,R=A.routes[13],bank=Province.pearl10;
 const failed=[],f=x=>Math.round(x*1000)/1000;
 let checks=0,wet=0,clear=1e6,bank10=1e6,closest=1e6,grade=0,minRadius=1e6,
   free=0,highest=-1,walk=0,parallel=0,maxFill=0,maxCut=-1e5,travel=0,wheels=0,worstWheel=0,
   tall=0,channel=0,above=0,grade118=0,stationary=0,peak=0;
 function expect(ok,...why){checks++;if(!ok&&failed.length<24)failed.push(why)}
 const history={...P},saved={peer:state.peer,time:state.time,seat:state.seat,nav:state.nav};
 const keys13=['road','traffic','liner','greenway','guests','pearlCruise','coastRide','riverRide'];
 const moving=keys13.map(k=>partial9[k]);
 try{
   state.peer=null;clearKeys();
   for(const k of keys13)partial9[k]=null;
   expect(A.routes.length===31&&L.lines.length===31&&L.stops.length===62,'network');
   expect(R.a==='step'&&R.b==='grove'&&R.portA==='N'&&R.portB==='S','station directions');
   expect(R.length<1300&&R.length>900,'length',R.length);
   for(const [site,pt,tangent] of [['step',R.row[0],-1],['grove',R.row.at(-1),-1]]){
      const q=Boroughs10.towns.find(n=>n.key===site);
      expect(abs(pt.x-q.x)<.01&&abs(abs(pt.z-q.z)-q.d*.79)<.01&&abs(pt.y-q.G)<.01,
             'portal',site,pt.x,pt.y,pt.z);
      expect(abs(pt.tx)<.001&&pt.tz*tangent>.999,'tangent',site);
      const end=site==='step'?0:R.length;
      for(let n=0;n<48;n++)expect(abs(R.at(end+(site==='step'?n:-n)).y-q.G)<.01,'level',site,n)
   }
   // Width, body clearance and actual support across the entire corridor.
   for(let j=1;j<R.row.length;j++){
      const a=R.row[j-1],b=R.row[j];
      grade=max(grade,abs(b.y-a.y)/a.len);highest=max(highest,a.y,b.y);
      expect(b.y>=a.y-.0001,'unnecessary crest',j);
      if(j<R.row.length-1){
         const t=abs(Math.atan2(a.tx*b.tz-a.tz*b.tx,a.tx*b.tx+a.tz*b.tz));
         if(t>.00001)minRadius=min(minRadius,(a.len+b.len)/2/t)
      }
      const edge=bank.at(a.x).n-a.z;
      if(edge>0&&edge<118&&abs(a.tx)>abs(a.tz))parallel+=a.len;
      const n=Math.ceil(a.len/.413);
      for(let k=0;k<n;k++){
        const s=a.d+(b.d-a.d)*k/n;
        for(let w=-A.half;w<=A.half;w+=.5){
           const p=R.at(s,w),h=A.surface(p.x,p.z,p.y),u=bank.at(p.x);
           const gap=min(-coast(p.x,p.z),max(u.n-p.z,p.z-u.s));
           const floor=groundY(p.x,p.z);
           expect(Number.isFinite(h)&&abs(h-p.y)<.22&&h>floor-.011,'surface',j,w,f(h),f(floor));
           maxCut=max(maxCut,floor-h);
           if(u.n-p.z>=118)maxFill=max(maxFill,h-floor);
           if(gap<=10)bank10=min(bank10,h-1.023);
           if(gap<=0){
             const obj=solidAtFoot(p.x,p.z,0,.032,11,false);
             wet++;clear=min(clear,h-1.023);
             expect(!obj&&a.mask===3,'water clearance',j,w,obj?.kind||obj)
           }
           if(!w||abs(w)===8||abs(w)===22){
             expect(Flight10.fit(p.x,118,p.z),'118m flight',j,w,f(p.x),f(p.z));free++
           }
           walk++
        }
      }
   }
   for(const [x,z,y,top,id] of A.columns)if(id===13){
      const u=bank.at(x),margin=min(-coast(x,z),max(u.n-z,z-u.s));
      closest=min(closest,margin);tall=max(tall,top-y);
      expect(margin>11&&y<=groundY(x,z)+.02&&top>y,'foundation',f(x),f(z),f(margin))
   }
   expect(maxFill<1.5&&maxCut<.011&&highest<100&&grade<.113&&minRadius>40,'alignment',maxFill,highest,grade,minRadius);
   expect(parallel<5&&clear>11&&bank10>11&&wet>10000&&tall<33,'crossing',parallel,clear,bank10,tall);
   // Sample the formerly bare bluff in bank-relative coordinates.
   let sum=0,rows=0,maxDrop=0;
   for(let x=1000;x<=2500;x+=4){
     const edge=bank.at(x).n;
     const bench=groundY(x,edge-118);
     sum+=bench;rows++;peak=max(peak,bench);
     expect(bench<91&&Flight10.fit(x,118,edge-118),'river flight',x,f(bench));
     for(let d=16;d<=118;d+=2){
       const z=edge-d;
       const gradient=hypot(groundY(x+2,z)-groundY(x-2,z),groundY(x,z+2)-groundY(x,z-2))*.25;
       grade118=max(grade118,gradient);
       expect(gradient<1.19,'scarp',x,d,f(gradient));above++
     }
   }
   expect(sum/rows<54,'bank mean',sum/rows);
   // Validate both intercity coaches by the actual cubic seat path.
   for(const stop of [L.lines[13].a,L.lines[13].b]){
     const p={};
     for(let t=0;t<stop.time;t+=.043){
       L.alignment(stop,t,p);
       for(const k of [-1.572,1.572])for(const w of [-1.021,1.021]){
         const x=p.x+k*p.s+w*p.c,z=p.z-k*p.c+w*p.s,y=p.y+k*sin(p.pitch),h=surfaceAt(x,z,y);
         const hit=solidAtFoot(x,z,y+.106,.23,2.792,false);
         expect(!hit&&abs(h-y)<.16,'coach',stop.index,f(t),hit?.kind||hit,f(y-h));
         worstWheel=max(worstWheel,abs(h-y));wheels++
       }
     }
   }
   // Check the two launch steps and both original navigation tracks.
   for(const s of TideLandings10.stops){
     expect(surfFree(s.launch.x,s.launch.z,s.launch.yaw),'landing',s.id);
   }
   for(let x=0;x<=8640;x+=2)for(const dir of [true,false]){
      const z=RiverRun10.lane(x,dir);
      expect(coast(x,z)>3&&groundY(x,z)<-.317,'river',x,z);channel++
   }
   // Surface traversal also verifies that the standing player cannot
   // fall between the station and the first road section.
   for(const direction of [1,-1])for(const w of [-22.15,-18.875,-8,-4.32,0,4.32,8,18.875,22.15]){
     const n=Math.ceil(R.length/.271),point=i=>R.at((direction===1?i:n-i)*R.length/n,w);
     const start=point(0);
     place(start.x,start.z,start.yaw,0,start.y);state.travel=w?'scooter':'';
     for(let i=1;i<=n;i++){
       const p=point(i);P.yaw=p.yaw+(direction===1?0:PI);
       const ok=traverseGround(p.x,p.z)&&abs(P.y-p.y)<.22;
       expect(ok,'traverse',i,w,direction);
       if(!ok)break;
       travel++
     }
   }
 }finally{
    clearKeys();keys13.forEach((k,i)=>partial9[k]=moving[i]);
    Object.assign(state,saved);place(history.x,history.z,history.yaw,history.pitch,history.y)
 }
 return {failed,checks,length:f(R.length),highest:f(highest),grade:f(grade*100),minRadius:f(minRadius),parallel:f(parallel),
   northFill:f(maxFill),roadSamples:walk,travel,free,channel,wet,clear:f(clear),bank10:f(bank10),closest:f(closest),tall:f(tall),
   peak118:f(peak),bankSamples:above,grade118:f(grade118),wheels,worstWheel:f(worstWheel)}
})()
