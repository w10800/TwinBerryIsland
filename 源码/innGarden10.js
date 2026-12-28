// Front gardens and roof trees share the riverside foliage atlas. Each
// leaf spray is rooted on a branch or in a bed. Neither plane nor normal
// is aligned to the camera. Batches follow the host building's distance.
(()=>{
 const {sin,cos,abs}=Math,{hash}=R8;
 const {batch,foliage}=QuayPlant10;
 const tint=[0xeaf2de,0xfff5d2,0xf6f6e5,0xd9f2e2,0xdff2d6,0xd9e4c5,0xe3edf0].map(c=>new T.Color(c));
 for(const site of CitySquares10.extensions.filter(s=>s.type==='inn')){
   const cloud=batch(),sprouts=batch();
   let id=1;
   for(const {x,y,z,w,h,d,seed,tree,major,trail} of site.info.plantingList){
     const count=trail?1:major?11:tree?6:7;
     for(let j=0;j<count;j++){
       const k=abs(seed*13+j*7),phi=seed+2.3999632*j+hash(id,91)*.53;
       const u=sin(phi),v=cos(phi),r=hash(k,id),q=hash(id+17,k+813);
       const angle=trail?(q-.5)*.517:phi;
       const a=cos(angle),b=sin(angle);
       const target=j<3||major&&j<7||trail?cloud:sprouts;
       const A=tree?.89:.72;
       const tile=trail?8+k%2:tree?k%4:k%21===3?4+abs(seed)%2:k%4;
       const width=trail?w*1.56:w*(.912+.642*q);
       const up=(trail?-1:1)*h*(trail?1:1.51+.895*r);
       const hue=tint[(k+id)%tint.length];
       const slope=.74*(j/count)+.15*q;
       const base=trail?y:y-h*(tree?.72:.733);
       const strip=(t,edge)=>{
         const rise=t*(1.366-.366*t),curl=t*t*.187;
         const sweep=(.042+slope*t+curl)*(trail?.14:1);
         const transverse=edge*width*(.421+.103*t);
         const P=new V(x+w*u*sweep+a*transverse,base+up*rise+.058*edge*h*(q-.5),
           z+d*v*sweep-b*transverse);
         const N=new V(b*(.611+.24*t)+edge*a*.168,trail?.34:.895-t*.23,
                       a*(.611+.24*t)-edge*b*.168).normalize();
         const light=trail?.97-.31*t:(.352+.88*rise)*(A+.537*q);
         return target.vertex(P,N,hue,light,tile,edge*.5+.5,trail?1-t:t)
       };
       let L=strip(0,-1),R=strip(0,1);
       const bands=j<3?2:1;
       for(let i=1;i<=bands;i++){
         const l=strip(i/bands,-1),r=strip(i/bands,1);
         target.face(L,R,r,l);
         L=l;R=r
       }
       id++
     }
   }
   cloud.finish(site.main,site.title+' · 树冠与藤蔓',foliage);
   sprouts.finish(site.close,site.title+' · 花叶与地被',foliage);
   site.info.plantingList.length=0
 }
})();
