(()=>{
 // Query the top of the displayed wearing course, independently of the
 // invisible driving profile. Layers at 57/63 mm above the road used to
 // hide both footways and leave a rectangular slab across the T junction.
 const E=Elevated10,R={failed:[],issues:{},mouths:0,slips:0,shoulders:0,walk:0,
    crossings:0,cover:0,supports:0,checks:0,peak:0,lip:0,formation:[]};
 const old={...P},peer=state.peer,nav=state.nav,travel=state.travel;
 const modes=['traffic','road','greenway','liner','coastRide','riverRide','guests'],moving=modes.map(k=>partial9[k]);
 let key='',what='';
 const round=n=>+n.toFixed(5);
 function check(ok,id,...detail){
    R.checks++;
    if(ok)return true;
    const label=key+' '+what+' '+id;
    if(!R.issues[label]&&R.failed.length<30)R.failed.push([label,...detail.map(v=>typeof v==='number'?round(v):v)]);
    R.issues[label]=(R.issues[label]||0)+1;return false
 }
 function terrain(m){
    const {X,Z,D,G,q}=m,grid=new Map(),id=(x,z)=>Math.floor(x/4)*4096+Math.floor(z/4);
    const A=new V(),B=new V(),C=new V();
    q.near.updateWorldMatrix(true,true);
    q.near.traverse(o=>{
       const g=o.geometry;if(!o.isMesh||!g?.attributes?.zone100)return;
       const a=g.attributes.position,zone=g.attributes.zone100,ix=g.index?.array;
       const load=(p,k)=>p.fromBufferAttribute(a,ix?ix[k]:k).applyMatrix4(o.matrixWorld);
       for(let j=0;j<(ix?.length||a.count);j+=3){
          load(A,j);
          const u=abs(A.z-Z);
          if(abs(A.x-X)>42||u>29&&abs(u-D)>29||abs(A.y-G)>.331)continue;
          const style=zone.getX(ix?ix[j]:j);
          if(style>-.5)continue;
          load(B,j+1);load(C,j+2);
          const x=A.x,z=A.z,a1=B.x-x,a2=B.z-z,b1=C.x-x,b2=C.z-z;
          const d=a2*b1-a1*b2;if(d<.0000001)continue;
          const t={x,z,y:A.y-G,a1,a2,b1,b2,dy:B.y-A.y,dv:C.y-A.y,inv:1/d,style};
          for(let h=Math.floor(min(x,B.x,C.x)/4);h<=Math.floor(max(x,B.x,C.x)/4);h++)
          for(let k=Math.floor(min(z,B.z,C.z)/4);k<=Math.floor(max(z,B.z,C.z)/4);k++){
             const v=h*4096+k;
             if(!grid.has(v))grid.set(v,[]);
             grid.get(v).push(t)
          }
       }
    });
    return (x,z,paint=false)=>{
       let top=-1e4,layers=0;
       for(let t of grid.get(id(x,z))||[]){
          if(paint!==(t.style===-1))continue;
          const u=x-t.x,v=z-t.z,a=(t.b1*v-t.b2*u)*t.inv,b=(t.a2*u-t.a1*v)*t.inv;
          if(a<-.000002||b<-.000002||a+b>1.000002)continue;
          const y=t.y+a*t.dy+b*t.dv;
          if(y<-.035||y>.151)continue;
          if(y>.005)layers++;
          top=max(top,y)
       }
       return {top,layers}
    }
 }
 function bank(m,side,slip,k){
    const {X,Z,D,G}=m;
    const at=d=>{
       const x=X+k*(slip?m.section(d).b+1.327:10.572),z=Z+side*(slip?d:D-d);
       return {x,z,y:groundY(x,z)}
    };
    let peak=-10,base=1e4;
    for(let reverse of [false,true]){
       const first=slip?31:16,last=slip?57:50;
       const a=at(reverse?last:first);place(a.x,a.z,0,0,a.y);
       for(let i=1;i<=240;i++){
          const p=at(first+(last-first)*(reverse?1-i/240:i/240));
          const prev=P.y;
          if(!check(traverseGround(p.x,p.z)&&grounded&&abs(P.y-p.y)<.068,'shoulder',p.x,p.z,p.y,P.y))break;
          check(abs(P.y-prev)<.16,'gradient',abs(P.y-prev));
          peak=max(peak,p.y-G);base=min(base,p.y-G);
          R.walk++
       }
    }
    R.peak=max(R.peak,peak);
    // A shifted local street can share the shoulder of the slip.
    // Within its cutting a flush bank replaces the planted slope.
    const available=slip?min(...m.q.streets.filter(r=>!r.orientation&&k*(r.cross-m.X)>0)
       .map(r=>abs(r.cross-m.X)-r.width/2))-m.section(46).b:Infinity;
    const expected=available<7.22?-.209:slip?.95:1.51;
    check(peak>expected&&peak<3.7&&base<.444,'raised earth',peak,base,available);
    R.formation.push([m.q.key,side,slip?'slip':'main',k,round(peak)]);R.shoulders++
 }
 try{
    for(let id of modes)if(partial9[id])partial9[id]=null;
    clearKeys();state.travel='';state.peer=null;
    for(const m of E.list){
       key=m.q.key;what='throat';
       const {X,Z,G}=m,tile=terrain(m);
       if(!check(m.ports?.length===6,'ports'))continue;
       const sample=(x,z,height=null)=>{
          const data=tile(x,z),h=data.top;
          const v=surfaceAt(x,z,G),lip=abs(v-G);
          R.cover++;R.lip=max(R.lip,lip);
          check(lip<.005,'level',x,z,v,G);
          check(height==null?min(abs(h-.009),abs(h-.038))<.005:abs(h-height)<.005,'material',x,z,h,height)
       };
       const paint=(x,z)=>{
          const p=tile(x,z,true);
          check(abs(p.top-.025)<.005,'paint',x,z,p.top);R.crossings++
       };
       for(const p of m.ports){
          const {sign:s,k}=p;
          if(p.apron){
             what='end '+s;R.mouths++;
             for(let u=-9.376;u<9.378;u+=.2237){
                const x=X+u,c=p.center(x),reach=abs(c-p.z0),w=p.lane;
                for(let j=0;j<=34;j++){
                   const d=.044+(reach-.093)*j/34;
                   const y=abs(u)<6.81||d<w-.1?.009:abs(u)>7.29&&d>w+1.887?.038:null;
                   sample(x,c-s*d,y)
                }
                for(let d of [-.038,.038]){
                   const z=c-s*(p.road.width*.5+d);
                   check(abs(supportAt(x,z,G,.266)-G)<.005,'support',x,z);R.supports++
                }
             }
             for(let n=-7;n<=7;n++){
                const x=X+n*.86;
                paint(x,p.center(x)-s*(p.lane+1.352))
             }
             for(let t of [-1,1])bank(m,s,false,t)
          }else{
             what='ramp '+s+'/'+k;R.slips++;
             for(let u=10.411;u<Math.min(29.22,p.outer+.17);u+=.239){
                for(let j=0;j<21;j++){
                   const d=20.536+j*.17;
                   sample(X+k*u,Z+s*d,u>12.63&&u<p.outer-.36?.009:null)
                }
             }
             const h=1-sqrt(1-((24-22.15)/3.5)**2);
             for(let i=0;i<15;i++){
                const x=p.inner-.717*h+.53+(p.outer+2.389*h-.522-(p.inner-.717*h+.53))*i/14;
                paint(X+k*x,Z+s*22.15)
             }
             bank(m,s,true,k)
          }
       }
    }
    check(R.mouths===10&&R.slips===20&&R.shoulders===40&&R.crossings===450,'scope')
 }finally{
    modes.forEach((id,i)=>partial9[id]=moving[i]);state.peer=peer;state.nav=nav;
    place(old.x,old.z,old.yaw,old.pitch,old.y);state.travel=travel;clearKeys()
 }
 return R
})()
