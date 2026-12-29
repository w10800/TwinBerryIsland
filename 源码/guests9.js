// Guests of the Central Port and the two hotels. Positions use the same
// local frames and finished floor levels as Resort9. Four body rigs are
// shared by all venues; service clerks remain under the venue's control.
const Guests9=(()=>{
 'use strict';
 const {group,model,action,lerp:L,smooth:S,hash}=R8;
 const root=group('双莓岛 · 游客与住客',scene);
 const zones=[],routes=[],pool=[];
 const square=x=>x*x;
 const metric=(x,z,u,v)=>square(x-u)+square(z-v);
 const names=['南星','清禾','阿澈','小满'];
 const cast=['guide','host','ranger','coach'];
 const maxGuests=4,body=.298;
 const sites=new Map(Resort9.sites.map(v=>[v.id,v]));
 const limits={
   port:[3,4,3,2,1],
   grocery:[3,4,3,2,0],
   clinic:[2,3,2,1,1],
   ward:[1,2,1,1,0],
   shops:[1,4,4,2,0],
   lounge:[2,3,3,2,0],
   lobby:[2,4,3,2,1],
   baths:[1,2,3,2,0],
   sky:[1,2,3,3,0]
 };
 // Each lane is clear of the destination marker, counter, lift threshold,
 // door swing and the centre of the accessible aisle. At the end of a lane
 // the traveller turns towards a window, display case or directory.
 function venue(id,x,z,y,profile,entries){
   const v={id,x,z,y,hours:limits[profile],paths:[]};
   zones.push(v);
   for(const [rank,entry] of entries.entries()){
     const [item,target,points,look=0,sit=0]=entry;
     const p=points.map(([u,w])=>({x:x+u,z:z+w}));
     const i=routes.length;
     const lane={
       v,i,rank,item,target,p,look,sit,seed:hash(i+13,47),
       shift:Math.round(hash(i,4)*18-9),
       speed:.889+.415*hash(i,12),side:hash(i,29)<.5?-1:1,
       checked:false,valid:true
     };
     v.paths.push(lane);routes.push(lane)
   }
 }
 venue('port',-51,-318,1.9,'port',[
   ['guide','shuttle',[[-8.69,6.79],[-8.13,3.82],[-7.33,.78],[-7.55,-3.38]],-.91],
   ['case','luggage',[[7.893,7.324],[7.757,3.26],[7.119,.426],[6.837,-3.171]],1.013],
   ['book','visitor',[[-4.698,5.369]],PI*.5,.501],
   ['tote','post',[[17.489,6.083],[17.146,2.965],[16.327,.172],[16.602,-3.432]],1.16]
 ]);
 venue('market',68,-452,1.9,'grocery',[
   ['basket','bakery',[[-15.697,11.377],[-12.306,9.286],[-8.791,8.783]],PI],
   ['tote','market',[[13.924,-5.121],[9.717,-5.213],[4.143,-5.12],[4.021,-1.997]],PI*.51],
   ['basket','market',[[8.935,8.679],[12.311,9.288],[15.753,11.196]],-PI*.73],
   ['read','bakery',[[-5.02,-10.41],[-10.217,-11.788],[-15.053,-11.192]],PI]
 ]);
 venue('bakery',95,-452,1.9,'lounge',[
   ['cup','market',[[6.181,6.679]],-PI*.5,.49],
   ['read','bakery',[[-4.571,.152],[-4.347,2.986],[-2.96,4.587]],PI],
   ['tote','market',[[3.371,9.837],[5.971,9.119]],-1.093]
 ]);
 venue('bank',-101,-318,1.9,'ward',[
   ['read','bank',[[4.741,2.891],[5.271,.528],[6.142,-.632]],1.345],
   ['book','visitor',[[-8.436,5.762]],PI*.5,.501]
 ]);
 venue('hospital',-74,-452,1.9,'clinic',[
   ['read','pharmacy',[[-4.862,1.901],[-4.751,5.387],[-4.737,8.934]],1.727],
   ['book','hospital',[[8.041,7.657]],PI*.5,.5],
   ['tote','hospital',[[12.54,9.316],[13.716,5.166],[13.737,.361],[11.421,-3.78]],-PI*.51]
 ]);
 venue('pharmacy',-48,-452,1.9,'ward',[
   ['read','hospital',[[-3.731,-2.643],[-3.941,.421],[-2.41,3.012],[-2.61,6.537]],-1.321],
   ['guide','pharmacy',[[2.596,6.91],[2.738,3.597],[3.965,1.019]],.377]
 ]);
 for(let y of [8.234,13.144])venue('ward',-74,-452,y,'ward',[
   ['book','hospital',[[-11.082,7.498]],PI,.5],
   ['read','pharmacy',[[5.423,3.791],[1.076,3.718],[-5.924,3.611]],PI*.43]
 ]);
 // Replace guests9.js's old mall, cafe, gallery and terrace route block.
 venue('mall',75,-318,1.9,'shops',[
   ['tote','mall',[[4.14,24.09],[4.17,19.11],[4.59,15.29],[6.13,11.92],[9.82,11.43]],1.13],
   ['guide','cafe',[[-4.27,22.73],[-4.06,17.8],[-4.1,13.12],[-6.91,10.91],[-9.53,10.51]],-1.44],
   ['tote','mall',[[20.54,14.09],[20.693,10.427],[23.91,10.146],[26.67,10.34]],1.57],
   ['read','mall',[[-20.49,-3.756],[-20.62,1.336],[-20.437,7.784],[-20.62,13.28]],-1.58]
 ]);
 venue('cafe',75,-318,7.4,'lounge',[
   ['cup','cafe',[[-19.1,13.29],[-19.38,8.26],[-19.71,3.13],[-18.84,-1.75]],2.48],
   ['tote','mall',[[-25.89,-5.87],[-22.67,-5.87],[-20.11,-5.46],[-19.3,-9.69]],-2.134],
   ['read','cafe',[[-19.88,17.34],[-17.941,15.98],[-17.226,10.05]],1.43]
 ]);
 for(let n of [2,3,4,5])venue('gallery',75,-318,1.9+5.5*n,'shops',[
   ['tote','mall',[[20.68,-7.83],[20.318,-1.21],[20.23,5.635],[20.43,10.293],[26.812,10.287]],1.57],
   ['guide','cafe',[[-19.16,-5.25],[-19.377,1.983],[-19.156,10.21],[-24.136,10.035]],-1.53],
   ['read','mall',[[-5.27,-12.14],[.33,-12.43],[6.55,-12.29]],1.13]
 ]);
 venue('terrace',75,-318,34.9,'baths',[
   ['cup','cafe',[[-18.56,16.77],[-18.28,9.72],[-18.43,3.71],[-18.15,-2.95]],1.57],
   ['guide','mall',[[18.85,14.08],[18.55,8.63],[18.29,2.1],[18.23,-3.85]],-1.57]
 ]);
 for(let n of [7,8,9,10,11])venue('gallery',75,-318,1.9+5.5*n,'ward',[
   ['guide','mall',[[-5.74,-16.61],[-10.91,-16.44],[-16.17,-16.51],[-21.032,-16.34]],-1.44],
   ['read','cafe',[[-6.58,-14.43],[-11.53,-14.367],[-16.32,-14.51]],-.39]
 ]);
 venue('terrace',75,-318,67.9,'baths',[
   ['guide','mall',[[-7.41,-14.74],[-12.19,-14.528],[-17.27,-14.634]],.14],
   ['cup','cafe',[[-8.08,-11.53],[-14.33,-11.281],[-20.947,-11.616]],.32]
 ]);
 for(let [id,x,z] of [['tide',355,-578],['palm',-255,-308]]){
   const high=id==='tide';
   venue(id,x,z,1.9,'lobby',[
     ['case',id,[[-3.394,8.246],[-3.225,5.284],[-3.634,3.011]],1.843],
     ['guide',high?'rooftop':'spa',[[3.337,3.538],[3.359,5.944],[3.165,8.197]],2.798],
     ['cup',high?'cafe':'spa',[[19.367,2.755]],-PI*.5,.49],
     ['tote','visitor',[[-12.782,9.576],[-12.977,4.986],[-12.836,.371],[-11.496,-2.692]],-1.726]
   ])
 }
 venue('tideSky',355,-578,37.9,'sky',[
   ['cup','rooftop',[[9.92,-2.726]],-PI*.5,.49],
   ['guide','tide',[[-5.174,-6.744],[-5.46,-2.954],[-5.143,.268]],1.366],
   ['read','rooftop',[[7.084,3.616],[9.243,4.182],[11.083,3.871]],.436]
 ]);
 venue('palmSpa',-255,-308,16.9,'baths',[
   ['read','spa',[[4.516,3.796],[5.247,6.811],[6.002,8.933]],.326],
   ['guide','palm',[[-6.251,8.389],[-4.337,6.312],[-4.025,3.751]],1.74],
   ['cup','spa',[[-8.786,-3.527],[-5.242,-4.191],[-5.973,-7.724]],-1.237]
 ]);
 for(let k of [-1,1])venue('reading',355+k*49.621,-578+(k>0?-9.469:-22.677),1.9,'ward',[
   ['book','tide',[[11.552,6.843]],-PI*.5,.499],
   ['read','rooftop',[[-4.28,-3.48],[-4.821,2.571],[-4.218,8.42]],-1.014]
 ]);


 // Portable objects share immutable, merged meshes. The origin is the
 // handhold, except for the wheeled case whose origin is on the floor.
 // Public paths in 岚湾里. These are walking visitors, with the same
 // carry animations, real aisle width checks and yielding as the port.
 const promenade=Arcade10;
 const liveHints=new Map();
 for(const [id,info] of [
   ['coffee10','从咖啡店的后门出去就是海边，坐下来能看见落日水院。'],
   ['bloom10','花房就在书局斜对面，我去为朋友挑一束花。'],
   ['bread10','烘焙店在沿海的中间一间，窗边有刚出炉的小点心。'],
   ['glaze10','去西头的陶舍试试绘釉。转动陶轮的时候，飞鸟就像掠过远山一样。'],
   ['arcade10','外面的两座石梯一直通到二楼，沿着有篷的步廊，三家店都能进去。'],
   ['sky1arc','我的相册里最喜欢的一张是在风帆会馆顶上拍的。你可以上去试试望远镜。']
 ])liveHints.set(id,{title:bySpot(id)?.name||'岚湾里',info});
 for(let [j,x] of [-378,-350,-322,-294,-266].entries()){
    const y=1.829,z=-87.77;
    const a=['glaze10','coffee10','bread10','bloom10','sky1arc'][j];
    venue('coveStreet',x,z,y,'port',j===0?[
       ['guide','glaze10',[[-5.841,-11.916],[-4.58,-7.724],[-.271,-6.14],[6.734,-5.568]],-1],
       ['read','coffee10',[[7.136,-1.642],[5.612,-3.231],[4.367,-6.336],[3.923,-7.727]],1.14],
       ['cup','sky1arc',[[5.921,-1.666],[8.156,-1.72],[12.33,-1.303]],1.531]
    ]:[
       [j%2?'tote':'guide',a,[[-9,.79],[-1,-.482],[9,.31],[16,.188]],1.221],
       ['read','arcade10',[[14,-.824],[6,-1.117],[-4,-1.119],[-15,.54]],-.324],
       ['cup','coffee10',[[-8,1.829],[6,2.023],[14,1.519]],.418]
    ]);
    venue('skyWalk',x,promenade.axis,promenade.bridgeY,'lounge',[
       ['guide',a,[[-11,-.514],[-2,-.67],[9,-.348]],1.174],
       ['tote','sky1arc',[[10,.785],[.1,.383],[-8,.542]],-.949]
    ])
 }
 for(let [i,k] of promenade.lots.entries()){
    let x=k.x,z=k.z,v=k.d/2;
    venue(k.key,x,z,promenade.level,'lobby',[
       ['read','arcade10',[[.918,v+1.428],[1.038,9.55],[1.584,6.514],[4.336,5.504]],-.363],
       ['tote',i===0?'glaze10':i===1?'sky1arc':'coffee10',[[-.91,v+3.262],[-.832,10.33],[-1.606,4.86],[-4.167,5.482]],-1.497],
       ['guide','sky1arc',[[-9.484,1.721],[-5.187,1.355],[-2.212,.336],[.118,-.538]],-.44],
       ['cup','coffee10',[[8.496,.717],[3.987,.726],[2.32,2.856]],.127]
    ]);
    venue(k.key,x,z,k.levels.at(-1).y,'sky',[
       ['guide','sky1arc',[[.947,-1],[.728,4.834],[2.33,6.74],[4.573,6.74]],PI],
       ['read','arcade10',[[-1.1,-.849],[-1.414,3.914],[-4.374,5.348]],-1.139]
    ])
 }
 for(let {x,z,d,id} of promenade.stores){
   venue(id,x,z,promenade.level,'lounge',[
     ['cup',id,[[.516,d/2+.874],[.398,d/2-1.272],[-1.59,3.624],[-4.627,3.477]],.862],
     ['read','bloom10',[[-.716,-d/2-2.021],[-.61,-2.188],[.452,.072],[1.816,.605]],1.337],
     ['book','coffee10',[[5.324+1.381,2.33]],-PI/2,.532]
   ])
 }


 const patterns=new Map();
 function portable(item){
   if(patterns.has(item))return patterns.get(item).clone(true);
   const g=new T.Group(),m=model(g,false),both=[-1,1];
   const {plain,brushed:metal,wool,oak,luminous}=R8;
   const ivory=0xf4e7cb,tobacco=0x875437,sea=0x28655f,honey=0xcb9a52,
      ink=0x173633,steel=0xb7c2bc;
   g.name='随身物品 · '+item;
   if(item==='case'){
     m.panel(0,.337,0,.311,.543,.226,0x236568,plain,.051);
     m.panel(0,.337,.012,.322,.545,.023,ink,metal,.01);
     for(let k of both){
       for(let j=-2;j<=2;j++)m.panel(j*.049,.321,k*.109,.024,.392,.023,0x337672,plain,.011);
       m.panel(.082*k,.54,0,.023,.226,.032,ink,plain);
       m.pole([k*.086,.512,0],[k*.086,.671,0],.015,steel,metal,7);
       for(let j of both){
         m.pole([k*.117,.046,j*.074],[k*.117,.095,j*.074],.018,steel,metal,7);
         m.pole([k*.117-.017,.033,j*.074],[k*.117+.017,.033,j*.074],.032,ink,plain,9)
       }
     }
     const handle=group('伸缩拉杆',g),pull=model(handle,false);
     for(let k of both)pull.pole([k*.086,-.417,0],[k*.086,-.003,0],.009,steel,metal,8);
     pull.panel(0,0,0,.207,.028,.035,ink,plain,.013);pull.end();
     m.panel(-.092,.461,-.134,.072,.104,.014,ivory,plain,.006,[0,0,-.13]);
     m.panel(-.091,.487,-.144,.068,.025,.009,honey,metal);
     for(let k of both){
       m.panel(0,.468,k*.136,.122,.043,.013,0x305e5d,metal,.005);
       m.panel(0,.468,k*.144,.101,.018,.006,honey,metal);
       m.panel(k*.161,.391,-.028,.014,.115,.043,ink,metal,.006);
       m.panel(k*.169,.414,-.023,.013,.036,.021,steel,metal)
     }
   }else if(item==='tote'){
     // A soft gusset, fabric piping and twin stitched handles. The dark
     // lining sits below the opening so the handles cast a visible edge.
     const rows=[[-.467,.117,.074],[-.438,.135,.089],[-.386,.138,.091],[-.274,.143,.082],[-.201,.147,.067],[-.178,.144,.061]];
     const edge=(idx,i)=>{
       const [y,w,d]=rows[idx],a=i*TAU/36;
       const curve=v=>Math.sign(v)*Math.pow(abs(v),.462);
       return [curve(cos(a))*w+.0027*cos(8*a+y*19),y+.004*sin(4*a),curve(sin(a))*d+.004*cos(7*a-4*y)]
     };
     for(let j=0;j<rows.length-1;j++)for(let i=0;i<36;i++){
       m.face(edge(j,i),edge(j+1,i),edge(j+1,i+1),edge(j,i+1),j<2?0xbc8153:j===4?0xd1b47e:ivory,wool)
     }
     for(let j of [2,5]){
       const seam=[];for(let i=0;i<=36;i++)seam.push(edge(j,i));
       m.pipe(seam,.0038,j===2?0xcd995e:0x8e6039,wool,4,40)
     }
     m.panel(0,-.202,0,.267,.017,.102,0x594332,wool,.008);
     m.panel(0,-.46,0,.231,.014,.144,tobacco,wool,.006);
     m.panel(.048,-.185,0,.119,.033,.067,0x688c77,wool,.014,[.064,0,.12]);
     for(let k of both){
       m.pipe([[-.087,-.195,k*.069],[-.083,-.103,k*.044],[-.049,-.008,k*.011],[0,0,k*.011],[.049,-.008,k*.011],[.081,-.108,k*.049],[.087,-.195,k*.069]],.009,tobacco,oak,6,18);
       for(let u of both){
         m.panel(u*.087,-.212,k*.071,.024,.059,.012,tobacco,wool,.005);
         m.pole([u*.087,-.219,k*.074],[u*.087,-.219,k*.083],.0058,honey,metal,8)
       }
       m.hoop(0,-.308,k*.092,.037,.005,sea,wool,'z',19);
       m.bulb(.037,-.265,k*.094,.009,.023,.004,sea,wool,[0,0,-.81])
     }
     m.panel(0,-.001,0,.087,.022,.034,0x71492c,wool,.01)
   }else if(item==='basket'){
     m.panel(0,-.295,0,.297,.043,.386,tobacco,oak,.014);
     for(let k of both){
       for(let j=0;j<5;j++){
         let v=-.27+j*.033;
         m.panel(k*.139,v,0,.018,.022,.387,honey,oak);
         m.panel(0,v,.187*k,.293,.022,.018,honey,oak)
       }
       for(let j of both)m.panel(k*.14,-.217,.181*j,.027,.154,.026,sea,metal);
       m.pipe([[k*.095,-.145,-.154],[k*.024,-.017,-.118],[.009*k,0,0],[k*.024,-.017,.118],[k*.095,-.145,.154]],.008,sea,metal,5,12)
     }
     for(let i=0;i<4;i++){
       let k=i%2?1:-1,z=i>1?.083:-.083;
       m.bulb(k*.056,-.149,z,.066,.068,.061,[0xe29338,0xbb4931,0x69904d,0x729348][i],plain);
       m.bulb(k*.055+.019,-.083,z,.021,.009,.016,0x567c43,plain)
     }
     m.disc(.08,-.082,-.103,.041,.182,0x387462,plain,10);
     m.disc(.08,.026,-.103,.026,.037,ivory,plain,9)
   }else if(item==='cup'){
     m.disc(0,0,0,.047,.137,ivory,plain,16);
     m.disc(0,.001,0,.049,.061,sea,wool,16);
     m.disc(0,.072,0,.053,.014,0x483427,plain,16);
     m.disc(0,.082,0,.047,.011,0x483427,plain,16);
     m.panel(0,.088,-.036,.019,.004,.006,ink,plain);
     m.hoop(0,.065,0,.05,.0026,0x8e6144,plain,'y',18);
     m.hoop(0,-.065,0,.045,.0025,0xc2aa8a,plain,'y',17);
     for(let j of both)m.hoop(0,j*.031,0,.047,.0021,0xd2b482,plain,'y',17);
     m.hoop(0,0,.048,.015,.003,honey,metal,'z',10)
   }else if(item==='read'){
     m.panel(0,0,0,.076,.147,.011,ink,metal,.005);
     m.panel(0,.001,-.007,.064,.129,.004,0x598181,plain);
     m.panel(0,.043,-.01,.053,.016,.004,0xe9d6b4,luminous);
     for(let k=0;k<4;k++)m.panel(-.004,-.045+k*.017,-.011,k%2?.042:.031,.004,.002,ivory,luminous);
     for(let k=0;k<2;k++)m.pole([-.022,.033+k*.024,.005],[-.022,.033+k*.024,.011],.009,0x151c23,metal,9)
   }else{
     const book=item==='book';
     for(let k of both){
       let a=book?.215*k:.119*k;
       const X=k*.083,Z=book?-.016:-.008;
       m.panel(X,0,Z,.167,.205,book?.022:.006,book?sea:0xb7d9cf,book?wool:plain,0,[0,a,0]);
       m.panel(X,0,Z-.013,.155,.193,.006,ivory,plain,0,[0,a,0]);
       for(let j=0;j<7;j++){
         let c=j===0?sea:book?0x948363:j%2?honey:0x5b8b7d;
         m.panel(X,.062-j*.022,Z-.018,.108-.017*(j%3),j===0?.014:.007,.006,c,plain,0,[0,a,0])
       }
       if(book){
         m.panel(X,-.027,Z+.015,.101,.061,.004,honey,plain,0,[0,a,0]);
         for(let i=0;i<3;i++)m.panel(X,.047+i*.013,Z+.016,i===1?.076:.103,.004,.003,ivory,wool,0,[0,a,0])
       }
     }
   }
   m.end();patterns.set(item,g);return g.clone(true)
 }

 // Character-local forward is positive Z. Walking and seated heights use
 // shoe contact, so the origin stays independent of each character’s scale.

 // A hanging load follows the palm. For a book or drink, the desired
 // contact is on the prop instead. Solve the arm in two segments with a
 // backward and downward elbow guide, keeping the wrist rotation local.
 const palm9=new V(),elbow9=new V(),target9=new V();
 const ray9=new V(),down9=new V(0,-1,0),lower9=new V(),rot9=new T.Quaternion();
 const mouth9=new V(),lip9=new V(),placement9=new V();
 const teacup9=new T.Euler(),grip9=new T.Quaternion(),undo9=new T.Quaternion();
 function hold(a,side,o,x,y,z,style){
   const i=side>0?4:10,arm=a.bones[i],fore=a.bones[i+1],hand=a.bones[i+2];
   const reading=style==='book'||style==='guide';
   const phone=style==='read',cup=style==='cup',china=style==='china';
   const small=a.type==='guide'||a.type==='host';
   if(china){
     // Turn the palm with the handle. The thumb rests on its crown and
     // the first finger curls around the outer rail, not the hot bowl.
     teacup9.set(small?-1.569:-1.486,side*(small?-.087:-.003),-side*.267,'YXZ');
     arm.parent.getWorldQuaternion(grip9).invert().multiply(o.quaternion);
     if(side<0)grip9.multiply(undo9.setFromAxisAngle(down9,PI));
     grip9.multiply(undo9.setFromEuler(teacup9));
     lower9.copy(hand.position)
   }else{
     hand.rotation.set(reading?-.153:cup?.051:-.166,side*(reading?.307:phone?.179:.153),side*(reading?-.136:.057));
     lower9.set(-side*.027,-.083,.007).applyQuaternion(hand.quaternion).add(hand.position)
   }
   const A=fore.position.length(),B=lower9.length();
   o.localToWorld(target9.set(x,y,z));
   // Project the contact into the actual shoulder frame. A scalar
   // avatar height cannot undo the wardrobe's separate X/Z scaling.
   arm.parent.worldToLocal(target9);
   if(china){
     palm9.set(-side*(small?.039:.045),small?-.091:-.095,.023);
     target9.sub(palm9.applyQuaternion(grip9))
   }
   ray9.subVectors(target9,arm.position);
   const d=clamp(ray9.length(),abs(B-A)+.0007,A+B-.001);
   ray9.normalize();
   const along=(A*A-B*B+d*d)/(2*d);
   elbow9.set(side*(china?1:cup?.173:.119),-.943,china?-1.11:-.717);
   elbow9.addScaledVector(ray9,-ray9.dot(elbow9)).normalize();
   elbow9.multiplyScalar(sqrt(max(.000001,A*A-along*along))).addScaledVector(ray9,along);
   ray9.multiplyScalar(d).sub(elbow9);
   arm.quaternion.setFromUnitVectors(down9,elbow9.normalize());
   rot9.copy(arm.quaternion).invert();
   fore.quaternion.setFromUnitVectors(lower9.normalize(),ray9.normalize().applyQuaternion(rot9));
   if(china)hand.quaternion.copy(fore.quaternion).invert().multiply(rot9).multiply(grip9)
 }
 function hanging(s,t){
   const {actor:a,lane:p,prop:o}=s;
   const side=p.side,i=side===1?4:10,arm=a.bones[i],fore=a.bones[i+1],hand=a.bones[i+2];
   const wheeled=p.item==='case',wide=p.item==='basket';
   const moving=min(1,s.velocity*.877),phase=t*3.681+p.seed*TAU;
   const sway=(.026+.053*moving)*sin(phase);
   // Forearm hangs almost straight, with the upper arm a little behind
   // the ribcage. Keep the elbow close even as the torso twists mid-stride.
   const swing=wheeled?.424:.147+sway;
   arm.rotation.set(swing,-side*.027,side*(wide?.336:wheeled?.284:.269));
   fore.rotation.set(wheeled?-.132:-.232+.025*cos(phase),side*.028,side*(wide?.118:.091));
   hand.rotation.set(wheeled?-.077:.046,side*.136,-side*.062);
   hand.localToWorld(palm9.set(-side*.026,-.087,.005));
   if(wheeled){
     o.position.set(palm9.x,s.y,palm9.z);
     o.rotation.set(0,s.yaw+PI/2,0);
     s.pull.position.y=palm9.y-s.y
   }else{
     o.position.copy(palm9);
     o.rotation.set(.024*side,s.yaw+(wide?0:PI*.5),wide?.023*side:-.041*moving*cos(phase-.365),'YXZ')
   }
 }
 function carry(s,t){
   const a=s.actor,o=s.prop,k=s.lane.side,item=s.lane.item,scale=a.scale;
   const c=cos(s.yaw),d=sin(s.yaw),seat=s.lane.sit;
   // Long sofas are deeper than café chairs. Sit towards the front edge
   // to keep the knee and shin in front of the upholstered seat.
   if(seat>.495){
     a.root.position.x=s.x+d*.213;a.root.position.z=s.z+c*.213
   }
   const pose=(x,y,z,rx=0,ry=0,rz=0)=>{
     o.position.set(a.root.position.x+x*c+z*d,y,a.root.position.z+z*c-x*d);
     o.rotation.set(rx,s.yaw+ry,rz,'YXZ')
   };
   if(s.slot===3&&!s.tint){
     // A muted travel gilet distinguishes the passenger from the rescue
     // crew. Tailored clothing is per actor. The shared skin is untouched.
     a.root.traverse(mesh=>{
       if(!mesh.name.endsWith(' · uniform'))return;
       const rgb=mesh.geometry.attributes.color;
       for(let i=0;i<rgb.count;i++){
         const r=rgb.getX(i),g=rgb.getY(i),b=rgb.getZ(i);
         if(r>.092&&r>g*2.21&&r>b*4.333)rgb.setXYZ(i,r*.236,r*.419,r*.351)
       }
       rgb.needsUpdate=true
     });s.tint=true
   }
   if((item==='read'||item==='guide'||item==='book')&&s.focus>.01&&s.talk<.021){
     const amount=s.focus,neck=a.bones[2],head=a.bones[3];
     const pitch=item==='read'?.352:seat?.468:.401;
     neck.rotation.x=L(neck.rotation.x,.139,amount);
     head.rotation.x=L(head.rotation.x,pitch+.021*sin(t*1.11),amount);
     head.rotation.y=L(head.rotation.y,(item==='read'?k*.159:.013)+.031*sin(t*.89),amount)
   }
   const shoulderY=a.root.position.y+(seat?.965:1.374)*scale;
   const breath=.007*cos(t*1.341+s.lane.seed*TAU);
   if(item==='case'||item==='tote'||item==='basket'){
     hanging(s,t)
   }else if(item==='cup'){
     const sip=s.sip,china=s.tea,pitch=china?-.014-.261*sip:-.025-.456*sip;
     const x=scale*k*.173,z=seat?.349:.353;
     pose(china?scale*k*.114:x,shoulderY-(china?.159:.135)+breath,z,pitch,0,china?0:.023*k);
     // Pin the drinking aperture to the lips at the top of a sip, including
     // the actor's current nod, breathing and small side-to-side head turn.
     const [lipY,lipZ]=FaceArt103.settings[a.type],head=casts[a.type].joints[3];
     const offset=china?(a.type==='coach'?.0069:a.type==='ranger'?.0037:.0029):.006;
     a.bones[3].localToWorld(mouth9.set(0,lipY-head[1],lipZ+offset-head[2]));
     if(china)lip9.set(0,.08791,-.0524);
     else lip9.set(0,.087,-.036);
     lip9.applyQuaternion(o.quaternion);
     placement9.subVectors(mouth9,lip9);
     o.position.lerp(placement9,sip);
     if(china){
       // The round lip stays at the mouth as the ear turns forward.
       // Sweep out over the lap to leave room for the bent elbow.
       o.rotateY((k<0?PI:0)-k*.65*sip);
       const arc=.062*sin(PI*sip);
       o.position.x+=d*arc;o.position.z+=c*arc;
       const small=a.type==='guide'||a.type==='host';
       hold(a,k,o,small?.08065:.0867,small?.0501:.05,k*.00515,'china')
     }else hold(a,k,o,k*.047,-.014,-.013,item);
     if(seat){
       const i=k>0?10:4;
       a.bones[i].rotation.set(-.213,-k*.121,-k*.049);
       a.bones[i+1].rotation.set(-1.106,-k*.043,k*.118);
       a.bones[i+2].rotation.set(.124,k*1.055,-k*.037)
     }
   }else if(item==='read'){
     const h=s.focus;
     pose(k*(.242-.103*h),shoulderY-.353+.244*h+breath,.244+.056*h,.917-.481*h,k*.058,-k*.046);
     hold(a,k,o,k*.035,-.036,.003,item)
   }else{
     const h=seat?1:s.focus;
     pose(k*.012,shoulderY-.247+.127*h+breath,seat?.322:.349,.809-.233*h,-k*.016);
     for(let side of [-1,1])hold(a,side,o,side*.153,-.047,-.019,item)
   }
   if(s.skin?.morphTargetInfluences)s.skin.morphTargetInfluences[3]=item==='read'?.529:s.tea?1:item==='cup'?.71:.888
 }


 // One dynamic batch for the two foot contacts and a suitcase shadow per
 // traveller. The unsupported foot loses its shadow as it leaves the floor.
 const soleGeo=new T.PlaneGeometry(1,1).rotateX(-PI/2);
 const strength=new T.InstancedBufferAttribute(new Float32Array(maxGuests*3),1);
 soleGeo.setAttribute('soleAlpha',strength);
 const footMat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   vertexShader:`attribute float soleAlpha;varying vec2 uFoot;varying float aFoot;
     void main(){
       uFoot=uv*2.-1.;aFoot=soleAlpha;
       gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
     }`,
   fragmentShader:`varying vec2 uFoot;varying float aFoot;
     void main(){
       float edge=max(0.,1.-dot(uFoot,uFoot));
       gl_FragColor=vec4(.048,.03,.019,aFoot*edge*edge);
     }`
 });
 const pads=new T.InstancedMesh(soleGeo,footMat,maxGuests*3),padMatrix=new T.Matrix4(),padScale=new V();
 pads.count=0;pads.frustumCulled=false;pads.name='游客 · 接触阴影';
 pads.instanceMatrix.setUsage(T.DynamicDrawUsage);pads.renderOrder=-2;root.add(pads);
 function groundPad(x,y,z,yaw,w,d,shade){
   padMatrix.makeRotationY(yaw).scale(padScale.set(w,1,d)).setPosition(x,y+.014,z);
   strength.setX(pads.count,shade);pads.setMatrixAt(pads.count++,padMatrix)
 }
 function shadows(s){
   for(const f of s.pedestrian10.feet){
     const lift=f.clear;
     groundPad(f.x,f.h,f.z,s.yaw+f.roll,.257+lift*.677,.424+lift*.647,.724*Math.exp(-17*lift))
   }
   if(s.lane.item==='case')groundPad(s.prop.position.x,s.y,s.prop.position.z,s.yaw,.491,.658,.636)
 }

 // Occupancy is recomputed from the island clock. Staggering each lane's
 // open and close time lets a crowd change gradually through twilight.
 function phase(minutes){
   return minutes<326||minutes>=1381?4:minutes<457?0:minutes<993?1:minutes<1169?2:3
 }
 function open(p,minutes){return p.rank<p.v.hours[phase((minutes+p.shift+1440)%1440)]}
 function floorHeight(v,x,z){
   const y=surfaceAt(x,z,v.y);
   return abs(y-v.y)<.083?y:NaN
 }
 function clearance(p){
   return p.sit?.22:p.item==='case'||p.item==='basket'?.734:p.item==='tote'?.654:.424
 }
 function supported(p,x,z){
   const h=floorHeight(p.v,x,z);
   if(!Number.isFinite(h)||Resort9.roomHere(x,h,z))return false;
   const wall=solidAtFoot(x,z,h,clearance(p),1.965,false);
   if(p.sit?wall?.kind!=='seat':!!wall)return false;
   for(let a of sites.values()){
     if(abs(h-a.y)<1.812&&metric(x,z,a.x,a.z)<4.609)return false
   }
   return true
 }
 // Only checked once, on first approach. Fail closed if a remodel has
 // blocked a route. Furniture and passage collision never depend on LOD.
 function usable(p){
   if(p.checked)return p.valid;
   p.checked=true;
   if(p.sit)return p.valid=supported(p,p.p[0].x,p.p[0].z);
   for(let j=1;j<p.p.length;j++){
     const a=p.p[j-1],b=p.p[j],n=Math.ceil(hypot(b.x-a.x,b.z-a.z)/.264);
     for(let i=0;i<=n;i++){
       if(!supported(p,L(a.x,b.x,i/n),L(a.z,b.z,i/n)))return p.valid=false
     }
   }
   return true
 }
 function pathDistance(p,x,z){
   if(p.sit)return metric(x,z,p.p[0].x,p.p[0].z);
   let d=Infinity;
   for(let j=1;j<p.p.length;j++){
     const a=p.p[j-1],b=p.p[j],dx=b.x-a.x,dz=b.z-a.z;
     const t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz),0,1);
     d=min(d,metric(x,z,a.x+dx*t,a.z+dz*t))
   }
   return d
 }
 function separated(self,x,y,z,first=false){
   const gap=first?2.317:.963;
   if(abs(P.y-y)<1.842&&metric(P.x,P.z,x,z)<gap*gap){
     if(first||metric(P.x,P.z,x,z)<=metric(P.x,P.z,self.x,self.z))return false
   }
   const guest=state.peer;
   if(guest&&abs(guest.y-y)<1.84&&metric(x,z,guest.x,guest.z)<square(first?1.982:.986))return false;
   for(let a of pool){
     if(a===self||!a.lane||abs(a.y-y)>1.84)continue;
     if(metric(a.x,a.z,x,z)<square(first?1.936:1.397))return false
   }
   return true
 }
 function contact(x,z,y,r=bodyRadius){
   for(let s of pool){
     if(!s.lane||y+bodyHeight<s.y+.018||y>s.y+s.height)continue;
     const at=s.lane.sit?s.actor.root.position:s;
     const d=metric(x,z,at.x,at.z);
     if(d<square(r+body)&&d<=metric(P.x,P.z,at.x,at.z)+.0000001)return true;
     if(s.carryRadius&&y<s.y+1.084){
       const a=s.prop.position,u=metric(x,z,a.x,a.z);
       if(u<square(r+s.carryRadius)&&u<=metric(P.x,P.z,a.x,a.z)+.0000001)return true
     }
   }
   return false
 }

 const hints={
   visitor:'先看看旅客中心背后的海岛导览图。寄存和邮局也在这一排柜台，带着行李来很方便。',
   shuttle:'我刚在旅客中心西侧看了接驳路线。站牌会标出本站，车上的前排能看一路海景。',
   luggage:'要先逛街的话，可以去旅客中心的行李柜台。那排青绿色柜子就在邮局旁边。',
   post:'我来投张旅行明信片。沿旅客中心这排柜台往东走，红色邮筒旁边就是邮局。',
   hospital:'接待台在门诊大堂正中间。需要去日间病房或康复层，电梯在大堂后方的右侧。',
   pharmacy:'海棠药房在门诊东侧，单独开了一扇门。我的随身用品就是在那里补齐的。',
   bank:'铜色圆厅是海湾银行。中央柜台可以办业务，两侧还有自助终端。',
   market:'我习惯先去鲜市挑食材。入口旁边有购物车，后排玻璃柜里是冷藏的东西。',
   bakery:'日出面包房紧贴着鲜市东侧。玻璃柜里能看到当天的甜点，窗边还有靠椅。',
   mall:'礼宾后面有电梯。可以坐扶梯逛六层商廊，去七楼的天窗花园，再到十三楼的风帆露台。',
   cafe:'咖啡馆在潮汐商场二层西侧。靠窗的位置能看见整片港湾，沿着中庭走就到了。',
   tide:'海镜大酒店的前台在吊灯下。入住后刷房卡就能回到自己的套房，床边可以调灯和窗帘。',
   palm:'我喜欢岩木温泉旅馆的木格窗和茶案。电梯在大堂后面，顶层是露天浴池。',
   spa:'在岩木温泉旅馆坐电梯到顶层，两边都有露天浴池，靠近池边就能入水。',
   rooftop:'海镜大酒店顶层有无边泳池。坐电梯到天际酒廊，再走到水边就能下水。'
 };
 function canTalk(s){
   if(!s.lane||Trips.active||abs(P.y-s.y)>1.019||metric(P.x,P.z,s.x,s.z)>square(2.17))return false;
   const a=s.actor,head=a.eyeHeight-(s.lane.sit?.36*a.scale:0);
   return root.visible&&a.root.visible&&Interaction10.person(a.root.position,head)
 }
 function chat(s){
   if(!canTalk(s))return;
   const id=s.lane.target,place=liveHints.get(id)||sites.get(id);
   if(!place)return;
   const hour=phase(IslandClock.visual);
   const hello=hour===4?'夜里人少，记得看清路标。':hour===2?'天边的晚霞快出来了。':
      hour===0?'早啊，今天有点海风。':hour===3?'晚上好，港口的灯亮起来了。':'你好，你也在这里度假吗？';
   s.talk=3.342;
   Trips.pick('和'+s.name+'聊聊',hello+' '+(place.info||hints[id]),[
     ['标记'+place.title,'沿着岛上的金色方向提示前往',()=>navigateTo(id),true],
     ['看看位置','打开双莓岛地图',()=>showMap(id)],
     ['谢谢，回头见','继续逛逛',()=>{s.talk=1.226}]
   ])
 }

 function newGuest(){
   const i=pool.length,actor=makeActor(cast[i],null,'visitor'),shadow=diskShadow();
   const s={actor,shadow,name:names[i],slot:i,ankle:casts[cast[i]].joints[9][1],lane:null,prop:null,materials:[]};
   actor.root.name='双莓游客 · '+s.name;
   actor.root.traverse(o=>{
     if(!o.isMesh)return;
     if(o.name.endsWith(' · skin'))s.skin=o;
     if(o.material?.name==='Hand-sewn linen')s.materials.push(o.material);
     o.layers.enable(4)
   });
   s.act=action(0,1.9,0,2.17,'与'+s.name+'交谈',()=>chat(s),()=>canTalk(s),-2.354);
   pool.push(s);return s
 }
 function remove(s){
   s.actor.root.removeFromParent();s.shadow.removeFromParent();
   if(s.prop)s.prop.removeFromParent();
   if(s.tea){WindowSet103.tea(s.x,s.z,false);s.tea=null}
   s.lane=null;s.prop=null;s.velocity=0;s.carryRadius=0
 }
 function assign(p,t){
   const positions=p.p,forward=hash(p.i+2,Math.floor(t/50))>.418;
   let choice=null;
   if(p.sit){
     if(separated(null,positions[0].x,p.v.y,positions[0].z,true))choice={...positions[0],next:0,dir:0}
   }else{
     for(let j=0;j<8&&!choice;j++){
       const q=(p.seed+t*.039+j*.382)*(positions.length-1);
       const f=q%(positions.length-1),i=Math.floor(f),u=f-i;
       const x=L(positions[i].x,positions[i+1].x,u),z=L(positions[i].z,positions[i+1].z,u);
       if(separated(null,x,p.v.y,z,true)){
         choice={x,z,next:forward?i+1:i,dir:forward?1:-1}
       }
     }
   }
   if(!choice)return false;
   const s=pool.find(o=>!o.lane)||newGuest();
   s.actor.identify(p.i+p.seed);
   Object.assign(s,choice);
   const a=positions[s.next],level=floorHeight(p.v,s.x,s.z);
   s.lane=p;s.y=level;s.turns=0;s.focus=p.sit?1:0;s.sip=0;
   s.velocity=0;s.talk=0;s.wait=0;s.delay=0;s.pauseLook=0;
   s.yielding=null;s.retry=0;
   s.yaw=p.sit?p.look:Math.atan2(a.x-s.x,a.z-s.z);
   s.height=p.sit?1.488:1.878;
   s.carryRadius=p.item==='case'?.183:p.item==='basket'?.189:p.item==='tote'?.142:0;
   s.tea=p.v.id==='tide'&&p.sit&&p.item==='cup'?WindowSet103.tea(s.x,s.z,true):null;
   s.prop=s.tea||portable(p.item);
   s.pull=p.item==='case'?s.prop.getObjectByName('伸缩拉杆'):null;
   const shades=[0xd5e7e3,0xffdab8,0xd4defc,0xfaeeb5,0xeab5ad,0xbfdad1];
   for(let mat of s.materials)mat.color.set(shades[(s.slot+p.i)%shades.length]);
   root.add(s.actor.root,s.shadow,s.prop);
   s.actor.root.visible=s.shadow.visible=true;
   return true
 }
 function turn(s){
   const last=s.lane.p.length-1;
   const end=s.next===last||s.next===0;
   if(end){
     s.dir=s.next===last?-1:1;
     s.pauseLook=s.lane.look+(s.next===0?.362:0);
     const luggage=s.lane.item==='case';
     const browse=['guide','read','basket','cup'].includes(s.lane.item);
     s.wait=(luggage?1.711:browse?5.74:3.18)+(luggage?3.81:browse?6.512:4.847)*hash(s.lane.i,++s.turns)
   }else if(hash(s.lane.i+s.turns*13,s.next+73)<.324){
     // Look at an intermediate display on some visits. The point is a
     // surveyed waypoint, away from doors, shelves and action markers.
     s.pauseLook=s.lane.look+.267*s.dir;
     s.wait=1.611+hash(s.next,s.lane.i+s.turns*5)*3.126
   }
   s.next=clamp(s.next+s.dir,0,last)
 }

 // Anticipate a moving player. Give way along a tested lateral path, wait
 // for the aisle to clear, then retrace that same short path. A seated guest
 // never leaves the chair, and no route advances while its guest is yielding.
 const motion={x:0,z:0,v:0,px:0,pz:0};
 function measurePlayer(dt){
   let dx=P.x-motion.px,dz=P.z-motion.pz,d=hypot(dx,dz);
   motion.px=P.x;motion.pz=P.z;
   const speed=d/max(dt,.001);
   motion.v=speed>22?0:speed;
   if(d>.008){motion.x=dx/d;motion.z=dz/d}
 }
 function giveWay(s,dt){
   if(s.lane.sit||s.talk>.1)return false;
   s.retry=max(0,s.retry-dt);
   const u=motion.x,v=motion.z;
   if(!s.yielding&&!s.retry&&motion.v>.817){
     const dx=s.x-P.x,dz=s.z-P.z;
     const ahead=u*dx+v*dz,side=v*dx-u*dz;
     const reach=clamp(motion.v*.653+1.061,2.457,7.832);
     if(ahead<-.213||ahead>reach||abs(side)>.919||abs(s.y-P.y)>1.72)return false;
     const first=side<0?-1:1;
     for(let sign of [first,-first]){
       const shift=sign*(s.carryRadius?1.246:1.06)-side;
       const n=Math.ceil(abs(shift)/.184);
       let free=true;
       for(let i=1;i<=n;i++){
         const k=shift*i/n,x=s.x+v*k,z=s.z-u*k;
         if(!supported(s.lane,x,z)||!separated(s,x,s.y,z)){free=false;break}
       }
       if(!free)continue;
       const pace=clamp(1.851+.124*(motion.v-7.35),1.851,2.656);
       s.yielding={x:s.x+v*shift,z:s.z-u*shift,originX:s.x,originZ:s.z,pace,hold:.92,returning:false};
       break
     }
     s.retry=.491
   }
   const a=s.yielding;
   if(!a)return false;
   let dx=(a.returning?a.originX:a.x)-s.x,dz=(a.returning?a.originZ:a.z)-s.z;
   const d=hypot(dx,dz);
   if(d<.019){
     s.velocity*=Math.exp(-10*dt);
     if(a.returning){s.yielding=null;s.retry=.178}
     else{
       a.hold=max(0,a.hold-dt);
       if(!a.hold&&metric(P.x,P.z,a.originX,a.originZ)>3.25)a.returning=true
     }
     return true
   }
   const speed=a.returning?1.139:a.pace;
   const step=min(d,speed*dt),x=s.x+dx*step/d,z=s.z+dz*step/d;
   if(!separated(s,x,s.y,z)||!supported(s.lane,x,z)){
     s.velocity=0;
     if(!a.returning&&metric(P.x,P.z,a.originX,a.originZ)>3.721)a.returning=true;
     return true
   }
   s.yaw+=clamp(shortAngle(Math.atan2(dx,dz)-s.yaw),-6.115*dt,6.115*dt);
   s.x=x;s.z=z;s.y=floorHeight(s.lane.v,x,z);s.velocity=speed;
   return true
 }

 function animate(s,t,dt){
   const p=s.lane,now=t+p.seed*11.23;
   const playerGap=metric(P.x,P.z,s.x,s.z);
   s.talk=max(0,s.talk-dt);
   s.wait=max(0,s.wait-dt);
   const yielding=giveWay(s,dt);
   const talking=!yielding&&(s.talk>.044||playerGap<square(1.877)&&canTalk(s));
   let yaw=p.look,goal=0,dx=0,dz=0,remaining=0;
   if(!p.sit&&!yielding){
     const aim=p.p[s.next];
     dx=aim.x-s.x;dz=aim.z-s.z;remaining=hypot(dx,dz);
     yaw=s.wait>.063?s.pauseLook:Math.atan2(dx,dz);
     if(!talking&&s.wait<=.01){
       const turnError=abs(shortAngle(yaw-s.yaw));
       goal=min(p.speed,remaining*1.983+.163)*(1-S(.596,1.406,turnError));
       if(playerGap<square(1.045))goal=0
     }
   }
   if(talking&&!p.sit)yaw=Math.atan2(P.x-s.x,P.z-s.z);
   if(!yielding){
     s.yaw+=clamp(shortAngle(yaw-s.yaw),-3.139*dt,3.139*dt);
     s.velocity+=(goal-s.velocity)*(1-Math.exp(-7.37*dt))
   }
   if(!p.sit&&!yielding&&s.wait<=0&&!talking){
     const step=min(remaining,s.velocity*dt),delta=step/max(.00001,remaining);
     let x=s.x+dx*delta,z=s.z+dz*delta;
     if(step>.00001){
       const h=floorHeight(p.v,x,z);
       if(Number.isFinite(h)&&separated(s,x,h,z)&&!solidAtFoot(x,z,h,clearance(p),1.951,false)){
         s.x=x;s.z=z;s.y=h;s.delay=0;
         if(remaining-step<.03)turn(s)
       }else{
         s.velocity=0;s.delay+=dt;
         if(s.delay>1.254){
           // If another guest is standing in the way, turn back along the
           // already validated segment without sidestepping into a shelf.
           s.delay=0;s.dir=-s.dir;s.next=clamp(s.next+s.dir,0,p.p.length-1)
         }
       }
     }else if(remaining<.029)turn(s)
   }
   const idle=p.sit||s.wait>.31;
   const read=idle?1:p.item==='guide'?.58:0;
   s.focus+=(read-s.focus)*(1-Math.exp(-3.613*dt));
   const cycle=(now+p.i*.453)%12.197;
   const sip=idle&&!talking?S(3.317,4.286,cycle)*(1-S(5.621,6.681,cycle)):0;
   s.sip+=(sip-s.sip)*(1-Math.exp(-4.954*dt));
   const look=talking?clamp((s.y+1.592-P.y-1.59)*.287,-.216,.232):
     p.item==='read'||p.item==='guide'||p.item==='book'?s.focus*.276:.036*sin(now*.833)-s.sip*.111;
   const actor=s.actor;
   const lip=p.sit>.495?.213:0;
   const motion=Pedestrian10.pose(s,p,t,s.x+sin(s.yaw)*lip,s.y,s.z+cos(s.yaw)*lip,s.yaw,
       actor.scale,Pedestrian10.style(cast[s.slot]),p.seed,s.velocity,p.sit);
   Pedestrian10.sync(actor,motion);
   const toPlayer=shortAngle(Math.atan2(P.x-s.x,P.z-s.z)-s.yaw);
   actor.pose(now,s.velocity,false,p.sit?'休息':'',look,talking&&s.talk>0,0,talking?toPlayer:0);
   Pedestrian10.finish(actor,motion,!talking&&!(p.sit||idle),false);
   if(talking&&p.sit){
     actor.bones[1].rotation.y+=clamp(toPlayer*.154,-.235,.235)
   }else if(idle)actor.bones[3].rotation.y+=.143*sin(now*.891);
   carry(s,t);
   const sx=p.sit?.219:.036;
   s.shadow.position.set(s.x+sx*sin(s.yaw),s.y+.011,s.z+sx*cos(s.yaw));s.shadow.rotation.y=s.yaw;
   s.shadow.scale.set(.644,.848,.815);
   shadows(s);
   s.act.x=s.x;s.act.y=s.y;s.act.z=s.z
 }


 let nextCheck=-1,seenX=1e6,seenZ=1e6,seenY=-1e4,minute=-1;
 function clear(){
   for(let s of pool)if(s.lane)remove(s);
   pads.count=0;root.visible=false;nextCheck=-1
 }
 function schedule(t,minutes){
   const options=[],time=phase(minutes);
   const near=fxPreference==='light'?21:29;
   const cap=min(liteDevice?3:maxGuests,[3,4,3,2,1][time]);
   for(let v of zones){
     if(abs(v.y-P.y)>1.814||abs(P.x-v.x)>near+37||abs(P.z-v.z)>near+24)continue;
     for(let p of v.paths){
       if(!open(p,minutes))continue;
       const active=pool.find(s=>s.lane===p);
       const d=active?metric(P.x,P.z,active.x,active.z):pathDistance(p,P.x,P.z);
       if(d>square(active?near+5:near)||!usable(p))continue;
       options.push({p,active,score:sqrt(d)+p.rank*.634-(active?4.217:0)})
     }
   }
   options.sort((a,b)=>a.score-b.score);
   const chosen=options.slice(0,cap);
   for(let s of pool)if(s.lane&&!chosen.some(o=>o.active===s))remove(s);
   let waiting=false;
   for(let {p,active} of chosen){
     if(active)continue;
     // Skin creation is spread over several frames. Reuse is immediate.
     if(waiting&&pool.every(s=>s.lane))break;
     const existing=pool.length;
     if(assign(p,t)&&pool.length!==existing)waiting=true
   }
   root.visible=pool.some(s=>s.lane);
   minute=minutes;seenX=P.x;seenZ=P.z;seenY=P.y;
   nextCheck=t+(waiting?.083:.44)
 }
 function update(t,dt){
   const district=(P.z<= -248&&P.z>=-671&&P.x>=-347&&P.x<=477&&P.y<70.29)||
     (P.x>-422&&P.x< -208&&P.z>-160&&P.z< -31&&P.y<107);
   if(!state.started||!district||
      P.y<.611||state.travel==='wing'||Resort9.roomHere()){
     if(root.visible||nextCheck!==-1)clear();
     return
   }
   const minutes=IslandClock.visual;
   if(t>=nextCheck||nextCheck<0||abs(minutes-minute)>4.971||
      abs(P.y-seenY)>1.412||metric(P.x,P.z,seenX,seenZ)>16.141){
     schedule(t,minutes)
   }
   if(!root.visible)return;
   dt=clamp(dt,0,.134);measurePlayer(dt);
   pads.count=0;
   for(let s of pool)if(s.lane)animate(s,t,dt);
   pads.instanceMatrix.needsUpdate=strength.needsUpdate=true
 }
 game.tick(update);
 root.visible=false;
 return {
   update,contact,clear,
   audit:()=>routes.filter(p=>p.v.id==='coveStreet'||p.v.id==='skyWalk'||/10$/.test(p.v.id)).map(p=>({id:p.v.id,i:p.i,rank:p.rank,ok:usable(p),v:p.v.id,x:p.v.x,y:p.v.y,z:p.v.z,pts:p.p,pad:clearance(p)})),
   get count(){return pool.reduce((n,s)=>n+Number(!!s.lane),0)},
   get travellers(){return pool.filter(s=>s.lane).map(s=>({
     name:s.name,place:s.lane.v.id,x:s.x,y:s.y,z:s.z,
     item:s.lane.item,seated:!!s.lane.sit,walking:s.velocity>.078
   }))}
 }
})();
partial9.guests=Guests9;
