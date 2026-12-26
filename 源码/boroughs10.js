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
function streetFace10(){
 const m=new T.MeshPhongMaterial({vertexColors:true,shininess:28,specular:0x313342,side:T.FrontSide});
 m.customProgramCacheKey=()=> 'streetwall-08';
 m.name='城区 · 石材、遮阳肋与中空玻璃';
 m.userData.islandLight=true;
 m.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,{sun100:solar9,dusk100:nightMix,mid100:midnight9,grain100:{value:lut}});
   const io='varying vec2 window100;\nvarying vec3 tint100;\nvarying vec3 outside100;\n';
   sh.vertexShader='attribute vec3 zone100;\n'+io+sh.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     window100=uv;tint100=zone100;outside100=(modelMatrix*vec4(position,1.)).xyz;
   `);
   sh.fragmentShader=io+`
     uniform vec3 sun100;uniform float dusk100,mid100;uniform sampler2D grain100;
     float streetNoise(vec2 pos){
        vec3 f=fract(pos.xyx*vec3(.1031,.1103,.0973));
        f+=dot(f,f.yzx+33.33);return fract((f.x+f.y)*f.z);
     }
     float streetIn(float p,float lo,float hi,float a){
        return smoothstep(lo-a,lo+a,p)*(1.-smoothstep(hi-a,hi+a,p));
     }
   `+sh.fragmentShader.replace('#include <opaque_fragment>',`
     float kind100=tint100.x;
     vec2 fw100=clamp(.58*fwidth(window100),vec2(.0015),vec2(.228));
     vec2 cell100=floor(window100);
     vec2 local100=fract(window100);
     if(kind100>=0.){
       float distance100=length(vViewPosition);
       if(kind100>8.5&&distance100<43.)discard;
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
       float sz100=1.-smoothstep(.21,.58,max(fw100.x,fw100.y));
       float mull100=streetIn(across100,.481,.513,fw100.x)*detail100;
       float shadow100=.248*streetIn(floor100,.816,.937,fw100.y);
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
       paneColour100*=1.-shadow100-.27*mull100-.121*streetIn(floor100,.304,.327,fw100.y);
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
     }else if(tint100.y>.5){
       outgoingLight+=diffuseColor.rgb*dusk100*.513;
     }
     #include <opaque_fragment>`)
 };
 return m
}
function streetKit10(parent,mat,name,shadow=false){
 // One compact vertex stream per area. Each quad is flat-shaded, so
 // details such as recessed windows never smooth across building corners.
 const p=[],rgb=[],axes=[],uv=[],type=[],ints=[],a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),ink=new T.Color();
 function face(A,B,C,D,colour,style=-1,across=1,up=1,phase=0,shade=0,start=0){
   const k=p.length/3;
   b.fromArray(B).sub(a.fromArray(A)).cross(c.fromArray(C).sub(a)).normalize();
   if(!b.lengthSq())return;
   ink.set(colour);
   const r=Math.round(ink.r*255),g=Math.round(ink.g*255),l=Math.round(ink.b*255);
   const x=Math.round(b.x*127),y=Math.round(b.y*127),z=Math.round(b.z*127);
   for(let point of [A,B,C,D]){
      p.push(...point);axes.push(x,y,z);rgb.push(r,g,l);type.push(style,phase,shade)
   }
   uv.push(0,start,across,start,across,start+up,0,start+up);
   ints.push(k,k+1,k+2,k,k+2,k+3)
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
    if(!p.length)return null;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('normal',new T.Int8BufferAttribute(axes,3,true));
    g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setAttribute('zone100',new T.Float32BufferAttribute(type,3));
    g.setIndex(ints);g.computeBoundingSphere();
    const mesh=new T.Mesh(g,mat);mesh.name=name;
    mesh.receiveShadow=true;mesh.castShadow=shadow;
    parent.add(mesh);return mesh
 }
 return {face,horizontal,box,end}
}

