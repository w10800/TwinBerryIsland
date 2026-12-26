(()=>{
 const q=Grotto10,g=q.path,bad=[],f=x=>+x.toFixed(3);
 const status={samples:0,walks:0,air:0,fit:0,out:0,views:0,foot:0,links:0,geometry:0,tri:0,mb:0,solids:q.wallCount,err:0,bad};
 const fail=(...a)=>{status.err++;if(bad.length<15)bad.push(a)};
 state.travel='';state.peer=null;state.started=true;state.modal='';sound.enabled=false;
 if(Trips.active)Trips.leave(true);
 const trace=(u,v,d)=>{const y=walkSupport10(u,v,P.y);
  if(!traverseGround(u,v,P.y)){
   const r=solidAtFoot(u,v,y);
   fail(d,f(u),f(v),f(P.y),f(y),r?.kind||r||'height',r?.x,r?.z,r?.top);return false
  }
  riseAndFall(.011);return true
 };
 for(let side of [0,-.44,.44])for(let k of [1,-1]){
  const p=g.at(k>0?0:g.length,side);
  place(p.x,p.z,0,0,supportAt(p.x,p.z,p.y));let ok=true;
  const count=Math.ceil(g.length/.077);
  for(let i=1;i<=count;i++){
   const d=g.length*(k>0?i/count:1-i/count),t=g.at(d,side);
   status.samples++;
   if(!trace(t.x,t.z,[k,side,f(d)])){ok=false;break}
   status.foot=max(status.foot,f(abs(P.y-t.y)));
   if(abs(P.y-t.y)>.449){fail('off deck',f(d),side,P.y,t.y);ok=false;break}
  }
  if(ok)status.walks++
 }
 for(let i of [0,1])for(let k of [-1,1]){
  const a=Massif.rim.at(g.ties[i]+k*3.3),b=g.at(i?g.length-3.42:3.42);
  for(let d of [1,-1]){
   let u=d===1?a:b,v=d===1?b:a;place(u.x,u.z,0,0,supportAt(u.x,u.z,u.y));
   let ok=true;for(let j=1;j<=100;j++)if(!trace(R8.lerp(u.x,v.x,j*.01),R8.lerp(u.z,v.z,j*.01),['link',i,k,d])){ok=false;break}
   if(ok)status.links++
  }
 }
 for(let x=-1258.8;x<-1111;x+=1.573){
  const p=g.byX(x),z=p.z;
  if(!Flight10.fit(x,p.y+1.901,z))fail('low flight blocked',x,p.y,z);
  const h=Flight10.ceiling(x,z,p.y+1.91),y=Flight10.base(x,z,390);
  if(!Flight10.fit(x,y+.066,z))fail('high flight blocked',x,y,z);
  if(h<350){
   if(Flight10.fit(x,h+1.6,z)||h<=p.y+1.94)fail('ceiling',x,h);
   if(y<=p.y+3.8||Flight10.fit(x,y-1.06,z))fail('roof',x,y,p.y);
   status.fit++
  }
  status.air++
 }
 status.landing=[];
 for(let x of [-1251,-1218,-1174,-1146,-1116]){
  const p=g.byX(x),z=p.z,roof=Flight10.base(x,z,455),ceiling=Flight10.ceiling(x,z,p.y+1.03);
  const neutral={x:0,z:0,f:0,side:0};
  place(x,z,0,0,p.y+1.13);state.travel='wing';Flight10.reset();
  keys.add('Space');keys.add('ShiftLeft');
  for(let i=0;i<38;i++)Flight10.update(.055,neutral);
  keys.delete('Space');keys.delete('ShiftLeft');
  const below=P.y;
  if(below>ceiling+.02||below<p.y+1.1)fail('up through rock',x,below,ceiling);
  place(x,z,0,0,roof+11);state.travel='wing';Flight10.reset();
  state.autoLand=true;flight.descentAge=0;
  for(let i=0;i<93&&state.travel==='wing';i++)Flight10.update(.037,neutral);
  status.landing.push([x,f(below),f(ceiling),f(P.y),f(roof)]);
  if(state.travel||abs(P.y-roof)>.37||blocked(P.x,P.z,P.y))fail('landing',x,roof,P.y);
 }
 const seen=new Set();
 q.root.traverse(o=>{
  let a=o.geometry;if(!a||seen.has(a))return;seen.add(a);status.geometry++;
  const n=a.attributes.position.count;
  for(let [key,c] of Object.entries(a.attributes)){
   if(!c.array.every(Number.isFinite)||c.count!==n)fail('geometry',key,o.name);
   status.mb+=c.array.byteLength
  }
  if(a.index){status.mb+=a.index.array.byteLength;if(!a.index.array.every(j=>j>=0&&j<n))fail('index',o.name)}
  status.tri+=(a.index?.count??n)/3
 });
 status.mb=f(status.mb/1048576);
 if(typeof warpSite==='function'){
  for(let id of q.entries)for(let seat of [0,1]){
   const p=warpSite(id,seat);
   if(!p||blocked(p.x,p.z,p.y))fail(id,seat,p);else status.out++
  }
  for(const a of q.actions){
   place(a.x,a.z,0,0,supportAt(a.x,a.z,a.y));discover();
   if(state.nearest!==a)fail('action',a.label,state.nearest?.label);
   else{interact();if(!state.modal)fail('no menu',a.label);else closeSheet();status.views++}
  }
  for(let i of [1,0,2]){
   const site=q.picks[i],pt=g.byX(site.x);
   place(pt.x,pt.z,0,0,supportAt(pt.x,pt.z,pt.y));discover();interact();
   $('choice'+site.answer)?.click();$('choice0')?.click();
   if(!Trips.active||!q.collected.has(i))fail('survey',site.title);
   if(Trips.active){Trips.press('KeyF');Trips.tick(.02);Trips.lens(state.time,.02);Trips.press('KeyE')}
   if(state.modal)closeSheet()
  }
  status.completed=q.collected.size;
 }
 return status
})()
