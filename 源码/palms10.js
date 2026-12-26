
// Cocos nucifera for Twin Berry. One shared crown description is sampled
// into a folded leaf mesh, a cutout at medium range and a horizon atlas.
// No seed is borrowed from the terrain, street or island generators.
const Palms10=(()=>{
 'use strict';
 const TAU=Math.PI*2,{sin,cos,min,max,sqrt,abs,pow,exp}=Math;
 const sat=t=>max(0,min(1,t)),lerp=(a,b,t)=>a+(b-a)*t;
 const localSeed=start=>{
   let n=start>>>0;
   return (lo=0,hi=1)=>lo+(hi-lo)*((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
 };
 const white=.047,green=[0x789443,0x729147,0x56843d,0x386f40,0x598242,0x88a348];
 const straw=[0xc29157,0xa57b44,0x957347,0xa78b57,0x805532];
 const fruit=[0xa5ac4b,0x94a244,0xb1ae4b,0xb99447,0xb67d35,0xa99a41];
 function color10(hue,tone=1){
   return new T.Color(hue).multiplyScalar(tone)
 }
 const morphs=new Map();
 function describe(trunk,start){
   if(morphs.has(start))return morphs.get(start);
   const rt=localSeed(start),rng=localSeed(start^0xac7e231d);
   for(let i=0;i<72;i++)rt();
   const {lean,h,sw}=trunk;
   const sun=rng(0,TAU),age=rng(.68,1.07),spread=rng(.914,1.032);
   const count=19,fronds=[];
   for(let j=0;j<count;j++){
     const t=j/(count-1),a=j*2.399+rt(-.23,.23);
     const len=rt(.37,.525)*(.64+.504*sin(Math.PI*t*.89));
     const curl=rt(-.24,.24),bank=rt(-.62,.62);
     const shade=green[Math.floor(rt(0,green.length))],tone=rt(.66,1.02);
     const heading=a+.089*cos(sun-a)*t;
     const final=lerp(.487,-2.071,pow(t,.92))+rng(-.096,.046)+cos(a-sun)*.061;
     const lift=1.405-1.124*t+rng(-.082,.068);
     const l=len*spread*(.934+.071*cos(heading-sun));
     const senescent=j===18||j>=16&&rng()<.413;
     const tint=color10(shade,(.95+.23*cos(heading-sun-.8))*(1.29-.44*t)*(.76+.42*tone));
     if(j<3)tint.lerp(color10(0xa9b65d),.37);
     if(j>=13)tint.lerp(color10(0x978842),.16*age);
     if(senescent)tint.copy(color10(straw[Math.floor(5*rng())],rng(.7,.977)));
     const span=lerp(.097,.218,min(1,t*4.2))*rng(.875,1.077);
     const f={j,t,a:heading,l,lift,final,bend:lift-final,x:cos(heading),z:sin(heading),curl,bank,
       spread:span,tint,dry:senescent,split:j%3,tip:rng(.02,.13),
       phase:rng(),salt:Math.floor(rng()*4294967295),h,lean,sw};
     fronds.push(f)
   }
   const self={trunk,start,fronds,age,sun};
   morphs.set(start,self);return self
 }
 // Arc length, rather than an XY parabola, controls the rib. An old tip
 // can turn back towards the trunk without making the whole frond shorter.
 function point(f,t,w=0){
    const theta=f.lift-f.bend*t;
    const len=f.l/f.bend,r=(1+.097*sin(Math.PI*f.t))*len*(sin(f.lift)-sin(theta)),up=len*(cos(theta)-cos(f.lift));
    const lateral=f.l*f.curl*(.132*t+.539*t*t);
    const sag=abs(w),roll=f.bank*.653+.161*sin(5.497*t+f.a);
    const edge=f.spread*f.l*w;
    const drop=f.spread*f.l*sag*(.297+.384*t+.229*sag);
    const trunk=f.h-.004-.023*f.t;
    let yy=trunk+up-drop+roll*edge;
   // Older lower fronds curl back upwards at their cut ends. This also
   // keeps the occupied envelope clear of cable cars and low footpaths.
   if(yy<f.h-.158)yy=f.h-.158-.067*(1-exp((yy-f.h+.158)/.067));
   return [f.lean+f.x*r-f.z*(lateral+edge),yy,f.z*r+f.x*(lateral+edge)]
 }
 function leaflet(f,side,i,N,r){
   const t=.073+(i+.413+r(-.294,.29))*.894/N;
   const envelope=pow(max(.0001,sin(Math.PI*pow(t,1.123))),.707);
   const curl=cos(11.432*t+side*f.phase*6.284),flutter=sin(27.346*t+f.a*side);
   const wind=r(.78,1.019)*(.984+.056*curl),notch=r()<(f.dry?.22:.052);
   const reach=envelope*wind*(notch?r(.272,.611):1);
   const broad=r(.321,.591)*(f.dry?.78:.987)/N;
   const fold=r(-.044,.061)*side;
   const tip=r(.708,1.241)*(.073+.099*t)*reach*(1+.239*flutter);
   const fall=r(.019,.053)*(1+f.t*.53+.189*flutter),tear=r();
   const light=r(.83,1.154)*(1.026-.159*f.t);
   function at(s,j){
     const mid=t+tip*(.356*s+.644*s*s)+.018*curl*sin(2.65*s)*s;
     const thickness=broad*(.845+.131*sin(Math.PI*s)-.717*s*s);
     const T0=min(1.032,mid+j*thickness);
     const p=point(f,T0,side*s*reach);
     p[1]+=f.l*(.038*reach*sin(s*Math.PI)+s*fold*.384-fall*s*s+.0091*j*sin(s*3.142)*(1-.347*flutter));
     // The crease fades as the leaflet opens near its tip. A few exposed
     // pieces turn under at the edge rather than ending on a straight line.
     if(s>.56&&tear>.623){
       const nick=(s-.56)*(.036+fold)*side*reach*f.l;
       p[0]-=f.z*nick;p[2]+=f.x*nick;p[1]-=abs(nick)*.67
     }
     p[1]=max(f.h-.239,p[1]);
     return p
   }
   const tint=color10(f.tint,light);
   if(!f.dry&&f.t>.573&&tear>.943)tint.lerp(color10(0xb09248),.531);
   return {t,reach,tip,at,tint,split:tear>.864||f.dry&&tear>.66,fade:f.dry?.767:tear>.875?.941:1.133}
 }
 // Indexed vertex batches. The four byte plant tuple contains the part
 // type, progress along the supporting frond, lateral reach and phase.
 function batch(){
   const xyz=[],rgb=[],uv=[],ids=[],kind=[],joins=[];
   function add(p,c,u=.3,v=white,type=0,t=0,w=0,phase=0){
     const index=xyz.length/3;
     xyz.push(...p);rgb.push(c.r,c.g,c.b);uv.push(u,v);
     kind.push(type,Math.round(255*sat(t)),Math.round(255*sat(w)),Math.round(255*sat(phase)));
     return index
   }
   const face=(a,b,c)=>ids.push(a,b,c);
   const quad=(a,b,c,d)=>ids.push(a,b,c,a,c,d);
   function finish(meta,near){
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
     g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
     const c=Uint16Array.from(rgb,x=>Math.round(sat(x)*65535));
     g.setAttribute('color',new T.BufferAttribute(c,3,true));
     g.setAttribute('plant',new T.Uint8BufferAttribute(kind,4));
     g.setIndex(ids);g.computeVertexNormals();
     const normal=g.attributes.normal;
     for(let j=0;j<normal.count;j++)if(abs(normal.getX(j))+abs(normal.getY(j))+abs(normal.getZ(j))<.017)normal.setXYZ(j,0,1,0);
     for(let [a,b]of joins){
       const x=normal.getX(a)+normal.getX(b),y=normal.getY(a)+normal.getY(b),z=normal.getZ(a)+normal.getZ(b);
       const l=1/max(.00001,sqrt(x*x+y*y+z*z));
       normal.setXYZ(a,x*l,y*l,z*l);normal.setXYZ(b,x*l,y*l,z*l)
     }
     g.userData.trunk={lean:meta.lean,h:meta.h,sw:meta.sw};g.userData.canopy='coconut10';
     g.name=near?'椰树 · 羽片与果穗':'椰树 · 复叶';
     g.computeBoundingSphere();g.boundingSphere.radius+=.032;
     return g
   }
   return {add,face,quad,finish,join:(u,v)=>joins.push([u,v])}
 }
 function bole(b,tree,near){
   const {lean,h,sw}=tree.trunk,n=near?12:8,bands=near?56:9;
   const r=localSeed(tree.start^0x3b710f9d),shade=r(.877,1.065),phase=r();
   let prev;
   for(let k=0;k<=bands;k++){
     const f=k/bands,s=lerp(.016,.109,f);
     const radius=.022-.0092*f+.016*exp(-f*25)+.005*exp(-(1-f)*25);
     const tone=shade*(.643+.374*min(1,f*5.69))*(1.-.283*pow(f,5));
     const row=[];
     for(let i=0;i<=n;i++){
       let a=i===n?0:i*TAU/n,rr=radius*(1+.024*sin(3*a+f*3.74)+.023*sin(6*a-f*3.38));
       if(near)rr+=.000739*sin(f*433+.56*sin(a*2.51));
       const ridge=near?min(.0021,f*.1,(1-f)*.1)*sin(a*2.1+k*1.68):0;
       const p=[lean*f*f+rr*cos(a),h*f+ridge,sw*sin(f*Math.PI)+rr*sin(a)];
       const c=color10(0xac987e,tone*(1.+.073*sin(a*3.001+f*7.431+phase)));
       row.push(b.add(p,c,i/n,s,0,f,0,phase));
       if(i&&k)b.quad(prev[i-1],row[i-1],row[i],prev[i])
     }
     b.join(row[0],row[n]);prev=row
   }
 }
 function nearFrond(b,f){
   const rng=localSeed(f.salt);
   const axis=color10(f.dry?0xa0804a:0x82a451,1-.18*f.t);
   let prior;
   for(let i=0;i<=12;i++){
     const t=i/12,r=(.047-.032*t)*(1.-.47*t),row=[];
     for(let j of [-1,0,1]){
       const p=point(f,t,j*r);if(j===0)p[1]+=.0029*(1-t*.76);
       row.push(b.add(p,color10(axis,j===0?1:.717),t,.059,2,t,0,f.phase))
     }
     if(i)for(let j of [0,1])b.quad(prior[j],prior[j+1],row[j+1],row[j]);
     prior=row
   }
   const N=(f.dry?24:34)+Math.floor(rng()*5);
   for(let k of [-1,1])for(let j=0;j<N;j++){
     const v=leaflet(f,k,j,N,rng);
     if(f.dry&&j%5===1)continue;
     let prev;
     for(let t of [0,.413,.761]){
       const edge=[];
       for(let h of [-1,1]){
         const base=v.at(t,h),lo=.72+.344*t;
         const tint=color10(v.tint,lo*(h<0?.964:1.041));
         edge.push(b.add(base,tint,t,.5+.5*h,1,min(1,v.t+v.tip*t),t*v.reach,f.phase))
       }
       if(prev){
        if(k>0)b.quad(prev[0],edge[0],edge[1],prev[1]);
        else b.quad(prev[1],edge[1],edge[0],prev[0])
       }
       prev=edge
     }
     const p=b.add(v.at(1,v.split?-.73:0),color10(v.tint,v.fade),1,.5,1,v.t+v.tip,v.reach,f.phase);
     if(v.split){
       const tip=v.at(.938,1.11);tip[1]=max(f.h-.239,tip[1]-.0062);
       const q=b.add(tip,color10(v.tint,.917*v.fade),.938,.901,1,v.t+.93*v.tip,v.reach*.938,f.phase);
       const m=b.add(v.at(.811,0),color10(v.tint,1.01),.811,.5,1,v.t+.81*v.tip,v.reach*.811,f.phase);
       if(k>0){b.face(prev[0],p,m);b.face(prev[1],prev[0],m);b.face(m,q,prev[1])}
       else{b.face(prev[1],q,m);b.face(prev[0],prev[1],m);b.face(m,p,prev[0])}
     }else if(k>0)b.face(prev[0],p,prev[1]);else b.face(prev[1],p,prev[0])
   }
 }
 const slot=(j,w)=>.132+(j+.5+w*.476)*.216;
 const widthAt=t=>.172+.893*pow(max(.018,sin(Math.PI*pow(t,1.103))),.705);
 function broadFrond(b,f){
   let old;
   for(let j=0;j<=7;j++){
     let t=j/7,row=[];
     const taper=widthAt(t);
     for(let k of [-1,0,1]){
       const p=point(f,t+abs(k)*taper*(.027+.066*t),k*taper);
       // Place the far edge at the same mean deflection as the tips.
       if(k!==0)p[1]-=f.l*(.033+.018*f.t)*taper;
       row.push(b.add(p,color10(f.tint,(.746+t*.343)*(k===0?.899:.988)),.008+t*.984,slot(f.dry?3:f.split,k),1,t,abs(k),f.phase))
     }
     if(old)for(let k=0;k<2;k++)b.quad(old[k],row[k],row[k+1],old[k+1]);
     old=row
   }
 }
 function sheaths(b,tree,near){
   const f0=tree.trunk;
   const rng=localSeed(tree.start^0x6a5e4b38);
   const count=near?24:9;
   for(let i=0;i<count;i++){
     const f=tree.fronds[i%19],older=i>=19;
     const k=older?1.022:f.t,angle=f.a+(older?.072:0),X=cos(angle),Z=sin(angle);
     const mid=1-(.042+.048*k),along=near?4:2;
     const base=[f0.lean*mid*mid,f0.h*mid,f0.sw*sin(mid*Math.PI)];
     const tip=point(f,older?.061:.139);
     const hue=older||k>.603?straw[i%5]:[0x537337,0x71853e,0x768a43][i%3];
     let old;
     for(let j=0;j<=along;j++){
       const s=j/along,bulge=.021*sin(Math.PI*s),R=.019-.013*s;
       const center=[lerp(base[0],tip[0],s)+X*bulge,lerp(base[1],tip[1],s),lerp(base[2],tip[2],s)+Z*bulge];
       const row=[];
       for(let d of (near?[-1,0,1]:[-1,1])){
         const length=R*d,raised=d===0?.004:0;
         const p=[center[0]+Z*length+X*raised,center[1]+raised*.11,center[2]-X*length+Z*raised];
         row.push(b.add(p,color10(hue,.649+.43*s-(d?.064:0)),s,.062,3,s*.139,0,f.phase))
       }
       if(old)for(let j=1;j<row.length;j++)b.quad(old[j-1],row[j-1],row[j],old[j]);
       old=row
     }
     if(near&&(older||k>.82)){
       const drops=older?5:3;
       for(let n=0;n<drops;n++){
         const r=.024+rng(.004,.018),z=rng(-.016,.016),baseY=f0.h-.05-rng()*.036;
         const pos=t=>{
            const s=min(1,t*1.7),R=lerp(.026,r+.015*t,s);
            return [lerp((base[0]+tip[0])*.5,f0.lean,s)+X*R+Z*z,
              lerp((base[1]+tip[1])*.5,baseY,s)-t*(.033+n*.011),
              lerp((base[2]+tip[2])*.5,0,s)+Z*R-X*z]
         };
         const a=pos(0),c=pos(.77),d=pos(1.522),tint=color10(straw[(n+i)%5],.733);
         const lo=b.add(a,tint,.17,.056,3,.084),hi=b.add(c,tint,.45,.056,3,.128),
           edge=b.add([c[0]-Z*.0049,c[1],c[2]+X*.0049],tint,.45,.056,3,.128),last=b.add(d,tint,.75,.056,3,.184);
         b.face(lo,hi,edge);b.face(hi,last,edge)
       }
     }
   }
 }
 function coconuts(b,tree,near){
   const {lean,h}=tree.trunk,rng=localSeed(tree.start^0x27343816);
   const clusters=rng()>.43?3:2;
   for(let j=0;j<clusters;j++){
     const phase=tree.sun+j*TAU/clusters+rng(-.27,.27);
     const count=rng()>.55?4:3,baseHue=Math.floor(6*rng());
     for(let k=0;k<count;k++){
       const a=phase+(k-1)*.491+.211*(k%2),X=cos(a),Z=sin(a);
       const u=.047+.013*sin(k*3.163+j*.66);
       const cy=h-.055-.018*(k%2)+rng(-.013,.011);
       const rx=rng(.0133,.0187),ry=rx*rng(1.124,1.491);
       const hue=fruit[(baseHue+k%2)%6];
       const x=lean+u*X,z=u*Z;
       // A heavier, tapered husk with a fibrous highlight at the stalk.
       const N=near?10:4,rows=near?6:2;
       if(!near&&k===3)continue;
       let last;
       for(let v=0;v<=rows;v++){
          const q=v/rows,phi=q*Math.PI;
          const width=rx*sin(phi)*(1.127-.231*cos(phi));
          const shift=.0068*(q-.5),ring=[];
          for(let n=0;n<N;n++){
            if(n>0&&(v===0||v===rows)){ring.push(ring[0]);continue}
            const angle=TAU*n/N,R=width*(1.+.047*sin(3*angle));
            const p=[x+X*shift+R*cos(angle),cy+ry*cos(phi),z+Z*shift+R*sin(angle)];
            ring.push(b.add(p,color10(hue,(1.203-.557*q)*(.924+.092*sin(angle*2.917))),q,.061,4,.046,.009,j*.253))
          }
          if(last)for(let n=0;n<N;n++){
            const t=(n+1)%N;
            if(v!==1)b.face(last[n],last[t],ring[n]);
            if(v!==rows)b.face(last[t],ring[t],ring[n])
          }
          last=ring
       }
       if(near){
         // The small, three-lobed calyx cups the top of each nut.
         for(let j=0;j<3;j++){
            const center=phase+j*TAU/3,C=cos(center),S=sin(center);
            const p=(t,w,light)=>{
              const r=rx*(.159+t*.771),y=cy+ry*(1.024-.425*t*t);
              return b.add([x-X*.0031+C*r-S*w*rx,y,z-Z*.0031+S*r+C*w*rx],color10(0x827339,light),.094,.054,3,.042)
            };
            const tip=p(.978,0,1.236),a=p(.377,.409,1),m=p(0,0,.646),d=p(.38,-.409,.878);
            b.quad(tip,a,m,d)
         }
         const c=color10(0x797934);
         const x1=lean+X*.019,z1=Z*.019;
         const upper=b.add([x1,h-.007,z1],c,0,.046,3,.072);
         const lower=b.add([x,cy+ry*.893,z],c,.3,.046,3,.076);
         const right=b.add([x+.004*Z,cy+ry*.876,z-.004*X],c,.4,.046,3,.068);
         const left=b.add([x1+Z*.006,h-.006,z1-X*.006],c,.5,.046,3,.084);
         b.quad(upper,lower,right,left)
       }
     }
   }
 }
 function build(meta,start,near,midMat,nearMat){
   ensureMaterials(midMat,nearMat);
   const tree=describe(meta,start),out=batch();
   bole(out,tree,near);
   for(let f of tree.fronds)if(near)nearFrond(out,f);else broadFrond(out,f);
   sheaths(out,tree,near);coconuts(out,tree,near);
   return out.finish(meta,near)
 }



 // An annular scar map wraps seamlessly around the trunk. It stores height
 // gradients, so the scars catch grazing light as well as modulating colour.
 function growthScars(){
   const W=256,H=1024,raw=new Float32Array(W*H),map=new Uint8Array(W*H*4);
   const r=localSeed(875121);
   const phase=Array.from({length:68},()=>r(0,TAU));
   const band=Array.from({length:68},()=>r(.778,1.092));
   for(let j=0;j<H;j++){
     const q=j/H,s=q*57+.623*sin(q*16.216),cy=cos(q*10.5);
     for(let i=0;i<W;i++){
       const p=i/W,a=TAU*p,k=i+W*j;
       const t=s+.129*sin(3*a+q*16)+.171*sin(2*a+cy*4.3)+.039*sin(9*a+q*148.94)+r(-.027,.027);
       const n=Math.floor(t),f=t-n,N=(68+n)%68;
       const ridge=exp(-51*abs(f-.165))+.487*exp(-13*abs(f-.268));
       const crease=exp(-19*abs(f-.045))+.348*exp(-14*abs(f-.924));
       const hi=.71+.27*sin(a*8+phase[N]);
       const fissure=pow(.5+.5*sin(a*21+phase[N]+.373*sin(s*2.194+a*5)),17);
       const d=band[N]-.22*fissure*(.88-.78*f);
       raw[k]=.611*d+.225*ridge-.361*crease*hi+.022*sin(64*a+q*168.4)+.014*cos(93*a+q*71)+r(-.042,.042)
     }
   }
   for(let j=0;j<H;j++)for(let i=0;i<W;i++){
     const k=j*W+i;
     const dx=raw[j*W+(i+1)%W]-raw[j*W+(i+W-1)%W],dy=raw[min(H-1,j+1)*W+i]-raw[max(0,j-1)*W+i];
     map[4*k]=sat(raw[k])*255;map[4*k+1]=sat(.5-dx*.849)*255;map[4*k+2]=sat(.5+dy*1.177)*255;map[4*k+3]=255
   }
   const tex=new T.DataTexture(map,W,H);tex.name='椰干 · 叶痕与纤维';
   tex.generateMipmaps=true;tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter;
   tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true;return tex
 }
 function bladeCutouts(texture){
   const canvas=texture.image,ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
   ctx.clearRect(0,0,W,H);ctx.fillStyle='white';ctx.fillRect(0,0,W,H*.121);
   const r=localSeed(8093791);
   const tone=v=>{const n=Math.floor(min(255,max(5,v)));return 'rgb('+n+','+n+','+Math.floor(n*.941)+')'};
   for(let k=0;k<4;k++){
     const dry=k===3;
     const row=slot(k,0)*H;
     for(let side of [-1,1]){
       const count=dry?26:33+k;
       for(let i=0;i<count;i++){
         const t=.073+(i+.413+r(-.284,.278))*.899/count;
         if(dry&&i%5===1)continue;
         const env=pow(max(.0001,sin(Math.PI*pow(t,1.123))),.707);
         const reach=env*r(.768,1.023)*(r()<(dry?.226:.064)?r(.314,.718):1);
         // Invert the coarse edge sweep, so an individual cutout ends at
         // much the same point as the curved blade it replaces.
         const tip=min(.993,t+max(.018,(.073+.099*t)*r(.718,1.209)-(.027+.066*t))*reach);
         const u=W*(.008+t*.984),v=H*slot(k,side*min(.995,reach/widthAt(tip)));
         const end=W*(.008+tip*.984),delta=end-u;
         const width=r(8.253,12.172)*(1.-.14*t)*(dry?.849:1),dy=v-row;
         const shade=r(182,246),fill=ctx.createLinearGradient(u,row,end,v);
         fill.addColorStop(0,tone(shade*.867));fill.addColorStop(.514,tone(shade*1.026));fill.addColorStop(1,tone(shade*1.193));
         ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(u-width*.53,row);
         ctx.bezierCurveTo(u+delta*.142-width*.943,row+dy*.384,u+delta*.547-width*.637,v-dy*.183,end,v);
         ctx.bezierCurveTo(u+delta*.699+width*.29,v-dy*.197,u+delta*.179+width*.811,row+dy*.386,u+width*.637,row);
         ctx.closePath();ctx.fill();
         ctx.strokeStyle='rgba(100,109,69,.48)';ctx.lineWidth=.863;ctx.beginPath();ctx.moveTo(u,row);
         ctx.quadraticCurveTo(u+.222*delta,row+dy*.676,end,v);ctx.stroke()
       }
     }
     ctx.fillStyle='#d5d18c';ctx.beginPath();ctx.moveTo(5,row-5.6);ctx.lineTo(W-3,row);ctx.lineTo(5,row+5.6);ctx.fill()
   }
   texture.flipY=false;texture.colorSpace=T.NoColorSpace;
   texture.name='椰冠 · 三种绿叶与一组风干叶';texture.needsUpdate=true;
   return texture
 }
 let ready=false;
 function ensureMaterials(midMat,nearMat){
   if(ready)return;ready=true;
   bladeCutouts(midMat.map);midMat.alphaTest=.326;midMat.alphaToCoverage=true;
   midMat.name='椰树 · 透光冠层';nearMat.name='椰树 · 蜡质羽叶';
   const scars=growthScars();
   const bark=islandTextures.bark,relief=islandTextures.barkN;
   for(let material of [nearMat,midMat]){
     const near=material===nearMat;
     material.side=T.DoubleSide;material.shadowSide=T.DoubleSide;
     material.customProgramCacheKey=()=>near?'palm-pinnate10-v1':'palm-cutout10-v1';
     material.userData.islandLight=true;
     material.onBeforeCompile=sh=>{
       Object.assign(sh.uniforms,{palmWind10:waveTime,palmDusk10:nightMix,
         palmSun10:fx.dir,palmNoise10:{value:lut},palmRings10:{value:scars}});
       if(bark)sh.uniforms.palmBark10={value:bark};
       if(relief)sh.uniforms.palmPores10={value:relief};
       const defs='varying vec4 pElm10,tagElm10;varying vec2 ux10;varying vec3 nElm10;\n';
       sh.vertexShader=defs+'uniform float palmWind10;attribute vec4 plant;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         vec4 meta10=vec4(plant.x,plant.yzw/255.);
         tagElm10=meta10;
         vec3 root10=instanceMatrix[3].xyz;
         vec3 east10=normalize(instanceMatrix[0].xyz);
         vec3 north10=normalize(instanceMatrix[2].xyz);
         float variation10=fract(sin(dot(floor(root10.xz*3.387),vec2(9.279,15.391)))*2743.975);
         float phase10=dot(root10.xz,vec2(.117,.049));
         float t10=palmWind10;
         float gust10=.729*sin(t10*.856+phase10)+.392*cos(t10*1.672+phase10*.741);
         float sway10=smoothstep(.074,.965,position.y);
         vec3 breeze10=vec3(dot(east10,vec3(.899,0.,-.439)),0.,dot(north10,vec3(.899,0.,-.439)));
         float leaf10=step(.67,meta10.x)*(1.-step(2.56,meta10.x));
         float stiff10=meta10.y*meta10.y;
         float oscillation10=phase10+meta10.w*6.283+dot(position.xz,vec2(2.04,2.383));
         float flex10=leaf10*stiff10*(.014*sin(t10*1.359+oscillation10)+.0052*gust10);
         float flutter10=leaf10*meta10.z*meta10.y*.003477*sin(t10*3.781+oscillation10*2.471);
         transformed+=breeze10*(.00741*gust10*sway10+flex10);
         transformed.y+=.683*flex10+flutter10;
         transformed.z+=.164*flex10+.491*flutter10;
         ux10=uv;
         pElm10=vec4((instanceMatrix*vec4(transformed,1.)).xyz,variation10);
         nElm10=normalize(mat3(instanceMatrix)*normal);
       `);
       sh.fragmentShader=defs+'uniform float palmDusk10;uniform vec3 palmSun10;uniform sampler2D palmNoise10,palmRings10,palmBark10,palmPores10;\n'+sh.fragmentShader;
       if(!near)sh.fragmentShader=sh.fragmentShader.replace('#include <alphatest_fragment>',`
         // Protect gaps between the blades close to the switch and preserve
         // fractional leaflet coverage as the mip filter shrinks the atlas.
         float coarse10=smoothstep(39.,125.,length(vViewPosition));
         float cut10=mix(.32,.182,coarse10);
         if(diffuseColor.a<cut10)discard;
         diffuseColor.rgb/=mix(1.,clamp(diffuseColor.a,.36,1.),.437);
         float coverage10=smoothstep(cut10-.193,cut10+.133,diffuseColor.a);
       `);
       sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         float kind10=tagElm10.x;
         vec3 sun10=normalize(palmSun10);
         vec3 pElm=pElm10.xyz;
         float near10=1.-smoothstep(12.,42.,length(vViewPosition));

         float shade10=pElm10.w;
         float sheet10=1.-step(.49,abs(kind10-1.));
         vec2 slope10=vec2(0.);
         float rib10=0.;
         vec3 tint10=vec3(1.);
         if(kind10<.49){
           float f10=clamp((ux10.y-.016)/.093,0.,1.);
           vec2 uvB10=vec2(ux10.x, f10*.973+.011);
           vec3 bark10=texture2D(palmRings10,uvB10).rgb;
           vec2 tile10=vec2(ux10.x*.986,f10*5.612+tagElm10.w*3.8);
           vec3 pores10=texture2D(palmNoise10,tile10*1.833).rgb;
           float gray10=1.;
           ${bark?`vec3 trunk10=texture2D(palmBark10,tile10).rgb;
           gray10=mix(1.,clamp(dot(trunk10,vec3(1.14,3.02,.73))+.362,.516,1.493),.43*near10);`:''}
           slope10=(bark10.gb-.5)*vec2(.541,1.041);
           ${relief?'slope10+=(texture2D(palmPores10,tile10).rg-.5)*vec2(.51,.436);':''}
           float surface10=clamp(-.067+1.883*bark10.r+.671*(pores10.g-.46),.214,1.373);
           float wet10=.338*exp(-9.44*f10);
           float pale10=.186+.347*smoothstep(.03,.68,f10);
           tint10=mix(vec3(1.,.934,.869),vec3(.867,.982,1.072),pale10+shade10*.173);
           float split10=pow(.5+.5*cos(133.*ux10.x+6.74*pores10.b+sin(31.71*f10)),11.);
           float scar10=smoothstep(.44,.669,pores10.g)*split10;
           float patch10=smoothstep(.477,.621,texture2D(palmNoise10,tile10*.283+vec2(.08,.136)).r);
           vec3 bloom10=mix(vec3(1.),vec3(.741,.823,.873),patch10*.762*near10);
           vec3 rough10=mix(vec3(1.,.91,.81),vec3(.83,.919,.982),smoothstep(.239,.728,pores10.r));
           diffuseColor.rgb*=tint10*gray10*bloom10*mix(.913,surface10,.421+.579*near10)*(1.-wet10)*(1.-scar10*.411*near10)*mix(vec3(1.),rough10,.71*near10);
         }else if(kind10<2.47){
           float spot10=texture2D(palmNoise10,pElm.xz*.159+pElm.y*.083).g;
           vec3 warm10=vec3(1.259,1.052,.859),cool10=vec3(.81,.946,1.03);
           float cell10=.146*tagElm10.w+shade10*.847;
           float edge10=.0;
           ${near?`
            float cross10=2.*abs(ux10.y-.5);
            float span10=ux10.x;
            float central10=1.-smoothstep(.012,.076+fwidth(ux10.y)*.426,cross10);
            float parallel10=sin(53.112*ux10.y+.514*sin(span10*4.117));
            float fold10=smoothstep(.02,.265,cross10)*(1.-smoothstep(.7,1.,cross10));
            float crease10=fold10*sign(.5-ux10.y)*(.026+.077*near10)*near10;
            float aging10=smoothstep(.723,.98,span10)*smoothstep(.49,.673,spot10);
            float tip10=smoothstep(.774,.997,span10);
            rib10=central10*.273+.037*parallel10+crease10;
            edge10=.184*pow(cross10,7.)+.079*tip10;
            tint10=mix(cool10,warm10,cell10);
            tint10*=vec3(.962+rib10+edge10+.143*aging10,.977+.813*rib10+.52*edge10-.152*aging10,1.-tip10*.26-.236*aging10);
           `:`tint10=1.133*mix(cool10,warm10,cell10);`}
           float base10=1.-.462*exp(-4.167*tagElm10.y);
           diffuseColor.rgb*=tint10*(.894+.224*spot10)*base10;
         }else if(kind10<3.59){
           float grit10=texture2D(palmNoise10,pElm.xz*.571+pElm.y*.127).g;
           float ribbon10=sin((pElm.x-pElm.z)*293.+.936*pElm.y+1.614*grit10);
           diffuseColor.rgb*=.684+.478*grit10+.093*ribbon10*near10;
         }else{
           vec3 husk10=texture2D(palmNoise10,pElm.xz*.486+.03*pElm.y).rgb;
           float fleck10=smoothstep(.577,.671,husk10.g);
           float grain10=sin((pElm.x-pElm.z)*234.1+1.86*husk10.b+.836*ux10.x);
           float scratch10=.981+.068*grain10;
           float scar10=1.-smoothstep(.908,.998,ux10.x);
           float dryness10=smoothstep(.575,.987,ux10.x)*(.21+.59*husk10.r);
           diffuseColor.rgb*=scratch10*(.831+.314*husk10.r-.266*fleck10);
           diffuseColor.rgb*=mix(vec3(1.),vec3(1.24,.842,.659),dryness10);
           diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.117,.049,.013),.643*(1.-smoothstep(.0,.182,ux10.x))+.65*(1.-scar10));
         }
       `);
       sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
         if(kind10<.49){
           vec3 radial10=normalize(nElm10);
           vec3 tangent10=normalize(cross(vec3(0.,1.,0.),radial10)+vec3(0.,0.,.00001));
           vec3 gradient10=mat3(viewMatrix)*(tangent10*slope10.x+vec3(0.,slope10.y,0.));
           normal=normalize(normal+gradient10*near10);
         }
       `);
       sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 v10=normalize(cameraPosition-pElm);
         vec3 light10=mat3(viewMatrix)*sun10;
         float under10=max(0.,dot(-normal,light10));
         float scatter10=pow(max(0.,dot(-v10,sun10)),4.327);
         float rim10=pow(1.-clamp(abs(dot(v10,nElm10)),0.,1.),2.);
         float daylight10=1.-palmDusk10*.812;
         float trans10=(.133*under10+.516*scatter10)*(.52+.479*rim10);
         float sheen10=pow(clamp(abs(dot(normalize(nElm10),normalize(v10+sun10))),0.,1.),28.);
         outgoingLight+=sheet10*(diffuseColor.rgb*vec3(1.326,1.234,.579)*(.114+trans10)+vec3(.049,.061,.026)*sheen10)*daylight10;
         outgoingLight+=step(3.526,kind10)*sheen10*vec3(.156,.136,.073)*daylight10;
         #include <opaque_fragment>
         ${near?'':'gl_FragColor.a=coverage10;'}
       `)
     };
     material.needsUpdate=true
   }
 }



 // Horizon trees are rendered from the same fronds as the two live meshes.
 // Four silhouettes and two plan views share a single draw call.
 function distant(){
   const specimens=Array.from(morphs.values());
   const canvas=document.createElement('canvas'),W=336,H=392;
   // A 672 × 1120 sheet, with two 336 × 336 plan views and four profiles.
   canvas.width=W*2;canvas.height=H*2+W;
   const g=canvas.getContext('2d'),rng=localSeed(7815741);
   const ink=(c,t)=>color10(c,t).getStyle();
   const poly=(pts,shade)=>{
     g.fillStyle=shade;g.beginPath();g.moveTo(pts[0][0],pts[0][1]);
     for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);
     g.closePath();g.fill()
   };
   for(let index=0;index<6;index++){
     const high=index>=4;
     const tree=specimens[[0,1,3,4,2,0][index]],{lean,h,sw}=tree.trunk;
     const rot=[.344,2.417,1.835,-.637,.683,-1.965][index],C=cos(rot),D=sin(rot);
     const project=p=>{
       if(high){
         const u=(p[0]-lean)*C-p[2]*D,v=(p[0]-lean)*D+p[2]*C;
         return [W*(.5+u*.866),W*(.5+v*.866),p[1]-h]
       }
       const xx=(p[0]-lean*.5)*C-p[2]*D,depth=(p[0]-lean*.5)*D+p[2]*C;
       return [W*(.5+xx*.851),H*(1.2435-p[1]/max(1,(h+.276)/1.208)+.084*depth)/1.293,depth]
     };
     g.save();g.translate(index%2*W,Math.floor(index/2)*H);
     g.beginPath();g.rect(3,3,W-6,(high?W:H)-6);g.clip();
     // Tapered stem, with actual bow and a warm sunlit edge.
     if(!high)for(let i=0;i<42;i++){
       const f=i/42,t=(i+1)/42;
       const a=project([lean*f*f,h*f,sw*sin(f*Math.PI)]);
       const b=project([lean*t*t,h*t,sw*sin(t*Math.PI)]);
       const r=(.0217-.009*f+.009*exp(-16*f))*W*.878;
       const c=ink(0xa08d79,rng(.828,1.111));
       poly([[a[0]-r,a[1]+1],[a[0]+r,a[1]+1],[b[0]+r,b[1]-1],[b[0]-r,b[1]-1]],c);
       g.strokeStyle='#d5ba95';g.lineWidth=.93;g.beginPath();g.moveTo(a[0]-r*.72,a[1]);g.lineTo(b[0]-r*.72,b[1]);g.stroke();
       g.strokeStyle='#735c43';g.lineWidth=.93;g.beginPath();g.moveTo(a[0]-r,a[1]);g.lineTo(a[0]+r,a[1]+.27);g.stroke()
     }
     const order=tree.fronds.slice().sort((a,b)=>project(point(a,.67))[2]-project(point(b,.67))[2]);
     for(let f of order){
       const base=project(point(f,.0)),shade=rng(.816,1.131)*(.973+(high?1.371:.376)*project(point(f,.6))[2]);
       const rand=localSeed(f.salt),N=f.dry?25:33;
       for(let side of [-1,1])for(let j=0;j<N;j++){
         const v=leaflet(f,side,j,N,rand),p=v.at;
         if(f.dry&&j%6===1)continue;
         const lo=project(p(0,-1)),hi=project(p(0,1)),tip=project(p(1,0)),mid=project(p(.517,0));
         const tone=ink(v.tint,shade*(.801+.233*v.t));
         // Extra overlap at the spine preserves coverage down the mip chain.
         const width=lerp(.477,1.107,v.reach),dx=mid[0]-lo[0],dy=mid[1]-lo[1],l=max(1,sqrt(dx*dx+dy*dy));
         const U=dy/l*width,V=-dx/l*width;
         g.fillStyle=tone;g.beginPath();g.moveTo(lo[0],lo[1]);g.quadraticCurveTo(mid[0]-U,mid[1]-V,tip[0],tip[1]);
         g.quadraticCurveTo(mid[0]+U,mid[1]+V,hi[0],hi[1]);g.closePath();g.fill();
         g.strokeStyle=tone;g.lineWidth=max(.71,width*1.179);g.beginPath();g.moveTo(lo[0],lo[1]);
         g.quadraticCurveTo(mid[0],mid[1],tip[0],tip[1]);g.stroke()
       }
       g.strokeStyle=ink(f.tint,shade*.913);g.lineWidth=2.084;g.lineCap='round';g.beginPath();g.moveTo(base[0],base[1]);
       for(let j=1;j<=15;j++){const q=project(point(f,j/15));g.lineTo(q[0],q[1])}g.stroke()
     }
     const crown=project([lean,h-.021,0]);
     if(!high)for(let i=0;i<13;i++){
       const a=TAU*i/13;
       g.fillStyle=ink(i%2?0x817244:0x686337,rng(.561,1.064));
       g.beginPath();g.ellipse(crown[0]+9.53*cos(a),crown[1]+6.25*sin(a)+5,3.65,5.11,a,0,TAU);g.fill()
     }
     g.restore()
   }
   const map=new T.CanvasTexture(canvas);
   map.colorSpace=T.SRGBColorSpace;map.minFilter=T.LinearMipMapLinearFilter;
   map.name='椰树 · 四组远影';
   const mat=new T.MeshBasicMaterial({map,alphaTest:.197,side:T.DoubleSide});
   mat.name='海岸远椰';mat.userData.islandLight=true;mat.alphaToCoverage=true;
   mat.customProgramCacheKey=()=>'coconut-silhouette10';
   mat.onBeforeCompile=sh=>{
     Object.assign(sh.uniforms,{palmDusk10:nightMix,palmWind10:waveTime});
     sh.vertexShader='uniform float palmWind10;varying vec2 leafMask10;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 center10=instanceMatrix[3].xyz;
        vec3 toEye10=normalize(cameraPosition-center10);
        vec3 right10=normalize(vec3(toEye10.z+.00001,0.,-toEye10.x));
        vec3 up10=normalize(cross(toEye10,right10));
        float angle10=smoothstep(.3,.98,abs(toEye10.y));
        float seed10=fract(sin(dot(center10.xz,vec2(.237,.776)))*374.571);
        float style10=floor(seed10*4.);
        if(fract(11.531*seed10)>.486)vMapUv.x=1.-vMapUv.x;
        float h10=length(instanceMatrix[1].xyz),w10=length(instanceMatrix[0].xyz);
        vec3 tip10;
        // Switch high viewpoints to a real overhead silhouette. Its anchor
        // remains at crown height, even on a steep hill seen from a wing.
        if(toEye10.y>.723+.143*seed10){
          leafMask10=vec2(1.,1.);
          vMapUv=vec2(.5*(vMapUv.x+mod(style10,2.)),.30*vMapUv.y);
          float turn10=41.81*seed10,c10=cos(turn10),s10=sin(turn10);
          vec2 aim10=mat2(c10,-s10,s10,c10)*position.xy;
          tip10=vec3(w10*aim10.x,.314*h10,w10*aim10.y);
        }else{
          leafMask10=vec2(vMapUv.y,0.);
          vMapUv=vec2(.5*(vMapUv.x+mod(style10,2.)),.30+.35*(vMapUv.y+floor(style10*.5)));
          float gust10=.0047*sin(.849*palmWind10+dot(center10.xz,vec2(.117,.049)));
          float bend10=position.y>.0?gust10:0.;
          tip10=right10*((position.x+bend10)*w10)+up10*(position.y*h10*(1.-angle10*.312));
          tip10.y+=h10*.091*angle10;
        }
        transformed=tip10/vec3(w10,h10,w10);
     `);
     sh.fragmentShader='uniform float palmDusk10;varying vec2 leafMask10;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        #ifdef USE_COLOR
          // Instance colours were previously a tint for a monochrome card.
          // Keep the scalar variation, since the atlas now includes bark.
          float gain10=clamp(vColor.g/.305,.777,1.29);
          diffuseColor.rgb*=gain10/max(vColor.rgb,vec3(.024));
        #endif
        diffuseColor.rgb*=mix(vec3(.757,.843,.809),vec3(.21,.304,.369),palmDusk10);
     `).replace('#include <alphatest_fragment>',`
        float blades10=smoothstep(.373,.598,leafMask10.x);
        float span10=smoothstep(.009,.041,fwidth(vMapUv.y));
        float cut10=mix(.261-.094*span10,.343-.065*span10,blades10);
        if(diffuseColor.a<cut10)discard;
        diffuseColor.rgb*=1.+.189*leafMask10.y;
        float edge10=smoothstep(cut10-.232,cut10+.156,diffuseColor.a);
     `).replace('#include <opaque_fragment>',`#include <opaque_fragment>
        gl_FragColor.a=edge10;
     `)
   };
   return mat
 }
 return {build,distant}
})();
