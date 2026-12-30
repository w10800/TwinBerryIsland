for(const [key,name,X,Z,w,d,style,rise] of districts){
 const variant=ordering.indexOf(key),dense=[1,2,3,5].includes(style),sx=dense?84:92,sz=dense?74:82,y=rise+1.758;
 const q={x:X,z:Z,key,name,G:y-.024,sx,sz,dense,eastCourt:variant<4?{}:null};
 const {x,z}=reservedCentre104(q);
 const apron=Math.max(.33,Math.abs(z-Z)-24-23.72);
 const id='city'+key+'_twin',root=R8.group(id,scene,x,y,z),group=R8.group('互动',root);
 const at=(u,h,v)=>new V(x+u,y+h,z+v),actions=[],counters=[];
 const box=(u,v,w,d,b,h,k='wall',a=0)=>block(x+u,z+v,w,d,a/rad,y+b,y+h,k);
 const skin=h=>Skins10.create(x,y,z,h);
 const counter=(title,u,b,v,a,goods)=>{counters.push({title,u,b,v,a,goods});return ()=>{}};
 const action=(u,b,v,r,title,fn)=>{const a=R8.action(x+u,y+b,z+v,r,title,fn,()=>abs(P.y-y-b)<1.17,.493);actions.push(a);return a};
 const site={name,id,x,y,z,a:0,variant,type:'twin',town:q,q,root,group,at,actions,counters,box,skin,counter,action,m:silent,fine:silent,far:silent};
 plazaEdges10({...site,reuse:true});box(0,24+apron*.5,8.15,apron+.015,-.286,0,'slab');
 if(q.eastCourt){plazaEdges10({...site,offset:84,reuse:true});box(84,24+apron*.5,8.15,apron+.11,-.29,0,'slab')}
 const render=args.includes('--proof')&&args.includes('--set='+key);
 if(render){site.m=R8.model(R8.group('结构',root),false);site.fine=R8.model(R8.group('饰面',root),false)}
 site.info=Twin10(site);places.push(site);
 if(render){site.m.end();site.fine.end()}
}
packScene9.finish();
const A=TwinOffices104;
