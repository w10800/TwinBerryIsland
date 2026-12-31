// The regional centres use the island survey. All dimensions are metres.
// Coordinates increase southward. A shop's local +Z always faces the public way.
function neighbourhoodPlan10(ground,coastline,customs){
 const {round,floor,min,max,hypot,abs,cos,sin,PI}=Math;
 const ST=4.56,FH=3.84;
 const range=[0,36,31,22,14,39,12,7,13];
 const tones=[0,'港蓝','雾银','湖蓝','砖木','靛青','砂岩','松柏','秋铜'];
 const storeNames=['烘焙咖啡','花艺工作室','印书局','社区超市','户外装备','影像实验室','海味食堂','林间茶室'];
 const styleNames=['屿光','海风','中央','南湾','山色','向海','潮汐','初霁','朝露','新岸','溪边','山雀','玻璃海','见山','落照','浮云','杉林','渡口','云梯','雨声','沐风','微波','叶间','浅草'];
 const result=[],all=[];
 const isFlat=(x,z,y)=>abs(ground(x,z)-y)<.027&&coastline(x,z)<-12;
 for(let [k,item] of customs.entries()){
   const [key,name,x,z,w,d,style,rise]=item,y=rise+1.622;
   const dense=style===1||style===2||style===3||style===5;
   const hill=style===7,beach=style===6;
   const sx=dense?84:hill?102:92,sz=dense?74:hill?94:82;
   const streets=[],buildings=[],plots=[],alleys=[],parks=[],trees=[],lights=[];
   let seed=0x86561^Math.imul(31218,k+28);
   const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
   const q={key,index:k,name,x,z,w,d,y,G:y+.112,F:y+.232,theme:tones[style],style,sx,sz,dense,streetRadius:.79,streets,buildings,plots,alleys,parks,trees,lights};
   result.push(q);
   const width=(h,i)=>i===0?20:dense?14.6:13.1;
   const roadEnd=(h,i)=>{
     const half=h?w:d,across=h?d:w;
     const r=(i*(h?sz:sx))/across;
     if(abs(r)>.729)return 0;
     return i===0?half*.79:half*Math.sqrt(.812**2-r*r)
   };
   for(let h of [true,false]){
      const step=h?sz:sx;
      for(let j=-6;j<=6;j++){
        let span=roadEnd(h,j);if(span<=30)continue;
        let u=x+(h?0:j*step),v=z+(h?j*step:0);
        const spanAt=(s,edge)=>isFlat(u+(h?s:edge),v+(h?edge:s),y);
        let signs=[-span,span];
        for(let i of [0,1]){
           let end=signs[i];
           while(abs(end)>2&&(!spanAt(end,10.8)||!spanAt(end,-10.8)))end+=i?-2:2;
           signs[i]=end
        }
        if(signs[1]-signs[0]<32)continue;
        const r={orientation:h,j,width:width(h,j),cross:h?v:u,a:signs[0]+(h?u:v),b:signs[1]+(h?u:v)};
        streets.push(r)
      }
   }
   for(let i=-7;i<=6;i++)for(let j=-6;j<=5;j++){
      const ax=x+sx*(i+.5),az=z+sz*(j+.5);
      if(((ax-x)/w)**2+((az-z)/d)**2>.886**2)continue;
      // Retail strips flank a central shaded courtyard. In quieter
      // neighbourhoods a group of kiosks gives way to a garden or square.
      const garden=(i*13+j*5+k+348)%7===0;
      const courtyard=rnd()<.073;
      let passage=0;
      for(let north of [-1,1])for(let side of [-1,1]){
         const sx0=x+sx*(i+(.5+.5*side)),sz0=z+sz*(j+(.5+.5*north));
         const horiz=abs(sx0-x)<.001?false:abs(sz0-z)<.001||rnd()>.314;
         const street=streets.find(r=>r.orientation===horiz&&abs(r.cross-(horiz?sz0:sx0))<.001);
         if(!street)continue;
         const offset=(dense?22.24:24.41)+rnd()*(dense?2.51:6.88);
         const bx=sx0-side*(horiz?(dense?25:28.66):offset);
         const bz=sz0-north*(horiz?offset:(dense?23.37:25.48));
         const orientation=horiz?(north===1?0:PI):(side===1?PI/2:-PI/2);
         const u=horiz?bx:bz;
         if(u<street.a+12.4||u>street.b-12.4)continue;
         const R=hypot((bx-x)/w,(bz-z)/d);
         if(R>.836)continue;
         if(![[0,0],[-13,-13],[-13,13],[13,-13],[13,13]].every(([u,v])=>isFlat(bx+u,bz+v,y)))continue;
         const dist=offset-street.width*.5;
         const lead={x:bx,z:bz,c:round(cos(orientation)),s:round(sin(orientation)),a:orientation,dist};
         const skip=R>.333&&(courtyard||garden&&north===1||rnd()<(dense?.098:hill?.48:beach?.34:.21));
         if(skip){
            parks.push({...lead,kind:(k+parks.length)%6,h:rnd()});
            continue
         }
         let fade=1-min(1,(R+.05)/.97)**1.75;
         const accent=abs(i+.5)<.7&&abs(j+.5)<.7;
         const peak=accent&&side===-1&&north===1&&i===0&&j===-1;
         let n=peak?range[style]:round(1.25+(.093+rnd()**1.736*.877)*range[style]*(.283+.717*fade));
         if(hill||style===4) n=min(n,hill?6:9);
         if(beach&&R>.49)n=min(n,5);
         if(rnd()<.23&&!peak)n=min(n,4);
         if(peak&&key==='river')n=42;
         if(peak&&key==='step')n=34;
         n=max(2,n);
         const variant=round(rnd()*21+3*k+4*i+2*j+155);
         const r=buildings.length;
         const kind=peak?[0,5,6,5,4,2,0,7,1][style]:(r*5+k)%8;
         const roof=variant%4;
         const shape=n>14?(peak?style%3:variant%4):n<=4&&style!==5?(variant%2?4:5):variant%4;
         const level=Array.from({length:n+1},(_,j)=>j===0?q.F:q.F+ST+(j-1)*FH);
         const name=styleNames[(r*11+k*7+variant)%styleNames.length]+storeNames[kind];
         const b={...lead,town:q,index:all.length,no:r+1,shape,kind,variant,name,peak,h:level[n]-q.F,F:q.F,roof,n,level};
         b.at=(x,z,y=b.F)=>({x:b.x+x*b.c+z*b.s,z:b.z-x*b.s+z*b.c,y});
         b.seat=b.at(-5.53,5.31);b.entry=b.at(0,10.28,q.G+.018);
         b.lift=b.at(5.3,-4.63);
         b.near=(x,z)=>abs(x-b.x)<(b.c?10.7:8.92)&&abs(z-b.z)<(b.s?10.7:8.92);
         buildings.push(b);all.push(b);passage++
      }
   }
   // Lay out street trees and lamps after assigning all public entrances.
   const rows=streets;
   for(let v of rows){
     const h=v.orientation;
     for(let s of [-1,1]){
       let series=0;
       for(let d=v.a+7.48;d<v.b-3;d+=9.73+rnd()*2.58,series++){
         const offset=v.cross+s*(v.width*.5-1.041);
         const bx=h?d:offset,bz=h?offset:d;
         if(rows.some(p=>p.orientation!==h&&abs(p.cross-d)<p.width*.5+3.72))continue;
         if(buildings.some(b=>abs((b.x-bx)*b.c-(b.z-bz)*b.s)<2.718&&abs((b.x-bx)*b.s+(b.z-bz)*b.c)<36))continue;
         if(!isFlat(bx,bz,y))continue;
         if(series%3===2)lights.push([bx,bz,h?0:1,s]);
         else trees.push([bx,bz,7.3+rnd()*6.811,style===1||style===6?1:0])
       }
     }
   }
   q.hero=buildings.find(b=>b.peak)||buildings.reduce((v,b)=>b.h>v.h?b:v,buildings[0]);
   q.byShop=Array.from({length:8},(_,i)=>buildings.filter(b=>b.kind===i).sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z)));
 }
 return {towns:result,lots:all,ST,FH,storeNames}
}

// Blue Reef is supported on marine caissons. Its surface stays outside the
// natural coastline mask. The protected harbour remains open to small craft.
function blueReefPlan10(plan){
 const {ST,FH,storeNames}=plan;
 const q={
   key:'blueReef',name:'蓝礁湾',marine:true,theme:'南岸海上商圈',style:2,
   index:28,x:2440,z:1968,w:222,d:213,y:3.87,G:3.982,F:4.102,dense:true,
   buildings:[],streets:[],parks:[],trees:[],lights:[]
 };
 const rows=[
    // x,z,orientation (radians in quarter turns),floor count,shop,form
    [2269,1946,0,6,2,1],[2334,1946,0,14,0,2],[2397,1946,0,8,6,3],
    [2483,1946,0,9,1,1],[2546,1946,0,16,5,0],[2611,1946,0,5,3,3],
    [2272,1993,2,8,7,2],[2326,1993,2,10,1,5],[2388,1993,2,6,4,3],
    [2492,1993,2,5,0,1],[2554,1993,2,13,2,0],[2608,1993,2,5,6,2],
    [2356,2054,1,38,5,1],[2524,2054,-1,33,4,1],
    [2272,2054,1,15,7,3],[2608,2054,-1,20,0,0],
    [2284,2110,2,5,2,4],[2347,2110,2,9,1,0],[2533,2110,2,7,4,3],[2596,2110,2,6,6,4]
 ];
 const identities=['潮墨','礁岸','弯月','银海','银河','水岸','蓝檐','晨雾','海浪','橙湾','一页','海钓码头','西塔 · 海洋','东塔 · 晴浪','白帆','双星','银鸥','薄荷','长风','火山'];
 for(let [idx,row] of rows.entries()){
    const [x,z,r,n,kind,shape]=row,a=r*Math.PI/2,c=Math.round(Math.cos(a)),s=Math.round(Math.sin(a));
    const level=Array.from({length:n+1},(_,i)=>!i?q.F:q.F+ST+(i-1)*FH);
    const b={x,z,c,s,a,dist:14,town:q,index:plan.lots.length+idx,no:idx+1,shape,kind,variant:181+idx,
       peak:idx===12||idx===13,name:identities[idx]+storeNames[kind],F:q.F,n,level,roof:idx%4,h:level[n]-q.F};
    if(b.peak)b.bridgeLevel=24;
    b.at=(u,v,y=b.F)=>({x:x+c*u+s*v,z:z-s*u+c*v,y});
    b.entry=b.at(0,10.27,q.G+.018);b.lift=b.at(5.3,-4.63);b.seat=b.at(-5.53,5.31);
    b.near=(u,v)=>Math.abs(u-x)<(c?10.7:8.92)&&Math.abs(v-z)<(s?10.7:8.92);
    q.buildings.push(b)
 }
 q.hero=q.buildings[12];
 q.byShop=storeNames.map((_,k)=>q.buildings.filter(b=>b.kind===k));
 function avenue(h,c,a,b,w){q.streets.push({j:1,orientation:h,cross:c,a,b,width:w})}
 avenue(true,1968,2253,2627,12);
 for(let s of [-1,1]){
   const x=q.x+s*125;
   avenue(false,x,1976,2128,11.4);
   avenue(true,2083,x-61,x+61,11.6);
   for(let i=0;i<=10;i++)for(let j of [-1,1]){
     let z=1984+i*12;
     if(Math.abs(z-2083)<10)continue;
     const X=x+9.82*j;
     if(q.buildings.some(b=>Math.abs(b.x-X)<15.03&&Math.abs(b.z-z)<14.26))continue;
     q.trees.push([X,z,7.7+1.86*Math.cos(i+1.415*j),1])
   }
   for(let z of [2022,2101])q.lights.push([x+s*6.63,z,1,s]);
   for(let z of [2036,2074])q.parks.push({kind:z===2036?1:0,x:x-25*s,z})
 }
 for(let j=0;j<36;j++){
   let x=2256+j*10.56;
   for(let k of [-1,1]){
      if(Math.abs(x-2440)<17.52||Math.abs(x-2315)<13.6||Math.abs(x-2565)<13.6)continue;
      if(q.buildings.some(b=>Math.abs(b.x-x)<4.64))continue;
      q.trees.push([x,1968+8.61*k,9.07+1.85*Math.sin(x),1])
   }
   if(j%3===0)q.lights.push([x,1968-6.75,0,-1])
 }
 return q
}

// Street façades. Vertices carry the number of bays and the actual floor
// height. Glazing, reveals and louvers have different responses at dusk.
function streetFace10(visibleRooms=Array.from({length:4},()=>new T.Vector4(-3,0,0,-3))){
 const m=new T.MeshPhongMaterial({vertexColors:true,shininess:28,specular:0x313342,side:T.FrontSide});
 m.customProgramCacheKey=()=> 'streetwall-09-arcade';
 m.name='城区 · 石材、遮阳肋与中空玻璃';
 m.userData.islandLight=true;
 m.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,{sun100:solar9,dusk100:nightMix,mid100:midnight9,grain100:{value:lut},roomFloorsTF:{value:visibleRooms}});
   const io='varying vec2 window100;\nvarying vec3 tint100;\nvarying vec3 outside100;\n';
   sh.vertexShader='attribute vec3 zone100;\n'+io+sh.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     window100=uv;tint100=zone100;outside100=(modelMatrix*vec4(position,1.)).xyz;
   `);
   sh.fragmentShader=io+`
     uniform vec3 sun100;uniform float dusk100,mid100;uniform sampler2D grain100;uniform vec4 roomFloorsTF[4];
     float streetNoise(vec2 pos){
        vec3 f=fract(pos.xyx*vec3(.1031,.1103,.0973));
        f+=dot(f,f.yzx+33.33);return fract((f.x+f.y)*f.z);
     }
     float streetIn(float p,float lo,float hi,float a){
        return smoothstep(lo-a,lo+a,p)*(1.-smoothstep(hi-a,hi+a,p));
     }
   `+sh.fragmentShader.replace('#include <opaque_fragment>',`
     float kind100=tint100.x;
     float reveal100=step(15.5,kind100)*(1.-smoothstep(116.,134.,length(vViewPosition)));
     if(kind100>15.5)kind100-=16.;
     vec2 fw100=clamp(.58*fwidth(window100),vec2(.0015),vec2(.228));
     vec2 cell100=floor(window100);
     vec2 local100=fract(window100);
     if(kind100>=0.){
       float distance100=length(vViewPosition);
       if(kind100>8.5&&distance100<43.){
          float groundFloorTF=cameraPosition.y-outside100.y+window100.y*4.56;
          if(tint100.x<16.||(groundFloorTF<27.969&&groundFloorTF> -4.98))discard;
       }else if(tint100.x>15.5&&distance100<48.){
          for(int floorTF=0;floorTF<4;floorTF++){
             vec4 loadedTF=roomFloorsTF[floorTF];
             vec2 keyErrorTF=abs(tint100.yz-loadedTF.xw);
             if(max(keyErrorTF.x,keyErrorTF.y)<.000566&&outside100.y>=loadedTF.y&&outside100.y<loadedTF.z)discard;
          }
       }
       float floor100=local100.y;
       float across100=local100.x;
       float phase100=tint100.y;
       float room100=streetNoise(cell100+phase100*34.47);
       float suite100=streetNoise(floor(cell100*vec2(.5,1.))+phase100*64.63);
       float day100=1.-mid100;
       float s100=tint100.z;
       float detail100=1.-smoothstep(111.,710.,distance100);
       vec3 view100=normalize(cameraPosition-outside100);
       vec3 n100=inverseTransformDirection(normal,viewMatrix);
       vec3 axis100=vec3(n100.z,0.,-n100.x);
       float dot100=max(.126,abs(dot(view100,n100)));
       vec3 reflected100=reflect(-view100,n100);
       vec2 halo100=vec2(atan(reflected100.z,reflected100.x)*.709+.157,reflected100.y*2.81);
       vec3 strata100=texture2D(grain100,halo100*.414+.047*phase100).rgb;
       float hill100=smoothstep(.027,.127,reflected100.y+.032-.087*strata100.g);
       vec3 sky100=mix(vec3(.49,.728,.811),vec3(.159,.416,.691),smoothstep(.023,.61,reflected100.y));
       sky100=mix(sky100,vec3(.867,.909,.921),smoothstep(.486,.677,strata100.r+.038*strata100.b));
       sky100=mix(sky100,vec3(.758,.364,.287)+.26*strata100.g,dusk100*.86);
       sky100=mix(sky100,vec3(.026,.047,.094),mid100*.98);
       float band100=floor(halo100.x*45.);
       float hi100=streetNoise(vec2(band100,.86))*.167+.024;
       vec3 wall100=mix(vec3(.024,.059,.062),vec3(.083,.151,.179),smoothstep(-.38,.02,reflected100.y));
       wall100=mix(wall100,vec3(.096,.169,.217)*(.38+strata100.x),step(.0,reflected100.y));
       vec3 haze100=mix(wall100*mix(.221,1.,day100),sky100,hill100*smoothstep(hi100-.014,hi100+.028,reflected100.y));
       float shine100=pow(max(0.,dot(reflected100,sun100)),104.)*day100;
       float u100=abs(across100-.5)*2.;
       float opaque100=kind100<1.5?.059:kind100<2.5?.172:kind100<3.5?.051:kind100<4.5?.201:.276;
       if(kind100>1.5&&kind100<2.5&&mod(cell100.x,3.)==0.)opaque100+=.107;
       if(kind100>.49&&kind100<1.51)opaque100=.022;
       float edge100=max(.025,opaque100*.236);
       float sill100=kind100<1.5?.133:kind100>3.5?.214:.157;
       float pane100=streetIn(across100,opaque100,1.-opaque100,fw100.x)*
         streetIn(floor100,sill100,.932,fw100.y);
       // On ordinary buildings nearby the reveals, posts, casements
       // and light shelves are real. Keep the pane behind them unprinted.
       pane100=mix(pane100,1.,reveal100);
       float mull100=streetIn(across100,.481,.513,fw100.x)*detail100*(1.-reveal100);
       float shadow100=mix(.248*streetIn(floor100,.816,.937,fw100.y),
         .228*smoothstep(.568,.897,floor100),reveal100);
       float frame100=streetIn(floor100,.929,.976,fw100.y)+streetIn(floor100,sill100-.027,sill100,fw100.y);
       float slat100=1.-(.146+.046*s100)*smoothstep(.916,1.,u100)*detail100;
       vec3 skin100=outgoingLight;
       skin100*=slat100*(1.-.196*streetIn(floor100,.023,.114,fw100.y));
       skin100+=diffuseColor.rgb*(.096*day100+.007+frame100*.117*day100);
       if(kind100>1.5&&kind100<4.5){
          float rib100=fract(across100*7.);
          skin100*=1.-.27*detail100*streetIn(rib100,.11,.259,fw100.x*3.);
       }
       // A recessed, slightly tinted room behind the reflecting pane.
       vec2 ray100=vec2(dot(axis100,view100),view100.y)/dot100;
       float along100=across100-.166*ray100.x;
       float height100=floor100-.092*ray100.y;
       float roller100=step(suite100,.43)*streetIn(floor100,.41+.89*room100,.97,.016);
       float curtain100=step(.602,suite100)*(1.-streetIn(along100,.24,.74,.07));
       vec3 cavity100=mix(vec3(.023,.064,.091),vec3(.076,.157,.182),.68*room100+.32*s100);
       cavity100*=.56+.44*day100;
       cavity100+=vec3(.112,.094,.076)*day100*(roller100+curtain100)*(.71+.29*sin(51.*along100));
       cavity100*=.663+.337*streetIn(along100,.08,.92,.099)*streetIn(height100,.1,.933,.129);
       float lamp100=smoothstep(.49,.825,suite100+.157*room100)*dusk100;
       vec3 glow100=mix(vec3(1.,.518,.206),vec3(.518,.838,1.),step(.724,room100));
       cavity100+=glow100*lamp100*(.227+.207*room100+.423*streetIn(height100,.71,.788,.03));
       vec3 paneColour100=mix(cavity100,haze100,.228+.394*pow(1.-dot100,1.821)+.133*hill100);
       paneColour100+=vec3(1.,.861,.654)*shine100*.449;
       paneColour100*=mix(vec3(.79,.975,1.04),vec3(1.052,.963,.841),s100*.687);
       if(reveal100>.001){
          // Brighter sky at grazing angles. In a lit room a recess
          // catches a narrow horizontal bounce from the ceiling.
          float fresnel100=pow(1.-dot100,2.18);
          vec3 bounce100=glow100*lamp100*(.095+.119*streetIn(height100,.694,.767,.043));
          // Organic, continuous canopy line. A close street window
          // should not mirror the stepped silhouette used on the skyline.
          vec2 envUVTF=vec2(halo100.x*.612,halo100.y*.497)+.0017*outside100.xz;
          vec3 greenTF=texture2D(grain100,envUVTF).rgb;
          vec3 twigTF=texture2D(grain100,envUVTF*7.041).rgb;
          float canopyTF=smoothstep(-.048,.066,reflected100.y-.083+
             .318*(greenTF.g-.49)+.113*(twigTF.r-.496));
          vec3 leavesTF=mix(vec3(.017,.039,.049),vec3(.068,.132,.095),greenTF.g);
          leavesTF*=(.677+.697*twigTF.g)*(.257+.74*day100);
          vec3 environmentTF=mix(leavesTF,sky100*vec3(.433,.509,.586),canopyTF);
          // Venetian blinds sit behind the glass when no actual room
          // is loaded. The depth ray shifts their shadow with the view.
          float suiteTF=streetNoise(vec2(floor(window100.y),phase100*17.133));
          float blindsTF=fract(height100*31.574+.009*ray100.x);
          float coverTF=smoothstep(.289,.732,suiteTF);
          float shadeTF=smoothstep(.864-.521*coverTF,.884-.521*coverTF,height100);
          float slitTF=streetIn(blindsTF,.104,.573,clamp(fw100.y*22.,.043,.384));
          vec3 linenTF=mix(vec3(.116,.147,.137),vec3(.364,.317,.252),suite100);
          vec3 roomTF=mix(vec3(.032,.045,.059),vec3(.117,.099,.082),suiteTF*.371);
          roomTF+=linenTF*shadeTF*(.276+.593*slitTF)*(.39+.611*coverTF);
          vec3 inside100=mix(cavity100+bounce100,roomTF+.293*cavity100,day100*.891);
          float water100=clamp(.16+.264*day100+.319*fresnel100+.073*hill100,.148,.799);
          vec3 viewPane100=mix(inside100,environmentTF,water100);
          viewPane100+=vec3(1.,.926,.836)*shine100*.46;
          paneColour100=mix(paneColour100,viewPane100,reveal100);
       }
       paneColour100*=1.-shadow100-.27*mull100-.121*(1.-reveal100)*streetIn(floor100,.304,.327,fw100.y);
       vec3 finish100=mix(skin100,paneColour100,pane100);
       if(kind100>.79&&kind100<1.5)finish100+=glow100*dusk100*.428*streetIn(floor100,.029,.05,fw100.y);
       outgoingLight=mix(finish100,.32*skin100+.68*paneColour100,smoothstep(.144,.32,max(fw100.x,fw100.y)));
     }else if(kind100< -1.5){
       vec2 street100=outside100.xz*.471;
       vec3 cloud100=texture2D(grain100,street100*.087).rgb;
       float lines100=smoothstep(.466,.503,max(abs(fract(street100)-.5).x,abs(fract(street100)-.5).y));
       float focus100=1.-smoothstep(17.,73.,length(vViewPosition));
       outgoingLight*=mix(.918,1.107,cloud100.g)-lines100*.113*focus100;
       outgoingLight+=diffuseColor.rgb*.067*dusk100;
       if(kind100< -2.5&&focus100>.0){
          vec2 stoneUv100=(kind100< -3.5?outside100.zx:outside100.xz)/vec2(.92,.473);
          stoneUv100.x+=mod(floor(stoneUv100.y),2.)*.5;
          vec2 end100=abs(fract(stoneUv100)-.5);
          vec2 bevel100=smoothstep(vec2(.486,.478),vec2(.502),end100);
          float stoneNoise100=streetNoise(floor(stoneUv100));
          float slit100=max(bevel100.x,bevel100.y);
          float mineral100=texture2D(grain100,outside100.xz*.344).r;
          float light100=.974+.077*(stoneNoise100-.5)+.141*(mineral100-.5);
          float grout100=.286*slit100*(1.-smoothstep(7.,32.,length(vViewPosition)));
          outgoingLight*=mix(1.,light100-grout100,focus100);
       }
     }else if(tint100.y>.5){
       outgoingLight+=diffuseColor.rgb*dusk100*.513;
     }
     #include <opaque_fragment>`)
 };
 return m
}
// Every city quad uses the same AC diagonal. Share only immutable index
// bytes, with independent per-mesh attributes and exact count for ray casts.
const streetIndex10=(()=>{
 let small=null,large=null;
 return n=>{
    const wide=n>=16384;
    let table=wide?large:small;
    if(!table||table.length<6*n){
       const capacity=wide?Math.max(n,32768,table?table.length/3:0):16383;
       table=wide?new Uint32Array(capacity*6):new Uint16Array(capacity*6);
       for(let j=0,v=0;j<table.length;j+=6,v+=4){
          table[j]=v;table[j+1]=v+1;table[j+2]=v+2;
          table[j+3]=v;table[j+4]=v+2;table[j+5]=v+3
       }
       if(wide)large=table;else small=table
    }
    return new T.BufferAttribute(table.subarray(0,n*6),1)
 }
})();
function streetKit10(parent,mat,name,shadow=false){
 // Keep one flat normal, colour and facade descriptor per face while
 // surveying. A fixed page has no spare JS array capacity to retain.
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),ink=new T.Color();
 const page=512;
 let chunks=[],batch=null,faces=0,bytes=true,shorts=true,finished=false;
 function face(A,B,C,D,colour,style=-1,across=1,up=1,phase=0,shade=0,start=0){
   b.fromArray(B).sub(a.fromArray(A)).cross(c.fromArray(C).sub(a)).normalize();
   if(!b.lengthSq())return;
   const j=faces%page;
   if(!j){
      batch={p:new Float32Array(page*12),n:new Int8Array(page*3),rgb:new Uint8Array(page*3),
             spec:new Float32Array(page*6)};
      chunks.push(batch)
   }
   const {p,n,rgb,spec}=batch,k=j*12,t=j*3,r=j*6;
   p[k]=A[0];p[k+1]=A[1];p[k+2]=A[2];p[k+3]=B[0];p[k+4]=B[1];p[k+5]=B[2];
   p[k+6]=C[0];p[k+7]=C[1];p[k+8]=C[2];p[k+9]=D[0];p[k+10]=D[1];p[k+11]=D[2];
   ink.set(colour);
   rgb[t]=Math.round(ink.r*255);rgb[t+1]=Math.round(ink.g*255);rgb[t+2]=Math.round(ink.b*255);
   n[t]=Math.round(b.x*127);n[t+1]=Math.round(b.y*127);n[t+2]=Math.round(b.z*127);
   spec[r]=style;spec[r+1]=phase;spec[r+2]=shade;
   spec[r+3]=across;spec[r+4]=start;spec[r+5]=start+up;
   if(shorts){
      const x=spec[r+3],y=spec[r+4],z=spec[r+5];
      if(x!==(x&65535)||y!==(y&65535)||z!==(z&65535))bytes=shorts=false;
      else if(x>255||y>255||z>255)bytes=false
   }
   faces++
 }

 function horizontal(x,y,z,w,d,colour,k=-1,light=0){
   w*=.5;d*=.5;
   face([x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d],[x-w,y,z-d],colour,k,1,1,light)
 }
 function box(x,y,z,w,h,d,colour,k=-1,light=0){
   let line=[[-w/2,d/2],[w/2,d/2],[w/2,-d/2],[-w/2,-d/2]];
   for(let j=0;j<4;j++){
      const [u,v]=line[j],[a,b]=line[(j+1)%4];
      face([x+u,y,z+v],[x+a,y,z+b],[x+a,y+h,z+b],[x+u,y+h,z+v],colour,k,1,1,light)
   }
   horizontal(x,y+h,z,w,d,colour,k,light)
 }
 function end(){
    if(!faces||finished)return null;
    finished=true;
    const g=new T.BufferGeometry(),count=faces*4;
    const half=count>=140&&ren.capabilities.isWebGL2&&T.DataUtils?.toHalfFloat;
    const p=new Float32Array(count*3),normal=new Int8Array(count*3),rgb=new Uint8Array(count*3);
    const uv=bytes?new Uint8Array(count*2):shorts?new Uint16Array(count*2):new Float32Array(count*2);
    // Allocate by count, not by passing a typed array to a copying constructor.
    const type=half?new T.Float16BufferAttribute(count*3,3):new T.BufferAttribute(new Float32Array(count*3),3);
    const zones=type.array;
    for(let i=0,face=0;face<faces;i++){
       const part=chunks[i],qty=Math.min(page,faces-face),n=part.n,c=part.rgb,s=part.spec;
       p.set(qty===page?part.p:part.p.subarray(0,qty*12),face*12);
       for(let j=0;j<qty;j++,face++){
          const from=j*3,to=face*12,at=j*6,m=face*8;
          const v=half?half(s[at]):s[at],a=half?half(s[at+1]):s[at+1],d=half?half(s[at+2]):s[at+2];
          for(let e=to;e<to+12;e+=3){
             normal[e]=n[from];normal[e+1]=n[from+1];normal[e+2]=n[from+2];
             rgb[e]=c[from];rgb[e+1]=c[from+1];rgb[e+2]=c[from+2];
             zones[e]=v;zones[e+1]=a;zones[e+2]=d
          }
          uv[m+1]=uv[m+3]=s[at+4];uv[m+2]=uv[m+4]=s[at+3];uv[m+5]=uv[m+7]=s[at+5]
       }
       chunks[i]=null
    }
    // Some city surveys keep callbacks from this scope. Do not leave
    // any materialisation scratch space reachable through a callback.
    chunks=batch=null;
    g.setAttribute('position',new T.BufferAttribute(p,3));
    g.setAttribute('normal',new T.BufferAttribute(normal,3,true));
    g.setAttribute('color',new T.BufferAttribute(rgb,3,true));
    g.setAttribute('uv',new T.BufferAttribute(uv,2));
    g.setAttribute('zone100',type);
    g.setIndex(streetIndex10(faces));g.computeBoundingSphere();
    const mesh=new T.Mesh(g,mat);mesh.name=name;
    mesh.receiveShadow=true;mesh.castShadow=shadow;
    parent.add(mesh);return mesh
 }
 return {face,horizontal,box,end}
}

