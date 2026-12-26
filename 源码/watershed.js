// Cloudfall is a lower terrace of the western watershed. This continuous
// southeast spur runs up behind the old tramway, then follows the bedrock
// around the mineral baths and into the upper spine below the falls.
const Cordillera10=(()=>{
 const axis=[[-133,-70,76,19],[-150,-93,70,34],[-185,-126,65,46],
   [-208,-146,72,51],[-252,-176,79,56],[-291,-189,82,59],[-344,-209,78,72],
   [-404,-225,92,74],[-466,-263,116,92],[-506,-339,165,123],
   [-575,-436,224,164],[-619,-511,267,164],[-680,-679,378,181]];
 const spine=new T.CatmullRomCurve3(axis.map(p=>new V(p[0],p[2],p[1])),false,'centripetal');
 const slices=[],side=64,index=new Map();
 const key=(x,z)=>Math.floor(x/side)*128+Math.floor(z/side);
 let before=spine.getPoint(0),size=axis[0][3];
 for(let k=1;k<=84;k++){
   const t=k/84,p=spine.getPoint(t);
   const u=t*(axis.length-1),j=min(axis.length-2,Math.floor(u));
   const w=axis[j][3]+(axis[j+1][3]-axis[j][3])*(u-j);
   let x=before.x,z=before.z,h=before.y,X=p.x-x,Z=p.z-z;
   let section={x,z,h,w:size,v:w-size,a:p.y-h,X,Z,r:1/(X*X+Z*Z)};
   let d=max(size,w)+23;
   for(let a=Math.floor((x-d)/side);a<=Math.floor((x+d)/side);a++)
    for(let b=Math.floor((z-d)/side);b<=Math.floor((z+d)/side);b++){
     let k=a*128+b;
     if(!index.has(k))index.set(k,[]);
     index.get(k).push(section)
    }
   before=p;size=w
 }
 function at(x,z){
   if(x> -97||x< -886||z> -42||z< -775)return 0;
   const cell=index.get(key(x,z));
   if(!cell)return 0;
   let y=0;
   const lim=clamp((-z-66)*.012,0,1);
   const X=x+lim*(5.15*sin(z*.053+x*.014)+2.87*sin(.071*x+.026*z)),
     Z=z+lim*(6.72*cos(x*.041+z*.011)+1.81*sin(.1*x+.073*z));
   for(const s of cell){
      let a=X-s.x,b=Z-s.z,t=clamp((a*s.X+b*s.Z)*s.r,0,1);
      let d=((a-t*s.X)**2+(b-t*s.Z)**2)/(s.w+t*s.v)**2;
      if(d<1)y=max(y,(s.h+t*s.a)*(1.-d)**1.57)
   }
   return y*(1.+.061*sin(x*.056+z*.039)+.039*cos(x*.073-z*.091)+.023*sin(x*.173+z*.146))
 }
 return {at,spine}
})();
