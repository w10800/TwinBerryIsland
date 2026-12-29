// The town street and the side path of the mountain highway already exist.
// Only bridge their outer seams. No cuts into the terrain or carriageway.
const LakeLinks100=(()=>{
 'use strict';
 const {group,model,lerp:L,hash}=R8,root=group('林间接驳 · 两湖步行入口'),links=[];
 const town=Boroughs10.towns.find(q=>q.key==='lake');
 const street=town.streets.find(r=>!r.orientation&&abs(r.cross-3436)<.1);
 const road=Arteries10.routes.find(r=>r.a==='hearth'&&r.b==='quiet');
 // Existing unguarded left verge, clear of the bus lane and of both piers.
 const stop=(road.row[150].d+road.row[151].d)*.5;
 const east={x:street.cross+4.388,z:street.a+3.26,y:town.G};
 const west=road.at(stop,-road.verge);
 const plans=[
  {label:'星环湖畔北街',entry:east,edge:[east.x,street.a+.117],via:[
    [3440.388,-2172],[3447,-2194],[3474,-2210],[3524,-2218],[3574,-2232],
    [3627,-2271],[3646,-2318],[3673,-2365],[3706,-2389],[3745,-2417],
    [3761,-2456],[3751,-2516],[3764,-2559],[3808,-2604]]},
  {label:'镜湖公路南侧',entry:west,edge:[road.at(stop,.131-road.width/2).x,road.at(stop,.131-road.width/2).z],
    via:[[-4627.96,-2979.76],[-4626.39,-2973.23],[-4614.1,-2961.49],
       [-4605.522,-2944.701],[-4607.72,-2934.622]]}
 ];
 const cells=new Map(),key=(x,z)=>Math.floor(x/32)*1024+Math.floor(z/32);
 function protect(x,z,r){
   const item={x,z,r};
   for(let u=Math.floor((x-r-6)/32);u<=Math.floor((x+r+6)/32);u++)
   for(let v=Math.floor((z-r-6)/32);v<=Math.floor((z+r+6)/32);v++){
      let k=u*1024+v;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(item)
   }
 }
 function reserved(x,z,r=0){
    const a=cells.get(key(x,z));if(!a)return false;
    for(let p of a)if((p.x-x)**2+(p.z-z)**2<(p.r+r)**2)return true;
    return false
 }
 function make(p,index){
   const trail=LakeWalk100.sites[index],a=p.entry,b=trail.entry,next=trail.track[4];
   const u=b.x-next.x,v=b.z-next.z,k=(index?7.6:12.3)/max(.001,hypot(u,v));
   const knots=[p.edge,...p.via,[b.x+u*k,b.z+v*k],[b.x,b.z]];
   const curve=new T.CatmullRomCurve3(knots.map(([x,z])=>new V(x,0,z)),false,'centripetal');
   curve.arcLengthDivisions=512;
   const length=curve.getLength(),n=Math.ceil(length/.79),step=length/n,r=index?1.13:1.239;
   const survey=[],points=[{x:a.x,y:a.y,z:a.z}];
   for(let j=0;j<=n;j++){
      const m=curve.getPointAt(j/n),t=curve.getTangentAt(j/n);
      let high=groundY(m.x,m.z);
      for(let side of [-1,1])high=max(high,groundY(m.x+side*r*t.z,m.z-side*r*t.x));
      const y=high+.104;
      survey.push({x:m.x,z:m.z,y,dx:t.x,dz:t.z});
      if(j%4===0)protect(m.x,m.z,3.184)
   }
   // Keep the existing endpoints exact. Broad steps span local hollows,
   // with one riser always below the collision solver's step allowance.
   survey[0].y=a.y+.019;
   survey[n].y=b.y;
   const rise=.294*step;
   for(let i=1;i<n;i++)survey[i].y=max(survey[i].y,survey[i-1].y-rise);
   for(let i=n-1;i>0;i--)survey[i].y=max(survey[i].y,survey[i+1].y-rise);
   for(let i=1;i<n;i++)survey[i].y=min(survey[i].y,a.y+.019+rise*i,b.y+rise*(n-i));
   const title=trail.name+' · 林间木径',moss=0x365746,slate=0x28414b,wood=0xa97b51,
      brass=0xb58e5b,amber=0xffdb9c,dark=0x584739;
   const edge=(p,w,y)=>[p.x+p.dz*w,y,p.z-p.dx*w];
   let m,frameAnchor,walked=0;
   const makeBatch=(i)=>{
      if(m)m.end();
      const anchor=survey[min(n,i+54)];
      frameAnchor=new V(anchor.x,anchor.y,anchor.z);
      m=model(R8.visibility(group(title,root,anchor.x,anchor.y,anchor.z),anchor.x,anchor.y,anchor.z,225),false)
   };
   const loc=p=>[p[0]-frameAnchor.x,p[1]-frameAnchor.y,p[2]-frameAnchor.z];
   const panel=(x,y,z,w,h,d,c,mat=R8.ipe,rot=0)=>m.panel(x-frameAnchor.x,y-frameAnchor.y,z-frameAnchor.z,w,h,d,c,mat,0,[0,rot,0]);
   const sideWall=(p,q,width,c)=>{
      const len=hypot(q[0]-p[0],q[2]-p[2]);
      const a=Math.atan2(q[0]-p[0],q[2]-p[2]);
      const x=(p[0]+q[0])*.5,z=(p[2]+q[2])*.5;
      block(x,z,width,len,a/rad,min(p[1],q[1])-.063,max(p[1],q[1])+1.035,'rail');
      for(let dy of [.593,.984])m.pole(loc([p[0],p[1]+dy,p[2]]),loc([q[0],q[1]+dy,q[2]]),dy>.9?.044:.015,c,dy>.9?R8.ipe:R8.brushed,5)
   };
   const last=[null,null];
   for(let i=0;i<n;i++){
      if(i%108===0)makeBatch(i);
      const p=survey[i],q=survey[i+1],x=(p.x+q.x)/2,z=(p.z+q.z)/2,y=(p.y+q.y)/2;
      const dx=q.x-p.x,dz=q.z-p.z,d=hypot(dx,dz);
      const angle=Math.atan2(dx,dz);
      const A=loc(edge(p,-r,y)),B=loc(edge(q,-r,y)),C=loc(edge(q,r,y)),D=loc(edge(p,r,y));
      const c=index?(i%3?0x8e806b:0xa08c75):[0xab7950,0xb4835a,0xa77c59,0xb58a66][i%4];
      m.face(A,B,C,D,c,R8.ipe);
      const bottom=min(y,i+2<=n?(q.y+survey[i+2].y)*.5:y)-.155-frameAnchor.y;
      const dip=o=>[o[0],bottom,o[2]];
      m.face(B,C,dip(C),dip(B),dark,R8.ipe);
      block(x,z,2*r,d+.066,angle/rad,y-.164,y,'slab');
      points.push({x,y,z});
      if(i%4===0)panel(x,y+.002,z,2*r-.024,.004,.018,dark,R8.ipe,angle);
      for(let side of [-1,1]){
         const U=side<0?A:D,V=side<0?B:C;
         m.face(U,V,dip(V),dip(U),dark,R8.ipe);
         if(i%5)continue;
         const slot=side>0?1:0,foot=edge(p,side*(r-.075),y),[cx,,cz]=foot;
         const ground=groundY(cx,cz),gap=y-ground;
         if(gap>.224){
            const h=gap+.086;
            panel(cx,y-h*.5-.08,cz,.14,h,.14,dark)
         }
         const guarded=gap>.292&&i>3&&i<n-5;
         const lamp=i%25===10&&side===(i%50===10?1:-1);
         if(lamp||guarded){
            const h=guarded?1.013:.731;
            panel(cx,y+h*.5,cz,.113,h,.113,index?moss:slate,R8.brushed);
            block(cx,cz,.118,.118,0,y-.03,y+h+.102,'post');
            if(lamp)panel(cx,y+h+.046,cz,.123,.096,.123,amber,R8.luminous)
         }
         if(guarded&&last[slot])sideWall(last[slot],foot,.092,wood);
         last[slot]=guarded?foot:null
      }
      if(i%57===23){
         const high=y+.021;
         panel(x,high,z,.043,.014,.619,brass,R8.brushed,angle);
         for(const e of [-1,1])panel(x+dx/d*.179+e*dz/d*.094,high,z+dz/d*.179-e*dx/d*.094,.044,.014,.29,brass,R8.brushed,angle-e*.69)
      }
      walked+=d
   }
   points.splice(1,0,{x:survey[0].x,y:survey[0].y,z:survey[0].z});
   points.push({x:b.x,y:b.y,z:b.z});
   protect(a.x,a.z,3.283);protect(b.x,b.z,2.186);
   m.end();
   // Off the public street, a small route marker and sheltered seat.
   const t=survey[index?10:21],heading=Math.atan2(t.dx,t.dz);
   const side=index?-1:1,base=edge(t,side*3.761,t.y);
   const [X,,Z]=base,y=t.y;
   const xy=(u,v)=>[X+t.dz*u+t.dx*v,Z-t.dx*u+t.dz*v];
   const f=R8.visibility(group('湖径入口 · '+p.label,root,X,y,Z,heading),X,y,Z,153);
   const bld=model(f,false);
   function solid(u,v,w,d,lo,hi,kind='post'){
      const [x,z]=xy(u,v);block(x,z,w,d,heading/rad,y+lo,y+hi,kind)
   }
   bld.panel(0,-.131,0,5.24,.261,4.198,wood,R8.ipe);
   solid(0,0,5.24,4.198,-.264,0,'slab');protect(X,Z,4.927);
   for(let e of [-1,1]){
      for(let j of [-1,1]){
        const u=e*1.737,v=j*1.513,[x,z]=xy(u,v),bottom=min(-.217,groundY(x,z)-y-.148);
        const top=3.024-e*.245;
        bld.panel(u,(bottom+top)/2,v,.137,top-bottom,.144,dark,R8.ipe);
        solid(u,v,.142,.147,bottom,top)
      }
      bld.panel(1.263*side,.223,1.112*e,.432,.441,.212,slate,R8.brushed);
      solid(1.263*side,1.112*e,.432,.212,0,.438);
      bld.panel(e*1.034,3.046-e*.137,0,2.133,.153,3.726,index?moss:slate,R8.brushed,0,[0,0,-.133]);
      solid(e*1.034,0,2.141,3.75,2.774-e*.137,3.29-e*.137,'roof')
   }
   bld.panel(1.262*side,.499,0,.562,.127,2.849,wood,R8.oak);
   solid(1.262*side,0,.571,2.851,.394,.593,'seat');
   bld.panel(0,2.543,-1.531,3.467,.719,.161,index?moss:slate,R8.brushed);
   bld.panel(0,2.173,-1.531,3.238,.023,.184,amber,R8.luminous);
   solid(0,-1.531,3.467,.184,2.136,2.909,'ceiling');
   bld.end();
   R8.plaque(f,0,2.544,-1.617,trail.name+'  ↑',Math.ceil(walked+trail.metres)+' M   /   LAKESIDE WALK',2.947,PI);
   const nearest=points[min(7,points.length-1)];
   const guide=R8.action(nearest.x,nearest.y,nearest.z,3.48,'沿木径前往'+trail.name,()=>{
      state.nav=trail.start;toast('先到林间入口，再沿步道下到湖边。')
   },()=>abs(P.y-nearest.y)<1.3);
   links.push({id:p.label,name:trail.name,entry:trail.start,points,guide,entryHut:{x:X,y,z:Z},metres:walked+hypot(a.x-survey[0].x,a.z-survey[0].z)})
 }
 plans.forEach(make);
 const existing=partial9.walk100.reserved;
 partial9.walk100.reserved=(x,z,r=0)=>existing(x,z,r)||reserved(x,z,r);
 return {root,links,reserved}
})();