const Boroughs10=(()=>{
 'use strict';
 const plan=GalleriaPlan10.plan(cityBlocks10(neighbourhoodPlan10(groundY,coast,Province.towns),groundY,coast));
 if(typeof TownWays10==='function')TownWays10(plan,groundY,coast);
 const terrain=gradeTowns10(plan);
 if(typeof jadeWestForm10==='function')jadeWestForm10(plan,terrain,groundY,coast);
 if(typeof landTiles!=='undefined')landTiles.userData.earthworks(terrain);
 const {towns,lots,ST,FH,storeNames}=plan;
 const reef=blueReefPlan10(plan),areas=[...towns,reef];
 const {group,model,hash,plain,oak,brushed,wool,shadedGlass}=R8;
 const {walnut,teal,brass,bronze,stone,pearl,sand,lamp,linen,lowE,ink}=Finish10;
 const root=group('双莓岛 · 城镇与海岸生活圈',scene);
 const streetWindows=TownFaces10(root,towns);
 const streetMat=streetFace10(streetWindows.rooms);
 const salons=Array.from({length:8},(_,k)=>Salons10.make(k));
 const blue=0x345e75,slate=0x293f51,white=0xf6f5ef,light=0xfee7af;
 const recipes=[
    [0xe5dcd5,0xaeccd4,0x46768c,0x7d9fa8],
    [0xe4eeeb,0x7996ae,0x63889c,0xc5d5d9],
    [0x95b4c2,0x698fa0,0xa5bfca,0xf1ede4],
    [0xd8d9d1,0x8ba2ae,0x964f37,0xaa8369],
    [0x456482,0x819eb2,0x4e8ba8,0xe9e7de],
    [0xefe6d5,0xc0b399,0xe2dcc9,0xe2c799],
    [0x9a896e,0xf5eedf,0x627668,0xae8564],
    [0xe4c2a4,0xcd925e,0xebe2d2,0x8d6655]
 ];
 const privateGlass=R8.phong('浅蓝釉 · 窗间',0xb9e1e6,95,0x612717,{transparent:true,opacity:.183,depthWrite:false,side:T.DoubleSide});
 const W=10.28,D=8.283,allRoads=[],heads=[],anchors=new Map();
 const palette=[0x55697f,0x557663,0x934d3d,0x356677,0x1c606a,0x284a75,0x774238,0x645647];
 const toWorld=(b,x,y,z)=>[b.x+b.c*x+b.s*z,y,b.z-b.s*x+b.c*z];
 const portrait=(b,u,v,w,d,lo,hi,id='wall',a=0)=>{
   block(b.x+b.c*u+b.s*v,b.z-b.s*u+b.c*v,w,d,(b.a+a)/rad,lo,hi,id)
 };
 const feature=(k,j)=>hash(317*k+31,19*j+27);
 const streetPaving=0xd6d6c9;
 const avenueGrey=0x566467;
 // All ground floors and roofs use the same fixed thresholds as the
 // detailed doorway meshes. Intermediate storeys are proper solid slabs.
 const armature=(b)=>{
    const {F,n,level:q}=b,roof=q[n],base=b.town.G;
    // The raised walk and the tiled forecourt have their own foot planes.
    portrait(b,0,0,24.456,20.38,base-.252,base+.018,'slab');
    const walk=(b.dist-8.474)*.5;
    portrait(b,0,walk+8.303,10.32,walk*2+.37,base-.252,base+.018,'slab');
    portrait(b,0,0,21.444,17.396,base-.372,F,'slab');
    for(let i=1;i<=n;i++)portrait(b,0,0,20.78,16.834,q[i]-.257,q[i],'slab');
    for(let k of [-1,1]){
       portrait(b,k*W,0,.337,D*2,F,roof,'outer');
       portrait(b,k*(W+2.08)*.5,D,W-2.08,.358,F,F+ST,'shopFront');
       portrait(b,k*W,0,.125,16.714,roof,roof+1.114,'parapet');
       portrait(b,0,k*D,20.685,.13,roof,roof+1.114,'parapet')
    }
    portrait(b,0,-D,W*2,.358,F,roof,'outer');
    if(b.bridgeLevel){
       let h=q[b.bridgeLevel];
       portrait(b,0,D,W*2,.358,F+3.456,h,'outer');
       portrait(b,0,D,W*2,.358,h+3.382,roof,'outer');
       for(let dir of [-1,1])portrait(b,dir*(W+2.19)*.5,D,W-2.19,.358,h,h+3.382,'outer')
    }else portrait(b,0,D,W*2,.358,F+3.456,roof,'outer');
    portrait(b,0,D+.774,12.51,2.071,F+3.465,F+3.672,'awning');
    portrait(b,5.3,-7.074,3.221,2.27,F,roof+3.136,'shaft');
    for(let a of salons[b.kind].boxes)portrait(b,a[0],a[1],a[2],a[3],F+a[4],F+a[5],a[6]);
    for(let a of upperShape)for(let i=1;i<n;i++){
       portrait(b,a[0],a[1],a[2],a[3],q[i],q[i]+a[4],a[5])
    }
    for(let a of terraceShape)portrait(b,a[0],a[1],a[2],a[3],roof,roof+a[4],a[5])
 };
 const upperShape=[
    [-6.81,1.04,3.93,4.98,1.9,'furnishing'],
    [5.73,2.43,4.89,2.344,1.33,'furnishing'],
    [-6.6,-5.459,4.24,1.05,2.446,'cabinet'],
    [1.115,-7.448,4.17,.779,1.58,'counter']
 ];
 const terraceShape=[
    [-5.68,1.662,5.77,1.078,.95,'bench'],
    [6.29,2.397,2.932,2.933,2.12,'grove'],
    [-5.03,-5.044,3.834,2.212,1.92,'grove']
 ];
 function districtAt(x,z,gap=0){
    if(abs(x)<889&&z> -1649&&z<368)return null;
    for(let a=0;a<areas.length;a++){
       const q=areas[a];
       if(abs(q.x-x)<=q.w+gap&&abs(q.z-z)<=q.d+gap)return q
    }
    return null
 }
 function lotAt(x,z,gap=0){
    const q=districtAt(x,z,gap);
    if(!q)return null;
    const a=q.cells.get(Math.floor(x/32)*1024+Math.floor(z/32));
    if(!a)return null;
    for(let b of a)if(abs(x-b.x)<(b.rx||(b.c?W:D))+gap&&abs(z-b.z)<(b.rz||(b.s?W:D))+gap)return b;
    return null
 }
 // Sheet, balustrade and repeating fins, behind the close-up shopfront.
 function skyline(q,b,mesh,past){
    const {c,s,F,n,shape,variant}=b,H=b.level[n];
    const family=recipes[q.style-1],tone=family[variant%4],cap=family[(variant+3)%4];
    const seed=feature(b.index,4),bronze=q.style>5?.722:.136;
    const pt=(x,y,z)=>[b.x+c*x+s*z,y,b.z-s*x+c*z];
    const part=(u,v,w,d,bottom,height,color,st=-1,lit=0)=>{
       mesh.box(b.x+c*u+s*v,bottom,b.z-s*u+c*v,c?w:d,height,c?d:w,color,st,lit)
    };
    const span=(x0,z0,x1,z1,y,T,hue,style,storeys=1)=>{
       const windows=max(1,Math.round(hypot(x0-x1,z0-z1)/(variant%3===2?2.487:1.982)));
       mesh.face(pt(x0,y,z0),pt(x1,y,z1),pt(x1,T,z1),pt(x0,T,z0),hue,style,windows,storeys,seed,bronze)
    };
    const core=F+ST;
    const base=F-.215;
    part(0,0,21.444,17.396,base,.214,0xc5b7a2,-2);
    for(let i of [-1,1]){
       span(i*W,i*D,i*W,-i*D,F,core,cap,3);
       if(i<0)span(-W,D,-2.08,D,F,core,tone,9);
       else span(2.08,D,W,D,F,core,tone,9)
    }
    span(W,-D,-W,-D,F,core,tone,2);
    span(-2.08,D,2.08,D,F+3.456,core,tone,-1);
    part(0,9.057,12.51,2.071,F+3.465,.207,palette[b.kind]);
    // Profiles are driven by the upper-floor plan rather than a billboard.
    const r=shape===0?1.275:shape===1?1.482:shape===2?.484:.111;
    const polygon=[[-W+r,D],[W-r,D],[W,D-r],[W,-D+r],[W-r,-D],[-W+r,-D],[-W,-D+r],[-W,D-r]];
    const ring=(level,height,w,d,colour,k=-1,light=0)=>{
       part(0,0,w,d,level,height,colour,k,light)
    };
    for(let i=0;i<8;i++){
       const p=polygon[i],e=polygon[(i+1)%8];
       if(!i&&b.bridgeLevel){
          const n=b.bridgeLevel,h=b.level[n];
          span(p[0],p[1],e[0],e[1],core,h,tone,shape,n-1);
          span(p[0],p[1],e[0],e[1],h+3.382,H,tone,shape,b.n-n-1);
          span(p[0],D,-2.19,D,h,h+3.382,pearl,1);
          span(2.19,D,e[0],D,h,h+3.382,pearl,1)
       }else span(p[0],p[1],e[0],e[1],core,H,i%2?cap:tone,i%2&&shape!==0?-1:shape,n-1)
    }
    ring(core-.201,b.bridgeLevel?.219:.201,21.24,16.963,cap);
    if(shape===1||shape===3){
       const a=shape===1?1:.487;
       for(let m of [-1,1])for(let k of [-1,1]){
          part(m*(W-.613),k*(D-.233),1.267,a,core-.121,b.h-ST+.816,cap);
       }
    }
    if(shape===0||n>8){
      let delta=shape===0?3:5;
      for(let i=1+delta;i<n;i+=delta){
        const k=(i-1)/(n-1);
        ring(b.level[i]-.23,.226,21.247+.84*sin(PI*k),17.443+.44*cos(PI*k),pearl)
      }
    }
    ring(H-.239,.238,W*2+.784,D*2+.782,pearl);
    part(5.3,-7.074,3.221,2.27,H,3.136,tone);
    part(5.3,-7.074,3.366,2.374,H+3.06,.076,cap);
    for(let j of [-1,1]){
       part(j*W,0,.111,16.57,H+1.023,.091,slate);
       part(0,j*D,20.59,.111,H+1.023,.091,slate)
    }
    TownRoofs10.build(b,past);
    // Soft contact around corners makes independent buildings read as
    // groups in an aerial survey. It shares the same surface as the plaza.
    const tileW=c?24.456:20.38,tileD=c?20.38:24.456;
    mesh.horizontal(b.x,q.G+.018,b.z,tileW,tileD,0xc0b6a7,-2);
    const half=(b.dist-8.474)*.5,mid=half+8.303;
    mesh.horizontal(b.x+s*mid,q.G+.018,b.z+c*mid,c?10.32:half*2+.37,c?half*2+.37:10.32,streetPaving,-2);
    const roofW=c?20.79:16.84,roofD=c?16.84:20.79;
    past.box(b.x,q.y-.549,b.z,roofW,b.h+1.036,roofD,tone,shape)
 }
 function pavements(q,kit,past){
   for(let r of q.streets){
      const {a,b,cross,orientation:h,width:w}=r,t=(a+b)/2,span=b-a;
      const dx=h?t:cross,dz=h?cross:t,width=h?span:w,depth=h?w:span;
      const top=q.G+(h?0:.0026);
      const bend=r.curves?.length||r.graded?r.bend:null;
      const run=(offset,wide,high,tone,A=a,B=b,target=kit)=>{
        const style=tone===streetPaving?(h?-3:-4):-2;
        if(bend){
          const p=r.points(A,B);
          const left=(d,k)=>{
             const v=cross+bend(d)+offset+k*wide/2;
             const level=r.grade(d)+top-q.G+high;
             return h?[d,level,v]:[v,level,d]
          };
          for(let i=1;i<p.length;i++){
             const a=p[i-1],b=p[i],v=h?1:-1;
             target.face(left(a,v),left(b,v),left(b,-v),left(a,-v),tone,style)
          }
          return
        }
        const x=h?(A+B)/2:cross+offset,z=h?cross+offset:(A+B)/2;
        target.horizontal(x,top+high,z,h?B-A:wide,h?wide:B-A,tone,style)
      };
      if(bend){
         const points=r.points(a,b),sheet=Skins10.create(0,0,0,.28);
         const edge=(d,k)=>h?[d,r.grade(d),cross+bend(d)+k*w/2]:[cross+bend(d)+k*w/2,r.grade(d),d];
         for(let i=1;i<points.length;i++){
            const l=points[i-1],t=points[i];
            sheet(edge(l,1),edge(t,1),edge(t,-1),edge(l,-1))
         }
      }else block(dx,dz,width,depth,0,q.y-.168,q.G,'slab');
      allRoads.push(r);
      if(q.marine){
         // On the pedestrian pier use blue-grey granite with bronze joints.
         past.horizontal(dx,top+.014,dz,width,depth,0x948c79);
         run(0,w,.006,0xb5a893);
         run(0,w-4.667,.013,0x758b8d);
         for(const side of [-1,1]){
            run(side*(w*.5-2.218),.117,.023,0x95683e);
            run(side*(w*.5-.116),.221,.021,0x285971);
            run(side*(w*.5-2.481),.128,.024,0xe9d49d)
         }
         for(let p=a+3;p<b;p+=5.12)run(0,w-.47,.027,0x887968,p,p+.052);
         continue
      }
   }
   if(!q.marine)SlowStreets10.draw(q,kit,past)
 }
 // Optional upper-floor fitout. Do not intercept marine courts or home access.
 const studio104=typeof TowerKits104==='undefined'?null:TowerKits104;
 // Room extensions are anchored to the published survey, never to a
 // door's position in a filtered street array. No new parcel or road.
 const annex104=(()=>{
    const {group,model,hash,plain,brushed,luminous:lit}=R8;
    const {round,spin,walnut,bronze,linen,lowE,lamp,stone}=Finish10;
    const ink=0x203943,plum=0x914936,cream=0xf4e9cd,birch=0xc29763,chestnut=0x895639,
       bay=0x477d89,leaf=0x507357,amber=0xd0a561,sand=0xc6b79d,cloud=0xdee4df,foam=0x8bbaba,
       zinc=0x637378,grass=0x86a067,orange=0xdc8949,both=[-1,1],tau=2*PI;
    const programs={
       knead:['面包工坊','翻拌面团','搅拌机','醒发盘','面包窑',0xb37948],
       bouquet:['配花室','试配花色','花材台','扎束架','瓶花',0x677c63],
       proof:['版画工坊','校对色版','手摇压机','纸样台','晾画架',0x425f79],
       weigh:['果蔬称量室','配平果篮','天平','果篮','砝码',0x4c7c6a],
       surf:['冲浪板工房','试换板型','修板架','板鳍','封边',0x386c82],
       macro:['微距实验室','观察样本','显微镜','载片','标本架',0x365774],
       cook:['蒸笼试菜间','开笼看菜','灶台','竹蒸笼','配菜',0xb85943],
       roast:['试茶间','试泡茶汤','茶盘','焙茶炉','茶盏',0x77664c],
       record:['唱片书房','观察唱机','唱盘','拾音臂','唱片套',0x625664],
       globe:['地理研究室','转动地球仪','地球仪','旅行图册','索引架',0x2b6571],
       clay:['拉坯间','试作陶器','转盘','修坯刀','釉样架',0xa26047],
       photo:['静物影棚','转动静物','灯箱','转台','取景架',0x44586e],
       pour:['手冲教室','观察萃取','手冲架','玻璃壶','咖啡杯',0x825941],
       seed:['育苗室','照料苗床','苗盘','水管','盆架',0x467359],
       weave:['织造间','试织花纹','梭机','织样','彩线架',0x836345],
       chart:['航海书房','辨认航标','灯塔','海图','罗盘',0x335d73]
    };
    const shops=['knead','bouquet','proof','weigh','surf','macro','cook','roast'];
    const salonsUp=[['record','globe','chart'],['globe','chart'],['clay','weave'],['photo'],['proof'],['pour','roast'],['seed','bouquet']];
    const wings=[null,'proof','weave','macro','photo','knead','seed'];
    const vestibules=['会谈角','录音间','珍藏阅览','休憩亭'];
    const views=['观街镜台','翻书茶座','临窗卡座','窗边植床'];
    const bayNames=['临窗读书廊','开敞吧台','编织艺廊','乐器角','陶瓷与茶','船木花台','博物展墙','香氛陈列','软包卡座','彩璃画廊','海图长桌','手作工位'];
    const held=new Map(),plans=new WeakMap(),roster=[];
    let eye=null,rank=0,playing=null;
    const region=(b,k)=>plans.get(b)?.[k];
    function register(b){
       const list=[];plans.set(b,list);
       for(let k=0;k<b.n;k++){
          if(studio104?.active(b,k))continue;
          const type=k?(b.variant+k-1)%7:-1,wing=SuiteLife10.get(b,k);
          const side=-Frontage10.nook(b,k).side;
          const seed=b.index*31+b.code*7+13*k;
          const room=k?salonsUp[type][seed%salonsUp[type].length]:null;
          let annex=k?(wing?null:wings[type]):shops[b.kind];
          if(annex===room)annex=room==='seed'?'macro':'clay';
          const r={id:'chamber-'+b.town.key+'-'+b.no+'-'+(k+1),b,k,type,side,seed,room,annex,depth:annex?clearDepth(b,side):0,home:!!wing?.plan.home,
             window:(b.no*13+k+b.form+Math.floor(seed/11))%4,lobby:(seed+b.kind*2)%4,y:b.level[k],actions:[],doors:[]};
          list[k]=r;roster.push(r);
          lay(r,null)
       }
    }
    function title(b,k){
       const r=region(b,k);if(!r||!k)return '';
       const original=tiers[r.type+1],added=programs[r.room][0];
       return (r.home?'居室 · ':'')+original+(original===added?'':'与'+added)
    }
    function subline(b,k){
       const r=region(b,k);
       if(!r)return '';
       if(!k)return '沿街商铺 · '+programs[r.annex][0];
       const side=r.annex?programs[r.annex][0]:r.home?'厨房与卧房':'茶水与洗衣';
       return [side,vestibules[r.lobby],views[r.window]].join(' · ')
    }
    function describe(){
       return roster.map(({id,b,k,home,room,annex,actions,doors,y,lobby,window})=>({
          id,town:b.town.key,address:b.no,floor:k+1,level:y,home,rooms:[room&&programs[room][0],annex&&programs[annex][0],k&&vestibules[lobby],k&&views[window]].filter(Boolean),
          doors:doors.map(v=>({...v})),actions:actions.map(({title,x,y,z})=>({title,x,y,z}))
       }))
    }
    function directory(){
       return lots.map(b=>{
          const q=b.town,org=studio104?.note(b),teams=new Set(),ward=q.id;
          const levels=b.level.map((y,k)=>{
             const office=studio104?.active(b,k),r=region(b,k),wing=SuiteLife10.get(b,k);
             const point={x:b.lift.x,y,z:b.lift.z,yaw:PI-b.a,pitch:-.074};
             const type=!k?'shop':k===b.n?'terrace':office?'office':wing?.plan.home?'suite':'public';
             const parts=[],details=[];
             let title=label(b,k);
             if(type==='terrace'){
                title='天空花园 · '+(TownRoofs10.names?.[b.crown10]||'观景露台');
                parts.push('临风坐席','留影区');
                details.push('开放屋顶。梯口出来向前走可看街景，在长椅旁休息或到栏边拍照')
             }else{
                if(type==='office'){
                   teams.add(office.team);details.push(office.part,office.task);
                   parts.push(...office.bays.map(v=>v.name),'实训台')
                }else if(!k){
                   parts.push(...salons[b.kind].racks.map(v=>v.title))
                }else{
                   parts.push(tiers[r.type+1],vestibules[r.lobby],views[r.window],'临窗茶席');
                   if(r.home)details.push('在侧翼移门前进入卧房或盥洗间')
                }
                for(let subject of [r?.room,r?.annex])if(subject){parts.push(programs[subject][0]);details.push(programs[subject][1])}
                if(wing)parts.push(...(wing.plan.home?['厨房','卧房','盥洗间']:['茶水间','盥洗间','自助洗衣']));
                parts.push(bayNames[Frontage10.nook(b,k).theme])
             }
             parts.push(...promenade1042.names(b,k));
             const rooms=[...new Set(parts)],info=[...new Set(details),rooms.join('、')].join(' · ');
             return {n:k+1,floor:k+1,title,label:title,type,point,landing:point,rooms,info,description:info}
          });
          const officeFloors=levels.filter(f=>f.type==='office').map(f=>f.floor);
          const id=(org?'studio-':'borough-')+q.key+'-'+b.no,description=b.name+' · '+b.n+' 层室内，另有屋顶露台。进门后从后侧候梯厅逐层选乘。';
          const name=q.name+' '+b.no+' 号 · '+(org?[...teams].join(' / '):b.name);
          return {id,name,store:b.name,region:q.name,category:org?'办公':'街坊商业',address:b.no,ward,town:q.key,
             officeFloors,x:b.entry.x,y:b.entry.y,z:b.entry.z,yaw:-b.a,pitch:-.077,description,levels}
       })
    }
    // Positive local X is the operator's right. A wing is rotated about
    // the clear doorway; reflections are applied only at the host boundary.
    function frame(r,node,x,z,yaw,phase){
       const {b,k,y}=r,c=Math.round(cos(yaw)),s=Math.round(sin(yaw));
       const p=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
       const body=(u,v,w,d,h,kind='furnishing',lo=0,turn=0)=>{
          if(node)return;
          const [a,hz]=p(u,v),q=b.at(a,hz,y);
          block(q.x,q.z,w,d,(b.a+b.hand*(yaw+turn))/rad,y+lo,y+h,kind);
       };
       const door=(u,v,width,height,desc)=>{
          if(node)return;
          const [a,hz]=p(u,v);r.doors.push({name:desc,...b.at(a,hz,y),width,height})
       };
       const action=(u,v,subject,title,eye,look,fov=54)=>{
          if(node)return;
          const [a,hz]=p(u,v);
          const world=([x,h,z])=>{const [u,v]=p(x,z);return b.at(u,v,y+h)};
          r.actions.push({phase,subject,title,u:a,v:hz,...b.at(a,hz,y),eye:world(eye),look:world(look),fov})
       };
       return {r,x,z,yaw,p,phase,body,action,door,node}
    }
    function lay(r,node){
       const {room,annex,k,side,b}=r;
       if(annex)annexBay(frame(r,node,10.71*side,0,-side*PI/2,'side'),annex);
       if(k){
          reveal(frame(r,node,-2.217,-1.71,PI/2,'sign'));
          frontBay(frame(r,node,-4.856,6.308,0,'front'),room);
          streetWindow(frame(r,node,5.164,6.993,0,'vista'));
          lobby(frame(r,node,4.941,-1.886,0,'lobby'))
       }
    }
    // Compose each local fitout into the same material batches. No one
    // panel, knob, hinge, key or stool receives its own draw call.
    function draw(f){
       const {r,p,yaw,node,phase}=f,m=node.batch;
       const pos=(x,y,z)=>{const [u,v]=p(x,z);return [u,y,v]};
       const axis=([x,y,z])=>pos(x,y,z);
       const spinBy=rot=>rot?[rot[0],yaw+rot[1],rot[2]]:[0,yaw,0];
       const panel=(x,y,z,w,h,d,c,M=plain,r=0,turn=null)=>m.panel(...pos(x,y,z),w,h,d,c,M,r,spinBy(turn));
       const disc=(x,y,z,size,h,c,M=plain,n=12)=>m.disc(...pos(x,y,z),size,h,c,M,n);
       const face=(a,b,c,d,t,M=plain)=>m.face(axis(a),axis(b),axis(c),axis(d),t,M);
       const bar=(a,b,w,c,M=bronze,n=7)=>m.pole(axis(a),axis(b),w,c,M,n);
       const oval=(x,y,z,a,b,c,d,M=plain,turn=null)=>m.bulb(...pos(x,y,z),a,b,c,d,M,spinBy(turn));
       const local={face,primitive:(g,x,y,z,w,h,d,c,M,rot)=>m.primitive(g,...pos(x,y,z),w,h,d,c,M,spinBy(rot))};
       const plate=(x,bottom,z,w,d,h,r,c,M=stone,n=3)=>round(local,x,bottom,z,w,d,h,r,c,M,n);
       const vase=(x,bottom,z,profile,c,M=stone,n=14)=>spin(local,x,bottom,z,profile,c,M,n);
       const wire=(u,h,v,W,H,t,material,M=bronze,n=17,normal=0)=>{
          const pt=a=>[u+W*cos(a)*cos(normal),h+H*sin(a),v-W*cos(a)*sin(normal)];
          for(let k=0;k<n;k++)bar(pt(k*tau/n),pt((k+1)*tau/n),t,material,M,5)
       };
       function soft(x,y,z,w,d){
          const [u,v]=p(x,z);node.shade(u,y,v,yaw?d:w,yaw?w:d)
       }
       function member(key,x,h,z,angle=0){
          node.instances.push([key,...pos(x,h,z),yaw+angle])
       }
       function sign(x,h,z,w,d,angle,title,caption,accent){
          const a=angle+yaw,[u,v]=p(x,z);
          panel(x,h,z,w+.048,d+.048,.046,ink,bronze,0,[0,angle,0]);
          node.signs.push({x:(u+.026*sin(a))*r.b.hand,y:h,z:v+.026*cos(a),w,d,angle:a*r.b.hand,title,caption,accent})
       }
       function moving(x,h,z,name,build){
          const part=group(name,node.base,...pos(x,h,z),yaw);
          const q=model(part,false),controller=build(q,part);q.end();
          const a=node.mechanisms[phase]??(node.mechanisms[phase]=[]);
          a.push({part,yaw,position:part.position.clone(),set:controller})
       }
       return {panel,disc,face,bar,oval,plate,vase,wire,soft,member,sign,moving}
    }
    const workH={knead:.759,bouquet:.688,proof:.789,weigh:.812,surf:.467,macro:.884,cook:.79,roast:.776,
       record:.682,globe:.707,clay:.658,photo:.729,pour:.838,seed:.72,weave:.597,chart:.764};
    const contents={knead:1.019,bouquet:1.347,proof:.788,weigh:1.116,surf:1.377,macro:.761,cook:1.073,roast:1.164,
      record:.797,globe:1.24,clay:.927,photo:1.216,pour:.917,seed:1.136,weave:1.327,chart:1.231};
    function station(f,t,u,v,w){
       const {body,action,r,node}=f,top=workH[t],profile=programs[t],finish=profile[5],appearance=(r.seed+(f.phase==='side'?1:2))%4;
       const height=contents[t],label=profile[0]+' · '+profile[1];
       body(u,v,w,1.271,top,'counter');
       body(u,v,w-.056,1.24,top+height,'display',top-.002);
       const [dx,dy,dz]={
          seed:[-.324,.452,-.108],roast:[-.287,.61,-.043],pour:[-.184,.619,0],cook:[-.51,.316,0],chart:[-.471,.53,-.132],
          photo:[-.065,.441,0],macro:[0,.276,-.121],record:[-.326,.219,0],globe:[0,.68,0],surf:[0,.728,0],proof:[0,.229,-.172]
       }[t]||[0,height*.39,0];
       const eyeD=f.phase==='side'?Math.min(1.885,-v-.296):1.915;
       action(u,v+1.384,t,label,[u+.237,Math.max(1.538,top+dy+.488),v+eyeD],[u+dx,top+dy,v+dz],eyeD<1.805?62:54);
       if(!node)return;
       const m=draw(f),{panel:B,bar:P,plate:deck,disc:D,sign}=m;
       m.soft(u,.03,v,w*1.246,1.583);
       const plinth=['clay','weigh','globe','seed','chart'].includes(t);
       if(plinth){
          deck(u,.024,v,w-.213,1.011,.096,.183,ink,bronze);
          deck(u,.114,v,w-.135,1.142,top-.195,.263,finish,walnut);
          for(let k of both){
             B(u+k*w*.33,top*.521,v+.563,.023,top-.221,.029,amber,bronze);
             B(u+k*w*.426,top*.53,v+.287,.039,top-.248,.159,chestnut,walnut)
          }
          deck(u,top-.095,v,w-.055,1.176,.035,.189,amber,bronze)
       }else{
          for(let k of both){
             const a=u+k*(w*.5-.211);
             if(appearance===2){
                B(a,top*.47,v,.14,top-.084,.875,finish,walnut);
                B(a,.061,v,.226,.077,1.048,ink,bronze)
             }else{
                for(let j of both)P([a+.074*k,.029,v+.465*j],[a,top-.081,v+.356*j],.044,appearance?ink:birch,appearance?brushed:walnut,9);
                B(a+k*.074,.048,v,.111,.049,1.016,ink,bronze);
                B(a,top-.117,v,.098,.093,.941,finish,walnut)
             }
          }
          B(u,top-.14,v,w-.266,.121,.463,chestnut,walnut);
          B(u,top-.158,v+.447,w-.412,.184,.058,finish,walnut)
       }
       deck(u,top-.073,v,w,1.265,.073,plinth?.226:.083,plinth?cloud:birch,plinth?stone:walnut);
       if(!plinth){
          B(u,top-.129,v+.509,1.398,.059,.113,ink,brushed);
          sign(u,top-.177,v+.573,1.226,.227,0,profile[0],profile[1],finish)
       }else sign(u,top*.53,v+.591,1.311,.299,0,profile[0],profile[1],finish);
       apparatus(f,m,t,u,top,v)
    }
    // Clip both ends of every facade segment to the width of the
    // workshop. The right-hand folding facade is narrower at the back.
    function clearDepth(b,side){
       const rim=Frontage10.shape(b),edge=side>0?rim.r:rim.l;
       let endpoint=b.w-.67;
       for(let i=1;i<edge.length;i++){
          const [x0,z0]=edge[i-1],[x1,z1]=edge[i];
          if(z1>5.03||z0< -5.03)continue;
          for(let z of [Math.min(5.03,z0),Math.max(-5.03,z1)]){
             const x=side*(x0+(x1-x0)*(z-z0)/(z1-z0));
             endpoint=Math.min(endpoint,x-.28)
          }
       }
       return endpoint-10.71
    }
    function annexBay(f,t){
       const {r,node,body,door}=f,{b,k}=r;
       const depth=r.depth,H=k?3.145:3.879,finish=programs[t][5],seed=r.seed;
       const doorAt=(seed%3-1)*.161,wide=1.189;
       for(let s of both){
          let end=doorAt+s*wide,run=4.916-s*end;
          body((4.916*s+end)*.5,0,run,.154,H,'partition');
          body(s*4.876,-depth/2,.143,depth,H,'partition')
       }
       body(doorAt,0,wide*2+.036,.212,H,'partition',2.462);
       door(doorAt,0,wide*2-.038,2.462,programs[t][0]);
       const v=-depth+.641;
       station(f,t,2.311,v,2.727);
       const deep=depth>4.139;
       const x=-2.684;
       body(x,-depth+.467,2.971,.895,2.314,'equipment');
       if(t==='bouquet'||t==='seed')body(x,-depth+.179,2.974,.651,2.025,'plant',1.357);
       if(deep)body(-3.331,-.875,2.187,.92,1.015,'seat');
       body(0,-depth*.5,9.804,depth+.021,H+.142,'light',H-.634);
       if(!node)return;
       const m=draw(f),{panel:B,bar:P,plate:deck,disc:D,sign}=m;
       const raised=(seed+k)%2,style=(seed+2*k)%3;
       for(let s of both){
          const e=doorAt+s*wide,X=(4.916*s+e)/2,W=4.916-e*s;
          const pl=raised&&s===-1?.919:.371;
          B(X,pl*.5,0,W,pl,.132,finish,walnut);
          B(X,pl+.024,0,W,.047,.142,amber,bronze);
          B(X,(H+pl-.32)*.5,0,W-.076,H-pl-.392,.039,0xa8d4da,lowE);
          B(X,H-.177,0,W,.354,.144,finish,walnut);
          for(let j of [-1,0,1])B(X+W*.49*j,H*.5,0,.052,H,.103,zinc,brushed);
          for(let h of [1.176,1.283])B(X,h,0,W,.028,.053,cream,linen);
          B(e,H*.5,0,.089,H,.188,chestnut,walnut);
          B(e,1.196,.097,.029,2.319,.017,cream,lamp);
          const X1=s*4.876;
          B(X1,.295,-depth*.5,.128,.59,depth,finish,walnut);
          B(X1,H-.201,-depth*.5,.139,.379,depth,ink,walnut);
          if(s>0&&style===0){
             B(X1,H*.5,-depth*.5,.097,H-.19,depth,cream,linen)
          }else B(X1,H*.5,-depth*.5,.03,H-.129,depth,foam,lowE);
          const count=Math.floor(depth/.218);
          for(let i=0;i<count;i++){
             const z=-.103-i*(depth-.1)/count;
             if(s>0&&i%4===1&&style!==0)continue;
             B(X1,H*.5,z,.128,H-.12,.049,i%5?birch:finish,walnut,0,[0,s*.27,0])
          }
          B(X1,H*.5,-depth,.136,H,.105,ink,brushed);
          m.soft(X,.014,0,W+.4,.674)
       }
       B(doorAt,(H+2.455)*.5,0,wide*2,H-2.455,.193,finish,walnut);
       B(doorAt,2.472,.025,wide*2+.056,.041,.237,amber,bronze);
       sign(doorAt,2.839,.101,1.874,.433,0,programs[t][0],programs[t].slice(2,5).join('    '),finish);
       deck(.002,.009,-depth*.5,9.526,depth-.154,.017,.217,style===2?0xc8c4ac:0xb6c7c0,linen);
       // Both cross walls carry the canopy. The sockets, rails and
       // suspension rods below it form a single, continuous load path.
       B(0,H+.023,-depth*.5,9.778,.098,depth,style===2?birch:0xe6ded0,walnut);
       for(let a of both){
          const U=a*2.442;
          for(let j of [-1,0,1]){
             const h=H-.082;
             B(U,h,-depth*.49+j*depth*.207,4.391,.115,.064,finish,walnut)
          }
          B(U,H-.066,-depth+.798,3.398,.102,.297,finish,walnut);
          if(raised===+(a>0)){
             const X=U+.459*a,v=-depth+.694;
             P([X,H-.104,v],[X,H-.46,v],.013,ink,brushed,6);
             m.vase(X,H-.576,v,[[.285,0],[.291,.036],[.087,.211],[.032,.221]],finish,bronze,15);
             D(X,H-.553,v,.262,.012,cream,lamp,14)
          }else{
             for(let j of both)P([U+j*1.211,H-.077,-depth+.855],[U+j*1.211,H-.434,-depth+.855],.013,ink,brushed);
             B(U,H-.459,-depth+.855,2.891,.061,.129,ink,brushed);
             B(U,H-.494,-depth+.855,2.805,.016,.097,cream,lamp)
          }
       }
       if(deep)banquette(m,-3.331,-.875,2.147,finish,PI);
       complement(m,t,x,-depth+.467,finish);
       m.soft(x,.035,-depth+.467,3.476,1.215)
    }
    function frontBay(f,t){
       const {r,node,body,door}=f,w=6.641,d=3.688,H=3.172;
       const option=r.seed%3,p=programs[t],hue=p[5],e=.087*(option-1);
       const U=option===1?-.58:.158,platform=option===2?-.517:-.319;
       station(f,t,U,platform,2.431);
       for(let s of both){
          body(0,s*d/2,w+.136,.147,H,'partition');
          const edge=e+s*.921,len=d*.5-s*edge;
          body(w*.5,(s*d*.5+edge)*.5,.135,len,H,'partition')
       }
       body(-w*.5,0,.132,d,H,'partition');
       body(w*.5,e,.191,1.864,H,'partition',2.369);
       door(w*.5,e,1.774,2.369,p[0]);
       body(-2.803,0,.768,2.835,2.321,'equipment');
       body(0,0,6.521,d-.097,3.408,'light',2.682);
       if(!node)return;
       const m=draw(f),{panel:B,bar:P,plate:deck,disc:D,sign}=m;
       deck(0,.014,0,w-.074,d-.075,.011,.17,option===0?0xcac2aa:option===1?0xb7c3c2:0xbaa38e,linen);
       for(let s of both){
          const z=s*d*.5,edge=e+s*.921,len=d*.5-s*edge;
          const v=(s*d*.5+edge)*.5;
          B(w*.5,H*.5,v,.078,H,len,s===1?hue:ink,linen);
          B(w*.5,1.182,edge,.148,2.368,.077,birch,walnut);
          B(w*.5+.077,1.182,edge,.017,2.336,.022,amber,bronze);
          B(-w*.5,H*.5,s*d*.25,.114,H,d*.5,hue,walnut);
          B(0,.139,z,w,.278,.122,birch,walnut);
          B(0,H-.197,z,w,.393,.128,ink,walnut);
          B(0,H-.393,z,w,.038,.079,cream,lamp);
          for(let j=-2;j<=2;j++){
             const X=w*j/5;
             const opaque=s<0&&(option===1?j<0:j===-2||j===2&&option===2);
             B(X,1.531,z,w/5-.026,2.503,opaque?.094:.039,opaque?hue:0xb3d6de,opaque?linen:lowE);
             for(let k of both)B(X+k*(w/10-.01),1.592,z,.02,H,.088,zinc,brushed);
             if(!opaque){
                if(s===-1||option===2)for(let h of [1.046,1.123])B(X,h,z,w/5-.01,.033,.044,cream,linen);
                if(s>0&&option===0)B(X,2.479,z,w/5-.022,.524,.062,0xd9d2bb,linen)
             }else for(let n=-3;n<4;n++)B(X+.175*n,1.457,z+.067,.03,2.281,.019,amber,bronze)
          }
          m.soft(0,.027,z,w-.019,.517)
       }
       B(w/2,(2.369+H)/2,e,.15,H-2.369,1.881,hue,walnut);
       sign(w/2+.079,2.743,e,1.51,.403,PI/2,p[0],p[1],hue);
       if(option===0){
          D(U,3.379,platform,.613,.072,zinc,brushed,20);
          D(U,3.314,platform,1.245,.114,sand,stone,32);
          D(U,3.219,platform,1.198,.083,ink,brushed,32);
          D(U,3.164,platform,1.155,.023,cream,lamp,32)
       }else{
          for(let j=-4;j<=4;j++){
             const a=j*.674;
             B(a,3.226,0,.074,.145,3.647,birch,walnut);
             if(j%3===0)B(a,3.149,0,.043,.012,3.397,cream,lamp)
          }
          B(0,3.291,.183,3.243,.066,.081,zinc,brushed);
          B(0,2.907,.183,3.318,.064,.118,ink,brushed);
          for(let s of both)P([s*1.188,2.917,.183],[s*1.188,3.312,.183],.011,amber,bronze,6);
          B(0,2.865,.183,3.268,.02,.082,cream,lamp)
       }
       // Recessed returns face the side of the model rather than the window.
       const X=-2.803;
       if(t==='photo'||t==='record'||t==='globe'){
          for(let s of both)B(X,1.141,s*1.32,.711,2.241,.084,ink,walnut);
          B(X-.307,1.131,0,.072,2.242,2.637,hue,linen);
          for(let n=0;n<=4;n++){
             const h=.169+.503*n;
             B(X,h,0,.713,.062,2.716,birch,walnut);
             if(n===4)continue;
             for(let j=-5;j<=5;j++){
                const v=j*.225,tone=[hue,plum,sand,ink,cloud][(j+n+5)%5];
                B(X+.09,h+.232,v,.403,.391,.179,tone,linen);
                B(X+.297,h+.307,v,.016,.081,.112,cream,plain);
                B(X+.307,h+.306,v,.008,.012,.081,ink,brushed)
             }
          }
       }else{
          for(let s of both)D(X,1.107,1.218*s,.035,2.185,amber,bronze,9);
          for(let n=0;n<3;n++){
             const h=.441+.657*n;
             deck(X,h,0,.647,2.655,.049,.116,birch,walnut);
             for(let j=-1;j<=1;j++){
                const z=.724*j;
                if(t==='seed'||t==='bouquet')pot(m,X,h+.049,z,.739,n+j+4);
                else jug(m,X,h+.049,z,.66+.139*((n+j+5)%3),[hue,cream,plum][(j+n+3)%3])
             }
          }
       }
       m.soft(X,.031,0,1.02,3.012);
       // Floor textile marks the room's entrance; the portrait lens of the
       // old tea seats and the unobstructed central route remain untouched.
       deck(9.937,.013,.586,4.641,2.612,.011,.258,0xdbc9ad,linen);
       for(let j of both)B(9.937,.025,.586+j*1.138,4.224,.002,.024,hue,linen)
    }
    function lobby(f){
       const {r,body,action,node}=f,j=r.lobby,finish=[bay,chestnut,0x355c56,0x98704f][j];
       // An open waiting bay faces the lift. The cross aisle stays clear
       // between it and the lift as well as along the existing tea service.
       body(2.846,-.048,.169,2.513,2.694,'partition');
       body(.946,1.158,3.907,.133,2.672,'partition');
       body(.15,-.041,5.418,2.341,3.41,'light',2.534);
       if(j===0){
          body(.353,.027,2.124,.76,.884,'table');
          for(let u of [-.291,.983])body(u,.686,.567,.568,.937,'seat')
       }else if(j===1){
          body(.281,.308,2.406,.879,1.253,'table');
          body(.323,-.536,.564,.581,.942,'seat');
          body(-1.047,.526,.102,1.08,2.546,'partition')
       }else if(j===2){
          body(.163,.221,2.406,1.206,1.527,'display')
       }else{
          body(.202,.566,2.918,.9,1.048,'seat');
          body(2.115,.526,.631,.602,1.341,'light')
       }
       action(-1.909,-.427,'lobby',vestibules[j]+' · '+['看街区手记','看拾音台','看收藏册','休息片刻'][j],j===3?[.197,1.287,.504]:[-1.81,1.437,-.857],j===3?[-3.41,1.589,-1.43]:j===0?[.004,.769,.023]:j===1?[.283,1.042,.348]:[.391,1.052,.254],j===2?46:57);
       if(!node)return;
       const m=draw(f),{panel:B,bar:P,plate:deck,disc:D,vase,member}=m;
       deck(.276,.014,-.036,5.277,2.231,.011,.192,0xc5bdad,linen);
       const booth=j===1||j===3;
       for(let n=0;n<2;n++){
          const x=.014+1.879*n;
          B(x,.355,1.158,1.903,.707,.122,finish,walnut);
          B(x,1.608,1.158,1.861,1.806,booth?.075:.031,booth?0xa8b2a7:foam,booth?linen:lowE);
          B(x,2.562,1.158,1.903,.201,.127,birch,walnut);
          for(let d of both)B(x+d*.923,1.581,1.158,.061,1.907,.124,finish,bronze)
       }
       if(booth){
          for(let n=0;n<12;n++)B(-.756+n*.29,1.536,1.102,.046,1.689,.026,birch,walnut)
       }else{
          for(let h of [1.171,1.243])B(.946,h,1.158,3.693,.019,.036,cream,linen)
       }
       B(2.843,1.347,-.048,.137,2.683,2.508,finish,walnut);
       for(let k=-4;k<=4;k++)B(2.766,1.36,k*.254,.036,2.541,.041,niceTone(k),bronze);
       function niceTone(k){return Math.abs(k)===3?amber:birch}
       if(j===1){
          for(let k of both)B(-1.047,1.256,.526+k*.512,.081,2.507,.041,ink,bronze);
          B(-1.047,1.239,.526,.045,2.434,1.027,finish,linen)
       }
       if(j===0||j===1||j===2){
          const x=j===0?.353:j===1?.281:.163,v=j===0?.027:j===1?.308:.221,top=j===2?.891:.76;
          const W=j===0?2.109:2.397,L=j===2?1.196:j===1?.877:.752;
          deck(x,top-.043,v,W,L,.043,j===2?.184:.112,birch,walnut);
          for(let t of both){
             const X=x+t*.316*W;
             D(X,.381,v,.059,.705,zinc,brushed,10);
             deck(X,.023,v,.198,L-.079,.063,.055,ink,bronze)
          }
          m.soft(x,.032,v,W+.681,L+.509);
          if(j===0){
             for(let u of [-.291,.983]){
                member('Brief',u,.027,.686);
                journal(m,u,.762,.033,ink);
                D(u+.279,.817,.06,.061,.11,0xcddfdc,lowE,10)
             }
          }else if(j===1){
             member('Brief',.323,.027,-.536,PI);member('Mic',.283,.761,.348,PI);
             B(.953,.822,.339,.483,.118,.339,ink,brushed);
             for(let k=-2;k<3;k++){
                const u=.955+.073*k;
                B(u,.886,.334,.019,.014,.242,cloud,brushed);
                B(u,.896,.334+.055*sin(k*3.27+2),.038,.035,.047,k?zinc:orange,brushed)
             }
             journal(m,-.346,.761,.371,plum)
          }else{
             B(x,1.139,v,W-.146,.463,L-.126,0xb8d3d1,lowE);
             for(let t of both){
                B(x+t*(W/2-.091),1.121,v,.041,.461,L-.135,zinc,bronze);
                B(x,.927,v+t*(L/2-.039),W-.079,.058,.041,amber,bronze);
                B(x,1.365,v+t*(L/2-.039),W-.079,.033,.033,amber,bronze)
             }
             for(let k=-1;k<=1;k++){
                const u=x+.693*k;
                if(k===0){
                   D(u,.909,v,.262,.034,amber,bronze,16);
                   D(u,.932,v,.221,.015,cream,stone,18);
                   B(u,.95,v,.029,.019,.345,plum,bronze,0,[0,.847,0]);
                   D(u,.954,v,.044,.042,zinc,brushed,9)
                }else journal(m,u,.895,v,k<0?plum:finish,1.315)
             }
          }
       }else{
          banquette(m,.203,.566,2.908,finish,0);
          D(2.107,.061,.524,.223,.091,ink,brushed,14);
          D(2.107,.639,.524,.022,1.129,amber,bronze,8);
          vase(2.107,1.092,.524,[[.254,0],[.234,.148],[.131,.233],[.019,.236]],cream,linen,16);
          D(2.107,1.111,.524,.225,.016,cream,lamp,14)
       }
       for(let s of both)for(let t of both)D(.271+1.922*s,3.279,-.081+.247*t,.022,.282,ink,brushed,6);
       B(.271,3.116,-.081,4.686,.098,.712,finish,walnut);
       for(let s of both)P([.27+1.18*s,2.814,0],[.27+1.18*s,3.175,0],.013,amber,bronze,6);
       B(.27,2.831,0,2.827,.093,.144,zinc,bronze);B(.27,2.777,0,2.776,.021,.106,cream,lamp)
    }
    // The old tea seat looks along +Z. Keep its actual sightline between
    // x=4.61 and x=6.63 free, and frame the window at either edge.
    function streetWindow(f){
       const {r,action,body,node}=f,kind=r.window,c=[bay,leaf,plum,chestnut][kind];
       const label=views[kind];
       if(kind===0){
          body(-1.747,.055,1.162,1.336,1.868,'scope104');
          body(2.286,.176,1.184,1.519,1.171,'display');
          action(-2.871,-.047,'window',label+' · 街景取景',[-1.747,1.591,.568],[-1.747,1.201,4.98],39)
       }else if(kind===1){
          body(-1.707,.269,1.369,1.224,1.171,'table');
          body(-2.558,.264,.545,.647,.931,'seat');
          body(-.855,.264,.545,.647,.931,'seat');
          body(2.277,.274,.907,1.591,1.454,'light');
          action(-1.707,-.738,'album',label+' · 翻看画册',[-1.429,1.387,-.966],[-1.71,.763,.258],49)
       }else if(kind===2){
          body(-1.789,.19,1.524,1.309,1.121,'seat');
          body(2.342,.316,1.131,1.394,1.737,'display');
          action(-2.99,-.029,'window',label+' · 窗边赏景',[-1.764,1.289,.18],[-1.493,.661,6.539],59)
       }else{
          body(-1.741,.273,1.715,1.071,1.271,'display');
          body(2.251,.354,1.211,1.223,1.379,'display');
          action(-1.761,-.781,'album',label+' · 辨认花木',[-1.789,1.639,-1.297],[-1.733,.769,.326],48)
       }
       body(3.021,.025,.161,2.475,2.797,'partition');
       body(-3.275,.978,.134,.131,2.797,'post104');
       body(-.108,.802,6.513,.679,3.273,'light',2.365);
       for(let s of both)body(s*2.801,.926,.812,.241,2.674,'curtain',.457);
       if(!node)return;
       const m=draw(f),{panel:B,bar:P,plate:deck,oval,disc:D,vase}=m;
       B(3.024,.226,.025,.141,.448,2.399,c,walnut);
       for(let l=0;l<11;l++){
          let v=-1.121+l*.229;
          B(3.024,1.577,v,.106,2.431,.061,l%3?birch:c,walnut,0,[0,.293,0])
       }
       D(-3.275,1.376,.978,.061,2.743,amber,bronze,10);
       D(-3.275,.161,.978,.083,.318,chestnut,walnut,10);
       B(-.108,2.742,.978,6.501,.104,.142,birch,walnut);
       for(let s of both){
          B(-.117,2.579,.891+s*.121,6.347,.037,.037,amber,bronze);
          for(let j of both)P([s*2.538,2.582,.89+j*.126],[s*2.536,2.741,.98],.015,amber,bronze)
       }
       for(let s of both)for(let k=0;k<7;k++){
          const u=s*(2.483+k*.106),v=.934+.068*cos(k*2.663);
          B(u,1.553,v,.114,2.148,.03,k%2?cream:0xbdbba9,linen,0,[0,.201*cos(k),0]);
          B(u,.831,v,.119,.03,.034,c,linen)
       }
       if(kind===0){
          const X=-1.747,Z=.074;
          for(let k=0;k<3;k++){
             const a=k*tau/3+.41;
             const pt=t=>[X+.523*t*cos(a),1.418*(1-t)+.035,Z+.523*t*sin(a)];
             P(pt(.219),pt(1),.029,zinc,brushed);
             P(pt(0),pt(.588),.051,birch,walnut);
             P(pt(.518),[X,.714,Z],.012,ink,bronze,6);
             D(X+.523*cos(a),.064,Z+.523*sin(a),.056,.072,ink,brushed,8)
          }
          D(X,1.421,Z,.161,.096,ink,bronze,13);
          D(X,1.513,Z,.078,.12,amber,bronze,11);
          for(let s of both){
             const pt=t=>[X+.117*s,1.653-.094*t,Z+t];
             P(pt(-.382),pt(.329),.103,c,bronze,14);
             P(pt(.283),pt(.396),.113,ink,brushed,14);
             P(pt(.393),pt(.402),.091,0x335f72,lowE,15);
             P(pt(-.411),pt(-.289),.056,amber,bronze,12);
             P(pt(-.427),pt(-.41),.048,ink,brushed,12)
          }
          B(X,1.597,Z,.32,.107,.09,zinc,brushed);
          deck(2.286,.018,.176,1.135,1.439,.68,.163,c,walnut);deck(2.286,.692,.176,1.151,1.449,.048,.15,cream,stone);
          journal(m,2.289,.743,-.128,ink,1.081);
          for(let j of both)P([2.027,.801,.521+j*.076],[2.559,.801,.521+j*.076],.06,cream,linen,11)
       }else if(kind===1){
          const X=-1.707,Z=.269;
          D(X,.083,Z,.383,.112,ink,brushed,22);D(X,.407,Z,.084,.603,birch,walnut,10);
          D(X,.739,Z,.598,.072,c,walnut,28);D(X,.781,Z,.572,.019,cream,stone,30);
          for(let s of both)m.member('Brief',X+.851*s,.027,Z,s*PI/2);
          journal(m,X-.049,.791,Z-.127,c,1.127);
          D(X+.307,.873,Z+.136,.079,.162,c,plain,12);D(X+.307,.956,Z+.136,.063,.006,chestnut,plain,12);
          jug(m,2.277,.029,.279,2.118,c);pot(m,2.278,.841,.27,.879,r.seed)
       }else if(kind===2){
          banquette(m,-1.789,.19,1.469,c,PI);
          deck(2.342,.026,.316,.898,1.202,.091,.114,ink,bronze);
          for(let s of both)D(2.342,.844,.322+s*.494,.031,1.539,amber,bronze,8);
          for(let t of [.141,.806,1.478])deck(2.342,t,.316,.809,1.111,.053,.117,birch,walnut);
          for(let t of [.194,.859])for(let s of both)jug(m,2.343,t,.311+.25*s,1.177,s<0?cream:c)
       }else{
          for(let s of both){
             const X=s<0?-1.741:2.243,d=s<0?1.674:1.144;
             deck(X,.029,.249,d-.19,.601,.203,.098,ink,brushed);
             deck(X,.212,.249,d,.903,.341,.123,chestnut,walnut);
             deck(X,.541,.249,d+.003,.921,.043,.12,c,walnut);
             for(let j of [-1,0,1])pot(m,X+j*d*.313,.586,.24,.767+.18*cos(j*3.12+s),j+4)
          }
       }
       m.soft(-1.743,.027,.09,2.31,1.636);m.soft(2.26,.029,.269,1.674,2.024)
    }
    function reveal(f){
       // An offset screen silhouettes the entrance to the west rooms. Its
       // open centre faces the return aisle, not the old till or luggage rack.
       const {node,r,body}=f,variant=(r.type+r.seed+Math.floor(r.seed/3))%3;
       const finish=programs[r.room][5],guide=programs[r.room];
       body(0,0,2.043,.473,.184,'partition');
       body(0,0,1.943,.229,2.627,'partition',.181);
       if(!node)return;
       const m=draw(f),{panel:B,disc:D,plate:deck,wire,bar:P,face:Q,sign}=m;
       deck(0,.018,0,2.033,.469,.159,.147,ink,walnut);
       deck(0,.172,0,1.945,.334,.019,.121,amber,bronze);
       for(let s of both){
          D(.884*s,1.374,0,.047,2.541,chestnut,walnut,10);
          D(.884*s,1.364,.014,.023,2.412,amber,bronze,8)
       }
       B(0,2.589,0,1.942,.081,.155,ink,walnut);
       B(0,2.544,.039,1.768,.017,.061,cream,lamp);
       B(0,.657,0,1.797,.927,.097,finish,walnut);
       sign(0,.737,.059,1.419,.393,0,guide[0],guide[1],finish);
       sign(0,.737,-.059,1.419,.393,PI,views[r.window],r.home?'卧房与厨房在侧翼':'临窗茶席与画册',finish);
       if(variant===1){
          for(let k=-5;k<=5;k++){
             const X=.153*k,h=.33+.24*cos(1.412*k+.97*r.type);
             B(X,1.824,0,.031,1.437,.031,amber,bronze);
             B(X,1.822,0,.121,h*1.997,.071,k%2?finish:birch,linen,0,[0,.23,0])
          }
       }else if(variant===0){
          const pt=(k,v)=>[-.829+k*.092,1.118+1.431*v,.056*sin(k*.984+v*1.71)];
          for(let k=0;k<18;k++)for(let n=0;n<4;n++){
             const v=n*.25;
             Q(pt(k,v),pt(k+1,v),pt(k+1,v+.25),pt(k,v+.25),k%6===1?finish:n===2?0xd8bd8e:cream,linen)
          }
       }else{
          wire(0,1.819,0,.613,.613,.019,amber,bronze,26);
          for(let s of both){
             P([s*.88,1.819,0],[s*.603,1.819,0],.014,ink,bronze,6);
             P([0,1.819+.601*s,0],[0,1.819+.724*s,0],.014,ink,bronze,6)
          }
          for(let j=0;j<7;j++){
             const a=j*tau/7;
             const p=(t,d)=>[cos(a+t)*d,1.819+sin(a+t)*d,.01*sin(t*5)];
             Q(p(-.62,.061),p(-.46,.501),p(.1,.613),p(.45,.223),j%2?finish:birch,walnut)
          }
       }
       m.soft(0,.024,0,2.522,.968)
    }
    function jug(m,x,y,z,s,c){
       const profile=[[.011,0],[.132,0],[.134,.035],[.163,.093],[.161,.207],[.114,.261],[.086,.287],[.082,.344],[.092,.359],[.088,.377],[.071,.377],[.066,.352],[.064,.292],[.131,.181],[.098,.054],[.01,.053]];
       m.vase(x,y,z,profile.map(([r,h])=>[r*s,h*s]),c,plain,17);
       m.disc(x,y+.118*s,z,.167*s,.022*s,amber,bronze,15)
    }
    function pot(m,x,y,z,s,j){
       const {vase,face:Q,disc:D,bar:P}=m;
       vase(x,y,z,[[.116*s,0],[.157*s,.172*s],[.164*s,.183*s],[.164*s,.201*s],[.143*s,.201*s],[.136*s,.164*s]],j%2?chestnut:cloud,stone,12);
       D(x,y+.184*s,z,.14*s,.012,birch,stone,10);
       for(let k=0;k<9;k++){
          const a=k*2.398+j*.317,b=.19+.221*hash(k,j),r=.207*hash(k+13,j);
          const pt=(u,t)=>[x+s*(cos(a)*u*(r+.127)-t*.069*sin(a)),y+s*(.185+(b+.11)*u-.11*u*u-.031*Math.abs(t)),z+s*(u*(r+.127)*sin(a)+t*.069*cos(a))];
          for(let t of both)Q(pt(0,0),pt(.558,t),pt(1,0),pt(.634,0),k%3?grass:leaf,plain)
       }
    }
    function journal(m,x,y,z,c,s=1){
       m.plate(x,y,z,.447*s,.286*s,.032,.012,c,linen,2);
       for(let a of both){
          m.panel(x+a*.109*s,y+.044,z,.211*s,.022,.269*s,cream,plain,0,[0,0,a*.056]);
          for(let j=-3;j<=3;j++)m.panel(x+a*.111*s,y+.059,z+.029*j*s,(j===3?.101:.149)*s,.003,.004,ink,plain,0,[0,0,a*.056])
       }
       m.bar([x+.197*s,y+.066,z-.091*s],[x+.193*s,y+.069,z+.074*s],.006,amber,bronze,6)
    }
    function banquette(m,x,z,w,c,angle){
       const k=angle?-1:1;
       m.plate(x,.024,z,w-.213,.753,.273,.153,ink,walnut);
       m.plate(x,.288,z,w-.011,.873,.093,.117,birch,walnut);
       m.panel(x,.709,z+k*.324,w-.119,.61,.193,c,linen,.081,[.121*k,0,0]);
       for(let j of both){
          m.panel(x+j*w*.226,.46,z-.058*k,w*.437,.198,.69,c,linen,.087);
          m.panel(x+j*(w*.5-.087),.548,z,.154,.445,.819,ink,linen,.062);
          m.panel(x+j*w*.31,.714,z+.037*k,.424,.4,.189,j>0?cream:amber,linen,.071,[.25*k,j*.142,0])
       }
       m.soft(x,.028,z,w*1.204,1.451)
    }
    function complement(m,type,x,z,c){
       const {panel:B,disc:D,plate:deck,bar:P}=m;
       if(type==='surf'){
          deck(x,.022,z,2.911,.869,.101,.116,ink,walnut);
          for(let k=-2;k<=2;k++){
             const u=x+.533*k,length=1.79+.137*cos(k*2);
             const point=(n,s,face)=>{
                const t=n/15,w=.062+.137*Math.pow(sin(PI*t),.641)-.056*t;
                return [u+w*s,.124+t*length,z+.092*Math.pow(t*2-1,2)+face*(.041-.012*s*s)]
             };
             for(let h=0;h<15;h++){
                for(let s of both){
                   m.face(point(h,0,1),point(h,s,1),point(h+1,s,1),point(h+1,0,1),s===1?cream:k%2?plum:c,plain);
                   m.face(point(h,s,1),point(h,s,-1),point(h+1,s,-1),point(h+1,s,1),birch,walnut)
                }
                m.face(point(h,-1,-1),point(h,1,-1),point(h+1,1,-1),point(h+1,-1,-1),cloud,plain)
             }
             for(let h of [0,15])m.face(point(h,-1,1),point(h,1,1),point(h,1,-1),point(h,-1,-1),birch,walnut);
          }
          for(let s of both)P([x+1.42*s,.053,z+.27],[x+1.42*s,1.273,z+.27],.038,birch,walnut,6);
          P([x-1.42,1.273,z+.27],[x+1.42,1.273,z+.27],.04,birch,walnut,8);
          return
       }
       if(type==='bouquet'||type==='seed'){
          for(let k=0;k<3;k++){
             let v=z+.257-k*.261;
             B(x,.18+.241*k,v,2.852,.358+.482*k,.258,c,walnut);
             for(let a=-2;a<=2;a++)pot(m,x+a*.55,.359+.482*k,v,.662+(k===2?.219:0),a*3+k+19)
          }
          for(let j of both)D(x+j*1.424,1.118,z,.029,2.231,amber,bronze,8);
          B(x,2.227,z,2.919,.081,.166,ink,brushed);B(x,2.181,z,2.868,.014,.131,cream,lamp);return
       }
       if(type==='proof'||type==='weave'||type==='clay'){
          for(let s of both){
             B(x+s*1.337,1.16,z,.093,2.304,.71,birch,walnut);
             B(x+s*1.338,1.147,z+.357,.025,2.218,.021,amber,bronze)
          }
          for(let j=0;j<4;j++){
             const y=.123+j*.653;
             B(x,y,z,2.8,.064,.706,c,walnut);
             if(j===3)break;
             if(type==='clay')for(let k=-2;k<=2;k++)jug(m,x+k*.462,y+.032,z,.89+.21*sin(j*6+k),[c,cloud,ink][(j+k+3)%3]);
             else for(let k=-3;k<=3;k++){
                let u=x+.348*k;
                const tone=[cloud,plum,cream,ink,leaf][(k+j+5)%5];
                if(type==='weave'){
                   D(u,y+.271,z,.121,.419,tone,linen,11);
                   for(let t of both)D(u,y+.271+t*.212,z,.144,.04,birch,walnut,11)
                }else{
                   B(u,y+.303,z,.316,.534,.476,tone,linen);
                   B(u,y+.312,z+.247,.208,.119,.018,cream,plain);
                   for(let a of both)B(u,y+.311+.029*a,z+.261,.126,.013,.012,ink,plain)
                }
             }
          }
          return
       }
       // Lined food bays and the specimen library have real work surfaces.
       for(let k of both)B(x+1.314*k,.506,z,.093,.963,.753,zinc,bronze);
       deck(x,.844,z,2.944,.874,.093,.099,cloud);
       B(x,.742,z,2.703,.139,.477,ink,walnut);
       for(let j=0;j<4;j++){
          const U=x+(j-1.5)*.679;
          B(U,.44,z,.602,.438,.617,j%2?birch:chestnut,walnut);
          B(U,.517,z+.317,.198,.042,.04,ink,brushed)
       }
       if(type==='knead'){
          for(let k of both){
             const U=x+k*.686;
             deck(U,.937,z,1.269,.789,1.093,.152,ink,stone);
             for(let j of [0,1]){
                const y=1.227+j*.5;
                B(U,y,z+.393,1.164,.398,.048,zinc,brushed);
                B(U,y,z+.421,1.012,.298,.018,ink,plain);
                B(U,y+.118,z+.44,.926,.018,.022,orange,lamp);
                for(let l=-2;l<=2;l++)m.oval(U+l*.183,y-.041,z+.437,.081,.051,.013,birch,plain)
             }
          }
       }else if(type==='macro'){
          for(let j of both)m.member('Scope',x+j*.694,.937,z);
          journal(m,x,.938,z,bay)
       }else if(type==='photo'){
          for(let a of both){
             const u=x+1.095*a;
             D(u,1.484,z,.031,1.078,zinc,bronze,8);
             for(let k=0;k<3;k++){
                const A=k*2.094;
                P([u,1.337,z],[u+.269*cos(A),.947,z+.269*sin(A)],.022,zinc,bronze,6)
             }
             B(u,1.964,z,.482,.376,.25,ink,brushed);
             B(u,1.95,z+.128,.459,.348,.012,cream,lamp)
          }
          B(x,1.47,z-.211,1.438,1.051,.096,birch,walnut);
          for(let i=-1;i<=1;i++){
             B(x+.41*i,1.566,z-.147,.376,.642,.024,cream,plain);
             m.disc(x+.417*i,1.167,z+.084,.143,.43,i?ink:zinc,brushed,14)
          }
       }else{
          for(let k of both){
             B(x+k*1.371,1.591,z-.301,.071,1.33,.092,ink,brushed);
             B(x+k*1.371,1.619,z,.047,.104,.571,amber,bronze)
          }
          B(x,1.651,z,2.808,.06,.589,chestnut,walnut);
          for(let n=0;n<2;n++)for(let j=-2;j<=2;j++){
             const u=x+j*.496,h=.937+.744*n;
             if(type==='cook'){
                m.vase(u,h,z,[[.083,0],[.18,.127],[.18,.159],[.163,.162],[.073,.018]],j%2?c:cream,stone,12);
                for(let k=1;k<4;k++)D(u,h+.15+k*.043,z,.181,.034,cream,stone,12)
             }else if(type==='weigh'){
                D(u,h+.044,z,.199,.088,birch,walnut,12);
                for(let k of both)m.oval(u+.081*k,h+.157,z+.017*k,.086,.089,.087,j%2?orange:leaf)
             }else jug(m,u,h,z,.835+.211*cos(j*3+2*n),j%2?c:cream)
          }
       }
    }
    const controls={
       knead:['调转速',['慢速拌匀','中速揉面','快速打发'],true],
       bouquet:['换花材',['珊瑚红 · 海边庆典','月白 · 清晨花束','橘黄 · 丰收花篮'],true],
       proof:['调色版',['移到左规','十字套准','移到右规']],
       weigh:['增减果实',['一枚 · 右盘下沉','两枚 · 平衡','三枚 · 左盘下沉']],
       surf:['转动板架',['观察板面','查看板鳍','检查底部弧线']],
       macro:['转样本盘',['叶片 · 观察叶脉','矿砂 · 观察颗粒','花粉 · 观察颜色']],
       cook:['提盖',['合盖保温','开盖散热','揭笼看菜']],
       roast:['斟茶',['备茶','注水','分杯']],
       record:['调转速',['唱盘结构演示 · 慢速','唱盘结构演示 · 匀速','唱盘结构演示 · 快速'],true],
       globe:['换方向',['岛岸','海峡','大洋'],true],
       clay:['调坯形',['矮腹罐','细颈瓶','阔口钵'],true],
       photo:['转动静物',['正面光','侧光','背面光']],
       pour:['冲煮',['准备滤杯','分段注水','萃取完成']],
       seed:['开水阀',['关阀','左床滴灌','右床滴灌'],true],
       weave:['移梭',['左梭','中梭','右梭']],
       chart:['转向',['靠岸','顺风','返航'],true]
    };
    function apparatus(f,m,t,x,y,z){
       const {panel:B,bar:P,vase,plate:deck,disc:D,face:Q,wire,oval,member,soft}=m,C=programs[t][5];
       const part=(u,h,v,tag,build)=>m.moving(x+u,y+h,z+v,tag,build);
       const omega=(g,axis,q,base=0)=>{g.rotation[axis]=base+q};
       const platform=(u,h,v,r,c=ink)=>D(x+u,y+h+.021,z+v,r,.042,c,brushed,24);
       const method=(u,h,v,r,c)=>vase(x+u,y+h,z+v,[[r*.59,0],[r*.893,.061],[r,.296],[r,.324],[r*.821,.324],[r*.754,.068],[r*.43,.021]],c,plain,17);
       soft(x,y+.003,z,1.396,.964);
       if(t==='knead'){
          deck(x,y,z,1.363,.894,.123,.218,ink,brushed);
          deck(x-.377,y+.117,z-.071,.384,.621,.729,.171,C,brushed);
          deck(x-.061,y+.781,z-.008,1.083,.581,.188,.243,C,brushed);
          deck(x-.062,y+.842,z-.008,1.087,.584,.026,.248,amber,bronze);
          D(x+.193,y+.759,z,.139,.09,zinc,brushed,17);
          method(.193,.124,0,.346,zinc);
          D(x+.193,y+.369,z,.278,.048,cream,linen,19);
          for(let a of both)D(x-.375,y+.534+.089*a,z+.261,.039,.026,orange,lamp,9);
          part(.193,.746,0,'翻拌桨',(q,g)=>{
             q.disc(0,-.154,0,.027,.348,zinc,brushed,8);
             for(let a of both){
                q.pole([0,-.176,0],[a*.193,-.323,0],.018,zinc,brushed,7);
                q.pole([0,-.385,0],[a*.193,-.323,0],.016,zinc,brushed,7)
             }
             return (n,s)=>omega(g,'y',s*[1.147,2.54,3.942][n],f.yaw)
          });
          for(let k of both){
             const U=x+k*.918;
             D(U,y+.132,z,.127,.264,cloud,plain,12);D(U,y+.283,z,.141,.039,chestnut,walnut,12)
          }
       }else if(t==='globe'){
          platform(0,0,0,.338,ink);D(x,y+.16,z,.056,.29,birch,walnut,11);
          wire(x,y+.678,z,.536,.536,.018,amber,bronze,32);
          P([x,y+.183,z],[x,y+1.217,z],.013,zinc,brushed,7);
          part(0,.68,0,'地球仪 · 球芯',(q,g)=>{
             q.bulb(0,0,0,.451,.451,.451,0x417b94,plain);
             const ll=(lon,lat,r=.456)=>[r*cos(lat)*cos(lon),r*sin(lat),r*cos(lat)*sin(lon)];
             for(let [u,v,w,h,t]of [[.15,.476,.76,.341,-.4],[.704,.196,.269,.318,.3],[.387,-.286,.369,.412,-.64],[1.789,-.501,.35,.21,.28],[2.684,.719,.521,.31,.58],[3.146,.351,.301,.321,-.38],[3.471,-.28,.35,.638,-.283],[5.371,.592,.434,.311,.249],[5.97,.05,.413,.386,.347]]){
                const p=(i,j)=>{
                   const s=j/5,q=w*(.868+.113*cos(j*2.672+u)+.102*sin(j*1.429))*sqrt(max(.007,1-s*s));
                   return ll(u+t*s*h+q*i/4,v+h*s)
                };
                for(let j=-5;j<5;j++)for(let k=-4;k<4;k++)q.face(p(k,j),p(k,j+1),p(k+1,j+1),p(k+1,j),j===4?0xe0d8ae:0x9cb278,stone)
             }
             for(let j of [-1,0,1])for(let k=0;k<19;k++)q.pole(ll(k*2*PI/19,j*.469,.465),ll((k+1)*2*PI/19,j*.469,.465),.004,amber,bronze,4);
             return (n,s)=>omega(g,'y',n*2.094+s*.259,f.yaw)
          });
          journal(m,x-.816,y,z+.187,chestnut);jug(m,x+.827,y,z-.172,.66,ink)
       }else if(t==='clay'){
          deck(x,y,z,1.129,.886,.147,.219,leaf,walnut);
          platform(0,.141,0,.402,ink);
          part(0,.182,0,'成形轮',(q,g)=>{
             q.disc(0,.047,0,.391,.091,birch,walnut,22);
             for(let i=0;i<4;i++)q.panel(0,.096,0,.671,.009,.012,amber,bronze,0,[0,PI*i/4,0]);
             return (n,s)=>omega(g,'y',s*1.04,f.yaw)
          });
          const profiles=[
            [[.142,0],[.192,.019],[.25,.081],[.255,.232],[.212,.313],[.153,.341],[.158,.38],[.129,.383],[.124,.326],[.205,.239],[.179,.107],[.013,.059]],
            [[.096,0],[.119,.039],[.199,.183],[.171,.306],[.074,.446],[.059,.559],[.087,.586],[.071,.598],[.046,.579],[.043,.429],[.013,.303]],
            [[.101,0],[.153,.036],[.253,.091],[.327,.182],[.347,.237],[.329,.244],[.233,.136],[.092,.068],[.011,.061]]
          ];
          profiles.forEach((p,k)=>part(0,.279,0,'陶坯 '+(k+1),(q,g)=>{
             spin(q,0,0,0,p,[C,cloud,bay][k],stone,22);
             for(let j=0;j<9;j++){
                const a=tau*j/9,u=[.249,.191,.302][k],h=[.15,.189,.162][k];
                q.pole([u*cos(a),h,u*sin(a)],[(u+.009)*cos(a),h+.036,(u+.009)*sin(a)],.011,k===1?plum:cream,linen,5)
             }
             return (n,s)=>{g.visible=n===k;omega(g,'y',s*1.04,f.yaw)}
          }));
          for(let s of both){
             let U=x+.876*s;D(U,y+.139,z,.144,.278,s<0?cloud:ink,stone,14);
             for(let k=-1;k<2;k++)P([U+.052*k,y+.173,z],[U+.103*k,y+.472+.046*k,z+.013*k],.017,amber,walnut,6)
          }
       }else if(t==='weigh'){
          platform(0,0,0,.256,C);
          P([x,y+.042,z],[x,y+.941,z],.048,ink,bronze,10);
          P([x,y+.939,z-.16],[x,y+.939,z+.201],.071,amber,bronze,12);
          part(0,.939,.114,'衡杆',(q,g)=>{
             q.panel(0,0,0,1.371,.051,.061,amber,bronze);
             q.panel(0,-.236,.034,.023,.483,.036,plum,bronze);
             return n=>{g.rotation.z=(n-1)*.192}
          });
          for(let side of both)part(.608*side,.937,.114,'吊盘',(q,g)=>{
             for(let k=0;k<3;k++){
                const a=tau*k/3;
                q.pole([0,0,0],[.223*cos(a),-.493,.223*sin(a)],.006,zinc,bronze,6)
             }
             q.disc(0,-.518,0,.237,.047,C,brushed,21);
             q.disc(0,-.486,0,.236,.022,amber,bronze,21);
             if(side===1)for(let k of both){
                q.disc(.097*k,-.391,0,.068,.17,zinc,brushed,10);
                q.disc(.097*k,-.292,0,.04,.041,ink,bronze,9)
             }
             return n=>{g.position.x=f.p(x+.608*side*cos((n-1)*.192),z+.114)[0];g.position.z=f.p(x+.608*side*cos((n-1)*.192),z+.114)[1];g.position.y=y+.939+side*.608*sin((n-1)*.192)}
          });
          for(let k=0;k<3;k++)part(0,0,0,'果实',(q,g)=>{
             const u=k===2?0:k?.09:-.09,h=k===2?-.254:-.392;
             q.bulb(u,h,0,.09,.083,.089,k===0?plum:orange,plain);
             q.pole([u,h+.061,0],[u+.029,h+.121,0],.009,leaf,walnut,6);
             return n=>{const pt=f.p(x-.608*cos((n-1)*.192),z+.114);g.visible=n>=k;g.position.set(pt[0],y+.939-.608*sin((n-1)*.192),pt[1])}
          })
       }else if(t==='seed'||t==='bouquet'){
          if(t==='seed'){
             for(let j of both){
                const U=x+.51*j;
                deck(U,y,z,.895,.941,.181,.092,chestnut,walnut);
                B(U,y+.185,z,.831,.014,.892,0x625044,stone);
                for(let k=0;k<4;k++)pot(m,U+(k%2?.186:-.186),y+.198,z+(k<2?.189:-.189),.678,k+j+11);
                D(U,y+.5,z-.499,.027,1,amber,bronze,8);
                P([U,y+.994,z-.5],[U,y+.994,z+.108],.026,amber,bronze,6);
                D(U,y+.971,z+.107,.099,.029,ink,brushed,12);
                part(.51*j,0,.107,'滴灌',(q,g)=>{
                   for(let n=0;n<7;n++)q.disc((n%2?.021:-.022),.506+n*.061,.027*cos(n*3),.011,.022,foam,lamp,6);
                   return (n,s)=>{g.visible=n===(j<0?1:2);g.position.y=y+.047-.071*(s*3.8%1)}
                })
             }
          }else{
             for(let k of [-1,0,1])part(k*.686,.003,0,'花器',(q,g)=>{
                spin(q,0,0,0,[[.114,0],[.177,.073],[.182,.356],[.11,.449],[.12,.485],[.108,.501],[.084,.473],[.088,.407]],k?cloud:bay,plain,14);
                for(let j=0;j<9;j++){
                   const a=j*2.398+k,h=.783+.331*hash(54+j,24+k),r=.181+.073*cos(a*2),u=r*cos(a),v=r*sin(a);
                   q.pole([0,.294,0],[u,h,v],.009,leaf,plain,5);
                   q.face([u*.319,.466,v*.31],[u*.621+.052,.631,v*.621],[1.349*u,h-.103,v*1.321],[u*.629-.04,.592,v*.661],j%2?leaf:grass,plain);
                   for(let l=0;l<6;l++){
                      const pt=(b,L,H)=>[u+cos((l+b)*tau/6)*L,h+H,v+sin((l+b)*tau/6)*L];
                      q.face(pt(.5,.008,0),pt(.06,.068,.03),pt(.5,.105,.041),pt(.95,.068,.032),[plum,cream,orange][k+1],linen)
                   }
                   q.disc(u,h+.026,v,.026,.039,amber,stone,7)
                }
                return (n,t)=>{
                   const slot=(k-n+4)%3-1,pt=f.p(x+slot*.686,z);
                   g.position.x=pt[0];g.position.z=pt[1];
                   const size=slot?.742:1;g.scale.setScalar(size);g.rotation.y=f.yaw+t*.16
                }
             })
          }
       }else if(t==='surf'){
          deck(x,y,z,2.169,.947,.107,.12,ink,brushed);
          for(let j of both){
             B(x+j*.691,y+.411,z,.086,.659,.176,birch,walnut);
             D(x+j*.688,y+.718,z,.083,.117,zinc,brushed,12)
          }
          part(0,.728,0,'板型',(q,g)=>{
             const edge=(n,s,h0)=>{
                const t=n/22,r=.075+.324*Math.pow(sin(PI*t),.629)*(.988+t*.064)-.074*t**10;
                return [-1.064+2.128*t,.097*(2*t-1)**2+h0,r*s]
             };
             for(let j=0;j<22;j++){
                for(let s of both){
                   q.face(edge(j,0,.043),edge(j,s,.032),edge(j+1,s,.032),edge(j+1,0,.043),s<0?cream:C,stone);
                   q.face(edge(j,s,.032),edge(j,s,-.034),edge(j+1,s,-.034),edge(j+1,s,.032),birch,walnut);
                   q.face(edge(j,0,-.039),edge(j,s,-.034),edge(j+1,s,-.034),edge(j+1,0,-.039),cream,plain);
                   q.face(edge(j,.046*s,.045),edge(j,.108*s,.045),edge(j+1,.108*s,.045),edge(j+1,.046*s,.045),orange,plain)
                }
             }
             for(let v of [-.116,0,.116]){
                q.face([-.633,0,v],[-.721,-.168,v],[-.895,-.193,v],[-.842,.021,v],ink,brushed)
             }
             for(let n of [0,22])q.face(edge(n,1,.032),edge(n,1,-.034),edge(n,-1,-.034),edge(n,-1,.032),birch,walnut);
             return n=>{g.rotation.order='YXZ';g.rotation.x=[.518,-.821,2.494][n]}
          })
       }else if(t==='macro'||t==='proof'){
          member(t==='macro'?'Scope':'Press',x,y,z-.172);
          for(let side of both){
             if(t==='macro'){
                const u=x+side*.739;
                deck(u,y,z,.541,1.058,.201,.052,ink,brushed);
                for(let i=0;i<6;i++){
                   const X=u+(i%2?.109:-.109),Z=z-.34+Math.floor(i/2)*.323;
                   D(X,y+.391,Z,.071,.38,foam,lowE,10);
                   D(X,y+.297,Z,.055,.19,[leaf,amber,bay][i%3],plain,10);
                   D(X,y+.599,Z,.077,.037,cream,bronze,9)
                }
             }else{
                const u=x+side*.814;
                for(let i=-1;i<=1;i++){
                   D(u,y+.126,z+i*.358,.144,.252,[plum,amber,ink][i+1],plain,12);
                   D(u,y+.272,z+i*.358,.148,.041,zinc,bronze,12)
                }
             }
          }
          deck(x,y,z+.413,1.008,.317,.082,.031,cream,plain);
          if(t==='macro'){
             part(0,.107,.413,'载片',(q,g)=>{
                q.panel(0,0,0,.277,.029,.131,bay,lowE);
                q.disc(0,.023,0,.037,.019,grass,plain,9);
                return n=>{const [U,V]=f.p(x+(n-1)*.323,z+.413);g.position.x=U;g.position.z=V}
             });
             for(let i=-1;i<=1;i++)D(x+i*.323,y+.087,z+.413,.075,.015,[grass,amber,orange][i+1],plain,9)
          }else{
             for(let t of [-1,0,1])B(x+t*.207,y+.088,z+.415,.127,.013,.141,bay,linen,0,[0,.497,0]);
             part(0,.099,.414,'色版',(q,g)=>{
                for(let t of [-1,0,1])q.panel(t*.207,0,0,.032,.009,.113,plum,plain,0,[0,.497,0]);
                return n=>{const [U,V]=f.p(x+(n-1)*.066,z+.414);g.position.x=U;g.position.z=V}
             })
          }
       }else{
          salonInstrument(f,m,t,x,y,z,C,part,platform)
       }
    }
    function salonInstrument(f,m,t,x,y,z,C,part,platform){
       const {panel:B,bar:P,plate:deck,disc:D,vase,wire,oval,face:Q}=m;
       if(t==='cook'){
          for(let j of both){
             const U=x+.521*j;
             D(U,y+.053,z,.397,.106,zinc,brushed,18);
             D(U,y+.122,z,.352,.041,orange,lamp,17);
             vase(U,y+.138,z,[[.253,0],[.331,.086],[.349,.282],[.351,.311],[.313,.314],[.306,.198],[.009,.196]],birch,walnut,20);
             for(let l=0;l<2;l++)D(U,y+.272+.136*l,z,.354,.022,chestnut,walnut,22);
             for(let i=0;i<6;i++){
                const a=i*tau/6;
                oval(U+.184*cos(a),y+.389,z+.184*sin(a),.086,.073,.084,j<0?cream:orange)
             }
             D(U,y+.537,z-.391,.018,.955,amber,bronze,8);
             part(.521*j,.452,0,'笼盖',(q,g)=>{
                q.panel(0,.056,-.351,.041,.038,.126,ink,brushed);
                q.disc(0,.038,-.391,.032,.082,zinc,brushed,10);
                q.disc(0,.038,0,.358,.076,birch,walnut,23);
                for(let i=-4;i<5;i++){
                   const v=i*.06,w=2*sqrt(.341*.341-v*v);
                   q.panel(v,.078,0,.024,.008,w,chestnut,walnut)
                }
                for(let k of both)q.panel(k*.078,.105,0,.036,.063,.055,chestnut,walnut);
                q.panel(0,.141,0,.187,.037,.046,chestnut,walnut);
                return n=>{g.position.y=y+.452+n*.187}
             })
          }
       }else if(t==='roast'||t==='pour'){
          const filter=t==='pour',a=filter?C:chestnut;
          deck(x,y,z,1.839,1.08,.056,.117,chestnut,walnut);
          for(let j=-6;j<=6;j++)B(x+.129*j,y+.061,z,.009,.014,.982,birch,walnut);
          const U=x-.184;
          if(filter){
             for(let j of both){
                D(U+j*.279,y+.407,z-.051,.019,.698,amber,bronze,9);
                P([U+j*.261,y+.631,z-.091],[U+j*.261,y+.631,z+.129],.018,amber,bronze)
             }
             B(U,y+.661,z,.606,.037,.357,C,brushed);
             vase(U,y+.674,z,[[.061,0],[.162,.193],[.147,.199],[.134,.146],[.053,.026]],cloud,plain,16);
             D(U,y+.804,z,.124,.011,chestnut,stone,12);
             vase(U,y+.064,z,[[.106,0],[.174,.029],[.176,.158],[.099,.263],[.122,.328],[.109,.33],[.089,.269]],foam,lowE,19);
             wire(U+.184,y+.229,z,.087,.087,.013,amber);
             part(-.184,.081,0,'滤液',(q,g)=>{
                q.disc(0,.074,0,.122,.137,0x773c20,plain,16);
                return n=>{g.scale.y=.18+n*.621}
             });
             part(-.184,.353,0,'萃取',(q,g)=>{
                q.disc(0,.139,0,.012,.374,0x8b542a,plain,7);
                return n=>{g.visible=n===1}
             });
             jug(m,x+.576,y+.069,z-.122,1.313,ink)
          }else{
             platform(-.492,.062,-.044,.264,zinc);
             P([x-.492,y+.096,z-.044],[x-.492,y+.609,z-.044],.04,amber,bronze,8);
             P([x-.492,y+.592,z-.044],[x-.287,y+.592,z-.046],.039,amber,bronze,8);
             part(-.287,.595,-.043,'侧提壶',(q,g)=>{
                spin(q,0,-.133,0,[[.11,0],[.199,.063],[.217,.177],[.117,.286],[.131,.309],[.028,.339],[.009,.371]],a,plain,15);
                q.pole([.116,-.013,0],[.327,.137,0],.037,a,plain,10);
                q.hoop(0,.199,0,.17,.014,ink,bronze,'z',17);
                return n=>{g.rotation.order='YXZ';g.rotation.z=-n*.221}
             })
          }
          for(let j=-1;j<=1;j++){
             const u=x+.507+j*.271;
             D(u,y+.088,z+.312,.112,.038,cream,plain,14);
             vase(u,y+.104,z+.312,[[.057,0],[.087,.122],[.084,.131],[.073,.131],[.057,.047],[.018,.027]],j?cloud:C,plain,12);
             part(.507+j*.271,.135,.312,'茶汤',(q,g)=>{
                q.disc(0,.023,0,.058,.028,birch,stone,10);
                return n=>{g.visible=filter?n===2:n>0&&n>=j+1;g.position.y=y+.141+.019*n}
             })
          }
       }else if(t==='record'){
          deck(x-.138,y,z,1.662,.986,.149,.067,chestnut,walnut);
          deck(x-.138,y+.146,z,1.632,.947,.043,.062,zinc,brushed);
          D(x-.334,y+.196,z,.416,.046,ink,plain,32);
          part(-.334,.226,0,'唱盘',(q,g)=>{
             for(let i=0;i<4;i++)q.disc(0,i*.004,0,.381-i*.066,.008,i%2?0x28353c:ink,plain,33);
             q.disc(0,.021,0,.128,.011,plum,stone,19);
             q.disc(0,.038,0,.009,.049,amber,bronze,8);
             q.panel(-.041,.029,-.068,.075,.003,.028,cream,linen);
             for(let k=0;k<20;k++)q.panel(.391*cos(k*PI/10),.002,.391*sin(k*PI/10),.015,.008,.016,amber,bronze);
             return (n,time)=>{g.rotation.y=f.yaw+time*[.862,1.765,2.481][n]}
          });
          D(x+.433,y+.278,z-.292,.063,.184,ink,brushed,10);
          P([x+.433,y+.351,z-.292],[x+.152,y+.316,z+.132],.015,amber,bronze);
          P([x+.152,y+.316,z+.132],[x-.051,y+.284,z+.153],.017,amber,bronze);
          B(x-.059,y+.277,z+.15,.092,.057,.059,cloud,plain);
          for(let j=-1;j<=1;j++)D(x+.396+j*.121,y+.221,z+.34,.039,.066,j?ink:C,brushed,12);
          B(x+.907,y+.369,z-.091,.254,.734,.694,C,walnut);
          for(let h of [.207,.511]){
             P([x+.907,y+h,z+.245],[x+.907,y+h,z+.268],.101,ink,brushed,17);
             P([x+.907,y+h,z+.261],[x+.907,y+h,z+.279],.043,amber,bronze,13)
          }
       }else if(t==='weave'){
          for(let j of both){
             B(x+.838*j,y+.617,z,.113,1.214,.174,birch,walnut);
             B(x+.838*j,y+.037,z,.127,.074,1.074,chestnut,walnut);
             P([x+.838*j,y+.777,z],[x+.838*j,y+.079,z-.456],.031,ink,brushed,6)
          }
          for(let h of [.242,1.147])P([x-.913,y+h,z],[x+.913,y+h,z],.061,birch,walnut,12);
          for(let j=0;j<19;j++){
             const U=x+(j-9)*.071;
             P([U,y+.211,z],[U,y+1.147,z],.008,j%2?cream:birch,linen,4);
             for(let k=0;k<9;k++){
                const h=y+.271+k*.057,d=(j+k)%2===0?.013:-.013;
                Q([U-.031,h,z+d],[U+.031,h,z+d],[U+.031,h+.056,z-d],[U-.031,h+.056,z-d],[C,cloud,ink,orange][(k+Math.abs(j-9))%4],linen)
             }
          }
          part(0,.823,.067,'梭子',(q,g)=>{
             q.pole([-.174,0,0],[.174,0,0],.041,C,walnut,10);
             q.pole([-.082,0,0],[.082,0,0],.052,cream,linen,10);
             return (n,time)=>{
                const [X,Z]=f.p(x+(n-1)*.369+.113*sin(time*3),z+.067);g.position.x=X;g.position.z=Z
             }
          })
       }else if(t==='photo'){
          deck(x,y,z,1.444,1.076,.087,.163,ink,walnut);
          B(x,y+.613,z-.426,1.431,1.078,.068,0x98b6b9,linen);
          B(x,y+1.133,z-.443,1.478,.044,.076,ink,brushed);
          for(let j of both){
             D(x+.932*j,y+.46,z,.019,.901,zinc,bronze,8);
             D(x+.932*j,y+.041,z,.132,.082,ink,brushed,12);
             B(x+.929*j,y+.876,z,.259,.455,.427,ink,linen,0,[0,-j*1.199,0]);
             B(x+.728*j,y+.876,z+.079,.232,.434,.018,cream,lamp,0,[0,-j*1.199,0]);
          }
          platform(0,.087,.017,.342,amber);
          part(0,.136,.017,'旋台',(q,g)=>{
             q.disc(0,.041,0,.329,.076,cream,stone,22);
             spin(q,-.071,.076,-.019,[[.084,0],[.178,.074],[.194,.183],[.109,.349],[.061,.448],[.058,.576],[.041,.576],[.037,.4]],C,plain,18);
             q.hoop(.064,.302,-.027,.104,.014,amber,bronze,'z',18);
             spin(q,.148,.076,.14,[[.076,0],[.111,.053],[.098,.144],[.069,.208],[.049,.224],[.032,.109]],plum,plain,15);
             return n=>{g.rotation.y=f.yaw+n*tau/3}
          });
          for(let j=-2;j<=2;j++)B(x+j*.134,y+.103,z+.456,.122,.027,.066,[ink,zinc,bay,cloud,cream][j+2],plain)
       }else if(t==='chart'){
          deck(x,y,z,1.967,1.116,.108,.207,bay,stone);
          const U=x-.473;
          D(U,y+.156,z-.132,.343,.116,zinc,stone,9);
          for(let i=0;i<4;i++){
             const h=y+.214+i*.162;
             vase(U,h,z-.132,[[.179-i*.019,0],[.157-i*.019,.162]],i%2?plum:cream,plain,16)
          }
          D(U,y+.867,z-.132,.189,.027,ink,brushed,16);
          D(U,y+.967,z-.132,.097,.177,cream,lamp,16);
          vase(U,y+1.051,z-.132,[[.144,0],[.139,.029],[.021,.116],[.008,.166]],ink,bronze,14);
          for(let i=0;i<10;i++){
             const a=i*tau/10;
             P([U+.161*sin(a),y+.872,z-.132+.161*cos(a)],[U+.161*sin(a),y+.962,z-.132+.161*cos(a)],.006,amber,bronze,5)
          }
          part(.367,.111,.029,'沿岸航线',(q,g)=>{
             q.panel(0,.041,0,.213,.082,.464,chestnut,walnut,0,[0,0,0]);
             q.pole([0,.081,0],[0,.662,0],.009,amber,bronze,8);
             for(let s of both)for(let k=0;k<4;k++){
                const pt=(n,h)=>[.062*sin(n*PI/4)*(1-h),.104+h*.508,s*(.012+.069*n*(1-h))];
                q.face(pt(k,0),pt(k+1,0),pt(k+1,.957),pt(k,.957),s===1?cream:orange,linen)
             }
             return (n,time)=>{g.rotation.y=f.yaw+n*tau/3+.38*sin(time*.697)}
          })
       }
    }
    function signs(n){
       const spans=n.signs;
       if(!spans.length)return;
       // A single per-room atlas, including the mirrored-plan lettering.
       const w=512,h=124,rows=spans.length,tex=R8.canvasTexture(w,h*rows,p=>{
          spans.forEach((label,j)=>{
             const v=j*h;
             p.fillStyle='#1f3943';p.fillRect(0,v,w,h);
             p.fillStyle='#d3a169';p.fillRect(12,v+11,6,h-22);
             p.fillStyle='#fff0d4';p.textAlign='center';
             p.font='600 52px "PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif';
             p.fillText(label.title,w/2,v+62,w-46);
             p.fillStyle='#b8d5c9';p.font='500 26px "PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif';
             p.fillText(label.caption,w/2,v+103,w-49)
          })
       },'街坊 · 门牌');
       const pos=[],uv=[],ix=[];
       spans.forEach(({x,y,z,w,d,angle},j)=>{
          for(let [a,t] of [[0,0],[1,0],[1,1],[0,1]]){
             const u=(a-.5)*w;
             pos.push(x+u*cos(angle),y+(t-.5)*d,z-u*sin(angle));
             uv.push(.004+.992*a,1-(j+.019+.962*(1-t))/rows)
          }
          const k=j*4;ix.push(k,k+1,k+2,k,k+2,k+3)
       });
       const geom=new T.BufferGeometry();
       geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
       geom.setIndex(ix);geom.computeVertexNormals();
       const m=n.signMat=new T.MeshBasicMaterial({map:tex});m.name='街坊 · 工坊导览';
       R8.draw(n.group,geom,m,'街坊 · 导览牌',false)
    }
    function stage(r){
       let n=held.get(r);
       if(!n){
          const g=group('街坊补间 · '+r.id,root,r.b.x,r.y,r.b.z,r.b.a),base=group('房间 · '+r.k,g);
          base.scale.x=r.b.hand;
          n={group:g,base,batch:model(base,false),signs:[],mechanisms:{},instances:[],shade:HarborStudio103.grounding(base)};
          lay(r,n);n.batch.end();n.shade.end();
          n.quality=OfficeObjects104.attach(base,n.instances);
          signs(n);
          delete n.batch;delete n.instances;delete n.shade;
          for(const list of Object.values(n.mechanisms))for(let m of list)m.set?.(0,0,0)
       }else held.delete(r);
       held.set(r,n);n.group.visible=true;
       n.quality(rank>0&&(playing===r||hypot(r.b.x-eye.x,r.b.z-eye.z)<(rank===1?9:17.8)));
       if(n.signMat)n.signMat.color.setScalar(.878+.111*nightMix.value);
       return n
    }
    function begin(cam,q){
       eye=cam.position;rank=q;
       for(let n of held.values())n.group.visible=false
    }
    function show(b,k){
       const r=region(b,k);if(r)stage(r)
    }
    function end(){
       while(held.size>4){
          const pair=[...held].find(([r,n])=>!n.group.visible&&r!==playing);
          if(!pair)break;
          const [r,n]=pair;held.delete(r);n.group.removeFromParent();
          n.group.traverse(o=>{
             if(!o.isMesh)return;
             if(o.isInstancedMesh)o.dispose();
             if(!o.geometry.userData.shared104)o.geometry.dispose()
          });
          if(n.signMat){n.signMat.map.dispose();n.signMat.dispose()}
       }
    }
    function visit(r,a){
       let close=false,mode=0,time=0,playingNow=true;
       const n=stage(r),pieces=n.mechanisms[a.phase]||[],subject=a.subject;
       const s={kind:'townSeat',title:a.title,buttons:[],scope104:a.phase==='vista'&&r.window===0};
       const set=()=>{for(const m of pieces)m.set?.(mode,time,playingNow)};
       const config=controls[subject];
       if(config)s.buttons.push(['KeyQ',config[0],()=>{mode=(mode+1)%config[1].length;set()}]);
       if(a.phase==='lobby'||subject==='album')s.buttons.push(['KeyQ','翻阅画册',()=>{Trips.leave(true);upperAlbum10(r.b,r.k,r.type)}]);
       s.buttons.push(['KeyC',()=>close?'还原广角':'拉近',()=>{close=!close;s.pan=s.tilt=0}]);
       if(config&&config[2])s.buttons.push(['Space',()=>playingNow?'暂停':'继续',()=>{playingNow=!playingNow;set()}]);
       s.buttons.push(['KeyF','留影',()=>Trips.snapshot(r.b.name+' · '+a.title)],['KeyE','离开',()=>Trips.leave(true),'main']);
       s.enter=()=>{playing=r;set()};
       s.tick=dt=>{
          if(playingNow&&config?.[2]){time+=dt;set()}
          Trips.status(a.title,(config?config[1][mode]+'　·　':'')+'拖动环顾 · F 留影')
       };
       s.lens=()=>{
          const p=a.eye,t=a.look,dx=t.x-p.x,dz=t.z-p.z;
          Trips.camera(p.x,p.y,p.z,Math.atan2(dx,-dz)+s.pan,Math.atan2(t.y-p.y,hypot(dx,dz))+s.tilt,close?Math.max(26,a.fov*.621):a.fov)
       };
       s.free=()=>{playing=null;mode=time=0;playingNow=false;set()};
       Trips.begin(s)
    }
    function propose(b,k,u,v,offer){
       const r=region(b,k);if(!r)return;
       for(let a of r.actions){
          if((u-a.u)**2+(v-a.v)**2>1.383**2)continue;
          if(a.phase==='side'&&u*r.side<10.803)continue;
          if(a.phase==='front'&&(v<4.616||v>8.001||u> -1.609))continue;
          if(a.phase==='vista'&&v<5.792)continue;
          if(a.phase==='lobby'&&(v< -3.191||v>-.638))continue;
          offer(a.u,a.v,a.title,()=>visit(r,a))
       }
    }
    return {register,title,subline,propose,show,begin,end,directory,describe}
 })();
 // Storefront service bays, rear window galleries and roof outlooks.
 // The host's actual floor heights, clipped perimeter and handed plan
 // remain authoritative. These rooms exist only on the dry district lots.
 const promenade1042=(()=>{
   const {model,plain,brushed,group}=R8,{walnut,bronze,linen,stone,lamp,lowE,round,spin}=Finish10;
   const S=[-1,1],cream=0xf1e8d3,blue=0x224552,coal=0x283741,brass=0xc6985e,glow=0xffe9bc,
     steel=0x688088,teal=0x3e7875,oak=0xbb8655,wood=0x7c4933,leaf=0x658453,rust=0xaa5034;
   const shopTitles=['烘焙整形台','花材压制室','装订与拓印','谷物分装间','船用绳结台','底片检视室','香料研磨间','焙茶闻香室'];
   const shopVerbs=['观察面包纹样','看压花与干燥架','看折页和压合','看粮仓与手秤','看缆绳与滑轮','看胶卷与透光板','辨认香料与石臼','看烘茶与茶样'];
   const galleryTitles=['行旅藏箱廊','海岛釉色廊','林间标本廊','岸线模型廊'];
   const roofTitles=['岸景取景台','双筒观景台','远岸望台','镜头观测台'];
   const paint=[0xa9623d,0x61816c,0x31536d,0x417981,0x416874,0x595668,0x9e5440,0x576548];
   const host=new WeakMap(),all=[];
   // The rotated produce aisle needs an extra shoulder of room for
   // the westmost drink on the original market counter.
   const bayZ=kind=>kind===3?7.562:7.325;
   function install(b){
      if(b.town.marine)return;
      const floors=[];host.set(b,floors);
      for(let k=0;k<=b.n;k++){
         const level=b.level[k],seed=b.code+31*b.no+13*k,office=studio104?.active(b,k),home=SuiteLife10.get(b,k)?.plan.home;
         const deep=b.d>=10.7,rooftop=k===b.n;
         const theme=(office?[3,3,1,0,0,3,2,2][office.id]:home?(seed%2?0:2):!k?[1,2,0,0,3,3,1,2][b.kind]:(seed+Math.floor(seed/6))%4);
         const r={b,k,y:level,theme,deep,roof:rooftop,mode:(seed+Math.floor(seed/11))%4,actions:[]};
         floors.push(r);all.push(r);
         const solid=(x,z,w,d,top,tag='display',bottom=0)=>{
            const p=b.at(x,z);block(p.x,p.z,w,d,b.a/rad,level+bottom,level+top,tag)
         };
         const point=(kind,name,u,v,label)=>r.actions.push({kind,name,u,v,label:name+' · '+label,...b.at(u,v,level)});
         if(rooftop){
            solid(-5.485,6.794,1.284,1.481,1.953,'telescope');
            solid(-7.017,6.964,1.069,.914,1.089);
            solid(5.413,6.834,3.716,1.494,1.201,'bench');
            point('scope',roofTitles[r.mode],-5.485,5.308,'眺望街景');
            point('deck','露天卧榻',3.018,6.581,'坐看天际线');
            continue
         }
         // Keep the full original end passages around the structural lining.
         // The shallowest floor still has 1.23 m beside the cases.
         solid(0,-8.317,18.866,.243,2.979,'lining');
         solid(.24,-8.227-(deep?.34:.188),6.981,deep?.69:.399,1.948);
         solid(-6.721,deep?-8.664:-8.407,3.346,deep?.912:.389,deep?1.218:1.626,'bench');
         solid(6.539,-8.383,3.564,.383,1.913);
         solid(0,-8.485,18.87,.643,3.143,'light',2.772);
         const rear=-(b.d+8.208)*.5-(deep?.301:.205);
         point('collection',galleryTitles[theme],.321,rear,'近看馆藏');
         if(!k){
            // A walk-in booth in the open bay to the right of the till.
            // The central door, adjacent till and street glazing keep their axes.
            solid(-11.047,bayZ(b.kind),.136,2.981,2.974,'partition');
            for(let s of S){
               solid(-10.117,bayZ(b.kind)+s*1.441,1.957,.129,2.974,'partition');
               solid(-9.211,bayZ(b.kind)+s*1.142,.167,.621,2.94,'partition')
            }
            solid(-10.117,bayZ(b.kind),1.972,2.991,3.143,'light',2.754);
            solid(-9.211,bayZ(b.kind),.182,1.681,2.991,'lintel',2.318);
            solid(-10.698,bayZ(b.kind),.674,2.599,2.313,'equipment');
            solid(10.281,7.969,1.553,1.434,1.388,'bench');
            point('craft',shopTitles[b.kind],-9.713,bayZ(b.kind),shopVerbs[b.kind])
         }
      }
   }
   const room=(b,k)=>host.get(b)?.[k];
   function names(b,k){return room(b,k)?.actions.map(a=>a.name)||[]}
   function describe(){
      return all.map(r=>({town:r.b.town.key,address:r.b.no,floor:r.k+1,deep:r.deep,
         stations:r.actions.map(({x,y,z,label,kind})=>({x,y,z,label,kind}))}))
   }
   function kit(parent){
      const m=model(parent,false),sh=HarborStudio103.grounding(parent);
      const B=m.panel,D=m.disc,P=m.pole,F=m.face;
      const deck=(x,y,z,w,d,h,r,c,M=walnut)=>round(m,x,y,z,w,d,h,r,c,M,3);
      const lathe=(x,y,z,profile,col,M=stone,L=14)=>spin(m,x,y,z,profile,col,M,L);
      const card=(x,y,z,title)=>{const label=signFace(parent,x,y,z,title,'',1.415,coal,0);label.name='廊间门牌'};
      const light=(x,y,z,w)=>{B(x,y,z,w,.051,.121,coal,brushed);B(x,y-.031,z,w-.054,.013,.081,glow,lamp)};
      const line=(a,b,r,col=brass,M=bronze,n=6)=>P(a,b,r,col,M,n);
      const end=()=>{m.end();sh.end()};
      return {B,D,P,F,m,sh,deck,lathe,card,light,line,end}
   }
   function bench(K,x,z,w,accent,outdoor){
      const {B,D,deck,sh,line}=K;
      for(let s of S){
         const u=x+s*(w*.5-.215);
         for(let t of S)line([u+s*.048,.056,z+t*.364],[u,.344,z+t*.271],.032,coal,brushed,7);
         B(u,.071,z,.096,.057,.821,coal,brushed);
         line([u,.282,z-.339],[u,.917,z-.467],.031,brass);
         B(u,.268,z,.112,.042,.787,coal,brushed)
      }
      deck(x,.289,z,w,.899,.074,.104,wood);
      const count=outdoor?3:2;
      for(let j=0;j<count;j++){
         const u=x+(j-(count-1)*.5)*(w-.081)/count;
         deck(u,.36,z+.039,(w-.081)/count-.019,.757,.151,.083,cream,linen);
         B(u,.713,z-.271,(w-.081)/count-.028,.478,.179,accent,linen,.057,[.156,0,0]);
         B(u,.517,z+.416,(w-.081)/count-.099,.012,.013,accent,linen)
      }
      for(let i=0;i<6;i++)B(x,.436+i*.094,z-.377-i*.013,w-.082,.068,.028,i?oak:wood,walnut);
      if(outdoor){
         for(let s of S){
            B(x+s*(w/2-.172),.648,z+.023,.299,.316,.53,0xc9d4ce,linen,.062,[.14,.1*s,-.191*s]);
            line([x+s*(w/2-.039),.408,z+.366],[x+s*(w/2-.039),.735,z+.366],.023);
            B(x+s*(w/2-.039),.735,z,.061,.049,.777,oak,walnut)
         }
      }
      sh(x,.042,z,w+.297,1.189)
   }
   function outlook(root,v){
      const K=kit(root),{B,D,P,line,m,deck,light,sh}=K,c=[teal,blue,rust,steel][v];
      const x=-5.485,z=6.794;
      D(x,.091,z,.494,.111,coal,brushed,20);
      D(x,.168,z,.348,.052,brass,bronze,22);
      if(v%2){
         for(let s of S){
            B(x+s*.183,.811,z,.084,1.264,.146,steel,brushed);
            B(x+s*.183,.361,z,.121,.287,.174,c,bronze)
         }
         B(x,1.348,z,.473,.121,.212,c,brushed);
      }else{
         D(x,.779,z,.141,1.221,c,brushed,16);
         for(let h of [.206,.258,1.191,1.261])D(x,h,z,.161,.032,brass,bronze,14);
         D(x,1.354,z,.218,.124,coal,brushed,17)
      }
      for(let s of S){
         B(x+.257*s,1.478,z,.043,.314,.179,brass,bronze);
         P([x+.287*s,1.623,z],[x+.219*s,1.623,z],.067,coal,brushed,12)
      }
      B(x,1.624,z,.474,.094,.127,steel,brushed);
      for(let u of v%2?[-.119,.119]:[0]){
         const a=v%2?.101:.155;
         const ring=(from,to,r,col,mt=brushed)=>P([x+u,1.624+from*.043,z+from],[x+u,1.624+to*.043,z+to],r,col,mt,18);
         ring(-.362,.153,a,c);ring(.138,.464,a*1.095,coal);
         ring(-.49,-.317,a*.711,brass,bronze);ring(-.546,-.457,a*.588,coal);
         ring(-.554,-.543,a*.415,0x326180,lowE);ring(.451,.489,a*1.099,brass,bronze);
         ring(.485,.496,a*.879,0x416f82,lowE);
         for(let i=0;i<6;i++)ring(-.04+i*.027,-.028+i*.027,a*1.039,steel);
      }
      const U=-7.017,V=6.964;
      deck(U,.039,V,.818,.746,.071,.118,coal,brushed);
      B(U,.411,V,.664,.651,.424,c,walnut);
      deck(U,.739,V,.969,.819,.068,.081,cream,stone);
      D(U,.826,V,.348,.047,brass,bronze,32);
      D(U,.856,V,.317,.034,blue,brushed,32);
      for(let j=0;j<24;j++){
         const a=j*PI/12;
         B(U+.256*sin(a),.878,V+.256*cos(a),.012,.011,j%3?.04:.092,cream,plain,0,[0,a,0])
      }
      for(let s of S)K.F([U,.896,V+.234*s],[U+.052,.89,V],[U,.889,V-.021*s],[U-.052,.89,V],s>0?rust:cream,bronze);
      D(U,.909,V,.029,.026,brass,bronze,9);
      sh(x,.043,z,1.64,1.46);sh(U,.042,V,1.222,1.138);
      bench(K,5.413,6.835,3.527,c,true);
      // Feet and the leading edge rest on existing roof decking.
      for(let j=-1;j<=1;j++)B(5.413,.048,6.303+.035*j,3.43,.012,.018,c,walnut);
      K.end()
   }
   const prints=new Map();
   function framedStudy(g,x,id){
      if(!prints.has(id))prints.set(id,HarborStudio103.portrait(id,'回廊 · 手绘习作',300,184));
      R8.printOn(g,prints.get(id),x,2.054,.173,1.398,.863,0,false)
   }
   function gallery(g,t,deep){
      // All coordinates are measured off the finished wall, facing out to
      // the continuous window. Retain both ends of the escape route.
      const K=kit(g),{B,D,F,line,lathe,sh,deck,m,light}=K,c=[wood,teal,leaf,blue][t];
      B(0,1.507,.039,18.78,2.932,.08,t===1?0xd1d6d1:0xe0d8c8,linen);
      B(0,.089,.103,18.819,.108,.109,coal,brushed);
      B(0,2.927,.219,18.858,.136,.447,wood,walnut);
      for(let i=-4;i<=4;i++)light(i*2.041,2.851,.36,1.675);
      for(let s of S){
         for(let j=0;j<3;j++)B((3.691+j*.123)*s,1.537,.142,.053,2.723,.149,j===1?brass:c,walnut);
         // At each corner the reveal is visible from the side shop.
         for(let j=0;j<8;j++)B((8.531+j*.114)*s,1.499,.134,.081,2.739,.106,j%3?oak:wood,walnut,0,[0,s*.308,0]);
      }
      const tray=deep?.647:.375;
      const top=t===0?.22:t===1?.744:t===2?.652:.793;
      B(-.24,top/2+.016,.096,6.791,top,.101,c,walnut);
      for(let j=-2;j<=2;j++){
         const x=j*1.557-.24;
         for(let s of S)B(x+s*.077,top*.469,.083+tray*.5,.044,top-.011,tray-.056,coal,brushed);
         B(x,top*.75,.229,.226,.031,.239,brass,bronze);
      }
      deck(-.24,top-.043,.017+tray*.5,6.905,tray,.068,.043,t===3?0x69868b:oak,walnut);
      sh(-.24,.012,.25,7.122,tray+.381);
      const v=.044+tray*.5;
      if(t===0){
         // Luggage fragments: leather bands return over the rounded lid.
         for(let i=-4;i<=4;i++){
            const x=i*.736-.241,w=.621-Math.abs(i%3)*.071,h=.506+.089*((i+4)%4),tone=[teal,rust,oak,blue][(i+4)%4];
            for(let s of S)line([x+s*.181,top+.067,v-.083],[x+s*.181,top+.067,v+.083],.046,coal,brushed,8);
            deck(x,top+.105,v,w,.267,h,.048,tone,walnut);
            for(let s of S){
               B(x+s*w*.297,top+.104+h*.5,v+.139,.029,h,.016,wood,walnut);
               B(x+s*w*.297,top+.109+h,v,.029,.014,.253,wood,walnut);
               B(x+s*w*.297,top+.772*h,v+.15,.049,.073,.011,brass,bronze);
               B(x+.086*s,top+.147+h,v,.023,.093,.021,steel,brushed)
            }
            B(x,h+top+.188,v,.196,.036,.031,coal,brushed);
            B(x+.077,h*.619+top,v+.149,.062,.107,.013,cream,linen,0,[0,0,.264])
         }
         for(let j=-2;j<=2;j++){
            const x=j*1.36-.246;
            B(x,1.883,.112,1.167,.414,.051,wood,walnut);
            for(let n=-3;n<4;n++)B(x+n*.14,1.884,.149,.086,.209+.102*cos(j+n),.039,[cream,teal,brass][(n+3)%3],linen)
         }
      }else if(t===1){
         // Wheel-thrown porcelain study; interiors and the foot ring both
         // remain visible when the visitor looks along the shelf.
         for(let i=-6;i<=6;i++){
            const x=i*.496-.244,r=.136+.017*(i%2),h=.392+.16*((i+6)%4),col=[teal,cream,rust,blue][(i+6)%4];
            lathe(x,top+.027,v,[[.064,0],[.066,.041],[r,.108],[r,h*.47],[.055,h-.081],[.073,h],[.056,h],[.043,h-.081],[.021,h-.173]],col,stone,12);
            D(x,h*.468+top+.023,v,r+.004,.025,brass,bronze,12)
         }
         for(let i=-4;i<=4;i++){
            const x=i*.72-.251;
            line([x,2.112,.07],[x,2.112,.144],.287,i%2?blue:cream,stone,17);
            line([x,2.112,.146],[x,2.112,.163],.143,i%2?brass:teal,stone,14);
         }
      }else if(t===2){
         for(let j=0;j<5;j++){
            const x=(j-2)*1.336-.264;
            B(x,1.668,.109,1.097,1.738,.046,wood,walnut);
            B(x,1.67,.143,1.004,1.645,.023,cream,linen);
            const pt=i=>[x+.184*sin(i*.681+j),.984+.107*i,.178];
            for(let i=0;i<12;i++){
               const p=pt(i),q=pt(i+1),a=p[0],h=p[1],s=i%2?1:-1;
               line(p,q,.008,leaf,plain,5);
               F(p,[a+.124*s,h-.002,.212],[a+.238*s,h+.113,.237],[a+.09*s,h+.098,.216],i%2?teal:leaf,linen)
            }
            const y=top+.027;
            D(x,y+.116,v,.092,.232,0x64968a,lowE,11);D(x,y+.249,v,.106,.052,wood,walnut,11);
            D(x,y+.064,v,.066,.128,rust,stone,9)
         }
      }else{
         // Five small shipyard studies with masts, split sails and a keel.
         for(let j=-2;j<=2;j++){
            const x=j*1.313-.242,y=top+.047;
            deck(x,y-.022,v,1.11,.272,.061,.061,wood);
            for(let s of S)line([x+.297*s,y+.039,v],[x+.297*s,y+.136,v],.029);
            for(let s of S){
               const edge=(u,vv)=>[x+.566*u,y+.089+.208*vv+.051*u*u,v+s*(.061+.075*vv)*(1-u*u)];
               for(let n=0;n<8;n++)F(edge(n*.25-1,0),edge(n*.25-1,1),edge(n*.25-.75,1),edge(n*.25-.75,0),j%2?teal:rust,walnut);
               const sail=(t,l)=>[x+s*(.029+.39*t)*(1-l),y+.376+l*(.53+.078*cos(j)),v+.096*sin(PI*t)*(1-l)];
               for(let i=0;i<5;i++)F(sail(i/5,0),sail((i+1)/5,0),sail((i+1)/5,.96),sail(i/5,.96),s>0?cream:0xd69c5b,linen)
            }
            D(x,y+.639,v,.014,.764,brass,bronze,7)
         }
      }
      // Different uses for the two ends. Large windows get a real rest
      // bay; narrow windows have wall trays and enough shoulder clearance.
      if(deep)bench(K,6.721,.469,3.169,c,false);
      else{
         B(6.721,.794,.176,3.293,1.52,.171,c,walnut);
         for(let j=0;j<3;j++){
           const h=.269+j*.436;
           B(6.721,h,.242,3.311,.044,.281,oak,walnut);
           for(let i=0;i<8;i++)B(5.321+i*.402,h+.181,.268,.379,.296,.164,i%2?cream:brass,linen)
         }
      }
      for(let j of [-1,1]){
         const x=6.718+j*.788;
         B(x,2.054,.128,1.456,.929,.079,wood,walnut);
         framedStudy(g,x,31+2*t+(j>0?1:0))
      }
      if(t===0||t===3)for(let i=0;i<3;i++){
         const x=-6.539+(i-1)*1.167;
         B(x,1.107,.169,1.124,1.566,.177,blue,walnut);
         for(let j=0;j<4;j++){
            const z=.264,h=.396+.369*j;
            B(x,h,z,1.157,.043,.217,oak,walnut);
            for(let l=0;l<5;l++){
               const u=x-.421+.206*l;
               B(u,h+.171,z,.172,.294,.166,[cream,teal,rust,leaf,steel][(i+j+l+t)%5],linen);
               B(u,h+.224,z+.087,.091,.046,.011,cream,plain)
            }
         }
      }else if(t===1){
         B(-6.539,.891,.14,3.363,1.416,.103,blue,walnut);
         for(let i=-2;i<=2;i++)for(let j=0;j<=1;j++){
            const x=-6.539+i*.632,h=.655+j*.632;
            line([x,h,.171],[x,h,.28],.272,(i+j)%2?0xddb18e:cream,stone,16);
            line([x,h,.278],[x,h,.298],.163,(i+j)%2?rust:teal,stone,15);
            line([x,h,.296],[x,h,.323],.105,cream,stone,12)
         }
      }else{
         B(-6.539,.877,.118,3.332,1.455,.081,wood,walnut);
         for(let j=-2;j<=2;j++){
            const x=-6.539+j*.629;
            B(x,.887,.173,.532,1.249,.044,cream,linen);
            line([x,.327,.216],[x,.977,.218],.007,leaf);
            for(let k=0;k<10;k++){
               const a=k*PI*.2+.41*j;
               const pt=(s,n,h)=>[x+n*cos(a+s),.994+n*sin(a+s),h];
               F(pt(-.16,.021,.234),pt(-.252,.129,.268),pt(-.041,.224,.241),pt(.197,.142,.232),j%2?rust:teal,linen)
            }
            line([x,.994,.213],[x,.994,.281],.057,brass)
         }
      }
      K.end()
   }
   function booth(base,t){
      const g=group('临街 · '+shopTitles[t],base,-10.117,0,bayZ(t),PI*.5);
      const K=kit(g),{B,D,m,F,deck,line,light,sh,lathe}=K,c=paint[t];
      B(0,1.451,-.93,2.941,2.892,.127,c,walnut);
      B(0,2.963,0,2.969,.109,1.962,cream,stone);
      B(0,2.859,.016,2.881,.103,1.884,oak,walnut);
      deck(0,.008,0,2.874,1.964,.012,.103,0xb6c2bd,linen);
      for(let s of S){
         B(1.441*s,.303,-.004,.13,.592,1.936,c,walnut);
         B(1.441*s,1.638,0,.039,2.109,1.864,0xa7cfce,lowE);
         B(1.441*s,2.783,0,.131,.259,1.952,coal,brushed);
         for(let j=-1;j<2;j++)B(1.441*s,1.62,j*.831,.114,2.108,.045,brass,bronze);
         for(let h of [.611,1.163,1.208])B(1.441*s,h,0,.071,.023,1.884,cream,linen);
         const U=1.142*s;
         B(U,1.503,.901,.617,2.968,.127,wood,walnut);
         for(let i=-2;i<=2;i++)B(U+i*.106,1.541,.973,.046,2.743,.036,i===0?brass:c,walnut);
         B(.839*s,1.167,.917,.061,2.311,.135,brass,bronze);
         light(0,2.792,.552*s,2.684)
      }
      B(0,2.625,.906,1.708,.615,.157,c,walnut);
      K.card(0,2.578,.992,shopTitles[t]);
      // Drawer fronts, rails and slim stone slab face the cashier aisle.
      B(0,.394,-.614,2.499,.753,.48,wood,walnut);
      for(let i=-1;i<=1;i++)for(let j of [0,1]){
         B(i*.817,.237+j*.349,-.343,.788,.315,.057,c,walnut);
         B(i*.817,.328+j*.349,-.307,.276,.034,.047,brass,bronze)
      }
      deck(0,.764,-.583,2.561,.626,.058,.068,cream,stone);
      sh(0,.027,-.548,2.765,.769);
      // Craft samples are fixed workshop tools; sale items stay on their
      // original registered shelves in the shop.
      if(t===0){
         for(let j of [-1,0,1]){
            const h=.829+.442*(j+1);
            deck(0,h,-.596,2.441,.468,.037,.061,oak);
            for(let k=-2;k<=2;k++){
               const x=k*.467;
               m.bulb(x,h+.146,-.582,.183,.116,.145,j<0?0xd4a260:j?0xb37332:0xe7bd7a,plain);
               for(let i=-1;i<2;i++)line([x+i*.081-.029,h+.253-.021*i*i,-.631],[x+i*.081+.016,h+.243-.018*i*i,-.527],.008,cream,linen)
            }
            for(let s of S)B(1.176*s,h-.074,-.676,.043,.121,.327,brass,bronze)
         }
      }else if(t===1||t===2){
         if(t===1){
            line([-1.178,2.02,-.654],[1.178,2.02,-.654],.019);
            for(let s of S)line([s*1.17,2.019,-.869],[s*1.17,2.019,-.635],.031);
            for(let j=-4;j<=4;j++){
               const x=.24*j,h=1.492+.129*cos(j*1.78);
               line([x,2.044,-.651],[x-.057,h,-.644],.008,leaf);
               for(let l=0;l<5;l++){
                  const a=l*PI*.4;
                  m.bulb(x-.057+.061*cos(a),h-.064,-.644+.061*sin(a),.046,.073,.049,[rust,cream,0xd5a036][(j+4)%3],linen)
               }
               B(x,1.986,-.658,.052,.136,.026,oak,walnut)
            }
         }
         for(let j of [-1,0,1]){
            const u=.804*j;
            if(t===2&&j!==0){
               for(let k=0;k<6;k++){
                  let h=.913+.179*k;
                  B(u,h,-.64,.612,.135,.348,k%2?rust:blue,walnut);
                  B(u,h,-.458,.51,.083,.017,cream,linen)
               }
            }else{
               deck(u,.826,-.583,.731,.461,.087,.044,wood);
               for(let n=0;n<6;n++)B(u,.927+n*.016,-.573,.526,.011,.363,n%2?cream:0xdfd0aa,linen);
               deck(u,1.019,-.583,.672,.429,.077,.037,oak);
               for(let s of S)D(u+.285*s,1.041,-.572,.022,.351,brass,bronze,9);
               if(!j&&t===2){
                  for(let s of S)B(u+s*.336,1.415,-.574,.069,1.028,.167,blue,brushed);
                  B(u,1.924,-.574,.753,.089,.203,blue,brushed);
                  D(u,1.563,-.57,.053,.928,brass,bronze,12);
                  line([u-.244,2.041,-.57],[u+.244,2.041,-.57],.027,wood,walnut)
               }
            }
         }
      }else if(t===3||t===6||t===7){
         if(t===3){
            for(let s of [-1,0,1]){
               const u=s*.726;
               for(let j of S)D(u+j*.231,1.433,-.703,.025,1.209,brass,bronze,7);
               D(u,1.821,-.601,.214,.477,0xb2d1ce,lowE,14);
               D(u,1.761,-.601,.186,.353,s===0?cream:0xd69f53,stone,13);
               lathe(u,1.367,-.601,[[.051,0],[.216,.218]],steel,brushed,12);
               D(u,2.061,-.601,.228,.052,wood,walnut,14);
               D(u,1.331,-.601,.048,.113,coal,brushed,8);
               lathe(u,.826,-.599,[[.083,0],[.187,.177],[.163,.198],[.033,.043]],cream)
            }
         }else{
            for(let i of [0,1]){
               const y=1.384+i*.442;
               B(0,y,-.647,2.457,.052,.397,oak,walnut);
               for(let j=-3;j<=3;j++){
                  const u=j*.336;
                  D(u,y+.168,-.656,.124,.284,[t===6?rust:leaf,cream,oak][(j+i+3)%3],stone,10);
                  D(u,y+.326,-.656,.133,.038,wood,walnut,11);
                  B(u,y+.176,-.532,.146,.083,.014,cream,linen)
               }
            }
            for(let j of [-1,0,1]){
               const u=.732*j;
               lathe(u,.824,-.574,[[.086,0],[.189,.052],[.218,.207],[.184,.221],[.154,.081],[.004,.047]],t===6?steel:teal);
               if(t===6)line([u-.027,.915,-.563],[u+.17,1.297,-.564],.049,wood,walnut,9);
               else {
                  D(u,1.012,-.578,.166,.017,j===1?leaf:j?wood:0xbf7c32,plain,13);
                  line([u+.152,1.072,-.51],[u+.334,1.168,-.57],.018,brass,bronze,7)
               }
            }
         }
      }else if(t===4){
         for(let j of [-1,0,1]){
            const x=j*.719,h=1.625+.233*sin(j*2.121);
            line([x,h,-.891],[x,h,-.482],.053,brass,bronze,10);
            for(let n=-1;n<=1;n++)m.hoop(x,h-.152,-.659+n*.058,.247,.029,j?cream:0xd69662,linen,'z',17);
            line([x+.219,h-.212,-.571],[x+.261,.91,-.508],.022,j?cream:0xd69662,linen,7);
            D(x,.891,-.548,.077,.135,steel,brushed,9);
            D(x,.961,-.548,.112,.035,brass,bronze,11)
         }
      }else{
         B(0,1.707,-.807,2.376,.862,.074,coal,brushed);
         B(0,1.707,-.761,2.251,.768,.022,0xffe2ad,lamp);
         for(let j=-3;j<=3;j++){
            const u=j*.296;
            B(u,1.654,-.739,.227,.77,.017,blue,brushed);
            for(let i=-1;i<=1;i++){
               B(u,1.644+i*.232,-.727,.176,.196,.012,[teal,wood,rust][(i+1)%3],linen);
               for(let s of S)B(u+s*.098,1.643+i*.232,-.724,.014,.045,.008,cream,plain)
            }
            D(u,.938,-.537,.102,.227,steel,brushed,12);
            D(u,1.063,-.537,.112,.031,coal,brushed,11)
         }
      }
      // A one-person waiting seat has a separate frame, not a bound stock table.
      const seat=kit(group('等候坐席',base,10.281,0,7.969,-PI*.5));
      bench(seat,0,0,1.291,c,false);seat.end();
      K.end()
   }
   // Reuse templates only where sections really match. All samples resolve
   // in local axes before reflection. Lettering must not be reflected.
   function show(b,k){
      const r=room(b,k);if(!r)return;
      const put=(key,build)=>{
        const g=borrow('街里 · '+key,build,b.x,r.y,b.z,b.a);
        if(g.userData.hand1042!==b.hand){
           g.scale.x=b.hand;g.userData.hand1042=b.hand;
           g.traverse(o=>{if(o.name==='廊间门牌')o.scale.x=b.hand})
        }
      };
      if(r.roof){put('天际 '+r.mode,g=>outlook(g,r.mode));return}
      if(!k)put('临街 '+b.kind,g=>booth(g,b.kind));
      put('回廊 '+r.theme+'/'+(+r.deep),g=>gallery(group('窗廊',g,0,0,-8.226,PI),r.theme,r.deep))
   }
   function offer(b,k,u,v,candidate){
      const r=room(b,k);if(!r)return;
      for(const a of r.actions){
         if((u-a.u)**2+(v-a.v)**2>1.151**2)continue;
         if(a.kind==='collection'&&v> -8.548)continue;
         if(a.kind==='craft'&&(u> -9.004||Math.abs(v-a.v)>.723))continue;
         candidate(a.u,a.v,a.label,()=>visit(r,a))
      }
   }
   function visit(r,a){
      const {b,y}=r,deck=a.kind==='deck',lens=a.kind==='scope',study=a.kind==='craft';
      const s={kind:'townSeat',title:a.name,scope104:lens,trackingTarget104:lens};
      const views=lens?['街区正面','桥岸方向','楼宇天际线']:deck?['前庭','远处屋脊','露台坐席']:
         study?[shopVerbs[b.kind],'左侧工序','右侧物件']:['藏品全貌','靠窗陈列','画墙细部'];
      let tab=0,zoom=false;
      s.buttons=[['KeyQ',lens?'换方向':'换视点',()=>{tab=(tab+1)%3;s.pan=s.tilt=0}],
         ['KeyC',()=>zoom?'还原广角':'拉近',()=>{zoom=!zoom;s.pan=s.tilt=0}],
         ['KeyF','拍照',()=>Trips.snapshot(b.name+' · '+a.name)],['KeyE','返回',()=>Trips.leave(true),'main']];
      s.tick=()=>Trips.status(a.name,views[tab]+' · 拖动环顾 · F 拍照');
      s.lens=()=>{
         let from,to,angle=59;
         if(lens){
            from=[-5.485,1.672,7.357];to=[-5.485+[0,13,-16][tab],[.797,1.078,4.112][tab],26];angle=34
         }else if(deck){
            from=[5.411,1.301,6.907];to=[[5.9,1.053,16.9],[13.8,2.36,11.7],[-6.204,1.038,5.604]][tab]
         }else if(study){
            const u=[0,.679,-.672][tab];
            from=[-9.103,1.434,a.v+u];to=[-10.731,[1.202,1.296,1.101,1.476,1.451,1.46,1.346,1.317][b.kind],a.v+u*1.136];angle=tab?49:64
         }else{
            const v=-b.d+.276;
            from=[[1.369,1.54,v],[-3.737,1.4,v],[-6.793,1.738,v]][tab];
            to=[[.063,1.173,-8.412],[-.694,1.27,-8.418],[-6.702,2.067,-8.37]][tab];angle=61
         }
         const p=b.at(from[0],from[2],y+from[1]),q=b.at(to[0],to[2],y+to[1]);
         const dx=q.x-p.x,dz=q.z-p.z;
         Trips.camera(p.x,p.y,p.z,Math.atan2(dx,-dz)+s.pan,Math.atan2(q.y-p.y,hypot(dx,dz))+s.tilt,zoom?angle*.642:angle)
      };
      Trips.begin(s)
   }
   return {install,names,describe,show,offer}
 })();
 const tiers=['接待','会客室','旅行阅读室','海岛工艺展','摄影工作室','共享办公','茶点层','植物馆','塔顶花园'];
 function label(b,k){
    if(k===b.bridgeLevel)return '蓝礁高廊 · 穿行两塔';
    if(k===0)return b.name;
    if(k===b.n)return '天空花园';
    return studio104?.active(b,k)?.label||annex104.title(b,k)||tiers[1+(b.variant+k-1)%7]
 }
 const counts={lots:lots.length,floors:0,parks:0,roads:0,trees:0};
 for(let q of areas){
    q.root=group(q.name,root);
    q.near=group('街道与沿街建筑',q.root);
    q.far=group('远景',q.root);
    q.cells=new Map();
    const kit=streetKit10(q.near,streetMat,q.name+' · 城市立面',true);
    const past=streetKit10(q.far,streetMat,q.name+' · 天际线',false);
    pavements(q,kit,past);
    if(!q.marine&&typeof TownWays10==='function')TownWays10.build(q,kit,past);
    if(!q.marine&&typeof Elevated10!=="undefined")Elevated10.build(q,kit,past,streetMat);
    for(let b of q.buildings){
       const ix=Math.floor(b.x/32),iz=Math.floor(b.z/32);
       for(let i=ix-1;i<=ix+1;i++)for(let j=iz-1;j<=iz+1;j++){
          const id=i*1024+j;if(!q.cells.has(id))q.cells.set(id,[]);
          q.cells.get(id).push(b)
       }
       if(q.marine){armature(b);skyline(q,b,kit,past)}
       else{
         Frontage10.walls(b,salons,studio104?.install(b,upperShape)||upperShape,terraceShape);
         SuiteLife10.install(b);
         annex104.register(b);
         promenade1042.install(b);
         Frontage10.building(q,b,streetWindows.shell(b,kit),past);
         streetWindows.register(b)
       }
       if(!q.marine)counts.floors+=b.level.length
    }
    if(!q.marine&&typeof TownBlocks10!=="undefined")TownBlocks10.build(q,kit,past);
    counts.parks+=q.parks.length;
    counts.roads+=q.streets.length;
    counts.trees+=q.trees.length;
    TownRoofs10.finish(q);
    kit.end();past.end();q.root.visible=false
 }

 // Each district owns a very small pool of reusable store interiors.
 // The actual buildings and all physical objects stay in the world even
 // when their ornamental drawing has been put back into the shared pool.
 const shared=new Map(),pools=new Map(),used=new Map();
 let draws=0;
 function borrow(name,build,x,y,z,a=0){
    if(!shared.has(name)){
       const object=new T.Group();object.name=name;
       build(object);
       shared.set(name,object);pools.set(name,[])
    }
    const count=used.get(name)||0,values=pools.get(name);
    if(count===values.length){
       const copy=shared.get(name).clone(true);values.push(copy);root.add(copy)
    }
    const p=values[count];
    p.visible=true;p.position.set(x,y,z);p.rotation.y=a;
    used.set(name,count+1);draws++;return p
 }
 function stairTrim(m,y=0,high=3.84){
    const x=5.3;
    m.panel(x,high*.5+y,-7.12,3.18,high,2.33,0xb5b2ab,stone);
    m.panel(x,y+1.383,-5.929,2.424,2.766,.101,0x9f835f,bronze);
    for(let k of [-1,1]){
       m.panel(x+k*.539,y+1.311,-5.866,1.066,2.622,.025,0x535560,brushed);
       m.panel(x+k*1.173,y+1.326,-5.849,.036,2.622,.047,0xffd98a,lamp);
       m.panel(x+k*.959,y+1.311,-5.845,.046,2.622,.026,brass,bronze)
    }
    m.panel(x+1.412,y+1.29,-5.935,.165,.59,.092,ink,brushed);
    for(let s of [-1,1])m.disc(x+1.413,y+1.29+s*.116,-5.879,.048,.027,white,lamp,9,[PI/2,0,0]);
    m.panel(x,y+2.926,-5.814,.913,.234,.106,0x332d26,bronze)
 }
 function floral(g,u,y,v,s,kind=0){
    const green=[0x286554,0x50723b,0x789046,0x45735b,0x47784f],pot=kind?0xb87457:0xa2bbc2;
    g.disc(u,y+s*.25,v,.29*s,.5*s,pot,stone,13);g.disc(u,y+s*.512,v,s*.262,.034*s,0x463a2b,walnut,10);
    for(let i=0;i<17;i++){
       const a=i*2.395,r=s*(.123+.416*(i/17)),h=(1.528-.686*(i/17)+.153*sin(i*13))*s;
       const p=k=>[u+cos(a+k)*r*.798,y+h-.119*s,v+sin(a+k)*r*.798];
       g.face([u,y+.48*s,v],p(.231),[u+cos(a)*r,y+h,v+sin(a)*r],p(-.286),green[i%5],plain)
    }
 }
 function streetDoor(base,role){
    const m=model(base,false),accent=palette[role];
    const panel=(...args)=>m.panel(...args);
    panel(0,4.238,0,20.35,.19,16.32,0xede9e2,stone);
    for(let k of [-1,1]){
       panel(k*6.17,2.176,D-.256,8.306,4.352,.036,0xb4dfe7,privateGlass);
       panel(k*W-k*.2,2.176,.1,.043,4.352,16.396,0x9bc6d1,privateGlass);
       panel(k*2.116,1.722,D,.15,3.442,.598,brass,bronze);
       for(let j=0;j<=4;j++){
          const x=k*(2.153+1.987*j);
          panel(x,1.782,8.412,.094,3.564,.396,ink,brushed);
          panel(x,1.589,8.639,.061,3.178,.073,brass,bronze)
       }
       for(let j=0;j<=6;j++){
          panel(k*10.027,2.021,-7.617+j*2.518,.241,4.042,.08,0x934f28,walnut)
       }
       panel(k*6.182,.248,8.37,8.127,.511,.317,0xd4ccba,stone);
       panel(k*6.231,1.11,8.524,8.089,.025,.031,brass,bronze);
       panel(k*5.183,3.728,8.794,10.321,.323,1.476,accent,stone);
       panel(k*5.183,3.905,9.444,10.321,.048,.068,0xffdf93,lamp);
       for(let j=0;j<4;j++){
          const x=k*(1.12+j*2.424);
          m.disc(x,3.441,9.334,.081,.041,light,lamp,10)
       }
       for(let j of [-1,1]){
          const x=k*8.931,z=j*6.6;
          panel(x,2.12,z,.442,4.24,.444,0xcebd9f,stone);
          panel(x,4.042,z,.743,.194,.79,0x9d8c6f,bronze)
       }
       // Doors10 supplies the sliding glass and its paired pulls.
       if(!partial9.doors10){
          panel(k*2.911,1.657,8.068,1.591,3.251,.039,0xc8d9ce,privateGlass);
          panel(k*2.242,1.116,8.421,.046,.726,.093,brass,bronze)
       }
       for(let z of [-5,-1,3,6])panel(k*4.972,4.09,z,7.961,.065,.053,0xfcdb9d,lamp);
       for(let z of [-6.53,-2.707,1.162,4.931])panel(k*5.004,4.157,z,9.942,.126,.151,0xa7836b,walnut);
       floral(m,k*7.98,0,6.686,1.26,role%2)
    }
    panel(0,2.04,-8.058,20.08,4.1,.151,0xcbb998,walnut);
    for(let u=-8;u<=8;u+=1.19)panel(u,2.023,-7.943,.049,4,.063,0xaa825b,bronze);
    panel(0,.011,7.266,3.23,.022,1.236,0x32404a,linen);
    panel(0,.006,0,20.22,.011,16.27,0xd3cabb,stone);
    stairTrim(m,0,4.27);
    panel(0,4.002,8.617,9.792,1.008,.836,accent,bronze);
    panel(0,4.496,9.038,9.812,.038,.04,brass,bronze);
    m.end();
    const en=['SLOW  BREAD','THE  FLORIST','PAPER  PRESS','ISLAND  MART','OUTDOOR  SUPPLY','THE  CAMERA  LAB','SEA  TABLE','TEA  ROOM'][role];
    signFace(base,0,4.07,9.063,storeNames[role],en,5.72,accent,0);
    // The cantilevered blade faces pedestrians approaching along the street.
    for(let side of [-1,1]){
       signFace(base,side*6.55,2.823,9.16,storeNames[role],en,2.56,accent,side*PI*.5);
    }
    base.add(salons[role].root.clone(true))
 }
 // One suite per programme, shared by the on-demand room pool and by
 // both sky-bridge towers. All dimensions here are relative to the slab.
 // On the wall and in the album we use the very same local artwork.
 const upstairs10=new Map(),upperPrints10=new Map(),portals10=new Map();
 const upperThemes10=[
   // stone or wood floor, millwork, cloth, accent, deep trim, illustrated folio
   [0xd6c9b2,0x9f7b5c,0x829b95,0xb6624a,0x304d4b,'岛湾会客','湾里的清晨','海风刚停，渡船还拴在木桩上。坐到窗前，等晨光沿着堤岸照进来。'],
   [0xbb9878,0x77533b,0x35584b,0xcea56a,0x283e36,'山海书柜','松林上方','先看树冠之间的白雾，再看远山。纸上的几道浅色留白，正好接住山口的云。'],
   [0xddcbb5,0xb59169,0xbc784f,0x497970,0x5f4434,'海岛工艺','海风吹过陶窑','开窑后，把几只陶瓶排在礁岸边。陶土、海水和风干的棕榈叶，给这一页调了色。'],
   [0x869293,0x566166,0x34465a,0xb58b55,0x202e36,'暗房与镜头','潮线的黑白照','压低镜头，让近处的石头贴住画面底边。海面露出一条细亮的线，远山才显出层次。'],
   [0xc2c8c5,0x9b856b,0x4d7184,0x6bc1c5,0x284354,'城市工作室','风里的天际线','写字楼的玻璃把远处的海映到身边。窗前那张长桌上，最早亮起的是一盏小小的台灯。'],
   [0xe8d5bd,0xb2835f,0xbb7d70,0x6f877b,0x714837,'暮光茶点','桃色的晚潮','暮色落进茶杯。几艘小帆船从最后一缕晚霞下面经过，船影和云影一同散开。'],
   [0xbac5ad,0x8c7b59,0x62855d,0xdea36b,0x28463b,'林间花房','雨后新叶','雨后的第一阵风从山脚吹来。沿着叶片的中脉往上看，叶尖的水珠里还藏着整片晴空。']
 ];
 function upperPrint10(kind){
   if(upperPrints10.has(kind))return upperPrints10.get(kind);
   const palettes=[
     [0xf9ecd1,0xf7ca93,0x8faeaa,0x537f80,0x1d4e5b,0x8b503c],
     [0xd3dfcf,0xf2e8cf,0x648a81,0x447069,0x213f40,0xb99665],
     [0xeee1c5,0xe1bc89,0x978e6d,0x386a68,0x163d47,0xb4663e],
     [0xcfd1c9,0xe4e5dd,0x839099,0x51636e,0x253641,0x14232d],
     [0xb5d5e3,0xf3e6ce,0x8eafbb,0x466c82,0x223b58,0xce7c48],
     [0xaba3ce,0xf2988c,0x957d9b,0x6a698b,0x45395d,0xe5a05b],
     [0xe5e0bd,0xe5c98c,0x698f70,0x426856,0x224732,0xd47e54]
   ];
   const [sky,horizon,air,sea,land,ochre]=palettes[kind];
   const tex=R8.canvasTexture(832,276,(c,W,h)=>{
      const w=704;
      const dye=(n,a=1)=>'rgba('+[n>>16,n>>8&255,n&255,a].join(',')+')';
      const f=(j,s=0)=>hash(j+356*kind,s+53);
      function fill(col,points,a=1){
        c.fillStyle=dye(col,a);c.beginPath();
        for(const [x,y] of points)c.lineTo(x,y);
        c.closePath();c.fill()
      }
      function circle(x,y,r,col,a=1){
        c.fillStyle=dye(col,a);c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
      }
      function leaf(x,y,u,v,q,col){
        const dx=u-x,dz=v-y;
        c.fillStyle=dye(col);c.beginPath();c.moveTo(x,y);
        c.bezierCurveTo(x+.37*dx-q*dz,y+.37*dz+q*dx,u-.34*dx-q*dz,v-.34*dz+q*dx,u,v);
        c.bezierCurveTo(u-.38*dx+q*dz,v-.38*dz-q*dx,x+.21*dx+q*dz,y+.21*dz-q*dx,x,y);
        c.fill()
      }
      const grad=c.createLinearGradient(0,0,0,h);
      for(let [k,col] of [[0,sky],[.49,horizon],[.68,air],[1,sea]])grad.addColorStop(k,dye(col));
      c.fillStyle=grad;c.fillRect(0,0,w,h);
      const sx=[463,224,489,148,145,463,413][kind];
      circle(sx,82,46,0xfff0ce,.93);
      for(let j=0;j<3;j++){
         const ridge=[[0,166],[0,144]];
         for(let k=0;k<=88;k++){
           const x=k*8,y=101+19*j+23*sin(.0123*x+.82*j+kind)+13*cos(.027*x-2.14*j)+f(k,j)*4;
           ridge.push([x,y])
         }
         ridge.push([w,166]);fill([air,sea,land][j],ridge,.55+j*.185)
      }
      for(let j=0;j<470;j++){
         const y=166+f(j)*110,x=w*f(j,7);
         c.fillStyle=dye(abs(sx-x)<47?0xffe9ae:j%2?air:sky,.13+.37*f(j,2));
         c.fillRect(x,y,6+f(j,3)*32,.54+f(j,4)*1.42)
      }
      if(kind===1){
        for(let i=0;i<51;i++){
          const x=i*15-18,y=212+33*sin(i*.23),h=29+111*f(i);
          for(let j=0;j<5;j++){
             const t=y-h+j*.137*h,r=.127*h+j*1.41;
             fill(i%3?land:sea,[[x,t],[x+r,t+.37*h],[x-r,t+.366*h]],.94)
          }
          c.fillStyle=dye(land);c.fillRect(x-1,y-39,2,53)
        }
        fill(land,[[0,213],[210,226],[398,219],[609,177],[704,172],[704,276],[0,276]])
      }else if(kind===2){
         fill(0xf0d0a3,[[0,206],[704,224],[704,276],[0,276]]);
         for(let i=0;i<5;i++){
           const x=104+i*111,y=245+7*sin(i*2.73),v=72+93*f(i,27),r=29+f(i,1)*22;
           c.beginPath();c.moveTo(x-r*.62,y);
           c.bezierCurveTo(x-r*1.75,y-v*.89,x-r*.25,y-v*.564,x-r*.36,y-v);
           c.lineTo(x+r*.36,y-v);c.bezierCurveTo(x+r*.18,y-v*.63,x+r*1.61,y-v*.59,x+r*.68,y);
           c.fillStyle=dye([land,ochre,sea,0xf2e3c3,0x874c32][i]);c.fill();
           c.strokeStyle=dye(horizon,.9);c.lineWidth=3;
           c.beginPath();c.moveTo(x-r*.41,y-v+.45);c.lineTo(x+r*.41,y-v+.45);c.stroke()
         }
      }else if(kind===4){
         for(let j=0;j<32;j++){
           const x=j*21.7,h=23+f(j,0)*106;
           c.fillStyle=dye(j%2?sea:land);c.fillRect(x,169-h,21.4,h);
           c.fillStyle=dye(air,.45);c.fillRect(x,169-h,7.3,h);
           for(let i=0;i<h/9;i++)if(f(j,i)>.51){
             c.fillStyle=dye(0xffdea7,.87);c.fillRect(x+11,169-h+i*9+3,6,1.8)
           }
         }
      }else if(kind===6){
         for(let i=0;i<12;i++){
           const x=-104+83*i,u=x+sin(i*3.17+.93)*116,v=38+132*f(i,3);
           c.strokeStyle=dye(land);c.lineWidth=3;c.beginPath();c.moveTo(x,h);c.lineTo(u,v);c.stroke();
           for(let j=0;j<8;j++){
             let a=j/8,k=x*(1-a)+u*a,b=h*(1-a)+v*a;
             for(let s of [-1,1])leaf(k,b,k+s*58,b-79,.15,[sea,land,0x779663][(i+j)%3])
           }
           circle(u,v,11,i%2?ochre:0xf6e3b5)
         }
      }else{
         for(let j=0;j<4;j++){
           const x=93+137*j+33*f(j,1),y=172+46*f(j,7),r=19+53*f(12,j);
           fill(0xfff5dc,[[x,y-4],[x+r*.38,y-5],[x,y-r]]);
           fill(ochre,[[x-3,y-r*.73],[x-.28*r,y-4],[x-3,y-4]]);
           fill(land,[[x-.421*r,y],[x+.49*r,y],[x+.297*r,y+5],[x-.31*r,y+5]])
         }
         fill(land,[[0,185],[77,197],[151,243],[238,251],[302,276],[0,276]]);
         fill(land,[[w,161],[591,217],[547,253],[407,276],[w,276]])
      }
      for(let j=0;j<1700;j++){
         c.fillStyle=dye(j%2?0xfff4e4:land,.068);c.fillRect(f(j,16)*w,f(j,18)*h,f(j,14)*3+.8,.85)
      }
      c.save();c.translate(w,0);
      c.fillStyle=dye(upperThemes10[kind][4]);c.fillRect(0,0,W-w,h);
      c.fillStyle='#fff1d3';c.textAlign='center';
      c.font='600 16px "PingFang SC",sans-serif';c.fillText(tiers[kind+1],64,28,112);
      c.fillStyle='#d7c396';c.font='10px Georgia';c.fillText('FLOOR  GUIDE',64,48);
      c.fillRect(13,61,102,1);c.fillRect(13,222,102,1);
      c.strokeStyle='#d7c396';c.lineWidth=1.6;c.strokeRect(14,81,100,86);
      c.fillStyle='#f4e5c1';
      for(const [u,v,x,y] of [[20,98,27,42],[73,132,28,16],[19,87,29,8],[73,82,23,16]])c.fillRect(u,v,x,y);
      c.fillStyle='#e6986b';c.beginPath();c.arc(53,92,5,0,TAU);c.fill();
      c.fillStyle='#fff4df';c.font='500 13px "PingFang SC",sans-serif';c.fillText('临窗茶席',64,195);
      c.fillStyle='#d7c396';c.font='12px Georgia';c.fillText('WINDOW SEAT',64,211);
      c.fillStyle='#fff1d3';c.font='500 13px "PingFang SC",sans-serif';c.fillText('电梯　·　寄存',64,244);
      c.fillStyle='#d7c396';c.font='10px Georgia';c.fillText('LIFT  /  LOCKERS',64,262);
      c.restore();
   },'旅人画册 · '+upperThemes10[kind][6]);
   const frame={texture:tex,material:new T.MeshPhongMaterial({
      map:tex,emissive:0x877c69,emissiveMap:tex,shininess:11,specular:0x101010
   })};
   upperPrints10.set(kind,frame);return frame
 }
 function upperAlbum10(b,k,n){
   const theme=upperThemes10[n];
   Trips.menu('旅人画册 · '+theme[6],
     '<canvas id="townPrint10" width="704" height="276" style="display:block;width:100%;height:auto;border-radius:6px"></canvas>'+
     '<p class="outingNote">'+theme[7]+'</p><div class="row"><button id="prevPage10">上一页</button>'+
     '<button id="nextPage10">下一页</button><button class="principal" id="backRoom10">回到室内</button></div>',
     {prevPage10:()=>upperAlbum10(b,k,(n+6)%7),nextPage10:()=>upperAlbum10(b,k,(n+1)%7),backRoom10:closeSheet});
   const c=$('townPrint10');if(c)c.getContext('2d').drawImage(upperPrint10(n).texture.image,0,0,704,276,0,0,c.width,c.height)
 }
 function upperSeat10(b,k){
   const y=b.level[k],u=5.73+(state.seat?.637:-.637);
   const p=b.at(u,1.963,y+.061),portrait=b.at(u-1.137,5.186,y+1.461);
   const facing=PI-b.a;
   let photo=false;
   const s={kind:'townSeat',title:'休息',pad:true,buttons:[
     ['KeyC',()=>photo?'看窗外':'合影视角',()=>{photo=!photo;optics.reset()}],
     ['KeyF','拍照',()=>Trips.snapshot(b.town.name+' · '+label(b,k))],
     ['KeyE','起身',()=>Trips.leave(true),'main']]};
   s.tick=(dt,j)=>{
     const t=R8.smooth(0,.483,s.t),o=s.origin;
     s.pan=clamp(s.pan+dt*j.h,-PI,PI);s.tilt=clamp(s.tilt+dt*j.v,-.814,.633);
     P.x=R8.lerp(o.x,p.x,t);P.z=R8.lerp(o.z,p.z,t);P.y=R8.lerp(o.y,p.y,t);
     P.yaw=o.yaw+shortAngle(facing-o.yaw)*t+s.pan;P.pitch=R8.lerp(o.pitch,-.107,t)+s.tilt;
     Trips.status(label(b,k),photo?'F 拍照　·　C 看窗外　·　E 起身':'拖动看窗景　·　C 换视角　·　E 起身')
   };
   s.lens=()=>photo?Trips.gaze(new V(portrait.x,portrait.y,portrait.z),new V(p.x,y+.996,p.z),56):
        Trips.camera(P.x,P.y+R8.lerp(1.625,1.242,R8.smooth(0,.48,s.t)),P.z,P.yaw,P.pitch,67);
   s.cast=t=>{
     if(!photo)return;
     const a=partnerModels[state.seat];a.root.visible=true;
     a.root.position.set(p.x,p.y,p.z);a.root.rotation.y=b.a;a.pose(t,0,false,'休息')
   };
   s.free=()=>{partnerModels[state.seat].root.visible=false};
   Trips.begin(s)
 }


 // A room-local shadow layer follows the display and teacup footprints.
 // Its instances share a small stipple-free penumbra across all addresses.
 const suiteGrain10=R8.canvasTexture(56,56,c=>{
   const grad=c.createRadialGradient(28,28,.1,28,28,28);
   for(const [k,a] of [[0,.817],[.266,.678],[.541,.373],[.79,.104],[1,0]])grad.addColorStop(k,'rgba(255,255,255,'+a+')');
   c.fillStyle=grad;c.fillRect(0,0,56,56)
 },'层间 · 柔光');
 const suitePlane10=new T.PlaneGeometry(1,1);
 const suiteShade10=new T.MeshBasicMaterial({map:suiteGrain10,color:0x251e18,opacity:.78,transparent:true,depthWrite:false});
 const suiteWash10=new T.MeshBasicMaterial({map:suiteGrain10,color:0xffd199,opacity:.134,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const suiteGlaze10=R8.phong('高温釉',0xffffff,117,0xbbc0bf,{vertexColors:true});
 suiteGlaze10.customProgramCacheKey=()=>'porcelain / private gallery';
 suiteGlaze10.onBeforeCompile=s=>{
   s.uniforms.suiteGlazeNight10=nightMix;
   const vary='varying vec3 thrown10;\n';
   s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n thrown10=position;');
   s.fragmentShader=vary+'uniform float suiteGlazeNight10;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 vP10=normalize(vViewPosition);
      vec3 glazeRay10=inverseTransformDirection(reflect(-vP10,normal),viewMatrix);
      float edgeP10=pow(1.-clamp(abs(dot(vP10,normal)),0.,1.),2.5);
      float ox10=sin(thrown10.y*193.+2.*sin(thrown10.x*16.+thrown10.z*17.));
      float bar10=pow(max(0.,1.-abs(glazeRay10.x+.55)*4.7),8.)+.59*pow(max(0.,1.-abs(glazeRay10.z-.462)*8.4),6.);
      float halfP10=.086*edgeP10+.13*bar10;
      outgoingLight+=diffuseColor.rgb*(.142+.218*suiteGlazeNight10+.026*ox10);
      outgoingLight+=mix(vec3(.824,.935,1.),vec3(1.,.71,.413),suiteGlazeNight10)*halfP10;
      #include <opaque_fragment>`)
 };
 const suiteCase10=R8.phong('博物馆 · 低铁夹胶',0xcde6ef,119,0x87949a,
     {transparent:true,opacity:.058,depthWrite:false,vertexColors:true});
 suiteCase10.forceSinglePass=true;
 suiteCase10.customProgramCacheKey=()=>'showcase / private gallery';
 suiteCase10.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 shine10=normalize(vViewPosition);
      vec3 pass10=inverseTransformDirection(reflect(-shine10,normal),viewMatrix);
      float fres10=pow(1.-abs(dot(shine10,normal)),3.);
      float key10=1.-smoothstep(.015,.097,abs(pass10.x-.487));
      outgoingLight=mix(outgoingLight,vec3(.441,.677,.812),.72);
      diffuseColor.a=.043+.211*fres10+.104*key10;
      #include <opaque_fragment>`)
 };
 let tropical10=null,fernFinish10=null;
 function highBotany10(){
   if(tropical10)return tropical10;
   const tex=R8.canvasTexture(256,128,(p,w,h)=>{
     const g=p.createLinearGradient(0,0,0,h);
     for(let [t,c] of [[0,'#bece91'],[.34,'#eff6b6'],[.49,'#d4ec8a'],[.51,'#94a66a'],[.72,'#b8cb92'],[1,'#e1eaac']])g.addColorStop(t,c);
     p.fillStyle=g;p.fillRect(0,0,w,h);
     for(let k of [-1,1])for(let i=0;i<30;i++){
        let x=i*8.4;
        p.strokeStyle=i%3?'#6b824642':'#f0ffd85f';p.lineWidth=i%3?.842:1.638;
        p.beginPath();p.moveTo(x,64);p.quadraticCurveTo(x+17,64+29*k,x+52,64+76*k);p.stroke()
     }
     p.strokeStyle='#edffd2aa';p.lineWidth=2.193;p.beginPath();p.moveTo(0,64);p.lineTo(w,64);p.stroke()
   },'叶片 · 主脉与侧脉');
   tropical10=R8.phong('天堂鸟与山姜',0xffffff,48,0x55644d,{vertexColors:true,map:tex,emissiveMap:tex,emissive:0x253815});
   return tropical10
 }
 function upperObjects10(base,kind){
   const shadows=[],washing=[],ferns=[],leaves={v:[],c:[],u:[],i:[]};
   function seal(x,h,z,w,d,glow=false,wall=false){
      const a=new T.Matrix4().makeRotationX(wall?0:-PI*.5).scale(new V(w,d,1)).setPosition(x,h+.004,z);
      (glow?washing:shadows).push(a)
   }
   // Curved central veins: leaves have a weakly folded section and turn
   // down at the tip. A deterministic habit replaces upright paper fans.
   function leaf(x,y,z,r,count=10,tone=0){
     const seq=Math.floor(151*x+577*z+93*y),pigment=[0x49825a,0x3f7759,0x5e954a,0x3e8161,0x70a255,0x578944];
     const total=min(count,r>.714?10:6);
     for(let j=0;j<total;j++){
       const a=2.413*j+hash(seq,3)*TAU;
       const k=(j+tone+6)%6,v=hash(j,seq),t=hash(j,seq+13);
       const co=cos(a),si=sin(a),h=r*(.534+.581*v),d=r*(.443-.197*v+.22*t);
       const width=r*(.081+.091*t),curl=.447+.674*hash(j,seq+7),len=r>.6?7:4;
       const color=new T.Color(pigment[k]);
       for(let s=0;s<=len;s++){
          const u=s/len,D=d*(.12*u+.88*u*u);
          const turn=.183*sin(2.703*u+j*4.233),dy=h*(1.497*u-.427*curl*u*u*u*u);
          const w=.008*r+width*Math.pow(max(0,sin(u*PI)),.618);
          const l=leaves.v.length/3;
          for(let side=-1;side<=1;side++){
            const h0=dy-abs(side)*.146*w+side*(turn+.105*cos(a))*w;
            leaves.v.push(x+co*D-si*side*w,y+h0,z+si*D+co*side*w);
            const light=(.486+.72*u)*(side===0?1.081:1);
            leaves.c.push(color.r*light,color.g*light,color.b*light);
            leaves.u.push(u,.5+.5*side)
          }
          if(s)for(let u=l;u<=l+1;u++)leaves.i.push(u-3,u,u+1,u-3,u+1,u-2)
       }
     }
   }
   function fern(x,y,z,s,a){
     ferns.push(new T.Matrix4().makeRotationY(a).scale(new V(s,s*1.121,s)).setPosition(x,y,z))
   }
   function batch(g,m,list,name){
      if(!list.length)return;
      const obj=new T.InstancedMesh(g,m,list.length);obj.name=name;
      list.forEach((t,j)=>obj.setMatrixAt(j,t));obj.computeBoundingSphere();
      base.add(obj)
   }
   function finish(){
      if(leaves.i.length){
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(leaves.v,3));
        g.setAttribute('color',new T.Float32BufferAttribute(leaves.c,3));
        g.setAttribute('uv',new T.Float32BufferAttribute(leaves.u,2));
        g.setIndex(leaves.i);g.computeVertexNormals();partial9.compress?.(g);
        R8.draw(base,g,highBotany10(),'卷叶山姜',false)
      }
      if(ferns.length){
        if(!fernFinish10)fernFinish10=new T.MeshPhongMaterial({map:flowers.paint.fern,normalMap:flowers.paint.fernN,
          specular:0x3c452d,shininess:17,side:T.DoubleSide,alphaTest:.382,emissiveMap:flowers.paint.fern,emissive:0x5a5731});
        batch(flowers.geo.fern2,fernFinish10,ferns,'林下 · 凤尾蕨')
      }
      batch(suitePlane10,suiteShade10,shadows,'接触影');
      batch(suitePlane10,suiteWash10,washing,'漫射光晕')
   }
   return {leaf,seal,fern,finish}
 }


 // The central carpet and its brass border live on the same tread plane
 // as the staggered flooring. One shared weave per motif, with no z-fighting,
 // new walkable edges, geometry registrations or extra render batches.
 const runnerCloths10=new Map();
 function runnerCloth10(mode){
   if(runnerCloths10.has(mode))return runnerCloths10.get(mode);
   const tile=R8.canvasTexture(352,736,(ctx,W,H)=>{
     const pal=[
       ['#406570','#577c80','#95aba0','#e1c797','#f7ebce'],
       ['#355952','#527869','#8ba090','#d0b587','#f2dfb9'],
       ['#915848','#b67b60','#c49373','#d9b781','#f6e1b8'],
       ['#56656f','#384b56','#92a0a4','#b2a89a','#dfe4df']
     ][mode];
     const line=(points,shade,w=1)=>{
        ctx.beginPath();
        for(const p of points)ctx.lineTo(p[0],p[1]);
        ctx.lineWidth=w;ctx.strokeStyle=pal[shade];ctx.stroke()
     };
     if(mode!==0){
        // Quiet, tone-on-tone field for the reading rooms, studio and
        // tea bar. Keep the original compass in the island living room.
        const field=mode===1?'#6e7b70':mode===2?'#ae907b':'#6d7982';
        ctx.fillStyle=field;ctx.fillRect(0,0,W,H);
        ctx.globalAlpha=.316;
        for(let s of [-1,1]){
           const u=W/2+s*(W/2-16);
           line([[u,3],[u,H-3]],4,2);
           if(mode===2)for(let i=0;i<3;i++)line([[16,32+i*8+(s+1)*299],[W-16,32+i*8+(s+1)*299]],4,2)
        }
        if(mode===1){
          for(let i=0;i<4;i++){
             const points=[];
             for(let j=0;j<=48;j++){
                const t=j/48;
                points.push([18+t*(W-36),H*.71+33*cos(t*PI*1.43)+9*sin(7*t+i*.4)+i*13])
             }
             line(points,2,3)
          }
        }
        if(mode===3)for(let i=0;i<2;i++)line([[69+i*37,8],[69+i*37,H-8]],1,19);
        ctx.globalAlpha=.064;ctx.fillStyle='#fffbec';
        for(let j=1;j<H;j+=3)ctx.fillRect(0,j,W,1);
        for(let i=0;i<W;i+=4)ctx.fillRect(i,0,1,H);
        return
     }
     const patch=(points,shade)=>{
        ctx.beginPath();for(const p of points)ctx.lineTo(p[0],p[1]);
        ctx.closePath();ctx.fillStyle=pal[shade];ctx.fill()
     };
     const ring=(x,y,r,k,w)=>{
        ctx.lineWidth=w;ctx.strokeStyle=pal[k];
        ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.stroke()
     };
     ctx.fillStyle=pal[0];ctx.fillRect(0,0,W,H);
     for(const [d,width,shade] of [[4,5,1],[12,1.9,3],[17,2,1],[23,7,1],[31,1.8,4],[34,1,3]]){
        ctx.lineWidth=width;ctx.strokeStyle=pal[shade];ctx.strokeRect(d,d,W-2*d,H-2*d)
     }
     for(let i=0;i<36;i++)for(let s of [-1,1]){
        const x=W*.5+s*(W*.5-23),y=52+i*18;
        patch([[x,y-5],[x+3.7,y],[x,y+5],[x-3.7,y]],i%4?2:4)
     }
     for(let j=0;j<2;j++){
        ctx.save();ctx.translate(W/2,j?H:0);if(j)ctx.rotate(PI);
        for(let k=0;k<8;k++){
           const y=k*10.83+56;
           const points=[];
           for(let i=0;i<=40;i++){
              const x=(i-20)*6.645;
              points.push([x,y+9*sin(x*.028+k*.2)+4*cos(x*.047-k*.2)])
           }
           line(points,k%4===0?3:2,k%3===0?2:1.017)
        }
        for(let k=0;k<4;k++){
          const y=169+k*18;
          line([[-116,y],[-73,y+24],[0,y-26],[73,y+24],[116,y]],k===2?3:1,k===2?2.44:4.19)
        }
        ctx.restore()
     }
     const cx=W*.5,cy=H*.5;
     for(let [r,h,w] of [[113,3,1.4],[105,2,1.7],[88,3,1.1],[84,1,3.6],[45,3,1.6],[41,2,.9]])ring(cx,cy,r,h,w);
     for(let j=0;j<64;j++){
       const t=j*TAU/64,u=cos(t),v=sin(t);
       line([[cx+98*u,cy+98*v],[cx+u*(j%4===0?110:104),cy+v*(j%4===0?110:104)]],j%4===0?4:2,j%4===0?2.19:1.02)
     }
     for(let j=0;j<16;j++){
       const t=j*TAU/16,r=j%4===0?97:j%2?53:75;
       const p=(a,b)=>[cx+a*cos(t)-b*sin(t),cy+a*sin(t)+b*cos(t)];
       patch([p(21,0),p(38,-8.8),p(r,0)],j%2?2:4);
       patch([p(21,0),p(38,8.8),p(r,0)],j%2?1:3)
     }
     ring(cx,cy,23,3,4);ring(cx,cy,18,2,1.1);
     // Two drops at the heart of the woven compass.
     for(let k of [-1,1]){
        const x=cx+7*k;
        ctx.beginPath();ctx.arc(x,cy,6.711,0,TAU);
        ctx.fillStyle=pal[k>0?2:3];ctx.fill()
     }
     ctx.globalAlpha=.071;
     ctx.fillStyle='#fcf3e7';
     for(let j=0;j<H;j+=3)ctx.fillRect(0,j,W,1);
     for(let i=0;i<W;i+=4)ctx.fillRect(i,0,1,H);
     ctx.globalAlpha=.13;
     for(let j=0;j<2000;j++){
        ctx.fillStyle=j%2?'#241d14':'#fffde8';
        ctx.fillRect(W*hash(j,62),H*hash(j,611),2+4*hash(j,27),1)
     }
     ctx.globalAlpha=1
   },'旅行织毯 · '+mode);
   runnerCloths10.set(mode,tile);return tile
 }


 // A single shared floor shader uses local coordinates. It receives indirect
 // light from the window line and the ceiling coves and soft contact under
 // the four original footprints. No new point lights or reflection passes.
 const upperFinish10=new Map();
 function upperFloor10(kind){
   const timber=kind===1||kind===5||kind===6;
   if(upperFinish10.has(kind))return upperFinish10.get(kind);
   const mat=R8.finish(timber?'窗廊 · 橡木拼板':'窗廊 · 细磨石',
      timber?islandTextures.wood:islandTextures.stone,timber?[.239,.871,.656]:[.192,.207,.204],
      timber?4.793:3.17,.046,46,0x464137,timber?.473:.959);
   const apply=mat.onBeforeCompile;
   mat.customProgramCacheKey=()=>'room10 / floor';
   mat.onBeforeCompile=function(s,...args){
      apply.call(this,s,...args);
      Object.assign(s.uniforms,{suiteDusk10:nightMix,plank10:{value:+timber},
        woven10:{value:runnerCloth10([0,1,2,3,3,2,1][kind])},
        warpColor10:{value:new T.Color(upperThemes10[kind][2]).lerp(new T.Color(0xfff5df),.46)}});
      s.fragmentShader='uniform float suiteDusk10,plank10;uniform sampler2D woven10;uniform vec3 warpColor10;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 qr=millP.zx*mix(vec2(.667,.988),vec2(.462,3.71),plank10);
       vec2 grad10=max(fwidth(qr),vec2(.001));
       float row10=floor(qr.y);
       qr.x+=mix(.5*mod(row10,2.),.333333*mod(row10,3.),plank10);
       vec2 gap10=abs(fract(qr+.5)-.5)/grad10;
       float grout10=(1.-smoothstep(.035,1.046,min(gap10.x,gap10.y)))*(1.-smoothstep(.113,.43,grad10.y));
       float plankHue=fract(dot(floor(qr),vec2(.137,.6661)));
       vec2 p10=millP.xz;
       vec2 left10=max(vec2(0.),abs(p10-vec2(-6.81,1.04))-vec2(1.88,2.37));
       vec2 right10=max(vec2(0.),abs(p10-vec2(5.73,2.43))-vec2(2.315,1.089));
       vec2 shelving=max(vec2(0.),abs(p10-vec2(-6.6,-5.459))-vec2(2.036,.457));
       vec2 liftBase=max(vec2(0.),abs(p10-vec2(5.3,-7.074))-vec2(1.63,1.126));
       vec2 credenza=max(vec2(0.),abs(p10-vec2(1.115,-7.448))-vec2(2.086,.391));
       float closest=min(min(dot(left10,left10),dot(right10,right10)),
          min(dot(shelving,shelving),min(dot(liftBase,liftBase),dot(credenza,credenza))));
       float rim10=min(10.1-abs(p10.x),8.14-abs(p10.y));
       float ambient10=.97-.41*exp(-3.84*closest)-.156*(1.-smoothstep(.0,.91,rim10));
       float skylit=.047+smoothstep(2.2,8.2,max(p10.y,abs(p10.x)-2.))*.137;
       float warmth10=.114+.19*exp(-.216*closest)+.062*pow(abs(cos(p10.x*.846)),4.);
       vec3 bounce10=mix(vec3(.89,.938,1.)*skylit,vec3(1.,.706,.413)*warmth10,suiteDusk10);
       outgoingLight+=diffuseColor.rgb*bounce10;
       float stain10=texture2D(finishTile,vec2(millP.z*.263+plankHue*.724,millP.x*.716+row10*.337)).g;
       float fibre10=clamp(.721+.75*stain10,.726,1.171);
       outgoingLight*=ambient10*(1.-grout10*.241+.162*(plankHue-.5))*mix(1.,fibre10,plank10);
       vec2 runner10=(p10-vec2(-.546,.33))/vec2(5.628,11.622)+.5;
       float rimCloth=max(abs(runner10.x-.5),abs(runner10.y-.5));
       vec3 cloth10=texture2D(woven10,clamp(runner10,vec2(.001),vec2(.999))).rgb;
       float grainCloth10=texture2D(detailB,p10*vec2(3.09,1.49)).r;
       float reflectance10=dot(diffuseColor.rgb,vec3(.282,.587,.131));
       float light10=clamp(dot(outgoingLight,vec3(.282,.587,.131))/max(.047,reflectance10),.104,1.792);
       vec3 wool10=cloth10*(.91+.174*grainCloth10)*(.218+.761*light10)*mix(vec3(1.),warpColor10,.291);
       float border10=1.-smoothstep(.4989,.5011,rimCloth);
       outgoingLight=mix(outgoingLight,wool10,border10);
       #include <opaque_fragment>`)
   };
   upperFinish10.set(kind,mat);
   return mat
 }
 const upperOrb10=new T.SphereGeometry(1,11,7),upperBud10=new T.SphereGeometry(1,7,4);
 const softForm10=(()=>{
   const g=new T.SphereGeometry(1,16,10),p=g.attributes.position;
   const round=x=>Math.sign(x)*Math.pow(abs(x),.387);
   for(let j=0;j<p.count;j++)p.setXYZ(j,round(p.getX(j)),round(p.getY(j)),round(p.getZ(j)));
   g.computeVertexNormals();return g
 })();
 function upperTools10(g,kind){
   const details=upperObjects10(g,kind),{seal,leaf:foliage}=details;
   const m=model(g,false),{panel:B,face:F,pole:P}=m;
   const [floor,wood,cloth,accent,dark,title]=upperThemes10[kind];
   const S=[-1,1],bone=0xf1e9d7,bronzed=0xae8a56,grey=0x526069;
   const box=(x,h,z,w,d,y,c,mat=plain)=>B(x,h+y*.5,z,w,y,d,c,mat);
   const disc=(x,y,z,r,h,c,mat=plain,n=14)=>m.disc(x,y,z,r,h,c,mat,n);
   const ell=(x,y,z,a,b,c,t,mat=plain,rot=null)=>m.primitive(max(a,b,c)>.137?upperOrb10:upperBud10,x,y,z,a,b,c,t,mat,rot);
   const bolster=(x,y,z,w,h,d,c,rot=null)=>m.primitive(softForm10,x,y,z,w/2,h/2,d/2,c,linen,rot);
   const spin=(x,y,z,profile,c,mat=stone,n=13)=>Finish10.spin(m,x,y,z,profile,c,mat,n);
   const capsule=(x,y,z,w,d,h,r,col,mat=walnut,n=4)=>Finish10.round(m,x,y,z,w,d,h,r,col,mat,n);
   function ellipse(x,y,z,a,b,w,t,c,mat=bronze,n=28){
      const p=(i,r,u)=>[x+(a+r)*cos(TAU*i/n),y+u,z+(b+r)*sin(TAU*i/n)];
      for(let i=0;i<n;i++){
         F(p(i,0,0),p(i,0,t),p(i+1,0,t),p(i+1,0,0),c,mat);
         F(p(i,-w,0),p(i+1,-w,0),p(i+1,-w,t),p(i,-w,t),c,mat);
         F(p(i,0,0),p(i+1,0,0),p(i+1,-w,0),p(i,-w,0),light,lamp)
      }
   }
   function mat(x,z,w,d,col,trim=bone){
     // Floor finish ends at .012. A 5 mm bound edge keeps the aisle
     // free of raised nosings. The short nap catches the foot shadows.
     const curved=kind===0||kind===5;
     if(curved)capsule(x,.013,z,w,d,.005,min(w,d)*.246,col,linen,6);
     else B(x,.0155,z,w,.005,d,col,linen);
     if(!curved&&kind!==3)for(let s of S){
       const along=kind===4||kind===6;
       B(x+(along?s*(w*.5-.109):0),.019,z+(along?0:s*(d*.5-.11)),
         along?.027:w-.133,.002,along?d-.149:.027,trim,linen)
     }
   }
   function cup(x,h,z,c=bone,r=1){
     seal(x,h,z,.515*r,.536*r);
     disc(x,h+.019*r,z,.148*r,.033*r,bone,stone);
     disc(x,h+.096*r,z,.088*r,.123*r,c,stone);
     disc(x,h+.159*r,z,.078*r,.002*r,0x814734);
     disc(x,h+.051*r,z,.09*r,.014*r,bronzed,bronze);
     P([x+.063*r,h+.066*r,z],[x+.128*r,h+.113*r,z],.014*r,c,plain,5);
     P([x+.13*r,h+.113*r,z],[x+.068*r,h+.144*r,z],.016*r,c,plain,5)
   }
   function vase(x,h,z,r,c,n=0){
     const profiles=[
       [[.53,0],[.593,.036],[.606,.104],[.797,.308],[.921,.578],[1,.969],[.988,1.245],[.909,1.486],[.758,1.687],[.479,1.923],[.366,2.05],[.361,2.186],[.4,2.218],[.401,2.278],[.311,2.278],[.29,2.077],[.27,1.912]],
       [[.526,0],[.613,.062],[.62,.157],[.819,.299],[.971,.58],[.999,.737],[.971,.886],[.868,1.197],[.857,1.391],[.893,1.438],[.866,1.492],[.789,1.492],[.777,1.258],[.68,.891]],
       [[.374,0],[.481,.078],[.57,.271],[.642,.871],[.626,1.573],[.488,2.044],[.315,2.345],[.211,2.68],[.218,2.944],[.279,3.017],[.265,3.092],[.174,3.092],[.14,2.919],[.121,2.715]]
     ];
     const ring=profiles[n],steps=r>.257?26:r>.19?14:12,lip=ring[ring.length-2];
     spin(x,h,z,ring.map(([w,v])=>[w*r,v*r]),c,suiteGlaze10,steps);
     // The interior narrows below the rolled lip, with a dark foot to
     // avoid seeing the plinth and brackets through a hollow pot.
     disc(x,h+r*lip[1],z,r*lip[0],.014,dark,walnut,steps);
     if(r>.255){
       const a=ring[n===2?4:5];
       spin(x,h,z,[[a[0]*r+.001,a[1]*r-.019],[a[0]*r+.004,a[1]*r],[a[0]*r+.001,a[1]*r+.017]],bronzed,bronze,steps)
     }
     seal(x,h,z,r*2.29,r*2.22)
   }
   function stems(x,h,z,r,k=0){
     vase(x,h,z,.173*r,k?accent:bone,1);
     foliage(x,h+.218*r,z,.386*r,10,k);
     for(let j=0;j<5;j++){
       const a=j*2.415,u=x+.247*r*cos(a),v=z+.199*r*sin(a),y=h+(.473+.32*hash(j,k+2))*r;
       P([x,h+.227*r,z],[u,y,v],.009*r,0x506c38,plain,4);
       for(let q=0;q<5;q++){
          const t=TAU*q/5;
          const p=(d,w)=>[u+r*(d*cos(t)-w*sin(t)),y+d*.441*r,v+r*(d*sin(t)+w*cos(t))];
          const col=j%2?0xea927f:0xffdfad;
          F(p(.01,0),p(.053,.049),p(.103,.026),p(.112,0),col,linen);
          F(p(.01,0),p(.112,0),p(.103,-.026),p(.053,-.049),col,linen)
       }
     }
   }
   function folio(x,h,z,w,d,c,a=0){
      seal(x,h-.009,z,w*1.638,d*1.798);
      const turn=[0,a,0];
      B(x,h+.042,z,w,.076,d,bone,plain,0,turn);
      for(let k of [0,.087])B(x,h+k,z,w+.019,.012,d+.014,c,linen,0,turn);
      B(x-d*.5*sin(a),h+.043,z-d*.5*cos(a),w+.014,.094,.018,c,linen,0,turn);
      B(x+.036,h+.097,z+.048,w*.342,.009,d*.218,brass,bronze,0,turn)
   }
   function tray(x,h,z,size=1){
      capsule(x,h,z,.997*size,.485*size,.031,.058,wood,walnut,3);
      for(const a of S)cup(x+a*.321*size,h+.034,z,a>0?bone:cloth,.762*size);
      ovalPot(x,h+.046,z-.038,.773*size)
   }
   function ovalPot(x,y,z,s){
      ell(x,y+.111*s,z,.163*s,.107*s,.143*s,cloth,stone);
      disc(x,y+.219*s,z,.098*s,.039*s,brass,bronze,12);
      disc(x,y+.257*s,z,.034*s,.061*s,dark,walnut,9);
      P([x+.103*s,y+.1*s,z],[x+.247*s,y+.187*s,z],.033*s,cloth,stone,7)
   }
   return {details,seal,m,B,F,P,disc,box,ell,bolster,spin,capsule,ellipse,mat,cup,vase,foliage,stems,folio,tray,ovalPot,
      S,floor,wood,cloth,accent,dark,title,bone,bronzed,grey,kind}
 }


 function upperJoinery10(r,wide){
   // Recessed picture shelves within the old back-wall lining. Display
   // covers face out, allowing the space behind the cabinet to stay open.
   const {B,F,P,S,kind,dark,wood,accent,cloth,bone,bronzed}=r;
   const tones=[dark,accent,cloth,0x8c6249,0x63878b,bone];
   // Wall-mounted display ledges. Open areas alternate with the
   // printed matter and leave the interactive album clear.
   const tier=(u,h,w,c)=>{
      B(u,h,-7.816,w,.066,.188,c,walnut);
      for(let s of S)B(u+w*.392*s,h-.059,-7.866,.026,.107,.118,dark,bronze)
   };
   if(kind===1||kind===4||kind===3){
      for(let j=0;j<2;j++){
         const y=1.147+j*.796,n=kind===3?2:j===1?3:4,pitch=1.912/n;
         tier(-3.157,y,2.051,wood);
         for(let i=0;i<n;i++){
            const u=-4.113+(i+.5)*pitch,h=kind===3?.514:.395+.139*hash(i,j+kind);
            B(u,y+.034+h*.5,-7.811,pitch-.102,h,.044,kind===3?ink:tones[(kind+i+j)%6],linen);
            if(kind===3)B(u,y+.034+h*.5,-7.786,pitch-.189,h-.092,.009,i?0x738186:0xb3b9b5,plain);
            else B(u,y+.066+h*.683,-7.784,pitch*.433,.026,.013,bone,plain)
         }
      }
   }else if(kind===2){
      for(let i=-1;i<=1;i++){
         const u=-3.182+i*.601;
         r.P([u,1.761,-7.95],[u,1.761,-7.74],i===0?.337:.231,i===0?cloth:bone,stone,22);
         r.P([u,1.761,-7.74],[u,1.761,-7.731],i===0?.247:.151,i===0?0xa8644a:accent,stone,20)
      }
   }else{
      const h=kind===5?1.947:1.606;
      tier(-3.117,h,1.784,wood);
      for(let i=0;i<3;i++){
         const u=-3.695+i*.492,v=h+.034,H=[.283,.416,.222][i];
         r.spin(u,v,-7.821,[[.054,0],[.069,.106],[.071,.141],[.032,H-.052],[.029,H]],tones[(i+kind)%6],stone,10)
      }
   }
   // No loose furniture across the wide balcony approach. Keep the
   // threshold flush and put the entry seat inside the lounge envelope.
   // On the enclosed elevations the stone returns sit on the window curb.
   for(let s of [-1,1]){
      if(!wide){
         const u=s*6.458;
         B(u,.398,8.007,5.371,.044,.203,kind%2?wood:bone,kind%2?walnut:stone)
      }
      B(s*2.144,.017,6.567,.024,.006,1.52,bronzed,bronze)
   }
   // Directory backing, attached to the end cheek facing the lift lobby.
   B(-4.486,1.378,-5.459,.033,1.756,.842,brass,bronze);
   B(-4.486,2.282,-5.459,.146,.069,.931,wood,walnut);
   B(-4.456,2.24,-5.459,.08,.029,.882,light,lamp);
   B(5.297,.018,-4.524,2.538,.009,1.903,dark,linen);
   for(let k of [-1,1]){
      B(5.298+k*1.199,.028,-4.524,.023,.01,1.799,bronzed,bronze);
      B(5.298,.028,-4.524+k*.889,2.412,.01,.028,bronzed,bronze);
      B(3.183,.018,-4.527+k*.623,1.649,.009,.022,bronzed,bronze)
   }
   for(let j=0;j<3;j++){
      const u=3.61-.451*j,v=-4.537;
      F([u,.026,v-.195],[u-.162,.026,v],[u-.091,.026,v],[u+.058,.026,v-.195],bronzed,bronze);
      F([u-.162,.026,v],[u,.026,v+.195],[u+.058,.026,v+.195],[u-.091,.026,v],bronzed,bronze)
   }
 }
 function framedPrint10(base,kind){
    // One atlas and one mesh for the cabinet side directory and wall print.
    const g=new T.BufferGeometry(),k=704/832;
    const centre=.794,u=4.611/2,v=1.806/2;
    g.setAttribute('position',new T.Float32BufferAttribute([
       centre-u,2.147-v,-7.773,centre+u,2.147-v,-7.773,centre+u,2.147+v,-7.773,centre-u,2.147+v,-7.773,
       -4.466,.551,-5.076,-4.466,.551,-5.842,-4.466,2.205,-5.842,-4.466,2.205,-5.076],3));
    g.setAttribute('uv',new T.Float32BufferAttribute([
       0,0,k-.00061,0,k-.00061,1,0,1,k+.001,0,1,0,1,1,k+.001,1],2));
    g.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);g.computeVertexNormals();
    R8.draw(base,g,upperPrint10(kind).material,'旅人画册 · '+upperThemes10[kind][6],false)
 }


 function highShell10(base,r,wide=false){
   const {m,B,F,disc,ellipse,stems,S,floor,wood,cloth,accent,dark,bone,grey,bronzed,kind}=r;
   const panelTone=kind===3?0x414b55:kind===4?0xd0d9d9:kind===1?0xbba184:0xe2ddd0;
   B(0,.006,0,20.42,.012,16.57,floor,upperFloor10(kind));
   B(0,3.488,0,20.402,.175,16.574,panelTone,plain);
   B(0,1.768,-8.08,20.351,3.536,.224,wood,walnut);
   // Shallow curtain pockets remain against the actual mullions. The
   // central glass is continuously clear from sill to head.
   if(!wide)for(const side of S){
     B(side*10.083,1.797,0,.04,3.564,16.343,0xa9c9cd,privateGlass);
     B(side*9.978,.174,0,.226,.347,16.37,0xcfc7b8,stone);
     B(side*9.916,.361,0,.306,.049,16.32,brass,bronze);
     B(side*9.949,3.178,0,.315,.208,16.33,dark,walnut);
     B(side*9.915,3.069,0,.154,.036,16.287,light,lamp);
     for(let j=-4;j<=4;j++){
       const z=j*2.018;
       B(side*10.021,1.767,z,.114,3.534,.107,dark,brushed);
       B(side*9.959,1.763,z,.021,3.411,.041,brass,bronze)
     }
     for(let sign of S){
       const z=7.652*sign;
       for(let j=0;j<8;j++){
          const x=side*(9.761+.056*cos(.97*j));
          const p=k=>[x+side*.093*cos(k*PI),.426+(k%2)*.019,z+sign*(k-4)*.083];
          const a=p(j),b=p(j+1);
          F(a,b,[b[0],3.063,b[2]],[a[0],3.063,a[2]],j%2?bone:0xd6d5c9,linen)
       }
     }
     // Stone margins, bookmatched joints and brass inlays around the room.
     for(let q of [.76,.836]){
       B(side*(10.11-q),.016,0,.027,.005,14.662,bronzed,bronze);
       B(0,.016,side*(8.13-q),18.673,.005,.026,bronzed,bronze)
     }
     B(side*9.144,3.247,0,.367,.285,15.263,wood,walnut);
     B(side*8.911,3.174,0,.134,.169,15.251,dark,brushed);
     B(side*8.813,3.24,0,.079,.051,15.165,light,lamp);
     B(0,3.266,side*7.593,18.763,.251,.342,wood,walnut);
     B(0,3.184,side*7.372,17.874,.058,.087,light,lamp)
   }
   overhead10(r,panelTone);
   // Built-in back wall. The framed folio is recessed into the actual
   // lining, with no floating name board over a repeated stock cabinet.
   B(-5.953,1.59,-7.929,7.994,3.171,.077,wood,walnut);
   B(-5.953,.127,-7.886,8.011,.214,.06,dark,walnut);
   const ribs=[4,11,3,5,4,6,8][kind];
   for(let j=1;j<ribs;j++){
      const x=-9.89+7.791*j/ribs;
      B(x,1.686,-7.879,kind===1?.052:.022,3.006,.042,kind===1?wood:dark,walnut)
   }
   B(.794,1.678,-7.918,5.594,3.313,.079,panelTone,stone);
   B(.794,2.146,-7.833,4.713,1.919,.104,dark,walnut);
   for(const k of S){
      B(.794+k*2.351,2.148,-7.772,.052,1.944,.046,bronzed,bronze);
      B(.794,2.148+k*.941,-7.771,4.689,.047,.05,bronzed,bronze)
   }
   framedPrint10(base,kind);upperJoinery10(r,wide);
   B(.794,3.127,-7.731,4.776,.058,.183,brass,bronze);
   B(.794,3.09,-7.686,4.454,.029,.034,light,lamp);
   // The luggage pictogram and service point keep their positions.
   // Group full-height pulls in the office and low inset ones at home.
   B(1.115,.51,-7.45,4.162,1.017,.737,dark,walnut);
   B(1.115,1.054,-7.445,4.17,.108,.766,pearl,stone);
   const doors=[3,4,3,6,5,4,3][kind],pitch=4.082/doors;
   for(let j=0;j<doors;j++){
      const u=1.115+pitch*(j-(doors-1)*.5),office=kind===3||kind===4;
      B(u,.557,-7.084,pitch-.019,.859,.037,office?dark:wood,office?brushed:walnut);
      if(office){
         B(u+pitch*.274,.602,-7.048,.016,.381,.041,0x989d9a,brushed);
         B(u-pitch*.214,.8,-7.061,.098,.047,.013,bone,plain)
      }else{
         B(u,.884,-7.062,pitch*.386,.035,.019,dark,walnut);
         B(u,.903,-7.048,pitch*.348,.014,.035,bronzed,bronze)
      }
   }
   B(1.12,.117,-7.063,4.081,.032,.028,light,lamp);
   B(-.363,1.287,-7.36,.532,.344,.193,cloth,linen,.042);
   for(let k of S){
      B(-.363+k*.163,1.292,-7.36,.031,.369,.202,wood,walnut);
      B(-.363+k*.071,1.471,-7.36,.024,.072,.033,brass,bronze)
   }
   B(-.363,1.516,-7.36,.163,.027,.033,brass,bronze);
   stems(2.656,1.108,-7.371,.578,kind%2);
   // Reeded brass and two recessed sconces finish the cabin return.
   for(let k of S){
     for(let j=0;j<7;j++)B(5.3+k*1.629,1.479,-7.844+.291*j,.047,2.956,.041,wood,walnut);
     B(5.3+k*1.659,1.733,-6.697,.061,1.288,.219,dark,bronze);
     B(5.3+k*1.692,1.744,-6.707,.038,1.052,.121,light,lamp)
   }
   stairTrim(m,0,3.443);
   // Flush elevator cheeks, a floor call button recess and a lit ceiling reveal.
   for(let side of S){
     B(5.3+side*1.465,1.532,-5.906,.247,3.061,.051,wood,walnut);
     B(5.3+side*1.599,1.534,-7.027,.042,3.071,2.034,dark,walnut);
     B(5.3+side*1.59,1.527,-6.039,.064,3.055,.033,brass,bronze);
     B(5.3+side*.077,2.926,-5.752,.109,.03,.014,light,lamp,0,[0,0,-side*.693])
   }
   B(5.3,3.123,-5.876,3.243,.132,.157,dark,walnut);
   B(5.3,3.047,-5.861,3.117,.029,.092,light,lamp);
   B(5.3,.026,-5.736,2.444,.036,.272,bronzed,bronze);
   B(8.438,1.637,-7.927,2.761,3.217,.084,kind===3?0x566270:cloth,linen);
   if(kind===4||kind===1)for(let j=-3;j<=3;j++)B(8.451+j*.336,1.794,-7.852,.061,1.96-.46*cos(j*1.443+kind),.116,brass,bronze);
   else for(let j of S){
      const a=8.48+j*.369;
      r.m.pole([a,1.674+j*.31,-7.893],[a,1.674+j*.31,-7.821],j>0?.457:.579,j<0?dark:bone,stone,28)
   }
   for(let j of S)B(8.446,1.596+j*1.302,-7.868,2.357,.034,.018,brass,bronze)
 }
 function highThreshold10(base,portal){
    const m=model(base,false),B=m.panel;
    const opening=portal?2.214:0;
    for(let s of [-1,1]){
       const w=10.151-opening,x=(10.151+opening)*.5*s;
       B(x,1.77,8.118,w,3.524,.047,0xa3c9d4,privateGlass);
       B(x,.179,8.054,w,.359,.122,0xcfcec3,brushed);
       B(x,.376,8.008,w,.036,.229,brass,brushed);
       B(x,3.143,8.044,w,.199,.121,slate,brushed);
       B(x,3.035,8.001,w,.042,.116,light,lamp);
       for(let k=1;k<=4;k++){
          const x=s*(opening+(10.027-opening)*k/4);
          B(x,1.776,8.071,.094,3.542,.107,slate,brushed)
       }
    }
    if(portal){
       for(let s of [-1,1]){
         B(s*2.292,1.67,8.041,.183,3.349,.27,slate,brushed);
         B(s*2.22,1.631,7.907,.047,3.268,.049,light,lamp);
         B(s*2.281,1.136,7.994,.142,.309,.194,brass,brushed)
       }
       B(0,3.284,8.036,4.642,.312,.26,0x243c4d,brushed);
       B(0,3.105,8.032,4.486,.041,.137,light,lamp);
       signFace(base,0,3.271,7.898,'蓝礁高廊','SKY BRIDGE',1.424,0x243c4d,PI)
    }else B(0,1.783,8.063,.091,3.526,.111,slate,brushed);
    m.end()
 }


 function upstairsCase10(r){
   const {B,F,P,disc,spin,ell,stems,vase,folio,foliage,box,kind,S,wood,cloth,accent,dark,bone}=r;
   const x=-6.6,z=-5.459,colours=[dark,0xa06a46,0xcbad6d,0x608c7b,bone,0xa7c6bb,0x957070];
   r.seal(x,.012,z,5.73,2.231);
   r.seal(x,.013,z+.371,5.337,1.21);
   const sideFrame=kind===1||kind===3||kind===4;
   B(x,.118,z,3.874,.211,.831,dark,walnut);
   if(sideFrame){
     B(x,.261,z,4.208,.092,1.04,wood,walnut);
     B(x,1.337,z-.416,4.132,2.15,.097,kind===3?ink:dark,linen);
     for(let s of S){
        B(x+2.041*s,1.317,z,.108,2.208,.988,kind===4?0x79888b:wood,walnut);
        B(x+2.043*s,1.363,z+.492,.029,2.093,.021,brass,bronze)
     }
     B(x,2.389,z,4.212,.093,1.031,kind===3?ink:wood,walnut)
   }else{
     // Thin open sides make the display legible from the long aisle.
     r.capsule(x,.207,z,4.217,1.034,.1,.134,kind===6?wood:bone,kind===6?walnut:stone,3);
     for(let s of S){
       const u=x+2.039*s;
       for(let t of S)disc(u,1.327,z+.36*t,.034,2.104,kind===5?brass:dark,bronze,8);
       B(u,1.366,z,.056,.029,.762,wood,walnut)
     }
     if(kind===2||kind===5)B(x,1.319,z-.449,4.062,2.071,.072,kind===2?0xc8b7a3:0x835e53,linen);
     if(kind===0||kind===6)for(let t of S)B(x+t*1.214,1.308,z-.433,.79,2.046,.043,cloth,linen);
     r.capsule(x,2.347,z,4.203,1.026,.067,.105,wood,walnut,3)
   }
   const shelf=(y)=>{
     B(x,y,z,4.034,.057,1.009,kind===3?slate:wood,walnut);
     B(x,y-.041,z+.364,3.924,.027,.043,0xffdbad,lamp);
     B(x,y,z+.505,3.97,.021,.025,brass,bronze)
   };
   shelf(2.327);
   if(kind===1){
      for(let i=0;i<4;i++){
        const h=.309+.501*i;
        if(i)shelf(h-.03);
        if(i===2)continue; // Open shelf for the postcard collection.
        let u=x-1.917,j=0;
        while(u<x+1.71){
           const w=.09+.116*hash(j+23,i+121),height=.265+.134*hash(i,j+211);
           const c=colours[(j+3*i)%7],v=z+.148+hash(i+34,j)*.078;
           B(u+w*.5,h+height*.5,v,w-.007,height,.421,c,linen);
           B(u+w*.5,h+.039,v+.219,w*.848,.014,.022,pearl,plain);
           B(u+w*.5,h+height*.73,v+.214,w*.724,.051,.016,brass,bronze);
           u+=w;j++
        }
      }
      for(let k of S)B(x+k*.809,1.289,z-.193,.034,2.066,.287,wood,walnut);
   }else if(kind===2||kind===0){
      shelf(1.206);
      const wide=kind===2;
      for(let j=0;j<2;j++)for(let k=0;k<5;k++){
         const u=x+(k-2)*.766,h=j?1.24:.309;
         if(!wide&&k%2===0){
            for(let q=0;q<3;q++)folio(u,h+.018+q*.104,z+.075,.561,.46,colours[(k+j+q)%7],q*.074);
            if(!j)vase(u,h+.32,z,.137,cloth,1);
         }else{
            vase(u,h,z+.092,.179+hash(j+kind,k)*.09,colours[(k+kind+j*2)%7],(j+k)%3);
            if(wide)B(u,h+.047,z+.442,.236,.071,.021,pearl)
         }
      }
   }else if(kind===3){
      shelf(1.043);shelf(1.633);
      for(let j=0;j<3;j++)for(let k=0;k<5;k++){
        const u=x+.736*(k-2),h=[.307,1.0715,1.6615][j];
        if(j!==1){
          const p=h+.147;
          B(u,p,z-.074,.508,.293,.227,k%2?0x67747a:ink,brushed);
          for(let n=0;n<3;n++){
            const a=[u,p,z+.013+n*.119],b=[u,p,z+.14+n*.119];
            P(a,b,.147-n*.009,n%2?slate:ink,brushed,10)
          }
          P([u,p,z+.374],[u,p,z+.408],.101,0x315269,brushed,10)
        }
      }
   }else if(kind===4){
      for(let j=0;j<4;j++){
        let h=.309+j*.496;shelf(h-.029);
        for(let k=0;k<6;k++){
          const u=x+(k-2.5)*.645;
          B(u,h+.216,z+.429,.615,.432,.084,(j+k)%3?cloth:0x67747a,brushed);
          B(u+.183,h+.251,z+.476,.049,.119,.029,ink);
          B(u+.179,h+.348,z+.495,.045,.018,.008,accent,lamp);
          B(u-.164,h+.325,z+.48,.151,.049,.019,pearl)
        }
      }
   }else if(kind===5){
      for(let j=0;j<3;j++){
         const h=[.307,.989,1.676][j];if(j)shelf(h-.037);
         for(let k=0;k<8;k++){
           const u=x+(k-3.5)*.463;
           if(j===2){
             disc(u,h+.217,z+.089,.172,.437,colours[k%6],stone,12);
             disc(u,h+.455,z+.089,.181,.043,brass,bronze,12);
             B(u,h+.224,z+.261,.173,.09,.022,pearl)
           }else{
             disc(u,h+.065,z+.138,.214,.126,bone,stone,12);
             if(j===0)ell(u,h+.215,z+.148,.181,.096,.126,0xcc8457,linen);
             else r.cup(u,h+.143,z+.129,k%2?accent:bone,.941)
           }
         }
      }
      B(x,1.298,z+.483,3.941,2.036,.037,0xc1d6d2,suiteCase10)
   }else{
      shelf(1.218);
      for(let j=0;j<2;j++)for(let k=0;k<5;k++){
         const u=x+.744*(k-2),h=j?1.247:.307;
         if(k%2===0)stems(u,h,z+.136,.781,j);
         else{vase(u,h,z+.119,.207,accent,1);foliage(u,h+.29,z+.119,.558,10,j)}
      }
      for(let k of S)B(x+k*.599,1.328,z+.005,.039,2.117,.854,0x97784d,bronze)
   }
 }
 // Ceiling planes, supports and optics share the existing room batches.
 function windowLight10(r){
    const {B,P,disc,ell,spin,ellipse,kind,dark,cloth,bone,wood}=r;
    const cord=(u,v,h)=>P([u,h,v],[u,3.446,v],.009,dark,brushed,5);
    const dome=(x,z,h,w,t,c)=>{
       cord(x,z,h+t);
       spin(x,h,z,[[w,0],[w,.028],[w*.871,t*.47],[w*.583,t*.851],[.062,t],[.019,t]],c,bronze,16);
       disc(x,h+.008,z,w*.957,.026,light,lamp,16)
    };
    const line=(x,h,z,w,d,c)=>{
       for(let k of [-1,1])cord(x+k*w*.392,z,h+.035);
       B(x,h,z,w,.077,d,c,brushed);
       B(x,h-.037,z,w-.085,.015,d-.047,light,lamp)
    };
    if(kind===0){
      dome(5.238,3.121,2.4,.612,.276,0xc2ac8d)
    }else if(kind===1){
      for(let s of [-1,1])dome(5.73+s*1.124,2.894,2.382,.304,.295,dark)
    }else if(kind===2){
      for(let [u,z,h,w] of [[4.596,3.133,2.297,.276],[5.094,2.851,2.563,.187],[6.847,3.059,2.427,.321]]){
         cord(u,z,h+.336);
         spin(u,h,z,[[w*.768,0],[w,.184],[w*.919,.256],[.08,.334],[.068,.418]],cloth,stone,14);
         disc(u,h+.011,z,w*.763,.033,light,lamp,14)
      }
    }else if(kind===3){
       B(5.54,3.146,2.952,4.64,.162,.103,dark,brushed);
       for(let i=0;i<3;i++){
          const u=3.846+i*1.698;
          P([u,3.091,2.956],[u+.092,2.817,3.044],.097,ink,brushed,10);
          P([u+.092,2.817,3.044],[u+.095,2.808,3.047],.078,light,lamp,10)
       }
    }else if(kind===4){
       line(5.729,2.567,3.047,3.566,.137,dark);
       line(6.166,2.754,2.668,2.136,.104,0x919ca6)
    }else if(kind===5){
       for(let [x,h,w] of [[4.757,2.51,.22],[5.502,2.762,.145],[6.751,2.453,.247]]){
          cord(x,3.116,h+w*.737);
          disc(x,h+.844*w,3.116,.068,.103,brass,bronze,10);
          ell(x,h,3.116,w,.795*w,w,0xffe5ca,lamp)
       }
    }else{
       ellipse(5.726,2.626,2.496,1.64,.816,.075,.069,wood,walnut,32);
       for(let s of [-1,1])for(let k of [-1,1])cord(5.726+1.131*k,2.496+.544*s,2.69)
    }
 }
 function overhead10(r,panelTone){
    const {B,disc,capsule,kind,dark,wood,cloth}=r;
    const slab=(x,z,w,d,c,radius=0)=>{
       if(radius)capsule(x,3.202,z,w,d,.208,radius,c,plain,5);
       else B(x,3.306,z,w,.208,d,c,plain)
    };
    const edge=(x,z,d,c)=>{
       B(x,3.301,z,.183,.214,d,c,walnut);
       B(x+.027,3.196,z,.063,.008,d-.072,light,lamp)
    };
    if(kind===0){
       slab(-6.608,1.04,5.119,6.769,panelTone,1.481);
       slab(5.387,2.141,5.171,3.89,0xeeeadd,1.86)
    }else if(kind===1){
       slab(-6.609,.913,5.012,8.776,dark);
       for(let u of [3.437,5.759,8.051])edge(u,1.587,6.374,wood);
       for(let j=0;j<6;j++)B(-6.61,3.146,-2.368+1.332*j,5.026,.112,.091,wood,walnut)
    }else if(kind===2){
       for(let s of [-1,1]){
          slab(-6.81+s*1.028,1.04,1.967,5.361,panelTone,.263);
          disc(5.73+s*1.033,3.304,3.082,1.029,.21,0xd1b8a1,plain,28)
       }
    }else if(kind===3){
       slab(5.6,2.131,4.919,3.954,0x354051);
       for(let j of [-1,1])edge(-6.81+1.603*j,1.04,6.032,dark)
    }else if(kind===4){
       for(let j=0;j<5;j++)slab(5.77,-.064+j*1.044,5.036,.697,j%2?0xaab6b9:0xd1d8d8);
       slab(-6.81,1.04,4.55,4.566,panelTone)
    }else if(kind===5){
       disc(5.791,3.309,2.811,1.841,.203,0xe2cbc0,plain,36);
       slab(-6.81,1.04,4.951,5.987,panelTone,1.994)
    }else{
       for(let j=0;j<7;j++)B(3.587+j*.689,3.305,1.747,.137,.201,5.864,wood,walnut);
       slab(-6.81,1.04,4.171,5.261,0xb2bba9)
    }
    // The central spine stays clear of the bridge and the two activities.
    const strips=[[.24,5.91],[1.477,4.251],[-.663,3.721],[-.376,5.417],[1.068,5.339],[-1.081,4.326],[.281,5.37]];
    const [u,d]=strips[kind];
    for(let s of [-1,1]){
       const a=u+s*(kind%2?.452:1.164);
       B(a,3.363,0,.089,.087,d*2,dark,brushed);
       B(a,3.318,0,.041,.008,d*2-.098,light,lamp)
    }
    for(let j of [-2,-1,0,1,2]){
       const a=j*3.581;
       disc(a,3.35,-6.391,.106,.121,dark,brushed,10);
       disc(a,3.29,-6.391,.073,.012,light,lamp,10)
    }
 }
 // The shared camera seats are at x ±.637 and z 1.963. The envelope
 // includes an entry perch, but stops at the existing furnishing box.
 function upstairsLounge10(r){
    const {B,F,P,disc,spin,ell,capsule,bolster,folio,ellipse,mat,S,kind,cloth,wood,accent,dark,bone,seal}=r;
    const x=5.73,ash=0xc5b49d,mist=0xd7d9d3,iron=0x555f64;
    mat(x,2.43,5.524,3.311,[0xb2b9b3,0xb3a992,0xc5b399,0x787e86,0xafbdbe,0xd8c3ae,0xabb59a][kind]);
    seal(x,.028,1.984,6.118,2.263);
    const pad=(u,y,v,w,h,d,c,rot)=>bolster(x+u,y,v,w,h,d,c,rot);
    const deck=(u,y,v,w,d,h,c,material=walnut,rad=.126)=>capsule(x+u,y,v,w,d,h,rad,c,material,3);
    const page=(u,h,v,c,a)=>folio(x+u,h+.006,v,.344,.236,c,a);
    const foot=(u,v,h,r,c=dark)=>disc(x+u,(h+.023)*.5,v,r,h-.023,c,brushed,8);
    const cushion=(u,v,c,a)=>pad(u,.815,v,.514,.485,.207,c,[-.184,a,-a*.71]);
    // Splayed steel sleds touch the upholstery through the two stretchers.
    const sled=(a,b,h,c)=>{
       for(let u of [a,b]){
          B(x+u,.047,1.952,.056,.048,1.012,c,brushed);
          for(let s of S)P([x+u,.061,1.952+.466*s],[x+u,h,1.952+.361*s],.028,c,brushed,6)
       }
       for(let s of S)B(x+(a+b)*.5,h,1.952+.373*s,b-a+.259,.056,.057,c,brushed)
    };
    // The folded shell is closed on top and at both ends. Its curvature
    // continues around the outer arm instead of meeting a square end panel.
    const arc=(u,w,h,bend,c,material)=>{
      const point=(t,d,high)=>[x+u+t*w*.5,high?h-.141*t*t:.28,1.338+bend*t*t*t*t+d];
      for(let j=0;j<16;j++){
         const a=j/8-1,b=a+.125;
         for(const d of [0,.082])F(point(a,d,0),point(b,d,0),point(b,d,1),point(a,d,1),c,material);
         F(point(a,0,1),point(b,0,1),point(b,.082,1),point(a,.082,1),c,material)
      }
      for(let t of S)F(point(t,0,0),point(t,.082,0),point(t,.082,1),point(t,0,1),c,material)
    };
    const drum=(u,v,r,h,c)=>{
      seal(x+u,.025,v,2.91*r,2.82*r);
      spin(x+u,.023,v,[[r*.69,0],[r*.779,.048],[r*.851,h*.66],[r*.895,h-.09]],dark,walnut,14);
      disc(x+u,h-.062,v,r,.124,c,linen,20)
    };
    if(kind===0){
       // Island home. One low upholstered return and one open end.
       deck(0,.022,1.971,4.216,.966,.242,dark);
       deck(0,.264,1.969,4.628,1.151,.105,ash);
       arc(0,4.459,1.01,.51,ash,walnut);
       pad(-.86,.481,2.029,2.734,.239,1.039,mist);
       pad(1.386,.477,2.386,1.694,.245,1.79,mist);
       pad(-1.079,.814,1.564,2.051,.801,.281,cloth,[.119,0,.031]);
       pad(.864,.792,1.558,1.867,.712,.292,0xadc0b8,[.145,0,-.027]);
       pad(2.037,.59,2.29,.343,.618,1.574,cloth);
       cushion(-1.627,1.812,accent,.159);cushion(1.589,1.799,bone,-.179);
       deck(1.381,.026,2.764,1.391,.95,.352,wood);
       seal(x+1.378,.026,2.889,2.141,1.5)
    }else if(kind===1){
       // Reading room. The glazed aisle looks past a book well and a
       // staggered pair of tall, wing-backed reading seats.
       sled(-1.506,1.414,.311,dark);
       deck(-.073,.319,1.936,3.768,1.212,.071,wood);
       for(let s of S){
         const u=.777*s;
         pad(u,.492,2.099,1.496,.219,.871,0x879587);
         pad(u,.819,1.569,1.479,s<0?.992:.834,.342,cloth,[.154,0,0]);
         B(x+s*1.59,.719,1.927,.089,.773,1.068,wood,walnut);
         pad(s*1.59,1.11,1.932,.154,.082,1.071,dark)
       }
       const u=x+1.985;
       for(let h of [.095,.616])B(u,h,1.939,.818,.078,.962,wood,walnut);
       for(let a of [-.368,.368])B(u+a,.355,1.939,.076,.449,.958,wood,walnut);
       for(let i=0;i<5;i++){
          const h=.289+.047*(i%3);
          B(u-.245+i*.121,.134+h/2,2.141,.112,h,.411,[mist,dark,accent][i%3],linen)
       }
       page(1.96,.655,2.079,bone,.153);
       cushion(-1.097,1.827,0xcfc9a6,.21)
    }else if(kind===2){
       // Ceramic studio. Slipped clay bases, separate swivel seats.
       for(let s of S){
         const u=.747*s;
         spin(x+u,.023,1.99,[[.516,0],[.506,.042],[.27,.118],[.333,.285],[.583,.341]],s>0?dark:cloth,stone,16);
         pad(u,.472,2.013,1.378,.252,1.047,bone);
         arc(u,1.372,1.151,.586,cloth,stone);
         pad(u,.813,1.58,1.02,.618,.302,0xd9b89a,[.168,0,0])
       }
       drum(-1.941,2.135,.419,.484,cloth);
       deck(1.944,.022,1.862,.714,.753,.486,0xd3bea0,stone,.201);
       r.vase(x+1.944,.508,1.862,.194,accent,0)
    }else if(kind===3){
       // Darkroom. Continuous graphite webbing, low brushed runners,
       // one equipment drawer and a sculpted circular pouf.
       sled(-1.829,.949,.29,iron);
       deck(-.368,.293,1.992,3.602,1.091,.078,iron,brushed);
       pad(-.366,.476,2.048,3.538,.236,.94,0x6f787e);
       for(let s of S){
          B(x-.29+1.19*s,.631,1.371,.057,.718,.081,iron,brushed);
          pad(-.29+1.19*s,.761,1.538,.836,.619,.282,cloth,[.142,0,0])
       }
       pad(-.29,.811,1.54,1.506,.725,.293,cloth,[.147,0,0]);
       deck(1.874,.023,1.951,.896,.954,.604,dark,brushed,.058);
       for(let a of [-1,1]){
         B(x+1.875,.347+.134*a,2.433,.736,.234,.017,iron,brushed);
         B(x+1.875,.385+.134*a,2.46,.184,.019,.046,ash,brushed)
       }
       disc(x+1.883,.672,1.951,.197,.094,iron,brushed,20);
       disc(x+1.883,.726,1.951,.118,.016,ink,brushed,16);
       drum(1.798,3.058,.405,.469,cloth)
    }else if(kind===4){
       // Coworking. A single sled-frame beam with independent felt pads.
       sled(-1.909,1.846,.308,iron);
       deck(-.017,.327,1.967,4.574,1.13,.073,0xa7adae,brushed,.06);
       for(let s of S){
          pad(.907*s,.492,2.046,1.788,.206,.933,mist);
          pad(.907*s,.851,1.561,1.786,.896,.283,s<0?cloth:dark,[.111,0,0]);
          B(x+.907*s,.829,1.418,1.722,.519,.052,dark,brushed)
       }
       for(let s of S){
          B(x+2.059*s,.534,1.968,.073,.348,.773,iron,brushed);
          deck(2.059*s,.684,1.97,.587,.913,.067,ash)
       }
       page(2.062,.751,1.954,cloth,-.211)
    }else if(kind===5){
       // Tea bar. A fluted crescent and a single matching end drum.
       deck(-.207,.022,1.938,3.928,.998,.337,dark,walnut,.351);
       pad(-.18,.488,2.02,4.107,.26,.996,0xe8caba);
       arc(-.174,4.218,1.083,.649,wood,walnut);
       for(let j=-3;j<=3;j++){
         const h=.691+.199*cos(j*.811);
         pad(-.174+.531*j,.78,1.591+.193*(j*j/9),.549,h,.287,cloth,[.104,-j*.096,0])
       }
       drum(1.99,2.314,.412,.519,0xb59080)
    }else{
       // Garden terrace. Exposed timber stretcher, light cotton, one
       // offset trough with layered leaves rooted in a recessed liner.
       for(let s of S)B(x-.374+1.343*s,.182,1.965,.119,.326,.944,wood,walnut);
       deck(-.364,.342,1.961,3.694,1.085,.075,ash);
       for(let j=0;j<6;j++)B(x-.36,.406,1.521+j*.175,3.712,.048,.142,wood,walnut);
       pad(-.346,.51,2.056,3.531,.182,.939,bone);
       for(let a of [-1.618,-.301,.971])B(x+a,.711,1.391,.056,.699,.081,wood,walnut);
       B(x-.312,.986,1.41,3.31,.134,.078,wood,walnut);
       pad(-.306,.857,1.595,2.966,.569,.294,cloth,[.161,0,0]);
       cushion(-1.379,1.864,0xc5d3af,.237);
       deck(1.933,.023,1.947,.833,1.135,.44,0xb8b8ac,stone,.27);
       deck(1.933,.463,1.947,.741,1.044,.019,0x524939,stone,.244);
       for(let s of S)r.foliage(x+1.933,.478,1.943+.243*s,s<0?.57:.427,7,2)
    }
    // The stock manager expects two precise tabletop levels. End seats
    // stay outside the sale strip and the two portrait camera rays.
    if(kind===2||kind===5||kind===6){
       for(let s of S){
         const u=x+s*1.033;
         seal(u,.026,3.082,1.121,1.15);
         if(kind===2)spin(u,.023,3.082,[[.291,0],[.235,.092],[.166,.316],[.307,.601]],cloth,stone,14);
         if(kind===5){
            disc(u,.056,3.082,.289,.066,dark,bronze,16);
            disc(u,.352,3.082,.043,.543,brass,bronze,10)
         }
         if(kind===6){
            for(let j=0;j<3;j++){
              const a=j*TAU/3;
              P([u+.303*cos(a),.024,3.082+.307*sin(a)],[u+.173*cos(a),.625,3.082+.174*sin(a)],.04,wood,walnut,6)
            }
         }
         disc(u,.654,3.082,.475,.073,kind===6?ash:bone,kind===6?walnut:stone,24)
       }
    }else{
       const u=kind===0?-.717:kind===3?-.508:0;
       const w=kind===0?2.346:kind===3?3.082:3.662;
       for(let s of S){
          const a=x+u+s*w*.351;
          seal(a,.023,3.108,1.082,1.02);
          if(kind===0)disc(a,.25,3.108,.248,.456,ash,walnut,14);
          else if(kind===1)B(a,.25,3.108,.086,.462,.636,wood,walnut);
          else{
             B(a,.051,3.108,.096,.06,.681,iron,brushed);
             for(let k of S)B(a,.27,3.108+k*.306,.049,.412,.044,iron,brushed)
          }
       }
       deck(u,.474,3.108,w,.837,.064,kind===3?0x889299:kind===1?wood:bone,kind===1?walnut:stone,kind===0?.346:.108);
       if(kind===1||kind===4)page(.986,.538,3.092,accent,.14)
    }
    windowLight10(r)
 }

 function mainGallery10(r){
   const {m,B,F,P,disc,ell,spin,capsule,bolster,ellipse,mat,cup,folio,tray,stems,vase,foliage,S,
       kind,cloth,accent,wood,dark,bone,bronzed}=r;
   const x=-6.81,z=1.04;
   mat(x,z,4.834,5.859,kind===6?0xae9d7b:kind===3?0x66717a:kind===5?0x939b86:cloth,
       kind===0?0xe4caa3:bone);
   const post=(x,z,h,r=.051,c=brass)=>disc(x,h/2+.02,z,r,h,c,bronze,8);
   const hanging=(u,v,w,d,h)=>{
     for(let j of S)for(let k of S)
       P([u+w*.396*j,3.434,v+d*.396*k],[u+w*.396*j,h,v+d*.396*k],.012,dark,brushed,5);
     B(u,h,v,w,.092,d,dark,walnut);
     B(u,h-.054,v,w-.147,.038,d-.143,light,lamp)
   };
   function chair(u,v,side){
      const c=side>0?cloth:dark;
      r.seal(u,.031,v,1.663,1.52);
     disc(u,.079,v,.393,.088,dark,bronze,16);
      disc(u,.292,v,.083,.413,brass,bronze,8);
      bolster(u,.462,v,1.17,.292,.964,c);
      bolster(u,.847,v+.351*side,1.109,.987,.336,c,[-side*.131,0,0]);
      for(let q of S)bolster(u+.513*q,.662,v,.201,.451,.85,accent);
      bolster(u,.741,v+.087*side,.721,.328,.24,bone)
   }
   function shadeRing(u,v,h,w,d){
      ellipse(u,h,v,w,d,.114,.092,brass,bronze,32);
      for(let i=0;i<4;i++){
         const t=(i+.5)*PI/2;
         P([u+w*.931*cos(t),h+.091,v+d*.941*sin(t)],[u+w*.931*cos(t),3.426,v+d*.941*sin(t)],.011,brass,bronze,5)
      }
   }
   if(kind===0){
     // A deep window daybed opposite an upright sofa. The lower
     // back exposes the tea service when viewed from the balcony.
     for(let s of S){
       const v=z+1.696*s;
       r.seal(x,.028,v,4.817,1.935);
       capsule(x,.022,v,3.358,.992,.236,.186,dark);
       capsule(x,.258,v,3.721,1.227,.079,.136,wood);
       bolster(x,.439,v,3.594,.236,1.169,s>0?0xd9d5c9:cloth);
       if(s>0){
          B(x+.384,.546,v+.531,2.476,.492,.067,wood,walnut);
          bolster(x+.386,.69,v+.408,2.368,.417,.311,cloth,[-.167,0,0]);
          bolster(x+1.624,.572,v,.333,.543,1.091,cloth);
          bolster(x+1.161,.751,v+.112,.606,.454,.224,0xcd967d,[-.159,.188,.123]);
          bolster(x-1.217,.682,v,.392,.327,.993,bone)
       }else{
          for(let j of S){
             bolster(x+j*.794,.801,v-.391,1.58,.875,.316,bone,[.176,0,-.076*j]);
             bolster(x+j*1.679,.597,v,.278,.624,1.109,cloth)
          }
          bolster(x-.983,.802,v-.109,.614,.557,.209,accent,[.171,-.131,.092])
       }
     }
     r.seal(x,.032,z,2.15,1.991);
     spin(x,.033,z,[[.427,0],[.461,.052],[.324,.134],[.246,.269],[.312,.395],[.616,.452]],wood,walnut,22);
     disc(x,.519,z,.941,.121,0xe6d7c6,stone,33);
     disc(x,.481,z,.963,.038,bronzed,bronze,30);

     stems(x-.468,.583,z+.151,.864);

     shadeRing(x,z,2.591,1.39,1.434);shadeRing(x,z,2.318,.924,.923)
   }else if(kind===1){
     // A two-sided atlas table. Page edges and a raised gutter read at eye height.
     chair(x+.228,z+1.638,1);chair(x+.228,z-1.638,-1);
     for(let u of [-8.292,-5.352])for(let v of [.421,1.688])post(u,v,.736,.058,wood);
     capsule(x,.762,z,3.681,1.705,.104,.125,0x845336);
     B(x,.876,z,3.151,.022,1.28,0x264d43,linen);
     for(let k of S){
       const v=z+.241*k;
       const page=(t,d,h)=>[x+.261+t,.891+h+.056*(1-abs(d)),v+k*d];
       B(x+.261,.906,v+.272*k,.974,.042,.501,bone,plain);
       F(page(-.492,.036,.003),page(.492,.036,.003),page(.492,.513,.003),page(-.492,.513,.003),bone,plain);
       for(let j=0;j<7;j++)for(let s of S){
          const d=.083+.046*j,t=.032+s*.235;
          P(page(t-.151,d,.012),page(t+.151-.103*hash(j,s),d,.012),.005,wood,plain,4)
       }
       B(x+.267,.941,v+.039*k,1.013,.022,.017,brass,bronze);
       for(let j=0;j<3;j++)folio(x-.801,.893+j*.099,z+.295*k,.452,.421,[wood,accent,cloth][j],.107*j)
     }
     for(let k of S){
       const u=x+1.364*k;
       disc(u,.906,z,.153,.041,dark,bronze);
       disc(u,1.224,z,.027,.606,brass,bronze,6);
       P([u,1.518,z],[u-.381*k,1.496,z],.021,brass,bronze,5);
       B(u-.384*k,1.43,z,.361,.178,.548,0x305449,bronze,.077);
       B(u-.384*k,1.326,z,.301,.027,.469,light,lamp)
     }
     hanging(x,z,1.887,.386,2.42);
     for(let s of S){
       B(-8.433,.07,z+s*1.702,.478,.104,1.265,dark,walnut);
       B(-8.667,.894,z+s*1.702,.041,1.55,1.352,wood,walnut);
       for(let t of S)B(-8.421,.894,z+s*1.702+t*.65,.478,1.55,.037,wood,walnut)
     }
     for(let s of S)for(let i=0;i<4;i++){
       const h=.136+i*.394;
       B(-8.432,h,z+s*1.702,.512,.054,1.326,wood,walnut);
       for(let j=0;j<7;j++){
         const v=z+s*1.702+(j-3)*.173;
         B(-8.406,h+.177,v,.394,.301,.149,[dark,accent,cloth,bone][(j+i)%4],linen);
         B(-8.202,h+.123,v,.021,.039,.126,brass,bronze)
       }
     }
   }else if(kind===2){
     // The narrow materials ledge is contained in the exhibition footprint.
     B(-5.054,.377,z,.374,.711,3.718,wood,walnut);
     B(-5.054,.681,z,.388,.138,3.741,wood,walnut);
     B(-5.054,.767,z,.394,.046,3.794,bone,stone);
     B(-4.862,.689,z,.012,.039,3.631,brass,bronze);
     // Stone islands, with three different wheel-thrown profiles under glass.
     capsule(x,.043,z,3.799,4.807,.218,.321,dark,walnut);
     for(let [j,u,v,a,h] of [[0,-.804,-1.163,.383,.763],[1,.834,-1.199,.441,.467],[2,-.832,1.074,.308,.549],[3,.804,1.196,.291,.992]]){
       const k=j%2;
       capsule(x+u,.262,z+v,1.43,1.807,h,.146,bone,stone);
       capsule(x+u,.262+h,z+v,1.374,1.76,.039,.097,bronzed,bronze);
       const p=.305+h;
       r.seal(x+u,.269,z+v,2.21,2.267);
       r.seal(x+u,p,z+v,1.42,1.721,true);
       if(j===1){
          vase(x+u,p,z+v,a,cloth,0);
          for(let s of S){
            const shape=[];
            for(let n=0;n<12;n++){
               const t=n*PI/11;
               shape.push([x+u+s*(.221+.314*sin(t)),p+.563+.232*cos(t),z+v])
            }
            for(let n=1;n<shape.length;n++)P(shape[n-1],shape[n],.032,cloth,stone,6)
          }
       }else vase(x+u,p,z+v,a,[accent,bone,wood,dark][j],j===2?2:1);
       B(x+u+.489,p+.042,z+v+.419,.148,.081,.306,dark,walnut);
       B(x+u+.491,p+.086,z+v+.414,.126,.011,.273,bone,plain);
       if(j!==1){
         const top=1.882;
         const corners=[[-.664,-.762],[.664,-.762],[.664,.762],[-.664,.762]];
         const corner=(n,y)=>[x+u+corners[n%4][0],y,z+v+corners[n%4][1]];
         for(let j=0;j<4;j++){
            F(corner(j,p),corner(j,top),corner(j+1,top),corner(j+1,p),bone,suiteCase10);
            P(corner(j,top),corner(j+1,top),.009,0xb5d1d3,brushed,5);
            P(corner(j,p),corner(j,top),.008,0xbfced1,brushed,5)
         }
         F(corner(0,top),corner(1,top),corner(2,top),corner(3,top),bone,suiteCase10)
       }
       disc(x+u,3.077,z+v,.117,.477,dark,brushed,11);
       disc(x+u,2.833,z+v,.104,.025,light,lamp,11)
     }
   }else if(kind===3){
     // A swept backdrop, two softboxes, a tripod and a plated still life.
     capsule(x,.041,z,3.836,4.788,.113,.174,0x424b57,linen);
     const scroll=[[-8.488,1.873],[-8.488,.661],[-8.437,.463],[-8.316,.305],[-8.031,.184],[-7.51,.177]];
     for(let j=1;j<scroll.length;j++){
       const p=(i,k)=>[...scroll[i],z+k*1.943];
       F(p(j-1,-1),p(j-1,1),p(j,1),p(j,-1),0xc7c7bc,linen)
     }
     const feet=(x,z,h)=>{
       for(let j=0;j<3;j++){
          const a=TAU*j/3;
          P([x+.433*cos(a),.159,z+.443*sin(a)],[x,h,z],.023,ink,brushed,6)
       }
       disc(x,h+.114,z,.037,.264,dark,brushed,9)
     };
     feet(-5.459,z,.994);
     B(-5.459,1.348,z,.267,.336,.474,ink,brushed,.061);
     B(-5.471,1.536,z-.062,.133,.112,.153,dark,brushed);
     B(-5.319,1.339,z,.018,.224,.323,0x6f9f9e,lamp);
     for(let i=0;i<4;i++)P([-5.523-.119*i,1.349,z],[-5.667-.119*i,1.349,z],.129, i%2?ink:0x77808a,brushed,12);
     P([-6.056,1.349,z],[-6.097,1.349,z],.103,0x437383,brushed,13);
     disc(-7.451,.619,z,.476,.929,white,stone,21);
     stems(-7.451,1.091,z,.919,1);
     for(let k of S){
        const v=z+k*1.657;
        feet(-6.441,v,.97);
        disc(-6.441,1.269,v,.031,.694,dark,brushed,8);
        const p=(j,h)=>{
           const a=TAU*j/8,d=h*.447;
           return [-6.42+d*cos(a),1.497+d*sin(a),v+k*(.263-.461*h)]
        };
        for(let j=0;j<8;j++){
           F(p(j,.241),p(j,1),p(j+1,1),p(j+1,.241),ink,linen);
           F(p(j,1),p(j+1,1),[-6.42,1.497,v-.199*k],[-6.42,1.497,v-.199*k],bone,lamp)
        }
     }
     hanging(x,z,3.272,3.723,2.839)
   }else if(kind===4){
     // A pair of sit-stand desks with felt dividers, table lights and displays.
     for(let k of S){
        const v=z+k*.448;
        for(let s of S){
          const u=x+s*1.343;
          B(u,.089,v,.457,.074,.591,dark,brushed);
          B(u,.417,v,.142,.63,.126,ink,brushed)
        }
        capsule(x,.734,v,3.71,.889,.077,.081,0xe6d9c5,stone);
        chair(x+.181*k,z+1.641*k,k);
        B(x,.817,v,.986,.023,.431,dark,linen);
        B(x,.845,v+.181*k,.563,.023,.176,slate,brushed);
        const screen=v-.267*k;
        B(x,1.023,screen,.068,.416,.083,ink,brushed);
        B(x,1.331,screen,1.118,.592,.061,ink,brushed,.028);
        B(x,1.337,screen+.041*k,1.061,.532,.021,0x294459,plain);
        for(let j=0;j<14;j++){
           const h=.076+.286*hash(j,k+13);
           B(x+(j-6.5)*.069,1.157+.5*h,screen+.058*k,.042,h,.01,j%3?0x65a7ab:0xc29c70)
        }
        if(k<0)folio(x+1.053*k,.832,v,.42,.526,cloth,.121);
        else{
           cup(x-.899*k,.818,v,white,.868);
           disc(x-1.434*k,1.069,v,.143,.517,accent,bronze,9);
           foliage(x-1.434*k,1.329,v,.488)
        }
     }
     B(x,1.083,z,3.477,.561,.066,cloth,linen);
     for(let j=-2;j<=2;j++){
        hanging(x+j*.811,z,.477,3.991,2.766+.138*cos(j*1.632))
     }
   }else if(kind===5){
     capsule(x,.043,z,3.698,4.791,.136,.364,dark,walnut);
     capsule(x,.179,z,3.473,4.529,.684,.261,wood,walnut);
     capsule(x,.86,z,3.727,4.786,.092,.281,bone,stone);
     for(let i=0;i<26;i++)B(x+1.747,.502,z+(i-12.5)*.158,.066,.552,.067,bronzed,bronze);
     for(let k of S){
       const v=z+1.077*k;
       spin(x-.815,.954,v,[[.166,0],[.256,.068],[.296,.378],[.11,.421],[.138,.593]],k>0?accent:cloth,stone,16);
       for(let i=0;i<3;i++){
         const u=x-1.076+i*.339;
         disc(u,1.053,v+.581*k,.117,.191,colours10(i),stone,11);
         disc(u,1.164,v+.581*k,.12,.036,bronzed,bronze,11)
       }
     }
     F([x,.963,z-2.113],[x,1.738,z-2.113],[x,1.738,z+2.113],[x,.963,z+2.113],bone,suiteCase10);
     for(let k of S)B(x,1.351,z+2.112*k,.042,.807,.036,brass,bronze);
     B(x,1.748,z,.038,.027,4.269,brass,bronze);
     shadeRing(x,z,2.586,1.624,2.358)
   }else{
     // Tiered terracotta planters and a suspended trellis above living foliage.
     capsule(x,.034,z,3.828,4.813,.432,.557,wood,walnut);
     capsule(x,.465,z,3.862,4.882,.108,.52,0xc6c4b4,stone);
     capsule(x,.569,z,3.583,4.645,.069,.478,0x684938,stone);
     for(let j=0;j<21;j++){
       const u=x+2.966*(hash(j,18)-.5),v=z+3.945*(hash(j,61)-.5);
       ell(u,.656,v,.084+.043*hash(j,13),.056,.088,j%3?0x9b9788:0x5d6959,stone)
     }
     // Leave the shallow central potting table clear for the florist.
     B(-5.543,.819,z,1.033,.382,1.587,wood,walnut);
     B(-5.543,1.031,z,1.128,.054,1.737,bone,stone);
     for(let k=-2;k<=2;k++){
       for(let j=-1;j<=1;j++){
          if(j===1&&abs(k)<=1)continue;
          const u=x+j*1.116+.105*sin(k+1.7*j),v=z+k*.866;
          const t=.531+.461*hash(k+27,j);
          r.seal(u,.642,v,1.45,1.373);
          if(j===1&&k%2===0||j===-1&&k%2!==0){
             r.details.fern(u,.64,v,1.483+t*.442,(k+2)*2.1+j)
          }else if(j===0&&k%2===0){
             vase(u,.645,v,.244,accent,1);foliage(u,.981,v,.627+.181*t,10,1)
          }else if((j+k)%3===0)stems(u,.641,v,t);
          else foliage(u,.626,v,t+.151,10,j+1)
       }
     }
     for(let k of S){
       P([x+1.491*k,2.721,z-2.178],[x+1.491*k,2.721,z+2.178],.034,dark,bronze,6);
       for(let j of S)P([x+1.491*k,2.721,z+2.14*j],[x+1.491*k,3.242,z+2.14*j],.016,brass,bronze,5)
     }
     for(let j=-5;j<=5;j++)B(x,2.691,z+j*.414,3.092,.057,.067,wood,walnut);
     for(let k of S)B(x+1.467*k,2.642,z,.054,.029,4.376,0xeaffe9,lamp)
   }
   function colours10(i){return [cloth,accent,wood][i]}
 }
 function tieredTea10(r,x,h,z,size){
   const {disc,ell,bone,cloth,accent}=r;
     r.seal(x,h,z,.878*size,.786*size);
   disc(x,h+.197*size,z,.019,.432*size,brass,bronze,8);
   for(let i=0;i<2;i++){
     const y=h+.049+i*.236*size,rad=.363*size-i*.08;
     disc(x,y,z,rad,.041,bone,stone,16);disc(x,y-.018,z,rad+.007,.014,brass,bronze,16);
     for(let j=0;j<5;j++){
       const a=j*TAU/5,u=x+.621*rad*cos(a),v=z+.621*rad*sin(a);
       ell(u,y+.069,v,.078,.063,.078,j%2?0xeb9e68:0xca755e,linen);
       ell(u,y+.131,v,.044,.031,.043,bone,stone)
     }
   }
 }
 // Local spill reaches the actual cushions, display cases and carpet.
 // The two pools align with the table and work area in the shared room
 // coordinate system, including the mirrored units and seafront towers.
 const loungeSurfaces=new WeakMap();
 function furnishLight(group){
    group.traverse(o=>{
       const base=o.material;
       if(!o.isMesh||o.isInstancedMesh||!base?.isMeshPhongMaterial||base.transparent||
          base.alphaTest>.01||base.map||base.name?.startsWith('窗廊 · '))return;
       let result=loungeSurfaces.get(base);
       if(!result){
          const bake=base.onBeforeCompile,program=base.customProgramCacheKey();
          result=base.clone();result.name=base.name+' · 桌面反光';result.userData.islandLight=true;
          result.customProgramCacheKey=()=>program+'/reading-room';
          result.onBeforeCompile=function(sh,...args){
             bake.call(this,sh,...args);
             sh.uniforms.tableNight10=nightMix;
             sh.vertexShader='varying vec3 lightDeskP10;\n'+sh.vertexShader.replace('#include <begin_vertex>',
               '#include <begin_vertex>\nlightDeskP10=position;');
             sh.fragmentShader='varying vec3 lightDeskP10;uniform float tableNight10;\n'+
               sh.fragmentShader.replace('#include <opaque_fragment>',`
                 vec3 pDesk=lightDeskP10;
                 vec2 tableDist=(pDesk.xz-vec2(5.73,2.816))*vec2(.532,.784);
                 vec2 exhibitDist=(pDesk.xz-vec2(-6.721,1.044))*vec2(.531,.558);
                 vec2 bookDist=(pDesk.xz-vec2(-2.56,-6.33))*vec2(.536,1.061);
                 float lampFoot=exp(-dot(tableDist,tableDist))+.783*exp(-dot(exhibitDist,exhibitDist));
                 lampFoot+=.611*exp(-dot(bookDist,bookDist));
                 float diffuser=smoothstep(.036,.32,pDesk.y)*(1.-smoothstep(2.123,3.71,pDesk.y));
                 float deskRim=.618+.382*max(0.,inverseTransformDirection(normal,viewMatrix).y);
                 float fabricEdge=.048+.29*exp(-.272*dot(tableDist,tableDist));
                 float shadeDesk=1.-.225*(1.-smoothstep(.02,.31,pDesk.y))*smoothstep(.8,.96,lampFoot);
                 float spill=(.184+.52*diffuser)*deskRim*lampFoot+fabricEdge*.395;
                 outgoingLight=outgoingLight*shadeDesk+diffuseColor.rgb*vec3(1.,.702,.423)*
                       (.086+.887*tableNight10)*spill;
                 #include <opaque_fragment>`)
          };
          loungeSurfaces.set(base,result)
       }
       o.material=result
    })
 }
 function upperRoom(base,kind,portal=false,wide=false,work=false){
    const key=work?kind+14:wide?kind+7:kind;
    let src=upstairs10.get(key);
    if(!src){
      src=new T.Group();src.name='楼上 · '+tiers[kind+1];
      const r=upperTools10(src,kind);
      r.cake=(...args)=>tieredTea10(r,...args);
      highShell10(src,r,wide);upstairsCase10(r);upstairsLounge10(r);if(!work)mainGallery10(r);
      r.m.end();r.details.finish();furnishLight(src);upstairs10.set(key,src)
    }
    if(wide){if(base)base.add(src.clone(true));return}
    if(!portals10.has(portal)){
       const frame=new T.Group();frame.name=portal?'蓝礁高廊 · 门框':'临街窗 · 三分格';
       highThreshold10(frame,portal);portals10.set(portal,frame)
    }
    if(base)base.add(src.clone(true),portals10.get(portal).clone(true))
 }
 // Prepare just the seven shared sets, never a copy for each building.
 // Keep these outside the scene graph until an occupied floor needs them.
 function prepareRooms(visit){
    for(let i=0;i<upperThemes10.length;i++)upperRoom(null,i,i===1);
    for(const rooms of [upstairs10,portals10])for(const obj of rooms.values()){
       obj.traverse(o=>{if(!o.isSkinnedMesh&&!o.userData?.keepFloats)packScene9.compact(o.geometry);visit(o)})
    }
 }

 function skyDeck(g,k,wide=false){
    const m=model(g,false);
    m.panel(0,.019,0,W*2,.035,D*2,k%2?0xa48065:0xc9c3b5,k%2?oak:stone);
    if(!wide)for(let s of [-1,1]){
       m.panel(0,.609,s*D,W*2,1.071,.078,0x69a7be,privateGlass);
       m.panel(s*W,.609,0,.077,1.071,D*2,0x70a6c1,privateGlass);
       m.panel(0,1.145,s*D,W*2,.083,.067,slate,brushed);
       m.panel(s*W,1.145,0,.087,.083,D*2,slate,brushed);
       for(let i=-4;i<=4;i++)m.panel(i*2.361,.576,s*D,.053,1.155,.064,slate,brushed);
       for(let i=-3;i<=3;i++)m.panel(s*W,.576,i*2.398,.069,1.155,.063,slate,brushed)
    }
    stairTrim(m,0,3.136);
    TownRoofs10.lounge(m,k);
    m.end()
 }

 const signMaterials=new Map();
 function signFace(p,x,y,z,title,en,w,bg,a){
   const id=title+en,short=w<3;
   if(!signMaterials.has(id)){
     const tex=R8.canvasTexture(768,150,(c,w,h)=>{
        c.fillStyle='#'+bg.toString(16).padStart(6,'0');c.fillRect(0,0,w,h);
        c.fillStyle='#ffe1a4';c.fillRect(16,69,106,2);c.fillRect(w-122,69,106,2);
        c.lineWidth=2.1;c.strokeStyle='#f4c16d';c.beginPath();
        for(let j=0;j<7;j++){c.moveTo(65+j,56);c.lineTo(56+j*4,81)}c.stroke();
        c.font='600 67px "PingFang SC",sans-serif';c.textAlign='center';
        c.fillStyle='#fff4df';c.fillText([...title].join(' '),384,79,508);
        c.font='600 25px Georgia,serif';c.fillStyle='#ffe6b4';c.fillText([...en].join(' '),384,124,594)
     },'街铺 · '+title);
     signMaterials.set(id,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}))
   }
   const face=new T.Mesh(new T.PlaneGeometry(w,w*150/768),signMaterials.get(id));
   face.name=title;face.position.set(x,y,z);face.rotation.y=a;p.add(face);return face
 }
 // At walking height, rooflines, window ledges and recessed metal jambs
 // reappear as geometry. Each style is a reusable two-storey assembly.
 function ribs(g,style,body,split=2){
    const m=model(g,false);
    const c=[0xebe8df,0xe6edec,0xc09e74,0xe6e7df,0xa47555,0x95735d][style];
    const curtain=style===1||style===2,whiteTower=style===0;
    const distance=style===5?.947:style===4?.799:style===0?.744:.42;
    for(let j=0;j<split;j++){
       let y=j*FH;
       if(whiteTower||style>2){
          m.panel(0,y-.0935,0,20.982+distance*2,.187,16.997+distance*2,c,stone);
          for(let s of [-1,1]){
             m.panel(0,y+.177,s*(D+distance),20.827,.079,.128,brass,bronze);
             if(style>2){
                m.panel(0,y+.659,s*(D+distance),20.969,1.031,.103,style===5?0xad8059:0xb3dbe8,style===5?walnut:privateGlass);
                for(let i=-5;i<=5;i++){
                   m.panel(i*2.006,y+.665,s*(D+distance),.073,1.065,.137,slate,bronze)
                }
                m.panel(0,y+1.221,s*(D+distance),21,.064,.124,c,bronze)
             }
          }
       }
       if(style===2||style===4){
          for(let k of [-1,1]){
             for(let sign of [-1,1]){
                for(let j=0;j<4;j++){
                   const u=sign*(6.671+j*.712);
                   m.panel(u,y+FH*.5,k*(D+.358),.132,FH,.95,c,style===4?walnut:bronze,0,[0,-.335*k,0])
                }
             }
          }
       }else if(curtain||style===3){
          for(let k of [-1,1]){
             for(let i=-3;i<=3;i++)m.panel(k*(W+.191),y+FH/2,2.086*i,.492,FH,.136,style===1?0xa5b7be:0xb0865b,bronze);
             for(let s of [-1,1]){
               const p=[s*8.703,y+.071,k*(D+.366)],t=[s*8.703,y+FH,k*(D+.366)];
               m.pole(p,t,.105,style===1?white:c,bronze,7)
             }
          }
       }
    }
    m.end()
 }
 function fins(q,b,skin){
    // Projecting sunshades change pitch from floor to floor. Long
    // residential wings have planter ledges facing the boulevard.
    const {F,level,n,shape}=b;
    const pt=(u,y,v)=>toWorld(b,u,y,v);
    const tone=[0xe3eced,0xdde7e8,0xc7ac82,0xa3bec8,0x95684d,0x896a50][shape];
    if(b.peak||n>13){
       const height=level[n],wave=b.variant*.671;
       const steps=ceil10(n/3);
       for(let side of [-1,1])for(let i=0;i<steps;i++){
          const e=i/steps,h=(i+1)/steps;
          const x=(u,k=0)=>side*(9.964+sin(u*PI*2.1+wave)*.922+1.259+k);
          const a=F+ST+(height-F-ST)*e,z=F+ST+(height-F-ST)*h;
          for(let offset of [-7.5,7.5]){
             const r=pt(x(e),a,offset),s=pt(x(h),z,offset);
             const t=pt(x(h,.444),z,offset),v=pt(x(e,.444),a,offset);
             const p=pt(x(h,.444),z,offset+1.032),q=pt(x(e,.444),a,offset+1.032);
             skin.face(r,v,t,s,tone);skin.face(s,t,v,r,tone);
             skin.face(v,q,p,t,tone);skin.face(t,p,q,v,tone)
          }
       }
       if(shape===0||shape===1||b.peak){
          for(let j=1;j<n;j+=2){
            if(b.bridgeLevel&&abs(j-b.bridgeLevel)<3)continue;
            let v=level[j],r=sin(j/n*PI);
            let curve=u=>pt(10.44*(u*2-1),v+.337*r*cos(u*PI*2+j/n*PI),8.553+(.439+sin(u*PI))*(.733+.35*sin(wave+v*.158)));
            for(let i=0;i<7;i++){
               const p=curve(i/7),q=curve((i+1)/7);
               skin.face(p,q,[q[0],q[1]+.294,q[2]],[p[0],p[1]+.294,p[2]],tone,-1,1,1,b.peak?.701:.402);
               skin.face([p[0],p[1]+.27,p[2]],[q[0],q[1]+.27,q[2]],pt((i*2-5)*10.44/7,v+.174,D-.12),pt((i*2-7)*10.44/7,v+.174,D-.12),tone)
            }
          }
       }
    }
 }
 function ceil10(x){return Math.ceil(x)}
 const parkColors=[0xb9c6b7,0xe6dac0,0xd2dbcd,0xd6bec4,0xc2cad2,0xc0c9b0];
 function gardenDetail(g,id){
    const m=model(g,false),hue=parkColors[id];
    m.panel(0,.055,0,6.821,.113,6.989,hue,stone);
    for(let i=0;i<3;i++){
       const k=i*TAU/3;
       const x=6.48*cos(k+.632),z=5.22*sin(k+.632),a=-k-.632+PI/2;
       m.panel(x,.492,z,2.872,.141,.807,0x967752,walnut,.045,[0,a,0]);
       for(let s of [-1,1])m.panel(x+s*cos(a)*1.054,.221,z-s*sin(a)*1.054,.061,.443,.676,ink,brushed,0,[0,a,0])
    }
    if(id===0||id===3){
       for(let s of [-1,1])for(let k of [-1,1]){
          m.panel(s*2.186,1.73,k*2.18,.196,3.46,.196,0x987c5d,oak)
       }
       for(let k=-8;k<=8;k++){
          let h=3.46+cos(k*.177)*.79;
          m.panel(k*.371,h,0,.192,.316,6.36,0xa8764a,oak);
          m.panel(k*.371,h-.191,0,.074,.052,6.254,light,lamp)
       }
       m.disc(0,.346,0,1.57,.613,pearl,stone);
       floral(m,0,.651,0,1.73,id)
    }else if(id===1||id===4){
       m.disc(0,.33,0,2.68,.54,white,stone,24);m.disc(0,.604,0,2.566,.04,teal,lowE,36);
       for(let j=0;j<14;j++){
          const s=j/14*TAU;
          m.pipe(Array.from({length:9},(_,k)=>[cos(s)*(2.-.215*k),.673+sin(k*PI/8)*(1.342+.294*(j%3)),sin(s)*(2.-.215*k)]),.022,0xb4e3ee,privateGlass,4,8)
       }
       m.hoop(0,.657,0,2.391,.033,light,lamp,'y',25)
    }else{
       m.disc(0,.361,0,1.968,.643,pearl,stone,24);
       for(let i=0;i<6;i++){
          const u=i*TAU/6;
          m.pipe(Array.from({length:16},(_,j)=>[1.441*cos(u+j*.153),.583+j*.271,1.441*sin(u+j*.153)]),.112,i%2?brass:teal,bronze,7,19)
       }
    }
    m.end()
 }
 const parkTrunks=[],streetLights=[];
 for(let q of areas){
   const trim=streetKit10(q.near,streetMat,q.name+' · 外遮阳与立面檐口',false);
   if(q.marine)for(let b of q.buildings)fins(q,b,trim);
   for(let [x,z,dir,s] of q.lights){
      const h=q.dense?6.39:5.26,y=q.streetY?.(x,z)??q.G;
      const east=dir?s:0,south=dir?0:s;
      // Seat the column below both graded paving and any verge infill.
      // Keep the registered centre and the original lamp socket.
      trim.box(x,y-.108,z,.139,h+.108,.139,slate);
      trim.box(x-east*.338,y+h-.152,z-south*.338,dir?.925:.287,.152,dir?.287:.925,slate);
      const X=x-east*.388,Z=z-south*.388,Y=y+h-.155,u=dir?.365:.109,v=dir?.109:.365;
      trim.face([X-u,Y,Z-v],[X+u,Y,Z-v],[X+u,Y,Z+v],[X-u,Y,Z+v],light,-1,1,1,1);
      block(x,z,.168,.168,0,y,y+h,'post');
      streetLights.push([x,y+h-.156,z]);
    }
    for(let p of q.parks){
       const x=p.x,z=p.z,y=p.G??q.G;
       trim.horizontal(x,y-.013,z,17.44,17.32,0xabb882,-2);
       if(!q.marine)block(x,z,17.44,17.32,0,y-.267,y-.013,'slab');
       const id=p.kind;
       if(id===0||id===3){
         block(x,z,3.07,3.07,0,y-.122,y+2.871,'grove');
         block(x,z,6.273,6.249,0,y+3.386,y+4.4,'sunshield');
         for(let i of [-1,1])for(let j of [-1,1])block(x+2.186*i,z+2.18*j,.197,.197,0,y,y+3.46,'post')
       }else block(x,z,id===1||id===4?5.22:3.886,id===1||id===4?5.249:3.818,0,y-.122,y+(id===1||id===4?.674:4.768),'sculpture');
       for(let k=0;k<3;k++){
          const t=TAU*k/3+.632;
          block(x+6.48*cos(t),z+5.22*sin(t),2.872,.814,90-t/rad,y-.122,y+.577,'bench')
       }
       for(let j=0;j<8;j++){
          const u=signed(j)*7.32,v=((j%4)-1.5)*4.4;
          const px=j<4?u:v,pz=j<4?v:u;
          parkTrunks.push([x+px,z+pz,8.5+feature((x*17)|0,j)*6.472,j%4,y])
       }
    }
    q.trim=trim.end()
 }
 function signed(i){return i%2?-1:1}
 const bulbs=new T.Points(new T.BufferGeometry().setFromPoints(streetLights.map(v=>new V(...v))),
    new T.PointsMaterial({map:R8.canvasTexture(32,32,(g,w,h)=>{
      const c=g.createRadialGradient(16,16,1,16,16,16);
      c.addColorStop(0,'#fff2ca');c.addColorStop(.2,'rgba(255,225,154,.57)');c.addColorStop(1,'rgba(255,223,145,0)');
      g.fillStyle=c;g.fillRect(0,0,32,32)
    }),size:2.62,sizeAttenuation:true,depthWrite:false,transparent:true,blending:T.AdditiveBlending}));
 bulbs.name='街灯 · 城市黄昏';root.add(bulbs);
 function closeDetail(q,x,y,z,r2,quality){
   if(q.trim)q.trim.visible=r2<446**2;
   if(r2>128**2||y>q.F+183)return;
   if(q.marine)for(let b of q.buildings){
      const d2=(b.x-x)**2+(b.z-z)**2;if(d2>(quality===0?72:98)**2)continue;
      for(let j=1;j<b.n;j+=2){
         if(abs(b.level[j]-y)>65)continue;
         const num=min(2,b.n-j);
         borrow('层间 '+b.shape+'/'+num,g=>ribs(g,b.shape,null,num),b.x,b.level[j],b.z,b.a)
      }
   }
   if(y<q.F+65)for(let p of q.parks){
     if((p.x-x)**2+(p.z-z)**2>106**2)continue;
     borrow('庭院 '+p.kind,g=>gardenDetail(g,p.kind),p.x,p.G??q.G,p.z)
   }
 }

 const layers=[
   ['坐下休息','进客厅喝一杯茶','tea'],['翻阅风景册','海风邮局与纪念印刷','books'],
   ['查看手作','岛上工艺和材料','craft'],['试用相机','拍摄城市天际线','photo'],
   ['取用设备','购买镜头和数码配件','tech'],['下午茶','饮品与烘焙','cafe'],
   ['花房选购','鲜花与盆栽','flower']
 ];
 function timeAt(b,k){
    if(!k)return b.F;
    return b.level[min(k,b.n)]
 }
 function relative(b,height){
    return clamp(height<b.F+ST*.74?0:1+Math.floor((height-b.F-ST+.621)/FH),0,b.n)
 }
 const door=(b,i)=>Lift10.ride({id:'townLift'+b.index,title:b.town.name+' · '+b.no+' 号',
   levels:b.level,to:i+1,x:b.lift.x,z:b.lift.z,yaw:PI-b.a,pitch:-.074,half:1.095,depth:1.218,clearance:6.3});
 function elevator(b,k){
    const list=b.level.map((y,j)=>[(j+1)+'F　'+label(b,j),j===k?'本层':annex104.subline(b,j)||(j===0?'大堂与商铺':j===b.n?'观景花园与休息区':'室内楼层'),()=>door(b,j),k===j]);
    if(b.n>5)list.splice(1,0,list.pop());
    Trips.pick(b.town.name+' · '+b.no+' 号 · 电梯','当前在 '+(k+1)+' 楼。',list)
 }
 // Only the counter definition is shared. The id is specific to its
 // building, physical floor and bay, including the two marine towers.
 function townStock10(x,z,a,title,keys,h,pitch,scale){
   const goods=keys.map((key,j)=>Object.freeze({key,x:(j-(keys.length-1)/2)*pitch,y:h,z:0,scale}));
   return Object.freeze({x,z,a,title,goods:Object.freeze(goods)})
 }
 const upstairsSales10=Array.from({length:7},(_,kind)=>{
   const right=kind===2||kind===5||kind===6?
     townStock10(5.73,3.082,0,'窗边茶席',['tea',kind===5?'cake':'coffee'],.6905,2.066,.936):
     townStock10(5.075,3.071,0,'窗边茶席',['tea','cake','coffee','juice'],.538,.526,.726);
   const main=[
     ()=>townStock10(-6.482,1.04,PI*.5,'会客茶桌',['tea','cake'],.5795,.634,.815),
     ()=>townStock10(-6.6,-5.396,0,'旅行读物架',['postcard','shell','jam','flowers'],1.3095,.882,.671),
     ()=>townStock10(-5.054,1.04,PI*.5,'工艺材料台',['wood','glass','salt','oil'],.79,.881,.543),
     ()=>townStock10(-6.6,-5.413,0,'影像器材柜',['lens','lamp'],1.0715,1.468,.844),
     ()=>townStock10(-5.496,1.04,PI*.5,'随行设备台',['lens','lamp'],.811,.934,.983),
     ()=>townStock10(-5.72,1.04,PI*.5,'手作茶点',['coffee','juice','meal','cake'],.952,.948,1),
     ()=>townStock10(-5.543,1.04,PI*.5,'花房陈列',['flowers','postcard'],1.058,.731,.98)
   ][kind]();
   return Object.freeze([main,right])
 });
 const knownCounters10=new Map();
 function liveCounters10(b,k){
   const sf=partial9.shopfront;
   if(!sf||!sf.register||k<0||k>=b.n)return null;
   // One map lookup per *visible* address, never a scan of the region.
   let floors=knownCounters10.get(b);
   if(!floors)knownCounters10.set(b,floors=new Map());
   if(floors.has(k))return floors.get(k);
   const plan=k===0?salons[b.kind].racks:upstairsSales10[(b.variant+k-1)%7];
   if(!plan)return null;
   const ids=plan.map((v,i)=>{
      const anchor=!k&&b.shopPose?b.shopPose(v.x,v.z):v;
      const p=b.at(anchor.x,anchor.z,b.level[k]),id='borough_'+b.index+'_'+k+'_'+i;
      return sf.register({id,name:b.town.name+' · '+(k?label(b,k):b.name)+' · '+v.title,
         x:p.x,y:p.y,z:p.z,a:b.a+(v.a+(k?0:b.shopAngle||0))*(b.hand||1),goods:b.hand<0?v.goods.map(g=>({...g,x:-g.x,turn:-(g.turn||0)})):v.goods})||id
   });
   floors.set(k,ids);return ids
 }
 function shop(b,key,k=0,bay=0){
   if(key==='photo')return showCamera();
   if(key==='post')return Life9.service('post');
   if(key==='album')return upperAlbum10(b,k,1);
   const id=liveCounters10(b,k)?.[bay];
   if(id)return partial9.shopfront?.browse(id)
 }
 function walkUp10(b){
   const p=b.seat,u=safeSite(p.x,p.z,p.y,false,1.342,state.peer);
   if(!u){toast('柜台前有人，请稍等片刻。');return}
   place(u.x,u.z,-b.a,-.133,u.y);optics.reset();shop(b,salons[b.kind].actions[0].key)
 }

 function rest(b){
   const p=b.at(-5.681,1.366,b.level[b.n]+1.312);
   Trips.begin({kind:'townSeat',title:b.town.name+' · 天空花园',buttons:[
     ['KeyC','看日落',()=>skyMenu()],['KeyF','拍照',()=>Trips.snapshot(b.town.name+' · 院景')],['KeyE','起身',()=>Trips.leave(),'main']],
     tick(){Trips.status('坐看远山和城市','拖动环顾，点按拍照保存此刻的景色。')},
     lens(){const s=Trips.active;Trips.camera(p.x,p.y,p.z,-b.a+s.pan,s.tilt-.117,65)}
   })
 }
 function go(b,quiet=false){
    const p=b.entry,previous=customSpot;
    customSpot={id:'pin',name:b.name,x:p.x,z:p.z,level:p.y,yaw:-b.a,r:2.467,desc:b.town.name+' · '+b.no+' 号'};
    if(!warpTo('pin',{silent:true})){customSpot=previous;return false}
    P.yaw=-b.a;P.pitch=-.077;
    if(!quiet)toast(customSpot.desc+'　'+b.name,2.6);
    return true
 }
 // A public address resolves to the normal street entrance. Never accept
 // world coordinates, an interior floor, a chosen seat or an account id.
 function visitNumber(town,door){
    if(!/^[1-9][0-9]{0,2}$/.test(door))return false;
    const q=areas.find(t=>t.id===town),b=q?.buildings.find(v=>v.no===Number(door));
    return b?go(b,true):false
 }
 function directory(q){
    const rows=q.buildings.slice().sort((a,b)=>a.no-b.no);
    Trips.pick(q.name+' · 沿街门牌','按门牌号排列。选好后到店门口，可步行进店或乘电梯上楼。',[
        ...rows.map(b=>[String(b.no).padStart(2,'0')+' 号　'+b.name,
          b.n+' 层　·　'+(studio104?.note(b)||('二楼 '+upperThemes10[b.variant%7][5]))+'　·　屋顶花园',()=>go(b)]),
        ['返回街区导览','街道、花园与交通',()=>guide(q)]
    ])
 }
 function guide(q){
   const b=q.hero;
   Trips.pick(q.name+' · 街区导览',q.theme+'街区　·　'+q.buildings.length+' 栋建筑。沿主街找店，进门后右后方有电梯。',[
     ...(q.mall?[[q.mall.title+' · 商场导览',q.mall.theme+'　·　'+q.mall.cells.length+' 格　·　'+q.mall.wings.length+' 馆',()=>partial9.galleria.guide(q.mall),true]]:[]),
     ...[...(q.civicSites||[]),...(q.ravine?[q.ravine]:[])].filter(p=>p.entry).map(p=>[p.title,'步行指引 · '+Math.round(hypot(P.x-p.entry.x,P.z-p.entry.z))+' m',()=>navigateTo(p.id)]),
     ...(q.marine?[['蓝礁高廊','乘观景梯到 25 楼，走过两座塔之间的空中花园。',()=>warpTo('azureBridge')],
       ['潮风航线','在海港上空试飞，穿过八道光环。',()=>warpTo('azureFlight')],
       ['海风露台','到西南角的扇形海景露台坐坐。',()=>warpTo('azureDeck')],
       ['帆船泊位','走下海边的台阶，沿栈桥登上停泊的白帆号。',()=>warpTo('azureYacht')]]:
       [['城际观光接驳','免费乘车前往相邻街区',()=>Liner100.menu(q)]]),
     ...(b?[['去'+b.name,b.no+' 号 · '+b.n+' 层，另有顶层露台',()=>go(b),!q.mall]]:[]),
     ['按门牌找店','本区 '+q.buildings.length+' 处，查看楼上空间，直接到店门口',()=>directory(q)],
     ...q.byShop.filter(rows=>rows.length).map(rows=>{
        const [a]=rows;return [storeNames[a.kind],a.no+' 号 · '+a.name,()=>go(a)]
     }),
     ...(partial9.woodlandGardens?.guide(q)||[]),
     ...(partial9.courts?.guide(q)||[]),
     ...(q.mall?.walks||[]).map(p=>[p.title,p.stores,()=>navigateTo(p.id)]),
     ...(partial9.footbridge?.guide(q)||[]),
     ['查看本区地图','道路、楼宇和附近设施',()=>showMap(q.id)]
   ])
 }
 const prompt={x:0,y:0,z:0,range:2.395,label:'街区',fn:()=>{},weight:.487};
 function forPlayer(){
   const town=districtAt(P.x,P.z);if(!town)return null;
   const hallAction=partial9.galleria?.forPlayer(town);
   if(hallAction)return hallAction;
   const b=lotAt(P.x,P.z,3.24);
   if(!b){
      const arrival=town.marine?8.1:22.4;
      if(abs(P.x-town.x-arrival)<3.74&&abs(P.z-town.z-arrival)<3.74&&abs(P.y-town.G)<1.18){
         Object.assign(prompt,{x:town.x+arrival,y:town.G,z:town.z+arrival,label:town.name+' · 街区导览',fn:()=>guide(town)});
         return prompt
      }
      return null
   }
   const k=relative(b,P.y),y=timeAt(b,k);
   if(abs(P.y-y)>1.098)return null;
   const u=((P.x-b.x)*b.c-(P.z-b.z)*b.s)*(b.hand||1),v=(P.z-b.z)*b.c+(P.x-b.x)*b.s;
   let best=2.395**2,found=false;
   const candidate=(a,h,title,op)=>{
      let r=(u-a)**2+(v-h)**2;
      if(r>best)return;
      best=r;found=true;const p=b.at(a,h);prompt.x=p.x;prompt.z=p.z;
      prompt.y=y;prompt.label=title;prompt.fn=op
   };
   candidate(5.3,-4.63,'电梯 · '+b.no+' 号　'+(k+1)+'F',()=>elevator(b,k));
   if(k===0){
     if(v>=6.63)candidate(0,(b.d||D)+.531,b.name+' · 店铺与楼层',()=>Trips.pick(b.name,'欢迎走进店内。柜台和货架旁都有互动提示。',[
       ['到柜台挑选',storeNames[b.kind]+' · 前往店内左侧收银台',()=>walkUp10(b),true],
       ['查看街区',town.name+' · 周边去处',()=>guide(town)]]));
     if(v<(b.d||D)-.33)for(let a of salons[b.kind].actions){
       const spot=b.shopPose?b.shopPose(a.x,a.z):a;
       candidate(spot.x,spot.z,a.label,()=>shop(b,a.key,0,a.bay))
     }
   }else if(k===b.n){
     candidate(-5.68,.227,'天空花园 · 坐下',()=>rest(b));
     candidate(0,7.211,'露台 · 留影',()=>showCamera())
   }else{
     const series=(b.variant+k-1)%7,[title,,key]=layers[series];
     candidate(-3.537,1.048,title+' · '+label(b,k),()=>shop(b,series===1?'album':key,k));
     candidate(3.96,.46,'窗边茶室 · 茶点',()=>shop(b,'tea',k,1));
     candidate(4.036,4.726,'茶席 · 直接选购',()=>shop(b,'tea',k,1));
     if(series===1||series===3){
       candidate(-6.6,-3.477,series===1?'挑选明信片与礼物':'挑选镜头与小夜灯',()=>shop(b,series===1?'books':'tech',k));
       if(series===1)candidate(-8.431,-3.442,'海风邮局 · 写明信片',()=>Life9.service('post'))
     }
     candidate(0,-5.948,'岛民服务 · 存取行李',()=>Life9.service('luggage'));
     candidate(-2.653,-6.284,'旅人画册 · '+upperThemes10[series][6],()=>upperAlbum10(b,k,series));
     candidate(5.736,4.773,'窗边落座 · 看景合影',()=>upperSeat10(b,k));
     SuiteLife10.prompt(b,k,u,v,candidate);
     studio104?.prompt(b,k,u,v,candidate);
   }
   if(!b.town.marine&&k<b.n&&typeof Fitout10!=='undefined'){
     const f=Frontage10.nook(b,k),ac=Fitout10.boxes(f.theme,!!k).action;
     const at=([x,h,z])=>{const p=b.at(f.x-f.side*x,f.z-f.side*z,y+h);return new V(p.x,p.y,p.z)};
     if(ac)candidate(f.x-f.side*ac.x,f.z-f.side*ac.z,ac.label,()=>{
        const eye=at(ac.eye),target=at(ac.look),aim=target.clone().sub(eye);
        const yaw=Math.atan2(aim.x,-aim.z),pitch=Math.atan2(aim.y,hypot(aim.x,aim.z));
        const s={title:ac.label,kind:'townSeat',buttons:[['KeyF','拍照',()=>Trips.snapshot(b.name+' · '+ac.label)],['KeyE','离开',()=>Trips.leave(true),'main']]};
        s.lens=()=>Trips.camera(eye.x,eye.y,eye.z,yaw+s.pan,pitch+s.tilt,60);
        Trips.begin(s)
     })
   }
   if(!b.town.marine){annex104.propose(b,k,u,v,candidate);promenade1042.offer(b,k,u,v,candidate)}
   return found?prompt:null
 }
 function location(x,y,z){
   const q=districtAt(x,z);if(!q)return '';
   const gallery=partial9.galleria?.location(q,x,y,z);
   if(gallery)return gallery;
   const b=lotAt(x,z,.1);
   if(!b||y>b.level[b.n]+3)return (q.ravine&&abs(q.ravine.x-x)<q.ravine.rx&&abs(q.ravine.z-z)<q.ravine.rz?q.ravine.name:q.eastCourt&&abs(q.eastCourt.x-x)<29&&abs(q.eastCourt.z-z)<24?q.centres.find(p=>p.type==='twin')?.name:q.civicSites?.find(p=>abs(p.x-x)<29&&abs(p.z-z)<24)?.name)||q.name;
   const k=relative(b,y);
   if(k&&b.bridgeLevel)return (b.x<q.x?'西帆塔':'东帆塔')+' '+(k+1)+'F · '+label(b,k);
   return q.name+' · '+label(b,k)
 }
 const styles=[0x497d9b,0x216768,0xa46a42,0x274d67,0x464f5e,0x315471,0x587355,0x8a5442];
 // A coloured light well and a true curved perimeter with open interiors.
 // No stretching of the furniture, people, fixtures, menus or handrails.
 function fitShell(g,b,up){
    const {ring}=Frontage10.shape(b),[bone,blue,slate,timber]=Frontage10.colours(b);
    const m=model(g,false),a=up?3.41:4.302;
    const glass=streetWindows.clear;
    const tone=up?0xe9dfd1:[0x9b6b4e,0xc5ceaf,0xa47c57,0xc9c2ac,0xb6c2ca,0x92a3ad,0xabccb9,0x89654a][b.kind];
    const cap=up?0xebdfce:bone;
    const floor=(v,h)=>[v[0],h,v[1]];
    const edge=(p,t,lo,hi,c,mat)=>m.face(floor(p,lo),floor(t,lo),floor(t,hi),floor(p,hi),c,mat);
    function clear(p,t,door=false){
       const len=hypot(p[0]-t[0],p[1]-t[1]),steps=Math.ceil(len/(1.923+(b.form%3)*.392));
       const stub=door?.015:.188;
       edge(p,t,stub,a,0x9ec8c8,glass);
       edge(p,t,0,stub,0xcaba9d,stone);
       edge(p,t,a-.139,a,slate,brushed);
       // The equipment beam keeps the visible clear height below the
      // service void. A recessed interior light sits below its lip.
      if(up){
         edge(p,t,3.195,a-.125,cap,stone);
         m.pole(floor(p,3.212),floor(t,3.212),.031,timber,brushed,6);
         const q=v=>[v[0]*.987,3.231,v[1]*.987];
         m.pole(q(p),q(t),.017,0xffe6bf,lamp,5)
      }else m.pole(floor(p,a-.181),floor(t,a-.181),.027,0xffedbf,lamp,6);
       m.pole(floor(p,stub+.021),floor(t,stub+.021),.038,timber,brushed,7);
       if(!up)for(let i=0;i<steps;i++){
          let u=i/steps,x=p[0]*(1-u)+u*t[0],z=p[1]*(1-u)+u*t[1];
          m.panel(x,a*.5,z,.114,a,.127,slate,brushed);
          m.panel(.996*x,a*.5,.994*z,.05,a,.061,timber,brushed)
       }
    }
    ring.forEach((p,j)=>{
       let t=ring[(j+1)%ring.length];
       m.face([0,.001,0],floor(p,.001),floor(t,.001),[0,.001,0],tone,up?stone:HallDetails10.floorMat(b.kind));
       m.face([0,a,0],floor(t,a),floor(p,a),[0,a,0],cap,plain);
       if(j||up)clear(p,t);
       else{
          clear(p,[-2.21,b.d],true);clear([2.21,b.d],t,true);
          edge([-2.21,b.d],[2.21,b.d],3.503,a,slate,bronze)
       }
    });
    // Keep columns in exactly the same positions as their collision posts.
    Frontage10.columns(b,(x,z,r,side)=>{
       const style=b.style%4;
       const shaft=(t,h,w,c,mat)=>style===0?m.panel(x,t,z,w*1.72,h,w*1.72,c,mat):
         m.disc(x,t,z,w,h,c,mat,style===1?8:16);
       shaft(a*.5,a,r*.94,style===3?timber:bone,style===3?oak:stone);
       for(let [y,w] of [[.176,.996],[a-.177,1.26]]){
          shaft(y,.332,r*w,blue,brushed);
          shaft(y+.089,.036,r*(w+.08),0xffdd9d,lamp)
       }
       if(style>0){
         for(let j=0;j<8;j++)m.pole([x+.97*r*cos(j*PI/4),.288,z+.97*r*sin(j*PI/4)],
           [x+r*cos(j*PI/4),a-.19,z+r*sin(j*PI/4)],.015,style===2?slate:timber,brushed,5);
         if(style===3)for(let d of [-1,1])
           m.pole([x,a-1.079,z],[x-.85*side,a-.03,z+d*.94],.106,timber,oak,7)
       }
    });
    // A slim luminous strip in the return corridor, rather than a false
    // view into the lift core. The lift remains visible on approach.
    m.panel(0,a*.5,-8.114,19.99,a,.188,slate,oak);
    m.panel(0,1.08,-8.221,19.89,.055,.035,0xffd69f,lamp);
    m.panel(0,a-.062,-(b.d+8.23)*.5,20,.053,.176,light,lamp);
    for(let t of [-1,1]){
       const u=t*(b.w-2.26);
       const n=up?5:9;
       for(let j=0;j<n;j++){
         const w=(j-(n-1)*.5)*.337;
         m.panel(u+w,a-.075,0,.158,.147,13.114,j%4===2?light:timber,j%4===2?lamp:oak)
       }
       for(let j=-3;j<=3;j++){
         m.disc(u,a-.188,1.724*j,.107,.071,slate,brushed,12);
         m.disc(u,a-.229,1.724*j,.078,.022,light,lamp,12)
       }
    }
    if(!up){
       for(let k of [-1,1]){
         m.panel(k*2.278,1.757,b.d,.161,3.514,.383,brass,bronze);
         m.panel(k*2.379,1.151,b.d+.178,.064,.791,.133,timber,brushed);
       }
       m.panel(0,.019,b.d-.888,3.94,.032,1.624,slate,wool);
       m.panel(0,.037,b.d-1.522,3.702,.006,.034,brass,bronze);
       m.panel(0,4.061,b.d+.284,10.968,.821,.516,slate,brushed);
       stairTrim(m,0,a);
    }
    m.end()
 }
 function address(g,b){
   const bands=['SLOW  BREAD','THE  FLORIST','PAPER  PRESS','ISLAND  MART','OUTDOOR  SUPPLY','CAMERA  LAB','SEA  TABLE','TEA  ROOM'];
   const [bone,blue,slate]=Frontage10.colours(b);
   const m=model(g,false),z=b.d;
   // A closed lightbox sits on the leading edge of the actual canopy.
   // Its side blades have caps and suspension rods, above head height.
   m.panel(0,4.126,z+1.891,4.998,.731,.224,slate,brushed);
   for(let s of [-1,1]){
      m.panel(0,4.126+s*.339,z+2.004,4.965,.028,.019,bone,brushed);
      const x=s*4.733;
      m.panel(x,3.093,z+.931,.148,.464,1.734,palette[b.kind],brushed);
      for(let k of [-1,1]){
         m.panel(x,3.409,z+.931+k*.568,.066,.194,.074,ink,brushed);
         m.panel(x,3.093+k*.205,z+.931,.161,.023,1.739,bone,brushed)
      }
      const a=signFace(g,x+s*.082,3.094,z+.931,storeNames[b.kind],bands[b.kind],1.671,palette[b.kind],s*PI*.5);
      const back=a.clone();
      back.position.x=x-s*.082;back.rotation.y=-s*PI*.5;g.add(back)
   }
   m.end();
   const sign=signFace(g,0,4.126,z+2.011,b.name,bands[b.kind],4.852,slate,0);
   sign.scale.y=.678
 }
 function showRoom(b,k,near){
    const {a,x,z,form,style,hand}=b,y=b.level[k],upper=k>0;
    if(upper)streetWindows.enter(b,k);
    const display=(id,build)=>{const p=borrow(id,build,x,y,z,a);p.scale.x=hand;return p};
    // Pool by the geometry that is actually shared. Colour, orientation,
    // activity, room arrangement, facade and identity vary independently.
    const key=[form,style,b.town.style,upper?'up':b.kind].join('-');
    display('弧窗厅 '+key,g=>fitShell(g,b,upper));
    if(!upper){
       const pos=b.shopPose(0,0),p=b.at(pos.x,pos.z);
       const shop=borrow('开间 '+b.kind,g=>g.add(salons[b.kind].root.clone(true)),p.x,y,p.z,a+b.shopAngle*hand);
       shop.scale.x=hand;
       display('檐厅 '+b.kind+' '+style+' '+form,g=>HallDetails10.build(g,b));
       for(const [u,v] of b.piers){
          const pt=b.at(u,v);
          borrow('结构柱 '+(form%4)+' '+b.kind,g=>HallDetails10.pillar(g,form%4,b.kind,4.288),pt.x,y,pt.z,a)
       }
       borrow('门头 '+b.index,g=>address(g,b),x,y,z,a)
    }else{
       const kind=(b.variant+k-1)%7;
       const workspace=studio104?.active(b,k);
       const shell=display((workspace?'工作层 ':'独立层 ')+kind,g=>upperRoom(g,kind,false,true,!!workspace));
       if(workspace)studio104.show(workspace,root);
       SuiteLife10.show(b,k,borrow);
       if(shell.userData.lettering!==hand){
          shell.userData.lettering=hand;
          shell.traverse(o=>{
            if(!o.name.startsWith('旅人画册 · ')||!o.geometry)return;
            if(!o.userData.baseMap)o.userData.baseMap=o.geometry;
            if(hand>0){o.geometry=o.userData.baseMap;return}
            if(!o.userData.readBack){
              const g=o.userData.baseMap.clone(),uv=g.attributes.uv;
              for(let j=0;j<4;j++)uv.setX(j,704/832-.00061-uv.getX(j));
              o.userData.readBack=g
            }
            o.geometry=o.userData.readBack
          })
       }
    }
    if(!near)return;
    annex104.show(b,k);
    promenade1042.show(b,k);
    liveCounters10(b,k);
    if(typeof Fitout10!=='undefined'){
       const p=Frontage10.nook(b,k),pt=b.at(p.x,p.z,y);
       const obj=borrow('侧厅 '+p.theme+' '+(+upper),g=>Fitout10.make(g,p.theme,upper),pt.x,pt.y,pt.z,a+(p.side>0?PI:0));
       obj.scale.x=hand
    }
 }

 // Each street directory and the island map share the same street paths.
 // Make the north-up plate only when rendered. Both sides use one texture.
 function guideArt(q,p,W,H){
    const navy='#123749',ink='#183f49',gold='#f4ce8e',paper='#fff3d9';
    const fill=(x,y,w,d,c)=>{p.fillStyle=c;p.fillRect(x,y,w,d)};
    const dot=(x,y,r,c)=>{p.fillStyle=c;p.beginPath();p.arc(x,y,r,0,2*PI);p.fill()};
    const type=(s,x,y,px,w,c=paper,align='left',weight=600)=>{
       p.fillStyle=c;p.textAlign=align;p.textBaseline='middle';
       p.font=weight+' '+px+'px "PingFang SC","Microsoft YaHei",sans-serif';
       p.fillText(s,x,y,w)
    };
    const mapX=225,mapZ=293,k=172/max(q.w*.82,q.d*.82);
    const ex=x=>mapX+(x-q.x)*k,ez=z=>mapZ+(z-q.z)*k;
    fill(0,0,W,H,navy);fill(26,99,716,3,gold);
    type(q.name,29,56,52,437);
    type('街 区 导 览',606,42,20,143,gold,'right');
    type('ISLAND   GUIDE',606,72,15,156,'#abced3','right');
    fill(631,24,106,56,gold);
    type(String(q.index+1).padStart(2,'0'),684,55,38,94,navy,'center');
    // A numbered index is readable from the same four-metre E zone.
    const keys=q.marine?[{x:q.buildings[12].x,z:q.buildings[12].z,title:'西帆塔'},
       {x:q.buildings[13].x,z:q.buildings[13].z,title:'东帆塔'},
       {x:q.buildings[11].x,z:q.buildings[11].z,title:'海钓码头'}]:
       [...(q.civicSites||[]),q.ravine].filter(a=>a?.entry);
    const spot=i=>keys[i].type==='oasis'||keys[i].type==='ravine'?'#337558':'#205272';
    const symbol=(i,x,y,r)=>{
        dot(x,y,r+2,paper);dot(x,y,r,spot(i));
        type(String(i+1),x,y+1,r*1.32,2*r,paper,'center',750)
    };
    p.save();p.beginPath();p.rect(29,123,390,338);p.clip();
    fill(29,123,390,338,q.marine?'#94cdcd':'#bbd1aa');
    const rect=(x,z,w,d,c)=>fill(ex(x)-k*w/2,ez(z)-k*d/2,k*w,k*d,c);
    const road=(pts,w,c='#f6ecce')=>{
        if(!pts?.length)return;
        p.beginPath();p.lineJoin='round';p.lineCap='round';
        for(let [x,z] of pts)p.lineTo(ex(x),ez(z));
        p.strokeStyle=c;p.lineWidth=max(1.14,w*k);p.stroke()
    };
    if(q.marine)rect(q.x,q.z-9,388,61,'#d5c398');
    for(const b of q.buildings)rect(b.x,b.z,b.rx*2||(b.c?21:17),b.rz*2||(b.c?17:21),b.n>12?'#506f7b':'#78897f');
    SlowStreets10.map(q,road);
    if(q.circles10)Circles10.map(q,road);
    for(const a of q.ways10?.links||[])road(a.points,a.width);
    for(const a of q.express10?.links||[])road(a.points,a.width,'#597780');
    for(let i=0;i<keys.length;i++){
       const a=keys[i];
       if(!q.marine)rect(a.x,a.z,a.rx*2||41,a.rz*2||40,spot(i)==='#337558'?'#79aba0':'#9aaaa0');
       symbol(i,ex(a.x),ez(a.z),11)
    }
    if(q.mall)partial9.galleria?.map(q,rect,road);
    dot(ex(q.board.x),ez(q.board.z),9,paper);dot(ex(q.board.x),ez(q.board.z),6,'#ba4434');
    dot(56,151,21,navy);type('北',56,151,19,28,paper,'center');p.restore();
    dot(464,150,9,'#f6916c');type('你在这里',489,151,23,196,gold);
    for(let i=0;i<keys.length;i++){
       const head=keys[i].title||keys[i].name||q.name,y=207+i*56;
       symbol(i,464,y,16);type(head.split(' · ').at(-1),496,y+2,25,242)
    }
    fill(28,485,712,45,'#234c59');
    type(q.marine?'帆塔连廊    ·    海风号巴士':q.mall.title+'  ·  '+q.mall.cells.length+' 格商业区   /   三层连桥',384,508,22,669,paper,'center',500)
 }
 function marker(q){
    const g=new T.Group(),m=model(g,false);
    m.panel(0,1.343,0,2.493,1.891,.184,styles[q.style-1],stone,.036);
    for(let sign of [-1,1]){
       m.panel(sign*1.214,1.21,0,.042,2.166,.215,brass,bronze);
       m.panel(sign*.941,.257,0,.172,.514,.188,slate,bronze);
       m.panel(sign*.941,.143,0,.245,.286,.211,sand,stone);
       m.panel(0,2.249,sign*.112,2.365,.021,.028,light,lamp)
    }
    m.panel(0,.419,0,2.491,.068,.201,brass,bronze);
    m.panel(0,2.296,0,2.578,.094,.258,brass,bronze);
    m.end();
    const artwork={drawing:'directory/'+q.key,pixels:552,paint:(p,w,h)=>guideArt(q,p,w,h)};
    for(let sign of [-1,1])R8.plaque(g,0,1.363,.103*sign,q.name,'',2.346,sign<0?PI:0,artwork);
    g.position.set(q.x+(q.marine?8.236:24.926),q.G,q.z+(q.marine?10.017:24.386));
    q.board=g.position;
    // The vertical panel stands outside both 22.15 m walk axes. The
    // Marine promenade retains the horizontal pier directory.
    g.rotation.y=q.marine?0:PI*.5;
    block(g.position.x,g.position.z,2.493,.211,g.rotation.y/rad,q.G,q.G+2.331,'sign');
    q.near.add(g)
 }
 for(let q of areas){
   q.id=q.marine?'azurePier':'ward'+q.key;
   // Give arrivals a sightline to the theatre, arcade or paired towers.
   // Keep the guide two metres behind or to one side for both players.
   const x=q.x+(q.marine?8.11:22.4),z=q.z+(q.marine?7.911:22.4);
   const arriveAt={bay:'west',aero:'hall',falls:'hall',sail:'walk',south:'west',
       quiet:'west',hearth:'west',seaside:'west',forest:'walk',garden:'podium',
       fruit:'west',lake:'west',head:'podium',red:'west',north:'walk'};
   const focus=arriveAt[q.key];
   const aim=q.marine?q.hero:focus==='west'?(q.centres.find(p=>p.x<q.x&&p.z>q.z)||q.mall.gate):
      focus==='hall'?q.centres[0]:q.sideSquare||q.centres.find(p=>p.type==='twin')||q.centres[0];
   let yaw=q.marine?-1.943:Math.atan2(aim.x-x,z-aim.z);
   let tilt=q.marine?.185:aim.type==='twin'||aim.type==='podium'?.218:aim.type==='oasis'?.012:.069;
   if(focus==='walk'){
      yaw=q.key==='sail'?-.138:q.key==='north'?-1.507:-.318;tilt=.017
   }
   Trips.point(q.id,q.name,x,q.G,z,yaw,tilt,q.theme+'街区。街口有楼层和店铺导览，附近有 '+q.buildings.length+' 栋建筑。',3.879);
   Trips.shortcuts[q.id]=()=>guide(q);marker(q)
 }
 function show(q,x,y,z,quality){
    const dx=max(0,abs(x-q.x)-q.w*.821),dz=max(0,abs(z-q.z)-q.d*.821);
    const r2=dx*dx+dz*dz;
    const high=y>1011;
    const far=high||r2>959**2||y-q.G>495;
    q.root.visible=high||r2<(y>460?5496:y>219?3845:2533)**2;
    if(!q.root.visible)return;
    q.far.visible=far;q.near.visible=!far;
    if(far)return;
    closeDetail(q,x,y,z,r2,quality);
    if(r2>156**2)return;
    for(let b of q.buildings){
       const r2=(x-b.x)**2+(z-b.z)**2;
       const openDeck=b.bridgeLevel&&r2<191**2&&abs(y-b.level[b.bridgeLevel])<27;
       if(!openDeck&&r2>113**2)continue;
       const {F,n,a}=b;
       if(r2<109**2&&abs(y-b.level[n])<85)TownRoofs10.close(b,borrow);
       if(!q.marine){
          if(r2<66**2&&y>F-5&&y<F+28)showRoom(b,0,r2<26**2&&y<F+ST+1);
          if(abs(y-b.level[n])<62&&r2<91**2){
             const roof=borrow('露台 '+b.style%4,g=>skyDeck(g,b.style%4,true),b.x,b.level[n],b.z,b.a);
             roof.scale.x=b.hand;
             if(r2<27**2&&abs(y-b.level[n])<8)promenade1042.show(b,n)
          }
          if(r2<23**2&&y>F+3.79&&y<b.level[n]+.31){
             const k=relative(b,y-.51);
             if(k>0&&k<n)showRoom(b,k,true)
          }
          continue
       }
       if(r2<19.6**2&&y>=F-1.1&&y<F+ST-.37)liveCounters10(b,0);
       if(r2<(quality===0?59:69)**2&&y-F<33&&y-F>-5)
          borrow('店面 '+b.kind,g=>streetDoor(g,b.kind),b.x,F,b.z,a);
       const up=b.level[n];
       if(abs(up-y)<69&&r2<102**2)
          borrow('屋顶 '+(b.variant%4),g=>skyDeck(g,b.variant%4),b.x,up,b.z,a);
       const interior=r2<16.7**2&&y>F+3.812&&y<up+1.385;
       if(openDeck&&(!interior||relative(b,y-.553)!==b.bridgeLevel)){
          const h=b.bridgeLevel,kind=(b.variant+h-1)%7;
          borrow('内厅 '+kind+' · 高廊',g=>upperRoom(g,kind,true),b.x,b.level[h],b.z,a)
       }
       if(interior){
          const k=relative(b,y-.553);
          if(k>=1&&k<n){
             const kind=(b.variant+k-1)%7;
             liveCounters10(b,k);
             borrow('内厅 '+kind+(b.bridgeLevel===k?' · 高廊':''),g=>upperRoom(g,kind,b.bridgeLevel===k),b.x,b.level[k],b.z,a)
          }
       }
    }
 }
 function refresh(cam,q,always){
   draws=0;used.clear();streetWindows.resetRooms();studio104?.begin(cam,q);annex104.begin(cam,q);
   bulbs.visible=nightMix.value>.071;
   bulbs.material.opacity=.887*nightMix.value;
   const {x,y,z}=cam.position;
   for(let v of areas)show(v,x,y,z,q);
   streetWindows.update(cam,q);studio104?.end();annex104.end();
   for(let [name,pool] of pools)for(let i=used.get(name)||0;i<pool.length;i++)pool[i].visible=false
 }
 detailCallbacks.push(refresh);
 return {walkups1042:promenade1042.describe,directory104:annex104.directory,publicRooms104:annex104.describe,towns,areas,reef,lots,root,counts,terrain,streetWindows,prepareRooms,salons,parkTrunks,streetLights,lightMaterial:bulbs.material,forPlayer,districtAt,lotAt,location,relative,guide,directory,visitNumber,refresh,door,go,label,
    get inView(){return draws}}
})();
partial9.boroughs=Boroughs10;
