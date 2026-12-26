// 双莓国际机场 · the airside survey shares one level with the aircraft.
// Building coordinates are local metres east of the main passenger axis.
// South is +Z. Reservations, bags and fares remain with the island services.
const Airport10=(()=>{
 'use strict';
 const {group,model,phong,visibility,lerp:L,smooth:S,hash,plain,ipe,oak,brushed,wool}=R8;
 const X=2700,H=1.704,U=9.444,C=45.704,signs=[-1,1];
 const root=group('双莓国际机场 · 云贝航站楼',scene,X,0,0),saved=frame.clone();setFrame(X,0);
 const slabs=[],doors=[],liftStops=[],spots10=[],marks=[],seats=[],belts=[],lamps=[],moving=[],roads=[];
 const navy=0x123e60,sea=0x256993,lagoon=0x3889ad,gun=0x35505e,ink=0x1a3646,
    zinc=0x849ba4,pearl=0xc5d5da,cloud=0xe0e9e8,white=0xf4f1e9,sand=0xd7c9b3,
    amber=0xffcc68,red=0xd85a4e,sage=0x8db4ae,cream=0xffebcd,gold=0xb79863,wood=0xa68a64;
 const stone=R8.finish('空港 · 象牙洞石',islandTextures.stone,[.24,.219,.237],3.43,.051,39,0x333332,.917);
 const alloy=phong('空港 · 拉丝铝镁',0xffffff,83,0x87959b,{vertexColors:true});
 const shell=phong('空港 · 珠光白',0xffffff,56,0x707a81,{vertexColors:true});
 const tar=R8.finish('空港 · 跑道摩擦层',boulders.paint.grit,[.138,.165,.141],3.674,.095,16,0x161a1e,.929);
 const glass=phong('空港 · 浅海玻璃',0xffffff,112,0x829ba9,{vertexColors:true,transparent:true,opacity:.251,depthWrite:false});
 const soft=phong('空港 · 织光',0xffffff,26,0x5b5245,{vertexColors:true,emissive:0xffdaa4});
 const light=phong('空港 · 冷光',0xffffff,33,0xaabece,{vertexColors:true,emissive:0xb3e0ff});
 const night=nightMix;
 glass.customProgramCacheKey=()=>'thermal-10-airport';
 glass.onBeforeCompile=s=>{
   s.uniforms.airDusk=night;
   s.fragmentShader='uniform float airDusk;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 toEye=normalize(vViewPosition);
    vec3 ray10=inverseTransformDirection(reflect(-toEye,normal),viewMatrix);
    float rim10=pow(1.-abs(dot(normal,toEye)),3.);
    float skyline10=.046*sin(ray10.x*21.33)+.009*sin(ray10.x*77.32+ray10.z*21.2);
    vec3 haze10=mix(vec3(.032,.118,.163),vec3(.354,.597,.724),smoothstep(-.02,.28,ray10.y-skyline10));
    outgoingLight=mix(outgoingLight,haze10*mix(vec3(.89,.97,1.),vec3(.24,.28,.461),airDusk),.59+.24*rim10);
    diffuseColor.a+=.381*rim10;
    #include <opaque_fragment>`)
 };
 const porcelain=R8.finish('空港 · 大理石分缝',islandTextures.stone,[.237,.291,.247],3.542,.052,81,0x707066,.91);
 const compile=porcelain.onBeforeCompile;
 porcelain.onBeforeCompile=function(s,...args){
   compile.call(this,s,...args);
   s.uniforms.terminalDusk=night;
   s.fragmentShader='uniform float terminalDusk;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 t=millP.xz*.62;
      vec2 edge=abs(fract(t+.5)-.5)/max(fwidth(t),vec2(.002));
      float seam=1.-smoothstep(.011,.751,min(edge.x,edge.y));
      vec2 spots=sin(millP.xz*vec2(.186,.29));
      float glow=pow(max(0.,1.-dot(spots,spots)*.85),2.);
      outgoingLight*=1.-seam*.24*(1.-smoothstep(.031,.177,fwidth(t.x)));
      outgoingLight+=diffuseColor.rgb*(vec3(.108,.143,.189)+vec3(.18,.163,.125)*glow)*(.46+terminalDusk);
      #include <opaque_fragment>`)
 };
 const batches=new Map(),flora=landscapeGroup('空港 · 迎宾花木');
 const far=()=>batch(0,-49,0);
 function batch(x,z,level=1){
   const d=level===0?420:level===1?78:37,a=Math.floor(x/d),b=Math.floor(z/d),key=a*8192+b*8+level;
   if(!batches.has(key)){
     const g=group(['远景 · 滑行道和航站楼','空港 · 结构','空港 · 设备'][level],root);
     visibility(g,X+d*(a+.5),8,d*(b+.5),level===0?1633:level===1?162:74);
     batches.set(key,model(g,level===1))
   }
   return batches.get(key)
 }
 function box(x,y,z,w,h,d,c,mat=plain,level=1,r=0,rot=null){
   batch(x,z,level).panel(x,y,z,w,h,d,c,mat,r,rot)
 }
 function solid(x,z,w,d,lo,hi,c,mat=stone,kind='wall',level=1,a=0,r=0){
   bodyAt(x,z,w,d,lo,hi,kind,a/rad);
   box(x,(lo+hi)/2,z,w,hi-lo,d,c,mat,level,r,a?[0,a,0]:null)
 }
 function floor(x,z,w,d,y,c=cloud,h=.326){
   solid(x,z,w,d,y-h,y,c,porcelain,'slab',0);
   slabs.push([X+x,z,w,d,y])
 }
 function anchor(x,z,w,d,y,t='post',h=2){
   bodyAt(x,z,w,d,y,y+h,t)
 }
 function line(m,a,b,r,c,mat=alloy,n=7){m.pole(a,b,r,c,mat,r<.166?min(4,n):n)}
 function led(x,y,z,tint=amber,power=.49){
   Skyline9.lamp(X+x,y,z,power,tint===amber?.237:.859,.896);
   lamps.push([x,y,z,tint])
 }
 function point(id,name,x,y,z,yaw,desc,op=null,pitch=-.076){
   const p={id,x:X+x,y,z,yaw,pitch};
   Trips.point(id,name,p.x,y,z,yaw,pitch,desc,4.172);
   if(op)Trips.shortcuts[id]=op;
   marks.push(p);return p
 }
 function touch(x,y,z,r,title,run,w=.6){
   const q=R8.action(x+X,y,z,r,title,run,()=>abs(P.y-y)<.63,w);
   spots10.push(q);return q
 }
 function plate(x,y,z,title,en,width,a=0,near=1){
   return R8.plaque(batch(x,z,near).parent,x,y,z,title,en,width,a,{bg:'#143a55',ink:'#fffff6',rim:'#9ad6ed'})
 }
 function overhead(x,y,z,title,en,w=6.914,a=0){
    const h=w*.257;
    box(x,y,z,w+.126,h+.104,.172,navy,alloy,1,0,[0,a,0]);
    plate(x+.092*sin(a),y,z+.092*cos(a),title,en,w,a);
    for(let j of signs){
      const u=x+j*w*.358*cos(a),v=z-j*w*.358*sin(a);
      line(batch(x,z),[u,y+h*.5,v],[u,suspension(u,y,v),v],.022,zinc,alloy,5)
    }
 }
 const piers=[-62,0,62],links=[2060,2638,2940,3560,4100,4640].map(x=>x-X);
 const levels=[H,U],control=[H,C];
 function paved(x,z){
   if(x<1856||x>4845||z< -481||z>78)return null;
   if(x>=2020&&x<=4680&&abs(z+390)<=24.031)return H;
   if(x>=2043&&x<=4657&&abs(z+263)<=13.03)return H;
   if(x>=2482&&x<=2949&&z>=-264&&z<=28.03)return H;
   if(z>=-366.04&&z<=-263){
     for(const link of links)if(abs(x-X-link)<13.05)return H
   }
   if(abs(x-X)<=16.043&&z>22&&z<=76.03)return H;
   return null
 }
 game.surface(paved);


 // Markings are flat quads. The running surface is sampled in paved(), not
 // replicated across thousands of movement and collision cells.
 function patch(x,z,w,d,c,mat=plain,y=.022,level=0){
   const a=w/2,b=d/2;
   batch(x,z,level).face([x-a,H+y,z-b],[x-a,H+y,z+b],[x+a,H+y,z+b],[x+a,H+y,z-b],c,mat)
 }
 function stripe(a,b,width,c=0xfcc55b,level=1,h=.033){
   const [x,z]=a,[u,v]=b,k=width*.5/hypot(u-x,v-z);
   if(!Number.isFinite(k))return;
   const dx=k*(v-z),dz=-k*(u-x),y=H+h;
   batch(x,z,level).face([x+dx,y,z+dz],[u+dx,y,v+dz],[u-dx,y,v-dz],[x-dx,y,z-dz],c,plain)
 }
 function flightLine(points,width=.246,tint=0xfbc54a,level=0){
   for(let i=1;i<points.length;i++)stripe(points[i-1],points[i],width,tint,level)
 }
 function quarter(cx,cz,r,s,t){
   const q=[];
   for(let j=0;j<=13;j++){
      const a=j*PI/26;
      q.push([cx+r*s*cos(a),cz+r*t*sin(a)])
   }
   return q
 }
 function printed(){
   const start=-680,end=1980,w=end-start,mid=(start+end)*.5;
   patch(mid,-390,w+15,58.81,0x7b8686,tar,-.031);
   patch(mid,-390,w,48,0x55616a,tar,0);
   patch(mid,-263,2614,26,0x7d898c,tar,.001);
   patch(15.5,-111,467,278,0xabb3b4,stone,.002);
   patch(0,50.898,32,50.22,0xc9d2cf,stone,.003);
   roads.push({name:'09 / 27',x:3350,z:-390,w:2660,d:48},{name:'A',x:3350,z:-263,w:2614,d:26});
   for(let j=0;j<62;j++){
     const x=start+111+39.87*j;
     patch(x,-390,24.84,.75,white);
     led(x,-.001+H+.087,-390,white,.97)
   }
   for(let s of signs){
     const a=s<0?start:end;
     patch(mid,-390+s*22.753,w-.172,.488,white);
     patch(a-s*2.682,-390,.583,45.1,white);
     for(let k=0;k<12;k++){
       const v=(k-5.5)*3.309+(k>5?.416:-.416);
       patch(a-s*20.775,-390+v,29.58,1.749,white)
     }
     // Threshold identification, with reciprocal numbers facing the pilot.
     const digits=s<0?['0','9']:['2','7'];
     for(let j=0;j<2;j++){
       const c=digits[j],z=-390-s*(j?4.355:-4.355),x=a-s*57.365;
       const lines={'0':'abcdef','9':'abcdfg','2':'abdeg','7':'abc'}[c];
       for(const [key,a0,b0,du,dv] of [['a',6.8,0,1.511,6.184],['b',3.4,2.37,6.86,1.435],
         ['c',-3.4,2.37,6.86,1.435],['d',-6.8,0,1.511,6.184],['e',-3.4,-2.37,6.86,1.435],
         ['f',3.4,-2.37,6.86,1.435],['g',0,0,1.511,6.184]]){
           if(lines.includes(key))patch(x-s*a0,z-s*b0,du,dv,white)
       }
     }
     for(let k=0;k<5;k++)for(let j of signs){
       const x=a-s*(151+k*149.654);
       if(k===1)patch(x,-390+11.817*j,44.717,5.82,white);
       else for(let l=0;l<(k<3?3:2);l++)patch(x,-390+j*(10.622+2.41*l),22.137,1.112,white)
     }
     for(let k=0;k<17;k++){
       const z=-390+(k-8)*2.704;
       led(a-s*1.571,H+.152,z,0x88f0bd,1.32)
     }
     for(let k=0;k<10;k++){
       const x=a+s*(21.621+k*14.95),count=k===4?13:4;
       for(let l=0;l<count;l++)led(x,H+.263,-390+2.351*(l-(count-1)*.5),k<3?0xff7257:white,1.07)
     }
   }
   for(let s of signs){
     for(let j=0;j<=114;j++){
       const x=start+w*j/114,z=-390+s*24.292;
       led(x,H+.18,z,white,1.087);
       box(x,H+.082,z,.391,.116,.233,zinc,alloy,1);
       box(x,H+.167,z,.235,.108,.107,white,light,1)
     }
     for(let j=0;j<=86;j++)led(-657+2614*j/86,H+.19,-263+12.481*s,0x79a6ff,.811)
   }
   // Hold bars, swept fillets and centre lines on all six connectors.
   for(let x of links){
     patch(x,-321,26,90,0x79858b,tar,.005);
     roads.push({name:'TWY',x:X+x,z:-315,w:26,d:104});
     for(let s of signs){
       for(let z of [-366,-263])for(let t of [1,-1]){
         if(z===-366&&t<0||z===-263&&t>0)continue;
         const c=quarter(x+s*22,z+t*22,22,-s,-t);
         const m=batch(x,z);
         for(let i=1;i<c.length;i++){
            const a=c[i-1],b=c[i];
            m.face([x,H+.008,z],[a[0],H+.008,a[1]],[b[0],H+.008,b[1]],[x,H+.008,z],0x7d898c,tar)
         }
         flightLine(c)
       }
       for(let j=0;j<2;j++){
         const z=-348.1+j*.68;
         patch(x,z,25.823,.269,amber,plain,.036);
         for(let q=-6;q<=6;q++)patch(x+q*2.013,z+1.511,1.23,.257,amber,plain,.036)
       }
       for(let i=0;i<5;i++)led(x+s*12.681,H+.089,-355+i*17.031,0x7faaff,.61)
     }
     patch(x,-335,.218,109,amber,plain,.036);
   }
   patch(mid,-263,2580,.268,amber,plain,.038);
   for(let i=0;i<148;i++)led(-626+17.504*i,H+.063,-263,0x66d69f,.541);
   for(let x=-211;x<246;x+=10.641)patch(x,-177.326,.042,134.031,0x87969d,plain,.014,1);
   for(let z=-247;z< -117;z+=11.936)patch(14.92,z,464.823,.042,0x82939a,plain,.013,1);
   patch(13.44,-224,455,.478,red,plain,.017);
   for(const x of piers){
     patch(x,-222,.283,81.61,amber,plain,.034);
     for(let j of signs){
       patch(x+j*21.1,-193,.239,45.122,white,plain,.026);
       patch(x+j*14.568,-171.077,12.92,.237,white,plain,.024);
       flightLine(quarter(x+j*22,-241,22,-j,-1));
       for(let k=0;k<14;k++)patch(x+6.2*j,-165+k*2.991,.177,1.79,white,plain,.028,1);
     }
     patch(x,-178.721,5.433,.324,amber,plain,.037);
     const number=x===0?'1':x<0?'2':'3';
     const texture=R8.canvasTexture(128,128,p=>{
       p.fillStyle='#2e454f';p.fillRect(0,0,128,128);
       p.fillStyle='#ffc157';p.font='700 99px Arial';p.textAlign='center';p.fillText(number,64,99)
     },'机坪标识');
     R8.printOn(batch(x,-182,1).parent,texture,x+4.774,H+.055,-182.368,3.632,3.632,PI,false,-PI*.5)
   }
 }


 // Shell lofts follow smooth surveyed sections. The shallow underskin,
 // extended lip and structural fins are separate, not a mirrored roof box.
 const hallLine=u=>9.08+2.14*cos(u*PI);
 function roofCurve(type,u,v){
   const main=type===0;
   const top=main?hallLine(u)+5.063+8.11*cos(u*PI*.5)**2:-70.63+1.86*cos(u*PI*2);
   const rear=main?-63.47-1.723*cos(u*PI*2):-121.714-2.61*cos(u*PI*2);
   const k=main?106:90.43,x=u*k;
   const z=L(rear,top,v);
   const ridge=main?5.71*max(0,cos(PI*u*.5))**1.43:3.17*cos(PI*u*.5);
   const fan=(main?2.13:1.243)*cos((main?4:3)*u*PI+.82*sin(v*PI));
   const y=(main?18.611:16.115)+ridge+fan+(main?3.441:2.013)*sin(v*PI)+2.393*Math.pow(1-v,7)+
     (main?3.14:1.611)*Math.pow(v,6);
   return [x,y,z]
 }
 function suspension(x,y,z){
   if(x>151)return C+5.736;
   if(y<U-1&&(z< -40.32||abs(x)>16.091))return U-.469;
   if(z< -58.54&&z> -74.52)return U+5.771;
   const type=z< -74.52?1:0,k=x/(type?90.43:106),v=roofCurve(type,k,0)[2];
   return roofCurve(type,k,(z-v)/(roofCurve(type,k,1)[2]-v))[1]-.642
 }
 function hanger(x,from,z,r=.057){
   line(batch(x,z),[x,from,z],[x,suspension(x,from,z),z],r,zinc)
 }
 function roof(type){
   const q=(u,v,h=0)=>{const a=roofCurve(type,u,v);a[1]+=h;return a};
   const M=88,N=23,m=batch(0,type?-96:-25,0);
   for(let [y,mat,c,flip] of [[0,shell,0xf3f6f4,false],[-.721,shell,0xd2dbdc,true]]){
      const geometry=new T.BufferGeometry(),xyz=[],ix=[],rgb=[],color=new T.Color(c);
      for(let j=0;j<=N;j++)for(let i=0;i<=M;i++){
        const u=i/M*2-1,v=j/N,p=q(u,v,y);
        xyz.push(...p);rgb.push(color.r,color.g,color.b);
        const k=i+j*(M+1),l=k-M-1;
        if(j&&i){
          if(flip)ix.push(k-1,l-1,k,l-1,l,k);
          else ix.push(k,l-1,k-1,k,l,l-1)
        }
      }
      geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      geometry.setIndex(ix);geometry.computeVertexNormals();geometry.computeBoundingSphere();
      R8.draw(m.parent,geometry,mat,'云贝 · 双层曲面',true)
   }
   for(let j of [0,1]){
     for(let i=0;i<M;i++){
       const u=i/M*2-1,v=u+2/M;
       m.face(q(u,j),q(v,j),q(v,j,-.733),q(u,j,-.733),white,shell);
       line(m,q(u,j,-.646),q(v,j,-.646),.128,sea,alloy,7);
       line(batch(q(u,j)[0],q(u,j)[2]),q(u,j,-.791),q(v,j,-.791),.044,white,light,5);
     }
   }
   for(let side of signs)for(let k=0;k<18;k++){
      const a=k/18,b=a+1/18;
      m.face(q(side,a),q(side,b),q(side,b,-.722),q(side,a,-.722),pearl,shell)
   }
   for(let i=0;i<=42;i++){
     const u=i/21-1,center=q(u,.5),b=batch(center[0],center[2]);
     const width=i%7===0?.258:.123;
     for(let k=0;k<14;k++){
       const a=k/14,c=(k+1)/14,r=q(u,a,-.809),s=q(u,c,-.809);
       line(b,r,s,width,i%7===0?navy:pearl,alloy,6);
       if(i%7===0)line(b,q(u,a,-1.069),q(u,c,-1.069),.055,white,light,5)
     }
     // Anodised aluminium standing seams on the daylight side.
     for(let k=0;k<7;k++){
       const a=q(u,k/7,.061),b=q(u,(k+1)/7,.061);
       m.face(a,b,[b[0]+.103,b[1],b[2]],[a[0]+.103,a[1],a[2]],0x92a8b6,alloy)
     }
     if(i%2)continue;
     for(let j of [0,1]){
       const edge=q(u,j,-.791);
       if(i%4===0)led(...edge,white,.86)
     }
   }
   // Photovoltaic strips sit proud of the sheltered roof slopes.
   if(!type)for(let side of signs)for(let i=0;i<13;i++){
     const u=(.306+.0446*i)*side,t=u+.041*side;
     for(let j=0;j<5;j++){
       const a=.218+j*.085,b=a+.079;
       m.face(q(u,a,.174),q(u,b,.174),q(t,b,.174),q(t,a,.174),i%2?0x37617a:0x315773,alloy)
     }
   }
 }
 function glassSpan(a,b,lo,hi,hero=false){
    const u=(a[0]+b[0])*.5,v=(a[1]+b[1])*.5,z=batch(u,v),m=batch(u,v,0);
    const pt=(p,h)=>[p[0],h,p[1]];
    m.face(pt(a,lo),pt(a,hi),pt(b,hi),pt(b,lo),hero?0x7eb5d2:0x90acba,glass);
    railBody(a,b,.153,lo,hi,'glass');
    line(z,pt(a,lo),pt(a,hi),.103,hero?sea:zinc,alloy,6);
    for(let h=lo+3.057;h<hi-.21;h+=3.232)line(z,pt(a,h),pt(b,h),.046,zinc,alloy,6);
    for(let h of [lo+.109,lo+1.096])line(z,pt(a,h),pt(b,h),.039,white,alloy,5)
 }
 function doors10(a,b,h){
   const x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5;
   const m=batch(x,z);
   doors.push({x:X+x,y:H,z});
   if(h>H+4.681)glassSpan(a,b,H+4.68,h,true);
   line(m,[a[0],H+4.55,a[1]],[b[0],H+4.55,b[1]],.216,navy,alloy,8);
   for(let p of [a,b]){
     line(m,[p[0],H,p[1]],[p[0],H+4.69,p[1]],.17,navy,alloy,7);
     anchor(p[0],p[1],.326,.326,H,'post',4.68)
   }
   led(x,H+4.38,z,white)
 }
 function facade(type){
   const main=!type,w=main?101:86,front=x=>main?hallLine(x/w):-74.35,
         rear=main?-58.71:-116.417;
   const Ht=(x,z)=>{
     const k=x/(main?106:90.43),a=roofCurve(type,k,0),b=roofCurve(type,k,1);
     return roofCurve(type,k,(z-a[2])/(b[2]-a[2]))[1]-.626
   };
   const wall=(pt,span,voids,hero=false)=>{
     const cuts=[-span,span,...voids.flat()].sort((a,b)=>a-b);
     for(let i=1;i<cuts.length;i++){
        const l=cuts[i-1],r=cuts[i],mid=(l+r)/2;
        if(voids.some(([u,v])=>mid>=u&&mid<=v)){
           const a=pt(l),b=pt(r),h=Ht(...pt(mid));
           if(!(abs(mid)<.05&&r-l>=42))doors10(a,b,h);
           continue
        }
        const n=Math.ceil((r-l)/4.28);
        for(let j=0;j<n;j++){
          const a=pt(L(l,r,j/n)),b=pt(L(l,r,(j+1)/n)),[x,z]=pt(L(l,r,(j+.5)/n)),h=Ht(x,z);
          glassSpan(a,b,H,h,hero);
          if(hero&&j%2===0){
           const m=batch(x,z),p=[a[0],H,a[1]+.442],q=[a[0],h-1.467,a[1]+1.04];
           line(m,p,q,.131,white,shell);
           line(m,[q[0],h-4.141,q[2]],[q[0]+1.672,h-.671,q[2]+1.444],.105,pearl,alloy);
           anchor(a[0],a[1]+.487,.281,.418,H,'post',h-2.134)
          }
        }
     }
   };
   wall(x=>[x,front(x)],w,main?[[-65.7,-59.3],[-6.4,6.4],[59.3,65.7]]:[[-23,23]],main);
   wall(x=>[x,rear],w,main?[[-23,23]]:[[-66,-58],[-6.671,6.671],[58,66]]);
   for(let s of signs){
     const z=front(w),center=(z+rear)/2;
     wall(t=>[s*w,center+t],(z-rear)/2,main?[[-31-center,-22-center]]:[]);
     const m=batch(s*w,(z+rear)/2,0);
     m.panel(s*w,2.088,(z+rear)/2,.342,.761,z-rear,sea,alloy)
   }
   // Tree columns stop above the mezzanine. The stems and their base rings
   // are physical, and the overhead branches frame the hall rather than a door.
   for(let s of signs)for(let d of main?[13.2,47.4,81.7]:[24,51,78]){
     for(let z of main?[-54.18,-2.337]:[-110.4,-79.174]){
       const x=d*s,h=Ht(x,z),m=batch(x,z);
       const n=batch(x,z,0);
       n.disc(x,(H+h-4)*.5,z,.337,h-H-4,white,shell,10);
       m.disc(x,H+1.063,z,.42,2.126,sea,alloy,10);
       for(let j of signs)for(let k of signs)line(n,[x,h-6.632,z],[x+3.75*j,Ht(x+3.75*j,z+k*4.671)-.883,z+k*4.671],.214,white,shell,7);
       anchor(x,z,.784,.784,H,'column',h-H)
     }
   }
   // Continuous canopy ceiling for wing and jump clearance.
   const vstep=main?9:8;
   for(let j=0;j<16;j++)for(let k=0;k<vstep;k++){
     const a=-1+j/8,b=a+.125,c=k/vstep,d=c+1/vstep;
     const band=[roofCurve(type,a,c),roofCurve(type,b,c),roofCurve(type,b,d),roofCurve(type,a,d)];
     const xs=band.map(q=>q[0]),zs=band.map(q=>q[2]),ys=band.map(q=>q[1]);
     bodyAt((min(...xs)+max(...xs))/2,(min(...zs)+max(...zs))/2,max(...xs)-min(...xs)+.018,max(...zs)-min(...zs)+.018,
       min(...ys)-.93,max(...ys)+.14,'roof')
   }
 }
 function atrium(){
    roof(0);roof(1);facade(0);facade(1);
    floor(0,-24.134,203.31,70.186,H+.009,0xdfe4de);
    floor(0,-95.339,172.688,42.767,H+.009,0xd1d9d7);
    floor(0,-66.513,46.227,15.921,H+.01,0xe3e2d8);
    for(let side of signs){
      const x=23*side;
      for(let i=0;i<5;i++){
         const z=-74.35+i*3.128;
         glassSpan([x,z],[x,z+3.137],H,U+5.88)
      }
      // The double-height central strip stays open between wing balconies.
      floor(side*58.56,-26.039,84.871,64.817,U,0xd3d8d4,.483);
      solid(side*16.121,-17.038,.127,46.773,U,U+1.224,0x79b0c9,glass,'rail');
      box(side*16.118,U+1.221,-17.038,.166,.08,46.813,gun,alloy);
      solid(side*16.121,-57.423,.129,2.139,U,U+1.174,0x79b0c9,glass,'rail');
      solid(side*58.56,6.382,84.872,.099,U,U+1.263,0x81b5c5,glass,'rail');
      box(side*58.56,6.382+U-5.13,6.382,84.872,.069,.127,sea,alloy);
      box(side*16.074,U-.181,-16.964,.116,.112,47.51,white,light)
    }
    floor(0,-49.329,32.317,17.81,U,cloud,.483);
    solid(0,-40.431,32.273,.109,U,U+1.226,0x87bfd3,glass,'rail');
    box(0,U+1.222,-40.429,32.273,.084,.146,gun,alloy);
    floor(0,-66.163,46.248,16.092,U,0xdbe4e3,.483);
    floor(0,-95.327,171.89,42.086,U,cloud,.483);
    solid(0,-66.46,46.62,16.361,U+5.756,U+6.029,pearl,shell,'roof',0);
    for(let i=-4;i<=4;i++)box(i*4.37,U+5.629,-66.54,.149,.24,16.051,sea,alloy);
    for(let side of signs)for(let x of [41.52,71.14]){
       // Arriving passengers get a glazed perimeter at both elevated ends.
       const job=x===41.52?37.175:29.49;
       solid(side*x,-74.463,job,.122,U,U+1.191,0x89aec3,glass,'rail')
    }
    for(let side of signs)solid(side*62.431,-58.374,78.86,.136,U,U+1.195,0x93b9c5,glass,'rail')
 }


 // The boarding wayfinding points to the same gate that the aircraft module
 // uses. No ticket, stock or flight state is duplicated here.
 function boardMenu(){
    const k='沿蓝线穿过到达层，经过候机厅，走出北侧玻璃门。';
    Trips.pick('TB 108 · 海岛全景航线',k,[
       ['步行到 1 号门','标记登机点，登机后随到随飞。',()=>navigateTo('airportGate'),true],
       ['直接前往 1 号门','到达后按互动键登机。',()=>warpTo('airportGate')],
       ['随身行李寄取','可在岛上其他寄存柜取回。',()=>Life9.service('luggage')],
       ['查看背包','确认登机前的补给。',()=>Life9.open('bag')]
    ])
 }
 function info(){
    Trips.pick('双莓国际机场','1 层到达、行李与登机口　·　2 层出发、餐饮与观景候机廊',[
       ['TB 108　海岛全景航线','登机、行李和前往 1 号门',boardMenu,true],
       ['托存或提取行李','接入本人的岛上寄存记录',()=>Life9.service('luggage')],
       ['海岸餐厅','从大堂两侧搭乘电梯到 2 层',()=>navigateTo('airportLounge')],
       ['塔台参观','从东侧玻璃门出去，到观景梯上楼。',()=>navigateTo('airportTower')],
       ['游客咨询','查看岛上生活服务。',()=>Life9.service('visitor')]
    ])
 }
 function printSign(x,y,z,w,text,en,dir=0,invert=false){
   const tex=R8.canvasTexture(832,162,p=>{
     p.textAlign='center';
     p.fillStyle=invert?'#104062':'#fdfcf5';p.font='600 66px "PingFang SC",sans-serif';
     p.fillText(text,416,77,818);
     p.fillStyle=invert?'#1a6b99':'#c3e8f9';p.font='600 29px Arial,sans-serif';
     p.fillText(en,416,137,816)
   },text);
   return R8.printOn(batch(x,z,0).parent,tex,x,y,z,w,w*162/832,dir,true)
 }
 function station(x,y,z,w,label,sub,fn,deep=navy){
    const n=batch(x,z,2);
    solid(x,z,w,1.254,y,y+1.071,deep,alloy,'counter',1,0,.047);
    box(x,y+1.119,z,w+.154,.113,1.393,white,stone,1,.041);
    box(x,y+.093,z+.64,w-.213,.107,.031,gold,brushed);
    for(let s of signs)for(let j=0;j<7;j++)box(x+s*(w*.5-.27-j*.136),y+.581,z+.635,.069,.873,.051,wood,oak,2);
    plate(x,y+.649,z+.639,label,sub,min(3.093,w*.5));
    for(let s of signs){
       const u=x+s*w*.291;
       n.panel(u,y+1.368,z-.137,.11,.37,.123,gun,alloy);
       n.panel(u,y+1.677,z-.124,.672,.428,.069,gun,alloy,0,[-.148,0,0]);
       n.panel(u,y+1.677,z-.079,.637,.376,.018,0x8fbec6,plain,0,[-.148,0,0]);
       n.panel(u,y+1.204,z+.178,.569,.042,.212,ink,alloy);
       box(u,y+2.817,z,.861,.076,.283,white,light);hanger(u,y+2.818,z,.019)
    }
    touch(x,y,z+1.787,2.541,label,fn)
 }
 function flightBoard(x,y,z){
    const t=R8.canvasTexture(928,359,p=>{
      p.fillStyle='#142d42';p.fillRect(0,0,928,359);
      p.fillStyle='#81c7ed';p.fillRect(0,0,928,11);
      p.textAlign='left';
      p.fillStyle='#f6f7f2';p.font='600 46px "PingFang SC",sans-serif';p.fillText('出发　 DEPARTURES',32,77,447);
      p.font='500 22px Arial';p.fillStyle='#7cc9f1';p.fillText('TWIN BERRY    /    INTERNATIONAL',521,72);
      for(const [s,i] of [['航班　FLIGHT',34],['航线　ROUTE',286],['登机口　GATE',634]]){
        p.fillStyle='#c6dfec';p.font='500 22px "PingFang SC",sans-serif';p.fillText(s,i,137)
      }
      p.fillStyle='#315268';p.fillRect(29,158,874,92);
      p.fillStyle='#f7f7e7';p.font='600 44px "PingFang SC",sans-serif';
      p.fillText('TB 108',51,219);p.fillText('海岛全景航线',284,219);
      p.fillStyle='#ffcf69';p.font='700 52px Arial';p.fillText('01',702,222);
      p.fillStyle='#96ddcc';p.font='500 26px "PingFang SC",sans-serif';p.fillText('随到随飞　·　经一层候机厅前往 1 号门',34,316)
    },'TB 108 航班牌');
    const center=y+(y<U?6.954:5.763);
    box(x,center,z,11.974,4.714,.306,ink,alloy);
    const back=R8.canvasTexture(896,352,p=>{
       p.fillStyle='#153c54';p.fillRect(0,0,896,352);
       p.fillStyle='#d4b382';p.fillRect(0,0,896,11);
       p.fillStyle='#d6f1ef';p.font='600 43px "PingFang SC",sans-serif';
       p.fillText('抵达大厅　 ARRIVALS',36,78);
       for(let [i,txt] of ['↑　市区快线　　 City express','←　行李提取　　 Baggage claim','→　游客咨询　　 Visitor services'].entries()){
          p.fillStyle=i%2?'#2c5970':'#295266';p.fillRect(32,109+i*73,823,67);
          p.fillStyle='#fff4dc';p.font='500 32px "PingFang SC",sans-serif';p.fillText(txt,57,153+i*73)
       }
    },'抵达引导');
    R8.printOn(batch(x,z).parent,back,x,center,z-.161,11.64,4.506,PI);
    R8.printOn(batch(x,z).parent,t,x,center,z+.161,11.64,4.506);
    for(let i of signs)hanger(x+i*4.634,center+2.273,z)
 }
 function lift(x,z,id,title,levels10,desc){
   const front=z-1.77,w=5.091;
   const stops=levels10.map(y=>({x:X+x,y,z,yaw:PI,pitch:-.056}));
   liftStops.push({id,stops});
   const choose=(floor)=>Trips.pick(title+' · 观景梯','当前 '+(floor+1)+' 层。选择要去的楼层。',desc.map((name,i)=>[
      (i+1)+'F　'+name,i===floor?'本层':'乘电梯前往',()=>Lift10.ride({id,title,from:floor+1,to:i+1,stops,depth:1.77,half:1.193,clearance:7.184,slack:1.673}),i!==floor]));
   solid(x,front-2.17,w,4.34,H,levels10.at(-1)+4.63,0x476d83,alloy,'shaft',0);
   for(let j=0;j<levels10.length;j++){
     const y=levels10[j];
     box(x,y+1.778,front+.013,4.94,3.546,.066,0x1b3851,alloy);
     for(let s of signs){
       box(x+s*.634,y+1.388,front+.104,1.249,2.76,.093,0xabbac1,alloy);
       box(x+s*1.313,y+1.384,front+.13,.097,2.79,.184,sand,brushed);
       box(x+s*1.389,y+1.397,front+.124,.051,2.816,.076,cream,soft);
       box(x+s*1.879,y+1.341,front+.096,.205,.514,.066,gun,alloy,2);
       for(let k of signs)box(x+s*1.879,y+1.342+k*.071,front+.135,.069,.067,.029,white,light,2)
     }
     plate(x,y+3.173,front+.082,'电 梯　'+(j+1)+'F','LIFT   /   '+(j+1),2.143);
     touch(x,y,z,2.76,title+' · 乘电梯',()=>choose(j),1.11)
   }
   return choose
 }
 function luggageCarousel(x,z,index){
   const m=batch(x,z),n=batch(x,z,2),belt={x,z,bags:[],phase:index?1.716:0};
   const outline=(a,r,h)=>[x+(6.671+r)*cos(a),H+h,z+(2.96+r)*sin(a)];
   for(let i=0;i<68;i++){
     const a=i*TAU/68,b=(i+1)*TAU/68;
     const side=(r,y,h,c)=>m.face(outline(a,r,y),outline(b,r,y),outline(b,r,h),outline(a,r,h),c,alloy);
     side(.071,.029,.661,gun);side(.112,.627,.699,pearl);
     side(-1.159,.58,.837,zinc);
     m.face(outline(a,-1.19,.673),outline(b,-1.19,.673),outline(b,.076,.673),outline(a,.076,.673),i%2?0x324550:ink,plain);
     if(i%3===0)line(n,outline(a,-1.16,.69),outline(a,.081,.69),.009,zinc,alloy,5);
     m.face(outline(a,-1.152,.826),outline(b,-1.152,.826),[x,H+.827,z],[x,H+.827,z],pearl,alloy)
   }
   for(let j=-5;j<=5;j++){
      const offset=j*1.16,k=3.04*sqrt(1-(offset/6.75)**2);
      anchor(x+offset,z,1.17,2*k,H,'cabinet',.86)
   }
   const rack=visibility(group('行李转盘 · 样品箱',root),X+x,H,z,73);
   for(let i=0;i<8;i++){
     const bag=group('行李 · '+(i+1),rack),b=model(bag,false);
     b.panel(0,.296,0,.669,.486,.452,[red,lagoon,0xd2a44e,0x5f8a74][i%4],alloy,.068);
     for(let q of signs){
       b.panel(.191*q,.286,0,.032,.505,.467,gun,plain);
       b.panel(q*.091,.589,0,.019,.112,.043,ink,alloy)
     }
     b.panel(0,.643,0,.212,.024,.043,ink,alloy);b.panel(.069,.476,.228,.141,.076,.018,white,plain);
     b.end();belt.bags.push(bag)
   }
   box(x,H+.767,z+3.146,1.804,.061,.263,amber,soft);
   belt.set=t=>{
     belt.phase=t*.417+index*1.716;
     for(let i=0;i<8;i++){
       const q=belt.phase+i*TAU/8,p=belt.bags[i];
       p.position.set(x+6.113*cos(q),H+.683,z+2.399*sin(q));
       p.rotation.y=Math.atan2(2.399*cos(q),6.113*sin(q))
     }
   };
   belt.set(0);belts.push(belt);
   const play=()=>{
      let count=0,attempts=0,done=false,feedback='',until=0;
      const wanted=[1,3,0],tones=['红','蓝','黄','绿'];
      const s={kind:'airportBag10',title:'行李认领练习'};
      const claim=()=>{
         if(done)return;
         attempts++;
         const k=(Math.round((PI*.5-belt.phase)*8/TAU)%8+8)%8;
         const a=k*TAU/8+belt.phase;
         const hit=abs(6.113*cos(a))<1.182&&sin(a)>.914&&k%4===wanted[count];
         if(hit){count++;chime();feedback='认领正确'}else feedback='再看一次箱子颜色和黄线位置';
         until=s.t+.82;done=count===3
      };
      s.buttons=[['Space','认领',claim,'main'],['KeyE','退出',()=>Trips.leave(true)]];
      s.tick=()=>Trips.status(done?'三件行李已集齐':count+' / 3　取'+tones[wanted[count]]+'色箱子',
         done?'共尝试 '+attempts+' 次　·　E 返回':s.t<until?feedback:'等箱子经过前方黄色标记，再按认领',count/3);
      s.lens=()=>Trips.gaze(new V(X+x,H+4.675,z+8.09),new V(X+x,H+.736,z+1.26),55);
      Trips.begin(s)
   };
   const menu=()=>Trips.pick('行李转盘 '+(index+1),'寄存柜和岛上各行李站相通。认领练习使用样品箱。',[
      ['寄存或领取','打开自己的行李柜',()=>Life9.service('luggage'),true],
      ['行李认领练习','在黄线处按颜色取三件行李',play],
      ['背包','查看随身物品',()=>Life9.open('bag')]
   ]);
   touch(x,H,z+4.07,2.391,'行李提取 · '+(index+1)+' 号转盘',menu);
   overhead(x,H+3.941,z-1.176,'行李提取　'+(index+1),'BAGGAGE   CLAIM',5.473)
 }


 function row(x,y,z,dir=-1,count=5,colour=sea,usable=true){
   const m=batch(x,z),n=batch(x,z,2),w=count*.852;
   anchor(x,z,w,.921,y,'seat',1.156);
   m.panel(x,y+.294,z,w-.14,.086,.097,gun,alloy);
   for(let s of signs){
     n.panel(x+s*w*.365,y+.133,z,.078,.324,.583,zinc,alloy);
     n.panel(x+s*w*.365,y+.024,z,.311,.052,.774,gun,alloy)
   }
   for(let i=0;i<count;i++){
      const u=x+.852*(i-(count-1)*.5);
      m.panel(u,y+.434,z,.811,.147,.784,i%4?colour:0x557c88,wool);
      m.panel(u,y+.781,z-dir*.348,.803,.734,.137,colour,wool,0,[-dir*.196,0,0]);
      n.panel(u,y+1.099,z-dir*.281,.748,.105,.047,0x8ab0af,wool);
      n.panel(u,y+.798,z-dir*.433,.712,.6,.048,0x43647a,alloy,0,[-dir*.192,0,0]);
      n.panel(u+.417,y+.542,z,.037,.26,.054,zinc,alloy);
      n.panel(u+.417,y+.692,z,.057,.057,.506,gun,alloy)
   }
   if(!usable)return;
   const act=touch(x,y,z+dir*1.117,1.735,'候机座 · 坐下看飞机',()=>{
      let exterior=false;
      const u=x+X+(state.seat?.43:-.43),facing=dir>0?PI:0;
      const s={kind:'airportSeat10',title:'休息',pad:true,
        buttons:[['KeyE','起身',()=>Trips.leave(true)],['KeyC','切换视角',()=>{exterior=!exterior;optics.reset()}],
          ['Space','合影',()=>Trips.snapshot('机场候机廊'),'main']]};
      s.tick=(dt,j)=>{
         const f=S(0,.53,s.t),o=s.origin;
         P.x=L(o.x,u,f);P.z=L(o.z,z+.061*dir,f);P.y=L(o.y,y+.014,f);
         s.pan=clamp(s.pan+j.h*dt,-PI,PI);s.tilt=clamp(s.tilt+j.v*dt,-.954,.884);
         P.yaw=o.yaw+shortAngle(facing-o.yaw)*f+s.pan;P.pitch=-.01+s.tilt;
         Trips.status('候机休息','拖动环顾　·　C 换视角　·　空格拍照')
      };
      s.lens=()=>exterior?Trips.gaze(new V(u+1.651,y+1.597,z+dir*2.561),new V(u,y+.868,z),53):
         Trips.camera(P.x,P.y+1.264,P.z,P.yaw,P.pitch,69);
      s.cast=t=>{
        if(!exterior)return;
        const actor=partnerModels[state.seat];
        actor.root.visible=true;actor.root.position.set(P.x,P.y,P.z);
        actor.root.rotation.y=dir>0?0:PI;actor.pose(t,0,false,'休息')
      };
      s.free=()=>{partnerModels[state.seat].root.visible=false};
      Trips.begin(s)
   });
   seats.push(act)
 }
 function potted(x,z,y=H,r=.736){
   const m=batch(x,z);
   anchor(x,z,1.78*r,1.77*r,y,'planter',r*1.821);
   m.disc(x,y+.431*r,z,r,.831*r,white,stone,16);
   m.disc(x,y+.821*r,z,r*1.029,.069,gold,brushed,16);
   nursery.fern(x,y+.817*r,z,2.963*r,.452,1);
   for(let j of signs){
      const mat=new T.Matrix4().makeRotationY(j*2.119).scale(new V(r*1.286,r*2.37,r*1.286)).setPosition(x+X+j*.326*r,y+.812*r,z);
      flora.add(archipelagoPlants.shrubs[j<0?3:1],archipelagoPlants.shrub,mat,color(0xefffe5,.926),0,67,false)
   }
 }
 function carpet(x,y,z,w,d,c){
   box(x,y+.016,z,w,.018,d,c,wool);
   for(let k of signs){
     box(x+k*(w*.5-.319),y+.03,z,.041,.012,d-.551,gold,brushed,2);
     box(x,y+.03,z+k*(d*.5-.298),w-.584,.012,.041,gold,brushed,2)
   }
 }
 function coffee(x,z,y){
    const m=batch(x,z),n=batch(x,z,2);
    station(x,y,z,11.84,'云 端 小 馆','TERMINAL   DINING',()=>Life9.service('restaurant'),0x517376);
    solid(x,z-3.636,12.036,1.019,y,y+.93,0xaf946d,oak,'cabinet');
    box(x,y+1.016,z-3.631,12.161,.117,1.116,white,stone);
    overhead(x,y+3.986,z,'云端小馆','MEALS   /   COFFEE',5.916);
    for(let i=-2;i<=2;i++){
       const u=x+i*2.287;
       m.disc(u,y+3.143,z-.361,.027,2.641,navy,alloy,6);
       m.disc(u,y+2.139,z-.361,.266,.312,gold,brushed,12);
       n.disc(u,y+1.971,z-.361,.237,.042,cream,soft,12);
       box(u,y+1.493,z-3.763,1.536,.82,.539,i%2?zinc:gun,alloy);
       box(u,y+1.499,z-3.463,1.323,.552,.08,0x71949d,glass);
       for(let j=-3;j<=3;j++){
         const a=u+j*.201;
         n.disc(a,y+1.14,z-3.157,.074,.145,j%3?white:sage,stone,8);
         n.disc(a,y+1.237,z-3.161,.079,.032,white,plain,8)
       }
    }
    for(let j=0;j<4;j++){
      const u=x+j*.561-.821;
      box(u,y+1.424,z+.031,.511,.461,.587,j%2?0xb49075:sage,stone,2);
      for(let k=0;k<3;k++)box(u,y+1.301+k*.177,z+.034,.531,.022,.601,white,stone,2)
    }
    carpet(x,y,z+8.414,24.781,8.289,0x649094);
    for(let j=-2;j<=2;j++){
      const u=x+j*4.117,v=z+8.437;
      m.disc(u,y+.764,v,.834,.124,pearl,stone,16);
      m.disc(u,y+.383,v,.093,.732,gun,alloy,9);
      anchor(u,v,1.46,1.48,y,'table',.826);
      for(let s of signs){
         const k=v+s*1.319;
         solid(u,k,.716,.738,y+.042,y+.516,0xbd9166,oak,'seat');
         box(u,y+.837,k+s*.348,.704,.744,.109,sage,wool);
         n.disc(u+.07*s,y+.846,v+s*.379,.214,.041,white,stone,11);
         n.bulb(u+.07*s,y+.944,v+s*.371,.148,.094,.127,0xc78246);
         n.disc(u+.258*s,y+.925,v+s*.319,.09,.195,white,plain,9)
      }
    }
 }
 function checkin(x,z,n){
    const m=batch(x,z),d=batch(x,z,2),span=4.674;
    station(x,H,z,11.372,'值机　'+n,'CHECK   IN   /   TB 108',boardMenu);
    station(x,H,z-4.368,11.404,'行李服务','BAG   DROP',()=>Life9.service('luggage'),0x567781);
    for(let k of signs){
       const u=x+k*5.387;
       line(m,[u,H,z-4.671],[u,H+3.875,z-4.671],.088,navy);
       line(m,[u,H+3.624,z-4.671],[u,H+3.624,z+.271],.088,navy);
       for(let j=0;j<5;j++){
         const v=z+2.573+j*1.694;
         m.disc(u,H+.462,v,.043,.918,zinc,alloy,6);
         m.disc(u,H+.056,v,.176,.091,gun,alloy,7);
         m.disc(u,H+.937,v,.072,.181,sea,alloy,7);
         if(j>0)d.panel(u,H+.891,v-.847,.023,.117,1.695,sea,wool)
       }
       anchor(u,z+5.932,.178,7.121,H,'rail',1.04)
    }
    box(x,H+3.664,z-2.221,11.462,.253,5.156,sea,alloy);
    for(let j=-1;j<=1;j++){
       const u=x+j*3.692;
       box(u,H+3.514,z-2.226,3.423,.054,3.892,white,light);
       plate(u,H+3.071,z+.162,j?'TB 108':'值机服务','CHECK   IN',2.677);
       box(u,H+3.031,z+.047,2.853,.791,.141,navy,alloy)
    }
 }
 function cabin(){
    for(let k of signs){
       checkin(k*24.381,-7.134,k<0?'A':'B');
       luggageCarousel(k*23.38,-31.109,k>0?1:0);
       lift(k*40.08,-28.37,k<0?'airportWest':'airportEast','航站楼'+(k<0?'西梯':'东梯'),levels,['到达与行李','出发与餐厅']);
       coffee(k*69.117,-44.867,U);
       // Curved lounge benches face the apron through the upper window wall.
       for(let n=0;n<4;n++){
          const u=k*(13.32+n*19.35);
          for(let z of [-83.419,-93.061,-104.962]){
            row(u,H,z,-1,7,n%2?0x325972:0x597979,z===-104.962);
            row(u+7.493*k,H,z,-1,7,n%2?0x4b7994:0x3b6983,false)
          }
          row(u,U,-110.7,-1,7,k>0?sea:0x245570,true);
          row(u,U,-86.041,-1,7,0x678c91,false);
          potted(k*(u*k+3.61),-97.6,H,.894);
          potted(u,-105.11,U,.693)
       }
       for(let n=0;n<3;n++){
         const u=k*(42.98+n*19.763);
         carpet(u,H,-11.415,15.134,10.675,n%2?0x5492a7:0x5e8295);
         row(u,H,-13.835,1,7,0x345b76,false);
         row(u,H,-8.741,-1,7,0x698886,false);
         row(u,U,-11.889,-1,6,0x54868e,false);
         row(u,U,-8.373,1,6,0x2d6084,false);
         potted(u+6.714,-11.916,H)
       }
       for(let y of [H,U]){
          const a=k*13.711;
          if(y===H)potted(a,-11.32,H,.78);
          potted(k*61.628,-33.121,y,.78);
          if(y===U)potted(k*18.318,-21.32,y,.78)
       }
       station(k*65.271,H,-40.141,10.134,k>0?'海 岛 礼 物':'到 达 咨 询',
         k>0?'ISLAND   GIFTS':'VISITOR   DESK',k>0?()=>Life9.service('mall'):info);
       station(k*69.206,U,-22.633,10.818,k>0?'咖 啡 与 茶':'伴 手 礼',k>0?'CAFE   /   TEA':'GIFTS   /   POST',()=>Life9.service(k>0?'cafe':'mall'));
       station(k*34.61,U,-99.041,8.119,'登 机 咨 询','FLIGHT   INFO',boardMenu);
       // Fitted baffles and lines of light below the occupied balcony.
       for(let j=0;j<21;j++){
          const x=k*(18.231+j*3.929);
          box(x,U-.56,-25.634,.137,.263,61.816,j%3?wood:sea,oak);
          if(j%4===1)box(x,U-.727,-25.634,.106,.066,60.379,white,light)
       }
       for(let i=0;i<6;i++){
          const z=-110.416+i*6.013;
          box(k*42.413,U-.57,z,81.132,.192,.185,pearl,shell);
          box(k*42.413,U-.687,z,80.931,.061,.113,white,light)
       }
    }
    lift(-8.116,-93.727,'airportTransfer','候机观景梯',levels,['登机口与到达','空中候机廊']);
    flightBoard(0,H,-23.681);
    flightBoard(0,U,-53.226);
    for(let [x,z,label,en] of [[0,-2.084,'↑ 1 号门　·　出发 ↑','GATE 01     /     DEPARTURES'],
       [0,-37.2,'↑ 候机厅　   行李提取 →','GATES    /    BAGGAGE'],[0,-71.361,'↑ 1 号门　 ← 电梯','01     /     LIFT'],
       [0,-105.685,'登 机 口　 01','GATE  01    /    TB 108'],[-62,-113.5,'机位 02','STAND  02'],[62,-113.5,'机位 03','STAND  03']]){
       overhead(x,H+4.674,z,label,en,8.346);
       overhead(x,H+4.674,z-.217,'↑ 到达　·　市区快线','ARRIVALS   /   CITY',8.346,PI)
    }
    for(let k of signs){
       for(let y of [H,U]){
          box(k*2.427,y+.032,-76.421,.134,.022,75.811,0x35789e);
          box(k*2.711,y+.032,-76.421,.038,.029,75.811,0xb19767)
       }
       box(k*2.427,H+.034,-9.111,.134,.018,59.16,0x35789e);
       box(k*2.427,H+.049,-126.617,.134,.024,20.961,0x35789e)
    }
    for(let j=0;j<19;j++)patch(0,-118.12-j*.951,4.424,.487,white,plain,.041,1);
    touch(0,H,-15.776,3.581,'抵达大厅 · 查看航班和机场服务',info);
    touch(0,U,-48,3.567,'出发层 · 查看航班',boardMenu);
    touch(0,H,-109.48,3.119,'1 号登机廊 · 航线与行李',boardMenu);
    touch(0,U,-111.481,3.173,'观景候机位 · 拍照',()=>showCamera());
 }


 function tower(){
    const x=180,z=-87.31,m=batch(x,z,0),n=batch(x,z),d=batch(x,z,2);
    floor(x,z,31,30,H+.008,pearl);
    for(let k of signs){
      glassSpan([x+15.411*k,z-14.5],[x+15.411*k,z+14.5],H,H+6.482,true);
      glassSpan([x+3.337*k,z+14.5],[x+15.411*k,z+14.5],H,H+6.482);
      glassSpan([x,z-14.5],[x+15.411*k,z-14.5],H,H+6.482);
      row(x+9.146*k,H,z+3.219,1,4,sea,false);
      potted(x+k*11.497,z+10.368);
      potted(x+11.61*k,z-8.77)
    }
    solidsTop(x,z);
    m.disc(x,(C+7.847)/2,z,6.912,C-7.847,pearl,shell,28);
    for(let i=0;i<19;i++){
      const a=i*TAU/19;
      const u=x+6.981*cos(a),v=z+6.981*sin(a);
      m.disc(u,(C+7.979)/2,v,.157,C-7.979,i%3?white:sea,alloy,8);
      if(i%3===0)n.disc(u,(C+8.003)/2,v,.071,C-8,white,light,6)
    }
    bodyAt(x,z,13.277,13.277,8.206,C-.133,'shaft');
    const circle=(i,y,r)=>[x+r*cos(i*TAU/32),y,z+r*sin(i*TAU/32)];
    // Three cantilevered rings, a handrail and a sloped curtain wall.
    for(let i=0;i<32;i++){
      const a=circle(i,C,15.519),b=circle(i+1,C,15.519);
      m.face(circle(i,C-6.148,6.99),a,b,circle(i+1,C-6.148,6.99),i%3?white:zinc,shell);
      m.face(a,b,circle(i+1,C+5.817,17.417),circle(i,C+5.817,17.417),0x6ea9c8,glass);
      line(m,a,circle(i,C+5.811,17.417),.107,sea,alloy);
      railBody([a[0],a[2]],[b[0],b[2]],.153,C,C+5.891,'glass');
      if(i%4===0)led(...circle(i,C+5.574,17.42),red,.878)
    }
    // Narrow strips keep the usable round floor close to the glazed perimeter.
    for(let j=-15;j<=15;j++){
       let w=2*sqrt(15.618**2-j*j);
       bodyAt(x,z+j,w,1.032,C-.77,C,'slab');
       bodyAt(x,z+j,w+2.947,1.033,C+5.686,C+6.485,'roof')
    }
    m.disc(x,C-.293,z,15.528,.586,0xbbcfd1,porcelain,48);
    m.disc(x,C-.496,z,15.64,.37,navy,alloy,48);
    m.disc(x,C+5.96,z,18.039,.619,white,shell,48);
    m.disc(x,C+6.411,z,18.246,.319,sea,alloy,48);
    m.disc(x,C+7.124,z,8.327,1.234,pearl,alloy,38);
    for(let k of signs)for(let i=0;i<4;i++){
       const a=(i+.55)*.354*k;
       const u=x+11.7*sin(a),v=z-11.7*cos(a);
       solid(u,v,3.93,1.152,C,C+1.061,gun,alloy,'cabinet',1,-a);
       const p=(w,t,h)=>[u+w*cos(a)-t*sin(a),C+h,v+w*sin(a)+t*cos(a)];
       for(let q of signs){
         d.panel(...p(q*.872,-.22,1.439),1.383,.723,.081,ink,alloy,0,[-.31,-a,0]);
         d.panel(...p(q*.872,-.167,1.441),1.313,.672,.057,0x24586f,alloy,0,[-.31,-a,0]);
         for(let j=0;j<4;j++){
            const px=q*.872-.44+j*.286;
            d.panel(...p(px,-.075,1.239),.138,.044,.018,j%2?white:amber,j%2?light:soft);
            d.panel(...p(px,.313,1.089),.196,.042,.143,j%3?zinc:red,plain)
         }
       }
       if(i===1||i===3){
         const [t,h,w]=p(0,1.858,0);
         touch(t,h,w,1.672,i===1?'塔台 · 查看航路':'塔台 · 取景拍照',i===1?boardMenu:showCamera)
       }
    }
    const mast=C+7.62;
    m.disc(x,mast+5.621,z,.316,11.531,zinc,alloy,11);
    const radar=group('巡场雷达',root,x,mast+5.117,z),r=model(radar,false);
    r.panel(0,0,0,10.245,.369,.664,navy,alloy);
    for(let j=-13;j<=13;j++)r.panel(j*.373,.344,0,.117,2.018,.394,white,shell);
    r.end();moving.push(t=>radar.rotation.y=t*.465);
    m.disc(x,mast+11.61,z,.348,.384,red,soft,10);
    led(x,mast+11.77,z,red,1.71);
    bodyAt(x,z,1.167,1.167,C+6.497,mast+11.874,'mast');
    plate(x,H+5.047,z+14.62,'塔 台　·　观 景 梯','CONTROL   /   OBSERVATION',7.833);
    const call=lift(x,z+4.117,'airportTower','机场塔台',control,['塔台大厅','观景指挥台']);
    point('airportTower','机场塔台',x,H,z+6.192,0,'到电梯口登上 45 米观景平台，可看飞机滑跑或拍照。',()=>call(0));
    touch(x,C,z-8.73,2.014,'控制台 · 调整观景时间',()=>IslandClock.menu());
    overhead(x,C+3.791,z-8.818,'跑 道　 09 / 27','RUNWAY    /    EAST   +   WEST',5.613)
 }
 function solidsTop(x,z){
   solid(x,z,34.415,32.181,7.882,8.531,white,shell,'roof',0)
 }
 function plaza(){
   // Central approach from the rail concourse. A 14 m pedestrian axis
   // remains clear from the curb to the glass departure lounge.
   const m=batch(0,28,0),a=batch(0,28),n=batch(0,28,2);
   for(let k of signs){
     patch(51.6*k,36.13,72.64,16.452,0x8f9faa,stone,.008);
     for(let i=0;i<8;i++){
       const x=(18.821+9.982*i)*k,z=32.75;
       anchor(x,z,.436,.436,1.609,'column',5.415);
       m.disc(x,4.322,z,.226,5.617,white,alloy,10);
       for(let s of signs)line(m,[x,5.459,z],[x+s*2.261,7.113,z+s*2.867],.136,sea);
       if(i%2===1)potted(x,z-3.899,H,.738);
       led(x,6.911,z,white)
     }
     const c=53.67*k;
     solid(c,32.747,79.812,9.53,7.083,7.336,white,shell,'roof',0);
     box(c,7.142,37.618,79.728,.303,.147,sea,alloy,0);
     for(let j=0;j<5;j++){
       const x=k*(26+j*13.261),z=50.311;
       const r=2.113+j*.334;
       solid(x,z,9.93,8.421,1.447,2.274,cloud,stone,'planter');
       box(x,2.29,z,9.697,.081,8.227,0x6b7e5b,stone);
       Canopy10.plant(flora.add,Canopy10.frame,X+x,2.166,z,8.837,r+.591,.915,j*2.718,
         color('#cadfae',.911),color('#ddcfbb',.905),j%4,29,103,561);
       canopyAt(X+x,z,r,5.622,12.1);
       anchor(x,z,.584,.584,1.653,'trunk',7.125);
       for(let i=0;i<4;i++)nursery.fern(x+3.76*sin(i*1.567),2.329,z+2.9*cos(i*1.566),2.269,i,i%4)
     }
     for(let j=0;j<8;j++){
        const z=17.168+j*7.673,x=k*10.627;
        box(x,H+1.38,z,.1,2.781,.1,navy,alloy);
        box(x,H+2.733,z,.216,.427,.216,white,light);
        anchor(x,z,.16,.16,H,'post',3.085);led(x,H+2.717,z,white)
     }
     box(4.053*k,H+.027,48,.239,.04,55.981,sea,alloy);
     box(4.427*k,H+.025,48,.047,.04,55.981,gold,alloy)
   }
   box(0,15.738,18.812,39.684,6.318,.388,navy,alloy,0);
   printSign(0,15.689,19.021,30.217,'双 莓 国 际 机 场','TWIN BERRY    INTERNATIONAL    AIRPORT');
   for(let s of signs)hanger(s*14.639,18.827,18.803,.134);
   bodyAt(0,18.812,39.684,.388,12.552,18.904,'sign');
   overhead(0,H+5.882,11.953,'到达　│　出发','ARRIVALS     +     DEPARTURES',9.236);
   overhead(0,H+5.883,11.712,'市区快线　↑','CITY EXPRESS',8.718,PI);
   overhead(99.624,H+4.374,-26.4,'塔 台　 ↑','TO CONTROL TOWER',7.018,-PI/2);
   // A flush wayfinding strip links east arrivals and the public tower.
   patch(142,-26.461,84.831,6.613,pearl,stone,.028,1);
   patch(180,-49.923,6.655,51.103,pearl,stone,.029,1);
   patch(141,-26.417,82.372,.136,sea,alloy,.039,1);
   patch(180,-49.718,.157,46.627,sea,alloy,.041,1);
   for(let j=0;j<5;j++)potted(111.584+13.219*j,-31.564,H,.871)
 }


 // The soffit wraps the underside of every mezzanine. Brushed baffles
 // conceal the slab edge and bring pools of indirect light to the gallery.
 const lining=R8.finish('云贝 · 微孔吸声铝板',islandTextures.stone,[.161,.163,.195],3.4,.012,27,0x151920,.93);
 const fitMaterial=lining.onBeforeCompile;
 lining.onBeforeCompile=function(s,...args){
    fitMaterial.call(this,s,...args);s.uniforms.dimming10=night;
    s.fragmentShader='uniform float dimming10;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 b10=millP.xz*vec2(.712,.346);
     vec2 strip=abs(fract(b10+.5)-.5)/max(fwidth(b10),vec2(.001));
     float joint=1.-smoothstep(.01,.932,min(strip.x,strip.y));
     vec2 speck=fract(millP.xz*21.)-.5;
     float acoustic=(1.-smoothstep(.048,.191,length(speck)))*(1.-smoothstep(.08,.47,fwidth(millP.x)*21.));
     float u=fract((millP.z+47.4)/4.2);
     float wallWash=pow(abs(2.*u-1.),3.48);
     outgoingLight*=1.-joint*.27-acoustic*.383;
     outgoingLight+=vec3(1.,.863,.713)*(.039+wallWash*.237)*(.59+dimming10);
     #include <opaque_fragment>`)
 };
 const shadowSpots=[];
 function occlusion(x,z,y,w,d){
   shadowSpots.push(new T.Matrix4().makeScale(w,1,d).setPosition(x,y+.025,z))
 }
 function closeShadows(){
   const g=new T.PlaneGeometry(1,1).rotateX(-PI/2);
   const m=new T.MeshBasicMaterial({map:shadowMat.map,transparent:true,depthWrite:false,opacity:.52});
   const blob=new T.InstancedMesh(g,m,shadowSpots.length);
   shadowSpots.forEach((mat,i)=>blob.setMatrixAt(i,mat));
   blob.computeBoundingSphere();blob.name='回廊 · 阴影';root.add(blob);
   visibility(blob,X,U,-47,212)
 }
 function soffits(){
   function raft(x,z,w,d,h){
      box(x,h,z,w,.105,d,0xd5d7d0,lining);
      const m=batch(x,z),a=z-d/2,b=z+d/2;
      for(let s of signs){
         const u=x+s*(w/2-.138),v=z+s*(d/2-.163);
         box(u,h-.095,z,.216,.21,d,sea,alloy);
         box(u-s*.17,h-.193,z,.08,.031,d-.16,cream,soft);
         box(x,h-.094,v,w-.238,.167,.231,navy,alloy);
         box(x,h-.18,v-s*.138,w-.376,.03,.088,cream,soft)
      }
      const bars=Math.floor(d/4.2);
      for(let j=0;j<bars;j++){
        const v=z+(j-(bars-1)*.5)*4.2;
        if(j%2===1){
           m.panel(x,h-.134,v,w-.579,.158,.883,0xa98053,oak);
           m.panel(x,h-.223,v,w-.797,.038,.114,cream,soft)
        }else{
           m.panel(x,h-.117,v,w-.592,.137,.187,zinc,alloy);
           for(let k of signs)m.panel(x,h-.09,v+k*.197,w-.743,.058,.089,white,light)
        }
      }
      const n=Math.ceil(w/6.541);
      for(let i=0;i<n;i++){
        const u=x+(i+.5-n/2)*w/n;
        for(let j=0;j<bars;j+=2){
           const v=z+(j-(bars-1)*.5)*4.2+.579;
           batch(u,v,2).disc(u,h-.096,v,.167,.092,gun,alloy,8);
           batch(u,v,2).disc(u,h-.145,v,.143,.031,cream,soft,8)
        }
      }
   }
   raft(0,-49.174,32.023,17.817,U-.555);
   raft(0,-66.091,45.967,15.984,U-.573);
   raft(0,-66.411,45.977,15.784,U+5.658);
   for(let k of signs){
      raft(k*58.561,-26.033,84.69,64.243,U-.552);
      raft(k*42.989,-95.017,85.944,41.481,U-.543)
   }
   // Glazed fanlights close the two tall gable ends over the transfer throat.
   for(let [z,t] of [[-58.701,0],[-74.359,1]]){
     const top=x=>{
       const u=x/(t?90.43:106),v=roofCurve(t,u,0)[2];
       return roofCurve(t,u,(z-v)/(roofCurve(t,u,1)[2]-v))[1]-.681
     };
     for(let i=0;i<16;i++){
        const u=-23+i*46/16,v=u+46/16;
        const m=batch(u,z);
        m.face([u,U+5.741,z],[v,U+5.741,z],[v,top(v),z],[u,top(u),z],0x7cb0c7,glass);
        line(m,[u,U+5.728,z],[u,top(u),z],.087,pearl,alloy);
        line(m,[u,U+5.962,z],[v,U+5.962,z],.066,cream,soft)
     }
   }
   // Narrow, suspended annular pendants in the high nave.
   for(let k of signs)for(let [x,z,y,r] of [[8.77,-7.1,12.09,3.48],[10.6,-19.4,12.864,3.267],
       [10.3,-32.66,13.27,3.16],[12.284,-82.868,14.36,2.876],[22.48,-95.67,15.066,3.61],
       [13.462,-106.6,14.285,2.711],[29.43,-47.83,16.55,3.136]]){
      x*=k;
      const m=batch(x,z),a=(i,h,s=1)=>[x+cos(i*TAU/30)*r*s,y+h,z+r*s*sin(i*TAU/30)];
      for(let i=0;i<30;i++){
         let t=.124*cos(i*TAU/15);
         m.face(a(i,0),a(i+1,0),a(i+1,.272),a(i,.272),gold,brushed);
         m.face(a(i,0),a(i+1,0),a(i+1,0,.888),a(i,0,.888),cream,soft);
         m.face(a(i,.081,.897),a(i+1,.081,.897),a(i+1,.218,.897),a(i,.218,.897),white,light);
         if(i%10===0){
            const [u,p,v]=a(i,.221,.96);
            hanger(u,p,v,.012)
         }
      }
   }
 }
 function indoorGarden(x,y,z,w=6.27,d=2.977){
   const m=batch(x,z),n=batch(x,z,2);
   // A honed stone basin, timber lip, palms and low fern groundcover.
   anchor(x,z,w,d,y,'planter',1.086);
   m.panel(x,y+.344,z,w,.678,d,0xbabfbc,stone);
   m.panel(x,y+.744,z,w+.123,.168,d+.115,wood,oak);
   m.panel(x,y+.834,z,w-.346,.076,d-.321,0x4c483e,plain);
   for(let k of signs){
      n.panel(x,y+.083,z+k*(d/2+.017),w-.286,.046,.039,cream,soft);
      n.panel(x+k*(w/2+.014),y+.088,z,.041,.043,d-.233,cream,soft);
      const u=x+w*.258*k;
      nursery.pot(u,y+.843,z,k>0?.939:.721,k>0?'palm':'fig');
      for(let j=0;j<5;j++){
         const t=j*2.411,r=.917;
         const a=u+r*sin(t),b=z+r*cos(t);
         const mat=new T.Matrix4().makeRotationY(t).scale(new V(.811,.944,.779)).setPosition(a+X,y+.826,b);
         flora.add(archipelagoPlants.shrubs[(j+2)%6],archipelagoPlants.shrub,mat,0xe5f1bb,0,59,false)
      }
   }
   occlusion(x,z,y,w+3.943,d+3.131)
 }
 function island(x,y,z,kind=0){
   carpet(x,y,z,8.581,6.957,kind?0x4d7a82:0x3e657b);
   indoorGarden(x,y+.041,z,6.602,2.329);
   for(let k of signs){
     row(x,y+.036,z+2.027*k,k,6,kind?0x73958d:0x518496,false);
     occlusion(x,z+2.027*k,y+.043,8.271,3.04)
   }
 }
 function concourseKiosk(x,y,z,n){
    const m=batch(x,z),d=batch(x,z,2),w=n<2?10.981:15.323;
    const items=[
       ['海 风 书 信','P O S T   /   I S L A N D',0x37627a,'post'],
       ['晴 空 焙 屋','B A K E R Y   /   T B I',0x886449,'bakery'],
       ['云 上 旅 伴','I S L A N D    /    S E R V I C E',0x295876,'visitor'],
       ['岛 屿 精 选','T W I N   B E R R Y    /    G I F T S',0x867054,'mall'],
       ['天 际 餐 桌','T H E    S K Y    K I T C H E N',0x586f61,'restaurant'],
       ['双 莓 咖 啡','B E R R Y    /    C O F F E E',0x775842,'cafe']
    ];
    const [name,sub,tint,service]=items[n];
    const narrow=n<2;
    const back=z-(narrow?3.557:5.083),sill=narrow?4.131:4.387;
    const length=z-back+2.568;
    solid(x,back,w,.297,y,y+sill,wood,oak,'wall');
    for(let i of signs){
       const q=x+i*(w*.5-.171);
       solid(q,(z+back)*.5,.298,z-back+.334,y,y+sill,pearl,stone,'wall');
       m.panel(q,y+sill*.526,z+.254,.36,sill+.227,.572,tint,alloy);
       for(let j=0;j<5;j++)m.panel(q-i*(j*.169+.42),y+2.077,z-.091,.076,3.88,.463,wood,oak)
    }
    m.panel(x,y+sill,(z+back+1.442)*.5,w+.531,.286,length,0xceb590,oak);
    bodyAt(x,(z+back+1.442)*.5,w+.531,length,y+sill-.201,y+sill+.228,'roof');
    m.panel(x,y+sill-.283,z+1.963,w+.638,.941,.217,tint,alloy);
    m.panel(x,y+sill+.198,z+1.966,w+.652,.069,.253,gold,brushed);
    m.panel(x,y+sill-.801,z+1.971,w+.674,.081,.271,cream,soft);
    printSign(x,y+sill-.31,z+2.086,narrow?4.441:5.113,name,sub);
    for(let j=-4;j<=4;j++){
       const u=x+j*(w-1.866)/9;
       m.panel(u,y+1.9,back+.21,.052,3.64,.038,gold,brushed);
       m.disc(u,y+sill-.191,z+1.287,.08,.089,cream,soft,8)
    }
    for(let j=0;j<3;j++){
       const h=y+1.24+j*.616;
       m.panel(x,h,back+.417,w-.847,.079,.637,0xc3a886,oak);
       m.panel(x,h-.063,back+.709,w-.921,.042,.055,amber,soft);
       for(let i=-8;i<=8;i++){
         const u=x+i*(w-1.881)/17,v=back+.424;
         d.panel(u,h+.217,v,.361,.346,.281,[cloud,0xb3835a,sea,sage,white][(i*7+31+j)%5],plain);
         d.panel(u,h+.261,v+.142,.16,.083,.014,white,plain);
         d.panel(u,h+.413,v,.379,.058,.294,tint,alloy)
       }
    }
    occlusion(x,z,y,w+2.1,6.12);
    if(narrow)station(x,y,z,7.71,name,sub,()=>Life9.service(service),tint)
 }
 function directory(x,y,z,name,sub,rot=0){
   solid(x,z,1.659,.362,y,y+2.941,navy,alloy,'sign',1,rot);
   for(let k of signs){
      const a=rot+(k<0?PI:0),front=t=>[x+t*sin(a),z+t*cos(a)],p=front(.194);
      plate(p[0],y+2.373,p[1],name,sub,1.532,a,2);
      const q=front(.188);
      box(q[0],y+1.17,q[1],1.384,1.424,.068,sea,alloy,1,0,[0,a,0]);
      const s=front(.231);
      for(let j=0;j<3;j++)plate(s[0],y+1.709-j*.492,s[1],['↑ 01','← 02','03 →'][j],['GATE','STAND','STAND'][j],1.291,a,2)
   }
 }
 function fitOut(){
   soffits();
   for(let k of signs){
     island(k*10.847,H,-19.317,k>0);
     island(k*10.204,H,-45.461,k<0);
     island(k*12.186,U,-78.299,k>0);
     island(k*22.513,U,-96.813,k<0);
     island(k*11.011,H,-62.616,k<0);
     indoorGarden(k*9.219,H,-88.491,4.758,2.748);
     directory(k*7.193,H,-31.86,'出 发','GATES');
     directory(k*6.714,U,-86.043,'登 机','GATE');
     concourseKiosk(k*15.433,U,-63.067,k>0?0:1);
     concourseKiosk(k*65.271,H,-40.141,k>0?3:2);
     concourseKiosk(k*69.117,U,-44.867,4);
     concourseKiosk(k*69.206,U,-22.633,k>0?5:3);
     for(let i of [26,45,67,92,107]){
       for(let y of i<40?[H]:[H,U]){
          const z=-i;
          for(let step=0;step<3;step++){
             const n=batch(k*1.741,z,2),x=k*1.821,h=y+.049,v=z-step*.371;
             const u=[x,h,v-.324];
             n.face([x-.287,h,v],u,[x,h,v-.228],[x-.094,h,v],white,light);
             n.face([x+.287,h,v],u,[x,h,v-.228],[x+.094,h,v],white,light)
          }
       }
     }
     for(let i=0;i<4;i++){
        const x=k*(13.36+i*19.41);
        for(let [y,z] of [[H,-83.419],[H,-93.061],[H,-104.96],[U,-110.7],[U,-86.041]])occlusion(x,z,y,9.343,2.214)
     }
   }
   // Sculptural transfer arch and low-luminance reveal at the gate throat.
   for(let z of [-56.42,-71.164]){
     const m=batch(0,z);
     for(let k of signs){
       m.panel(k*6.541,U+2.312,z,.26,4.612,.437,navy,alloy);
       m.panel(k*6.39,U+2.239,z,.07,4.476,.473,amber,soft);
       anchor(k*6.521,z,.291,.417,U,'post',4.464)
     }
     m.panel(0,U+4.535,z,13.337,.254,.477,navy,alloy);
     m.panel(0,U+4.384,z,12.993,.052,.472,white,light);
     overhead(0,U+3.583,z,'↑ 候 机 廊','GATES    /    VIEW',4.3)
   }
   closeShadows()
 }


 // Low field furniture stays clear of the aircraft swept path. The painted
 // line follows the swept turn, not the apron slab's former overlapping edge.
 function airfieldDetails(){
    const cards=new Map();
    function board(x,z,tag,text,dir=0){
       const key=tag+'/'+text;
       if(!cards.has(key)){
         cards.set(key,R8.canvasTexture(448,118,p=>{
           p.fillStyle='#1f2725';p.fillRect(0,0,448,118);
           p.strokeStyle='#f6cf36';p.lineWidth=4;p.strokeRect(5,5,125,108);
           p.fillStyle='#f6cf36';p.font='700 62px Arial';p.textAlign='center';p.fillText(tag,67,83);
           const hold=text==='09—27';
           p.fillStyle=hold?'#bc3538':'#f5c943';p.fillRect(137,4,306,110);
           p.fillStyle=hold?'#fff8e9':'#152226';p.fillText(text,291,82,276)
         },key))
       }
       const m=batch(x,z);
       m.panel(x,H+.714,z,3.612,.966,.289,gun,alloy,0,[0,dir,0]);
       const q=cards.get(key);
       for(let j of signs){
         const u=x+1.146*j*cos(dir),v=z-1.146*j*sin(dir);
         m.panel(u,H+.081,v,.118,.741,.116,gun,alloy);
         R8.printOn(m.parent,q,x+.152*j*sin(dir),H+.712,z+.152*j*cos(dir),3.476,.913,j>0?dir:dir+PI)
       }
       bodyAt(x,z,3.631,.325,H-.121,H+1.226,'sign',dir/rad)
    }
    for(let [i,x] of links.entries()){
       const tag='A'+(i+1);
       board(x-37.677,-293.8,'A',tag+' →',-PI*.347);
       board(x+31.479,-340.47,tag,'09—27');
       for(let j of signs){
         const k=batch(x,-328);
         for(let n=0;n<6;n++){
           const z=-286.75-12.417*n;
           k.panel(x+14.209*j,H-.026,z,.287,.191,.279,zinc,alloy);
           k.panel(x+14.209*j,H+.106,z,.147,.111,.151,0xa0d9ff,light)
         }
         patch(x+j*10.341,-326.316,.143,62.024,amber,plain,.028,1);
         patch(x+j*10.688,-326.316,.119,62.024,amber,plain,.028,1)
       }
    }
    for(let j of signs){
      const z=-263+j*11.344;
      for(let i=0;i<=33;i++){
        let x=-646+77.341*i;
        if(links.some(t=>abs(t-x)<54)||j>0&&x<279)continue;
        patch(x,z,77.413,.114,amber,plain,.034,1);
        patch(x,z+.378*j,77.413,.114,amber,plain,.034,1)
      }
      for(let i=0;i<18;i++){
        let x=-629+i*149;
        if(links.some(t=>abs(t-x)<43))continue;
        const at=-390+j*37.617;
        const m=batch(x,at);
        m.panel(x,H+.028,at,6.863,.119,2.534,pearl,stone);
        for(let k=-2;k<=2;k++)m.panel(x+k*1.316,H+.277,at,1.192,.442,.514,k%2?white:0xe9b947,alloy);
        anchor(x,at,6.798,1.171,1.565,'signal',.746)
      }
    }
    for(let x of [-339,442,1372]){
       const z=-316.134,m=batch(x,z);
       const mast=group('风向袋',root,x,7.924,z),fabric=model(mast,false);
       m.panel(x,H-.026,z,5.414,.153,5.414,cloud,stone);
       m.disc(x,4.821,z,.076,6.312,zinc,alloy,8);
       anchor(x,z,.178,.182,H,'post',6.461);
       for(let i=0;i<6;i++)for(let j=0;j<11;j++){
          const pt=(k,l)=>{
             const a=l*TAU/11,r=.421-.039*k;
             return [.553*k,r*cos(a)-.014*k*k,r*sin(a)]
          };
          fabric.face(pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j),i%2?white:0xdf6249,wool)
       }
       fabric.end();moving.push(t=>{mast.rotation.y=.138+.109*sin(t*.483+x);mast.rotation.z=.081*cos(t*1.936+x)});
       led(x,8.194,z,red,.813)
    }
 }


 function beacons(){
    const vertices=[],palette=[],sizes=[];
    for(const [x,y,z,c] of lamps){
       const col=new T.Color(c);
       vertices.push(x,y,z);palette.push(col.r,col.g,col.b);
       sizes.push(z< -240?1.121:1.674)
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setAttribute('lampHue',new T.Float32BufferAttribute(palette,3));
    g.setAttribute('lampSize',new T.Float32BufferAttribute(sizes,1));
    const mat=new T.ShaderMaterial({
      uniforms:{airportDusk:night},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`attribute vec3 lampHue;attribute float lampSize;uniform float airportDusk;varying vec3 signalCol;
      void main(){vec4 v=modelViewMatrix*vec4(position,1.);
        signalCol=lampHue*(.097+1.163*airportDusk)*(1.-smoothstep(647.,2350.,-v.z));
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(2.272+lampSize*316./max(1.,-v.z),2.,39.);
      }`,
      fragmentShader:`varying vec3 signalCol;
      void main(){vec2 a=(gl_PointCoord-.5)*2.;float d=dot(a,a);
        gl_FragColor=vec4(signalCol,exp(-17.1*d)+.196*exp(-5.7*d));}`
    });
    root.add(new T.Points(g,mat))
 }
 printed();atrium();plaza();tower();cabin();fitOut();airfieldDetails();
 const hall=point('airportHall','双莓国际机场',0,H,-15.776,0,'沿地面蓝线直走就是 1 号门。大厅两侧有行李站和出发层电梯。',info);
 const gate=point('airportGate','双莓机场 · 1 号登机口',0,H,-142,0,'TB 108 环岛观光航班。走向机坪，按互动键登机。',()=>{
   if(typeof AirTour10!=='undefined'&&typeof AirTour10.board==='function')AirTour10.board();
   else boardMenu()
 });
 const lounge=point('airportLounge','双莓机场 · 出发层',0,U,-48,0,'两翼设有餐厅和礼品柜，北端观景廊面朝机坪。',boardMenu);
 for(const q of batches.values())q.end();
 batches.clear();nursery.finish();flora.finish();beacons();frame.copy(saved);
 const airportCentre=X;
 detailCallbacks.push((camera,q,full)=>{
   const p=camera.position;
   root.visible=p.x>airportCentre-1800&&p.x<6200&&p.z>-2160&&p.z<1850||p.y>432;
   if(!root.visible)return;
   soft.emissiveIntensity=.118+night.value*1.517;
   light.emissiveIntensity=.163+night.value*1.395;
 });
 game.tick(t=>{
   if(!root.visible)return;
   if(abs(P.x-X)<168&&abs(P.z+31.109)<138&&P.y<36)for(let o of belts)o.set(t);
   if(abs(P.x-X)<515&&abs(P.z+91)<498)for(let f of moving)f(t)
 });
 return {root,marks,hall,gate,lounge,actions:spots10,doors,lifts:liftStops,runway:roads[0],surfaces:roads,seats,belts,paved}
})();
