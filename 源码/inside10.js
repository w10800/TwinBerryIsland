// Street interiors have a second, independent layer of joinery. Span
// direction, clerestory, acoustic baffles, glazing and counter detailing
// are chosen from the programme and parcel, not from the tower height.
const HallDetails10=(()=>{
 const {plain,oak,brushed,wool,travertine:stone,luminous:lamp,hash,model}=R8;
 const metals=[0xc49667,0x986638,0x816952,0xb08547,0xb1bdc1,0x8dabc0,0xd1a870,0xa9804a];
 const tones=[0x8d4730,0x37573a,0x704233,0x31676c,0x203d56,0x3d526a,0x174455,0x545937];
 const cream=0xffebcd,light=0xffdda1,slate=0x172a30,ivory=0xebdebd;
 const mats=new Map();
 // A programmable tray light. The pools are baked in object space, so
 // every shop shares the effect without adding a light for every pendant.
 function floorMat(k){
   if(mats.has(k))return mats.get(k);
   const m=(k===0||k===2||k===7?oak:stone).clone();
   const parent=k===0||k===2||k===7?oak:stone;
   m.userData.islandLight=true;
   m.name='商铺 · '+k+' · 拼面';
   m.customProgramCacheKey=()=> 'hall/light/'+(parent===oak?1:0);
   m.onBeforeCompile=(s,r)=>{
      parent.onBeforeCompile(s,r);
      s.uniforms.roomEvening=nightMix;
      s.uniforms.weaveId={value:k};
      s.fragmentShader='uniform float roomEvening,weaveId;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 tile=millP.xz;
        float angle=(mod(weaveId,3.)-1.)*.786;
        vec2 spun=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*tile;
        vec2 grid=spun/(weaveId==0.||weaveId==2.||weaveId==7.?vec2(.231,2.21):vec2(1.08,1.08));
        grid.y+=step(.5,fract(grid.x*.5))*.49;
        float joint=1.-smoothstep(.002,.024,min(abs(fract(grid.x+.5)-.5),abs(fract(grid.y+.5)-.5)));
        float shift=.965+.081*fract(sin(dot(floor(grid+.5),vec2(62.43,3.151)))*15471.);
        vec2 sel=max(abs(vec2(abs(tile.x)-5.61,tile.y-3.94))-vec2(2.666,.56),0.);
        float queue=exp(-dot(sel,sel)*2.2);
        float lane=exp(-.205*tile.x*tile.x);
        float reveal=.835+.165*smoothstep(.0,1.35,tile.y+8.09);
        outgoingLight*=reveal*(1.-.42*queue)*shift*(1.-.133*joint);
        outgoingLight+=diffuseColor.rgb*vec3(1.,.697,.448)*(.034+.533*roomEvening)*(.494+.357*lane+.185*cos(tile.y*1.971));
        #include <opaque_fragment>`)
   };
   mats.set(k,m);return m
 }
 // Check the furnishing envelope and the approach of every service
 // before adding a freestanding pier or paired divider.
 function posts(b,salon){
   const samples=[[-2.07,-1.61],[2.23,-2.524],[-2.011,1.2],[2.1,1.798],[1.918,-.72],[-2.21,-2.861]];
   const blocks=[],cost=salon.boxes.map(([x,z,w,d])=>({...b.shopPose(x,z),w,d}));
   const reach=salon.actions.map(v=>b.shopPose(v.x,v.z));
   for(let j=0;j<samples.length&&blocks.length<(b.form===0?1:b.style%2?2:3);j++){
      let [x,z]=samples[(j+b.kind)%samples.length];
      if(blocks.some(a=>hypot(x-a[0],z-a[1])<2.43)||cost.some(a=>
        abs(x-a.x)<a.w*.5+.689&&abs(z-a.z)<a.d*.5+.697)||reach.some(a=>hypot(x-a.x,z-a.z)<1.45))continue;
      blocks.push([x,z])
   }
   b.piers=blocks
 }
 function pillar(g,theme,kind,h){
    const brass=metals[kind],wood=tones[kind],p=model(g,false);
    const round=theme===0||theme===3;
    const drum=(u,y,a,r,c,t)=>{if(round)p.disc(u,y,0,r,a,c,t,theme?12:24);else p.panel(u,y,0,r*1.69,a,r*1.657,c,t,.021)};
    drum(0,h*.5,h,.271,theme===2?wood:ivory,theme===2?oak:stone);
    drum(0,.14,.277,.341,slate,brushed);
    drum(0,.32,.086,.321,brass,brushed);
    for(let j of [0,1]){
       drum(0,h-.116-j*.124,.112,.418-j*.069,brass,brushed);
       drum(0,h-.186-j*.124,.029,.38-j*.048,light,lamp)
    }
    if(theme===0||theme===3){
       for(let j=0;j<12;j++){
          const v=TAU*j/12;
          p.pole([.267*cos(v),.346,.267*sin(v)],[.267*cos(v),h-.276,.267*sin(v)],.018,j%3===0?brass:wood,brushed,6)
       }
    }
    if(theme===1||theme===3)for(let k of [-1,1]){
       p.pole([0,h-1.312,0],[.95*k,h-.07,.277*k],.148,wood,oak,8);
       p.pole([0,h-1.468,0],[.95*k,h-.216,.277*k],.031,brass,brushed,7)
    }
    if(theme===2)for(let j of [-1,1]){
       p.panel(0,2.2,j*.242,.079,2.83,.025,light,lamp);
       p.panel(j*.247,2.2,0,.053,2.83,.26,brass,brushed)
    }
    p.end()
 }
 function build(g,b){
   const m=model(g,false),k=b.kind,h=4.262,bronze=metals[k],base=tones[k],warm=0xffebbd,dark=0x123243;
   const P=m.panel,D=m.disc,A=m.pole;
   const topology=(b.style+3*k)%5;
   // The back wall reads as a built-in: a coloured niche, a floating
   // landscape marquetry panel, the lift reveal and a continuous kick light.
   P(-3.161,2.124,-7.968,12.275,4.177,.084,k===5?0x587d90:k===1?0x486052:0xa2795c,k===5?brushed:oak);
   Medallions10.trim(m,b);
   for(let i of [-1,1]){
      for(let j=0;j<8;j++){
         const x=-3.164+i*(4.562+.194*j);
         P(x,2.135,-7.888,.094,4.19,.148,j%2?bronze:base,oak)
      }
   }
   for(let j=0;j<3;j++){
      const x=7.555+j*.741;
      P(x,2.077,-7.92,.655,4.122,.137,base,oak);
      P(x,1.65,-7.84,.075,1.426+j*.457,.035,warm,lamp)
   }
   for(let d of [-1,1])P(d*1.59,.021,-.526,.028,.009,13.76,bronze,brushed);
   if(topology===0){
      // Laminated, softly arched baffles over the full width of the room.
      for(let j=-6;j<=6;j++)for(let i=-8;i<8;i++){
         const p=(u,y)=>[u*1.298,h-.143-.67*pow(abs(u/8),2.37)+y,j*1.388];
         m.face(p(i,-.14),p(i+1,-.14),p(i+1,.025),p(i,.025),base,oak);
         A(p(i,-.163),p(i+1,-.163),.023,warm,lamp,5)
      }
   }else if(topology===1){
      // Atrium lantern with a ventilated lattice.
      for(let j=0;j<3;j++){
         const x=(j-1)*5.78;
         D(x,4.18,0,2.73,.143,base,oak,56);
         for(let t of [2.613,2.142,1.81]){
            m.hoop(x,4.05,0,t,.064,bronze,brushed,'y',52);
            m.hoop(x,4.011,0,t-.082,.036,light,lamp,'y',52)
         }
         for(let i=0;i<20;i++){
            const a=i*TAU/20;
            A([x,4.04,0],[x+1.776*cos(a),4.04,1.776*sin(a)],.039,bronze,oak,5)
         }
      }
   }else if(topology===2){
      // Two staggered fields of narrow suspended rafts.
      for(let i=-2;i<=2;i++)for(let v=-2;v<=2;v++){
         const x=i*3.915,z=v*3.247;
         P(x,h-.139,z,3.812,.236,3.178,(v+i)%2?ivory:0xe4c5a1,plain);
         P(x,h-.299,z,2.913,.081,.091,(v+i)%2?light:bronze,(v+i)%2?lamp:brushed)
      }
   }else if(topology===3){
      for(let j=-16;j<=16;j++){
         P(j*.57,h-.198,.458,.138,.277+.13*sin(j*.53),16.71,j%4?0x996743:base,oak);
         if(j%3===1||j%3===-2)P(j*.57,h-.428,.458,.066,.061,16.681,light,lamp)
      }
   }else{
      for(let j=-6;j<=6;j++){
         const s=j%2?1:-1;
         for(let i of [-1,1]){
            P(4.888*i,4.074,j*1.358,9.99,.278,.186,i===s?bronze:base,oak,0,[0,i*.087,0]);
            P(4.888*i,3.916,j*1.358,9.937,.037,.048,light,lamp,0,[0,i*.087,0])
         }
      }
   }
   // Glazed or woven shades form a family above the counter and lounge.
   for(let s of [-1,1]){
     const count=(k===1||k===6||k===7)?3:2;
     for(let j=0;j<count;j++){
        let x=s*5.272+(j-(count-1)/2)*1.412,z=3.45+.427*cos(j*.96+k),y=2.98+.17*sin(j*2.15+k);
        A([x,h,z],[x,y,z],.016,slate,brushed,6);
        D(x,y+.163,z,.097,.143,bronze,brushed,12);
        if(k===5||k===3){
           m.hoop(x,y,z,.331,.04,light,lamp,'y',26);
           m.hoop(x,y+.04,z,.335,.043,bronze,brushed,'y',26)
        }else{
           D(x,y-.077,z,.246,.293,light,lamp,20);
           for(let p=0;p<24;p++){
              const a=TAU*p/24;
              A([x+.12*cos(a),y+.171,z+.12*sin(a)],[x+.366*cos(a),y-.196,z+.366*sin(a)],.014,bronze,oak,5)
           }
           m.hoop(x,y-.196,z,.367,.018,base,brushed,'y',28)
        }
     }
   }
   m.end()
 }
 return {posts,pillar,build,floorMat}
})();
