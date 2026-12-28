// 澜心海洋馆 | The glass, landforms and collision stay in building-local metres.
// The host owns the scene, the three R8 batches and the four-way entrance floor.
function ReefTanks10(ctx){
 'use strict';
 const {m,fine,group,at,box}=ctx,{brushed,plain,ipe,lerp:L,smooth:S,hash}=R8;
 const wings=[-1,1],radius=4.6,spring=1.84,crown=6.44,level=11.91;
 const shell=0x122c3c,petrol=0x144d5e,bronze=0xd0a369,nickel=0x99bac1,opal=0xe5f1e8;
 const bands=[6.16,11.153,16.21,21.21,26.72,31.84],origin=at(0,0,0),views=[],actions=[];
 const dimensions={start:6,end:32,radius,spring,crown,level,half:12,top:12.2};
 const grain=typeof lut!=='undefined'?lut:null;
 const tides={value:typeof seaTiles!=='undefined'?seaTiles:grain};
 const clock=typeof waveTime!=='undefined'?waveTime:{value:0};
 const dusk=typeof nightMix!=='undefined'?nightMix:{value:0};
 const uniforms={rtTime:clock,rtDusk:dusk,rtTile:tides,rtGrain:{value:grain},rtBase:{value:origin}};
 const header=`
   uniform float rtTime,rtDusk;
   uniform sampler2D rtTile,rtGrain;
   uniform vec3 rtBase;
   varying vec3 aquariumP,aquariumN,aquariumC;
 `;
 const vertex=header+`
   void main(){
     aquariumP=position;aquariumN=normal;aquariumC=color;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`;
 // Local-space optical path from a dry eye to a submerged point. The
 // barrel is cylindrical above the spring and vertical at the plinth.
 // The refracted virtual depth is bounded so that bodies stay in water
 // and side views of the building and the animal cameras remain untouched.
 const lensCode=`
   // Distance through the basin alone, leaving out the dry passage.
   float wetSpan(vec3 e, vec3 p){
     vec3 d=p-e;
     vec2 q=e.zy-vec2(.0,1.84),a=d.zy;
     float R=length(vec2(q.x,max(.0,q.y)));
     float L=length(d);
     if(R>=4.6)return min(L,13.);
     float A=max(.0001,dot(a,a)),B=dot(q,a);
     float t=(-B+sqrt(max(.0,B*B+A*(21.16-dot(q,q)))))/A;
     if(q.y+t*a.y<0.)t=(4.6-sign(a.x)*q.x)/max(.0001,abs(a.x));
     return L*(1.-clamp(t,0.,1.));
   }

   vec3 aquariumImage(vec3 p,vec3 e){
     vec3 d=p-e;
     vec2 o=e.zy-vec2(0.,1.84);
     float originD=length(vec2(o.x,max(o.y,0.)));
     if(originD>4.51||e.y<-.2||abs(e.x)>44.||p.x*e.x< -6.)return p;
     vec2 a=d.zy;
     float A=max(dot(a,a),.0001),B=dot(o,a);
     float t=(-B+sqrt(max(0.,B*B+A*(21.16-dot(o,o)))))/A;
     if(o.y+t*a.y<0.)t=(4.6-sign(a.x)*o.x)/max(.0001,abs(a.x));
     t=clamp(t,0.,1.);
     vec3 w=e+d*t;
     vec3 n=vec3(0.,max(.0,w.y-1.84),w.z);
     n/=max(length(n),.001);
     float c=clamp(dot(n,d)/max(length(d),.001),.0,1.);
     float path=max(dot(p-w,n),0.);
     float virtualDepth=c/sqrt(.774+c*c);
     float support=smoothstep(6.12,7.1,abs(w.x))*(1.-smoothstep(30.96,31.86,abs(w.x)));
     float gain=support*(1.-smoothstep(4.,4.5,originD))*smoothstep(.09,.51,c);
     return p-n*(gain*min(.31,path*(1.-virtualDepth)*.354));
   }
 `;
 const wetVertex=header+ lensCode +`
   void main(){
     aquariumP=position;aquariumN=normal;aquariumC=color;
     vec3 p=aquariumImage(position,cameraPosition-rtBase);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`;
 // One continuous light field in metres. The two orthogonal walls and
 // the surface see the same volume, with no per-wall texture coordinates.
 const opticsCode=header+lensCode+`
   vec2 movingWater(vec2 p){
     vec2 t=rtTime*vec2(.006,.004);
     vec4 a=texture2D(rtTile,p*.033+t);
     vec4 b=texture2D(rtTile,mat2(.77,.638,-.638,.77)*p*.061-t.yx+(a.rg-.5)*.046);
     return (a.rg+b.rg-1.)*.52;
   }
   float ribbons(vec2 p){
     vec2 t=rtTime*vec2(.005,.008);
     vec2 swirl=texture2D(rtGrain,p*.036+t*.37).gr-.5;
     vec4 a=texture2D(rtTile,p*.043+t+swirl*.068);
     vec4 b=texture2D(rtTile,mat2(.46,-.887,.887,.46)*p*.069-t.yx+swirl*.072+(a.gr-.5)*.046);
     return max(0.,a.b*(.27+.57*b.a)+b.b*(.24+.53*a.a)-.033);
   }
   float luminanceBand(vec3 p){
     vec2 uv=p.xz+p.y*vec2(-.293,.415);
     return ribbons(uv)*(.68+.29*sin(.81*uv.x+.57*uv.y+rtTime*.46));
   }
   vec3 lagoon(float east,float h){
     vec3 deep=mix(vec3(.003,.056,.091),vec3(.002,.018,.064),east);
     vec3 mid=mix(vec3(.006,.19,.244),vec3(.003,.093,.215),east);
     vec3 bright=mix(vec3(.084,.546,.579),vec3(.032,.353,.576),east);
     return mix(mix(deep,mid,smoothstep(-.02,.72,h)),bright,smoothstep(.49,1.07,h));
   }
   vec3 scatter(vec3 lit,vec3 p,float east){
     float d=wetSpan(cameraPosition-rtBase,p);
     vec3 through=exp(-vec3(.153,.055,.036)*d);
     vec3 veil=lagoon(east,.217+.049*p.y);
     return lit*through+veil*(1.-through);
   }
   // A direction-space field removes the hard corner where the outer
   // wall meets the waterline. Depth weighting is along the refracted
   // view ray. Light shafts move laterally at different depths.
   vec3 column(vec3 e,vec3 p,float east){
     vec3 dir=normalize(p-e);
     float path=wetSpan(e,p);
     vec3 at=p-dir*path;
     vec3 n=vec3(0.,max(.0,at.y-1.84),at.z);
     n/=max(length(n),.00001);
     float inBore=1.-smoothstep(4.35,4.61,length(vec2(e.z,max(e.y-1.84,0.))));
     vec3 travel=mix(dir,refract(dir,-n,.751),inBore*.74);
     vec3 virtualEnd=at+travel*8.73;
     vec2 q=virtualEnd.xz;
     vec2 shift=movingWater(q*.83);
     float up=smoothstep(-.18,.91,travel.y+.081*shift.y);
     float h=clamp(.132+.487*virtualEnd.y/11.91+.226*up+.036*shift.x,.0,1.);
     vec3 col=lagoon(east,h);
     float beam=0.;
     for(int k=0;k<3;k++){
       float t=(float(k)+.45)/3.;
       vec3 v=at+travel*(8.45*t);
       vec2 st=v.xz+vec2(.37,.18)*v.y;
       st=mat2(.766,-.643,.643,.766)*st;
       vec2 drift=vec2(rtTime*.004,-rtTime*.002);
       float f=texture2D(rtGrain,st*vec2(.081,.029)+drift).r;
       float b=texture2D(rtGrain,st*vec2(.217,.067)-drift).g;
       beam+=pow(clamp(.79*f+.53*b-.087,.0,1.),4.)*(1.12-.51*t);
     }
     float attenuation=1.-exp(-.124*path);
     // Soft pools of light from above fall away towards the deep shelf.
     float shaft=.5+.5*cos(.626*virtualEnd.x+.375*virtualEnd.z+shift.y*1.68);
     col*=.946+.067*shaft;
     col+=vec3(.012,.043,.052)*pow(shaft,6.)*attenuation*up;
     col+=vec3(.083,.239,.256)*beam*(.12+.84*up)*attenuation;
     float crown=smoothstep(.442,.858,travel.y);
     float sun=pow(max(0.,dot(travel,normalize(vec3(.231,.978,.114)))),12.);
     col+=vec3(.092,.214,.235)*crown*(.29+ribbons(q+shift*1.149)*.563+sun*.549);
     col*=1.-.167*rtDusk;
     return col;
   }
 `;
 function effect(name,code,extra={},v=vertex){
   const mat=new T.ShaderMaterial({uniforms,vertexColors:true,side:T.DoubleSide,vertexShader:v,
     fragmentShader:opticsCode+code,forceSinglePass:true,...extra});
   mat.name='澜心 · '+name;mat.userData.islandLight=true;
   return mat
 }
 // There is one physical wall, not nested transparent boxes. The visible
 // *exit* face carries the water column. Fish and foreground reef write depth
 // before this pass and consequently never receive a screen-wide blue wash.
 // A ray crossing the dry tunnel must not tint the second water volume too.
 const water=effect('单层弧窗 · 水柱',`
   float tunnel(vec3 q){vec2 a=vec2(q.z,max(0.,q.y-1.84));return dot(a,a)-21.16;}
   void main(){
     vec3 p=aquariumP,eye=cameraPosition-rtBase;
     float east=step(0.,p.x),wing=east*2.-1.;
     vec3 diff=eye-p;float reach=max(.001,length(diff));vec3 ray=diff/reach;
     vec3 s=step(vec3(0.),ray)*2.-1.;
     vec3 edge=vec3(wing*19.,5.955,0.)+s*vec3(12.997,5.955,11.997);
     vec3 run=max(vec3(0.),(edge-p)*s)/max(abs(ray),vec3(.00001));
     float span=min(reach,min(run.x,min(run.y,run.z)));
     vec3 entry=p+ray*span;
     // When the origin of this clipped ray lies in water, count only its
     // first exit. Test both halves of the analytic semicircular cut-out.
     float endInTunnel=tunnel(entry);
     if(tunnel(p)>.12&&endInTunnel>.05){
       vec2 q=vec2(p.z,p.y-1.84),u=ray.zy;
       float k=clamp(-dot(q,u)/max(.00001,dot(u,u)),0.,span);
       float j=clamp(-p.z/(s.z*max(.00001,abs(ray.z))),0.,span);
       if(min(tunnel(p+ray*k),tunnel(p+ray*j))<-.087)discard;
     }
     vec3 waterLight=column(eye,p,east);
     float H=smoothstep(.0,3.1,p.y);
     // Dissolve the deep limit of the tank, keeping the view from the
     // external gallery distinct from the view through the passage.
     float outside=smoothstep(4.6,5.5,length(vec2(eye.z,max(.0,eye.y-1.84))));
     vec3 c=mix(waterLight,lagoon(east,.088+.7*p.y/11.91),.42*outside);
     gl_FragColor=vec4(c*(.671+.329*H),mix(1.,.952,outside));
     #include <colorspace_fragment>
   }`,{side:T.BackSide,transparent:true,depthWrite:true,depthTest:true});
 const surface=effect('潮光 · 反射水面',`
   void main(){
     vec3 p=aquariumP,eye=cameraPosition-rtBase;
     float east=step(0.,p.x);
     vec3 dir=normalize(p-eye);
     vec3 col=column(eye,p,east);
     vec2 w=movingWater(p.xz);
     float nearTop=smoothstep(.61,.96,dir.y);
     float aboveWater=smoothstep(4.6,5.5,length(vec2(eye.z,max(eye.y-1.84,0.))));
     vec3 n=normalize(vec3(.516*w.x,1.,.516*w.y));
     float sheen=pow(abs(dot(reflect(dir,n),normalize(vec3(.19,1.,-.16)))),32.);
     col+=nearTop*vec3(.041,.142,.149)*sheen*smoothstep(10.44,11.907,p.y);
     col=mix(col,lagoon(east,.817+.142*w.x)+vec3(.214,.412,.428)*sheen,aboveWater*.531);
     gl_FragColor=vec4(col,1.);
     #include <colorspace_fragment>
   }`);
 const floorMat=effect('海纹石 · 水光投影',`
   void main(){
     vec3 p=aquariumP;float x=abs(p.x),z=abs(p.z),east=step(0.,p.x);
     vec2 st=p.xz;
     vec3 grain=texture2D(rtGrain,st*.393).rgb;
     vec2 q=fract(st*vec2(.637,.857)+vec2(.241,.5));
     vec2 edge=min(q,1.-q);
     float tile=1.-smoothstep(.003,.014,min(edge.x,edge.y));
     vec3 stone=mix(vec3(.081,.148,.159),vec3(.041,.091,.137),east);
     float sheen=luminanceBand(p);
     float taper=smoothstep(.0,3.,min(x-6.,32.-x));
     float shade=1.-.476*smoothstep(3.33,4.59,z);
     float track=.5+.5*cos((x-6.)*.96663);
     vec3 col=stone*(.869+.24*grain.y-.296*tile)*shade;
     col+=vec3(.058,.201,.221)*sheen*(.13+.56*taper)*(.577+.423*track);
     col+=vec3(.009,.117,.129)*pow(max(.0,1.-abs(z-3.684)*1.806),2.);
     float fine=1.-smoothstep(.006,.025,abs(z-3.382-.047*sin(x*1.08)));
     col=mix(col,vec3(.726,.539,.249),fine*.873);
     // The reflected canopy streaks travel through the footwell with the tide.
     col+=vec3(.018,.044,.052)*smoothstep(.56,1.,track)*taper*(.22+.66*sheen);
     gl_FragColor=vec4(col*(1.-.16*rtDusk),1.);
     #include <colorspace_fragment>
   }`);
 const bedMat=effect('白沙与玄武岩砂 · 沙脊',`
   void main(){
     vec3 p=aquariumP;float east=step(0.,p.x);
     vec3 coarse=texture2D(rtGrain,p.xz*.115).rgb;
     vec3 grains=texture2D(rtGrain,p.xz*.951).rgb;
     float slope=sin(12.1*p.z+1.19*p.x+1.113*sin(2.06*p.x)+2.17*coarse.g);
     float dust=.75+.227*coarse.r+.326*grains.b+.092*slope;
     vec3 sand=mix(vec3(.526,.622,.398),vec3(.118,.277,.321),east);
     vec3 col=sand*dust*(.682+.373*luminanceBand(p))*aquariumC;
     col+=vec3(.057,.163,.203)*luminanceBand(p)*aquariumC;
     col=scatter(col,p,east);
     gl_FragColor=vec4(col*(1.-.144*rtDusk),1.);
     #include <colorspace_fragment>
   }`);
 const reefMat=effect('活礁 · 层理与微孔',`
   void main(){
     vec3 p=aquariumP,n=normalize(aquariumN)*(gl_FrontFacing?1.:-1.);
     vec3 ray=normalize(cameraPosition-rtBase-p);
     vec3 tint=aquariumC;
     vec2 uv=p.xz+vec2(.357,-.862)*p.y;
     vec3 d=texture2D(rtGrain,uv*.467).rgb;
     vec3 grain=texture2D(rtGrain,uv*1.55).rgb;
     float mottling=.841+.342*d.y+.153*(grain.g-.55);
     n=normalize(n+(grain-.5)*.367);
     vec3 light=normalize(vec3(-.377,.891,.419));
     float sun=max(0.,dot(light,n));
     float caustic=luminanceBand(p);
     float face=.319+.334*sun+.212*max(0.,n.y)+.097*ray.y;
     float edge=pow(max(.0,1.-abs(dot(n,ray))),3.);
     float ambient=smoothstep(.128,.581,p.y);
     vec3 col=tint*mottling*(face+.235*ambient+caustic*(.321+.512*sun));
     col+=vec3(.014,.078,.098)*edge+vec3(.011,.035,.045)*ambient;
     col*=mix(.62,1.,ambient);
     float pores=smoothstep(.27,.79,grain.g*.61+d.b*.52);
     col*=.899+.173*pores;
     col=scatter(col,p,step(.0,p.x));
     gl_FragColor=vec4(col*(1.-.126*rtDusk),1.);
     #include <colorspace_fragment>
   }`);
 bedMat.vertexShader=reefMat.vertexShader=wetVertex;
 // Keep the top meniscus continuous under the lid, even in oblique views
 // close to an end wall. The same displacement is used on shared grid edges.
 surface.vertexShader=header+`
   void main(){
     float t=rtTime;
     vec3 p=position;
     float edge=min(8.816-abs(p.z),11.415-abs(abs(p.x)-19.));
     float wave=.026*sin(1.18*p.x+.63*p.z+t*1.41)+.016*cos(1.89*p.z-.57*p.x+t*1.8);
     float d=length(vec2(abs(p.x)-16.,abs(p.z)-8.3));
     p.y+=(wave+.018*sin(d*8.1-3.16*t)*exp(-.365*d))*smoothstep(.0,1.44,edge);
     aquariumP=p;aquariumN=normal;aquariumC=color;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`;
 const light=R8.luminous;
 // Wall normals always point from water into the air, including the curved
 // inner surface. A BackSide pane thus shows the far water wall in either
 // visitor direction. All quads use a single, unambiguous winding.
 const tint=0xffffff,faces={wall:0,tube:0,cap:0,top:0};
 function wall(a,b,c,d,n,key){
   const u=new V(...b).sub(new V(...a)),v=new V(...c).sub(new V(...a));
   if(u.cross(v).dot(new V(...n))>0)m.face(a,b,c,d,tint,water);
   else m.face(d,c,b,a,tint,water);
   faces[key]++
 }
 const arc=(x,t,r=radius)=>[x,spring+r*cos(t),r*sin(t)],N=96;
 // Visible on the air side only. A single low-opacity, depth-tested
 // interface shows the polished inner radius and the rail reflections.
 // The existing back-face pass remains the only water exit surface.
 const acrylic=effect('浇铸弧板 · 干面',`
   void main(){
     vec3 p=aquariumP,e=cameraPosition-rtBase;
     vec3 n=normalize(vec3(0.,max(.0,p.y-1.84),p.z));
     vec3 v=normalize(p-e);
     float incidence=dot(n,v);
     if(incidence<=.0||length(vec2(e.z,max(0.,e.y-1.84)))>4.52)discard;
     float F=.039+.961*pow(1.-clamp(incidence,.0,1.),5.);
     vec3 ray=reflect(v,-n);
     vec3 t=refract(refract(v,-n,.67114),-n,1.11703);
     float angle=atan(n.z,n.y);
     vec2 uv=vec2(p.x,angle*4.516)+.066*t.xz;
     vec2 wave=movingWater(uv);
     float reach=(p.y-.746)/max(.002,-ray.y);
     vec2 mirrorPos=p.xz+ray.xz*reach;
     float rail=(1.-smoothstep(.009,.143+.006*reach,abs(abs(mirrorPos.y)-4.314)))*step(.01,-ray.y);
     rail*=smoothstep(6.,7.,abs(mirrorPos.x))*(1.-smoothstep(31.,32.,abs(mirrorPos.x)));
     float glint=pow(max(0.,dot(ray,normalize(vec3(.17,-.977,.124)))),57.);
     float refraction=.5+.5*sin(1.23*p.x+1.87*angle+.731*rtTime);
     float falloff=.38+.62*smoothstep(1.,6.34,p.y);
     float haze=falloff*(.27+ribbons(uv+wave)*.44);
     // The pale edge is the thickness of a casting joint, registered to
     // the same six collars as the metalwork, never an axial painted stripe.
     float u=abs(p.x);
     float j=min(min(abs(u-6.16),abs(u-11.153)),min(abs(u-16.21),abs(u-21.21)));
     j=min(j,min(abs(u-26.72),abs(u-31.84)));
     float aa=clamp(fwidth(j),.001,.036);
     float inner=1.-smoothstep(.077,.193+aa,j);
     float lip=1.-smoothstep(.007,.027+aa,abs(j-.168));
     float wash=exp(-j*3.82)*(.69+.31*wave.y);
     float bevel=lip*.32+inner*.42+wash*.152;
     float crown=smoothstep(.1,.78,n.y);
     float reflection=pow(clamp(.5+.5*cos(3.*angle+.44*wave.x+.22*v.x),0.,1.),5.);
     vec3 edgeDye=mix(vec3(.023,.178,.216),vec3(.52,.908,.964),lip);
     vec3 light=vec3(.182,.569,.698)+vec3(.461,.351,.227)*(glint+rail);
     light=mix(light,edgeDye,clamp(bevel*2.9,.0,1.));
     float opacity=.012+.091*F+.036*haze+.013*refraction+.019*rail+.038*glint;
     opacity+=bevel+.032*reflection*crown;
     gl_FragColor=vec4(light*(1.-rtDusk*.287),clamp(opacity,.014,.48));
     #include <colorspace_fragment>
   }`,{transparent:true,depthWrite:true,depthTest:true});
 const bore=4.516,ribRadius=4.488;
 function liner(){
   const positions=[],normals=[],indices=[];
   function side(x,th,y){
     positions.push(x,y+bore*cos(th),bore*sin(th));
     normals.push(0,-cos(th),-sin(th))
   }
   for(const s of wings){
     const start=positions.length/3;
     for(let j=-1;j<=N+1;j++){
       let t=PI*(clamp(j,0,N)/N-.5),h=j<0||j>N?.314:spring;
       for(let k of wings)side(19*s+k*12.908,t,h);
       if(j<0)continue;
       const i=start+2*j;
       indices.push(i,i+2,i+1,i+1,i+2,i+3)
     }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
   g.setAttribute('color',new T.Uint8BufferAttribute(new Uint8Array(positions.length).fill(255),3,true));
   g.setIndex(indices);g.computeBoundingSphere();
   const windowMesh=R8.draw(group,g,acrylic,'双翼 · 弧面亚克力',false);
   // Resolve fish, reef, water and bubble sprites first. The inner acrylic
   // then supplies the continuous curved eye-space depth to contact and
   // lens passes. Occlusion must not be computed from the distant cistern.
   windowMesh.renderOrder=18;
   return windowMesh
 }

 const sleeve=liner();
 function tank(s){
   const x=s*19,lo=x-12.908,hi=x+12.908,bottom=.135,outer=11.946;
   const color=s<0?0x85fbdc:0x60cdff,dark=s<0?0x0d5255:0x12334b;
   // An ellipsoidal fillet links all three far surfaces. End and side
   // seams use the very same vertices as the meniscus. Leave a flat
   // upper run over the tunnel and the unchanged transport envelope.
   const sx=1.49,sz=3.13,sy=3.45,ix=12.908-sx,iz=outer-sz,iy=level-sy,F=5;
   function round(u,h,v){
      const dx=max(abs(u-x)-ix,0),dy=max(h-iy,0),dz=max(abs(v)-iz,0);
      const q=1-1/max(1,hypot(dx/sx,dy/sy,dz/sz));
      return [u-Math.sign(u-x)*q*dx,h-q*dy,v-Math.sign(v)*q*dz]
   }
   const subdivide=(a,b,n)=>Array.from({length:n},(_,j)=>L(a,b,j/n));
   const XS=[...subdivide(lo,x-ix,F),...subdivide(x-ix,x+ix,10),...subdivide(x+ix,hi,F),hi];
   const ZS=[...subdivide(-outer,-iz,F),...subdivide(-iz,-radius,2),...subdivide(-radius,radius,6),...subdivide(radius,iz,2),...subdivide(iz,outer,F),outer];
   const YS=[bottom,...subdivide(iy,level,F),level];
   for(let k of wings){
     const z=k*outer,i=k*radius;
     for(let a=1;a<XS.length;a++)for(let j=1;j<YS.length;j++){
       const p=(l,h)=>round(XS[l],YS[h],z);
       wall(p(a-1,j-1),p(a,j-1),p(a,j),p(a-1,j),[0,0,k],'wall')
     }
     wall([lo,.108,i],[hi,.108,i],[hi,spring,i],[lo,spring,i],[0,0,-k],'tube');
     // The wings are full solids from the visitor's side. No colliders
     // protrude into the public 7 m by 4.1 m clearance.
     box(x,k*(12+bore)*.5,26,12-bore,0,level,'aquarium');
     box(x,k*11.811,26,.378,level,12.2,'slab');
     const u=x+k*12.908;
     for(let j=1;j<YS.length;j++)for(let a=1;a<ZS.length;a++){
       const p=(l,h)=>round(u,YS[h],ZS[l]);
       if(j===1&&abs((ZS[a-1]+ZS[a])*.5)<radius)continue;
       wall(p(a-1,j-1),p(a-1,j),p(a,j),p(a,j-1),[k,0,0],'cap')
     }
     box(x+k*12.814,0,.372,23.622,level,12.2,'slab')
   }
   for(let j=0;j<N;j++){
     const a=PI*(j/N-.5),b=PI*((j+1)/N-.5),v=(a+b)/2;
     const pa=arc(lo,a),pb=arc(lo,b);
     wall(pa,arc(hi,a),arc(hi,b),pb,[0,-cos(v),-sin(v)],'tube');
     for(let k of wings){
       const u=k<0?lo:hi;
       wall(arc(u,a),arc(u,b),[u,iy,pb[2]],[u,iy,pa[2]],[k,0,0],'cap')
     }
     // Solid water above each chord. Projected shoulder clearance is
     // conservative for both jumping and scooter steering under the vault.
     const za=bore*sin(a),zb=bore*sin(b);
     const low=spring+bore*min(cos(a),cos(b));
     box(x,(za+zb)*.5,26,zb-za+.0001,low,level,'aquariumCrown')
   }
   for(let i=0;i<XS.length-1;i++)for(let j=0;j<ZS.length-1;j++){
     const p=(a,b)=>round(XS[a],level,ZS[b]);
     m.face(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),tint,surface);faces.top++
   }
   // Inlaid illuminated flooring on the existing slab. No separate walkable
   // layer, no change to ground support and no interference with touchdowns.
   m.face([lo,.014,-4.596],[lo,.014,4.596],[hi,.014,4.596],[hi,.014,-4.596],tint,floorMat);
   for(let k of wings){
     const z=k*11.827;
     m.panel(x,.186,z,25.978,.372,.337,shell,plain);
     m.panel(x,.374,z,25.968,.046,.333,bronze,brushed);
     m.panel(x,.443,z,25.857,.071,.327,color,light);
     m.panel(x,12.104,z,25.978,.18,.331,shell,plain);
     m.panel(x,11.85,k*11.974,25.932,.041,.044,color,light);
     m.panel(x,11.784,k*11.978,25.915,.025,.028,nickel,brushed);
     for(let h of wings){
       m.panel(x+12.955*h,6.021,k*11.966,.088,12.042,.068,shell,plain);
       m.panel(x+12.773*h,6.064,k*11.983,.111,11.288,.029,bronze,brushed)
     }
     // No opaque mullion at the observation centres.
     for(let t of [11.402,25.718]){
       m.panel(t*s,6.09,k*11.973,.031,11.257,.045,0x286779,brushed);
       fine.panel((t+.017)*s,6.09,k*11.984,.007,11.235,.009,0x96d1d6,light)
     }
     for(let h of wings){
       const u=x+12.802*h;
       m.panel(u,.196,k*8.305,.389,.392,7.356,shell,plain);
       m.panel(u,.437,k*8.309,.374,.085,7.318,color,light)
     }
     const u=x+12.811*k;
     m.panel(u,12.104,0,.372,.18,23.687,shell,plain);
     m.panel(x+12.956*k,11.831,0,.051,.052,23.718,color,light);
     m.panel(x+12.957*k,11.718,0,.036,.046,23.742,bronze,brushed);
     // Ankle-height reveal and flush light line. The 76 cm handrail runs
     // continuously to the portals, on sealed supports rather than thin air.
     m.panel(x,.173,k*4.436,25.913,.346,.32,dark,brushed);
     m.panel(x,.333,k*4.405,25.914,.041,.284,bronze,brushed);
     m.panel(x,.227,k*4.263,25.862,.027,.039,color,light);
     m.panel(x,.046,k*4.378,25.923,.087,.271,shell,plain);
     box(x,k*4.427,25.913,.367,.001,.799,'rail');
     m.pole([lo,.746,k*4.314],[hi,.746,k*4.314],.051,bronze,brushed,9);
     m.pole([lo,.698,k*4.306],[hi,.698,k*4.306],.017,color,light,6);
     for(let i=0;i<=12;i++){
       const a=L(lo+.113,hi-.113,i/12);
       m.pole([a,.338,k*4.447],[a,.734,k*4.314],.027,nickel,brushed,6);
       fine.panel(a,.352,k*4.449,.095,.055,.095,bronze,brushed)
     }
     // Recessed wayfinding pulses at the true slab level.
     for(let j=0;j<26;j++){
       const a=L(lo+.34,hi-.34,j/25);
       m.panel(a,.022,k*3.891,.679,.013,.032,j%3===0?opal:color,light);
       fine.panel(a,.021,k*3.993,.851,.011,.013,bronze,brushed)
     }
   }
   // Bolted invert collar on a stainless sole plate. A
   // narrow expansion joint follows the acrylic along its tangent plane.
   for(let [j,t] of bands.entries()){
     const end=j===0||j===bands.length-1,u=s*t,dir=(j===0?-s:s);
     const profile=end?[
       [-.173,bore,.047,bore,nickel,brushed],
       [.047,bore,-.112,4.717,shell,plain],
       [-.112,4.717,.006,4.801,bronze,brushed],
       [.006,4.801,.01,4.873,color,light],
       [.01,4.873,-.017,5.051,dark,brushed],
       [-.017,5.051,-.103,5.127,nickel,brushed],
       [-.103,5.127,-.171,5.133,shell,plain]
     ]:[
       [-.109,4.536,-.061,ribRadius,nickel,brushed],
       [-.061,ribRadius,.058,ribRadius,0x526d7b,brushed],
       [.058,ribRadius,.109,4.536,nickel,brushed],
       [.109,4.536,-.109,4.536,0x33556a,brushed],
       [-.044,4.485,-.029,4.485,0x82b9c8,light]
     ];
     const sections=N/2,band=end?m:fine;
     for(const sign of wings){
       const z=sign*4.425,foot=end?u-dir*.159:u;
       m.panel(foot,.687,z,.479,.686,.276,dark,brushed);
       fine.panel(u,1.357,sign*4.487,.226,.951,.128,nickel,brushed);
       fine.panel(foot,.948,z,.443,.062,.295,bronze,brushed);
       fine.panel(foot,.374,z,.611,.074,.338,nickel,brushed);
       m.panel(foot,.558,sign*4.276,.326,.057,.018,color,light);
       for(const side of wings)fine.pole([foot+side*.197,.413,z],[foot+side*.197,.462,z],.042,bronze,brushed,6)
     }
     // Additional metal thickness is local to the ring. Conservative
     // chordal spans leave the full 7 x 4.1 metre travel envelope clear.
     if(!end){
       for(let e=0;e<N;e++){
         const a=PI*(e/N-.5),b=PI*((e+1)/N-.5);
         const low=spring+ribRadius*min(cos(a),cos(b));
         const A=ribRadius*sin(a),B=ribRadius*sin(b);
         box(u,(A+B)*.5,.17,B-A+.0001,low,low+.281,'aquariumRib')
       }
       for(const side of wings)box(u,side*4.492,.219,.078,.331,spring+.08,'aquariumRib')
     }
     for(let [l,r,h,w,c,mat] of profile){
       const p=(a,k)=>arc(u+dir*(k?h:l),a,k?w:r);
       for(let i=0;i<sections;i++){
         const a=PI*(i/sections-.5),b=PI*((i+1)/sections-.5);
         band.face(p(a,0),p(a,1),p(b,1),p(b,0),c,mat)
       }
       for(let k of wings){
         const a=p(k*PI/2,0),b=p(k*PI/2,1);
         band.face(a,b,[b[0],.327,b[2]],[a[0],.327,a[2]],c,mat)
       }
     }
     if(end){
       for(let k of wings){
         m.panel(u,1.014,4.892*k,.283,1.997,.487,dark,plain);
         m.panel(u+dir*.121,1.014,4.678*k,.063,1.981,.054,color,light)
       }
       for(let j=0;j<15;j++){
         const a=PI*((j+.5)/15-.5);
         const v=arc(u+dir*.022,a,4.981);
         fine.pole(v,[v[0]+dir*.032,v[1],v[2]],.026,bronze,brushed,6);
         const b=arc(u+dir*.018,a,4.757);
         if(j%3===1)fine.face(b,arc(u+dir*.018,a+.014,4.757),arc(u+dir*.018,a+.014,4.789),arc(u+dir*.018,a,4.789),opal,light)
       }
       // Exterior-only face mounted on the dry jamb. A centred header
       // would show its back above the far portal when looking down the bore.
       const px=u+dir*.121,pz=dir*6.836;
       if(typeof R8.plaque==='function')R8.plaque(group,px+dir*.019,2.439,pz,
           s<0?'珊 瑚 浅 湾':'深 蓝 洄 游',s<0?'01    /    SUNLIT    REEF':'02    /    BLUE    PASSAGE',
           2.613,dir*PI*.5,{bg:s<0?'#10444d':'#142f49',rim:'#b9e6e2',ink:'#f6edda'});
       m.panel(px,2.439,pz,.031,.735,2.695,nickel,brushed)
     }
   }
 }
 for(let s of wings)tank(s);
 // A low, continuous biotope under each swimming lane. Indexed surfaces
 // share vertices along ridges and around open cups. No sphere piles.
 let randomState=715071;
 const R=(a=0,b=1)=>a+(b-a)*(randomState=Math.imul(1664525,randomState)+1013904223>>>0)/4294967296;
 const select=arr=>arr[Math.floor(R(0,arr.length))];
 const pigments=new Map(),banks=[],caves=[],jets=[],faunaClear=1.64;
 function tone(col){
   if(!pigments.has(col))pigments.set(col,new T.Color(col));
   return pigments.get(col)
 }
 function paintBed(s,side,arches){
   const p=[],c=[],ix=[];let sandPass=false;
   function add(q,color,light=1,archWall=false){
     const k=tone(color),i=p.length/3;
     // Compress only the hidden root below the sand; never cross the host slab.
     // Broad low crests carry the coral gardens. Root heights scale
     // together with their rock; taper growth into the 1.64 m tidal limit.
     const t=q[1]>.151?q[1]:.018+.133*Math.exp((q[1]-.151)/.133);
     const height=t+max(0,t-.294)*(.33+.203*cos(q[0]*.84+q[2])+.106*sin(q[2]*2.36));
     let y=sandPass?t:height<1.28?height:1.28+.345*Math.tanh((height-1.28)/.345);
     // A tidal scour lowers the apron of the two archways. Preserve the
     // actual arch barrel and the sand slope, not a hole through the wall.
     if(!sandPass&&!archWall&&side*q[2]>9.05){
       const x=s*q[0]-(side<0?-.96:.45);
       const d=min(abs(x-arches[0]),abs(x-arches[1]));
       const cut=(1-S(.41,1.03,d))*S(9.05,9.34,side*q[2]);
       y-=cut*.91*max(0,y-.296)
     }
     p.push(q[0],y,q[2]);c.push(min(255,Math.round(k.r*light*255)),min(255,Math.round(k.g*light*255)),min(255,Math.round(k.b*light*255)));
     return i
   }
   function cells(j,b,stride,loop=true){
     if(!j)return;
     for(let i=0;i<stride-(loop?0:1);i++){
       const a=b+i,d=b+(i+1)%stride;
       ix.push(a-stride,a,d,d,d-stride,a-stride)
     }
   }
   function grid(n,length,f,loop=true){
     for(let j=0;j<=length;j++){
       const start=p.length/3;
       for(let i=0;i<n;i++)f(j/length,TAU*i/n,j,i);
       cells(j,start,n,loop)
     }
   }
   // Taper around a stable local frame. The same primitive makes staghorn
   // axes, gorgonian tributaries and the thinnest white growing tips.
   function twig(a,b,r0,r1,color,tip=color,n=5){
     const D=new V().subVectors(b,a).normalize(),U=new V(D.y,-D.x,0);
     if(U.lengthSq()<.002)U.set(0,1,0);
     U.normalize();const W=new V().crossVectors(U,D).normalize();
     grid(n,1,(t,u)=>{
       const v=t?b:a,r=t?r1:r0,s=sin(u)*r,k=cos(u)*r;
       add([v.x+U.x*k+W.x*s,v.y+U.y*k+W.y*s,v.z+U.z*k+W.z*s],t?tip:color,t?1:.769)
     })
   }
   function publish(name,mat){
     if(!ix.length)return;
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(p,3));
     g.setAttribute('color',new T.Uint8BufferAttribute(c,3,true));
     g.setIndex(ix);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
     const o=R8.draw(group,g,mat,name,false);
     p.length=0;c.length=0;ix.length=0;sandPass=true;return o
   }
   return {add,grid,twig,publish}
 }
 const sandY=(x,z)=>.241+.057*sin(1.173*x+z*.421)+.038*cos(z*2.462-x*.97)+.019*sin(x*4.43+.84*z)
      +.092*pow(.5+.5*sin(x*.94+sin(z*.97)+.357*z),3);
 function habitat(s,side){
   const east=s>0,sign=side,arches=east?[12.181,24.94]:[14.151,26.627];
   const {add,grid,twig,publish}=paintBed(s,side,arches);
   const zones=[],rocks=east?[0x486678,0x354e67,0x30516a,0x416777,0x3c5169]:[0x526e68,0x648372,0x826f61,0x896c55,0x51746c];
   const stalks=east?[0xd04664,0x97bcd4,0x8b8fd2,0xdda56d]:[0xff8464,0xffac5e,0xdb647d,0xa68bd2,0xe4bf87];
   const frills=east?[0x607bd6,0xb687d0,0xcc6943,0x48b0a5]:[0xe2744f,0xb96599,0xffb84b,0x67b99c];
   function shade(x,z,w,d){
     zones.push([x,z,1/(w*w),1/(d*d)])
   }
   // Recessed, eroded limestone. Long bedding planes, flutes and an off-
   // centre crown interrupt the silhouette at every viewing angle.
   function rock(x,z,w,h,d,large=false){
     const key=R(0,TAU),a=R(.09,.61),c=select(rocks),n=large?11:w<.25?5:8;
     const y=sandY(x,z)-.122;
     const rows=[[.57,-.061],[.96,.23],[1.014,.46],[.877,.703],[.583,.894],[.194,.991],[.007,1]];
     grid(n,large?6:w<.25?3:5,(t,u,j,i)=>{
       const row=rows[large?j:w<.25?2*j:j===5?6:j];
       const g=1+.161*sin(u*3+key)+.097*sin(u*5+1.87*key)+.052*sin(u*7+t*5)+.036*cos(u*13-j*4.1);
       const r=row[0]*g,xx=w*r*cos(u),zz=d*r*sin(u);
       const b=Math.sin(key*2.61+u*3.1)*.083+.048*cos(t*2.3+u*7);
       add([x+xx*cos(a)-zz*sin(a)+.079*w*t,y+h*(row[1]+b*row[0]),z+zz*cos(a)+xx*sin(a)-.041*t],
         c,(.61+.553*t)*(.792+.238*sin(u*4+key)+.077*cos(3.11*j)))
     });
     shade(x,z,1.41*w,1.62*d);return y+h
   }
   // Extruded reef arches: there is real water through the opening. Broad
   // buttresses sink into the sand. The tunnel-facing lip is undercut.
   function arch(x,z,w,h,d,tilt){
     const phase=R(0,TAU),col=select(rocks),angle=.122*sin(x);
     grid(10,19,(t,u)=>{
       const a=t*PI,dx=-w*cos(a),v=h*sin(a);
       const shape=1+.16*cos(5*u+t*4.04)+.107*sin(a*13+u)+.039*sin(7*u+phase);
       const thick=(.403+.122*cos(2*a))*shape;
       const k=dx-thick*cos(a)*cos(u)+tilt*sin(a),b=d*shape*sin(u)+.163*cos(3*a);
       const y=.216+v+sin(a)*thick*cos(u)+.041*sin(a*7+u*2.4);
       add([x+k*cos(angle)-b*sin(angle),y,z+k*sin(angle)+b*cos(angle)],col,
         (.62+.352*cos(u)+.138*sin(4*a+u))*(1+.143*cos(u*7)),true)
     });
     for(let k of wings)shade(x+k*w,z,1.116,1.34);
     caves.push({x,z,w,h,d,opening:[x,.631,z]})
   }
   function staghorn(x,y,z,size){
     const color=select(stalks),tip=east?0xcee4fc:0xffe3ba;
     function grow(p,a,v,sr,level){
       const r=level>1?.104*sr:.071*sr;
       const h=sr*(.175+.052*level),len=sr*(.243+.047*level);
       let b=p.clone().add(new V(len*sin(v)*cos(a),h*(.879+.23*cos(v)),len*sin(v)*sin(a)));
       twig(p,b,r,.72*r,color,level===0?tip:color,3);
       if(level>0){
         const j=R(-.163,.163);
         grow(b,a+1.17+j,.53+.27*sin(a),sr*.86,level-1);
         grow(b,a-1.07+j,.671+.272*cos(v*3.73),sr*.746,level-1)
       }else{
         const q=b.clone();q.y+=.051*sr;
         twig(b,q,.72*r,.016*sr,tip,tip,3)
       }
     }
     for(let i=0;i<4;i++)grow(new V(x,y,z),i*2.399+x,.756+.334*sin(i*2.35),size*R(.78,1.13),2)
   }
   function rosette(x,y,z,r){
     const tone=select(frills),seed=R(0,TAU);
     for(let i=0;i<5;i++){
       const b=i*2.399+seed,a=r*R(.441,.671)*(1-.053*i),u=x+.41*a*cos(b),v=z+.41*a*sin(b);
       const h=y+.094*i*r;
       grid(11,3,(t,k,j)=>{
         const q=[.038,.648,1,.984][j];
         const w=q*a*(1+.108*cos(7*k+seed)+.114*sin(4*k+i));
         const lift=a*(.217*q+.111*q*q+.061*q*cos(6*k+seed)+.121*sin(k+b)*q-(j===3?.067:0));
         add([u+w*cos(k),h+lift,v+w*sin(k)],j===3?0xffdbaa:tone,j===0?.573:j===2?1.29:.874)
       })
     }
     twig(new V(x,y-.073,z),new V(x,y+.398*r,z),.126*r,.068*r,tone)
   }
   function vase(x,y,z,r){
     const ink=select(east?[0xb080cf,0x8d86e1,0xe1a342]:[0xff9c34,0xee5a65,0xc677bc]);
     for(let j=0;j<5;j++){
       let a=j*2.4+x,h=R(.32,.67)*r,v=R(.067,.149)*r,t=.211*r*sqrt(j);
       const profile=[[.46,-.07],[.813,.46],[1,.917],[.965,1],[.698,.985],[.623,.727],[.065,.514]];
       grid(6,6,(q,b,i)=>{
         const [w,u]=profile[i],lift=h*u+.021*sin(b*3+a);
         add([x+cos(a)*t*(.76+.24*u)+v*w*cos(b),y+lift,z+sin(a)*t*(.76+.24*u)+v*w*sin(b)],
           i===3||i===4?0xffdb97:i>=5?0x4d2e45:ink,i===0?.369:i===6?.19:1)
       })
     }
   }
   function gorgonian(x,y,z,r){
     const ink=select(east?[0xb5667c,0xdf754a,0x997ccc]:[0xe27367,0xcf5976,0xff9861]);
     const rotation=.582*sin(x*2.17),c=cos(rotation),s=sin(rotation);
     function fan(p,ang,len,level){
       const d=sin(ang)*len;
       const q=p.clone().add(new V(c*d,cos(ang)*len,s*d+.073*len*sin(ang*6.31)));
       twig(p,q,(.006+.0046*level)*r,(.006+.0039*level)*r,ink,level?ink:0xffb493,3);
       if(!level)return;
       const bias=.73+.13*abs(sin(ang)),a=ang*.87;
       fan(q,a+R(.288,.697),len*bias,level-1);
       fan(q,a-R(.324,.653),len*.723,level-1)
     }
     for(let k of [-1,0,1])fan(new V(x,y,z),k*.839,r*.268,k?3:4)
   }
   function grass(x,z,r){
     const tint=select(east?[0x2f8584,0x397a79,0x248692]:[0x569850,0x85b04f,0x449653]);
     const h=sandY(x,z)-.058;
     for(let i=0;i<7;i++){
       const a=i*2.396+z,b=R(.46,1)*r;
       grid(2,4,(q,u,j,k)=>{
         const w=(k?1:-1)*(.047+.017*cos(a))*pow(1.02-q,.464);
         const d=(.42-.246*cos(i+z))*q+.166*sin(q*4.991+z*5.17)*q;
         add([x+b*(cos(a)*d+q*q*.232)-sin(a)*w,h+b*(q-.101*q*q),z+b*sin(a)*d+cos(a)*w],
             tint,.469+q*.771)
       },false)
     }
   }
   // Build a low fractured foundation before the branching corals. Each
   // ledge tapers back into the sand between stacks. Channels around the
   // real arches remain open for the full length of each lower fish lane.
   const drift=(side+.71*s)*1.127;
   function spur(cx,cz,len,width,h,phase){
     const crest=t=>pow(max(.0,sin(PI*t)),.61)*(.89+.12*cos(16*t+phase)+.111*sin(9*t-phase));
     const walk=t=>s*(cx+(t-.5)*len);
     grid(8,11,(t,a,j,k)=>{
       const x=walk(t),cut=.747+.237*cos(3*a+phase)+.106*sin(31*t+a);
       const q=crest(t),z=side*(cz+width*cos(a)*cut*(.09+.91*q)+.221*sin(4.7*t+phase));
       const slope=.41+.57*sin(a)+.09*sin(3*a+phase+t*9);
       const y=sandY(x,z)-.097+q*h*slope;
       add([x+.04*sin(j*k+phase),y,z],rocks[(k+Math.floor(phase*12+32))%rocks.length],
          .64+.3*sin(a)+.11*cos(t*52+phase))
     });
     for(let t of [.24,.54,.76])shade(walk(t),side*cz,len*.337,width*1.339)
   }
   for(let j=0;j<4;j++){
     const cx=10.04+5.93*j+.22*cos(j+drift);
     const inner=5.977+.361*cos(2*j+drift);
     const h=.679+.315*cos(2.224*j+drift);
     spur(cx,inner,5.21,.441,h,drift+1.338*j);
     spur(cx+.264,10.471+.153*sin(j+drift),5.32,.597,1.051-.269*sin(j+drift),drift+2.812*j);
     // Edge-lit, thin lamellae fan out at different azimuths and scales.
     for(let k=0;k<4;k++){
       const a=k*2.399+drift+j,r=.221+.122*cos(k*4+j+drift);
       const x=s*cx+cos(a)*.321,z=side*inner+sin(a)*.22;
       grid(10,2,(t,b,l)=>{
         const d=r*(l===0?.055:l===1?.938:1)*(.96+.071*cos(4*b+drift));
         add([x+d*cos(b),.146+h*.616+.083*k+.139*t+.061*sin(2*b+a)*t,z+d*sin(b)],
           l===2?0xffdeab:frills[(k+j)%4],.589+.501*t)
       })
     }
   }
   // Reefs facing the tunnel and separate islands facing the public wall.
   // The central channel is deliberately open to the low schools of fish.

   for(let [j,cx] of arches.entries()){
     const x=s*(cx+(side<0?-.96:.45)),z=side*(8.491+.129*cos(cx)),w=1.34+.127*j;
     arch(x,z,w,.912+.046*j,.648+.085*j,(j?-.117:.162)*s);
     for(let k of wings){
       let u=x+k*w,v=z+k*.408;
       const y=rock(u,v,.787,.772,.588,true);
       if(k===side)rosette(u,y-.193,v,.626);
       else staghorn(u,y-.24,v,.656)
     }
   }
   for(let j=0;j<11;j++){
     for(let n of [0,1]){
       const x=s*(7.666+j*2.26+R(-.318,.318)+.185*sin(2.04*j+side+n*4)),z=side*(n?10.489+R(-.302,.152):6.188+R(-.303,.43));
       const w=R(.46,.846),h=R(.425,.948),d=R(.326,.561);
       const y=rock(x,z,w,h,d,j%2===0);
       const r=min(.981,(1.723-y)/.84)*R(.861,1.047);
       const plant=(j+n*2+(s===side?2:0))%6;
       if(plant===0||plant===4&&!east)staghorn(x,y-.117,z,r);
       else if(plant===1||plant===5)rosette(x,y-.124,z,r);
       else if(plant===2)vase(x,y-.119,z,r);
       else if(plant===3)gorgonian(x,y-.093,z,r);
       else if(east)rock(x,z,.378,.921,.373);
       for(let k of wings){
         const u=x+.831*k,v=z+side*(n?-.201:.213);
         if(abs(u)<6.782||abs(u)>31.279)continue;
         rock(u,v,.218,.196,.214)
       }
     }
   }
   for(let i=0;i<24;i++){
     const x=s*R(7.191,30.728),z=side*(i%2?R(6.73,7.365):R(9.57,10.072));
     grass(x,z,R(.421,east?.846:1.071))
   }
   for(let i=0;i<8;i++){
     const x=s*(8.15+i*3.105+.227*sin(side*i)),z=side*R(7.681,9.14);
     const gap=arches.some(u=>abs(abs(x)-u)<2.22);
     if(gap)continue;
     const top=rock(x,z,.621,.398,.661);
     if(i%2)gorgonian(x,top-.082,z,.992);
     else vase(x,top-.076,z,1.114)
   }
   const base=publish((east?'深蓝 · 玄武岩':'浅湾 · 珊瑚礁')+(side>0?'南':'北'),reefMat);
   // A shared grid carries soft occlusion under every foot of every reef.
   const n=42;
   grid(n+1,14,(q,a,j,i)=>{
     let x=s*L(6.094,31.906,i/n),z=side*L(4.605,11.944,q),v=1;
     for(let [u,w,iw,id] of zones){
       const k=(x-u)**2*iw+(z-w)**2*id;
       if(k<1)v*=1-.719*(1-k)**2
     }
     const dark=1-.431*(1-S(0,.178,min(q,1-q)));
     add([x,sandY(x,z),z],tint,v*dark)
   },false);
   const bed=publish('水底 · 落砂',bedMat);
   banks.push({side,s,base,bed});
   for(let u of [9.6,15.61,22.77,28.912]){
     const x=s*(u+.287*side),z=side*R(6.669,10.127);
     jets.push([x,1.493,z])
   }
 }
 for(let s of wings)for(let z of wings)habitat(s,z);
 // A separate vertical biotope occupies the wet margin, outside the
 // swept lanes. The clear inspection windows remain open on both sides.
 // It uses one indexed batch and the same underwater lighting program.
 function buildShelf(){
   const pos=[],idx=[],colors=[];
   function emit(pt,col,gain){
     const rgb=tone(col);
     pos.push(...pt);
     for(const c of [rgb.r,rgb.g,rgb.b])colors.push(Math.round(clamp(255*c*gain,0,255)))
   }
   function strip(n,steps,fn,wrap=false){
     let first=pos.length/3;
     for(let j=0;j<=steps;j++){
       for(let k=0;k<n;k++)fn(k/(wrap?n:n-1),j/steps,k,j);
       if(j)for(let k=0;k<n-(wrap?0:1);k++){
         const a=first+j*n+k,d=first+j*n+(k+1)%n;
         idx.push(a-n,a,d,d,d-n,a-n)
       }
     }
   }
   for(const sign of wings)for(const side of wings)for(const end of wings)for(const cap of [false,true]){
     // Local u runs along the escarpment. Positive v approaches the wall.
     // Keep 11.06 m minimum on the sides, 7.63 / 30.37 m at the ends.
     const east=sign>0,phase=(sign+side*2.736+end*1.918+(cap?1.48:0));
     const len=cap?4.96:8.791,mid=cap?8.36:19+end*6.580;
     const cliff=east?[0x204563,0x294563,0x355777,0x45597f]:[0x335860,0x365a60,0x516e68,0x71886e];
     const fans=east?[0xe6926d,0xc887c7,0xd98c5b]:[0xff9167,0xfaab61,0xdf7063];
     function xyz(u,h,v){
       const a=mid+u,b=clamp(v,0,1);
       return cap?[sign*(19+end*(11.431+.723*b)),h,side*a]:[sign*a,h,side*(11.061+.732*b)]
     }
     function height(k){
       const t=k/14;
       const mound=pow(max(.0,sin(t*PI)),.62)*(.641+.187*cos(t*10+phase)+.129*sin(t*22+phase*.91)+.092*cos(t*33-phase));
       return .732+(cap?5.85:5.16)*mound
     }
     function row(k,j){
       const t=k/14,q=j/7,H=height(k),v=.61+.157*cos(2.7*k+phase)+.118*sin(2.16*j+k)+.053*cos(phase+j*7.29);
       return [(t-.5)*len+.114*sin(k*8+phase+j*.914),.097+q*H+.077*cos(j*3+k),j===7?.959:v]
     }
     // Real crests and vertical grooves; the sand plane hides the root.
     strip(15,7,(t,q,k,j)=>{
       const p=row(k,j);
       emit(xyz(...p),cliff[(k+2*j)%4],.51+.517*q+.19*sin(k+phase+2*j))
     });
     // Cupped shelves, each with a pale growing edge and fluted lip.
     for(let l=0;l<4;l++){
       const [u,h,v]=row(3+l*3,3+l%3);
       for(let j=0;j<2;j++){
         const r=(cap?.39:.582)*(.974+.224*sin(l*4+phase+j));
         strip(9,2,(t,q,k,n)=>{
           const a=TAU*t,w=[.043,.891,1][n]*(1+.093*sin(a*4+phase+l));
           const U=u+r*w*cos(a),Y=h+.172*j+.077*w+.067*sin(a*3+phase)*w;
           emit(xyz(U,Y,v-.112-.433*w*sin(a)),n===2?0xf2cda8:east?0xa45589:0xcb7254,.53+.567*q)
         },true)
       }
     }
     // Ramified octocoral fans. Branch width shrinks with each division.
     for(let l=0;l<4;l++){
       const k=l*3+3,[u,h,v]=row(k,l%2===0?5:6);
       const tint=fans[(l+Number(cap))%3],a0=.334*sin(phase+k);
       function branch(u,h,v,a,len,r,level){
         const du=len*sin(a),dh=len*cos(a),next=v-.07+.051*sin(a*5+phase);
         strip(2,1,(side,t)=>{
           const offset=(2*side-1)*r*(1-.31*t);
           emit(xyz(u+du*t+offset*cos(a),h+dh*t-offset*sin(a),L(v,next,t)),
             !level&&t?0xffd9b6:tint,.65+t*.42)
         });
         if(level>0)for(const w of wings)branch(u+du,h+dh,next,a*.8+w*(.427+.169*sin(a*6+phase)),len*.768,r*.697,level-1);
       }
       const scale=cap?.363:.511;
       branch(u,h-.137,v,a0,scale,.061,4);
       branch(u,h-.094,v,-.872+a0,scale*.812,.046,3)
     }
   }
   // Narrow reef outcrops on the glass-facing lip, with an open gap
   // around both tracking ports. Keep the fronds below the lower lane's
   // nearest z extent and the closest position of an underwater camera.
   for(let s of wings)for(let side of wings)for(let j=0;j<4;j++){
      const phase=1.771*j+s*3.6+.861*side;
      const x=s*([8.66,14.07,23.831,28.935][j]+.503*sin(phase));
      const h=1.173+.309*cos(phase*3),z=side*4.976;
      const rock=s>0?0x355064:0x476966;
      strip(9,5,(t,q,k,l)=>{
        const a=t*TAU,r=[.91,1,.87,.733,.563,.066][l];
        const u=(.822+.146*sin(4*a+phase+2*q))*r*cos(a)+.156*sin(q*2.1);
        emit([x+u,.127+h*q+.093*sin(3*a+phase)*r,z+.174*r*sin(a)],rock,.482+.358*q+.147*cos(phase+a*5))
      },true);
      for(let n=-1;n<=1;n++){
        const tint=s>0?[0xdd8656,0xcc79b5,0xf0b589][n+1]:[0xe46251,0xff9657,0xe2a482][n+1];
        function sprig(u,y,d,a,length,r,k){
          const dx=sin(a)*length,dy=cos(a)*length,dz=.011*sin(2.67*a+phase);
          strip(2,1,(t,v)=>{
            const w=(t*2-1)*r*(1-.414*v);
            emit([u+dx*v+w*cos(a),y+dy*v-w*sin(a),d+v*dz],k===0&&v?0xffdeb3:tint,.83+.321*v)
          });
          if(k)for(let b of wings)sprig(u+dx,y+dy,d+dz,.713*a+b*(.451+.196*cos(a*3+phase)),length*.713,r*.697,k-1)
        }
        sprig(x+.131+n*.169,h*(n?.709:.851),z+n*.04,n*.763+.157*sin(phase),n?.382:.543,.051,n?3:4)
      }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true));
   g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
   const mat=effect('岩壁 · 扇珊瑚林',`
      void main(){
        vec3 p=aquariumP,n=normalize(aquariumN),v=normalize(cameraPosition-rtBase-p);
        vec3 dye=aquariumC;
        float live=smoothstep(.085,.62,dye.r-dye.b*.224);
        vec3 detail=texture2D(rtGrain,p.xy*.431+p.zy*.173).rgb;
        float sun=abs(dot(n,normalize(vec3(-.34,.81,.44))));
        float c=luminanceBand(p);
        float gain=(.44+.344*sun+.26*live+.486*c)*(.746+detail.r*.452);
        vec3 col=dye*gain+vec3(.021,.058,.073)*sun;
        vec3 fog=scatter(col,p,step(.0,p.x));
        float trans=.164+.304*live;
        gl_FragColor=vec4(mix(fog,col,trans)*(1.-rtDusk*.171),1.);
        #include <colorspace_fragment>
      }`,{},wetVertex);
   return R8.draw(group,g,mat,'立礁 · 潮汐林',false)
 }
 const shelves=buildShelf();
 // The plume origins and rise rates are immutable. A single point primitive
 // computes drift, pearl glints and a thin meniscus without sorting sprites.
 function air(){
   const p=[],tag=[];
   for(let [i,[x,y,z]] of jets.entries())for(let j=0;j<23;j++){
     p.push(x+R(-.11,.11),y+R(-.366,.284),z+R(-.071,.071));
     tag.push((j+R(.02,.93))/23,R(.057,.107),R(.009,.042),R(0,TAU))
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setAttribute('seedRT',new T.Float32BufferAttribute(tag,4));
   g.boundingSphere=new T.Sphere(new V(0,6,0),37);
   const pixels={value:672};
   const material=new T.ShaderMaterial({
     uniforms:{clockRT:clock,pxRT:pixels},transparent:true,depthWrite:false,depthTest:true,
     vertexShader:`
       uniform float clockRT,pxRT;
       attribute vec4 seedRT;
       varying float alphaRT;
       void main(){
         float k=fract(clockRT*seedRT.y+seedRT.x),ang=clockRT*.71+seedRT.w;
         vec3 p=position;
         p.y=mix(p.y,11.849,k);
         p.x+=.27*sin(.81*ang+4.2*k)+k*.391*sin(ang*.246);
         p.z+=.089*sin(2.21*ang+k)+k*.32*cos(ang+.81);
         vec4 mv=modelViewMatrix*vec4(p,1.);
         gl_Position=projectionMatrix*mv;
         gl_PointSize=clamp(seedRT.z*(1.+k*.61)*pxRT*projectionMatrix[1][1]/max(.08,-mv.z),1.,26.);
         alphaRT=smoothstep(.0,.088,k)*(1.-smoothstep(.93,.998,k))*(1.-smoothstep(13.,37.,-mv.z));
       }`,
     fragmentShader:`
       varying float alphaRT;
       void main(){
         vec2 uv=gl_PointCoord-.5;float r=length(uv);
         float hi=1.-smoothstep(.02,.147,length(uv+vec2(.19,.22)));
         float rim=1.-smoothstep(.0,.071,abs(r-.411));
         float dark=1.-smoothstep(.0,.199,length(uv-vec2(.177,.166)));
         float a=(.393*rim+.683*hi+.13*dark+.069)*(1.-smoothstep(.412,.497,r));
         gl_FragColor=vec4(mix(vec3(.43,.873,1.),vec3(1.),hi),a*alphaRT);
         #include <colorspace_fragment>
       }`
   });
   const node=new T.Points(g,material);node.name='澜心 · 升流气泡';node.renderOrder=14;group.add(node);
   ctx.tick(t=>{
     if(typeof waveTime==='undefined')clock.value=t;
     if(typeof canv!=='undefined')pixels.value=canv.height;
     if(typeof cam!=='undefined'){
       const q=cam.position;node.visible=Math.abs(q.x-origin.x)<55&&Math.abs(q.z-origin.z)<35&&Math.abs(q.y-origin.y)<19
     }
   });
   return node
 }
 const bubbles=air();
 const view=(id,eye,target,fov)=>views.push({id,eye,target,fov});
 view('reefWestPass',[-4.43,1.66,.11],[-19,3.01,.07],69);
 view('reefWestCoral',[-18.6,1.62,2.26],[-20.3,1.69,8.387],63);
 view('reefWestDome',[-17.486,1.82,-.131],[-20.901,7.47,1.579],72);
 view('reefEastPass',[7.9,1.619,-.2],[22.3,3.614,1.513],73);
 view('reefEastShoal',[18.6,1.621,2.26],[20.22,3.221,7.33],64);
 view('reefEastDome',[18.411,1.75,.641],[19.21,7.817,-.541],72);
 view('reefOutside',[-19,1.634,13.91],[-18.3,3.772,6.721],72);
 view('reefCrossing',[.17,1.662,9.22],[1.03,4.806,-4.23],80);
 return {actions,views,dimensions,faces,banks,caves,jets,bubbles,sleeve,shelves,bore,ribRadius,bands,lensCode,materials:{acrylic,water,surface,floor:floorMat,bed:bedMat,reef:reefMat},
   clearHeight:(z,x=0)=>{const r=bands.slice(1,-1).some(u=>abs(u-abs(x))<=.0865)?ribRadius:bore;return abs(z)>=r?0:spring+sqrt(r*r-z*z)}}
}
