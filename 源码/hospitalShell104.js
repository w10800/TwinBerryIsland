// The local street frame runs across +X. Vertical datum is the finished
// lobby floor. Two true openings are left in every upper slab for the stairs.
function HospitalShell104(B,F,count,community){
 const {PI,sin,cos}=Math;
 const tile=0xe2ddce,stone=community?0xe6ccad:0xdee5dc,ink=0x204455,white=0xf4efde,edge=community?0xb36a50:0x247985;
 const lead=community?0xb48153:0x557986,steel=0x99b0ad,gold=0xffdc9d;
 const q=B.box,h=B.hit,post=B.pole;
 function mass(x,y,z,w,d,H,c,kind='wall',m='paint'){
  q(x,y+H/2,z,w,H,d,c,m);h(x,z,w,d,y,y+H,kind)
 }
 function slab(x,z,w,d,y=0,k=.26,c=tile){mass(x,y-k,z,w,d,k,c,'slab','stone')}
 const f=F.index;
 if(!f)slab(0,0,54,36);
 else{
  slab(0,-10.44,54,15.12);slab(0,10.8,54,14.4);
  slab(0,.36,42.4,6.48);
  for(const j of [-1,1])slab(j*26.9,.36,.2,6.48)
 }
 for(let j of [-1,1]){
  // Main shell is continuous except for the main, acute and logistics portals.
  const sides=f?[[-27,27]]:j>0?[[-27,-20.61],[-17.39,-2.467],[2.467,27]]:[[-27,17.68],[20.32,27]];
  for(const [l,r] of sides){
   h((l+r)/2,18*j,r-l,.245,0,4.1,'outer')
  }
  h(27*j,0,.251,36,0,4.1,'outer')
 }
 // Partitions are shared at party walls, with a header at the clear opening.
 const party=new Set();
 function line(x,a,b){
  const k=x+','+a+','+b;
  if(Math.abs(x)>26.99||party.has(k))return;
  party.add(k);mass(x,0,(a+b)/2,.16,b-a,3.97,stone,'partition')
 }
 function opening(x,w,z,k,s){
  const t=(w-k)/2;
  for(let a of [-1,1]){
   const X=x+a*(w-t)/2;
   mass(X,0,z,t,.154,3.947,white,'partition');
   q(X,.134,z+s*.085,t,.25,.024,edge);
   if(t>.53){
    q(X,.896,z+s*.125,t-.071,.166,.065,lead,'oak');
    q(X,1.015,z+s*.15,t-.085,.043,.05,steel,'metal')
   }
  }
  mass(x,2.51,z,k,.156,1.438,white,'partition')
 }
 for(const r of F.rooms){
  for(let a of [r.l,r.r])line(a,r.t,r.b);
  opening(r.x,r.r-r.l,r.door,r.opening,r.dir);
  if(r.openBack)opening(r.x,r.r-r.l,r.t,2.28,-1)
 }
 // Lift cores and the shared spine for the divided centre rooms.
 for(const [x,w] of [[-6,8],[14.4,5.6]])mass(x,0,0,w,.154,3.96,stone,'partition');
 for(const lift of F.lifts){
  const {x,z,dir:j}=lift,w=j===1?4:5.6;
  mass(x,0,j*2.439,w,4.72,3.97,ink,'shaft');
  for(let k of [-1,1]){
   q(x+k*(w+2.382)*.25,1.881,z+j*.079,(w-2.382)/2,3.762,.193,lead,'metal');
   q(x+k*.589,1.26,z+j*.018,1.166,2.52,.059,0x92a6ab,'metal');
   q(x+k*1.223,1.279,z+j*.171,.065,2.559,.055,gold,'light');
   q(x+k*.074,1.209,z+j*.051,.019,2.389,.021,white);
   q(x+k*1.553,1.359,z+j*.203,.214,.514,.046,ink);
   for(const i of [-1,1])post([x+k*1.553,1.349+i*.097,z+j*.203],[x+k*1.553,1.349+i*.097,z+j*.246],.049,i===1?gold:steel,'light')
  }
  q(x,3.227,z+j*.079,w,1.404,.193,lead,'metal');
  q(x,2.646,z+j*.125,2.503,.114,.171,ink);
  B.sign(x,3.009,z+j*.189,2.215,.513,j>0?0:PI,(f+1)+'F  '+lift.name,'#1f4250','#ffe6b5');
  lift.front=j*6.55;
  B.action(lift.name+' · 选择楼层',x,lift.front,1.923,{kind:'lift',which:j},null)
 }
 for(const X of F.stairs){
  // 24 x 175 mm risers; each run is 12 x 320 mm, with full-width half landing.
  mass(X,0,-3.019,5.982,.235,3.943,stone);
  const inboard=X>0?21.079:-21.079;
  mass(inboard,0,.287,.189,6.781,3.967,white);
  for(let j of [-1,1])q(X+1.396*j,.022,4.11,2.44,.035,.075,edge);
  if(f===count-1){
   mass(X-1.393,0,3.585,2.809,.109,1.12,edge);
   q(X-1.393,1.149,3.585,2.809,.066,.131,lead,'oak')
  }
  if(!f)mass(X+1.393,0,3.585,2.809,.109,1.121,edge);
  // An overlapping mezzanine edge must not lift a foot early from below.
  if(f<count-1){
   slab(X,-1.56,5.6,2.64,2.1,.208);
   for(const j of [-1,1]){
    const x=X+1.394*j,base=j<0?0:2.1,start=j<0?3.6:-.24;
    for(let i=0;i<12;i++){
     const z=start+j*(i+.5)*.32,y=base+(i+1)*.175;
     mass(x,y-.211,z,2.788,.32,.211,stone,'stair','stone');
     q(x,y+.004,z-j*.133,2.724,.009,.031,edge);
     if(!(i%2)){
      for(let k of [-1,1])post([x+1.271*k,y,z],[x+1.271*k,y+.947,z],.024,steel,'metal')
     }
    }
    for(const k of [-1,1]){
     const u=x+1.271*k;
     post([u,base-.079,start],[u,base+2.021,start+j*3.84],.108,lead,'metal');
     for(const [r,Y] of [[.042,1.044],[.024,.503]]){
      post([u,base+Y,start],[u,base+2.1+Y,start+j*3.84],r,lead,'oak')
     }
    }
   }
   h(X,1.71,.167,3.891,0,5.369,'wall');
   q(X,2.601,1.68,.082,5.211,3.84,0xbedade,'glass');
   q(X,2.625,3.603,.134,5.25,.134,lead,'metal');
   B.sign(X,3.362,-2.889,2.431,.545,0,(f+1)+'F   ↗   '+(f+2)+'F','#315f60','#ffebc6')
  }
  if(!f){
   // Closed spandrel under the return flight, accessible from neither side.
   mass(X+1.389,0,1.595,2.742,3.477,1.973,stone)
  }
  B.sign(X,2.834,-3.143,2.679,.714,PI,X<0?'左楼梯   ←':'→   右楼梯','#325d64','#ffead1')
 }
 // Linear lights, door-side borrowed light, colored wayfinding and expansion joints.
 for(const j of [-1,1]){
  for(let i=-6;i<=6;i++){
   const x=i*4.1;
   q(x,3.842,j*6.877,2.681,.132,.518,steel);
   q(x,3.765,j*6.877,2.631,.029,.465,0xffedcd,'light');
   q(x,.008,j*6.917,.012,.014,4.097,0xaea99c)
  }
  for(let k of [-1,1])q(0,.015,j*6.896+k*1.675,53.74,.019,k===1?.066:.129,j>0?edge:0xb09067);
  for(let x of [-19.117,0,19.117])q(x+j*1.646,.013,0,.064,.021,10.417,edge);
  for(let x of [-12.765,12.765]){
   const north=j<0;

   q(x,2.972,j*6.839,3.279,.617,.099,ink,'metal',0,PI/2);
   for(let s of [-1,1])B.sign(x+s*.056,2.972,j*6.839,3.211,.559,s*PI/2,north?'后勤   /   '+(f+1)+'F':'客梯   /   '+(f+1)+'F','#204754','#ffebc7');
   for(let k of [-1,1])q(x,3.596,j*6.839+k*1.24,.027,.657,.027,steel,'metal')
  }
 }

}
