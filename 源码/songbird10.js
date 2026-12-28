// Original island birds. Local +Z faces the viewer, X follows a horizontal
// branch. The pivot touches the TOP of the branch between the two feet.
// Geometry is authored in millimetres. Only the inner rig is scaled.
// One instance can be reparented freely, with no timers or scene callbacks.
function Songbird10(parent,variant=0){
 const {PI,sin,cos,hypot,abs,max,min,floor,pow}=Math,tau=PI*2;
 const kind=((variant|0)%7+7)%7;
 // Scale, body girth, head, bill extension/arch/root, rectrices, span,
 // plumage ordered from nape and mantle to flight tips and bare parts.
 const [name,scale,girth,skull,bill,bend,base,fan,span,palette]=[
   ['蓝喉蜜雀',.95,.94,.95,35,9,4.6,88,177,
     '187f91 19799c 239b7d eac649 f5dc94 105bb7 0e353c 152f45 429f9a 152633 94d7c5 754e3e 1b303a 825036'],
   ['焰尾朱雀',1.09,1.07,1.04,21,3,9.9,123,199,
     'bf382e 7c2429 a83a26 d05235 e6a262 f18339 411f24 412a35 ab4230 2d2330 f2b767 9a634a e7ac72 723a23'],
   ['翠背长喙雀',1.09,.98,1,46,7.2,6.4,108,214,
     '328c85 17656e 78a24b e47737 f2bb71 f6e5b4 152632 20575c 60a886 183643 dddba9 74423d 322e2c a44925'],
   ['白眉绶带鸟',1.02,.92,.946,23,3,5.4,234,189,
     '203444 18303d 667782 e7dfcf f6edd9 263d54 111f2c 27374a e2dcc4 242d3b f6f1d9 3d4248 4a6673 4f3623'],
   ['金冠林鹎',1.12,1.044,1.03,22,4.5,6.2,119,196,
     '3c3833 615c3b 868842 d6bd51 e9d681 f3e7ce 201e24 4d4535 989448 37312e f3c544 755545 382e30 9c542b'],
   ['紫翎文鸟',.99,1.149,1.067,18,3.9,10.3,90,168,
     '433460 52426b 87668b b76e5d e3b787 332748 251e2d 433454 906696 30263c e5b788 b6765e d89079 8b5635'],
   ['青颊扇尾雀',1.003,.985,1.003,19,3.2,5.5,130,192,
     '315982 355777 49868e e8d6ab f6eaca 2c93a0 1c334d 22456b 437c8c 1c3048 e1eddb 754e46 202f3c 926640']
 ][kind];
 const [cap,back,rump,breast,belly,throat,mask,wing,cover,tip,trim,leg,beak,iris]=palette.split(' ').map(h=>parseInt(h,16));
 const finch=kind===1||kind===5,long=kind===3,flared=kind===6;
 const drop=[11,14,10,9.4,12,15,10][kind],stance=[.052,-.117,.106,-.074,-.114,-.014,.047][kind];
 const neck=[39.4,38.1,39.3,41.7,43.9,37.3,39.8][kind],snout=[38,34.2,39,35.3,37,34.6,37.1][kind];
 const root=new T.Group();root.name=name;parent.add(root);
 const makeGroup=(parent,label,x,y,z)=>{
    const g=new T.Group();g.name=label;g.position.set(x,y,z);parent.add(g);return g
 };
 const rig=makeGroup(root,name+' · 栖架',0,0,0);rig.scale.setScalar(.001*scale);
 const spine=makeGroup(rig,'胸骨',0,78,-2);
 const head=makeGroup(spine,'颈枕',0,43,39);
 const tail=makeGroup(spine,'尾综骨',0,-19,-48);
 const legs=makeGroup(rig,'跗跖与趾',0,49,-7);
 const left=makeGroup(spine,'左翼肩',-21*girth,24,17);
 const right=makeGroup(spine,'右翼肩',21*girth,24,17);
 const eyes=makeGroup(head,'眼睑',0,10,0);
 const jaw=makeGroup(head,'下喙',0,3,30*skull);
 const plumes=makeGroup(head,'冠羽',0,29,-3);
 const aTail=makeGroup(tail,'左扇',0,0,0),bTail=makeGroup(tail,'右扇',0,0,0);
 const plumage=R8.plain;
 const optic=new T.MeshPhongMaterial({name:'鸟眼 · 角膜',vertexColors:true,side:T.DoubleSide,shininess:96,specular:0x636665});
 const lerp=(a,b,t)=>a+(b-a)*t,sat=t=>min(1,max(0,t)),ease=t=>t*t*(3-2*t);
 const smooth=(a,b,x)=>ease(sat((x-a)/(b-a)));
 const add=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]];
 const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
 const unit=a=>mul(a,1/max(.00001,hypot(...a)));
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
 const hash=(a,b)=>{let z=Math.imul((kind+1)*7963+a,0x7feb352d)^Math.imul(b,0x846ca68b);z=Math.imul(z^(z>>>16),0x9e3779b1);return ((z^(z>>>15))>>>0)/4294967296};
 const swatches=new Map();
 const rgb=c=>{if(Array.isArray(c))return c;if(!swatches.has(c))swatches.set(c,new T.Color(c).toArray());return swatches.get(c)};
 const fade=(a,b,t)=>mix(rgb(a),rgb(b),sat(t)),shade=(a,t)=>mul(rgb(a),t);
 // Curves and feathers are indexed strips sharing their section vertices.
 // Both morphs use the very same seams and feather ids as the folded wing.
 function batch(parent,label,origin=[0,0,0],material=plumage,morphs=0){
   const coords=Array.from({length:morphs+1},()=>[]),colors=[],index=[];
   const vert=(p,c)=>{
      const i=colors.length/3;
      for(let j=0;j<coords.length;j++){
         const v=morphs?p[j]:p,shift=parent===legs?drop*smooth(4,48,v[1]):0;
         coords[j].push(v[0]-origin[0],v[1]-origin[1]-shift,v[2]-origin[2])
      }
      colors.push(...rgb(c));return i
   };
   const face=(a,b,c,d)=>{index.push(a,b,c);if(d!==undefined)index.push(a,c,d)};
   const grid=(n,m,fn,wrap=false)=>{
      let last=[];
      for(let j=0;j<=m;j++){
         const row=[];
         for(let i=0;i<n+(wrap?0:1);i++)row.push(fn(i/n,j/m,i,j));
         if(j)for(let k=0;k<n;k++){
            const w=(k+1)%row.length;
            face(last[k],last[w],row[w],row[k])
         }
         last=row
      }
   };
   const end=()=>{
      if(!index.length)return;
      const geo=new T.BufferGeometry();
      geo.setIndex(index);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      geo.setAttribute('position',new T.Float32BufferAttribute(coords[0],3));geo.computeVertexNormals();
      if(morphs){
         const positions=[],normals=[];
         for(const c of coords.slice(1)){
            const g=new T.BufferGeometry();
            g.setIndex(geo.index);g.setAttribute('position',new T.Float32BufferAttribute(c,3));
            g.computeVertexNormals();positions.push(g.attributes.position);normals.push(g.attributes.normal)
         }
         geo.morphAttributes.position=positions;
         geo.morphAttributes.normal=normals
      }
      geo.computeBoundingBox();geo.computeBoundingSphere();
      const m=new T.Mesh(geo,material);m.name=label;parent.add(m);
      return m
   };
   return {vert,face,grid,end}
 }
 function ell(q,centre,d,c,n=9,m=6,dir=null){
   const N=dir?unit(dir):[0,0,1],X=unit(cross([0,1,0],N)),Y=unit(cross(N,X));
   q.grid(n,m,(u,v)=>{
      const a=tau*u,b=(v-.5)*PI,lat=cos(b);
      const p=add(add(add(centre,X,sin(a)*lat*d[0]),Y,sin(b)*d[1]),N,cos(a)*lat*d[2]);
      return q.vert(p,typeof c==='function'?c(u,v):c)
   },true)
 }
 // A parallel-transport tube keeps the small joints round, including
 // where individual claws follow the back of the perch.
 function tube(q,path,radii,c,n=6){
   let R;
   q.grid(n,path.length-1,(u,v,i,j)=>{
      const d=unit(add(path[min(path.length-1,j+1)],path[max(j-1,0)],-1));
      if(!i)R=R?unit(add(R,d,-dot(d,R))):unit(cross(d,abs(d[0])<.83?[1,0,0]:[0,1,0]));
      const S=cross(d,R),a=tau*u,p=add(add(path[j],R,cos(a)*radii[j]),S,sin(a)*radii[j]);
      return q.vert(p,typeof c==='function'?c(u,v,j):c)
   },true)
 }
 const torso=batch(spine,'体羽 · 覆腹与腰',[0,78,-2]);
 // Longitudinal skin, narrower at the rump and fuller at the keel.
 // Separate dorsal and ventral radii produce an inclined teardrop.
 const hull=[[-72,55,1,2,1],[-63,58,13,13,7],[-52,62,20,20,14],[-41,68,26,24,23],[-29,74,30,29,33],[-16,78,33,33,38],[-3,82,35,35,40],[9,88,35,35,42],[21,97,33,34,42],[32,105,30,36,39],[42,110,25,34,31],[50,114,19,28,23],[56,116,11,18,14],[59,118,.8,1,1]];
 const smoothRow=(rows,u)=>{
   const t=sat(u)*(rows.length-1),j=min(rows.length-2,floor(t)),w=t-j;
   const a=rows[max(0,j-1)],b=rows[j],c=rows[j+1],d=rows[min(rows.length-1,j+2)];
   return b.map((x,i)=>lerp(x,c[i],ease(w))+(w-1)*w*((w-1)*(c[i]-a[i])+w*(d[i]-x))*.5)
 };
 const bodyPoint=(u,v,lift=0)=>{
    const [z,y,r,t,b]=smoothRow(hull,v),s=sin(u),a=cos(u);
    return [s*(r*girth+lift),y+a*((a>0?t:b)*(.41+.59*girth)+lift),z]
 };
 const bodyColour=(u,v)=>{
   const a=cos(u),under=fade(belly,breast,smooth(.36,.813,v));
   const chest=fade(under,throat,smooth(.693,.92,v));
   const top=fade(fade(rump,back,smooth(.13,.43,v)),cap,smooth(.62,.83,v));
   const seam=-.11-.58*smooth(.61,.88,v);
   const base=fade(chest,top,smooth(seam-.18,seam+.17,a));
   return shade(base,.78+.238*smooth(-1,.72,a)+.094*sin(PI*v))
 };
 torso.grid(28,24,(a,v)=>torso.vert(bodyPoint(tau*a,v),bodyColour(tau*a,v)),true);
 // Feather grain follows the body's meridians. Reduced contrast in the
 // shadows, distinct pearl-tipped breast feathers on the violet finch.
 for(let row=0;row<7;row++){
    const n=row<2?12:17;
    for(let i=0;i<n;i++){
       const a=PI+(i-(n-1)*.5+(row%2)*.34)*.145;
       const v=.299+.082*row+.013*hash(row,i),L=.075+.018*hash(i,row+4);
       const c=bodyColour(a,v),light=kind===5&&row>=2&&row<5?0xe7bb95:fade(c,belly,.136);
       const w=.078+.019*hash(i,row);
       const key=hash(row+103,i);
       torso.grid(2,3,(u,t,j,k)=>{
          const b=a+(u-.5)*2*w*[.77,1,.737,.09][k];
          const d=v+L*(.568-t)+.008*abs(2*u-1);
          const tip=k===3?light:shade(bodyColour(b,d),.939+.11*key+.04*(1-abs(2*u-1)));
          return torso.vert(bodyPoint(b,d,.362+.713*sin(t*PI)+.241*(1-abs(2*u-1))),tip)
       })
    }
 }


 // Feet at the apex of a branch roughly 30 mm across. The longer middle
 // toe and reversed hallux curl down on opposite sides of the wood.
 const feet=batch(legs,'三前一后 · 握枝足',[0,49-drop,-7]);
 for(let s of [-1,1]){
    const x=s*12.6*girth,k=s*1.26;
    ell(torso,[x,52,-7],[9.1,12.4,10.2],(u,v)=>shade(belly,.692+.23*v));
    tube(feet,[[x,51,-7],[x,44,-11],[x+.86*s,38,-10.1],[x+s,25,-5.1],[x+1.3*s,11,-2],[x+s,3,k]],[3.29,3.42,2.56,2.34,2.05,2.7],leg,7);
    ell(feet,[x,43,-10.9],[3.79,4.18,3.281],leg,7,4);
    ell(feet,[x+s,3.22,k],[3.77,2.975,3.562],leg,8,4);
    for(let i=0;i<5;i++){
       const f=i*.171+.054,Y=10+f*25,z=-1.194-9.45*f;
       tube(feet,[[x+1.05*s,Y,z],[x+.998*s,Y+.68,z-.245]],[2.32+.26*f,2.334+.278*f],shade(leg,.68),6)
    }
    for(let i of [-1,0,1,2]){
       const rear=i===2,S=rear?-1:1,w=rear?-2*s:i*6.67;
       const l=rear?1.341:i?1.14:1.477;
       const point=(f,r)=>[x+s+w*f,-15+r*cos(l*f),S*r*sin(l*f)+k*(1-f)];
       const path=[[x+s,3,k],point(.253,17.446),point(.537,16.97),point(.811,16.58),point(1,16.29)];
       tube(feet,path,[2.19,2.024,1.85,1.58,1.32],leg);
       for(let j of [1,3])ell(feet,path[j],[1.947,1.815,1.853],shade(leg,1.123),5,3);
       tube(feet,[path[4],point(1.18,16.46),point(1.392,15.78),point(1.472,14.991)],[1.364,1.031,.572,.059],0x30241f,5)
    }
 }
 feet.end();torso.end();
 const face=batch(head,'头颈 · 眉纹和颊斑'),eyeset=batch(eyes,'眼圈 · 虹膜与瞳孔',[0,10,0],optic);
 const headPoint=(u,b,h=0)=>{
   const z=cos(u)*cos(b),x=sin(u)*cos(b),y=sin(b);
   const flatten=finch?.97:kind===2?.89:.926;
   return [x*(29*skull+h)*(1-.072*y),7.588+y*((y>0?30*flatten:31)*skull+h)-1.411*max(0,-z),
           3.55+z*((z>0?31.33:34.991)*skull+h)-2.51*y*y]
 };
 function headTone(u,b){
   const side=abs(u),eye=.081-.082*sin((side-1)*2);
   const C=fade(cap,throat,1-smooth(-.66,-.287,b-.16*cos(u)));
   const maskW=[.133,.236,.241,.173,.306,.171,.319][kind];
   const M=fade(C,mask,smooth(maskW+.082,maskW-.014,abs(b-eye))*smooth(2.334,1.588,side));
   const cheek=fade(M,kind===6?0x45b6b6:kind===4?0xf6e6c5:throat,
     smooth(.414,.227,abs(b+.323))*smooth(.281,.826,side)*smooth(2.12,1.15,side));
   return shade(cheek,.776+.317*smooth(-1,.618,b)+.135*cos(3*u)*cos(b)**2)
 }
 face.grid(36,22,(a,v)=>{
    const u=tau*(a-.5),b=(v-.5)*PI;
    return face.vert(headPoint(u,b),headTone(u,b))
 },true);
 // Overlapping lance-shaped barbs trace the crown from forehead to
 // nape. They taper toward the scalp instead of forming a smooth helmet.
 for(let j=0;j<7;j++){
    const n=12+(j>3?2:0);
    for(let i=0;i<n;i++){
       const a=(i-.5*(n-1)+.151*(j%2))*2.18/n;
       const noise=hash(i+71,j+8),phi=.371+.426*j+noise*.111+abs(a)*.371;
       const w=.09+.019*hash(i,j+81);
       face.grid(2,3,(u,t,o,k)=>{
          const s=a+w*(2*u-1)*[.429,1,.969,.06][k];
          const d=phi+t*(.487+.157*noise);
          const x=sin(s),y=cos(s)*sin(d),z=cos(s)*cos(d);
          const A=Math.atan2(x,z),B=Math.asin(y);
          const p=headPoint(A,B,.304+.594*sin(PI*t)+.19*t+.61*t*t*noise);
          const C=headTone(A,B),gloss=noise*(kind===0||kind===5?.063:.032);
          const c=fade(C,kind===5?0xc790c8:trim,gloss*pow(t,2));
          return face.vert(p,shade(c,.891+.119*noise+.13*(1-abs(2*u-1))))
       })
    }
 }
 for(let s of [-1,1]){
    // Brow and loral streaks wrap the cheek instead of lying on flat discs.
    for(let j=0;j<2;j++){
       const brow=!j;
       face.grid(14,3,(u,v)=>{
          const a=(brow?.215:.339)+u*(brow?2.147:1.714),t=sin(PI*u)*(.873+.127*cos(u*36));
          const centre=brow?.276+.036*t-.177*u+.123*sin(PI*u):-.139-.165*sin(PI*u)-.102*u;
          const width=brow?(long?.146:kind===4?.095:.067):kind===6?.157:.107;
          const b=centre+width*(2*v-1)*t;
          let c=brow?(kind===4?0x43342d:kind===5?0x9d6d93:trim):(kind===2||kind===4?0xf9eac9:kind===6?0x55bbbb:kind===0?0x19758d:throat);
          return face.vert(headPoint(a*s,b,.834),fade(c,headTone(a,b),.203+.492*abs(2*v-1)))
       })
    }
    const angle=1.035;
    const N=[s*sin(angle),.079,cos(angle)],X=unit(cross([0,1,0],N)),Y=unit(cross(N,X));
    const e=headPoint(angle*s,.079,-.091);
    // Orbital skin is stationary while the aperture narrows to a slit.
    ell(face,add(e,N,-.596),[7.198,6.663,1.441],mask,13,7,N);
    ell(eyeset,e,[5.159,4.916,1.819],fade(trim,mask,.559),14,8,N);
    ell(eyeset,add(e,N,1.164),[4.663,4.516,1.838],0x0e1116,14,7,N);
    ell(eyeset,add(e,N,2.347),[3.891,3.728,1.255],(u,v)=>fade(iris,mask,.134+.611*v),14,7,N);
    ell(eyeset,add(e,N,3.397),[3.044,3.119,1.011],0x080c11,13,7,N);
    ell(eyeset,add(add(add(e,N,4.36),X,-1.132*s),Y,1.383),[.974,.873,.456],0xf3fbff,7,4,N);
    ell(eyeset,add(add(add(e,N,4.194),X,1.472*s),Y,-.653),[.341,.347,.263],0xa8c4d1,6,3,N)
 }
 eyeset.end();
 const lower=batch(jaw,'喙缝',[0,3,30*skull]);
 const billP=(t,k,top)=>{
    const f=pow(1-t,.792),r=base*f*(1-.452*t);
    const y=3.47-bend*t*t+.688*sin(t*PI),z=27.3*skull+t*(bill+7);
    return [cos(k)*r,y+(top?1:-.727)*sin(k)*r*(finch?1.14:.834)+(top?.221:-.221)*(1-t),z]
 };
 for(const top of [false,true]){
   const batch=top?face:lower;
   batch.grid(10,8,(a,v)=>{
      const c=fade(beak,0x211b1b,.625*smooth(.594,1,v));
      const horn=shade(c,(top?.844:.623)+.344*sin(a*PI)+.044*sin(v*PI*2));
      return batch.vert(billP(v,a*PI,top),horn)
   });
   batch.grid(1,8,(a,v)=>batch.vert(billP(v,a*PI,top),0x321b21))
 }
 for(let s of [-1,1]){
    const A=billP(.322,s>0?.47:PI-.47,true);
    ell(face,A,[.696,.868,1.85],0x1d1c1b,7,4);
    tube(face,[headPoint(s*.51,-.17,.292),[s*base,3.25,30*skull],billP(.38,s>0?0:PI,true)],
        [.577,.814,.22],fade(beak,trim,.35),5)
 }
 face.end();lower.end();
 // Swept crest feathers only on birds with a raised crown profile.
 if(kind===1||kind===4||kind===2||kind===3){
    const plume=batch(plumes,'凤头',[0,29,-3]);
    for(let i=-6;i<=6;i++){
       const w=i/6,lo=hash(i+52,13);
       const rise=[0,24,12,10,35][kind]*(1-.538*abs(w))*(.836+lo*.22);
       const reach=[0,39,45,47,26][kind]*(1-.221*abs(w))*(.83+lo*.2);
       const c=kind===4?(abs(w)>.82?mask:trim):fade(cap,trim,kind===1?.241:.046);
       plume.grid(2,6,(u,t)=>{
          const a=2*u-1;
          const p=[15*w+5.2*a*pow(sin(PI*(.18+.82*t)),.689),26.39+t*rise+5.111*sin(PI*t)-5.81*abs(w)-1.539*abs(a),4-t*reach-7.1*abs(w)];
          return plume.vert(p,shade(c,.683+.292*t+.123*(1-abs(a))))
       })
    }
    plume.end()
 }


 // The two halves of the tail open independently in a turn. In the
 // ribbon-tail form the two central rectrices continue well past the fan.
 const rudders=[];
 for(const s of [-1,1]){
   const fins=batch(s<0?aTail:bTail,'舵羽',[0,0,0],plumage,1);
   for(let i=0;i<6;i++){
      const k=i/5,L=long?(i===0?fan:77-11*k):fan*(1-.194*k*k+.028*hash(i,11));
      const angle=.013+k*(flared?.238:.135);
      const c=kind===1?fade(0xe14e27,0x6e202b,k):long&&i===0?0xf1ecdb:fade(back,tip,.24+.131*i);
      const coord=(u,t)=>[0,1].map(open=>{
         const spread=angle+open*k*(flared?.328:.146);
         const X=sin(spread)*L+(long&&i===0?8+11*open:0);
         const w=(long&&i===0?5.949:7.04+open*t*2.396)*(.789+.226*sin(PI*t))*smooth(1.032,.901,t);
         const x=s*(1.064+6.446*k+X*t+u*w+sin(7*t)*(long?2.931:.31));
         return [x,3.21-6.966*k-4.737*t-abs(u)*1.143+3.55*sin(PI*t)-t*t*L*(long&&i===0?.093:.023),
             -2-L*t*cos(spread)+abs(u)*3.24*t**8]
      });
      fins.grid(4,long&&i===0?15:8,(u,t)=>{
         const a=2*u-1;
         const col=fade(c,flared||kind===4||kind===5?trim:tip,smooth(.795,.91,t)*(long&&i===0?.029:.88));
         return fins.vert(coord(a,t),shade(col,.829+.165*(1-a*a)+.062*t))
      });
      if(i<4)fins.grid(1,5,(u,t)=>{
         const p=coord((2*u-1)*.035,t*.933);
         return fins.vert(p.map(w=>add(w,[0,.184,0])),fade(c,trim,.187))
      })
   }
   rudders.push(fins.end())
 }
 // A continuous shoulder-to-carpal surface is sampled three ways for
 // every vertex. Position, shading normals and the shafts of each feather
 // all travel together from the resting mantle to full reach and recovery.
 function makeWing(s,shoulder){
   const q=batch(shoulder,s<0?'左 · 复羽与飞羽':'右 · 复羽与飞羽',[21*s*girth,102,15],plumage,2);
   const brake=(flared?1.17:long?.973:1);
   const launch=[[14,108,-19],[24,112,3],[31,105,17],[34,96,23],[34,81,17],[29,72,7]];
   const trailing=[[9,78,-58],[14,72,-69],[19,64,-79],[21,56,-91],[20,51,-97],[15,48,-89]];
   function point(u,v,h){
      u=sat(u);v=sat(v);
      const l=smoothRow(launch,u),r=smoothRow(trailing,u);
      const folded=mix(l,r,v),arc=sin(PI*v),p=sin(PI*u);
      // Folded secondaries follow the convex flank; primary tips converge
      // beneath them. The wrist is tucked against the side of the chest.
      folded[0]=s*(folded[0]*girth+arc*(5.8+4.505*p)+h*(.722+.322*u));
      folded[1]+=arc*(5-6.45*u)+h*(.844-1.066*u);
      const open=(recovery)=>{
         const arch=sin(PI*min(1,1.537*u)),elbow=smooth(.319,.967,u);
         const wrist=(u+.061*sin(u*PI))*span*.624;
         const last=span*(.071+.929*u);
         const X=lerp(14+wrist,last,v);
         const Z=lerp(10+16.711*p,-52-14.659*p+39.284*pow(u,4),v);
         const curve=4.771+9.033*p+8.835*arc-6.338*v+16.902*pow(u,3);
         const tuck=pow(elbow,1.663)*(.489+.511*v);
         const x=X-recovery*(tuck*span*.199+7.778*u);
         const y=97.961+curve+h+recovery*(16.559*arch-tuck*83.221*brake);
         const z=Z+2.776*u-recovery*(9.614*u+29.326*tuck)-9.222*u*u*v*v;
         return [s*x,y,z]
      };
      return [folded,open(0),open(1)]
   }
   // Leading edge, vane lining, then overlapping sets of primaries,
   // secondaries and lesser coverts. The free tips are separate meshes
   // inside a single indexed batch, without painted-on wing textures.
   q.grid(15,7,(u,t)=>q.vert(point(u,.872*t,-.28),shade(wing,.611+.213*u)));
   q.grid(15,3,(u,t)=>q.vert(point(u,t*.212,1.813*sin(PI*t)-.47*(1-t)),fade(back,wing,t)));
   const row=(n,v0,v1,lift,width,style)=>{
      for(let i=0;i<n;i++){
         const k=(i+.5)/n,h=lift+.451*(1-k);
         const length=v1-(.013+.034*hash(i,32+style))*(style===0?.681:1);
         const colour=style===0?fade(wing,tip,.148+.671*k):style===1?cover:fade(back,cover,.57);
         const xy=(j,a)=>{
            const t=[0,.228,.541,.751,.897,.967,1][j];
            const w=[.795,1.052,1.033,.981,.866,.539,.037][j];
            const u=sat(k+(a*w*width+.234*(t-.41))/n);
            const v=lerp(v0,length,t)-.025*abs(a)*(t**5);
            return point(u,v,h+(1-abs(a))*.477+.371*sin(PI*t))
         };
         q.grid(4,6,(a,t,l,j)=>{
            const r=abs(2*a-1),tone=shade(colour,.755+.224*(1-r)+.116*hash(i,style));
            const terminal=style===0?
              (flared||long?.918:kind===1?.393:.146):
              style===1?(kind===4?.829:kind===2?.534:kind===5?.37:.219):.104;
            let c=fade(tone,trim,smooth(.646,.882,t)*terminal);
            if(j===3&&style===0&&kind===2)c=fade(c,0xd4b77d,.621);
            if(style===1&&kind===1)c=fade(c,0xc74731,.213);
            return q.vert(xy(j,2*a-1),c)
         });
         if(style===0){
           q.grid(1,4,(a,v,j,l)=>{
             const P=xy(l+1,(2*a-1)*.031);
             return q.vert(P.map(p=>add(p,[s*.106,.115,0])),fade(colour,trim,.258))
           })
         }
      }
   };
   row(13,.087,1,.413,.601,0);
   row(11,.041,.612,1.385,.647,1);
   row(9,.012,.324,2.391,.667,2);
   // A warmer covert strip lines the ventral wing when it lifts.
   q.grid(15,4,(u,t)=>q.vert(point(u,.433*t,-.47-.572*sin(t*PI)),fade(belly,wing,.619+.318*t)));
   return q.end()
 }
 const wings=[makeWing(-1,left),makeWing(1,right)];
 // All components are sampled against global time. Changing from a
 // resting to an airborne bird never depends on intermediate frames.
 const rate=tau*[7.744,6.49,5.384,6.751,6.183,8.213,7.487][kind];
 const offset=kind*.8276,cycle=[5.14,4.72,5.47,5.891,4.109,4.673,5.22][kind];
 function update(t,flight=0){
    const f=ease(sat(flight)),idle=1-f,time=t+offset,g=time%cycle;
    const scan=smooth(.371,.56,g)-smooth(1.07,1.336,g);
    const snap=smooth(1.833,1.956,g)-smooth(2.762,2.94,g);
    const glance=smooth(3.121,3.407,g)-smooth(3.689,4.087,g);
    const shift=(.512*scan-.453*snap+.291*glance)*cos(.628*time);
    const inhale=sin(time*4.449),twitch=sin(13.682*time);
    const peck=sin(PI*sat((g-1.256)/.33));
    const chirp=(smooth(.691,.813,g)-smooth(1.249,1.332,g))*pow(max(0,sin(time*31.591)),2);
    const beat=rate*time;
    const lift=sin(beat),tuck=smooth(-.286,.917,cos(beat-.17)),power=sin(beat+.176);
    const yaw=.199*sin(time*.809)+shift;
    spine.position.y=78-drop*idle+(.731*inhale-2.53*peck)*idle+f*(3.364-2.016*power);
    spine.position.z=-2+f*8.581;
    spine.rotation.set(idle*(stance+.019*inhale+.076*peck)+f*(.346-.042*power),idle*yaw*.433+.024*f*sin(time*4),idle*.037*sin(time*3.151)+f*.053*sin(time*3.213),'YXZ');
    legs.rotation.x=f*1.336;
    legs.scale.z=1-.676*f;
    legs.position.set(0,49-drop*idle+f*11.455,-7-f*6.027);
    head.rotation.set(idle*(-stance*.731+.032*inhale+.186*peck-.149*scan+.12*snap)-f*(.241-.044*power),
       idle*(.54*sin(.811*time)+.43*scan-.72*snap+.33*glance+.037*twitch)+f*.072*sin(time*3.12),
       idle*(.117*glance+.073*scan-.105*snap+.017*inhale),'YXZ');
    head.position.y=neck+idle*(.681*inhale-3.241*peck);
    head.position.z=snout+idle*2.713*peck;
    const blink=(time*1.029+.184)%2.683;
    eyes.scale.y=1-.958*(smooth(.014,.073,blink)-smooth(.079,.157,blink));
    jaw.rotation.x=(.155+.025*sin(time))*chirp*idle;
    plumes.rotation.x=idle*(.142*scan-.091*snap+.029*twitch)-f*.336;
    const liftTail=pow(max(0,sin(time*2.16)),5);
    tail.rotation.x=idle*(-stance*.643-.213+.209*liftTail+.034*inhale)-f*(.234+.063*lift);
    tail.rotation.y=idle*(-.17*shift+.057*sin(2.01*time))+f*.072*sin(2.788*time);
    const spread=idle*(.098+.281*liftTail+(flared?.603*scan:0))+f*(.634+.36*tuck);
    aTail.rotation.y=.015*liftTail;bTail.rotation.y=-.015*liftTail;
    rudders[0].morphTargetInfluences[0]=spread;rudders[1].morphTargetInfluences[0]=spread;
    for(let k=0;k<2;k++){
       const shoulder=k?right:left,tips=wings[k].morphTargetInfluences;
       tips[0]=f*(1-tuck);tips[1]=f*tuck;
       const settle=idle*(.009*inhale+.042*glance*(1+.385*twitch));
       shoulder.rotation.set(f*(-.057+.183*cos(beat)),(k?1:-1)*(f*.083*tuck-.038*idle*glance),
          (k?1:-1)*(f*(.234+1.028*lift+.097*sin(2*beat)) +settle),'ZXY')
    }
 }
 update(0,0);return {root,update,name}
}
