// Optional hardware for the Cape stair landings and the west marine deck.
// Install after Villa10. No replacement geometry, glass, lights or colliders.
const CapeFrame10=(()=>{
 const {group,visibility,model,brushed:alloy,plain}=R8;
 const satin=0x9ba4a1,web=0x626f71,shoe=0x465458,gasket=0x2c383b,pearl=0xcbd1cd;
 const stats={};
 for(const id of ['A','D']){
  const site=byId[id],house=Villa10.homes[id].home;
  const g=group('平台支承 · '+id,house);
  const atRange=(label,r,cast)=>{
   const o=group(label,g);
   visibility(o,site.x,4,site.z,r);
   return model(o,cast)
  };
  const b=atRange('平台托座',127,true),f=atRange('梯侧节点',64,false);
  const info=stats[id]={flights:0,connections:0,bearings:0};
  // The host has already registered the flights in world space. Invert
  // its rotation to locate both saddles on the actual inclined stringers.
  for(const a of architecture.ramps){
   const [x,z]=project(site,a.x,a.z);
   if(Math.abs(x)>29||Math.abs(z)>16||a.hi-a.lo<3.8||a.r<1.09||a.r>1.15)continue;
   const [u,v]=project(site,a.x+a.l*a.s,a.z+a.l*a.c);
   const angle=Math.atan2(u-x,v-z),s=Math.sin(angle),c=Math.cos(angle);
   const run=a.l,rise=a.hi-a.lo,n=Math.ceil(rise/.172);
   const match=(X,Z)=>Math.abs(x-X)<.002&&Math.abs(z-Z)<.002;
   if(id==='A'?!match(27.762,15.55)&&!match(5.25,-11.971)&&!match(-19.8,6.318):
                 !match(16.4,-3.837)&&!match(-13.895,6.318))continue;
   const point=(d,k,h)=>[x+s*d+c*k,a.lo+rise*d/run+h,z+c*d-s*k];
   const rot=[0,angle,0],slope=[-Math.atan2(rise,run),angle,0];
   info.flights++;
   for(const side of [-1,1]){
    const k=side*(a.r-.055);
    // The continuous side member is already present. Finish its two ends
    // with a flush socket, a paired plate and cheek pins, in its own depth.
    for(const end of [0,run]){
     const d=end===0?.14:run-.14;
     b.panel(...point(d,k,-.18),.265,.264,.278,web,alloy,0,slope);
     for(const hand of [-1,1]){
      f.panel(...point(d,k+hand*.14,-.18),.021,.218,.252,satin,alloy,0,slope);
      for(const delta of [-.065,.065]){
       f.pole(point(d+delta,k+hand*.149,-.17),point(d+delta,k+hand*.163,-.17),.019,shoe,alloy,6)
      }
     }
     info.connections++
    }
    // No post is added in the landing opening. Clamp the end of the
    // existing glass to its stringer when the last bay is shorter.
    if(n%4)f.pole(point(run-.039,k,-.127),point(run-.039,k,1.033),.026,satin,alloy,8);
    for(let i=0;i<=n;i+=4){
     const d=run*i/n;
     f.panel(...point(d,k,.004),.096,.093,.102,shoe,alloy,0,slope);
     f.panel(...point(d,k,.051),.083,.019,.089,satin,alloy,0,slope);
     f.panel(...point(d,k,.974),.074,.067,.074,web,alloy,0,slope)
    }
    for(const d of [0,run]){
     const p=point(d,k,1.04);
     const delta=d===0?-.018:.018;
     f.pole(p,point(d+delta,k,1.04),.049,pearl,alloy,12)
    }
   }
   // A transverse cleat bears on the existing upper deck edge. Entire
   // section stays below finished floor and within the last step volume.
   b.panel(...point(run,0,-.236),2*a.r-.126,.231,.147,web,alloy,0,rot);
   f.panel(...point(run,0,-.361),2*a.r-.163,.019,.113,gasket,plain,0,rot)
  }
  if(id==='D'){
   // Only the exposed perimeter piles. The interior wet shelf and open
   // sea stair are deliberately clear of brackets. Slab soffit is 1.535 m.
   for(let j=0;j<5;j++){
    const z=-8.579+6.411*j;
    if(!j||j===4)b.panel(0,1.405,z,30.144,.26,.256,web,plain);
    for(let i=-3;i<=3;i++){
     if(i!==-3&&i!==3&&j&&j!==4)continue;
     const x=i*4.926;
     b.disc(x,1.119,z,.328,.151,shoe,alloy,12);
     b.panel(x,1.233,z,.801,.082,.805,satin,alloy);
     f.panel(x,1.284,z,.737,.02,.741,gasket,plain);
     const alongX=!j||j===4,weather=alongX?(j===0?-1:1):Math.sign(i);
     const foot=(u,v,h)=>alongX?[x+u,h,z+weather*v]:[x+weather*v,h,z+u];
     for(const side of [-1,1]){
      const u=side*.212;
      // Taper the web back into the galvanized flange.
      const a=foot(u,.123,1.492),d=foot(u,.123,1.282);
      f.face(a,d,foot(u,.349,1.282),foot(u,.349,1.303),pearl,alloy);
      f.disc(...foot(side*.321,.316,1.174),.029,.045,shoe,alloy,6)
     }
     info.bearings++
    }
   }
   for(const side of [-1,1])b.panel(14.778*side,1.413,4.243,.254,.244,26.187,web,plain);
   // An actual cantilever from the side beam to the low stair platform.
   for(const z of [-6.083,-4.143])b.panel(16.094,1.394,z,2.611,.282,.199,web,alloy);
   b.panel(17.353,1.404,-5.113,.141,.26,2.136,web,alloy)
  }
  b.end();f.end()
 }
 return stats
})();
