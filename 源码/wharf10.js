// Central harbour south mouth. Perimeter shells, piled terraces and the
// original coast have separate collision records. Build after roads9, before
// physics, with Lift10 installed after travel. +z points towards the cove.
const Wharf10=(()=>{
 'use strict';
 const {model,group,hash,lerp:L,luminous:lit,plain,brushed,ipe}=R8;
 const {round,shape,rim,spin,lowE,tile,stone,walnut,bronze,linen,letters}=Finish10;
 const pearl=0xe1e9ea,slate=0x536e82,steel=0x98b4c5,ice=0x94dce4,ink=0x173344,
   teal=0x237f92,copper=0xba8157,wood=0xc58e59,led=0xffdfab,gold=0xdab479,deep=0x223d50;
 const F=1.94,root=group('中央港 · 南口双埠'),both=[-1,1],buildings=[],piers=[],actions=[],targets={},walks=[],solidList=[];
 const zero=()=>{},dryModel={panel:zero,disc:zero,bulb:zero,pole:zero,hoop:zero,face:zero,pipe:zero,primitive:zero};
 function solid(x,z,w,d,y,t,kind='wharfFurn',angle=0){
   let v=[x,z,w,d,angle/rad,y,t,kind];block(...v);solidList.push(v)
 }
 // Render the occupied storeys with real glass, and shade the outer low-E
 // coating elsewhere. The primary camera controls this cut even in mirrors.
 const anchor={value:new V(9e4,0,9e4)};
 const skin=R8.phong('蓝岬 · 丝印夹层幕墙',0xffffff,60,0x8da3b5,{vertexColors:true});
 skin.userData.islandLight=true;
 skin.customProgramCacheKey=()=>'bluecape10';
 skin.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,{eyeWharf:anchor,sunWharf:solar9,duskWharf:nightMix,blueWharf:midnight9,grainWharf:{value:lut}});
   sh.vertexShader='varying vec3 wpWharf;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    wpWharf=(modelMatrix*vec4(position,1.)).xyz;`);
   sh.fragmentShader=`varying vec3 wpWharf; uniform vec3 sunWharf,eyeWharf;
   uniform float duskWharf,blueWharf; uniform sampler2D grainWharf;
   `+sh.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 p=wpWharf;
     float H=floor(vColor.r*60.+.5)*.1;
     float storey=(p.y-1.94)/H;
     float row=floor(storey+.00002);
     vec3 N=inverseTransformDirection(normal,viewMatrix),eye=normalize(cameraPosition-p);
     float run=abs(N.z)>.7?p.x:p.z;
     float col=run*.557;
     vec2 tile=vec2(floor(col),row);
     vec2 fr=fract(vec2(col,storey));
     vec2 fw=min(fwidth(vec2(col,storey)),vec2(.28));
     float mullion=1.-smoothstep(.006,.016+fw.x,min(fr.x,1.-fr.x));
     float transom=1.-smoothstep(.034,.045+fw.y,min(fr.y,1.-fr.y)*.85);
     if(abs(1.94+H*(row+.5)-eyeWharf.y)<4.21&&distance(p.xz,eyeWharf.xz)<32.&&mullion<.57&&transom<.52)discard;
     vec3 ray=reflect(-eye,N);
     vec3 noise=texture2D(grainWharf,vec2(ray.x*.37+ray.z*.4,ray.y*.65)).rgb;
     float hashP=fract(sin(dot(tile,vec2(9.513,78.231)))*1541.57);
     float blockP=fract(sin(dot(floor(tile*vec2(.333,1.)),vec2(2.711,26.159)))*317.91);
     vec3 glassDay=mix(vec3(.021,.080,.126),vec3(.105,.33,.437),smoothstep(-.46,.01,ray.y));
     glassDay=mix(glassDay,vec3(.537,.744,.803),smoothstep(-.08,.038,ray.y+noise.r*.027));
     glassDay=mix(glassDay,vec3(.059,.242,.437),smoothstep(.04,.63,ray.y));
     glassDay+=smoothstep(.54,.734,noise.r)*.163;
     float horizon=smoothstep(.029,.054,ray.y+.03-.162*noise.b);
     glassDay*=.72+.28*horizon;
     float flash=pow(max(dot(sunWharf,ray),.0),156.);
     vec3 base=mix(vec3(.286,.61,.761),vec3(.465,.825,.885),vColor.g);
     vec3 sky=glassDay*base*(.68+.22*blockP+.064*hashP);
     sky=mix(sky,sky*vec3(1.25,.68,.713)+vec3(.08,.015,.025),duskWharf);
     sky+=flash*vec3(1.45,1.02,.725);
     sky=mix(sky,vec3(.006,.021,.056)+sky*.068,blueWharf);
     float lip=.09+.22*hashP;
     float shade=smoothstep(.22,.28,fr.y)*smoothstep(.0,.05,1.-fr.y-lip);
     float lamp=smoothstep(.48,.558,blockP)*(.52+.48*hashP);
     float privacy=.39+.61*smoothstep(.13,.155,fr.x+.09*blockP);
     vec3 fill=mix(vec3(.18,.37,.48),vec3(1.,.593,.272),step(.29,blockP-.28*hashP));
     sky+=fill*shade*privacy*(.041+lamp*(.083+blueWharf*.086))*duskWharf;
     float blind=smoothstep(.26,.29,blockP)*smoothstep(.37,.48,hashP);
     float shadeTop=mix(.91,.43,blind*hashP);
     float slats=.5+.5*sin(fr.y*74.);
     float blinds=smoothstep(shadeTop-.017,shadeTop,fr.y)*(.04+.092*slats*(1.-smoothstep(.005,.066,fw.y)));
     float office=smoothstep(.011,.072,abs(fr.x-.4))*smoothstep(.721,.739,fr.y)*(1.-smoothstep(.748,.768,fr.y));
     sky=sky*(.75+.178*hashP+.059*slats*blind*(1.-smoothstep(.0,.046,fw.y)))+vec3(.62,.781,.845)*blinds*(1.-blueWharf*.83);
     sky+=office*lamp*vec3(.32,.24,.153)*(.41+.59*duskWharf)*(1.-smoothstep(.02,.085,fw.y));
     sky*=.88+.12*smoothstep(.0,.135,1.-fr.y);
     float beam=max(transom,mullion*(1.-smoothstep(.081,.26,fw.x)));
     outgoingLight=mix(sky,vec3(.022,.052,.075)*(.74+.36*blockP)*(1.-.69*blueWharf),beam*.91);
     #include <opaque_fragment>`)
 };
 // Broad tint for late sun in the reading lounges. No per-room point lights.
 const floorMat=R8.phong('海盐磨石 · 楼层',0xffffff,38,0x363a40,{vertexColors:true});
 floorMat.userData.islandLight=true;
 floorMat.customProgramCacheKey=()=>'wharfFloor10';
 floorMat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{shadeWharf:nightMix,stoneWharf:{value:islandTextures.stone}});
   s.vertexShader='varying vec3 wf;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n wf=position;');
   s.fragmentShader='varying vec3 wf;uniform float shadeWharf;uniform sampler2D stoneWharf;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 a=wf.xz*.723,b=abs(fract(a)-.5);
    float joint=smoothstep(.493-length(fwidth(a))*.6,.503,max(b.x,b.y))*(1.-smoothstep(.025,.15,length(fwidth(a))));
    float grain=texture2D(stoneWharf,a*.422).r;
    float band=1.-smoothstep(1.8,1.87,abs(wf.x));
    vec3 roomTint=mix(vec3(.089,.099,.117),vec3(.41,.269,.148),shadeWharf);
    float pool=.34+.66*pow(.5+.5*cos((wf.x-1.2)*1.076)*cos(wf.z*1.149),2.);
    outgoingLight=(outgoingLight+diffuseColor.rgb*roomTint*pool)*(.894+grain*.38-.197*joint+.083*band);
    #include <opaque_fragment>`)
 };
 function sides(path,fn){for(let n=0;n<path.length;n++)fn(path[n],path[(n+1)%path.length],n)}
 function span(m,a,b,y,h,c,mat){
   const [x,z]=a,[u,v]=b;
   m.face([u,y,v],[x,y,z],[x,y+h,z],[u,y+h,v],c,mat)
 }
 function lineBody(fn,a,b,w,y,t,kind){
   fn((a[0]+b[0])/2,(a[1]+b[1])/2,w,hypot(a[0]-b[0],a[1]-b[1])+.012,y,t,kind,Math.atan2(b[0]-a[0],b[1]-a[1]))
 }
 function band(m,b,y,h,r,c,mat=plain,n=3){
   const ring=shape(0,0,b.w+2*r,b.d+2*r,2.5+r,n);
   rim(m,ring,null,y,h,c,mat)
 }
 // The roof and projecting brise-soleil use strips with a real lower return.
 function eave(m,b,y,thick,reach,c,f=0,light=false,n=3){
   const contour=r=>{
     const ring=shape(0,0,b.w+2*r,b.d+2*r,2.5+r,n);
     if(!f)return ring;
     let out=[];
     sides(ring,(a,k,j)=>{
       let N=j%(n+1)===n?(n===1?4:10):1;
       for(let i=0;i<N;i++)out.push([L(a[0],k[0],i/N),L(a[1],k[1],i/N)])
     });
     return out
   };
   const rimA=contour(0),rimB=contour(reach);
   const coords=(p,j)=>[p[0],y+j+(f?f(p[0],p[1]):0),p[1]];
   sides(rimA,(a,k,j)=>{
     const q=rimB[j],r=rimB[(j+1)%rimA.length],p=coords;
     m.face(p(q,0),p(r,0),p(r,thick),p(q,thick),c);
     m.face(p(q,thick),p(a,thick),p(k,thick),p(r,thick),c);
     m.face(p(r,0),p(k,0),p(a,0),p(q,0),steel);
     if(light)m.face(p(r,0),p(q,0),p(q,-.058),p(r,-.058),ice,lit)
   })
 }
 // Each entry is both a lift destination and the brief for a fitted interior.
 const wharfUses={
   harborlab:['航运服务大厅','码头总调度','港图资料室','集装箱配载室','船舶代理处','气象会商室','航线推演室','远洋联络组','数字海图室','船东会客厅','潮流研究组','冷链调配室','靠港计划室','联合值班室','航运数据室','领航员休息厅','海上气象台','近岸测绘组','海运档案馆','配载模拟室','航务研讨室','国际联运组','航道设计室','船模陈列厅','海事研修室','远洋计划室','港口沙盘厅','船务签约厅','港湾设计院','观海会客厅','天际调度台','蓝岬观景廊'],
   salon:['海色序厅','礁影拼贴展','渔帆绘画展','潮光雕塑厅','海天调色室'],
   press:['油墨体验台','活版印刷室','海报装帧间'],
   expo:['观众服务厅','滨海设计展','岛屿模型展','会务洽谈区','蓝色科技展','城市规划展','创意路演厅','国际会议厅','会展观景厅'],
   shells:['鲜味市集','渔港餐厅','海景小宴厅'],
   signal:['船员接待厅','旗语学堂','帆船模型厅','海图研习室','船长会客厅','观帆茶座']
 };
 function furnishWharf(b,i,m,solid,tag){
   const {plain,walnut,bronze,linen,spin}=Finish10,{hash,luminous:lit}=R8;
   const {panel:B,disc:D,face:Q}=m,{id,w,d,h}=b, use=wharfUses[id][i], H=h-.485;
   const navy=0x1c3547,paper=0xf7edd9,oak=0xbe875a,gold=0xd9ae70,ice=0xb6dedf,coral=0xd86348,sun=0xffdc9c;
   const tones=[0x2d7584,0x406998,0x3b8d83,0x506984,0xb55143,0x926842],a=tones[(i+Object.keys(wharfUses).indexOf(id))%6];
   const mx=w*.5-1.16,mz=d*.5-1.16,X=(mx+2.6)*.5,Z=mz*.691,both=[-1,1];
   const gallery=id==='salon', dining=id==='shells', ink=id==='press',expo=id==='expo',club=id==='signal';
   const archive=/资料|档案|装帧|印刷/.test(use), relax=/会客|观景|休息|茶座|小宴|服务|接待/.test(use);
   const talks=/会议|会商|洽谈|研讨|研修|推演|签约|学堂|研习|路演/.test(use);
   const exhibit=gallery||/沙盘|模型|船模|设计展|科技展|规划展/.test(use);
   const maritime=club||/帆|船模/.test(use);
   const accent=gallery||ink?coral:dining?0xeaa95c:ice;
   // Two folded leaves per blade. The broad bases are enclosed by the pot.
   function plant(x,z,small=false){
     const s=small?.74:1;
     spin(m,x,0,z,[[.231,0],[.348,.41],[.349,.5],[.29,.5],[.29,.454],[0,.454]],small?oak:paper,plain,9);
     solid(x,z,.66,.66,0,.72);
     for(let k=0;k<11;k++){
       const t=k*2.4+i,dx=Math.cos(t),dz=Math.sin(t),r=s*(.21+.331*hash(k,23)),y=.54+s*(.93+.4*hash(k,11)-r*.71);
       const p=[x+.14*dx,.45,z+.14*dz],q=[x+dx*r,y,z+dz*r],v=[x+dx*r*.64,y-.21,z+dz*r*.64];
       for(const j of both)Q(p,[v[0]+j*.108*dz,v[1]-.017,v[2]-j*.108*dx],q,v,[0x28583e,0x4e8560,0x729d4c][(k+j+1)%3],plain)
     }
   }
   // Shade, lining and a small warm aperture; the bottom clears a jumping player.
   function pendant(x,z){
     B(x,H-.289,z,.025,.578,.025,navy);
     spin(m,x,H-.81,z,[[.428,0],[.37,.139],[.118,.266],[.059,.268]],dining?oak:a,dining?walnut:bronze,9);
     D(x,H-.782,z,.393,.042,sun,lit,9);
     solid(x,z,.855,.855,H-.81,H,'wharfLight')
   }
   function hanging(x,z,len,along=false){
     const y=H-.46;
     for(const j of both)B(x+(along?0:j*len*.38),H-.21,z+(along?j*len*.38:0),.025,.49,.025,navy);
     B(x,y,z,along?.21:len,.104,along?len:.21,gold,bronze);
     B(x,y-.061,z,along?.159:len-.048,.026,along?len-.048:.159,sun,lit);
     solid(x,z,along?.21:len,along?len:.21,y-.078,H,'wharfLight')
   }
   // Shaped birch seats with splayed backs and a steel sled foot.
   function seat(x,z,j,c){
     B(x,.035,z,.443,.07,.447,navy,bronze);
     B(x,.244,z,.103,.421,.103,gold,bronze);
     B(x,.466,z,.564,.115,.532,c,linen);
     B(x,.702,z+j*.247,.565,.493,.086,c,linen,0,[j*.128,0,0]);
     solid(x,z+j*.016,.56,.588,0,.959)
   }
   function table(x,z,len,depth,top=.794,c=oak){
     B(x,top-.052,z,len,.104,depth,c,walnut);
     B(x,top-.128,z,len-.17,.051,depth-.138,navy);
     for(const j of both)B(x+j*(len*.5-.26),(top-.143)/2,z,.117,top-.143,depth-.22,gold,bronze);
     solid(x,z,len,depth,0,top)
   }
   function monitor(x,z){
     B(x,.932,z,.054,.278,.06,gold,bronze);
     B(x,1.19,z,.913,.493,.059,navy);
     solid(x,z,.916,.068,.795,1.44);
     B(x,1.19,z+.032,.835,.407,.009,0x25546e,lit);
     B(x,.822,z+.35,.535,.049,.177,navy);
     for(let k=0;k<5;k++){
       const up=.069+.229*hash(k+i,Math.floor(x));
       Q([x-.326+k*.142,1.027,z+.039],[x-.227+k*.142,1.027,z+.039],[x-.227+k*.142,1.027+up,z+.039],[x-.326+k*.142,1.027+up,z+.039],k===3?sun:ice,lit)
     }
   }
   function office(x,z){
     table(x,z,3.795,1.162);
     for(const j of both){monitor(x+j*.921,z-.126);seat(x+j*.921,z+1.011,1,a)}
     B(x,.847,z,.178,.106,.265,paper)
   }
   function lounge(x,z,j,c){
     const rug=(u,v,width,depth,y,c)=>Q([u-width/2,y,v-depth/2],[u-width/2,y,v+depth/2],[u+width/2,y,v+depth/2],[u+width/2,y,v-depth/2],c,linen);
     rug(x,z-j,4.35,3.455,.012,c);rug(x,z-j,4.226,3.327,.018,0xd9bd94);
     for(let k=0;k<3;k++)for(const s of both)rug(x+s*(1.872+k*.068),z-j,.044,3.315,.023,c);
     B(x,.177,z,3.53,.354,1.02,navy,walnut);
     for(const side of both){
       B(x+side*.79,.427,z-j*.063,1.547,.258,.854,c,linen);
       B(x+side*.79,.748,z+j*.368,1.541,.757,.216,c,linen,0,[j*.099,0,0]);
       B(x+side*1.673,.535,z,.228,.649,1.026,c,linen);
       B(x+side*1.202,.752,z+j*.076,.51,.51,.221,side>0?accent:paper,linen,0,[j*.297,side*.16,side*.114])
     }
     solid(x,z,3.573,1.04,0,1.125);
     D(x,.24,z-j*1.452,.275,.468,navy,bronze,8);
     D(x,.513,z-j*1.452,.611,.086,oak,walnut,12);
     B(x,.576,z-j*1.452,.433,.045,.309,paper,plain,0,[0,.412,0]);
     solid(x,z-j*1.452,1.208,1.208,0,.61)
   }
   function plate(x,z,y,n){
     D(x,y+.019,z,.205,.038,paper,plain,8);
     // Folded slices and parsley.
     for(const s of both){
       const u=x+s*.039;
       Q([u-.037,y+.04,z-.098],[u-.037,y+.04,z+.098],[u+.041,y+.084,z+.087],[u+.041,y+.084,z-.092],n%2?0xdd7750:0xf0bb57)
     }
     for(const j of both)Q([x,y+.081,z],[x+.029,y+.137,z+j*.079],[x+.087,y+.167,z+j*.11],[x+.093,y+.14,z+j*.053],0x598346,plain)
   }
   function rawBar(x,z){
     for(let k=-1;k<2;k++){
       const v=z+k*1.095;
       B(x,.997,v,1.21,.09,.963,navy);
       B(x,1.042,v,1.105,.048,.861,ice);
     }
     solid(x,z,1.215,3.164,.951,1.149)
   }
   function supper(x,z){
     table(x,z,3.482,1.361);
     for(const j of both)for(const p of both){
       seat(x+j*.753,z+p*1.055,p,j*p>0?0x418584:0xcd754b);
       plate(x+j*.753,z+p*.351,.795,i+(j+p)/2);
       B(x+j*.753+.31,.816,z+p*.35,.032,.029,.328,gold,bronze)
     }
   }
   function shelves(x,z){
     B(x,1.083,z,3.628,2.166,.406,navy);
     for(const j of both)B(x+j*1.791,1.108,z+.152,.109,2.216,.621,oak,walnut);
     for(let row=0;row<5;row++){
       const y=.087+row*.518;
       B(x,y,z+.113,3.591,.072,.742,oak,walnut);
       if(row===4)break;
       for(let k=0;k<21;k++){
         const u=x-1.625+k*.155,bottom=y+.036,top=bottom+.229+.201*hash(k+i,row);
         const c=[paper,gold,a,ice,coral][Math.floor(hash(k,i+row)*5)];
         Q([u,bottom,z+.39],[u+.145,bottom,z+.39],[u+.145,top,z+.39],[u,top,z+.39],c);
         Q([u,top,z+.39],[u+.145,top,z+.39],[u+.145,top,z+.18],[u,top,z+.18],paper);
         if(k%3===0)Q([u,bottom+.093,z+.393],[u+.145,bottom+.093,z+.393],[u+.145,bottom+.111,z+.393],[u,bottom+.111,z+.393],gold)
       }
     }
     solid(x,z+.11,3.692,.75,0,2.218)
   }
   // Framed coastal prints. Artwork is made of coloured facets, sharing the
   // room batches. A different shoreline, sun and sail plan on each storey.
   function print(x,z,side,key){
     const W=side?4.09:3.84, colour=tones[(i+key)%6];
     const P=(u,v,f)=>side?[x+f,v,z-u]:[x+u,v,z+f];
     const field=(u,v,width,height,depth,f,c,mat=plain)=>B(...P(u,v,f),side?depth:width,height,side?width:depth,c,mat);
     field(0,1.529,W,2.634,.183,0,navy,walnut);
     field(0,.106,W+.116,.212,.61,0,oak,walnut);
     field(0,1.581,W-.128,2.24,.049,.103,gold,bronze);
     field(0,1.581,W-.189,2.164,.039,.132,paper);
     solid(x,z,side?.188:W,side?W:.188,.214,2.85);
     solid(x,z,side?.612:W+.118,side?W+.118:.612,0,.214);
     const l=W/2-.254,r=key>1?-.813:.913;
     let f=.157;
     const art=(u,v,s,t,p,q,g,j,c)=>Q(P(u,v,f),P(s,t,f),P(p,q,f),P(g,j,f),c);
     art(-l,.642,l,.642,l,2.53,-l,2.53,colour);
     f+=.005;
     for(let k=0;k<15;k++){
       const t=k*Math.PI*2/15,next=(k+1)*Math.PI*2/15;
       art(r,1.942,r+.392*Math.cos(t),1.942+.392*Math.sin(t),r+.392*Math.cos(next),1.942+.392*Math.sin(next),r,1.942,key===1?sun:coral)
     }
     for(let row=0;row<3;row++){
       f+=.004;
       let low=1.577-row*.298,prev=low;
       for(let k=0;k<9;k++){
         const v=low+hash(k+i,key+row)*.243,u=l*(k/4.5-1);
         art(u,.642,u+l/4.5,.642,u+l/4.5,v,u,prev,[ice,navy,0x347888][row]);
         prev=v
       }
     }
     if(club||gallery||ink){
       f+=.006;
       const o=-r*.675;
       art(o,1.136,o+.66,1.201,o,2.281,o,1.136,paper);
       art(o-.054,1.185,o-.545,1.103,o-.054,2.166,o-.054,1.185,gold);
       art(o-.598,1.046,o+.718,1.108,o+.48,.97,o-.463,.94,coral)
     }
   }
   // Sculptural diorama, long axis parallel to the quay. The model hull
   // narrows at the keel. Both the cargo and the stitched sails sit on deck.
   function ship(x,z,y,canvas){
     const deck=y+.251, rail=[[0,-1.36],[.293,-.855],[.293,1.047],[-.293,1.047],[-.293,-.855]];
     const pt=(k,t)=>[x+rail[k][0]*t,t===1?deck:y,z+rail[k][1]*t];
     for(let k=0;k<5;k++){
       const j=(k+1)%5;
       Q(pt(k,1),pt(j,1),pt(j,.768),pt(k,.768),coral);
       Q(pt(k,1),pt(j,1),[x,deck,z],[x,deck,z],oak,walnut)
     }
     if(canvas){
       B(x,deck+.724,z,.044,1.451,.046,gold,bronze);
       for(const j of both){
         for(let k=0;k<5;k++){
           const v=k/5,p=(k+1)/5;
           const bend=(s,t)=>[x+Math.sin(t*Math.PI)*.151*(1-s),deck+.08+s*(j>0?1.304:1.174),z+j*(.039+(.895*(1-s)*t))];
           Q(bend(0,v),bend(0,p),bend(1,p),bend(1,v),j>0?paper:ice,linen)
         }
       }
       Q([x,deck+1.455,z],[x,deck+1.29,z],[x+.035,deck+1.345,z+.389],[x,deck+1.455,z],coral);
       if(club){
         for(let k=0;k<4;k++){
           const v=z+.213+.141*k,t=deck+1.186-k*.156;
           Q([x+.143,t,v],[x+.143,t-.114,v],[x+.143,t-.114,v+.126],[x+.143,t,v+.126],[gold,coral,a,ice][k]);
           Q([x+.148,t,v],[x+.148,t-.114,v],[x+.148,t-.069,v+.126],[x+.148,t,v],navy)
         }
       }
     }else{
       B(x,deck+.181,z+.751,.497,.36,.324,paper);
       B(x,deck+.367,z+.751,.55,.079,.413,navy);
       B(x,deck+.482,z+.795,.204,.181,.19,coral);
       for(let k=0;k<4;k++)for(const j of both)B(x+.132*j,deck+.106,z-.703+k*.345,.236,.208,.322,[a,gold,coral,ice][(k+j+i+1)%4])
     }
     solid(x,z-.155,.59,2.407,y,y+(canvas?1.713:.83))
   }
   function town(x,z,y){
     for(let j=0;j<6;j++){
       const ht=.254+hash(j,i+11)*.831,u=x+(j%2?-.199:.199),v=z+(Math.floor(j/2)-1)*.685;
       B(u,y+ht*.5,v,.312,ht,.466,j%2?ice:a);
       for(let k=1;k<=3;k++)B(u,y+ht*k/3,v,.339,.038,.497,paper);
       solid(u,v,.329,.49,y,y+ht+.023)
     }
   }
   function printer(x,z,y){
     B(x,y+.054,z,.851,.108,1.191,navy);
     B(x+.049,y+.117,z,.708,.018,1.081,paper);
     for(const j of both){
       B(x,y+.407,z+j*.494,.081,.718,.081,gold,bronze);
       B(x+.103,y+.16,z+j*.21,.212,.072,.275,j>0?a:coral)
     }
     B(x,y+.778,z,.181,.105,1.214,navy);
     D(x,y+.568,z,.046,.71,gold,bronze,8);
     B(x,y+.268,z,.615,.096,.843,navy);
     B(x,y+.937,z,.701,.052,.046,oak,walnut);
     solid(x,z,.872,1.219,y,y+.965)
   }
   function palette(x,z,y){
     for(let k=0;k<7;k++){
       const t=k*Math.PI*2/7;
       D(x+.311*Math.sin(t),y+.063,z+.556*Math.cos(t),.124,.126,[coral,navy,0xe5ad42,paper,ice,0x3e997d,a][k],plain,8)
     }
     D(x,y+.171,z,.122,.342,oak,walnut,10);
     for(const j of both)B(x,y+.36,z+.082*j,.031,.481,.033,j>0?gold:navy,plain,0,[j*.201,0,0]);
     solid(x,z,.237,.343,y,y+.609)
   }
   // The open side of this counter faces the -2,0 interaction point.
   const ix=-3.576;
   B(ix,.063,0,1.26,.126,3.924,navy);
   B(ix,.533,0,1.427,.852,4.052,a,walnut);
   B(ix,.987,0,1.572,.104,4.168,paper);
   B(ix+.721,.207,0,.029,.032,4.054,sun,lit);
   for(let k=-8;k<=8;k++)B(ix+.723,.592,k*.227,.057,.681,.047,gold,bronze);
   solid(ix,0,1.572,4.168,0,1.039);
   hanging(ix,0,3.852,true);
   if(gallery||ink){
     if(ink)printer(ix,0,1.04);else palette(ix,0,1.04);
     for(const s of both){
       B(ix,1.067,s*1.342,.769,.054,.879,paper);
       B(ix,1.105,s*1.342,.614,.026,.653,s===1?coral:a)
     }
   }else if(dining){
     for(let j=0;j<5;j++)plate(ix,(j-2)*.716,1.04,j);
     for(const j of both){
       D(ix-.453,1.263,j*1.023,.143,.446,a,plain,10);
       solid(ix-.453,j*1.023,.284,.284,1.04,1.487)
     }
   }else{
     B(ix,1.064,0,1.057,.051,3.127,0x418494);
     if(expo)town(ix,0,1.09);else ship(ix,0,1.09,maritime)
   }
   print(-mx+.464,0,true,1);
   // Fitted wings leave the full lift / entrance axis unobstructed.
   for(const s of both){
     if(dining||relax){pendant(s*X,-Z);pendant(s*X,Z)}
     else{hanging(s*X,-Z,3.724);hanging(s*X,Z,3.724)}
     plant(s*(mx-.53),-Z-.237);
     plant(s*(mx-.53),Z+.181,true)
   }
   if(dining){
     supper(-X,-Z);supper(X,-Z);supper(-X,Z);
     if(i===2)lounge(X,Z,1,a);else supper(X,Z)
   }else if(exhibit||ink){
     print(X,-Z-.366,false,2);
     print(-X,-Z-.366,false,3);
     table(-X,Z,3.556,1.285,.861);
     if(ink){printer(-X-.621,Z,.862);palette(-X+.837,Z,.862)}
     else if(maritime)palette(-X,Z,.862);
     else if(expo){
       for(let k=-3;k<=3;k++)B(-X+k*.391,1.16,Z,.328,.599,.494,[navy,ice,paper,a][(k+3)%4]);
       solid(-X,Z,2.675,.495,.862,1.46)
     }
     else for(const j of both)palette(-X+.81*j,Z,.862);
     lounge(X,Z,1,a)
   }else if(relax){
     lounge(-X,-Z,-1,a);lounge(X,Z,1,a);
     print(X,-Z,false,3);shelves(-X,Z-.52)
   }else{
     if(archive||talks)shelves(-X,-Z-.338);else office(-X,-Z-.225);
     if(talks)print(X,-Z-.455,false,2);else office(X,-Z-.225);
     if(archive)shelves(-X,Z-.567);else office(-X,Z-.541);
     lounge(X,Z,1,i%2?a:0x597685)
   }
   hanging(X,0,3.373,true);
   if(exhibit||club||expo||relax||dining){
     B(X,.09,0,1.537,.174,3.594,navy);
     B(X,.498,0,1.272,.703,3.35,oak,walnut);
     B(X,.894,0,1.57,.112,3.589,paper);
     solid(X,0,1.57,3.594,0,.951);
     if(gallery){
       for(let k=0;k<14;k++)B(X,1.011+k*.107,0,.711,.106,1.659,k%4===0?gold:a,bronze,0,[0,k*.243,0]);
       solid(X,0,1.765,1.795,.951,2.461)
     }else if(dining)rawBar(X,0);
     else if(expo)town(X,0,.951);
     else ship(X,0,.951,true)
   }else if(ink||archive)shelves(X,0);
   else{
     table(X,0,3.787,1.375);
     for(const j of both)for(const p of both){
       seat(X+j*.839,p*1.016,p,a);
       B(X+j*.839,.813,p*.337,.339,.036,.258,paper)
     }
   }
 }
