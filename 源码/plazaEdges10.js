// The main approach, glazed porch and adjoining pavement share the same
// floor datum. All edges are in the site's own coordinate system, in metres.
// Repeated civic buildings only share buffers, never the surveyed floor.
function plazaEdges10({type,variant,m,fine,far,skin,box,offset=0,reuse=false}){
 const {travertine:stone,brushed:metal,ipe,plain,luminous,hash}=R8;
 const {min,max,abs,cos,sin,hypot,PI}=Math;
 const inn=type==='inn',park=type==='oasis',warm=variant&1;
 const zinc=warm?0x726659:0x495b5d;
 const finish=park?0xc0caad:inn?(warm?0xdad4c8:0xd8d7cf):[0xddd6c7,0xd6d1c6,0xd7d7ce,0xcfc8bd][variant%4];
 const fall=skin(.287);
 const pt=(x,z,h=-.002)=>[x+offset,h,z];
 const P=(v,h=0)=>[v[0],h,v[2]];
 // Quadrilaterals around the boundary run clockwise when seen from above.
 // The soil, nosing and plank apron meet along common edges to avoid
 // depth fighting. Reverse the winding on the west side of the run.
 function patch(a,b,c,d,tint,mat=stone){
   const area=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
   if(abs(area)<1e-8)return;
   if(area<0)[b,d]=[d,b];
   fall(P(a,0),P(b,0),P(c,0),P(d,0));
   if(reuse)return;
   m.face(a,b,c,d,tint,mat);
   far.face(a,b,c,d,tint,plain)
 }
 // A pale stone tread, a bronze drip edge and a setback undercroft.
 // a → b follows the perimeter with the garden on the right.
 function edge(a,b,timber=false){
    if(reuse)return;
    const dx=b[0]-a[0],dz=b[2]-a[2],L=hypot(dx,dz);if(L<.0001)return;
    const tr=(p,y,u)=>[p[0]+u*dz/L,y,p[2]-u*dx/L];
    const mid=timber?-.056:-.105,trim=timber?0x9c7857:0xb5b2a6;
    m.face(a,b,P(b,mid),P(a,mid),trim,timber?ipe:stone);
    m.face(P(a,mid),P(b,mid),P(b,-.13),P(a,-.13),zinc,metal);
    m.face(P(a,-.13),P(b,-.13),tr(b,-.14,.143),tr(a,-.14,.143),0x424441,plain);
    m.face(tr(a,-.14,.143),tr(b,-.14,.143),tr(b,-.483,.143),tr(a,-.483,.143),0x524f45,plain);
    far.face(a,b,P(b,-.42),P(a,-.42),trim,plain)
 }
 // The boundary is an uninterrupted low strip. Each tuft has two ranks
 // of folded leaves, tapering and turning outwards from one stem.
 function clump(x,z,size,key,rich=false){
    if(reuse)return;
    const disk=[0x385f49,0x506e46,0x6b8645,0x507353,0x244b3c,0x60835a,0x748b4e];
    const ox=x+offset;
    const n=rich?17:11;
    for(let j=0;j<n;j++){
       const s=hash(j,key),s2=hash(key+87,j+5),a=key*.715+j*2.399;
       const c=cos(a),t=sin(a),d=1-j/n;
       const L=size*(.52+.38*s)*(.31+.89*d),H=size*(.485+.52*s2)*(.96-.49*d),W=size*(.055+.107*s);
       const point=(u,h,v)=>[ox+u*c-v*t,h-.173,z+u*t+v*c];
       const base=point(.08*L,0,0),elbow=point(.53*L,H*.893,0),end=point(L,H*(1.11-.59*d),W*.44);
       const c1=disk[(j+key)%disk.length],c2=disk[(j+key+1)%disk.length],A=point(L*.467,H*.73,W),B=point(L*.516,H*.76,-W*.883);
       const target=j<6?m:fine;
       target.face(base,A,end,elbow,c1,plain);
       target.face(base,elbow,end,B,c2,plain);
       if(j>4&&rich&&s>.682){
          const stalk=point(.42*L,H*1.26,0);
          fine.pole(base,stalk,.009,0x607955,plain,4);
          const bloom=[0xe5dfc8,0xeed9bd,0xdae0da][j%3];
          const [a,b,c]=stalk;
          for(let k=0;k<4;k++){
             const r=PI*k*.5+j,x1=cos(r)*.051,z1=sin(r)*.051;
             fine.face(stalk,[a+x1-z1,b+.033,c+z1+x1],[a+1.749*x1,b+.044,c+1.749*z1],[a+x1+z1,b+.037,c+z1-x1],bloom,plain)
          }
       }
    }
 }
 const coreW=inn?22:20,coreD=inn?14:13;
 box(offset,0,2*coreW,2*coreD,-.31,0,'slab');
 for(const g of [m,far])g.panel(offset,-.156,0,2*coreW,.308,2*coreD,finish,park?plain:stone);
 const shade=inn?(warm?0xc8aa87:0xbca483):0xc8b99f;
 const coping=park?0xaeb99b:0xc0bbb1;
 const blend=(p,q,w)=>[p[0]+(q[0]-p[0])*w,-.002,p[2]+(q[2]-p[2])*w];
 const distance=(a,b)=>hypot(b[0]-a[0],b[2]-a[2]);
 // Stations go from the street corner, along one flank, to the rear.
 // Moving the return of the deck in plan avoids four clipped lawn corners.
 function profile(side,A,B,stations,wood,front=false){
   let n=0;
   const lengths=[0];
   for(let j=1;j<stations.length;j++){
      n+=distance(stations[j-1],stations[j]);lengths.push(n)
   }
   const inner=lengths.map(v=>blend(A,B,v/n));
   for(let j=1;j<stations.length;j++){
      const a=stations[j-1],b=stations[j],p=inner[j-1],q=inner[j],d=distance(a,b);
      const mouth=front&&j===1,board=wood&&!mouth;
      // The terrace boards run up to a metal channel and a pale stone kerb.
      // Keep the main ramp and the first paving course at the same height.
      const c=blend(a,p,(mouth?.11:.241)/max(1,distance(a,p)));
      const e=blend(b,q,(mouth?.11:.241)/max(1,distance(b,q)));
      const width=board?min(.72,1.862/max(2,distance(a,p))):.068;
      const h=blend(c,p,width),k=blend(e,q,width);
      const raised=board?shade:finish;
      const rim=board?ipe:stone;
      patch(p,q,k,h,park?0xbbcba9:finish,park?plain:stone);
      patch(c,h,k,e,raised,rim);
      patch(a,c,e,b,mouth?finish:coping,stone);
      if(!mouth)side>0?edge(a,b,board):edge(b,a,board);
      if(reuse)continue;
      if(d>.91){
         // Flush expansion joint. A short shielded strip only at the return.
         const lip=(a,b,t,col,mat,level)=>{
            const dx=b[0]-a[0],dz=b[2]-a[2],r=t*.5/hypot(dx,dz);
            const V=(p,k)=>[p[0]+k*dz*r,level,p[2]-k*dx*r];
            fine.face(V(a,1),V(a,-1),V(b,-1),V(b,1),col,mat)
         };
         if(!mouth)lip(c,e,.033,zinc,metal,.003);
         if(board&&inn){
            const seg=Math.ceil(d/.273);
            for(let i=1;i<seg;i++){
               const l=i/seg;
               lip(blend(c,e,l),blend(h,k,l),.009,0x715f4d,plain,.002)
            }
         }
         if(front&&!mouth&&j%2===1){
            const L=.321/d;
            lip(blend(c,e,.5-L),blend(c,e,.5+L),.09,zinc,metal,.008);
            lip(blend(c,e,.5-.86*L),blend(c,e,.5+.86*L),.032,0xffdc9d,luminous,.011)
         }
      }
   }
 }
 for(let side of [-1,1]){
    const lead=(side>0)===!!warm,s=hash(variant+1,side*43);
    const x=(u,v)=>pt(side*u,v);
    let F,B,S;
    if(inn){
       F=[[0,24],[4.075,24],[4.59,23.98],[5.35,lead?23.88:23.52],[6.47,lead?23.69:22.66],
          [9.354,lead?23.411:21.19],[11.74,lead?22.947:20.93],[13.79,22.083],[18.76,22.52],
          [20.43,22.49],[21.82,22.064],[22.951,21.25],[23.81,19.79],[24.27,18.58]];
       B=[[0,-19.04],[2.884,-19.19],[4.759,-20.437],[6.144,-21.448],
          [12.616,lead?-22.014:-21.655],[19.08,-21.387],[21.37,-20.494],[23.646,-18.912]];
       S=[F.at(-1),[25.95,16.78],[26.85,15.17],[27.062,13.09],[27.086,6.493],
          [26.836,4.869],[27.175,2.764],[27.12,-4.267],[26.857,-6.94],
          [27.294,-9.21],[27.141,-15.094],[26.678,-16.753],[25.786,-17.807],B.at(-1)];
    }else{
       const broad=park||type==='podium'||type==='twin';
       const radius=park?28.5:type==='ripple'?27.591:broad?28.075:26.865;
       const mouth=type==='terrace'?23.421:park?23.53:22.931;
       const arc=type==='petal'||type==='kite',wing=type==='podium';
       const approach=wing?27.873:park?28.304:arc?26.219:26.712;
       const depth=park?23.881:broad?22.564:type==='terrace'?19.68:arc?20.87:22.884;
       F=[[0,24],[4.075,24],[6.9,23.832],[11.8,23.127+s*.396],[17.222,mouth],[22.629,mouth-.147],
          [approach-.9,mouth-.579],[approach,wing?21.979:park?21.77:19.874]];
       B=[[0,-depth],[8.353,-depth-.129],[15.476,-depth+s*.257],
          [20.86,-depth+.149],[arc?23.73:park?27.69:26.25,-depth+1.31]];
       S=[F.at(-1),[radius+.224,15.049],[radius+.452,11.94],[radius-.288,6.807],
          [radius-s*.089,.715],[radius-.12,-6.989],[radius+.34,-11.51],[radius-.45,-16.479],B.at(-1)];
       if(type==='terrace'){S[5][0]=23.884;S[6][0]=24.41}
       if(arc)S[4][0]=24.34;
    }
    F=F.map(p=>x(...p));B=B.map(p=>x(...p));S=S.map(p=>x(...p));
    profile(side,x(0,coreD),x(coreW,coreD),F,inn||park||type==='terrace'||type==='ripple'&&lead,true);
    profile(side,x(coreW,coreD),x(coreW,-coreD),S,inn||park||type==='terrace');
    profile(-side,x(0,-coreD),x(coreW,-coreD),B,inn||park);
    if(!reuse){
       // Low, soft planting is outside the nosing. Its maximum height is
       // below the seat line, so it does not become a new concealed barrier.
       const border=(line,sign,bands,key)=>{
          for(let [i,count] of bands){
             const a=line[i-1],b=line[i],d=distance(a,b);
             for(let j=0;j<count;j++){
                const k=seed+key+j+i*991,h=hash(j+157,k),r=.32+.386*h;
                const t=blend(a,b,(j+.57)/count);
                const X=t[0]-offset-sign*(b[2]-a[2])*r/d;
                const Z=t[2]+sign*(b[0]-a[0])*r/d;
                clump(X,Z,(inn?.88:.672)*(.57+.62*hash(key+198,j)),k,inn&&j%4===0)
             }
          }
       };
       const seed=79871+variant*233+side*522;
       border(F,side,inn?[[4,4],[5,9],[6,6],[8,10],[11,4],[12,4],[13,4]]:[[3,3],[4,4],[6,4],[7,4]],215);
       if(inn){
          border(B,-side,[[2,6],[3,4],[4,10],[7,7]],472);
          border(S,side,[[1,4],[3,4],[4,8],[8,6],[11,4]],841);
       }
    }
 }
}
