// One garment buffer per player. Ranges describe actual pattern pieces,
// including each sleeve and fastening. Switching a cut rewrites only the
// local index prefix; the shadow pass sees exactly the worn triangles too.
const Style103=(()=>{
 'use strict';
 const fabric={cream:'#fff1d5',pine:'#228478',sky:'#6ba8d8',clay:'#dc6748',violet:'#9681c1',ink:'#244365'};
 const denim={sand:'#d5b78a',ink:'#20334c',moss:'#597366',berryred:'#963e50',jeans:'#4e7298'};
 const shoes={white:'#f8f2e4',brown:'#855338',blue:'#294468',red:'#b5363e'};
 const pieces=({red,shirt,shorts,pos,index})=>{
   const sections=[],base={shirt:new T.Color(shirt),shorts:new T.Color(shorts),trouser:new T.Color('#314f72'),pleat:new T.Color('#de5962'),linen:new T.Color(red?'#fff7ea':'#94b6e6'),khaki:new T.Color('#e4d1b4'),sneaker:new T.Color('#f8f7ec')};
   const start=(cut='all',tint='')=>{
     const prev=sections.at(-1);
     if(prev){prev.end=index.length;prev.to=pos.length/3}
     if(cut!=='end')sections.push({cut,tint,first:index.length,from:pos.length/3})
   };
   const complete=()=>{
     start('end');
     return {sections,red,base}
   };
   return {start,complete}
 };
 function fit(uniform,pattern){
   const root=uniform.parent,geom=uniform.geometry,all=pattern.source;
   const {sections,red,base}=pattern.style;
   const src=all.index.array,triangles=new T.BufferAttribute(new src.constructor(src.length),1).setUsage(T.DynamicDrawUsage);
   const rgb=geom.attributes.color,data=rgb.array,original=all.attributes.color.array;
   const pigment={shirt:root.userData.fabric103,shorts:new T.Color(),linen:new T.Color(),khaki:new T.Color(),trouser:new T.Color(),pleat:new T.Color(),sneaker:new T.Color()};
   geom.setIndex(triangles);rgb.setUsage(T.DynamicDrawUsage);
   let last='';
   root.userData.style103=v=>{
     const top=v.top||'shirt',bottom=!v.bottom||v.bottom==='classic'?(red?'skirt':'shorts'):v.bottom;
     const hat=!v.hat||v.hat==='classic'?(red?'straw':'cap'):v.hat;
     const include=new Set(['all','canvas',top,bottom,hat,v.glasses||'none']);
     if(top!=='resort')include.add('casual');
     if(red&&top==='resort'&&bottom==='skirt')include.add('waist');
     else if(top!=='resort'||red)include.add('belt');
     if(red&&(!v.hair||v.hair==='braid'))include.add('temple');
     if(top==='sailor'||top==='tee')include.add('knit');
     const key=Array.from(include).join('/');
     if(key!==last){
       let count=0;
       for(const q of sections){
         if(!include.has(q.cut))continue;
         triangles.array.set(src.subarray(q.first,q.end),count);count+=q.end-q.first
       }
       geom.setDrawRange(0,count);
       triangles.clearUpdateRanges();triangles.addUpdateRange(0,count);triangles.needsUpdate=true;
       root.userData.skirt103=bottom==='skirt';last=key
     }
     // Preserve fabric folds, stitching, badges, brass, eyelets and soles.
     // Only vertices originally dyed from the relevant bolt are recoloured.
     pigment.shirt.set(fabric[v.fabric]||base.shirt);
     pigment.shorts.set(denim[v.denim]||(bottom==='skirt'?'#d85a60':'#314f72'));
     pigment.linen.set(fabric[v.fabric]||base.linen);
     pigment.khaki.set(denim[v.denim]||base.khaki);
     pigment.pleat.set(denim[v.denim]||base.pleat);
     pigment.trouser.set(denim[v.denim]||base.trouser);
     pigment.sneaker.set(shoes[v.shoes]||base.sneaker);
     data.set(original);
     for(const q of sections){
       if(!q.tint||!include.has(q.cut))continue;
       const a=base[q.tint],b=pigment[q.tint];
       if(a.equals(b))continue;
       const square=a.r*a.r+a.g*a.g+a.b*a.b;
       for(let j=q.from*3;j<q.to*3;j+=3){
         const r=original[j],g=original[j+1],m=original[j+2];
         const gain=(r*a.r+g*a.g+m*a.b)/square;
         if(abs(r-gain*a.r)+abs(g-gain*a.g)+abs(m-gain*a.b)>.00004)continue;
         data[j]=b.r*gain;data[j+1]=b.g*gain;data[j+2]=b.b*gain
       }
     }
     rgb.needsUpdate=true
   }
 }
 // Station a panel on the curved shirt instead of placing it on a
 // tangent plane. This also keeps the V and the piping together in profile.
 function neckwear({sizes,width,offset,shirt,panel,piping,contour,bulb,start,ink}){
    const milk='#fff3d7',navy='#213854';
    const front=(x,y,lift=.011)=>{
      let j=1;
      while(j<sizes.length-1&&sizes[j][0]<y)j++;
      const a=sizes[j-1],b=sizes[j],u=clamp((y-a[0])/(b[0]-a[0]),0,1);
      const w=width*(a[1]+(b[1]-a[1])*u),d=width*(a[2]+(b[2]-a[2])*u);
      return [x,y,offset*.45+d*sqrt(max(.01,1-(x/w)**2))+lift]
    };
    start('knit','shirt');
    const trim=ink?navy:milk;
    contour([0,1.432,offset*.44],[[-.039,.117,.099],[-.018,.119,.103],[.001,.112,.104],
       [.019,.095,.096],[.037,.082,.09],[.046,.078,.089],[.048,.071,.088],[.041,.055,.068],[.018,.041,.057]],trim,56,(p,a)=>{
       p[1]-=.044*max(0,cos(a));p[2]-=.012*max(0,-cos(a));return .918+.074*cos(a)
    });
    start('tee','shirt');
    // Double-edged yoke, a narrow inset stripe and a sewn island patch.
    for(const [y,h,c] of [[1.177,.011,trim],[1.201,.059,trim],[1.274,.006,trim]]){
       const cut=[];
       for(let j=0;j<=6;j++){
          const v=y+j*h/6;
          let k=1;while(sizes[k][0]<v)k++;
          const a=sizes[k-1],b=sizes[k],u=(v-a[0])/(b[0]-a[0]);
          cut.push([v,(a[1]+(b[1]-a[1])*u)*width+.008,(a[2]+(b[2]-a[2])*u)*width+.008,0,offset*.45])
       }
       contour([0,0,0],cut,c,62)
    }
    const medallion=front(.09,1.294,.012);
    bulb(...medallion,.024,.024,.007,navy,22);
    for(const side of [-1,1])bulb(medallion[0]+side*.0067,medallion[1],medallion[2]+.007,.007,.008,.002,side<0?'#eb786f':'#7fbbe8',12);
    start('sailor','shirt');
    const back=(x,y,z)=>[x*width,y,offset*.45-z*width];
    const cape=[back(.142,1.247,.127),back(.142,1.277,.126),back(.143,1.317,.111),
       back(.144,1.364,.097),back(.155,1.403,.082),back(.129,1.43,.07),back(.094,1.451,.049)];
    panel(cape,cape.map(([x,y,z])=>[-x,y,z]),navy,18,-.048);
    for(const v of [0,.011]){
       const seam=[];
       for(let i=0;i<=32;i++){
          const u=i/32;
          seam.push(back(.142-.284*u,1.253+v,.132+.048*sin(u*PI)))
       }
       piping(seam,.0021,milk)
    }
    for(const s of [-1,1]){
       const side=(arr,d)=>arr.map(([x,y])=>front(x*s*width,y,d));
       const inside=[[.006,1.247],[.012,1.281],[.027,1.326],[.051,1.375],[.069,1.416],[.079,1.437]];
       const outside=[[.027,1.255],[.052,1.295],[.084,1.338],[.127,1.382],[.159,1.412],[.112,1.434]];
       const a=side(inside,.016),b=side(outside,.016);
       panel(a,b,navy,12,.009);
       for(const u of [.673,.862]){
          const line=a.map((q,i)=>q.map((v,j)=>v+(b[i][j]-v)*u+(j===2?.0037+sin(u*PI)*.009:0)));
          piping(line,.0022,milk,7)
       }
       const bow=[[.006,1.263],[.023,1.223],[.031,1.187],[.042,1.151]];
       const edge=[[.018,1.269],[.044,1.224],[.058,1.182],[.062,1.165]];
       panel(side(bow,.026),side(edge,.026),'#bd3e3b',6,.008)
    }
    bulb(...front(0,1.257,.032),.027,.021,.018,'#c04740',18);
    bulb(...front(0,1.262,.049),.008,.008,.004,'#ffdd94',12);
    start()
 }
 function eyewear({eyes,piping,bulb,start}){
   const [cx,cy,cz]=eyes[0];
   for(const kind of ['gold','dark']){
     start(kind);
     const thin=kind==='gold',radius=thin?.00145:.00235,c=thin?'#b58c4d':'#302a2a';
     const y=cy-.002,z=cz+.033;
     const shape=x=>thin?x:Math.sign(x)*pow(abs(x),.635);
     const depth=x=>z-.014*(x/.064)**2;
     for(const s of [-1,1]){
       const loop=[];
       for(let i=0;i<=48;i++){
          const a=TAU*i/48,x=(cx+.0254*shape(cos(a)))*s;
          loop.push([x,y+(thin?.0226:.018)*shape(sin(a)),depth(x)])
       }
       piping(loop,radius,c,7);
       const x=(cx+.0251)*s;
       piping([[x,y+.003,depth(x)],[.063*s,y+.005,depth(x)-.004],[.071*s,y+.006,cz+.002],
         [.077*s,y+.001,cz-.033],[.079*s,y-.009,cz-.064],[.077*s,y-.024,cz-.078]],radius,c,7);
       bulb(x,y+.003,depth(x)+.0005,.0028,.0031,.0024,'#dcbd80',8)
     }
     piping([[-.008,y+.008,z],[-.003,y+.011,z+.001],[.003,y+.011,z+.001],[.008,y+.008,z]],radius,c,8)
   }
   start()
 }
 return {pieces,fit,neckwear,eyewear,fabric,denim,shoes}
})();
