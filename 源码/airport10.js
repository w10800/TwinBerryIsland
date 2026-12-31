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
 // Keep the grip texture and its triplanar relief. Rubber is worn into
 // the same material, so it cannot lift off the ground at a glancing angle.
 const asphaltFinish=tar.onBeforeCompile;
 tar.onBeforeCompile=function(sh,...args){
   asphaltFinish.call(this,sh,...args);
   sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>',`
     #include <emissivemap_fragment>
     float trackZ=millP.z+390.;
     float footPx=min(.9,fwidth(trackZ));
     if(abs(trackZ)<5.5){
       // Local X increases eastward. TB108 touches facing west at 4400,
       // the main gear 1.36 m aft, with pairs of tyres on 4.666 m centres.
       float inRun=1330.-abs(millP.x-650.);
       float lane=trackZ+.048*sin(.061*inRun)+.026*sin(.163*inRun+trackZ);
       float rack=abs(lane)-2.333;
       float offset=abs(abs(rack)-.223);
       float patchNoise=.74+.40*aF.r+.16*aF.b;
       float trail=1.-smoothstep(.066,.169+footPx,offset);
       trail*=.14/(.14+footPx);
       float tread=1.-smoothstep(.006,.028+footPx,abs(offset-.059));
       float run=inRun+8.*rack+2.1*trackZ;
       float touchdown=smoothstep(146.,291.,run)*(1.-smoothstep(315.,602.,run));
       float roll=smoothstep(224.,361.,run)*(1.-smoothstep(760.,1210.,run));
       float scatter=1.-smoothstep(.07,1.66,abs(rack));
       float grain=.71+.14*sin(19.*lane+run*.037)+.11*sin(46.*lane+run*.021);
       float rub=(.47*scatter*grain+.31*trail*(1.-.63*tread))*(touchdown+.28*roll);
       rub*=millP.x>650.?1.:.67;
       float fresh=smoothstep(277.,281.,inRun+1.3*rack)*(1.-smoothstep(285.,349.,inRun));
       if(millP.x>650.)rub+=.34*trail*fresh;
       diffuseColor.rgb*=1.-min(.84,patchNoise*rub);
     }`)
 };
 const glass=phong('空港 · 浅海玻璃',0xffffff,112,0x829ba9,{vertexColors:true,transparent:true,opacity:.251,depthWrite:false});
 const soft=phong('空港 · 织光',0xffffff,26,0x5b5245,{vertexColors:true,emissive:0xffdaa4});
 const light=phong('空港 · 冷光',0xffffff,33,0xaabece,{vertexColors:true,emissive:0xb3e0ff});
 const night=nightMix;
 glass.forceSinglePass=true;glass.fog=false;
 glass.customProgramCacheKey=()=>'air-gallery-dual-v2';
 glass.onBeforeCompile=s=>{
   s.uniforms.airDusk=night;
   s.vertexShader='varying vec3 airPanel;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n airPanel=position;');
   s.fragmentShader='varying vec3 airPanel;uniform float airDusk;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 toEye=normalize(vViewPosition);
    vec3 ray10=inverseTransformDirection(reflect(-toEye,normal),viewMatrix);
    float rim10=pow(clamp(1.-abs(dot(normal,toEye)),0.,1.),2.45);
    float skyline10=.021*sin(ray10.x*21.33)+.007*sin(ray10.x*77.32+ray10.z*21.2);
    vec3 haze10=mix(vec3(.042,.152,.192),vec3(.467,.744,.919),smoothstep(-.02,.28,ray10.y-skyline10));
    float windowBay=airPanel.x*.97+airPanel.z*.872;
    float beaconLine=.5+.5*cos(windowBay*.486);
    float wallFar=smoothstep(27.,134.,length(vViewPosition));
    float lumen=.47+.17*sin(floor(windowBay*.236)*13.68)+.18*beaconLine;
    float bandLight=exp(-.93*abs(airPanel.y-8.41))+exp(-1.18*abs(airPanel.y-14.46));
    vec3 insideA=mix(vec3(1.,.469,.153),vec3(.35,.816,1.),.61*pow(beaconLine,6.));
    outgoingLight=mix(outgoingLight,haze10*(1.-.82*airDusk),.48+.27*rim10);
    outgoingLight+=airDusk*insideA*(lumen+.44*bandLight)*(.23+.91*wallFar);
    diffuseColor.a=.19+.316*rim10+.109*wallFar+.37*airDusk*wallFar;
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
     visibility(g,X+d*(a+.5),8,d*(b+.5),level===0?4230:level===1?162:74);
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
   // The strip has its own directional point pass. A duplicate isotropic
   // halo here would turn the reciprocal red and green lamps white.
   if(z> -365||z< -415)Skyline9.lamp(X+x,y,z,power,tint===amber?.237:.859,.896);
   lamps.push([x,y,z,tint,power])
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


 // Corridor tied to the runway, evaluated once per candidate (not per
 // frame). Preserve the existing runway, rail and approach exclusions.
 // Feather the otherwise ruler-straight edge of the reserved land. Let
 // the far end of each fan rise away from the threshold, in WORLD Y.
 function treeHeight(x,y,z,h){
   if(x<1440||x>6290||z< -650||z> -130)return h;
   const dx=max(0,2020-x,x-4680),dz=abs(z+390);
   const line=64+min(57,.132*dx);
   if(dz<=line&&dx<=392)return 0;
   const feather=R8.noise(.0117*x+7,.0138*z)*32-16;
   const fade=S(311,833,dx);
   const d=dz+feather;
   const edge=S(101+16*S(0,160,dx),207,d);
   const canopy=L(edge,1,fade);
   const side=max(0,dz-line);
   // Leave enough room for irregular crowns, not just their trunk centres.
   const cap=(H+.045*max(0,dx-65)+.45*side-y-1.55)/1.122;
   if(cap<3.4)return 0;
   if(canopy<1&&hash(Math.floor(x*13),Math.floor(z*23))>.36+.64*canopy)return 0;
   const height=min(h*(.31+.69*canopy),cap);
   return height<3.4&&height<h?0:height
 }

 // Markings are flat quads. The running surface is sampled in paved(), not
 // replicated across thousands of movement and collision cells.
 function patch(x,z,w,d,c,mat=plain,y=.022,level=0){
   const a=w/2,b=d/2;
   if(mat===plain&&level===0&&z< -114&&y>=.016)mat=enamel;
   batch(x,z,level).face([x-a,H+y,z-b],[x-a,H+y,z+b],[x+a,H+y,z+b],[x+a,H+y,z-b],c,mat)
 }
 function stripe(a,b,width,c=0xfcc55b,level=1,h=.033){
   const [x,z]=a,[u,v]=b,k=width*.5/hypot(u-x,v-z);
   if(!Number.isFinite(k))return;
   const dx=k*(v-z),dz=-k*(u-x),y=H+h;
   batch(x,z,level).face([x+dx,y,z+dz],[u+dx,y,v+dz],[u-dx,y,v-dz],[x-dx,y,z-dz],c,level===0?enamel:plain)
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
 // Pilot coordinates, in metres from the near end of the digit.
 // Right = +Z facing 09, -Z facing 27. Draw closed counterforms for 0
 // and 9, and use true diagonals on 2 and 7 instead of display segments.
 const thresholds=[];
 function designator(a,s){
   const id=s<0?'09':'27',m=batch(a,-390,0);
   thresholds.push({id,x:X+a,z:-390,forward:-s,right:-s});
   for(let j=0;j<2;j++){
     const digit=id[j],u=j?1.26:-8.46;
     const pt=([r,f])=>[a-s*(48+f),H+.024,-390-s*(u+r)];
     const ink=(...v)=>m.face(...v.map(pt),white,enamel);
     if(digit==='0'||digit==='9'){
       const bottom=digit==='0'?0:8.6;
       const bevel=(e,k)=>[[e+k,bottom+e],[7.2-e-k,bottom+e],[7.2-e,bottom+e+k],[7.2-e,20-e-k],
           [7.2-e-k,20-e],[e+k,20-e],[e,20-e-k],[e,bottom+e+k]];
       const out=bevel(0,1.54),hole=bevel(1.61,.51);
       for(let n=0;n<8;n++){
          const k=(n+1)%8;
          ink(out[n],out[k],hole[k],hole[n])
       }
       if(digit==='9'){
          ink([5.66,8.6],[7.2,10.14],[7.2,1.82],[5.59,2.43]);
          ink([5.59,2.43],[7.2,1.82],[5.38,0],[4.77,1.61]);
          ink([4.77,1.61],[5.38,0],[.65,0],[.65,1.61])
       }
     }else if(digit==='2'){
       ink([0,15.4],[1.61,15.4],[1.61,17.83],[0,18.46]);
       ink([0,18.46],[1.61,17.83],[2.17,18.39],[1.54,20]);
       ink([1.54,20],[2.17,18.39],[5.03,18.39],[5.66,20]);
       ink([5.66,20],[5.03,18.39],[5.59,17.83],[7.2,18.46]);
       ink([7.2,18.46],[5.59,17.83],[5.59,13.33],[7.2,12.88]);
       ink([7.2,12.88],[5.59,13.33],[0,4.28],[1.61,3.83]);
       ink([1.61,3.83],[0,4.28],[0,1.61],[1.61,1.61]);
       ink([0,0],[7.2,0],[7.2,1.61],[0,1.61])
     }else{
       ink([0,18.39],[7.2,18.39],[7.2,20],[0,20]);
       ink([5.48,18.39],[1.04,0],[2.79,0],[7.2,18.39])
     }
   }
 }
 function printed(){
   const start=-680,end=1980,w=end-start,mid=(start+end)*.5;
   patch(mid,-390,w+15,58.81,0x7b8686,tar,-.031);
   patch(mid,-390,w,48,0x55616a,tar,0);
   patch(mid,-263,2614,26,0x7d898c,tar,.001);
   patch(15.5,-111,467,278,0xabb3b4,stone,.002);
   patch(0,50.898,32,50.22,0xc9d2cf,stone,.003);
   roads.push({name:'09 / 27',x:3350,z:-390,w:2660,d:48},{name:'A',x:3350,z:-263,w:2614,d:26});
   for(let j=-20;j<=20;j++){
     const x=mid+60*j;
     patch(x,-390,30,.91,white);
     for(const delta of [-15,0,15,30])led(x+delta,H+.086,-390,white,.83)
   }
   for(let s of signs){
     const a=s<0?start:end;
     patch(mid,-390+s*22.753,w-.172,.54,white);
     patch(a-s*2.8,-390,1.46,45.1,white);
     for(let k=0;k<12;k++){
       const v=(k-5.5)*3.309+(k>5?.83:-.83);
       patch(a-s*21,-390+v,30,1.77,white)
     }
     designator(a,s);
     for(let j of signs){
       patch(a-s*300,-390+11.817*j,45,5.82,white);
       for(let [dist,count] of [[150,3],[450,2],[600,2],[750,1],[900,1]])
         for(let l=0;l<count;l++)patch(a-s*dist,-390+j*(10.42+2.54*l),22.5,1.22,white)
     }
     for(let k=0;k<17;k++){
       const z=-390+(k-8)*2.704;
       led(a-s*1.571,H+.081,z,0x88f0bd,1.32);
       patch(a-s*1.571,z,.292,.393,gun,alloy,.011,1);
       patch(a-s*1.571+s*.072,z,.092,.244,0x76d9a7,enamel,.016,1);
       patch(a-s*1.571-s*.072,z,.092,.244,0xde5839,enamel,.016,1)
     }
     for(let k=0;k<10;k++){
       const x=a+s*(21.621+k*14.95),count=k===4?13:4;
       const m=batch(x,-390);
       m.panel(x,H+.011,-390,.146,.135,2.351*(count-1)+.474,gun,alloy);
       for(let l=0;l<count;l++){
         const z=-390+2.351*(l-(count-1)*.5);
         led(x,H+.263,z,white,1.07);
         m.panel(x,H+.139,z,.273,.126,.345,zinc,alloy);
         m.panel(x+.117*s,H+.207,z,.141,.091,.271,white,light)
       }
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
         if(z===-263)flightLine(c);
         // Follow the actual r=22 turn used by AirTour10.taxi. At the
         // thresholds stop on the edge stripe to keep the digits clear.
         else if(x!==start+40&&x!==end-40){
            flightLine(quarter(x+s*22,-368,22,-s,-1),.216,amber)
         }
       }
       if(s<0)for(let j=0;j<2;j++){
         const z=-346.6+j*.68;
         patch(x,z,25.823,.269,amber,plain,.036);
         for(let q=-6;q<=6;q++)patch(x+q*2.013,z-1.511,1.23,.257,amber,plain,.036)
       }
       for(let i=0;i<5;i++)led(x+s*12.681,H+.089,-355+i*17.031,0x7faaff,.61)
     }
     const head=x===start+40||x===end-40?-367:-368;
     patch(x,(head-285)/2,.218,-285-head,amber,plain,.036);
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


 // Tidal rosette. Twenty half-spans alternate between a crest above each
 // concourse and a recessed valley. The three northern tips face the stands.
 const hallLine=u=>9.08+2.14*cos(u*PI);
 const riseZ=-50,eyeR=18.6,skinDepth=1.136;
 const plan={x:X,z:riseZ,eye:eyeR,stands:piers,outline:[],slots:[],ribs:[]};
 const half=[[0,39],[48,13.8],[111,28],[111,-12],[150,-41],[99,-72],
             [123,-130],[83,-124],[62,-159],[29,-122],[0,-158]];
 const chart=half.concat(half.slice(1,-1).reverse().map(([x,z])=>[-x,z]),[[0,39]])
   .map(([x,z],j)=>({angle:j===20?TAU:(Math.atan2(x,z-riseZ)+TAU)%TAU,r:hypot(x,z-riseZ)}));
 const mixGold=(a,b,u)=>new T.Color(a).lerp(new T.Color(b),u);
 function crownHeight(x,z){
   const u=z-riseZ,r=hypot(x,u),a=(Math.atan2(x,u)+TAU)%TAU;
   // The high central annulus springs from a shallow glazed lantern.
   const swell=16.9*Math.exp(-r*r/3980)+5.71*Math.exp(-((r-30)**2)/508);
   const rim=20.3+16.9*Math.exp(-eyeR*eyeR/3980)+5.71*Math.exp(-((eyeR-30)**2)/508);
   if(r<eyeR)return rim+3.17*(1-(r/eyeR)**2);
   let j=0;while(j<19&&a>chart[j+1].angle)j++;
   const phase=(a-chart[j].angle)/(chart[j+1].angle-chart[j].angle);
   const w=S(eyeR,77,r);
   return 20.3+swell+w*((2.81-.59*cos(2*a))*cos((j+phase)*PI+.691*sin(PI*(r-17)/94))+1.19*cos(2*a))+
     3.31*S(112,156,r)
 }
 function suspension(x,y,z){
   if(x>151)return C+5.736;
   if(y<U-1&&(z< -40.32||abs(x)>16.091))return U-.469;
   return crownHeight(x,z)-skinDepth+.04
 }
 function hanger(x,from,z,r=.057){
   line(batch(x,z),[x,from,z],[x,suspension(x,from,z),z],r,zinc)
 }
 const pearlLED=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
 const enamel=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
 const ribbon=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
 pearlLED.name='透光瓷 · 内檐';enamel.name='跑道 · 反光标线';ribbon.name='航站楼 · 连续光带';
 const hotGold=0xffbd63,warm=0xffe1a0,iceBlue=0x7cdaff;
 const copperRoof=phong('香槟金 · 通风六角覆板',0xffffff,48,0x594936,{vertexColors:true,fog:false});
 const azure=phong('采光带 · 蓝绿夹胶',0xffffff,87,0xa6b8c7,{vertexColors:true,transparent:true,opacity:.53,depthWrite:false,fog:false});
 azure.forceSinglePass=true;
 // A second skin carries the amber capillaries. Derivatives fold subpixel
 // perforations into the mean surface value before the pattern shimmers.
 function finishCap(mat,clear){
   mat.customProgramCacheKey=()=>clear?'air-lens-v3':'air-veil-v3';
   mat.onBeforeCompile=sh=>{
     sh.uniforms.airHour=night;
     sh.vertexShader='varying vec3 airP;varying vec2 airParam;\n'+sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n airP=position;airParam=uv;');
     sh.fragmentShader='uniform float airHour;varying vec3 airP;varying vec2 airParam;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',clear?`
       vec3 paneEye=normalize(vViewPosition);
       vec3 airRay=inverseTransformDirection(reflect(-paneEye,normal),viewMatrix);
       float paneFres=pow(1.-abs(dot(paneEye,normal)),2.4);
       vec3 reflectedSky=mix(vec3(.015,.115,.16),vec3(.39,.73,.86),smoothstep(-.21,.69,airRay.y));
       vec3 innerColor=mix(vec3(.036,.34,.49),vec3(.69,.91,1.),.28+.27*cos(airP.x*.47-airP.z*.33));
       float airDist=smoothstep(42.,234.,length(vViewPosition));
       outgoingLight=mix(reflectedSky*.79+reflectedLight.directSpecular*.44,innerColor*.72,airHour);
       diffuseColor.a=.29+.28*paneFres+.38*airDist;
       #include <opaque_fragment>`:`
       vec2 pCap=airP.xz*.842;
       vec2 hexPitch=vec2(1.7320508,1.);
       vec2 ca=mod(pCap,hexPitch)-hexPitch*.5;
       vec2 cb=mod(pCap+hexPitch*.5,hexPitch)-hexPitch*.5;
       vec2 ac=abs(dot(ca,ca)<dot(cb,cb)?ca:cb);
       float hc=max(dot(ac,vec2(.8660254,.5)),ac.y);
       float pixCap=max(fwidth(pCap.x),fwidth(pCap.y));
       float gridCap=1.-smoothstep(.14,.71,pixCap);
       float airLip=smoothstep(.401,.492,hc)*gridCap;
       float hole=(1.-smoothstep(.262,.365,hc))*gridCap;
       float grainCap=.5+.5*sin(airParam.x*6.2831853*6.);
       float sheenCap=.5+.5*cos(airParam.x*3.14159265);
       vec3 tintCap=diffuseColor.rgb;
       float edgeCap=.5+.5*cos(airParam.y*5.6-1.71);
       float cavity=mix(.43,.205,smoothstep(-.62,.75,inverseTransformDirection(normal,viewMatrix).y));
       vec3 honey=vec3(1.,.535,.183);
       float glowCap=(.28+.56*sheenCap+.08*grainCap+.44*hole)*(.63+.37*edgeCap);
       outgoingLight=outgoingLight*(.83-.38*airLip-.14*hole)+tintCap*.061+
          honey*airHour*glowCap*cavity+tintCap*.17*airHour;
       outgoingLight+=vec3(.084,.045,.011)*hole*(1.-airHour);
       outgoingLight=mix(outgoingLight,vec3(.28,.39,.45)*(1.-.9*airHour),.53*smoothstep(800.,4030.,length(vViewPosition)));
       #include <opaque_fragment>`)
   }
 }
 finishCap(copperRoof,false);finishCap(azure,true);
 // A terminal seen across the strait should dim with its apron.
 // Keep the optical finishes intact at the terminal and in the full map.
 for(const m of [pearlLED,enamel,ribbon,copperRoof,azure,glass]){
    const coat=m.onBeforeCompile,base=m.customProgramCacheKey();
    m.fog=true;
    m.customProgramCacheKey=()=>base+'/distant-apron';
    m.onBeforeCompile=function(shader,...args){
       coat.call(this,shader,...args);
       shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',`
       #ifdef USE_FOG
         float veil10=smoothstep(580.,3820.,vFogDepth)*(1.-smoothstep(1120.,2580.,cameraPosition.y));
         gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,veil10);
       #endif`)
    }
 }
 // Long-distance geometry is independent of the 78 m cells used for fittings.
 for(const m of [pearlLED,ribbon,enamel]){
   m.polygonOffset=true;m.polygonOffsetFactor=-.234;m.polygonOffsetUnits=-1
 }
 const aero=group('云贝 · 曲翼空港',root),trim=model(group('浮檐 · 导光槽',aero),false);
 const frameKit=model(visibility(group('扇形肋骨与灯井',aero),X,23,riseZ,583),true);
 const lattice=model(visibility(group('玻璃格栅与悬索',aero),X,23,riseZ,296),false);
 function band(m,a,b,w,c,mat=ribbon){
   const dx=b[0]-a[0],dz=b[2]-a[2],f=.5*w/hypot(dx,dz);
   if(!Number.isFinite(f))return;
   const offset=(p,s)=>{
     const x=p[0]+s*dz*f,z=p[2]-s*dx*f;
     // The high clerestory returns have finite width. Follow the local
     // tangent across it rather than pushing a flat strip into the eaves.
     const dy=p[1]>14?crownHeight(x,z)-crownHeight(p[0],p[2]):0;
     return [x,p[1]+dy,z]
   };
   m.face(offset(a,1),offset(a,-1),offset(b,-1),offset(b,1),c,mat)
 }
 function vertical(m,a,b,h,c,mat){
   m.face(a,b,[b[0],b[1]-h,b[2]],[a[0],a[1]-h,a[2]],c,mat)
 }
 const liftPoint=(p,h)=>[p[0],p[1]+h,p[2]];
 const skinFor=(depth)=>typeof Skins10==='undefined'?null:Skins10.create(X,0,0,depth);
 function roof(){
   const surface=skinFor(skinDepth),W=12,K=20*W,N=26,eyeRows=5;
   const rings=[],sheet=[],pane=[],vertices=[],cols=[],uv=[];
   const put=(p,c,u,v)=>{vertices.push(...p);cols.push(c.r,c.g,c.b);uv.push(u,v);return p};
   // First row is a single pole; every other row consists of matching
   // angular knots, so there is no double skin across a glazed aperture.
   put([0,crownHeight(0,riseZ),riseZ],color(iceBlue),0,0);
   for(let i=1;i<=N+eyeRows;i++){
     const row=[],t=max(0,(i-eyeRows)/N);
     // Each curved slot opens into a droplet and folds back into a solid lip.
     const width=.067+.358*pow(max(0,sin(PI*clamp((t-.079)/.771,0,1))),.694);
     for(let j=0;j<K;j++){
       const k=Math.floor(j/W),u=j%W,f=k%2?W-u:u;
       const a=f<3?width*f/3:width+(1-width)*(f-3)/(W-3);
       const blend=k%2?1-a:a;
       const theta=L(chart[k].angle,chart[k+1].angle,blend)+.061*sin(PI*t*1.46)*(1-t);
       const reach=L(chart[k].r,chart[k+1].r,.5-.5*cos(PI*blend));
       const r=i<=eyeRows?eyeR*i/eyeRows:L(eyeR,reach,t);
       const x=r*sin(theta),z=riseZ+r*cos(theta),h=crownHeight(x,z);
       const metalTint=mixGold(0xf5deb2,0xb4844c,.49-.36*cos(PI*a*2)+.081*cos(t*16));
       const c=i<eyeRows?color(0x7db5c3):metalTint;
       row.push(put([x,h,z],c,k+blend,t))
     }
     rings.push(row)
   }
   const at=(i,j)=>rings[i][(j+K)%K];
   for(let i=0;i<rings.length;i++)for(let j=0;j<K;j++){
     const q=1+i*K+j,next=1+i*K+(j+1)%K,span=i-eyeRows,k=j%(2*W);
     const cut=i<eyeRows||span>=2&&span<22&&(k<3||k>=2*W-3);
     const idx=cut?pane:sheet,a=at(i,j),b=at(i,j+1);
     if(i===0){
       idx.push(0,q,next);
       if(surface)surface([0,vertices[1],riseZ],a,b)
     }else{
       const p=at(i-1,j),d=at(i-1,j+1);
       idx.push(q-K,q,next,q-K,next,next-K);
       if(surface)surface(p,a,b,d);
       if(k===3||k===2*W-3){
         // Fold the weather seam down to the underside, with a backlit return.
         const inSlot=span>=2&&span<22;
         if(inSlot)vertical(trim,a,p,skinDepth,0x966433,alloy);
         if(span>=1&&span<24){
           band(trim,liftPoint(a,.079),liftPoint(p,.079),inSlot?.721:.297,warm);
           band(trim,liftPoint(a,-1.186),liftPoint(p,-1.186),.437,warm,pearlLED)
         }
       }
       if(span>=0&&(k===7||k===2*W-7)){
         band(trim,liftPoint(a,.098),liftPoint(p,.098),.524,0xab7741,alloy);
         band(trim,liftPoint(a,.136),liftPoint(p,.136),.185,hotGold);
         vertical(frameKit,liftPoint(a,-1.115),liftPoint(p,-1.115),.652,sand,shell)
       }
       if(cut&&i>1&&j%2===0)band(frameKit,liftPoint(a,.031),liftPoint(p,.031),.113,0xadced0,alloy);
       if(span>=0&&k%3===0){
         vertical(lattice,liftPoint(a,-1.122),liftPoint(p,-1.122),.221,white,alloy);
         if(!cut)band(lattice,liftPoint(a,.026),liftPoint(p,.026),.057,0x996c43,alloy)
       }
     }
     if(i===eyeRows-1||i===eyeRows||i===eyeRows+1||span===N-1){
       const width=i===eyeRows-1?1.34:i===eyeRows+1?.366:.716;
       band(trim,liftPoint(a,.087),liftPoint(b,.087),width,i===eyeRows?hotGold:warm);
       band(trim,liftPoint(a,-1.191),liftPoint(b,-1.191),width*.71,warm,pearlLED);
       if(j%8===0)led(...liftPoint(a,.166),amber,.714)
     }
     if(i===eyeRows-1||i===rings.length-1||((span===1||span===21)&&(k<3||k>=2*W-3))){
        vertical(trim,a,b,skinDepth,0xc59358,alloy);
        if(i===rings.length-1){
         vertical(trim,liftPoint(a,-.284),liftPoint(b,-.284),.548,warm,ribbon);
         if(j%3===0)led(...liftPoint(a,.074),amber,1.24)
        }
     }
     if(cut&&i%2===0)band(frameKit,liftPoint(a,.024),liftPoint(b,.024),.097,cloud,alloy);
     if(i===eyeRows+3||i===eyeRows+12||i===eyeRows+20)vertical(frameKit,liftPoint(a,-1.129),liftPoint(b,-1.129),.39,white,alloy)
   }
   // Project the very same eaves and glazed slots as the roof. Keep
   // just the plan points, never the height mesh or its construction arrays.
   const xy=p=>[p[0],p[2]];
   plan.outline=rings.at(-1).map(xy);
   for(let j=0;j<K;j+=2*W){
      const left=[],right=[],rib=[];
      for(let i=eyeRows;i<rings.length;i++){
         const span=i-eyeRows;
         if(span>=1&&span<=21){
            left.push(xy(at(i,j-3)));right.push(xy(at(i,j+3)))
         }
         rib.push(xy(at(i,j+W)))
      }
      plan.slots.push(left.concat(right.reverse()));plan.ribs.push(rib)
   }
   // Share a continuous normal field across the metal/glass seams.
   const attrs=new T.BufferGeometry();
   attrs.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
   attrs.setAttribute('color',new T.Float32BufferAttribute(cols,3));
   attrs.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   attrs.setIndex(sheet.concat(pane));attrs.computeVertexNormals();
   function layer(ix,mat,offset,tag,flip=false){
    let g=new T.BufferGeometry();
    for(const key of ['position','color','normal','uv'])g.setAttribute(key,attrs.attributes[key]);
    if(flip){
     let a=g.attributes.normal.clone();
     for(let j=0;j<a.array.length;j++)a.array[j]*=-1;
     g.setAttribute('normal',a);
     g.setAttribute('color',new T.Float32BufferAttribute(cols.map((k,i)=>.41+.417*k),3))
    }
    g.setIndex(flip?ix.slice().reverse():ix);g.computeBoundingSphere();
    let m=R8.draw(aero,g,mat,tag,mat!==azure&&!flip);
    m.position.y=offset;return m
   }
   layer(sheet,copperRoof,0,'金翼 · 上壳');
   layer(sheet,copperRoof,-skinDepth,'金翼 · 内壳',true);
   layer(pane,azure,0,'金翼 · 天窗');
   attrs.dispose();
   // A full-depth brass honeycomb beneath the central oculus. Its cells are
   // open, so sunlight reaches the hall and it casts a real lattice shadow.
   const r=2.513,sq3=sqrt(3);
   for(let j=-5;j<=5;j++)for(let k=-5;k<=5;k++){
    const x=j*1.5*r,z=riseZ+(k+.5*abs(j%2))*sq3*r;
    if(hypot(x,z-riseZ)>eyeR-.41)continue;
    const point=i=>{
     let u=x+r*cos(i*PI/3),v=z+r*sin(i*PI/3);
     return [u,crownHeight(u,v)-.557,v]
    };
    for(let i=0;i<6;i++){
      let a=point(i),b=point(i+1);
      if(hypot(a[0],a[2]-riseZ)>eyeR+1.241||hypot(b[0],b[2]-riseZ)>eyeR+1.241)continue;
      // Each shared edge has one web. The perimeter completes the lattice.
      if(i>=3&&hypot(a[0]+b[0]-x,a[2]+b[2]-z-riseZ)<=eyeR-.41)continue;
      vertical(frameKit,a,b,.541,0xaf8456,alloy);
      band(frameKit,a,b,.127,gold,alloy);
      band(frameKit,liftPoint(a,-.536),liftPoint(b,-.536),.109,warm,pearlLED)
    }
   }
 }
 function glassSpan(a,b,lo,hi,hero=false){
    const u=(a[0]+b[0])*.5,v=(a[1]+b[1])*.5,z=batch(u,v),m=batch(u,v,0);
    const pt=(p,h)=>[p[0],h,p[1]];
    const atTop=p=>abs(u)<110&&hi>14?crownHeight(...p)-skinDepth+.084:hi;
    const ha=atTop(a),hb=atTop(b);
    m.face(pt(a,lo),pt(a,ha),pt(b,hb),pt(b,lo),hero?0x7eb5d2:0x90acba,glass);
    railBody(a,b,.153,lo,min(ha,hb),'glass');
    line(z,pt(a,lo),pt(a,ha),.103,hero?sea:zinc,alloy,6);
    vertical(trim,pt(a,ha),pt(b,hb),.397,0x8e754e,alloy);
    vertical(trim,pt(a,ha-.397),pt(b,hb-.397),.117,warm,pearlLED);
    for(let h=lo+3.057;h<min(ha,hb)-.21;h+=3.232)line(z,pt(a,h),pt(b,h),.046,zinc,alloy,6);
    for(let h of [lo+.109,lo+1.096])line(z,pt(a,h),pt(b,h),.039,white,alloy,5);
    if(hi>14&&lo<=H+.01){
      const floor=U-.39;
      vertical(trim,pt(a,floor),pt(b,floor),.166,iceBlue,pearlLED);
      if(cos(u*.286+v*.433)>.44)led(u,floor,v,white,.367)
    }
 }
 // A continuous tapered trunk splits into four curved paths to the shell.
 // Each branch has its own elliptical section and a recessed bronze return.
 function branchColumn(x,z){
   const h=crownHeight(x,z)-skinDepth;
   const base=U+.126,fork=base+(h-base)*.246;
   const cols=batch(x,z,0);
   cols.disc(x,(base+fork)/2,z,.309,fork-base,pearl,shell,9);
   cols.disc(x,(base+H)*.5,z,.361,base-H,pearl,shell,12);
   anchor(x,z,.784,.784,H,'column',h-H);
   const section=(a,b,r,t)=>{
     for(let j=0;j<12;j++){
       const q=(k,y,w)=>[x+w*sin(k*PI/6),y,z+w*cos(k*PI/6)];
       frameKit.face(q(j,a,r),q(j+1,a,r),q(j+1,b,t),q(j,b,t),j%3?white:sand,shell)
     }
   };
   section(H,H+.469,.516,.451);section(H+.47,H+2.431,.449,.397);
   section(base,fork,.381,.695);
   for(let y of [H+.472,H+2.429,base+.311,fork-.133]){
     frameKit.disc(x,y,z,y>base+.46?.693:.453,.109,gold,brushed,12);
     frameKit.disc(x,y+.081,z,y>base+.46?.712:.451,.041,warm,pearlLED,12)
   }
   for(let j of signs)for(let k of signs){
     const reachX=abs(x)>71?6.527:8.733;
     const endX=x+j*reachX,endZ=z+k*(z< -90?5.233:6.152);
     const y1=crownHeight(endX,endZ)-skinDepth;
     const path=t=>{
       const u=t*t*(1.492-.492*t);
       const xx=L(x,endX,u),zz=L(z,endZ,u);
       const ceiling=typeof Skins10==='undefined'?crownHeight(xx,zz):Skins10.support(X+xx,zz,Infinity,0,-100);
       return [xx,min(ceiling-skinDepth+.042,L(fork-.263,y1,1-(1-t)**2)),zz]
     };
     for(let i=0;i<7;i++){
       const a=path(i/7),b=path((i+1)/7);
       line(frameKit,a,b,.356-.024*i,i%3?0xf8f1dc:pearl,shell,6);
       // Keep the collider below the nearby slope. Long axis-aligned
       // envelopes would protrude through a descending wing on the far side.
       const bottom=min(a[1],b[1])-.243;
       const clearance=min(crownHeight(a[0],a[2]),crownHeight(b[0],b[2]))-.856;
       const top=min(max(a[1],b[1])+.179,clearance);
       if(top>bottom)railBody([a[0],a[2]],[b[0],b[2]],.434,bottom,top,'beam');
       const carry=p=>[p[0]-.185*j,p[1]-.242,p[2]-.151*k];
       line(lattice,carry(a),carry(b),.071,warm,pearlLED,6);
       if(i%3===0)led(...carry(a),amber,.28)
     }
   }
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
   const Ht=(x,z)=>crownHeight(x,z)-skinDepth+.079;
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
   for(let s of signs)for(let d of main?[13.2,47.4,81.7]:[24,51,78]){
     for(let z of main?[-54.18,-2.337]:[-110.4,-79.174])branchColumn(d*s,z)
   }
 }
 function atrium(){
    roof();facade(0);facade(1);
    for(const sign of signs){
      branchColumn(sign*115.3,-39.2);
      branchColumn(sign*102.12,-109.6);
      branchColumn(sign*100.74,13.1)
    }
    floor(0,-24.134,203.31,70.186,H+.009,0xdfe4de);
    floor(0,-95.339,172.688,42.767,H+.009,0xd1d9d7);
    floor(0,-66.513,46.227,15.921,H+.01,0xe3e2d8);
    for(let side of signs){
      const x=23*side;
      for(let i=0;i<5;i++){
         const z=-74.35+i*3.128;
         glassSpan([x,z],[x,z+3.137],H,crownHeight(x,z)-skinDepth)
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
    // The central gallery shares the high roof. No false ceiling across the lantern.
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
 // Counter and wall shelves share one local frame, looking south (+Z).
 const shopTop=1.119+.113/2, shelfBase=1.24, shelfStep=.616, shelfThick=.079;
 const stock={
   arrival:['shell','postcard','jam','lamp','soap','tea','towel','lens','sun','goggles','socks'],
   gifts:['postcard','shell','flowers','jam','breeze','orchid','grove','lamp','tea','soap','lens'],
   bakery:['loaf','bun','bread','cake','milk','berry','coffee','juice'],
   post:['postcard','shell','flowers','lamp','tea'],
   cafe:['coffee','tea','juice','cake','bun','loaf','meal','milk','water'],
   dining:['bread','milk','berry','cake','meal','coffee','juice','water','fish']
 };
 const shelfStock={
   arrival:['jam','tea','soap','towel','lamp','shell'],
   gifts:['tea','jam','shell','lamp','postcard','soap'],
   bakery:['bread','bun','loaf','milk'],post:['postcard','lamp','tea','shell'],
   cafe:['tea','coffee','milk','juice'],dining:['water','juice','milk','bread']
 };
 function rackZ(z,narrow){return z-(narrow?3.557:5.083)}
 function saleAt(x,y,z,w,label,id,collection,service){
    const items=stock[collection],narrow=w<8;
    // Keep the right-hand payment terminal clear of price cards.
    const span=w-1.68,slot=span/items.length;
    const front=items.map((key,j)=>({
      key,x:(j+.5)*slot-w*.5+.212,y:shopTop,z:.042,
      scale:['breeze','orchid','grove'].includes(key) ? .697 : min(1.072,slot/.733),tagZ:.356
    }));
    const goods=front.slice();
    // Shallow stock shelves repeat the labelled items on the main counter.
    const back=rackZ(0,narrow),keys=shelfStock[collection];
    const groups=narrow?[-2.811,2.811]:[-4.741,0,4.741];
    for(let j=0;j<3;j++)for(let i=0;i<groups.length;i++){
      const key=keys[(j*groups.length+i)%keys.length];
      for(const delta of [-.292,.292]){
        goods.push({key,x:groups[i]+delta,y:shelfBase+j*shelfStep+shelfThick/2,z:back+.486,scale:.728,label:false})
      }
    }
    const name=label.replaceAll(' ','')+(collection==='dining'?(x<0?' · 西翼':' · 东翼'):'');
    partial9.shopfront?.register({id,name,x:X+x,y,z,a:0,goods});
    const at=touch(x,y,z+1.787,w*.5+.55,label+' · 选购',()=>{
      const index=clamp(Math.floor((P.x-X-x+w*.5-.212)/slot),0,front.length-1);
      return partial9.shopfront?.browse(id,front[index].key)
    });
    // Do not claim E from the aisle behind the stall or from nearby seats.
    at.when=()=>abs(P.y-y)<.63&&P.z>z+.611&&P.z<z+3.28&&abs(P.x-X-x)<w*.5+.22;
    if(service){
      const [title,key]=service,u=x+w*.5-.586;
      const extra=touch(u,y,z+1.568,1.179,title,
        ()=>key==='post'?Life9.service('post'):Life9.open('service',key));
      extra.when=()=>abs(P.y-y)<.63&&P.z>z+.62&&P.x-X>u-.529
    }
 }
 // The counter panels and the hall departure board read one public
 // itinerary. No substitute tickets, stock, personal data or timers.
 const flight={code:'TB 108',route:'海岛全景航线',gate:'01'};
 const counterScreens=new Map(),terminalBodies=[];
 function screenPrint(label,sub,sale){
   const key=sale?sale[1]:label.trim().replaceAll(' ','');
   if(counterScreens.has(key))return counterScreens.get(key);
   const face=R8.signTexture(512,296,p=>{
     const write=(text,x,y,size,maxW,dye,bold=600)=>{
       p.fillStyle=dye;p.font=bold+' '+size+'px "PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif';
       p.fillText(text,x,y,maxW)
     };
     const rect=(x,y,w,h,c)=>{p.fillStyle=c;p.fillRect(x,y,w,h)};
     const paper='#fff8e8',yellow='#ffd07b',ice='#a7e4f1',sea='#102f48';
     const head=name=>{
       const bg=sale?'#15494a':sea;
       rect(0,0,512,296,bg);rect(0,0,512,7,sale?'#e5b377':'#77d3ee');
       // A two-lobe departure mark keeps the header legible at the desk.
       p.fillStyle=yellow;p.beginPath();p.arc(32,37,11,0,TAU);p.fill();
       p.fillStyle=ice;p.beginPath();p.arc(50,37,11,0,TAU);p.fill();
       write(name,78,50,31,250,paper);
       const priceLabel=sale&&['arrival','post','gifts'].includes(sale[1])?'选购  /  岛币':'MENU  /  岛币';
       p.textAlign='right';write(sale?priceLabel:'双莓国际机场',491,47,20,162,ice);
       p.textAlign='left';rect(18,65,476,2,sale?'#518079':'#4a7487')
     };
     const row=(i,title,value)=>{
       const y=83+i*68;
       rect(18,y,476,61,sale?i===0?'#27625b':'#1c5552':i===0?'#285b75':'#1a455f');
       write(title,33,y+44,35,348,paper);
       p.textAlign='right';write(String(value),474,y+45,39,104,yellow,700);p.textAlign='left'
     };
     if(sale){
       const {items,services}=Citizen.catalog;
       const [,kind,service]=sale;
       const choices={arrival:['shell','jam','soap'],gifts:['lamp','tea','orchid'],
          dining:['meal','juice'],post:['postcard','shell'],cafe:['tea','juice'],bakery:['bun','loaf']};
       head(label.replaceAll(' ',''));
       const order=[];
       if(service){
          const [title,k]=service,s=services?.[k];
          if(s)order.push([title.split('·').at(-1).trim(),s.price])
       }
       for(const k of choices[kind]){
          const item=items[k];
          if(item&&stock[kind].includes(k))order.push([item.name,item.price])
       }
       for(let j=0;j<order.length;j++)row(j,...order[j]);
     }else if(sub==='BAG   DROP'){
       head('行李服务');
       write('随身行李寄取',23,130,49,462,paper);
       const fee=Citizen.catalog.services?.luggage?.price;
       if(Number.isFinite(fee))write('寄存每次 '+fee+' 岛币',24,190,36,460,yellow);
       rect(18,216,476,61,'#23556c');
       write('可在岛上其他寄存柜取回',31,258,32,453,ice)
     }else if(sub==='VISITOR   DESK'){
       head('到达咨询');row(0,'行李提取','1F');row(1,'候机厅 · 1 号门','1F');row(2,'餐饮与观景廊','2F')
     }else{
       head(key);write(flight.code,20,151,74,286,paper,700);
       write(flight.route,23,207,40,296,ice);
       rect(339,81,154,133,yellow);write('登机口',362,118,29,119,sea);
       write(flight.gate,369,195,72,111,sea,700);
       rect(19,231,474,48,'#255467');
       write('随到随飞　·　一层候机厅',33,266,30,447,paper)
     }
   },'空港柜屏 · '+key);
   counterScreens.set(key,face);return face
 }
 function counterUnit(retail){
   const key=+retail;
   if(terminalBodies[key])return terminalBodies[key];
   const node=new T.Group(),b=model(node,false),tilt=-.148;
   node.name=retail?'空港 · 收款屏与按键':'空港 · 值机工作站';
   const center=.5015,cz=-.124;
   const at=(x,y,z)=>[x,center+y*cos(tilt)-z*sin(tilt),cz+y*sin(tilt)+z*cos(tilt)];
   const shell=(rows,col)=>mould(b,0,center,cz,rows,col,alloy,[tilt,0,0],4);
   // Folded pedestal, pads resting at local y=0, pivot and cable return.
   const base=(rows,col)=>mould(b,0,0,-.124,rows,col,alloy,[-PI/2,0,0],3);
   base([[0,.277,.178,.028],[.004,.277,.178,.028]],0x132932);
   base([[.004,.293,.194,.032],[.012,.298,.199,.032],[.022,.283,.187,.031]],gun);
   base([[.021,.183,.134,.023],[.041,.133,.102,.018],[.283,.098,.074,.018],[.347,.099,.071,.014]],0x385564);
   b.panel(0,.151,-.082,.054,.212,.013,ink,alloy);
   b.panel(0,.19,-.075,.035,.004,.004,zinc,alloy);
   b.pole([-.074,.333,-.161],[.074,.333,-.161],.037,ink,alloy,10);
   b.pole([-.078,.333,-.161],[.078,.333,-.161],.024,zinc,alloy,9);
   b.pipe([[.007,.386,-.196],[.007,.303,-.234],[.007,.225,-.188],[.007,.082,-.19],[.007,.018,-.2]],.006,ink,alloy,5,11);
   shell([[-.062,.456,.272,.04],[-.04,.639,.391,.025],[-.028,.683,.427,.021],[.022,.683,.427,.021]],gun);
   shell([[.022,.684,.429,.021],[.027,.681,.426,.021]],zinc);
   shell([[.027,.681,.426,.021],[.034,.674,.42,.018]],0x112832);
   b.panel(...at(0,0,.034),.653,.386,.003,0x192c32,alloy,0,[tilt,0,0]);
   b.panel(...at(.268,-.2,.035),.027,.004,.002,0xb5efce,alloy);
   for(let j=-6;j<=6;j++)b.panel(...at(.015*j,.085,-.062),.006,.046,.004,ink,alloy,0,[tilt,0,0]);
   // Customer PIN pad at tills, compact key bank at airline counters.
   // Each sits on its own sealed foot. Key widths include a real spacebar.
   const W=retail?.211:.492,D=retail?.247:.179,v=retail?.206:.214,x0=retail?.047:0;
   mould(b,x0,0,v,[[0,W-.016,D-.012,.018],[.004,W,D,.018],[.023,W,D,.018],[.029,W-.009,D-.009,.014]],ink,alloy,[-PI/2,0,0],3);
   if(retail){
     b.panel(x0,.03,v-.077,.16,.006,.044,0x253e43,alloy);
     b.panel(x0,.034,v-.077,.122,.003,.008,0x78cda8,alloy);
     b.panel(x0,.015,v+D*.5,.133,.009,.002,0x0c161d,alloy);
     for(let i=0;i<4;i++)for(let j=-1;j<=1;j++){
       const c=i===3?(j<0?red:j>0?0x72b88d:pearl):0x80969c;
       b.panel(x0+j*.056,.034,v-.025+i*.036,.046,.011,.028,c,alloy)
     }
   }else{
     for(let i=0;i<4;i++)for(let j=0;j<13;j++){
       if(i===3&&j>3&&j<9)continue;
       const bar=i===3&&j===3;
       b.panel(bar?-.018:(j-6)*.035,.034,v+(i-1.5)*.036,bar?.206:.031,.011,.03,j===12&&i===2?lagoon:i===3?gun:0x566f7a,alloy)
     }
   }
   // A single low-res occlusion decal under the two actual support
   // footprints. Shared with every copy of this keyboard or payment pad.
   const size=64,rgba=new Uint8Array(size*size*4);
   for(let j=0;j<size;j++)for(let i=0;i<size;i++){
     const x=.628*((i+.5)/size-.5),z=.068-.681*((j+.5)/size-.5);
     const patch=(u,v,w,d)=>Math.exp(-((max(0,abs(x-u)-w)**2+max(0,abs(z-v)-d)**2)/.00048));
     rgba[4*(j*size+i)+3]=Math.round(96*max(patch(0,-.124,.135,.085),patch(x0,v,W*.481,D*.45)))
   }
   const map=new T.DataTexture(rgba,size,size);map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;
   const shade=new T.Mesh(new T.PlaneGeometry(.628,.681).rotateX(-PI*.5),
      new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
   shade.name='值机台 · 接触影';shade.position.set(0,.00064,.068);
   terminalBodies[key]=b.end();node.add(shade);return terminalBodies[key]
 }
 function terminalAt(n,u,y,z,label,sub,sale){
   const g=group('柜台终端 · '+label,n.parent,u,y+shopTop,z);
   visibility(g,X+u,y+shopTop,z,28);
   g.add(counterUnit(!!sale).clone());
   const tilt=-.148,depth=.037;
   const card=R8.printOn(g,screenPrint(label,sub,sale),0,.5015-depth*sin(tilt),-.124+depth*cos(tilt),.642,.372,0,true,tilt);
   card.name='柜屏 · '+label;card.material.toneMapped=false;
   card.userData.signRange10=28**2;card.onBeforeRender=R8.signCache.read
 }
 function station(x,y,z,w,label,sub,fn,deep=navy,sale=null){
    const n=batch(x,z,2);
    solid(x,z,w,1.254,y,y+1.071,deep,alloy,'counter',1,0,.047);
    box(x,y+1.119,z,w+.154,.113,1.393,white,stone,1,.041);
    box(x,y+.093,z+.64,w-.213,.107,.031,gold,brushed);
    for(let s of signs)for(let j=0;j<7;j++)box(x+s*(w*.5-.27-j*.136),y+.581,z+.635,.069,.873,.051,wood,oak,2);
    plate(x,y+.649,z+.639,label,sub,min(3.093,w*.5));
    for(let s of signs){
       const u=x+s*w*.291;
       if(sub==='BAG   DROP'||sub==='CHECK   IN   /   TB 108'){
          // Keep the sign faces unobstructed. The under-canopy tray takes
          // the place of the original hanging strip at the same station.
          const q=z+(sub==='BAG   DROP'?.414:-.414);
          box(u,y+3.413,q,1.246,.082,.188,ink,alloy);
          box(u,y+3.365,q,1.176,.043,.161,white,light);
          for(let j of signs)box(u+j*.429,y+3.487,q,.049,.177,.066,zinc,alloy)
       }else{box(u,y+2.817,z,.861,.076,.283,white,light);hanger(u,y+2.818,z,.019)}
       if(sale&&s<0)continue;
       const registerX=sale?x+w*.5-.586:u;
       terminalAt(n,registerX,y,z,label,sub,sale)
    }
    if(sale)saleAt(x,y,z,w,label,...sale);
    else touch(x,y,z+1.787,2.541,label,fn)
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
      p.fillText(flight.code,51,219);p.fillText(flight.route,284,219);
      p.fillStyle='#ffcf69';p.font='700 52px Arial';p.fillText(flight.gate,702,222);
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
 // Yellow datum is phase π/2. Keep game time and phase in their original
 // units. The same inverse arc table drives shell centres and slat UVs.
 const claimTrack=(()=>{
   const A=6.113,B=2.399,omega=.417,zero=PI*.5,N=2048,step=TAU/N;
   const arc=new Float64Array(N+1);
   for(let k=0;k<N;k++){
     const q=zero+(k+.5)*step;
     arc[k+1]=arc[k]+hypot(A*sin(q),B*cos(q))*step
   }
   const length=arc[N];
   function angle(phase){
     const f=(phase-zero)/TAU,s=(f-Math.floor(f))*length;
     let a=0,b=N;
     while(b>a+1){const m=(a+b)>>1;if(arc[m]<=s)a=m;else b=m}
     return zero+(a+(s-arc[a])/(arc[b]-arc[a]))*step
   }
   // Preserve the original two strict crossing instants, including the
   // front-side check. Widening this to the old x extent adds ~339 ms.
   const half=min(Math.asin(1.182/A),Math.acos(.914));
   const gate=abs(A*cos(angle(zero+half)));
   return {A,B,omega,zero,angle,gate}
 })();

 // Edge rings for the moulded halves, inset panels, soles and monitor
 // housings. Each row gives depth, full width, full height, corner radius.
 // Coordinates stay local to the part, in metres. End faces are planar.
 function mould(m,x,y,z,rows,tint,mat,rot=null,segments=4){
   const p=[],ix=[],N=(segments+1)*4;
   for(let [depth,w,h,r] of rows){
     for(let k=0;k<4;k++){
       const u=(k===0||k===3?1:-1)*(w/2-r),v=(k<2?1:-1)*(h/2-r);
       for(let j=0;j<=segments;j++){
         const a=(k+j/segments)*PI*.5;
         p.push(u+r*cos(a),v+r*sin(a),depth)
       }
     }
   }
   const last=(rows.length-1)*N;
   for(let i=0;i<last;i+=N)for(let k=0;k<N;k++){
     const a=i+k,b=i+(k+1)%N;
     ix.push(a,b,b+N,b+N,a+N,a)
   }
   for(let i=1;i<N-1;i++)ix.push(0,i+1,i,last,last+i,last+i+1);
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setIndex(ix);g.computeVertexNormals();
   m.primitive(g,x,y,z,1,1,1,tint,mat,rot);g.dispose()
 }
 // Claim deck. Radial joins are flush rubber inlays, carried by the belt,
 // never raised, stationary battens under the wheels.
 const slatMap=R8.canvasTexture(192,192,(p,w,h)=>{
   const roll=p.createLinearGradient(0,0,0,h);
   for(let [f,c] of [[0,'#111f29'],[.036,'#304550'],[.23,'#384f5e'],[.59,'#354857'],[.972,'#263c4c'],[1,'#172731']])roll.addColorStop(f,c);
   p.fillStyle=roll;p.fillRect(0,0,w,h);
   for(let i=0;i<48;i++){
     p.fillStyle=i%2?'rgba(232,244,249,.035)':'rgba(0,15,28,.041)';p.fillRect(0,4*i,w,1)
   }
   for(let j=0;j<2;j++){
     const x=j*w*.5;
     if(j){p.fillStyle='rgba(14,25,33,.116)';p.fillRect(x,0,w*.5,h)}
     p.fillStyle='#14222b';p.fillRect(x,0,4,h);
     p.fillStyle='#61757e';p.fillRect(x+4,0,1.5,h);
     for(let y of [9,h-9]){
       p.fillStyle='#172631';p.fillRect(x+8,y-2,4,4);p.fillStyle='#809298';p.fillRect(x+9,y-1,2,2)
     }
   }
 },'到达厅 · 平齐胶板与铰缝');
 slatMap.wrapS=T.RepeatWrapping;
 const treadY=H+.673;
 function reclaimDeck(x,z,index,m,n){
   const {A,B,zero,angle}=claimTrack,panels=192,pos=[],norm=[],uv=[],ix=[];
   const map=index?slatMap.clone():slatMap;
   const band=phong('转盘 · 嵌缝输送带',0xffffff,19,0x24292a,{map});
   const at=(a,r,h)=>[x+(A+r)*cos(a),H+h,z+(B+r)*sin(a)];
   for(let j=0;j<=panels;j++){
      const a=angle(zero+j*TAU/panels),i=j*2;
      for(let r of [-.593,.634]){
        pos.push(...at(a,r,.673));norm.push(0,1,0);
        uv.push(32*j/panels,r>0?1:0)
      }
      if(j===panels)break;
      ix.push(i,i+2,i+3,i,i+3,i+1);
      const b=angle(zero+(j+1)*TAU/panels);
      const strip=(r,h,u,v,c,mat=alloy,kit=m)=>kit.face(at(a,r,h),at(b,r,h),at(b,u,v),at(a,u,v),c,mat);
      strip(.634,.652,.634,.694,0x263844);
      strip(.634,.694,.662,.707,pearl);
      strip(.662,.707,.687,.689,white);
      strip(.687,.689,.672,.647,zinc);
      strip(.672,.647,.633,.621,0x56707e);
      strip(.633,.621,.633,.126,gun);
      strip(.633,.126,.569,.079,0x1c313e);
      strip(.569,.079,.569,-.002,ink);
      strip(-.593,.669,-.593,.763,ink);
      strip(-.593,.763,-.572,.816,zinc);
      strip(-.572,.816,-.524,.848,pearl);
      strip(-.524,.848,-.466,.848,0x899da4);
      strip(-.466,.848,-.423,.85,cloud);
      strip(-.423,.85,-.392,.844,gold,brushed,n);
      const ctr=[x,H+.844,z];
      m.face(at(a,-.392,.844),at(b,-.392,.844),ctr,ctr,0xd2dee0,plain);
      if(j%8===0){
        const s=at(a,.634,.113),t=at(a,.634,.618);
        if(j)line(n,s,t,.006,0x152b38,plain,4);
        const p=at(a,-.49,.85);n.disc(...p,.014,.006,gun,alloy,6)
      }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeBoundingSphere();
   R8.draw(m.parent,g,band,'转盘 · 传送面 '+(index+1),false);
   // A folded lip fits over the stationary outer skin. The amber pickup
   // plate spans 1.804 m just as before. Its centre is the scoring datum.
   const v=z+3.146;
   n.panel(x,H+.713,v-.041,1.842,.042,.251,0x253b46,alloy);
   n.panel(x,H+.617,v+.043,1.827,.182,.059,ink,alloy);
   for(let j of signs){
     n.panel(x+.782*j,H+.592,v-.064,.084,.231,.219,zinc,alloy);
     n.panel(x+.764*j,H+.617,v+.078,.158,.076,.014,amber,soft)
   }
   n.panel(x,H+.614,v+.078,1.163,.028,.014,white,soft);
   // Flush chevrons share their mitre instead of overlapped boxes.
   const y=H+.801;
   for(let k of signs){
     n.panel(x+claimTrack.gate*k,y-.001,v,.014,.003,.224,ink,plain);
     for(let i=0;i<3;i++)for(let j of signs){
       const p=(t,w)=>[x+k*(.322+.136*i+.079*t+w),y,v+j*.09*t];
       n.face(p(0,-.022),p(1,-.022),p(1,.022),p(0,.022),ink,plain)
     }
   }
   n.panel(x,y-.001,v,.024,.003,.235,ink,plain);
   // The centre island stays below its original collision envelope.
   // Folded inspection doors, captive latches and a recessed number plate.
   for(let s of signs){
     const u=x+3.437*s;
     const lip=(w,d,r,low,high,c)=>mould(n,u,H,z,[[low,w,d,r],[high,w-.01,d-.01,r]],c,alloy,[-PI/2,0,0],3);
     lip(1.782,1.304,.096,.841,.847,0x657f8a);
     lip(1.756,1.28,.091,.846,.851,0xc4d4da);
     n.panel(u,H+.852,z+.476,.253,.004,.065,gun,alloy);
     n.panel(u,H+.855,z+.483,.215,.004,.021,pearl,alloy);
     for(let j of signs){
       n.pole([u+.535*j-.097,H+.849,z-.621],[u+.535*j+.097,H+.849,z-.621],.009,zinc,alloy,6);
       for(let r of signs)n.disc(u+.819*j,H+.852,z+.559*r,.015,.005,gun,alloy,8)
     }
   }
   const inset=(h,w,d,r,c)=>mould(n,x,H,z,[[h-.004,w,d,r],[h,w-.007,d-.007,r]],c,alloy,[-PI/2,0,0],4);
   inset(.847,2.246,1.036,.182,zinc);
   inset(.85,2.203,.994,.173,0x295067);
   const print=R8.signTexture(480,176,p=>{
     p.fillStyle='#295067';p.fillRect(0,0,480,176);
     p.fillStyle='#f6f3e9';p.font='bold 57px "PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif';
     p.fillText('行李提取',19,84,289);
     p.font='bold 29px Arial';p.fillStyle='#b9e0e1';p.fillText('BAGGAGE CLAIM',22,135,269);
     p.fillStyle='#ffcf77';p.font='bold 111px Arial';p.fillText('0'+(index+1),324,127,147)
   },'转盘内台 · '+(index+1));
   R8.printOn(n.parent,print,x,H+.852,z,2.035,.746,0,false,-PI*.5).name='转盘 · 台号';
   return map
 }
 // Four patterns are shared by both carousels. One millimetre-accurate
 // coordinate system: floor at zero, axles at 27 mm, shell sole at 76 mm.
 const cases=[],pieces=[],axle=.027,sole=.076;
 const profiles=[
   [red,.636,.466,.338,.079,'朱砂 · 压筋登机箱'],
   [lagoon,.477,.608,.321,.054,'海蓝 · 铝框立箱'],
   [0xd2a44e,.611,.417,.355,.051,'蜂蜜 · 皮角旅行箱'],
   [0x5f8a74,.527,.518,.337,.085,'松针 · 织物前袋箱']
 ];
 const caseTrim=0x203541,epdm=0x18242b,brass=0xd4ae71,hide=0x855137;
 const luggageMat=phong('行李 · 珠纹护面',0xffffff,41,0x555751,{vertexColors:true});
 function castors(m,x,z0){
    // Revolved twin tyres with a recessed hub, stainless axle, yoke and
    // swivel plate. Wheel tread runs tangent to the slat under the case.
    const turn=(profile,col,z=0,n=12)=>{
      const geo=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n);
      m.primitive(geo,x,axle,z0+z,1,1,1,col,luggageMat,[PI*.5,0,0]);geo.dispose()
    };
    for(let j of signs){
      turn([[.0118,-.0068],[.0243,-.0068],[axle,-.0046],[axle,.0046],[.0243,.0068],[.0118,.0068]],epdm,j*.014);
      turn([[.0037,-.0064],[.0126,-.0064],[.0126,.0064],[.0037,.0064]],zinc,j*.014,10)
    }
    m.pole([x,axle,z0-.021],[x,axle,z0+.021],.0045,caseTrim,luggageMat,8);
    mould(m,x,axle,z0,[[-.006,.021,.023,.006],[.006,.021,.023,.006]],gun,luggageMat,null,2);
    m.pole([x,axle,z0],[x+.011,.057,z0],.0071,gun,luggageMat,6);
    m.disc(x+.011,.058,z0,.013,.013,zinc,luggageMat,9);
    m.disc(x+.011,.065,z0,.021,.006,epdm,luggageMat,9);
    m.disc(x+.011,.073,z0,.026,.011,caseTrim,luggageMat,10);
 }
 // One contact mask per wheelbase. The rolling contact and broader shell
 // occlusion have separate radii. Both follow the exact bag transform.
 function caseShade(w,d,dx,dz){
   const W=w+.167,D=d+.145,N=80,u=new Uint8Array(N*N*4);
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){
     const x=abs(W*((i+.5)/N-.5)),z=abs(D*((j+.5)/N-.5)),id=4*(j*N+i);
     const box=(max(0,x-.337*w)/.103)**2+(max(0,z-.298*d)/.084)**2;
     const patch=((x-dx)/.044)**2+((z-dz)/.037)**2;
     u[id+3]=Math.round(255*min(.83,.34*Math.exp(-box)+.55*Math.exp(-patch)))
   }
   const t=new T.DataTexture(u,N,N,T.RGBAFormat);
   t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;
   const mat=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
   const g=new T.PlaneGeometry(W,D).rotateX(-PI/2),o=new T.Mesh(g,mat);
   o.position.y=.00067;o.name='行李 · 随行接触影';return o
 }
 function tag(parent,b,x,h,z,k){
   // A paper loop passes over the grab handle and down the curved shell.
   // The last section is a physical bent label with print on the front.
   const pts=[[x+.009,h+.016,.028]];
   for(let i=0;i<=9;i++){
      const a=PI*.32+TAU*i/9;
      pts.push([x+.006*i/9,h+.0158*sin(a),.0158*cos(a)])
   }
   pts.push([x+.009,h+.016,.028],[x+.011,h-.016,z*.79],[x+.012,h-.077,z+.022]);
   b.pipe(pts,.0037,0xb69667,luggageMat,6,27);
   const top=pts.at(-1),W=.083,H=.151;
   const p=[],uv=[],idx=[];
   for(let i=0;i<7;i++){
     const t=i/6,u=.013*t;
     for(let j of signs){
       p.push(top[0]+u+j*W*.5,top[1]-H*t+j*.0035,top[2]+.013*t*t+.0028*sin(PI*t));
       uv.push((j+1)*.5,1-t)
     }
     const a=i*2;if(i<6)idx.push(a,a+2,a+1,a+1,a+2,a+3)
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
   const paper=R8.signTexture(128,232,p=>{
     p.fillStyle='#fff7df';p.fillRect(0,0,128,232);
     p.fillStyle='#1e435b';p.fillRect(0,0,128,46);
     p.fillStyle='#fffbee';p.font='bold 28px Arial';p.fillText(flight.code,12,37,108);
     p.fillStyle='#163443';p.font='bold 32px "PingFang SC","Hiragino Sans GB",sans-serif';p.fillText('双莓岛',10,84,108);
     p.font='bold 17px Arial';p.fillText('BAG    /    0'+(k+1),10,109,108);
     for(let i=8;i<119;i+=5){p.fillRect(i,119,(i+k*7)%4+1,63)}
     p.font='bold 19px Arial';p.fillText('GATE   '+flight.gate,11,209);
     p.fillStyle='#dd9940';p.fillRect(0,218,128,14)
   },'样品托运签 · TB 108 / '+(k+1));
   const mat=phong('纸质托运签',0xffffff,12,0x17171a,{map:paper});
   R8.signCache.bind(mat);
   const o=R8.draw(parent,g,mat,'行李 · 托运签',false);
   o.userData.signRange10=16**2;
   b.pole([top[0],top[1]-.006,top[2]-.001],[top[0],top[1]-.006,top[2]+.002],.0062,brass,luggageMat,9);
   b.pole(top,[top[0],top[1]-.006,top[2]+.003],.0037,0xb69667,luggageMat,6)
 }
 function pattern(k){
    const [col,w,h,d,r,name]=profiles[k],half=d*.5,cap=h+sole,Y=sole+h*.5;
    const full=new T.Group(),low=new T.Group(),q=model(full,false),simple=model(low,false);
    full.name=name;low.name=name+' · 远';
    const hard=k!==3,skin=hard?luggageMat:wool,band=k===2?hide:caseTrim;
    const dx=w*.5-.074,dz=half-.063;
    // Two tapered pans, rolled returns around the gusset,
    // a recessed closure and a raised cord on either side of the split.
    const e=hard?.042:.061,bead=k===1?zinc:k===2?hide:caseTrim;
    for(let j of signs){
      const rows=[[.009,w-.008,h-.008,r],[.016,w,h,r],[half-e,w,h,r],
        [half-e*.43,w-.011,h-.011,r-.006],[half-.006,w-e,h-e,r*.71],[half,w-e*1.61,h-e*1.61,r*.56]];
      if(j<0){rows.reverse();for(let a of rows)a[0]=-a[0]}
      mould(q,0,Y,0,rows,col,skin,null,5);
      const u=j*.016;
      mould(q,0,Y,u,[[-.004,w+.002,h+.002,r],[.004,w+.002,h+.002,r]],bead,luggageMat);
      for(let s of signs){
         const X=dx*s,Z=dz*j;
         castors(q,X,Z);
         simple.disc(X,sole*.5,Z,.023,sole,epdm,luggageMat,5)
      }
    }
    mould(q,0,Y,0,[[-.014,w-.002,h-.002,r],[.014,w-.002,h-.002,r]],k===1?0x8299a7:epdm,luggageMat);
    mould(simple,0,Y,0,[[-half,w-.053,h-.053,r*.69],[-half+.035,w,h,r],[half-.035,w,h,r],[half,w-.053,h-.053,r*.69]],col,luggageMat,null,2);
    // Preserve each profile and its largest contrasts across the LOD cut.
    if(k===2)for(let s of signs)simple.panel(s*w*.291,Y,0,.037,h+.012,d+.012,band,luggageMat);
    if(k===3)mould(simple,0,Y-.041,half,[[-.012,w-.086,h*.68,.062],[.055,w-.124,h*.68-.05,.046]],0x638f77,luggageMat,null,2);
    simple.panel(.071,cap-.091,half+(hard?.03:.079),.081,.144,.003,0xf1e8cb,luggageMat);
    simple.panel(.071,cap-.041,half+(hard?.032:.081),.082,.031,.004,caseTrim,luggageMat);
    // Stamped ribs are domed on the exposed face with run-out at the
    // ends. The two hard cases use opposite tooling directions.
    if(k<2){
      const ridge=(length,width,x,y,z,side,turn)=>{
        const depth=.011,points=[],ix=[],rows=[0,.019,.06,.94,.981,1];
        for(let i=0;i<rows.length;i++){
          const t=rows[i],f=i===0||i===5?.16:i===1||i===4?.76:1;
          for(let l=0;l<7;l++){
            const a=(l/6-.5)*PI;
            points.push(width*f*sin(a),length*(t-.5),side*(depth*f*cos(a)-.00054));
            if(l&&i){
              const n=7*i+l;ix.push(n-8,n-7,n,n-8,n,n-1)
            }
          }
        }
        const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(ix);g.computeVertexNormals();
        q.primitive(g,x,y,z,1,1,1,col,luggageMat,[0,0,turn]);g.dispose()
      };
      for(let s of signs)for(let i=-3;i<=3;i++){
         const u=i*(k?.061:.071);
         ridge((k?w:h)-.114-.007*abs(i),k?.018:.022,k?0:u,Y+(k?u:0),s*half,s,k?PI*.5:0)
      }
      if(k===1)for(let j of signs)for(let s of signs){
         const X=j*(w*.5-.028),y=Y+s*h*.318;
         q.panel(X,y,0,.061,.063,.077,caseTrim,luggageMat);
         q.panel(X+j*.031,y,0,.012,.041,.052,zinc,luggageMat);
         q.panel(X+j*.039,y,0,.006,.013,.027,epdm,luggageMat)
      }
    }
    if(k===2){
       // Saddle-leather belts actually turn over the crown and under
       // the sole. Cast buckles, keeper and tongue are individual parts.
       for(let s of signs){
         const X=s*w*.291;
         mould(q,X,Y,0,[[-.018,d+.011,h+.011,.048],[.018,d+.011,h+.011,.048]],hide,luggageMat,[0,PI*.5,0],4);
         for(let a of signs){
           q.panel(X+a*.023,Y+.048,half+.012,.006,.066,.01,brass,luggageMat);
           q.panel(X,Y+.048+a*.03,half+.012,.051,.006,.01,brass,luggageMat);
           q.panel(X,Y-.023+a*.021,half+.009,.039,.01,.009,0x63412c,luggageMat)
         }
         q.panel(X,Y+.062,half+.018,.006,.037,.006,brass,luggageMat);
         for(let j of signs){
           const centerX=s*(w*.5-r),centerY=Y+j*(h*.5-r);
           const wing=(a,v,t)=>[centerX+s*v*cos(a),centerY+j*v*sin(a),t];
           const radii=[[.017,r+.002],[half-e,r+.003],[half-e*.43,r-.002],[half-.006,r-.017],[half+.003,r-.029]];
           // Follow the corner over the rolled edge and onto the face.
           // The triangular end flap is riveted through the outer pan.
           const toe=[centerX-s*.035,centerY-j*.035,half+.003];
           for(let l=0;l<6;l++){
             const a=l*PI/12,b=(l+1)*PI/12;
             for(let u=1;u<radii.length;u++){
               const [z0,r0]=radii[u-1],[z1,r1]=radii[u];
               q.face(wing(a,r0,z0),wing(b,r0,z0),wing(b,r1,z1),wing(a,r1,z1),hide,luggageMat)
             }
             q.face(wing(a,r-.029,half+.003),wing(b,r-.029,half+.003),toe,toe,hide,luggageMat)
           }
           q.pole([centerX,centerY,half+.002],[centerX,centerY,half+.006],.0058,brass,luggageMat,8)
         }
       }
    }
    if(!hard){
       const pocketY=Y-.041,fw=w-.076,fh=h*.68;
       mould(q,0,pocketY,half,[[-.013,fw,fh,.062],[.021,fw-.003,fh-.003,.061],[.048,fw-.029,fh-.029,.051],[.057,fw-.063,fh-.064,.042]],0x638f77,wool);
       mould(q,0,pocketY,half,[ [.018,fw+.002,fh+.001,.062],[.026,fw+.002,fh+.001,.062]],0x223f3e,luggageMat);
       const at=t=>[(t-.5)*(fw-.071),pocketY+.071+.021*cos(PI*(t-.5)),half+.059];
       const seam=Array.from({length:9},(_,j)=>at(j/8));
       q.pipe(seam,.006,caseTrim,luggageMat,5,9);
       for(let i=1;i<21;i++){
         const [x,y,z]=at(i/21);
         q.panel(x,y-.013,z,.009,.0017,.002,0xc2c09d,luggageMat)
       }
       const [x,y,z]=at(.19);
       q.panel(x,y,z+.001,.021,.018,.012,zinc,luggageMat);
       q.pipe([[x-.006,y,z],[x-.023,y-.045,z+.004],[x-.016,y-.052,z+.006],[x-.007,y-.047,z+.004],[x+.006,y,z]],.0038,brass,luggageMat,5,10)
    }
    // Telescopic rear handle, moulded grip with thumb release, and a
    // separate folding carry handle seated in a pair of ferrules.
    const pull=k===1?.178:k===2?.088:.121,reach=cap+pull,back=-half+.054;
    for(let j of signs){
       const x=j*.088;
       q.panel(x,cap+.001,back,.041,.019,.052,caseTrim,luggageMat);
       q.panel(x,cap+(pull-.021)*.5,back,.019,pull-.021,.022,pearl,luggageMat);
       q.panel(x,reach-.027,back,.025,.034,.029,caseTrim,luggageMat);
       q.panel(x,cap+.028,back,.027,.046,.033,gun,luggageMat);
       simple.panel(x,cap+pull*.5,back,.022,pull,.029,ink,luggageMat);
       const a=j*.103;
       q.panel(a,cap+.011,0,.034,.027,.054,zinc,luggageMat);
       q.pole([a,cap+.011,-.03],[a,cap+.011,.03],.007,brass,luggageMat,6)
    }
    if(k===0||k===3){
       // Two sliders run on the zip channel. Closed wire pulls lie down
       // the side, captive in the eyes of the slider bodies.
       for(const j of signs){
         const X=w*.5+.006,y=Y+.084+j*.021;
         q.panel(X,y,0,.016,.024,.023,zinc,luggageMat);
         const pt=(u,v)=>[X+.01,y+u*j,v];
         q.pipe([pt(0,-.006),pt(.037,-.009),pt(.053,-.008),pt(.058,0),pt(.053,.008),pt(.037,.009),pt(0,.006)],.0036,brass,luggageMat,5,12)
       }
    }
    const grip=[[-.089,reach-.027,back],[-.08,reach,back],[-.049,reach+.005,back],[.05,reach+.005,back],[.08,reach,back],[.089,reach-.027,back]];
    q.pipe(grip,.017,caseTrim,luggageMat,9,18);
    q.panel(0,reach+.021,back,.058,.006,.022,zinc,luggageMat);
    simple.panel(0,reach,back,.198,.029,.036,caseTrim,luggageMat);
    const lift=cap+.057;
    q.pipe([[-.105,cap+.012,0],[-.091,lift-.005,0],[-.068,lift,0],[.068,lift,0],[.091,lift-.005,0],[.105,cap+.012,0]],.012,band,luggageMat,7,14);
    // Hardware on the viewer's left so the tag can never obscure it.
    const z=half+(hard?.014:.062);
    mould(q,-w*.175,Y-.071,z,[[-.014,.091,.033,.009],[.002,.088,.032,.008],[.005,.084,.027,.007]],caseTrim,luggageMat,null,2);
    for(let j of signs)q.pole([-.175*w+j*.011,Y-.071,z+.005],[-.175*w,Y-.062,z+.005],.003,brass,luggageMat,5);
    tag(full,q,.053,lift,z+.003,k);
    q.end();simple.end();
    return {full,low,shadow:caseShade(w,d,dx,dz)}
 }
 function fitCase(bag,k){
   if(!cases[k])cases[k]=pattern(k);
   const q=cases[k],full=q.full.clone(),low=q.low.clone(),shadow=q.shadow.clone();
   full.visible=shadow.visible=false;
   bag.add(full,low,shadow);
   pieces.push({bag,full,low,shadow})
 }
 function luggageCarousel(x,z,index){
   const m=batch(x,z),n=batch(x,z,2),belt={x,z,bags:[],phase:index?1.716:0};
   const track=reclaimDeck(x,z,index,m,n);
   for(let j=-5;j<=5;j++){
      const offset=j*1.16,k=3.04*sqrt(1-(offset/6.75)**2);
      anchor(x+offset,z,1.17,2*k,H,'cabinet',.86)
   }
   const rack=visibility(group('行李转盘 · 样品箱',root),X+x,H,z,73);
   for(let i=0;i<8;i++){
     const bag=group('行李 · '+(i+1),rack);
     fitCase(bag,i%4);
     belt.bags.push(bag)
   }
   box(x,H+.767,z+3.146,1.804,.061,.263,amber,soft);
   belt.set=t=>{
     const {A,B,angle,omega,zero}=claimTrack;
     belt.phase=t*omega+index*1.716;
     const turns=(belt.phase-zero)/TAU;
     track.offset.x=-(turns-Math.floor(turns))*32;
     for(let i=0;i<8;i++){
       const a=angle(belt.phase+i*TAU/8),u=cos(a),v=sin(a),p=belt.bags[i];
       p.position.set(x+A*u,treadY,z+B*v);
       p.rotation.y=Math.atan2(B*u,A*v)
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
         // Read the last rendered centre, even between scene ticks. A
         // matching colour on the opposite side never counts as a claim.
         const k=belt.bags.findIndex(({position:p})=>
            p.z-z>claimTrack.B*.914&&abs(p.x-x)<claimTrack.gate);
         const hit=k>=0&&k%4===wanted[count];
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
   overhead(x,H+3.941,z-1.176,'行李提取　'+(index+1),'BAGGAGE   CLAIM',5.473);
   plate(x,H+3.941,z-1.272,'行李提取　'+(index+1),'BAGGAGE   CLAIM',5.473,PI)
 }


 function row(x,y,z,dir=-1,count=5,colour=sea,usable=true){
   const m=batch(x,z),n=batch(x,z,2),w=count*.852;
   const bank=abs(x)<99&&partial9.airConcourse104?.row(x,y,z,dir,count,colour,usable);
   if(!bank){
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
   }
   if(!usable)return;
   const act=touch(x,y,z+dir*1.117,1.735,'候机座 · 坐下看飞机',()=>{
      let exterior=false;
      const u=(bank?.center??x)+X+(state.seat?.43:-.43),facing=dir>0?PI:0;
      const s={kind:'airportSeat10',title:'休息',pad:true,
        buttons:[['KeyE','起身',()=>Trips.leave(true)],['KeyC','切换视角',()=>{exterior=!exterior;optics.reset()}],
          ['Space','合影',()=>Trips.snapshot('机场候机廊'),'main']]};
      s.tick=(dt,j)=>{
         const f=S(0,.53,s.t),o=s.origin;
         if(bank?.split){
            // Move across the unobstructed front aisle first. An approach
            // beside a pier must never send the actor diagonally through it.
            const across=S(0,.346,s.t),sit=S(.276,.53,s.t);
            P.x=L(o.x,u,across);P.z=L(o.z,z+.061*dir,sit)
         }else{P.x=L(o.x,u,f);P.z=L(o.z,z+.061*dir,f)}
         const targetY=bank?(bank.floorY??y)+partial9.airConcourse104.seatedBase(partnerModels[state.seat]):y+.014;
         P.y=L(o.y,targetY,f);
         s.pan=clamp(s.pan+j.h*dt,-PI,PI);s.tilt=clamp(s.tilt+j.v*dt,-.954,.884);
         P.yaw=o.yaw+shortAngle(facing-o.yaw)*f;P.pitch=-.01+s.tilt;
         Trips.status('候机休息','拖动环顾　·　C 换视角　·　空格拍照')
      };
      s.lens=()=>exterior?Trips.gaze(new V(u+1.651,y+1.597,z+dir*2.561),new V(u,y+.868,z),53):
         Trips.camera(P.x,P.y+1.264,P.z,P.yaw+s.pan,P.pitch,69);
      s.cast=t=>{
        if(!exterior)return;
        const actor=partnerModels[state.seat];
        actor.root.visible=true;actor.root.position.set(P.x,P.y,P.z);
        actor.root.rotation.set(0,dir>0?0:PI,0);actor.pose(t,0,false,'休息');
        if(bank)partial9.airConcourse104.heels(actor)
      };
      s.free=()=>{partnerModels[state.seat].root.visible=false};
      Trips.begin(s)
   });
   if(bank?.split)act.when=()=>abs(P.y-y)<.63&&(P.z-z)*dir>.937;
   seats.push(act)
 }
 function potted(x,z,y=H,r=.736){
   const m=batch(x,z);
   anchor(x,z,1.78*r,1.77*r,y,'planter',r*1.821);
   m.disc(x,y+.431*r,z,r,.831*r,white,stone,16);
   m.disc(x,y+.821*r,z,r*1.029,.069,gold,brushed,16);
   // The nursery batches across the island, outside the terminal group.
   nursery.fern(X+x,y+.817*r,z,2.963*r,.452,1);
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
    station(x,y,z,11.84,'云 端 小 馆','TERMINAL   DINING',null,0x517376,
      [x<0?'airDiningWest':'airDiningEast','dining',['云端小馆 · 海鲜套餐','restaurant']]);
    // Keep the existing collision and service lane. The geometry-only
    // navigation harness deliberately omits the Blender assets.
    bodyAt(x,z-3.636,12.036,1.019,y,y+.93,'cabinet',0);
    if(typeof Galley44!=='undefined')Galley44.fit(root,X,x,y,z-3.631);
    overhead(x,y+3.986,z,'云端小馆','MEALS   /   COFFEE',5.916);
    for(let i=-2;i<=2;i++){
       const u=x+i*2.287;
       // Anchor at 4.4635 m. The cable ends in the top of the shade,
       // clear of the light below. Both reveal rings share its axis.
       const top=4.4635,seat=2.281;
       m.disc(u,y+(top+seat)/2,z-.361,.016,top-seat,navy,alloy,10);
       m.disc(u,y+2.308,z-.361,.054,.061,gun,alloy,16);
       m.disc(u,y+2.139,z-.361,.266,.312,gold,brushed,32);
       n.disc(u,y+1.982,z-.361,.251,.022,ink,alloy,32);
       n.disc(u,y+1.971,z-.361,.237,.042,cream,soft,32);
    }
    carpet(x,y,z+8.414,24.781,8.289,0x649094);
    for(let j=-2;j<=2;j++){
      const u=x+j*4.117,v=z+8.437;
      m.disc(u,y+.764,v,.834,.124,pearl,stone,16);
      m.disc(u,y+.383,v,.093,.732,gun,alloy,9);
      anchor(u,v,1.46,1.48,y,'table',.826);
      for(let s of signs){
         const k=v+s*1.319;
         if(partial9.airConcourse104){
           anchor(u,k,.716,.738,y,'seat',1.21);
           partial9.airConcourse104.table(u,y,v,s,j);
         }else{
           solid(u,k,.716,.738,y+.042,y+.516,0xbd9166,oak,'seat');
           box(u,y+.837,k+s*.348,.704,.744,.109,sage,wool);
           n.disc(u+.07*s,y+.846,v+s*.379,.214,.041,white,stone,11);
           n.bulb(u+.07*s,y+.944,v+s*.371,.148,.094,.127,0xc78246);
           n.disc(u+.258*s,y+.925,v+s*.319,.09,.195,white,plain,9)
         }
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
       box(u,H+3.031,z+.047,2.853,.791,.141,navy,alloy);
       const reverse=j<0?['↑　到达出口','ARRIVALS   /   EXIT']:j>0?['↑　出发值机','CHECK    IN']:['行李托运','BAG   DROP'];
       if(partial9.airConcourse104)partial9.airConcourse104.returnSign(batch(u,z,1).parent,u,H+3.031,z-.043,2.722,...reverse);
       else plate(u,H+3.031,z-.043,reverse[0],reverse[1],2.722,PI);
       for(let k of signs){
          const v=u+k*.869;
          box(v,H+3.491,z+.049,.074,.165,.087,zinc,alloy);
          box(v,H+3.429,z+.049,.157,.059,.159,gun,alloy)
       }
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
         k>0?'ISLAND   GIFTS':'VISITOR   DESK',info,navy,k>0?['airArrivalGifts','arrival']:null);
       station(k*69.206,U,-22.633,10.818,k>0?'咖 啡 与 茶':'伴 手 礼',k>0?'CAFE   /   TEA':'GIFTS   /   POST',null,navy,
         k>0?['airCafe','cafe',['咖啡与茶 · 手冲体验','cafe']]:['airDepartureGifts','gifts']);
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
      m.face(a,b,circle(i+1,C+5.817,17.417),circle(i,C+5.817,17.417),0x86bbd2,glass);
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
     // The last column stands beyond the old paving. Extend to the end
     // of the colonnade, stopping at the front drive's north kerb.
     solid(53.22*k,32.78675,74.44,9.5735,H-.16,H+.003,0x8f9faa,stone,'slab',0);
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
     // Start outside the road and its 964 mm stone shoulder.
     for(let j=0;j<5;j++){
       const x=k*(26+j*13.261),z=50.94;
       const r=2.113+j*.334;
       solid(x,z,9.93,7.152,1.447,2.274,cloud,stone,'planter');
       box(x,2.29,z,9.697,.081,6.958,0x6b7e5b,stone);
       Canopy10.plant(flora.add,Canopy10.frame,X+x,2.166,z,8.837,r+.591,.915,j*2.718,
         color('#cadfae',.911),color('#ddcfbb',.905),j%4,29,103,561);
       canopyAt(X+x,z,r,5.622,12.1);
       anchor(x,z,.584,.584,1.653,'trunk',7.125);
       for(let i=0;i<4;i++)nursery.fern(X+x+3.76*sin(i*1.567),2.329,z+2.42*cos(i*1.566),2.269,i,i%4)
     }
     // Pair the lights across the pedestrian axis. The two carriageways
     // span z=38.5375..46.3225 and 61.6575..69.4425. Keep the transfer
     // strip at z=70.125 unobstructed, including the approaching scooter.
     for(const z of [17.168,24.841,32.514,36.85,47.86,51.88,56.49,72.76]){
        const x=k*10.627;
        box(x,H+.074,z,.232,.151,.232,gun,alloy);
        box(x,H+.16,z,.176,.021,.176,gold,alloy);
        box(x,H+1.465,z,.1,2.59,.1,navy,alloy);
        box(x,H+2.733,z,.216,.427,.216,white,light);
        anchor(x,z,.232,.232,H,'post',3.085);led(x,H+2.717,z,white)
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
   // Uninterrupted sightline through both upper halls.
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
    const m=batch(x,z),w=n<2?10.981:15.323;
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
    const back=rackZ(z,narrow),sill=narrow?4.131:4.387;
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
    if(service==='visitor'){
       for(let i=-1;i<=1;i++){
         const u=x+i*3.763;
         m.panel(u,y+2.117,back+.364,3.442,1.049,.138,navy,alloy);
         plate(u,y+2.117,back+.438,['行李提取','游客咨询','机场快线'][i+1],
           ['BAGGAGE','SERVICE','EXPRESS'][i+1],3.216,0,2)
       }
    }else for(let j=0;j<3;j++){
       const h=y+shelfBase+j*shelfStep;
       m.panel(x,h,back+.417,w-.847,shelfThick,.637,0xc3a886,oak);
       m.panel(x,h-.063,back+.709,w-.921,.042,.055,amber,soft);
    }
    occlusion(x,z,y,w+2.1,6.12);
    if(narrow)station(x,y,z,7.71,name,sub,null,tint,service==='post'?
      ['airPost','post',['海风书信 · 寄明信片','post']]:
      ['airBakery','bakery',['晴空焙屋 · 下午茶','bakery']])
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
     overhead(0,U+3.583,z,'↑ 候 机 廊','GATES    /    VIEW',4.3);
     plate(0,U+3.583,z-.096,'↑ 出发　·　电梯','DEPARTURES    /    LIFT',4.3,PI)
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
    // A low fascia on the apron-facing side, above the projecting jetty.
    box(0,18.66,-116.821,22.48,4.15,.39,navy,alloy,0);
    box(0,16.61,-117.032,22.49,.062,.058,iceBlue,ribbon,0);
    printSign(0,18.61,-117.049,19.47,'双 莓 国 际 机 场','TWIN BERRY    INTERNATIONAL    AIRPORT',PI);
    bodyAt(0,-116.821,22.48,.475,16.58,20.75,'sign');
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
    // Thousands of feet remaining, measured separately in each direction.
    // Always north of the runway, well outside taxi exits and light housings.
    for(let n=1;n<=8;n++){
       const tex=R8.canvasTexture(128,128,p=>{
          p.fillStyle='#131e24';p.fillRect(0,0,128,128);
          p.fillStyle='#f6f4e9';p.font='700 116px Arial';p.textAlign='center';
          p.fillText(String(n),64,105)
       },'跑道剩余距离 '+n);
       for(const s of signs){
          const x=(s<0?-680:1980)-s*n*304.8,z=-435.4,m=batch(x,z);
          m.panel(x,H+.902,z,.184,1.232,1.236,gun,alloy);
          for(let side of signs)m.panel(x,H+.062,z+side*.379,.127,.539,.104,zinc,alloy);
          R8.printOn(m.parent,tex,x-s*.107,H+.902,z,1.176,1.176,-s*PI*.5);
          anchor(x,z,.203,1.244,1.616,'signal',1.618)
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


 // Three open-sided pier canopies with gently curved glazing, leading
 // passengers from the old gate openings towards the same three stands.
 function fingers(){
   for(const u of piers){
     const n=24,depth=.368,cap=skinFor(depth),start=-116.23;
     const p=(j,k,dy=0)=>{
       const t=j/n,e=u===0?0:Math.sign(u),b=sin(PI*t);
       let width=10.5-1.872*b+1.146*cos(TAU*t);
       return [u+e*2.351*b+width*k,9.43+2.626*(1-k*k)+2.12*b+4.116*(1-t)**4+dy,start-t*47.222-k*k*3.17*sin(.5*PI*t)]
     };
     for(let j=0;j<n;j++){
       for(let i=-6;i<6;i++){
          let a=i/6,b=a+1/6;
          const args=[p(j,a),p(j+1,a),p(j+1,b),p(j,b)],sky=i===-1||i===0;
          trim.face(...args,sky?0x92ced0:i%2?0xedd1a1:0xe2c597,sky?glass:shell);
          if(cap)cap(...args);
          if(!sky)trim.face(...args.map(v=>liftPoint(v,-depth)),pearl,shell);
          if(j%3===0)vertical(frameKit,args[0],args[3],.54,white,alloy);
          if(j===n-1)vertical(trim,args[1],args[2],.553,warm,ribbon)
       }
       for(let e of signs){
         let a=p(j,e),b=p(j+1,e);
         vertical(trim,a,b,.317,navy,alloy);
         vertical(trim,liftPoint(a,-.292),liftPoint(b,-.292),.226,iceBlue,ribbon);
         band(trim,p(j,e/6,.058),p(j+1,e/6,.058),.274,warm);
         if(j%3===0)led(...p(j,e,.074),white,.85);
         if(j%6===3){
           const x=u+e*10.824,z=a[2];
           frameKit.disc(x,(a[1]-.583+H)*.5,z,.178,a[1]-.583-H,white,shell,8);
           for(let k of signs)line(frameKit,[x,a[1]-2.781,z],p(j+k,e,-.256),.129,gold,alloy,6);
           anchor(x,z,.361,.361,H,'column',a[1]-H-.491)
         }
       }
     }
     for(let side of signs){
       // Continuous luminous inlays and zebra bands stop short of the
       // parked aircraft, leaving the centre clear for boarding and bags.
       const x=u+side*4.38;
       trim.panel(x,H+.059,-141.676,.227,.017,50.34,0x6abec5,pearlLED);
       trim.panel(x+.433*side,H+.055,-141.676,.083,.018,50.34,white,enamel);
       for(let j=0;j<16;j++){
        const z=-120.016-j*3.069;
        led(x,H+.127,z,0xaedaff,.421);
        if(j%2===0)patch(u+side*2.203,z,3.895,.326,0xd9e6df,plain,.051)
       }
     }
   }
 }
 // Each lighting pool is a planar, feathered ellipse. Their common geometry
 // is drawn once; there are no extra scene lights, shadows or bloom passes.
 const apronPos=[],apronUV=[],apronInk=[],apronIndex=[];
 function spill(x,y,z,rx,rz,c,power){
   const h=new T.Color(c).multiplyScalar(power),j=apronPos.length/3;
   for(let [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     apronPos.push(x+u*rx,y,z+v*rz);apronInk.push(h.r,h.g,h.b);apronUV.push(u,v)
   }
   apronIndex.push(j,j+1,j+2,j,j+2,j+3)
 }
 function illumination(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(apronPos,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(apronUV,2));
   g.setAttribute('tintAir',new T.Float32BufferAttribute(apronInk,3));g.setIndex(apronIndex);
   const m=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{dusk:night},
    vertexShader:`attribute vec3 tintAir;varying vec2 ds;varying vec3 col;uniform float dusk;
     void main(){ds=uv;col=tintAir*dusk;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 ds;varying vec3 col;void main(){
     float f=max(0.,1.-dot(ds,ds));gl_FragColor=vec4(col,f*f);
    }`});
   m.forceSinglePass=true;
   const o=new T.Mesh(g,m);o.name='空港 · 场地灯池';o.renderOrder=1;root.add(o);
   detailCallbacks.push(()=>o.visible=night.value>.013);
   apronPos.length=apronUV.length=apronInk.length=apronIndex.length=0
 }
 // Survey of the existing two parking courts. No change to vehicle spacing,
 // the solar arrays, express viaduct clearances or pedestrian routes.
 function parkingLines(){
   for(const [cx,tint] of [[2453-X,iceBlue],[3026-X,warm]]){
    for(let s of signs){
     const x=cx+s*43.379;
     for(let e of signs){
      const z=58.48+e*9.831;
      trim.panel(x,6.477,z,65.862,.077,.259,tint,ribbon);
      trim.panel(x+32.879*e,6.473,58.48,.242,.071,19.721,tint,ribbon);
      for(let j=-4;j<=4;j++)led(x+7.763*j,6.621,z,tint,.673);
      for(let j=-2;j<=2;j++)spill(x+13.64*j,H+.052,58.48+e*16.661,12,10.221,0xffd3a2,.157)
     }
     for(let z of [34.436,81.936]){
       for(let j=0;j<23;j++){
        const u=x+(j-11)*3.196;
        trim.panel(u,H+.051,z,.134,.012,5.67,white,enamel);
        if(j%2===0)led(u,H+.151,z,tint,.44)
       }
     }
     for(let z of [28.824,88.029]){
       trim.panel(x,H+.047,z,69.924,.018,.16,tint,pearlLED);
       for(let i=0;i<13;i++)led(x+5.724*(i-6),H+.169,z,tint,.44)
     }
     for(let e of signs){
       let u=x+e*37.753;
       for(let z of [39.535,77.691]){
        for(let i of signs)stripe([u,z+2.74*e],[u+i*1.175,z+.57*e],.283,white,0,.067);
        patch(u,z,.327,5.297,white,enamel,.063);
       }
     }
    }
   }
 }
 function towerLantern(){
   const x=180,z=-87.31;
   function ring(h,r,w,d,col,mat){
    for(let j=0;j<56;j++){
     const p=(k,t)=>[x+t*sin(k*TAU/56),h,z+t*cos(k*TAU/56)];
     trim.face(p(j,r-w),p(j,r),p(j+1,r),p(j+1,r-w),col,mat);
     vertical(trim,p(j,r),p(j+1,r),d,col,mat)
    }
   }
   for(let [h,r,w,d,c] of [[C+6.55,18.365,.624,.257,iceBlue],[C+6.578,16.799,.136,.11,white],
      [C+7.717,8.44,.369,.441,warm],[C-.016,15.705,.124,.386,warm],[39.72,7.687,.276,.536,iceBlue],
      [9.213,7.127,.13,.364,iceBlue]]){
    ring(h,r,w,d,c,ribbon);
    for(let j=0;j<20;j++)led(x+(r+.046)*sin(j*PI/10),h+.044,z+(r+.046)*cos(j*PI/10),c,.693)
   }
   for(let j=0;j<19;j++){
     const a=j*TAU/19;
     for(let k=0;k<10;k++){
      const p=i=>[x+7.026*cos(a+.621*i/10),8.743+3.082*i,z+7.026*sin(a+.621*i/10)];
      line(trim,p(k),p(k+1),j%3?.091:.132,j%3?0x7191a3:iceBlue,j%3?alloy:pearlLED,5)
     }
   }
   // The top surface of the observation cap, its raised radar plinth and
   // the lower entrance canopy use matching walkable layers.
   for(let [h,r] of [[C+6.571,18.246],[C+7.741,8.326]]){
    const pad=skinFor(h>C+7?1.279:.895);
    if(!pad)continue;
    const q=j=>[x+r*sin(j*TAU/48),h,z+r*cos(j*TAU/48)];
    for(let j=0;j<48;j++)pad([x,h,z],q(j+1),q(j))
   }
   for(let k of signs){
    trim.panel(x,8.548,z+k*15.931,34.221,.087,.247,warm,ribbon);
    trim.panel(x+k*17.021,8.548,z,.247,.087,31.619,warm,ribbon)
   }
   spill(x,C+.032,z-8.523,9.92,6.741,iceBlue,.171)
 }
 function fieldLighting(){
   fingers();towerLantern();parkingLines();
   // Recessed edge and threshold lighting, including colour change on
   // approach. The last part of each reciprocal direction carries amber.
   for(let s of signs){
     for(let j=0;j<36;j++){
       let x=-619+j*72.51;
       if(links.every(t=>abs(x-t)>45)){
        trim.panel(x,H+.048,-263+s*12.082,66.037,.014,.207,0x4079f5,pearlLED)
       }
     }
     for(let x of links){
       for(let j=0;j<10;j++)led(x+11.972*s,H+.144,-281-j*8.236,0x77adff,.661);
       trim.panel(x+12.313*s,H+.051,-320,.241,.019,76.13,0x66a0ff,pearlLED)
     }
     for(let j=0;j<11;j++){
       let x=(s<0?-680:1980)+s*(16.7+j*15);
       spill(x,H+.073,-390,16.68,5.329,0xffde97,.091)
     }
     for(let j=0;j<18;j++){
       let x=15.5+s*(8.103+j*12.327);
       led(x,H+.144,-224,0xff8055,.788)
     }
     for(let k=0;k<8;k++){
       let x=s*(18.821+9.982*k);
       led(x,7.364,37.55,0x98ebff,.661);
       spill(x,H+.049,35.819,9.726,8.086,warm,.226)
     }
     trim.panel(s*53.67,7.358,37.369,79.724,.064,.327,warm,ribbon);
     trim.panel(s*53.67,7.361,28.203,79.724,.067,.22,iceBlue,pearlLED)
   }
   for(let j=0;j<119;j++)led(-638+21.825*j,H+.177,-263,0x77efb3,.928);
   for(let x of piers){
    // A scalloped stand limit, lead-in markings and red/white hardstand
    // corners surround the certified aircraft footprints without new solids.
    for(let s of signs){
      for(let j=0;j<14;j++){
       const u=[x+18.79*s,-178.379-j*2.279];
       stripe(u,[u[0],u[1]-1.608],.222,white,0,.057);
       if(!(j%2))led(u[0],H+.145,u[1],0xa7e4ff,.448)
      }
      for(let i=0;i<10;i++){
       const p=k=>[x+s*(9.612+9.177*cos(k*PI/20)),-209.691-5.167*sin(k*PI/20)];
       stripe(p(i),p(i+1),.313,red,0,.059)
      }
      patch(x+14.94*s,-178.351,7.681,.246,white,enamel,.066);
      patch(x+s*8.564,-181.965,3.725,.31,amber,enamel,.057);
      spill(x+s*10.658,H+.078,-188.12,22.513,29.281,0xafdffc,.209);
      spill(x+s*8.37,H+.073,-163.44,13.561,17.31,warm,.207)
    }
    for(let k=0;k<7;k++)led(x,H+.131,-218.76-k*6.279,0x7cfec0,.657)
   }
   for(let x=-84;x<=84;x+=12){
    for(let z of [1.06,-51.287,-83.391,-110.2]){
     spill(x,H+.037,z,11.55,10.661,warm,.126);
     if((abs(x)>16.61&&z<5.88)||z< -76)spill(x,U+.044,z,12.796,10.666,warm,.127)
    }
   }
   for(let j=-3;j<=3;j++)spill(0,H+.048,-15.72+j*7.941,13.78,13.54,0xffddb5,.164);
   // Very broad, low-contrast bands model the central laylight on the
   // polished floor, without adding point lights to the shared renderer.
   illumination()
 }
 function beacons(){
    const vertices=[],palette=[],sizes=[];
    for(const [x,y,z,c,power] of lamps){
       const col=new T.Color(c);
       vertices.push(x,y,z);palette.push(col.r*power,col.g*power,col.b*power);
       sizes.push(z< -240?1.32:y>13?1.284:1.481)
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setAttribute('lampHue',new T.Float32BufferAttribute(palette,3));
    g.setAttribute('lampSize',new T.Float32BufferAttribute(sizes,1));
    const px={value:1};
    const mat=new T.ShaderMaterial({
      uniforms:{airportDusk:night,pixelsAir:px},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`attribute vec3 lampHue;attribute float lampSize;uniform float airportDusk,pixelsAir;varying vec3 signalCol;
      void main(){vec4 v=modelViewMatrix*vec4(position,1.);float d=length(v.xyz);
        float decay=1.-smoothstep(2380.,4400.,d);
        vec3 shade=lampHue;
        float along=position.x-650.;
        float side=abs(position.z+390.);
        if(abs(side-24.292)<.05&&abs(along)>730.){
          float facing=sign(along)*(cameraPosition.x-(along+3350.));
          shade=mix(vec3(1.07,.56,.088),shade,smoothstep(-3.,3.,facing));
        }
        if(abs(abs(along)-1328.429)<.05&&side<22.){
          float entering=sign(along)*(cameraPosition.x-(along+3350.));
          shade=mix(vec3(1.06,.045,.018),shade,smoothstep(-2.,2.,entering));
        }
        if(abs(along)>1330.&&side<17.){
          float fromEnd=sign(along)*(cameraPosition.x-(along+3350.));
          shade*=.06+.94*smoothstep(-2.,2.,fromEnd);
        }
        signalCol=shade*(.084+1.871*airportDusk)*decay*(1.-.633*smoothstep(780.,2130.,d));
        v.z+=.084;
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp((5.72+lampSize*764./max(22.,d))*pixelsAir,3.48,49.);
      }`,
      fragmentShader:`varying vec3 signalCol;
      void main(){vec2 a=(gl_PointCoord-.5)*2.;float d=dot(a,a);
        gl_FragColor=vec4(signalCol,(exp(-12.7*d)+.225*exp(-4.4*d))*(1.-smoothstep(.52,1.,d)));}`
    });
    const o=new T.Points(g,mat);o.name='云贝 · 进近灯与泊位标识';o.renderOrder=9;
    o.onBeforeRender=r=>{px.value=clamp((r.getRenderTarget()?.height||r.domElement.height)/970,.631,2.39)};
    root.add(o)
 }
 printed();atrium();plaza();tower();cabin();fitOut();airfieldDetails();fieldLighting();trim.end();lattice.end();frameKit.end();
 const hall=point('airportHall','双莓国际机场',0,H,-15.776,0,'沿地面蓝线直走就是 1 号门。大厅两侧有行李站和出发层电梯。',info);
 const gate=point('airportGate','双莓机场 · 1 号登机口',0,H,-142,0,'TB 108 环岛观光航班。走向机坪，按互动键登机。',()=>{
   if(typeof AirTour10!=='undefined'&&typeof AirTour10.board==='function')AirTour10.board();
   else boardMenu()
 });
 const lounge=point('airportLounge','双莓机场 · 出发层',0,U,-48,0,'两翼设有餐厅和礼品柜，北端观景廊面朝机坪。',boardMenu);
 partial9.airConcourse104?.build({root,X,H,U,flight,boardMenu,info,suspension,terminalAt,lamps});
 for(const q of batches.values())q.end();
 batches.clear();nursery.finish();flora.finish();beacons();frame.copy(saved);
 detailCallbacks.push((camera,q,full)=>{
   const p=camera.position;
   const dx=max(0,abs(p.x-3350)-1415),dz=max(0,abs(p.z+174)-301);
   root.visible=dx*dx+dz*dz<4230*4230||p.y>432;
   if(!root.visible)return;
   if(abs(p.x-X)<110&&abs(p.z+31.109)<95&&p.y<84){
      const range=q===0?7.9:q===1?10.6:14.7;
      for(const piece of pieces){
         const v=piece.bag.position;
         const d2=(p.x-X-v.x)**2+(p.z-v.z)**2+(p.y-v.y)**2;
         piece.full.visible=d2<range*range;
         piece.low.visible=!piece.full.visible;
         piece.shadow.visible=d2<25*25
      }
   }
   const dusk=night.value;
   ribbon.color.setScalar(.741+1.885*dusk);
   pearlLED.color.setScalar(.624+1.014*dusk);
   enamel.color.setScalar(.956-.612*dusk);
   soft.emissiveIntensity=.118+dusk*1.926;
   light.emissiveIntensity=.163+night.value*1.633;
 });
 game.tick(t=>{
   if(!root.visible)return;
   if(abs(P.x-X)<168&&abs(P.z+31.109)<138&&P.y<36)for(let o of belts)o.set(t);
   if(abs(P.x-X)<515&&abs(P.z+91)<498)for(let f of moving)f(t)
 });
 return {root,plan,marks,hall,gate,lounge,actions:spots10,doors,lifts:liftStops,runway:roads[0],surfaces:roads,seats,belts,paved,thresholds,treeHeight}
})();
