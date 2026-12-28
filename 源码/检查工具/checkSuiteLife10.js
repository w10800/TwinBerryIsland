(()=>{
 // Optional disposable districts.cjs expression. The checks do not buy
 // anything or write a save. Door trials use the same frame update as play.
 const old={...P},lastPeer=state.peer,pos=cam.position.clone(),q=cam.quaternion.clone();
 const failed=[],seen=new Set(),forms=new Set(),hands=new Set();
 const report={floors:0,wings:0,public:0,homes:0,doors:0,meshes:0,walk:0,checks:0,failed};
 const check=(v,...a)=>{report.checks++;if(!v&&failed.length<24)failed.push(a);return v};
 function roll(){for(let i=0;i<21;i++)SuiteLife10.advance(state.time,.034)}
 try{
  state.peer=null;
  for(const town of Boroughs10.towns)for(const b of town.buildings){
   for(let k=1;k<b.n;k++){
    report.floors++;
    const r=SuiteLife10.get(b,k);if(!r)continue;
    const {W,id,home}=r.plan,h=b.level[k],name=[town.key,b.no,k+1];
    report.wings++;report[home?'homes':'public']++;forms.add(b.form);hands.add(b.hand);
    const at=(x,z)=>b.at(r.side*(9.81+x),r.dir*z,h);
    const put=(x,z,word)=>{
     const p=at(x,z);
     place(p.x,p.z,-b.a,-.06,h);
     check(!solidAtFoot(p.x,p.z,h,.331,1.846,false)&&abs(surfaceAt(p.x,p.z,h)-h)<.081,name,word,'pad');
     const a=Boroughs10.forPlayer();
     check(a&&a.label.includes(word),name,word,a?.label);
     return a
    };
    put(W-1.458,0,home?'准备简餐':'补水与茶点');
    const visit=!seen.has(id+'/'+b.hand);
    for(let j=0;j<2;j++){
     const v=j?3.295:-3.137,g=r.gates[j],a=put(-.612,v,'拉开移门');
     const p=at(0,v);
     check(solidAtFoot(p.x,p.z,h,.277,1.823,false)===g.lock,name,j,'door lock');
     if(!visit||!a?.label.includes('拉开移门'))continue;
     try{
      a.fn();roll();
      check(g.travel===1&&g.lock.top<h+.004,name,j,'open');
      for(let i=1;i<=22;i++){
       const w=at(-.612+.059*i,v);
       if(!check(traverseGround(w.x,w.z)&&abs(P.y-h)<.097,name,j,'walk',i))break;
       report.walk++
      }
      const right=Boroughs10.forPlayer();
      check(right?.label.includes(j?(home?'休息与灯光':'自助清洗'):'盥洗与淋浴'),name,j,'inner E',right?.label);
      const e=at(-.612,v);
      place(e.x,e.z,-b.a,-.06,h);
      state.peer={...p,mode:''};Boroughs10.forPlayer()?.fn();
      check(g.target===1,name,j,'peer guard');state.peer=null;
      report.doors++
     }finally{
      state.peer=null;
      const c=put(-.612,v,'合上移门');
      if(c?.label.includes('合上移门'))c.fn();roll();
      check(!g.travel&&g.lock.top>h+2.31,name,j,'close')
     }
    }
    if(visit){
     seen.add(id+'/'+b.hand);
     const p=at(-.666,0);cam.position.set(p.x,h+1.61,p.z);Boroughs10.refresh(cam,2,true);
     const start=at(0,0);
     const g=Boroughs10.root.children.find(o=>o.visible&&o.name===id&&o.position.distanceTo(new V(start.x,h,start.z))<.03);
     if(!check(g,name,'not drawn'))continue;
     check(g.scale.x===b.hand*r.side&&g.scale.z===r.dir,name,'bad mirror');
     let tri=0,draw=0;
     g.traverse(o=>{if(o.geometry){tri+=o.geometry.index.count/3;draw++}});
     check(tri>0&&tri<10000&&draw<=15,name,'near geometry',tri,draw);report.meshes++
    }
   }
  }
  check(forms.size===8&&hands.size===2&&report.meshes===18&&report.doors===36,'coverage',report.meshes,report.doors);
 }finally{
  state.peer=lastPeer;place(old.x,old.z,old.yaw,old.pitch,old.y);
  cam.position.copy(pos);cam.quaternion.copy(q);cam.updateMatrixWorld(true);Boroughs10.refresh(cam,2,true)
 }
 return JSON.stringify(report)
})()
