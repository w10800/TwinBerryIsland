// Finished samples. The customer faces +Z. Stand, neckline and both cuffs
// use the original sample envelope and the three dyes of the fitting room.
const Garment10=(()=>{
 'use strict';
 const {wool,brushed,oak,plain}=R8,dye=wool.clone();
 const {PI,sin,cos,pow,abs}=Math,tau=2*PI;
 dye.name='岛上衣橱 · 缎边印花';
 dye.userData.islandLight=true;dye.shininess=31;
 dye.extensions={...dye.extensions,derivatives:true};
 dye.customProgramCacheKey=()=>'counter/twill/3';
 dye.onBeforeCompile=(s,ren)=>{
   wool.onBeforeCompile(s,ren);
   // Identify the fabric before the shelf lamp tint and triplanar grain.
   s.vertexShader='varying vec3 thread10;\n'+s.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\nthread10=color.rgb;');
   s.fragmentShader='varying vec3 thread10;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`
     vec3 linen10=vec3(.911,.856,.727);
     vec2 cloth10=millP.xy+vec2(.004*sin(millP.x*28.+millP.y*5.),.006*cos(millP.x*19.)+.051*millP.z);
     vec3 lamp10=clamp(diffuseColor.rgb/max(thread10,vec3(.008)),vec3(.32),vec3(3.18));
     vec3 hue10;
     if(thread10.b>thread10.g){
       float r=abs(fract(17.7*cloth10.y)-.5);
       float w=clamp(fwidth(cloth10.y)*11.,.012,.16);
       float stripe=smoothstep(.242-w,.242+w,r);
       hue10=mix(linen10,vec3(.019,.125,.23),stripe);
       hue10=mix(hue10,vec3(.18,.414,.543),.76*(1.-smoothstep(.014,.022+w,abs(r-.147))));
     }else if(thread10.r>thread10.g){
       vec2 p=cloth10*vec2(9.2,10.5);
       p.x+=step(.5,fract(floor(p.y)*.5))*.5;
       vec2 f=fract(p)-.5;
       float a=atan(f.y,f.x+.00001),d=length(f);
       float petals=.223+.063*cos(a*5.+floor(p.y)*2.+floor(p.x));
       vec3 bloom=mix(vec3(.711,.129,.168),vec3(1.,.402,.274),d*3.7);
       bloom=mix(bloom,vec3(.96,.662,.224),1.-smoothstep(.043,.078,d));
       vec2 leaf=mat2(.8,.6,-.6,.8)*(f-vec2(.18,.216));
       hue10=mix(linen10,vec3(.087,.279,.162),1.-smoothstep(.91,1.,length(leaf*vec2(18.,6.2))));
       hue10=mix(hue10,bloom,1.-smoothstep(petals-.016,petals+.01,d));
     }else{
       vec2 t=abs(fract(cloth10*24.)-.5);
       float f=clamp(length(fwidth(cloth10*24.)),.023,.148);
       float line=1.-smoothstep(.049-f*.5,.06+f,min(t.x,t.y));
       float broad=1.-smoothstep(.184,.277,min(t.x,t.y));
       hue10=mix(vec3(.014,.133,.094),linen10,line*.45+broad*.143);
     }
     diffuseColor.rgb=hue10*lamp10;
     #include <normal_fragment_maps>`).replace('#include <opaque_fragment>',`
       float silk10=pow(max(0.,1.-abs(dot(normalize(vViewPosition),normal))),2.65);
       outgoingLight+=diffuseColor.rgb*(.026+.17*silk10);
       #include <opaque_fragment>`)
 };
 function make(dest,key,hanging=false){
   const info=civicSpec.items[key];if(!info?.cloth)return 0;
   const art=CounterArt10.stage(dest),q=art.m;
   const c=[0,0x275379,0xe37672,0x247450][info.cloth],trim=0xf6edd5,bronze=0xbc894c;
   const flower=key==='orchid',pine=key==='grove';
   // Each swept part shares normals along its rings. Return edges have
   // their own section, including the inside face of the turned-up cuff.
   const loft=(n,count,point,tone,finish)=>{
     const p=[],ix=[];
     for(let j=0;j<count;j++)for(let i=0;i<n;i++){
        p.push(...point(j,tau*i/n));
        if(j){
          const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;
          ix.push(a,a+n,b,b,a+n,b+n)
        }
     }
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
     q.primitive(g,0,0,0,1,1,1,tone,finish);g.dispose()
   };
   // Wardrobe hooks hang from the closet rail. Sales displays include a floor stand.
   if(!hanging){
     q.disc(0,.013,0,.195,.026,bronze,brushed,28);
     q.disc(0,.029,0,.187,.009,0x8f5940,oak,26);
     q.pole([0,.025,-.18],[0,1.108,-.18],.013,bronze,brushed,10);
     q.pole([0,1.108,-.182],[0,1.108,.023],.012,bronze,brushed,10);
     q.pole([0,1.108,.017],[0,1.108,.032],.017,0xe6c284,brushed,10);
   }
   q.pipe([[0,.944,0],[0,1.021,0],[.041,1.068,0],[.037,1.128,0],[0,1.1441,0],[-.041,1.125,0],[-.045,1.094,0]],.0066,bronze,brushed,7,19);
   q.disc(0,.976,0,.014,.04,0xd9b981,brushed,9);
   loft(8,13,(j,a)=>{
      const f=(j-6)/6,t=abs(f);
      return [.292*f,.963-.145*pow(t,1.58)+(.021-.007*t)*cos(a),.016*t*t+(.023+.006*t)*sin(a)]
   },0xac6d3e,oak);
   // The rounded front edge dips to a V at the neck. Ease, fullness,
   // dropped shoulders and the bottom sweep vary with the actual pattern.
   const hem=flower?.181:pine?.153:.173;
   const body=[[.962,.083,.06],[.948,.146,.073],[.902,.238,.091],[.846,.292,.109],
      [.768,.284,.123],[.682,.272,.127],[.547,pine?.27:.251,.118],
      [.396,flower?.248:.271,.112],[.27,flower?.285:.29,.124],
      [hem+.022,.302,.133],[hem,.304,.134],[hem-.006,.302,.126],[hem+.018,.295,.121]];
   const point=(j,a)=>{
     const [y,w,h]=body[j],u=sin(a),v=cos(a),f=1-y;
     const wave=.015*sin(7*a+f*2.3)+.012*cos(11*a-.8+f);
     const dz=h*v+f*wave*abs(u)*2;
     const drop=(j<3?(.136-.043*j)*pow(Math.max(0,v),8):0);
     return [w*u,y-drop+(.008*cos(4*a)+.011*cos(2*a))*f,dz]
   };
   loft(32,body.length,point,c,dye);
   for(let sign of [-1,1]){
     const cuff=flower?.628:pine?.547:.594;
     const sleeve=[[.203,.859,.066],[.262,.831,.104],[.322,.777,.113],[.375,.703,flower?.132:.112],
       [.401,cuff+.044,flower?.106:.113],[.416,cuff+.017,.104],[.424,cuff,.105],[.42,cuff-.004,.096],[.407,cuff+.013,.092]];
     const arm=(j,a)=>{
       const [u,y,r]=sleeve[j],l=r*(1+.071*cos(6*a+.4*j)),d=l*cos(a);
       return [sign*(u+.722*d),y+.554*d,.01+l*sin(a)]
     };
     loft(16,9,arm,c,dye);
     loft(16,2,(j,a)=>{const p=arm(5+j,a);p[2]+=.0014*sin(a);p[0]+=.0016*sign*cos(a);return p},trim,plain);
     // Curved collar, top leaf and visible underside at the points.
     const edge=[[.004,.831,.122],[.072,.982,.061],[.149,.921,.092],[.104,.791,.152]];
     const at=(i,t=0)=>[edge[i][0]*sign,edge[i][1],edge[i][2]+t];
     q.face(at(0),at(1),at(2),at(3),trim,plain);
     q.face(at(0,-.009),at(3,-.009),at(2,-.009),at(1,-.009),0xdac8a0,plain);
     for(let i=0;i<4;i++){const j=(i+1)%4;q.face(at(i),at(j),at(j,-.009),at(i,-.009),0xc49865,plain)}
     q.pole(at(2,.001),at(3,.001),.0021,bronze,brushed,5);
   }
   // Shaped placket follows the front, with separate edging and fasteners.
   const seam=(j,x,z)=>[x,body[j][0]+.019*(1-body[j][0]),body[j][2]+z];
   for(let j=3;j<10;j++){
     q.face(seam(j,-.017,.004),seam(j,.017,.004),seam(j+1,.017,.004),seam(j+1,-.017,.004),trim,plain);
     for(let sign of [-1,1])q.face(seam(j,.017*sign,.004),seam(j,.017*sign,-.006),
        seam(j+1,.017*sign,-.006),seam(j+1,.017*sign,.004),0xb39d7a,plain)
   }
   for(let j=1;j<=6;j++){
      const y=.159+j*.1,h=(y-.019)/.981,k=body.findIndex(s=>s[0]<=h),a=body[k-1],b=body[k];
      const z=a[2]+(b[2]-a[2])*(h-a[0])/(b[0]-a[0])+.004;
      q.pole([0,y,z-.001],[0,y,z+.006],.009,bronze,brushed,9);
      q.pole([0,y,z+.006],[0,y,z+.007],.0065,0xf9e9bc,plain,7)
   }
   // A shaped patch pocket on the curved chest and a small swing ticket.
   const pocket=(u,v)=>[.059+.125*u,.635+.11*v-.021*(1-v)*sin(PI*u),.145-.017*u-.013*u*u+.001*v];
   for(let j=0;j<5;j++){
     const a=j/5,b=(j+1)/5;
     q.face(pocket(a,0),pocket(b,0),pocket(b,1),pocket(a,1),c,dye);
     q.face(pocket(a,.929),pocket(b,.929),pocket(b,1),pocket(a,1),trim,plain)
   }
   q.pipe([[-.082,.889,.109],[-.174,.834,.15],[-.154,.721,.153]],.0017,bronze,brushed,4,7);
   q.panel(-.154,.687,.152,.107,.067,.005,0xd2ad73,plain);
   art.mark(key,-.154,.687,.155,.102,.056);
   art.end();return 1.151
 }
 return {make}
})();
