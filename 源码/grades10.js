// Variable city grades. The surveyed highway gates remain fixed. Streets
// share a flat landing at a crossing. Short shop approaches meet a level
// raft so the doors, interior, lift and roof rise or sink together.
function gradeTowns10(plan){
 const {PI,sin,cos,max,min,abs,floor,ceil,round,hypot}=Math;
 const ease=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 const mix=(a,b,t)=>a+(b-a)*t;
 const patches=[],tiles=new Map(),bucket=(x,z)=>floor(x/288)*1024+floor(z/288);
 const summary={graded:0,raised:0,recessed:0,streets:0,highest:0,lowest:0};
 for(const q of plan.towns){
    const {x,z,G,sx,sz,w,d}=q;
    const field=new Float32Array(17*17);
    const east=sin(q.index*4.37)<0?-1:1,north=q.index%3===2?-1:1;
    const node=(i,j)=>field[144+i+j*17]||0;
    const valley=q.ravine;
    const streets=q.streets;
    const landings=[];
    // Interior junctions climb a shoulder, or descend into a garden.
    // Leave enough distance to reach grade before the last bus turn.
    for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
       if(!i||!j||abs(i)<=1&&abs(j)<=1||q.eastCourt&&i===2&&j===-1)continue;
       const X=x+i*sx,Z=z+j*sz;
       if(q.dense&&(abs(i)===1||abs(j)===1||i===2&&q.eastCourt))continue;
       if(q.mall&&GalleriaPlan10.reserved(q,X,Z,29))continue;
       if(typeof Elevated10!=="undefined"&&Elevated10.levelNode(q,X))continue;
       const h=streets.find(r=>r.orientation&&r.j===j),v=streets.find(r=>!r.orientation&&r.j===i);
       if(!h||!v)continue;
       const toEdge=min(X-h.a,h.b-X,Z-v.a,v.b-Z);
       if(toEdge<37||hypot(i*sx/w,j*sz/d)>.696)continue;
       const inland=q.y>16,low=j*north>0&&i*east<0;
       const maxSlope=min(5.28,(toEdge-17)*.108);
       const rise=min(maxSlope,4.71)*(low?(inland?-.846:-.156):(.723+.25*cos(.23*i+j*.413+q.index)));
       const grade=rise*min(abs(i),abs(j),max(abs(i),abs(j))-1);
       field[144+i+j*17]=grade;
       landings.push([i,j,grade])
    }
    // Enforce a bound on adjacent heights, including the descent back
    // to a through road. Eased vertical curves match the level ends.
    for(let pass=0;pass<5;pass++)for(const [i,j] of landings){
       let peak=node(i,j);
       for(const [u,v] of [[0,1],[1,0],[-1,0],[0,-1]]){
         const ref=node(i+u,j+v);
         peak=max(ref-4.54,min(ref+4.54,peak))
       }
       field[144+i+j*17]=peak
    }
    function cross(u,v){
       const i=floor(u),j=floor(v),a=ease(.157,.843,u-i),b=ease(.157,.843,v-j);
       return mix(mix(node(i,j),node(i+1,j),a),mix(node(i,j+1),node(i+1,j+1),a),b)
    }
    for(const r of streets){
       const h=r.orientation,along=h?x:z,span=h?sx:sz;
       // Finish easing before the first non-level cross street's full
       // width, including one interpolation interval. A short end used
       // to pull down only one half of the intersecting carriageway.
       let startRun=37,endRun=37;
       for(const other of streets){
          if(other.orientation===h||other.cross<r.a||other.cross>r.b||r.cross<other.a||r.cross>other.b)continue;
          if(!node(h?other.j:r.j,h?r.j:other.j))continue;
          const margin=.5*other.width+2.26;
          startRun=min(startRun,other.cross-r.a-margin);
          endRun=min(endRun,r.b-other.cross-margin)
       }
       const primary=streets.find(other=>other.orientation!==h&&!other.j);
       const curb=r.j&&primary?SlowStreets10.half(q,primary,r.cross):10;
       // A shifted crossing lands exactly on the corresponding grade
       // node. Retain the old pitch only beyond the last surveyed street.
       const offsets=streets.filter(t=>t.orientation!==h).sort((a,b)=>a.cross-b.cross);
       const revised=offsets.some(t=>t.revised);
       const station=u=>{
         if(!revised)return (u-along)/span;
         const n=offsets.length-1;
         if(u<=offsets[0].cross)return offsets[0].j+(u-offsets[0].cross)/span;
         for(let i=1;i<=n;i++)if(u<=offsets[i].cross){
           const a=offsets[i-1],b=offsets[i];
           return mix(a.j,b.j,(u-a.cross)/(b.cross-a.cross))
         }
         return offsets[n].j+(u-offsets[n].cross)/span
       };
       const raw=u=>{
         let t=station(u);
         // A side street stays level across every lane and the full
         // pedestrian apron, even at a sloping shop frontage.
         if(curb>10.001&&abs(t)<.843){
           const reach=(curb+2.46)/span;
           if(abs(t)<=reach)return 0;
           t=Math.sign(t)*(.157+.686*(abs(t)-reach)/(.843-reach))
         }
         const y=h?cross(t,r.j):cross(r.j,t);
         return y*min(ease(.68,max(.71,startRun),u-r.a),ease(.68,max(.71,endRun),r.b-u))
       };
       const n=ceil((r.b-r.a)/2.24),step=(r.b-r.a)/n;
       const samples=new Float32Array(n+1),knots=[];
       let active=false;
       for(let i=0;i<=n;i++){samples[i]=raw(r.a+i*step);if(abs(samples[i])>.001)active=true}
       if(!active){r.grade=()=>G;continue}
       summary.streets++;r.graded=true;
       for(let i=1;i<n;i++)if(abs(samples[i-1]-samples[i])+abs(samples[i]-samples[i+1])>1e-5)knots.push(r.a+i*step);
       r.grade=u=>{
         const t=min(n,max(0,(u-r.a)/step)),i=min(n-1,floor(t));
         return G+mix(samples[i],samples[i+1],t-i)
       };
       const old=r.points;
       r.points=(a=r.a,b=r.b)=>{
          const list=old(a,b);
          if(b-a>1.1)for(let u of knots)if(u>a+.0001&&u<b-.0001)list.push(u);
          list.sort((a,b)=>a-b);
          return list.filter((a,i)=>!i||a-list[i-1]>.00001)
       }
    }
    q.streetY=(u,v)=>{
      let best=28,result=G;
      for(const r of streets){
         const k=r.orientation?u:v;
         if(k<r.a-.05||k>r.b+.05)continue;
         const gap=abs((r.orientation?v:u)-r.cross-r.bend(k));
         if(gap<best){best=gap;result=r.grade(k)}
      }
      // An original planting well may now be in the grass after a
      // street has been shortened. Resolve its exact anchor only.
      if(best>3.4)for(const p of q.ways10?.beds||[])
         if(p.x===u&&p.z===v&&p.baseY!==undefined)return p.baseY;
      return result
    };
    for(const b of q.buildings){
       const h=b.street.orientation,k=h?b.x:b.z;
       const H=b.street.grade(k),selector=b.code%11;
       const sunken=selector<3&&(H>4.02||H>1.63),high=selector>=6;
       const tier=min(1.895,max(0,b.dist-b.d-2.62)*.146);
       const offset=sunken?-min(tier,H-.829):high?tier:0;
       b.G=H+offset;b.kerb=H;b.F=b.G+.12;
       for(let i=0;i<=b.n;i++)b.level[i]=b.F+(i?plan.ST+(i-1)*plan.FH:0);
       b.entry=b.at(0,b.d+1.41,b.G+.018);b.lift=b.at(5.3,-4.63);
       const point=b.shopPose(-5.53,5.31);b.seat=b.at(point.x,point.z);
       if(abs(b.G-G)>.10)summary.graded++;
       if(offset<-.23)summary.recessed++;
       if(offset>.23)summary.raised++;
       summary.lowest=min(summary.lowest,b.G-G);summary.highest=max(summary.highest,b.G-G)
    }
    for(const p of q.parks)p.G=G+cross((p.x-x)/sx,(p.z-z)/sz);
    // Sample the same 4 m triangles as the terrain renderer. The backing
    // cut is local to the district; neighbouring lake and ridge meshes are
    // unchanged. Step-free porches and road decks cap the graded earth.
    const left=floor((x-w-20)/4)*4,back=floor((z-d-20)/4)*4,W=ceil((w+20)*.5)+3,H=ceil((d+20)*.5)+3;
    const heights=new Float32Array(W*H);
    for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){
      const u=left+4*i,v=back+4*j;
      const r=hypot((u-x)/w,(v-z)/d);
      if(r<.88)heights[j*W+i]=cross((u-x)/sx,(v-z)/sz)*(1-ease(.729,.871,r))
    }
    function change(u,v,rx,rz,fn){
       const end=ceil((u+rx-left)*.25),stop=ceil((v+rz-back)*.25);
       for(let j=floor((v-rz-back)*.25);j<=stop;j++)for(let i=floor((u-rx-left)*.25);i<=end;i++){
          if(i<0||j<0||i>=W||j>=H)continue;
          const idx=j*W+i;
          heights[idx]=fn(left+i*4,back+j*4,heights[idx])
       }
    }
    if(typeof gradeGroves10==='function')gradeGroves10(q,change);
    for(const c of q.mall?.cells||[])change(c.x,c.z,c.rx+9,c.rz+9,(u,v,old)=>
      mix(-.061,old,ease(4,9,max(abs(c.x-u)-c.rx,abs(c.z-v)-c.rz))));
    if(typeof Elevated10!=='undefined')Elevated10.formation?.(q,change);
    for(const b of [...q.parks,...q.buildings]){
       const rx=b.rx||8.26,rz=b.rz||8.26;
       const target=b.G-G;
       change(b.x,b.z,rx+8,rz+8,(u,v,prev)=>{
          const gap=max(abs(u-b.x)-rx,abs(v-b.z)-rz);
          return mix(target-.051,prev,ease(2.183,8,gap))
       });
       if(b.aw)change(b.aw.x,b.aw.z,b.aw.rx+5,b.aw.rz+5,(u,v,prev)=>{
          const a=b.c?(v-b.z)*b.c:(u-b.x)*b.s;
          const cur=mix(b.G,b.kerb,clamp((a-b.d-1.73)/max(.1,b.dist-b.d-2.53),0,1));
          return min(prev,cur-G-.18)
       })
    }
    for(const r of streets){
       const h=r.orientation,s=(r.a+r.b)*.5,l=(r.b-r.a)*.5;
       const extent=r.j?22:36,run=r.j?l:l+8;
       change(h?s:r.cross,h?r.cross:s,h?run:extent,h?extent:run,(u,v,prev)=>{
          const t=h?u:v,distance=hypot(max(r.a-t,t-r.b,0),max(0,abs((h?v:u)-r.cross-r.bend(t))-SlowStreets10.half(q,r,t)));
          if(distance>9)return prev;
          const delta=r.grade(t)-G;
          return min(prev,mix(delta-.067,prev,ease(3.96,9,distance)))
       })
    }
    // Extend the formation beyond each cut-back kerb to the end of
    // its parking, garden or drop-off slab, including the sign feet.
    for(const e of q.ways10?.ends||[]){
       const n=e.kind==='parking'?6.5:e.kind==='drop'?3.72:e.kind==='garden'?3.31:0;
       if(!n)continue;
       const h=e.r.orientation,w=e.r.width*.5-(e.r.j?2.9:4)+.315;
       const d=n*.5,o=d*e.side;
       change(e.x+(h?o:0),e.z+(h?0:o),h?d:w,h?w:d,
         (u,v,prev)=>max(-.212,min(prev,-.069)))
    }
    // A higher neighbouring lot may fill the same terrain triangle as
    // a cut. Clip the four vertices underlying every interior corner.
    for(const b of [...q.parks,...q.buildings]){
       const rx=b.rx||8.77,rz=b.rz||8.77;
       change(b.x,b.z,rx+.28,rz+.28,(u,v,prev)=>min(prev,b.G-G-.055))
    }
    if(typeof TownBlocks10!=="undefined")TownBlocks10.formation(q,change);
    if(valley&&typeof Ravine10==='function')change(valley.x,valley.z,valley.rx+4,valley.rz+4,(u,v,prev)=>{
       const edge=min(valley.rx-abs(valley.x-u),valley.rz-abs(valley.z-v));
       return mix(prev,-1.39,ease(-.03,5.9,edge))
    });
    const patch={left,back,W,H,heights};
    patches.push(patch);
    for(let i=floor(left/288);i<=floor((left+4*W)/288);i++)for(let j=floor(back/288);j<=floor((back+4*H)/288);j++){
       const k=i*1024+j;
       if(!tiles.has(k))tiles.set(k,[]);
       tiles.get(k).push(patch)
    }
 }
 if(typeof gradePearlBanks10==='function')gradePearlBanks10(plan,tiles);
 if(typeof gradeEstuaryTown10==='function')gradeEstuaryTown10(plan,tiles);
 const delta=(x,z)=>{
    const rows=tiles.get(bucket(x,z));if(!rows)return 0;
    for(const {left,back,W,H,heights:t} of rows){
      const u=(x-left)*.25,v=(z-back)*.25;
      if(u<0||u>=W-1||v<0||v>=H-1)continue;
      const i=floor(u),j=floor(v),x1=u-i,z1=v-j,k=i+j*W;
      const h=x1>z1?t[k]*(1-x1)+t[k+1]*(x1-z1)+t[k+W+1]*z1:t[k]*(1-z1)+t[k+W]*(z1-x1)+t[k+W+1]*x1;
      if(h)return h
    }
    return 0
 };
 return {summary,delta,contains:(x,z)=>tiles.has(bucket(x,z))}
}
