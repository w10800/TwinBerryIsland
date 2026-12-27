(()=>{
 // Evaluate inside the running game after settling, with the real camera.
 // This probe does not refresh the scene, move the player or touch the save.
 const s=partial9.sward10;if(!s)return JSON.stringify({failed:['sward10 missing']});
 const r=s.stats(),eye=cam.position;
 const result={...r,eye:eye.toArray(),agl:eye.y-groundY(eye.x,eye.z),roots:0,checked:0,
   visibleByBand:[0,0,0,0,0],maxYError:0,age:0,failed:[]};
 const bad=(why,p)=>{if(result.failed.length<24)result.failed.push([why,p])};
 let total=0;
 for(const o of s.root.children){
  const g=o.geometry,n=g.instanceCount;
  total+=n*g.index.count/3;
  if(o.material.transparent)continue;
  const a=g.attributes.swOrigin,m=g.attributes.swMotion;
  const limits=o.material.uniforms.swLimits.value,t=o.material.uniforms.swClock.value;
  const rad=o.name.includes('blade')?.566:o.name.includes('tuft')?.793:o.name.includes('haze')?1.054:.364;
  if(!Number.isInteger(n)||n<0||n>a.count)bad('capacity',o.name);
  result.roots+=n;
  for(let j=0;j<n;j++){
    const x=a.getX(j),y=a.getY(j),z=a.getZ(j),d=Math.hypot(eye.x-x,eye.y-y,eye.z-z);
    if(!Number.isFinite(x+y+z))bad('finite',o.name);
    if(d>=limits.x&&d<limits.w)result.visibleByBand[d<5?0:d<17?1:d<40?2:d<60?3:4]++;
    result.age=Math.max(result.age,t-m.getZ(j));
    if(j%17)continue;
    result.checked++;
    const p=[x,y,z],h=surfaceAt(x,z,y),error=Math.abs(y-h);
    result.maxYError=Math.max(error,result.maxYError);
    if(!Number.isFinite(h)||error>.039)bad('height',p);
    if(coast(x,z)>-13.82||y<1.31)bad('shore',p);
    if(partial9.meadowParks?.reserved(x,z,rad)||Arteries10.distance(x,z)<rad+.51||
       CoastLink100.reserved(x,z,rad+.56)||partial9.roads?.distance(x,z)<rad+.58||
       TownWays10.reserved(x,z,rad+.62)||partial9.passRoad?.reserved(x,z,rad+.66)||
       partial9.flyover?.reserved(x,z,rad+.7)||partial9.footbridge?.reserved(x,z,rad+.48)
    )bad('protected',p);
    if(x>=1834&&x<=4870&&z>=-503&&z<=108)bad('airport',p);
    const k=locKey(x,z);
    for(const table of [walls,floors])for(const b of table.get(k)||[])
      if(b.top>y-.16&&hit(b,x,z,rad))bad('solid',p);
    if(Skins10.support(x,z,1e4,rad,-100)>y-.16)bad('deck',p)
  }
 }
 if(total!==r.faces||total>300000||r.budget>300000)bad('triangles',total);
 if(game.inside()&&total)bad('underground',total);
 result.settled=!r.waiting;
 return JSON.stringify(result)
})()
