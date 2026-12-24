// Upper floors sit on load-bearing slabs. Stairs, handrails, treads and landings
// are generated from the same endpoints used by the movement solver.
function terraceSlab(x,z,w,d,y){
 box(x,y-.225,z,w,.387,d,'#5b3826');
 box(x,y-.072,z,w+.062,.112,d+.062,'#b98455');
 flooring(x,y,z,w+.065,d+.065,false,true);
 bodyAt(x,z,w+.04,d+.04,y-.428,y,'slab');
 for(let a of [-1,1])joinery.member(x,y-.315,z+(d*.5+.026)*a,w+.06,.101,.128,'#845331')
}
function stairsBetween(a,b,width){
 const [x,y,z]=a,[u,h,v]=b,len=hypot(u-x,v-z);
 const heading=Math.atan2(u-x,v-z)/rad,n=Math.ceil((h-y)/.175),rise=(h-y)/n,going=len/n;
 recordSlope(a,b,width);
 shifted(x,0,z,heading,()=>{
  const t=width*.5-.049;
  for(let i=0;i<n;i++){
   const top=y+rise*(i+1),mid=going*(i+.5);
   box(0,top-rise*.52,mid,width,rise*1.04,going+.009,i%3?'#ac7145':'#b37950');
   joinery.member(0,top-.042,mid-.49*going,width+.06,.083,.092,'#ce9f6e');
   if(i%4===1)furnishings.cube(0,top-.091,mid-.504*going,width*.37,.023,.02,'#fff5c7',0,5);
   bodyAt(0,mid,width,going+.012,top-.432,top-.07,'stair');
  }
  for(let s of [-1,1]){
   let side=t*s;
   joinery.timber([side,y-.23,0],[side,h-.23,len],.141,.228,'#593825');
   for(let t1 of [.377,.648,1.072]){
     joinery.timber([side,y+t1,0],[side,h+t1,len],t1<.9?.043:.112,t1<.9?.055:.089,t1<.9?'#956435':'#734326')
   }
   const bars=Math.ceil(len/1.18);
   for(let k=0;k<=bars;k++){
     const u=k/bars,at=rise*n*u+y;
     joinery.member(side,at+.456,len*u,.094,1.245,.094,'#744025');
     joinery.member(side,at+.896,len*u,.105,.063,.104,'#d29a59');
     if(k%3===0&&at-y>1.85)joinery.member(side,(at+y)*.5-.14,len*u,.126,at-y-.28,.126,'#5d402c')
   }
   for(let j=0;j<n;j++){
    const lo=y+j*rise;
    bodyAt(side,going*(j+.5),.127,going+.01,lo-.42,lo+1.102+rise,'rail')
   }
  }
 });
}
function viewHouse(x,y,z,w,d,h){
 const top=y+h;
 for(let i of [-1,1])for(let f of [-.5,-.162,.162,.5]){
   const xx=x+w*f,zz=z+i*d*.5;
   joinery.member(xx,y+h*.5,zz,.281,h,.281,pillar);
   joinery.capital(xx,zz,y,top,i);
   bodyAt(xx,zz,.307,.307,y,top)
 }
 for(let i of [-1,1]){
   joinery.member(x,top-.37,z+i*d*.5,w+.931,.305,.286,'#805237');
   joinery.member(x+i*w/2,top-.37,z,.273,.289,d+.77,'#794727');
   furnishings.pendant(x+i*w*.215,top-1.45,z,.431,top-.124,true);
   furnishings.curtain(x+i*(w/2-.12),z+d*.5,y,h-.61,-i,1.18)
 }
 hip(x,top,z,w+2.45,d+2.13,2.73,'#aa724a',true);
}
// Both balcony wings open onto the gallery. A second stair on the quieter
// garden side leads to the open terrace and the flight deck.
function highHouse(){
 const base=levels.house,loft=levels.lookout;
 terraceSlab(0,-.233,53.24,21.39,base);
 for(let k of [-1,1]){
  const x=k*18.43;
  room(x,-1.22,12.24,14.51,base,4.77,false,'#ba804d');
  sofa(x,7.38,3.13,base);planter(x-5.21,9.27,.43,base);planter(x+5.16,9.27,.46,base);
  rail(x-8.2,10.379,x+8.2,10.379,base,1.075);
  rail(k*26.51,-10.73,k*26.51,k>0?1.015:10.379,base,1.075);
  if(k>0)rail(26.51,4.02,26.51,10.379,base,1.075);
  rail(k*26.51,-10.74,k*8.091,-10.74,base,1.075);
  for(let j=0;j<4;j++){
   const w=k*9.538,s=-9.127+j*5.863;
   joinery.member(w,(base+loft)*.5,s,.29,loft-base,.29,'#865639');joinery.capital(w,s,base,loft,j===3?1:-1);
   bodyAt(w,s,.306,.306,base,loft)
  }
  for(let i=0;i<3;i++){
   let x1=k*8.6,v=-8.+i*4.21;
   furnishings.pendant(x1,base+3.813,v,.412,loft-.416)
  }
  wallJoin(k*10.56,base-.518,0,2.4,19.75);
  shifted(5.36*k,0,-3.52,-k*90,()=>sofa(0,0,5.54,base));
  houseFern(k*7.6,base,7.552,.542)
 }
 rail(-10.33,10.379,10.33,10.379,base,1.07);
 for(let k=-1;k<=1;k++){
   joinery.member(k*5.488,(base+loft)*.5,9.306,.207,loft-base,.207,'#815333');
   bodyAt(k*5.488,9.306,.248,.256,base,loft);
   joinery.capital(k*5.488,9.306,base,loft,1);
   furnishings.curtain(k*5.488+.152,9.359,base,loft-base-.642,1,1.33)
 }
 furnishings.rug(0,base+.017,2.047,8.82,5.22,'#e9d1aa');
 ceilingFan(0,loft-1.199,2.3,.733,2.09);
 // External staircase is outside the dining and sleeping rooms.
 terraceSlab(27.721,2.451,2.41,3.062,base);
 terraceSlab(27.703,16.895,2.47,2.748,2);
 stepAt(27.71,16.895,2.53,2.748,2);
 stairsBetween([27.762,2,15.55],[27.762,base,3.918],2.289);
 rail(28.854,.963,28.854,3.896,base,1.07);
 rail(28.86,.963,26.53,.963,base,1.07);
 for(let z of [1.19,3.79]){
   joinery.member(28.61,(base+1.44)/2,z,.208,base-1.44,.208,pillar);
   bodyAt(28.61,z,.208,.208,1.45,base)
 }
 // Two separate landings prevent a fall through the floor above the lower flight.
 terraceSlab(6.68,-11.975,2.9,2.22,base);
 terraceSlab(-6.68,-11.975,2.9,2.22,loft);
 stairsBetween([5.25,base,-11.971],[-5.25,loft,-11.971],2.21);
 rail(-8.066,-10.74,5.18,-10.74,base,1.087);
 rail(5.21,-13.011,8.061,-13.011,base);rail(8.061,-13.01,8.061,-10.71,base);
 rail(-8.061,-13.011,-5.226,-13.011,loft);rail(-8.061,-13.011,-8.061,-10.7,loft);
 for(let x of [-7.88,-5.54,5.53,7.88]){
   let h=x<0?loft:base;
   joinery.member(x,(h+1.51)*.5,-12.81,.213,h-1.51,.219,pillar);
   bodyAt(x,-12.81,.234,.235,1.42,h)
 }
 terraceSlab(0,-.232,20.68,21.39,loft);
 viewHouse(0,loft,-2.542,15.811,10.38,4.57);
 for(let k of [-1,1]){
   rail(k*10.237,-10.792,k*10.237,10.31,loft,1.081);
   rail(k*10.237,10.31,k*3.21,10.31,loft,1.08);
   planter(k*9.122,9.06,.47,loft);
   sunpair(k*6.71,7.51,loft);
   sofa(k*4.24,-5.19,4.74,loft);
   furnishings.lamp(k*3.22,loft+.002,9.91,.25)
 }
 rail(-10.21,-10.79,-8.09,-10.79,loft);rail(-5.19,-10.79,10.21,-10.79,loft);
 rail(-3.21,10.31,3.21,10.31,loft,1.08);
 furnishings.rug(0,loft+.016,-1.85,9.54,5.73,'#e6c799');
 for(let j=0;j<13;j++)joinery.member(0,loft-.512,-9.43+1.529*j,21.038,.187,.14,'#845331');
 // Flush brass compass rose in the timber launch terrace.
 const segments=64,tx=0,tz=7.15;
 let circ=[];for(let j=0;j<=segments;j++)circ.push([tx+2.025*cos(TAU*j/segments),loft+.018,tz+2.025*sin(TAU*j/segments)]);
 furnishings.cord(0,0,0,circ,.017,'#e2b374',13);
 for(let j=0;j<8;j++){
  const a=j*TAU/8,w=j%2?.102:.18,l=j%2?1.136:1.835;
  const map=(u,v)=>[tx+sin(a)*u+v*cos(a),loft+.018,tz+cos(a)*u-v*sin(a)];
  tri(map(0,0),map(.41,w),map(l,0),'#efc68b');tri(map(0,0),map(.41,-w),map(l,0),'#b67c42')
 }
}
function sunsetLevel(){
 const top=levels.sunset;
 terraceSlab(0,0,30.61,18.708,top);
 room(-.58,-1.695,19.1,11.7,top,4.785,false,'#b47a48');
 for(let i of [-1,1]){
   if(i===1)rail(15.16,-9.239,15.16,6.27,top,1.073);
   else rail(-15.16,-9.239,-15.16,9.21,top,1.073);
   sofa(i*6.47,5.718,4.68,top);planter(i*13.728,5.36,.51,top);
   for(let j of [-1,1]){
     joinery.member(i*14.59,(top+1.68)*.5,j*8.88,.285,top-2.13,.285,pillar);
     bodyAt(i*14.59,j*8.88,.294,.294,1.77,top)
   }
 }
 rail(-15.14,9.206,15.14,9.206,top,1.048);
 rail(-15.14,-9.226,15.14,-9.226,top,1.048);
 terraceSlab(16.378,-5.1,2.36,2.639,2);
 stepAt(16.378,-5.1,2.36,2.639,2);
 terraceSlab(16.352,7.775,2.392,3.112,top);
 stairsBetween([16.4,2,-3.837],[16.4,top,6.27],2.24);
 rail(17.472,6.255,17.472,9.2,top);
 rail(17.472,9.22,15.142,9.22,top);
 for(let v of [-5.6,-3.86,1,6.77,9.11]){
  let height=2.+clamp((v+3.84)/10.1,0,1)*(top-2.);
  joinery.member(17.34,height*.5-.24,v,.21,height-.1,.21,pillar);
  bodyAt(17.34,v,.22,.22,-1.,height-.26)
 }

 furnishings.rug(0,top+.014,6.73,4.482,3.7,'#d6b183');
}
