// Ordinary town lots. Frames are measured from the true perimeter, not
// a rectangular proxy. The theatre, paired towers, hotels and reef are
// separate typologies and never enter this pool.
function TownFaces10(parent,towns){
 'use strict';
 const {PI,sin,cos,min,max,abs,sqrt,floor,ceil,hypot,atan2}=Math;
 const tau=PI*2,hash=R8.hash;
 const group=new T.Group();group.name='滨城 · 外窗、挑廊和遮阳扇';parent.add(group);
 const tint=new T.Color(),tone=new T.Color();
 function mix(a,b,k){return tint.set(a).lerp(tone.set(b),k).getHex()}
 const materials=new Map();
 // A single opaque stream for each detail tier. Millimetre rebates,
 // timber fins and stone returns share the same daily light response.
 function material(){
    const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:21,specular:0x25272a});
    m.name='城市窗洞 · 石灰岩、细钢与柚木';m.userData.islandLight=true;
    m.customProgramCacheKey=()=> 'terrace-reveal-3';
    m.onBeforeCompile=sh=>{
       Object.assign(sh.uniforms,{duskTF:nightMix,strataTF:{value:lut}});
       const io='varying vec3 blockTF;varying float finishTF;\n';
       sh.vertexShader='attribute float coatTF;\n'+io+sh.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          blockTF=position;finishTF=coatTF;
       `);
       sh.fragmentShader=io+'uniform sampler2D strataTF;uniform float duskTF;\n'+
         sh.fragmentShader.replace('#include <opaque_fragment>',`
          if(finishTF>3.5){
             outgoingLight=diffuseColor.rgb*(.28+1.12*duskTF);
          }else{
             float nearTF=1.-smoothstep(22.,71.,length(vViewPosition));
             if(nearTF>.001&&finishTF<2.5){
                vec2 qTF=vec2(blockTF.x+blockTF.z*.783,blockTF.y+.167*blockTF.z);
                bool timberTF=finishTF>1.5;
                bool ashlarTF=finishTF<.5;
                vec2 uvTF=qTF*(timberTF?vec2(.88,.073):vec2(.24,.27));
                float grainTF=texture2D(strataTF,uvTF).g;
                float jointTF=0.;
                if(ashlarTF){
                   vec2 tileTF=qTF/vec2(1.453,.717);
                   tileTF.x+=.5*mod(floor(tileTF.y),2.);
                   vec2 edgeTF=.5-abs(fract(tileTF)-.5);
                   jointTF=.153*(1.-smoothstep(.002,.021,min(edgeTF.x,edgeTF.y)));
                }
                outgoingLight*=1.+nearTF*((grainTF-.5)*(timberTF?.178:.117)-jointTF);
             }
             outgoingLight+=diffuseColor.rgb*.018*duskTF;
          }
          #include <opaque_fragment>`)
    };
    return m
 }
 const mat=material();
 // The host only populates rooms being viewed. Open the distant
 // one-sided pane for those exact floor intervals, never an empty level.
 // zone100 is uploaded as half-floats on WebGL2. Use *both* of the
 // actual panel keys with an error bound covering 0..1. Full-precision
 // parcels and WebGL1 therefore use exactly the same selector.
 const rooms=Array.from({length:4},()=>new T.Vector4(-3,0,0,-3));
 let roomCount=0;
 function resetRooms(){
    while(roomCount)rooms[--roomCount].set(-3,0,0,-3)
 }
 function enter(b,k){
    if(k<=0||k>=b.n||roomCount>=rooms.length)return;
    rooms[roomCount++].set(hash(b.index,b.code),b.level[k],b.level[k]+3.429,hash(b.code,b.form))
 }
 const clear=new T.MeshPhongMaterial({vertexColors:true,color:0xf5faf9,shininess:84,specular:0x879799,
    transparent:true,opacity:.27,depthWrite:false,side:T.DoubleSide});
 clear.name='城区 · 热弯低反射双层窗';clear.userData.islandLight=true;
 clear.forceSinglePass=true;clear.customProgramCacheKey=()=> 'town-casement-3';
 clear.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{dayTF:nightMix,midTF:midnight9,sunTF:solar9,grainTF:{value:lut}});
    sh.fragmentShader='uniform vec3 sunTF;uniform float dayTF,midTF;uniform sampler2D grainTF;\n'+
      sh.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 rayTF=normalize(vViewPosition);
        vec3 dirTF=inverseTransformDirection(reflect(-rayTF,normal),viewMatrix);
        float grazingTF=pow(1.-clamp(abs(dot(normal,rayTF)),.001,1.),2.35);
        vec2 dirUVTF=vec2(atan(dirTF.z,dirTF.x)*.294+.065,dirTF.y*1.163);
        vec3 fibreTF=texture2D(grainTF,dirUVTF).rgb;
        float hillTF=smoothstep(.025,.173,dirTF.y+.038-.113*fibreTF.g);
        vec3 skyTF=mix(vec3(.464,.643,.753),vec3(.152,.349,.604),smoothstep(.039,.712,dirTF.y));
        skyTF=mix(skyTF,vec3(.817,.852,.862),smoothstep(.573,.844,fibreTF.r));
        skyTF=mix(skyTF,vec3(.886,.497,.383),dayTF*.71);
        skyTF=mix(skyTF,vec3(.027,.056,.094),midTF*.941);
        vec3 treeTF=(vec3(.017,.066,.079)+.153*fibreTF.g*vec3(.446,.694,.69))*(1.-.776*midTF);
        vec3 fineTF=texture2D(grainTF,dirUVTF*6.93).rgb;
        float crownTF=smoothstep(-.064,.086,dirTF.y-.074+.314*(fibreTF.g-.47)+.116*(fineTF.r-.49));
        treeTF*=vec3(.81,1.06,.77)*(.718+.632*fineTF.g);
        vec3 bounceTF=mix(treeTF,skyTF*(.673+.098*fibreTF.r),crownTF);
        float sunGlintTF=pow(max(.0,dot(dirTF,sunTF)),85.)*(1.-midTF);
        // A mirrored shop may reverse triangle winding. Keep both
        // faces clear from pavement and from inside the lounge.
        vec3 innerTF=mix(vec3(.118,.136,.134),vec3(.105,.071,.041),midTF);
        vec3 envTF=mix(innerTF,bounceTF,gl_FrontFacing?.796:.456);
        outgoingLight=mix(envTF,outgoingLight,.054)+vec3(1.,.904,.761)*sunGlintTF*.289;
        float nearTF=smoothstep(.8,18.,length(vViewPosition));
        float backTF=gl_FrontFacing?.034:0.;
        float baseTF=.144+.024*midTF+(.056*nearTF+backTF)*(1.-midTF);
        float edgeTF=pow(grazingTF,2.12766);
        diffuseColor.a=min(.812,baseTF+(1.-baseTF)*(.131*grazingTF+.731*edgeTF));
        #include <opaque_fragment>`)
 };


 // Position, compact normal, colour and finish ID. The material is
 // two-sided: internal jambs also read correctly on mirrored plots.
 function stream(label){
    const pos=[],levels=[],norm=[],col=[],tags=[];
    let level=0;
    const stage=k=>{level=k};
    const a=new T.Vector3(),ab=new T.Vector3(),ac=new T.Vector3();
    function quad(A,B,C,D,paint,kind=1,value=1){
       const at=pos.length/3;
       ab.fromArray(B).sub(a.fromArray(A)).cross(ac.fromArray(C).sub(a));
       if(ab.lengthSq()<1e-14)return;
       ab.normalize().multiplyScalar(127);
       const x=Math.round(ab.x),y=Math.round(ab.y),z=Math.round(ab.z);
       let c=materials.get(paint);
       if(!c){c=new T.Color(paint);materials.set(paint,c)}
       const r=min(255,Math.round(255*c.r*value)),g=min(255,Math.round(255*c.g*value)),b=min(255,Math.round(255*c.b*value));
       for(let v of [A,B,C,D]){
          pos.push(v[0],v[1],v[2]);norm.push(x,y,z);col.push(r,g,b);tags.push(kind)
       }
       const ix=levels[level]??=[];ix.push(at,at+1,at+2);
       if(C!==D)ix.push(at,at+2,at+3)
    }
    function end(){
       if(!pos.length)return null;
       const g=new T.BufferGeometry();
       g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
       g.setAttribute('normal',new T.Int8BufferAttribute(norm,3,true));
       g.setAttribute('color',new T.Uint8BufferAttribute(col,3,true));
       g.setAttribute('coatTF',new T.Uint8BufferAttribute(tags,1));
       const parts=[0],index=[];
       for(let i=0;i<levels.length;i++){
          if(levels[i])index.push(...levels[i]);
          parts.push(index.length)
       }
       g.setIndex(index);g.computeBoundingSphere();g.userData.levels=parts;
       const o=new T.Mesh(g,mat);o.name=label;o.receiveShadow=true;
       return o
    }
    return {quad,end,stage}
 }
 // The base pane stays in the district geometry (its original UVs,
 // real reflection and distant fenestration remain available). Mark
 // only out-facing upper-storey spans, never the door, deck or roof.
 function shell(b,m){
    const lo=b.level[1],hi=b.level[b.n];
    return {box:m.box,horizontal:m.horizontal,face(a,p,c,d,col,style,...rest){
       const upper=style>=0&&style<=5&&abs(a[1]-lo)<.001&&abs(c[1]-hi)<.001;
       m.face(a,p,c,d,col,upper||style===9?style+16:style,...rest)
    }}
 }
 const warm=0xffdb9b,ceramic=0xc8d7d7;
 // Each front has one predominant order. Office bays extend through a
 // pair of storeys, studios favour north light, tea and garden rooms
 // get loggias; the other sides respond to the actual solar orientation.
 const typologies=[
   // nominal opening, masonry fraction, clear head, sill, balcony span
   [4.15,.224,3.174,.467,2], [3.46,.263,3.127,.614,1],
   [3.246,.361,3.087,.758,2], [4.412,.174,3.226,.375,1],
   [3.769,.298,3.162,.56,2], [4.995,.247,3.19,.578,1],
   [4.726,.203,3.152,.39,2], [3.97,.292,3.081,.521,2]
 ];
 function design(b){
    const {ring}=Frontage10.shape(b);
    const [plaster,sea,dark,walnut,herb]=Frontage10.colours(b);
    const input=b.code+17*b.index+89*b.kind;
    const cap=hash(input,2),scheme=(b.kind+b.style+b.town.style)%4;
    const stone=mix([0xeceae0,0xe9e6df,0xe5e9e9,0xe7e3da][scheme],plaster,.235);
    const lime=mix(stone,0xffffff,.456),slate=mix(0x284253,dark,.456);
    const timber=mix([0xb2845b,0x92704f,0x95644e,0xa9764f][scheme],walnut,.375);
    const tint=mix(0x668796,sea,.311),nickel=mix(0x95a6a8,plaster,.292);
    const accent=b.kind===5?slate:b.kind===7?timber:b.kind===4?nickel:tint;
    const outline=ring.map((a,j)=>{
       const t=ring[(j+1)%ring.length],len=hypot(t[0]-a[0],t[1]-a[1]);
       const tx=(t[0]-a[0])/len,tz=(t[1]-a[1])/len;
       return {a,j,len,tx,tz,nx:-tz,nz:tx}
    });
    const size=outline.length;
    for(let e of outline){
       const {a,j,len,tx,tz,nx,nz}=e;
       const miter=f=>(tx*f.nx+tz*f.nz)/max(.82,1+nx*f.nx+nz*f.nz);
       e.start=miter(outline[(j+size-1)%size]);e.stop=miter(outline[(j+1)%size]);
       const front=!j,rear=j===size/2;
       const west=-(b.hand*nx*b.c+nz*b.s),south=nz*b.c-b.hand*nx*b.s;
       const exposed=west>.428||south>.557;
       const wind=hash(input,37+j),style=(b.style+floor(6*hash(input,59+j))+j)%5;
       const kind=front?b.kind:rear?(b.kind+3)%8:(b.kind+2+b.form+(west>0?1:2))%8;
       const section=typologies[kind],westSun=exposed&&west>.1;
       const module=section[0]*(front?1:exposed?.89:1.06);
       const count=max(1,Math.round(len/module)),width=len/count;
       const hidden=j>0&&len<1.762;
       const jamb=min(.418,max(.153,section[1]+(westSun?.058:0)+(wind-.462)*.086));
       const depth=.315+.079*hash(input+j,6);
       const solidCorner=!front&&!rear&&(len<2.76&&wind>.61);
       const order=front?b.kind:style;
       const edges=[0],weights=[];
       let total=0;
       for(let k=0;k<count;k++){
          const w=order===1||order===4?(k%2?.847:1.106):
             order===3||order===6?(abs(k-count/2+.5)<.67?1.219:.974):
             order===5?(k===0||k===count-1?.84:1.172):1;
          total+=w;weights.push(w)
       }
       let along=0;
       for(let k=0;k<count;k++){along+=weights[k];edges.push(k===count-1?len:len*along/total)}
       const bays=[];
       for(let k=0;k<count;k++){
          const mid=(edges[k]+edges[k+1])*.5;
          const w=edges[k+1]-edges[k],edge=(k===0||k===count-1);
          const wide=hit=>edge&&count>2&&hit;
          const neck=min(w*.488,.5*max(.296,jamb*w));
          const left=edges[k]+neck*(wide(kind===2||kind===7)&&k===0?1.615:1);
          const right=edges[k+1]-neck*(wide(kind===2||kind===7)&&k>0?1.615:1);
          const voidBay=hidden||solidCorner||right-left<1.13;
          const offset=(kind===1||kind===2)&&k%3===1;
          bays.push({left,right,w,mid,voidBay,offset})
       }
       const sheltered=front||(!rear&&len>7.1&&count>=2&&wind<.48&&south>-.729);
       const floorband=section[2]+.052*(hash(input,j+4)-.5);
       Object.assign(e,{front,rear,exposed,westSun,wind,order,kind,section,depth,style,count,width,bays,edges,sheltered,floorband})
    }
    return {b,stone,lime,slate,timber,tint,nickel,accent,herb,outline,input,scheme,cap}
 }
 // A wing is described in metres along its own tangent u and its
 // outward normal d. Only the terminal planes miter into the next bay.
 function corner(e,u,z,y){
    const k=u<.0001?e.start:u>e.len-.0001?e.stop:0;
    return [e.a[0]+e.tx*(u+k*z)+e.nx*z,y,e.a[1]+e.tz*(u+k*z)+e.nz*z]
 }
 function anchor(b,e,x0,x1,lo,hi,d0,d1,id){
    const u=.5*(x0+x1),d=.5*(d0+d1);
    const p=b.at(e.a[0]+u*e.tx+d*e.nx,e.a[1]+u*e.tz+d*e.nz);
    const angle=b.a+b.hand*atan2(-e.tz,e.tx);
    block(p.x,p.z,x1-x0,d1-d0,angle*180/PI,b.F+lo,b.F+hi,id)
 }
 // Shared layout path between contact and drawing, including mirrored
 // offsets, changing balcony spans and the true datum of every floor.
 function rhythm(desc,e,k){
    const {b,input}=desc,{front,wind,sheltered,kind,count,bays,section}=e;
    const y=b.level[k]-b.F,top=b.level[k+1]-b.F;
    const work=(b.variant+k-1)%7,season=(k-1+floor(4*wind))%4;
    let loggia=null;
    if(sheltered&&count>1){
       const active=front?(k===1||work===0||work===5||work===6||k%[3,2,4,3,3,4,2,2][kind]===0):
          (k%3===(b.code%3)&&k+1<b.n);
       if(active){
          const w=min(count,section[4]+(count>5&&kind===7&&season===1?1:0));
          let start=kind===3||kind===6?floor((count-w)*.5):
             kind===4?season%2?0:count-w:kind===5?count-w:
             (season>1?count-w:0);
          if(kind===1&&count>4)start=season>1?count-w-1:1;
          if(!bays[start].voidBay){
             const l=max(.509,e.edges[start]+.056),r=min(e.len-.509,e.edges[start+w]-.056);
             const d=front?1.361+.185*hash(input,74+floor(k/3)):1.302;
             if(r-l>2.169)loggia={l,r,d,start,w}
          }
       }
    }
    return {k,y,top,work,season,loggia}
 }


 function screenSlot(e,r){
    const {count,bays,kind}=e;
    if(count<2||e.len<5.6||(!e.front&&!e.westSun&&e.wind<.57))return null;
    const joint=e.westSun?count-1:kind===1?0:(r.season+kind)%count;
    const opening=bays[joint];
    if(opening.voidBay||r.loggia&&joint>=r.loggia.start&&joint<r.loggia.start+r.loggia.w)return null;
    if(!e.westSun&&kind!==7&&kind!==1&&r.season%2)return null;
    const w=min(.946,(opening.right-opening.left)*.294);
    const l=joint<.5*count?opening.left-.04:opening.right-w+.04;
    return {joint,l,h:l+w,wood:kind===7||kind===1||kind===6}
 }
 // Full-height fins step back flush in front of the balcony standing
 // zone. Their geometry and the flight envelope share this same mask.
 function blade(e,r,u){
    return e.front&&(e.kind===2||e.kind===4||e.kind===5)&&
       (!r.loggia||u<=r.loggia.l+.053||u>=r.loggia.r-.053)
 }
 function register(b){
    const p=design(b);
    const panel=(x,z,w,d,l,h,id)=>{
       const v=b.at(x,z);block(v.x,v.z,w,d,b.a*180/PI,b.F+l,b.F+h,id)
    };
    panel(0,b.d+1.891,4.998,.231,3.76,4.493,'sign');
    for(let s of [-1,1])panel(s*4.733,b.d+.931,.167,1.741,2.861,3.51,'sign');
    for(const e of p.outline){
       const z=e.depth,L=e.len;
       // The outer envelope through all floors stays separate from the
       // original interior, shop threshold, rooftop and rim tests.
       anchor(b,e,0,L,b.level[1]-b.F-.161,b.h-.071,.074,z,'jamb');
       for(let k=1;k<b.n;k++){
          const r=rhythm(p,e,k),q=r.loggia,y=r.y,screen=screenSlot(e,r);
          if(e.front)for(let i=1;i<e.count;i++){
             const x=.5*(e.bays[i-1].right+e.bays[i].left);
             if(!e.bays[i-1].voidBay&&!e.bays[i].voidBay&&blade(e,r,x))
                anchor(b,e,x-.128,x+.128,y,r.top-(k===b.n-1?.136:0),z-.031,z+.239,'fin')
          }
          if(screen)anchor(b,e,screen.l,screen.h,y+e.section[3]-.065,y+e.floorband+.055,z-.085,.59,'shade');
          if(!q)continue;
          const {l,r:R,d}=q;
          anchor(b,e,l,R,y-.226,y+.043,z-.15,d,'slab');
          anchor(b,e,l,R,y+.043,y+1.144,d-.119,d,'guard');
          for(const s of [0,1]){
             const u=s?R-.094:l;
             const wall=(e.kind===2||e.kind===7||e.kind===4)&&s===Number(q.start===0);
             anchor(b,e,u,u+.094,y+.043,y+1.144,z-.144,d-.106,'guard');
             if(wall)anchor(b,e,u,u+.094,y+1.144,y+3.431,z-.014,.71*d+.098,'guard')
          }
       }
    }
 }
 function build(desc,fine){
    const {b,outline,stone,lime,slate,timber,tint,nickel,accent,herb}=desc;
    const out=stream((fine?'近 · 压边与铰链 ':'外墙 · 窗洞与露台 ')+b.name);
    const Q=out.quad;
    for(const e of outline){
       const {j,len:L,section,front,kind,edges,bays,count}=e;
       const d=e.depth;
       const p=(u,y,z)=>corner(e,u,z,y);
       // F front panel; J normal return; H horizontal shelf.
       const F=(l,r,a,h,z,c,t=1,f=1)=>Q(p(l,a,z),p(r,a,z),p(r,h,z),p(l,h,z),c,t,f);
       const J=(u,a,h,z,t,c,material=1,f=.832)=>Q(p(u,a,z),p(u,a,t),p(u,h,t),p(u,h,z),c,material,f);
       const H=(l,r,y,z,t,c,m=1,f=1)=>Q(p(l,y,t),p(r,y,t),p(r,y,z),p(l,y,z),c,m,f);
       const reveal=(l,r,a,h,c,z,mat=1)=>{
          F(l,r,a,h,z,c,mat);
          if(l>.0001)J(l,a,h,.011,z,c,mat,.711);
          if(r<L-.0001)J(r,a,h,z,.011,c,mat,.662)
       };
       function landing(r){
          const {y,loggia:q}=r;
          if(!q)return;
          const {l,r:R,d:z}=q,depth=.043;
          const inside=kind===2||kind===4||kind===7;
          const edge=kind===0||kind===1?stone:kind===3?accent:lime;
          const slit=kind===1||kind===6||kind===7,polish=slit?timber:slate;
          const n=max(2,ceil((R-l)/1.486));
          if(!fine){
             H(l,R,y+depth,.037,z,stone,0,.839);
             H(l,R,y-.226,.036,z,slit?timber:slate,slit?2:3,.658);
             F(l,R,y-.226,y+.043,z,edge);
             F(l,R,y+.043,y+.162,z-.028,slate,3);
             const rail=(x0,x1,h,c)=>{
                F(x0,x1,y+h-.074,y+h,z-.017,c,3);
                H(x0,x1,y+h,z-.109,z-.017,c,3)
             };
             rail(l,R,1.144,polish);
             if(kind===5||kind===3||kind===2){
                F(l,R,y+.149,y+.637,z-.05,accent,3,.861);
                H(l,R,y+.637,z-.154,z-.05,nickel,3)
             }else{
                rail(l,R,.446,nickel);rail(l,R,.778,nickel)
             }
             for(let k=0;k<=n;k++){
                const u=l+.054+(R-l-.108)*(k/n);
                F(u-.033,u+.033,y+.112,y+1.103,z-.041,slate,3);
                J(u-.033,y+.114,y+1.101,z-.12,z-.041,slate,3)
             }
             for(let k of [0,1]){
                const u=k?R:l,w=k?-.094:.094;
                J(u,y-.226,y+.046,.023,z,edge);
                if(inside&&k===Number(q.start===0)){
                   const end=.71*z+.098;
                   J(u,y+.04,y+3.431,d,end,stone,0);
                   J(u+w,y+.04,y+3.431,d,end,stone,0);
                   F(u,u+w,y+.04,y+3.431,end,edge);
                   H(u,u+w,y+3.431,d,end,edge);
                   H(u,u+w,y+3.373,d+.047,end-.221,warm,4)
                }
                J(u,y+.04,y+.192,d,z-.063,slate,3);
                J(u,y+1.067,y+1.144,d,z-.046,polish,3);
                J(u,y+.619,y+.666,d,z-.046,nickel,3);
                H(u,u+w,y+1.144,d,z-.046,polish,3)
             }
          }else{
             // Projecting drip edge, warm recessed downlight, horizontal
             // safety wires, and end anchors on the comb of each post.
             F(l,R,y-.177,y-.139,z+.011,slate,3);
             H(l+.281,R-.281,y-.235,z-.268,z-.236,warm,4);
             const solid=kind===5||kind===3||kind===2;
             for(const h of solid?[.789,.944]:[.284,.589,.931]){
                F(l,R,y+h,y+h+.019,z-.063,slate,3);
                for(const u of [l+.021,R-.021])J(u,y+h,y+h+.019,d,z-.034,slate,3)
             }
             for(let k=0;k<=n;k++){
                const u=l+.054+(R-l-.108)*k/n;
                F(u-.057,u+.057,y+.084,y+.207,z-.029,polish,3)
             }
             if(slit||kind===0){
                // A small trough is anchored to the *outer* side of the
                // guard, never over the walkable strip behind it.
                const u=q.start===0?l+.137:R-1.648,w=min(1.426,R-l-.286);
                const x=u+w,h=y+.993,a=z+.123;
                F(u,x,h-.237,h,a,stone,0);
                H(u,x,h,z-.009,a,0x3b4033);
                H(u,x,h-.237,z-.009,a,slate);
                for(let q of [u,x])J(q,h-.237,h,z-.014,a,stone,0);
                for(let k=0;k<17;k++){
                   const t=u+.087+(k/17)*(w-.14),b=hash(desc.input+k,r.k);
                   const c=hash(k+23,r.k),leaf=k%4===0?0x748957:herb;
                   const stem=p(t,h,a-.061),dx=.248*(c-.5),dy=.074+.147*b;
                   const tip=p(t+dx,h+dy*.928,a-.117+.203*c);
                   const ridge=p(t+dx*.364,h+dy,a-.047),fold=.033+.026*b;
                   for(const s of [-1,1]){
                      const outside=p(t+dx*.53+s*fold,h+dy*.687,a-.073+.052*c);
                      Q(stem,outside,tip,ridge,leaf,1,s>0?.86+.266*c:.687+.246*b)
                   }
                   if(k%2){
                      const joint=p(t+.037,h+.079,a+.042);
                      Q(stem,p(t-.071,h+.079,a+.019),joint,p(t+.057,h+.072,a-.036),herb);
                      Q(joint,p(t+.086,h-.023,a+.07),p(t+.096,h-.13-.323*c,a+.039),p(t-.044,h-.095,a+.083),0x45745a)
                   }
                }
             }
          }
       }
       // At the door the two side lights stop at exactly +/- 2.21m,
       // continuous with the original concourse and its full clear head.
       function shop(l,r){
          const z=front?.117:.134;
          if(!fine){
             F(l,r,.004,.287,z,stone,0,.747);H(l,r,.287,.015,z,lime);
             F(l,r,3.965,4.369,z,front?slate:stone,front?3:1);
             H(l,r,3.965,.023,z,slate,3);
             if(!front&&(e.len<2.317||e.rear&&e.len<5.26))reveal(l,r,.293,3.965,slate,.146,3)
          }else{
             F(l,r,.248,.287,z+.011,nickel,3);
             F(l,r,3.928,3.967,z-.019,slate,3);
             if(front){
                const u=l===0?r:l,w=.036;
                J(u,.018,3.511,-.137,.151,slate,3);
                F(u,u+(l===0?-w:w),.018,3.511,.162,nickel,3)
             }
          }
       }
       out.stage(0);
       if(front){
          shop(0,-2.21-e.a[0]);shop(2.21-e.a[0],L)
       }else shop(0,L);
       for(let k=1;k<b.n;k++){
          out.stage(k);
          const r=rhythm(desc,e,k),{y,top,season}=r;
          const screen=screenSlot(e,r);
          const high=e.floorband+y,low=y+section[3];
          const joint=high+.156;
          const kTop=k===b.n-1;
          const pale=kind===4&&season===1?ceramic:stone;
          const returnColour=kind===3||kind===5||kind===4?nickel:lime;
          const plate=(kind===2||kind===7)&&season===0?tint:pale;
          const heavy=(kind===1||kind===5||kind===6)&&!kTop;
          const isContinuous=kind===2||kind===4||kind===5||kind===7;
          if(!fine){
             const adjacent=outline[(j+1)%outline.length].depth;
             if(abs(adjacent-d)>.001)J(L,y,top,min(d,adjacent),max(d,adjacent),slate,3);
             F(0,L,y,low,d,plate,0);
             F(0,L,high,top,d,heavy?accent:pale);
             H(0,L,low,.011,d,returnColour,1,1.079);
             H(0,L,high,.009,d,slate,3,.644);
             if(heavy||kTop){
                F(0,L,joint,joint+.122,d+.042,slate,3);
                H(0,L,joint,d-.017,d+.043,slate,3,.617)
             }
          }else{
             F(0,L,low-.073,low-.025,d+.009,slate,3,.765);
             H(0,L,low+.012,.064,.147,nickel,3);
             F(0,L,high-.073,high+.019,.041,slate,3);
             F(0,L,low,low+.094,.039,slate,3);
             if(k%2===1&&front)H(.211,L-.211,high-.01,.096,.134,warm,4);
          }
          // The screen line shadows the frame. The thin dark edge behind
          // each return is the actual inner aluminium sash, on the pane.
          let last=0;
          for(let i=0;i<count;i++){
             const {left:l,right:R,mid,w,voidBay}=bays[i];
             if(voidBay)continue;
             const postTint=(i===1||i===count-1)&&isContinuous?accent:pale;
             const curved=(front||e.westSun&&e.len>9.7)&&
                ((kind===0&&i%2===0)||kind===1||kind===6&&season===1);
             const hasLight=kind===1||kind===2||kind===6||kind===7&&i%2;
             const split=kind===1||kind===6?.306:kind===3||kind===4?.659:.5;
             const n=R-l>3.74?2:R-l>1.99?1:0;
             if(!fine){
                reveal(last,l,low,high,postTint,d,isContinuous?1:0);
                if(isContinuous&&i>0){
                   const u=.5*(l+last),rod=kind===2?.138:.113;
                   if(blade(e,r,u)){
                      const offset=kind===4?.097*(i%2?1:-1):kind===5?-.072:0;
                      const t=d+.238,w=u+offset,paint=kind===5?slate:kind===2?nickel:lime;
                      const U=kTop?top-.136:top;
                      Q(p(u-rod,y,d),p(w-.039,y,t),p(w-.039,U,t),p(u-rod,U,d),paint,3);
                      F(w-.039,w+.039,y,U,t,lime,3);
                      Q(p(w+.039,y,t),p(u+rod,y,d),p(u+rod,U,d),p(w+.039,U,t),accent,3,.722);
                      if(kTop)H(w-.044,w+.044,U,d,t,lime,3)
                   }else{
                      F(u-rod,u+rod,y,top,d+.067,kind===4?lime:accent,3);
                      J(u+rod,y,top,d,d+.067,slate,3)
                   }
                }
                // Radiused upper reveals in the cafe and the greenhouse.
                // The shadowed soffit continues all the way to the pane.
                if(curved){
                   const radius=min((R-l)*.263,kind===1?.424:.338);
                   for(const s of [-1,1]){
                      const x=s<0?l:R;
                      const at=(i,z)=>p(x-s*radius*(1-cos(i*PI/8)),high-radius*(1-sin(i*PI/8)),z);
                      const C=p(x,high,d),D=p(x,high,.009);
                      for(let h=0;h<4;h++){
                         const A=at(h,d),B=at(h+1,d),U=at(h,.009),V=at(h+1,.009);
                         Q(A,B,C,C,postTint,0);
                         Q(A,U,V,B,postTint,0,.764-.062*h);
                         // Close the spandrel on the inside, in front of
                         // the straight sash. No triangular light leaks.
                         Q(V,U,D,D,postTint,0,.936)
                      }
                   }
                }
                // Operable leaf and fixed pane are deliberately unequal.
                for(let h=0;h<n;h++){
                   const u=l+(R-l)*(n===2?(h?.733:.267):split);
                   F(u-.05,u+.05,low,high,.111,slate,3);
                   J(u+.05,low,high,.016,.111,nickel,3)
                }
                if(hasLight){
                   const fy=high-.499;
                   F(l,R,fy,fy+.069,.138,slate,3);
                   H(l,R,fy,.018,.138,slate,3)
                }
             }else{
                F(l,l+.071,low,high,.051,slate,3);
                F(R-.071,R,low,high,.051,slate,3);
                J(l+.071,low,high,.009,.051,nickel,3);
                J(R-.071,low,high,.009,.051,nickel,3);
                if((front||e.exposed)&&i%2===0){
                   // The operating leaf ends at the first structural
                   // mullion. Its secondary frame is a closed rectangle,
                   // with a handle on the room side of the latch stile.
                   const x0=l+.066,x1=n?l+(R-l)*(n===2?.267:split)-.046:R-.066;
                   const z=low+.087,h=high-(hasLight||curved?.496:.069),a=.046;
                   F(x0,x1,z,z+a,.034,nickel,3,.77);
                   F(x0,x1,h-a,h,.034,nickel,3,.77);
                   for(const x of [x0,x1-a])F(x,x+a,z+a,h-a,.034,nickel,3,.81);
                   const latch=x1-.064,Y=low+.733;
                   F(latch,latch+.053,Y,Y+.164,-.012,slate,3);
                   J(latch,Y+.076,Y+.105,-.058,.029,nickel,3);
                   F(latch-.103,latch+.022,Y+.076,Y+.105,-.058,nickel,3)
                }
             }
             last=R
          }
          if(!fine)reveal(last,L,low,high,isContinuous?accent:pale,d,isContinuous?1:0);
          if(screen){
             const {l,h,wood}=screen,z=.582,w=h-l,c=wood?timber:accent,coat=wood?2:3;
             // The rotating leaves have real pitch and stand clear of
             // the pane. Their rigid rail returns to the stone opening.
             if(!fine){
                for(const side of [l,h]){
                   J(side,low-.028,high+.056,d-.052,z,c,coat);
                   F(side-.036,side+.036,low-.028,high+.056,z,c,coat)
                }
                H(l,h,high+.056,d-.052,z,c,coat);
                F(l,h,high-.044,high+.056,z,c,coat);
                F(l,h,low-.028,low+.069,z,c,coat);
                const n=wood?11:5;
                for(let i=0;i<n;i++){
                   if(wood){
                      const u=low+.055+(high-low-.18)*i/n;
                      Q(p(l,u,z-.027),p(h,u,z-.027),p(h,u+.132,d-.001),p(l,u+.132,d-.001),c,coat,.866)
                   }else{
                      const a=l+w*(i+.079)/n;
                      Q(p(a,low+.044,z-.011),p(a+w*.744/n,low+.044,d-.044),p(a+w*.744/n,high-.038,d-.044),p(a,high-.038,z-.011),c,coat,.833)
                   }
                }
             }else{
                for(const h0 of [low+.254,high-.286]){
                   H(l-.087,l+.087,h0,.094,.584,nickel,3);
                   F(l-.077,l+.077,h0-.08,h0+.018,.591,nickel,3)
                }
             }
          }
          landing(r)
       }
    }
    const o=out.end();
    if(o){
       o.position.set(b.x,b.F,b.z);o.rotation.y=b.a;o.scale.x=b.hand
    }
    return o
 }


 // Build only nearby parcels. Keep the immutable indexed buffers warm
 // across a turn; dispose the least recently used tier on a long trip.
 // Anchor shells and their physics remain continuous at any distance.
 const pool=new Map(),eye=new T.Vector3(),candidates=[];
 const stats={draws:0,triangles:0,bytes:0,builds:0,visible:0};
 const weight=o=>o.geometry.index.array.byteLength+Object.values(o.geometry.attributes).reduce((a,c)=>a+c.array.byteLength,0);
 let tick=0;
 function remove(obj){
    if(!obj)return;
    stats.bytes-=obj.userData.revealBytes;
    obj.removeFromParent();obj.geometry.dispose()
 }
 function obtain(slot,name,detail){
    if(!slot[name]){
       const o=slot[name]=build(slot.design,detail);
       o.userData.revealBytes=weight(o);stats.bytes+=o.userData.revealBytes;
       stats.builds++;group.add(o)
    }
    const o=slot[name];o.visible=true;
    // Floor-local index ranges avoid drawing distant details on a
    // tall facade. The whole visible range remains a single draw call.
    const b=slot.b,levels=o.geometry.userData.levels;
    const radius=detail?(slot.limit||54):137;
    const half=sqrt(max(0,radius*radius-slot.horizontal))+.51;
    let a=0,z=b.n;
    while(a<z&&b.level[a+1]<eye.y-half)a++;
    while(z>a&&b.level[z]>eye.y+half)z--;
    o.geometry.setDrawRange(levels[a],levels[z]-levels[a]);
    stats.draws++;stats.triangles+=o.geometry.drawRange.count/3;
    return o
 }
 function update(cam,quality){
    tick++;stats.draws=stats.triangles=stats.visible=0;
    eye.copy(cam.position);const {x,y,z}=eye;
    for(let o of pool.values()){
       if(o.main)o.main.visible=false;
       if(o.fine)o.fine.visible=false
    }
    candidates.length=0;
    for(const q of towns){
       if(q.marine||q.root&&!q.root.visible||q.near&&!q.near.visible)continue;
       if(abs(x-q.x)>q.w+181||abs(z-q.z)>q.d+181)continue;
       for(const b of q.buildings){
          const u=max(0,abs(b.x-x)-b.rx),v=max(0,abs(b.z-z)-b.rz),h=max(0,b.F-y,y-b.level[b.n]);
          const d2=u*u+v*v+h*h;
          if(d2>137*137)continue;
          let slot=pool.get(b);
          if(!slot){
             slot={b,design:design(b),fine:null,main:null,tick:0,near:0};pool.set(b,slot)
          }
          slot.d=d2;slot.horizontal=u*u+v*v;slot.tick=tick;candidates.push(slot)
       }
    }
    for(const o of candidates){
       obtain(o,'main',false);stats.visible++;
       if(o.d<(quality===0?26:45)**2||(o.fine&&o.d<(quality===0?33:54)**2)){
          o.near=tick;o.limit=quality===0?33:54;obtain(o,'fine',true)
       }
    }
    if((tick%13===0||stats.bytes>16777216)&&pool.size){
       for(let [b,o] of pool){
          if(o.fine&&o.near!==tick&&(tick-o.near>46||stats.bytes>15419392)){
             remove(o.fine);o.fine=null
          }
          if(o.tick!==tick&&(tick-o.tick>76||stats.bytes>15419392)){
             remove(o.main);remove(o.fine);pool.delete(b)
          }
       }
    }
 }
 return {register,shell,update,stats,rooms,resetRooms,enter,clear,reveal:mat}
}