// Harbour desks. All drawing, button bindings and puzzle state live only in the open sheet.
const playWharf=(()=>{
 const memory=new Map();
 const ink='#153e56',sea='#158b99',red='#d45843',gold='#ffca77',cream='#fff7df',mist='#b9e4e0';
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
 const path=(d,c,stroke='none',width=1)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`;
 const label=(x,y,value,c=cream,size=16)=>`<text x="${x}" y="${y}" font-family="system-ui,sans-serif" font-size="${size}" font-weight="600" text-anchor="middle" fill="${c}">${value}</text>`;
 const at=(x,y,art,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
 const seq=(n,f)=>Array.from({length:n},(_,k)=>f(k));
 const draw=(n,f)=>seq(n,f).join('');
 const pick=(name,fn,active=false)=>[name,fn,active];
 const titles={harborlab:'排定航线',salon:'三联画配色',press:'套色印刷',expo:'编排展位',shells:'配餐出单',signal:'旗语接力'};
 return function playWharf(b,i){
   const key='twinberry.wharf10.'+(Citizen.online?'room.':'solo.')+(Citizen.profile?.guest?'guest':Citizen.profile?.id||'guest')+'.'+b.id+'.'+i;
   let total=memory.get(key)||0;
   try{const v=Number(localStorage.getItem(key));if(Number.isSafeInteger(v)&&v>total&&v<1e8)total=v}catch(_){}
   let level,seed,won=false;
   const rand=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)*n/4294967296)|0;
   function shuffle(a){for(let j=a.length-1;j>0;j--){let k=rand(j+1);[a[j],a[k]]=[a[k],a[j]]}return a}
   Trips.menu(b.title+' · '+titles[b.id],'<div id="wharfDesk" style="font-size:14px;line-height:1.6;font-variant-numeric:tabular-nums"></div>');
   const root=$('wharfDesk');
   function paint(svg,note,actions,msg='',success=''){
     if(success&&!won){
       won=true;total++;memory.set(key,total);
       try{localStorage.setItem(key,String(total))}catch(_){msg='本次成绩暂存在游戏里。'}
       chime()
     }
     const prev=root.contains?.(document.activeElement)?document.activeElement.id:'';
     if(won)actions=[pick('再接一单',begin,true),pick('收工',closeSheet)];
     root.innerHTML=`<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:3px;color:#436463;font-size:13px;margin-bottom:8px"><span>${i+1}F　${b.floors[i]}</span><span>${['初试','进阶','熟练'][level]}　已完成 ${total} 单</span></div>
       <svg aria-hidden="true" viewBox="0 0 360 150" style="display:block;width:100%;border-radius:13px;background:${ink}">${svg}</svg>
       <div role="status" style="padding:9px 0 10px">${success?'<b>✓ '+success+'</b>':note}${msg?'<div style="color:#9d422e">'+msg+'</div>':''}</div>
       <div style="display:grid;grid-template-columns:repeat(${actions.length===3||actions.length>4?3:2},minmax(0,1fr));gap:7px">
       ${actions.map(([text,fn,active],k)=>`<button type="button" id="w10choice${k}" style="padding:7px 3px;min-height:44px;line-height:1.3;gap:4px;touch-action:manipulation;opacity:${fn?1:.52}" ${active?'class="principal"':''} ${!fn?'disabled aria-disabled="true"':''}><span style="opacity:.72;font-size:11px;border:1px solid currentColor;line-height:15px;min-width:16px;border-radius:50%">${k+1}</span>${text}</button>`).join('')}</div>`;
     const btns=Array.from(root.querySelectorAll('button'));
     btns.forEach((btn,k)=>btn.onclick=actions[k][1]||null);
     root.onkeydown=e=>{
       if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
       const button=btns[Number(e.key)-1];if(button){e.preventDefault();button.click()}
     };
     (btns.find(q=>!q.disabled&&q.id===prev)||btns.find(q=>!q.disabled))?.focus({preventScroll:true})
   }
   function begin(){
     won=false;level=Math.min(2,total);seed=(i+1)*53201+total*142991;
     ({harborlab:route,salon:salon,press:print,expo:expo,shells:meal,signal:flags})[b.id]()
   }
   // Backwards cost propagation gives a reachable budget for every shuffled chart.
   function route(){
     const n=4+level,fees=seq(n,()=>seq(3,()=>rand(8)+1)),rows=['北','中','南'],track=[];
     let values=[0,0,0];
     for(let col=n-1;col>=0;col--){
       const c=fees[col].map((v,j)=>v+values[j]);values=[Math.min(c[0],c[1]),Math.min(...c),Math.min(c[1],c[2])]
     }
     const tank=values[1]+2-level;
     function render(msg=''){
       const spent=track.reduce((s,q,k)=>s+fees[k][q],0),end=track.length===n,here=track.at(-1)??1;
       const xy=(k,j)=>[46+(k+1)*282/(n+1),32+43*j];
       let board=draw(n+1,k=>draw(3,j=>(k||j===1)?draw(3,q=>(k<n||q===1)&&Math.abs(q-j)<=1?path('M'+xy(k-1,j)+'L'+xy(k,q),'none','#386078',1.4):''):''));
       board+=path('M46 75'+track.map((j,k)=>'L'+xy(k,j)).join('')+(end?'L328 75':''),'none',gold,4);
       board+=dot(46,75,16,sea)+label(46,80,'港')+dot(328,75,16,sea)+label(328,80,'湾');
       board+=draw(3,j=>label(15,37+43*j,rows[j],mist,14)+draw(n,k=>{
         const [x,y]=xy(k,j),live=track.length===k&&Math.abs(here-j)<2;
         return dot(x,y,14,track[k]===j?gold:live?cream:'#2a526b')+label(x,y+5,fees[k][j],track[k]===j||live?ink:cream)
       }));
       const actions=rows.map((name,j)=>pick(name+'线 '+(fees[track.length]?.[j]??''),!end&&Math.abs(j-here)<2?()=>{track.push(j);render()}:null));
       actions.push(pick('撤回',track.length?()=>{track.pop();render()}:null),pick('重排',()=>{track.length=0;render()}));
       paint(board,`油耗 ${spent} / ${tank}。从港向右逐列选点，保持航线或换到相邻一行。数字是该点油耗。`,actions,
         spent>tank?'已超出预算，撤回一步或重排航线。':msg,end&&spent<=tank?'抵达月牙湾，余油 '+(tank-spent)+' 格。':'')
     }
     render()
   }
   function salon(){
     const colors=[mist,'#f39c76',gold,'#878ec0'],names=['潮青','柿红','贝黄','藤紫'],parts=['天空','山岬','海面'];
     const goal=shuffle([0,1,2,3]).slice(0,3),now=goal.slice();
     function change(j,n){now[j]=(now[j]+n)%4;if(j<level)now[j+1]=(now[j+1]+n)%4}
     for(let j=0;j<3;j++)change(j,1+rand(3));
     function art(a){
       return box(0,0,144,92,colors[a[0]])+dot(107,25,15,cream)+path('M0 57L27 26L58 55L80 40L144 67V91H0Z',colors[a[1]])+
       path('M0 61Q45 52 72 62T144 57V92H0Z',colors[a[2]])+draw(3,j=>box(12+j*24,67+j*6,32,2,cream,1))+box(47,0,3,92,ink)+box(96,0,3,92,ink)
     }
     function render(){
       const ok=now.every((v,j)=>v===goal[j]);
       const board=at(18,17,art(goal))+at(198,17,art(now))+label(90,133,'馆藏样稿',mist,15)+label(270,133,'展墙试色',gold,15);
       const actions=parts.map((s,j)=>pick(s+' · '+names[now[j]],()=>{change(j,1);render()},now[j]===goal[j]));
       paint(board,'按天空、山岬、海面依次换成 '+goal.map(v=>names[v]).join('、')+'。'+['每次换一种颜色。','换天空时山岬也会变色。','换天空会带动山岬，换山岬会带动海面。'][level],actions,'',ok?'《海与岬》三联画已上墙。':'')
     }
     render()
   }
   function print(){
     const drift=n=>(1+rand(n))*(rand(2)?1:-1),plates=seq(level?2:1,()=>[drift(level+1),drift(level+1)]);let current=0;
     function cross(c){return draw(4,j=>at(34+j%2*292,24+Math.floor(j/2)*102,path('M-8 0H8M0 -8V8','none',c,2)))}
     function render(){
       const [x,y]=plates[current],ok=plates.every(([u,v])=>!u&&!v);
       let board=box(0,0,360,150,cream)+cross(ink)+path('M95 98H267L250 114H121Z M173 15H177V97H173Z',ink)+draw(3,j=>path('M85 '+(119+7*j)+'q13 -6 26 0t26 0t26 0t26 0t26 0t26 0t26 0','none',ink,1.2));
       for(let j of [1-current,current]){
         if(!plates[j])continue;
         const [u,v]=plates[j],c=j?red:sea;
         board+=at(8*u,7*v,(j?dot(229,44,19,c)+path('M182 32L224 92H182Z',c):path('M169 18L108 92H169Z',c))+(j===current&&!ok?cross(c):''))
       }
       function move(dx,dy){return ()=>{plates[current]=[Math.max(-3,Math.min(3,x+dx)),Math.max(-3,Math.min(3,y+dy))];render()}}
       const actions=[pick('← 左',move(-1,0)),pick('右 →',move(1,0)),pick('↑ 上',move(0,-1)),pick('↓ 下',move(0,1))];
       if(plates.length>1)actions.push(pick('换色版',()=>{current=1-current;render()},true));
       const tag=(v,a,b)=>v?(v>0?a:b)+Math.abs(v)+' 格':'已齐';
       paint(board,`${current?'朱红':'海青'}版偏移（${tag(x,'偏右','偏左')}，${tag(y,'偏下','偏上')}）。移动色版，让四角十字对准底稿。${plates.length===2?'两版都需归零。':''}`,actions,'',ok?'揭纸完成，收下一张《起帆》版画。':'')
     }
     render()
   }
   function expo(){
     const n=4+level,names=['灯塔','织帆','船模','摄影','海图','贝雕'].slice(0,n),order=shuffle(seq(n,j=>j)),placed=[];
     const clues=shuffle(seq(n-1,j=>names[order[j]]+'紧邻'+names[order[j+1]]+'左侧'));
     function render(){
       const step=302/n;
       const board=label(180,24,'海流展厅　·　主通道',mist,15)+draw(n,k=>{
         const x=29+k*step,q=placed[k];
         return box(x,37,step-4,69,q===undefined?'#39637c':mist,4)+label(x+step/2-2,62,k+1,q===undefined?cream:ink)+label(x+step/2-2,88,names[q]||'·',ink,15)
       })+path('M31 128H323L312 120M323 128L312 136','none',gold,2);
       const full=placed.length===n,wrong=placed.findIndex((v,j)=>v!==order[j]);
       const actions=names.map((name,j)=>pick(name,placed.includes(j)?null:()=>{placed.push(j);render()}));
       actions.push(pick('撤回',placed.length?()=>{placed.pop();render()}:null),pick('清场',()=>{placed.length=0;render()}));
       paint(board,'从左到右布展。'+clues.join('，')+'。',actions,full&&wrong>=0?'第 '+(wrong+1)+' 展位起需调整。':'',full&&wrong<0?'动线验收通过，海流展厅开馆。':'')
     }
     render()
   }
   function meal(){
     const names=['青花鱼','海苔卷','蒜蓉贝','梅渍藕','鲜虾粥','凉海藻'],prices=seq(6,j=>3+j+rand(3)),tray=[],n=2+level;
     const sample=shuffle(seq(6,j=>j)).slice(0,n);
     const sum=a=>a.reduce((s,j)=>s+prices[j],0),hot=a=>a.filter(j=>!(j%2)).length;
     const food=[
       path('M-24 -3L-12 -7Q-2 -21 24 -3Q2 15 -12 2L-24 6Z',sea)+dot(15,-4,2,ink)+path('M-6 1L-1 -8M1 2L6 -7','none',cream,2),
       draw(3,v=>at(v<2?v*21-10:0,v<2?-10:7,dot(0,0,10,ink)+dot(0,0,7,cream)+dot(0,0,4,red))),
       draw(3,v=>at(v<2?v*21-10:0,v<2?-10:7,dot(0,0,10,gold)+dot(0,0,8,cream)+dot(1,-1,5,'#df8457')+dot(4,1,2,sea))),
       draw(3,v=>at(v<2?v*21-10:0,v<2?-10:7,dot(0,0,10,'#e89684')+draw(5,k=>dot(Math.sin(k*1.257)*5,Math.cos(k*1.257)*5,2,cream)))),
       dot(0,-3,28,cream)+draw(3,v=>at(v<2?v*21-10:0,v<2?-10:7,path('M7 -4C-8 -18 -13 8 6 5','none','#df764e',5)+dot(10,-2,2,sea))),
       draw(5,v=>path('M-15 '+(v*6-14)+'q6 -8 12 -1t18 -3','none',v%2?sea:'#4f744b',4))
     ];
     function render(){
       const w=318/n,ok=tray.length===n&&hot(tray)===hot(sample)&&sum(tray)===sum(sample);
       const board=draw(n,k=>{
         const j=tray[k];
         return at(21+w*(k+.5),65,dot(0,0,37,'#0c2c41')+dot(0,-3,36,j===undefined?'#345c76':cream)+
           (j===undefined?label(0,2,k+1,mist):dot(0,-3,29,'#ebddbc')+food[j]+dot(-7,16,5,'#83af61')+dot(5,-22,5,gold)+label(0,63,names[j],cream,15)))
       });
       const actions=names.map((name,j)=>pick('<span>'+name+'<br><small>'+(j%2?'凉':'热')+' · '+prices[j]+'元</small></span>',()=>{if(tray.includes(j))tray.splice(tray.indexOf(j),1);else if(tray.length<n)tray.push(j);render()},tray.includes(j)));
       paint(board,`客单要 ${n} 道菜，含 ${hot(sample)} 热，共 ${sum(sample)} 元。已配 ${tray.length} 道，${hot(tray)} 热，${sum(tray)} 元。再点一次可撤菜。`,actions,tray.length===n&&!ok?'请换一道菜，核对冷热与金额。':'',ok?'正好 '+sum(tray)+' 元，海风套餐出餐。':'')
     }
     render()
   }
   function flags(){
     const n=3+level,prompt=seq(n,()=>rand(4)),names=['日轮','十字','双浪','斜帆'],answer=[];
     if(prompt.every(q=>q===prompt[0]))prompt[1]=(prompt[1]+1)%4;
     const icons=[box(-25,-20,50,40,cream)+dot(0,0,13,red),box(-25,-20,50,40,sea)+box(-5,-20,10,40,cream)+box(-25,-5,50,10,cream),box(-25,-20,50,40,gold)+box(-25,-13,50,9,ink)+box(-25,4,50,9,ink),box(-25,-20,50,40,red)+path('M-25 -20H25L-25 20Z',cream)];
     function render(show=true){
       const done=answer.length===n,ok=done&&answer.every((q,k)=>q===prompt[k]),line=show?prompt:answer;
       const board=path('M15 34H345','none',mist,1.5)+draw(n,j=>at(180+(j-(n-1)/2)*66,55,box(-28,-29,3,78,cream)+dot(-26.5,-29,4,gold)+(line[j]===undefined?label(0,4,'?',mist):icons[line[j]]+label(0,62,names[line[j]],cream,15))));
       const actions=show?[pick('收旗作答',()=>render(false),true)]:names.map((name,j)=>pick(name,done?null:()=>{answer.push(j);render(false)}));
       if(!show)actions.push(pick('重看',()=>{answer.length=0;render()}));
       paint(board,show?'记住俱乐部从左到右的旗序，收旗后依次升起。':'依次选旗，重现刚才的旗序。',actions,done&&!ok?'旗序不同，点重看再试一次。':'',ok?'船队已收到旗语，接力完成。':'')
     }
     render()
   }
   begin()
 }
})();
 const tasks={harborlab:'排定航线',salon:'三联画配色',press:'套色印刷',expo:'编排展位',shells:'配餐出单',signal:'旗语接力'};
 function lift(b,i){
   Trips.pick(b.title+' · 选层',b.floors.length+' 层　／　'+(i+1)+'F '+b.floors[i]+'　·　顶层有海景露台。',b.floors.map((label,j)=>[
     (j+1)+'F　'+label,j===i?'本层':j===0?'水上骑楼与出入口':j===b.floors.length-1?'临海露台 · '+tasks[b.id]:tasks[b.id],()=>{
       if(i===j)return;
       Lift10.ride({id:b.key,title:b.title,levels:b.levels,from:i+1,to:j+1,x:b.x,z:b.landing,yaw:b.s>0?PI:0,pitch:-.044,depth:1.76,half:1.07,clearance:6.25,slack:1.36})
     },i===j
   ]))
 }
 function slabBox(body,w,d,lo,hi){
   body(0,0,w,d-5,lo,hi,'slab');
   for(let s of both)for(let k=0;k<4;k++){
     const a=(k+.5)*.625;
     body(0,s*(d/2-2.5+a),w-5+2*sqrt(6.25-a*a),.626,lo,hi,'slab')
   }
 }
 function roomSolid(b,i){
   return (x,z,w,d,y,t,k,a=0)=>solid(b.x+b.s*x,b.z+b.s*z,w,d,b.levels[i]+y,b.levels[i]+t,k,a)
 }
 function touch(b,i,x,z,name,fn,range,weight){
   const y=b.levels[i],ax=b.x+b.s*x,az=b.z+b.s*z;
   const e=R8.action(ax,y,az,range,name,fn,()=>abs(P.y-y)<.88,weight);
   actions.push(e);return e
 }
 function readyLevel(b,i){
   const y=b.levels[i],w=b.w,d=b.d/2,D=b.h-.34,u=b.s,v=d-2.34,body=roomSolid(b,i);
   const door=i===0||i===b.floors.length-1;
   if(i)slabBox(body,w,b.d,-.45,0);
   body(0,-d+1.12,4.13,2.44,0,b.h,'wharfLift');
   if(door){
     body(0,d,3.46,.29,2.87,b.h,'lintel');
     for(let j of both)body(j*1.65,d,.22,.44,0,2.91,'jamb')
   }
   furnishWharf(b,i,dryModel,body,zero);
   const service=touch(b,i,-2,0,tasks[b.id]+' · '+b.floors[i],()=>playWharf(b,i),2.25,.56);
   const elevator=touch(b,i,0,-v+1.76,b.title+' · 电梯',()=>lift(b,i),1.915,.87);
   // Keep the order puzzle on the left. The separate chilled counter
   // faces the central aisle, with one item on each existing tray.
   if(b.id==='shells'){
     const id='wharfShellsF'+(i+1),X=(w*.5-1.16+2.6)*.5;
     const keys=[['fish','berry','milk'],['juice','meal','water'],['coffee','cake','tea']][i];
     partial9.shopfront?.register({id,name:b.title+' · '+b.floors[i],x:b.x+b.s*X,y,z:b.z,a:-b.s*PI/2,
       goods:keys.map((key,k)=>({key,x:(k-1)*1.095,y:1.066,z:.09,tagZ:.35}))});
     touch(b,i,X-1.796,0,'挑选 · '+b.floors[i],()=>partial9.shopfront?.browse(id),2.18,.57)
   }
   b.stops.push({service,elevator})
 }
 // Only instantiate (and label) the floors being inspected. All physical
 // geometry was already registered by readyLevel before the physics pass.
 const liveRooms=new Map();
 function room(b,i){
   const k=b.key+i;
   const held=liveRooms.get(k);
   if(held){liveRooms.delete(k);liveRooms.set(k,held);held.visible=true;return held}
   const g=group(b.floors[i],b.near,0,b.h*i,0),m=model(g,false),w=b.w/2,d=b.d/2,H=b.h-.45,v=-d+2.34;
   liveRooms.set(k,g);
   const tag=(x,y,z,width,a,text,sub)=>{
     m.panel(x,y,z,width,.243*width,.055,ink,plain,0,[0,a,0]);
     const tx=R8.canvasTexture(544,132,(p,W,H)=>{
       p.fillStyle='#163548';p.fillRect(0,0,W,H);p.fillStyle='#faf4df';p.textAlign='center';
       p.font='600 54px "PingFang SC",sans-serif';p.fillText(text,W/2,66,W-20);
       p.fillStyle='#9fdde1';p.font='500 26px "Avenir Next","PingFang SC",sans-serif';p.fillText(sub,W/2,110,W-16)
     },text);
     R8.printOn(g,tx,x+.031*sin(a),y,z+.031*cos(a),width,width*.243,a)
   };
   if(i)round(m,0,-.45,0,b.w,b.d,.45,2.5,i%3?0xd8d4c8:0xc0cdce,floorMat,3);
   else round(m,0,-.021,0,b.w,b.d,.035,2.5,0xd6d6cd,floorMat,3);
   round(m,0,H-.014,0,b.w,b.d,.012,2.5,pearl,floorMat,3);
   for(let [a,c] of b.panes){
     span(m,a,c,.147,H-.19,0x72acc1,lowE);
     const len=hypot(a[0]-c[0],a[1]-c[1]);
     let N=Math.ceil(len/2.52);
     for(let j=0;j<N;j++){
       const x=L(a[0],c[0],j/N),z=L(a[1],c[1],j/N);
       m.panel(x,H/2,z,.066,H,.066,deep)
     }
   }
   if(i>0&&i+1<b.floors.length)span(m,[1.66,d],[-1.66,d],.15,H-.15,0x73adc0,lowE);
   const wall=0x395468;
   m.panel(0,H/2,v,4.1,H,.077,wall,walnut);
   for(let s of both){
     m.panel(.523*s,1.24,v+.064,1.03,2.48,.052,0xa3b6bf,bronze);
     m.panel(1.108*s,1.267,v+.107,.124,2.534,.162,0x233948);
     m.panel(1.09*s,1.267,v+.207,.021,2.534,.025,led,lit);
     m.panel(1.462*s,1.217,v+.088,.174,.491,.069,ink);
     m.panel(1.462*s,1.25,v+.138,.097,.048,.045,ice,lit);
     m.panel(1.462*s,1.145,v+.138,.097,.048,.045,gold,lit);
     for(let j=0;j<4;j++)m.panel(s*(1.718+.081*j),H/2,v+.069,.036,H,.093,gold,bronze);
     m.panel(1.335*s,.024,-.08,.021,.007,b.d-5.04,gold,bronze);
     m.panel(1.81*s,H-.057,.05,.073,.031,b.d-5.72,led,lit)
   }
   m.panel(0,2.54,v+.132,2.33,.093,.163,ink);
   tag(0,3.052,v+.072,3,0,(i+1)+'F　'+b.floors[i],b.en+'    /    LIFT');
   furnishWharf(b,i,m,zero,tag);
   m.end();
   for(let o of g.children)if(o.material===floorMat)o.castShadow=true;
   while(liveRooms.size>9){
     let stale=[...liveRooms].find(([key,o])=>!o.visible);if(!stale)break;
     let [key,o]=stale;liveRooms.delete(key);o.removeFromParent();
     o.traverse(a=>{if(!a.isMesh)return;a.geometry.dispose();if(a.material.map?.isCanvasTexture){a.material.map.dispose();a.material.dispose()}})
   }
   return g
 }
 function portal(b,m,i){
   const z=b.d/2,y=b.h*i,H=b.h,top=!!i;
   for(let s of both){
     m.panel(s*1.647,y+1.486,z,.202,2.972,.414,gold,brushed);
     m.panel(s*1.48,y+1.433,z+.131,.055,2.866,.19,deep);
     m.panel(s*1.686,y+1.514,z+.224,.043,2.783,.049,led,lit);
     // Glazed bypass leaves in the fully retracted position.
     m.panel(s*2.337,y+1.404,z+.124,1.39,2.785,.024,0x7eafbc,lowE);
     for(let k of both)m.panel(s*2.337,y+1.404+k*1.348,z+.132,1.391,.065,.057,deep);
     m.panel(s*1.778,y+1.15,z+.214,.045,.69,.067,pearl,brushed);
     m.panel(s*2.26,y+1.48,z+.158,1.18,.034,.017,ice)
   }
   m.panel(0,y+2.914,z,3.457,.128,.417,slate);
   m.panel(0,y+2.965+(H-3.33)/2,z,3.35,H-3.33,.16,ink);
   if(top){
     const t=3.06,Y=y+1.14;
     m.panel(0,y-.195,z+t/2,10.02,.39,t,pearl);
     m.panel(0,y-.172,z+t+.012,9.916,.06,.062,ice,lit);
     solid(b.x,b.z+b.s*(z+t/2),10.02,t,F+y-.39,F+y,'slab');
     for(let s of both){
       solid(b.x+s*4.9,b.z+b.s*(z+t/2),.115,t,F+y,F+Y,'rail');
       m.panel(s*4.9,y+.565,z+t/2,.028,1.13,t,ice,lowE);
       m.panel(s*4.9,Y,z+t/2,.103,.072,t,deep)
     }
     solid(b.x,b.z+b.s*(z+t-.06),9.905,.101,F+y,F+Y,'rail');
     m.panel(0,y+.56,z+t-.06,9.827,1.13,.035,ice,lowE);
     m.panel(0,Y,z+t-.06,9.938,.08,.119,deep);
     for(let j=-3;j<=3;j++)m.panel(j*1.635,y+.553,z+t-.06,.051,1.121,.066,slate);
     return
   }
   const w=b.w*.69,h=b.h-.554;
   round(m,0,h,z+1.268,w,4.46,.261,1.27,pearl,plain,4);
   round(m,0,h-.111,z+1.243,w-.37,4.209,.111,1.235,wood,walnut,4);
   for(let s of both){
     let x=s*(w/2-1.45);
     m.disc(x,h/2,z+2.449,.189,h,steel,brushed,10);
     m.disc(x,.128,z+2.449,.311,.256,deep,plain,12);
     m.disc(x,h-.345,z+2.449,.224,.146,gold,brushed,12);
     for(let j=0;j<3;j++)m.panel(s*(3.82+.337*j),h-.125,z+1.47,.093,.04,2.732,led,lit);
     solid(b.x+x,b.z+b.s*(z+2.449),.518,.518,F,F+h,'colonnade');
   }
   m.panel(0,3.211,z+3.163,6.14,1.083,.181,deep);
   m.panel(0,2.671,z+3.19,6.11,.03,.178,led,lit);
   letters(b.near,0,3.214,z+3.267,b.title,b.en,4.872);
   solid(b.x,b.z+b.s*(z+3.163),6.14,.181,F+2.65,F+3.758,'lintel');
   solid(b.x,b.z+b.s*(z+1.268),w,4.46,F+h-.135,F+h+.261,'roof')
 }
 function venue(id,title,en,x,z,w,d,h,s,col,desc){
   const floors=wharfUses[id],n=floors.length,H=n*h,r=2.5,key='portW'+id,
     levels=floors.map((_,i)=>F+i*h),shell=group(title,root,x,F,z,s===1?0:PI),
     near=group(title+' · 门廊',shell),far=group(title+' · 海天线',shell),
     facade=group(title+' · 幕墙',shell),m=model(near),low=model(far,false),coat=model(facade,false);
   const b={id,title,en,key,x,z,w,d,h,s,col,floors,levels,H,shell,near,far,facade,stops:[],panes:[],landing:z+s*(-d/2+4.1)};
   buildings.push(b);
   const A=w/2,B=d/2,top=H-h,curve=shape(0,0,w,d,r,3),tint=new T.Color().setRGB(h/6,hash(w*10,x),.7);
   const skinBody=roomSolid(b,0);
   function pane(a,c,opaque=false){
     let u=a[0],v=a[1],U=c[0],V=c[1];
     const len=hypot(U-u,V-v),t=Math.atan2(v-V,U-u);
     lineBody(skinBody,a,c,opaque?.31:.128,0,H,opaque?'wall':'wharfGlass');
     if(opaque){
       coat.panel((u+U)/2,H/2,(v+V)/2,len+.025,H,.307,col,plain,0,[0,t,0]);
       for(let j of both)m.panel((u+U)/2+j*cos(t)*len*.416,H/2,(v+V)/2-j*sin(t)*len*.416,.072,H,.346,gold,brushed,0,[0,t,0])
     }else{
       b.panes.push([a,c]);span(coat,a,c,0,H,tint,skin)
     }
   }
   sides(curve,(a,c,k)=>{
     if(k===3){
       for(let j of both){
         const q=A-r-1.15;
         pane([j*(A-r),B],[j*q,B],true);
         pane([j*q,B],[j*1.66,B])
       }
       span(coat,[1.66,B],[-1.66,B],h,top-h,tint,skin);
       skinBody(0,B,3.325,.124,h,top,'wharfGlass')
     }else if(k===11){
       pane(a,[-2.118,-B]);pane([-2.118,-B],[2.118,-B],true);pane([2.118,-B],c)
     }else if(k===7||k===15){
       let sign=Math.sign(a[0]),q=B-r;
       pane(a,[sign*A,-1.021*sign]);
       pane([sign*A,-1.021*sign],[sign*A,1.021*sign],true);
       pane([sign*A,1.021*sign],c)
     }else pane(a,c)
   });
   m.panel(0,H/2,-B+1.12,4.13,H,2.44,deep);
   // The full flight of slabs is solid even if the skin is culled.
   for(let i=0;i<n;i++)readyLevel(b,i);
   slabBox(skinBody,w,d,H-.45,H);
   round(coat,0,H-.45,0,w,d,.45,r,steel,plain,3);
   // Recessed sill and structural spandrel behind the vertical blades.
   for(let i=1;i<n;i++)band(m,b,i*h-.353,.413,.042,(i%3?deep:slate));
   const unit=shape(0,0,w+.13,d+.13,r+.065,3);
   sides(unit,([u,v],[U,V],k)=>{
     const count=Math.ceil(hypot(U-u,V-v)/2.42);
     if(k%4!==3)return;
     for(let j=0;j<count;j++){
       let a=L(u,U,j/count),q=L(v,V,j/count);
       if(q>B&&abs(a)<1.93)continue;
       m.panel(a,H/2,q,.105,H,.121,steel)
     }
   });
   portal(b,m,0);portal(b,m,n-1);
   // Recessed entry, balcony and deep canopy stay readable in the horizon pass.
   low.panel(0,h/2,B-.154,3.34,h,.279,ink);
   low.panel(0,top+h/2,B-.154,3.34,h,.277,slate);
   low.panel(0,top-.191,B+1.53,10.02,.38,3.06,pearl);
   low.panel(0,h-.487,B+1.268,w*.69,.311,4.46,pearl);
   for(let j of both){
     low.panel(j*(w*.345-1.45),h*.5,B+2.449,.311,h,.313,steel);
     for(let i=0;i<n;i+=n>10?4:2)for(let q=-2;q<=2;q++){
       Skyline9.lamp(x+q*w*.183,F+(i+.68)*h,z+j*(B+.289),.498,.47,.914)
     }
     Skyline9.lamp(x+2.68*j,F+3.016,z+s*(B+3.29),.849,.31,1.42)
   }
   architectureStyle(b,m,false);architectureStyle(b,low,true);
   m.end();low.end();coat.end();near.visible=false;
   const outside=z+s*(B+5.36),yaw=s>0?0:PI;
   Trips.point(key,title,x,F,outside,yaw,.022,desc,3.11);
   targets[key]={x,y:F,z:outside,yaw,pitch:.022};
   return b
 }
 // Different sections share the same glazing vocabulary. The masonry returns
 // of the curtain wall carry the screens, fins and roof lanterns.
 function architectureStyle(b,m,far){
   const {id,h,H,col}=b,A=b.w/2,B=b.d/2,N=b.floors.length,M=far?1:3;
   const trim=(y,t,r,c,f=0,l=false)=>eave(m,b,y,t,r,c,f,l&&!far,M);
   const rib=(a,c,w,d,tint,material=plain)=>{
     let p=new V(...a),q=new V(...c),v=q.clone().sub(p),mid=p.addScaledVector(v,.5);
     m.primitive(boxG,...mid.toArray(),w,v.length(),d,tint,material,new T.Quaternion().setFromUnitVectors(Y,v.normalize()))
   };
   const roof=(x,z,w,d,base,t,c)=>{
     m.panel(x,H+base+t/2,z,w,t,d,c);
     if(!far)roomSolid(b,0)(x,z,w,d,H+base,H+base+t,'roof')
   };
   if(id==='harborlab'){
     // Paired white keels rising into a split crown. A continuous dark reveal
     // separates each pair from its champagne-coloured inner edge.
     for(let j of both){
       for(let u of both){
         const p=t=>[j*(A+.31+.36*sin(t*PI*2)),t*H,u*(B-2.77-4.62*t+1.67*sin(t*PI*2+j*.7))];
         for(let k=0,n=far?6:16;k<n;k++){
           let a=p(k/n),q=p((k+1)/n);
           rib(a,q,.846,1.156,pearl);
           if(!far)for(let s of both)rib([a[0]+.415*j,a[1],a[2]+.51*s],[q[0]+.415*j,q[1],q[2]+.51*s],.106,.119,s>0?gold:ice,s>0?brushed:lit)
         }
         const a=p(1),v=[j*(A-.36),H+7.22+j*2.5,u*2.972];rib(a,v,.708,1.199,pearl);
         if(!far){
           roomSolid(b,0)(a[0],a[2],1.32,1.23,0,H,'fin');
           roomSolid(b,0)(j*A,(a[2]+v[2])*.5,1.42,1.23+abs(a[2]-v[2]),H,v[1],'roof')
         }
       }
       const peak=H+7.22+j*2.5;
       m.panel(j*(A-.37),peak,0,.725,.62,7.12,pearl);
       for(let i=-2;i<=2;i++){
         m.panel(j*(A-.38),(H+peak)/2,i*1.12,.36,peak-H,.203,steel);
         if(!far)m.panel(j*(A-.173),(H+peak)/2,i*1.12,.047,peak-H,.086,ice,lit)
       }
       if(!far)roomSolid(b,0)(j*(A-.38),0,.99,7.14,H,peak+.31,'roof');
       for(let s of both){
         const end=[s*(A-.46),H+7.16+s*2.5,j*3.11];
         rib([s*(A-2.48),H-.12,j*(B-.26)],end,.586,.724,pearl);
         if(!far)rib([s*(A-2.48),H,j*(B-.26)],[-s*(A-2.48),H-.012,j*(B-.26)],.24,.13,ice,lit)
       }
     }
     for(let i=0;i<=N;i+=8)trim(i===0?h-.32:i*h-.39,i===N?.76:.55,1.19,pearl,0,true);
     if(!far)for(let x of [-8,-6.6,6.6,8])for(let j of both){
       m.panel(x,H/2,j*(B+.214),.211,H,.448,0x96b9c7);
       m.panel(x,H/2,j*(B+.451),.035,H,.039,ice,lit)
     }
     roof(0,0,17.8,9.3,0,2.89,slate);roof(0,.1,13.71,6.58,2.89,1.865,deep);
     for(let s of both){
       roof(5.19*s,1.1,.151,.151,4.755,s<0?6.695:11.88,steel);
       m.disc(5.19*s,H+(s<0?11.41:16.66),1.1,.17,.259,0xff6846,far?plain:lit,6)
     }
   }else if(id==='salon'){
     // Stacked scallops with a continuous curved ceramic sunshade.
     for(let i=1;i<=N;i++){
       const f=(x,z)=>.479*sin(x*.213+i*.972)+.271*cos(z*.223+i*1.273);
       trim(h*i-.424,.668,1.163+.375*cos(i*1.709),pearl,f,true)
     }
     for(let j of both){
       for(let i=-3;i<=3;i++){
         const x=i*3.396,l=H+1.624+1.279*cos(.221*x),u=x+j*1.199;
         rib([x,H-.13,j*(B-1.6)],[u,l,0],.353,.352,pearl);
         if(i<3){
           const v=x+3.396,n=H+1.624+1.279*cos(.221*v);
           m.face([x,H,j*(B-1.62)],[v,H,j*(B-1.62)],[v+j*1.199,n,0],[u,l,0],i%2?0xa5c4d0:0xc3d5de)
         }
       }
       if(!far)for(let k=-6;k<=6;k++){
         const z=k*1.116;
         rib([j*(A+.342),.02,z],[j*(A+.361),H,z-1.45],.446,.164,k%3===0?gold:pearl);
         roomSolid(b,0)(j*(A+.36),z,.436,.24,0,2.9,'fin')
       }
     }
     if(!far)roomSolid(b,0)(0,0,21.4,b.d-2.94,H,H+2.9,'roof')
   }else if(id==='press'){
     // Clear north lights over a working print hall, with copper soffits.
     for(let j=1;j<=N;j++)trim(h*j-.39,.484,j===N?1.04:.506,j===2?copper:pearl,0,j===N);
     for(let i=-2;i<=2;i++){
       const z=i*3.07,t=H+1.53;
       m.face([-A+.96,H,z-1.535],[A-.96,H,z-1.535],[A-.96,t,z+.9],[-A+.96,t,z+.9],pearl);
       m.face([-A+.96,t,z+.9],[A-.96,t,z+.9],[A-.96,H,z+1.535],[-A+.96,H,z+1.535],slate);
       for(let s of both){
         const x=s*(A-.96);
         m.face([x,H,z-1.535],[x,t,z+.9],[x,H,z+1.535],[x,H,z+1.535],steel);
         if(!far)for(let j of both){
           let u=s*(A+.171),q=z+j*.58;
           m.panel(u,H/2,q,.386,H,.128,copper,brushed,0,[0,.37,0]);
           roomSolid(b,0)(u,q,.386,.128,0,H,'fin',.37)
         }
       }
     }
     if(!far)roomSolid(b,0)(0,0,b.w-1.92,15.35,H,H+1.53,'roof')
   }else if(id==='expo'){
     for(let i=0;i<3;i++){
       const y=i*3*h;
       trim(y+3*h-.67,.696,1.44+i*.27,pearl,0,true);
       for(let j of both){
         for(let s of both){
           let x=j*(A+.489);
           rib([x,y,s*7.58],[x,y+3*h,0],.448,.446,pearl);
           rib([s*(A-2.47),y,j*(B+.43)],[s*5.25,y+3*h,j*(B+.43)],.382,.414,pearl);
           if(!far&&i===0){
             roomSolid(b,0)(x,s*7.1,.47,1.48,0,2.6,'fin');
             roomSolid(b,0)(s*(A-3.02),j*(B+.43),1.54,.44,0,2.6,'fin')
           }
         }
       }
     }
     roof(0,0,b.w-7.33,b.d-7.96,0,1.418,slate);
     for(let s of both)for(let j=0;j<5;j++){
       let y=H+1.418;
       m.panel((j-2)*3.74,y+.48,s*3.101,3.579,.135,5.581,0x274550,plain,0,[.147,0,0])
     }
     if(!far)roomSolid(b,0)(0,0,18.724,11.84,H+1.418,H+2.376,'roof')
   }else if(id==='signal'){
     for(let i=1;i<=N;i++)trim(h*i-.375,.382,.65+.13*i,pearl,0,i%3===0);
     roof(-2,0,.256,.256,0,11.229,steel);roof(2.78,1.192,.181,.181,0,7.382,steel);
     for(let j of both){
       let a=[-2,H+10.8,0],c=[j*(A-1.296),H+.161,0];rib(a,c,.065,.065,pearl);
       for(let i=1;i<=7;i++){
         let f=i/8,x=L(a[0],c[0],f),y=L(a[1],c[1],f);
         m.face([x,y,0],[x+.651,y-.241,.179],[x+.753,y-.696,.217],[x,y-.601,.031],[0xf1b554,0xe7edea,0xbd4b3a,teal][i%4])
       }
       rib([j*(A+.425),0,-B+2.51],[j*(A+.425),H,B-2.816],.514,.624,pearl);
       if(!far)roomSolid(b,0)(j*(A+.424),-B+3,.55,1.61,0,2.75,'fin')
     }
     trim(H+.477,.188,1.716,steel,(x,z)=>z*.066,true)
   }else{
     const wave=(x,z)=>.661+.125*abs(x)+.391*cos(.326*z);
     for(let i=1;i<=N;i++)trim(i*h-.41,.484,1.35,i%2?pearl:copper,(x,z)=>.457*sin(x*.217+i),true);
     // Twin folded wings over the dining room.
     for(let j of both)for(let k=0;k<8;k++){
       let x=j*k*(A+1.26)/8,u=j*(k+1)*(A+1.26)/8;
       const p=(v,z)=>[v,H+wave(v,z)+.485*sin(PI*abs(v)/(A+1.26)),z];
       for(let r=0;r<5;r++){
         let z=(B+1.197)*(2*r/5-1),v=z+(B+1.197)*.4;
         m.face(p(x,z),p(u,z),p(u,v),p(x,v),k%3===1?steel:pearl);
         if(!far)rib(p(u,z),p(u,v),.104,.143,copper)
       }
     }
     if(!far)roomSolid(b,0)(0,0,b.w+2.52,b.d+2.394,H+.26,H+2.944,'roof');
     for(let j of both)for(let i=-3;i<=3;i++){
       m.panel(j*(A+.342),H*.5,1.84*i,.624,H,.16,wood);
       if(!far)roomSolid(b,0)(j*(A+.342),1.84*i,.624,.16,0,H,'fin')
     }
   }
 }
 // A tiling of disjoint slabs. Compute the external boundary so that rail
 // breaks coincide exactly with bridge landings, rather than hiding fences.
 const west=[
   [-125,-27,-186,-172],[-125,-88,-215,-186],[-88,-82,-254.65,-186,1],
   [-68,-27,-215,-186],[-115,-71,-172,-141],[-76.1,-71.9,-141,-128.1,1],
   [-76.1,-69,-128.1,-123.9,1],[-62,-40,-172,-163]
 ];
 const east=[
   [44,111,-184,-171],[44,111,-216,-184],[81.62,85.18,-254.81,-216,1],
   [73,106,-171,-142],[54,73,-171,-156],[67.94,72.06,-156,-79.6,1]
 ];
 const paths=[west,east],green=landscapeGroup('港南 · 夹竹桃与海枣');
 function perimeter(rects,fn){
   for(let [l,r,a,b] of rects)for(let vertical of [true,false])for(let s of both){
     const [q0,q1]=vertical?[a,b]:[l,r],x=vertical?s<0?l:r:s<0?a:b;
     let pieces=[[q0,q1]];
     for(let [L,U,A,B] of rects){
       if(abs((vertical?s<0?U:L:s<0?B:A)-x)>.001)continue;
       const [u,v]=vertical?[A,B]:[L,U];
       pieces=pieces.flatMap(([p,q])=>q<=u||p>=v?[[p,q]]:[[p,min(u,q)],[max(p,v),q]].filter(([w,h])=>h-w>.002))
     }
     for(let [p,q] of pieces){
       if(!vertical&&[-254.65,-254.81,-79.6].includes(x)||vertical&&x===-69)continue;
       if(vertical&&q===-79.6)q=-81.38;
       const u=x-.086*s;
       fn(vertical?[u,p]:[p,u],vertical?[u,q]:[q,u],vertical)
     }
   }
 }
 function garden(m,x,z,h,n){
   const a=n*2.399,k=n%2,r=1.16;
   m.disc(x,F+.233,z,r,.466,pearl,plain,12);
   m.disc(x,F+.525,z,r+.055,.152,0xb58c67,ipe,12);
   m.disc(x,F+.612,z,r-.168,.052,0x483128,plain,12);
   solid(x,z,2.224,2.224,F,F+.648,'planter');
   const t=new T.Matrix4().makeRotationY(a).scale(new V(h,h,h)).setPosition(x,F+.471,z);
   green.add(palms[k],leaf,t,0xf1f9d4,22,190);
   green.add(pinnate[k],archipelagoPlants.solidLeaf,t,0xf4fddc,0,22);
   const {lean,h:H,sw}=palms[k].userData.trunk;
   let tip=f=>new V(lean*f*f,H*f,sw*sin(f*PI)).applyMatrix4(t),p=tip(0);
   for(let i=1;i<=6;i++){
     const q=tip(i/6),r=h*(.054-.0035*i);
     solid((p.x+q.x)/2,(p.z+q.z)/2,r+abs(p.x-q.x),r+abs(p.z-q.z),p.y,q.y,'trunk');p=q
   }
   canopyAt(p.x,p.z,h*.379,p.y-h*.238,p.y+h*.266);
   for(let i=0;i<5;i++){
     let f=i*2.4+a,X=x+.65*sin(f),Z=z+.65*cos(f),s=.478+.281*hash(i,n);
     const mat=new T.Matrix4().makeRotationY(f).scale(new V(s,s*.86,s)).setPosition(X,F+.596,Z);
     green.add(archipelagoPlants.shrubs[i%2],archipelagoPlants.shrub,mat,i%2?0xc8e9a7:0xf4ffd4,0,61,false)
   }
 }
 function seat(m,x,z,face){
   for(let s of both){
     m.panel(x+1.025*s,F+.234,z,.119,.47,.629,deep);
     m.panel(x+1.025*s,F+.618,z-face*.259,.118,.718,.135,deep)
   }
   for(let i=-2;i<=2;i++)m.panel(x,F+.485,z+i*.128,2.52,.083,.114,wood,ipe);
   for(let i=0;i<3;i++)m.panel(x,F+.683+.143*i,z-face*.321,2.51,.128,.068,wood,ipe);
   solid(x,z,2.52,.725,F,F+1.03,'bench')
 }
 function lantern(m,x,z){
   Skyline9.lamp(x,F+3.411,z,.85,.21,1.31);
   m.disc(x,F+1.873,z,.067,3.746,deep,plain,7);
   m.disc(x,F+.135,z,.161,.27,slate,plain,8);
   m.disc(x,F+3.411,z,.198,.611,led,lit,9);
   m.disc(x,F+3.726,z,.352,.105,deep,plain,9);
   m.disc(x,F+3.101,z,.243,.12,copper,plain,9);
   solid(x,z,.204,.204,F,F+3.79,'lamp')
 }
 function arcade(m,x,z,w){
   const N=Math.ceil(w/4.6),a=x-w/2;
   for(let i=0;i<=N;i++)for(let j of both){
     const u=a+i*w/N,v=z+1.75*j;
     m.panel(u,F+1.84,v,.116,3.68,.147,deep);
     m.panel(u,F+3.626,z,.175,.225,4.33,slate);
     solid(u,v,.154,.173,F,F+3.706,'colonnade')
   }
   for(let j of both){
     m.panel(x,F+3.625,z+1.83*j,w+.88,.214,.191,slate);
     m.panel(x,F+3.5,z+j*1.794,w+.84,.028,.078,led,lit)
   }
   for(let i=0;i<=N*8;i++)m.panel(a-.43+(w+.86)*i/(8*N),F+3.788,z,.229,.167,4.11,wood,ipe);
   solid(x,z,w+.88,4.33,F+3.489,F+3.879,'roof')
 }
 function tideMark(m,x,z,east){
   // Nested elliptical fins over a polished tidal dial.
   m.disc(x,F+.107,z,1.731,.214,deep,plain,24);
   m.disc(x,F+.259,z,1.572,.113,steel,brushed,24);
   m.disc(x,F+.312,z,1.366,.047,teal,plain,20);
   for(let s of [-1,0,1]){
     const a=s*.82+(east?1.672:.36);
     let last;
     for(let i=0;i<=28;i++){
       let t=TAU*i/28,r=sin(t)*1.161,f=.651*(1-cos(t)),p=[x+cos(a)*r+sin(a)*(.656*s+.526*f),F+.289+(1-cos(t))*(2.568-.46*abs(s)),z-sin(a)*r+cos(a)*(.656*s+.526*f)];
       if(last)m.pole(last,p,.117,s?ice:gold,brushed,5);
       last=p
     }
   }
   solid(x,z,3.074,3.074,F,F+5.52,'sculpture')
 }
 function parasol(m,x,z,shade){
   const c=shade?0x307d91:0xcf7556;
   m.disc(x,F+1.465,z,.061,2.93,deep,plain,7);
   m.disc(x,F+.073,z,.313,.145,deep,plain,9);
   m.disc(x,F+.788,z,.714,.108,wood,ipe,15);
   m.disc(x,F+.685,z,.372,.108,slate,plain,9);
   solid(x,z,1.36,1.36,F,F+.863,'table');
   solid(x,z,.136,.136,F,F+2.93,'post');
   const edge=(a,h=2.479)=>[x+2.121*sin(a),F+h,z+2.121*cos(a)];
   for(let i=0;i<12;i++){
     let a=i*TAU/12,u=(i+1)*TAU/12,p=edge(a),q=edge(u),tip=[x,F+3.135,z],col=i%2?pearl:c;
     m.face(p,q,tip,tip,col);
     m.face(p,edge(a,2.29),edge(u,2.29),q,col);
     m.pole([x,F+2.71,z],p,.021,deep,plain,4)
   }
   solid(x,z,3.99,3.99,F+2.29,F+3.13,'roof');
   for(let j of both){
     const a=x+j*1.145;
     m.panel(a,F+.464,z,.594,.137,.676,c);
     m.panel(a+.264*j,F+.728,z,.084,.494,.652,slate);
     for(let k of both)m.panel(a,F+.208,z+k*.252,.49,.421,.06,wood,ipe);
     solid(a,z,.619,.681,F,F+.979,'chair');
     m.disc(x+j*.51,F+.931,z,.084,.169,pearl,plain,7)
   }
   Skyline9.lamp(x,F+2.565,z,.88,.166,1.43)
 }
 function pier(rects,ix){
   const g=group(ix?'东埠 · 帆影栈桥':'西埠 · 蓝岬栈桥',root),
     near=group('水岸细部',g),mid=group('平台与排架',g),low=group('海堤',g),
     m=model(mid),f=model(near,false),l=model(low,false);
   piers.push({g,near,mid,low,x:ix?77:-77});
   for(let [x,u,z,v,t] of rects){
     const w=u-x,d=v-z,X=(x+u)/2,Z=(z+v)/2;
     m.panel(X,F-.334,Z,w,.532,d,deep);
     m.panel(X,F-.049,Z,w,.098,d,t?0xc99661:0xd5d7d5,t?ipe:tile);
     l.panel(X,F-.354,Z,w,.707,d,steel);
     solid(X,Z,w,d,F-.601,F,'slab');
     const n=Math.ceil(w/10.6),k=Math.ceil(d/10.6);
     for(let i=0;i<n;i++)for(let j=0;j<k;j++){
       let a=x+(i+.5)*w/n,b=z+(j+.5)*d/k,r=t?.289:.456;
       m.disc(a,-.146,b,r,3.323,slate,plain,8);
       m.panel(a,1.186,b,min(4,w-.13),.421,min(d-.13,1.231),ink);
       solid(a,b,2*r,2*r,-1.81,1.441,'pier');
       solid(a,b,min(4,w-.13),min(d-.13,1.231),.975,1.397,'beam')
     }
     if(t&&d>10){
       for(let j of both){
         m.panel(X+j*(w*.5-.24),F+.007,Z,.109,.014,d,slate);
         m.panel(X+j*(w*.5-.153),F+.012,Z,.021,.012,d,ice,lit)
       }
       for(let p=0;p<Math.floor((d-7)/15);p++){
         const a=X+(p%2?-1:1)*(w*.5-.181),b=z+6+p*15;
         lantern(f,a,b)
       }
     }
   }
   perimeter(rects,(a,b,vertical)=>{
     let length=hypot(a[0]-b[0],a[1]-b[1]),N=Math.ceil(length/3.192),p=(f,y)=>[L(a[0],b[0],f),F+y,L(a[1],b[1],f)];
     lineBody(solid,a,b,.114,F-.054,F+1.14,'rail');
     const bar=(o,y,h,d,c,mat=plain)=>o.panel(...p(.5,y),vertical?d:length,h,vertical?length:d,c,mat);
     bar(m,-.189,.163,.235,pearl);bar(m,-.303,.038,.235,ice,lit);
     bar(m,1.111,.069,.098,deep);bar(f,1.158,.048,.097,wood,ipe);
     for(let i=0;i<=N;i++){
       m.panel(...p(i/N,.568),.065,1.135,.065,deep);
       f.panel(...p(i/N,.085),.127,.17,.127,slate)
     }
     for(let j=1;j<=4;j++)bar(f,.22*j,.016,.016,steel)
   });
   const pathZ=ix?-177.9:-178.6,x=ix?77.5:-76,w=ix?65:94;
   m.panel(x,F+.009,pathZ,w,.018,5.45,0x92aabb,tile);
   for(let s of both){
     m.panel(x,F+.021,pathZ+s*2.714,w,.017,.138,ink);
     m.panel(x,F+.021,pathZ+s*2.853,w,.018,.065,gold);
     for(let i=0;i<Math.floor(w/4);i++)f.panel(x-w/2+2+i*4,F+.034,pathZ+s*2.698,.609,.011,.058,led,lit)
   }
   const gardens=ix?[[47,-212],[80,-211],[108,-208],[46.7,-185.4],[77.8,-185],[107,-184],[56,-168],[78,-168.9],[102,-167],[104,-145],[61,-159]]:[
     [-121,-212],[-91,-212],[-64,-212],[-31,-211],[-121,-184],[-94,-184],[-77,-184],[-63,-184],[-32,-184],[-112,-169],[-82,-170],[-112,-145],[-54,-165],[-42,-165]
   ];
   gardens.forEach(([x,z],j)=>garden(m,x,z,5.81+2.18*hash(j,99),j+23*ix));
   for(let [x,z,j] of ix?[[50.3,-185,1],[74,-184.9,1],[60,-168,-1],[99,-169,-1],[62,-159,1]]:[[-118,-184,1],[-91,-184,1],[-60,-184,1],[-35,-184,1],[-109,-169,-1],[-49,-165,-1]])seat(f,x,z,j);
   for(let [x,z] of ix?[[46,-182],[71,-182],[108,-182],[57,-173],[79,-173],[99,-173],[69,-159]]:[[-122,-182.9],[-98,-183],[-80,-183],[-57,-183],[-30,-183],[-111,-174],[-89,-174],[-66,-174],[-40,-174]])lantern(m,x,z);
   if(ix){tideMark(m,65,-164,true);arcade(m,81.89,-188.6,8.11)}
   else{tideMark(m,-57,-167,false);arcade(m,-72,-185.55,14.3)}
   const cafes=ix?[[47.03,-191.8],[75.65,-151],[81.07,-144.55],[97.2,-144.55]]:[[-120.6,-191],[-90.91,-191.9],[-111.3,-160.83],[-110.73,-151.8],[-91.57,-143.79],[-83.9,-143.79],[-52.13,-168.011],[-43.3,-168.88]];
   for(let [i,[x,z]] of cafes.entries())parasol(f,x,z,(i+ix)%3);
   const x0=ix?83.4:-85,z0=ix?-243:-244;
   m.panel(x0,F+3.25,z0,ix?3.548:5.96,.249,.391,deep);
   for(let j of both){
     let a=x0+j*(ix?1.681:2.882);
     m.panel(a,F+1.597,z0,.152,3.19,.255,slate);
     solid(a,z0,.182,.267,F,F+3.25,'colonnade')
   }
   solid(x0,z0,ix?3.548:5.96,.774,F+2.656,F+3.41,'lintel');
   for(let j of both)R8.plaque(near,x0,F+3.093,z0+j*.199,j<0?(ix?'东埠  ·  帆影':'西埠  ·  蓝岬'):'中央港',j<0?(ix?'SAIL QUAY    /    EAST':'BLUE CAPE    /    WEST'):'CENTRAL    HARBOUR',ix?3.233:4.12,j<0?PI:0,{bg:'#14354a',rim:'#96d5dc'});
   m.end();f.end();l.end();near.visible=mid.visible=false
 }
 venue('harborlab','蓝岬航运中心','BLUE CAPE   /   MARITIME',-106,-199,24.4,20.6,4.3,1,0x416982,'西埠 · 在调度台排定进港次序，乘梯上 32 层看山海。');
 venue('salon','回澜美术馆','RIPPLE   /   ART CENTRE',-47,-199,27.6,20.8,4.9,1,0x7994a3,'西埠 · 到展厅为三联画选择颜色，顶层可看潮汐。');
 venue('press','潮版工房','TIDELINE   /   PRINT WORKS',-96,-155.4,22.4,17.4,4.4,-1,0x477588,'西埠 · 体验多色套印，乘梯上楼看海报装帧。');
 venue('expo','海流会展中心','CURRENT   /   EXHIBITION',61,-199,26.2,21,5.1,1,0x427b91,'东埠 · 为滨海设计展编排展位，九楼能俯瞰海峡。');
 venue('shells','贝汐食堂','COQUILLE   /   KITCHEN',90,-156,22.6,17.8,4.4,-1,0x377880,'东埠 · 照顾食客口味，搭配一份渔港鲜食。');
 venue('signal','帆影俱乐部','SEMAPHORE   /   SAIL CLUB',96,-199,20.6,18.4,4.6,1,0x416078,'东埠 · 在旗语台读懂海上信号，再到茶座看帆影。');
 paths.forEach(pier);green.finish();
 // These routes are parallel to the main walk. Visitors yield the entire lane
 // near player or companion. There is no second global crowd or polling task.
 const lanes=[
   [-118,-180.12,-92,-180.12],[-76,-177.29,-36,-177.29],[-86.16,-223,-86.16,-191],
   [-72.82,-165,-72.82,-144],[48,-179.27,76,-179.27],[79,-176.5,105,-176.5],
   [82.56,-243,82.56,-219],[69.19,-146,69.19,-94]
 ];
 const roster=[],visitors=group('双埠 · 访客',root);
 let active=0;
 function guests(t){
   if(abs(P.x)>162||P.z< -287||P.z> -52||abs(P.y-F)>7){
     if(active){for(const g of roster)g.root.visible=g.pad.visible=false;active=0}
     return
   }
   active=0;
   for(let i=0;i<lanes.length&&active<2;i++){
     const [a,b,u,v]=lanes[i],d=hypot(u-a,v-b),f=(t*.996/d+hash(i,121)*2)%2,
       k=1-abs(1-f),x=L(a,u,k),z=L(b,v,k);
     if(hypot(P.x-x,P.z-z)>23||hypot(P.x-x,P.z-z)<1.41||state.peer&&hypot(state.peer.x-x,state.peer.z-z)<1.31)continue;
     if(active>=roster.length){
       const g=makeActor(active?'ranger':'host');visitors.add(g.root);
       g.pad=diskShadow();visitors.add(g.pad);roster.push(g)
     }
     const g=roster[active++];
     g.root.position.set(x,F+(v===b?.019:0),z);g.root.visible=g.pad.visible=true;
     g.pad.position.set(x,F+.057,z);
     g.root.rotation.y=Math.atan2(u-a,v-b)+PI*(R8.smooth(.978,1.022,f)+R8.smooth(1.976,2,f)-1+R8.smooth(0,.024,f));
     g.pose(t,.996,false,'',0,false)
   }
   for(let j=active;j<roster.length;j++)roster[j].root.visible=roster[j].pad.visible=false
 }
 game.tick(guests);
 // Collapse the complete distant skyline of each bank to two static meshes.
 // Preserve local vertex tints (which encode the window pitch) and normals.
 function distant(pier){
   const g=group('港南 · 远岸',root),sets=new Map(),v=new V();
   const add=part=>{
     part.updateWorldMatrix(true,true);
     part.traverse(o=>{
       if(!o.isMesh)return;
       const geo=o.geometry,mat=o.material,A=geo.attributes;
       if(!sets.has(mat))sets.set(mat,{position:[],normal:[],color:[],index:[]});
       const batch=sets.get(mat),base=batch.position.length/3;
       for(let i=0;i<A.position.count;i++){
         v.fromBufferAttribute(A.position,i).applyMatrix4(o.matrixWorld).toArray(batch.position,batch.position.length);
         v.fromBufferAttribute(A.normal,i).transformDirection(o.matrixWorld).toArray(batch.normal,batch.normal.length);
         v.fromBufferAttribute(A.color,i).toArray(batch.color,batch.color.length)
       }
       for(let n of geo.index.array)batch.index.push(n+base)
     })
   };
   pier.sites=buildings.filter(b=>b.x*pier.x>0);
   for(let b of pier.sites){add(b.facade);add(b.far)}
   add(pier.low);
   for(let [mat,batch] of sets){
     const geo=new T.BufferGeometry();
     for(let k of ['position','normal','color'])geo.setAttribute(k,new T.Float32BufferAttribute(batch[k],3));
     geo.setIndex(batch.index);geo.computeBoundingSphere();R8.draw(g,geo,mat,'港南 · '+mat.name,false)
   }
   g.visible=false;return g
 }
 for(let pier of piers)pier.distant=distant(pier);
 const last=new V(2e5,0,0);
 let lastQuality=-1;
 function update(camera,q,always=false){
   const p=camera.position;
   if(!always&&q===lastQuality&&last.distanceToSquared(p)<.096)return;
   last.copy(p);anchor.value.copy(p);lastQuality=q;
   root.visible=abs(p.x)<1400&&p.z>-1620&&p.z<1220&&p.y<1560;
   visitors.visible=abs(p.x)<156&&p.z>-275&&p.z<-68&&p.y<18;
   if(!root.visible)return;
   let limit=q===0?79:q===1?92:116;
   for(let pier of piers){
     const dist=(p.x-pier.x)**2+(p.z+181)**2+(p.y-18)**2;
     pier.packed=dist>(limit+39)**2;
     pier.distant.visible=pier.packed&&dist<(pier.x<0?1310:884)**2;
     if(pier.packed){pier.g.visible=false;for(let b of pier.sites)b.shell.visible=false}
   }
   for(let g of liveRooms.values())g.visible=false;
   for(let pier of piers)if(!pier.packed)for(let b of pier.sites){
     const dx=p.x-b.x,dz=p.z-b.z,dy=max(0,p.y-b.H-F,F-p.y),r=dx*dx+dz*dz+dy*dy;
     b.shell.visible=r<(b.H>100?1700000:709000);
     if(!b.shell.visible)continue;
     b.near.visible=r<(limit+(b.near.visible?6:0))**2;
     b.far.visible=!b.near.visible;
     if(r>48*48)continue;
     const mid=Math.floor((p.y-F)/b.h);
     for(let i=max(0,mid-1);i<min(b.floors.length,mid+2);i++){
       if(abs(p.y-b.levels[i]-b.h*.5)<4.67)room(b,i)
     }
   }
   for(let pier of piers)if(!pier.packed){
     let r=(p.x-pier.x)**2+(p.z+174)**2+(p.y-3)**2;
     pier.g.visible=r<680*680;
     pier.near.visible=r<(q===0?94:128)**2;
     pier.mid.visible=r<(limit+49)**2;
     pier.low.visible=!pier.mid.visible
   }
 }
 detailCallbacks.push(update);
 return {root,buildings,actions,targets,paths,lanes,solidList,update,get rooms(){return liveRooms.size}}
})();
