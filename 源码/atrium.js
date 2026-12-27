// The map on the table is a second, miniature rendering of this island,
// with real positions, roads, topography and live route choices from both seats.
const FallsHall=(()=>{
 R8.seed(8061);
 const {group,model,oak,ipe,brushed,plain,travertine,softGlass,luminous,action,plaque,lerp:L,draw}=R8;
 const {warm,cove,copper,stone}=Haven;
 const hall=group('水幕厅'),m=model(hall),x=-141.12,y=44,z=-60.64;
 const metal=0xb28c61,cream=0xf6ecd9,bronze=0xbe955d;
 const portal=-148.68;
 function beam(x1,x2,v,col=cove){
  m.panel((x1+x2)/2,y+4.833,v,x2-x1,.051,.079,col,luminous)
 }
 function coveRing(cx,cy,cz,w,d,r,c,mat){
  const pts=[];
  for(let i=0;i<=112;i++)pts.push([cx+w*cos(i*TAU/112),cy,cz+d*sin(i*TAU/112)]);
  m.pipe(pts,r,c,mat,10,141)
 }
 // A swept suspended ceiling with a second reveal at the roof edge.
 m.panel(-141.02,43.677,-60.87,17.193,.621,8.79,0xb9af9b,stone,.121);
 m.panel(-141.02,43.969,-60.87,17.24,.062,8.813,0x9dafa9,stone);
 R8.floor(-141.02,-60.87,17.24,8.81,44,.716);
 m.panel(-141.02,49.539,-60.792,17.467,.608,8.937,0xf2e5ca,plain,.192);
 bodyAt(-141.02,-60.8,17.382,8.913,49.144,49.928,'ceiling');
 m.panel(-141.06,49.2,-60.735,17.1,.224,8.761,0xe9e0d0,stone,.093);
 coveRing(x,49.047,z,7.866,3.39,.051,cove,luminous);coveRing(x,49.047,z,7.34,3.12,.016,copper,brushed);
 for(let i=-2;i<=2;i++)beam(x-1.549+i*2.81,x+1.024+i*2.81,z-3.382);
 // Tall sea-facing screen. Water and mist remain in world space outside the glass.
 m.panel(x,46.541,-56.687,16.78,5.27,.038,0xd5efeb,softGlass);
 bodyAt(x,-56.687,16.975,.089,43.983,49.24,'glass');
 for(let i=-2;i<=2;i++){
  let u=x+3.536*i;
  m.panel(u,46.46,-56.703,.036,5.187,.073,0x94a29c,brushed);
  m.panel(u,44.09,-56.695,.19,.182,.196,metal,brushed,.022)
 }
 m.panel(x,44.064,-56.733,16.983,.123,.143,metal,brushed,.033);
 m.panel(x,44.129,-56.809,16.975,.036,.051,cove,luminous);
 for(let k=0;k<=12;k++){
   let u=x-7.83+k*1.304;
   m.panel(u,46.604,-65.066,1.298,5.206,.275,0xb2b0a5,travertine,.037);
   if(k%3===0)m.panel(u+.645,46.266,-64.9,.033,4.217,.038,cove,luminous)
 }
 bodyAt(x,-65.04,16.932,.304,44,49.18);
 for(let v of [44.176,48.83])m.panel(x,v,-64.862,16.49,.069,.034,0xffe2aa,luminous);
 // Brushed lift doors.
 m.panel(-136.451,45.786,-64.803,3.482,3.632,.286,0x826646,brushed,.061);
 for(let k of [-1,1]){
  m.panel(-136.451+k*.769,45.671,-64.647,1.526,3.347,.084,0xada897,brushed,.018);
  m.panel(-136.451+k*1.579,45.722,-64.638,.04,3.428,.039,0xffdc87,luminous)
 }
 plaque(hall,-136.451,47.913,-64.824,'乘梯下山','LIFT    /    TO THE FALLS',2.31);
 m.panel(-132.588,46.68,-60.78,.634,5.382,8.76,0xddc7a6,stone,.148);
 bodyAt(-132.65,-60.824,.781,8.894,44,49.19);
 for(let j=-1;j<=1;j++){
  const at=z+2.175*j;
  m.panel(-133.849,44.199,at,1.25,.36,2.161,0xba8651,oak,.093);
  m.panel(-133.847,44.461,at,1.243,.235,2.167,0x91ada6,R8.wool,.117);
  m.panel(-133.387,44.848,at,.32,.78,2.17,0xaf7952,R8.wool,.141);
  m.panel(-133.141,46.503,at,.313,4.93,2.159,0xc7ab87,brushed,.118);
  m.panel(-133.637,44.109,at,1.52,.019,2.043,cove,luminous)
 }
 bodyAt(-133.773,z,1.56,6.63,y,45.254,'seat');
 for(let k of [0,1])nursery.pot(-134.981,44.023,k?-63.753:-57.571,.396,'fig');
 // A sealed east-west passage behind the residential roofs.
 m.panel(-149.017,43.701,-59.473,3.271,.556,3.392,0xc9b498,stone);
 R8.floor(-149.017,-59.473,3.271,3.392,44,.35);
 for(let [v,a] of [[-62.821,4.364],[-57.086,1.073]]){
   m.panel(-149.24,46.426,v,.558,4.868,a,0x635446,R8.frameMat);
   bodyAt(-149.24,v,.57,a,44,49.15,'wall')
 }
 for(let [u,v] of [[-149.31,-64.1],[-149.28,-62.637],[-149.362,-56.75]]){
  for(let j=0;j<5;j++){
   wildStone.stone(u+.237*sin(j),43.98+j*1.24,v,1.241,1.414,1.202,.1*j,.11,1.19,'bank0',.718,true);
   if(j%2===0)nursery.fern(u+.481,44.14+j*.783,v+.27,.88,1.04,j%4)
  }
 }
 m.panel(-149.29,47.713,-59.031,.886,2.941,3.09,0x786a59,R8.frameMat);
 m.panel(-149.63,47.141,-59.046,.19,.076,2.699,cove,luminous);
 // Gallery entry from the midpoint. The door faces the public, western lift landing.
 m.panel(-158.31,44.069,-49.258,18.217,.146,.21,0x82583a,ipe);
 bodyAt(-158.31,-49.287,18.27,.137,44.,45.19,'rail');
 R8.fence(m,[-167.39,-49.194],[-148.993,-49.194],44,1.139,false);
 m.panel(-149.17,46.47,-53.459,.291,4.918,7.64,0xd5c4a6,travertine,.071);
 bodyAt(-149.17,-53.46,.371,7.662,44,49.22);

 for(let u of [-166.663,-160.05,-151.178]){
   m.pole([u,y,-49.54],[u,y+4.72,-49.54],.13,bronze,brushed,20);
   bodyAt(u,-49.54,.26,.26,y,48.9)
 }
 plaque(hall,-160.31,46.39,-59.82,'水幕厅　→','WATER GALLERY',2.932);
 plaque(hall,-149.367,45.986,-55.56,'水幕厅　→','BEHIND THE FALLS',2.067,-PI/2);
 plaque(hall,-149.64,46.57,-58.918,'←  中站','CABLE CAR',1.805,PI/2);
 for(let j=0;j<=7;j++){
   const u=-165.76+j*1.924;
   m.panel(u,y+.009,-57.76,.82,.018,.049,0xcfa352,brushed);
   if(j>1&&j%2===0)nursery.pot(u,y+.018,-59.92,.458,j%3?'palm':'fig')
 }
 // The transit arcade. A brass route strip follows the unobstructed central
 // lane. The map recess and waiting bays remain behind the handrails.
 for(let step=0;step<3;step++){
   let u=-163.131+step*5.035;
   m.panel(u,48.589,-53.323,4.771,.153,7.834,0xe2d4bd,stone,.061);
   for(let k of [-1,1]){
     m.panel(u+2.024*k,48.478,-53.214,.081,.033,6.809,cove,luminous);
     m.panel(u+2.143*k,48.519,-53.214,.044,.074,6.986,metal,brushed);
     m.panel(u+1.08*k,48.48,-52.667,.038,.052,5.382,0xa88660,oak)
   }
   for(let k=0;k<6;k++)m.panel(u-1.593+.644*k,48.48,-56.588,.36,.021,.053,bronze,brushed)
 }
 for(let [u,length] of [[-162.588,3.766],[-156.671,4.013],[-152.948,2.381]]){
   const z0=-50.249;
   m.panel(u,44.221,z0,length,.394,1.001,0x775137,ipe,.091);
   m.panel(u,44.471,z0,length,.165,1.009,0xf3dfb8,R8.wool,.079);
   m.panel(u,44.889,z0+.348,length,.889,.211,0xede3d1,R8.wool,.082,[-.117,0,0]);
   m.panel(u,44.154,z0-.536,length*.88,.018,.024,cove,luminous);
   bodyAt(u,z0,length,1.013,44,45.283,'seat');
   for(let k of [-1,1]){
     const a=u+length*.271*k;
     shifted(a,y,z0+.115,180,()=>furnishings.cube(0,.856,0,.533,.548,.191,k>0?'#386568':'#9d4c35',.092,1,-.152,0,.042));
     m.pole([a,48.529,z0+.181],[a,46.826,z0+.181],.008,bronze,brushed);
     m.disc(a,46.778,z0+.181,.125,.096,metal,brushed,18);
     m.bulb(a,46.656,z0+.181,.171,.163,.171,0xffe1a6,luminous)
   }
 }
 const way=R8.canvasTexture(1280,530,(ctx,w,h)=>{
    ctx.fillStyle='#133839';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#dcbf85';ctx.font='35px Georgia';ctx.fillText('C L O U D F A L L      /      44 M',76,82);
    ctx.font='600 62px "PingFang SC",sans-serif';ctx.fillStyle='#ffefd5';ctx.fillText('水幕中站',72,169);
    const row=(i,title,sub,arrow)=>{
      const y=211+i*99;ctx.strokeStyle='#6a8b7c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(74,y);ctx.lineTo(w-74,y);ctx.stroke();
      ctx.fillStyle='#f5ebd7';ctx.font='500 43px "PingFang SC",sans-serif';ctx.fillText(title,81,y+66);
      ctx.fillStyle='#b3dbcb';ctx.font='29px Georgia';ctx.fillText(sub,551,y+62);
      ctx.fillStyle='#ffdb9d';ctx.font='500 51px sans-serif';ctx.fillText(arrow,1114,y+68)
    };
    row(0,'瀑后水幕厅','THE GALLERY','↖');row(1,'滑车双线','GRAVITY RUN','↗');row(2,'缆车与云顶','SUMMIT LIFT','→')
 },'中站导览');
 m.panel(-149.431,46.064,-53.552,.206,2.149,5.042,0xa27b51,brushed,.053);
 R8.printOn(hall,way,-149.549,46.069,-53.552,4.868,2.019,-PI/2,true);
 m.panel(-149.692,44.346,-53.552,.647,.689,4.819,0xb8a28b,travertine,.076);
 m.panel(-149.773,44.781,-53.552,.53,.285,4.67,0x30482c,ipe,.048);
 bodyAt(-149.794,-53.552,.661,4.829,y,45.147,'planter');
 for(let j=0;j<13;j++)wildStone.grow(-149.841,44.846,-55.71+j*.353,.421,j,1.01,j%3,.841);
 for(let i=0;i<9;i++){
   let a=-164.472+i*1.518;
   for(let k of [-1,1])m.pole([a,44.023,-56+.129*k],[a+.171,44.023,-56],.017,0xc7964c,brushed,6)
 }
 m.panel(-157.676,44.012,-56.289,14.492,.021,.028,metal,brushed);
 m.panel(-157.676,44.012,-55.713,14.492,.021,.028,metal,brushed);
 furnishings.finish();flush();setFrame();


 // Recessed presentation table. Its base clears the walking lane and the
 // removable inset has a flat rim so islands keep a consistent waterline.
 const rim=0xbda581,deep=0x12363a,inkNight=0x173c42;
 function ovalFrame(w,d,r,h,thick,c,mat){
   const points=[];
   for(let j=0;j<4;j++)for(let n=0;n<=8;n++){
     const a=(j+n/8)*PI/2;
     points.push([x+(w/2-r)*(j===0||j===3?1:-1)+r*cos(a),h,z+(d/2-r)*(j<2?1:-1)+r*sin(a)])
   }
   for(let i=0;i<points.length;i++)m.pole(points[i],points[(i+1)%points.length],thick,c,mat,8)
 }
 m.panel(x,44.176,z,5.217,.353,3.037,0x3c5351,R8.frameMat,.143);
 m.panel(x,44.53,z,5.254,.614,3.023,0x496660,ipe,.219);
 for(let k of [-1,1]){
   for(let j=-20;j<=20;j++)m.panel(x+j*.113,44.553,z+1.516*k,.047,.48,.044,0x9a7a59,brushed);
   m.panel(x+2.633*k,44.533,z,.061,.384,2.31,0x9e8468,brushed);
   m.panel(x,44.794,z+1.681*k,4.982,.033,.236,cove,luminous)
 }
 m.panel(x,44.89,z,5.866,.288,3.937,0xdcdace,stone,.124);
 m.panel(x,45.018,z,5.797,.077,3.835,0x304744,brushed,.036);
 ovalFrame(5.725,3.769,.152,45.054,.021,rim,brushed);
 ovalFrame(5.619,3.683,.106,45.058,.006,0xffeecc,luminous);
 ovalFrame(5.266,3.069,.246,44.314,.027,0xfce6ae,luminous);
 for(let i=0;i<=44;i++)for(let k of [-1,1]){
    m.panel(x+(i-22)*.119,45.068,z+1.817*k,.006,.009,i%5===2?.044:.022,i%5===2?0xffe1a6:rim,i%5===2?luminous:brushed)
 }
 bodyAt(x,z,5.85,3.874,y,45.364,'seat');
 // Warm ash fins, backlit corner shelves and a quiet line of stonework.
 for(let k of [-1,1]){
   for(let i=0;i<6;i++){
     const X=x+k*(5.93+.283*i);
     m.panel(X,48.755,z,.114,.642,6.715,0x997948,oak,.021);
     m.panel(X,48.426,z,.017,.022,5.958,0xffe6bd,luminous)
   }
   m.panel(x+k*4.047,44.009,z,.031,.014,7.718,rim,brushed);
   for(let j=-2;j<=2;j++){
     const Z=z+j*1.469;
     m.disc(x+4.624*k,49.023,Z,.119,.114,0x8e806b,brushed,16);
     m.disc(x+4.624*k,48.952,Z,.081,.041,0xffedd4,luminous,16)
   }
 }
 m.panel(-145.798,46.541,-64.847,4.771,2.671,.163,0x274443,brushed,.049);
 for(let j=0;j<36;j++){
   const a=j/36*TAU,sx=-145.812+cos(a)*1.953,sy=46.556+.976*sin(a);
   m.pole([sx,sy,-64.722],[sx+.142*sin(a),sy+.084*cos(a),-64.677],.012,0xd2b685,brushed,5)
 }
 plaque(hall,-145.809,46.551,-64.624,'双莓岛 · 山海全图','ISLAND RELIEF   /   44 M',2.941,0,{bg:'#254744',ink:'#f0ebdb'});
 for(let j=-1;j<=1;j++){
   const at=z+2.175*j;
   for(let k of [-1,1])m.panel(-133.683,44.879,at+k*.554,.224,.543,.601,k>0?0x447572:0xe4dbc7,R8.wool,.103,[.032,k*.17,-.314]);
   m.panel(-133.357,46.721,at,.074,2.437,1.511,0x344e4a,ipe,.03);
   for(let i=0;i<6;i++)m.panel(-133.418,45.919+i*.23,at,.067,.043,.928+.413*cos(j+i),rim,brushed)
 }
 // The camera is on the north side of the real table. A half-turn keeps
 // west on the viewer's left and the inner lake in the north-east.
 const table=group('双莓岛 · 浮雕沙盘',hall,x,45.067,z,PI);
 m.end();wildStone.flush();
 const U=2.704,D=1.744,WATER=.019;
 const full={id:0,cx:-125,cz:-2810,sc:U/9042,sy:.000901,name:'全岛'},
       bay={id:1,cx:0,cz:0,sc:.01041,sy:.00877,name:'月牙湾'};
 const boards=[full,bay],matte=R8.phong('微缩模型 · 岩面',0xffffff,16,0x182325,{vertexColors:true});
 matte.userData.islandLight=true;
 matte.customProgramCacheKey=()=>'gallery-relief10';
 matte.onBeforeCompile=q=>{
   q.vertexShader='varying vec3 chalkPt10,chalkN10;\n'+q.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      chalkPt10=position;chalkN10=normal;`);
   q.fragmentShader='varying vec3 chalkPt10,chalkN10;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 n10=normalize(chalkN10);
      float side10=.619+.521*max(.0,dot(n10,normalize(vec3(-.65,1.,.367))));
      float gradient10=fract(chalkPt10.y*33.71);
      float contour10=(1.-smoothstep(.0,.038+fwidth(gradient10)*.124,min(gradient10,1.-gradient10)))*smoothstep(.076,.249,chalkPt10.y);
      outgoingLight=mix(outgoingLight,diffuseColor.rgb*side10,.903)*(1.-.208*contour10);
      #include <opaque_fragment>`)
 };
 const cutStone=R8.phong('微缩模型 · 建筑',0xffffff,42,0x4c534a,{vertexColors:true});
 cutStone.userData.islandLight=true;
 cutStone.customProgramCacheKey=()=>'tiny-buildings10';
 cutStone.onBeforeCompile=q=>q.fragmentShader=q.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight=mix(outgoingLight,diffuseColor.rgb*(.603+.487*max(.0,dot(inverseTransformDirection(normal,viewMatrix),normalize(vec3(-.4,.92,.56))))),.809);
      #include <opaque_fragment>`);
 const chartMaterial=b=>new T.ShaderMaterial({
   uniforms:{distanceMap:{value:Province.beachTex},mapTime:{value:0},mapNight:nightMix,
     grid10:{value:new T.Vector4(Province.chart.x,Province.chart.z,Province.chart.w,Province.chart.h)},
     size10:{value:new T.Vector4(b.cx,b.cz,1/b.sc,Province.chart.step)}},
   vertexShader:`varying vec3 v10;
    void main(){v10=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 v10;
    uniform sampler2D distanceMap;
    uniform float mapTime,mapNight;
    uniform vec4 grid10,size10;
    ${coastalGrid10.replaceAll("coastmap","distanceMap")}
    void main(){
     vec2 geo=size10.xy+v10.xz*size10.z;
     vec2 data10=atlasCoast10(geo).rg;
     float depth=max(0.,(data10.x*256.+data10.y)*255./128.-95.5);
     float d=depth/size10.z;
     float cloud=.963+.016*sin(6.7*v10.x+5.9*v10.z)+.028*sin(13.3*v10.x-7.3*v10.z+mapTime*.41);
     vec3 farSea=mix(vec3(.009,.081,.123),vec3(.012,.19,.238),1.-smoothstep(.02,.611,d));
     vec3 sea=mix(farSea,vec3(.119,.58,.54),exp(-13.33*d));
     float wave=sin(d*207.12-mapTime*.78+cos(v10.x*46.12)*.44);
     sea+=.016*vec3(.3,.462,.427)*wave*wave*wave;
     vec2 grid=abs(fract((geo+vec2(.0,20.))/(size10.z>218.?1000.:40.))-.5);
     sea+=vec3(.022,.061,.071)*smoothstep(.491,.498,max(grid.x,grid.y));
     float rim=.79*exp(-212.5*d)+.19*exp(-213.*abs(d-.023));
     vec3 result=sea*cloud+rim*vec3(.446,.691,.646);
     gl_FragColor=vec4(result*(1.-mapNight*.121),1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`,side:T.DoubleSide
 });
 const inFrame=(b,u,v,pad=.019)=>abs((u-b.cx)*b.sc)<U-pad&&abs((v-b.cz)*b.sc)<D-pad;
 function elevation(u,v){
   const coastD=coast(u,v);
   if(coastD>0)return 0;
   let h=groundY(u,v);
   if(u< -72&&u> -237&&v> -188&&v< -9)h=max(h,Ridge.height(u,v));
   if(u< -155&&v< -83&&Massif.contains(u,v))h=max(h,Massif.height(u,v));
   if(u>146&&v< -1111)h=max(h,Orchard9.height(u,v));
   return max(0,h)
 }
 function base(u,v,h){
   return WATER+.007+h
 }
 function spot(b,u,v,height,margin=0){
   return new V((u-b.cx)*b.sc,base(u,v,(height??elevation(u,v))*b.sy)+margin,(v-b.cz)*b.sc)
 }
 function landscape(b){
   const nx=b===full?(liteDevice?251:333):(liteDevice?196:253),nz=Math.round(nx*D/U);
   const n=(nx+1)*(nz+1),xyz=new Float32Array(3*n),col=new Uint8Array(3*n),index=[];
   const heights=new Float32Array(n),distances=new Float32Array(n);
   const sand=new T.Color(0xf2d4a1),forest=new T.Color(0x386e50),peak=new T.Color(0xc7c0a4),
     green=new T.Color(0x8faf72),amber=new T.Color(0xa6a378),stoneFace=new T.Color(0x747a6c),baseTone=new T.Color();
   const dx=U*2/nx/b.sc,dz=D*2/nz/b.sc,coastBand=b===full?24:6.1;
   for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
     const u=b.cx+(i-nx*.5)*dx,v=b.cz+(j-nz*.5)*dz,a=i+j*(nx+1),d=coast(u,v);
     distances[a]=d;
     const h=d<=0?elevation(u,v):0;
     heights[a]=h;
     xyz[3*a]=(u-b.cx)*b.sc;xyz[3*a+2]=(v-b.cz)*b.sc;
     xyz[3*a+1]=WATER+(d<0?.008+h*b.sy:-min(.047,.0002+d*b.sc*.92));
     if(i&&j){
       const c=a-1,e=a-nx-1,f=e-1;
       if(d<=0||distances[c]<=0||distances[e]<=0||distances[f]<=0)index.push(f,c,a,f,a,e)
     }
   }
   for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
     const a=i+j*(nx+1),h=heights[a],d=distances[a];
     const slope=hypot((heights[max(0,a-1)]-heights[min(n-1,a+1)])/(2*dx),
       (heights[max(0,a-nx-1)]-heights[min(n-1,a+nx+1)])/(2*dz));
     const gradient=clamp(h/(b===full?494:360),0,1),tone=R8.noise(i*.184,j*.213);
     baseTone.copy(green).lerp(forest,clamp((tone-.27)*1.13+min(.44,h*.009),0,1));
     baseTone.lerp(amber,.293*gradient);
     baseTone.lerp(stoneFace,R8.smooth(.503,1.833,slope)*.926);
     baseTone.lerp(peak,R8.smooth(402,531,h)*.821);
     baseTone.lerp(sand,1-R8.smooth(1,coastBand,-d));
     const shade=.908+.171*R8.hash(i+103,j*313);
     col[3*a]=clamp(baseTone.r*shade*255,0,255);col[3*a+1]=clamp(baseTone.g*shade*255,0,255);
     col[3*a+2]=clamp(baseTone.b*shade*255,0,255)
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(xyz,3));g.setAttribute('color',new T.BufferAttribute(col,3,true));
   g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere();packScene9.compact(g);
   draw(b.root,g,matte,'双莓岛 · 地形剖面',false);
   const sheet=new T.PlaneGeometry(2*U,2*D).rotateX(-PI/2);
   const sea=draw(b.root,sheet,chartMaterial(b),'海岸等深线',false);sea.position.y=WATER;
   b.water=sea.material.uniforms.mapTime
 }


 // Landmarks are generated at their original world coordinates. The city
 // uses the real floor and roof footprints, not random tower positions.
 const tile=0xebe7d8,brass=0xb28a56,graphite=0x22454b,jade=0x548a75,day=0xffedc3;
 function lane(b,kit,points,radius,col,h=.014){
   let previous=null;
   for(let q of points){
     const u=q.x??q[0],v=q.z??q[1],y=q.y??q[2]??0;
     if(!inFrame(b,u,v)){previous=null;continue}
     const p=spot(b,u,v,max(y,elevation(u,v)),h);
     if(previous){
       const dx=p.x-previous.x,dz=p.z-previous.z,l=hypot(dx,dz);
       if(l>.00001){
         const dx0=dz/l*radius,dz0=-dx/l*radius;
         const A=(pt,k)=>[pt.x+dx0*k,pt.y,pt.z+dz0*k];
         kit.face(A(previous,-1),A(previous,1),A(p,1),A(p,-1),col,cutStone)
       }
     }
     previous=p
   }
 }
 function traverse(b,kit){
   if(b===full){
     for(let line of Roads9.routes){
       const n=Math.ceil(line.length/10.8),p=[];
       for(let i=0;i<=n;i++)p.push(line.at(i*line.length/n));
       lane(b,kit,p,max(.006,line.width*b.sc*.502),line.kind==='road'?0xe5d8b6:0xd7b27b,.009);
       if(line.width>10)lane(b,kit,p,.002,0x938978,.0099)
     }
     for(let path of [...Massif.paths,...Massif.rails]){
       const n=Math.ceil(path.length/8.24),pts=[];
       for(let i=0;i<=n;i++)pts.push(path.at(i/n*path.length));
       lane(b,kit,pts,Massif.rails.includes(path)?.0054:.0031,Massif.rails.includes(path)?0xd79856:0xe2d7ad,.017)
     }
     for(let node of Harbor9.piers){
       const p=spot(b,node.x,node.z,0,.024);
       kit.panel(p.x,p.y,p.z,.023,.017,node.len*b.sc,0xc3a875,cutStone,0,[0,node.yaw,0])
     }
     for(let [x,z] of [[0,-634],[26,-711],[89,-750],[23,-861],[1002,-1048]]){
       const p=spot(b,x,z,0,.006);
       kit.panel(p.x,p.y,p.z,.027,.009,.051,0xfaf5e1,cutStone,.001);
       kit.panel(p.x,p.y+.009,p.z,.019,.01,.026,0x587d76,cutStone)
     }
   }
   for(let item of data.routes){
     const samples=[];
     let prev=null;
     for(let [u,v] of item.pts){
       if(prev){
         let dx=u-prev[0],dz=v-prev[1],n=Math.ceil(hypot(dx,dz)/(b===full?11:3.26));
         for(let j=0;j<n;j++)samples.push([prev[0]+dx*j/n,prev[1]+dz*j/n])
       }
       prev=[u,v]
     }
     if(prev)samples.push(prev);
     lane(b,kit,samples,b===bay?.013:.0031,0xd8bc83,.009)
   }

 }
 function urban(b,m){
   const scale=b.sc,VH=b.sy;
   const tower=(u,v,w,d,h,f,style=0,rot=0)=>{
     if(!inFrame(b,u,v,max(w,d)*scale*.512))return;
     const p=spot(b,u,v),H=max(.024,h*VH*(b===full&&h>17?1.382:1)),W=max(.015,w*scale),D0=max(.015,d*scale);
     const n=max(1,min(f,b===bay?18:b===full&&h>55?7:4));
     const thickness=H/n,tone=[0x447078,0x377b83,0xcdb79a,0x54716d,0xa57359][style];
     const stone=style===3?0x947856:style===2?0xe8ceac:tile;
     const pane=(y,w,h,d,c)=>m.panel(p.x,p.y+y,p.z,w,h,d,c,cutStone,0,[0,rot,0]);
     pane(H*.5,W*.89,H,D0*.86,tone);
     if(f>=4){
       for(let i=0;i<n;i++){
         const t=1.-.093*i/n+(i===0?.051:0);
         pane((i+1)*thickness,W*t,thickness*.192,D0*t,stone);
         if(i%4===0&&f>=10)pane((i+.189)*thickness,W*1.054,thickness*.344,D0*1.043,jade)
       }
       const top=style===1?.264:.176;
       pane(H+thickness*top*.5,W*.658,thickness*top,D0*.591,style===1?0x498d95:graphite);
       for(let k of [-1,1]){
         const x=p.x+k*cos(rot)*W*.347,z=p.z-k*sin(rot)*W*.347;
         m.panel(x,p.y+H*.51,z,W*.041,H,D0*.948,stone,cutStone,0,[0,rot,0])
       }
     }else{
       pane(H,W*1.103,H*.158,D0*1.124,stone);
       if(b===bay&&style===2){
         const local=(u,y,v)=>[p.x+cos(rot)*u+sin(rot)*v,p.y+y,p.z+cos(rot)*v-sin(rot)*u];
         for(let k of [-1,1]){
           const a=-W*.566,c=W*.566,Y=H*1.143,Z=D0*.593*k;
           m.face(local(a,Y,Z),local(c,Y,Z),local(W*.368,H*1.794,0),local(-W*.368,H*1.794,0),k===1?0xab7351:0x80513d,cutStone);
           m.face(local(k*.568*W,Y,-.591*D0),local(k*.568*W,Y,.591*D0),local(k*.366*W,H*1.794,0),local(k*.366*W,H*1.794,0),0x91624a,cutStone)
         }
         for(let t of [-1,0,1]){
           const V=local(W*.353*t,.551*H,.453*D0);
           m.panel(V[0],V[1],V[2],.218*W,.481*H,.023*D0,0x525a50,cutStone,0,[0,rot,0])
         }
       }else if(f===1)pane(H*1.126,W*.79,H*.118,D0*.756,0xaf7c59);
     }
     b.roofs.push([u,v,.591*w,.596*d,p.y+H+.023])
   };
   for(let site of data.sites){
     if(!site.w||!site.d||site.id==='K')continue;
     tower(site.x,site.z,site.w,site.d,site.id==='A'?12.41:6.83,site.id==='A'?3:1,2,site.rotation*rad)
   }
   tower(-46,-76,36,37,95.2,20,1);
   if(b===bay){
     tower(-46,-45,52,12,10.15,2,3);
     tower(-.3,-35.811,37,27,13.72,2,1);
     tower(-158.18,-40.174,18.4,11.1,39.5,6,3);
     for(let k of [-1,1])tower(-158.18+k*11.2,-40.174,6.2,11.1,38,6,2);
     return
   }
   for(let s of Resort9.buildings){
     const H=Resort9.levels(s,s.floors)+2.5;
     tower(s.x,s.z,2*s.w+14,s.key==='palm'?31.912:32.761,H,s.floors,s.hotel==='tide'?1:3)
   }
   for(let o of Arcade10.lots)tower(o.x,o.z,o.w,o.d,5.1+o.n*4.3,o.n,2);
   for(const args of [
     [75,-318,73,49,67.9,13,1],[-74,-452,45,38,18.05,3,0],[-48,-452,15.8,23,5.8,1,2],
     [68,-452,43,34,8,1,2],[95,-452,16,25,5,1,4],[-51,-318,56,26,7.4,1,2],[842,-840,38,33,56,12,1],
     [1005,-503,49,24,15.4,2,4],[700,-540,52,18,23,4,3],[380,-1210,44,39,10.1,1,4]
   ])tower(...args);
   const bank=spot(b,-101,-318);m.disc(bank.x,bank.y+.011,bank.z,.032,.025,0xbb8860,cutStone,12);
   m.disc(bank.x,bank.y+.024,bank.z,.033,.006,0xe2d3a9,cutStone,14);
   // These are the public storey centres of the actual residences.
   for(let [i,r] of Quarters9.homes.entries()){
     const a=r.floors[0],last=r.floors.at(-1);
     if(!a||!last)continue;
     const h=max(4.5,last.y-a.y+3.84),n=r.floors.length;
     const w=n>10?27:n>4?23:16,d=n>7?22:13;
     tower(a.x,a.z,w,d,h,n,n>5?i%2:2,PI-a.yaw)
   }
   const used=new Map();
   for(let box of bounds){
     if(!['roof','slab','ceiling'].includes(box.kind)||box.top<5.317||box.w<3.084||box.d<2.91||box.w>64||box.d>52)continue;
     let u=box.x,v=box.z;
     if(!inFrame(b,u,v,.063)||u< -176&&v< -221||u<225&&u> -173&&v> -535||coast(u,v)>4)continue;
     if(b.roofs.some(([x0,z0,w,d])=>abs(x0-u)<w+6&&abs(z0-v)<d+6))continue;
     const h=box.top-elevation(u,v);
     if(h<4.1||h>163.8)continue;
     const id=Math.round(u*.0471)*5301+Math.round(v*.0471);
     if(used.has(id)&&used.get(id).top>=box.top)continue;
     used.set(id,box);
   }
   let n=0;
   for(let [id,o] of used){
     const h=o.top-elevation(o.x,o.z);
     if(h<9.6&&R8.hash(id,72)<.42)continue;
     tower(o.x,o.z,o.w*2,o.d*2,h,Math.round(h/4.46),h>21?R8.hash(id,43)>.4?1:0:2,Math.atan2(o.s,o.c));
     if(++n>=226)break
   }
   b.buildings=b.roofs.length;
   // The original structures remain in place even before a resident buys a lot.
   if(typeof Land9!=='undefined'&&Land9.slots){
     const slots=Land9.slots;
     for(let plot of slots instanceof Map?slots.values():[]){
       if(!Number.isFinite(plot.x+plot.z))continue;
       const p=spot(b,plot.x,plot.z);
       m.panel(p.x,p.y+.006,p.z,.028,.007,.022,0xb49b7c,cutStone)
     }
   }
 }
 function forest(b,m){
   const g=new T.IcosahedronGeometry(1,0);
   const n=b===bay?1497:4863;
   for(let i=0;i<n;i++){
     const u=b.cx+(R8.hash(111,i)*2-1)*U/b.sc,v=b.cz+(R8.hash(123,i)*2-1)*D/b.sc;
     if(coast(u,v)>-11||!inFrame(b,u,v,.018))continue;
     if(b.roofs.some(([x,z,w,d])=>abs(x-u)<w+2&&abs(z-v)<d+2))continue;
     const h=elevation(u,v);
     if(h>335||h>61&&R8.noise(u*.071,v*.071)<.28)continue;
     const p=spot(b,u,v,h),s=.006+.009*R8.hash(41,i);
     const col=[0x65995e,0x407d59,0x5c8c56,0x76a965,0x90ad61][i%5];
     m.primitive(g,p.x,p.y+s*.73,p.z,s,s*(1.1+.7*R8.hash(47,i)),s,col,cutStone)
   }
   g.dispose()
 }
 const foamTime={value:0};
 const drops10=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 drops10.customProgramCacheKey=()=>'relief-silver-water';
 drops10.onBeforeCompile=q=>{
   q.uniforms.dropsTime10=foamTime;
   q.vertexShader='varying vec3 jet10;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\njet10=position;');
   q.fragmentShader='uniform float dropsTime10;varying vec3 jet10;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`
     float ripple10=sin(jet10.y*153.+jet10.x*68.+jet10.z*14.+dropsTime10*11.);
     outgoingLight=outgoingLight*(.864+.114*ripple10)+.047*vec3(.428,.882,1.);
     #include <opaque_fragment>`)
 };
 function cascade(b,m,a,c,width){
   const u=spot(b,a.x,a.z,a.y,.019),v=spot(b,c.x,c.z,c.y,.021);
   const dx=v.x-u.x,dz=v.z-u.z,k=1/max(.001,hypot(dx,dz));
   for(let j=0;j<7;j++){
     const off=(j-3)*width/6,p=[];
     for(let i=0;i<=9;i++){
       const t=i/9,drift=off*(1+t*.4)+.002*sin(i*1.914+j*.437);
       p.push([L(u.x,v.x,t)+dz*k*drift,L(u.y,v.y,t*t),L(u.z,v.z,t)-dx*k*drift])
     }
     m.pipe(p,width*(j%2?.082:.128),j%3?0x97e7ec:0xf1fbf8,drops10,4,11)
   }
   m.bulb(v.x,v.y,v.z,width*.986,.018,width*.6,0xb0ece5,cutStone)
 }
 function features(b,m){
   if(b===full){
     const top=Massif.spot(147.3,-3,Massif.brook(147.3)),mid=Massif.spot(171.29,8,196.7),water=Massif.spot(209,8,Massif.lakeY);
     cascade(b,m,top,mid,.073);cascade(b,m,mid,water,.079);
     const lake=Massif.spot(215,1.1,Massif.lakeY),p=spot(b,lake.x,lake.z,lake.y,.012);
     m.bulb(p.x,p.y,p.z,.109,.009,.07,0x45d3ce,cutStone,[0,-.411,0]);
     const summit=spot(b,-670,-710,Massif.points.crestTop.y),q=spot(b,-1361,-748,148);
     m.disc(summit.x,summit.y+.023,summit.z,.046,.031,tile,cutStone,14);
     m.bulb(summit.x,summit.y+.047,summit.z,.027,.027,.027,0xdabd79,cutStone);
     m.panel(q.x,q.y,q.z,.128,.016,.034,tile,cutStone);
     for(let k of [-1,1])m.panel(q.x+.042*k,q.y-.041,q.z,.011,.082,.016,brass,cutStone);
     return
   }
   for(let a of Ridge.stages)cascade(b,m,new V(a.x,a.hi,a.z),new V(a.x+a.dx,a.lo,a.z+a.l),a.w*b.sc*.867);
   for(let run of Ridge.runs){
     const pts=[];
     for(let j=0;j<=53;j++)pts.push(run.at(j*run.len/53));
     lane(b,m,pts,.022,0xb46a49,.018)
   }
   const [wx,wy,wz]=Ridge.wheel,{radius,yaw,count}=Ridge.wheelSpec;
   const rr=radius*b.sy,base=spot(b,wx,wz,wy);
   const pivot=group('微缩摩天轮',b.root,base.x,base.y,base.z,yaw*rad);
   const ring=model(pivot,false);
   for(let k of [-1,1]){
     ring.hoop(0,0,k*.018,rr,.009,brass,brushed,'z',80);
     m.pole([base.x,base.y,base.z],[base.x-k*.024,WATER,base.z+k*.123],.012,tile,cutStone,7)
   }
   for(let i=0;i<count;i++){
     const a=TAU*i/count,u=rr*cos(a),v=rr*sin(a);
     ring.pole([0,0,0],[u,v,0],.0026,tile,cutStone,5);
     ring.disc(u,v,0,.017,.029,i%2?0xa24e3c:0x3e7768,cutStone,7)
   }
   ring.end();b.wheel=pivot;
   const hub=spot(b,-133,-69,82,.014);
   m.disc(hub.x,hub.y,hub.z,.131,.069,0xd7d6b6,cutStone,25);
   m.bulb(hub.x,hub.y+.029,hub.z,.082,.091,.082,0xb4b3a5,cutStone);
   m.disc(hub.x,hub.y+.139,hub.z,.005,.094,brass,cutStone,7);
   const tram=Ridge.cable.map(([u,h,v])=>spot(b,u,v,h,.077));
   for(let i=1;i<tram.length;i++){
     m.pole(tram[i-1].toArray(),tram[i].toArray(),.0038,graphite,cutStone,5);
     m.pole([tram[i].x,WATER,tram[i].z],tram[i].toArray(),.008,brass,cutStone,6)
   }
   for(let j=0;j<6;j++){
     const p=tram[j%2].clone().lerp(tram[j%2+1],(Math.floor(j/2)+.5)/3);
     m.panel(p.x,p.y-.026,p.z,.031,.036,.033,0x387364,cutStone)
   }
 }
 function build(b){
   if(b.root)return;
   b.root=group(b.name+' · 地貌',table);b.roofs=[];
   const m=model(b.root,false);
   landscape(b);urban(b,m);traverse(b,m);features(b,m);forest(b,m);grains(b,m);m.end();
   b.root.traverse(o=>{if(o.geometry)packScene9.compact(o.geometry)});
 }


 // Individually modelled shoreline features. Most bridge widths are in
 // metres; the thinnest brass road strips have a small legibility minimum.
 function grains(b,m){
   const TINY=b===bay;
   const leaf=(u,v,h=1)=>{
     const p=spot(b,u,v),height=(TINY?.099:.044)*h;
     const q=p.clone().add(new V(height*.14,height,height*.06));
     m.pole(p.toArray(),q.toArray(),height*.043,0x7e6652,cutStone,5);
     for(let i=0;i<7;i++){
       const a=i*TAU/7+.513*u;
       function point(t,v){
         const scale=t*height*.533,width=height*.107*v;
         return [q.x+cos(a)*scale+sin(a)*width,
           q.y+height*t*(.18-.37*t)+.03*v*height,
           q.z+sin(a)*scale-cos(a)*width]
       }
       m.face(q.toArray(),point(.507,-1),point(1,0),point(.467,1),i%2?0x488357:0x77975d,cutStone)
     }
   };
   for(let [u,v,h] of Littoral9.forests){
     if(!Number.isFinite(h)||!inFrame(b,u,v,.098)||h<5.2||coast(u,v)>-2)continue;
     if(R8.hash(Math.floor(u*44),Math.floor(v*44))<(TINY?.24:.804))continue;
     leaf(u,v,.727+.384*R8.hash(u*3,v*3))
   }
   if(TINY){
     // Circular reef tank, cliff lift, water curtain, tea-house boardwalk,
     // the boat dock and observation deck. They sit on the surveyed pads.
     for(let [u,v,r,hi,tone] of [
       [36.862,36.186,5.8,5.33,0x468895],[-141.12,-60.64,8.916,44.51,0x496b6a],
       [-138.649,-26.799,7.17,3.1,0x337e88],[-130,-68,12.4,79.31,0x83684c]
     ]){
       const p=spot(b,u,v,hi),w=r*b.sc;
       m.disc(p.x,p.y+.017,p.z,w,.028,tile,cutStone,17);
       m.disc(p.x,p.y+.037,p.z,w*.818,.038,tone,cutStone,17);
       m.disc(p.x,p.y+.057,p.z,w*.698,.009,0x95ccc5,cutStone,17)
     }
     for(let [u,h,v] of Ridge.cable){
       const p=spot(b,u,v,h);
       m.panel(p.x,p.y+.026,p.z,.117,.064,.109,0x664b38,cutStone);
       m.panel(p.x,p.y+.063,p.z,.16,.015,.121,tile,cutStone)
     }
     const q=spot(b,-141.12,-60.64,44);
     for(let k of [-1,1]){
       m.panel(q.x+.079*k,q.y+.003,q.z+.022,.008,.064,.081,brass,cutStone);
       m.panel(q.x+.073*k,q.y+.031,q.z+.031,.011,.019,.083,0xc8dada,luminous)
     }
     for(let j=0;j<13;j++){
       const u=-20.781+j*.877,v=-4.123+2.27*sin(j*.193);
       if(coast(u,v)<0)leaf(u,v,.889)
     }
   }else{
     // Sailcloths of the eastern fair and the harbour's breakwater.
     for(let k=0;k<19;k++){
       const a=k*.354,u=1000+49*cos(a),v=-514+72*sin(a);
       const p=spot(b,u,v,undefined,.014);
       const [x,y,z]=p.toArray(),w=.013,kite=.029+.019*R8.hash(715,k);
       for(let s of [-1,1]){
         const c=[x,y+kite,z];
         m.face([x-w,y,z+s*w],[x+w,y,z+s*w],c,c,k%3===1?0xc4905f:0xeacead,cutStone)
       }
     }
     // Patches follow the orchard's elevation, not the sea level of its
     // nearest port. Fruit and flower clusters use two different palettes.
     const ico=new T.IcosahedronGeometry(1,0);
     for(let j=0;j<14;j++)for(let i=0;i<11;i++){
       const u=279+i*17.2+5.6*sin(j*.55),v=-1174-j*14.416;
       if(coast(u,v)>-6)continue;
       const p=spot(b,u,v),tone=[0x578450,0x859a59,0xca7a63,0x618252,0x907868][(i+j)%5];
       m.primitive(ico,p.x,p.y+.013,p.z,.012,.019,.013,tone,cutStone)
     }
     ico.dispose();
     for(let [u,v,w] of [[0,-559,1],[13,-1051,1],[380,-1183,1],[841,-840,1],[586,-748,.8]]){
       if(!inFrame(b,u,v))continue;
       const p=spot(b,u,v);
       m.disc(p.x,p.y+.051*w,p.z,.011*w,.101*w,0xd6c8a2,cutStone,8);
       m.disc(p.x,p.y+.09*w,p.z,.013*w,.022*w,0xa95740,cutStone,8);
       m.bulb(p.x,p.y+.106*w,p.z,.012,.011,.012,0xffe9a4,luminous)
     }
     // Wavy white crests trace the real shore. Only the coast-facing side
     // gets foam and the cut-out of Star Bay is explicitly left a lake.
     for(let r=0;r<min(2,Province.landCount);r++){
       const shore=Province.rings[r];
       for(let j=0;j<shore.length;j+=9){
         const p=shore[j],q=shore[(j+14)%shore.length],dx=q[0]-p[0],dz=q[1]-p[1];
         const length=hypot(dx,dz);
         if(length<8.1||R8.hash(j,37)>.389)continue;
         let X=p[0]+dz/length*22,Z=p[1]-dx/length*22;
         if(coast(X,Z)<4){X=p[0]-dz/length*22;Z=p[1]+dx/length*22}
         if(coast(X,Z)<6)continue;
         const a=spot(b,X,Z,0,.001),u=dx*b.sc*.479,v=dz*b.sc*.479;
         m.face([a.x,a.y,a.z],[a.x+u,a.y,a.z+v],[a.x+u*.46+v*.16,a.y,a.z+v*.46-u*.16],[a.x,a.y,a.z],
             0xcce7da,cutStone)
       }
     }
   }
 }


 // Do not renumber the original choices. A V8 invitation carries the same
 // two indices, target and ready flag; a V10 invitation also carries zoom.
 const poi=['cable','race','peak','cave','wheel','park','coral','tea','spring','lookout','terrace','lodge','suite',
   'crestTop','cliffWalk','mistLake','crestGate','palm','clay10','sail10','visitor','mall',
   'harborHub','harborCay','harborLab','harborWatch','orchardMarket','orchardPick','lakeGallery10','lakeBoat10',
   'tide','hoodSquare','hoodRoof','beachClub','nightGate','nightShow','crescent','bayRoof','hall'];
 const oldCount=13;
 const legacy=[...poi.keys()].slice(0,oldCount).concat(poi.indexOf('hall'),poi.indexOf('crescent'),poi.indexOf('bayRoof'));
 const highlights=[
    'crestTop','cliffWalk','mistLake','palm','sail10','visitor','harborWatch','orchardPick','lakeBoat10','tide','hoodRoof','beachClub','nightShow','wheel'
 ];
 const districtLists=[
    ['云瀑与山居',['crestTop','cliffWalk','mistLake','slopeTrail','crestGate','palm','spa','sail10','clay10','paper10']],
    ['月牙湾八处体验',Trips.list.map(a=>a[0])],
    ['中央港与酒店',['visitor','shuttle','luggage','post','bank','hospital','pharmacy','market','bakery','mall','cafe','tide','rooftop','crescent','bayRoof']],
    ['星湾湖与蓝莓岛',['lakeBoat10','lakeGallery10','hoodSquare','hoodHome','hoodGarden','hoodRoof','beachClub','beachDive','beachSurf','beachFish','nightGate','nightShow']],
    ['北海峡与果丘',['harborHub','harborCay','harborEast','harborLab','harborLift','harborWatch','orchardPick','orchardMarket','orchardKids','orchardVillage']]
 ];
 for(const [,keys] of districtLists)for(let key of keys)if(!poi.includes(key))poi.push(key);
 const pinMat=new T.MeshBasicMaterial({color:0xf2de9c}),aqua=0x7ff7fc,sun=0xffc165;
 const pins=group('沙盘 · 可选航标',table);
 const markerGeo=new T.SphereGeometry(1,12,9);
 const cases=poi.map((id,i)=>{
   const dot=group(id,pins),kit=model(dot,false);
   kit.disc(0,.033,0,.0048,.068,0xe9c790,luminous,5);
   const head=draw(dot,markerGeo,pinMat,'航标 '+i,false);head.position.y=.069;head.scale.setScalar(.014);
   kit.end();dot.visible=false;return dot
 });
 const pair=[sun,aqua].map((hue,j)=>{
   const obj=group('会合路线 '+j,table),mat=new T.MeshBasicMaterial({color:hue});
   const sphere=draw(obj,markerGeo,mat,'选择点',false);sphere.scale.setScalar(.033);
   const line=draw(obj,new T.BufferGeometry().setFromPoints([new V()]),mat,'行进光弧',false);
   const beacon=draw(obj,new T.TorusGeometry(.059,.0054,6,23),mat,'站点光圈',false);
   beacon.rotation.x=-PI/2;
   const pulse=draw(obj,markerGeo,mat,'路标脉冲',false);pulse.scale.setScalar(.017);
   obj.visible=false;return {obj,sphere,line,pulse,beacon,curve:null}
 });
 const heart=draw(table,markerGeo,new T.MeshBasicMaterial({color:0xfff7d9}),'相约地点',false);
 heart.visible=false;heart.scale.setScalar(.039);
 const playerDots=[0xc74558,0x4589f2].map((col,i)=>{
   const n=group(i?'蓝莓 · 实时位置':'草莓 · 实时位置',table),q=model(n,false);
   q.disc(0,.069,0,.005,.142,col,luminous,7);
   q.bulb(0,.139,0,.029,.029,.029,col,luminous);
   q.hoop(0,.14,0,.035,.004,0xfff7ea,luminous,'z',21);
   q.end();n.visible=false;return n
 });
 const glassLabels=[];
 function label(text,u,v,h,bg,fg,b=full){
   const tt=R8.canvasTexture(380,96,(p,W,H)=>{
     p.fillStyle=bg;p.beginPath();p.roundRect(3,3,W-6,H-6,34);p.fill();
     p.strokeStyle=fg;p.lineWidth=2;p.globalAlpha=.61;p.stroke();p.globalAlpha=1;
     p.fillStyle=fg;p.font='600 49px "PingFang SC",sans-serif';p.textAlign='center';p.textBaseline='middle';
     p.fillText(text,W*.5,H*.526,W*.884)
   },'沙盘 · '+text);
   const s=new T.Sprite(new T.SpriteMaterial({map:tt,transparent:true,depthWrite:false,depthTest:false}));
   s.renderOrder=92;s.name=text;s.visible=false;table.add(s);
   glassLabels.push({s,u,v,h,b})
 }
 label('草 莓 岛',-1027,22,.109,'#542b35','#ffd7cd');
 label('蓝 莓 岛',958,36,.118,'#173e52','#d2efff');
 label('星 湾 湖',1082,-1291,.107,'#124b53','#bbf3ee');
 label('云瀑山',-196,67,.193,'#4a3b34','#ffe4c2',bay);
 label('月牙湾',123,102,.112,'#1f4754','#d6fcfb',bay);
 const liveLabels=['我','同伴'].map((s,i)=>{
   const tex=R8.canvasTexture(160,80,(ctx,w,h)=>{
     ctx.fillStyle='#15383c';ctx.beginPath();ctx.roundRect(2,2,w-4,h-4,29);ctx.fill();
     ctx.fillStyle='#fff3d8';ctx.textBaseline='middle';ctx.textAlign='center';ctx.font='600 42px "PingFang SC",sans-serif';ctx.fillText(s,w/2,h/2)
   },s);
   const card=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false}));
   card.renderOrder=93;card.visible=false;table.add(card);return card
 });
 let current=null,prior='',near=false;
 const ready=i=>Number.isInteger(i)&&typeof poi[i]==='string'&&!!entries[poi[i]]&&!!bySpot(poi[i]);
 const placeName=i=>bySpot(poi[i])?.name||'岛上站点';
 function pinPoint(b,p){
   const v=spot(b,p.x,p.z,max(elevation(p.x,p.z),p.level||p.y||0),.017);
   for(let [X,Z,w,d,y0] of b.roofs)if(abs(X-p.x)<w&&abs(Z-p.z)<d)v.y=max(v.y,y0);
   return v
 }
 function visibleOn(b,i){
   const p=ready(i)&&bySpot(poi[i]);
   return p&&inFrame(b,p.x,p.z,.023)
 }
 function showSheet(b,pick=-1,remote=-1,goal=-1){
   if(current!==b){build(b);current=b;prior=''}
   for(let a of boards)if(a.root)a.root.visible=a===b;
   for(let [i,o] of cases.entries()){
     const main=i===pick||i===remote||i===goal;
     o.visible=!!visibleOn(b,i)&&(main||(b===bay?legacy.includes(i):highlights.includes(poi[i])));
     if(o.visible)o.position.copy(pinPoint(b,bySpot(poi[i])))
   }
   for(let label of glassLabels)label.s.position.copy(spot(b,label.u,label.v,undefined,label.h));
   for(let k=0;k<2;k++)playerDots[k].visible=false
 }
 function connect(mark,a,b,h){
   const u=a.clone().add(new V(0,.077,0)),v=b.clone().add(new V(0,.098,0)),c=u.clone().lerp(v,.5);
   c.y=max(u.y,v.y)+h;
   const curve=new T.QuadraticBezierCurve3(u,c,v);
   mark.line.geometry.dispose();
   mark.line.geometry=new T.TubeGeometry(curve,35,.0063,6,false);
   mark.sphere.position.copy(u);mark.beacon.position.copy(u);
   mark.curve=curve;mark.obj.visible=true
 }
 function change(a,b,goal,map){
   const id=[a,b,goal,map.id].join('/');
   if(prior===id)return;
   showSheet(map,a,b,goal);prior=id;
   for(let [j,i] of [a,b].entries()){
     const visible=cases[i].visible&&cases[goal].visible;
     pair[j].obj.visible=visible;
     if(visible)connect(pair[j],cases[i].position,cases[goal].position,.551+.214*j)
   }
   heart.visible=cases[goal].visible;
   if(heart.visible){heart.position.copy(cases[goal].position);heart.position.y+=.098}
 }
 function meeting(a,b){
   if(a===b&&ready(a))return a;
   if(!ready(a)||!ready(b))return ready(a)?a:4;
   let A=bySpot(poi[a]),B=bySpot(poi[b]),winner=a,best=Infinity;
   const limit=a<oldCount&&b<oldCount?oldCount:poi.length;
   for(let j=0;j<limit;j++){
     if(j===a||j===b||!ready(j))continue;
     const q=bySpot(poi[j]);
     const cost=hypot((A.x+B.x)*.5-q.x,(A.z+B.z)*.5-q.z);
     if(cost<best){best=cost;winner=j}
   }
   return winner
 }
 function pinsForSession(s){
   const peer=state.peer&&Number.isFinite(state.peer.x+state.peer.z)?state.peer:null;
   for(let [i,person] of [P,peer].entries()){
     const dot=playerDots[i===0?state.seat:1-state.seat],tag=liveLabels[i];
     dot.visible=!!person&&inFrame(current,person.x,person.z);
     tag.visible=dot.visible&&!!s&&(!s.zoom||current===bay);
     if(!dot.visible)continue;
     const at=pinPoint(current,person);
     if(i===1&&metricBoard(P,person)<.129)at.x+=.093;
     dot.position.copy(at);
     tag.position.copy(at);tag.position.y+=.219;
     if(i===1&&abs(tag.position.x-liveLabels[0].position.x)<.262)tag.position.x+=.187;
     if(s&&innerWidth<570){tag.position.x+=i===0?-.311:.311;tag.position.y+=.036}
   }
 }
 function metricBoard(a,b){return hypot(a.x-b.x,a.z-b.z)*current.sc}
 function pulse(s){
   if(!current)return;
   current.water.value=foamTime.value=state.time;
   if(current.wheel)current.wheel.rotation.z=-state.time*.101;
   pinsForSession(s);
   for(let [i,marker] of pair.entries()){
     if(!marker.obj.visible||!marker.curve)continue;
     marker.sphere.scale.setScalar(.033+.004*sin(state.time*4+i*1.043));
     marker.beacon.scale.setScalar(.847+.277*sin(state.time*2.2+i));
     marker.curve.getPoint((state.time*.356+.557*i)%1,marker.pulse.position)
   }
 }
 const targetTemp=new V();
 function scaleLabels(s){
   const minDim=min(innerWidth,innerHeight),tight=minDim<560;
   const pixel=2*Math.tan(cam.fov*rad*.5)/innerHeight;
   const taken=[];
   for(let item of [...liveLabels,...glassLabels.map(q=>q.s)]){
     const info=glassLabels.find(q=>q.s===item);
     if(info)item.visible=info.b===current&&!s.zoom;
     if(!item.visible)continue;
     item.getWorldPosition(targetTemp);
     const size=pixel*targetTemp.distanceTo(cam.position);
     const H=tight?(innerWidth<520?15:18):22;
     const W=info?H*3.94:H*1.848;
     item.scale.set(size*W,size*H,1);
     const proj=targetTemp.project(cam);
     const cx=(proj.x*.5+.5)*innerWidth,cy=(.5-.5*proj.y)*innerHeight;
     const overlap=taken.some(p=>abs(cx-p[0])<(W+p[2])*.449&&abs(cy-p[1])<(H+p[3])*.471);
     if(overlap||cx<.49*W||cx>innerWidth-.49*W||cy<46||cy>innerHeight-92||proj.z>1)item.visible=false;
     else taken.push([cx,cy,W,H])
   }
 }


 // Scope all styling to this one live session. At phone width the eight
 // controls fit in two rows without a joystick covering the model.
 const css=document.createElement('style');
 css.textContent=`
 body[data-activity="hall"] #tripFoot{width:min(850px,94vw);max-width:94vw;left:50%;transform:translateX(-50%);right:auto}
 body[data-activity="hall"] #tripTitle{max-width:min(650px,68vw);padding:9px 19px}
 body[data-activity="hall"] #sessionButtons{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px}
 body[data-activity="hall"] #sessionButtons button{border-radius:12px;min-height:43px;padding:7px 5px;gap:4px;font-size:13px}
 body[data-activity="hall"] #sessionButtons button[data-key="KeyC"]{border-color:#8fdacf;color:#cff8e7}
 body[data-activity="hall"] #sessionData{font-size:15px;line-height:1.4}
 body[data-activity="hall"] #sessionHint{margin-bottom:7px;padding:5px 13px;background:#0a292fdf;font-size:13px}
 #hallRead10{display:none}
 @media(max-width:535px) and (min-height:621px) and (orientation:portrait){
  body[data-activity="hall"] #hallRead10{display:block;position:absolute;left:var(--x);right:var(--x);bottom:calc(max(12px,env(safe-area-inset-bottom)) + 132px);max-width:380px;margin:auto;padding:10px 15px 11px;border-radius:13px;box-sizing:border-box;color:#f5e9d1;background:rgba(7,37,40,.86);border:1px solid #fff3cc4a;box-shadow:0 6px 19px #031b1c29;backdrop-filter:blur(10px)}
  #hallRead10 strong{font-size:14px;color:#ffdda1}
  #hallRead10 p{font-size:12px;line-height:1.55;margin:4px 0 0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  body[data-activity="hall"] #hallRead10.faded{display:none}
 }
 @media(max-width:820px){
  body[data-activity="hall"] #tripTitle{max-width:calc(100vw - 118px);padding:7px 10px;text-align:left}
  body[data-activity="hall"] #sessionTitle{font-size:11.5px}
  body[data-activity="hall"] #sessionData{font-size:13px}
  body[data-activity="hall"] #sessionButtons{grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}
  body[data-activity="hall"] #sessionButtons button{min-height:40px;padding:5px 2px;font-size:12.5px;border-radius:11px}
  body[data-activity="hall"] #sessionButtons kbd{display:none}
  body[data-activity="hall"] #sessionHint{font-size:12px;padding:6px 8px;max-width:92vw;line-height:1.36}
 }
 @media(max-height:510px) and (min-width:545px){
  body[data-activity="hall"] #sessionButtons{grid-template-columns:repeat(8,minmax(0,1fr))}
  body[data-activity="hall"] #tripFoot{bottom:6px;max-width:96vw}
  body[data-activity="hall"] #sessionButtons button{min-height:34px;font-size:12px}
  body[data-activity="hall"] #tripTitle{padding:5px 11px;max-width:calc(100vw - 137px);top:6px}
  body[data-activity="hall"] #sessionData{font-size:12px}
  body[data-activity="hall"] #sessionHint{font-size:11.5px;padding:3px 9px;margin-bottom:4px}
 }
 `;
 document.head.appendChild(css);
 const roomCard=document.createElement('section'),roomTitle=document.createElement('strong'),roomDesc=document.createElement('p');
 roomCard.id='hallRead10';roomCard.append(roomTitle,roomDesc);$('experience').append(roomCard);
 let lastMemo='';
 const idFor=k=>poi.indexOf(k);
 function start(peer=null){
  ensure();
  const local=peer?.mode===1;
  const s={kind:'hall',title:'水幕厅 · 全岛模型',token:peer?.id,pick:peer?6:idFor('crestTop'),
    remote:ready(peer?.pick)?peer.pick:idFor('lakeBoat10'),chosen:0,pad:false,ok:false,
    local,zoom:false,blend:0,focus:new V(x,45.231,z),saved:null};
  const list=()=>s.local?legacy.filter(i=>ready(i)&&visibleOn(bay,i)):poi.map((_,i)=>i).filter(ready);
  function select(i,remote=false){
    if(s.give||!ready(i))return;
    if(s.local&&!visibleOn(bay,i))s.local=false;
    if(remote)s.remote=i;else s.pick=i;
    s.ok=false;s.chosen=meeting(s.pick,s.remote);prior='';
    update(0)
  }
  function move(d,remote=false){
    const ids=list(),i=remote?s.remote:s.pick;
    const n=ids.indexOf(i);
    if(ids.length)select(ids[(n+d+ids.length)%ids.length],remote)
  }
  function toggle(){
    if(s.give)return;
    const online=Trips.together(s);
    if(s.local){
      s.local=false;
      if(s.saved){s.pick=s.saved[0];if(!online)s.remote=s.saved[1]}
    }else{
      s.saved=[s.pick,s.remote];s.local=true;
      if(!visibleOn(bay,s.pick))s.pick=4;
      if(!online&&!visibleOn(bay,s.remote))s.remote=8
    }
    s.ok=false;s.zoom=false;s.pan=s.local?-.344:0;prior='';update(0)
  }
  function go(i=s.pick){
    if(!ready(i)||s.give)return;
    const id=poi[i];
    if(Trips.active===s)Trips.leave(true);
    warpTo(id)
  }
  function guide(page=-1){
    if(s.give)return;
    if(page>=0){
      const [label,keys]=districtLists[page];
      const items=keys.map(idFor).filter(ready).map(i=>{
        const q=bySpot(poi[i]);
        return [q.name,q.desc||'在模型上查看位置',()=>{select(i);s.zoom=true;chime()},i===s.pick]
      });
      items.push(['返回分区','选择其他游览区',()=>guide()]);
      Trips.pick(label,'选定后镜头会移到这处地标。点「前往」可直接传送。',items);
      return
    }
    const dst=bySpot(poi[s.pick]);
    const items=[
      ['前往 · '+dst.name,'离开沙盘并传送到这个站点',()=>go(),true],
      ['步行指引','在地图上标出所选地点，保留当前位置',()=>{const key=poi[s.pick];Trips.leave(true);navigateTo(key)}],
      ...districtLists.map(([title,keys],i)=>[title,keys.map(idFor).filter(ready).map(placeName).slice(0,3).join(' · '),()=>guide(i)])
    ];
    Trips.pick('导览 · '+dst.name,dst.desc||'在浮雕模型上查看位置，再决定前往哪一处。',items)
  }
  function finish(i){
    if(s.give||!ready(i))return;
    const key=poi[i];s.ok=true;s.chosen=i;s.give=key;s.wait=.388;
    Trips.finish('hall');
    Trips.snapshot('水幕厅 · 约在'+bySpot(key).name)
  }
  function confirm(){
    if(s.give)return;
    update(0);finish(s.chosen)
  }
  function update(dt){
    const p=Trips.together(s);
    if(p&&ready(p.pick))s.remote=p.pick;
    if(!ready(s.pick))s.pick=4;
    if(!ready(s.remote))s.remote=8;
    const target=s.give?s.chosen:meeting(s.pick,s.remote);
    s.chosen=target;
    const b=s.local?bay:full;
    const stamp=[s.pick,s.remote,target,b.id].join('/');
    if(prior!==stamp)change(s.pick,s.remote,target,b);
    pulse(s);
    const tag=innerWidth<480;
    const part=bySpot(poi[s.pick]),other=placeName(s.remote),goal=placeName(target);
    const msg=(tag?'':'金 · ')+part.name+(tag?'  /  ':'　×　蓝 · ')+other;
    const scope=s.local?'月牙湾近景':'全岛地形';
    const short=tag||innerHeight<520;
    const memo=String(s.pick)+(s.zoom?'Z':'');
    if(lastMemo!==memo){
      lastMemo=memo;
      roomTitle.textContent='当前站  ·  '+part.name;
      roomDesc.textContent=part.desc||'点击前往可以直接抵达，选择会合则标记双方约定的地点。';
      roomCard.classList.toggle('faded',s.zoom)
    }
    const advice=s.local&&!visibleOn(bay,s.remote)?'另一站在全岛视图':p?'同伴选点已同步':'点标记选站';
    const subtitle='会合 · '+goal+(short?'　':'　　')+advice+(short?'':'　·　拖动环顾');
    const header='水幕厅　/　'+scope;
    if($('sessionTitle').textContent!==header)$('sessionTitle').textContent=header;
    Trips.status(msg,subtitle);
    const factor=1-Math.exp(-dt*6.113);
    s.blend+=((s.zoom?1:0)-s.blend)*factor;
    const pt=cases[s.pick].position;
    targetTemp.set(x-pt.x*s.blend,44.833+(.393+pt.y)*s.blend,z-pt.z*s.blend);
    s.focus.lerp(targetTemp,1-Math.exp(-dt*8.1));
    if(p?.ready&&!s.ok)finish(ready(p.target)?p.target:target)
  }
  s.buttons=[
    ['KeyA','上一站',()=>move(-1)],
    ['KeyD','下一站',()=>move(1)],
    ['KeyQ',()=>Trips.together(s)?'同步':'换蓝点',()=>{if(!Trips.together(s))move(1,true);else toast('蓝色标记显示同伴选择的站点。')}],
    ['KeyC',()=>s.local?'看全岛':'月牙湾',toggle],
    ['KeyR',()=>s.zoom?'拉远':'细看',()=>{s.zoom=!s.zoom}],
    ['KeyF','导览',()=>guide()],
    ['Space','前往',()=>go()],
    ['KeyE','会合',confirm,'main']
  ];
  s.tap=(u,v)=>{
    if(s.give)return;
    let best=2*(touchMode?27:21)/innerHeight,chosen=-1;
    for(let [i,o] of cases.entries()){
      if(!o.visible)continue;
      const p=o.localToWorld(new V(0,.076,0)).project(cam);
      const radius=hypot((p.x-u)*cam.aspect,p.y-v);
      if(p.z<1&&radius<best){best=radius;chosen=i}
    }
    if(chosen!==-1){if(chosen===s.pick)s.zoom=!s.zoom;else select(chosen);chime()}
  };
  s.enter=()=>update(0);
  s.tick=(dt,j)=>{
    if(!keys.has('KeyA')&&!keys.has('KeyD'))s.pan+=j.h*dt*.783;
    s.tilt=clamp(s.tilt+j.v*dt*.579,-.919,.619);
    update(dt);
    if(s.give){
      s.wait-=dt;
      if(s.wait<=0){
        const key=s.give;
        Trips.leave(true);state.nav=key;
        toast('集合地点 · '+bySpot(key).name+'　按 M 可传送',3.1)
      }
    }
  };
  const axisA=new V(),eye=new V();
  s.lens=()=>{
    const amount=s.blend,a=s.pan+.023;
    const h=min(48.818,48.517+s.tilt*.676-amount*.823);
    const dist=(s.local?1.954:2.32)-amount*(s.local?.827:1.166);
    eye.set(s.focus.x+sin(a)*dist,h,s.focus.z-cos(a)*dist);
    Trips.gaze(eye,s.focus,54);
    // Fit the four actual corners of the plinth. The end of the long axis
    // remains in frame on portrait screens as well as on a large monitor.
    let ratio=0;
    const margin=innerHeight<510?.609:innerWidth<580?.661:.764;
    for(let k of [-1,1])for(let j of [-1,1]){
      axisA.set(x+k*U,45.115,z+j*D).applyMatrix4(cam.matrixWorldInverse);
      const d=max(1.3,-axisA.z);
      ratio=max(ratio,abs(axisA.x)/(d*cam.aspect*.894),abs(axisA.y)/(d*margin))
    }
    const fov=2*Math.atan(ratio)/rad;
    cam.fov=clamp(L(fov,innerWidth<innerHeight?65:39,amount),34,134);
    cam.updateProjectionMatrix();cam.updateMatrixWorld();scaleLabels(s)
  };
  s.free=()=>{
    for(let mark of pair)mark.obj.visible=false;
    for(let q of glassLabels)q.s.visible=false;
    for(let o of liveLabels)o.visible=false;
    heart.visible=false;prior='';showSheet(full);pinsForSession(null)
  };
  s.net=()=>({pick:s.pick,ready:+s.ok,target:s.chosen,mode:+s.local});
  Trips.begin(s)
 }
 function ensure(){
   table.visible=true;
   if(!full.root)showSheet(full)
 }
 function arrive(p=null){Trips.arrive('hall');start(p)}
 Trips.point('hall','瀑后水幕厅',x,44,-63.693,PI,-.103,'在 44 米山腰查看全岛沙盘，放大月牙湾，选择站点或与同伴约定集合。');
 Trips.shortcuts.hall=start;Trips.receivers.hall=arrive;
 action(x,y,z,4.381,'点亮立体岛图',()=>start(Trips.peer()?.kind==='hall'?Trips.peer():null),()=>abs(P.y-44)<1.67);
 action(-136.54,y,-63.617,2.284,'升降梯 · 选择楼层',Retreat.lift,()=>abs(P.y-44)<1.67,.296);
 action(-158.33,y,-52.6,4.797,'山居公共层 · 选择去向',()=>{
  Trips.pick('云瀑山中站','从带顶廊道也可以直接走到水幕厅。',[
    ['水幕厅','查看全岛地形，约定集合点',()=>Trips.arrive('hall'),true],
    ['住户电梯','六套住宅与公共空间',Retreat.lift],
    ['滑车起点','驾驶自己的重力滑车',()=>Trips.arrive('race')],
    ['穿林缆车','换乘到山顶',()=>Tram.select(1)]
  ])
 },()=>abs(P.y-44)<1.71);
 table.visible=false;
 Trips.handlers.push(()=>{
   if(Trips.active?.kind==='hall'){table.visible=true;return}
   near=hypot(x-cam.position.x,z-cam.position.z,45-cam.position.y)<21;
   table.visible=near;
   if(!near)return;
   ensure();pulse(null)
 });
 return {start,hall,table,meeting,poi,cases,boards,playerDots,get current(){return current?.name||''}}
})();

