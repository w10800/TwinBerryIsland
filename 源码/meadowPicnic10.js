// A single free-standing installation, centred on the surveyed meadow pad.
// +Z faces the visitor. All measurements below are local metres.
function MeadowPicnic10(ctx){
 'use strict';
 const {lot,at,box,m,fine:f,far,group}=ctx;
 const {PI,abs,sin,cos,max,min,sqrt,hypot,floor,ceil,exp,atan2}=Math;
 const {lerp:L,hash,plain,oak,ipe,wool,brushed:metal,travertine:stone,luminous:lit}=R8;
 const tau=PI*2,sides=[-1,1],idx=lot.index;
 const [title,desc,surface]=[
   ['丹霞双味野餐','在花田水湾的绛红布篷下轮流转动餐盘，给两位野餐客配齐点心。','grass'],
   ['珊瑚月影剧场','在珊瑚航海城的露天小剧场操纵纸船，调潮、点灯，演完三幕归航。','wood'],
   ['朱鹭湾飞环坪','迎着白鹭翼棚投出三枚彩环，两人轮流比一比谁最准。','grass'],
   ['帆影寻星台','转动黄铜寻星环，按顺序连起七颗航标星，让星帆在林间升起。','stone'],
   ['海角滚珠花园','两人分管横向与纵向倾斜，也可独自操控，让木珠绕过礁石抵达港湾。','wood']
 ][idx];
 const cream=0xffedcd,ivory=0xf7f3e5,ink=0x193442,navy=0x12304d,berry=0xb53943,coral=0xe16d51,
   apricot=0xf3ad5e,lemon=0xffdb88,brass=0xbe8b48,pine=0x407964,jade=0x62b5a0,blue=0x377c9e,
   sea=0x146571,cyan=0xa1eee7,wood=0xb17a4c,bark=0x684636,plum=0x653c56;
 const actions=[],views=[],clampN=(a,l,r)=>max(l,min(a,r));
 const view=(id,eye,target,fov)=>views.push({id:lot.code+id,eye,target,fov});
 const aim=(eye,target,fov)=>Trips.gaze(at(...eye),at(...target),fov);
 const exit=()=>Trips.leave(true);
 const integer=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
 const bounded=(n,r)=>Number.isFinite(n)&&abs(n)<=r;
 const controls=reset=>[['KeyQ','重来',reset],['KeyE','离开',exit]];
 const field=(w,h,d,fov)=>max(fov,360/PI*Math.atan(max(h,w*innerHeight/innerWidth)/(2*d))-(innerWidth<innerHeight?11:0));
 function action(x,z,label,fn,r=1.68){
   ctx.action(x,0,z,r,label,fn);
   actions.push({x,y:0,z,r,label});
   for(let i=0;i<12;i++)arc(f,x,.022,z,.382,.408,i*tau/12,(i+.87)*tau/12,i%3?brass:cream,i%3?metal:lit,2)
 }
 // Secondary seating is physically separate from the play controls.
 function watch(x,z,seat,focus,label,other){
   action(x,z,label,()=>{
     let j=0;
     const s={kind:'rest9',title:label,buttons:[['KeyQ',()=>j?'回到座位':'换个角度',()=>j^=1],['KeyE','起身',exit]]};
     s.tick=()=>Trips.status(title,'拖动环顾 · Q 切换视角 · E 起身');
     s.lens=()=>{
       const p=at(...(j?other:seat)),q=at(...focus);
       Trips.camera(p.x,p.y,p.z,atan2(q.x-p.x,p.z-q.z)+s.pan,atan2(q.y-p.y,hypot(q.x-p.x,q.z-p.z))+s.tilt,j?48:65)
     };
     Trips.begin(s)
   },1.421)
 }
 function solid(q,x,y,z,w,h,d,c,M=plain,kind='fixture',a=0){
   q.panel(x,y+h/2,z,w,h,d,c,M,0,[0,a,0]);box(x,z,w,d,y,y+h,kind,a)
 }
 function discBody(x,z,r,lo,hi,kind='fixture',n=9){
   for(let j=0;j<n;j++){
     const t=(j+.5)*2/n-1;
     box(x,z+t*r,r*2*sqrt(1-t*t),2*r/n+.006,lo,hi,kind)
   }
 }
 function arc(q,x,y,z,r,R,a,b,col,M=plain,n=24){
   const p=(i,d)=>[x+d*sin(L(a,b,i/n)),y,z+d*cos(L(a,b,i/n))];
   for(let i=0;i<n;i++)q.face(p(i,r),p(i,R),p(i+1,R),p(i+1,r),col,M)
 }
 const ring=(q,x,y,z,r,w,c,M=plain,n=28)=>arc(q,x,y,z,r-w/2,r+w/2,0,tau,c,M,n);
 const pole=(q,a,b,r,c,M=plain,n=5)=>q.pole(a,b,r,c,M,n);
 function rib(q,a,b,r,c,M=plain){
   pole(q,a,b,r,c,M,7);
   const dx=b[0]-a[0],dz=b[2]-a[2];
   box((a[0]+b[0])/2,(a[2]+b[2])/2,hypot(dx,dz)+r*2,2*r,min(a[1],b[1])-r,max(a[1],b[1])+r,'frame',atan2(-dz,dx))
 }
 // Private batches only for moving solids. Each uses one material/mesh.
 function moving(name,x,y,z,draw,parent=group){
   const g=R8.group(name,parent,x,y,z),q=R8.model(g,false);
   draw(q);q.end();return g
 }
 function stake(x,z,h,c){
   m.disc(x,h*.5,z,.059,h,bark,ipe,7);
   m.disc(x,h,z,.134,.265,c,lit,9);
   f.disc(x,h+.159,z,.177,.068,brass,metal,9);
   f.disc(x,h-.157,z,.157,.052,ink,metal,9);
   box(x,z,.224,.224,0,h+.195,'post')
 }
 function spray(x,z,scale,tone,count=8){
   for(let i=0;i<count;i++){
     const a=2.4*i+x,dx=sin(a),dz=cos(a),h=(.47+.47*hash(i+17,67*x))*scale;
     const v=(r,t,u)=>[x+dx*r+dz*u,h*t+.02,z+dz*r-dx*u];
     const A=v(.02,0,0),B=v(.49*h,.93,0),E=v(.18*h,.65,0);
     for(let s of sides)f.face(A,v(.23*h,.56,s*h*.134),B,E,s===1?pine:0x83ac61);
     if(i%3===0){
       const p=v(.28*h,1.06,0);
       pole(f,A,p,.012,pine,plain,4);
       for(let j=0;j<5;j++){
         const u=j*tau/5,t=(w,l)=>[p[0]+sin(u)*w+cos(u)*l,p[1]+w*.41,p[2]+cos(u)*w-sin(u)*l];
         f.face(p,t(.059,-.046),t(.118,0),t(.059,.046),i%2?ivory:tone)
       }
       f.disc(p[0],p[1]+.019,p[2],.032,.023,lemon,plain,5)
     }
   }
 }
 function seat(x,z,w,c,a=0){
   const p=(u,v)=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)];
   const put=(u,h,v,W,H,D,c,M)=>{const [X,Z]=p(u,v);f.panel(X,h,Z,W,H,D,c,M,0,[0,a,0])};
   for(let s of sides){
     put(s*(w*.5-.18),.216,0,.11,.432,.56,brass,metal);
     put(s*(w*.5-.18),.635,-.233,.077,.56,.086,brass,metal)
   }
   m.panel(x,.402,z,w,.123,.632,wood,oak,0,[0,a,0]);
   put(0,.509,.037,w-.106,.12,.537,c,wool);
   for(let j=0;j<3;j++)put(0,.664+j*.118,-.263,w,.088,.078,j%2?wood:bark,ipe);
   box(x,z,w,.661,0,.959,'seat',a)
 }
 // Twin place settings. The circular tray and both actual plates stay on
 // the tabletop while the camera looks down through the open front.
 function picnic(){
   const z=-1.35,cloth=0xca5645;
   const P=(i,j)=>{const u=i/10*2-1,v=j/7*2-1;
     return [u*3.41,2.819+.507*abs(u)**1.8+.254*v*v+.241*u*v,z+v*1.486+.124*sin(PI*u)]};
   const add=ctx.skin(.05);
   for(let i=0;i<10;i++)for(let j=0;j<7;j++){
     const a=P(i,j),b=P(i,j+1),c=P(i+1,j+1),d=P(i+1,j);
     m.face(a,b,c,d,i%3===1?cream:cloth,wool);add(a,b,c,d);
     if(j===6){
       const drop=(p,h)=>[p[0],p[1]-h,p[2]];
       m.face(b,c,drop(c,.154),drop(b,.154),i%3===1?cream:cloth,wool);
       pole(f,drop(b,.164),drop(c,.164),.016,lemon,lit);
       box((b[0]+c[0])/2,(b[2]+c[2])/2,.702,.171,min(b[1],c[1])-.19,max(b[1],c[1]),'hem')
     }
     if(j===0||j===6)far.face(a,b,c,d,cloth)
   }
   for(let i=0;i<10;i++)far.face(P(i,1),P(i,6),P(i+1,6),P(i+1,1),i%3===1?cream:cloth);
   for(let i of [0,10])for(let j of [0,7]){
      const p=P(i,j);rib(m,[p[0],0,p[2]],p,.057,bark,ipe);
      f.disc(p[0],p[1]+.079,p[2],.074,.132,brass,metal,7);
      pole(far,[p[0],0,p[2]],p,.048,bark,plain,4)
   }
   for(let i=0;i<10;i++){
      const a=P(i,0),b=P(i+1,0);
      pole(f,a,b,.023,bark);
      const v=.19+.41*sin((i+.5)*PI/10);
      const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;
      f.disc(x,y-v/2,a[2],.012,v,ink,plain,4);
      f.disc(x,y-v,a[2],.097,.17,lemon,lit,8)
   }
   // The meadow's visible and walkable grass is the park apron at local y=0.
   // Anchor the linen to this surface, including its pressed contact patches.
   const bed=.009,rx=3.15,rz=1.655,desk=.542,matTop=.552,bx=-2.065,bz=-.069;
   // Keep construction arrays out of the long-lived activity callbacks.
   function spread(){
     const smooth=t=>{t=clampN(t,0,1);return t*t*(3-2*t)};
     const sq=t=>t*t;
     const linen=(()=>{
        // Small repeat with a broken twill, two yarn weights and heather flecks.
        const n=128,buf=new Uint8Array(n*n*4);
        for(let i=0;i<n;i++)for(let j=0;j<n;j++){
           const warp=i+.32*sin(j*tau/32),weft=j+.35*sin(i*tau/64);
           const over=((floor(i/4)+abs(floor(j/4)%8-4))%4)<2;
           const t=cos((over?warp:weft)*PI/2+.76),grain=hash(i,j);
           const slub=9*sin((over?weft:warp)*tau/16)+6*sin((warp+weft)*tau/32);
           const c=clampN(200+31*t+20*grain+17*(hash(over?i:j,537)-.5)+slub+(over?7:-8),0,255);
           buf.set([c,c,c,255],(i+j*n)*4)
        }
        const map=new T.DataTexture(buf,n,n,T.RGBAFormat);
        map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;
        map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.anisotropy=2;map.needsUpdate=true;
        const mat=new T.MeshPhongMaterial({map,vertexColors:true,shininess:5,specular:0x131114,side:T.DoubleSide});
        mat.name='丹霞 · 细棉斜纹';return mat
     })();
     // One indexed surface for the throw and two padded seats. All shading,
     // contact creases and edge construction are baked once at survey time.
     const pos=[],uv=[],dye=[],index=[];
     function stitch(p,u,v,k,factor=1){
        const c=new T.Color(k).multiplyScalar(factor);
        pos.push(...p);uv.push(u/.218,v/.218);dye.push(c.r,c.g,c.b);
        return pos.length/3-1
     }
     function seam(a,b,c,d){index.push(a,b,c,a,c,d)}
     const folds=[];
     for(const s of sides)for(let i=0;i<13;i++){
        const q=hash(i,s*71);
        folds.push([s,rx*((i+q)/6.5-1),hash(i,235*s)*1.78-.89,.32+hash(i,92*s)*.74,.039+q*.039,.011+hash(i,372*s)*.019])
     }
     function linenPoint(u,v){
        const dx=rx-abs(u),dz=rz-abs(v),su=Math.sign(u),sv=Math.sign(v);
        const pinch=.037*sq(max(0,1-dx/.118))*sq(max(0,1-dz/.118));
        const x=u+su*(smooth(1-dx/.38)*(.012*sin(v*4.3+su)+.008*cos(10*v+su)) -pinch);
        const w=v+sv*(smooth(1-dz/.37)*(.011*sin(u*4.8+sv)+.006*sin(u*13-sv)) -pinch);
        // Let four tips settle, support the feet, the cushions and the hamper.
        const cushion=max(abs(abs(u)-2.453)-.473,abs(v)-.507);
        const foot=hypot(abs(u)-1.503,abs(v)-.704)-.12;
        const basket=max(abs(u-bx)-.437,abs(z+w-bz)-.237);
        const flask=hypot(min(abs(u-1.924),abs(u-2.334)),z+w-bz)-.147;
        const gap=min(cushion,foot,basket,flask);
        const press=smooth((gap-.057)/.157)*smooth(hypot(dx,dz)/.275);
        let h=.005+.0034*sin(8*u+sin(v*6))*cos(7*v+u*3)+.0023*cos(14*u-9*v);
        for(const [side,t,lean,length,width,rise] of folds){
           if(sv!==side||dz>length)continue;
           const a=(u-t-lean*dz-.031*sin(dz*9+t))/width;
           if(abs(a)<3.8)h+=rise*exp(-a*a)*sq(1-dz/length)
        }
        h+=.016*smooth(1-dx/.46)*sq(max(0,cos(9*v+2*u+3*dx)));
        return [x,bed+press*max(.0002,h),z+w]
     }
     const axis=(r,n)=>{
        const a=[0,.012,.021,.049,.064,.074,.116,.128,.155,.2];
        return [...a.map(t=>t-r),...Array.from({length:n-1},(_,i)=>(r-.2)*((i+1)*2/n-1)),...a.slice().reverse().map(t=>r-t)]
     };
     const U=axis(rx,106),W=axis(rz,46),nu=U.length,nw=W.length;
     const sheet=W.map((v,j)=>U.map((u,i)=>{
        const p=linenPoint(u,v),d=min(rx-abs(u),rz-abs(v));
        const hue=d<.015?0x984035:d<.026?0xf6c992:d<.055?0xffe5ba:d<.07?0x9d483b:
            d<.08?0xe9ac78:d<.12?0xdc8062:d<.135?0xf8cb94:0xce6552;
        const under=smooth((1.79-abs(u))/.53)*smooth((1.01-abs(v))/.467);
        const anchor=min(hypot(abs(u)-1.503,abs(v)-.704)-.057,
            hypot((u-bx)*.61,z+v-bz)-.214,hypot(min(abs(u-1.924),abs(u-2.334)),z+v-bz)-.12,
            max(abs(abs(u)-2.453)-.418,abs(v)-.44));
        const contact=(1-.36*under)*(1-.49*smooth(1-anchor/.099));
        const dyeDepth=.94+.22*smooth((p[1]-.012)/.019)+.028*sin(37*v+sin(u*7))+.035*sin(3*v-2*u);
        const n=stitch(p,u,v,hue,dyeDepth*contact);
        if(i&&j)seam(n-nu-1,n-1,n,n-nu);
        return p
     }));
     // Coarse contact follows the cloth without filling the walk grid with threads.
     const touch=ctx.skin(.007);
     const contactRows=[0,5,9,13,20,28,nw-29,nw-21,nw-14,nw-10,nw-6,nw-1];
     for(let q=1;q<contactRows.length;q++){
        const j=contactRows[q-1],l=contactRows[q],step=j<9||l>nw-10?2:6;
        for(let i=0;i<nu-1;i+=step){
           const k=min(i+step,nu-1);
           touch(sheet[j][i],sheet[l][i],sheet[l][k],sheet[j][k])
        }
     }
     // The seam, tassels and bent grass all start on the same piecewise-linear
     // edge, rather than a second approximation of the edge wave.
     for(let side of sides)for(let along of [true,false]){
        const row=along?sheet[side>0?nw-1:0]:sheet.map(r=>r[side>0?nu-1:0]);
        const run=along?U:W;
        let i=1;
        for(let j=1;j<row.length;j++){
           const a=row[j-1],b=row[j],base=p=>[p[0],max(.001,p[1]-.008),p[2]];
           f.face(a,b,base(b),base(a),0x963b31,wool)
        }
        const point=(p,u,h,d)=>along?[p[0]+u,h,p[2]+d*side]:[p[0]+d*side,h,p[2]+u];
        const root=t=>{
           while(i+1<run.length&&run[i]<t)i++;
           const k=(t-run[i-1])/(run[i]-run[i-1]);
           return row[i].map((b,j)=>L(row[i-1][j],b,k))
        };
        if(along){
           let t=-rx+.054;
           for(let k=0;t<rx-.04;k++){
              const p=root(t),tilt=.052*sin(4*t+side)+.039*(hash(k,419*side)-.5);
              const span=.072+.053*hash(k,58*side);
              for(let j=0;j<4;j++){
                 const a=hash(4*k+j,719*side),len=span*(.78+.3*a);
                 const color=[0xffe8c0,0xe9bd87,0xfff1cf,0xf8dba7][(k+j)%4];
                 const tip=tilt+(j-1.5)*.009+.018*(a-.5);
                 let A,B;
                 for(let l=0;l<=4;l++){
                    const r=l/4,d=r*len-(l?0:.002);
                    const u=(j-1.5)*.003*(1-r)+smooth(r)*tip+.006*sin(PI*r*(1+a));
                    const h=L(p[1]-.002,.0018,smooth(r*1.32))+.0035*sq(sin(PI*r*(1+a)));
                    const width=(.0034-.002*r)*(1-.33*a);
                    const C=point(p,u-width,h,d),D=point(p,u+width,h,d);
                    if(l)f.face(A,B,D,C,color,wool);
                    A=C;B=D
                 }
              }
              t+=.038+.024*hash(k,side*318)
           }
           i=1
        }
        // Flattened fans beneath the hem give way to upright, sparse blades.
        let t=run[0]+.038;
        for(let k=0;t<run.at(-1)-.035;k++){
           const p=root(t),id=(along?43:99)*side;
           const r=hash(k,id),d=.008+((side>0&&along&&abs(t)<.54)?.034:.345)*r*r;
           const crown=smooth((d-.019)/.169);
           for(let j=0;j<4;j++){
              const a=hash(k*4+j,id*277),b=hash(k*4+j,id*97);
              const h=.004+crown*(.025+.076*b),lean=.028+.052*a;
              const u=(a-.5)*.063,w=.003+.003*b;
              const A=point(p,u-w,0,d),B=point(p,u+w,0,d);
              const C=point(p,1.5*u+w*.8,h*.596,d+lean*.46),D=point(p,2*u,h,d+lean);
              const g=[0x66843b,0x829f4e,0x9aab53,0x507332][j];
              f.face(A,B,C,D,g)
           }
           if(d>.194&&hash(k,id*32)>.789){
              const tip=point(p,0,.092+.043*r,d+.027);
              pole(f,point(p,0,0,d),tip,.002,0x78974b,plain,3);
              for(let j=0;j<5;j++){
                 const a=tau*j/5+k;
                 const Q=(u,v)=>[tip[0]+sin(a)*u+cos(a)*v,tip[1]+u*.4,tip[2]+cos(a)*u-sin(a)*v];
                 f.face(tip,Q(.014,-.009),Q(.023,0),Q(.014,.009),k%3?ivory:lemon)
              }
              f.disc(tip[0],tip[1]+.002,tip[2],.006,.005,0xe9a040,plain,5)
           }
           t+=.028+.054*hash(k,id*106)
        }
     }
     // Shoots trapped under each corner only rise once they clear its edge.
     for(const s of sides)for(const t of sides){
        const corner=sheet[t>0?nw-1:0][s>0?nu-1:0];
        for(let i=0;i<17;i++){
           const bend=hash(i,41*s+11*t),a=.23+1.115*bend,u=cos(a)*s,v=sin(a)*t;
           const tip=.048+.107*hash(i,62*s-17*t),h=.01+.019*hash(i,t*39);
           const shoot=(r,b,y)=>[corner[0]+r*u-b*v,y,corner[2]+r*v+b*u];
           const A=shoot(-.027,-.003,0),B=shoot(-.027,.003,0);
           const C=shoot(.031,.0028,.003),D=shoot(.031,-.0028,.003);
           const E=shoot(tip,(bend-.5)*.073,h);
           f.face(A,B,C,D,0x61723c);f.face(D,C,E,E,i%2?0x839544:0xa0ad5f)
        }
     }
     // Loft a soft square with a depressed centre, a pinched selvage and
     // radiating creases. The lower skin rests on the flattened linen.
     function pillow(s){
        const x=s*2.453,n=40,col=s<0?0xf1ad59:0x67b7a7;
        let previous;
        for(const [r,h] of [[.001,.009],[.68,.009],[.87,.024],[.952,.063],[1,.124],[1.013,.129],
             [1.013,.139],[1,.144],[.955,.19],[.87,.224],[.74,.25],[.57,.266],[.39,.274],[.19,.263],[.09,.239],[.001,.222]]){
           const first=pos.length/3;
           for(let i=0;i<=n;i++){
              const a=tau*i/n,scale=r/Math.pow(sin(a)**6+cos(a)**6,1/6);
              const u=sin(a)*.48*scale,v=cos(a)*.507*scale;
              const fold=.012*sin(11*a+.947*s+4*r)*cos(8*a)*smooth((r-.5)/.5);
              const pinch=sq(sin(2*a))*.038*smooth((r-.5)/.5);
              const y=h+fold+(h>.14?-pinch:0);
              const k=stitch([x+u,y,z+v],u,v,r>1?cream:col,.73+.28*smooth(y/.186));
              if(i&&previous!==undefined)seam(previous+i-1,previous+i,k,k-1)
           }
           previous=first
        }
        f.disc(x,.229,z,.039,.014,s<0?0xd99247:0x529885,wool,16);
        box(x,z,.976,1.032,bed,.275,'cushion')
     }
     sides.forEach(pillow);
     {
        const g=new T.BufferGeometry();
        for(const [k,data,n] of [['position',pos,3],['uv',uv,2],['color',dye,3]])g.setAttribute(k,new T.Float32BufferAttribute(data,n));
        g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere();
        const mesh=new T.Mesh(g,linen);mesh.name='丹霞 · 棉毯与软垫';
        mesh.receiveShadow=true;group.add(mesh);
        if(typeof TownLight10!=='undefined')TownLight10.glaze(mesh,1)
     }
   }
   spread();
   // Rounded rectangular plan, plus a lower bevel. A real underside and
   // open space between the folding legs replace the solid timber block.
   function slab(q,x,v,w,d,r,base,top,c,M,bevel){
      const loop=(y,b)=>Array.from({length:28},(_,i)=>{
         const j=floor(i/7),a=j*PI/2+(i%7)*PI/12;
         return [x+(j<2?1:-1)*(w/2-r)+sin(a)*(r-b),y,v+(!j||j===3?1:-1)*(d/2-r)+cos(a)*(r-b)]
      });
      const lo=loop(base,bevel),waist=loop(base+bevel,0),hi=loop(top,0);
      for(let i=0;i<hi.length;i++){
         const j=(i+1)%hi.length,A=[x,top,v],B=[x,base,v];
         q.face(A,hi[i],hi[j],A,c,M);q.face(B,lo[j],lo[i],B,c,M);
         q.face(lo[i],lo[j],waist[j],waist[i],c,M);
         q.face(waist[i],waist[j],hi[j],hi[i],c,M)
      }
   }
   slab(m,0,z,3.653,1.913,.158,.476,desk,0xe9be8b,oak,.019);
   box(0,z,3.652,1.913,.476,desk,'picnic');
   for(let s of sides){
      m.panel(0,.44,z+s*.632,2.783,.072,.063,0xad764b,oak);
      m.panel(s*1.347,.44,z,.075,.072,1.303,0xb78154,oak);
      for(let v of sides){
         const x=s*1.503,t=z+v*.704;
         m.disc(x,.022,t,.066,.026,bark,ipe,12);
         pole(m,[x,.034,t],[1.336*s,.444,z+.624*v],.058,0xd8a367,oak,12);
         pole(m,[1.456*s,.146,z+.683*v],[1.05*s,.437,z+.632*v],.021,0xa87044,oak,8);
         pole(f,[1.342*s,.438,z+.668*v],[1.342*s,.438,z+.605*v],.024,brass,metal,12);
         box(1.42*s,z+.661*v,.295,.217,bed,.476,'leg')
      }
   }
   // A turned profile stores the exact foot, well and rim elevations.
   function turnBody(q,x,v,levels,c,M=plain,n=32){
      const point=(j,k)=>[x+levels[j][0]*sin(tau*k/n),levels[j][1],v+levels[j][0]*cos(tau*k/n)];
      for(let j=0;j<levels.length-1;j++)for(let i=0;i<n;i++){
         const A=point(j,i),B=point(j,i+1),C=point(j+1,i+1),D=point(j+1,i);
         if(!levels[j][0])q.face(A,C,D,A,c,M);
         else q.face(A,B,C,D,c,M)
      }
   }
   function saucer(q,x,v,h,r,drop,trim){
      turnBody(q,x,v,[[0,h],[.59*r,h],[.608*r,h+.008],[.61*r,h+drop*.46],[.77*r,h+drop*.63],
         [.956*r,h+drop+.012],[r,h+drop+.029],[.998*r,h+drop+.034],[.97*r,h+drop+.037],
         [.872*r,h+drop+.012],[.79*r,h+drop],[0,h+drop]],0xf8f1dd,plain,34);
      ring(q,x,h+drop+.0375,v,r*.976,.006,trim,plain,34)
   }
   for(let s of sides){
      const x=1.249*s,c=s>0?0x3b8588:0xb85043;
      slab(f,s*1.277,z,.986,1.704,.265,desk,matTop,0xefd9ae,wool,.003);
      saucer(f,x,z,matTop,.382,.074,c);
      // Footed stoneware with a recessed drink and an attached C handle.
      const cup=s*1.356,t=z-.648;
      turnBody(f,cup,t,[[0,matTop],[.08,matTop],[.081,.57],[.103,.589],[.115,.734],
         [.115,.755],[.105,.755],[.099,.716],[.093,.599],[0,.599]],c);
      f.disc(cup,.703,t,.101,.04,0x65382a,plain,30);
      ring(f,cup,.756,t,.11,.009,cream,plain,32);
      f.pipe([[.103,.718],[.161,.715],[.178,.662],[.151,.619],[.103,.615]].map(([a,h])=>[cup+a*s,h,t]),.012,c,plain,7,12);
      // A forged dessert fork rests on the napkin, with a raised neck.
      const u=1.692*s;
      const sections=[[.599,.012,0],[.581,.025,0],[.534,.023,0],[.221,.012,.004],[.179,.017,.012],[.15,.036,.015],[.124,.036,.013]];
      function edge(i,l,h){const [d,w,y]=sections[i];return [u+w*l,matTop+y+h,z+d]}
      for(let j=1;j<sections.length;j++){
         for(let h of [0,.01])f.face(edge(j-1,-1,h),edge(j-1,1,h),edge(j,1,h),edge(j,-1,h),0xcb9c55,metal);
         for(let l of sides)f.face(edge(j-1,l,0),edge(j-1,l,.01),edge(j,l,.01),edge(j,l,0),brass,metal)
      }
      for(let k=-1.5;k<2;k++)pole(f,[u+k*.02,matTop+.018,z+.125],[u+k*.021,matTop+.005,z+.015],.005,brass,metal,6);
      spray(4.667*s,-1.878,.846,coral);stake(4.437*s,-.473,.816,lemon)
   }
   // Wicker with alternating over-under courses on an oval, tapered body.
   const wicker=(i,j,d=0)=>{
      const a=tau*i/64,r=.852+.148*j/12;
      return [bx+(.406*r+d)*sin(a),bed+.027+.03*j,bz+(.239*r+d)*cos(a)]
   };
   f.disc(bx,.024,bz,.183,.03,bark,ipe,20);
   for(let i=0;i<64;i++){
      const base=j=>[wicker(j,0)[0],bed,wicker(j,0)[2]],c=[bx,bed,bz];
      f.face(c,base(i),base(i+1),c,bark,ipe);
      f.face(base(i),base(i+1),wicker(i+1,0),wicker(i,0),0xa47044,oak);
      for(let j=0;j<12;j++){
         const strand=(k,v)=>wicker(k,j+v,.009*cos(k*PI/2+j*PI));
         f.face(strand(i,0),strand(i+1,0),strand(i+1,.94),strand(i,.94),
            [0xd89e59,0xe8b470,0xd49b55,0xebbb7e][(j+floor(i/12))%4],oak)
      }
      if(!(i%2))f.face(wicker(i-.256,0),wicker(i+.256,0),wicker(i+.256,12),wicker(i-.256,12),0xb07a43,oak);
      if(!(i%2))for(let h of [0,12])pole(f,wicker(i,h),wicker(i+2,h),.017,0x976137,oak,6)
   }
   for(let s of sides){
      const a=[bx+s*.402,.361,bz];
      pole(f,[a[0]-.024,.362,bz],[a[0]+.024,.362,bz],.029,brass,metal,9)
   }
   for(let r of [-.012,.012]){
      const arch=Array.from({length:17},(_,k)=>[bx+.401*cos(k*PI/16),.36+.453*sin(k*PI/16),bz+r]);
      f.pipe(arch,.015,0xa9723d,oak,6,22)
   }
   // Folded napkin and fruit rest inside the basket below its binding.
   f.bulb(bx,.2,bz,.339,.162,.181,0xe1c69e,wool);
   for(let k=0;k<3;k++){
      const x=bx+.177*(k-1),v=bz+.062*cos(PI*k),y=k===1?.435:.404;
      f.bulb(x,y,v,.091,.087,.09,[0xa8382b,0xebb34b,0xb44635][k]);
      pole(f,[x,y+.076,v],[x+.009,y+.113,v],.005,bark,ipe,5);
      leaf(f,x,y+.092,v,.071,k*1.8,0x648a3e)
   }
   box(bx,bz,.832,.515,bed,.514,'basket');
   box(bx,bz,.835,.096,.396,.84,'handle');
   for(let [i,x] of [1.924,2.334].entries()){
      turnBody(f,x,bz,[[0,bed],[.093,bed],[.124,.031],[.126,.36],[.12,.391],[.075,.443],[.073,.48],[0,.48]],i?jade:berry,plain,24);
      f.disc(x,.467,bz,.077,.035,brass,metal,24);
      f.disc(x,.509,bz,.062,.052,0xd29d63,oak,17);
      f.disc(x,.21,bz,.127,.033,cream,plain,24);
      box(x,bz,.254,.254,bed,.535,'flask')
   }
   // All four servings turn with the physical tray. Rounded stoneware,
   // edible layers and garnishes stay separate even in close portrait view.
   function leaf(q,x,h,v,size,a,k){
      const u=sin(a),w=cos(a),point=(t,j,z)=>[x+(u*t+w*j)*size,h+z*size,v+(w*t-u*j)*size];
      const stem=point(0,0,0),tip=point(1,0,.23);
      for(let side of sides){
         const i=point(.429,side*.33,.043),j=point(.808,side*.211,.213);
         q.face(stem,i,j,tip,side<0?0x407138:k,plain)
      }
      pole(q,stem,tip,.00105,0x9eba52,plain,4)
   }
   function berryTop(q,x,h,v,s,j){
      q.bulb(x,h,v,s,s*.892,s,[0x343563,0x414774,0x414066,0x2d3560][j%4]);
      const a=j*.44;
      q.disc(x,h+s*.866,v,s*.35,.0025,0x282539,plain,8);
      for(let k=0;k<5;k++){
         const r=a+tau*k/5;
         const stripe=(t,d,y)=>[x+s*d*sin(t),h+y*s,v+s*d*cos(t)];
         const p=stripe(r-.44,.251,.876);
         q.face(p,stripe(r,.427,.952),stripe(r+.44,.251,.876),p,0x665173)
      }
      q.bulb(x-s*.391,h+s*.606,v+s*.574,.132*s,.092*s,.141*s,0x929bbc)
   }
   function strawberry(q,x,h,v,r,n){
      const top=h+2.26*r,point=(a,t,s)=>[x+r*s*cos(a)+.218*r*(t-.5),h+t*2.26*r,v+r*s*sin(a)];
      const profile=[.062,.43,.764,.961,.942,.776,.445,.04];
      for(let j=0;j<profile.length-1;j++)for(let m=0;m<12;m++){
         const a=(m+n*.3)*PI/6,b=a+PI/6;
         q.face(point(a,j/7,profile[j]),point(a,(j+1)/7,profile[j+1]),
             point(b,(j+1)/7,profile[j+1]),point(b,j/7,profile[j]),j===0?0xf67956:j<3?0xe94940:0xca192a);
         if(j>=1&&j<=5&&(j+m)%2===0){
            const seed=(u,y)=>point(a+.262+u,(j+y)/7,L(profile[j],profile[j+1],y)*.978);
            q.face(seed(-.059,.44),seed(0,.729),seed(.059,.44),seed(0,.303),0xffc56b)
         }
      }
      for(let k=0;k<6;k++)leaf(q,x+.119*r,top-.368*r,v,r*.872,k*PI/3+.1,0x588644);
      pole(q,[x+.092*r,top-.26*r,v],[x+.41*r,top+.29*r,v],.0046,pine)
   }
   function portion(q,j,x,h,v){
     if(!j){
       // Cut across the layers, so both the crust and the crumb are visible.
       const tri=[[-.139,.094],[.132,.106],[.097,-.136]];
       const layer=(base,t,r,c,cut)=>{
          const vertex=(i,y)=>[x+tri[i][0]*r,h+y,v+tri[i][1]*r];
          for(let k=0;k<3;k++)q.face(vertex(k,base),vertex((k+1)%3,base),vertex((k+1)%3,base+t),vertex(k,base+t),k===1?c:cut);
          q.face(vertex(0,base+t),vertex(1,base+t),vertex(2,base+t),vertex(0,base+t),c)
       };
       layer(0,.034,1,0xe7b178,0xf7cf94);
       for(let k=0;k<12;k++)leaf(q,x+.041,h+.034,v+.032,.169+.039*hash(k,337),k*2.4,0x78a547);
       layer(.034,.027,.961,0xde5543,0xd13525);layer(.061,.015,1.065,0xffd66a,0xf9ad23);
       layer(.076,.027,.992,0xde9d55,0xefbc88);
       layer(.103,.004,.93,0xf3c37e,0xfcebaf);
       for(let k=1;k<17;k++){
          const u=hash(6,k),w=(1-u)*hash(k,34);
          const crumb=i=>.85*(tri[0][i]*(1-u-w)+tri[1][i]*w+tri[2][i]*u);
          q.disc(x+crumb(0),h+.108,v+crumb(1),.0038,.002,0xcb8946,plain,5)
       }
       pole(q,[x+.036,h+.1,v+.026],[x+.035,h+.181,v+.026],.0031,bark);
       q.bulb(x+.034,h+.151,v+.026,.031,.031,.032,0xda4631);
       leaf(q,x+.032,h+.179,v+.026,.035,.858,0x83a23a)
     }else if(j===1){
       const body=(h0,r,d,c)=>q.disc(x,h+h0,v,r,d,c,plain,32);
       body(.015,.144,.03,0xb57641);body(.035,.146,.015,0xe9c282);
       body(.063,.143,.043,0xffe4b4);body(.092,.146,.017,0xa50e32);
       body(.119,.144,.04,0xffe3c1);body(.148,.146,.021,0xc23842);
       for(let k=0;k<16;k++){
          const a=tau*k/16;
          q.bulb(x+.118*sin(a),h+.158,v+.118*cos(a),.024,.017,.026,0xfff1d8)
       }
       for(let k=0;k<5;k++){
          const a=tau*k/5;
          berryTop(q,x+.064*cos(a),h+.1585+.892*(.034+k*.001),v+.064*sin(a),.034+k*.001,k)
       }
       strawberry(q,x,h+.1585,v,.032,3);
       leaf(q,x+.038,h+.211,v,.106,1.664,0x67a628);
       leaf(q,x+.04,h+.21,v-.013,.093,2.806,0x92be52)
     }else if(j===2){
       const body=(h0,r,d,c,mat=plain)=>q.disc(x,h+h0,v,r,d,c,mat,26);
       body(.015,.101,.03,0xf9eac3);
       body(.127,.096,.21,0xf29536);body(.225,.098,.03,0xeeb337);
       body(.143,.104,.262,0xd4e9eb,R8.softGlass);
       ring(q,x,h+.274,v,.102,.008,0xffefd6,plain,32);
       for(let k=0;k<4;k++){
          const a=PI*k/2+.251;
          q.panel(x+.058*cos(a),h+.239,v+.051*sin(a),.043,.038,.045,0xffe7b9,plain,0,[.12*k,.72*k,.1])
       }
       pole(q,[x-.021,h+.223,v],[x+.057,h+.402,v-.041],.009,jade,plain,9);
       for(let k=0;k<4;k++){
          const a=k*.25;
          pole(q,[x+.022+a*.034,h+.319+a*.077,v-.022-.017*a],[x+.028+a*.034,h+.333+a*.077,v-.025-.017*a],.0095,cream,plain,7)
       }
       const c=x-.093,d=v+.02,k=h+.292;
       const sector=(a,r,z)=>[c+r*cos(a),k+r*sin(a),d+z];
       for(let i=0;i<24;i++){
          const a=i*PI/12,b=a+PI/12;
          q.face(sector(a,.051,0),sector(b,.051,0),sector(b,.067,0),sector(a,.067,0),0xe9891b);
          q.face(sector(a,.006,0),sector(b,.006,0),sector(b,.052,0),sector(a,.052,0),0xffbc42);
          if(i%3===0)for(let side of sides)pole(q,sector(a,.003,side*.001),sector(a,.052,side*.001),.0014,cream,plain,4)
       }
       leaf(q,x+.023,h+.243,v+.017,.071,.723,0x71aa3f)
     }else{
       for(let k=0;k<5;k++){
          const a=k*tau/5;
          strawberry(q,x+.093*sin(a),h,v+.093*cos(a),.053,k);
          berryTop(q,x+.12*sin(a+PI/5),h+.02765,v+.12*cos(a+PI/5),.031,k)
       }
       berryTop(q,x,h+.03568,v,.04,2);
       berryTop(q,x+.006,h+.103,v,.036,3)
     }
   }
   const tray=moving('丹霞 · 四味转盘',0,.539,z,q=>{
     turnBody(q,0,0,[[0,.003],[.56,.003],[.571,.02],[.718,.02],[.753,.036],[.761,.078],[.753,.098],[0,.098]],sea,plain,56);
     ring(q,0,.099,0,.721,.013,brass,metal,58);
     ring(q,0,.099,0,.244,.011,brass,metal,40);
     for(let i=0;i<4;i++){
       const x=.481*sin(i*PI/2),v=.481*cos(i*PI/2);
       saucer(q,x,v,.098,.222,.038,sea);portion(q,i,x,.136,v)
     }
   });
   const servings=sides.map((s,j)=>moving('野餐盘 '+j,1.249*s,.626,z,q=>portion(q,j===0?1:2,0,0,0)));
   const mouths=['莓果蛋糕','橙汁'],foods=['三明治','莓果蛋糕','橙汁','鲜莓'];
   const litRing=moving('轮到谁',-1.249,.637,z,q=>ring(q,0,0,0,.403,.035,lemon,lit));
   f.face([-.099,desk+.002,z+.921],[.099,desk+.002,z+.921],[0,desk+.002,z+.772],[0,desk+.002,z+.772],berry);
   box(0,z,3.657,1.913,.493,.643,'rim');
   function resetDesk(){tray.rotation.y=0;for(const o of servings)o.visible=false;litRing.visible=false}
   resetDesk();
   function play(guest=null){
     let step,angle,index,feedback,phase,last,order=[1,2];
     function status(){
       Trips.status(step===2?'两份都齐了！':(step?'右边':'左边')+'想要'+mouths[order[step]-1]+' · 当前是'+foods[(index%4+4)%4],
         step===2?'Q 再配一桌 · E 离开':feedback||'A / D 转盘 · 红三角所指是待取点心 · 空格分给同伴',step/2)
     }
     function reset(){
       if(step===2)order.reverse();
       servings.forEach((o,i)=>o.position.x=(order.indexOf(i+1)*2-1)*1.249);
       step=index=angle=phase=0;feedback='';resetDesk();litRing.visible=true;litRing.position.x=-1.249;status()
     }
     function turn(s){if(step===2)return;index+=s;angle=-index*PI/2;feedback='';status()}
     function serve(){
       if(step===2)return;
       if((index%4+4)%4!==order[step]){feedback='口味不对，转到'+mouths[order[step]-1]+'再取。';phase=.28;status();return}
       tray.rotation.y=angle;
       last=order[step++]-1;servings[last].visible=true;servings[last].scale.setScalar(.01);
       litRing.position.x=1.249;litRing.visible=step<2;feedback=step===1?'换右边选点心，轮到第二位了。':'';status()
     }
     const s={title,kind:'rest9',spin:()=>{},buttons:[['KeyA','向左转',()=>turn(-1)],['KeyD','向右转',()=>turn(1)],['Space','分点心',serve,'main'],...controls(reset)],
       enter:reset,tick(dt){
         tray.rotation.y+=(angle-tray.rotation.y)*(1-exp(-12*dt));phase=max(0,phase-dt);
         litRing.position.y=.637+.071*abs(sin(phase*31));
         for(let o of servings)if(o.visible)o.scale.setScalar(min(1,o.scale.x+dt*3.4))
       },
       lens:()=>{
          const d=innerWidth/innerHeight<.72?4.958:3.755;
          aim([0,.48+.688*d,z+.24+.726*d],[0,.48,z+.24],field(4.32,2.94,d,innerWidth<innerHeight?53:56))
       },free(){litRing.visible=false;for(let o of servings)o.scale.setScalar(1)}
     };
     PicnicLink10.share(idx,s,guest,()=>({leg:step,angle:index,choice:order[0],closed:+(step===2)}),p=>{
        if(!integer(p.leg,0,2)||!integer(p.angle,-1e7,1e7)||!integer(p.choice,1,2))return false;
        order[0]=p.choice;order[1]=3-p.choice;step=p.leg;index=p.angle;angle=-index*PI/2;
        servings.forEach((o,i)=>{
           const pos=order.indexOf(i+1);
           if(!o.visible&&pos<step)o.scale.setScalar(.01);
           o.position.x=(pos*2-1)*1.249;o.visible=pos<step
        });
        litRing.position.x=step?1.249:-1.249;litRing.visible=step<2;status();return true
     })
   }
   action(0,.848,'转盘 · 两人分点心',play);
   for(let s of sides)watch(2.556*s,1.369,[s*2.452,1.106,z],[0,.619,z],s<0?'杏黄坐垫 · 小坐':'青绿坐垫 · 小坐',[s*2.7,1.762,.007]);
   view('table',[.221,1.74,2.928],[0,.929,z],62);
   view('canopy',[5.539,2.421,6.117],[0,1.293,z],53)
 }
 function theatre(){
   const z=-2.821;
   solid(m,0,0,z,10.731,.473,4.337,0x733e34,ipe,'stage');
   f.panel(0,.49,z,10.75,.042,4.366,wood,oak);
   for(let j=-10;j<=10;j++)f.panel(.494*j,.516,z,.012,.011,4.236,bark);
   far.panel(0,.235,z,10.741,.472,4.342,wood);
   solid(m,0,.476,z-1.744,9.43,3.94,.16,navy,plain,'scene');
   for(let j=0;j<64;j++){
     const x=8.867*(hash(j,44)-.5),y=2.183+hash(j,85)*2.042;
     f.panel(x,y,z-1.646,.021+j%2*.026,.047,.024,j%2?lemon:cyan,lit,0,[0,0,.736])
   }
   // Scalloped canopy, hung from the mast and a pair of timber uprights.
   const p=(u,t)=>{
     const a=L(-PI*.47,PI*.47,u),r=t*(1+.068*cos(a*12));
     return [5.364*r*sin(a),4.393+1.118*r*cos(a)+.235*r*cos(12*a),z-1.903+r*4.161*cos(a)]
   };
   const roof=ctx.skin(.133);
   far.panel(0,2.47,z-1.744,9.43,4.06,.18,navy);
   for(let sign of sides)far.panel(sign*4.71,2.417,z,.65,3.867,3.096,plum);
   for(let sign of sides){
     // Freestanding shell motifs flanking the stage.
     const x=6.63*sign;
     solid(m,x,0,z,1.554,.294,1.381,0xc5ac87,stone,'plinth');
     for(let k=-4;k<=4;k++){
       const t=k*.244,A=[x,.292,z],r=1.473-.158*abs(k);
       const B=[x+sin(t)*r,.327+cos(t)*r,z-.223];
       const C=[x+sin(t+.234)*r,.327+cos(t+.234)*r,z-.222];
       f.face(A,B,C,C,k%2?coral:apricot,wool);
       pole(f,A,B,.024,lemon,lit,5)
     }
     box(x,z,1.973,.53,.267,1.83,'fan')
   }
   for(let j=0;j<30;j++){
     let A=p(0,0),B=p(j/30,1),C=p((j+1)/30,1);
     m.face(A,B,C,C,j%2?coral:cream,wool);
     roof(A,B,C);
     if(j%2===0)pole(f,A,B,.042,brass,metal);
     pole(m,B,C,.046,lemon,lit,4);
     m.face(B,C,[C[0],C[1]-.164,C[2]],[B[0],B[1]-.164,B[2]],berry,wool);
     if(j%3===0)far.face(A,B,p((j+3)/30,1),p((j+3)/30,1),j%2?coral:cream)
   }
   for(let s of sides){
     const x=s*4.86;
     rib(m,[x,.446,z-1.439],[x,4.601,z-1.439],.143,wood,oak);
     rib(m,[x,4.035,z-1.417],[x*.69,4.97,z+.53],.083,brass,metal);
     solid(m,x,.47,z-.141,.346,3.826,2.891,plum,wool,'wing');
     for(let i=0;i<5;i++){
        const u=s*(4.09+.231*i);
        f.disc(u,2.455,z+1.171+.094*cos(i*2.7),.191,3.918,i%2?berry:0x8d3041,wool,9);
        f.disc(u,1.866,z+1.171+.094*cos(i*2.7),.198,.179,brass,metal,9)
     }
     box(s*4.557,z+1.175,1.362,.619,.484,4.429,'wing');
     for(let j=0;j<5;j++){
       const h=1.094+j*.742;
       f.disc(x,h,z+1.536,.09,.152,lemon,lit,8)
     }
     const v=3.352;
     seat(s*4.78,v,3.4,berry,PI-s*.323);
     seat(s*5.633,4.994,3.017,coral,PI-s*.44);
     for(let t of [1.806,4.534])stake(s*7.916,t,1.218,lemon);
     spray(s*7.641,-2.447,1.264,coral,10);
     watch(s*4.303,1.916,[s*4.68,1.282,v-.128],[0,2.352,z-.335],s<0?'左席 · 看月亮升起':'右席 · 看潮汐布景',[s*5.543,1.463,4.574])
   }
   // Three layers of cut-paper sea, separated along Z to read in parallax.
   for(let r=0;r<3;r++)for(let j=0;j<46;j++){
      const P=(i,k)=>[-4.61+i*.201,k?.746+.194*r+.237*abs(sin(i*.422+r)):.513,z+1.133-r*.363];
      f.face(P(j,0),P(j,1),P(j+1,1),P(j+1,0),[blue,sea,jade][r],plain);
      pole(f,P(j,1),P(j+1,1),.022,ivory,plain,4)
   }
   for(let i=-9;i<=9;i++){
      const x=i*.487;
      f.panel(x,.276,z+2.179,.294,.146,.032,brass,metal);
      f.panel(x,.277,z+2.208,.228,.084,.026,lemon,lit)
   }
   for(let j=-1;j<=1;j++){
     const x=j*2.719;
     f.panel(x,1.13,z-.748,.074,1.218,.044,brass,metal);
     f.panel(x,1.663,z-.748,1.191,.068,.047,brass,metal);
     f.panel(x,1.583,z-.717,.742,.056,.019,cyan,lit);
     for(let k=0;k<=j+1;k++)f.panel(x+(k-(j+1)/2)*.181,.264,z+2.197,.107,.156,.079,cyan,lit)
   }
   const moon=moving('珊瑚月',2.85,3.271,z-1.487,q=>pole(q,[0,0,0],[0,0,.046],.632,lemon,lit,28));
   const boat=moving('纸船',0,1.421,z-.148,q=>{
      for(let s of sides){
        q.face([0,0,.341],[.573*s,.033,.106],[.918*s,.28,0],[0,.281,.08],s<0?apricot:coral);
        q.face([0,.344,0],[.729*s,.368,0],[0,s<0?1.237:1.481,0],[0,s<0?1.237:1.481,0],s<0?ivory:cream);
        q.panel(.316*s,.146,.244,.146,.092,.068,ink)
      }
      q.disc(0,.79,.061,.035,1.545,bark,plain,7);
      q.disc(0,1.54,.069,.089,.113,apricot,plain,9)
   });
   const light=moving('引航星',-2.719,2.949,z+.044,q=>{
     q.hoop(0,0,0,.247,.047,cyan,lit,'z',20);
     for(let i=0;i<8;i++){
       const a=i*tau/8;
       q.panel(.342*sin(a),.342*cos(a),0,.042,.116,.069,lemon,lit,0,[0,0,-a])
     }
   });
   // A miniature lighthouse and three fan corals sit on the rear
   // scenery, behind the sailing slot and below the navigational lights.
   for(let s of sides){
     const x=s*3.772;
     const A=[s*2.524,.631,z-.926],B=[s*4.412,.641,z-.926];
     f.face(A,B,[s*4.258,1.961,z-.926],[x,1.853,z-.926],0x234759);
     for(let i=0;i<6;i++){
       const j=(i-2.5)*.156;
       pole(f,[x,1.373,z-.828],[x+j,1.812+.377*cos(j*3),z-.828],.034,coral,plain,5)
     }
   }
   const tx=-3.538;
   for(let i=0;i<5;i++)f.disc(tx,1.784+i*.288,z-1.055,.233-.018*i,.293,i%2?berry:ivory,plain,9);
   f.disc(tx,3.126,z-1.055,.202,.262,lemon,lit,10);
   f.disc(tx,3.303,z-1.055,.327,.092,coral,metal,10);
   box(0,z-.414,8.73,2.071,.518,3.791,'stageSet');
   const scenes=['出港','望月','灯火归岸'],dx=[-1,1,0],dh=[0,2,1];
   let playing=false,won=false;
   ctx.tick(t=>{
     if(playing)return;
     boat.position.y=1.37+.088*sin(1.45*t);boat.rotation.z=.056*cos(1.45*t);
     moon.position.y=won?3.658:3.171+.29*sin(.26*t);
     light.rotation.z=t*.33
   });
   function play(guest=null){
     let j,u,v,reply,flashTime=0;
     const status=()=>Trips.status(j===3?'谢幕 · 船已靠岸':scenes[j]+'　'+(j+1)+' / 3',j===3?'月亮已升起。按 Q 重演。':reply||'移船、换潮位，让桅顶进入星环，再打灯。',j/3);
     function paint(){
        flashTime=.407;
        light.visible=j!==3;
        if(j<3)light.position.set(2.719*dx[j],2.676+dh[j]*.417,z+.044);
        moon.position.set(2.87-j*1.834,2.37+.443*j,z-1.487);status()
     }
     function reset(){playing=true;won=false;j=0;u=0;v=1;reply='';paint()}
     const move=d=>{if(j<3){u=clampN(u+d,-1,1);reply='';paint()}};
     function flash(){
       if(j===3)return;
       if(abs(boat.position.x-u*2.719)>.09||abs(boat.position.y-(1.136+v*.417))>.077){
          reply='等船靠稳再点灯。';status();return
       }
       if(u===dx[j]&&v===dh[j]){won=++j===3;reply=''}
       else reply=u!==dx[j]?(u<dx[j]?'船向右靠一点。':'船向左靠一点。'):'换个潮位，让桅顶和星环一样高。';
       paint()
     }
     const s={kind:'rest9',title,spin:()=>{},buttons:[
       ['KeyA','左移',()=>move(-1)],['KeyD','右移',()=>move(1)],
       ['KeyW','换潮位',()=>{if(j<3){v=(v+1)%3;reply='';paint()}}],
       ['Space','打灯',flash,'main'],...controls(reset)
     ],enter:reset,tick(dt){
       const ease=1-exp(-dt*6.716);
       const dx=u*2.719-boat.position.x;
       boat.position.x+=dx*ease;boat.rotation.z=clampN(dx*.13,-.159,.159);
       boat.position.y=L(boat.position.y,1.136+v*.417,ease);
       light.rotation.z+=dt*.47;flashTime=max(0,flashTime-dt);
       light.scale.setScalar(1+.187*sin(flashTime*PI/.407))
     },lens:()=>{
       const d=max(7.611,min(11.234,5.23*innerHeight/innerWidth));
       aim([0,2.662,z+d*.797],[0,2.408,z],field(8.441,4.717,d*.797,48))
     },free(){playing=false;boat.position.x=0;light.visible=!won}};
     PicnicLink10.share(idx,s,guest,()=>({leg:j,x:u,y:v,closed:+won}),p=>{
        if(!integer(p.leg,0,3)||!integer(p.x,-1,1)||!integer(p.y,0,2))return false;
        if(p.leg!==j||p.x!==u||p.y!==v){
           j=p.leg;u=p.x;v=p.y;won=j===3;reply='';paint()
        }
        return true
     })
   }
   action(0,1.147,'三幕影戏 · 操船与打灯',play,1.874);
   view('stage',[1.438,2.137,6.69],[0,2.407,z],54);
   view('box',[-7.243,2.49,4.534],[0,2.616,z],58)
 }
 // The throw is sighted at the height of the peg's tip, not at ground
 // level. Only a ring that clears the actual tip on descent can score.
 function toss(){
   const goals=[[-2.123,-3.321],[0,-5.847],[2.123,-3.321]],paints=[coral,sea,apricot];
   const x0=0,z0=1.84,launch=1.24,top=.826,gravity=9.81;
   function ibis(x,z,h,s){
     const p=(u,y,v)=>[x+s*h*u,h*y,z+h*v];
     for(let j of sides){
        pole(m,p(.09*j,0,.093*j),p(.12*j,.543,.05*j),.036,coral,plain,6);
        pole(f,p(.09*j,.023,.093*j),p(.09*j,.023,.093*j+.163),.032,0xe77344,plain);
        const a=p(0,.649,.257),b=p(.366*j,.858,.066),c=p(0,.678,-.462),d=p(.943*j,1.038,-.072);
        m.face(a,b,c,p(.067*j,.546,-.096),j<0?ivory:cream);
        m.face(b,d,c,c,ivory);m.face(b,a,d,d,0xe6b3a3);
        far.face(a,d,c,c,ivory);
        for(let i=0;i<6;i++){
          let t=i/6;
          const A=p(j*(.944-.594*t),1.03-.212*t,-.068-.238*t),B=p(j*(.913-.596*t),.853-.183*t,-.32-.207*t);
          f.face(A,B,[B[0]-s*j*h*.082,B[1],B[2]],[A[0]-s*j*h*.074,A[1],A[2]],i<2?plum:coral)
        }
     }
     const neck=[p(0,.644,.181),p(0,.868,.296),p(.077,1.092,.219),p(.104,1.215,.328)];
     f.pipe(neck,.063*h,ivory,plain,6,10);
     for(let i=0;i<3;i++)pole(far,neck[i],neck[i+1],.057*h,ivory,plain,4);
     m.disc(x+.104*h*s,h*1.234,z+.346*h,.101*h,.19*h,coral,plain,9);
     for(let l of sides)f.disc(x+(.103+.084*l)*h*s,1.27*h,z+.393*h,.026*h,.034*h,ink,plain,5);
     const a=p(.103,1.244,.374),b=p(.161,1.192,.651),c=p(.148,1.054,.823);
     pole(m,a,b,.042*h,ink);pole(m,b,c,.025*h,ink);
     box(x,z,.466*h,.474*h,0,.652*h,'sculpture');
     box(x,z,1.901*h,.931*h,.489*h,1.064*h,'wing');
     box(x,z+.467*h,.38*h,.731*h,.634*h,1.35*h,'beak')
   }
   ibis(-6.085,-3.78,1.943,1);ibis(6.091,-3.978,1.526,-1);
   // A pair of shallow stone birdbaths, with a ring of lily pads.
   for(let [x,z] of [[-6.085,-3.78],[6.091,-3.978]]){
     m.disc(x,.092,z,1.813,.184,0xc5b096,stone,24);
     f.disc(x,.19,z,1.702,.026,0x359b9f,metal,28);
     ring(f,x,.214,z,1.535,.029,cyan,lit);
     ring(f,x,.211,z,.65,.018,ivory);
     for(let j=0;j<8;j++){
        const a=j*PI/4,r=1.124+.16*cos(.76*j),u=x+r*cos(a),v=z+r*sin(a);
        f.disc(u,.214,v,.331,.027,j%2?pine:jade,plain,11);
        if(j%2===0)for(let k=0;k<6;k++){
          const t=k*tau/6;
          f.panel(u+.067*sin(t),.294,v+.067*cos(t),.075,.163,.042,k%2?cream:coral,plain,0,[.47,t,0])
        }
     }
     discBody(x,z,1.814,0,.221,'pool')
   }
   for(let r of [4.271,5.621,7.688]){
     for(let j=-8;j<8;j++)arc(f,0,.018,1.84,r,r+.042,PI+j*.069,PI+(j+.67)*.069,0xdab877,plain,3)
   }
   for(let s of sides){
     for(let j=0;j<4;j++){
       const u=s*(7.839+j*1.333),v=-4.626+.678*cos(j);
       spray(u,v,.892,apricot,6)
     }
     const X=s*8.894;
     const point=(u,t)=>[X+3.106*u,2.694+.813*u*u+.436*t*u,3.176+t*(1.763-.459*u*u)];
     const register=ctx.skin(.061);
     for(let j=0;j<12;j++){
       const a=j/6-1,b=a+1/6,A=point(a,-1),B=point(a,1),C=point(b,1),D=point(b,-1);
       m.face(A,B,C,D,j%4?cream:coral,wool);register(A,B,C,D);
       far.face(A,B,C,D,cream);
       pole(f,A,B,.035,brass,metal,5);
       pole(f,B,C,.035,lemon,lit,5);
       box(X+3.106*(a+b)/2,3.176,.526,.128,min(A[1],B[1])-.129,max(C[1],D[1]),'eave')
     }
     for(let u of sides)for(let v of sides){
       const a=point(u,v);
       rib(m,[a[0],0,a[2]],a,.069,wood,ipe);
       pole(far,[a[0],0,a[2]],a,.059,bark,plain,4)
     }
     seat(X,3.171,3.867,s>0?coral:sea,PI);
     watch(X,1.718,[X,1.279,2.823],[0,1,-3.927],s<0?'左翼棚 · 看飞环':'右翼棚 · 看飞环',[X+1.415*s,1.616,1.817]);
     for(let i=0;i<3;i++)stake(s*(4.364+i*3.432),-.162,.711+.092*i,lemon)
   }
   for(let [i,[x,z]] of goals.entries()){
     const c=paints[i];
     m.disc(x,.067,z,1.095,.131,wood,ipe,21);
     f.disc(x,.147,z,1.013,.044,c,plain,22);
     ring(f,x,.174,z,.875,.038,cream);ring(f,x,.175,z,.453,.017,lemon,lit);
     m.disc(x,.455,z,.094,.737,bark,oak,11);m.disc(x,.786,z,.099,.078,lemon,lit,11);
     for(let j=0;j<3;j++)f.disc(x,.269+j*.146,z,.104,.066,cream,plain,9);
     for(let t=-1;t<=1;t++)if(i===1||!t)f.disc(x+.171*t,.188,z+.737,.054,.02,cream,lit,9);
     discBody(x,z,1.091,0,.17,'slab');box(x,z,.203,.203,.162,top,'peg');
     far.disc(x,.111,z,1.073,.205,c,plain,10)
   }
   // Flagged release line, low bales and a woven spare-ring stand.
   for(let j=-9;j<=9;j++)f.panel(j*.262,.012,z0,.244,.018,.149,j%2?cream:sea,wool);
   for(let s of sides){
     const x=3.061*s;
     solid(m,x,0,z0,.89,.579,.641,wood,ipe,'rack');
     for(let j=0;j<5;j++)ring(f,x,.605+j*.02,z0,.266,.041,paints[j%3],wool,16);
     m.disc(x,1.019,z0,.053,1.123,brass,metal,8);
     f.face([x,1.483,z0],[x+.674*s,1.293,z0],[x,1.098,z0],[x,1.098,z0],s>0?coral:sea,wool)
   }
   // Two short woven distance ribbons sit behind the targets.
   for(let side of sides){
     const x=side*3.171;
     stake(x,-6.094,1.458,lemon);
     stake(x+1.176*side,-6.094,1.191,lemon);
     for(let i=0;i<4;i++){
        const X=x+.294*i*side,H=1.381-.067*i;
        f.face([X,H,-6.09],[X+.284*side,H-.066,-6.09],[X+.128*side,H-.487,-6.09],[X,H,-6.09],i%2?cream:coral,wool)
     }
     pole(f,[x,1.389,-6.09],[x+1.176*side,1.118,-6.09],.012,bark)
   }
   const hoops=paints.map((c,j)=>moving('藤环 '+(j+1),3.061,.654+.093*j,z0,q=>{
     q.hoop(0,0,0,.432,.044,c,plain,'y',21);
     for(let i=0;i<4;i++)q.disc(.432*sin(i*PI/2),0,.432*cos(i*PI/2),.051,.081,ivory,plain,6)
   }));
   const mark=moving('落点 · 对准柱帽',0,top,0,q=>{
     ring(q,0,0,0,.391,.043,cyan,lit,25);
     for(let s of sides)q.panel(.527*s,.01,0,.201,.024,.063,lemon,lit)
   });mark.visible=false;
   let record=0,prior=null;
   const game=(guest=null)=>{
     let index,dir,time,points,air,ready,stacks,reply,comparison;
     const angle=()=>dir*.098;
     const distance=()=>6.193-1.504*cos(time*2.018);
     function cue(){
       const d=distance();mark.position.set(d*sin(angle()),top+.014,z0-d*cos(angle()));
       const preparing=ready?'再按一次投出，光环表示穿过桩顶时的落点':'A / D 瞄准，空格蓄力，再按一次投出。';
       Trips.status(index===3?'三投 '+points+' 分　最佳 '+record+' 分':'第 '+(index+1)+' 投　'+points+' 分　'+(dir?'偏'+(dir<0?'左':'右')+abs(dir):'正中'),index===3?comparison+'　·　Q 交给下一位':air?'飞行中…':(reply||preparing),index/3)
     }
     function reset(){
       index=points=dir=time=0;air=null;ready=false;reply='左右瞄准，空格蓄力。中央桩 3 分，边桩 1 分。';stacks=[0,0,0];mark.visible=true;
       for(let [i,o] of hoops.entries()){o.position.set(i?3.061:x0,i?.758+.096*i:launch,z0);o.rotation.set(0,0,0)}
       cue()
     }
     function steer(v){if(index<3&&!air){dir=clampN(dir+v,-6,6);reply='';cue()}}
     function launchNow(){
       if(air||index===3)return;
       if(!ready){ready=true;reply='';cue();return}
       const vy=4.146,T=(vy+sqrt(vy*vy+2*gravity*(launch-top)))/gravity;
       const d=distance();
       air={t:0,T,dx:d*sin(angle())/T,dz:-d*cos(angle())/T,vy,hit:-1};
       ready=false;mark.visible=false;cue()
     }
     const s={title,kind:'rest9',spin:()=>{},buttons:[['KeyA','偏左',()=>steer(-1)],['KeyD','偏右',()=>steer(1)],['Space',()=>ready?'投出':'蓄力',launchNow,'main'],...controls(reset)],
       enter:reset,tick(dt){
         if(ready){time+=dt;cue()}
         if(!air)return;
         const o=hoops[index],last=air.t,t=air.t+=dt;
         let x=air.dx*t,z=z0+air.dz*t,y=launch+air.vy*t-gravity*t*t/2;
         if(last<air.T&&t>=air.T)air.hit=goals.findIndex(([u,v])=>hypot(u-air.dx*air.T,v-z0-air.dz*air.T)<.288);
         const j=air.hit;
         if(j>=0){
           const k=clampN((t-air.T)/.109,0,1);
           x=L(air.dx*air.T,goals[j][0],k);z=L(z0+air.dz*air.T,goals[j][1],k)
         }
         if(j<0&&y<top+.016){
            // A rim strike is a miss. Slide away from the pin, preventing
            // an unscored ring from appearing to have passed through it.
            for(const [u,w] of goals){
               const du=x-u,dz=z-w,d=hypot(du,dz);
               if(d<.598){
                  const side=dir<=0?-1:1;
                  x=u+.599*side;z=w+dz*.51
               }
            }
         }
         const near=goals.some(([u,v])=>hypot(x-u,z-v)<1.416),ground=.049+(near?.171:0)+(j>=0?stacks[j]*.096:0);
         o.position.set(x,max(ground,y),z);o.rotation.y=t*7;
         if(y<=ground){
           const score=j<0?0:j===1?3:1;
           if(j>=0)stacks[j]++;
           points+=score;record=max(record,points);reply=score?'套中了！加 '+score+' 分。下一投按空格蓄力。':'差一点，等光环套住桩顶再投。';
           index++;air=null;time=0;mark.visible=index<3;
         if(index<3)hoops[index].position.set(x0,launch,z0);
         else{
           comparison=prior===null?'三投结束':points===prior?'与上一轮平手':(points>prior?'超过上一轮 ':'比上一轮少 ')+abs(points-prior)+' 分';
           prior=points
         }
         cue()
         }
       },
       lens:()=>aim([0,5.753,5.747],[0,.497,-2.669],field(9.736,8.417,9.49,57)),
       free(){
         mark.visible=false;
         for(let i=index;i<3;i++)hoops[i].position.set(3.061,.769+.096*i,z0)
       }
     };
     const xyz=['x','y','z','a','b','c','f','k','s'];
     function snapshot(){
        const p={leg:index,closed:+(index===3),power:dir,age:time,score:points,hold:+ready,vector:record,
           u:air?.dx||0,v:air?.dz||0,d:air?.t||0,r:air?.T||0,hit:air?.hit??-1,
           left:stacks[0],target:stacks[1],right:stacks[2]};
        hoops.forEach((o,i)=>{for(let j=0;j<3;j++)p[xyz[3*i+j]]=o.position.getComponent(j)});
        return p
     }
     PicnicLink10.share(idx,s,guest,snapshot,p=>{
        if(!integer(p.leg,0,3)||!integer(p.power,-6,6)||!integer(p.score,0,9)||!integer(p.vector,0,9)||
            !bounded(p.age,1e6)||![p.left,p.target,p.right].every(v=>integer(v,0,3))||
            !xyz.every(k=>bounded(p[k],15))||!bounded(p.r,2)||!bounded(p.d,2)||!bounded(p.u,14)||
            !bounded(p.v,14)||!integer(p.hit,-1,2))return false;
        dir=p.power;time=p.age;ready=!!p.hold;points=p.score;record=max(points,p.vector);index=p.leg;
        air=p.r>0&&index<3?{t:p.d,T:p.r,dx:p.u,dz:p.v,hit:p.hit,vy:4.146}:null;
        stacks=[p.left,p.target,p.right];reply='';comparison='三投结束';mark.visible=index<3&&!air;
        for(let i=0;i<3;i++)hoops[i].position.set(p[xyz[i*3]],p[xyz[i*3+1]],p[xyz[i*3+2]]);
        cue();return true
     })
   };
   action(0,3.181,'双人飞环 · 三投轮换',game);
   view('ibis',[-9.295,3.115,1.327],[-3.819,1.173,-3.499],66);
   view('green',[10.5,6.482,13.818],[0,.759,-.628],64)
 }
 function stars(){
   // A sloping brass astrolabe. The sight and the seven engraved stars
   // share a plane, so focus is equally accurate at the rim and hub.
   const r=2.262,h=2.462,z=-2.291,t=.533,C=cos(t),S=sin(t);
   const xyz=(u,v,w=0)=>[u,h+C*v+S*w,z-S*v+C*w];
   const polar=(a,k,w=0)=>xyz(k*cos(a),k*sin(a),w);
   const stars=[[-1.641,-.778],[1.584,-.785],[.915,-1.376],[-.917,-1.369],[-1.418,-.373],[-.23,1.735],[1.48,-.331]];
   for(let q of [m,far]){
     const n=q===m?44:19;
     pole(q,xyz(0,0,-.214),xyz(0,0,0),r,navy,plain,n);
     for(let i=0;i<n;i++){
       const a=i*tau/n,b=(i+1)*tau/n;
       q.face(polar(a,r),polar(a,r+.185),polar(b,r+.185),polar(b,r),brass,q===m?metal:plain)
     }
   }
   for(let k of [1.01,1.967,2.202,2.416])for(let j=0;j<48;j++){
      const a=j*tau/48,b=a+tau/48;
      f.face(polar(a,k,.013),polar(b,k,.013),polar(b,k+.012,.013),polar(a,k+.012,.013),k<2?blue:lemon,k<2?plain:lit)
   }
   for(let i=0;i<72;i++){
     const a=tau*i/72,b=a+.011;
     f.face(polar(a,2.399,.02),polar(b,2.399,.02),polar(b,i%6?2.289:2.171,.02),polar(a,i%6?2.289:2.171,.02),i%6?ink:cream);
     const dist=sqrt(hash(11,i))*1.988;
     const p=(u,v)=>xyz(dist*cos(a)+u,dist*sin(a)+v,.026);
     f.face(p(-.014,0),p(0,.023),p(.014,0),p(0,-.023),cyan,lit)
   }
   for(let [i,[u,v]] of stars.entries()){
     const P=(a,d)=>xyz(u+cos(a)*d,v+sin(a)*d,.042);
     for(let j=0;j<10;j++){
       const p=k=>P(k*PI/5,k%2?.062:.161);
       f.face(xyz(u,v,.042),p(j),p(j+1),p(j+1),i===0?lemon:ivory,lit);
       if(!i)pole(f,P(j*PI/5,.188),P((j+1)*PI/5,.188),.011,brass,metal,4)
     }
   }
   for(let s of sides){
     const x=s*1.214;
     rib(m,[x,0,-4.036],xyz(x,.255,-.241),.104,brass,metal);
     rib(m,[x,0,-2.571],xyz(x,.255,-.241),.086,wood,ipe);
     pole(far,[x,0,-2.571],xyz(x,.255,-.241),.084,wood,plain,4);
     m.disc(x,.112,-2.571,.343,.21,0xbed1ce,stone,13);
     box(x,-2.571,.698,.687,0,.218,'pier');
     for(let j=0;j<2;j++)stake(s*(3.73+j*3.884),-2.88+j*1.427,1.154,cyan)
   }
   for(let s of sides){
     const x=1.879*s;
     m.disc(x,.203,z,.342,.406,brass,metal,11);
     rib(m,[x,.286,z],xyz(x,-1.27,-.166),.083,brass,metal);
     box(x,z,.684,.684,0,.411,'post')
   }
   m.disc(0,.234,z,.386,.468,navy,stone,14);
   box(0,z,.781,.781,0,.472,'post');
   for(let i=-6;i<=6;i++){
     const a=i/6.5,b=Math.sqrt(1-a*a)*2.448,p=xyz(0,b),q=xyz(0,-b);
     box(a*2.442,(p[2]+q[2])/2-.096,.381,q[2]-p[2]+.323,q[1]-.107,p[1]+.027,'chart')
   }
   // A second instrument and a pair of granite stools line the low side.
   for(let s of sides){
     const x=s*5.46;
     m.disc(x,.445,-1.119,.471,.892,blue,stone,11);box(x,-1.119,.917,.917,0,.903,'post');
     for(let i=0;i<3;i++){
       const a=[x,1.796,-1.119];
       const p=u=>[a[0]+.949*sin(u)*cos(i*1.044),a[1]+.949*cos(u),a[2]+.949*sin(u)*sin(i*1.044)];
       for(let j=0;j<20;j++)pole(f,p(j*PI/10),p((j+1)*PI/10),.029,i%2?lemon:brass,i%2?lit:metal,5)
     }
     m.disc(x,1.783,-1.119,.271,.407,lemon,lit,12);
     box(x,-1.119,1.949,1.949,.801,2.81,'sphere');
     m.disc(x,.234,2.319,.534,.456,0xb5c4cc,stone,14);
     f.disc(x,.49,2.319,.496,.086,s>0?blue:jade,wool,17);
     box(x,2.319,1.078,1.078,0,.534,'seat');
     for(let j=0;j<2;j++)spray(x+s*(.91+j*.809),-3.411,.963,jade,5);
     watch(x,1.145,s>0?[x,1.341,2.02]:[x,1.292,2.012],[0,h,z],s>0?'东座 · 看星盘':'西座 · 看星盘',[s*3.297,2.271,2.856])
   }
   // Crenellated brass dial and a small polar pointer on the paving.
   for(let j=0;j<48;j++){
     const a=j*tau/48;
     f.panel(3.806*sin(a),.012,z+.521+3.19*cos(a),j%6?.041:.087,.017,j%6?.134:.349,j%6?brass:lemon,j%6?metal:lit,0,[0,a,0])
   }
   for(let j=0;j<2;j++)ring(f,0,.016,z+.892,3.029+j*.091,.023,j?blue:brass,metal,52);
   // The partial path is one indexed strip. Revealing the next link
   // needs no reallocation and never alters a shared material.
   const path=moving('星帆轨迹',0,0,0,q=>{
     for(let i=0;i<6;i++){
       const [u,v]=stars[i],[a,b]=stars[i+1],ang=atan2(b-v,a-u),du=-sin(ang)*.018,dv=cos(ang)*.018;
       q.face(xyz(u+du,v+dv,.056),xyz(a+du,b+dv,.056),xyz(a-du,b-dv,.056),xyz(u-du,v-dv,.056),lemon,lit)
     }
   });
   const trace=path.children[0].geometry;
   const finder=moving('测星环',0,0,0,q=>{
     q.hoop(0,0,0,.264,.026,cyan,lit,'z',22);
     for(let s of sides){q.panel(s*.306,0,0,.218,.025,.031,cyan,lit);q.panel(0,s*.306,0,.025,.218,.031,cyan,lit)}
   });
   const next=moving('引航星',0,0,0,q=>q.hoop(0,0,0,.188,.031,lemon,lit,'z',17));
   next.rotation.x=finder.rotation.x=-t;
   function set(i,x,y){
     trace.setDrawRange(0,max(0,(i-1)*6));finder.position.set(...xyz(x,y,.086));
     next.visible=finder.visible=i<7;if(i<7)next.position.set(...xyz(...stars[i],.079))
   }
   set(0,0,0);
   function play(guest=null){
     let x,y,n;
     const reset=()=>{x=y=n=0;set(n,x,y);status()};
     function status(){
       Trips.status(n===7?'星帆已升起':'校准航标星　'+n+' / 7',n===7?'循着帆影海角的星光回家。Q 重连。':'摇杆或 WASD 移动青环，套住金色航标后按空格连星。',n/7)
     }
     function link(){
       if(n===7)return;
       if(hypot(stars[n][0]-x,stars[n][1]-y)>.266){Trips.status(null,'移近金环中心，再按一次。');return}
       [x,y]=stars[n++];set(n,x,y);status()
     }
     const s={kind:'rest9',title,pad:true,spin:()=>{},enter:reset,buttons:[['Space','连星',link,'main'],...controls(reset)],
       tick(dt,a){
         if(n===7)return;
         x+=a.h*dt*1.748;y+=a.v*dt*1.748;
         const d=max(1,hypot(x,y)/2.16);x/=d;y/=d;set(n,x,y);
         next.scale.setScalar(1.01+.198*sin(this.t*4.72))
       },lens:()=>{
         const d=min(8.44,max(6.763,3.618*innerHeight/innerWidth));
         aim(xyz(0,0,d),xyz(0,0,0),field(6.274,6.44,d,54))
       },free(){if(n<7)set(0,0,0)}};
     PicnicLink10.share(idx,s,guest,()=>({leg:n,x,y,closed:+(n===7)}),p=>{
        if(!integer(p.leg,0,7)||!bounded(p.x,2.17)||!bounded(p.y,2.17))return false;
        n=p.leg;x=p.x;y=p.y;set(n,x,y);status();return true
     })
   }
   action(0,.774,'转动寻星环 · 连出星帆',play);
   view('stars',[1.366,3.798,4.418],[0,h,z],53);
   view('garden',[-6.318,2.074,5.47],[0,1.526,z],59)
 }
 function maze(){
   const y=1.042,z=-1.633,W=3.283,D=2.247,R=.153;
   const gates=[[-.852,.698,4.862,.173],[.852,-.698,4.862,.173]];
   const goal=[-2.473,-1.527],start=[-2.563,1.518],beacons=[[2.428,1.482],[-2.41,-.051],[2.381,-1.507],goal];
   // Timber trestle with paired hand wheels. A fixed collision envelope
   // includes the lowest corner and the full excursion of the tilt deck.
   for(let s of sides){
     for(let k of sides){
       const a=[s*2.684,0,z+k*1.727],b=[s*1.843,.939,z+k*.957];
       pole(m,a,b,.15,bark,ipe,6);pole(far,a,b,.161,wood,plain,4)
     }
     m.panel(0,.48,z+s*1.352,5.316,.161,.117,wood,oak);
     f.hoop(s*3.637,.931,z,.463,.053,brass,metal,'x',19);
     for(let i=0;i<6;i++)pole(f,[s*3.637,.931,z],[s*3.637,.931+.45*cos(i*PI/3),z+.45*sin(i*PI/3)],.032,sea,plain)
     pole(f,[s*2.36,.922,z],[s*3.824,.921,z],.073,ink,metal,9)
   }
   box(0,z,7.608,4.914,0,1.958,'maze');
   // Swivel drum sunk between the legs. The stop collars limit travel.
   m.disc(0,.554,z,.676,.35,brass,metal,14);
   f.disc(0,.827,z,.381,.163,bark,ipe,12);
   // The stable skirt gives the game a silhouette before the moving rails
   // enter the close range; it never intersects the tilting surface.
   m.panel(0,.322,z,5.71,.196,3.21,sea,ipe);
   far.panel(0,.791,z,6.848,.493,4.731,sea);
   const walls=[...gates,[0,D+.081,2*W+.32,.162],[0,-D-.081,2*W+.32,.162],
     [W+.081,0,.162,2*D],[-W-.081,0,.162,2*D]];
   // Low bench table apron, with a turned wheel on each side.
   for(let i=-8;i<=8;i++)for(const s of sides)f.panel(i*.311,.332,z+s*1.617,.142,.092,.028,i%3?cream:lemon,i%3?plain:lit);
   const board=moving('海角 · 港汊迷宫',0,y,z,q=>{
     q.panel(0,-.082,0,2*W+.33,.155,2*D+.361,wood);
     q.panel(0,-.009,0,2*W,.019,2*D,0x2d8193);
     for(let [i,[x,v,w,d]] of walls.entries()){
       q.panel(x,.102,v,w,.209,d,i<2?apricot:cream);
       q.panel(x,.215,v,w-.032,.037,d-.021,i<2?coral:brass)
     }
     for(let [i,[x,v]] of beacons.entries()){
       ring(q,x,.013,v,.363,.065,i===3?lemon:ivory);
       for(let j=0;j<=i;j++)q.disc(x+.105*(j-i/2),.026,v,.038,.027,cream,plain,6)
     }
     ring(q,start[0],.014,start[1],.32,.027,coral);
     for(let j=-3;j<=3;j++){
       const x=j*.56;
       for(let k=-1;k<=1;k++)for(let t=0;t<4;t++){
         const p=j=>[x+j*.092,.015,k*1.437+.046*sin(j*1.571)];
         pole(q,p(t),p(t+1),.012,cyan,plain,4)
       }
     }
   });
   const ball=moving('滚珠',start[0],R,start[1],q=>{
     q.bulb(0,0,0,R,R,R,0xfa7041);
     q.hoop(0,0,0,R,.014,cream,plain,'y',16);
     q.hoop(0,0,0,R,.014,lemon,plain,'x',16)
   },board);
   const light=moving('下一站',0,.023,0,q=>ring(q,0,0,0,.414,.069,lemon,lit,25),board);
   const wind=[];
   for(let s of sides){
     // Two canopied toy windmills echo the masts by Coral Harbour.
     const x=s*9.339,v=-2.914;
     m.disc(x,.18,v,1.718,.345,0xd8c3a5,stone,15);
     discBody(x,v,1.729,0,.358,'plinth');
     const p=(i,h,r)=>[x+r*sin(i*PI/5),h,v+r*cos(i*PI/5)];
     for(let j=0;j<10;j++){
       for(let q of [m,far]){
         q.face(p(j,.306,1.092),p(j+1,.306,1.092),p(j+1,4.103,.67),p(j,4.103,.67),q===m?cream:ivory,q===m?stone:plain);
         q.face(p(j,4.094,.966),p(j+1,4.094,.966),[x,5.109,v],[x,5.109,v],s<0?coral:sea);
       }
     }
     for(let i=0;i<4;i++)discBody(x,v,1.104-i*.107,.324+.951*i,1.287+.951*i,'mill',5);
     box(x,v,1.912,1.923,4.093,5.114,'roof');
     for(let j=0;j<4;j++){
        const a=j*PI/2+.446;
        far.panel(x+.971*cos(a),3.184+.971*sin(a),v+1.334,1.967,.33,.17,ivory,plain,0,[0,0,a])
     }
     const center=[x,3.184,v+1.334];
     pole(m,[x,3.184,v+.491],center,.155,ink,metal,8);
     for(let k of [0,1])f.panel(x,1.138+k*.764,v+1.015,.421,.544,.173,k?blue:bark,ipe);
     for(let j=0;j<8;j++){
        const a=j*PI/4;
        const v0=[x+.885*sin(a),2.119,v+.885*cos(a)];
        const v1=[x+.997*sin(a),2.119,v+.997*cos(a)];
        pole(f,v0,v1,.082,j%3?brass:lemon,j%3?metal:lit,6)
      }
      for(let j=0;j<4;j++){
        const a=j*PI/2;
        const p=(u,vv,w)=>[x+u*cos(a)+w*sin(a),vv,v-u*sin(a)+w*cos(a)];
        const n=p(0,1.272,1.044);
        f.panel(...n,.437,.613,.064,sea,ipe,0,[0,a,0]);
        for(let t of sides)f.panel(...p(.121*t,1.272,1.088),.173,.483,.027,lemon,lit,0,[0,a,0]);
        f.panel(...p(0,1.263,1.121),.429,.047,.03,bark,ipe,0,[0,a,0])
      }
          const rotor=moving('四叶风车',...center,q=>{
       for(let j=0;j<4;j++){
         const a=j*PI/2,P=(r,b,h)=>[r*cos(a)-b*sin(a),r*sin(a)+b*cos(a),h];
         pole(q,P(0,0,0),P(2.067,0,0),.039,bark);
         q.face(P(.371,0,0),P(1.978,0,0),P(1.772,.619,.136),P(.919,.286,.188),j%2?cream:s<0?coral:jade);
         for(let t=0;t<3;t++)pole(q,P(1.287+t*.224,0,.031),P(1.287+t*.224,.46,.141),.017,brass)
       }
       pole(q,[0,0,-.036],[0,0,.251],.178,apricot,plain,12)
     });
     wind.push(rotor);box(x,v+1.292,4.247,.54,1.017,5.324,'sails');
     for(let j=0;j<7;j++){
        const a=j*PI/7+.213,b=a+.389;
        const A=[x+2.361*cos(a),0,v-2.361*sin(a)],B=[x+2.361*cos(b),0,v-2.361*sin(b)];
        const u=(A[0]+B[0])/2,w=(A[2]+B[2])/2;
        solid(m,u,0,w,.936,.326,.425,j%2?0xcd9a65:0xcdb49a,stone,'flowerbox',atan2(A[2]-B[2],B[0]-A[0]));
        for(let k=0;k<3;k++){
           const t=j*4+k,r=.196*sin(t),h=.718+.196*cos(t);
           pole(f,[u,.234,w],[u+r,h,w],.014,pine,plain,4);
           for(let l=0;l<5;l++){
              const a=l*tau/5;
              f.face([u+r,h,w],[u+r+.081*cos(a-.471),h+.088,w+.081*sin(a-.471)],[u+r+.159*cos(a),h+.123,w+.159*sin(a)],[u+r+.081*cos(a+.471),h+.088,w+.081*sin(a+.471)],j%2?ivory:coral)
           }
        }
     }
     for(let j=-2;j<=2;j++){
       const u=x+1.449*j,r=v+3.192+.62*cos(j*1.35);
       spray(u,r,1.127,j%2?coral:lemon,6)
     }
     seat(s*8.711,5.507,4.392,s<0?coral:sea,PI-s*.401);
     watch(s*8.035,3.927,[s*8.539,1.263,5.293],[s*8.617,2.766,v+1.163],s<0?'红帆长椅 · 看风车':'青帆长椅 · 看风车',[s*4.716,2.025,3.441]);
     for(let i=0;i<3;i++)stake((4.761+i*3.941)*s,2.464+.148*i,.821,lemon);
     for(let i=0;i<2;i++)spray(s*(4.824+i*1.346),-5.716,.961,ivory,6)
   }
   let complete=false;
   ctx.tick((t,dt)=>wind.forEach((a,j)=>{a.rotation.z=(a.rotation.z+dt*(complete?1.941:.29)*(j?1:-1))%tau}));
   let best=Infinity;
   function play(guest=null){
     let x,v,dx,dv,tx,tz,i,elapsed,running;
     function pose(){
       board.rotation.set(tx,0,tz);ball.position.set(x,R+.013,v);
       light.visible=i<4;
       if(i<4)light.position.set(beacons[i][0],.023,beacons[i][1])
     }
     function status(){
        Trips.status(complete?'抵港 · '+elapsed.toFixed(1)+' 秒':'经过航标 '+i+' / 4　'+elapsed.toFixed(1)+' 秒',
         complete?'风车加速了！本次最快 '+best.toFixed(1)+' 秒 · Q 重玩':'A / D 管左右，W / S 管前后。两人分工或一人摇杆，按金圈顺序滚过四站。',i/4)
     }
     function reset(){
        [x,v]=start;dx=dv=tx=tz=i=elapsed=0;running=complete=false;
        ball.rotation.set(0,0,0);pose();status()
     }
     function step(dt,a){
        tx=L(tx,-a.v*.119,1-exp(-dt*10));tz=L(tz,-a.h*.119,1-exp(-dt*10));
        // Rolling sphere, solid-body inertia 2mr²/5. Keep a short substep
        // even during slow frames, with rounded rectangle end contacts.
        dx=(dx-7.007*sin(tz)*dt)*exp(-.581*dt);
        dv=(dv+7.007*sin(tx)*dt)*exp(-.581*dt);
        x+=dx*dt;v+=dv*dt;
        for(let [u,w,l,d] of walls){
          const A=x-clampN(x,u-l/2,u+l/2),B=v-clampN(v,w-d/2,w+d/2),gap=hypot(A,B);
          if(gap>=R||gap<1e-7)continue;
          const s=A/gap,t=B/gap,speed=min(0,s*dx+t*dv);
          x+=s*(R-gap);v+=t*(R-gap);dx-=1.35*s*speed;dv-=1.35*t*speed
        }
        ball.rotation.x+=dv*dt/R;ball.rotation.z-=dx*dt/R;
        elapsed+=dt;
        if(hypot(x-beacons[i][0],v-beacons[i][1])<.368){
           i++;
           if(i===4){complete=true;best=min(best,elapsed)}
        }
     }
     const s={kind:'rest9',title,pad:true,spin:()=>{},buttons:controls(reset),enter:reset,
       tick(dt,a){
         if(abs(a.h)+abs(a.v)>.024)running=true;
         if(!running||complete)return;
         const n=ceil(dt/.012);
         for(let j=0;j<n&&!complete;j++)step(dt/n,a);
         pose();status()
       },
       lens:()=>{
         const d=max(7.074,min(10.781,5.272*innerHeight/innerWidth));
         aim([0,y+d*.96,z+d*.28],[0,y,z],field(8.035,6.714,d,51))
       },free(){board.rotation.set(0,0,0)}};
     PicnicLink10.share(idx,s,guest,()=>({
         x,z:v,u:dx,v:dv,leg:i,r:tx,d:tz,hold:+running,age:elapsed,closed:+complete
     }),p=>{
        if(!integer(p.leg,0,4)||!bounded(p.x,W)||!bounded(p.z,D)||!bounded(p.u,9)||!bounded(p.v,9)||
           !bounded(p.r,.12)||!bounded(p.d,.12)||!bounded(p.age,1e6))return false;
        ball.rotation.x+=(p.z-v)/R;ball.rotation.z-=(p.x-x)/R;
        x=p.x;v=p.z;dx=p.u;dv=p.v;tx=p.r;tz=p.d;i=p.leg;elapsed=p.age;running=!!p.hold;complete=i===4;
        if(complete)best=min(best,elapsed);
        pose();status();return true
     })
   }
   light.position.set(beacons[0][0],.023,beacons[0][1]);
   action(0,2.038,'双人倾斜 · 滚珠入港',play);
   view('board',[5.442,4.216,5.887],[0,.95,z],54);
   view('mills',[-10.158,6.513,13.285],[0,1.288,-1.571],71)
 }
 const design=[picnic,theatre,toss,stars,maze][idx];
 design();
 return {title,desc,surface,actions,views}
}
