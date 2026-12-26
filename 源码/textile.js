// Parametric cloth panels. Coordinates are in metres, including the binding and seams.
// Cloth and joinery share the room's indexed buffers to keep draw calls independent of detail.
function createTextiles(vertices,cube,lathe){
 const linen='#fff9ec',flax='#e8d7b3',bronze='#9c693b';
 const sq=v=>v*v,sign=x=>x<0?-1:1,noise=(x,z,y=0)=>.5+.5*sin(13.79*x+7.83*z+5.12*y+frame.elements[12]+frame.elements[14]*.12);
 const blend=(a,b,t)=>a+(b-a)*t;
 function grid(g,nu,nv,pt){
   for(let i=0;i<=nv;i++)for(let j=0;j<=nu;j++){
     const u=j/nu,v=i/nv,h=pt(u,v);
     g.p(h[0],h[1],h[2],h[4]??u,h[5]??v,h[3]??1);
     if(i&&j){let k=i*(nu+1)+j;g.t(k-nu-2,k-nu-1,k,k-nu-2,k,k-1)}
   }
 }
 function cord(x,y,z,path,r,tone,kind=14,rx=0,ry=0,rz=0,n=5){
   let g=vertices(x,y,z,tone,kind,rx,ry,rz),normal=null;
   const closed=path.length>3&&new V(...path[0]).distanceToSquared(new V(...path[path.length-1]))<.000001;
   for(let j=0;j<path.length;j++){
    let C=new V(...path[j]),T1=new V(...path[j===0&&closed?path.length-2:max(0,j-1)]),T2=new V(...path[j===path.length-1&&closed?1:min(path.length-1,j+1)]);
    const t=T2.sub(T1).normalize();
    if(!normal)normal=new V(abs(t.y)<.83?0:1,abs(t.y)<.83?1:0,0);
    const B=t.clone().cross(normal).normalize();normal.crossVectors(B,t).normalize();
    for(let i=0;i<n;i++){
     let a=i*TAU/n,b=C.clone().addScaledVector(normal,r*cos(a)).addScaledVector(B,r*sin(a));
     const k=j*n+i,next=j*n+(i+1)%n;
     g.p(b.x,b.y,b.z,i/n,j/(path.length-1));
     if(j)g.t(k-n,next-n,next,k-n,next,k)
    }
   }
 }
 // Soft goods have a filled centre, crossed radial wrinkles, a narrow side panel,
 // a sewn perimeter and a different rest shape for the front and back.
 function cushion(x,y,z,w,h,d,c,r,kind,rx=0,ry=0,rz=0){
  const horizontal=h<d,flat=horizontal?d:h,depth=horizontal?h:d;
  const pillow=kind===10||r>=.1&&flat<.65,seat=!pillow;
  const grain=noise(x,z,y)*TAU*.91;
  const nx=pillow?16:12,ny=pillow?14:10;
  const bendU=sin(grain)*.012,bendV=cos(grain)*.014;
  const curve=(s,a)=>Math.sign(s)*sin(abs(s)*PI*.5);
  const seam=seat?.66:.078,binding=pillow?.0056:.0044;
  const pose=(X,P,Q)=>horizontal?[X,Q,-P]:[X,P,Q];
  function sample(U,V,side,extra=0){
    let a=curve(U*2-1),b=curve(V*2-1);
    const u=abs(a),v=abs(b),corner=pow(u*v,6);
    const pw=seat?.053:.033;
    let X=a*(w*.5-pw*corner)+bendU*b*(pillow?1:.16);
    let P=b*(flat*.5-pw*corner)+bendV*a*(pillow?1:.16);
    const stuff=pow(max(0,(1-pow(u,pillow?3.:8.))*(1-pow(v,pillow?3.:7.))),.42);
    const pleat=sin(a*18+b*2+grain)*cos(1.9*b-a)+.55*sin(a*37.-b*4.+grain);
    const p2=cos(b*18+a*3.1+grain)+.39*cos(b*39+a*4.68);
    const F=(pleat*pow(v,8)+p2*pow(u,8))*(pillow?1.:.59);
    X+=.006*pleat*pow(v,10);P+=.005*p2*pow(u,11);
    const tall=seat?.059:.108;
    const soft=stuff*(1.-seam+tall+F*.113);
    let Q=side*depth*.5*(seam+soft)+.0061*F+.0035*sin(grain+3.*a+2.*b);
    Q+=.005*corner;
    if(horizontal&&seat)Q-=.018*max(0,1.-1.5*a*a-2.5*b*b);
    const point=pose(X,P,Q);
    return [...point,.76+.24*stuff+.061*F+.068*b+side*.022,U,V]
  }
  for(let side of [-1,1]){
    const g=vertices(x,y,z,c,kind,rx,ry,rz);
    grid(g,nx,ny,(u,v)=>sample(side<0?1-u:u,v,side))
  }
  const loop=[];
  for(let j=0;j<4;j++)for(let i=0;i<(j%2?ny:nx);i++){
   const q=i/(j%2?ny:nx);
   loop.push([[q,0],[1,q],[1-q,1],[0,1-q]][j])
  }
  loop.push(loop[0]);
  const g=vertices(x,y,z,c,1,rx,ry,rz),welt=[];
  grid(g,loop.length-1,2,(t,b)=>{
    const [u,v]=loop[Math.round(t*(loop.length-1))];
    const a=sample(u,v,-1),h=sample(u,v,1);
    const X=blend(a[0],h[0],b)+.004*(u-.5)*2*sin(b*PI);
    const Y=blend(a[1],h[1],b)+(horizontal?0:.004*(v-.5)*2*sin(b*PI));
    const Z=blend(a[2],h[2],b)-(horizontal?.004*(v-.5)*2*sin(b*PI):0);
    if(b===(pillow?.5:1))welt.push([X,Y,Z]);
    return [X,Y,Z,.69+sin(b*PI)*.22,t,b]
  });
  cord(x,y,z,welt,binding,color(c,pillow?1.33:.74),14,rx,ry,rz,4)
 }
 // Rolled edge across a bed or a lounger. The centre has support, so only
 // the overhang drops. The loose ends accumulate in long, irregular folds.
 function runner(x,y,z,length,width,hue,over=.399,mode=15){
  const h=length*.5,R=min(.082,over*.261),phase=noise(x,z)*TAU;
  const g=vertices(x,y,z,hue,mode);
  function at(a,b){
   let w=(a-.5)*2*(h+over),side=sign(w),u=abs(w)-h+R;
   let angle=clamp(u/R,0,PI/2),fall=max(.0,u-R*PI/2);
   let ripple=sin(b*24.+phase+w*.54)*.62+sin(48*b+phase-w*3.)*.28+cos(11*b+w*4.)*.43;
   let top=max(.0,min(.015,.015-abs(b-.49)*.014));
   let X=u<=0?w:side*(h-R+R*sin(angle)+(.006+.026*fall)*ripple+.014*fall);
   let Y=.014+.011*ripple+.009*sin(11*w+3*b)+R*(cos(angle)-1.)-fall+top;
   let Z=width*(b-.5)+.015*sin(5.*w+.6)+.016*w;
   return [X,Y,Z,.92+.069*ripple-.095*fall]
  }
  grid(g,56,18,at);
  for(let a of [0,1]){
   let n=length<1.4?15:29;
   for(let j=0;j<n;j++){
    let b=(j+.5)/n,[u,v,q]=at(a,b);
    const drop=.036+.012*sin(j*2.4+a);
    cord(x,y,z,[[u,v+.006,q],[u+.006*sin(j),v-drop,q+.008]],.0041,color(hue,1.21),14,0,0,0,3)
   }
  }
 }
 // Throw woven across the foot. Each end drops past the duvet at a
 // different angle. The folded ridge, border and tassels use one surface.
 function shawl(x,y,z,length,width,hue,over=.413){
   const half=length*.5,edge=.086,shift=noise(x,z)*TAU;
   function at(u,v){
     const a=(u-.5)*2*(half+over),side=sign(a);
     let d=abs(a)-half+edge,k=clamp(d/edge,0,PI*.5),drop=max(0,d-edge*PI*.5);
     let f=v-.172+.061*sin(3.89*a+shift)+.032*sin(1.36*a-1.07);
     let fold=Math.exp(-sq(f/.055)),pucker=Math.exp(-sq((f-.19)/.122));
     const swing=.49*sin(23.684*v-.491+1.13*a)+.274*cos(41.893*v+1.437*a)+.263*sin(14.67*v+shift-a*.821);
     let crease=.011*sin(21.19*a+2.19*v+shift)+.009*sin(12*a+1.86*sin(v*11.97)+.39)+.023*swing;
     let p=d<0?a:side*(half-edge+edge*sin(k)+swing*(.013+.113*drop)+.069*drop);
     let h=edge*(cos(k)-1)-drop*(.92+.11*side)+crease+.041*fold+.018*pucker+.008*sin(a*9.94+v*21.869);
     let q=width*(v-.5)+.078*sin(a*1.613+.6)+.014*sin(12*a+v*3)+.012*a;
     let tint=.89+.087*swing-.274*drop+.098*fold-.077*pucker;
     return [p,h,q,tint]
   }
   grid(vertices(x,y,z,hue,15),90,36,at);
   for(let v of [0,.068,.942,1]){
    const pts=[];
    for(let n=0;n<=100;n++)pts.push(at(n/100,v).slice(0,3));
    cord(x,y+.0008,z,pts,.0047,color(hue,v===0||v===1?.91:1.194),14,0,0,0,5)
   }
   for(let u of [0,1])for(let i=0;i<52;i++){
    let t=(i+.5)/52,[a,b,c]=at(u,t),len=.061+.021*sin(i*.77)+.018*cos(i*3.98),turn=.012*sin(i*1.634+shift);
    cord(x,y,z,[[a,b,c],[a+.007*sign(a),b-len*.24,c+turn*.27],[a+.002,b-len,c+turn]],.0039,color(hue,1.138+.12*sin(i)),14,0,0,0,4)
   }
 }
 function duvet(x,y,z,w,d,drop=.405,hue='#fff7e9'){
  const r=.092,A=w*.5-r,B=d*.5-r,sh=noise(x,z)*TAU;
  const g=vertices(x,y,z,hue,16);
  function bed(u,v){
   const S=(u-.5)*2*(A+r*1.57+drop),T0=(v-.5)*(2*B+r*1.57+drop);
   let a=max(0,abs(S)-A),b=max(0,T0-B+.57*drop),s=sign(S);
   const t=hypot(a,b),k=min(PI*.5,t/r),p=max(0,t-r*1.57);
   const z0=T0-.57*drop;
   let X=clamp(S,-A,A)+s*r*sin(k)*a/max(t,.0001);
   let Z=min(B,T0+.57*drop)+r*sin(k)*b/max(t,.0001);
   let wrinkle=.44*sin(13.8*S+3.97*T0+sh)+.19*sin(42*S-1.3*T0)+.48*cos(T0*12+S*3.9);
   const hem=smooth(v,.0,.16);
   let bunch=sin(23*S+3*sin(6*T0))*.29+sin(19*T0+1.77*S+.61)*.39;
   let fold=Math.exp(-sq((v-.162)/.046));
   let Y=r*(cos(k)-1)-p*.83+.028*wrinkle+.021*bunch*pow(abs(2*u-1),3)+.076*fold;
   X+=s*(wrinkle+bunch)*(.021+.085*p)*sin(k);Z+=.048*bunch*sin(k);
   return [X,Y,Z,.934+.078*wrinkle+.058*bunch-.22*p+.116*fold]
  }
  function smooth(v,a,b){return clamp((v-a)/(b-a),0,1)}
  grid(g,58,47,bed);
  for(let t of [.108,.130]){
   let edge=[];for(let j=0;j<=52;j++)edge.push(bed(j/52,t).slice(0,3));
   cord(x,y+.004,z,edge,.0044,t<.12?'#c7b089':'#ddd4c5',14,0,0,0,4)
  }
 }
 // The narrowest point of a curtain is the cord, not its bottom edge.
 // A small bias in the fold positions and weft changes the silhouette of every panel.
 function curtain(x,z,y,h,dir,width=.82){
  if(h<1.4)return;
  const seed=noise(x*1.52,z,y),seed2=noise(z*1.41,x,h);
  const shade=color(linen,.93+.075*seed),waist=.319+.041*seed2;
  const folds=5+Math.floor(2.899*seed),length=width*(.917+.146*seed2);
  const low=length*(.57+.38*seed),tie=length*.179,gathered=.103+.049*seed;
  const centre=dir*(tie+.02);
  function bias(b){
    const t=b-waist,u=abs(t)/(t>0?1-waist:waist);
    const spread=pow(max(0,1.-Math.exp(-u*3.1)),1.18);
    const w=blend(gathered,b>waist?length:low,spread);
    const offset=blend(tie,b>waist?length*.51:low*(.5+.21*seed2),spread);
    return [offset,w,spread]
  }
  function drape(a,b){
    const [offset,w,spread]=bias(b);
    const phase=a*folds*TAU+.76*sin(11*a+seed*2.6)+.34*sin(21*a+b*2)+.53*sin(4.15*b+3.8*a+seed*3);
    const sag=(.19+.81*spread)*sin(PI*b);
    let f=.893*sin(phase)+.16*sin(2.*phase+.4)+.084*cos(phase*3.+.4)+.088*sin(a*61.+4.*b);
    let depth=.036+.042*spread+.034*spread*sin(a*7.3+b*3.1+seed);
    let X=dir*(.02+offset+(a-.5)*w+.019*sin(phase*2.)*spread+.033*sag*sin(6.*a+2.4*b+seed2*2));
    let Y=h*b+.031*(1-b)*(.52+.49*f+sin(a*4.+seed))-.028*pow(b,11)*(.5-.5*cos(phase));
    let Z=depth*f+.043*cos(3.4*b+seed*4.2)*sag+.109*max(0.,sin((1-b)*PI*1.4))*sag+.041*sin((waist-b)*9.)*spread;
    let k=.72+.175*f+.077*cos(phase*2.)+.069*spread+.065*b;
    return [X,Y,Z,k]
  }
  grid(vertices(x,y+.014,z,shade,4),folds*8,19,drape);
  const tone=seed<.5?'#b1813c':'#b6925b';
  const knob=y+.014+waist*h;
  // Pleated binding, twisted rope, turned timber bead and tassel.
  for(let i of [-1,1]){
    let belt=[];
    for(let j=0;j<=24;j++){
     const theta=j*TAU/24;
     belt.push([centre+(.082+.031*seed)*cos(theta),.039*i+.006*sin(theta*4),.089*sin(theta)])
    }
    cord(x,knob,z,belt,.012,tone,13)
  }
  const band=vertices(x+centre,knob,z,'#c9ab79',14);
  grid(band,20,2,(u,v)=>[(.082+.031*seed)*cos(TAU*u),(v-.5)*.085+.009*sin(TAU*u*4),.089*sin(TAU*u)]);
  let tail=[[-dir*.061,.034,0],[-dir*.021,.027,.058],[.028*dir,-.023,.108],[.045*dir,-.116,.131],[.029*dir,-.282,.128]];
  cord(x+centre,knob,z,tail,.011,tone,14);
  let tx=x+centre+.03*dir;
  lathe(tx,knob-.314,z+.126,[[.016,-.061],[.034,-.024],[.033,0],[.022,.023],[.013,.054]],bronze,13,14);
  lathe(tx,knob-.366,z+.126,[[.049,-.135],[.041,-.09],[.027,0],[.033,.025]],'#dac292',14,23);
  cube(x+dir*(length*.49+.02),y+h+.041,z,length+.29,.076,.096,'#58402b',.019,0);
  for(let j=0;j<=folds;j++){
    const [u,v,q]=drape(j/folds,1);
    const ring=[];
    for(let a=0;a<=10;a++)ring.push([u,.019+.068*cos(TAU*a/10),q*.42+.052*sin(TAU*a/10)]);
    cord(x,y+h,z,ring,.009,bronze,13,0,0,0,4)
  }
 }
 // A deeply curved parasol has ten stitched gores. Easing the fabric
 // between the ribs keeps the valance in contact with them.
 function parasol(x,z,r,y=2){
   const m=10,h=2.19,f=noise(x,z);
   lathe(x,y,z,[[.344,.0],[.365,.05],[.338,.106],[.118,.137],[.065,.223],[.052,.241],[.043,2.74]],'#945d37',0,22);
   for(let d of [.21,1.47,1.82,2.05,2.76])lathe(x,y+d,z,[[.053,.0],[.071,.012],[.069,.063],[.049,.092]],bronze,13,18);
   function panel(j,u,v){
     let a=j*TAU/m,b=(j+1)*TAU/m;
     let X=blend(cos(a),cos(b),u),Z=blend(sin(a),sin(b),u);
     let bowl=pow(sin(PI*u),1.2);
     const k=r*v*(1.-.025*bowl);
     let Y=h+.67*pow(1.-v,1.26)-(.11+.028*f)*bowl*v;
     Y+=.009*sin(6.*PI*u+f)*v*v;
     return [X*k,Y,Z*k,.942-.127*bowl+.044*v]
   }
   for(let j=0;j<m;j++){
     const shade=color(linen,.893+.048*cos(j*4.1+f)),edge=[];
     grid(vertices(x,y,z,shade,21),7,6,(u,v)=>panel(j,u,v));
     grid(vertices(x,y,z,shade,21),10,3,(u,v)=>{
       const [a,b,c]=panel(j,u,1);return [a,b-v*(.074+.025*sin(u*PI)),c,.798,u,1.-v*.1]
     });
     for(let k=0;k<=9;k++)edge.push(panel(j,0,k/9).slice(0,3));
     cord(x,y,z,edge,.0136,'#e1c58b',14,0,0,0,4);
     const tip=panel(j,0,1);tip[1]-=.035;
     cord(x,y,z,edge.map(([a,b,c])=>[a,b-.039,c]),.021,'#97663c',0);
     const end=panel(j,0,.51);end[1]-=.044;
     cord(x,y,z,[[0,1.867,0],end.slice(0,3)],.018,'#875132',0)
   }
   lathe(x,y+2.77,z,[[.388,.0],[.361,.061],[.19,.128],[.045,.164],[.045,.213],[0,.246]],linen,21,32);
   lathe(x,y+3.0,z,[[.041,.0],[.054,.032],[.047,.063],[0,.078]],bronze,13,22)
 }
 return {cushion,curtain,duvet,cord,grid,runner,shawl,parasol}
}
