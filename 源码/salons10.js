// Reusable street-level furnishings. No scene, physics, NPC or event registration.
// Local +Z is the shopfront, eye level ~1.62 m. All moving parts are omitted.
const Salons10=(()=>{
 'use strict';
 const {model,plain,brushed,shadedGlass:glass,oak,wool,travertine:stone,hash}=R8;
 const {lamp}=Finish10;
 const cache=new Map(),lathe=new Map(),S=[-1,1],pi=Math.PI,tau=pi*2;
 const cream=0xf7efdb,sand=0xd8c6a5,linen=0xf1e4cc,walnut=0x7a5642,oakTone=0xac865c,
   brass=0xbd9760,steel=0x829497,ink=0x203438,blue=0x224f65,teal=0x32685c,mint=0x8eb5a5,
   poppy=0xcc5946,marigold=0xe6b05c,smoke=0x5a6868,jade=0x4c7c5a,bark=0x854638;
 const kinds=[
   ['cafe','咖啡烘焙','点咖啡与现烤面包',0x875540,0xbb8957,0x536b62],
   ['flower','花艺','挑选鲜花',0x496e53,0xdaa6a0,0x819a6a],
   ['books','书店与印刷','选购明信片和海岛礼物',0x724334,0xb9925d,0x25515c],
   ['market','便利超市','选购日常补给',0x22675e,0xe69c58,0x97b3a6],
   ['sport','运动用品','挑选运动装备',0x1d5061,0xd96940,0x6f9c9a],
   ['tech','科技展厅','体验智能设备',0x174677,0x63c9f0,0x9baebe],
   ['meal','海鲜食堂','选海鲜点餐',0x1c5668,0xe38b57,0x92c4bf],
   ['tea','山野会客厅','选茶与茶点',0x464f3d,0xa27450,0xb1ad87]
 ];
 const orb=new T.SphereGeometry(1,9,6),bud=new T.SphereGeometry(1,6,4);
 function build(i){
   const [key,name,label,dark,accent,cool]=kinds[i];
   const root=new T.Group();root.name='街坊 · '+name;
   const m=model(root,false),{panel:B,pole:P,face:F}=m;
   const boxes=[],actions=[],spill=[],racks=[];
   const action=(x,z,mode,caption,yaw=0,bay=0)=>actions.push({x,z,yaw,key:mode,label:caption,bay});
   // Shared immutable fixtures retain the counter's own local axes. Only
   // their anchors are transformed to each of the street orientations.
   function stock(x,z,title,goods,a=0){
      const bay=racks.length;
      racks.push(Object.freeze({x,z,a,title,goods:Object.freeze(goods.map(t=>Object.freeze(t)))}));
      return bay
   }
   function shelf(keys,y,pitch,scale=1,z=0){
      return keys.map((key,j)=>({key,x:(j-(keys.length-1)/2)*pitch,y,z,scale}))
   }
   function hit(x,z,w,d,top,kind='cabinet',bottom=0){boxes.push([x,z,w,d,bottom,top,kind])}
   const puck=(x,y,z,r,h,c,mat=plain,n=12)=>m.disc(x,y,z,r,h,c,mat,n);
   const oval=(x,y,z,a,b,d,c,mat=plain,rot=null,small=false)=>m.primitive(small?bud:orb,x,y,z,a,b,d,c,mat,rot);
   function spun(x,y,z,profile,c,mat=plain,n=12,rot=null){
      const id=n+'-'+profile.flat().join(',');
      let geo=lathe.get(id);
      if(!geo){
         geo=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n);
         lathe.set(id,geo)
      }
      m.primitive(geo,x,y,z,1,1,1,c,mat,rot)
   }
   function loop(x,y,z,r,t,c,mat=brushed,axis='z',n=18){
      for(let j=0;j<n;j++){
        const v=k=>{
          const a=k*tau/n,b=r*Math.cos(a),d=r*Math.sin(a);
          return axis==='z'?[x+b,y+d,z]:axis==='y'?[x+b,y,z+d]:[x,y+b,z+d]
        };
        P(v(j),v(j+1),t,c,mat,5)
      }
   }
   function cup(x,h,z,col=cream,tea=false){
      puck(x,h+.018,z,.159,.028,linen,stone,12);
      spun(x,h+.024,z,[[.038,0],[.065,.013],[.093,.124],[.081,.124],[.068,.092],[.001,.09]],col,stone);
      puck(x,h+.131,z,.079,.013,tea?0x986433:0x583421,plain,11);
      if(!tea)for(let k=0;k<3;k++)oval(x-.027+.026*k,h+.14,z,.013,.003,.04,cream,plain,[0,.2*k,0],true)
   }
   function crate(x,y,z,w,d,h,tint=oakTone){
      B(x,y+.024,z,w,.048,d,walnut,oak);
      for(let k of S){
        B(x,y+h*.5,z+k*(d-.035)*.5,w,h,.036,tint,oak);
        B(x+k*(w-.036)*.5,y+h*.5,z,.036,h,d,tint,oak);
        B(x,y+h*.78,z+k*(d*.5+.002),w*.251,.038,.014,ink)
      }
   }
   function bottle(x,y,z,c,size=1){
      const k=size;
      puck(x,y+.117*k,z,.067*k,.234*k,c,plain,8);
      puck(x,y+.126*k,z,.068*k,.102*k,cream,plain,8);
      puck(x,y+.271*k,z,.039*k,.073*k,c,plain,8);
      puck(x,y+.319*k,z,.041*k,.034*k,dark,plain,8)
   }
   function leaves(x,y,z,h,count=10,seed=2){
      for(let j=0;j<count;j++){
        const a=j*2.4+seed,q=.52+.56*hash(j,seed),r=h*(.216+.173*hash(seed,j)),s=h*q;
        const v=(t,k)=>[x+r*t*t*Math.sin(a)+k*Math.cos(a),y+t*s-.192*t*t*t*h,z+r*t*t*Math.cos(a)-k*Math.sin(a)];
        F(v(0,0),v(.51,h*.058),v(.84,h*.039),v(1,0),[0x497445,0x799351,0x356256][j%3],wool);
        F(v(0,0),v(1,0),v(.84,-h*.041),v(.51,-h*.063),[0x547437,0x77995b,0x558568][j%3],wool)
      }
   }
   function fig(x,z,h=1.694){
      spun(x,.017,z,[[.33,0],[.358,.068],[.426,.71],[.423,.765],[.37,.765],[.366,.7]],i===5?steel:cream,stone,16);
      puck(x,.719,z,.372,.052,walnut,oak);
      puck(x,.681,z,.431,.026,accent,brushed);
      leaves(x,.727,z,h,18,i+4);hit(x,z,.837,.837,.826,'planter')
   }
   function rack(x,z,w,n=4,base=.29,step=.476,col=oakTone){
      const top=base+step*n;
      hit(x,z,w,.768,top+.16);
      spill.push({x,z,w:w*.5,h:base,step,n});
      B(x,top/2,z-.326,w-.031,top,.093,dark,oak);
      B(x,base*.5,z,w-.149,base,.638,col,oak);
      for(let k of S)B(x+k*(w*.5-.04),top*.5,z,.08,top,.761,col,oak);
      for(let j=0;j<=n;j++){
        const h=base+j*step;
        B(x,h,z,w,.053,.761,col,oak);
        if(j>0)B(x,h-.043,z+.291,w-.182,.025,.062,i===5?0xacd7ff:cream,lamp)
      }
      B(x,top+.09,z,w+.074,.127,.831,accent,brushed)
   }
   function display(x,z,w,d,y=.816,tone=cool,surface=stone){
     hit(x,z,w,d,y,'table');
     spill.push({x,z:z+d*.5,w:w*.5,h:y-.104,step:1,n:0});
     B(x,.057,z,w-.344,.109,d-.254,ink);
     B(x,y*.477,z,w-.134,y-.158,d-.143,tone,surface);
     B(x,y-.046,z,w,.092,d,linen,stone);
     B(x,y-.104,z+d*.5-.041,w-.132,.028,.026,i===5?0x70cee7:sand,lamp)
   }
   function stool(x,z,high=.741){
     const r=.341;
     puck(x,.039,z,.239,.078,ink,brushed,9);puck(x,high*.498,z,.061,high-.124,brass,brushed,8);
     puck(x,high-.106,z,r,.075,walnut,oak,10);puck(x,high-.047,z,r*.961,.112,cool,wool,12);
     hit(x,z,r*1.899,r*1.899,high,'seat')
   }
   function rug(x,z,w,d,c){
      B(x,.014,z,w,.018,d,c,wool);
      for(let k of S){
        B(x+k*(w/2-.138),.025,z,.032,.011,d-.203,sand,wool);
        B(x,.025,z+k*(d/2-.146),w-.269,.011,.034,sand,wool)
      }
   }
   // Recessed plinth, low-key till, toe light and inset counter lining.
   const CX=-5.64,CZ=3.55,Y=1.084;
   function shopfront(){
     hit(CX,CZ,6.118,1.376,Y,'counter');
     B(CX,.061,CZ,5.757,.122,1.049,ink,brushed);
     B(CX,.121,CZ+.541,5.436,.041,.029,cream,lamp);
     const trim=i===5?steel:i===3?teal:i===7?walnut:accent;
     const counterBody=[0x8e5738,0xebddd2,0x724131,0x2a5551,0x35526a,0xa8bbcc,0x2e6481,0x6c5738][i];
     B(CX,.543,CZ,5.973,.823,1.212,counterBody,i===5?brushed:i===1?stone:oak, i%3===1?.104:.012);
     B(CX,.994,CZ,6.116,.18,1.376,i===5?0xcddeeb:i===7?0xa36e4a:cream,i===5?brushed:i===7?oak:stone,i===1?.089:.048);
     for(let k of S)B(CX+k*2.94,.589,CZ,.099,.902,1.268,trim,brushed);
     B(CX,.878,CZ+.607,5.779,.039,.043,accent,brushed);
     const front=(x,y,z,w,h,d,c,mat=brushed,rotation=0)=>B(CX+x,y,CZ+.608+z,w,h,d,c,mat,0,rotation?[0,0,rotation]:null);
     if(i===0||i===7){
       // Bent timber flutes in the bakery. The tea counter has two rows
       // of square kumiko panels and a low brass rail.
       if(i===0)for(let j=-23;j<=23;j++)front(j*.121,.513,.021,.079,.668,.054,j%3?oakTone:walnut,oak);
       else for(let j=-9;j<=9;j++)for(let r=0;r<2;r++){
         front(j*.296,.349+.314*r,.02,.263,.278,.025,(r+j)%3?ink:teal,plain);
         front(j*.296,.349+.314*r,.04,.156,.156,.018,brass,brushed,pi/4);
         front(j*.296,.349+.314*r,.051,.111,.111,.016,walnut,oak,pi/4)
       }
     }else if(i===1){
       for(let j=-3;j<=3;j++){
         for(let k=0;k<12;k++)oval(CX+j*.811+.155*Math.sin(k*pi/6),.508+.161*Math.cos(k*pi/6),CZ+.654,.046,.13,.022,j%2?0xbe735f:jade,plain,[0,0,-k*pi/6],true);
         oval(CX+j*.811,.511,CZ+.66,.057,.057,.02,brass,brushed,null,true)
       }
     }else if(i===2){
       front(0,.499,.012,5.62,.651,.03,ink,plain);
       for(let j=-24;j<=24;j++){
         const h=.301+.242*hash(j,191);
         front(j*.109,.214+h/2,.04,.093,h,.052,[linen,walnut,teal,0xb46543,0xccae73][(j+25)%5],wool);
         front(j*.109,.27+h/2,.07,.047,.031,.009,cream)
       }
     }else if(i===3){
       for(let j=-4;j<=4;j++)for(let k=0;k<2;k++){
          front(j*.615,.337+.341*k,.02,.578,.306,.038,k?oakTone:0xb27e4e,oak);
          front(j*.615,.362+.341*k,.045,.182,.04,.034,ink)
       }
     }else if(i===4||i===5){
       for(let j=-7;j<=7;j++){
          front(j*.36,.497,.024,.238,.624,.051,i===5?0xc2d7de:ink,brushed,i===4?-.41:0);
          front(j*.36,.497,.055,.024,.566,.014,i===5?0x9ce3f4:accent,i===4?brushed:lamp,i===4?-.41:0)
       }
     }else{
       for(let j=-16;j<=16;j++)for(let k=0;k<3;k++){
         let u=j*.167+(k%2)*.082;
         for(let g=0;g<6;g++){
           const p=a=>[CX+u+.083*Math.cos(a),.316+k*.184+.088*Math.sin(a),CZ+.633];
           F(p(g*pi/6),p((g+1)*pi/6),[CX+u,.316+k*.184,CZ+.633],[CX+u,.316+k*.184,CZ+.633],j%2?mint:cream,plain)
         }
       }
     }
     front(0,.819,.024,5.62,.016,.027,i===5?0x9ae3f0:0xffd389,lamp)

     const u=-3.37;
     B(u,Y+.114,CZ,.211,.224,.191,ink,brushed);
     B(u,Y+.341,CZ,.613,.385,.068,ink,brushed,0,[-.204,0,0]);
     B(u,Y+.344,CZ+.042,.543,.311,.021,0x94bec4,plain,0,[-.204,0,0]);
     for(let s=0;s<3;s++)B(u-.039,Y+.396-s*.051,CZ+.037+s*.011,.343-.06*s,.016,.017,cream,plain);
     B(u-.457,Y+.043,CZ+.323,.234,.08,.343,smoke,brushed);
     for(let j=0;j<3;j++)for(let k=-1;k<=1;k++)B(u-.457+k*.059,Y+.092,CZ+.252+j*.073,.046,.021,.056,j===2&&k===1?mint:cream);
     hit(-3.37,CZ,.621,.41,1.631,'terminal',Y);
     // The card reader occupies the right end. The espresso machine
     // and letterpress have their own narrower presentation trays.
     const keys=[
        ['coffee','cake','juice'],['flowers','shell','postcard','jam'],['postcard','shell'],
        ['water','bread','milk','berry','fish','kit'],['sun','goggles','socks','sunscreen','kit'],
        ['lens','lamp'],['meal','fish','juice','cake','coffee'],['tea','lamp','soap','towel','cake']
     ][i];
     const x=i===0?-5.137:i===2?-5.094:-6.216;
     const y=i===0?Y+.0685:Y;
     stock(x,CZ,label,shelf(keys,y,i===0?.665:i===2?.986:i===5?1.574:minSpace(keys),i===0?.74:i===5?1.176:1));
     function minSpace(a){return Math.min(.938,4.55/a.length)}
     action(-5.53,5.31,key,label)
   }


   function loaf(x,y,z,k=0){
     const c=[0xbc7841,0xd6a961,0xa96138][k%3];
     oval(x,y+.108,z,.227,.115,.153,c,wool);
     for(let j=-1;j<=1;j++)B(x+j*.08,y+.214-Math.abs(j)*.011,z,.013,.014,.093,linen,wool,0,[0,.341,0])
   }
   function oven(){
     // A two-group espresso machine and its mill, followed by a glazed
     // pastry counter. Cups along the warmer share the stoneware glaze.
     hit(-7.31,CZ,1.727,.919,2.247,'machine',Y);
     const x=-7.31;
     B(x,Y+.213,CZ,1.607,.396,.699,steel,brushed,.036);
     B(x,Y+.646,CZ-.217,1.591,.562,.281,dark,brushed);
     B(x,Y+.849,CZ,1.691,.233,.716,0xb0704e,brushed);
     for(let s of S){
       const u=x+s*.381;
       puck(u,Y+.688,CZ+.119,.098,.182,ink,brushed,9);
       P([u,Y+.632,CZ+.117],[u+.294*s,Y+.631,CZ+.268],.031,walnut,oak,7);
       cup(u,Y+.416,CZ+.15);
       cup(u,Y+.976,CZ-.027);
       B(u,Y+.871,CZ+.368,.172,.082,.021,sand,lamp)
     }
     hit(-5.137,CZ,2.151,.849,Y+.55,'glass',Y);
     B(-5.137,Y+.035,CZ,2.139,.067,.811,oakTone,oak);
     // Leave the glazed pastry bay open to the aisle and its shelf tickets.
     for(let k of S)B(-5.128+k*1.051,Y+.279,CZ,.027,.497,.807,mint,glass);
     B(-5.128,Y+.539,CZ,2.143,.023,.819,mint,glass);
     B(-5.128,Y+.535,CZ+.406,2.14,.028,.017,brass,brushed);
     rack(-5.841,-.061,5.966,3,.461,.631);
     for(let l=0;l<3;l++)for(let j=-5;j<=5;j++){
        const u=-5.816+j*.482,h=.524+l*.631;
        B(u,h+.202,-.018,.347,.391,.296,[sand,ink,poppy][(j+7+l)%3],wool);
        B(u,h+.214,.137,.197,.129,.021,linen);
        B(u,h+.405,-.018,.311,.033,.287,brass)
     }
     // Curved-paddle loaves in a separate recessed oven bank.
     display(-5.98,-6.521,5.729,1.515,.846,0xaa8768,oak);
     const bread=stock(-5.98,-6.128,'烘焙架',shelf(['bread','loaf','bun','meal'],.846,1.139,.863));
     for(let k of S){
        const u=-5.98+k*1.294;
        B(u,1.599,-6.926,2.371,1.537,.672,cool,stone);
        B(u,1.54,-6.562,2.026,1.029,.076,ink,brushed);
        for(let n=0;n<2;n++){
          B(u,1.196+n*.476,-6.518,1.926,.04,.042,0xd99c62,lamp);
          B(u,1.346+n*.461,-6.48,1.282,.058,.044,brass,brushed)
        }
        hit(u,-6.926,2.364,.672,2.37,'cabinet',.846)
     }
     rug(5.843,1.487,6.237,7.137,0x8b6b53);
     for(let z of [-.423,3.291]){
       puck(5.782,.782,z,1.041,.091,cream,stone,20);
       puck(5.782,.379,z,.224,.722,walnut,oak,14);
       hit(5.782,z,1.989,1.989,.833,'table');
       for(let k of S){
         stool(5.782+1.422*k,z,.506);cup(5.782+k*.469,.839,z)
       }
       loaf(5.783,.833,z+.327,1)
     }
     fig(8.778,.897);
     action(5.733,5.274,'photo','在窗边拍照');
     action(-5.81,-4.508,'cafe','挑选刚出炉的面包',0,bread)
   }
   function bloom(x,y,z,g,bunch=7,size=1){
     const tones=[0xd68581,0xf2bf94,0xf0e2cb,0xc95b63,0xe6ac45,0x957da7];
     const q=tones[g%6];
     spun(x,y,z,[[.181,0],[.189,.02],[.222,.444],[.231,.462],[.224,.493],[.182,.489]],g%2?cream:cool,stone,10);
     leaves(x,y+.438,z,.638*size,9,g);
     for(let j=0;j<bunch;j++){
       const a=j*2.48+g,r=(j%3?.227:.081)*size;
       const X=x+r*Math.cos(a),Z=z+r*Math.sin(a),Y=y+.496+(.215+.307*hash(j+114,g+24))*size;
       P([x,y+.403,z],[X,Y,Z],.011,0x456e4d,wool,4);
       for(let i=0;i<6;i++){
          const p=(t,w)=>[X+Math.cos(t)*w*size,Y+Math.abs(w)*.456,Z+Math.sin(t)*w*size],t=i*pi/3+.125*j;
          F([X,Y,Z],p(t-.584,.094),p(t,.143),p(t+.584,.094),j%5?q:tones[(g+1)%6],wool)
       }
       puck(X,Y+.028,Z,.041,.034,marigold,plain,6)
     }
   }
   function florist(){

     // A stepped potting bench with wrapped paper, scissors and twine.
     for(let j=0;j<2;j++){
        let h=.712+j*.721,z=.356-j*.798;
        display(-5.774,z,6.066,.751,h,teal,oak);
        for(let k=0;k<6;k++)bloom(-8.327+k*1.012,h+.012,z,k+j,7,1)
     }
     for(let j=0;j<3;j++){
        const x=3.492+2.142*j,z=.843+.463*(j%2),h=[.618,1.04,.791][j];
        puck(x,h*.5,z,.914,h,i%2?cream:mint,stone,16);
        puck(x,h-.074,z,.928,.051,brass,brushed,16);
        hit(x,z,1.841,1.842,h+1.104,'planter');
        if(j===1)stock(x,z,'当季鲜花',shelf(['flowers','postcard'],h,.748,1.063));
        else for(let k=0;k<4;k++)bloom(x+.51*Math.cos(k*pi/2),h,z+.491*Math.sin(k*pi/2),j*2+k,5,1.09)
     }
     display(-5.991,-6.336,6.027,1.659,.921,walnut,oak);
     for(let j=0;j<6;j++){
        const x=-8.43+j*.361;
        P([x,1.044,-6.941],[x+.211,1.041,-5.83],.112,j%2?sand:cream,wool,8)
     }
     for(let k=0;k<3;k++)bloom(-5.546+k*.791,.918,-6.417,k,5,.941);
     fig(8.592,5.116,1.79);fig(2.788,-2.62,1.371);
     action(5.61,3.409,'flower','挑选花束与明信片',0,1);
     action(-5.702,-4.49,'photo','在花艺台留影')
   }
   function book(x,y,z,c,s=.514,t=.36,a=0){
     B(x,y+.044,z,s,.074,t,linen,wool,0,[0,a,0]);
     for(let k of [0,.084])B(x,y+k,z,s+.032,.012,t+.03,c,wool,0,[0,a,0]);
     B(x-Math.sin(a)*(.5*t+.009),y+.043,z-Math.cos(a)*(.5*t+.009),s,.092,.026,c,wool,0,[0,a,0])
   }
   function pressShop(){
     const colours=[dark,oakTone,marigold,blue,0xbed7c2,0xddd8be,0x827d7b,0x9b2f3e];
     function shelves(x,z,w,h,n){
       rack(x,z,w,n,h,.476,walnut);
       for(let j=0;j<n;j++){
         let v=x-w/2+.172;
         for(let k=0;v<x+w/2-.309;k++){
           const size=.149+.091*hash(j+21,k+44),H=.272+.12*hash(k,j);
           const c=colours[(j*7+k*3)%8],base=h+.032+j*.476;
           B(v+size*.5,base+H*.5,z+.043,size-.009,H,.397,c,wool);
           B(v+size*.5,base+.063,z+.249,size*.773,.018,.017,sand);
           if(k%5===0)B(v+size*.5,base+H*.729,z+.248,size*.664,.056,.017,brass);
           v+=size
         }
       }
     }
     shelves(-5.751,-.102,5.798,.318,5);
     shelves(-6.129,-6.965,5.49,.257,4);
     display(6.068,.638,5.374,1.981,.861,cool,oak);
     for(let j=0;j<3;j++)for(let k=0;k<3;k++)book(5.016+j*1.073,.863+.103*k,.063,colours[(k+j)%8],.71,.64,k*.042);
     const gifts=stock(4.755,1.025,'书桌陈列',shelf(['postcard','jam','flowers'],.861,.793));
     // Cast-iron platen press with a flywheel and raised wood type tray.
     hit(-7.018,CZ,1.918,1.044,2.663,'machine',Y);
     const x=-6.971;
     B(x,1.248,CZ,1.482,.31,.931,ink,brushed);
     for(let k of S){
        B(x+k*.511,1.85,CZ-.233,.214,1.12,.308,cool,brushed);
        P([x+k*.511,2.321,CZ-.226],[x,2.554,CZ-.215],.119,cool,brushed,8)
     }
     B(x,1.438,CZ+.09,1.274,.082,.811,brass,brushed);
     B(x,1.487,CZ+.089,1.091,.023,.713,cream,wool);
     B(x,1.71,CZ+.098,1.17,.114,.79,ink,brushed);
     puck(x,2.163,CZ+.121,.103,.864,brass,brushed,8);
     loop(x-.831,1.939,CZ+.088,.451,.041,cool,brushed,'x');
     for(let j=0;j<7;j++)P([x-.834,1.939,CZ+.088],[x-.834,1.939+.448*Math.cos(j*tau/7),CZ+.088+.448*Math.sin(j*tau/7)],.016,brass,brushed,5);
     // Brass edge of the letterpress tray beside the postcard display.
     B(-5.103,Y+.012,3.153,1.948,.021,.038,brass,brushed);
     fig(8.577,5.61);
     rug(5.163,4.74,4.76,2.396,0x716852);
     stool(4.247,4.847,.497);stool(6.361,4.847,.497);
     action(5.738,2.91,'album','翻看岛上手绘本');
     action(4.066,2.91,'books','挑选书桌上的礼物',0,gifts);
     action(7.722,2.91,'post','海风邮局 · 写明信片');
     action(-5.61,-5.076,'photo','在藏书区留影')
   }


   function provisions(){
     // Refrigerated doors, sliding runners and separate price strips.
     rack(-5.92,-.188,5.972,4,.233,.542,steel);
     for(let j=0;j<4;j++)for(let k=0;k<14;k++){
       const x=-8.521+.394*k,y=.278+.542*j,z=-.184;
       const tone=[blue,mint,cream,0xc46942,0x7f9f54,0xf0c466][(j*3+Math.floor(k/3))%6];
       B(x,y+.178,z,.327,.351,.395,tone);
       B(x,y+.387,z,.263,.061,.323,cream);
       B(x,y+.193,z+.203,.152,.121,.014,linen);
       B(x,y-.034,z+.393,.197,.042,.021,marigold)
     }
     for(let j=0;j<4;j++){
       let x=-8.086+j*1.447;
       B(x,1.321,.262,1.398,2.153,.028,0x9bc9c7,glass);
       B(x-.697,1.348,.279,.048,2.344,.062,steel,brushed);
       B(x+.521,1.366,.326,.034,.739,.067,steel,brushed)
     }
     for(let z of [-1.129,2.864]){
        const n=6;
        rack(5.891,z,5.238,3,.161,.483,cream);
        for(let j=0;j<3;j++)for(let k=0;k<n;k++){
           if(z>0&&j>=1&&k>0&&k<5)continue;
           const x=3.846+k*.816,h=.211+j*.483;
           for(let r of S){
              const tone=[teal,poppy,cream,marigold,0x5594ac,0xc99a6f][(j+k*3+(z>0?2:0))%6];
              B(x+r*.193,h+.166,z,.326,.332,.476,tone);
              B(x+r*.193,h+.229,z+.243,.233,.062,.012,linen)
           }
        }
     }
     display(-5.641,-6.509,6.118,1.672,.761,0x788e5c,oak);
     for(let j=0;j<4;j++){
        const u=-7.905+j*1.471;
        if(j===1||j===2)continue;
        crate(u,.774,-6.53,1.335,1.381,.252);
        for(let k=0;k<12;k++)oval(u-.487+k%4*.317,1.037,-6.886+Math.floor(k/4)*.361,.165,.173,.173,
           [poppy,0xa7b05e,marigold,0xb35137][j],plain,null,true)
     }
     const groceries=stock(5.891,2.896,'货架 · 食品与材料',[
        ...shelf(['milk','water','bread','berry'],1.1535,.767,.662),
        ...shelf(['salt','oil','glass','wood'],.6705,.767,.662)
     ]);
     const fruit=stock(-5.699,-6.417,'鲜果与水产',shelf(['berry','fish','milk','water'],.761,.657,.917));
     action(5.527,4.753,'market','挑选食品与材料',0,groceries);
     action(-5.72,-4.61,'market','选购鲜果与水产',0,fruit)
   }
   function sport(){
     const surf=(x,z,c,h,angle)=>{
       const p=(y,u,d)=>[x+u+(y-.5)*angle,.173+h*y,z+d+.117*(y-.47)**2];
       const w=t=>.397*Math.pow(Math.sin(pi*t),.52);
       for(let k=0;k<17;k++){
         const a=k/17,b=(k+1)/17;
         for(let s of S){
           const qa=Math.max(.024,w(a)),qb=Math.max(.023,w(b));
           F(p(a,0,.011),p(a,qa*s,.011),p(b,qb*s,.011),p(b,0,.011),k===11||k===12?cream:c);
           F(p(a,qa*s,.011),p(b,qb*s,.011),p(b,qb*s,-.082),p(a,qa*s,-.082),cream)
         }
       }
       P(p(.013,0,.052),p(.985,0,.052),.017,walnut,oak,5);
       B(x,1.124,z+.036,.158,.206,.031,cream,plain,0,[0,0,pi*.25])
     };
     B(-5.891,.138,-.036,5.63,.276,.737,ink,brushed);
     hit(-5.891,-.036,5.693,.892,3.186);
     for(let i=0;i<6;i++)surf(-8.2+.93*i,.063,[poppy,mint,steel,marigold,blue,0x9d553d][i],2.48+.431*Math.sin(i*2.7),.123*Math.cos(i));
     for(let i of S)B(-5.891+i*2.72,1.148,-.213,.067,2.116,.066,steel,brushed);
     B(-5.891,1.398,-.183,5.516,.067,.072,brass,brushed);
     // Life-size road bike, chain, gearing, rim stripes, spokes and drop bars.
     display(5.723,.646,4.389,1.842,.239,ink,brushed);
     hit(5.723,.646,3.114,.942,1.934,'display',.234);
     const x=5.631,y=.892,z=.716;
     const v=(u,h,d=0)=>[x+u,y+h,z+d];
     for(let s of S){
       let u=.857*s;
       loop(x+u,y,z,.601,.051,ink,plain,'z',24);
       loop(x+u,y,z+.024,.544,.018,brass,brushed,'z',20);
       for(let n=0;n<12;n++)P(v(u,0),v(u+.537*Math.cos(n*tau/12),.537*Math.sin(n*tau/12)),.0075,steel,brushed,4);
       P(v(u,0,-.114),v(u,0,.126),.056,steel,brushed,7)
     }
     for(let [a,b] of [[[.86,0],[.509,.827]],[[.57,.701],[-.133,-.129]],[[-.14,-.129],[-.388,.846]],[[-.314,.657],[.51,.742]],
       [[-.317,.64],[-.855,0]],[[-.85,0],[-.123,-.121]]])P(v(...a),v(...b),.047,accent,brushed,8);
     B(x-.43,y+.866,z,.432,.092,.227,ink,wool,.043);
     P(v(.506,.812),v(.803,.996),.039,ink,brushed,7);
     P(v(.809,.997,-.338),v(.809,.997,.336),.039,ink,brushed,7);
     loop(x-.151,y-.128,z+.111,.149,.032,steel,brushed,'z',14);
     P(v(-.814,.077,.118),v(-.123,.017,.119),.011,ink,brushed,4);
     P(v(-.814,-.076,.118),v(-.134,-.276,.119),.011,ink,brushed,4);
     rack(-5.856,-6.885,5.431,3,.291,.622,steel);
     const gear=stock(-5.856,-6.84,'户外装备架',[
       ...shelf(['kit','goggles','sun'],.9395,1.188,.943),
       ...shelf(['sunscreen','socks','towel'],1.5615,1.188,.886)
     ]);
     for(let k=-3;k<=3;k++){
       const u=-5.856+.723*k;
       B(u,.482,-6.874,.687,.334,.49,k%2?dark:cool);
       B(u,.651,-6.861,.704,.046,.517,cream);
       B(u,.482,-6.619,.193,.091,.017,linen)
     }
     display(5.692,4.956,5.524,1.141,.464,ink,brushed);
     const garments=stock(5.692,4.906,'海岛服饰',shelf(['breeze','orchid','grove'],.464,1.454,.974));
     action(5.731,2.853,'photo','给公路车拍照');
     action(-5.817,-4.976,'sport','挑选户外装备',0,gear);
     action(5.692,6.545,'sport','挑选海岛服饰',0,garments)
   }
   function technology(){
     const ice=0x7bddfb;
     // Banded optical plinth with three split circular tracks.
     const x=5.732,z=.661;
     hit(x,z,3.695,3.442,3.71,'display');
     for(let [h,r,d,c,m] of [[.12,1.764,.207,ink,brushed],[.235,1.831,.045,ice,lamp],
        [.307,1.792,.109,steel,brushed],[.392,1.226,.081,cream,brushed],[.643,.365,.456,dark,brushed],[.898,.409,.067,ice,lamp]])puck(x,h,z,r,d,c,m,26);
     for(let i=0;i<3;i++){
       const r=1.717-.119*i;
       const p=j=>{
          const a=(j/33)*tau+i*1.644,b=Math.sin(a)*r;
          return [x+r*Math.cos(a),1.97+b*Math.cos(i*.613),z+b*Math.sin(i*.613)]
       };
       for(let j=0;j<30;j++)P(p(j),p(j+1),i?.027:.059,j%11<9?dark:ice,j%11<9?brushed:lamp,6)
     }
     // A cutaway rotor assembly. Arms and hubs are actually linked.
     P([x,.92,z],[x,1.95,z],.036,ice,glass,8);
     oval(x,1.983,z,.486,.217,.31,0xc9d6df,brushed);
     oval(x,1.889,z+.294,.221,.147,.126,ink,brushed);
     for(let j=0;j<4;j++){
        const t=j*pi*.5+.786,u=x+.963*Math.sin(t),v=z+.963*Math.cos(t);
        P([x,1.945,z],[u,2.105,v],.073,cream,brushed,8);
        puck(u,2.19,v,.13,.246,dark,brushed,10);
        B(u,2.321,v,.784,.033,.109,ink,brushed,0,[0,t*.63,0]);
        loop(u,2.301,v,.438,.017,ice,lamp,'y',14)
     }
     display(-5.839,-6.441,6.164,1.623,.763,steel,brushed);
     for(let j=0;j<3;j++){
       const u=-7.841+2.046*j;
       B(u,1.054,-6.457,.126,.573,.139,steel,brushed);
       B(u,1.612,-6.46,1.877,1.173,.106,ink,brushed,.047);
       B(u,1.612,-6.398,1.792,1.091,.031,blue);
       for(let k=0;k<17;k++){
          const v=.3+.391*Math.sin(k*.39+j)**2;
          B(u+(k-8)*.089,1.267+.5*v,-6.363,.039,v,.011,k%3?ice:cool,k%3?lamp:plain)
       }
       B(u,.821,-6.021,.631,.056,.299,ink)
     }
     rack(-5.85,-.13,5.8,3,.287,.726,steel);
     for(let i=0;i<3;i++)for(let k=-4;k<=4;k++){
       const u=-5.866+.588*k,h=.335+i*.726;
       B(u,h+.219,-.067,.412,.438,.323,i%2?cream:cool);
       B(u,h+.246,.101,.214,.154,.017,i%2?blue:dark);
       B(u,h+.14,.114,.163,.019,.011,ice,lamp)
     }
     // Place price cards on the raised side of the demonstration ring.
     display(2.983,3.003,1.528,1.129,.813,blue,brushed);
     const optics=stock(2.983,3.013,'镜头试用台',shelf(['lens'],.813,1,1.159));
     action(5.74,3.569,'photo','光环飞行器 · 取景');
     action(2.961,4.839,'tech','查看长焦相机',0,optics);
     action(-5.77,-4.572,'photo','在数字装置前留影')
   }


   function fish(x,y,z,palette,dir=1){
      const tint=[0x5997a6,0xced1bc,0xd69671][palette];
      oval(x,y,z,.412,.143,.092,tint,brushed);
      oval(x,y-.058,z+.009,.334,.087,.094,cream,plain);
      const p=(dx,h,d=0)=>[x+dx*dir,y+h,z+d];
      F(p(.329,0),p(.555,.18),p(.515,.018),p(.555,-.163),cool,brushed);
      F(p(-.103,.074),p(.128,.221),p(.19,.144),p(.21,.06),accent,brushed);
      oval(x-.297*dir,y+.031,z+.067,.024,.026,.02,ink,plain,null,true)
   }
   function seafood(){
      display(-5.983,-.012,5.791,1.332,.619,blue,brushed);
      hit(-5.983,-.012,5.791,1.332,2.269,'glass',.615);
      for(let j of S){
         B(-5.983+j*2.826,1.422,-.016,.129,1.629,1.361,steel,brushed);
         B(-5.983,1.383,-.012+j*.633,5.59,1.53,.041,mint,glass);
         B(-5.983,1.388+j*.741,-.012,5.826,.106,1.39,blue,brushed)
      }
      B(-5.983,2.054,.625,5.683,.033,.051,0xa2e1ee,lamp);
      B(-5.983,1.341,-.591,5.479,1.398,.027,0x165666);
      for(let j=0;j<7;j++){
         fish(-8.16+j*.711,1.371+.299*Math.sin(j*2.4),.062+j%2*.253,j%3,j%2?-1:1);
         leaves(-8.141+j*.716,.749,-.167,.611+j%3*.183,7,j)
      }

      display(-5.741,-6.436,5.895,1.449,.991,smoke,brushed);
      for(let j of S){
        const u=-5.741+1.391*j;
        puck(u,1.011,-6.478,.586,.071,ink,brushed);
        puck(u,1.294,-6.478,.482,.526,steel,brushed);
        puck(u,1.571,-6.478,.497,.058,cream,stone);
        puck(u,1.671,-6.478,.081,.154,ink,brushed);
        for(let k of S)B(u+.536*k,1.441,-6.478,.199,.081,.112,ink,brushed)
      }
      rug(5.733,.901,5.99,6.291,0x537174);
      B(5.59,.799,.916,3.947,.115,1.629,oakTone,oak);
      for(let j of S){
        B(5.596+j*1.496,.369,.912,.161,.738,1.275,ink,brushed);
        for(let k of S){
          let u=5.59+k*1.032,v=.914+j*.469;
          stool(u,.911+j*1.341,.492);
          if(j>0)continue;
          puck(u,.876,v,.292,.05,cream,stone,14);
          oval(u,.93,v,.191,.08,.119,poppy,plain);cup(u-.482,.867,v,blue,true);
          for(let n of S)B(u+.37+n*.028,.879,v,.026,.024,.406,walnut,oak)
        }
      }
      hit(5.59,.916,3.947,1.629,.876,'table');
      const table=stock(5.59,1.255,'今日菜单',shelf(['meal','juice','coffee','cake'],.8565,.794,.91));
      const catchOfDay=stock(-5.741,-6.153,'今日鲜鱼',shelf(['fish'],.991,1,1.139));
      action(5.65,3.366,'meal','选择餐桌上的菜式',0,table);
      action(-5.761,-4.326,'meal','查看今日鲜鱼',0,catchOfDay)
   }
   function mountain(){
      // Stacked-stone hearth with a copper canopy and split logs.
      display(-5.811,-6.648,5.341,1.517,.326,smoke,stone);
      hit(-5.811,-6.648,5.342,1.39,2.912,'stove',.326);
      for(let j=0;j<8;j++){
        for(let k=-3;k<=3;k++)B(-5.811+k*.739+(j%2?.073:0),.463+.303*j,-7.034,
          .714,.281,.419,[0x887b70,0xa4a095,0xb6afa2][(k+j+6)%3],stone)
      }
      B(-5.811,1.271,-6.659,3.198,1.913,.283,ink,brushed);
      for(let j=-4;j<=4;j++){
        const u=-5.811+j*.288,h=.365+.679*hash(j,16);
        B(u,.559,-6.283,.213,.369,.791,walnut,oak,0,[0,.132*j,0]);
        F([u-.071,.683,-6.138],[u+.144,.663,-6.156],[u+.126,.863,-6.211],[u,.69+h,-6.186],j%2?0xf28a47:0xffda81,lamp)
      }
      B(-5.811,2.13,-6.466,3.661,.302,1.213,0x73594a,brushed);
      B(-5.811,1.951,-6.116,3.382,.041,.073,0xf4ba67,lamp);
      B(-5.811,2.837,-6.494,.601,1.256,.579,ink,brushed);
      rack(-5.811,-.137,5.756,3,.291,.651,walnut);
      for(let i=0;i<3;i++)for(let j=0;j<10;j++){
         const u=-8.143+.513*j,v=.327+.65*i;
         puck(u,v+.181,-.088,.17,.377,[cool,cream,dark][(i+j)%3],stone,10);
         puck(u,v+.402,-.088,.179,.052,brass,brushed,10);
         B(u,v+.231,.084,.146,.126,.019,sand,wool)
      }
      rug(5.756,1.74,6.804,6.812,0x806447);
      display(5.587,1.711,3.481,1.424,.475,walnut,oak);
      for(let j of S){
        const z=1.734+j*1.947;
        B(5.591,.279,z,4.229,.348,1.108,walnut,oak);
        B(5.591,.766,z+j*.468,4.19,.987,.227,cool,wool);
        hit(5.591,z,4.24,1.196,1.253,'seat');
        for(let k of [-1,0,1]){
           const x=5.591+k*1.354;
           B(x,.516,z-.062*j,1.328,.213,.877,cream,wool,.103);
           B(x,.879,z+.271*j,1.289,.635,.182,k%2?cool:dark,wool,.089,[-.17*j,0,0]);
           if(k)B(x,.815,z-.051*j,.539,.486,.164,k<0?accent:linen,wool,.076,[-.257*j,k*.311,0])
        }
      }
      for(let x of [5.604]){
         const h=x>0?.487:Y,z=x>0?1.721:CZ;
         oval(x,h+.138,z,.271,.151,.211,0x638580,stone);
         puck(x,h+.278,z,.138,.038,cream,stone,11);puck(x,h+.32,z,.043,.067,brass,brushed,8);
         loop(x-.239,h+.158,z,.131,.024,0x57665b,stone,'z',11);
         P([x+.18,h+.123,z],[x+.376,h+.251,z],.041,0x638580,stone,9);
         for(let j of S)cup(x+j*.673,h,z+.136,cream,true)
      }
      fig(8.724,-1.565,1.961);
      const drinks=stock(4.296,1.711,'茶桌 · 饮品与点心',shelf(['coffee','juice','meal'],.475,.431,.62),-pi/2);
      action(2.951,1.716,'tea','选择茶点',pi/2,drinks);
      action(-5.809,-4.562,'photo','在炉边拍照')
   }
   shopfront();
   [oven,florist,pressShop,provisions,sport,technology,seafood,mountain][i]();
   m.end();
   // Bake shelf spill and foot contact into this prototype only. Repeated
   // placements share the result without scene lights or render callbacks.
   for(const o of root.children){
      if(o.material===lamp||o.material.transparent)continue;
      const {position:p,color:c}=o.geometry.attributes;
      for(let j=0;j<p.count;j++){
        const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
        let f=y<.19?.73+y*1.421:1,glow=0;
        for(const a of spill){
          if(Math.abs(x-a.x)>a.w+.12||Math.abs(z-a.z)>.66)continue;
          const q=(y-a.h)/a.step;
          if(q<-.27||q>a.n+.12)continue;
          const d=(a.h+Math.round(q)*a.step-y)*1.85,b=(z-a.z)*1.116;
          glow=Math.max(glow,.44*Math.max(0,1.-d*d-b*b))
        }
        if(y<.33&&Math.abs(x-CX)<3.03&&Math.abs(z-4.09)<.18)glow=.61;
        if(glow||f!==1)c.setXYZ(j,
          c.getX(j)*(f+glow*(i===5?.51:1.03)),c.getY(j)*(f+glow*.734),
          c.getZ(j)*(f+glow*(i===5?1.061:.326)))
      }
   }
   return {root,boxes,actions,racks:Object.freeze(racks)}
 }
 function make(i){
   if(!Number.isInteger(i)||i<0||i>7)throw new RangeError('未知的店铺类型');
   if(!cache.has(i))cache.set(i,build(i));
   const {root,boxes,actions,racks}=cache.get(i);
   return {root:root.clone(true),boxes:boxes.map(a=>a.slice()),actions:actions.map(a=>({...a})),racks}
 }
 return {make}
})();