const Boroughs10=(()=>{
 'use strict';
 const plan=neighbourhoodPlan10(groundY,coast,Province.towns);
 const {towns,lots,ST,FH,storeNames}=plan;
 const reef=blueReefPlan10(plan),areas=[...towns,reef];
 const {group,model,hash,plain,oak,brushed,wool,shadedGlass}=R8;
 const {walnut,teal,brass,bronze,stone,pearl,sand,lamp,linen,lowE,ink}=Finish10;
 const root=group('双莓岛 · 城镇与海岸生活圈',scene);
 const streetMat=streetFace10();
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
    portrait(b,5.3,-7.074,3.221,2.27,F,roof+3.09,'shaft');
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
    for(let b of a)if(abs(x-b.x)<(b.c?W:D)+gap&&abs(z-b.z)<(b.s?W:D)+gap)return b;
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
    ring(core-.201,.219,21.24,16.963,cap);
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
    part(5.3,-7.074,3.221,2.27,H,3.09,tone);
    part(5.3,-7.074,3.482,2.475,H+3.086,.171,cap);
    if(n>10){
       part(0,-7.829,6.524,.731,H,2.721,slate);
       part(0,-7.829,6.53,.732,H+2.67,.114,0xdfccb5,-1,1)
    }
    // Rooftop pergolas, planted terraces or a folded canopy. The actual
    // roof surface above the seating area is tested in narrow strips.
    const roofColor=shape===4?0x9c5d49:shape===5?0x536e66:variant%2===0?slate:tone;
    const sailHeight=(x,z)=>{
       if(shape===4)return H+3.18+2.06*(1-abs(x+5.84)/3.899);
       if(shape===5)return H+3.35+(z-1.62)*.28;
       if(shape===0)return H+3.27+.52*cos((x+5.84)*.815);
       return H+3.283
    };
    const X=-5.84,Z=1.62;
    for(let i=0;i<8;i++){
        let a=X-3.9+i*.975,t=a+.975;
        let h=Z-2.758,v=Z+2.758;
        const q0=pt(a,sailHeight(a,v),v),q1=pt(t,sailHeight(t,v),v),q2=pt(t,sailHeight(t,h),h),q3=pt(a,sailHeight(a,h),h);
        mesh.face(q0,q1,q2,q3,roofColor);
        mesh.face(q3,q2,q1,q0,cap);
        const low=min(q0[1],q1[1],q2[1],q3[1])-.128,high=max(q0[1],q1[1],q2[1],q3[1])+.038;
        portrait(b,(a+t)*.5,Z,.976,5.516,low,high,'sunshield')
    }
    for(let k of [-1,1])for(let i of [-1,1]){
       let u=X+i*3.568,v=Z+k*2.5,h=sailHeight(u,v)-H;
       part(u,v,.144,.144,H,h,slate);
       portrait(b,u,v,.164,.164,H,H+h,'post')
    }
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
      const run=(offset,wide,high,tone,A=a,B=b)=>{
        const x=h?(A+B)/2:cross+offset,z=h?cross+offset:(A+B)/2;
        kit.horizontal(x,top+high,z,h?B-A:wide,h?wide:B-A,tone,-2)
      };
      block(dx,dz,width,depth,0,q.y-.168,q.G,'slab');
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
      past.horizontal(dx,top+.014,dz,width,depth,0x8f9796);
      run(0,w,0,avenueGrey);
      const walk=r.j?2.9:4,lane=w/2-walk;
      const crossings=q.streets.filter(e=>e.orientation!==h&&e.cross>a&&e.cross<b&&cross>e.a&&cross<e.b);
      let last=a;
      const segment=(u,v)=>{
        if(u>=v-.12)return;
        for(let dir of [-1,1]){
           run((w/2-walk*.5)*dir,walk,.046,streetPaving,u,v);
           run((lane+.055)*dir,.184,.052,0xecdfce,u,v);
           run((lane-.363)*dir,.096,.012,0xe6e8df,u,v);
           if(!r.j)run(.089*dir,.074,.014,0xe1be6c,u,v)
        }
        if(r.j)run(0,.074,.014,0xdcc88c,u,v);
        else for(let x=u+.92;x<v-2.5;x+=5.84)for(let s of [-1,1])run(s*lane*.49,.116,.018,0xe1e8df,x,x+2.37);
        for(let side of [-1,1]){
           const m=side<0?u+1.91:v-1.91;
           if((side<0?u===a:v===b)||v-u<7.83)continue;
           for(let i=1-Math.floor(lane/.837);i<Math.floor(lane/.837);i++)run(i*.831,.438,.021,white,m-1.386,m+1.386)
        }
      };
      for(let e of crossings){segment(last,e.cross-e.width*.5);last=e.cross+e.width*.5}
      segment(last,b)
   }
 }
 const tiers=['接待','会客室','旅行阅读室','海岛工艺展','摄影工作室','共享办公','茶点层','植物馆','塔顶花园'];
 function label(b,k){
    if(k===b.bridgeLevel)return '蓝礁高廊 · 穿行两塔';
    if(k===0)return b.name;
    if(k===b.n)return '天空花园';
    return tiers[1+(b.variant+k-1)%7]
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
    for(let b of q.buildings){
       const ix=Math.floor(b.x/32),iz=Math.floor(b.z/32);
       for(let i=ix-1;i<=ix+1;i++)for(let j=iz-1;j<=iz+1;j++){
          const id=i*1024+j;if(!q.cells.has(id))q.cells.set(id,[]);
          q.cells.get(id).push(b)
       }
       armature(b);skyline(q,b,kit,past);
       if(!q.marine)counts.floors+=b.level.length
    }
    counts.parks+=q.parks.length;
    counts.roads+=q.streets.length;
    counts.trees+=q.trees.length;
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
       // Setback leaves are open, with the handles clear of the aisle.
       panel(k*2.911,1.657,8.068,1.591,3.251,.039,0xc8d9ce,privateGlass);
       panel(k*2.242,1.116,8.421,.046,.726,.093,brass,bronze);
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
 function upperRoom(base,kind,portal=false){
    const m=model(base,false),b=kind%2?0x315561:0x956754;
    m.panel(0,.006,0,20.42,.012,16.57,kind%3?0xc7af95:0xd9dfda,kind%3?walnut:stone);
    m.panel(0,3.488,0,20.402,.175,16.574,0xe8e2d6,stone);
    // Rear risers, service wall and a view towards the main avenue.
    m.panel(0,1.768,-8.08,20.351,3.536,.224,b,walnut);
    for(let sign of [-1,1]){
       m.panel(sign*10.083,1.849,0,.04,3.698,16.343,0x8ec4d7,privateGlass);
       for(let k=-4;k<=4;k++)m.panel(sign*10.021,1.772,k*2.018,.116,3.544,.149,slate,brushed);
       m.panel(sign*9.907,.321,0,.223,.642,16.37,0xc6baa7,stone);
       m.panel(sign*9.728,.674,0,.511,.057,16.31,brass,bronze);
       for(let k=0;k<4;k++)m.panel(sign*4.918,3.358,k*3.92-5.224,8.43,.048,.068,0xffe3ad,lamp);
       m.panel(sign*6.078,.34,8.07,8.114,.68,.212,pearl,stone)
    }
    if(!portal)m.panel(0,1.779,8.118,20.311,3.559,.049,0x94cadc,privateGlass);
    else{
       for(let s of [-1,1])m.panel(s*6.145,1.779,8.118,7.89,3.559,.049,0x94cadc,privateGlass);
       signFace(base,0,3.13,7.864,'蓝礁高廊','SKY BRIDGE',3.514,0x304969,PI)
    }
    for(let k=-4;k<=4;k++)if(!portal||abs(k)>1)m.panel(k*2.09,1.779,8.068,.124,3.558,.098,slate,bronze);
    stairTrim(m,0,3.443);
    m.panel(1.126,.54,-7.449,4.138,1.08,.729,0x9d7555,walnut);
    m.panel(1.126,1.102,-7.449,4.2,.065,.766,0xdfd2b7,stone);
    for(let i=0;i<3;i++){
      let x=-.392+i*1.204;
      m.disc(x,1.242,-7.414,.143,.261,i===2?brass:pearl,stone,14);
      m.disc(x,1.427,-7.405,.085,.19,slate,bronze,14)
    }
    m.panel(-6.66,1.214,-5.443,4.181,2.427,.768,b,walnut);
    for(let y of [.338,.915,1.526,2.089]){
      m.panel(-6.6,y,-5.184,4.21,.083,.852,0xbc946e,walnut);
      if(y>1.99)continue;
      for(let j=0;j<23;j++){
         const x=-8.495+j*.171,h=.166+.236*hash(j,321+y*100|0);
         m.panel(x,y+.05+h*.5,-4.929,.149,h,.224,[brass,0xb0735a,teal,slate,pearl][(j+kind)%5],plain);
         m.panel(x,y+.115,-4.806,.109,.024,.021,pearl,plain)
      }
    }
    const lounge=(x,z,angle,sofa)=>{
       m.panel(x,.289,z,sofa?3.76:1.722,.488,sofa?1.142:.781,b,linen,.087,[0,angle,0]);
       const a=sofa?1.622:.793;
       m.panel(x+.44*sin(angle),.68,z+.44*cos(angle),2*a,.788,.166,0xe4d8c9,linen,.089,[0,angle,0]);
       for(let side of [-1,1]){
         const u=x+side*a*.613*cos(angle),v=z-side*a*.613*sin(angle);
         m.panel(u,.576,v,a*.993,.187,.716,0xecdcc7,linen,.078,[0,angle,0]);
         m.panel(u+.272*sin(angle),.908,v+.272*cos(angle),.664,.589,.207,side>0?teal:0xb46552,linen,.078,[-.083,angle,0])
       }
    };
    m.panel(5.73,.017,2.43,5.16,.026,3.561,kind%2?0x81978b:0xb88d7b,linen);
    lounge(5.72,2.782,0,true);
    m.panel(5.705,.371,1.61,2.757,.071,.655,0xb99475,stone);
    for(let x of [4.576,6.809])m.panel(x,.18,1.61,.088,.361,.502,slate,bronze);
    for(let i of [-1,0,1]){
       const x=5.73+i*.749,z=1.641;
       m.disc(x,.431,z,.173,.02,0xc8c5ba,stone,14);m.disc(x,.496,z,.097,.13,pearl,stone,13);
       m.disc(x,.57,z,.079,.014,0x753d26,plain,10)
    }
    m.panel(-6.81,.026,1.04,4.104,.026,5.132,b,linen);
    if(kind===0||kind===5||kind===6){
       for(let s of [-1,1])lounge(-6.817,1.01+s*1.68,s===1?0:PI,true);
       m.disc(-6.8,.343,1.04,.711,.55,0x937456,walnut,21);
       m.disc(-6.8,.679,1.04,.881,.118,0xebe4dc,stone,20);
       floral(m,-6.8,.756,1.04,.716)
    }else{
       const h=kind===3?1.21:.869;
       m.panel(-6.825,h*.5,1.055,2.912,h,2.927,kind===4?0x475b68:b,walnut);
       m.panel(-6.825,h,1.055,3.31,.106,3.362,pearl,stone,.048);
       if(kind===2||kind===3){
          for(let j=0;j<5;j++){
             let r=.601-j*.087;
             m.hoop(-6.811,h+.754,1.06,r,.019,j%2?brass:teal,bronze,j%2?'x':'z',24)
          }
          m.bulb(-6.81,h+.76,1.047,.172,.181,.17,light,lamp)
       }else for(let j=0;j<6;j++){
          const u=-7.791+j%3*.952,v=.38+Math.floor(j/3)*1.202;
          m.panel(u,h+.231,v,.69,.389,.068,slate,brushed);
          m.panel(u,h+.236,v+.035,.604,.307,.02,j%2?0x668f9a:0xc8af79,plain);
          m.panel(u,h+.076,v+.237,.64,.031,.261,b,brushed)
       }
    }
    m.end();signFace(base,-5.848,2.713,-7.93,tiers[kind+1],'TWIN BERRY',3.551,0x243e49,0)
 }
 function skyDeck(g,k){
    const m=model(g,false);
    m.panel(0,.019,0,W*2,.035,D*2,k%2?0xa48065:0xc9c3b5,k%2?oak:stone);
    for(let s of [-1,1]){
       m.panel(0,.609,s*D,W*2,1.071,.078,0x69a7be,privateGlass);
       m.panel(s*W,.609,0,.077,1.071,D*2,0x70a6c1,privateGlass);
       m.panel(0,1.145,s*D,W*2,.083,.067,slate,brushed);
       m.panel(s*W,1.145,0,.087,.083,D*2,slate,brushed);
       for(let i=-4;i<=4;i++)m.panel(i*2.361,.576,s*D,.053,1.155,.064,slate,brushed);
       for(let i=-3;i<=3;i++)m.panel(s*W,.576,i*2.398,.069,1.155,.063,slate,brushed)
    }
    stairTrim(m,0,3.136);
    m.panel(-5.68,.303,1.662,5.77,.611,1.078,0x936541,oak);
    m.panel(-5.68,.884,1.965,5.77,.667,.311,teal,linen,.084);
    for(let i=-3;i<=3;i++){
       m.panel(-5.68+i*.802,.692,1.622,.784,.214,.914,pearl,linen,.093);
       if(i%2===0)m.panel(-5.68+i*.802,.973,1.853,.468,.52,.189,k%2?0xa85b41:teal,linen,.07,[-.046,.1*i,0])
    }
    for(let [u,v,w,d] of terraceShape.slice(1)){
       m.panel(u,.323,v,w,.646,d,white,stone,.073);m.panel(u,.66,v,w-.149,.049,d-.147,0x514635,plain);
       for(let i of [-1,0,1])floral(m,u+i*w*.296,.685,v+sin(i*41)*.311,1.18+abs(i)*.26,k%2)
    }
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
   face.name=title;face.position.set(x,y,z);face.rotation.y=a;p.add(face)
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
          m.panel(0,y+.018,0,20.982+distance*2,.187,16.997+distance*2,c,stone);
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
    if(n<=5&&shape>=4){
       // The folded upper roof is kept clear of the cabin head and view
       // deck. Match the aerial contact to each shallow facet.
       for(let s of [-1,1])for(let j=0;j<5;j++){
          const top=v=>level[n]+(shape===4?6.116-.251*abs(v):5.483+.32*sin(.321*v)+.087*v);
          const a=s*1.99*j,v=s*1.99*(j+1);
          const u=pt(a,top(a),7.95),h=pt(v,top(v),7.95),k=pt(v,top(v),-.903),p=pt(a,top(a),-.903);
          const dark=shape===4?0x9c5b49:0x38636d;
          skin.face(u,h,k,p,dark);skin.face(p,k,h,u,dark);
          for(let z of [7.95,-.903]){
             let c=pt(a,top(a),z),d=pt(v,top(v),z),e=pt(v,top(v)-.28,z),f=pt(a,top(a)-.28,z);
             skin.face(c,d,e,f,tone);skin.face(f,e,d,c,tone)
          }
          portrait(b,(v+a)*.5,3.512,1.992,8.88,min(top(v),top(a))-.242,max(top(v),top(a))+.027,'sunshield')
       }
       for(let s of [-1,1])for(let z of [-.521,7.59]){
          const [x,h,t]=pt(s*9.281,level[n],z);
          const high=shape===4?3.924:5.474;
          skin.box(x,h,t,.193,high,.193,tone);
          portrait(b,s*9.281,z,.194,.194,h,h+high,'post')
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
   for(let b of q.buildings)fins(q,b,trim);
   for(let [x,z,dir,s] of q.lights){
      const h=q.dense?6.39:5.26;
      const east=dir?s:0,south=dir?0:s;
      trim.box(x,q.G,z,.139,h,.139,slate);
      trim.box(x-east*.338,q.G+h-.147,z-south*.338,dir?.925:.287,.106,dir?.287:.925,light,-1,1);
      block(x,z,.168,.168,0,q.G,q.G+h,'post');
      streetLights.push([x,q.G+h-.156,z]);
    }
    for(let p of q.parks){
       const x=p.x,z=p.z,y=q.G;
       trim.horizontal(x,q.G-.013,z,17.44,17.32,0xabb882,-2);
       const id=p.kind;
       if(id===0||id===3){
         block(x,z,3.07,3.07,0,q.y,y+2.871,'grove');
         block(x,z,6.273,6.249,0,y+3.386,y+4.4,'sunshield');
         for(let i of [-1,1])for(let j of [-1,1])block(x+2.186*i,z+2.18*j,.197,.197,0,y,y+3.46,'post')
       }else block(x,z,id===1||id===4?5.22:3.886,id===1||id===4?5.249:3.818,0,q.y,y+(id===1||id===4?.674:4.768),'sculpture');
       for(let k=0;k<3;k++){
          const t=TAU*k/3+.632;
          block(x+6.48*cos(t),z+5.22*sin(t),2.872,.814,90-t/rad,q.y,y+.577,'bench')
       }
       for(let j=0;j<8;j++){
          const u=signed(j)*7.32,v=((j%4)-1.5)*4.4;
          const px=j<4?u:v,pz=j<4?v:u;
          parkTrunks.push([x+px,z+pz,8.5+feature((x*17)|0,j)*6.472,j%4])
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
   for(let b of q.buildings){
      const d2=(b.x-x)**2+(b.z-z)**2;if(d2>(quality===0?72:98)**2)continue;
      for(let j=1;j<b.n;j+=2){
         if(abs(b.level[j]-y)>65)continue;
         const num=min(2,b.n-j);
         borrow('层间 '+b.shape+'/'+num,g=>ribs(g,b.shape,null,num),b.x,b.level[j],b.z,b.a)
      }
   }
   if(y<q.F+65)for(let p of q.parks){
     if((p.x-x)**2+(p.z-z)**2>106**2)continue;
     borrow('庭院 '+p.kind,g=>gardenDetail(g,p.kind),p.x,q.G,p.z)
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
    const list=b.level.map((y,j)=>[(j+1)+'F　'+label(b,j),j===k?'本层':j===0?'大堂与商铺':j===b.n?'观景花园与休息区':'室内楼层',()=>door(b,j),k===j]);
    if(b.n>5)list.splice(1,0,list.pop());
    Trips.pick(b.town.name+' · '+b.no+' 号 · 电梯','当前在 '+(k+1)+' 楼。',list)
 }
 function shop(b,key){
    const store=(id,category)=>Life9.open('store',{id,category});
    switch(key){
      case 'photo':return showCamera();
      case 'tea':return Trips.pick(b.name,'找个时间看看窗外的风景。',[
        ['茶与伴手礼','用岛币购买云岭花茶',()=>store('mall','mall'),true],
        ['甜点和饮品','补充体力',()=>store('cafe','cafe')]
      ]);
      case 'books':return Trips.pick(b.name,'印品柜台',[
        ['海风邮局','给同伴写一张明信片',()=>Life9.service('post'),true],
        ['购买明信片','岛上纪念品',()=>store('mall','gift')]
      ]);
      case 'tech':return store('mall','tech');
      case 'meal':return store('restaurant','cafe');
      case 'market':return store('market','market');
      case 'flower':return store('florist','gift');
      case 'sport':return store('outfit','sport');
      case 'craft':return store('craft','supply');
      case 'cafe':return store('cafe','cafe');
      default:return store('mall','gift')
    }
 }
 function rest(b){
   const p=b.at(-5.681,1.331,b.level[b.n]+1.938);
   Trips.begin({kind:'townSeat',title:b.town.name+' · 天空花园',buttons:[
     ['KeyC','看日落',()=>skyMenu()],['KeyF','拍照',()=>Trips.snapshot(b.town.name+' · 院景')],['KeyE','起身',()=>Trips.leave(),'main']],
     tick(){Trips.status('坐看远山和城市','拖动环顾，点按拍照保存此刻的景色。')},
     lens(){const s=Trips.active;Trips.camera(p.x,p.y,p.z,-b.a+s.pan,s.tilt-.117,65)}
   })
 }
 function go(b){
    const p=b.entry;customSpot={id:'pin',name:b.name,x:p.x,z:p.z,level:p.y,r:2.467,desc:b.town.name+' · '+b.no+' 号'};
    state.nav='pin';warpTo('pin');P.yaw=-b.a;P.pitch=-.077
 }
 function guide(q){
   const b=q.hero;
   Trips.pick(q.name+' · 街区导览',q.theme+'街区　·　'+q.buildings.length+' 栋建筑。沿主街找店，进门后右后方有电梯。',[
     ...(q.marine?[['蓝礁高廊','乘观景梯到 25 楼，走过两座塔之间的空中花园。',()=>warpTo('azureBridge')],
       ['潮风航线','在海港上空试飞，穿过八道光环。',()=>warpTo('azureFlight')],
       ['海风露台','到西南角的扇形海景露台坐坐。',()=>warpTo('azureDeck')],
       ['帆船泊位','走下海边的台阶，沿栈桥登上停泊的白帆号。',()=>warpTo('azureYacht')]]:
       [['城际观光接驳','免费乘车前往相邻街区',()=>Liner100.menu(q)]]),
     ['去'+b.name,b.no+' 号 · '+b.n+' 层，另有顶层露台',()=>go(b),true],
     ...q.byShop.filter(rows=>rows.length).map(rows=>{
        const [a]=rows;return [storeNames[a.kind],a.no+' 号 · '+a.name,()=>go(a)]
     }),
     ['查看本区地图','道路、楼宇和附近设施',()=>showMap(q.id)]
   ])
 }
 const prompt={x:0,y:0,z:0,range:2.395,label:'街区',fn:()=>{},weight:.487};
 function forPlayer(){
   const town=districtAt(P.x,P.z);if(!town)return null;
   const b=lotAt(P.x,P.z,3.24);
   if(!b){
      if(abs(P.x-town.x-8.1)<3.74&&abs(P.z-town.z-8.1)<3.74&&abs(P.y-town.G)<1.18){
         Object.assign(prompt,{x:town.x+8.1,y:town.G,z:town.z+8.1,label:town.name+' · 街区导览',fn:()=>guide(town)});
         return prompt
      }
      return null
   }
   const k=relative(b,P.y),y=timeAt(b,k);
   if(abs(P.y-y)>1.098)return null;
   const u=(P.x-b.x)*b.c-(P.z-b.z)*b.s,v=(P.z-b.z)*b.c+(P.x-b.x)*b.s;
   let best=2.395**2,found=false;
   const candidate=(a,h,title,op)=>{
      let r=(u-a)**2+(v-h)**2;
      if(r>best)return;
      best=r;found=true;prompt.x=b.x+b.c*a+b.s*h;prompt.z=b.z-b.s*a+b.c*h;
      prompt.y=y;prompt.label=title;prompt.fn=op
   };
   candidate(5.3,-4.63,'电梯 · '+b.no+' 号　'+(k+1)+'F',()=>elevator(b,k));
   if(k===0){
     if(v>=6.63)candidate(0,8.814,b.name+' · 店铺与楼层',()=>Trips.pick(b.name,'欢迎走进店内。柜台和货架旁都有互动提示。',[
       ['商店服务',storeNames[b.kind],()=>shop(b,salons[b.kind].actions[0].key),true],
       ['查看街区',town.name+' · 周边去处',()=>guide(town)]]));
     if(v<7.95)for(let a of salons[b.kind].actions)candidate(a.x,a.z,a.label,()=>shop(b,a.key))
   }else if(k===b.n){
     candidate(-5.68,.227,'天空花园 · 坐下',()=>rest(b));
     candidate(0,7.211,'露台 · 留影',()=>showCamera())
   }else{
     const [title,desc,key]=layers[(b.variant+k-1)%7];
     candidate(-3.537,1.048,title+' · '+label(b,k),()=>shop(b,key));
     candidate(3.96,.46,'窗边茶室 · 茶点',()=>shop(b,'tea'));
     candidate(0,-5.948,'岛民服务 · 存取行李',()=>Life9.service('luggage'))
   }
   return found?prompt:null
 }
 function location(x,y,z){
   const q=districtAt(x,z);if(!q)return '';
   const b=lotAt(x,z,.1);
   return b&&y<=b.level[b.n]+3?q.name+' · '+label(b,relative(b,y)):q.name
 }
 const styles=[0x497d9b,0x216768,0xa46a42,0x274d67,0x464f5e,0x315471,0x587355,0x8a5442];
 function marker(q){
    const g=new T.Group(),m=model(g,false);
    m.panel(0,1.174,0,2.493,2.344,.188,styles[q.style-1],stone,.033);
    m.panel(0,2.296,0,2.578,.094,.258,brass,bronze);
    m.panel(0,2.171,-.138,2.345,.046,.049,light,lamp);
    m.end();
    R8.plaque(g,0,1.72,-.107,q.name,String(q.index+1).padStart(2,'0')+'     /     TWIN BERRY',2.42,PI,{bg:'#1c4050',rim:'#eac58b',ink:'#fff6e2'});
    R8.plaque(g,0,1.736,.113,q.name,'T W I N    B E R R Y',2.42,0,{bg:'#1c4050',rim:'#eac58b',ink:'#fff6e2'});
    g.position.set(q.x+8.236,q.G,q.z+10.017);
    block(g.position.x,g.position.z,2.493,.211,0,q.G,q.G+2.331,'sign');
    q.near.add(g)
 }
 for(let q of areas){
   q.id=q.marine?'azurePier':'ward'+q.key;
   Trips.point(q.id,q.name,q.x+8.11,q.G,q.z+7.911,PI,-.072,q.theme+'街区。街口有楼层和店铺导览，附近有 '+q.buildings.length+' 栋建筑。',3.879);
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
             borrow('内厅 '+kind+(b.bridgeLevel===k?' · 高廊':''),g=>upperRoom(g,kind,b.bridgeLevel===k),b.x,b.level[k],b.z,a)
          }
       }
    }
 }
 function refresh(cam,q,always){
   draws=0;used.clear();
   bulbs.visible=nightMix.value>.071;
   bulbs.material.opacity=.887*nightMix.value;
   const {x,y,z}=cam.position;
   for(let v of areas)show(v,x,y,z,q);
   for(let [name,pool] of pools)for(let i=used.get(name)||0;i<pool.length;i++)pool[i].visible=false
 }
 detailCallbacks.push(refresh);
 return {towns,areas,reef,lots,root,counts,salons,parkTrunks,streetLights,forPlayer,districtAt,lotAt,location,relative,guide,refresh,door,go,label,
    get inView(){return draws}}
})();
partial9.boroughs=Boroughs10;
