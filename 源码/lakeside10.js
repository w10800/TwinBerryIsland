// 星湾里 · the two south courts, the dining terrace and the lake observatory.
// Keep all new points on the existing mainland; no changed survey or ship route.
const Lakeside10=(()=>{
 const reservations=[[794,-827,832,-790],[845,-829,880,-790],[769,-874,810,-828],[869,-877,907,-824],[784,-840,889,-810],[796,-862,889,-849]];
 const reserved=(x,z,pad=0)=>reservations.some(([a,b,c,d])=>x>=a-pad&&z>=b-pad&&x<=c+pad&&z<=d+pad);
 const {model,group,phong,plain,brushed,oak,ipe,wool,travertine,softGlass,shadedGlass,hash,lerp}=R8;
 const root=group('星湾里 · 南岸四庭',R8.root);
 const H=1.841,D=4.44,F=H+D,G=F+D;
 const chalk=0xece6d6,sand=0xd4c3ab,teak=0xc69c73,gun=0x3c4848,sage=0x527970,bronze=0x937450,gold=0xd9b684,milk=0xffe7b9,clay=0xb9745c;
 const glow=phong('绢灯罩',0xffffff,28,0x353329,{vertexColors:true});
 const glaze=phong('手工釉面',0xffffff,86,0x8b948a,{vertexColors:true});
 const clayTile=R8.finish('岸边磨石',islandTextures.stone,[.24,.26,.24],3.21,.057,46,0x363229,.85);
 const stoneShader=clayTile.onBeforeCompile;
 clayTile.onBeforeCompile=sh=>{
   stoneShader(sh);sh.uniforms.sunsetS=nightMix;
   sh.fragmentShader='uniform float sunsetS;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 pS=millP.xz/vec2(1.15,.78);
     pS.x+=.5*mod(floor(pS.y),2.);
     float saltS=fract(sin(dot(floor(pS),vec2(.837,1.17)))*391.8);
     vec2 seamsS=abs(fract(pS+.5)-.5);
     float seamS=1.-smoothstep(.0,.006+min(.012,fwidth(pS.x)),min(seamsS.x,seamsS.y));
     outgoingLight+=diffuseColor.rgb*vec3(1.,.558,.283)*(.12+.42*exp(-.39*abs(length(millP.xz)-3.26)))*sunsetS;
     outgoingLight*=mix(1.,(.957+.09*saltS)*(1.-seamS*.24*(1.-smoothstep(.01,.062,fwidth(pS.x)))),abs(normalize(millN).y));
     #include <opaque_fragment>`)
 };
 detailCallbacks.push(()=>{glow.emissive.setRGB(1.53,.806,.361).multiplyScalar(.21+nightMix.value);glaze.emissive.setRGB(.113,.062,.021).multiplyScalar(nightMix.value)});
 const ring=(n,fn)=>Array.from({length:n},(_,i)=>fn(TAU*i/n,i));
 const edges=(arr,fn)=>arr.forEach((a,i)=>fn(a,arr[(i+1)%arr.length],i));
 const at=([x,z],y)=>[x,y,z],part=(a,b,f)=>[lerp(a[0],b[0],f),lerp(a[1],b[1],f)];
 function band(m,a,b,y,t,c,mat=plain){
  m.face(at(a,y),at(b,y),at(b,t),at(a,t),c,mat)
 }
 function beam(m,a,b,y,h,w,c,mat=brushed){
   m.panel((a[0]+b[0])*.5,y,(a[1]+b[1])*.5,w,h,hypot(b[1]-a[1],b[0]-a[0])+.014,c,mat,0,[0,Math.atan2(b[0]-a[0],b[1]-a[1]),0])
 }
 function plate(m,points,x,y,z,h,c,t=clayTile,side=chalk){
   edges(points,(a,b)=>{
    m.face([x,y,z],at(b,y),at(a,y),[x,y,z],c,t);
    m.face([x,y-h,z],at(a,y-h),at(b,y-h),[x,y-h,z],teak,oak);
    band(m,a,b,y-h,y,side,travertine)
   })
 }
 const rounded=(x,z,w,d,r)=>ring(36,(t,i)=>{
    const f=Math.floor(i/9),a=PI/2*(f+(i%9)/8);
    return [x+(f===0||f===3?1:-1)*(w*.5-r)+r*cos(a),z+(f<2?1:-1)*(d*.5-r)+r*sin(a)]
 });
 function building(name,x,z){
   const zone=group(name,root,x,0,z),far=group(name+' · 外廊',zone),near=group(name+' · 内作',zone);
   R8.visibility(zone,x,7,z,478);R8.visibility(near,x,5,z,name.includes('步道')?79:47);
   const m=model(far),q=model(near),wall=(u,v,w,d,b,t,a=0,k='shore10')=>block(x+u,z+v,w,d,a/rad,b,t,k);
   const floor=(u,v,w,d,y,h=.33,a=0)=>wall(u,v,w,d,y-h,y,a,'slab');
   function edge(a,b,w,y,t){wall((a[0]+b[0])/2,(a[1]+b[1])/2,w,hypot(a[0]-b[0],a[1]-b[1])+.026,y,t,Math.atan2(b[0]-a[0],b[1]-a[1]))}
   function rail(a,b,y,solid=true){
    if(solid)edge(a,b,.082,y-.02,y+1.167);
    band(m,a,b,y+.107,y+1.118,0xa7c1c7,shadedGlass);
    beam(m,a,b,y+.068,.108,.097,bronze);beam(m,a,b,y+1.139,.058,.066,gold);
    let n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/2.159);
    for(let j=0;j<=n;j++){
     let [u,v]=part(a,b,j/n);q.panel(u,y+.589,v,.043,1.14,.047,bronze,brushed)
    }
   }
   function panel(x,z,w,d,y,h,c,t=travertine,r=0){m.panel(x,y+h/2,z,w,h,d,c,t,r);wall(x,z,w,d,y,y+h)}
   function terrace(w,d,y,r=1,h=.36,u=0,v=0,t=clayTile,c=sand){
    plate(m,rounded(u,v,w,d,r),u,y,v,h,c,t);
    floor(u,v,w,d-2*r,y,h);
    for(let s of [-1,1])for(let j=0;j<4;j++){
      const f=(j+.5)/4;
      floor(u,v+s*(d/2-r+f*r),w-2*r*(1-sqrt(1-f*f)),r/4+.012,y,h)
    }
   }
   const act=(u,y,v,r,label,go,test=null)=>R8.action(x+u,y,z+v,r,label,go,()=>abs(P.y-y)<1.12&&(!test||test(P.x-x,P.z-z)));
   function label(x,y,z,angle,title,word,w=2.64,c=gun){
     q.panel(x,y,z,w,.687,.083,c,brushed,.035,[0,angle,0]);
     if(title==='今 日 定 食'||title==='游 船 登 记'||title==='山 泉 补 水'||title==='更 衣 区'||title==='苇 影 观 鸟 屋'||title==='观 鸟 台'){
       let top=title==='今 日 定 食'?H+6.132:title==='游 船 登 记'||title==='山 泉 补 水'||title==='更 衣 区'?H+6.232:F-.386;
       for(let s of [-1,1])q.panel(x+s*w*.342*cos(angle),(top+y)/2,z-s*w*.342*sin(angle),.017,top-y,.017,gold,brushed)
     }
     q.panel(x,y+.343,z,w-.087,.022,.104,gold,glow,0,[0,angle,0]);
     const p=R8.canvasTexture(576,144,ctx=>{
       ctx.fillStyle='#f9ebd1';ctx.textAlign='center';
       ctx.font='500 55px "Songti SC",serif';ctx.fillText(title,288,73,533);
       ctx.fillStyle='#dfc29b';ctx.font='22px Georgia,sans-serif';ctx.fillText(word,288,116,531)
     },title);
     R8.printOn(near,p,x+.054*sin(angle),y,z+.054*cos(angle),w-.07,.657,angle)
   }
   return {zone,near,m,q,x,z,wall,floor,edge,panel,rail,terrace,act,label,finish:()=>{m.end();q.end()}}
 }
 // 24 risers. Linked flights have rails only on their long sides.
 function stairs(B,x,z,y,s=-1){
   const {m,q,floor,wall}=B;
   for(let i=0;i<24;i++){
     let v=z+s*(i+.5)*.4,t=y+(i+1)*D/24;
     m.panel(x,t-.104,v,2.38,.207,.398,0xc8b29b,travertine);
     q.panel(x,t-.046,v-.182*s,2.356,.044,.029,gold,glow);
     floor(x,v,2.38,.403,t,.259);
     for(let sign of [-1,1]){
       const u=x+sign*1.142;
       wall(u,v,.092,.409,t-.206,t+1.149);
       if(i%3===0)q.panel(u,t+.534,v,.055,1.202,.055,bronze,brushed)
     }
   }
   for(let side of [-1,1]){
     let u=x+side*1.142;
     for(let h of [-.223,.516,1.141])m.pole([u,y+h,z],[u,y+h+D,z+9.6*s],h<0?.107:h>1?.055:.019,h>0?bronze:gun,brushed,8);
     m.face([u,y+.044,z],[u,y+1.116,z],[u,y+D+1.116,z+9.6*s],[u,y+D+.044,z+9.6*s],0xb1bfc3,softGlass)
   }
 }
 function pendant(q,x,t,z,l,r=.24){
   q.panel(x,t-l*.5,z,.019,l,.019,bronze,brushed);
   const pts=[[.36,-.72],[.94,-.54],[1,-.13],[.89,.31],[.33,.65]];
   const g=new T.LatheGeometry(pts.map(([a,b])=>new T.Vector2(a,b)),13);
   q.primitive(g,x,t-l,z,r,1.64*r,r,milk,glow);g.dispose();
   for(let s of [-1,1])q.disc(x,t-l+s*1.109*r,z,r*.413,.051,bronze,brushed,12)
 }
 function shrubs(q,x,y,z,h,n=12,r=.64){
   for(let i=0;i<n;i++){
     const a=i*2.399+x+z,d=r*(.41+.59*hash(x+i,z)),l=h*(.719+.47*hash(x,z+i)),w=.13*r;
     const c=[0x699355,0x406543,0x95a962,0x396650][i%4];
     const p=(j,s)=>{
       const f=j/4,b=w*(.02+sin(PI*f))*s;
       return [x+d*cos(a)*f+b*sin(a),y+l*f*(1.94-f*1.39)-.37*abs(b),z+d*sin(a)*f-b*cos(a)]
     };
     for(let j=0;j<4;j++)for(let s of [-1,1])q.face(p(j,s),p(j,0),p(j+1,0),p(j+1,s),s===1?c:0x5d8557)
   }
 }
 function planter(B,x,z,y,w,d,c=sand){
   const {q,m,wall}=B;
   m.panel(x,y+.281,z,w,.562,d,c,travertine);
   q.panel(x,y+.547,z,w+.029,.061,d+.029,bronze,brushed);
   q.panel(x,y+.585,z,w-.079,.033,d-.079,0x46372e);
   let n=Math.ceil(max(w,d)/.68);
   for(let i=0;i<n;i++){
     let f=(i+.5)/n-.5,u=x+(w>d?w*f:0),v=z+(w>d?0:d*f);
     shrubs(q,u,y+.59,v,1.38+.603*hash(i,x),8,.611);
     for(let j=0;j<3;j++)q.primitive(stoneG,u+.203*cos(i+j),y+1.18+.148*sin(j),v+.215*sin(j+i),.062,.092,.057,j?0xf1dab9:0xedab81)
   }
   wall(x,z,w,d,y,y+.826)
 }
 function curtain(B,a,b,y,h,kind=0){
   const {edge,m,q}=B,span=hypot(a[0]-b[0],a[1]-b[1]),n=Math.ceil(span/(kind?.295:1.604));
   if(kind!==2)band(m,a,b,y,y+h,0xb5cdd2,shadedGlass);
   edge(a,b,kind?.202:.086,y,y+h);
   for(let i=0;i<=n;i++){
     let [x,z]=part(a,b,i/n);m.panel(x,y+h/2,z,kind?.109:.072,h,kind?.197:.072,kind?teak:bronze,kind?oak:brushed,0,[0,kind?.415:0,0])
   }
   beam(m,a,b,y+.072,.128,.118,bronze);
   beam(q,a,b,y+h-.081,.115,.133,gold,brushed);
   if(!kind)beam(q,a,b,y+1.158,.022,.083,gold)
 }
 function bench(B,x,y,z,w=2.18,c=0x66948e){
   let {q,wall}=B;
   for(let s of [-1,1]){
    q.panel(x+s*w*.39,y+.19,z,.076,.386,.63,bronze,brushed);
    q.panel(x+s*w*.376,y+.72,z+.328,.046,.661,.065,gold,brushed)
   }
   q.panel(x,y+.368,z,w,.13,.771,teak,ipe);
   q.panel(x,y+.491,z,w-.042,.151,.743,c,wool,.073);
   for(let j=0;j<4;j++)q.panel(x,y+.684+j*.109,z+.384,w,.087,.081,teak,ipe,0,[-.155,0,0]);
   wall(x,z,w,.842,y,y+1.09)
 }
 function vaseGeom(type){
   const [belly,neck,height]=[[.451,.171,1.18],[.536,.326,.72],[.488,.304,.979],[.391,.125,1.36]][type];
   const profile=[[.075,.015],[.24,.015],[.257,.059],[belly*.946,.293],[belly,.51],[belly*.912,.667],[neck,.874],[neck,.956],[neck+.045,.984],[neck+.035,1],[neck-.015,1],[neck-.034,.948],[neck-.024,.879],[belly*.836,.651],[belly-.039,.483],[belly*.791,.266],[.184,.141],[0,.141]];
   const curve=new T.CatmullRomCurve3(profile.map(([r,y])=>new V(r,y*height,0)));
   return new T.LatheGeometry(curve.getPoints(24).map(p=>new T.Vector2(p.x,p.y)),18)
 }
 const tableware=[0x265c5d,0xc58752,0xb2c9bb,0xf4e4bd],wares=[0,1,2,3].map(t=>vaseGeom(t,false));
 function vase(q,x,y,z,type,s,c=tableware[type]){
   q.primitive(wares[type],x,y,z,s,s,s,c,glaze);
   q.disc(x,y+.027*s,z,.262*s,.041*s,gold,brushed,14)
 }
 // The studio grows narrower at each landing. Open arcades run across its
 // south front and the eastern entry, with two exterior stone stairways.
 const ware=building('星湾玻璃工坊',812,-807);
 function studio(){
   const {m,q,wall,edge,terrace,rail,label,act}=ware;
   terrace(26.9,19.5,H,2.516,.433);
   for(let i=0;i<3;i++){
     const y=H+D*i,w=8.82-i*1.227,d=6.368-.73*i;
     if(i){
       terrace(i===1?19.78:17,15.09,y,2,.413);
       let u=i===1?-11.04:10.75,v=i===1?-6.156:6.136;
       terrace(i===1?4.638:6.061,2.851,y+.012,.245,.353,i===1?-10.298:9.693,v);
       rail([-7.74,-7.418],[7.69,-7.418],y);rail([-7.65,7.41],[7.68,7.41],y);
       const half=i===1?9.743:8.362;
       for(let s of [-1,1]){
         const a=i===1&&s<0?-4.654:i===1? -4.66:-5.751;
         const b=i===2&&s>0?4.665:5.651;
         rail([s*half,a],[s*half,b],y);
       }
       let outside=i===1?-12.56:12.64;
       rail([outside,v-1.32],[outside,v+1.32],y);
       rail([outside,v+Math.sign(v)*1.302],[Math.sign(outside)*7.673,v+Math.sign(v)*1.302],y);
       if(i===1){
         terrace(4.672,2.868,y,.229,.368,10.249,-6.166);
         rail([12.52,-7.471],[12.52,-4.891],y);
         rail([12.52,-7.471],[7.689,-7.471],y)
       }
     }
     const r=w/3;
     for(let s of [-1,1]){
       const z=s*d;
       for(let j=-1;j<=1;j++){
         const x=2*r*j;
         let path=[];
         for(let k=0;k<=20;k++){
           const a=PI*k/20,xx=x+(r-.222)*cos(a),h=y+2.188+1.585*sin(a);
           path.push([xx,h,z+.227*s]);
           if(k===0)continue;
           let A=path[k-1],B=path[k];
           for(let v of [z-.221,z+.221]){
             m.face([A[0],A[1],v],[B[0],B[1],v],[B[0],y+4.053,v],[A[0],y+4.053,v],i===2?sand:chalk,travertine)
           }
           m.face([A[0],A[1],z-.221],[B[0],B[1],z-.221],[B[0],B[1],z+.221],[A[0],A[1],z+.221],teak,oak)
         }
         q.pipe(path,.035,gold,brushed,5,20);if(!j)m.pipe(path.map(([x,y,z])=>[x,y,z+s*.032]),.023,milk,glow,4,16);
         if(j!==0){
           const sill=i===2?1.154:i===1?.895:1.013;
           const filled=(i===0&&s<0)||(i===2&&j===s);
           const solid=filled?3.792:sill;
           ware.panel(x,z-.06*s,2*r-.427,.297,y,solid,i===1?0xd6c7ab:chalk);
           m.panel(x,y+solid-.077,z+.097*s,2*r-.413,.112,.183,teak,oak);
           if(!filled)curtain(ware,[x-r+.219,z-.236*s],[x+r-.219,z-.236*s],y+sill,3.234-sill);
           else for(let qn=0;qn<11;qn++)m.panel(x+(qn-5)*(r-.392)/5,y+1.83,z+.113*s,.067,2.619-.045*(qn-5)**2,.075,0xb09271,oak);

           for(let u of [-1,1])pendant(q,x+u*.613,y+3.914,z-.859*s,u===1?1.367:1.669,.184)
         }
       }
       for(let j of [-3,-1,1,3]){
         ware.panel(j*r,z,.451,.48,y,4.042,i===1?0xd6c5ac:chalk);
         m.panel(j*r,y+.211,z,.501,.41,.528,i===2?bronze:0xc39a7b,travertine);
         q.panel(j*r,y+2.131,z,.492,.089,.522,gold,brushed)
       }
       const offset=i?1.164:1.969;
       for(let a of [-1,1]){
        const len=d-offset,mid=a*(d+offset)/2;
        if(a<0||i===1){
         ware.panel(s*w,mid,.313,len,y,3.887,s<0?0xc4b49c:0xd7c7ac);
         for(let u=0;u<7;u++)m.panel(s*(w+.167),y+1.991,mid+(u-3)*len/8,.063,3.49,.058,bronze,brushed)
        }else{
         ware.panel(s*w,mid,.237,len,y,.935,sand);
         curtain(ware,[s*w,a*d],[s*w,a*offset],y+.935,3.096,0)
        }
        ware.panel(s*w,a*offset,.329,.344,y,4.023,sand)
       }
       m.panel(s*w,y+3.631,0,.34,.778,2*offset,clay,travertine);
       if(i<2&&s<0)label(s*w-.179,y+3.546,0,-PI/2,'星 湾 玻 璃 工 坊','G L A S S    S T U D I O',2.194)
     }
     m.panel(0,y+3.969,0,w*2+.275,.107,d*2+.262,0xa78e70,oak);
     for(let s of [-1,1]){
       m.panel(0,y+4.008,s*(d+.275),2*w+.414,.069,.086,milk,glow);
       m.panel(0,y+3.932,s*(d+.23),2*w+.457,.083,.07,bronze,brushed)
     }
   }
   // Lantern roof with a pitched ceramic perimeter and a central ridge light.
   terrace(16,12.681,G+D,2.181,.407);
   for(let side of [-1,1]){
     const a=[-6.526,G+4.5,side*5.238],b=[6.526,G+4.5,side*5.238];
     m.face(a,b,[5.994,G+5.791,side*.762],[-5.994,G+5.791,side*.762],0x567a75,glaze);
     for(let j=-19;j<=19;j++)m.pole([j*.344,G+4.516,side*5.238],[j*.316,G+5.805,side*.762],.037,0x799390,brushed,6);
     m.panel(0,G+5.737,side*.729,12.049,.214,.117,gold,glow);
     m.face([6.526*side,G+4.45,-5.24],[6.526*side,G+4.45,5.24],[5.994*side,G+5.793,.764],[5.994*side,G+5.793,-.764],sage,brushed)
   }
   m.panel(0,G+5.866,0,12.4,.225,1.81,0x486d71,brushed);
   wall(0,0,13,10.29,G+4.402,G+5.978);
   stairs(ware,-11.04,4.8,H,-1);stairs(ware,10.75,-4.8,F,1);
   for(let [x,z,h] of [[-11.928,-6.986,F],[11.875,-6.997,F],[11.699,7.12,G],[9.361,7.119,G]]){
    m.disc(x,(h+H)/2,z,.132,h-H,bronze,brushed,14);
    q.disc(x,H+.251,z,.218,.502,sand,travertine,15);
    wall(x,z,.321,.321,H,h);
    for(let f of [-1,1])m.pole([x,h-1.235,z],[x+.662*f,h-.341,z],.062,gold,brushed,8)
   }
   m.panel(0,H+3.964,6.654,5.144,.123,.119,bronze,brushed);
   label(0,H+3.726,6.714,0,'星 湾 玻 璃 工 坊','G L A S S',3.011);
   label(9.009,H+3.601,0,PI/2,'星 湾 玻 璃 工 坊','G L A S S    S T U D I O',3.097);
   label(-11.04,F-.407,-4.675,0,'二 层   /   琉 璃 展','E X H I B I T I O N',2.22);
   label(10.741,G-.395,4.638,PI,'三 层   /   休 憩','L O U N G E',2.26);
   for(let i=0;i<3;i++){
    const y=H+i*D;
    for(let s of [-1,1]){
     const x=s*(5.36-i*.873);
     for(let f of [-1,1])if(!i||i===1&&f>0||i===2&&f<0)planter(ware,x,f*(6.948-i*.693),y,2.72,.695);
     if(i===0){
       let a=x-.36*s;
       for(let j=-1;j<=1;j++){
         let z=-3.55+j*.889;
         q.disc(a,y+.428,z,.379,.854,0xb69871,ipe,20);
         q.disc(a,y+.854,z,.391,.063,milk,glow,22);
         displaySample(q,a,y+.886,z,j+1+(s>0?3:0),.787)
       }
       wall(a,-3.55,.821,2.6,y,y+1.624)
     }else if(i===1){
       for(let f of [-1,1])for(let j=0;j<3;j++){
        const u=x+(j-1)*1.238,v=3.108*f,h=.618+j*.175;
        m.disc(u,y+h/2,v,.479,h,linenC,travertine,22);
        q.disc(u,y+h,v,.474,.058,gold,brushed,22);
        displaySample(q,u,y+h+.029,v,j+(s>0?3:0),f>0?1.35:1.062);
        wall(u,v,.877,.877,y,y+h+1.13)
       }
     }else{
       bench(ware,x,y,2.624,2.55,s<0?sage:clay);
       q.disc(x,y+.254,1.471,.482,.509,gold,brushed,20);
       q.disc(x,y+.534,1.471,.704,.06,chalk,travertine,28);
       vase(q,x,y+.566,1.471,1,.356);
       wall(x,1.471,1.238,1.238,y,y+.668)
     }
    }
   }
   act(2.79,F,1.861,2.255,'琉璃展 · 选择吹制色料',()=>Trips.pick('琉璃展 · 湖面取色','样品的螺纹由吹制时的转速决定。选择色料后，回到一层亲手吹制。',glassColors.map(([name],i)=>[name,'用于下一次吹制',()=>setColor(i),i===selected])));
   act(0,G,-4.739,2.4,'屋顶回廊 · 拍照',()=>Trips.snapshot('星湾玻璃工坊 · 三层回廊'));
   buildFurnace();
   for(let s of [-1,1]){
     bench(ware,4.887*s,H,3.37,2.421,0x597f7a);
     pendant(q,2.52*s,H+3.882,0,1.02,.29)
   }
   act(1.314,H,0,2.867,'琉璃 · 烘热与吹制',glassSession);
   ShoreStudio1042.glassworks(ware,[H,F,G],()=>glassColors.map(([name],i)=>[name,'用于下一次吹制',()=>setColor(i)]));
   ware.finish()
 }
 // A lathe-free, deforming glass gather. The air volume, heat, angular
 // momentum and accumulated twist jointly define the fluted pendant.
 const linenC=0xefe6d4;
 const glassColors=[
   ['孔雀蓝',0x007e98,0x79f7e5],['霞红',0xa71d43,0xffbc80],
   ['琥珀',0xc3580e,0xffda75],['青竹',0x167960,0xe1e88e],
   ['堇紫',0x552375,0xf89acc],['冰川',0x155c9f,0xb3eaff]
 ];
 let selected=0;
 let exhibited={hue:0,volume:.82,turns:1.93,sag:.042,twist:3.27};
 const glassStage=group('琉璃热作台',ware.near),kiln=group('回热窑',glassStage);
 const lampMaterial=phong('窑壁赤光',0xffc37d,49,0xa57534);
 const ember={value:.34},fireClock={value:0};
 const fireMat=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide});
 fireMat.customProgramCacheKey=()=>'glass10:reheat';
 fireMat.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,{heat10:ember,clock10:fireClock});
   sh.fragmentShader='uniform float heat10,clock10;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 p=(vUv-.5)*2.;
    float f=sin(clock10*7.+p.x*17.+p.y*25.)*.03+sin(clock10*4.+p.x*6.-p.y*13.)*.055;
    float d=clamp(1.-length(p)*.91+f,0.,1.);
    outgoingLight=mix(vec3(.54,.033,.003),vec3(2.1,.65,.068),smoothstep(.0,.7,d));
    outgoingLight=mix(outgoingLight,vec3(2.7,1.83,.63),smoothstep(.39,1.,d))*(.55+heat10*.71);
    #include <opaque_fragment>`)
 };
 fireMat.defines={USE_UV:1};
 function glassMat(){
   const m=phong('星湾 · 夹彩琉璃',0xffffff,110,0xb8dbde,{transparent:true,depthWrite:true,side:T.FrontSide});
   m.userData.islandLight=true;m.defines={USE_UV:1};
   const props={hot10:{value:0},body10:{value:new T.Color()},ribbon10:{value:new T.Color()},swirl10:{value:0},glassDusk10:nightMix};
   m.userData.hot=props;
   m.customProgramCacheKey=()=>'glass10:filigree';
   m.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,props);
    sh.fragmentShader='uniform float hot10,swirl10,glassDusk10; uniform vec3 body10,ribbon10;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 e=normalize(vViewPosition);
      float rim=1.-abs(dot(normal,e));
      vec3 v=inverseTransformDirection(reflect(-e,normal),viewMatrix);
      float f=pow(abs(rim),1.63);
      // Fused canes and trapped seed bubbles follow the actual surface UVs.
      float a=vUv.x*6.283185+swirl10*(vUv.y-.54)+.224*sin(vUv.y*11.+vUv.x*12.566);
      float wave=sin(a*5.+sin(15.*vUv.y)*.335);
      float large=smoothstep(.42,.88,wave);
      float trim=1.-smoothstep(.018,.089,abs(wave-.24));
      float lace=pow(abs(sin(a*6.+vUv.y*13.3)),29.);
      vec2 g=vUv*vec2(51.,17.);
      vec2 j=floor(g);
      float seed=fract(616.82*sin(dot(j,vec2(9.184,37.221))));
      float bubbles=(1.-smoothstep(.016,.047,distance(fract(g),vec2(.19+.62*seed,.44))))*step(.8,seed);
      float latitude=.56+.35*sin(3.14159*vUv.y);
      vec3 colorG=mix(body10*.79,ribbon10*.8,large*.67+lace*.14);
      colorG=mix(colorG,vec3(1.,.68,.22),trim*.88);
      colorG*=latitude*(.61+.26*rim+.34*max(.0,v.y));
      float honey=clamp(hot10*(.89+.103*cos(a*3.)+.24*vUv.y)+.06,0.,1.);
      vec3 furnace=mix(vec3(.77,.046,.004),vec3(2.44,.462,.012),smoothstep(.22,.78,honey));
      furnace=mix(furnace,vec3(2.239,1.463,.33),smoothstep(.71,1.,honey));
      float arch=pow(max(.0,v.z*.742+v.y*.344+v.x*.565),11.);
      float tile=abs(fract(atan(v.x,v.z)*2.68)-.5);
      float windows=(1.-smoothstep(.124,.17,tile))*smoothstep(-.161,.19,v.y)*(1.-smoothstep(.46,.669,v.y));
      float glint=pow(max(.0,dot(v,normalize(vec3(.36,.78,-.64)))),52.);
      float gloss=(.47*windows+.44*arch+glint)*(.99-.52*glassDusk10);
      vec3 cold=colorG+vec3(.27,.56,.74)*f+body10*.21*pow(max(0.,-v.y),6.);
      cold+=ribbon10*pow(.5+.5*sin(a*7.+vUv.y*16.),12.)*.095;
      outgoingLight=mix(cold,furnace*(.712+.241*large+.308*trim+.082*lace),smoothstep(.096,.94,honey));
      outgoingLight+=vec3(1.,.939,.861)*(gloss+.387*bubbles+.24*pow(f,4.))*(1.-.47*hot10);
      diffuseColor.a=clamp(.673+.184*large+.28*f+.213*trim+gloss+.26*hot10,.61,1.);
      #include <opaque_fragment>`)
   };
   return m
 }
 function shapeGlass(cols=64,rows=43){
   const mesh=new T.BufferGeometry(),index=[],coords=[];
   for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
    const id=i*(cols+1)+j;
    coords.push(j/cols,i/rows);
    if(i&&j){
      const a=id-cols-2,b=a+1,c=id,d=id-1;
      index.push(a,d,b,b,d,c)
    }
   }
   mesh.setIndex(index);mesh.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
   mesh.setAttribute('position',new T.BufferAttribute(new Float32Array((cols+1)*(rows+1)*3),3).setUsage(T.DynamicDrawUsage));
   mesh.userData.keepFloats=true;
   mesh.boundingSphere=new T.Sphere(new V(0,.281,0),.672);
   return {mesh,cols,rows}
 }
 function fuse(part,data,heat=0,spin=0){
   const {mesh,cols,rows,mat}=part,position=mesh.attributes.position;
   const volume=data.volume,roll=clamp(data.turns*.35,0,1),twist=data.twist;
   const length=.182+.413*volume+.067*roll;
   const radius=.049+.157*pow(volume,.663)+.018*roll;
   for(let i=0;i<=rows;i++){
    const u=i/rows;
    let body=pow(max(.0,sin(PI*u)),.511)*(.74+.39*u);
    body*=1.-.266*Math.exp(-(((u-.166)/.134)**2));
    const r=radius*body+.029*(1-R8.smooth(0,.16,u));
    const offset=data.sag*sin(u*1.819);
    for(let j=0;j<=cols;j++){
      const t=j/cols*TAU,b=t+twist*(u-.54);
      const dist=r*(1.+(.044+.038*roll)*sin(5*b)*sin(u*PI)+.027*sin(3*t+u*1.26));
      position.setXYZ(i*(cols+1)+j,dist*cos(t)-offset*cos(spin),u*length,dist*sin(t)-offset*sin(spin))
    }
   }
   position.needsUpdate=true;mesh.computeVertexNormals();
   const n=mesh.attributes.normal;
   for(let j=0;j<=rows;j++){
     const a=j*(cols+1),b=a+cols;
     const v=new V(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();
     n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)
   }
   n.needsUpdate=true;
   let p=mat.userData.hot;
   p.body10.value.setHex(glassColors[data.hue][1]);p.ribbon10.value.setHex(glassColors[data.hue][2]);
   p.hot10.value=heat;p.swirl10.value=twist;
   return length
 }
 function piece(parent,name,high=true){
   let part=shapeGlass(high?60:24,high?42:16);
   part.mat=glassMat();
   part.obj=R8.draw(parent,part.mesh,part.mat,name,false);
   part.obj.userData.keepFloats=true;
   return part
 }
 const pipe=group('吹管与熔料',glassStage),rod=group('长吹管',pipe);
 const bulb=piece(pipe,'热作中的琉璃');
 // The local Y axis of the gather points down the blowpipe, towards the furnace.
 bulb.obj.rotation.z=PI/2;
 const mount=group('冷却展架',glassStage,.081,H+1.594,.339);
 const finished=piece(mount,'手吹彩色琉璃');
 finished.obj.rotation.z=PI;
 const stand=group('黄铜展座',mount),arm=model(stand);
 arm.hoop(0,.091,0,.059,.008,gold,brushed,'z',26);
 arm.disc(0,.015,0,.046,.052,gold,brushed,24);
 arm.disc(0,-.009,0,.061,.015,bronze,brushed,24);
 arm.pipe([[0,.151,0],[0,.183,-.019],[.067,.167,-.232],[.082,.048,-.282],[.082,-.709,-.282]],.013,gold,brushed,9,28);
 arm.disc(.082,-.714,-.282,.108,.044,bronze,brushed,18);
 arm.end();
 const firePool=R8.canvasTexture(192,192,p=>{
   let a=p.createRadialGradient(96,96,0,96,96,96);
   a.addColorStop(0,'rgba(255,207,98,1)');a.addColorStop(.33,'rgba(255,149,47,.75)');a.addColorStop(1,'rgba(251,71,7,0)');
   p.fillStyle=a;p.fillRect(0,0,192,192)
 },'暖窑余辉');
 const halo=new T.Sprite(new T.SpriteMaterial({map:firePool,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 pipe.add(halo);halo.position.set(-.151,0,-.012);halo.scale.setScalar(.92);
 const wash=new T.MeshBasicMaterial({map:firePool,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
 const lightPad=R8.draw(glassStage,new T.PlaneGeometry(2.19,.966),wash,'炉光 · 石台',false);
 lightPad.rotation.x=-PI*.5;lightPad.position.set(-.328,H+.895,0);
 function buildFurnace(){
   const q=model(kiln),r=model(rod),y=H+1.293;
   // Broad basalt workbench with inlaid heat shield, tongs and colour stock.
   ware.m.panel(-.245,H+.429,0,2.713,.858,1.485,0x364743,ipe);
   ware.m.panel(-.245,H+.836,0,2.866,.103,1.548,0x796862,travertine);
   ware.wall(-.247,.004,2.873,1.556,H,H+1.931);
   for(let s of [-1,1]){
    q.panel(-.244,H+.769,s*.751,2.75,.036,.026,gold,brushed);
    q.panel(-.244,H+.138,s*.751,2.75,.023,.026,gold,brushed);
    for(let j=0;j<32;j++)q.panel(-1.54+j*.083,H+.441,s*.747,.017,.525,.036,bronze,brushed)
   }
   const core=-1.162;
   q.panel(core-.104,H+.981,0,.564,.178,.938,0x42474a,brushed,.046);
   const barrel=(a,b,w,c,t)=>q.pole([a,y,0],[b,y,0],w,c,t,40);
   barrel(-1.591,-.983,.557,0x424845,brushed);
   for(let j=0;j<4;j++)barrel(-1.572+j*.164,-1.529+j*.164,.565,j%2?bronze:gun,brushed);
   barrel(-1.012,-.976,.497,0xd1ae80,travertine);
   barrel(-.975,-.967,.395,0x5b2d1e,lampMaterial);
   q.hoop(-.964,y,0,.488,.026,gold,brushed,'x',48);
   for(let j=0;j<16;j++){
     let a=TAU*j/16;
     q.pole([-.999,y+.447*cos(a),.447*sin(a)],[-.953,y+.447*cos(a),.447*sin(a)],.014,bronze,brushed,8)
   }
   const port=R8.draw(kiln,new T.CircleGeometry(.356,56),fireMat,'回热窑 · 炉膛',false);
   port.position.set(-.952,y,0);port.rotation.y=PI/2;
   q.disc(-1.316,H+2.833,0,.129,2.233,gun,brushed,20);
   for(let j=0;j<5;j++)q.disc(-1.316,H+1.912+j*.442,0,.146,.036,gold,brushed,20);
   for(let j=0;j<6;j++){
    let x=.273+.138*j;
    q.disc(x,H+.942,-.544,.052,.11,glassColors[j][1],glaze,14);
    q.disc(x,H+1.003,-.544,.055,.023,gold,brushed,14)
   }
   for(let j of [-1,1]){
    q.pole([-.815,H+.913,.613+.031*j],[-.449,H+.913,.613-.059*j],.008,gun,brushed,8);
    q.pole([-.451,H+.913,.613-.059*j],[-.391,H+.913,.613-.012*j],.012,bronze,brushed,7)
   }
   for(let x of [.632,.933]){
    q.disc(x,H+1.073,0,.026,.366,gold,brushed,12);
    q.disc(x,H+.919,0,.072,.068,bronze,brushed,14);
    q.hoop(x,y,0,.056,.011,bronze,brushed,'x',16)
   }
   r.pole([-.022,0,0],[1.474,0,0],.017,0xc6c6b6,brushed,16);
   r.pole([.003,0,0],[.127,0,0],.025,0x565c60,brushed,16);
   r.pole([1.04,0,0],[1.362,0,0],.032,0x567574,ipe,16);
   for(let j=0;j<15;j++)r.pole([1.037+j*.023,0,0],[1.04+j*.023,0,0],.034,gold,brushed,14);
   r.pole([1.458,0,0],[1.513,0,0],.023,gold,brushed,12);
   r.panel(.251,.017,0,.137,.005,.009,gold,brushed);
   q.end();r.end();pipe.visible=false;fuse(finished,exhibited);
   wash.opacity=.368
 }

 function setColor(k){selected=k;toast('下次吹制会用「'+glassColors[k][0]+'」色料。')}
 let activeGlass=null;
 game.tick(t=>{
   if(!activeGlass&&hypot(P.x-812,P.z+807)>71)return;
   fireClock.value=t;const h=activeGlass?.heat||.27;
   ember.value=.23+h*.723+.067*sin(t*13.5);lampMaterial.emissive.setRGB(.837,.139,.025).multiplyScalar(ember.value);
   wash.opacity=.223+.537*h;
 });
 function glassSession(){
   const s={kind:'shoreGlass10',title:'星湾玻璃工坊',phase:'work',heat:.147,volume:.016,turns:0,twist:.48,sag:.004,hue:selected,rpm:0,pressure:0,charge:0,tempered:false};
   const display=()=>{exhibited={volume:s.volume,turns:s.turns,twist:s.twist,sag:s.sag,hue:s.hue};selected=s.hue;Trips.leave(true);chime();toast('作品已陈列在一层吹制台。')};
   const photo=()=>Trips.snapshot('星湾玻璃工坊 · '+glassColors[s.hue][0]+(s.phase==='ready'?'琉璃':'热作'));
   const seal=()=>{
     if(!s.tempered){toast('先按住烘热，等玻璃发亮再吹气。');return}
     if(s.volume<.313){toast('按住吹气，让料泡胀到三成以上。');return}
     s.phase='cool';s.age=0;s.previousHeat=max(.58,s.heat);s.lockAngle=s.turns*TAU;
     Trips.panel([['KeyF','拍照',photo]]);
     clearKeys()
   };
   s.buttons=[['KeyW','烘热',null,'hold'],['Space','吹气',null,'hold'],['KeyD','转管',null,'hold'],
    ['KeyC','换色',()=>{s.hue=(s.hue+1)%glassColors.length}],['KeyF','拍照',photo],['KeyE','收口',seal,'main']];
   function update(dt){
     const hot=keys.has('KeyW'),spin=keys.has('KeyD'),blow=keys.has('Space')&&!hot;
     s.charge+=((hot?1:0)-s.charge)*(1-Math.exp(-dt*6.87));
     s.heat=clamp(s.heat+dt*(hot?.541*s.charge:-.075-.043*s.pressure),.072,1);
     if(s.heat>.621)s.tempered=true;
     const warm=R8.smooth(.226,.672,s.heat);
     s.rpm+=((spin?.93:0)-s.rpm)*(1-Math.exp(-dt*(spin?4.41:3.42)));
     s.turns+=dt*s.rpm;
     s.pressure+=((blow&&s.tempered?1:0)-s.pressure)*(1-Math.exp(-dt*(blow?5.63:13.36)));
     s.volume=clamp(s.volume+dt*s.pressure*warm*(.407-.211*s.volume),.016,1);
     // An even roll takes the sag out while winding the coloured glass into a helix.
     s.twist=min(11.9,s.twist+dt*s.rpm*warm*(1.24+.727*s.pressure));
     const desired=(.007+.077*s.volume)*(1.-.93*s.rpm);
     s.sag+=(desired-s.sag)*(1-Math.exp(-dt*warm*2.715))
   }
   function renderWork(){
     let angle=TAU*s.turns;
     const l=fuse(bulb,s,s.heat,angle);
     pipe.position.set(.238-s.charge*(1.22-l),H+1.293,0);
     pipe.rotation.x=angle;
     halo.position.x=-l*.495;halo.material.opacity=.419*s.heat*(1.-.89*s.charge);
     pipe.visible=true;mount.visible=false;
     const help=!s.tempered?'按住烘热，直到料坯发亮。':s.heat<.305?'料坯已变硬，再烘热就能继续吹制。':s.volume<.313?'松开烘热，按住吹气。转管让彩线缠绕在料泡上。':'松开吹气可停胀，按住转管可扭出螺纹。满意后收口。';
     Trips.status(glassColors[s.hue][0]+' · 热度 '+Math.round(s.heat*100)+'%　吹胀 '+Math.round(s.volume*100)+'%',help,s.tempered?s.volume:s.heat/.622)
   }
   s.enter=()=>{activeGlass=s;s.pan=.243;s.tilt=.136;renderWork()};
   s.tick=dt=>{
     if(s.phase==='work'){
       const n=max(1,Math.ceil(dt*60));
       for(let i=0;i<n;i++)update(dt/n);
       renderWork();return
     }
     if(s.phase==='cool'){
       s.age+=dt;
       const u=R8.smooth(0,.906,s.age);
       s.heat=s.previousHeat*(1-R8.smooth(.123,2.728,s.age));
       s.charge*=Math.exp(-dt*8.43);
       fuse(bulb,s,s.heat,s.lockAngle);
       pipe.position.set(lerp(.238,.081,u),H+1.293+.301*u,.339*u);
       pipe.rotation.set(s.lockAngle*(1-u),0,PI*.5*u,'ZXY');
       halo.material.opacity=.411*s.heat;
       rod.position.x=.841*u;rod.visible=u<.147;
       if(u>=1){
         pipe.visible=false;mount.visible=true;
         fuse(finished,s,s.heat);finished.obj.rotation.set(0,s.age-.906,PI,'YXZ')
       }
       Trips.status('退火冷却 · '+glassColors[s.hue][0],'彩线逐渐显色。冷却后可以拍照、陈列。',s.age/2.728);
       if(s.age>=2.728){
         s.phase='ready';s.heat=0;
         Trips.panel([['KeyD','旋转欣赏',null,'hold'],['KeyF','拍照',photo],['KeyE','陈列',display,'main']])
       }
       return
     }
     if(keys.has('KeyD'))finished.obj.rotation.y+=dt*2.34;
     Trips.status(glassColors[s.hue][0]+' · 成品','拍照可保存在纪念册。陈列会替换本次游玩的展品。')
   };
   s.lens=()=>{
     const f=s.phase==='work'?0:R8.smooth(0,1.32,s.age),a=clamp(s.pan,-.132,.884);
     const centre=new V(812+lerp(-.17-.371*s.charge,.081,f),H+1.273+.059*f,.339*f-807);
     const distance=lerp(1.494,1.417,f)*max(1,innerHeight/innerWidth*.931);
     Trips.gaze(new V(centre.x+sin(a)*distance,centre.y+.205+clamp(s.tilt,-.19,.65),centre.z+cos(a)*distance),centre,45)
   };
   s.free=()=>{
    activeGlass=null;pipe.visible=false;rod.visible=true;rod.position.x=0;pipe.rotation.set(0,0,0,'XYZ');
    mount.visible=true;finished.obj.rotation.set(0,0,PI,'YXZ');fuse(finished,exhibited)
   };
   Trips.begin(s)
 }
 function displaySample(q,x,y,z,index,scale){
   const art=piece(ware.near,'琉璃色谱 '+index,false);
   fuse(art,{hue:index,volume:.786+.198*sin(index*4),turns:2,sag:.014,twist:.544+index*1.116});
   art.obj.position.set(x,y+.109,z);art.obj.scale.setScalar(scale);
   q.disc(x,y+.036,z,.192,.069,gun,brushed,18);
   q.disc(x,y+.076,z,.103,.042,gold,brushed,18);
   q.disc(x,y+.106,z,.063,.031,milk,glow,18)
 }
 studio();
 // Folded sail canopy. South and west doors face the two approach paths.
 const service=building('白帆船务馆',862,-807);
 function sailHouse(){
   const {m,q,wall,terrace,act,label}=service;
   terrace(24.26,18.666,H,2.217,.481,0,0,clayTile,0xd3caba);
   for(let k of [-1,0,1]){
    const x=k*6.82;
    const shape=(s,t)=>{
      const cut=cos(t*PI*.5),lift=k===0?1.01:0;
      return [x+s*3.421,H+4.41+lift+2.016*(1-s*s)+1.377*t*t-.294*cut,8.51*t]
    };
    for(let i=0;i<14;i++){
      const a=-1+i/7,b=a+1/7;
      for(let j=0;j<12;j++){
       const v=-1+j/6,w=v+1/6,A=shape(a,v),B=shape(b,v),C=shape(b,w),E=shape(a,w);
       const lower=([x,y,z])=>[x,y-.208,z];
       m.face(A,B,C,E,k?0x739299:chalk,k?glaze:travertine);
       m.face(lower(A),lower(E),lower(C),lower(B),teak,oak);
       if(j===0||j===11){
         const p=j?E:A,r=j?C:B;m.face(p,r,lower(r),lower(p),chalk,travertine);
         m.pole(lower(p),lower(r),.061,bronze,brushed,6)
       }
       if(!i||i===13){
         const p=i?B:A,r=i?C:E;m.face(p,r,lower(r),lower(p),chalk,travertine);
         if(k===0)m.face([p[0],p[1]-1.094,p[2]],[r[0],r[1]-1.094,r[2]],lower(r),lower(p),gold,glow)
       }
       if(j%3===0)q.pole(lower(A),lower(B),.058,0x694a38,ipe,6)
      }
      const p=shape((a+b)/2,0);
      wall(p[0],0,.5,16.924,p[1]-.236,p[1]+1.72)
    }
   }
   for(let s of [-1,1]){
     const z=s*6.669,x=s*8.882;
     for(let a of [-1,1]){
       const shield=a>0||s<0;
       const h=shield?3.69:1.108;
       service.panel(a*5.672,z,6.44,.247,H,h,shield?sand:chalk);
       m.panel(a*5.672,H+h-.073,z,6.47,.134,.308,gold,brushed);
       if(shield)for(let j=0;j<18;j++){
         m.panel(a*(2.688+j*.35),H+1.835,z+s*.143,.089,3.341,.1,s>0?0x6d8e87:teak,s>0?glaze:ipe)
       }
       curtain(service,[a*2.452,z],[a*8.892,z],H+h,4.692-h);
       if(a===1&&s===1){
        service.panel(x,4.416,.22,4.479,H,4.288,sand);
        curtain(service,[x+.199,2.193],[x+.199,6.632],H,4.264,2)
       }else{
        service.panel(x,4.415*a,.208,4.439,H,1.178,chalk);
        curtain(service,[x,2.193*a],[x,6.632*a],H+1.178,3.224,a>0?1:0)
       }
       for(let f of [2.399,8.923]){
        const u=a*f;
        m.disc(u,H+2.641,z,.14,5.282,bronze,brushed,14);
        wall(u,z,.292,.292,H,H+5.217);
        q.disc(u,H+.242,z,.201,.489,chalk,travertine,12)
       }
       planter(service,a*5.464,z+s*.698,H,4.241,.933)
     }
     m.panel(0,H+4.206,z,17.927,.49,.171,0x626354,oak);
     m.panel(x,H+4.206,0,.171,.494,13.512,sage,ipe);
     m.panel(x,H+4.63,0,.227,.381,13.513,sand,travertine);
     for(let j=0;j<10;j++){
       const u=.6*j-2.7;
       m.panel(u,H+5.436,z,.081,2.036,.13,teak,oak)
     }
   }
   label(-9.046,H+4.161,0,-PI/2,'白 帆 船 务','B O A T    H O U S E',3.18);
   label(0,H+4.219,6.847,0,'白 帆 船 务','B O A T    H O U S E',3.15);
   for(let side of [-1,1]){
     for(let x of [-8.921,-3.414,3.414,8.921]){
       let t=side*6.67/8.51,r=(abs(x)-6.82)/3.421;
       let h=4.41+2.016*(1-r*r)+1.377*t*t-.294*cos(t*PI*.5);
       m.pole([x,H,side*6.67],[x,H+h-.083,side*6.67],.113,teak,oak,12);
       wall(x,side*6.67,.245,.245,H,H+h)
     }
     for(let s of [-1,1]){
       m.pole([8.89*s,H+4.45,side*2.19],[9.007*s,H+5.279,side*2.19],.078,bronze,brushed,7)
     }
   }
   for(let j=0;j<5;j++)pendant(m,(j-2)*1.383,H+6.218,0,2.716+.56*cos(j),.33);
   for(let f of [-1,1])m.panel(0,H+3.926,f*6.699,17.77,.046,.227,milk,glow);
   for(let u of [-8.817,8.817])m.panel(u,H+3.912,0,.187,.045,13.29,milk,glow);
   // Angled locker doors, woven towels, paddle rack, mirrors and a refill niche.
   for(let i=0;i<6;i++){
     const x=3.312+i*.806;
     q.panel(x,H+1.181,5.62,.782,2.36,.651,i%2?sage:0x43686d,ipe);
     for(let j=0;j<7;j++)q.panel(x,H+1.928+j*.048,5.282,.438,.026,.018,gun,brushed);
     q.panel(x-.233,H+1.137,5.24,.036,.316,.063,gold,brushed);
     q.panel(x,H+1.684,5.278,.231,.115,.026,gold,brushed);
     for(let j=0;j<3;j++)q.panel(x,H+2.407+j*.09,5.61,.507,.087,.453,j%2?0x99b7bc:chalk,wool,.036)
   }
   wall(5.307,5.583,4.902,.686,H,H+2.635);
   // The fitting bay has four opaque returns, a clerestory, and a lined inner reveal.
   service.panel(2.73,4.464,.174,4.383,H,3.328,sand);
   service.panel(3.392,2.32,1.444,.161,H,3.328,sage,ipe);
   service.panel(7.812,2.32,2.199,.161,H,3.328,sage,ipe);
   service.panel(8.28,4.462,.174,4.201,H,3.328,sand);
   m.panel(5.474,H+3.327,4.46,5.742,.132,4.431,chalk,oak);
   m.panel(5.39,H+2.918,2.296,2.679,.826,.16,0x506966,ipe);
   for(let f of [-1,1]){
     const x=5.407+f*1.078;
     q.panel(x,H+1.241,2.428,.359,2.479,.184,0xc7b9a4,wool);
     for(let i=0;i<7;i++)q.disc(x+(i-3)*.064,H+1.251,2.347,.039,2.497,0xded6bf,wool,10);
     wall(x,2.359,.479,.22,H,H+2.496);
     q.panel(5.418+f*1.222,H+3.201,4.328,1.811,.076,.116,milk,glow)
   }
   label(5.421,H+2.925,2.144,PI,'更 衣 区','L O C K E R S');
   bench(service,-4.92,H,4.751,3.865,0x52818a);
   service.panel(-5.46,-4.28,4.63,1.376,H,1.006,sage,ipe);
   q.panel(-5.46,H+1.048,-4.28,4.821,.126,1.469,linenC,travertine,.059);
   for(let j=0;j<27;j++)q.panel(-7.649+.168*j,H+.536,-3.574,.039,.94,.043,teak,oak);
   label(-5.47,H+2.72,-5.873,0,'游 船 登 记','L A K E    T O U R S',2.83);
   for(let j=0;j<4;j++){
     let x=-6.921+j*.953;
     q.panel(x,H+1.165,-4.24,.621,.086,.453,0xe1d3b8,wool,0,[0,j*.18,0]);
     const k=3.359+j*.964;
     q.pole([k,H+.233,-5.762],[k+.622,H+3.282,-5.762],.029,gold,brushed);
     q.panel(k+.576,H+3.051,-5.762,.216,.711,.085,j%2?sage:teak,ipe,.039,[0,0,-.179])
   }
   service.panel(5.448,-4.468,3.639,1.359,H,.945,linenC);
   q.panel(5.448,H+.972,-4.468,3.742,.081,1.395,gun,brushed);
   for(let s of [-1,1]){
     const k=5.448+.754*s;
     q.disc(k,H+1.057,-4.382,.421,.074,chalk,glaze,28);
     q.pipe([[k,H+1.014,-4.994],[k,H+1.372,-4.994],[k,H+1.441,-4.723],[k,H+1.383,-4.636]],.034,gold,brushed,7,10)
   }
   label(5.43,H+2.468,-5.752,0,'山 泉 补 水','D R I N K I N G   W A T E',2.849);
   act(5.48,H,-2.971,2.103,'山泉补水',()=>Life9.service('refill'));
   // Fully draw the sewn screen before the native fitting camera chooses a
   // sightline. Its temporary collider is released with this session only.
   const drape=group('更衣隔间 · 亚麻门帘',service.near),cur=model(drape);
   for(let j=0;j<36;j++){
     const edge=n=>[4.275+n*2.26/36,2.124+.043*cos(n*PI*.667)];
     let a=edge(j),b=edge(j+1);
     band(cur,a,b,H+.073,H+2.495,j%3===0?0xc5b194:0xede4cf,wool);
     band(cur,a,b,H+.228,H+.287,sage,wool)
   }
   cur.end();drape.visible=false;
   function privateFitting(){
     const remove=liveBlock(867.405,-804.876,2.254,.109,0,H,H+2.507,'shoreFitting10');
     if(!Outfit9.fitting('breeze','bag')){remove();return}
     drape.visible=true;
     const session=Trips.active,release=session.free;
     session.free=(...args)=>{drape.visible=false;remove();release?.(...args)}
   }
   act(5.44,H,4.047,2.393,'更衣区 · 试穿海岛衣物',privateFitting,(x,z)=>z>2.46&&z<5.308&&x>2.74&&x<8.257);
   act(-5.4,H,-2.769,2.474,'琉璃号 · 游船登记',()=>Trips.pick('白帆船务','免费游湖。离开后可从寻光码头重新登船。',[
    ['出航','直接前往码头，登上琉璃号',()=>Trips.play(Lake10.pier)],
    ['步行去码头','回到主路，穿过艺廊北门。',()=>navigateTo(Lake10.pier)],
    ['寄存行李','查看寄存柜与随身物品。',()=>Life9.open('luggage')]
   ]));
   for(let s of [-1,1])planter(service,s*10.292,4.232,H,.84,3.26);
   ShoreStudio1042.sail(service,H);
   service.finish()
 }
 sailHouse();
 const cafe=building('汀畔餐厅',787,-850);
 function table(B,x,y,z){
   const {m,q,wall}=B;
   m.disc(x,y+.079,z,.419,.146,bronze,brushed,16);
   m.disc(x,y+.384,z,.118,.761,gold,brushed,12);
   m.disc(x,y+.774,z,.846,.106,sand,travertine,28);
   q.hoop(x,y+.771,z,.845,.014,bronze,brushed,'y',24);
   for(let s of [-1,1]){
     let u=x+.489*s;
     q.disc(u,y+.841,z,.234,.019,chalk,glaze,18);
     q.disc(u,y+.862,z,.15,.026,0xa77646,ipe,16);
     q.disc(u,y+.888,z+.367,.071,.137,sage,glaze,10);
     q.panel(u,y+.852,z-.296,.437,.011,.018,gold,brushed);
     q.disc(x+1.29*s,y+.239,z,.239,.444,teak,oak,14);
     m.disc(x+1.29*s,y+.48,z,.434,.141,sage,wool,20);
     const arc=ring(15,(a,i)=>[x+s*(1.29+.444*cos(i*.171-1.2)),z+.449*sin(i*.171-1.2)]);
     edges(arc,(a,b,i)=>{if(i<14)band(q,a,b,y+.496,y+.973,teak,ipe)});
     q.pipe(arc.map(p=>at(p,y+.973)),.032,gold,brushed,6,16);
     wall(x+s*1.29,z,.754,.823,y,y+.979)
   }
   wall(x,z,1.543,1.506,y,y+.859);
   vase(q,x,y+.833,z,3,.178);shrubs(q,x,y+1.029,z,.322,5,.144)
 }
 function dining(){
   const {m,q,wall,edge,terrace,label,act}=cafe;
   terrace(32.449,26.25,H,5.25,.675,0,-1.68,clayTile,0xded3bc);
   // A split, tapered roof. Its overlapping leaves protect the dining room
   // from afternoon light while a raised clerestory frames the water.
   for(let s of [-1,1]){
    function skin(f,u){
      let x=s*(.165+12.66*f),z=u*(9.94-2.776*f*f)+1.62*f;
      return [x,H+5.39+1.41*u*u+2.527*(1-f)**2-.442*sin(u*PI+.172*f),z]
    }
    const lower=([x,y,z])=>[x,y-.32,z];
    for(let i=0;i<13;i++){
     const a=i/13,b=a+1/13;
     for(let j=0;j<26;j++){
       const f=j/13-1,t=f+1/13,A=skin(a,f),B=skin(b,f),C=skin(b,t),E=skin(a,t);
       m.face(A,B,C,E,0xe5ddc4,travertine);
       m.face(lower(E),lower(C),lower(B),lower(A),teak,oak);
       if(!i||i===12){
         let p=!i?A:B,r=!i?E:C;
         m.face(p,r,lower(r),lower(p),!i?milk:chalk,!i?glow:travertine)
       }
       if(!j||j===25){
         let p=!j?A:E,r=!j?B:C;
         m.face(p,r,lower(r),lower(p),chalk,travertine);m.pole(lower(p),lower(r),.081,gold,brushed,7)
       }
       if(j%2===0)q.pole(lower(A),lower(B),.068,bronze,oak,6);
       if(i%2===0)q.pole(A,E,.035,bronze,brushed,6);
       if(j%4===0)wall(A[0]+.48*s,(A[2]+skin(a,min(1,f+4/13))[2])/2,1.02,3.103,A[1]-.738,A[1]+.284)
     }
    }
    for(let u of [-1,1]){
      const x=9.34*s,z=6.046*u;
      m.disc(x,H+2.804,z,.172,5.61,bronze,brushed,15);
      for(let v of [-1,1])m.pole([x,H+3.288,z],lower(skin(.763+v*.119,u*.817)),.121,teak,ipe,12);
      wall(x,z,.387,.387,H,H+5.688);
      const baseH=u>0?2.475:.834;
      cafe.panel(s*5.548,7.694*u,6.721,.242,H,baseH,u>0?sand:chalk);
      m.panel(s*5.548,H+baseH,7.694*u,6.721,.076,.284,bronze,brushed);
      curtain(cafe,[s*2.187,7.694*u],[s*8.91,7.694*u],H+baseH,4.587-baseH,u>0?1:0);
      cafe.panel(10.248*s,3.945*u,.182,3.361,H,u>0?3.676:1.398,0x9d9789);
      curtain(cafe,[10.373*s,2.282*u],[10.373*s,5.612*u],H,4.473,2);
    }
    planter(cafe,s*11.94,4.16,H,.936,3.107);
    table(cafe,s*6.832,H,-10.932);
    table(cafe,s*11.203,H,-8.094);
    const x=s*7.121,z=-10.921;
    m.pole([x,H,z-1.177],[x,H+2.973,z-1.177],.061,bronze,brushed,10);
    wall(x,z-1.177,.133,.133,H,H+3.04);
    const rim=ring(36,(a,i)=>[x+2.531*cos(a),z-1.177+2.531*sin(a)]);
    edges(rim,(a,b,i)=>{
     const c=[x,H+3.692,z-1.177],u=at(a,H+2.928),v=at(b,H+2.928);
     m.face(c,u,v,c,i%6<3?0xe9e1cf:0x96b3ad,wool);
     band(m,a,b,H+2.693,H+2.93,i%6<3?0xe9e1cf:0x96b3ad,wool);
     if(i%3===0)q.pole(c,u,.021,bronze,brushed,5)
    });
    wall(x,z-1.177,4.14,4.169,H+2.729,H+3.655)
   }
   const spine=u=>H+5.39+1.41*u*u+2.527-.442*sin(u*PI);
   for(let j=0;j<24;j++){
     let t=j/12-1,v=t+1/12,z=t*9.94,w=v*9.94;
     m.face([-.167,spine(t),z],[.167,spine(t),z],[.167,spine(v),w],[-.167,spine(v),w],0xb2cbc1,shadedGlass);
     m.pole([0,spine(t)-.276,z],[0,spine(v)-.276,w],.113,gold,brushed,8)
   }
   for(let s of [-1,1]){
    m.panel(0,H+4.659,7.696*s,18.87,.207,.177,bronze,brushed);
    for(let i of [-1,1]){
     let x=9.345*i,v=6.022*s;
     m.pole([x,H+4.429,v],[x,H+6.182,v],.172,bronze,brushed,12);
     m.pole([x,H+4.619,v],[x,H+4.619,7.704*s],.089,bronze,brushed,8)
    }
   }
   // Lacquered crescent counter, open kitchen, dishes on the pass.
   const counter=rounded(-4.07,0,4.023,4.136,1.53);
   plate(q,counter,-4.07,H+1.062,0,.135,chalk,travertine);
   const base=rounded(-4.07,0,3.839,3.915,1.456);
   edges(base,(a,b,i)=>{
     band(m,a,b,H,H+.956,0x42817c,glaze);
     let n=Math.ceil(hypot(a[0]-b[0],a[1]-b[1])/.148);
     for(let j=0;j<n;j++){
      let [u,v]=part(a,b,j/n);
      q.panel(u,H+.498,v,.029,.894,.033,gold,brushed)
     }
   });
   wall(-4.07,0,3.68,3.866,H,H+1.121);
   for(let s of [-1,1]){
     vase(q,-3.093,H+1.063,s*.946,0,.433);
     shrubs(q,-3.093,H+1.521,s*.946,.674,9,.47)
   }
   for(let j=0;j<5;j++)q.disc(-2.667,H+1.087+j*.042,0,.261,.031,chalk,glaze,22);
   for(let j=0;j<17;j++){
     let t=j*2.399,r=1.569+1.621*hash(j,707);
     pendant(m,r*cos(t),H+7.66,r*sin(t),3.831+.792*sin(t*3),.215)
   }
   for(let s of [-1,1]){
    m.panel(0,H+4.529,7.695*s,18.721,.042,.109,milk,glow);
    for(let j=0;j<9;j++){
      const u=-8.6+2.15*j,t=Math.abs(u)/12.66;
      const h=5.39+1.41*.79+2.527*(1-t)**2-.442*sin(s*2.791+.172*t);
      m.pole([u,H+4.576,7.695*s],[u,H+h-.097,7.695*s],.049,teak,oak,8)
    }
   }
   label(0,H+4.411,7.831,0,'汀 畔 餐 厅','L A K E    K I T C H E N',3.564);
   label(-4.197,H+2.738,0,PI/2,'今 日 定 食','L A K E    M E N U',2.136);
   act(-1.08,H,0,2.42,'汀畔餐厅 · 点餐',order);
   for(let s of [-1,1])act(6.83*s,H,-9.367,2.247,'湖畔露台 · 点餐',order);
   ShoreStudio1042.kitchen(cafe,H,order);
   cafe.finish()
 }
 const lightTone=0xffdfac;
 function order(){
   const L=Life9;
   L.page('shoreKitchen10',()=>{
    let html=L.stats()+L.block('湖上餐桌','按份供应');
    const item=civicSpec.services.dining;
    html+=L.line('今日定食',L.energy(item),L.button(L.coins(item.price),()=>L.tx('service',{id:'dining'}),'pay9','shoreMeal10'));
    for(let k of ['fish','juice','bun','cake']){
     let p=civicSpec.items[k];if(!p)continue;
     html+=L.line(p.name,L.energy(p),L.button(L.coins(p.price),()=>L.tx('buy',{item:k,qty:1}),'pay9')+(L.inventory(k)?L.button('享用',()=>L.tx('use',{item:k,qty:1}),'main9'):''))
    }
    return {title:'汀畔餐厅',tab:'bag',html}
   });L.open('shoreKitchen10')
 }
 dining();
 // A reed-screen blind with a cantilevered circular deck and a swept wing roof.
 const blind=building('苇影观鸟屋',887,-854);
 const bandStyle=R8.finish('灰竹覆面',islandTextures.deck,[.51,.27,.67],4.39,.064,22,0x202020,.76);
 function reedHouse(){
   const {m,q,terrace,act,label,wall,edge,rail}=blind;
   terrace(25.139,22.049,H,3.171,.61,0,0,ipe,0xc4a482);
   terrace(18.6,17.56,F,6.415,.459,0,0,clayTile,0xe0d9c6);
   terrace(6.71,2.615,F+.012,.519,.397,8.83,-6.044);
   stairs(blind,10.43,4.8,H);
   rail([12.03,-4.8],[12.03,-7.245],F);
   rail([12.03,-7.245],[6.428,-7.245],F);
   // A straight landing cut through the round rail, no wall across the stairs.
   const deck=rounded(0,0,18.074,17.066,6.166);
   edges(deck,(a,b,j)=>{
    if(a[0]>4.98&&a[1]<-3.629&&b[0]>4.68&&b[1]<-3.868)return;
    rail(a,b,F);
   });
   for(let j=0;j<16;j++){
     const t=TAU*(j+.5)/16,x=6.064*cos(t),z=6.064*sin(t);
     if(min(abs(x),abs(z))<1.75)continue;
     m.disc(x,H+D*.5,z,.157,D,bronze,brushed,14);
     for(let f of [-1,1])m.pole([x,H+2.713,z],[x+f*.615*cos(t),F-.435,z+f*.615*sin(t)],.081,teak,ipe,8);
     wall(x,z,.319,.319,H,F);
     if(!(j%2))pendant(m,x*.69,F-.424,z*.69,1.307,.318)
   }
   for(let j=0;j<112;j++){
     let a=TAU*j/112,u=7.106*cos(a),v=7.106*sin(a);
     if(min(abs(u),abs(v))<2.103)continue;
     const h=3.951;
     if(min(abs(u),abs(v))>2.34){
       const height=v>0?2.514:1.236;
       m.panel(.981*u,H+height*.5,.981*v,.474,height,.176,0x9e947b,bandStyle,0,[0,PI*.5-a,0]);
       wall(.981*u,.981*v,.474,.184,H,H+height,PI*.5-a)
     }
     m.panel(u,H+h/2,v,.136,h,.256,j%3?0x927960:0xa9957a,bandStyle,0,[0,PI*.5-a+.387,0]);
     wall(u,v,.193,.27,H,F-.456,PI*.5-a+.387);
     if(!(j%4))q.panel(u,H+1.826,v,.147,1.091,.264,gold,brushed,0,[0,PI*.5-a+.387,0])
   }
   // Two opposing ridges pitched away from a central valley.
   function feather(a,r){
     const f=sin(a),l=9.815+1.061*sin(3*a+.48);
     return [r*l*cos(a),F+4.256+r*r*(.528+1.661*cos(2*a))-.575*r*f,l*r*f*.732+1.21]
   }
   const low=p=>[p[0],p[1]-.247,p[2]];
   for(let j=0;j<64;j++){
    let a=j*TAU/64,b=a+TAU/64;
    for(let k=0;k<6;k++){
      let u=k/6,v=(k+1)/6,A=feather(a,u),B=feather(a,v),C=feather(b,v),E=feather(b,u);
      m.face(A,B,C,E,0x536960,bandStyle);m.face(low(A),low(B),low(C),low(E),0xd4b489,oak);
      if(k===5){
       m.face(B,C,low(C),low(B),gold,brushed);m.pole(low(B),low(C),.05,milk,glow,5)
      }
      if(j%2===0)q.pole(low(A),low(B),.046,bronze,brushed,5)
    }
    if(j%4===0){
      const p=feather(a,.469);
      wall(p[0],p[2],1.941,7.805,p[1]-.53,p[1]+1.481,PI/2-a)
    }
   }
   for(let s of [-1,1]){
     for(let f of [-1,1]){
       const t=PI*.5-1.017*s+(f<0?PI:0),pt=feather(t,.724);
       const x=pt[0]*.835,z=pt[2]*.835;
       m.pole([x,F,z],low(pt),.132,gold,brushed,12);
       wall(x,z,.359,.314,F,pt[1]);
     }
     bench(blind,3.589*s,F,2.088,2.647,0x94945d);
     bench(blind,3.352*s,H,2.965,2.283,0x796c55);
     planter(blind,3.981*s,-2.957,H,2.531,.94);
     planter(blind,5.661*s,7.76,H,3.974,1.106);
     planter(blind,-7.992,s*4.637,H,1.277,3.162)
   }
   label(0,H+3.198,7.314,0,'苇 影 观 鸟 屋','T H E    H I D E',3.27);
   label(-7.273,H+3.181,0,-PI/2,'观 鸟 台','E A S T    S T A I R S',2.783);
   label(10.426,F-.431,-4.674,0,'观 鸟   ↑','L O O K O U T',2.167);
   // Inlaid ground-floor migratory route relief and specimen cards.
   m.disc(0,H+.388,0,1.688,.757,0x54746c,ipe,42);
   m.disc(0,H+.809,0,1.792,.132,linenC,travertine,48);
   q.hoop(0,H+.888,0,1.736,.049,gold,brushed,'y',56);
   const lake=ring(60,a=>[cos(a)*(1+.343*sin(5*a)),sin(a)*(1+.343*sin(5*a))]);
   plate(q,lake,0,H+.911,0,.021,0x4a9294,glaze,gold);
   for(let j=0;j<3;j++){
     const a=j*TAU/3;
     q.pole([.941*cos(a),H+.91,.941*sin(a)],[.941*cos(a),H+1.387,.941*sin(a)],.014,gold,brushed,5);
     q.primitive(stoneG,.941*cos(a),H+1.397,.941*sin(a),.048,.097,.048,milk,glow)
   }
   wall(0,0,3.24,3.24,H,H+1.393);
   act(0,H,2.371,2.287,'观鸟屋 · 查阅观测指南',()=>Trips.pick('星湾湖观测簿','从东侧室外楼梯登上二层。北面的望远镜可切换三组飞鸟，拍照会存入本机纪念册。',[
     ['上楼看鸟','到楼外东侧阶梯起点。',()=>{place(897.43,-847.44,0,.087,H);optics.reset()}],
     ['打开纪念册','回看刚刚拍下的照片。',()=>Trips.album()]
   ]));
   for(let s of [-1,1]){
    const u=s*1.392;
    q.disc(u,F+.084,-7.058,.36,.162,bronze,brushed,20);
    q.disc(u,F+.692,-7.058,.097,1.391,gold,brushed,16);
    q.hoop(u,F+1.451,-7.058,.199,.036,gold,brushed,'x',16);
    q.pole([u,F+1.451,-6.692],[u,F+1.478,-7.462],.146,0x3c5149,brushed,18);
    q.pole([u,F+1.478,-7.462],[u,F+1.491,-7.621],.183,gold,brushed,18);
    q.pole([u,F+1.451,-6.697],[u,F+1.451,-6.55],.078,gun,brushed,18);
    for(let j=0;j<5;j++)q.pole([u,F+1.457,-6.774-j*.039],[u,F+1.457,-6.791-j*.039],.149,bronze,brushed,20);
    q.pole([u,F+1.491,-7.622],[u,F+1.491,-7.641],.153,0x29444d,glaze,24);
    q.pole([u,F+1.451,-6.553],[u,F+1.451,-6.534],.087,bronze,brushed,18)
    wall(u,-7.058,.444,.491,F,F+1.568)
   }
   act(0,F,-5.71,2.784,'望远镜 · 追踪飞鸟',watch);
   ShoreStudio1042.bird(blind,H,F,watch);
   blind.finish()
 }
 const flock=group('星湾湖 · 追风群鸟',root);
 detailCallbacks.push(cam=>{flock.visible=Trips.active?.kind==='shoreBird10'||cam.position.distanceToSquared(flockCentre)<159*159});
 const flockCentre=new V(887,17,-917);
 const species=['白鹭','银鸥','燕鸥'];
 // Profiled, tapered wing panels animate about the shoulder. Narrow folded
 // primaries lag the upper wing; a long S neck distinguishes the white birds.
 function bird(k,n){
   const g=group(species[k],flock),body=model(g,false),wings=[];
   const c=k===1?0xc3d1da:0xf7f2e7;
   const length=k===0?1.16:.72;
   body.bulb(0,0,0,.157,.159,length*.53,c,plain,[.081,0,0]);
   body.bulb(0,-.041,-.17,.147,.152,length*.284,k===1?0xe1e4dd:0xf5f1e9,plain,[.147,0,0]);
   const h=k===0?.277:.103,d=k===0?-.838:-.368;
   if(!k)body.pipe([[0,.056,-.379],[0,.129,-.419],[0,.313,-.481],[0,.281,-.626],[0,h,d]],.079,c,plain,8,9);
   body.bulb(0,h,d,.102,.094,.147,k===2?gun:c);
   body.pole([0,h,d-.112],[0,h-.011,d-(k?.274:.414)],.025,k===2?clay:0xe6ac56,plain,6);
   for(let s of [-1,1]){
    body.bulb(s*.081,h+.011,d-.061,.024,.021,.02,0x15222c);
    body.face([0,.02,.157],[s*.126,.013,.231],[s*.124,.06,k===2?.77:.584],[0,.056,.484],c);
    if(!k){
     body.pole([s*.058,-.066,.276],[s*.068,-.07,1.081],.013,0x463d36,plain,6);
     body.pole([s*.068,-.07,1.081],[s*.107,-.085,1.175],.007,0x463d36,plain,5)
    }
    const wing=group('翼',g,.095*s,.037,0),m=model(wing,false);
    const profile=[[0,-.199,.219,.007],[.408,-.309,.166,.088],[.744,-.291,.177,.134],[.99,-.127,.18,.138],[1.31,.205,.236,.18]];
    for(let j=1;j<profile.length;j++){
     const [a,b,t,y]=profile[j-1],[p,q,r,h]=profile[j];
     const dv=j===4&&k?0x3d505e:c;
     m.face([a*s,y,b],[p*s,h,q],[p*s,h+.037,(q+r)*.5],[a*s,y+.037,(b+t)*.5],dv);
     m.face([a*s,y+.037,(b+t)*.5],[p*s,h+.037,(q+r)*.5],[p*s,h,r],[a*s,y,t],dv);
     for(let l=0;l<4;l++){
       let f=l/4,x=s*lerp(a,p,f),z=lerp(t,r,f),u=lerp(y,h,f);
       m.face([x,u,z-.078],[x+.081*s,u,z-.07],[x+.143*s,u-.027,z+.055],[x+.098*s,u-.033,z+.081],j===4&&k?gun:c)
     }
    }
    m.end();wings.push(wing)
   }
   body.end();g.scale.setScalar(k===0?1.214:k===1?.994:.804);return {g,wings,k,n}
 }
 const families=species.map((_,k)=>Array.from({length:3},(_,n)=>bird(k,n)));
 function wings(t){
   flock.visible=Trips.active?.kind==='shoreBird10'||hypot(P.x-887,P.z+909)<168;
   if(!flock.visible)return;
   for(let birds of families)for(let {g,wings,k,n} of birds){
     const a=t*(.146+.023*k)+k*2.141+n*.124,w=19+3*k,d=9+k*1.418;
     g.position.set(875+14*k+w*sin(a)+n*2.61,14.835+4.137*k+.913*sin(2*a)+1.092*n,-916-9*k+d*cos(a)-n*3.53);
     g.rotation.set(.051*cos(a*2),-Math.atan2(w*cos(a),d*sin(a)),.154*sin(a),'YXZ');
     const f=sin(t*(3.19+k*1.446)+1.631*n);
     wings[0].rotation.z=-.51*f;wings[1].rotation.z=.51*f
   }
 }
 game.tick(wings);
 function watch(){
  let n=0,seen=0,zoom=true;
  const s={kind:'shoreBird10',title:'苇影观鸟台',pad:true};
  const snap=()=>{
    const fov=((zoom?6:25)+(innerHeight>innerWidth?11:0))*rad;
    if(abs(s.pan)>Math.atan(Math.tan(fov*.5)*innerWidth/innerHeight)*.91||abs(s.tilt)>fov*.45){toast('鸟飞出镜头了，按 E 重新对准。');return}
    seen|=1<<n;Trips.snapshot('苇影观鸟台 · '+species[n])
  };
  s.buttons=[
    ['KeyE','对准',()=>{s.pan=s.tilt=0}],
    ['KeyC',()=>zoom?'看全群':'拉近',()=>{zoom=!zoom}],
    ['KeyF','拍照',snap,'main'],
    ['KeyR','下一群',()=>{s.pan=s.tilt=0;n=(n+1)%3}],
    ['KeyQ','离开',()=>Trips.leave()]
  ];
  s.tick=(dt,input)=>{
   s.pan=clamp(s.pan+dt*input.h*.31,-1.15,1.15);
   s.tilt=clamp(s.tilt+dt*input.v*.26,-.46,.46);
   Trips.status(species[n]+'　·　'+species.map((_,i)=>seen&(1<<i)?'●':'○').join(' '),seen===7?'三组飞鸟都留在纪念册里了。':'自动追踪飞鸟。可拖动取景，按 F 留影。')
  };
  s.enter=()=>{wings(state.time);s.tick(0,{h:0,v:0})};
  s.lens=()=>{
    const a=families[n][0].g.position,d=a.clone().sub(new V(887,F+1.636,-861.7));
    Trips.camera(887,F+1.636,-861.7,Math.atan2(d.x,-d.z)+s.pan,Math.atan2(d.y,hypot(d.x,d.z))+s.tilt,zoom?6:25)
  };
  Trips.begin(s)
 }
 reedHouse();
 // Paths sit under the entrance aprons. No slab reaches across the original
 // north–south pedestrian spine, even at the crossing by the lanterns.
 const park=building('星湾里 · 两庭步道',837,-825);
 function walk(pts,w,y,lights=true){
   const {m,q,floor,wall}=park;
   const spline=new T.CatmullRomCurve3(pts.map(([x,z])=>new V(x-837,0,z+825)));
   const n=Math.ceil(spline.getLength()/1.38);
   const atPath=(i,r)=>{
    const t=i/n,p=spline.getPointAt(t),v=spline.getTangentAt(t);
    return [p.x-r*v.z,p.z+r*v.x]
   };
   for(let j=0;j<n;j++){
    const a=atPath(j,0),b=atPath(j+1,0),angle=Math.atan2(b[0]-a[0],b[1]-a[1]);
    floor((a[0]+b[0])/2,(a[1]+b[1])/2,w,hypot(b[0]-a[0],b[1]-a[1])+.156,y,.27,angle);
    for(let s of [-1,1]){
     let u=atPath(j,s*w/2),v=atPath(j+1,s*w/2);
     m.face(at(a,y),at(b,y),at(v,y),at(u,y),0xd2c3a7,clayTile);
     band(m,u,v,y-.308,y,0x987e63,travertine);
     let c=atPath(j,s*(w/2-.312)),d=atPath(j+1,s*(w/2-.312));
     m.face(at(u,y+.004),at(v,y+.004),at(d,y+.004),at(c,y+.004),0xa69178,travertine);
     beam(q,c,d,y+.011,.011,.043,gold);
     if(lights&&j>3&&j<n-3&&j%6===3){
       let [x,z]=atPath(j,s*(w/2+.128));
       if(abs(x)<8.1||abs(z-18)<3.36)continue;
       m.disc(x,y+.374,z,.083,.961,bronze,brushed,9);
       m.disc(x,y+.776,z,.132,.209,milk,glow,13);m.disc(x,y+.913,z,.159,.065,gun,brushed,14);
       wall(x,z,.194,.194,1.51,y+.952)
     }
    }
   }
 }
 walk([[823,-807],[850.99,-807]],5.64,1.703,false);
 walk([[812,-815],[809,-821],[793,-826],[787,-833],[787,-840]],4.921,1.744);
 walk([[862,-815],[866,-823],[880,-829],[887,-835],[887,-844]],4.88,1.746);
 walk([[801,-850],[807,-851],[814,-853],[824,-853.4]],4.257,1.721,false);
 walk([[858,-843],[864,-844],[871,-850],[880,-854]],4.23,1.724,false);
 walk([[874,-852],[864,-854],[857,-856.66],[850,-858.317],[843,-858.57]],3.221,1.751,false);
 walk([[832,-807],[829,-818],[815,-824],[810,-835],[810,-851]],3.68,1.68,false);
 walk([[846,-807],[848,-816],[858,-821],[870,-829],[874,-839],[874,-851]],3.73,1.682,false);
 // Lounging areas set back from the path. Branches weave through a planted
 // court so each building has a clear approach from the gallery and the lake.
 function lawn(){
  const {q,m,wall}=park;
  for(let s of [-1,1]){
    const x=s<0?-6.74:8.928,z=s<0?11.03:10.885;
    const base=rounded(x,z,5.37,5.206,1.284);
    plate(m,base,x,1.768,z,.241,teak,ipe,sand);
    park.floor(x,z,5.161,5.141,1.768,.307);
    const cx=x-s*1.755; m.panel(cx,2.177,z,.762,.166,2.921,teak,ipe);m.panel(cx,2.31,z,.74,.154,2.9,s===1?0x62928d:clay,wool,.069);wall(cx,z,.79,2.934,1.766,2.731);for(let t of [-1,1])q.panel(cx,1.948,z+t*1.03,.616,.37,.133,bronze,brushed);
    for(let f of [-1,1]){
      let u=x+2.228*f;
      m.disc(u,3.306,z+1.149,.079,3.127,bronze,brushed,10);
      wall(u,z+1.149,.178,.178,1.76,4.948)
    }
    for(let i=0;i<13;i++){
      const a=x-2.58+i*.43;
      m.panel(a,4.935,z,.128,.134,4.398,teak,ipe,0,[-.117,0,0])
    }
    m.panel(x,4.951,z+1.149,5.278,.204,.187,bronze,brushed);
    for(let j of [-1,1])pendant(q,x+1.41*j,4.84,z+.728,.673,.213);
    park.act(x,1.768,z,1.693,'廊架下小坐',()=>rest(837+cx,-825+z,s))
  }
  // The long reed pools are dry pebble beds with low butterfly ginger and daybeds.
  for(let [x,z,l] of [[-31.77,-13,6.971],[29.482,-12.732,5.32],[18.4,-3.97,4.951],[-48,3.31,5.246],[-5.975,24.093,3.388],[9.128,24.89,3.939]]){
    const a=rounded(x,z,l,1.942,.829);
    plate(m,a,x,1.964,z,.391,0x7c887c,travertine,chalk);
    wall(x,z,l,1.799,1.61,2.089);
    for(let j=0;j<10;j++){
     const u=x+l*(j-4.5)/11,v=z+.344*sin(j*3.43);
     shrubs(q,u,1.961,v,.969+.812*hash(j,x),9,.493);
     q.primitive(stoneG,u+.255,2.014,v+.13,.242,.119,.162,j%2?0xbcbaa8:0x978c7a)
    }
  }
  // Slim illuminated fingerposts set clear of the six-metre through route.
  for(let s of [-1,1]){
    let x=s<0?-5.23:7.771,z=21.958;
    park.panel(x,z-.113,.089,.135,1.612,2.578,bronze,brushed);
    m.disc(x,1.713,z,.211,.177,sage,brushed,14);
    const head=s<0?'←  星湾玻璃工坊':'白帆船务  →',next=s<0?'←  汀畔餐厅':'苇影观鸟  →';
    park.label(x,3.948,z,0,head,s<0?'G L A S S':'B O A T   H O U S E',2.26);
    park.label(x,3.231,z,0,next,s<0?'K I T C H E N':'T H E    H I D E',2.26);
    park.wall(x,z,2.264,.083,2.861,4.311)
  }
  const trees=[[824,-794,7],[829,-800,8.3],[849,-798,7.774],[853,-793,9.6],
   [796,-815,6.998],[801,-820.27,8.342],[813,-819,6.69],[804,-832,8.712],[800,-834,7.9],
   [792,-820,7.42],[777,-831,9.669],[775,-869,7.78],[797,-869,8.441],[808,-860,8.13],
   [854,-823.2,7.772],[864,-831,6.697],[869,-835,8.61],[864,-858,8.531],[873,-864,7.702],
   [875,-875,8.55],[892,-838,7.12],[900,-833,9.285],[876,-816,8.408],[881,-822,7.363]];
  const batches=[[],[],[]],poses=new T.Matrix4();
  for(let j=0;j<trees.length;j++){
   const [x,z,h]=trees[j],y=groundY(x,z),u=x-837,v=z+825,angle=hash(x,z)*TAU;
   poses.makeRotationY(angle);poses.scale(new V(h,h,h));poses.setPosition(u,y-h*.069,v);
   batches[j%3].push(poses.clone());
   const p=palms[j%3].userData.trunk;
   let a=new V(0,0,0).applyMatrix4(poses);
   for(let i=1;i<=5;i++){
    const t=i/5,b=new V(p.lean*t*t,p.h*t,p.sw*sin(t*PI)).applyMatrix4(poses);
    wall((a.x+b.x)/2,(a.z+b.z)/2,h*.048+abs(b.x-a.x),h*.048+abs(b.z-a.z),a.y-.036,b.y+.082);
    a=b
   }
   canopyAt(a.x+837,a.z-825,h*.35,a.y-h*.23,a.y+h*.233);
   for(let j=0;j<5;j++){
    let t=TAU*j/5;
    shrubs(q,u+cos(t)*.632,y-.039,v+sin(t)*.632,.936+hash(j,u)*.914,7,.651)
   }
  }
  for(let [k,batch] of batches.entries())for(let low of [true,false]){
   const mesh=new T.InstancedMesh(low?palms[k]:pinnate[k],low?leaf:archipelagoPlants.solidLeaf,batch.length);
   mesh.name='南岸庭园 · 椰影';mesh.receiveShadow=true;mesh.castShadow=true;
   for(let i=0;i<batch.length;i++){mesh.setMatrixAt(i,batch[i]);mesh.setColorAt(i,new T.Color(i%2?0xebedc9:0xdbdebf))}
   mesh.computeBoundingSphere();park.zone.add(mesh);
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   const last=new V(0,0,0);
   detailCallbacks.push((camera,q,force)=>{
     const p=camera.position;
     if(!force&&last.distanceToSquared(p)<1.793)return;
     last.copy(p);let n=0;
     for(let a of batch){
       const e=a.elements,d=(p.x-837-e[12])**2+(p.y-5-e[13])**2+(p.z+825-e[14])**2;
       if(d<331*331&&((d>(q?19:11)**2)===low))mesh.setMatrixAt(n++,a)
     }
     mesh.visible=!!n;mesh.count=n;
     if(n)mesh.instanceMatrix.needsUpdate=true
   })
  }
  park.finish()
 }
 function rest(x,z,s){
   const ride={kind:'shoreSeat10',title:'星湾里 · 廊下小坐'};
   ride.buttons=[['KeyF','拍照',()=>Trips.snapshot('星湾里 · 午后')],['KeyE','起身',()=>Trips.leave(),'main']];
   ride.enter=()=>Trips.status('树荫下','拖动画面，看看两边的街景。');
   ride.cast=t=>{
    const a=partnerModels[state.seat];
    a.root.visible=true;a.root.position.set(x,2.329-.397*a.scale,z);
    a.root.rotation.set(0,s*PI/2,0,'YXZ');a.pose(t,0,false,'休息')
   };
   ride.lens=()=>{
     const a=s*PI/2+clamp(ride.pan,-1.04,1.04);
     Trips.gaze(new V(x+3.649*sin(a),3.257+clamp(-ride.tilt,-.3,.81),z+3.649*cos(a)),new V(x,2.923,z),47)
   };
   Trips.begin(ride)
 }
 lawn();
 const points=[
  ['lakeGlass10','星湾里 · 星湾玻璃工坊',823.9,-807,H,-PI/2,'烘热，转管，吹出彩色琉璃。西侧楼梯通往二层琉璃展。'],
  ['lakeSail10','星湾里 · 白帆船务馆',851.22,-807,H,PI/2,'更衣、补水，或到柜台登记游船。'],
  ['lakeTable10','星湾里 · 汀畔餐厅',787,-839.737,H,0,'穿过正门到餐台点餐，北侧有湖景座位。'],
  ['lakeHide10','星湾里 · 苇影观鸟屋',887,-844.45,H,0,'看迁飞沙盘，沿东侧楼梯上楼观察三组飞鸟。']
 ];
 for(let [k,name,x,z,y,a,text] of points)Trips.point(k,name,x,y,z,a,.041,text,5.2);
 return {reserved,reservations,root}
})();
