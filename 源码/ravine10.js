// Two joined public gardens. Coordinates are metres from the top of
// the street bridge. A single survey supplies the earth, winding paths,
// shoreline and plant roots. Model batches belong to CitySquares10.
function Ravine10(ctx){
 'use strict';
 const {m,far,fine,group,variant:k}=ctx;
 const {PI,cos,sin,abs,min,max,hypot,sqrt}=Math,tau=2*PI;
 const {frameMat:rock,travertine:limestone,ipe:timber,oak,plain,luminous:lit,
        brushed:metal,softGlass:glass,hash,smooth:S,lerp:L}=R8;
 const clamp=(x,l,h)=>max(l,min(h,x));
 const both=[-1,1],paths=[],sites=[],trees=[];
 const titles=['双汀镜湖','柳岸运河','云梯瀑谷','松屿曲溪','花田水湾','揽月水庭','帆影海角','云台叠园'];
 // The outer 8 m at each end stay level for the belvederes. Resurvey
 // the two exposed banks on 4 m transects beyond a 48 m bridge. Neither
 // the old trees nor the old 20 m bridge approaches survive inside it.
 const {half:edgeZ,walk:entryZ}=Boulevard10.section,railZ=edgeZ+.235,walkX=20.04;
 const origin=ctx.at(0,0,0),unit=ctx.at(1,0,0);
 const horizontal=abs(unit.x-origin.x)>.5;
 // At Sail, the two transverse side streets leave less than 54 m.
 // Stop the earthwork at the actual near kerb of either side street.
 const extent=min(horizontal?ctx.town.ravine.rx:ctx.town.ravine.rz,...ctx.town.streets.filter(r=>r.orientation!==horizontal&&r.j)
   .map(r=>abs(r.cross-(horizontal?origin.x:origin.z))-.5*r.width-.203));
 const fallZ=k===7?46:44;
 // Centre and half-width have independent profiles on either side.
 const plans=[
  [[0,-1,-2,-1,1,2,1,0],[5,10,14,16.2,16,13,9,.47],[0,1,3,1,-2,-4,-3,-2],[5,6,10,12,10,11,7,.47],3.2,34,0x346767,0x369799,0x94aea0,0x668b62,0xf1cf94],
  [[0,0,0,0,0,0,0,0],[5.6,5.7,5.7,6,7,10,9,.37],[0,0,0,-1,-3,-4,-3,-2],[5.6,5.7,5.7,7,7,7,6,.33],2.47,28,0x35546c,0x478e99,0xccbeb0,0x5d897b,0xffde91],
  [[0,2,4,6,2,-4,-5,-5],[3.7,6,7,6,4,3.5,3.7,.34],[0,-2,-5,-4,-1,2,5,6],[3.7,4.7,6.2,4.3,3.8,5.5,4,.39],13.6,26,0x28554a,0x459b88,0x887765,0x457862,0xd6efc2],
  [[0,-3,-5,-3,2,6,5,4],[3.8,4.6,4.3,3.4,3.3,4.5,4,.31],[0,2,5,4,-1,-5,-3,-2],[3.8,4,5,3.4,3,5,4,.35],11.34,30,0x2f616a,0x428886,0x768577,0x447352,0xd7eeed],
  [[0,0,-2,-4,-5,-2,1,1],[4.31,4.8,7.8,9,6.7,5.7,4,.32],[0,-2,-4,-2,3,5,5,5],[4.31,7,8,7,5.3,6.8,4,.32],6.97,30,0x9c5062,0x558884,0xd6ab90,0x95a95d,0xfbd7cd],
  [[0,3,5,3,-1,-6,-7,-7],[4,5,8,9.6,8.5,7,5,.31],[0,-3,-6,-4,0,3,5,5],[4,5,8.4,7.7,4,7,5,.33],4.38,32,0x42586f,0x397a8d,0x879791,0x62846d,0xc7e6ff],
  [[0,-2,-2,0,2,4,3,1],[6,9,12,10.1,9.4,9.8,5,.35],[0,1,3,5,6,5,2,0],[6,10,9.3,7,6,8,5,.31],7.65,36,0x2b5f78,0x388daa,0xb6b7a7,0x629574,0xffcc95],
  [[0,1,1,1,-3,-5,-6,-5],[4.83,4.83,4.83,7.8,6,4.7,5,.33],[0,0,2,2,0,-4,-4,-3],[4.83,6.5,7.2,6,5.5,6,6,.4],9.3,28,0x456278,0x418b9a,0x99a7a0,0x689066,0xbbe6f8]
 ];
 const [xc,rw,xn,rn,relief,cross,accent,water,ash,grass,fire]=plans[k];
 const high=k===2||k===3||k===7,urban=k===1||k===7;
 const stone=0xd9cbb1,slate=0x354853,brass=0xac8656,cedar=0x946449,ivory=0xeee6d5;
 const title=titles[k],lake=-.962,walkWidth=urban?1.607:1.427;
 const earth=ctx.skin(.136),arches=ctx.skin(.189),canopies=ctx.skin(.147);
 const vertical=(p,h)=>[p[0],p[1]+h,p[2]];
 const mix=(a,b,t)=>[L(a[0],b[0],t),L(a[1],b[1],t),L(a[2],b[2],t)];
 const solid=(x,z,w,d,lo,hi,kind='post',a=0)=>ctx.box(x,z,w,d,lo,hi,kind,a);
 const spot=(key,x,y,z,yaw,label,fn)=>{
    const obj={key,x,y,z,yaw,label};sites.push(obj);
    ctx.action(x,y,z,2.038,label,fn);return obj
 };
 const P=(q,x,y,z,w,h,d,c,t=plain,az=0)=>q.panel(x,y,z,w,h,d,c,t,0,az?[0,az,0]:null);
 const dual=(a,b,c,d,col,material=plain)=>{m.face(a,b,c,d,col,material);far.face(a,b,c,d,col,plain)};
 const fix=(p,q,w,lo,hi,kind='rail')=>solid((p[0]+q[0])/2,(p[2]+q[2])/2,w,hypot(p[0]-q[0],p[2]-q[2])+.021,lo,hi,kind,Math.atan2(q[0]-p[0],q[2]-p[2]));
 const color=(c,t=1)=>new T.Color(c).multiplyScalar(t);
 const rand=(i,j)=>hash(131*k+i+934,j+177);
 function spline(line,t){
    const z=[edgeZ,28,32,36,40,44,48,52];
    if(t<=edgeZ)return line[0];if(t>=52)return line[7];
    let i=0;while(t>z[i+1])i++;
    const f=(t-z[i])/(z[i+1]-z[i]),a=line[i],b=line[i+1],c=line[max(0,i-1)],d=line[min(7,i+2)];
    return a+.5*f*((b-c)+f*(2*c-5*a+4*b-d+f*(3*(a-b)+d-c)))
 }
 const liquid={p:[],c:[],i:[]};
 const laneZ=s=>s>0?34+2*Math.round((cross-26)/3):[34,40,36,36,34,36,36,40][k];
 function row(v){
    const s=v>0?1:-1,t=abs(v),bay=t<=52,bridge=t<=edgeZ;
    const shift=ctx.town.index*2.42;
    const free=S(26,33,t)*(1-S(45,50,t));
    const cx=spline(s>0?xc:xn,t)+free*(.794*sin(shift+s*.128*v)+.381*cos(1.71*shift+.44*v));
    const r=max(.32,spline(s>0?rw:rn,t)+free*(.218*sin(shift*.74+v*.33)));
    const creek=bay?lake:0,center=[cx,bay?-1.279:0,v],map={s,t,v,cx,r};
    for(let e of both){
       const rim=cx+e*r;
       const ratio=clamp((t-edgeZ)/(52-edgeZ),0,1),wave=sin(ratio*PI);
       const offset=urban?.69:.47+.103*sin(.222*t+1.828*k+e);
       let lane=L(rim*e+2.245,23.713,offset);
       lane=L(lane,walkX,1-S(32,40,t));
       // A full-width tangent at both ends of the low pedestrian arch.
       // A steeper lateral bend here would direct a walker at the rail.
       const landing=s>0&&e>0&&laneZ(s)<=36?walkX:
          [20.627,17.58,17.213,16.627,18.612,19.26,19.102,17.82][k]+e*.29*cos(shift+.84*s);
       lane=L(lane,landing,1-S(2.26,6.17,abs(t-laneZ(s))));
       lane=L(lane,11.883,S(42,52,t));
       lane=clamp(lane,e*rim+2.152,min(23.104,extent-walkWidth-1.26));
       if(k===5&&t>42&&t<52)lane=max(lane,e*rim+2.427);
       const distance=abs(laneZ(s)-t);
       const grade=relief*(high?.447:.286)*S(28,39,t)*(1-S(42,52,t));
       let level=grade*(.933+.222*e*s*sin(k+1.1));
       const plateau=relief*(high?.087:.041);
       level=L(level,plateau,(1-S(2,9,distance))*S(28,32,t));
       if(t>=52||bridge)level=0;
       // Raised folds are set back from the water. Open buffers berth
       // the pavilion, protect the street and soften the outside edges.
       const lift=S(26,39,t)*(1-S(42,54,t));
       const shoulder=relief*(high?.481:.616)*lift*(.553+.409*sin(k*.847+e*s*1.421+.152*t)**2);
       const spur=high&&e===s?1.04:1;
       const ridge=max(level*.914,shoulder*spur);
       const edge=lane+walkWidth,inner=lane-walkWidth;
       const shelf=inner-e*rim;
       const ledge=bay?creek+.163+.07*wave:0;
       const raised=urban?max(0,level-.13):level*.587;
       const lands=[
          center,[rim,creek,v],[rim+e*min(.58,.318*shelf),ledge,v],
          [rim+e*.72*shelf,raised,v],[inner*e,level,v],
          [edge*e,level,v],[e*L(edge,extent,.455),ridge,v],[e*L(edge,extent,.796),ridge*.22,v],[e*extent,-.131,v]
       ];
       if(t>=54){
          for(let p of lands)p[1]=0
       }
       if(s===1&&e===1&&t>=edgeZ&&t<=32){
          for(let j=4;j<lands.length;j++)lands[j][1]=0
       }
       if(high&&e===-s&&abs(fallZ-t)<9){
          const peak=(s>0?1:.824)*(k===2?2.742:k===3?2.119:1.72);
          lands[3][1]+=peak*S(0,8.7,8.7-abs(fallZ-t))
       }
       map[e]=lands
    }
    return map
 }
 const rows=[];
 for(let z=-60;z<=60;z+=2)rows.push(row(z));
 const at=z=>rows[(z+60)/2];
 const lane=(p,e)=>mix(p[e][4],p[e][5],.5);
 // The grade of each approach is bounded independently of the
 // surrounding peaks, in both travel directions.
 for(const s of both)for(const e of both)for(let d of both){
    let u=d===1?edgeZ:54;
    for(let j=1;j<=(54-edgeZ)/2;j++){
       const a=at(s*u)[e],b=at(s*(u+2*d))[e];
       b[4][1]=b[5][1]=min(b[4][1],a[4][1]+.681);
       if(!high)b[3][1]=min(b[3][1],b[4][1]+.081);u+=2*d
    }
 }
 // Sample a continuous cross-section. Use the same triangles at the
 // feet, at each tree's root and at the surface drawn from the air.
 const columnCount=[1,2,6,3,1,4,4,3];
 const endAt=[0];for(let n of columnCount)endAt.push(endAt.at(-1)+n);
 const terrain={},decorSeed=(ctx.town?.index||0)*23;
 const emit=!!m.parent;
 function surveyPoint(p,e,i,t){
    const left=p[e][i],right=p[e][i+1],res=mix(left,right,t);
    const x=res[0],z=p.v,u=abs(z);
    if(i===4||i===0||u<=edgeZ||u>=54)return res;
    const clear=S(edgeZ,28,u)*(1-S(49,54,u));
    const fineR=R8.noise(x*.33+decorSeed,z*.42)-.5,broad=R8.noise(x*.136,z*.179+decorSeed)-.5;
    if(i>=5){
       const start=p[e][5];
       const d=(x-start[0])/(extent*e-start[0]);
       const ridge=S(0,.513,d)*(1-S(.468,1,d));
       const top=max(start[1],p[e][6][1]);
       const lobe=sin(PI*d);
       const height=L(start[1],-.149,S(.06,.98,d));
       res[1]=height+ridge*max(.0,top-height)*(.837+.254*broad);
       res[1]+=clear*lobe*(.33*fineR+.827*broad+.071*sin(x*.846+z*.713));
       if(e>0&&p.s>0&&u<=32)res[1]=0;
       else if(d>.211&&typeof groundY==='function'){
          const w=ctx.at(x,0,z),existing=groundY(w.x,w.z)-w.y;
          const soft=max(res[1],existing+.025);
          res[1]=L(res[1],soft,S(.211,.445,d));
          res[1]=L(res[1],existing-.092,S(.876,.999,d))
       }
    }else if(i===2||i===3){
       const drop=high&&e===-p.s&&abs(u-fallZ)<8;
       const grassRise=S(0,1,t);
       const steep=drop?1.:.447;
       let blend=L(t,grassRise,steep);
       if(drop&&i===2){
          const bias=S(7.98,2,abs(u-fallZ));
          const beds=.276*S(.09,.279,t)+.337*S(.377,.568,t)+.387*S(.733,.897,t);
          blend=L(blend,beds,bias)
       }
       res[1]=L(left[1],right[1],blend)+clear*sin(t*PI)*(.21*broad+.13*fineR);
    }
    return res
 }
 function wet(s,e,z){
    return high&&e===-s?S(6.17,2.54,abs(abs(z)-fallZ)):0
 }
 for(const e of both){
    const dense=terrain[e]=[],n=endAt.at(-1)+1;
    const points=[],colours=[],ix=[];
    for(const p of rows){
       const list=[];
       for(let i=0;i<8;i++){
          for(let j=0;j<columnCount[i];j++)list.push(surveyPoint(p,e,i,j/columnCount[i]))
       }
       list.push(surveyPoint(p,e,7,1));dense.push(list)
    }
    // Use shared vertices for the rolling ground, while keeping hard
    // construction joints at the timber path and the bridge abutments.
    if(emit)for(let j=0;j<rows.length;j++){
       const list=dense[j],p=rows[j];
       for(let i=0;i<n;i++){
          const [x,y,z]=list[i];
          points.push(x,y,z);
          const a=min(abs(x-p[e][4][0]),abs(x-p[e][5][0]));
          const stoneFade=i>=endAt[2]&&i<=endAt[3]?wet(p.s,e,z):0;
          colours.push(stoneFade,min(1,.273*a),.35+.493*rand(i+35,j))
       }
    }
    for(let j=0;j<rows.length-1;j++){
       const p=rows[j],q=rows[j+1],a=dense[j],b=dense[j+1];
       const under=abs(p.v+q.v)<2*edgeZ,wetBed=p.t<=52&&q.t<=52;
       for(let i=0;i<n-1;i++){
          const strip=endAt.findIndex(u=>u>i)-1;
          if(strip===4||strip===0||under&&strip>=3)continue;
          const A=a[i],B=b[i],C=b[i+1],D=a[i+1];
          earth(A,B,C,D);
          if(!emit)continue;
          const t=j*n+i;
          if(e>0)ix.push(t,t+n,t+n+1,t,t+n+1,t+1);
          else ix.push(t,t+n+1,t+n,t,t+1,t+n+1)
       }
       // A graded, shallow edge for a transparent-looking margin.
       if(wetBed){
          const source=(p,t)=>[L(p.cx,p[e][1][0],t),lake+.013,p.v];
          const depth=(p,t)=>new T.Color().setRGB(min(1,(1-t)*p.r*.539),
              wet(p.s,e,p.v)*S(.09,1,t),t*t*(.13+.69*S(24,27,p.t)));
          const a0=source(p,0),a1=source(q,0),a2=source(q,1),a3=source(p,1);
          far.face(a0,a1,a2,a3,0x345f5c);
          // Vertex values are packed below so each fragment gets its
          // actual distance from the bank and a local splash mask.
          if(emit){
            for(let t=0;t<=6;t++){
              const a=source(p,t/6),b=source(q,t/6),A=depth(p,t/6),B=depth(q,t/6),j=liquid.p.length/3;
              liquid.p.push(...a,...b);liquid.c.push(A.r,A.g,A.b,B.r,B.g,B.b);
              if(t)liquid.i.push(j-2,j-1,j+1,j-2,j+1,j)
            }
          }
       }
       for(const i of [0,4]){
          const A=p[e][i],B=q[e][i],C=q[e][i+1],D=p[e][i+1];
          earth(A,B,C,D);
          if(i===4&&under)continue;
          if(!i&&wetBed)continue;
          const path=i===4;
          const tint=path?(urban?0xad896b:0xd2bf9f):0x90996a;
          m.face(A,B,C,D,tint,path?(urban?timber:limestone):limestone);
          if(!path)continue;
          for(let side of [0,1]){
             const low=side?D:A,hi=side?C:B,op=side?B:C,oq=side?A:D;
             m.face(vertical(low,.011),vertical(hi,.011),vertical(mix(hi,op,.054),.011),vertical(mix(low,oq,.054),.011),side?0x86705a:0x927859,timber)
          }
          const k=urban?6:3;
          for(let h=0;h<k;h++){
             const a=h/k,b=a+.0042;
             fine.face(vertical(mix(A,B,a),.015),vertical(mix(D,C,a),.015),vertical(mix(D,C,b),.015),vertical(mix(A,B,b),.015),0x7a6855,limestone)
          }
       }
       if(!under){
          for(const [u,v,tone] of [[1,4,0x768d58],[4,5,0xb89f7a],[5,6,0x648148],[6,8,0x5e754a]])
             far.face(p[e][u],q[e][u],q[e][v],p[e][v],tone);
          if(!wetBed)far.face(p[e][0],q[e][0],q[e][1],p[e][1],0x859851)
       }
    }
    if(emit)finishTerrain(points,colours,ix,StreamGarden10.bank,'坡面 · 草丛与矿脉')
 }
 if(emit)finishTerrain(liquid.p,liquid.c,liquid.i,StreamGarden10.water,'溪流 · 浅滩');
 function finishTerrain(points,colours,ix,mat,label){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colours,3));
    g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
    const mesh=R8.draw(m.parent,g,mat,label,false);
    mesh.receiveShadow=true
 }
 function base(x,z){
    const i=clamp(Math.floor((z+60)/2),0,rows.length-2),t=(z-rows[i].v)*.5;
    const e=x>L(rows[i].cx,rows[i+1].cx,t)?1:-1;
    const A=terrain[e][i],B=terrain[e][i+1];
    for(let j=0;j<A.length-1;j++){
       const u=A[j],v=B[j],w=B[j+1],l=A[j+1];
       if(e*(x-L(l[0],w[0],t))>.00001)continue;
       const diag=L(u[0],w[0],t),h=L(u[1],w[1],t);
       return e*(x-diag)<0?h+(v[1]-w[1])*(x-diag)/(v[0]-w[0]):h+(l[1]-u[1])*(x-diag)/(l[0]-u[0])
    }
    return 0
 }
 const lamps=[];
 const lamp=(x,y,z,h=1.172,wide=.073)=>{
    P(m,x,y+h*.5,z,wide*1.5,h,wide*1.5,slate,metal);
    P(m,x,y+h+.082,z,wide*2.31,.18,wide*2.31,fire,lit);
    P(fine,x,y+h+.189,z,wide*2.99,.049,wide*2.99,brass,metal);
    solid(x,z,wide*1.87,wide*1.87,y-.052,y+h+.211);
    lamps.push([x,y+h+.082,z])
 };
 function guard(p,q,j,h=1.084,heavy=false){
    const a=vertical(p,h),b=vertical(q,h);
    m.face(a,b,vertical(b,-.123),vertical(a,-.123),urban?slate:cedar,timber);
    m.face(vertical(a,-.14),vertical(b,-.14),vertical(b,-.184),vertical(a,-.184),fire,lit);
    fix(p,q,.138,min(p[1],q[1])-.052,max(p[1],q[1])+h,'rail');
    for(let y of [.314,.655])fine.pole(vertical(p,y),vertical(q,y),.022,brass,metal,5);
    fine.pole(a,b,.071,heavy?ash:brass,metal,7);
    P(m,p[0],p[1]+h*.5,p[2],.103,h,.103,heavy?brass:slate,metal);
    if(j%4===1)P(fine,a[0],a[1]+.101,a[2],.131,.227,.131,fire,lit)
 }
 // The street builder owns every wearing surface and the median. The
 // superstructure stops BELOW the deck. Portal piers stand on the banks
 // outside the stream, leaving a continuous open waterway under all lanes.
 const halfChannel=rw[0],pierX=halfChannel+1.191,halfSpan=18.124;
 const bridge={edgeZ,entryZ,railZ,halfChannel,pierX,halfSpan,extent,walkX};
 const shade=urban?slate:high?0x614734:accent,baseStone=k===4?0xdfba9e:0xb9b9ae;
 P(m,0,-.193,0,halfSpan*2,.259,edgeZ*2,shade,metal);
 for(const e of both){
    const pos=e*pierX;
    P(m,pos,-.815,0,.83,1.053,edgeZ*2+.646,baseStone,limestone);
    P(m,pos,-.383,0,1.193,.186,edgeZ*2+.864,ash,rock);
    solid(pos,0,.832,edgeZ*2+.654,-1.349,-.292,'pier');
    for(let j=-3;j<=3;j++){
       const v=j*6.943;
       P(m,pos,-.856,v,1.241,1.122,1.173,ash,limestone);
       P(fine,pos-e*.633,-.534,v,.039,.047,.611,fire,lit);
       // A comb of cross beams picks up the footways and full carriageway.
       if(e===1)P(m,0,-.356,v,pierX*2,.074,.415,slate,metal)
    }
 }
 function bridgeEdge(s){
    const z=s*railZ,rim=shade,skin=urban?metal:timber;
    const fascia=(u,y,d=0)=>[u,y,z+s*d];
    // The sill is entirely outboard of the 24 m reservation. Keep the
    // four 2.85 m approaches open around the ends of the balustrade.
    P(m,0,-.117,s*(edgeZ+.435),halfSpan*2,.302,.858,baseStone,limestone);
    solid(0,s*(edgeZ+.435),halfSpan*2,.858,-.272,.034,'slab');
    P(m,0,.126,z,36.147,.191,.308,shade,skin);
    P(m,0,.189,z-s*.096,36.182,.043,.137,brass,metal);
    P(m,0,-.192,s*(edgeZ+.877),36.432,.129,.093,rim,metal);
    P(m,0,-.096,s*(edgeZ+.886),36.427,.035,.073,fire,lit);
    far.face(fascia(-18,-.206),fascia(18,-.206),fascia(18,.243),fascia(-18,.243),rim);
    far.face(fascia(-18,1.044),fascia(18,1.044),fascia(18,1.195),fascia(-18,1.195),accent);
    const bottom=t=>-.316-.725*Math.pow(abs(t),4);
    for(let j=0;j<24;j++){
       const a=j/12-1,b=(j+1)/12-1;
       const l=a*pierX,r=b*pierX,H=bottom(a),K=bottom(b);
       const A=fascia(l,H,.426),B=fascia(r,K,.426);
       m.face(A,B,fascia(r,-.227,.426),fascia(l,-.227,.426),shade,skin);
       m.face(A,B,fascia(r,K,-.321),fascia(l,H,-.321),ash,rock);
       m.face(fascia(l,H,.431),fascia(r,K,.431),fascia(r,K+.042,.431),fascia(l,H+.042,.431),fire,lit)
    }
    for(let j=0;j<18;j++){
       const a=-18+2*j,b=a+2;
       guard(fascia(a,.021),fascia(b,.021),j,1.142,true);
       if(k===0||k===5){
          m.face(fascia(a+.064,.216,.037),fascia(b-.064,.216,.037),
             fascia(b-.064,1.032,.037),fascia(a+.064,1.032,.037),0x83b4b5,glass);
          for(let i of both)fine.pole(fascia(a+1,.223,.079),fascia(a+1+i*.868,.966,.079),.027,brass,metal,6)
       }else if(high){
          for(const e of both)fine.pole(fascia(a+1+e*.951,.189,.023),fascia(a+1-e*.951,1.046,.023),.048,cedar,timber,5)
       }else{
          for(const e of both)for(const v of both)fine.pole(fascia(a+1+e*.824,.618,.054),
             fascia(a+1,.618+v*.413,.054),.026,brass,metal,6)
       }
    }
    for(const e of both){
       const a=e*pierX;
       P(m,a,-.755,z+s*.268,1.437,1.084,.779,ash,limestone);
       P(m,a,-.512,z+s*.291,1.625,.188,.869,slate,metal);
       solid(a,z+s*.268,1.437,.779,-1.301,-.237,'pier');
       const u=e*17.816;
       P(m,u,.576,z+s*.152,.542,1.163,.532,baseStone,limestone);
       for(let i of [.148,1.116])P(m,u,i,z+s*.152,.64,.119,.628,brass,metal);
       solid(u,z+s*.152,.587,.587,0,1.194,'post');
       const top=2.26+.293*(k%3),q=z+s*.176;
       lamp(u,1.104,q,top-1.104,.139);
       P(m,u,top+.188,q,.449,.06,.449,rim,metal);
       P(fine,u,top+.244,q,.234,.096,.234,brass,metal);
       for(const h of both)for(const d of both)
          P(fine,u+.179*h,top+.067,q+.179*d,.026,.213,.026,slate,metal);
       // Hanging baskets are fixed to the OUTSIDE of the beam. No stem,
       // crown, collision edge or shadow proxy narrows the public footway.
       for(let j=0;j<3;j++){
          const x=e*(4+5.34*j),v=s*(edgeZ+.824),width=2.784+(j%2)*.311;
          P(m,x,.221,v,width,.479,.574,rim,skin);
          P(m,x,.464,v,width-.051,.035,.555,0x635139,plain);
          P(m,x,.359,v+s*.301,width+.012,.047,.058,brass,metal);
          solid(x,v,width,.579,-.014,.501,'planter');
          // Two irregular rows of trailing foliage. Their edge turns
          // down on the water side and stays below the handrail.
          const bloom=[0xffdda7,0xe9bb80,0xf2fcdf,0xe5ebc2,0xffa9b4,0xe2d9ff,0xffbc8d,0x99e4e5][k];
          const blade=i=>{
             const a=i/8-.5,d=x+a*(width-.188),high=.652+.193*rand(i+7*k,31*j+3*s+e);
             return [[d,.426,v-s*.213],[d+.031*sin(i),high-.041,v-s*.102],
                [d-.043*cos(i),high,v+s*.136],[d,.245+.178*rand(i,j+e),v+s*.331]]
          };
          let A=blade(0);
          for(let i=1;i<=8;i++){
             const B=blade(i),p=mix(A[2],B[2],.5);
             for(let n=0;n<3;n++)m.face(A[n],B[n],B[n+1],A[n+1],
                [0x476e4a,grass,0x315b41,0x709759][(i+2*n+k)%4],plain);
             for(let l=0;l<7;l++){
                const a=l*2.4+i,t=.13+.133*rand(l+13*i+k,j+e),u=.075*cos(a),r=.075*sin(a);
                const h=p[1]-.044+.138*rand(l,i+s),b=p[0]+t*cos(a),z=p[2]+t*sin(a);
                const tip=[b,h,z],left=[b-r,h-.074,z+u],right=[b+r,h-.086,z-u];
                fine.face([p[0],p[1]-.112,p[2]],left,tip,right,l%2?0x638d55:0x8dba68,plain);
                if(l<3&&(i+j)%3!==0){
                   const y=h+.031;
                   fine.face(left,[b-r*.67,y,z+u*.67],[b,y+.037,z],[b+r*.41,y,z-u*.41],bloom,plain);
                   fine.face(right,[b-u*.67,y,z-r*.67],[b,y+.037,z],[b+u*.41,y,z+r*.41],i%2?ivory:bloom,plain)
                }
             }
             A=B
          }
       }
    }
 }

 const spans=[];
 for(let s of both){
    bridgeEdge(s);
    for(let e of both){
       const segment=[[0,0,s*entryZ],[e*walkX,0,s*entryZ]];
       for(let t=edgeZ;t<=54;t+=2)segment.push(lane(at(s*t),e));
       segment.push([11.32*e,0,s*55],[0,0,s*55]);
       paths.push(segment);
       for(let t=30;t<=50;t+=6){
          const a=at(t*s),p=a[e][4];
          if(abs(t-laneZ(s))<4)continue;
          const x=p[0]+e*.081;
          lamp(x,p[1],p[2],.708+rand(43+t,e)*.29)
       }
    }
    const v0=laneZ(s),row=at(v0*s),left=lane(row,-1),right=lane(row,1);
    const n=20,beam=1.179,camber=1.183+.361*rand(68,s);
    const delta=[2.47,.741,1.956,-1.232,-2.143,2.286,-1.184,.706][k]*s;
    const line=[],pts=[],X0=left[0]+.989,X1=right[0]-.989;
    const curve=t=>{
       const shape=sin(PI*t);
       const x=L(X0,X1,t),y=L(left[1],right[1],t)+.109+camber*(k===1||k===7?min(1,shape*1.448):shape);
       const z=s*v0+delta*shape*(k%3?1:cos(PI*t));
       return [x,y,z]
    };
    for(let j=0;j<=n;j++){
       const p=curve(j/n),a=curve(j/n-.001),b=curve(j/n+.001),d=hypot(b[0]-a[0],b[2]-a[2]);
       const edge=r=>[p[0]-r*(b[2]-a[2])/d,p[1],p[2]+r*(b[0]-a[0])/d];
       pts.push(p);
       const width=beam+(k%2===0?.284:.069)*sin(PI*j/n)**2;
       line.push([edge(width),edge(-width)])
    }
    spans.push({s,pts,v0});paths.push([left,...pts,right]);
    for(let j=0;j<n;j++){
       const [a,d]=line[j],[b,c]=line[j+1];
       arches(a,b,c,d);
       const c1=k===3||k===2?0x986d47:urban?0xd0c7af:0xb79565;
       dual(a,b,c,d,c1,urban?limestone:timber);
       m.face(vertical(a,-.187),vertical(b,-.187),vertical(c,-.187),vertical(d,-.187),slate,metal);
       for(let h=0;h<2;h++){
          const u=line[j][h],v=line[j+1][h];
          m.face(u,v,vertical(v,-.213),vertical(u,-.213),accent,metal);
          if(j>=1&&j<n-1)guard(u,v,j,1.014);
          if(j===3||j===n-3||j===10&&k%2){
             const p=mix(u,pts[j],.274),floor=base(p[0],p[2])-.158,h=max(.107,p[1]-floor-.157);
             P(m,p[0],floor+h*.5,p[2],.284,h,.327,ash,rock);
             solid(p[0],p[2],.285,.325,floor,floor+h,'pier')
          }
       }
       if(j%2===0)for(let h=0;h<2;h++){
          const A=vertical(line[j][h],.925),B=vertical(line[j+2][h],.925);
          far.face(A,B,vertical(B,-.183),vertical(A,-.183),accent)
       }
       for(let i=0;i<4;i++){
          const a0=vertical(mix(a,b,i/4),.008),b0=vertical(mix(d,c,i/4),.008);
          const p=vertical(mix(a,b,i/4+.014),.008),q=vertical(mix(d,c,i/4+.014),.008);
          fine.face(a0,b0,q,p,0x685641,timber)
       }
    }
    // A shallow bow makes an uninterrupted structural ring below the deck.
    for(let h=0;h<2;h++)for(let j=0;j<n;j++){
       const u=line[j][h],v=line[j+1][h];
       const low=(p,j)=>vertical(p,-.292-.433*(1-sin(j*PI/n)));
       m.face(vertical(u,-.168),vertical(v,-.168),low(v,j+1),low(u,j),urban?accent:ash,rock);
       far.face(vertical(u,-.114),vertical(v,-.114),low(v,j+1),low(u,j),slate)
    }
 }
 for(const side of both){
   // Carry the path across the end terrace, past the covered seating.
   const z=side*55.11;
   P(m,0,.011,z,27.49,.039,2.899,0xc1ac8c,limestone);
   P(m,0,.007,side*57.397,14.53,.032,2.97,0xab8966,timber);
   for(let t of [-1,1]){
      P(fine,0,.035,z+t*1.309,27.34,.012,.071,brass,metal);
      for(let j=0;j<12;j++)P(fine,t*(j+.5)*1.088,.035,z,.018,.011,2.611,0x7e715e,timber)
   }
 }
 // Open shelter over the long view. Only end columns land on the garden
 // path so one can walk across the court even during a photo session.
 function pavilion(s,id){
    const depth=s>0?4.872:4.381,width=s>0?6.616:5.68;
    // A 0.74 m return between the canopy posts and the through walk.
    const z0=56.448*s;
    const skin=canopies;
    const curve=(t,a)=>{
       const x=L(-width,width,t),y=3.45+[1.892*sin(PI*t)+.416*a,.292*cos(4*PI*t)-.34*a,
          2.287*(1-abs(t*2-1)),.743*(a>0?1-t:t)+.374,
          .963*(.56+.5*sin(3*PI*t))+.362*a,.91*sin(PI*t)-.478*cos(2*PI*t),
          2.187*(a>0?t:1-t)+.551*sin(t*PI),1.49*(1-abs(cos(PI*t)))+.417*a][id];
       const flared=k===4||k===5||k===0?.518*sin(t*PI):0;
       return [x,y,z0+a*(depth*.5+flared)]
    };
    for(let i=0;i<12;i++){
       const t=i/12,w=(i+1)/12,A=curve(t,-1),B=curve(w,-1),C=curve(w,1),D=curve(t,1);
       const col=id%2?accent:ivory;
       dual(A,B,C,D,col,i%4===1?metal:limestone);
       skin(A,B,C,D);
       fine.face(vertical(A,-.14),vertical(B,-.14),vertical(C,-.14),vertical(D,-.14),cedar,oak);
       for(const [a,b]of [[A,B],[D,C]]){
          m.face(a,b,vertical(b,-.142),vertical(a,-.142),accent,metal);
          m.face(vertical(a,-.112),vertical(b,-.112),vertical(b,-.149),vertical(a,-.149),fire,lit)
       }
       fine.pole(vertical(A,-.173),vertical(D,-.173),.064,brass,metal,6);
       if(i===1||i===10)for(const p of [A,D]){
          P(m,p[0],p[1]*.5,p[2],.204,p[1],.204,slate,metal);
          solid(p[0],p[2],.207,.207,0,p[1])
       }
    }
    for(let j of [-1,0,1]){
       const x=j*2.811,z=z0+.841*s;
       P(m,x,.293,z,2.497,.57,.727,0x997558,timber);
       P(m,x,.812,z+s*.36,2.488,.592,.121,accent,plain);
       solid(x,z,2.49,.836,0,1.095,'bench');
       for(let p=0;p<5;p++)P(fine,x,.589,z+(p-2)*.143,2.5,.038,.12,0xc6a17d,timber);
       for(let p of [-1,1])P(fine,x+p*.577,.867,z+.23*s,.994,.471,.183,ivory,R8.wool)
    }
 }
 pavilion(-1,(k+3)%8);
 // A sheltered produce kiosk directly beside the east promenade.
 const kioskX=23.256,kioskZ=28.667;
 const goods=[['water','tea','cake'],['coffee','bun','milk'],['tea','berry','socks'],['water','towel','jam'],
    ['flowers','juice','postcard'],['tea','soap','shell'],['juice','sunscreen','water'],['coffee','loaf','postcard']][k];
 P(m,kioskX,.541,kioskZ,3.244,1.082,1.066,accent,timber);
 P(m,kioskX,1.116,kioskZ,3.441,.076,1.188,ivory,limestone);
 solid(kioskX,kioskZ,3.442,1.19,0,1.154,'counter');
 for(let i=-5;i<=5;i++)P(fine,kioskX+.246*i,.551,kioskZ+.544,.056,.921,.042,brass,metal);
 for(let j of both){
    const x=kioskX+j*1.838;
    P(m,x,1.533,kioskZ-.41,.138,3.066,.131,brass,metal);
    solid(x,kioskZ-.41,.14,.139,0,3.061,'post')
 }
 P(m,kioskX,3.125,kioskZ,4.331,.187,4.299,accent,metal);
 solid(kioskX,kioskZ,4.333,4.297,3.03,3.218,'roof');
 P(m,kioskX,3.037,kioskZ+2.163,4.24,.074,.081,fire,lit);
 // Set the cabinets against the rear fascia. Leave both ends of the
 // working aisle accessible, including the uniformed attendant's mark.
 PlazaRooms1042.add(ctx,'provisions',kioskX,0,kioskZ,0,{mode:'kiosk',title:'园路小站',stock:goods});
 PlazaRooms1042.add(ctx,'boats',-2.811,0,-56.134,0,{mode:'boats',title:'遥控船样艇',trigger:[0,0,.923],
   views:[['样艇',[.509,1.393,.971],[0,1.182,0],62],['船体',[.149,1.096,.829],[0,1.044,0],48]]});
 PlazaRooms1042.add(ctx,'birds',3.24,0,56.093,PI,{mode:'birds',title:'水鸟观察台',trigger:[0,0,1.003],
   views:[['观测器材',[.174,1.647,1.176],[-.284,1.274,0],57],['湖景',[0,1.609,.766],[1,1.411,13],51]]});
 P(m,kioskX,2.579,kioskZ-1.814,3.014,.787,.103,slate,metal);
 solid(kioskX,kioskZ-1.814,3.018,.106,2.181,2.974,'sign');
 R8.plaque(group,kioskX,2.582,kioskZ-1.756,title,'WATER   /   GARDEN',2.57,0);
 // Under-shelf lighting and the canopy share the dusk colour of the rail.
 P(m,kioskX,.197,kioskZ+.548,3.047,.043,.027,fire,lit);
 P(fine,kioskX,3.019,kioskZ+.74,3.26,.043,.219,0xffdfad,lit);
 for(let i=-4;i<=4;i++)P(fine,kioskX+i*.4,3.021,kioskZ,.068,.083,4.106,cedar,oak);
 const stock=goods.map((key,i)=>({key,x:(i-1)*.988,y:1.154,z:-.074,scale:.981,shelf:2}));
 const select=ctx.counter('园路小站',kioskX,0,kioskZ,0,stock);
 spot('shop',kioskX,0,kioskZ+2.009,0,'园路小站 · 选购',select);
 paths.push([[walkX,0,30],[kioskX,0,kioskZ+2.009]]);

 // A real UV-mapped rock scan is reused at a different attitude, size
 // and embed depth along the channel. The collision is set once per lot.
 const pieces=new Map();
 const vector=new V(),rot=new T.Euler(),turn=new T.Quaternion(),matrix=new T.Matrix4();
 const instances=(g,mat,tier,tag,pose,tone)=>{
   if(!emit)return;
   const id=g.id+'/'+tier.name;
   let t=pieces.get(id);
   if(!t){t={g,mat,tier,tag,entries:[]};pieces.set(id,t)}
   t.entries.push([pose.clone(),tone])
 };
 function boulder(x,z,w,h,d,key,main=false,y0=null){
    const y=(y0??base(x,z))-.076,seed=rand(key,12),az=seed*tau;
    const l=StreamGarden10.stones[Math.floor(2.999*rand(121,key))];
    if(emit){
       const r=vector.set(w*2/l.size.x,1.615*h/l.size.y,d*2/l.size.z);
       const q=turn.setFromEuler(rot.set(.279*sin(key*1.173),az,.293*cos(key*5.12),'YXZ'));
       const p=l.c.clone().multiply(r).applyQuaternion(q).multiplyScalar(-1);
       p.x+=x;p.y+=y+.162*h;p.z+=z;
       matrix.compose(p,q,r);
       const tone=color(seed>.72?0x9d866d:seed<.13?0x9caaa1:0x858780,.854+.326*rand(key+41,13));
       instances(l.g,StreamGarden10.igneous,main?m.parent:fine.parent,'石栏 · 花岗片岩',matrix,tone)
    }
    if(main){
       const kind=h<.44?'slab':'rock';
       solid(x,z,1.455*w,1.422*d,y-.62*h,y+.813*h,kind,az)
    }
 }
 const fronds=(x,z,size,i,middle=false)=>{
    if(!emit)return;
    const y=base(x,z);
    if(y<lake-.021)return;
    const j=Math.floor(rand(i,223)*4),g=flowers.geo['fern'+j];
    const t=size*(1.413+.382*rand(i,45));
    matrix.makeRotationY(rand(i,91)*tau).scale(vector.set(t,t*(.821+.38*rand(i,507)),t)).setPosition(x,y-.083*t,z);
    const tone=color(i%3===0?0xc9db9f:0xd8e6ac,.713+.343*rand(i,14));
    instances(g,StreamGarden10.ferns,middle?m.parent:fine.parent,'水岸 · 盾蕨',matrix,tone)
 };
 const flushing=()=>{
    for(let {g,mat,tier,tag,entries} of pieces.values()){
       if(!entries.length)continue;
       const inst=new T.InstancedMesh(g,mat,entries.length);
       for(let i=0;i<entries.length;i++){
          inst.setMatrixAt(i,entries[i][0]);inst.setColorAt(i,entries[i][1])
       }
       inst.name=tag;inst.computeBoundingSphere();inst.castShadow=false;inst.receiveShadow=true;tier.add(inst)
    }
    pieces.clear()
 };
 function shore(e,z,i){
    const u=clamp((z+60)*.5,0,59.99999),j=Math.floor(u);
    return L(rows[j][e][i][0],rows[j+1][e][i][0],u-j)
 }
 // Follow the transect between the upper spring and the littoral pebbles.
 // The different streams coalesce on the middle ledge, then fork again.
 if(high)for(const sign of both){
    const e=-sign,focus=fallZ*sign;
    const w0=k===2?2.816:k===3?2.579:2.176;
    const island=rand(71,k);
    const xAt=(z,t)=>{
       const a=shore(e,z,3),b=shore(e,z,1);
       return L(a,b,t)+sign*.683*Math.pow(t,3)
    };
    const strand=(u,t)=>{
       const w=w0*(.809+.528*t+.133*sin(9.41*t));
       const z=focus+u*w+(.052+.16*t)*sin(4.1*t+1.892*u+island)-sign*(1.76*t*t+.134*sin(t*5.3));
       const x=xAt(z,t);
       const y=base(x,z),rockY=y+.163;
       const f0=base(shore(e,z,3),z);
       // A sheet skims the upper lip and detaches from the vertical
       // runs, then thins to a shallow, fast riffle on the last shelf.
       const h=rockY+.157*sin(27*t+u*.837)**2+.039*sin(u*19.51+t*5.831);
       return [x,L(min(f0+.254,max(h,lake+.076)),lake+.038,S(.898,1.,t)),z]
    };
    const fallPts=[],fallColor=[],fallIndices=[];
    const flows=k===2?[[-1,-.851],[-.799,-.302],[-.27,.134],[.235,.724],[.831,.93]]:
       k===3?[[-.924,-.571],[-.46,.37],[.413,.979]]:[[-.897,-.314],[-.249,.219],[.246,.814]];
    for(const [l,r] of flows){
       const n=Math.ceil((r-l)*12),threads=27;
       for(let j=0;j<=threads;j++)for(let i=0;i<=n;i++){
          const t=j/threads,g=i/n;
          const u=L(l,r,g)+.027*sin(t*19+g*3.7)+.043*sin(l*133+t*10.55);
          const p=strand(u,t),index=fallPts.length/3;
          fallPts.push(...p);
          const froth=clamp(.48*Math.pow(sin(t*PI*3.7),4)+.21+.271*S(.71,.956,t),0,1);
          fallColor.push(u+1,Math.sqrt(t+.015),froth);
          if(j&&i)fallIndices.push(index-n-2,index-n-1,index,index-n-2,index,index-1)
       }
    }
    if(emit)finishTerrain(fallPts,fallColor,fallIndices,StreamGarden10.fall,'簇泉 · 叠瀑');
    if(emit){
       // Spray starts at the point where a strand enters the pool. A
       // ballistic arc, gravity and fade are evaluated entirely on the GPU.
       const points=[],seeds=[];
       for(let i=0;i<237;i++){
          const u=rand(i,147)*1.84-.92,drop=strand(u,.967+.03*rand(i,779));
          points.push(drop[0],lake+.061,drop[2]);
          seeds.push(rand(i,552),rand(i,334),rand(i,812),sign)
       }
       const surf=new T.BufferGeometry();
       surf.setAttribute('position',new T.Float32BufferAttribute(points,3));
       surf.setAttribute('eject10',new T.Float32BufferAttribute(seeds,4));
       surf.computeBoundingSphere();surf.boundingSphere.radius+=2.49;
       const drops=new T.Points(surf,StreamGarden10.spray);
       drops.name='跌水 · 溅沫';drops.renderOrder=5;fine.parent.add(drops);
       const p=(u,v)=>{
          const a=strand(u,1.);
          const size=.773+.827*(1-u*u);
          return [a[0]+sign*(v*size-.104),lake+.021,a[2]-.325*v*sign]
       };
       const x=[],tone=[],ix=[];
       for(let i=0;i<=33;i++)for(let j=0;j<=7;j++){
          const u=i/16.5-1,v=j/7,n=x.length/3;
          x.push(...p(u,v));
          tone.push(.233+.431*v,.943*(1-v)*Math.pow(max(0,1-u*u),.44),0);
          if(i&&j)ix.push(n-9,n-8,n,n-9,n,n-1)
       }
       finishTerrain(x,tone,ix,StreamGarden10.foam,'泉尾 · 白水')
    }
    // Crag groups overlap each other beneath the water, opening only
    // the slots followed by the ribbons. No path or boat gate is blocked.
    for(const bank of both){
       for(let j=0;j<10;j++){
          const t=j/10;
          const z=focus+bank*(w0*(.906+.448*t)+.337+.326*rand(j,39))-sign*1.76*t*t;
          const x=xAt(z,t),scale=min(1.126,abs(x-shore(e,z,4))*.57);
          if(scale<.35)continue;
          boulder(x,z,scale,.39+rand(12,j+bank)*.635,.752+.273*rand(j,11),311+j+31*bank,true);
          if(j%3!==1)fronds(x,z+bank*.42,2.332,j+118,true)
       }
       for(let j=0;j<13;j++){
          const z=focus+bank*(w0+1.284+rand(18,j)*2.641);
          const x=xAt(z,.14+rand(22,j)*.771);
          if(abs(x-shore(e,z,4))>.933)boulder(x,z,.539,.415+.481*rand(j,5),.82,58+j+31*bank)
       }
    }
    for(let j=0;j<7;j++){
       const z=focus+1.678*(rand(51,j)*2-1),x=xAt(z,.306+.064*j);
       boulder(x,z,.473,.29,.356,331+j,false,base(x,z)-.103);
       const p=strand(.297*sin(21.1*j),.947);
       fine.bulb(p[0],lake+.035,p[2],.324,.033,.52,0x9dcebb,glass)
    }
    if(emit){
       for(let i=-4;i<4;i++){
          const a=strand(i/4,.037),b=strand(i/4,.872),c=strand((i+1)/4,.872),d=strand((i+1)/4,.037);
          far.face(a,b,c,d,0x84aeab)
       }
    }
 }
 // Reeds interrupt the wet toe, backed by low mounds and irregular
 // boulders. Keep circulation clear around sculpture seating and stairs.
 for(const s of both)for(const e of both)for(let j=0;j<33;j++){
    const t=26.72+.701*j+.58*rand(j+3,s),z=s*t;
    const outer=shore(e,z,5),available=extent-abs(outer);
    const cast=s>0&&e>0&&t<33.487;
    if(!cast&&available>2.4){
       const x=outer+e*(.811+(available-1.72)*rand(j+11,417));
       if(j%4===1)fronds(x,z,1.212+.784*rand(14,j),j+11,true);
       if(j%4===2&&abs(t-laneZ(s))>3.77){
          const size=min(.681,abs(x-outer)*.516);
          boulder(x,z,size,1.1*size,.68,j+50,false)
       }
       fronds(x,z,.643+.60*rand(j+14,e),98+j)
    }
    if(abs(t-laneZ(s))<3.447||cast||high&&e===-s&&abs(t-fallZ)<4.332)continue;
    const bank=shore(e,z,1),limit=shore(e,z,4),dist=abs(limit-bank);
    if(dist<1.463)continue;
    const x=bank+e*(.222+.552*rand(j,364));
    const scale=.334+.379*rand(51,j+3);
    if(j%5===0)boulder(x,z,scale,.286+.217*rand(j,114),scale*1.212,62+j,true);
    if(j%2===0)fronds(x+.338*e,z+.183,1.169+rand(j,42)*.643,j+37,j%6===0);
    if(j%2===1)boulder(x,z,.31,.261,.252,627+j);
    for(let n=0;n<2;n++){
       const xx=L(bank,limit,.254+.413*rand(j+34*n,62));
       fronds(xx,z+.226*sin(4.63*j+n*17),.719+.524*rand(j+17,n),351+j+n)
    }
 }
 // Places beyond the path, never on the sightline to the road.
 function spray(x,z,w,col,key,bloom=false){
    const y=base(x,z);
    for(let i=0;i<5;i++){
       const t=i*2.399+key*.761,r=.482+.519*rand(i,key);
       const dx=cos(t)*w*r,dz=sin(t)*w*r,h=w*(.397+rand(i,821)*.496);
       const u=[x+dx*.367+.14*dz,y+h*.741,z+dz*.367-.14*dx],v=[x+dx*.407-.176*dz,y+h*.794,z+dz*.407+.176*dx];
       const p=[x+.075*dx,y-.041,z+.075*dz],q=[x+dx,y+h*.668,z+dz];
       fine.face(p,u,q,v,i%3===1?0x86a871:grass,plain);
       if(bloom&&i%2===0){
          const d=[x+dx*.537,y+h+.109,z+dz*.537];
          fine.face(q,u,d,v,col,plain);
          for(let e of both)fine.face(d,[d[0]+.082*e,d[1]+.155,d[2]],
             [d[0]+.043,d[1]+.163,d[2]+.123*e],[d[0]-.046,d[1]+.086,d[2]+.068],col,plain)
       }
    }
 }
 for(let s of both)for(let e of both){
    // Native trees use the common town tree batch, with one registered
    // trunk per tree. No local foliage geometry is repeated at a distance.
    for(let j=0;j<7;j++){
       const t=30+4*j,v=s*(t+.63*rand(j,41*e));
       if(s===1&&e===1&&t<34)continue;
       const p=at(t*s)[e],x=L(p[5][0],extent*e,.468+.176*rand(j+32,e*13));
       const size=4.815+4.67*rand(j+25*k,e*10+s)+(high?.85:0);
       if(abs(x)>extent-1.404||abs(x-p[5][0])<1.09)continue;
       for(const u of [x,L(x,p[5][0],.163),L(x,p[5][0],.281)]){
          const h=base(u,v),w=ctx.at(u,0,v);
          if(typeof groundY==='function'&&groundY(w.x,w.z)>w.y+h+.01)continue;
          // Match the shared streetTree spacing test, including trees
          // on the newly aligned side roads. Try an inset root before giving up a tree.
          if(ctx.town.trees.some(([x,z])=>(w.x-x)**2+(w.z-z)**2<11.19))continue;
          if(abs(u-p[5][0])<.92)continue;
          trees.push([u,h,v,size,(j+k+(s>0?1:2))%4,rand(157,j+e)*tau]);break
       }
    }
    for(let j=0;j<18;j++){
       const t=26.71+1.514*j,v=t*s,p=at(Math.round(t/2)*2*s)[e];
       if(abs(t-laneZ(s))<3.3||s>0&&e>0&&t<33.48||high&&e===-s&&abs(t-fallZ)<4.538)continue;
       const u=L(p[5][0],p[6][0],.261+.549*rand(j,64+s));
       const hue=[0xe69f9d,0xeee8df,0xaec3dd,0xd9ba83,0xd383a0,0xf1c959,0xeae2b9,0x996e9c][k];
       spray(u,v,.636+.426*rand(j,e+18),hue,j,k===4||j%4===1);
       if(j%2===0){
          const a=p[1][0]+e*.286;
          spray(a,v,.537,hue,18+j,j%3===0);
          if(!urban)boulder(a,v,.34,.27,.312,j)
       }
    }
    if(k===4||k===7||k===1){
       // Terraced planting rows on the outside bank follow each break
       // in grade instead of drawing straight through the mounded land.
       for(let t=s>0&&e>0?34:28;t<=46;t+=2){
          const p=at(t*s)[e],q=at((t+2)*s)[e];
          const A=mix(p[5],p[6],.18),B=mix(p[5],p[6],.74),C=mix(q[5],q[6],.74),D=mix(q[5],q[6],.18);
          const p0=mix(A,C,.47);fronds(p0[0],p0[2],1.014,t+13);
          for(let i=0;i<3;i++){
             const u=.157+i*.33,v=.143+rand(t,i+51)*.633;
             const p=mix(mix(A,B,u),mix(D,C,u),v);
             fronds(p[0],p[2],1.07+rand(t,67)*.947,t*8+i);
             if(k===4)spray(p[0],p[2],.447,0xf1b4a9,51+t*i,true)
          }
       }
    }
    for(let t=26;t<=48;t+=2){
       if(abs(t-laneZ(s))<=4||high&&e===-s&&abs(t-fallZ)<4.61)continue;
       const a=at(t*s)[e][1];
       for(let j=0;j<8;j++){
          const x=a[0]+e*rand(j,66)*.321,z=a[2]+(rand(j,t)-.5)*.878,h=.38+.566*rand(t,j);
          const p=[x,base(x,z)-.034,z],v=[x+.071*e,lake+h,z+.104];
          m.face(p,[x+.054,lake+.35*h,z+.059],v,[x-.032,lake+.389*h,z+.084],j%3?0x79a381:0xb6b977,plain);
          if(j%4===0)fine.pole([v[0],v[1]-.118,v[2]],v,.021,0x906047,timber,5)
       }
    }
 }
 flushing();
 // South court: open elliptical halo, urban folded arcade, hillside
 // timber shelter or a fan of broad tensile sails according to the town.
 function lookout(){
    const teeth=[20,10,12,9,14,18,10,10][k];
    const halo=k===0||k===4||k===5,steel=urban||k===6;
    const tip=(j,t)=>{
       const u=j/teeth,a=u*tau;
       if(halo){
          const r=t?2.457:6.81;
          return [r*sin(a),3.471+.86*t+.343*sin((k===4?5:2)*a),55.492+(t?1.289:3.186)*cos(a)]
       }
       const x=(u-.5)*(k===3?10:14);
       const y=k===1?.77*(1-abs(2*u-1)):k===2?1.931*sin(u*PI):k===3?.445*sin(u*tau):k===6?2.36*(t?u:1-u):.82*abs(sin(u*PI*3));
       return [x,3.468+y+.368*t,t?58.86:52.741+.44*sin(PI*u)]
    };
    for(let j=0;j<teeth;j++){
       const a=tip(j,0),b=tip(j+1,0),c=tip(j+1,1),d=tip(j,1);
       const col=j%3===0?accent:k===3?cedar:ivory;
       dual(a,b,c,d,col,steel?metal:limestone);canopies(a,b,c,d);
       m.face(a,b,vertical(b,-.146),vertical(a,-.146),accent,metal);
       m.face(c,d,vertical(d,-.147),vertical(c,-.147),fire,lit);
       fine.pole(vertical(a,-.067),vertical(d,-.067),.072,brass,metal,5);
       if(j===1||j===teeth-2){
          for(let p of halo?[tip(j===1?Math.round(teeth*.123):Math.round(teeth*.872),0),tip(j===1?Math.round(teeth*.38):Math.round(teeth*.62),0)]:[a,d]){
             P(m,p[0],p[1]*.5,p[2],.193,p[1],.193,slate,metal);
             solid(p[0],p[2],.194,.194,0,p[1])
          }
       }
    }
    for(let e of both){
       const x=e*3.24,z=57.138;
       P(m,x,.282,z,3.049,.539,.772,cedar,timber);
       P(m,x,.741,z+.393,3.036,.518,.126,accent,metal);
       solid(x,z,3.049,.93,0,1.01,'bench')
    }
 }
 lookout();
 for(const s of both)for(let e of both){
    const x=18.824*e,z=s*56.418;
    P(m,x,.284,z,5.34,.571,2.411,urban?ash:slate,rock);
    P(m,x,.586,z,5.147,.065,2.31,0x513e32,plain);solid(x,z,5.34,2.411,0,.662,'planter');
    for(let i=-3;i<=3;i++){
       const p=x+i*.697;
       for(let j=0;j<9;j++){
          const a=j*2.399,h=.91+.681*rand(j,i);
          fine.face([p,.588,z],[p+.26*cos(a),h-.078,z+.248*sin(a)], [p+.519*cos(a+.291),h,z+.522*sin(a+.291)],
             [p+.327*cos(a+.46),h-.047,z+.315*sin(a+.46)],j%2?grass:0x82a166,plain)
       }
    }
    lamp(x+e*3.418,0,z,1.938,.132)
 }


 // Independent leisure activities use only local transient state. A
 // resident may photograph the egret or pilot a model in the upper reach.
 const makeActor=(key,build)=>{
    if(!Ravine10[key]){
       const g=new T.Group(),q=R8.model(g,false);build(q,g);q.end();Ravine10[key]=g
    }
    const copy=Ravine10[key].clone(true);group.add(copy);return copy
 };
 const bird=makeActor('egret',(q,g)=>{
    q.bulb(0,0,0,.123,.12,.319,ivory,plain);
    q.pipe([[0,.033,.16],[0,.116,.281],[0,.088,.371]],.048,ivory,plain,5,6);
    q.bulb(0,.119,.377,.063,.069,.108,ivory,plain);
    q.pole([0,.117,.467],[0,.104,.68],.017,brass,metal,5);
    for(let e of both){
       q.pole([e*.041,-.059,-.143],[e*.064,-.087,-.665],.014,slate,metal,4);
       const wing=new T.Group(),w=R8.model(wing,false);g.add(wing);
       w.face([0,0,.198],[e*.494,.073,.171],[e*.743,.094,-.121],[0,0,-.23],ivory,plain);
       for(let j=0;j<7;j++)w.face([e*.389,.051,.128-j*.048],[e*(.817+.166*sin(j*.45)),.068,.087-j*.084],
          [e*(.81+.156*sin(j*.45)),.048,.018-j*.081],[e*.383,.051,.077-j*.051],j>4?0xcbd8de:ivory,plain);
       w.end()
    }
 });
 function glide(t){
    const a=t*.442+k;
    bird.position.set(3.089*sin(a),1.449+.329*cos(a*3),28.52+1.426*cos(a));
    bird.rotation.y=Math.atan2(3.089*cos(a),-1.426*sin(a));
    bird.children[0].rotation.z=.184+.451*sin(t*3.62);
    bird.children[1].rotation.z=-bird.children[0].rotation.z
 }
 const boat=makeActor('launch',q=>{
    for(let e of both){
       q.face([0,0,-.584],[.196*e,.073,-.393],[.217*e,.081,.248],[0,0,.631],0x9e4831,metal);
       q.face([0,.13,-.592],[.197*e,.163,-.426],[.22*e,.167,.255],[0,.151,.631],ivory,plain)
    }
    q.panel(0,.138,0,.369,.161,.711,0xc0804c,timber);
    q.panel(0,.271,-.114,.289,.14,.328,0x3a6473,metal);
    q.panel(0,.362,-.114,.323,.046,.368,ivory,plain);
    q.disc(0,.448,-.104,.026,.141,0xffdaa7,lit,6)
 });
 const gateV=laneZ(-1),startV=47.946,endV=gateV+3.78;
 const channel=(a,b)=>{
    const v=L(startV,endV,a),west=shore(-1,-v,1),east=shore(1,-v,1);
    const x=(west+east)*.5+b*max(.881,(east-west)*.5-.82);
    return [x,lake+.089,-v]
 };
 let driving=false;
 const gates=[.368,.672,.951].map((t,i)=>{
    const f=i===1?.481:-.377,p=channel(t,f);
    for(let e of both){
       fine.disc(p[0]+e*.877,p[1]+.059,p[2],.13,.301,i===1?accent:0xdd8443,metal,8);
       fine.disc(p[0]+e*.877,p[1]+.235,p[2],.081,.11,fire,lit,8)
    }
    return {t,f,p}
 });
 ctx.tick(t=>{
    glide(t);
    if(!driving)boat.position.set(...channel(.037,.106*sin(t*.39)));
    boat.rotation.z=.044*sin(2.856*t)
 });
 glide(0);boat.position.set(...channel(.037,0));
 const gaze=(from,to,f=58)=>Trips.gaze(ctx.at(...from),ctx.at(...to),f);
 const photo=name=>Trips.snapshot(ctx.name+' · '+name);
 const centre=spans.find(r=>r.s===1).pts[10];
 spot('watch',...centre,0,'白鹭追焦 · 寻找湖上的飞鸟',()=>{
    const q={title:'白鹭追焦',kind:'lakeLens100',trackingTarget104:true,zoom:0,shots:0};
    const eye=vertical(centre,1.609);
    const aim=()=>{
       const p=bird.position,dx=p.x-eye[0],dz=p.z-eye[2];
       return [Math.atan2(dx,-dz),Math.atan2(p.y-eye[1],hypot(dx,dz))]
    };
    const focus=()=>{[q.pan,q.tilt]=aim()};
    const locked=()=>{const [u,v]=aim();return hypot(q.pan-u,q.tilt-v)<.154};
    q.buttons=[['KeyQ','重新对焦',focus],['KeyC','换焦距',()=>q.zoom=1-q.zoom],
       ['Space','拍摄',()=>{if(locked())q.shots++;photo('白鹭追焦')},'main'],['KeyE','收镜',()=>Trips.leave()]];
    q.enter=focus;
    q.tick=(dt,j)=>{
       q.pan=clamp(q.pan+j.h*dt,-1.58,1.58);q.tilt=clamp(q.tilt+j.v*dt,-1.178,.636);
       Trips.status((locked()?'白鹭入镜':'寻找白鹭')+'  ·  清晰留影 '+q.shots+' 张','拖动跟拍 · Q 对焦 · C 变焦 · 空格拍摄',locked()?1:0)
    };
    q.lens=()=>gaze(eye,[eye[0]+sin(q.pan),eye[1]+Math.tan(q.tilt),eye[2]-cos(q.pan)],q.zoom?21:48);
    return Trips.begin(q)
 });
 spot('north',0,0,-55,PI,'遥控船 · 穿过三道灯标',()=>{
    const q={title:'航模穿门',kind:'lakeRest100',a:0,b:0,power:0,next:0,score:0};
    const reset=()=>{q.a=q.b=q.power=q.next=q.score=0};
    const target=()=>gates[min(2,q.next)];
    const move=()=>{if(q.a>=1)reset();q.power=.286};
    q.buttons=[['KeyQ','对准航门',()=>q.b=target().f],['Space',()=>q.a>=1?'再来一局':'前进',move,'main'],
       ['KeyF','留影',()=>photo('航模穿门')],['KeyE','靠岸',()=>Trips.leave()]];
    q.tick=(dt,j)=>{
       q.b=clamp(q.b-dt*j.h*.81,-.89,.89);
       q.power=max(0,q.power-dt*.126);q.a=min(1,q.a+dt*max(0,q.power+j.v*.22));
       while(q.next<3&&q.a>=target().t){
          if(abs(channel(target().t,q.b)[0]-target().p[0])<.819)q.score++;
          q.next++
       }
       const p=channel(q.a,q.b),t=channel(min(1,q.a+.02),q.b);
       boat.position.set(...p);boat.rotation.y=Math.atan2(t[0]-p[0],t[2]-p[2]);
       Trips.status('通过 '+q.score+' / 3　·　'+(q.a>=1?'已抵终点':'下一道灯标 '+min(3,q.next+1)),
          q.a>=1?'空格再玩 · E 离开':'A / D 转向 · Q 对准 · 按空格加速',q.a)
    };
    q.lens=()=>{
       const p=boat.position;
       gaze([p.x+.196,2.396,p.z-3.928],[p.x,lake+.081,p.z+1.262],58)
    };
    q.free=()=>{driving=false;boat.position.set(...channel(.037,0));boat.rotation.y=0};
    driving=true;return Trips.begin(q)
 });
 spot('south',0,0,55,0,'水岸观景台 · 坐看湖光',()=>{
    const q={title:title+' · 观景台',kind:'lakeRest100',lensFar:false};
    q.buttons=[['KeyC','换望远镜',()=>q.lensFar=!q.lensFar],['Space','拍照',()=>photo(title),'main'],['KeyE','起身',()=>Trips.leave()]];
    q.tick=(dt,j)=>{
       q.pan+=dt*j.h;q.tilt=clamp(q.tilt+dt*j.v,-1.16,.97);
       Trips.status(title,'轻拖环顾 · C 望远 · 空格留影')
    };
    q.lens=()=>gaze([0,1.469,55],[sin(q.pan),1.456+Math.tan(q.tilt),55-cos(q.pan)],q.lensFar?29:66);
    return Trips.begin(q)
 });
 return {paths,sites,trees,title,lamps,entryZ,bridge,waterY:lake+.013}
}
