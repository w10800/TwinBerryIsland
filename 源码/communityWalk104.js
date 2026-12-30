// Hand the pedestrian back to an existing, open 1F arcade. No path
// mesh is painted across a carriageway and no door is opened by a warp.
const CommunityWalk104=(()=>{
 'use strict';
 const {ceil,floor,min,max,abs,hypot}=Math;
 const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 const limit=(a,b,t)=>a+(b-a)*t;
 function targets(b){
    const q=Boroughs10.towns.find(q=>q.key===b.town),sites=q?.mall.forecourt?.sites||[],ports=[];
    for(const site of sites)for(const p of site.paths){
      const a=p.gatepoint,e=p.e,L=e.h?0:e.d,H=e.h?e.d:0;
      const goal={x:a.x-L*1.12,y:a.y,z:a.z-H*1.12};
      // Every destination stays in the same quadrant of the arterial pair.
      if((goal.x-q.x)*(b.x-q.x)<0||(goal.z-q.z)*(b.z-q.z)<0)continue;
      const score=dist(b.end,p.street)+dist(p.street,goal)+(e.main?15:0)+(site.c.garden?9:0);
      ports.push({score,goal,street:p.street,id:site.c.wing.index,cell:[site.c.i,site.c.j],row:e.row})
    }
    return {q,ports:ports.sort((a,b)=>a.score-b.score)}
 }
 const grid=.837,dirs=[[1,0],[0,-1],[-1,0],[0,1],[1,1],[-1,1],[1,-1],[-1,-1]];
 function find(b){
    const {q,ports}=targets(b);if(!q||!ports.length)return null;
    const origin=b.end,cache=new Map();
    const key=(x,z)=>x*2048+z;
    const point=(x,z)=>{
      const y=surfaceAt(x,z,b.y);
      if(abs(y-b.y)>2.03||solidAtFoot(x,z,y,.386,1.84,false))return null;
      if(abs(x-q.x)<20.96||abs(z-q.z)<20.96)return null;
      if(q.buildings.some(o=>abs(o.x-x)<o.rx+1.3&&abs(o.z-z)<o.rz+1.3))return null;
      // Do not take a shortcut through one of the other residences.
      if((x-b.entry.x)*b.s+(z-b.entry.z)*b.c< -1.2&&abs(x-b.x)<b.rx+.4&&abs(z-b.z)<b.rz+.4)return null;
      return {x,y,z}
    };
    const through=(a,b)=>{
      if(!a||!b||abs(a.y-b.y)>.331)return false;
      if(dist(a,b)<.45)return true;
      const p=point((a.x+b.x)*.5,(a.z+b.z)*.5);
      return !!p&&max(abs(p.y-a.y),abs(p.y-b.y))<.322
    };
    const runs=q.streets.filter(r=>r.j);
    function edge(x,z){
       let along=false,motor=false,cross=Infinity;
       for(const r of runs){
         const h=r.orientation,t=h?x:z;
         if(t<r.a||t>r.b)continue;
         const d=abs((h?z:x)-r.cross-r.bend(t));
         if(d>r.width*.5+2.5)continue;
         const s=SlowStreets10.section(q,r,t);
         if(d<r.width*.5+.26)along=true;
         if(!s?.motor||d>(s.driveWidth||6)*.5+.12)continue;
         motor=true;
         if(s.zebras?.length){
            const dist=min(...s.zebras.map(a=>abs(t-a)));
            if(dist>1.06)return 24;
            cross=min(cross,dist)
         }else cross=min(cross,s.b-t,t-s.a)
       }
       return motor?(cross<5.46?1.32:4.42):along?1:1.32
    }
    const sample=(u,v)=>{
       const id=key(u,v);
       if(cache.has(id))return cache.get(id);
       const p=point(origin.x+u*grid,origin.z+v*grid);
       if(p){p.u=u;p.v=v;p.id=id;p.cost=edge(p.x,p.z)}
       cache.set(id,p);return p
    };
    const first=sample(0,0);
    if(!first)return null;
    let total=0;
    for(const goal of ports.slice(0,6)){
       const target=point(goal.goal.x,goal.goal.z);
       if(!target||goal.score>258)continue;
       const heap=[],prior=new Map(),closed=new Set(),index=new Map();
       function push(n){
         let i=heap.length;
         while(i){const j=(i-1)>>1;if(heap[j].f<=n.f)break;heap[i]=heap[j];i=j}
         heap[i]=n
       }
       function pop(){
          const head=heap[0],end=heap.pop();
          if(heap.length){
             let i=0;
             while(2*i+1<heap.length){
                let j=2*i+1;if(heap[j+1]&&heap[j+1].f<heap[j].f)j++;
                if(heap[j].f>=end.f)break;
                heap[i]=heap[j];i=j
             }
             heap[i]=end
          }
          return head
       }
       push({p:first,g:0,f:0});index.set(first.id,0);
       const cap=ceil((goal.score+38)*23);
       while(heap.length&&closed.size<cap&&total<12500){
          const {p,g}=pop();
          if(closed.has(p.id))continue;
          closed.add(p.id);total++;
          if(dist(p,target)<1.17&&through(p,target)){
             const route=[target];
             for(let a=p;a;a=prior.get(a.id))route.push({x:a.x,y:a.y,z:a.z});
             route.reverse();
             const approach=[],n=ceil((b.step+2.88)/grid);
             for(let j=0;j<n;j++){
                const u=j/n,x=limit(b.arrival.x,b.end.x,u),z=limit(b.arrival.z,b.end.z,u);
                approach.push({x,z,y:surfaceAt(x,z,b.y)})
             }
             route.unshift(...approach);let length=0;
             for(let i=1;i<route.length;i++)length+=dist(route[i-1],route[i]);
             return {points:route,wing:goal.id,cell:goal.cell,length,visited:total}
          }
          for(const [du,dv] of dirs){
             const a=sample(p.u+du,p.v+dv);if(!a||closed.has(a.id))continue;
             const d=dist(a,target),cost=g+grid*(du*dv?1.414:1)*a.cost+.5*abs(a.y-p.y);
             if(cost>=(index.get(a.id)??Infinity)||!through(p,a))continue;
             index.set(a.id,cost);prior.set(a.id,p);push({p:a,g:cost,f:cost+1.59*d})
          }
       }
    }
    return null
 }
 return {targets,find}
})();
