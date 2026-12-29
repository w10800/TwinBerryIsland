// 海镜与岩木 · 床头小展。坐标是镶嵌板上的米数。
// Curved ribbons have a central ridge, a cut edge, and a narrow return
// into the backing. Their shadows and highlights turn with the camera.
const Marquetry103=(()=>{
 'use strict';
 const {hash}=R8;
 const brass=0xe4ae62,ivory=0xffedc3,sage=0x89b79e,copper=0xba6c42,blue=0x488c99;
 const relief=[
   ['北上','白铜鱼群与蓝漆',0x173b4c],
   ['翼下','云母与烟色黄铜',0x24424d],
   ['螺旋潮','珍珠母与赭石',0x632f28],
   ['海月','贝母与苔色珐琅',0x1d443e],
   ['并行','缎面铜与海绿釉',0x213e47],
   ['潮汐树','紫铜海扇与白砂',0x294b50],
   ['鹦鹉螺','螺钿与青瓷釉',0x203743],
   ['风带','银叶与矿物蓝',0x20415d],
   ['蕨影','染色椴木与铜丝',0x233f32],
   ['霜落','银杏与金箔',0x3d362c],
   ['雨后','荷叶与贝珠',0x4a6051],
   ['竹窗','金丝竹与青水漆',0x193e3d]
 ];
 // Curated by room and view, never randomised at load. Positive numbers
 // refer to the photographic catalogue, negatives to relief studies above.
 const ocean=[-1,81,91,-2,68,132,-3,103,86,-4,104,1,-5,16,89,-6,171,9,-7,100,62,-8,72,24];
 const woods=[-9,19,126,-10,123,51,-11,140,143,-12,167,121];
 const glaze=R8.phong('镶嵌 · 釉底',0xffffff,17,0x141819,{vertexColors:true});
 const leaf=R8.phong('镶嵌 · 螺钿',0xffffff,57,0x806e50,{vertexColors:true});
 for(const [i,m]of [glaze,leaf].entries()){
   m.userData.islandLight=true;
   m.customProgramCacheKey=()=>'marquetry103/'+i;
   m.onBeforeCompile=sh=>{
      sh.uniforms.nightGallery=nightMix;
      sh.fragmentShader='uniform float nightGallery;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
         float grazing=1.-abs(dot(normalize(vViewPosition),normal));
         vec3 key103=vec3(1.,.934,.823)*(.24+nightGallery*.16);
         vec3 leaf103=(.08+.64*pow(grazing,2.4))*vec3(.937,.77,.53);
         outgoingLight=min(outgoingLight,1.47*diffuseColor.rgb+.018)+diffuseColor.rgb*key103+${i?'leaf103':'vec3(0.)'};
         #include <opaque_fragment>`)
   }
 }
 const exhibitions=[];
 function sculpt(m,k){
   const line=(pts,r,c=brass)=>m.pipe(pts,r,c,leaf,5,Math.max(6,pts.length*2));
   const pin=(x,y,z,r,tone)=>m.bulb(x,y,z,r,r,r*.65,tone,leaf);
   const vec=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
   function ribbon(N,fn,tone,under=0x634d39){
      let prev;
      for(let i=0;i<=N;i++){
         const u=i/N,p=[fn(u,-1),fn(u,0),fn(u,1)];
         if(i)for(let j=0;j<2;j++){
             m.face(prev[j],p[j],p[j+1],prev[j+1],tone,leaf);
             const a=prev[2*j],b=p[2*j];
             m.face(a,b,[b[0],b[1],.0017],[a[0],a[1],.0017],under,glaze)
         }
         prev=p
      }
   }
   const polar=(x,y,r,a,z=.023)=>[x+r*cos(a),y+r*sin(a),z];
   const wind=(x,y,L,a,b,w,c,z=.022)=>{
      const at=(u,t=0)=>{
         const s=u*L,d=u*u*b+t*w*Math.pow(Math.max(.000001,sin(u*PI)),.674);
         return [x+s*cos(a)-d*sin(a),y+s*sin(a)+d*cos(a),z+.014*sin(PI*u)*(1-abs(t))]
      };
      ribbon(9,at,c);return u=>at(u)
   };
   if(k===0||k===4){
      // Schools are drawn in the local flow direction. Each tail is
      // forked, with a separate flange at the head and a tiny eye inlay.
      const school=k===0?19:8;
      for(let j=0;j<school;j++){
         const p=(j+.5)/school,f=k?j%2:(j%3)-1,x=-.89+1.72*p;
         const y=k?.201*sin(5*p)+.31*f-.14:.212*sin(6.28*p)+.167*f;
         const a=k?.411*cos(5*p):.49*cos(6.28*p);
         const L=k?.257:.143+.039*hash(j,115),H=k?.082:.047;
         const map=(u,w,h=.021)=>[x+u*cos(a)-w*sin(a),y+u*sin(a)+w*cos(a),h];
         const A=j%5===0?brass:j%2?0xc6ded0:ivory;
         ribbon(13,(u,t)=>map((u-.461)*L,t*H*sin(PI*u)**.743*(.6+.622*u),.019+.013*(1-abs(t))*sin(u*PI)),A);
         for(const s of [-1,1])m.face(map(-L*.419,0),map(-L*.82,s*H*.925),map(-L*.709,0),map(-L*.477,-s*.003),A,leaf);
         const e=map(.32*L,.011,.041);pin(...e,.008,0x292d2d);
         if(k)line([map(-.21*L,.003,.04),map(.09*L,.006,.041),map(.16*L,.017,.039)],.0036,blue)
      }
   }else if(k===1){
      for(let j=0;j<3;j++){
         const [x,y,s,a]=[[-.33,.035,.743,.217],[.525,.116,.433,-.511],[.42,-.293,.237,-.088]][j];
         const pt=(u,b,h=.02)=>[x+s*(u*cos(a)-b*sin(a)),y+s*(u*sin(a)+b*cos(a)),h];
         for(const d of [-1,1]){
            ribbon(23,(t,r)=>pt(d*.839*t,-.44*t+.414*t*t+.159*sin(5*t)+r*(1-t)**1.345*.31,.02+.091*(1-t)*(1-abs(r))+.018*sin(t*3)),j===1?sage:ivory);
            line(vec(17,t=>pt(d*.837*t,-.441*t+.409*t*t+.155*sin(5*t)-.211*(1-t)**2,.039)),.0035,brass)
         }
         line(vec(11,t=>pt(.155*sin(4*t)*t,-.21-.499*t,.021)),.006,ivory)
      }
   }else if(k===2||k===6){
      for(let [x,y,s,turn]of (k===6?[[0,0,.471,1]]:[[-.481,0,.423,1],[.463,-.024,.349,-1]])){
         const locus=(u,t=0)=>{
            const a=turn*(u*PI*4.81-.761),r=s*Math.exp((u-1)*3.62);
            return polar(x,y,r*(1+.218*t),a,.027+.06*(1-abs(t))*u)
         };
         ribbon(119,locus,ivory);
         for(let j=1;j<41;j++){
            const at=Math.sqrt(j/42);
            line(vec(9,o=>{
               const q=locus(at+.014*cos(o*PI),2*o-1);q[2]+=.004;return q
            }),.0037,brass)
         }
         line(vec(80,o=>locus(o,-1)),.008,copper)
      }
      if(k===6)for(const sign of [-1,1])for(let i=0;i<7;i++){
         const f=(i-3)/3;
         wind(.629*sign,f*.064,.313,sign<0?PI-.797*f:.797*f,.151*f*sign,.019,i%2?blue:sage)
      }
   }else if(k===3){
      for(const [x,y,w,h]of [[-.552,.109,.352,.272],[.16,.287,.224,.157],[.614,-.011,.294,.229]]){
         ribbon(26,(u,t)=>[x+w*cos(PI*u),y+h*sin(PI*u)+t*h*.48*sin(PI*u)**.481,.033+.024*(1-abs(t))],ivory);
         for(let j=-4;j<=4;j++){
            const d=j/5;
            line(vec(14,u=>[x+w*d+u*.073*sin(u*7.117+d*4),y+.079*(1-d*d)-(.431+.091*cos(d*3))*u,.027+.012*d]),.0044,j%2?brass:sage)
         }
      }
   }else if(k===5){
      const branch=(x,y,len,a,n,clr)=>{
         const X=x+len*cos(a),Y=y+len*sin(a);
         line([[x,y,.024],[X,Y,.022]],.0027+n*.00149,clr);
         if(n<1)return;
         for(const d of [-1,1])branch(X,Y,len*.758,a+d*(.324+.1*sin(21*X+5*a)),n-1,n>1?clr:ivory)
      };
      for(let i=0;i<3;i++)for(let j=-2;j<3;j++)branch((i-1)*.628,-.406+i*.071,i===1?.186:.148,1.55+.276*j,4,i%2?copper:0xe1a260)
   }else if(k===7){
      // Thin waves rise from each side, wrap around a gap, then part.
      // Their bevel changes from dark to light across a single crest.
      for(let j=0;j<9;j++){
         const y=(j-4)*.057;
         const f=(u,d)=>[u*2.17-1.085,
           y+.124*sin(5*u+j*.174)+.116*sin(11*u-j*.256)+.078*cos(7*u)+d*(.016+.019*cos(u*PI*.86+j*.31)),
           .013+.026*sin(3*u+j)**2+.016*(1-abs(d))];
         ribbon(54,f,[blue,ivory,sage,brass,0x2c6e88][j%5]);
         if(j%3===1)line(vec(34,t=>f(t,0)),.004,ivory)
      }
      for(let i=0;i<22;i++){
         const x=.849*(hash(42,i)*2-1),y=(i%2?-.431:.409)+.073*hash(i,139);
         pin(x,y,.018,.009+.017*hash(i,31),i%3?brass:ivory)
      }
   }else if(k===8){
      for(let i=0;i<3;i++){
         const x=-.656+.617*i,y=-.465+.047*i,a=[1.046,1.477,1.809][i];
         const stem=wind(x,y,.818,a,.073,.009,brass);
         for(let j=1;j<=11;j++)for(let d of [-1,1]){
            const u=j/12,p=stem(u),len=.224*(.36+.75*sin(PI*u));
            wind(p[0],p[1],len,a+d*(1.269-.417*u),d*.032,.022,i===1?ivory:sage,.029+.001*j)
         }
      }
   }else if(k===9||k===10){
      for(let i=0;i<9;i++){
         const x=-.838+.197*i,y=-.23+.449*(i%2)+.057*sin(i*2.742),a=1.46+.824*sin(i*2.07);
         const r=.136+.042*hash(43,i),span=k===9?1.094:2.961;
         const at=(u,j=0)=>polar(x,y,r*(.532+.463*j+.059*sin(u*56)),a+span*(u*2-1),.027+.011*cos(u*5));
         ribbon(27,at,k===9?(i%2?brass:0xdaa05e):(i%2?0x92b2a0:0x51756c));
         for(let j=0;j<9;j++)line([[x,y,.044],at((j+.5)/9,.977)],.0029,0xf8d69a);
         if(k===9)line([[x-.062,y-.142,.021],[x,y,.03]],.005,copper);
         else pin(x,y,.043,.027,ivory)
      }
   }else{
      for(let i=0;i<6;i++){
         const x=-.726+i*.294,y=-.551,a=1.237+.462*hash(i,37);
         const stem=wind(x,y,1.043,a,.066,.029,i%2?sage:0x879264);
         for(let j=0;j<4;j++){
            const p=stem(.22+j*.219);
            for(let d of [-1,1])wind(p[0],p[1],.219+.067*hash(i,j+33),a+d*.978,d*.077,.024,i%2?brass:ivory,.024+j*.003)
         }
      }
   }
 }
 function hang(parent,r){
   const key=(r.ocean?ocean:woods)[r.n-1];
   const X=-2.42,Y=2.452,Z=-2.377;
   const plinth=R8.group('客房藏品 · '+r.code,parent,X,Y,Z),m=R8.model(plinth,false);
   const k=-key-1;
   const i=key>0?Art103.index('plate'+key):-1;
   const [title,medium,colour]=key<0?relief[k]:[Art103.title(i),Art103.medium(i),0xefe1c6];
   m.panel(0,0,.008,2.371,1.301,.016,0x59412f,leaf);
   m.panel(0,0,.017,2.337,1.277,.009,colour,glaze);
   if(key>0){
      m.panel(0,.017,.023,2.154,1.217,.008,0x946c42,leaf);
      Art103.print(plinth,i,0,.017,.029,2.13333,1.2)
   }else{
      const inset=R8.group('珐琅上的浮雕',plinth,0,0,.022);
      inset.scale.set(.931,.931,.828);
      const art=R8.model(inset,false);sculpt(art,k);art.end()
   }
   m.end();
   const work={key,title,medium,plinth};exhibitions.push(work);
   Object.defineProperty(r,'print103',{value:work})
 }
 function visit(r,stays){
   if(!r.print103||!stays(r))return;
   const {title,medium,plinth}=r.print103;
   const s={title:r.code+' · '+title,kind:'rest9',wholeFrame:true,exit:{...P}};
   let close=false;
   const p=new V(),q=new V();
   s.buttons=[['KeyC',()=>close?'看全幅':'看细节',()=>{close=!close;s.pan=s.tilt=0}],
     ['Space','留影',()=>Trips.snapshot('房间里的展览 · '+title)],['KeyE','合起',()=>Trips.leave(true),'main']];
   s.tick=()=>{
     if(!stays(r)){Trips.leave(true);return}
     s.pan=clamp(s.pan,-.67,.67);s.tilt=clamp(s.tilt,-.34,.34);
     Trips.status('《'+title+'》　'+medium,'左右拖动看反光，切换近景看细节。')
   };
   s.lens=()=>{
     const k=close?.967:Math.max(1.613,1.462/Math.max(.404,cam.aspect)),focus=close?s.pan:0;
     p.set(focus+.823*s.pan,s.tilt,k);q.set(focus,close?s.tilt:0,.03);
     plinth.localToWorld(p);plinth.localToWorld(q);
     const fov=Math.max(close?42:51,360/PI*Math.atan((close?.614:1.294)/(k*Math.max(.395,cam.aspect))));
     Trips.gaze(p,q,Math.min(80,fov-(innerHeight>innerWidth?11:0)))
   };
   Trips.begin(s)
 }
 return {hang,visit,exhibitions}
})();
