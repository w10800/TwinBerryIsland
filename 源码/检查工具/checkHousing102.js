(()=>{
 // Isolated construction only. No changes to the current character,
 // account, land ownership, server, active visitors, camera or World.
 const root=new T.Group(),failed=[];
 let plans=0,legacy=0,gates=0,clear=0,routes=0,sales=0,passes=0,steps=0;
 const check=(value,...context)=>{if(!value&&failed.length<40)failed.push(context)};
 function inspect(plot){
  const before=JSON.stringify(plot),label=[plot.kind,plot.style,plot.level,plot.blueprint?.name].join('/');
  let unit,guest;
  try{
   if(plot.blueprint)check(Build9.validate(plot.blueprint).ok,label,'blueprint rejected');
   unit=Build9.make(root,plot);
   const open=unit.gates;
   if(plot.blueprint)check((open?.specs.length||0)===plot.blueprint.edges.filter(e=>e.type==='door').length,label,'door count');
   for(const b of unit.boxes)check(b.slice(0,7).every(Number.isFinite)&&b[2]>0&&b[3]>0&&b[6]>b[5],label,'collider',b);
   for(const d of open?.specs||[]){
    gates++;const p={x:d.x,y:d.y,z:d.z};
    open.tick(.017,p);check(d.open===1,label,'arrival');
    for(const v of d.parts){
     const matrix=new T.Matrix4();v.pool.mesh.getMatrixAt(v.j,matrix);
     const q=new V().setFromMatrixPosition(matrix);
     const l=Math.abs((q.x-d.x)*d.nz-(q.z-d.z)*d.nx);
     check(l-v.W/2>=d.w-.002,label,'sill blocked',l,v.W)
    }
    for(let j=0;j<18;j++)open.tick(.078);
    check(d.open===0,label,'door did not close');
    open.tick(.01,null,p);check(d.open===1,label,'peer');
    clear++
   }
   for(const stock of [0,1,7,12])unit.update(stock+1,{...plot,stock,displayItem9:stock===7?'tea':'jam',lit:stock!==1});
   if(plot.kind==='shop'){
    const plan=plot.blueprint||{items:[{id:'display',type:'shelf',l:0,x:4.209,z:-.341,q:3},{id:'till',type:'counter',l:0,x:0,z:-4.347,q:0}]};
    const view=plot.blueprint?unit:{...unit,actions:[{id:'display',x:2.424,y:.22,z:-.26},{id:'till',x:0,y:.22,z:-2.704}]};
    const first=sales;guest=Build9.visitor(root,view,plan,()=>sales++);
    check(guest.route,label,'route');
    if(guest.route){
     routes++;
     for(let j=0;j<734;j++){
      const p=guest.rig.position;
      open.tick(.052,null,null,p);guest.update(.052,true);steps++;
      for(const d of open.specs){
       if(d.y>1)continue;
       const x=p.x-d.x,z=p.z-d.z;
       if(Math.abs(x*d.nz-z*d.nx)<d.w&&Math.abs(x*d.nx+z*d.nz)<.33){
         check(d.open===1,label,'visitor gate');passes++
       }
      }
     }
     check(sales>first,label,'no visit completed')
    }
   }
   check(before===JSON.stringify(plot),label,'serialized data changed')
  }catch(e){check(false,label,String(e))}
  finally{guest?.dispose();unit?.dispose()}
 }
 const fresh=(kind,style,level,blueprint)=>({kind,style,level,blueprint,stock:8,price:28,product:'jam',name:'风铃'});
 for(const k of ['house','shop','factory'])for(let i=0;i<3;i++)for(let l=1;l<=3;l++){inspect(fresh(k,i,l,null));legacy++}
 for(const k of ['house','shop','factory','mixed','blank'])for(let i=0;i<3;i++){
   inspect(fresh(k==='blank'?'house':k==='mixed'?'shop':k,i,1,Build9.template(k,i)));plans++
 }
 check(legacy===27&&plans===15&&routes===15&&sales>=15&&passes>0&&gates===clear&&gates>90&&root.children.length===0,'totals');
 return {ok:!failed.length,legacy,plans,routes,sales,steps,gates,clear,passes,failed}
})()
